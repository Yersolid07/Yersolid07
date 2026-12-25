import { esc, pool, put } from './look.mjs';

const reach = (count, most, big) => (count ? 8 + (big - 8) * Math.sqrt(count / most) : 3);

function drop(t, m, i, x, y, r, top, step) {
  const at = `cx="${x.toFixed(1)}" cy="${y}"`;
  const rings = top ? [0, 2].map((from) => `<circle class="move" ${at} r="${r}" fill="none" stroke="${t.neon}" stroke-width="1.5" opacity="0"><animate attributeName="r" values="${r.toFixed(1)};${(r * 1.7).toFixed(1)}" dur="5s" begin="${from}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="5s" begin="${from}s" repeatCount="indefinite"/></circle>`).join('') : '';
  const body = m.count ? `<circle ${at} r="${(r * 1.7).toFixed(1)}" fill="url(#glow)"/>${put(top ? 'n' : 'm', x, y, r)}` : `<circle ${at} r="3" fill="${t.faint}"/>`;
  return `${rings}<g class="w" style="animation-delay:${(i * 0.32 - 7).toFixed(2)}s">${body}</g><text x="${x.toFixed(1)}" y="${y + step}" text-anchor="middle" font-size="15" font-weight="600">${m.name}</text><text class="s" x="${x.toFixed(1)}" y="${y + step + 19}" text-anchor="middle" font-size="13.500">${m.count}</text>`;
}
function bar(langs, x, y, wide) {
  const shown = langs.reduce((a, l) => a + l.share, 0) || 1;
  let from = x;
  return langs.map((l) => { const w = (l.share / shown) * wide, r = `<rect x="${from.toFixed(1)}" y="${y}" width="${Math.max(2, w - 4).toFixed(1)}" height="9" rx="4.5" fill="${esc(l.color)}"/>`; from += w; return r; }).join('');
}
const tag = (l, x, y) => `<g transform="translate(${x.toFixed(1)} ${y})"><circle cx="5" cy="-5" r="5" fill="${esc(l.color)}"/><text x="17" font-size="15" font-weight="500">${esc(l.name)}<tspan class="s" dx="7" font-weight="400">${Math.round(l.share * 100)}%</tspan></text></g>`;

/** Area follows the count, so a month with four times the work gets a drop twice as wide. `narrow` is the card for phones. */
export function year(t, { total, year, langs }, narrow) {
  const W = narrow ? 420 : 900, X = narrow ? 26 : 42, wide = W - X * 2, most = Math.max(...year.map((m) => m.count), 1), sizes = year.map((m) => reach(m.count, most, narrow ? 38 : 46));
  const label = `${total} public contributions in the last twelve months: ${year.map((m) => `${m.name} ${m.count}`).join(', ')}. Main languages: ${langs.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(', ')}.`;
  const css = '.w{animation:b 7s ease-in-out infinite}@keyframes b{0%,40%,100%{transform:none}12%{transform:translateY(-9px)}26%{transform:translateY(5px)}}';
  if (narrow) {
    const cell = wide / 4, drops = year.map((m, i) => drop(t, m, i, X + cell * ((i % 4) + 0.5), 156 + Math.floor(i / 4) * 142, sizes[i], m.count === most, 62)).join('');
    return pool(t, W, 664, label, css, `<text x="${X}" y="54" font-size="25" font-weight="750">Twelve months, twelve drops</text><text class="s" x="${X}" y="80" font-size="16">${total} public contributions</text>${drops}${bar(langs, X, 556, wide)}${langs.map((l, i) => tag(l, X + (i % 2) * (wide / 2), 594 + Math.floor(i / 2) * 25)).join('')}`);
  }
  const rooms = sizes.map((r) => Math.max(r, 20)), gap = (wide - rooms.reduce((a, r) => a + r * 2, 0)) / Math.max(1, year.length - 1);
  let x = X;
  const drops = year.map((m, i) => { const at = x + rooms[i]; x += rooms[i] * 2 + gap; return drop(t, m, i, at, 178, sizes[i], m.count === most, 86); }).join('');
  return pool(t, W, 400, label, css, `<text x="${X}" y="62" font-size="30" font-weight="750">Twelve months, twelve drops</text><text class="s" x="${W - X}" y="60" font-size="15" text-anchor="end">${total} public contributions</text>${drops}${bar(langs, X, 322, wide)}${langs.map((l, i) => tag(l, X + (i * wide) / 5, 362)).join('')}`);
}
