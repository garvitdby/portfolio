import { matchesQuery } from '../lib/project-search';

/** Search, category chips, keyboard table and preview panel on /projects. */
export function initProjectsIndex(root: HTMLElement) {
  const search = root.querySelector<HTMLInputElement>('[data-search]')!;
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-cat]')];
  const items = [...root.querySelectorAll<HTMLElement>('[data-item]')];
  const result = root.querySelector<HTMLElement>('[data-result]')!;
  const empty = root.querySelector<HTMLElement>('[data-empty]')!;
  const previews = [...root.querySelectorAll<HTMLElement>('[data-preview]')];
  let cat = '';

  function apply() {
    let shown = 0;
    for (const el of items) {
      const ok = matchesQuery(el.dataset.hay ?? '', search.value) && (!cat || el.dataset.category === cat);
      el.hidden = !ok;
      if (ok) shown++;
    }
    root.querySelectorAll<HTMLElement>('[data-group]').forEach((g) => {
      g.hidden = !g.querySelector('[data-item]:not([hidden])');
    });
    result.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}`;
    empty.hidden = shown > 0;
    const firstRow = root.querySelector<HTMLElement>('tr[data-item]:not([hidden])');
    if (firstRow) preview(firstRow.dataset.slug!);
  }

  function preview(slug: string) {
    previews.forEach((p) => (p.hidden = p.dataset.preview !== slug));
    root.querySelectorAll<HTMLElement>('tr[data-item]').forEach((r) => r.classList.toggle('is-active', r.dataset.slug === slug));
  }

  search.addEventListener('input', apply);
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      cat = chip.dataset.cat ?? '';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      apply();
    }),
  );

  // "/" focuses search unless the visitor is already typing somewhere.
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key !== '/' || e.metaKey || e.ctrlKey || t.closest('input, textarea, [contenteditable]')) return;
    e.preventDefault();
    search.focus();
  });

  // Table: arrows move between visible rows, Enter follows the focused link (native).
  const rowLinks = () => [...root.querySelectorAll<HTMLAnchorElement>('tr[data-item]:not([hidden]) a')];
  root.querySelector('[data-table]')?.addEventListener('keydown', (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key !== 'ArrowDown' && ke.key !== 'ArrowUp') return;
    const links = rowLinks();
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    ke.preventDefault();
    links[Math.min(links.length - 1, Math.max(0, i + (ke.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
  root.querySelectorAll<HTMLElement>('tr[data-item]').forEach((row) => {
    const show = () => preview(row.dataset.slug!);
    row.addEventListener('mouseenter', show);
    row.addEventListener('focusin', show);
  });

  apply();
}
