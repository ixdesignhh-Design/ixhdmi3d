/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Global Unified Theme Context for Voron / Klipper HMI
 * Ensures that EVERY application & module dynamically adapts its interface
 * to the currently selected visual graphic style (Studio Light, 90s CNC, Win98, WinXP, Fighter Jet, etc.)
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeId, CustomThemeConfig } from '../types';

export type AppModuleId =
  | 'cockpit'
  | 'radio_analog'
  | 'browser_center'
  | 'mini_games'
  | 'weather_calendar'
  | 'notes_center'
  | 'help_center'
  | 'full_calib'
  | 'imu_lab'
  | 'workshop'
  | 'media_ai'
  | 'gc9a01_dial';

export interface GraphicThemeInfo {
  id: ThemeId;
  name: string;
  desc: string;
  isLight: boolean;
}

export const GRAPHIC_THEMES: GraphicThemeInfo[] = [
  {
    id: 'classic_90s_cnc',
    name: 'Klasyczny Pulpit CNC (Lata 90.)',
    desc: 'Zielony ekran CRT, heble przełącznikowe, metalowe pokrętła i analogowe wskaźniki',
    isLight: false
  },
  {
    id: 'studio_light',
    name: 'Jasny Warsztat (Clean Studio)',
    desc: 'Czysty, jasny interfejs warsztatowy o wysokim kontraście do jasnych pomieszczeń',
    isLight: true
  },
  {
    id: 'win98',
    name: 'Windows 98 Classic HMI',
    desc: 'Szare bevelowane okna retro, czcionka Tahoma, niebieski pasek zadań i klasyczne przyciski',
    isLight: true
  },
  {
    id: 'win_xp',
    name: 'Windows XP Luna',
    desc: 'Błękitny styl Luna z zielonym przyciskiem Start, obłymi oknami i kultową tapetą Bliss',
    isLight: false
  },
  {
    id: 'fighter_jet',
    name: 'Fighter Jet HUD (Cyberpunk)',
    desc: 'Kokpit myśliwca z cyjanowo-bursztynowym celownikiem HUD i heblem gazu',
    isLight: false
  },
  {
    id: 'studio_dark',
    name: 'Ciemny OLED (Clean Dark)',
    desc: 'Głęboka czerń z neonowymi wskaźnikami laserowymi chroniąca wzrok w nocy',
    isLight: false
  },
  {
    id: 'industrial_3d',
    name: 'Maszyna 3D Przemysłowa',
    desc: 'Wypukłe klawisze membranowe CNC, potencjometry obrotowe i grzybek awaryjny',
    isLight: false
  },
  {
    id: 'cnc_cockpit',
    name: 'CNC Mach3 Cockpit',
    desc: 'Przemysłowy pulpit sterowniczy z wielkimi cyfrowymi DRO i joggerem',
    isLight: false
  },
  {
    id: 'oscilloscope',
    name: 'Oscyloskop Tektronix CRT',
    desc: 'Zielony fosforowy wyświetlacz wektorowy z siatką pomiarową i falą rezonansu',
    isLight: false
  },
  {
    id: 'dj_mixer',
    name: 'DJ Mixer Deck',
    desc: 'Podświetlane pady perkusyjne, suwaki crossfader i wskaźniki VU-meter',
    isLight: false
  },
  {
    id: 'modular',
    name: 'Modular Studio Rack',
    desc: 'Rack syntezatora modularnego z kablami krosowniczymi i wskaźnikami CV',
    isLight: false
  },
  {
    id: 'custom_studio',
    name: 'Customizer Studio',
    desc: 'Dowolna konfiguracja kolorów, czcionek, tła i układu modułów',
    isLight: false
  }
];

export interface ThemeStyles {
  themeId: ThemeId;
  name: string;
  isLight: boolean;
  
  // Layout & Containers
  rootBg: string;
  cardBg: string;
  cardHeaderBg: string;
  innerBoxBg: string;
  
  // Borders & Accents
  borderColor: string;
  accentBorder: string;
  accentText: string;
  subtleText: string;
  headingText: string;
  bodyText: string;
  
  // Buttons & Controls
  primaryBtn: string;
  secondaryBtn: string;
  dangerBtn: string;
  activeTab: string;
  inactiveTab: string;
  
  // Form Controls
  inputBg: string;
  
  // Indicators & Badges
  badge: string;
  badgeActive: string;
  
  // Top / Bottom Shells
  headerBg: string;
  headerBorder: string;
  bottomBarBg: string;
  bottomBarBorder: string;
}

const DEFAULT_CUSTOM_CONFIG: CustomThemeConfig = {
  fontFamily: 'mono',
  accentColor: 'cyan',
  bgStyle: 'carbon',
  layoutDensity: 'balanced',
  buttonStyle: 'chamfered_hud',
  showLiveGcode: true,
  showWebcam: true,
  showGc9a01Mini: true,
  showThrottle: true,
  showTempsChart: true,
  showImuVibration: true,
  showQuickTools: true
};

