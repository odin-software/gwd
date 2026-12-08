// Las rayas de lluvia: solo las gotas cercanas, finas y tenues. Lo que dice cuánto llueve
// es el gris que borra lo lejano (cortina.js y la niebla); en las fotos de referencia las
// gotas solo se ven cerca y contra algo oscuro. La llovizna no hace rayas.

import * as THREE from 'three';
import { direccionDeRumbo } from './escena.js';

const GOTAS = 6000;

export function crearLluvia() {
  const posiciones = new Float32Array(GOTAS * 6);
  const semillas = [];
  for (let i = 0; i < GOTAS; i++) {
    semillas.push({
      x: (Math.random() - 0.5) * 70,
      z: -2 - Math.random() * 28,
      y: Math.random() * 40 - 15,
      v: 9 + Math.random() * 3,
      umbral: Math.random(),
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  const material = new THREE.LineBasicMaterial({ color: '#c9d2dc', transparent: true, opacity: 0.35, fog: true });
  const lineas = new THREE.LineSegments(geo, material);
  lineas.frustumCulled = false;

  // Las gotas viven en el espacio de la cámara rotado a lo horizontal: así siempre caen delante.
  const marco = new THREE.Group();
  marco.add(lineas);

  function actualizar(dt, d, camara) {
    // Desde 1.5 mm/h aparecen las primeras; con 30 mm/h, todas.
    const fuerza = THREE.MathUtils.clamp(Math.log(Math.max(d.lluvia, 0.01) / 1.5) / Math.log(20), 0, 1);
    lineas.visible = fuerza > 0;
    if (!lineas.visible) return;
    marco.position.copy(camara.position);
    marco.rotation.set(0, camara.rotation.y, 0);
    const viento = direccionDeRumbo((d.viento_rumbo + 180) % 360).multiplyScalar(d.viento_fuerza / 25);
    // El viento en el marco de la cámara.
    const vLocal = viento.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -camara.rotation.y);
    const largo = 0.6 + fuerza * 0.6;
    material.opacity = 0.1 + fuerza * 0.2;
    for (let i = 0; i < GOTAS; i++) {
      const g = semillas[i];
      g.y -= g.v * dt;
      g.x += vLocal.x * dt * 3;
      g.z += vLocal.z * dt * 3;
      if (g.y < -15) { g.y += 40; g.x = (Math.random() - 0.5) * 70; g.z = -2 - Math.random() * 28; }
      const activa = g.umbral < 0.05 + fuerza * 0.95;
      const k = i * 6;
      if (!activa) { posiciones.fill(0, k, k + 6); continue; }
      posiciones[k] = g.x;
      posiciones[k + 1] = g.y;
      posiciones[k + 2] = g.z;
      posiciones[k + 3] = g.x + vLocal.x * 0.05;
      posiciones[k + 4] = g.y + largo;
      posiciones[k + 5] = g.z + vLocal.z * 0.05;
    }
    geo.attributes.position.needsUpdate = true;
  }

  return { objeto: marco, actualizar };
}
