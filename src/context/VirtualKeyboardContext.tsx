/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Global Touchscreen Virtual Keyboard Provider
 * Automatically activates whenever ANY <input> or <textarea> is clicked or focused in the entire app.
 * Full QWERTY + Polish Diacritics + Numeric Keypad + Symbols + Full React State Sync.
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { soundSynth } from '../audio/synth';
import { 
  Keyboard as KeyboardIcon, 
  Delete, 
  CornerDownLeft, 
  Space, 
  X, 
  ArrowUp, 
  Hash, 
  Globe, 
  Minimize2, 
  Maximize2,
  ChevronDown
} from 'lucide-react';

interface VirtualKeyboardContextType {
  isOpen: boolean;
  openKeyboard: (targetElement?: HTMLInputElement | HTMLTextAreaElement | null, customTitle?: string) => void;
  closeKeyboard: () => void;
  toggleKeyboard: () => void;
  currentValue: string;
  setValue: (val: string) => void;
}

const VirtualKeyboardContext = createContext<VirtualKeyboardContextType | null>(null);

export const useVirtualKeyboard = () => {
  const ctx = useContext(VirtualKeyboardContext);
  if (!ctx) {
    throw new Error('useVirtualKeyboard must be used within a VirtualKeyboardProvider');
  }
  return ctx;
};

// Polish letters
const POLISH_CHARS = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '-', '_', '.']
];

const SYMBOL_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
  ['/', ':', ';', '=', '+', '[', ']', '<', '>', '?']
];

const URL_SHORTCUTS = ['.com', '.pl', '.org', 'http://', 'https://', '192.168.', ':7125'];

