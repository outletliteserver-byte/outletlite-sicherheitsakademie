import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, Bar, Pill, Ring } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState, recordAnswer, toggleBookmark } from '../../app/src/store';
import { buildDaily, buildWeekly, buildExam, weakQuestions, wrongQuestions, scoreTask, shuffle } from '../../app/src/lib/study';
import { findQuestion, sections as allSections } from '../../app/src/lib/content';
import { speak, stopSpeaking } from '../../app/src/lib/tts';
import { useLang, levelLabel } from '../i18n';
import { Bilingual } from '../components/Bilingual';
import type { PageCtx } from '../App';
import type { Question } from '../../app/src/types';

type Mode = string;

function pickQuestions(ctx: PageCtx, state: ReturnType<typeof useAppState>, mode: Mode, sectionId?: string): Question[] {
  const pool = ctx.questions;
  if (mode === 'daily') return buildDaily(state, pool, 20);
  if (mode === 'weekly') return buildWeekly(state, ctx.sections, ctx.bySection, 40);
  if (mode === 'weak') return shuffle(weakQuestions(state, pool, 200)).slice(0, 30);
  if (mode === 'wrong') return shuffle(wrongQuestions(state, pool)).slice(0, 30);
  if (mode === 'bookmarks') {
    const list = state.bookmarks.map((id) => findQuestion(id)).filter(Boolean) as Question[];
    return shuffle(list).slice(0, 50);
  }
  if (mode === 'section' && sectionId) {
    const sec = ctx.bySection.get(sectionId) ?? [];
    return shuffle(sec).slice(0, 30);
  }
  return buildDaily(state, pool, 20);
}

function getCorrect(q: Question): number[] {
  return (q.correct ?? q.de.correct ?? []).slice().sort((a, b) => a - b);
}

