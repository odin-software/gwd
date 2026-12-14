import { World, Stage } from './world/world.js';
import { SANTO_DOMINGO, TUCSON } from './world/places.js';
import { skyModel } from './world/sky.js';


// ── El reloj es el de cada mundo (vivo.js). En local (`gwd -local`), para revisar otra luz:
//    ?h=18.2 (hora de Santo Domingo) y ?d=2026-07-15 (fecha) mueven los dos demos a ese instante.
//    En público no se salta: hay un solo ahora para todos (D-0034).
if (window.GWD_LOCAL === true) {
  const q = new URLSearchParams(location.search);
  const h = parseFloat(q.get('h'));
  const d = q.get('d');
  if (!Number.isNaN(h) || d) {
    const sd = new Date(Date.now() + SANTO_DOMINGO.utcOffset * 3600000);
    const [y, mo, da] = d ? d.split('-').map(Number) : [sd.getUTCFullYear(), sd.getUTCMonth() + 1, sd.getUTCDate()];
    const hh = Number.isNaN(h) ? sd.getUTCHours() + sd.getUTCMinutes() / 60 : h;
    const instante = Date.UTC(y, mo - 1, da) + (hh - SANTO_DOMINGO.utcOffset) * 3600000;
    const momento = (cfg) => new Date(instante + cfg.utcOffset * 3600000).toISOString().slice(0, 16);
    for (const cfg of [SANTO_DOMINGO, TUCSON]) cfg.vivo.listo.then(() => cfg.vivo.irA(momento(cfg)));
  }
}

const half = (i) => (w, h) =>
  w / h > 1.3
    ? [i ? Math.ceil(w / 2) + 1 : 0, 0, Math.floor(w / 2) - 1, h]
    : [0, i ? 0 : Math.ceil(h / 2) + 1, w, Math.floor(h / 2) - 1];

const $ = id => document.getElementById(id);
const escribir = (el, valor) => {
  if (el.textContent !== valor) el.textContent = valor;
};
const leer = cfg => {
  const ahora = cfg.vivo.ahora(), d = cfg.vivo.datos();
  if (!ahora || !d) return null;
  const el = d.sol_altura;
  return {
    hora: ahora.local.toISOString().slice(11, 16),
    sol: Math.round(Math.abs(el)) + '° ' + (el >= 0 ? 'sobre' : 'bajo') + ' el horizonte',
    tema: skyModel(Math.sin(el * Math.PI / 180), cfg.haze).day > .62 ? 'day' : 'night'
  };
};

export function iniciar(media, aviso) {
  const hero = $('world-hero'), lugares = $('world-places');
  const botones = document.querySelectorAll('[data-pausa]');
  const escenas = [];
  const inicio = performance.now();
  let pausa = media.matches;
  const actualizarBotones = () => {
    SANTO_DOMINGO.vivo.pausar(pausa);
    TUCSON.vivo.pausar(pausa);
    document.documentElement.classList.toggle('pausa', pausa);
    for (const btn of botones) {
      btn.hidden = false;
      escribir(btn, pausa ? 'Reanudar vista' : 'Pausar vista');
    }
  };
  function pausar(valor) {
    pausa = valor;
    actualizarBotones();
    for (const escena of escenas) escena.pausar(valor);
    tick();
  }
  for (const btn of botones) btn.onclick = () => pausar(!pausa);
  media.addEventListener('change', e => pausar(e.matches));
  actualizarBotones();

  function montar(canvas, crear) {
    canvas.dataset.estado = 'cargando';
    const fallo = () => { canvas.dataset.estado = 'error'; tick(); };
    try {
      const escena = new Stage(canvas, crear(), { pausa, fallo, listo: tick });
      escenas.push(escena);
    } catch (err) {
      fallo();
      console.warn('No se pudo dibujar la escena.', err);
    }
  }
  function tick() {
    if (document.hidden) return;
    const sd = leer(SANTO_DOMINGO), tu = leer(TUCSON);
    const listo = hero.dataset.estado === 'listo';
    const fijo = hero.dataset.estado === 'error';
    const tarde = performance.now() - inicio > 8000;
    if (fijo) aviso('Vista fija · 3D no disponible', true);
    else if (!sd) aviso(tarde ? 'Sin datos · Reconectando…' : 'Conectando con Santo Domingo…', tarde);
    else if (!listo) aviso('Dibujando el paisaje…');
    else aviso(pausa ? 'Vista en pausa' : '');
    const tema = listo ? sd?.tema ?? document.documentElement.dataset.theme : 'night';
    if (document.documentElement.dataset.theme !== tema) {
      document.documentElement.dataset.theme = tema;
      document.querySelector('meta[name="theme-color"]').content = tema === 'day' ? '#f0f0ec' : '#0b0c0e';
    }
    for (const [id, dato] of [['hero', sd], ['sd', sd], ['tu', tu]]) {
      const panel = id === 'hero' ? $('readout-hero') : $('tag-' + id);
      escribir(panel.querySelector('[data-k="time"]'), dato?.hora ?? '—');
      escribir(id === 'hero' ? panel.querySelector('[data-k="sun"]') : $('sun-' + id), dato?.sol ?? '—');
      if (id !== 'hero') panel.dataset.theme = dato?.tema ?? 'night';
    }
    const error = lugares.dataset.estado === 'error';
    escribir($('estado-places'), error ? 'Vista 3D no disponible' :
      !sd || !tu ? 'Esperando datos de los dos lugares…' :
      lugares.dataset.estado === 'listo' ? '' : 'Preparando la comparación…');
  }
  montar(hero, () => [{ world: new World(SANTO_DOMINGO), rect: (w,h) => [0,0,w,h] }]);
  const cerca = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    cerca.disconnect();
    montar(lugares, () => [
      { world: new World(SANTO_DOMINGO), rect: half(0) },
      { world: new World(TUCSON), rect: half(1) }
    ]);
  }, { rootMargin: '500px 0px' });
  cerca.observe(lugares);
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);
}
