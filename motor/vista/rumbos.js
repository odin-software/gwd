// Rumbos y el sol, en la escena de cualquier vista de GWD.
// El norte es -Z y el este es +X; los rumbos van como en el contrato: 0 el norte, 90 el este.

import * as THREE from 'three';

// Hacia dónde queda un rumbo, en el plano.
export function direccionDeRumbo(rumbo) {
  const r = THREE.MathUtils.degToRad(rumbo);
  return new THREE.Vector3(Math.sin(r), 0, -Math.cos(r));
}

// Hacia dónde está el sol, como vector de largo 1.
export function direccionDelSol(altura, rumbo) {
  const h = THREE.MathUtils.degToRad(altura);
  const r = THREE.MathUtils.degToRad(rumbo);
  return new THREE.Vector3(Math.cos(h) * Math.sin(r), Math.sin(h), -Math.cos(h) * Math.cos(r));
}
