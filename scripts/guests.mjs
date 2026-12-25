// Draws the visitors' pool from this repository's own issues: `GH_TOKEN=... node scripts/guests.mjs out`.
// The issues are the only record, so deleting one also takes its drop out, and two visitors at once cannot overwrite each other.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { github } from './github.mjs';
import { esc, pool, put, themes } from './look.mjs';

const KEEP = 28, KEEP_NARROW = 18, PAGES = 20, KINDS = { neon: 'n', silver: 'm', cream: 'c' };

/** Everything here comes from strangers, so only a real user name and one of three known words get through. */
export function read(issue) {
  const kind = /^drop:([a-z]+)$/.exec((issue.title ?? '').trim())?.[1], name = issue.user?.login;
  if (issue.pull_request || !Object.hasOwn(KINDS, kind ?? '') || !/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(name ?? '')) return null;
  return { name, kind };
}
/** Oldest first. Everyone has one drop: a second visit makes it the newest instead of adding another. */
export function gather(issues) {
  const all = new Map();
  for (const drop of issues.map(read)) if (drop) { all.delete(drop.name); all.set(drop.name, drop); }
  return [...all.values()];
}

/** Loose rows with a clearing for the host. The order is shuffled, so neighbours in time do not sit side by side. */
function seats(columns, rows, taken, keep, step, place) {
  const free = Array.from({ length: columns * rows }, (_, i) => [i % columns, Math.floor(i / columns)]).filter(([c, r]) => !taken(c, r)).slice(0, keep);
  return free.map((_, i) => free[(i * step + 5) % free.length]).map(([c, r], i) => { const [x, y] = place(c, r); return [x + Math.sin(i * 7.3) * 7, y + Math.cos(i * 4.1) * 7]; });
}
const WIDE = { w: 900, h: 340, host: [450, 158, 46], x: 42, keep: KEEP, seats: seats(9, 4, (c, r) => (c > 2 && c < 6 && r > 0 && r < 3) || (r === 0 && c < 2), KEEP, 11, (c, r) => [74 + c * 94, 58 + r * 78]) };
const NARROW = { w: 420, h: 600, host: [210, 316, 48], x: 26, keep: KEEP_NARROW, seats: seats(4, 6, (c, r) => (c > 0 && c < 3 && r > 1 && r < 4), KEEP_NARROW, 7, (c, r) => [62 + c * 99, 124 + r * 86]) };

function draw(t, guests, { w, h, host: [hx, hy, hr], x: left, keep, seats: places }) {
  const list = guests.slice(-keep), first = guests.length - list.length, short = (n) => (n.length > 12 ? `${n.slice(0, 11)}\u2026` : n);
  const ring = (x, y, r, color, from) => `<circle class="move" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="1.5" opacity="0"><animate attributeName="r" values="${r};${(r * 2.6).toFixed(1)}" dur="4.5s" begin="${from}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="4.5s" begin="${from}s" repeatCount="indefinite"/></circle>`;
  const drops = list.map((g, i) => {
    const seat = (first + i) % keep, [x, y] = places[seat].map((v) => +v.toFixed(1)), r = 13 + ((seat * 5) % 6);
    return `${i === list.length - 1 ? ring(x, y, r, t.neon, 0) + ring(x, y, r, t.neon, 1.5) : ''}<g class="d" style="animation-delay:-${((seat * 1.7) % 7).toFixed(1)}s">${put(KINDS[g.kind], x, y, r)}<text x="${x}" y="${y + r + 16}" text-anchor="middle" font-size="12.500" font-weight="500">${esc(short(g.name))}</text></g>`;
  }).join('');
  const [title, line] = list.length ? [`${guests.length} ${guests.length === 1 ? 'drop' : 'drops'} so far`, `Newest: ${short(list.at(-1).name)}`] : ['Still water', 'Yours can be the first drop'];
  return pool(t, w, h, `A pool with one drop for each visitor. ${title}. ${list.map((g) => g.name).join(', ')}`, '.d{animation:d 7s ease-in-out infinite}@keyframes d{50%{transform:translate(3px,-6px)}}',
    `${ring(hx, hy, hr, t.soft, 0.4)}<circle cx="${hx}" cy="${hy}" r="${hr * 2}" fill="url(#glow)"/><g class="d">${put('m', hx, hy, hr)}</g><text x="${hx}" y="${hy + hr + 26}" text-anchor="middle" font-size="15" font-weight="700">Yermia</text>${drops}<text x="${left}" y="54" font-size="20" font-weight="700">${esc(title)}</text><text class="s" x="${left}" y="76" font-size="14">${esc(line)}</text>`);
}

async function load(repository) {
  const issues = [];
  for (let page = 1; page <= PAGES; page++) {
    const some = await github(`repos/${repository}/issues?state=all&sort=created&direction=asc&per_page=100&page=${page}`);
    issues.push(...some);
    if (some.length < 100) break;
  }
  return issues;
}
export function save(out, guests) {
  mkdirSync(out, { recursive: true });
  for (const [name, t] of Object.entries(themes)) for (const [size, shape] of [['', WIDE], ['-phone', NARROW]]) writeFileSync(join(out, `guests-${name}${size}.svg`), draw(t, guests, shape));
}

if (process.argv[1]?.endsWith('guests.mjs')) {
  const guests = gather(await load(process.env.GITHUB_REPOSITORY ?? 'Yersolid07/Yersolid07'));
  save(process.argv[2] ?? 'out', guests);
  console.log(`${guests.length} drops in the pool`);
}
