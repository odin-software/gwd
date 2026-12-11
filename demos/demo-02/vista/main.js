// Demo 2 — la vista. El rincón, la luz del sol de Tucson, el cielo del motor (motor/vista/,
// el mismo del Demo 1 con otra configuración: D-0026, A-0002) y los lagartos PROVISIONALES,
// con los datos de la simulación (demos/demo-02/sim, puerto 8127). Si la simulación no
// responde, un cielo fijo y sin lagartos.
//
// Parámetros, para capturas y pruebas:
//   ?fecha=2026-07-20   el día (con la simulación, salta a esa fecha)
//   ?hora=08:30         la hora de Tucson (con la simulación, salta a esa hora)
//   ?ritmo=60           velocidad; ritmo=0 deja el tiempo quieto (con la simulación, son órdenes)
//   ?fuente=ejemplo     sin simulación; entonces ?nubes=0.2 y ?viento=8 dan el cielo
//   ?sim=http://...     otra dirección de la simulación
//   ?panel=0            sin el panel del taller

import { floraConLaLuz } from './flora.js';
import { crearVisionNocturna } from './vision-nocturna.js';
import { crearRayos } from './rayos.js';
import { actualizarVientoEnPlantas } from './viento-plantas.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearEscena, direccionDelSol, MIRADA, MIRADA_CAMARA, CAMARA, CABECEO } from './escena.js';
import { diaDelAno, solEn } from './sol.js';
import { crearCielo, coloresDelMomento, claridad, horizonteHacia } from '/motor/vista/cielo.js';
import { crearNubes } from '/motor/vista/nubes.js';
import { crearCortina, glslAguaceros, glslCortina, visibilidadConLluvia } from '/motor/vista/cortina.js';
import { crearFuente } from './fuente.js';
import { crearLagartos } from './lagartos.js';

const parametros = new URLSearchParams(location.search);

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
camara.rotation.y = -THREE.MathUtils.degToRad(Number(parametros.get('mirada') ?? MIRADA_CAMARA));
camara.rotation.x = THREE.MathUtils.degToRad(Number(parametros.get('cabeceo') ?? CABECEO));
let anchoDelCuadro = Number(parametros.get('ancho') ?? 60); // grados de ancho (V-0012)

// El lugar: con servir.sh, el del contrato; armada en gwd.systems (/demos/demo-02/), una copia a
// su lado (landing.yml, A-0007).
const lugarPorDefecto = location.pathname.includes('/vista/') ? '../contrato/lugar.json' : './lugar.json';
const partes = await crearEscena(parametros.get('lugar') || lugarPorDefecto);
const nubes = crearNubes();
const cortina = crearCortina();
const cielo = crearCielo(nubes, cortina);
// Los lagartos antes de sombrear: también les pasan las sombras de las nubes.
const lagartos = crearLagartos(partes.escena, partes, camara);
partes.escena.traverse((o) => {
  if (!o.material?.isMeshLambertMaterial || o.material.userData.sinSombraDeNubes || o.material.userData.conNubes) return;
  // Si el material ya trae su propio shader (el suelo), las nubes se suman y no lo reemplazan.
  const propio = Object.prototype.hasOwnProperty.call(o.material, 'onBeforeCompile') ? o.material.onBeforeCompile : null;
  nubes.sombrear(o.material);
  if (propio) {
    const deNubes = o.material.onBeforeCompile;
    o.material.onBeforeCompile = (shader, render) => { propio(shader, render); deNubes(shader, render); };
  }
  o.material.userData.conNubes = true;
});
partes.escena.add(cielo.malla);
// La lluvia de lejos pasa delante de las sierras, como en el Demo 1 con sus montañas. Sin esto,
// un aguacero entre el rincón y la sierra se pinta detrás de ella: la sierra queda nítida
// delante de una pared gris, y la cortina se ve como un telón.
partes.sierras.material.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, cortina.uniforms, {
    ruidoNubes: nubes.uniforms.ruidoNubes, corrimiento: nubes.uniforms.corrimiento,
    evolucion: nubes.uniforms.evolucion, baseNubes: nubes.uniforms.baseNubes,
    haciaSolSierra: { value: new THREE.Vector3(0, 1, 0) },
  });
  cortina.haciaSolSierra = shader.uniforms.haciaSolSierra;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vMundoSierra;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoSierra = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      varying vec3 vMundoSierra;
      uniform highp sampler3D ruidoNubes;
      uniform vec2 corrimiento;
      uniform float evolucion;
      uniform float baseNubes;
      uniform vec3 haciaSolSierra;
      ${glslAguaceros}
      ${glslCortina}`)
    .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      vec3 haciaSierra = vMundoSierra - cameraPosition;
      vec4 lluviaDelante = cortinaEn(cameraPosition, normalize(haciaSierra), length(haciaSierra), haciaSolSierra);
      gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - lluviaDelante.a) + lluviaDelante.rgb;`);
};
partes.sierras.material.needsUpdate = true;

