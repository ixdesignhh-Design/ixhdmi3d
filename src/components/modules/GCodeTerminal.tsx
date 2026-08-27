/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Interactive G-Code Terminal Console & Moonraker File Storage Manager
 */

import React, { useState, useRef, useEffect } from 'react';
import { PrinterState, GCodeFile } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';

interface GCodeTerminalProps {
  state: PrinterState;
}

export const GCodeTerminal: React.FC<GCodeTerminalProps> = ({ state }) => {
  const [commandInput, setCommandInput] = useState<string>('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'console' | 'files'>('console');
  const [filterType, setFilterType] = useState<'all' | 'error' | 'command'>('all');

  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'console') {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.logs, activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    soundSynth.playMembraneSnap();
    klipper.sendGcode(commandInput);
    setCommandHistory((prev) => [...prev, commandInput]);
    setHistoryIndex(-1);
    setCommandInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(nextIdx);
        setCommandInput(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const nextIdx = historyIndex + 1;
        if (nextIdx >= commandHistory.length) {
          setHistoryIndex(-1);
          setCommandInput('');
        } else {
          setHistoryIndex(nextIdx);
          setCommandInput(commandHistory[nextIdx]);
        }
      }
    }
  };

  const quickMacros = [
    { label: 'G28 (Home All)', cmd: 'G28' },
    { label: 'QGL / Level', cmd: 'QUAD_GANTRY_LEVEL' },
    { label: 'Bed Mesh', cmd: 'BED_MESH_CALIBRATE' },
    { label: 'M84 (Off)', cmd: 'M84' },
    { label: 'Firmware Restart', cmd: 'FIRMWARE_RESTART' }
  ];

  const filteredLogs = state.logs.filter((log) => {
    if (filterType === 'all') return true;
    if (filterType === 'error') return log.type === 'error';
    if (filterType === 'command') return log.type === 'command';
    return true;
  });

  return (
    <div id="gcode-terminal-container" className="flex flex-col h-full bg-neutral-900 border border-neutral-800 rounded-xl text-neutral-200 overflow-hidden select-none p-3">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-wider">KLIPPER CONSOLE</span>
          <span className="text-[9px] font-mono bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded">TTY / JSON-RPC</span>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'console' && (
            <div className="flex items-center gap-1 text-[10px] font-mono">
              <button
                onClick={() => setFilterType('all')}
                className={`px-1.5 py-0.5 rounded ${filterType === 'all' ? 'bg-neutral-700 text-white' : 'text-neutral-500'}`}
              >
                ALL
              </button>
              <button
                onClick={() => setFilterType('error')}
                className={`px-1.5 py-0.5 rounded ${filterType === 'error' ? 'bg-rose-900 text-rose-300' : 'text-neutral-500'}`}
              >
                ERR
              </button>
            </div>
          )}

          <div className="flex bg-black/60 p-0.5 rounded-lg border border-neutral-800">
            <button
              id="terminal-tab-console"
              onClick={() => {
                soundSynth.playMembraneSnap();
                setActiveTab('console');
              }}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded ${
                activeTab === 'console' ? 'bg-emerald-500 text-black' : 'text-neutral-400'
              }`}
            >
              Terminal
            </button>
            <button
              id="terminal-tab-files"
              onClick={() => {
                soundSynth.playMembraneSnap();
                setActiveTab('files');
              }}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded ${
                activeTab === 'files' ? 'bg-cyan-500 text-black' : 'text-neutral-400'
              }`}
            >
              G-Code Files ({state.gcodeFiles.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Area */}
      {activeTab === 'console' ? (
        <div className="flex-1 flex flex-col justify-between overflow-hidden gap-2">
          {/* Scrollable Terminal Output */}
          <div className="flex-1 bg-black p-2.5 rounded-lg font-mono text-[11px] overflow-y-auto border border-neutral-800 space-y-1">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`leading-tight break-all ${
                  log.type === 'command'
                    ? 'text-cyan-300'
                    : log.type === 'error'
                    ? 'text-rose-400 font-bold'
                    : log.type === 'system'
                    ? 'text-amber-300/90'
                    : 'text-neutral-300'
                }`}
              >
                <span className="text-neutral-600 mr-2 text-[10px]">{log.time}</span>
                {log.type === 'command' && <span className="text-neutral-500 mr-1">&gt;</span>}
                {log.text}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {/* Quick Macro Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {quickMacros.map((macro, idx) => (
              <button
                key={idx}
                onClick={() => {
                  soundSynth.playMembraneSnap();
                  klipper.sendGcode(macro.cmd);
                }}
                className="px-2 py-1 text-[10px] font-mono bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 hover:border-neutral-700 rounded whitespace-nowrap"
              >
                {macro.label}
              </button>
            ))}
          </div>

          {/* Command Input Form */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                id="gcode-command-input"
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Send G-code (e.g. G28, M104 S210, BED_MESH_CALIBRATE)..."
                className="w-full bg-black border border-neutral-700 focus:border-emerald-500 focus:outline-none rounded-lg px-3 py-1.5 font-mono text-xs text-white placeholder-neutral-600"
              />
            </div>
            <button
              id="gcode-send-btn"
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-black font-mono font-bold text-xs rounded-lg transition-all shadow-md shadow-emerald-600/30"
            >
              SEND
            </button>
          </form>
        </div>
      ) : (
        /* G-Code File Browser */
        <div className="flex-1 overflow-y-auto space-y-2">
          <div className="text-xs text-neutral-400 mb-1 font-mono">Moonraker Root: /gcodes</div>
          {state.gcodeFiles.map((file: GCodeFile) => (
            <div
              key={file.filename}
              className="flex items-center justify-between p-2.5 bg-neutral-950 border border-neutral-800 hover:border-cyan-700/60 rounded-lg transition-all"
            >
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold text-neutral-100">{file.filename}</span>
                <div className="flex items-center gap-3 text-[10px] font-mono text-neutral-400">
                  <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  {file.estimated_time && <span>~{Math.round(file.estimated_time / 60)} min</span>}
                  {file.filament_total && <span>{file.filament_total}g</span>}
                  {file.layer_height && <span>{file.layer_height}mm</span>}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  id={`print-file-${file.filename.replace(/[^a-zA-Z0-9]/g, '_')}`}
                  onClick={() => klipper.startPrint(file.filename)}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-black font-mono text-xs font-bold rounded shadow transition-all active:scale-95"
                >
                  PRINT
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
