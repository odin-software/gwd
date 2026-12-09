// El cielo de la maqueta: un degradado del horizonte al cénit que depende de la altura
// del sol, un resplandor alrededor del sol y un gris que lo cubre con las nubes.
// Es provisional: el cielo de verdad es su propio elemento, con su ficha.

import * as THREE from 'three';
import { glslNubes } from './nubes.js';
import { glslAguaceros, glslCortina } from './cortina.js';

// Colores por altura del sol, en grados. Primera pasada, a ojo, con las fotos de la azotea
// para el mediodía. Se afinan cuando se trabaje el elemento "cielo".
const PALETA = [
  { altura: -18, cenit: '#070b16', horizonte: '#0e1424', luz: '#000000' },
  { altura: -8,  cenit: '#111c36', horizonte: '#2a3150', luz: '#000000' },
  { altura: -3,  cenit: '#24365e', horizonte: '#b0645a', luz: '#6a3a40' },
  { altura: 0,   cenit: '#33508a', horizonte: '#f08a58', luz: '#ff9a5a' },
  { altura: 5,   cenit: '#3a66aa', horizonte: '#f2b98a', luz: '#ffc38a' },
  { altura: 15,  cenit: '#3468b8', horizonte: '#c9d7e6', luz: '#ffe6c8' },
  { altura: 40,  cenit: '#2c62bc', horizonte: '#b4cdea', luz: '#fff4e6' },
  { altura: 90,  cenit: '#295fbc', horizonte: '#b0cbea', luz: '#ffffff' },
];

const GRIS_NUBLADO = new THREE.Color('#9aa3ad');
const GRIS_AGUACERO = new THREE.Color('#6c747e'); // gris frío, sin el pardo de Bangalore
const GRIS_NUBLADO_NOCHE = new THREE.Color('#151922');

function colorEnPaleta(altura, clave) {
  if (altura <= PALETA[0].altura) return new THREE.Color(PALETA[0][clave]);
  for (let i = 0; i < PALETA.length - 1; i++) {
    const a = PALETA[i];
    const b = PALETA[i + 1];
    if (altura <= b.altura) {
      const t = (altura - a.altura) / (b.altura - a.altura);
      return new THREE.Color(a[clave]).lerp(new THREE.Color(b[clave]), t);
    }
  }
  return new THREE.Color(PALETA[PALETA.length - 1][clave]);
}

// Qué tan de día es: 0 de noche, 1 con el sol alto.
export function claridad(altura) {
  return THREE.MathUtils.smoothstep(altura, -10, 12);
}

// Los colores del momento: los usa el cielo, la niebla de distancia y la luz.
export function coloresDelMomento(d) {
  // Las nubes ya se dibujan una por una: el gris de todo el cielo solo entra cuando está casi cubierto.
  const cubierto = THREE.MathUtils.smoothstep(d.nubes, 0.6, 1.0);
  // Qué tanto se nota la lluvia, de 0 a 1: la llovizna ya cuenta y un aguacero de 15 mm/h
  // casi llega al tope. Las clases de la OMM van de 2.5 en 2.5 a 10 y a 50 mm/h: la vista
  // mira la fuerza en escala de veces, no de milímetros.
  const lluvia = 1 - Math.exp(-d.lluvia / 5);
  const gris = GRIS_NUBLADO_NOCHE.clone().lerp(GRIS_NUBLADO.clone().lerp(GRIS_AGUACERO, lluvia), claridad(d.sol_altura));
  const tapado = Math.min(1, cubierto * 0.85 + lluvia * 0.7);

  const cenit = colorEnPaleta(d.sol_altura, 'cenit').lerp(gris.clone().multiplyScalar(0.85), tapado);
  const horizonte = colorEnPaleta(d.sol_altura, 'horizonte').lerp(gris, tapado);
  const luz = colorEnPaleta(d.sol_altura, 'luz');
  return { cenit, horizonte, luz, tapado, lluvia };
}

