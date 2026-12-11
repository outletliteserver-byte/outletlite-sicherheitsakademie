export type Lang = 'de' | 'ar';
export type Track = 'unterrichtung' | 'sachkunde';

export interface QuestionText {
  q: string;
  options: string[];
  explanation: string;
  ref?: string;
  /** present on generated payloads so DE/AR alignment can be audited */
  correct?: number[];
}

export interface Question {
  id: string;
  track?: Track;
  section: string;
  topic?: string;
  level: 1 | 2 | 3;
  type: 'single' | 'multiple';
  de: QuestionText;
  ar: Omit<QuestionText, 'ref'>;
  correct?: number[];
}

export interface SectionMeta {
  id: string;
  nameDe: string;
  nameAr: string;
  sg: number;
  short: string;
  icon: string;
  count: number;
  levels: number[];
}

export interface Manifest {
  generatedAt: string;
  total: number;
  oralTotal: number;
  sections: SectionMeta[];
  oralFiles: string[];
}

export interface OralScenario {
  id: string;
  track?: Track;
  section: string;
  situation: string;
  situationAr: string;
  question: string;
  questionAr: string;
  expected: string[];
  expectedAr: string[];
  criteria: string[];
  criteriaAr: string[];
  ref?: string;
  level: 1 | 2 | 3;
}

export interface QRecord {
  seen: number;
  correct: number;
  wrong: number;
  box: number;
  due: number;
  last: number;
}

export interface ExamResult {
  id: string;
  kind: 'written' | 'weekly' | 'daily';
  finishedAt: number;
  points: number;
  maxPoints: number;
  percent: number;
  passed: boolean;
  durationSec: number;
  perSection: Record<string, { points: number; max: number }>;
  wrongIds: string[];
}

export interface OralResult {
  id: string;
  finishedAt: number;
  ratings: { scenarioId: string; rating: 0 | 1 | 2 | 3 }[];
  passed: boolean;
}

export interface Settings {
  lang: Lang | 'both';
  theme: 'light' | 'dark' | 'auto';
  voiceURI: string;
  rate: number;
  dailyGoal: number;
  autoSpeak: boolean;
  fontSize: 'normal' | 'gross';
  track: Track;
}

export interface TrackState {
  records: Record<string, QRecord>;
  bookmarks: string[];
  oralSeen: Record<string, { seen: number; best: 0 | 1 | 2 | 3; last: number }>;
  exams: ExamResult[];
  oralResults: OralResult[];
  dayLog: Record<string, { answered: number; correct: number; seconds: number }>;
  streak: { current: number; best: number; last: string };
}

export interface AppState {
  version: 2;
  tracks: Record<Track, TrackState>;
  settings: Settings;
  createdAt: number;
  // v1 legacy fields kept optional for migration
  records?: Record<string, QRecord>;
  bookmarks?: string[];
  oralSeen?: Record<string, { seen: number; best: 0 | 1 | 2 | 3; last: number }>;
  exams?: ExamResult[];
  oralResults?: OralResult[];
  dayLog?: Record<string, { answered: number; correct: number; seconds: number }>;
  streak?: { current: number; best: number; last: string };
}
