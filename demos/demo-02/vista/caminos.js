// Por dónde caminan los lagartos de un lugar a otro (Kendry, 2026-12-11: "arreglemos ahora,
// optimicemos el path para ese view").
//
// Un mapa del rincón en cuadritos de 10 cm:
//   - libre: el suelo (o el piso de la grieta); piedra: donde lo de abajo sube más de 6 cm sobre
//     el suelo. Las piedras se ensanchan un cuadrito: un lagarto tiene patas y ancho.
//   - a la vista: si la cámara ve ese punto del suelo. Caminar escondido cuesta más, así que el
//     camino prefiere ir por delante de las piedras, donde se ve.
// El camino entre dos puntos del suelo sale de A* (8 vecinos) y se estira en rectas largas.
// Si el lagarto está sobre una piedra (o va a una), se baja (o se sube) por el lado menos
// empinado, buscando en todas las direcciones.

import * as THREE from 'three';

const PASO = 0.1;
const SOBRE = 0.06;   // más alto que esto sobre el suelo es piedra
const OCULTO = 3;     // cuánto más cuesta caminar donde la cámara no ve

export function crearCaminos({ superficie, alturaDelSuelo, rocas, camara, huecos = [], limites = [-4.5, 5.5, -7.5, 4.5] }) {
  const [X0, X1, Z0, Z1] = limites;
  const nx = Math.round((X1 - X0) / PASO) + 1, nz = Math.round((Z1 - Z0) / PASO) + 1;
  const idx = (i, k) => k * nx + i;
  const enX = (i) => X0 + i * PASO, enZ = (k) => Z0 + k * PASO;
  const celda = (x, z) => [THREE.MathUtils.clamp(Math.round((x - X0) / PASO), 0, nx - 1), THREE.MathUtils.clamp(Math.round((z - Z0) / PASO), 0, nz - 1)];

  const elevado = (x, z) => superficie(x, z).y - alturaDelSuelo(x, z) > SOBRE;
  const piedra = new Uint8Array(nx * nz);
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) piedra[idx(i, k)] = elevado(enX(i), enZ(k)) ? 1 : 0;
  // Ensanchadas un cuadrito.
  const bloqueado = piedra.slice();
  for (let k = 1; k < nz - 1; k++) for (let i = 1; i < nx - 1; i++) {
    if (piedra[idx(i, k)]) continue;
    if (piedra[idx(i + 1, k)] || piedra[idx(i - 1, k)] || piedra[idx(i, k + 1)] || piedra[idx(i, k - 1)]) bloqueado[idx(i, k)] = 2;
  }
  // Los huecos (la ranura de la grieta) no se ensanchan: son angostos a propósito, y la piedra de
  // los lados los cerraba. Y por fuera de la boca, un cuadrito libre para poder salir de frente.
  const enHueco = new Uint8Array(nx * nz);
  for (const h of huecos) {
    const r = Math.ceil(h.radio / PASO) + 1;
    const [ci, ck] = celda(h.x, h.z);
    for (let k = ck - r; k <= ck + r; k++) for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || k < 0 || i >= nx || k >= nz) continue;
      if (Math.hypot(enX(i) - h.x, enZ(k) - h.z) <= h.radio + PASO * 0.5 && !piedra[idx(i, k)]) { bloqueado[idx(i, k)] = 0; enHueco[idx(i, k)] = 1; }
    }
  }

  // A la vista: un rayo de la cámara a 4 cm sobre el suelo de cada cuadrito.
  const visto = new Uint8Array(nx * nz);
  const rayo = new THREE.Raycaster();
  const p = new THREE.Vector3(), d = new THREE.Vector3();
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    const x = enX(i), z = enZ(k);
    p.set(x, alturaDelSuelo(x, z) + 0.04, z);
    d.subVectors(p, camara.position);
    const lejos = d.length();
    d.normalize();
    // Fuera del cuadro tampoco se ve.
    const enCuadro = p.clone().project(camara);
    if (Math.abs(enCuadro.x) > 1 || Math.abs(enCuadro.y) > 1 || enCuadro.z > 1) continue;
    rayo.set(camara.position, d);
    rayo.far = lejos - 0.05;
    visto[idx(i, k)] = rayo.intersectObjects(rocas, false).length ? 0 : 1;
  }

  // --- A* entre dos cuadritos libres.
  const VEC = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  function estrella(a, b, sinHuecos = false) {
    const n = nx * nz;
    const g = new Float32Array(n).fill(Infinity), de = new Int32Array(n).fill(-1), cerrado = new Uint8Array(n);
    const ia = idx(...a), ib = idx(...b);
    const h = (j) => Math.hypot((j % nx) - b[0], Math.floor(j / nx) - b[1]);
    const abiertos = [ia];
    g[ia] = 0;
    const f = new Float32Array(n).fill(Infinity);
    f[ia] = h(ia);
    while (abiertos.length) {
      let m = 0;
      for (let q = 1; q < abiertos.length; q++) if (f[abiertos[q]] < f[abiertos[m]]) m = q;
      const j = abiertos[m];
      abiertos[m] = abiertos[abiertos.length - 1]; abiertos.pop();
      if (j === ib) break;
      if (cerrado[j]) continue;
      cerrado[j] = 1;
      const i = j % nx, k = Math.floor(j / nx);
      for (const [di, dk, c] of VEC) {
        const ii = i + di, kk = k + dk;
        if (ii < 0 || kk < 0 || ii >= nx || kk >= nz) continue;
        const jj = idx(ii, kk);
        if ((bloqueado[jj] || (sinHuecos && enHueco[jj])) && jj !== ib) continue;
        const costo = g[j] + c * (visto[jj] ? 1 : OCULTO);
        if (costo < g[jj]) { g[jj] = costo; de[jj] = j; f[jj] = costo + h(jj); abiertos.push(jj); }
      }
    }
    if (de[ib] < 0 && ia !== ib) return null;
    const camino = [];
    for (let j = ib; j !== -1; j = de[j]) camino.push(j);
    return camino.reverse().map((j) => new THREE.Vector2(enX(j % nx), enZ(Math.floor(j / nx))));
  }

  // Recta libre entre dos puntos (cada 5 cm) y del mismo lado de la vista.
  let evitarHuecos = false;
  function recta(a, b) {
    const n = Math.ceil(a.distanceTo(b) / 0.05);
    let vis = null;
    for (let s = 0; s <= n; s++) {
      const [i, k] = celda(a.x + (b.x - a.x) * s / n, a.y + (b.y - a.y) * s / n);
      if (bloqueado[idx(i, k)] || (evitarHuecos && enHueco[idx(i, k)])) return false;
      if (vis === null) vis = visto[idx(i, k)]; else if (visto[idx(i, k)] !== vis) return false;
    }
    return true;
  }
  function estirar(puntos) {
    if (puntos.length < 3) return puntos;
    const fuera = [puntos[0]];
    let a = 0;
    while (a < puntos.length - 1) {
      let b = puntos.length - 1;
      while (b > a + 1 && !recta(puntos[a], puntos[b])) b--;
      fuera.push(puntos[b]);
      a = b;
    }
    return fuera;
  }

  // --- Bajar de una piedra (o subir, al revés): de `p`, en la dirección menos empinada, hasta
  // el suelo libre. Prefiere, a igual pendiente, ir hacia `hacia`.
  function bajada(p, hacia) {
    if (!elevado(p.x, p.y)) return [p.clone()];
    // Cada dirección se recorre cada 4 cm mientras baja. Se descarta si vuelve a subir (pasaría
    // por encima de otra piedra) o si llega a un hueco (la grieta no es suelo para bajar: Kendry
    // vio al lagarto bajar por la pared del bloque derecho a la boca). Termina en suelo abierto.
    let mejor = null;
    for (let a = 0; a < 360; a += 10) {
      const r = THREE.MathUtils.degToRad(a);
      const dx = Math.sin(r), dz = -Math.cos(r);
      let antes = superficie(p.x, p.y).y, peor = 0, s = 0.04, llega = null, bajo = antes;
      for (; s < 1.6; s += 0.04) {
        const x = p.x + dx * s, z = p.y + dz * s;
        const y = superficie(x, z).y;
        if (y > bajo + 0.04) break;      // sube otra vez: otra piedra
        bajo = Math.min(bajo, y);
        peor = Math.max(peor, (antes - y) / 0.04);
        antes = y;
        const j = idx(...celda(x, z));
        if (enHueco[j]) break;
        if (!elevado(x, z) && !bloqueado[j]) { llega = new THREE.Vector2(x, z); break; }
      }
      if (!llega) continue;
      const rodeo = hacia ? 1 - (dx * (hacia.x - p.x) + dz * (hacia.y - p.y)) / (Math.hypot(hacia.x - p.x, hacia.y - p.y) || 1) : 0;
      // La pendiente manda: una pared (más de ~60°) casi nunca gana.
      const nota = Math.atan(peor) * (peor > 1.7 ? 4 : 1) + 0.25 * rodeo + 0.3 * s + (visto[idx(...celda(llega.x, llega.y))] ? 0 : 1.5); // bajar por detrás lo saca del cuadro (Kendry: "se va muy lejos")
      if (!mejor || nota < mejor.nota) mejor = { nota, llega, peor };
    }
    return mejor ? [p.clone(), mejor.llega] : [p.clone()];
  }

  // El camino completo, en puntos { x, z }: de `desde` a `hasta`.
  // sinHuecos: no pasa por la grieta (para llegar a ella por atrás).
  function entre(desde, hasta, { sinHuecos = false } = {}) {
    const a = new THREE.Vector2(desde.x, desde.z), b = new THREE.Vector2(hasta.x, hasta.z);
    const baja = bajada(a, b);
    const sube = bajada(b, baja[baja.length - 1]).reverse();
    const ca = celda(baja[baja.length - 1].x, baja[baja.length - 1].y), cb = celda(sube[0].x, sube[0].y);
    evitarHuecos = sinHuecos;
    const medio = estrella(ca, cb, sinHuecos);
    const puntos = [...baja, ...(medio ? estirar(medio).slice(1, -1) : []), ...sube];
    // Sin puntos repetidos ni el de partida.
    const fuera = [];
    for (const q of puntos.slice(1)) if (!fuera.length || fuera[fuera.length - 1].distanceTo(q) > 0.03) fuera.push(q);
    return fuera.map((q) => ({ x: q.x, z: q.y }));
  }

  return { entre, mapa: { nx, nz, X0, Z0, PASO, piedra, bloqueado, visto } };
}
