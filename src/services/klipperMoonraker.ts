/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Moonraker WebSocket JSON-RPC 2.0 Client + Embedded High-Precision Klipper Simulator
 */

import { PrinterState, ScrewsTiltPoint, GCodeFile, PrinterProfile } from '../types';
import { soundSynth } from '../audio/synth';

type StateListener = (state: PrinterState) => void;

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

const INITIAL_SCREWS: ScrewsTiltPoint[] = [
  { id: 'FL', name: 'Front Left [Ref]', x: 30, y: 30, zDelta: 0.00, turns: '00:00 (Base)', direction: 'BASE', degrees: 0 },
  { id: 'FR', name: 'Front Right', x: 320, y: 30, zDelta: -0.04, turns: 'CW 00:02', direction: 'CW', degrees: 14.4 },
  { id: 'RR', name: 'Rear Right', x: 320, y: 320, zDelta: 0.03, turns: 'CCW 00:02', direction: 'CCW', degrees: 10.8 },
  { id: 'RL', name: 'Rear Left', x: 30, y: 320, zDelta: -0.02, turns: 'CW 00:01', direction: 'CW', degrees: 7.2 }
];

const INITIAL_GCODES: GCodeFile[] = [
  { filename: 'Voron_Stealthburner_MainBody.gcode', size: 8420850, modified: Date.now() - 3600000, estimated_time: 4620, filament_total: 48.4, layer_height: 0.2 },
  { filename: 'Benchy_Speed_PLA_300mms.gcode', size: 3820900, modified: Date.now() - 86400000, estimated_time: 1450, filament_total: 14.2, layer_height: 0.2 },
  { filename: 'Dragon_Articulated_SilkGold.gcode', size: 12940000, modified: Date.now() - 172800000, estimated_time: 12600, filament_total: 102.1, layer_height: 0.16 },
  { filename: 'Bed_Tramming_Grid_PETG.gcode', size: 450200, modified: Date.now() - 400000000, estimated_time: 680, filament_total: 3.1, layer_height: 0.28 },
  { filename: 'ADXL345_Resonance_Tower.gcode', size: 2100400, modified: Date.now() - 500000000, estimated_time: 1800, filament_total: 12.5, layer_height: 0.2 }
];

const INITIAL_BED_MESH = [
  [0.024, 0.012, -0.005, -0.018, -0.028],
  [0.018, 0.008, 0.002, -0.010, -0.019],
  [0.005, -0.002, 0.000, -0.008, -0.014],
  [-0.008, -0.012, -0.010, -0.015, -0.022],
  [-0.019, -0.025, -0.028, -0.034, -0.041]
];

class KlipperService {
  private ws: WebSocket | null = null;
  private reqId: number = 1;
  private listeners: Set<StateListener> = new Set();
  private simInterval: ReturnType<typeof setInterval> | null = null;
  private demoInterval: ReturnType<typeof setInterval> | null = null;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private emitPending = false;

  public state: PrinterState = {
    connected: false,
    connecting: false,
    simulated: true,
    serverUrl: typeof window !== 'undefined'
      ? `ws://${window.location.hostname || '127.0.0.1'}:7125/websocket`
      : 'ws://127.0.0.1:7125/websocket',
    activeProfileId: 'voron_24_350',
    profiles: PRINTER_PROFILES,
    homedAxes: { x: true, y: true, z: true },
    toolhead: { x: 175.0, y: 175.0, z: 24.8, e: 14.8 },
    limits: {
      velocity: 0,
      max_velocity: 500,
      accel: 10000,
      max_accel: 12000,
      square_corner_velocity: 5.0
    },
    extruder: { actual: 245.2, target: 245.0, power: 0.48 },
    bed: { actual: 105.1, target: 105.0, power: 0.62 },
    chamber: { actual: 54.8, target: 60.0, power: 0.35 },
    fan: 0.80,
    printStats: {
      filename: 'Voron_Stealthburner_MainBody.gcode',
      state: 'printing',
      total_duration: 7420,
      print_duration: 4210,
      filament_used: 14.8,
      progress: 0.567,
      current_layer: 142,
      total_layers: 380,
      speed: 150,
      flow: 100
    },
    gcodeMove: {
      speed_factor: 1.0,
      extrude_factor: 1.0,
      homing_origin: [0, 0, 0, 0],
      position: [175.0, 175.0, 24.8, 14.8],
      gcode_position: [175.0, 175.0, 24.8, 14.8]
    },
    imu: {
      roll: 0.02,
      pitch: -0.01,
      yaw: 0,
      gx: 0.02,
      gy: -0.01,
      gz: 0.98,
      peakG: 2.14,
      skewAngle: 0.03,
      vibrationRms: 0.42,
      shaperFreqX: 54.2,
      shaperFreqY: 46.8,
      recommendedShaperX: 'MZV (54.2 Hz, max 8600 mm/s²)',
      recommendedShaperY: 'EI (46.8 Hz, max 6200 mm/s²)'
    },
    pressureAdvance: 0.038,
    zOffset: -0.845,
    volumetricFlow: 22.4,
    bedMesh: INITIAL_BED_MESH,
    logs: [
      { id: '1', time: new Date().toLocaleTimeString(), type: 'system', text: '// Klipper HMI Initialized - Active profile: Voron 2.4 R2' },
      { id: '2', time: new Date().toLocaleTimeString(), type: 'system', text: '// Connected to Moonraker API Engine (Auto-detect mode active)' },
      { id: '3', time: new Date().toLocaleTimeString(), type: 'command', text: 'M109 S245 ; Hotend Target Reached' }
    ],
    gcodeFiles: INITIAL_GCODES,
    screwsTilt: INITIAL_SCREWS
  };

