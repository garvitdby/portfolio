// Cloudflare Turnstile, loaded once and only when a form needs it (the notepad and the GARV chat).
let loading: Promise<void> | null = null;

export function loadTurnstile(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loading = null; s.remove(); reject(new Error('turnstile')); };
    document.head.append(s);
  });
  return loading;
}
