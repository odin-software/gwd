// La maqueta de la escena: la azotea mirando al noroeste, en bloques.
// Medidas en metros. El norte es -Z y el este es +X. El piso de la azotea está en y = 0.
// Nada de esto es la forma final: es para probar el encuadre y la luz.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearRopa } from './ropa.js';

export const MIRADA = 310;        // rumbo del centro del cuadro (V-0003)
export const OJO = 1.6;           // altura de los ojos sobre el piso de la azotea
const CALLE = -12;                // la calle, unos cuatro pisos abajo
const PISO = 3;                   // alto de un piso

const COLORES_FACHADA = ['#e9dfbf', '#efe7cf', '#d9e6ee', '#f2f0ea', '#e8d6b0', '#d6d0c2', '#efd9a8', '#cfe0d8'];
const COLOR_TECHO = '#c9c6bd';
const COLOR_MURO = '#9a5548';
const COLOR_TINACO = '#26282b';
// Los toldos de lona: verdes, azules, alguno vino o crema, como en las calles de la ciudad.
const COLORES_TOLDO = ['#1f5a3e', '#1f5a3e', '#24507a', '#6e2a2a', '#d8cfb4'];
const COLOR_METAL = '#3a3d40';
const COLOR_VIDRIO = '#2b333d';
const COLOR_LUZ_VENTANA = '#ffcf7a';
// Verdes muy distintos entre un árbol y otro, como en Gauguin: oscuros, oliva, azulados, y
// alguno amarillento.
const COLORES_ARBOL = ['#2f5a2c', '#3d6b35', '#4a7a3a', '#365f2f', '#557f3c', '#62803a', '#6f8c3c', '#2e5a48', '#3f6a50', '#86913e'];
const COLOR_SUELO = '#7c7b68';

// Hacia dónde queda un rumbo, en el plano.
// El toldo, en metros, con el origen arriba en la pared y +Z saliendo de ella.
function geometriaDeToldo() {
  const ANCHO = 1.7;
  const SALE = 0.8; // cuánto sale de la pared
  const BAJA = 0.55; // cuánto baja la lona de la pared a la punta
  const FALDON = 0.2;
  const m2 = ANCHO / 2;
  // La lona: la parte inclinada, el faldón y los dos cachetes, en una sola malla.
  const v = [];
  const cuad = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
  cuad([-m2, 0, 0], [m2, 0, 0], [m2, -BAJA, SALE], [-m2, -BAJA, SALE]);
  cuad([-m2, -BAJA, SALE], [m2, -BAJA, SALE], [m2, -BAJA - FALDON, SALE + 0.01], [-m2, -BAJA - FALDON, SALE + 0.01]);
  for (const x of [-m2, m2]) v.push(x, 0, 0, x, -BAJA, SALE, x, -BAJA, 0); // cachete: triángulo contra la pared
  const lona = new THREE.BufferGeometry();
  lona.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  lona.computeVertexNormals();
  // El metal: la barra en la pared y los dos brazos.
  const barra = new THREE.BoxGeometry(ANCHO + 0.06, 0.05, 0.05).translate(0, 0, 0.025);
  const brazos = [-m2 + 0.03, m2 - 0.03].map((x) => {
    const abajo = new THREE.Vector3(x, -BAJA - 0.35, 0.02);
    const punta = new THREE.Vector3(x, -BAJA, SALE - 0.02);
    const largo = abajo.distanceTo(punta);
    const g = new THREE.CylinderGeometry(0.018, 0.018, largo, 4);
    const medio = abajo.clone().add(punta).multiplyScalar(0.5);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), punta.clone().sub(abajo).normalize()));
    return g.translate(medio.x, medio.y, medio.z);
  });
  const metal = mergeGeometries([barra.toNonIndexed(), ...brazos.map((g) => g.toNonIndexed())]);
  return { lona, metal };
}

