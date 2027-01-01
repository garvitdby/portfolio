// Draws the figures and cover of the January 2027 posts. Usage: node scripts/post-figs-2027.mjs <absolute path to src/content/writing>
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const out = process.argv[2];
const sharp = createRequire(out + '/x.js')('sharp');
const base = `:root{--s:#efece5;--g:#f6f4ef;--i:#0d0f13;--b:#2c3038;--m:#5c616a;--l:#cfc9bc;--a:#ff6a2b}
@media (prefers-color-scheme:dark){:root{--s:#171b22;--g:#0c0e13;--i:#f6f8fb;--b:#c9cfda;--m:#8790a0;--l:#39414f}}
text{font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;fill:var(--b);font-size:12px}
.t{fill:var(--i);font-weight:600;font-size:13px}.m{fill:var(--m)}.e{text-anchor:end}.c{text-anchor:middle}
.ln{fill:none;stroke:var(--m);stroke-width:1.4}.trk{fill:var(--g);stroke:var(--l)}.mk{fill:var(--m)}.bar{fill:var(--a)}.soft{fill:var(--m);opacity:.55}`;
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
// Bars fill quickly one after another, then rest at their true length for most of the loop. Without motion they rest at full length.
const grow = (n, x) => `.g{transform-origin:${x}px 0}${motion(Array.from({ length: n }, (_, i) => `.g${i}{animation:g${i} 14s cubic-bezier(.22,1,.36,1) infinite}`).join(''))}
${Array.from({ length: n }, (_, i) => `@keyframes g${i}{0%,${i * 3}%{transform:scaleX(0)}${6 + i * 3}%,100%{transform:scaleX(1)}}`).join('')}`;

// ---- Are We Out of Algorithms? ----

const rows = [['2009', 'Effectiveness of data', 'essay: simple method, more data'], ['2012', 'AlexNet', '1.3 million labelled images'], ['2017', 'Transformer', 'a true algorithmic jump'], ['2020', 'Scaling laws', 'model, data and compute grow together'], ['2022', 'Chinchilla', 'smaller model, four times more text'], ['2024', 'DCLM', 'same recipe, better filtered text']];
svg('data-timeline', 340, 'Timeline: ' + rows.map((r) => `${r[0]} ${r[1]}, ${r[2]}`).join('. ') + '.',
`.p{fill:var(--a);transform-box:fill-box;transform-origin:center}${motion(rows.map((_, i) => `.p${i}{animation:pulse 9s ${(i * 1.5).toFixed(1)}s ease-out infinite}`).join(''))}
@keyframes pulse{0%{transform:scale(1)}5%{transform:scale(1.9)}16%,100%{transform:scale(1)}}`,
`<path class="ln" d="M84 36V${36 + 5 * 53}"/>` + rows.map((r, i) => { const y = 36 + i * 53; return `<text class="t" x="28" y="${y + 4.5}">${r[0]}</text><circle class="p p${i}" cx="84" cy="${y}" r="5"/><text class="t" x="106" y="${y + 2}">${r[1]}</text><text class="m" x="106" y="${y + 19}">${r[2]}</text>`; }).join('\n'));

const gains = [['Better data', 12.0, 'bar'], ['Better model recipes', 3.7, 'soft']];
svg('data-vs-models', 212, 'Bar chart of training efficiency gained from 2019 to 2025: better data 12.0 times, better model recipes 3.7 times.',
grow(2, 20),
`<text class="t" x="20" y="32">Training efficiency gained, 2019 to 2025</text>` + gains.map(([n, v, c], i) => { const y = 66 + i * 58; return `<text x="20" y="${y}">${n}</text><text class="t e" x="380" y="${y}">${v.toFixed(1)}x</text><rect class="trk" x="20" y="${y + 9}" width="360" height="18" rx="4"/><rect class="${c} g g${i}" x="20" y="${y + 9}" width="${(360 * v / 12).toFixed(1)}" height="18" rx="4"/>`; }).join('\n') +
`<text class="m" x="20" y="190">Patel and Han, 2026. Small models only.</text>`);

