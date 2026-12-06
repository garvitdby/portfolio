export interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

export interface TargetLike {
  tagName?: string;
  isContentEditable?: boolean;
}

/** True while the visitor is typing into a field, where "/" must stay a normal character. */
export function isTyping(target: TargetLike | null): boolean {
  if (!target) return false;
  return target.isContentEditable === true || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName ?? '');
}

/** Opens site search: Ctrl-K or ⌘-K anywhere, or "/" when not typing in a field (so the contact notepad keeps "/"). */
export function isSearchShortcut(e: KeyLike, target: TargetLike | null): boolean {
  if (e.altKey) return false;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') return true;
  return e.key === '/' && !e.ctrlKey && !e.metaKey && !isTyping(target);
}

/** Search-result title: the page title without the " · <name>" suffix, and "Home" for the home page. */
export function searchTitle(title: string | undefined, name: string): string {
  if (!title) return 'Home';
  const suffix = ` · ${name}`;
  return title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
}
