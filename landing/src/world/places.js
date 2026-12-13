import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp, smooth } from './ruido.js';
import { crearVivo } from './vivo.js';
import { crearPalmas } from './palma.js';

// Azar con semilla: el mismo lugar se construye siempre igual.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const std = (color, rough = 1) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
function solid(geo, mat, x, y, z, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Dónde se ve el agua en un muro mojado (alfa): chorreras que bajan desde la tapa y la franja
// de abajo, donde salpica. Solo se ve con el muro mojado (s.wet, el mojado del Demo 1).
function wetStreaks(seed, w = 1024) {
  const c = document.createElement('canvas');
  c.width = w; c.height = 128;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, 128);
  const top = g.createLinearGradient(0, 0, 0, 40);
  top.addColorStop(0, 'rgba(255,255,255,0.75)');
  top.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = top; g.fillRect(0, 0, w, 40);
  const foot = g.createLinearGradient(0, 128, 0, 84);
  foot.addColorStop(0, 'rgba(255,255,255,0.8)');
  foot.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = foot; g.fillRect(0, 84, w, 44);
  for (let i = 0; i < w / 20; i++) {
    const x = r() * w, len = (0.3 + r() * 0.7) * 128, wd = 2 + r() * 9;
    const grad = g.createLinearGradient(0, 0, 0, len);
    grad.addColorStop(0, `rgba(255,255,255,${0.5 + r() * 0.4})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(x, 0, wd, len);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// Superficie pintada a mano por código: grano, manchas y chorreras.
// grain: el repello, granitos de unos centímetros que también dan relieve (bumpMap); stretch es
// cuánto más ancho que alto sale un pixel en el mundo, para que el grano no salga estirado.
function surface(seed, base, { w = 1024, h = 1024, stains = 26, stainAlpha = 0.16, drips = 0, joints = 0, strata = 0, grain = 0, stretch = 1, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < stains; i++) {
    const x = r() * w, y = r() * h, rad = (0.08 + r() * 0.4) * Math.min(w, h);
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() < 0.7;
    grad.addColorStop(0, dark ? `rgba(40,36,30,${stainAlpha})` : `rgba(255,252,240,${stainAlpha})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < drips; i++) {
    const x = r() * w, len = (0.25 + r() * 0.7) * h, wd = 3 + r() * 16;
    const grad = g.createLinearGradient(0, 0, 0, len);
    grad.addColorStop(0, 'rgba(46,42,36,0.3)');
    grad.addColorStop(1, 'rgba(46,42,36,0)');
    g.fillStyle = grad;
    g.fillRect(x, 0, wd, len);
  }
  for (let i = 0; i < strata; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '60,38,28' : '235,215,190'},${0.05 + r() * 0.1})`;
    g.fillRect(0, r() * h, w, 4 + r() * 46);
  }
  g.strokeStyle = 'rgba(30,28,24,0.28)';
  g.lineWidth = 2;
  for (let i = 1; i <= joints; i++) {
    g.beginPath(); g.moveTo(0, (i / (joints + 1)) * h); g.lineTo(w, (i / (joints + 1)) * h); g.stroke();
    g.beginPath(); g.moveTo((i / (joints + 1)) * w, 0); g.lineTo((i / (joints + 1)) * w, h); g.stroke();
  }
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 22;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  const tex = (canvas, space) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = space;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
    return t;
  };
  const t = tex(c, THREE.SRGBColorSpace);
  if (grain) {
    // El mismo grano en el color (apenas) y en el relieve.
    const bc = document.createElement('canvas');
    bc.width = w; bc.height = h;
    const bg = bc.getContext('2d');
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, w, h);
    const n = Math.round((w * h) / (40 * stretch) * grain);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = 1.2 + r() * r() * 4;
      const up = r() < 0.5;
      const k = 0.35 + r() * 0.5;
      bg.fillStyle = up ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${k})`;
      bg.beginPath(); bg.ellipse(x, y, rad, rad * stretch, 0, 0, Math.PI * 2); bg.fill();
      g.fillStyle = up ? `rgba(255,252,244,${k * 0.07})` : `rgba(40,36,30,${k * 0.07})`;
      g.beginPath(); g.ellipse(x, y, rad, rad * stretch, 0, 0, Math.PI * 2); g.fill();
    }
    t.needsUpdate = true;
    t.userData.bump = tex(bc, THREE.NoColorSpace);
  }
  return t;
}
const textured = (map) => {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.96, metalness: 0 });
  if (map.userData.bump) { m.bumpMap = map.userData.bump; m.bumpScale = 0.7; }
  return m;
};

// Ruido 3D para dar bulto a las piedras.
function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
    w,
  );
}

function paint(geo, rgb, vary = 0, r = Math.random) {
  const n = geo.attributes.position.count;
  const c = new Float32Array(n * 3);
  const k = 1 + (r() - 0.5) * vary;
  for (let i = 0; i < n; i++) { c[i * 3] = rgb[0] * k; c[i * 3 + 1] = rgb[1] * k; c[i * 3 + 2] = rgb[2] * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}

// Degradado negro a transparente: la sombra donde dos superficies se tocan.
function contactTexture() {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.35, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 64);
  return new THREE.CanvasTexture(c);
}

