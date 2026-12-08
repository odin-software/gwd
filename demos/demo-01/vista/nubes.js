// Las nubes: una capa de nubes de verdad, dibujada dentro del cielo.
//
// Por cada pixel del cielo, la mirada atraviesa la capa de nubes paso a paso. En cada paso
// se lee un ruido 3D que dice cuánta nube hay ahí; donde hay nube, se mira cuánta nube queda
// entre ese punto y el sol (la sombra propia) y se suma su luz. Así salen bordes blandos e
// irregulares, la panza más oscura, el sol detrás encendiendo los bordes y el color del
// atardecer, todo de la luz del contrato.
//
// Reemplaza a los racimos de esferas de la primera versión (V-0007), que se veían falsos:
// la panza recortada y las formas de globo.
//
// Mientras el contrato dé solo una cifra de nubes (versión 1), todas son cúmulos. Las torres
// y el velo alto esperan el encargo v-0002; la vista no lo decide sola.

import * as THREE from 'three';
import { direccionDeRumbo } from './escena.js';

// Medidas de la capa, en metros. Base de los cúmulos de buen tiempo en el trópico: unos
// 600 a 1000 m (sin verificar para Santo Domingo).
const BASE = 850;
const GROSOR = 1300;
const BASE_CON_LLUVIA = 550;
const GROSOR_CON_LLUVIA = 3200;

// --- El ruido 3D, que se repite sin costuras. Canal rojo: la forma (ruido suave con
// burbujas de Worley, como coliflor). Canal verde: el detalle que muerde los bordes.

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

// Worley que se repite: 1 cerca de un punto, 0 lejos. Da las burbujas.
function worley(N, celdas, azar) {
  const puntos = new Float32Array(celdas ** 3 * 3);
  for (let i = 0; i < puntos.length; i++) puntos[i] = azar();
  const salida = new Float32Array(N ** 3);
  const tam = N / celdas;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = x / tam, py = y / tam, pz = z / tam;
    const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
    let minimo = 9;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const ix = cx + dx, iy = cy + dy, iz = cz + dz;
      const k = ((((iz % celdas) + celdas) % celdas) * celdas * celdas + (((iy % celdas) + celdas) % celdas) * celdas + (((ix % celdas) + celdas) % celdas)) * 3;
      const qx = ix + puntos[k] - px, qy = iy + puntos[k + 1] - py, qz = iz + puntos[k + 2] - pz;
      const d = qx * qx + qy * qy + qz * qz;
      if (d < minimo) minimo = d;
    }
    salida[(z * N + y) * N + x] = 1 - Math.min(1, Math.sqrt(minimo));
  }
  return salida;
}

// Ruido de valor suave que se repite.
function valor(N, celdas, azar) {
  const red = new Float32Array(celdas ** 3);
  for (let i = 0; i < red.length; i++) red[i] = azar();
  const at = (x, y, z) => red[(((z % celdas) + celdas) % celdas) * celdas * celdas + (((y % celdas) + celdas) % celdas) * celdas + (((x % celdas) + celdas) % celdas)];
  const s = (t) => t * t * (3 - 2 * t);
  const salida = new Float32Array(N ** 3);
  const tam = N / celdas;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = x / tam, py = y / tam, pz = z / tam;
    const x0 = Math.floor(px), y0 = Math.floor(py), z0 = Math.floor(pz);
    const fx = s(px - x0), fy = s(py - y0), fz = s(pz - z0);
    const l = (a, b, t) => a + (b - a) * t;
    salida[(z * N + y) * N + x] = l(
      l(l(at(x0, y0, z0), at(x0 + 1, y0, z0), fx), l(at(x0, y0 + 1, z0), at(x0 + 1, y0 + 1, z0), fx), fy),
      l(l(at(x0, y0, z0 + 1), at(x0 + 1, y0, z0 + 1), fx), l(at(x0, y0 + 1, z0 + 1), at(x0 + 1, y0 + 1, z0 + 1), fx), fy),
      fz,
    );
  }
  return salida;
}

