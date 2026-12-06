export interface NavItem {
  href: string;
  label: string;
}

/**
 * Main menu, numbered 01, 02, … in the overlay. Links end in "/" (the built URL), so there is no redirect hop.
 */
export function buildNav(opts: { hasPosts: boolean }): NavItem[] {
  return [
    { href: '/', label: 'Home' },
    { href: '/projects/', label: 'Projects' },
    ...(opts.hasPosts ? [{ href: '/writing/', label: 'Writing' }] : []),
    { href: '/about/', label: 'About' },
    { href: '/resume/', label: 'Resume' },
  ];
}

/** True when `href` is the current page (or a section of it, e.g. /projects/x). */
export function isCurrent(href: string, pathname: string): boolean {
  const strip = (p: string) => (p.length > 1 ? p.replace(/\/$/, '') : p);
  const h = strip(href);
  const p = strip(pathname);
  return h === '/' ? p === '/' : p === h || p.startsWith(`${h}/`);
}
