/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Embedded Touch Screen HMI Interface for Klipper & Moonraker
 * Debian Linux Kiosk Ready (Raspberry Pi Touchscreen)
 * 
 * Unified Theme Engine: Every view and module dynamically adapts to the selected visual style.
 */

import React, { useState, useEffect } from 'react';
import { ThemeId, PrinterState } from './types';
import { klipper } from './services/klipperMoonraker';
import { soundSynth } from './audio/synth';
import { ThemeProvider, useAppTheme, AppModuleId, GRAPHIC_THEMES } from './context/ThemeContext';

// Themes & Cockpits
import { FighterJetCockpit } from './components/themes/FighterJetCockpit';
import { Industrial3DMachine } from './components/themes/Industrial3DMachine';
import { Classic90sCncPanel } from './components/themes/Classic90sCncPanel';
import { StudioLightMode } from './components/themes/StudioLightMode';
import { StudioDarkMode } from './components/themes/StudioDarkMode';
import { CustomStudioMode } from './components/themes/CustomStudioMode';
import { ImmersiveIndustrial } from './components/themes/ImmersiveIndustrial';
import { CncCockpit } from './components/themes/CncCockpit';
import { DjMixerDeck } from './components/themes/DjMixerDeck';
import { OscilloscopeTektronix } from './components/themes/OscilloscopeTektronix';
import { ModularStudio } from './components/themes/ModularStudio';
import { Win98Classic } from './components/themes/Win98Classic';
import { WinXpLuna } from './components/themes/WinXpLuna';

// Dedicated Modules
import { MaintenanceHelpCenter } from './components/modules/MaintenanceHelpCenter';
import { FullCalibrationSuite } from './components/modules/FullCalibrationSuite';
import { ImuVibrationLab } from './components/modules/ImuVibrationLab';
import { WorkshopTools } from './components/modules/WorkshopTools';
import { MediaHub } from './components/modules/MediaHub';
import { Gc9a01Encoder } from './components/modules/Gc9a01Encoder';
import { RetroAnalogRadio } from './components/modules/RetroAnalogRadio';
import { WebBrowserCenter } from './components/modules/WebBrowserCenter';
import { MiniGamesCenter } from './components/modules/MiniGamesCenter';
import { WeatherCalendarCenter } from './components/modules/WeatherCalendarCenter';
import { OperatorNotesCenter } from './components/modules/OperatorNotesCenter';

// Common Floating / Overlay Components
import { DailyPrintRobot } from './components/common/DailyPrintRobot';
import { FloatingGc9a01Dial } from './components/common/FloatingGc9a01Dial';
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
  Sun,
  Moon,
  Palette,
  Boxes,
  Cpu,
  BookOpen,
  Wrench,
  HelpCircle
} from 'lucide-react';

interface AppMenuItem {
  id: AppModuleId;
  name: string;
  category: 'Główne Moduły' | 'Aplikacje i Media' | 'Diagnostyka i Serwis';
  icon: React.ReactNode;
  desc: string;
}

