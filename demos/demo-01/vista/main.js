// Demo 1 — la vista. La escena en bloques, la luz del sol del contrato y el panel, con los
// datos del Demo 1 vivo que sirve gwd (fuente.js, D-0034).
//
// Parámetros de la dirección, para capturas y pruebas:
//   Solo con `gwd -local` (en público no hay órdenes), se le mandan a la simulación y cambian su reloj:
//   ?fecha=2026-08-15     salta a esa fecha
//   ?hora=15:40   salta a esa hora
//   ?ritmo=60     velocidad; ritmo=0 la pausa
//   ?panel=0      sin el panel
//   ?sombras=0    sin las sombras de las nubes, para comparar
//   ?viento=25    fuerza el viento en las copas (km/h), para comparar
//   ?mojado=0.5   fuerza qué tan mojado está el muro (y ?secando=1 para verlo secándose), para comparar

import * as THREE from 'three';
import { crearFuente } from './fuente.js';
import { crearEscena, direccionDelSol, MIRADA, OJO } from './escena.js';
import { crearCielo, coloresDelMomento, claridad, horizonteHacia } from '/motor/vista/cielo.js';
import { crearLluvia } from './lluvia.js';
import { crearNubes } from '/motor/vista/nubes.js';
import { crearCortina, glslAguaceros, glslCortina, visibilidadConLluvia } from '/motor/vista/cortina.js';
import { crearTaller } from './taller.js';
import { mojarMuro } from './mojado.js';
import { pintarCopas, peinarPalmas } from './copas.js';

const parametros = new URLSearchParams(location.search);

function minutoInicial() {
  const h = parametros.get('hora');
  if (h) {
    const [hh, mm] = h.split(':').map(Number);
    return hh * 60 + (mm || 0);
  }
  // Santo Domingo va siempre cuatro horas detrás de la hora universal.
  const ahora = new Date();
  return ((ahora.getUTCHours() - 4 + 24) % 24) * 60 + ahora.getUTCMinutes() + ahora.getUTCSeconds() / 60;
}

const reloj = {
  minuto: minutoInicial(),
  ritmo: Number(parametros.get('ritmo')) || 1, // ritmo=0 es "en pausa" a ritmo 1
  pausado: parametros.get('ritmo') === '0',
};

const lienzo = document.getElementById('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;

const camara = new THREE.PerspectiveCamera(40, 16 / 9, 1.0, 20000); // cerca en 1 m: más precisión de profundidad para las nubes lejanas
camara.position.set(0, OJO, 0);
camara.rotation.order = 'YXZ';
camara.rotation.y = -THREE.MathUtils.degToRad(MIRADA); // girar desde el norte (-Z) hacia el rumbo
camara.rotation.x = THREE.MathUtils.degToRad(3.5); // un poco hacia arriba: más de la mitad es cielo

const partes = crearEscena();
const nubes = crearNubes();
const cortina = crearCortina();
const cielo = crearCielo(nubes, cortina);
// La lluvia de lejos también pasa delante de las montañas.
partes.montanas.material.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, cortina.uniforms, {
    ruidoNubes: nubes.uniforms.ruidoNubes, corrimiento: nubes.uniforms.corrimiento,
    evolucion: nubes.uniforms.evolucion, baseNubes: nubes.uniforms.baseNubes,
    haciaSolMontana: { value: new THREE.Vector3(0, 1, 0) },
  });
  cortina.haciaSolMontana = shader.uniforms.haciaSolMontana;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vMundoMontana;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoMontana = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
      varying vec3 vMundoMontana;
      uniform highp sampler3D ruidoNubes;
      uniform vec2 corrimiento;
      uniform float evolucion;
      uniform float baseNubes;
      uniform vec3 haciaSolMontana;
      ${glslAguaceros}
      ${glslCortina}`)
    .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      vec4 lluviaLejos = cortinaEn(cameraPosition, normalize(vMundoMontana - cameraPosition), 1.0e9, haciaSolMontana);
      gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - lluviaLejos.a) + lluviaLejos.rgb;`);
};
partes.montanas.material.needsUpdate = true;
// Las nubes echan sombra sobre todo lo que recibe la luz del sol.
partes.escena.traverse((o) => {
  if (o.material?.isMeshLambertMaterial && !o.material.userData.sinSombraDeNubes && parametros.get('sombras') !== '0') nubes.sombrear(o.material);
});
// El muro se moja (va después de las sombras: usa lo que ellas le ponen al shader).
if (parametros.get('sombras') === '0') nubes.sombrear(partes.muro.material);
const muroMojado = mojarMuro(partes.muro, partes.derecha);
if (parametros.get('sombras') === '0') nubes.sombrear(partes.materialCopas);
const palmas = peinarPalmas(partes.materialPencas);
partes.ropa.encadenar();
const copas = parametros.get('copas') !== 'viejas' ? pintarCopas(partes.materialCopas) : { actualizar() {} };
partes.escena.add(cielo.malla);
const lluvia = crearLluvia();
partes.escena.add(lluvia.objeto);

