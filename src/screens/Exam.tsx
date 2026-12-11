import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState, addExam } from '../../app/src/store';
import { buildExam, scoreTask } from '../../app/src/lib/study';
import { useLang, levelLabel } from '../i18n';
import { Bilingual } from '../components/Bilingual';
import type { PageCtx } from '../App';
import type { Question, ExamResult } from '../../app/src/types';

const EXAM_SIZE_SACHKUNDE = 82;
const EXAM_MINUTES_SACHKUNDE = 90;
const EXAM_SIZE_UNTERRICHTUNG = 40;
const EXAM_MINUTES_UNTERRICHTUNG = 45;

function getCorrect(q: Question): number[] {
  return (q.correct ?? q.de.correct ?? []).slice().sort((a, b) => a - b);
}

export function Exam({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode: langMode } = useLang();
  const [phase, setPhase] = useState<'intro' | 'run'>('intro');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const track = ((state.settings as any).track === 'unterrichtung') ? 'unterrichtung' : 'sachkunde';
  const EXAM_SIZE = track === 'unterrichtung' ? EXAM_SIZE_UNTERRICHTUNG : EXAM_SIZE_SACHKUNDE;
  const EXAM_MINUTES = track === 'unterrichtung' ? EXAM_MINUTES_UNTERRICHTUNG : EXAM_MINUTES_SACHKUNDE;
  const [remaining, setRemaining] = useState(EXAM_MINUTES * 60);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const timerRef = useRef<number | null>(null);

  const start = () => {
    const qs = buildExam(state, ctx.sections, ctx.bySection, EXAM_SIZE);
    setQuestions(qs);
    setAnswers({});
    setFlagged(new Set());
    setIndex(0);
    setRemaining(EXAM_MINUTES * 60);
    setStartedAt(Date.now());
    setPhase('run');
  };

  useEffect(() => {
    if (phase !== 'run') return;
    timerRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(timerRef.current!);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [phase]);

  const submittedRef = useRef(false);
  useEffect(() => {
    if (phase === 'run' && remaining === 0 && !submittedRef.current) {
      submittedRef.current = true;
      submit(true);
    }
  }, [remaining, phase]); // eslint-disable-line

  function submit(auto = false) {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const perSection: Record<string, { points: number; max: number }> = {};
    let points = 0;
    let maxPoints = 0;
    const wrongIds: string[] = [];
    for (const q of questions) {
      const sel = answers[q.id] ?? [];
      const sc = scoreTask(q, sel);
      points += sc.points;
      maxPoints += sc.max;
      const ps = perSection[q.section] ?? { points: 0, max: 0 };
      ps.points += sc.points;
      ps.max += sc.max;
      perSection[q.section] = ps;
      if (sc.points < sc.max) wrongIds.push(q.id);
    }
    const percent = maxPoints ? Math.round((points / maxPoints) * 100) : 0;
    const result: ExamResult = {
      id: `ex-${Date.now()}`,
      kind: 'written',
      finishedAt: Date.now(),
      points,
      maxPoints,
      percent,
      passed: percent >= 50,
      durationSec: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      perSection,
      wrongIds,
    };
    addExam(result);
    navigate(`#/exam-result/${result.id}`);
  }

  function toggleFlag(id: string) {
    setFlagged((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  function setAnswer(q: Question, idx: number) {
    const cur = answers[q.id] ?? [];
    const isMulti = q.type === 'multiple';
    const next = isMulti ? (cur.includes(idx) ? cur.filter((i) => i !== idx) : [...cur, idx]) : [idx];
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
  }

  if (phase === 'intro') {
    const title = track === 'unterrichtung' ? 'Wissenskontrolle (Unterrichtung)' : t('exam.title');
    const subtitle = track === 'unterrichtung'
      ? `${EXAM_SIZE} Aufgaben, ${EXAM_MINUTES} Minuten. Übung zur Wissenskontrolle für die Unterrichtung nach §34a GewO – keine offizielle IHK-Sachkundeprüfung.`
      : t('exam.subtitle');
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <p className="eyebrow">{t('nav.exam')}</p>
            <h1 className="page-title">{title}</h1>
            <p className="page-sub">{subtitle}</p>
          </div>
        </div>
        <section className="card card-accent" style={{ maxWidth: 760 }}>
          <h2 className="card-title">{t('exam.title')}</h2>
          <ul className="check-list">
            <li><Icon name="check" size={16} /> 82 {t('common.questions')} Â· {t('exam.subtitle')}</li>
            <li><Icon name="clock" size={16} /> 90 {t('common.minutes')}</li>
            <li><Icon name="target" size={16} /> {t('result.passAt')}</li>
          </ul>
          <p className="muted small" style={{ marginTop: 12 }}>{t('exam.disclaimer')}</p>
          <div className="actions" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" onClick={start}><Icon name="play" size={18} /> {t('exam.start')}</button>
          </div>
        </section>
      </div>
    );
  }

  const q = questions[index];
  if (!q) return null;
  const selected = answers[q.id] ?? [];
  const isMulti = q.type === 'multiple';
  const answeredCount = Object.keys(answers).length;
  const mm = Math.floor(remaining / 60);
  const ss = remaining % 60;
  const timeDanger = remaining <= 5 * 60;
  const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="page quiz-page">
      <div className="exam-topbar">
        <div className="exam-timer" aria-live="polite">
          <Icon name="clock" size={18} />
          <span className={timeDanger ? 'time-danger' : ''}>{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</span>
          <span className="muted small">{t('exam.remaining')}</span>
        </div>
        <div className="exam-meta">
          <Pill tone="neutral">{answeredCount}/{questions.length} {t('exam.answered')}</Pill>
          <button className="btn btn-primary btn-sm" onClick={() => setShowConfirm(true)}>{t('exam.submit')}</button>
        </div>
      </div>

      <div className="exam-layout">
        <section className="card quiz-card exam-question">
          <div className="question-head">
            <div className="question-id muted small">{t('common.question')} {index + 1} / {questions.length} Â· {q.section.toUpperCase()}</div>
            <div className="question-actions">
              <Pill tone="gold">L{q.level}</Pill>
              <button className={`icon-btn ${flagged.has(q.id) ? 'active-gold' : ''}`} onClick={() => toggleFlag(q.id)} aria-label={flagged.has(q.id) ? t('exam.unflag') : t('exam.flag')} title={flagged.has(q.id) ? t('exam.unflag') : t('exam.flag')}>
                <Icon name={flagged.has(q.id) ? 'starFill' : 'star'} size={18} />
              </button>
            </div>
          </div>
          <Bilingual de={q.de.q} ar={q.ar.q} as="h2" className="question-text" />
          <p className="muted small" style={{ marginTop: 10 }}>{isMulti ? t('quiz.selectMulti') : t('quiz.selectOne')}</p>
          <div className="options" role={isMulti ? 'group' : 'radiogroup'}>
            {q.de.options.map((optDe, idx) => {
              const optAr = q.ar.options[idx] ?? '';
              const isSelected = selected.includes(idx);
              return (
                <button key={idx} className={`option ${isSelected ? 'selected' : ''}`} onClick={() => setAnswer(q, idx)} aria-pressed={isMulti ? isSelected : undefined} aria-checked={!isMulti ? isSelected : undefined} role={isMulti ? 'checkbox' : 'radio'}>
                  <span className="option-letter" aria-hidden="true">{optionLetters[idx]}</span>
                  <span className="option-body">
                    <span className="option-de" lang="de">{optDe}</span>
                    {langMode !== 'de' && <span className="option-ar" lang="ar" dir="rtl">{optAr}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="actions" style={{ marginTop: 18, justifyContent: 'space-between' }}>
            <button className="btn btn-ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}><Icon name="back" size={18} /> {t('common.back')}</button>
            <button className="btn btn-secondary" onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))} disabled={index >= questions.length - 1}>{t('common.continue')} <Icon name="chevron" size={18} /></button>
          </div>
        </section>

        <aside className="card exam-nav">
          <h2 className="card-title">{t('exam.navigator')}</h2>
          <div className="exam-grid">
            {questions.map((qq, i) => {
              const ans = answers[qq.id];
              const isAns = ans && ans.length > 0;
              const isFlag = flagged.has(qq.id);
              const isCur = i === index;
              let cls = 'exam-dot';
              if (isCur) cls += ' current';
              if (isAns) cls += ' answered';
              if (isFlag) cls += ' flagged';
              return (
                <button key={qq.id} className={cls} onClick={() => setIndex(i)} aria-label={`${t('common.question')} ${i + 1}`} aria-current={isCur ? 'true' : undefined}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>{t('exam.unanswered')}: {questions.length - answeredCount}</p>
        </aside>
      </div>

      {showConfirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h2 className="card-title">{t('exam.submitConfirm')}</h2>
            <p className="muted">{answeredCount}/{questions.length} {t('exam.answered')}. {questions.length - answeredCount} {t('exam.unanswered')}.</p>
            <div className="actions" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => submit(false)}>{t('exam.submit')}</button>
              <button className="btn btn-ghost" onClick={() => setShowConfirm(false)}>{t('common.cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


