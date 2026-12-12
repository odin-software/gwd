// Saca capturas de la vista a varias horas, con Chrome sin ventana.
//
//   node herramientas/capturar.mjs <carpeta-de-salida> [horas...] [--fps] [--escala=2] [--tamano=1600x900] [--extra=nubes=0.5] [--evaluar=<expresión>]
//
// Necesita `gwd -local` corriendo (las horas se le mandan como órdenes: mueven el reloj del Demo 2
// para todos los que miran). La dirección sale de GWD_VISTA (por defecto http://127.0.0.1:8120/demos/demo-2/).
// Por defecto: 06:30 09:30 14:00 18:00, el 20 de julio (otra fecha: --extra=fecha=2026-04-15).

import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const salida = args.find((a) => !a.startsWith('--') && !/^\d/.test(a));
const horas = args.filter((a) => /^\d{1,2}:\d{2}$/.test(a));
const conPanel = args.includes('--panel');
const medirFps = args.includes('--fps');
const extra = (args.find((a) => a.startsWith('--extra=')) || '--extra=').slice(8); // más parámetros, p. ej. --extra=sombras=0
const evaluarExpr = (args.find((a) => a.startsWith('--evaluar=')) || '').slice(10); // imprime el resultado de una expresión en la página
const escala = Number((args.find((a) => a.startsWith('--escala=')) || '--escala=1').split('=')[1]);
const tamano = (args.find((a) => a.startsWith('--tamano=')) || '--tamano=1600x900').split('=')[1];
const [ancho, alto] = tamano.split('x').map(Number);
if (!salida) { console.error('Falta la carpeta de salida'); process.exit(1); }
mkdirSync(salida, { recursive: true });
const lista = horas.length ? horas : ['06:30', '09:30', '14:00', '18:00'];

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--remote-debugging-port=9335', '--use-angle=metal', '--enable-gpu',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'vista'))}`, `--window-size=${ancho},${alto}`, 'about:blank',
], { stdio: 'ignore' });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let pestanas;
  for (let i = 0; i < 20 && !pestanas; i++) {
    await esperar(300);
    try { pestanas = await (await fetch('http://127.0.0.1:9335/json/list')).json(); } catch { /* aún no */ }
  }
  const ws = new WebSocket(pestanas.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const pendientes = {};
  const errores = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pendientes[m.id]) { pendientes[m.id](m); delete pendientes[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const enviar = (method, params = {}) => new Promise((r) => { const i = ++id; pendientes[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluar = async (expr) => (await enviar('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.result?.value;

  await enviar('Runtime.enable');
  await enviar('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: escala, mobile: false });
  for (const hora of lista) {
    const url = `${process.env.GWD_VISTA || "http://127.0.0.1:8120/demos/demo-2/"}?hora=${hora}&ritmo=0${extra ? '&' + extra : ''}`;
    await enviar('Page.enable');
    await enviar('Page.navigate', { url });
    // Espera a que la vista haya pintado de verdad: la primera vez, compilar los shaders tarda.
    // Y, con la simulación, a que sus órdenes (el salto a la fecha y la hora) ya se vean.
    for (let i = 0; i < 80; i++) { await esperar(250); if (await evaluar('window.vista && window.vista.cuadros > 10 && !window.vista.ocupada()')) break; }
    await esperar(1000);
    if (medirFps) {
      const fps = await (await enviar('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
        'new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); })' })).result?.result?.value;
      console.log(`${hora}: ${fps?.toFixed(1)} cuadros por segundo`);
    }
    if (process.env.DEPURAR) console.log(hora, await evaluar('JSON.stringify({minuto: vista.reloj.minuto, fecha: vista.fecha && vista.fecha(), cuadros: vista.cuadros})'));
    if (evaluarExpr) console.log(await evaluar(evaluarExpr));
    const foto = await enviar('Page.captureScreenshot', { format: 'png' });
    const nombre = `vista-${hora.replace(':', 'h')}.png`;
    writeFileSync(join(salida, nombre), Buffer.from(foto.result.data, 'base64'));
    console.log(nombre);
  }
  if (errores.length) { console.error('Errores en la página:'); for (const e of errores) console.error(' ', e); process.exitCode = 1; }
  ws.close();
} finally {
  chrome.kill();
}
