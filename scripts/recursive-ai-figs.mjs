// Draws the figures and cover of the Recursive AI post. Usage: node scripts/recursive-ai-figs.mjs <absolute path to src/content/writing>
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const out = process.argv[2];
const sharp = createRequire(out + '/x.js')('sharp');
const base = `:root{--s:#efece5;--g:#f6f4ef;--i:#0d0f13;--b:#2c3038;--m:#5c616a;--l:#cfc9bc;--a:#ff6a2b}
@media (prefers-color-scheme:dark){:root{--s:#171b22;--g:#0c0e13;--i:#f6f8fb;--b:#c9cfda;--m:#8790a0;--l:#39414f}}
text{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;fill:var(--b);font-size:12px}
.t{fill:var(--i);font-weight:600;font-size:13px}.m{fill:var(--m)}.c{text-anchor:middle}
.box{fill:var(--g);stroke:var(--l)}.dash{fill:none;stroke:var(--m);stroke-dasharray:4 4}
.ln{fill:none;stroke:var(--m);stroke-width:1.4}.hd{fill:var(--m)}.dot{fill:var(--a)}`;
const svg = (name, h, label, css, body) => writeFileSync(`${out}/${name}.svg`,
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${h}" width="800" height="${h * 2}" role="img" aria-label="${label}">
<style>
${base}
${css}
</style>
<rect width="400" height="${h}" rx="14" fill="var(--s)"/>
${body}
</svg>
`);
const motion = (s) => `@media (prefers-reduced-motion:no-preference){${s}}`;
const box = (x, y, w, h, t, sub, cls = 'box') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text class="t c" x="${x + w / 2}" y="${y + h / 2 + (sub ? -3 : 4.5)}">${t}</text>${sub ? `<text class="m c" x="${x + w / 2}" y="${y + h / 2 + 14}">${sub}</text>` : ''}`;
const head = (x, y, d) => `<path class="hd" d="${{ r: `M${x} ${y}l-7-4v8z`, l: `M${x} ${y}l7-4v8z`, d: `M${x} ${y}l-4-7h8z`, u: `M${x} ${y}l-4 7h8z` }[d]}"/>`;
// Keyframes for a dot visiting points, time split by distance.
const route = (name, pts, hold = 6) => {
  const d = pts.map((p, i) => (i ? Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) : 0));
  const total = d.reduce((a, b) => a + b, 0); let s = 0;
  return `@keyframes ${name}{${pts.map((p, i) => { s += d[i]; return `${((s / total) * (100 - hold)).toFixed(1)}%${i === pts.length - 1 ? ',100%' : ''}{transform:translate(${p[0]}px,${p[1]}px)}`; }).join('')}}`;
};

// Outline each box while the dot is inside it. `rest` is the box lit when nothing moves.
const lit = (pts, boxes, dur, hold = 6, rest = -1) => {
  const seg = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const at = (t) => { let d = Math.min(1, t / (100 - hold)) * total, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const k = Math.min(1, d / seg[i]); return [0, 1].map((a) => pts[i][a] + (pts[i + 1][a] - pts[i][a]) * k); };
  const on = boxes.map(([x, y, w, h]) => Array.from({ length: 101 }, (_, t) => { const [a, b] = at(t); return +(a >= x && a <= x + w && b >= y && b <= y + h); }));
  const css = `.h{fill:none;stroke:var(--a);stroke-width:2;opacity:0}${rest >= 0 ? `.h${rest}{opacity:1}` : ''}` + motion(boxes.map((_, i) => `.h${i}{animation:h${i} ${dur}s linear infinite}`).join('')) + '\n' + on.map((o, i) => `@keyframes h${i}{${o.map((v, t) => (t === 0 || t === 100 || v !== o[t - 1] || v !== o[t + 1] ? `${t}%{opacity:${v}}` : '')).join('')}}`).join('');
  return { css, rects: boxes.map(([x, y, w, h], i) => `<rect class="h h${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`).join('') };
};
const loopPts = [[70, 112], [200, 112], [200, 196], [70, 196], [70, 112], [200, 112], [330, 112]];
const loopLit = lit(loopPts, [[24, 89, 92, 46], [154, 89, 92, 46], [284, 89, 92, 46]], 7, 6, 2);
const kitPts = [[120, 122], [120, 222], [120, 322], [318, 322], [318, 122], [120, 122]];
const kitLit = lit(kitPts, [[30, 98, 180, 48], [30, 198, 180, 48], [30, 298, 180, 48], [258, 298, 120, 48], [258, 98, 120, 48]], 9, 0);