// Fachadas: ventanas de día y, de noche, algunas encendidas. La textura se repite a tamaño real:
// cada piso mide 3 m y cada paño `bay` m, así una torre ancha no tiene ventanas gigantes.
function facade(seed, cols, rows, bay) {
  const r = rng(seed);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 512; return c; };
  const day = mk(), night = mk();
  const a = day.getContext('2d'), b = night.getContext('2d');
  a.fillStyle = '#fff'; a.fillRect(0, 0, 512, 512);
  b.fillStyle = '#000'; b.fillRect(0, 0, 512, 512);
  const cw = 512 / cols, ch = 512 / rows;
  // Manchas de la pintura y el borde de cada losa.
  for (let i = 0; i < 14; i++) {
    const x = r() * 512, y = r() * 512, rad = 60 + r() * 160;
    const grad = a.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, 'rgba(90,80,66,0.1)');
    grad.addColorStop(1, 'rgba(90,80,66,0)');
    a.fillStyle = grad; a.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  a.fillStyle = 'rgba(60,56,50,0.16)';
  for (let y = 0; y <= rows; y++) a.fillRect(0, y * ch - 1, 512, Math.max(2, ch * 0.05));
  // En edificios y torres, la sombra que la losa del balcón deja en la pared, justo debajo.
  if (rows > 3) for (let y = 0; y < rows; y++) {
    const g = a.createLinearGradient(0, y * ch, 0, y * ch + ch * 0.32);
    g.addColorStop(0, 'rgba(40,36,32,0.42)');
    g.addColorStop(1, 'rgba(40,36,32,0)');
    a.fillStyle = g; a.fillRect(0, y * ch, 512, ch * 0.32);
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (r() < 0.08) continue; // un paño ciego
    const wide = r() < 0.25;
    const w = cw * (wide ? 0.7 : 0.46), h = ch * 0.46;
    const px = x * cw + (cw - w) / 2, py = y * ch + ch * 0.24;
    a.fillStyle = r() < 0.22 ? `rgba(205,198,180,${0.5 + r() * 0.3})` : `rgba(54,70,88,${0.3 + r() * 0.26})`;
    a.fillRect(px, py, w, h);
    a.fillStyle = 'rgba(255,255,255,0.4)';
    a.fillRect(px - 2, py + h, w + 4, Math.max(2, ch * 0.04));
    a.fillStyle = 'rgba(40,40,40,0.14)';
    a.fillRect(px, py + h + Math.max(2, ch * 0.04), w, Math.max(2, ch * 0.05));
    if (rows > 3 && r() < 0.2) { a.fillStyle = 'rgba(70,74,78,0.22)'; a.fillRect(px - cw * 0.08, py + h * 0.6, w + cw * 0.16, h * 0.55); }
    if (r() < 0.3) { b.fillStyle = r() < 0.75 ? '#ffd9a0' : '#cfe4ff'; b.globalAlpha = 0.5 + r() * 0.5; b.fillRect(px, py, w, h); }
  }
  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  const mat = new THREE.MeshLambertMaterial({ map: tex(day), emissiveMap: tex(night), emissive: 0xffffff, emissiveIntensity: 0 });
  // El tamaño de cada caja sale de su matriz de instancia; las caras ±x miden el fondo.
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `
      vec3 escF = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      float anchoF = abs(normal.x) > 0.5 ? escF.z : escF.x;
      vec2 uvF = uv * vec2(max(1.0, floor(anchoF / ${bay.toFixed(2)} + 0.5)) / ${cols.toFixed(1)},
                           max(1.0, floor(escF.y / 3.0 + 0.3)) / ${rows.toFixed(1)});
      #undef MAP_UV
      #define MAP_UV uvF
      #undef EMISSIVEMAP_UV
      #define EMISSIVEMAP_UV uvF
      #include <uv_vertex>`);
  };
  // Sin esto, three.js reusa el programa de la primera fachada para las tres (la función es la misma).
  mat.customProgramCacheKey = () => `fachada-${cols}-${rows}-${bay}`;
  return mat;
}

const seaVertex = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const seaFragment = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform vec3 uDeep, uHorizon, uSun, uSunColor, uMoon;
uniform float uTime, uFog, uGlow, uMoonGlow;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 toEye = cameraPosition - vW;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  vec2 q = vW.xz * 0.05;
  float n1 = noise(q + vec2(uTime * 0.22, uTime * 0.09));
  float n2 = noise(q * 2.9 - vec2(uTime * 0.17, 0.0));
  vec3 N = normalize(vec3((n1 - 0.5) * 0.3, 1.0, (n2 - 0.5) * 0.3));
  float fres = pow(1.0 - max(dot(V, N), 0.0), 3.0);
  // El Caribe se ve más oscuro que el cielo hasta el horizonte: las olas reflejan cielo más alto
  // que el del borde, y sobre el mar la bruma es menos que sobre la ciudad. Así queda la raya.
  vec3 col = mix(uDeep, uHorizon, 0.1 + 0.45 * fres);
  float spec = pow(max(dot(reflect(-V, N), uSun), 0.0), 160.0);
  float fog = 1.0 - exp(-dist * dist * uFog * uFog * 0.12);
  col = mix(col, uHorizon * 0.82, fog);
  col += uSunColor * spec * 7.0 * uGlow * (1.0 - 0.55 * fog);
  // El camino de la luna en el agua, más ancho que el del sol y quebrado por las olas.
  float specL = pow(max(dot(reflect(-V, N), uMoon), 0.0), 90.0);
  col += vec3(0.85, 0.86, 0.9) * specL * 1.4 * uMoonGlow;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ── Las matas de la azotea, además de las lenguas de suegra: lo que se ve en una azotea de
