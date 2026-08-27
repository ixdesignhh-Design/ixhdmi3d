/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MaintenanceGuide, DailyPrintingTip } from '../types/helpTypes';

export const MAINTENANCE_GUIDES_DB: MaintenanceGuide[] = [
  {
    id: 'belts_tension_corexy',
    title: 'Naciąg Pasków Gates 2GT (CoreXY / Voron / Bambu / RatRig)',
    category: 'belts',
    frequency: 'Co 150-200 godzin lub przy spadku dokładności IS',
    difficulty: 'Średni (15 min)',
    summary: 'Prawidłowe i symetryczne napięcie pasków A/B (110 Hz na odcinku 150mm) to fundament precyzyjnych okręgów i braku echa (ghostingu).',
    toolsRequired: ['Aplikacja mikrofonowa / Tuner gitarowy (lub akcelerometr ADXL)', 'Klucz imbusowy 3.0mm / 2.5mm', 'Suwmiarka'],
    specs: {
      idealTensionHz: '110 Hz - 115 Hz (przy wózku odsuniętym na 150 mm)',
      gateFrequency: 'Pasmo 105 - 120 Hz dla paska 6mm/9mm Gates LL-2GT',
      torqueNm: 'Śruby naciągaczy M3 dokręcane z wyczuciem ok. 1.2 Nm'
    },
    steps: [
      [
        {
          step: 1,
          title: 'Pozycjonowanie karetki i odłączenie silników',
          description: 'Wyłącz silniki krokowe komendą M84. Przesuń wózek ekstrudera na środek osi X i dokładnie 150mm od przednich rolek idlerów osi Y.',
          warning: 'Zawsze wyłącz zasilanie silników (M84), aby nie generować prądu wstecznego na sterownikach TMC podczas ręcznego przesuwania.'
        },
        {
          step: 2,
          title: 'Pomiar częstotliwości akustycznej paska',
          description: 'Uruchom aplikację analizatora widma audio na telefonie (np. Spectroid, GuitarTuna). Szarpnij wolny odcinek paska jak strunę gitary 3-4 cm od mikrofonu telefonu.',
          proTip: 'Dla paska Gates 2GT o szerokości 6mm i długości wolnej 150mm optymalny ton to 110 Hz (dźwięk A2/A#2).'
        },
        {
          step: 3,
          title: 'Wyrównanie i symetria pasków A i B',
          description: 'Powtórz pomiar dla paska B. Różnica między paskiem A i B nie powinna przekraczać 2-3 Hz. Zbyt duża dysproporcja powoduje deformację kątów 90 stopni i owalizację otworów.',
          proTip: 'Jeśli lewy pasek ma 118 Hz, a prawy 95 Hz, poluzuj lewy i dociągnij prawy, aż oba wskażą 110 Hz.'
        },
        {
          step: 4,
          title: 'Weryfikacja w Klipperze (Input Shaper)',
          description: 'Uruchom polecenie SHAPER_CALIBRATE AXIS=X oraz SHAPER_CALIBRATE AXIS=Y. Wykresy PSD powinny pokazywać zbliżone, ostre piki rezonansowe bez podwójnych rozszczepień.'
        }
      ]
    ][0],
    onlineDocsUrl: 'https://docs.vorondesign.com/tuning/secondary_printer_tuning.html#belt-tension',
    sourceDoc: 'Voron Official Documentation & Gates TPU Belt Spec v3.2'
  },
  {
    id: 'linear_rails_greasing',
    title: 'Smarowanie Prowadnic Liniowych MGN9 / MGN12 / Hiwin',
    category: 'lubrication',
    frequency: 'Co 300 godzin druku lub raz na 2-3 miesiące',
    difficulty: 'Średni (15 min)',
    summary: 'Odpowiednie smarowanie wózków kulkowych zapobiega zatarciu kulek, korozji bieżni i gwarantuje ultra-cichy przesuw do 500 mm/s.',
    toolsRequired: ['Smar Mobilux EP2 / Mobil SHC 220 lub smar PTFE bezkwasowy', 'Strzykawka z igłą dozującą lub końcówka igłowa', 'Ręcznik bezpyłowy', 'Alkohol izopropylowy (IPA 99%)'],
    specs: {
      lubricantType: 'Smar litowy Mobilux EP2 / Super Lube Synthetic Grease with PTFE',
      torqueNm: 'Śruby mocujące wózek M3: 1.0 Nm'
    },
    steps: [
      {
        step: 1,
        title: 'Oczyszczenie szyny z pyłu i resztek plastiku',
        description: 'Przetrzyj powierzchnię szyny stalowej ręcznikiem bezpyłowym nasączonym alkoholem IPA 99.9%. Usuń wszelkie włókna filamentu i stary czarny osad.',
        warning: 'Nigdy nie używaj agresywnych rozpuszczalników nitro lub benzyny, które mogą rozpuścić gumowo-plastikowe zgarniacze wózka (end-caps).'
      },
      {
        step: 2,
        title: 'Aplikacja smaru do portu smarowniczego',
        description: 'Wstrzyknij około 0.2-0.3 ml smaru bezpośrednio przez boczny otwór smarowniczy wózka liniowego (lub nałóż cienką warstwę w rowek bieżni szyny po obu stronach).',
        proTip: 'Lepszy jest smar litowy EP2 niż płynny olej, ponieważ nie spływa pod wpływem grawitacji na stół grzejny.'
      },
      {
        step: 3,
        title: 'Rozprowadzenie i ruch kontrolny',
        description: 'Przesuń ręcznie oś 10-15 razy w pełnym zakresie ruchu, aby kulki łożyskowe równomiernie rozprowadziły film smarny wewnątrz obiegów.',
        proTip: 'Nadmiar smaru wytłoczony przez zgarniacze zbierz suchym ręcznikiem bezpyłowym.'
      }
    ],
    onlineDocsUrl: 'https://www.hiwin.us/support/maintenance-lubrication/',
    sourceDoc: 'HIWIN Linear Motion Technical Manual & Klipper Hardware Guild'
  },
  {
    id: 'hotend_nozzle_cold_pull',
    title: 'Procedura Cold Pull & Wymiana Dyszy na Gorąco',
    category: 'hotend',
    frequency: 'Przy zmianie filamentu z kompozytów na czyste PLA lub przy zatkaniu',
    difficulty: 'Łatwy (5 min)',
    summary: 'Usuwanie nagarów, zanieczyszczeń i drobin metalu z wnętrza gardzieli oraz prawidłowe dokręcanie dyszy na gorąco (Hot Tightening) bez wycieków.',
    toolsRequired: ['Kawałek filamentu Nylon / Cleaning Filament (lub białe PLA)', 'Klucz do dysz (np. 6mm / 7mm lub nasadka)', 'Klucz płaski do bloku grzejnego'],
    specs: {
      tempRecommendation: 'Dokręcanie dyszy w temperaturze 275°C - 285°C',
      torqueNm: 'Moment dokręcania dyszy: 1.8 Nm - 2.2 Nm (nie przekraczać 2.5 Nm)'
    },
    steps: [
      {
        step: 1,
        title: 'Nagrzanie do 240°C i załadowanie Nylonu',
        description: 'Rozgrzej hotend do 240°C (dla nylonu) lub 220°C (dla PLA). Wepchnij ręcznie 5-10 cm drutu, aż zacznie wypływać dołem dyszy.'
      },
      {
        step: 2,
        title: 'Schłodzenie do 90°C (stan półstały plastiku)',
        description: 'Wyłącz grzałkę ekstrudera i włącz wentylator chłodzenia radiatora. Pozwól temperaturze spaść do 90°C (dla PLA) lub 130°C (dla Nylonu).'
      },
      {
        step: 3,
        title: 'Szybkie, pewne wyciągnięcie (Cold Pull)',
        description: 'Zwolnij dźwignię ekstrudera i jednym zdecydowanym ruchem pociągnij drut do góry. Na końcówce filamentu powinien odwzorować się idealny negatyw stożka wewnętrznego dyszy wraz z uwięzionymi czarnymi drobinami.',
        proTip: 'Jeśli końcówka jest czysta, hotend jest w 100% drożny. Jeśli są zanieczyszczenia, powtórz proces 2-3 razy.'
      },
      {
        step: 4,
        title: 'Wymiana dyszy – Hot Tightening (Kluczowa zasada)',
        description: 'Zawsze dokręcaj dyszę w temperaturze roboczej 275°C - 285°C, trzymając blok grzejny kluczem płaskim. Nigdy nie dokręcaj na zimno – rozszerzalność cieplna miedzi i aluminium spowoduje wyciek filamentu ponad blokiem!',
        warning: 'Uważaj na przewody termistora i grzałki ceramicznej – ich zwarcie może uszkodzić wejście mikrokontrolera płyty głównej.'
      }
    ],
    onlineDocsUrl: 'https://e3d-online.zendesk.com/hc/en-us/articles/360016024958-Nozzle-Changing-Guide',
    sourceDoc: 'E3D Official Engineering Guide / Phaetus Dragon Manual'
  },
  {
    id: 'z_lead_screws_and_backlash',
    title: 'Serwis Śrub Pociągowych Osi Z (T8x8 / T8x4 / POM Nut)',
    category: 'motion',
    frequency: 'Co 250 godzin druku',
    difficulty: 'Łatwy (5 min)',
    summary: 'Czyszczenie i smarowanie śrub trapezowych osi Z oraz regulacja nakrętek antyluzowych (Anti-Backlash POM).',
    toolsRequired: ['Suchy smar PTFE w sprayu lub olej wazelinowy / maszynowy', 'Pędzelek z twardym włosiem', 'Klucz imbusowy 2.0mm'],
    specs: {
      lubricantType: 'Suchy PTFE (Teflon) lub lekki olej syntetyczny ISO VG 68',
      torqueNm: 'Sprzęgła elastyczne osi Z M3: 1.1 Nm'
    },
    steps: [
      {
        step: 1,
        title: 'Usunięcie brudnego osadu ze zwojów gwintu',
        description: 'Opuść stół na sam dół. Przy użyciu pędzelka z twardym włosiem i IPA usuń czarny pył zebrany w rowkach gwintu trapezowego na całej długości śruby.'
      },
      {
        step: 2,
        title: 'Aplikacja suchego smaru PTFE',
        description: 'Zaaplikuj suchy smar teflonowy PTFE. Suchy smar nie przyciąga kurzu ani drobin unoszących się w powietrzu, co zapobiega powstawaniu zgrzytów i zacinaniu.',
        proTip: 'Unikaj gęstych smarów samochodowych na osi Z – gęsty smar zbiera kłaczki kurzu i tworzy ścierną pastę.'
      },
      {
        step: 3,
        title: 'Sprawdzenie luzu nakrętki POM i sprzęgieł',
        description: 'Sprawdź, czy nakrętka POM nie ma luzu pionowego oraz czy sprzęgło elastyczne silnika krokowego jest stabilnie zaciśnięte na osi 5mm i 8mm.'
      }
    ],
    onlineDocsUrl: 'https://klipper3d.org/Bed_Level.html',
    sourceDoc: 'Klipper Motion Mechanics Guide'
  },
  {
    id: 'electronics_fans_canbus',
    title: 'Kontrola Elektroniki, Wentylatorów 5015 i Połączeń CANBus',
    category: 'electronics',
    frequency: 'Co 500 godzin druku',
    difficulty: 'Średni (15 min)',
    summary: 'Diagnostyka łożysk wentylatorów chłodzenia wydruku, czyszczenie filtrów HEPA/Nevermore oraz weryfikacja rezystorów terminujących 120 Ohm na magistrali CAN.',
    toolsRequired: ['Sprężone powietrze', 'Multimetr cyfrowy', 'Pęseta ESD'],
    specs: {
      gateFrequency: 'CANBus Speed: 1,000,000 baud (1 Mbps)',
      idealTensionHz: 'Rezystancja magistrali: 60 Ohm (dwa rezystory 120R równolegle)'
    },
    steps: [
      {
        step: 1,
        title: 'Przedmuchanie wentylatorów chłodzenia',
        description: 'Zablokuj łopatki wentylatora wykałaczką i przedmuchaj sprężonym powietrzem. Zablokowanie łopatek chroni łożysko przed nadmiernymi obrotami wywołanymi strumieniem powietrza.'
      },
      {
        step: 2,
        title: 'Wymiana węgla aktywnego w Nevermore / Stealthmax',
        description: 'Jeśli drukujesz z ABS / ASA, wymień granulat węgla aktywnego w filtrze recyrkulacyjnym. Nasycony węgiel traci zdolność pochłaniania styrenu i LZO (VOCs).'
      },
      {
        step: 3,
        title: 'Pomiary rezystancji linii CAN H i CAN L',
        description: 'Przy wyłączonym zasilaniu zmierz rezystancję między liniami CAN_H i CAN_L na płytce narzędziowej. Miernik powinien wskazać dokładnie 60 Ohm (±3 Ohm).'
      }
    ],
    onlineDocsUrl: 'https://canbus.esoterical.online/',
    sourceDoc: 'Esoterical CAN Bus Guide & Nevermore Micro Project'
  }
];

