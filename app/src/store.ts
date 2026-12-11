import { useSyncExternalStore } from 'react';
import type { AppState, ExamResult, QRecord, Settings, Track, TrackState } from './types';

const KEY = 'olsa.state.v1';

const defaultSettings: Settings = {
  lang: 'both',
  theme: 'auto',
  voiceURI: '',
  rate: 0.95,
  dailyGoal: 20,
  autoSpeak: false,
  fontSize: 'normal',
  track: 'sachkunde',
};

function emptyTrack(): TrackState {
  return {
    records: {},
    bookmarks: [],
    oralSeen: {},
    exams: [],
    oralResults: [],
    dayLog: {},
    streak: { current: 0, best: 0, last: '' },
  };
}

function emptyState(): AppState {
  return {
    version: 2,
    tracks: { unterrichtung: emptyTrack(), sachkunde: emptyTrack() },
    settings: { ...defaultSettings },
    createdAt: Date.now(),
  };
}

function migrate(raw: any): AppState {
  if (!raw || typeof raw !== 'object') return emptyState();
  if (raw.version === 2 && raw.tracks && raw.settings) {
    const base = emptyState();
    return {
      ...base,
      ...raw,
      settings: { ...defaultSettings, ...(raw.settings ?? {}) },
      tracks: {
        unterrichtung: { ...emptyTrack(), ...(raw.tracks?.unterrichtung ?? {}) },
        sachkunde: { ...emptyTrack(), ...(raw.tracks?.sachkunde ?? {}) },
      },
    };
  }
  // v1 migration: old flat state becomes sachkunde track
  const base = emptyState();
  const legacyTrack: TrackState = {
    records: raw.records ?? {},
    bookmarks: raw.bookmarks ?? [],
    oralSeen: raw.oralSeen ?? {},
    exams: raw.exams ?? [],
    oralResults: raw.oralResults ?? [],
    dayLog: raw.dayLog ?? {},
    streak: raw.streak ?? { current: 0, best: 0, last: '' },
  };
  return {
    ...base,
    tracks: { ...base.tracks, sachkunde: { ...emptyTrack(), ...legacyTrack } },
    settings: { ...defaultSettings, ...(raw.settings ?? {}), track: 'sachkunde' },
    createdAt: raw.createdAt ?? Date.now(),
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    return migrate(JSON.parse(raw));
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

export type AppView = AppState & TrackState & { activeTrack: Track };

let viewSource: AppState | undefined;
let cachedView: AppView;

export function asView(s: AppState): AppView {
  if (s === viewSource) return cachedView;
  const track = activeTrack(s);
  const ts = getTrackState(s, track);
  viewSource = s;
  cachedView = { ...s, ...ts, activeTrack: track };
  return cachedView;
}

export function useAppState(): AppView {
  return useSyncExternalStore(subscribe, () => asView(getState()), () => asView(getState()));
}

export function activeTrack(state: AppState = getState()): Track {
  return (state.settings.track === 'unterrichtung' ? 'unterrichtung' : 'sachkunde');
}

export function getTrackState(s: AppState = getState(), track: Track = activeTrack(s)): TrackState {
  return s.tracks[track] ?? emptyTrack();
}

export function setState(updater: (s: AppState) => AppState) {
  state = updater(state);
  emit();
}

export function updateTrack(track: Track, updater: (t: TrackState) => TrackState) {
  setState((s) => ({
    ...s,
    tracks: { ...s.tracks, [track]: updater(s.tracks[track] ?? emptyTrack()) },
  }));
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
  const track = activeTrack();

  updateTrack(track, (ts) => {
    const prev: QRecord = ts.records[id] ?? { seen: 0, correct: 0, wrong: 0, box: 0, due: 0, last: 0 };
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

    const day = ts.dayLog[today] ?? { answered: 0, correct: 0, seconds: 0 };
    const dayLog = {
      ...ts.dayLog,
      [today]: {
        answered: day.answered + 1,
        correct: day.correct + (ok ? 1 : 0),
        seconds: day.seconds + Math.max(0, Math.min(600, seconds)),
      },
    };

    let streak = ts.streak;
    if (streak.last !== today) {
      const diff = streak.last ? dayDiff(streak.last, today) : 999;
      const current = diff === 1 ? streak.current + 1 : 1;
      streak = { current, best: Math.max(streak.best, current), last: today };
    }

    return { ...ts, records: { ...ts.records, [id]: rec }, dayLog, streak };
  });
}

export function toggleBookmark(id: string) {
  const track = activeTrack();
  updateTrack(track, (ts) => ({
    ...ts,
    bookmarks: ts.bookmarks.includes(id) ? ts.bookmarks.filter((b) => b !== id) : [id, ...ts.bookmarks],
  }));
}

export function addExam(result: ExamResult) {
  const track = activeTrack();
  updateTrack(track, (ts) => ({ ...ts, exams: [result, ...ts.exams].slice(0, 60) }));
}

export function rateOral(scenarioId: string, rating: 0 | 1 | 2 | 3) {
  const track = activeTrack();
  updateTrack(track, (ts) => {
    const prev = ts.oralSeen[scenarioId];
    return {
      ...ts,
      oralSeen: {
        ...ts.oralSeen,
        [scenarioId]: { seen: (prev?.seen ?? 0) + 1, best: Math.max(prev?.best ?? 0, rating) as 0 | 1 | 2 | 3, last: Date.now() },
      },
    };
  });
}

export function addOralResult(r: { scored: number; total: number; ratings: { scenarioId: string; rating: 0 | 1 | 2 | 3 }[] }) {
  const track = activeTrack();
  updateTrack(track, (ts) => ({
    ...ts,
    oralResults: [
      {
        id: `OR-${Date.now()}`,
        finishedAt: Date.now(),
        ratings: r.ratings,
        passed: r.total > 0 && r.scored / r.total >= 0.5,
      },
      ...ts.oralResults,
    ].slice(0, 40),
  }));
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetProgress(track: Track = activeTrack()) {
  updateTrack(track, () => emptyTrack());
}

export function setTrack(track: Track) {
  updateSettings({ track });
}

export function exportProgress(): string {
  return JSON.stringify(state, null, 1);
}

export function importProgress(json: string): boolean {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return false;
    state = migrate(parsed);
    emit();
    return true;
  } catch {
    return false;
  }
}

// Compatibility helpers used by existing screens (read from active track)
export function useTrackState(): TrackState {
  const s = useAppState();
  return getTrackState(s, activeTrack(s));
}
