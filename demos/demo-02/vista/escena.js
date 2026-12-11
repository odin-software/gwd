// El rincón del Demo 2: unas rocas en los Tucson Mountains, mirando a las Catalinas (V-0012).
// Medidas en metros. El norte es -Z y el este es +X, como en el Demo 1. El suelo del rincón
// está en y = 0. Las cuatro cosas del contrato salen de demos/demo-02/contrato/lugar.json:
// cada una se dibuja con su cara plana justo donde el archivo dice, mirando a donde dice.
// Primera pasada: para probar el encuadre y la luz, sin lagartos.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { direccionDeRumbo, direccionDelSol } from '/motor/vista/rumbos.js';
import { crearSaguaro, crearSaguarosLejanos, crearPaloVerde as crearPaloVerdeDeFlora, crearGobernadora, crearMatorralLejano } from './flora.js';

export { direccionDeRumbo, direccionDelSol };

export const MIRADA = 25;              // rumbo del centro del cuadro (V-0012)
// La cámara (V-0015): a unos 4.5 m del centro del rincón junto, hacia el sur-suroeste, a 1.3 m
// del suelo y mirando 8° hacia abajo. Baja a propósito: más arriba, el techo de la sombra
// esconde lo que hay debajo (si la cámara ve adentro del abrigo, el sol también entra).
export const CAMARA = new THREE.Vector3(-1.55, 1.3, 4.1);
export const CABECEO = -8;

// Colores de Dixon (V-0013): piedra volcánica con barniz del desierto, grava ocre, verdes grises.
// Pardo grisáceo, como el basalto con barniz de Signal Hill (referencias de las piedras, a1-a4).
const COLORES_PIEDRA = ['#66503f', '#5e4b40', '#6f5848', '#584840', '#6c5443'];
const COLOR_GRAVA = '#b89a72';
const COLOR_LADERA = '#a88a66';
const COLOR_RAMA_VERDE = '#7f9a5c';
const COLORES_ARBUSTO = ['#7d8a58', '#8c8f5e', '#6f7d52', '#9a9562'];
const COLOR_OCOTILLO = '#5a5040';

// La normal de una cara que mira a un rumbo con cierta inclinación (como en el contrato).
function normalDeCara(mira, inclinacion) {
  const i = THREE.MathUtils.degToRad(inclinacion);
  return direccionDeRumbo(mira).multiplyScalar(Math.sin(i)).setY(Math.cos(i)).normalize();
}

// Del contrato (este, norte, arriba) a la escena.
const aEscena = ([e, n, z]) => new THREE.Vector3(e, z, -n);

function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- El terreno. Se baja hacia el norte y el noreste, al valle; a la izquierda sube un
// estribo de la sierra con saguaros. Sin ciudad: el valle es desierto (inspiración, no copia).
function alturaDelTerreno(x, z) {
  const norte = -z;
  const lejos = Math.hypot(x, z);
  // El rincón, casi plano, con un poco de vaivén.
  let h = 0.06 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
  // Después de unos 12 m, la ladera baja hacia el valle.
  const baja = THREE.MathUtils.smoothstep(lejos, 10, 60);
  h -= baja * (0.09 * Math.max(0, norte) + 0.05 * Math.max(0, x));
  // El valle: plano a unos 180 m por debajo.
  h = Math.max(h, -180 + 6 * Math.sin(x * 0.002) * Math.cos(z * 0.0017));
  // El estribo de la izquierda: una loma que sube al oeste y al noroeste.
  const ladoOeste = THREE.MathUtils.smoothstep(-x, 15, 120);
  const estribo = 34 * ladoOeste * Math.exp(-Math.pow((norte - 260) / 380, 2))
    * (0.85 + 0.15 * Math.sin(norte * 0.013) + 0.08 * Math.sin(x * 0.03));
  h = Math.max(h, estribo - 8);
  // Arrugas para que no sea un plano liso.
  h += baja * (2.2 * Math.sin(x * 0.045 + z * 0.02) + 1.3 * Math.cos(z * 0.06 - x * 0.03));
  return h;
}

function crearTerreno(lado, pasos, color) {
  const g = new THREE.PlaneGeometry(lado, lado, pasos, pasos).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, alturaDelTerreno(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color }));
}

// --- Las sierras lejanas, como silueta: [rumbo, grados sobre el horizonte]. Las Catalinas
// quedan al noreste a unos 40 km y suben unos 1900 m sobre este sitio: unos 3°. Las
// Tortolitas, al norte, son más bajas. Perfil a ojo (sin verificar contra el relieve).
const SIERRAS = [
  [-60, 0.3], [-30, 0.5], [-10, 0.9], [0, 1.2], [8, 1.0], [16, 0.7], [24, 0.6], [30, 1.1],
  [36, 1.9], [42, 2.6], [47, 3.0], [52, 2.8], [58, 2.3], [63, 2.6], [70, 2.0], [78, 1.4],
  [86, 1.7], [95, 1.2], [110, 0.7],
];

