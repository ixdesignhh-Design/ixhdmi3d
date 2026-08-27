/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Fighter Jet Aerospace Cockpit Theme for High-Speed Klipper 3D Printers
 * Features HUD Horizon, Mach/Speed Throttle Warp Hebel, Tactical Switches & Direct G-Force Meter
 */

import React, { useState, useRef, useEffect } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import {
  Flame,
  Zap,
  Crosshair,
  Gauge,
  Activity,
  ShieldAlert,
  Sliders,
  RotateCcw,
  Compass,
  Radio,
  Rocket
} from 'lucide-react';

interface Props {
  state: PrinterState;
}

export const FighterJetCockpit: React.FC<Props> = ({ state }) => {
  const [warpSpeed, setWarpSpeed] = useState<number>(Math.round((state.gcodeMove.speed_factor || 1.0) * 100));
  const [armingCoverOpen, setArmingCoverOpen] = useState<boolean>(false);
  const [activeJogFeedrate, setActiveJogFeedrate] = useState<number>(6000);
  const [hudColor, setHudColor] = useState<'cyan' | 'green' | 'amber'>('green');
  const [isDraggingThrottle, setIsDraggingThrottle] = useState<boolean>(false);

  const throttleRef = useRef<HTMLDivElement>(null);

  // Sync warp speed with external updates if not actively dragging
  useEffect(() => {
    if (!isDraggingThrottle) {
      setWarpSpeed(Math.round((state.gcodeMove.speed_factor || 1.0) * 100));
    }
  }, [state.gcodeMove.speed_factor, isDraggingThrottle]);

  const handleThrottleChange = (val: number) => {
    setWarpSpeed(val);
    klipper.setSpeedMultiplier(val);
  };

  const handlePointerDownThrottle = (e: React.PointerEvent) => {
    setIsDraggingThrottle(true);
    updateThrottleFromPointer(e);
  };

  const updateThrottleFromPointer = (e: React.PointerEvent) => {
    if (!throttleRef.current) return;
    const rect = throttleRef.current.getBoundingClientRect();
    // Inverted vertical drag or horizontal drag
    const progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    // Scale 10% to 500%
    const speed = Math.round(10 + progress * 490);
    setWarpSpeed(speed);
    klipper.setSpeedMultiplier(speed);
  };

  const hudColors = {
    green: {
      text: 'text-emerald-400',
      border: 'border-emerald-500/50',
      bg: 'bg-emerald-950/20',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.25)]',
      line: '#10b981'
    },
    cyan: {
      text: 'text-cyan-400',
      border: 'border-cyan-500/50',
      bg: 'bg-cyan-950/20',
      glow: 'shadow-[0_0_20px_rgba(6,182,212,0.25)]',
      line: '#06b6d4'
    },
    amber: {
      text: 'text-amber-400',
      border: 'border-amber-500/50',
      bg: 'bg-amber-950/20',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.25)]',
      line: '#f59e0b'
    }
  };

  const currentHud = hudColors[hudColor];

  return (
    <div className="w-full h-full flex flex-col gap-3 p-2 sm:p-4 bg-gradient-to-b from-[#090b10] via-[#0d1117] to-[#06080c] text-neutral-200 overflow-y-auto select-none font-mono">
      {/* Top Aircraft Canopy Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-neutral-900/90 border-2 border-neutral-700 rounded-xl shadow-2xl relative overflow-hidden">
        {/* Metal rivet decor */}
        <div className="absolute top-1 left-2 text-[9px] text-neutral-600">● M4-ALU</div>
        <div className="absolute top-1 right-2 text-[9px] text-neutral-600">M4-ALU ●</div>

        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-neutral-800 border border-neutral-600 flex items-center justify-center">
            <Crosshair className={`w-6 h-6 ${currentHud.text} animate-pulse`} />
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-400 font-bold flex items-center gap-2">
              <span>AVIONICS TACTICAL COCKPIT</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-900/60 text-red-300 border border-red-700">
                MACH {((state.limits.velocity || 300) / 100).toFixed(1)}
              </span>
            </div>
            <div className="text-sm font-bold text-white tracking-wide">
              {state.activeProfileId.toUpperCase()} // STATUS: {state.printStats.state.toUpperCase()}
            </div>
          </div>
        </div>

        {/* HUD Mode Switcher & Quick Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-black/60 p-1 rounded-lg border border-neutral-700 text-xs">
            <span className="text-neutral-500 px-2">HUD:</span>
            {(['green', 'cyan', 'amber'] as const).map((c) => (
              <button
                key={c}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setHudColor(c);
                }}
                className={`px-2.5 py-1 rounded capitalize font-bold transition-all ${
                  hudColor === c ? 'bg-neutral-700 text-white shadow' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* "Strzel pokazówkę" Show-Off Button with Tactical Cover */}
          <div className="relative">
            <button
              onClick={() => {
                soundSynth.playRelayClick(!armingCoverOpen);
                setArmingCoverOpen(!armingCoverOpen);
              }}
              className={`px-3 py-2 text-xs font-black uppercase rounded-lg border-2 flex items-center gap-1.5 transition-all shadow-lg active:scale-95 ${
                armingCoverOpen
                  ? 'bg-amber-600 text-black border-amber-400 animate-bounce'
                  : 'bg-neutral-800 text-neutral-300 border-neutral-600 hover:border-amber-500'
              }`}
            >
              <Rocket className="w-4 h-4 text-amber-300" />
              <span>{armingCoverOpen ? 'UZBROJONY' : 'POKAZÓWKA'}</span>
            </button>

            {armingCoverOpen && (
              <div className="absolute top-12 right-0 z-30 w-56 p-3 bg-neutral-950 border-2 border-amber-500 rounded-xl shadow-2xl flex flex-col gap-2">
                <div className="text-[11px] font-bold text-amber-400 text-center uppercase tracking-wider">
                  ⚠️ TRYB POKAZOWY (450 mm/s)
                </div>
                <p className="text-[10px] text-neutral-400 text-center">
                  Wykonuje spektakularne figury osiami X/Y bez grzania dyszy.
                </p>
                <button
                  onClick={() => {
                    klipper.triggerShowOffDemo();
                    setArmingCoverOpen(false);
                  }}
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs uppercase rounded-lg shadow-xl border border-red-300 active:scale-95"
                >
                  🚀 STRZEL POKAZÓWKĘ TERAZ!
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: HUD Left, Flight Controls Center, Aluminum Warp Hebel Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* Left Side: Aircraft HUD Horizon + Flight Instruments (4 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Main Tactical HUD Artificial Horizon */}
          <div className={`flex-1 min-h-[260px] p-4 bg-black/80 rounded-xl border-2 ${currentHud.border} ${currentHud.glow} relative overflow-hidden flex flex-col justify-between`}>
            {/* Top HUD Telemetry */}
            <div className="flex justify-between items-start text-xs z-10">
              <div>
                <div className="text-[10px] text-neutral-500">ALTITUDE (Z)</div>
                <div className={`text-xl font-bold ${currentHud.text}`}>
                  {state.toolhead.z.toFixed(2)} <span className="text-xs">MM</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-neutral-500">G-FORCE PEAK</div>
                <div className="text-lg font-black text-amber-400">
                  {state.imu.peakG.toFixed(2)} G
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-neutral-500">AIRSPEED</div>
                <div className={`text-xl font-bold ${currentHud.text}`}>
                  {Math.round(state.limits.velocity || 300)} <span className="text-xs">MM/S</span>
                </div>
              </div>
            </div>

            {/* Artificial Horizon Graphic Vector */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-80">
              <svg className="w-full h-full" viewBox="-100 -100 200 200">
                {/* Crosshair Center */}
                <circle cx="0" cy="0" r="16" fill="none" stroke={currentHud.line} strokeWidth="1.5" strokeDasharray="4 2" />
                <circle cx="0" cy="0" r="2" fill={currentHud.line} />
                <line x1="-35" y1="0" x2="-18" y2="0" stroke={currentHud.line} strokeWidth="2" />
                <line x1="18" y1="0" x2="35" y2="0" stroke={currentHud.line} strokeWidth="2" />

                {/* Pitch Ladder */}
                <line x1="-20" y1="-25" x2="20" y2="-25" stroke={currentHud.line} strokeWidth="1" />
                <line x1="-15" y1="-50" x2="15" y2="-50" stroke={currentHud.line} strokeWidth="1" strokeDasharray="3 3" />
                <line x1="-20" y1="25" x2="20" y2="25" stroke={currentHud.line} strokeWidth="1" />
                <line x1="-15" y1="50" x2="15" y2="50" stroke={currentHud.line} strokeWidth="1" strokeDasharray="3 3" />

                {/* Heading / Compass ticks */}
                <text x="0" y="-75" fill={currentHud.line} fontSize="8" textAnchor="middle" fontFamily="monospace">
                  X: {state.toolhead.x.toFixed(0)} | Y: {state.toolhead.y.toFixed(0)}
                </text>
              </svg>
            </div>

            {/* Bottom HUD Readings */}
            <div className="flex justify-between items-end text-xs z-10">
              <div className="bg-black/60 p-1.5 rounded border border-neutral-800">
                <span className="text-neutral-500">HOTEND:</span>{' '}
                <span className="text-rose-400 font-bold">{state.extruder.actual.toFixed(1)}°C</span>
              </div>
              <div className="bg-black/60 p-1.5 rounded border border-neutral-800">
                <span className="text-neutral-500">BED:</span>{' '}
                <span className="text-amber-400 font-bold">{state.bed.actual.toFixed(1)}°C</span>
              </div>
              <div className="bg-black/60 p-1.5 rounded border border-neutral-800">
                <span className="text-neutral-500">FLOW:</span>{' '}
                <span className="text-cyan-400 font-bold">{Math.round(state.volumetricFlow || 22)} mm³/s</span>
              </div>
            </div>
          </div>

          {/* Engine Thrust / Fan & Chamber Gauges */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col justify-between">
              <div className="text-[11px] text-neutral-400 flex items-center justify-between">
                <span>AFTERBURNER FAN</span>
                <span className="text-cyan-400 font-bold">{Math.round(state.fan * 100)}%</span>
              </div>
              <div className="w-full bg-black/60 h-3 rounded-full overflow-hidden border border-neutral-700 mt-2">
                <div
                  className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-300"
                  style={{ width: `${state.fan * 100}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col justify-between">
              <div className="text-[11px] text-neutral-400 flex items-center justify-between">
                <span>CABIN / CHAMBER</span>
                <span className="text-amber-400 font-bold">{state.chamber.actual.toFixed(1)}°C</span>
              </div>
              <div className="w-full bg-black/60 h-3 rounded-full overflow-hidden border border-neutral-700 mt-2">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-rose-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (state.chamber.actual / 70) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Center / Right: Direct Flight Stick / Axis Jogs & Aluminum Throttle (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Tactical 3D Mechanical Flight Axes Control Panel */}
          <div className="p-4 bg-gradient-to-b from-neutral-800 to-neutral-900 border-2 border-neutral-700 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between mb-3 border-b border-neutral-700 pb-2">
              <div className="text-xs font-bold text-neutral-300 uppercase tracking-widest flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>FLIGHT JOYSTICK & AXIS DISPLACEMENT</span>
              </div>
              <button
                onClick={() => klipper.sendGcode('G28')}
                className="px-3 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-bold rounded shadow active:scale-95 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>AUTOHOME [G28]</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* X & Y Flight Cross */}
              <div className="sm:col-span-2 flex flex-col items-center justify-center p-3 bg-black/40 border border-neutral-800 rounded-xl">
                <div className="text-[11px] text-neutral-500 font-bold mb-2">VECTOR X/Y PITCH & ROLL</div>
                <div className="grid grid-cols-3 gap-2 w-48">
                  <div />
                  <button
                    onClick={() => klipper.jog('Y', 10, activeJogFeedrate)}
                    className="h-12 bg-gradient-to-b from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 active:from-cyan-700 active:to-cyan-900 border-2 border-neutral-600 rounded-lg shadow-lg font-black text-white text-sm flex items-center justify-center active:scale-95"
                  >
                    +Y
                  </button>
                  <div />

                  <button
                    onClick={() => klipper.jog('X', -10, activeJogFeedrate)}
                    className="h-12 bg-gradient-to-b from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 active:from-cyan-700 active:to-cyan-900 border-2 border-neutral-600 rounded-lg shadow-lg font-black text-white text-sm flex items-center justify-center active:scale-95"
                  >
                    -X
                  </button>
                  <button
                    onClick={() => klipper.sendGcode('G28 X Y')}
                    className="h-12 bg-neutral-900 border border-neutral-700 rounded-lg text-neutral-400 hover:text-white text-xs font-bold flex items-center justify-center active:scale-95"
                  >
                    XY 0
                  </button>
                  <button
                    onClick={() => klipper.jog('X', 10, activeJogFeedrate)}
                    className="h-12 bg-gradient-to-b from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 active:from-cyan-700 active:to-cyan-900 border-2 border-neutral-600 rounded-lg shadow-lg font-black text-white text-sm flex items-center justify-center active:scale-95"
                  >
                    +X
                  </button>

                  <div />
                  <button
                    onClick={() => klipper.jog('Y', -10, activeJogFeedrate)}
                    className="h-12 bg-gradient-to-b from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 active:from-cyan-700 active:to-cyan-900 border-2 border-neutral-600 rounded-lg shadow-lg font-black text-white text-sm flex items-center justify-center active:scale-95"
                  >
                    -Y
                  </button>
                  <div />
                </div>
              </div>

              {/* Altitude Z & Extruder */}
              <div className="flex flex-col gap-2 p-3 bg-black/40 border border-neutral-800 rounded-xl justify-between">
                <div className="text-[11px] text-neutral-500 font-bold text-center">ALTITUDE (Z) & FEED</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => klipper.jog('Z', 5, 1200)}
                    className="flex-1 py-3 bg-gradient-to-b from-neutral-700 to-neutral-800 border-2 border-neutral-600 rounded-lg font-bold text-white text-xs active:scale-95"
                  >
                    ▲ +Z
                  </button>
                  <button
                    onClick={() => klipper.jog('Z', -5, 1200)}
                    className="flex-1 py-3 bg-gradient-to-b from-neutral-700 to-neutral-800 border-2 border-neutral-600 rounded-lg font-bold text-white text-xs active:scale-95"
                  >
                    ▼ -Z
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => klipper.jog('E', 10, 300)}
                    className="flex-1 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded-lg font-bold text-cyan-400 text-xs active:scale-95"
                  >
                    EXTRUDE
                  </button>
                  <button
                    onClick={() => klipper.jog('E', -10, 300)}
                    className="flex-1 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded-lg font-bold text-amber-400 text-xs active:scale-95"
                  >
                    RETRACT
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* THE ALUMINUM WARP THROTTLE HEBEL (Przepustnica Prędkości Druku) */}
          <div className="p-4 bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border-2 border-neutral-700 rounded-xl shadow-2xl relative overflow-hidden flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className={`w-5 h-5 ${warpSpeed > 200 ? 'text-red-500 animate-bounce' : 'text-amber-400'}`} />
                <span className="text-xs font-black uppercase tracking-widest text-white">
                  ALUMINUM WARP THROTTLE // HEBEL PRĘDKOŚCI
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-neutral-500">POZIOM:</span>
                <span className={`text-base font-black px-2.5 py-0.5 rounded border ${
                  warpSpeed >= 300
                    ? 'bg-red-950 text-red-300 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse'
                    : warpSpeed >= 150
                    ? 'bg-amber-950 text-amber-300 border-amber-500'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-500'
                }`}>
                  {warpSpeed}% {warpSpeed >= 400 ? '⚡ NADŚWIETLNA' : warpSpeed >= 200 ? '🔥 TURBO' : warpSpeed <= 50 ? '🐢 ŻÓŁW' : 'STANDARD'}
                </span>
              </div>
            </div>

            {/* Aluminum Brushed Track with Drag Handle */}
            <div
              ref={throttleRef}
              onPointerDown={handlePointerDownThrottle}
              onPointerMove={(e) => {
                if (isDraggingThrottle) updateThrottleFromPointer(e);
              }}
              onPointerUp={() => setIsDraggingThrottle(false)}
              className="relative h-14 bg-gradient-to-r from-neutral-950 via-neutral-900 to-neutral-950 rounded-xl border-2 border-neutral-600 p-1 flex items-center cursor-ew-resize shadow-inner overflow-hidden"
            >
              {/* Notches / Speed Scale lines */}
              <div className="absolute inset-0 flex justify-between items-center px-4 pointer-events-none opacity-40">
                {[10, 50, 100, 150, 200, 300, 400, 500].map((mk) => (
                  <div key={mk} className="flex flex-col items-center">
                    <div className="w-0.5 h-4 bg-neutral-400" />
                    <span className="text-[9px] font-bold text-neutral-400 mt-1">{mk}%</span>
                  </div>
                ))}
              </div>

              {/* Nitro flame bar when over 150% */}
              <div
                className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-cyan-600/40 via-amber-600/50 to-red-600/60 pointer-events-none transition-all duration-75"
                style={{ width: `${Math.max(0, Math.min(100, ((warpSpeed - 10) / 490) * 100))}%` }}
              />

              {/* 3D Brushed Billet Aluminum Lever Grip */}
              <div
                className="absolute top-1 bottom-1 w-14 bg-gradient-to-b from-neutral-200 via-neutral-400 to-neutral-600 rounded-lg border-2 border-white shadow-[0_4px_12px_rgba(0,0,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.8)] flex flex-col items-center justify-center z-10 transition-transform active:scale-105"
                style={{
                  left: `calc(${Math.max(0, Math.min(100, ((warpSpeed - 10) / 490) * 100))}% - 28px)`
                }}
              >
                <div className="w-8 h-1 bg-neutral-700 rounded mb-1" />
                <div className="w-8 h-1 bg-neutral-700 rounded mb-1" />
                <div className="w-8 h-1 bg-neutral-700 rounded" />
              </div>
            </div>

            {/* Quick Throttle Presets */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: '🐢 25% (Precyzja)', val: 25 },
                { label: '⚙️ 100% (Norma)', val: 100 },
                { label: '🚀 200% (Szybki)', val: 200 },
                { label: '⚡ 350% (Turbo)', val: 350 },
                { label: '💥 500% (WARP)', val: 500 }
              ].map((p) => (
                <button
                  key={p.val}
                  onClick={() => handleThrottleChange(p.val)}
                  className={`py-1.5 px-1 text-[10px] font-black uppercase rounded border transition-all active:scale-95 ${
                    warpSpeed === p.val
                      ? 'bg-white text-black border-white shadow-lg'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
