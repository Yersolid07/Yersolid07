// Sky over Manado right now, from Open-Meteo (open data, no key needed).
import { esc, pool } from './look.mjs';

const URL_NOW = 'https://api.open-meteo.com/v1/forecast?latitude=1.4748&longitude=124.8421&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=sunrise,sunset&timezone=Asia%2FMakassar&forecast_days=1';
const WORDS = [[0, 'Clear sky'], [1, 'Mostly clear'], [2, 'Some clouds'], [3, 'Overcast'], [48, 'Foggy'], [57, 'Drizzle'], [61, 'Light rain'], [63, 'Rain'], [67, 'Heavy rain'], [77, 'Snow'], [80, 'Light showers'], [81, 'Showers'], [86, 'Heavy showers'], [99, 'Thunderstorm']];
export const words = (code) => WORDS.find(([most]) => code <= most)?.[1] ?? 'Unknown';

export async function weather() {
  const response = await fetch(URL_NOW), body = await response.json();
  if (!response.ok || !Number.isFinite(body.current?.temperature_2m)) throw new Error(`Open-Meteo refused: ${response.status} ${body.reason ?? ''}`);
  const c = body.current, minutes = (time) => { const [h, m] = time.slice(11, 16).split(':').map(Number); return h * 60 + m; };
  return { code: c.weather_code, degrees: Math.round(c.temperature_2m), damp: c.relative_humidity_2m, wind: Math.round(c.wind_speed_10m), day: c.is_day === 1, time: c.time.slice(11, 16), now: minutes(c.time), rise: body.daily.sunrise[0].slice(11, 16), set: body.daily.sunset[0].slice(11, 16), from: minutes(body.daily.sunrise[0]), to: minutes(body.daily.sunset[0]) };
}

export function manado(t, sky) {
  const wet = sky.code >= 51, k = Math.min(1, Math.max(0, (sky.now - sky.from) / (sky.to - sky.from))), a = Math.PI * (1 - k), cx = 288, cy = 208, r = 102, x = cx + Math.cos(a) * r, y = cy - Math.sin(a) * r;
  const [high, low] = sky.day ? ['#2f6fd0', '#f5d9a4'] : ['#0a1230', '#2a3f7c'];
  const rain = wet ? Array.from({ length: 22 }, (_, i) => `<path class="rain" style="animation-delay:${(-((i * 0.37) % 1.3)).toFixed(2)}s" d="M${20 + ((i * 97) % 390)} -16l-3 13" stroke="#e8f2ff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('') : '';
  const stars = sky.day ? '' : Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 71) % 410 + 5}" cy="${(i * 37) % 150 + 10}" r="${0.7 + (i % 3) * 0.5}" fill="#fff" opacity=".7"/>`).join('');
  const light = sky.day ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="42" fill="#fff4c9" opacity=".3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="#fff4c9"/>` : '<circle cx="330" cy="82" r="24" fill="#f3ecd8"/><circle cx="341" cy="75" r="21" fill="#101b41"/>';
  const wave = (yy, amp) => `M-120 ${yy}${Array.from({ length: 7 }, () => `q30 ${-amp} 60 0t60 0`).join('')}V310H-120Z`;
  const body = `<clipPath id="k"><rect x="1" y="1" width="418" height="298" rx="19.500"/></clipPath><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${high}"/><stop offset=".78" stop-color="${low}"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#9fc0ff"/><stop offset=".18" stop-color="#3f68c4"/><stop offset="1" stop-color="#081230"/></linearGradient><g clip-path="url(#k)"><rect width="420" height="300" fill="url(#sky)"/>${stars}<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.500" stroke-dasharray="3 6"/>${light}<path d="M210 208C250 206 262 160 292 150 302 147 308 150 316 157 340 180 352 206 420 208Z" fill="#14285c"/>${rain}<path class="s2" d="${wave(206, 9)}" fill="#6d93e6" opacity=".7"/><path class="s1" d="${wave(214, 11)}" fill="url(#sea)"/><path class="s1" d="${wave(214, 11)}" fill="none" stroke="#a7ff7c" stroke-width="2"/></g>`;
  const white = (px, py, size, weight, text, anchor = 'start') => `<text x="${px}" y="${py}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" style="fill:#fff">${esc(text)}</text>`;
  return pool(t, 420, 300, `Manado at ${sky.time}: ${sky.degrees} degrees, ${words(sky.code)}. Sunrise ${sky.rise}, sunset ${sky.set}.`, '.s1{animation:sea 7s linear infinite}.s2{animation:sea 11s linear infinite reverse}@keyframes sea{to{transform:translateX(120px)}}.rain{animation:fall 1.3s linear infinite}@keyframes fall{to{transform:translate(-60px,260px)}}', `${body}${white(26, 44, 17, 700, `Manado, ${sky.time}`)}${white(24, 108, 60, 750, `${sky.degrees}°`)}${white(26, 136, 17, 600, words(sky.code))}${white(26, 252, 14, 500, `Humidity ${sky.damp}%, wind ${sky.wind} km/h`)}${white(26, 276, 14, 500, `Sun ${sky.rise} to ${sky.set}`)}${white(394, 276, 12, 400, 'Open-Meteo', 'end')}`);
}
