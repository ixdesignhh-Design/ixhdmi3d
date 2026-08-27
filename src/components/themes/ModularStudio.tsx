/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 4: Modular Freeform Studio (Drag & Drop Floating Windows)
 * Movable, draggable cassettes (DRO, Thermal, GC9A01, IMU Lab, Workshop, Media & AI Hub, Terminal)
 * with multi-touch & pointer drag support, boundary constraints, z-index elevation, and minimize/maximize.
 */

import React, { useState, useRef } from 'react';
import { PrinterState, ModularWindow } from '../../types';
import { soundSynth } from '../../audio/synth';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';
import { MediaHub } from '../modules/MediaHub';
import { klipper } from '../../services/klipperMoonraker';

interface ModularStudioProps {
  state: PrinterState;
}

const INITIAL_WINDOWS: ModularWindow[] = [
  { id: 'dro', title: 'DRO Motion Controller', icon: '🎛️', x: 20, y: 50, width: 340, height: 260, zIndex: 10, minimized: false, maximized: false },
  { id: 'gc9a01', title: 'GC9A01 Rotary Dial', icon: '🔄', x: 380, y: 50, width: 320, height: 380, zIndex: 11, minimized: false, maximized: false },
  { id: 'thermal', title: 'Thermal & Fans', icon: '🔥', x: 20, y: 320, width: 340, height: 240, zIndex: 12, minimized: false, maximized: false },
  { id: 'imu', title: 'IMU & Vibration Lab', icon: '📊', x: 720, y: 50, width: 440, height: 420, zIndex: 13, minimized: false, maximized: false },
  { id: 'workshop', title: 'Workshop & Screws Tilt', icon: '🛠️', x: 380, y: 440, width: 480, height: 340, zIndex: 14, minimized: true, maximized: false },
  { id: 'media', title: 'Media & Gemini AI Hub', icon: '✨', x: 220, y: 80, width: 560, height: 420, zIndex: 15, minimized: true, maximized: false },
  { id: 'terminal', title: 'G-Code Terminal', icon: '💻', x: 860, y: 480, width: 420, height: 280, zIndex: 16, minimized: true, maximized: false }
];

