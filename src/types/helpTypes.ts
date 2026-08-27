/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MaintenanceGuide {
  id: string;
  title: string;
  category: 'belts' | 'lubrication' | 'hotend' | 'motion' | 'electronics' | 'calibration';
  frequency: string; // e.g. "Co 200 godzin druku", "Raz w miesiącu"
  difficulty: 'Łatwy (5 min)' | 'Średni (15 min)' | 'Zaawansowany (30+ min)';
  summary: string;
  toolsRequired: string[];
  specs: {
    idealTensionHz?: string;
    gateFrequency?: string;
    lubricantType?: string;
    torqueNm?: string;
    tempRecommendation?: string;
  };
  steps: {
    step: number;
    title: string;
    description: string;
    warning?: string;
    proTip?: string;
  }[];
  onlineDocsUrl: string;
  sourceDoc: string;
}

export interface DailyPrintingTip {
  id: string;
  date: string;
  category: 'jakość' | 'prędkość' | 'bezpieczeństwo' | 'materiały' | 'klipper';
  title: string;
  speechBubble: string;
  proTip: string;
  recommendedGcodeOrMacro?: string;
}
