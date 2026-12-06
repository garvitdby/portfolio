import { checkContact } from '../lib/contact';

// Contact notepad: typewriter key sounds (Web Audio, no files), mute switch, and sending.
// Sending uses the Worker + Turnstile when a site key is set, otherwise it opens the visitor's mail app.

const SOUND_KEY = 'gd-typewriter-sound';
let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function ctx() {
  audio ??= new AudioContext();
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate * 0.06, audio.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  return audio;
}

function click(kind: 'key' | 'space' | 'back') {
  const a = ctx();
  const t = a.currentTime;
  const src = a.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = kind === 'space' ? 0.6 : 0.9 + Math.random() * 0.3;
  const band = a.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = kind === 'space' ? 900 : 2600 + Math.random() * 1400;
  band.Q.value = 1.2;
  const g = a.createGain();
  g.gain.setValueAtTime(kind === 'back' ? 0.18 : 0.32, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  src.connect(band).connect(g).connect(a.destination);
  src.start(t);
  // low "thunk" of the type bar hitting the platen
  const o = a.createOscillator();
  o.frequency.setValueAtTime(kind === 'space' ? 90 : 150, t);
  o.frequency.exponentialRampToValueAtTime(60, t + 0.04);
  const og = a.createGain();
  og.gain.setValueAtTime(0.12, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(og).connect(a.destination);
  o.start(t);
  o.stop(t + 0.06);
}

function bell() {
  const a = ctx();
  const t = a.currentTime;
  click('space');
  for (const [f, v] of [[2093, 0.12], [4186, 0.05]] as const) {
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t + 0.05);
    g.gain.exponentialRampToValueAtTime(v, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(a.destination);
    o.start(t + 0.05);
    o.stop(t + 0.95);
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
      if (e.key === 'Enter') bell();
      else if (e.key === 'Backspace' || e.key === 'Delete') click('back');
      else if (e.key === ' ') click('space');
      else if (e.key.length === 1) click('key');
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
      if (soundOn) try { bell(); } catch { /* ignore */ }
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : 'Sending failed. Please email me directly.';
    } finally {
      send.disabled = false;
      token = '';
      if (widget) (window as any).turnstile.reset(widget);
    }
  });
}
