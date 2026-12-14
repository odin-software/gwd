// Prueba de motor/vista/flujo.js con un EventSource y una página de mentira.
// Se corre con `node --test motor/vista/pruebas/flujo.prueba.mjs` (también desde go test en
// servidor/, si hay node). No se publica: juntar.sh y gwd solo sirven el primer nivel de
// motor/vista/.

import assert from 'node:assert/strict';
import { test } from 'node:test';

// ---- La página de mentira -------------------------------------------------------------------

class Eventos {
  constructor() { this.oyentes = {}; }
  addEventListener(n, f) { (this.oyentes[n] ??= new Set()).add(f); }
  removeEventListener(n, f) { this.oyentes[n]?.delete(f); }
  emitir(n, e = {}) { for (const f of [...(this.oyentes[n] ?? [])]) f(e); }
}

class FuenteFalsa {
  static todas = [];
  constructor(url) {
    this.url = url;
    this.readyState = 0;
    FuenteFalsa.todas.push(this);
  }
  close() { this.readyState = 2; }
  // Lo que hacen el servidor y la red:
  abrio() { this.readyState = 1; this.onopen?.({}); }
  mensaje(d) { this.onmessage?.({ data: JSON.stringify(d) }); }
  fallo(cerrada = false) { this.readyState = cerrada ? 2 : 0; this.onerror?.({}); }
}

const abiertas = () => FuenteFalsa.todas.filter((f) => f.readyState !== 2);

function pagina(visible = true) {
  FuenteFalsa.todas = [];
  const doc = new Eventos();
  doc.visibilityState = visible ? 'visible' : 'hidden';
  const win = new Eventos();
  globalThis.document = doc;
  globalThis.addEventListener = win.addEventListener.bind(win);
  globalThis.removeEventListener = win.removeEventListener.bind(win);
  globalThis.EventSource = FuenteFalsa;
  return {
    ocultar() { doc.visibilityState = 'hidden'; doc.emitir('visibilitychange'); },
    mostrar() { doc.visibilityState = 'visible'; doc.emitir('visibilitychange'); },
    pagehide() { win.emitir('pagehide', { persisted: true }); },
    pageshow() { win.emitir('pageshow', { persisted: true }); },
  };
}

const { flujoVisible } = await import('../flujo.js');

function escuchar(url = 'flujo') {
  const llego = [];
  const h = flujoVisible(url, (d, primero) => llego.push([d.n, primero]));
  return { h, llego };
}

// ---- Las pruebas ----------------------------------------------------------------------------

test('abre uno si se ve, y primero solo en el primer mensaje', () => {
  pagina();
  const { llego } = escuchar();
  assert.equal(FuenteFalsa.todas.length, 1);
  assert.equal(FuenteFalsa.todas[0].url, 'flujo');
  const f = FuenteFalsa.todas[0];
  f.abrio(); f.mensaje({ n: 1 }); f.mensaje({ n: 2 });
  assert.deepEqual(llego, [[1, true], [2, false]]);
});

test('oculta al empezar: no abre hasta que se ve', () => {
  const p = pagina(false);
  escuchar();
  assert.equal(FuenteFalsa.todas.length, 0);
  p.pageshow(); // pageshow con la página oculta no abre
  assert.equal(FuenteFalsa.todas.length, 0);
  p.mostrar();
  assert.equal(abiertas().length, 1);
});

test('cierra al ocultarse y reabre al verse, con primero otra vez', () => {
  const p = pagina();
  const { llego } = escuchar();
  const a = FuenteFalsa.todas[0];
  a.abrio(); a.mensaje({ n: 1 }); a.mensaje({ n: 2 });
  p.ocultar();
  assert.equal(a.readyState, 2);
  assert.equal(abiertas().length, 0);
  p.mostrar();
  assert.equal(FuenteFalsa.todas.length, 2);
  const b = FuenteFalsa.todas[1];
  b.abrio(); b.mensaje({ n: 3 }); b.mensaje({ n: 4 });
  assert.deepEqual(llego, [[1, true], [2, false], [3, true], [4, false]]);
});

test('pagehide cierra y pageshow reabre (historial), sin duplicar', () => {
  const p = pagina();
  escuchar();
  p.pageshow(); // el pageshow de la primera carga no abre otro
  assert.equal(FuenteFalsa.todas.length, 1);
  p.pagehide();
  assert.equal(abiertas().length, 0);
  p.pageshow();
  p.pageshow();
  p.mostrar();
  assert.equal(abiertas().length, 1);
  assert.equal(FuenteFalsa.todas.length, 2);
});

test('lo de un canal anterior no se oye', () => {
  const p = pagina();
  const { llego } = escuchar();
  const a = FuenteFalsa.todas[0];
  a.abrio();
  p.ocultar(); p.mostrar();
  const b = FuenteFalsa.todas[1];
  a.mensaje({ n: 99 }); a.abrio(); a.fallo(true); // el viejo, ya cerrado, aún dispara
  b.abrio(); b.mensaje({ n: 1 });
  assert.deepEqual(llego, [[1, true]]);
  assert.equal(abiertas().length, 1);
  assert.equal(FuenteFalsa.todas.length, 2);
});

test('reconexión sola del EventSource: primero otra vez', () => {
  pagina();
  const { llego } = escuchar();
  const f = FuenteFalsa.todas[0];
  f.abrio(); f.mensaje({ n: 1 }); f.mensaje({ n: 2 });
  f.fallo();   // se cayó: CONNECTING, se reconecta solo
  f.abrio();   // volvió
  f.mensaje({ n: 3 }); f.mensaje({ n: 4 });
  assert.deepEqual(llego, [[1, true], [2, false], [3, true], [4, false]]);
  assert.equal(FuenteFalsa.todas.length, 1, 'no abre otro mientras el suyo se reconecta');
});

test('el servidor cierra del todo: reintenta solo si se ve', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const p = pagina();
  escuchar();
  FuenteFalsa.todas[0].fallo(true);
  assert.equal(abiertas().length, 0);
  t.mock.timers.tick(3000);
  assert.equal(abiertas().length, 1);
  abiertas()[0].fallo(true);
  p.ocultar();
  t.mock.timers.tick(10000);
  assert.equal(abiertas().length, 0, 'oculta no reintenta');
  p.mostrar();
  assert.equal(abiertas().length, 1);
});

test('cerrar suelta todo y deja de escuchar', () => {
  const p = pagina();
  const { h } = escuchar();
  h.cerrar();
  assert.equal(abiertas().length, 0);
  p.ocultar(); p.mostrar(); p.pageshow();
  assert.equal(FuenteFalsa.todas.length, 1);
});