function crearSierras() {
  const R = 7000;
  const posiciones = [];
  const indices = [];
  const pasos = 340;
  const desde = -60, hasta = 110;
  const elevacion = (rumbo) => {
    for (let i = 0; i < SIERRAS.length - 1; i++) {
      const [r0, e0] = SIERRAS[i];
      const [r1, e1] = SIERRAS[i + 1];
      if (rumbo >= r0 && rumbo <= r1) {
        const t = (rumbo - r0) / (r1 - r0);
        // Un poco de dientes, como crestas de roca.
        return e0 + (e1 - e0) * t + 0.12 * Math.sin(rumbo * 1.7) * Math.sin(rumbo * 0.43);
      }
    }
    return 0;
  };
  for (let i = 0; i <= pasos; i++) {
    const rumbo = desde + ((hasta - desde) * i) / pasos;
    const e = THREE.MathUtils.degToRad(elevacion(rumbo));
    const dir = direccionDeRumbo(rumbo).multiplyScalar(R);
    posiciones.push(dir.x, -400, dir.z, dir.x, Math.tan(e) * R + CAMARA.y, dir.z);
    if (i < pasos) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setIndex(indices);
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#7d7f9e', fog: false, side: THREE.DoubleSide }));
  malla.renderOrder = 0;
  return malla;
}

// --- Una piedra: un bloque partido y gastado, como los de Signal Hill (referencias de las
// piedras, a1-a4). Tres pasos:
// 1. La forma: puntos sobre un elipsoide cortados con planos de fractura; la envolvente convexa
//    da las caras grandes y las aristas. Si trae cara (donde se echa un lagarto), es un corte más.
// 2. El desgaste: cada triángulo se parte en muchos y se mueven con ruido. Las aristas se
//    redondean un poco y la superficie queda picada, no lisa. Sobre la cara del lagarto, menos.
// 3. El color y la textura: barniz oscuro arriba, roca fresca rosada en las fracturas, una banda
//    más oscura al pie (donde la piedra toca la tierra) y manchas; encima, una textura de grano y
//    picaduras con relieve.
const ruido3 = (() => {
  const h = (x, y, z) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const suave = (t) => t * t * (3 - 2 * t);
  const valor = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = suave(x - xi), yf = suave(y - yi), zf = suave(z - zi);
    let r = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      r += h(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf);
    }
    return r;
  };
  return (x, y, z, octavas = 4) => {
    let r = 0, amp = 0.5, f = 1;
    for (let o = 0; o < octavas; o++) { r += amp * (valor(x * f, y * f, z * f) * 2 - 1); amp *= 0.5; f *= 2.03; }
    return r; // más o menos entre -1 y 1
  };
})();

function partir(posiciones, veces) {
  let p = posiciones;
  for (let v = 0; v < veces; v++) {
    const q = [];
    for (let t = 0; t < p.length; t += 9) {
      const a = p.slice(t, t + 3), b = p.slice(t + 3, t + 6), c = p.slice(t + 6, t + 9);
      const m = (u, w) => [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2, (u[2] + w[2]) / 2];
      const ab = m(a, b), bc = m(b, c), ca = m(c, a);
      q.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca);
    }
    p = q;
  }
  return p;
}

