/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * 90s Industrial CNC Control Panel Theme (Brushed Aluminum & Steel Overhaul)
 * - Authentic Brushed Aluminum & Stamped Steel Faceplates with chamfered bezels and hex screws
 * - Realistic Chrome Hebel Toggle Switches with safety guards and physical clack sounds
 * - Vernier Sliding Potentiometers with ribbed metallic fader caps
 * - Stepped Rotary Encoders & Milled Knurled Dials with touch and mouse drag support
 * - Central 9-inch Green/Amber/Cyan Phosphor CRT Tube with wireframes and DRO coordinates
 * - Dedicated Direct Temperature & Heater Management Deck with instant shutoff (TURN_OFF_HEATERS)
 * - Ultra-fast touch responsiveness (zero lag on touchscreen kiosks)
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import {
  Flame,
  AlertTriangle,
  RotateCcw,
  Power,
  Sliders,
  Zap,
  Layers,
  Terminal,
  ShieldAlert,
  Disc,
  Play,
  Pause,
  Home,
  Thermometer,
  Gauge,
  Fan,
  Move,
  CheckCircle2,
  XCircle,
  Sun,
  ShieldCheck,
  Cpu
} from 'lucide-react';

interface Classic90sCncPanelProps {
  state: PrinterState;
}

export const Classic90sCncPanel: React.FC<Classic90sCncPanelProps> = ({ state }) => {
  // ==========================================
  // PHYSICAL CONTROLS STATE (KNOBS & SWITCHES)
  // ==========================================
  
  // Rotary Knob 1: Feedrate Override (10% to 200%)
  const [feedrateKnobVal, setFeedrateKnobVal] = useState<number>(100);
  
  // Rotary Knob 2: Fan / Coolant Speed (0% to 100%)
  const [fanKnobVal, setFanKnobVal] = useState<number>(Math.round(state.fan * 100));

  // Rotary Knob 3: Manual Step Jog Increment Selector (0.01mm, 0.1mm, 1mm, 10mm, 50mm)
  const jogSteps = [0.01, 0.1, 1.0, 10.0, 50.0];
  const [jogStepIndex, setJogStepIndex] = useState<number>(3); // default 10mm

  // Hebel Toggle Switches
  const [hebelMainPower, setHebelMainPower] = useState<boolean>(true);
  const [hebelChamberLight, setHebelChamberLight] = useState<boolean>(true);
  const [hebelCoolantPump, setHebelCoolantPump] = useState<boolean>(state.fan > 0);
  const [hebelSpindleInterlock, setHebelSpindleInterlock] = useState<boolean>(false);
  const [hebelHeatersMaster, setHebelHeatersMaster] = useState<boolean>(
    state.extruder.target > 0 || state.bed.target > 0
  );

  // Linear Vernier Sliders
  const [sliderExtruderFlow, setSliderExtruderFlow] = useState<number>(
    Math.round(state.gcodeMove.extrude_factor * 100) || 100
  );
  const [sliderZOffsetMicro, setSliderZOffsetMicro] = useState<number>(state.zOffset || 0);

  // CRT Screen Mode: 'dro_pos' | 'gcode_vector' | 'temperatures' | 'diagnostics'
  const [crtMode, setCrtMode] = useState<'dro_pos' | 'gcode_vector' | 'temperatures' | 'diagnostics'>('temperatures');
  const [crtPhosphorColor, setCrtPhosphorColor] = useState<'green' | 'amber' | 'cyan'>('green');

  // CRT Canvas Ref for Dynamic Vector Drawing
  const crtCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Active dragging ref for knobs
  const [activeKnobDrag, setActiveKnobDrag] = useState<string | null>(null);
  const dragStartYRef = useRef<number>(0);
  const dragStartValRef = useRef<number>(0);

  const stateRef = useRef(state);
  stateRef.current = state;

  // Sync fan when state changes externally
  useEffect(() => {
    setFanKnobVal(Math.round(state.fan * 100));
  }, [state.fan]);

  // Sync flow when state changes
  useEffect(() => {
    setSliderExtruderFlow(Math.round(state.gcodeMove.extrude_factor * 100) || 100);
  }, [state.gcodeMove.extrude_factor]);

  // Sync heaters master switch state
  useEffect(() => {
    setHebelHeatersMaster(state.extruder.target > 0 || state.bed.target > 0);
  }, [state.extruder.target, state.bed.target]);

  // ==========================================
  // CRT 30 FPS PHOSPHOR VECTOR RENDER LOOP
  // ==========================================
  useEffect(() => {
    const canvas = crtCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 440;
    canvas.height = 190;

    let animId: number;
    let lastTime = 0;
    let scanlineOffset = 0;

    const render = (time: number) => {
      // Throttle render to ~30 FPS to keep CPU cool on touch displays
      if (time - lastTime < 33) {
        animId = requestAnimationFrame(render);
        return;
      }
      lastTime = time;

      scanlineOffset = (scanlineOffset + 3) % canvas.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const curState = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Color Palette based on selected phosphor
      const primaryColor = crtPhosphorColor === 'green' ? '#22c55e' : crtPhosphorColor === 'amber' ? '#f59e0b' : '#06b6d4';
      const dimColor = crtPhosphorColor === 'green' ? 'rgba(34, 197, 94, 0.2)' : crtPhosphorColor === 'amber' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(6, 182, 212, 0.2)';

      // Background CRT Grid Graticule (Technical Coordinate Grid)
      ctx.strokeStyle = dimColor;
      ctx.lineWidth = 1;
      const gridSize = 24;

      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Center Crosshair Reticle
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 12, h / 2);
      ctx.lineTo(w / 2 + 12, h / 2);
      ctx.moveTo(w / 2, h / 2 - 12);
      ctx.lineTo(w / 2, h / 2 + 12);
      ctx.stroke();

      if (crtMode === 'temperatures') {
        // Draw live temperature curve waves
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < w; i += 4) {
          const t = time * 0.002 + i * 0.04;
          const yExt = h / 2 - 20 - Math.sin(t) * 15 - (curState.extruder.actual > 0 ? (curState.extruder.actual - 200) * 0.35 : 0);
          if (i === 0) ctx.moveTo(i, yExt);
          else ctx.lineTo(i, yExt);
        }
        ctx.stroke();

        ctx.strokeStyle = dimColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < w; i += 4) {
          const t = time * 0.0015 + i * 0.03;
          const yBed = h / 2 + 25 - Math.cos(t) * 12 - (curState.bed.actual > 0 ? (curState.bed.actual - 60) * 0.35 : 0);
          if (i === 0) ctx.moveTo(i, yBed);
          else ctx.lineTo(i, yBed);
        }
        ctx.stroke();

        // Technical annotations on canvas
        ctx.fillStyle = primaryColor;
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`HOTEND: ${curState.extruder.actual.toFixed(1)}°C / ${curState.extruder.target}°C`, 10, 20);
        ctx.fillText(`STÓŁ:   ${curState.bed.actual.toFixed(1)}°C / ${curState.bed.target}°C`, 10, 36);
        ctx.fillText(`KOMORA: ${(curState.chamber?.actual || 0).toFixed(1)}°C`, 10, 52);
      } else if (crtMode === 'dro_pos' || crtMode === 'gcode_vector') {
        // Draw 2D Bed Perimeter Wireframe
        const bedMargin = 20;
        const bedW = w - bedMargin * 2;
        const bedH = h - bedMargin * 2;

        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(bedMargin, bedMargin, bedW, bedH);

        // Toolhead Position Crosshair
        const tx = bedMargin + (Math.max(0, Math.min(300, curState.toolhead.x)) / 300) * bedW;
        const ty = bedMargin + (1 - Math.max(0, Math.min(300, curState.toolhead.y)) / 300) * bedH;

        const pulse = (Math.sin(time * 0.005) + 1) * 3;
        ctx.beginPath();
        ctx.arc(tx, ty, 8 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.arc(tx, ty, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = primaryColor;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`X:${curState.toolhead.x.toFixed(1)} Y:${curState.toolhead.y.toFixed(1)} Z:${curState.toolhead.z.toFixed(1)}`, 10, h - 8);
      } else {
        // Diagnostics Sine Pattern
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const t = time * 0.0015;
        for (let a = 0; a < Math.PI * 2; a += 0.06) {
          const lx = w / 2 + Math.sin(a * 3 + t) * (w / 3.2);
          const ly = h / 2 + Math.cos(a * 2 + t * 0.6) * (h / 3.2);
          if (a === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }

      // Phosphor Scanline sweep
      ctx.fillStyle = crtPhosphorColor === 'green' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(245, 158, 11, 0.08)';
      ctx.fillRect(0, scanlineOffset, w, 4);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [crtMode, crtPhosphorColor]);

  // ==========================================
  // INTERACTIVE ROTARY KNOB HANDLERS (MOUSE & TOUCH)
  // ==========================================
  const startDragKnob = useCallback((clientY: number, knobType: string, currentVal: number) => {
    setActiveKnobDrag(knobType);
    dragStartYRef.current = clientY;
    dragStartValRef.current = currentVal;
    soundSynth.playEncoderTick();

    const onMove = (moveY: number) => {
      const deltaY = dragStartYRef.current - moveY;
      if (knobType === 'feedrate') {
        const newVal = Math.max(10, Math.min(200, Math.round((dragStartValRef.current + deltaY * 1.5) / 5) * 5));
        setFeedrateKnobVal(newVal);
        klipper.setSpeedMultiplier(newVal);
      } else if (knobType === 'fan') {
        const newVal = Math.max(0, Math.min(100, Math.round(dragStartValRef.current + deltaY * 0.8)));
        setFanKnobVal(newVal);
        klipper.sendGcode(`M106 S${Math.round((newVal / 100) * 255)}`);
      }
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientY);
    };

    const handleEnd = () => {
      setActiveKnobDrag(null);
      soundSynth.playRelayClick(true);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleEnd);
  }, []);

  const handleStepRotaryCycle = () => {
    soundSynth.playEncoderTick();
    const nextIdx = (jogStepIndex + 1) % jogSteps.length;
    setJogStepIndex(nextIdx);
  };

  const handleJogAxis = (axis: 'X' | 'Y' | 'Z', direction: number) => {
    if (!hebelMainPower) return;
    soundSynth.playDeepClick();
    const step = jogSteps[jogStepIndex] * direction;
    klipper.jog(axis, step);
  };

  // Master Heater Off Action
  const handleTurnOffAllHeaters = () => {
    soundSynth.playRelayClick(false);
    klipper.turnOffHeaters();
    setHebelHeatersMaster(false);
  };

  // Set preset temperatures
  const handleSetExtruderTarget = (temp: number) => {
    soundSynth.playRelayClick(temp > 0);
    klipper.setExtruderTemp(temp);
    if (temp > 0) setHebelHeatersMaster(true);
  };

  const handleSetBedTarget = (temp: number) => {
    soundSynth.playRelayClick(temp > 0);
    klipper.setBedTemp(temp);
    if (temp > 0) setHebelHeatersMaster(true);
  };

  const handleEmergencyHebel = () => {
    soundSynth.playAlarm();
    klipper.emergencyStop();
  };

  return (
    <div
      id="classic-90s-cnc-panel"
      className="w-full h-full p-2 sm:p-4 text-neutral-900 font-mono select-none overflow-y-auto flex flex-col gap-3.5"
      style={{
        // High-end brushed aluminum texture with realistic metallic sheen and directional grain
        backgroundColor: '#bcbec2',
        backgroundImage: `
          repeating-linear-gradient(90deg, 
            rgba(255,255,255,0.06) 0px, 
            rgba(0,0,0,0.04) 1px, 
            rgba(255,255,255,0.08) 2px, 
            rgba(0,0,0,0.05) 3px, 
            rgba(255,255,255,0.03) 4px
          ),
          linear-gradient(180deg, #d3d5d9 0%, #c1c3c8 30%, #a8aab0 70%, #909298 100%)
        `
      }}
    >
      {/* ========================================================================= */}
      {/* TOP HEADER: HEAVY CHAMFERED ALUMINUM ENCLOSURE BAR & SERIAL PLATES        */}
      {/* ========================================================================= */}
      <div 
        className="relative p-3 rounded-2xl border-4 border-[#7a7d84] shadow-[0_12px_28px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-2px_4px_rgba(0,0,0,0.4)] flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'linear-gradient(180deg, #e6e8ec 0%, #cfd2d8 40%, #b2b5bc 100%)'
        }}
      >
        {/* Four Heavy Slotted Hex Corner Screws (Real Countersunk Aluminum Bolts) */}
        <div className="absolute top-2 left-2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#ffffff] via-[#b5b8bd] to-[#5a5c62] border border-[#4a4c50] shadow flex items-center justify-center">
          <div className="w-2 h-0.5 bg-[#2d2e31] rotate-45" />
        </div>
        <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#ffffff] via-[#b5b8bd] to-[#5a5c62] border border-[#4a4c50] shadow flex items-center justify-center">
          <div className="w-2 h-0.5 bg-[#2d2e31] -rotate-12" />
        </div>
        <div className="absolute bottom-2 left-2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#ffffff] via-[#b5b8bd] to-[#5a5c62] border border-[#4a4c50] shadow flex items-center justify-center">
          <div className="w-2 h-0.5 bg-[#2d2e31] rotate-90" />
        </div>
        <div className="absolute bottom-2 right-2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#ffffff] via-[#b5b8bd] to-[#5a5c62] border border-[#4a4c50] shadow flex items-center justify-center">
          <div className="w-2 h-0.5 bg-[#2d2e31] rotate-30" />
        </div>

        {/* Stamped Black Anodized Machine Nameplate */}
        <div className="flex items-center gap-3 pl-4">
          <div className="px-3.5 py-1.5 bg-neutral-900 text-amber-400 font-black text-xs uppercase tracking-widest rounded-lg border-2 border-neutral-700 shadow-inner flex items-center gap-2">
            <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-mono">KLIPPER-90 INDUSTRIAL HMI</span>
          </div>

          <div className="hidden md:flex items-center gap-3 text-[11px] text-neutral-800 font-bold bg-[#bcc0c7]/80 px-3 py-1 rounded-md border border-neutral-400 shadow-sm">
            <span className="text-neutral-600">STAND:</span>
            <strong className="text-neutral-950">HEIDENHAIN 1994</strong>
            <span className="text-neutral-400">|</span>
            <span className="text-neutral-600">STEERING:</span>
            <strong className="text-emerald-800">G-CODE RS274</strong>
          </div>
        </div>

        {/* Industrial Signal Lights (Bulb Style with Chrome Bezels) */}
        <div className="flex items-center gap-3 pr-4">
          {/* PWR Bulb */}
          <div className="flex items-center gap-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-600 shadow-inner">
            <div className={`w-3.5 h-3.5 rounded-full border-2 border-neutral-950 ${hebelMainPower ? 'bg-emerald-500 shadow-[0_0_12px_#10b981]' : 'bg-red-950'}`} />
            <span className="text-[10px] font-black text-neutral-300">PWR</span>
          </div>

          {/* HEATER Bulb */}
          <div className="flex items-center gap-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-600 shadow-inner">
            <div className={`w-3.5 h-3.5 rounded-full border-2 border-neutral-950 ${(state.extruder.target > 0 || state.bed.target > 0) ? 'bg-rose-500 shadow-[0_0_12px_#f43f5e] animate-pulse' : 'bg-neutral-800'}`} />
            <span className="text-[10px] font-black text-neutral-300">HEAT</span>
          </div>

          {/* RUN Bulb */}
          <div className="flex items-center gap-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-600 shadow-inner">
            <div className={`w-3.5 h-3.5 rounded-full border-2 border-neutral-950 ${state.printStats.state === 'printing' ? 'bg-amber-400 shadow-[0_0_12px_#f59e0b] animate-pulse' : 'bg-amber-950'}`} />
            <span className="text-[10px] font-black text-neutral-300">RUN</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MAIN CONSOLE BODY: 3 INDUSTRIAL MODULES                                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        
        {/* ========================================================================= */}
        {/* LEFT MODULE: CHROME TOGGLE HEBELS & STEP JOG (3 Cols)                     */}
        {/* ========================================================================= */}
        <div 
          className="lg:col-span-3 rounded-3xl p-4 flex flex-col justify-between gap-4 border-4 border-[#787b82] shadow-[0_12px_24px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(0,0,0,0.4)]"
          style={{
            background: 'linear-gradient(175deg, #dcdfe4 0%, #c4c7cd 50%, #abb0b7 100%)'
          }}
        >
          {/* Section Header Plate */}
          <div className="flex items-center justify-between border-b-2 border-neutral-500 pb-2 bg-neutral-900 text-neutral-100 p-2 rounded-xl border border-neutral-700 shadow-inner">
            <div className="flex items-center gap-2">
              <Power className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                PRZEŁĄCZNIKI HEBLOWE
              </span>
            </div>
            <span className="text-[9px] text-neutral-400 font-mono">24V RELAY</span>
          </div>

          {/* Chrome Toggle Hebels Array */}
          <div className="flex flex-col gap-2.5">
            
            {/* Hebel 1: Główna Moc Maszyny */}
            <div className="flex items-center justify-between bg-[#2a2d33] p-2.5 rounded-xl border border-neutral-600 shadow-inner text-neutral-200">
              <div>
                <div className="text-xs font-bold">ZASILANIE SILNIKÓW</div>
                <div className="text-[9px] text-neutral-400">GŁÓWNY STYCZNIK 24V</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelMainPower);
                  setHebelMainPower(!hebelMainPower);
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 shadow-inner ${
                  hebelMainPower
                    ? 'bg-emerald-600 border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.7)]'
                    : 'bg-neutral-800 border-neutral-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gradient-to-b from-neutral-100 to-neutral-400 border border-neutral-800 shadow transition-transform ${
                    hebelMainPower ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Hebel 2: Oświetlenie LED Komory */}
            <div className="flex items-center justify-between bg-[#2a2d33] p-2.5 rounded-xl border border-neutral-600 shadow-inner text-neutral-200">
              <div>
                <div className="text-xs font-bold">ŚWIATŁO KOMORY</div>
                <div className="text-[9px] text-neutral-400">HALOGEN / NEOPIXEL</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelChamberLight);
                  setHebelChamberLight(!hebelChamberLight);
                  klipper.sendGcode(hebelChamberLight ? 'SET_PIN PIN=caselight VALUE=0' : 'SET_PIN PIN=caselight VALUE=1');
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 shadow-inner ${
                  hebelChamberLight
                    ? 'bg-amber-500 border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.7)]'
                    : 'bg-neutral-800 border-neutral-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gradient-to-b from-neutral-100 to-neutral-400 border border-neutral-800 shadow transition-transform ${
                    hebelChamberLight ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Hebel 3: Pompa Chłodzenia / Nawiew 5015 */}
            <div className="flex items-center justify-between bg-[#2a2d33] p-2.5 rounded-xl border border-neutral-600 shadow-inner text-neutral-200">
              <div>
                <div className="text-xs font-bold">WENTYLATOR 5015</div>
                <div className="text-[9px] text-neutral-400">NAWIEW WYDRUKU (M106)</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelCoolantPump);
                  const nextState = !hebelCoolantPump;
                  setHebelCoolantPump(nextState);
                  klipper.sendGcode(nextState ? 'M106 S255' : 'M107');
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 shadow-inner ${
                  hebelCoolantPump
                    ? 'bg-cyan-600 border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.7)]'
                    : 'bg-neutral-800 border-neutral-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gradient-to-b from-neutral-100 to-neutral-400 border border-neutral-800 shadow transition-transform ${
                    hebelCoolantPump ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Hebel 4: Master Heaters Switch */}
            <div className="flex items-center justify-between bg-[#2a2d33] p-2.5 rounded-xl border border-neutral-600 shadow-inner text-neutral-200">
              <div>
                <div className="text-xs font-bold">GRZAŁKI (AKTYWNE)</div>
                <div className="text-[9px] text-neutral-400">HOTEND + STÓŁ</div>
              </div>
              <button
                onClick={() => {
                  if (hebelHeatersMaster) {
                    handleTurnOffAllHeaters();
                  } else {
                    handleSetExtruderTarget(210);
                    handleSetBedTarget(60);
                  }
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 shadow-inner ${
                  hebelHeatersMaster
                    ? 'bg-rose-600 border-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.7)]'
                    : 'bg-neutral-800 border-neutral-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gradient-to-b from-neutral-100 to-neutral-400 border border-neutral-800 shadow transition-transform ${
                    hebelHeatersMaster ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Rotary Jog Increment Selector */}
          <div className="bg-neutral-900 p-3 rounded-2xl border-2 border-neutral-700 flex flex-col items-center gap-2 shadow-inner text-neutral-100">
            <div className="text-[10px] font-black text-amber-300 uppercase tracking-widest text-center">
              SKOK JOG (KROK PRZESUWU)
            </div>

            {/* Rotary Milled Dial Button */}
            <button
              onClick={handleStepRotaryCycle}
              className="relative w-18 h-18 rounded-full bg-gradient-to-br from-[#5c6475] via-[#3b4252] to-[#1c2028] border-4 border-[#12151b] shadow-[0_8px_20px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.4)] flex items-center justify-center active:scale-95 transition-transform"
            >
              <div
                className="w-1.5 h-7 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b] -translate-y-3.5 transition-transform duration-150"
                style={{
                  transform: `rotate(${(jogStepIndex / (jogSteps.length - 1)) * 180 - 90}deg)`
                }}
              />
              <div className="absolute w-7 h-7 rounded-full bg-gradient-to-b from-neutral-200 to-neutral-500 border border-black shadow" />
            </button>

            {/* Step Badges */}
            <div className="flex items-center gap-1">
              {jogSteps.map((step, idx) => (
                <span
                  key={step}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    jogStepIndex === idx
                      ? 'bg-amber-400 text-black shadow font-black'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {step}mm
                </span>
              ))}
            </div>
          </div>

          {/* Heavy Mushroom E-STOP Button (NOT-AUS) */}
          <button
            onClick={handleEmergencyHebel}
            className="w-full py-3.5 bg-gradient-to-b from-red-600 via-rose-700 to-red-900 hover:from-red-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl border-4 border-yellow-400 shadow-[0_10px_25px_rgba(239,68,68,0.7)] flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <ShieldAlert className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span>NOT-AUS / AWARYJNY STOP</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* CENTER MODULE: DIRECT HEATERS CONTROL & 9-INCH CRT DISPLAY (6 Cols)        */}
        {/* ========================================================================= */}
        <div 
          className="lg:col-span-6 rounded-3xl p-3 sm:p-4 flex flex-col justify-between gap-3 border-4 border-[#787b82] shadow-[0_12px_24px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(0,0,0,0.4)]"
          style={{
            background: 'linear-gradient(180deg, #dcdfe4 0%, #c4c7cd 40%, #abb0b7 100%)'
          }}
        >
          {/* ========================================================================= */}
          {/* DEDICATED DIRECT TEMPERATURE & HEATER MANAGEMENT DECK                     */}
          {/* ========================================================================= */}
          <div className="bg-neutral-900 p-3 rounded-2xl border-2 border-neutral-700 shadow-inner flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-neutral-700 pb-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-black uppercase tracking-wider text-rose-400">
                  KONTROLA TEMPERATUR I GRZAŁEK
                </span>
              </div>

              {/* Prominent Master Heater Cutoff Button */}
              <button
                onClick={handleTurnOffAllHeaters}
                className="px-3 py-1 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black text-xs rounded-xl border border-red-400 shadow-md flex items-center gap-1.5 active:scale-95"
                title="Natychmiast wyłącza grzanie ekstrudera i stołu (0°C)"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>WYŁĄCZ WSZYSTKIE (0°C)</span>
              </button>
            </div>

            {/* Extruder & Bed 2-Column Physical Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              {/* Hotend / Extruder Column */}
              <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-rose-400 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5" />
                    HOTEND / DYSZA
                  </span>
                  <span className="text-xs font-black font-mono text-rose-300">
                    {state.extruder.actual.toFixed(1)}°C <span className="text-neutral-500">/ {state.extruder.target}°C</span>
                  </span>
                </div>

                {/* Hotend Quick Presets */}
                <div className="grid grid-cols-4 gap-1">
                  <button
                    onClick={() => handleSetExtruderTarget(0)}
                    className="py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-black rounded border border-neutral-600 active:scale-95"
                  >
                    0° OFF
                  </button>
                  <button
                    onClick={() => handleSetExtruderTarget(210)}
                    className="py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-[10px] font-black rounded border border-rose-700 active:scale-95"
                  >
                    210 PLA
                  </button>
                  <button
                    onClick={() => handleSetExtruderTarget(240)}
                    className="py-1 bg-orange-950/80 hover:bg-orange-900 text-orange-300 text-[10px] font-black rounded border border-orange-700 active:scale-95"
                  >
                    240 PETG
                  </button>
                  <button
                    onClick={() => handleSetExtruderTarget(255)}
                    className="py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-[10px] font-black rounded border border-amber-700 active:scale-95"
                  >
                    255 ABS
                  </button>
                </div>

                {/* Hotend Step +/- Adjust */}
                <div className="flex gap-1">
                  <button
                    onClick={() => handleSetExtruderTarget(Math.max(0, state.extruder.target - 5))}
                    className="flex-1 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-black rounded border border-neutral-600 active:scale-95"
                  >
                    -5°C
                  </button>
                  <button
                    onClick={() => handleSetExtruderTarget(state.extruder.target + 5)}
                    className="flex-1 py-1 bg-neutral-800 hover:bg-neutral-700 text-rose-400 text-xs font-black rounded border border-neutral-600 active:scale-95"
                  >
                    +5°C
                  </button>
                </div>
              </div>

              {/* Bed / Stół Column */}
              <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-amber-400 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    STÓŁ GRZEJNY
                  </span>
                  <span className="text-xs font-black font-mono text-amber-300">
                    {state.bed.actual.toFixed(1)}°C <span className="text-neutral-500">/ {state.bed.target}°C</span>
                  </span>
                </div>

                {/* Bed Quick Presets */}
                <div className="grid grid-cols-4 gap-1">
                  <button
                    onClick={() => handleSetBedTarget(0)}
                    className="py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-black rounded border border-neutral-600 active:scale-95"
                  >
                    0° OFF
                  </button>
                  <button
                    onClick={() => handleSetBedTarget(60)}
                    className="py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-[10px] font-black rounded border border-amber-700 active:scale-95"
                  >
                    60 PLA
                  </button>
                  <button
                    onClick={() => handleSetBedTarget(80)}
                    className="py-1 bg-orange-950/80 hover:bg-orange-900 text-orange-300 text-[10px] font-black rounded border border-orange-700 active:scale-95"
                  >
                    80 PETG
                  </button>
                  <button
                    onClick={() => handleSetBedTarget(105)}
                    className="py-1 bg-red-950/80 hover:bg-red-900 text-red-300 text-[10px] font-black rounded border border-red-700 active:scale-95"
                  >
                    105 ABS
                  </button>
                </div>

                {/* Bed Step +/- Adjust */}
                <div className="flex gap-1">
                  <button
                    onClick={() => handleSetBedTarget(Math.max(0, state.bed.target - 5))}
                    className="flex-1 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-black rounded border border-neutral-600 active:scale-95"
                  >
                    -5°C
                  </button>
                  <button
                    onClick={() => handleSetBedTarget(state.bed.target + 5)}
                    className="flex-1 py-1 bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-black rounded border border-neutral-600 active:scale-95"
                  >
                    +5°C
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Authentic Phosphor CRT Screen with Curved Bezel */}
          <div className="relative flex-1 bg-black rounded-2xl border-4 border-neutral-900 p-2.5 overflow-hidden shadow-[inset_0_0_40px_rgba(0,0,0,1)] flex flex-col justify-between min-h-[220px]">
            
            {/* Phosphor Glow Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)] pointer-events-none z-20" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none z-20 opacity-60" />

            {/* CRT Top Header */}
            <div className="flex items-center justify-between text-xs z-30 border-b border-green-900/60 pb-1">
              <div className="flex items-center gap-2">
                <span className={`font-black text-xs ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  MONITOR CNC-90 [{crtMode.toUpperCase()}]
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['green', 'amber', 'cyan'] as const).map((col) => (
                  <button
                    key={col}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setCrtPhosphorColor(col);
                    }}
                    className={`w-3 h-3 rounded-full border border-black ${
                      col === 'green' ? 'bg-green-500' : col === 'amber' ? 'bg-amber-500' : 'bg-cyan-500'
                    } ${crtPhosphorColor === col ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
                  />
                ))}
              </div>
            </div>

            {/* Canvas */}
            <div className="relative flex-1 min-h-[140px] my-1 rounded flex items-center justify-center z-10 overflow-hidden">
              <canvas ref={crtCanvasRef} width={460} height={180} className="w-full h-full object-contain" />
            </div>

            {/* DRO 7-Segment Readout */}
            <div className="grid grid-cols-3 gap-2 bg-[#040a04]/90 p-1.5 rounded-xl border border-green-900/80 z-30 font-mono text-center">
              <div>
                <div className="text-[9px] text-green-600 font-black">X ABS</div>
                <div className={`text-sm sm:text-base font-black ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.x.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-green-600 font-black">Y ABS</div>
                <div className={`text-sm sm:text-base font-black ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.y.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-green-600 font-black">Z ABS</div>
                <div className={`text-sm sm:text-base font-black ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.z.toFixed(2)}
                </div>
              </div>
            </div>

            {/* F1..F4 Soft Keys */}
            <div className="flex items-center justify-between gap-1 pt-1.5 z-30 border-t border-green-900/60">
              {[
                { id: 'temperatures', label: 'F1: TEMPERATURY' },
                { id: 'dro_pos', label: 'F2: 2D POZ' },
                { id: 'gcode_vector', label: 'F3: G-CODE' },
                { id: 'diagnostics', label: 'F4: WIDMO' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => {
                    soundSynth.playMembraneSnap();
                    setCrtMode(btn.id as any);
                  }}
                  className={`flex-1 py-1 text-[9px] font-black uppercase rounded border transition-all active:scale-95 ${
                    crtMode === btn.id
                      ? 'bg-green-500 text-black border-green-300 font-black shadow-[0_0_8px_rgba(34,197,94,0.6)]'
                      : 'bg-neutral-950 text-green-500/80 border-green-900 hover:text-green-300'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Machine Quick Operations Toolbar */}
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.homeAll();
              }}
              className="p-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Home className="w-3.5 h-3.5 text-amber-400" />
              <span>G28 ALL</span>
            </button>

            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.sendGcode('QUAD_GANTRY_LEVEL');
              }}
              className="p-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>QGL POZIOM</span>
            </button>

            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                handleSetExtruderTarget(210);
                handleSetBedTarget(60);
              }}
              className="p-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>GRZANIE PLA</span>
            </button>

            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                if (state.printStats.state === 'printing') {
                  klipper.pausePrint();
                } else if (state.printStats.state === 'paused') {
                  klipper.resumePrint();
                } else {
                  klipper.startPrint(state.gcodeFiles[0]?.filename || 'calib_cube.gcode');
                }
              }}
              className="p-2 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 text-white border-2 border-emerald-400 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{state.printStats.state === 'printing' ? 'PAUZA' : 'CYKL AUTO'}</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT MODULE: ROTARY DIALS & VERNIER SLIDING POTENTIOMETERS (3 Cols)       */}
        {/* ========================================================================= */}
        <div 
          className="lg:col-span-3 rounded-3xl p-4 flex flex-col justify-between gap-4 border-4 border-[#787b82] shadow-[0_12px_24px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(0,0,0,0.4)]"
          style={{
            background: 'linear-gradient(185deg, #dcdfe4 0%, #c4c7cd 50%, #abb0b7 100%)'
          }}
        >
          {/* Section Header */}
          <div className="flex items-center justify-between border-b-2 border-neutral-500 pb-2 bg-neutral-900 text-neutral-100 p-2 rounded-xl border border-neutral-700 shadow-inner">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                SUWAKI & POKRĘTŁA
              </span>
            </div>
            <span className="text-[9px] text-neutral-400 font-mono">OVERRIDE %</span>
          </div>

          {/* Rotary Knob 1: Feedrate Override Knob */}
          <div className="bg-neutral-900 p-3 rounded-2xl border border-neutral-700 flex flex-col items-center gap-1.5 shadow-inner text-neutral-200">
            <div className="flex justify-between items-center w-full">
              <span className="text-xs font-bold text-neutral-200">POSUW (FEEDRATE)</span>
              <span className="text-xs font-black text-amber-400 px-2 py-0.5 bg-black rounded border border-neutral-800">
                {feedrateKnobVal}%
              </span>
            </div>

            {/* Realistic 3D Brushed Metal Knob */}
            <div
              onMouseDown={(e) => startDragKnob(e.clientY, 'feedrate', feedrateKnobVal)}
              onTouchStart={(e) => {
                if (e.touches.length > 0) startDragKnob(e.touches[0].clientY, 'feedrate', feedrateKnobVal);
              }}
              className="relative w-18 h-18 rounded-full bg-gradient-to-br from-[#5c6475] via-[#2e3440] to-[#15181f] border-4 border-[#101217] shadow-[0_8px_18px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center cursor-ns-resize active:scale-95"
              title="Przeciągnij w pionie, aby ustawić posuw"
            >
              <div
                className="w-1.5 h-7 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b] -translate-y-3.5 transition-transform duration-75"
                style={{
                  transform: `rotate(${((feedrateKnobVal - 10) / 190) * 270 - 135}deg)`
                }}
              />
              <div className="absolute w-6 h-6 rounded-full bg-gradient-to-b from-neutral-200 to-neutral-500 border border-black shadow" />
            </div>
            <span className="text-[9px] text-neutral-400">PRZECIĄGNIJ GÓRA / DÓŁ</span>
          </div>

          {/* Vernier Sliding Potentiometer: Flow Multiplier */}
          <div className="bg-neutral-900 p-3 rounded-2xl border border-neutral-700 flex flex-col gap-2 shadow-inner text-neutral-200">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-neutral-300">PRZEPŁYW (FLOW)</span>
              <strong className="text-amber-400 text-xs font-mono">{sliderExtruderFlow}%</strong>
            </div>
            
            {/* High-end Metallic Slider Track */}
            <input
              type="range"
              min="50"
              max="150"
              value={sliderExtruderFlow}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setSliderExtruderFlow(val);
                klipper.setFlowMultiplier(val);
              }}
              className="w-full accent-amber-400 cursor-pointer h-3.5 bg-black rounded-lg border border-neutral-700"
            />
          </div>

          {/* Tactile Directional Jog Matrix */}
          <div className="bg-neutral-900 p-3 rounded-2xl border border-neutral-700 flex flex-col gap-2 shadow-inner text-neutral-200">
            <div className="text-[10px] font-black text-amber-300 uppercase tracking-wider text-center">
              RĘCZNY JOG OSI (M03)
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => handleJogAxis('Y', 1)}
                className="col-start-2 p-2 bg-[#3b4252] hover:bg-[#4c566a] text-white font-black text-xs rounded border border-neutral-600 active:scale-95 shadow"
              >
                +Y
              </button>

              <button
                onClick={() => handleJogAxis('X', -1)}
                className="col-start-1 p-2 bg-[#3b4252] hover:bg-[#4c566a] text-white font-black text-xs rounded border border-neutral-600 active:scale-95 shadow"
              >
                -X
              </button>
              
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  klipper.homeAll();
                }}
                className="col-start-2 p-2 bg-amber-500 text-black font-black text-[10px] rounded border border-yellow-300 active:scale-95 shadow"
              >
                G28
              </button>

              <button
                onClick={() => handleJogAxis('X', 1)}
                className="col-start-3 p-2 bg-[#3b4252] hover:bg-[#4c566a] text-white font-black text-xs rounded border border-neutral-600 active:scale-95 shadow"
              >
                +X
              </button>

              <button
                onClick={() => handleJogAxis('Y', -1)}
                className="col-start-2 p-2 bg-[#3b4252] hover:bg-[#4c566a] text-white font-black text-xs rounded border border-neutral-600 active:scale-95 shadow"
              >
                -Y
              </button>
            </div>

            {/* Z-Axis Dual Jog Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                onClick={() => handleJogAxis('Z', 1)}
                className="p-1.5 bg-[#2e3440] hover:bg-[#3b4252] text-cyan-300 font-black text-xs rounded border border-cyan-700 active:scale-95 shadow"
              >
                +Z GÓRA
              </button>
              <button
                onClick={() => handleJogAxis('Z', -1)}
                className="p-1.5 bg-[#2e3440] hover:bg-[#3b4252] text-cyan-300 font-black text-xs rounded border border-cyan-700 active:scale-95 shadow"
              >
                -Z DÓŁ
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Classic90sCncPanel;
