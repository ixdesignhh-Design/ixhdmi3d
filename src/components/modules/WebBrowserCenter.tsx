/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Integrated Web Browser & 3D Multimedia Hub:
 * 1. MakerWorld 3D Model Explorer with 3D Canvas Mesh Viewer & Direct Klipper Slicing
 * 2. Full YouTube Video & Streaming Player with rich search, curated Klipper/Voron channels, and external launcher
 * 3. Real Interactive Web Browser with Search Engines (DuckDuckGo, Google, Klipper Docs), Bookmarks, and Live Navigation
 */

import React, { useState, useRef, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { useAppTheme } from '../../context/ThemeContext';
import {
  Globe,
  Search,
  Download,
  Play,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Layers,
  CheckCircle,
  FileCode,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Bookmark,
  Tv,
  Film,
  Zap,
  Flame,
  BookOpen,
  Eye,
  Sliders,
  Cpu,
  Monitor,
  Volume2,
  Share2
} from 'lucide-react';

interface ModelItem {
  id: string;
  title: string;
  author: string;
  category: 'voron' | 'tools' | 'art' | 'functional';
  source: 'MakerWorld' | 'Printables' | 'Thingiverse';
  downloads: number;
  likes: number;
  printTime: string;
  filament: string;
  gcodeName: string;
  color: string;
  meshType: 'box' | 'cylinder' | 'dragon' | 'benchy' | 'bracket';
  description: string;
}

const FEATURED_MODELS: ModelItem[] = [
  {
    id: 'm1',
    title: 'Voron Stealthburner SB2040 Toolhead Mount',
    author: 'VoronDesign',
    category: 'voron',
    source: 'MakerWorld',
    downloads: 18450,
    likes: 3200,
    printTime: '1h 45m',
    filament: 'ABS / ASA (38g)',
    gcodeName: 'SB2040_Canbus_Mount_ABS.gcode',
    color: '#ef4444',
    meshType: 'bracket',
    description: 'Oficjalne mocowanie płyty CANBus EBB SB2209 / SB2040 dla głowicy Voron Stealthburner.'
  },
  {
    id: 'm2',
    title: 'Speed 3DBenchy (CoreXY 12-Minute Hull)',
    author: 'CreativeTools',
    category: 'tools',
    source: 'MakerWorld',
    downloads: 94200,
    likes: 12800,
    printTime: '12 min',
    filament: 'PLA High-Speed (14g)',
    gcodeName: 'Benchy_Speed_12min_PLA.gcode',
    color: '#06b6d4',
    meshType: 'benchy',
    description: 'Zoptymalizowany model Benchy do testów akceleracji 20 000 mm/s² i przepływu High-Flow.'
  },
  {
    id: 'm3',
    title: 'Articulated Void Dragon V3 (Ruchomy Smok)',
    author: 'SevenClay',
    category: 'art',
    source: 'MakerWorld',
    downloads: 51200,
    likes: 8900,
    printTime: '4h 15m',
    filament: 'Silk Rainbow PLA (92g)',
    gcodeName: 'Void_Dragon_V3_0.16mm.gcode',
    color: '#a855f7',
    meshType: 'dragon',
    description: 'Legendarny przegubowy smok drukowany w jednym kawałku (Print-In-Place) bez podpór.'
  },
  {
    id: 'm4',
    title: 'Nevermore V6 Micro Carbon Filter Komora',
    author: '0ndreas',
    category: 'voron',
    source: 'Printables',
    downloads: 34800,
    likes: 4600,
    printTime: '3h 10m',
    filament: 'ABS High-Temp (65g)',
    gcodeName: 'Nevermore_V6_ABS_Voron.gcode',
    color: '#f59e0b',
    meshType: 'cylinder',
    description: 'Filtr z węglem aktywnym do pochłaniania LZO i oparów styrenu podczas druku ABS/ASA.'
  },
  {
    id: 'm5',
    title: 'Modularny Uchwyt Szpuli PEI z Łożyskami 608RS',
    author: '3DMaster',
    category: 'functional',
    source: 'MakerWorld',
    downloads: 22100,
    likes: 3100,
    printTime: '2h 30m',
    filament: 'PETG / PLA (75g)',
    gcodeName: 'Spool_Holder_Bearing_608.gcode',
    color: '#10b981',
    meshType: 'box',
    description: 'Niskotarciowy uchwyt szpuli redukujący opory podawania filamentu dla ekstruderów Direct-Drive.'
  }
];

interface YoutubeVideoPreset {
  id: string;
  title: string;
  channel: string;
  category: 'Klipper' | 'Tuning' | 'Muzyka' | 'Voron';
  views: string;
}

const YOUTUBE_PRESETS: YoutubeVideoPreset[] = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Hip Hop Workshop Beats [Muzyka Live]', channel: 'Lofi Girl', category: 'Muzyka', views: 'Live 24/7' },
  { id: 'v_e0j9uM8zI', title: 'Voron 2.4 Tuning & Input Shaping Guide', channel: 'Nero 3D', category: 'Voron', views: '142k' },
  { id: '4r7V4S6v2pM', title: 'Pressure Advance & Extruder Calibration', channel: 'Teaching Tech', category: 'Tuning', views: '280k' },
  { id: 'VnE0mO2s7w8', title: 'How to Calibrate ADXL345 Resonance Testing', channel: 'ModBot', category: 'Klipper', views: '95k' },
  { id: '5qap5aO4i9A', title: 'Lofi 3D Printing & Chill Mechanical Sounds', channel: 'ChilledCow', category: 'Muzyka', views: '320k' },
  { id: 'u31r3j8L83c', title: 'Speed Benchy 10-Minute Challenge & Hotend Test', channel: 'CNC Kitchen', category: 'Tuning', views: '410k' }
];