function geometriaDePiedra(azar, { radio = [1, 0.7, 1], cortes = 9, cara = null, color = '#7a4f3e', suelo = -0.3, colgada = false } = {}) {
  const r = new THREE.Vector3(...radio);
  const tam = Math.max(...radio);
  const semilla = azar() * 100;
  // 1. La forma.
  const puntos = [];
  for (let i = 0; i < 40; i++) {
    const u = azar() * 2 - 1, a = azar() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const f = 0.92 + azar() * 0.16;
    puntos.push(new THREE.Vector3(s * Math.cos(a) * f, u * f, s * Math.sin(a) * f).multiply(r));
  }
  // Asentada: la mitad de abajo más ancha, como una piedra que lleva siglos en su sitio, y
  // cortada plana justo debajo del suelo. Así no entra luz por debajo del pie.
  for (const p of puntos) if (p.y < 0) {
    const k = 1 + 0.15 * Math.min(1, -p.y / r.y);
    p.x *= k; p.z *= k;
  }
  // Que llegue al suelo: si la piedra está puesta alta (una cara del contrato a 60 cm), se
  // estira hacia abajo hasta enterrarse. Antes quedaban colgando (Kendry: "están en el aire").
  const fondo = Math.min(...puntos.map((p) => p.y));
  if (!colgada && fondo > suelo - 0.08) for (const p of puntos) if (p.y < 0) p.y *= (suelo - 0.08) / fondo;
  const planos = [{ n: new THREE.Vector3(0, -1, 0), d: -(suelo - 0.03), fresca: false, pie: true }];
  for (let k = 0; k < cortes; k++) {
    // Las fracturas no cortan por debajo: un corte que mira abajo le levanta el pie y la deja en el aire.
    const n = new THREE.Vector3(azar() - 0.5, Math.max(-0.08, (azar() - 0.5) * 0.8), azar() - 0.5).normalize();
    const borde = Math.sqrt((n.x * r.x) ** 2 + (n.y * r.y) ** 2 + (n.z * r.z) ** 2);
    planos.push({ n, d: borde * (0.58 + azar() * 0.3), fresca: azar() < 0.4 });
  }
  if (cara) planos.push({ n: cara.normal.clone(), d: cara.punto.dot(cara.normal), fresca: false, cara: true });
  for (const p of puntos) for (const { n, d } of planos) {
    const fuera = p.dot(n) - d;
    if (fuera > 0) p.addScaledVector(n, -fuera);
  }
  const envolvente = new ConvexGeometry(puntos);
  // De qué plano viene cada triángulo de la envolvente (para el color).
  const pe = envolvente.attributes.position.array, ne = envolvente.attributes.normal.array;
  const deTri = [];
  for (let t = 0; t < pe.length; t += 9) {
    const n = new THREE.Vector3(ne[t], ne[t + 1], ne[t + 2]);
    deTri.push(planos.find((q) => q.n.dot(n) > 0.995) ?? null);
  }
  // 2. El desgaste: partir y mover. Lo que se mueve depende solo de la posición, así los
  // triángulos vecinos siguen pegados.
  // Pocas partidas: el detalle fino lo pone la textura. Con 4 eran 217 mil triángulos y bajaban los fps.
  const veces = tam > 0.45 ? 2 : 1;
  const pos = [];
  const origen = [];
  for (let t = 0; t < pe.length; t += 9) {
    const sub = partir(Array.from(pe.slice(t, t + 9)), veces);
    pos.push(...sub);
    for (let k = 0; k < sub.length / 9; k++) origen.push(deTri[t / 9]);
  }
  const v = new THREE.Vector3(), haciaFuera = new THREE.Vector3(), elip = new THREE.Vector3();
  const caraN = cara?.normal, caraD = cara ? cara.punto.dot(cara.normal) : 0;
  for (let i = 0; i < pos.length; i += 3) {
    v.set(pos[i], pos[i + 1], pos[i + 2]);
    haciaFuera.copy(v).divide(r).normalize();
    // Redondear las aristas: un poco hacia el elipsoide que las contiene.
    elip.copy(haciaFuera).multiply(r);
    const enCara = caraN ? Math.max(0, 1 - Math.abs(v.dot(caraN) - caraD) / (0.08 * tam)) : 0;
    const redondeo = 0.05 * (1 - enCara);
    if (elip.lengthSq() < v.lengthSq()) v.lerp(elip, redondeo);
    // Picado: ruido fino y mediano hacia afuera.
    const x = v.x / tam * 3 + semilla, y = v.y / tam * 3, z = v.z / tam * 3;
    const n = ruido3(x, y, z, 5) * 0.045 * tam * (1 - 0.7 * enCara);
    v.addScaledVector(haciaFuera, n);
    pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // 3. El color por vértice y las coordenadas de la textura (proyección por cara).
  const base = new THREE.Color(color);
  const barniz = base.clone().lerp(new THREE.Color('#2e2622'), 0.55);
  const fresco = base.clone().lerp(new THREE.Color('#a8968c'), 0.7);
  const colores = new Float32Array(pos.length);
  const uv = new Float32Array((pos.length / 3) * 2);
  const c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  const escala = 1.6; // la textura se repite cada ~60 cm
  for (let t = 0; t < pos.length; t += 9) {
    a.fromArray(pos, t); b.fromArray(pos, t + 3); d.fromArray(pos, t + 6);
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    const plano = origen[t / 9];
    for (let k = 0; k < 3; k++) {
      const p = k === 0 ? a : k === 1 ? b : d;
      // Barniz: más oscuro en lo que mira arriba; fractura fresca, rosada; manchas grandes.
      c.copy(plano?.fresca ? fresco : base);
      if (!plano?.fresca) c.lerp(barniz, THREE.MathUtils.clamp(n.y * 0.8 + 0.3, 0, 1));
      const mancha = ruido3(p.x * 2.2 + semilla, p.y * 2.2, p.z * 2.2, 3);
      c.multiplyScalar(0.9 + 0.3 * mancha);
      // El pie: los últimos ~8 cm sobre la tierra, más oscuros (ahí no llega la luz del cielo).
      const alto = p.y - suelo;
      if (alto < 0.08) c.multiplyScalar(0.6 + 0.4 * Math.max(0, alto) / 0.08);
      c.toArray(colores, t + k * 3);
      // Proyección según hacia dónde mira el triángulo.
      const [s, w] = ay > ax && ay > az ? [p.x, p.z] : ax > az ? [p.z, p.y] : [p.x, p.y];
      uv[(t / 3 + k) * 2] = s * escala + semilla;
      uv[(t / 3 + k) * 2 + 1] = w * escala;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// La textura de la roca: grano, picaduras y vetas, en gris alrededor de 1 (multiplica el color
// de cada vértice). La misma imagen da el relieve. Se repite sin costura.
const texturaDeRoca = (() => {
  const N = 512;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = N;
  const ctx = lienzo.getContext('2d');
  const img = ctx.createImageData(N, N);
  // Ruido que se repite: en una rejilla que da la vuelta.
  const rejilla = (celdas, semilla) => {
    const val = new Float32Array(celdas * celdas);
    let x = semilla;
    for (let i = 0; i < val.length; i++) { x = (x * 16807) % 2147483647; val[i] = x / 2147483647; }
    return (u, v) => {
      const fx = u * celdas, fy = v * celdas;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (i, j) => val[((j % celdas + celdas) % celdas) * celdas + ((i % celdas + celdas) % celdas)];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      return a + (b - a) * sy;
    };
  };
  const capas = [[8, 0.35, 11], [32, 0.25, 23], [128, 0.25, 37], [256, 0.15, 51]].map(([c, w, s]) => [rejilla(c, s), w]);
  const vetas = rejilla(6, 71);
  let semilla = 99;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    let g = 0;
    for (const [f, w] of capas) g += f(u, v) * w;
    // Vetas finas: líneas claras donde el ruido cruza un valor.
    const veta = Math.abs(vetas(u, v) - 0.5) < 0.006 ? 0.18 : 0;
    let k = 0.8 + (g - 0.5) * 0.8 + veta;
    // Granos sueltos: oscuros (picaduras) y claros (cristales).
    const z = azar();
    if (z < 0.03) k -= 0.3; else if (z > 0.975) k += 0.3;
    const i = (y * N + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, k * 255));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(lienzo);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const relieve = new THREE.CanvasTexture(lienzo);
  relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping;
  return { t, relieve };
})();

function materialDePiedra(color) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true });
}