// Santo Domingo. Sábila (una en una lata de pintura vieja), un crotón de hojas pintadas y una
// cayena con flores. Tienen su propio azar para no mover la ciudad.
function colored(geo, rgb) {
  const n = geo.attributes.position.count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set(rgb, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo.index ? geo.toNonIndexed() : geo;
}
const plantMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
function addMerged(parts, x, y, z, scene) {
  const m = new THREE.Mesh(mergeGeometries(parts), plantMat);
  m.geometry.computeVertexNormals();
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
}
// Sábila: una roseta de pencas gruesas, anchas abajo y en punta, que se abren hacia afuera.
function aloe(r, size) {
  const parts = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const len = size * (0.55 + r() * 0.45) * (i < 4 ? 0.7 : 1);
    const g = new THREE.ConeGeometry(0.05 * size / 0.45, len, 5, 4);
    g.scale(1, 1, 0.38);
    // Se curva hacia afuera: más abierta en la punta.
    const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const t = (p.getY(j) + len / 2) / len;
      p.setZ(j, p.getZ(j) + t * t * len * 0.35);
    }
    g.translate(0, len / 2, 0);
    g.rotateX(0.25 + (i < 4 ? 0.1 : 0.55 + r() * 0.35));
    g.rotateY((i / n) * Math.PI * 2 + r() * 0.4);
    const k = 0.85 + r() * 0.3;
    parts.push(colored(g, [0.36 * k, 0.5 * k, 0.36 * k]));
  }
  return parts;
}
// Un manojo de hojas planas en una bola: la copa de una mata chiquita.
function leafBall(r, radius, count, palette, leafSize) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    // Una hoja: alargada y en punta (un círculo de 6 lados, estirado).
    const g = new THREE.CircleGeometry(0.5, 6).scale(leafSize * (0.7 + r() * 0.6), leafSize * 0.36 * (0.7 + r() * 0.6), 1);
    g.rotateZ(r() * Math.PI);
    g.rotateX(r() * Math.PI);
    g.rotateY(r() * Math.PI * 2);
    const a = r() * Math.PI * 2, e = Math.acos(1 - r() * 1.2), d = radius * Math.cbrt(0.35 + r() * 0.65);
    g.translate(Math.cos(a) * Math.sin(e) * d, Math.cos(e) * d * 0.9, Math.sin(a) * Math.sin(e) * d);
    parts.push(colored(g, palette[Math.floor(r() * palette.length)]));
  }
  return parts;
}
function plants(scene, clay) {
  const r = rng(4417);
  const pot = (x, z, rad, h, mat = clay) => solid(new THREE.CylinderGeometry(rad, rad * 0.72, h, 16), mat, x, h / 2, z, scene);
  // Sábila en maceta, junto al muro.
  pot(2.5, -4.45, 0.2, 0.26);
  addMerged(aloe(r, 0.75), 2.5, 0.25, -4.45, scene);
  // Sábila en una lata de pintura vieja.
  const can = pot(-3.35, -4.5, 0.15, 0.3, std(0xd9d6cc, 0.5));
  can.geometry = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 18);
  solid(new THREE.CylinderGeometry(0.152, 0.152, 0.07, 18), std(0x2f6f9a, 0.6), -3.35, 0.2, -4.5, scene);
  addMerged(aloe(r, 0.6), -3.35, 0.29, -4.5, scene);
  // Crotón: hojas verdes, amarillas y rojas, en una maceta grande.
  pot(0.9, -4.4, 0.27, 0.36);
  const croton = [[0.85, 0.7, 0.12], [0.62, 0.16, 0.08], [0.2, 0.36, 0.12], [0.75, 0.5, 0.1], [0.14, 0.28, 0.1]];
  // Un arbusto: hojas desde el borde de la maceta, más tupido arriba.
  addMerged([...leafBall(r, 0.3, 60, croton, 0.2), ...leafBall(r, 0.36, 70, croton, 0.22).map((g) => g.translate(0, 0.22, 0))], 0.9, 0.44, -4.4, scene);
  // Cayena con sus flores rojas, junto a la columna.
  pot(-6.4, -4.35, 0.25, 0.34);
  const cay = leafBall(r, 0.42, 90, [[0.13, 0.3, 0.1], [0.17, 0.36, 0.12], [0.1, 0.24, 0.08]], 0.13);
  for (let i = 0; i < 9; i++) {
    const f = new THREE.ConeGeometry(0.05, 0.07, 6, 1, true);
    const a = r() * Math.PI * 2, e = r() * 1.3, d = 0.4;
    f.rotateX(Math.PI / 2 + (r() - 0.5));
    f.rotateY(a);
    f.translate(Math.cos(a) * Math.sin(e) * d, Math.cos(e) * d * 0.9, Math.sin(a) * Math.sin(e) * d);
    cay.push(colored(f, [0.75, 0.06, 0.06]));
  }
  for (let i = 0; i < 4; i++) {
    const t = new THREE.CylinderGeometry(0.008, 0.012, 0.4, 4).translate(0, 0.2, 0);
    t.rotateZ((r() - 0.5) * 0.7); t.rotateY(r() * 6);
    cay.push(colored(t, [0.3, 0.22, 0.14]).translate(0, -0.38, 0));
  }
  addMerged(cay, -6.4, 0.66, -4.35, scene);
}

