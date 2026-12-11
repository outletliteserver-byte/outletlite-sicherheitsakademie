export const EXAM_CONFIG = {
  sachkunde: {
    id: 'sachkunde-written-2025',
    track: 'sachkunde' as const,
    labelDe: 'Sachkundeprüfung (schriftlich) – Übungssimulation',
    labelAr: 'امتحان الكفاءة المهنية (كتابي) – محاكاة تدريبية',
    // Verified public parameters: 82 Aufgaben, 120 Minuten, 120 Punkte, Bestehen ab 60 Punkten (IHK/DIHK).
    // Partial-credit model (versioned, 2025): per task points = taskMax * max(0, correctSelected - wrongSelected) / correctCount.
    // Minimum 0 per task. No negative total. Wrong additional selections reduce task points.
    // Task weighting is explicit/configurable: 44 single-choice (1 pt) + 38 multiple-choice (2 pts) = 82 tasks / 120 points.
    // If official DIHK publishes different per-task weights, update this config and tests only.
    minutes: 120,
    totalQuestions: 82,
    totalPoints: 120,
    passPoints: 60,
    singlePoints: 1,
    multiplePoints: 2,
    targetMultiple: 38,
    targetSingle: 44,
  },
  unterrichtung: {
    id: 'unterrichtung-knowledge-check',
    track: 'unterrichtung' as const,
    labelDe: 'Wissenskontrolle Unterrichtung – interne Übung',
    labelAr: 'اختبار معرفة التعليم الأساسي – تدريب داخلي',
    // Unterrichtung is instruction+comprehension checks (not official IHK Sachkunde exam). Internal training only.
    minutes: 45,
    totalQuestions: 20,
    totalPoints: 20,
    passPoints: 10,
    singlePoints: 1,
    multiplePoints: 2,
    targetMultiple: 0,
    targetSingle: 20,
  },
} as const;

export type ExamConfig = typeof EXAM_CONFIG.sachkunde | typeof EXAM_CONFIG.unterrichtung;

export function configForTrack(track: 'sachkunde' | 'unterrichtung') {
  return track === 'unterrichtung' ? EXAM_CONFIG.unterrichtung : EXAM_CONFIG.sachkunde;
}
