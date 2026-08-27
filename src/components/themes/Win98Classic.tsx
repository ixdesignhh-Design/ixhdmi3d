/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Theme 5: Windows 98 Classic (Authentic Retro OS UI)
 * Gray #c0c0c0 palette, 3D outset/inset borders, navy blue gradient titlebars,
 * Start Menu, bottom taskbar with active sunken/raised tabs, system tray clock, and Device Manager.
 */

import React, { useState, useEffect } from 'react';
import { PrinterState } from '../../types';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { WorkshopTools } from '../modules/WorkshopTools';
import { GCodeTerminal } from '../modules/GCodeTerminal';

interface Win98ClassicProps {
  state: PrinterState;
}

type Win98App = 'device_mgr' | 'motion' | 'encoder' | 'imu' | 'workshop' | 'terminal';

export const Win98Classic: React.FC<Win98ClassicProps> = ({ state }) => {
  const [activeApp, setActiveApp] = useState<Win98App>('motion');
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

  const openApp = (app: Win98App) => {
    soundSynth.playRetroClick();
    setActiveApp(app);
    setStartMenuOpen(false);
  };

  return (
    <div
      id="win98-root"
      className="w-full h-full bg-[#008080] text-black font-sans flex flex-col justify-between overflow-hidden select-none relative"
      style={{
        fontFamily: "'Tahoma', 'MS Sans Serif', 'Segoe UI', sans-serif"
      }}
    >
      {/* Desktop Workspace with Windows 98 Desktop Icons */}
      <div className="flex-1 p-2 flex gap-4 overflow-hidden relative">
        {/* Desktop Icons Column */}
        <div className="flex flex-col gap-4 z-10 w-24">
          <div
            onClick={() => openApp('motion')}
            className="flex flex-col items-center text-center cursor-pointer group p-1 hover:bg-[#000080]/30 rounded"
          >
            <div className="w-9 h-9 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black flex items-center justify-center text-base shadow">
              🎛️
            </div>
            <span className="text-white text-[11px] font-bold mt-1 px-1 bg-[#008080] group-hover:bg-[#000080]">
              Motion.exe
            </span>
          </div>

          <div
            onClick={() => openApp('device_mgr')}
            className="flex flex-col items-center text-center cursor-pointer group p-1 hover:bg-[#000080]/30 rounded"
          >
            <div className="w-9 h-9 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black flex items-center justify-center text-base shadow">
              📟
            </div>
            <span className="text-white text-[11px] font-bold mt-1 px-1 bg-[#008080] group-hover:bg-[#000080]">
              DeviceMgr
            </span>
          </div>

          <div
            onClick={() => openApp('encoder')}
            className="flex flex-col items-center text-center cursor-pointer group p-1 hover:bg-[#000080]/30 rounded"
          >
            <div className="w-9 h-9 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black flex items-center justify-center text-base shadow">
              🔄
            </div>
            <span className="text-white text-[11px] font-bold mt-1 px-1 bg-[#008080] group-hover:bg-[#000080]">
              GC9A01
            </span>
          </div>

          <div
            onClick={() => openApp('imu')}
            className="flex flex-col items-center text-center cursor-pointer group p-1 hover:bg-[#000080]/30 rounded"
          >
            <div className="w-9 h-9 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black flex items-center justify-center text-base shadow">
              📊
            </div>
            <span className="text-white text-[11px] font-bold mt-1 px-1 bg-[#008080] group-hover:bg-[#000080]">
              IMU_Lab
            </span>
          </div>

          <div
            onClick={() => openApp('terminal')}
            className="flex flex-col items-center text-center cursor-pointer group p-1 hover:bg-[#000080]/30 rounded"
          >
            <div className="w-9 h-9 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black flex items-center justify-center text-base shadow">
              💻
            </div>
            <span className="text-white text-[11px] font-bold mt-1 px-1 bg-[#008080] group-hover:bg-[#000080]">
              Command
            </span>
          </div>
        </div>

        {/* Main Windows 98 Window Frame */}
        <div className="flex-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black shadow-2xl flex flex-col overflow-hidden z-20">
          {/* Classic Navy Gradient Titlebar */}
          <div className="h-6 px-1.5 bg-gradient-to-r from-[#000080] via-[#1084d0] to-[#000080] text-white flex items-center justify-between select-none">
            <div className="flex items-center gap-1.5">
              <span className="text-xs">🖨️</span>
              <span className="text-xs font-bold font-sans tracking-wide">
                {activeApp === 'motion' && 'Klipper 3D Motion Console - [Online G54]'}
                {activeApp === 'device_mgr' && 'Device Manager - Hardware Tree & Steppers'}
                {activeApp === 'encoder' && 'GC9A01 Rotary Dial Controller'}
                {activeApp === 'imu' && 'IMU Telemetry & Resonance Analyzer'}
                {activeApp === 'workshop' && 'Workshop Tools & Screws Tilt'}
                {activeApp === 'terminal' && 'MS-DOS Prompt - Moonraker JSON-RPC'}
              </span>
            </div>

            {/* Window Buttons: [_] [□] [X] */}
            <div className="flex items-center gap-0.5">
              <button className="w-4 h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black text-black text-[9px] font-bold flex items-center justify-center">
                _
              </button>
              <button className="w-4 h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black text-black text-[9px] font-bold flex items-center justify-center">
                □
              </button>
              <button className="w-4 h-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black text-black text-[9px] font-black flex items-center justify-center">
                ✕
              </button>
            </div>
          </div>

          {/* Windows 98 Menu Bar */}
          <div className="px-2 py-0.5 bg-[#c0c0c0] border-b border-neutral-400 text-xs flex gap-3 text-neutral-800">
            <span className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"><u>F</u>ile</span>
            <span className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"><u>E</u>dit</span>
            <span className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"><u>V</u>iew</span>
            <span className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"><u>K</u>lipper</span>
            <span className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"><u>H</u>elp</span>
          </div>

          {/* Window Body Container */}
          <div className="flex-1 p-2 bg-[#c0c0c0] overflow-hidden flex flex-col">
            {activeApp === 'motion' && (
              <div className="flex-1 flex flex-col justify-between gap-2 overflow-hidden">
                {/* 3D Sunken Display for Position */}
                <div className="bg-white border-2 border-t-black border-l-black border-b-white border-r-white p-3 font-mono">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-xs text-neutral-500 font-bold">X POSITION</div>
                      <div className="text-2xl font-black text-blue-800">{state.toolhead.x.toFixed(2)} mm</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500 font-bold">Y POSITION</div>
                      <div className="text-2xl font-black text-blue-800">{state.toolhead.y.toFixed(2)} mm</div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500 font-bold">Z POSITION</div>
                      <div className="text-2xl font-black text-blue-800">{state.toolhead.z.toFixed(2)} mm</div>
                    </div>
                  </div>
                </div>

                {/* Thermal Status */}
                <div className="bg-white border-2 border-t-black border-l-black border-b-white border-r-white p-2 flex justify-between items-center text-xs font-mono">
                  <div>
                    Extruder: <strong className="text-red-700">{state.extruder.actual.toFixed(1)}°C</strong> / {state.extruder.target}°C
                  </div>
                  <div>
                    Bed: <strong className="text-orange-700">{state.bed.actual.toFixed(1)}°C</strong> / {state.bed.target}°C
                  </div>
                  <div>
                    Fan: <strong className="text-green-700">{(state.fan * 100).toFixed(0)}%</strong>
                  </div>
                  <div>
                    Speed: <strong>{Math.round(state.gcodeMove.speed_factor * 100)}%</strong>
                  </div>
                </div>

                {/* Windows 98 Action Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('G28');
                    }}
                    className="py-2 bg-[#c0c0c0] active:bg-[#a0a0a0] border-2 border-t-white border-l-white border-b-black border-r-black font-bold text-xs shadow active:border-t-black active:border-l-black active:border-b-white active:border-r-white"
                  >
                    Home All (G28)
                  </button>
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('M104 S215\nM140 S60');
                    }}
                    className="py-2 bg-[#c0c0c0] active:bg-[#a0a0a0] border-2 border-t-white border-l-white border-b-black border-r-black font-bold text-xs shadow active:border-t-black active:border-l-black active:border-b-white active:border-r-white text-red-800"
                  >
                    Preheat PLA (215/60)
                  </button>
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('QUAD_GANTRY_LEVEL');
                    }}
                    className="py-2 bg-[#c0c0c0] active:bg-[#a0a0a0] border-2 border-t-white border-l-white border-b-black border-r-black font-bold text-xs shadow active:border-t-black active:border-l-black active:border-b-white active:border-r-white"
                  >
                    Quad Gantry Level
                  </button>
                  <button
                    onClick={() => {
                      soundSynth.playRetroClick();
                      klipper.sendGcode('M84');
                    }}
                    className="py-2 bg-[#c0c0c0] active:bg-[#a0a0a0] border-2 border-t-white border-l-white border-b-black border-r-black font-bold text-xs shadow active:border-t-black active:border-l-black active:border-b-white active:border-r-white"
                  >
                    Disable Steppers (M84)
                  </button>
                </div>
              </div>
            )}

            {/* Device Manager Tree View */}
            {activeApp === 'device_mgr' && (
              <div className="flex-1 bg-white border-2 border-t-black border-l-black border-b-white border-r-white p-3 font-mono text-xs overflow-y-auto space-y-2">
                <div className="font-bold flex items-center gap-1 text-black">
                  <span>💻</span> KLIPPER_HOST_MACHINE (Linux Debian Kiosk)
                </div>
                <div className="ml-4 space-y-1 text-neutral-800">
                  <div>📁 Motion Steppers (TMC2209 UART)</div>
                  <div className="ml-4 text-neutral-600">├─ ⚙️ Stepper_X: OK (Pos: {state.toolhead.x.toFixed(1)}mm)</div>
                  <div className="ml-4 text-neutral-600">├─ ⚙️ Stepper_Y: OK (Pos: {state.toolhead.y.toFixed(1)}mm)</div>
                  <div className="ml-4 text-neutral-600">├─ ⚙️ Stepper_Z: OK (Pos: {state.toolhead.z.toFixed(2)}mm)</div>
                  <div className="ml-4 text-neutral-600">└─ ⚙️ Stepper_Extruder: OK ({state.extruder.actual.toFixed(0)}°C)</div>

                  <div>📁 Thermal Sensors & PWM Drivers</div>
                  <div className="ml-4 text-neutral-600">├─ 🔥 Extruder NTC 100k: {state.extruder.actual.toFixed(1)}°C (PWM: {(state.extruder.power * 100).toFixed(0)}%)</div>
                  <div className="ml-4 text-neutral-600">└─ 🔥 Bed NTC 100k: {state.bed.actual.toFixed(1)}°C (PWM: {(state.bed.power * 100).toFixed(0)}%)</div>

                  <div>📁 Telemetry & Endstops</div>
                  <div className="ml-4 text-neutral-600">├─ 🧭 ADXL345 Accelerometer: Connected (3200Hz)</div>
                  <div className="ml-4 text-neutral-600">└─ 🎚️ Screws Tilt Tramming Matrix: 4 points calibrated</div>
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

      {/* Windows 98 Start Menu Popup */}
      {startMenuOpen && (
        <div className="absolute bottom-8 left-1 w-52 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-black border-r-black shadow-2xl z-50 flex">
          {/* Left Vertical Windows 98 Banner */}
          <div className="w-7 bg-[#000080] text-white flex items-end p-1">
            <span className="-rotate-90 origin-bottom-left font-black tracking-widest text-xs whitespace-nowrap">
              Windows 98
            </span>
          </div>

          {/* Start Menu Items */}
          <div className="flex-1 py-1 text-xs">
            <div
              onClick={() => openApp('motion')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>🎛️</span> Motion Controls
            </div>
            <div
              onClick={() => openApp('device_mgr')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>📟</span> Device Manager
            </div>
            <div
              onClick={() => openApp('encoder')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>🔄</span> GC9A01 Rotary Dial
            </div>
            <div
              onClick={() => openApp('imu')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>📊</span> IMU Resonance Lab
            </div>
            <div
              onClick={() => openApp('workshop')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>🛠️</span> Workshop Tools
            </div>
            <div
              onClick={() => openApp('terminal')}
              className="px-3 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer flex items-center gap-2"
            >
              <span>💻</span> MS-DOS Command
            </div>
            <hr className="my-1 border-neutral-400" />
            <div
              onClick={() => {
                soundSynth.playBuzzerAlarm();
                klipper.sendGcode('M112');
                setStartMenuOpen(false);
              }}
              className="px-3 py-1.5 hover:bg-[#800000] hover:text-white cursor-pointer flex items-center gap-2 font-bold text-red-800"
            >
              <span>🛑</span> Emergency Stop (M112)
            </div>
          </div>
        </div>
      )}

      {/* Windows 98 Taskbar */}
      <div className="h-8 bg-[#c0c0c0] border-t-2 border-t-white px-1 flex items-center justify-between z-40">
        <div className="flex items-center gap-1.5">
          {/* Start Button */}
          <button
            id="win98-start-btn"
            onClick={() => {
              soundSynth.playRetroClick();
              setStartMenuOpen(!startMenuOpen);
            }}
            className={`h-6 px-2 bg-[#c0c0c0] border-2 flex items-center gap-1 font-bold text-xs ${
              startMenuOpen
                ? 'border-t-black border-l-black border-b-white border-r-white bg-[#a0a0a0]'
                : 'border-t-white border-l-white border-b-black border-r-black'
            }`}
          >
            <span className="text-sm">🏁</span>
            <span>Start</span>
          </button>

          {/* Active Running Taskbar Buttons */}
          <div className="flex items-center gap-1">
            {[
              { id: 'motion', label: 'Motion' },
              { id: 'device_mgr', label: 'DeviceMgr' },
              { id: 'encoder', label: 'GC9A01' },
              { id: 'imu', label: 'IMU Lab' },
              { id: 'workshop', label: 'Workshop' },
              { id: 'terminal', label: 'Command' }
            ].map((app) => (
              <button
                key={app.id}
                onClick={() => openApp(app.id as Win98App)}
                className={`h-6 px-2 border-2 text-[11px] font-bold flex items-center gap-1 ${
                  activeApp === app.id
                    ? 'border-t-black border-l-black border-b-white border-r-white bg-[#e0e0e0]'
                    : 'border-t-white border-l-white border-b-black border-r-black bg-[#c0c0c0]'
                }`}
              >
                {app.label}
              </button>
            ))}
          </div>
        </div>

        {/* Windows 98 System Tray */}
        <div className="h-6 px-2 bg-[#c0c0c0] border-2 border-t-black border-l-black border-b-white border-r-white flex items-center gap-2 text-xs font-mono">
          <span title="Moonraker Connection">🌐</span>
          <span title="Audio Enabled">🔊</span>
          <span className="font-bold">{timeStr}</span>
        </div>
      </div>
    </div>
  );
};
