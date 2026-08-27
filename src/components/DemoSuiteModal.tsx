/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Master Demo Suite Launcher & Real-time Showcase Controller
 * Allows starting 4 high-fidelity demonstration routines for 3D printer and CNC motions.
 */

import React from 'react';
import { klipper } from '../services/klipperMoonraker';
import { soundSynth } from '../audio/synth';
import { PrinterState } from '../types';
import { 
  Rocket, 
  RotateCcw, 
  Activity, 
  Flame, 
  Layers, 
  X, 
  Play, 
  Square, 
  Gauge, 
  Zap, 
  CheckCircle2 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  state: PrinterState;
}

export function DemoSuiteModal({ isOpen, onClose, state }: Props) {
  if (!isOpen) return null;

  const isDemoRunning = Boolean(state.isDemoRunning);
  const demoProgress = state.demoProgress ?? 0;
  const currentType = state.demoType ?? 'infinite_acrobatics';
  const patternName = state.demoPatternName || 'KWADRATY, KOŁA, TRÓJKĄTY, SPIRALE';
  const elapsedSec = state.demoElapsedSeconds ?? 0;
  const formattedTime = `${Math.floor(elapsedSec / 60).toString().padStart(2, '0')}:${(elapsedSec % 60).toString().padStart(2, '0')}`;

  const DEMO_MODES = [
    {
      id: 'infinite_acrobatics' as const,
      title: '🚀 POKAZÓWKA AKROBATYCZNA NON-STOP',
      subtitle: 'Kwadraty, koła, trójkąty, spirale, Z-Hop, przemiatanie lewo-prawo, szybko i wolno do odwołania!',
      icon: <Rocket className="w-6 h-6 text-amber-400" />,
      color: 'border-amber-400/80 bg-amber-950/20 text-amber-200',
      badge: 'TRYB CIĄGŁY NON-STOP',
      specs: 'Kwadraty | Koła | Trójkąty | 80-480 mm/s | 20k Accel'
    },
    {
      id: 'vortex_dance' as const,
      title: '🌀 TANIEC SPIRALNY & VORTEX INFILL',
      subtitle: 'Płynna interpolacja łukowa G2/G3, spirale Archimedesa i wir głowicy',
      icon: <Activity className="w-6 h-6 text-cyan-400" />,
      color: 'border-cyan-400/80 bg-cyan-950/20 text-cyan-200',
      badge: 'PRECYZJA G2/G3',
      specs: 'V=380 mm/s | Łuki XY | G=3.2g'
    },
    {
      id: 'mesh_scan' as const,
      title: '📐 SKANOWANIE SIATKI STOŁU (PROBE 5x5)',
      subtitle: 'Wielopunktowe próbkowanie tensometryczne siatki 25 punktów stołu',
      icon: <Layers className="w-6 h-6 text-emerald-400" />,
      color: 'border-emerald-400/80 bg-emerald-950/20 text-emerald-200',
      badge: 'KALIBRACJA Z',
      specs: '25 Punktów | Auto-Offset'
    },
    {
      id: 'thermal_stress' as const,
      title: '🌡️ STRES TERMICZNY & DYM / WENTYLACJA',
      subtitle: 'Test grzałek PID, Nevermore cyrkulacji i turbin chłodzenia 100%',
      icon: <Flame className="w-6 h-6 text-rose-400" />,
      color: 'border-rose-400/80 bg-rose-950/20 text-rose-200',
      badge: 'TEST PID',
      specs: '245°C Dysza | 75°C Stół | Fan 100%'
    }
  ];

  const handleStartDemo = (modeId: 'speed_450' | 'vortex_dance' | 'thermal_stress' | 'mesh_scan' | 'infinite_acrobatics') => {
    soundSynth.playRelayClick(true);
    klipper.triggerShowOffDemo(modeId);
  };

  const handleStop = () => {
    soundSynth.playAlarm();
    klipper.stopShowOffDemo();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none">
      <div className="w-full max-w-2xl bg-[#141820] border-2 border-[#475569] rounded-2xl shadow-2xl overflow-hidden flex flex-col font-mono text-neutral-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#1e2532] via-[#283244] to-[#1e2532] border-b-2 border-[#3d4b61] p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 border border-amber-400/50 rounded-xl text-amber-400 shadow-inner">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black tracking-wider text-white uppercase flex items-center gap-2">
                <span>CENTRUM POKAZOWE KLIPPER</span>
                <span className="text-[10px] bg-amber-500 text-black font-black px-2 py-0.5 rounded-full">
                  NON-STOP DEMO
                </span>
              </h2>
              <p className="text-[11px] text-neutral-400">
                Uruchamia ciągłe akrobacje: kwadraty, koła, trójkąty, spirale, Z-hop i zmienne tempo do odwołania.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-neutral-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Active Status Banner (if demo currently running) */}
        {isDemoRunning && (
          <div className="bg-gradient-to-r from-red-950 via-amber-950 to-neutral-900 border-b-2 border-red-500/60 p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                <span className="font-black text-amber-300 uppercase">
                  TRWA POKAZÓWKA ({formattedTime}) — {patternName}
                </span>
              </div>
              <button
                onClick={handleStop}
                className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-black rounded-lg border border-red-300 text-xs flex items-center gap-1.5 shadow-md active:scale-95"
              >
                <Square className="w-3.5 h-3.5" />
                <span>ZATRZYMAJ POKAZ</span>
              </button>
            </div>

            {/* Live Progress Bar (Looping) */}
            <div className="w-full bg-black/60 h-3 rounded-full overflow-hidden border border-red-500/40 p-0.5">
              <div
                className="bg-gradient-to-r from-amber-500 via-yellow-400 to-red-500 h-full rounded-full transition-all duration-150 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                style={{ width: `${demoProgress}%` }}
              />
            </div>

            {/* Telemetry Snap */}
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] bg-black/40 p-1.5 rounded-lg border border-neutral-700/60">
              <div>
                <span className="text-neutral-400">PRĘDKOŚĆ: </span>
                <span className="text-cyan-300 font-bold font-mono">{(state.limits?.velocity ?? 150).toFixed(0)} mm/s</span>
              </div>
              <div>
                <span className="text-neutral-400">POZYCJA X/Y/Z: </span>
                <span className="text-emerald-300 font-bold font-mono">{state.toolhead.x.toFixed(0)}, {state.toolhead.y.toFixed(0)}, {state.toolhead.z.toFixed(0)}</span>
              </div>
              <div>
                <span className="text-neutral-400">PRZECIĄŻENIE: </span>
                <span className="text-amber-300 font-bold font-mono">{(state.imu?.peakG ?? 1).toFixed(1)} G</span>
              </div>
              <div>
                <span className="text-neutral-400">FAZA RUCHU: </span>
                <span className="text-rose-300 font-bold font-mono uppercase">{state.demoSpeedPhase || 'AKTYWNY'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Demo Routine Cards Grid */}
        <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto">
          {DEMO_MODES.map((mode) => {
            const isThisRunning = isDemoRunning && currentType === mode.id;

            return (
              <div
                key={mode.id}
                className={`border-2 rounded-xl p-3 flex flex-col justify-between transition-all ${
                  isThisRunning
                    ? 'border-amber-400 bg-amber-950/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'border-[#333d4e] bg-[#1a202c] hover:border-[#4d5c75]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 rounded-lg bg-black/40 border border-neutral-700">
                      {mode.icon}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                      {mode.badge}
                    </span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-black text-white tracking-wide mb-1">
                    {mode.title}
                  </h3>
                  <p className="text-[11px] text-neutral-400 leading-relaxed mb-2">
                    {mode.subtitle}
                  </p>
                </div>

                <div>
                  <div className="text-[10px] text-neutral-500 font-mono mb-2.5 pb-2 border-b border-neutral-800">
                    PARAMETRY: <span className="text-neutral-300">{mode.specs}</span>
                  </div>

                  <button
                    onClick={() => {
                      if (isThisRunning) {
                        handleStop();
                      } else {
                        handleStartDemo(mode.id);
                      }
                    }}
                    className={`w-full py-2 px-3 rounded-lg font-black text-xs uppercase flex items-center justify-center gap-1.5 transition-all shadow-md active:translate-y-0.5 ${
                      isThisRunning
                        ? 'bg-red-600 hover:bg-red-500 text-white border border-red-300'
                        : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black border border-amber-300'
                    }`}
                  >
                    {isThisRunning ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>ZATRZYMAJ DEMO</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>ODPAL POKAZÓWKĘ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="bg-[#10141c] border-t border-neutral-800 p-3 flex items-center justify-between text-xs text-neutral-400">
          <span>* Pokazówka operuje w trybie symulacji lub na połączonej maszynie Moonraker.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#252e3d] hover:bg-[#323d50] text-white font-bold rounded-lg border border-neutral-700 transition"
          >
            Zamknij
          </button>
        </div>

      </div>
    </div>
  );
}
