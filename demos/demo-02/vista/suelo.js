// El suelo del rincón del Demo 2: una ladera rocosa baja del desierto de Sonora, no un plano
// liso. Prototipo aparte de la escena (pruebas/suelo/), para iterar rápido.
//
// Lo que trae:
// - alturaDelSuelo(x, z): la altura del suelo en metros. Es la del terreno de la escena
//   (alturaBase, copia de alturaDelTerreno de escena.js) más el detalle de cerca: ondulaciones,
//   un arroyito seco que baja al norte por la derecha del rincón, canalitos y montículos bajo
//   las matas. En el rincón el detalle casi no mueve el suelo (las piedras del contrato siguen
//   en y = 0). Piedras, plantas y lagartos se apoyan en ella.
// - crearSuelo(): la malla del suelo (con más vértices donde mira la cámara), su textura de
//   grava hecha en un canvas, las piedras sueltas instanciadas y medio enterradas, pastos secos
//   y hojarasca. Tres materiales.
// - comprobarFlotacion(): revisa, piedra por piedra, que ninguna quede en el aire.
//
// Medidas en metros. Norte -Z, este +X, como la escena.

import { mecer } from './viento-plantas.js';
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// --- Azar y ruido -------------------------------------------------------------------------

export function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ruido de valor en 2D, entre 0 y 1.
function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const tx = x - xi, ty = y - yi;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
// Suma de octavas, entre -1 y 1 más o menos.
function fbm(x, y, octavas = 4) {
  let r = 0, amp = 0.5, f = 1, total = 0;
  for (let o = 0; o < octavas; o++) {
    r += amp * (ruido(x * f + o * 17.3, y * f - o * 9.1) * 2 - 1);
    total += amp; amp *= 0.5; f *= 2.07;
  }
  return r / total;
}
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// --- La altura ----------------------------------------------------------------------------

// El terreno de la escena, tal cual (escena.js, alturaDelTerreno, 2026-12-11).
export function alturaBase(x, z) {
  const norte = -z;
  const lejos = Math.hypot(x, z);
  let h = 0.06 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
  const baja = suave(10, 60, lejos);
  // La bajada cae al este, hacia el valle (el estribo está al oeste). Antes caía también 9 % al
  // norte, justo hacia donde mira la cámara (V-0016): detrás de la loma del rincón se escondía
  // todo de 20 a 180 m y el suelo de detalle terminaba en una costura contra lo lejano.
  h -= baja * 0.05 * Math.max(0, x);
  h = Math.max(h, -180 + 6 * Math.sin(x * 0.002) * Math.cos(z * 0.0017));
  const ladoOeste = suave(15, 120, -x);
  const estribo = 34 * ladoOeste * Math.exp(-Math.pow((norte - 260) / 380, 2))
    * (0.85 + 0.15 * Math.sin(norte * 0.013) + 0.08 * Math.sin(x * 0.03));
  h = Math.max(h, estribo - 8);
  // Ondas del valle: bajas. Con 2.2 y 1.3 m, lisas y pálidas, se leían como dunas.
  h += baja * (1.1 * Math.sin(x * 0.045 + z * 0.02) + 0.65 * Math.cos(z * 0.06 - x * 0.03));
  return h;
}

// El centro del rincón de piedras (las cuatro cosas del contrato quedan alrededor).
export const RINCON = { x: 0.6, z: 0.1 };

// El arroyito seco: baja hacia el norte por la derecha del rincón, entre las matas y el palo
// verde (en los arroyos crecen más plantas). Línea por puntos [x, z], de sur a norte.
const CAUCE = [[5.6, 8], [4.9, 3.5], [4.1, 0.6], [3.55, -2.2], [3.25, -4.4], [2.65, -7.2], [2.45, -10.5], [3.1, -14.5], [2.7, -19], [3.4, -26], [2.8, -34]];
function centroDelCauce(z) {
  if (z >= CAUCE[0][1]) return CAUCE[0][0];
  for (let i = 0; i < CAUCE.length - 1; i++) {
    const [x0, z0] = CAUCE[i], [x1, z1] = CAUCE[i + 1];
    if (z <= z0 && z >= z1) {
      // Catmull-Rom entre los dos puntos.
      const xa = (CAUCE[i - 1] || CAUCE[i])[0], xb = (CAUCE[i + 2] || CAUCE[i + 1])[0];
      const t = (z0 - z) / (z0 - z1);
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * (2 * x0 + (-xa + x1) * t + (2 * xa - 5 * x0 + 4 * x1 - xb) * t2 + (-xa + 3 * x0 - 3 * x1 + xb) * t3);
    }
  }
  return CAUCE[CAUCE.length - 1][0];
}
// Media anchura del fondo plano y hondura del cauce en cada punto.
const anchoDelCauce = (z) => 0.32 + 0.1 * Math.sin(z * 0.9) + 0.06 * Math.sin(z * 2.3) + 0.012 * Math.max(0, -z);
const hondoDelCauce = (z) => 0.11 + 0.035 * Math.sin(z * 0.6 + 1) + 0.004 * Math.max(0, -z);
const TALUD = 0.38; // de ancho de la orilla

// Cuánto se está dentro del cauce: 1 en el fondo, 0 fuera; y la distancia al borde del fondo.
export function enElCauce(x, z) {
  const d = Math.abs(x - centroDelCauce(z));
  const a = anchoDelCauce(z);
  return { fondo: 1 - suave(a - 0.05, a + TALUD, d), d, ancho: a };
}

// Los montículos bajo las matas (la tierra fina que el viento junta al pie): donde la escena
// pone gobernadoras, el palo verde y el ocotillo. [x, z, radio, alto]
export const MONTICULOS = [
  [-2.8, 1.2, 0.85, 0.09], [2.9, 3.6, 0.9, 0.1], [6.5, 1.0, 1.0, 0.11], [-5.5, -1.5, 0.9, 0.1],
  [1.2, -3.2, 0.8, 0.08], [-0.8, 5.5, 0.8, 0.08], [4.2, -4.5, 0.95, 0.1], [-7.5, 6.5, 1.1, 0.12],
  [8.5, 7.0, 1.2, 0.12], [5.2, -5.5, 1.5, 0.13], [-4.8, -4.2, 0.6, 0.06],
];

// El detalle de cerca, que se suma a la altura base. Se apaga antes de los 40 m.
function detalle(x, z) {
  const dRincon = Math.hypot(x - RINCON.x, z - RINCON.z);
  const libre = suave(1.9, 4.2, dRincon); // en el rincón, casi nada
  const dCam = Math.hypot(x - 0.5, z + 4);
  const cerca = 1 - suave(30, 44, dCam);
  const lejos = suave(7, 24, dCam);
  if (cerca <= 0) return 0;
  let h = 0;
  // Ondulaciones bajas: lomitas de 10 a 20 cm cada 5 a 10 m.
  h += libre * ((0.13 + 0.12 * lejos) * fbm(x * 0.12 + 3.1, z * 0.12 - 1.7, 3) + (0.05 + 0.05 * lejos) * fbm(x * 0.45, z * 0.45, 3));
  // El pie de la ladera: a la izquierda el suelo empieza a subir hacia el estribo.
  const izq = Math.max(0, -x - 4.5);
  h += 0.07 * izq * izq / (1 + izq);
  // El arroyito.
  const c = enElCauce(x, z);
  h -= hondoDelCauce(z) * c.fondo;
  // Canalitos: surcos de 2 a 4 cm que bajan al norte (donde corre el agua de lluvia en láminas).
  const r = 1 - Math.abs(2 * ruido(x * 1.3 + 0.25 * z, z * 0.16) - 1);
  h -= libre * (1 - c.fondo) * 0.035 * Math.pow(r, 7);
  // Montículos bajo las matas.
  for (const [mx, mz, mr, ma] of MONTICULOS) {
    const d2 = ((x - mx) ** 2 + (z - mz) ** 2) / (mr * mr);
    if (d2 < 1) h += ma * (1 - d2) * (1 - d2);
  }
  // Grumos finos.
  h += 0.012 * fbm(x * 2.6, z * 2.6, 2);
  return h * cerca;
}

