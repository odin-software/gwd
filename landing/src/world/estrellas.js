import * as THREE from 'three';
import { ESTRELLAS } from './catalogo-estrellas.js';
import { NUBES_GLSL } from './sky.js';

// El cielo de noche de verdad (D-0045): las estrellas del catálogo y los planetas en su sitio para la
// fecha, la hora y el lugar, y solo las que se verían con el brillo del cielo del lugar
// (`cfg.cieloBrillo`, en mag/arcsec²; el-cielo-de-noche-en-santo-domingo.md). Los satélites son
// verosímiles: cruzan solo en las dos horas después de oscurecer y antes del alba.
// El catálogo es J2000; la precesión se aplica en matrizCielo. Comprobado contra JPL Horizons.

const R = Math.PI / 180;

// La estrella más débil que se ve con el cielo B (Schaefer 1990, en la forma de Birriel y otros 2014).
export const magnitudLimite = (B) => 7.93 - 5 * Math.log10(Math.pow(10, 4.316 - B / 5) + 1);

const diaJuliano = (date) => date.getTime() / 86400000 + 2440587.5;

// Los planetas con los elementos aproximados de JPL (Standish), válidos de 1800 a 2050:
// a, e, I, L, ϖ, Ω y su cambio por siglo. H: magnitud absoluta aproximada (sin verificar).
const PLANETAS = {
  mercurio: { el: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], d: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081], H: -0.4, color: [1, 0.93, 0.85] },
  venus: { el: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], d: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418], H: -4.4, color: [1, 0.98, 0.92] },
  tierra: { el: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], d: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0] },
  marte: { el: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], d: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343], H: -1.5, color: [1, 0.72, 0.55] },
  jupiter: { el: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], d: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106], H: -9.4, color: [1, 0.95, 0.86] },
  saturno: { el: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], d: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.54179478, -0.28867794], H: -8.9, color: [1, 0.92, 0.76] },
};

