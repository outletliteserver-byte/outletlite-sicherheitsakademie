import { manifest, questionLoaders, oralLoaders } from '../data/index';
import type { Manifest, OralScenario, Question, SectionMeta } from '../types';

export const meta = manifest as unknown as Manifest & { oralCounts: Record<string, number> };

export const sections: SectionMeta[] = meta.sections as unknown as SectionMeta[];

let cache: Question[] | null = null;
let bySectionCache: Map<string, Question[]> | null = null;
let oralCache: OralScenario[] | null = null;

export async function loadAllQuestions(): Promise<Question[]> {
  if (cache) return cache;
  const parts = await Promise.all(
    Object.entries(questionLoaders).map(async ([, load]) => {
      const mod = await load();
      return (mod.default ?? mod) as Question[];
    }),
  );
  cache = parts.flat();
  return cache;
}

export async function loadBySection(): Promise<Map<string, Question[]>> {
  if (bySectionCache) return bySectionCache;
  const entries = await Promise.all(
    Object.entries(questionLoaders).map(async ([id, load]) => {
      const mod = await load();
      return [id, (mod.default ?? mod) as Question[]] as const;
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
  oralCache = parts.flat();
  return oralCache;
}

export const questionIndex = new Map<string, Question>();

export function indexQuestions(list: Question[]) {
  for (const q of list) questionIndex.set(q.id, q);
}

export function findQuestion(id: string): Question | undefined {
  return questionIndex.get(id);
}

export const SECTION_NAMES_AR: Record<string, string> = Object.fromEntries(sections.map((s) => [s.id, s.nameAr]));
export const SECTION_NAMES_DE: Record<string, string> = Object.fromEntries(sections.map((s) => [s.id, s.nameDe]));
