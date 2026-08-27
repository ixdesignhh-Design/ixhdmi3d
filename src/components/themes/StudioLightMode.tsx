/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Studio Light Mode Theme (Jasny Tryb Warsztatowy)
 * Clean daylight high-contrast UI engineered for brightly lit workshops and labs.
 */

import React, { useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { 
  Flame, 
  Wind, 
  Play, 
  Pause, 
  Square, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Home, 
  Sun,
  Gauge,
  Sliders,
  Layers,
  Sparkles,
  RefreshCw,
  Zap,
  CheckCircle2
} from 'lucide-react';

interface Props {
  state: PrinterState;
}

export function StudioLightMode({ state }: Props) {
  const [jogStep, setJogStep] = useState<number>(10);
  const [targetE, setTargetE] = useState<number>(Math.round(state.extruder?.target ?? 0));
  const [targetB, setTargetB] = useState<number>(Math.round(state.bed?.target ?? 0));

  const actualExtruder = Math.round(state.extruder?.actual ?? 0);
  const actualBed = Math.round(state.bed?.actual ?? 0);
  const progressPercent = Math.round((state.printStats?.progress ?? 0) * 100);
  const printState = state.printStats?.state || 'standby';

  const handleJog = (axis: 'X' | 'Y' | 'Z' | 'E', dir: number) => {
    soundSynth.playStepperStep();
    klipper.jog(axis, dir * jogStep, 4000);
  };

  const handleHome = (axis?: 'X' | 'Y' | 'Z') => {
    soundSynth.playRelayClick(true);
    if (axis) klipper.sendGcode(`G28 ${axis}`);
    else klipper.sendGcode('G28');
  };

  const setPreset = (name: 'PLA' | 'PETG' | 'ABS' | 'OFF') => {
    soundSynth.playRelayClick(true);
    if (name === 'PLA') {
      setTargetE(210);
      setTargetB(60);
      klipper.setExtruderTemp(210);
      klipper.setBedTemp(60);
    } else if (name === 'PETG') {
      setTargetE(240);
      setTargetB(80);
      klipper.setExtruderTemp(240);
      klipper.setBedTemp(80);
    } else if (name === 'ABS') {
      setTargetE(255);
      setTargetB(105);
      klipper.setExtruderTemp(255);
      klipper.setBedTemp(105);
    } else {
      setTargetE(0);
      setTargetB(0);
      klipper.setExtruderTemp(0);
      klipper.setBedTemp(0);
    }
  };

  return (
    <div className="w-full h-full bg-[#f4f6f9] text-slate-800 p-3 sm:p-4 overflow-y-auto flex flex-col gap-3 font-sans select-none">
      {/* Light Header Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-slate-900 tracking-tight">STUDIO LIGHT WORKSHOP</h1>
            <p className="text-xs text-slate-500 font-medium">Czysty tryb dzienny o wysokim kontraście</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
            <span className={`w-2.5 h-2.5 rounded-full ${printState === 'printing' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="text-slate-700 capitalize">{printState === 'printing' ? 'W trakcie druku' : 'Gotowa (Standby)'}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-sm shadow-blue-600/20">
            {progressPercent}% UKOŃCZONO
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* Left Column (4 cols): Motion & Jog */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-blue-600" /> KONTROLA OSI
              </span>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                {[1, 10, 50].map((step) => (
                  <button
                    key={step}
                    onClick={() => { soundSynth.playDeepClick(); setJogStep(step); }}
                    className={`px-2 py-0.5 text-xs font-bold rounded-lg transition ${
                      jogStep === step ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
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
                className="h-12 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex flex-col items-center justify-center shadow-sm"
              >
                <ArrowUp className="w-5 h-5 text-blue-600" />
                <span className="text-[10px]">Y+</span>
              </button>
              <div />

              <button
                onClick={() => handleJog('X', -1)}
                className="h-12 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex flex-col items-center justify-center shadow-sm"
              >
                <ArrowLeft className="w-5 h-5 text-blue-600" />
                <span className="text-[10px]">X-</span>
              </button>

              <button
                onClick={() => handleHome()}
                className="h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl shadow-md shadow-blue-600/30 transition flex flex-col items-center justify-center"
              >
                <Home className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">HOME</span>
              </button>

              <button
                onClick={() => handleJog('X', 1)}
                className="h-12 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex flex-col items-center justify-center shadow-sm"
              >
                <ArrowRight className="w-5 h-5 text-blue-600" />
                <span className="text-[10px]">X+</span>
              </button>

              <div />
              <button
                onClick={() => handleJog('Y', -1)}
                className="h-12 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex flex-col items-center justify-center shadow-sm"
              >
                <ArrowDown className="w-5 h-5 text-blue-600" />
                <span className="text-[10px]">Y-</span>
              </button>
              <div />
            </div>

            {/* Z Controls */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleJog('Z', 1)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center gap-1.5"
              >
                <ArrowUp className="w-4 h-4 text-emerald-600" />
                <span>OŚ Z +</span>
              </button>
              <button
                onClick={() => handleJog('Z', -1)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-blue-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center gap-1.5"
              >
                <ArrowDown className="w-4 h-4 text-emerald-600" />
                <span>OŚ Z -</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Column (5 cols): Temperatures & Live Telemetry */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-rose-600" /> GRZAŁKI & TEMPERATURY
              </span>
              <span className="text-xs text-slate-400 font-medium">Status aktywny</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Extruder Card */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex justify-between text-xs text-slate-500 font-medium mb-1">
                  <span>DYSZA (HOTEND)</span>
                  <span className="text-rose-600 font-bold">Cel: {targetE}°C</span>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  {actualExtruder}°C
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-rose-500 h-full transition-all"
                    style={{ width: `${Math.min(100, (actualExtruder / 300) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Bed Card */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex justify-between text-xs text-slate-500 font-medium mb-1">
                  <span>STÓŁ (BED)</span>
                  <span className="text-amber-600 font-bold">Cel: {targetB}°C</span>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  {actualBed}°C
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-amber-500 h-full transition-all"
                    style={{ width: `${Math.min(100, (actualBed / 120) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Filament Presets */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {[
                { label: 'PLA', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
                { label: 'PETG', color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
                { label: 'ABS', color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
                { label: 'OFF', color: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200' }
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => setPreset(p.label as any)}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${p.color}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Print Actions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
              STEROWANIE WYDRUKIEM
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  if (printState === 'paused') klipper.resumePrint();
                  else klipper.sendGcode('RESUME');
                }}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/30"
              >
                <Play className="w-4 h-4" />
                <span>Wznów</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  klipper.pausePrint();
                }}
                className="py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-amber-500/30"
              >
                <Pause className="w-4 h-4" />
                <span>Pauza</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playAlarm();
                  klipper.cancelPrint();
                }}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-rose-600/30"
              >
                <Square className="w-4 h-4" />
                <span>Anuluj</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (3 cols): Coordinates & Details */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              POZYCJE OSI (WSPÓŁRZĘDNE)
            </div>

            <div className="space-y-2 font-mono">
              {[
                { ax: 'X', val: (state.toolhead?.x ?? 0).toFixed(2), unit: 'mm' },
                { ax: 'Y', val: (state.toolhead?.y ?? 0).toFixed(2), unit: 'mm' },
                { ax: 'Z', val: (state.toolhead?.z ?? 0).toFixed(2), unit: 'mm' },
                { ax: 'E', val: (state.toolhead?.e ?? 0).toFixed(2), unit: 'mm' }
              ].map((c) => (
                <div key={c.ax} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-500 text-xs">{c.ax}:</span>
                  <span className="font-bold text-slate-900 text-sm">{c.val} {c.unit}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="text-[11px] text-slate-500 mb-1 flex justify-between font-semibold">
                <span>Prędkość ruchu:</span>
                <span className="text-slate-800">{(state.limits?.velocity ?? 150).toFixed(0)} mm/s</span>
              </div>
              <div className="text-[11px] text-slate-500 flex justify-between font-semibold">
                <span>Współczynnik prędkości:</span>
                <span className="text-blue-600 font-bold">{Math.round((state.gcodeMove?.speed_factor ?? 1) * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