function ajustarTamano() {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  render.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  // El cuadro mide unos 60° de ancho (V-0012); el alto se adapta.
  const horizontal = THREE.MathUtils.degToRad(anchoDelCuadro);
  camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal / 2) / camara.aspect));
  camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustarTamano);
ajustarTamano();

// De noche, la imagen de un visor nocturno (vision-nocturna.js). ?vision=no la apaga.
const vision = crearVisionNocturna(render, { apagada: parametros.get('vision') === 'no' });
// El aviso de la visión nocturna: arriba a la derecha, solo de noche. Dice si está prendida y,
// con un clic o la tecla N, la prende o la apaga.
const avisoVision = document.getElementById('aviso-vision');
const cambiarVision = () => { vision.apagada = !vision.apagada; };
if (avisoVision) avisoVision.onclick = cambiarVision;
window.addEventListener('keydown', (e) => {
  if ((e.key === 'n' || e.key === 'N') && !(e.target instanceof HTMLInputElement)) cambiarVision();
});
let avisoAntes = '';
function escribirAvisoVision(dia01) {
  if (!avisoVision) return;
  const deNoche = dia01 < 0.22;
  const texto = !deNoche ? '' : vision.apagada ? 'visión nocturna apagada · N' : '● visión nocturna · N para apagar';
  if (texto === avisoAntes) return;
  avisoAntes = texto;
  avisoVision.hidden = !texto;
  avisoVision.textContent = texto;
  avisoVision.classList.toggle('prendida', !vision.apagada);
}

// Los rayos (rayos.js). Para iterar cómo se ven: ?rayos=lejos|cerca los fuerza, la tecla R
// dispara uno, y el panel trae lo mismo (y cada cuántos segundos).
const rayos = crearRayos({ escena: partes.escena, camara, luzDelCielo: partes.luzDelCielo });
let rayosForzados = ['no', 'lejos', 'cerca'].includes(parametros.get('rayos')) ? parametros.get('rayos') : null;
window.addEventListener('keydown', (e) => {
  if ((e.key === 'r' || e.key === 'R') && !(e.target instanceof HTMLInputElement)) rayos.disparar(rayos.modo === 'no' ? false : undefined);
});

const fuente = await crearFuente(parametros, reloj);
if (fuente.tipo !== 'ejemplo') {
  // Lo que pide la dirección se le manda a la simulación como órdenes.
  const r = parametros.get('ritmo');
  if (r === '0') await fuente.orden({ orden: 'pausar' });
  else if (r) await fuente.orden({ orden: 'ritmo', valor: Number(r) });
  if (parametros.get('hora') || parametros.get('fecha')) {
    const m = Math.floor(parametros.get('hora') ? minutoInicial() : reloj.minuto);
    const f = fuente.tipo === 'dias' ? fuente.fecha() : (parametros.get('fecha') || fuente.fecha());
    await fuente.orden({ orden: 'ir_a', momento: `${f}T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` });
  }
}

