import { useMemo, useState } from 'react';
import { Icon, Bar, Pill } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState } from '../../app/src/store';
import { sectionProgress } from '../../app/src/lib/study';
import { useLang, levelLabel } from '../i18n';
import { Bilingual } from '../components/Bilingual';
import type { PageCtx } from '../App';

export function SectionScreen({ ctx, sectionId }: { ctx: PageCtx; sectionId: string }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const section = ctx.sections.find((s) => s.id === sectionId);
  const qs = useMemo(() => ctx.bySection.get(sectionId) ?? [], [ctx.bySection, sectionId]);
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);

  if (!section) {
    return (
      <div className="page">
        <button className="btn btn-ghost" onClick={() => navigate('#/learn')}><Icon name="back" size={18} /> {t('common.back')}</button>
        <div className="empty-block" style={{ marginTop: 24 }}>{t('common.empty')}</div>
      </div>
    );
  }

  const prog = sectionProgress(state, qs);
  const filtered = level === 0 ? qs : qs.filter((q) => q.level === level);
  const counts = [1, 2, 3].map((lv) => ({ lv: lv as 1 | 2 | 3, n: qs.filter((q) => q.level === lv).length }));

  return (
    <div className="page">
      <button className="btn btn-ghost back-btn" onClick={() => navigate('#/learn')}>
        <Icon name="back" size={18} /> {t('common.back')}
      </button>

      <div className="page-head">
        <div className="section-hero">
          <span className="section-icon large"><Icon name={section.icon} size={28} /></span>
          <div>
            <p className="eyebrow">{t('common.section')} {section.sg}</p>
            <h1 className="page-title">{mode === 'ar' ? section.nameAr : section.nameDe}</h1>
            {mode === 'both' && <p className="page-sub" dir="rtl" lang="ar">{section.nameAr}</p>}
            {mode !== 'both' && <p className="page-sub">{qs.length} {t('common.questions')}</p>}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 className="card-title">{t('section.progress')}</h2>
          <div className="stat-row">
            <Stat label={t('common.seen')} value={`${prog.seen}/${prog.total}`} />
            <Stat label={t('common.accuracy')} value={`${prog.seen ? Math.round((prog.correct / prog.seen) * 100) : 0}%`} />
            <Stat label={t('common.coverage')} value={`${Math.round(prog.ratio * 100)}%`} />
          </div>
          <Bar value={prog.ratio} />
          <div className="level-dist">
            {counts.map(({ lv, n }) => (
              <div key={lv} className="level-dist-row">
                <span className="muted small">L{lv} {levelLabel(lv, mode)}</span>
                <div className="level-dist-bar"><Bar value={qs.length ? n / qs.length : 0} tone={lv === 1 ? 'green' : lv === 2 ? 'gold' : 'blue'} /></div>
                <span className="muted small">{n}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('common.practice')}</h2>
          <p className="muted">{t('learn.levelsHint')}</p>
          <div className="filter-row">
            <button className={`chip ${level === 0 ? 'active' : ''}`} onClick={() => setLevel(0)}>{t('common.allLevels')}</button>
            {([1, 2, 3] as const).map((lv) => (
              <button key={lv} className={`chip ${level === lv ? 'active' : ''}`} onClick={() => setLevel(lv)}>
                L{lv} · {levelLabel(lv, mode)}
              </button>
            ))}
          </div>
          <div className="actions" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => navigate(`#/quiz/section/${sectionId}`)}>
              <Icon name="play" size={18} /> {t('section.start')} ({filtered.length})
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-chip">
      <div>
        <div className="stat-chip-value">{value}</div>
        <div className="stat-chip-label">{label}</div>
      </div>
    </div>
  );
}