export const THEME_STYLES_MAP: Record<ThemeId, ThemeStyles> = {
  studio_light: {
    themeId: 'studio_light',
    name: 'Jasny Warsztat',
    isLight: true,
    rootBg: 'bg-[#f1f5f9] text-slate-900',
    cardBg: 'bg-white border border-slate-200/90 text-slate-900 shadow-sm rounded-2xl',
    cardHeaderBg: 'bg-slate-50 border-b border-slate-200 text-slate-800 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-slate-50/90 border border-slate-200 rounded-xl',
    borderColor: 'border-slate-200',
    accentBorder: 'border-sky-500',
    accentText: 'text-sky-600 font-bold',
    subtleText: 'text-slate-500',
    headingText: 'text-slate-900 font-extrabold',
    bodyText: 'text-slate-800',
    primaryBtn: 'bg-sky-600 hover:bg-sky-500 text-white font-bold shadow-sm rounded-xl active:scale-95 transition-all',
    secondaryBtn: 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-sky-600 text-white font-bold shadow rounded-xl border border-sky-400',
    inactiveTab: 'bg-slate-200/80 text-slate-700 hover:bg-slate-300 hover:text-slate-900 rounded-xl',
    inputBg: 'bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl',
    badge: 'bg-sky-50 text-sky-700 border border-sky-200 rounded-lg font-bold',
    badgeActive: 'bg-sky-600 text-white font-bold rounded-lg',
    headerBg: 'bg-white/95 border-b border-slate-200 shadow-sm text-slate-900 backdrop-blur-md',
    headerBorder: 'border-b border-slate-200',
    bottomBarBg: 'bg-white/95 border-t border-slate-200 text-slate-900 backdrop-blur-md',
    bottomBarBorder: 'border-t border-slate-200',
  },

  classic_90s_cnc: {
    themeId: 'classic_90s_cnc',
    name: 'Klasyczny Pulpit CNC (Lata 90.)',
    isLight: false,
    rootBg: 'bg-[#121519] text-amber-100 font-mono',
    cardBg: 'bg-[#1c2129] border-2 border-neutral-700 text-amber-100 shadow-xl rounded-2xl',
    cardHeaderBg: 'bg-[#272e38] border-b-2 border-neutral-700 text-amber-400 font-black px-4 py-3 rounded-t-2xl tracking-wider',
    innerBoxBg: 'bg-[#151920] border-2 border-neutral-800 rounded-xl',
    borderColor: 'border-neutral-700',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-400 font-black font-mono',
    subtleText: 'text-neutral-400',
    headingText: 'text-amber-400 font-black font-mono',
    bodyText: 'text-amber-100',
    primaryBtn: 'bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-black border-2 border-yellow-300 shadow-md rounded-xl active:scale-95 transition-all',
    secondaryBtn: 'bg-[#272e38] hover:bg-[#343d4a] text-amber-200 border-2 border-neutral-700 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-gradient-to-r from-red-600 to-rose-700 text-white font-black border-2 border-red-400 rounded-xl shadow active:scale-95',
    activeTab: 'bg-amber-500 text-black font-black border-2 border-yellow-300 shadow-md rounded-xl',
    inactiveTab: 'bg-[#202630] text-neutral-400 hover:text-amber-200 border border-neutral-700 rounded-xl',
    inputBg: 'bg-black/90 border-2 border-neutral-700 text-amber-300 placeholder-neutral-500 font-mono focus:border-amber-400 rounded-xl',
    badge: 'bg-black text-amber-400 border border-neutral-700 rounded-lg font-bold font-mono',
    badgeActive: 'bg-amber-500 text-black font-black rounded-lg',
    headerBg: 'bg-gradient-to-r from-[#202630] via-[#2a3240] to-[#202630] border-b-4 border-[#0e1115] shadow-xl',
    headerBorder: 'border-b-4 border-[#0e1115]',
    bottomBarBg: 'bg-gradient-to-t from-[#0e1115] to-[#1a1f26] border-t-4 border-[#0e1115]',
    bottomBarBorder: 'border-t-4 border-[#0e1115]',
  },

  win98: {
    themeId: 'win98',
    name: 'Classic Windows 98',
    isLight: true,
    rootBg: 'bg-[#008080] text-black font-sans',
    cardBg: 'bg-[#c0c0c0] border-t-2 border-l-2 border-t-white border-l-white border-r-2 border-b-2 border-r-gray-800 border-b-gray-800 text-black shadow-md rounded-none',
    cardHeaderBg: 'bg-gradient-to-r from-[#000080] to-[#1084d0] text-white font-bold px-3 py-1.5 rounded-none flex items-center justify-between text-xs',
    innerBoxBg: 'bg-white border-2 border-t-gray-800 border-l-gray-800 border-r-white border-b-white p-2 rounded-none',
    borderColor: 'border-gray-600',
    accentBorder: 'border-[#000080]',
    accentText: 'text-[#000080] font-bold',
    subtleText: 'text-gray-700',
    headingText: 'text-black font-bold',
    bodyText: 'text-black',
    primaryBtn: 'bg-[#c0c0c0] border-t-2 border-l-2 border-t-white border-l-white border-r-2 border-b-2 border-r-black border-b-black active:border-t-black active:border-l-black active:border-r-white active:border-b-white text-black font-bold px-3 py-1 text-xs shadow rounded-none active:scale-[0.98]',
    secondaryBtn: 'bg-[#c0c0c0] border-t-2 border-l-2 border-t-white border-l-white border-r-2 border-b-2 border-r-gray-700 border-b-gray-700 text-black font-semibold px-3 py-1 text-xs rounded-none',
    dangerBtn: 'bg-[#c0c0c0] border-t-2 border-l-2 border-t-white border-l-white border-r-2 border-b-2 border-r-red-900 border-b-red-900 text-red-900 font-bold px-3 py-1 text-xs rounded-none',
    activeTab: 'bg-[#c0c0c0] border-t-2 border-l-2 border-t-white border-l-white border-r-2 border-b-0 border-r-gray-800 text-black font-bold rounded-none px-3 py-1',
    inactiveTab: 'bg-[#a4a4a4] border border-gray-600 text-gray-800 hover:text-black rounded-none px-3 py-1',
    inputBg: 'bg-white border-2 border-t-gray-800 border-l-gray-800 border-r-white border-b-white text-black placeholder-gray-500 rounded-none text-xs',
    badge: 'bg-[#c0c0c0] text-black border border-gray-700 px-2 py-0.5 text-xs rounded-none font-bold',
    badgeActive: 'bg-[#000080] text-white font-bold px-2 py-0.5 text-xs rounded-none',
    headerBg: 'bg-[#000080] text-white border-b-2 border-[#000040]',
    headerBorder: 'border-b-2 border-[#000040]',
    bottomBarBg: 'bg-[#c0c0c0] border-t-2 border-white text-black',
    bottomBarBorder: 'border-t-2 border-white',
  },

  win_xp: {
    themeId: 'win_xp',
    name: 'Windows XP Luna',
    isLight: true,
    rootBg: 'bg-[#ece9d8] text-slate-900',
    cardBg: 'bg-white border-2 border-[#0055ea]/30 rounded-2xl text-slate-900 shadow-md',
    cardHeaderBg: 'bg-gradient-to-r from-[#0055ea] via-[#0b6aff] to-[#0055ea] text-white font-bold px-4 py-2.5 rounded-t-2xl shadow-inner',
    innerBoxBg: 'bg-[#f5f4ed] border border-[#d6d3c4] rounded-xl',
    borderColor: 'border-[#7f9db9]',
    accentBorder: 'border-[#0055ea]',
    accentText: 'text-[#0055ea] font-bold',
    subtleText: 'text-slate-600',
    headingText: 'text-slate-900 font-extrabold',
    bodyText: 'text-slate-800',
    primaryBtn: 'bg-gradient-to-b from-[#3882ff] to-[#0055ea] hover:from-[#4b91ff] hover:to-[#0047c4] text-white font-bold rounded-xl shadow-md border border-[#0038a8] active:scale-95 transition-all',
    secondaryBtn: 'bg-gradient-to-b from-[#fbfbfb] to-[#e4e4e4] hover:from-white hover:to-[#d6d6d6] text-slate-800 border border-slate-400 font-semibold rounded-xl shadow-sm active:scale-95 transition-all',
    dangerBtn: 'bg-gradient-to-b from-[#ff5454] to-[#cc1111] text-white font-bold rounded-xl shadow border border-[#990000] active:scale-95',
    activeTab: 'bg-[#0055ea] text-white font-bold rounded-xl shadow border border-[#0038a8]',
    inactiveTab: 'bg-[#dfdcce] text-slate-700 hover:bg-[#d0cdc0] rounded-xl',
    inputBg: 'bg-white border-2 border-[#7f9db9] rounded-xl text-slate-900 placeholder-slate-400 focus:border-[#0055ea]',
    badge: 'bg-[#e6f0ff] text-[#0055ea] border border-[#a6c8ff] rounded-lg font-bold',
    badgeActive: 'bg-[#0055ea] text-white font-bold rounded-lg',
    headerBg: 'bg-gradient-to-r from-[#0055ea] via-[#0b6aff] to-[#0055ea] text-white border-b-2 border-[#0038a8] shadow-md',
    headerBorder: 'border-b-2 border-[#0038a8]',
    bottomBarBg: 'bg-gradient-to-r from-[#245edb] via-[#3f8cf3] to-[#245edb] border-t-2 border-[#1642a8] text-white',
    bottomBarBorder: 'border-t-2 border-[#1642a8]',
  },

  fighter_jet: {
    themeId: 'fighter_jet',
    name: 'Fighter Jet HUD',
    isLight: false,
    rootBg: 'bg-[#080d16] text-amber-100 font-mono',
    cardBg: 'bg-[#0d1422]/95 border border-amber-900/60 rounded-2xl text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.06)]',
    cardHeaderBg: 'bg-[#141f33] border-b border-amber-900/80 text-amber-400 font-bold px-4 py-3 rounded-t-2xl font-mono tracking-wider',
    innerBoxBg: 'bg-[#090f1a] border border-amber-950 rounded-xl',
    borderColor: 'border-amber-900/60',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-400 font-bold',
    subtleText: 'text-amber-400/60',
    headingText: 'text-amber-400 font-black',
    bodyText: 'text-amber-100',
    primaryBtn: 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-black rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.4)] active:scale-95 transition-all',
    secondaryBtn: 'bg-[#141f33] hover:bg-[#1c2b46] text-amber-300 border border-amber-900/80 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-gradient-to-r from-red-600 to-rose-700 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-amber-500 text-black font-black rounded-xl shadow-[0_0_12px_rgba(245,158,11,0.4)]',
    inactiveTab: 'bg-[#0d1422] text-amber-300/60 hover:text-amber-200 border border-amber-950 rounded-xl',
    inputBg: 'bg-black/90 border border-amber-900/80 text-amber-200 placeholder-amber-700 font-mono focus:border-amber-400 rounded-xl',
    badge: 'bg-black text-amber-400 border border-amber-800 rounded-lg font-bold',
    badgeActive: 'bg-amber-500 text-black font-black rounded-lg',
    headerBg: 'bg-gradient-to-r from-[#0d1522] via-[#141e30] to-[#0d1522] border-b-2 border-amber-900/60',
    headerBorder: 'border-b-2 border-amber-900/60',
    bottomBarBg: 'bg-[#0b101a] border-t-2 border-amber-900/60',
    bottomBarBorder: 'border-t-2 border-amber-900/60',
  },

  studio_dark: {
    themeId: 'studio_dark',
    name: 'Ciemny OLED',
    isLight: false,
    rootBg: 'bg-black text-cyan-100 font-mono',
    cardBg: 'bg-[#080c14] border border-cyan-950/90 rounded-2xl text-cyan-100 shadow-2xl',
    cardHeaderBg: 'bg-[#0e1626] border-b border-cyan-900/60 text-cyan-400 font-bold px-4 py-3 rounded-t-2xl font-mono',
    innerBoxBg: 'bg-[#04060a] border border-cyan-950 rounded-xl',
    borderColor: 'border-cyan-950',
    accentBorder: 'border-cyan-500',
    accentText: 'text-cyan-400 font-bold',
    subtleText: 'text-cyan-400/60',
    headingText: 'text-cyan-300 font-extrabold',
    bodyText: 'text-cyan-100',
    primaryBtn: 'bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95 transition-all',
    secondaryBtn: 'bg-[#0e1626] hover:bg-[#18233c] text-cyan-300 border border-cyan-900/80 rounded-xl font-bold active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-cyan-500 text-black font-bold rounded-xl shadow',
    inactiveTab: 'bg-[#090e18] text-cyan-400/60 hover:text-cyan-200 border border-cyan-950 rounded-xl',
    inputBg: 'bg-black/90 border border-cyan-900 text-cyan-200 placeholder-cyan-800 focus:border-cyan-400 rounded-xl',
    badge: 'bg-black text-cyan-400 border border-cyan-800 rounded-lg font-bold',
    badgeActive: 'bg-cyan-500 text-black font-bold rounded-lg',
    headerBg: 'bg-[#060910] border-b border-cyan-950',
    headerBorder: 'border-b border-cyan-950',
    bottomBarBg: 'bg-[#04060a] border-t border-cyan-950',
    bottomBarBorder: 'border-t border-cyan-950',
  },

  oscilloscope: {
    themeId: 'oscilloscope',
    name: 'Oscyloskop Tektronix',
    isLight: false,
    rootBg: 'bg-[#010a02] text-lime-200 font-mono',
    cardBg: 'bg-[#041507] border-2 border-lime-800/80 rounded-2xl text-lime-100 shadow-[0_0_25px_rgba(34,197,94,0.15)]',
    cardHeaderBg: 'bg-[#07240c] border-b-2 border-lime-800 text-lime-400 font-mono font-bold px-4 py-3 rounded-t-2xl tracking-wider',
    innerBoxBg: 'bg-[#020b03] border border-lime-900 rounded-xl',
    borderColor: 'border-lime-900',
    accentBorder: 'border-lime-500',
    accentText: 'text-lime-400 font-mono font-bold',
    subtleText: 'text-lime-500/60',
    headingText: 'text-lime-300 font-mono font-black',
    bodyText: 'text-lime-100',
    primaryBtn: 'bg-lime-500 hover:bg-lime-400 text-black font-black rounded-xl shadow-[0_0_18px_rgba(132,204,22,0.5)] border border-lime-300 active:scale-95 transition-all',
    secondaryBtn: 'bg-[#07240c] hover:bg-[#0c3614] text-lime-300 border border-lime-800 font-mono rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-lime-500 text-black font-black rounded-xl shadow',
    inactiveTab: 'bg-[#031105] text-lime-400/60 hover:text-lime-200 border border-lime-950 rounded-xl',
    inputBg: 'bg-black/90 border border-lime-800 text-lime-300 placeholder-lime-800 font-mono focus:border-lime-400 rounded-xl',
    badge: 'bg-black text-lime-400 border border-lime-700 rounded-lg font-bold font-mono',
    badgeActive: 'bg-lime-500 text-black font-black rounded-lg',
    headerBg: 'bg-[#021004] border-b-2 border-lime-900',
    headerBorder: 'border-b-2 border-lime-900',
    bottomBarBg: 'bg-[#010802] border-t-2 border-lime-900',
    bottomBarBorder: 'border-t-2 border-lime-900',
  },

  industrial_3d: {
    themeId: 'industrial_3d',
    name: 'Maszyna 3D',
    isLight: false,
    rootBg: 'bg-[#11141a] text-yellow-100',
    cardBg: 'bg-[#181d26] border-2 border-yellow-800/60 rounded-2xl text-yellow-100 shadow-xl',
    cardHeaderBg: 'bg-[#222936] border-b-2 border-yellow-800 text-yellow-400 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#12161f] border border-yellow-950 rounded-xl',
    borderColor: 'border-yellow-900/60',
    accentBorder: 'border-yellow-500',
    accentText: 'text-yellow-400 font-bold',
    subtleText: 'text-yellow-400/60',
    headingText: 'text-yellow-300 font-extrabold',
    bodyText: 'text-yellow-100',
    primaryBtn: 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black rounded-xl shadow-md active:scale-95 transition-all',
    secondaryBtn: 'bg-[#222936] hover:bg-[#2e3748] text-yellow-200 border border-yellow-800/70 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-yellow-500 text-black font-black rounded-xl shadow',
    inactiveTab: 'bg-[#151922] text-yellow-300/60 hover:text-yellow-200 border border-yellow-950 rounded-xl',
    inputBg: 'bg-black/90 border border-yellow-800/80 text-yellow-200 placeholder-yellow-800 focus:border-yellow-400 rounded-xl',
    badge: 'bg-black text-yellow-400 border border-yellow-700 rounded-lg font-bold',
    badgeActive: 'bg-yellow-500 text-black font-black rounded-lg',
    headerBg: 'bg-gradient-to-r from-[#171c26] to-[#222936] border-b-2 border-yellow-900',
    headerBorder: 'border-b-2 border-yellow-900',
    bottomBarBg: 'bg-[#11141a] border-t-2 border-yellow-900',
    bottomBarBorder: 'border-t-2 border-yellow-900',
  },

  cnc_cockpit: {
    themeId: 'cnc_cockpit',
    name: 'CNC Mach3 Cockpit',
    isLight: false,
    rootBg: 'bg-[#0a0f1d] text-blue-100 font-mono',
    cardBg: 'bg-[#11192e] border-2 border-blue-900/70 rounded-2xl text-blue-100 shadow-xl',
    cardHeaderBg: 'bg-[#182442] border-b-2 border-blue-900 text-blue-400 font-bold px-4 py-3 rounded-t-2xl font-mono',
    innerBoxBg: 'bg-[#0c1222] border border-blue-950 rounded-xl',
    borderColor: 'border-blue-900/70',
    accentBorder: 'border-blue-500',
    accentText: 'text-blue-400 font-bold',
    subtleText: 'text-blue-400/60',
    headingText: 'text-blue-300 font-black',
    bodyText: 'text-blue-100',
    primaryBtn: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#182442] hover:bg-[#23335c] text-blue-200 border border-blue-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-blue-600 text-white font-bold rounded-xl shadow',
    inactiveTab: 'bg-[#0f1629] text-blue-300/60 hover:text-blue-200 border border-blue-950 rounded-xl',
    inputBg: 'bg-black/90 border border-blue-900 text-blue-200 placeholder-blue-800 focus:border-blue-400 rounded-xl',
    badge: 'bg-black text-blue-400 border border-blue-800 rounded-lg font-bold',
    badgeActive: 'bg-blue-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0d1426] border-b-2 border-blue-900',
    headerBorder: 'border-b-2 border-blue-900',
    bottomBarBg: 'bg-[#090d1a] border-t-2 border-blue-900',
    bottomBarBorder: 'border-t-2 border-blue-900',
  },

  dj_mixer: {
    themeId: 'dj_mixer',
    name: 'DJ Mixer Deck',
    isLight: false,
    rootBg: 'bg-[#120c08] text-orange-100',
    cardBg: 'bg-[#1e140e] border-2 border-orange-900/70 rounded-2xl text-orange-100 shadow-xl',
    cardHeaderBg: 'bg-[#2a1b13] border-b-2 border-orange-900 text-orange-400 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#150d09] border border-orange-950 rounded-xl',
    borderColor: 'border-orange-900/70',
    accentBorder: 'border-orange-500',
    accentText: 'text-orange-400 font-bold',
    subtleText: 'text-orange-400/60',
    headingText: 'text-orange-300 font-extrabold',
    bodyText: 'text-orange-100',
    primaryBtn: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-black font-black rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#2a1b13] hover:bg-[#3b261b] text-orange-200 border border-orange-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-orange-500 text-black font-black rounded-xl shadow',
    inactiveTab: 'bg-[#19100a] text-orange-300/60 hover:text-orange-200 border border-orange-950 rounded-xl',
    inputBg: 'bg-black/90 border border-orange-900 text-orange-200 placeholder-orange-800 focus:border-orange-400 rounded-xl',
    badge: 'bg-black text-orange-400 border border-orange-800 rounded-lg font-bold',
    badgeActive: 'bg-orange-500 text-black font-black rounded-lg',
    headerBg: 'bg-[#180f0a] border-b-2 border-orange-900',
    headerBorder: 'border-b-2 border-orange-900',
    bottomBarBg: 'bg-[#100a06] border-t-2 border-orange-900',
    bottomBarBorder: 'border-t-2 border-orange-900',
  },

  modular: {
    themeId: 'modular',
    name: 'Modular Studio',
    isLight: false,
    rootBg: 'bg-[#0b101b] text-indigo-100',
    cardBg: 'bg-[#131b2c] border border-indigo-900/60 rounded-2xl text-indigo-100 shadow-xl',
    cardHeaderBg: 'bg-[#1b263e] border-b border-indigo-900 text-indigo-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0d1320] border border-indigo-950 rounded-xl',
    borderColor: 'border-indigo-900/60',
    accentBorder: 'border-indigo-500',
    accentText: 'text-indigo-400 font-bold',
    subtleText: 'text-indigo-400/60',
    headingText: 'text-indigo-200 font-extrabold',
    bodyText: 'text-indigo-100',
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#1b263e] hover:bg-[#253455] text-indigo-200 border border-indigo-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-indigo-600 text-white font-bold rounded-xl shadow',
    inactiveTab: 'bg-[#101726] text-indigo-300/60 hover:text-indigo-200 border border-indigo-950 rounded-xl',
    inputBg: 'bg-black/90 border border-indigo-900 text-indigo-200 placeholder-indigo-800 focus:border-indigo-400 rounded-xl',
    badge: 'bg-black text-indigo-400 border border-indigo-800 rounded-lg font-bold',
    badgeActive: 'bg-indigo-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0f1625] border-b border-indigo-900/60',
    headerBorder: 'border-b border-indigo-900/60',
    bottomBarBg: 'bg-[#0a0e18] border-t border-indigo-900/60',
    bottomBarBorder: 'border-t border-indigo-900/60',
  },

  custom_studio: {
    themeId: 'custom_studio',
    name: 'Customizer Studio',
    isLight: false,
    rootBg: 'bg-[#0a1118] text-emerald-100',
    cardBg: 'bg-[#101c27] border border-emerald-900/60 rounded-2xl text-emerald-100 shadow-xl',
    cardHeaderBg: 'bg-[#162737] border-b border-emerald-900 text-emerald-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0b141d] border border-emerald-950 rounded-xl',
    borderColor: 'border-emerald-900/60',
    accentBorder: 'border-emerald-500',
    accentText: 'text-emerald-400 font-bold',
    subtleText: 'text-emerald-400/60',
    headingText: 'text-emerald-300 font-extrabold',
    bodyText: 'text-emerald-100',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-500 text-black font-black rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#162737] hover:bg-[#1e344a] text-emerald-200 border border-emerald-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-emerald-500 text-black font-black rounded-xl shadow',
    inactiveTab: 'bg-[#0e1923] text-emerald-300/60 hover:text-emerald-200 border border-emerald-950 rounded-xl',
    inputBg: 'bg-black/90 border border-emerald-900 text-emerald-200 placeholder-emerald-800 focus:border-emerald-400 rounded-xl',
    badge: 'bg-black text-emerald-400 border border-emerald-800 rounded-lg font-bold',
    badgeActive: 'bg-emerald-500 text-black font-black rounded-lg',
    headerBg: 'bg-[#0c1520] border-b border-emerald-900/60',
    headerBorder: 'border-b border-emerald-900/60',
    bottomBarBg: 'bg-[#080d14] border-t border-emerald-900/60',
    bottomBarBorder: 'border-t border-emerald-900/60',
  },

  // Fallback / Alias mappings for module-based ThemeIds
  immersive: {
    themeId: 'immersive',
    name: 'Industrial Dashboard',
    isLight: false,
    rootBg: 'bg-[#0e141b] text-emerald-100',
    cardBg: 'bg-[#141f2a] border border-emerald-900/60 rounded-2xl text-emerald-100 shadow-xl',
    cardHeaderBg: 'bg-[#1b2b3a] border-b border-emerald-900 text-emerald-400 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0f1720] border border-emerald-950 rounded-xl',
    borderColor: 'border-emerald-900/60',
    accentBorder: 'border-emerald-500',
    accentText: 'text-emerald-400 font-bold',
    subtleText: 'text-emerald-400/60',
    headingText: 'text-emerald-300 font-extrabold',
    bodyText: 'text-emerald-100',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-500 text-black font-bold rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#1b2b3a] hover:bg-[#243a4e] text-emerald-200 border border-emerald-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-emerald-500 text-black font-bold rounded-xl shadow',
    inactiveTab: 'bg-[#111b24] text-emerald-300/60 hover:text-emerald-200 border border-emerald-950 rounded-xl',
    inputBg: 'bg-black/90 border border-emerald-900 text-emerald-200 placeholder-emerald-800 focus:border-emerald-400 rounded-xl',
    badge: 'bg-black text-emerald-400 border border-emerald-800 rounded-lg font-bold',
    badgeActive: 'bg-emerald-500 text-black font-bold rounded-lg',
    headerBg: 'bg-[#101822] border-b border-emerald-900/60',
    headerBorder: 'border-b border-emerald-900/60',
    bottomBarBg: 'bg-[#0a1016] border-t border-emerald-900/60',
    bottomBarBorder: 'border-t border-emerald-900/60',
  },

  help_center: {
    themeId: 'help_center',
    name: 'Baza Pomocy & Serwis Pasków',
    isLight: false,
    rootBg: 'bg-[#0b0e14] text-cyan-100',
    cardBg: 'bg-[#141c28] border-2 border-cyan-900/70 rounded-2xl text-cyan-100 shadow-xl',
    cardHeaderBg: 'bg-[#1a2536] border-b-2 border-cyan-900 text-cyan-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0f1520] border border-cyan-950 rounded-xl',
    borderColor: 'border-cyan-900/70',
    accentBorder: 'border-cyan-500',
    accentText: 'text-cyan-400 font-bold',
    subtleText: 'text-cyan-400/60',
    headingText: 'text-cyan-200 font-extrabold',
    bodyText: 'text-cyan-100',
    primaryBtn: 'bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow active:scale-95 transition-all',
    secondaryBtn: 'bg-[#1a2536] hover:bg-[#24334a] text-cyan-200 border border-cyan-900 font-bold rounded-xl active:scale-95 transition-all',
    dangerBtn: 'bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow active:scale-95',
    activeTab: 'bg-cyan-600 text-white font-bold rounded-xl shadow',
    inactiveTab: 'bg-[#101722] text-cyan-300/60 hover:text-cyan-200 border border-cyan-950 rounded-xl',
    inputBg: 'bg-black/90 border border-cyan-900 text-cyan-200 placeholder-cyan-800 focus:border-cyan-400 rounded-xl',
    badge: 'bg-black text-cyan-400 border border-cyan-800 rounded-lg font-bold',
    badgeActive: 'bg-cyan-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0f1622] border-b border-cyan-900',
    headerBorder: 'border-b border-cyan-900',
    bottomBarBg: 'bg-[#090d14] border-t border-cyan-900',
    bottomBarBorder: 'border-t border-cyan-900',
  },

  full_calib: {
    themeId: 'full_calib',
    name: 'Kalibracja',
    isLight: false,
    rootBg: 'bg-[#0a0f1d] text-cyan-100',
    cardBg: 'bg-[#11192e] border-2 border-cyan-900/70 rounded-2xl text-cyan-100 shadow-xl',
    cardHeaderBg: 'bg-[#182442] border-b-2 border-cyan-900 text-cyan-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0c1222] border border-cyan-950 rounded-xl',
    borderColor: 'border-cyan-900/70',
    accentBorder: 'border-cyan-500',
    accentText: 'text-cyan-400 font-bold',
    subtleText: 'text-cyan-400/60',
    headingText: 'text-cyan-200 font-extrabold',
    bodyText: 'text-cyan-100',
    primaryBtn: 'bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#182442] text-cyan-200 border border-cyan-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-cyan-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#0f1629] text-cyan-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-cyan-900 text-cyan-200 rounded-xl',
    badge: 'bg-black text-cyan-400 border border-cyan-800 rounded-lg',
    badgeActive: 'bg-cyan-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0d1426]',
    headerBorder: 'border-b border-cyan-900',
    bottomBarBg: 'bg-[#090d1a]',
    bottomBarBorder: 'border-t border-cyan-900',
  },

  imu_lab: {
    themeId: 'imu_lab',
    name: 'IMU Lab',
    isLight: false,
    rootBg: 'bg-[#0a0f1d] text-amber-100',
    cardBg: 'bg-[#11192e] border-2 border-amber-900/70 rounded-2xl text-amber-100 shadow-xl',
    cardHeaderBg: 'bg-[#182442] border-b-2 border-amber-900 text-amber-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0c1222] border border-amber-950 rounded-xl',
    borderColor: 'border-amber-900/70',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-400 font-bold',
    subtleText: 'text-amber-400/60',
    headingText: 'text-amber-200 font-extrabold',
    bodyText: 'text-amber-100',
    primaryBtn: 'bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#182442] text-amber-200 border border-amber-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-amber-500 text-black font-bold rounded-xl',
    inactiveTab: 'bg-[#0f1629] text-amber-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-amber-900 text-amber-200 rounded-xl',
    badge: 'bg-black text-amber-400 border border-amber-800 rounded-lg',
    badgeActive: 'bg-amber-500 text-black font-bold rounded-lg',
    headerBg: 'bg-[#0d1426]',
    headerBorder: 'border-b border-amber-900',
    bottomBarBg: 'bg-[#090d1a]',
    bottomBarBorder: 'border-t border-amber-900',
  },

  workshop: {
    themeId: 'workshop',
    name: 'Warsztat',
    isLight: false,
    rootBg: 'bg-[#080d16] text-cyan-100',
    cardBg: 'bg-[#0d1422] border border-cyan-900/70 rounded-2xl text-cyan-100 shadow-xl',
    cardHeaderBg: 'bg-[#141f33] border-b border-cyan-900 text-cyan-400 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#090f1a] border border-cyan-950 rounded-xl',
    borderColor: 'border-cyan-900/70',
    accentBorder: 'border-cyan-500',
    accentText: 'text-cyan-400 font-bold',
    subtleText: 'text-cyan-400/60',
    headingText: 'text-cyan-300 font-black',
    bodyText: 'text-cyan-100',
    primaryBtn: 'bg-cyan-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#141f33] text-cyan-300 border border-cyan-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-cyan-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#0d1422] text-cyan-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-cyan-900 text-cyan-200 rounded-xl',
    badge: 'bg-black text-cyan-400 border border-cyan-800 rounded-lg',
    badgeActive: 'bg-cyan-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0d1522]',
    headerBorder: 'border-b border-cyan-900',
    bottomBarBg: 'bg-[#0b101a]',
    bottomBarBorder: 'border-t border-cyan-900',
  },

  media_ai: {
    themeId: 'media_ai',
    name: 'Media Hub',
    isLight: false,
    rootBg: 'bg-[#0f0a1c] text-purple-100',
    cardBg: 'bg-[#18112d] border border-purple-900/70 rounded-2xl text-purple-100 shadow-xl',
    cardHeaderBg: 'bg-[#231840] border-b border-purple-900 text-purple-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#120c22] border border-purple-950 rounded-xl',
    borderColor: 'border-purple-900/70',
    accentBorder: 'border-purple-500',
    accentText: 'text-purple-400 font-bold',
    subtleText: 'text-purple-400/60',
    headingText: 'text-purple-200 font-extrabold',
    bodyText: 'text-purple-100',
    primaryBtn: 'bg-purple-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#231840] text-purple-200 border border-purple-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-purple-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#150e27] text-purple-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-purple-900 text-purple-200 rounded-xl',
    badge: 'bg-black text-purple-400 border border-purple-800 rounded-lg',
    badgeActive: 'bg-purple-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#140e26]',
    headerBorder: 'border-b border-purple-900',
    bottomBarBg: 'bg-[#0e0a1b]',
    bottomBarBorder: 'border-t border-purple-900',
  },

  gc9a01_dial: {
    themeId: 'gc9a01_dial',
    name: 'GC9A01 Dial',
    isLight: false,
    rootBg: 'bg-black text-teal-100',
    cardBg: 'bg-[#061414] border border-teal-900/70 rounded-2xl text-teal-100 shadow-xl',
    cardHeaderBg: 'bg-[#0a2020] border-b border-teal-900 text-teal-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#030a0a] border border-teal-950 rounded-xl',
    borderColor: 'border-teal-900/70',
    accentBorder: 'border-teal-500',
    accentText: 'text-teal-400 font-bold',
    subtleText: 'text-teal-400/60',
    headingText: 'text-teal-200 font-extrabold',
    bodyText: 'text-teal-100',
    primaryBtn: 'bg-teal-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#0a2020] text-teal-200 border border-teal-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-teal-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#051111] text-teal-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-teal-900 text-teal-200 rounded-xl',
    badge: 'bg-black text-teal-400 border border-teal-800 rounded-lg',
    badgeActive: 'bg-teal-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#061414]',
    headerBorder: 'border-b border-teal-900',
    bottomBarBg: 'bg-[#030a0a]',
    bottomBarBorder: 'border-t border-teal-900',
  },

  radio_analog: {
    themeId: 'radio_analog',
    name: 'Radio & News',
    isLight: false,
    rootBg: 'bg-[#130d07] text-amber-100',
    cardBg: 'bg-[#20140b] border-2 border-amber-900/70 rounded-2xl text-amber-100 shadow-xl',
    cardHeaderBg: 'bg-[#2d1b0e] border-b-2 border-amber-900 text-amber-400 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#150d07] border border-amber-950 rounded-xl',
    borderColor: 'border-amber-900/70',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-400 font-bold',
    subtleText: 'text-amber-400/60',
    headingText: 'text-amber-300 font-extrabold',
    bodyText: 'text-amber-100',
    primaryBtn: 'bg-amber-600 text-black font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#2d1b0e] text-amber-200 border border-amber-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-amber-500 text-black font-bold rounded-xl',
    inactiveTab: 'bg-[#180f08] text-amber-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-amber-900 text-amber-200 rounded-xl',
    badge: 'bg-black text-amber-400 border border-amber-800 rounded-lg',
    badgeActive: 'bg-amber-500 text-black font-bold rounded-lg',
    headerBg: 'bg-[#1a1009]',
    headerBorder: 'border-b border-amber-900',
    bottomBarBg: 'bg-[#100a06]',
    bottomBarBorder: 'border-t border-amber-900',
  },

  browser_center: {
    themeId: 'browser_center',
    name: 'MakerWorld & Web',
    isLight: false,
    rootBg: 'bg-[#081215] text-teal-100',
    cardBg: 'bg-[#0e1d22] border border-teal-900/70 rounded-2xl text-teal-100 shadow-xl',
    cardHeaderBg: 'bg-[#142930] border-b border-teal-900 text-teal-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#091418] border border-teal-950 rounded-xl',
    borderColor: 'border-teal-900/70',
    accentBorder: 'border-teal-500',
    accentText: 'text-teal-400 font-bold',
    subtleText: 'text-teal-400/60',
    headingText: 'text-teal-200 font-extrabold',
    bodyText: 'text-teal-100',
    primaryBtn: 'bg-teal-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#142930] text-teal-200 border border-teal-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-teal-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#0b171c] text-teal-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-teal-900 text-teal-200 rounded-xl',
    badge: 'bg-black text-teal-400 border border-teal-800 rounded-lg',
    badgeActive: 'bg-teal-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0e1d22]',
    headerBorder: 'border-b border-teal-900',
    bottomBarBg: 'bg-[#081215]',
    bottomBarBorder: 'border-t border-teal-900',
  },

  mini_games: {
    themeId: 'mini_games',
    name: 'Gry Arcade',
    isLight: false,
    rootBg: 'bg-[#10081d] text-purple-100',
    cardBg: 'bg-[#1b0e30] border-2 border-purple-900/70 rounded-2xl text-purple-100 shadow-xl',
    cardHeaderBg: 'bg-[#271444] border-b-2 border-purple-900 text-purple-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#130a22] border border-purple-950 rounded-xl',
    borderColor: 'border-purple-900/70',
    accentBorder: 'border-purple-500',
    accentText: 'text-purple-400 font-bold',
    subtleText: 'text-purple-400/60',
    headingText: 'text-purple-200 font-extrabold',
    bodyText: 'text-purple-100',
    primaryBtn: 'bg-purple-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#271444] text-purple-200 border border-purple-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-purple-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#160c27] text-purple-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-purple-900 text-purple-200 rounded-xl',
    badge: 'bg-black text-purple-400 border border-purple-800 rounded-lg',
    badgeActive: 'bg-purple-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#170c29]',
    headerBorder: 'border-b border-purple-900',
    bottomBarBg: 'bg-[#0f071c]',
    bottomBarBorder: 'border-t border-purple-900',
  },

  weather_calendar: {
    themeId: 'weather_calendar',
    name: 'Pogoda i Kalendarz',
    isLight: false,
    rootBg: 'bg-[#08111e] text-sky-100',
    cardBg: 'bg-[#0e1d33] border-2 border-sky-900/70 rounded-2xl text-sky-100 shadow-xl',
    cardHeaderBg: 'bg-[#152a49] border-b-2 border-sky-900 text-sky-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0a1525] border border-sky-950 rounded-xl',
    borderColor: 'border-sky-900/70',
    accentBorder: 'border-sky-500',
    accentText: 'text-sky-400 font-bold',
    subtleText: 'text-sky-400/60',
    headingText: 'text-sky-200 font-extrabold',
    bodyText: 'text-sky-100',
    primaryBtn: 'bg-sky-600 text-white font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#152a49] text-sky-200 border border-sky-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-sky-600 text-white font-bold rounded-xl',
    inactiveTab: 'bg-[#0b1728] text-sky-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-sky-900 text-sky-200 rounded-xl',
    badge: 'bg-black text-sky-400 border border-sky-800 rounded-lg',
    badgeActive: 'bg-sky-600 text-white font-bold rounded-lg',
    headerBg: 'bg-[#0f1f37]',
    headerBorder: 'border-b border-sky-900',
    bottomBarBg: 'bg-[#091220]',
    bottomBarBorder: 'border-t border-sky-900',
  },

  notes_center: {
    themeId: 'notes_center',
    name: 'Notatnik Operatora',
    isLight: false,
    rootBg: 'bg-[#0b160b] text-lime-100',
    cardBg: 'bg-[#122412] border-2 border-lime-900/70 rounded-2xl text-lime-100 shadow-xl',
    cardHeaderBg: 'bg-[#1b341b] border-b-2 border-lime-900 text-lime-300 font-bold px-4 py-3 rounded-t-2xl',
    innerBoxBg: 'bg-[#0d1a0d] border border-lime-950 rounded-xl',
    borderColor: 'border-lime-900/70',
    accentBorder: 'border-lime-500',
    accentText: 'text-lime-400 font-bold',
    subtleText: 'text-lime-400/60',
    headingText: 'text-lime-200 font-extrabold',
    bodyText: 'text-lime-100',
    primaryBtn: 'bg-lime-600 text-black font-bold rounded-xl shadow active:scale-95',
    secondaryBtn: 'bg-[#1b341b] text-lime-200 border border-lime-900 rounded-xl',
    dangerBtn: 'bg-rose-600 text-white font-bold rounded-xl',
    activeTab: 'bg-lime-500 text-black font-bold rounded-xl',
    inactiveTab: 'bg-[#0e1c0e] text-lime-300/60 rounded-xl',
    inputBg: 'bg-black/90 border border-lime-900 text-lime-200 rounded-xl',
    badge: 'bg-black text-lime-400 border border-lime-800 rounded-lg',
    badgeActive: 'bg-lime-500 text-black font-bold rounded-lg',
    headerBg: 'bg-[#122412]',
    headerBorder: 'border-b border-lime-900',
    bottomBarBg: 'bg-[#091209]',
    bottomBarBorder: 'border-t border-lime-900',
  }
};

