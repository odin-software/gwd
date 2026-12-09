// La ropa tendida en las azoteas: la señal de viento más clara desde una azotea (Kendry escogió
// a1, [[referencias-viento]]). Con calma cuelga quieta (a2); con brisa, toda la ropa se abre
// hacia el mismo lado. Si el viento corre a lo largo de la cuerda, casi no se mueve.

import * as THREE from 'three';
import { direccionDeRumbo } from './escena.js';

const COLORES_ROPA = ['#f2f0ea', '#f2f0ea', '#e9e4d6', '#3b5f9e', '#c8463c', '#e8b83a', '#e07a3a', '#d98fb0', '#6aa0c8', '#4f8a5a'];
const COLOR_CUERDA = '#2c2c2c';

// edificios: los de la escena, con x, z, ancho, fondo, alto y distancia. arriba: la altura del
// techo de cada uno. azar: uno propio, para no mover la ciudad.
export function crearRopa(edificios, arriba, azar) {
  const piezas = [];
  const cuerdas = [];
  for (const e of edificios) {
    if (e.distancia > 220 || azar() > 0.45) continue;
    const largo = Math.min(e.ancho - 2, 3.5 + azar() * 2.5);
    const alLargoDeX = azar() < 0.5;
    const giro = alLargoDeX ? 0 : Math.PI / 2;
    const corrido = (azar() - 0.5) * ((alLargoDeX ? e.fondo : e.ancho) - 3);
    const centro = new THREE.Vector3(e.x + (alLargoDeX ? 0 : corrido), arriba(e) + 1.8, e.z + (alLargoDeX ? corrido : 0));
    cuerdas.push({ centro, largo, giro });
    // Las piezas, una junto a otra, con huecos.
    let x = -largo / 2 + 0.2;
    while (x < largo / 2 - 0.4) {
      const ancho = 0.35 + azar() * 0.45;
      const alto = 0.45 + azar() * 0.5;
      if (azar() < 0.8 && x + ancho < largo / 2) {
        piezas.push({ centro, giro, x: x + ancho / 2, ancho, alto, color: COLORES_ROPA[Math.floor(azar() * COLORES_ROPA.length)], fase: azar() * 6.28 });
      }
      x += ancho + 0.05 + azar() * 0.25;
    }
  }

  const objeto = new THREE.Group();
  // La pieza: un plano de 1×1 que cuelga de su borde de arriba (y = 0 a −1), en tiras para doblarse.
  const plano = new THREE.PlaneGeometry(1, 1, 1, 4).translate(0, -0.5, 0);
  const uniforms = { vientoRopa: { value: new THREE.Vector3() }, tiempoRopa: { value: 0 } };
  const matRopa = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  // Se encadena después de las sombras de las nubes, que main.js le pone a todo material Lambert.
  const doblar = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 vientoRopa;\nuniform float tiempoRopa;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          // El viento en el espacio de la pieza: solo lo que cruza la cuerda (z) la levanta.
          mat3 giroPieza = mat3(instanceMatrix);
          // Las columnas de la matriz traen la escala de la pieza: se normalizan.
          float sx = length(giroPieza[0]);
          float sy = length(giroPieza[1]);
          vec3 vientoAqui = vec3(dot(giroPieza[0] / sx, vientoRopa), 0.0, dot(giroPieza[2], vientoRopa));
          float fuerza = length(vientoRopa);
          float t = -transformed.y;  // 0 arriba, 1 abajo
          float semilla = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
          float aleteo = 0.25 * fuerza * sin(tiempoRopa * (4.0 + fuerza * 5.0) + t * 3.0 + semilla);
          // Lo que cruza la cuerda la levanta; lo que corre a lo largo la corre de lado, menos
          // (está prendida arriba por todo el ancho). Se dobla más abajo que arriba, como tela.
          float az = (clamp(vientoAqui.z * 1.0, -1.1, 1.1) + aleteo) * (0.7 + 0.3 * t);
          float ax = (clamp(vientoAqui.x * 0.7, -0.8, 0.8) + aleteo * 0.6) * (0.5 + 0.5 * t);
          float caida = cos(az) * cos(ax);
          transformed.z += sin(az) * t;
          transformed.x += sin(ax) * t / sx;
          transformed.y = -caida * t;
        #endif`);
  };
  function encadenar() {
    const antes = matRopa.onBeforeCompile;
    matRopa.onBeforeCompile = (shader, render) => {
      if (antes) antes(shader, render);
      doblar(shader);
    };
    matRopa.customProgramCacheKey = () => 'ropa-tendida';
    matRopa.needsUpdate = true;
  }
  const mallaRopa = new THREE.InstancedMesh(plano, matRopa, Math.max(1, piezas.length));
  mallaRopa.count = piezas.length;
  mallaRopa.castShadow = true;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 1, 0);
  const c = new THREE.Color();
  piezas.forEach((p, i) => {
    q.setFromAxisAngle(eje, p.giro);
    const lugar = new THREE.Vector3(p.x, 0, 0).applyQuaternion(q).add(p.centro);
    m.compose(lugar, q, new THREE.Vector3(p.ancho, p.alto, 1));
    mallaRopa.setMatrixAt(i, m);
    mallaRopa.setColorAt(i, c.set(p.color).multiplyScalar(0.9 + azar() * 0.12));
  });
  objeto.add(mallaRopa);

  // La cuerda y sus dos palos.
  const matCuerda = new THREE.MeshLambertMaterial({ color: COLOR_CUERDA });
  const cuerda = new THREE.CylinderGeometry(0.012, 0.012, 1, 3).rotateZ(Math.PI / 2);
  const palo = new THREE.CylinderGeometry(0.03, 0.03, 1.85, 4).translate(0, -0.925, 0);
  const mallaCuerdas = new THREE.InstancedMesh(cuerda, matCuerda, Math.max(1, cuerdas.length));
  const mallaPalos = new THREE.InstancedMesh(palo, matCuerda, Math.max(1, cuerdas.length * 2));
  mallaCuerdas.count = cuerdas.length;
  mallaPalos.count = cuerdas.length * 2;
  cuerdas.forEach((k, i) => {
    q.setFromAxisAngle(eje, k.giro);
    m.compose(k.centro, q, new THREE.Vector3(k.largo, 1, 1));
    mallaCuerdas.setMatrixAt(i, m);
    for (const lado of [-1, 1]) {
      const lugar = new THREE.Vector3((lado * k.largo) / 2, 0, 0).applyQuaternion(q).add(k.centro);
      m.compose(lugar, q, new THREE.Vector3(1, 1, 1));
      mallaPalos.setMatrixAt(i * 2 + (lado > 0 ? 1 : 0), m);
    }
  });
  objeto.add(mallaCuerdas, mallaPalos);

  // dt: segundos de verdad, como las ramas.
  let suave = null;
  function actualizar(d, dt) {
    const f = THREE.MathUtils.smoothstep(d.viento_fuerza ?? 0, 1.5, 30);
    suave = suave === null ? f : suave + (f - suave) * Math.min(1, dt * 0.8);
    const sopla = direccionDeRumbo(((d.viento_rumbo ?? 0) + 180) % 360);
    uniforms.vientoRopa.value.set(sopla.x, 0, sopla.z).normalize().multiplyScalar(suave);
    uniforms.tiempoRopa.value += dt;
  }
  return { objeto, encadenar, actualizar, cuantas: piezas.length };
}
