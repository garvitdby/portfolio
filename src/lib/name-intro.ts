// Hero name intro: "GD" → "Ga Du" → … → "Garvit Dubey".
// At step k each word shows its first k + 1 letters, the words touch at step 0 and get their gap from step 1.
// Positions are x offsets of each letter's left edge from the centre of the visible line.

export function introSteps(widths: number[][]): number {
  return Math.max(...widths.map((w) => w.length));
}

export function visibleCount(len: number, step: number): number {
  return Math.min(len, step + 1);
}

export function introLayout(widths: number[][], gap: number, step: number): number[][] {
  const counts = widths.map((w) => visibleCount(w.length, step));
  const spaces = step === 0 ? 0 : gap * (widths.length - 1);
  const total = widths.reduce((sum, w, j) => sum + w.slice(0, counts[j]).reduce((a, b) => a + b, 0), 0) + spaces;
  let x = -total / 2;
  return widths.map((w, j) => {
    if (j > 0 && step > 0) x += gap;
    let prev = x;
    return w.map((width, i) => {
      if (i >= counts[j]) return prev; // hidden letters wait behind the last shown letter, then slide out of it
      prev = x;
      x += width;
      return prev;
    });
  });
}

// The letter that just appeared in each word at this step (orange), or -1 if the word is already complete.
export function newestLetter(len: number, step: number): number {
  return step < len ? step : -1;
}
