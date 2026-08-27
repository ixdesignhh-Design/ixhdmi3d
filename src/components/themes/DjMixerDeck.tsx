/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 1: Hardware DJ & Mixer Deck (Pioneer / Eurorack Aesthetic)
 * Brushed dark aluminum plates, M4 hex socket cap screws, 100mm vertical motion faders,
 * segmented LED VU-meters, silicone RGB material preset pads, and rotary EQ dials.
 */

import React, { useState } from 'react';
import { PrinterState, MaterialPreset } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';

interface DjMixerDeckProps {
  state: PrinterState;
}

const MATERIAL_PRESETS: MaterialPreset[] = [
  { id: 'PLA', name: 'PLA PRO', color: '#10b981', extruderTemp: 210, bedTemp: 60, fanSpeed: 255, flowRate: 100, pressureAdvance: 0.038, density: 1.24 },
  { id: 'PETG', name: 'PETG HD', color: '#06b6d4', extruderTemp: 240, bedTemp: 80, fanSpeed: 128, flowRate: 98, pressureAdvance: 0.045, density: 1.27 },
  { id: 'ASA', name: 'ASA UV', color: '#f59e0b', extruderTemp: 250, bedTemp: 100, fanSpeed: 60, flowRate: 97, pressureAdvance: 0.042, density: 1.07 },
  { id: 'ABS', name: 'ABS PLUS', color: '#ef4444', extruderTemp: 255, bedTemp: 110, fanSpeed: 0, flowRate: 96, pressureAdvance: 0.040, density: 1.04 },
  { id: 'TPU', name: 'TPU 95A', color: '#8b5cf6', extruderTemp: 225, bedTemp: 50, fanSpeed: 180, flowRate: 105, pressureAdvance: 0.080, density: 1.21 },
  { id: 'PC', name: 'POLYCARB', color: '#ec4899', extruderTemp: 275, bedTemp: 110, fanSpeed: 50, flowRate: 95, pressureAdvance: 0.035, density: 1.20 }
];