export function alturaDelSuelo(x, z) {
  return alturaBase(x, z) + detalle(x, z);
}

// La normal del suelo, por diferencias.
function normalDelSuelo(x, z, e = 0.04, v = new THREE.Vector3()) {
  const hx = alturaDelSuelo(x + e, z) - alturaDelSuelo(x - e, z);
  const hz = alturaDelSuelo(x, z + e) - alturaDelSuelo(x, z - e);
  return v.set(-hx, 2 * e, -hz).normalize();
}

// --- Dónde hay piedras --------------------------------------------------------------------

// Manchas de pavimento: grava apretada y oscura por el barniz, en lo plano entre canalitos.
const pavimento = (x, z) => suave(0.05, 0.35, fbm(x * 0.32 + 11, z * 0.32 - 4, 3));

function enMonticulo(x, z) {
  let m = 0;
  for (const [mx, mz, mr] of MONTICULOS) {
    const d = Math.hypot(x - mx, z - mz) / mr;
    m = Math.max(m, 1 - suave(0.55, 1.05, d));
  }
  return m;
}

// Cuántas piedras hay en cada lugar (relativo).
function densidad(x, z) {
  const dRincon = Math.hypot(x - RINCON.x, z - RINCON.z);
  let d = 0.35;
  d += 1.7 * Math.exp(-((dRincon / 3.2) ** 2)); // el rincón: piedras que se han partido de las grandes
  d += 0.9 * suave(3.5, 7.5, -x); // el pie de la ladera, a la izquierda
  const c = enElCauce(x, z);
  const orilla = Math.exp(-(((c.d - c.ancho - TALUD * 0.6) / 0.35) ** 2));
  d += 1.4 * orilla; // las orillas del arroyo, con la piedra descubierta
  d += 0.6 * pavimento(x, z);
  d *= 1 - 0.75 * c.fondo; // el fondo es arena
  d *= 1 - 0.7 * enMonticulo(x, z); // bajo las matas, tierra fina
  return d;
}

// --- La textura de la grava ---------------------------------------------------------------
// Un canvas de 1024 px que cubre 2 m de suelo (2 mm por píxel) y se repite sin costura.
//   map (color): el fondo es un gris neutro con grano (se tiñe con el color de la tierra de
//     cada vértice) y encima van las piedritas con su color de verdad.
//   bumpMap: R = altura (las piedritas sobresalen); G = arena fina, para donde no hay grava;
//     B = máscara de piedritas.
export const METROS_POR_TEXTURA = 2;
export const GRIS_FONDO = 200; // el gris del fondo del map (sRGB); el shader lo divide

function crearTexturas(semilla = 7) {
  const N = 1024;
  const azar = azarConSemilla(semilla);
  const hacer = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const lienzoColor = hacer(), lienzoAlto = hacer();
  const cc = lienzoColor.getContext('2d'), ca = lienzoAlto.getContext('2d');

  // Ruido que se repite: rejilla que da la vuelta.
  const rejilla = (celdas, s) => {
    const val = new Float32Array(celdas * celdas);
    const az = azarConSemilla(s);
    for (let i = 0; i < val.length; i++) val[i] = az();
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
  const r8 = rejilla(8, 3), r32 = rejilla(32, 5), r128 = rejilla(128, 9), a64 = rejilla(64, 13), a256 = rejilla(256, 17);
  const imgC = cc.createImageData(N, N), imgA = ca.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4;
    // Fondo: tierra con grano fino de arena.
    let k = 1 + 0.07 * (r8(u, v) - 0.5) + 0.08 * (r32(u, v) - 0.5) + 0.08 * (r128(u, v) - 0.5) + (azar() - 0.5) * 0.16;
    const g = GRIS_FONDO * k;
    imgC.data[i] = g * 1.01; imgC.data[i + 1] = g; imgC.data[i + 2] = g * 0.98; imgC.data[i + 3] = 255;
    // Arena fina (canal G): grano de 1 a 2 píxeles y ondas suaves.
    const arena = 0.5 + 0.18 * (a64(u, v) - 0.5) + 0.25 * (a256(u, v) - 0.5) + (azar() - 0.5) * 0.3;
    imgA.data[i] = 110 + 30 * (r32(u, v) - 0.5) + 20 * (r128(u, v) - 0.5);
    imgA.data[i + 1] = Math.max(0, Math.min(255, arena * 255));
    imgA.data[i + 2] = 0;
    imgA.data[i + 3] = 255;
  }
  cc.putImageData(imgC, 0, 0);
  ca.putImageData(imgA, 0, 0);

  // Las piedritas: muchas chiquitas y pocas grandes. Colores de la grava volcánica de los
  // Tucson Mountains (fotos s-a-*): pardo oscuro con barniz, rojizo, gris morado, claro.
  const PALETA = [
    [0.2, ['#56483f', '#4a3f39', '#5f5047', '#504640']], // con barniz, oscuras
    [0.24, ['#7d5a58', '#8a5f52', '#6e4a48', '#94695a']], // morado y rojizo (riolita, andesita)
    [0.3, ['#8b8783', '#7a7673', '#9a958c', '#86807a']], // grises
    [0.26, ['#d2c9bb', '#c2b4a0', '#e0d8cc', '#b8a690']], // claras (cuarzo, toba)
  ];
  const elegir = () => {
    let z = azar();
    for (const [p, colores] of PALETA) { if (z < p) return colores[Math.floor(azar() * colores.length)]; z -= p; }
    return PALETA[0][1][0];
  };
  const piedritas = [];
  // Tamaño en píxeles (radio): de 1 a 13 px, o sea de 2 mm a 2.6 cm de ancho.
  for (let i = 0; i < 52000; i++) piedritas.push({ r: 0.6 + azar() * 1.3 });
  for (let i = 0; i < 9000; i++) piedritas.push({ r: 1.8 + azar() * 1.8 });
  for (let i = 0; i < 900; i++) piedritas.push({ r: 3.5 + azar() * 2.5 });
  // Se reparten a manchones: más apretadas en unas partes (ruido), como en el suelo de verdad.
  const manchas = rejilla(6, 23);
  for (const p of piedritas) {
    for (let t = 0; t < 8; t++) {
      p.x = azar() * N; p.y = azar() * N;
      if (azar() < 0.25 + 0.95 * manchas(p.x / N, p.y / N)) break;
    }
    p.color = elegir();
    p.giro = azar() * Math.PI * 2;
    p.alarga = 0.6 + azar() * 0.4;
    p.lados = 5 + Math.floor(azar() * 4);
    p.radios = Array.from({ length: p.lados }, () => 0.75 + azar() * 0.35);
  }
  piedritas.sort((a, b) => b.r - a.r); // las grandes primero: las chicas quedan encima (grava suelta)
  const forma = (ctx, p, ox, oy, escala = 1) => {
    ctx.beginPath();
    for (let k = 0; k < p.lados; k++) {
      const a = (k / p.lados) * Math.PI * 2;
      const rr = p.r * p.radios[k] * escala;
      const lx = Math.cos(a) * rr, ly = Math.sin(a) * rr * p.alarga;
      const x = p.x + ox + lx * Math.cos(p.giro) - ly * Math.sin(p.giro);
      const y = p.y + oy + lx * Math.sin(p.giro) + ly * Math.cos(p.giro);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };
  // Se dibuja también del otro lado si toca un borde, para que la textura no tenga costura.
  const copias = (p) => {
    const m = p.r * 1.6 + 2, r = [];
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      if (p.x + ox < -m || p.x + ox > N + m || p.y + oy < -m || p.y + oy > N + m) continue;
      r.push([ox, oy]);
    }
    return r;
  };
  for (const p of piedritas) {
    for (const [ox, oy] of copias(p)) {
      // Una sombrita alrededor (la tierra se oscurece donde la piedra la tapa del cielo).
      if (p.r > 1.5) {
        cc.fillStyle = 'rgba(80, 65, 55, 0.2)';
        forma(cc, p, ox + 0.5, oy + 0.8, 1.0);
        cc.fill();
      }
      cc.fillStyle = p.color;
      forma(cc, p, ox, oy);
      cc.fill();
      // Un poco más clara arriba y más oscura abajo, sin dirección marcada: el bump hace la luz.
      // Altura: un domo; máscara en B.
      const alto = Math.min(255, 160 + p.r * 14);
      ca.fillStyle = `rgb(${alto * 0.85}, 128, 255)`;
      forma(ca, p, ox, oy);
      ca.fill();
      if (p.r > 1.4) {
        ca.fillStyle = `rgb(${alto}, 128, 255)`;
        forma(ca, p, ox, oy, 0.6);
        ca.fill();
      }
    }
  }
  const color = new THREE.CanvasTexture(lienzoColor);
  color.colorSpace = THREE.SRGBColorSpace;
  const alto = new THREE.CanvasTexture(lienzoAlto);
  for (const t of [color, alto]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.generateMipmaps = true;
  }
  return { color, alto };
}