function ajustarTamano() {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  render.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  // El ancho del cuadro se mantiene en unos 65° (como las fotos); el alto se adapta.
  const horizontal = THREE.MathUtils.degToRad(65);
  camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal / 2) / camara.aspect));
  camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustarTamano);
ajustarTamano();

const fuente = await crearFuente(reloj);
if (fuente.local) {
  // Lo que pide la dirección se le manda a la simulación como órdenes.
  const r = parametros.get('ritmo');
  if (r === '0') fuente.pausar(true);
  else if (r) fuente.ritmo(Number(r));
  if (parametros.get('hora') || parametros.get('fecha')) {
    fuente.irA(parametros.get('fecha') || fuente.fecha(), parametros.get('hora') ? minutoInicial() : reloj.minuto);
  }
}
const taller = crearTaller(reloj, fuente, { mostrar: parametros.get('panel') !== '0' });
if (parametros.get('panel') === '0') document.getElementById('taller').hidden = true;
if (parametros.get('panel') === '1') taller.aparecer();

const colorMontana = new THREE.Color('#566884');
const colorMontanaNoche = new THREE.Color('#141a28');

function pintar(d, segundos, dt, segundosSimulados) {
  const haciaSol = direccionDelSol(d.sol_altura, d.sol_rumbo);
  const colores = coloresDelMomento(d);
  const dia01 = claridad(d.sol_altura);

  cielo.actualizar(colores, haciaSol);
  nubes.actualizar(d, colores, haciaSol, dia01, segundosSimulados);

  // Las cortinas: la lluvia de aquí y los aguaceros que se ven y no caen aquí.
  const fuerzaSol = THREE.MathUtils.smoothstep(d.sol_altura, -3, 6);
  const cerca = fuente.lluviaCerca(d.minuto);
  cortina.actualizar(d.lluvia, cerca, colores, fuerzaSol, dia01);
  if (cortina.haciaSolMontana) cortina.haciaSolMontana.value.copy(haciaSol);
  // Un aguacero apaga la luz: casi de noche en el pico. 0 sin lluvia; 0.3 con 2.8 mm/h; casi 1 con 28.
  const oscuro = 1 - Math.exp(-d.lluvia / 8);
  // Lo que se ve de frente se tiñe del horizonte que hay de frente, no del lado del sol.
  const horizonteDeFrente = horizonteHacia(colores, haciaSol, MIRADA);

  // El sol: su luz baja con las nubes y la lluvia, y se apaga bajo el horizonte.
  const sobreHorizonte = THREE.MathUtils.smoothstep(d.sol_altura, -1, 6);
  partes.sol.position.copy(partes.sol.target.position).add(haciaSol.clone().multiplyScalar(500));
  partes.sol.color.copy(colores.luz);
  partes.sol.intensity = 2.6 * sobreHorizonte * (1 - 0.85 * colores.tapado) * (1 - 0.9 * oscuro);

  // La luz del cielo rellena las sombras: azul de día, casi nada de noche.
  partes.luzDelCielo.color.copy(colores.cenit).lerp(new THREE.Color('#ffffff'), 0.35);
  // Desde abajo rebota la luz de la ciudad (techos y paredes claras): sin ella, todo lo que
  // está a la sombra, como el muro de tarde, queda casi negro.
  partes.luzDelCielo.groundColor.set('#b3a58f').multiplyScalar(0.25 + 0.75 * dia01 * (1 - 0.5 * colores.tapado));
  partes.luzDelCielo.intensity = (0.15 + 2.6 * dia01) * (1 - 0.5 * oscuro); // three divide esta luz entre pi: hay que darle más

  // La distancia se tiñe del color del horizonte. Con lluvia, se cierra.
  partes.escena.fog.color.copy(horizonteDeFrente).lerp(cortina.uniforms.colorCortina.value, colores.lluvia);
  // Con lluvia, lo lejano se borra a la distancia que se ve a través de ella: con niebla
  // exponencial al cuadrado, a esa distancia queda un 5 % (densidad = 1.73 / visibilidad).
  const neblina = 0.0009 + colores.tapado * 0.0008;
  partes.escena.fog.density = Math.hypot(neblina, 1.73 / visibilidadConLluvia(d.lluvia));

  // Las montañas: color de atmósfera, se borran con la bruma y con la lluvia.
  const montana = colorMontanaNoche.clone().lerp(colorMontana, dia01);
  const borrado = 0.25 + colores.tapado * 0.4; // la lluvia las borra con la cortina
  partes.montanas.material.color.copy(montana).lerp(horizonteDeFrente, Math.min(1, borrado));

  // Las ventanas encendidas se notan cuando oscurece.
  const noche = 1 - THREE.MathUtils.smoothstep(d.sol_altura, -6, 2);
  partes.ventanasEncendidas.color.copy(partes.colorVidrio).lerp(partes.colorLuzVentana, noche);

  if (parametros.has('mojado')) {
    const m = Number(parametros.get('mojado'));
    muroMojado.actualizar(m, parametros.get('secando') === '1' ? m + 0.1 : m - 0.1, colores, 1);
  } else {
    muroMojado.actualizar(d.mojado ?? 0, fuente.datos(reloj.minuto - 10).mojado ?? 0, colores, dt);
  }
  partes.moverArboles(dt, d);
  const dViento = parametros.has('viento') ? { ...d, viento_fuerza: Number(parametros.get('viento')) } : d;
  copas.actualizar(dViento, dt);
  palmas.actualizar(dViento, dt);
  partes.ropa.actualizar(dViento, dt);
  lluvia.actualizar(dt, d, camara);
  render.render(partes.escena, camara);
  pintado = { ...d, cerca, reloj: { ritmo: reloj.ritmo, pausado: reloj.pausado } };
}