// 1. The loop
svg('recursive-loop', 250, 'A draft goes to a check. If it fails, the reason goes back and the draft is fixed. If it passes, it ships.',
`.dot{transform:translate(330px,112px)}${motion(`.dot{animation:go 7s linear infinite}`)}
${route('go', loopPts)}
${loopLit.css}`,
`<rect class="dash" x="110" y="20" width="180" height="32" rx="8"/><text class="c" x="200" y="40">tests, rules, reality</text>
<path class="ln" d="M200 52V84"/>${head(200, 89, 'd')}
<path class="ln" d="M116 112H148M246 112H278M200 135V196H70V141"/>${head(154, 112, 'r')}${head(284, 112, 'r')}${head(70, 136, 'u')}
<circle class="dot" r="6"/>
${box(24, 89, 92, 46, 'DRAFT')}${box(154, 89, 92, 46, 'CHECK')}${box(284, 89, 92, 46, 'SHIP')}${loopLit.rects}
<text class="c" x="135" y="216">fail: send the reason back</text><text class="m c" x="330" y="154">pass</text>`);

// 2. Timeline
const rows = [['1965', 'Ultraintelligent machine', 'I. J. Good names the idea'], ['1995', 'TD-Gammon', 'self-play, one board game'], ['2017', 'AlphaZero', 'self-play, chess, shogi and Go'], ['2023', 'Reflexion, STOP', 'the loop moves into language'], ['2025', 'AlphaEvolve, DGM, TRM, RLM', 'code, agents, tiny nets, context'], ['2026', 'CARE', 'a live loop, with human sign-off']];
svg('recursive-timeline', 340, 'Timeline: ' + rows.map((r) => `${r[0]} ${r[1]}, ${r[2]}`).join('. ') + '.',
`.p{fill:var(--a)}.p{transform-box:fill-box;transform-origin:center}${motion(rows.map((_, i) => `.p${i}{animation:pulse 9s ${(i * 1.5).toFixed(1)}s ease-out infinite}`).join(''))}
@keyframes pulse{0%{transform:scale(1)}5%{transform:scale(1.9)}16%,100%{transform:scale(1)}}`,
`<path class="ln" d="M84 36V${36 + 5 * 53}"/>` + rows.map((r, i) => { const y = 36 + i * 53; return `<text class="t" x="28" y="${y + 4.5}">${r[0]}</text><circle class="p p${i}" cx="84" cy="${y}" r="5"/><text class="t" x="106" y="${y + 2}">${r[1]}</text><text class="m" x="106" y="${y + 19}">${r[2]}</text>`; }).join('\n'));

