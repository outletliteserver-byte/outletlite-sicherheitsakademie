import { Icon } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState, toggleBookmark } from '../../app/src/store';
import { findQuestion } from '../../app/src/lib/content';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function Bookmarks({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const items = state.bookmarks.map((id) => findQuestion(id)).filter(Boolean);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('nav.bookmarks')}</p>
          <h1 className="page-title">{t('bookmarks.title')}</h1>
          <p className="page-sub">{items.length} {t('common.questions')}</p>
        </div>
        {items.length > 0 && (
          <button className="btn btn-primary" onClick={() => navigate('#/quiz/bookmarks')}>
            <Icon name="play" size={18} /> {t('bookmarks.practice')}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card empty-block">
          <Icon name="star" size={32} className="muted-icon" />
          <p>{t('bookmarks.empty')}</p>
          <button className="btn btn-secondary" onClick={() => navigate('#/learn')}>{t('nav.learn')}</button>
        </div>
      ) : (
        <div className="list card">
          {items.map((q) => q && (
            <div key={q.id} className="bookmark-row">
              <button className="bookmark-main" onClick={() => navigate(`#/section/${q.section}`)}>
                <span className="muted small bookmark-sec">{q.section.toUpperCase()}</span>
                <span className="bookmark-text">
                  <span className="bookmark-de" lang="de">{q.de.q}</span>
                  {mode !== 'de' && <span className="bookmark-ar" lang="ar" dir="rtl">{q.ar.q}</span>}
                </span>
              </button>
              <button className="icon-btn" aria-label={t('common.removeBookmark')} onClick={() => toggleBookmark(q.id)} title={t('common.removeBookmark')}>
                <Icon name="starFill" size={18} className="gold-icon" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