// --- Las piedras sueltas -------------------------------------------------------------------

// Parte cada triángulo en cuatro (sin índice: tres vértices por triángulo).
function partir(posiciones) {
  const q = [];
  for (let t = 0; t < posiciones.length; t += 9) {
    const a = posiciones.slice(t, t + 3), b = posiciones.slice(t + 3, t + 6), c = posiciones.slice(t + 6, t + 9);
    const m = (u, w) => [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2, (u[2] + w[2]) / 2];
    const ab = m(a, b), bc = m(b, c), ca = m(c, a);
    q.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca);
  }
  return q;
}

// Desgaste: cada vértice se acerca al promedio de sus vecinos. Redondea las aristas y las
// puntas, y deja casi planas las caras grandes (las lajas siguen siendo lajas).
function alisar(geo, vueltas, lambda = 0.5) {
  const p = geo.attributes.position.array, idx = geo.index.array, n = geo.attributes.position.count;
  const vecinos = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    vecinos[a].add(b).add(c); vecinos[b].add(a).add(c); vecinos[c].add(a).add(b);
  }
  const nuevo = new Float32Array(p.length);
  for (let v = 0; v < vueltas; v++) {
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0, z = 0;
      for (const j of vecinos[i]) { x += p[j * 3]; y += p[j * 3 + 1]; z += p[j * 3 + 2]; }
      const k = vecinos[i].size || 1;
      nuevo[i * 3] = p[i * 3] + lambda * (x / k - p[i * 3]);
      nuevo[i * 3 + 1] = p[i * 3 + 1] + lambda * (y / k - p[i * 3 + 1]);
      nuevo[i * 3 + 2] = p[i * 3 + 2] + lambda * (z / k - p[i * 3 + 2]);
    }
    p.set(nuevo);
  }
}

// La forma de una piedra de radio ~1, antes de hacerla malla: puntos en un elipsoide, cortados
// con planos de fractura (caras planas, como los fragmentos de roca volcánica de la ladera).
// De la misma forma salen dos mallas, una fina para cerca y otra gruesa para lejos.
function formaDePiedra(azar, { puntos = 14, cortes = 4, plana = 0.6 }) {
  const r = new THREE.Vector3(1, plana * (0.85 + azar() * 0.3), 0.7 + azar() * 0.3);
  const ps = [];
  for (let i = 0; i < puntos; i++) {
    const u = azar() * 2 - 1, a = azar() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const f = 0.9 + azar() * 0.2;
    ps.push(new THREE.Vector3(s * Math.cos(a) * f, u * f, s * Math.sin(a) * f).multiply(r));
  }
  const planos = [];
  for (let k = 0; k < cortes; k++) {
    const n = new THREE.Vector3(azar() - 0.5, (azar() - 0.3) * 0.9, azar() - 0.5).normalize();
    const borde = Math.sqrt((n.x * r.x) ** 2 + (n.y * r.y) ** 2 + (n.z * r.z) ** 2);
    planos.push({ n, d: borde * (0.55 + azar() * 0.3), fresca: azar() < 0.5 });
  }
  for (const p of ps) for (const { n, d } of planos) {
    const fuera = p.dot(n) - d;
    if (fuera > 0) p.addScaledVector(n, -fuera);
  }
  return { ps, planos, r, sem: azar() * 50 };
}

// La malla de una forma. `partes`: cuántas veces se parte cada triángulo (0, 1 o 2). Con 0 queda
// la envolvente sola, con las normales suaves salvo en las fracturas; con 1 o 2 se redondea por
// el desgaste y se le pone un relieve suave de ruido. El color va por vértice y es un gris que
// multiplica el color de cada instancia: la fractura fresca más clara, y abajo el polvo de la
// tierra, más claro y rosado. El barniz, las manchas y el grano los pone el material.
function mallaDePiedra({ ps, planos, r, sem }, partes, { tierra = null, base = '#ffffff', desgaste = partes } = {}) {
  const env = new ConvexGeometry(ps);
  let pos = Array.from(env.attributes.position.array);
  env.dispose();
  for (let k = 0; k < partes; k++) pos = partir(pos);
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g = mergeVertices(g, 1e-5);
  if (partes > 0) {
    if (desgaste > 0) alisar(g, desgaste, 0.2); // poco: las de ladera son subangulosas, no cantos de río (Kendry vio cantos rodados con 0.45)
    // Relieve: ruido hacia afuera (los vértices compartidos se mueven igual).
    const p = g.attributes.position;
    const v = new THREE.Vector3(), fuera = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      fuera.copy(v).divide(r).normalize();
      const n = fbm(v.x * 2.4 + sem + v.y * 1.3, v.z * 2.4 - v.y * 1.9, 3) * 0.07
        + fbm(v.x * 6.1 - sem, v.z * 6.1 + v.y * 4.7, 2) * 0.025;
      v.addScaledVector(fuera, n);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
  } else {
    // Pocas caras: normales suaves en los ángulos chicos, quiebre en las fracturas.
    g = toCreasedNormals(g.toNonIndexed(), THREE.MathUtils.degToRad(55));
  }
  const P = g.attributes.position, N = g.attributes.normal;
  const polvo = tierra ? new THREE.Color(tierra) : new THREE.Color(1.16, 1.06, 0.97);
  const col = new Float32Array(P.count * 3);
  const c = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3();
  const blanco = new THREE.Color(1, 1, 1), fresco = new THREE.Color(1.1, 1.06, 1.0), k = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
    c.set(base);
    // La fractura fresca, sin barniz: más clara y un poco más cálida.
    let fresca = 0;
    for (const q of planos) if (q.fresca) fresca = Math.max(fresca, suave(0.85, 0.97, q.n.dot(n)));
    c.multiply(k.copy(blanco).lerp(fresco, fresca * 0.8));
    // Manchas grandes, más o menos claras.
    c.multiplyScalar(0.9 + 0.2 * ruido(v.x * 2.2 + sem, v.z * 2.2 + v.y * 1.6));
    // Abajo, el polvo de la tierra: casi todo queda enterrado; lo que asoma se ve empolvado.
    c.lerp(polvo, suave(0.05, -0.5, v.y / r.y) * 0.7);
    c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // Puntos para revisar el contacto con el suelo: vértices, mitades de aristas y centros.
  const muestra = [];
  const tri = g.index ? g.index.array : null;
  const cuantos = tri ? tri.length : P.count;
  for (let t = 0; t < cuantos; t += 3) {
    const w = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(P, tri ? tri[t + k] : t + k));
    muestra.push(...w, w[0].clone().add(w[1]).multiplyScalar(0.5), w[1].clone().add(w[2]).multiplyScalar(0.5),
      w[2].clone().add(w[0]).multiplyScalar(0.5), w[0].clone().add(w[1]).add(w[2]).multiplyScalar(1 / 3));
  }
  g.userData.muestra = muestra;
  g.computeBoundingSphere();
  return g;
}

