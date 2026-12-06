// Contact notepad settings. The Turnstile site key is public by design (the secret lives only in Cloudflare).
// Until TURNSTILE_SECRET is set on the Worker at deploy, /api/contact answers 503 and the page asks visitors to email directly.
export const contact = {
  endpoint: '/api/contact',
  turnstileSiteKey: '0x4AAAAAAGhn9vZbaWBm_Kbm',
};
