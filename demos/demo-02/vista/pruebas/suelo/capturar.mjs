// Capturas de la prueba del suelo con Chrome sin ventana.
//
//   node pruebas/suelo/capturar.mjs <carpeta> [camaras...] [--escala=1] [--tamano=1600x900] [--extra=az=105]
//
// Necesita la vista servida en http://127.0.0.1:8126/vista/. Usa el puerto 9355 (no choca con el de flora, 9345, ni con
// herramientas/capturar.mjs, que usa el 9335).

import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const salida = args.find((a) => !a.startsWith('--'));
const camaras = args.filter((a) => !a.startsWith('--') && a !== salida);
const escala = Number((args.find((a) => a.startsWith('--escala=')) || '--escala=1').split('=')[1]);
const [ancho, alto] = ((args.find((a) => a.startsWith('--tamano=')) || '--tamano=1600x900').split('=')[1]).split('x').map(Number);
const extra = (args.find((a) => a.startsWith('--extra=')) || '--extra=').slice(8);
const evaluarExpr = (args.find((a) => a.startsWith('--evaluar=')) || '').slice(10); // imprime una expresión evaluada en la página
const nombreExtra = (args.find((a) => a.startsWith('--nombre=')) || '--nombre=').slice(9); // sufijo del archivo
if (!salida) { console.error('Falta la carpeta de salida'); process.exit(1); }
mkdirSync(salida, { recursive: true });
const lista = camaras.length ? camaras : ['vista', 'cerca', 'contacto', 'piso', 'arroyo', 'alto'];

const PUERTO = 9355;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PUERTO}`, '--use-angle=metal', '--enable-gpu',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'suelo-'))}`, `--window-size=${ancho},${alto}`, 'about:blank',
], { stdio: 'ignore' });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let pestanas;
  for (let i = 0; i < 30 && !pestanas; i++) {
    await esperar(300);
    try { pestanas = await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json(); } catch { /* aún no */ }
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
  await enviar('Page.enable');
  await enviar('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: escala, mobile: false });
  for (const cam of lista) {
    await enviar('Page.navigate', { url: `http://127.0.0.1:8126/vista/pruebas/suelo/?camara=${cam}${extra ? '&' + extra : ''}` });
    for (let i = 0; i < 80; i++) { await esperar(250); if (await evaluar('window.suelo && window.suelo.cuadros > 20')) break; }
    await esperar(2500);
    const info = await evaluar('JSON.stringify({ triangulos: Math.round(window.suelo.triangulos), porParte: window.suelo.porParte, cuantas: window.suelo.cuantas, flotacion: window.suelo.flotacion, materiales: window.suelo.materiales, render: window.suelo.render, ms: window.suelo.msCrear })');
    const fps = await (await enviar('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression:
      'new Promise(r => { const c0 = window.suelo.cuadros, t0 = performance.now(); setTimeout(() => r((window.suelo.cuadros - c0) / ((performance.now() - t0) / 1000)), 2000); })' })).result?.result?.value;
    console.log(`${cam}: ${fps?.toFixed(1)} fps ${info}`);
    if (evaluarExpr) console.log(await evaluar(evaluarExpr));
    const foto = await enviar('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(salida, `suelo-${cam}${nombreExtra}.png`), Buffer.from(foto.result.data, 'base64'));
  }
  if (errores.length) { console.error('Errores en la página:'); for (const e of errores) console.error(' ', e); process.exitCode = 1; }
  ws.close();
} finally {
  chrome.kill();
}
