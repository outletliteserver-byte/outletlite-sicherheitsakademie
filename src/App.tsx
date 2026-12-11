import { useEffect, useMemo, useState } from 'react';
import { useAppState, updateSettings, setTrack } from '../app/src/store';
import { loadAllQuestions, loadBySection, loadOral, indexQuestions, sections } from '../app/src/lib/content';
import { useRoute, navigate } from '../app/src/lib/router';
import { useLang } from './i18n';
import { Icon } from '../app/src/components/ui';
import type { OralScenario, Question, SectionMeta, Track } from '../app/src/types';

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


const ACCESS_KEY = 'olsa_private_access_ok';
const ACCESS_CODE = 'OLSA-TEST-2026';

function AccessGate({ onOk }: { onOk: () => void }) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState(false);
  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:24,background:'#f6f7fb',fontFamily:'system-ui,sans-serif'}}>
      <div style={{maxWidth:420,width:'100%',background:'#fff',border:'1px solid #d9deea',borderRadius:16,padding:24,boxShadow:'0 8px 24px rgba(0,0,0,.06)'}}>
        <h1 style={{margin:0,fontSize:22,color:'#0f1f3d'}}>OutletLite Sicherheitsakademie</h1>
        <p style={{color:'#4b5565',lineHeight:1.5}}>Privater Testzugang / Private test access</p>
        <label style={{display:'block',fontSize:14,color:'#24324a',marginBottom:6}}>Zugangscode</label>
        <input value={code} onChange={e=>{setCode(e.target.value);setErr(false);}} type="password" style={{width:'100%',padding:'12px 14px',borderRadius:10,border:'1px solid #cfd7e6',fontSize:16}} />
        {err && <p style={{color:'#b42318',fontSize:13,marginTop:8}}>Ungültiger Code.</p>}
        <button onClick={()=>{ if(code.trim()===ACCESS_CODE){ try{sessionStorage.setItem(ACCESS_KEY,'1');}catch{} onOk(); } else setErr(true); }} style={{marginTop:16,width:'100%',padding:'12px 14px',borderRadius:10,border:0,background:'#0f5bd6',color:'#fff',fontSize:16,fontWeight:700,cursor:'pointer'}}>Öffnen</button>
        <p style={{marginTop:14,fontSize:12,color:'#6b7280'}}>Nur für autorisierte Eigentümer-Tests. Nicht öffentlich freigegeben.</p>
      </div>
    </div>
  );
}
export type PageCtx = {
  questions: Question[];
  bySection: Map<string, Question[]>;
  oral: OralScenario[];
  sections: SectionMeta[];
  loaded: boolean;
};

