// La cortina de lluvia: la lluvia vista de lejos, como un velo gris bajo las nubes.
//
// Kendry escogió las referencias de Manhattan, Tobago y el chubasco de Brisbane: la lluvia
// se ve como un velo con lugar, que borra lo que hay detrás ([[referencias-lluvia]]).
//
// Cada cortina es un aguacero del contrato: el que llueve aquí (`lluvia`) y los que se ven
// y no caen aquí (`lluvia_cerca`, versión 3, encargo v-0003), con su rumbo, distancia y
// fuerza. El contrato no dice su tamaño: eso lo pone la vista.
//
// La forma de cada cortina la da el mismo ruido de las nubes: llueve más bajo la nube densa.

import * as THREE from 'three';

export const MAXIMO = 8;             // cuántos aguaceros a la vez
// Radio de un aguacero, en metros. Lectura de Claude, sin verificar: una celda de tormenta
// mide unos pocos kilómetros.
const RADIO = 2200;
// El gris de la lluvia bajo su nube, a pleno día: frío y oscuro, sin el pardo de Bangalore
// ("basicamente nunca pasa aqui", Kendry).
const GRIS_CORTINA = new THREE.Color('#58606b');

// Cuánto se ve a través de la lluvia, en metros, según los milímetros por hora.
// Estimación de Claude, sin verificar: unos 10 km con 1 mm/h, unos 2 km con 10 mm/h,
// menos de 1 km con un aguacero de 30 mm/h.
export function visibilidadConLluvia(mm) {
  return mm > 0.02 ? 10000 * Math.pow(mm, -0.75) : Infinity;
}

export const glslCortina = /* glsl */`
  uniform vec4 aguaceros[${MAXIMO}];       // x, z (m), fuerza (mm/h), sin uso
  uniform int cuantosAguaceros;
  uniform float lluviaMaxima;
  uniform vec3 colorCortina;               // el gris de la lluvia
  uniform vec3 luzCortina;                 // el sol que la atraviesa

  // Cuánta lluvia hay en un punto del plano: la suma de los aguaceros, cada uno con borde blando.
  float lluviaEnPunto(vec2 p, float borde) {
    float r = 0.0;
    for (int i = 0; i < ${MAXIMO}; i++) {
      if (i >= cuantosAguaceros) break;
      float d = length(p - aguaceros[i].xy) * borde;
      // Borde definido: fuera de su radio, un aguacero no moja (las fotos muestran dónde
      // llueve y dónde no).
      r += aguaceros[i].z * (1.0 - smoothstep(${(RADIO * 0.6).toFixed(1)}, ${(RADIO * 1.1).toFixed(1)}, d));
    }
    return r;
  }

  // Cuánto apaga la vista cada metro de lluvia: 3 / visibilidad.
  float extincionLluvia(float mm) {
    return mm > 0.02 ? 3.0e-4 * pow(mm, 0.75) : 0.0;
  }

  // Color (multiplicado por su opacidad) y opacidad de la lluvia entre ro y tMax.
  vec4 cortinaEn(vec3 ro, vec3 rd, float tMax, vec3 sol) {
    if (lluviaMaxima < 0.02) return vec4(0.0);
    float tFin = min(tMax, 25000.0);
    if (rd.y > 0.0) tFin = min(tFin, (baseNubes - ro.y) / rd.y); // la lluvia cae de la base
    if (tFin <= 40.0) return vec4(0.0);
    // Hacia el sol, la lluvia se enciende un poco (Tobago).
    float brillo = 0.25 + 1.2 * pow(max(dot(rd, sol), 0.0), 5.0);
    float T = 1.0;
    vec3 color = vec3(0.0);
    float t = 40.0;
    const int PASOS = 40;
    for (int i = 1; i <= PASOS; i++) {
      float tn = 40.0 * pow(tFin / 40.0, float(i) / float(PASOS));
      vec3 p = ro + rd * (0.5 * (t + tn));
      // El borde no es un cilindro: cambia con la altura y de un lado a otro.
      float borde = mix(0.75, 1.3, texture(ruidoNubes, vec3(p.xz / 2600.0, p.y / 1800.0 + evolucion)).g);
      float r = lluviaEnPunto(p.xz, borde);
      if (r > 0.02) {
        vec3 q = vec3(p.x + corrimiento.x, (baseNubes + 200.0) * 1.3, p.z + corrimiento.y);
        float nube = texture(ruidoNubes, q / 9000.0 + vec3(0.0, evolucion, 0.0)).r;
        // Arriba se funde con la base de la nube, sin techo recto.
        float techo = 1.0 - smoothstep(0.45, 1.0, p.y / baseNubes);
        float densidad = techo * extincionLluvia(r) * mix(0.35, 1.3, smoothstep(0.3, 0.7, nube));
        float a = exp(-densidad * (tn - t));
        color += T * (1.0 - a) * (colorCortina + luzCortina * brillo);
        T *= a;
        if (T < 0.02) break;
      }
      t = tn;
    }
    return vec4(color, 1.0 - T);
  }
`;

export function crearCortina() {
  const uniforms = {
    aguaceros: { value: Array.from({ length: MAXIMO }, () => new THREE.Vector4()) },
    cuantosAguaceros: { value: 0 },
    lluviaMaxima: { value: 0 },
    colorCortina: { value: new THREE.Color() },
    luzCortina: { value: new THREE.Color() },
  };

  // aquí: mm/h que llueven aquí. cerca: la lista del contrato, ya en x, z (km).
  // claridad: 0 de noche, 1 de día.
  function actualizar(aqui, cerca, colores, fuerzaSol, claridad) {
    const todos = [{ x: 0, z: 0, fuerza: aqui }, ...cerca].filter((a) => a.fuerza > 0.02).slice(0, MAXIMO);
    todos.forEach((a, i) => uniforms.aguaceros.value[i].set(a.x * 1000, a.z * 1000, a.fuerza, 0));
    uniforms.cuantosAguaceros.value = todos.length;
    uniforms.lluviaMaxima.value = todos.reduce((m, a) => Math.max(m, a.fuerza), 0);
    // Su propia nube le tapa el sol: más oscura que el cielo de alrededor. Algo del color del
    // horizonte, para que de noche y al atardecer no sea un gris pintado.
    uniforms.colorCortina.value.copy(GRIS_CORTINA).multiplyScalar(0.1 + 0.9 * claridad).lerp(colores.horizonte, 0.2);
    uniforms.luzCortina.value.copy(colores.luz).multiplyScalar(0.35 * fuerzaSol);
  }

  return { uniforms, actualizar };
}
