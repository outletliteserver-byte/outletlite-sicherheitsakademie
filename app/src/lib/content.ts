import { manifest, questionLoaders, oralLoaders } from '../data/index';
import type { Manifest, OralScenario, Question, SectionMeta, Track } from '../types';

export const meta = manifest as unknown as Manifest & { oralCounts: Record<string, number> };

export const sections: SectionMeta[] = meta.sections as unknown as SectionMeta[];

let cache: Question[] | null = null;
let bySectionCache: Map<string, Question[]> | null = null;
let oralCache: OralScenario[] | null = null;

function markTrack<T extends { track?: Track }>(items: T[], track: Track): T[] {
  return items.map((item) => ({ ...item, track: (item.track ?? track) as Track }));
}

export async function loadAllQuestions(): Promise<Question[]> {
  if (cache) return cache;
  const parts = await Promise.all(
    Object.entries(questionLoaders).map(async ([, load]) => {
      const mod = await load();
      return (mod.default ?? mod) as Question[];
    }),
  );
  // Existing r01-r12 banks are Sachkunde (§34a Sachkundeprüfung) material.
  cache = markTrack(parts.flat(), 'sachkunde');
  return cache;
}

export async function loadBySection(): Promise<Map<string, Question[]>> {
  if (bySectionCache) return bySectionCache;
  const entries = await Promise.all(
    Object.entries(questionLoaders).map(async ([id, load]) => {
      const mod = await load();
      return [id, markTrack((mod.default ?? mod) as Question[], 'sachkunde')] as const;
    }),
  );
  bySectionCache = new Map(entries);
  return bySectionCache;
}

export function getSection(id: string): SectionMeta | undefined {
  return sections.find((s) => s.id === id);
}

export async function loadOral(): Promise<OralScenario[]> {
  if (oralCache) return oralCache;
  const parts = await Promise.all(
    Object.entries(oralLoaders).map(async ([, load]) => {
      const mod = await load();
      return (mod.default ?? mod) as OralScenario[];
    }),
  );
  oralCache = markTrack(parts.flat(), 'sachkunde');
  return oralCache;
}

export const questionIndex = new Map<string, Question>();

export function indexQuestions(list: Question[]) {
  questionIndex.clear();
  for (const q of list) questionIndex.set(q.id, q);
}

export function findQuestion(id: string): Question | undefined {
  return questionIndex.get(id);
}

export const SECTION_NAMES_AR: Record<string, string> = Object.fromEntries(sections.map((s) => [s.id, s.nameAr]));
export const SECTION_NAMES_DE: Record<string, string> = Object.fromEntries(sections.map((s) => [s.id, s.nameDe]));
