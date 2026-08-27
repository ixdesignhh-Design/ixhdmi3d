/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Interactive Animated 3D Printing Assistant Robot
 * - Greets user daily with a fun speech bubble containing printing tips, Z-offset advice, material tricks & Klipper tuning
 * - Cute SVG animation (blinking eye visor, floating hover bobbing, waving antenna, glowing heart LED)
 * - Clickable to cycle tips, speak with web audio chime, or minimize to a small floating mascot icon
 */

import React, { useState, useEffect } from 'react';
import { DAILY_ROBOT_TIPS_DB } from '../../data/maintenanceDatabase';
import { DailyPrintingTip } from '../../types/helpTypes';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import {
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Send,
  HelpCircle,
  Lightbulb,
  Terminal,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

interface DailyPrintRobotProps {
  onOpenHelpCenter?: () => void;
}

export const DailyPrintRobot: React.FC<DailyPrintRobotProps> = ({ onOpenHelpCenter }) => {
  // Determine daily tip by day of month
  const today = new Date();
  const dayIndex = today.getDate() % DAILY_ROBOT_TIPS_DB.length;
  
  const [tipIndex, setTipIndex] = useState<number>(dayIndex);
  const [isBubbleOpen, setIsBubbleOpen] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isWaving, setIsWaving] = useState<boolean>(false);
  const [copiedGcode, setCopiedGcode] = useState<boolean>(false);

  const currentTip: DailyPrintingTip = DAILY_ROBOT_TIPS_DB[tipIndex] || DAILY_ROBOT_TIPS_DB[0];

  // Auto wave on first appearance
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsWaving(true);
      setTimeout(() => setIsWaving(false), 2500);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleNextTip = () => {
    soundSynth.playDeepClick();
    setTipIndex((prev) => (prev + 1) % DAILY_ROBOT_TIPS_DB.length);
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 1500);
  };

  const handlePrevTip = () => {
    soundSynth.playDeepClick();
    setTipIndex((prev) => (prev - 1 + DAILY_ROBOT_TIPS_DB.length) % DAILY_ROBOT_TIPS_DB.length);
  };

  const handleExecuteGcode = (gcode: string) => {
    soundSynth.playRelayClick(true);
    klipper.sendGcode(gcode);
    setCopiedGcode(true);
    setTimeout(() => setCopiedGcode(false), 2000);
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => {
          soundSynth.playDeepClick();
          setIsMinimized(false);
          setIsBubbleOpen(true);
        }}
        className="fixed bottom-14 right-4 z-40 p-2.5 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.6)] border-2 border-yellow-200 text-black flex items-center gap-2 hover:scale-105 active:scale-95 transition-all group animate-bounce"
        title="Otwórz poradę Druk-Robota"
      >
        <div className="w-6 h-6 flex items-center justify-center font-black text-xs">
          🤖
        </div>
        <span className="text-xs font-black hidden group-hover:inline pr-1">
          Porada Dnia
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-14 right-3 sm:right-6 z-40 flex flex-col items-end pointer-events-auto max-w-[340px] sm:max-w-[380px]">
      
      {/* Speech Bubble Container */}
      {isBubbleOpen && (
        <div className="relative mb-2 p-3.5 sm:p-4 bg-gradient-to-b from-[#1c2230] via-[#151a24] to-[#0f1218] border-2 border-amber-400/90 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.8)] text-neutral-100 font-sans text-xs flex flex-col gap-2.5 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300">
          
          {/* Top Title & Close Action */}
          <div className="flex items-center justify-between border-b border-neutral-700/80 pb-2">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-lg bg-amber-500 text-black font-black flex items-center justify-center">
                <Lightbulb className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                Wskazówka Dnia od Robota
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  setIsBubbleOpen(false);
                }}
                className="p-1 text-neutral-400 hover:text-white rounded hover:bg-neutral-800"
                title="Zwiń dymek"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tip Category Badge & Title */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold uppercase">
                {currentTip.category}
              </span>
              <span className="font-bold text-white text-xs truncate">
                {currentTip.title}
              </span>
            </div>

            {/* Speech Bubble Text */}
            <p className="text-neutral-200 leading-relaxed text-xs mt-1 bg-black/40 p-2.5 rounded-xl border border-neutral-800">
              "{currentTip.speechBubble}"
            </p>
          </div>

          {/* Pro-Tip Box */}
          <div className="p-2 bg-amber-950/40 border border-amber-900/60 rounded-xl text-[11px] text-amber-200/90 leading-snug">
            <strong className="text-amber-400">💡 Wskazówka Eksperta: </strong>
            {currentTip.proTip}
          </div>

          {/* Optional Recommended G-Code Macro Button */}
          {currentTip.recommendedGcodeOrMacro && (
            <div className="flex items-center justify-between bg-black/80 px-2.5 py-1.5 rounded-xl border border-neutral-700">
              <div className="flex items-center gap-1.5 truncate">
                <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <code className="text-[10px] text-cyan-300 font-mono truncate">
                  {currentTip.recommendedGcodeOrMacro}
                </code>
              </div>
              <button
                onClick={() => handleExecuteGcode(currentTip.recommendedGcodeOrMacro!)}
                className="px-2 py-1 bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 border border-cyan-600 rounded text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
              >
                {copiedGcode ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Send className="w-3 h-3" />}
                <span>{copiedGcode ? 'WYSLANO' : 'WYSLIJ'}</span>
              </button>
            </div>
          )}

          {/* Bubble Footer & Tip Navigation */}
          <div className="flex items-center justify-between pt-1 border-t border-neutral-800 text-[10px] text-neutral-400">
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevTip}
                className="p-1 hover:bg-neutral-800 rounded text-neutral-300 hover:text-white"
                title="Poprzednia porada"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span>{tipIndex + 1} / {DAILY_ROBOT_TIPS_DB.length}</span>
              <button
                onClick={handleNextTip}
                className="p-1 hover:bg-neutral-800 rounded text-neutral-300 hover:text-white"
                title="Następna porada"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {onOpenHelpCenter && (
              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  onOpenHelpCenter();
                }}
                className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Baza Serwisowa</span>
              </button>
            )}
          </div>

          {/* Speech Bubble Arrow pointing to robot */}
          <div className="absolute -bottom-2 right-12 w-4 h-4 bg-[#0f1218] border-r-2 border-b-2 border-amber-400 transform rotate-45" />
        </div>
      )}

      {/* Animated Interactive Robot Mascot */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            soundSynth.playRelayClick(true);
            setIsBubbleOpen(!isBubbleOpen);
          }}
          className="relative w-18 h-18 sm:w-20 sm:h-20 focus:outline-none transition-transform hover:scale-105 active:scale-95"
          title="Kliknij, aby otworzyć / ukryć poradę"
        >
          {/* Cute SVG Robot Avatar */}
          <svg
            viewBox="0 0 100 100"
            className={`w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] ${
              isWaving ? 'animate-bounce' : ''
            }`}
          >
            {/* Robot Floating Bobbing Shadow */}
            <ellipse cx="50" cy="92" rx="24" ry="4" fill="rgba(0,0,0,0.4)" />

            {/* Antenna with Glowing Orange Ball */}
            <line x1="50" y1="20" x2="50" y2="10" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="50" cy="8" r="4.5" fill="#fbbf24" className="animate-pulse" />

            {/* Head Box */}
            <rect
              x="25"
              y="20"
              width="50"
              height="38"
              rx="10"
              fill="#2e3440"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />

            {/* Ears / Side Screws */}
            <rect x="20" y="32" width="5" height="14" rx="2" fill="#4c566a" />
            <rect x="75" y="32" width="5" height="14" rx="2" fill="#4c566a" />

            {/* Visor Screen with Cyan Glow */}
            <rect x="30" y="27" width="40" height="18" rx="5" fill="#0b132b" stroke="#06b6d4" strokeWidth="1.5" />

            {/* Digital Cute Visor Eyes (Blinking Animation) */}
            <circle cx="42" cy="36" r="3.5" fill="#22d3ee" className="animate-pulse" />
            <circle cx="58" cy="36" r="3.5" fill="#22d3ee" className="animate-pulse" />
            {/* Cute digital blush dots */}
            <circle cx="37" cy="41" r="1.5" fill="#f43f5e" opacity="0.8" />
            <circle cx="63" cy="41" r="1.5" fill="#f43f5e" opacity="0.8" />

            {/* Robot Body */}
            <rect
              x="30"
              y="60"
              width="40"
              height="26"
              rx="6"
              fill="#3b4252"
              stroke="#f59e0b"
              strokeWidth="2"
            />

            {/* Glowing Core Heart / Hotend Temp Indicator */}
            <circle cx="50" cy="72" r="4" fill="#ef4444" className="animate-pulse" />

            {/* Waving Arm Right */}
            <path
              d={isWaving ? "M 70 65 Q 85 50 82 40" : "M 70 68 Q 80 75 76 82"}
              stroke="#f59e0b"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />

            {/* Left Arm */}
            <path d="M 30 68 Q 20 75 24 82" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" fill="none" />
          </svg>
        </button>

        {/* Small Minimize Button */}
        <button
          onClick={() => {
            soundSynth.playDeepClick();
            setIsMinimized(true);
          }}
          className="p-1 bg-black/60 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-full border border-neutral-700 text-[10px]"
          title="Minimalizuj robota"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

    </div>
  );
};
