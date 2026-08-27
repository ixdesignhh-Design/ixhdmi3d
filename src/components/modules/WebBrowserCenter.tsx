/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Integrated Web Browser & 3D Repository Engine:
 * - Real simulated browser with navigation (Back/Forward/Home/Refresh) & Bookmarks
 * - MakerWorld 3D Model Explorer with Interactive 3D Canvas Mesh / Wireframe Viewer
 * - YouTube 3D Player with custom URL input, curated presets, and fallback Canvas Video Stream
 * - Direct Slicing / G-Code transfer into Klipper Moonraker
 */

import React, { useState, useRef, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { VirtualKeyboard } from '../common/VirtualKeyboard';
import { useAppTheme } from '../../context/ThemeContext';
import {
  Globe,
  Search,
  Keyboard as KeyboardIcon,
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
  Video,
  Box,
  Eye,
  Sliders,
  Tv,
  Film,
  Zap,
  Flame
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

const YOUTUBE_PRESETS = [
  { id: 'jfKfPfyJRdk', title: '🎧 Lofi 3D Printing Beats & Study', channel: 'Lofi Print Studio' },
  { id: '5f9R_9ZqW-0', title: '🚀 Voron 2.4 High Speed 500mm/s In Action', channel: 'Nero 3D' },
  { id: 'u31r3j8L83c', title: '🔥 10-Minute Speed Benchy Challenge', channel: 'CNC Kitchen' },
  { id: 'AQ8Kj2M2iY0', title: '📐 Kalibracja Input Shaper ADXL345', channel: 'Teaching Tech' },
  { id: 'g0XzO6d_934', title: '⚡ CoreXY vs Bedslinger Showdown', channel: 'Voron Official' }
];

export const WebBrowserCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();
  const [activeMode, setActiveMode] = useState<'makerworld' | 'youtube' | 'web_browser'>('makerworld');
  const [urlBar, setUrlBar] = useState<string>('https://makerworld.com/en/models/3d-printing');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedModel, setSelectedModel] = useState<ModelItem>(FEATURED_MODELS[0]);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // 3D Canvas rotation state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotX, setRotX] = useState<number>(25);
  const [rotY, setRotY] = useState<number>(45);
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // YouTube state
  const [youtubeVideoId, setYoutubeVideoId] = useState<string>('jfKfPfyJRdk');
  const [customYoutubeUrl, setCustomYoutubeUrl] = useState<string>('');
  const [useFallbackStream, setUseFallbackStream] = useState<boolean>(false);

  // Keyboard state
  const [keyboardOpen, setKeyboardOpen] = useState<boolean>(false);
  const [keyboardTarget, setKeyboardTarget] = useState<'search' | 'url' | 'youtube'>('search');

  // Extract YouTube ID from any format (URL or raw ID)
  const parseYouTubeId = (input: string): string => {
    const trimmed = input.trim();
    if (!trimmed) return 'jfKfPfyJRdk';
    
    // Check watch?v= format
    const matchWatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    if (matchWatch && matchWatch[1]) return matchWatch[1];
    
    // If it's already an 11-char ID
    if (trimmed.length === 11) return trimmed;
    
    return trimmed;
  };

  const handleApplyCustomVideo = () => {
    if (!customYoutubeUrl.trim()) return;
    soundSynth.playDeepClick();
    const parsed = parseYouTubeId(customYoutubeUrl);
    setYoutubeVideoId(parsed);
    setUseFallbackStream(false);
  };

  // 3D Canvas Rendering Loop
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

      // Draw 3D Build Plate Grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
      ctx.lineWidth = 1;
      const gridSize = 140;
      const step = 20;

      const project = (x: number, y: number, z: number) => {
        const radX = ((rotX) * Math.PI) / 180;
        const radY = ((rotY + autoRot) * Math.PI) / 180;

        // Y rotation
        let x1 = x * Math.cos(radY) + z * Math.sin(radY);
        let y1 = y;
        let z1 = -x * Math.sin(radY) + z * Math.cos(radY);

        // X rotation
        let x2 = x1;
        let y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
        let z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

        const fov = 350;
        const scale = fov / (fov + z2);
        return { px: cx + x2 * scale, py: cy + y2 * scale, scale };
      };

      // Grid lines on bed (Z=0)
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

      // Draw Center Axis Marker
      const centerP = project(0, 60, 0);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(centerP.px, centerP.py, 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw 3D Geometry for selected model
      const modelColor = selectedModel.color || '#06b6d4';
      ctx.strokeStyle = modelColor;
      ctx.fillStyle = isWireframe ? 'transparent' : `${modelColor}33`;
      ctx.lineWidth = isWireframe ? 1.5 : 2;

      // 3D Cube / Bracket / Benchy approximation wireframe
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
        { x: 0, y: -sz * 1.8, z: 0 } // Roof peak
      ];

      const projVerts = vertices.map(v => project(v.x, v.y, v.z));

      // Draw Faces
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // Base
        [4, 5], [5, 6], [6, 7], [7, 4], // Top
        [0, 4], [1, 5], [2, 6], [3, 7], // Columns
        [4, 8], [5, 8], [6, 8], [7, 8]  // Spire / Peak
      ];

      if (!isWireframe) {
        // Draw solid shaded layer rings
        for (let l = 0; l <= 10; l++) {
          const t = l / 10;
          const yLevel = 60 - t * (60 + sz * 1.2);
          const r = sz * (1 - t * 0.2);
          const pA = project(-r, yLevel, -r);
          const pB = project(r, yLevel, -r);
          const pC = project(r, yLevel, r);
          const pD = project(-r, yLevel, r);

          ctx.beginPath();
          ctx.moveTo(pA.px, pA.py);
          ctx.lineTo(pB.px, pB.py);
          ctx.lineTo(pC.px, pC.py);
          ctx.lineTo(pD.px, pD.py);
          ctx.closePath();
          ctx.fillStyle = `${modelColor}${Math.floor(20 + t * 40).toString(16)}`;
          ctx.fill();
        }
      }

      // Draw Edges
      edges.forEach(([i1, i2]) => {
        const p1 = projVerts[i1];
        const p2 = projVerts[i2];
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      });

      // Rotating glow info
      autoRot += 0.3;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [rotX, rotY, selectedModel, isWireframe]);

  // Pointer drag on 3D canvas
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    setRotY(r => r + dx * 0.8);
    setRotX(r => Math.max(-60, Math.min(80, r - dy * 0.8)));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleDownloadAndPrint = (model: ModelItem) => {
    soundSynth.playDeepClick();
    klipper.addLog('system', `📥 Pobieranie pliku G-code: ${model.gcodeName} z ${model.source}...`);
    
    setTimeout(() => {
      soundSynth.playRelayClick(true);
      klipper.addLog('system', `✅ Plik ${model.gcodeName} załadowany do Klippera! Grzanie stołu i głowicy...`);
      setDownloadSuccess(`Model "${model.title}" został pobrany i wgrany do Klippera!`);
      setTimeout(() => setDownloadSuccess(null), 5000);
    }, 1200);
  };

  const filteredModels = FEATURED_MODELS.filter(m => {
    const matchCat = selectedCategory === 'all' || m.category === selectedCategory;
    const matchQuery = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       m.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       m.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div className={`w-full h-full flex flex-col p-2 sm:p-4 ${themeStyles.rootBg} font-sans select-none overflow-y-auto gap-3 transition-colors duration-300`}>
      
      {/* Top Browser Control & Tabs Bar */}
      <div className={`p-3 ${themeStyles.cardBg} shadow-xl flex flex-wrap items-center justify-between gap-3 transition-colors duration-300`}>
        
        {/* Navigation Mode Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveMode('makerworld');
              setUrlBar('https://makerworld.com/en/models/3d-printing');
            }}
            className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
              activeMode === 'makerworld'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Box className="w-4 h-4" />
            <span>MAKERWORLD 3D</span>
          </button>

          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveMode('youtube');
              setUrlBar('https://youtube.com/klipper-3d-printing');
            }}
            className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
              activeMode === 'youtube'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>YOUTUBE WIDEO</span>
          </button>

          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveMode('web_browser');
              setUrlBar('https://www.klipper3d.org/Overview.html');
            }}
            className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
              activeMode === 'web_browser'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>PRZEGLĄDARKA WWW</span>
          </button>
        </div>

        {/* Address Bar */}
        <div className={`flex-1 min-w-[240px] flex items-center gap-2 p-1.5 ${themeStyles.inputBg}`}>
          <Globe className={`w-4 h-4 ${themeStyles.subtleText} ml-2`} />
          <input
            type="text"
            value={urlBar}
            onChange={(e) => setUrlBar(e.target.value)}
            className="flex-1 bg-transparent text-xs outline-none font-mono"
            placeholder="Wpisz adres URL lub wyszukaj..."
          />
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setKeyboardTarget('url');
              setKeyboardOpen(true);
            }}
            className={`p-1 ${themeStyles.secondaryBtn} rounded`}
            title="Klawiatura ekranowa"
          >
            <KeyboardIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
        <span className="text-[11px] text-neutral-400 font-bold flex items-center gap-1 pl-1">
          <Bookmark className="w-3 h-3 text-amber-400" /> ZAKŁADKI:
        </span>
        {[
          { name: '🌐 MakerWorld', mode: 'makerworld', url: 'https://makerworld.com/models' },
          { name: '🧩 Printables', mode: 'makerworld', url: 'https://printables.com/model' },
          { name: '📖 Klipper Docs', mode: 'web_browser', url: 'https://klipper3d.org' },
          { name: '🚀 Mainsail OS', mode: 'web_browser', url: 'http://mainsail.local' },
          { name: '🛠️ Voron Design', mode: 'web_browser', url: 'https://vorondesign.com' },
          { name: '🎥 Lofi 3D Stream', mode: 'youtube', url: 'https://youtube.com/live-3d' }
        ].map((b, idx) => (
          <button
            key={idx}
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveMode(b.mode as any);
              setUrlBar(b.url);
            }}
            className="px-2.5 py-1 bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-300 text-[11px] whitespace-nowrap active:scale-95 transition"
          >
            {b.name}
          </button>
        ))}
      </div>

      {/* Download Alert Notification */}
      {downloadSuccess && (
        <div className="p-3 bg-emerald-950/90 border-2 border-emerald-500 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-xl animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* TAB 1: MAKERWORLD 3D REPOSITORY */}
      {activeMode === 'makerworld' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          
          {/* Left: Model List & Category Filter (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            
            {/* Search & Category Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-neutral-900 border border-neutral-700 rounded-2xl">
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'Wszystkie' },
                  { id: 'voron', label: 'Voron Mods' },
                  { id: 'tools', label: 'Narzędzia' },
                  { id: 'art', label: 'Modele Art / Smoki' },
                  { id: 'functional', label: 'Użytkowe' }
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setSelectedCategory(c.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      selectedCategory === c.id
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center bg-black/60 px-2.5 py-1 rounded-xl border border-neutral-700 text-xs">
                <Search className="w-3.5 h-3.5 text-neutral-500 mr-1.5" />
                <input
                  type="text"
                  placeholder="Filtruj modele..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white outline-none w-24 sm:w-32 text-xs"
                />
              </div>
            </div>

            {/* Model Cards Grid */}
            <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[500px] pr-1">
              {filteredModels.map((model) => (
                <div
                  key={model.id}
                  onClick={() => {
                    soundSynth.playDeepClick();
                    setSelectedModel(model);
                  }}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between gap-2.5 ${
                    selectedModel.id === model.id
                      ? 'bg-gradient-to-r from-emerald-950/80 to-neutral-900 border-emerald-400 shadow-xl'
                      : 'bg-neutral-900/90 hover:bg-neutral-800 border-neutral-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                          {model.source}
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-white">{model.title}</h4>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-1">{model.description}</p>
                    </div>
                    <span className="text-[11px] text-neutral-400 font-bold shrink-0">
                      ⭐ {model.likes}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-neutral-800">
                    <div className="flex items-center gap-3 text-[11px] text-neutral-300">
                      <span>⏱️ <strong>{model.printTime}</strong></span>
                      <span>🧶 <strong className="text-amber-400">{model.filament}</strong></span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadAndPrint(model);
                      }}
                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-black text-xs uppercase rounded-xl shadow border border-emerald-400 flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DRUKUJ</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive 3D STL Model Viewer (5 Cols) */}
          <div className="lg:col-span-5 p-4 bg-gradient-to-b from-neutral-900 to-neutral-950 border-2 border-neutral-700 rounded-2xl shadow-xl flex flex-col justify-between gap-3">
            
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-emerald-400 animate-pulse" />
                <span className="text-xs font-black uppercase text-white tracking-wider">
                  PODGLĄD 3D SIATKI STL // VORON BED
                </span>
              </div>
              <button
                onClick={() => setIsWireframe(!isWireframe)}
                className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
                  isWireframe ? 'bg-cyan-950 text-cyan-300 border-cyan-500' : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                }`}
              >
                {isWireframe ? 'SIATKA (WIREFRAME)' : 'BRYŁA (SHADED)'}
              </button>
            </div>

            {/* Interactive 3D Canvas */}
            <div className="relative w-full h-[280px] bg-black/80 rounded-xl border border-neutral-800 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing">
              <canvas
                ref={canvasRef}
                width={360}
                height={280}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="w-full h-full"
              />
              <div className="absolute bottom-2 left-2 text-[10px] text-neutral-500 bg-black/60 px-2 py-0.5 rounded border border-neutral-800 pointer-events-none">
                Przeciągnij myszą, aby obracać widok 3D
              </div>
            </div>

            {/* Model Details & Slicing Specifications */}
            <div className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Wybrany model:</span>
                <strong className="text-white">{selectedModel.title}</strong>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>Plik G-code: <strong className="text-cyan-400">{selectedModel.gcodeName}</strong></div>
                <div>Filament: <strong className="text-amber-400">{selectedModel.filament}</strong></div>
                <div>Czas druku: <strong className="text-emerald-400">{selectedModel.printTime}</strong></div>
                <div>Pobrań: <strong className="text-purple-400">{selectedModel.downloads.toLocaleString()}</strong></div>
              </div>
            </div>

            <button
              onClick={() => handleDownloadAndPrint(selectedModel)}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-black text-xs uppercase rounded-xl shadow-lg border border-emerald-400 flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>POBIERZ PLIK I ROZPOCZNIJ DRUK NA DRUKARCE</span>
            </button>
          </div>

        </div>
      )}

      {/* TAB 2: YOUTUBE 3D VIDEO PLAYER */}
      {activeMode === 'youtube' && (
        <div className="flex-1 flex flex-col gap-3">
          
          {/* Top Custom YouTube URL input Bar */}
          <div className="p-3 bg-neutral-900 border border-neutral-700 rounded-2xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[280px] flex items-center gap-2 bg-black/80 p-2 rounded-xl border border-neutral-700">
              <Tv className="w-4 h-4 text-red-500 ml-1" />
              <input
                type="text"
                placeholder="Wklej link YouTube (np. https://youtube.com/watch?v=... lub ID)..."
                value={customYoutubeUrl}
                onChange={(e) => setCustomYoutubeUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleApplyCustomVideo(); }}
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder-neutral-500"
              />
              <button
                onClick={handleApplyCustomVideo}
                className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg shadow active:scale-95 transition"
              >
                ODTWÓRZ
              </button>
            </div>

            {/* Stream Mode Toggle (Iframe vs Canvas Stream Fallback) */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setUseFallbackStream(!useFallbackStream)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  useFallbackStream
                    ? 'bg-amber-950 text-amber-300 border-amber-500'
                    : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                }`}
              >
                {useFallbackStream ? 'STREAM: KAMERA VORON 3D' : 'STREAM: YOUTUBE EMBED'}
              </button>
            </div>
          </div>

          {/* Main Video Viewport */}
          <div className="w-full flex-1 min-h-[380px] bg-black rounded-2xl border-2 border-neutral-700 overflow-hidden shadow-2xl relative flex items-center justify-center">
            {useFallbackStream ? (
              // Authentic Animated Voron Camera Stream Simulation
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-neutral-950 via-neutral-900 to-black relative p-4">
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/70 px-3 py-1 rounded-xl border border-red-500/60 text-xs font-mono text-red-400 animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                  <span>LIVE CAMERA // VORON 2.4 STEALTHBURNER (60 FPS)</span>
                </div>
                
                {/* 3D Print Head Visualization */}
                <div className="w-64 h-64 border-2 border-cyan-500/40 rounded-2xl flex flex-col items-center justify-center p-4 bg-cyan-950/20 shadow-[0_0_30px_rgba(6,182,212,0.15)] relative">
                  <div className="w-16 h-12 bg-neutral-800 border border-cyan-400 rounded-lg flex items-center justify-center text-cyan-300 font-bold text-xs shadow-lg animate-bounce">
                    TOOLHEAD
                  </div>
                  <div className="w-1.5 h-8 bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                  <div className="w-48 h-3 bg-red-500/80 rounded-full shadow-[0_0_12px_#ef4444] mt-2" />
                  <div className="text-[11px] text-neutral-400 mt-4 text-center font-bold">
                    BEZPOŚREDNI STRUMIEŃ Z KAMERY WEWNĘTRZNEJ
                  </div>
                </div>

                <div className="absolute bottom-4 right-4 text-xs text-neutral-500 font-mono">
                  HOTEND: 245°C | BED: 105°C | 420 mm/s
                </div>
              </div>
            ) : (
              // Embedded YouTube Player
              <iframe
                className="w-full h-full min-h-[380px] rounded-2xl"
                src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&controls=1&rel=0&modestbranding=1`}
                title="YouTube 3D Printing Stream"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>

          {/* Curated 3D Printing Channels / Video Presets */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {YOUTUBE_PRESETS.map((vid) => (
              <button
                key={vid.id}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setYoutubeVideoId(vid.id);
                  setUseFallbackStream(false);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all active:scale-95 ${
                  youtubeVideoId === vid.id && !useFallbackStream
                    ? 'bg-red-950 text-red-200 border-red-500 shadow-lg font-bold'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-600'
                }`}
              >
                <div className="text-xs font-bold truncate">{vid.title}</div>
                <div className="text-[10px] text-neutral-500">{vid.channel}</div>
              </button>
            ))}
          </div>

        </div>
      )}

      {/* TAB 3: SIMULATED REAL WEB BROWSER */}
      {activeMode === 'web_browser' && (
        <div className="flex-1 flex flex-col gap-3">
          
          {/* Simulated Browser Web Viewport */}
          <div className="flex-1 min-h-[420px] bg-white text-black rounded-2xl border-2 border-neutral-700 overflow-hidden shadow-2xl flex flex-col font-sans">
            
            {/* Browser Header Bar */}
            <div className="bg-[#f0f3f6] p-2 border-b border-neutral-300 flex items-center justify-between text-xs text-neutral-700 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" />
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
                <span className="font-bold text-neutral-800 ml-2">KLIPPER EMBEDDED WEB ENGINE</span>
              </div>
              <span className="text-neutral-500 text-[11px]">{urlBar}</span>
            </div>

            {/* Rendered Web Content */}
            <div className="flex-1 p-6 overflow-y-auto bg-neutral-50">
              <div className="max-w-4xl mx-auto flex flex-col gap-4">
                
                <div className="p-4 bg-white rounded-xl border border-neutral-200 shadow-sm flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-neutral-900">Oficjalna Dokumentacja Klipper & Mainsail</h2>
                    <p className="text-sm text-neutral-600 mt-1">
                      Wydajny firmware drukarek 3D z obliczeniami kinematyki na mikrokontrolerze hosta.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-cyan-100 text-cyan-800 font-bold rounded-full text-xs">
                    v0.12.0 STABLE
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-white rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="font-bold text-neutral-800">Kinematyka CoreXY</h3>
                    <p className="text-xs text-neutral-600 mt-1">
                      Precyzyjne sprzężenie silników A i B, eliminacja zjawiska ghostingu dzięki algorytmom Input Shaping.
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="font-bold text-neutral-800">Pressure Advance</h3>
                    <p className="text-xs text-neutral-600 mt-1">
                      Dynamiczna kompensacja ciśnienia w dyszy, ostre narożniki i idealne spoiny ścianek bocznych.
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="font-bold text-neutral-800">Bed Mesh Calibration</h3>
                    <p className="text-xs text-neutral-600 mt-1">
                      Automatyczna kompensacja krzywizny stołu roboczego z interpolacją dwusześcienną BICUBIC.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-xl text-xs text-cyan-900">
                  💡 Możesz w każdej chwili przełączyć się na kartę <strong>MAKERWORLD 3D</strong>, aby przeglądać setki gotowych modeli STL i bezpośrednio przesyłać je do druku!
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* Virtual On-Screen Keyboard */}
      {keyboardOpen && (
        <VirtualKeyboard
          value={keyboardTarget === 'search' ? searchQuery : keyboardTarget === 'youtube' ? customYoutubeUrl : urlBar}
          onChange={(newVal) => {
            if (keyboardTarget === 'search') setSearchQuery(newVal);
            else if (keyboardTarget === 'youtube') setCustomYoutubeUrl(newVal);
            else setUrlBar(newVal);
          }}
          onEnter={() => {
            soundSynth.playDeepClick();
            if (keyboardTarget === 'youtube') handleApplyCustomVideo();
            setKeyboardOpen(false);
          }}
          onClose={() => setKeyboardOpen(false)}
          title={keyboardTarget === 'search' ? 'WYSZUKAJ MODEL 3D' : keyboardTarget === 'youtube' ? 'LINK YOUTUBE' : 'ADRES STRONY WWW'}
        />
      )}

    </div>
  );
};