export const DAILY_ROBOT_TIPS_DB: DailyPrintingTip[] = [
  {
    id: 'tip_1',
    date: '2026-08-26',
    category: 'klipper',
    title: 'Optymalizacja Pressure Advance dla Ostrych Krawędzi',
    speechBubble: 'Cześć! Zauważyłeś wybrzuszenia na rogach kostki kalibracyjnej? Skalibruj parametr Pressure Advance w Klipperze, aby idealnie zrównoważyć ciśnienie w dyszy przed nawrotami głowicy!',
    proTip: 'Dla ekstruderów direct drive (np. Stealthburner, Sherpa Mini) typowa wartość PA wynosi 0.02 - 0.045 s. Użyj polecenia TUNING_TOWER COMMAND=SET_PRESSURE_ADVANCE PARAMETER=ADVANCE START=0 FACTOR=0.005.',
    recommendedGcodeOrMacro: 'SET_PRESSURE_ADVANCE ADVANCE=0.035'
  },
  {
    id: 'tip_2',
    date: '2026-08-27',
    category: 'jakość',
    title: 'Idealna Pierwsza Warstwa: "Squish" i Z-Offset',
    speechBubble: 'Pierwsza warstwa to 80% sukcesu całego wydruku! Linia powinna być lekko spłaszczona ze znikomymi szczelinami między ścieżkami, ale bez chropowatego falowania.',
    proTip: 'Jeśli powierzchnia pierwszej warstwy jest szorstka w dotyku jak papier ścierny, dysza jest za blisko o ok. 0.03 mm. Podnieś Z-Offset w locie przyciskami na pulpicie!',
    recommendedGcodeOrMacro: 'SET_GCODE_OFFSET Z_ADJUST=+0.025 MOVE=1'
  },
  {
    id: 'tip_3',
    date: '2026-08-28',
    category: 'materiały',
    title: 'ABS i ASA bez Pękania: Podgrzej Komorę przed Startem',
    speechBubble: 'Planujesz druk z tworzyw inżynieryjnych (ABS/ASA/PA-CF)? Daj komorze 15-20 minut na dogrzanie do minimum 45°C przy włączonym stole na 110°C zanim puścisz pierwszy gcode!',
    proTip: 'Włącz wentylator nadmuchu na stół na 30%, aby wymusić cyrkulację ciepłego powietrza i skrócić czas wygrzewania komory.',
    recommendedGcodeOrMacro: 'M140 S110 ; Rozgrzewanie stołu'
  },
  {
    id: 'tip_4',
    date: '2026-08-29',
    category: 'prędkość',
    title: 'Granica Przepływu Objętościowego (Max Volumetric Speed)',
    speechBubble: 'Pamiętaj: Prędkość druku 400 mm/s wymaga ogromnego przepływu! Oblicz przepływ: Szerokość ścieżki (0.45) × Wysokość warstwy (0.2) × Prędkość (300) = 27 mm³/s. Twój hotend musi to wytrzymać!',
    proTip: 'Standardowy hotend V6 osiąga max 12-15 mm³/s. Hotendy High-Flow (Rapido, Dragon HF, Bambu) osiągają 28-35 mm³/s, a Ultra-High-Flow (Goliath, SuperVolcano) nawet 60+ mm³/s.',
    recommendedGcodeOrMacro: 'M220 S100'
  },
  {
    id: 'tip_5',
    date: '2026-08-30',
    category: 'bezpieczeństwo',
    title: 'Czyszczenie Płyty PEI: Tylko Ciepła Woda i Zwykły Płyn do Naczyń',
    speechBubble: 'Gdy wydruki przestają trzymać się płyty tekstury PEI, przemyj ją pod kranem w ciepłej wodzie ze zwykłym płynem do naczyń (np. Fairy / Ludwik). Płyn usuwa tłuszcze z palców o wiele lepiej niż sam alkohol IPA!',
    proTip: 'IPA tylko rozciera tłuszcz po strukturze PEI. Mycie pod bieżącą wodą raz na 2 tygodnie przywraca fabryczną przyczepność.',
    recommendedGcodeOrMacro: 'BED_MESH_CALIBRATE'
  },
  {
    id: 'tip_6',
    date: '2026-08-31',
    category: 'klipper',
    title: 'Akcelerometr i Rezonanse: Input Shaper MZV vs EI',
    speechBubble: 'Filtry Input Shaper eliminują drgania! Shaper MZV zachowuje najostrzejsze detale przy mniejszych wibracjach, a 2HUMP_EI radzi sobie z szerokimi, trudnymi rezonansami.',
    proTip: 'Po każdorazowym dociągnięciu pasków koniecznie powtórz kalibrację akcelerometru ADXL345!',
    recommendedGcodeOrMacro: 'TEST_RESONANCES AXIS=X'
  }
];
