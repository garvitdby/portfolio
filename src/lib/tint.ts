/** Soft pastel card tints. Each project keeps the same tint everywhere (tiles, preview card, its own page). */
export const TINTS = ['sage', 'lilac', 'rose', 'sand', 'sky'] as const;
export type Tint = (typeof TINTS)[number];

/** Tint for the item at `index` in a list, cycling through the palette. */
export const tintAt = (index: number): Tint => TINTS[((index % TINTS.length) + TINTS.length) % TINTS.length];

/** CSS custom property value for a tint, for `style={`--card: ${cardVar(t)}`}`. */
export const cardVar = (t: Tint) => `var(--tint-${t})`;
