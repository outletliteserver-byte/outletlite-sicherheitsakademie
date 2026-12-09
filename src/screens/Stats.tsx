import { useMemo } from 'react';
import { Icon, Ring, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState } from '../../app/src/store';
import { overall, sectionProgress } from '../../app/src/lib/study';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function Stats({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const ov = useMemo(() => overall(state, ctx.questions), [state, ctx.questions]);

  const dayKeys = useMemo(() => {
    const keys: string[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
    return keys;
  }, []);

  const maxAnswered = Math.max(1, ...dayKeys.map((k) => state.dayLog[k]?.answered ?? 0));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('nav.stats')}</p>
          <h1 className="page-title">{t('stats.title')}</h1>
        </div>
      </div>

      <div className="grid-2">
        <section className="card card-accent">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('stats.overall')}</h2>
              <p className="muted">{ctx.questions.length} {t('common.questions')}</p>
            </div>
            <Ring value={ov.coverage} size={100} label={`${Math.round(ov.coverage * 100)}%`} sub={t('common.coverage')} />
          </div>
          <div className="stat-row">
            <div className="stat-chip"><div><div className="stat-chip-value">{Math.round(ov.accuracy * 100)}%</div><div className="stat-chip-label">{t('common.accuracy')}</div></div></div>
            <div className="stat-chip"><div><div className="stat-chip-value">{ov.mastered}</div><div className="stat-chip-label">{t('common.mastered')}</div></div></div>
            <div className="stat-chip"><div><div className="stat-chip-value">{Object.keys(state.records).length}</div><div className="stat-chip-label">{t('common.seen')}</div></div></div>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('stats.activity')}</h2>
          <div className="activity-chart" aria-label={t('stats.activity')}>
            {dayKeys.map((k) => {
              const v = state.dayLog[k]?.answered ?? 0;
              const h = Math.max(4, Math.round((v / maxAnswered) * 100));
              const label = k.slice(5);
              return (
                <div key={k} className="activity-col" title={`${label}: ${v}`}>
                  <div className="activity-bar-wrap">
                    <div className="activity-bar" style={{ height: `${h}%` }} />
                  </div>
                  <span className="activity-label">{label.slice(3)}</span>
                </div>
              );
            })}
          </div>
          <p className="muted small" style={{ marginTop: 8 }}>{t('stats.questionsAnswered')}: {dayKeys.reduce((a, k) => a + (state.dayLog[k]?.answered ?? 0), 0)}</p>
        </section>
      </div>

      <section className="section-block">
        <h2 className="section-title">{t('stats.bySection')}</h2>
        <div className="list card">
          {ctx.sections.map((s) => {
            const qs = ctx.bySection.get(s.id) ?? [];
            const prog = sectionProgress(state, qs);
            const acc = prog.seen ? prog.correct / prog.seen : 0;
            return (
              <button key={s.id} className="list-row-main stat-section-row" onClick={() => navigate(`#/section/${s.id}`)}>
                <span className="section-icon"><Icon name={s.icon} size={18} /></span>
                <div className="list-row-body">
                  <div className="list-row-title">
                    <span>{mode === 'ar' ? s.nameAr : s.nameDe}</span>
                    <span className="muted small">{prog.seen}/{prog.total} · {Math.round(acc * 100)}%</span>
                  </div>
                  <Bar value={prog.ratio} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2 className="card-title">{t('stats.exams')}</h2>
          {state.exams.length === 0 ? <p className="muted">{t('stats.noExams')}</p> : (
            <div className="history-list">
              {state.exams.slice(0, 8).map((ex) => (
                <button key={ex.id} className="history-row" onClick={() => navigate(`#/exam-result/${ex.id}`)}>
                  <span className={`badge ${ex.passed ? 'badge-pass' : 'badge-fail'}`}>{ex.passed ? t('common.passed') : t('common.failed')}</span>
                  <span className="history-score">{ex.percent}%</span>
                  <span className="muted small">{ex.points}/{ex.maxPoints}</span>
                  <span className="muted small">{new Date(ex.finishedAt).toLocaleDateString(mode === 'ar' ? 'ar-EG' : 'de-DE')}</span>
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="card">
          <h2 className="card-title">{t('stats.oral')}</h2>
          {state.oralResults.length === 0 ? <p className="muted">{t('stats.noOral')}</p> : (
            <div className="history-list">
              {state.oralResults.slice(0, 8).map((o) => {
                const max = o.ratings.length * 3;
                const scored = o.ratings.reduce((a, r) => a + r.rating, 0);
                const pct = max ? Math.round((scored / max) * 100) : 0;
                return (
                  <div key={o.id} className="history-row">
                    <span className={`badge ${o.passed ? 'badge-pass' : 'badge-fail'}`}>{o.passed ? t('common.passed') : t('common.failed')}</span>
                    <span className="history-score">{pct}%</span>
                    <span className="muted small">{o.ratings.length} {t('oral.scenarios')}</span>
                    <span className="muted small">{new Date(o.finishedAt).toLocaleDateString(mode === 'ar' ? 'ar-EG' : 'de-DE')}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
