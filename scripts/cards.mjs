// The data cards. Each one is a function of a theme, the data and whether it is the narrow version for phones.
import { local } from './data.mjs';
import { esc, pool, put } from './look.mjs';

const ONE = 'animation:b 7s ease-in-out infinite}@keyframes b{0%,40%,100%{transform:none}12%{transform:translateY(-6px)}26%{transform:translateY(4px)}}';
const day = (date) => local(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const cut = (text, most) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}\u2026` : text);
const neat = (n) => n.toLocaleString('en-US');
const plural = (n, one, many = `${one}s`) => `${neat(n)} ${n === 1 ? one : many}`;

/** Six totals since the account was opened. */
export function stats(t, { sums }) {
  const items = [[sums.contributions, 'contributions', 'n'], [sums.commits, 'commits', 'm'], [sums.pulls, 'pull requests', 'm'], [sums.repositories, 'public repositories', 'm'], [sums.languages, 'languages', 'm'], [sums.longest, 'days, longest streak', 'c']];
  const cells = items.map(([n, label, kind], i) => { const x = 28 + (i % 2) * 192, y = 118 + Math.floor(i / 2) * 68; return `<g class="w" style="animation-delay:${(i * 0.5 - 7).toFixed(1)}s">${put(kind, x + 14, y - 10, 14)}</g><text x="${x + 40}" y="${y}" font-size="28" font-weight="750">${neat(n)}</text><text class="s" x="${x + 40}" y="${y + 21}" font-size="14">${label}</text>`; }).join('');
  return pool(t, 420, 300, `Since ${sums.since}: ${items.map(([n, l]) => `${n} ${l}`).join(', ')}`, `.w{${ONE}`, `<text x="28" y="50" font-size="22" font-weight="750">Since ${sums.since}</text><text class="s" x="392" y="49" font-size="14" text-anchor="end">public work only</text>${cells}`);
}

/** A day as a clock face: the longer the bar, the more commits fell in that hour. */
export function clock(t, { hours }) {
  const most = Math.max(...hours, 1), sum = hours.reduce((a, h) => a + h, 0) || 1, top = hours.indexOf(most), cx = 138, cy = 178;
  const spokes = hours.map((n, h) => { const long = n ? 10 + 52 * (n / most) : 4; return `<rect x="-4" y="${(-46 - long).toFixed(1)}" width="8" height="${long.toFixed(1)}" rx="4" fill="${h === top ? t.neon : n ? t.bar : t.faint}" transform="translate(${cx} ${cy}) rotate(${h * 15})"/>`; }).join('');
  const marks = [[0, '0'], [6, '6'], [12, '12'], [18, '18']].map(([h, text]) => { const a = (h * Math.PI) / 12; return `<text class="s" x="${(cx + Math.sin(a) * 110).toFixed(1)}" y="${(cy - Math.cos(a) * 108 + 5).toFixed(1)}" font-size="13" text-anchor="middle">${text}</text>`; }).join('');
  const part = [['Night', 0, 6], ['Morning', 6, 12], ['Afternoon', 12, 18], ['Evening', 18, 24]].map(([name, a, b]) => [name, Math.round((hours.slice(a, b).reduce((x, y) => x + y, 0) / sum) * 100)]);
  const rows = part.map(([name, p], i) => `<text x="284" y="${124 + i * 38}" font-size="14.500" font-weight="500">${name}</text><text class="s" x="392" y="${124 + i * 38}" font-size="14.500" text-anchor="end">${p}%</text><rect x="284" y="${131 + i * 38}" width="108" height="5" rx="2.500" fill="${t.faint}"/><rect x="284" y="${131 + i * 38}" width="${Math.max(5, p * 1.08).toFixed(1)}" height="5" rx="2.500" fill="${t.bar}"/>`).join('');
  return pool(t, 420, 300, `Hours of the day when commits happen, busiest at ${top}:00 in Manado. ${part.map(([n, p]) => `${n} ${p}%`).join(', ')}`, `.w{${ONE}`, `<text x="28" y="38" font-size="19" font-weight="750">Hours I commit</text>${spokes}${marks}<g class="w">${put('m', cx, cy, 34)}</g><text x="284" y="76" font-size="15" font-weight="700">Peak at ${top}:00</text>${rows}`);
}

/** The last thing pushed to each of the most recent repositories. */
export function latest(t, { latest: list }, narrow) {
  const w = narrow ? 420 : 900, x = narrow ? 26 : 42, row = narrow ? 64 : 48, h = 92 + list.length * row, right = w - x;
  const rows = list.map((r, i) => {
    const y = 104 + i * row, ball = `<circle cx="${x + 7}" cy="${y - 5}" r="7" fill="${esc(r.language?.color ?? t.soft)}"/><circle cx="${x + 5}" cy="${y - 8}" r="2.200" fill="#fff" opacity=".85"/>`, name = `<text x="${x + 26}" y="${y}" font-size="16.500" font-weight="650">${esc(cut(r.name, 24))}</text>`, when = `<text class="s" x="${right}" y="${y}" font-size="14" text-anchor="end">${day(r.date)}</text>`;
    const text = narrow ? `<text class="s" x="${x + 26}" y="${y + 21}" font-size="13.500">${esc(cut(r.text, 46))}</text>` : `<text class="s" x="${x + 238}" y="${y}" font-size="14.500">${esc(cut(r.text, 66))}</text>`;
    return `<g>${i ? '' : `<circle class="move" cx="${x + 7}" cy="${y - 5}" r="7" fill="none" stroke="${t.neon}" stroke-width="1.500" opacity="0"><animate attributeName="r" values="7;20" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.6s" repeatCount="indefinite"/></circle>`}<g class="w" style="animation-delay:${(i * 0.4 - 7).toFixed(1)}s">${ball}</g>${name}${text}${when}</g>`;
  }).join('');
  return pool(t, w, h, `Latest work: ${list.map((r) => `${r.name}, ${day(r.date)}: ${r.text}`).join('. ')}`, `.w{${ONE}`, `<text x="${x}" y="54" font-size="${narrow ? 22 : 24}" font-weight="750">Fresh from my repositories</text>${narrow ? '' : `<text class="s" x="${right}" y="53" font-size="14" text-anchor="end">updates itself</text>`}${rows}`);
}

/** A year of weeks as the surface of a liquid. */
export function activity(t, { weeks }, narrow) {
  const w = narrow ? 420 : 900, h = narrow ? 290 : 310, x = narrow ? 26 : 42, base = h - 54, tall = base - 112, most = Math.max(...weeks.map((k) => k.count), 1), list = narrow ? weeks.slice(-26) : weeks;
  const at = list.map((k, i) => [x + (i / (list.length - 1)) * (w - x * 2), base - tall * Math.sqrt(k.count / most)]);
  // Horizontal handles keep every peak where the number is and never dip below the ground line.
  const line = at.slice(1).reduce((d, [px, py], i) => { const [ax, ay] = at[i], m = ((ax + px) / 2).toFixed(1); return `${d}C${m} ${ay.toFixed(1)} ${m} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`; }, `M${at[0].map((v) => v.toFixed(1)).join(' ')}`);
  const top = list.reduce((a, k, i) => (k.count > list[a].count ? i : a), 0), [tx, ty] = at[top];
  const seen = new Set(), names = list.map((k, i) => { const m = k.from.slice(0, 7); if (seen.has(m) || i === 0) { seen.add(m); return ''; } seen.add(m); return at[i][0] > w - x - 16 ? '' : `<text class="s" x="${at[i][0].toFixed(1)}" y="${h - 26}" font-size="13">${new Date(`${k.from}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}</text>`; }).join('');
  return pool(t, w, h, `Contributions per week. The busiest week began on ${day(`${list[top].from}T00:00:00Z`)} with ${list[top].count}.`, '.g{stroke-dasharray:.06 .94;animation:g 7s linear infinite}@keyframes g{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}',
    `<linearGradient id="f" x2="0" y2="1"><stop stop-color="${t.bar}" stop-opacity=".75"/><stop offset="1" stop-color="${t.bar}" stop-opacity=".04"/></linearGradient><text x="${x}" y="54" font-size="${narrow ? 21 : 24}" font-weight="750">${narrow ? 'Half a year, week by week' : 'The year, week by week'}</text><path d="${line}L${(w - x).toFixed(1)} ${base}L${x} ${base}Z" fill="url(#f)"/><path d="M${x} ${base}H${w - x}" stroke="${t.faint}"/><path d="${line}" fill="none" stroke="${t.neon}" stroke-width="3" stroke-linejoin="round"/><path class="g move" pathLength="1" d="${line}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g class="move"><circle r="7" fill="url(#mg)" stroke="${t.ink}" stroke-width="1"><animateMotion dur="14s" repeatCount="indefinite" path="${line}"/></circle></g><g><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="5" fill="${t.neon}"/><text x="${Math.min(w - x - 58, Math.max(x + 58, tx)).toFixed(1)}" y="${(ty - 14).toFixed(1)}" font-size="14" font-weight="600" text-anchor="middle">${plural(list[top].count, 'contribution')}</text></g>${names}`);
}

/** Every cup states the real number and what the next level asks for. Levels: silver, gold, neon. */
export function cups({ sums }) {
  const all = [['Contributions', sums.contributions, [100, 400, 1000]], ['Commits', sums.commits, [50, 300, 1000]], ['Repositories', sums.repositories, [10, 40, 80]], ['Languages', sums.languages, [4, 8, 15]], ['Pull requests', sums.pulls, [1, 20, 100]], ['Longest streak', sums.longest, [3, 7, 30], ' days'], ['Years here', sums.years, [1, 3, 5]], ['Stars', sums.stars, [1, 16, 128]]];
  return all.map(([name, n, steps, unit = '']) => { const level = steps.filter((s) => n >= s).length; return { name, n, unit, level, kind: [null, 'm', 'c', 'n'][level], next: steps[level] }; }).filter((c) => c.level);
}
const CUP = 'M-24-32H24C24-6 17 9 5 14L5 23C13 24 17 28 17 34H-17C-17 28-13 24-5 23L-5 14C-17 9-24-6-24-32Z', EARS = 'M-23-25C-40-27-40-1-17 1M23-25C40-27 40-1 17 1';
export function trophies(t, data, narrow) {
  const list = cups(data), columns = narrow ? 4 : Math.max(1, list.length), w = narrow ? 420 : 900, x = narrow ? 14 : 24, cell = (w - x * 2) / columns, row = 158, names = { m: 'Silver', c: 'Gold', n: 'Neon' }, small = narrow ? 11.5 : 13;
  const items = list.map((c, i) => {
    const cx = x + cell * ((i % columns) + 0.5), cy = 128 + Math.floor(i / columns) * row, g = `url(#${c.kind}g)`;
    return `<g class="w" style="animation-delay:${(i * 0.45 - 7).toFixed(1)}s"><circle cx="${cx.toFixed(1)}" cy="${cy}" r="52" fill="url(#glow)"/><g transform="translate(${cx.toFixed(1)} ${cy})"><path d="${EARS}" fill="none" stroke="${g}" stroke-width="6"/><path d="${CUP}" fill="${g}" stroke="#07102c" stroke-opacity=".45"/><path d="M-17-27C-17-13-14-4-8 3-11-8-11-18-10-27Z" fill="#fff" opacity=".9"/><path d="M-22-13C-10-19 6-5 22-13" fill="none" stroke="#9dff6e" stroke-width="2.200" stroke-linecap="round"/></g></g><text x="${cx.toFixed(1)}" y="${cy + 60}" text-anchor="middle" font-size="${narrow ? 12.5 : 14.5}" font-weight="650">${c.name}</text><text class="s" x="${cx.toFixed(1)}" y="${cy + 79}" text-anchor="middle" font-size="${small}">${neat(c.n)}${c.unit}</text>`;
  }).join('');
  return pool(t, w, 88 + Math.ceil(list.length / columns) * row, `Trophies: ${list.map((c) => `${c.name} ${c.n}${c.unit}, ${names[c.kind]}`).join('; ')}`, `.w{${ONE}`, `<text x="${narrow ? 26 : 42}" y="52" font-size="${narrow ? 21 : 24}" font-weight="750">Trophy cabinet</text>${narrow ? '' : `<text class="s" x="${w - 42}" y="51" font-size="14" text-anchor="end">silver, gold, then neon</text>`}${items}`);
}
