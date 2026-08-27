/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 2: Heavy CNC Cockpit (Heidenhain / Fanuc Aesthetic)
 * Raw graphite & anthracite console, high-contrast DRO numeric display,
 * dedicated [ZERO] axis buttons, membrane buttons with metallic borders,
 * and 2D technical vector schematic of the bed & toolhead coordinates.
 */

import React, { useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';

interface CncCockpitProps {
  state: PrinterState;
}

export const CncCockpit: React.FC<CncCockpitProps> = ({ state }) => {
  const [activePane, setActivePane] = useState<'bed_view' | 'encoder' | 'imu' | 'workshop' | 'terminal'>('bed_view');
  const [jogStep, setJogStep] = useState<number>(10);

  const handleZeroAxis = (axis: 'X' | 'Y' | 'Z') => {
    soundSynth.playRelayClick(true);
    klipper.sendGcode(`G92 ${axis}0`);
  };

  const handleHomeAxis = (axis: string) => {
    soundSynth.playRelayClick(true);
    klipper.sendGcode(axis === 'ALL' ? 'G28' : `G28 ${axis}`);
  };

  return (
    <div
      id="cnc-cockpit-root"
      className="w-full h-full p-2 sm:p-3 bg-neutral-950 text-neutral-200 flex flex-col justify-between overflow-hidden select-none border-4 border-neutral-800 shadow-2xl"
    >
      {/* Heavy CNC Top Bar / Status Line */}
      <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 border-2 border-neutral-700 rounded shadow-inner">
        <div className="flex items-center gap-3">
          <div className="px-2 py-0.5 bg-yellow-500 text-black font-mono font-black text-xs rounded tracking-widest">
            FANUC / HEIDENHAIN CNC-3D
          </div>
          <span className="font-mono text-xs text-neutral-300">
            MODE: <strong className="text-emerald-400">AUTOMATIC / DNC</strong>
          </span>
          <span className="font-mono text-xs text-neutral-300">
            FEEDRATE: <strong className="text-cyan-400">{state.limits.velocity} mm/min</strong>
          </span>
        </div>

        {/* Machine Navigation Tabs */}
        <div className="flex items-center gap-1">
          {[
            { id: 'bed_view', label: '2D VECTOR BED' },
            { id: 'encoder', label: 'GC9A01 DIAL' },
            { id: 'imu', label: 'IMU TELEMETRY' },
            { id: 'workshop', label: 'WORKSHOP TOOLS' },
            { id: 'terminal', label: 'G-CODE TERMINAL' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setActivePane(tab.id as typeof activePane);
              }}
              className={`px-3 py-1 text-xs font-mono font-black border-2 rounded transition-all ${
                activePane === tab.id
                  ? 'bg-amber-400 text-black border-amber-300 shadow-md'
                  : 'bg-neutral-800 text-neutral-300 border-neutral-600 hover:bg-neutral-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Cockpit Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 my-2 overflow-hidden">
        {/* Left Side: High-Contrast DRO (Digital Read Out) Block */}
        <div className="lg:col-span-5 bg-neutral-900 p-3 rounded-lg border-2 border-neutral-700 flex flex-col justify-between shadow-2xl">
          <div className="flex items-center justify-between border-b-2 border-neutral-800 pb-1.5">
            <span className="font-mono text-xs font-black text-amber-400 tracking-wider uppercase">
              DRO (DIGITAL READ OUT) - MACHINE POS
            </span>
            <span className="font-mono text-[10px] text-neutral-400 bg-black px-1.5 py-0.5 rounded border border-neutral-800">
              G54 WORK COORD
            </span>
          </div>

          {/* DRO Axes 7-Segment High-Contrast Numeric Rows */}
          <div className="flex flex-col gap-2 my-auto">
            {/* Axis X */}
            <div className="flex items-center justify-between bg-black p-2 rounded-lg border-2 border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-sky-500 text-black font-mono font-black text-sm flex items-center justify-center">
                  X
                </span>
                <button
                  onClick={() => handleZeroAxis('X')}
                  className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-mono font-bold rounded border border-neutral-700"
                >
                  [ZERO X]
                </button>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-sky-400 tracking-widest text-right">
                {state.toolhead.x.toFixed(3)}
                <span className="text-xs text-neutral-500 ml-1">mm</span>
              </div>
            </div>

            {/* Axis Y */}
            <div className="flex items-center justify-between bg-black p-2 rounded-lg border-2 border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-purple-500 text-black font-mono font-black text-sm flex items-center justify-center">
                  Y
                </span>
                <button
                  onClick={() => handleZeroAxis('Y')}
                  className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-mono font-bold rounded border border-neutral-700"
                >
                  [ZERO Y]
                </button>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-purple-400 tracking-widest text-right">
                {state.toolhead.y.toFixed(3)}
                <span className="text-xs text-neutral-500 ml-1">mm</span>
              </div>
            </div>

            {/* Axis Z */}
            <div className="flex items-center justify-between bg-black p-2 rounded-lg border-2 border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-emerald-500 text-black font-mono font-black text-sm flex items-center justify-center">
                  Z
                </span>
                <button
                  onClick={() => handleZeroAxis('Z')}
                  className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-mono font-bold rounded border border-neutral-700"
                >
                  [ZERO Z]
                </button>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-emerald-400 tracking-widest text-right">
                {state.toolhead.z.toFixed(3)}
                <span className="text-xs text-neutral-500 ml-1">mm</span>
              </div>
            </div>

            {/* Extruder E */}
            <div className="flex items-center justify-between bg-black p-2 rounded-lg border-2 border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-rose-500 text-black font-mono font-black text-sm flex items-center justify-center">
                  E
                </span>
                <span className="text-[10px] font-mono text-neutral-400">EXTRUDED</span>
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-rose-400 tracking-widest text-right">
                {state.toolhead.e.toFixed(2)}
                <span className="text-xs text-neutral-500 ml-1">mm</span>
              </div>
            </div>
          </div>

          {/* CNC Membrane Quick Jog Matrix */}
          <div className="flex flex-col gap-1.5 pt-2 border-t-2 border-neutral-800">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
              <span>MANUAL JOG STEP:</span>
              <div className="flex gap-1">
                {[0.1, 1.0, 10.0, 50.0].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      soundSynth.playMembraneSnap();
                      setJogStep(s);
                    }}
                    className={`px-2 py-0.5 rounded font-bold ${
                      jogStep === s ? 'bg-amber-500 text-black' : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Industrial D-Pad Jog Grid */}
            <div className="grid grid-cols-3 gap-1.5 mt-1">
              <button
                onClick={() => klipper.jogRelative('Y', jogStep)}
                className="col-start-2 py-2 bg-gradient-to-b from-neutral-700 to-neutral-800 active:from-neutral-900 active:to-neutral-800 border border-neutral-600 rounded font-mono font-black text-xs text-white shadow"
              >
                +Y
              </button>
              <button
                onClick={() => klipper.jogRelative('X', -jogStep)}
                className="col-start-1 row-start-2 py-2 bg-gradient-to-b from-neutral-700 to-neutral-800 active:from-neutral-900 active:to-neutral-800 border border-neutral-600 rounded font-mono font-black text-xs text-white shadow"
              >
                -X
              </button>
              <button
                onClick={() => handleHomeAxis('ALL')}
                className="col-start-2 row-start-2 py-2 bg-amber-600 hover:bg-amber-500 active:scale-95 text-black border border-amber-400 rounded font-mono font-black text-xs shadow"
              >
                HOME
              </button>
              <button
                onClick={() => klipper.jogRelative('X', jogStep)}
                className="col-start-3 row-start-2 py-2 bg-gradient-to-b from-neutral-700 to-neutral-800 active:from-neutral-900 active:to-neutral-800 border border-neutral-600 rounded font-mono font-black text-xs text-white shadow"
              >
                +X
              </button>
              <button
                onClick={() => klipper.jogRelative('Y', -jogStep)}
                className="col-start-2 row-start-3 py-2 bg-gradient-to-b from-neutral-700 to-neutral-800 active:from-neutral-900 active:to-neutral-800 border border-neutral-600 rounded font-mono font-black text-xs text-white shadow"
              >
                -Y
              </button>
              <button
                onClick={() => klipper.jogRelative('Z', jogStep)}
                className="col-start-3 row-start-1 py-2 bg-emerald-800 hover:bg-emerald-700 border border-emerald-600 rounded font-mono font-black text-xs text-emerald-200 shadow"
              >
                +Z
              </button>
              <button
                onClick={() => klipper.jogRelative('Z', -jogStep)}
                className="col-start-3 row-start-3 py-2 bg-emerald-800 hover:bg-emerald-700 border border-emerald-600 rounded font-mono font-black text-xs text-emerald-200 shadow"
              >
                -Z
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Active Pane (2D Vector Bed, GC9A01, IMU Lab, Workshop, Terminal) */}
        <div className="lg:col-span-7 flex flex-col justify-between overflow-hidden">
          {activePane === 'bed_view' && (
            <div className="flex flex-col h-full bg-neutral-900 p-3 rounded-lg border-2 border-neutral-700 justify-between">
              <div className="flex items-center justify-between border-b-2 border-neutral-800 pb-1.5">
                <span className="font-mono text-xs font-black text-cyan-400 uppercase tracking-wider">
                  2D TECHNICAL BED & TOOLPATH VECTOR SCHEMATIC
                </span>
                <span className="font-mono text-[10px] text-neutral-400">
                  BOUNDS: 250 × 250 mm
                </span>
              </div>

              {/* Vector SVG Bed Viewport */}
              <div className="relative flex-1 my-2 bg-black rounded-lg border border-neutral-800 overflow-hidden flex items-center justify-center p-2">
                <svg className="w-full h-full max-h-[320px]" viewBox="0 0 280 280">
                  {/* Bed Outline */}
                  <rect x="15" y="15" width="250" height="250" fill="#0d1117" stroke="#334155" strokeWidth="2" rx="4" />

                  {/* 50mm Grid Lines */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <React.Fragment key={i}>
                      <line x1={15 + i * 50} y1="15" x2={15 + i * 50} y2="265" stroke="#1e293b" strokeWidth="1" />
                      <line x1="15" y1={15 + i * 50} x2="265" y2={15 + i * 50} stroke="#1e293b" strokeWidth="1" />
                      <text x={18 + i * 50} y="28" fill="#475569" fontSize="8" fontFamily="monospace">{i * 50}</text>
                    </React.Fragment>
                  ))}

                  {/* 4 Bed Screws Markers */}
                  {state.screwsTilt.map((s) => (
                    <g key={s.id} transform={`translate(${15 + s.x}, ${265 - s.y})`}>
                      <circle r="6" fill="#1e1e1e" stroke="#eab308" strokeWidth="1.5" />
                      <circle r="2" fill="#eab308" />
                      <text x="8" y="3" fill="#eab308" fontSize="7" fontFamily="monospace">{s.id}</text>
                    </g>
                  ))}

                  {/* Toolhead Crosshair Position [X, Y] */}
                  <g transform={`translate(${15 + Math.min(250, Math.max(0, state.toolhead.x))}, ${265 - Math.min(250, Math.max(0, state.toolhead.y))})`}>
                    {/* Toolhead crosshair lines */}
                    <line x1="-15" y1="0" x2="15" y2="0" stroke="#38bdf8" strokeWidth="2" />
                    <line x1="0" y1="-15" x2="0" y2="15" stroke="#38bdf8" strokeWidth="2" />
                    <circle r="8" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle r="3" fill="#ef4444" />
                    {/* Toolhead Coordinate Tag */}
                    <rect x="10" y="-18" width="70" height="14" fill="#0f172a" stroke="#38bdf8" rx="2" />
                    <text x="14" y="-8" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="bold">
                      [{state.toolhead.x.toFixed(0)}, {state.toolhead.y.toFixed(0)}]
                    </text>
                  </g>
                </svg>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 pt-1 border-t border-neutral-800">
                <span>Extruder: <strong className="text-rose-400">{state.extruder.actual.toFixed(1)}°C</strong></span>
                <span>Bed: <strong className="text-amber-400">{state.bed.actual.toFixed(1)}°C</strong></span>
                <span>Fan: <strong className="text-emerald-400">{(state.fan * 100).toFixed(0)}%</strong></span>
              </div>
            </div>
          )}

          {activePane === 'encoder' && <Gc9a01Encoder state={state} />}
          {activePane === 'imu' && <ImuVibrationLab state={state} />}
          {activePane === 'workshop' && <WorkshopTools state={state} />}
          {activePane === 'terminal' && <GCodeTerminal state={state} />}
        </div>
      </div>

      {/* Heavy Membrane Bottom Function Key Bar (F1 - F8 style) */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 bg-neutral-900 p-2 rounded border-2 border-neutral-700 shadow-lg">
        <button
          onClick={() => handleHomeAxis('ALL')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-neutral-200 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F1] HOME ALL
        </button>
        <button
          onClick={() => klipper.sendGcode('QUAD_GANTRY_LEVEL')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-neutral-200 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F2] QGL LEVEL
        </button>
        <button
          onClick={() => klipper.sendGcode('BED_MESH_CALIBRATE')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-neutral-200 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F3] BED MESH
        </button>
        <button
          onClick={() => klipper.sendGcode('M104 S210')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-rose-300 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F4] PREHEAT NOZ
        </button>
        <button
          onClick={() => klipper.sendGcode('M140 S60')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-amber-300 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F5] PREHEAT BED
        </button>
        <button
          onClick={() => klipper.sendGcode('M107')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-cyan-300 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F6] FAN OFF
        </button>
        <button
          onClick={() => klipper.sendGcode('M84')}
          className="py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-neutral-400 border border-neutral-600 rounded font-mono font-bold text-[10px]"
        >
          [F7] MOTORS OFF
        </button>
        <button
          onClick={() => klipper.sendGcode('M112')}
          className="py-1.5 bg-rose-700 hover:bg-rose-600 active:scale-95 text-white border border-rose-500 rounded font-mono font-black text-[10px] shadow"
        >
          [F8] E-STOP
        </button>
      </div>
    </div>
  );
};