// Log scale: 1 billion (10^9) at x=30 to 1,000 trillion (10^15) at x=370.
const X = (v) => 30 + (Math.log10(v) - 9) / 6 * 340;
const stock = [['OpenWebText dataset, 2019', 9e9, '9 billion'], ['Read by the DCLM model, 2024', 2.6e12, '2.6 trillion'], ['Useful public human text', 3e14, '300 trillion']];
svg('data-stock', 268, 'Scale of text measured in tokens. OpenWebText, 2019: about 9 billion. DCLM model, 2024: 2.6 trillion. Whole useful stock of public human text: about 300 trillion, with a range from 100 to 1,000 trillion.',
`.d{transform-box:fill-box;transform-origin:center}${motion(stock.map((_, i) => `.d${i}{animation:pop 14s ${(i * 0.4).toFixed(1)}s ease-out infinite backwards}`).join(''))}
@keyframes pop{0%{transform:scale(0)}6%{transform:scale(1.5)}11%,100%{transform:scale(1)}}`,
`<text class="t" x="20" y="32">Text measured in tokens</text>` + stock.map(([name, v, n], i) => { const y = 64 + i * 52; return `<text x="20" y="${y}">${name}</text><text class="t e" x="380" y="${y}">${n}</text><path class="ln" opacity=".45" d="M30 ${y + 16}H370"/>${i === 2 ? `<rect class="soft" x="${X(1e14).toFixed(1)}" y="${y + 11}" width="${(X(1e15) - X(1e14)).toFixed(1)}" height="10" rx="5"/>` : ''}<circle class="bar d d${i}" cx="${X(v).toFixed(1)}" cy="${y + 16}" r="6"/>`; }).join('\n') +
[[1e9, '1 billion', ''], [1e12, '1 trillion', 'c'], [1e15, '1,000 trillion', 'e']].map(([v, n, c]) => `<path class="ln" d="M${X(v)} 204v6"/><text class="m ${c}" x="${c === 'e' ? 380 : c ? X(v) : 20}" y="226">${n}</text>`).join('') +
`<path class="ln" d="M30 204H370"/><text class="m" x="20" y="250">Each step right is ten times more.</text>`);

const right = (f) => (0.8 * 0.95) / (0.8 * 0.95 + 0.2 * f);
const checks = [['No check', 0.8], ['Misses half of the mistakes', right(0.5)], ['Misses one mistake in ten', right(0.1)]];
const pct = (v) => `${(v * 100).toFixed(1).replace('.0', '')}%`;
svg('data-checker', 270, `Bar chart of the share of kept examples that are right: ${checks.map(([n, v]) => `${n.toLowerCase()} ${pct(v)}`).join(', ')}.`,
grow(3, 20),
`<text class="t" x="20" y="32">Kept examples that are right</text>` + checks.map(([n, v], i) => { const y = 66 + i * 62; return `<text x="20" y="${y}">${n}</text><text class="t e" x="380" y="${y}">${pct(v)}</text><rect class="trk" x="20" y="${y + 9}" width="360" height="18" rx="4"/><rect class="bar g g${i}" x="20" y="${y + 9}" width="${(360 * v).toFixed(1)}" height="18" rx="4"/>`; }).join('\n') +
`<text class="m" x="20" y="250">Arithmetic, not a benchmark. Starts 80% right.</text>`);

