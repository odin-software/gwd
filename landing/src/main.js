import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './style.css';
import { listar } from './visita/lugares.js';

// Si la lista tarda o falla, los enlaces siguen llevando al catálogo.
listar().then(lugares => {
  for (const enlace of document.querySelectorAll('a[data-demo]')) {
    const lugar = lugares.find(l => l.n === Number(enlace.dataset.demo));
    if (lugar) enlace.href = lugar.ruta;
  }
}).catch(() => console.warn('No se pudieron cargar los enlaces directos a los mundos.'));

const root = document.documentElement;
const media = matchMedia('(prefers-reduced-motion: reduce)');
root.classList.add('js');

// ── Grano
function grano() {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  if (!g) return;
  const img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  root.style.setProperty('--grain', `url(${c.toDataURL()})`);
}

grano();

const menu = document.getElementById('menu');
const secciones = document.getElementById('secciones');
const abierto = () => menu.getAttribute('aria-expanded') === 'true';
const cerrar = () => menu.setAttribute('aria-expanded', 'false');
menu.onclick = () => menu.setAttribute('aria-expanded', String(!abierto()));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && abierto()) { cerrar(); menu.focus(); }
});
document.addEventListener('click', e => {
  if (e.target === menu) return;
  cerrar();
  const enlace = e.target.closest('a[href^="#"]');
  if (!enlace || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const destino = document.getElementById(enlace.hash.slice(1));
  if (!destino) return;
  destino.tabIndex = -1;
  destino.focus({ preventScroll: true });
});
document.addEventListener('focusin', e => {
  if (e.target !== menu && !secciones.contains(e.target)) cerrar();
});

// El texto nace visible. Solo animamos los bloques que aún no han entrado.
const entradas = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    entradas.unobserve(e.target);
  }
}, { rootMargin: '0px 0px 40px' });
for (const el of document.querySelectorAll('.wall [data-rv], [data-fade]')) {
  if (el.getBoundingClientRect().top < innerHeight) continue;
  el.classList.add('entrada-texto');
  entradas.observe(el);
}
const nav = document.getElementById('nav');
const portada = document.querySelector('.hero');
function alMover() {
  const y = scrollY, alto = portada.offsetHeight;
  nav.classList.toggle('nav--solid', y > 20);
  portada.style.setProperty('--hero-fade', String(Math.max(0, 1 - y / (alto * .65))));
  portada.classList.toggle('cubierta', y >= alto);
  portada.querySelector('.estado').inert = y >= alto * .6;
}
addEventListener('scroll', alMover, { passive: true });
addEventListener('resize', alMover);
alMover();

const estado = document.getElementById('estado-hero');
const reintentar = document.getElementById('reintentar');
reintentar.onclick = () => location.reload();
function aviso(mensaje, error = false) {
  if (estado.textContent !== mensaje) estado.textContent = mensaje;
  reintentar.hidden = !error;
}
const demora = setTimeout(() => aviso('La vista tarda en cargar', true), 8000);
import('./escenas.js').then(({ iniciar }) => {
  clearTimeout(demora);
  iniciar(media, aviso);
}).catch(error => {
  clearTimeout(demora);
  aviso('No se pudo cargar el paisaje', true);
  console.warn(error);
});