  constructor() {
    this.startSimulationEngine();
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

  public setServerUrl(url: string) {
    let clean = url.trim();
    if (!clean.startsWith('ws://') && !clean.startsWith('wss://')) {
      clean = `ws://${clean}`;
    }
    if (!clean.endsWith('/websocket')) {
      clean = `${clean}/websocket`;
    }
    this.state.serverUrl = clean;
    this.addLog('system', `Adres Moonraker zmieniony na: ${clean}`);
    this.reconnect();
  }

  public reconnect() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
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
        this.addLog('system', `✅ Połączono z fizycznym Klipper Moonraker (${this.state.serverUrl})`);
        this.notify();
        
        // Subscribe to real-time telemetry
        this.sendJsonRpc('printer.objects.subscribe', {
          objects: {
            toolhead: null,
            extruder: null,
            heater_bed: null,
            fan: null,
            print_stats: null,
            gcode_move: null,
            chamber: null,
            'heater_generic chamber': null,
            'temperature_sensor chamber': null,
            'temperature_fan chamber': null
          }
        });

        // Immediately query current status for instant temperatures
        this.sendJsonRpc('printer.objects.query', {
          objects: {
            toolhead: null,
            extruder: null,
            heater_bed: null,
            fan: null,
            print_stats: null,
            gcode_move: null,
            chamber: null,
            'heater_generic chamber': null,
            'temperature_sensor chamber': null,
            'temperature_fan chamber': null
          }
        });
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
        this.state.simulated = true;
        this.notify();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.state.connected = false;
        this.state.connecting = false;
        this.state.simulated = true;
        this.notify();
      };
    } catch {
      this.state.connected = false;
      this.state.connecting = false;
      this.state.simulated = true;
      this.notify();
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.tryConnect();
    }, 6000);
  }

  private handleMoonrakerMessage(data: any) {
    // Check both notify_status_update notifications AND printer.objects.query / subscribe results
    const status = (data.method === 'notify_status_update' && data.params && data.params[0])
      ? data.params[0]
      : (data.result && data.result.status)
        ? data.result.status
        : null;

    if (status) {
      if (status.toolhead) {
        if (Array.isArray(status.toolhead.position)) {
          this.state.toolhead.x = status.toolhead.position[0];
          this.state.toolhead.y = status.toolhead.position[1];
          this.state.toolhead.z = status.toolhead.position[2];
        }
      }
      if (status.extruder) {
        if (typeof status.extruder.temperature === 'number') this.state.extruder.actual = status.extruder.temperature;
        if (typeof status.extruder.target === 'number') this.state.extruder.target = status.extruder.target;
        if (typeof status.extruder.power === 'number') this.state.extruder.power = status.extruder.power;
      }
      if (status.heater_bed) {
        if (typeof status.heater_bed.temperature === 'number') this.state.bed.actual = status.heater_bed.temperature;
        if (typeof status.heater_bed.target === 'number') this.state.bed.target = status.heater_bed.target;
        if (typeof status.heater_bed.power === 'number') this.state.bed.power = status.heater_bed.power;
      }
      // Chamber heater or sensor
      const chamberObj = status.chamber || status['heater_generic chamber'] || status['temperature_sensor chamber'] || status['temperature_fan chamber'];
      if (chamberObj) {
        if (typeof chamberObj.temperature === 'number') this.state.chamber.actual = chamberObj.temperature;
        if (typeof chamberObj.target === 'number') this.state.chamber.target = chamberObj.target;
        if (typeof chamberObj.power === 'number') this.state.chamber.power = chamberObj.power;
      }
      if (status.fan && typeof status.fan.speed === 'number') {
        this.state.fan = status.fan.speed;
      }
      if (status.print_stats) {
        if (status.print_stats.state) this.state.printStats.state = status.print_stats.state;
        if (typeof status.print_stats.progress === 'number') this.state.printStats.progress = status.print_stats.progress;
        if (typeof status.print_stats.filename === 'string') this.state.printStats.filename = status.print_stats.filename;
        if (typeof status.print_stats.filament_used === 'number') this.state.printStats.filament_used = status.print_stats.filament_used;
      }
      if (status.gcode_move) {
        if (typeof status.gcode_move.speed_factor === 'number') this.state.gcodeMove.speed_factor = status.gcode_move.speed_factor;
        if (typeof status.gcode_move.extrude_factor === 'number') this.state.gcodeMove.extrude_factor = status.gcode_move.extrude_factor;
      }
      this.notify();
    }
  }

  private sendJsonRpc(method: string, params: any = {}): Promise<any> {
    const id = this.reqId++;
    const payload = { jsonrpc: '2.0', method, params, id };
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      return Promise.resolve({ result: 'sent' });
    }
    return Promise.resolve({ result: 'simulated' });
  }

  public addLog(type: 'command' | 'response' | 'error' | 'system', text: string) {
    const logItem = {
      id: Math.random().toString(36).substring(2, 9),
      time: new Date().toLocaleTimeString(),
      type,
      text
    };
    this.state.logs = [logItem, ...this.state.logs.slice(0, 45)];
    this.notify();
  }

  public sendGcode(gcode: string): Promise<any> {
    this.addLog('command', gcode);
    soundSynth.playDeepClick();

    if (this.state.connected) {
      return this.sendJsonRpc('printer.gcode.script', { script: gcode });
    }

    // High fidelity simulator responses
    const upper = gcode.trim().toUpperCase();
    if (upper === 'G28' || upper.startsWith('G28')) {
      this.state.homedAxes = { x: true, y: true, z: true };
      this.state.toolhead = { x: 175, y: 175, z: 10, e: 0 };
      this.addLog('system', '// Axes X, Y, Z homed [G28]');
    } else if (upper === 'TURN_OFF_HEATERS' || upper.startsWith('TURN_OFF_HEATERS')) {
      this.state.extruder.target = 0;
      this.state.bed.target = 0;
      this.state.chamber.target = 0;
      this.addLog('response', '// Wszystkie grzałki wyłączone (TURN_OFF_HEATERS -> 0°C)');
    } else if (upper.startsWith('M104') || upper.startsWith('M109')) {
      const match = upper.match(/S(\d+(\.\d+)?)/);
      if (match) {
        this.state.extruder.target = parseFloat(match[1]);
        this.addLog('response', `// Hotend target set to ${this.state.extruder.target}°C`);
      }
    } else if (upper.startsWith('M140') || upper.startsWith('M190')) {
      const match = upper.match(/S(\d+(\.\d+)?)/);
      if (match) {
        this.state.bed.target = parseFloat(match[1]);
        this.addLog('response', `// Bed target set to ${this.state.bed.target}°C`);
      }
    } else if (upper.startsWith('SET_HEATER_TEMPERATURE')) {
      const heaterMatch = upper.match(/HEATER=([a-zA-Z0-9_]+)/);
      const targetMatch = upper.match(/TARGET=(\d+(\.\d+)?)/);
      if (targetMatch) {
        const tVal = parseFloat(targetMatch[1]);
        const hName = heaterMatch ? heaterMatch[1].toLowerCase() : '';
        if (hName.includes('bed')) this.state.bed.target = tVal;
        else if (hName.includes('extruder')) this.state.extruder.target = tVal;
        else if (hName.includes('chamber')) this.state.chamber.target = tVal;
      }
    } else if (upper.startsWith('M106')) {
      const match = upper.match(/S(\d+)/);
      this.state.fan = match ? parseFloat(match[1]) / 255 : 1.0;
      this.addLog('response', `// Fan speed: ${Math.round(this.state.fan * 100)}%`);
    } else if (upper === 'M107') {
      this.state.fan = 0;
      this.addLog('response', '// Fan disabled');
    } else if (upper.startsWith('M220')) {
      const match = upper.match(/S(\d+)/);
      if (match) {
        this.state.gcodeMove.speed_factor = parseFloat(match[1]) / 100;
        this.addLog('response', `// Speed multiplier: ${match[1]}%`);
      }
    } else if (upper.startsWith('M221')) {
      const match = upper.match(/S(\d+)/);
      if (match) {
        this.state.gcodeMove.extrude_factor = parseFloat(match[1]) / 100;
        this.addLog('response', `// Flow multiplier: ${match[1]}%`);
      }
    } else if (upper === 'M112') {
      this.state.printStats.state = 'error';
      soundSynth.playAlarm();
      this.addLog('error', '!! EMERGENCY STOP (M112) ACTIVATED');
    } else if (upper === 'PAUSE') {
      this.state.printStats.state = 'paused';
      this.addLog('system', '// Print job paused');
    } else if (upper === 'RESUME') {
      this.state.printStats.state = 'printing';
      this.addLog('system', '// Print job resumed');
    } else if (upper === 'CANCEL_PRINT') {
      this.state.printStats.state = 'cancelled';
      this.addLog('system', '// Print job cancelled');
    } else if (upper.startsWith('G1') || upper.startsWith('G0')) {
      const xMatch = upper.match(/X(-?\d+(\.\d+)?)/);
      const yMatch = upper.match(/Y(-?\d+(\.\d+)?)/);
      const zMatch = upper.match(/Z(-?\d+(\.\d+)?)/);
      if (xMatch) this.state.toolhead.x = parseFloat(xMatch[1]);
      if (yMatch) this.state.toolhead.y = parseFloat(yMatch[1]);
      if (zMatch) this.state.toolhead.z = parseFloat(zMatch[1]);
    }
    this.notify();
    return Promise.resolve({ result: 'ok' });
  }

  public jog(axis: 'X' | 'Y' | 'Z' | 'E', distance: number, feedrate = 3000) {
    soundSynth.playStepperStep();
    if (axis === 'E') {
      this.sendGcode(`M83\nG1 E${distance} F300`);
      this.state.toolhead.e += distance;
    } else {
      this.sendGcode(`G91\nG1 ${axis}${distance} F${feedrate}\nG90`);
      const key = axis.toLowerCase() as 'x' | 'y' | 'z';
      this.state.toolhead[key] += distance;
    }
    this.notify();
  }

  public jogRelative(axis: 'X' | 'Y' | 'Z' | 'E', distance: number, feedrate = 3000) {
    this.jog(axis, distance, feedrate);
  }

  public startPrint(filename: string) {
    this.addLog('system', `Rozpoczęto drukowanie pliku: ${filename}`);
    this.state.printStats.filename = filename;
    this.state.printStats.state = 'printing';
    this.state.printStats.progress = 0.01;
    this.sendGcode(`SDCARD_PRINT_FILE FILENAME="${filename}"`);
    this.notify();
  }

  public setSpeedMultiplier(percent: number) {
    this.state.gcodeMove.speed_factor = percent / 100;
    this.sendGcode(`M220 S${percent}`);
    soundSynth.playTurbineRev(percent / 500);
    this.notify();
  }

  public setExtruderTemp(temp: number) {
    this.setHeaterTemp('extruder', temp);
  }

  public setBedTemp(temp: number) {
    this.setHeaterTemp('bed', temp);
  }

  public setFlowMultiplier(percent: number) {
    this.state.gcodeMove.extrude_factor = percent / 100;
    this.sendGcode(`M221 S${percent}`);
    this.notify();
  }

  public resumePrint() {
    this.sendGcode('RESUME');
    this.state.printStats.state = 'printing';
    this.notify();
  }

  public pausePrint() {
    this.sendGcode('PAUSE');
    this.state.printStats.state = 'paused';
    this.notify();
  }

  public cancelPrint() {
    this.sendGcode('CANCEL_PRINT');
    this.state.printStats.state = 'cancelled';
    this.notify();
  }

  public setZOffset(offset: number) {
    this.state.zOffset = offset;
    this.sendGcode(`SET_GCODE_OFFSET Z_ADJUST=${offset.toFixed(3)} MOVE=1`);
    this.notify();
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
    this.state.extruder.target = 0;
    this.state.bed.target = 0;
    this.state.chamber.target = 0;
    this.addLog('system', '❄️ Wymuszone wyłączenie wszystkich grzałek (0°C)');
    this.notify();
  }

  public setHeaterTemp(heater: 'extruder' | 'bed' | 'chamber', temp: number) {
    soundSynth.playRelayClick(temp > 0);
    if (heater === 'extruder') {
      this.sendGcode(`M104 S${temp}`);
      this.state.extruder.target = temp;
    } else if (heater === 'bed') {
      this.sendGcode(`M140 S${temp}`);
      this.state.bed.target = temp;
    } else {
      this.sendGcode(`SET_HEATER_TEMPERATURE HEATER=chamber TARGET=${temp}`);
      this.state.chamber.target = temp;
    }
    this.notify();
  }

  /**
   * "Strzel pokazówkę" - Infinite high-energy acrobatic routine (Circles, Triangles, Squares, Sweeps, Fast/Slow)
   * Runs continuously until explicitly cancelled or E-STOP is pressed.
   */
  public triggerShowOffDemo(demoType: 'speed_450' | 'vortex_dance' | 'thermal_stress' | 'mesh_scan' | 'infinite_acrobatics' = 'infinite_acrobatics') {
    if (this.state.isDemoRunning) {
      this.stopShowOffDemo();
      return;
    }

    this.state.isDemoRunning = true;
    this.state.demoProgress = 0;
    this.state.demoElapsedSeconds = 0;
    this.state.demoType = demoType;
    this.state.limits.velocity = 450;
    this.state.limits.accel = 20000;
    this.state.fan = 1.0;
    this.state.extruder.target = 245;
    this.state.bed.target = 75;
    this.state.printStats.state = 'printing';
    this.state.demoPatternName = 'INICJALIZACJA AKROBACJI (450 mm/s)';

    this.addLog('system', `🚀 URUCHOMIONO POKAZÓWKĘ NON-STOP: Pełny zestaw figur geometrycznych (kwadraty, koła, trójkąty, spirale, Z-Hop)!`);
    soundSynth.playTurbineRev(2.0);

    if (this.state.connected) {
      const gcodeScript = `
        G28
        G90
        M204 S20000
        M106 S255
        G1 X175 Y175 Z25 F27000
      `;
      this.sendGcode(gcodeScript);
    }

    if (this.demoInterval) clearInterval(this.demoInterval);
    let tick = 0;
    const ticksPerSecond = 25; // 40ms interval
    const ticksPerPattern = ticksPerSecond * 8; // 8 seconds per geometric figure

    this.demoInterval = setInterval(() => {
      tick++;
      const elapsedSec = Math.floor(tick / ticksPerSecond);
      this.state.demoElapsedSeconds = elapsedSec;
      
      // Infinite loop progress indicator (pulsing / cyclic 0-100%)
      this.state.demoProgress = ((tick % (ticksPerSecond * 20)) / (ticksPerSecond * 20)) * 100;

      // Select active acrobatic figure based on cyclic phase
      const patternPhase = Math.floor(tick / ticksPerPattern) % 6;
      const subPhaseProgress = (tick % ticksPerPattern) / ticksPerPattern; // 0.0 to 1.0

      if (demoType === 'infinite_acrobatics' || demoType === 'speed_450') {
        switch (patternPhase) {
          case 0: {
            // FIGURE 1: KWADRAT AKCELERACJI & PRZÓD/TYŁ/BOKI (Ostre narożniki 20k accel)
            this.state.demoPatternName = 'KWADRAT AKCELERACJI (450 mm/s, NAROŻNIKI)';
            this.state.demoSpeedPhase = 'rapid';
            const corner = Math.floor(subPhaseProgress * 4);
            const cornerT = (subPhaseProgress * 4) % 1;
            const size = 125;
            const minCoord = 175 - size;
            const maxCoord = 175 + size;

            if (corner === 0) {
              // Top edge (Left to Right)
              this.state.toolhead.x = minCoord + cornerT * (maxCoord - minCoord);
              this.state.toolhead.y = maxCoord;
            } else if (corner === 1) {
              // Right edge (Top to Bottom)
              this.state.toolhead.x = maxCoord;
              this.state.toolhead.y = maxCoord - cornerT * (maxCoord - minCoord);
            } else if (corner === 2) {
              // Bottom edge (Right to Left)
              this.state.toolhead.x = maxCoord - cornerT * (maxCoord - minCoord);
              this.state.toolhead.y = minCoord;
            } else {
              // Left edge (Bottom to Top)
              this.state.toolhead.x = minCoord;
              this.state.toolhead.y = minCoord + cornerT * (maxCoord - minCoord);
            }

            this.state.toolhead.z = parseFloat((8 + Math.sin(tick * 0.1) * 3).toFixed(2));
            this.state.limits.velocity = Math.round(420 + Math.sin(cornerT * Math.PI) * 60);
            this.state.imu.gx = parseFloat((Math.sin(tick * 0.5) * 5.2).toFixed(2));
            this.state.imu.gy = parseFloat((Math.cos(tick * 0.5) * 5.2).toFixed(2));
            this.state.imu.peakG = 5.4;
            this.state.imu.vibrationRms = 3.2;
            break;
          }

          case 1: {
            // FIGURE 2: KOŁO & PŁYNNE ŁUKI G2/G3 & OSCYLACJA PRĘDKOŚCI (Szybko <-> Wolno)
            this.state.demoPatternName = 'KOŁO & ŁUKI G2/G3 (ZMIENNE TEMPO 80..460 mm/s)';
            const circleAngle = subPhaseProgress * Math.PI * 6; // 3 full turns
            const radius = 120 + Math.sin(tick * 0.08) * 15;
            
            // Speed oscillation from slow creeping to lightning fast
            const speedMod = 0.5 + 0.5 * Math.sin(subPhaseProgress * Math.PI * 4);
            const targetVel = Math.round(80 + speedMod * 380);
            this.state.limits.velocity = targetVel;
            this.state.demoSpeedPhase = targetVel > 300 ? 'rapid' : targetVel < 150 ? 'creep' : 'smooth';

            this.state.toolhead.x = parseFloat((175 + Math.cos(circleAngle) * radius).toFixed(2));
            this.state.toolhead.y = parseFloat((175 + Math.sin(circleAngle) * radius).toFixed(2));
            this.state.toolhead.z = parseFloat((12 + Math.sin(circleAngle * 2) * 15).toFixed(2)); // 3D Sine Wave
            this.state.imu.gx = parseFloat((Math.cos(circleAngle) * (targetVel / 90)).toFixed(2));
            this.state.imu.gy = parseFloat((Math.sin(circleAngle) * (targetVel / 90)).toFixed(2));
            this.state.imu.peakG = parseFloat((1.2 + (targetVel / 100)).toFixed(1));
            this.state.imu.vibrationRms = parseFloat((0.8 + (targetVel / 180)).toFixed(2));
            break;
          }

          case 2: {
            // FIGURE 3: TRÓJKĄTY RÓWNOBOCZNE I DIAMENTY (Ostre cięcia 45°/60°)
            this.state.demoPatternName = 'TRÓJKĄT DIAMENTOWY & CIĘCIA UKOŚNE 45°/60°';
            this.state.demoSpeedPhase = 'accel_peak';
            const triPoint = Math.floor(subPhaseProgress * 3);
            const triT = (subPhaseProgress * 3) % 1;
            
            const vertices = [
              { x: 175, y: 320, z: 25 },
              { x: 45, y: 65, z: 8 },
              { x: 305, y: 65, z: 16 }
            ];
            const pCurrent = vertices[triPoint];
            const pNext = vertices[(triPoint + 1) % 3];

            this.state.toolhead.x = parseFloat((pCurrent.x + (pNext.x - pCurrent.x) * triT).toFixed(2));
            this.state.toolhead.y = parseFloat((pCurrent.y + (pNext.y - pCurrent.y) * triT).toFixed(2));
            this.state.toolhead.z = parseFloat((pCurrent.z + (pNext.z - pCurrent.z) * triT).toFixed(2));
            this.state.limits.velocity = Math.round(380 + Math.sin(triT * Math.PI) * 100);
            this.state.imu.gx = parseFloat(((Math.random() - 0.5) * 6.0).toFixed(2));
            this.state.imu.gy = parseFloat(((Math.random() - 0.5) * 6.0).toFixed(2));
            this.state.imu.peakG = 5.8;
            this.state.imu.vibrationRms = 3.6;
            break;
          }

          case 3: {
            // FIGURE 4: PRZEMIATANIE OSI X/Y (Ekstremalne Przeloty 480 mm/s Lewo-Prawo, Przód-Tył)
            this.state.demoPatternName = 'EKSTREMALNY SWEEP OSI X/Y (480 mm/s, LEWO-PRAWO)';
            this.state.demoSpeedPhase = 'rapid';
            this.state.limits.velocity = 480;

            const sweepStep = Math.floor(subPhaseProgress * 6);
            const sweepT = (subPhaseProgress * 6) % 1;
            const sineT = (1 - Math.cos(sweepT * Math.PI)) / 2; // Smooth jerk

            if (sweepStep % 2 === 0) {
              // Rapid X traversal
              this.state.toolhead.x = parseFloat((25 + sineT * 300).toFixed(2));
              this.state.toolhead.y = parseFloat((50 + (sweepStep * 40)).toFixed(2));
            } else {
              // Rapid Y traversal
              this.state.toolhead.x = parseFloat((325 - (sweepStep * 40)).toFixed(2));
              this.state.toolhead.y = parseFloat((25 + sineT * 300).toFixed(2));
            }
            this.state.toolhead.z = parseFloat((10 + Math.abs(Math.sin(tick * 0.2)) * 20).toFixed(2));
            this.state.imu.gx = sweepStep % 2 === 0 ? 5.6 : 0.4;
            this.state.imu.gy = sweepStep % 2 !== 0 ? 5.6 : 0.4;
            this.state.imu.peakG = 5.9;
            this.state.imu.vibrationRms = 4.1;
            break;
          }

          case 4: {
            // FIGURE 5: SPIRALA ARCHIMEDESA & VORTEX 3D (Zacieśnianie i Rozszerzanie)
            this.state.demoPatternName = 'SPIRALA ARCHIMEDESA & WIR VORTEX 3D';
            this.state.demoSpeedPhase = 'smooth';
            const spiralTurns = 5;
            const theta = subPhaseProgress * Math.PI * 2 * spiralTurns;
            const maxR = 135;
            const currentR = Math.sin(subPhaseProgress * Math.PI) * maxR;

            this.state.toolhead.x = parseFloat((175 + Math.cos(theta) * currentR).toFixed(2));
            this.state.toolhead.y = parseFloat((175 + Math.sin(theta) * currentR).toFixed(2));
            this.state.toolhead.z = parseFloat((5 + subPhaseProgress * 30).toFixed(2));
            this.state.limits.velocity = Math.round(250 + (currentR / maxR) * 190);
            this.state.imu.gx = parseFloat((Math.cos(theta) * 3.8).toFixed(2));
            this.state.imu.gy = parseFloat((Math.sin(theta) * 3.8).toFixed(2));
            this.state.imu.peakG = 4.2;
            this.state.imu.vibrationRms = 2.4;
            break;
          }

          case 5: {
            // FIGURE 6: GWIAZDA 5-RAMIENNA & WYSOKI Z-HOP (Akrobatyka 3D)
            this.state.demoPatternName = 'GWIAZDA 5-RAMIENNA & Z-HOP 3D AKROBATYKA';
            this.state.demoSpeedPhase = 'accel_peak';
            const starPoints = 5;
            const starStep = Math.floor(subPhaseProgress * starPoints);
            const starT = (subPhaseProgress * starPoints) % 1;
            
            // Star vertices (every 2nd point for 5-pointed star)
            const starAngles = [0, 2, 4, 1, 3].map(i => (i * 2 * Math.PI) / starPoints - Math.PI / 2);
            const rStar = 125;
            const idx1 = starStep % 5;
            const idx2 = (starStep + 1) % 5;
            const a1 = starAngles[idx1];
            const a2 = starAngles[idx2];

            const x1 = 175 + Math.cos(a1) * rStar;
            const y1 = 175 + Math.sin(a1) * rStar;
            const x2 = 175 + Math.cos(a2) * rStar;
            const y2 = 175 + Math.sin(a2) * rStar;

            this.state.toolhead.x = parseFloat((x1 + (x2 - x1) * starT).toFixed(2));
            this.state.toolhead.y = parseFloat((y1 + (y2 - y1) * starT).toFixed(2));
            // High Z-hop at vertices
            this.state.toolhead.z = parseFloat((8 + Math.sin(starT * Math.PI) * 22).toFixed(2));
            this.state.limits.velocity = Math.round(360 + Math.sin(starT * Math.PI) * 90);
            this.state.imu.gx = parseFloat((Math.sin(tick * 0.4) * 4.8).toFixed(2));
            this.state.imu.gy = parseFloat((Math.cos(tick * 0.4) * 4.8).toFixed(2));
            this.state.imu.peakG = 5.2;
            this.state.imu.vibrationRms = 3.0;
            break;
          }
        }
      } else if (demoType === 'vortex_dance') {
        this.state.demoPatternName = 'TANIEC SPIRALNY & VORTEX INFILL';
        const angle = tick * 0.15;
        const r = (subPhaseProgress) * 140;
        this.state.toolhead.x = parseFloat((175 + Math.cos(angle) * r).toFixed(2));
        this.state.toolhead.y = parseFloat((175 + Math.sin(angle) * r).toFixed(2));
        this.state.toolhead.z = parseFloat((15 + Math.sin(tick * 0.05) * 8).toFixed(2));
        this.state.limits.velocity = 380;
      } else if (demoType === 'mesh_scan') {
        this.state.demoPatternName = 'SKANOWANIE SIATKI STOŁU (PROBE 5x5)';
        const gridIndex = Math.floor(subPhaseProgress * 25);
        const row = Math.floor(gridIndex / 5);
        const col = gridIndex % 5;
        this.state.toolhead.x = 35 + col * 70;
        this.state.toolhead.y = 35 + row * 70;
        this.state.toolhead.z = (tick % 10 < 5) ? 2.5 : 8.0;
        this.state.limits.velocity = 180;
      } else {
        // thermal stress
        this.state.demoPatternName = 'STRES TERMICZNY & DYM / WENTYLACJA';
        this.state.limits.velocity = 120;
        this.state.fan = Math.abs(Math.sin(tick * 0.05));
      }

      // Keep extruder advancing slowly and temperature at operational level
      this.state.toolhead.e = parseFloat((this.state.toolhead.e + 0.15).toFixed(2));
      if (this.state.extruder.actual < 245) {
        this.state.extruder.actual = Math.min(245, parseFloat((this.state.extruder.actual + 2.0).toFixed(1)));
      }
      if (this.state.bed.actual < 75) {
        this.state.bed.actual = Math.min(75, parseFloat((this.state.bed.actual + 0.8).toFixed(1)));
      }

      // Stream G-code lines to console and sound synth periodically
      if (tick % 12 === 0) {
        const samples = [
          `G1 X${this.state.toolhead.x} Y${this.state.toolhead.y} F${this.state.limits.velocity * 60} ; ${this.state.demoPatternName}`,
          `G1 Z${this.state.toolhead.z} E${this.state.toolhead.e} F18000 ; 3D INTERPOLACJA`,
          `M204 S20000 ; ACCEL PEAK [${this.state.imu.peakG}G]`,
          `G2 I${(Math.random() * 40 - 20).toFixed(1)} J${(Math.random() * 40 - 20).toFixed(1)} F27000 ; ARC MOVE`
        ];
        this.addLog('command', samples[Math.floor(Math.random() * samples.length)]);
        soundSynth.playStepperStep(this.state.limits.velocity > 350 ? 1.5 : 0.9);
      }

      this.notify();
    }, 40);
  }

  public stopShowOffDemo() {
    if (this.demoInterval) {
      clearInterval(this.demoInterval);
      this.demoInterval = null;
    }
    this.state.isDemoRunning = false;
    this.state.demoProgress = 0;
    this.state.demoElapsedSeconds = 0;
    this.state.demoPatternName = undefined;
    this.state.demoSpeedPhase = undefined;
    this.state.limits.velocity = 150;
    this.state.limits.accel = 5000;
    this.state.imu.gx = 0.02;
    this.state.imu.gy = -0.01;
    this.state.imu.peakG = 1.2;
    this.state.imu.vibrationRms = 0.2;
    this.addLog('system', '✨ Pokazówka zatrzymana przez operatora. Maszyna w stanie spoczynku.');
    soundSynth.playRelayClick(true);
    this.notify();
  }

  private startSimulationEngine() {
    if (this.simInterval) clearInterval(this.simInterval);

    this.simInterval = setInterval(() => {
      if (this.state.connected) return;

      // Realistic temperature gradual warming & cooling physics
      ['extruder', 'bed', 'chamber'].forEach((h) => {
        const heater = this.state[h as 'extruder' | 'bed' | 'chamber'];
        if (heater.target > 0) {
          if (heater.actual < heater.target) {
            heater.actual = parseFloat(Math.min(heater.target, heater.actual + (h === 'extruder' ? 2.8 : 0.8)).toFixed(1));
          } else {
            heater.actual = parseFloat((heater.target + (Math.random() - 0.5) * 0.3).toFixed(1));
          }
          heater.power = Math.min(1, Math.max(0.1, (heater.target - heater.actual) / 10 + 0.4));
        } else if (heater.actual > 23.0) {
          heater.actual = parseFloat((heater.actual - 0.4).toFixed(1));
          heater.power = 0;
        }
      });

      // Simulated print progress
      if (this.state.printStats.state === 'printing') {
        this.state.printStats.print_duration += 1;
        this.state.printStats.total_duration += 1;
        if (this.state.printStats.progress < 1) {
          this.state.printStats.progress = Math.min(1, this.state.printStats.progress + 0.0002);
          this.state.printStats.current_layer = Math.floor(this.state.printStats.progress * this.state.printStats.total_layers);
        }
      }

      this.notify();
    }, 1000);
  }
}

export const klipper = new KlipperService();
