// El rincón del Demo 2: unas rocas en los Tucson Mountains, mirando a las Catalinas (V-0012).
// Medidas en metros. El norte es -Z y el este es +X, como en el Demo 1. El suelo del rincón
// está en y = 0. Las cuatro cosas del contrato salen de demos/demo-02/contrato/lugar.json:
// cada una se dibuja con su cara plana justo donde el archivo dice, mirando a donde dice.
// Primera pasada: para probar el encuadre y la luz, sin lagartos.

import { mecer } from './viento-plantas.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { direccionDeRumbo, direccionDelSol } from '/motor/vista/rumbos.js';
import { alturaDelSuelo, crearSuelo, alturaLejana, vestirTerrenoLejano } from './suelo.js';
import { crearSaguaro, crearSaguarosLejanos, crearPaloVerde as crearPaloVerdeDeFlora, crearGobernadora, crearMatorralLejano } from './flora.js';

export { direccionDeRumbo, direccionDelSol };

export const MIRADA = 25;              // rumbo del centro del cuadro (V-0012)
// La cámara, escogida por Kendry con la cámara libre (2026-12-11, V-0016): más cerca del rincón,
// a 1.2 m del suelo, mirando al norte-noreste (12°) y 15° hacia abajo. Antes (V-0015) estaba a
// (-1.55, 1.3, 4.1), mirando a 25° y 8° hacia abajo.
export const CAMARA = new THREE.Vector3(0.54, 1.21, 3.08);
export const MIRADA_CAMARA = 12.45;
export const CABECEO = -15.41;

// Colores de Dixon (V-0013): piedra volcánica con barniz del desierto, grava ocre, verdes grises.
// Pardo grisáceo, como el basalto con barniz de Signal Hill (referencias de las piedras, a1-a4).
const COLORES_PIEDRA = ['#66503f', '#5e4b40', '#6f5848', '#584840', '#6c5443'];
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
// La altura vive en suelo.js: la de antes (alturaBase) más el arroyito, los canalitos y los
// montículos bajo las matas. Todo se apoya en ella: piedras, plantas y lagartos.
function alturaDelTerreno(x, z) {
  return alturaDelSuelo(x, z);
}

// El terreno grande y grueso (9 km), debajo del suelo de detalle: baja donde está el suelo, para
// no asomar por el arroyo, y va manchado de matorral y grava (suelo.js).
function crearTerrenoLejano() {
  const g = new THREE.PlaneGeometry(LADO_LEJANO, LADO_LEJANO, PASOS_LEJANO, PASOS_LEJANO).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, alturaLejana(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, vestirTerrenoLejano(g));
  m.receiveShadow = true;
  return m;
}

