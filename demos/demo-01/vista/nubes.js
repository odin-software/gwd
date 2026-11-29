// Las nubes (V-0007): volúmenes hechos con racimos de esferas, sombreados en pocas bandas,
// con la base plana y movidos por el viento.
//
// Mientras el contrato dé solo una cifra de nubes (versión 1), todas son cúmulos: la clase
// de nube más común en Santo Domingo. Las torres y el velo alto llegan cuando el contrato
// diga qué clase hay (encargo v-0002); la vista no lo decide sola.

import * as THREE from 'three';
import { direccionDeRumbo, OJO } from './escena.js';

const BASE = 750;            // altura de la base de los cúmulos, en metros (sin verificar para Santo Domingo)
const LADO = 44000;          // las nubes viven en un cuadrado de este lado alrededor de la azotea
const RACIMOS = 190;
const ESFERAS_POR_RACIMO = 14;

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

const vertexShader = /* glsl */`
  varying vec3 vMundo;
  varying vec3 vNormal;
  varying vec4 vEsfera;   // centro y radio de esta esfera, en el mundo
  void main() {
    mat4 m = modelMatrix * instanceMatrix;
    vEsfera = vec4((m * vec4(0.0, 0.0, 0.0, 1.0)).xyz, length(m[0].xyz));
    vec4 mundo = m * vec4(position, 1.0);
    vMundo = mundo.xyz;
    vNormal = normalize(mat3(m) * normal);
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`;

const fragmentShader = /* glsl */`
  uniform mat4 projectionMatrix;   // three la sube igual; en el fragmento hay que declararla
  uniform vec3 haciaSol;
  uniform vec3 luz;
  uniform vec3 cenit;
  uniform vec3 horizonte;
  uniform float base;
  uniform float fuerzaSol;   // 0 de noche o muy tapado, 1 a pleno sol
  uniform float dia;         // claridad: 0 de noche, 1 de día
  uniform float lluvia;      // 0 a 1
  varying vec3 vMundo;
  varying vec3 vNormal;
  varying vec4 vEsfera;

  void main() {
    if (vMundo.y < base) discard;          // la base plana
    vec3 n = normalize(vNormal);
    // Desde abajo, el corte deja ver el interior de las esferas: eso se pinta como la panza
    // plana de la nube, en sombra.
    bool panzaPlana = !gl_FrontFacing;
    vec3 v = normalize(cameraPosition - vMundo);
    float ndl = dot(n, normalize(haciaSol));

    // Tres bandas, con el borde apenas suavizado.
    float banda = 0.22
      + 0.38 * smoothstep(-0.28, -0.12, ndl)
      + 0.40 * smoothstep(0.26, 0.42, ndl);

    // Cerca de la base, más oscuro: la panza de la nube.
    float panza = smoothstep(base, base + 260.0, vMundo.y);
    banda *= mix(0.72, 1.0, panza);

    vec3 sombra = mix(cenit, horizonte, 0.45) * 0.92;      // gris azulado, teñido del cielo
    vec3 iluminado = mix(vec3(0.96), luz, 0.55);
    vec3 color = mix(sombra, iluminado, banda * fuerzaSol + (1.0 - fuerzaSol) * 0.35);
    if (panzaPlana) {
      // La panza es plana de verdad: se pone en el punto donde la mirada corta la base,
      // así todas las esferas de abajo dan la misma superficie.
      vec3 rayo = normalize(vMundo - cameraPosition);
      float t = (base - cameraPosition.y) / max(rayo.y, 1e-4);
      vec3 puntoEnBase = cameraPosition + rayo * t;
      // Solo cuenta donde la mirada entra por el corte de esta esfera.
      if (distance(puntoEnBase, vEsfera.xyz) > vEsfera.w) discard;
      // Un pelo más cerca que la base real, para que no pelee con los bordes de las esferas.
      vec4 enBase = projectionMatrix * viewMatrix * vec4(mix(cameraPosition, puntoEnBase, 0.998), 1.0);
      gl_FragDepth = clamp((enBase.z / enBase.w) * 0.5 + 0.5, 0.0, 1.0);
      color = sombra * 0.8;
    } else {
      gl_FragDepth = gl_FragCoord.z;
    }

    // El borde encendido cuando el sol está detrás de la nube.
    float contraluz = pow(max(dot(-v, normalize(haciaSol)), 0.0), 6.0);
    float borde = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    if (!panzaPlana) color += luz * borde * contraluz * 0.9 * fuerzaSol;

    // De noche, la nube es una forma oscura apenas más clara que el cielo.
    vec3 noche = cenit * 1.25 + vec3(0.01, 0.012, 0.02);
    color = mix(noche, color, dia);

    // Con lluvia, todo más gris y más oscuro.
    color = mix(color, horizonte * 0.85, lluvia * 0.6);

    // Lo lejano se funde con el horizonte.
    float lejos = 1.0 - exp(-length(vMundo - cameraPosition) / 26000.0);
    color = mix(color, horizonte, lejos * 0.75);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`;