// ───────────────────────────── Una azotea en Santo Domingo
function buildAzotea(world) {
  const { scene } = world;
  const r = rng(1900);
  // Sin chorreras pintadas: el agua sale solo cuando el muro está mojado (más abajo).
  const concrete = textured(surface(5, '#b9b3a6', { w: 512, h: 512, stains: 10, stainAlpha: 0.07, grain: 1 }));
  const lime = textured(surface(3, '#ebe4d4', { w: 2048, h: 256, stains: 14, stainAlpha: 0.1, grain: 1, stretch: 2.36 }));
  const limeSide = textured(surface(4, '#ebe4d4', { w: 1024, h: 256, stains: 10, stainAlpha: 0.1, grain: 1, stretch: 3.96 }));
  const capMat = std(0xcfc8b8);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 15), textured(surface(2, '#c6c0b2', { stains: 22, joints: 3, grain: 0.8, stretch: 1.2 })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 2.5);
  floor.receiveShadow = true;
  scene.add(floor);

  solid(new THREE.BoxGeometry(18, 0.95, 0.24), lime, 0, 0.475, -5, scene);
  solid(new THREE.BoxGeometry(0.24, 0.95, 15), limeSide, -9, 0.475, 2.5, scene);
  solid(new THREE.BoxGeometry(0.24, 0.95, 15), limeSide, 9, 0.475, 2.5, scene);
  solid(new THREE.BoxGeometry(18.4, 0.07, 0.38), capMat, 0, 0.985, -5, scene);
  solid(new THREE.BoxGeometry(0.38, 0.07, 15), capMat, -9, 0.985, 2.5, scene);
  solid(new THREE.BoxGeometry(0.38, 0.07, 15), capMat, 9, 0.985, 2.5, scene);

  // Sombra de contacto: donde el muro toca el piso.
  const contact = contactTexture();
  const shade = (w, d, opacity) => new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: contact, color: 0x000000, transparent: true, opacity, depthWrite: false }),
  );
  const s1 = shade(18, 1.3, 0.42); s1.rotation.x = -Math.PI / 2; s1.position.set(0, 0.004, -4.23); scene.add(s1);
  const s2 = shade(18, 0.5, 0.3); s2.rotation.z = Math.PI; s2.position.set(0, 0.25, -4.872); scene.add(s2);
  const s3 = shade(15, 1.1, 0.36); s3.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); s3.position.set(-8.33, 0.004, 2.5); scene.add(s3);
  const s4 = shade(15, 1.1, 0.36); s4.rotation.set(-Math.PI / 2, 0, Math.PI / 2); s4.position.set(8.33, 0.004, 2.5); scene.add(s4);

  // Los muros que se mojan y se secan: el agua en la cara de adentro de los tres, y todo lo de la
  // azotea un poco más oscuro mientras está mojado.
  const wetMat = new THREE.MeshBasicMaterial({ color: 0x1d1b17, alphaMap: wetStreaks(7), transparent: true, opacity: 0, depthWrite: false });
  const wetSideMat = wetMat.clone();
  wetSideMat.alphaMap = wetStreaks(8, 896);
  const wetFront = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.95), wetMat);
  wetFront.position.set(0, 0.475, -4.875);
  const wetLeft = new THREE.Mesh(new THREE.PlaneGeometry(15, 0.95), wetSideMat);
  wetLeft.rotation.y = Math.PI / 2; wetLeft.position.set(-8.875, 0.475, 2.5);
  const wetRight = new THREE.Mesh(new THREE.PlaneGeometry(15, 0.95), wetSideMat);
  wetRight.rotation.y = -Math.PI / 2; wetRight.position.set(8.875, 0.475, 2.5);
  scene.add(wetFront, wetLeft, wetRight);
  const soaks = [concrete, lime, limeSide, floor.material];

  // Columna con las varillas esperando el segundo piso.
  solid(new THREE.BoxGeometry(0.32, 1.5, 0.32), concrete, -7.4, 0.75, -4.4, scene);
  const rust = std(0x5d3a26, 0.8);
  for (let i = 0; i < 4; i++) {
    const v = solid(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 5), rust, -7.4 + (i % 2 ? 0.1 : -0.1), 2.0, -4.4 + (i < 2 ? 0.1 : -0.1), scene);
    v.rotation.z = (r() - 0.5) * 0.14;
    v.rotation.x = (r() - 0.5) * 0.14;
  }

  // Tinaco: más cerca de la cámara y sobre una base baja (Kendry, 2026-12-11).
  const TX = 5.7, TZ = -2.7, TB = 0.45; // dónde, y el alto de la base
  solid(new THREE.BoxGeometry(1.2, TB, 1.2), concrete, TX, TB / 2, TZ, scene);
  const tankMat = std(0x1f3442, 0.42);
  solid(new THREE.CylinderGeometry(0.52, 0.56, 1.15, 32), tankMat, TX, TB + 0.575, TZ, scene);
  for (const y of [0.3, 0.6, 0.9]) solid(new THREE.TorusGeometry(0.545, 0.018, 6, 40), tankMat, TX, TB + y, TZ, scene).rotation.x = Math.PI / 2;
  const cap = solid(new THREE.SphereGeometry(0.52, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2), tankMat, TX, TB + 1.15, TZ, scene);
  cap.scale.y = 0.34;
  solid(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), tankMat, TX, TB + 1.35, TZ, scene);

  // Macetas con lengua de suegra, una ponchera y una cubeta.
  const clay = std(0x9c6a52, 0.9);
  const leaf = std(0x4f7048, 0.8);
  const leaf2 = std(0x7d9158, 0.8);
  for (const [x, z, sc] of [[-2.3, -4.45, 1], [-1.65, -4.5, 0.8], [4.9, -4.4, 1.25], [-5.6, -4.5, 0.95]]) {
    solid(new THREE.CylinderGeometry(0.2 * sc, 0.14 * sc, 0.3 * sc, 14), clay, x, 0.15 * sc, z, scene);
    for (let i = 0; i < 7; i++) {
      const h = (0.45 + r() * 0.5) * sc;
      const blade = solid(new THREE.ConeGeometry(0.045 * sc, h, 4), r() < 0.5 ? leaf : leaf2, x + (r() - 0.5) * 0.2 * sc, 0.3 * sc + h / 2 - 0.03, z + (r() - 0.5) * 0.2 * sc, scene);
      blade.scale.z = 0.35;
      blade.rotation.set((r() - 0.5) * 0.35, r() * 3, (r() - 0.5) * 0.35);
    }
  }
  plants(scene, clay);
  solid(new THREE.CylinderGeometry(0.4, 0.31, 0.2, 24), std(0x9a5a50, 0.6), -2.7, 0.1, -0.7, scene);
  solid(new THREE.CylinderGeometry(0.17, 0.14, 0.3, 18), std(0x3f5f80, 0.6), 3.7, 0.15, -1.2, scene);

  // Tendedero.
  const steel = std(0x3b3f42, 0.6);
  const a = new THREE.Vector3(-4.3, 2.25, -1.4);
  const b = new THREE.Vector3(3.1, 2.25, -2.1);
  solid(new THREE.CylinderGeometry(0.028, 0.028, 2.3, 8), steel, a.x, 1.15, a.z, scene);
  solid(new THREE.CylinderGeometry(0.028, 0.028, 2.3, 8), steel, b.x, 1.15, b.z, scene);
  const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).setY(1.92), b);
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), new THREE.LineBasicMaterial({ color: 0x2a2d30 })));

  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  const pinMat = std(0xc7a070, 0.8);
  // La ropa es tela de verdad: una malla de puntos con resortes (Verlet), colgada de los ganchos,
  // que están clavados en la cuerda. Entre gancho y gancho la tela cede; el viento la empuja.
  // Cuatro piezas, unos 800 puntos: menos de un milisegundo por cuadro.
  const ropeLen = a.distanceTo(b);
  const SEP = 0.075; // metros entre puntos de la malla
  const cloths = [
    [0.2, 1.7, 1.35, 0xf1eee4],
    [0.45, 0.75, 0.85, 0x3d8a8c],
    [0.62, 0.62, 1.05, 0x9c5f7c],
    [0.83, 0.95, 0.6, 0xd8c486],
  ].map(([t, w, h, color], i) => {
    const nx = Math.max(4, Math.round(w / SEP) + 1), ny = Math.max(4, Math.round(h / SEP) + 1);
    const dx = w / (nx - 1), dy = h / (ny - 1);
    const geo = new THREE.PlaneGeometry(w, h, nx - 1, ny - 1); // filas de arriba abajo, como la malla
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(geo, mat);
    // Echa sombra, pero no la recibe: con el mapa de sombras, grueso para algo tan fino, la tela
    // se sombreaba a sí misma con manchas dentadas que cambiaban en cada cuadro.
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    const n = nx * ny;
    const pos = new Float32Array(n * 3), prev = new Float32Array(n * 3);
    const fixed = new Map(); // índice → [x, y, z] del gancho
    const pins = Math.max(2, Math.round(w / 0.42));
    const pinCols = new Set(Array.from({ length: pins + 1 }, (_, j) => Math.round((j * (nx - 1)) / pins)));
    for (let col = 0; col < nx; col++) {
      const top = curve.getPoint(t + (col / (nx - 1) - 0.5) * (w / ropeLen));
      for (let row = 0; row < ny; row++) {
        const k = (row * nx + col) * 3;
        pos[k] = top.x; pos[k + 1] = top.y - 0.025 - row * dy; pos[k + 2] = top.z;
      }
      if (pinCols.has(col)) {
        fixed.set(col, [top.x, top.y - 0.025, top.z]);
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.075, 0.03), pinMat);
        pin.position.set(top.x, top.y - 0.012, top.z);
        pin.rotation.y = yaw;
        scene.add(pin);
      }
    }
    prev.set(pos);
    // Resortes: los de la trama, los de las diagonales y, saltando uno, los que le dan cuerpo.
    const links = [];
    const link = (p, q, len) => links.push(p, q, len);
    const D = Math.hypot(dx, dy);
    for (let row = 0; row < ny; row++) for (let col = 0; col < nx; col++) {
      const p = row * nx + col;
      if (col + 1 < nx) link(p, p + 1, dx);
      if (row + 1 < ny) link(p, p + nx, dy);
      if (col + 1 < nx && row + 1 < ny) { link(p, p + nx + 1, D); link(p + 1, p + nx, D); }
      if (col + 2 < nx) link(p, p + 2, dx * 2);
      if (row + 2 < ny) link(p, p + nx * 2, dy * 2);
    }
    return { mesh, nx, ny, pos, prev, fixed, links: Float32Array.from(links), phase: i * 1.9 + 0.4, acc: 0 };
  });
  // La cara de la ropa mira hacia aquí (a lo largo de la cuerda, el viento que le pega de frente).
  const clothNormal = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize();

  // Un paso de la tela: gravedad, viento con ráfagas y un temblor que recorre la tela.
  function stepCloth(c, h, time, wind, wx, wz) {
    const { pos, prev, nx, ny, links, fixed } = c;
    const face = wx * clothNormal.x + wz * clothNormal.z; // cuánto le pega de frente
    for (let p = 0; p < nx * ny; p++) {
      const k = p * 3;
      const col = p % nx, row = (p / nx) | 0;
      const x = pos[k], y = pos[k + 1], z = pos[k + 2];
      const gust = 0.55 + 0.45 * Math.sin(time * 1.3 + c.phase + x * 0.8);
      const flutter = Math.sin(time * 3.1 + col * 0.45 + row * 0.3 + c.phase) * 0.6 + Math.sin(time * 5.3 - col * 0.7 + c.phase * 2.1) * 0.3;
      const push = (face * 7 * gust + flutter * (0.4 + 1.6 * wind)) * wind;
      const ax = clothNormal.x * push + wx * wind * 1.2;
      const az = clothNormal.z * push + wz * wind * 1.2;
      const vx = (x - prev[k]) * 0.985, vy = (y - prev[k + 1]) * 0.985, vz = (z - prev[k + 2]) * 0.985;
      prev[k] = x; prev[k + 1] = y; prev[k + 2] = z;
      pos[k] = x + vx + ax * h * h;
      pos[k + 1] = y + vy - 9.8 * h * h;
      pos[k + 2] = z + vz + az * h * h;
    }
    for (let it = 0; it < 6; it++) {
      for (let l = 0; l < links.length; l += 3) {
        const p = links[l] * 3, q = links[l + 1] * 3, rest = links[l + 2];
        const ex = pos[q] - pos[p], ey = pos[q + 1] - pos[p + 1], ez = pos[q + 2] - pos[p + 2];
        const d = Math.hypot(ex, ey, ez) || 1e-6;
        const f = ((d - rest) / d) * 0.5;
        pos[p] += ex * f; pos[p + 1] += ey * f; pos[p + 2] += ez * f;
        pos[q] -= ex * f; pos[q + 1] -= ey * f; pos[q + 2] -= ez * f;
      }
      for (const [col, g] of fixed) { pos[col * 3] = g[0]; pos[col * 3 + 1] = g[1]; pos[col * 3 + 2] = g[2]; }
    }
  }
  // Que cuelgue quieta antes del primer cuadro.
  for (const c of cloths) for (let i = 0; i < 90; i++) stepCloth(c, 1 / 60, 0, 0, 0, 0);
  let clothTime = 0;

  // La ciudad: casas bajas hasta el malecón, torres al fondo, y el mar.
  const G = -22;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5000, 640), new THREE.MeshLambertMaterial({ color: 0x7e8276 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, G, -180);
  scene.add(ground);

  const seaU = {
    uDeep: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3() }, uSunColor: { value: new THREE.Color() },
    uTime: { value: 0 }, uFog: { value: world.cfg.fog }, uGlow: { value: 1 },
    uMoon: { value: new THREE.Vector3(0, -1, 0) }, uMoonGlow: { value: 0 },
  };
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(120000, 60000),
    new THREE.ShaderMaterial({ uniforms: seaU, vertexShader: seaVertex, fragmentShader: seaFragment, fog: false }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, G - 0.5, -480 - 30000);
  scene.add(sea);

  const palette = [0xf0ece2, 0xe8e2d5, 0xdfd8ca, 0xf2e3d3, 0xd3e3df, 0xead9c0, 0xd8dcdc, 0xe7c9b8, 0xbfd8da, 0xf4f1ea, 0xc9b9a6, 0xe9d7a6, 0xb9d0c0];
  const N = 2800;
  const roofMat = new THREE.MeshLambertMaterial({ color: 0x9f9c93 });
  const kinds = [
    { mat: facade(51, 3, 2, 3.8), mesh: null, n: 0 }, // casas
    { mat: facade(52, 5, 6, 3.6), mesh: null, n: 0 }, // edificios
    { mat: facade(53, 8, 18, 3.2), mesh: null, n: 0 }, // torres
  ];
  for (const kd of kinds) {
    // Las caras de arriba y abajo son techo; las otras cuatro, fachada.
    kd.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [kd.mat, kd.mat, roofMat, roofMat, kd.mat, kd.mat], N);
    scene.add(kd.mesh);
  }
  const tanks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.62, 0.68, 1.3, 10), new THREE.MeshLambertMaterial(), N);
  let nt = 0;
  const altos = [];
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    let x, z;
    do {
      x = (r() - 0.5) * 2000;
      z = -26 - Math.pow(r(), 1.15) * 440;
    } while (Math.abs(x) < 17 && z > -52);
    const k = r();
    const tower = k < 0.022 && z < -250;
    const mid = !tower && k < 0.13;
    const h = tower ? 30 + r() * 36 : mid ? 11 + r() * 9 : 3.2 + r() * 6;
    const wd = tower ? 12 + r() * 8 : 6 + r() * 10;
    const dp = tower ? wd : 6 + r() * 10;
    o.position.set(x, G + h / 2, z);
    o.scale.set(wd, h, dp);
    o.rotation.set(0, (r() - 0.5) * 0.1, 0);
    o.updateMatrix();
    const kd = kinds[tower ? 2 : mid ? 1 : 0];
    kd.mesh.setMatrixAt(kd.n, o.matrix);
    col.setHex(palette[Math.floor(r() * palette.length)]).multiplyScalar(0.8 + r() * 0.2);
    kd.mesh.setColorAt(kd.n++, col);
    if (tower || mid) altos.push({ x, z, h, wd, dp, giro: o.rotation.y, tower, col: col.getHex() });
    if (!tower && r() < 0.6) {
      o.position.set(x + (r() - 0.5) * wd * 0.5, G + h + 0.65, z + (r() - 0.5) * dp * 0.5);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      tanks.setMatrixAt(nt, o.matrix);
      tanks.setColorAt(nt++, col.setHex(r() < 0.6 ? 0x1c262d : 0x2a4a66));
    }
  }
  for (const kd of kinds) kd.mesh.count = kd.n;

  // Relieve de edificios y torres: una losa que sobresale en cada piso (los balcones corridos de
  // Santo Domingo), un pretil arriba y, en las torres, el cuarto de máquinas con sus tinacos y alguna
  // antena. Con su propio azar, para no mover la ciudad.
  const ra = rng(61);
  const caja = new THREE.BoxGeometry(1, 1, 1);
  const nLosas = altos.reduce((n, b) => n + Math.max(1, Math.floor(b.h / 3 + 0.3)), 0);
  const losas = new THREE.InstancedMesh(caja, new THREE.MeshLambertMaterial(), nLosas);
  const cuartos = new THREE.InstancedMesh(caja, new THREE.MeshLambertMaterial(), altos.length * 2);
  const antenas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 1, 5), new THREE.MeshLambertMaterial({ color: 0x55595c }), altos.length);
  let nl = 0, nc = 0, na = 0;
  const pon = (m, i, x, y, z, sx, sy, sz, giro) => {
    o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, giro, 0); o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  };
  for (const b of altos) {
    const pisos = Math.max(1, Math.floor(b.h / 3 + 0.3)), fh = b.h / pisos;
    const vuelo = b.tower ? 0.5 + ra() * 0.3 : 0.35 + ra() * 0.25;
    const claro = col.setHex(b.col).multiplyScalar(1.12).getHex();
    for (let k = 1; k < pisos; k++) {
      pon(losas, nl, b.x, G + k * fh, b.z, b.wd + vuelo * 2, 0.3, b.dp + vuelo * 2, b.giro);
      losas.setColorAt(nl++, col.setHex(claro));
    }
    // El pretil, un poco más alto que una losa.
    pon(losas, nl, b.x, G + b.h + 0.45, b.z, b.wd + 0.3, 0.9, b.dp + 0.3, b.giro);
    losas.setColorAt(nl++, col.setHex(claro));
    if (b.tower) {
      const cw = b.wd * (0.35 + ra() * 0.2), cd = b.dp * (0.35 + ra() * 0.2), ch = 3 + ra() * 1.5;
      const cx = b.x + (ra() - 0.5) * (b.wd - cw) * 0.6, cz = b.z + (ra() - 0.5) * (b.dp - cd) * 0.6;
      pon(cuartos, nc, cx, G + b.h + ch / 2, cz, cw, ch, cd, b.giro);
      cuartos.setColorAt(nc++, col.setHex(b.col).multiplyScalar(0.92));
      if (ra() < 0.5) { // un segundo volumen más bajo: escalera o tanque de concreto
        const w2 = b.wd * 0.2, d2 = b.dp * 0.25;
        pon(cuartos, nc, b.x - (cx - b.x) * 0.8, G + b.h + 1.1, b.z - (cz - b.z) * 0.8, w2, 2.2, d2, b.giro);
        cuartos.setColorAt(nc++, col.setHex(b.col).multiplyScalar(0.88));
      }
      for (let t = 0, nt2 = 2 + Math.floor(ra() * 3); t < nt2; t++) {
        o.position.set(b.x + (ra() - 0.5) * b.wd * 0.7, G + b.h + 0.65, b.z + (ra() - 0.5) * b.dp * 0.7);
        o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.updateMatrix();
        tanks.setMatrixAt(nt, o.matrix);
        tanks.setColorAt(nt++, col.setHex(ra() < 0.6 ? 0x1c262d : 0x2a4a66));
      }
      if (ra() < 0.6) {
        const alto = 5 + ra() * 7;
        pon(antenas, na++, cx + (ra() - 0.5) * cw * 0.6, G + b.h + ch + alto / 2, cz, 1, alto, 1, 0);
      }
    }
  }
  losas.count = nl; cuartos.count = nc; antenas.count = na;
  scene.add(losas, cuartos, antenas);
  tanks.count = nt;
  scene.add(tanks);

  const T = 900;
  const trees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial(), T);
  const greens = [0x3d5a3f, 0x4c6a3e, 0x35523c, 0x567245];
  for (let i = 0; i < T; i++) {
    const sc = 2.4 + r() * 3.4;
    o.position.set((r() - 0.5) * 2000, G + sc * 1.3, -24 - Math.pow(r(), 1.1) * 440);
    o.scale.set(sc * (0.9 + r() * 0.5), sc * (0.7 + r() * 0.6), sc * (0.9 + r() * 0.5));
    o.rotation.set(0, r() * 6, 0);
    o.updateMatrix();
    trees.setMatrixAt(i, o.matrix);
    trees.setColorAt(i, col.setHex(greens[Math.floor(r() * greens.length)]));
  }
  scene.add(trees);

  // Palmas entre las casas, y una grande pegada a la azotea: la palma de coco del Demo 1, que se
  // ve y se mueve como allá (palma.js).
  const lejos = [];
  for (let i = 0; i < 300; i++) {
    const sc = 0.8 + r() * 0.6;
    const x = (r() - 0.5) * 1700, z = -24 - Math.pow(r(), 1.2) * 430;
    lejos.push({ x, y: G, z, alto: 11 * sc * (0.9 + r() * 0.5), radio: 3.4 * sc });
    r(); r(); r(); // los tres sorteos del giro de antes, para no mover nada más
  }
  const palmas = crearPalmas(lejos, { semilla: 5 });
  const grande = crearPalmas([{ x: 10.8, y: G, z: -13.5, alto: 28.5, radio: 3.9 }], { semilla: 9, sombra: true });
  scene.add(...palmas.mallas, ...grande.mallas);
  let antes = null;
  const hacia = new THREE.Vector3();

  return {
    update(s) {
      const day = s.model.day;
      const m = s.model;
      seaU.uDeep.value.setRGB(0.008 * (0.1 + day), 0.16 * (0.1 + day), 0.3 * (0.1 + day));
      seaU.uHorizon.value.setRGB(...m.horizon);
      seaU.uSun.value.copy(world.sunDir);
      seaU.uMoon.value.copy(world.moonDir);
      seaU.uMoonGlow.value = s.lunaLuz * (1 - day) * s.sunVis;
      seaU.uSunColor.value.setRGB(...m.sunColor);
      seaU.uGlow.value = m.glow * s.sunVis;
      seaU.uTime.value = s.seconds;
      for (const kd of kinds) kd.mat.emissiveIntensity = 1.6 * smooth(0.45, 0.06, day);
      wetMat.opacity = wetSideMat.opacity = 0.42 * s.wet;
      for (const mat of soaks) mat.color.setScalar(1 - 0.3 * s.wet);
      // Las palmas: el viento del mundo, hacia donde sopla (s.from es de donde viene).
      const dt = antes === null ? 0 : Math.max(0, Math.min(0.1, s.seconds - antes));
      antes = s.seconds;
      world.dir((s.from * Math.PI) / 180, 0, hacia).negate();
      palmas.actualizar(s.dato, dt, hacia.x, hacia.z);
      grande.actualizar(s.dato, dt, hacia.x, hacia.z);

      // Ropa: la tela da pasos fijos de 1/60 s con el tiempo de la página (quieta si no hay
      // movimiento, con prefers-reduced-motion).
      const wind = Math.min(1.5, s.wind);
      clothTime += dt;
      for (const c of cloths) {
        c.acc = Math.min(c.acc + dt, 4 / 60);
        while (c.acc >= 1 / 60) { stepCloth(c, 1 / 60, clothTime, wind, hacia.x, hacia.z); c.acc -= 1 / 60; }
        const p = c.mesh.geometry.attributes.position;
        p.array.set(c.pos);
        p.needsUpdate = true;
        c.mesh.geometry.computeVertexNormals();
        // A contraluz la tela deja pasar el sol.
        c.mesh.material.emissiveIntensity = 0.16 * s.direct * Math.max(0, -world.sunDir.z);
      }
    },
  };
}