// Uno por piedra: las nubes le agregan su sombra a cada material.
const materialDeBloque = () => new THREE.MeshLambertMaterial({
  vertexColors: true, map: texturaDeRoca.t, bumpMap: texturaDeRoca.relieve, bumpScale: 1.2,
});

// Pone una piedra en la escena para que su cara quede en `punto` mirando a `normal`.
// centro: dónde va el centro de la piedra; radio: su tamaño.
// La forma de cada piedra sale de su propio azar: de su nombre, si lo trae (las del rincón), o
// de su posición. Así, agregar o quitar una piedra no les cambia la forma a las demás.
function azarDePiedra(nombre, centro) {
  const texto = typeof nombre === 'string' ? nombre : centro.toArray().map((v) => Math.round(v * 100)).join(',');
  let h = 2166136261;
  for (const ch of texto) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return azarConSemilla(h);
}

function piedraConCara(nombre, centro, radio, punto, normal, color) {
  const azar = azarDePiedra(nombre, centro);
  const g = geometriaDePiedra(azar, { radio, color, suelo: -centro.y, cara: { punto: punto.clone().sub(centro), normal } });
  const m = new THREE.Mesh(g, materialDeBloque());
  m.position.copy(centro);
  m.castShadow = m.receiveShadow = true;
  m.userData.asentar = true;
  return m;
}

// colgada: va encima de otras (la laja de la grieta) y no se estira hasta el suelo.
function piedraSuelta(nombre, centro, radio, color, { colgada = false } = {}) {
  const azar = azarDePiedra(nombre, centro);
  const m = new THREE.Mesh(geometriaDePiedra(azar, { radio, color, suelo: -centro.y, colgada }), materialDeBloque());
  m.position.copy(centro);
  m.rotation.y = azar() * Math.PI * 2;
  m.castShadow = m.receiveShadow = true;
  m.userData.asentar = true;
  return m;
}

