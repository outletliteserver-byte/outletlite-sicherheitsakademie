import type { AppState, Question, SectionMeta } from '../types';
import { todayKey } from '../store';
import type { ExamConfig } from './exam-config';

export type Pool = { questions: Question[]; sections: SectionMeta[]; bySection: Map<string, Question[]> };

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dueQuestions(state: AppState, pool: Question[], now = Date.now()): Question[] {
  return pool.filter((q) => {
    const r = state.records[q.id];
    if (!r) return false;
    return r.due <= now;
  });
}

export function unseenQuestions(state: AppState, pool: Question[]): Question[] {
  return pool.filter((q) => !state.records[q.id]);
}

export function weakQuestions(state: AppState, pool: Question[], limit = 200): Question[] {
  return pool
    .filter((q) => {
      const r = state.records[q.id];
      return r && r.seen > 0 && r.wrong > 0 && r.wrong / r.seen >= 0.34;
    })
    .sort((a, b) => {
      const ra = state.records[a.id]!;
      const rb = state.records[b.id]!;
      return rb.wrong / rb.seen - ra.wrong / ra.seen;
    })
    .slice(0, limit);
}

export function wrongQuestions(state: AppState, pool: Question[]): Question[] {
  return pool.filter((q) => {
    const r = state.records[q.id];
    return r && r.wrong > 0;
  });
}

export function buildDaily(state: AppState, pool: Question[], size = 20): Question[] {
  const due = shuffle(dueQuestions(state, pool));
  const unseen = shuffle(unseenQuestions(state, pool));
  const rest = shuffle(pool.filter((q) => state.records[q.id]));
  const out: Question[] = [];
  const push = (list: Question[]) => {
    for (const q of list) {
      if (out.length >= size) return;
      if (!out.some((x) => x.id === q.id)) out.push(q);
    }
  };
  push(due.slice(0, Math.ceil(size * 0.6)));
  push(unseen);
  push(due.slice(Math.ceil(size * 0.6)));
  push(rest);
  return out;
}

export function buildWeekly(state: AppState, sections: SectionMeta[], bySection: Map<string, Question[]>, size = 82): Question[] {
  const active = sections.filter((s) => s.count > 0);
  const totalCount = active.reduce((a, s) => a + s.count, 0) || 1;
  const out: Question[] = [];
  const used = new Set<string>();
  for (const s of active) {
    const quota = Math.max(1, Math.round((s.count / totalCount) * size));
    const pool = bySection.get(s.id) ?? [];
    const due = shuffle(dueQuestions(state, pool));
    const unseen = shuffle(unseenQuestions(state, pool));
    const rest = shuffle(pool);
    const picked: Question[] = [];
    for (const q of [...due, ...unseen, ...rest]) {
      if (picked.length >= quota) break;
      if (!used.has(q.id)) { picked.push(q); used.add(q.id); }
    }
    out.push(...picked);
  }
  const leftovers = shuffle([...bySection.values()].flat()).filter((q) => !used.has(q.id));
  for (const q of leftovers) {
    if (out.length >= size) break;
    out.push(q);
    used.add(q.id);
  }
  return shuffle(out).slice(0, size);
}

/** Exam builder. Ensures unique questions and respects available pool. */
export function buildExam(state: AppState, sections: SectionMeta[], bySection: Map<string, Question[]>, size = 82, cfg?: Pick<ExamConfig,'targetSingle'|'targetMultiple'>): Question[] {
  const all = [...bySection.values()].flat();
  const unique = Array.from(new Map(all.map(q => [q.id, q])).values());
  const requested = Math.min(size, unique.length);
  if (!cfg) return buildWeekly(state, sections, bySection, requested);

  // Composition-aware selection for Sachkunde: target single/multiple counts, but never exceed pool.
  const singles = shuffle(unique.filter(q => q.type !== 'multiple'));
  const multis = shuffle(unique.filter(q => q.type === 'multiple'));
  const wantMulti = Math.min(cfg.targetMultiple, multis.length, requested);
  const wantSingle = Math.min(cfg.targetSingle, singles.length, requested - wantMulti);
  let picked: Question[] = [...multis.slice(0, wantMulti), ...singles.slice(0, wantSingle)];
  if (picked.length < requested) {
    const used = new Set(picked.map(q=>q.id));
    const rest = shuffle(unique.filter(q => !used.has(q.id)));
    picked = picked.concat(rest.slice(0, requested - picked.length));
  }
  return shuffle(picked).slice(0, requested);
}

export function taskMaxPoints(question: Question, cfg?: Pick<ExamConfig,'singlePoints'|'multiplePoints'>): number {
  const correctCount = (question.correct ?? question.de.correct ?? []).length || 1;
  if (cfg) return correctCount > 1 ? cfg.multiplePoints : cfg.singlePoints;
  return correctCount; // legacy
}

/**
 * Provisional practice scoring, not verified as the official IHK formula:
 * points = taskMax * max(0, correctSelected - wrongSelected) / correctCount
 * - correctSelected: selected options that are correct
 * - wrongSelected: selected options that are NOT correct (wrongly marked)
 * - unanswered/empty = 0
 * - wrong extra selections reduce points (can go to 0), never negative
 */
export function scoreTask(question: Question, selected: number[], cfg?: Pick<ExamConfig,'singlePoints'|'multiplePoints'>): { points: number; max: number; correctCount: number; correctSelected: number; wrongSelected: number } {
  const correct = (question.correct ?? (question.de as { correct?: number[] }).correct ?? []).slice().sort((a, b) => a - b);
  const correctCount = correct.length || 1;
  const max = taskMaxPoints(question, cfg);
  const uniqueSelected = Array.from(new Set((selected || []).filter((n) => Number.isInteger(n))));
  let correctSelected = 0;
  let wrongSelected = 0;
  for (const i of uniqueSelected) {
    if (correct.includes(i)) correctSelected++; else wrongSelected++;
  }
  const raw = Math.max(0, correctSelected - wrongSelected) / correctCount;
  // round to 2 decimals for multi-point tasks, keep exact for integers
  const points = Math.min(max, Math.round(raw * max * 100) / 100);
  return { points, max, correctCount, correctSelected, wrongSelected };
}

export function streakDays(state: AppState): number {
  const today = todayKey();
  if (state.streak.last === today) return state.streak.current;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (state.streak.last === todayKey(y)) return state.streak.current;
  return 0;
}

export function todayStats(state: AppState) {
  return state.dayLog[todayKey()] ?? { answered: 0, correct: 0, seconds: 0 };
}

export function overall(state: AppState, pool: Question[]) {
  let seen = 0;
  let correct = 0;
  let mastered = 0;
  const ids = new Set(pool.map((q) => q.id));
  for (const [id, r] of Object.entries(state.records)) {
    if (!ids.has(id)) continue;
    seen += r.seen;
    correct += r.correct;
    if (r.box >= 4) mastered++;
  }
  return {
    seen,
    correct,
    accuracy: seen ? correct / seen : 0,
    mastered,
    coverage: pool.length ? Object.keys(state.records).filter((id) => ids.has(id)).length / pool.length : 0,
  };
}

export function sectionProgress(state: AppState, questions: Question[]) {
  const seen = questions.filter((q) => state.records[q.id]?.seen).length;
  const correct = questions.filter((q) => {
    const r = state.records[q.id];
    return r && r.correct > 0 && r.correct >= r.wrong;
  }).length;
  return { seen, total: questions.length, ratio: questions.length ? seen / questions.length : 0, correct };
}