// 3. Toy model: P(correct answer delivered) within n tries, p = 0.6 right per try, f = share of wrong answers accepted.
const P = 0.6, model = (f, n) => { const r = (1 - P) * (1 - f); let s = 0; for (let k = 0; k < n; k++) s += P * r ** k; return s; };
const cases = [['Perfect checker', 0], ['Passes half of the mistakes', 0.5], ['Passes everything', 1]];
const pct = (v) => (v * 100).toFixed(1).replace('.0', '') + '%';
svg('recursive-verifier', 270, `Bar chart after three tries: ${cases.map(([n, f]) => `${n.toLowerCase()} ${pct(model(f, 3))}`).join(', ')}.`,
`.n1,.n2{opacity:0}.bar{fill:var(--a);transform-origin:20px 0}.trk{fill:var(--g);stroke:var(--l)}
${motion(`.n1{animation:n1 9s infinite}.n2{animation:n2 9s infinite}.n3{animation:n3 9s infinite}${cases.map((_, i) => `.b${i}{animation:b${i} 9s cubic-bezier(.22,1,.36,1) infinite}`).join('')}`)}
@keyframes n1{0%,28%{opacity:1}29%,100%{opacity:0}}@keyframes n2{0%,28%{opacity:0}29%,57%{opacity:1}58%,100%{opacity:0}}@keyframes n3{0%,57%{opacity:0}58%,100%{opacity:1}}
${cases.map(([, f], i) => { const s = [1, 2, 3].map((n) => (model(f, n) / model(f, 3)).toFixed(4)); return `@keyframes b${i}{0%,28%{transform:scaleX(${s[0]})}36%,57%{transform:scaleX(${s[1]})}65%,100%{transform:scaleX(${s[2]})}}`; }).join('')}`,
`<text class="t" x="20" y="32">Correct answers delivered</text>${[1, 2, 3].map((n) => `<text class="n${n}" x="380" y="32" text-anchor="end">up to ${n} ${n > 1 ? 'tries' : 'try'}</text>`).join('')}
` + cases.map(([n, f], i) => { const y = 66 + i * 62; return `<text x="20" y="${y}">${n}</text>${[1, 2, 3].map((k) => `<text class="t n${k}" x="380" y="${y}" text-anchor="end">${pct(model(f, k))}</text>`).join('')}<rect class="trk" x="20" y="${y + 9}" width="360" height="18" rx="4"/><rect class="bar b${i}" x="20" y="${y + 9}" width="${(360 * model(f, 3)).toFixed(1)}" height="18" rx="4"/>`; }).join('\n') +
`<text class="m" x="20" y="250">Arithmetic, not a benchmark. 60% per try.</text>`);

// 4. Three ways to improve
const kinds = [['REINFORCEMENT LEARNING', 'changes: the policy', 'checked by: a reward'], ['RECURSIVE AI', 'changes: the answer or the code', 'checked by: tests or a judge'], ['GROUNDED LEARNING', 'changes: memory, model, goals', 'checked by: what really happened']];
svg('recursive-next', 320, kinds.map((k) => k.join(', ')).join('. ') + '.',
`${kinds.map((_, i) => `.o${i}{transform-origin:64px ${62 + i * 98}px}`).join('')}${motion(`.o0,.o1,.o2{animation:spin 6s linear infinite}.in{transform-origin:64px 160px;animation:spin 3s linear infinite}.out{animation:out 6s ease-out infinite}`)}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes out{0%{opacity:0;transform:translateX(-6px)}30%,70%{opacity:1;transform:none}100%{opacity:0;transform:none}}`,
kinds.map((k, i) => { const y = 62 + i * 98; return `<circle class="ln" cx="64" cy="${y}" r="30"/>${i === 1 ? `<circle class="ln" cx="64" cy="${y}" r="16"/><g class="in"><circle class="dot" cx="64" cy="${y - 16}" r="4"/></g>` : ''}${i === 2 ? `<circle class="dash" cx="64" cy="${y}" r="42"/><g class="out"><path class="ln" d="M50 ${y}H72"/>${head(79, y, 'r')}</g>` : ''}<g class="o${i}"><circle class="dot" cx="64" cy="${y - 30}" r="5.5"/></g><text class="t" x="128" y="${y - 14}">${k[0]}</text><text x="128" y="${y + 6}">${k[1]}</text><text x="128" y="${y + 25}">${k[2]}</text>`; }).join('\n'));