// ───────────────────────────── Unas rocas en el desierto de Sonora
function ridge(R, height, seed, color, scene) {
  const r = rng(seed);
  const N = 420;
  const span = 2.5;
  const knots = Array.from({ length: 64 }, () => r());
  const prof = (u) => {
    const f = (x, k) => {
      const p = x * k, i = Math.floor(p), t = p - i;
      const s = t * t * (3 - 2 * t);
      return knots[i % 64] * (1 - s) + knots[(i + 1) % 64] * s;
    };
    // Sierra volcánica: lomas anchas con dientes encima.
    const teeth = Math.abs(f(u + 0.5, 150) - 0.5) * 2;
    return f(u, 8) * 0.52 + f(u + 0.3, 21) * 0.26 + f(u + 0.7, 57) * 0.14 + teeth * 0.08;
  };
  const c = new THREE.Color(color);
  const pos = [], colors = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const th = (u - 0.5) * span;
    const env = 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * u), 0.8);
    const h = height * (0.2 + prof(u)) * env;
    const x = Math.sin(th) * R, z = -Math.cos(th) * R;
    pos.push(x, -2, z, x * 0.97, h, z * 0.97);
    colors.push(c.r * 0.8, c.g * 0.8, c.b * 0.82, c.r * 1.12, c.g * 1.1, c.b * 1.08);
    if (i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
}

