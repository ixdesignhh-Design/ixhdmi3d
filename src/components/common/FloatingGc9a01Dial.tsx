/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Floating Emulated GC9A01 240x240 Circular Display with Virtual Rotation Knob & D-Pad
 */

import React, { useState, useRef } from 'react';
import { PrinterState } from '../../types';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import {
  RotateCw,
  RotateCcw,
  Gauge,
  Thermometer,
  Activity,
  Compass,
  X,
  Minus,
  Move,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Disc
} from 'lucide-react';

interface Props {
  state: PrinterState;
  onClose: () => void;
}

export const FloatingGc9a01Dial: React.FC<Props> = ({ state, onClose }) => {
  const [mode, setMode] = useState<'speed' | 'temps' | 'imu' | 'progress'>('speed');
  const [knobRotation, setKnobRotation] = useState<number>(0);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 20, y: 80 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handlePointerDownDrag = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setPosition({
      x: Math.max(10, Math.min(window.innerWidth - 300, e.clientX - dragStartRef.current.x)),
      y: Math.max(10, Math.min(window.innerHeight - 200, e.clientY - dragStartRef.current.y))
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const rotateKnob = (delta: number) => {
    soundSynth.playDeepClick();
    setKnobRotation((prev) => (prev + delta * 30) % 360);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className={`fixed z-50 transition-shadow ${
        isMinimized ? 'w-64' : 'w-80'
      } bg-neutral-950/95 border-2 border-neutral-700 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.8)] backdrop-blur-md overflow-hidden select-none font-mono`}
    >
      {/* Header / Drag Handle */}
      <div
        onPointerDown={handlePointerDownDrag}
        className="flex items-center justify-between p-2.5 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 border-b border-neutral-700 cursor-move"
      >
        <div className="flex items-center gap-2">
          <Disc className="w-4 h-4 text-cyan-400 animate-spin" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            GC9A01 240×240 DIAL
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setIsMinimized(!isMinimized);
            }}
            className="p-1 hover:bg-neutral-700 rounded text-neutral-400 hover:text-white"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              onClose();
            }}
            className="p-1 hover:bg-red-900 rounded text-neutral-400 hover:text-red-300"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="p-4 flex flex-col items-center gap-4">
          {/* Virtual 240x240 Circular Display with Dynamic Rotation */}
          <div className="relative w-48 h-48 rounded-full bg-black border-4 border-neutral-700 shadow-[inset_0_0_20px_rgba(0,0,0,0.9),0_0_15px_rgba(6,182,212,0.3)] flex items-center justify-center overflow-hidden">
            {/* Screen Glass Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none rounded-full" />

            {/* Rotatable content container controlled by virtual knob */}
            <div
              className="w-full h-full flex flex-col items-center justify-center p-3 text-center transition-transform duration-200"
              style={{ transform: `rotate(${knobRotation}deg)` }}
            >
              {mode === 'speed' && (
                <div className="flex flex-col items-center">
                  <Gauge className="w-6 h-6 text-cyan-400 mb-1 animate-pulse" />
                  <div className="text-2xl font-black text-white">
                    {Math.round(state.limits.velocity || 300)}
                  </div>
                  <div className="text-[10px] text-cyan-400 uppercase font-bold tracking-widest">
                    MM/S SPEED
                  </div>
                  <div className="text-[9px] text-neutral-400 mt-1">
                    FEED: {Math.round((state.gcodeMove.speed_factor || 1) * 100)}%
                  </div>
                </div>
              )}

              {mode === 'temps' && (
                <div className="flex flex-col items-center">
                  <Thermometer className="w-6 h-6 text-rose-500 mb-1" />
                  <div className="text-lg font-black text-rose-400">
                    {state.extruder.actual.toFixed(1)}°C
                  </div>
                  <div className="text-[9px] text-neutral-400">
                    TARGET: {state.extruder.target}°C
                  </div>
                  <div className="w-16 h-0.5 bg-neutral-700 my-1" />
                  <div className="text-sm font-bold text-amber-400">
                    BED: {state.bed.actual.toFixed(1)}°C
                  </div>
                </div>
              )}

              {mode === 'imu' && (
                <div className="flex flex-col items-center">
                  <Compass className="w-6 h-6 text-emerald-400 mb-1" />
                  <div className="text-xl font-black text-emerald-400">
                    {state.imu.peakG.toFixed(2)} G
                  </div>
                  <div className="text-[9px] text-neutral-400">IMU VIBRATION</div>
                  <div className="text-[8px] text-neutral-500 mt-1">
                    RMS: {state.imu.vibrationRms.toFixed(2)} mm/s
                  </div>
                </div>
              )}

              {mode === 'progress' && (
                <div className="flex flex-col items-center">
                  <Activity className="w-6 h-6 text-purple-400 mb-1" />
                  <div className="text-2xl font-black text-purple-300">
                    {Math.round((state.printStats.progress || 0) * 100)}%
                  </div>
                  <div className="text-[9px] text-neutral-400 uppercase">
                    LAYER {state.printStats.current_layer}/{state.printStats.total_layers}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-lg border border-neutral-800 text-[10px]">
            {[
              { id: 'speed', label: 'SPEED' },
              { id: 'temps', label: 'TEMPS' },
              { id: 'imu', label: 'IMU' },
              { id: 'progress', label: 'PRINT' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setMode(m.id as any);
                }}
                className={`px-2 py-1 rounded font-bold transition-all ${
                  mode === m.id ? 'bg-cyan-600 text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Virtual Knob Controls & D-Pad */}
          <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-neutral-800">
            {/* Rotation Knob Buttons */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] text-neutral-500 font-bold">KNOB ROTATE</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => rotateKnob(-1)}
                  className="p-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded-lg text-cyan-400 active:scale-95 shadow"
                  title="Obróć w lewo"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => rotateKnob(1)}
                  className="p-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded-lg text-cyan-400 active:scale-95 shadow"
                  title="Obróć w prawo"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* D-Pad Buttons */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[9px] text-neutral-500 font-bold">D-PAD JOG</span>
              <div className="grid grid-cols-3 gap-1">
                <div />
                <button
                  onClick={() => klipper.jog('Y', 10)}
                  className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded flex items-center justify-center text-white active:scale-95"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <div />

                <button
                  onClick={() => klipper.jog('X', -10)}
                  className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded flex items-center justify-center text-white active:scale-95"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => klipper.sendGcode('G28')}
                  className="w-7 h-7 bg-cyan-950 border border-cyan-500/50 rounded flex items-center justify-center text-cyan-300 text-[9px] font-bold active:scale-95"
                >
                  G28
                </button>
                <button
                  onClick={() => klipper.jog('X', 10)}
                  className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded flex items-center justify-center text-white active:scale-95"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <div />
                <button
                  onClick={() => klipper.jog('Y', -10)}
                  className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded flex items-center justify-center text-white active:scale-95"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <div />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
