/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Full Workshop Console & 3D Printer Calibration Utilities
 * Screws Tilt 3D Assist, Cold Pull Wizard, Filament Spool Manager, Live Tuning, PID Auto-tune, G-Code Files, and Terminal.
 */

import React, { useState, useEffect, useRef } from 'react';
import { PrinterState, ScrewsTiltPoint, GCodeFile } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { useAppTheme } from '../../context/ThemeContext';
import { Play, Pause, Square, Upload, Terminal, Settings, Volume2, Flame, Wrench, RotateCw } from 'lucide-react';

interface WorkshopToolsProps {
  state: PrinterState;
}

type TabType = 'screws' | 'cold_pull' | 'filament' | 'tuning' | 'pid' | 'files' | 'terminal';

export const WorkshopTools: React.FC<WorkshopToolsProps> = ({ state }) => {
  const { themeStyles, isLight } = useAppTheme();
  const [activeTab, setActiveTab] = useState<TabType>('screws');

  // Cold Pull Wizard State
  const [coldPullStep, setColdPullStep] = useState<number>(1);
  const [coldPullActive, setColdPullActive] = useState<boolean>(false);

  // Spool Manager State
  const [spoolTotalGrams, setSpoolTotalGrams] = useState<number>(1000);
  const [spoolTareGrams, setSpoolTareGrams] = useState<number>(200);
  const [usedGrams, setUsedGrams] = useState<number>(340);
  const [selectedMaterial, setSelectedMaterial] = useState<'PLA' | 'PETG' | 'ABS' | 'TPU' | 'PC' | 'PA-CF'>('PLA');

  // PID Auto-tune graph animation simulation
  const [pidRunning, setPidRunning] = useState<boolean>(false);
  const [pidTarget, setPidTarget] = useState<number>(215);
  const [pidHeater, setPidHeater] = useState<'extruder' | 'heater_bed'>('extruder');
  const [pidHistory, setPidHistory] = useState<number[]>([]);

  // Terminal state
  const [terminalInput, setTerminalInput] = useState<string>('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const terminalLogRef = useRef<HTMLDivElement>(null);

  // HDMI audio routing indicator
  const [hdmiAudioEnabled, setHdmiAudioEnabled] = useState<boolean>(true);

  const densities: Record<string, number> = {
    PLA: 1.24,
    PETG: 1.27,
    ABS: 1.04,
    TPU: 1.21,
    PC: 1.20,
    'PA-CF': 1.15
  };

  // Screws Tilt Calculate
  const handleCalculateScrews = () => {
    soundSynth.playRelayClick(true);
    klipper.sendGcode('SCREWS_TILT_CALCULATE');
  };

  // Cold Pull Step Engine
  const startColdPull = () => {
    soundSynth.playRelayClick(true);
    setColdPullActive(true);
    setColdPullStep(1);
    klipper.sendGcode('M104 S240\nM106 S0');
  };

  const advanceColdPullStep = (step: number) => {
    soundSynth.playRelayClick(true);
    setColdPullStep(step);
    if (step === 2) {
      klipper.sendGcode('M104 S90\nM106 S255');
    } else if (step === 3) {
      klipper.sendGcode('M104 S90\nM106 S50');
    } else if (step === 4) {
      klipper.sendGcode('M104 S0\nM107\nG91\nG1 E-30 F300\nG90');
    }
  };

  const finishColdPull = () => {
    soundSynth.playRelayClick(false);
    setColdPullActive(false);
    setColdPullStep(1);
    klipper.sendGcode('M104 S0\nM107');
  };

  // Filament Operations
  const handleLoadFilament = () => {
    soundSynth.playStepperStep(2.0);
    klipper.sendGcode('G91\nG1 E80 F300\nG90');
  };

  const handleUnloadFilament = () => {
    soundSynth.playStepperStep(3.0);
    klipper.sendGcode('G91\nG1 E-90 F1200\nG90');
  };

  const handlePurge = (amount: number) => {
    soundSynth.playStepperStep(1.5);
    klipper.sendGcode(`G91\nG1 E${amount} F240\nG90`);
    setUsedGrams((prev) => prev + amount * 0.003 * densities[selectedMaterial]);
  };

  // PID Auto-tune trigger & simulation
  const startPidTune = (heater: 'extruder' | 'heater_bed', target: number) => {
    soundSynth.playRelayClick(true);
    setPidHeater(heater);
    setPidTarget(target);
    setPidRunning(true);
    setPidHistory([state[heater === 'extruder' ? 'extruder' : 'bed'].actual]);
    klipper.sendGcode(`PID_CALIBRATE HEATER=${heater} TARGET=${target}`);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (pidRunning) {
      interval = setInterval(() => {
        setPidHistory((prev) => {
          const last = prev[prev.length - 1] || 25;
          const delta = (pidTarget - last) * 0.15 + (Math.sin(Date.now() / 400) * 3);
          const next = Math.min(pidTarget + 5, Math.max(20, last + delta));
          const updated = [...prev, next];
          if (updated.length > 50) updated.shift();
          return updated;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [pidRunning, pidTarget]);

  // Terminal Handler
  const handleSendTerminal = (cmdToSend?: string) => {
    const cmd = (cmdToSend || terminalInput).trim();
    if (!cmd) return;
    soundSynth.playMembraneSnap();
    klipper.sendGcode(cmd);
    setCommandHistory((prev) => [cmd, ...prev.slice(0, 20)]);
    setHistoryIndex(-1);
    if (!cmdToSend) setTerminalInput('');
  };

  useEffect(() => {
    if (terminalLogRef.current) {
      terminalLogRef.current.scrollTop = terminalLogRef.current.scrollHeight;
    }
  }, [state.logs]);

  // Spool calculation
  const netCapacity = spoolTotalGrams - spoolTareGrams;
  const remainingWeight = Math.max(0, netCapacity - usedGrams);
  const remainingPct = (remainingWeight / (netCapacity || 1)) * 100;
  const density = densities[selectedMaterial] || 1.24;
  const radiusCm = 0.0875; // 1.75mm diameter => 0.875mm radius = 0.0875cm
  const areaCm2 = Math.PI * radiusCm * radiusCm;
  const lengthMeters = (remainingWeight / (density * areaCm2)) / 100;

  return (
    <div id="workshop-tools-container" className={`flex flex-col h-full ${themeStyles.cardBg} ${themeStyles.bodyText} overflow-hidden select-none p-3 transition-colors duration-300`}>
      {/* Tab Navigation Header */}
      <div className={`flex items-center justify-between border-b ${themeStyles.borderColor} pb-2 mb-3`}>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-xs font-bold ${themeStyles.accentText} uppercase tracking-wider flex items-center gap-1.5`}>
            <Wrench className="w-3.5 h-3.5" />
            KONSOLA WARSZTATOWA
          </span>
          <div
            onClick={() => setHdmiAudioEnabled(!hdmiAudioEnabled)}
            className={`flex items-center gap-1 text-[9px] font-mono ${themeStyles.badge} cursor-pointer px-2 py-0.5 rounded`}
            title="Dźwięki HMI przesyłane przez HDMI do głośników monitora LCD"
          >
            <Volume2 className="w-3 h-3 text-emerald-400" />
            <span>HDMI AUDIO: {hdmiAudioEnabled ? 'AKTYWNY' : 'WYŁĄCZONY'}</span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center bg-black/20 p-0.5 rounded-lg border border-black/10 gap-0.5 overflow-x-auto">
          {[
            { id: 'screws', label: 'Screws Tilt 3D' },
            { id: 'cold_pull', label: 'Cold Pull' },
            { id: 'filament', label: 'Spool / Purge' },
            { id: 'tuning', label: 'Live Tuning' },
            { id: 'pid', label: 'PID Tune' },
            { id: 'files', label: 'Magazyn G-Code' },
            { id: 'terminal', label: 'Terminal' }
          ].map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => {
                soundSynth.playMembraneSnap();
                setActiveTab(tab.id as TabType);
              }}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? themeStyles.activeTab
                  : themeStyles.inactiveTab
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Container */}
      <div className="flex-1 overflow-y-auto">
        {/* TAB 1: SCREWS TILT 3D ASSIST */}
        {activeTab === 'screws' && (
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-neutral-400">
                Poziomowanie 4 śrub stołu na podstawie pomiarów próbnika (CW = zgodnie z ruchem wskazówek zegara, CCW = przeciwnie).
              </p>
              <button
                id="btn-recalc-screws"
                onClick={handleCalculateScrews}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-black font-mono font-bold text-xs rounded transition-all shadow-md shadow-amber-600/30 flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>SCREWS_TILT_CALCULATE</span>
              </button>
            </div>

            {/* 4 Bed Screws Graphical Layout */}
            <div className="grid grid-cols-2 gap-3 flex-1">
              {state.screwsTilt.map((screw) => {
                const isBase = screw.direction === 'BASE';
                const isOk = Math.abs(screw.zDelta) < 0.02;
                return (
                  <div
                    key={screw.id}
                    id={`screw-card-${screw.id}`}
                    className={`flex flex-col justify-between p-3 rounded-lg border transition-all ${
                      isBase
                        ? 'bg-cyan-950/30 border-cyan-700/60'
                        : isOk
                        ? 'bg-emerald-950/30 border-emerald-700/60'
                        : 'bg-neutral-950 border-neutral-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-neutral-200">{screw.name}</span>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isBase ? 'bg-cyan-900 text-cyan-200' : isOk ? 'bg-emerald-900 text-emerald-200' : 'bg-neutral-800 text-amber-300'
                      }`}>
                        {screw.id} ({screw.x},{screw.y})
                      </span>
                    </div>

                    {/* Clock Face Gauge */}
                    <div className="flex items-center gap-3 my-2">
                      <div className="relative w-14 h-14 rounded-full border-2 border-neutral-700 bg-neutral-900 flex items-center justify-center">
                        {/* Clock Dial Markings */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-0.5 h-full bg-neutral-800" />
                          <div className="h-0.5 w-full bg-neutral-800 absolute" />
                        </div>
                        {/* Needle */}
                        <div
                          className="absolute w-0.5 h-6 bg-amber-400 origin-bottom transition-transform duration-300"
                          style={{
                            transform: `rotate(${screw.degrees * (screw.direction === 'CCW' ? -1 : 1)}deg) translateY(-3px)`
                          }}
                        />
                        <div className="w-2 h-2 rounded-full bg-amber-400 z-10" />
                      </div>

                      <div className="flex flex-col">
                        <span className="text-[10px] font-mono text-neutral-400">Korekta pokrętłem:</span>
                        <span className={`text-base font-mono font-black ${
                          isBase ? 'text-cyan-300' : isOk ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          {screw.turns}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-400">
                          Δz: <span className="text-white font-bold">{screw.zDelta > 0 ? '+' : ''}{screw.zDelta.toFixed(3)} mm</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: COLD PULL WIZARD */}
        {activeTab === 'cold_pull' && (
          <div className="flex flex-col h-full justify-between gap-3">
            {!coldPullActive ? (
              <div className="flex flex-col items-center justify-center p-6 bg-neutral-950 rounded-lg border border-neutral-800 text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-cyan-950 border border-cyan-700 flex items-center justify-center text-cyan-300 font-mono text-xl font-bold">
                  90°
                </div>
                <h3 className="font-mono text-sm font-bold text-neutral-100">4-Etapowy Kreator Czyszczenia Dyszy (Cold Pull Wizard)</h3>
                <p className="text-xs text-neutral-400 max-w-md">
                  Usuwa nagar i zanieczyszczenia z gardzieli dyszy poprzez kontrolowane schłodzenie filamentu do temperatury zeszklenia (~90°C) i dynamiczne wyciągnięcie.
                </p>
                <button
                  id="btn-start-cold-pull"
                  onClick={startColdPull}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/30 transition-all"
                >
                  ROZPOCZNIJ PROCEDURĘ COLD PULL
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* 4 Step Pipeline Indicators */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { s: 1, title: '1. Grzanie 240°C', desc: 'Topnienie i przepychanie' },
                    { s: 2, title: '2. Chłodzenie 90°C', desc: 'Nawiew 100%' },
                    { s: 3, title: '3. Stabilizacja 90°C', desc: 'Zeszklenie tworzywa' },
                    { s: 4, title: '4. Szybkie Wyciągnięcie', desc: 'Wysoki moment (Pull)' }
                  ].map((item) => (
                    <div
                      key={item.s}
                      className={`p-2 rounded border text-center transition-all ${
                        coldPullStep === item.s
                          ? 'bg-cyan-950 border-cyan-500 text-white'
                          : coldPullStep > item.s
                          ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-500'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold">{item.title}</div>
                      <div className="text-[10px] text-neutral-400">{item.desc}</div>
                    </div>
                  ))}
                </div>

                {/* Current Step Instruction Card */}
                <div className="bg-neutral-950 p-4 rounded-lg border border-cyan-800/80 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-cyan-400 font-bold">KROK {coldPullStep} Z 4</span>
                    <span className="font-mono text-xs text-rose-400 font-bold">Dysza: {state.extruder.actual.toFixed(0)}°C / {state.extruder.target}°C</span>
                  </div>

                  {coldPullStep === 1 && (
                    <p className="text-xs text-neutral-300">
                      Nagrzewanie do 240°C. Wsuń filament czyszczący / nylon ręcznie do ekstrudera, aż czyste tworzywo zacznie wypływać z dyszy.
                    </p>
                  )}
                  {coldPullStep === 2 && (
                    <p className="text-xs text-neutral-300">
                      Schładzanie dyszy do 90°C przy 100% nawiewu wentylatora. Utrzymuj lekki docisk filamentu w dół, aby wypełnił dokładnie wnętrze końcówki dyszy.
                    </p>
                  )}
                  {coldPullStep === 3 && (
                    <p className="text-xs text-neutral-300">
                      Stabilizacja w temperaturze 90°C. Zwolnij dźwignię radełka ekstrudera.
                    </p>
                  )}
                  {coldPullStep === 4 && (
                    <p className="text-xs text-neutral-300">
                      Chwyć pewnie filament tuż nad ekstruderem i pociągnij zdecydowanym, prostym ruchem do góry. Sprawdź czy końcówka wyciągniętego filamentu odwzorowuje idealny kształt stożka dyszy!
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-neutral-800">
                    {coldPullStep < 4 ? (
                      <button
                        onClick={() => advanceColdPullStep(coldPullStep + 1)}
                        className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-black font-mono font-bold text-xs rounded transition-all"
                      >
                        NASTĘPNY KROK &gt;&gt;
                      </button>
                    ) : (
                      <button
                        onClick={finishColdPull}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded transition-all"
                      >
                        ZAKOŃCZ COLD PULL ✓
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FILAMENT & SPOOL WEIGHT */}
        {activeTab === 'filament' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 h-full">
            {/* Spool Weight Calculator */}
            <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-amber-400">KALKULATOR WAGI I ZAPASU SZPULI</span>
                <span className="text-[10px] font-mono text-neutral-400">Filament 1.75 mm</span>
              </div>

              {/* Material Selector */}
              <div className="flex items-center gap-1 mb-2">
                {(['PLA', 'PETG', 'ABS', 'TPU', 'PC', 'PA-CF'] as Array<'PLA' | 'PETG' | 'ABS' | 'TPU' | 'PC' | 'PA-CF'>).map((mat) => (
                  <button
                    key={mat}
                    onClick={() => {
                      soundSynth.playMembraneSnap();
                      setSelectedMaterial(mat);
                    }}
                    className={`flex-1 py-1 text-[10px] font-mono font-bold rounded ${
                      selectedMaterial === mat ? 'bg-amber-500 text-black' : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>

              {/* Progress Bar & Capacity */}
              <div className="flex flex-col gap-1 my-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span>Pozostało na szpuli: <strong className="text-white">{remainingWeight.toFixed(0)} g</strong></span>
                  <span className="text-cyan-400">~{lengthMeters.toFixed(1)} m</span>
                </div>
                <div className="h-3 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, remainingPct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-neutral-400 mt-2">
                <div>Waga brutto: {spoolTotalGrams}g</div>
                <div>Waga tary (pusta szpula): {spoolTareGrams}g</div>
                <div>Zużyto dotychczas: {usedGrams.toFixed(1)}g</div>
                <div>Gęstość tworzywa: {density} g/cm³</div>
              </div>
            </div>

            {/* Quick Load/Unload/Purge */}
            <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-cyan-400">STEROWANIE EKSTRUDEREM</span>
                <span className="text-[10px] font-mono text-rose-400">{state.extruder.actual.toFixed(0)}°C</span>
              </div>

              <div className="grid grid-cols-2 gap-2 my-auto">
                <button
                  id="btn-load-filament"
                  onClick={handleLoadFilament}
                  className="py-2.5 bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-xs font-bold rounded border border-emerald-700/60"
                >
                  ŁADUJ (80mm)
                </button>
                <button
                  id="btn-unload-filament"
                  onClick={handleUnloadFilament}
                  className="py-2.5 bg-neutral-800 hover:bg-neutral-700 text-rose-300 font-mono text-xs font-bold rounded border border-rose-700/60"
                >
                  WYŁADUJ (90mm)
                </button>
                <button
                  id="btn-purge-20"
                  onClick={() => handlePurge(20)}
                  className="py-2 bg-neutral-900 hover:bg-neutral-800 text-cyan-300 font-mono text-xs rounded border border-neutral-700"
                >
                  PURGE 20mm
                </button>
                <button
                  id="btn-purge-50"
                  onClick={() => handlePurge(50)}
                  className="py-2 bg-neutral-900 hover:bg-neutral-800 text-cyan-300 font-mono text-xs rounded border border-neutral-700"
                >
                  PURGE 50mm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LIVE TUNING & OVERRIDES */}
        {activeTab === 'tuning' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 h-full">
            {/* Speed & Flow Overrides */}
            <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col gap-3">
              <span className="font-mono text-xs font-bold text-cyan-400">PRĘDKOŚĆ I PRZEPŁYW (SPEED & FLOW)</span>

              {/* Speed Factor */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span>Speed Override:</span>
                  <span className="text-cyan-300 font-bold">{Math.round(state.gcodeMove.speed_factor * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="300"
                  value={Math.round(state.gcodeMove.speed_factor * 100)}
                  onChange={(e) => {
                    klipper.sendGcode(`M220 S${e.target.value}`);
                  }}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Flow Factor */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span>Współczynnik Przepływu (Extrusion):</span>
                  <span className="text-amber-300 font-bold">{Math.round(state.gcodeMove.extrude_factor * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={Math.round(state.gcodeMove.extrude_factor * 100)}
                  onChange={(e) => {
                    klipper.sendGcode(`M221 S${e.target.value}`);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Pressure Advance & Babystepping */}
            <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col gap-3">
              <span className="font-mono text-xs font-bold text-purple-400">PRESSURE ADVANCE & BABYSTEPPING</span>

              {/* Pressure Advance */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span>Pressure Advance:</span>
                  <span className="text-purple-300 font-bold">{state.pressureAdvance.toFixed(4)} s</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="0.15"
                    step="0.002"
                    value={state.pressureAdvance}
                    onChange={(e) => {
                      klipper.sendGcode(`SET_PRESSURE_ADVANCE ADVANCE=${e.target.value}`);
                    }}
                    className="w-full accent-purple-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Babystepping Z */}
              <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-neutral-800">
                <span>Z-Offset: <strong className="text-white">{state.zOffset.toFixed(3)} mm</strong></span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => klipper.sendGcode('SET_GCODE_OFFSET Z_ADJUST=-0.010')}
                    className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-rose-300 rounded font-bold"
                  >
                    -0.01
                  </button>
                  <button
                    onClick={() => klipper.sendGcode('SET_GCODE_OFFSET Z_ADJUST=+0.010')}
                    className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-emerald-300 rounded font-bold"
                  >
                    +0.01
                  </button>
                  <button
                    onClick={() => klipper.sendGcode('SET_GCODE_OFFSET Z_ADJUST=+0.050')}
                    className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-emerald-300 rounded font-bold"
                  >
                    +0.05
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PID AUTO-TUNE */}
        {activeTab === 'pid' && (
          <div className="flex flex-col gap-3 h-full justify-between">
            <p className="text-xs text-neutral-400">
              Procedura automatycznego strojenia pętli sprzężenia zwrotnego PID metodą odpowiedzi skokowej (Ziegler-Nichols).
            </p>

            {/* PID Step Response Canvas / Graph */}
            <div className="flex flex-col bg-neutral-950 p-3 rounded-lg border border-neutral-800">
              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-2">
                <span className="text-cyan-400 font-bold">WYKRES ODPOWIEDZI SKOKOWEJ PID (STEP RESPONSE)</span>
                <span>STATUS: {pidRunning ? 'STROJENIE W TOKU...' : 'GOTOWY'}</span>
              </div>

              <div className="h-24 bg-black/60 rounded border border-neutral-900 flex items-end p-2 gap-1 overflow-hidden">
                {pidHistory.map((val, i) => {
                  const pct = Math.min(100, Math.max(5, (val / (pidTarget * 1.15)) * 100));
                  return (
                    <div
                      key={i}
                      className={`flex-1 rounded-t transition-all ${
                        pidHeater === 'extruder' ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col gap-2">
                <span className="font-mono text-xs font-bold text-rose-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  KALIBRACJA DYSZY (EXTRUDER PID)
                </span>
                <p className="text-[10px] text-neutral-400">Cel: 215°C, 8 cykli oscylacji termicznych.</p>
                <button
                  id="btn-pid-extruder"
                  onClick={() => startPidTune('extruder', 215)}
                  className="mt-auto py-2 bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold rounded transition-all"
                >
                  START PID DYSZY (215°C)
                </button>
              </div>

              <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 flex flex-col gap-2">
                <span className="font-mono text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  KALIBRACJA STOŁU (BED PID)
                </span>
                <p className="text-[10px] text-neutral-400">Cel: 60°C, 6 cykli termicznych.</p>
                <button
                  id="btn-pid-bed"
                  onClick={() => startPidTune('heater_bed', 60)}
                  className="mt-auto py-2 bg-amber-600 hover:bg-amber-500 text-black font-mono text-xs font-bold rounded transition-all"
                >
                  START PID STOŁU (60°C)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: MAGAZYN G-CODE */}
        {activeTab === 'files' && (
          <div className="flex flex-col h-full gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-cyan-400">PLIKI G-CODE W PAMIĘCI MOONRAKERA</span>
              <button
                onClick={() => {
                  soundSynth.playMembraneSnap();
                  klipper.sendGcode('M117 Plik dodany do kolejki');
                }}
                className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-black font-mono text-xs font-bold rounded flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>WGRAJ PLIK GCODE</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2">
              {state.gcodeFiles.map((file) => (
                <div
                  key={file.filename}
                  className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 flex items-center justify-between hover:border-neutral-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded bg-neutral-900 border border-neutral-800 flex items-center justify-center font-mono text-xs text-amber-400 font-bold">
                      .gcode
                    </div>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-neutral-100">{file.filename}</span>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-400">
                        <span>Rozmiar: {(file.size / 1024 / 1024).toFixed(1)} MB</span>
                        <span>Czas: {file.estimated_time ? `${Math.round(file.estimated_time / 60)} min` : '~45 min'}</span>
                        <span>Warstwa: {file.layer_height || 0.20} mm</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        soundSynth.playRelayClick(true);
                        klipper.startPrint(file.filename);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded flex items-center gap-1 shadow-sm active:scale-95"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>DRUKUJ</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: TERMINAL G-CODE */}
        {activeTab === 'terminal' && (
          <div className="flex flex-col h-full gap-2">
            {/* Quick G-Code Action Macros */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
              {['G28', 'G28 X Y', 'G28 Z', 'BED_MESH_CALIBRATE', 'SCREWS_TILT_CALCULATE', 'M84', 'M112'].map((macro) => (
                <button
                  key={macro}
                  onClick={() => handleSendTerminal(macro)}
                  className="px-2 py-1 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-cyan-300 font-mono text-[10px] font-bold rounded whitespace-nowrap active:scale-95 transition-all"
                >
                  {macro}
                </button>
              ))}
            </div>

            {/* Log Stream Output Window */}
            <div
              ref={terminalLogRef}
              className="flex-1 bg-black/90 p-3 rounded-lg border border-neutral-800 font-mono text-xs overflow-y-auto flex flex-col gap-1 text-neutral-300"
            >
              {state.logs.map((log) => (
                <div key={log.id} className="flex items-start gap-2 leading-tight">
                  <span className="text-[10px] text-neutral-500 shrink-0">{log.time}</span>
                  <span className={`font-bold ${
                    log.type === 'command'
                      ? 'text-cyan-400'
                      : log.type === 'error'
                      ? 'text-rose-400'
                      : log.type === 'system'
                      ? 'text-amber-400'
                      : 'text-neutral-300'
                  }`}>
                    {log.type === 'command' ? '> ' : ''}{log.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Terminal Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendTerminal();
              }}
              className="flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Wpisz komendę G-Code (np. G28, M104 S200)..."
                className="flex-1 bg-neutral-950 border border-neutral-800 px-3 py-2 rounded-lg font-mono text-xs text-white outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs rounded-lg active:scale-95 transition-all"
              >
                WYŚLIJ
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
