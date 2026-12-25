// Draws every card that changes: GH_TOKEN=... node scripts/draw.mjs out
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { activity, clock, latest, stats, trophies } from './cards.mjs';
import { load } from './data.mjs';
import { themes } from './look.mjs';
import { manado, weather } from './manado.mjs';
import { year } from './year.mjs';

const out = process.argv[2] ?? 'out', [data, sky] = await Promise.all([load(process.env.PROFILE ?? 'Yersolid07'), weather()]);
mkdirSync(out, { recursive: true });
for (const [theme, t] of Object.entries(themes)) {
  for (const [name, card] of Object.entries({ year, latest, activity, trophies })) for (const size of ['', '-phone']) writeFileSync(join(out, `${name}-${theme}${size}.svg`), card(t, data, size !== ''));
  for (const [name, card] of Object.entries({ stats, clock })) writeFileSync(join(out, `${name}-${theme}.svg`), card(t, data));
  writeFileSync(join(out, `manado-${theme}.svg`), manado(t, sky));
}
console.log(`${data.total} contributions this year, ${data.latest.length} recent repositories, ${sky.degrees} degrees in Manado`);
