/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Global Persistent Radio & Audio Service Context:
 * - Keeps Radio Stations & MP3 audio playing continuously across all themes, axis controls, and views.
 * - Manages HTML5 audio streams, volume, equalizer presets, and station bookmarks globally.
 * - Supports floating mini-player and full retro radio station syncing.
 */

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { RadioStation, FluiddMp3File } from '../types';
import { soundSynth } from '../audio/synth';

export const DEFAULT_RADIO_STATIONS: RadioStation[] = [
  // --- POLSKIE STACJE ---
  {
    id: 'pl_rmf',
    name: 'RMF FM',
    genre: 'Najlepsza Muzyka / Pop / News',
    freq: '96.0 MHz',
    streamUrl: 'https://rs101-krk-cyfronet.rmfstream.pl/RMF',
    bitrate: '128 kbps',
    city: 'Kraków / Warszawa',
    country: 'PL',
    isFavorite: true
  },
  {
    id: 'pl_zet',
    name: 'Radio ZET',
    genre: 'Przeboje / Informacje',
    freq: '107.5 MHz',
    streamUrl: 'https://stream.radiozet.pl/radiozet.mp3',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL',
    isFavorite: true
  },
  {
    id: 'pl_tokfm',
    name: 'TOK FM',
    genre: 'Publicystyka / Wiadomości / Debaty',
    freq: '97.7 MHz',
    streamUrl: 'https://radiostream.pl/t001-1.mp3',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_antyradio',
    name: 'Antyradio',
    genre: 'Rock / Heavy Metal / Hard Rock',
    freq: '106.8 MHz',
    streamUrl: 'https://stream.antyradio.pl/antyradio.mp3',
    bitrate: '128 kbps',
    city: 'Warszawa / Katowice',
    country: 'PL',
    isFavorite: true
  },
  {
    id: 'pl_jedynka',
    name: 'Polskie Radio Program 1',
    genre: 'Informacje / Muzyka / Reportaż',
    freq: '92.4 MHz',
    streamUrl: 'https://streamer.polskieradio.pl/stream/1',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_trojka',
    name: 'Polskie Radio Program 3',
    genre: 'Rock / Alternatywa / Kultura',
    freq: '99.1 MHz',
    streamUrl: 'https://streamer.polskieradio.pl/stream/3',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_eska',
    name: 'Radio ESKA',
    genre: 'Hity na Czasie / Dance / Pop',
    freq: '105.6 MHz',
    streamUrl: 'https://stream.open.fm/106',
    bitrate: '128 kbps',
    city: 'Polska',
    country: 'PL'
  },
  {
    id: 'pl_vox',
    name: 'VOX FM',
    genre: 'W Rytmie Hitów / Dance / Disco',
    freq: '104.4 MHz',
    streamUrl: 'https://stream.open.fm/112',
    bitrate: '128 kbps',
    city: 'Polska',
    country: 'PL'
  },
  {
    id: 'pl_zlote',
    name: 'Radio Złote Przeboje',
    genre: 'Złote Hity 80s 90s / Pop',
    freq: '100.1 MHz',
    streamUrl: 'https://radiostream.pl/t004-1.mp3',
    bitrate: '128 kbps',
    city: 'Polska',
    country: 'PL'
  },
  {
    id: 'pl_nowyswiat',
    name: 'Radio Nowy Świat',
    genre: 'Autorska / Publicystyka / Jazz',
    freq: '93.3 MHz',
    streamUrl: 'https://stream.rcs.revma.com/ypqt40u0x1zuv',
    bitrate: '192 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_357',
    name: 'Radio 357',
    genre: 'Muzyka / Publicystyka / Kultura',
    freq: '95.5 MHz',
    streamUrl: 'https://stream.rcs.revma.com/ye5kghkgcm0uv',
    bitrate: '192 kbps',
    city: 'Warszawa',
    country: 'PL',
    isFavorite: true
  },
  {
    id: 'pl_rockradio',
    name: 'Rock Radio',
    genre: 'Klasyka Rocka / Hard Rock',
    freq: '103.7 MHz',
    streamUrl: 'https://radiostream.pl/t005-1.mp3',
    bitrate: '128 kbps',
    city: 'Warszawa / Kraków',
    country: 'PL'
  },
  // --- NIEMIECKIE I EUROPEJSKIE STACJE ---
  {
    id: 'de_1live',
    name: 'WDR 1LIVE',
    genre: 'Pop / Charts / Club Music',
    freq: '102.4 MHz',
    streamUrl: 'https://wdr-1live-live.icecastssl.wdr.de/wdr/1live/live/mp3/128/stream.mp3',
    bitrate: '128 kbps',
    city: 'Köln',
    country: 'DE'
  },
  {
    id: 'de_antenne_bayern',
    name: 'Antenne Bayern',
    genre: 'Bavaria Hits & Rock',
    freq: '101.1 MHz',
    streamUrl: 'https://stream.antenne.de/antenne',
    bitrate: '128 kbps',
    city: 'München',
    country: 'DE',
    isFavorite: true
  },
  {
    id: 'de_rockantenne',
    name: 'ROCK ANTENNE',
    genre: 'Heavy Metal & Classic Rock',
    freq: '94.5 MHz',
    streamUrl: 'https://stream.rockantenne.de/rockantenne/stream/mp3',
    bitrate: '128 kbps',
    city: 'Augsburg',
    country: 'DE'
  },
  {
    id: 'de_sunshine_live',
    name: 'Sunshine Live (Electronic)',
    genre: 'Techno / Trance / EDM / Synth',
    freq: '102.1 MHz',
    streamUrl: 'https://sunshinelive.hoerradar.de/sunshinelive-live-mp3-192',
    bitrate: '192 kbps',
    city: 'Mannheim / Berlin',
    country: 'DE',
    isFavorite: true
  }
];