// La lluvia de lejos: de rumbo y distancia al plano de la escena (km).
const aPlano = (a) => {
  const r = (a.rumbo * Math.PI) / 180;
  return { x: Math.sin(r) * a.distancia, z: -Math.cos(r) * a.distancia, fuerza: a.fuerza };
};

// El panel del taller: lo que no se pinta (V-0006), como texto.
const panel = document.getElementById('taller');
if (parametros.get('panel') === '0') document.getElementById('caja').remove();
// Los controles: órdenes a la simulación (las ve todo el que mira).
const $ = (id) => document.getElementById(id);
if (!$('controles')) { /* ?panel=0: no hay controles */ }
else if (fuente.tipo === 'ejemplo') $('controles').remove();
else {
  $('pausa').onclick = () => fuente.orden({ orden: reloj.pausado ? 'seguir' : 'pausar' });
  $('ritmo').onchange = (e) => fuente.orden({ orden: 'ritmo', valor: Number(e.target.value) });
  $('ir').onclick = () => {
    const f = $('fecha').value || fuente.fecha();
    const h = $('hora').value || '06:00';
    fuente.orden({ orden: 'ir_a', momento: `${f}T${h}` });
  };
  $('fecha').value = fuente.fecha();
  $('hora').value = '06:00';
  $('ritmo').value = String(reloj.ritmo);
}
// Los rayos, en el panel: forzarlos, dispararlos y cada cuánto.
if ($('rayos-modo')) {
  $('rayos-modo').value = rayosForzados || '';
  $('rayos-modo').onchange = (e) => { rayosForzados = e.target.value || null; };
  $('rayo-ya').onclick = () => rayos.disparar(rayos.modo === 'no' ? false : undefined);
  const cada = $('rayos-cada'), valor = $('rayos-cada-valor');
  const mostrarCada = () => { valor.textContent = `${rayos.ajustes.cadaLejos.toFixed(1)} / ${rayos.ajustes.cadaCerca.toFixed(1)} s`; };
  cada.value = '1';
  cada.oninput = () => {
    rayos.ajustes.cadaLejos = 7 * Number(cada.value);
    rayos.ajustes.cadaCerca = 4.5 * Number(cada.value);
    mostrarCada();
  };
  mostrarCada();
}
let ultimoPanel = 0;
function escribirPanel(d) {
  if (!panel.isConnected || performance.now() - ultimoPanel < 250) return;
  ultimoPanel = performance.now();
  const h = Math.floor(d.minuto / 60), m = Math.floor(d.minuto % 60);
  const hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const lineas = [`${fuente.fecha()} ${hora}  ·  ${fuente.tipo === 'ejemplo' ? 'sin simulación' : `${fuente.tipo === 'sim' ? 'simulación' : 'días guardados de la simulación'}, ritmo ${reloj.ritmo}${reloj.pausado ? ', en pausa' : ''}`}`];
  if (d.temperatura !== undefined) lineas.push(`aire ${d.temperatura.toFixed(1)} °C  ·  nubes ${d.nubes.toFixed(2)}  ·  rayos ${rayosForzados ? `${rayosForzados} (forzado)` : d.rayos}`);
  for (const c of d.cosas || []) lineas.push(`${c.nombre.padEnd(13)} sol ${c.sol.toFixed(2)}  ${c.calor.toFixed(1).padStart(5)} °C  ${c.entes.join(', ')}`);
  for (const e of d.entes || []) lineas.push(`${e.nombre.padEnd(11)} ${e.donde.padEnd(13)} ${e.hace.padEnd(13)} ${e.calor.toFixed(1).padStart(5)} °C  manda ${e.manda}${e.ante ? `  ante ${e.ante}` : ''}`);
  panel.textContent = lineas.join('\n');
  if ($('pausa')) $('pausa').textContent = reloj.pausado ? 'Seguir' : 'Pausa';
}

