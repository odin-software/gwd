// Capturas con nubes y lluvia forzadas, sin tocar los archivos: intercepta fuente.js en el navegador.
// node capturar-forzado.mjs <puerto-depuracion> <url-vista> <salida> <prefijo> HH:MM,nubes,lluvia ...  (PARCHE=<carpeta> sirve main.js y fuente.js de ahí; SIM=1 mira la simulación sin mandarle órdenes)
// Intercepta fuente.js en el navegador (no toca el archivo) para forzar nubes y lluvia.
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const [puerto, base, salida, prefijo, ...casos] = process.argv.slice(2);
const extra = process.env.EXTRA || '';
mkdirSync(salida, { recursive: true });
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${puerto}`, '--use-angle=metal', '--enable-gpu',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cielo'))}`, '--window-size=1600,900', 'about:blank',
], { stdio: 'ignore' });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const ENVOLTURA = `
;const __forzar = new URLSearchParams(location.search);
export async function crearFuente(p, r) {
  const f = await __crearFuenteOriginal(p, r);
  const datos = f.datos.bind(f);
  f.datos = (m) => { const d = { ...datos(m) };
    if (__forzar.has('fn')) d.nubes = Number(__forzar.get('fn'));
    if (__forzar.has('fl')) { d.lluvia = Number(__forzar.get('fl')); d.lluvia_cerca = []; }
    return d; };
  if (f.lluviaCerca && __forzar.has('fl')) f.lluviaCerca = () => [];
  return f;
}`;
try {
  let pestanas;
  for (let i = 0; i < 30 && !pestanas; i++) { await esperar(300); try { pestanas = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json(); } catch {} }
  const ws = new WebSocket(pestanas.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = {}; const errores = [];
  const enviar = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = async (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Fetch.requestPaused') {
      const { requestId, request } = m.params;
      if (request.url.includes('/vista/main.js')) { const b = readFileSync(process.env.PARCHE + '/main.js'); enviar('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: b.toString('base64') }); return; }
      const txt = readFileSync(process.env.PARCHE ? process.env.PARCHE + '/fuente.js' : request.url.includes(':8123') ? '/Users/kengru/dev/odin/gwd/demos/demo-01/vista/fuente.js' : '/Users/kengru/dev/odin/gwd/demos/demo-02/vista/fuente.js', 'utf8');
      const cuerpo = txt.replace('export async function crearFuente', 'async function __crearFuenteOriginal') + ENVOLTURA;
      enviar('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }, { name: 'Cache-Control', value: 'no-store' }], body: Buffer.from(cuerpo).toString('base64') });
    }
  };
  const evaluar = async (x) => (await enviar('Runtime.evaluate', { expression: x, returnByValue: true })).result?.result?.value;
  await enviar('Runtime.enable');
  await enviar('Network.enable'); await enviar('Network.setCacheDisabled', { cacheDisabled: true });
  await enviar('Fetch.enable', { patterns: [{ urlPattern: '*/vista/fuente.js*' }, ...(process.env.PARCHE ? [{ urlPattern: '*/vista/main.js*' }] : [])] });
  await enviar('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const caso of casos) {
    const [hora, n, l] = caso.split(',');
    const url = process.env.SIM ? `${base}?panel=0&horas=todo` : `${base}?fuente=ejemplo&hora=${hora}&ritmo=0&panel=0&fn=${n}${l !== undefined && l !== '' ? `&fl=${l}` : ''}${extra}`;
    await enviar('Page.enable'); await enviar('Page.navigate', { url });
    for (let i = 0; i < 120; i++) { await esperar(250); if (await evaluar('window.vista && window.vista.cuadros > 10')) break; }
    await esperar(1500);
    if (process.env.EVAL) console.log(await evaluar(process.env.EVAL));
    const foto = await enviar('Page.captureScreenshot', { format: 'png' });
    const nombre = process.env.SIM ? `${prefijo}-sim-${Date.now()}.png` : `${prefijo}-${hora.replace(':', 'h')}-n${n}-l${l || 0}.png`;
    writeFileSync(join(salida, nombre), Buffer.from(foto.result.data, 'base64'));
    console.log(nombre);
  }
  if (errores.length) console.error('Errores:', errores);
  ws.close();
} finally { chrome.kill(); }