function crearRuido() {
  const N = 64;
  const azar = azarConSemilla(1955);
  const v1 = valor(N, 4, azar), v2 = valor(N, 8, azar), v3 = valor(N, 16, azar);
  const w1 = worley(N, 4, azar), w2 = worley(N, 8, azar), w3 = worley(N, 16, azar);
  const d1 = worley(N, 8, azar), d2 = worley(N, 16, azar), d3 = worley(N, 32, azar);
  const datos = new Uint8Array(N ** 3 * 4);
  for (let i = 0; i < N ** 3; i++) {
    const suave = v1[i] * 0.55 + v2[i] * 0.3 + v3[i] * 0.15;
    const burbujas = w1[i] * 0.6 + w2[i] * 0.28 + w3[i] * 0.12;
    // La forma: el ruido suave marca dónde hay nubes; las burbujas les dan la coliflor.
    const forma = THREE.MathUtils.clamp(suave * 0.6 + burbujas * 0.75 - 0.25, 0, 1);
    const detalle = d1[i] * 0.55 + d2[i] * 0.3 + d3[i] * 0.15;
    datos[i * 4] = Math.round(forma * 255);
    datos[i * 4 + 1] = Math.round(detalle * 255);
    datos[i * 4 + 3] = 255;
  }
  const textura = new THREE.Data3DTexture(datos, N, N, N);
  textura.format = THREE.RGBAFormat;
  textura.minFilter = THREE.LinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.wrapS = textura.wrapT = textura.wrapR = THREE.RepeatWrapping;
  textura.needsUpdate = true;
  return textura;
}

// --- El trozo de shader que va dentro del cielo.
export const glslNubes = /* glsl */`
  uniform highp sampler3D ruidoNubes;
  uniform vec2 corrimiento;     // cuánto ha soplado el viento, en metros
  uniform float evolucion;      // las nubes cambian de forma despacio
  uniform float cobertura;      // 0 a 1, del contrato
  uniform float baseNubes;
  uniform float grosorNubes;
  uniform vec3 luzSolNubes;     // color e intensidad del sol sobre las nubes
  uniform vec3 ambienteArriba;  // la luz del cielo sobre la nube
  uniform vec3 ambienteAbajo;   // la luz que llega a la panza

  float remapear(float v, float a, float b, float c, float d) {
    return c + (clamp(v, a, b) - a) / max(b - a, 1e-4) * (d - c);
  }

  // 0 lejos de los aguaceros; 1 sobre uno fuerte.
  float cargaDeLluvia(vec2 p) {
    if (cuantosAguaceros == 0) return 0.0;
    vec2 uv = p / (2.0 * mitadMapa) + 0.5;
    if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return 0.0;
    return texture(mapaCarga, uv).r;
  }

  float densidadNube(vec3 p, bool conDetalle) {
    float h = (p.y - baseNubes) / grosorNubes;
    if (h < 0.0 || h > 1.0) return 0.0;
    vec3 q = vec3(p.x + corrimiento.x, p.y * 1.3, p.z + corrimiento.y);
    float forma = texture(ruidoNubes, q / 9000.0 + vec3(0.0, evolucion, 0.0)).r;  // el ruido sube despacio: unas nacen, otras se deshacen
    // La base sube rápido (casi plana, pero blanda) y la cima se redondea: solo los
    // núcleos más fuertes llegan arriba.
    float perfil = smoothstep(0.0, 0.07, h);
    float umbral = mix(0.63, 0.17, cobertura) + 0.34 * h;   // más arriba, solo los núcleos: cúpulas
    // Sobre un aguacero la nube se carga: de ahí cuelga la cortina.
    if (conDetalle) umbral -= 0.3 * cargaDeLluvia(p.xz);
    float d = remapear(forma * perfil, umbral, 1.0, 0.0, 1.0);
    if (conDetalle && d > 0.0) {
      float detalle = texture(ruidoNubes, q / 1500.0 + vec3(0.0, evolucion * 3.0, 0.0)).g;
      // El detalle muerde más abajo (bordes deshilachados) que arriba (coliflor).
      d = remapear(d, detalle * mix(0.5, 0.25, h), 1.0, 0.0, 1.0);
    }
    return d;
  }

  float fasePasoLuz(float c, float g) {
    float g2 = g * g;
    return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * g * c, 1.5));
  }

  // Devuelve el color de las nubes (ya multiplicado por su opacidad) y la opacidad.
  vec4 nubesEn(vec3 ro, vec3 rd, vec3 sol, vec3 horizonteLejos) {
    if (rd.y < 0.004 || cobertura < 0.01) return vec4(0.0);
    float t0 = (baseNubes - ro.y) / rd.y;
    float t1 = (baseNubes + grosorNubes - ro.y) / rd.y;
    const float LEJOS = 42000.0;
    if (t0 > LEJOS) return vec4(0.0);
    t1 = min(t1, t0 + 4500.0);
    const int PASOS = 96;
    float paso = (t1 - t0) / float(PASOS);
    // Un corrimiento distinto en cada pixel: cambia las rayas por un grano fino.
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float t = t0 + paso * jitter;
    float cosSol = dot(rd, sol);
    // Hacia el sol, la nube se enciende (dispersión hacia adelante), y algo hacia atrás.
    float fase = mix(fasePasoLuz(cosSol, 0.6), fasePasoLuz(cosSol, -0.25), 0.4) * 12.566;
    float T = 1.0;
    vec3 color = vec3(0.0);
    for (int i = 0; i < PASOS; i++) {
      vec3 p = ro + rd * t;
      float d = densidadNube(p, true);
      if (d > 0.002) {
        // La sombra propia: cuánta nube hay entre este punto y el sol.
        float haciaSol = 0.0;
        for (int j = 1; j <= 4; j++) {
          float l = float(j * j) * 55.0;
          haciaSol += densidadNube(p + sol * l, false) * (float(j) * 2.0 - 1.0) * 55.0;
        }
        float luzQueLlega = exp(-haciaSol * 0.011) ;
        luzQueLlega = max(luzQueLlega, exp(-haciaSol * 0.0025) * 0.25); // la luz que rebota dentro
        float polvo = 1.0 - exp(-d * 6.0);
        float h = (p.y - baseNubes) / grosorNubes;
        vec3 ambiente = mix(ambienteAbajo, ambienteArriba, smoothstep(0.0, 0.6, h));
        // Una nube de lluvia es oscura por debajo: el agua no deja pasar la luz.
        float carga = cargaDeLluvia(p.xz);
        vec3 c = (luzSolNubes * luzQueLlega * fase * mix(0.6, 1.0, polvo) + ambiente) * (1.0 - 0.6 * carga * (1.0 - 0.6 * h));
        float a = exp(-d * 0.11 * paso);
        color += T * (1.0 - a) * c;
        T *= a;
        if (T < 0.02) break;
      }
      t += paso;
    }
    color = color / (1.0 + max(color - 1.0, 0.0)); // no pasar del blanco de golpe
    float opacidad = 1.0 - T;
    // Lo lejano se funde con el horizonte, y las nubes no se cortan de golpe al final.
    float aire = 1.0 - exp(-t0 / 16000.0);
    color = mix(color, horizonteLejos * opacidad, aire * 0.85);
    float desvanecer = 1.0 - smoothstep(LEJOS * 0.6, LEJOS, t0);
    return vec4(color, opacidad) * desvanecer;
  }
`;

