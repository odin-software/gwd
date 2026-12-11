// El viento en las plantas que no son cactus (Kendry, 2026-12-11: "el viento también debería mover
// las plantas que no son los cactus, bien bien ligeramente"). Como las copas del Demo 1
// (demo-01/vista/copas.js): se hace en el vértice, en el espacio del mundo. Lo alto se va un
// poco hacia donde sopla y va y viene; lo que está a ras del suelo (la hojarasca) no se mueve.
// El tope es de 8 cm, en la punta de un palo verde con viento fuerte.
// El vaivén corre en segundos de verdad: con el día acelerado las ramas no se aceleran.
// La sombra no se mece (el desplazamiento es de centímetros).

import * as THREE from 'three';
import { direccionDeRumbo } from '/motor/vista/rumbos.js';

const uniforms = {
  fuerzaViento: { value: 0 },
  haciaViento: { value: new THREE.Vector2(1, 0) },
  tiempoViento: { value: 0 },
};

export function mecer(material) {
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (sh, render) => {
    if (antes) antes(sh, render);
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
uniform float fuerzaViento; uniform vec2 haciaViento; uniform float tiempoViento;`)
      .replace('#include <project_vertex>', `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
  vec4 baseV = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
#else
  vec4 baseV = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
#endif
vec4 mundoV = modelMatrix * mvPosition;
float hV = max(0.0, mundoV.y - baseV.y);
float faseV = dot(baseV.xz, vec2(0.37, 0.61));
float vaivenV = 0.6 + 0.4 * sin(tiempoViento * 1.3 + faseV) + 0.15 * sin(tiempoViento * 4.1 + faseV * 2.3 + mundoV.x * 3.0);
mundoV.xz += haciaViento * min(0.08, fuerzaViento * (0.02 * hV + 0.004 * hV * hV)) * vaivenV;
mvPosition = viewMatrix * mundoV;
gl_Position = projectionMatrix * mvPosition;`);
  };
  const clave = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => (clave ? clave() : '') + '|mecida';
  material.needsUpdate = true;
  return material;
}

let suave = null;
// d: el minuto de la simulación; dt: segundos de verdad.
export function actualizarVientoEnPlantas(d, dt) {
  const f = THREE.MathUtils.smoothstep(d.viento_fuerza ?? 0, 3, 35);
  suave = suave === null ? f : suave + (f - suave) * Math.min(1, dt * 0.8);
  const sopla = direccionDeRumbo(((d.viento_rumbo ?? 0) + 180) % 360);
  uniforms.haciaViento.value.set(sopla.x, sopla.z).normalize();
  uniforms.fuerzaViento.value = suave;
  uniforms.tiempoViento.value += dt * (0.7 + suave);
}
