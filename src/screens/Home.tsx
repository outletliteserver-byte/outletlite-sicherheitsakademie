import { useMemo } from 'react';
import { Icon, Ring, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState } from '../../app/src/store';
import { overall, streakDays, sectionProgress, todayStats as getTodayStats } from '../../app/src/lib/study';
import { useLang } from '../i18n';
import { BilingualText } from '../components/Bilingual';
import type { PageCtx } from '../App';

export function Home({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const today = getTodayStats(state);
  const streak = streakDays(state);
  const ov = useMemo(() => overall(state, ctx.questions), [state, ctx.questions]);
  const track = (state.settings as any).track === 'unterrichtung' ? 'unterrichtung' : 'sachkunde';

  const goalPct = state.settings.dailyGoal > 0 ? Math.min(1, today.answered / state.settings.dailyGoal) : 0;

  const continueSection = useMemo(() => {
    let secBest: { id: string; last: number } | null = null;
    for (const s of ctx.sections) {
      const qs = ctx.bySection.get(s.id) ?? [];
      let last = 0;
      for (const q of qs) {
        const r = state.records[q.id];
        if (r && r.last > last) last = r.last;
      }
      if (last > 0 && (!secBest || last > secBest.last)) secBest = { id: s.id, last };
    }
    return ctx.sections.find((s) => s.id === secBest?.id) ?? null;
  }, [state.records, ctx.sections, ctx.bySection]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{track === 'unterrichtung' ? 'Kleiner §34a-Schein' : 'Großer §34a-Schein'}</p>
          <h1 className="page-title">{track === 'unterrichtung' ? 'Unterrichtung §34a GewO' : 'Sachkundeprüfung §34a GewO'}</h1>
          <p className="page-sub">
            {track === 'unterrichtung'
              ? 'Lernen und Wissenskontrolle für die Unterrichtung nach §34a GewO. Deutsch ist Prüfungssprache, Arabisch unterstützt das Verständnis.'
              : 'Lernen und Prüfungsvorbereitung für die Sachkundeprüfung im Bewachungsgewerbe. Deutsch ist Prüfungssprache, Arabisch unterstützt das Verständnis.'}
          </p>
        </div>
        <div className="offline-badge" aria-label={t('app.offline')}>
          <span className="dot" /> {t('app.offline')}
        </div>
      </div>

      <div className="grid-2 hero-grid">
        <section className="card card-accent">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('home.dailyGoal')}</h2>
              <p className="muted">{today.answered} / {state.settings.dailyGoal} {t('common.questions')}</p>
            </div>
            <Ring value={goalPct} size={92} label={`${Math.round(goalPct * 100)}%`} sub={t('common.today')} />
          </div>
          <div className="stat-row">
            <StatChip icon="flameStreak" label={t('common.streak')} value={`${streak} ${t('common.days')}`} />
            <StatChip icon="target" label={t('common.accuracy')} value={`${Math.round(ov.accuracy * 100)}%`} />
            <StatChip icon="check" label={t('common.coverage')} value={`${Math.round(ov.coverage * 100)}%`} />
          </div>
          <div className="actions">
            <button className="btn btn-primary" onClick={() => navigate('#/quiz/daily')}>
              <Icon name="play" size={18} /> {t('home.startDaily')}
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('#/exam')}>
              <Icon name="exam" size={18} /> {t('home.startExam')}
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('#/oral')}>
              <Icon name="oral" size={18} /> {t('home.startOral')}
            </button>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('home.continue')}</h2>
              <p className="muted">
                {continueSection ? <BilingualText de={continueSection.nameDe} ar={continueSection.nameAr} /> : t('home.continueEmpty')}
              </p>
            </div>
            <Icon name="book" size={24} className="muted-icon" />
          </div>
          {continueSection ? (
            <ContinueCard section={continueSection} ctx={ctx} />
          ) : (
            <div className="empty-block">
              <p>{t('home.continueEmpty')}</p>
              <button className="btn btn-secondary" onClick={() => navigate('#/learn')}>{t('nav.learn')}</button>
            </div>
          )}
          <div className="meta-row">
            <Pill tone="gold">{ov.mastered} {t('common.mastered')}</Pill>
            <Pill tone="neutral">{Object.keys(state.records).length} / {ctx.questions.length} {t('common.seen')}</Pill>
          </div>
        </section>
      </div>

      <section className="section-block">
        <div className="section-block-head">
          <h2 className="section-title">{t('home.sections')}</h2>
          <span className="muted">{ctx.sections.length} {t('common.section')}</span>
        </div>
        <div className="section-grid">
          {ctx.sections.map((s) => {
            const qs = ctx.bySection.get(s.id) ?? [];
            const prog = sectionProgress(state, qs);
            return (
              <button key={s.id} className="section-card" onClick={() => navigate(`#/section/${s.id}`)}>
                <div className="section-card-top">
                  <span className="section-icon"><Icon name={s.icon} size={22} /></span>
                  <span className="section-count">{s.count}</span>
                </div>
                <div className="section-card-name">
                  <span className="section-de">{s.nameDe}</span>
                  {mode !== 'de' && <span className="section-ar" dir="rtl" lang="ar">{s.nameAr}</span>}
                </div>
                <Bar value={prog.ratio} />
                <div className="section-card-meta">
                  <span className="muted small">{prog.seen}/{prog.total}</span>
                  <span className="muted small">{Math.round(prog.ratio * 100)}%</span>
                </div>
                <div className="level-chips">
                  {([1, 2, 3] as const).map((lv) => (
                    <span key={lv} className="level-chip">L{lv}: {qs.filter((q) => q.level === lv).length}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatChip({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="stat-chip">
      <Icon name={icon} size={18} className="stat-chip-icon" />
      <div>
        <div className="stat-chip-value">{value}</div>
        <div className="stat-chip-label">{label}</div>
      </div>
    </div>
  );
}

function ContinueCard({ section, ctx }: { section: PageCtx['sections'][number]; ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const qs = ctx.bySection.get(section.id) ?? [];
  const prog = sectionProgress(state, qs);
  return (
    <div className="continue-card">
      <div className="continue-top">
        <span className="section-icon"><Icon name={section.icon} size={20} /></span>
        <div style={{ flex: 1 }}>
          <div className="continue-name">{mode === 'ar' ? section.nameAr : section.nameDe}</div>
          <div className="muted small">{prog.seen}/{prog.total} {t('common.questions')}</div>
        </div>
        <strong className="gold">{Math.round(prog.ratio * 100)}%</strong>
      </div>
      <Bar value={prog.ratio} />
      <button className="btn btn-primary btn-sm" onClick={() => navigate(`#/quiz/section/${section.id}`)}>
        {t('common.continue')}
      </button>
    </div>
  );
}