const colorSierra = new THREE.Color('#7d7f9e');
const colorSierraNoche = new THREE.Color('#151826');

// Las nubes van con el viento de arriba, no con el del suelo. El del aeropuerto se calma (0 km/h)
// cerca de 1 de cada 10 minutos de día, a ratos más de 40 minutos seguidos, y con él las nubes
// se quedaban clavadas en el cielo mientras se deshacían en su sitio. Arriba el viento no se
// calma con el suelo (sin verificar: falta el viento a 700 hPa de Tucson; en fuentes/por-investigar).
// Aquí: el viento del suelo como vector, suavizado con una hora de la simulación, y nunca por
// debajo de PISO_NUBES. El rumbo de antes se guarda mientras el vector es casi cero.
const PISO_NUBES = 6; // km/h (con 12 casi todo el día quedaba en el piso: el viento mediano de día es 10.8), en la escala de viento_fuerza (nubes.js lo multiplica por 1.6)
const arriba = { x: 0, z: 0, rumbo: null };
function conVientoDeArriba(d, segundosSimulados) {
  const r = THREE.MathUtils.degToRad(d.viento_rumbo ?? 200);
  const x = Math.sin(r) * (d.viento_fuerza ?? 0), z = Math.cos(r) * (d.viento_fuerza ?? 0);
  if (arriba.rumbo === null) { arriba.x = x; arriba.z = z; arriba.rumbo = d.viento_rumbo ?? 200; }
  else { const k = 1 - Math.exp(-segundosSimulados / 3600); arriba.x += (x - arriba.x) * k; arriba.z += (z - arriba.z) * k; }
  const fuerza = Math.hypot(arriba.x, arriba.z);
  if (fuerza > 0.5) arriba.rumbo = (THREE.MathUtils.radToDeg(Math.atan2(arriba.x, arriba.z)) + 360) % 360;
  return { ...d, viento_fuerza: Math.max(PISO_NUBES, fuerza), viento_rumbo: arriba.rumbo };
}

