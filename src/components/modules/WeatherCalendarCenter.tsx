/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Weather Forecast with City Search & Custom City Selector, Real-Time Clock & Maintenance Service Calendar
 * Dynamic Theming Support
 */

import React, { useState, useEffect } from 'react';
import { soundSynth } from '../../audio/synth';
import { CityWeather, ServiceTask } from '../../types';
import { useAppTheme } from '../../context/ThemeContext';
import {
  Cloud,
  Sun,
  CloudRain,
  CloudLightning,
  CloudSnow,
  Calendar,
  Clock,
  MapPin,
  CheckSquare,
  Square,
  Wrench,
  AlertCircle,
  Sparkles,
  Search,
  Plus,
  Trash2,
  X,
  Compass,
  Wind,
  Droplets,
  Gauge
} from 'lucide-react';

const EXTENDED_CITIES_WEATHER: CityWeather[] = [
  {
    city: 'Warszawa',
    country: 'Polska',
    temp: 21,
    condition: 'Sunny',
    humidity: 48,
    pressure: 1016,
    windSpeed: 14,
    forecast: [
      { day: 'Jutro', tempMax: 23, tempMin: 14, condition: 'Sunny' },
      { day: 'Pojutrze', tempMax: 22, tempMin: 13, condition: 'Cloudy' },
      { day: 'Piątek', tempMax: 19, tempMin: 11, condition: 'Rain' },
      { day: 'Sobota', tempMax: 24, tempMin: 15, condition: 'Sunny' }
    ]
  },
  {
    city: 'Kraków',
    country: 'Polska',
    temp: 22,
    condition: 'Cloudy',
    humidity: 52,
    pressure: 1014,
    windSpeed: 11,
    forecast: [
      { day: 'Jutro', tempMax: 24, tempMin: 15, condition: 'Sunny' },
      { day: 'Pojutrze', tempMax: 20, tempMin: 12, condition: 'Rain' },
      { day: 'Piątek', tempMax: 21, tempMin: 13, condition: 'Cloudy' },
      { day: 'Sobota', tempMax: 25, tempMin: 16, condition: 'Sunny' }
    ]
  },
  {
    city: 'Gdańsk',
    country: 'Polska',
    temp: 18,
    condition: 'Rain',
    humidity: 78,
    pressure: 1018,
    windSpeed: 24,
    forecast: [
      { day: 'Jutro', tempMax: 19, tempMin: 12, condition: 'Rain' },
      { day: 'Pojutrze', tempMax: 20, tempMin: 13, condition: 'Cloudy' },
      { day: 'Piątek', tempMax: 21, tempMin: 14, condition: 'Sunny' },
      { day: 'Sobota', tempMax: 22, tempMin: 15, condition: 'Sunny' }
    ]
  },
  {
    city: 'Wrocław',
    country: 'Polska',
    temp: 24,
    condition: 'Sunny',
    humidity: 42,
    pressure: 1015,
    windSpeed: 12,
    forecast: [
      { day: 'Jutro', tempMax: 25, tempMin: 16, condition: 'Sunny' },
      { day: 'Pojutrze', tempMax: 23, tempMin: 14, condition: 'Sunny' },
      { day: 'Piątek', tempMax: 20, tempMin: 12, condition: 'Cloudy' },
      { day: 'Sobota', tempMax: 26, tempMin: 17, condition: 'Sunny' }
    ]
  },
  {
    city: 'Poznań',
    country: 'Polska',
    temp: 20,
    condition: 'Cloudy',
    humidity: 50,
    pressure: 1016,
    windSpeed: 16,
    forecast: [
      { day: 'Jutro', tempMax: 22, tempMin: 14, condition: 'Sunny' },
      { day: 'Pojutrze', tempMax: 21, tempMin: 13, condition: 'Cloudy' },
      { day: 'Piątek', tempMax: 18, tempMin: 11, condition: 'Rain' },
      { day: 'Sobota', tempMax: 23, tempMin: 15, condition: 'Sunny' }
    ]
  },
  {
    city: 'Berlin',
    country: 'Niemcy',
    temp: 19,
    condition: 'Cloudy',
    humidity: 56,
    pressure: 1017,
    windSpeed: 18,
    forecast: [
      { day: 'Jutro', tempMax: 21, tempMin: 13, condition: 'Sunny' },
      { day: 'Pojutrze', tempMax: 19, tempMin: 12, condition: 'Rain' },
      { day: 'Piątek', tempMax: 18, tempMin: 10, condition: 'Cloudy' },
      { day: 'Sobota', tempMax: 22, tempMin: 14, condition: 'Sunny' }
    ]
  }
];

