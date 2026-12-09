// Demo 2 — la vista. Primera pasada: el rincón, la luz del sol de Tucson y el cielo del
// motor (motor/vista/, el mismo del Demo 1 con otra configuración: D-0026, A-0002). Sin lagartos y sin simulación todavía:
// el sol sale de sol.js y el resto del cielo de los parámetros.
//
// Parámetros, para capturas y pruebas:
//   ?fecha=2026-07-20   el día (por defecto, el 20 de julio)
//   ?hora=08:30         la hora de Tucson (por defecto, la hora real de Tucson)
//   ?ritmo=60           velocidad; ritmo=0 deja el tiempo quieto
//   ?nubes=0.2          cuánta nube (0 a 1)
//   ?viento=8           km/h, para que las nubes corran

import * as THREE from 'three';
import { crearEscena, direccionDelSol, MIRADA, CAMARA } from './escena.js';
import { diaDelAno, solEn } from './sol.js';
import { crearCielo, coloresDelMomento, claridad, horizonteHacia } from '/motor/vista/cielo.js';
import { crearNubes } from '/motor/vista/nubes.js';
import { crearCortina } from '/motor/vista/cortina.js';

const parametros = new URLSearchParams(location.search);
const fecha = parametros.get('fecha') || '2026-07-20';
const dia = diaDelAno(fecha);

function minutoInicial() {
  const h = parametros.get('hora');
  if (h) {
    const [hh, mm] = h.split(':').map(Number);
    return hh * 60 + (mm || 0);
  }
  const ahora = new Date();
  return ((ahora.getUTCHours() - 7 + 24) % 24) * 60 + ahora.getUTCMinutes();
}

const reloj = {
  minuto: minutoInicial(),
  ritmo: Number(parametros.get('ritmo')) || 1,
  pausado: parametros.get('ritmo') === '0',
};

const lienzo = document.getElementById('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;

const camara = new THREE.PerspectiveCamera(40, 16 / 9, 0.2, 20000);
camara.position.copy(CAMARA);
if (parametros.has('ojo')) camara.position.fromArray(parametros.get('ojo').split(',').map(Number));
camara.rotation.order = 'YXZ';
camara.rotation.y = -THREE.MathUtils.degToRad(Number(parametros.get('mirada') ?? MIRADA));
camara.rotation.x = THREE.MathUtils.degToRad(Number(parametros.get('cabeceo') ?? -2));

const partes = await crearEscena('../contrato/lugar.json');
const nubes = crearNubes();
const cortina = crearCortina();
const cielo = crearCielo(nubes, cortina);
partes.escena.traverse((o) => {
  if (o.material?.isMeshLambertMaterial && !o.material.userData.sinSombraDeNubes) nubes.sombrear(o.material);
});
partes.escena.add(cielo.malla);

function ajustarTamano() {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  render.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  // El cuadro mide unos 60° de ancho (V-0012); el alto se adapta.
  const horizontal = THREE.MathUtils.degToRad(Number(parametros.get('ancho') ?? 60));
  camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal / 2) / camara.aspect));
  camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustarTamano);
ajustarTamano();

// Lo que daría la simulación, mientras no exista: el sol de verdad y un cielo fijo.
function datos(minuto) {
  const s = solEn(dia, minuto);
  return {
    minuto,
    sol_altura: s.altura,
    sol_rumbo: s.rumbo,
    nubes: Number(parametros.get('nubes') ?? 0.15),
    lluvia: 0,
    viento_fuerza: Number(parametros.get('viento') ?? 8),
    viento_rumbo: 200,
  };
}

const colorSierra = new THREE.Color('#7d7f9e');
const colorSierraNoche = new THREE.Color('#151826');

function pintar(d, dt, segundosSimulados) {
  const haciaSol = direccionDelSol(d.sol_altura, d.sol_rumbo);
  const colores = coloresDelMomento(d);
  const dia01 = claridad(d.sol_altura);
  cielo.actualizar(colores, haciaSol);
  nubes.actualizar(d, colores, haciaSol, dia01, segundosSimulados);
  const fuerzaSol = THREE.MathUtils.smoothstep(d.sol_altura, -3, 6);
  cortina.actualizar(0, [], colores, fuerzaSol, dia01);
  const horizonteDeFrente = horizonteHacia(colores, haciaSol, MIRADA);

  const sobreHorizonte = THREE.MathUtils.smoothstep(d.sol_altura, -1, 4);
  partes.sol.position.copy(partes.sol.target.position).add(haciaSol.clone().multiplyScalar(60));
  partes.sol.color.copy(colores.luz);
  partes.sol.intensity = 3.4 * sobreHorizonte * (1 - 0.85 * colores.tapado);

  partes.luzDelCielo.color.copy(colores.cenit).lerp(new THREE.Color('#ffffff'), 0.35);
  // Desde abajo rebota la luz de la grava, cálida.
  partes.luzDelCielo.groundColor.set('#c4a47c').multiplyScalar(0.2 + 0.8 * dia01);
  partes.luzDelCielo.intensity = (0.1 + 1.3 * dia01);

  partes.escena.fog.color.copy(horizonteDeFrente);
  const sierra = colorSierraNoche.clone().lerp(colorSierra, dia01);
  partes.sierras.material.color.copy(sierra).lerp(horizonteDeFrente, 0.35 + colores.tapado * 0.4);

  render.render(partes.escena, camara);
}

let antes = performance.now();
function cuadro(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  const segundosSimulados = reloj.pausado ? 0 : dt * reloj.ritmo;
  reloj.minuto = (reloj.minuto + segundosSimulados / 60) % 1440;
  pintar(datos(reloj.minuto), dt, segundosSimulados);
  window.vista.cuadros++;
  requestAnimationFrame(cuadro);
}
// Las horas en que le da el sol a una cosa, según lo dibujado (para compararlas con lugar.py).
function horasDeSol(nombre, fechaPrueba) {
  const d = diaDelAno(fechaPrueba);
  const con = [];
  for (let m = 300; m < 1200; m += 5) {
    const s = solEn(d, m);
    if (s.altura > 0 && partes.leDaElSol(nombre, direccionDelSol(s.altura, s.rumbo))) con.push(m);
  }
  const tramos = [];
  for (const m of con) {
    if (tramos.length && m - tramos.at(-1)[1] <= 5) tramos.at(-1)[1] = m; else tramos.push([m, m]);
  }
  const t = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  return tramos.map(([a, b]) => `${t(a)}–${t(b)}`).join(', ') || 'nunca';
}
window.vista = { reloj, partes, camara, horasDeSol, listo: true, cuadros: 0, ocupada: () => false };
requestAnimationFrame(cuadro);
window.vista.quienTapa = (nombre, fechaPrueba, hora) => {
  const s = solEn(diaDelAno(fechaPrueba), hora * 60);
  return partes.quienTapa(nombre, direccionDelSol(s.altura, s.rumbo));
};
