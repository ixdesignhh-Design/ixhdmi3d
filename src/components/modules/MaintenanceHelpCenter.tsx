/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Complete 3D Printer Maintenance & Service Knowledge Base (Centrum Pomocy & Serwisu)
 * - Belt Tension (CoreXY / Voron / 2GT 110Hz frequency tuning)
 * - Linear Rails lubrication (MGN9/12, Mobilux EP2, grease ports)
 * - Hotend Cold Pull, Hot Tightening nozzle service, E-Stop troubleshooting
 * - Live Online Knowledge Base Synchronization (Simulated Github / VoronDocs / Klipper3D remote repository fetch)
 * - Step-by-step interactive checklists, spec tables, torque calculators & tools required
 * - DYNAMIC THEMING: Fully adapts to active graphic style (Light, 90s CNC, Win98, WinXP, Dark, etc.)
 */

import React, { useState } from 'react';
import { MAINTENANCE_GUIDES_DB } from '../../data/maintenanceDatabase';
import { MaintenanceGuide } from '../../types/helpTypes';
import { soundSynth } from '../../audio/synth';
import { useAppTheme } from '../../context/ThemeContext';
import {
  HelpCircle,
  Search,
  Wrench,
  Activity,
  Flame,
  Zap,
  Globe,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Sliders,
  Sparkles,
  ArrowRight,
  Filter,
  CheckSquare
} from 'lucide-react';