export const CORE_GRAPHIC_THEMES: { id: ThemeId; name: string; iconName: string; isLight: boolean; desc: string }[] = [
  { id: 'studio_light', name: 'Jasny Warsztat (Modern Light)', iconName: 'Sun', isLight: true, desc: 'Czysty, jasny interfejs warsztatowy o wysokim kontraście i czytelności w dzień' },
  { id: 'classic_90s_cnc', name: 'Klasyczny Pulpit CNC (Lata 90.)', iconName: 'Sliders', isLight: false, desc: 'Pulpit obrabiarki CNC z lat 90: kineskop CRT, bursztynowy fosfor i heble 24V' },
  { id: 'win98', name: 'Windows 98 Classic', iconName: 'Layers', isLight: true, desc: 'Klasyczny styl retro OS z szarymi ramkami 3D, niebieskim paskiem i menu Start' },
  { id: 'win_xp', name: 'Windows XP Luna', iconName: 'Windows', isLight: true, desc: 'Kultowy niebieski motyw Luna z zaokrąglonymi przyciskami i gradientami' },
  { id: 'fighter_jet', name: 'Fighter Jet HUD (Cyberpunk)', iconName: 'Rocket', isLight: false, desc: 'Wojskowy kokpit myśliwca, bursztynowe wskaźniki HUD i taktyczna telemetria' },
  { id: 'studio_dark', name: 'Ciemny OLED (Clean Dark)', iconName: 'Moon', isLight: false, desc: 'Głęboka czerń OLED z neonowymi akcentami cyan i nowoczesnymi kartami' },
  { id: 'oscilloscope', name: 'Oscyloskop Tektronix', iconName: 'Monitor', isLight: false, desc: 'Zielony fosfor kineskopu CRT z wektorowym podglądem i retro siatką' },
  { id: 'industrial_3d', name: 'Maszyna 3D Przemysłowa', iconName: 'Boxes', isLight: false, desc: 'Pulpit z żółtymi ostrzeżeniami przemysłowymi i podglądem maszyny 3D' },
  { id: 'cnc_cockpit', name: 'CNC Mach3 Cockpit', iconName: 'Gauge', isLight: false, desc: 'Niebieski pulpit przemysłowych frezarek i obrabiarek bramowych' },
  { id: 'dj_mixer', name: 'DJ Mixer Deck', iconName: 'Disc', isLight: false, desc: 'Konsola mikserska z potencjometrami i suwakami przepływu' },
  { id: 'modular', name: 'Modular Studio', iconName: 'LayoutGrid', isLight: false, desc: 'Kafelkowy modułowy pulpit z konfigurowalnymi widokami' },
  { id: 'custom_studio', name: 'Customizer Studio', iconName: 'Palette', isLight: false, desc: 'Własny dobór kolorów, czcionek, tła i stylu przycisków' }
];

