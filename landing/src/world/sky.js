import * as THREE from 'three';
import { smooth, lerp } from './ruido.js';

const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Colores del cielo (RGB lineal) a partir del seno de la elevación del sol.
// Lo usan el shader, la niebla, las luces y el tema de la página.
// `ciudad` (0 a 1) es cuánta luz echa la ciudad al cielo de noche: arriba queda negro pardo en vez
// de azul, el horizonte se aclara a naranja y las nubes bajas son lo más claro, alumbradas desde
// abajo (referencias-noche.md).
export function skyModel(se, haze, ciudad = 0) {
  const day = smooth(-0.1, 0.22, se);
  const high = smooth(0.0, 0.32, se);
  const tw = Math.exp(-Math.pow((se - 0.03) / 0.15, 2));
  let zenith = mix3(mix3([0.0035, 0.006, 0.016], [0.0040, 0.0041, 0.0046], ciudad), [0.035, 0.17, 0.56], day);
  zenith = [zenith[0] + tw * 0.03, zenith[1] + tw * 0.012, zenith[2] + tw * 0.05];
  let horizon = mix3(mix3([0.008, 0.013, 0.028], [0.024, 0.023, 0.023], ciudad), [0.46, 0.64, 0.84], day);
  horizon = mix3(horizon, [0.86 * day, 0.87 * day, 0.88 * day], haze * 0.6);
  const warm = [1.0, 0.4, 0.13].map((c) => c * (0.15 + 0.85 * smooth(-0.14, 0.04, se)));
  const sunColor = mix3([1.0, 0.3, 0.07], [1.0, 0.95, 0.86], high);
  const litDay = mix3(sunColor, [1, 1, 1], 0.35 + 0.65 * high);
  const cloudLit = mix3(mix3([0.02, 0.026, 0.045], [0.033, 0.032, 0.032], ciudad), litDay, day).map((c) => c * (0.3 + 0.82 * day));
  const cloudShade = mix3(zenith, horizon, 0.55).map((c) => c * 0.62 + 0.004);
  return {
    day,
    ciudad,
    zenith,
    horizon,
    warm,
    warmAmount: tw * smooth(-0.2, -0.04, se),
    sunColor,
    cloudLit,
    cloudShade,
    glow: smooth(-0.09, 0.03, se),
    sunLight: 2.8 * smooth(-0.015, 0.2, se),
  };
}

