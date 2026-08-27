/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Immersive UI: Klipper Industrial v4.2 Theme
 * Dark high-contrast cyber-industrial terminal aesthetic with neon #00ff41 LED glow,
 * metallic buttons, 60fps dual-channel oscilloscope, IMU vector compass,
 * rotary GC9A01 dial, live DRO readouts, Screws Tilt Assist, and Moonraker console.
 */

import React, { useState, useEffect, useRef } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';

interface ImmersiveIndustrialProps {
  state: PrinterState;
}

export const ImmersiveIndustrial: React.FC<ImmersiveIndustrialProps> = ({ state }) => {
  const [activeAxis, setActiveAxis] = useState<'X' | 'Y' | 'Z' | 'STEP'>('STEP');
  const [gcodeCmd, setGcodeCmd] = useState<string>('');
  const [timeStr, setTimeStr] = useState<string>('');
  const [dialAngle, setDialAngle] = useState<number>(0);
  const [mcuLoad, setMcuLoad] = useState<string>('12.4%');
  const [uptimeStr, setUptimeStr] = useState<string>('01:24:55');

  const scopeCanvasRef = useRef<HTMLCanvasElement>(null);
  const imuCanvasRef = useRef<HTMLCanvasElement>(null);
  const encoderRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const lastAngleRef = useRef<number>(0);
  const consoleBottomRef = useRef<HTMLDivElement>(null);

  // Live system clock & MCU load jitter
  useEffect(() => {
    const startTime = Date.now() - 5095000;
    const interval = setInterval(() => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString());
      
      const diffSec = Math.floor((Date.now() - startTime) / 1000);
      const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
      const secs = String(diffSec % 60).padStart(2, '0');
      setUptimeStr(`${hrs}:${mins}:${secs}`);

      // Slight MCU load jitter for realism
      const baseLoad = state.printStats.state === 'printing' ? 24.8 : 11.2;
      const jitter = (Math.sin(Date.now() * 0.001) * 2.5 + Math.random() * 1.5).toFixed(1);
      setMcuLoad(`${(baseLoad + parseFloat(jitter)).toFixed(1)}%`);
    }, 1000);

    return () => clearInterval(interval);
  }, [state.printStats.state]);

  // Auto-scroll console when logs arrive
  useEffect(() => {
    if (consoleBottomRef.current) {
      consoleBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.logs]);

  // Real-time 60fps Oscilloscope & IMU Vector Canvas Animation Loop
  useEffect(() => {
    let animId: number;
    const scopeCanvas = scopeCanvasRef.current;
    const imuCanvas = imuCanvasRef.current;
    if (!scopeCanvas || !imuCanvas) return;

    const scopeCtx = scopeCanvas.getContext('2d');
    const imuCtx = imuCanvas.getContext('2d');
    if (!scopeCtx || !imuCtx) return;

    let time = 0;

    const render = () => {
      time += 0.05;

      // Handle dynamic canvas sizing
      const sWidth = scopeCanvas.clientWidth || 400;
      const sHeight = scopeCanvas.clientHeight || 200;
      if (scopeCanvas.width !== sWidth || scopeCanvas.height !== sHeight) {
        scopeCanvas.width = sWidth;
        scopeCanvas.height = sHeight;
      }

      const iWidth = imuCanvas.clientWidth || 100;
      const iHeight = imuCanvas.clientHeight || 64;
      if (imuCanvas.width !== iWidth || imuCanvas.height !== iHeight) {
        imuCanvas.width = iWidth;
        imuCanvas.height = iHeight;
      }

      // --- 1. Scope Canvas Render ---
      scopeCtx.fillStyle = 'rgba(5, 5, 5, 0.2)';
      scopeCtx.fillRect(0, 0, sWidth, sHeight);

      // Industrial Grid Lines
      scopeCtx.strokeStyle = '#1e1e1e';
      scopeCtx.lineWidth = 1;
      const gridStep = 32;

      for (let x = 0; x < sWidth; x += gridStep) {
        scopeCtx.beginPath();
        scopeCtx.moveTo(x, 0);
        scopeCtx.lineTo(x, sHeight);
        scopeCtx.stroke();
      }
      for (let y = 0; y < sHeight; y += gridStep) {
        scopeCtx.beginPath();
        scopeCtx.moveTo(0, y);
        scopeCtx.lineTo(sWidth, y);
        scopeCtx.stroke();
      }

      // Trace 1: Extruder Temp Waveform (#00ff41 Neon Green)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#00ff41';
      scopeCtx.lineWidth = 2;
      scopeCtx.shadowColor = '#00ff41';
      scopeCtx.shadowBlur = 6;
      scopeCtx.beginPath();
      scopeCtx.moveTo(0, sHeight / 2);

      const extRatio = state.extruder.actual / (state.extruder.target || 220);
      const amp1 = 20 * Math.max(0.2, extRatio);

      for (let x = 0; x < sWidth; x += 2) {
        const y = sHeight / 2 - 15 + Math.sin(x * 0.04 + time * 1.5) * amp1 + (Math.sin(x * 0.12 + time * 3) * 2);
        scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // Trace 2: IMU-X / Bed Waveform (#ff3333 Red / Orange)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#ff3333';
      scopeCtx.lineWidth = 1.5;
      scopeCtx.shadowColor = '#ff3333';
      scopeCtx.shadowBlur = 4;
      scopeCtx.beginPath();
      scopeCtx.moveTo(0, sHeight / 2 + 25);

      const imuAmp = 12 + state.imu.vibrationRms * 8;
      for (let x = 0; x < sWidth; x += 2) {
        const y = sHeight / 2 + 25 + Math.cos(x * 0.02 + time * 0.8) * imuAmp + (Math.sin(x * 0.08 + time * 2.2) * 3);
        scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // --- 2. IMU Vector Canvas Render ---
      imuCtx.clearRect(0, 0, iWidth, iHeight);
      
      const centerX = iWidth / 2;
      const centerY = iHeight / 2;
      const radius = Math.min(centerX, centerY) - 6;

      // Outer ring
      imuCtx.strokeStyle = '#333333';
      imuCtx.lineWidth = 1;
      imuCtx.beginPath();
      imuCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      imuCtx.stroke();

      // Crosshairs
      imuCtx.beginPath();
      imuCtx.moveTo(centerX - radius, centerY);
      imuCtx.lineTo(centerX + radius, centerY);
      imuCtx.moveTo(centerX, centerY - radius);
      imuCtx.lineTo(centerX, centerY + radius);
      imuCtx.stroke();

      // Live G-Force Vector Line
      const vx = state.imu.gx * 14 + Math.cos(time * 2) * (state.imu.vibrationRms * 10);
      const vy = state.imu.gy * 14 + Math.sin(time * 3) * (state.imu.vibrationRms * 10);

      imuCtx.save();
      imuCtx.strokeStyle = '#00ff41';
      imuCtx.lineWidth = 2;
      imuCtx.shadowColor = '#00ff41';
      imuCtx.shadowBlur = 4;
      imuCtx.beginPath();
      imuCtx.moveTo(centerX, centerY);
      imuCtx.lineTo(centerX + vx, centerY + vy);
      imuCtx.stroke();

      // Vector head circle
      imuCtx.fillStyle = '#ff3333';
      imuCtx.beginPath();
      imuCtx.arc(centerX + vx, centerY + vy, 3, 0, Math.PI * 2);
      imuCtx.fill();
      imuCtx.restore();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [state]);

  // GC9A01 Rotary Dial Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    soundSynth.playEncoderTick(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    const encoder = encoderRef.current;
    if (!encoder) return;
    const rect = encoder.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    lastAngleRef.current = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !encoderRef.current) return;
    const rect = encoderRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const newAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);

    let delta = newAngle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    if (Math.abs(delta) >= 6) {
      const isCw = delta > 0;
      soundSynth.playEncoderTick(isCw);
      setDialAngle((prev) => (prev + delta) % 360);
      lastAngleRef.current = newAngle;

      // Trigger movement or babystepping based on active axis
      if (activeAxis === 'STEP') {
        const deltaZ = isCw ? '+0.010' : '-0.010';
        klipper.sendGcode(`SET_GCODE_OFFSET Z_ADJUST=${deltaZ} MOVE=1`);
      } else if (activeAxis === 'X') {
        klipper.jogRelative('X', isCw ? 1 : -1);
      } else if (activeAxis === 'Y') {
        klipper.jogRelative('Y', isCw ? 1 : -1);
      } else if (activeAxis === 'Z') {
        klipper.jogRelative('Z', isCw ? 0.5 : -0.5);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    isDraggingRef.current = false;
  };

  const handleSendGcode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gcodeCmd.trim()) return;
    soundSynth.playRelayClick(true);
    klipper.sendGcode(gcodeCmd.trim());
    setGcodeCmd('');
  };

  const handleAxisChange = (axis: 'X' | 'Y' | 'Z' | 'STEP') => {
    soundSynth.playMembraneSnap();
    setActiveAxis(axis);
  };

  return (
    <div
      id="app-root-immersive"
      className="w-full h-full flex flex-col bg-[#0a0a0a] text-[#00ff41] font-mono select-none overflow-hidden relative"
    >
      {/* Scanline CRT Overlay */}
      <div className="absolute inset-0 scanline opacity-20 z-30 pointer-events-none" />

      {/* Main 12-Column Grid Layout */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-2 p-2 relative z-10 overflow-hidden">
        {/* Left Column (col-span-3): DRO Position & Thermals */}
        <aside className="md:col-span-3 flex flex-col gap-2 overflow-hidden">
          {/* Digital Read Out (DRO) */}
          <section className="flex-1 bg-[#151515] industrial-shadow p-2.5 sm:p-3 border border-[#222222] flex flex-col justify-between overflow-hidden">
            <h2 className="text-[10px] uppercase text-gray-500 mb-1 border-b border-[#333333] pb-1 font-bold tracking-wider flex items-center justify-between">
              <span>Digital Read Out (DRO)</span>
              <span className="text-[9px] text-[#00ff41]">G54 MCS</span>
            </h2>

            <div className="space-y-2 sm:space-y-3 my-auto">
              <div className="flex justify-between items-end border-b border-[#222222] pb-1">
                <span className="text-xl sm:text-2xl font-bold italic text-white">X</span>
                <div className="flex flex-col items-end">
                  <span id="dro-x" className="text-2xl sm:text-3xl md:text-4xl font-bold led-glow">
                    {state.toolhead.x.toFixed(3).padStart(7, '0')}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 uppercase">Millimeters</span>
                </div>
              </div>

              <div className="flex justify-between items-end border-b border-[#222222] pb-1">
                <span className="text-xl sm:text-2xl font-bold italic text-white">Y</span>
                <div className="flex flex-col items-end">
                  <span id="dro-y" className="text-2xl sm:text-3xl md:text-4xl font-bold led-glow">
                    {state.toolhead.y.toFixed(3).padStart(7, '0')}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 uppercase">Millimeters</span>
                </div>
              </div>

              <div className="flex justify-between items-end border-b border-[#222222] pb-1">
                <span className="text-xl sm:text-2xl font-bold italic text-white">Z</span>
                <div className="flex flex-col items-end">
                  <span id="dro-z" className="text-2xl sm:text-3xl md:text-4xl font-bold led-glow">
                    {state.toolhead.z.toFixed(3).padStart(7, '0')}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-gray-600 uppercase">Millimeters</span>
                </div>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  klipper.sendGcode('G28');
                }}
                className="btn-metal h-9 sm:h-10 text-[10px] font-bold text-orange-500 uppercase border-orange-900/60 hover:border-orange-500 shadow-sm"
              >
                Home All
              </button>
              <button
                onClick={() => {
                  soundSynth.playBuzzerAlarm();
                  klipper.sendGcode('M112');
                }}
                className="btn-metal h-9 sm:h-10 text-[10px] font-bold text-red-500 uppercase border-red-900/60 hover:border-red-500 shadow-sm"
              >
                Emergency
              </button>
            </div>
          </section>

          {/* Thermals Panel */}
          <section className="h-36 sm:h-44 bg-[#151515] industrial-shadow p-2.5 sm:p-3 border border-[#222222] flex flex-col justify-between">
            <h2 className="text-[10px] uppercase text-gray-500 mb-1 border-b border-[#333333] pb-1 font-bold tracking-wider flex items-center justify-between">
              <span>Thermals</span>
              <span className="text-neutral-400 text-[9px]">PWM Active</span>
            </h2>

            <div className="space-y-2 my-auto">
              <div>
                <div className="flex justify-between text-xs py-0.5">
                  <span className="text-neutral-300">Extruder</span>
                  <span className="text-white font-bold">
                    {state.extruder.actual.toFixed(1)}° / {state.extruder.target}°C
                  </span>
                </div>
                <div className="w-full bg-gray-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-600 rounded-full transition-all duration-300 shadow-[0_0_6px_#dc2626]"
                    style={{
                      width: `${Math.min(100, (state.extruder.actual / (state.extruder.target || 220)) * 100)}%`
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs py-0.5">
                  <span className="text-neutral-300">Heated Bed</span>
                  <span className="text-white font-bold">
                    {state.bed.actual.toFixed(1)}° / {state.bed.target}°C
                  </span>
                </div>
                <div className="w-full bg-gray-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full transition-all duration-300 shadow-[0_0_6px_#f97316]"
                    style={{
                      width: `${Math.min(100, (state.bed.actual / (state.bed.target || 60)) * 100)}%`
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Preheat Buttons */}
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  klipper.sendGcode('M104 S215\nM140 S60');
                }}
                className="btn-metal py-1 text-[9px] text-amber-400 font-bold uppercase"
              >
                Preheat PLA
              </button>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  klipper.sendGcode('M104 S0\nM140 S0');
                }}
                className="btn-metal py-1 text-[9px] text-neutral-400 font-bold uppercase"
              >
                Cooldown
              </button>
            </div>
          </section>
        </aside>

        {/* Center Column (col-span-6): Oscilloscope & G-Force / Console */}
        <div className="md:col-span-6 flex flex-col gap-2 overflow-hidden">
          {/* Dual-Trace Oscilloscope Viewport */}
          <section className="flex-1 bg-[#050505] border border-[#222222] relative overflow-hidden group flex flex-col min-h-[180px]">
            <canvas
              ref={scopeCanvasRef}
              className="w-full h-full cursor-crosshair block"
            />

            {/* Top OSD Legend */}
            <div className="absolute top-2 left-2 flex gap-4 pointer-events-none z-10 bg-black/60 px-2 py-1 rounded border border-[#222222]">
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-500 uppercase">Ch1: Temp PID</span>
                <span className="text-xs text-[#00ff41] font-bold">50ms / Div</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-500 uppercase">Ch2: IMU-X Wave</span>
                <span className="text-xs text-red-500 font-bold">20ms / Div</span>
              </div>
            </div>

            {/* Bottom Right OSD Specs */}
            <div className="absolute bottom-2 right-2 flex flex-col text-[9px] text-right text-gray-600 font-mono uppercase pointer-events-none bg-black/60 px-2 py-0.5 rounded border border-[#222222]">
              <span>Scan: 60fps</span>
              <span>Mode: XY_SYNC</span>
            </div>
          </section>

          {/* Bottom Split: G-Force Vector & Live G-Code Terminal Console */}
          <section className="h-36 sm:h-40 bg-[#151515] border border-[#222222] grid grid-cols-4 p-2 gap-2 overflow-hidden">
            {/* G-Force 2D Vector Compass */}
            <div className="col-span-1 border border-[#333333] flex flex-col items-center justify-between p-1 bg-black overflow-hidden">
              <span className="text-[9px] uppercase text-gray-500 text-center font-bold tracking-tight">
                G-Force Vector
              </span>
              <div className="flex-1 w-full flex items-center justify-center">
                <canvas ref={imuCanvasRef} className="w-full h-full max-h-16" />
              </div>
              <span className="text-[9px] text-neutral-400 font-bold">
                {state.imu.peakG.toFixed(2)} G Peak
              </span>
            </div>

            {/* G-Code Terminal Console */}
            <div className="col-span-3 flex flex-col gap-1 overflow-hidden">
              <div
                id="console-log"
                className="bg-black border border-[#333333] flex-1 p-1.5 text-[10px] font-mono leading-relaxed overflow-y-auto no-scrollbar"
              >
                {state.logs.slice(-6).map((log) => (
                  <div
                    key={log.id}
                    className={
                      log.type === 'error'
                        ? 'text-red-500'
                        : log.type === 'command'
                        ? 'text-cyan-400'
                        : 'text-neutral-300'
                    }
                  >
                    <span className="text-gray-600">[{log.time}]</span> {log.text}
                  </div>
                ))}
                <div className="flex items-center text-[#00ff41]">
                  <span>&gt; MOONRAKER_READY</span>
                  <div className="animate-pulse inline-block w-1.5 h-3 bg-[#00ff41] ml-1" />
                </div>
                <div ref={consoleBottomRef} />
              </div>

              {/* Quick Command Input */}
              <form onSubmit={handleSendGcode} className="flex gap-1">
                <input
                  type="text"
                  value={gcodeCmd}
                  onChange={(e) => setGcodeCmd(e.target.value)}
                  placeholder="CMD > G1 X100 Y100 F6000"
                  className="bg-black border border-[#333333] flex-1 px-2 text-xs py-1 text-white outline-none font-mono focus:border-[#00ff41]"
                />
                <button
                  type="submit"
                  className="px-3 bg-[#333333] hover:bg-[#444444] text-white text-[10px] uppercase font-bold transition-all active:scale-95"
                >
                  Send
                </button>
              </form>
            </div>
          </section>
        </div>

        {/* Right Column (col-span-3): GC9A01 Encoder & Screws Tilt Assist */}
        <aside className="md:col-span-3 flex flex-col gap-2 overflow-hidden">
          {/* GC9A01 Encoder Dial */}
          <section className="flex-1 bg-[#151515] industrial-shadow p-2.5 sm:p-3 border border-[#222222] flex flex-col items-center justify-between relative overflow-hidden">
            <h2 className="w-full text-[10px] uppercase text-gray-500 font-bold border-b border-[#333333] pb-1 flex justify-between">
              <span>GC9A01 Encoder</span>
              <span className="text-cyan-400">EC11 360°</span>
            </h2>

            {/* Circular Knob Dial */}
            <div
              ref={encoderRef}
              id="encoder-container"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="relative w-36 h-36 sm:w-40 sm:h-40 my-auto rounded-full border-8 border-[#333333] shadow-2xl flex items-center justify-center group cursor-grab active:cursor-grabbing active:scale-95 transition-transform"
            >
              {/* Inner Center Display */}
              <div className="absolute inset-0 bg-[#000000] rounded-full border border-[#222222] flex flex-col items-center justify-center p-3 text-center pointer-events-none">
                <span className="text-[9px] text-gray-500 uppercase">Active Axis</span>
                <span id="active-axis" className="text-2xl sm:text-3xl font-bold led-glow text-[#00ff41]">
                  {activeAxis === 'STEP' ? 'BABY-Z' : `${activeAxis}-AXIS`}
                </span>
                <span className="text-[10px] text-cyan-400 mt-1 font-bold">
                  {activeAxis === 'STEP'
                    ? `${state.zOffset >= 0 ? '+' : ''}${state.zOffset.toFixed(3)} mm`
                    : `Pos: ${(state.toolhead[activeAxis.toLowerCase() as 'x' | 'y' | 'z'] || 0).toFixed(1)} mm`}
                </span>
              </div>

              {/* Rotating Ticks Ring SVG */}
              <svg
                id="dial-svg"
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 100 100"
                style={{
                  transform: `rotate(${dialAngle}deg)`
                }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="transparent"
                  stroke="#222222"
                  strokeWidth="8"
                  strokeDasharray="1 4.5"
                />
                <path d="M50 4 L50 12" stroke="#00ff41" strokeWidth="2.5" fill="none" />
              </svg>
            </div>

            {/* Axis Switcher Grid */}
            <div className="w-full grid grid-cols-2 gap-1.5 px-1">
              <button
                className={`btn-metal py-1.5 text-[10px] uppercase font-bold ${
                  activeAxis === 'X' ? 'border-[#00ff41] text-[#00ff41] shadow-[0_0_8px_rgba(0,255,65,0.4)]' : 'text-neutral-300'
                }`}
                onClick={() => handleAxisChange('X')}
              >
                X-Axis
              </button>
              <button
                className={`btn-metal py-1.5 text-[10px] uppercase font-bold ${
                  activeAxis === 'Y' ? 'border-[#00ff41] text-[#00ff41] shadow-[0_0_8px_rgba(0,255,65,0.4)]' : 'text-neutral-300'
                }`}
                onClick={() => handleAxisChange('Y')}
              >
                Y-Axis
              </button>
              <button
                className={`btn-metal py-1.5 text-[10px] uppercase font-bold ${
                  activeAxis === 'Z' ? 'border-[#00ff41] text-[#00ff41] shadow-[0_0_8px_rgba(0,255,65,0.4)]' : 'text-neutral-300'
                }`}
                onClick={() => handleAxisChange('Z')}
              >
                Z-Axis
              </button>
              <button
                className={`btn-metal py-1.5 text-[10px] uppercase font-bold ${
                  activeAxis === 'STEP' ? 'border-cyan-400 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.4)]' : 'text-cyan-600'
                }`}
                onClick={() => handleAxisChange('STEP')}
              >
                Baby-Z
              </button>
            </div>
          </section>

          {/* Screws Tilt Assist Section */}
          <section className="h-36 sm:h-44 bg-[#151515] industrial-shadow p-2.5 sm:p-3 border border-[#222222] flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#333333] pb-1">
              <h2 className="text-[10px] uppercase text-gray-500 font-bold">
                Screws Tilt Assist
              </h2>
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  klipper.sendGcode('SCREWS_TILT_CALCULATE');
                }}
                className="text-[9px] text-[#00ff41] hover:underline uppercase"
              >
                Calibrate
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 my-auto">
              {/* 4 Screws Matrix List */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] flex-1">
                {state.screwsTilt.map((s) => (
                  <div key={s.id} className="flex flex-col">
                    <span className="text-gray-500 text-[9px]">{s.name.split(' ')[0]}</span>
                    <span
                      className={`font-bold ${
                        s.direction === 'BASE'
                          ? 'text-[#00ff41]'
                          : s.direction === 'CW'
                          ? 'text-red-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {s.turns}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bed Geometric Diagram SVG */}
              <div className="flex justify-center shrink-0">
                <svg width="56" height="56" viewBox="0 0 100 100">
                  <rect x="10" y="10" width="80" height="80" fill="none" stroke="#444444" strokeWidth="2" />
                  <circle cx="15" cy="15" r="5" fill="#00ff41" />
                  <circle cx="85" cy="15" r="5" fill="#ff3333" />
                  <circle cx="15" cy="85" r="5" fill="#00ff41" />
                  <circle cx="85" cy="85" r="5" fill="#ff8800" />
                  <line x1="50" y1="50" x2="70" y2="30" stroke="#ff3333" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            <div className="text-[9px] text-gray-500 font-mono text-center pt-1 border-t border-[#222222]">
              Bed Matrix: 4x M4 0.5mm Pitch
            </div>
          </section>
        </aside>
      </main>

      {/* Industrial Footer Status Bar */}
      <footer className="h-7 sm:h-8 bg-[#181818] border-t border-[#333333] flex items-center justify-between px-3 sm:px-4 text-[9px] sm:text-[10px] uppercase font-bold text-gray-500 z-20 shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff41] animate-pulse" />
          <span>Terminal: /dev/ttyAMA0</span>
        </span>

        <div className="flex gap-3 sm:gap-4">
          <span className="hidden sm:inline">Buffer: 1024KB</span>
          <span>Baud: 250000</span>
          <span id="uptime" className="text-neutral-300">
            Up: {uptimeStr}
          </span>
        </div>
      </footer>
    </div>
  );
};
