/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Embedded Touch Screen HMI Interface for Klipper & Moonraker
 * Debian Linux Kiosk Ready (Raspberry Pi Touchscreen)
 * 
 * Unified Theme Engine: Every view and module dynamically adapts to the selected visual style.
 */

import React, { useState, useEffect, Suspense } from 'react';
import { ThemeId, PrinterState } from './types';
import { klipper } from './services/klipperMoonraker';
import { soundSynth } from './audio/synth';
import { ThemeProvider, useAppTheme, AppModuleId, GRAPHIC_THEMES } from './context/ThemeContext';
import { VirtualKeyboardProvider } from './context/VirtualKeyboardContext';
import { RadioProvider } from './context/RadioContext';

// Lazy-loaded Themes (Independent isolated services)
const FighterJetCockpit = React.lazy(() => import('./components/themes/FighterJetCockpit').then(m => ({ default: m.FighterJetCockpit })));
const Industrial3DMachine = React.lazy(() => import('./components/themes/Industrial3DMachine').then(m => ({ default: m.Industrial3DMachine })));
const Classic90sCncPanel = React.lazy(() => import('./components/themes/Classic90sCncPanel').then(m => ({ default: m.Classic90sCncPanel })));
const StudioLightMode = React.lazy(() => import('./components/themes/StudioLightMode').then(m => ({ default: m.StudioLightMode })));
const StudioDarkMode = React.lazy(() => import('./components/themes/StudioDarkMode').then(m => ({ default: m.StudioDarkMode })));
const CustomStudioMode = React.lazy(() => import('./components/themes/CustomStudioMode').then(m => ({ default: m.CustomStudioMode })));
const ImmersiveIndustrial = React.lazy(() => import('./components/themes/ImmersiveIndustrial').then(m => ({ default: m.ImmersiveIndustrial })));
const CncCockpit = React.lazy(() => import('./components/themes/CncCockpit').then(m => ({ default: m.CncCockpit })));
const DjMixerDeck = React.lazy(() => import('./components/themes/DjMixerDeck').then(m => ({ default: m.DjMixerDeck })));
const OscilloscopeTektronix = React.lazy(() => import('./components/themes/OscilloscopeTektronix').then(m => ({ default: m.OscilloscopeTektronix })));
const ModularStudio = React.lazy(() => import('./components/themes/ModularStudio').then(m => ({ default: m.ModularStudio })));
const Win98Classic = React.lazy(() => import('./components/themes/Win98Classic').then(m => ({ default: m.Win98Classic })));
const WinXpLuna = React.lazy(() => import('./components/themes/WinXpLuna').then(m => ({ default: m.WinXpLuna })));

// Lazy-loaded Dedicated Modules
const MaintenanceHelpCenter = React.lazy(() => import('./components/modules/MaintenanceHelpCenter').then(m => ({ default: m.MaintenanceHelpCenter })));
const FullCalibrationSuite = React.lazy(() => import('./components/modules/FullCalibrationSuite').then(m => ({ default: m.FullCalibrationSuite })));
const ImuVibrationLab = React.lazy(() => import('./components/modules/ImuVibrationLab').then(m => ({ default: m.ImuVibrationLab })));
const WorkshopTools = React.lazy(() => import('./components/modules/WorkshopTools').then(m => ({ default: m.WorkshopTools })));
const MediaHub = React.lazy(() => import('./components/modules/MediaHub').then(m => ({ default: m.MediaHub })));
const Gc9a01Encoder = React.lazy(() => import('./components/modules/Gc9a01Encoder').then(m => ({ default: m.Gc9a01Encoder })));
const RetroAnalogRadio = React.lazy(() => import('./components/modules/RetroAnalogRadio').then(m => ({ default: m.RetroAnalogRadio })));
const WebBrowserCenter = React.lazy(() => import('./components/modules/WebBrowserCenter').then(m => ({ default: m.WebBrowserCenter })));
const MiniGamesCenter = React.lazy(() => import('./components/modules/MiniGamesCenter').then(m => ({ default: m.MiniGamesCenter })));
const WeatherCalendarCenter = React.lazy(() => import('./components/modules/WeatherCalendarCenter').then(m => ({ default: m.WeatherCalendarCenter })));
const OperatorNotesCenter = React.lazy(() => import('./components/modules/OperatorNotesCenter').then(m => ({ default: m.OperatorNotesCenter })));

// Common Floating / Overlay Components
import { DailyPrintRobot } from './components/common/DailyPrintRobot';
import { FloatingGc9a01Dial } from './components/common/FloatingGc9a01Dial';
import { FloatingRadioWidget } from './components/common/FloatingRadioWidget';
import { SplashScreen } from './components/common/SplashScreen';
import { DemoSuiteModal } from './components/DemoSuiteModal';

