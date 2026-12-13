// El rincón del Demo 3 armado desde lugar.json: el suelo, el agua, el pasto de cada mata y, por
// ahora provisionales, los árboles de la sombra, el borde del bosque y los animales de escala.
// Ejes: contrato x al este, y al norte; escena x al este, z al sur (norte -Z), arriba +Y.

import * as THREE from 'three';
import { crearPasto, TIPO } from './pasto.js';

export const aEscena = ([x, y]) => [x, -y];
export const OJO = new THREE.Vector3(0, 8, -14);     // encuadre aprobado: 8 m de alto, 14 m al norte del agua
export const MIRA = new THREE.Vector3(0, 0, 16);     // 15° hacia abajo: queda una franja de cielo
const AGUA = { rx: 4.5, rz: 3.2 }, ANILLO = { rx: 6.4, rz: 5.0 };

function texturaSuelo() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), img = x.createImageData(N, N);
  let s = 11; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const base = [124, 104, 94]; // la tierra de las calvas de p7
  for (let i = 0; i < N * N; i++) {
    const k = 0.82 + az() * 0.3;
    img.data[i * 4] = base[0] * k; img.data[i * 4 + 1] = base[1] * k; img.data[i * 4 + 2] = base[2] * k; img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < 260; i++) {
    x.fillStyle = az() < 0.5 ? 'rgba(70,55,45,0.35)' : 'rgba(170,140,95,0.35)';
    x.beginPath(); x.ellipse(az() * N, az() * N, 2 + az() * 9, 1 + az() * 4, az() * 3, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function crearRincon(escena, lugar, { densidad = 11 } = {}) {
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ map: texturaSuelo() }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);

  const agua = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: '#3a4a52', roughness: 0.08 }));
  agua.rotation.x = -Math.PI / 2; agua.scale.set(AGUA.rx, AGUA.rz, 1); agua.position.y = 0.02; escena.add(agua);
  const barro = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshLambertMaterial({ color: '#5a4c44' }));
  barro.rotation.x = -Math.PI / 2; barro.scale.set(AGUA.rx + 0.5, AGUA.rz + 0.45, 1); barro.position.y = 0.01; barro.receiveShadow = true; escena.add(barro);

  // Las matas, con su forma. Las manchas de sorgo se tocan: un solo pastizal.
  const matas = [];
  const sitios = {}; // dónde se pone un ente en cada cosa: centro y radio
  for (const c of lugar.cosas) {
    const [cx, cz] = aEscena(c.posicion);
    if (c.clase !== 'mata') continue;
    if (c.junto_al_agua) {
      matas.push({ nombre: c.nombre, tipo: TIPO.hymenachne, densidad: 3.5, forma: (x, z) => {
        const dentro = Math.hypot((x - cx) / AGUA.rx, (z - cz) / AGUA.rz);
        return dentro < 1.08 ? Infinity : Math.hypot((x - cx) / ANILLO.rx, (z - cz) / ANILLO.rz) * 0.9;
      } });
      sitios[c.nombre] = { x: cx, z: cz, anillo: true };
    } else {
      const fase = cx * 0.7 + cz * 1.3;
      matas.push({ nombre: c.nombre, tipo: TIPO.sorgo, forma: (x, z) => {
        const a = Math.atan2(z - cz, x - cx);
        const r = 6.3 * (1 + 0.08 * Math.sin(3 * a + fase) + 0.05 * Math.sin(5 * a + fase * 2));
        return Math.hypot(x - cx, z - cz) / r;
      } });
      sitios[c.nombre] = { x: cx, z: cz, r: 3.5 };
    }
  }
  const enAgua = (x, z) => Math.hypot(x / AGUA.rx, z / AGUA.rz) < 1.08;
  matas.push({ nombre: 'fondo', tipo: TIPO.fondo, forma: (x, z) => (enAgua(x, z) ? Infinity : 0.97) });

  const aceptar = (x, z) => Math.min(1, Math.max(0.3, 1.5 - Math.hypot(x - OJO.x, z - OJO.z) / 50));
  const pasto = crearPasto({ matas, ojo: OJO, densidad, aceptar, region: { x0: -55, x1: 55, z0: -9, z1: 105 } });
  escena.add(pasto.malla);

  // Provisional: eucaliptos de la sombra y del resguardo, el bosque al fondo.
  const tronco = new THREE.MeshLambertMaterial({ color: '#c9c3b6' }), copa = new THREE.MeshLambertMaterial({ color: '#4d5a3a' });
  function eucalipto(x, z, h) {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h * 0.7, 8), tronco); t.position.y = h * 0.35; g.add(t);
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.16, 1), copa);
      c.position.set(Math.sin(i * 2.1) * h * 0.12, h * (0.7 + 0.08 * i), Math.cos(i * 2.1) * h * 0.12); c.scale.y = 0.6; g.add(c);
    }
    g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    g.position.set(x, 0, z); escena.add(g);
  }
  for (const c of lugar.cosas) {
    const [x, z] = aEscena(c.posicion);
    if (c.clase === 'sombra') { eucalipto(x - 2, z, 14); eucalipto(x + 3, z + 2, 12); eucalipto(x, z - 3, 10); sitios[c.nombre] = { x, z: z - 1, r: 3 }; }
    else if (c.clase === 'resguardo' && c.nombre === 'orilla') sitios[c.nombre] = { x, z, r: 1.2 };
    else if (c.clase === 'resguardo') { for (let i = -3; i <= 3; i++) eucalipto(x + i * 4, z + 2 + (i % 2) * 1.5, 11 + (i % 3)); sitios[c.nombre] = { x, z: z - 2, r: 4 }; }
  }
  const bosque = new THREE.Mesh(new THREE.BoxGeometry(600, 12, 20), new THREE.MeshLambertMaterial({ color: '#56624a', emissive: '#2a3326' }));
  bosque.position.set(0, 6, 112); escena.add(bosque);

  // Dónde va el ente número n de los que están en una cosa.
  function sitioDe(nombre, n, total) {
    const s = sitios[nombre];
    if (!s) return null;
    if (s.anillo) { // en el anillo verde, alrededor del agua, del lado de la cámara primero
      const a = -Math.PI / 2 + (n - (total - 1) / 2) * 0.55;
      return new THREE.Vector3(s.x + Math.cos(a) * 5.5, 0, s.z + Math.sin(a) * 4.2);
    }
    const a = n * 2.4 + 0.7, r = s.r * Math.sqrt((n + 0.5) / Math.max(total, 1));
    return new THREE.Vector3(s.x + Math.cos(a) * r, 0, s.z + Math.sin(a) * r);
  }

  return { pasto, sitioDe };
}