// Una piedra suelta (la usa también la página de prueba para las del rincón).
export function geometriaDePiedra(azar, { puntos = 14, cortes = 4, partes = 0, plana = 0.6, base = '#ffffff', tierra = null, desgaste = partes } = {}) {
  return mallaDePiedra(formaDePiedra(azar, { puntos, cortes, plana }), partes, { tierra, base, desgaste });
}

// Los colores de las piedras sueltas (s-a-suelo-javelina-grava-y-piedras, s-a-javelina-lajas):
// el pardo grisáceo del basalto y la andesita, el rosado y morado de la riolita, el tostado de
// la toba, alguna oscura de barniz (parda, no negra) y alguna clara de cuarzo o toba blanca.
// Ningún gris puro: todos tiran a cálidos.
const COLORES_PIEDRA = [
  [0.28, ['#8f877f', '#867d77', '#9a9087']], // pardo grisáceas
  [0.24, ['#8c6a63', '#977062', '#80615c']], // riolita rosada y morada
  [0.24, ['#a8927c', '#b39d86', '#9b836d']], // tostadas
  [0.14, ['#715f53', '#69584c']], // con barniz
  [0.10, ['#c6bcad', '#cdc3b3', '#bbaf9e']], // claras
];
function colorDePiedra(azar) {
  let z = azar();
  for (const [p, c] of COLORES_PIEDRA) { if (z < p) return c[Math.floor(azar() * c.length)]; z -= p; }
  return COLORES_PIEDRA[0][1][0];
}

const CLASES = {
  // radio mínimo y máximo (m), puntos y cortes de la forma, partes de la malla [cerca, lejos] y
  // hasta qué distancia de la cámara va la de cerca, variantes, cuánto se hunde (del alto).
  grava: { n: 1200, r: [0.008, 0.026], puntos: 8, cortes: 2, partes: [0, 0], cerca: 0, variantes: 6, hundir: [0.45, 0.7], distancia: 11 },
  media: { n: 700, r: [0.026, 0.075], puntos: 14, cortes: 4, partes: [1, 0], cerca: 2.8, variantes: 6, hundir: [0.4, 0.65], distancia: 22 },
  grande: { n: 140, r: [0.075, 0.22], puntos: 16, cortes: 6, partes: [2, 0], cerca: 3.0, variantes: 6, hundir: [0.35, 0.6], distancia: 40 },
};
// Desde dónde se mira: la cámara de la prueba y la de la vista (?ojo=0.54,1.21,3.08).
const OJOS = [{ x: -1.55, z: 4.1 }, { x: 0.54, z: 3.08 }];
const aLosOjos = (x, z) => Math.min(...OJOS.map((o) => Math.hypot(x - o.x, z - o.z)));

// El material de las piedras sueltas: Lambert con sombreado suave y, en el shader, lo que la
// malla no alcanza a tener: el barniz del desierto (pardo oscuro, a manchones, en lo que mira
// arriba), manchas, el grano de la roca con alguna pinta clara, y un relieve fino. Todo con
// ruido en las coordenadas de la piedra, corrido por instancia para que no se repita.
const GLSL_RUIDO = `
float hashP(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruidoP(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hashP(i), hashP(i + vec3(1, 0, 0)), f.x), mix(hashP(i + vec3(0, 1, 0)), hashP(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hashP(i + vec3(0, 0, 1)), hashP(i + vec3(1, 0, 1)), f.x), mix(hashP(i + vec3(0, 1, 1)), hashP(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbmP(vec3 p) { return ruidoP(p) * 0.55 + ruidoP(p * 2.13 + 3.1) * 0.3 + ruidoP(p * 4.37 - 1.7) * 0.15; }
`;
function materialDePiedra() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  // La sombra se calcula con las caras de atrás: con normales suaves, las de adelante se dan
  // sombra a sí mismas en el borde de la luz y salen rayas (acné de sombra).
  mat.shadowSide = THREE.BackSide;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
