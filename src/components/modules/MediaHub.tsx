/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Media Hub & Gemini AI Workshop Assistant
 * YouTube Tutorial / Workshop Beats Player, Google / Klipper Quick Docs, and Gemini AI 3D Printing Advisor.
 */

import React, { useState, useRef, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { useAppTheme } from '../../context/ThemeContext';
import { Send, Sparkles, Youtube, Search, BookOpen, Wrench, RefreshCw, Copy, Check, Play, ExternalLink, Music, Volume2, VolumeX, Radio, Disc } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  time: string;
}

const PRESET_VIDEOS = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Hip Hop Workshop Beats [Live Stream]', channel: 'Lofi Girl', category: 'Audio' },
  { id: '5qap5aO4i9A', title: 'Lofi 3D Printing & Chill Mechanical Sounds', channel: 'ChilledCow', category: 'Audio' },
  { id: 'v_e0j9uM8zI', title: 'Voron 2.4 Tuning & Input Shaping Guide', channel: 'Nero 3D', category: 'Klipper' },
  { id: '4r7V4S6v2pM', title: 'Pressure Advance & Extruder Calibration', channel: 'Teaching Tech', category: 'Tuning' },
  { id: 'VnE0mO2s7w8', title: 'How to Calibrate ADXL345 Resonance Testing', channel: 'ModBot', category: 'Input Shaper' }
];

const QUICK_DOCS = [
  {
    title: 'Input Shaper (ADXL345)',
    cmd: 'TEST_RESONANCES AXIS=X\nSHAPER_CALIBRATE AXIS=X',
    desc: 'Measure frequency resonance peaks and calculate optimal MZV/EI filters.'
  },
  {
    title: 'Screws Tilt Tramming',
    cmd: 'SCREWS_TILT_CALCULATE',
    desc: 'Compute exact screw rotation turns (e.g. CW 01:15) to level bed.'
  },
  {
    title: 'Extruder PID Auto-Tune',
    cmd: 'PID_CALIBRATE HEATER=extruder TARGET=215\nSAVE_CONFIG',
    desc: 'Ziegler-Nichols closed-loop thermal tuning for nozzle heater cartridge.'
  },
  {
    title: 'Pressure Advance',
    cmd: 'SET_PRESSURE_ADVANCE ADVANCE=0.045',
    desc: 'Compensate nozzle elastic pressure for sharp corners and uniform extrusion.'
  },
  {
    title: 'Bed Mesh Leveling',
    cmd: 'BED_MESH_CALIBRATE METHOD=rapid_scan',
    desc: 'Probe high-resolution heightmap grid over heated bed surface.'
  }
];