export interface ThemeContextType {
  activeTheme: ThemeId;
  theme: ThemeId;
  activeView: AppModuleId;
  setActiveTheme: (theme: ThemeId) => void;
  setActiveView: (view: AppModuleId) => void;
  themeStyles: ThemeStyles;
  isLight: boolean;
  customConfig: CustomThemeConfig;
  setCustomConfig: React.Dispatch<React.SetStateAction<CustomThemeConfig>>;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTheme, setActiveThemeState] = useState<ThemeId>(() => {
    return (localStorage.getItem('voron_active_graphic_theme') as ThemeId) || 'classic_90s_cnc';
  });

  const [activeView, setActiveViewState] = useState<AppModuleId>(() => {
    return (localStorage.getItem('voron_active_view') as AppModuleId) || 'cockpit';
  });

  const [customConfig, setCustomConfig] = useState<CustomThemeConfig>(() => {
    const saved = localStorage.getItem('voron_custom_theme_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return DEFAULT_CUSTOM_CONFIG;
  });

  const setActiveTheme = (t: ThemeId) => {
    setActiveThemeState(t);
    localStorage.setItem('voron_active_graphic_theme', t);
  };

  const setActiveView = (v: AppModuleId) => {
    setActiveViewState(v);
    localStorage.setItem('voron_active_view', v);
  };

  const themeStyles = useMemo(() => {
    return THEME_STYLES_MAP[activeTheme] || THEME_STYLES_MAP.classic_90s_cnc;
  }, [activeTheme]);

  return (
    <ThemeContext.Provider
      value={{
        activeTheme,
        theme: activeTheme,
        activeView,
        setActiveTheme,
        setActiveView,
        themeStyles,
        isLight: themeStyles.isLight,
        customConfig,
        setCustomConfig
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Fallback if rendered outside provider
    return {
      activeTheme: 'classic_90s_cnc',
      theme: 'classic_90s_cnc',
      activeView: 'cockpit',
      setActiveTheme: () => {},
      setActiveView: () => {},
      themeStyles: THEME_STYLES_MAP.classic_90s_cnc,
      isLight: false,
      customConfig: DEFAULT_CUSTOM_CONFIG,
      setCustomConfig: () => {}
    };
  }
  return ctx;
};
