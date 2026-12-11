/**
 * Offline speech output.
 * 1. Native Android bridge (android.speech.tts.TextToSpeech, de-DE) when the app runs
 *    inside the packaged Android WebView.
 * 2. Web Speech API everywhere else (Electron/Chromium uses the operating system voices).
 */

type NativeBridge = {
  speak?: (text: string, lang: string, rate: number) => void;
  stop?: () => void;
  isSpeaking?: () => boolean;
};

declare global {
  interface Window {
    OLNative?: NativeBridge;
  }
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve([]);
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const grab = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) {
        cachedVoices = v;
        resolve(v);
        return true;
      }
      return false;
    };
    if (grab()) return;
    let tries = 0;
    const iv = window.setInterval(() => {
      tries++;
      if (grab() || tries > 25) {
        window.clearInterval(iv);
        resolve(cachedVoices);
      }
    }, 120);
    window.speechSynthesis.onvoiceschanged = () => grab();
  });
  return voicesReady;
}

/** German voices ordered by perceived quality. */
const PREFERRED = [
  /google.*deutsch/i,
  /google.*german/i,
  /de[-_]DE.*(natural|neural|online)/i,
  /(natural|neural).*de[-_]DE/i,
  /microsoft.*(katja|hedda|stefan|conrad|amala)/i,
  /apple.*(anna|petra|markus|viktor)/i,
  /de[-_]DE/i,
];

export async function listVoices(): Promise<SpeechSynthesisVoice[]> {
  const all = await loadVoices();
  return all.filter((v) => /^de/i.test(v.lang));
}

export async function pickGermanVoice(preferredURI?: string): Promise<SpeechSynthesisVoice | null> {
  const voices = await listVoices();
  if (!voices.length) return null;
  if (preferredURI) {
    const exact = voices.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }
  for (const re of PREFERRED) {
    const hit = voices.find((v) => re.test(`${v.name} ${v.voiceURI}`));
    if (hit) return hit;
  }
  return voices[0];
}

export function speechAvailable(): boolean {
  return typeof window !== 'undefined' && (!!window.OLNative?.speak || 'speechSynthesis' in window);
}

export async function speak(text: string, opts: { rate?: number; voiceURI?: string; lang?: string } = {}) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return;
  const rate = opts.rate ?? 0.95;
  const lang = opts.lang ?? 'de-DE';

  if (window.OLNative?.speak) {
    window.OLNative.speak(clean, lang, rate);
    return;
  }
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  const voice = lang.startsWith('de') ? await pickGermanVoice(opts.voiceURI) : null;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = voice?.lang ?? lang;
  if (voice) u.voice = voice;
  u.rate = rate;
  u.pitch = 1;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (window.OLNative?.stop) window.OLNative.stop();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function pauseSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause();
}

export function resumeSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume();
}

export function isSpeaking(): boolean {
  if (window.OLNative?.isSpeaking) return !!window.OLNative.isSpeaking();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) return window.speechSynthesis.speaking;
  return false;
}

export function isPaused(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) return window.speechSynthesis.paused;
  return false;
}