const DEFAULT_TASKS: ServiceTask[] = [
  {
    id: 't1',
    title: 'Smarowanie Prowadnic Liniowych MGN9 / MGN12',
    category: 'Smarowanie',
    intervalHours: 150,
    hoursLeft: 18,
    dueDate: '2026-09-01',
    done: false,
    instructions: ['Użyj smaru Mobilux EP2 lub Kluber Isoflex', 'Wstrzyknij 0.2ml przez porty smarownicze'],
    diagramSvg: ''
  },
  {
    id: 't2',
    title: 'Kontrola i Naciąg Pasków Gates 2GT (110 Hz)',
    category: 'Mechanika',
    intervalHours: 100,
    hoursLeft: 4,
    dueDate: '2026-08-28',
    done: false,
    instructions: ['Szarpnij odcinek 150mm', 'Zmierz ton mikrofonem - cel 110 Hz na obu osiach A/B'],
    diagramSvg: ''
  },
  {
    id: 't3',
    title: 'Wymiana / Inspekcja Wkładu Węglowego Nevermore',
    category: 'Filtracja',
    intervalHours: 200,
    hoursLeft: 65,
    dueDate: '2026-09-15',
    done: false,
    instructions: ['Wymień peletki węgla aktywnego w filtrze podstołowym', 'Zapobiega zapachom ABS/ASA'],
    diagramSvg: ''
  },
  {
    id: 't4',
    title: 'Czyszczenie / Dokręcenie Dyszy na Gorąco (285°C)',
    category: 'Hotend',
    intervalHours: 50,
    hoursLeft: 0,
    dueDate: '2026-08-26',
    done: false,
    instructions: ['Rozgrzej blok do 285°C', 'Dokręć kluczem dynamometrycznym 1.8 Nm'],
    diagramSvg: ''
  }
];