export function Quiz({ ctx, mode, sectionId }: { ctx: PageCtx; mode: Mode; sectionId?: string }) {
  const state = useAppState();
  const { t, mode: langMode } = useLang();
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => pickQuestions(ctx, state, mode, sectionId), [ctx, mode, sectionId, seed]); // eslint-disable-line
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [questionStartedAt, setQuestionStartedAt] = useState(Date.now());
  const [results, setResults] = useState<{ id: string; correct: boolean; points: number; max: number; selected: number[] }[]>([]);
  const [finished, setFinished] = useState(false);
  const autoSpoke = useRef<string | null>(null);

  const q = questions[index];
  const total = questions.length;
  const correctSet = useMemo(() => new Set(q ? getCorrect(q) : []), [q]);
  const isMulti = q?.type === 'multiple';
  const maxPoints = correctSet.size || 1;

  useEffect(() => { setIndex(0); setSelected([]); setChecked(false); setResults([]); setFinished(false); setStartedAt(Date.now()); setQuestionStartedAt(Date.now()); }, [seed, mode, sectionId]);

  useEffect(() => {
    if (!q || !state.settings.autoSpeak) return;
    if (autoSpoke.current === q.id) return;
    autoSpoke.current = q.id;
    const text = langMode === 'ar' ? q.ar.q : q.de.q;
    speak(text, { rate: state.settings.rate, voiceURI: state.settings.voiceURI || undefined, lang: langMode === 'ar' ? 'ar-SA' : 'de-DE' });
    return () => stopSpeaking();
  }, [q?.id, state.settings.autoSpeak, state.settings.rate, state.settings.voiceURI, langMode]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished || !q) return;
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (!checked) {
        if (e.key >= '1' && e.key <= '4') {
          const idx = Number(e.key) - 1;
          if (idx < q.de.options.length) {
            e.preventDefault();
            toggleOption(idx);
          }
        }
        if (e.key === 'Enter') { e.preventDefault(); doCheck(); }
      } else {
        if (e.key === 'Enter') { e.preventDefault(); doNext(); }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // intentionally no deps to use latest state

  function toggleOption(idx: number) {
    if (checked || !q) return;
    if (isMulti) {
      setSelected((prev) => prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]);
    } else {
      setSelected([idx]);
      // single-choice: auto-check on click
      window.setTimeout(() => {
        setSelected((cur) => {
          // will be checked by effect-like pattern; do manual check
          return cur;
        });
      }, 0);
    }
  }

  function handleOptionClick(idx: number) {
    if (checked || !q) return;
    if (isMulti) {
      setSelected((prev) => prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]);
    } else {
      // single: select and evaluate immediately
      const sel = [idx];
      setSelected(sel);
      const { points, max } = scoreTask(q, sel);
      const ok = points >= Math.ceil(max / 2) && points > 0;
      const secs = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));
      recordAnswer(q.id, points, max, secs);
      setResults((prev) => [...prev, { id: q.id, correct: ok, points, max, selected: sel }]);
      setChecked(true);
    }
  }

  function doCheck() {
    if (checked || !q) return;
    if (selected.length === 0) return;
    const { points, max } = scoreTask(q, selected);
    const ok = points >= Math.ceil(max / 2) && points > 0;
    const secs = Math.max(1, Math.round((Date.now() - questionStartedAt) / 1000));
    recordAnswer(q.id, points, max, secs);
    setResults((prev) => [...prev, { id: q.id, correct: ok, points, max, selected: [...selected] }]);
    setChecked(true);
  }

  function doNext() {
    if (!checked) return;
    stopSpeaking();
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected([]);
      setChecked(false);
      setQuestionStartedAt(Date.now());
    }
  }

  function restart() {
    setSeed((s) => s + 1);
  }

  function restartWrongOnly() {
    const wrongIds = new Set(results.filter((r) => !r.correct).map((r) => r.id));
    const wrongQs = questions.filter((q) => wrongIds.has(q.id));
    if (wrongQs.length === 0) { restart(); return; }
    // quick inline restart by navigating to a special state: easiest to just reset local
    // We'll handle by setting a local override.
    setOverrideQuestions(shuffle(wrongQs));
  }

  const [overrideQuestions, setOverrideQuestions] = useState<Question[] | null>(null);
  const activeQuestions = overrideQuestions ?? questions;
  const activeQ = overrideQuestions ? overrideQuestions[Math.min(index, overrideQuestions.length - 1)] : q;
  const activeTotal = activeQuestions.length;

  // When override is set, reset flow
  useEffect(() => {
    if (overrideQuestions) {
      setIndex(0); setSelected([]); setChecked(false); setResults([]); setFinished(false); setStartedAt(Date.now()); setQuestionStartedAt(Date.now());
    }
  }, [overrideQuestions]);

  const displayQ = overrideQuestions ? activeQ : q;
  const displayTotal = overrideQuestions ? activeTotal : total;
  const displayIndex = index;
  const displayCorrectSet = useMemo(() => new Set(displayQ ? getCorrect(displayQ) : []), [displayQ]);
  const displayIsMulti = displayQ?.type === 'multiple';

  const title =
    mode === 'daily' ? t('quiz.daily') :
    mode === 'weekly' ? t('quiz.weekly') :
    mode === 'weak' ? t('quiz.weak') :
    mode === 'wrong' ? t('quiz.wrong') :
    mode === 'bookmarks' ? t('quiz.bookmarks') :
    mode === 'section' ? (allSections.find((s) => s.id === sectionId)?.nameDe ?? t('quiz.section')) :
    t('quiz.section');

  if (displayTotal === 0) {
    return (
      <div className="page">
        <button className="btn btn-ghost back-btn" onClick={() => navigate('#/learn')}><Icon name="back" size={18} /> {t('common.back')}</button>
        <div className="empty-block" style={{ marginTop: 24 }}>
          <Icon name="info" size={28} />
          <p>{t('common.empty')}</p>
          <button className="btn btn-secondary" onClick={() => navigate('#/learn')}>{t('nav.learn')}</button>
        </div>
      </div>
    );
  }

  if (finished) {
    const pointsSum = results.reduce((a, r) => a + r.points, 0);
    const maxSum = results.reduce((a, r) => a + r.max, 0);
    const pct = maxSum ? pointsSum / maxSum : 0;
    const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const wrongCount = results.filter((r) => !r.correct).length;
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <p className="eyebrow">{title}</p>
            <h1 className="page-title">{t('quiz.result')}</h1>
          </div>
        </div>
        <div className="grid-2">
          <section className="card card-accent result-card">
            <Ring value={pct} size={120} label={`${Math.round(pct * 100)}%`} sub={t('quiz.score')} />
            <div className="result-stats">
              <div className="result-stat"><strong>{pointsSum}/{maxSum}</strong><span className="muted small">{t('common.points')}</span></div>
              <div className="result-stat"><strong>{formatDuration(duration)}</strong><span className="muted small">{t('common.duration')}</span></div>
              <div className="result-stat"><strong className="good">{results.filter(r => r.correct).length}</strong><span className="muted small">{t('common.correct')}</span></div>
              <div className="result-stat"><strong className="bad">{wrongCount}</strong><span className="muted small">{t('common.wrong')}</span></div>
            </div>
            <div className="actions">
              {wrongCount > 0 && <button className="btn btn-primary" onClick={restartWrongOnly}><Icon name="refresh" size={18} /> {t('common.repeatWrong')}</button>}
              <button className="btn btn-secondary" onClick={() => { setOverrideQuestions(null); restart(); }}>{t('common.retry')}</button>
              <button className="btn btn-ghost" onClick={() => navigate('#/learn')}>{t('common.back')}</button>
            </div>
          </section>
          <section className="card">
            <h2 className="card-title">{t('quiz.review')}</h2>
            <div className="review-list">
              {results.map((r, i) => {
                const rq = findQuestion(r.id);
                return (
                  <div key={r.id + '-' + i} className={`review-row ${r.correct ? 'ok' : 'bad'}`}>
                    <span className={`review-dot ${r.correct ? 'ok' : 'bad'}`} aria-hidden="true" />
                    <span className="review-num">{i + 1}</span>
                    <span className="review-text">{rq ? (langMode === 'ar' ? rq.ar.q : rq.de.q).slice(0, 80) : r.id}</span>
                    <span className="review-score muted small">{r.points}/{r.max}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (!displayQ) return null;

  const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const progress = displayTotal ? (displayIndex + (checked ? 1 : 0)) / displayTotal : 0;

  return (
    <div className="page quiz-page">
      <div className="quiz-topbar">
        <button className="btn btn-ghost back-btn" onClick={() => { stopSpeaking(); navigate('#/learn'); }}>
          <Icon name="back" size={18} /> {t('common.back')}
        </button>
        <div className="quiz-meta">
          <Pill tone="neutral">{title}</Pill>
          <Pill tone="gold">L{displayQ.level} Â· {levelLabel(displayQ.level, langMode)}</Pill>
        </div>
      </div>

      <div className="quiz-progress">
        <div className="quiz-progress-head">
          <span className="muted small">{t('common.question')} {displayIndex + 1} {t('common.of')} {displayTotal}</span>
          <span className="muted small">{Math.round(progress * 100)}%</span>
        </div>
        <Bar value={(displayIndex + (checked ? 1 : 0)) / displayTotal} />
      </div>

      <section className="card quiz-card">
        <div className="question-head">
          <div className="question-id muted small">{displayQ.id} Â· {displayQ.section.toUpperCase()}</div>
          <div className="question-actions">
            <button className="icon-btn" onClick={() => { const text = langMode === 'ar' ? displayQ.ar.q : displayQ.de.q; speak(text, { rate: state.settings.rate, voiceURI: state.settings.voiceURI || undefined, lang: langMode === 'ar' ? 'ar-SA' : 'de-DE' }); }} aria-label={t('common.speak')} title={t('common.speak')}>
              <Icon name="speaker" size={18} />
            </button>
            <button className={`icon-btn ${state.bookmarks.includes(displayQ.id) ? 'active-gold' : ''}`} onClick={() => toggleBookmark(displayQ.id)} aria-label={state.bookmarks.includes(displayQ.id) ? t('common.removeBookmark') : t('common.bookmark')} title={state.bookmarks.includes(displayQ.id) ? t('common.bookmarked') : t('common.bookmark')}>
              <Icon name={state.bookmarks.includes(displayQ.id) ? 'starFill' : 'star'} size={18} />
            </button>
          </div>
        </div>

        <Bilingual de={displayQ.de.q} ar={displayQ.ar.q} as="h2" className="question-text" />

        <p className="muted small" style={{ marginTop: 10 }}>
          {displayIsMulti ? t('quiz.selectMulti') : t('quiz.selectOne')}
        </p>

        <div className="options" role={displayIsMulti ? 'group' : 'radiogroup'} aria-label={t('common.answer')}>
          {displayQ.de.options.map((optDe, idx) => {
            const optAr = displayQ.ar.options[idx] ?? '';
            const isSelected = selected.includes(idx);
            const isCorrect = displayCorrectSet.has(idx);
            let cls = 'option';
            if (checked) {
              if (isCorrect) cls += ' correct';
              else if (isSelected) cls += ' wrong';
              else cls += ' dim';
            } else if (isSelected) {
              cls += ' selected';
            }
            return (
              <button
                key={idx}
                className={cls}
                onClick={() => handleOptionClick(idx)}
                disabled={checked && !displayIsMulti}
                aria-pressed={displayIsMulti ? isSelected : undefined}
                aria-checked={!displayIsMulti ? isSelected : undefined}
                role={displayIsMulti ? 'checkbox' : 'radio'}
              >
                <span className="option-letter" aria-hidden="true">{optionLetters[idx]}</span>
                <span className="option-body">
                  <span className="option-de" lang="de">{optDe}</span>
                  {langMode !== 'de' && <span className="option-ar" lang="ar" dir="rtl">{optAr}</span>}
                </span>
                {checked && isCorrect && <Icon name="check" size={18} className="option-mark good" />}
                {checked && !isCorrect && isSelected && <Icon name="close" size={18} className="option-mark bad" />}
              </button>
            );
          })}
        </div>

        {!checked && displayIsMulti && (
          <div className="actions" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={doCheck} disabled={selected.length === 0}>
              {t('quiz.check')}
            </button>
          </div>
        )}

        {checked && (
          <div className={`feedback ${results[results.length - 1]?.correct ? 'feedback-ok' : 'feedback-bad'}`} aria-live="polite">
            <div className="feedback-head">
              <Icon name={results[results.length - 1]?.correct ? 'check' : 'close'} size={20} />
              <strong>
                {results[results.length - 1]?.correct ? t('common.correct') : (results[results.length - 1]?.points ?? 0) > 0 ? t('common.partly') : t('common.wrong')}
              </strong>
              <span className="muted small" style={{ marginInlineStart: 'auto' }}>
                {results[results.length - 1]?.points ?? 0}/{results[results.length - 1]?.max ?? 0} {t('common.points')}
              </span>
            </div>

            <div className="explain-block">
              <p className="explain-label">{t('common.explanation')}</p>
              <Bilingual de={displayQ.de.explanation} ar={displayQ.ar.explanation} as="div" className="explain-text" />
            </div>

            {displayQ.de.ref && (
              <div className="ref-block">
                <span className="ref-label">{t('common.reference')}:</span>{' '}
                <span className="ref-text">{displayQ.de.ref}</span>
              </div>
            )}

            <div className="actions" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={doNext}>
                {displayIndex + 1 >= displayTotal ? t('common.finish') : t('common.next')}
                <Icon name="chevron" size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="muted small keyboard-hint">Tastatur: 1-4 wÃ¤hlen, Enter bestÃ¤tigen/weiter.</p>
    </div>
  );
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s}s`;
}