import { 
  Sliders, 
  Flame, 
  Activity, 
  Terminal, 
  Sparkles, 
  Disc, 
  Gauge, 
  LayoutGrid, 
  Monitor, 
  Layers, 
  RotateCw, 
  Menu, 
  X, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Radio, 
  Settings, 
  AlertOctagon, 
  Globe, 
  Gamepad2, 
  CloudSun, 
  FileText, 
  Rocket, 
  Printer, 
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Sun,
  Moon,
  Palette,
  Boxes,
  Cpu,
  BookOpen,
  Wrench,
  HelpCircle,
  EyeOff,
  Eye,
  CheckSquare,
  Square,
  SlidersHorizontal
} from 'lucide-react';

interface AppMenuItem {
  id: AppModuleId;
  name: string;
  category: 'Sterowanie & Ruch' | 'Aplikacje i Media' | 'Diagnostyka i Kalibracja';
  icon: React.ReactNode;
  desc: string;
}

const APP_MODULES_LIST: AppMenuItem[] = [
  {
    id: 'cockpit',
    name: 'Kokpit Główny Maszyny',
    category: 'Sterowanie & Ruch',
    icon: <Sliders className="w-4 h-4 text-amber-400" />,
    desc: 'Główny panel sterowania wybranego stylu graficznego (osie XYZ, temperatury, heble, suwaki)'
  },
  {
    id: 'help_center',
    name: 'Baza Pomocy & Serwis',
    category: 'Aplikacje i Media',
    icon: <BookOpen className="w-4 h-4 text-cyan-400" />,
    desc: 'Instrukcje serwisowe, naciąganie pasków, rozwiązywanie problemów i baza wiedzy online'
  },
  {
    id: 'radio_analog',
    name: 'Radio PL/DE & News & MP3',
    category: 'Aplikacje i Media',
    icon: <Radio className="w-4 h-4 text-amber-500" />,
    desc: 'Katalog stacji radiowych PL/DE, kanał informacyjny oraz odtwarzacz plików z Moonrakera'
  },
  {
    id: 'browser_center',
    name: 'MakerWorld 3D & Wideo',
    category: 'Aplikacje i Media',
    icon: <Globe className="w-4 h-4 text-teal-400" />,
    desc: 'Katalog modeli 3D z podglądem 3D na żywo, YouTube oraz przeglądarka dokumentacji'
  },
  {
    id: 'mini_games',
    name: 'Gry Arcade Touch',
    category: 'Aplikacje i Media',
    icon: <Gamepad2 className="w-4 h-4 text-purple-400" />,
    desc: 'G-Code Asteroids, Nozzle Pong i Flappy Stepper na czas rozgrzewania drukarki'
  },
  {
    id: 'weather_calendar',
    name: 'Pogoda & Kalendarz Serwisu',
    category: 'Aplikacje i Media',
    icon: <CloudSun className="w-4 h-4 text-sky-400" />,
    desc: 'Pogoda w warsztacie, wilgotność, monitoring filamentu i terminarz konserwacji'
  },
  {
    id: 'notes_center',
    name: 'Notatnik Operatora',
    category: 'Aplikacje i Media',
    icon: <FileText className="w-4 h-4 text-lime-400" />,
    desc: 'Dziennik druków, parametry filamentów, checklisty przedstartowe i notatki z klawiaturą'
  },
  {
    id: 'full_calib',
    name: 'Pełna Kalibracja Maszyny',
    category: 'Diagnostyka i Kalibracja',
    icon: <Cpu className="w-4 h-4 text-cyan-400" />,
    desc: 'PID grzałek, Bed Mesh, Probe Z-Offset, Rotation Distance i Pressure Advance'
  },
  {
    id: 'imu_lab',
    name: 'Laboratorium IMU ADXL345',
    category: 'Diagnostyka i Kalibracja',
    icon: <Activity className="w-4 h-4 text-rose-400" />,
    desc: 'Sztuczny horyzont pochylenia ramy i analiza Input Shaper w czasie rzeczywistym'
  },
  {
    id: 'workshop',
    name: 'Terminal G-Code & Warsztat',
    category: 'Diagnostyka i Kalibracja',
    icon: <Wrench className="w-4 h-4 text-yellow-400" />,
    desc: 'Screws Tilt 3D, Cold Pull Wizard, licznik szpul filamentu i konsola G-Code'
  },
  {
    id: 'media_ai',
    name: 'Media Hub & Asystent AI',
    category: 'Diagnostyka i Kalibracja',
    icon: <Sparkles className="w-4 h-4 text-purple-400" />,
    desc: 'Asystent druku AI, szybkie komendy Moonraker i tutoriale wideo'
  },
  {
    id: 'gc9a01_dial',
    name: 'Okrągły Enkoder GC9A01',
    category: 'Sterowanie & Ruch',
    icon: <RotateCw className="w-4 h-4 text-teal-400" />,
    desc: 'Wirtualny 1.28-calowy okrągły wyświetlacz z enkoderem obrotowym'
  }
];