// Cover, 1600 x 1000, same three-panel layout as the earlier posts.
const panel = (i, inner, t) => `<svg x="${108 + i * 480}" y="288" width="424" height="424" viewBox="0 0 424 424"><rect x="1" y="1" width="422" height="422" rx="18" fill="url(#sky)" stroke="#2a303b" stroke-width="2"/>${inner}</svg><text x="${320 + i * 480}" y="780" text-anchor="middle" fill="#9aa3b2" font-size="28" letter-spacing="4">${t}</text>`;
const cover = (kicker, panels) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" font-family="Consolas, monospace"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a5c"/><stop offset="1" stop-color="#2f56d8"/></linearGradient><radialGradient id="sun" cx=".4" cy=".38" r=".65"><stop offset="0" stop-color="#ffd08a"/><stop offset=".5" stop-color="#ff7a2f"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs><rect width="1600" height="1000" fill="#0f1014"/><text x="110" y="220" fill="#6b7382" font-size="24" letter-spacing="4">${kicker}</text>${panels.map(([inner, t], i) => panel(i, inner, t)).join('')}</svg>`;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const good = (x, y, r = 11) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="url(#sun)"/>`;
const bad = (x, y, r = 10) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="none" stroke="#c9d6ff" stroke-opacity=".75" stroke-width="3"/>`;
const scatter = Array.from({ length: 49 }, (_, i) => { const x = 50 + (i % 7) * 54 + (rnd() - 0.5) * 38, y = 50 + Math.floor(i / 7) * 54 + (rnd() - 0.5) * 38; return rnd() < 0.65 ? good(x, y) : bad(x, y); }).join('');
const gate = Array.from({ length: 12 }, (_, i) => { const x = 40 + (i % 3) * 52 + (i % 2) * 8, y = 92 + Math.floor(i / 3) * 78; return (i * 5) % 3 ? good(x, y) : bad(x, y); }).join('') + `<path d="M212 40V384" stroke="#c9d6ff" stroke-width="5" stroke-dasharray="16 14" stroke-linecap="round"/>` + Array.from({ length: 8 }, (_, i) => good(276 + (i % 2) * 72, 92 + Math.floor(i / 2) * 78)).join('');
const grid = Array.from({ length: 36 }, (_, i) => good(72 + (i % 6) * 56, 72 + Math.floor(i / 6) * 56, 13)).join('');
await sharp(Buffer.from(cover('MORE → BETTER', [[scatter, 'COLLECT'], [gate, 'CHECK'], [grid, 'LEARN']]))).png({ palette: true }).toFile(`${out}/data-after-algorithms.png`);

// ---- Harvest Now, Decrypt Later ----

const node = (x, y, w, t, sub) => `<rect class="trk" x="${x}" y="${y}" width="${w}" height="48" rx="8"/><text class="t c" x="${x + w / 2}" y="${y + (sub ? 21 : 29)}">${t}</text>${sub ? `<text class="m c" x="${x + w / 2}" y="${y + 37}">${sub}</text>` : ''}`;
svg('harvest-flow', 300, 'Diagram. An encrypted message goes from you to your bank. A copy drops into storage, waits for years, and is opened when a quantum computer arrives.',
`.k{fill:var(--a)}.dash{fill:none;stroke:var(--m);stroke-width:1.4;stroke-dasharray:5 5}
${motion('.k1{animation:send 9s linear infinite}.k2{animation:copy 9s linear infinite}.k3{animation:open 9s linear infinite}')}
@keyframes send{0%{transform:translate(-170px,0)}22%,100%{transform:translate(0,0)}}
@keyframes copy{0%,11%{transform:translate(0,-96px);opacity:0}12%{transform:translate(0,-96px);opacity:1}26%,100%{transform:translate(0,0);opacity:1}}
@keyframes open{0%,62%{transform:translate(-160px,0);opacity:0}63%{transform:translate(-160px,0);opacity:1}78%,100%{transform:translate(0,0);opacity:1}}`,
`<text class="t" x="20" y="32">Today</text>${node(20, 52, 92, 'You')}${node(288, 52, 92, 'Your bank')}<path class="ln" d="M112 76H288"/><rect class="k k1" x="270" y="69" width="14" height="14" rx="3"/>
<path class="dash" d="M116 76V164"/>${node(56, 164, 120, 'Stored copy', 'waits for years')}<rect class="k k2" x="109" y="157" width="14" height="14" rx="3"/>
<path class="dash" d="M176 188H250"/>${node(250, 164, 130, 'Opened', 'quantum computer')}<rect class="k k3" x="276" y="157" width="14" height="14" rx="3"/>
<text class="t" x="20" y="250">Later</text><text class="m" x="20" y="272">The copy keeps its old lock. Changing it now</text><text class="m" x="20" y="288">does not protect what was already taken.</text>`);

// Log scale: 10 thousand at x=30 to 100 million at x=370.
const Q = (v) => 30 + (Math.log10(v) - 4) / 4 * 340;
const qubits = [['Gidney and Ekerå, 2019', 2e7, '20 million'], ['Gidney, 2025', 1e6, 'under 1 million'], ['Cat qubits, 2026 preprint', 2.3e4, 'about 23,000']];
svg('harvest-qubits', 268, 'Estimated qubits needed to break RSA-2048: 20 million in 2019, under 1 million in 2025, about 23,000 cat qubits in a 2026 preprint.',
`.d{transform-box:fill-box;transform-origin:center}${motion(qubits.map((_, i) => `.d${i}{animation:pop 14s ${(i * 0.4).toFixed(1)}s ease-out infinite backwards}`).join(''))}
@keyframes pop{0%{transform:scale(0)}6%{transform:scale(1.5)}11%,100%{transform:scale(1)}}`,
`<text class="t" x="20" y="32">Qubits needed to break RSA-2048</text>` + qubits.map(([name, v, n], i) => { const y = 64 + i * 52; return `<text x="20" y="${y}">${name}</text><text class="t e" x="380" y="${y}">${n}</text><path class="ln" opacity=".45" d="M30 ${y + 16}H370"/><circle class="bar d d${i}" cx="${Q(v).toFixed(1)}" cy="${y + 16}" r="6"/>`; }).join('\n') +
`<path class="ln" d="M30 204H370"/>` + [[1e4, '10 thousand', ''], [1e6, '1 million', 'c'], [1e8, '100 million', 'e']].map(([v, n, c]) => `<path class="ln" d="M${Q(v)} 204v6"/><text class="m ${c}" x="${c === 'e' ? 380 : c ? Q(v) : 20}" y="226">${n}</text>`).join('') +
`<text class="m" x="20" y="250">Estimates on paper. Different qubit types.</text>`);

const MACHINE = 8, MIGRATE = 3;
const secrets = [['Card number', 4], ['Trade secret', 10], ['Health record', 50]];
const T = (years) => 360 * years / 55;
svg('harvest-mosca', 282, `Years needed, secret time plus ${MIGRATE} years to migrate, against a machine assumed in ${MACHINE} years. ${secrets.map(([n, s]) => `${n} ${s + MIGRATE} years`).join(', ')}.`,
grow(3, 20) + `\n.lim{stroke:var(--i);stroke-width:2;stroke-dasharray:4 4}`,
`<text class="t" x="20" y="32">Years it needs to be safe</text>` + secrets.map(([n, s], i) => { const y = 66 + i * 58; const need = s + MIGRATE; return `<text x="20" y="${y}">${n}</text><text class="t e" x="380" y="${y}">${need} years</text><rect class="trk" x="20" y="${y + 9}" width="360" height="18" rx="4"/><rect class="${need > MACHINE ? 'bar' : 'soft'} g g${i}" x="20" y="${y + 9}" width="${T(need).toFixed(1)}" height="18" rx="4"/>`; }).join('\n') +
`<path class="lim" d="M${(20 + T(MACHINE)).toFixed(1)} 72V96M${(20 + T(MACHINE)).toFixed(1)} 130V154M${(20 + T(MACHINE)).toFixed(1)} 188V224"/><text class="t" x="${(20 + T(MACHINE)).toFixed(1)}" y="240">Machine, assumed in ${MACHINE} years</text><text class="m" x="20" y="264">Orange runs past the line, so it is exposed.</text>`);

const YX = (y) => 128 + (y - 2026) / 9 * 240;
const plans = [['India, critical', [2027, 2028, 2029], 1], ['India, others', [2028, 2030, 2033], 1], ['European Union', [2026, 2030], 0], ['United States', [2030, 2031, 2035], 0], ['United Kingdom', [2028, 2031, 2035], 0]];
svg('harvest-timeline', 290, 'Target years. ' + plans.map(([n, ys]) => `${n}: ${ys.join(', ')}`).join('. ') + '.',
`.d{transform-box:fill-box;transform-origin:center}${motion([0, 1, 2].map((i) => `.d${i}{animation:pop 12s ${(i * 0.7).toFixed(1)}s ease-out infinite}`).join(''))}
@keyframes pop{0%{transform:scale(1)}4%{transform:scale(1.7)}10%,100%{transform:scale(1)}}`,
`<text class="t" x="20" y="32">Target years</text>` + [2026, 2029, 2032, 2035].map((y) => `<text class="m c" x="${YX(y)}" y="58">${y}</text><path class="ln" opacity=".25" d="M${YX(y)} 66V256"/>`).join('') +
plans.map(([n, ys, home], i) => { const y = 84 + i * 40; return `<text${home ? ' class="t"' : ''} style="font-size:11px" x="20" y="${y + 4}">${n}</text><path class="ln" d="M${YX(ys[0])} ${y}H${YX(ys.at(-1))}"/>${ys.map((v, j) => `<circle class="${home ? 'bar' : 'mk'} d d${j}" cx="${YX(v).toFixed(1)}" cy="${y}" r="5.5"/>`).join('')}`; }).join('\n') +
`<text class="m" x="20" y="276">Last dot is the final target shown.</text>`);

const market = [['India, 2030', 0.0201, 'USD 20.1 million'], ['World, 2030', 2.84, 'USD 2.84 billion'], ['World, 2031', 3.8, 'USD 3.80 billion'], ['World, 2032', 6.16, 'USD 6.16 billion']];
svg('harvest-market', 312, 'Market forecasts: ' + market.map((m) => `${m[0]} ${m[2]}`).join(', ') + '. Different firms and definitions.',
grow(4, 20),
`<text class="t" x="20" y="32">Market forecasts that do not agree</text>` + market.map(([n, v, t], i) => { const y = 66 + i * 56; return `<text x="20" y="${y}">${n}</text><text class="t e" x="380" y="${y}">${t}</text><rect class="trk" x="20" y="${y + 9}" width="360" height="18" rx="4"/><rect class="${i ? 'soft' : 'bar'} g g${i}" x="20" y="${y + 9}" width="${Math.max(2, 360 * v / 6.16).toFixed(1)}" height="18" rx="${i ? 4 : 1}"/>`; }).join('\n') +
`<text class="m" x="20" y="292">Different firms, years and definitions.</text>`);

const lock = (x, y, open, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M14 ${open ? 20 : 30}V18a16 16 0 0 1 32 0V${open ? 8 : 30}" fill="none" stroke="#c9d6ff" stroke-width="6" stroke-linecap="round"${open ? ' transform="translate(0 -4)"' : ''}/><rect x="4" y="28" width="52" height="40" rx="8" fill="${open ? 'none' : 'url(#sun)'}" stroke="${open ? '#ff9a4d' : 'none'}" stroke-width="5"/></g>`;
const harvest = lock(70, 70, 0, 1.6) + lock(258, 70, 0, 1.6) + `<path d="M176 130H246" stroke="#c9d6ff" stroke-width="5" stroke-dasharray="12 12"/>` + lock(70, 240, 0, 1.6) + lock(258, 240, 0, 1.6) + `<path d="M176 300H246" stroke="#c9d6ff" stroke-width="5" stroke-dasharray="12 12"/>`;
const stack = Array.from({ length: 16 }, (_, i) => lock(38 + (i % 4) * 92, 40 + Math.floor(i / 4) * 92, 0, 1.15)).join('');
const opened = Array.from({ length: 16 }, (_, i) => lock(38 + (i % 4) * 92, 40 + Math.floor(i / 4) * 92, 1, 1.15)).join('');
await sharp(Buffer.from(cover('TODAY → LATER', [[harvest, 'COPY'], [stack, 'WAIT'], [opened, 'OPEN']]))).png({ palette: true }).toFile(`${out}/harvest-now-decrypt-later.png`);
