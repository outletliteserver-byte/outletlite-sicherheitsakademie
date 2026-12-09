import { useSyncExternalStore } from 'react';
import type { AppState, ExamResult, QRecord, Settings } from './types';

const KEY = 'olsa.state.v1';

const defaultSettings: Settings = {
  lang: 'both',
  theme: 'auto',
  voiceURI: '',
  rate: 0.95,
  dailyGoal: 20,
  autoSpeak: false,
  fontSize: 'normal',
};

function emptyState(): AppState {
  return {
    version: 1,
    records: {},
    bookmarks: [],
    oralSeen: {},
    exams: [],
    oralResults: [],
    dayLog: {},
    streak: { current: 0, best: 0, last: '' },
    settings: { ...defaultSettings },
    createdAt: Date.now(),
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== 1) return emptyState();
    return { ...emptyState(), ...parsed, settings: { ...defaultSettings, ...(parsed.settings ?? {}) } };
  } catch {
    return emptyState();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();
let saveTimer: number | undefined;

function persist() {
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked */
    }
  }, 120);
}

function emit() {
  persist();
  for (const l of listeners) l();
}

export function getState(): AppState {
  return state;
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export function setState(updater: (s: AppState) => AppState) {
  state = updater(state);
  emit();
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayDiff(a: string, b: string) {
  const da = new Date(a + 'T00:00:00').getTime();
  const db = new Date(b + 'T00:00:00').getTime();
  return Math.round((db - da) / 86400000);
}

/** records one answer and advances the spaced-repetition box */
export function recordAnswer(id: string, correctCount: number, maxCount: number, seconds: number) {
  const now = Date.now();
  const ok = correctCount >= Math.ceil(maxCount / 2) && correctCount > 0;
  const today = todayKey();

  setState((s) => {
    const prev: QRecord = s.records[id] ?? { seen: 0, correct: 0, wrong: 0, box: 0, due: 0, last: 0 };
    const intervals = [0, 1, 3, 7, 16, 35];
    const box = ok ? Math.min(5, prev.box + 1) : Math.max(0, prev.box - 1);
    const rec: QRecord = {
      seen: prev.seen + 1,
      correct: prev.correct + (ok ? 1 : 0),
      wrong: prev.wrong + (ok ? 0 : 1),
      box,
      due: now + intervals[box] * 86400000,
      last: now,
    };

    const day = s.dayLog[today] ?? { answered: 0, correct: 0, seconds: 0 };
    const dayLog = {
      ...s.dayLog,
      [today]: {
        answered: day.answered + 1,
        correct: day.correct + (ok ? 1 : 0),
        seconds: day.seconds + Math.max(0, Math.min(600, seconds)),
      },
    };

    let streak = s.streak;
    if (streak.last !== today) {
      const diff = streak.last ? dayDiff(streak.last, today) : 999;
      const current = diff === 1 ? streak.current + 1 : 1;
      streak = { current, best: Math.max(streak.best, current), last: today };
    }

    return { ...s, records: { ...s.records, [id]: rec }, dayLog, streak };
  });
}

export function toggleBookmark(id: string) {
  setState((s) => ({
    ...s,
    bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((b) => b !== id) : [id, ...s.bookmarks],
  }));
}

export function addExam(result: ExamResult) {
  setState((s) => ({ ...s, exams: [result, ...s.exams].slice(0, 60) }));
}

export function rateOral(scenarioId: string, rating: 0 | 1 | 2 | 3) {
  setState((s) => {
    const prev = s.oralSeen[scenarioId];
    return {
      ...s,
      oralSeen: {
        ...s.oralSeen,
        [scenarioId]: { seen: (prev?.seen ?? 0) + 1, best: Math.max(prev?.best ?? 0, rating) as 0 | 1 | 2 | 3, last: Date.now() },
      },
    };
  });
}

export function addOralResult(r: { scored: number; total: number; ratings: { scenarioId: string; rating: 0 | 1 | 2 | 3 }[] }) {
  setState((s) => ({
    ...s,
    oralResults: [
      {
        id: `OR-${Date.now()}`,
        finishedAt: Date.now(),
        ratings: r.ratings,
        passed: r.total > 0 && r.scored / r.total >= 0.5,
      },
      ...s.oralResults,
    ].slice(0, 40),
  }));
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetProgress() {
  setState((s) => ({ ...emptyState(), settings: s.settings, createdAt: s.createdAt }));
}

export function exportProgress(): string {
  return JSON.stringify(state, null, 1);
}

export function importProgress(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as AppState;
    if (!parsed || parsed.version !== 1 || typeof parsed.records !== 'object') return false;
    state = { ...emptyState(), ...parsed, settings: { ...defaultSettings, ...(parsed.settings ?? {}) } };
    emit();
    return true;
  } catch {
    return false;
  }
}