// Una piedra: una esfera fina deformada con ruido, lisa y con su veta.
function rockGeometry(sx, sy, sz, seed, detail = 5) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = noise3(x * 1.5 + seed, y * 1.5, z * 1.5) * 0.58 + noise3(x * 3.7 + seed, y * 3.7, z * 3.7 + 5) * 0.28 + noise3(x * 9 + 3, y * 9 + seed, z * 9) * 0.14;
    const crack = Math.pow(Math.abs(noise3(x * 2.6, y * 2.6 + seed, z * 2.6) - 0.5) * 2, 0.5);
    const k = (0.66 + 0.62 * n) * (0.9 + 0.1 * crack);
    const X = x * k * sx, Y = Math.max(-0.12, y * k * sy), Z = z * k * sz;
    p.setXYZ(i, X, Y, Z);
    uv[i * 2] = X * 0.5 + Z * 0.31;
    uv[i * 2 + 1] = Y * 0.55 + Z * 0.17;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

function saguaro(h, arms, mats) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  add(new THREE.CapsuleGeometry(0.21, h, 8, 22), mats.trunk, 0, h / 2, 0);
  arms.forEach(([side, at, up]) => {
    const pts = [
      new THREE.Vector3(side * 0.12, at, 0),
      new THREE.Vector3(side * 0.5, at + 0.02, 0),
      new THREE.Vector3(side * 0.74, at + 0.3, 0),
      new THREE.Vector3(side * 0.76, at + up, 0),
    ];
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 0.145, 14, false), mats.arm, 0, 0, 0);
    add(new THREE.SphereGeometry(0.145, 14, 8), mats.arm, side * 0.76, at + up, 0);
  });
  return g;
}

