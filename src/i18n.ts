import { useAppState } from '../app/src/store';
import type { SectionMeta } from '../app/src/types';

export type LangMode = 'de' | 'ar' | 'both';

type DictEntry = { de: string; ar: string };
type Dict = Record<string, DictEntry>;

const dict: Dict = {
  'app.name': { de: 'OutletLite Sicherheitsakademie', ar: 'أكاديمية OutletLite للأمن' },
  'app.subtitle': { de: 'Lernen für §34a – Deutsch & Arabisch, offline', ar: 'التعلّم لاختبار §34a – ألماني وعربي، بدون إنترنت' },
  'app.offline': { de: 'Offline verfügbar', ar: 'متاح بدون إنترنت' },
  'app.madeBy': { de: 'Entwickelt von OutletLite.', ar: 'من تطوير OutletLite.' },
  'a11y.skip': { de: 'Zum Inhalt springen', ar: 'تخطي إلى المحتوى' },
  'a11y.nav': { de: 'Hauptnavigation', ar: 'التنقل الرئيسي' },
  'a11y.language': { de: 'Sprache', ar: 'اللغة' },
  'a11y.theme': { de: 'Darstellung', ar: 'المظهر' },
  'a11y.progress': { de: 'Fortschritt', ar: 'التقدم' },
  'nav.home': { de: 'Start', ar: 'الرئيسية' },
  'nav.learn': { de: 'Lernen', ar: 'تعلّم' },
  'nav.exam': { de: 'Prüfung', ar: 'الاختبار' },
  'nav.oral': { de: 'Mündlich', ar: 'شفهي' },
  'nav.more': { de: 'Mehr', ar: 'المزيد' },
  'nav.stats': { de: 'Statistik', ar: 'الإحصاءات' },
  'nav.bookmarks': { de: 'Lesezeichen', ar: 'المحفوظات' },
  'nav.settings': { de: 'Einstellungen', ar: 'الإعدادات' },
  'nav.about': { de: 'Über die App', ar: 'عن التطبيق' },

  'common.start': { de: 'Starten', ar: 'ابدأ' },
  'common.continue': { de: 'Weiter', ar: 'متابعة' },
  'common.back': { de: 'Zurück', ar: 'رجوع' },
  'common.next': { de: 'Nächste Frage', ar: 'السؤال التالي' },
  'common.finish': { de: 'Auswertung', ar: 'النتيجة' },
  'common.retry': { de: 'Erneut versuchen', ar: 'إعادة المحاولة' },
  'common.repeatWrong': { de: 'Falsche wiederholen', ar: 'إعادة الخاطئة' },
  'common.all': { de: 'Alle', ar: 'الكل' },
  'common.questions': { de: 'Fragen', ar: 'أسئلة' },
  'common.question': { de: 'Frage', ar: 'سؤال' },
  'common.section': { de: 'Sachgebiet', ar: 'المجال' },
  'common.level': { de: 'Stufe', ar: 'المستوى' },
  'common.minutes': { de: 'Minuten', ar: 'دقائق' },
  'common.seconds': { de: 'Sekunden', ar: 'ثوانٍ' },
  'common.points': { de: 'Punkte', ar: 'نقاط' },
  'common.correct': { de: 'Richtig', ar: 'صحيح' },
  'common.wrong': { de: 'Falsch', ar: 'خطأ' },
  'common.partly': { de: 'Teilweise richtig', ar: 'صحيح جزئياً' },
  'common.answer': { de: 'Antwort', ar: 'الإجابة' },
  'common.yourAnswer': { de: 'Deine Antwort', ar: 'إجابتك' },
  'common.correctAnswer': { de: 'Richtige Antwort', ar: 'الإجابة الصحيحة' },
  'common.explanation': { de: 'Erklärung', ar: 'الشرح' },
  'common.reference': { de: 'Rechtsgrundlage', ar: 'المرجع القانوني' },
  'common.bookmark': { de: 'Merken', ar: 'حفظ' },
  'common.bookmarked': { de: 'Gemerkt', ar: 'محفوظ' },
  'common.removeBookmark': { de: 'Lesezeichen entfernen', ar: 'إزالة الحفظ' },
  'common.speak': { de: 'Vorlesen', ar: 'قراءة' },
  'common.stop': { de: 'Stopp', ar: 'إيقاف' },
  'common.showAnswer': { de: 'Antwort anzeigen', ar: 'إظهار الإجابة' },
  'common.hideAnswer': { de: 'Antwort ausblenden', ar: 'إخفاء الإجابة' },
  'common.save': { de: 'Speichern', ar: 'حفظ' },
  'common.cancel': { de: 'Abbrechen', ar: 'إلغاء' },
  'common.close': { de: 'Schließen', ar: 'إغلاق' },
  'common.loading': { de: 'Inhalte werden geladen…', ar: 'جارٍ تحميل المحتوى…' },
  'common.error': { de: 'Inhalte konnten nicht geladen werden.', ar: 'تعذر تحميل المحتوى.' },
  'common.reload': { de: 'Neu laden', ar: 'إعادة التحميل' },
  'common.empty': { de: 'Keine Inhalte verfügbar.', ar: 'لا يوجد محتوى متاح.' },
  'common.of': { de: 'von', ar: 'من' },
  'common.duration': { de: 'Dauer', ar: 'المدة' },
  'common.today': { de: 'Heute', ar: 'اليوم' },
  'common.days': { de: 'Tage', ar: 'أيام' },
  'common.goal': { de: 'Ziel', ar: 'الهدف' },
  'common.streak': { de: 'Serie', ar: 'السلسلة' },
  'common.accuracy': { de: 'Trefferquote', ar: 'نسبة الصواب' },
  'common.coverage': { de: 'Abdeckung', ar: 'التغطية' },
  'common.mastered': { de: 'Sicher', ar: 'متقن' },
  'common.seen': { de: 'Gesehen', ar: 'تمت مشاهدته' },
  'common.open': { de: 'Öffnen', ar: 'فتح' },
  'common.practice': { de: 'Üben', ar: 'تدرّب' },
  'common.allLevels': { de: 'Alle Stufen', ar: 'كل المستويات' },
  'common.passed': { de: 'Bestanden', ar: 'ناجح' },
  'common.failed': { de: 'Nicht bestanden', ar: 'غير ناجح' },
  'common.note': { de: 'Hinweis', ar: 'ملاحظة' },

  'home.title': { de: 'Dein Lernstand', ar: 'مستوى تعلّمك' },
  'home.greeting': { de: 'Bereit für heute?', ar: 'مستعد لليوم؟' },
  'home.dailyGoal': { de: 'Tagesziel', ar: 'هدف اليوم' },
  'home.startDaily': { de: 'Tagesmix starten', ar: 'ابدأ مزيج اليوم' },
  'home.startExam': { de: 'Prüfungssimulation', ar: 'محاكاة الاختبار' },
  'home.startOral': { de: 'Mündlich üben', ar: 'تدرّب شفهياً' },
  'home.sections': { de: 'Die 12 Sachgebiete', ar: 'المجالات الـ 12' },
  'home.continue': { de: 'Weiterlernen', ar: 'تابع التعلّم' },
  'home.continueEmpty': { de: 'Starte mit dem Tagesmix oder wähle ein Sachgebiet.', ar: 'ابدأ بمزيج اليوم أو اختر مجالاً.' },
  'home.answeredToday': { de: 'Heute beantwortet', ar: 'أُجيب اليوم' },

  'learn.title': { de: 'Lernen', ar: 'تعلّم' },
  'learn.subtitle': { de: 'Wähle ein Sachgebiet oder einen gezielten Modus.', ar: 'اختر مجالاً أو وضع تدريب محدد.' },
  'learn.all': { de: 'Alle Fragen', ar: 'كل الأسئلة' },
  'learn.weak': { de: 'Schwachstellen', ar: 'نقاط الضعف' },
  'learn.wrong': { de: 'Falsche Antworten', ar: 'الإجابات الخاطئة' },
  'learn.bookmarks': { de: 'Lesezeichen', ar: 'المحفوظات' },
  'learn.modes': { de: 'Lernmodi', ar: 'أوضاع التعلّم' },
  'learn.levelsHint': { de: 'Stufe 1 = Grundlagen, Stufe 2 = Anwendung, Stufe 3 = Prüfungstiefe.', ar: 'المستوى 1 = أساسيات، المستوى 2 = تطبيق، المستوى 3 = عمق الامتحان.' },

  'section.start': { de: 'Sachgebiet üben', ar: 'تدرّب على المجال' },
  'section.progress': { de: 'Fortschritt in diesem Sachgebiet', ar: 'التقدم في هذا المجال' },

  'quiz.daily': { de: 'Tagesmix', ar: 'مزيج اليوم' },
  'quiz.weekly': { de: 'Wochenmix', ar: 'مزيج الأسبوع' },
  'quiz.weak': { de: 'Schwachstellen', ar: 'نقاط الضعف' },
  'quiz.wrong': { de: 'Falsche Fragen', ar: 'أسئلة خاطئة' },
  'quiz.bookmarks': { de: 'Lesezeichen', ar: 'المحفوظات' },
  'quiz.section': { de: 'Sachgebiet', ar: 'المجال' },
  'quiz.selectOne': { de: 'Wähle die richtige Antwort.', ar: 'اختر الإجابة الصحيحة.' },
  'quiz.selectMulti': { de: 'Wähle alle richtigen Antworten und prüfe dann.', ar: 'اختر كل الإجابات الصحيحة ثم اضغط تحقق.' },
  'quiz.check': { de: 'Antwort prüfen', ar: 'تحقق من الإجابة' },
  'quiz.result': { de: 'Runde abgeschlossen', ar: 'اكتملت الجولة' },
  'quiz.score': { de: 'Ergebnis', ar: 'النتيجة' },
  'quiz.review': { de: 'Überblick', ar: 'نظرة عامة' },

  'exam.title': { de: 'Prüfungssimulation', ar: 'محاكاة الاختبار' },
  'exam.subtitle': { de: '82 Aufgaben, 90 Minuten. Wie in der schriftlichen Sachkundeprüfung.', ar: '82 مهمة، 90 دقيقة. كما في الاختبار الكتابي.' },
  'exam.start': { de: 'Prüfung starten', ar: 'ابدأ الاختبار' },
  'exam.submit': { de: 'Abgeben', ar: 'تسليم' },
  'exam.submitConfirm': { de: 'Prüfung wirklich abgeben?', ar: 'هل تريد تسليم الاختبار فعلاً؟' },
  'exam.timeUp': { de: 'Zeit abgelaufen. Die Prüfung wird ausgewertet.', ar: 'انتهى الوقت. سيتم تقييم الاختبار.' },
  'exam.navigator': { de: 'Fragenübersicht', ar: 'نظرة عامة على الأسئلة' },
  'exam.flag': { de: 'Markieren', ar: 'وضع علامة' },
  'exam.unflag': { de: 'Markierung entfernen', ar: 'إزالة العلامة' },
  'exam.disclaimer': { de: 'Übungssimulation – keine offizielle IHK-Prüfung, keine Rechtsberatung.', ar: 'محاكاة تدريبية – ليست اختبار IHK الرسمي وليست استشارة قانونية.' },
  'exam.remaining': { de: 'Restzeit', ar: 'الوقت المتبقي' },
  'exam.answered': { de: 'Beantwortet', ar: 'تمت الإجابة' },
  'exam.unanswered': { de: 'Offen', ar: 'مفتوح' },

  'result.title': { de: 'Prüfungsergebnis', ar: 'نتيجة الاختبار' },
    'result.passAt': { de: 'Bestehen ab 60 Punkten (Sachkunde) / Bestehensgrenze je Modus', ar: 'النجاح من 60 نقطة (اختبار الكفاءة) / حسب وضع التدريب' },
  'result.perSection': { de: 'Ergebnis je Sachgebiet', ar: 'النتيجة حسب المجال' },
  'result.wrongQuestions': { de: 'Falsch beantwortete Fragen', ar: 'أسئلة أُجيب عنها خطأ' },
  'result.retryExam': { de: 'Neue Simulation', ar: 'محاكاة جديدة' },
  'result.backHome': { de: 'Zur Startseite', ar: 'إلى الرئيسية' },

  'oral.title': { de: 'Mündliche Prüfung', ar: 'الاختبار الشفهي' },
  'oral.subtitle': { de: 'Situationen üben: Frage lesen/hören, antworten, dann Lösung vergleichen.', ar: 'تدرّب على المواقف: اقرأ/استمع للسؤال، أجب، ثم قارن بالحل.' },
  'oral.situation': { de: 'Situation', ar: 'الموقف' },
  'oral.question': { de: 'Prüferfrage', ar: 'سؤال الممتحن' },
  'oral.expected': { de: 'Erwartete Punkte', ar: 'النقاط المتوقعة' },
  'oral.criteria': { de: 'Bewertungskriterien', ar: 'معايير التقييم' },
  'oral.selfRate': { de: 'Selbsteinschätzung', ar: 'التقييم الذاتي' },
  'oral.rate0': { de: 'Unsicher', ar: 'غير واثق' },
  'oral.rate1': { de: 'Teilweise', ar: 'جزئياً' },
  'oral.rate2': { de: 'Gut', ar: 'جيد' },
  'oral.rate3': { de: 'Sicher', ar: 'واثق' },
  'oral.next': { de: 'Nächstes Szenario', ar: 'الموقف التالي' },
  'oral.summary': { de: 'Zusammenfassung', ar: 'الملخص' },
  'oral.scenarios': { de: 'Szenarien', ar: 'مواقف' },
  'oral.filterSection': { de: 'Sachgebiet filtern', ar: 'تصفية حسب المجال' },

  'stats.title': { de: 'Statistik', ar: 'الإحصاءات' },
  'stats.overall': { de: 'Gesamt', ar: 'الإجمالي' },
  'stats.bySection': { de: 'Nach Sachgebiet', ar: 'حسب المجال' },
  'stats.activity': { de: 'Aktivität (14 Tage)', ar: 'النشاط (14 يوماً)' },
  'stats.exams': { de: 'Prüfungen', ar: 'الاختبارات' },
  'stats.oral': { de: 'Mündlich', ar: 'شفهي' },
  'stats.noExams': { de: 'Noch keine Prüfung abgelegt.', ar: 'لم يتم إجراء اختبار بعد.' },
  'stats.noOral': { de: 'Noch kein mündliches Training.', ar: 'لا يوجد تدريب شفهي بعد.' },
  'stats.questionsAnswered': { de: 'Beantwortete Fragen', ar: 'أسئلة مُجابة' },

  'bookmarks.title': { de: 'Lesezeichen', ar: 'المحفوظات' },
  'bookmarks.empty': { de: 'Du hast noch keine Fragen gespeichert.', ar: 'لم تحفظ أي أسئلة بعد.' },
  'bookmarks.practice': { de: 'Lesezeichen üben', ar: 'تدرّب على المحفوظات' },

  'settings.title': { de: 'Einstellungen', ar: 'الإعدادات' },
  'settings.language': { de: 'Sprache', ar: 'اللغة' },
  'settings.theme': { de: 'Darstellung', ar: 'المظهر' },
  'settings.themeLight': { de: 'Hell', ar: 'فاتح' },
  'settings.themeDark': { de: 'Dunkel', ar: 'داكن' },
  'settings.themeAuto': { de: 'Automatisch', ar: 'تلقائي' },
  'settings.fontSize': { de: 'Schriftgröße', ar: 'حجم الخط' },
  'settings.fontNormal': { de: 'Normal', ar: 'عادي' },
  'settings.fontLarge': { de: 'Groß', ar: 'كبير' },
  'settings.dailyGoal': { de: 'Tagesziel (Fragen)', ar: 'هدف اليوم (أسئلة)' },
  'settings.tts': { de: 'Sprachausgabe', ar: 'قراءة صوتية' },
  'settings.voice': { de: 'Stimme', ar: 'الصوت' },
  'settings.voiceAuto': { de: 'Automatisch', ar: 'تلقائي' },
  'settings.rate': { de: 'Sprechgeschwindigkeit', ar: 'سرعة القراءة' },
  'settings.autoSpeak': { de: 'Fragen automatisch vorlesen', ar: 'قراءة الأسئلة تلقائياً' },
  'settings.data': { de: 'Daten', ar: 'البيانات' },
  'settings.export': { de: 'Fortschritt exportieren', ar: 'تصدير التقدم' },
  'settings.import': { de: 'Fortschritt importieren', ar: 'استيراد التقدم' },
  'settings.reset': { de: 'Fortschritt zurücksetzen', ar: 'إعادة ضبط التقدم' },
  'settings.resetConfirm': { de: 'Zum Zurücksetzen bitte RESET eingeben:', ar: 'لإعادة الضبط اكتب RESET:' },
  'settings.resetDone': { de: 'Fortschritt wurde zurückgesetzt.', ar: 'تمت إعادة ضبط التقدم.' },
  'settings.importOk': { de: 'Fortschritt importiert.', ar: 'تم استيراد التقدم.' },
  'settings.importFail': { de: 'Import fehlgeschlagen. Datei prüfen.', ar: 'فشل الاستيراد. تحقق من الملف.' },
  'settings.exportOk': { de: 'Export heruntergeladen.', ar: 'تم تنزيل التصدير.' },
  'settings.privacy': { de: 'Datenschutz: Alle Daten bleiben lokal auf deinem Gerät. Kein Konto, keine Übertragung.', ar: 'الخصوصية: تبقى جميع البيانات محلياً على جهازك. لا حساب، لا نقل بيانات.' },
  'settings.version': { de: 'Version', ar: 'الإصدار' },

  'about.title': { de: 'Über diese App', ar: 'عن هذا التطبيق' },
  'about.what': { de: 'Was ist das?', ar: 'ما هذا؟' },
  'about.whatText': { de: 'OutletLite Sicherheitsakademie ist eine Lern-App zur Vorbereitung auf die Unterrichtung nach §34a GewO und die Sachkundeprüfung im Bewachungsgewerbe. Sie enthält 1.771 Übungsfragen in 12 Sachgebieten sowie 144 mündliche Prüfungsszenarien – auf Deutsch und Arabisch.', ar: 'أكاديمية OutletLite للأمن تطبيق تعليمي للتحضير للتأهيل وفق §34a GewO واختبار الكفاءة المهنية في قطاع الحراسة الأمنية. يحتوي على 1,771 سؤال تدريب في 12 مجالاً و144 سيناريو للامتحان الشفهي – بالألمانية والعربية.' },
  'about.sectionsTitle': { de: 'Die 12 Sachgebiete', ar: 'المجالات الـ 12' },
  'about.sources': { de: 'Quellen & Rechtsgrundlagen', ar: 'المصادر والأسس القانونية' },
  'about.sourcesText': { de: 'Inhalte orientieren sich an: Gesetze im Internet (GewO, BGB, StGB, StPO, DSGVO, BewachV), DGUV-Vorschriften, DIN-Normen (z. B. DIN 77200).', ar: 'المحتوى مستند إلى: Gesetze im Internet (GewO, BGB, StGB, StPO, DSGVO, BewachV)، لوائح DGUV، معايير DIN (مثل DIN 77200).' },
  'about.disclaimerTitle': { de: 'Wichtiger Hinweis', ar: 'تنبيه مهم' },
  'about.disclaimer': { de: 'Keine offizielle IHK-App. Keine Rechtsberatung. Nur Lernmaterial zur Prüfungsvorbereitung. Maßgeblich sind immer die aktuellen Gesetzestexte und die zuständige IHK.', ar: 'ليس تطبيق IHK الرسمي. ليست استشارة قانونية. مواد تعليمية للتحضير للامتحان فقط. المرجع دائماً هو نصوص القوانين الحالية وغرفة IHK المختصة.' },
  'about.offline': { de: 'Funktioniert vollständig offline. Keine Konten, keine Tracker, keine Datenübertragung.', ar: 'يعمل بالكامل بدون إنترنت. لا حسابات، لا تتبع، لا نقل بيانات.' },
  'about.featureQuestions': { de: '1.771 Übungsfragen (12 Sachgebiete)', ar: '1,771 سؤال تدريب (12 مجالاً)' },
  'about.featureOral': { de: '144 mündliche Szenarien', ar: '144 سيناريو شفهي' },
  'about.featureBilingual': { de: 'Deutsch und Arabisch umschaltbar', ar: 'ألماني وعربي مع إمكانية التبديل' },
  'about.featureOffline': { de: 'Offline, ohne Konto, ohne Tracking', ar: 'بدون إنترنت، بدون حساب، بدون تتبع' },
};

