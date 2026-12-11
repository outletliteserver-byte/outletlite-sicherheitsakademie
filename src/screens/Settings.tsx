import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../app/src/components/ui';
import { navigate } from '../../app/src/lib/router';
import { useAppState, updateSettings, resetProgress, exportProgress, importProgress } from '../../app/src/store';
import { listVoices, speak, stopSpeaking } from '../../app/src/lib/tts';
import { useLang } from '../i18n';
import type { PageCtx } from '../App';

export function SettingsScreen({ ctx }: { ctx: PageCtx }) {
  const state = useAppState();
  const { t, mode } = useLang();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [resetInput, setResetInput] = useState('');
  const [showReset, setShowReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    listVoices().then(setVoices).catch(() => setVoices([]));
  }, []);

  function flash(msg: string) {
    setStatus(msg);
    window.setTimeout(() => setStatus(null), 3000);
  }

  function doExport() {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `outletlite-sicherheitsakademie-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash(t('settings.exportOk'));
  }

  async function doImport(file: File) {
    try {
      const text = await file.text();
      const ok = importProgress(text);
      flash(ok ? t('settings.importOk') : t('settings.importFail'));
    } catch {
      flash(t('settings.importFail'));
    }
  }

  function doReset() {
    if (resetInput.trim().toUpperCase() !== 'RESET') return;
    resetProgress();
    setResetInput('');
    setShowReset(false);
    flash(t('settings.resetDone'));
  }

  const s = state.settings;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{t('nav.more')}</p>
          <h1 className="page-title">{t('settings.title')}</h1>
        </div>
      </div>

      {status && <div className="notice" role="status" aria-live="polite">{status}</div>}

      <div className="settings-grid">
        <section className="card">
          <h2 className="card-title">{t('settings.language')}</h2>
          <p className="muted small" style={{ marginBottom: 10 }}>Deutsch bleibt immer sichtbar (Prüfungssprache). Arabisch wird als Lernunterstützung angezeigt.</p>
          <div className="segmented" role="radiogroup" aria-label={t('settings.language')}>
            {(['de', 'both'] as const).map((v) => (
              <button key={v} role="radio" aria-checked={s.lang === v || (v === 'both' && s.lang === 'ar')} className={`seg-btn ${(s.lang === v || (v === 'both' && s.lang === 'ar')) ? 'active' : ''}`} onClick={() => updateSettings({ lang: v })}>
                {v === 'de' ? 'Deutsch' : 'Deutsch + Arabisch'}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('settings.theme')}</h2>
          <div className="segmented" role="radiogroup" aria-label={t('settings.theme')}>
            {(['light', 'dark', 'auto'] as const).map((v) => (
              <button key={v} role="radio" aria-checked={s.theme === v} className={`seg-btn ${s.theme === v ? 'active' : ''}`} onClick={() => updateSettings({ theme: v })}>
                {t(`settings.theme${v.charAt(0).toUpperCase() + v.slice(1)}`)}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('settings.fontSize')}</h2>
          <div className="segmented" role="radiogroup" aria-label={t('settings.fontSize')}>
            {(['normal', 'gross'] as const).map((v) => (
              <button key={v} role="radio" aria-checked={s.fontSize === v} className={`seg-btn ${s.fontSize === v ? 'active' : ''}`} onClick={() => updateSettings({ fontSize: v })}>
                {v === 'normal' ? t('settings.fontNormal') : t('settings.fontLarge')}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('settings.dailyGoal')}</h2>
          <div className="range-row">
            <input type="range" min={5} max={100} step={5} value={s.dailyGoal} onChange={(e) => updateSettings({ dailyGoal: Number(e.target.value) })} aria-label={t('settings.dailyGoal')} />
            <span className="range-value">{s.dailyGoal}</span>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('settings.tts')}</h2>
          <label className="field">
            <span className="field-label">{t('settings.voice')}</span>
            <select className="select" value={s.voiceURI} onChange={(e) => updateSettings({ voiceURI: e.target.value })}>
              <option value="">{t('settings.voiceAuto')}</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
              ))}
            </select>
          </label>
          <label className="field" style={{ marginTop: 12 }}>
            <span className="field-label">{t('settings.rate')}: {s.rate.toFixed(2)}</span>
            <input type="range" min={0.7} max={1.2} step={0.05} value={s.rate} onChange={(e) => updateSettings({ rate: Number(e.target.value) })} />
          </label>
          <label className="toggle-row" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={s.autoSpeak} onChange={(e) => updateSettings({ autoSpeak: e.target.checked })} />
            <span>{t('settings.autoSpeak')}</span>
          </label>
          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => speak('Dies ist ein Test. هذا اختبار.', { rate: s.rate, voiceURI: s.voiceURI || undefined, lang: 'de-DE' })}><Icon name="speaker" size={16} /> Test</button>
            <button className="btn btn-ghost btn-sm" onClick={() => stopSpeaking()}><Icon name="close" size={16} /> {t('common.stop')}</button>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t('settings.data')}</h2>
          <div className="actions" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <button className="btn btn-secondary" onClick={doExport}><Icon name="download" size={18} /> {t('settings.export')}</button>
            <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}><Icon name="upload" size={18} /> {t('settings.import')}</button>
            <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) doImport(f); e.currentTarget.value = ''; }} />
            <button className="btn btn-danger" onClick={() => setShowReset(true)}><Icon name="close" size={18} /> {t('settings.reset')}</button>
          </div>
          {showReset && (
            <div className="danger-box" style={{ marginTop: 14 }}>
              <p className="small">{t('settings.resetConfirm')}</p>
              <input className="input" value={resetInput} onChange={(e) => setResetInput(e.target.value)} placeholder="RESET" />
              <div className="actions" style={{ marginTop: 10 }}>
                <button className="btn btn-danger btn-sm" onClick={doReset} disabled={resetInput.trim().toUpperCase() !== 'RESET'}>{t('common.start')}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => { setShowReset(false); setResetInput(''); }}>{t('common.cancel')}</button>
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <h2 className="card-title">{t('nav.about')}</h2>
          <p className="muted small">{t('settings.privacy')}</p>
          <p className="muted small" style={{ marginTop: 8 }}>{t('settings.version')}: 1.0.0</p>
          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('#/about')}><Icon name="info" size={16} /> {t('nav.about')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('#/stats')}><Icon name="stats" size={16} /> {t('nav.stats')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('#/bookmarks')}><Icon name="star" size={16} /> {t('nav.bookmarks')}</button>
          </div>
        </section>
      </div>
    </div>
  );
}
