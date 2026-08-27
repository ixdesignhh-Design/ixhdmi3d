/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Virtual GC9A01 Circular Display Emulator with Physical Rotary Touch Bezel
 * Touch & drag polar angle tracking (Math.atan2) with EC11 detent tick synth.
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';

interface Gc9a01EncoderProps {
  state: PrinterState;
  compact?: boolean;
}

type Axis = 'X' | 'Y' | 'Z' | 'E' | 'BABY_Z';

export const Gc9a01Encoder: React.FC<Gc9a01EncoderProps> = ({ state, compact = false }) => {
  const [selectedAxis, setSelectedAxis] = useState<Axis>('X');
  const [stepSize, setStepSize] = useState<number>(1.0);
  const [bezelAngle, setBezelAngle] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [pulseCenter, setPulseCenter] = useState<boolean>(false);

  const dialRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumulatedAngleRef = useRef<number>(0);

  const STEP_DETENT_DEG = 15; // 15 degrees per encoder pulse

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const currentAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    lastAngleRef.current = currentAngle;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dialRef.current || lastAngleRef.current === null) return;

    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const currentAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;

    let delta = currentAngle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    lastAngleRef.current = currentAngle;
    setBezelAngle((prev) => (prev + delta) % 360);

    accumulatedAngleRef.current += delta;

    if (Math.abs(accumulatedAngleRef.current) >= STEP_DETENT_DEG) {
      const steps = Math.trunc(accumulatedAngleRef.current / STEP_DETENT_DEG);
      accumulatedAngleRef.current -= steps * STEP_DETENT_DEG;

      const isCW = steps > 0;
      soundSynth.playEncoderTick(isCW);

      const moveDist = steps * stepSize;
      if (selectedAxis === 'BABY_Z') {
        const babyStep = (steps * (stepSize > 0.1 ? 0.01 : stepSize)).toFixed(4);
        klipper.sendGcode(`SET_GCODE_OFFSET Z_ADJUST=${babyStep}`);
      } else {
        klipper.jogRelative(selectedAxis, moveDist, selectedAxis === 'Z' ? 1200 : 6000);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setIsDragging(false);
    lastAngleRef.current = null;
  };

  const handleCenterClick = useCallback(() => {
    soundSynth.playRelayClick(true);
    setPulseCenter(true);
    setTimeout(() => setPulseCenter(false), 200);

    if (selectedAxis === 'BABY_Z') {
      klipper.sendGcode('SET_GCODE_OFFSET Z=0.000');
    } else {
      klipper.sendGcode(`G28 ${selectedAxis}`);
    }
  }, [selectedAxis]);

  const stepOptions = selectedAxis === 'BABY_Z'
    ? [0.005, 0.01, 0.05, 0.1]
    : [0.1, 1.0, 10.0, 50.0];

  useEffect(() => {
    if (selectedAxis === 'BABY_Z' && stepSize > 0.1) {
      setStepSize(0.01);
    }
  }, [selectedAxis, stepSize]);

  return (
    <div id="gc9a01-encoder-container" className="flex flex-col items-center justify-between p-3 bg-neutral-900 border border-neutral-700/80 rounded-xl text-neutral-200 select-none shadow-2xl h-full w-full">
      {/* Axis & Step Selector Header */}
      <div className="w-full flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-neutral-800">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-mono tracking-widest text-cyan-400 font-bold uppercase">GC9A01 DIAL</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-300 font-mono border border-cyan-800/60">EC11 360°</span>
        </div>

        {/* Axis Buttons */}
        <div className="flex items-center bg-black/60 p-0.5 rounded-lg border border-neutral-800">
          {(['X', 'Y', 'Z', 'E', 'BABY_Z'] as Axis[]).map((ax) => (
            <button
              key={ax}
              id={`encoder-axis-${ax}`}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setSelectedAxis(ax);
              }}
              className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded transition-all ${
                selectedAxis === ax
                  ? 'bg-cyan-500 text-black shadow-sm shadow-cyan-500/50'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              {ax === 'BABY_Z' ? 'Z-BABY' : ax}
            </button>
          ))}
        </div>
      </div>

      {/* Center Knurled Bezel & 1.28" IPS Screen */}
      <div className="relative my-auto flex items-center justify-center p-2">
        {/* Outer Knurled Ring with Touch Interceptor */}
        <div
          ref={dialRef}
          id="gc9a01-rotary-bezel"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            transform: `rotate(${bezelAngle}deg)`,
            touchAction: 'none'
          }}
          className={`relative rounded-full cursor-grab active:cursor-grabbing transition-transform duration-75 ease-out shadow-2xl flex items-center justify-center border-4 border-neutral-700 bg-neutral-950 ${
            compact ? 'w-48 h-48' : 'w-56 h-56 sm:w-64 sm:h-64'
          }`}
        >
          {/* Knurled Ridges (SVG Circular Marks) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 200 200">
            {Array.from({ length: 24 }).map((_, i) => {
              const rad = (i * 15 * Math.PI) / 180;
              const x1 = 100 + Math.cos(rad) * 90;
              const y1 = 100 + Math.sin(rad) * 90;
              const x2 = 100 + Math.cos(rad) * 98;
              const y2 = 100 + Math.sin(rad) * 98;
              const isMajor = i % 6 === 0;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMajor ? '#06b6d4' : '#525252'}
                  strokeWidth={isMajor ? 3 : 1.5}
                />
              );
            })}
            <circle cx="100" cy="100" r="88" fill="none" stroke="#262626" strokeWidth="2" />
          </svg>
        </div>

        {/* Center Display (1.28" 240x240 Round IPS Simulation) */}
        <div
          id="gc9a01-screen-face"
          onClick={handleCenterClick}
          className={`absolute rounded-full overflow-hidden flex flex-col items-center justify-center text-center p-4 bg-black border-2 transition-all cursor-pointer ${
            pulseCenter ? 'border-cyan-400 scale-95 shadow-lg shadow-cyan-500/50' : 'border-neutral-800 hover:border-neutral-600'
          } ${compact ? 'w-36 h-36' : 'w-44 h-44 sm:w-48 sm:h-48'}`}
        >
          {/* Round Screen Content */}
          <div className="flex flex-col items-center justify-center h-full w-full pointer-events-none">
            <span className="text-[9px] font-mono tracking-wider text-cyan-400 uppercase font-semibold">
              {selectedAxis === 'BABY_Z' ? 'BABYSTEP' : `AXIS ${selectedAxis}`}
            </span>

            {/* Main Value Display */}
            <div className="my-0.5">
              <span className="text-xl sm:text-2xl font-mono font-black text-white tracking-tight">
                {selectedAxis === 'BABY_Z'
                  ? `${state.zOffset >= 0 ? '+' : ''}${state.zOffset.toFixed(3)}`
                  : selectedAxis === 'X'
                  ? state.toolhead.x.toFixed(2)
                  : selectedAxis === 'Y'
                  ? state.toolhead.y.toFixed(2)
                  : selectedAxis === 'Z'
                  ? state.toolhead.z.toFixed(2)
                  : state.toolhead.e.toFixed(1)}
              </span>
              <span className="text-[10px] text-neutral-400 font-mono ml-0.5">mm</span>
            </div>

            {/* Quick Stats Grid inside Round Gauge */}
            <div className="flex items-center justify-center gap-2 text-[9px] font-mono text-neutral-400 border-t border-neutral-800/80 pt-1 w-4/5">
              <div className="text-rose-400">
                E: <span className="text-white font-bold">{state.extruder.actual.toFixed(0)}°</span>
              </div>
              <div className="text-amber-400">
                B: <span className="text-white font-bold">{state.bed.actual.toFixed(0)}°</span>
              </div>
            </div>

            <div className="mt-1 text-[8px] font-mono text-cyan-300/80 bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-900/50">
              STEP: ±{stepSize} mm
            </div>
          </div>
        </div>
      </div>

      {/* Step Multiplier Pills */}
      <div className="w-full flex items-center justify-between gap-1 pt-2 border-t border-neutral-800">
        <span className="text-[10px] font-mono text-neutral-400">Step:</span>
        <div className="flex items-center gap-1">
          {stepOptions.map((sz) => (
            <button
              key={sz}
              id={`encoder-step-${sz}`}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setStepSize(sz);
              }}
              className={`px-2 py-1 text-[10px] font-mono font-bold rounded border transition-colors ${
                stepSize === sz
                  ? 'bg-neutral-800 text-cyan-300 border-cyan-500/60 shadow-sm'
                  : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-white'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
        <button
          id="encoder-home-btn"
          onClick={handleCenterClick}
          title="Click to Home Axis or Reset Babystep"
          className="px-2 py-1 text-[10px] font-mono bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/50 rounded font-bold transition-all"
        >
          {selectedAxis === 'BABY_Z' ? 'ZERO' : 'HOME'}
        </button>
      </div>
    </div>
  );
};