// Asienta una piedra en el suelo de verdad, que no es plano (ondula unos 6 cm): lo que queda a
// menos de 8 cm del suelo baja hasta 5 cm por debajo, siguiendo su forma. Sin esto, donde el
// suelo baja, se veía una rendija de luz bajo el pie.
function asentar(m, altura) {
  m.updateMatrixWorld(true);
  const pos = m.geometry.attributes.position;
  const inv = m.matrixWorld.clone().invert();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
    const g = altura(v.x, v.z);
    if (v.y > g + 0.08) continue;
    const t = THREE.MathUtils.clamp((v.y - g) / 0.08, 0, 1);
    v.y = THREE.MathUtils.lerp(g - 0.05, v.y, t * t);
    v.applyMatrix4(inv);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  m.geometry.computeVertexNormals();
  m.geometry.computeBoundingSphere();
  m.geometry.computeBoundingBox();
}

// --- Las plantas
// Un bulto de mata para lo muy lejano (más de 140 m): tres bolas de 20 triángulos.
function geometriaDeArbusto(azar, radio) {
  const bolas = [];
  const n = 3;
  for (let i = 0; i < n; i++) {
    const r = radio * (0.45 + azar() * 0.3);
    const a = azar() * Math.PI * 2;
    const d = radio * 0.55 * azar();
    bolas.push(new THREE.IcosahedronGeometry(r, 0).scale(1, 0.75, 1)
      .translate(Math.cos(a) * d, r * 0.6 + azar() * radio * 0.3, Math.sin(a) * d));
  }
  return mergeGeometries(bolas);
}

const esFlora = (o) => { for (; o; o = o.parent) if (o.userData.flora) return true; return false; };

function crearOcotillo(azar, base, alto) {
  const varas = [];
  for (let i = 0; i < 11; i++) {
    const largo = alto * (0.7 + azar() * 0.3);
    varas.push(new THREE.CylinderGeometry(0.012, 0.03, largo, 4).translate(0, largo / 2, 0)
      .rotateZ(0.12 + azar() * 0.3).rotateY(azar() * Math.PI * 2));
  }
  const m = new THREE.Mesh(mergeGeometries(varas.map((g) => g.toNonIndexed())), new THREE.MeshLambertMaterial({ color: COLOR_OCOTILLO }));
  m.position.copy(base);
  m.castShadow = true;
  return m;
}

