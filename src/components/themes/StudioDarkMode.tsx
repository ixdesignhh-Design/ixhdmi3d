/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Studio Dark Mode Theme (Ciemny Tryb Nocny / OLED Stealth)
 * High-contrast dark theme with glowing neon indicators and clean telemetry cards.
 */

import React, { useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { 
  Flame, 
  Moon, 
  Play, 
  Pause, 
  Square, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Home, 
  Gauge, 
  Sliders, 
  Zap, 
  Cpu, 
  Activity,
  Layers
} from 'lucide-react';

interface Props {
  state: PrinterState;
}

export function StudioDarkMode({ state }: Props) {
  const [jogStep, setJogStep] = useState<number>(10);
  const actualExtruder = Math.round(state.extruder?.actual ?? 0);
  const targetExtruder = Math.round(state.extruder?.target ?? 0);
  const actualBed = Math.round(state.bed?.actual ?? 0);
  const targetBed = Math.round(state.bed?.target ?? 0);
  const progressPercent = Math.round((state.printStats?.progress ?? 0) * 100);
  const printState = state.printStats?.state || 'standby';

  const handleJog = (axis: 'X' | 'Y' | 'Z' | 'E', dir: number) => {
    soundSynth.playStepperStep();
    klipper.jog(axis, dir * jogStep, 4500);
  };

  const handleHome = (axis?: 'X' | 'Y' | 'Z') => {
    soundSynth.playRelayClick(true);
    if (axis) klipper.sendGcode(`G28 ${axis}`);
    else klipper.sendGcode('G28');
  };

  const handleTempPreset = (name: 'PLA' | 'PETG' | 'ABS' | 'OFF') => {
    soundSynth.playRelayClick(true);
    if (name === 'PLA') {
      klipper.setExtruderTemp(210);
      klipper.setBedTemp(60);
    } else if (name === 'PETG') {
      klipper.setExtruderTemp(240);
      klipper.setBedTemp(80);
    } else if (name === 'ABS') {
      klipper.setExtruderTemp(255);
      klipper.setBedTemp(105);
    } else {
      klipper.setExtruderTemp(0);
      klipper.setBedTemp(0);
    }
  };

  return (
    <div className="w-full h-full bg-[#05070a] text-neutral-200 p-3 sm:p-4 overflow-y-auto flex flex-col gap-3 font-mono select-none">
      {/* Dark Header Banner */}
      <div className="bg-[#0b0e14] border border-neutral-800 rounded-2xl p-3.5 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-950/60 text-cyan-400 rounded-xl border border-cyan-800/50">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white tracking-wider">STUDIO DARK (OLED)</h1>
            <p className="text-xs text-neutral-400">Głęboki tryb ciemny z neonową telemetrią</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold">
            <span className={`w-2.5 h-2.5 rounded-full ${printState === 'printing' ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse' : 'bg-neutral-600'}`} />
            <span className={printState === 'printing' ? 'text-cyan-300' : 'text-neutral-500'}>
              {printState.toUpperCase()}
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-cyan-600/30 border border-cyan-500 text-cyan-300 text-xs font-black shadow-[0_0_12px_rgba(6,182,212,0.3)]">
            {progressPercent}% POSTĘP
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* Left Column (4 cols): Motion & Jog */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="bg-[#0b0e14] border border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col justify-between flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80">
              <span className="font-bold text-xs text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4" /> KONTROLA RUCHU
              </span>
              <div className="flex gap-1 bg-black/60 p-1 rounded-xl border border-neutral-800">
                {[1, 10, 50].map((step) => (
                  <button
                    key={step}
                    onClick={() => { soundSynth.playDeepClick(); setJogStep(step); }}
                    className={`px-2 py-0.5 text-xs font-bold rounded-lg transition ${
                      jogStep === step
                        ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/40 font-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {step}mm
                  </button>
                ))}
              </div>
            </div>

            {/* D-Pad */}
            <div className="grid grid-cols-3 gap-2 my-4 max-w-xs mx-auto w-full">
              <div />
              <button
                onClick={() => handleJog('Y', 1)}
                className="h-12 bg-neutral-900 hover:bg-neutral-800 active:bg-cyan-950 text-white font-bold rounded-xl border border-neutral-700 transition flex flex-col items-center justify-center shadow-lg"
              >
                <ArrowUp className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] text-neutral-400">Y+</span>
              </button>
              <div />

              <button
                onClick={() => handleJog('X', -1)}
                className="h-12 bg-neutral-900 hover:bg-neutral-800 active:bg-cyan-950 text-white font-bold rounded-xl border border-neutral-700 transition flex flex-col items-center justify-center shadow-lg"
              >
                <ArrowLeft className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] text-neutral-400">X-</span>
              </button>

              <button
                onClick={() => handleHome()}
                className="h-12 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-black font-black rounded-xl shadow-lg shadow-cyan-600/40 transition flex flex-col items-center justify-center"
              >
                <Home className="w-5 h-5" />
                <span className="text-[9px] font-black uppercase">HOME</span>
              </button>

              <button
                onClick={() => handleJog('X', 1)}
                className="h-12 bg-neutral-900 hover:bg-neutral-800 active:bg-cyan-950 text-white font-bold rounded-xl border border-neutral-700 transition flex flex-col items-center justify-center shadow-lg"
              >
                <ArrowRight className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] text-neutral-400">X+</span>
              </button>

              <div />
              <button
                onClick={() => handleJog('Y', -1)}
                className="h-12 bg-neutral-900 hover:bg-neutral-800 active:bg-cyan-950 text-white font-bold rounded-xl border border-neutral-700 transition flex flex-col items-center justify-center shadow-lg"
              >
                <ArrowDown className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] text-neutral-400">Y-</span>
              </button>
              <div />
            </div>

            {/* Z Controls */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-neutral-800">
              <button
                onClick={() => handleJog('Z', 1)}
                className="py-2.5 bg-neutral-900 hover:bg-neutral-800 active:bg-emerald-950 text-white font-bold text-xs rounded-xl border border-neutral-700 transition flex items-center justify-center gap-1.5"
              >
                <ArrowUp className="w-4 h-4 text-emerald-400" />
                <span>OŚ Z +</span>
              </button>
              <button
                onClick={() => handleJog('Z', -1)}
                className="py-2.5 bg-neutral-900 hover:bg-neutral-800 active:bg-emerald-950 text-white font-bold text-xs rounded-xl border border-neutral-700 transition flex items-center justify-center gap-1.5"
              >
                <ArrowDown className="w-4 h-4 text-emerald-400" />
                <span>OŚ Z -</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Column (5 cols): Temperatures & Live Gauges */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-[#0b0e14] border border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="font-bold text-xs text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4" /> KONTROLA TEMPERATURY
              </span>
              <span className="text-xs text-neutral-500">Live Status</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Extruder Gauge */}
              <div className="p-3 rounded-xl bg-black/60 border border-rose-900/60 shadow-inner">
                <div className="flex justify-between text-xs text-neutral-400 mb-1">
                  <span>DYSZA T0</span>
                  <span className="text-rose-400 font-bold">Cel: {targetExtruder}°C</span>
                </div>
                <div className="text-3xl font-black text-rose-400 font-mono tracking-wider">
                  {actualExtruder}°C
                </div>
                <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden mt-2 border border-neutral-800">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-rose-600 h-full transition-all"
                    style={{ width: `${Math.min(100, (actualExtruder / 300) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Bed Gauge */}
              <div className="p-3 rounded-xl bg-black/60 border border-amber-900/60 shadow-inner">
                <div className="flex justify-between text-xs text-neutral-400 mb-1">
                  <span>STÓŁ B0</span>
                  <span className="text-amber-400 font-bold">Cel: {targetBed}°C</span>
                </div>
                <div className="text-3xl font-black text-amber-400 font-mono tracking-wider">
                  {actualBed}°C
                </div>
                <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden mt-2 border border-neutral-800">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-amber-600 h-full transition-all"
                    style={{ width: `${Math.min(100, (actualBed / 120) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {[
                { label: 'PLA', color: 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900' },
                { label: 'PETG', color: 'bg-cyan-950 text-cyan-300 border-cyan-800 hover:bg-cyan-900' },
                { label: 'ABS', color: 'bg-orange-950 text-orange-300 border-orange-800 hover:bg-orange-900' },
                { label: 'OFF', color: 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800' }
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => handleTempPreset(p.label as any)}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${p.color}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Print Actions */}
          <div className="bg-[#0b0e14] border border-neutral-800 rounded-2xl p-4 shadow-xl">
            <div className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2.5">
              STEROWANIE DRUKIEM
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  if (printState === 'paused') klipper.resumePrint();
                  else klipper.sendGcode('RESUME');
                }}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30"
              >
                <Play className="w-4 h-4" />
                <span>WZNÓW</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  klipper.pausePrint();
                }}
                className="py-2.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-600/30"
              >
                <Pause className="w-4 h-4" />
                <span>PAUZA</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playAlarm();
                  klipper.cancelPrint();
                }}
                className="py-2.5 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/30"
              >
                <Square className="w-4 h-4" />
                <span>KASUJ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (3 cols): Coordinates & DRO */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div className="bg-[#0b0e14] border border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
            <div className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-cyan-400" /> WSPÓŁRZĘDNE OSI
            </div>

            <div className="space-y-2">
              {[
                { ax: 'X', val: (state.toolhead?.x ?? 0).toFixed(2), col: 'text-cyan-400' },
                { ax: 'Y', val: (state.toolhead?.y ?? 0).toFixed(2), col: 'text-emerald-400' },
                { ax: 'Z', val: (state.toolhead?.z ?? 0).toFixed(2), col: 'text-amber-400' },
                { ax: 'E', val: (state.toolhead?.e ?? 0).toFixed(2), col: 'text-rose-400' }
              ].map((c) => (
                <div key={c.ax} className="flex items-center justify-between p-2 rounded-xl bg-black/60 border border-neutral-800">
                  <span className="font-bold text-neutral-500 text-xs">{c.ax}:</span>
                  <span className={`font-bold text-sm font-mono ${c.col}`}>{c.val} mm</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-neutral-800 text-xs">
              <div className="text-neutral-400 mb-1 flex justify-between">
                <span>Prędkość osi:</span>
                <span className="text-white font-bold">{(state.limits?.velocity ?? 150).toFixed(0)} mm/s</span>
              </div>
              <div className="text-neutral-400 flex justify-between">
                <span>Mnożnik posuwu:</span>
                <span className="text-cyan-400 font-bold">{Math.round((state.gcodeMove?.speed_factor ?? 1) * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