function pintar(d, dt, segundosSimulados) {
  // Sin simulación y con los rayos forzados, la vista se pone una tormenta para que se vean
  // (solo en el taller: con la simulación, la tormenta es la suya).
  if (rayosForzados && rayosForzados !== 'no' && fuente.tipo === 'ejemplo' && !(d.lluvia_cerca || []).length) {
    const lejos = rayosForzados === 'lejos';
    d = { ...d, rayos: rayosForzados, nubes: Math.max(d.nubes, 0.55),
      lluvia_cerca: [{ rumbo: lejos ? 12 : 20, distancia: lejos ? 28 : 7, fuerza: lejos ? 25 : 18 }] };
  }
  const haciaSol = direccionDelSol(d.sol_altura, d.sol_rumbo);
  const colores = coloresDelMomento(d);
  const dia01 = claridad(d.sol_altura);
  cielo.actualizar(colores, haciaSol);
  nubes.actualizar(conVientoDeArriba(d, segundosSimulados), colores, haciaSol, dia01, segundosSimulados);
  const fuerzaSol = THREE.MathUtils.smoothstep(d.sol_altura, -3, 6);
  cortina.actualizar(d.lluvia || 0, (d.lluvia_cerca || []).map(aPlano), colores, fuerzaSol, dia01);
  if (cortina.haciaSolSierra) cortina.haciaSolSierra.value.copy(haciaSol);
  const horizonteDeFrente = horizonteHacia(colores, haciaSol, MIRADA);
  // Un aguacero apaga la luz, con la misma regla del Demo 1: 0 sin lluvia, 0.3 con 2.8 mm/h, casi 1 con 28.
  const oscuro = 1 - Math.exp(-(d.lluvia || 0) / 8);

  const sobreHorizonte = THREE.MathUtils.smoothstep(d.sol_altura, -1, 4);
  partes.sol.position.copy(partes.sol.target.position).add(haciaSol.clone().multiplyScalar(60));
  partes.sol.color.copy(colores.luz);
  partes.sol.intensity = 3.4 * sobreHorizonte * (1 - 0.85 * colores.tapado) * (1 - 0.9 * oscuro);

  partes.luzDelCielo.color.copy(colores.cenit).lerp(new THREE.Color('#ffffff'), 0.35);
  // Desde abajo rebota la luz de la grava, cálida. Con el cielo tapado la grava recibe menos
  // sol, y rebota menos (como en el Demo 1).
  partes.luzDelCielo.groundColor.set('#c4a47c').multiplyScalar(0.2 + 0.8 * dia01 * (1 - 0.5 * colores.tapado));
  partes.luzDelCielo.intensity = (0.1 + 1.3 * dia01) * (1 - 0.5 * oscuro);
  floraConLaLuz(partes.luzDelCielo.intensity / 1.4);
  actualizarVientoEnPlantas(d, dt);

  // La distancia se tiñe del horizonte y, con lluvia, del gris de la cortina; con lluvia se
  // cierra a lo que se ve a través de ella (la regla del Demo 1). Con el cielo despejado queda
  // la bruma limpia del desierto de escena.js.
  // El gris de la lluvia con algo del sol que la atraviesa, como la pinta la cortina del cielo.
  const grisLluvia = cortina.uniforms.colorCortina.value.clone().add(cortina.uniforms.luzCortina.value.clone().multiplyScalar(0.25));
  partes.escena.fog.color.copy(horizonteDeFrente).lerp(grisLluvia, colores.lluvia);
  const neblina = 0.00012 + colores.tapado * 0.00008;
  const nieblaDeLluvia = 1.73 / visibilidadConLluvia(d.lluvia || 0);
  partes.escena.fog.density = Math.hypot(neblina, nieblaDeLluvia);
  // Las sierras no llevan niebla (fog: false): la lluvia las borra aquí, a sus 7 km.
  const sierra = colorSierraNoche.clone().lerp(colorSierra, dia01);
  const lluviaHastaLaSierra = 1 - Math.exp(-((nieblaDeLluvia * 7000) ** 2));
  partes.sierras.material.color.copy(sierra)
    .lerp(partes.escena.fog.color, Math.min(1, Math.max(0.35 + colores.tapado * 0.4, lluviaHastaLaSierra)));

  rayos.actualizar(d, dt, dia01, fuente.fecha(), rayosForzados);
  lagartos.actualizar(d, dt);
  escribirPanel(d);
  vision.pintar(partes.escena, camara, dia01, dt);
  escribirAvisoVision(dia01);
}

