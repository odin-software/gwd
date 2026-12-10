// Página de prueba de los lagartos (V-0014): los dos en grande, sobre una piedra inclinada y el
// suelo, pasando por lo que pueden hacer. ?modo=camina|se_asolea|despliega|frio|se_resguarda
// fija uno; ?cam=lejos los pone a la distancia de la escena.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearLagarto, crearSuperficie } from './lagarto.js';

const parametros = new URLSearchParams(location.search);
const lienzo = document.getElementById('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;

const escena = new THREE.Scene();
escena.background = new THREE.Color('#9cb6d6');
const camara = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;

// La luz de la mañana, como en la escena.
const sol = new THREE.DirectionalLight('#fff1d8', 3.2);
sol.position.set(2, 2.2, 1.2);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.1, far: 8 });
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.01;
escena.add(sol);
escena.add(new THREE.HemisphereLight('#c8dcf5', '#b08a62', 1.1));

// El suelo, con algo de ondulación, y una piedra con una cara inclinada.
const alto = (x, z) => 0.02 * Math.sin(x * 3.1) * Math.cos(z * 2.3);
const suelo = new THREE.PlaneGeometry(6, 6, 80, 80).rotateX(-Math.PI / 2);
const p = suelo.attributes.position;
for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i)));
suelo.computeVertexNormals();
const mSuelo = new THREE.Mesh(suelo, new THREE.MeshLambertMaterial({ color: '#c9a77c' }));
mSuelo.receiveShadow = true;
escena.add(mSuelo);

// Un peñasco medio enterrado: domo con la base ancha, sin aleros (como los del rincón).
const piedraG = new THREE.IcosahedronGeometry(1, 3);
const pp = piedraG.attributes.position;
for (let i = 0; i < pp.count; i++) {
  const v = new THREE.Vector3().fromBufferAttribute(pp, i);
  const y = Math.max(0, v.y);
  const abre = 1 + 0.45 * (1 - y);
  v.set(v.x * 0.55 * abre, y * 0.34 - 0.02, v.z * 0.45 * abre);
  v.multiplyScalar(1 + 0.04 * Math.sin(v.x * 17 + v.z * 11));
  pp.setXYZ(i, v.x, v.y, v.z);
}
piedraG.computeVertexNormals();
const piedra = new THREE.Mesh(piedraG.toNonIndexed(), new THREE.MeshLambertMaterial({ color: '#7a4630', flatShading: true }));
piedra.position.set(0.35, 0.0, -0.1);
piedra.castShadow = piedra.receiveShadow = true;
escena.add(piedra);
piedra.updateMatrixWorld();
const superficie = crearSuperficie(alto, [piedra]);

const chuck = crearLagarto('chuckwalla', superficie);
const espi = crearLagarto('espinoso', superficie);
escena.add(chuck.objeto, espi.objeto);
chuck.colocar(0.3, -0.02, -Math.PI / 2);
espi.colocar(-0.42, 0.25, -Math.PI / 2);

// Recorridos: el chuckwalla sube y baja la piedra; el espinoso da una vuelta por el suelo.
const rutas = {
  chuck: [[-0.45, -0.25], [0.0, -0.35], [0.3, -0.05], [-0.4, 0.2], [-0.6, -0.1]],
  espi: [[0.1, 0.55], [-0.3, 0.7], [-0.7, 0.4], [-0.55, 0.35]],
};
// Dónde se quedan quietos, y desde dónde llegan (así quedan de lado a la cámara).
const quietos = { chuck: [[0.0, -0.02], [0.3, -0.02]], espi: [[-0.75, 0.25], [-0.42, 0.25]] };
let iRuta = { chuck: 0, espi: 0 };

const MODOS = ['camina', 'se_asolea', 'despliega', 'frio', 'se_resguarda'];
let modo = parametros.get('modo') || 'solo';
let modoActual = modo === 'solo' ? 'camina' : modo;
let cambio = 0;

