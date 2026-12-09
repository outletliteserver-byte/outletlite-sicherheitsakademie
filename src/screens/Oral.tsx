import { useEffect, useMemo, useState } from 'react';
import { Icon, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState, rateOral, addOralResult } from '../../app/src/store';
import { speak, stopSpeaking } from '../../app/src/lib/tts';
import { useLang } from '../i18n';
import { Bilingual } from '../components/Bilingual';
import type { PageCtx } from '../App';
import type { OralScenario } from '../../app/src/types';

export function OralScreen({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<{ scenarioId: string; rating: 0 | 1 | 2 | 3 }[]>([]);
  const [finished, setFinished] = useState(false);

  const scenarios = useMemo(() => {
    const list = sectionFilter === 'all' ? ctx.oral : ctx.oral.filter((s) => s.section === sectionFilter);
    return list;
  }, [ctx.oral, sectionFilter]);

  useEffect(() => { setIndex(0); setRevealed(false); setRatings([]); setFinished(false); }, [sectionFilter]);

  const s = scenarios[index];
  const total = scenarios.length;

  function doRate(r: 0 | 1 | 2 | 3) {
    if (!s) return;
    rateOral(s.id, r);
    setRatings((prev) => {
      const next = prev.filter((x) => x.scenarioId !== s.id);
      next.push({ scenarioId: s.id, rating: r });
      return next;
    });
  }

  function next() {
    stopSpeaking();
    if (index + 1 >= total) {
      const scored = ratings.reduce((a, r) => a + r.rating, 0);
      const max = ratings.length * 3;
      addOralResult({ scored, total: max, ratings });
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  }

  function restart() {
    setIndex(0); setRevealed(false); setRatings([]); setFinished(false);
  }

  if (finished) {
    const scored = ratings.reduce((a, r) => a + r.rating, 0);
    const max = ratings.length * 3;
    const pct = max ? scored / max : 0;
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <p className="eyebrow">{t('oral.title')}</p>
            <h1 className="page-title">{t('oral.summary')}</h1>
          </div>
        </div>
        <section className="card card-accent" style={{ maxWidth: 700 }}>
          <div className="result-stats">
            <div className="result-stat"><strong>{Math.round(pct * 100)}%</strong><span className="muted small">{t('quiz.score')}</span></div>
            <div className="result-stat"><strong>{scored}/{max}</strong><span className="muted small">{t('common.points')}</span></div>
            <div className="result-stat"><strong>{ratings.length}</strong><span className="muted small">{t('oral.scenarios')}</span></div>
          </div>
          <Bar value={pct} />
          <div className="actions" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" onClick={restart}><Icon name="refresh" size={18} /> {t('common.retry')}</button>
            <button className="btn btn-ghost" onClick={() => navigate('#/')}>{t('common.back')}</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('nav.oral')}</p>
          <h1 className="page-title">{t('oral.title')}</h1>
          <p className="page-sub">{t('oral.subtitle')}</p>
        </div>
      </div>

      <div className="filter-row" style={{ marginBottom: 16 }}>
        <button className={`chip ${sectionFilter === 'all' ? 'active' : ''}`} onClick={() => setSectionFilter('all')}>{t('common.all')}</button>
        {ctx.sections.filter((sec) => ctx.oral.some((o) => o.section === sec.id)).map((sec) => (
          <button key={sec.id} className={`chip ${sectionFilter === sec.id ? 'active' : ''}`} onClick={() => setSectionFilter(sec.id)}>
            {sec.short}
          </button>
        ))}
      </div>

      {!s ? (
        <div className="empty-block card"><p>{t('common.empty')}</p></div>
      ) : (
        <section className="card quiz-card">
          <div className="question-head">
            <div className="question-id muted small">{t('oral.scenarios')} {index + 1} / {total} · {s.section.toUpperCase()}</div>
            <div className="question-actions">
              <Pill tone="gold">L{s.level}</Pill>
              <button className="icon-btn" aria-label={t('common.speak')} onClick={() => speak(mode === 'ar' ? s.questionAr : s.question, { rate: state.settings.rate, voiceURI: state.settings.voiceURI || undefined, lang: mode === 'ar' ? 'ar-SA' : 'de-DE' })}>
                <Icon name="speaker" size={18} />
              </button>
            </div>
          </div>

          <div className="oral-block">
            <p className="explain-label">{t('oral.situation')}</p>
            <Bilingual de={s.situation} ar={s.situationAr} as="div" className="explain-text" />
          </div>

          <div className="oral-block">
            <p className="explain-label">{t('oral.question')}</p>
            <Bilingual de={s.question} ar={s.questionAr} as="h2" className="question-text" />
          </div>

          {!revealed ? (
            <div className="actions" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => setRevealed(true)}>{t('common.showAnswer')}</button>
            </div>
          ) : (
            <div className="feedback feedback-neutral" style={{ marginTop: 16 }}>
              <div className="oral-block">
                <p className="explain-label">{t('oral.expected')}</p>
                <ul className="plain-list">
                  {s.expected.map((e, i) => (
                    <li key={i}>
                      <span lang="de">{e}</span>
                      {mode !== 'de' && s.expectedAr[i] && <span className="bi-ar-block" lang="ar" dir="rtl">{s.expectedAr[i]}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="oral-block">
                <p className="explain-label">{t('oral.criteria')}</p>
                <ul className="plain-list">
                  {s.criteria.map((c, i) => (
                    <li key={i}>
                      <span lang="de">{c}</span>
                      {mode !== 'de' && s.criteriaAr[i] && <span className="bi-ar-block" lang="ar" dir="rtl">{s.criteriaAr[i]}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              {s.ref && <div className="ref-block"><span className="ref-label">{t('common.reference')}:</span> <span className="ref-text">{s.ref}</span></div>}

              <div className="oral-rate">
                <p className="explain-label">{t('oral.selfRate')}</p>
                <div className="rate-row">
                  {([0, 1, 2, 3] as const).map((r) => {
                    const labels = [t('oral.rate0'), t('oral.rate1'), t('oral.rate2'), t('oral.rate3')];
                    const active = ratings.find((x) => x.scenarioId === s.id)?.rating === r;
                    return (
                      <button key={r} className={`chip ${active ? 'active' : ''}`} onClick={() => doRate(r)}>
                        {r} – {labels[r]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="actions" style={{ marginTop: 16 }}>
                <button className="btn btn-primary" onClick={next} disabled={!ratings.find((x) => x.scenarioId === s.id)}>
                  {index + 1 >= total ? t('common.finish') : t('oral.next')}
                  <Icon name="chevron" size={18} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