// El color del horizonte hacia un rumbo dado, con la misma regla que el cielo.
export function horizonteHacia(colores, haciaSol, rumbo) {
  const r = THREE.MathUtils.degToRad(rumbo);
  const a = new THREE.Vector2(Math.sin(r), -Math.cos(r));
  const b = new THREE.Vector2(haciaSol.x, haciaSol.z).normalize();
  const lado = 0.5 + 0.5 * a.dot(b);
  const bajo = 1 - THREE.MathUtils.smoothstep(haciaSol.y, 0.05, 0.45);
  const opuesto = colores.cenit.clone().multiplyScalar(1.3).add(new THREE.Color(0.08, 0.08, 0.1)).lerp(colores.horizonte, 0.15);
  const mezcla = opuesto.lerp(colores.horizonte, lado * lado);
  return colores.horizonte.clone().lerp(mezcla, bajo * (1 - colores.tapado));
}

export function crearCielo(nubes, cortina) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      cenit: { value: new THREE.Color() },
      horizonte: { value: new THREE.Color() },
      luz: { value: new THREE.Color() },
      haciaSol: { value: new THREE.Vector3(0, 1, 0) },
      tapado: { value: 0 },
      ...nubes.uniforms,
      ...cortina.uniforms,
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mundo = modelMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * mundo;
        gl_Position.z = gl_Position.w; // siempre al fondo
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 cenit;
      uniform vec3 horizonte;
      uniform vec3 luz;
      uniform vec3 haciaSol;
      uniform float tapado;
      varying vec3 vDir;
      ${glslAguaceros}
      ${glslNubes}
      ${glslCortina}
      // Cuando el sol está bajo, el horizonte es cálido solo de su lado; del otro lado
      // queda un azul claro con apenas un toque rosado (lectura de Claude, sin verificar).
      vec3 horizonteHacia(vec3 dir) {
        vec2 a = normalize(dir.xz + 1e-5);
        vec2 b = normalize(haciaSol.xz + 1e-5);
        float lado = 0.5 + 0.5 * dot(a, b);
        float bajo = 1.0 - smoothstep(0.05, 0.45, haciaSol.y);
        vec3 opuesto = mix(cenit * 1.3 + vec3(0.08, 0.08, 0.1), horizonte, 0.15);
        return mix(horizonte, mix(opuesto, horizonte, pow(lado, 2.0)), bajo * (1.0 - tapado));
      }
      void main() {
        vec3 dir = normalize(vDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 horiz = horizonteHacia(dir);
        vec3 color = mix(horiz, cenit, pow(h, 0.45));
        // Bajo el horizonte, el color del horizonte un poco más oscuro.
        if (dir.y < 0.0) color = horiz * 0.9;
        float cerca = max(dot(dir, normalize(haciaSol)), 0.0);
        float libre = 1.0 - tapado;
        // Resplandor ancho cerca del sol, más fuerte cuando está bajo.
        float bajo = 1.0 - smoothstep(0.0, 0.5, haciaSol.y);
        color += luz * pow(cerca, 6.0) * 0.35 * bajo * libre;
        // El disco del sol: medio grado de radio, y solo si el cielo está abierto.
        color = mix(color, vec3(1.0, 0.98, 0.92), smoothstep(0.99994, 0.99997, cerca) * libre * libre);
        // Las nubes, delante del cielo.
        vec4 nube = nubesEn(cameraPosition, dir, normalize(haciaSol), horiz);
        color = color * (1.0 - nube.a) + nube.rgb;
        // La lluvia, delante de las nubes: cae de su base.
        vec4 lluvia = cortinaEn(cameraPosition, dir, 1.0e9, normalize(haciaSol));
        color = color * (1.0 - lluvia.a) + lluvia.rgb;
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const malla = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), material);
  malla.frustumCulled = false;
  malla.renderOrder = -1;

  function actualizar(colores, haciaSol) {
    material.uniforms.cenit.value.copy(colores.cenit);
    material.uniforms.horizonte.value.copy(colores.horizonte);
    material.uniforms.luz.value.copy(colores.luz);
    material.uniforms.haciaSol.value.copy(haciaSol);
    material.uniforms.tapado.value = colores.tapado;
  }

  return { malla, actualizar };
}
