/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Integrated Retro Radio, European Stations Browser, Live News Channel & Fluidd MP3 Audio Player
 * - Polish & German Radio Directory with full search & custom station adder
 * - Live News Channel (Kanał Informacyjny) with Breaking News Ticker & Category Filter
 * - Fluidd MP3 Folder Player with real local file upload, spectrum visualizer & Klipper Event Triggers
 */

import React, { useState, useRef, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { klipper } from '../../services/klipperMoonraker';
import { RadioStation, NewsArticle, FluiddMp3File } from '../../types';
import { useAppTheme } from '../../context/ThemeContext';
import {
  Radio,
  Volume2,
  Disc,
  Play,
  Pause,
  Search,
  Plus,
  Star,
  Trash2,
  Folder,
  FileAudio,
  Upload,
  Music,
  Globe,
  Newspaper,
  Rss,
  Shuffle,
  Repeat,
  Clock,
  ChevronRight,
  CheckCircle,
  SkipBack,
  SkipForward
} from 'lucide-react';

// ==========================================
// 1. EXTENSIVE RADIO STATIONS DIRECTORY
// ==========================================
const DEFAULT_STATIONS: RadioStation[] = [
  // --- POLSKIE STACJE (POLAND) ---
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
    id: 'pl_jedynka',
    name: 'Polskie Radio Program 1 (Jedynka)',
    genre: 'Informacje / Muzyka / Reportaż',
    freq: '92.4 MHz',
    streamUrl: 'https://streamer.polskieradio.pl/stream/1',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_trojka',
    name: 'Polskie Radio Program 3 (Trójka)',
    genre: 'Rock / Alternatywa / Kultura',
    freq: '99.1 MHz',
    streamUrl: 'https://streamer.polskieradio.pl/stream/3',
    bitrate: '128 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_pr24',
    name: 'Polskie Radio 24',
    genre: 'Informacje 24/7 / Komentarze',
    freq: '92.0 MHz',
    streamUrl: 'https://streamer.polskieradio.pl/stream/24',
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
    genre: 'Kultura / Muzyka / Reportaże',
    freq: '95.7 MHz',
    streamUrl: 'https://stream.rcs.revma.com/ye5k44u0x1zuv',
    bitrate: '192 kbps',
    city: 'Warszawa',
    country: 'PL'
  },
  {
    id: 'pl_chillizet',
    name: 'Chillizet',
    genre: 'Chillout / Lounge / Deep Jazz',
    freq: '101.5 MHz',
    streamUrl: 'https://stream.chillizet.pl/chillizet.mp3',
    bitrate: '128 kbps',
    city: 'Warszawa / Kraków',
    country: 'PL'
  },
  {
    id: 'pl_maryja',
    name: 'Radio Maryja',
    genre: 'Społeczno-Religijne / Modlitwa',
    freq: '88.3 MHz',
    streamUrl: 'https://radiomaryja.fastcast4u.com/stream',
    bitrate: '96 kbps',
    city: 'Toruń',
    country: 'PL'
  },

  // --- NIEMIECKIE STACJE (GERMANY / DEUTSCHLAND) ---
  {
    id: 'de_1live',
    name: '1LIVE (WDR)',
    genre: 'Pop / Charts / Current Hits',
    freq: '102.4 MHz',
    streamUrl: 'https://wdr-1live-live.icecastssl.wdr.de/wdr/1live/live/mp3/128/stream.mp3',
    bitrate: '128 kbps',
    city: 'Köln',
    country: 'DE',
    isFavorite: true
  },
  {
    id: 'de_dlf',
    name: 'Deutschlandfunk (DLF)',
    genre: 'Nachrichten / Politik / Kultur',
    freq: '97.7 MHz',
    streamUrl: 'https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3',
    bitrate: '128 kbps',
    city: 'Köln / Berlin',
    country: 'DE'
  },
  {
    id: 'de_wdr2',
    name: 'WDR 2',
    genre: 'Pop / Regional / Sport / News',
    freq: '99.2 MHz',
    streamUrl: 'https://wdr-wdr2-rheinland.icecastssl.wdr.de/wdr/wdr2/rheinland/mp3/128/stream.mp3',
    bitrate: '128 kbps',
    city: 'Düsseldorf / NRW',
    country: 'DE'
  },
  {
    id: 'de_swr3',
    name: 'SWR3',
    genre: 'Pop / Comedy / Verkehr',
    freq: '99.9 MHz',
    streamUrl: 'https://liveradio.swr.de/sw282p3/swr3/mp3/128/stream.mp3',
    bitrate: '128 kbps',
    city: 'Baden-Baden / Stuttgart',
    country: 'DE'
  },
  {
    id: 'de_bayern3',
    name: 'Bayern 3',
    genre: 'Hits & Aktuelle Popmusik',
    freq: '97.3 MHz',
    streamUrl: 'https://streams.br.de/bayern3_2.mp3',
    bitrate: '128 kbps',
    city: 'München',
    country: 'DE'
  },
  {
    id: 'de_ndr2',
    name: 'NDR 2',
    genre: 'Pop / Musik & Infos für den Norden',
    freq: '87.6 MHz',
    streamUrl: 'https://icecast.ndr.de/ndr/ndr2/hamburg/mp3/128/stream.mp3',
    bitrate: '128 kbps',
    city: 'Hamburg',
    country: 'DE'
  },
  {
    id: 'de_bigfm',
    name: 'bigFM Deutschland',
    genre: 'Urban Beats / Hip-Hop / R&B',
    freq: '89.5 MHz',
    streamUrl: 'https://streams.bigfm.de/bigfm-deutschland-128-mp3',
    bitrate: '128 kbps',
    city: 'Stuttgart',
    country: 'DE'
  },
  {
    id: 'de_sunshine',
    name: 'sunshine live',
    genre: 'Electronic / Techno / Trance',
    freq: '102.1 MHz',
    streamUrl: 'https://stream.sunshine-live.de/live/mp3-192/stream.mp3',
    bitrate: '192 kbps',
    city: 'Berlin / Mannheim',
    country: 'DE',
    isFavorite: true
  },
  {
    id: 'de_antenne_by',
    name: 'ANTENNE BAYERN',
    genre: 'Bayern Hits / Classic & Modern Pop',
    freq: '101.1 MHz',
    streamUrl: 'https://stream.antenne.de/antenne/stream/mp3',
    bitrate: '128 kbps',
    city: 'Ismaning / Bayern',
    country: 'DE'
  },
  {
    id: 'de_rock_antenne',
    name: 'ROCK ANTENNE',
    genre: 'Classic Rock / Hard Rock / Alternative',
    freq: '94.5 MHz',
    streamUrl: 'https://stream.rockantenne.de/rockantenne/stream/mp3',
    bitrate: '128 kbps',
    city: 'Augsburg / München',
    country: 'DE'
  },
  {
    id: 'de_bob',
    name: 'RADIO BOB!',
    genre: 'Real Rock / Metal / Alternative',
    freq: '99.4 MHz',
    streamUrl: 'https://streams.radiobob.de/bob-live/mp3-192/streams.radiobob.de/',
    bitrate: '192 kbps',
    city: 'Kassel / Hessen',
    country: 'DE'
  },
  {
    id: 'de_rtl',
    name: 'RTL Radio',
    genre: 'Deutschlands Hit-Radio',
    freq: '104.6 MHz',
    streamUrl: 'https://stream.rtlradio.de/rtl-de/mp3-128/',
    bitrate: '128 kbps',
    city: 'Berlin',
    country: 'DE'
  },
  {
    id: 'de_klassik',
    name: 'Klassik Radio',
    genre: 'Filmmusik / Klassik / Lounge',
    freq: '107.2 MHz',
    streamUrl: 'https://stream.klassikradio.de/live/mp3-128/',
    bitrate: '128 kbps',
    city: 'Augsburg',
    country: 'DE'
  },

  // --- AMBIENT / WARTSZTAT 3D (GLOBAL) ---
  {
    id: 'lofi_chill',
    name: 'Lofi Girl 3D Chill',
    genre: 'Lo-Fi / Study & Print',
    freq: '89.2 MHz',
    streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
    bitrate: '192 kbps',
    city: 'Cyber City',
    country: 'GLOBAL',
    isFavorite: true
  },
  {
    id: 'synthwave_80s',
    name: 'Neon 80s Synthwave',
    genre: 'Retrowave / Outrun / Synth',
    freq: '94.5 MHz',
    streamUrl: 'https://stream.zeno.fm/1r2k453w2m8uv',
    bitrate: '320 kbps',
    city: 'Miami Retro',
    country: 'GLOBAL'
  },
  {
    id: 'cyber_dnb',
    name: 'CoreXY Bass & DnB',
    genre: 'Drum & Bass / High-Speed 500mm/s',
    freq: '103.4 MHz',
    streamUrl: 'https://stream.zeno.fm/7x4u8f5m7gzuv',
    bitrate: '256 kbps',
    city: 'London Hangar',
    country: 'GLOBAL'
  },
  {
    id: 'ambient_space',
    name: 'Deep Space Klipper HMI',
    genre: 'Ambient / Space Drone / Focus',
    freq: '107.9 MHz',
    streamUrl: 'https://stream.zeno.fm/0r0xa792kwzuv',
    bitrate: '192 kbps',
    city: 'Orbit Station',
    country: 'GLOBAL'
  }
];