export const DEFAULT_FLUIDD_TRACKS: FluiddMp3File[] = [
  {
    id: 'f1',
    filename: 'Voron_Theme_Synthwave.mp3',
    title: 'CoreXY High-Speed Rhythm',
    artist: 'Voron Sound Labs',
    duration: '3:45',
    durationSec: 225,
    sizeMb: 5.4,
    category: 'music',
    assignedEvent: 'PRINT_START'
  },
  {
    id: 'f2',
    filename: 'Klipper_Print_Complete_Fanfare.mp3',
    title: 'Print Success Grand Chime',
    artist: 'Moonraker HMI',
    duration: '0:12',
    durationSec: 12,
    sizeMb: 0.3,
    category: 'alerts',
    assignedEvent: 'PRINT_COMPLETE'
  },
  {
    id: 'f3',
    filename: 'Filament_Runout_Alarm_Buzzer.mp3',
    title: 'Optical Sensor Runout Alarm',
    artist: 'Hardware Diagnostic',
    duration: '0:08',
    durationSec: 8,
    sizeMb: 0.2,
    category: 'alerts',
    assignedEvent: 'FILAMENT_RUNOUT'
  },
  {
    id: 'f4',
    filename: 'Mechanical_Lofi_Beats.mp3',
    title: 'Stealthchop Ambient Chill',
    artist: 'TMC2209 Drivers',
    duration: '4:20',
    durationSec: 260,
    sizeMb: 6.2,
    category: 'music',
    assignedEvent: 'NONE'
  }
];

interface RadioContextType {
  // Radio State
  stations: RadioStation[];
  activeStation: RadioStation;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  isMuted: boolean;
  activeSource: 'radio' | 'mp3' | 'idle';
  
  // MP3 State
  mp3Files: FluiddMp3File[];
  activeMp3: FluiddMp3File | null;
  mp3Progress: number; // 0..100
  mp3CurrentTime: number;
  isMp3Playing: boolean;

  // Floating Player UI
  showFloatingPlayer: boolean;
  isFloatingMinimized: boolean;
  toggleFloatingPlayer: () => void;
  setShowFloatingPlayer: (show: boolean) => void;
  setIsFloatingMinimized: (min: boolean) => void;

  // Actions
  playStation: (station: RadioStation) => void;
  togglePlay: () => void;
  stopPlayback: () => void;
  nextStation: () => void;
  prevStation: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleFavorite: (stationId: string) => void;
  addCustomStation: (station: Omit<RadioStation, 'id'>) => void;
  removeCustomStation: (stationId: string) => void;

  // MP3 Actions
  playMp3Track: (track: FluiddMp3File) => void;
  toggleMp3Play: () => void;
  addLocalMp3: (file: FluiddMp3File) => void;
}

const RadioContext = createContext<RadioContextType | null>(null);