export async function crearEscena(urlLugar) {
  const lugar = await (await fetch(urlLugar)).json();
  const cosas = Object.fromEntries(lugar.cosas.map((c) => [c.nombre, {
    ...c, punto: aEscena(c.posicion), normal: normalDeCara(c.mira, c.inclinacion),
  }]));

  const escena = new THREE.Scene();
  const azar = azarConSemilla(1912);
  const color = () => COLORES_PIEDRA[Math.floor(azar() * COLORES_PIEDRA.length)];

  // --- El suelo: el rincón con detalle; lo lejano, más grueso.
  const cerca = crearTerreno(80, 160, COLOR_GRAVA);
  cerca.receiveShadow = true;
  escena.add(cerca);
  const lejos = crearTerreno(9000, 300, COLOR_LADERA);
  lejos.position.y = -0.05; // debajo del de cerca donde se enciman
  escena.add(lejos);
  const sierras = crearSierras();
  escena.add(sierras);

  // Las piedras que pisan los lagartos (la laja de la grieta y la saliente de la sombra no:
  // son techos, y los lagartos van debajo).
  const rocas = [];
  const pisable = (m) => { rocas.push(m); return m; };

  // --- Las cuatro cosas del contrato.
  const buena = cosas['piedra-buena'];
  escena.add(pisable(piedraConCara('buena', buena.punto.clone().add(new THREE.Vector3(0.05, -0.5, 0.05)), [0.8, 0.62, 0.72], buena.punto, buena.normal, COLORES_PIEDRA[0])));

  // La grieta: dos bloques de pie, con una laja que descansa encima de los dos (el chuckwalla
  // bajo la laja de las referencias de las piedras, a5). La ranura va en la dirección en que
  // mira la grieta: la boca da a la cámara. Es más alta que en la realidad (unos 35 cm) para que
  // se vea desde la cámara (Kendry). Se arma en su propio marco: x de costado, z hacia la boca.
  const grieta = cosas.grieta;
  const marcoGrieta = new THREE.Group();
  marcoGrieta.position.copy(grieta.punto).setY(0);
  marcoGrieta.rotation.y = -THREE.MathUtils.degToRad(grieta.mira - 180);
  const bloque = (nombre, x, radio) => {
    const b = piedraSuelta(nombre, new THREE.Vector3(x, radio[1] * 0.75, 0), radio, COLORES_PIEDRA[1]);
    b.rotation.y = 0;
    return b;
  };
  marcoGrieta.add(pisable(bloque('grieta-oeste', -0.37, [0.2, 0.42, 0.5]).translateZ(0.14))); // adelantado: tapa el sol de la tarde, que entra de lado
  marcoGrieta.add(pisable(bloque('grieta-este', 0.37, [0.22, 0.46, 0.52])));
  const laja = piedraSuelta('laja-de-la-grieta', new THREE.Vector3(-0.06, 0.69, 0.14), [0.64, 0.09, 0.56], COLORES_PIEDRA[3], { colgada: true });
  laja.rotation.set(0, 0, 0.2); // el bloque este es más alto: la laja se apoya en los dos
  laja.userData.asentar = false; // va arriba, sobre los bloques
  marcoGrieta.add(laja);
  // Atrás, un bloque que cierra la ranura: desde la cámara se ve un hueco oscuro, no arena.
  marcoGrieta.add(pisable(bloque('grieta-fondo', 0, [0.32, 0.36, 0.2]).translateZ(-0.45)));
  escena.add(marcoGrieta);
  marcoGrieta.updateMatrixWorld(true);

  // La piedra peor: una laja baja que mira al oeste-suroeste.
  const peor = cosas['piedra-peor'];
  escena.add(pisable(piedraConCara('peor', peor.punto.clone().add(new THREE.Vector3(0, -0.32, 0)), [0.75, 0.42, 0.6], peor.punto, peor.normal, COLORES_PIEDRA[2])));

  // El peñasco alto, al este de la peor: le tapa la mañana. Es decorado: no está en el
  // contrato. A 0.9 m, angosto y alto: le tapa el sol de 45° a 120° hasta unos 40°, como pide
  // la tapa de la peor, sin echarse encima de la piedra buena.
  const alto = peor.punto.clone().add(new THREE.Vector3(0.89, 0, -0.13));
  escena.add(pisable(piedraSuelta('penasco', alto.clone().setY(0.5), [0.55, 0.8, 0.55], COLORES_PIEDRA[4])));
  // La sombra: un abrigo de roca. Un techo de laja volado hacia el sur, apoyado en una piedra
  // al oeste, que tapa la tarde, y otra detrás, al norte. Abierto al este, por donde entra el sol
  // de la mañana, y abierto abajo por el sur y el suroeste: el sol nunca está ahí a menos de 25°
  // de abril a septiembre, así que por esa ventana la cámara ve lo que hay debajo sin que entre
  // el sol. La cámara tiene que quedar baja (menos de 25° sobre el abrigo): si viera adentro
  // desde más arriba, por ahí también entraría el sol. La pared oeste es corta de norte a sur,
  // para no tapar esa ventana.
  const sombra = cosas.sombra;
  // Sin techo: la laja de arriba se veía flotando y Kendry pidió quitarla (2026-12-11). La sombra
  // la dan el peñasco oeste (la tarde) y el apoyo, al norte.
  escena.add(pisable(piedraSuelta('oeste-de-la-sombra', sombra.punto.clone().add(new THREE.Vector3(-0.8, 0.2, -0.05)), [0.5, 0.55, 0.6], COLORES_PIEDRA[2])));
  escena.add(pisable(piedraSuelta('apoyo-de-la-sombra', sombra.punto.clone().add(new THREE.Vector3(-0.15, 0.12, -0.6)), [0.45, 0.42, 0.32], COLORES_PIEDRA[4])));

  // --- Piedras sueltas alrededor, para que sea un rincón y no un escenario.
  const sueltas = [
    [-3.2, -2.6, 0.55], [-2.6, -3.4, 0.35], [4.4, 1.6, 0.5], [4.6, -1.8, 0.8], [2.6, -2.6, 0.4],
    [-4.4, -0.3, 0.7], [0.3, -3.6, 0.25], [1.4, 3.0, 0.35], [-1.0, 2.0, 0.25], [5.5, -4.0, 0.9],
    [-6.0, -3.5, 1.0], [-1.6, 0.4, 0.18], [0.7, 0.9, 0.15], [3.2, 2.6, 0.22],
  ];
  for (const [e, n, r] of sueltas) {
    const suelta = piedraSuelta(null, new THREE.Vector3(e, r * 0.25, -n), [r * 1.2, r * 0.8, r], color());
    escena.add(Math.hypot(e, n) < 5 ? pisable(suelta) : suelta);
  }
  // Piedritas: la grava gruesa del suelo.
  // Primero se asientan las piedras; después, la grava, que no cae debajo de ninguna.
  const asentables = [];
  escena.traverse((o) => { if (o.isMesh && o.userData.asentar) asentables.push(o); });
  for (const o of asentables) asentar(o, alturaDelTerreno);
  const rayoGrava = new THREE.Raycaster();
  const bajo = new THREE.Vector3(0, -1, 0);
  const debajoDePiedra = (x, z, s) => [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]].some(([dx, dz]) => {
    rayoGrava.set(new THREE.Vector3(x + dx, 10, z + dz), bajo);
    return rayoGrava.intersectObjects(asentables, false).length > 0;
  });
  const piedritas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), materialDePiedra('#8a6a52'), 400);
  const m = new THREE.Matrix4();
  let nPiedritas = 0;
  for (let i = 0; i < 400; i++) {
    const x = (azar() - 0.5) * 22, z = -(azar() - 0.3) * 22;
    const s = 0.03 + azar() * azar() * 0.12;
    if (debajoDePiedra(x, z, s * 1.4)) { azar(); azar(); azar(); continue; }
    // Medio enterradas, no posadas encima como dados.
    m.compose(new THREE.Vector3(x, alturaDelTerreno(x, z) - s * 0.15, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(azar() * 3, azar() * 3, azar() * 3)),
      new THREE.Vector3(s * 1.3, s * 0.7, s));
    piedritas.setMatrixAt(nPiedritas++, m);
  }
  piedritas.count = nPiedritas;
  piedritas.castShadow = piedritas.receiveShadow = true;
  escena.add(piedritas);

  // --- Las plantas, hechas en código (flora.js), y ralas como en una ladera de roca de verdad:
  // ahí el saguaro cubre menos del 1 % del suelo, uno cada 6 a 8 m donde más hay
  // (vault/visual/demo-02/referencias-flora.md).
  // En su grupo: el sol que cuenta el archivo (lugar.py) solo lo tapan las piedras.
  const flora = new THREE.Group();
  flora.userData.flora = true;
  escena.add(flora);
  const sobre = (x, z) => new THREE.Vector3(x, alturaDelTerreno(x, z), z);
  const desdeCamara = (rumbo, d) => direccionDeRumbo(rumbo).multiplyScalar(d).add(new THREE.Vector3(CAMARA.x, 0, CAMARA.z));
  // Un saguaro grande a 12 m, dentro del cuadro, con espinas de verdad (Kendry: "que tengan
  // espinas, o que al menos se noten bien, para que no se vean tan plano").
  const heroe = crearSaguaro(azarConSemilla(7), { alto: 7.5, detalle: 'cerca', espinas: {} });
  heroe.position.copy(sobre(-0.5, -7.9));
  heroe.rotation.y = 0.6;
  flora.add(heroe);
  for (const [r, d, alto, sem] of [[14, 24, 5.2, 21], [42, 34, 8.8, 22], [-6, 30, 6.2, 23]]) {
    const s = crearSaguaro(azarConSemilla(sem), { alto, detalle: 'medio', espinas: { paso: 0.08, porAreola: 4, largo: 0.08, ancho: 0.008 } });
    const p = desdeCamara(MIRADA + r - 25, d);
    s.position.copy(sobre(p.x, p.z));
    flora.add(s);
  }
  // El palo verde, con un saguaro joven a su sombra (su planta nodriza).
  const palo = crearPaloVerdeDeFlora(azarConSemilla(11), { alto: 3.6 });
  palo.position.copy(sobre(5.2, -5.5));
  flora.add(palo);
  const joven = crearSaguaro(azarConSemilla(12), { alto: 1.3, detalle: 'cerca', espinas: { paso: 0.035, largo: 0.04 } });
  joven.position.copy(sobre(5.75, -5.0));
  flora.add(joven);
  flora.add(crearOcotillo(azar, new THREE.Vector3(-4.8, alturaDelTerreno(-4.8, -4.2), -4.2), 3.2));
  const matas = [[-2.8, -1.2, 0.9], [2.9, -3.6, 1.0], [6.5, -1.0, 1.2], [-5.5, 1.5, 1.0], [1.2, 3.2, 0.8], [-0.8, -5.5, 1.2], [4.2, 4.5, 1.1], [-7.5, -6.5, 1.4], [8.5, -7.0, 1.5]];
  matas.forEach(([e, n, alto], i) => {
    const m = crearGobernadora(azarConSemilla(100 + i), { alto });
    m.position.copy(sobre(e, -n));
    m.rotation.y = i * 1.7;
    flora.add(m);
  });

  // Lo lejano: saguaros y matorral repartidos en el abanico de la mirada. Hasta 140 m, matas de
  // ramitas; más allá, bultos baratos (ahí son un par de pixeles).
  const azarLejos = azarConSemilla(1912);
  const sagLejos = [], sagLejanos = [], matorralCerca = [];
  const geoArbusto = geometriaDeArbusto(azarConSemilla(5), 1);
  const matorral = new THREE.InstancedMesh(geoArbusto, new THREE.MeshLambertMaterial({ color: COLORES_ARBUSTO[0] }), 2500);
  let nMatorral = 0;
  const colorArbusto = new THREE.Color();
  for (let i = 0; i < 9000; i++) {
    const r = MIRADA + (azarLejos() - 0.5) * 120;
    const d = Math.sqrt(30 * 30 + azarLejos() * (1600 * 1600 - 30 * 30));
    const p = desdeCamara(r, d);
    const lugar = { x: p.x, y: alturaDelTerreno(p.x, p.z), z: p.z, giro: azarLejos() * 6.3 };
    const tipo = azarLejos();
    if (tipo < 0.09 && (d < 300 || azarLejos() < 0.25)) {
      lugar.escala = 0.55 + azarLejos() * 0.65;
      (d < 160 ? sagLejos : sagLejanos).push(lugar);
    } else if (d < 140) {
      if (matorralCerca.length < 400) { lugar.escala = 0.7 + azarLejos() * 0.8; matorralCerca.push(lugar); }
    } else if (nMatorral < 2500) {
      const s = 0.4 + azarLejos() * 0.9;
      m.compose(new THREE.Vector3(lugar.x, lugar.y - 0.1, lugar.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), lugar.giro), new THREE.Vector3(s, s * 0.8, s));
      matorral.setMatrixAt(nMatorral, m);
      matorral.setColorAt(nMatorral, colorArbusto.set(COLORES_ARBUSTO[Math.floor(azarLejos() * COLORES_ARBUSTO.length)]));
      nMatorral++;
    }
  }
  flora.add(crearSaguarosLejanos(azarConSemilla(3), sagLejos, { detalle: 'lejos' }));
  flora.add(crearSaguarosLejanos(azarConSemilla(5), sagLejanos, { detalle: 'lejano' }));
  flora.add(crearMatorralLejano(azarConSemilla(9), matorralCerca));
  matorral.count = nMatorral;
  matorral.castShadow = true;
  flora.add(matorral);

  // --- La luz: el sol, con sombras nítidas en el rincón (Dixon: sombras de borde duro).
  const sol = new THREE.DirectionalLight('#ffffff', 2.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  const c = sol.shadow.camera;
  c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 120;
  sol.shadow.bias = -0.0003;
  sol.shadow.normalBias = 0.004; // más y la sombra se despega del pie de las piedras
  sol.target.position.set(0.5, 0, -1);
  escena.add(sol, sol.target);
  const luzDelCielo = new THREE.HemisphereLight('#bcd4f0', '#b59a78', 0.9);
  // Para comprobar que lo dibujado y lugar.json dicen lo mismo: ¿le llega el sol a una cosa?
  const rayo = new THREE.Raycaster();
  escena.add(luzDelCielo);
  escena.fog = new THREE.FogExp2('#b4cdea', 0.00012);

  function leDaElSol(nombre, haciaSol) {
    const c = cosas[nombre];
    rayo.set(c.punto.clone().addScaledVector(c.normal, 0.03), haciaSol);
    rayo.far = 200;
    if (c.normal.dot(haciaSol) <= 0) return false; // el sol le da por detrás a la cara
    const golpes = rayo.intersectObjects(escena.children, true).filter((g) => g.object.isMesh && !g.object.material.isShaderMaterial && g.object !== sierras && !g.object.userData.lagarto && !esFlora(g.object));
    return golpes.length === 0;
  }
  function quienTapa(nombre, haciaSol) {
    const c = cosas[nombre];
    rayo.set(c.punto.clone().addScaledVector(c.normal, 0.03), haciaSol);
    const g = rayo.intersectObjects(escena.children, true).find((g) => g.object.isMesh && !g.object.material.isShaderMaterial && g.object !== sierras && !g.object.userData.lagarto && !esFlora(g.object));
    if (!g) return null;
    const p = new THREE.Vector3(); g.object.getWorldPosition(p);
    return { objeto: g.object.isInstancedMesh ? 'instancias' : g.object.geometry.type, centro: p.toArray().map((v) => +v.toFixed(2)), golpe: g.point.toArray().map((v) => +v.toFixed(2)), distancia: +g.distance.toFixed(2) };
  }

  for (const r of rocas) r.updateMatrixWorld();
  return { escena, sol, luzDelCielo, cosas, leDaElSol, quienTapa, sierras, rocas, alturaDelTerreno };
}