function aplicar(m) {
  modoActual = m;
  for (const [l, k] of [[chuck, 'chuck'], [espi, 'espi']]) {
    l.estado.hace = m === 'frio' ? 'se_asolea' : m === 'camina' ? 'se_asolea' : m;
    l.estado.calor = m === 'frio' ? 0.05 : m === 'se_resguarda' ? 0.2 : 0.75;
    if (m !== 'camina' && !l.andando) {
      const [[ax, az], [x, z]] = quietos[k];
      if (Math.hypot(l.cabeza.x - x, l.cabeza.z - z) > 0.05) l.ir([{ x: ax, z: az }, { x, z }]);
    }
  }
  document.querySelectorAll('[data-modo]').forEach((b) => b.classList.toggle('activo', b.dataset.modo === modo));
}
aplicar(modoActual);

let sigue = null, vistaDe = 'lado';
function camaraEn(c) {
  vistaDe = c.endsWith('-arriba') ? 'arriba' : c.endsWith('-frente') ? 'frente' : 'lado';
  const quien = c.split('-')[0];
  sigue = quien === 'chuck' ? chuck : quien === 'espi' ? espi : null;
  if (sigue) { camara.fov = 30; }
  else if (c === 'lejos') { camara.position.set(-2.2, 1.15, 4.8); controles.target.set(0, 0.15, 0); camara.fov = 22; }
  else { camara.position.set(-0.3, 0.62, 1.55); controles.target.set(-0.05, 0.1, 0.05); camara.fov = 35; }
  camara.updateProjectionMatrix();
}
camaraEn(parametros.get('cam') || 'cerca');

document.querySelectorAll('[data-modo]').forEach((b) => b.onclick = () => { modo = b.dataset.modo; cambio = 0; aplicar(modo === 'solo' ? 'camina' : modo); });
document.querySelectorAll('[data-cam]').forEach((b) => b.onclick = () => camaraEn(b.dataset.cam));

function ajustar() {
  render.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}
addEventListener('resize', ajustar);
ajustar();

const que = document.getElementById('que');
let antes = performance.now();
let cuadros = 0;
function cuadro(ahora) {
  const dt = Math.min(0.05, (ahora - antes) / 1000);
  antes = ahora;
  if (modo === 'solo') {
    cambio += dt;
    if (cambio > 6) { cambio = 0; aplicar(MODOS[(MODOS.indexOf(modoActual) + 1) % MODOS.length]); }
  }
  if (modoActual === 'camina') {
    for (const [l, k] of [[chuck, 'chuck'], [espi, 'espi']]) {
      if (!l.andando) { const [x, z] = rutas[k][iRuta[k]++ % rutas[k].length]; l.ir([{ x, z }]); }
    }
  }
  chuck.actualizar(dt);
  espi.actualizar(dt);
  if (sigue) {
    // De cerca, siguiendo la cabeza: de lado y un poco desde arriba y adelante.
    const h = sigue.cabeza, r = sigue.rumbo, d = sigue === chuck ? 0.32 : 0.2;
    controles.target.lerp(h, 0.2);
    if (vistaDe === 'arriba') camara.position.set(h.x + Math.sin(r) * d * 0.5, h.y + d * 1.6, h.z + Math.cos(r) * d * 0.5 + 0.001);
    else if (vistaDe === 'frente') camara.position.set(h.x - Math.sin(r) * d * 0.9 + Math.cos(r) * d * 0.5, h.y + d * 0.2, h.z - Math.cos(r) * d * 0.9 - Math.sin(r) * d * 0.5);
    else camara.position.set(h.x - Math.sin(r) * d * 0.6 + Math.cos(r) * d, h.y + d * 0.55, h.z - Math.cos(r) * d * 0.6 - Math.sin(r) * d);
  }
  controles.update();
  render.render(escena, camara);
  que.textContent = `${modoActual}  ·  chuckwalla calor ${chuck.estado.calor}  ·  espinoso calor ${espi.estado.calor}`;
  window.prueba.cuadros = ++cuadros;
  requestAnimationFrame(cuadro);
}
window.prueba = { chuck, espi, aplicar, camaraEn, cuadros: 0 };
requestAnimationFrame(cuadro);
