import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import { World, Stage } from './world/world.js';
import { SANTO_DOMINGO, TUCSON } from './world/places.js';
import { sunPosition, localTime } from './world/sun.js';
import { skyModel } from './world/sky.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

// ── El reloj. Por defecto es ahora. Para revisar otra luz:
//    ?h=18.2 (hora de Santo Domingo) y ?d=2026-07-15 (fecha).
function makeClock() {
  const q = new URLSearchParams(location.search);
  const h = parseFloat(q.get('h'));
  const d = q.get('d');
  let offset = 0;
  if (!Number.isNaN(h) || d) {
    const now = Date.now();
    const sd = new Date(now + SANTO_DOMINGO.utcOffset * 3600000);
    let [y, mo, da] = [sd.getUTCFullYear(), sd.getUTCMonth(), sd.getUTCDate()];
    if (d) [y, mo, da] = d.split('-').map(Number).map((v, i) => (i === 1 ? v - 1 : v));
    const hh = Number.isNaN(h) ? sd.getUTCHours() + sd.getUTCMinutes() / 60 : h;
    offset = Date.UTC(y, mo, da) + (hh - SANTO_DOMINGO.utcOffset) * 3600000 - now;
  }
  return { now: () => new Date(Date.now() + offset) };
}
const clock = makeClock();

// ── Grano
{
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  root.style.setProperty('--grain', `url(${c.toDataURL()})`);
}

// ── Los mundos
function stage(canvas, views) {
  try {
    return new Stage(canvas, views, clock, { reduced });
  } catch (err) {
    root.classList.add('no-gl');
    console.warn('Sin WebGL: la vista no se dibuja.', err);
    return null;
  }
}
const heroWorld = new World(SANTO_DOMINGO);
stage(document.getElementById('world-hero'), [{ world: heroWorld, rect: (w, h) => [0, 0, w, h] }]);

// Un solo lienzo y un solo renderer para los dos lugares.
const tucsonWorld = new World(TUCSON);
const half = (i) => (w, h) =>
  w / h > 1.3
    ? [i ? Math.ceil(w / 2) + 1 : 0, 0, Math.floor(w / 2) - 1, h]
    : [0, i ? 0 : Math.ceil(h / 2) + 1, w, Math.floor(h / 2) - 1];
stage(document.getElementById('world-places'), [
  { world: new World(SANTO_DOMINGO), rect: half(0) },
  { world: tucsonWorld, rect: half(1) },
]);

// ── Lecturas: hora del lugar y altura del sol. Son cálculos, no clima.
const $ = (sel, el = document) => el.querySelector(sel);
const sunText = (el) => {
  const deg = Math.round(Math.abs((el * 180) / Math.PI));
  return el >= 0 ? `${deg}° sobre el horizonte` : `${deg}° bajo el horizonte`;
};
// El sol de cada lugar, el mismo que pinta su mundo: el de los días de la
// simulación (D-0033, a-0010). Si todavía no llegan, el de la cuenta.
const read = (cfg, date, world) => {
  const el = world?.momento(date)?.sp.el ?? sunPosition(date, cfg.lat, cfg.lon).el;
  return { sun: sunText(el), time: localTime(date, cfg.utcOffset).text, bright: skyModel(Math.sin(el), cfg.haze).day > 0.62 };
};
const themeColor = $('meta[name="theme-color"]');
function tick() {
  const date = clock.now();
  const sd = read(SANTO_DOMINGO, date, heroWorld);
  const tu = read(TUCSON, date, tucsonWorld);
  // La página vive con la luz de Santo Domingo.
  root.dataset.theme = sd.bright ? 'day' : 'night';
  themeColor.content = sd.bright ? '#f0f0ec' : '#0b0c0e';
  $('#readout-hero [data-k="time"]').textContent = sd.time;
  $('#readout-hero [data-k="sun"]').textContent = sd.sun;
  $('#sun-sd').textContent = sd.sun;
  $('#sun-tu').textContent = tu.sun;
  const tagSd = $('#tag-sd');
  const tagTu = $('#tag-tu');
  tagSd.dataset.theme = sd.bright ? 'day' : 'night';
  tagTu.dataset.theme = tu.bright ? 'day' : 'night';
  $('[data-k="time"]', tagSd).textContent = sd.time;
  $('[data-k="time"]', tagTu).textContent = tu.time;
}
tick();
setInterval(tick, 1000);

// ── Texto que entra por palabras
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(' ');
          const w = document.createElement('span');
          w.className = 'w';
          const wi = document.createElement('span');
          wi.className = 'wi';
          wi.style.setProperty('--i', i++);
          wi.textContent = part;
          w.append(wi);
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
    }
  };
  walk(el);
}
document.querySelectorAll('[data-rv]').forEach(splitWords);

const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }),
  { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
);
const title = $('.hero__title');
document.querySelectorAll('[data-rv], [data-fade]').forEach((el) => el !== title && io.observe(el));
(document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(() => title.classList.add('in'), 250));

// ── Scroll
if (!reduced) new Lenis({ autoRaf: true, anchors: true });
const nav = document.getElementById('nav');
const heroUi = $('.hero__ui');
const onScroll = () => {
  const vh = innerHeight;
  nav.classList.toggle('nav--solid', scrollY > vh - 72);
  heroUi.style.setProperty('--hero-fade', Math.max(0, 1 - scrollY / (vh * 0.55)).toFixed(3));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