export const ModularStudio: React.FC<ModularStudioProps> = ({ state }) => {
  const [windows, setWindows] = useState<ModularWindow[]>(INITIAL_WINDOWS);
  const [topZ, setTopZ] = useState<number>(20);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const bringToFront = (id: string) => {
    soundSynth.playMembraneSnap();
    const newZ = topZ + 1;
    setTopZ(newZ);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: newZ, minimized: false } : w))
    );
  };

  const toggleMinimize = (id: string) => {
    soundSynth.playMembraneSnap();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  };

  const toggleMaximize = (id: string) => {
    soundSynth.playMembraneSnap();
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, minimized: false } : w))
    );
  };

  const handlePointerDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    bringToFront(id);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingId(id);

    const win = windows.find((w) => w.id === id);
    if (!win) return;

    dragOffsetRef.current = {
      x: e.clientX - win.x,
      y: e.clientY - win.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    const newX = Math.max(10, Math.min(rect.width - 200, e.clientX - dragOffsetRef.current.x));
    const newY = Math.max(45, Math.min(rect.height - 100, e.clientY - dragOffsetRef.current.y));

    setWindows((prev) =>
      prev.map((w) => (w.id === draggingId ? { ...w, x: newX, y: newY } : w))
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setDraggingId(null);
  };

  return (
    <div
      ref={containerRef}
      id="modular-studio-root"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="w-full h-full bg-neutral-950 text-neutral-200 relative overflow-hidden select-none"
    >
      {/* Studio Top Control Dock */}
      <div className="absolute top-0 left-0 right-0 h-10 bg-neutral-900 border-b border-neutral-800 px-3 flex items-center justify-between z-50 shadow-md">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-amber-400">MODULAR STUDIO</span>
          <span className="text-[10px] font-mono text-neutral-500">DRAG & DROP WORKSPACE</span>
        </div>

        {/* Windows Dock Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              onClick={() => bringToFront(w.id)}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 transition-all ${
                !w.minimized
                  ? 'bg-neutral-800 text-cyan-300 border border-cyan-500/60 shadow-sm'
                  : 'bg-neutral-950 text-neutral-500 border border-neutral-800 hover:text-neutral-300'
              }`}
            >
              <span>{w.icon}</span>
              <span>{w.title.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Cassettes / Windows */}
      {windows.map((win) => {
        if (win.minimized) return null;

        const isMax = win.maximized;

        return (
          <div
            key={win.id}
            id={`modular-win-${win.id}`}
            style={{
              left: isMax ? 0 : `${win.x}px`,
              top: isMax ? 40 : `${win.y}px`,
              width: isMax ? '100%' : `${win.width}px`,
              height: isMax ? 'calc(100% - 40px)' : `${win.height}px`,
              zIndex: win.zIndex
            }}
            className="absolute rounded-xl bg-neutral-900 border border-neutral-700/80 shadow-2xl flex flex-col overflow-hidden transition-all duration-75"
          >
            {/* Window Drag Titlebar */}
            <div
              onPointerDown={(e) => handlePointerDown(win.id, e)}
              className="px-3 py-2 bg-neutral-800 border-b border-neutral-700 cursor-grab active:cursor-grabbing flex items-center justify-between select-none"
            >
              <div className="flex items-center gap-2 pointer-events-none">
                <span>{win.icon}</span>
                <span className="font-mono text-xs font-bold text-neutral-200">{win.title}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMinimize(win.id);
                  }}
                  className="w-5 h-5 rounded bg-neutral-700 hover:bg-neutral-600 text-neutral-300 text-xs flex items-center justify-center font-mono font-bold"
                >
                  _
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximize(win.id);
                  }}
                  className="w-5 h-5 rounded bg-neutral-700 hover:bg-neutral-600 text-neutral-300 text-xs flex items-center justify-center font-mono font-bold"
                >
                  □
                </button>
              </div>
            </div>

            {/* Window Content Container */}
            <div className="flex-1 p-2 overflow-hidden flex flex-col">
              {win.id === 'dro' && (
                <div className="flex flex-col justify-between h-full gap-2 p-1">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-black p-2 rounded border border-neutral-800 text-center">
                      <span className="text-[10px] font-mono text-sky-400">X POS</span>
                      <div className="text-lg font-mono font-bold text-white">{state.toolhead.x.toFixed(2)}</div>
                    </div>
                    <div className="bg-black p-2 rounded border border-neutral-800 text-center">
                      <span className="text-[10px] font-mono text-purple-400">Y POS</span>
                      <div className="text-lg font-mono font-bold text-white">{state.toolhead.y.toFixed(2)}</div>
                    </div>
                    <div className="bg-black p-2 rounded border border-neutral-800 text-center">
                      <span className="text-[10px] font-mono text-emerald-400">Z POS</span>
                      <div className="text-lg font-mono font-bold text-white">{state.toolhead.z.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 mt-auto">
                    <button onClick={() => klipper.jogRelative('X', -10)} className="py-1 bg-neutral-800 rounded font-mono text-xs font-bold">-10 X</button>
                    <button onClick={() => klipper.jogRelative('X', 10)} className="py-1 bg-neutral-800 rounded font-mono text-xs font-bold">+10 X</button>
                    <button onClick={() => klipper.jogRelative('Y', -10)} className="py-1 bg-neutral-800 rounded font-mono text-xs font-bold">-10 Y</button>
                    <button onClick={() => klipper.jogRelative('Y', 10)} className="py-1 bg-neutral-800 rounded font-mono text-xs font-bold">+10 Y</button>
                  </div>
                  <button onClick={() => klipper.sendGcode('G28')} className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-black font-mono font-bold text-xs rounded">
                    HOME ALL (G28)
                  </button>
                </div>
              )}

              {win.id === 'thermal' && (
                <div className="flex flex-col justify-between h-full gap-2 p-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-black p-2.5 rounded border border-neutral-800 flex flex-col justify-between">
                      <span className="text-xs font-mono font-bold text-rose-400">EXTRUDER</span>
                      <div className="text-2xl font-mono font-bold text-white">{state.extruder.actual.toFixed(1)}°C</div>
                      <div className="text-[10px] text-neutral-400">Target: {state.extruder.target}°C</div>
                    </div>
                    <div className="bg-black p-2.5 rounded border border-neutral-800 flex flex-col justify-between">
                      <span className="text-xs font-mono font-bold text-amber-400">HEATED BED</span>
                      <div className="text-2xl font-mono font-bold text-white">{state.bed.actual.toFixed(1)}°C</div>
                      <div className="text-[10px] text-neutral-400">Target: {state.bed.target}°C</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => klipper.sendGcode('M104 S215')} className="py-1 bg-rose-950 text-rose-200 border border-rose-800 rounded font-mono text-xs">
                      HEAT NOZ 215°C
                    </button>
                    <button onClick={() => klipper.sendGcode('M140 S60')} className="py-1 bg-amber-950 text-amber-200 border border-amber-800 rounded font-mono text-xs">
                      HEAT BED 60°C
                    </button>
                  </div>
                </div>
              )}

              {win.id === 'gc9a01' && <Gc9a01Encoder state={state} compact />}
              {win.id === 'imu' && <ImuVibrationLab state={state} />}
              {win.id === 'workshop' && <WorkshopTools state={state} />}
              {win.id === 'media' && <MediaHub />}
              {win.id === 'terminal' && <GCodeTerminal state={state} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};
