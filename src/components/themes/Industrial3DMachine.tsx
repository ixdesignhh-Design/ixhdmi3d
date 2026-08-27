/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Industrial 3D Machine Console Theme (Siemens Sinumerik / Fanuc / Heidenhain Style)
 * Featuring authentic 3D convex extruded tactile buttons, industrial color scheme (RAL 7035/7016/1021),
 * physical membrane switches, heavy rotary overrides, digital DRO displays, live demo showcase & mushroom E-Stop.
 */

import React, { useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { 
  Play, 
  Pause, 
  Square, 
  Flame, 
  Wind, 
  Zap, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Home, 
  AlertTriangle,
  Lightbulb,
  Fan,
  Gauge,
  Layers,
  Clock,
  Activity,
  Maximize2,
  Rocket,
  RotateCcw,
  CheckCircle2,
  StopCircle,
  Cpu,
  Compass
} from 'lucide-react';

interface Props {
  state: PrinterState;
}

export function Industrial3DMachine({ state }: Props) {
  const [jogStep, setJogStep] = useState<number>(10);
  const [feedOverride, setFeedOverride] = useState<number>(100);
  const [flowOverride, setFlowOverride] = useState<number>(100);
  const [lightOn, setLightOn] = useState<boolean>(true);
  const [filterOn, setFilterOn] = useState<boolean>(false);
  const [droMode, setDroMode] = useState<'ABS' | 'REL'>('ABS');

  const actualExtruder = Math.round(state.extruder?.actual ?? 0);
  const targetExtruder = Math.round(state.extruder?.target ?? 0);
  const actualBed = Math.round(state.bed?.actual ?? 0);
  const targetBed = Math.round(state.bed?.target ?? 0);
  const progressPercent = Math.round((state.printStats?.progress ?? 0) * 100);
  const printState = state.printStats?.state || 'standby';
  const isDemoActive = Boolean(state.isDemoRunning);

  const handleJog = (axis: 'X' | 'Y' | 'Z' | 'E', dir: number) => {
    soundSynth.playStepperStep(Math.min(1.5, Math.max(0.7, jogStep / 10)));
    klipper.jog(axis, dir * jogStep, 3500);
  };

  const handleHome = (axis: 'ALL' | 'X' | 'Y' | 'Z') => {
    soundSynth.playRelayClick(true);
    if (axis === 'ALL') {
      klipper.sendGcode('G28');
    } else {
      klipper.sendGcode(`G28 ${axis}`);
    }
  };

  const handleFeedChange = (val: number) => {
    const clamped = Math.max(10, Math.min(250, val));
    setFeedOverride(clamped);
    soundSynth.playDeepClick();
    klipper.setSpeedMultiplier(clamped);
  };

  const handleFlowChange = (val: number) => {
    const clamped = Math.max(50, Math.min(150, val));
    setFlowOverride(clamped);
    soundSynth.playDeepClick();
    klipper.setFlowMultiplier(clamped);
  };

  const handleTempPreset = (type: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'OFF') => {
    soundSynth.playRelayClick(true);
    if (type === 'PLA') {
      klipper.setExtruderTemp(210);
      klipper.setBedTemp(60);
    } else if (type === 'PETG') {
      klipper.setExtruderTemp(240);
      klipper.setBedTemp(80);
    } else if (type === 'ABS') {
      klipper.setExtruderTemp(255);
      klipper.setBedTemp(105);
    } else if (type === 'ASA') {
      klipper.setExtruderTemp(260);
      klipper.setBedTemp(110);
    } else if (type === 'TPU') {
      klipper.setExtruderTemp(220);
      klipper.setBedTemp(50);
    } else {
      klipper.setExtruderTemp(0);
      klipper.setBedTemp(0);
    }
  };

  return (
    <div className="w-full h-full bg-[#1b2028] text-neutral-100 p-2 sm:p-3 overflow-y-auto flex flex-col gap-2.5 font-mono select-none">
      {/* Industrial Machine Top Enclosure Banner (RAL 7016 / 7035 Cast Panel) */}
      <div className="bg-gradient-to-b from-[#2d3543] via-[#222934] to-[#181e26] border-2 border-[#455266] rounded-xl p-2.5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.2),0_6px_14px_rgba(0,0,0,0.7)] flex flex-wrap items-center justify-between gap-2">
        {/* Brand & Machine Model */}
        <div className="flex items-center gap-3">
          <div className="bg-[#12161c] border-2 border-[#384353] px-3 py-1.5 rounded-lg shadow-inner flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)] animate-pulse" />
            <span className="font-black text-xs tracking-wider text-amber-400">SIEMENS SINUMERIK HMI</span>
            <span className="text-[10px] bg-[#2a3443] text-neutral-200 px-1.5 py-0.5 rounded font-bold border border-[#3e4d63]">NC-840D</span>
          </div>

          {/* Machine Status Beacons */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#10141a] rounded-lg border border-[#2b3340] text-[11px] font-bold">
              <span className={`w-2.5 h-2.5 rounded-full ${printState === 'printing' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-neutral-600'}`} />
              <span className={printState === 'printing' ? 'text-emerald-400' : 'text-neutral-400'}>AUTOMAT</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#10141a] rounded-lg border border-[#2b3340] text-[11px] font-bold">
              <span className={`w-2.5 h-2.5 rounded-full ${actualExtruder > 50 ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-neutral-600'}`} />
              <span className={actualExtruder > 50 ? 'text-rose-400' : 'text-neutral-400'}>GRZANIE</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#10141a] rounded-lg border border-[#2b3340] text-[11px] font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              <span className="text-cyan-300">SERWO ON</span>
            </div>
          </div>
        </div>

        {/* Live Demo Trigger & Speed Indicator */}
        <div className="flex items-center gap-2">
          {/* Prominent "Strzel pokazówkę" Button */}
          <button
            onClick={() => {
              if (isDemoActive) {
                klipper.stopShowOffDemo();
              } else {
                klipper.triggerShowOffDemo('infinite_acrobatics');
              }
            }}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black uppercase flex items-center gap-1.5 shadow-[inset_0_2px_3px_rgba(255,255,255,0.35),0_4px_8px_rgba(0,0,0,0.6)] active:translate-y-0.5 transition-all ${
              isDemoActive
                ? 'bg-gradient-to-b from-red-600 via-red-700 to-red-900 border-red-400 text-white animate-pulse shadow-red-600/50'
                : 'bg-gradient-to-b from-amber-500 via-amber-600 to-amber-800 hover:from-amber-400 hover:to-amber-700 border-amber-300 text-black shadow-amber-500/40'
            }`}
          >
            <Rocket className={`w-4 h-4 ${isDemoActive ? 'animate-spin' : 'text-black'}`} />
            <span>
              {isDemoActive 
                ? `🛑 DEMO (${Math.floor((state.demoElapsedSeconds ?? 0) / 60).toString().padStart(2, '0')}:${((state.demoElapsedSeconds ?? 0) % 60).toString().padStart(2, '0')}) STOP` 
                : '🚀 STRZEL POKAZÓWKĘ (NON-STOP)'}
            </span>
          </button>

          {/* Actual Velocity DRO */}
          <div className="bg-black/90 border border-[#3e4859] px-3 py-1 rounded-lg text-emerald-400 font-mono text-xs font-bold tracking-widest shadow-inner flex items-center gap-1">
            <span className="text-neutral-400">V-ACT: </span>
            <span className="text-white">{(state.limits?.velocity ?? 150).toFixed(0)}</span>
            <span className="text-[10px] text-emerald-400 font-bold"> mm/s</span>
          </div>

          <div className="bg-[#151921] border border-[#333d4e] px-2.5 py-1 rounded-lg text-xs font-bold text-neutral-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Main Operator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* Left Col (4 Cols): Heavy 3D Physical DRO & Temperature Control */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Digital Read Out (DRO) Display */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between pb-2 border-b border-[#293240] mb-2.5">
              <span className="font-bold text-xs text-amber-400 tracking-wider flex items-center gap-1.5">
                <Gauge className="w-4 h-4" /> CYFROWY ODCZYT OSI (DRO)
              </span>
              <div className="flex gap-1 bg-[#1a202a] p-0.5 rounded border border-[#2f3949]">
                <button
                  onClick={() => { soundSynth.playDeepClick(); setDroMode('ABS'); }}
                  className={`px-2 py-0.5 text-[10px] font-bold rounded ${droMode === 'ABS' ? 'bg-amber-400 text-black shadow-sm font-black' : 'text-neutral-400'}`}
                >
                  ABS
                </button>
                <button
                  onClick={() => { soundSynth.playDeepClick(); setDroMode('REL'); }}
                  className={`px-2 py-0.5 text-[10px] font-bold rounded ${droMode === 'REL' ? 'bg-amber-400 text-black shadow-sm font-black' : 'text-neutral-400'}`}
                >
                  REL
                </button>
              </div>
            </div>

            {/* 3D Segment Axis Readouts with Inset Depth */}
            <div className="space-y-2">
              {[
                { axis: 'X', val: state.toolhead?.x ?? 0, color: 'text-cyan-400', border: 'border-cyan-800/80', bg: 'bg-[#080d14]' },
                { axis: 'Y', val: state.toolhead?.y ?? 0, color: 'text-emerald-400', border: 'border-emerald-800/80', bg: 'bg-[#08140c]' },
                { axis: 'Z', val: state.toolhead?.z ?? 0, color: 'text-amber-400', border: 'border-amber-800/80', bg: 'bg-[#141108]' },
                { axis: 'E', val: state.toolhead?.e ?? 0, color: 'text-rose-400', border: 'border-rose-800/80', bg: 'bg-[#14080a]' }
              ].map((item) => (
                <div key={item.axis} className={`${item.bg} border-2 ${item.border} rounded-lg p-2 flex items-center justify-between shadow-[inset_0_3px_6px_rgba(0,0,0,0.95)]`}>
                  <span className="text-sm font-black text-white px-2.5 py-0.5 bg-[#1f2733] rounded border border-neutral-600 shadow-sm">
                    {item.axis}
                  </span>
                  <span className={`text-xl sm:text-2xl font-black font-mono tracking-widest ${item.color}`}>
                    {item.val.toFixed(3).padStart(7, ' ')}
                  </span>
                  <span className="text-[10px] text-neutral-400 font-bold px-1 py-0.5 bg-black/40 rounded">MM</span>
                </div>
              ))}
            </div>

            {/* Quick Zero Axis Buttons (3D Convex Metal Bevels) */}
            <div className="grid grid-cols-4 gap-1.5 mt-2.5">
              {['X', 'Y', 'Z', 'ALL'].map((ax) => (
                <button
                  key={ax}
                  onClick={() => handleHome(ax as any)}
                  className="py-1.5 bg-gradient-to-b from-[#414b5c] via-[#2d3543] to-[#1f2530] hover:from-[#4e5a6e] hover:to-[#353e4f] active:from-[#171c24] active:to-[#12161d] text-neutral-100 font-black text-xs rounded-lg border-2 border-[#59677e] shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),0_3px_6px_rgba(0,0,0,0.6)] active:translate-y-0.5 active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] transition"
                >
                  G28 {ax}
                </button>
              ))}
            </div>
          </div>

          {/* Temperature & Heating Unit */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between pb-2 border-b border-[#293240] mb-2.5">
              <span className="font-bold text-xs text-rose-400 tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4" /> KONTROLER TEMPERATURY PID
              </span>
              <span className="text-[10px] font-bold text-neutral-400">PWM DUAL</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-2.5">
              {/* Extruder Gauge Box */}
              <div className="bg-black/90 border border-rose-900/80 rounded-lg p-2.5 shadow-inner">
                <div className="flex justify-between text-[10px] font-bold text-neutral-400 mb-1">
                  <span>DYSZA T0</span>
                  <span className="text-rose-400">CEL: {targetExtruder}°C</span>
                </div>
                <div className="text-2xl font-black text-rose-400 tracking-wider">
                  {actualExtruder}°C
                </div>
                {/* Visual LED Bar */}
                <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden mt-1.5 border border-neutral-800">
                  <div 
                    className="bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (actualExtruder / 300) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Bed Gauge Box */}
              <div className="bg-black/90 border border-amber-900/80 rounded-lg p-2.5 shadow-inner">
                <div className="flex justify-between text-[10px] font-bold text-neutral-400 mb-1">
                  <span>STÓŁ B0</span>
                  <span className="text-amber-400">CEL: {targetBed}°C</span>
                </div>
                <div className="text-2xl font-black text-amber-400 tracking-wider">
                  {actualBed}°C
                </div>
                {/* Visual LED Bar */}
                <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden mt-1.5 border border-neutral-800">
                  <div 
                    className="bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-600 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (actualBed / 120) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 3D Convex Temperature Preset Buttons (6 Presets) */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { name: 'PLA', label: '210/60', color: 'from-emerald-600 to-emerald-900 border-emerald-400 text-white' },
                { name: 'PETG', label: '240/80', color: 'from-cyan-600 to-cyan-900 border-cyan-400 text-white' },
                { name: 'ABS', label: '255/105', color: 'from-orange-600 to-orange-900 border-orange-400 text-white' },
                { name: 'ASA', label: '260/110', color: 'from-amber-600 to-amber-900 border-amber-400 text-white' },
                { name: 'TPU', label: '220/50', color: 'from-purple-600 to-purple-900 border-purple-400 text-white' },
                { name: 'OFF', label: '0/0°C', color: 'from-neutral-700 to-neutral-900 border-neutral-600 text-neutral-300' }
              ].map((mat) => (
                <button
                  key={mat.name}
                  onClick={() => handleTempPreset(mat.name as any)}
                  className={`py-1.5 px-1 bg-gradient-to-b ${mat.color} font-black text-xs rounded-lg border-2 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_3px_6px_rgba(0,0,0,0.6)] active:translate-y-0.5 active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] transition flex flex-col items-center justify-center`}
                >
                  <span className="text-[11px] leading-tight">{mat.name}</span>
                  <span className="text-[9px] opacity-80">{mat.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Col (5 Cols): Physical 3D Convex Jog Matrix & Machine Cycle Control */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Main 3D Tactile Jog Membrane & D-Pad */}
          <div className="bg-gradient-to-b from-[#262c37] via-[#1e232d] to-[#151921] border-2 border-[#455266] rounded-xl p-3.5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.15),0_6px_14px_rgba(0,0,0,0.7)] flex flex-col justify-between flex-1">
            <div className="flex items-center justify-between pb-2 border-b border-[#313a48]">
              <span className="font-bold text-xs text-amber-400 tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> KLAWIATURA RĘCZNA (JOG MATRIX)
              </span>
              {/* Step Size Selector */}
              <div className="flex gap-1 bg-black/60 p-1 rounded-lg border border-[#313a48]">
                {[0.1, 1, 10, 50, 100].map((step) => (
                  <button
                    key={step}
                    onClick={() => { soundSynth.playDeepClick(); setJogStep(step); }}
                    className={`px-2 py-0.5 text-xs font-bold rounded transition ${
                      jogStep === step
                        ? 'bg-amber-400 text-black shadow-md shadow-amber-400/40 font-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {step}mm
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Convex Tactile Buttons Matrix with Beveled Depth */}
            <div className="grid grid-cols-3 gap-2.5 my-3 max-w-xs mx-auto w-full">
              {/* Row 1: Y+ */}
              <div />
              <button
                id="btn-jog-3d-y-plus"
                onClick={() => handleJog('Y', 1)}
                className="h-14 bg-gradient-to-b from-[#4d596c] via-[#384252] to-[#262e3a] hover:from-[#5b687e] active:from-[#1b2028] text-white font-black rounded-xl border-2 border-[#64748d] shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),inset_0_-3px_4px_rgba(0,0,0,0.6),0_5px_8px_rgba(0,0,0,0.7)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <ArrowUp className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] tracking-wider font-bold">Y +</span>
              </button>
              <div />

              {/* Row 2: X-, HOME, X+ */}
              <button
                id="btn-jog-3d-x-minus"
                onClick={() => handleJog('X', -1)}
                className="h-14 bg-gradient-to-b from-[#4d596c] via-[#384252] to-[#262e3a] hover:from-[#5b687e] active:from-[#1b2028] text-white font-black rounded-xl border-2 border-[#64748d] shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),inset_0_-3px_4px_rgba(0,0,0,0.6),0_5px_8px_rgba(0,0,0,0.7)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <ArrowLeft className="w-5 h-5 text-cyan-400" />
                <span className="text-[11px] tracking-wider font-bold">X -</span>
              </button>

              <button
                id="btn-jog-3d-home-all"
                onClick={() => handleHome('ALL')}
                className="h-14 bg-gradient-to-b from-amber-500 via-amber-600 to-amber-800 hover:from-amber-400 active:from-amber-950 text-black font-black rounded-xl border-2 border-amber-300 shadow-[inset_0_2px_3px_rgba(255,255,255,0.5),inset_0_-3px_4px_rgba(0,0,0,0.7),0_5px_10px_rgba(217,119,6,0.5)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <Home className="w-5 h-5 text-black" />
                <span className="text-[10px] tracking-wider text-black font-black">HOME ALL</span>
              </button>

              <button
                id="btn-jog-3d-x-plus"
                onClick={() => handleJog('X', 1)}
                className="h-14 bg-gradient-to-b from-[#4d596c] via-[#384252] to-[#262e3a] hover:from-[#5b687e] active:from-[#1b2028] text-white font-black rounded-xl border-2 border-[#64748d] shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),inset_0_-3px_4px_rgba(0,0,0,0.6),0_5px_8px_rgba(0,0,0,0.7)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <ArrowRight className="w-5 h-5 text-cyan-400" />
                <span className="text-[11px] tracking-wider font-bold">X +</span>
              </button>

              {/* Row 3: Y- */}
              <div />
              <button
                id="btn-jog-3d-y-minus"
                onClick={() => handleJog('Y', -1)}
                className="h-14 bg-gradient-to-b from-[#4d596c] via-[#384252] to-[#262e3a] hover:from-[#5b687e] active:from-[#1b2028] text-white font-black rounded-xl border-2 border-[#64748d] shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),inset_0_-3px_4px_rgba(0,0,0,0.6),0_5px_8px_rgba(0,0,0,0.7)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <ArrowDown className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] tracking-wider font-bold">Y -</span>
              </button>
              <div />
            </div>

            {/* Z-Axis Independent Dual 3D Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#313a48]">
              <button
                id="btn-jog-3d-z-up"
                onClick={() => handleJog('Z', 1)}
                className="py-3 bg-gradient-to-b from-[#3a4454] via-[#2c3442] to-[#1f2530] hover:from-[#475468] active:from-[#151a22] text-white font-black text-xs rounded-xl border-2 border-[#4f5d73] shadow-[inset_0_2px_2px_rgba(255,255,255,0.3),0_4px_8px_rgba(0,0,0,0.6)] active:translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                <ArrowUp className="w-4 h-4 text-emerald-400" />
                <span>OŚ Z + (W GÓRĘ)</span>
              </button>

              <button
                id="btn-jog-3d-z-down"
                onClick={() => handleJog('Z', -1)}
                className="py-3 bg-gradient-to-b from-[#3a4454] via-[#2c3442] to-[#1f2530] hover:from-[#475468] active:from-[#151a22] text-white font-black text-xs rounded-xl border-2 border-[#4f5d73] shadow-[inset_0_2px_2px_rgba(255,255,255,0.3),0_4px_8px_rgba(0,0,0,0.6)] active:translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                <ArrowDown className="w-4 h-4 text-emerald-400" />
                <span>OŚ Z - (W DÓŁ)</span>
              </button>
            </div>
          </div>

          {/* Machine Cycle Control (START, PAUSE, STOP 3D Convex Buttons) */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)]">
            <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
              AUTOMATYCZNY CYKL PRACY (CYCLE START / HOLD / ABORT)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  if (printState === 'paused') klipper.resumePrint();
                  else klipper.sendGcode('RESUME');
                }}
                className="py-3 bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-950 hover:from-emerald-500 active:from-emerald-950 text-white font-black text-xs rounded-xl border-2 border-emerald-400 shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),0_5px_10px_rgba(16,185,129,0.4)] active:translate-y-0.5 active:shadow-inner transition flex flex-col items-center justify-center gap-1"
              >
                <Play className="w-4 h-4" />
                <span>START CYKLU</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  klipper.pausePrint();
                }}
                className="py-3 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-950 hover:from-amber-500 active:from-amber-950 text-white font-black text-xs rounded-xl border-2 border-amber-400 shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),0_5px_10px_rgba(245,158,11,0.4)] active:translate-y-0.5 active:shadow-inner transition flex flex-col items-center justify-center gap-1"
              >
                <Pause className="w-4 h-4" />
                <span>FEED HOLD</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playAlarm();
                  klipper.cancelPrint();
                }}
                className="py-3 bg-gradient-to-b from-rose-700 via-rose-800 to-rose-950 hover:from-rose-600 active:from-rose-950 text-white font-black text-xs rounded-xl border-2 border-rose-500 shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),0_5px_10px_rgba(244,63,94,0.4)] active:translate-y-0.5 active:shadow-inner transition flex flex-col items-center justify-center gap-1"
              >
                <Square className="w-4 h-4" />
                <span>KASUJ DRUK</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Col (3 Cols): Heavy Rotary Overrides, Toggle Switches & E-Stop */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          {/* Feedrate & Flow Override Dials */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)] space-y-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#293240]">
              <span className="font-bold text-xs text-cyan-400 tracking-wider">KOREKTORY (OVERRIDES)</span>
              <span className="text-[10px] text-neutral-400 font-bold">POTENCJOMETRY</span>
            </div>

            {/* Feedrate Override */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-neutral-300">POSUW (SPEED):</span>
                <span className="text-cyan-400 font-mono text-sm">{feedOverride}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="250"
                step="5"
                value={feedOverride}
                onChange={(e) => handleFeedChange(Number(e.target.value))}
                className="w-full h-2.5 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-neutral-400 font-bold mt-1">
                <span>10%</span>
                <span>100% (STD)</span>
                <span>250%</span>
              </div>
            </div>

            {/* Flow Rate Override */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-neutral-300">WYPŁYW (FLOW):</span>
                <span className="text-amber-400 font-mono text-sm">{flowOverride}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                step="1"
                value={flowOverride}
                onChange={(e) => handleFlowChange(Number(e.target.value))}
                className="w-full h-2.5 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-[9px] text-neutral-400 font-bold mt-1">
                <span>50%</span>
                <span>100%</span>
                <span>150%</span>
              </div>
            </div>
          </div>

          {/* Auxiliary Physical Rocker Switches */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)]">
            <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
              PRZEŁĄCZNIKI POMOCNICZE (AUX RELAYS)
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!lightOn);
                  setLightOn(!lightOn);
                  klipper.sendGcode(lightOn ? 'SET_PIN PIN=caselight VALUE=0' : 'SET_PIN PIN=caselight VALUE=1');
                }}
                className={`p-2.5 rounded-xl border-2 text-xs font-bold flex flex-col items-center gap-1.5 transition-all shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_3px_6px_rgba(0,0,0,0.5)] active:translate-y-0.5 ${
                  lightOn
                    ? 'bg-gradient-to-b from-amber-500 to-amber-800 border-amber-300 text-black font-black shadow-amber-500/30'
                    : 'bg-gradient-to-b from-[#2a313d] to-[#1a1f26] border-[#455062] text-neutral-400'
                }`}
              >
                <Lightbulb className={`w-4 h-4 ${lightOn ? 'text-black' : 'text-neutral-500'}`} />
                <span>LED KOMORA</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playRelayClick(!filterOn);
                  setFilterOn(!filterOn);
                  klipper.sendGcode(filterOn ? 'SET_FAN_SPEED FAN=Nevermore SPEED=0' : 'SET_FAN_SPEED FAN=Nevermore SPEED=1');
                }}
                className={`p-2.5 rounded-xl border-2 text-xs font-bold flex flex-col items-center gap-1.5 transition-all shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_3px_6px_rgba(0,0,0,0.5)] active:translate-y-0.5 ${
                  filterOn
                    ? 'bg-gradient-to-b from-cyan-500 to-cyan-800 border-cyan-300 text-black font-black shadow-cyan-500/30'
                    : 'bg-gradient-to-b from-[#2a313d] to-[#1a1f26] border-[#455062] text-neutral-400'
                }`}
              >
                <Fan className={`w-4 h-4 ${filterOn ? 'text-black animate-spin' : 'text-neutral-500'}`} />
                <span>NEVERMORE</span>
              </button>
            </div>
          </div>

          {/* Heavy Mushroom Emergency Stop with Yellow Caution Bezel */}
          <div className="bg-[#12161d] border-2 border-[#3a4454] rounded-xl p-3 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8),0_4px_8px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center text-center">
            {/* Yellow Caution Ring with Hazard Stripes */}
            <div className="w-32 h-32 rounded-full bg-yellow-400 border-4 border-black p-2 flex items-center justify-center shadow-[0_0_25px_rgba(234,179,8,0.5)]">
              <button
                id="btn-mushroom-estop"
                onClick={() => {
                  soundSynth.playBuzzerAlarm();
                  klipper.sendGcode('M112');
                }}
                className="w-24 h-24 rounded-full bg-gradient-to-b from-red-500 via-red-600 to-red-950 active:from-red-800 text-white font-black text-sm tracking-wider uppercase border-4 border-red-200 shadow-[inset_0_4px_6px_rgba(255,255,255,0.5),0_6px_14px_rgba(0,0,0,0.9)] active:shadow-[inset_0_6px_12px_rgba(0,0,0,0.9)] active:translate-y-1 transition-all flex flex-col items-center justify-center"
              >
                <span className="text-[11px] leading-tight">EMERGENCY</span>
                <span className="text-base font-black">STOP</span>
              </button>
            </div>
            <span className="text-[10px] font-black text-amber-400 mt-2 tracking-widest uppercase">
              OBRÓĆ, ABY ODBLOKOWAĆ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
