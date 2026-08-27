/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 6: Windows XP Luna Blue (Authentic Bliss & Luna UI)
 * Royal blue rounded taskbar, green oval Start button, glossy blue window titlebars
 * with rounded top corners, Luna gel-like buttons, and collapsible left Task Pane.
 */

import React, { useState, useEffect } from 'react';
import { PrinterState } from '../../types';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';

interface WinXpLunaProps {
  state: PrinterState;
}

type XpApp = 'printer_tasks' | 'encoder' | 'imu' | 'workshop' | 'terminal';

export const WinXpLuna: React.FC<WinXpLunaProps> = ({ state }) => {
  const [activeApp, setActiveApp] = useState<XpApp>('printer_tasks');
  const [startMenuOpen, setStartMenuOpen] = useState<boolean>(false);
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const openApp = (app: XpApp) => {
    soundSynth.playRetroClick();
    setActiveApp(app);
    setStartMenuOpen(false);
  };

  return (
    <div
      id="win-xp-root"
      className="w-full h-full bg-[#245edb] text-neutral-800 font-sans flex flex-col justify-between overflow-hidden select-none relative"
      style={{
        background: 'linear-gradient(135deg, #1e5799 0%, #2989d8 50%, #207cca 51%, #7db9e8 100%)',
        fontFamily: "'Tahoma', 'Segoe UI', sans-serif"
      }}
    >
      {/* XP Window Container */}
      <div className="flex-1 p-2 sm:p-3 overflow-hidden flex flex-col">
        <div className="flex-1 bg-[#ece9d8] rounded-t-xl border-2 border-[#0055ea] shadow-2xl flex flex-col overflow-hidden">
          {/* Glossy Luna Blue Window Titlebar with Rounded Top Corners */}
          <div className="h-8 px-3 bg-gradient-to-r from-[#0055ea] via-[#3a93ff] to-[#0055ea] text-white flex items-center justify-between rounded-t-lg shadow-md select-none border-b border-[#0038a8]">
            <div className="flex items-center gap-2">
              <span className="text-sm">🖨️</span>
              <span className="font-bold text-xs tracking-wide drop-shadow">
                Klipper 3D Printer Center - Windows XP Luna Professional
              </span>
            </div>

            {/* Luna Titlebar Control Buttons: [_] [□] [X] */}
            <div className="flex items-center gap-1">
              <button className="w-5 h-5 rounded-sm bg-gradient-to-b from-[#3a93ff] to-[#0047c8] hover:brightness-110 text-white text-[10px] font-bold flex items-center justify-center border border-[#002f8a] shadow-inner">
                _
              </button>
              <button className="w-5 h-5 rounded-sm bg-gradient-to-b from-[#3a93ff] to-[#0047c8] hover:brightness-110 text-white text-[10px] font-bold flex items-center justify-center border border-[#002f8a] shadow-inner">
                □
              </button>
              <button className="w-5 h-5 rounded-sm bg-gradient-to-b from-[#e8533c] to-[#c71e06] hover:brightness-110 text-white text-[10px] font-black flex items-center justify-center border border-[#850e00] shadow-inner">
                ✕
              </button>
            </div>
          </div>

          {/* XP Navigation Bar */}
          <div className="px-3 py-1 bg-[#ece9d8] border-b border-[#d4d0c8] flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <button className="px-2 py-0.5 bg-[#f5f4eb] border border-[#7f9db9] rounded text-neutral-600 text-xs font-bold">
                ← Back
              </button>
              <button className="px-2 py-0.5 bg-[#f5f4eb] border border-[#7f9db9] rounded text-neutral-600 text-xs font-bold">
                Forward →
              </button>
            </div>
            <div className="flex-1 bg-white border border-[#7f9db9] rounded px-2 py-0.5 text-xs text-neutral-700 flex items-center gap-1">
              <span className="text-neutral-400">Address:</span>
              <span className="font-mono">klipper://moonraker.local/control</span>
            </div>
          </div>

          {/* XP Window Body with Left Task Pane */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Collapsible Luna Task Pane */}
            <div className="w-48 sm:w-56 bg-gradient-to-b from-[#7ba2e7] to-[#6375d6] p-2 flex flex-col gap-2 overflow-y-auto border-r border-[#0038a8]">
              {/* Task Pane Card 1: 3D Printer Tasks */}
              <div className="bg-white rounded-t border border-[#215dc6] overflow-hidden shadow-sm">
                <div className="px-2 py-1 bg-gradient-to-r from-[#215dc6] to-[#4282e7] text-white font-bold text-xs flex items-center justify-between">
                  <span>Printer Tasks</span>
                  <span>«</span>
                </div>
                <div className="p-2 text-xs flex flex-col gap-1.5 text-[#215dc6]">
                  <button
                    onClick={() => openApp('printer_tasks')}
                    className="text-left hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>🎛️</span> Motion & Status
                  </button>
                  <button
                    onClick={() => openApp('encoder')}
                    className="text-left hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>🔄</span> GC9A01 Dial Bezel
                  </button>
                  <button
                    onClick={() => openApp('imu')}
                    className="text-left hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>📊</span> IMU Vibration Lab
                  </button>
                  <button
                    onClick={() => openApp('workshop')}
                    className="text-left hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>🛠️</span> Workshop Tools
                  </button>
                  <button
                    onClick={() => openApp('terminal')}
                    className="text-left hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>💻</span> Command Terminal
                  </button>
                </div>
              </div>

              {/* Task Pane Card 2: Quick Controls */}
              <div className="bg-white rounded-t border border-[#215dc6] overflow-hidden shadow-sm">
                <div className="px-2 py-1 bg-gradient-to-r from-[#215dc6] to-[#4282e7] text-white font-bold text-xs flex items-center justify-between">
                  <span>Quick Actions</span>
                  <span>«</span>
                </div>
                <div className="p-2 text-xs flex flex-col gap-1 text-[#215dc6]">
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('G28');
                    }}
                    className="text-left hover:underline"
                  >
                    • Auto Home All
                  </button>
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('M104 S215\nM140 S60');
                    }}
                    className="text-left hover:underline text-rose-700"
                  >
                    • Preheat PLA (215/60)
                  </button>
                  <button
                    onClick={() => {
                      soundSynth.playBuzzerAlarm();
                      klipper.sendGcode('M112');
                    }}
                    className="text-left hover:underline text-red-700 font-bold"
                  >
                    • Emergency Stop (M112)
                  </button>
                </div>
              </div>

              {/* Task Pane Card 3: Details */}
              <div className="bg-white rounded-t border border-[#215dc6] overflow-hidden shadow-sm mt-auto">
                <div className="px-2 py-1 bg-gradient-to-r from-[#215dc6] to-[#4282e7] text-white font-bold text-xs">
                  <span>Details</span>
                </div>
                <div className="p-2 text-[11px] font-mono text-neutral-600">
                  <div>X: {state.toolhead.x.toFixed(1)} mm</div>
                  <div>Y: {state.toolhead.y.toFixed(1)} mm</div>
                  <div>Z: {state.toolhead.z.toFixed(2)} mm</div>
                  <div>Nozzle: {state.extruder.actual.toFixed(0)}°C</div>
                </div>
              </div>
            </div>

            {/* Right Main Application Pane */}
            <div className="flex-1 p-3 bg-white overflow-hidden flex flex-col">
              {activeApp === 'printer_tasks' && (
                <div className="flex-1 flex flex-col justify-between gap-3 overflow-hidden">
                  {/* Luna Style Heading Banner */}
                  <div className="flex items-center justify-between border-b pb-2">
                    <div>
                      <h2 className="text-sm font-bold text-[#0038a8]">Printer Motion and Live Coordinates</h2>
                      <p className="text-xs text-neutral-500">Manage toolhead axes, temperatures, and Klipper speed.</p>
                    </div>
                    <div className="px-2 py-1 bg-emerald-100 border border-emerald-400 text-emerald-800 text-xs font-bold rounded">
                      Status: {state.printStats.state.toUpperCase()}
                    </div>
                  </div>

                  {/* Position Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-[#f8f9fa] border border-[#d4d0c8] rounded-lg text-center shadow-sm">
                      <div className="text-xs font-bold text-[#215dc6]">X AXIS</div>
                      <div className="text-2xl font-bold font-mono text-neutral-900">{state.toolhead.x.toFixed(2)} mm</div>
                    </div>
                    <div className="p-3 bg-[#f8f9fa] border border-[#d4d0c8] rounded-lg text-center shadow-sm">
                      <div className="text-xs font-bold text-[#215dc6]">Y AXIS</div>
                      <div className="text-2xl font-bold font-mono text-neutral-900">{state.toolhead.y.toFixed(2)} mm</div>
                    </div>
                    <div className="p-3 bg-[#f8f9fa] border border-[#d4d0c8] rounded-lg text-center shadow-sm">
                      <div className="text-xs font-bold text-[#215dc6]">Z AXIS</div>
                      <div className="text-2xl font-bold font-mono text-neutral-900">{state.toolhead.z.toFixed(2)} mm</div>
                    </div>
                  </div>

                  {/* Thermals */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                      <div className="text-xs font-bold text-rose-800">Extruder Heater</div>
                      <div className="text-xl font-bold font-mono text-rose-900">{state.extruder.actual.toFixed(1)}°C</div>
                      <div className="text-xs text-neutral-500">Target: {state.extruder.target}°C</div>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="text-xs font-bold text-amber-800">Heated Bed</div>
                      <div className="text-xl font-bold font-mono text-amber-900">{state.bed.actual.toFixed(1)}°C</div>
                      <div className="text-xs text-neutral-500">Target: {state.bed.target}°C</div>
                    </div>
                  </div>

                  {/* Luna Styled Action Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-auto">
                    <button
                      onClick={() => {
                        soundSynth.playRetroClick();
                        klipper.sendGcode('G28');
                      }}
                      className="py-2 px-3 bg-gradient-to-b from-[#ffffff] to-[#e4e2d5] hover:from-[#f0efe6] hover:to-[#d8d6c8] border border-[#7f9db9] rounded shadow font-bold text-xs text-neutral-800 active:scale-95"
                    >
                      Home All (G28)
                    </button>
                    <button
                      onClick={() => {
                        soundSynth.playRetroClick();
                        klipper.sendGcode('QUAD_GANTRY_LEVEL');
                      }}
                      className="py-2 px-3 bg-gradient-to-b from-[#ffffff] to-[#e4e2d5] hover:from-[#f0efe6] hover:to-[#d8d6c8] border border-[#7f9db9] rounded shadow font-bold text-xs text-neutral-800 active:scale-95"
                    >
                      Quad Gantry Level
                    </button>
                    <button
                      onClick={() => {
                        soundSynth.playRetroClick();
                        klipper.sendGcode('M106 S255');
                      }}
                      className="py-2 px-3 bg-gradient-to-b from-[#ffffff] to-[#e4e2d5] hover:from-[#f0efe6] hover:to-[#d8d6c8] border border-[#7f9db9] rounded shadow font-bold text-xs text-neutral-800 active:scale-95"
                    >
                      Fan Max 100%
                    </button>
                    <button
                      onClick={() => {
                        soundSynth.playRetroClick();
                        klipper.sendGcode('M84');
                      }}
                      className="py-2 px-3 bg-gradient-to-b from-[#ffffff] to-[#e4e2d5] hover:from-[#f0efe6] hover:to-[#d8d6c8] border border-[#7f9db9] rounded shadow font-bold text-xs text-neutral-800 active:scale-95"
                    >
                      Motors Off (M84)
                    </button>
                  </div>
                </div>
              )}

              {activeApp === 'encoder' && <Gc9a01Encoder state={state} />}
              {activeApp === 'imu' && <ImuVibrationLab state={state} />}
              {activeApp === 'workshop' && <WorkshopTools state={state} />}
              {activeApp === 'terminal' && <GCodeTerminal state={state} />}
            </div>
          </div>
        </div>
      </div>

      {/* Windows XP Start Menu Popup */}
      {startMenuOpen && (
        <div className="absolute bottom-9 left-2 w-64 bg-white rounded-t-lg border-2 border-[#0055ea] shadow-2xl z-50 flex flex-col overflow-hidden">
          {/* XP Blue Header with User Avatar */}
          <div className="h-14 bg-gradient-to-r from-[#0055ea] via-[#3a93ff] to-[#0055ea] px-3 flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-full border-2 border-white bg-amber-400 flex items-center justify-center text-lg shadow">
              🧑‍🚀
            </div>
            <span className="font-bold text-sm tracking-wide drop-shadow">Klipper Operator</span>
          </div>

          {/* Start Menu Options */}
          <div className="p-2 text-xs flex flex-col gap-1 text-neutral-800">
            <div onClick={() => openApp('printer_tasks')} className="p-2 hover:bg-[#316ac5] hover:text-white rounded cursor-pointer flex items-center gap-2 font-semibold">
              <span>🎛️</span> Printer Motion Center
            </div>
            <div onClick={() => openApp('encoder')} className="p-2 hover:bg-[#316ac5] hover:text-white rounded cursor-pointer flex items-center gap-2 font-semibold">
              <span>🔄</span> GC9A01 Rotary Bezel
            </div>
            <div onClick={() => openApp('imu')} className="p-2 hover:bg-[#316ac5] hover:text-white rounded cursor-pointer flex items-center gap-2 font-semibold">
              <span>📊</span> IMU Vibration Analyzer
            </div>
            <div onClick={() => openApp('workshop')} className="p-2 hover:bg-[#316ac5] hover:text-white rounded cursor-pointer flex items-center gap-2 font-semibold">
              <span>🛠️</span> Workshop Calibration Tools
            </div>
            <div onClick={() => openApp('terminal')} className="p-2 hover:bg-[#316ac5] hover:text-white rounded cursor-pointer flex items-center gap-2 font-semibold">
              <span>💻</span> Moonraker Console
            </div>
          </div>
        </div>
      )}

      {/* Windows XP Luna Blue Bottom Taskbar */}
      <div className="h-9 bg-gradient-to-r from-[#245edb] via-[#3a93ff] to-[#245edb] border-t border-[#316ac5] px-2 flex items-center justify-between z-40 shadow-lg">
        <div className="flex items-center gap-2">
          {/* Iconic Green Oval XP Start Button */}
          <button
            id="xp-start-btn"
            onClick={() => {
              soundSynth.playRetroClick();
              setStartMenuOpen(!startMenuOpen);
            }}
            className="h-7 px-4 rounded-full bg-gradient-to-b from-[#4caf50] via-[#388e3c] to-[#2e7d32] hover:brightness-110 border border-[#1b5e20] shadow-md flex items-center gap-1.5 text-white font-bold text-xs italic tracking-wider active:scale-95"
          >
            <span className="text-sm">🪟</span>
            <span>start</span>
          </button>

          {/* Running XP Tasks */}
          <div className="flex items-center gap-1">
            {[
              { id: 'printer_tasks', label: 'Printer Center' },
              { id: 'encoder', label: 'GC9A01' },
              { id: 'imu', label: 'IMU Lab' },
              { id: 'workshop', label: 'Workshop' },
              { id: 'terminal', label: 'Terminal' }
            ].map((app) => (
              <button
                key={app.id}
                onClick={() => openApp(app.id as XpApp)}
                className={`h-7 px-3 rounded text-xs font-bold flex items-center gap-1 transition-all ${
                  activeApp === app.id
                    ? 'bg-[#194bb8] text-white shadow-inner border border-[#0d3180]'
                    : 'bg-[#316ac5] hover:bg-[#3a75d5] text-white border border-[#2155aa]'
                }`}
              >
                {app.label}
              </button>
            ))}
          </div>
        </div>

        {/* XP System Tray Notification Area */}
        <div className="h-7 px-3 bg-gradient-to-r from-[#0c80df] to-[#096ebd] rounded-l border border-[#0055ea] flex items-center gap-3 text-white text-xs font-mono shadow-inner">
          <span title="Network Status">🌐</span>
          <span title="Sound Active">🔊</span>
          <span className="font-bold">{timeStr}</span>
        </div>
      </div>
    </div>
  );
};