// La altura que de verdad tiene el terreno lejano donde se ve: su malla es de 30 m, y entre
// vértice y vértice la recta se aparta hasta un metro de alturaLejana (las ondas del valle miden
// de 90 a 140 m). Lo que se pone lejos se apoya aquí, no en la cuenta; dentro del suelo de detalle
// (suelo.js, crearSuelo: x de -44 a 46, z de -71 a 12) manda el detalle.
const LADO_LEJANO = 9000, PASOS_LEJANO = 300;
function alturaEnLaMallaLejana(x, z) {
  const celda = LADO_LEJANO / PASOS_LEJANO, m = LADO_LEJANO / 2;
  const u = (x + m) / celda, v = (z + m) / celda;
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j;
  const h = (a, b) => alturaLejana(-m + a * celda, -m + b * celda);
  // PlaneGeometry parte cada celda por la diagonal de (i, j+1) a (i+1, j).
  if (fx + fz <= 1) { const a = h(i, j); return a + (h(i + 1, j) - a) * fx + (h(i, j + 1) - a) * fz; }
  const c = h(i + 1, j + 1);
  return c + (h(i, j + 1) - c) * (1 - fx) + (h(i + 1, j) - c) * (1 - fz);
}
function alturaVisible(x, z) {
  const enElDetalle = x > -44 && x < 45.5 && z > -71 && z < 11.5;
  return enElDetalle ? alturaDelTerreno(x, z) : alturaEnLaMallaLejana(x, z);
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
// Una laja que descansa sobre dos piedras: la que, entre las inclinaciones probadas, al bajarla
// hasta el primer contacto deja menos hueco con la otra piedra.
const ESQ_X = 0.6, ESQ_Z = 0.45, TECHO_X = 0.1, TECHO_Z = 0.05, TECHO_R = 0.8;
function techoApoyado(centro, apoyos) {
  const techo = piedraSuelta('techo-de-la-sombra', centro.clone().setY(1.5), [TECHO_R, 0.1, TECHO_R * 0.9], COLORES_PIEDRA[3], { colgada: true });
  techo.userData.asentar = false;
  for (const a of apoyos) a.updateMatrixWorld(true);
  const rayo = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), arriba = new THREE.Vector3(0, 1, 0), desde = new THREE.Vector3();
  const caja = new THREE.Box3();
  // Hueco a cada apoyo: en una rejilla bajo la laja, la cara de abajo de la laja menos la de
  // arriba del apoyo; lo menor.
  const huecos = () => {
    techo.updateMatrixWorld(true);
    caja.setFromObject(techo);
    return apoyos.map((a) => {
      let h = Infinity;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const x = caja.min.x + (caja.max.x - caja.min.x) * i / 8, z = caja.min.z + (caja.max.z - caja.min.z) * j / 8;
        rayo.set(desde.set(x, 5, z), abajo);
        const p = rayo.intersectObject(a, false)[0];
        if (!p) continue;
        rayo.set(desde.set(x, -1, z), arriba);
        const t = rayo.intersectObject(techo, false)[0];
        if (!t) continue;
        h = Math.min(h, t.point.y - p.point.y);
      }
      return h;
    });
  };
  let mejor = null;
  for (let rx = -0.35; rx <= 0.351; rx += 0.07) for (let rz = -0.35; rz <= 0.351; rz += 0.07) {
    techo.rotation.set(rx, 0, rz);
    techo.position.y = 1.5;
    const h = huecos().filter(isFinite).sort((p, q) => p - q);
    if (h.length < 2) continue;
    const otro = h[1] - h[0];
    if (!mejor || otro < mejor.otro) mejor = { rx, rz, y: 1.5 - h[0] + 0.01, otro };
  }
  if (!mejor) { console.error('techoApoyado: ninguna inclinación toca dos apoyos'); return techo; }
  techo.rotation.set(mejor.rx, 0, mejor.rz);
  techo.position.y = mejor.y;
  techo.userData.huecoDelTecho = mejor.otro;
  return techo;
}

