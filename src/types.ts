/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MaterialPreset {
  id: string;
  name: string;
  color: string;
  extruderTemp: number;
  bedTemp: number;
  fanSpeed: number;
  flowRate: number;
  pressureAdvance: number;
  density: number;
}

export type ThemeId =
  | 'fighter_jet'
  | 'industrial_3d'
  | 'classic_90s_cnc'
  | 'help_center'
  | 'studio_light'
  | 'studio_dark'
  | 'custom_studio'
  | 'immersive'
  | 'full_calib'
  | 'imu_lab'
  | 'workshop'
  | 'media_ai'
  | 'gc9a01_dial'
  | 'radio_analog'
  | 'browser_center'
  | 'mini_games'
  | 'weather_calendar'
  | 'notes_center'
  | 'dj_mixer'
  | 'cnc_cockpit'
  | 'oscilloscope'
  | 'modular'
  | 'win98'
  | 'win_xp';

export interface CustomThemeConfig {
  fontFamily: 'mono' | 'sans' | 'display' | 'industrial' | 'serif';
  accentColor: 'cyan' | 'amber' | 'emerald' | 'rose' | 'orange' | 'purple' | 'blue' | 'lime';
  bgStyle: 'carbon' | 'slate' | 'aluminum' | 'oled_black' | 'blueprint' | 'mesh' | 'retro_teal';
  layoutDensity: 'compact' | 'balanced' | 'spacious' | 'expanded';
  layoutStructure?: 'grid_dense' | 'split_horizontal' | 'sidebar_left' | 'floating_windows';
  buttonStyle: 'chamfered_hud' | 'convex_3d' | 'retro_win98' | 'luna_xp_pill' | 'capsule_pill' | 'cyber_hexagon' | 'sharp_square' | 'flat_minimal' | 'glass_cyber' | 'tactile_industrial';
  showLiveGcode: boolean;
  showWebcam: boolean;
  showGc9a01Mini: boolean;
  showThrottle: boolean;
  showTempsChart: boolean;
  showImuVibration?: boolean;
  showQuickTools?: boolean;
}

export type MainSectionId =
  | 'cockpit'
  | 'calibration'
  | 'resonance'
  | 'workshop'
  | 'gcode_files'
  | 'entertainment'
  | 'radio'
  | 'games'
  | 'web_browser'
  | 'weather_calendar'
  | 'notes'
  | 'ix_studio'
  | 'settings';

export type ScreenSaverMode = 'none' | 'matrix' | 'cube3d' | 'crt_clock' | 'starfield';

export interface PrinterProfile {
  id: string;
  name: string;
  type: string;
  bedSize: [number, number, number]; // X, Y, Z
  maxVelocity: number;
  maxAccel: number;
  host: string;
  port: number;
}

export interface ToolheadPosition {
  x: number;
  y: number;
  z: number;
  e: number;
}

export interface HeaterState {
  actual: number;
  target: number;
  power: number; // 0.0 to 1.0 (PWM duty cycle)
}

export interface MotionLimits {
  velocity: number;
  max_velocity: number;
  accel: number;
  max_accel: number;
  square_corner_velocity: number;
}

export interface PrintStats {
  filename: string;
  state: 'standby' | 'printing' | 'paused' | 'complete' | 'error' | 'cancelled';
  total_duration: number; // seconds
  print_duration: number; // seconds
  filament_used: number; // mm
  progress: number; // 0.0 to 1.0
  current_layer: number;
  total_layers: number;
  speed: number;
  flow: number;
}

export interface GcodeMove {
  speed_factor: number; // 1.0 = 100%
  extrude_factor: number; // 1.0 = 100%
  homing_origin: [number, number, number, number];
  position: [number, number, number, number];
  gcode_position: [number, number, number, number];
}

export interface ImuData {
  roll: number;
  pitch: number;
  yaw: number;
  gx: number;
  gy: number;
  gz: number;
  peakG: number;
  skewAngle: number;
  vibrationRms: number;
  shaperFreqX: number;
  shaperFreqY: number;
  recommendedShaperX: string;
  recommendedShaperY: string;
}

export interface ScrewsTiltPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  zDelta: number;
  turns: string;
  direction: 'CW' | 'CCW' | 'BASE';
  degrees: number;
}

export interface GCodeFile {
  filename: string;
  size: number;
  modified: number;
  estimated_time?: number;
  filament_total?: number;
  layer_height?: number;
  thumbnail?: string;
}

export interface RadioStation {
  id: string;
  name: string;
  genre: string;
  freq: string; // e.g. "94.5 MHz"
  streamUrl: string;
  bitrate: string;
  city: string;
  country: 'PL' | 'DE' | 'GLOBAL' | 'CUSTOM';
  logoIcon?: string;
  isFavorite?: boolean;
  isCustom?: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'polska' | 'swiat' | 'klipper_3d' | 'nauka' | 'biznes';
  source: string;
  time: string;
  isBreaking?: boolean;
  imageUrl?: string;
}

export interface FluiddMp3File {
  id: string;
  filename: string;
  title: string;
  artist: string;
  duration: string;
  durationSec: number;
  sizeMb: number;
  category: 'music' | 'alerts' | 'custom';
  fileUrl?: string; // audio blob or synth generator
  assignedEvent?: 'PRINT_COMPLETE' | 'EMERGENCY_STOP' | 'FILAMENT_RUNOUT' | 'PRINT_START' | 'NONE';
  isLocalUpload?: boolean;
}

export interface CityWeather {
  city: string;
  country: string;
  temp: number;
  condition: 'Sunny' | 'Cloudy' | 'Rain' | 'Thunder' | 'Snow';
  humidity: number;
  pressure: number;
  windSpeed: number;
  forecast: Array<{ day: string; tempMax: number; tempMin: number; condition: string }>;
}

export interface ServiceTask {
  id: string;
  title: string;
  category: 'lubrication' | 'belts' | 'nozzle' | 'fans' | 'electronics';
  intervalHours: number;
  hoursLeft: number;
  dueDate: string;
  done: boolean;
  instructions: string[];
  diagramSvg: string;
}

export interface PrinterState {
  connected: boolean;
  connecting: boolean;
  simulated: boolean;
  serverUrl: string;
  activeProfileId: string;
  profiles: PrinterProfile[];
  homedAxes: { x: boolean; y: boolean; z: boolean };
  toolhead: ToolheadPosition;
  limits: MotionLimits;
  extruder: HeaterState;
  bed: HeaterState;
  chamber: HeaterState;
  fan: number; // 0.0 to 1.0
  printStats: PrintStats;
  gcodeMove: GcodeMove;
  imu: ImuData;
  pressureAdvance: number;
  zOffset: number;
  volumetricFlow: number;
  bedMesh: number[][]; // 5x5 elevation grid
  logs: Array<{ id: string; time: string; type: 'command' | 'response' | 'error' | 'system'; text: string }>;
  gcodeFiles: GCodeFile[];
  screwsTilt: ScrewsTiltPoint[];
  isDemoRunning?: boolean;
  demoProgress?: number;
  demoType?: 'speed_450' | 'vortex_dance' | 'thermal_stress' | 'mesh_scan' | 'infinite_acrobatics';
  demoPatternName?: string;
  demoElapsedSeconds?: number;
  demoSpeedPhase?: 'rapid' | 'smooth' | 'accel_peak' | 'creep';
}

export interface ModularWindow {
  id: string;
  title: string;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
}
