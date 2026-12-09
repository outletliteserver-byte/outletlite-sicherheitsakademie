import { useEffect, useMemo, useState } from 'react';
import { useAppState, updateSettings } from '../app/src/store';
import { loadAllQuestions, loadBySection, loadOral, indexQuestions, sections } from '../app/src/lib/content';
import { useRoute, navigate } from '../app/src/lib/router';
import { useLang } from './i18n';
import { Icon } from '../app/src/components/ui';
import type { OralScenario, Question, SectionMeta } from '../app/src/types';

import { Home } from './screens/Home';
import { Learn } from './screens/Learn';
import { SectionScreen } from './screens/Section';
import { Quiz } from './screens/Quiz';
import { Exam } from './screens/Exam';
import { ExamResultScreen } from './screens/ExamResult';
import { OralScreen } from './screens/Oral';
import { Stats } from './screens/Stats';
import { Bookmarks } from './screens/Bookmarks';
import { SettingsScreen } from './screens/Settings';
import { About } from './screens/About';

export type PageCtx = {
  questions: Question[];
  bySection: Map<string, Question[]>;
  oral: OralScenario[];
  sections: SectionMeta[];
  loaded: boolean;
};

export function App() {
  const state = useAppState();
  const route = useRoute();
  const { t, dir, langAttr } = useLang();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [bySection, setBySection] = useState<Map<string, Question[]>>(new Map());
  const [oral, setOral] = useState<OralScenario[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [qs, bs, or] = await Promise.all([loadAllQuestions(), loadBySection(), loadOral()]);
        if (cancelled) return;
        indexQuestions(qs);
        setQuestions(qs);
        setBySection(bs);
        setOral(or);
        setLoaded(true);
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        setError(String(e));
        setLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = langAttr;
    html.dir = dir;
    const theme = state.settings.theme;
    const resolved = theme === 'auto'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    html.dataset.theme = resolved;
    html.dataset.font = state.settings.fontSize;
  }, [langAttr, dir, state.settings.theme, state.settings.fontSize]);

  const ctx: PageCtx = useMemo(() => ({ questions, bySection, oral, sections, loaded }), [questions, bySection, oral, loaded]);

  if (!loaded) {
    return (
      <div className="app loader-screen" lang={langAttr} dir={dir}>
        <div className="loader-card">
          <div className="loader-emblem" aria-hidden="true">
            <Icon name="shield" size={56} />
          </div>
          <p className="loader-brand">OutletLite</p>
          <h1 className="loader-title">Sicherheitsakademie</h1>
          <p className="loader-sub">{t('common.loading')}</p>
          <div className="loader-bar"><span /></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app loader-screen" lang={langAttr} dir={dir}>
        <div className="loader-card">
          <Icon name="info" size={40} />
          <h1 className="loader-title">{t('common.error')}</h1>
          <p className="loader-sub">{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>{t('common.reload')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app" lang={langAttr} dir={dir}>
      <a className="skip-link" href="#main">{t('a11y.skip')}</a>
      <Header />
      <div className="app-body">
        <SideNav routeName={route.name} />
        <main id="main" className="main" tabIndex={-1}>
          <RouteView route={route} ctx={ctx} />
        </main>
      </div>
      <BottomNav routeName={route.name} />
    </div>
  );
}

function Header() {
  const { t, mode } = useLang();
  const state = useAppState();
  const streak = state.streak.current;
  const theme = state.settings.theme;
  const resolved = theme === 'auto'
    ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;

  return (
    <header className="header">
      <button className="brand" onClick={() => navigate('#/')} aria-label={t('nav.home')}>
        <span className="brand-mark" aria-hidden="true"><Icon name="shield" size={22} /></span>
        <span className="brand-name">
          <span className="brand-title">OutletLite</span>
          <span className="brand-sub">Sicherheitsakademie</span>
        </span>
      </button>

      <div className="header-actions">
        <div className="streak-chip" title={t('common.streak')} aria-label={`${t('common.streak')}: ${streak}`}>
          <Icon name="flameStreak" size={16} />
          <span>{streak}</span>
        </div>

        <div className="segmented" role="radiogroup" aria-label={t('a11y.language')}>
          {(['de', 'ar', 'both'] as const).map((v) => (
            <button
              key={v}
              role="radio"
              aria-checked={mode === v}
              className={`seg-btn ${mode === v ? 'active' : ''}`}
              onClick={() => updateSettings({ lang: v })}
            >
              {v === 'de' ? 'DE' : v === 'ar' ? 'AR' : 'DE+AR'}
            </button>
          ))}
        </div>

        <button
          className="icon-btn"
          aria-label={t('a11y.theme')}
          onClick={() => updateSettings({ theme: resolved === 'dark' ? 'light' : 'dark' })}
          title={t('a11y.theme')}
        >
          <Icon name={resolved === 'dark' ? 'sun' : 'moon'} size={20} />
        </button>
      </div>
    </header>
  );
}

const NAV = [
  { route: 'home', hash: '#/', icon: 'home', key: 'nav.home' },
  { route: 'learn', hash: '#/learn', icon: 'learn', key: 'nav.learn' },
  { route: 'exam', hash: '#/exam', icon: 'exam', key: 'nav.exam' },
  { route: 'oral', hash: '#/oral', icon: 'oral', key: 'nav.oral' },
  { route: 'more', hash: '#/settings', icon: 'more', key: 'nav.more' },
] as const;

function isActive(routeName: string, navRoute: string) {
  if (navRoute === 'home') return routeName === 'home';
  if (navRoute === 'learn') return routeName === 'learn' || routeName === 'section' || routeName === 'quiz' || routeName === 'bookmarks';
  if (navRoute === 'exam') return routeName === 'exam' || routeName === 'examResult';
  if (navRoute === 'oral') return routeName === 'oral';
  if (navRoute === 'more') return routeName === 'settings' || routeName === 'stats' || routeName === 'about';
  return false;
}

function SideNav({ routeName }: { routeName: string }) {
  const { t } = useLang();
  return (
    <nav className="side-nav" aria-label={t('a11y.nav')}>
      {NAV.map((item) => (
        <button
          key={item.route}
          className={`side-nav-item ${isActive(routeName, item.route) ? 'active' : ''}`}
          onClick={() => navigate(item.hash)}
          aria-current={isActive(routeName, item.route) ? 'page' : undefined}
        >
          <Icon name={item.icon} size={20} />
          <span>{t(item.key)}</span>
        </button>
      ))}
      <div className="side-nav-sep" />
      <button className={`side-nav-item ${routeName === 'stats' ? 'active' : ''}`} onClick={() => navigate('#/stats')} aria-current={routeName === 'stats' ? 'page' : undefined}>
        <Icon name="stats" size={20} />
        <span>{t('nav.stats')}</span>
      </button>
      <button className={`side-nav-item ${routeName === 'bookmarks' ? 'active' : ''}`} onClick={() => navigate('#/bookmarks')} aria-current={routeName === 'bookmarks' ? 'page' : undefined}>
        <Icon name="star" size={20} />
        <span>{t('nav.bookmarks')}</span>
      </button>
      <button className={`side-nav-item ${routeName === 'about' ? 'active' : ''}`} onClick={() => navigate('#/about')} aria-current={routeName === 'about' ? 'page' : undefined}>
        <Icon name="info" size={20} />
        <span>{t('nav.about')}</span>
      </button>
    </nav>
  );
}

function BottomNav({ routeName }: { routeName: string }) {
  const { t } = useLang();
  return (
    <nav className="bottom-nav" aria-label={t('a11y.nav')}>
      {NAV.map((item) => (
        <button
          key={item.route}
          className={`bottom-nav-item ${isActive(routeName, item.route) ? 'active' : ''}`}
          onClick={() => navigate(item.hash)}
          aria-current={isActive(routeName, item.route) ? 'page' : undefined}
        >
          <Icon name={item.icon} size={22} />
          <span>{t(item.key)}</span>
        </button>
      ))}
    </nav>
  );
}

function RouteView({ route, ctx }: { route: ReturnType<typeof useRoute>; ctx: PageCtx }) {
  switch (route.name) {
    case 'home': return <Home ctx={ctx} />;
    case 'learn': return <Learn ctx={ctx} />;
    case 'section': return <SectionScreen ctx={ctx} sectionId={route.id} />;
    case 'quiz': return <Quiz ctx={ctx} mode={route.mode} sectionId={route.section} />;
    case 'exam': return <Exam ctx={ctx} />;
    case 'examResult': return <ExamResultScreen ctx={ctx} resultId={route.id} />;
    case 'oral': return <OralScreen ctx={ctx} />;
    case 'stats': return <Stats ctx={ctx} />;
    case 'bookmarks': return <Bookmarks ctx={ctx} />;
    case 'settings': return <SettingsScreen ctx={ctx} />;
    case 'about': return <About ctx={ctx} />;
    default: return <Home ctx={ctx} />;
  }
}