function piedraSuelta(nombre, centro, radio, color, { colgada = false } = {}) {
  const azar = azarDePiedra(nombre, centro);
  const m = new THREE.Mesh(geometriaDePiedra(azar, { radio, color, suelo: -centro.y, colgada }), materialDeBloque());
  m.name = nombre;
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
  const m = new THREE.Mesh(mergeGeometries(varas.map((g) => g.toNonIndexed())), mecer(new THREE.MeshLambertMaterial({ color: COLOR_OCOTILLO })));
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
  const lejos = crearTerrenoLejano();
  lejos.receiveShadow = true;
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
  const oesteSombra = piedraSuelta('oeste-de-la-sombra', sombra.punto.clone().add(new THREE.Vector3(-0.8, 0.2, -0.05)), [0.5, 0.55, 0.6], COLORES_PIEDRA[2]);
  const apoyoSombra = piedraSuelta('apoyo-de-la-sombra', sombra.punto.clone().add(new THREE.Vector3(-0.15, 0.12, -0.6)), [0.45, 0.42, 0.32], COLORES_PIEDRA[4]);
  // Girado (sin cambiar su forma): su lado alto queda al suroeste y tapa el sol de las 15:00,
  // que pasaba bajo el borde oeste del techo. Medido con doce giros.
  oesteSombra.rotation.y -= Math.PI / 3;
  escena.add(pisable(oesteSombra), pisable(apoyoSombra));
  // El techo, otra vez, pero apoyado de verdad (Kendry: "arréglalo sin un cambio muy grande"). Sin
  // él, a la sombra le daba el sol hasta las 15:30 y la simulación la tiene a la sombra desde las
  // 10. Una laja más chica que la de antes, que se acomoda sola: se prueban inclinaciones y, para
  // cada una, se baja hasta tocar una piedra; queda la que toca las dos (el peñasco oeste y el
  // apoyo del norte) con menos hueco. Abierta al este (el sol de la mañana) y al sur (la cámara).
  // Después de las 10 el sol está alto y al sureste: el techo tiene que salir hacia allá, y ahí
  // lo sostiene una piedra baja en la esquina.
  const esquinaSombra = piedraSuelta('esquina-de-la-sombra', sombra.punto.clone().add(new THREE.Vector3(ESQ_X, 0.12, ESQ_Z)), [0.24, 0.36, 0.22], COLORES_PIEDRA[2]);
  escena.add(pisable(esquinaSombra));
  escena.add(techoApoyado(sombra.punto.clone().add(new THREE.Vector3(TECHO_X, 0, TECHO_Z)), [oesteSombra, apoyoSombra, esquinaSombra]));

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
  // El suelo de detalle (suelo.js): grava, piedras medio enterradas, pasto seco y hojarasca.
  // No pone piedras encima de las del rincón ni de las plantas grandes, y al pie de cada piedra
  // junta grava y oscurece la tierra.
  const huella = (o) => {
    const b = new THREE.Box3().setFromObject(o);
    return [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2];
  };
  const huellas = asentables.map(huella);
  const PLANTAS = [[-0.5, -7.9, 0.45], [5.75, -5.0, 0.2], [5.2, -5.5, 0.35], [-4.8, -4.2, 0.2]];
  const suelo = crearSuelo({
    evitar: [...huellas.map(([x, z, r]) => [x, z, r * 0.85]), ...PLANTAS],
    pies: huellas.map(([x, z, r]) => [x, z, r * 0.92]),
  });
  suelo.grupo.userData.flora = true; // no tapa el sol del archivo
  suelo.grupo.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  escena.add(suelo.grupo);
  const m = new THREE.Matrix4();

  // --- Las plantas, hechas en código (flora.js), y ralas como en una ladera de roca de verdad:
  // ahí el saguaro cubre menos del 1 % del suelo, uno cada 6 a 8 m donde más hay
  // (ver referencias-flora, en lo visual del Demo 2).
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
  const matorral = new THREE.InstancedMesh(geoArbusto, new THREE.MeshLambertMaterial({ color: '#ffffff' }), 2500);
  // Blanco: el color de cada mata lo pone setColorAt, y three.js lo multiplica por el del material.
  // Con el material en COLORES_ARBUSTO[0] el verde salía al cuadrado: las matas lejanas, casi negras.
  let nMatorral = 0;
  const colorArbusto = new THREE.Color();
  for (let i = 0; i < 9000; i++) {
    const r = MIRADA + (azarLejos() - 0.5) * 120;
    const d = Math.sqrt(30 * 30 + azarLejos() * (1600 * 1600 - 30 * 30));
    const p = desdeCamara(r, d);
    const lugar = { x: p.x, y: alturaVisible(p.x, p.z), z: p.z, giro: azarLejos() * 6.3 };
    const tipo = azarLejos();
    if (tipo < 0.09 && (d < 300 || azarLejos() < 0.25)) {
      lugar.escala = 0.55 + azarLejos() * 0.65;
      (d < 160 ? sagLejos : sagLejanos).push(lugar);
    } else if (d < 220) {
      // (el plano medio va aparte, abajo)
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
  // El plano medio (25 a 220 m): gobernadoras de un oliva gris, una cada 25 a 30 m² (en el abanico).
  // Es lo que le da grano al suelo a esa distancia; con 400 y de un verde vivo, el plano medio
  // se veía liso y vacío (Kendry, 2026-12-11).
  const azarMedio = azarConSemilla(2024);
  for (let i = 0; i < 900; i++) {
    const r = MIRADA_CAMARA + (azarMedio() - 0.5) * 110;
    const d = Math.sqrt(25 * 25 + azarMedio() * (220 * 220 - 25 * 25));
    const p = desdeCamara(r, d);
    matorralCerca.push({ x: p.x, y: alturaVisible(p.x, p.z), z: p.z, giro: azarMedio() * 6.3, escala: 0.4 + azarMedio() * 0.55 });
  }
  flora.add(crearMatorralLejano(azarConSemilla(9), matorralCerca, { tono: '#8a8676' }));
  matorral.count = nMatorral;
  matorral.castShadow = true;
  flora.add(matorral);

  // --- La luz: el sol, con sombras nítidas en el rincón (Dixon: sombras de borde duro).
  const sol = new THREE.DirectionalLight('#ffffff', 2.6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  const c = sol.shadow.camera;
  c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 120;
  // Sin margen: con bias -0.0003 la sombra perdía los primeros centímetros junto al pie y quedaba
  // una franja de arena con sol entre la piedra y su sombra (Kendry, 2026-12-11: "¿por qué no
  // están pegados esa sombra con la piedra?"). En la cámara de sombras ese margen valía unos 3,6
  // cm, porque la profundidad va de 1 a 120 m. Probado sin manchas a las 9:30, 12:00 y 17:30.
  sol.shadow.bias = 0;
  sol.shadow.normalBias = 0;
  sol.target.position.set(0.5, 0, -1);
  escena.add(sol, sol.target);
  const luzDelCielo = new THREE.HemisphereLight('#bcd4f0', '#b59a78', 0.9);
  // Para comprobar que lo dibujado y lugar.json dicen lo mismo: ¿le llega el sol a una cosa?
  const rayo = new THREE.Raycaster();
  escena.add(luzDelCielo);
  escena.fog = new THREE.FogExp2('#b4cdea', 0.00012);

  // Lo que puede tapar el sol de una cosa: piedras y terreno, no plantas, suelo de detalle,
  // lagartos ni cielo. Se junta una vez: probar los rayos contra todo (miles de piedritas y
  // matas) y descartar después hacía la medida lentísima.
  let tapan = null;
  const queTapa = () => tapan ??= (() => {
    const lista = [];
    escena.traverse((o) => {
      if (o.isMesh && !o.material.isShaderMaterial && o !== sierras && !o.userData.lagarto && !esFlora(o)) lista.push(o);
    });
    return lista;
  })();
  function leDaElSol(nombre, haciaSol) {
    const c = cosas[nombre];
    rayo.set(c.punto.clone().addScaledVector(c.normal, 0.03), haciaSol);
    rayo.far = 200;
    if (c.normal.dot(haciaSol) <= 0) return false; // el sol le da por detrás a la cara
    return rayo.intersectObjects(queTapa(), false).length === 0;
  }
  function quienTapa(nombre, haciaSol) {
    const c = cosas[nombre];
    rayo.set(c.punto.clone().addScaledVector(c.normal, 0.03), haciaSol);
    const g = rayo.intersectObjects(queTapa(), false)[0];
    if (!g) return null;
    const p = new THREE.Vector3(); g.object.getWorldPosition(p);
    return { objeto: g.object.isInstancedMesh ? 'instancias' : g.object.geometry.type, centro: p.toArray().map((v) => +v.toFixed(2)), golpe: g.point.toArray().map((v) => +v.toFixed(2)), distancia: +g.distance.toFixed(2) };
  }

  for (const r of rocas) r.updateMatrixWorld();
  return { escena, sol, luzDelCielo, cosas, leDaElSol, quienTapa, sierras, rocas, alturaDelTerreno };
}