export function direccionDeRumbo(rumbo) {
  const r = THREE.MathUtils.degToRad(rumbo);
  return new THREE.Vector3(Math.sin(r), 0, -Math.cos(r));
}

// Hacia dónde está el sol, como vector de largo 1.
export function direccionDelSol(altura, rumbo) {
  const h = THREE.MathUtils.degToRad(altura);
  const r = THREE.MathUtils.degToRad(rumbo);
  return new THREE.Vector3(Math.cos(h) * Math.sin(r), Math.sin(h), -Math.cos(h) * Math.cos(r));
}

// Azar con semilla, para que la maqueta salga igual cada vez.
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

// El horizonte medido desde Santo Domingo (relieve SRTM, investigación m-0002, pregunta 10).
// Pares [rumbo, grados sobre el horizonte], leídos de la gráfica de chief-of-staff.
const HORIZONTE = [
  [250, 0.43], [254, 1.0], [256, 0.72], [258, 0.68], [262, 1.75], [266, 1.92], [268, 1.72],
  [270, 1.73], [272, 1.55], [274, 1.56], [276, 1.02], [278, 0.96], [280, 0.97], [282, 1.03],
  [284, 1.33], [286, 1.37], [288, 1.1], [290, 1.44], [292, 1.47], [294, 1.39], [296, 1.48],
  [298, 1.4], [300, 1.5], [302, 1.17], [304, 0.97], [306, 0.81], [308, 0.77], [310, 0.78],
  [312, 0.49], [314, 0.54], [316, 0.9], [318, 0.7], [320, 1.02], [322, 0.69], [324, 0.93],
  [326, 0.53], [328, 0.43], [330, 0.3], [332, 0.67], [334, 0.18], [336, 0.58], [338, 0.46],
  [340, 0.31], [342, 0.18], [344, 0.17], [346, 0.12], [348, 0.12], [350, 0.33], [352, 0.08],
  [356, 0.03], [360, 0.03], [364, 0.1], [368, 0.06], [372, 0.26], [376, 0.12], [380, 0.04],
];

function elevacionDelHorizonte(rumbo) {
  for (let i = 0; i < HORIZONTE.length - 1; i++) {
    const [r0, e0] = HORIZONTE[i];
    const [r1, e1] = HORIZONTE[i + 1];
    if (rumbo >= r0 && rumbo <= r1) return e0 + (e1 - e0) * ((rumbo - r0) / (r1 - r0));
  }
  return 0;
}