// --- Las sombras de las nubes sobre la ciudad.
//
// Cada punto de la escena mira hacia el sol y lee cuánta nube hay en la capa, con el mismo
// ruido que dibuja el cielo: la sombra cae donde está su nube y se mueve con ella. Solo se
// apaga parte de la luz directa del sol; la del cielo sigue llegando. Ligeras, por pedido de
// Kendry (2026-12-07).
const glslSombra = /* glsl */`
  uniform highp sampler3D ruidoNubes;
  uniform vec2 corrimiento;
  uniform float evolucion;
  uniform float cobertura;
  uniform float baseNubes;
  uniform float grosorNubes;
  uniform vec3 solSombra;       // hacia el sol, normalizado
  uniform float fuerzaSombra;   // cuánto apaga el sol la sombra más densa (0 a 1)
  varying vec3 vMundoNube;

  // Cuánta nube hay a la altura h (0 base, 1 cima) sobre la línea hacia el sol. La misma
  // forma que densidadNube, sin el detalle: la sombra sale de bordes blandos.
  float nubeHaciaSol(vec3 p, float h) {
    float y = baseNubes + grosorNubes * h;
    vec3 q = p + solSombra * ((y - p.y) / max(solSombra.y, 0.08));
    vec3 r = vec3(q.x + corrimiento.x, y * 1.3, q.z + corrimiento.y);
    float forma = texture(ruidoNubes, r / 9000.0 + vec3(0.0, evolucion, 0.0)).r;
    float umbral = mix(0.63, 0.17, cobertura) + 0.34 * h;
    return clamp((forma * smoothstep(0.0, 0.07, h) - umbral) / max(1.0 - umbral, 1e-4), 0.0, 1.0);
  }

  float sombraDeNubes(vec3 p) {
    if (fuerzaSombra < 0.001) return 1.0;
    float d = nubeHaciaSol(p, 0.12) + nubeHaciaSol(p, 0.3) + nubeHaciaSol(p, 0.5);
    return 1.0 - fuerzaSombra * smoothstep(0.0, 0.5, d);
  }
`;

