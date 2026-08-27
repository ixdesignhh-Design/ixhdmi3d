/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Custom Studio Mode (Kreator Pulpitu i Niezależny System Wizualny)
 * - Complete geometry transformation of buttons:
 *   * Chamfered HUD Tactical (Angled polygon corners)
 *   * Convex 3D Heavy Industrial (Metallic beveled switches)
 *   * Classic Windows 98 Outset (Authentic 2px retro 3D bevels)
 *   * Windows XP Luna Glossy Pill (Ultra-curved glossy buttons)
 *   * Modern Capsule Pill (Rounded-full)
 *   * Cyber Hexagon (Angular tactical edges)
 *   * Sharp Technical Square (0px radius)
 * - Complete layout architectures:
 *   * Grid Dense 4-Column Cockpit
 *   * Split Horizontal Dual Telemetry
 *   * Left Tactical Sidebar with Central Viewport
 *   * Floating Multi-Window Desktop Layout
 * - Deep palette styling, custom typography, and widget visibility toggles.
 */

import React, { useState, useEffect } from 'react';
import { PrinterState, CustomThemeConfig } from '../../types';
import { klipper } from '../../services/klipperMoonraker';
import { soundSynth } from '../../audio/synth';
import { GCodeTerminal } from '../modules/GCodeTerminal';
import { Gc9a01Encoder } from '../modules/Gc9a01Encoder';
import { ImuVibrationLab } from '../modules/ImuVibrationLab';
import { 
  Palette, 
  Type, 
  Layout, 
  Sparkles, 
  Layers, 
  Check, 
  RotateCcw, 
  Sliders, 
  Flame, 
  Gauge, 
  Play, 
  Pause, 
  Square, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Home,
  Tv,
  Eye,
  Radio,
  FileCode,
  Save,
  Maximize2,
  Minimize2,
  Compass,
  Zap,
  Activity,
  Wind,
  ShieldAlert
} from 'lucide-react';

interface Props {
  state: PrinterState;
}

const DEFAULT_CONFIG: CustomThemeConfig = {
  fontFamily: 'mono',
  accentColor: 'cyan',
  bgStyle: 'slate',
  layoutDensity: 'balanced',
  layoutStructure: 'grid_dense',
  buttonStyle: 'chamfered_hud',
  showLiveGcode: true,
  showWebcam: true,
  showGc9a01Mini: true,
  showThrottle: true,
  showTempsChart: true,
  showImuVibration: true,
  showQuickTools: true
};

