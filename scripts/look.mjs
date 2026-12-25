import { readFileSync } from 'node:fs';

/** Colours of yersolid.web.id, at night and by day. */
export const themes = {
  dark: { top: '#0b1838', bottom: '#050b1d', edge: '#1b2c5c', ink: '#f6efdd', soft: '#a3b0d2', faint: '#2a3b6d', neon: '#8bff5a', bar: '#6f97ee', glow: '#5dff3a', shine: 0.3 },
  light: { top: '#f7f1e1', bottom: '#e6dcc3', edge: '#d3c7a8', ink: '#0c1a3e', soft: '#59648a', faint: '#c9bd9f', neon: '#17803a', bar: '#4f74c9', glow: '#6b5a2a', shine: 0.22 },
};
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const font = readFileSync(new URL('../assets/rubik.woff2', import.meta.url)).toString('base64');
const stops = (list) => list.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('');
/** Chrome reflects a room: light above, a dark horizon, a bright floor. The tint is what the drop itself is made of. */
const CHROME = {
  m: [[0, '#dfe9ff'], [0.2, '#8fb0f2'], [0.42, '#4f74c9'], [0.5, '#16234f'], [0.6, '#2a3558'], [0.8, '#8a94ad'], [1, '#dfe3ec']],
  n: [[0, '#efffe6'], [0.2, '#aef58a'], [0.42, '#4fbf34'], [0.5, '#0d3a12'], [0.6, '#1c4a1d'], [0.8, '#76b563'], [1, '#dcf5cf']],
  c: [[0, '#fffbee'], [0.2, '#f6e4b4'], [0.42, '#cda455'], [0.5, '#4d3410'], [0.6, '#5e4620'], [0.8, '#b99f6b'], [1, '#f3e8cd']],
};
const drop = (id, list) => `<linearGradient id="${id}g" x1=".35" x2=".6" y2="1">${stops(list)}</linearGradient><symbol id="${id}" viewBox="-50 -50 100 100"><circle r="49" fill="url(#${id}g)"/><circle r="49" fill="url(#rim)"/><path d="M-34-14C-22-40 14-46 34-26 14-30-6-20-20-2-27-3-32-8-34-14Z" fill="#fff" opacity=".94"/><path d="M-43 8C-24 2-8 22 14 15 28 10 38 4 45 8" fill="none" stroke="#9dff6e" stroke-width="3.4" stroke-linecap="round" opacity=".95"/><ellipse cx="4" cy="37" rx="20" ry="5" fill="#fff" opacity=".45"/></symbol>`;
/** Places a drop of `kind` (m = silver, n = neon, c = cream). */
export const put = (kind, x, y, r) => `<use href="#${kind}" x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}"/>`;

/** A pool of liquid with everything drawn inside it. */
export function pool(t, w, h, label, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><style>@font-face{font-family:R;font-weight:300 900;src:url(data:font/woff2;base64,${font}) format("woff2")}text{font-family:R,system-ui,sans-serif;fill:${t.ink}}.s{fill:${t.soft}}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}.move{display:none}}</style><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="${t.top}"/><stop offset="1" stop-color="${t.bottom}"/></linearGradient><radialGradient id="rim"><stop offset=".72" stop-color="#07102c" stop-opacity="0"/><stop offset="1" stop-color="#07102c" stop-opacity=".6"/></radialGradient><radialGradient id="glow"><stop stop-color="${t.glow}" stop-opacity="${t.shine}"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>${Object.entries(CHROME).map(([id, list]) => drop(id, list)).join('')}</defs><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="20" fill="url(#bg)" stroke="${t.edge}"/>${body}</svg>\n`;
}