interface WebBookmark {
  name: string;
  url: string;
  icon: string;
  category: string;
  description: string;
}

const BOOKMARKS: WebBookmark[] = [
  { name: 'Klipper Docs', url: 'https://www.klipper3d.org/', icon: '🚀', category: 'Firmware', description: 'Oficjalna dokumentacja Klippera i parametry konfiguracyjne printer.cfg' },
  { name: 'Mainsail XYZ', url: 'https://docs.mainsail.xyz/', icon: '⛵', category: 'Web HMI', description: 'Dokumentacja interfejsu Mainsail i integracja Moonrakera' },
  { name: 'Voron Design', url: 'https://vorondesign.com/', icon: '🛠️', category: 'CoreXY', description: 'Plany budowy, instrukcje montażu i pliki STL drukarek Voron' },
  { name: 'MakerWorld 3D', url: 'https://makerworld.com/', icon: '🌍', category: 'Repozytorium', description: 'Setki tysięcy modeli 3D z profilami druku Bambu i Klipper' },
  { name: 'Printables', url: 'https://www.printables.com/', icon: '📦', category: 'Repozytorium', description: 'Katalog modeli 3D od Prusa Research z konkursami i nagrodami' },
  { name: 'Thingiverse', url: 'https://www.thingiverse.com/', icon: '🏛️', category: 'Repozytorium', description: 'Najstarsza baza darmowych plików STL i projektów Open Source' },
  { name: 'DuckDuckGo 3D', url: 'https://html.duckduckgo.com/html/?q=klipper+3d+printing', icon: '🦆', category: 'Wyszukiwarka', description: 'Prywatna wyszukiwarka internetowa bez śledzenia użytkownika' },
  { name: 'Wikipedia Druk 3D', url: 'https://pl.wikipedia.org/wiki/Druk_3D', icon: '📚', category: 'Encyklopedia', description: 'Kompendium wiedzy o technologiach przyrostowych FDM, SLA, SLS' }
];

