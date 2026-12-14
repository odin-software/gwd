// Prueba sin órdenes a la simulación. Usa la misma instalación de Chrome que las capturas.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://127.0.0.1:8120/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, pipe: true, args: ['--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage();
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.setViewport({width: 390, height: 844});
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
  await page.goto(url, {waitUntil:'domcontentloaded'});
  const listo = '#world-hero[data-estado="listo"]';
  await page.waitForSelector(listo);
  assert(await page.evaluate(() => document.documentElement.classList.contains('pausa')));
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  assert.equal(await page.$eval('#world-places', c => c.dataset.estado), undefined);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.hash), '#idea');
  await page.focus('#menu');
  for (const t of ['Enter', 'Tab', 'Escape']) await page.keyboard.press(t);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'menu');
  for (const t of ['Enter', 'Tab', 'Tab', 'Tab', 'Enter']) await page.keyboard.press(t);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'demos');
  await page.evaluate(() => document.getElementById('lugares').scrollIntoView());
  await page.waitForSelector('#world-places[data-estado="listo"]');
  await page.click('.places [data-pausa]');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('pausa')), false);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewport({width, height: 850});
    assert.equal(await page.evaluate(() => document.body.scrollWidth - innerWidth), 0, 'Ancho '+width);
  }
  const sinGL = await browser.newPage();
  await sinGL.evaluateOnNewDocument(() => {
    const contexto = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(tipo, ...args) {
      return tipo.startsWith('webgl') ? null : contexto.call(this, tipo, ...args);
    };
  });
  await sinGL.goto(url, {waitUntil:'domcontentloaded'});
  await sinGL.waitForSelector('#world-hero[data-estado="error"]');
  assert(await sinGL.$eval('.hero__title', el => el.offsetWidth > 0));
  assert.equal(await sinGL.$('.hero img'), null);
  assert(await sinGL.$eval('#estado-hero', el => el.textContent.includes('3D no disponible')));
  assert.deepEqual(errores, []);
  console.log('Correcto. Teclado, movimiento reducido, comparación, anchos y portada sin WebGL.');
} finally {
  await browser.close();
}