export function crearNubes() {
  const azar = azarConSemilla(1955);
  const racimos = [];
  for (let i = 0; i < RACIMOS; i++) {
    const ancho = 500 + azar() * 1300;
    const alto = 220 + azar() * 380;
    const esferas = [];
    const cuantas = Math.round(ESFERAS_POR_RACIMO * (0.6 + azar() * 0.8));
    for (let k = 0; k < cuantas; k++) {
      // Más esferas y más grandes al centro; las de arriba hacen la coliflor.
      const t = azar();
      const r = (0.28 + azar() * 0.3) * ancho * (1 - 0.4 * Math.abs(t - 0.5));
      esferas.push({
        x: (t - 0.5) * ancho * 0.9,
        y: azar() * alto * 0.8,
        z: (azar() - 0.5) * ancho * 0.5,
        r: r * 0.6,
      });
    }
    racimos.push({
      x: (azar() - 0.5) * LADO,
      z: (azar() - 0.5) * LADO,
      umbral: azar(),       // con qué fracción de nubes aparece este racimo
      esferas,
    });
  }

  const total = racimos.reduce((s, r) => s + r.esferas.length, 0);
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    fog: false,
    side: THREE.DoubleSide,
    uniforms: {
      haciaSol: { value: new THREE.Vector3(0, 1, 0) },
      luz: { value: new THREE.Color() },
      cenit: { value: new THREE.Color() },
      horizonte: { value: new THREE.Color() },
      base: { value: BASE },
      fuerzaSol: { value: 1 },
      dia: { value: 1 },
      lluvia: { value: 0 },
    },
  });
  const malla = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 4), material, total);
  malla.frustumCulled = false;

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const corrimiento = new THREE.Vector2(0, 0);

  function envolver(v) {
    return ((((v + LADO / 2) % LADO) + LADO) % LADO) - LADO / 2;
  }

  // segundosSimulados: cuánto avanzó el reloj de la simulación desde el cuadro anterior.
  function actualizar(d, colores, haciaSol, claridadDelDia, segundosSimulados) {
    // El viento de arriba sopla más que el de la calle (lectura de Claude, sin verificar).
    const haciaDonde = direccionDeRumbo((d.viento_rumbo + 180) % 360);
    const velocidad = (d.viento_fuerza * 1.6) / 3.6; // m/s
    corrimiento.x += haciaDonde.x * velocidad * segundosSimulados;
    corrimiento.y += haciaDonde.z * velocidad * segundosSimulados;

    const cubierto = THREE.MathUtils.clamp(d.nubes, 0, 1);
    let i = 0;
    for (const r of racimos) {
      // Aparece cuando la fracción de nubes pasa su umbral, y crece un poco más con más nubes.
      const presente = THREE.MathUtils.smoothstep(cubierto, r.umbral * 0.95, r.umbral * 0.95 + 0.08);
      const crece = 0.75 + 0.5 * cubierto;
      const cx = envolver(r.x + corrimiento.x);
      const cz = envolver(r.z + corrimiento.y);
      for (const e of r.esferas) {
        const radio = e.r * presente * crece;
        p.set(cx + e.x * crece, BASE - radio * 0.35 + e.y * crece, cz + e.z * crece);
        s.setScalar(Math.max(radio, 0.001));
        m.compose(p, q, s);
        malla.setMatrixAt(i++, m);
      }
    }
    malla.instanceMatrix.needsUpdate = true;

    const u = material.uniforms;
    u.haciaSol.value.copy(haciaSol);
    u.luz.value.copy(colores.luz);
    u.cenit.value.copy(colores.cenit);
    u.horizonte.value.copy(colores.horizonte);
    u.dia.value = claridadDelDia;
    u.lluvia.value = colores.lluvia;
    u.fuerzaSol.value = THREE.MathUtils.smoothstep(d.sol_altura, -4, 4) * (1 - 0.6 * colores.tapado);
  }

  return { malla, actualizar, base: BASE, ojo: OJO };
}