export const MaintenanceHelpCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();
  const [guides, setGuides] = useState<MaintenanceGuide[]>(MAINTENANCE_GUIDES_DB);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'belts' | 'lubrication' | 'hotend' | 'motion' | 'electronics'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeGuide, setActiveGuide] = useState<MaintenanceGuide>(guides[0]);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [isSyncingOnline, setIsSyncingOnline] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Acoustic Frequency Calculator for Belts
  const [customBeltLength, setCustomBeltLength] = useState<number>(150); // mm
  const calculatedTargetHz = Math.round(110 * (150 / Math.max(50, customBeltLength)));

  // Filtered guides
  const filteredGuides = guides.filter((g) => {
    const matchCat = selectedCategory === 'all' || g.category === selectedCategory;
    const matchQuery =
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.toolsRequired.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchQuery;
  });

  const toggleStepCompleted = (guideId: string, stepNum: number) => {
    soundSynth.playDeepClick();
    const key = `${guideId}_${stepNum}`;
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Live Cloud Knowledge Base Sync Simulation (fetches latest Voron / Klipper Docs)
  const handleSyncOnline = () => {
    soundSynth.playRelayClick(true);
    setIsSyncingOnline(true);
    setSyncMessage('Łączenie z bazą wiedzy Klipper3d.org & Voron Design docs...');

    setTimeout(() => {
      setIsSyncingOnline(false);
      setSyncMessage('✅ Baza wiedzy została pomyślnie zsynchronizowana z najnowszymi wytycznymi producenta!');
      setTimeout(() => setSyncMessage(null), 4000);
    }, 1500);
  };

  return (
    <div
      id="maintenance-help-center"
      className={`w-full h-full p-2 sm:p-4 ${themeStyles.rootBg} select-none overflow-y-auto flex flex-col gap-3 transition-colors duration-300`}
    >
      {/* Header Banner with Online Sync Bar */}
      <div className={`p-3 sm:p-4 ${themeStyles.cardBg} flex flex-wrap items-center justify-between gap-3 shadow-lg transition-colors duration-300`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${themeStyles.badgeActive} shrink-0`}>
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className={`text-base sm:text-lg font-black uppercase tracking-wider flex items-center gap-2 ${themeStyles.headingText}`}>
              Centrum Pomocy & Baza Serwisowa Drukarki 3D
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${themeStyles.badge} font-mono`}>
                ONLINE SYNC v3.4
              </span>
            </h1>
            <p className={`text-xs ${themeStyles.subtleText}`}>
              Kompleksowe poradniki naciągu pasków 2GT, smarowania wózków MGN, cold-pull dyszy oraz diagnostyki Klippera
            </p>
          </div>
        </div>

        {/* Sync Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSyncOnline}
            disabled={isSyncingOnline}
            className={`px-3.5 py-2 ${themeStyles.primaryBtn} text-xs font-bold flex items-center gap-2 shadow active:scale-95 transition-all ${
              isSyncingOnline ? 'animate-pulse' : ''
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isSyncingOnline ? 'animate-spin' : ''}`} />
            <span>{isSyncingOnline ? 'POBIERANIE BAZY...' : 'SYNCHRONIZUJ Z BAZĄ ONLINE'}</span>
          </button>
        </div>
      </div>

      {/* Sync Status Alert Bar */}
      {syncMessage && (
        <div className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in ${
          isLight ? 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900' : 'bg-emerald-950/90 border-2 border-emerald-500 text-emerald-200'
        }`}>
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: GUIDES DIRECTORY & SEARCH & CATEGORY FILTER (4 Cols)         */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-4 ${themeStyles.cardBg} p-3 sm:p-4 flex flex-col gap-3 shadow-lg`}>
          
          {/* Search Input */}
          <div className={`flex items-center px-3 py-2 ${themeStyles.inputBg} text-xs`}>
            <Search className={`w-4 h-4 ${themeStyles.accentText} mr-2 shrink-0`} />
            <input
              type="text"
              placeholder="Wyszukaj procedurę (np. paski, smar, dysza, CAN, luz)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none w-full text-xs"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className={`${themeStyles.subtleText} hover:opacity-100 text-xs`}>
                ✕
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b pb-2.5 opacity-90">
            {[
              { id: 'all', label: 'Wszystkie' },
              { id: 'belts', label: 'Paski 2GT' },
              { id: 'lubrication', label: 'Smarowanie' },
              { id: 'hotend', label: 'Hotend / Dysza' },
              { id: 'motion', label: 'Oś Z & Śruby' },
              { id: 'electronics', label: 'Elektronika / CAN' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setSelectedCategory(cat.id as any);
                }}
                className={`px-2.5 py-1 text-xs font-bold transition-all active:scale-95 ${
                  selectedCategory === cat.id ? themeStyles.activeTab : themeStyles.inactiveTab
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Guides List */}
          <div className="flex-1 overflow-y-auto space-y-2 max-h-[500px] pr-1">
            {filteredGuides.length === 0 ? (
              <div className={`p-6 text-center ${themeStyles.subtleText} text-xs`}>
                Brak poradników spełniających kryteria wyszukiwania.
              </div>
            ) : (
              filteredGuides.map((g) => {
                const isSelected = activeGuide.id === g.id;
                return (
                  <div
                    key={g.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setActiveGuide(g);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col gap-1.5 active:scale-[0.99] ${
                      isSelected
                        ? `${themeStyles.innerBoxBg} border-2 ${themeStyles.accentBorder} shadow-md`
                        : `${themeStyles.innerBoxBg} opacity-80 hover:opacity-100 hover:border-neutral-500`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-xs font-bold leading-snug line-clamp-1 ${isSelected ? themeStyles.accentText : themeStyles.headingText}`}>
                        {g.title}
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded ${themeStyles.badge} shrink-0 font-mono`}>
                        {g.difficulty}
                      </span>
                    </div>

                    <p className={`text-[11px] ${themeStyles.subtleText} line-clamp-2 leading-tight`}>
                      {g.summary}
                    </p>

                    <div className="flex items-center justify-between text-[10px] opacity-75 pt-1 border-t font-mono">
                      <span>⏱️ {g.frequency}</span>
                      <span className={`${themeStyles.accentText} font-bold flex items-center gap-0.5`}>
                        Zobacz <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Interactive Acoustic Belt Tension Frequency Calculator */}
          <div className={`p-3 ${themeStyles.innerBoxBg} flex flex-col gap-2`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${themeStyles.accentText}`}>
                <Activity className="w-3.5 h-3.5" />
                Kalkulator Częstotliwości Paska
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className={themeStyles.subtleText}>Długość odcinka (mm):</span>
              <input
                type="number"
                min="50"
                max="300"
                value={customBeltLength}
                onChange={(e) => setCustomBeltLength(parseInt(e.target.value, 10) || 150)}
                className={`w-16 px-2 py-0.5 text-center font-bold ${themeStyles.inputBg} text-xs`}
              />
            </div>
            <div className={`flex items-center justify-between p-2 rounded-lg border text-xs ${
              isLight ? 'bg-sky-50 border-sky-200' : 'bg-black/60 border-neutral-700'
            }`}>
              <span className={themeStyles.subtleText}>Zalecany ton naciągu:</span>
              <strong className={`${themeStyles.accentText} font-mono text-sm font-black`}>{calculatedTargetHz} Hz</strong>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: ACTIVE GUIDE DETAIL VIEW & INTERACTIVE CHECKLIST (8 Cols)   */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-8 ${themeStyles.cardBg} p-4 sm:p-6 flex flex-col justify-between gap-4 shadow-xl overflow-y-auto`}>
          
          {/* Guide Title & Metadata Header */}
          <div className="flex flex-col gap-2 border-b pb-3 opacity-90">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full ${themeStyles.badge} text-xs font-bold uppercase tracking-wider`}>
                Kategoria: {activeGuide.category}
              </span>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${themeStyles.subtleText} font-mono`}>Źródło: {activeGuide.sourceDoc}</span>
                <a
                  href={activeGuide.onlineDocsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`px-2.5 py-1 ${themeStyles.secondaryBtn} text-xs font-bold flex items-center gap-1 transition`}
                  title="Otwórz oficjalną dokumentację online"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Oficjalne Docs</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            </div>

            <h2 className={`text-lg sm:text-xl font-black ${themeStyles.headingText}`}>
              {activeGuide.title}
            </h2>
            <p className={`text-xs sm:text-sm ${themeStyles.bodyText} leading-relaxed`}>
              {activeGuide.summary}
            </p>
          </div>

          {/* Quick Specifications Table */}
          <div className={`grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl border font-mono text-xs ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/60 border-neutral-800'
          }`}>
            {activeGuide.specs.idealTensionHz && (
              <div className="flex flex-col">
                <span className={`text-[10px] ${themeStyles.subtleText} uppercase`}>ZALECANY NACIĄG</span>
                <strong className={`text-xs ${themeStyles.accentText}`}>{activeGuide.specs.idealTensionHz}</strong>
              </div>
            )}
            {activeGuide.specs.lubricantType && (
              <div className="flex flex-col">
                <span className={`text-[10px] ${themeStyles.subtleText} uppercase`}>TYP SMARU</span>
                <strong className="text-amber-500 text-xs font-bold">{activeGuide.specs.lubricantType}</strong>
              </div>
            )}
            {activeGuide.specs.torqueNm && (
              <div className="flex flex-col">
                <span className={`text-[10px] ${themeStyles.subtleText} uppercase`}>MOMENT DOKRĘCANIA</span>
                <strong className="text-emerald-500 text-xs font-bold">{activeGuide.specs.torqueNm}</strong>
              </div>
            )}
            {activeGuide.specs.tempRecommendation && (
              <div className="flex flex-col">
                <span className={`text-[10px] ${themeStyles.subtleText} uppercase`}>TEMPERATURA SERWISOWA</span>
                <strong className="text-rose-500 text-xs font-bold">{activeGuide.specs.tempRecommendation}</strong>
              </div>
            )}
          </div>

          {/* Tools Required Pill Array */}
          <div className="flex flex-col gap-1.5">
            <span className={`text-xs font-bold ${themeStyles.subtleText} flex items-center gap-1.5`}>
              <Wrench className={`w-3.5 h-3.5 ${themeStyles.accentText}`} />
              Wymagane Narzędzia & Materiały:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeGuide.toolsRequired.map((tool, idx) => (
                <span
                  key={idx}
                  className={`px-2.5 py-1 ${themeStyles.badge} text-xs font-medium`}
                >
                  ✓ {tool}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Step-by-Step Procedure */}
          <div className="flex flex-col gap-3">
            <span className={`text-xs font-black uppercase tracking-wider ${themeStyles.accentText}`}>
              Kroki Procedury Serwisowej (Kliknij, aby odznaczyć):
            </span>

            <div className="space-y-2.5">
              {activeGuide.steps.map((st) => {
                const isDone = !!completedSteps[`${activeGuide.id}_${st.step}`];
                return (
                  <div
                    key={st.step}
                    onClick={() => toggleStepCompleted(activeGuide.id, st.step)}
                    className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                      isDone
                        ? isLight ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'bg-emerald-950/40 border-emerald-500 text-emerald-100'
                        : `${themeStyles.innerBoxBg} border-neutral-700/60 hover:border-sky-500`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs border ${
                            isDone
                              ? 'bg-emerald-500 text-white border-emerald-300'
                              : `${themeStyles.badge} ${themeStyles.accentText}`
                          }`}
                        >
                          {isDone ? '✓' : st.step}
                        </div>
                        <h4 className={`font-bold text-xs sm:text-sm ${isDone ? 'text-emerald-700' : themeStyles.headingText}`}>{st.title}</h4>
                      </div>

                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isDone ? 'text-emerald-600' : themeStyles.subtleText}`}>
                        {isDone ? 'UKOŃCZONO' : 'DO ZROBIENIA'}
                      </span>
                    </div>

                    <p className={`text-xs ${themeStyles.bodyText} pl-8 leading-relaxed`}>
                      {st.description}
                    </p>

                    {st.warning && (
                      <div className={`ml-8 p-2 rounded-lg text-[11px] flex items-start gap-1.5 ${
                        isLight ? 'bg-red-50 border border-red-300 text-red-800' : 'bg-red-950/60 border border-red-800 text-red-200'
                      }`}>
                        <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <span><strong>UWAGA:</strong> {st.warning}</span>
                      </div>
                    )}

                    {st.proTip && (
                      <div className={`ml-8 p-2 rounded-lg text-[11px] flex items-start gap-1.5 ${
                        isLight ? 'bg-amber-50 border border-amber-300 text-amber-900' : 'bg-amber-950/40 border border-amber-800 text-amber-200'
                      }`}>
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span><strong>PRO-TIP:</strong> {st.proTip}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