export const VirtualKeyboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [title, setTitle] = useState<string>('KLAWIATURA DOTYKOWA');
  const [isShift, setIsShift] = useState<boolean>(false);
  const [isSymbols, setIsSymbols] = useState<boolean>(false);
  const [showPolish, setShowPolish] = useState<boolean>(false);
  const [isNumericMode, setIsNumericMode] = useState<boolean>(false);

  const activeElementRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Sync value to target DOM element & trigger React's synthetic onChange
  const dispatchValueToTarget = useCallback((newValue: string) => {
    setValue(newValue);
    const el = activeElementRef.current;
    if (!el) return;

    try {
      // Set native value via prototype descriptor so React controlled components detect changes
      const isInput = el instanceof HTMLInputElement;
      const isTextarea = el instanceof HTMLTextAreaElement;

      if (isInput) {
        const proto = window.HTMLInputElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
        if (descriptor && descriptor.set) {
          descriptor.set.call(el, newValue);
        } else {
          el.value = newValue;
        }
      } else if (isTextarea) {
        const proto = window.HTMLTextAreaElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
        if (descriptor && descriptor.set) {
          descriptor.set.call(el, newValue);
        } else {
          el.value = newValue;
        }
      }

      // Dispatch standard DOM events
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {
      console.warn('Error dispatching keyboard input to element', e);
    }
  }, []);

  const openKeyboard = useCallback((targetEl?: HTMLInputElement | HTMLTextAreaElement | null, customTitle?: string) => {
    if (targetEl) {
      activeElementRef.current = targetEl;
      setValue(targetEl.value || '');
      
      const isNum = targetEl.type === 'number' || targetEl.inputMode === 'numeric' || targetEl.inputMode === 'decimal';
      setIsNumericMode(isNum);

      const placeholder = targetEl.placeholder || targetEl.name || targetEl.title || targetEl.getAttribute('aria-label') || '';
      const displayTitle = customTitle || (placeholder ? `EDYCJA: ${placeholder.toUpperCase()}` : 'KLAWIATURA DOTYKOWA');
      setTitle(displayTitle);
    }
    setIsOpen(true);
    setIsMinimized(false);
  }, []);

  const closeKeyboard = useCallback(() => {
    setIsOpen(false);
    activeElementRef.current = null;
  }, []);

  const toggleKeyboard = useCallback(() => {
    if (isOpen) {
      closeKeyboard();
    } else {
      openKeyboard(document.activeElement as HTMLInputElement | HTMLTextAreaElement | null);
    }
  }, [isOpen, closeKeyboard, openKeyboard]);

  // Global listener for ALL clicks / touches / focuses on any input / textarea in the application
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isInput = target instanceof HTMLInputElement;
      const isTextarea = target instanceof HTMLTextAreaElement;

      if (isInput || isTextarea) {
        const inputEl = target as HTMLInputElement | HTMLTextAreaElement;
        // Ignore non-text inputs like range sliders, radio, checkbox, file, submit, button
        if (isInput) {
          const type = (inputEl as HTMLInputElement).type.toLowerCase();
          if (['range', 'checkbox', 'radio', 'file', 'submit', 'button', 'color', 'image', 'hidden'].includes(type)) {
            return;
          }
        }

        // Don't override if user is typing on a physical keyboard unless they explicitly touched it
        activeElementRef.current = inputEl;
        setValue(inputEl.value || '');
        
        const isNum = inputEl.type === 'number' || inputEl.inputMode === 'numeric' || inputEl.inputMode === 'decimal';
        setIsNumericMode(isNum);

        const placeholder = inputEl.placeholder || inputEl.name || inputEl.title || inputEl.getAttribute('aria-label') || '';
        setTitle(placeholder ? `EDYCJA: ${placeholder.toUpperCase()}` : 'KLAWIATURA DOTYKOWA');
        setIsOpen(true);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // If clicked inside the virtual keyboard itself, do not blur or close
      if (target.closest('#global-virtual-keyboard-root') || target.closest('#global-keyboard-toggle-btn')) {
        return;
      }

      const isInput = target instanceof HTMLInputElement;
      const isTextarea = target instanceof HTMLTextAreaElement;

      if (isInput || isTextarea) {
        const inputEl = target as HTMLInputElement | HTMLTextAreaElement;
        if (isInput) {
          const type = (inputEl as HTMLInputElement).type.toLowerCase();
          if (['range', 'checkbox', 'radio', 'file', 'submit', 'button', 'color', 'image', 'hidden'].includes(type)) {
            return;
          }
        }
        activeElementRef.current = inputEl;
        setValue(inputEl.value || '');
        const isNum = inputEl.type === 'number' || inputEl.inputMode === 'numeric' || inputEl.inputMode === 'decimal';
        setIsNumericMode(isNum);
        const placeholder = inputEl.placeholder || inputEl.name || inputEl.title || inputEl.getAttribute('aria-label') || '';
        setTitle(placeholder ? `EDYCJA: ${placeholder.toUpperCase()}` : 'KLAWIATURA DOTYKOWA');
        setIsOpen(true);
      }
    };

    window.addEventListener('focusin', handleFocusIn, true);
    window.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      window.removeEventListener('focusin', handleFocusIn, true);
      window.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, []);

  // Keyboard Handlers
  const handleKeyPress = (char: string) => {
    soundSynth.playDeepClick();
    const finalChar = isShift ? char.toUpperCase() : char;
    dispatchValueToTarget(value + finalChar);
  };

  const handleBackspace = () => {
    soundSynth.playDeepClick();
    dispatchValueToTarget(value.slice(0, -1));
  };

  const handleSpace = () => {
    soundSynth.playDeepClick();
    dispatchValueToTarget(value + ' ');
  };

  const handleClear = () => {
    soundSynth.playDeepClick();
    dispatchValueToTarget('');
  };

  const handleEnter = () => {
    soundSynth.playRelayClick(true);
    const el = activeElementRef.current;
    if (el) {
      // Trigger Enter key event on the target input
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
      
      // If inside a form, submit it
      if (el.form) {
        el.form.requestSubmit?.();
      }
      el.blur();
    }
    setIsOpen(false);
  };

  const handleShortcut = (shortcut: string) => {
    soundSynth.playDeepClick();
    dispatchValueToTarget(value + shortcut);
  };

  const activeRows = isSymbols ? SYMBOL_ROWS : QWERTY_ROWS;

  return (
    <VirtualKeyboardContext.Provider
      value={{
        isOpen,
        openKeyboard,
        closeKeyboard,
        toggleKeyboard,
        currentValue: value,
        setValue: dispatchValueToTarget
      }}
    >
      {children}

      {/* Floating Keyboard Summon / Toggle Button (Always visible on touchscreen) */}
      <button
        id="global-keyboard-toggle-btn"
        onClick={() => {
          soundSynth.playMembraneSnap();
          toggleKeyboard();
        }}
        className={`fixed bottom-14 right-3 z-40 p-3 rounded-full shadow-2xl border-2 transition-all flex items-center justify-center active:scale-95 ${
          isOpen
            ? 'bg-cyan-500 text-black border-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.6)] animate-pulse'
            : 'bg-neutral-900/90 hover:bg-neutral-800 text-cyan-400 border-neutral-700 hover:border-cyan-500 backdrop-blur'
        }`}
        title="Otwórz / Zamknij Klawiaturę Ekranową"
      >
        <KeyboardIcon className="w-5 h-5" />
      </button>

      {/* Virtual On-Screen Keyboard Root */}
      {isOpen && (
        <div
          id="global-virtual-keyboard-root"
          className="fixed bottom-0 left-0 right-0 z-50 bg-neutral-950/98 border-t-2 border-cyan-500/80 shadow-[0_-12px_40px_rgba(0,0,0,0.95)] backdrop-blur-xl flex flex-col items-center select-none font-mono text-neutral-100 transition-transform duration-200"
        >
          {/* Top Control Bar */}
          <div className="w-full bg-neutral-900/90 border-b border-neutral-800 px-3 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="p-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                <KeyboardIcon className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wide truncate max-w-[200px] sm:max-w-md">
                {title}
              </span>
              <span className="text-[11px] text-neutral-500 hidden sm:inline">
                ({value.length} zn.)
              </span>
            </div>

            {/* Quick Mode Switchers & Actions */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  soundSynth.playDeepClick();
                  setIsNumericMode(!isNumericMode);
                }}
                className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${
                  isNumericMode
                    ? 'bg-amber-600 text-white border-amber-400 shadow'
                    : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:bg-neutral-700'
                }`}
              >
                {isNumericMode ? 'KLAWIATURA QWERTY' : 'KLAWIATURA NUMERYCZNA (123)'}
              </button>

              {!isNumericMode && (
                <button
                  onClick={() => {
                    soundSynth.playDeepClick();
                    setShowPolish(!showPolish);
                  }}
                  className={`px-2 py-1 rounded text-xs font-bold border transition-all ${
                    showPolish
                      ? 'bg-cyan-600 text-white border-cyan-400'
                      : 'bg-neutral-800 text-neutral-300 border-neutral-700'
                  }`}
                  title="Polskie znaki (ą, ć, ę, ł, ń, ó, ś, ź, ż)"
                >
                  PL (ĄĘ)
                </button>
              )}

              <button
                onClick={handleClear}
                className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 active:bg-red-900 text-[11px] text-neutral-300 rounded border border-neutral-700"
              >
                WYCZYŚĆ
              </button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 text-neutral-400 hover:text-white rounded hover:bg-neutral-800"
                title={isMinimized ? 'Rozwiń' : 'Zwiń'}
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={closeKeyboard}
                className="p-1 bg-neutral-800 hover:bg-rose-900 text-neutral-300 hover:text-white rounded border border-neutral-700"
                title="Zamknij klawiaturę"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible Content */}
          {!isMinimized && (
            <div className="w-full max-w-4xl p-2 sm:p-3 flex flex-col gap-1.5">
              
              {/* Text Input Live Preview */}
              <div className="w-full px-3 py-1.5 bg-black/90 border border-cyan-500/40 rounded-lg flex items-center justify-between text-sm sm:text-base font-bold text-white shadow-inner overflow-x-auto">
                <span className="truncate">
                  {value || <span className="text-neutral-600 font-normal italic">Dotknij klawiszy, aby wpisać...</span>}
                </span>
                <span className="w-2 h-4 bg-cyan-400 animate-pulse ml-1 shrink-0" />
              </div>

              {/* Web URL / Terminal Shortcuts Bar */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[11px]">
                <span className="text-[10px] text-neutral-500 shrink-0 font-bold">SKRÓTY:</span>
                {URL_SHORTCUTS.map((sc) => (
                  <button
                    key={sc}
                    onClick={() => handleShortcut(sc)}
                    className="px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-cyan-300 shrink-0 active:scale-95 transition"
                  >
                    {sc}
                  </button>
                ))}
              </div>

              {/* Polish Characters Row */}
              {showPolish && !isNumericMode && (
                <div className="flex justify-center gap-1 bg-neutral-900/60 p-1 rounded-lg border border-neutral-800">
                  {POLISH_CHARS.map((char) => (
                    <button
                      key={char}
                      onClick={() => handleKeyPress(char)}
                      className="flex-1 max-w-[45px] py-1.5 bg-neutral-800 hover:bg-cyan-900 active:bg-cyan-600 border border-neutral-700 rounded text-sm font-bold text-cyan-200 active:scale-95 transition"
                    >
                      {isShift ? char.toUpperCase() : char}
                    </button>
                  ))}
                </div>
              )}

              {/* KEYBOARD VIEW 1: NUMERIC KEYPAD */}
              {isNumericMode ? (
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-w-md mx-auto w-full py-1">
                  {['7', '8', '9', '/'].map((k) => (
                    <button
                      key={k}
                      onClick={() => handleKeyPress(k)}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-cyan-700 border-2 border-neutral-700 rounded-xl text-lg font-bold text-white shadow active:scale-95 transition"
                    >
                      {k}
                    </button>
                  ))}
                  {['4', '5', '6', '*'].map((k) => (
                    <button
                      key={k}
                      onClick={() => handleKeyPress(k)}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-cyan-700 border-2 border-neutral-700 rounded-xl text-lg font-bold text-white shadow active:scale-95 transition"
                    >
                      {k}
                    </button>
                  ))}
                  {['1', '2', '3', '-'].map((k) => (
                    <button
                      key={k}
                      onClick={() => handleKeyPress(k)}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-cyan-700 border-2 border-neutral-700 rounded-xl text-lg font-bold text-white shadow active:scale-95 transition"
                    >
                      {k}
                    </button>
                  ))}
                  {['0', '.', '00', '+'].map((k) => (
                    <button
                      key={k}
                      onClick={() => handleKeyPress(k)}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-cyan-700 border-2 border-neutral-700 rounded-xl text-lg font-bold text-white shadow active:scale-95 transition"
                    >
                      {k}
                    </button>
                  ))}
                  <div className="col-span-4 grid grid-cols-3 gap-2 mt-1">
                    <button
                      onClick={handleBackspace}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 active:bg-rose-900 border-2 border-neutral-700 rounded-xl text-xs font-bold text-rose-300 flex items-center justify-center gap-1 active:scale-95"
                    >
                      <Delete className="w-4 h-4" />
                      <span>USUŃ</span>
                    </button>
                    <button
                      onClick={handleSpace}
                      className="py-3 bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-700 rounded-xl text-xs font-bold text-neutral-200 flex items-center justify-center gap-1 active:scale-95"
                    >
                      <Space className="w-4 h-4" />
                      <span>SPACJA</span>
                    </button>
                    <button
                      onClick={handleEnter}
                      className="py-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-400 border-2 border-emerald-400 rounded-xl text-xs font-black text-black flex items-center justify-center gap-1 shadow-lg active:scale-95"
                    >
                      <CornerDownLeft className="w-4 h-4" />
                      <span>ZATWIERDŹ</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* KEYBOARD VIEW 2: FULL QWERTY */
                <div className="flex flex-col gap-1 sm:gap-1.5 w-full">
                  {activeRows.map((row, rIdx) => (
                    <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5 w-full">
                      {rIdx === 2 && (
                        <button
                          onClick={() => {
                            soundSynth.playDeepClick();
                            setIsShift(!isShift);
                          }}
                          className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center shrink-0 ${
                            isShift
                              ? 'bg-cyan-500 text-black border-cyan-300 shadow-md'
                              : 'bg-neutral-800 text-neutral-300 border-neutral-700'
                          }`}
                          title="Shift / Wielkie litery"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                      )}

                      {row.map((k) => (
                        <button
                          key={k}
                          onClick={() => handleKeyPress(k)}
                          className="flex-1 max-w-[58px] py-2 sm:py-2.5 bg-gradient-to-b from-neutral-800 to-neutral-900 hover:from-neutral-700 hover:to-neutral-800 active:from-cyan-600 active:to-cyan-800 border border-neutral-700 active:border-cyan-400 rounded-lg text-sm sm:text-base font-bold text-white shadow active:scale-95 transition flex items-center justify-center"
                        >
                          {isShift ? k.toUpperCase() : k}
                        </button>
                      ))}

                      {rIdx === 2 && (
                        <button
                          onClick={handleBackspace}
                          className="px-3 sm:px-4 py-2 sm:py-2.5 bg-neutral-800 hover:bg-neutral-700 active:bg-rose-900 text-neutral-200 border border-neutral-700 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 active:scale-95"
                          title="Usuń znak (Backspace)"
                        >
                          <Delete className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {/* Bottom Row (Symbols, Space, Enter, Hide) */}
                  <div className="flex justify-center items-center gap-1 sm:gap-1.5 mt-0.5">
                    <button
                      onClick={() => {
                        soundSynth.playDeepClick();
                        setIsSymbols(!isSymbols);
                      }}
                      className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold border transition shrink-0 flex items-center gap-1 ${
                        isSymbols
                          ? 'bg-amber-600 text-white border-amber-400'
                          : 'bg-neutral-800 text-neutral-300 border-neutral-700'
                      }`}
                    >
                      <Hash className="w-3.5 h-3.5" />
                      <span>{isSymbols ? 'ABC' : '?123'}</span>
                    </button>

                    <button
                      onClick={handleSpace}
                      className="flex-1 max-w-md py-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-300 border border-neutral-700 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <Space className="w-4 h-4" />
                      <span>SPACJA</span>
                    </button>

                    <button
                      onClick={handleEnter}
                      className="px-4 sm:px-6 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-400 text-black border border-emerald-400 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 shadow-lg active:scale-95 shrink-0"
                    >
                      <CornerDownLeft className="w-4 h-4" />
                      <span>ZATWIERDŹ / ENTER</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </VirtualKeyboardContext.Provider>
  );
};
