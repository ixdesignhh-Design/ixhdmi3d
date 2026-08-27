/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * IMU & Vibration Telemetry Lab
 * Real-time Artificial Horizon (Roll & Pitch Gantry Skew), 3-Axis G-Force Vector,
 * and 60 FPS HTML5 Canvas Resonance Spectrum / Input Shaper Analysis (0-150 Hz).
 */

import React, { useRef, useEffect, useState } from 'react';
import { PrinterState } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { useAppTheme } from '../../context/ThemeContext';

interface ImuVibrationLabProps {
  state: PrinterState;
}

export const ImuVibrationLab: React.FC<ImuVibrationLabProps> = ({ state }) => {
  const { themeStyles } = useAppTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeAxis, setActiveAxis] = useState<'X' | 'Y'>('X');
  const [testing, setTesting] = useState<boolean>(false);

  // 60 FPS Input Shaper Frequency Spectrum Canvas Rendering
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timeOffset = 0;

    const render = () => {
      timeOffset += 0.05;
      const width = canvas.width;
      const height = canvas.height;

      // Dark background
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(0, 0, width, height);

      // Grid Lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;

      // Vertical freq grid (0 to 150 Hz)
      const freqStep = 25; // 25 Hz steps
      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      for (let f = 0; f <= 150; f += freqStep) {
        const x = (f / 150) * (width - 40) + 30;
        ctx.beginPath();
        ctx.moveTo(x, 10);
        ctx.lineTo(x, height - 20);
        ctx.stroke();
        ctx.fillText(`${f}Hz`, x - 10, height - 8);
      }

      // Horizontal PSD grid (0 to 100 dB)
      for (let p = 0; p <= 100; p += 25) {
        const y = height - 20 - (p / 100) * (height - 30);
        ctx.beginPath();
        ctx.moveTo(30, y);
        ctx.lineTo(width - 10, y);
        ctx.stroke();
        ctx.fillText(`${p}`, 8, y + 3);
      }

      // Shaper Filter Bands (MZV, EI, 2HUMP_EI, 3HUMP_EI)
      const peakFreq = activeAxis === 'X' ? 48.5 : 39.2;
      const peakX = (peakFreq / 150) * (width - 40) + 30;

      // Highlight recommended shaper window
      ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
      ctx.fillRect(peakX - 25, 10, 50, height - 30);
      ctx.strokeStyle = '#06b6d4';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(peakX, 10);
      ctx.lineTo(peakX, height - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Main Resonance Curve
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = activeAxis === 'X' ? '#38bdf8' : '#a855f7';

      for (let px = 0; px <= width - 40; px++) {
        const f = (px / (width - 40)) * 150;
        // Mathematical Lorentzian resonance peak + high-frequency noise
        const diff = f - peakFreq;
        const gamma = 7.0; // peak width
        const lorentzian = 80 / (1 + (diff / gamma) ** 2);
        const secondary = 35 / (1 + ((f - peakFreq * 2.1) / 12) ** 2);
        const noise = Math.sin(f * 0.4 + timeOffset) * 2.5 + (Math.random() * 1.5);
        const psd = Math.max(5, lorentzian + secondary + noise + (testing ? Math.sin(timeOffset * 10) * 15 : 0));

        const x = px + 30;
        const y = height - 20 - (psd / 100) * (height - 30);

        if (px === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Peak Label Tag
      ctx.fillStyle = activeAxis === 'X' ? '#38bdf8' : '#a855f7';
      ctx.fillText(`Peak: ${peakFreq} Hz (${activeAxis === 'X' ? 'MZV' : '2HUMP_EI'})`, peakX - 25, 24);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeAxis, testing]);

  const runResonanceTest = (axis: 'X' | 'Y', calibrate: boolean = false) => {
    soundSynth.playRelayClick(true);
    setTesting(true);
    const cmd = calibrate ? `SHAPER_CALIBRATE AXIS=${axis}` : `TEST_RESONANCES AXIS=${axis}`;
    klipper.sendGcode(cmd);

    setTimeout(() => {
      setTesting(false);
    }, 2500);
  };

  return (
    <div id="imu-vibration-lab" className={`flex flex-col gap-3 p-3 ${themeStyles.cardBg} ${themeStyles.bodyText} h-full overflow-hidden select-none transition-colors duration-300`}>
      {/* Header */}
      <div className={`flex items-center justify-between border-b ${themeStyles.borderColor} pb-2`}>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className={`font-mono text-xs font-bold ${themeStyles.accentText} tracking-wider`}>IMU ADXL345 LAB</span>
          <span className={`text-[10px] font-mono ${themeStyles.badge} px-1.5 py-0.5`}>3200 Hz SPI</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            id="shaper-tab-x"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveAxis('X');
            }}
            className={`px-2.5 py-1 text-xs font-mono font-bold transition-all ${
              activeAxis === 'X' ? themeStyles.activeTab : themeStyles.inactiveTab
            }`}
          >
            Axis X
          </button>
          <button
            id="shaper-tab-y"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveAxis('Y');
            }}
            className={`px-2.5 py-1 text-xs font-mono font-bold transition-all ${
              activeAxis === 'Y' ? themeStyles.activeTab : themeStyles.inactiveTab
            }`}
          >
            Axis Y
          </button>
        </div>
      </div>

      {/* Top Grid: Artificial Horizon & Vector Accelerometer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {/* Artificial Horizon (Attitude Indicator & Dual-Z Skew) */}
        <div className="flex flex-col bg-neutral-950 p-2.5 rounded-lg border border-neutral-800">
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1.5">
            <span className="text-cyan-300 font-bold">ARTIFICIAL HORIZON</span>
            <span>SKEW: {state.imu.skewAngle.toFixed(3)}°</span>
          </div>

          <div className="relative w-full h-28 bg-sky-950/40 rounded-lg overflow-hidden border border-neutral-800 flex items-center justify-center">
            {/* Horizon Sky/Ground Split with Roll & Pitch */}
            <div
              className="absolute w-[200%] h-[200%] transition-transform duration-75 ease-out flex flex-col"
              style={{
                transform: `rotate(${state.imu.roll * 20}deg) translateY(${state.imu.pitch * 30}px)`
              }}
            >
              <div className="w-full h-1/2 bg-gradient-to-b from-sky-900/60 to-sky-700/50" />
              <div className="w-full h-1/2 bg-gradient-to-b from-amber-900/60 to-amber-950/80 border-t border-amber-400/80" />
            </div>

            {/* Pitch Ladder Graticule */}
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-0.5 bg-white/40" />
              <div className="w-8 h-0.5 bg-white/30" />
              <div className="w-16 h-0.5 bg-amber-400 shadow-sm" />
              <div className="w-8 h-0.5 bg-white/30" />
              <div className="w-12 h-0.5 bg-white/40" />
            </div>

            {/* Fixed Aircraft Reticle */}
            <div className="absolute w-8 h-8 pointer-events-none flex items-center justify-center">
              <div className="w-2 h-2 rounded-full border-2 border-yellow-400 bg-black/50" />
              <div className="absolute w-6 h-0.5 bg-yellow-400 -left-4" />
              <div className="absolute w-6 h-0.5 bg-yellow-400 -right-4" />
            </div>
          </div>

          <div className="flex justify-between text-[9px] font-mono text-neutral-400 mt-1.5">
            <span>ROLL: {(state.imu.roll * 10).toFixed(2)}°</span>
            <span>PITCH: {(state.imu.pitch * 10).toFixed(2)}°</span>
            <span className="text-emerald-400">FRAME OK</span>
          </div>
        </div>

        {/* 3-Axis Vector Accelerometer */}
        <div className="flex flex-col bg-neutral-950 p-2.5 rounded-lg border border-neutral-800">
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1.5">
            <span className="text-cyan-300 font-bold">3-AXIS G-FORCE VECTOR</span>
            <span className="text-amber-400 font-mono">PEAK: {state.imu.peakG.toFixed(2)} G</span>
          </div>

          <div className="flex flex-col gap-2 justify-center h-28">
            {/* Gx Bar */}
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="w-5 text-sky-400 font-bold">Gx</span>
              <div className="flex-1 h-3 bg-neutral-900 rounded overflow-hidden relative">
                <div
                  className="h-full bg-sky-500 transition-all duration-75"
                  style={{
                    width: `${Math.min(100, Math.abs(state.imu.gx) * 50)}%`,
                    marginLeft: state.imu.gx < 0 ? '0' : '50%'
                  }}
                />
              </div>
              <span className="w-12 text-right">{state.imu.gx.toFixed(2)} G</span>
            </div>

            {/* Gy Bar */}
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="w-5 text-purple-400 font-bold">Gy</span>
              <div className="flex-1 h-3 bg-neutral-900 rounded overflow-hidden relative">
                <div
                  className="h-full bg-purple-500 transition-all duration-75"
                  style={{
                    width: `${Math.min(100, Math.abs(state.imu.gy) * 50)}%`,
                    marginLeft: state.imu.gy < 0 ? '0' : '50%'
                  }}
                />
              </div>
              <span className="w-12 text-right">{state.imu.gy.toFixed(2)} G</span>
            </div>

            {/* Gz Bar */}
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="w-5 text-emerald-400 font-bold">Gz</span>
              <div className="flex-1 h-3 bg-neutral-900 rounded overflow-hidden relative">
                <div
                  className="h-full bg-emerald-500 transition-all duration-75"
                  style={{
                    width: `${Math.min(100, (state.imu.gz / 2) * 100)}%`
                  }}
                />
              </div>
              <span className="w-12 text-right">{state.imu.gz.toFixed(2)} G</span>
            </div>
          </div>

          <div className="flex justify-between text-[9px] font-mono text-neutral-400 mt-1.5">
            <span>RMS Jitter: {state.imu.vibrationRms.toFixed(3)} mm/s</span>
            <span className="text-cyan-400 font-semibold">ADXL ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Resonance Spectrogram Canvas (Input Shaper Analysis) */}
      <div className="flex-1 flex flex-col bg-neutral-950 p-2.5 rounded-lg border border-neutral-800 min-h-[140px]">
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
          <span className="text-cyan-300 font-bold">RESONANCE SPECTRUM (PSD vs FREQUENCY)</span>
          <span className="text-neutral-400">0 – 150 Hz</span>
        </div>

        <div className="flex-1 relative w-full h-full min-h-[100px] overflow-hidden rounded border border-neutral-900">
          <canvas
            ref={canvasRef}
            width={480}
            height={130}
            className="w-full h-full block"
          />
        </div>
      </div>

      {/* Automated Resonance Test Triggers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-neutral-800">
        <button
          id="btn-test-res-x"
          onClick={() => runResonanceTest('X', false)}
          disabled={testing}
          className="px-2 py-1.5 text-[11px] font-mono font-bold bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-sky-300 border border-sky-600/40 rounded transition-all disabled:opacity-50"
        >
          TEST RESONANCES X
        </button>
        <button
          id="btn-test-res-y"
          onClick={() => runResonanceTest('Y', false)}
          disabled={testing}
          className="px-2 py-1.5 text-[11px] font-mono font-bold bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-purple-300 border border-purple-600/40 rounded transition-all disabled:opacity-50"
        >
          TEST RESONANCES Y
        </button>
        <button
          id="btn-calibrate-shaper-x"
          onClick={() => runResonanceTest('X', true)}
          disabled={testing}
          className="px-2 py-1.5 text-[11px] font-mono font-bold bg-sky-950 hover:bg-sky-900 active:scale-95 text-sky-200 border border-sky-500/60 rounded transition-all disabled:opacity-50"
        >
          CALIBRATE SHAPER X
        </button>
        <button
          id="btn-calibrate-shaper-y"
          onClick={() => runResonanceTest('Y', true)}
          disabled={testing}
          className="px-2 py-1.5 text-[11px] font-mono font-bold bg-purple-950 hover:bg-purple-900 active:scale-95 text-purple-200 border border-purple-500/60 rounded transition-all disabled:opacity-50"
        >
          CALIBRATE SHAPER Y
        </button>
      </div>
    </div>
  );
};