function ribs(vertical) {
  const c = document.createElement('canvas');
  c.width = vertical ? 256 : 4; c.height = vertical ? 4 : 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 256; i++) {
    const v = 0.5 + 0.5 * Math.cos((i / 256) * Math.PI * 2 * 15);
    const l = Math.round(150 + 105 * Math.pow(v, 0.7));
    g.fillStyle = `rgb(${l},${l},${l})`;
    if (vertical) g.fillRect(i, 0, 1, 4); else g.fillRect(0, i, 4, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function buildSonora(world) {
  const { scene } = world;
  const r = rng(1600);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60000, 60000),
    textured(surface(21, '#c9a680', { stains: 12, repeat: [2600, 2600] })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  ridge(5200, 560, 11, 0x6b5a68, scene);
  ridge(3300, 360, 23, 0x7a6259, scene);
  ridge(1900, 170, 37, 0x86694f, scene);

  const stoneA = textured(surface(31, '#bfa089', { stains: 16, strata: 9, repeat: [1, 1] }));
  const stoneB = textured(surface(32, '#ccae96', { stains: 16, strata: 7, repeat: [1, 1] }));
  [
    [1.7, 1.5, 0.62, 1.1, -1.2, -4.2, 3, stoneA],
    [1.0, 1.2, 0.8, 1.0, 1.6, -5.4, 5, stoneB],
    [0.6, 1.3, 0.7, 1.0, 0.9, -2.9, 8, stoneA],
    [1.3, 1.1, 1.0, 1.2, -4.6, -7.5, 13, stoneB],
    [0.45, 1.0, 0.7, 1.2, -3.0, -2.4, 21, stoneB],
    [2.2, 1.3, 0.9, 1.0, 7.5, -12, 34, stoneA],
    [1.5, 1.4, 0.7, 1.0, -9.5, -13, 55, stoneA],
  ].forEach(([rad, sx, sy, sz, x, z, seed, mat]) => {
    const m = new THREE.Mesh(rockGeometry(sx, sy, sz, seed), mat);
    m.scale.setScalar(rad);
    m.position.set(x, rad * sy * 0.3, z);
    m.rotation.y = seed;
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  });

  // Piedras sueltas, grava y pasto seco: el suelo del desierto no está vacío.
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  const loose = new THREE.InstancedMesh(rockGeometry(1.2, 0.7, 1, 77, 3), stoneB, 90);
  loose.castShadow = true;
  loose.receiveShadow = true;
  for (let i = 0; i < 90; i++) {
    const sc = 0.1 + Math.pow(r(), 2.2) * 0.55;
    o.position.set((r() - 0.5) * 60, sc * 0.2, 5 - Math.pow(r(), 1.1) * 60);
    o.scale.set(sc, sc * (0.7 + r() * 0.5), sc * (0.8 + r() * 0.5));
    o.rotation.set(0, r() * 6, 0);
    o.updateMatrix();
    loose.setMatrixAt(i, o.matrix);
  }
  scene.add(loose);

  const gravel = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), 1600);
  gravel.receiveShadow = true;
  for (let i = 0; i < 1600; i++) {
    const sc = 0.025 + r() * 0.07;
    o.position.set((r() - 0.5) * 34, sc * 0.4, 7 - Math.pow(r(), 1.2) * 34);
    o.scale.set(sc, sc * 0.6, sc);
    o.rotation.set(r() * 6, r() * 6, 0);
    o.updateMatrix();
    gravel.setMatrixAt(i, o.matrix);
    gravel.setColorAt(i, col.setHex(r() < 0.5 ? 0x8f7462 : 0xbfa286).multiplyScalar(0.8 + r() * 0.3));
  }
  scene.add(gravel);

  const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.022, 1, 3), new THREE.MeshLambertMaterial(), 4000);
  for (let i = 0; i < 4000; i += 10) {
    const cx = (r() - 0.5) * 150, cz = 6 - Math.pow(r(), 1.2) * 150;
    const tint = col.setHex(r() < 0.6 ? 0xc9b47a : 0xa99a62).multiplyScalar(0.85 + r() * 0.25).clone();
    for (let j = 0; j < 10; j++) {
      const hgt = 0.16 + r() * 0.3;
      o.position.set(cx + (r() - 0.5) * 0.25, hgt / 2, cz + (r() - 0.5) * 0.25);
      o.scale.set(1, hgt, 1);
      o.rotation.set((r() - 0.5) * 1.0, r() * 6, (r() - 0.5) * 1.0);
      o.updateMatrix();
      grass.setMatrixAt(i + j, o.matrix);
      grass.setColorAt(i + j, tint);
    }
  }
  scene.add(grass);

  const ribV = ribs(true), ribH = ribs(false);
  const mats = {
    trunk: new THREE.MeshStandardMaterial({ color: 0x93ad78, map: ribV, bumpMap: ribV, bumpScale: 2.2, roughness: 0.85 }),
    arm: new THREE.MeshStandardMaterial({ color: 0x93ad78, map: ribH, bumpMap: ribH, bumpScale: 2.2, roughness: 0.85 }),
  };
  [
    [4.4, -8, 4.6, [[1, 2.2, 1.5], [-1, 2.9, 1.0]]],
    [-7.5, -15, 5.6, [[-1, 2.6, 1.9]]],
    [11, -24, 6.2, [[1, 3.0, 1.6], [-1, 2.4, 2.2]]],
    [-16, -34, 5.0, []],
    [2, -46, 6.5, [[1, 3.2, 1.4]]],
    [22, -60, 5.8, [[-1, 2.8, 1.8]]],
    [-30, -70, 6.0, [[1, 2.5, 2.0], [-1, 3.4, 1.2]]],
    [38, -95, 6.4, [[1, 3.0, 1.6]]],
    [-52, -120, 5.5, [[-1, 2.6, 1.5]]],
    [14, -140, 6.8, [[1, 3.4, 1.5], [-1, 2.7, 2.0]]],
    [-20, -180, 6.0, []],
    [60, -200, 6.2, [[-1, 3.0, 1.7]]],
  ].forEach(([x, z, h, arms]) => {
    const s = saguaro(h, arms, mats);
    s.position.set(x, 0, z);
    s.rotation.y = r() * 6;
    scene.add(s);
  });

  // Gobernadora y otros matorrales.
  const B = 700;
  const bushes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial(), B);
  for (let i = 0; i < B; i++) {
    const s = 0.35 + r() * 0.75;
    let x, z;
    do {
      x = (r() - 0.5) * 620;
      z = 4 - Math.pow(r(), 1.3) * 620;
    } while (Math.abs(x) < 11 && z > -16);
    o.position.set(x, s * 0.4, z);
    o.scale.set(s * (1.1 + r() * 0.5), s * (0.6 + r() * 0.4), s * (1.1 + r() * 0.5));
    o.rotation.set(0, r() * 6, 0);
    o.updateMatrix();
    bushes.setMatrixAt(i, o.matrix);
    bushes.setColorAt(i, col.setHex([0x6f6b44, 0x7b7a4a, 0x5d6340, 0x8a8454][Math.floor(r() * 4)]));
  }
  scene.add(bushes);
  return {};
}

