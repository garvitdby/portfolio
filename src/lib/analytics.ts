/** Cloudflare Web Analytics site tokens are 32 hex characters. */
export const TOKEN_PATTERN = /^[0-9a-f]{32}$/;

/** The beacon's data-cf-beacon value, or null (no beacon) when the token is missing or malformed, or outside production. */
export function beaconConfig(token: string, isProd: boolean): string | null {
  const t = token.trim();
  if (!isProd || !TOKEN_PATTERN.test(t)) return null;
  return JSON.stringify({ token: t });
}
