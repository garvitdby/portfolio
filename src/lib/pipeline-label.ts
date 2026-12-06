/**
 * Short label for a pipeline step, for the card art.
 * Drops parentheticals, keeps the part before ':' ',' ';' (or ' + ' when that part is long enough), and clips long text.
 */
export function pipelineLabel(step: string, max = 26): string {
  let s = step.replace(/\s*\([^)]*\)/g, '');
  s = s.split(/:|,|;/)[0].trim();
  // Cut at ' + ' only when the lead phrase can stand alone ("ORB + FLANN …" stays whole).
  const lead = s.split(' + ')[0].trim();
  if (lead.length >= 8) s = lead;
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