// ==========================================
// 2. LIVE NEWS ARTICLES FEED (KANAŁ INFORMACYJNY)
// ==========================================
const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'n1',
    title: 'PILNE: Klipper v0.12.2 wprowadza rewolucyjny algorytm Smooth-Pressure Advance',
    summary: 'Zespół deweloperów Klippera wdrożył zoptymalizowany filtr ciśnienia dyszy, redukując artefakty szwów warstw o 40% przy prędkościach powyżej 300 mm/s.',
    content: 'Nowe wydanie Klippera przynosi znaczące ulepszenia dla kinematek CoreXY i Delta. Zmodyfikowany kalkulator kinematyczny eliminuje mikrodrgania silników krokowych przy ostrych narożnikach. Dodatkowo usprawniono obsługę modułów CANBus EBB SB2209 oraz dynamiczną kompensację ugięcia osi Z z czujnikami Beacon3D i Cartographer.',
    category: 'klipper_3d',
    source: 'Klipper Release Notes / Voron News',
    time: 'Przed chwilą',
    isBreaking: true
  },
  {
    id: 'n2',
    title: 'Gospodarka: Rekordowy eksport polskich maszyn przemysłowych i robotyki CNC w Europie',
    summary: 'Polskie zakłady automatyki przemysłowej i precyzyjnej obróbki skrawaniem odnotowały 18% wzrost zamówień z rynków niemieckiego i skandynawskiego.',
    content: 'Według raportu Głównego Urzędu Statystycznego i branżowych izb handlowych, wysoka precyzja polskich frezarek 5-osiowych, maszyn CNC oraz zautomatyzowanych farm druku 3D zyskuje uznanie czołowych koncernów motoryzacyjnych i lotniczych. Inwestycje w automatyzację rosną najszybciej od dekady.',
    category: 'biznes',
    source: 'PAP Biznes / Rynek Przemysłowy',
    time: '12 min temu',
    isBreaking: false
  },
  {
    id: 'n3',
    title: 'Technologia 3D: Nowe stopy włókna węglowego i PEEK do druku elementów rakiet kosmicznych',
    summary: 'Europejska Agencja Kosmiczna zatwierdziła serię kompozytów polimerowych o odporności termicznej do 320°C drukowanych w komorach grzanych do 120°C.',
    content: 'Nowe materiały PA12-CF oraz PEKK-ESD z domieszkami nanorurek węglowych przeszły rygorystyczne testy w komorach próżniowych. Drukarki z zamkniętą, aktywnie dogrzewaną komorą stają się standardem w produkcji lekkich wsporników satelitarnych.',
    category: 'nauka',
    source: 'Science & Aerospace Daily',
    time: '35 min temu',
    isBreaking: false
  },
  {
    id: 'n4',
    title: 'Polska: Wielka modernizacja sieci przesyłowej i magazynów energii dla hubów przemysłowych',
    summary: 'Polskie Sieci Elektroenergetyczne ogłosiły plan budowy gigawatowych bateryjnych magazynów energii w rejonach z koncentracją parków technologicznych.',
    content: 'Projekt o wartości ponad 6 miliardów złotych ma zagwarantować bezprzerwową pracę zakładów produkcyjnych, farm serwerowych oraz precyzyjnych zakładów zautomatyzowanych. Nowe linie 400kV połączą północne farmy wiatrowe z południem kraju.',
    category: 'polska',
    source: 'Wiadomości Krajowe PAP',
    time: '1h temu',
    isBreaking: false
  },
  {
    id: 'n5',
    title: 'Świat: Przełom w kalibracji rezonansów wibracyjnych dzięki czujnikom kwantowym MEMS',
    summary: 'Nowa generacja miniaturowych akcelerometrów trójosiowych oferuje próbkowanie 32 kHz przy zerowym dryfie temperaturowym.',
    content: 'Naukowcy z Politechniki w Zurychu we współpracy z inżynierami mechatroniki zaprezentowali czujnik o rozmiarach 2x2 mm, który umożliwia jednoczesną analizę widmową drgań ramy drukarki w paśmie 1 Hz - 2500 Hz, eliminując konieczność wielokrotnych przebiegów testowych.',
    category: 'swiat',
    source: 'Global Tech Wire',
    time: '2h temu',
    isBreaking: false
  }
];

