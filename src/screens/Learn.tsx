import { Icon, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState } from '../../app/src/store';
import { sectionProgress, weakQuestions, wrongQuestions } from '../../app/src/lib/study';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function Learn({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const weak = weakQuestions(state, ctx.questions, 500).length;
  const wrong = wrongQuestions(state, ctx.questions).length;
  const bookmarks = state.bookmarks.length;

  const modes = [
    { key: 'all', label: t('learn.all'), desc: `${ctx.questions.length} ${t('common.questions')}`, icon: 'learn', action: () => navigate('#/quiz/daily'), count: ctx.questions.length },
    { key: 'weak', label: t('learn.weak'), desc: t('quiz.weak'), icon: 'target', action: () => navigate('#/quiz/weak'), count: weak },
    { key: 'wrong', label: t('learn.wrong'), desc: t('quiz.wrong'), icon: 'refresh', action: () => navigate('#/quiz/wrong'), count: wrong },
    { key: 'bookmarks', label: t('learn.bookmarks'), desc: t('quiz.bookmarks'), icon: 'star', action: () => navigate('#/quiz/bookmarks'), count: bookmarks },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('nav.learn')}</p>
          <h1 className="page-title">{t('learn.title')}</h1>
          <p className="page-sub">{t('learn.subtitle')}</p>
        </div>
      </div>

      <section className="section-block">
        <h2 className="section-title">{t('learn.modes')}</h2>
        <div className="mode-grid">
          {modes.map((m) => (
            <button key={m.key} className="mode-card" onClick={m.action} disabled={m.count === 0 && m.key !== 'all'}>
              <span className="mode-icon"><Icon name={m.icon} size={22} /></span>
              <div className="mode-body">
                <div className="mode-title">{m.label}</div>
                <div className="muted small">{m.desc}</div>
              </div>
              <span className="mode-count">{m.count}</span>
            </button>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 12 }}>{t('learn.levelsHint')}</p>
      </section>

      <section className="section-block">
        <h2 className="section-title">{t('home.sections')}</h2>
        <div className="list">
          {ctx.sections.map((s) => {
            const qs = ctx.bySection.get(s.id) ?? [];
            const prog = sectionProgress(state, qs);
            return (
              <div key={s.id} className="list-row">
                <button className="list-row-main" onClick={() => navigate(`#/section/${s.id}`)}>
                  <span className="section-icon"><Icon name={s.icon} size={20} /></span>
                  <div className="list-row-body">
                    <div className="list-row-title">
                      <span>{mode === 'ar' ? s.nameAr : s.nameDe}</span>
                      <span className="muted small">{prog.seen}/{prog.total}</span>
                    </div>
                    {mode === 'both' && <div className="list-row-ar" dir="rtl" lang="ar">{s.nameAr}</div>}
                    <Bar value={prog.ratio} />
                  </div>
                </button>
                <div className="list-row-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => navigate(`#/quiz/section/${s.id}`)} title={t('common.practice')}>
                    <Icon name="play" size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