export const useRadio = () => {
  const ctx = useContext(RadioContext);
  if (!ctx) {
    throw new Error('useRadio must be used within a RadioProvider');
  }
  return ctx;
};

export const RadioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stations, setStations] = useState<RadioStation[]>(() => {
    const saved = localStorage.getItem('klipper_radio_stations');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return DEFAULT_RADIO_STATIONS;
  });

  const [activeStation, setActiveStation] = useState<RadioStation>(stations[0] || DEFAULT_RADIO_STATIONS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(() => {
    const v = localStorage.getItem('klipper_radio_vol');
    return v ? parseFloat(v) : 0.75;
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [activeSource, setActiveSource] = useState<'radio' | 'mp3' | 'idle'>('idle');

  // MP3 Player State
  const [mp3Files, setMp3Files] = useState<FluiddMp3File[]>(DEFAULT_FLUIDD_TRACKS);
  const [activeMp3, setActiveMp3] = useState<FluiddMp3File | null>(null);
  const [isMp3Playing, setIsMp3Playing] = useState<boolean>(false);
  const [mp3Progress, setMp3Progress] = useState<number>(0);
  const [mp3CurrentTime, setMp3CurrentTime] = useState<number>(0);

  // Floating Player visibility
  const [showFloatingPlayer, setShowFloatingPlayer] = useState<boolean>(true);
  const [isFloatingMinimized, setIsFloatingMinimized] = useState<boolean>(false);

  // Persistent HTML5 Audio Elements
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);
  const mp3AudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio Objects
  useEffect(() => {
    const radioAudio = new Audio();
    radioAudio.crossOrigin = 'anonymous';
    radioAudio.volume = volume;

    const mp3Audio = new Audio();
    mp3Audio.volume = volume;

    radioAudio.onplaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setActiveSource('radio');
    };

    radioAudio.onpause = () => {
      setIsPlaying(false);
    };

    radioAudio.onwaiting = () => {
      setIsLoading(true);
    };

    radioAudio.onerror = () => {
      setIsLoading(false);
      setIsPlaying(false);
    };

    mp3Audio.onplaying = () => {
      setIsMp3Playing(true);
      setActiveSource('mp3');
    };

    mp3Audio.onpause = () => {
      setIsMp3Playing(false);
    };

    mp3Audio.ontimeupdate = () => {
      if (mp3Audio.duration) {
        setMp3Progress((mp3Audio.currentTime / mp3Audio.duration) * 100);
        setMp3CurrentTime(mp3Audio.currentTime);
      }
    };

    mp3Audio.onended = () => {
      setIsMp3Playing(false);
      setMp3Progress(0);
      setMp3CurrentTime(0);
    };

    radioAudioRef.current = radioAudio;
    mp3AudioRef.current = mp3Audio;

    return () => {
      radioAudio.pause();
      radioAudio.src = '';
      mp3Audio.pause();
      mp3Audio.src = '';
    };
  }, []);

  // Update volume on both audio elements
  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    localStorage.setItem('klipper_radio_vol', clamped.toString());
    if (radioAudioRef.current) radioAudioRef.current.volume = isMuted ? 0 : clamped;
    if (mp3AudioRef.current) mp3AudioRef.current.volume = isMuted ? 0 : clamped;
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (radioAudioRef.current) radioAudioRef.current.volume = next ? 0 : volume;
      if (mp3AudioRef.current) mp3AudioRef.current.volume = next ? 0 : volume;
      return next;
    });
  }, [volume]);

  // Play a radio station
  const playStation = useCallback((station: RadioStation) => {
    soundSynth.playRelayClick(true);
    setActiveStation(station);
    setIsLoading(true);

    if (mp3AudioRef.current) {
      mp3AudioRef.current.pause();
      setIsMp3Playing(false);
    }

    if (radioAudioRef.current) {
      radioAudioRef.current.pause();
      radioAudioRef.current.src = station.streamUrl;
      radioAudioRef.current.load();
      radioAudioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
          setActiveSource('radio');
        })
        .catch((e) => {
          console.warn('Playback error or blocked by browser policy', e);
          setIsLoading(false);
          setIsPlaying(false);
        });
    }
  }, []);

  // Toggle radio play / pause
  const togglePlay = useCallback(() => {
    soundSynth.playDeepClick();
    if (isPlaying) {
      if (radioAudioRef.current) radioAudioRef.current.pause();
      setIsPlaying(false);
      setActiveSource('idle');
    } else {
      playStation(activeStation);
    }
  }, [isPlaying, activeStation, playStation]);

  const stopPlayback = useCallback(() => {
    soundSynth.playRelayClick(false);
    if (radioAudioRef.current) {
      radioAudioRef.current.pause();
      radioAudioRef.current.src = '';
    }
    if (mp3AudioRef.current) {
      mp3AudioRef.current.pause();
    }
    setIsPlaying(false);
    setIsMp3Playing(false);
    setActiveSource('idle');
  }, []);

  const nextStation = useCallback(() => {
    soundSynth.playDeepClick();
    const currIdx = stations.findIndex((s) => s.id === activeStation.id);
    const nextIdx = (currIdx + 1) % stations.length;
    playStation(stations[nextIdx]);
  }, [stations, activeStation, playStation]);

  const prevStation = useCallback(() => {
    soundSynth.playDeepClick();
    const currIdx = stations.findIndex((s) => s.id === activeStation.id);
    const prevIdx = (currIdx - 1 + stations.length) % stations.length;
    playStation(stations[prevIdx]);
  }, [stations, activeStation, playStation]);

  const toggleFavorite = useCallback((stationId: string) => {
    soundSynth.playMembraneSnap();
    setStations((prev) => {
      const updated = prev.map((s) => (s.id === stationId ? { ...s, isFavorite: !s.isFavorite } : s));
      localStorage.setItem('klipper_radio_stations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addCustomStation = useCallback((newSt: Omit<RadioStation, 'id'>) => {
    soundSynth.playRelayClick(true);
    const created: RadioStation = {
      ...newSt,
      id: `custom_${Date.now()}`,
      isCustom: true
    };
    setStations((prev) => {
      const updated = [created, ...prev];
      localStorage.setItem('klipper_radio_stations', JSON.stringify(updated));
      return updated;
    });
    playStation(created);
  }, [playStation]);

  const removeCustomStation = useCallback((stationId: string) => {
    soundSynth.playRelayClick(false);
    setStations((prev) => {
      const updated = prev.filter((s) => s.id !== stationId);
      localStorage.setItem('klipper_radio_stations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // MP3 Handlers
  const playMp3Track = useCallback((track: FluiddMp3File) => {
    soundSynth.playRelayClick(true);
    setActiveMp3(track);

    if (radioAudioRef.current) {
      radioAudioRef.current.pause();
      setIsPlaying(false);
    }

    if (mp3AudioRef.current) {
      if (track.fileUrl) {
        mp3AudioRef.current.src = track.fileUrl;
        mp3AudioRef.current.play().catch((e) => console.warn(e));
      } else {
        // Synthesize acoustic tone for demo track
        soundSynth.playStartupChime();
        setIsMp3Playing(true);
        setActiveSource('mp3');
      }
    }
  }, []);

  const toggleMp3Play = useCallback(() => {
    soundSynth.playDeepClick();
    if (isMp3Playing) {
      if (mp3AudioRef.current) mp3AudioRef.current.pause();
      setIsMp3Playing(false);
    } else if (activeMp3) {
      playMp3Track(activeMp3);
    } else if (mp3Files.length > 0) {
      playMp3Track(mp3Files[0]);
    }
  }, [isMp3Playing, activeMp3, mp3Files, playMp3Track]);

  const addLocalMp3 = useCallback((file: FluiddMp3File) => {
    setMp3Files((prev) => [file, ...prev]);
    playMp3Track(file);
  }, [playMp3Track]);

  return (
    <RadioContext.Provider
      value={{
        stations,
        activeStation,
        isPlaying,
        isLoading,
        volume,
        isMuted,
        activeSource,
        mp3Files,
        activeMp3,
        mp3Progress,
        mp3CurrentTime,
        isMp3Playing,
        showFloatingPlayer,
        isFloatingMinimized,
        toggleFloatingPlayer: () => setShowFloatingPlayer((p) => !p),
        setShowFloatingPlayer,
        setIsFloatingMinimized,
        playStation,
        togglePlay,
        stopPlayback,
        nextStation,
        prevStation,
        setVolume,
        toggleMute,
        toggleFavorite,
        addCustomStation,
        removeCustomStation,
        playMp3Track,
        toggleMp3Play,
        addLocalMp3
      }}
    >
      {children}
    </RadioContext.Provider>
  );
};
