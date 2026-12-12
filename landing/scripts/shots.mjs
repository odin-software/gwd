// Capturas para revisar la página: node scripts/shots.mjs <carpeta> [url]
// Usa el Chrome instalado. Ejemplos de vista: hero a varias horas y la
// página entera por tramos.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const out = process.argv[2] || 'shots';
const base = process.argv[3] || 'http://127.0.0.1:8120/';
const only = process.argv[4];
// QUERY se agrega a cada vista (p. ej. QUERY='&d=2026-12-02' para fijar la fecha).
const extra = process.env.QUERY || '';
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--hide-scrollbars'],
});
const errors = [];
async function open(query, w, h) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => ['error', 'warning', 'warn'].includes(m.type()) && errors.push(m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  // Con el flujo abierto la red nunca queda quieta: se espera a que carguen y a que el salto llegue.
  await page.goto(base + query, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 3000));
  return page;
}

// HORAS='9,15,22' cambia las horas del hero.
const hours = only === 'hero' || !only ? (process.env.HORAS ? process.env.HORAS.split(',').map(Number) : [6.9, 9, 12.5, 16, 17.9, 18.5, 22]) : [];
for (const h of hours) {
  const page = await open(`?h=${h}${extra}`, 1440, 900);
  await page.screenshot({ path: `${out}/hero-${String(h).replace('.', '_')}.png` });
  await page.close();
}

if (only === 'page' || !only) {
  for (const [name, h] of [['day', 15], ['night', 21]]) {
    const page = await open(`?h=${h}`, 1440, 900);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (let y = 0; y < total; y += 860) {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await new Promise((r) => setTimeout(r, 1500));
      await page.screenshot({ path: `${out}/${name}-${String(i++).padStart(2, '0')}.png` });
    }
    await page.close();
  }
}

if (only === 'mobile' || !only) {
  const page = await open('?h=16.5', 390, 844);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < total; y += 800) {
    await page.evaluate((yy) => scrollTo(0, yy), y);
    await new Promise((r) => setTimeout(r, 1400));
    await page.screenshot({ path: `${out}/mobile-${String(i++).padStart(2, '0')}.png` });
  }
  await page.close();
}

await browser.close();
if (errors.length) console.log('ERRORES:\n' + [...new Set(errors)].join('\n'));
else console.log('sin errores de consola');