const APP_MODULES_LIST: AppMenuItem[] = [
  {
    id: 'cockpit',
    name: 'Kokpit Główny Maszyny',
    category: 'Główne Moduły',
    icon: <Sliders className="w-4 h-4 text-amber-400" />,
    desc: 'Główny panel sterowania wybranego stylu graficznego (osie XYZ, temperatury, hebel prędkości)'
  },
  {
    id: 'help_center',
    name: 'Baza Pomocy & Serwis',
    category: 'Główne Moduły',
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
    category: 'Diagnostyka i Serwis',
    icon: <Cpu className="w-4 h-4 text-cyan-400" />,
    desc: 'PID grzałek, Bed Mesh, Probe Z-Offset, Rotation Distance i Pressure Advance'
  },
  {
    id: 'imu_lab',
    name: 'Laboratorium IMU ADXL345',
    category: 'Diagnostyka i Serwis',
    icon: <Activity className="w-4 h-4 text-rose-400" />,
    desc: 'Sztuczny horyzont pochylenia ramy i analiza Input Shaper w czasie rzeczywistym'
  },
  {
    id: 'workshop',
    name: 'Terminal G-Code & Warsztat',
    category: 'Diagnostyka i Serwis',
    icon: <Wrench className="w-4 h-4 text-yellow-400" />,
    desc: 'Screws Tilt 3D, Cold Pull Wizard, licznik szpul filamentu i konsola G-Code'
  },
  {
    id: 'media_ai',
    name: 'Media Hub & Asystent AI',
    category: 'Diagnostyka i Serwis',
    icon: <Sparkles className="w-4 h-4 text-purple-400" />,
    desc: 'Asystent druku AI, szybkie komendy Moonraker i tutoriale wideo'
  },
  {
    id: 'gc9a01_dial',
    name: 'Okrągły Enkoder GC9A01',
    category: 'Diagnostyka i Serwis',
    icon: <RotateCw className="w-4 h-4 text-teal-400" />,
    desc: 'Wirtualny 1.28-calowy okrągły wyświetlacz z enkoderem obrotowym'
  }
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
      className={`w-screen h-screen max-w-[100vw] max-h-[100vh] overflow-hidden ${themeStyles.rootBg} flex flex-col select-none touch-manipulation font-sans transition-colors duration-300`}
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

      {/* Side App Navigation Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Drawer Content */}
          <div className={`relative w-88 max-w-[85vw] h-full ${themeStyles.cardBg} border-r-2 shadow-2xl flex flex-col z-10`}>
            {/* Drawer Header */}
            <div className={`p-4 ${themeStyles.cardHeaderBg} flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl ${themeStyles.badge}`}>
                  <Menu className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`font-bold text-sm ${themeStyles.headingText} uppercase tracking-wider`}>Voron Klipper HMI</h2>
                  <p className={`text-[10px] ${themeStyles.subtleText}`}>Styl: {currentThemeInfo.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className={`p-1.5 rounded-lg ${themeStyles.secondaryBtn} transition`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu List Categorized */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {/* Graphic Themes Selection Section in Sidebar */}
              <div className="space-y-1.5">
                <div className={`text-[10px] font-black ${themeStyles.subtleText} uppercase tracking-widest px-2 flex items-center gap-1.5`}>
                  <Palette className="w-3.5 h-3.5" />
                  <span>Wybór Stylu Graficznego (Motyw)</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {GRAPHIC_THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleSelectTheme(t.id)}
                      className={`p-2 rounded-xl border text-left text-xs font-bold transition flex flex-col gap-0.5 ${
                        activeTheme === t.id
                          ? themeStyles.activeTab
                          : `${themeStyles.innerBoxBg} hover:opacity-80`
                      }`}
                    >
                      <span className="truncate">{t.name}</span>
                      {activeTheme === t.id && (
                        <span className="text-[8px] uppercase tracking-wider font-extrabold">✓ AKTYWNY</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Applications & Modules Sections */}
              {(['Główne Moduły', 'Aplikacje i Media', 'Diagnostyka i Serwis'] as const).map((category) => (
                <div key={category} className="space-y-1.5">
                  <div className={`text-[10px] font-black ${themeStyles.subtleText} uppercase tracking-widest px-2`}>
                    {category}
                  </div>
                  <div className="space-y-1">
                    {APP_MODULES_LIST.filter((item) => item.category === category).map((item) => {
                      const isActive = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectView(item.id)}
                          className={`w-full p-2.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                            isActive
                              ? themeStyles.activeTab
                              : `${themeStyles.innerBoxBg} hover:opacity-90`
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
                            <p className="text-[10px] opacity-75 mt-0.5 leading-snug line-clamp-2">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Drawer Footer */}
            <div className={`p-3 ${themeStyles.cardHeaderBg} flex items-center justify-between`}>
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  setSettingsOpen(true);
                }}
                className={`flex items-center gap-2 text-xs py-1 px-2 rounded ${themeStyles.secondaryBtn} transition`}
              >
                <Settings className="w-4 h-4" />
                <span>Ustawienia WebSocket</span>
              </button>
              <span className={`text-[9px] ${themeStyles.subtleText} font-mono`}>v2.0.0 Pro</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport Container */}
      <main className="flex-1 w-full overflow-hidden relative">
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
      </main>

      {/* Daily Animated Printing Assistant Robot */}
      <DailyPrintRobot onOpenHelpCenter={() => setActiveView('help_center')} />

      {/* Persistent Bottom Touch Quick Navigation Bar (Dolny Pasek Dotykowy dla Kiosku Raspberry Pi) */}
      <nav 
        id="hmi-bottom-quick-bar" 
        className={`h-12 ${themeStyles.bottomBarBg} ${themeStyles.bottomBarBorder} px-2 flex items-center justify-between z-40 shrink-0 select-none overflow-x-auto gap-1 transition-colors duration-300`}
      >
        {/* Direct Thumb-Switch Application Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
          {[
            { id: 'cockpit', label: 'Kokpit 3D', icon: <Sliders className="w-3.5 h-3.5" />, color: 'text-amber-400' },
            { id: 'help_center', label: 'Baza Pomocy', icon: <BookOpen className="w-3.5 h-3.5" />, color: 'text-cyan-400' },
            { id: 'radio_analog', label: 'Retro Radio', icon: <Radio className="w-3.5 h-3.5" />, color: 'text-amber-500' },
            { id: 'browser_center', label: 'MakerWorld 3D', icon: <Globe className="w-3.5 h-3.5" />, color: 'text-teal-400' },
            { id: 'mini_games', label: 'Gry Arcade', icon: <Gamepad2 className="w-3.5 h-3.5" />, color: 'text-purple-400' },
            { id: 'weather_calendar', label: 'Pogoda & Serwis', icon: <CloudSun className="w-3.5 h-3.5" />, color: 'text-sky-400' },
            { id: 'notes_center', label: 'Notatnik', icon: <FileText className="w-3.5 h-3.5" />, color: 'text-lime-400' },
            { id: 'full_calib', label: 'Kalibracja', icon: <Cpu className="w-3.5 h-3.5" />, color: 'text-cyan-400' },
            { id: 'imu_lab', label: 'IMU ADXL345', icon: <Activity className="w-3.5 h-3.5" />, color: 'text-rose-400' },
            { id: 'workshop', label: 'Warsztat G-Code', icon: <Terminal className="w-3.5 h-3.5" />, color: 'text-yellow-400' }
          ].map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectView(item.id as any)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                  isActive ? themeStyles.activeTab : themeStyles.inactiveTab
                }`}
              >
                <span className={item.color}>{item.icon}</span>
                <span className="text-[11px] whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Menu Button on Right */}
        <button
          onClick={() => {
            soundSynth.playMembraneSnap();
            setSidebarOpen(true);
          }}
          className={`px-3 py-1 ${themeStyles.badge} hover:opacity-80 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 ml-1 shadow-sm`}
        >
          <Menu className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Wszystkie ({APP_MODULES_LIST.length})</span>
        </button>
      </nav>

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
                ✕
              </button>
            </div>

            <p className={`text-xs ${themeStyles.subtleText} leading-relaxed`}>
              Adres IP lub domenowy serwera Klipper / Moonraker na Twoim Raspberry Pi (domyślnie port 7125).
            </p>

            <form onSubmit={handleSaveConnection} className="space-y-3">
              <div>
                <label className={`block text-[11px] font-bold ${themeStyles.subtleText} uppercase tracking-wider mb-1`}>
                  Adres Host:Port
                </label>
                <input
                  type="text"
                  value={hostInput}
                  onChange={(e) => setHostInput(e.target.value)}
                  placeholder="127.0.0.1:7125"
                  className={`w-full p-2.5 text-xs font-mono outline-none ${themeStyles.inputBg}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className={`px-3 py-1.5 ${themeStyles.secondaryBtn} text-xs`}
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className={`px-4 py-1.5 ${themeStyles.primaryBtn} text-xs shadow-lg`}
                >
                  Zapisz & Połącz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Demo Suite Modal */}
      <DemoSuiteModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        state={printerState}
      />

      {/* Emergency E-Stop Confirmation Modal */}
      {showEstopConfirm && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-950 border-4 border-rose-600 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-[0_0_50px_rgba(225,29,72,0.8)]">
            <div className="text-4xl animate-bounce">🚨</div>
            <h2 className="font-mono font-black text-rose-500 text-lg uppercase tracking-wider">
              AWARYJNE ZATRZYMANIE (M112)
            </h2>
            <p className="text-xs text-neutral-300">
              Czy na pewno chcesz natychmiast wyłączyć wszystkie silniki i grzałki drukarki?
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setShowEstopConfirm(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl font-bold text-xs"
              >
                Anuluj
              </button>
              <button
                onClick={handleTriggerEstop}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-rose-600/50"
              >
                WYKONAJ M112
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HmiAppInner />
    </ThemeProvider>
  );
}
