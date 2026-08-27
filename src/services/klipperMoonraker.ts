/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Production Direct Moonraker WebSocket JSON-RPC 2.0 & REST Engine for Klipper
 * 100% Real hardware integration - No fake emulation, zero lag, direct telemetry.
 */

import { PrinterState, ScrewsTiltPoint, GCodeFile, PrinterProfile } from '../types';
import { soundSynth } from '../audio/synth';

type StateListener = (state: PrinterState) => void;

function getSavedHost(): string {
  if (typeof window === 'undefined') return '127.0.0.1:7125';
  try {
    const saved = localStorage.getItem('klipper_moonraker_host');
    if (saved && saved.trim()) return saved.trim();
    // Default to the current hostname accessing the app
    const host = window.location.hostname || '127.0.0.1';
    return `${host}:7125`;
  } catch {
    return '127.0.0.1:7125';
  }
}

function parseHostToUrls(input: string): { wsUrl: string; httpUrl: string; cleanHost: string } {
  let raw = input.trim();
  if (raw.startsWith('ws://') || raw.startsWith('wss://')) {
    raw = raw.replace(/^wss?:\/\//, '');
  }
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    raw = raw.replace(/^https?:\/\//, '');
  }
  raw = raw.replace(/\/websocket$/, '').replace(/\/$/, '');

  // If no port is specified and no colon exists, add default Moonraker port 7125
  let hostWithPort = raw;
  if (!hostWithPort.includes(':') && !hostWithPort.includes('/')) {
    hostWithPort = `${hostWithPort}:7125`;
  }

  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const wsProto = isHttps ? 'wss:' : 'ws:';
  const httpProto = isHttps ? 'https:' : 'http:';

  return {
    cleanHost: hostWithPort,
    wsUrl: `${wsProto}//${hostWithPort}/websocket`,
    httpUrl: `${httpProto}//${hostWithPort}`
  };
}

const PRINTER_PROFILES: PrinterProfile[] = [
  {
    id: 'voron_24_350',
    name: 'Voron 2.4 R2 [350mm³]',
    type: 'CoreXY Quad-Gantry',
    bedSize: [350, 350, 330],
    maxVelocity: 500,
    maxAccel: 12000,
    host: typeof window !== 'undefined' ? window.location.hostname || '127.0.0.1' : '127.0.0.1',
    port: 7125
  },
  {
    id: 'voron_v02',
    name: 'Voron V0.2 [120mm³]',
    type: 'CoreXY Mini',
    bedSize: [120, 120, 120],
    maxVelocity: 600,
    maxAccel: 20000,
    host: '127.0.0.1',
    port: 7125
  },
  {
    id: 'ratrig_vcore4',
    name: 'RatRig V-Core 4 [400mm³]',
    type: 'Hybrid CoreXY Triple-Z',
    bedSize: [400, 400, 400],
    maxVelocity: 450,
    maxAccel: 10000,
    host: '127.0.0.1',
    port: 7125
  },
  {
    id: 'ender_ng_corexy',
    name: 'Ender 3 NG CoreXY [235mm³]',
    type: 'Converted CoreXY Dual-Z',
    bedSize: [235, 235, 250],
    maxVelocity: 350,
    maxAccel: 7500,
    host: '127.0.0.1',
    port: 7125
  }
];

class KlipperService {
  private ws: WebSocket | null = null;
  private reqId: number = 1;
  private listeners: Set<StateListener> = new Set();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private emitPending: boolean = false;
  private pendingRequests: Map<number, (res: any) => void> = new Map();
  private httpBaseUrl: string;

  public state: PrinterState;

  constructor() {
    const initialHost = getSavedHost();
    const { wsUrl, httpUrl } = parseHostToUrls(initialHost);
    this.httpBaseUrl = httpUrl;

    // Real, clean un-emulated initial state (0°C, clean standby, real telemetry)
    this.state = {
      connected: false,
      connecting: false,
      simulated: false,
      serverUrl: wsUrl,
      activeProfileId: 'voron_24_350',
      profiles: PRINTER_PROFILES,
      homedAxes: { x: false, y: false, z: false },
      toolhead: { x: 0.0, y: 0.0, z: 0.0, e: 0.0 },
      limits: {
        velocity: 0,
        max_velocity: 300,
        accel: 3000,
        max_accel: 5000,
        square_corner_velocity: 5.0
      },
      extruder: { actual: 0.0, target: 0.0, power: 0.0 },
      bed: { actual: 0.0, target: 0.0, power: 0.0 },
      chamber: { actual: 0.0, target: 0.0, power: 0.0 },
      fan: 0.0,
      printStats: {
        filename: '',
        state: 'standby',
        total_duration: 0,
        print_duration: 0,
        filament_used: 0,
        progress: 0.0,
        current_layer: 0,
        total_layers: 0,
        speed: 100,
        flow: 100
      },
      gcodeMove: {
        speed_factor: 1.0,
        extrude_factor: 1.0,
        homing_origin: [0, 0, 0, 0],
        position: [0.0, 0.0, 0.0, 0.0],
        gcode_position: [0.0, 0.0, 0.0, 0.0]
      },
      imu: {
        roll: 0.0,
        pitch: 0.0,
        yaw: 0.0,
        gx: 0.0,
        gy: 0.0,
        gz: 1.0,
        peakG: 0.0,
        skewAngle: 0.0,
        vibrationRms: 0.0,
        shaperFreqX: 50.0,
        shaperFreqY: 50.0,
        recommendedShaperX: 'MZV',
        recommendedShaperY: 'MZV'
      },
      pressureAdvance: 0.0,
      zOffset: 0.0,
      volumetricFlow: 0.0,
      bedMesh: [],
      logs: [
        {
          id: 'init_1',
          time: new Date().toLocaleTimeString(),
          type: 'system',
          text: `// Klipper HMI Initialized - Łączenie z Moonraker (${wsUrl})...`
        }
      ],
      gcodeFiles: [],
      screwsTilt: []
    };

    this.startHttpPolling();
    this.tryConnect();
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    if (this.emitPending) return;
    this.emitPending = true;
    requestAnimationFrame(() => {
      this.emitPending = false;
      const snapshot = { ...this.state };
      this.listeners.forEach((listener) => {
        try {
          listener(snapshot);
        } catch (e) {
          console.error('Listener notify error:', e);
        }
      });
    });
  }

  public setPrinterProfile(profileId: string) {
    const prof = this.state.profiles.find((p) => p.id === profileId);
    if (!prof) return;
    this.state.activeProfileId = profileId;
    this.state.limits.max_velocity = prof.maxVelocity;
    this.state.limits.max_accel = prof.maxAccel;
    this.addLog('system', `Przełączono aktywny profil drukarki: ${prof.name}`);
    soundSynth.playRelayClick(true);
    this.notify();
  }

  public setServerUrl(hostAddress: string) {
    const { wsUrl, httpUrl, cleanHost } = parseHostToUrls(hostAddress);
    this.httpBaseUrl = httpUrl;
    this.state.serverUrl = wsUrl;

    try {
      localStorage.setItem('klipper_moonraker_host', cleanHost);
    } catch {}

    this.addLog('system', `Adres Moonraker zapisany: ${cleanHost} (${wsUrl})`);
    this.reconnect();
  }

  public reconnect() {
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.tryConnect();
  }

  private tryConnect() {
    if (typeof window === 'undefined') return;
    this.state.connecting = true;
    this.notify();

    try {
      this.ws = new WebSocket(this.state.serverUrl);

      this.ws.onopen = () => {
        this.state.connected = true;
        this.state.connecting = false;
        this.state.simulated = false;
        this.addLog('system', `✅ Połączono z Klipper Moonraker: ${this.state.serverUrl}`);
        this.notify();

        // 1. Query info
        this.sendJsonRpc('printer.info').then((info) => {
          if (info?.result?.state) {
            this.addLog('system', `Status Klippera: ${info.result.state.toUpperCase()} (${info.result.state_message || 'OK'})`);
          }
        }).catch(() => {});

        // 2. Discover available objects and subscribe
        this.discoverAndSubscribeObjects();

        // 3. Fetch real gcode files from Moonraker
        this.fetchGcodeFilesList();

        // 4. Fetch bed mesh if available
        this.fetchBedMesh();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMoonrakerMessage(data);
        } catch {}
      };

      this.ws.onclose = () => {
        this.state.connected = false;
        this.state.connecting = false;
        this.notify();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.state.connected = false;
        this.state.connecting = false;
        this.notify();
      };
    } catch {
      this.state.connected = false;
      this.state.connecting = false;
      this.notify();
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.tryConnect();
    }, 4000);
  }

  private async discoverAndSubscribeObjects() {
    try {
      const listRes = await this.sendJsonRpc('printer.objects.list');
      const objectsList: string[] = listRes?.result?.objects || [];

      // Target relevant objects that exist
      const subscribeMap: Record<string, null> = {
        webhooks: null,
        toolhead: null,
        extruder: null,
        heater_bed: null,
        fan: null,
        print_stats: null,
        gcode_move: null,
        virtual_sdcard: null,
        display_status: null
      };

      // Add any additional dynamic temperature sensors, fans, or heaters
      objectsList.forEach((objName) => {
        if (
          objName.startsWith('temperature_sensor ') ||
          objName.startsWith('heater_generic ') ||
          objName.startsWith('temperature_fan ') ||
          objName.startsWith('extruder') ||
          objName === 'bed_mesh' ||
          objName === 'screws_tilt_adjust' ||
          objName === 'quad_gantry_level' ||
          objName === 'z_tilt'
        ) {
          subscribeMap[objName] = null;
        }
      });

      // Send subscription
      await this.sendJsonRpc('printer.objects.subscribe', { objects: subscribeMap });

      // Immediate query to populate all initial values
      const queryRes = await this.sendJsonRpc('printer.objects.query', { objects: subscribeMap });
      if (queryRes?.result?.status) {
        this.applyStatusUpdate(queryRes.result.status);
      }
    } catch (err) {
      // Fallback subscribe to standard objects
      this.sendJsonRpc('printer.objects.subscribe', {
        objects: {
          toolhead: null,
          extruder: null,
          heater_bed: null,
          fan: null,
          print_stats: null,
          gcode_move: null,
          virtual_sdcard: null,
          display_status: null
        }
      });
      this.sendJsonRpc('printer.objects.query', {
        objects: {
          toolhead: null,
          extruder: null,
          heater_bed: null,
          fan: null,
          print_stats: null,
          gcode_move: null,
          virtual_sdcard: null,
          display_status: null
        }
      }).then((res) => {
        if (res?.result?.status) this.applyStatusUpdate(res.result.status);
      });
    }
  }

  private handleMoonrakerMessage(data: any) {
    // Check if this is a response to a pending request ID
    if (typeof data.id === 'number' && this.pendingRequests.has(data.id)) {
      const resolver = this.pendingRequests.get(data.id);
      this.pendingRequests.delete(data.id);
      if (resolver) resolver(data);
    }

    // Check status update notifications (notify_status_update or notify_gcode_response)
    if (data.method === 'notify_status_update' && data.params && data.params[0]) {
      this.applyStatusUpdate(data.params[0]);
    } else if (data.method === 'notify_gcode_response' && data.params && data.params[0]) {
      this.addLog('response', String(data.params[0]));
    } else if (data.result && data.result.status) {
      this.applyStatusUpdate(data.result.status);
    }
  }

  private applyStatusUpdate(status: any) {
    if (!status || typeof status !== 'object') return;
    let changed = false;

    // Toolhead position & homing
    if (status.toolhead) {
      if (Array.isArray(status.toolhead.position)) {
        this.state.toolhead.x = Number(status.toolhead.position[0]) || 0;
        this.state.toolhead.y = Number(status.toolhead.position[1]) || 0;
        this.state.toolhead.z = Number(status.toolhead.position[2]) || 0;
        this.state.toolhead.e = Number(status.toolhead.position[3]) || 0;
        changed = true;
      }
      if (typeof status.toolhead.homed_axes === 'string') {
        const h = status.toolhead.homed_axes.toLowerCase();
        this.state.homedAxes = {
          x: h.includes('x'),
          y: h.includes('y'),
          z: h.includes('z')
        };
        changed = true;
      }
      if (typeof status.toolhead.max_velocity === 'number') {
        this.state.limits.max_velocity = status.toolhead.max_velocity;
      }
      if (typeof status.toolhead.max_accel === 'number') {
        this.state.limits.max_accel = status.toolhead.max_accel;
      }
      if (typeof status.toolhead.square_corner_velocity === 'number') {
        this.state.limits.square_corner_velocity = status.toolhead.square_corner_velocity;
      }
    }

    // Extruder (Hotend)
    if (status.extruder) {
      if (typeof status.extruder.temperature === 'number') {
        this.state.extruder.actual = status.extruder.temperature;
        changed = true;
      }
      if (typeof status.extruder.target === 'number') {
        this.state.extruder.target = status.extruder.target;
        changed = true;
      }
      if (typeof status.extruder.power === 'number') {
        this.state.extruder.power = status.extruder.power;
        changed = true;
      }
      if (typeof status.extruder.pressure_advance === 'number') {
        this.state.pressureAdvance = status.extruder.pressure_advance;
      }
    }

    // Heated Bed
    if (status.heater_bed) {
      if (typeof status.heater_bed.temperature === 'number') {
        this.state.bed.actual = status.heater_bed.temperature;
        changed = true;
      }
      if (typeof status.heater_bed.target === 'number') {
        this.state.bed.target = status.heater_bed.target;
        changed = true;
      }
      if (typeof status.heater_bed.power === 'number') {
        this.state.bed.power = status.heater_bed.power;
        changed = true;
      }
    }

    // Chamber sensor / heater / fan
    const chamberObj =
      status.chamber ||
      status['heater_generic chamber'] ||
      status['temperature_sensor chamber'] ||
      status['temperature_fan chamber'] ||
      status['temperature_sensor chamber_temp'];

    if (chamberObj) {
      if (typeof chamberObj.temperature === 'number') {
        this.state.chamber.actual = chamberObj.temperature;
        changed = true;
      }
      if (typeof chamberObj.target === 'number') {
        this.state.chamber.target = chamberObj.target;
        changed = true;
      }
      if (typeof chamberObj.power === 'number') {
        this.state.chamber.power = chamberObj.power;
        changed = true;
      }
    }

    // Part cooling fan
    if (status.fan && typeof status.fan.speed === 'number') {
      this.state.fan = status.fan.speed;
      changed = true;
    }

    // Print stats
    if (status.print_stats) {
      if (typeof status.print_stats.state === 'string') {
        this.state.printStats.state = status.print_stats.state as any;
        changed = true;
      }
      if (typeof status.print_stats.filename === 'string') {
        this.state.printStats.filename = status.print_stats.filename;
        changed = true;
      }
      if (typeof status.print_stats.total_duration === 'number') {
        this.state.printStats.total_duration = status.print_stats.total_duration;
      }
      if (typeof status.print_stats.print_duration === 'number') {
        this.state.printStats.print_duration = status.print_stats.print_duration;
      }
      if (typeof status.print_stats.filament_used === 'number') {
        this.state.printStats.filament_used = status.print_stats.filament_used;
      }
    }

    // Virtual SD Card / Display Status progress
    if (status.virtual_sdcard && typeof status.virtual_sdcard.progress === 'number') {
      this.state.printStats.progress = status.virtual_sdcard.progress;
      changed = true;
    } else if (status.display_status && typeof status.display_status.progress === 'number') {
      this.state.printStats.progress = status.display_status.progress;
      changed = true;
    }

    // GCode move (speed factor, flow factor)
    if (status.gcode_move) {
      if (typeof status.gcode_move.speed_factor === 'number') {
        this.state.gcodeMove.speed_factor = status.gcode_move.speed_factor;
        this.state.printStats.speed = Math.round(status.gcode_move.speed_factor * 100);
        changed = true;
      }
      if (typeof status.gcode_move.extrude_factor === 'number') {
        this.state.gcodeMove.extrude_factor = status.gcode_move.extrude_factor;
        this.state.printStats.flow = Math.round(status.gcode_move.extrude_factor * 100);
        changed = true;
      }
    }

    // Bed Mesh
    if (status.bed_mesh) {
      if (Array.isArray(status.bed_mesh.probed_matrix) && status.bed_mesh.probed_matrix.length > 0) {
        this.state.bedMesh = status.bed_mesh.probed_matrix;
        changed = true;
      } else if (Array.isArray(status.bed_mesh.mesh_matrix) && status.bed_mesh.mesh_matrix.length > 0) {
        this.state.bedMesh = status.bed_mesh.mesh_matrix;
        changed = true;
      }
    }

    if (changed) {
      this.notify();
    }
  }

  // Backup HTTP Polling Engine to guarantee 100% telemetry freshness
  private startHttpPolling() {
    if (this.pollInterval) clearInterval(this.pollInterval);

    this.pollInterval = setInterval(async () => {
      if (typeof window === 'undefined') return;

      try {
        const queryUrl = `${this.httpBaseUrl}/printer/objects/query?extruder&heater_bed&toolhead&print_stats&fan&gcode_move&virtual_sdcard&display_status`;
        const res = await fetch(queryUrl, { signal: AbortSignal.timeout(2500) });
        if (res.ok) {
          const json = await res.json();
          if (json?.result?.status) {
            if (!this.state.connected) {
              this.state.connected = true;
              this.state.connecting = false;
            }
            this.applyStatusUpdate(json.result.status);
          }
        }
      } catch {
        // If HTTP poll fails and WS is not open, mark state as disconnected
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
          if (this.state.connected) {
            this.state.connected = false;
            this.notify();
          }
        }
      }
    }, 2000);
  }

  public async fetchGcodeFilesList() {
    try {
      const url = `${this.httpBaseUrl}/server/files/list?root=gcodes`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.result)) {
          const files: GCodeFile[] = json.result.map((f: any) => ({
            filename: f.filename || f.path,
            size: f.size || 0,
            modified: f.modified ? f.modified * 1000 : Date.now(),
            estimated_time: f.estimated_time || f.history?.total_duration || 0,
            filament_total: f.filament_total || 0,
            layer_height: f.layer_height || 0.2
          }));
          this.state.gcodeFiles = files;
          this.notify();
        }
      }
    } catch {}
  }

  public async fetchBedMesh() {
    try {
      const url = `${this.httpBaseUrl}/printer/objects/query?bed_mesh`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const json = await res.json();
        const mesh = json?.result?.status?.bed_mesh;
        if (mesh) {
          const mat = mesh.probed_matrix || mesh.mesh_matrix;
          if (Array.isArray(mat) && mat.length > 0) {
            this.state.bedMesh = mat;
            this.notify();
          }
        }
      }
    } catch {}
  }

  public sendJsonRpc(method: string, params: any = {}): Promise<any> {
    const id = this.reqId++;
    const payload = { jsonrpc: '2.0', method, params, id };

    return new Promise((resolve) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.pendingRequests.set(id, resolve);
        try {
          this.ws.send(JSON.stringify(payload));
        } catch {
          this.pendingRequests.delete(id);
          resolve(null);
        }
        // Timeout cleanup after 6 seconds
        setTimeout(() => {
          if (this.pendingRequests.has(id)) {
            this.pendingRequests.delete(id);
            resolve(null);
          }
        }, 6000);
      } else {
        // Fallback to HTTP POST if WebSocket is not open
        this.sendHttpJsonRpc(method, params).then(resolve).catch(() => resolve(null));
      }
    });
  }

  private async sendHttpJsonRpc(method: string, params: any): Promise<any> {
    try {
      if (method === 'printer.gcode.script') {
        const res = await fetch(`${this.httpBaseUrl}/printer/gcode/script`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ script: params.script }),
          signal: AbortSignal.timeout(3000)
        });
        return await res.json();
      }
      return null;
    } catch {
      return null;
    }
  }

  public addLog(type: 'command' | 'response' | 'error' | 'system', text: string) {
    const logItem = {
      id: Math.random().toString(36).substring(2, 9),
      time: new Date().toLocaleTimeString(),
      type,
      text
    };
    this.state.logs = [logItem, ...this.state.logs.slice(0, 49)];
    this.notify();
  }

  public sendGcode(gcode: string): Promise<any> {
    this.addLog('command', gcode);
    soundSynth.playDeepClick();

    const commands = gcode.split('\n').map(c => c.trim()).filter(Boolean);

    // Send via JSON-RPC or HTTP
    return Promise.all(
      commands.map(cmd => this.sendJsonRpc('printer.gcode.script', { script: cmd }))
    );
  }

  public jog(axis: 'X' | 'Y' | 'Z' | 'E', distance: number, feedrate = 3000) {
    soundSynth.playStepperStep();
    if (axis === 'E') {
      this.sendGcode(`M83\nG1 E${distance} F300`);
    } else {
      this.sendGcode(`G91\nG1 ${axis}${distance} F${feedrate}\nG90`);
    }
  }

  public jogRelative(axis: 'X' | 'Y' | 'Z' | 'E', distance: number, feedrate = 3000) {
    this.jog(axis, distance, feedrate);
  }

  public startPrint(filename: string) {
    this.addLog('system', `Wysyłanie polecenia startu druku: ${filename}`);
    this.sendGcode(`SDCARD_PRINT_FILE FILENAME="${filename}"`);
  }

  public setSpeedMultiplier(percent: number) {
    this.sendGcode(`M220 S${percent}`);
  }

  public setExtruderTemp(temp: number) {
    this.setHeaterTemp('extruder', temp);
  }

  public setBedTemp(temp: number) {
    this.setHeaterTemp('bed', temp);
  }

  public setFlowMultiplier(percent: number) {
    this.sendGcode(`M221 S${percent}`);
  }

  public resumePrint() {
    this.sendGcode('RESUME');
  }

  public pausePrint() {
    this.sendGcode('PAUSE');
  }

  public cancelPrint() {
    this.sendGcode('CANCEL_PRINT');
  }

  public setZOffset(offset: number) {
    this.state.zOffset = offset;
    this.sendGcode(`SET_GCODE_OFFSET Z_ADJUST=${offset.toFixed(3)} MOVE=1`);
  }

  public homeAll() {
    soundSynth.playRelayClick(true);
    this.sendGcode('G28');
  }

  public emergencyStop() {
    soundSynth.playAlarm();
    this.sendGcode('M112');
  }

  public turnOffHeaters() {
    soundSynth.playRelayClick(false);
    this.sendGcode('TURN_OFF_HEATERS\nM104 S0\nM140 S0');
  }

  public setHeaterTemp(heater: 'extruder' | 'bed' | 'chamber', temp: number) {
    soundSynth.playRelayClick(temp > 0);
    if (heater === 'extruder') {
      this.sendGcode(`M104 S${temp}`);
    } else if (heater === 'bed') {
      this.sendGcode(`M140 S${temp}`);
    } else {
      this.sendGcode(`SET_HEATER_TEMPERATURE HEATER=chamber TARGET=${temp}`);
    }
  }

  public triggerShowOffDemo(demoType: string = 'infinite_acrobatics') {
    this.addLog('system', `Ruch testowy / kalibracyjny G28 & G1 X175 Y175 F12000`);
    this.sendGcode('G28\nG90\nG1 X175 Y175 Z25 F12000');
  }

  public stopShowOffDemo() {
    this.sendGcode('M112');
  }
}

export const klipper = new KlipperService();
