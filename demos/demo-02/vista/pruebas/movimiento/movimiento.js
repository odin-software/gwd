// Los lagartos quietos: lo que hacen en su sitio (mirar, lagartijas, reacomodarse, la cola).
// Cuatro: chuckwalla y espinoso sobre una piedra, y otro par en el suelo. Todos se asolean.
// ?calor=0.05 (frío: aplanados) | 0.55 (a gusto, por defecto) | 0.9 (calor: alzados)
// ?cam=espi para ver de cerca al espinoso de la piedra.
// window.prueba.medir(segundos) corre la vida sin pintar y devuelve cuánto se aparta cada tramo de
// la columna de su largo y cuánto se aleja la nuca de su sitio.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearLagarto, crearSuperficie } from '../../lagarto.js';

const parametros = new URLSearchParams(location.search);
const calor = Number(parametros.get('calor') ?? 0.55);
const lienzo = document.getElementById('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;

const escena = new THREE.Scene();
escena.background = new THREE.Color('#9cb6d6');
const camara = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
const controles = new OrbitControls(camara, lienzo);

const sol = new THREE.DirectionalLight('#fff1d8', 3.2);
sol.position.set(2, 2.2, 1.2);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.1, far: 8 });
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.01;
escena.add(sol);
escena.add(new THREE.HemisphereLight('#c8dcf5', '#b08a62', 1.1));

const alto = (x, z) => 0.015 * Math.sin(x * 3.1) * Math.cos(z * 2.3);
const suelo = new THREE.PlaneGeometry(4, 4, 80, 80).rotateX(-Math.PI / 2);
const p = suelo.attributes.position;
for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i)));
suelo.computeVertexNormals();
const mSuelo = new THREE.Mesh(suelo, new THREE.MeshLambertMaterial({ color: '#c9a77c' }));
mSuelo.receiveShadow = true;
escena.add(mSuelo);

// Una piedra baja de lomo ancho (domo medio enterrado).
const piedraG = new THREE.IcosahedronGeometry(1, 3);
const pp = piedraG.attributes.position;
for (let i = 0; i < pp.count; i++) {
  const v = new THREE.Vector3().fromBufferAttribute(pp, i);
  const y = Math.max(0, v.y);
  const abre = 1 + 0.45 * (1 - y);
  v.set(v.x * 0.55 * abre, y * 0.26 - 0.02, v.z * 0.4 * abre);
  pp.setXYZ(i, v.x, v.y, v.z);
}
piedraG.computeVertexNormals();
const piedra = new THREE.Mesh(piedraG.toNonIndexed(), new THREE.MeshLambertMaterial({ color: '#7a4630', flatShading: true }));
piedra.position.set(0.15, 0, -0.15);
piedra.castShadow = piedra.receiveShadow = true;
escena.add(piedra);
piedra.updateMatrixWorld();
const superficie = crearSuperficie(alto, [piedra]);

// De lado a la cámara (rumbo -pi/2: la cabeza hacia +x).
const hacia = (sol.position.clone().normalize());
const lagartos = [
  ['chuckwalla', -0.02, -0.22], ['espinoso', 0.32, -0.02],
  ['chuckwalla', 0.0, 0.42], ['espinoso', 0.42, 0.5],
].map(([especie, x, z], i) => {
  const l = crearLagarto(especie, superficie, 1000 + i);
  escena.add(l.objeto);
  l.colocar(x, z, -Math.PI / 2);
  l.estado.calor = calor;
  l.estado.hace = 'se_asolea';
  l.estado.sol = hacia;
  return l;
});

const cam = parametros.get('cam');
if (cam === 'espi') { camara.position.set(0.75, 0.42, 0.5); controles.target.set(0.3, 0.15, -0.02); camara.fov = 20; }
else { camara.position.set(0.0, 0.55, 1.65); controles.target.set(0.0, 0.08, 0.12); }
camara.updateProjectionMatrix();

function ajustar() {
  render.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}
addEventListener('resize', ajustar);
ajustar();

function medida(l) {
  const c = l.columna, tramo = l.especie.largo / (c.length - 1);
  let peor = 0;
  for (let i = 1; i < c.length; i++) peor = Math.max(peor, Math.abs(c[i].distanceTo(c[i - 1]) - tramo));
  return { tramo, peor, lejos: Math.hypot(c[0].x - l.casa.x, c[0].z - l.casa.z) };
}

const que = document.getElementById('que');
let antes = performance.now(), cuadros = 0, reloj = 0;
function cuadro(ahora) {
  const dt = Math.min(0.05, (ahora - antes) / 1000);
  antes = ahora;
  reloj += dt;
  for (const l of lagartos) l.actualizar(dt);
  controles.update();
  render.render(escena, camara);
  que.textContent = `t ${reloj.toFixed(1)} s · calor ${calor}\n` + lagartos.map((l, i) => `${i} ${l.especie.largo > 0.3 ? 'chuckwalla' : 'espinoso  '} ${l.estado.conducta}`).join('\n');
  window.prueba.cuadros = ++cuadros;
  requestAnimationFrame(cuadro);
}
window.prueba = {
  lagartos, cuadros: 0,
  // Corre la vida a 60 cuadros por segundo sin pintar; mide en cada cuadro.
  medir(segundos = 120, dt = 1 / 60) {
    const r = lagartos.map(() => ({ peor: 0, lejos: 0, conductas: {} }));
    for (let n = 0; n < segundos / dt; n++) {
      lagartos.forEach((l, i) => {
        l.actualizar(dt);
        const m = medida(l);
        r[i].tramo = m.tramo;
        r[i].peor = Math.max(r[i].peor, m.peor);
        r[i].lejos = Math.max(r[i].lejos, m.lejos);
        r[i].conductas[l.estado.conducta] = (r[i].conductas[l.estado.conducta] || 0) + dt;
      });
    }
    return r.map((x, i) => ({ quien: i, tramo_mm: +(x.tramo * 1000).toFixed(2), peor_mm: +(x.peor * 1000).toFixed(4), lejos_cm: +(x.lejos * 100).toFixed(2),
      conductas: Object.fromEntries(Object.entries(x.conductas).map(([k, v]) => [k, +v.toFixed(1)])) }));
  },
};
requestAnimationFrame(cuadro);
