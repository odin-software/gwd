// Graba cuadros de pruebas/movimiento/ con Chrome sin ventana y mide la columna.
//   node pruebas/movimiento/capturar.mjs <carpeta> [--query=calor=0.55] [--cuadros=12] [--cada=850] [--medir=120]
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3);
const salida = args.find((a) => !a.startsWith('--'));
const query = opt('query', '');
const n = Number(opt('cuadros', 12)), cada = Number(opt('cada', 850)), medir = Number(opt('medir', 0));
mkdirSync(salida, { recursive: true });
const PUERTO = 9385;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PUERTO}`, '--use-angle=metal', '--enable-gpu',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'movimiento'))}`, '--window-size=1200,800', 'about:blank',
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
  const pendientes = {}, errores = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pendientes[m.id]) { pendientes[m.id](m); delete pendientes[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const enviar = (method, params = {}) => new Promise((r) => { const i = ++id; pendientes[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluar = async (expr) => (await enviar('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.result?.value;
  await enviar('Runtime.enable');
  await enviar('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
  await enviar('Page.enable');
  await enviar('Page.navigate', { url: `http://127.0.0.1:8126/vista/pruebas/movimiento/${query ? '?' + query : ''}` });
  for (let i = 0; i < 80; i++) { await esperar(250); if (await evaluar('window.prueba && window.prueba.cuadros > 10')) break; }
  for (let k = 0; k < n; k++) {
    const foto = await enviar('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(salida, `cuadro-${String(k).padStart(2, '0')}.png`), Buffer.from(foto.result.data, 'base64'));
    await esperar(cada);
  }
  if (medir) console.log(JSON.stringify(await evaluar(`window.prueba.medir(${medir})`), null, 1));
  if (errores.length) { console.error('Errores en la página:'); for (const e of errores) console.error(' ', e); process.exitCode = 1; }
  ws.close();
} finally { chrome.kill(); }
