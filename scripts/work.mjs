// Moving pictures that never change on their own: three projects, the education portal and the experience tubes. By hand: node scripts/work.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pool, put, themes } from './look.mjs';

const root = new URL('../assets/', import.meta.url), W = 600, H = 383;
const photo = (name) => `data:image/jpeg;base64,${readFileSync(new URL(`work/${name}.jpg`, root)).toString('base64')}`;
const frame = (label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><clipPath id="k"><rect width="${W}" height="${H}" rx="12"/></clipPath><g clip-path="url(#k)">${body}</g></svg>\n`;
const save = (name, svg) => writeFileSync(new URL(name, root), svg);

save('colorizer.svg', frame('A black and white street photograph turns to colour', '.c{animation:c 9s cubic-bezier(.6,0,.4,1) infinite alternate}.b{animation:b 9s cubic-bezier(.6,0,.4,1) infinite alternate}@keyframes c{0%,8%{clip-path:inset(0 100% 0 0)}92%,100%{clip-path:inset(0 0 0 0)}}@keyframes b{0%,8%{transform:translateX(0)}92%,100%{transform:translateX(600px)}}',
  `<image href="${photo('colorizer-grey')}" width="600" height="383" preserveAspectRatio="xMidYMid slice"/><image class="c" href="${photo('colorizer-colour')}" width="600" height="383" preserveAspectRatio="xMidYMid slice"/><g class="b"><rect x="-2" width="4" height="383" fill="#fff"/><circle cy="192" r="19" fill="#fff"/><path d="M-5-6l-6 6 6 6M5-6l6 6-6 6" transform="translate(0 192)" fill="none" stroke="#0c1a3e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`));
save('fitguard.svg', frame('Illustration of the Fitguard app held in a hand', '.p{animation:p 16s ease-in-out infinite alternate}@keyframes p{0%,6%{transform:translateY(-20px)}94%,100%{transform:translateY(-205px)}}', `<image class="p" href="${photo('fitguard')}" width="600" height="600"/>`));
save('picdetect.svg', frame('Illustration of PicDetect marking cars and people on a street', '.p{transform-origin:62% 48%;animation:p 14s ease-in-out infinite alternate}@keyframes p{0%,6%{transform:scale(1)}94%,100%{transform:scale(1.55)}}', `<image class="p" href="${photo('picdetect')}" y="-28" width="600" height="440"/>`));

/** Fifteen cities and regencies feed one portal. */
function portal(t) {
  const cx = 300, cy = 178, places = Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * (226 + (i % 2) * 22), cy + Math.sin(a) * (122 + (i % 2) * 14)]; });
  const lines = places.map(([x, y]) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${cx} ${cy}" stroke="${t.faint}" stroke-width="1.500"/>`).join('');
  const flow = places.map(([x, y], i) => `<circle class="move" r="3.500" fill="${t.neon}"><animateMotion dur="3.2s" begin="${(-i * 0.61).toFixed(2)}s" repeatCount="indefinite" path="M${x.toFixed(1)} ${y.toFixed(1)}L${cx} ${cy}"/></circle>`).join('');
  return pool(t, W, H, 'Fifteen cities and regencies feeding one education portal', '.w{animation:b 6s ease-in-out infinite}@keyframes b{50%{transform:translateY(-6px)}}', `${lines}${flow}<circle cx="${cx}" cy="${cy}" r="120" fill="url(#glow)"/>${places.map(([x, y], i) => `<g class="w" style="animation-delay:-${((i * 1.3) % 6).toFixed(1)}s">${put('m', x, y, 14 + (i % 3) * 3)}</g>`).join('')}${put('n', cx, cy, 58)}<text x="${cx}" y="${H - 14}" text-anchor="middle" font-size="17" font-weight="600">15 cities and regencies, one portal</text>`);
}

const SKILLS = [['ML / AI Engineer', 'Full machine learning lifecycle', 0.83], ['Full-Stack Developer', 'Laravel, React, Node.js', 0.7], ['DevOps', 'CI/CD, system design', 0.48], ['AI training and evaluation', 'Outlier.AI / Scale AI', 0.39], ['IoT development', 'Sensor monitoring', 0.26]];
function tubes(t, narrow) {
  const w = narrow ? 420 : 900, x = narrow ? 26 : 42, row = narrow ? 74 : 54, tx = narrow ? x : 300, long = w - x - tx - (narrow ? 0 : 230);
  const rows = SKILLS.map(([name, what, part], i) => {
    const y = 34 + i * row, by = narrow ? y + 28 : y, fill = long * part, wave = (dy) => `M-80 ${by + dy}${Array.from({ length: Math.ceil(long / 40) + 5 }, () => 'q10-4 20 0t20 0').join('')}V${by + 26}H-80Z`;
    return `<clipPath id="t${i}"><rect x="${tx}" y="${by}" width="${fill.toFixed(1)}" height="22" rx="11"/></clipPath><text x="${x}" y="${y + 17}" font-size="16.500" font-weight="650">${name}</text><rect x="${tx}" y="${by}" width="${long}" height="22" rx="11" fill="${t.faint}" opacity=".55"/><g clip-path="url(#t${i})"><rect x="${tx}" y="${by}" width="${fill.toFixed(1)}" height="22" fill="url(#mg)"/><g transform="translate(${tx} 0)"><path class="v" style="animation-duration:${3 + i * 0.5}s" d="${wave(11)}" fill="url(#ng)" opacity=".85"/></g><rect x="${tx + 9}" y="${by + 4}" width="${Math.max(10, fill - 18).toFixed(1)}" height="3.500" rx="1.750" fill="#fff" opacity=".85"/></g><text class="s" x="${narrow ? w - x : w - x - 208}" y="${y + 17}" font-size="${narrow ? 12.5 : 15}" text-anchor="${narrow ? 'end' : 'start'}">${what}</text>`;
  }).join('');
  return pool(t, w, 34 + SKILLS.length * row + (narrow ? 2 : 4), `Experience: ${SKILLS.map(([n, d]) => `${n} (${d})`).join(', ')}`, '.v{animation:v 3s linear infinite}@keyframes v{to{transform:translateX(40px)}}', rows);
}
for (const [name, t] of Object.entries(themes)) {
  save(`portal-${name}.svg`, portal(t));
  for (const size of ['', '-phone']) save(`experience-${name}${size}.svg`, tubes(t, size !== ''));
}