// Posición heliocéntrica en la eclíptica J2000, en unidades astronómicas.
function heliocentrica(p, T) {
  const [a, e, I, L, w, O] = p.el.map((v, i) => v + p.d[i] * T);
  const om = w - O;
  let M = ((L - w) % 360 + 540) % 360 - 180;
  M *= R;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const co = Math.cos(om * R), so = Math.sin(om * R), cO = Math.cos(O * R), sO = Math.sin(O * R), cI = Math.cos(I * R), sI = Math.sin(I * R);
  return [
    (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp,
    (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp,
    so * sI * xp + co * sI * yp,
  ];
}

// Cada planeta visto desde la Tierra: vector unitario ecuatorial J2000 y magnitud.
export function planetas(date) {
  const T = (diaJuliano(date) - 2451545) / 36525;
  const t = heliocentrica(PLANETAS.tierra, T);
  const eps = 23.43928 * R;
  const out = [];
  for (const [nombre, p] of Object.entries(PLANETAS)) {
    if (nombre === 'tierra') continue;
    const h = heliocentrica(p, T);
    const g = [h[0] - t[0], h[1] - t[1], h[2] - t[2]];
    const dist = Math.hypot(...g), r = Math.hypot(...h);
    const q = [g[0], g[1] * Math.cos(eps) - g[2] * Math.sin(eps), g[1] * Math.sin(eps) + g[2] * Math.cos(eps)];
    // El ángulo de fase y su término, grueso: los de adentro se apagan en creciente.
    const cosf = (r * r + dist * dist - Math.hypot(...t) ** 2) / (2 * r * dist);
    const fase = Math.acos(Math.max(-1, Math.min(1, cosf))) / R;
    const mag = p.H + 5 * Math.log10(r * dist) + (nombre === 'mercurio' || nombre === 'venus' ? 0.013 * fase : 0.005 * fase);
    out.push({ nombre, v: q.map((c) => c / dist), mag, color: p.color });
  }
  return out;
}

// La matriz que lleva un vector ecuatorial a la escena: la Tierra gira (tiempo sidéreo), el lugar
// tiene su latitud y la cámara mira hacia `viewAz` (World.dir usa la misma convención).
export function matrizCielo(date, cfg, m = new THREE.Matrix3()) {
  const jd = diaJuliano(date);
  const lst = ((280.46061837 + 360.98564736629 * (jd - 2451545) + cfg.lon) % 360) * R;
  const sl = Math.sin(lst), cl = Math.cos(lst), sf = Math.sin(cfg.lat * R), cf = Math.cos(cfg.lat * R);
  const va = cfg.viewAz * R, cv = Math.cos(va), sv = Math.sin(va);
  // E = −sl·x + cl·y; P = cl·x + sl·y; U = sf·z + cf·P; N = cf·z − sf·P
  const E = [-sl, cl, 0], U = [cf * cl, cf * sl, sf], N = [-sf * cl, -sf * sl, cf];
  const fila = (f) => [0, 1, 2].map(f);
  const X = fila((i) => E[i] * cv - N[i] * sv), Y = U, Z = fila((i) => -(N[i] * cv + E[i] * sv));
  m.set(...X, ...Y, ...Z);
  // La precesión desde J2000: el equinoccio corre 1,397° por siglo sobre la eclíptica.
  const pr = 1.3969713 * R * (jd - 2451545) / 36525, eps = 23.43928 * R;
  const ce = Math.cos(eps), se = Math.sin(eps), cp = Math.cos(pr), sp = Math.sin(pr);
  const aEclip = new THREE.Matrix3().set(1, 0, 0, 0, ce, se, 0, -se, ce);
  const gira = new THREE.Matrix3().set(cp, -sp, 0, sp, cp, 0, 0, 0, 1);
  const aEcuat = new THREE.Matrix3().set(1, 0, 0, 0, ce, -se, 0, se, ce);
  return m.multiply(aEcuat).multiply(gira).multiply(aEclip);
}

const colorTemp = (k) => {
  // De la temperatura (en cientos de K) a un color suave: rojizas, blancas o azuladas.
  const t = Math.min(1, Math.max(0, (k - 30) / 70));
  return [1, 0.78 + 0.22 * Math.min(1, t * 1.6), 0.6 + 0.4 * t];
};

const vertex = /* glsl */ `
attribute float aMag;
attribute vec3 aColor;
uniform mat3 uCielo;
uniform float uLimite, uEscala, uUsaCielo;
varying vec3 vColor;
varying float vLuz;
varying vec3 vDir;
void main() {
  vec3 d = uUsaCielo > 0.5 ? uCielo * position : position;
  vDir = d;
  // El aire apaga lo bajo: un cuarto de magnitud por cada masa de aire de más.
  float masa = 1.0 / max(d.y + 0.025, 0.03);
  float m = aMag + 0.25 * (min(masa, 12.0) - 1.0);
  float luz = pow(10.0, -0.4 * (m - uLimite)); // 1 justo en el límite
  vLuz = smoothstep(1.0, 2.0, luz) * min(sqrt(luz) * 0.45, 3.0);
  vColor = aColor;
  gl_PointSize = (2.2 + min(3.8, 0.8 * log(max(luz, 1.0)))) * uEscala;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(d, 1.0);
  gl_Position = p.xyww;
  if (d.y < 0.0 || vLuz <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
uniform float uTime, uCover, uSeed;
uniform vec2 uDrift;
varying vec3 vColor;
varying float vLuz;
varying vec3 vDir;
${NUBES_GLSL}
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = 1.0 - smoothstep(0.0, 0.5, length(c));
  vec3 d = normalize(vDir);
  float tapa = 1.0 - densidadNubes(d);
  gl_FragColor = vec4(vColor * vLuz * a * tapa, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function crearEstrellas(cfg, cieloU) {
  const n = ESTRELLAS.length / 4;
  const NP = 5, NS = 4; // planetas y satélites
  const pos = new Float32Array((n + NP + NS) * 3), mag = new Float32Array(n + NP + NS), col = new Float32Array((n + NP + NS) * 3);
  for (let i = 0; i < n; i++) {
    const a = ESTRELLAS[i * 4] * R, d = ESTRELLAS[i * 4 + 1] * R;
    pos.set([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)], i * 3);
    mag[i] = ESTRELLAS[i * 4 + 2];
    col.set(colorTemp(ESTRELLAS[i * 4 + 3]), i * 3);
  }
  for (let i = n; i < n + NP + NS; i++) mag[i] = 99;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  // Planetas y satélites van en otra malla: ya vienen en la escena, sin la matriz del cielo.
  const geoP = new THREE.BufferGeometry();
  const posP = new Float32Array((NP + NS) * 3), magP = new Float32Array(NP + NS).fill(99), colP = new Float32Array((NP + NS) * 3).fill(1);
  geoP.setAttribute('position', new THREE.BufferAttribute(posP, 3));
  geoP.setAttribute('aMag', new THREE.BufferAttribute(magP, 1));
  geoP.setAttribute('aColor', new THREE.BufferAttribute(colP, 3));
  geo.setDrawRange(0, n);

  const uni = {
    uCielo: { value: new THREE.Matrix3() }, uLimite: { value: 0 }, uEscala: { value: 1 }, uUsaCielo: { value: 1 },
    uTime: cieloU.uTime, uCover: cieloU.uCover, uSeed: cieloU.uSeed, uDrift: cieloU.uDrift,
  };
  const mat = (usa) => new THREE.ShaderMaterial({
    uniforms: { ...uni, uUsaCielo: { value: usa } }, vertexShader: vertex, fragmentShader: fragment,
    // Opacas para que se dibujen antes que los edificios (justo después del cielo) y queden detrás.
    transparent: false, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false,
  });
  const estrellas = new THREE.Points(geo, mat(1));
  const otros = new THREE.Points(geoP, mat(0));
  for (const p of [estrellas, otros]) { p.frustumCulled = false; p.renderOrder = -9; }
  const limiteLugar = magnitudLimite(cfg.cieloBrillo ?? 21.8);
  const mC = new THREE.Matrix3();
  let ultimoPlaneta = -1, planetasAhora = [];

  return {
    mallas: [estrellas, otros],
    // date: el instante real; sunEl y moon: alturas en radianes; lunaLuz de 0 a 1.
    update(date, { sunEl, lunaLuz, moonEl }, camara, escala) {
      for (const p of [estrellas, otros]) p.position.copy(camara.position);
      const s = Math.sin(sunEl);
      // El crepúsculo se come las estrellas: a −18° el cielo es de noche, a −6° casi no queda ninguna.
      const crep = Math.max(0, Math.min(1, (s + 0.31) / 0.21));
      // La luna llena alta le quita de 0,4 a 0,8 magnitudes a una ciudad, y mucho más a un sitio oscuro.
      const oscuro = Math.max(0, (cfg.cieloBrillo ?? 21.8) - 17.3) / 4.5;
      const luna = lunaLuz * Math.max(0, Math.sin(moonEl)) * (0.8 + 2.6 * oscuro);
      const lim = limiteLugar - luna - crep * 6.5;
      for (const m of [estrellas.material, otros.material]) {
        m.uniforms.uLimite.value = lim;
        m.uniforms.uEscala.value = escala;
      }
      estrellas.material.uniforms.uCielo.value.copy(matrizCielo(date, cfg, mC));

      // Planetas: se recalculan cada 10 minutos del mundo.
      const slot = Math.floor(date.getTime() / 600000);
      if (slot !== ultimoPlaneta) { ultimoPlaneta = slot; planetasAhora = planetas(date); }
      const v = new THREE.Vector3();
      planetasAhora.forEach((p, i) => {
        v.set(...p.v).applyMatrix3(mC);
        posP.set([v.x, v.y, v.z], i * 3);
        magP[i] = p.mag;
        colP.set(p.color, i * 3);
      });

      // Satélites verosímiles: en cada hora de las ventanas, de 0 a 3, con su propio azar.
      const hora = date.getTime() / 3600000;
      const ventana = s < -0.105 && s > -0.5 ? 1 : 0; // sol entre −6° y −30°: abajo de noche, arriba todavía de día
      for (let k = 0; k < NS; k++) {
        const i = NP + k;
        magP[i] = 99;
        if (!ventana) continue;
        const h0 = Math.floor(hora), hs = (x) => { const t = Math.sin((h0 * 13.37 + k * 7.1 + x) * 91.7 + cfg.seed) * 43758.5; return t - Math.floor(t); };
        if (hs(1) > 0.38) continue; // ~1,5 por hora
        const dur = (1 + 9 * hs(2) * hs(2)) / 60; // de 1 a 10 minutos
        const t = (hora - h0 - hs(3) * (1 - dur)) / dur;
        if (t < 0 || t > 1) continue;
        const a0 = hs(4) * 6.283, a1 = a0 + Math.PI * (0.6 + 0.8 * hs(5));
        const e = Math.sin(Math.PI * t) * (0.25 + 1.0 * hs(6)); // sube, pasa y baja
        const az = a0 + (a1 - a0) * t;
        v.set(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e));
        posP.set([v.x, v.y, v.z], i * 3);
        magP[i] = 2.6 + 1.6 * hs(7) + 1.5 * (1 - Math.sin(Math.PI * t)); // se apaga al entrar en la sombra
        colP.set([1, 0.97, 0.92], i * 3);
      }
      geoP.attributes.position.needsUpdate = geoP.attributes.aMag.needsUpdate = geoP.attributes.aColor.needsUpdate = true;
    },
  };
}