export const DjMixerDeck: React.FC<DjMixerDeckProps> = ({ state }) => {
  const [activePad, setActivePad] = useState<string | null>(null);
  const [deckView, setDeckView] = useState<'encoder' | 'imu' | 'workshop' | 'terminal'>('encoder');

  // Handle Material Pad Tap
  const handleMaterialPad = (preset: MaterialPreset, idx: number) => {
    soundSynth.playPadThump(idx);
    setActivePad(preset.id);
    klipper.sendGcode(`M104 S${preset.extruderTemp}\nM140 S${preset.bedTemp}\nM106 S${preset.fanSpeed}\nM221 S${preset.flowRate}\nSET_PRESSURE_ADVANCE ADVANCE=${preset.pressureAdvance}`);
    setTimeout(() => setActivePad(null), 400);
  };

  // Helper for Segmented LED VU-Meter
  const renderVuMeter = (level: number, totalSegments: number = 10, label: string, unit: string) => {
    const activeSegments = Math.round(level * totalSegments);
    return (
      <div className="flex flex-col items-center gap-1 bg-black/60 p-2 rounded-lg border border-neutral-800">
        <span className="text-[9px] font-mono text-neutral-400 tracking-wider uppercase">{label}</span>
        <div className="flex flex-col-reverse gap-1 p-1 bg-neutral-950 rounded border border-neutral-900 w-6 h-36 justify-between items-center">
          {Array.from({ length: totalSegments }).map((_, i) => {
            const isLit = i < activeSegments;
            let color = 'bg-emerald-500 shadow-emerald-500/50';
            if (i >= totalSegments - 2) {
              color = 'bg-rose-500 shadow-rose-500/50';
            } else if (i >= totalSegments - 4) {
              color = 'bg-amber-400 shadow-amber-400/50';
            }

            return (
              <div
                key={i}
                className={`w-4 h-2 rounded-xs transition-all duration-75 ${
                  isLit ? `${color} shadow-sm opacity-100` : 'bg-neutral-800 opacity-20'
                }`}
              />
            );
          })}
        </div>
        <span className="text-[10px] font-mono font-bold text-cyan-300">
          {(level * 100).toFixed(0)}{unit}
        </span>
      </div>
    );
  };

  return (
    <div
      id="dj-mixer-deck-root"
      className="w-full h-full p-2 sm:p-3 bg-gradient-to-b from-neutral-900 via-neutral-950 to-black text-neutral-200 flex flex-col justify-between overflow-hidden relative select-none"
    >
      {/* Decorative M4 Hex Screws in 4 corners */}
      <div className="absolute top-2 left-2 w-3.5 h-3.5 rounded-full bg-neutral-700 border border-neutral-500 shadow-inner flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-1.5 bg-neutral-900 rotate-45" />
      </div>
      <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-neutral-700 border border-neutral-500 shadow-inner flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-1.5 bg-neutral-900 rotate-45" />
      </div>
      <div className="absolute bottom-2 left-2 w-3.5 h-3.5 rounded-full bg-neutral-700 border border-neutral-500 shadow-inner flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-1.5 bg-neutral-900 rotate-45" />
      </div>
      <div className="absolute bottom-2 right-2 w-3.5 h-3.5 rounded-full bg-neutral-700 border border-neutral-500 shadow-inner flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-1.5 bg-neutral-900 rotate-45" />
      </div>

      {/* Eurorack Brushed Aluminum Faceplate Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-800/80 rounded-lg border border-neutral-700/60 shadow-md">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-black tracking-widest text-amber-400">PIONEER KLIPPER DJ-800</span>
          <span className="text-[10px] font-mono text-neutral-400 bg-black/60 px-2 py-0.5 rounded border border-neutral-700">
            CH1-3 MOTION ENGINE
          </span>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-black/60 p-0.5 rounded-lg border border-neutral-800">
          {[
            { id: 'encoder', label: 'GC9A01 Deck' },
            { id: 'imu', label: 'IMU Lab' },
            { id: 'workshop', label: 'Workshop' },
            { id: 'terminal', label: 'Console' }
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setDeckView(v.id as typeof deckView);
              }}
              className={`px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
                deckView === v.id
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/40'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main DJ Deck Body Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 my-2 overflow-hidden">
        {/* Left Section: 3-Channel 100mm Vertical Faders (X, Y, Z) */}
        <div className="lg:col-span-4 bg-neutral-900/90 p-3 rounded-xl border border-neutral-800 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
            <span className="text-xs font-mono font-bold text-cyan-400">100mm AXIS FADERS</span>
            <span className="text-[10px] font-mono text-neutral-500">OPTICAL ENCODER</span>
          </div>

          <div className="grid grid-cols-3 gap-2 my-auto">
            {/* Fader X */}
            <div className="flex flex-col items-center gap-1 bg-black/50 p-2 rounded-lg border border-neutral-800">
              <span className="font-mono text-xs font-bold text-sky-400">AXIS X</span>
              <span className="font-mono text-[10px] text-neutral-300">{state.toolhead.x.toFixed(1)} mm</span>

              {/* 100mm Vertical Fader Track */}
              <div className="relative w-8 h-40 flex items-center justify-center">
                {/* Dust Guard Felt Slot */}
                <div className="w-1.5 h-full bg-neutral-950 rounded border border-neutral-800 relative">
                  {/* Laser-etched scale marks */}
                  <div className="absolute -left-2 top-0 bottom-0 flex flex-col justify-between text-[7px] font-mono text-neutral-600 pointer-events-none">
                    <span>250</span>
                    <span>125</span>
                    <span>0</span>
                  </div>
                </div>

                {/* Fader Handle */}
                <input
                  type="range"
                  min="0"
                  max="250"
                  value={state.toolhead.x}
                  onChange={(e) => {
                    soundSynth.playStepperStep(1.0);
                    klipper.sendGcode(`G90\nG1 X${e.target.value} F6000`);
                  }}
                  className="absolute w-40 h-8 -rotate-90 origin-center opacity-0 cursor-pointer z-20"
                />

                {/* Visual Fader Cap */}
                <div
                  className="absolute w-8 h-6 bg-gradient-to-b from-neutral-600 via-neutral-800 to-neutral-900 border border-neutral-500 rounded shadow-md pointer-events-none flex items-center justify-center transition-all duration-75"
                  style={{
                    bottom: `${(state.toolhead.x / 250) * 80}%`
                  }}
                >
                  <div className="w-4 h-0.5 bg-sky-400 shadow-sm shadow-sky-400/80" />
                </div>
              </div>

              <button
                onClick={() => klipper.sendGcode('G28 X')}
                className="mt-1 px-2 py-0.5 text-[9px] font-mono bg-neutral-800 hover:bg-neutral-700 text-sky-300 rounded font-bold"
              >
                HOME X
              </button>
            </div>

            {/* Fader Y */}
            <div className="flex flex-col items-center gap-1 bg-black/50 p-2 rounded-lg border border-neutral-800">
              <span className="font-mono text-xs font-bold text-purple-400">AXIS Y</span>
              <span className="font-mono text-[10px] text-neutral-300">{state.toolhead.y.toFixed(1)} mm</span>

              <div className="relative w-8 h-40 flex items-center justify-center">
                <div className="w-1.5 h-full bg-neutral-950 rounded border border-neutral-800 relative">
                  <div className="absolute -left-2 top-0 bottom-0 flex flex-col justify-between text-[7px] font-mono text-neutral-600 pointer-events-none">
                    <span>250</span>
                    <span>125</span>
                    <span>0</span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="250"
                  value={state.toolhead.y}
                  onChange={(e) => {
                    soundSynth.playStepperStep(1.0);
                    klipper.sendGcode(`G90\nG1 Y${e.target.value} F6000`);
                  }}
                  className="absolute w-40 h-8 -rotate-90 origin-center opacity-0 cursor-pointer z-20"
                />

                <div
                  className="absolute w-8 h-6 bg-gradient-to-b from-neutral-600 via-neutral-800 to-neutral-900 border border-neutral-500 rounded shadow-md pointer-events-none flex items-center justify-center transition-all duration-75"
                  style={{
                    bottom: `${(state.toolhead.y / 250) * 80}%`
                  }}
                >
                  <div className="w-4 h-0.5 bg-purple-400 shadow-sm shadow-purple-400/80" />
                </div>
              </div>

              <button
                onClick={() => klipper.sendGcode('G28 Y')}
                className="mt-1 px-2 py-0.5 text-[9px] font-mono bg-neutral-800 hover:bg-neutral-700 text-purple-300 rounded font-bold"
              >
                HOME Y
              </button>
            </div>

            {/* Fader Z */}
            <div className="flex flex-col items-center gap-1 bg-black/50 p-2 rounded-lg border border-neutral-800">
              <span className="font-mono text-xs font-bold text-emerald-400">AXIS Z</span>
              <span className="font-mono text-[10px] text-neutral-300">{state.toolhead.z.toFixed(2)} mm</span>

              <div className="relative w-8 h-40 flex items-center justify-center">
                <div className="w-1.5 h-full bg-neutral-950 rounded border border-neutral-800 relative">
                  <div className="absolute -left-2 top-0 bottom-0 flex flex-col justify-between text-[7px] font-mono text-neutral-600 pointer-events-none">
                    <span>200</span>
                    <span>100</span>
                    <span>0</span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="200"
                  value={state.toolhead.z}
                  onChange={(e) => {
                    soundSynth.playStepperStep(1.0);
                    klipper.sendGcode(`G90\nG1 Z${e.target.value} F1200`);
                  }}
                  className="absolute w-40 h-8 -rotate-90 origin-center opacity-0 cursor-pointer z-20"
                />

                <div
                  className="absolute w-8 h-6 bg-gradient-to-b from-neutral-600 via-neutral-800 to-neutral-900 border border-neutral-500 rounded shadow-md pointer-events-none flex items-center justify-center transition-all duration-75"
                  style={{
                    bottom: `${(state.toolhead.z / 200) * 80}%`
                  }}
                >
                  <div className="w-4 h-0.5 bg-emerald-400 shadow-sm shadow-emerald-400/80" />
                </div>
              </div>

              <button
                onClick={() => klipper.sendGcode('G28 Z')}
                className="mt-1 px-2 py-0.5 text-[9px] font-mono bg-neutral-800 hover:bg-neutral-700 text-emerald-300 rounded font-bold"
              >
                HOME Z
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 pt-2 border-t border-neutral-800">
            <span>VELOCITY: <strong className="text-white">{state.limits.velocity} mm/s</strong></span>
            <button
              onClick={() => klipper.sendGcode('G28')}
              className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded text-[9px]"
            >
              HOME ALL
            </button>
          </div>
        </div>

        {/* Center Section: Active Selected Component Module */}
        <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden">
          {deckView === 'encoder' && <Gc9a01Encoder state={state} />}
          {deckView === 'imu' && <ImuVibrationLab state={state} />}
          {deckView === 'workshop' && <WorkshopTools state={state} />}
          {deckView === 'terminal' && <GCodeTerminal state={state} />}
        </div>

        {/* Right Section: VU-Meters & 6 Silicone RGB Preset Pads */}
        <div className="lg:col-span-3 bg-neutral-900/90 p-3 rounded-xl border border-neutral-800 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
            <span className="text-xs font-mono font-bold text-rose-400">VU TELEMETRY & PADS</span>
            <span className="text-[10px] font-mono text-neutral-500">6 RGB PADS</span>
          </div>

          {/* Segmented LED VU-Meters */}
          <div className="grid grid-cols-2 gap-2 my-2">
            {renderVuMeter(Math.min(1, state.volumetricFlow / 30), 10, 'FLOW', ' mm³/s')}
            {renderVuMeter(state.extruder.power, 10, 'EXT PWM', '%')}
          </div>

          {/* 6 Silicone RGB Material Preset Pads */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] font-mono text-neutral-400 tracking-wider uppercase">MATERIAL PRESET PADS</span>
            <div className="grid grid-cols-3 gap-1.5">
              {MATERIAL_PRESETS.map((mat, idx) => (
                <button
                  key={mat.id}
                  id={`dj-pad-${mat.id}`}
                  onClick={() => handleMaterialPad(mat, idx)}
                  style={{
                    boxShadow: activePad === mat.id ? `0 0 15px ${mat.color}` : 'none',
                    borderColor: mat.color
                  }}
                  className={`p-2 rounded-lg flex flex-col items-center justify-center border-2 transition-all duration-75 active:scale-90 ${
                    activePad === mat.id ? 'bg-white text-black scale-95' : 'bg-neutral-950 hover:bg-neutral-900 text-neutral-200'
                  }`}
                >
                  <span className="text-[11px] font-mono font-black" style={{ color: activePad === mat.id ? '#000' : mat.color }}>
                    {mat.id}
                  </span>
                  <span className="text-[8px] font-mono text-neutral-400">{mat.extruderTemp}°/{mat.bedTemp}°</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DJ Master EQ & Transport Bottom Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-neutral-900/90 p-2 rounded-lg border border-neutral-800 shadow-md">
        {/* Speed Knob */}
        <div className="flex items-center justify-between bg-black/50 px-2 py-1 rounded border border-neutral-800 text-[10px] font-mono">
          <span className="text-neutral-400">SPEED %:</span>
          <span className="text-cyan-400 font-bold">{Math.round(state.gcodeMove.speed_factor * 100)}%</span>
          <div className="flex gap-1">
            <button onClick={() => klipper.sendGcode('M220 S90')} className="px-1 bg-neutral-800 text-neutral-300 rounded">-10</button>
            <button onClick={() => klipper.sendGcode('M220 S110')} className="px-1 bg-neutral-800 text-neutral-300 rounded">+10</button>
          </div>
        </div>

        {/* Flow Knob */}
        <div className="flex items-center justify-between bg-black/50 px-2 py-1 rounded border border-neutral-800 text-[10px] font-mono">
          <span className="text-neutral-400">FLOW %:</span>
          <span className="text-amber-400 font-bold">{Math.round(state.gcodeMove.extrude_factor * 100)}%</span>
          <div className="flex gap-1">
            <button onClick={() => klipper.sendGcode('M221 S95')} className="px-1 bg-neutral-800 text-neutral-300 rounded">-5</button>
            <button onClick={() => klipper.sendGcode('M221 S105')} className="px-1 bg-neutral-800 text-neutral-300 rounded">+5</button>
          </div>
        </div>

        {/* Fan Speed */}
        <div className="flex items-center justify-between bg-black/50 px-2 py-1 rounded border border-neutral-800 text-[10px] font-mono">
          <span className="text-neutral-400">FAN:</span>
          <span className="text-emerald-400 font-bold">{Math.round(state.fan * 100)}%</span>
          <div className="flex gap-1">
            <button onClick={() => klipper.sendGcode('M107')} className="px-1 bg-neutral-800 text-neutral-300 rounded">OFF</button>
            <button onClick={() => klipper.sendGcode('M106 S255')} className="px-1 bg-neutral-800 text-neutral-300 rounded">MAX</button>
          </div>
        </div>

        {/* Babystep Quick */}
        <div className="flex items-center justify-between bg-black/50 px-2 py-1 rounded border border-neutral-800 text-[10px] font-mono">
          <span className="text-neutral-400">Z-BABY:</span>
          <span className="text-purple-400 font-bold">{state.zOffset.toFixed(3)}mm</span>
          <div className="flex gap-1">
            <button onClick={() => klipper.sendGcode('SET_GCODE_OFFSET Z_ADJUST=-0.01')} className="px-1 bg-neutral-800 text-rose-300 rounded">-0.01</button>
            <button onClick={() => klipper.sendGcode('SET_GCODE_OFFSET Z_ADJUST=+0.01')} className="px-1 bg-neutral-800 text-emerald-300 rounded">+0.01</button>
          </div>
        </div>
      </div>
    </div>
  );
};