let antes = performance.now();
function cuadro(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  const segundosSimulados = reloj.pausado ? 0 : dt * reloj.ritmo;
  reloj.minuto += segundosSimulados / 60;
  if (reloj.minuto >= 1440) { reloj.minuto -= 1440; fuente.avanzarDia(); }
  const d = fuente.datos(reloj.minuto);
  pintar(d, ahora / 1000, dt, segundosSimulados);
  taller.actualizar(d);
  window.vista.cuadros++;
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
// La visita lee una copia del último cuadro terminado.
let pintado;
function datosPintados() {
  if (!pintado) return null;
  const { minuto, fecha } = pintado;
  const dos = valor => String(Math.floor(valor)).padStart(2, '0');
  const momento = fecha + 'T' + dos(minuto / 60) + ':' + dos(minuto % 60);
  const { cerca, ...datos } = pintado;
  const lluvia_cerca = cerca.map(({x, z, fuerza}) => ({ distancia: Math.hypot(x, z), fuerza }));
  return structuredClone({ ...datos, momento, lluvia_cerca });
}
function posiciones() { return {}; }
const lectura = Object.freeze({ datos: datosPintados, posiciones });

window.vista = { lectura, reloj, partes, camara, fuente: fuente.tipo, fecha: () => fuente.fecha(), ocupada: () => fuente.ocupada(), listo: true, cuadros: 0 };