const FUERZA_SOMBRA = 0.5;

export function crearNubes() {
  const uniforms = {
    ruidoNubes: { value: crearRuido() },
    corrimiento: { value: new THREE.Vector2() },
    evolucion: { value: 0 },
    cobertura: { value: 0 },
    baseNubes: { value: BASE },
    grosorNubes: { value: GROSOR },
    luzSolNubes: { value: new THREE.Color() },
    ambienteArriba: { value: new THREE.Color() },
    ambienteAbajo: { value: new THREE.Color() },
  };
  const uniformsSombra = {
    ...uniforms,
    solSombra: { value: new THREE.Vector3(0, 1, 0) },
    fuerzaSombra: { value: 0 },
  };
  const corrimiento = new THREE.Vector2();
  let evolucion = 0;

  // Le pone a un material de la escena las sombras de las nubes sobre la luz del sol.
  function sombrear(material) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniformsSombra);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vMundoNube;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec4 puntoNube = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            puntoNube = instanceMatrix * puntoNube;
          #endif
          vMundoNube = (modelMatrix * puntoNube).xyz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + glslSombra)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          float sombraNube = sombraDeNubes(vMundoNube);
          reflectedLight.directDiffuse *= sombraNube;
          reflectedLight.directSpecular *= sombraNube;`);
    };
    material.customProgramCacheKey = () => 'sombra-de-nubes';
    material.needsUpdate = true;
  }

  // segundosSimulados: cuánto avanzó el reloj de la simulación desde el cuadro anterior.
  function actualizar(d, colores, haciaSol, claridadDelDia, segundosSimulados) {
    // El viento de arriba sopla más que el de la calle (lectura de Claude, sin verificar).
    const haciaDonde = direccionDeRumbo((d.viento_rumbo + 180) % 360);
    const velocidad = (d.viento_fuerza * 1.6) / 3.6; // m/s
    corrimiento.x -= haciaDonde.x * velocidad * segundosSimulados;
    corrimiento.y -= haciaDonde.z * velocidad * segundosSimulados;
    // Las nubes cambian de forma mientras pasan: unas se deshacen y otras nacen.
    evolucion += segundosSimulados / 40000;
    uniforms.corrimiento.value.set(corrimiento.x % 90000, corrimiento.y % 90000);
    uniforms.evolucion.value = evolucion % 1;

    const lluvia = colores.lluvia;
    uniforms.cobertura.value = THREE.MathUtils.clamp(d.nubes * 0.95 + lluvia * 0.4, 0, 1);
    uniforms.baseNubes.value = THREE.MathUtils.lerp(BASE, BASE_CON_LLUVIA, lluvia);
    uniforms.grosorNubes.value = THREE.MathUtils.lerp(GROSOR, GROSOR_CON_LLUVIA, Math.min(1, lluvia * 1.5));

    // El sol sobre las nubes: se apaga cuando se esconde, un poco después que en la calle,
    // porque las nubes están más altas.
    const fuerzaSol = THREE.MathUtils.smoothstep(d.sol_altura, -3, 3) * (1 - 0.7 * lluvia);
    uniforms.luzSolNubes.value.copy(colores.luz).multiplyScalar(2.2 * fuerzaSol);

    // La luz del cielo sobre la nube: de arriba, el cielo; abajo, menos, y con lluvia mucho menos.
    const cielo = colores.cenit.clone().lerp(colores.horizonte, 0.55);
    const noche = 1 - claridadDelDia;
    uniforms.ambienteArriba.value.copy(cielo).multiplyScalar(0.62 - 0.2 * lluvia).addScalar(0.02 * noche);
    uniforms.ambienteAbajo.value.copy(cielo).multiplyScalar(0.36 - 0.2 * lluvia).addScalar(0.012 * noche);

    // Las sombras: se borran con el sol bajo (son largas y difusas) y con el cielo tapado
    // (ya no hay sol que cortar).
    uniformsSombra.solSombra.value.copy(haciaSol).normalize();
    uniformsSombra.fuerzaSombra.value = FUERZA_SOMBRA
      * THREE.MathUtils.smoothstep(d.sol_altura, 3, 15) * (1 - colores.tapado);
  }

  return { uniforms, actualizar, sombrear, base: BASE };
}