export const MediaHub: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();
  const [activeTab, setActiveTab] = useState<'gemini' | 'youtube' | 'music' | 'docs'>('gemini');

  // YouTube state
  const [videoInput, setVideoInput] = useState<string>('jfKfPfyJRdk');
  const [currentVideoId, setCurrentVideoId] = useState<string>('jfKfPfyJRdk');

  // Music Player & Audio Generator State
  const [isPlayingSynthBpm, setIsPlayingSynthBpm] = useState<boolean>(false);
  const [synthBpm, setSynthBpm] = useState<number>(90);
  const [selectedRadio, setSelectedRadio] = useState<string>('lofi');
  const synthIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Google Search query
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Gemini AI Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      text: 'Witaj w warsztacie Klippera! Jestem asystentem Gemini zoptymalizowanym pod kątem systemów CNC i druku 3D. W czym mogę Ci dzisiaj pomóc? Możesz zapytać o diagnozę wad wydruku (nitkowanie, zniekształcenia warstw), konfigurację `printer.cfg`, kalibrację rezonansów ADXL345 lub wygenerowanie makr G-Code.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (isPlayingSynthBpm) {
      let step = 0;
      const intervalMs = (60 / synthBpm) * 1000;
      synthIntervalRef.current = setInterval(() => {
        soundSynth.playPadThump(step % 6);
        step++;
      }, intervalMs);
    } else {
      if (synthIntervalRef.current) clearInterval(synthIntervalRef.current);
    }
    return () => {
      if (synthIntervalRef.current) clearInterval(synthIntervalRef.current);
    };
  }, [isPlayingSynthBpm, synthBpm]);

  const extractYoutubeId = (urlOrId: string): string => {
    const trimmed = urlOrId.trim();
    if (!trimmed) return 'jfKfPfyJRdk';
    // Match youtube.com/watch?v=ID or youtu.be/ID or plain ID
    const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match && match[1]) {
      return match[1];
    }
    return trimmed;
  };

  const handlePlayVideo = (id: string) => {
    soundSynth.playRelayClick(true);
    const cleanId = extractYoutubeId(id);
    setCurrentVideoId(cleanId);
  };

  const handleSendPrompt = async (presetText?: string) => {
    const textToSend = presetText || inputPrompt.trim();
    if (!textToSend || loading) return;

    soundSynth.playMembraneSnap();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!presetText) setInputPrompt('');
    setLoading(true);

    try {
      // Build history for API
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      if (!res.ok) {
        throw new Error(`Serwer zwrócił kod ${res.status}`);
      }

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply || 'Otrzymano odpowiedź z asystenta.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);
      soundSynth.playPadThump(2);
    } catch (err: unknown) {
      console.error('Chat error:', err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: `⚠️ **Komunikat:** ${err instanceof Error ? err.message : 'Błąd połączenia'}. Używam wbudowanej bazy wiedzy Klippera.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendToKlipper = (cmd: string) => {
    soundSynth.playRelayClick(true);
    klipper.sendGcode(cmd);
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    soundSynth.playMembraneSnap();
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleGoogleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    soundSynth.playRelayClick(true);
    const url = `https://www.google.com/search?q=${encodeURIComponent('Klipper 3D ' + searchQuery)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div id="media-hub-container" className={`flex flex-col h-full ${themeStyles.cardBg} ${themeStyles.bodyText} overflow-hidden select-none p-3 transition-colors duration-300`}>
      {/* Top Header & Tab Navigation */}
      <div className={`flex items-center justify-between border-b ${themeStyles.borderColor} pb-2 mb-3`}>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-xs font-bold ${themeStyles.accentText} uppercase tracking-wider flex items-center gap-1.5`}>
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            MEDIA & GEMINI AI HUB
          </span>
          <span className={`text-[9px] font-mono ${themeStyles.badge} px-1.5 py-0.5 rounded`}>
            MULTIMEDIA
          </span>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center bg-black/20 p-0.5 rounded-lg border border-black/10 gap-0.5 overflow-x-auto">
          <button
            id="tab-media-gemini"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('gemini');
            }}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'gemini'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Gemini 3D AI
          </button>
          <button
            id="tab-media-youtube"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('youtube');
            }}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'youtube'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Youtube className="w-3 h-3" />
            YouTube
          </button>
          <button
            id="tab-media-music"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('music');
            }}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'music'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Music className="w-3 h-3" />
            Odtwarzacz & HDMI Audio
          </button>
          <button
            id="tab-media-docs"
            onClick={() => {
              soundSynth.playMembraneSnap();
              setActiveTab('docs');
            }}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'docs'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <BookOpen className="w-3 h-3" />
            Docs & Search
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-hidden">
        {/* TAB 1: GEMINI AI CHAT */}
        {activeTab === 'gemini' && (
          <div className="flex flex-col h-full gap-2">
            {/* Quick Diagnostic Preset Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 text-[10px] font-mono">
              <span className="text-neutral-400 shrink-0">Szybka pomoc:</span>
              {[
                'Diagnozuj nitkowanie (stringing)',
                'Kalibracja Input Shapera dla osi Y',
                'Zaproponuj makro START_PRINT',
                'Kalkulator rotation_distance',
                'Jak zrobić Cold Pull w nylonie?'
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSendPrompt(chip)}
                  className="px-2 py-1 rounded bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-cyan-300 shrink-0 transition-colors whitespace-nowrap active:scale-95"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Chat Conversation Scroll Area */}
            <div className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg p-3 overflow-y-auto flex flex-col gap-3 font-mono text-xs">
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[88%] ${
                    msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-neutral-400">
                    <span className={msg.role === 'user' ? 'text-amber-400 font-bold' : 'text-cyan-400 font-bold'}>
                      {msg.role === 'user' ? 'OPERATOR' : 'GEMINI 3D AI'}
                    </span>
                    <span>{msg.time}</span>
                  </div>

                  <div
                    className={`p-3 rounded-lg leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-neutral-800 border border-neutral-700 text-neutral-100 rounded-br-none'
                        : 'bg-cyan-950/40 border border-cyan-800/60 text-cyan-100 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Actions on bot messages */}
                  {msg.role === 'model' && (
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => handleCopy(msg.text, idx)}
                        className="text-[10px] text-neutral-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Skopiowano</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Kopiuj</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="self-start flex items-center gap-2 p-2 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-cyan-300 text-xs">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Gemini analizuje parametry Klippera i generuje odpowiedź...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendPrompt();
              }}
              className="flex items-center gap-2 shrink-0 pt-1"
            >
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Zadaj pytanie asystentowi (np. optymalizacja prędkości druku, kody G-Code)..."
                className="flex-1 bg-neutral-950 border border-neutral-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono text-white outline-none"
              />
              <button
                type="submit"
                disabled={loading || !inputPrompt.trim()}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-mono font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-md shadow-cyan-500/20 active:scale-95 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Wyślij</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: YOUTUBE PLAYER */}
        {activeTab === 'youtube' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 h-full overflow-hidden">
            {/* Player Frame (2 Cols) */}
            <div className="md:col-span-2 flex flex-col h-full bg-black rounded-lg overflow-hidden border border-neutral-800">
              <div className="flex-1 relative w-full h-full min-h-[220px]">
                <iframe
                  key={currentVideoId}
                  className="w-full h-full absolute inset-0 border-0"
                  src={`https://www.youtube.com/embed/${currentVideoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                  title="Workshop Video Player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              {/* Custom URL / Video ID Bar */}
              <div className="p-2 bg-neutral-950 border-t border-neutral-800 flex items-center gap-2">
                <input
                  type="text"
                  value={videoInput}
                  onChange={(e) => setVideoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handlePlayVideo(videoInput);
                  }}
                  placeholder="Wklej link YouTube lub Video ID (np. jfKfPfyJRdk)..."
                  className="flex-1 bg-neutral-900 border border-neutral-800 px-2.5 py-1.5 rounded text-xs font-mono text-white outline-none focus:border-rose-500"
                />
                <button
                  onClick={() => handlePlayVideo(videoInput)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs rounded flex items-center gap-1 active:scale-95 transition-all"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Odtwórz</span>
                </button>
                <button
                  onClick={() => window.open(`https://www.youtube.com/watch?v=${currentVideoId}`, '_blank', 'noopener,noreferrer')}
                  className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded border border-neutral-700"
                  title="Otwórz na YouTube w nowej karcie"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Presets & Playlist (1 Col) */}
            <div className="flex flex-col gap-2 overflow-y-auto bg-neutral-950 p-2.5 rounded-lg border border-neutral-800">
              <span className="font-mono text-xs font-bold text-neutral-300 mb-1 flex items-center gap-1.5">
                <Youtube className="w-3.5 h-3.5 text-rose-500" />
                Poradniki & Warsztatowe Playlisty
              </span>

              <div className="flex flex-col gap-1.5">
                {PRESET_VIDEOS.map((vid) => (
                  <button
                    key={vid.id}
                    onClick={() => {
                      setVideoInput(vid.id);
                      handlePlayVideo(vid.id);
                    }}
                    className={`p-2 rounded text-left border transition-all flex flex-col gap-1 ${
                      currentVideoId === vid.id
                        ? 'bg-rose-950/40 border-rose-600/70 text-white'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-850'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                      <span className="text-rose-400 font-bold">{vid.category}</span>
                      <span>{vid.channel}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold line-clamp-2">{vid.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DEDICATED MUSIC PLAYER & HDMI AUDIO HUB */}
        {activeTab === 'music' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-full overflow-hidden">
            {/* Left: Hardware HDMI Sound & Synth Generator */}
            <div className="flex flex-col gap-3 bg-neutral-950 p-3 rounded-lg border border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  Test Dźwięku HDMI & Głośników
                </span>
                <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                  WEB AUDIO API
                </span>
              </div>

              <p className="text-xs text-neutral-400 font-mono leading-relaxed">
                Naciśnij poniższy przycisk, aby wygenerować testowy akord dźwiękowy i odblokować wyjście audio HDMI w przeglądarce Raspberry Pi.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => soundSynth.testHdmiSound()}
                  className="p-3 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Test Audio HDMI 🔊</span>
                </button>

                <button
                  onClick={() => soundSynth.playBuzzerAlarm()}
                  className="p-3 bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
                >
                  <VolumeX className="w-4 h-4" />
                  <span>Buzzer Alarm 🚨</span>
                </button>
              </div>

              {/* Lo-Fi Synth Rhythm Generator */}
              <div className="mt-2 p-3 bg-neutral-900 border border-neutral-800 rounded-lg flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                    <Disc className="w-3.5 h-3.5 animate-spin" />
                    Generator Rytmu Warsztatowego (Syntetyzator)
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">{synthBpm} BPM</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      soundSynth.playMembraneSnap();
                      setIsPlayingSynthBpm(!isPlayingSynthBpm);
                    }}
                    className={`px-4 py-2 rounded-lg font-mono font-bold text-xs flex items-center gap-2 transition-all ${
                      isPlayingSynthBpm
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                        : 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                    }`}
                  >
                    {isPlayingSynthBpm ? 'Zatrzymaj Rytm ⏸' : 'Uruchom Rytm Synth ▶'}
                  </button>

                  <input
                    type="range"
                    min="60"
                    max="140"
                    value={synthBpm}
                    onChange={(e) => setSynthBpm(Number(e.target.value))}
                    className="flex-1 accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right: Live Web Audio Radio Streams */}
            <div className="flex flex-col gap-3 bg-neutral-950 p-3 rounded-lg border border-neutral-800 overflow-y-auto">
              <span className="font-mono text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-amber-400" />
                Warsztatowe Stacje Muzyczne Online
              </span>

              <div className="flex flex-col gap-2">
                {[
                  { id: 'lofi', name: 'Lofi Girl 24/7 Chill Beats', embedId: 'jfKfPfyJRdk', desc: 'Spokojna muzyka lo-fi do pracy w warsztacie.' },
                  { id: 'synthwave', name: 'Synthwave / Retrowave Radio', embedId: '4xDzrJKXOOY', desc: 'Dynamiczne retro brzmienia lat 80.' },
                  { id: 'ambient', name: '3D Printer Ambient & Space Drift', embedId: '5qap5aO4i9A', desc: 'Głęboki ambient i dźwięki mechaniki.' }
                ].map((station) => (
                  <div
                    key={station.id}
                    className={`p-3 rounded-lg border transition-all flex items-center justify-between ${
                      selectedRadio === station.id && activeTab === 'music'
                        ? 'bg-emerald-950/40 border-emerald-500/70 text-white'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-white">{station.name}</span>
                      <span className="text-[10px] text-neutral-400 font-mono">{station.desc}</span>
                    </div>

                    <button
                      onClick={() => {
                        soundSynth.playRelayClick(true);
                        setSelectedRadio(station.id);
                        setCurrentVideoId(station.embedId);
                        setActiveTab('youtube');
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded-lg flex items-center gap-1 active:scale-95 transition-all shrink-0 ml-2"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Graj</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DOCS & GOOGLE SEARCH */}
        {activeTab === 'docs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-full overflow-hidden">
            {/* Google Search Bar & Reference Quick Links */}
            <div className="flex flex-col gap-3 bg-neutral-950 p-3 rounded-lg border border-neutral-800">
              <span className="font-mono text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Wyszukiwarka Dokumentacji & Google
              </span>

              <form onSubmit={handleGoogleSearch} className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Szukaj w Klipper Docs lub Google..."
                  className="flex-1 bg-neutral-900 border border-neutral-800 px-3 py-2 rounded text-xs font-mono text-white outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs rounded flex items-center gap-1 active:scale-95 transition-all"
                >
                  <Search className="w-3 h-3" />
                  <span>Szukaj</span>
                </button>
              </form>

              <div className="flex flex-col gap-2 mt-2">
                <span className="text-[10px] font-mono text-neutral-400">Bezpośrednie odnośniki dokumentacji:</span>
                {[
                  { name: 'Oficjalna Dokumentacja Klipper', url: 'https://www.klipper3d.org/' },
                  { name: 'Klipper G-Codes & Commands Reference', url: 'https://www.klipper3d.org/G-Codes.html' },
                  { name: 'Moonraker API Guide', url: 'https://moonraker.readthedocs.io/' },
                  { name: 'Voron Design Documentation', url: 'https://docs.vorondesign.com/' }
                ].map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-mono text-cyan-300 flex items-center justify-between group transition-colors"
                  >
                    <span>{link.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-cyan-400" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick G-Code & Macros Reference */}
            <div className="flex flex-col gap-2 bg-neutral-950 p-3 rounded-lg border border-neutral-800 overflow-y-auto">
              <span className="font-mono text-xs font-bold text-cyan-400 flex items-center gap-1.5 mb-1">
                <Wrench className="w-3.5 h-3.5" />
                Szybkie Makra & Komendy Klippera
              </span>

              <div className="flex flex-col gap-2">
                {QUICK_DOCS.map((doc) => (
                  <div key={doc.title} className="p-2.5 rounded bg-neutral-900 border border-neutral-800 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-neutral-200">{doc.title}</span>
                      <button
                        onClick={() => handleSendToKlipper(doc.cmd)}
                        className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/60 text-[10px] font-mono text-cyan-300 font-bold active:scale-95 transition-all"
                      >
                        Wykonaj w Klipperze ▶
                      </button>
                    </div>
                    <code className="text-[11px] font-mono text-amber-300 bg-black/60 p-1.5 rounded border border-neutral-800 whitespace-pre-wrap">
                      {doc.cmd}
                    </code>
                    <p className="text-[10px] text-neutral-400">{doc.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
