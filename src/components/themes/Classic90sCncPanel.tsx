/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * 90s Industrial CNC Control Panel Theme
 * - Physical tactile Knobs (Feedrate, Rapid Override, Spindle/Extruder Speed) with realistic 3D bezel and notch rotation
 * - Industrial Hebel Toggle Switches (Relay Click, LED status, Interlock)
 * - Linear Vernier Sliders with metallic thumb grips
 * - Central 9-inch Green Phosphor CRT Screen with scanlines, curvature, and technical vector wireframes
 * - Heavy Cast-Iron & Steel Enclosure with corner hex bolts and industrial caution plates
 */

import React, { useState, useEffect, useRef } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import {
  Activity,
  Flame,
  AlertTriangle,
  RotateCcw,
  Power,
  Sliders,
  Radio,
  Zap,
  Layers,
  Terminal,
  ShieldAlert,
  Disc,
  Play,
  Pause,
  Home
} from 'lucide-react';

interface Classic90sCncPanelProps {
  state: PrinterState;
}

export const Classic90sCncPanel: React.FC<Classic90sCncPanelProps> = ({ state }) => {
  // ==========================================
  // PHYSICAL CONTROLS STATE (KNOBS & SWITCHES)
  // ==========================================
  
  // Rotary Knob 1: Feedrate Override (0% to 200%, step by 10%)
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
  const [hebelAutoLubrication, setHebelAutoLubrication] = useState<boolean>(true);

  // Linear Vernier Sliders
  const [sliderExtruderFlow, setSliderExtruderFlow] = useState<number>(Math.round(state.gcodeMove.extrude_factor * 100));
  const [sliderZOffsetMicro, setSliderZOffsetMicro] = useState<number>(state.zOffset);

  // CRT Screen Mode: 'dro_pos' | 'gcode_vector' | 'temperatures' | 'diagnostics'
  const [crtMode, setCrtMode] = useState<'dro_pos' | 'gcode_vector' | 'temperatures' | 'diagnostics'>('dro_pos');
  const [crtPhosphorColor, setCrtPhosphorColor] = useState<'green' | 'amber' | 'cyan'>('green');

  // CRT Canvas Ref for Dynamic Vector Drawing
  const crtCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Active dragging ref for knobs
  const [activeKnobDrag, setActiveKnobDrag] = useState<string | null>(null);
  const dragStartYRef = useRef<number>(0);
  const dragStartValRef = useRef<number>(0);

  // Sync fan when state changes externally
  useEffect(() => {
    setFanKnobVal(Math.round(state.fan * 100));
  }, [state.fan]);

  // Sync flow when state changes
  useEffect(() => {
    setSliderExtruderFlow(Math.round(state.gcodeMove.extrude_factor * 100));
  }, [state.gcodeMove.extrude_factor]);

  // ==========================================
  // CRT 60 FPS PHOSPHOR VECTOR RENDER LOOP
  // ==========================================
  useEffect(() => {
    const canvas = crtCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let scanlineOffset = 0;

    const render = () => {
      scanlineOffset = (scanlineOffset + 2) % canvas.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // Color Palette based on selected phosphor
      const primaryColor = crtPhosphorColor === 'green' ? '#22c55e' : crtPhosphorColor === 'amber' ? '#f59e0b' : '#06b6d4';
      const dimColor = crtPhosphorColor === 'green' ? 'rgba(34, 197, 94, 0.25)' : crtPhosphorColor === 'amber' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(6, 182, 212, 0.25)';

      // Background CRT Raster Noise & Grid Graticule (1cm Reticle)
      ctx.strokeStyle = dimColor;
      ctx.lineWidth = 1;
      const gridSize = 25;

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

      // Center Crosshair
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 15, h / 2);
      ctx.lineTo(w / 2 + 15, h / 2);
      ctx.moveTo(w / 2, h / 2 - 15);
      ctx.lineTo(w / 2, h / 2 + 15);
      ctx.stroke();

      if (crtMode === 'dro_pos' || crtMode === 'gcode_vector') {
        // Draw 2D Bed Perimeter Wireframe
        const bedMargin = 20;
        const bedW = w - bedMargin * 2;
        const bedH = h - bedMargin * 2;

        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(bedMargin, bedMargin, bedW, bedH);

        // Toolhead Position Crosshair mapped from 0..300 mm bed
        const tx = bedMargin + (state.toolhead.x / 300) * bedW;
        const ty = bedMargin + (1 - state.toolhead.y / 300) * bedH;

        // Animated target circles around toolhead
        const pulse = (Math.sin(Date.now() * 0.006) + 1) * 3;
        ctx.beginPath();
        ctx.arc(tx, ty, 8 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.arc(tx, ty, 3, 0, Math.PI * 2);
        ctx.fill();

        // Gcode Vector Path Simulation Lines
        ctx.strokeStyle = dimColor;
        ctx.beginPath();
        ctx.moveTo(bedMargin, bedMargin + bedH);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      } else if (crtMode === 'temperatures') {
        // Draw live temperature curve waves
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < w; i += 4) {
          const t = Date.now() * 0.003 + i * 0.04;
          const yExt = h / 2 - Math.sin(t) * 20 - (state.extruder.actual - 200) * 0.4;
          if (i === 0) ctx.moveTo(i, yExt);
          else ctx.lineTo(i, yExt);
        }
        ctx.stroke();

        ctx.strokeStyle = dimColor;
        ctx.beginPath();
        for (let i = 0; i < w; i += 4) {
          const t = Date.now() * 0.002 + i * 0.03;
          const yBed = h / 2 + 30 - Math.cos(t) * 15 - (state.bed.actual - 60) * 0.4;
          if (i === 0) ctx.moveTo(i, yBed);
          else ctx.lineTo(i, yBed);
        }
        ctx.stroke();
      } else {
        // Diagnostics Sine Lissajous Pattern
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const t = Date.now() * 0.002;
        for (let a = 0; a < Math.PI * 2; a += 0.05) {
          const lx = w / 2 + Math.sin(a * 3 + t) * (w / 3);
          const ly = h / 2 + Math.cos(a * 2 + t * 0.5) * (h / 3);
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

    render();
    return () => cancelAnimationFrame(animId);
  }, [crtMode, crtPhosphorColor, state.toolhead.x, state.toolhead.y, state.extruder.actual, state.bed.actual]);

  // ==========================================
  // INTERACTIVE ROTARY KNOB HANDLERS
  // ==========================================
  const handleKnobMouseDown = (e: React.MouseEvent, knobType: string, currentVal: number) => {
    e.preventDefault();
    setActiveKnobDrag(knobType);
    dragStartYRef.current = e.clientY;
    dragStartValRef.current = currentVal;
    soundSynth.playEncoderTick();

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = dragStartYRef.current - moveEvent.clientY;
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

    const handleMouseUp = () => {
      setActiveKnobDrag(null);
      soundSynth.playRelayClick(true);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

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

  const handleZeroG92 = (axis: 'X' | 'Y' | 'Z') => {
    if (!hebelMainPower) return;
    soundSynth.playRelayClick(true);
    klipper.sendGcode(`G92 ${axis}0`);
  };

  const handleEmergencyHebel = () => {
    soundSynth.playAlarm();
    klipper.sendGcode('M112');
  };

  return (
    <div
      id="classic-90s-cnc-panel"
      className="w-full h-full p-2 sm:p-4 bg-gradient-to-b from-[#1a1c1e] via-[#22252a] to-[#121417] text-neutral-200 font-mono select-none overflow-y-auto flex flex-col gap-3"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 50%, #2b3038 0%, #15181c 100%)`
      }}
    >
      {/* Heavy Cast-Iron Top Frame with Corner Screws and Industrial Badge */}
      <div className="relative p-3 bg-gradient-to-r from-[#2e3440] via-[#3b4252] to-[#2e3440] border-4 border-[#1c2028] rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.15)] flex flex-wrap items-center justify-between gap-3">
        {/* Decorative Heavy Hex Bolts */}
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-800 border border-black shadow flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-black" />
        </div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-800 border border-black shadow flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-black" />
        </div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-800 border border-black shadow flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-black" />
        </div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-gradient-to-br from-neutral-300 via-neutral-500 to-neutral-800 border border-black shadow flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-black" />
        </div>

        {/* Machine Badge Plate */}
        <div className="flex items-center gap-3 pl-4">
          <div className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-black text-xs uppercase tracking-widest rounded border border-yellow-300 shadow-md flex items-center gap-1.5">
            <Zap className="w-4 h-4 fill-black" />
            <span>NUMERIK CNC-90 KLIPPER TERMINAL</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[11px] text-neutral-300">
            <span className="text-neutral-400">SERIAL:</span>
            <strong className="text-amber-400">HEIDENHAIN-KLIP-1994</strong>
            <span className="text-neutral-400">| AXIS:</span>
            <strong className="text-emerald-400">X-Y-Z-E HYBRID</strong>
          </div>
        </div>

        {/* Industrial Status Lamps */}
        <div className="flex items-center gap-2 pr-4">
          <div className="flex items-center gap-1.5 bg-[#171a20] px-2.5 py-1 rounded-lg border border-neutral-700">
            <div className={`w-3 h-3 rounded-full border border-black ${hebelMainPower ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-950'}`} />
            <span className="text-[10px] font-bold text-neutral-300">PWR</span>
          </div>

          <div className="flex items-center gap-1.5 bg-[#171a20] px-2.5 py-1 rounded-lg border border-neutral-700">
            <div className={`w-3 h-3 rounded-full border border-black ${state.printStats.state === 'printing' ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b] animate-pulse' : 'bg-amber-950'}`} />
            <span className="text-[10px] font-bold text-neutral-300">EXEC</span>
          </div>

          <div className="flex items-center gap-1.5 bg-[#171a20] px-2.5 py-1 rounded-lg border border-neutral-700">
            <div className={`w-3 h-3 rounded-full border border-black ${hebelSpindleInterlock ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' : 'bg-neutral-800'}`} />
            <span className="text-[10px] font-bold text-neutral-300">LOCK</span>
          </div>
        </div>
      </div>

      {/* Main Console Body: 3-Zone Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        
        {/* ========================================================================= */}
        {/* LEFT PANEL: HEAVY TOGGLE HEBELS & STEPPING ENCODERS (3 Cols)              */}
        {/* ========================================================================= */}
        <div className="lg:col-span-3 bg-gradient-to-b from-[#2a2f38] via-[#21252d] to-[#181b22] border-4 border-[#12151a] rounded-3xl p-4 flex flex-col justify-between gap-4 shadow-2xl">
          
          {/* Section Header */}
          <div className="flex items-center justify-between border-b-2 border-neutral-700 pb-2">
            <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
              PRZEŁĄCZNIKI HEBLOWE
            </span>
            <span className="text-[10px] text-neutral-400">24V DC</span>
          </div>

          {/* Heavy Toggle Switch (Hebel) Array */}
          <div className="flex flex-col gap-3">
            
            {/* Hebel 1: Główna Moc Maszyny */}
            <div className="flex items-center justify-between bg-[#15181f] p-2.5 rounded-xl border border-neutral-700 shadow-inner">
              <div>
                <div className="text-xs font-bold text-neutral-200">ZASILANIE GŁÓWNE</div>
                <div className="text-[9px] text-neutral-400">STYCZNIK 230V / STEPPERS</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelMainPower);
                  setHebelMainPower(!hebelMainPower);
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 ${
                  hebelMainPower
                    ? 'bg-emerald-600 border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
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
            <div className="flex items-center justify-between bg-[#15181f] p-2.5 rounded-xl border border-neutral-700 shadow-inner">
              <div>
                <div className="text-xs font-bold text-neutral-200">ŚWIATŁO KOMORY</div>
                <div className="text-[9px] text-neutral-400">NEOPIXEL / HALOGEN</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelChamberLight);
                  setHebelChamberLight(!hebelChamberLight);
                  klipper.sendGcode(hebelChamberLight ? 'SET_PIN PIN=caselight VALUE=0' : 'SET_PIN PIN=caselight VALUE=1');
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 ${
                  hebelChamberLight
                    ? 'bg-amber-500 border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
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
            <div className="flex items-center justify-between bg-[#15181f] p-2.5 rounded-xl border border-neutral-700 shadow-inner">
              <div>
                <div className="text-xs font-bold text-neutral-200">NAWIEW / CHŁODZENIE</div>
                <div className="text-[9px] text-neutral-400">COOLANT BLOWER 5015</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelCoolantPump);
                  const nextState = !hebelCoolantPump;
                  setHebelCoolantPump(nextState);
                  klipper.sendGcode(nextState ? 'M106 S255' : 'M107');
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 ${
                  hebelCoolantPump
                    ? 'bg-cyan-600 border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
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

            {/* Hebel 4: Blokada Bezpieczeństwa Osi (Interlock) */}
            <div className="flex items-center justify-between bg-[#15181f] p-2.5 rounded-xl border border-neutral-700 shadow-inner">
              <div>
                <div className="text-xs font-bold text-neutral-200">BLOKADA INTERLOCK</div>
                <div className="text-[9px] text-neutral-400">SAFETY DOOR SENSOR</div>
              </div>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!hebelSpindleInterlock);
                  setHebelSpindleInterlock(!hebelSpindleInterlock);
                }}
                className={`relative w-12 h-6 rounded-full border-2 transition-all p-0.5 active:scale-95 ${
                  hebelSpindleInterlock
                    ? 'bg-rose-600 border-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                    : 'bg-neutral-800 border-neutral-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gradient-to-b from-neutral-100 to-neutral-400 border border-neutral-800 shadow transition-transform ${
                    hebelSpindleInterlock ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

          </div>

          {/* Rotary Jog Increment Selector Switch */}
          <div className="bg-[#181b22] p-3 rounded-2xl border-2 border-neutral-700 flex flex-col items-center gap-2">
            <div className="text-[10px] font-black text-amber-300 uppercase tracking-widest text-center">
              SKOK JOG (KROK PRZESUWU)
            </div>

            {/* Rotary Knob Visual Representation */}
            <button
              onClick={handleStepRotaryCycle}
              className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#4c566a] via-[#3b4252] to-[#2e3440] border-4 border-[#191c22] shadow-[0_8px_20px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.3)] flex items-center justify-center active:scale-95 transition-transform"
            >
              {/* Notches around the knob */}
              <div
                className="w-1.5 h-7 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b] -translate-y-4 transition-transform duration-200"
                style={{
                  transform: `rotate(${(jogStepIndex / (jogSteps.length - 1)) * 180 - 90}deg)`
                }}
              />
              <div className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-neutral-200 to-neutral-500 border border-black shadow" />
            </button>

            {/* Current Active Step Badge */}
            <div className="flex items-center gap-1.5">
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

          {/* Industrial Big Red E-STOP Knob */}
          <button
            onClick={handleEmergencyHebel}
            className="w-full py-3 bg-gradient-to-b from-red-600 via-rose-700 to-red-900 hover:from-red-500 hover:to-rose-800 text-white font-black text-xs uppercase tracking-widest rounded-2xl border-4 border-yellow-400 shadow-[0_10px_25px_rgba(239,68,68,0.7)] flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <ShieldAlert className="w-5 h-5 text-yellow-300" />
            <span>NOT-AUS / EMERGENCY STOP</span>
          </button>

        </div>

        {/* ========================================================================= */}
        {/* CENTER PANEL: AUTHENTIC GREEN CRT TUBE SCREEN (6 Cols)                    */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 bg-gradient-to-b from-[#1e2229] via-[#16181e] to-[#0e1014] border-4 border-[#0a0c0f] rounded-3xl p-3 sm:p-5 flex flex-col justify-between gap-3 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)]">
          
          {/* CRT Bezel Frame with Curvature and Glass Reflections */}
          <div className="relative flex-1 bg-black rounded-3xl border-8 border-[#2e3440] p-3 overflow-hidden shadow-[inset_0_0_60px_rgba(0,0,0,1),0_15px_40px_rgba(0,0,0,0.9)] flex flex-col justify-between">
            
            {/* CRT Screen Glow Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)] pointer-events-none z-20" />
            
            {/* CRT Phosphor Scanlines Filter Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none z-20 opacity-70" />

            {/* CRT Top Telemetry Header */}
            <div className="flex items-center justify-between text-xs z-30 border-b border-green-900/60 pb-1.5">
              <div className="flex items-center gap-2">
                <span className={`font-black text-sm ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  KLIPPER-OS V4.2 [CRT-9"]
                </span>
                <span className="text-[10px] text-green-700">60Hz RASTER</span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['green', 'amber', 'cyan'] as const).map((col) => (
                  <button
                    key={col}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setCrtPhosphorColor(col);
                    }}
                    className={`w-3.5 h-3.5 rounded-full border border-black ${
                      col === 'green' ? 'bg-green-500' : col === 'amber' ? 'bg-amber-500' : 'bg-cyan-500'
                    } ${crtPhosphorColor === col ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
                  />
                ))}
              </div>
            </div>

            {/* CRT Middle Canvas Display */}
            <div className="relative flex-1 min-h-[220px] my-2 rounded flex items-center justify-center z-10 overflow-hidden">
              <canvas ref={crtCanvasRef} width={480} height={240} className="w-full h-full object-contain" />
            </div>

            {/* CRT 7-Segment Style DRO Coordinates Readout */}
            <div className="grid grid-cols-3 gap-2 bg-[#061006]/90 p-2 rounded-xl border border-green-900/80 z-30 font-mono">
              <div className="flex flex-col">
                <span className="text-[9px] text-green-600 font-black">X POS (ABS)</span>
                <span className={`text-base sm:text-lg font-black tracking-wider ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.x.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-green-600 font-black">Y POS (ABS)</span>
                <span className={`text-base sm:text-lg font-black tracking-wider ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.y.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-green-600 font-black">Z POS (ABS)</span>
                <span className={`text-base sm:text-lg font-black tracking-wider ${crtPhosphorColor === 'green' ? 'text-green-400' : crtPhosphorColor === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
                  {state.toolhead.z.toFixed(2)}
                </span>
              </div>
            </div>

            {/* CRT Sub-Function Keys (F1..F4 Soft-Buttons) */}
            <div className="flex items-center justify-between gap-1.5 pt-2 z-30 border-t border-green-900/60">
              {[
                { id: 'dro_pos', label: 'F1: 2D POZ' },
                { id: 'gcode_vector', label: 'F2: G-CODE' },
                { id: 'temperatures', label: 'F3: TEMPY' },
                { id: 'diagnostics', label: 'F4: WIDMO' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => {
                    soundSynth.playMembraneSnap();
                    setCrtMode(btn.id as any);
                  }}
                  className={`flex-1 py-1 text-[10px] font-black uppercase rounded border transition-all active:scale-95 ${
                    crtMode === btn.id
                      ? 'bg-green-500 text-black border-green-300 font-black shadow-[0_0_10px_rgba(34,197,94,0.6)]'
                      : 'bg-black text-green-500/80 border-green-900 hover:text-green-300'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

          </div>

          {/* CRT Machine Quick Actions Row */}
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.sendGcode('G28');
              }}
              className="p-2 bg-[#2a303c] hover:bg-[#3b4252] text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Home className="w-3.5 h-3.5 text-amber-400" />
              <span>BAZOWANIE (G28)</span>
            </button>

            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.sendGcode('QUAD_GANTRY_LEVEL');
              }}
              className="p-2 bg-[#2a303c] hover:bg-[#3b4252] text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>POZIOM QGL / Z</span>
            </button>

            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.setExtruderTemp(210);
                klipper.setBedTemp(60);
              }}
              className="p-2 bg-[#2a303c] hover:bg-[#3b4252] text-neutral-200 border-2 border-neutral-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow active:scale-95"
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
        {/* RIGHT PANEL: ROTARY DIALS & VERNIER PRZESUWACZE (SLIDERS) (3 Cols)        */}
        {/* ========================================================================= */}
        <div className="lg:col-span-3 bg-gradient-to-b from-[#2a2f38] via-[#21252d] to-[#181b22] border-4 border-[#12151a] rounded-3xl p-4 flex flex-col justify-between gap-4 shadow-2xl">
          
          {/* Section Header */}
          <div className="flex items-center justify-between border-b-2 border-neutral-700 pb-2">
            <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
              POKRĘTŁA & SUWAKI ANALOGOWE
            </span>
            <span className="text-[10px] text-neutral-400">OVERRIDE %</span>
          </div>

          {/* Rotary Knob 1: Feedrate Override Knob */}
          <div className="bg-[#161920] p-3 rounded-2xl border border-neutral-700 flex flex-col items-center gap-2">
            <div className="flex justify-between items-center w-full">
              <span className="text-xs font-black text-neutral-200">FEEDRATE OVERRIDE</span>
              <span className="text-xs font-black text-amber-400 px-2 py-0.5 bg-black rounded border border-neutral-800">
                {feedrateKnobVal}%
              </span>
            </div>

            {/* Realistic 3D Knob Component */}
            <div
              onMouseDown={(e) => handleKnobMouseDown(e, 'feedrate', feedrateKnobVal)}
              className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#4c566a] via-[#2e3440] to-[#1c2028] border-4 border-[#101217] shadow-[0_10px_20px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.2)] flex items-center justify-center cursor-ns-resize active:scale-95"
              title="Przeciągnij w górę / w dół, aby wyregulować posuw"
            >
              {/* Notch Line */}
              <div
                className="w-1.5 h-8 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b] -translate-y-4 transition-transform duration-75"
                style={{
                  transform: `rotate(${((feedrateKnobVal - 10) / 190) * 270 - 135}deg)`
                }}
              />
              <div className="absolute w-7 h-7 rounded-full bg-gradient-to-b from-neutral-300 to-neutral-600 border border-black shadow" />
            </div>
            <span className="text-[9px] text-neutral-400">PRZECIĄGNIJ GÓRA / DÓŁ</span>
          </div>

          {/* Rotary Knob 2: Fan Speed Knob */}
          <div className="bg-[#161920] p-3 rounded-2xl border border-neutral-700 flex flex-col items-center gap-2">
            <div className="flex justify-between items-center w-full">
              <span className="text-xs font-black text-neutral-200">WENTYLATOR 5015</span>
              <span className="text-xs font-black text-cyan-400 px-2 py-0.5 bg-black rounded border border-neutral-800">
                {fanKnobVal}%
              </span>
            </div>

            {/* 3D Knob */}
            <div
              onMouseDown={(e) => handleKnobMouseDown(e, 'fan', fanKnobVal)}
              className="relative w-18 h-18 rounded-full bg-gradient-to-br from-[#4c566a] via-[#2e3440] to-[#1c2028] border-4 border-[#101217] shadow-[0_10px_20px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.2)] flex items-center justify-center cursor-ns-resize active:scale-95"
              title="Przeciągnij w górę / w dół, aby wyregulować wentylator"
            >
              <div
                className="w-1.5 h-7 bg-cyan-400 rounded-full shadow-[0_0_8px_#06b6d4] -translate-y-3.5 transition-transform duration-75"
                style={{
                  transform: `rotate(${(fanKnobVal / 100) * 270 - 135}deg)`
                }}
              />
              <div className="absolute w-6 h-6 rounded-full bg-gradient-to-b from-neutral-300 to-neutral-600 border border-black shadow" />
            </div>
          </div>

          {/* Przesuwacz Liniowy (Vernier Linear Slider): Ekstruzja & Z-Offset */}
          <div className="bg-[#161920] p-3 rounded-2xl border border-neutral-700 flex flex-col gap-2.5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-neutral-300">PRZESUWACZ PRZEPŁYWU (FLOW)</span>
              <strong className="text-amber-400 text-xs">{sliderExtruderFlow}%</strong>
            </div>
            
            {/* Linear Slider Track */}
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
              className="w-full accent-amber-500 cursor-pointer h-3 bg-black rounded-lg border border-neutral-700"
            />
          </div>

          {/* Tactile Directional Axis Jog Matrix (+ / - Jog Buttons) */}
          <div className="bg-[#161920] p-3 rounded-2xl border border-neutral-700 flex flex-col gap-2">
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
                  klipper.sendGcode('G28');
                }}
                className="col-start-2 p-2 bg-amber-500 text-black font-black text-[10px] rounded border border-yellow-300 active:scale-95 shadow"
              >
                ZERO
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

            {/* Z-Axis Jog Dual Buttons */}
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