const DEFAULT_PINNED_APPS: AppModuleId[] = [
  'cockpit',
  'help_center',
  'radio_analog',
  'browser_center',
  'mini_games',
  'weather_calendar',
  'notes_center',
  'full_calib',
  'imu_lab',
  'workshop'
];

function HmiAppInner() {
  const { 
    activeTheme, 
    setActiveTheme, 
    activeView, 
    setActiveView, 
    themeStyles, 
    isLight 
  } = useAppTheme();

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [printerState, setPrinterState] = useState<PrinterState>(klipper.state);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [demoModalOpen, setDemoModalOpen] = useState<boolean>(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState<boolean>(false);
  const [showFloatingDial, setShowFloatingDial] = useState<boolean>(false);
  const [hostInput, setHostInput] = useState<string>('127.0.0.1:7125');
  const [muted, setMuted] = useState<boolean>(false);
  const [showEstopConfirm, setShowEstopConfirm] = useState<boolean>(false);

  // Bottom taskbar customization & visibility
  const [taskbarHidden, setTaskbarHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('klipper_hmi_taskbar_hidden') === 'true';
    } catch {
      return false;
    }
  });

  const [pinnedAppIds, setPinnedAppIds] = useState<AppModuleId[]>(() => {
    try {
      const saved = localStorage.getItem('klipper_hmi_pinned_apps');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_PINNED_APPS;
  });

  const [customizeTaskbarOpen, setCustomizeTaskbarOpen] = useState<boolean>(false);

  // Accordion collapsed state for menu drawer
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'themes': true,
    'Sterowanie & Ruch': true,
    'Aplikacje i Media': true,
    'Diagnostyka i Kalibracja': true
  });

  const toggleCategory = (cat: string) => {
    soundSynth.playDeepClick();
    setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  useEffect(() => {
    const unsub = klipper.subscribe((newState) => {
      setPrinterState({ ...newState });
    });
    return () => {
      unsub();
    };
  }, []);

  const handleSelectTheme = (newTheme: ThemeId) => {
    soundSynth.playRelayClick(true);
    setActiveTheme(newTheme);
    setThemeDropdownOpen(false);
  };

  const handleSelectView = (newView: AppModuleId) => {
    soundSynth.playDeepClick();
    setActiveView(newView);
    setSidebarOpen(false);
  };

  const handleToggleTaskbarHidden = (hide: boolean) => {
    soundSynth.playMembraneSnap();
    setTaskbarHidden(hide);
    try {
      localStorage.setItem('klipper_hmi_taskbar_hidden', String(hide));
    } catch {}
  };

  const handleTogglePinApp = (id: AppModuleId) => {
    soundSynth.playDeepClick();
    setPinnedAppIds((prev) => {
      let updated: AppModuleId[];
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev; // Keep at least one
        updated = prev.filter((item) => item !== id);
      } else {
        updated = [...prev, id];
      }
      try {
        localStorage.setItem('klipper_hmi_pinned_apps', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleResetPinnedApps = () => {
    soundSynth.playRelayClick(true);
    setPinnedAppIds(DEFAULT_PINNED_APPS);
    try {
      localStorage.setItem('klipper_hmi_pinned_apps', JSON.stringify(DEFAULT_PINNED_APPS));
    } catch {}
  };

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    soundSynth.playRelayClick(true);
    klipper.setServerUrl(hostInput);
    setSettingsOpen(false);
  };

  const toggleSound = () => {
    const isMute = soundSynth.toggleMute();
    setMuted(isMute);
    if (!isMute) soundSynth.playRelayClick(true);
  };

  const toggleFullscreen = () => {
    soundSynth.playMembraneSnap();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleTriggerEstop = () => {
    soundSynth.playBuzzerAlarm();
    klipper.sendGcode('M112');
    setShowEstopConfirm(false);
  };

  const currentThemeInfo = GRAPHIC_THEMES.find((t) => t.id === activeTheme) || GRAPHIC_THEMES[0];
  const isDemoRunning = Boolean(printerState.isDemoRunning);

  return (
    <div
      id="app-root-viewport"
      className={`w-screen h-screen max-w-[100vw] max-h-[100vh] overflow-hidden ${themeStyles.rootBg} flex flex-col select-none touch-manipulation font-sans transition-colors duration-300 relative`}
    >
      {/* Splash Screen */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* Floating GC9A01 Round Display Window */}
      {showFloatingDial && (
        <FloatingGc9a01Dial
          state={printerState}
          onClose={() => setShowFloatingDial(false)}
        />
      )}

      {/* Unified Dynamic Top Status & Controls Bar */}
      <header 
        id="hmi-native-header" 
        className={`h-12 ${themeStyles.headerBg} ${themeStyles.headerBorder} px-3 flex items-center justify-between z-40 shrink-0 select-none transition-colors duration-300`}
      >
        {/* Left: App Drawer Trigger, Printer Profile Selector & Graphic Theme Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            id="btn-open-sidebar"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setSidebarOpen(true);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${themeStyles.badge} active:scale-95 transition shadow-sm font-bold text-xs`}
          >
            <Menu className="w-4 h-4" />
            <span className="uppercase tracking-wider hidden sm:inline">
              Menu Aplikacji
            </span>
          </button>

          {/* Multi-Printer Profile Selector */}
          <div className="relative">
            <button
              onClick={() => {
                soundSynth.playDeepClick();
                setProfileDropdownOpen(!profileDropdownOpen);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl ${themeStyles.badge} text-xs font-bold`}
            >
              <Printer className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden md:inline">
                {printerState.printerProfiles?.find((p) => p.id === printerState.activeProfileId)?.name || 'Voron 2.4 (350mm)'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {profileDropdownOpen && (
              <div className={`absolute top-10 left-0 z-50 w-56 p-2 ${themeStyles.cardBg} border-2 shadow-2xl flex flex-col gap-1`}>
                <div className={`text-[10px] font-bold ${themeStyles.subtleText} px-2 py-1 uppercase`}>
                  Wybierz profil maszyny:
                </div>
                {printerState.printerProfiles?.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      klipper.setPrinterProfile(p.id);
                      setProfileDropdownOpen(false);
                    }}
                    className={`p-2 rounded-lg text-left text-xs font-bold transition flex items-center justify-between ${
                      printerState.activeProfileId === p.id
                        ? themeStyles.activeTab
                        : `${themeStyles.subtleText} hover:opacity-80`
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className="text-[9px] opacity-75">{p.type}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dedicated Visual Theme Switcher Dropdown (Styl Graficzny) */}
          <div className="relative">
            <button
              id="btn-switch-graphic-theme"
              onClick={() => {
                soundSynth.playDeepClick();
                setThemeDropdownOpen(!themeDropdownOpen);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${themeStyles.activeTab} text-xs font-bold shadow-sm`}
              title="Zmień aktywny styl graficzny (motyw)"
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="hidden lg:inline text-[11px]">Styl:</span>
              <span className="font-extrabold text-[11px] truncate max-w-[130px]">{currentThemeInfo.name}</span>
              <ChevronDown className="w-3 h-3 opacity-75" />
            </button>

            {themeDropdownOpen && (
              <div className={`absolute top-10 left-0 z-50 w-72 p-2 ${themeStyles.cardBg} border-2 shadow-2xl flex flex-col gap-1 max-h-[80vh] overflow-y-auto`}>
                <div className={`text-[10px] font-black ${themeStyles.subtleText} px-2 py-1 uppercase tracking-wider`}>
                  Wybierz Styl Graficzny:
                </div>
                {GRAPHIC_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTheme(t.id)}
                    className={`p-2 rounded-xl text-left text-xs font-bold transition flex flex-col gap-0.5 ${
                      activeTheme === t.id
                        ? themeStyles.activeTab
                        : `${themeStyles.cardHeaderBg} hover:opacity-90`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t.name}</span>
                      {activeTheme === t.id && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/20">AKTYWNY</span>
                      )}
                    </div>
                    <span className="text-[10px] opacity-75 font-normal leading-tight">{t.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Master Show-Off Demo Button & Suite Trigger */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-xl shadow-md overflow-hidden border border-amber-400/80">
            <button
              id="btn-master-showoff-demo"
              onClick={() => {
                soundSynth.playRelayClick(true);
                if (isDemoRunning) {
                  klipper.stopShowOffDemo();
                } else {
                  klipper.triggerShowOffDemo('infinite_acrobatics');
                }
              }}
              className={`px-3 py-1.5 text-xs font-black uppercase flex items-center gap-1.5 active:translate-y-0.5 transition-all ${
                isDemoRunning
                  ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white animate-pulse shadow-red-600/50'
                  : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-black'
              }`}
            >
              <Rocket className={`w-3.5 h-3.5 ${isDemoRunning ? 'animate-spin' : ''}`} />
              <span>
                {isDemoRunning 
                  ? `🛑 DEMO (${Math.floor((printerState.demoElapsedSeconds ?? 0) / 60).toString().padStart(2, '0')}:${((printerState.demoElapsedSeconds ?? 0) % 60).toString().padStart(2, '0')}) STOP` 
                  : '🚀 POKAZÓWKA'}
              </span>
            </button>
            <button
              onClick={() => {
                soundSynth.playDeepClick();
                setDemoModalOpen(true);
              }}
              title="Wybierz tryb pokazówki (Suite)"
              className="px-2 py-1.5 bg-amber-600 hover:bg-amber-500 text-black font-black border-l border-amber-400 text-xs flex items-center justify-center transition"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Instant Heater Shutoff Button */}
          <button
            id="btn-quick-shutoff-heaters"
            onClick={() => {
              klipper.turnOffHeaters();
            }}
            title="Natychmiast wyłącz wszystkie grzałki (0°C)"
            className="px-2.5 py-1.5 rounded-xl border border-sky-500/40 bg-sky-950/40 hover:bg-sky-900/60 active:scale-95 text-sky-300 text-xs font-bold flex items-center gap-1 transition shadow-sm"
          >
            <Flame className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden xl:inline">WYŁĄCZ GRZAŁKI (0°C)</span>
          </button>

          {/* Quick Telemetry */}
          <div className={`hidden lg:flex items-center gap-2.5 ${themeStyles.badge} px-2.5 py-1 rounded-xl text-xs font-mono`}>
            <div className="flex items-center gap-1">
              <span className="opacity-60 text-[10px]">T0:</span>
              <span className="text-rose-500 font-bold">{Math.round(printerState?.extruder?.actual ?? 0)}°C</span>
            </div>
            <div className="opacity-40">|</div>
            <div className="flex items-center gap-1">
              <span className="opacity-60 text-[10px]">B0:</span>
              <span className="text-amber-500 font-bold">{Math.round(printerState?.bed?.actual ?? 0)}°C</span>
            </div>
            <div className="opacity-40">|</div>
            <div className="flex items-center gap-1">
              <span className="opacity-60 text-[10px]">POSTĘP:</span>
              <span className={`${themeStyles.accentText}`}>{Math.round((printerState?.printStats?.progress ?? 0) * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Right: Floating GC9A01 toggle, Sound, Settings & E-STOP */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Floating GC9A01 Dial Toggle */}
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setShowFloatingDial(!showFloatingDial);
            }}
            title="Otwórz pływający ekran GC9A01"
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              showFloatingDial
                ? themeStyles.activeTab
                : `${themeStyles.badge} hover:opacity-80`
            }`}
          >
            <RotateCw className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden 2xl:inline">EKRAN GC9A01</span>
          </button>

          {/* Moonraker Connection State */}
          <button
            id="moonraker-conn-badge"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setSettingsOpen(true);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
              printerState.connected
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700 shadow-sm'
                : `${themeStyles.badge}`
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                printerState.connected ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'
              }`}
            />
            <span className="hidden sm:inline">{printerState.connected ? 'ONLINE' : 'SYMULACJA'}</span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            id="toggle-audio-btn"
            onClick={toggleSound}
            title={muted ? 'Włącz dźwięki syntezatora' : 'Wycisz dźwięki syntezatora'}
            className={`p-2 rounded-xl border transition ${
              muted ? 'bg-neutral-800 text-neutral-400 border-neutral-700' : themeStyles.badge
            }`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Kiosk Fullscreen */}
          <button
            id="toggle-fullscreen-btn"
            onClick={toggleFullscreen}
            title="Pełny ekran Kiosk"
            className={`p-2 rounded-xl ${themeStyles.badge} hover:opacity-80 transition`}
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>

          {/* Emergency E-Stop M112 */}
          <button
            id="btn-estop-m112"
            onClick={() => {
              soundSynth.playBuzzerAlarm();
              setShowEstopConfirm(true);
            }}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black text-xs rounded-xl border border-rose-400 shadow-md shadow-rose-600/40 uppercase tracking-wider flex items-center gap-1.5"
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>E-STOP</span>
          </button>
        </div>
      </header>

      {/* Side App Navigation Drawer (Podzielone na przejrzyste kategorie z wysuwanym menu) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Drawer Content */}
          <div className={`relative w-96 max-w-[85vw] h-full ${themeStyles.cardBg} border-r-2 shadow-2xl flex flex-col z-10`}>
            {/* Drawer Header */}
            <div className={`p-4 ${themeStyles.cardHeaderBg} flex items-center justify-between border-b ${themeStyles.borderColor}`}>
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${themeStyles.badge}`}>
                  <Menu className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`font-black text-sm ${themeStyles.headingText} uppercase tracking-wider`}>Voron Klipper HMI</h2>
                  <p className={`text-[10px] ${themeStyles.subtleText}`}>Motyw: {currentThemeInfo.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className={`p-1.5 rounded-lg ${themeStyles.secondaryBtn} transition`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu List Divided into Collapsible Categories */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {/* Category 0: Graphic Themes (Styl Graficzny) */}
              <div className={`rounded-2xl border ${themeStyles.borderColor} overflow-hidden ${themeStyles.innerBoxBg}`}>
                <button
                  onClick={() => toggleCategory('themes')}
                  className={`w-full p-2.5 flex items-center justify-between text-xs font-black uppercase tracking-wider ${themeStyles.cardHeaderBg}`}
                >
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-amber-400" />
                    <span>1. Motywy & Styl Graficzny</span>
                  </div>
                  {expandedCategories['themes'] ? <ChevronUp className="w-4 h-4 opacity-70" /> : <ChevronDown className="w-4 h-4 opacity-70" />}
                </button>

                {expandedCategories['themes'] && (
                  <div className="p-2 grid grid-cols-2 gap-1.5">
                    {GRAPHIC_THEMES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSelectTheme(t.id)}
                        className={`p-2 rounded-xl border text-left text-xs font-bold transition flex flex-col gap-0.5 ${
                          activeTheme === t.id
                            ? themeStyles.activeTab
                            : `${themeStyles.cardBg} hover:opacity-80`
                        }`}
                      >
                        <span className="truncate">{t.name}</span>
                        {activeTheme === t.id && (
                          <span className="text-[8px] uppercase tracking-wider font-extrabold text-amber-300">✓ AKTYWNY</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Categorized Application Modules */}
              {(['Sterowanie & Ruch', 'Aplikacje i Media', 'Diagnostyka i Kalibracja'] as const).map((category, idx) => {
                const isExpanded = expandedCategories[category] !== false;
                const items = APP_MODULES_LIST.filter((item) => item.category === category);
                return (
                  <div key={category} className={`rounded-2xl border ${themeStyles.borderColor} overflow-hidden ${themeStyles.innerBoxBg}`}>
                    <button
                      onClick={() => toggleCategory(category)}
                      className={`w-full p-2.5 flex items-center justify-between text-xs font-black uppercase tracking-wider ${themeStyles.cardHeaderBg}`}
                    >
                      <div className="flex items-center gap-2">
                        {category === 'Sterowanie & Ruch' && <Sliders className="w-4 h-4 text-amber-400" />}
                        {category === 'Aplikacje i Media' && <Globe className="w-4 h-4 text-teal-400" />}
                        {category === 'Diagnostyka i Kalibracja' && <Cpu className="w-4 h-4 text-cyan-400" />}
                        <span>{idx + 2}. {category} ({items.length})</span>
                      </div>
                      {isExpanded ? <ChevronUp className="w-4 h-4 opacity-70" /> : <ChevronDown className="w-4 h-4 opacity-70" />}
                    </button>

                    {isExpanded && (
                      <div className="p-2 space-y-1.5">
                        {items.map((item) => {
                          const isActive = activeView === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => handleSelectView(item.id)}
                              className={`w-full p-2 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                                isActive
                                  ? themeStyles.activeTab
                                  : `${themeStyles.cardBg} hover:opacity-90`
                              }`}
                            >
                              <div className="p-1.5 rounded-lg bg-black/20 shrink-0 mt-0.5">
                                {item.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-xs truncate">{item.name}</span>
                                  {isActive && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/20">
                                      OTWARTE
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] opacity-75 mt-0.5 leading-snug line-clamp-1">{item.desc}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Quick Taskbar Settings Trigger inside Drawer */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    setSidebarOpen(false);
                    setCustomizeTaskbarOpen(true);
                  }}
                  className={`w-full p-2.5 rounded-xl border ${themeStyles.borderColor} ${themeStyles.badge} flex items-center justify-center gap-2 text-xs font-bold hover:opacity-90 transition`}
                >
                  <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                  <span>Personalizuj Dolny Pasek Zadań</span>
                </button>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className={`p-3 ${themeStyles.cardHeaderBg} flex items-center justify-between border-t ${themeStyles.borderColor}`}>
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  setSettingsOpen(true);
                }}
                className={`flex items-center gap-2 text-xs py-1.5 px-2.5 rounded-lg ${themeStyles.secondaryBtn} transition font-bold`}
              >
                <Settings className="w-4 h-4" />
                <span>Ustawienia WebSocket</span>
              </button>
              <span className={`text-[9px] ${themeStyles.subtleText} font-mono`}>v2.4 Klipper PRO</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport Container */}
      <main className="flex-1 w-full overflow-hidden relative">
        <Suspense
          fallback={
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-amber-400 font-mono gap-3">
              <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
              <span className="text-xs font-bold uppercase tracking-widest animate-pulse">Ładowanie modułu / motywu...</span>
            </div>
          }
        >
          {/* Render Cockpit of the Active Graphic Theme when activeView is 'cockpit' */}
          {activeView === 'cockpit' && (
            <>
              {activeTheme === 'classic_90s_cnc' && <Classic90sCncPanel state={printerState} />}
              {activeTheme === 'studio_light' && <StudioLightMode state={printerState} />}
              {activeTheme === 'win98' && <Win98Classic state={printerState} />}
              {activeTheme === 'win_xp' && <WinXpLuna state={printerState} />}
              {activeTheme === 'fighter_jet' && <FighterJetCockpit state={printerState} />}
              {activeTheme === 'studio_dark' && <StudioDarkMode state={printerState} />}
              {activeTheme === 'industrial_3d' && <Industrial3DMachine state={printerState} />}
              {activeTheme === 'cnc_cockpit' && <CncCockpit state={printerState} />}
              {activeTheme === 'oscilloscope' && <OscilloscopeTektronix state={printerState} />}
              {activeTheme === 'dj_mixer' && <DjMixerDeck state={printerState} />}
              {activeTheme === 'modular' && <ModularStudio state={printerState} />}
              {activeTheme === 'custom_studio' && <CustomStudioMode state={printerState} />}
              {activeTheme === 'immersive' && <ImmersiveIndustrial state={printerState} />}
            </>
          )}
          
          {/* Render Dedicated Applications & Modules (All dynamically themed) */}
          {activeView === 'help_center' && <MaintenanceHelpCenter />}
          {activeView === 'radio_analog' && <RetroAnalogRadio />}
          {activeView === 'browser_center' && <WebBrowserCenter />}
          {activeView === 'mini_games' && <MiniGamesCenter />}
          {activeView === 'weather_calendar' && <WeatherCalendarCenter />}
          {activeView === 'notes_center' && <OperatorNotesCenter />}

          {activeView === 'full_calib' && (
            <div className="w-full h-full p-2 sm:p-3">
              <FullCalibrationSuite state={printerState} />
            </div>
          )}
          {activeView === 'imu_lab' && (
            <div className="w-full h-full p-2 sm:p-3">
              <ImuVibrationLab state={printerState} />
            </div>
          )}
          {activeView === 'workshop' && (
            <div className="w-full h-full p-2 sm:p-3">
              <WorkshopTools state={printerState} />
            </div>
          )}
          {activeView === 'media_ai' && (
            <div className="w-full h-full p-2 sm:p-3">
              <MediaHub />
            </div>
          )}
          {activeView === 'gc9a01_dial' && (
            <div className="w-full h-full p-2 sm:p-3 flex items-center justify-center">
              <div className="w-full max-w-md h-full max-h-[500px]">
                <Gc9a01Encoder state={printerState} />
              </div>
            </div>
          )}
        </Suspense>
      </main>

      {/* Floating Persistent Radio & MP3 Mini Player Widget (Continuous Playback Anywhere) */}
      <FloatingRadioWidget onOpenFullRadio={() => setActiveView('radio_analog')} />

      {/* Daily Animated Printing Assistant Robot */}
      <DailyPrintRobot onOpenHelpCenter={() => setActiveView('help_center')} />

      {/* Floating Toggle Pill when Taskbar is Hidden */}
      {taskbarHidden && (
        <button
          onClick={() => handleToggleTaskbarHidden(false)}
          className="fixed bottom-1.5 left-1/2 -translate-x-1/2 z-40 bg-neutral-950/90 text-amber-400 hover:text-amber-300 border border-amber-500/50 px-3.5 py-1 rounded-full text-xs font-black shadow-2xl flex items-center gap-1.5 backdrop-blur transition-all active:scale-95"
          title="Pokaż dolny pasek zadań"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          <span>POKAŻ PASEK ZADAŃ</span>
        </button>
      )}

      {/* Persistent Customizable Bottom Touch Taskbar (Dolny Pasek Dotykowy z personalizacją i możliwością ukrycia) */}
      {!taskbarHidden && (
        <nav 
          id="hmi-bottom-quick-bar" 
          className={`h-12 ${themeStyles.bottomBarBg} ${themeStyles.bottomBarBorder} px-2 flex items-center justify-between z-40 shrink-0 select-none gap-1 transition-all duration-300`}
        >
          {/* Direct Pinned Thumb-Switch Application Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none flex-1">
            {APP_MODULES_LIST.filter((item) => pinnedAppIds.includes(item.id)).map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectView(item.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                    isActive ? themeStyles.activeTab : themeStyles.inactiveTab
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="text-[11px] whitespace-nowrap">{item.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Action Tools: Personalizacja, Ukryj Pasek, Wszystkie Aplikacje */}
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {/* Taskbar Personalization Button */}
            <button
              onClick={() => {
                soundSynth.playDeepClick();
                setCustomizeTaskbarOpen(true);
              }}
              title="Personalizuj aplikacje na dolnym pasku"
              className={`p-1.5 ${themeStyles.badge} hover:opacity-80 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xl:inline text-[11px]">Personalizuj</span>
            </button>

            {/* Hide Taskbar Button */}
            <button
              onClick={() => handleToggleTaskbarHidden(true)}
              title="Ukryj dolny pasek zadań (zwiększ widok ekranu)"
              className={`p-1.5 ${themeStyles.badge} hover:opacity-80 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm text-neutral-400`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline text-[11px]">Ukryj</span>
            </button>

            {/* Full Menu Button */}
            <button
              onClick={() => {
                soundSynth.playMembraneSnap();
                setSidebarOpen(true);
              }}
              className={`px-2.5 py-1 ${themeStyles.activeTab} rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm`}
            >
              <Menu className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Menu</span>
            </button>
          </div>
        </nav>
      )}

      {/* Taskbar Personalization Modal (Personalizacja Paska Zadań) */}
      {customizeTaskbarOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${themeStyles.cardBg} p-5 max-w-lg w-full rounded-2xl border-2 ${themeStyles.borderColor} shadow-2xl space-y-4 max-h-[90vh] flex flex-col`}>
            <div className={`flex items-center justify-between border-b ${themeStyles.borderColor} pb-3`}>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-amber-400" />
                <span className={`font-black text-sm ${themeStyles.headingText} uppercase tracking-wider`}>
                  Personalizacja Dolnego Paska Zadań
                </span>
              </div>
              <button
                onClick={() => setCustomizeTaskbarOpen(false)}
                className={`p-1 rounded-lg ${themeStyles.secondaryBtn}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className={`text-xs ${themeStyles.subtleText}`}>
              Zaznacz aplikacje i moduły, które mają być stale widoczne na dolnym pasku szybkiego dostępu:
            </p>

            <div className="flex-1 overflow-y-auto space-y-2 p-1">
              {APP_MODULES_LIST.map((item) => {
                const isPinned = pinnedAppIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTogglePinApp(item.id)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition ${
                      isPinned 
                        ? `${themeStyles.activeTab} border-amber-500/50` 
                        : `${themeStyles.innerBoxBg} opacity-70 hover:opacity-100`
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-black/20">
                        {item.icon}
                      </div>
                      <div>
                        <div className="font-bold text-xs">{item.name}</div>
                        <div className="text-[10px] opacity-70">{item.category}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isPinned ? (
                        <CheckSquare className="w-5 h-5 text-amber-400" />
                      ) : (
                        <Square className="w-5 h-5 opacity-40" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`flex items-center justify-between border-t ${themeStyles.borderColor} pt-3`}>
              <button
                onClick={handleResetPinnedApps}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${themeStyles.secondaryBtn}`}
              >
                Przywróć Domyślne
              </button>

              <button
                onClick={() => {
                  soundSynth.playRelayClick(true);
                  setCustomizeTaskbarOpen(false);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs font-black ${themeStyles.activeTab} shadow`}
              >
                Zatwierdź ({pinnedAppIds.length} aktywnych)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Moonraker Connection Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${themeStyles.cardBg} p-5 max-w-md w-full shadow-2xl space-y-4`}>
            <div className={`flex items-center justify-between border-b ${themeStyles.borderColor} pb-2`}>
              <span className={`font-mono text-sm font-bold ${themeStyles.accentText}`}>POŁĄCZENIE MOONRAKER API</span>
              <button
                onClick={() => setSettingsOpen(false)}
                className="font-mono font-bold hover:opacity-75"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConnection} className="space-y-3">
              <div>
                <label className={`text-xs font-mono block mb-1 ${themeStyles.subtleText}`}>
                  Adres IP / Host Klippera:
                </label>
                <input
                  type="text"
                  value={hostInput}
                  onChange={(e) => setHostInput(e.target.value)}
                  className={`w-full p-2 font-mono text-sm border ${themeStyles.borderColor} ${themeStyles.innerBoxBg} rounded focus:outline-none`}
                  placeholder="127.0.0.1:7125 lub 192.168.1.100"
                />
              </div>

              <div className="p-3 bg-cyan-950/30 border border-cyan-800 rounded text-xs space-y-1">
                <p className="font-bold text-cyan-300">💡 Wskazówka Kiosk:</p>
                <p className="text-cyan-400 opacity-90">
                  Dla lokalnego ekranu dotykowego Raspberry Pi użyj domyślnego adresu <code className="bg-black px-1 rounded">127.0.0.1:7125</code>.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className={`px-3 py-1.5 text-xs font-mono ${themeStyles.secondaryBtn} rounded`}
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className={`px-3 py-1.5 text-xs font-mono ${themeStyles.primaryBtn} rounded font-bold`}
                >
                  Połącz z Klipperem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Master Show-Off Suite Modal */}
      <DemoSuiteModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        state={printerState}
      />

      {/* E-Stop Confirmation Dialog */}
      {showEstopConfirm && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border-4 border-red-600 p-6 max-w-sm w-full rounded-2xl text-center space-y-4 shadow-2xl">
            <AlertOctagon className="w-16 h-16 text-red-500 mx-auto animate-bounce" />
            <h3 className="text-lg font-black text-white uppercase tracking-wider">
              AWARYJNY STOP (M112)
            </h3>
            <p className="text-xs text-neutral-300">
              Czy na pewno chcesz natychmiast odciąć zasilanie grzałek i silników maszyny?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowEstopConfirm(false)}
                className="flex-1 py-2 bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-bold rounded-xl"
              >
                ANULUJ
              </button>
              <button
                onClick={handleTriggerEstop}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl uppercase shadow-lg shadow-red-600/50"
              >
                POTWIERDŹ M112
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <RadioProvider>
        <VirtualKeyboardProvider>
          <HmiAppInner />
        </VirtualKeyboardProvider>
      </RadioProvider>
    </ThemeProvider>
  );
}

export default App;
