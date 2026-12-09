import { checkContact } from '../lib/contact';

// Contact notepad: soft key-tap sounds (Web Audio, no files), mute switch, and sending.
// Sending uses the Worker + Turnstile when a site key is set, otherwise it opens the visitor's mail app.

const SOUND_KEY = 'gd-typewriter-sound'; // name kept so saved mute choices carry over
const MIN_GAP = 0.03; // seconds between taps, so fast typing never piles up
let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let last = 0;

function ctx() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
  if (!noise) {
    noise = audio.createBuffer(1, Math.round(audio.sampleRate * 0.03), audio.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
  }
  return audio;
}

// A quiet, muffled tap like a soft laptop key: short filtered noise plus a low, gentle body.
const TAP = {
  key: { cut: 1700, body: 200, gain: 0.05 },
  space: { cut: 1100, body: 150, gain: 0.045 },
  back: { cut: 1300, body: 170, gain: 0.035 },
  enter: { cut: 900, body: 130, gain: 0.055 },
} as const;

function tap(kind: keyof typeof TAP) {
  const a = ctx();
  const t = a.currentTime;
  if (t - last < MIN_GAP) return;
  last = t;
  const { cut, body, gain } = TAP[kind];
  const vary = 0.85 + Math.random() * 0.3;
  const src = a.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = vary;
  const low = a.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = cut * vary;
  low.Q.value = 0.7;
  const g = a.createGain();
  g.gain.setValueAtTime(gain * vary, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  src.connect(low).connect(g).connect(a.destination);
  src.start(t);
  const o = a.createOscillator();
  o.frequency.setValueAtTime(body * vary, t);
  o.frequency.exponentialRampToValueAtTime(body * 0.7, t + 0.035);
  const og = a.createGain();
  og.gain.setValueAtTime(gain * 0.4, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  o.connect(og).connect(a.destination);
  o.start(t);
  o.stop(t + 0.05);
}

// Sent: two soft sine notes (C5, then G5), quiet and short.
function chime() {
  const a = ctx();
  const t = a.currentTime;
  for (const [f, at] of [[523.25, 0], [783.99, 0.12]] as const) {
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t + at);
    g.gain.exponentialRampToValueAtTime(0.05, t + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.5);
    o.connect(g).connect(a.destination);
    o.start(t + at);
    o.stop(t + at + 0.55);
  }
}

function loadTurnstile(): Promise<void> {
  if ((window as any).turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('turnstile'));
    document.head.append(s);
  });
}

export function initNotepad(form: HTMLFormElement) {
  const text = form.querySelector<HTMLTextAreaElement>('textarea')!;
  const email = form.querySelector<HTMLInputElement>('input[type=email]')!;
  const trap = form.querySelector<HTMLInputElement>('input[name=website]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const mute = form.querySelector<HTMLButtonElement>('[data-sound]')!;
  const send = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const box = form.querySelector<HTMLElement>('[data-turnstile]')!;
  const { endpoint, siteKey, to } = form.dataset as { endpoint: string; siteKey: string; to: string };

  let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
  const showSound = () => { mute.setAttribute('aria-pressed', String(soundOn)); mute.textContent = soundOn ? 'Sound on' : 'Sound off'; };
  showSound();
  mute.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); showSound(); });

  text.addEventListener('keydown', (e) => {
    if (!soundOn || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    try {
      if (e.key === 'Enter') tap('enter');
      else if (e.key === 'Backspace' || e.key === 'Delete') tap('back');
      else if (e.key === ' ') tap('space');
      else if (e.key.length === 1) tap('key');
    } catch { /* no audio, keep typing */ }
  });

  let widget: string | undefined;
  let token = '';
  const prepare = async () => {
    if (!siteKey || widget !== undefined) return;
    widget = '';
    try {
      await loadTurnstile();
      widget = (window as any).turnstile.render(box, { sitekey: siteKey, theme: 'dark', size: 'flexible', callback: (t: string) => { token = t; } });
    } catch { widget = undefined; }
  };
  form.addEventListener('focusin', prepare, { once: true });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const checked = checkContact({ email: email.value, message: text.value, website: trap.value });
    if (!checked.ok) { status.textContent = checked.error; return; }
    if (!siteKey) {
      // Not set up yet: hand the note to the visitor's mail app.
      location.href = `mailto:${to}?subject=${encodeURIComponent(`Hello from ${checked.email}`)}&body=${encodeURIComponent(checked.message)}`;
      status.textContent = 'Opening your mail app.';
      return;
    }
    if (!token) { status.textContent = 'One moment, checking you are human.'; await prepare(); return; }
    send.disabled = true;
    status.textContent = 'Sending.';
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: checked.email, message: checked.message, website: trap.value, token }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'Sending failed. Please email me directly.');
      form.reset();
      status.textContent = 'Sent. I will reply to your email soon.';
      if (soundOn) try { chime(); } catch { /* ignore */ }
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : 'Sending failed. Please email me directly.';
    } finally {
      send.disabled = false;
      token = '';
      if (widget) (window as any).turnstile.reset(widget);
    }
  });
}
