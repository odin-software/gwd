import * as THREE from 'three';

// La palma de coco del Demo 1, en la portada (Kendry, 2026-12-11: "que se vea y mueva así").
// La forma, el peinado y el vaivén son copia de demos/demo-01/vista/escena.js
// (geometriaDePencas, moverArboles) y copas.js (peinarPalmas): si cambian allá, cambian aquí.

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

// Las pencas: cada una es un nervio que sube, se arquea y cae, con folíolos colgando a los dos
// lados, como un peine. Dos coronas: las de arriba suben, las de abajo caen; y dos secas.
// Mide más o menos 1 de radio, con el cogollo en el origen.
function geometriaDePencas() {
  const azar = azarConSemilla(31);
  const pos = [], colores = [];
  const tri = (a, b, c, col) => { pos.push(...a, ...b, ...c); for (let q = 0; q < 3; q++) colores.push(...col); };
  const pencas = [];
  for (let k = 0; k < 9; k++) pencas.push({ a: (k / 9) * Math.PI * 2 + azar() * 0.3, sube: 0.55 + azar() * 0.25, cae: 0.75 + azar() * 0.3, largo: 0.85 + azar() * 0.2, seca: false });
  for (let k = 0; k < 7; k++) pencas.push({ a: ((k + 0.5) / 7) * Math.PI * 2 + azar() * 0.3, sube: 0.15 + azar() * 0.15, cae: 1.0 + azar() * 0.3, largo: 0.95 + azar() * 0.15, seca: false });
  for (let k = 0; k < 2; k++) pencas.push({ a: azar() * Math.PI * 2, sube: -0.3, cae: 1.6, largo: 0.7, seca: true });
  for (const p of pencas) {
    const dx = Math.cos(p.a), dz = Math.sin(p.a);
    const sx = -dz, sz = dx;
    const base = p.seca ? [2.3, 1.45, 0.95] : [0.85 + azar() * 0.25, 0.9 + azar() * 0.2, 0.8 + azar() * 0.15];
    const punto = (l) => [dx * l * p.largo, p.sube * l - (p.sube + p.cae) * l * l * 0.8, dz * l * p.largo];
    const N = 9;
    for (let n = 0; n < N; n++) {
      const l0 = n / N, l1 = (n + 1) / N;
      const A = punto(l0), B = punto(l1);
      const w = 0.025 * (1 - l0);
      tri([A[0] + sx * w, A[1], A[2] + sz * w], [A[0] - sx * w, A[1], A[2] - sz * w], B, base.map((v) => v * 0.8));
      if (n < 1) continue;
      for (const lado of [-1, 1]) {
        for (const m of [0, 0.5]) {
          const l = l0 + (l1 - l0) * m;
          const P = punto(l);
          const Q = punto(Math.min(1, l + 0.05));
          const largo = (p.seca ? 0.22 : 0.3) * (1 - 0.55 * l) + 0.06;
          const caida = p.seca ? 0.9 : 0.55 + 0.25 * l;
          const punta = [P[0] + (sx * lado * (1 - caida * 0.5) + dx * 0.35) * largo, P[1] - caida * largo, P[2] + (sz * lado * (1 - caida * 0.5) + dz * 0.35) * largo];
          const luz = 0.9 + 0.25 * l + (azar() - 0.5) * 0.12;
          tri(P, Q, punta, base.map((v) => v * luz));
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  return g;
}

// Con viento, las pencas se peinan hacia donde sopla, más en la punta (peinarPalmas del Demo 1).
function peinar(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float peinado;
        uniform vec2 haciaDondePeina;
        uniform float tiempoPencas;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float largo = length(transformed.xz);
          mat3 giroPalma = mat3(instanceMatrix);
          float escala = length(giroPalma[0]);
          float tiembla = 0.12 * sin(tiempoPencas * 3.1 + largo * 4.0 + instanceMatrix[3].x);
          vec3 mundo = vec3(haciaDondePeina.x, 0.0, haciaDondePeina.y) * peinado * (1.0 + tiembla) * largo * largo * escala * 0.9;
          mundo.y -= 0.25 * peinado * largo * escala;
          transformed += transpose(giroPalma) * mundo / (escala * escala);
        #endif`);
  };
  material.customProgramCacheKey = () => 'palmas-peinadas';
}

const VERDES = ['#2f5a2c', '#3d6b35', '#4a7a3a', '#365f2f', '#557f3c', '#62803a', '#6f8c3c', '#2e5a48', '#3f6a50', '#86913e'];

// palmas: [{ x, y, z, alto, radio }] (y es el pie del tronco). Devuelve las mallas para la escena
// y actualizar(dato, dt, haciaX, haciaZ), con hacia dónde sopla el viento en la escena.
export function crearPalmas(palmas, { semilla = 1, sombra = false } = {}) {
  const azar = azarConSemilla(semilla);
  const uniforms = {
    peinado: { value: 0 },
    haciaDondePeina: { value: new THREE.Vector2(1, 0) },
    tiempoPencas: { value: 0 },
  };
  const matPencas = new THREE.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide });
  peinar(matPencas, uniforms);
  const matTronco = new THREE.MeshLambertMaterial({ color: '#6a5646' });
  const pencas = new THREE.InstancedMesh(geometriaDePencas(), matPencas, palmas.length);
  const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 6).translate(0, 0.5, 0), matTronco, palmas.length);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  palmas.forEach((p, i) => {
    p.giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), azar() * Math.PI * 2);
    p.fase = azar() * Math.PI * 2;
    pencas.setColorAt(i, c.set(VERDES[Math.floor(azar() * VERDES.length)]).multiplyScalar(0.88 + azar() * 0.24));
    m.compose(new THREE.Vector3(p.x, p.y, p.z), new THREE.Quaternion(), new THREE.Vector3(1.3, p.alto, 1.3));
    troncos.setMatrixAt(i, m);
  });
  for (const malla of [pencas, troncos]) {
    malla.castShadow = sombra;
    malla.receiveShadow = sombra;
    malla.frustumCulled = false; // sus matrices cambian en cada cuadro
  }

  // El vaivén va al ritmo de los segundos de verdad; la fuerza del viento entra suavizada.
  let fase = 0;
  let fuerzaSuave = null;
  let peinadoSuave = null;
  const lugar = new THREE.Vector3();
  const tamano = new THREE.Vector3();
  function actualizar(dato, dt, haciaX, haciaZ) {
    const kmh = dato.viento_fuerza ?? 0;
    const fuerza = THREE.MathUtils.clamp(kmh / 40, 0, 1);
    fuerzaSuave = fuerzaSuave === null ? fuerza : fuerzaSuave + (fuerza - fuerzaSuave) * Math.min(1, dt * 0.8);
    fase += dt * (0.9 + fuerzaSuave * 1.2);
    palmas.forEach((p, i) => {
      const vaiven = Math.sin(fase + p.fase) * 0.5 + 0.5;
      const empuje = fuerzaSuave * 0.9 * (0.5 + 0.5 * vaiven);
      lugar.set(p.x + haciaX * empuje, p.y + p.alto, p.z + haciaZ * empuje);
      m.compose(lugar, p.giro, tamano.setScalar(p.radio));
      pencas.setMatrixAt(i, m);
    });
    pencas.instanceMatrix.needsUpdate = true;

    const pe = THREE.MathUtils.smoothstep(kmh, 2, 30) * 0.9;
    peinadoSuave = peinadoSuave === null ? pe : peinadoSuave + (pe - peinadoSuave) * Math.min(1, dt * 0.8);
    uniforms.haciaDondePeina.value.set(haciaX, haciaZ).normalize();
    uniforms.peinado.value = peinadoSuave;
    uniforms.tiempoPencas.value += dt * (0.6 + peinadoSuave);
  }
  actualizar({ viento_fuerza: 0 }, 0, 1, 0);
  return { mallas: [pencas, troncos], actualizar };
}