varying vec3 vLocal; varying vec3 vSem; varying float vArriba; varying float vRadio;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vLocal = position;
#ifdef USE_INSTANCING
vSem = instanceMatrix[3].xyz * 7.31;
vRadio = length(instanceMatrix[0].xyz);
vArriba = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal).y;
#else
vSem = vec3(0.0); vRadio = 1.0;
vArriba = normalize(mat3(modelMatrix) * objectNormal).y;
#endif`);
    sh.fragmentShader = `varying vec3 vLocal; varying vec3 vSem; varying float vArriba; varying float vRadio;
${GLSL_RUIDO}` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float manchas = fbmP(vLocal * 2.6 + vSem);
  float grano = ruidoP(vLocal * 26.0 + vSem * 1.7);
  float pintas = ruidoP(vLocal * 34.0 - vSem);
  vec3 c = diffuseColor.rgb;
  c *= 0.84 + 0.32 * manchas;
  // Barniz: pardo rojizo oscuro, en lo de arriba y a manchones.
  float barniz = smoothstep(-0.05, 0.75, vArriba + 0.9 * (manchas - 0.5)) * smoothstep(0.3, 0.6, fbmP(vLocal * 1.7 - vSem * 0.5));
  c = mix(c, c * vec3(0.6, 0.5, 0.43), barniz * 0.55);
  c *= 0.9 + 0.2 * grano;
  // Pintas claras (feldespato, cuarzo) y algún punto oscuro.
  c = mix(c, c * 1.35 + 0.04, smoothstep(0.80, 0.9, pintas) * 0.5);
  c *= 1.0 - 0.22 * smoothstep(0.8, 0.9, ruidoP(vLocal * 29.0 + vSem * 2.3));
  diffuseColor.rgb = c;
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  // Relieve fino: la altura en metros, de ruido; la normal se tuerce según cómo cambia en pantalla.
  float h = (fbmP(vLocal * 5.0 + vSem) * 0.03 + ruidoP(vLocal * 18.0 + vSem) * 0.012) * vRadio;
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  // De canto, las diferencias por píxel se disparan y el relieve sale en rayas: ahí se apaga.
  grad *= smoothstep(0.2, 0.55, abs(dot(normal, normalize(vViewPosition))));
  normal = normalize(abs(det) * normal - grad);
}`);
  };
  return mat;
}

// Hunde una piedra hasta que todo su contorno quede bajo el suelo. Devuelve cuánto le falta
// (negativo: ya está). Trabaja con los puntos de muestra ya puestos en el mundo.
const SECTORES = 10;
function contacto(puntos, cx, cz) {
  // Por sector alrededor del centro, la parte de afuera (el contorno visto desde arriba).
  const rmax = new Float32Array(SECTORES);
  const sec = new Int8Array(puntos.length);
  const rad = new Float32Array(puntos.length);
  for (let i = 0; i < puntos.length; i++) {
    const p = puntos[i];
    const dx = p.x - cx, dz = p.z - cz;
    const s = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (2 * Math.PI)) * SECTORES) % SECTORES;
    sec[i] = s; rad[i] = Math.hypot(dx, dz);
    if (rad[i] > rmax[s]) rmax[s] = rad[i];
  }
  // Lo más bajo del contorno en cada sector, respecto del suelo; el peor sector manda.
  const minimo = new Float32Array(SECTORES).fill(Infinity);
  for (let i = 0; i < puntos.length; i++) {
    const s = sec[i];
    if (rad[i] < 0.6 * rmax[s]) continue;
    const p = puntos[i];
    const d = p.y - alturaDelSuelo(p.x, p.z);
    if (d < minimo[s]) minimo[s] = d;
  }
  let peor = -Infinity;
  for (let s = 0; s < SECTORES; s++) if (minimo[s] !== Infinity && minimo[s] > peor) peor = minimo[s];
  return peor;
}

function colocarPiedras(azar, geos, evitar, pies) {
  const lista = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qn = new THREE.Quaternion(), e = new THREE.Euler();
  const arriba = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), esc = new THREE.Vector3(), pos = new THREE.Vector3();
  const grandes = [];
  const camara = { x: -1.55, z: 4.1 };
  const libreDe = (x, z, r) => !evitar.some(([ex, ez, er]) => Math.hypot(x - ex, z - ez) < er + r);
  const poner = (clase, x, z, radio) => {
    const C = CLASES[clase];
    const variante = Math.floor(azar() * C.variantes);
    const lod = aLosOjos(x, z) < C.cerca ? 'cerca' : 'lejos';
    const geo = geos[clase][variante][lod];
    normalDelSuelo(x, z, 0.06, nrm);
    qn.setFromUnitVectors(arriba, nrm);
    e.set((azar() - 0.5) * 0.35, azar() * Math.PI * 2, (azar() - 0.5) * 0.35);
    q.setFromEuler(e).premultiply(qn);
    esc.set(radio * (0.9 + azar() * 0.2), radio * (0.85 + azar() * 0.3), radio * (0.9 + azar() * 0.2));
    pos.set(x, alturaDelSuelo(x, z), z);
    m.compose(pos, q, esc);
    // Los puntos en el mundo; cuánto mide de alto, y cuánto hay que hundirla.
    const pts = geo.userData.muestra.map((p) => p.clone().applyMatrix4(m));
    let ymin = Infinity, ymax = -Infinity;
    for (const p of pts) { ymin = Math.min(ymin, p.y); ymax = Math.max(ymax, p.y); }
    const alto = ymax - ymin;
    const quiero = (C.hundir[0] + azar() * (C.hundir[1] - C.hundir[0])) * alto; // medio enterrada
    // Lo que le falta al contorno para quedar bajo el suelo, con 15 % del alto (o 3 mm) de margen.
    const falta = contacto(pts, x, z) + Math.max(0.003, 0.15 * alto);
    // Con el centro en el suelo ya está enterrada (pos.y - ymin); se baja o se sube hasta lo que
    // se quiere, pero nunca tan arriba que el contorno salga del suelo.
    pos.y -= Math.max(falta, quiero - (pos.y - ymin));
    m.compose(pos, q, esc);
    const color = new THREE.Color(colorDePiedra(azar)).multiplyScalar(0.9 + azar() * 0.2);
    lista.push({ clase, variante, lod, matriz: m.clone(), color, x, z, radio });
    return true;
  };
  // Las grandes primero, separadas entre sí.
  const intentos = (clase) => {
    const C = CLASES[clase];
    let puestas = 0;
    for (let t = 0; t < C.n * 40 && puestas < C.n; t++) {
      // En el abanico de la cámara (rumbos -20° a 70°) y en el rincón.
      let x, z;
      if (azar() < 0.8) {
        const rumbo = THREE.MathUtils.degToRad(-20 + azar() * 90);
        const d = Math.sqrt(2.2 * 2.2 + azar() * (C.distancia ** 2 - 2.2 * 2.2));
        x = camara.x + Math.sin(rumbo) * d; z = camara.z - Math.cos(rumbo) * d;
      } else {
        x = RINCON.x + (azar() - 0.5) * 9; z = RINCON.z + (azar() - 0.5) * 8;
      }
      // Más ralas lejos: allá no se distinguen y gastan triángulos.
      const dCam = Math.hypot(x - camara.x, z - camara.z);
      const pLejos = 1 / (1 + Math.max(0, dCam - 6) * 0.12);
      if (azar() * 3.2 > densidad(x, z) * pLejos) continue;
      const tam = C.r[0] * Math.pow(C.r[1] / C.r[0], Math.pow(azar(), 1.6)); // más chicas que grandes
      if (!libreDe(x, z, tam)) continue;
      if (clase !== 'grava' && grandes.some((g) => Math.hypot(g.x - x, g.z - z) < (g.r + tam) * 1.05)) continue;
      poner(clase, x, z, tam);
      if (clase !== 'grava') grandes.push({ x, z, r: tam });
      puestas++;
      // Al pie de las grandes se junta grava y piedras partidas.
      if (clase === 'grande') {
        const k = 3 + Math.floor(azar() * 5);
        for (let j = 0; j < k; j++) {
          const a = azar() * Math.PI * 2, rr = tam * (1.05 + azar() * 0.8);
          const gx = x + Math.cos(a) * rr, gz = z + Math.sin(a) * rr;
          const cl = azar() < 0.3 ? 'media' : 'grava';
          const r = cl === 'media' ? CLASES.media.r[0] * (1 + azar() * 1.2) : CLASES.grava.r[0] * (1 + azar() * 2);
          if (libreDe(gx, gz, r)) { poner(cl, gx, gz, r); lista[lista.length - 1].extra = true; }
        }
      }
    }
  };
  intentos('grande');
  // Al pie de las piedras grandes de la escena (el rincón y las sueltas): las piedras que se han
  // ido partiendo y rodando, y la grava que se junta contra ellas.
  for (const [px, pz, pr] of pies) {
    const k = Math.round(6 + pr * 22);
    for (let j = 0; j < k; j++) {
      const a = azar() * Math.PI * 2, rr = pr * (1.0 + azar() * 0.7);
      const gx = px + Math.cos(a) * rr, gz = pz + Math.sin(a) * rr;
      const cl = azar() < 0.35 ? 'media' : 'grava';
      const r = cl === 'media' ? CLASES.media.r[0] * (1 + azar() * 1.6) : CLASES.grava.r[0] * (1 + azar() * 2);
      if (libreDe(gx, gz, r)) { poner(cl, gx, gz, r); lista[lista.length - 1].extra = true; }
    }
  }
  intentos('media');
  intentos('grava');
  return lista;
}

// --- Pastos y hojarasca --------------------------------------------------------------------

// Una macolla de pasto seco: hojas finas que salen de un punto y se abren y se doblan.
function geometriaDeMacolla(azar, hojas = 14) {
  const pos = [], col = [];
  const base = new THREE.Color('#a8946f'), punta = new THREE.Color('#ebe1c4');
  for (let i = 0; i < hojas; i++) {
    const a = azar() * Math.PI * 2;
    const abre = 0.1 + Math.pow(azar(), 0.7) * 0.75; // cuánto se abre la hoja: en fuente
    const largo = (0.13 + azar() * 0.2) * (1.15 - 0.4 * abre);
    const w0 = 0.0025 + azar() * 0.0015;
    const ox = Math.cos(a) * 0.02 * azar(), oz = Math.sin(a) * 0.02 * azar();
    const dir = (t, inclina) => new THREE.Vector3(Math.cos(a) * Math.sin(inclina) * t, Math.cos(inclina) * t, Math.sin(a) * Math.sin(inclina) * t);
    const p0 = new THREE.Vector3(ox, -0.01, oz);
    const p1 = p0.clone().add(dir(largo * 0.55, abre));
    const p2 = p1.clone().add(dir(largo * 0.45, abre + 0.25 + azar() * 0.45));
    const lado = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const q = (p, w) => [p.clone().addScaledVector(lado, w), p.clone().addScaledVector(lado, -w)];
    const [a0, b0] = q(p0, w0), [a1, b1] = q(p1, w0 * 0.7);
    const tri = (...vs) => { for (const [v, t] of vs) { pos.push(v.x, v.y, v.z); const c = base.clone().lerp(punta, t); col.push(c.r, c.g, c.b); } };
    tri([a0, 0], [b0, 0], [a1, 0.55]);
    tri([b0, 0], [b1, 0.55], [a1, 0.55]);
    tri([a1, 0.55], [b1, 0.55], [p2, 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  // Las normales de un pasto fino apuntan más arriba: así no se ve negro por un lado.
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)).lerp(new THREE.Vector3(0, 1, 0), 0.75).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function geometriaDeHoja() {
  // Un trocito de hoja seca o ramita: dos triángulos casi planos.
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.2, 0.5, 0, -0.15, 0.4, 0.02, 0.2, -0.5, 0, -0.2, 0.4, 0.02, 0.2, -0.45, 0.01, 0.18], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(18).fill(1), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  return g;
}

// --- La malla del suelo --------------------------------------------------------------------

// Coordenadas de un eje: más juntas cerca del centro, más separadas lejos.
function eje(centro, hacia, largo, pasos, paso0) {
  const a = Math.min(1, (paso0 * pasos) / largo);
  const r = [];
  for (let i = 1; i <= pasos; i++) { const t = i / pasos; r.push(centro + hacia * largo * (a * t + (1 - a) * t * t * t)); }
  return r;
}

// Los colores de la tierra (de las fotos s-a-*, ver referencias-suelo.md).
export const COLORES_SUELO = {
  tierra: '#ae9c88', // la tierra de la ladera, entre la grava: tostado grisáceo, algo rosado
  rojiza: '#a08070', // manchas más rojas (s-a-grava-rojiza-de-cerca)
  pavimento: '#8a7b6e', // grava apretada con barniz
  arena: '#bea98b', // el fondo del arroyo: arena gruesa lavada, un poco más clara y cálida
  fina: '#b4a28c', // la tierra fina de los montículos
};

export function crearSuelo({ evitar = [], pies = [], calidad = 1 } = {}) {
  const azar = azarConSemilla(2211);
  const grupo = new THREE.Group();
  grupo.name = 'suelo';

  // Las piedras primero: el suelo se oscurece un poco a su alrededor.
  const geos = {};
  const azarGeo = azarConSemilla(77);
  for (const [clase, C] of Object.entries(CLASES)) {
    geos[clase] = Array.from({ length: C.variantes }, () => {
      const forma = formaDePiedra(azarGeo, { puntos: C.puntos, cortes: C.cortes, plana: 0.32 + azarGeo() * 0.3 });
      const lejos = mallaDePiedra(forma, C.partes[1]);
      return { lejos, cerca: C.partes[0] === C.partes[1] ? lejos : mallaDePiedra(forma, C.partes[0]) };
    });
  }
  const piedras = colocarPiedras(azar, geos, evitar, pies);

  // Rejilla de piedras para buscar cerca (celdas de 0.5 m).
  const celdas = new Map();
  for (const p of piedras) if (p.clase !== 'grava') {
    const k = `${Math.floor(p.x * 2)},${Math.floor(p.z * 2)}`;
    if (!celdas.has(k)) celdas.set(k, []);
    celdas.get(k).push(p);
  }
  const sombraDePiedras = (x, z) => {
    let s = 0;
    const cx = Math.floor(x * 2), cz = Math.floor(z * 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of celdas.get(`${cx + i},${cz + j}`) || []) {
      const d = Math.hypot(x - p.x, z - p.z) / (p.radio * 2.2);
      if (d < 1) s = Math.max(s, (1 - d) * (p.clase === 'grande' ? 0.35 : 0.2));
    }
    // Al pie de las piedras grandes de la escena, la tierra recibe menos cielo: más oscura en un
    // anillo pegado a la piedra. Sin esto el pie se ve como una orla clara.
    for (const [px, pz, pr] of pies) {
      const d = (Math.hypot(x - px, z - pz) - pr * 0.75) / (pr * 0.55 + 0.12);
      if (d < 1) s = Math.max(s, 0.42 * (1 - Math.max(0, d)) ** 1.5);
    }
    return s;
  };

  // La malla: centro en el rincón, fina donde mira la cámara.
  const xs = [...eje(0.8, -1, 45, Math.round(92 * calidad), 0.075).reverse(), 0.8, ...eje(0.8, 1, 45, Math.round(92 * calidad), 0.075)];
  const zs = [...eje(-1.2, -1, 70, Math.round(120 * calidad), 0.075).reverse(), -1.2, ...eje(-1.2, 1, 13, Math.round(26 * calidad), 0.075)];
  const nx = xs.length, nz = zs.length;
  const posicion = new Float32Array(nx * nz * 3), normal = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
  const tinte = new Float32Array(nx * nz * 3), grava = new Float32Array(nx * nz), mezcla = new Float32Array(nx * nz);
  const C = Object.fromEntries(Object.entries(COLORES_SUELO).map(([k, v]) => [k, new THREE.Color(v)]));
  const c = new THREE.Color(), n = new THREE.Vector3();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j], k = j * nx + i;
    posicion[k * 3] = x; posicion[k * 3 + 1] = alturaDelSuelo(x, z); posicion[k * 3 + 2] = z;
    normalDelSuelo(x, z, 0.05, n).toArray(normal, k * 3);
    uv[k * 2] = x / METROS_POR_TEXTURA; uv[k * 2 + 1] = -z / METROS_POR_TEXTURA;
    // Color de la tierra, a varias escalas.
    const cauce = enElCauce(x, z);
    const pav = pavimento(x, z);
    const mont = enMonticulo(x, z);
    c.copy(C.tierra);
    c.lerp(C.rojiza, suave(0.0, 0.5, fbm(x * 0.09 - 5, z * 0.09 + 2, 3)) * 0.8);
    c.lerp(C.pavimento, pav * 0.75);
    // Manchas claras de polvo y oscuras de tierra húmeda o costra, de 3 a 6 m.
    c.multiplyScalar(1 + 0.1 * fbm(x * 0.22 - 13, z * 0.22 + 8, 2));
    c.lerp(C.fina, mont * 0.5);
    c.lerp(C.arena, cauce.fondo * 0.8);
    // Orilla del arroyo: la tierra cortada, más rojiza y oscura.
    const orilla = Math.exp(-(((cauce.d - cauce.ancho - TALUD * 0.5) / 0.22) ** 2)) * (1 - cauce.fondo);
    c.lerp(C.rojiza, orilla * 0.5);
    // Variación fina y media del brillo.
    c.multiplyScalar(1 + 0.09 * fbm(x * 0.7 + 30, z * 0.7, 3) + 0.05 * fbm(x * 2.5, z * 2.5, 2));
    c.multiplyScalar(1 - sombraDePiedras(x, z));
    c.toArray(tinte, k * 3);
    // Cuánta grava: mucha en el pavimento, en las orillas y en el rincón; poca en la arena del
    // fondo y en la tierra fina de los montículos.
    const dR = Math.hypot(x - RINCON.x, z - RINCON.z);
    let g = 0.55 + 0.25 * fbm(x * 0.5 + 7, z * 0.5 - 3, 3) + 0.35 * pav + 0.25 * orilla + 0.2 * Math.exp(-((dR / 3) ** 2));
    g *= 1 - 0.45 * cauce.fondo;
    g *= 1 - 0.4 * mont;
    grava[k] = THREE.MathUtils.clamp(g, 0.08, 1);
    mezcla[k] = suave(-0.2, 0.2, fbm(x * 0.37 + 50, z * 0.37 + 20, 2));
  }
  const indices = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let t = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
    indices[t++] = a; indices[t++] = d; indices[t++] = b;
    indices[t++] = b; indices[t++] = d; indices[t++] = e;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posicion, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('tinte', new THREE.BufferAttribute(tinte, 3));
  geo.setAttribute('grava', new THREE.BufferAttribute(grava, 1));
  geo.setAttribute('mezcla', new THREE.BufferAttribute(mezcla, 1));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingSphere();

  const material = materialDelSuelo(texturas());
  const malla = new THREE.Mesh(geo, material);
  malla.receiveShadow = true;
  malla.name = 'suelo-malla';
  grupo.add(malla);

  // Las piedras, instanciadas por clase y variante. Un solo material.
  const matPiedra = materialDePiedra();
  const instancias = [];
  for (const [clase, C2] of Object.entries(CLASES)) for (let v = 0; v < C2.variantes; v++) for (const lod of ['cerca', 'lejos']) {
    const mias = piedras.filter((p) => p.clase === clase && p.variante === v && p.lod === lod);
    if (!mias.length) continue;
    const geoV = geos[clase][v][lod];
    const im = new THREE.InstancedMesh(geoV, matPiedra, mias.length);
    mias.forEach((p, i) => {
      im.setMatrixAt(i, p.matriz);
      im.setColorAt(i, p.color);
    });
    im.castShadow = clase !== 'grava';
    im.receiveShadow = true;
    im.userData = { clase, variante: v, lod, muestra: geoV.userData.muestra };
    im.name = `piedras-${clase}-${lod}-${v}`;
    instancias.push(im);
    grupo.add(im);
  }

  // Pastos secos y hojarasca: un material para los dos.
  const matPasto = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // Una hoja de pasto es tan fina que la luz la atraviesa: las dos caras se iluminan igual. Sin
  // esto, Lambert le da la vuelta a la normal por detrás y la mitad de las hojas salen negras.
  matPasto.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
#ifdef DOUBLE_SIDED
  normal *= faceDirection;
#endif`);
  };
  const azarP = azarConSemilla(404);
  const macollas = Array.from({ length: 4 }, () => geometriaDeMacolla(azarP, 26 + Math.floor(azarP() * 10)));
  mecer(matPasto); // el viento mece el pasto; la hojarasca, a ras del suelo, no
  const lugaresPasto = [[], [], [], []];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const COLORES_PASTO = ['#ffffff', '#f0ead8', '#e4ddd0', '#f6eccf'];
  for (let i = 0; i < 6000 && lugaresPasto.flat().length < 190; i++) {
    const rumbo = THREE.MathUtils.degToRad(-20 + azarP() * 90);
    const d = 2 + Math.pow(azarP(), 0.8) * 24;
    const x = -1.55 + Math.sin(rumbo) * d, z = 4.1 - Math.cos(rumbo) * d;
    // Donde se guarda la humedad: al pie de las piedras, en las orillas, junto a las matas.
    const cau = enElCauce(x, z);
    const orilla = Math.exp(-(((cau.d - cau.ancho - TALUD) / 0.4) ** 2));
    const junto = sombraDePiedras(x, z) * 3 + orilla + 0.6 * enMonticulo(x, z) + 0.12;
    if (azarP() > junto * (1 - cau.fondo * 0.8)) continue;
    if (evitar.some(([ex, ez, er]) => Math.hypot(x - ex, z - ez) < er)) continue;
    const esc = 0.6 + azarP() * 0.8;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), azarP() * 6.3);
    lugaresPasto[Math.floor(azarP() * 4)].push(m.compose(p.set(x, alturaDelSuelo(x, z), z), q, s.set(esc, esc * (0.8 + azarP() * 0.4), esc)).clone());
  }
  lugaresPasto.forEach((lista, v) => {
    if (!lista.length) return;
    const im = new THREE.InstancedMesh(macollas[v], matPasto, lista.length);
    lista.forEach((mm, i) => { im.setMatrixAt(i, mm); im.setColorAt(i, new THREE.Color(COLORES_PASTO[(i + v) % 4])); });
    im.castShadow = false; im.receiveShadow = true; im.name = `pasto-${v}`; // sin sombra: sus hojas son más finas que la sombra y parpadeaban al correr el día
    grupo.add(im);
  });
  // Hojarasca bajo las matas y en las líneas de resaca del arroyo.
  const hojas = [];
  for (let i = 0; i < 20000 && hojas.length < 1100; i++) {
    let x, z;
    if (azarP() < 0.75) {
      const [mx, mz, mr] = MONTICULOS[Math.floor(azarP() * MONTICULOS.length)];
      const a = azarP() * 6.3, r = mr * Math.sqrt(azarP()) * 1.05;
      x = mx + Math.cos(a) * r; z = mz + Math.sin(a) * r;
    } else {
      z = 6 - azarP() * 22;
      const cc = centroDelCauce(z), lado = azarP() < 0.5 ? -1 : 1;
      x = cc + lado * (anchoDelCauce(z) - 0.05 + (azarP() - 0.5) * 0.12);
    }
    const tam = 0.01 + azarP() * 0.018;
    q.setFromEuler(new THREE.Euler((azarP() - 0.5) * 0.3, azarP() * 6.3, (azarP() - 0.5) * 0.3));
    const tono = ['#a8957c', '#b8a68c', '#9a8a76', '#c4b49a', '#a39078'][Math.floor(azarP() * 5)];
    hojas.push([m.compose(p.set(x, alturaDelSuelo(x, z) - 0.001, z), q, s.set(tam, tam * 0.5, tam)).clone(), tono]);
  }
  const hojarasca = new THREE.InstancedMesh(geometriaDeHoja(), matPasto, hojas.length);
  hojas.forEach(([mm, tono], i) => { hojarasca.setMatrixAt(i, mm); hojarasca.setColorAt(i, new THREE.Color(tono)); });
  hojarasca.receiveShadow = true; hojarasca.name = 'hojarasca';
  grupo.add(hojarasca);

  // El conteo.
  let triangulos = 0;
  const porParte = {};
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    const tri = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
    triangulos += tri;
    const clave = o.name.replace(/-\d+$/, '');
    porParte[clave] = (porParte[clave] || 0) + tri;
  });
  const materiales = new Set();
  grupo.traverse((o) => { if (o.isMesh) materiales.add(o.material); });

  return {
    grupo, malla, instancias, piedras, triangulos, porParte, materiales: materiales.size,
    cuantas: Object.fromEntries(Object.keys(CLASES).map((k) => [k, piedras.filter((pp) => pp.clase === k).length])),
  };
}

