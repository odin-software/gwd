// La flora del Demo 2, hecha en código. La usa escena.js; la página pruebas/flora/ la muestra sola.
//
// Tres plantas del desierto de Sonora en los Tucson Mountains:
//   - el saguaro (Carnegiea gigantea): una columna con costillas, cúpula arriba y brazos que
//     salen, se doblan y suben;
//   - el palo verde (Parkinsonia microphylla): tronco corto que se abre en ramas verdes, y una
//     copa de ramitas finas casi sin hojas;
//   - la gobernadora (Larrea tridentata): varas finas que salen del suelo en abanico, con las
//     hojitas apretadas en las puntas.
//
// Cada función recibe un `azar` con semilla. Todo lo que decide la forma se saca del azar antes
// de construir, así una misma semilla da la misma planta en cualquier nivel de detalle.
//
// Materiales: tres, compartidos por todas las plantas (materialesDeFlora()):
//   - saguaro: textura de piel con areolas y espinas (map + bumpMap) por colores de vértice;
//   - madera: solo colores de vértice (ramas del palo verde y varas de la gobernadora);
//   - follaje: tarjetas con recorte (alphaTest + alphaToCoverage) y mipmaps propios que
//     conservan el alfa, para que las ramitas no desaparezcan de lejos.
// Medidas en metros; la planta nace en (0, 0, 0) y crece hacia +Y.

import { mecer } from './viento-plantas.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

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

// Ruido de valores en 3D, suave; devuelve más o menos entre -1 y 1.
const ruido3 = (() => {
  const hash = (i, j, k) => {
    let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const suave = (t) => t * t * (3 - 2 * t);
  const valor = (x, y, z) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
    const tx = suave(x - x0), ty = suave(y - y0), tz = suave(z - z0);
    const l = (a, b, t) => a + (b - a) * t;
    const c = (i, j, k) => hash(x0 + i, y0 + j, z0 + k);
    return l(l(l(c(0, 0, 0), c(1, 0, 0), tx), l(c(0, 1, 0), c(1, 1, 0), tx), ty),
      l(l(c(0, 0, 1), c(1, 0, 1), tx), l(c(0, 1, 1), c(1, 1, 1), tx), ty), tz);
  };
  return (x, y, z, octavas = 3) => {
    let r = 0, amp = 0.5, f = 1;
    for (let o = 0; o < octavas; o++) { r += amp * (valor(x * f, y * f, z * f) * 2 - 1); amp *= 0.5; f *= 2.03; }
    return r;
  };
})();