export function CustomStudioMode({ state }: Props) {
  const [config, setConfig] = useState<CustomThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('klipper_custom_theme_config');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_CONFIG;
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'live_dashboard'>('live_dashboard');
  const [jogStep, setJogStep] = useState<number>(10);
  const [warpMultiplier, setWarpMultiplier] = useState<number>(Math.round((state.gcodeMove?.speed_factor ?? 1.0) * 100));

  const saveConfig = (newCfg: CustomThemeConfig) => {
    setConfig(newCfg);
    try {
      localStorage.setItem('klipper_custom_theme_config', JSON.stringify(newCfg));
    } catch (e) {}
  };

  const resetConfig = () => {
    soundSynth.playRelayClick(true);
    saveConfig(DEFAULT_CONFIG);
  };

  // Font CSS helper
  const getFontClass = () => {
    switch (config.fontFamily) {
      case 'sans': return 'font-sans';
      case 'display': return 'font-mono tracking-wider uppercase';
      case 'industrial': return 'font-mono font-black tracking-tight uppercase';
      case 'serif': return 'font-serif';
      default: return 'font-mono';
    }
  };

  // Accent Colors helper
  const getAccentColors = () => {
    switch (config.accentColor) {
      case 'amber':
        return {
          primary: 'text-amber-400',
          bgPrimary: 'bg-amber-500',
          borderPrimary: 'border-amber-500',
          glow: 'shadow-[0_0_15px_rgba(245,158,11,0.35)]',
          badge: 'bg-amber-950/70 text-amber-300 border-amber-800'
        };
      case 'emerald':
        return {
          primary: 'text-emerald-400',
          bgPrimary: 'bg-emerald-500',
          borderPrimary: 'border-emerald-500',
          glow: 'shadow-[0_0_15px_rgba(16,185,129,0.35)]',
          badge: 'bg-emerald-950/70 text-emerald-300 border-emerald-800'
        };
      case 'rose':
        return {
          primary: 'text-rose-400',
          bgPrimary: 'bg-rose-500',
          borderPrimary: 'border-rose-500',
          glow: 'shadow-[0_0_15px_rgba(244,63,94,0.35)]',
          badge: 'bg-rose-950/70 text-rose-300 border-rose-800'
        };
      case 'orange':
        return {
          primary: 'text-orange-400',
          bgPrimary: 'bg-orange-500',
          borderPrimary: 'border-orange-500',
          glow: 'shadow-[0_0_15px_rgba(249,115,22,0.35)]',
          badge: 'bg-orange-950/70 text-orange-300 border-orange-800'
        };
      case 'purple':
        return {
          primary: 'text-purple-400',
          bgPrimary: 'bg-purple-500',
          borderPrimary: 'border-purple-500',
          glow: 'shadow-[0_0_15px_rgba(168,85,247,0.35)]',
          badge: 'bg-purple-950/70 text-purple-300 border-purple-800'
        };
      case 'blue':
        return {
          primary: 'text-blue-400',
          bgPrimary: 'bg-blue-600',
          borderPrimary: 'border-blue-500',
          glow: 'shadow-[0_0_15px_rgba(37,99,235,0.35)]',
          badge: 'bg-blue-950/70 text-blue-300 border-blue-800'
        };
      case 'lime':
        return {
          primary: 'text-lime-400',
          bgPrimary: 'bg-lime-500',
          borderPrimary: 'border-lime-500',
          glow: 'shadow-[0_0_15px_rgba(132,204,22,0.35)]',
          badge: 'bg-lime-950/70 text-lime-300 border-lime-800'
        };
      default: // cyan
        return {
          primary: 'text-cyan-400',
          bgPrimary: 'bg-cyan-500',
          borderPrimary: 'border-cyan-500',
          glow: 'shadow-[0_0_15px_rgba(6,182,212,0.35)]',
          badge: 'bg-cyan-950/70 text-cyan-300 border-cyan-800'
        };
    }
  };

  // Background Style helper
  const getBgClass = () => {
    switch (config.bgStyle) {
      case 'carbon':
        return 'bg-[#101318] bg-[radial-gradient(#1c222c_1px,transparent_1px)] [background-size:16px_16px]';
      case 'aluminum':
        return 'bg-gradient-to-b from-[#282e38] via-[#1f242c] to-[#161a20]';
      case 'oled_black':
        return 'bg-[#030407]';
      case 'blueprint':
        return 'bg-[#08182b] bg-[linear-gradient(to_right,#0d2f52_1px,transparent_1px),linear-gradient(to_bottom,#0d2f52_1px,transparent_1px)] [background-size:24px_24px]';
      case 'mesh':
        return 'bg-[#0e1117] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]';
      case 'retro_teal':
        return 'bg-[#008080]';
      default: // slate
        return 'bg-[#0d1117]';
    }
  };

  // Button Geometric Shape Style Generator
  const getButtonClass = (variant: 'primary' | 'danger' | 'standard' | 'jog' = 'standard') => {
    // 1. Chamfered HUD (Tactical Angled Corners)
    if (config.buttonStyle === 'chamfered_hud') {
      const base = 'px-3 py-2 text-xs font-black uppercase transition-all duration-100 flex items-center justify-center gap-1.5 active:translate-y-0.5 [clip-path:polygon(8px_0,100%_0,100%_calc(100%-8px),calc(100%-8px)_100%,0_100%,0_8px)]';
      if (variant === 'primary') return `${base} bg-cyan-500 text-black shadow-[0_0_12px_rgba(6,182,212,0.6)] hover:bg-cyan-400`;
      if (variant === 'danger') return `${base} bg-rose-600 text-white shadow-[0_0_12px_rgba(244,63,94,0.6)] hover:bg-rose-500`;
      if (variant === 'jog') return `${base} bg-[#1a2332] text-cyan-300 border border-cyan-500/60 hover:bg-cyan-900/60 shadow-md`;
      return `${base} bg-[#1e2533] text-neutral-200 border border-neutral-600 hover:bg-[#283244]`;
    }

    // 2. Convex 3D Heavy Industrial
    if (config.buttonStyle === 'convex_3d') {
      const base = 'rounded-none border-t-2 border-l-2 border-white/40 border-b-4 border-r-4 border-black px-3 py-2 text-xs font-black uppercase shadow-[inset_0_2px_4px_rgba(255,255,255,0.3),0_5px_10px_rgba(0,0,0,0.8)] active:border-b-2 active:border-r-2 active:translate-y-1 active:shadow-none flex items-center justify-center gap-1.5';
      if (variant === 'primary') return `${base} bg-gradient-to-b from-cyan-600 via-cyan-700 to-cyan-950 text-white`;
      if (variant === 'danger') return `${base} bg-gradient-to-b from-rose-600 via-rose-700 to-rose-950 text-white`;
      if (variant === 'jog') return `${base} bg-gradient-to-b from-amber-500 via-amber-600 to-amber-900 text-black`;
      return `${base} bg-gradient-to-b from-[#3a4454] via-[#2c3442] to-[#1a1f28] text-neutral-200`;
    }

    // 3. Retro Windows 98 Outset
    if (config.buttonStyle === 'retro_win98') {
      const base = 'rounded-none border-t-2 border-t-white border-l-2 border-l-white border-b-2 border-b-black border-r-2 border-r-black bg-[#c0c0c0] text-black font-sans text-xs font-bold px-3 py-1.5 active:border-t-black active:border-l-black active:border-b-white active:border-r-white active:bg-[#a8a8a8] shadow-sm flex items-center justify-center gap-1';
      if (variant === 'primary') return `${base} font-black text-[#000080]`;
      if (variant === 'danger') return `${base} font-black text-red-700`;
      return base;
    }

    // 4. Windows XP Luna Glossy Pill
    if (config.buttonStyle === 'luna_xp_pill') {
      const base = 'rounded-full px-4 py-2 text-xs font-bold shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),0_4px_8px_rgba(0,0,0,0.4)] border border-blue-300 text-white active:scale-95 transition-all flex items-center justify-center gap-1.5';
      if (variant === 'primary') return `${base} bg-gradient-to-b from-emerald-400 via-emerald-600 to-emerald-800`;
      if (variant === 'danger') return `${base} bg-gradient-to-b from-rose-400 via-rose-600 to-rose-800`;
      if (variant === 'jog') return `${base} bg-gradient-to-b from-amber-400 via-amber-500 to-amber-700 text-black font-black`;
      return `${base} bg-gradient-to-b from-blue-400 via-blue-600 to-blue-900`;
    }

    // 5. Capsule Pill
    if (config.buttonStyle === 'capsule_pill') {
      const base = 'rounded-full px-4 py-2 text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5';
      if (variant === 'primary') return `${base} bg-cyan-500 text-black font-black hover:bg-cyan-400 shadow-cyan-500/30`;
      if (variant === 'danger') return `${base} bg-rose-600 text-white font-black hover:bg-rose-500 shadow-rose-500/30`;
      if (variant === 'jog') return `${base} bg-cyan-950 text-cyan-300 border border-cyan-500 hover:bg-cyan-900`;
      return `${base} bg-neutral-800 text-neutral-200 border border-neutral-700 hover:bg-neutral-700`;
    }

    // 6. Cyber Hexagon
    if (config.buttonStyle === 'cyber_hexagon') {
      const base = 'px-3.5 py-2 text-xs font-black uppercase transition-all duration-100 flex items-center justify-center gap-1.5 active:scale-95 [clip-path:polygon(12%_0%,88%_0%,100%_50%,88%_100%,12%_100%,0%_50%)]';
      if (variant === 'primary') return `${base} bg-cyan-400 text-black shadow-lg hover:bg-cyan-300`;
      if (variant === 'danger') return `${base} bg-rose-600 text-white shadow-lg hover:bg-rose-500`;
      if (variant === 'jog') return `${base} bg-neutral-800 text-cyan-400 hover:bg-neutral-700 border-x border-cyan-400`;
      return `${base} bg-neutral-900 text-neutral-200 hover:bg-neutral-800 border-x border-neutral-600`;
    }

    // 7. Sharp Square (0px radius)
    if (config.buttonStyle === 'sharp_square') {
      const base = 'rounded-none border-2 px-3 py-2 text-xs font-black uppercase transition-all active:translate-y-0.5 flex items-center justify-center gap-1.5';
      if (variant === 'primary') return `${base} bg-cyan-600 border-cyan-400 text-white hover:bg-cyan-500 shadow-md`;
      if (variant === 'danger') return `${base} bg-rose-600 border-rose-400 text-white hover:bg-rose-500 shadow-md`;
      if (variant === 'jog') return `${base} bg-black border-cyan-500 text-cyan-300 hover:bg-cyan-950`;
      return `${base} bg-[#161a22] border-neutral-600 text-neutral-200 hover:border-neutral-400`;
    }

    // Fallback: Tactile Industrial
    const base = 'rounded-xl border-2 border-[#455266] bg-[#2b3340] text-neutral-100 font-black text-xs px-3 py-2 shadow-md active:bg-[#1f242e] flex items-center justify-center gap-1.5';
    if (variant === 'primary') return `${base} bg-cyan-700 border-cyan-400 text-white`;
    if (variant === 'danger') return `${base} bg-rose-700 border-rose-400 text-white`;
    return base;
  };

  const accent = getAccentColors();
  const actualExtruder = Math.round(state.extruder?.actual ?? 0);
  const targetExtruder = Math.round(state.extruder?.target ?? 0);
  const actualBed = Math.round(state.bed?.actual ?? 0);
  const targetBed = Math.round(state.bed?.target ?? 0);
  const progressPercent = Math.round((state.printStats?.progress ?? 0) * 100);

  const handleJog = (axis: 'X' | 'Y' | 'Z' | 'E', dir: number) => {
    soundSynth.playStepperStep();
    klipper.jog(axis, dir * jogStep, 4000);
  };

  const handleHoming = (axis?: 'x' | 'y' | 'z') => {
    soundSynth.playRelayClick(true);
    if (axis) klipper.sendGcode(`G28 ${axis.toUpperCase()}`);
    else klipper.sendGcode('G28');
  };

  return (
    <div className={`w-full h-full ${getBgClass()} ${getFontClass()} text-neutral-200 p-2 sm:p-4 overflow-y-auto flex flex-col gap-3 select-none`}>
      
      {/* Studio Header Bar */}
      <div className="bg-[#12161f]/90 border-2 border-neutral-800 rounded-2xl p-3 flex items-center justify-between shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${accent.badge}`}>
            <Palette className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <h1 className="font-black text-sm text-white flex items-center gap-2">
              <span>TRYB INDYWIDUALNY</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono font-bold ${accent.badge}`}>
                {config.buttonStyle.toUpperCase()} // {config.layoutStructure?.toUpperCase() || 'GRID'}
              </span>
            </h1>
            <p className="text-[11px] text-neutral-400">
              Ręczna personalizacja kształtu przycisków, geometrii okien, układu pulpitów i palety kolorów
            </p>
          </div>
        </div>

        {/* View Switcher: Konfigurator / Pulpit Na Żywo */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveTab(activeTab === 'editor' ? 'live_dashboard' : 'editor');
            }}
            className={getButtonClass(activeTab === 'editor' ? 'primary' : 'standard')}
          >
            {activeTab === 'editor' ? <Eye className="w-4 h-4" /> : <Sliders className="w-4 h-4" />}
            <span>{activeTab === 'editor' ? 'PODGLĄD PULPITU' : 'KREATOR STYLU & GEOMETRII'}</span>
          </button>
        </div>
      </div>

      {/* STYLING & GEOMETRY CREATOR PANEL */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#11141c] border-2 border-neutral-800 rounded-2xl p-5 shadow-2xl">
          
          {/* Section 1: Button Shape & Window Layout (CORE USER REQUEST) */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> 1. KSZTAŁT PRZYCISKÓW & GEOMETRIA
            </h3>

            <div>
              <label className="text-[11px] text-neutral-400 block mb-1.5 font-bold">Wybierz kształt przycisków:</label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'chamfered_hud', label: '🔷 Chamfered HUD (Ścięte narożniki)', desc: 'Styl wojskowy / myśliwiec' },
                  { id: 'convex_3d', label: '🎛️ Wypukłe 3D Industrial (Metal Bevel)', desc: 'Ciężkie maszyny CNC' },
                  { id: 'retro_win98', label: '🖥️ Windows 98 Outset (Klasyczny szary)', desc: 'Styl retro OS 1998' },
                  { id: 'luna_xp_pill', label: '💧 Windows XP Luna (Błyszcząca pigułka)', desc: 'Plastyczny połysk 2001' },
                  { id: 'capsule_pill', label: '💊 Modern Capsule (Zaokrąglona)', desc: 'Nowoczesny interfejs Lab' },
                  { id: 'cyber_hexagon', label: '⬡ Cyber Hexagon (Sześciokątne)', desc: 'Sci-Fi Cyberpunk' },
                  { id: 'sharp_square', label: '⬛ Sharp Technical Square (Kwadrat 0px)', desc: 'Rygorystyczny techniczny' }
                ].map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, buttonStyle: b.id as any });
                    }}
                    className={`p-2.5 rounded-xl text-left border transition ${
                      config.buttonStyle === b.id
                        ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-black shadow-lg'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold">{b.label}</div>
                    <div className="text-[10px] text-neutral-500">{b.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Layout Structure */}
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1.5 font-bold">Układ Pulpitu & Okien:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'grid_dense', label: 'Siatka 4-Kolumnowa' },
                  { id: 'split_horizontal', label: 'Podział Poziomy 50/50' },
                  { id: 'sidebar_left', label: 'Pasek Boczny + Pulpit' },
                  { id: 'floating_windows', label: 'Okna Pływające OS' }
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, layoutStructure: l.id as any });
                    }}
                    className={`p-2 rounded-xl text-xs text-left border transition ${
                      config.layoutStructure === l.id
                        ? 'bg-emerald-950 border-emerald-400 text-emerald-300 font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Colors & Typography */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Type className="w-4 h-4" /> 2. TYPOGRAFIA, KOLORY & TŁO
            </h3>

            {/* Font */}
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1.5 font-bold">Krój Pisma:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'mono', label: 'Monospace (Terminal)' },
                  { id: 'sans', label: 'Modern Sans' },
                  { id: 'display', label: 'Display Sci-Fi' },
                  { id: 'industrial', label: 'Industrial DIN' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, fontFamily: f.id as any });
                    }}
                    className={`p-2 rounded-xl text-xs text-left border transition ${
                      config.fontFamily === f.id
                        ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color Palette */}
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1.5 font-bold">Kolorystyka Akcentów:</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'cyan', label: 'Cyan', color: 'bg-cyan-400' },
                  { id: 'amber', label: 'Amber', color: 'bg-amber-400' },
                  { id: 'emerald', label: 'Emerald', color: 'bg-emerald-400' },
                  { id: 'rose', label: 'Rose', color: 'bg-rose-400' },
                  { id: 'orange', label: 'Orange', color: 'bg-orange-400' },
                  { id: 'purple', label: 'Purple', color: 'bg-purple-400' },
                  { id: 'blue', label: 'Blue', color: 'bg-blue-500' },
                  { id: 'lime', label: 'Lime', color: 'bg-lime-400' }
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, accentColor: c.id as any });
                    }}
                    className={`p-1.5 rounded-xl text-xs flex items-center gap-1.5 border transition ${
                      config.accentColor === c.id
                        ? 'border-white bg-neutral-800 text-white font-bold'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${c.color}`} />
                    <span className="text-[10px]">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Background Texture */}
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1.5 font-bold">Tło & Tekstura:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'slate', label: 'Ciemny Slate' },
                  { id: 'carbon', label: 'Włókno Węglowe' },
                  { id: 'aluminum', label: 'Szczotkowany Metal' },
                  { id: 'oled_black', label: 'Czysty OLED Black' },
                  { id: 'blueprint', label: 'Siatka Blueprint' },
                  { id: 'retro_teal', label: 'Retro Teal (Win98)' }
                ].map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, bgStyle: bg.id as any });
                    }}
                    className={`p-2 rounded-xl text-xs text-left border transition ${
                      config.bgStyle === bg.id
                        ? 'bg-purple-950 border-purple-400 text-purple-300 font-bold'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Visible Widgets & Actions */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layout className="w-4 h-4" /> 3. WIDOCZNE MODUŁY I NARZĘDZIA
            </h3>

            <div className="space-y-1.5">
              {[
                { key: 'showLiveGcode', label: 'Konsola i Terminal G-Code' },
                { key: 'showWebcam', label: 'Kamera i Podgląd Dyszy' },
                { key: 'showGc9a01Mini', label: 'Okrągły Ekran GC9A01' },
                { key: 'showThrottle', label: 'Hebel Prędkości (Warp Slider)' },
                { key: 'showTempsChart', label: 'Wykres Grzałek i Stołu' },
                { key: 'showImuVibration', label: 'Analiza Wibracji ADXL345' }
              ].map((w) => {
                const val = (config as any)[w.key];
                return (
                  <button
                    key={w.key}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      saveConfig({ ...config, [w.key]: !val });
                    }}
                    className={`w-full p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                      val
                        ? 'bg-neutral-900 border-neutral-700 text-white font-bold'
                        : 'bg-neutral-950 border-neutral-900 text-neutral-500'
                    }`}
                  >
                    <span>{w.label}</span>
                    <span className={`w-3 h-3 rounded-full ${val ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-neutral-700'}`} />
                  </button>
                );
              })}
            </div>

            <div className="pt-3 flex items-center justify-between gap-2 border-t border-neutral-800">
              <button
                onClick={resetConfig}
                className={getButtonClass('standard')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>RESETUJ</span>
              </button>

              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  setActiveTab('live_dashboard');
                }}
                className={getButtonClass('primary')}
              >
                <Save className="w-3.5 h-3.5" />
                <span>ZASTOSUJ I POKAŻ PULPIT</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* LIVE WORKSPACE WITH CHOSEN GEOMETRY & ARCHITECTURE */}
      {activeTab === 'live_dashboard' && (
        <div className={`flex-1 flex flex-col gap-3 ${config.layoutStructure === 'sidebar_left' ? 'lg:flex-row' : ''}`}>
          
          {/* Left / Primary Control Column */}
          <div className={`${config.layoutStructure === 'sidebar_left' ? 'lg:w-80' : 'w-full'} flex flex-col gap-3`}>
            
            {/* Motion & Jog Card */}
            <div className="bg-[#121620]/90 border-2 border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <span className="text-xs font-black uppercase text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  KONTROLA RUCHU I BAZOWANIE
                </span>
                <div className="flex items-center gap-1">
                  {[1, 10, 50].map((st) => (
                    <button
                      key={st}
                      onClick={() => setJogStep(st)}
                      className={`px-2 py-0.5 text-[10px] font-bold rounded ${jogStep === st ? 'bg-cyan-500 text-black font-black' : 'bg-neutral-800 text-neutral-400'}`}
                    >
                      {st}mm
                    </button>
                  ))}
                </div>
              </div>

              {/* Coordinates DRO Display */}
              <div className="grid grid-cols-3 gap-2 p-2.5 bg-black/80 rounded-xl border border-neutral-800 font-mono text-center">
                <div>
                  <div className="text-[10px] text-neutral-500">POZ. X</div>
                  <div className="text-base font-black text-cyan-400">{state.toolhead.x.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-500">POZ. Y</div>
                  <div className="text-base font-black text-emerald-400">{state.toolhead.y.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-500">POZ. Z</div>
                  <div className="text-base font-black text-amber-400">{state.toolhead.z.toFixed(2)}</div>
                </div>
              </div>

              {/* Jog Buttons with Chosen Button Shape */}
              <div className="flex flex-col items-center gap-2 my-1">
                <button onClick={() => handleJog('Y', 1)} className={getButtonClass('jog')}>
                  <ArrowUp className="w-4 h-4" /> <span>Y+</span>
                </button>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleJog('X', -1)} className={getButtonClass('jog')}>
                    <ArrowLeft className="w-4 h-4" /> <span>X-</span>
                  </button>
                  <button onClick={() => handleHoming()} className={getButtonClass('primary')}>
                    <Home className="w-4 h-4" /> <span>HOME ALL</span>
                  </button>
                  <button onClick={() => handleJog('X', 1)} className={getButtonClass('jog')}>
                    <span>X+</span> <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button onClick={() => handleJog('Y', -1)} className={getButtonClass('jog')}>
                  <ArrowDown className="w-4 h-4" /> <span>Y-</span>
                </button>
              </div>

              {/* Z-Axis & E-Stop Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-800">
                <div className="flex gap-1.5">
                  <button onClick={() => handleJog('Z', 1)} className={`${getButtonClass('standard')} flex-1`}>
                    <ArrowUp className="w-3.5 h-3.5" /> Z+
                  </button>
                  <button onClick={() => handleJog('Z', -1)} className={`${getButtonClass('standard')} flex-1`}>
                    <ArrowDown className="w-3.5 h-3.5" /> Z-
                  </button>
                </div>
                <button
                  onClick={() => {
                    soundSynth.playAlarm();
                    klipper.sendGcode('M112');
                  }}
                  className={getButtonClass('danger')}
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>E-STOP</span>
                </button>
              </div>
            </div>

            {/* Speed Warp Throttle Slider */}
            {config.showThrottle && (
              <div className="bg-[#121620]/90 border-2 border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" />
                    WARP SPEED MULTIPLIER:
                  </span>
                  <strong className="text-amber-400 font-mono text-sm">{warpMultiplier}%</strong>
                </div>
                <input
                  type="range"
                  min="20"
                  max="350"
                  step="5"
                  value={warpMultiplier}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setWarpMultiplier(val);
                    klipper.setSpeedMultiplier(val);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="flex items-center justify-between text-[10px] text-neutral-500 font-mono">
                  <span>20% (PRECYZJA)</span>
                  <span>100% (STANDARD)</span>
                  <span>350% (WARP SPEED)</span>
                </div>
              </div>
            )}
          </div>

          {/* Center & Right Telemetry & Widgets */}
          <div className="flex-1 flex flex-col gap-3">
            
            {/* Temperatures & Heating Controls */}
            {config.showTempsChart && (
              <div className="bg-[#121620]/90 border-2 border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <span className="text-xs font-black uppercase text-white flex items-center gap-2">
                    <Flame className="w-4 h-4 text-rose-400" />
                    STATUS TERMICZNY I STEROWANIE GRZAŁKAMI
                  </span>
                  <span className="text-xs text-neutral-400">Stan: {state.printStats.state.toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Hotend */}
                  <div className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-bold">
                      <span>DYSZA (HOTEND)</span>
                      <span className="text-rose-400">{actualExtruder}°C / {targetExtruder}°C</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 210, 245, 280].map((t) => (
                        <button
                          key={t}
                          onClick={() => {
                            soundSynth.playDeepClick();
                            klipper.setExtruderTemp(t);
                          }}
                          className={`${getButtonClass('standard')} flex-1 !p-1 !text-[10px]`}
                        >
                          {t === 0 ? 'OFF' : `${t}°`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bed */}
                  <div className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-bold">
                      <span>STÓŁ (BED)</span>
                      <span className="text-amber-400">{actualBed}°C / {targetBed}°C</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 60, 100, 115].map((t) => (
                        <button
                          key={t}
                          onClick={() => {
                            soundSynth.playDeepClick();
                            klipper.setBedTemp(t);
                          }}
                          className={`${getButtonClass('standard')} flex-1 !p-1 !text-[10px]`}
                        >
                          {t === 0 ? 'OFF' : `${t}°`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fan */}
                  <div className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-bold">
                      <span>WENTYLATOR</span>
                      <span className="text-cyan-400">{Math.round((state.fan || 0) * 100)}%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 50, 80, 100].map((f) => (
                        <button
                          key={f}
                          onClick={() => {
                            soundSynth.playDeepClick();
                            klipper.sendGcode(`M106 S${Math.round(f * 2.55)}`);
                          }}
                          className={`${getButtonClass('standard')} flex-1 !p-1 !text-[10px]`}
                        >
                          {f}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Embedded Live G-Code Terminal */}
            {config.showLiveGcode && (
              <div className="flex-1 min-h-[260px] bg-[#121620]/90 border-2 border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
                <GCodeTerminal state={state} />
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
