const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-01' → 'Jan 2026'. Throws on bad input so a data typo fails the build. */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) throw new Error(`Bad YYYY-MM: ${ym}`);
  return `${MONTHS[m - 1]} ${y}`;
}

/** '2025-12-30' → 'Dec 30, 2025'. No Date/Intl, so no timezone shifts. */
export function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) throw new Error(`Bad YYYY-MM-DD: ${ymd}`);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
