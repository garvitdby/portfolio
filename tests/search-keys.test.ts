import { describe, expect, it } from 'vitest';
import { isSearchShortcut, isTyping, searchTitle } from '../src/lib/search-keys';

const key = (k: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = {}) => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...mods,
});

describe('search shortcuts', () => {
  it('opens with Ctrl-K and ⌘-K, even while typing', () => {
    expect(isSearchShortcut(key('k', { ctrlKey: true }), null)).toBe(true);
    expect(isSearchShortcut(key('K', { metaKey: true }), { tagName: 'TEXTAREA' })).toBe(true);
  });
  it('opens with "/" only when not typing in a field', () => {
    expect(isSearchShortcut(key('/'), { tagName: 'BODY' })).toBe(true);
    expect(isSearchShortcut(key('/'), { tagName: 'TEXTAREA' })).toBe(false);
    expect(isSearchShortcut(key('/'), { tagName: 'INPUT' })).toBe(false);
    expect(isSearchShortcut(key('/'), { tagName: 'DIV', isContentEditable: true })).toBe(false);
  });
  it('ignores other keys and Alt combinations', () => {
    expect(isSearchShortcut(key('k'), null)).toBe(false);
    expect(isSearchShortcut(key('k', { ctrlKey: true, altKey: true }), null)).toBe(false);
    expect(isSearchShortcut(key('/', { ctrlKey: true }), null)).toBe(false);
  });
  it('knows which elements take typing', () => {
    expect(isTyping(null)).toBe(false);
    expect(isTyping({ tagName: 'SELECT' })).toBe(true);
    expect(isTyping({ tagName: 'A' })).toBe(false);
  });
});

describe('search result titles', () => {
  it('drops the name suffix and calls the home page Home', () => {
    expect(searchTitle('About · Garvit Dubey', 'Garvit Dubey')).toBe('About');
    expect(searchTitle('TriNetra: Awake, Aware, Always · Garvit Dubey', 'Garvit Dubey')).toBe('TriNetra: Awake, Aware, Always');
    expect(searchTitle(undefined, 'Garvit Dubey')).toBe('Home');
    expect(searchTitle('Something else', 'Garvit Dubey')).toBe('Something else');
  });
});