// --- El terreno lejano --------------------------------------------------------------------
// La escena tiene debajo un terreno grande y grueso (9 km). Donde está la malla del suelo, ese
// terreno tiene que quedar bien abajo: si no, asoma por el fondo del arroyo y por los canalitos,
// que bajan de la altura base. Y de lejos no puede ser un solo color: manchas de matorral y de
// grava, a escala de decenas de metros, como en s-a-ladera-tucson-mountains. Sin triángulos de más.
export function alturaLejana(x, z) {
  const d = Math.hypot(x - 0.5, z + 4);
  return alturaBase(x, z) - 0.05 - 0.6 * (1 - suave(42, 52, d));
}
// Lo lejano se viste con el mismo material del suelo de detalle (la textura se promedia de lejos
// en el color de la tierra): así no hay costura de color donde termina el detalle, y no se ve liso.
// Las manchas de matorral y de grava van en el tinte, a escala de decenas de metros.
let texturasCompartidas = null;
const texturas = () => texturasCompartidas ??= crearTexturas();
export function vestirTerrenoLejano(geo) {
  const p = geo.attributes.position;
  const tinte = new Float32Array(p.count * 3), grava = new Float32Array(p.count), mezcla = new Float32Array(p.count), uv = new Float32Array(p.count * 2);
  const C = Object.fromEntries(Object.entries(COLORES_SUELO).map(([k, v]) => [k, new THREE.Color(v)]));
  const mata = new THREE.Color('#8e8a72');
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    uv[i * 2] = x / METROS_POR_TEXTURA; uv[i * 2 + 1] = -z / METROS_POR_TEXTURA;
    c.copy(C.tierra);
    c.lerp(C.rojiza, suave(0.0, 0.5, fbm(x * 0.02 - 5, z * 0.02 + 2, 3)) * 0.6);
    c.lerp(mata, suave(-0.1, 0.45, fbm(x * 0.03 + 4, z * 0.03 - 9, 4)) * 0.5);
    c.lerp(C.pavimento, suave(0.0, 0.5, fbm(x * 0.012 - 7, z * 0.012 + 3, 3)) * 0.5);
    c.multiplyScalar(0.94 + 0.1 * fbm(x * 0.1, z * 0.1, 2));
    c.toArray(tinte, i * 3);
    grava[i] = 0.6 + 0.25 * fbm(x * 0.05 + 7, z * 0.05 - 3, 2);
    mezcla[i] = suave(-0.2, 0.2, fbm(x * 0.37 + 50, z * 0.37 + 20, 2));
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('tinte', new THREE.BufferAttribute(tinte, 3));
  geo.setAttribute('grava', new THREE.BufferAttribute(grava, 1));
  geo.setAttribute('mezcla', new THREE.BufferAttribute(mezcla, 1));
  return materialDelSuelo(texturas());
}

