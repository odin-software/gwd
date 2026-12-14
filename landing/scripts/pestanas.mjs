// Recorre todas las páginas sin mandar órdenes ni cambiar el reloj de nadie.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const origen = process.argv[2] || 'http://127.0.0.1:8120/';
const lista = await (await fetch(new URL('/mundos/lugares.json', origen))).json();
const navegador = await puppeteer.launch({
  executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, pipe: true, args: ['--enable-unsafe-swiftshader']
});
const errores = [];
const abiertas = [];

async function abrir(ruta, flujos, selector) {
  const pagina = await navegador.newPage();
  await pagina.setViewport({width: 840, height: 580});
  await pagina.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
  pagina.on('pageerror', e => errores.push(e.message));
  // Observar los canales reales, también los del marco y la recarga del taller.
  await pagina.evaluateOnNewDocument(() => {
    window.canales = [];
    window.EventSource = class extends EventSource {
      constructor(...args) {
        super(...args);
        window.canales.push(this);
        this.addEventListener('message', () => { this.recibido = true; });
      }
    };
  });
  await pagina.goto(new URL(ruta, origen).href, {waitUntil:'domcontentloaded',timeout:15000});
  await pagina.waitForSelector(selector);
  const entrada = {pagina, ruta, flujos, inicio: await pagina.evaluate(() => performance.timeOrigin)};
  abiertas.push(entrada);
  await comprobar(entrada);
  return entrada;
}

async function comprobar({pagina, ruta, flujos}) {
  await pagina.bringToFront();
  await pagina.waitForFunction(n => {
    const ventanas = [window, ...Array.from(window.frames)];
    const vivos = ventanas.flatMap(v => v.canales).filter(c =>
      c.readyState !== EventSource.CLOSED && new URL(c.url).pathname.endsWith('/flujo'));
    return !document.hidden && vivos.length === n && vivos.every(c => c.recibido);
  }, {polling:100,timeout:15000}, flujos);
  for (const otra of abiertas) {
    const estado = await otra.pagina.evaluate(() => ({
      inicio: performance.timeOrigin,
      oculta: document.hidden,
      canales: [window, ...Array.from(window.frames)].flatMap(v => v.canales)
        .filter(c => c.readyState !== EventSource.CLOSED).map(c => new URL(c.url).pathname),
    }));
    assert.equal(estado.inicio, otra.inicio, otra.ruta + ' se recargó al volver');
    if (estado.oculta) assert.deepEqual(estado.canales, [], otra.ruta + ' oculta mantiene conexiones');
    else assert.equal(new Set(estado.canales).size, estado.canales.length, otra.ruta + ' duplicó una conexión');
  }
  console.log(ruta, flujos, 'flujos de simulación');
}

try {
  await abrir('/', 2, '#world-hero[data-estado="listo"]');
  const catalogo = await abrir('/mundos/', 0, '#mundos article');
  for (const {lugar} of lista) await abrir('/mundos/'+lugar+'/', 1, '#carga[hidden]');
  for (const entrada of abiertas) await comprobar(entrada);
  // Una salida al historial también debe cerrar el flujo aunque no haya
  // cambiado document.hidden. Repetir pageshow no debe duplicarlo.
  const ultima = abiertas.at(-1);
  await ultima.pagina.evaluate(() => {
    for (const v of [window, ...Array.from(window.frames)]) {
      v.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true}));
      if (v.canales.some(c=>c.readyState !== EventSource.CLOSED)) throw Error('pagehide dejó conexiones');
      for(let i=0;i<2;i++) v.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
    }
  });
  await comprobar(ultima);
  for (const {demo} of lista) {
    const entrada = await abrir('/demos/demo-'+demo+'/', 1, 'canvas');
    await entrada.pagina.waitForFunction(() => window.vista?.lectura.datos()?.momento);
  }
  for (const taller of abiertas.slice(-lista.length)) await comprobar(taller);
  await comprobar(catalogo);
  await catalogo.pagina.reload({waitUntil:'domcontentloaded',timeout:10000});
  await catalogo.pagina.waitForFunction(n =>
    [...document.querySelectorAll('#mundos article .datos')].filter(e => /^\d\d:\d\d/.test(e.textContent)).length === n,
    {timeout:12000}, lista.length);
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
}
