/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Touchscreen Operator Scratchpad & Printing Notes with On-Screen Keyboard Integration
 * Fully Theme-Adaptive (Adapts to Active Graphic Style)
 */

import React, { useState, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { VirtualKeyboard } from '../common/VirtualKeyboard';
import { useAppTheme } from '../../context/ThemeContext';
import { FileText, Plus, Trash2, Save, Keyboard as KeyboardIcon, CheckCircle, Sparkles } from 'lucide-react';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  date: string;
}

const DEFAULT_NOTES: NoteItem[] = [
  {
    id: 'n1',
    title: 'Nastawy dla ABS / ASA (Voron 350)',
    content: 'Dysza 250°C, Stół 105°C, Komora 55°C, Flow 96%, PA 0.038. Wentylator 30% po 3 warstwie. Klej Magigoo na PEI.',
    date: '2026-08-25 14:30'
  },
  {
    id: 'n2',
    title: 'Kalibracja Z-Offset & Blacha Teksturowana',
    content: 'Z-Offset ustalony na -0.845 mm po wymianie dyszy na Volcano E3D CHT 0.4. Pierwsza warstwa idealna (squish bez przerw).',
    date: '2026-08-26 10:15'
  }
];

export const OperatorNotesCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();

  const [notes, setNotes] = useState<NoteItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ix_operator_notes');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return DEFAULT_NOTES;
  });

  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || 'n1');
  const [keyboardOpen, setKeyboardOpen] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('ix_operator_notes', JSON.stringify(notes));
      } catch {}
    }
  }, [notes]);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleUpdateContent = (newContent: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNoteId ? { ...n, content: newContent } : n))
    );
  };

  const handleUpdateTitle = (newTitle: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNoteId ? { ...n, title: newTitle } : n))
    );
  };

  const handleCreateNote = () => {
    soundSynth.playDeepClick();
    const newNote: NoteItem = {
      id: Date.now().toString(),
      title: `Nowa Notatka #${notes.length + 1}`,
      content: 'Wpisz treść notatki...',
      date: new Date().toLocaleString()
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleDeleteNote = (id: string) => {
    soundSynth.playDeepClick();
    if (notes.length <= 1) return;
    const filtered = notes.filter((n) => n.id !== id);
    setNotes(filtered);
    setActiveNoteId(filtered[0].id);
  };

  return (
    <div className={`w-full h-full flex flex-col p-2 sm:p-4 ${themeStyles.rootBg} font-sans select-none overflow-y-auto gap-3 transition-colors duration-300`}>
      {/* Top Header */}
      <div className={`flex flex-wrap items-center justify-between gap-3 p-3 ${themeStyles.cardBg} shadow-lg transition-colors duration-300`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${themeStyles.badgeActive} shrink-0`}>
            <FileText className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className={`text-xs uppercase tracking-widest ${themeStyles.subtleText} font-bold`}>
              NOTATNIK OPERATORA // SCRATCHPAD
            </div>
            <div className={`text-sm font-bold ${themeStyles.headingText}`}>
              ZAPISANE PARAMETRY I UWAGI WARSZTATOWE
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCreateNote}
            className={`px-3 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold flex items-center gap-1.5 shadow active:scale-95 transition-all`}
          >
            <Plus className="w-4 h-4" />
            <span>NOWA NOTATKA</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Notes List Left, Editor Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
        {/* List of Notes (4 Cols) */}
        <div className={`lg:col-span-4 p-3 ${themeStyles.cardBg} shadow-lg flex flex-col gap-2 overflow-y-auto max-h-[450px]`}>
          {notes.map((note) => {
            const isActive = note.id === activeNoteId;
            return (
              <div
                key={note.id}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setActiveNoteId(note.id);
                }}
                className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between gap-2 ${
                  isActive
                    ? `${themeStyles.innerBoxBg} border-2 ${themeStyles.accentBorder} shadow-md`
                    : `${themeStyles.innerBoxBg} opacity-80 hover:opacity-100 border-neutral-700/50`
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-xs font-bold truncate ${isActive ? themeStyles.accentText : themeStyles.headingText}`}>
                    {note.title}
                  </span>
                  {notes.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note.id);
                      }}
                      className={`${themeStyles.subtleText} hover:text-red-500 p-1`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className={`text-[11px] ${themeStyles.subtleText} line-clamp-2`}>{note.content}</p>
                <span className={`text-[9px] opacity-60`}>{note.date}</span>
              </div>
            );
          })}
        </div>

        {/* Editor Area (8 Cols) */}
        {activeNote && (
          <div className={`lg:col-span-8 p-4 ${themeStyles.cardBg} shadow-xl flex flex-col justify-between gap-3`}>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between border-b pb-2 opacity-90">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => handleUpdateTitle(e.target.value)}
                  className={`bg-transparent text-sm font-bold ${themeStyles.headingText} outline-none w-full border-b ${themeStyles.accentBorder} pb-1`}
                  placeholder="Tytuł notatki..."
                />
              </div>

              {/* Textarea Editor */}
              <textarea
                value={activeNote.content}
                onChange={(e) => handleUpdateContent(e.target.value)}
                onClick={() => setKeyboardOpen(true)}
                rows={9}
                className={`w-full p-3 ${themeStyles.inputBg} rounded-xl text-xs sm:text-sm outline-none resize-none leading-relaxed transition-colors`}
                placeholder="Wpisz treść notatki..."
              />
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2 border-t opacity-90">
              <button
                onClick={() => setKeyboardOpen(!keyboardOpen)}
                className={`px-3 py-1.5 ${themeStyles.secondaryBtn} text-xs font-bold flex items-center gap-1.5`}
              >
                <KeyboardIcon className="w-4 h-4" />
                <span>{keyboardOpen ? 'SCHOWAJ KLAWIATURĘ' : 'KLAWIATURA EKRANOWA'}</span>
              </button>

              <div className="flex items-center gap-2">
                {saveSuccess && (
                  <span className="text-xs text-emerald-500 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Zapisano
                  </span>
                )}
                <button
                  onClick={() => {
                    soundSynth.playRelayClick(true);
                    setSaveSuccess(true);
                    setTimeout(() => setSaveSuccess(false), 2000);
                  }}
                  className={`px-3.5 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold flex items-center gap-1.5 shadow`}
                >
                  <Save className="w-4 h-4" />
                  <span>ZAPISZ NOTATKĘ</span>
                </button>
              </div>
            </div>

            {/* Virtual Keyboard on Touch */}
            {keyboardOpen && (
              <div className="pt-2 animate-in slide-in-from-bottom">
                <VirtualKeyboard
                  value={activeNote.content}
                  onChange={(val) => handleUpdateContent(val)}
                  onClose={() => setKeyboardOpen(false)}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