export function useLang() {
  const { settings } = useAppState();
  const mode: LangMode = (settings.lang as LangMode) ?? 'both';
  const dir: 'ltr' | 'rtl' = mode === 'ar' ? 'rtl' : 'ltr';
  const langAttr: 'de' | 'ar' = mode === 'ar' ? 'ar' : 'de';
  const locale = mode === 'ar' ? 'ar-EG' : 'de-DE';

  function t(key: string, vars?: Record<string, string | number>): string {
    const entry = dict[key];
    const base = entry ? (mode === 'ar' ? entry.ar : entry.de) : key;
    if (!vars) return base;
    return base.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : String(vars[k])));
  }

  function pick<T>(de: T, ar: T): T {
    return mode === 'ar' ? ar : de;
  }

  function sectionName(s: Pick<SectionMeta, 'nameDe' | 'nameAr'>): string {
    if (mode === 'ar') return s.nameAr;
    return s.nameDe;
  }

  return { mode, t, pick, dir, langAttr, locale, sectionName };
}

export function levelLabel(level: 1 | 2 | 3, mode: LangMode): string {
  const labels = {
    1: { de: 'Grundlagen', ar: 'أساسيات' },
    2: { de: 'Anwendung', ar: 'تطبيق' },
    3: { de: 'Prüfungstiefe', ar: 'عمق الامتحان' },
  } as const;
  return mode === 'ar' ? labels[level].ar : labels[level].de;
}

export { dict };
export default dict;
