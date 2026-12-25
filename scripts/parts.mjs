// Draws the parts that never change on their own: buttons and the strip of tools. Run by hand after editing: node scripts/parts.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { esc, pool, put, themes } from './look.mjs';

const root = new URL('../assets/', import.meta.url), font = readFileSync(new URL('rubik.woff2', root)).toString('base64');
const TOOLS = [['python', 'Python'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['php', 'PHP'], ['react', 'React'], ['nextjs', 'Next.js'], ['nodejs', 'Node.js'], ['laravel', 'Laravel'], ['flask', 'Flask'], ['threejs', 'Three.js'], ['postgresql', 'PostgreSQL'], ['supabase', 'Supabase'], ['mysql', 'MySQL'], ['pandas', 'pandas'], ['tensorflow', 'TensorFlow'], ['docker', 'Docker']];
const BUTTONS = [['portfolio', 'Open the portfolio', 'main'], ['cv', 'CV', ''], ['linkedin', 'LinkedIn', ''], ['email', 'Email', ''], ['shop', 'Shop', '']];
const DROPS = [['neon', 'n', 'Neon'], ['silver', 'm', 'Silver'], ['cream', 'c', 'Cream']];
/** Rubik at weight 600 is about this wide for each letter, measured against the drawn labels. */
const WIDTH = 0.585;

function button(t, text, main) {
  const w = Math.round(text.length * 17 * WIDTH + 48), h = 46;
  const body = main ? '<stop stop-color="#e9ffdd"/><stop offset=".45" stop-color="#a7f57f"/><stop offset="1" stop-color="#63cf3c"/>' : `<stop stop-color="${t.top}"/><stop offset="1" stop-color="${t.bottom}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(text)}"><style>@font-face{font-family:R;font-weight:300 900;src:url(data:font/woff2;base64,${font}) format("woff2")}text{font-family:R,system-ui,sans-serif}</style><linearGradient id="g" x2="0" y2="1">${body}</linearGradient><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22" fill="url(#g)" stroke="${main ? '#3f9a22' : t.edge}" stroke-width="1.5"/><text x="${w / 2}" y="29" text-anchor="middle" font-size="17" font-weight="600" fill="${main ? '#0b2410' : t.ink}">${esc(text)}</text></svg>\n`;
}

const logo = (file) => `data:image/svg+xml;base64,${readFileSync(new URL(`logos/${file}.svg`, root)).toString('base64')}`;
function tools(t, narrow) {
  const columns = narrow ? 4 : 8, w = narrow ? 420 : 900, rows = Math.ceil(TOOLS.length / columns), cell = (w - 28) / columns, tall = narrow ? 106 : 124, r = narrow ? 32 : 37;
  const items = TOOLS.map(([file, name], i) => {
    const x = 14 + cell * ((i % columns) + 0.5), y = 26 + r + Math.floor(i / columns) * tall, s = r * 1.12;
    return `<g class="t" style="animation-delay:${((i % columns) * 0.35 + Math.floor(i / columns) * 0.8 - 8).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#p)" stroke="${t.edge}"/><path d="M${x - r * 0.72} ${y - r * 0.38}A${r * 0.82} ${r * 0.82} 0 0 1 ${x + r * 0.2} ${y - r * 0.8}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><image href="${logo(file)}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/></g><text x="${x}" y="${y + r + 23}" text-anchor="middle" font-size="${narrow ? 13.5 : 14.5}" font-weight="500">${esc(name)}</text>`;
  }).join('');
  return pool(t, w, rows * tall + 28, `Tools I use: ${TOOLS.map(([, name]) => name).join(', ')}`, '.t{animation:t 8s ease-in-out infinite}@keyframes t{0%,34%,100%{transform:none}10%{transform:translateY(-6px)}22%{transform:translateY(3px)}}', `<radialGradient id="p" cx=".4" cy=".25" r=".9"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f3ecda"/><stop offset="1" stop-color="#c3cbe0"/></radialGradient>${items}`);
}

mkdirSync(new URL('buttons/', root), { recursive: true });
for (const [name, t] of Object.entries(themes)) {
  for (const [file, text, kind] of BUTTONS) writeFileSync(new URL(`buttons/${file}-${name}.svg`, root), button(t, text, kind === 'main'));
  for (const size of ['', '-phone']) writeFileSync(new URL(`tools-${name}${size}.svg`, root), tools(t, size !== ''));
  for (const [file, kind, text] of DROPS) writeFileSync(new URL(`buttons/drop-${file}-${name}.svg`, root), pool(t, 132, 56, `Drop in: ${text}`, '', `${put(kind, 32, 28, 16)}<text x="58" y="34" font-size="17" font-weight="600">${text}</text>`));
}
