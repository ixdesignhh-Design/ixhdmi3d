/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 3: Tektronix Lab CRT Oscilloscope (Cathode Ray Tube Phosphor)
 * Emerald & amber phosphor glow, CRT curvature/vignette frame, 1cm x 1cm graticule reticle,
 * authentic scanlines, and 60 FPS HTML5 Canvas real-time multi-channel PID & vibration waves.
 */

import React, { useRef, useEffect, useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';

interface OscilloscopeTektronixProps {
  state: PrinterState;
}

export const OscilloscopeTektronix: React.FC<OscilloscopeTektronixProps> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timeDiv, setTimeDiv] = useState<string>('50ms');
  const [activeChannel, setActiveChannel] = useState<'ALL' | 'CH1_EXT' | 'CH2_BED' | 'CH3_VEL' | 'CH4_IMU'>('ALL');
  const [phosphorMode, setPhosphorMode] = useState<'emerald' | 'amber'>('emerald');
  const [subView, setSubView] = useState<'scope' | 'encoder' | 'imu' | 'workshop' | 'terminal'>('scope');

  const stateRef = useRef(state);
  stateRef.current = state;

  // History buffer for oscilloscope traces
  const historyRef = useRef<{
    ext: number[];
    bed: number[];
    vel: number[];
    imu: number[];
  }>({
    ext: new Array(300).fill(24),
    bed: new Array(300).fill(23),
    vel: new Array(300).fill(0),
    imu: new Array(300).fill(0)
  });

  // 30 FPS CRT Phosphor Oscilloscope Canvas Render Loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let scanlineY = 0;
    let lastTime = 0;

    const render = (time: number) => {
      if (time - lastTime < 33) {
        animId = requestAnimationFrame(render);
        return;
      }
      lastTime = time;
      scanlineY = (scanlineY + 3) % canvas.height;

      const curState = stateRef.current;

      // Append latest printer state into circular buffers
      const hist = historyRef.current;
      hist.ext.push(curState.extruder.actual);
      if (hist.ext.length > 300) hist.ext.shift();

      hist.bed.push(curState.bed.actual);
      if (hist.bed.length > 300) hist.bed.shift();

      hist.vel.push(curState.limits.velocity);
      if (hist.vel.length > 300) hist.vel.shift();

      hist.imu.push(curState.imu.gx * 40);
      if (hist.imu.length > 300) hist.imu.shift();

      const w = canvas.width;
      const h = canvas.height;

      // Dark phosphor background with slight persistence fade
      ctx.fillStyle = phosphorMode === 'emerald' ? 'rgba(4, 18, 12, 0.28)' : 'rgba(20, 12, 4, 0.28)';
      ctx.fillRect(0, 0, w, h);

      // Draw 1cm x 1cm Graticule Reticle Grid
      ctx.strokeStyle = phosphorMode === 'emerald' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 1;

      const cols = 10;
      const rows = 8;
      const colStep = w / cols;
      const rowStep = h / rows;

      // Vertical lines with sub-ticks
      for (let i = 0; i <= cols; i++) {
        const x = i * colStep;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();

        // Center crosshair sub-divisions
        if (i === cols / 2) {
          for (let y = 0; y < h; y += rowStep / 5) {
            ctx.beginPath();
            ctx.moveTo(x - 3, y);
            ctx.lineTo(x + 3, y);
            ctx.stroke();
          }
        }
      }

      // Horizontal lines with sub-ticks
      for (let j = 0; j <= rows; j++) {
        const y = j * rowStep;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();

        if (j === rows / 2) {
          for (let x = 0; x < w; x += colStep / 5) {
            ctx.beginPath();
            ctx.moveTo(x, y - 3);
            ctx.lineTo(x, y + 3);
            ctx.stroke();
          }
        }
      }

      // Helper function to plot trace
      const plotTrace = (data: number[], color: string, scale: number, offset: number, glowColor: string) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 8;

        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
          const x = (i / (data.length - 1)) * w;
          const y = h - (data[i] * scale + offset);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
      };

      // Channel 1: Extruder PID actual (Emerald)
      if (activeChannel === 'ALL' || activeChannel === 'CH1_EXT') {
        plotTrace(
          hist.ext,
          phosphorMode === 'emerald' ? '#34d399' : '#fbbf24',
          0.8,
          30,
          phosphorMode === 'emerald' ? '#10b981' : '#f59e0b'
        );
      }

      // Channel 2: Bed PID actual (Amber/Cyan)
      if (activeChannel === 'ALL' || activeChannel === 'CH2_BED') {
        plotTrace(hist.bed, '#38bdf8', 1.2, 30, '#0284c7');
      }

      // Channel 3: Toolhead velocity
      if (activeChannel === 'ALL' || activeChannel === 'CH3_VEL') {
        plotTrace(hist.vel, '#a855f7', 0.4, 60, '#9333ea');
      }

      // Channel 4: IMU resonance / noise waveform
      if (activeChannel === 'ALL' || activeChannel === 'CH4_IMU') {
        plotTrace(hist.imu, '#f43f5e', 0.8, h / 2, '#e11d48');
      }

      // CRT Scanline Raster sweep
      ctx.fillStyle = phosphorMode === 'emerald' ? 'rgba(52, 211, 153, 0.08)' : 'rgba(251, 191, 36, 0.08)';
      ctx.fillRect(0, scanlineY, w, 2);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activeChannel, phosphorMode]);

  return (
    <div
      id="tektronix-oscilloscope-root"
      className="w-full h-full p-2 sm:p-3 bg-neutral-950 text-neutral-200 flex flex-col justify-between overflow-hidden select-none border-4 border-neutral-800 shadow-2xl relative"
    >
      {/* Scope Header / Model Tag */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-900 border-2 border-neutral-700 rounded-lg shadow-inner">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-black tracking-widest text-emerald-400">
            TEKTRONIX 2465B LAB OSCILLOSCOPE
          </span>
          <span className="text-[10px] font-mono bg-neutral-800 px-2 py-0.5 rounded text-neutral-400 border border-neutral-700">
            4-CH DUAL TIME BASE 400 MHz
          </span>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-black p-0.5 rounded-lg border border-neutral-800">
          {[
            { id: 'scope', label: 'CRT Phosphor' },
            { id: 'encoder', label: 'GC9A01 Dial' },
            { id: 'imu', label: 'IMU Lab' },
            { id: 'workshop', label: 'Workshop' },
            { id: 'terminal', label: 'Terminal' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setSubView(tab.id as typeof subView);
              }}
              className={`px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
                subView === tab.id
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/40'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 my-2 overflow-hidden">
        {/* Left Side: CRT Screen / Main Viewport */}
        <div className="lg:col-span-8 flex flex-col justify-between overflow-hidden">
          {subView === 'scope' ? (
            <div className="relative flex-1 bg-black rounded-2xl border-4 border-neutral-800 p-2 shadow-2xl overflow-hidden flex flex-col justify-between">
              {/* CRT Tube Vignette & Convex Curvature Glass Overlay */}
              <div className="absolute inset-0 pointer-events-none rounded-2xl shadow-[inset_0_0_80px_rgba(0,0,0,0.9)] z-10 border border-white/5" />

              {/* Top CRT On-Screen Display (OSD) Readings */}
              <div className="relative z-20 flex items-center justify-between font-mono text-[11px] px-3 pt-1 text-emerald-400">
                <div className="flex gap-4">
                  <span>CH1(EXT): <strong>{state.extruder.actual.toFixed(1)}°C</strong> ({state.extruder.target}°C)</span>
                  <span className="text-sky-400">CH2(BED): <strong>{state.bed.actual.toFixed(1)}°C</strong> ({state.bed.target}°C)</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-purple-400">CH3(VEL): <strong>{state.limits.velocity} mm/s</strong></span>
                  <span className="text-rose-400">CH4(IMU): <strong>{state.imu.peakG.toFixed(2)} G</strong></span>
                </div>
              </div>

              {/* 60 FPS HTML5 Canvas */}
              <div className="flex-1 relative my-1 overflow-hidden rounded-lg flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={320}
                  className="w-full h-full block rounded"
                />
              </div>

              {/* Bottom CRT OSD Readings */}
              <div className="relative z-20 flex items-center justify-between font-mono text-[10px] px-3 pb-1 text-neutral-400">
                <span>TIME/DIV: <strong className="text-white">{timeDiv}</strong></span>
                <span>VOLTS/DIV: <strong className="text-white">10 mV</strong></span>
                <span>TRIGGER: <strong className="text-emerald-400">AUTO / CH1 POS</strong></span>
                <span>Z-OFFSET: <strong className="text-white">{state.zOffset.toFixed(3)} mm</strong></span>
              </div>
            </div>
          ) : subView === 'encoder' ? (
            <Gc9a01Encoder state={state} />
          ) : subView === 'imu' ? (
            <ImuVibrationLab state={state} />
          ) : subView === 'workshop' ? (
            <WorkshopTools state={state} />
          ) : (
            <GCodeTerminal state={state} />
          )}
        </div>

        {/* Right Side: Tektronix Physical Hardware Dial Control Console */}
        <div className="lg:col-span-4 bg-neutral-900 p-3 rounded-xl border-2 border-neutral-700 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between border-b-2 border-neutral-800 pb-1.5">
            <span className="font-mono text-xs font-black text-amber-400 tracking-wider">
              TIMEBASE & CHANNEL DIALS
            </span>
            <span className="font-mono text-[10px] text-neutral-500">TEK INSTRUMENTS</span>
          </div>

          {/* Phosphor Mode Selector */}
          <div className="flex items-center justify-between bg-black p-2 rounded-lg border border-neutral-800 my-1">
            <span className="text-[10px] font-mono text-neutral-400">PHOSPHOR EMISSION:</span>
            <div className="flex gap-1">
              <button
                onClick={() => {
                  soundSynth.playMembraneSnap();
                  setPhosphorMode('emerald');
                }}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  phosphorMode === 'emerald' ? 'bg-emerald-500 text-black shadow-sm shadow-emerald-500/50' : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                P31 EMERALD
              </button>
              <button
                onClick={() => {
                  soundSynth.playMembraneSnap();
                  setPhosphorMode('amber');
                }}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                  phosphorMode === 'amber' ? 'bg-amber-500 text-black shadow-sm shadow-amber-500/50' : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                P19 AMBER
              </button>
            </div>
          </div>

          {/* Channel Selector */}
          <div className="flex flex-col gap-1 my-1">
            <span className="text-[10px] font-mono text-neutral-400">ACTIVE TRACE SELECTOR:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'ALL', label: 'ALL 4 TRACES', color: 'text-white' },
                { id: 'CH1_EXT', label: 'CH1 EXTRUDER', color: 'text-emerald-400' },
                { id: 'CH2_BED', label: 'CH2 BED', color: 'text-sky-400' },
                { id: 'CH3_VEL', label: 'CH3 VELOCITY', color: 'text-purple-400' },
                { id: 'CH4_IMU', label: 'CH4 IMU NOISE', color: 'text-rose-400' }
              ].map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    soundSynth.playMembraneSnap();
                    setActiveChannel(ch.id as typeof activeChannel);
                  }}
                  className={`px-2 py-1 text-[10px] font-mono font-bold rounded border ${
                    activeChannel === ch.id
                      ? 'bg-neutral-800 border-emerald-500 shadow-sm'
                      : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                  } ${ch.color}`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          {/* TIME/DIV Dials */}
          <div className="flex flex-col gap-1 my-1">
            <span className="text-[10px] font-mono text-neutral-400">TIME / DIV SWEEP:</span>
            <div className="grid grid-cols-5 gap-1">
              {['10ms', '50ms', '100ms', '500ms', '1s'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    soundSynth.playEncoderTick(true);
                    setTimeDiv(t);
                  }}
                  className={`py-1 text-[10px] font-mono font-bold rounded border ${
                    timeDiv === t ? 'bg-amber-500 text-black border-amber-400' : 'bg-neutral-950 text-neutral-400 border-neutral-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Laboratory Action Triggers */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t-2 border-neutral-800">
            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.sendGcode('G28');
              }}
              className="py-2 bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono font-bold text-xs rounded border border-emerald-700/60 shadow"
            >
              CALIBRATE ZERO [G28]
            </button>
            <button
              onClick={() => {
                soundSynth.playRelayClick(true);
                klipper.sendGcode('TEST_RESONANCES AXIS=X');
              }}
              className="py-2 bg-neutral-800 hover:bg-neutral-700 text-cyan-300 font-mono font-bold text-xs rounded border border-cyan-700/60 shadow"
            >
              TRIGGER IMU SWEEP
            </button>
          </div>
        </div>
      </div>

      {/* Lab Bottom Status Line */}
      <div className="flex items-center justify-between px-3 py-1 bg-black text-[10px] font-mono text-neutral-400 rounded border border-neutral-800">
        <span>TEKTRONIX GPIB IEEE-488 INTERFACE: <strong className="text-emerald-400">SYNCED</strong></span>
        <span>KLIPPER HOST STATUS: <strong className="text-cyan-400">{state.connected ? 'MOONRAKER WS' : 'SIMULATED KERNEL'}</strong></span>
        <span>ACQUISITION: <strong className="text-white">60.0 FPS REALTIME</strong></span>
      </div>
    </div>
  );
};
