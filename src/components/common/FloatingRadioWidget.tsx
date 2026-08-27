/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Floating Persistent Radio & Audio Widget:
 * - Floats on top of ANY theme, Jogging controls, G-Code terminal, or Calibration tool.
 * - Plays continuously in the background even when adjusting X/Y/Z axes or heaters.
 * - Live animated equalizer bars, quick station switching, volume slider, mute, and expand to full radio.
 */

import React, { useState, useEffect } from 'react';
import { useRadio } from '../../context/RadioContext';
import { soundSynth } from '../../audio/synth';
import {
  Radio,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  X,
  Music,
  Disc,
  ExternalLink,
  Sliders,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

interface Props {
  onOpenFullRadio?: () => void;
}

export const FloatingRadioWidget: React.FC<Props> = ({ onOpenFullRadio }) => {
  const {
    activeStation,
    isPlaying,
    isLoading,
    volume,
    isMuted,
    activeSource,
    isMp3Playing,
    activeMp3,
    showFloatingPlayer,
    isFloatingMinimized,
    setShowFloatingPlayer,
    setIsFloatingMinimized,
    togglePlay,
    nextStation,
    prevStation,
    setVolume,
    toggleMute,
    toggleMp3Play
  } = useRadio();

  const [isVolumeSliderOpen, setIsVolumeSliderOpen] = useState<boolean>(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 16, y: 70 });

  // Sound active check
  const isAudioActive = isPlaying || isMp3Playing;
  const currentTitle = isMp3Playing && activeMp3 ? activeMp3.title : activeStation.name;
  const currentSub = isMp3Playing && activeMp3 ? activeMp3.artist : `${activeStation.freq} • ${activeStation.city}`;

  if (!showFloatingPlayer) {
    return null;
  }

  return (
    <div
      id="floating-radio-widget-root"
      className="fixed top-16 right-3 sm:right-6 z-40 select-none font-mono transition-all duration-300 pointer-events-auto"
    >
      {/* 1. COLLAPSED / MINIMIZED FLOATING BADGE */}
      {isFloatingMinimized ? (
        <div
          onClick={() => {
            soundSynth.playMembraneSnap();
            setIsFloatingMinimized(false);
          }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border-2 shadow-2xl cursor-pointer active:scale-95 transition-all backdrop-blur-xl ${
            isAudioActive
              ? 'bg-amber-950/95 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.4)] animate-pulse'
              : 'bg-neutral-950/90 border-neutral-700 text-neutral-400 hover:border-amber-500'
          }`}
          title="Kliknij, aby rozwinąć pływające radio"
        >
          {isAudioActive ? (
            <div className="flex items-end gap-0.5 h-3.5 w-4">
              <span className="w-1 bg-amber-400 rounded-full animate-[bounce_0.8s_infinite] h-full" />
              <span className="w-1 bg-amber-400 rounded-full animate-[bounce_0.6s_infinite] h-2/3" />
              <span className="w-1 bg-amber-400 rounded-full animate-[bounce_1s_infinite] h-4/5" />
            </div>
          ) : (
            <Radio className="w-3.5 h-3.5 text-amber-500" />
          )}

          <span className="text-xs font-bold truncate max-w-[130px] sm:max-w-[180px]">
            {isAudioActive ? currentTitle : 'RADIO W TLE'}
          </span>

          <Maximize2 className="w-3 h-3 text-neutral-400 hover:text-white" />
        </div>
      ) : (
        /* 2. EXPANDED FLOATING PLAYER CARD */
        <div className="w-[280px] sm:w-[320px] bg-neutral-950/95 border-2 border-amber-600/70 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.9)] backdrop-blur-xl p-2.5 flex flex-col gap-2 text-white">
          
          {/* Header Row */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
            <div className="flex items-center gap-1.5">
              <span className="p-1 rounded bg-amber-950 text-amber-400 border border-amber-800">
                {isMp3Playing ? <Disc className="w-3.5 h-3.5 animate-spin" /> : <Radio className="w-3.5 h-3.5" />}
              </span>
              <span className="text-[10px] font-black tracking-wider text-amber-400 uppercase">
                {isMp3Playing ? 'ODTWARZACZ MP3' : 'RADIO W TLE (LIVE)'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {onOpenFullRadio && (
                <button
                  onClick={() => {
                    soundSynth.playDeepClick();
                    onOpenFullRadio();
                  }}
                  className="p-1 text-neutral-400 hover:text-amber-300 rounded hover:bg-neutral-800"
                  title="Otwórz pełny moduł Retro Radio"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => {
                  soundSynth.playMembraneSnap();
                  setIsFloatingMinimized(true);
                }}
                className="p-1 text-neutral-400 hover:text-white rounded hover:bg-neutral-800"
                title="Zwiń do paska"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  soundSynth.playRelayClick(false);
                  setShowFloatingPlayer(false);
                }}
                className="p-1 text-neutral-400 hover:text-red-400 rounded hover:bg-neutral-800"
                title="Schowaj pływający widget"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Station / Track Information & Waveform Display */}
          <div className="bg-black/90 p-2 rounded-xl border border-neutral-800 flex items-center justify-between gap-2 shadow-inner">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full shrink-0 ${isAudioActive ? 'bg-emerald-400 animate-ping' : 'bg-neutral-600'}`} />
                <span className="text-xs font-bold text-amber-200 truncate">
                  {currentTitle}
                </span>
              </div>
              <div className="text-[10px] text-neutral-400 truncate mt-0.5">
                {currentSub}
              </div>
            </div>

            {/* Visualizer bars */}
            <div className="flex items-end gap-1 h-6 w-8 shrink-0 bg-neutral-900/60 p-1 rounded border border-neutral-800">
              <span
                className={`w-1 bg-amber-400 rounded-full transition-all duration-150 ${
                  isAudioActive ? 'animate-[bounce_0.6s_infinite] h-full' : 'h-1'
                }`}
              />
              <span
                className={`w-1 bg-amber-400 rounded-full transition-all duration-150 ${
                  isAudioActive ? 'animate-[bounce_0.4s_infinite] h-3/4' : 'h-1'
                }`}
              />
              <span
                className={`w-1 bg-amber-400 rounded-full transition-all duration-150 ${
                  isAudioActive ? 'animate-[bounce_0.8s_infinite] h-1/2' : 'h-1'
                }`}
              />
            </div>
          </div>

          {/* Player Transport Controls */}
          <div className="flex items-center justify-between gap-1 pt-0.5">
            
            {/* Prev Station */}
            <button
              onClick={prevStation}
              className="p-2 bg-neutral-900 hover:bg-neutral-800 active:scale-95 text-neutral-300 hover:text-white rounded-xl border border-neutral-800 transition"
              title="Poprzednia stacja"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Play / Pause Master Button */}
            <button
              onClick={isMp3Playing ? toggleMp3Play : togglePlay}
              className={`flex-1 py-2 rounded-xl border-2 flex items-center justify-center gap-1.5 font-bold text-xs shadow-lg active:scale-95 transition-all ${
                isAudioActive
                  ? 'bg-amber-500 hover:bg-amber-400 text-black border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-amber-400 border-neutral-700'
              }`}
            >
              {isLoading ? (
                <span className="animate-spin text-xs">⏳ Ładowanie...</span>
              ) : isAudioActive ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>PAUZA</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>GRAJ RADIO</span>
                </>
              )}
            </button>

            {/* Next Station */}
            <button
              onClick={nextStation}
              className="p-2 bg-neutral-900 hover:bg-neutral-800 active:scale-95 text-neutral-300 hover:text-white rounded-xl border border-neutral-800 transition"
              title="Następna stacja"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {/* Volume Quick Toggle */}
            <button
              onClick={() => setIsVolumeSliderOpen(!isVolumeSliderOpen)}
              className={`p-2 rounded-xl border transition ${
                isVolumeSliderOpen || isMuted
                  ? 'bg-amber-950 border-amber-500 text-amber-300'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-800'
              }`}
              title="Głośność"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

          </div>

          {/* Popdown Volume Slider */}
          {isVolumeSliderOpen && (
            <div className="bg-black/90 p-2 rounded-xl border border-neutral-800 flex items-center gap-2 animate-in fade-in">
              <button
                onClick={toggleMute}
                className="p-1 rounded text-neutral-400 hover:text-white"
                title={isMuted ? 'Włącz dźwięk' : 'Wycisz'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 accent-amber-500 h-1.5 bg-neutral-800 rounded-lg cursor-pointer"
              />
              <span className="text-[10px] text-amber-400 font-bold w-7 text-right">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          )}

        </div>
      )}
    </div>
  );
};