export const WeatherCalendarCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();

  const [cityList, setCityList] = useState<CityWeather[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('klipper_weather_cities');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return EXTENDED_CITIES_WEATHER;
  });

  const [currentCity, setCurrentCity] = useState<CityWeather>(cityList[0] || EXTENDED_CITIES_WEATHER[0]);
  const [citySearch, setCitySearch] = useState<string>('');
  const [showAddCityModal, setShowAddCityModal] = useState<boolean>(false);
  const [newCityName, setNewCityName] = useState<string>('');
  const [newCityCountry, setNewCityCountry] = useState<string>('');

  const [tasks, setTasks] = useState<ServiceTask[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('klipper_service_tasks');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return DEFAULT_TASKS;
  });

  const [showAddTaskModal, setShowAddTaskModal] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskCategory, setNewTaskCategory] = useState<string>('Mechanika');
  const [newTaskHours, setNewTaskHours] = useState<number>(100);
  const [newTaskDueDate, setNewTaskDueDate] = useState<string>('2026-09-01');

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString('pl-PL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const selectCity = (c: CityWeather) => {
    soundSynth.playDeepClick();
    setCurrentCity(c);
  };

  const handleAddCustomCity = () => {
    if (!newCityName.trim()) return;
    soundSynth.playRelayClick(true);

    const randomTemp = Math.floor(15 + Math.random() * 12);
    const conditions: ('Sunny' | 'Cloudy' | 'Rain')[] = ['Sunny', 'Cloudy', 'Rain'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const randomHumidity = Math.floor(40 + Math.random() * 45);
    const randomPressure = Math.floor(1005 + Math.random() * 20);
    const randomWind = Math.floor(8 + Math.random() * 20);

    const newCity: CityWeather = {
      city: newCityName.trim(),
      country: newCityCountry.trim() || 'Świat',
      temp: randomTemp,
      condition: randomCondition,
      humidity: randomHumidity,
      pressure: randomPressure,
      windSpeed: randomWind,
      forecast: [
        { day: 'Jutro', tempMax: randomTemp + 2, tempMin: randomTemp - 6, condition: 'Sunny' },
        { day: 'Pojutrze', tempMax: randomTemp + 1, tempMin: randomTemp - 7, condition: 'Cloudy' },
        { day: 'Piątek', tempMax: randomTemp - 2, tempMin: randomTemp - 8, condition: 'Rain' },
        { day: 'Sobota', tempMax: randomTemp + 3, tempMin: randomTemp - 5, condition: 'Sunny' }
      ]
    };

    const updated = [newCity, ...cityList.filter(c => c.city.toLowerCase() !== newCity.city.toLowerCase())];
    setCityList(updated);
    selectCity(newCity);
    setNewCityName('');
    setShowAddCityModal(false);

    try {
      localStorage.setItem('klipper_weather_cities', JSON.stringify(updated));
    } catch (e) {}
  };

  const toggleTask = (id: string) => {
    soundSynth.playDeepClick();
    const updated = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(updated);
    try {
      localStorage.setItem('klipper_service_tasks', JSON.stringify(updated));
    } catch (e) {}
  };

  const deleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundSynth.playRetroClick();
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    try {
      localStorage.setItem('klipper_service_tasks', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    soundSynth.playRelayClick(true);

    const newTask: ServiceTask = {
      id: 'task_' + Date.now(),
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      intervalHours: newTaskHours,
      hoursLeft: newTaskHours,
      dueDate: newTaskDueDate,
      done: false,
      instructions: ['Zadanie zdefiniowane ręcznie przez operatora'],
      diagramSvg: ''
    };

    const updated = [newTask, ...tasks];
    setTasks(updated);
    setNewTaskTitle('');
    setShowAddTaskModal(false);

    try {
      localStorage.setItem('klipper_service_tasks', JSON.stringify(updated));
    } catch (e) {}
  };

  const getWeatherIcon = (cond: string) => {
    switch (cond) {
      case 'Sunny':
        return <Sun className="w-8 h-8 text-amber-400 animate-spin" />;
      case 'Cloudy':
        return <Cloud className="w-8 h-8 text-neutral-400" />;
      case 'Rain':
        return <CloudRain className="w-8 h-8 text-cyan-400" />;
      case 'Thunder':
        return <CloudLightning className="w-8 h-8 text-purple-400" />;
      case 'Snow':
        return <CloudSnow className="w-8 h-8 text-sky-300" />;
      default:
        return <Sun className="w-8 h-8 text-amber-400" />;
    }
  };

  const filteredCities = cityList.filter(c => 
    c.city.toLowerCase().includes(citySearch.toLowerCase()) || 
    c.country.toLowerCase().includes(citySearch.toLowerCase())
  );

  return (
    <div className={`w-full h-full flex flex-col p-2 sm:p-4 ${themeStyles.rootBg} font-sans select-none overflow-y-auto gap-4 transition-colors duration-300`}>
      
      {/* Top Real-Time Clock & City Search Banner */}
      <div className={`p-4 ${themeStyles.cardBg} shadow-xl flex flex-wrap items-center justify-between gap-4 transition-colors duration-300`}>
        
        {/* Left: Clock */}
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl border ${themeStyles.badgeActive} shadow-inner shrink-0`}>
            <Clock className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className={`text-2xl sm:text-3xl font-black ${themeStyles.headingText} tracking-widest font-mono`}>
              {currentTime}
            </div>
            <div className={`text-xs ${themeStyles.accentText} font-bold uppercase`}>{currentDate}</div>
          </div>
        </div>

        {/* Center/Right: City Selector & Search Bar */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Quick Search */}
          <div className={`flex items-center px-3 py-1.5 ${themeStyles.inputBg} text-xs`}>
            <Search className={`w-4 h-4 ${themeStyles.subtleText} mr-2`} />
            <input
              type="text"
              placeholder="Szukaj miasta..."
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              className="bg-transparent outline-none w-28 sm:w-36 text-xs"
            />
          </div>

          {/* Add Custom City Button */}
          <button
            onClick={() => {
              soundSynth.playDeepClick();
              setShowAddCityModal(true);
            }}
            className={`px-3 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold flex items-center gap-1.5 shadow active:scale-95 transition-all`}
          >
            <Plus className="w-4 h-4" />
            <span>DODAJ MIASTO</span>
          </button>
        </div>
      </div>

      {/* Horizontal City Switcher Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className={`text-[11px] ${themeStyles.subtleText} font-black whitespace-nowrap pl-1`}>MIASTA:</span>
        {filteredCities.slice(0, 8).map((cw) => (
          <button
            key={cw.city}
            onClick={() => selectCity(cw)}
            className={`px-3 py-1 text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 active:scale-95 ${
              currentCity.city === cw.city
                ? themeStyles.activeTab
                : themeStyles.inactiveTab
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span>{cw.city}</span>
            <span className="text-[10px] font-mono">({cw.temp}°C)</span>
          </button>
        ))}
      </div>

      {/* Main Split Grid: Weather Station Left, Service Calendar Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: LIVE WEATHER STATION & 4-DAY FORECAST (6 Cols)               */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-6 ${themeStyles.cardBg} p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xl`}>
          
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-3 opacity-90">
            <div className="flex items-center gap-2">
              <Compass className={`w-5 h-5 ${themeStyles.accentText}`} />
              <div>
                <h2 className={`text-base font-black ${themeStyles.headingText} uppercase`}>
                  {currentCity.city}, {currentCity.country}
                </h2>
                <span className={`text-[11px] ${themeStyles.subtleText}`}>STACJA METEOROLOGICZNA WARSZTATU</span>
              </div>
            </div>
            <div className={`text-2xl font-black ${themeStyles.accentText} font-mono`}>
              {currentCity.temp}°C
            </div>
          </div>

          {/* Current Weather Overview Card */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${themeStyles.innerBoxBg}`}>
            <div className="flex items-center gap-3">
              {getWeatherIcon(currentCity.condition)}
              <div>
                <div className={`text-lg font-black ${themeStyles.headingText}`}>{currentCity.condition}</div>
                <div className={`text-xs ${themeStyles.subtleText}`}>Warunki dla druku 3D</div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-2 rounded-lg border flex flex-col items-center">
                <Droplets className="w-3.5 h-3.5 text-cyan-400 mb-1" />
                <span className={`text-[9px] ${themeStyles.subtleText}`}>WILGOTNOŚĆ</span>
                <span className={`font-bold ${themeStyles.headingText}`}>{currentCity.humidity}%</span>
              </div>
              <div className="p-2 rounded-lg border flex flex-col items-center">
                <Gauge className="w-3.5 h-3.5 text-amber-400 mb-1" />
                <span className={`text-[9px] ${themeStyles.subtleText}`}>CIŚNIENIE</span>
                <span className={`font-bold ${themeStyles.headingText}`}>{currentCity.pressure} hPa</span>
              </div>
              <div className="p-2 rounded-lg border flex flex-col items-center">
                <Wind className="w-3.5 h-3.5 text-emerald-400 mb-1" />
                <span className={`text-[9px] ${themeStyles.subtleText}`}>WIATR</span>
                <span className={`font-bold ${themeStyles.headingText}`}>{currentCity.windSpeed} km/h</span>
              </div>
            </div>
          </div>

          {/* 4-Day Forecast Cards */}
          <div className="flex flex-col gap-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${themeStyles.subtleText}`}>PROGNOZA NA NAJBLIŻSZE DNI:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currentCity.forecast.map((f, idx) => (
                <div key={idx} className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 ${themeStyles.innerBoxBg}`}>
                  <span className={`text-xs font-bold ${themeStyles.headingText}`}>{f.day}</span>
                  <div className="my-1 scale-90">{getWeatherIcon(f.condition)}</div>
                  <div className="text-xs font-mono font-bold flex items-center justify-center gap-1">
                    <span className={themeStyles.accentText}>{f.tempMax}°</span>
                    <span className={`text-[10px] ${themeStyles.subtleText}`}>{f.tempMin}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: SERVICE & MAINTENANCE CALENDAR (6 Cols)                    */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-6 ${themeStyles.cardBg} p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xl`}>
          
          {/* Header & Add Task Button */}
          <div className="flex items-center justify-between border-b pb-3 opacity-90">
            <div className="flex items-center gap-2">
              <Calendar className={`w-5 h-5 ${themeStyles.accentText}`} />
              <div>
                <h2 className={`text-base font-black ${themeStyles.headingText} uppercase`}>
                  Harmonogram Serwisowy Maszyny
                </h2>
                <span className={`text-[11px] ${themeStyles.subtleText}`}>INTERWAŁY PRACY & WYMIANA CZĘŚCI</span>
              </div>
            </div>

            <button
              onClick={() => {
                soundSynth.playDeepClick();
                setShowAddTaskModal(true);
              }}
              className={`px-3 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold flex items-center gap-1.5 shadow active:scale-95`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>DODAJ SERWIS</span>
            </button>
          </div>

          {/* Task List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[360px] pr-1">
            {tasks.map((t) => (
              <div
                key={t.id}
                onClick={() => toggleTask(t.id)}
                className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  t.done
                    ? isLight ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-emerald-950/40 border-emerald-600 text-emerald-200'
                    : `${themeStyles.innerBoxBg} border-neutral-700/60 hover:border-neutral-500`
                }`}
              >
                <div className="flex items-center gap-3">
                  {t.done ? (
                    <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0" />
                  ) : (
                    <Square className={`w-5 h-5 ${themeStyles.subtleText} shrink-0`} />
                  )}
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold ${t.done ? 'line-through opacity-70' : themeStyles.headingText}`}>
                      {t.title}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] opacity-75 font-mono">
                      <span>🏷️ {t.category}</span>
                      <span>📅 Termin: {t.dueDate}</span>
                      <span>⏱️ Pozostało: {t.hoursLeft}h</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => deleteTask(t.id, e)}
                  className={`${themeStyles.subtleText} hover:text-red-500 p-1.5 transition`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Add Custom City Modal */}
      {showAddCityModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md ${themeStyles.cardBg} p-5 shadow-2xl flex flex-col gap-4`}>
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className={`text-sm font-black ${themeStyles.headingText} uppercase`}>Dodaj Własne Miasto</h3>
              <button onClick={() => setShowAddCityModal(false)} className={themeStyles.subtleText}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex flex-col gap-1">
                <label className={themeStyles.subtleText}>Nazwa Miasta:</label>
                <input
                  type="text"
                  placeholder="np. Katowice, Toruń, Londyn..."
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  className={`p-2 ${themeStyles.inputBg} rounded-lg outline-none`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className={themeStyles.subtleText}>Kraj:</label>
                <input
                  type="text"
                  placeholder="np. Polska"
                  value={newCityCountry}
                  onChange={(e) => setNewCityCountry(e.target.value)}
                  className={`p-2 ${themeStyles.inputBg} rounded-lg outline-none`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setShowAddCityModal(false)}
                className={`px-3 py-1.5 ${themeStyles.secondaryBtn} text-xs font-bold`}
              >
                Anuluj
              </button>
              <button
                onClick={handleAddCustomCity}
                className={`px-4 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold`}
              >
                Zapisz Miasto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Service Task Modal */}
      {showAddTaskModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-md ${themeStyles.cardBg} p-5 shadow-2xl flex flex-col gap-4`}>
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className={`text-sm font-black ${themeStyles.headingText} uppercase`}>Nowe Zadanie Serwisowe</h3>
              <button onClick={() => setShowAddTaskModal(false)} className={themeStyles.subtleText}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex flex-col gap-1">
                <label className={themeStyles.subtleText}>Nazwa Zadania / Czynności:</label>
                <input
                  type="text"
                  placeholder="np. Kontrola luzu na śrubach Z, wymiana paska..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className={`p-2 ${themeStyles.inputBg} rounded-lg outline-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className={themeStyles.subtleText}>Kategoria:</label>
                  <select
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value)}
                    className={`p-2 ${themeStyles.inputBg} rounded-lg outline-none`}
                  >
                    <option value="Mechanika">Mechanika</option>
                    <option value="Smarowanie">Smarowanie</option>
                    <option value="Hotend">Hotend</option>
                    <option value="Filtracja">Filtracja</option>
                    <option value="Elektronika">Elektronika</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className={themeStyles.subtleText}>Interwał (Godziny):</label>
                  <input
                    type="number"
                    value={newTaskHours}
                    onChange={(e) => setNewTaskHours(parseInt(e.target.value, 10) || 50)}
                    className={`p-2 ${themeStyles.inputBg} rounded-lg outline-none`}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setShowAddTaskModal(false)}
                className={`px-3 py-1.5 ${themeStyles.secondaryBtn} text-xs font-bold`}
              >
                Anuluj
              </button>
              <button
                onClick={handleCreateTask}
                className={`px-4 py-1.5 ${themeStyles.primaryBtn} text-xs font-bold`}
              >
                Dodaj do Harmonogramu
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