function crearMontanas() {
  const R = 6000;
  const desde = 240;
  const hasta = 385;
  const pasos = 290;
  const posiciones = [];
  const indices = [];
  for (let i = 0; i <= pasos; i++) {
    const rumbo = desde + ((hasta - desde) * i) / pasos;
    const e = THREE.MathUtils.degToRad(elevacionDelHorizonte(rumbo));
    const dir = direccionDeRumbo(rumbo).multiplyScalar(R);
    const arriba = Math.tan(e) * R + OJO;
    posiciones.push(dir.x, CALLE - 40, dir.z, dir.x, arriba, dir.z);
    if (i < pasos) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({ color: '#6f7f97', fog: false, side: THREE.DoubleSide });
  const malla = new THREE.Mesh(geo, material);
  malla.renderOrder = 0;
  return malla;
}

// Une varias geometrías en una sola (posición, normal y color).
function unir(geometrias) {
  const pos = [], nor = [], col = [];
  for (const g of geometrias) {
    const n = g.index ? g.toNonIndexed() : g;
    pos.push(...n.attributes.position.array);
    nor.push(...n.attributes.normal.array);
    col.push(...n.attributes.color.array);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

// La copa de un árbol: un grumo de esferas, abombado y más oscuro por debajo, como las
// copas de las fotos de la azotea. Mide más o menos 1 de radio.
// Una copa hecha de grupos de hojas, como las masas de Gauguin (Kendry escogió su Martinica,
// [[referencias-viento]]): muchas bolas chicas alrededor de un centro, no unas pocas grandes.
// Hay cuatro formas, como los árboles de la ciudad: redondo (mango), sombrilla (flamboyán,
// almendro, caoba), alto (laurel) y ralo, con huecos. La copa mide más o menos 1 de radio.
const FORMAS_DE_COPA = {
  redondo: { escala: [1, 0.8, 1], peso: 0.38 },
  sombrilla: { escala: [1.3, 0.68, 1.3], peso: 0.27 },
  alto: { escala: [0.85, 1.08, 0.85], peso: 0.2 },
  ralo: { escala: [1.05, 0.85, 1.05], peso: 0.15 },
};
function geometriaDeCopa(azar, forma) {
  const bolas = [];
  const enCascaron = (n, radio, rMin, rMax, yMin, yMax) => {
    for (let k = 0; k < n; k++) {
      const a = azar() * Math.PI * 2;
      const y = yMin + azar() * (yMax - yMin);
      const h = Math.sqrt(Math.max(0, 1 - y * y)) * radio;
      bolas.push({ x: Math.cos(a) * h, y: y * radio, z: Math.sin(a) * h, r: rMin + azar() * (rMax - rMin) });
    }
  };
  if (forma === 'redondo') {
    bolas.push({ x: 0, y: 0, z: 0, r: 0.72 });
    enCascaron(12, 0.62, 0.3, 0.44, -0.55, 0.95);
  } else if (forma === 'sombrilla') {
    // Una cúpula ancha y llena, no capas: como un flamboyán o un almendro.
    bolas.push({ x: 0, y: 0, z: 0, r: 0.78 });
    enCascaron(14, 0.62, 0.32, 0.44, -0.3, 0.9);
  } else if (forma === 'alto') {
    for (let k = 0; k < 3; k++) bolas.push({ x: 0, y: -0.35 + k * 0.35, z: 0, r: 0.66 - k * 0.06 });
    enCascaron(12, 0.6, 0.28, 0.4, -0.6, 0.95);
  } else {
    // Ralo: grupos sueltos, con cielo entre ellos.
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + azar() * 0.5;
      const cx = Math.cos(a) * 0.62, cz = Math.sin(a) * 0.62, cy = -0.2 + azar() * 0.6;
      for (let q = 0; q < 3; q++) bolas.push({ x: cx + (azar() - 0.5) * 0.3, y: cy + (azar() - 0.5) * 0.25, z: cz + (azar() - 0.5) * 0.3, r: 0.18 + azar() * 0.12 });
    }
    bolas.push({ x: 0, y: 0.35, z: 0, r: 0.38 });
  }
  const partes = bolas.map((b) => {
    // Con normales de esfera, una bola de pocas caras se ve redonda; y son muchas.
    const g = new THREE.IcosahedronGeometry(b.r, 1);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const colores = [];
    for (let i = 0; i < p.count; i++) {
      // Normales de esfera, no de cara: sin facetas.
      const nx = p.getX(i) / b.r, ny = p.getY(i) / b.r, nz = p.getZ(i) / b.r;
      n.setXYZ(i, nx, ny, nz);
      const x = p.getX(i) + b.x, y = p.getY(i) + b.y, z = p.getZ(i) + b.z;
      // Abajo y adentro, la sombra de la propia copa.
      const luz = (0.55 + 0.45 * THREE.MathUtils.smoothstep(y, -0.7, 0.8)) * (0.7 + 0.3 * THREE.MathUtils.smoothstep(Math.hypot(x, y, z), 0.35, 0.85));
      colores.push(luz, luz, luz);
    }
    g.translate(b.x, b.y, b.z);
    g.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
    return g;
  });
  return unir(partes);
}

// Las pencas de una palma de coco: cada una es un nervio que sube, se arquea y cae, con
// folíolos colgando a los dos lados, como un peine (Homer, d4). Dos coronas: las de arriba
// suben, las de abajo caen; y una o dos secas, colgando. Antes eran nueve tablas lisas, y
// Kendry dijo que se veían mal.
function geometriaDePencas() {
  const azar = azarConSemilla(31);
  const pos = [], colores = [];
  const tri = (a, b, c, col) => { pos.push(...a, ...b, ...c); for (let q = 0; q < 3; q++) colores.push(...col); };
  const pencas = [];
  for (let k = 0; k < 9; k++) pencas.push({ a: (k / 9) * Math.PI * 2 + azar() * 0.3, sube: 0.55 + azar() * 0.25, cae: 0.75 + azar() * 0.3, largo: 0.85 + azar() * 0.2, seca: false });
  for (let k = 0; k < 7; k++) pencas.push({ a: ((k + 0.5) / 7) * Math.PI * 2 + azar() * 0.3, sube: 0.15 + azar() * 0.15, cae: 1.0 + azar() * 0.3, largo: 0.95 + azar() * 0.15, seca: false });
  for (let k = 0; k < 2; k++) pencas.push({ a: azar() * Math.PI * 2, sube: -0.3, cae: 1.6, largo: 0.7, seca: true });
  for (const p of pencas) {
    const dx = Math.cos(p.a), dz = Math.sin(p.a);
    const sx = -dz, sz = dx; // de lado
    // Verde de cada penca, un poco distinto; las secas, amarillo pardo (multiplica el verde del árbol).
    const base = p.seca ? [2.3, 1.45, 0.95] : [0.85 + azar() * 0.25, 0.9 + azar() * 0.2, 0.8 + azar() * 0.15];
    const punto = (l) => [dx * l * p.largo, p.sube * l - (p.sube + p.cae) * l * l * 0.8, dz * l * p.largo];
    const N = 9;
    for (let n = 0; n < N; n++) {
      const l0 = n / N, l1 = (n + 1) / N;
      const A = punto(l0), B = punto(l1);
      // El nervio, una cinta fina.
      const w = 0.025 * (1 - l0);
      tri([A[0] + sx * w, A[1], A[2] + sz * w], [A[0] - sx * w, A[1], A[2] - sz * w], B, base.map((v) => v * 0.8));
      if (n < 1) continue;
      // Los folíolos: dos a cada lado por tramo, colgando hacia abajo y afuera, más cortos en la punta.
      for (const lado of [-1, 1]) {
        for (const m of [0, 0.5]) {
          const l = l0 + (l1 - l0) * m;
          const P = punto(l);
          const Q = punto(Math.min(1, l + 0.05));
          const largo = (p.seca ? 0.22 : 0.3) * (1 - 0.55 * l) + 0.06;
          const caida = p.seca ? 0.9 : 0.55 + 0.25 * l;
          const punta = [P[0] + (sx * lado * (1 - caida * 0.5) + dx * 0.35) * largo, P[1] - caida * largo, P[2] + (sz * lado * (1 - caida * 0.5) + dz * 0.35) * largo];
          const luz = 0.9 + 0.25 * l + (azar() - 0.5) * 0.12;
          tri(P, Q, punta, base.map((v) => v * luz));
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  return g;
}

export function crearEscena() {
  const escena = new THREE.Scene();
  const azar = azarConSemilla(2026);
  // Los detalles que se agregan después sacan de otro azar: así no mueven la ciudad.
  const azarDetalle = azarConSemilla(1844);
  const adelante = direccionDeRumbo(MIRADA);
  const derecha = new THREE.Vector3(-adelante.z, 0, adelante.x);

  // --- El suelo de la ciudad
  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(20000, 20000).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: COLOR_SUELO }),
  );
  suelo.position.y = CALLE;
  suelo.receiveShadow = true;
  escena.add(suelo);

  // --- La azotea y su muro
  const azotea = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.3, 16),
    new THREE.MeshLambertMaterial({ color: '#b9a99a' }),
  );
  azotea.position.y = -0.15;
  azotea.receiveShadow = true;
  escena.add(azotea);

  const muro = new THREE.Mesh(
    new THREE.BoxGeometry(18, 1.2, 0.22),
    new THREE.MeshLambertMaterial({ color: COLOR_MURO }),
  );
  muro.position.copy(adelante.clone().multiplyScalar(2.6)).setY(0.6);
  muro.lookAt(muro.position.clone().add(adelante));
  muro.castShadow = true;
  muro.receiveShadow = true;
  escena.add(muro);

  // --- Los edificios, los tinacos, los toldos y las ventanas
  const edificios = [];
  const arboles = [];
  const celda = 14;
  for (let gx = -90; gx <= 90; gx++) {
    for (let gz = -90; gz <= 90; gz++) {
      const centro = new THREE.Vector3(gx * celda, 0, gz * celda);
      const distancia = centro.length();
      if (distancia < 12 || distancia > 1300) continue;
      const rumbo = (THREE.MathUtils.radToDeg(Math.atan2(centro.x, -centro.z)) + 360) % 360;
      const desvio = ((rumbo - MIRADA + 540) % 360) - 180;
      if (Math.abs(desvio) > 48) continue;
      const lejos = distancia > 350;
      const r = azar();
      // Como en las fotos: la ciudad es una alfombra de árboles con edificios que asoman.
      // Cada celda es o arboleda o edificio, nunca las dos: así ningún árbol sale de un techo.
      // Pegado a la azotea solo hay árboles, que asoman por encima del muro.
      const arboleda = distancia < 30 ? r < 0.9 : r < (lejos ? 0.55 : 0.56);
      if (arboleda) {
        const cuantos = distancia < 350 ? 2 + Math.floor(azar() * 2) : 1 + Math.floor(azar() * 1.5);
        for (let k = 0; k < cuantos; k++) {
          arboles.push({ x: centro.x + (azar() - 0.5) * 7, z: centro.z + (azar() - 0.5) * 7, distancia, palma: azar() < 0.035 }); // pocas: aquí hay más variedad que palmas (Kendry)
        }
        continue;
      }
      if (distancia < 30) continue;
      if (lejos && r < 0.62) continue;
      const pisos = lejos ? 1 + Math.floor(azar() * 4) + (azar() < 0.03 ? 4 : 0) : 2 + Math.floor(azar() * 3);
      edificios.push({
        x: centro.x + (azar() - 0.5) * 2,
        z: centro.z + (azar() - 0.5) * 2,
        ancho: 8 + azar() * 4,
        fondo: 8 + azar() * 4,
        alto: pisos * PISO,
        color: COLORES_FACHADA[Math.floor(azar() * COLORES_FACHADA.length)],
        distancia,
        tinaco: azar() < 0.7,
        toldos: distancia < 160 && azar() < 0.6,
        colorToldo: COLORES_TOLDO[Math.floor(azarDetalle() * COLORES_TOLDO.length)],
      });
    }
  }

  const caja = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const matEdificio = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const mallaEdificios = new THREE.InstancedMesh(caja, matEdificio, edificios.length);
  mallaEdificios.castShadow = true;
  mallaEdificios.receiveShadow = true;
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  edificios.forEach((e, i) => {
    m.compose(new THREE.Vector3(e.x, CALLE, e.z), new THREE.Quaternion(), new THREE.Vector3(e.ancho, e.alto, e.fondo));
    mallaEdificios.setMatrixAt(i, m);
    mallaEdificios.setColorAt(i, c.set(e.color));
  });
  escena.add(mallaEdificios);

  // Techos claros encima de cada edificio cercano.
  const cercanos = edificios.filter((e) => e.distancia < 350);
  const mallaTechos = new THREE.InstancedMesh(caja, new THREE.MeshLambertMaterial({ color: COLOR_TECHO }), cercanos.length);
  mallaTechos.receiveShadow = true;
  cercanos.forEach((e, i) => {
    m.compose(new THREE.Vector3(e.x, CALLE + e.alto, e.z), new THREE.Quaternion(), new THREE.Vector3(e.ancho - 0.3, 0.25, e.fondo - 0.3));
    mallaTechos.setMatrixAt(i, m);
  });
  escena.add(mallaTechos);

  const conTinaco = cercanos.filter((e) => e.tinaco);
  const mallaTinacos = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.6, 0.6, 1.4, 10).translate(0, 0.7, 0),
    new THREE.MeshLambertMaterial({ color: COLOR_TINACO }),
    conTinaco.length,
  );
  mallaTinacos.castShadow = true;
  conTinaco.forEach((e, i) => {
    const px = e.x + (azar() - 0.5) * (e.ancho - 2);
    const pz = e.z + (azar() - 0.5) * (e.fondo - 2);
    m.compose(new THREE.Vector3(px, CALLE + e.alto + 0.25, pz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    mallaTinacos.setMatrixAt(i, m);
  });
  escena.add(mallaTinacos);

  // La ropa tendida en algunas azoteas.
  const ropa = crearRopa(cercanos, (e) => CALLE + e.alto + 0.25, azarConSemilla(77));
  escena.add(ropa.objeto);

  // Ventanas y toldos en las dos caras que dan hacia la azotea: la del sur (+Z) y la del este (+X).
  const ventanas = [];
  const toldos = [];
  for (const e of edificios.filter((x) => x.distancia < 700)) {
    const pisos = Math.round(e.alto / PISO);
    for (const cara of ['sur', 'este']) {
      const largo = cara === 'sur' ? e.ancho : e.fondo;
      const n = Math.max(1, Math.floor(largo / 3.2));
      for (let p = 0; p < pisos; p++) {
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n - 0.5;
          const y = CALLE + p * PISO + 1.6;
          const pos = cara === 'sur'
            ? new THREE.Vector3(e.x + t * largo, y, e.z + e.fondo / 2 + 0.03)
            : new THREE.Vector3(e.x + e.ancho / 2 + 0.03, y, e.z + t * largo);
          const giro = cara === 'sur' ? 0 : Math.PI / 2;
          ventanas.push({ pos, giro, encendida: azar() < 0.35 });
          if (e.toldos && azar() < 0.7) toldos.push({ pos: pos.clone().setY(y + 0.95), giro, cara, color: e.colorToldo });
        }
      }
    }
  }
  const placa = new THREE.PlaneGeometry(1.3, 1.4);
  const matVidrio = new THREE.MeshBasicMaterial({ color: COLOR_VIDRIO });
  const matEncendida = new THREE.MeshBasicMaterial({ color: COLOR_VIDRIO });
  const apagadas = ventanas.filter((v) => !v.encendida);
  const encendidas = ventanas.filter((v) => v.encendida);
  const q = new THREE.Quaternion();
  const llenar = (lista, mat) => {
    const malla = new THREE.InstancedMesh(placa, mat, lista.length);
    lista.forEach((v, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), v.giro);
      m.compose(v.pos, q, new THREE.Vector3(1, 1, 1));
      malla.setMatrixAt(i, m);
    });
    escena.add(malla);
    return malla;
  };
  llenar(apagadas, matVidrio);
  llenar(encendidas, matEncendida);

  // Un toldo de lona como los de aquí: la lona inclinada, dos cachetes de lado, un faldón que
  // cuelga adelante, y el armazón de metal: una barra pegada a la pared y dos brazos que bajan
  // de las puntas de adelante a la pared. Sin el armazón parecía una tabla flotando (Kendry).
  const { lona, metal } = geometriaDeToldo();
  const matLona = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  const matMetal = new THREE.MeshLambertMaterial({ color: COLOR_METAL });
  const mallaLonas = new THREE.InstancedMesh(lona, matLona, toldos.length);
  const mallaMetal = new THREE.InstancedMesh(metal, matMetal, toldos.length);
  mallaLonas.castShadow = true;
  mallaLonas.receiveShadow = true;
  toldos.forEach((t, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.giro);
    m.compose(t.pos, q, new THREE.Vector3(1, 1, 1));
    mallaLonas.setMatrixAt(i, m);
    mallaMetal.setMatrixAt(i, m);
    // Cada edificio, su color de toldo; uno que otro distinto.
    const color = azarDetalle() < 0.85 ? t.color : COLORES_TOLDO[Math.floor(azarDetalle() * COLORES_TOLDO.length)];
    mallaLonas.setColorAt(i, c.set(color).multiplyScalar(0.9 + azarDetalle() * 0.15));
  });
  escena.add(mallaLonas, mallaMetal);

  // --- Árboles y palmas: decorado que se mueve con el viento
  const pencas = geometriaDePencas();
  const tronco = new THREE.CylinderGeometry(0.16, 0.24, 1, 6).translate(0, 0.5, 0);
  const matCopa = new THREE.MeshLambertMaterial({ color: '#ffffff', vertexColors: true });
  const matPencas = new THREE.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide });
  // Sin sombra de nubes: en una palma casi no se ve, y sus folíolos encimados la hacían cara.
  matPencas.userData.sinSombraDeNubes = true;
  const matTronco = new THREE.MeshLambertMaterial({ color: '#6a5646' });
  const copas = arboles.filter((a) => !a.palma);
  const palmas = arboles.filter((a) => a.palma);
  // Cada árbol, su forma (de otro azar: así no se mueve nada más).
  for (const a of copas) {
    let r = azarDetalle();
    a.forma = Object.keys(FORMAS_DE_COPA).find((f) => (r -= FORMAS_DE_COPA[f].peso) < 0) ?? 'redondo';
  }
  const mallasCopa = {};
  for (const forma of Object.keys(FORMAS_DE_COPA)) {
    const estas = copas.filter((a) => a.forma === forma);
    const malla = new THREE.InstancedMesh(geometriaDeCopa(azarDetalle, forma), matCopa, Math.max(1, estas.length));
    malla.count = estas.length;
    estas.forEach((a, i) => { a.indice = i; });
    mallasCopa[forma] = malla;
  }
  const mallaPencas = new THREE.InstancedMesh(pencas, matPencas, palmas.length);
  const mallaTroncos = new THREE.InstancedMesh(tronco, matTronco, arboles.length);
  for (const malla of [...Object.values(mallasCopa), mallaPencas, mallaTroncos]) {
    malla.castShadow = true;
    malla.receiveShadow = true;
    malla.frustumCulled = false; // sus matrices cambian en cada cuadro
  }
  arboles.forEach((a, i) => {
    if (a.palma) {
      a.altoTronco = 9 + azar() * 7;
      a.radioCopa = 3.2 + azar() * 1.2;
    } else {
      // Árboles de 6 a 11 m, más bajos que la azotea: se ve por encima de ellos, como en las
      // fotos. Uno que otro grande, lejos.
      const grande = a.distancia > 120 && azar() < 0.08;
      a.radioCopa = grande ? 4.5 + azar() * 1.5 : 2.2 + azar() * 2.2;
      a.altoTronco = (grande ? 12 + azar() * 3 : 6 + azar() * 5) - a.radioCopa * 1.5;
    }
    a.giro = azar() * Math.PI * 2;
    a.fase = azar() * Math.PI * 2;
    azar(); azar(); // los dos sorteos del color de antes, para no mover nada más
    a.verde = c.set(COLORES_ARBOL[Math.floor(azarDetalle() * COLORES_ARBOL.length)]).clone().multiplyScalar(0.88 + azarDetalle() * 0.24);
    m.compose(new THREE.Vector3(a.x, CALLE, a.z), new THREE.Quaternion(), new THREE.Vector3(a.palma ? 1.3 : 1.6, a.altoTronco + (a.palma ? 0 : a.radioCopa * 0.5), a.palma ? 1.3 : 1.6));
    mallaTroncos.setMatrixAt(i, m);
  });
  copas.forEach((a) => mallasCopa[a.forma].setColorAt(a.indice, a.verde));
  palmas.forEach((a, i) => mallaPencas.setColorAt(i, a.verde));
  escena.add(...Object.values(mallasCopa), mallaPencas, mallaTroncos);

  // El vaivén va al ritmo de los segundos de verdad, no del reloj de la simulación: aunque el
  // taller adelante el tiempo, una rama no se mueve más rápido. La fuerza del viento entra
  // suavizada, para que los saltos del día adelantado no hagan temblar las copas.
  let fase = 0;
  let fuerzaSuave = null;
  const giro = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 1, 0);
  const tamano = new THREE.Vector3();
  const lugar = new THREE.Vector3();
  function moverArboles(dt, viento) {
    const fuerza = THREE.MathUtils.clamp(viento.viento_fuerza / 40, 0, 1);
    fuerzaSuave = fuerzaSuave === null ? fuerza : fuerzaSuave + (fuerza - fuerzaSuave) * Math.min(1, dt * 0.8);
    fase += dt * (0.9 + fuerzaSuave * 1.2);
    const haciaDonde = direccionDeRumbo((viento.viento_rumbo + 180) % 360);
    let ip = 0;
    for (const a of arboles) {
      const vaiven = Math.sin(fase + a.fase) * 0.5 + 0.5;
      // Las copas se doblan en su shader (copas.js); aquí solo se mueven las palmas.
      const empuje = a.palma ? fuerzaSuave * 0.9 * (0.5 + 0.5 * vaiven) : 0;
      giro.setFromAxisAngle(eje, a.giro);
      if (a.palma) {
        lugar.set(a.x + haciaDonde.x * empuje, CALLE + a.altoTronco, a.z + haciaDonde.z * empuje);
        tamano.setScalar(a.radioCopa);
        m.compose(lugar, giro, tamano);
        mallaPencas.setMatrixAt(ip++, m);
      } else {
        const [ex, ey, ez] = FORMAS_DE_COPA[a.forma].escala;
        lugar.set(a.x + haciaDonde.x * empuje, CALLE + a.altoTronco + a.radioCopa * 0.95 * ey, a.z + haciaDonde.z * empuje);
        tamano.set(a.radioCopa * ex, a.radioCopa * ey, a.radioCopa * ez);
        m.compose(lugar, giro, tamano);
        mallasCopa[a.forma].setMatrixAt(a.indice, m);
      }
    }
    for (const malla of Object.values(mallasCopa)) malla.instanceMatrix.needsUpdate = true;
    mallaPencas.instanceMatrix.needsUpdate = true;
  }

  // --- Las montañas del horizonte
  const montanas = crearMontanas();
  escena.add(montanas);

  // --- Las luces
  const sol = new THREE.DirectionalLight('#ffffff', 2.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  sol.shadow.camera.left = -140;
  sol.shadow.camera.right = 140;
  sol.shadow.camera.top = 140;
  sol.shadow.camera.bottom = -140;
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 900;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.4;
  sol.target.position.copy(adelante.clone().multiplyScalar(90)).setY(CALLE);
  escena.add(sol, sol.target);

  const cielo = new THREE.HemisphereLight('#bcd4f0', '#6b6a5a', 0.9);
  escena.add(cielo);

  escena.fog = new THREE.FogExp2('#b4cdea', 0.0011);

  return {
    escena,
    sol,
    luzDelCielo: cielo,
    montanas,
    muro,
    materialCopas: matCopa,
    materialPencas: matPencas,
    ropa,
    ventanasEncendidas: matEncendida,
    colorVidrio: new THREE.Color(COLOR_VIDRIO),
    colorLuzVentana: new THREE.Color(COLOR_LUZ_VENTANA),
    moverArboles,
    adelante,
    derecha,
  };
}