let antes = performance.now();
// --- La cámara libre (Kendry, 2026-12-11: "dame control de la cámara a ver si encuentro un ángulo
// que me guste más"). Muestra el ojo, la mirada, el cabeceo y el campo, y copia un enlace que
// los trae (?ojo=x,y,z&mirada=..&cabeceo=..&ancho=..), para pasárselo a visual.
const camaraLibre = (() => {
  const boton = document.getElementById('camara-libre');
  if (!boton) return null;
  const ayuda = document.getElementById('camara-ayuda'), datos = document.getElementById('camara-datos');
  const texto = document.getElementById('camara-texto'), campo = document.getElementById('campo');
  const campoValor = document.getElementById('campo-valor');
  let control = null;
  const r1 = (v) => Math.round(v * 100) / 100;
  const consulta = () => {
    const e = new THREE.Euler().setFromQuaternion(camara.quaternion, 'YXZ');
    return `ojo=${camara.position.toArray().map(r1).join(',')}&mirada=${r1(-THREE.MathUtils.radToDeg(e.y))}` +
      `&cabeceo=${r1(THREE.MathUtils.radToDeg(e.x))}&ancho=${anchoDelCuadro}`;
  };
  const mostrar = () => { texto.textContent = consulta(); campoValor.textContent = anchoDelCuadro; };
  boton.onclick = () => {
    if (control) { control.dispose(); control = null; boton.textContent = 'Mover la cámara'; ayuda.hidden = true; return; }
    const frente = new THREE.Vector3(0, 0, -1).applyQuaternion(camara.quaternion);
    control = new OrbitControls(camara, render.domElement);
    control.target.copy(camara.position).addScaledVector(frente, 5);
    control.enableDamping = true;
    control.addEventListener('change', mostrar);
    control.update();
    boton.textContent = 'Fijar la cámara';
    ayuda.hidden = false; datos.hidden = false;
    campo.value = anchoDelCuadro;
    mostrar();
  };
  campo.oninput = () => { anchoDelCuadro = Number(campo.value); ajustarTamano(); mostrar(); };
  document.getElementById('camara-copiar').onclick = () => {
    const u = new URL(location.href);
    for (const [k, v] of new URLSearchParams(consulta())) u.searchParams.set(k, v);
    navigator.clipboard?.writeText(u.toString());
    history.replaceState(null, '', u);
  };
  document.getElementById('camara-volver').onclick = () => {
    if (control) boton.onclick();
    camara.position.copy(CAMARA);
    camara.rotation.set(THREE.MathUtils.degToRad(CABECEO), -THREE.MathUtils.degToRad(MIRADA_CAMARA), 0, 'YXZ');
    anchoDelCuadro = 60; ajustarTamano();
    mostrar();
  };
  return { actualizar: () => control?.update() };
})();

// Una ventana del día, solo si se pide: ?horas=9-18 hace que al llegar a las 18:00 la simulación
// salte a las 9:00 del día siguiente. Se usó mientras se probaba (Kendry la quitó el 2026-12-11).
const ventana = parametros.get('horas') && parametros.get('horas') !== 'todo' ? parametros.get('horas').split('-').map(Number) : null;
let saltando = false;
function cuidarVentana() {
  if (!ventana || fuente.tipo === 'ejemplo' || reloj.pausado || saltando || fuente.ocupada()) return;
  const [desde, hasta] = ventana;
  const m = reloj.minuto;
  if (m >= desde * 60 && m < hasta * 60) return;
  let f = fuente.fecha();
  if (m >= hasta * 60) {
    const d = new Date(`${f}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    f = d.toISOString().slice(0, 10);
  }
  saltando = true;
  fuente.orden({ orden: 'ir_a', momento: `${f}T${String(desde).padStart(2, '0')}:00` }).finally(() => { saltando = false; });
}

function cuadro(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  const segundosSimulados = reloj.pausado ? 0 : dt * reloj.ritmo;
  reloj.minuto = (reloj.minuto + segundosSimulados / 60) % 1440;
  cuidarVentana();
  camaraLibre?.actualizar();
  pintar(fuente.datos(reloj.minuto), dt, segundosSimulados);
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
// Para medir el rincón desde fuera: la altura de las piedras en (x, z), o null si es suelo.
const rayoDeMedir = new THREE.Raycaster();
function alturaDePiedra(x, z) {
  rayoDeMedir.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
  const g = rayoDeMedir.intersectObjects(partes.rocas, false)[0];
  return g ? +g.point.y.toFixed(3) : null;
}
window.vista = { rayos, THREE, alturaDePiedra, reloj, partes, camara, lagartos, horasDeSol, fuente: fuente.tipo, fecha: () => fuente.fecha(), listo: true, cuadros: 0, ocupada: () => fuente.ocupada() };
requestAnimationFrame(cuadro);
window.vista.quienTapa = (nombre, fechaPrueba, hora) => {
  const s = solEn(diaDelAno(fechaPrueba), hora * 60);
  return partes.quienTapa(nombre, direccionDelSol(s.altura, s.rumbo));
};
