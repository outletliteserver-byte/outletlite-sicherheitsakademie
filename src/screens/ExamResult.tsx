import { useMemo } from 'react';
import { Icon, Ring, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState } from '../../app/src/store';
import { findQuestion, sections as allSections } from '../../app/src/lib/content';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function ExamResultScreen({ ctx, resultId }: { ctx: PageCtx; resultId: string }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const result = state.exams.find((e) => e.id === resultId) ?? state.exams[0];

  if (!result) {
    return (
      <div className="page">
        <div className="empty-block" style={{ marginTop: 24 }}>
          <p>{t('common.empty')}</p>
          <button className="btn btn-primary" onClick={() => navigate('#/exam')}>{t('exam.start')}</button>
        </div>
      </div>
    );
  }

  const pct = result.percent / 100;
  const wrong = result.wrongIds.map((id) => findQuestion(id)).filter(Boolean);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('result.title')}</p>
          <h1 className="page-title">{result.passed ? t('common.passed') : t('common.failed')}</h1>
          <p className="page-sub">{new Date(result.finishedAt).toLocaleString(mode === 'ar' ? 'ar-EG' : 'de-DE')}</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card card-accent result-card">
          <Ring value={pct} size={130} label={`${result.percent}%`} sub={t('quiz.score')} />
          <div className="result-stats">
            <div className="result-stat"><strong>{result.points}/{result.maxPoints}</strong><span className="muted small">{t('common.points')}</span></div>
            <div className="result-stat"><strong>{formatDuration(result.durationSec)}</strong><span className="muted small">{t('common.duration')}</span></div>
            <div className="result-stat">
              <strong className={result.passed ? 'good' : 'bad'}>{result.passed ? t('common.passed') : t('common.failed')}</strong>
              <span className="muted small">{t('result.passAt')}</span>
            </div>
          </div>
          <div className="actions">
            <button className="btn btn-primary" onClick={() => navigate('#/exam')}><Icon name="refresh" size={18} /> {t('result.retryExam')}</button>
            <button className="btn btn-ghost" onClick={() => navigate('#/')}>{t('result.backHome')}</button>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('result.perSection')}</h2>
          <div className="per-section-list">
            {allSections.filter((s) => result.perSection[s.id]).map((s) => {
              const ps = result.perSection[s.id];
              const ratio = ps.max ? ps.points / ps.max : 0;
              return (
                <div key={s.id} className="per-section-row">
                  <div className="per-section-head">
                    <span className="per-section-name">{mode === 'ar' ? s.nameAr : s.nameDe}</span>
                    <span className="muted small">{ps.points}/{ps.max}</span>
                  </div>
                  <Bar value={ratio} tone={ratio >= 0.5 ? 'green' : 'red'} />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="section-block">
        <div className="section-block-head">
          <h2 className="section-title">{t('result.wrongQuestions')}</h2>
          <span className="muted">{wrong.length}</span>
        </div>
        {wrong.length === 0 ? (
          <div className="card"><p className="good">{t('common.correct')} – 100%</p></div>
        ) : (
          <div className="review-list card">
            {wrong.slice(0, 60).map((q) => q && (
              <button key={q.id} className="review-row bad" onClick={() => navigate(`#/section/${q.section}`)}>
                <span className="review-dot bad" aria-hidden="true" />
                <span className="review-num">{q.section.toUpperCase()}</span>
                <span className="review-text">{mode === 'ar' ? q.ar.q : q.de.q}</span>
                <Icon name="chevron" size={16} className="muted" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}
