import { Icon } from '../../app/src/components/ui';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function About({ ctx }: { ctx: PageCtx }) {
  const { t, mode } = useLang();

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">OutletLite</p>
          <h1 className="page-title">{t('about.title')}</h1>
        </div>
      </div>

      <section className="card">
        <h2 className="card-title">{t('about.what')}</h2>
        <p className="body-text">{t('about.whatText')}</p>
        <div className="feature-list">
          <div className="feature-item"><Icon name="check" size={16} /> <span>{t('about.featureQuestions')}</span></div>
          <div className="feature-item"><Icon name="check" size={16} /> <span>{t('about.featureOral')}</span></div>
          <div className="feature-item"><Icon name="check" size={16} /> <span>{t('about.featureBilingual')}</span></div>
          <div className="feature-item"><Icon name="check" size={16} /> <span>{t('about.featureOffline')}</span></div>
        </div>
      </section>

      <section className="section-block">
        <h2 className="section-title">{t('about.sectionsTitle')}</h2>
        <div className="list card">
          {ctx.sections.map((s) => (
            <div key={s.id} className="list-row-main static-row">
              <span className="section-icon"><Icon name={s.icon} size={18} /></span>
              <div className="list-row-body">
                <div className="list-row-title">
                  <span>{mode === 'ar' ? s.nameAr : s.nameDe}</span>
                  <span className="muted small">{s.count}</span>
                </div>
                {mode !== 'ar' && <div className="muted small" lang="ar" dir="rtl">{s.nameAr}</div>}
                {mode === 'ar' && <div className="muted small" lang="de">{s.nameDe}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2 className="card-title">{t('about.sources')}</h2>
          <p className="body-text">{t('about.sourcesText')}</p>
          <ul className="plain-list">
            <li>Gesetze im Internet (GewO, BGB, StGB, StPO, DSGVO, BewachV)</li>
            <li>DGUV – Deutsche Gesetzliche Unfallversicherung (Vorschriften/Regeln)</li>
            <li>DIN-Normen (z. B. DIN 77200) – nur als Themenreferenz</li>
            <li>IHK DIHK – Rahmenstoffplan Sachkundeprüfung §34a GewO</li>
          </ul>
          <p className="muted small" style={{ marginTop: 10 }}>{t('common.note')}: {t('about.sourcesText')}</p>
        </section>

        <section className="card">
          <h2 className="card-title">{t('about.disclaimerTitle')}</h2>
          <p className="body-text">{t('about.disclaimer')}</p>
          <div className="notice notice-warn" style={{ marginTop: 14 }}>
            <strong>{t('about.disclaimerTitle')}</strong>
            <p className="small" style={{ marginTop: 6 }}>{t('about.disclaimer')}</p>
          </div>
          <p className="muted small" style={{ marginTop: 14 }}>{t('about.offline')}</p>
          <p className="muted small" style={{ marginTop: 8 }}>{t('app.madeBy')}</p>
        </section>
      </div>
    </div>
  );
}
