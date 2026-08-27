/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Touchscreen On-Screen Virtual Keyboard (Full QWERTY + Numbers + Symbols)
 */

import React, { useState } from 'react';
import { soundSynth } from '../../audio/synth';
import { Delete, CornerDownLeft, Space, X, ArrowUp, Hash } from 'lucide-react';

interface Props {
  value: string;
  onChange: (newValue: string) => void;
  onEnter?: () => void;
  onClose: () => void;
  title?: string;
}

export const VirtualKeyboard: React.FC<Props> = ({
  value,
  onChange,
  onEnter,
  onClose,
  title = 'KLAWIATURA EKRANOWA'
}) => {
  const [isShift, setIsShift] = useState<boolean>(false);
  const [isSymbols, setIsSymbols] = useState<boolean>(false);

  const rowsLetters = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', '-', '_', '.']
  ];

  const rowsSymbols = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
    ['/', ':', ';', '=', '+', '[', ']', '<', '>', '?']
  ];

  const handleKeyPress = (char: string) => {
    soundSynth.playDeepClick();
    const finalChar = isShift ? char.toUpperCase() : char;
    onChange(value + finalChar);
  };

  const handleBackspace = () => {
    soundSynth.playDeepClick();
    onChange(value.slice(0, -1));
  };

  const handleSpace = () => {
    soundSynth.playDeepClick();
    onChange(value + ' ');
  };

  const handleClear = () => {
    soundSynth.playDeepClick();
    onChange('');
  };

  const activeRows = isSymbols ? rowsSymbols : rowsLetters;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-neutral-950/98 border-t-2 border-neutral-700 p-2 sm:p-4 shadow-[0_-10px_35px_rgba(0,0,0,0.9)] backdrop-blur-lg flex flex-col items-center select-none font-mono">
      {/* Keyboard Header & Current Input Display */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest">
            {title}
          </span>
          <span className="text-xs text-neutral-500">| Długość: {value.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClear}
            className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 rounded border border-neutral-600"
          >
            WYCZYŚĆ
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-red-900 rounded text-neutral-400 hover:text-red-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Input Preview Field */}
      <div className="w-full max-w-4xl px-3 py-2 bg-black border-2 border-cyan-500/50 rounded-xl text-white font-bold text-sm sm:text-base mb-3 flex items-center justify-between overflow-x-auto shadow-inner">
        <span className="truncate">{value || <span className="text-neutral-600 font-normal">Wpisz tekst tutaj...</span>}</span>
        <span className="w-2 h-4 bg-cyan-400 animate-pulse ml-1 shrink-0" />
      </div>

      {/* Keys Layout */}
      <div className="w-full max-w-4xl flex flex-col gap-1.5 sm:gap-2">
        {activeRows.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
            {rIdx === 2 && (
              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  setIsShift(!isShift);
                }}
                className={`px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center ${
                  isShift
                    ? 'bg-cyan-600 text-white border-cyan-400 shadow-lg'
                    : 'bg-neutral-800 text-neutral-300 border-neutral-700'
                }`}
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            )}

            {row.map((k) => (
              <button
                key={k}
                onClick={() => handleKeyPress(k)}
                className="flex-1 max-w-[55px] py-2 sm:py-3.5 bg-gradient-to-b from-neutral-800 to-neutral-900 hover:from-neutral-700 hover:to-neutral-800 active:from-cyan-700 active:to-cyan-900 border-2 border-neutral-700 active:border-cyan-400 rounded-lg text-sm sm:text-base font-bold text-white shadow-md active:scale-95 transition-all flex items-center justify-center"
              >
                {isShift ? k.toUpperCase() : k}
              </button>
            ))}

            {rIdx === 2 && (
              <button
                onClick={handleBackspace}
                className="px-3 sm:px-4 py-2 sm:py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-red-900 text-neutral-200 border-2 border-neutral-700 rounded-lg text-xs font-bold flex items-center justify-center active:scale-95"
              >
                <Delete className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {/* Bottom Function Keys (Symbols, Space, Enter) */}
        <div className="flex justify-center gap-1.5 sm:gap-2 mt-1">
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setIsSymbols(!isSymbols);
            }}
            className={`px-3 sm:px-5 py-2.5 sm:py-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center ${
              isSymbols
                ? 'bg-amber-600 text-white border-amber-400 shadow'
                : 'bg-neutral-800 text-neutral-300 border-neutral-700'
            }`}
          >
            <Hash className="w-4 h-4 mr-1" />
            {isSymbols ? 'ABC' : '?123'}
          </button>

          <button
            onClick={handleSpace}
            className="flex-1 max-w-sm py-2.5 sm:py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-300 border-2 border-neutral-700 rounded-lg text-xs font-bold flex items-center justify-center gap-2 active:scale-95"
          >
            <Space className="w-4 h-4" />
            <span>SPACJA</span>
          </button>

          <button
            onClick={() => {
              soundSynth.playDeepClick();
              if (onEnter) onEnter();
              onClose();
            }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-2 border-cyan-400 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 shadow-lg active:scale-95"
          >
            <CornerDownLeft className="w-4 h-4" />
            <span>ENTER</span>
          </button>
        </div>
      </div>
    </div>
  );
};