// ==========================================
// 3. FLUIDD MP3 AUDIO FOLDER REPOSITORY
// ==========================================
const INITIAL_MP3_FILES: FluiddMp3File[] = [
  {
    id: 'mp3_1',
    filename: 'Voron_Print_Complete_Fanfare.mp3',
    title: 'Radosna Fanfara Zakończenia Druku',
    artist: 'Klipper Audio Engine',
    duration: '0:14',
    durationSec: 14,
    sizeMb: 0.45,
    category: 'alerts',
    assignedEvent: 'PRINT_COMPLETE'
  },
  {
    id: 'mp3_2',
    filename: 'Klipper_Critical_Emergency_Alarm.mp3',
    title: 'Alarm Awaryjny / E-Stop M112',
    artist: 'Moonraker Sound Pack',
    duration: '0:08',
    durationSec: 8,
    sizeMb: 0.28,
    category: 'alerts',
    assignedEvent: 'EMERGENCY_STOP'
  },
  {
    id: 'mp3_3',
    filename: 'Filament_Runout_Warning_Buzzer.mp3',
    title: 'Ostrzeżenie: Czujnik Filamentu Pusty',
    artist: 'Fluidd Studio Sounds',
    duration: '0:06',
    durationSec: 6,
    sizeMb: 0.19,
    category: 'alerts',
    assignedEvent: 'FILAMENT_RUNOUT'
  },
  {
    id: 'mp3_4',
    filename: 'Bed_Mesh_Calibration_Chime.mp3',
    title: 'Sygnał Kalibracji Siatki Stołu Beacon',
    artist: 'CoreXY System FX',
    duration: '0:10',
    durationSec: 10,
    sizeMb: 0.32,
    category: 'alerts',
    assignedEvent: 'PRINT_START'
  },
  {
    id: 'mp3_5',
    filename: 'Cyberpunk_Workshop_Industrial_Mix.mp3',
    title: 'Cyberpunk Workshop Industrial Mix (Full Beat)',
    artist: 'Synthwave Operator',
    duration: '3:45',
    durationSec: 225,
    sizeMb: 8.4,
    category: 'music',
    assignedEvent: 'NONE'
  },
  {
    id: 'mp3_6',
    filename: 'Lofi_Stealthburner_Chill_Session.mp3',
    title: 'Lofi Stealthburner Chill Session 90BPM',
    artist: 'Maker Beats Studio',
    duration: '4:12',
    durationSec: 252,
    sizeMb: 9.6,
    category: 'music',
    assignedEvent: 'NONE'
  },
  {
    id: 'mp3_7',
    filename: 'ADXL345_Frequency_Resonance_Sweep.mp3',
    title: 'Akustyczny Test Rezonansu Osi (Sweep 10-150Hz)',
    artist: 'Input Shaper Calibration',
    duration: '1:30',
    durationSec: 90,
    sizeMb: 3.2,
    category: 'custom',
    assignedEvent: 'NONE'
  }
];