// El material del suelo: Lambert, con el color armado en el shader:
//   tierra = tinte del vértice × (grano de la textura, o arena fina donde no hay grava)
//   encima, las piedritas de la textura, que se apagan donde hay poca grava.
// La textura se lee dos veces, a dos escalas y girada, y se mezcla a manchones (atributo
// `mezcla`), para que no se vea que se repite.
function materialDelSuelo({ color, alto }) {
  const mat = new THREE.MeshLambertMaterial({ map: color, bumpMap: alto, bumpScale: 2.2 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 tinte; attribute float grava; attribute float mezcla;
varying vec3 vTinte; varying float vGrava; varying float vMezcla;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vTinte = tinte; vGrava = grava; vMezcla = mezcla;`);
    const comun = `
varying vec3 vTinte; varying float vGrava; varying float vMezcla;
vec2 uvDos(vec2 uv) { return mat2(0.8, -0.6, 0.6, 0.8) * uv * 0.613 + vec2(0.37, 0.71); }
`;
    sh.fragmentShader = comun + sh.fragmentShader
      .replace('#include <map_fragment>', `
{
  vec4 t1 = texture2D(map, vMapUv), t2 = texture2D(map, uvDos(vMapUv));
  vec4 b1 = texture2D(bumpMap, vMapUv), b2 = texture2D(bumpMap, uvDos(vMapUv));
  vec4 t = mix(t1, t2, vMezcla), b = mix(b1, b2, vMezcla);
  // De lejos, la grava fina se funde en un color parejo. Ahí entra la misma textura siete veces
  // más grande: sus piedritas pasan a ser piedras de 2 a 7 cm, y el suelo no se ve liso.
  float lejos = smoothstep(4.0, 11.0, length(vViewPosition));
  vec2 uvG = mat2(0.6, 0.8, -0.8, 0.6) * vMapUv * 0.14 + vec2(0.13, 0.52);
  vec4 tG = texture2D(map, uvG), bG = texture2D(bumpMap, uvG);
  t = mix(t, tG, lejos * 0.85); b = mix(b, bG, lejos * 0.85);
  float fondo = ${(Math.pow(GRIS_FONDO / 255, 2.2)).toFixed(4)};
  // Tierra: el grano de la textura donde hay grava; arena fina donde no.
  vec3 grano = mix(vec3(0.82 + 0.36 * b.g), t.rgb / fondo, vGrava);
  vec3 tierra = vTinte * grano;
  float piedrita = smoothstep(0.2, 0.9, b.b) * smoothstep(0.05, 0.6, vGrava);
  float brillo = dot(vTinte, vec3(0.3, 0.5, 0.2)) / 0.34;
  vec3 piedra = t.rgb * clamp(brillo, 0.7, 1.15);
  diffuseColor.rgb *= mix(tierra, piedra, piedrita);
}`)
      .replace('#include <bumpmap_pars_fragment>', `
#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
float alturaSuelo(vec2 uv) {
  float h = mix(texture2D(bumpMap, uv).x, texture2D(bumpMap, uvDos(uv)).x, vMezcla);
  float arena = mix(texture2D(bumpMap, uv).y, texture2D(bumpMap, uvDos(uv)).y, vMezcla);
  return mix(arena * 0.35, h, vGrava);
}
vec2 dHdxy_fwd() {
  vec2 dSTdx = dFdx(vBumpMapUv), dSTdy = dFdy(vBumpMapUv);
  float Hll = bumpScale * alturaSuelo(vBumpMapUv);
  float dBx = bumpScale * alturaSuelo(vBumpMapUv + dSTdx) - Hll;
  float dBy = bumpScale * alturaSuelo(vBumpMapUv + dSTdy) - Hll;
  return vec2(dBx, dBy);
}
vec3 perturbNormalArb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {
  vec3 vSigmaX = normalize(dFdx(surf_pos.xyz));
  vec3 vSigmaY = normalize(dFdy(surf_pos.xyz));
  vec3 vN = surf_norm;
  vec3 R1 = cross(vSigmaY, vN);
  vec3 R2 = cross(vN, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDirection;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
#endif`);
  };
  return mat;
}

// --- La prueba de flotación ---------------------------------------------------------------
// Para cada piedra suelta: sus puntos (vértices, mitades de aristas y centros de las caras) en
// el mundo; alrededor de su centro, en 10 sectores, la parte de afuera (el contorno visto desde
// arriba). En cada sector, lo más bajo de ese contorno tiene que quedar por debajo del suelo.
// Si en algún sector queda por encima, por ahí se vería luz bajo la piedra: falla.
export function comprobarFlotacion(instancias) {
  let revisadas = 0, fallan = 0, peor = -Infinity;
  const m = new THREE.Matrix4(), c = new THREE.Vector3();
  const ejemplos = [];
  for (const im of instancias) {
    const muestra = im.userData.muestra;
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, m);
      c.setFromMatrixPosition(m);
      const pts = muestra.map((p) => p.clone().applyMatrix4(m));
      const d = contacto(pts, c.x, c.z);
      revisadas++;
      if (d > peor) peor = d;
      if (d >= 0) { fallan++; if (ejemplos.length < 5) ejemplos.push({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), sobra: +d.toFixed(4), nombre: im.name }); }
    }
  }
  return { revisadas, fallan, peorMargen: peor, ejemplos };
}