export function App() {
  const [allowed, setAllowed] = useState(() => { try { return sessionStorage.getItem(ACCESS_KEY) === '1'; } catch { return false; } });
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
        const [qs, bs, or, uMod] = await Promise.all([
          loadAllQuestions(),
          loadBySection(),
          loadOral(),
          import('../app/src/data/unterrichtung.json').catch(() => ({ default: [] as any[] })),
        ]);
        if (cancelled) return;
        const unterrichtung = ((uMod as any).default ?? []) as Question[];
        const allQs = [...qs, ...unterrichtung.map((q) => ({ ...q, track: 'unterrichtung' as Track }))];
        // build bySection for both tracks
        const merged = new Map<string, Question[]>();
        for (const [k, v] of bs.entries()) merged.set(k, v);
        // group unterrichtung by section
        for (const q of unterrichtung) {
          const key = q.section || 'u01';
          const arr = merged.get(key) ?? [];
          arr.push({ ...q, track: 'unterrichtung' as Track });
          merged.set(key, arr);
        }
        indexQuestions(allQs);
        setQuestions(allQs);
        setBySection(merged);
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

  const active = (state.settings.track === 'unterrichtung' ? 'unterrichtung' : 'sachkunde') as Track;
  const ctx: PageCtx = useMemo(() => {
    const qs = questions.filter((q) => (q.track ?? 'sachkunde') === active);
    const or = oral.filter((o: any) => (o.track ?? 'sachkunde') === active);
    const secs = active === 'sachkunde'
      ? sections
      : UNTERRICHTUNG_SECTIONS.map((s) => {
          const list = qs.filter((q) => q.section === s.id);
          const levels = [0,0,0];
          for (const q of list) levels[(q.level ?? 1) - 1]++;
          return { ...s, count: list.length, levels };
        });
    const bs = new Map<string, Question[]>();
    for (const s of secs) bs.set(s.id, qs.filter((q) => q.section === s.id));
    // also keep any section ids present
    for (const q of qs) { if (!bs.has(q.section)) bs.set(q.section, [ ...(bs.get(q.section) ?? []), q ]); }
    return { questions: qs, bySection: bs, oral: or, sections: secs, loaded };
  }, [questions, bySection, oral, loaded, active]);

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
  const track = (state.settings.track === 'unterrichtung' ? 'unterrichtung' : 'sachkunde') as Track;

  return (
    <header className="header">
      <button className="brand" onClick={() => navigate('#/')} aria-label={t('nav.home')}>
        <span className="brand-mark" aria-hidden="true"><Icon name="shield" size={22} /></span>
        <span className="brand-name">
          <span className="brand-title">Sicherheitsakademie</span>
          <span className="brand-sub">{track === 'unterrichtung' ? 'Unterrichtung §34a' : 'Sachkunde §34a'}</span>
        </span>
      </button>

      <div className="header-actions">
        <div className="segmented" role="radiogroup" aria-label="Qualifikation">
          <button role="radio" aria-checked={track === 'unterrichtung'} className={`seg-btn ${track === 'unterrichtung' ? 'active' : ''}`} onClick={() => setTrack('unterrichtung')} title="Kleiner §34a-Schein – Unterrichtung">
            Unterrichtung
          </button>
          <button role="radio" aria-checked={track === 'sachkunde'} className={`seg-btn ${track === 'sachkunde' ? 'active' : ''}`} onClick={() => setTrack('sachkunde')} title="Großer §34a-Schein – Sachkundeprüfung">
            Sachkunde
          </button>
        </div>

        <div className="streak-chip" title={t('common.streak')} aria-label={`${t('common.streak')}: ${streak}`}>
          <Icon name="flameStreak" size={16} />
          <span>{streak}</span>
        </div>

        <div className="segmented hide-mobile" role="radiogroup" aria-label={t('a11y.language')}>
          {(['de', 'both'] as const).map((v) => (
            <button
              key={v}
              role="radio"
              aria-checked={mode === v || (v === 'both' && mode === 'ar')}
              className={`seg-btn ${(mode === v || (v === 'both' && mode === 'ar')) ? 'active' : ''}`}
              onClick={() => updateSettings({ lang: v })}
              title={v === 'de' ? 'Deutsch (Prüfungssprache)' : 'Deutsch + Arabisch (Lernunterstützung)'}
            >
              {v === 'de' ? 'DE' : 'DE+AR'}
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

const UNTERRICHTUNG_SECTIONS: SectionMeta[] = [
  { id: 'u01', nameDe: 'Rechtsgrundlagen & Gewerberecht', nameAr: 'الْأُسُسُ الْقَانُونِيَّةُ وَقَانُونُ الْمِهَنِ', sg: 1, short: 'Recht', icon: 'scale', count: 0, levels: [0,0,0] },
  { id: 'u02', nameDe: 'Öffentliche Sicherheit & Ordnung', nameAr: 'الْأَمْنُ وَالنِّظَامُ الْعَامُّ', sg: 2, short: 'Ordnung', icon: 'shield', count: 0, levels: [0,0,0] },
  { id: 'u03', nameDe: 'Strafrecht & Umgang mit Waffen', nameAr: 'الْقَانُونُ الْجِنَائِيُّ وَالتَّعَامُلُ مَعَ الْأَسْلِحَةِ', sg: 3, short: 'Straf', icon: 'gavel', count: 0, levels: [0,0,0] },
  { id: 'u04', nameDe: 'Bürgerliches Recht & Hausrecht', nameAr: 'الْقَانُونُ الْمَدَنِيُّ وَحَقُّ اسْتِعْمَالِ الْمَكَانِ', sg: 4, short: 'BGB', icon: 'book', count: 0, levels: [0,0,0] },
  { id: 'u05', nameDe: 'Datenschutz', nameAr: 'حِمَايَةُ الْبَيَانَاتِ', sg: 5, short: 'DSGVO', icon: 'lock', count: 0, levels: [0,0,0] },
  { id: 'u06', nameDe: 'Umgang mit Menschen & Deeskalation', nameAr: 'التَّعَامُلُ مَعَ النَّاسِ وَخَفْضُ التَّصْعِيدِ', sg: 6, short: 'Menschen', icon: 'people', count: 0, levels: [0,0,0] },
  { id: 'u07', nameDe: 'Unfallverhütung & Arbeitsschutz', nameAr: 'الْوِقَايَةُ مِنَ الْحَوَادِثِ وَالسَّلَامَةُ الْمِهْنِيَّةُ', sg: 7, short: 'UVV', icon: 'helmet', count: 0, levels: [0,0,0] },
  { id: 'u08', nameDe: 'Erste Hilfe & Notfall', nameAr: 'الْإِسْعَافُ الْأَوَّلِيُّ وَالطَّوَارِئُ', sg: 8, short: 'Notfall', icon: 'aid', count: 0, levels: [0,0,0] },
  { id: 'u09', nameDe: 'Sicherheitstechnik', nameAr: 'التَّقْنِيَّةُ الْأَمْنِيَّةُ', sg: 9, short: 'Technik', icon: 'camera', count: 0, levels: [0,0,0] },
];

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
