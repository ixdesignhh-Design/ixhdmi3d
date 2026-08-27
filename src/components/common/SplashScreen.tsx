/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * High-Tech Boot Splash Screen for IX Design Studio & Klipper HMI
 */

import React, { useState, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { Flame, Sparkles, Cpu, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface Props {
  onComplete: () => void;
}

export const SplashScreen: React.FC<Props> = ({ onComplete }) => {
  const [progress, setProgress] = useState<number>(0);
  const [stepText, setStepText] = useState<string>('INICJALIZACJA SYSTEMU HMI...');

  const bootSteps = [
    { p: 15, text: 'ŁADOWANIE JĄDRA LINUX KIOSK DEBIAN...' },
    { p: 35, text: 'SYNCHRONIZACJA MOONRAKER WEBSOCKET (PORT 7125)...' },
    { p: 55, text: 'TEST MAGISTRALI CAN-BUS & AKCELEROMETRU ADXL345...' },
    { p: 75, text: 'INICJALIZACJA WYŚWIETLACZA GC9A01 SPI & ENKODERA...' },
    { p: 90, text: 'ŁADOWANIE PROFILI DRUKAREK: VORON 2.4 & ENDER 3 PRO...' },
    { p: 100, text: 'IX DESIGN STUDIO GOTOWE DO PRACY!' }
  ];

  useEffect(() => {
    soundSynth.playStartupChime();

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < bootSteps.length) {
        setProgress(bootSteps[stepIdx].p);
        setStepText(bootSteps[stepIdx].text);
        stepIdx++;
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 400);
      }
    }, 320);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#05070a] flex flex-col items-center justify-center p-6 text-white font-mono select-none overflow-hidden">
      {/* Background Animated Grid Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.15),transparent_70%)] pointer-events-none" />

      {/* Center Branding Box */}
      <div className="relative z-10 w-full max-w-md p-8 bg-neutral-900/90 border-2 border-neutral-700 rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.9),0_0_30px_rgba(6,182,212,0.2)] flex flex-col items-center text-center gap-5">
        {/* Animated Emblem */}
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-0.5 shadow-[0_0_30px_rgba(6,182,212,0.5)] flex items-center justify-center">
          <div className="w-full h-full bg-neutral-950 rounded-2xl flex items-center justify-center">
            <Cpu className="w-10 h-10 text-cyan-400 animate-pulse" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-2 border-black flex items-center justify-center text-black font-black text-[10px]">
            IX
          </div>
        </div>

        {/* Studio Branding */}
        <div>
          <h1 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-blue-400">
            IX DESIGN STUDIO
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-400 font-bold mt-1">
            ADVANCED INDUSTRIAL HMI FOR KLIPPER
          </p>
        </div>

        {/* Progress Bar with Aluminum Bezel */}
        <div className="w-full flex flex-col gap-2">
          <div className="w-full h-3.5 bg-black/80 rounded-full border-2 border-neutral-700 p-0.5 overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-neutral-400 font-bold">
            <span className="truncate pr-2">{stepText}</span>
            <span className="text-cyan-400 font-mono">{progress}%</span>
          </div>
        </div>

        {/* Quick Skip button */}
        <button
          onClick={onComplete}
          className="text-[10px] text-neutral-500 hover:text-cyan-400 underline underline-offset-4 tracking-wider mt-2 transition"
        >
          [POMIŃ EKRAN ŁADOWANIA]
        </button>
      </div>

      <div className="absolute bottom-6 text-[10px] text-neutral-600 font-mono tracking-widest">
        SYSTEM READY // DEBIAN LINUX KIOSK // MOONRAKER 0.8.0
      </div>
    </div>
  );
};