// El ruido y la densidad de los cúmulos, compartidos con las estrellas (estrellas.js) para que las
// nubes las tapen. Usa uDrift, uSeed y uCover, que declara cada shader.
export const NUBES_GLSL = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s;
}
float densidadNubes(vec3 d) {
  if (d.y <= 0.0) return 0.0;
  vec2 p = d.xz / (d.y + 0.11) * 1.25 + uDrift + uSeed;
  float n = fbm(p) * 0.78 + fbm(p * 3.1 + 5.0) * 0.22;
  float th = mix(0.74, 0.3, uCover);
  return smoothstep(th, th + 0.09, n) * (0.35 + 0.65 * smoothstep(0.0, 0.16, d.y));
}
`;

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const fragment = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform vec3 uSun, uMoon, uZenith, uHorizon, uWarm, uSunColor, uCloudLit, uCloudShade;
uniform float uTime, uCover, uSeed, uDay, uRain, uGlow, uWarmAmount, uCiudad, uMoonVis;
uniform vec2 uDrift; // cuánto ha soplado el viento sobre las nubes, acumulado

${NUBES_GLSL}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  float sd = max(dot(d, uSun), 0.0);
  vec2 dh = normalize(d.xz + 1e-5), sh = normalize(uSun.xz + 1e-5);
  float toward = pow(max(dot(dh, sh), 0.0), 3.0);

  vec3 col = mix(uHorizon, uZenith, 1.0 - exp(-h * 3.4));
  col = mix(col, uWarm, uWarmAmount * exp(-h * 5.5) * (0.22 + 0.78 * toward));
  col += uSunColor * (pow(sd, 420.0) * 1.6 + pow(sd, 28.0) * 0.2 + pow(sd, 5.0) * 0.07) * uGlow;
  col += uSunColor * smoothstep(0.99986, 0.99995, dot(d, uSun)) * 24.0 * uGlow;

  // Las estrellas y los planetas de verdad van aparte (estrellas.js).

  // La luna: un disco de medio grado, alumbrado por donde le da el sol (la fase sale sola de las
  // dos direcciones), con un halo ancho. Baja, amarillenta. Las nubes la tapan, más abajo.
  if (uMoonVis > 0.0 && uMoon.y > -0.02) {
    float R = 0.0048; // radio en radianes, ~0,27°
    float c = dot(d, uMoon);
    vec3 rgt = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0)));
    vec3 upv = cross(rgt, uMoon);
    vec3 o = d - uMoon * c;
    vec2 xy = vec2(dot(o, rgt), dot(o, upv)) / R;
    float r2 = dot(xy, xy);
    vec3 tinte = mix(vec3(1.0, 0.78, 0.5), vec3(0.95, 0.96, 1.0), smoothstep(0.02, 0.35, uMoon.y));
    float fase = max(dot(uMoon, -uSun) * 0.5 + 0.5, 0.0); // 1 llena, 0 nueva
    if (r2 < 1.0 && c > 0.0) {
      vec3 n = xy.x * rgt + xy.y * upv - sqrt(1.0 - r2) * uMoon;
      float lit = smoothstep(-0.04, 0.06, dot(n, uSun));
      float manchas = 0.86 + 0.14 * noise(xy * 2.3 + 4.0);
      float borde = 1.0 - smoothstep(0.86, 1.0, sqrt(r2));
      col = mix(col, tinte * (0.015 + 3.2 * lit * manchas), borde * uMoonVis);
    }
    float halo = (pow(max(c, 0.0), 9000.0) * 0.5 + pow(max(c, 0.0), 600.0) * 0.08) * fase * fase;
    col += tinte * halo * uMoonVis * smoothstep(-0.02, 0.05, uMoon.y);
  }

  if (d.y > 0.0) {
    // Cirros altos, finos y estirados.
    vec2 q = d.xz / (d.y + 0.25) * vec2(0.45, 2.1) + uDrift * 0.35 + uSeed * 1.7;
    float ci = smoothstep(0.5, 0.82, fbm(q)) * 0.3 * smoothstep(0.04, 0.3, d.y);
    col = mix(col, uCloudLit, ci);

    // Cumulos: borde definido, cara al sol clara y base mas oscura.
    vec2 p = d.xz / (d.y + 0.11) * 1.25 + uDrift + uSeed;
    float n = fbm(p) * 0.78 + fbm(p * 3.1 + 5.0) * 0.22;
    float th = mix(0.74, 0.3, uCover);
    float dens = smoothstep(th, th + 0.09, n);
    float thick = smoothstep(th, th + 0.3, n);
    float shade = fbm(p + sh * 0.25) * 0.78 + 0.11;
    float lit = smoothstep(-0.1, 0.2, n - shade);
    float bright = clamp(0.42 + 0.7 * lit - 0.38 * thick * (1.0 - lit), 0.0, 1.0);
    vec3 cc = mix(uCloudShade, uCloudLit, bright);
    cc += uSunColor * pow(sd, 7.0) * 0.6 * uGlow * (1.0 - dens * 0.55);
    float fade = smoothstep(0.0, 0.16, d.y);
    col = mix(col, mix(uHorizon, cc, 0.25 + 0.75 * fade), dens * (0.35 + 0.65 * fade));

    // Lluvia a lo lejos: cortinas bajo las nubes del horizonte.
    float az = atan(d.x, -d.z);
    float cell = smoothstep(0.55, 0.8, noise(vec2(az * 2.4 + uSeed * 3.0, uTime * 0.0015)));
    float shaft = cell * uRain * (1.0 - smoothstep(0.03, 0.3, d.y));
    float streak = 0.7 + 0.3 * noise(vec2(az * 110.0 + d.y * 34.0, d.y * 9.0 - uTime * 0.5));
    col = mix(col, uCloudShade * 0.8, shaft * 0.8 * streak);
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createSky() {
  const uniforms = {
    uSun: { value: new THREE.Vector3(0, 1, 0) },
    uMoon: { value: new THREE.Vector3(0, -1, 0) },
    uMoonVis: { value: 0 },
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uWarm: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uCloudLit: { value: new THREE.Color() },
    uCloudShade: { value: new THREE.Color() },
    uTime: { value: 0 },
    uCover: { value: 0.4 },
    uSeed: { value: 0 },
    uDay: { value: 1 },
    uRain: { value: 0 },
    uGlow: { value: 1 },
    uWarmAmount: { value: 0 },
    uCiudad: { value: 0 },
    uDrift: { value: new THREE.Vector2() },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}