const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suaveEntre = (a, b, x) => { const t = limitar((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// --- Barrer una sección a lo largo de un camino (anillos con centro, radio y largo recorrido).
// perfil(θ) → { m: cuánto del radio, cresta: 0 en el valle, 1 en la cresta }.
// colorear(anillo, θ, cresta, punto) → [r, g, b] lineal (puede pasar de 1: multiplica).
function barrer(anillos, { radial, perfil, uRep = 1, vEscala = 1, colorear, crestas = null }) {
  const n = anillos.length;
  const T = anillos.map((a, i) => anillos[Math.min(n - 1, i + 1)].c.clone().sub(anillos[Math.max(0, i - 1)].c).normalize());
  const N = new THREE.Vector3(1, 0, 0);
  if (Math.abs(T[0].dot(N)) > 0.9) N.set(0, 0, 1);
  const pos = [], uv = [], col = [], idx = [], crestasJ = [];
  const dir = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    N.addScaledVector(T[i], -N.dot(T[i])).normalize(); // transporte paralelo
    const B = new THREE.Vector3().crossVectors(T[i], N);
    const a = anillos[i];
    for (let j = 0; j <= radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      const { m, cresta } = perfil(th);
      dir.copy(N).multiplyScalar(Math.cos(th)).addScaledVector(B, Math.sin(th));
      p.copy(a.c).addScaledVector(dir, a.r * m);
      pos.push(p.x, p.y, p.z);
      uv.push((j / radial) * uRep, a.s * vEscala);
      col.push(...colorear(a, th, cresta, p));
      if (crestas && i === 0 && j < radial && cresta > 0.995) crestasJ.push(j);
    }
  }
  const fila = radial + 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * fila + j, b = a + fila;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // La costura (j = 0 y j = radial) con la misma normal, y la punta mirando hacia afuera.
  const nor = g.attributes.normal;
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = i * fila, b = a + radial;
    if (anillos[i].r < 1e-4) {
      for (let j = 0; j <= radial; j++) nor.setXYZ(a + j, T[i].x, T[i].y, T[i].z);
      continue;
    }
    v.fromBufferAttribute(nor, a).add(w.fromBufferAttribute(nor, b)).normalize();
    nor.setXYZ(a, v.x, v.y, v.z); nor.setXYZ(b, v.x, v.y, v.z);
  }
  // Las crestas: por cada una, su punto y su normal en cada anillo (para poner las espinas).
  if (crestas) {
    const pa = g.attributes.position;
    for (const j of crestasJ) {
      const linea = [];
      for (let i = 0; i < n; i++) {
        if (anillos[i].cupula > 0.85 || anillos[i].r < 1e-3) break;
        const k = i * fila + j;
        linea.push({ p: new THREE.Vector3().fromBufferAttribute(pa, k), n: new THREE.Vector3().fromBufferAttribute(nor, k) });
      }
      if (linea.length > 1) crestas.push(linea);
    }
  }
  return g;
}

// Remuestrea una polilínea a pasos iguales de largo. Devuelve { puntos, largos, total }.
function remuestrear(polilinea, cuantos) {
  const acum = [0];
  for (let i = 1; i < polilinea.length; i++) acum.push(acum[i - 1] + polilinea[i].distanceTo(polilinea[i - 1]));
  const total = acum[acum.length - 1];
  const puntos = [], largos = [];
  let k = 0;
  for (let i = 0; i < cuantos; i++) {
    const s = (i / (cuantos - 1)) * total;
    while (k < acum.length - 2 && acum[k + 1] < s) k++;
    const t = (s - acum[k]) / Math.max(1e-9, acum[k + 1] - acum[k]);
    puntos.push(polilinea[k].clone().lerp(polilinea[k + 1], limitar(t)));
    largos.push(s);
  }
  return { puntos, largos, total };
}

// Cúpula: anillos que cierran el tubo siguiendo la última dirección.
function cupula(ultimo, direccion, radio, alto, pasos, sInicial) {
  const anillos = [];
  for (let k = 1; k <= pasos; k++) {
    const phi = (k / pasos) * Math.PI / 2;
    anillos.push({
      c: ultimo.clone().addScaledVector(direccion, alto * Math.sin(phi)),
      r: k === pasos ? 0 : radio * Math.cos(phi),
      s: sInicial + alto * Math.sin(phi) * 1.3,
      cupula: Math.sin(phi),
    });
  }
  return anillos;
}

// =====================================================================================
// Texturas
// =====================================================================================

// La piel del saguaro: una costilla de ancho (u) por 20 cm de alto (v). La cresta va en el
// centro (u = 0.5) con una fila de areolas cada 2.5 cm, cada una con su mota de fieltro y
// sus espinas en estrella, pálidas; el valle, en los bordes, más oscuro.
let _texSaguaro = null;
function texturaDeSaguaro() {
  if (_texSaguaro) return _texSaguaro;
  const W = 128, H = 256;
  const lienzo = document.createElement('canvas');
  lienzo.width = W; lienzo.height = H;
  const ctx = lienzo.getContext('2d');
  const img = ctx.createImageData(W, H);
  let semilla = 4242;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  // Piel: verde grisáceo, con estrías verticales finas y el valle un poco más oscuro.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W;
    const valle = Math.pow(Math.abs(u - 0.5) * 2, 3); // 0 en la cresta, 1 en el valle
    const estria = ruido3(x * 0.35, y * 0.02, 3, 2) * 0.06 + ruido3(x * 0.08, y * 0.05, 9, 2) * 0.05;
    const k = 1 + estria - valle * 0.18;
    const i = (y * W + x) * 4;
    img.data[i] = 136 * k; img.data[i + 1] = 150 * k; img.data[i + 2] = 114 * k; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // Areolas y espinas. Se dibujan también desplazadas H arriba y abajo para que repita sin costura.
  const paso = H / 8;
  for (let a = 0; a < 8; a++) {
    const cx = W / 2 + (azar() - 0.5) * 3, cy = a * paso + paso / 2 + (azar() - 0.5) * 4;
    for (const dy of [-H, 0, H]) {
      const y0 = cy + dy;
      // Espinas radiales: 14–20, de 0.8 a 2 cm (11–28 px), pálidas y finas.
      const n = 14 + Math.floor(azar() * 7);
      for (let e = 0; e < n; e++) {
        const ang = (e / n) * Math.PI * 2 + (azar() - 0.5) * 0.6;
        const largo = 8 + azar() * 20;
        const tono = 165 + azar() * 60;
        ctx.strokeStyle = `rgba(${tono + 8},${tono + 4},${tono - 12},${0.45 + azar() * 0.4})`;
        ctx.lineWidth = 0.9 + azar() * 0.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 3, y0 + Math.sin(ang) * 3);
        ctx.lineTo(cx + Math.cos(ang) * largo, y0 + Math.sin(ang) * largo * 0.9);
        ctx.stroke();
      }
      // Centrales: 3–5, más gruesas y más largas, sobre todo hacia abajo.
      for (let e = 0; e < 3 + Math.floor(azar() * 3); e++) {
        const ang = Math.PI / 2 + (azar() - 0.5) * 1.6;
        const largo = 18 + azar() * 16;
        ctx.strokeStyle = `rgba(${120 + azar() * 40},${110 + azar() * 35},${95 + azar() * 25},0.85)`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, y0);
        ctx.lineTo(cx + Math.cos(ang) * largo, y0 + Math.sin(ang) * largo);
        ctx.stroke();
      }
      // El fieltro de la areola.
      ctx.fillStyle = '#6e675c';
      ctx.beginPath(); ctx.ellipse(cx, y0, 4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a39c8d';
      ctx.beginPath(); ctx.ellipse(cx - 0.6, y0 - 0.6, 2.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(lienzo);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const relieve = new THREE.CanvasTexture(lienzo);
  relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping;
  relieve.anisotropy = 8;
  _texSaguaro = { t, relieve };
  return _texSaguaro;
}

// El follaje: un atlas de 1024 × 512. Mitad izquierda, ramitas del palo verde; mitad derecha,
// varitas y hojitas de la gobernadora. Cada mitad nace abajo al centro, donde la tarjeta se
// pega a su rama. Los mipmaps se hacen a mano: el color se promedia pesado por el alfa (sin
// bordes oscuros) y el alfa se refuerza en cada nivel, para que lo fino siga viéndose de lejos.
let _texFollaje = null;
function texturaDeFollaje() {
  if (_texFollaje) return _texFollaje;
  const W = 1024, H = 512, M = 512;
  const lienzo = document.createElement('canvas');
  lienzo.width = W; lienzo.height = H;
  const ctx = lienzo.getContext('2d');
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let semilla = 777;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

  // Palo verde: ramitas en zigzag que se abren en abanico, rígidas, con espolones y casi sin hojas.
  const ramita = (x, y, ang, largo, ancho, nivel) => {
    let px = x, py = y, a = ang;
    const tramos = Math.max(2, Math.round(largo / 26));
    for (let k = 0; k < tramos; k++) {
      const l = largo / tramos * (0.8 + azar() * 0.4);
      a += (k % 2 ? 1 : -1) * (0.25 + azar() * 0.25); // el zigzag de la ramita
      const nx = px + Math.sin(a) * l, ny = py - Math.cos(a) * l;
      const w = ancho * (1 - k / tramos * 0.6);
      const verde = 150 + azar() * 28;
      ctx.strokeStyle = `rgb(${verde + 12 - nivel * 4},${verde + 22},${82 + azar() * 18})`;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      // Espolón en el nudo: una ramita corta que termina en punta.
      if (nivel < 3 && azar() < 0.75) {
        const lado = (k % 2 ? -1 : 1);
        ramita(nx, ny, a + lado * (0.6 + azar() * 0.5), largo * (0.25 + azar() * 0.25), Math.max(1.8, w * 0.6), nivel + 1);
      }
      // Hojitas: pares de motas diminutas, raras.
      if (azar() < 0.12) {
        ctx.fillStyle = `rgb(${150 + azar() * 20},${170 + azar() * 15},${80 + azar() * 15})`;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(nx + Math.cos(a) * s * 3.5, ny + Math.sin(a) * s * 3.5, 2.6, 1.6, a + s * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      px = nx; py = ny;
    }
  };
  for (let i = 0; i < 5; i++) {
    const ang = (i / 4 - 0.5) * 1.9 + (azar() - 0.5) * 0.2;
    ramita(M / 2 + (azar() - 0.5) * 20, H - 8, ang, 300 + azar() * 130 - Math.abs(ang) * 80, 4.5, 0);
  }

  // Gobernadora: varitas grises con nudos oscuros y pares de hojitas verde oliva, más
  // apretadas hacia la punta.
  const vara = (x, y, ang, largo, ancho, nivel) => {
    let px = x, py = y, a = ang;
    const tramos = Math.max(3, Math.round(largo / 18));
    for (let k = 0; k < tramos; k++) {
      const l = largo / tramos;
      a += (azar() - 0.5) * 0.35;
      const nx = px + Math.sin(a) * l, ny = py - Math.cos(a) * l;
      ctx.strokeStyle = `rgb(${92 + azar() * 20},${84 + azar() * 16},${70 + azar() * 12})`;
      ctx.lineWidth = ancho * (1 - k / tramos * 0.5);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.fillStyle = '#3e372e';
      ctx.beginPath(); ctx.arc(nx, ny, ctx.lineWidth * 0.75, 0, Math.PI * 2); ctx.fill();
      const t = k / tramos;
      if (t > 0.3) {
        const pares = t > 0.7 ? 5 : 2;
        for (let q = 0; q < pares; q++) {
          const h = azar();
          const tono = [[84, 96, 42], [98, 108, 48], [70, 80, 36], [118, 122, 58]][Math.floor(azar() * 4)];
          ctx.fillStyle = `rgb(${tono[0] + h * 10},${tono[1] + h * 10},${tono[2]})`;
          for (const s of [-1, 1]) {
            const aa = a + s * (0.7 + azar() * 0.5);
            const ex = nx + Math.sin(aa) * 4 + (azar() - 0.5) * 5, ey = ny - Math.cos(aa) * 4 + (azar() - 0.5) * 5;
            ctx.beginPath(); ctx.ellipse(ex, ey, 3.6 + azar() * 1.8, 2 + azar() * 0.8, aa + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      if (nivel < 2 && azar() < 0.22) vara(nx, ny, a + (azar() < 0.5 ? -1 : 1) * (0.4 + azar() * 0.4), largo * (0.35 + azar() * 0.25), ancho * 0.7, nivel + 1);
      px = nx; py = ny;
    }
  };
  for (let i = 0; i < 7; i++) {
    const ang = (i / 6 - 0.5) * 1.4 + (azar() - 0.5) * 0.2;
    vara(M + M / 2 + (azar() - 0.5) * 30, H - 6, ang, 330 + azar() * 140, 2.4, 0);
  }

  // A datos, con el color de lo transparente rellenado por mitad (para que no se oscurezca
  // el borde al filtrar), filas al revés (v = 0 abajo) y mipmaps a mano.
  const src = ctx.getImageData(0, 0, W, H).data;
  const base = new Uint8Array(W * H * 4);
  for (let mitad = 0; mitad < 2; mitad++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = 0; y < H; y++) for (let x = mitad * M; x < (mitad + 1) * M; x++) {
      const i = (y * W + x) * 4;
      if (src[i + 3] > 200) { r += src[i]; g += src[i + 1]; b += src[i + 2]; n++; }
    }
    r /= n; g /= n; b /= n;
    for (let y = 0; y < H; y++) for (let x = mitad * M; x < (mitad + 1) * M; x++) {
      const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4;
      const a = src[i + 3];
      // canvas guarda premultiplicado: el color de los bordes semitransparentes viene bien.
      base[o] = a ? src[i] : r; base[o + 1] = a ? src[i + 1] : g; base[o + 2] = a ? src[i + 2] : b; base[o + 3] = a;
    }
  }
  const niveles = [{ data: base, width: W, height: H }];
  let nivel = 0;
  while (niveles[niveles.length - 1].width > 1 || niveles[niveles.length - 1].height > 1) {
    const ant = niveles[niveles.length - 1];
    const w = Math.max(1, ant.width >> 1), h = Math.max(1, ant.height >> 1);
    const d = new Uint8Array(w * h * 4);
    nivel++;
    const refuerzo = Math.min(1.5, 1 + nivel * 0.14); // más alfa en cada nivel
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0, rr = 0, gg = 0, bb = 0;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const sx = Math.min(ant.width - 1, x * 2 + dx), sy = Math.min(ant.height - 1, y * 2 + dy);
        const i = (sy * ant.width + sx) * 4;
        const al = ant.data[i + 3];
        r += ant.data[i] * al; g += ant.data[i + 1] * al; b += ant.data[i + 2] * al; a += al;
        rr += ant.data[i]; gg += ant.data[i + 1]; bb += ant.data[i + 2];
      }
      const o = (y * w + x) * 4;
      if (a > 0) { d[o] = r / a; d[o + 1] = g / a; d[o + 2] = b / a; } else { d[o] = rr / 4; d[o + 1] = gg / 4; d[o + 2] = bb / 4; }
      d[o + 3] = Math.min(255, (a / 4) * refuerzo);
    }
    niveles.push({ data: d, width: w, height: h });
  }
  const t = new THREE.DataTexture(base, W, H, THREE.RGBAFormat);
  t.mipmaps = niveles;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  _texFollaje = t;
  return t;
}

// =====================================================================================
// Materiales: tres para toda la flora.
// =====================================================================================
let _materiales = null;
export function materialesDeFlora() {
  if (_materiales) return _materiales;
  const piel = texturaDeSaguaro();
  _materiales = {
    saguaro: new THREE.MeshLambertMaterial({ vertexColors: true, map: piel.t, bumpMap: piel.relieve, bumpScale: 1.4 }),
    madera: new THREE.MeshLambertMaterial({ vertexColors: true }),
    follaje: new THREE.MeshLambertMaterial({
      vertexColors: true, map: texturaDeFollaje(), alphaTest: 0.45, alphaToCoverage: true,
      // Un poco de luz propia: las ramitas y hojitas dejan pasar luz, y la copa no se ennegrece
      // del lado de la sombra.
      emissive: new THREE.Color('#262a12'),
    }),
  };
  // El viento las mece (viento-plantas.js); al saguaro no.
  mecer(_materiales.follaje);
  mecer(_materiales.madera);
  return _materiales;
}

// La luz propia del follaje y de las espinas va con la del cielo: fija, de noche las matas
// brillaban como si tuvieran su propia luz (Kendry, 2026-12-11). luz: 1 de día, ~0 de noche.
const EMISIVO = { follaje: new THREE.Color('#262a12'), espinas: new THREE.Color('#2a2418') };
export function floraConLaLuz(luz) {
  if (_materiales) _materiales.follaje.emissive.copy(EMISIVO.follaje).multiplyScalar(luz);
  if (_espinas) _espinas.emissive.copy(EMISIVO.espinas).multiplyScalar(luz);
}

// =====================================================================================
// Saguaro
// =====================================================================================
const DETALLE_SAGUARO = {
  // porCostilla: vértices por costilla alrededor; radial fijo si no hay costillas.
  // codo: anillos en la curva del brazo; brazoPorMetro: en el tramo que sube.
  cerca: { porCostilla: 4, porMetro: 3, cupula: 6, codo: 12, brazoPorMetro: 3 },
  medio: { porCostilla: 2, porMetro: 1.2, cupula: 3, codo: 6, brazoPorMetro: 1.2 },
  lejos: { radial: 6, porMetro: 0.4, cupula: 2, codo: 4, brazoPorMetro: 0.4 },
  lejano: { radial: 3, porMetro: 0.15, cupula: 1, codo: 1, brazoPorMetro: 0.2 },
};

// Elige la forma de un saguaro: todo el azar se gasta aquí.
function planDeSaguaro(azar, alto) {
  const R = 0.17 + alto * 0.012 + azar() * 0.05;           // radio del tronco (diámetro 40–60 cm)
  const costillas = 18 + Math.floor(azar() * 6);            // 18–23 en el tronco
  const lean = new THREE.Vector3((azar() - 0.5) * 0.05, 0, (azar() - 0.5) * 0.05);
  const semilla = azar() * 100;
  const tono = 0.9 + azar() * 0.18;
  let nBrazos = 0;
  if (alto > 6) nBrazos = 1 + Math.floor(azar() * 5);
  else if (alto > 4) nBrazos = Math.floor(azar() * 3);
  else azar();
  const brazos = [];
  const giro0 = azar() * Math.PI * 2;
  for (let i = 0; i < nBrazos; i++) {
    const giro = giro0 + (i / nBrazos) * Math.PI * 2 + (azar() - 0.5) * 1.2;
    const desde = Math.max(1.9, alto * (0.33 + azar() * 0.3));
    const sale = 0.12 + azar() * 0.35;                       // tramo horizontal desde la piel
    const ra = R * (0.74 + azar() * 0.14);
    const caida = azar() < 0.18 ? -(0.15 + azar() * 0.35) : (azar() - 0.3) * 0.2; // algunos bajan antes de subir
    const codo = 0.12 + azar() * 0.25;
    const tope = alto * (0.6 + azar() * 0.3);
    const sube = Math.max(0.5, tope - desde);
    const abre = (azar() - 0.3) * 0.25;                       // el tramo de arriba, un poco hacia afuera
    brazos.push({ giro, desde, sale, ra, caida, codo, sube, abre });
  }
  return { alto, R, costillas, lean, semilla, tono, brazos };
}

// Una sola geometría con el tronco y los brazos.
export function geometriaDeSaguaro(azar, { alto = 6, detalle = 'cerca', crestas = null } = {}) {
  const plan = planDeSaguaro(azar, alto);
  const D = DETALLE_SAGUARO[detalle];
  const { R, costillas, lean, semilla, tono } = plan;
  const A = D.porCostilla ? 0.13 : 0; // hondura de los valles, en fracción del radio

  const perfilCon = (k) => (th) => {
    if (!A) return { m: 1, cresta: 0.6 };
    const cresta = Math.abs(Math.sin((k * th) / 2)); // 0 en el valle (θ = 0), 1 en la cresta
    return { m: 1 - A * (1 - Math.pow(cresta, 0.55)), cresta };
  };
  const radialCon = (k) => (D.porCostilla ? k * D.porCostilla : D.radial);

  const colorear = (a, th, cresta, p) => {
    // Valle oscuro, cresta clara.
    let m = A ? 0.66 + 0.42 * Math.pow(cresta, 1.4) : 0.92;
    m *= tono * (1 + 0.08 * ruido3(p.x * 0.8 + semilla, p.y * 0.6, p.z * 0.8, 2));
    let c = [m, m * 1.0, m * 0.96];
    // La base: corteza parda y seca en los saguaros viejos, que sube a manchas.
    if (alto > 3) {
      const yy = p.y + 0.35 * ruido3(th * 2 + semilla, p.y * 2.5, 1, 2);
      const corcho = suaveEntre(0.9, 0.2, yy);
      // Multiplica la piel verde hasta un pardo grisáceo.
      const cc = [1.0, 0.56, 0.6].map((x) => x * (0.75 + 0.3 * cresta));
      c = c.map((x, i) => x + (cc[i] - x) * corcho);
    }
    // El pie: los últimos centímetros, oscuros (ahí no llega la luz del cielo), como las piedras.
    if (p.y < 0.12) { const k = 0.55 + 0.45 * limitar(p.y / 0.12); c = c.map((x) => x * k); }
    // La coronilla: lana y espinas nuevas, más claras y amarillentas.
    if (a.cupula) {
      const lana = suaveEntre(0.55, 1, a.cupula);
      c = c.map((x, i) => x + ([1.3, 1.18, 0.9][i] - x) * lana * 0.8);
    }
    return c;
  };

  const partes = [];
  // El tronco: un eje casi recto, con anillos de crecimiento (se angosta y ensancha un poco).
  const hCupula = R * 0.95;
  const cuerpo = alto - hCupula;
  const nTronco = Math.max(2, Math.ceil(alto * D.porMetro) + 1);
  const eje = (y) => new THREE.Vector3(lean.x * y + 0.03 * ruido3(semilla, y * 0.4, 0, 1), y, lean.z * y + 0.03 * ruido3(semilla, y * 0.4, 5, 1));
  const radioTronco = (y) => R * (0.9 + 0.1 * suaveEntre(0, 1.4, y)) * (1 + 0.035 * ruido3(semilla, y * 1.4, 2, 2));
  const anillos = [];
  for (let i = 0; i < nTronco; i++) {
    const y = -0.15 + (i / (nTronco - 1)) * (cuerpo + 0.15);
    anillos.push({ c: eje(y), r: radioTronco(y), s: y });
  }
  const ultimo = anillos[anillos.length - 1];
  const dirTope = ultimo.c.clone().sub(anillos[anillos.length - 2].c).normalize();
  anillos.push(...cupula(ultimo.c, dirTope, ultimo.r, hCupula, D.cupula, ultimo.s));
  partes.push(barrer(anillos, { radial: radialCon(costillas), perfil: perfilCon(costillas), uRep: costillas, vEscala: 5, colorear, crestas }));

  // Los brazos: salen casi horizontales, se doblan en un codo y suben paralelos al tronco.
  const arriba = new THREE.Vector3(0, 1, 0);
  for (const b of plan.brazos) {
    const dir = new THREE.Vector3(Math.cos(b.giro), 0, Math.sin(b.giro));
    const base = eje(b.desde);
    const H = R + b.sale + b.ra;
    const P0 = base.clone().addScaledVector(dir, R * 0.3);
    const P1 = base.clone().addScaledVector(dir, H * 0.6).addScaledVector(arriba, b.caida);
    const P2 = base.clone().addScaledVector(dir, H).addScaledVector(arriba, b.caida * 0.6);
    const P3 = base.clone().addScaledVector(dir, H).addScaledVector(arriba, b.caida * 0.6 + b.codo + b.ra * 1.5);
    const curva = new THREE.CubicBezierCurve3(P0, P1, P2, P3);
    const fin = P3.clone().addScaledVector(arriba, b.sube).addScaledVector(dir, b.abre * b.sube * 0.3);
    // El codo con sus anillos (la curva pide más), y el tramo que sube con los suyos.
    const codo = remuestrear(curva.getPoints(60), D.codo + 1);
    const nSube = Math.max(1, Math.ceil(b.sube * D.brazoPorMetro));
    const puntos = [...codo.puntos], largos = [...codo.largos];
    for (let k = 1; k <= nSube; k++) { puntos.push(P3.clone().lerp(fin, k / nSube)); largos.push(codo.total + (k / nSube) * P3.distanceTo(fin)); }
    const kb = Math.round(costillas * 0.75);
    // El cuello: el brazo es más angosto donde nace.
    const radioBrazo = (s) => b.ra * (0.72 + 0.28 * suaveEntre(0.05, 0.45, s)) * (1 + 0.03 * ruido3(semilla + b.giro, s * 1.5, 7, 2));
    const anB = puntos.map((c, i) => ({ c, r: radioBrazo(largos[i]), s: largos[i] }));
    const ub = anB[anB.length - 1];
    const dirB = ub.c.clone().sub(anB[anB.length - 2].c).normalize();
    anB.push(...cupula(ub.c, dirB, ub.r, b.ra * 0.9, D.cupula, ub.s));
    partes.push(barrer(anB, { radial: radialCon(kb), perfil: perfilCon(kb), uRep: kb, vEscala: 5, colorear, crestas }));
  }
  const g = mergeGeometries(partes);
  g.computeBoundingSphere();
  return g;
}

// opciones.espinas: { paso, porAreola, largo } para ponerle espinas de verdad (solo de cerca:
// de lejos son más finas que un pixel y solo cuestan).
export function crearSaguaro(azar, opciones = {}) {
  const crestas = opciones.espinas ? [] : null;
  const m = new THREE.Mesh(geometriaDeSaguaro(azar, { ...opciones, crestas }), materialesDeFlora().saguaro);
  m.castShadow = m.receiveShadow = true;
  if (crestas) {
    const e = new THREE.Mesh(geometriaDeEspinas(azarConSemilla(Math.floor(azar() * 1e9)), crestas, opciones.espinas), materialDeEspinas());
    e.receiveShadow = true;
    e.userData.espinas = true;
    m.add(e);
  }
  return m;
}

// --- Las espinas: en cada cresta, una areola cada `paso` metros, y de cada areola un racimo
// de agujas que se abren hacia afuera (las del centro, más largas y hacia abajo). Cada aguja es
// un triángulo fino. Un poco más gruesas que las reales: a 10 m una espina real es más fina que
// un pixel, y lo que se ve es el halo claro que hacen todas juntas en el borde del saguaro.
function geometriaDeEspinas(azar, crestas, { paso = 0.045, porAreola = 5, largo = 0.055, ancho = 0.0035 } = {}) {
  const pos = [], col = [];
  const P = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), L = new THREE.Vector3();
  const d = new THREE.Vector3(), lado = new THREE.Vector3(), punta = new THREE.Vector3();
  const abajo = new THREE.Vector3(0, -1, 0);
  for (const linea of crestas) {
    let falta = azar() * paso;
    for (let i = 0; i < linea.length - 1; i++) {
      const a = linea[i], b = linea[i + 1];
      const tramo = a.p.distanceTo(b.p);
      T.copy(b.p).sub(a.p).normalize();
      for (let s = falta; s < tramo; s += paso) {
        const t = s / tramo;
        P.copy(a.p).lerp(b.p, t);
        if (P.y < 0.25) continue; // al pie no: ahí está la corteza
        N.copy(a.n).lerp(b.n, t).normalize();
        L.crossVectors(N, T).normalize();
        P.addScaledVector(N, 0.006);
        // Las espinas de los saguaros viejos son grises; las nuevas, más amarillentas o rojizas.
        const tono = azar();
        const base = tono < 0.75 ? [0.78, 0.74, 0.64] : tono < 0.93 ? [0.85, 0.76, 0.52] : [0.62, 0.46, 0.36];
        for (let k = 0; k < porAreola; k++) {
          const central = k === 0;
          const ang = azar() * Math.PI * 2;
          const abre = central ? 0.5 : 0.7 + azar() * 0.5; // cuánto se tumba desde la normal
          d.copy(N).multiplyScalar(Math.cos(abre))
            .addScaledVector(L, Math.sin(abre) * Math.cos(ang))
            .addScaledVector(T, Math.sin(abre) * Math.sin(ang));
          if (central) d.addScaledVector(abajo, 0.5);
          d.normalize();
          const l = largo * (central ? 1.4 : 0.6 + azar() * 0.6);
          punta.copy(P).addScaledVector(d, l);
          lado.crossVectors(d, N);
          if (lado.lengthSq() < 1e-6) lado.copy(L);
          lado.normalize().multiplyScalar(ancho * 0.5);
          pos.push(P.x + lado.x, P.y + lado.y, P.z + lado.z, P.x - lado.x, P.y - lado.y, P.z - lado.z, punta.x, punta.y, punta.z);
          const h = 0.9 + azar() * 0.2;
          const c = base.map((x) => x * h);
          col.push(...c, ...c, ...c.map((x) => x * 1.08));
        }
      }
      falta = ((falta - tramo) % paso + paso) % paso;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // La normal de cada aguja, la de la piel donde nace: así se iluminan como el saguaro.
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

let _espinas = null;
function materialDeEspinas() {
  // Dos caras (una aguja se ve de los dos lados), y algo de luz propia: las espinas son
  // translúcidas y a contraluz brillan.
  return _espinas ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color('#2a2418') });
}

// Muchos saguaros con pocas formas: `variantes` geometrías, repartidas en InstancedMesh.
// lugares: [{ x, y, z, escala, giro }]. Devuelve un Group.
export function crearSaguarosLejanos(azar, lugares, { variantes = 4, detalle = 'lejos', alto = 6.5 } = {}) {
  const geos = [];
  for (let v = 0; v < variantes; v++) geos.push(geometriaDeSaguaro(azarConSemilla(Math.floor(azar() * 1e9)), { alto: alto * (0.8 + v * 0.15), detalle }));
  const porVariante = geos.map(() => []);
  for (const l of lugares) porVariante[Math.floor(azar() * variantes)].push(l);
  const grupo = new THREE.Group();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  geos.forEach((g, v) => {
    const lista = porVariante[v];
    if (!lista.length) return;
    const im = new THREE.InstancedMesh(g, materialesDeFlora().saguaro, lista.length);
    lista.forEach((l, i) => {
      m.compose(p.set(l.x, l.y - 0.1, l.z), q.setFromAxisAngle(Y, l.giro ?? 0), s.setScalar(l.escala ?? 1));
      im.setMatrixAt(i, m);
    });
    im.castShadow = true; im.receiveShadow = true;
    im.computeBoundingSphere();
    grupo.add(im);
  });
  return grupo;
}

// =====================================================================================
// Tarjetas de follaje
// =====================================================================================
// Una tarjeta con sus dos caras (dos triángulos por cara), las dos con la normal hacia afuera
// de la copa: así la copa se ilumina como un volumen y no como hojas sueltas de papel.
function tarjetas() {
  const pos = [], uv = [], nor = [], col = [], idx = [];
  const n = new THREE.Vector3();
  return {
    // base: donde se pega; eje: hacia dónde crece; lado: el ancho; region: 0 palo verde, 1 gobernadora.
    agregar(base, eje, lado, ancho, alto, region, centroCopa, tinte) {
      const v0 = pos.length / 3;
      const b = base.clone().addScaledVector(eje, -alto * 0.06);
      const esquinas = [
        b.clone().addScaledVector(lado, -ancho / 2),
        b.clone().addScaledVector(lado, ancho / 2),
        b.clone().addScaledVector(lado, ancho / 2).addScaledVector(eje, alto),
        b.clone().addScaledVector(lado, -ancho / 2).addScaledVector(eje, alto),
      ];
      const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
      esquinas.forEach((e, k) => {
        pos.push(e.x, e.y, e.z);
        uv.push(region * 0.5 + uvs[k][0] * 0.5, uvs[k][1]);
        n.copy(e).sub(centroCopa).normalize().multiplyScalar(0.8);
        n.y += 0.45;
        n.normalize();
        nor.push(n.x, n.y, n.z);
        col.push(...tinte);
      });
      idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3, v0, v0 + 2, v0 + 1, v0, v0 + 3, v0 + 2);
    },
    geometria() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      return g;
    },
  };
}

// Una perpendicular cualquiera a `eje`, girada `angulo` alrededor de él.
function perpendicular(eje, angulo) {
  const ref = Math.abs(eje.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const a = new THREE.Vector3().crossVectors(eje, ref).normalize();
  return a.applyAxisAngle(eje, angulo);
}

// Una rama: tubo de pocos lados, curvado, que se afina. Devuelve su geometría y su polilínea.
function rama(origen, dir, largo, r0, r1, { tramos, radial, color, curva = new THREE.Vector3(), azar, quiebre = 0.25 }) {
  const puntos = [origen.clone()];
  const d = dir.clone();
  for (let k = 1; k <= tramos; k++) {
    d.addScaledVector(curva, 1 / tramos).add(new THREE.Vector3((azar() - 0.5) * quiebre, (azar() - 0.5) * quiebre * 0.6, (azar() - 0.5) * quiebre)).normalize();
    puntos.push(puntos[k - 1].clone().addScaledVector(d, largo / tramos));
  }
  const anillos = puntos.map((c, k) => ({ c, r: r0 + (r1 - r0) * (k / tramos), s: (k / tramos) * largo }));
  const g = barrer(anillos, { radial, perfil: () => ({ m: 1, cresta: 0 }), colorear: (a, th, cr, p) => color(a, p) });
  return { g, puntos };
}

const enPolilinea = (puntos, t) => {
  const f = t * (puntos.length - 1), k = Math.min(puntos.length - 2, Math.floor(f));
  return puntos[k].clone().lerp(puntos[k + 1], f - k);
};
const direccionEn = (puntos, t) => {
  const f = t * (puntos.length - 1), k = Math.min(puntos.length - 2, Math.floor(f));
  return puntos[k + 1].clone().sub(puntos[k]).normalize();
};

// Gira `dir` un ángulo `abre` hacia afuera, alrededor de un eje perpendicular con giro `giro`.
function abrir(dir, abre, giro) {
  return dir.clone().applyAxisAngle(perpendicular(dir, giro), abre).normalize();
}

// =====================================================================================
// Palo verde
// =====================================================================================
export function crearPaloVerde(azar, { alto = 3.6 } = {}) {
  const k = alto / 3.6;
  const mats = materialesDeFlora();
  const maderas = [];
  const hojas = tarjetas();
  const centroCopa = new THREE.Vector3(0, alto * 0.62, 0);
  const cTronco = new THREE.Color('#7c8257'), cRama = new THREE.Color('#8f9a52'), cRamita = new THREE.Color('#a2ab5c');
  const colorMadera = (nivel) => (a, p) => {
    const c = nivel === 0 ? cTronco.clone().lerp(new THREE.Color('#6f6a55'), suaveEntre(0.4, 0, p.y)) : nivel === 1 ? cTronco.clone().lerp(cRama, 0.6) : nivel === 2 ? cRama : cRamita;
    const r = 1 + 0.1 * ruido3(p.x * 6, p.y * 6, p.z * 6, 2);
    return [c.r * r, c.g * r, c.b * r];
  };
  // largo, radio, cuántas hijas, apertura, lados, tramos por nivel.
  const NIVELES = [
    { largo: 0.6 * k, radio: 0.11 * k, hijas: [3, 5], abre: [0.55, 0.9], radial: 7, tramos: 3 },
    { largo: 0.95 * k, radio: 0.065 * k, hijas: [3, 4], abre: [0.35, 0.65], radial: 6, tramos: 4 },
    { largo: 0.8 * k, radio: 0.034 * k, hijas: [3, 4], abre: [0.4, 0.8], radial: 5, tramos: 3 },
    { largo: 0.6 * k, radio: 0.016 * k, hijas: [0, 0], abre: [0, 0], radial: 3, tramos: 2 },
  ];
  const tinteVerde = () => { const h = 0.78 + azar() * 0.25; return [h * (0.97 + azar() * 0.1), h * 0.97, h * (0.85 + azar() * 0.15)]; };
  const crecer = (origen, dir, nivel, escala, radioPadre) => {
    const N = NIVELES[nivel];
    const largo = N.largo * escala;
    const r0 = Math.min(radioPadre, N.radio * escala);
    // Las ramas de afuera se tienden: la copa sale ancha y redonda.
    const afuera = new THREE.Vector3(dir.x, 0, dir.z);
    const curva = nivel >= 2 ? afuera.multiplyScalar(0.5).add(new THREE.Vector3(0, -0.12, 0)) : new THREE.Vector3(0, 0.15, 0);
    const { g, puntos } = rama(origen, dir, largo, r0, r0 * 0.55, { tramos: N.tramos, radial: N.radial, color: colorMadera(nivel), curva, azar, quiebre: nivel ? 0.5 : 0.2 });
    maderas.push(g);
    const [h0, h1] = N.hijas;
    const hijas = h0 + Math.floor(azar() * (h1 - h0 + 1));
    const giro0 = azar() * Math.PI * 2;
    for (let i = 0; i < hijas; i++) {
      // La primera hija sigue la punta; las demás salen a lo largo de la mitad de arriba.
      const t = nivel === 0 ? 1 : i === 0 ? 1 : 0.4 + azar() * 0.55;
      const p = enPolilinea(puntos, t);
      const d = direccionEn(puntos, Math.min(t, 0.99));
      const abre = N.abre[0] + azar() * (N.abre[1] - N.abre[0]);
      let nd = abrir(d, i === 0 && nivel > 0 ? abre * 0.4 : abre, giro0 + (i / hijas) * Math.PI * 2 + (azar() - 0.5) * 0.8);
      if (nd.y < -0.2) nd.y = -0.2, nd.normalize();
      crecer(p, nd, nivel + 1, escala * (0.8 + azar() * 0.35) * (t < 1 ? 0.85 : 1), r0 * (1 - 0.45 * t) * 0.85);
    }
    // Ramitas: tarjetas a lo largo de las ramas finas y en sus puntas.
    if (nivel >= 1) {
      const cuantas = nivel === 1 ? 1 : nivel === 2 ? 2 : 3;
      for (let i = 0; i < cuantas; i++) {
        const t = nivel === 1 ? 0.55 + azar() * 0.35 : nivel === 2 ? 0.35 + azar() * 0.5 : 0.2 + i * 0.4;
        const p = enPolilinea(puntos, t);
        let eje = abrir(direccionEn(puntos, Math.min(t, 0.99)), 0.2 + azar() * 0.5, azar() * 6.3);
        eje.y = Math.max(eje.y, 0.15);
        eje.normalize();
        const lado = perpendicular(eje, azar() * Math.PI);
        const tam = (0.42 + azar() * 0.3) * k * (nivel === 3 ? 1 : 0.85);
        hojas.agregar(p, eje, lado, tam, tam, 0, centroCopa, tinteVerde());
        // Cruzada, para que no se vea de canto.
        hojas.agregar(p, eje, lado.clone().applyAxisAngle(eje, Math.PI / 2), tam * 0.85, tam * 0.9, 0, centroCopa, tinteVerde());
      }
    }
  };
  const inclina = new THREE.Vector3((azar() - 0.5) * 0.35, 1, (azar() - 0.5) * 0.35).normalize();
  crecer(new THREE.Vector3(0, -0.1, 0), inclina, 0, 1, 1);

  const grupo = new THREE.Group();
  const madera = new THREE.Mesh(mergeGeometries(maderas), mats.madera);
  madera.castShadow = madera.receiveShadow = true;
  const copa = new THREE.Mesh(hojas.geometria(), mats.follaje);
  copa.castShadow = copa.receiveShadow = true;
  grupo.add(madera, copa);
  return grupo;
}

// =====================================================================================
// Gobernadora
// =====================================================================================
// detalle 'cerca': varas de tubo y tarjetas; 'lejos': solo tarjetas (para instanciar).
export function crearGobernadora(azar, { alto = 1, detalle = 'cerca' } = {}) {
  const mats = materialesDeFlora();
  const varas = [];
  const hojas = tarjetas();
  const centroCopa = new THREE.Vector3(0, alto * 0.55, 0);
  const cVara = new THREE.Color('#6d6556'), cNudo = new THREE.Color('#3f3a32');
  const colorVara = (a, p) => {
    const nudo = Math.pow(Math.abs(Math.sin(a.s * 22)), 12);
    const c = cVara.clone().lerp(cNudo, nudo * 0.7 + suaveEntre(0.15, 0, p.y) * 0.4);
    return [c.r, c.g, c.b];
  };
  const tinte = () => { const h = 0.8 + azar() * 0.35; return [h, h * (0.95 + azar() * 0.1), h * 0.9]; };
  const n = 11 + Math.floor(azar() * 8);
  for (let i = 0; i < n; i++) {
    // En abanico: las de afuera, más tendidas; las del centro, más paradas.
    const az = azar() * Math.PI * 2;
    const tumbada = 0.15 + Math.pow(azar(), 0.7) * 0.6;
    const dir = new THREE.Vector3(Math.cos(az) * Math.sin(tumbada), Math.cos(tumbada), Math.sin(az) * Math.sin(tumbada));
    const origen = new THREE.Vector3(Math.cos(az) * 0.04 * azar(), -0.05, Math.sin(az) * 0.04 * azar());
    const largo = alto * (0.7 + azar() * 0.4) / Math.cos(tumbada * 0.6);
    const curva = new THREE.Vector3(dir.x, 0, dir.z).multiplyScalar(0.25);
    const { g, puntos } = rama(origen, dir, largo, 0.009, 0.003, { tramos: 4, radial: 3, color: colorVara, curva, azar, quiebre: 0.4 });
    if (detalle === 'cerca') varas.push(g);
    // Las hojitas, en la mitad de arriba de cada vara.
    // Cerca: dos o tres tarjetas por vara; lejos, una más grande cada dos varas.
    const lejos = detalle !== 'cerca';
    const cuantas = lejos ? (i % 2 ? 0 : 1) : 2 + Math.floor(azar() * 2);
    for (let j = 0; j < cuantas; j++) {
      const t = lejos ? 0.55 : 0.4 + (j / cuantas) * 0.5 + azar() * 0.1;
      const p = enPolilinea(puntos, Math.min(1, t));
      const eje = abrir(direccionEn(puntos, Math.min(0.99, t)), azar() * 0.5, azar() * 6.3);
      const lado = perpendicular(eje, azar() * Math.PI);
      const tam = alto * (0.38 + azar() * 0.18) * (lejos ? 1.5 : 1);
      hojas.agregar(p, eje, lado, tam, tam, 1, centroCopa, tinte());
      if (j === 0) hojas.agregar(p, eje, lado.clone().applyAxisAngle(eje, Math.PI / 2), tam * 0.8, tam * 0.85, 1, centroCopa, tinte());
    }
  }
  const grupo = new THREE.Group();
  if (varas.length) {
    const m = new THREE.Mesh(mergeGeometries(varas), mats.madera);
    m.castShadow = true; m.receiveShadow = true;
    grupo.add(m);
  }
  const copa = new THREE.Mesh(hojas.geometria(), mats.follaje);
  copa.castShadow = copa.receiveShadow = true;
  grupo.add(copa);
  return grupo;
}

// Un matorral de gobernadoras lejanas: pocas formas de solo tarjetas, instanciadas.
// tono: multiplica el color de cada mata (de lejos, la gobernadora es un oliva apagado).
export function crearMatorralLejano(azar, lugares, { variantes = 3, tono = null } = {}) {
  const geos = [];
  for (let v = 0; v < variantes; v++) {
    const g = crearGobernadora(azarConSemilla(Math.floor(azar() * 1e9)), { alto: 1, detalle: 'lejos' });
    geos.push(g.children[0].geometry);
  }
  const porVariante = geos.map(() => []);
  for (const l of lugares) porVariante[Math.floor(azar() * variantes)].push(l);
  const grupo = new THREE.Group();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  const color = new THREE.Color();
  geos.forEach((g, v) => {
    const lista = porVariante[v];
    if (!lista.length) return;
    const im = new THREE.InstancedMesh(g, materialesDeFlora().follaje, lista.length);
    lista.forEach((l, i) => {
      m.compose(p.set(l.x, l.y - 0.05, l.z), q.setFromAxisAngle(Y, l.giro ?? 0), s.setScalar(l.escala ?? 1));
      im.setMatrixAt(i, m);
      if (tono) im.setColorAt(i, color.set(tono).multiplyScalar(0.9 + ((i * 0.618) % 1) * 0.2));
    });
    im.castShadow = false; im.receiveShadow = true;
    im.computeBoundingSphere();
    grupo.add(im);
  });
  return grupo;
}

// Triángulos de un objeto y sus hijos (cuenta las instancias).
export function contarTriangulos(objeto) {
  let t = 0;
  objeto.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    const n = (g.index ? g.index.count : g.attributes.position.count) / 3;
    t += n * (o.isInstancedMesh ? o.count : 1);
  });
  return t;
}