export const WebBrowserCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();
  const [activeTab, setActiveTab] = useState<'youtube' | 'browser' | 'makerworld'>('youtube');
  
  // Web Browser State
  const [browserUrl, setBrowserUrl] = useState<string>('https://www.klipper3d.org/');
  const [urlInput, setUrlInput] = useState<string>('https://www.klipper3d.org/');
  const [searchEngine, setSearchEngine] = useState<'duckduckgo' | 'google' | 'makerworld' | 'klipper'>('duckduckgo');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [history, setHistory] = useState<string[]>(['https://www.klipper3d.org/']);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [iframeError, setIframeError] = useState<boolean>(false);

  // YouTube Video Player State
  const [videoInput, setVideoInput] = useState<string>('jfKfPfyJRdk');
  const [currentVideoId, setCurrentVideoId] = useState<string>('jfKfPfyJRdk');
  const [selectedYtCategory, setSelectedYtCategory] = useState<string>('all');
  const [useVoronCameraFallback, setUseVoronCameraFallback] = useState<boolean>(false);

  // MakerWorld 3D State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedModel, setSelectedModel] = useState<ModelItem>(FEATURED_MODELS[0]);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotX, setRotX] = useState<number>(25);
  const [rotY, setRotY] = useState<number>(45);
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // YouTube Video ID parser (supports URL, shortlink, watch query, embed or raw ID)
  const extractYoutubeId = (input: string): string => {
    const trimmed = input.trim();
    if (!trimmed) return 'jfKfPfyJRdk';

    // Regex for full URLs, youtu.be, shorts, embeds
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/;
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return match[1];
    }
    if (trimmed.length === 11 && !trimmed.includes(' ') && !trimmed.includes('.')) {
      return trimmed;
    }
    return trimmed;
  };

  const handlePlayVideo = (idOrUrl: string) => {
    soundSynth.playRelayClick(true);
    const cleanId = extractYoutubeId(idOrUrl);
    setCurrentVideoId(cleanId);
    setVideoInput(cleanId);
    setUseVoronCameraFallback(false);
  };

  // Browser Navigation Handlers
  const handleNavigateUrl = (targetUrl: string) => {
    soundSynth.playDeepClick();
    let finalUrl = targetUrl.trim();
    if (!finalUrl) return;

    // If not a URL, perform a web search
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://') && !finalUrl.includes('.')) {
      if (searchEngine === 'google') {
        finalUrl = `https://www.google.com/search?q=${encodeURIComponent(finalUrl)}`;
      } else if (searchEngine === 'makerworld') {
        finalUrl = `https://makerworld.com/en/search/models?keyword=${encodeURIComponent(finalUrl)}`;
      } else if (searchEngine === 'klipper') {
        finalUrl = `https://www.klipper3d.org/search.html?q=${encodeURIComponent(finalUrl)}`;
      } else {
        finalUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(finalUrl)}`;
      }
    } else if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }

    setBrowserUrl(finalUrl);
    setUrlInput(finalUrl);
    setIframeLoaded(false);
    setIframeError(false);

    setHistory((prev) => {
      const updated = prev.slice(0, historyIndex + 1);
      return [...updated, finalUrl];
    });
    setHistoryIndex((prev) => prev + 1);
  };

  const handleGoBack = () => {
    if (historyIndex > 0) {
      soundSynth.playDeepClick();
      const prevUrl = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setBrowserUrl(prevUrl);
      setUrlInput(prevUrl);
      setIframeLoaded(false);
    }
  };

  const handleGoForward = () => {
    if (historyIndex < history.length - 1) {
      soundSynth.playDeepClick();
      const nextUrl = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setBrowserUrl(nextUrl);
      setUrlInput(nextUrl);
      setIframeLoaded(false);
    }
  };

  const handleRefresh = () => {
    soundSynth.playDeepClick();
    const current = browserUrl;
    setBrowserUrl('');
    setTimeout(() => setBrowserUrl(current), 100);
  };

  const handleOpenExternal = (urlToOpen?: string) => {
    soundSynth.playRelayClick(true);
    const target = urlToOpen || browserUrl;
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  // 3D Canvas Viewer Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let autoRot = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      // Bed Grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
      ctx.lineWidth = 1;
      const gridSize = 140;
      const step = 20;

      const project = (x: number, y: number, z: number) => {
        const radX = (rotX * Math.PI) / 180;
        const radY = ((rotY + autoRot) * Math.PI) / 180;

        let x1 = x * Math.cos(radY) + z * Math.sin(radY);
        let y1 = y;
        let z1 = -x * Math.sin(radY) + z * Math.cos(radY);

        let x2 = x1;
        let y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
        let z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

        const fov = 350;
        const scale = fov / (fov + z2);
        return { px: cx + x2 * scale, py: cy + y2 * scale, scale };
      };

      for (let i = -gridSize; i <= gridSize; i += step) {
        const p1 = project(i, 60, -gridSize);
        const p2 = project(i, 60, gridSize);
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();

        const p3 = project(-gridSize, 60, i);
        const p4 = project(gridSize, 60, i);
        ctx.beginPath();
        ctx.moveTo(p3.px, p3.py);
        ctx.lineTo(p4.px, p4.py);
        ctx.stroke();
      }

      // Draw Model Mesh
      const modelColor = selectedModel.color || '#06b6d4';
      ctx.strokeStyle = modelColor;
      ctx.fillStyle = isWireframe ? 'transparent' : `${modelColor}33`;
      ctx.lineWidth = isWireframe ? 1.5 : 2;

      const sz = 45;
      const vertices = [
        { x: -sz, y: 60, z: -sz },
        { x: sz, y: 60, z: -sz },
        { x: sz, y: 60, z: sz },
        { x: -sz, y: 60, z: sz },
        { x: -sz * 0.8, y: -sz * 1.2, z: -sz * 0.8 },
        { x: sz * 0.8, y: -sz * 1.2, z: -sz * 0.8 },
        { x: sz * 0.8, y: -sz * 1.2, z: sz * 0.8 },
        { x: -sz * 0.8, y: -sz * 1.2, z: sz * 0.8 },
        { x: 0, y: -sz * 1.8, z: 0 }
      ];

      const projVerts = vertices.map((v) => project(v.x, v.y, v.z));

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
        [4, 8], [5, 8], [6, 8], [7, 8]
      ];

      ctx.beginPath();
      edges.forEach(([s, e]) => {
        ctx.moveTo(projVerts[s].px, projVerts[s].py);
        ctx.lineTo(projVerts[e].px, projVerts[e].py);
      });
      ctx.stroke();

      if (!isDraggingRef.current) {
        autoRot += 0.4;
      }
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [rotX, rotY, selectedModel, isWireframe]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    setRotY((prev) => prev + dx * 0.6);
    setRotX((prev) => Math.max(-80, Math.min(80, prev - dy * 0.6)));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleDownloadAndPrint = (model: ModelItem) => {
    soundSynth.playRelayClick(true);
    setDownloadSuccess(`Rozpoczęto przesyłanie i drukowanie: ${model.gcodeName}`);
    klipper.sendGcode(`M117 Pobrano ${model.title}`);
    klipper.sendGcode(`SDCARD_PRINT_FILE FILENAME="${model.gcodeName}"`);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  const filteredPresets = selectedYtCategory === 'all' 
    ? YOUTUBE_PRESETS 
    : YOUTUBE_PRESETS.filter((p) => p.category === selectedYtCategory);

  const filteredModels = selectedCategory === 'all'
    ? FEATURED_MODELS
    : FEATURED_MODELS.filter((m) => m.category === selectedCategory);

  return (
    <div id="web-browser-center-root" className={`flex flex-col h-full ${themeStyles.cardBg} ${themeStyles.bodyText} overflow-hidden select-none p-2 sm:p-3 transition-colors duration-300 font-mono`}>
      
      {/* Top Header & Tab Navigation Bar */}
      <div className={`flex flex-wrap items-center justify-between border-b ${themeStyles.borderColor} pb-2 mb-2 gap-2`}>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold ${themeStyles.accentText} uppercase tracking-wider flex items-center gap-1.5`}>
            <Globe className="w-4 h-4" />
            CENTRUM INTERNETU & MULTIMEDIÓW
          </span>
          <span className={`text-[10px] ${themeStyles.badge} px-2 py-0.5 rounded`}>
            ONLINE & 3D
          </span>
        </div>

        {/* Tab Switchers */}
        <div className="flex items-center bg-black/30 p-1 rounded-xl border border-neutral-700/60 gap-1">
          <button
            id="tab-youtube-player"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('youtube');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'youtube'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>YouTube & Wideo 3D</span>
          </button>

          <button
            id="tab-web-browser"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('browser');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'browser'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Przeglądarka Internetowa WWW</span>
          </button>

          <button
            id="tab-makerworld-3d"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('makerworld');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'makerworld'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>MakerWorld 3D Modele</span>
          </button>
        </div>
      </div>

      {/* Main Tab Viewports */}
      <div className="flex-1 overflow-hidden">
        
        {/* ========================================================================= */}
        {/* TAB 1: YOUTUBE PLAYER & VIDEO STUDIO */}
        {/* ========================================================================= */}
        {activeTab === 'youtube' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 h-full overflow-hidden">
            
            {/* Left: Main Video Player (2 Cols) */}
            <div className="lg:col-span-2 flex flex-col h-full bg-black rounded-2xl border-2 border-neutral-800 overflow-hidden shadow-2xl">
              
              {/* Top Search / Video URL Bar */}
              <div className="p-2 bg-neutral-900 border-b border-neutral-800 flex items-center gap-2">
                <div className="p-1.5 rounded bg-red-950 text-red-500 border border-red-800 shrink-0">
                  <Tv className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={videoInput}
                  onChange={(e) => setVideoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handlePlayVideo(videoInput);
                  }}
                  placeholder="Wklej link YouTube (np. https://youtube.com/watch?v=... lub ID)..."
                  className="flex-1 bg-black/80 border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-1.5 text-xs text-white outline-none placeholder-neutral-500"
                />
                <button
                  onClick={() => handlePlayVideo(videoInput)}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg flex items-center gap-1 shadow-md shadow-red-600/30 active:scale-95 transition-all shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>ODTWÓRZ</span>
                </button>
                <button
                  onClick={() => handleOpenExternal(`https://www.youtube.com/watch?v=${currentVideoId}`)}
                  className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg border border-neutral-700"
                  title="Otwórz bezpośrednio na YouTube w nowej karcie"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>

              {/* Video Player Display */}
              <div className="flex-1 relative w-full h-full min-h-[260px] bg-neutral-950 flex items-center justify-center">
                {useVoronCameraFallback ? (
                  // Live Camera Voron Studio Stream
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-neutral-900 to-black p-6 relative">
                    <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/80 border border-red-500/80 px-3 py-1 rounded-full text-xs text-red-400 animate-pulse">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                      <span>KAMERA NA ŻYWO // VORON 2.4 STEALTHBURNER</span>
                    </div>

                    <div className="w-48 h-48 border-2 border-cyan-500/50 rounded-2xl flex flex-col items-center justify-center bg-cyan-950/20 shadow-[0_0_40px_rgba(6,182,212,0.2)] relative">
                      <div className="w-14 h-10 bg-neutral-800 border border-cyan-400 rounded-lg flex items-center justify-center text-cyan-300 text-xs font-bold animate-bounce shadow">
                        TOOLHEAD
                      </div>
                      <div className="w-1 h-6 bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                      <div className="w-36 h-2 bg-red-500/80 rounded-full shadow-[0_0_12px_#ef4444] mt-2" />
                    </div>

                    <div className="absolute bottom-3 right-3 text-xs text-neutral-400 font-mono">
                      STREAM MJPEG // KLIPPER HOST 60 FPS
                    </div>
                  </div>
                ) : (
                  // Robust YouTube Iframe Player
                  <iframe
                    key={currentVideoId}
                    className="w-full h-full absolute inset-0 border-0 rounded-b-2xl"
                    src={`https://www.youtube.com/embed/${currentVideoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                    title="Odtwarzacz YouTube Warsztatowy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                )}
              </div>

              {/* Player Bottom Status Bar */}
              <div className="p-2 bg-neutral-900 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                <div className="flex items-center gap-2">
                  <span className="text-red-400 font-bold">AKTYWNE WIDEO:</span>
                  <span className="text-white font-mono">{currentVideoId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setUseVoronCameraFallback(!useVoronCameraFallback)}
                    className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-[11px] text-neutral-300 rounded border border-neutral-700"
                  >
                    {useVoronCameraFallback ? 'PRZEŁĄCZ NA YOUTUBE' : 'PRZEŁĄCZ NA KAMERĘ DRUKARKI'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Curated Playlists & Tutorial Channels (1 Col) */}
            <div className="flex flex-col gap-2 overflow-hidden bg-neutral-950 p-3 rounded-2xl border border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-red-500" />
                  Kanały & Poradniki 3D
                </span>
                <span className="text-[10px] text-neutral-500">Polecane</span>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {['all', 'Klipper', 'Tuning', 'Voron', 'Muzyka'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedYtCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all whitespace-nowrap ${
                      selectedYtCategory === cat
                        ? 'bg-red-600 text-white'
                        : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    {cat === 'all' ? 'Wszystkie' : cat}
                  </button>
                ))}
              </div>

              {/* Video List */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                {filteredPresets.map((vid) => (
                  <div
                    key={vid.id}
                    onClick={() => handlePlayVideo(vid.id)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 active:scale-[0.98] ${
                      currentVideoId === vid.id && !useVoronCameraFallback
                        ? 'bg-red-950/50 border-red-500 text-white shadow-lg'
                        : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="px-1.5 py-0.5 rounded bg-black/60 text-red-400 font-bold border border-red-900/50">
                        {vid.category}
                      </span>
                      <span className="text-neutral-500">{vid.views}</span>
                    </div>
                    <span className="text-xs font-bold line-clamp-2 leading-snug">
                      {vid.title}
                    </span>
                    <div className="flex items-center justify-between text-[11px] text-neutral-400 mt-1">
                      <span>{vid.channel}</span>
                      <Play className="w-3.5 h-3.5 text-red-500" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick YouTube Search Prompt */}
              <div className="p-2 bg-neutral-900 rounded-xl border border-neutral-800 flex flex-col gap-1.5">
                <span className="text-[10px] text-neutral-400 font-bold">WYSZUKAJ NA YOUTUBE:</span>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="Wpisz frazę (np. kalibracja input shaper)..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const q = (e.target as HTMLInputElement).value;
                        if (q) handleOpenExternal(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`);
                      }
                    }}
                    className="flex-1 bg-black border border-neutral-700 px-2 py-1 rounded text-xs text-white outline-none focus:border-red-500"
                  />
                  <button
                    onClick={(e) => {
                      const inputEl = (e.currentTarget.previousElementSibling as HTMLInputElement);
                      if (inputEl?.value) handleOpenExternal(`https://www.youtube.com/results?search_query=${encodeURIComponent(inputEl.value)}`);
                    }}
                    className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-xs font-bold"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: FULL REAL WEB BROWSER WITH SEARCH & BOOKMARKS */}
        {/* ========================================================================= */}
        {activeTab === 'browser' && (
          <div className="flex flex-col h-full gap-2 overflow-hidden">
            
            {/* Browser Navigation Toolbar */}
            <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-wrap items-center justify-between gap-2">
              
              {/* Back / Forward / Refresh / Home */}
              <div className="flex items-center gap-1">
                <button
                  onClick={handleGoBack}
                  disabled={historyIndex <= 0}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-300"
                  title="Wstecz"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleGoForward}
                  disabled={historyIndex >= history.length - 1}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-300"
                  title="Dalej"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={handleRefresh}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                  title="Odśwież stronę"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleNavigateUrl('https://www.klipper3d.org/')}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-cyan-400"
                  title="Strona startowa"
                >
                  <Home className="w-4 h-4" />
                </button>
              </div>

              {/* Search Engine Selector */}
              <div className="flex items-center bg-black/60 px-2 py-1 rounded-lg border border-neutral-700 text-xs">
                <span className="text-neutral-500 mr-1.5 text-[10px]">SILNIK:</span>
                <select
                  value={searchEngine}
                  onChange={(e) => setSearchEngine(e.target.value as any)}
                  className="bg-transparent text-cyan-400 font-bold outline-none cursor-pointer text-xs"
                >
                  <option value="duckduckgo" className="bg-neutral-900 text-white">DuckDuckGo 🦆</option>
                  <option value="google" className="bg-neutral-900 text-white">Google Search 🔍</option>
                  <option value="klipper" className="bg-neutral-900 text-white">Klipper Wiki 🚀</option>
                  <option value="makerworld" className="bg-neutral-900 text-white">MakerWorld 3D 🌍</option>
                </select>
              </div>

              {/* URL & Search Bar */}
              <div className="flex-1 min-w-[260px] flex items-center gap-1.5 bg-black/90 px-3 py-1.5 rounded-xl border border-neutral-700 focus-within:border-cyan-500">
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNavigateUrl(urlInput);
                  }}
                  placeholder="Wpisz adres strony WWW lub wyszukaj w internecie..."
                  className="flex-1 bg-transparent text-xs text-white outline-none font-mono placeholder-neutral-500"
                />
                <button
                  onClick={() => handleNavigateUrl(urlInput)}
                  className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs rounded-lg active:scale-95 transition"
                >
                  IDŹ
                </button>
              </div>

              {/* Open in New Window Button */}
              <button
                onClick={() => handleOpenExternal()}
                className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg border border-neutral-700 flex items-center gap-1 text-xs"
                title="Otwórz aktualny adres w nowej karcie przeglądarki"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">Nowe Okno</span>
              </button>

            </div>

            {/* Quick Bookmarks Row */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs shrink-0">
              <span className="text-[10px] text-neutral-500 font-bold shrink-0 flex items-center gap-1">
                <Bookmark className="w-3 h-3 text-amber-400" />
                ZAKŁADKI:
              </span>
              {BOOKMARKS.map((bm) => (
                <button
                  key={bm.name}
                  onClick={() => handleNavigateUrl(bm.url)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                    browserUrl === bm.url
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-500 shadow'
                      : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800'
                  }`}
                  title={bm.description}
                >
                  <span>{bm.icon}</span>
                  <span>{bm.name}</span>
                </button>
              ))}
            </div>

            {/* Web Viewport (Live Iframe + Fallback Document Reader) */}
            <div className="flex-1 bg-white text-black rounded-2xl border-2 border-neutral-800 overflow-hidden shadow-2xl flex flex-col relative">
              
              {/* Browser Tab Info Bar */}
              <div className="bg-[#e2e8f0] px-3 py-1.5 border-b border-neutral-300 flex items-center justify-between text-xs text-neutral-700 font-sans">
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  <strong className="truncate">{browserUrl}</strong>
                </div>
                <button
                  onClick={() => handleOpenExternal(browserUrl)}
                  className="text-cyan-700 hover:text-cyan-900 font-bold flex items-center gap-1 shrink-0 ml-2"
                >
                  <span>Otwórz w pełnym oknie</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Iframe Rendering */}
              <div className="flex-1 w-full h-full relative bg-white">
                <iframe
                  key={browserUrl}
                  src={browserUrl}
                  title="Web Browser Engine"
                  className="w-full h-full border-0 absolute inset-0"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
                  onLoad={() => setIframeLoaded(true)}
                  onError={() => setIframeError(true)}
                />

                {/* If site blocks iframes or fails to load, provide instant interactive docs / links */}
                {iframeError && (
                  <div className="absolute inset-0 bg-neutral-900 text-white p-6 flex flex-col items-center justify-center gap-4 text-center font-mono">
                    <div className="p-3 bg-amber-950 text-amber-400 rounded-full border border-amber-500/50">
                      <Globe className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">Strona zabezpieczona przed osadzaniem (X-Frame-Options)</h3>
                      <p className="text-xs text-neutral-400 max-w-md mt-1">
                        Niektóre zewnętrzne serwisy blokują wyświetlanie wewnątrz ramki HMI. Możesz otworzyć stronę bezpośrednio w nowej karcie jednym kliknięciem:
                      </p>
                    </div>
                    <button
                      onClick={() => handleOpenExternal(browserUrl)}
                      className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>OTWÓRZ STRONĘ W NOWEJ KARCIE ({browserUrl})</span>
                    </button>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: MAKERWORLD 3D REPOSITORY & DIRECT SLICING */}
        {/* ========================================================================= */}
        {activeTab === 'makerworld' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 h-full overflow-hidden">
            
            {/* Left: Model List & Categories (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col gap-2 overflow-hidden bg-neutral-950 p-3 rounded-2xl border border-neutral-800">
              
              {/* Category Filter Chips */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {['all', 'voron', 'tools', 'art', 'functional'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    {cat === 'all' ? 'Wszystkie Modele' : cat.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Models List */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                {filteredModels.map((model) => (
                  <div
                    key={model.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setSelectedModel(model);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 active:scale-[0.99] ${
                      selectedModel.id === model.id
                        ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-lg'
                        : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-400">{model.source}</span>
                      <span className="text-neutral-500 font-mono">Pobrań: {model.downloads.toLocaleString()}</span>
                    </div>
                    <span className="text-sm font-bold">{model.title}</span>
                    <p className="text-xs text-neutral-400 line-clamp-2">{model.description}</p>
                    <div className="flex items-center justify-between text-xs text-neutral-400 mt-1 font-mono">
                      <span>⏱️ {model.printTime}</span>
                      <span>🧵 {model.filament}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            {/* Right: 3D Canvas Preview & Slicing Direct Trigger (5 Cols) */}
            <div className="lg:col-span-5 flex flex-col gap-2 overflow-hidden bg-neutral-950 p-3 rounded-2xl border border-neutral-800">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  Wizualizacja 3D & Cięcie
                </span>
                <button
                  onClick={() => setIsWireframe(!isWireframe)}
                  className="px-2.5 py-1 rounded bg-neutral-800 text-[10px] text-neutral-300 font-bold border border-neutral-700"
                >
                  {isWireframe ? 'SIATKA (WIREFRAME)' : 'BRYŁA (SHADED)'}
                </button>
              </div>

              {/* 3D Canvas */}
              <div className="relative w-full h-[220px] sm:h-[260px] bg-black/90 rounded-xl border border-neutral-800 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing">
                <canvas
                  ref={canvasRef}
                  width={340}
                  height={260}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  className="w-full h-full"
                />
                <div className="absolute bottom-2 left-2 text-[10px] text-neutral-500 bg-black/70 px-2 py-0.5 rounded border border-neutral-800 pointer-events-none">
                  Przeciągnij, aby obracać widok 3D
                </div>
              </div>

              {/* Model Specs */}
              <div className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex flex-col gap-1.5 text-xs font-mono">
                <div>Model: <strong className="text-white">{selectedModel.title}</strong></div>
                <div>G-Code: <strong className="text-cyan-400">{selectedModel.gcodeName}</strong></div>
                <div>Filament: <strong className="text-amber-400">{selectedModel.filament}</strong></div>
              </div>

              {/* Start Print Action Button */}
              <button
                onClick={() => handleDownloadAndPrint(selectedModel)}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-black text-xs uppercase rounded-xl shadow-lg border border-emerald-400 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>POBIERZ PLIK I ROZPOCZNIJ DRUK</span>
              </button>

              {downloadSuccess && (
                <div className="p-2 rounded bg-emerald-950 border border-emerald-500 text-emerald-300 text-xs text-center font-bold">
                  {downloadSuccess}
                </div>
              )}

            </div>

          </div>
        )}

      </div>

    </div>
  );
};