// Provisional: un ualabí y un ganso de formas simples, solo para escala y para ver dónde está cada uno.
export function crearEnte(clase) {
  const g = new THREE.Group();
  if (clase === 'ganso') {
    const b = new THREE.MeshLambertMaterial({ color: '#e8e6e0' }), n = new THREE.MeshLambertMaterial({ color: '#1b1b1d' });
    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.25, 4, 8), b); cuerpo.rotation.x = Math.PI / 2; cuerpo.position.y = 0.42; g.add(cuerpo);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.35, 6), n); cuello.position.set(0, 0.68, 0.2); g.add(cuello);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), n); cab.position.set(0, 0.86, 0.22); g.add(cab);
    const patas = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.03), new THREE.MeshLambertMaterial({ color: '#c96a3a' })); patas.position.y = 0.15; g.add(patas);
  } else {
    const m = new THREE.MeshLambertMaterial({ color: '#8a7660' });
    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.3, 4, 8), m); cuerpo.position.y = 0.38; cuerpo.rotation.x = 0.5; g.add(cuerpo);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), m); cab.position.set(0, 0.68, 0.12); g.add(cab);
    const cola = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.6, 6), m); cola.position.set(0, 0.12, -0.3); cola.rotation.x = 1.3; g.add(cola);
  }
  g.traverse((o) => { o.castShadow = true; });
  return g;
}