export const RetroAnalogRadio: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();

  // Main Navigation Modes inside Retro Center:
  // 1. radio = Radio Receiver & Station Browser
  // 2. news = Live News Channel & Breaking Ticker
  // 3. mp3_player = Fluidd MP3 Folder Player
  const [activeTab, setActiveTab] = useState<'radio' | 'news' | 'mp3_player'>('radio');

  // ==========================================
  // RADIO RECEIVER & DIRECTORY STATE
  // ==========================================
  const [stations, setStations] = useState<RadioStation[]>(() => {
    try {
      const saved = localStorage.getItem('klipper_custom_radio_stations');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_STATIONS;
  });

  const [poweredOn, setPoweredOn] = useState<boolean>(true);
  const [selectedStation, setSelectedStation] = useState<RadioStation>(stations[0]);
  const [tuningPosition, setTuningPosition] = useState<number>(25); // 0 to 100%
  const [volume, setVolume] = useState<number>(75);
  const [isRadioPlaying, setIsRadioPlaying] = useState<boolean>(false);
  const [lampWarmup, setLampWarmup] = useState<number>(1.0);

  // Radio Filters
  const [radioSearchQuery, setRadioSearchQuery] = useState<string>('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<'ALL' | 'PL' | 'DE' | 'GLOBAL' | 'FAVORITES'>('ALL');

  // Custom Station Add Modal
  const [showAddStationModal, setShowAddStationModal] = useState<boolean>(false);
  const [newStationName, setNewStationName] = useState<string>('');
  const [newStationUrl, setNewStationUrl] = useState<string>('');
  const [newStationFreq, setNewStationFreq] = useState<string>('98.5 MHz');
  const [newStationGenre, setNewStationGenre] = useState<string>('Pop / Rock');
  const [newStationCity, setNewStationCity] = useState<string>('Warszawa');
  const [newStationCountry, setNewStationCountry] = useState<'PL' | 'DE' | 'GLOBAL'>('PL');

  const radioAudioRef = useRef<HTMLAudioElement | null>(null);

  // ==========================================
  // NEWS CHANNEL STATE
  // ==========================================
  const [newsList] = useState<NewsArticle[]>(INITIAL_NEWS);
  const [newsCategory, setNewsCategory] = useState<'all' | 'polska' | 'swiat' | 'klipper_3d' | 'nauka' | 'biznes'>('all');
  const [activeArticleModal, setActiveArticleModal] = useState<NewsArticle | null>(null);
  const [newsTickerIndex, setNewsTickerIndex] = useState<number>(0);

  // ==========================================
  // FLUIDD MP3 PLAYER STATE
  // ==========================================
  const [mp3Files, setMp3Files] = useState<FluiddMp3File[]>(() => {
    try {
      const saved = localStorage.getItem('fluidd_mp3_folder_files');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_MP3_FILES;
  });

  const [currentMp3, setCurrentMp3] = useState<FluiddMp3File>(mp3Files[0]);
  const [isMp3Playing, setIsMp3Playing] = useState<boolean>(false);
  const [mp3ProgressSec, setMp3ProgressSec] = useState<number>(0);
  const [mp3Volume, setMp3Volume] = useState<number>(80);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<boolean>(false);
  const [mp3CategoryFilter, setMp3CategoryFilter] = useState<'all' | 'music' | 'alerts' | 'custom'>('all');
  const [uploadSuccessAlert, setUploadSuccessAlert] = useState<string | null>(null);

  const mp3AudioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Save custom radio stations to localStorage
  const saveStations = (newStations: RadioStation[]) => {
    setStations(newStations);
    try {
      localStorage.setItem('klipper_custom_radio_stations', JSON.stringify(newStations));
    } catch {}
  };

  // Save custom MP3 list to localStorage
  const saveMp3Files = (newFiles: FluiddMp3File[]) => {
    setMp3Files(newFiles);
    try {
      localStorage.setItem('fluidd_mp3_folder_files', JSON.stringify(newFiles));
    } catch {}
  };

  // Radio Lamp warmup effect
  useEffect(() => {
    if (poweredOn) {
      setLampWarmup(0.2);
      const timer = setTimeout(() => setLampWarmup(1.0), 300);
      return () => clearTimeout(timer);
    } else {
      setIsRadioPlaying(false);
      if (radioAudioRef.current) {
        radioAudioRef.current.pause();
      }
    }
  }, [poweredOn]);

  // Audio volume binding
  useEffect(() => {
    if (radioAudioRef.current) {
      radioAudioRef.current.volume = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    if (mp3AudioRef.current) {
      mp3AudioRef.current.volume = mp3Volume / 100;
    }
  }, [mp3Volume]);

  // Rotate Breaking News Ticker every 6 seconds
  useEffect(() => {
    const tickerTimer = setInterval(() => {
      setNewsTickerIndex((prev) => (prev + 1) % newsList.length);
    }, 6000);
    return () => clearInterval(tickerTimer);
  }, [newsList.length]);

  // MP3 Playback Progress Timer
  useEffect(() => {
    let timer: any;
    if (isMp3Playing) {
      timer = setInterval(() => {
        setMp3ProgressSec((prev) => {
          if (prev >= currentMp3.durationSec) {
            handleMp3Next();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isMp3Playing, currentMp3]);

  // Animated Audio Spectrum Visualizer for MP3 Player
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const barCount = 32;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const barWidth = (w / barCount) - 2;

      for (let i = 0; i < barCount; i++) {
        let barHeight = 4;
        if (isMp3Playing || isRadioPlaying) {
          // Dynamic procedural frequency spectrum heights
          const time = Date.now() * 0.005;
          const noise = Math.sin(i * 0.4 + time) * Math.cos(i * 0.2 - time * 0.8);
          const dynamicFactor = Math.abs(noise);
          barHeight = Math.max(4, dynamicFactor * (h - 8));
        }

        const x = i * (barWidth + 2);
        const y = h - barHeight;

        // Gradient color for visualizer bars
        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, '#06b6d4');
        grad.addColorStop(0.6, '#f59e0b');
        grad.addColorStop(1, '#ef4444');

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Peak dot
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, Math.max(0, y - 2), barWidth, 1.5);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isMp3Playing, isRadioPlaying]);

  // Radio Tuning handler
  const handleTune = (station: RadioStation) => {
    soundSynth.playRadioTuning();
    setSelectedStation(station);
    
    // Calculate approximate frequency position on 88-108 MHz scale
    const match = station.freq.match(/([0-9.]+)/);
    if (match) {
      const fNum = parseFloat(match[1]);
      const clamped = Math.max(87.5, Math.min(108.0, fNum));
      const pos = ((clamped - 87.5) / (108.0 - 87.5)) * 100;
      setTuningPosition(pos);
    }

    if (poweredOn) {
      setIsRadioPlaying(true);
      if (radioAudioRef.current) {
        radioAudioRef.current.src = station.streamUrl;
        radioAudioRef.current.play().catch(() => {
          // Stream playback fallback
        });
      }
    }
  };

  const toggleRadioPlay = () => {
    if (!poweredOn) return;
    soundSynth.playDeepClick();
    if (isRadioPlaying) {
      setIsRadioPlaying(false);
      radioAudioRef.current?.pause();
    } else {
      setIsRadioPlaying(true);
      if (radioAudioRef.current) {
        radioAudioRef.current.src = selectedStation.streamUrl;
        radioAudioRef.current.play().catch(() => {});
      }
    }
  };

  const toggleFavoriteStation = (stId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundSynth.playDeepClick();
    const updated = stations.map((s) => (s.id === stId ? { ...s, isFavorite: !s.isFavorite } : s));
    saveStations(updated);
  };

  const handleAddNewStation = () => {
    if (!newStationName.trim() || !newStationUrl.trim()) return;
    soundSynth.playRelayClick(true);

    const created: RadioStation = {
      id: `custom_${Date.now()}`,
      name: newStationName.trim(),
      streamUrl: newStationUrl.trim(),
      freq: newStationFreq.trim() || '100.0 MHz',
      genre: newStationGenre.trim() || 'Własny Strumień',
      city: newStationCity.trim() || 'Moje Miasto',
      country: newStationCountry,
      bitrate: '192 kbps',
      isCustom: true,
      isFavorite: true
    };

    const newArr = [created, ...stations];
    saveStations(newArr);
    setSelectedStation(created);
    setShowAddStationModal(false);
    setNewStationName('');
    setNewStationUrl('');
  };

  const handleDeleteStation = (stId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundSynth.playDeepClick();
    const filtered = stations.filter((s) => s.id !== stId);
    saveStations(filtered);
    if (selectedStation.id === stId && filtered.length > 0) {
      setSelectedStation(filtered[0]);
    }
  };

  // MP3 Player actions
  const handlePlayMp3 = (mp3: FluiddMp3File) => {
    soundSynth.playDeepClick();
    setCurrentMp3(mp3);
    setMp3ProgressSec(0);
    setIsMp3Playing(true);

    if (mp3AudioRef.current && mp3.fileUrl) {
      mp3AudioRef.current.src = mp3.fileUrl;
      mp3AudioRef.current.play().catch(() => {});
    }
  };

  const toggleMp3Play = () => {
    soundSynth.playDeepClick();
    if (isMp3Playing) {
      setIsMp3Playing(false);
      mp3AudioRef.current?.pause();
    } else {
      setIsMp3Playing(true);
      if (mp3AudioRef.current && currentMp3.fileUrl) {
        mp3AudioRef.current.play().catch(() => {});
      }
    }
  };

  const handleMp3Next = () => {
    soundSynth.playDeepClick();
    const currIdx = mp3Files.findIndex((f) => f.id === currentMp3.id);
    let nextIdx = (currIdx + 1) % mp3Files.length;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * mp3Files.length);
    }
    handlePlayMp3(mp3Files[nextIdx]);
  };

  const handleMp3Prev = () => {
    soundSynth.playDeepClick();
    const currIdx = mp3Files.findIndex((f) => f.id === currentMp3.id);
    const prevIdx = (currIdx - 1 + mp3Files.length) % mp3Files.length;
    handlePlayMp3(mp3Files[prevIdx]);
  };

  // Local MP3 File Upload handler (uploads to virtual Fluidd /moonraker/sounds folder)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    soundSynth.playRelayClick(true);
    const newAdded: FluiddMp3File[] = [];

    Array.from(files).forEach((file: File, idx: number) => {
      const fileUrl = URL.createObjectURL(file);
      const newFile: FluiddMp3File = {
        id: `local_${Date.now()}_${idx}`,
        filename: file.name,
        title: file.name.replace(/\.[^/.]+$/, ''),
        artist: 'Użytkownik / Fluidd Local',
        duration: '3:30',
        durationSec: 210,
        sizeMb: parseFloat((file.size / (1024 * 1024)).toFixed(2)),
        category: 'custom',
        fileUrl: fileUrl,
        isLocalUpload: true,
        assignedEvent: 'NONE'
      };
      newAdded.push(newFile);
    });

    const updated = [...newAdded, ...mp3Files];
    saveMp3Files(updated);
    setCurrentMp3(newAdded[0]);
    handlePlayMp3(newAdded[0]);

    setUploadSuccessAlert(`Pomyślnie wgrano ${newAdded.length} plik(ów) MP3 do folderu Fluidd /moonraker/sounds/!`);
    setTimeout(() => setUploadSuccessAlert(null), 4500);
  };

  // Assign MP3 to Klipper Event
  const handleAssignEvent = (mp3Id: string, eventName: 'PRINT_COMPLETE' | 'EMERGENCY_STOP' | 'FILAMENT_RUNOUT' | 'PRINT_START' | 'NONE') => {
    soundSynth.playDeepClick();
    const updated = mp3Files.map((f) => (f.id === mp3Id ? { ...f, assignedEvent: eventName } : f));
    saveMp3Files(updated);
    klipper.addLog('system', `🔔 Przypisano dźwięk "${mp3Files.find(f => f.id === mp3Id)?.title}" do zdarzenia: ${eventName}`);
  };

  // Filtered Radio stations
  const filteredStations = stations.filter((st) => {
    const matchCountry =
      selectedCountryFilter === 'ALL' ||
      (selectedCountryFilter === 'FAVORITES' && st.isFavorite) ||
      st.country === selectedCountryFilter;

    const matchQuery =
      st.name.toLowerCase().includes(radioSearchQuery.toLowerCase()) ||
      st.genre.toLowerCase().includes(radioSearchQuery.toLowerCase()) ||
      st.city.toLowerCase().includes(radioSearchQuery.toLowerCase()) ||
      st.freq.toLowerCase().includes(radioSearchQuery.toLowerCase());

    return matchCountry && matchQuery;
  });

  // Filtered News
  const filteredNews = newsList.filter((n) => newsCategory === 'all' || n.category === newsCategory);

  // Filtered MP3 Files
  const filteredMp3Files = mp3Files.filter((m) => mp3CategoryFilter === 'all' || m.category === mp3CategoryFilter);

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <div className={`w-full h-full flex flex-col p-2 sm:p-4 ${themeStyles.rootBg} font-sans select-none overflow-y-auto gap-3 transition-colors duration-300`}>
      
      {/* Hidden Real HTML5 Audio Elements */}
      <audio ref={radioAudioRef} preload="none" onPlay={() => setIsRadioPlaying(true)} onPause={() => setIsRadioPlaying(false)} />
      <audio ref={mp3AudioRef} preload="none" onPlay={() => setIsMp3Playing(true)} onPause={() => setIsMp3Playing(false)} />
      <input ref={fileInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleFileUpload} />

      {/* Top Header & Navigation Tabs */}
      <div className={`p-3 ${themeStyles.cardBg} shadow-2xl flex flex-wrap items-center justify-between gap-3 transition-colors duration-300`}>
        
        {/* Module Switcher Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveTab('radio');
            }}
            className={`px-3.5 py-2 text-xs font-black flex items-center gap-2 transition-all active:scale-95 ${
              activeTab === 'radio'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>RADIO & KATALOG PL/DE</span>
          </button>

          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveTab('news');
            }}
            className={`px-3.5 py-2 text-xs font-black flex items-center gap-2 transition-all active:scale-95 ${
              activeTab === 'news'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Rss className="w-4 h-4" />
            <span>KANAŁ INFORMACYJNY (LIVE NEWS)</span>
          </button>

          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setActiveTab('mp3_player');
            }}
            className={`px-3.5 py-2 text-xs font-black flex items-center gap-2 transition-all active:scale-95 ${
              activeTab === 'mp3_player'
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <Folder className="w-4 h-4" />
            <span>ODTWARZACZ MP3 FLUIDD</span>
          </button>

        </div>

        {/* Master Audio Visualizer Waveform Pill */}
        <div className={`flex items-center gap-3 px-3 py-1.5 rounded-xl border ${isLight ? 'bg-slate-100 border-slate-300' : 'bg-black/80 border-neutral-700'}`}>
          <div className="flex flex-col text-right">
            <span className={`text-[9px] ${themeStyles.subtleText} font-bold uppercase`}>SPECTRUM AUDIO</span>
            <span className={`text-[11px] font-black ${themeStyles.accentText}`}>
              {isRadioPlaying ? 'RADIO STREAM' : isMp3Playing ? 'FLUIDD MP3' : 'STANDBY'}
            </span>
          </div>
          <canvas ref={visualizerCanvasRef} width={90} height={24} className="rounded bg-black/80 border border-neutral-700" />
        </div>

      </div>

      {/* Global Breaking News Flash Ticker Bar */}
      <div className="p-2 bg-gradient-to-r from-red-950/90 via-[#200d08] to-black border border-red-800/60 rounded-xl flex items-center justify-between gap-3 text-xs shadow-lg">
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2 py-0.5 rounded bg-red-600 text-white font-black text-[10px] uppercase flex items-center gap-1 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-white inline-block" /> PILNE
          </span>
          <span className="text-red-400 font-bold hidden sm:inline">SERWIS WIADOMOŚCI:</span>
        </div>
        <div className="flex-1 truncate text-neutral-200 font-sans text-xs">
          <strong>{newsList[newsTickerIndex]?.title}</strong> — {newsList[newsTickerIndex]?.summary}
        </div>
        <button
          onClick={() => {
            soundSynth.playDeepClick();
            setActiveTab('news');
            setActiveArticleModal(newsList[newsTickerIndex]);
          }}
          className="px-2.5 py-1 bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-700 rounded-lg text-[10px] font-bold shrink-0 active:scale-95"
        >
          CZYTAJ WIĘCEJ
        </button>
      </div>

      {/* Upload Notification Alert */}
      {uploadSuccessAlert && (
        <div className="p-3 bg-emerald-950/90 border-2 border-emerald-500 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-xl animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{uploadSuccessAlert}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: RETRO ANALOG RADIO & COMPREHENSIVE STATION BROWSER (PL & DE)     */}
      {/* ========================================================================= */}
      {activeTab === 'radio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          
          {/* Left / Top: Master Vintage Tube Receiver Cabinet (5 Cols) */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#442813] via-[#321c0b] to-[#1c0f05] border-4 border-[#180c04] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_4px_12px_rgba(255,200,100,0.2)] p-4 sm:p-6 flex flex-col justify-between gap-4">
            
            {/* Top Receiver Plate */}
            <div className="flex items-center justify-between border-b-2 border-amber-800/60 pb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-3.5 h-3.5 rounded-full ${poweredOn ? 'bg-amber-400 shadow-[0_0_12px_#f59e0b] animate-pulse' : 'bg-neutral-700'}`} />
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-amber-400/80 font-black">
                    TELEFUNKEN & UNITRA TUBE RECEIVER
                  </div>
                  <div className="text-sm sm:text-base font-serif font-bold text-amber-200">
                    Odbiornik Superheterodynowy Hi-Fi
                  </div>
                </div>
              </div>

              {/* Power Switch */}
              <button
                onClick={() => {
                  soundSynth.playRelayClick(!poweredOn);
                  setPoweredOn(!poweredOn);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all shadow-xl active:scale-95 flex items-center gap-1.5 ${
                  poweredOn
                    ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
                    : 'bg-neutral-900 text-neutral-500 border-neutral-700'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${poweredOn ? 'bg-black' : 'bg-neutral-600'}`} />
                <span>{poweredOn ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* Luminous Analog Scale Display */}
            <div
              className="relative h-36 rounded-2xl border-4 border-amber-900/80 bg-black/95 p-3.5 flex flex-col justify-between overflow-hidden shadow-[inset_0_0_30px_rgba(0,0,0,0.9)] transition-all duration-700"
              style={{
                boxShadow: poweredOn
                  ? `inset 0 0 50px rgba(245, 158, 11, ${0.4 * lampWarmup}), 0 0 25px rgba(245, 158, 11, ${0.3 * lampWarmup})`
                  : 'none'
              }}
            >
              {poweredOn && (
                <div
                  className="absolute inset-0 bg-gradient-to-b from-amber-500/10 via-amber-600/20 to-amber-900/30 pointer-events-none transition-opacity duration-1000"
                  style={{ opacity: lampWarmup }}
                />
              )}

              {/* Scale Frequency Markings */}
              <div className="flex justify-between items-center text-[10px] text-amber-500 font-bold z-10 opacity-90 border-b border-amber-900/50 pb-1">
                <span>FM 88 ... 92 ... 96 ... 100 ... 104 ... 108 MHz</span>
                <span className="text-[9px] text-amber-400">PL • DE • AIRWAYS</span>
              </div>

              {/* Glowing Frequency Needle */}
              <div className="relative w-full h-10 flex justify-between items-center px-2 my-auto z-10">
                <div className="absolute inset-x-0 h-3 flex justify-between items-center opacity-60">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div key={i} className={`bg-amber-400 ${i % 5 === 0 ? 'w-0.5 h-5' : 'w-px h-2.5'}`} />
                  ))}
                </div>

                <div
                  className="absolute top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_12px_#f43f5e] transition-all duration-300 z-20"
                  style={{ left: `${tuningPosition}%` }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-300 -ml-0.5 -mt-0.5 shadow border border-red-600" />
                </div>
              </div>

              {/* Tuned Station Readout */}
              <div className="flex justify-between items-end text-xs z-10 pt-1 border-t border-amber-900/50">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-amber-500 text-[10px] font-bold">STACJA:</span>
                  <span className="font-bold text-amber-200 text-sm truncate">{selectedStation.name}</span>
                  <span className="text-amber-400 text-[10px]">({selectedStation.freq})</span>
                </div>
                <div className="text-[10px] text-amber-400 shrink-0 font-bold">
                  {selectedStation.country === 'PL' ? '🇵🇱 POLSKA' : selectedStation.country === 'DE' ? '🇩🇪 NIEMCY' : '🌐 GLOBAL'}
                </div>
              </div>
            </div>

            {/* Quick Brass Presets */}
            <div className="grid grid-cols-3 gap-2">
              {stations.slice(0, 6).map((st) => (
                <button
                  key={st.id}
                  onClick={() => handleTune(st)}
                  className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                    selectedStation.id === st.id && poweredOn
                      ? 'bg-gradient-to-b from-amber-500 to-amber-700 text-black border-amber-300 shadow-md font-black'
                      : 'bg-[#221308] hover:bg-[#2d1a0b] text-amber-300 border-amber-900 text-xs'
                  }`}
                >
                  <span className="text-[11px] font-bold truncate w-full text-center">{st.name}</span>
                  <span className="text-[9px] text-amber-400/80">{st.freq}</span>
                </button>
              ))}
            </div>

            {/* Volume & Main Play / Pause Controls */}
            <div className="flex items-center justify-between gap-3 p-3 bg-[#1e1107] rounded-2xl border border-amber-900/80">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(parseInt(e.target.value, 10))}
                  className="w-24 accent-amber-500 cursor-pointer"
                />
                <span className="text-[10px] text-amber-400 font-bold">{volume}%</span>
              </div>

              <button
                onClick={toggleRadioPlay}
                disabled={!poweredOn}
                className={`px-5 py-2.5 rounded-xl font-black uppercase text-xs tracking-wider border-2 flex items-center gap-2 shadow-xl active:scale-95 ${
                  isRadioPlaying
                    ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.6)] animate-pulse'
                    : 'bg-[#180e07] text-amber-400 border-amber-800 hover:border-amber-500'
                }`}
              >
                {isRadioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRadioPlaying ? 'GRA NA ŻYWO' : 'WŁĄCZ RADIO'}</span>
              </button>
            </div>

          </div>

          {/* Right: Comprehensive Radio Directory & Search (7 Cols) */}
          <div className="lg:col-span-7 bg-[#1c120a] border-2 border-amber-900/80 rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-2xl">
            
            {/* Search & Country Filter Header */}
            <div className="flex flex-col gap-2.5 border-b border-amber-900/60 pb-3">
              
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-black uppercase text-amber-200 tracking-wider">
                    PRZEGLĄDARKA STACJI RADIOWYCH (POLSKA & NIEMCY)
                  </h3>
                </div>

                <button
                  onClick={() => {
                    soundSynth.playDeepClick();
                    setShowAddStationModal(true);
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>DODAJ WŁASNĄ STACJĘ</span>
                </button>
              </div>

              {/* Country Tabs */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'ALL', label: `Wszystkie (${stations.length})` },
                  { id: 'PL', label: `🇵🇱 Polska (${stations.filter(s => s.country === 'PL').length})` },
                  { id: 'DE', label: `🇩🇪 Niemcy (${stations.filter(s => s.country === 'DE').length})` },
                  { id: 'GLOBAL', label: `🌐 Ambient & 3D (${stations.filter(s => s.country === 'GLOBAL').length})` },
                  { id: 'FAVORITES', label: `⭐ Ulubione (${stations.filter(s => s.isFavorite).length})` }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setSelectedCountryFilter(tab.id as any);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      selectedCountryFilter === tab.id
                        ? 'bg-amber-500 text-black font-black shadow'
                        : 'bg-[#2a1a0e] text-amber-300/80 hover:text-white border border-amber-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="flex items-center bg-black/70 px-3 py-2 rounded-xl border border-amber-900/60 text-xs">
                <Search className="w-4 h-4 text-amber-500 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Wyszukaj stację radiową (np. RMF, ZET, 1LIVE, Trójka, Antyradio, Rock, Berlin)..."
                  value={radioSearchQuery}
                  onChange={(e) => setRadioSearchQuery(e.target.value)}
                  className="bg-transparent text-white outline-none w-full text-xs placeholder-amber-700"
                />
                {radioSearchQuery && (
                  <button onClick={() => setRadioSearchQuery('')} className="text-amber-500 hover:text-white text-xs">
                    Wyczyść
                  </button>
                )}
              </div>
            </div>

            {/* Station List Table */}
            <div className="flex-1 overflow-y-auto max-h-[380px] flex flex-col gap-2 pr-1">
              {filteredStations.length === 0 ? (
                <div className="p-8 text-center text-amber-600 text-xs">
                  Nie znaleziono stacji spełniających kryteria wyszukiwania.
                </div>
              ) : (
                filteredStations.map((st) => (
                  <div
                    key={st.id}
                    onClick={() => handleTune(st)}
                    className={`p-3 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between gap-3 active:scale-[0.99] ${
                      selectedStation.id === st.id && poweredOn
                        ? 'bg-gradient-to-r from-amber-950/90 via-[#2e1c0d] to-black border-amber-400 shadow-xl'
                        : 'bg-[#22150b]/80 hover:bg-[#2c1b0e] border-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={(e) => toggleFavoriteStation(st.id, e)}
                        className="text-amber-500 hover:text-amber-300 p-1"
                        title="Dodaj do ulubionych"
                      >
                        <Star className={`w-4 h-4 ${st.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-neutral-600'}`} />
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-amber-100 truncate">{st.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-950 text-amber-400 border border-amber-800">
                            {st.freq}
                          </span>
                          {st.country === 'PL' && <span className="text-xs">🇵🇱</span>}
                          {st.country === 'DE' && <span className="text-xs">🇩🇪</span>}
                          {st.country === 'GLOBAL' && <span className="text-xs">🌐</span>}
                        </div>
                        <div className="text-[11px] text-amber-400/80 truncate">
                          {st.genre} • <span className="text-amber-600">{st.city}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-amber-600 font-mono hidden sm:inline">{st.bitrate}</span>
                      
                      {st.isCustom && (
                        <button
                          onClick={(e) => handleDeleteStation(st.id, e)}
                          className="p-1.5 text-red-500 hover:text-red-300 hover:bg-red-950/50 rounded"
                          title="Usuń własną stację"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTune(st);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1 shadow ${
                          selectedStation.id === st.id && isRadioPlaying
                            ? 'bg-amber-400 text-black animate-pulse'
                            : 'bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700'
                        }`}
                      >
                        {selectedStation.id === st.id && isRadioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{selectedStation.id === st.id && isRadioPlaying ? 'GRA' : 'SŁUCHAJ'}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="text-[11px] text-amber-600 flex items-center justify-between pt-2 border-t border-amber-900/40">
              <span>Łącznie w katalogu: <strong>{stations.length} stacji</strong></span>
              <span>Wszystkie stacje odtwarzane na żywo w standardzie MP3/AAC</span>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: KANAŁ INFORMACYJNY (LIVE NEWS TICKER & FEEDS)                    */}
      {/* ========================================================================= */}
      {activeTab === 'news' && (
        <div className="flex-1 flex flex-col gap-3 bg-[#191008] border-2 border-red-900/60 rounded-3xl p-4 sm:p-5 shadow-2xl">
          
          {/* News Header & Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/60 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-red-950 border border-red-700 text-red-400">
                <Newspaper className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black uppercase text-white flex items-center gap-2">
                  <span>KANAŁ INFORMACYJNY // SERWIS NA ŻYWO</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold animate-pulse">
                    LIVE 24/7
                  </span>
                </h2>
                <p className="text-[11px] text-neutral-400">
                  Aktualności z Polski, ze Świata, wiadomości o technologii 3D, Klipperze i gospodarce
                </p>
              </div>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all', label: 'Wszystkie Wiadomości' },
                { id: 'klipper_3d', label: '🚀 Druk 3D & Klipper' },
                { id: 'polska', label: '🇵🇱 Polska' },
                { id: 'swiat', label: '🌍 Świat' },
                { id: 'nauka', label: '🔬 Nauka' },
                { id: 'biznes', label: '📈 Gospodarka' }
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    soundSynth.playDeepClick();
                    setNewsCategory(c.id as any);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                    newsCategory === c.id
                      ? 'bg-red-600 text-white shadow font-black'
                      : 'bg-[#29170c] text-amber-300/80 hover:text-white border border-amber-950'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* News Feed Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {filteredNews.map((article) => (
              <div
                key={article.id}
                onClick={() => {
                  soundSynth.playDeepClick();
                  setActiveArticleModal(article);
                }}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between gap-3 hover:border-red-500/80 active:scale-[0.99] ${
                  article.isBreaking
                    ? 'bg-gradient-to-br from-red-950/80 via-[#27130a] to-black border-red-600/80 shadow-xl'
                    : 'bg-[#22140a]/90 hover:bg-[#2d1b0e] border-amber-950'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {article.isBreaking && (
                        <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase tracking-wider animate-pulse">
                          PILNE
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/60 text-amber-400 border border-amber-900">
                        {article.source}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" /> {article.time}
                    </span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-black text-white leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-neutral-300 font-sans mt-2 line-clamp-3">
                    {article.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-amber-900/40">
                  <span className="text-[10px] text-amber-500 font-bold uppercase">
                    Kategoria: {article.category.toUpperCase()}
                  </span>
                  <span className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 text-[11px]">
                    Czytaj cały artykuł <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ODTWARZACZ MP3 FLUIDD / MOONRAKER AUDIO HUB                        */}
      {/* ========================================================================= */}
      {activeTab === 'mp3_player' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          
          {/* Left: Interactive Media Deck & Visualizer (5 Cols) */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#0f1722] via-[#111928] to-[#080d16] border-2 border-cyan-900/80 rounded-3xl p-4 sm:p-6 flex flex-col justify-between gap-4 shadow-2xl">
            
            {/* Top Deck Title */}
            <div className="flex items-center justify-between border-b border-cyan-900/60 pb-3">
              <div className="flex items-center gap-2.5">
                <Disc className={`w-5 h-5 text-cyan-400 ${isMp3Playing ? 'animate-spin' : ''}`} />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                    KATALOG DŹWIĘKÓW // FLUIDD OS
                  </div>
                  <div className="text-sm font-black text-white truncate max-w-[200px]">
                    {currentMp3.title}
                  </div>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-black font-black text-xs rounded-xl shadow flex items-center gap-1.5 active:scale-95 transition"
                title="Wgraj plik MP3 z komputera"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>WGRAJ MP3</span>
              </button>
            </div>

            {/* Animated Cassette / Vinyl Player Box */}
            <div className="relative h-44 bg-black/90 rounded-2xl border-2 border-cyan-950 p-4 flex flex-col items-center justify-center overflow-hidden shadow-inner">
              <div className="w-28 h-28 rounded-full border-4 border-cyan-500/40 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.2)] relative">
                <div className={`w-20 h-20 rounded-full bg-neutral-900 border-2 border-amber-400 flex items-center justify-center ${isMp3Playing ? 'animate-spin' : ''}`}>
                  <Music className="w-8 h-8 text-cyan-300" />
                </div>
              </div>
              
              <div className="absolute bottom-2 inset-x-4 flex items-center justify-between text-[10px] font-mono text-cyan-400/80">
                <span>{currentMp3.filename}</span>
                <span>{currentMp3.sizeMb} MB</span>
              </div>
            </div>

            {/* Seek Bar & Progress */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                <span>{formatSeconds(mp3ProgressSec)}</span>
                <span>{currentMp3.duration}</span>
              </div>
              <input
                type="range"
                min="0"
                max={currentMp3.durationSec}
                value={mp3ProgressSec}
                onChange={(e) => setMp3ProgressSec(parseInt(e.target.value, 10))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Media Player Controls */}
            <div className="flex items-center justify-between gap-3 p-3 bg-black/60 rounded-2xl border border-cyan-950">
              <button
                onClick={() => setIsShuffle(!isShuffle)}
                className={`p-2 rounded-xl text-xs transition ${isShuffle ? 'text-cyan-400 bg-cyan-950 border border-cyan-800' : 'text-neutral-500'}`}
                title="Losowe odtwarzanie"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                <button onClick={handleMp3Prev} className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl active:scale-95">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleMp3Play}
                  className="p-3.5 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 text-black font-black rounded-2xl shadow-lg active:scale-95"
                >
                  {isMp3Playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                <button onClick={handleMp3Next} className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl active:scale-95">
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setIsRepeat(!isRepeat)}
                className={`p-2 rounded-xl text-xs transition ${isRepeat ? 'text-cyan-400 bg-cyan-950 border border-cyan-800' : 'text-neutral-500'}`}
                title="Powtarzanie"
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center justify-between gap-3 text-xs text-cyan-300">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>GŁOŚNOŚĆ:</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={mp3Volume}
                onChange={(e) => setMp3Volume(parseInt(e.target.value, 10))}
                className="w-32 accent-cyan-400 cursor-pointer"
              />
              <span className="font-bold">{mp3Volume}%</span>
            </div>

          </div>

          {/* Right: Fluidd / Moonraker Filesystem Explorer (7 Cols) */}
          <div className="lg:col-span-7 bg-[#0f1722] border-2 border-cyan-900/80 rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-2xl">
            
            {/* Explorer Header */}
            <div className="flex flex-col gap-2 border-b border-cyan-900/60 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Folder className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-black uppercase text-white tracking-wider">
                    EKSPLORATOR FOLDERU: /fluidd/audio/
                  </h3>
                </div>
                <span className="text-[10px] text-cyan-500 font-mono">
                  {mp3Files.length} PLIKÓW MP3 / WAV
                </span>
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'Wszystkie Dźwięki' },
                  { id: 'alerts', label: '🔔 Sygnały & Alarmy Drukarki' },
                  { id: 'music', label: '🎧 Muzyka Warsztatowa' },
                  { id: 'custom', label: '📁 Moje Wgrane Pliki' }
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      soundSynth.playDeepClick();
                      setMp3CategoryFilter(c.id as any);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition active:scale-95 ${
                      mp3CategoryFilter === c.id
                        ? 'bg-cyan-500 text-black font-black shadow'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* MP3 Files List */}
            <div className="flex-1 overflow-y-auto max-h-[380px] flex flex-col gap-2 pr-1">
              {filteredMp3Files.map((file) => (
                <div
                  key={file.id}
                  onClick={() => handlePlayMp3(file)}
                  className={`p-3 rounded-2xl border-2 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 active:scale-[0.99] ${
                    currentMp3.id === file.id && isMp3Playing
                      ? 'bg-gradient-to-r from-cyan-950/90 to-neutral-900 border-cyan-400 shadow-xl'
                      : 'bg-neutral-900/90 hover:bg-neutral-800 border-neutral-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-800 text-cyan-400">
                      <FileAudio className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-black text-white truncate">{file.title}</h4>
                      <div className="text-[10px] text-neutral-400 font-mono truncate">
                        {file.filename} • <span className="text-amber-400">{file.duration}</span> • {file.sizeMb}MB
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {/* Event Trigger Selector */}
                    <div className="flex items-center gap-1 bg-black/60 px-2 py-1 rounded-lg border border-neutral-800 text-[10px]">
                      <span className="text-neutral-500">Zdarzenie:</span>
                      <select
                        value={file.assignedEvent || 'NONE'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleAssignEvent(file.id, e.target.value as any)}
                        className="bg-transparent text-cyan-300 outline-none font-bold cursor-pointer"
                      >
                        <option value="NONE" className="bg-neutral-900 text-white">Brak</option>
                        <option value="PRINT_COMPLETE" className="bg-neutral-900 text-emerald-400">🏁 Koniec druku</option>
                        <option value="EMERGENCY_STOP" className="bg-neutral-900 text-rose-400">⚠️ Błąd / E-Stop</option>
                        <option value="FILAMENT_RUNOUT" className="bg-neutral-900 text-amber-400">🧵 Brak filamentu</option>
                        <option value="PRINT_START" className="bg-neutral-900 text-cyan-400">🚀 Start druku</option>
                      </select>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayMp3(file);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1 shadow ${
                        currentMp3.id === file.id && isMp3Playing
                          ? 'bg-cyan-400 text-black animate-pulse'
                          : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                      }`}
                    >
                      {currentMp3.id === file.id && isMp3Playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{currentMp3.id === file.id && isMp3Playing ? 'GRA' : 'ODTWÓRZ'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-neutral-400 flex items-center justify-between pt-2 border-t border-cyan-900/40">
              <span>Folder systemowy: <strong>/home/pi/printer_data/sounds/</strong></span>
              <span className="text-cyan-400">Możliwość wgrania dowolnego pliku .mp3 / .wav</span>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADD CUSTOM RADIO STATION                                         */}
      {/* ========================================================================= */}
      {showAddStationModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#22150b] border-2 border-amber-500 rounded-3xl p-5 shadow-2xl flex flex-col gap-4">
            
            <div className="flex items-center justify-between border-b border-amber-900/60 pb-3">
              <h3 className="text-sm font-black uppercase text-amber-200 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                DODAJ WŁASNĄ STACJĘ RADIOWĄ DO KATALOGU
              </h3>
              <button onClick={() => setShowAddStationModal(false)} className="text-amber-500 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-amber-400 font-bold mb-1">Nazwa Stacji:</label>
                <input
                  type="text"
                  placeholder="np. Radio Wrocław, Rock Radio, Moja Stacja..."
                  value={newStationName}
                  onChange={(e) => setNewStationName(e.target.value)}
                  className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-400 font-bold mb-1">Adres URL Strumienia (Audio Stream URL):</label>
                <input
                  type="text"
                  placeholder="np. https://stream.radiostation.com/live.mp3"
                  value={newStationUrl}
                  onChange={(e) => setNewStationUrl(e.target.value)}
                  className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-amber-400 font-bold mb-1">Częstotliwość FM:</label>
                  <input
                    type="text"
                    value={newStationFreq}
                    onChange={(e) => setNewStationFreq(e.target.value)}
                    className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-amber-400 font-bold mb-1">Kraj / Język:</label>
                  <select
                    value={newStationCountry}
                    onChange={(e) => setNewStationCountry(e.target.value as any)}
                    className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none font-bold"
                  >
                    <option value="PL">🇵🇱 Polska</option>
                    <option value="DE">🇩🇪 Niemcy / Deutschland</option>
                    <option value="GLOBAL">🌐 Global / Świat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-amber-400 font-bold mb-1">Gatunek muzyczny:</label>
                  <input
                    type="text"
                    value={newStationGenre}
                    onChange={(e) => setNewStationGenre(e.target.value)}
                    className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-amber-400 font-bold mb-1">Miasto:</label>
                  <input
                    type="text"
                    value={newStationCity}
                    onChange={(e) => setNewStationCity(e.target.value)}
                    className="w-full bg-black/70 border border-amber-900 rounded-xl p-2 text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-900/60">
              <button
                onClick={() => setShowAddStationModal(false)}
                className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-xl text-xs font-bold"
              >
                ANULUJ
              </button>
              <button
                onClick={handleAddNewStation}
                className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-black shadow active:scale-95"
              >
                ZAPISZ STACJĘ W RADIU
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: FULL NEWS ARTICLE VIEWER                                         */}
      {/* ========================================================================= */}
      {activeArticleModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#1f130b] border-2 border-red-500 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-amber-900/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded bg-red-600 text-white uppercase">
                  {activeArticleModal.source}
                </span>
                <span className="text-xs text-neutral-400 font-mono">{activeArticleModal.time}</span>
              </div>
              <button onClick={() => setActiveArticleModal(null)} className="text-amber-500 hover:text-white text-base">
                ✕
              </button>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                {activeArticleModal.title}
              </h2>
              <div className="p-3 bg-black/60 rounded-xl border border-amber-950 my-3 text-xs text-amber-200 italic">
                {activeArticleModal.summary}
              </div>
              <div className="text-xs sm:text-sm text-neutral-200 font-sans leading-relaxed space-y-3">
                <p>{activeArticleModal.content}</p>
                <p>
                  Wszystkie parametry transmisji i aktualizacje serwisowe są na bieżąco synchronizowane z konsolą Klippera i systemem powiadomień panelu operatora.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-amber-900/60">
              <span className="text-[10px] text-neutral-500 font-mono">ID: {activeArticleModal.id}</span>
              <button
                onClick={() => setActiveArticleModal(null)}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black shadow active:scale-95"
              >
                ZAMKNIJ ARTYKUŁ
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