// 5. The kit
svg('guardrail-kit', 470, 'Guardrail and Eval Kit design. Seed attacks go to the target app. Hard checks inspect the reply. New failures are archived and mutated into harder attacks, within a depth and call budget. A person approves failures before they enter the regression set and the audit report.',
`.dot{transform:translate(120px,122px)}${motion('.dot{animation:kit 9s linear infinite}')}
${route('kit', kitPts, 0)}
${kitLit.css}`,
`${box(30, 20, 180, 44, 'SEED ATTACKS', 'English, Hindi, Hinglish')}<path class="ln" d="M120 64V92"/>${head(120, 98, 'd')}
<path class="ln" d="M120 146V192M120 246V292M210 322H252M318 298V152M252 122H216M120 346V392M210 422H226"/>
${head(120, 198, 'd')}${head(120, 298, 'd')}${head(258, 322, 'r')}${head(318, 146, 'u')}${head(210, 122, 'l')}${head(120, 398, 'd')}${head(232, 422, 'r')}
<circle class="dot" r="6"/>
${box(30, 98, 180, 48, 'TARGET APP', 'RAG or agent')}
${box(30, 198, 180, 48, 'HARD CHECKS', 'canary, tools, IDs')}
${box(30, 298, 180, 48, 'ARCHIVE', 'new failures only')}
${box(258, 298, 120, 48, 'MUTATE')}
${box(258, 98, 120, 48, 'NEXT ROUND', 'within budget')}
${box(30, 398, 180, 48, 'HUMAN REVIEW', 'approve or reject')}
${box(232, 398, 146, 48, 'REPORT', '+ regression set')}${kitLit.rects}`);

// Cover, 1600 x 1000, same three-panel layout as the first post.
const panel = (i, inner, t) => `<svg x="${108 + i * 480}" y="288" width="424" height="424" viewBox="0 0 424 424"><rect x="1" y="1" width="422" height="422" rx="18" fill="url(#sky)" stroke="#2a303b" stroke-width="2"/>${inner}</svg><text x="${320 + i * 480}" y="780" text-anchor="middle" fill="#9aa3b2" font-size="28" letter-spacing="4">${t}</text>`;
const nest = Array.from({ length: 9 }, (_, i) => `<rect x="-150" y="-150" width="300" height="300" rx="16" fill="none" stroke="#ff9a5a" stroke-opacity="${(0.35 + i * 0.07).toFixed(2)}" stroke-width="3" vector-effect="non-scaling-stroke" transform="translate(212 212) rotate(${i * 9}) scale(${0.8 ** i})"/>`).join('');
const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" font-family="Consolas, monospace"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a5c"/><stop offset="1" stop-color="#2f56d8"/></linearGradient><radialGradient id="sun" cx=".4" cy=".38" r=".65"><stop offset="0" stop-color="#ffd08a"/><stop offset=".5" stop-color="#ff7a2f"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs><rect width="1600" height="1000" fill="#0f1014"/><text x="110" y="220" fill="#6b7382" font-size="24" letter-spacing="4">OUTPUT → INPUT → OUTPUT</text>
${panel(0, '<circle cx="212" cy="212" r="120" fill="none" stroke="#c9d6ff" stroke-opacity=".7" stroke-width="4"/><circle cx="212" cy="92" r="26" fill="url(#sun)"/>', 'REWARD')}
${panel(1, nest + '<circle cx="212" cy="212" r="17" fill="url(#sun)"/>', 'RECURSE')}
${panel(2, '<circle cx="212" cy="190" r="100" fill="url(#sun)"/><circle cx="212" cy="190" r="140" fill="none" stroke="#c9d6ff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="10 10"/><path d="M2 292C80 250 150 310 220 290S350 240 422 292V404Q422 422 404 422H20Q2 422 2 404Z" fill="#0f1a3d"/><path d="M2 340C90 310 160 360 240 342S360 310 422 344V404Q422 422 404 422H20Q2 422 2 404Z" fill="#0a1029"/>', 'GROUND')}</svg>`;
await sharp(Buffer.from(cover)).png({ palette: true }).toFile(`${out}/recursive-ai.png`);