// ───────────────────────────── Los números de cada lugar
export const SANTO_DOMINGO = {
  name: 'Santo Domingo',
  utcOffset: -4,
  viewAz: 226, // hacia el suroeste: el mar a la izquierda y el sol de la tarde de frente
  eye: [0.2, 1.62, 8.2], look: [0, 5.3, -20], fov: 44,
  shadowCenter: [0, 0, 0],
  fog: 0.0016, haze: 0.3,
  lat: 18.49, lon: -69.93,
  // Brillo del cielo en el cenit, noche clara sin luna, en mag/arcsec² (D-0045). Llegará en el archivo
  // del lugar como lugar.cielo.brillo (m-0031); hasta entonces, el mismo número aquí.
  cieloBrillo: 17.3,
  bounce: 0x8a8478, seed: 4.2,
  build: buildAzotea,
  // Su cielo es el del Demo 1 que corre (D-0033, D-0034).
  vivo: crearVivo('demos/demo-1/'),
};

export const TUCSON = {
  name: 'Tucson',
  utcOffset: -7,
  viewAz: 222, // hacia el suroeste, donde cae el sol de la tarde
  eye: [0.4, 1.5, 7.2], look: [0, 4.6, -20], fov: 44,
  shadowCenter: [0, 0, -3],
  fog: 0.00021, haze: 0.05,
  lat: 32.27, lon: -111.15,
  cieloBrillo: 20.7, // el medio de la zona 4b del atlas, en Gates Pass
  bounce: 0xa98562, seed: 9.6,
  build: buildSonora,
  // Su cielo es el del Demo 2 que corre (D-0034). Sus rayos no se pintan en la portada.
  vivo: crearVivo('demos/demo-2/'),
};
