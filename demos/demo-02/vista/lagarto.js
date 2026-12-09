// Un lagarto con esqueleto, animado en código (V-0014).
//
// El esqueleto es una cadena de puntos, de la punta del hocico a la punta de la cola. La cabeza
// va adelante por un camino; cada punto sigue al anterior a distancia fija, así la columna
// dobla sola en las curvas (como los lagartos de Rain World). Al caminar, el tronco y la cola
// además ondulan de lado, al ritmo de los pasos. Cada pata es un hueso doble (muslo y pierna)
// que busca un punto del suelo; el pie se queda plantado hasta que queda muy atrás y entonces
// da el paso, en pares diagonales: delantera izquierda con trasera derecha, y al revés.
// Todo se apoya en la superficie de verdad (las piedras y el suelo): nunca por el aire.
//
// La piel es un tubo de anillos alrededor de la columna, que se rehace en cada cuadro, con su
// color por tramos (cabeza, tronco, cola) y el vientre aparte (el azul del espinoso).

import * as THREE from 'three';

// Medidas en metros. perfil: [donde va (0 hocico, 1 punta de cola), medio ancho, medio alto].
export const ESPECIES = {
  chuckwalla: {
    largo: 0.44, puntos: 18,
    perfil: [[0, 0.008, 0.006], [0.02, 0.02, 0.013], [0.08, 0.027, 0.016], [0.11, 0.024, 0.015],
      [0.16, 0.046, 0.02], [0.3, 0.058, 0.022], [0.42, 0.05, 0.02], [0.5, 0.028, 0.016],
      [0.7, 0.016, 0.012], [1, 0.003, 0.003]],
    colores: [[0, '#1c1916'], [0.14, '#26201b'], [0.18, '#7d3a22'], [0.3, '#8f4428'], [0.46, '#864429'], [0.5, '#c9b48a'], [1, '#ddcca6']],
    vientre: '#5a4636', azul: null,
    hombro: 0.17, cadera: 0.46, muslo: 0.036, pierna: 0.036, grosorPata: 0.0065, colorPata: ['#4a2a1c', '#3a2419'],
    paso: 0.07, velocidad: 0.7, ondula: 0.012,
  },
  espinoso: {
    largo: 0.27, puntos: 18,
    perfil: [[0, 0.003, 0.003], [0.03, 0.009, 0.007], [0.08, 0.013, 0.009], [0.11, 0.012, 0.009],
      [0.15, 0.017, 0.011], [0.28, 0.019, 0.012], [0.38, 0.016, 0.011], [0.44, 0.01, 0.008],
      [0.7, 0.005, 0.004], [1, 0.0015, 0.0015]],
    colores: [[0, '#8c8566'], [0.12, '#7a7259'], [0.14, '#3b3529'], [0.18, '#3b3529'], [0.21, '#958c6c'], [0.44, '#8f8668'], [1, '#a59d80']],
    vientre: '#cfc8b0', azul: '#2d6eb0',
    hombro: 0.15, cadera: 0.41, muslo: 0.022, pierna: 0.024, grosorPata: 0.005, colorPata: ['#7d7559', '#8a8366'],
    paso: 0.045, velocidad: 1.0, ondula: 0.007,
  },
};

const ANILLO = 9; // vértices por anillo de la piel
const ARRIBA = new THREE.Vector3(0, 1, 0);

function enPerfil(perfil, t) {
  for (let i = 0; i < perfil.length - 1; i++) {
    const [a, wa, ha] = perfil[i];
    const [b, wb, hb] = perfil[i + 1];
    if (t <= b) {
      const s = (t - a) / (b - a);
      const k = s * s * (3 - 2 * s);
      return [wa + (wb - wa) * k, ha + (hb - ha) * k];
    }
  }
  const u = perfil[perfil.length - 1];
  return [u[1], u[2]];
}

function colorEn(tramos, t) {
  for (let i = 0; i < tramos.length - 1; i++) {
    const [a, ca] = tramos[i], [b, cb] = tramos[i + 1];
    if (t <= b) return new THREE.Color(ca).lerp(new THREE.Color(cb), Math.max(0, (t - a) / (b - a)));
  }
  return new THREE.Color(tramos[tramos.length - 1][1]);
}

// superficie: { alto(x, z) -> altura del suelo; rocas: [mallas] }. Devuelve la altura en un
// punto: lo más alto entre el suelo y las piedras.
export function crearSuperficie(alto, rocas) {
  const rayo = new THREE.Raycaster();
  const desde = new THREE.Vector3();
  const abajo = new THREE.Vector3(0, -1, 0);
  rayo.far = 20;
  return function alturaEn(x, z) {
    let y = alto(x, z);
    desde.set(x, 10, z);
    rayo.set(desde, abajo);
    const g = rayo.intersectObjects(rocas, false)[0];
    if (g && g.point.y > y) y = g.point.y;
    return y;
  };
}

export function crearLagarto(especie, alturaEn) {
  const e = ESPECIES[especie];
  const N = e.puntos;
  const tramo = e.largo / (N - 1);
  const grupo = new THREE.Group();

  // --- La piel
  const piel = new THREE.BufferGeometry();
  const posiciones = new Float32Array(N * ANILLO * 3);
  const colores = new Float32Array(N * ANILLO * 3);
  const coloresAzul = new Float32Array(N * ANILLO * 3);
  const indices = [];
  for (let i = 0; i < N - 1; i++) {
    for (let j = 0; j < ANILLO; j++) {
      const a = i * ANILLO + j, b = i * ANILLO + ((j + 1) % ANILLO), c = a + ANILLO, d = b + ANILLO;
      indices.push(a, b, c, b, d, c);
    }
  }
  const vientre = new THREE.Color(e.vientre);
  const azul = e.azul ? new THREE.Color(e.azul) : null;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const lomo = colorEn(e.colores, t);
    for (let j = 0; j < ANILLO; j++) {
      const ang = (j / ANILLO) * Math.PI * 2; // 0 a un lado, pi/2 arriba
      const abajo = Math.max(0, -Math.sin(ang));
      const c = lomo.clone().lerp(vientre, Math.min(1, abajo * 1.4));
      c.toArray(colores, (i * ANILLO + j) * 3);
      // El azul: la garganta y dos parches del vientre, que se ven de lado al alzarse.
      const garganta = t > 0.05 && t < 0.14;
      const panza = t > 0.2 && t < 0.42;
      const conAzul = azul && (garganta || panza) && Math.sin(ang) < 0.55;
      (conAzul ? azul.clone().lerp(c, garganta ? 0.05 : 0.15) : c).toArray(coloresAzul, (i * ANILLO + j) * 3);
    }
  }
  piel.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  piel.setAttribute('color', new THREE.BufferAttribute(colores.slice(), 3));
  piel.setIndex(indices);
  const materialPiel = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mallaPiel = new THREE.Mesh(piel, materialPiel);
  mallaPiel.castShadow = true;
  mallaPiel.receiveShadow = true;
  mallaPiel.frustumCulled = false;
  grupo.add(mallaPiel);

  // --- Las patas: muslo y pierna, cilindros que se orientan en cada cuadro; y el pie.
  const cilindro = new THREE.CylinderGeometry(1, 0.8, 1, 6).translate(0, 0.5, 0);
  const matMuslo = new THREE.MeshLambertMaterial({ color: e.colorPata[0] });
  const matPierna = new THREE.MeshLambertMaterial({ color: e.colorPata[1] });
  const patas = [];
  // lado: -1 izquierda, 1 derecha. adelante: true las de adelante.
  for (const [adelante, lado] of [[true, -1], [true, 1], [false, -1], [false, 1]]) {
    const negra = adelante && especie === 'chuckwalla' ? new THREE.MeshLambertMaterial({ color: '#171412' }) : null;
    const muslo = new THREE.Mesh(cilindro, negra || matMuslo);
    const pierna = new THREE.Mesh(cilindro, negra || matPierna);
    const pie = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), matPierna);
    pie.material = negra || matPierna;
    pie.scale.set(e.grosorPata * 1.3, e.grosorPata * 0.45, e.grosorPata * 2.4);
    for (const m of [muslo, pierna, pie]) { m.castShadow = true; grupo.add(m); }
    patas.push({ adelante, lado, muslo, pierna, pie, plantado: new THREE.Vector3(), paso: null, par: (adelante ? 0 : 1) ^ (lado > 0 ? 1 : 0) });
  }

  // --- El estado
  const columna = Array.from({ length: N }, () => new THREE.Vector3());
  const vista = Array.from({ length: N }, () => new THREE.Vector3()); // con la ondulación
  let rumbo = 0;           // hacia dónde mira la cabeza (radianes; 0 = -Z, el norte)
  let camino = [];         // puntos por recorrer (x, z)
  let rapidez = 0;
  let fase = 0;            // el ciclo de los pasos
  let pausa = 0, carrera = 0;
  let parQuePisa = 0;
  let t = Math.random() * 10;
  const estado = { calor: 0.5, hace: 'se_asolea', inflado: 0 };
  let alzadoAdelante = 0.4, alzadoAtras = 0.4, cabeceo = 0, lagartija = 0, conAzul = false;

  function alturaDelCuerpo(i, alAdelante, alAtras) {
    const k = i / (N - 1);
    const alz = alAdelante + (alAtras - alAdelante) * Math.min(1, Math.max(0, (k - e.hombro) / (e.cadera - e.hombro)));
    const pata = e.muslo + e.pierna;
    // Pegado (0): la panza toca; alzado (1): el cuerpo sobre las patas casi rectas.
    const [, alto] = enPerfil(e.perfil, k);
    return alto * 0.75 + pata * 0.45 * alz * (k > e.cadera + 0.08 ? Math.max(0, 1 - (k - e.cadera - 0.08) * 6) : 1);
  }

  function colocar(x, z, haciaRumbo) {
    rumbo = haciaRumbo;
    const atras = new THREE.Vector3(Math.sin(rumbo), 0, Math.cos(rumbo));
    for (let i = 0; i < N; i++) {
      const p = columna[i].set(x, 0, z).addScaledVector(atras, i * tramo);
      p.y = alturaEn(p.x, p.z) + alturaDelCuerpo(i, alzadoAdelante, alzadoAtras);
    }
    camino = [];
    for (const p of patas) p.plantado.copy(dondeDescansa(p));
  }

  // Dónde quiere estar el pie: al lado del hombro o la cadera, un poco abierto.
  function dondeDescansa(p, adelanto = 0) {
    const i = Math.round((p.adelante ? e.hombro : e.cadera) * (N - 1));
    const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
    const frente = new THREE.Vector3(a.x - b.x, 0, a.z - b.z).normalize();
    const lado = new THREE.Vector3(-frente.z, 0, frente.x).multiplyScalar(p.lado);
    const [anchoAhi] = enPerfil(e.perfil, i / (N - 1));
    const abierto = anchoAhi * 0.8 + e.muslo * 1.05 + e.pierna * 0.25;
    const r = columna[i].clone().addScaledVector(lado, abierto).addScaledVector(frente, (p.adelante ? 0.25 : -0.15) * e.muslo + adelanto);
    r.y = alturaEn(r.x, r.z);
    return r;
  }

  function ir(puntos) {
    camino = puntos.map((p) => new THREE.Vector2(p.x, p.z));
  }

  function actualizar(dt) {
    t += dt;
    const caliente = estado.calor;
    // --- La postura, con suavidad.
    // Asoleándose, la panza contra la piedra; solo pasado el calor de gusto se alza sobre las
    // patas, para separarse de la piedra caliente.
    const acalorado = THREE.MathUtils.smoothstep(caliente, 0.7, 1);
    let objAdelante = 0.1 + 0.9 * acalorado, objAtras = 0.05 + 0.75 * acalorado;
    let objCabeceo = 0.08 + 0.1 * caliente;
    let inflar = 0;
    const despliega = estado.hace === 'despliega' && camino.length === 0;
    if (despliega) {
      if (especie === 'espinoso') {
        // Tandas de lagartijas: tres o cuatro subidas rápidas, pausa.
        const ciclo = t % 2.6;
        const sube = ciclo < 1.5 ? Math.max(0, Math.sin((ciclo / 1.5) * Math.PI * 4)) : 0;
        objAdelante = 0.5 + 0.9 * sube; objAtras = 0.3 + 0.6 * sube;
        objCabeceo = 0.25;
        inflar = 1;
      } else {
        inflar = 1;
        objAdelante = 1; objAtras = 0.7;
        objCabeceo = 0.1 + 0.15 * Math.max(0, Math.sin(t * Math.PI * 1.4));
      }
    }
    if (estado.hace === 'se_resguarda') { objAdelante = 0.05; objAtras = 0.05; objCabeceo = 0; }
    if (camino.length) { objAdelante = 0.45; objAtras = 0.4; objCabeceo = 0.05; }
    const rapido = despliega && especie === 'espinoso' ? 18 : 5;
    alzadoAdelante += (objAdelante - alzadoAdelante) * Math.min(1, dt * rapido);
    alzadoAtras += (objAtras - alzadoAtras) * Math.min(1, dt * rapido);
    cabeceo += (objCabeceo - cabeceo) * Math.min(1, dt * 8);
    estado.inflado += (inflar - estado.inflado) * Math.min(1, dt * 2);
    if (conAzul !== despliega && e.azul) {
      conAzul = despliega;
      piel.attributes.color.array.set(conAzul ? coloresAzul : colores);
      piel.attributes.color.needsUpdate = true;
    }
    // El espinoso: oscuro con frío, claro con calor.
    if (especie === 'espinoso') materialPiel.color.setScalar(0.6 + 0.45 * caliente);

    // --- La cabeza avanza por el camino, a tirones, como los lagartos: corre y se para.
    if (camino.length) {
      const meta = camino[0];
      const cabeza = columna[0];
      const falta = new THREE.Vector2(meta.x - cabeza.x, meta.y - cabeza.z);
      if (pausa > 0) { pausa -= dt; rapidez = Math.max(0, rapidez - dt * 6); }
      else {
        carrera += dt;
        rapidez = Math.min(e.velocidad, rapidez + dt * 8);
        if (carrera > 0.6 + Math.random() * 0.8 && camino.length > 0) { carrera = 0; pausa = 0.25 + Math.random() * 0.5; }
      }
      const queria = Math.atan2(-falta.x, -falta.y);
      let giro = ((queria - rumbo + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      rumbo += Math.max(-dt * 5, Math.min(dt * 5, giro));
      const avance = Math.min(falta.length(), rapidez * dt * Math.max(0.2, Math.cos(giro)));
      cabeza.x -= Math.sin(rumbo) * avance;
      cabeza.z -= Math.cos(rumbo) * avance;
      fase += avance / e.paso;
      if (falta.length() < 0.01) camino.shift();
    } else {
      rapidez = 0;
    }

    // --- La columna: cada punto sigue al anterior; la altura, la de la superficie.
    for (let i = 1; i < N; i++) {
      const a = columna[i - 1], p = columna[i];
      const d = new THREE.Vector2(p.x - a.x, p.z - a.z);
      const l = d.length() || 1e-6;
      p.x = a.x + (d.x / l) * tramo;
      p.z = a.z + (d.y / l) * tramo;
    }
    for (let i = 0; i < N; i++) {
      const p = columna[i];
      const objetivo = alturaEn(p.x, p.z) + alturaDelCuerpo(i, alzadoAdelante, alzadoAtras);
      p.y += (objetivo - p.y) * Math.min(1, dt * 14);
    }
    // La cabeza: cabeceo (sube la punta).
    columna[0].y += cabeceo * tramo * 1.5;
    columna[1].y += cabeceo * tramo * 0.6;

    // --- La ondulación, solo al caminar: una onda que corre del tronco a la cola.
    const onda = Math.min(1, rapidez / (e.velocidad * 0.5));
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
      const frente = new THREE.Vector2(a.x - b.x, a.z - b.z).normalize();
      const cuanto = onda * e.ondula * Math.min(1, k * 3) * (1 + k);
      const lado = Math.sin(fase * Math.PI - k * 5) * cuanto;
      vista[i].copy(columna[i]);
      vista[i].x += -frente.y * lado;
      vista[i].z += frente.x * lado;
    }

    // --- Las patas: un par en diagonal pisa a la vez.
    const pisando = patas.some((p) => p.paso);
    if (!pisando) {
      const par = patas.filter((p) => p.par === parQuePisa);
      const lejos = par.some((p) => p.plantado.distanceTo(dondeDescansa(p)) > e.paso * (camino.length ? 0.55 : 0.35));
      if (lejos) {
        for (const p of par) {
          p.paso = { desde: p.plantado.clone(), hasta: dondeDescansa(p, camino.length ? e.paso * 0.45 : 0), t: 0 };
        }
        parQuePisa ^= 1;
      } else if (patas.filter((p) => p.par !== parQuePisa).some((p) => p.plantado.distanceTo(dondeDescansa(p)) > e.paso * 0.55)) {
        parQuePisa ^= 1;
      }
    }
    const duraPaso = Math.max(0.08, e.paso / Math.max(e.velocidad * 0.9, rapidez + 0.2) * 0.9);
    for (const p of patas) {
      if (p.paso) {
        p.paso.t = Math.min(1, p.paso.t + dt / duraPaso);
        const s = p.paso.t;
        p.plantado.lerpVectors(p.paso.desde, p.paso.hasta, s);
        p.plantado.y += Math.sin(Math.PI * s) * e.muslo * 0.8;
        if (s >= 1) { p.plantado.copy(p.paso.hasta); p.paso = null; }
      }
      // El hombro o la cadera, al costado del cuerpo.
      const i = Math.round((p.adelante ? e.hombro : e.cadera) * (N - 1));
      const a = vista[Math.max(0, i - 1)], b = vista[Math.min(N - 1, i + 1)];
      const frente = new THREE.Vector3().subVectors(a, b).normalize();
      const lado = new THREE.Vector3().crossVectors(frente, ARRIBA).normalize().multiplyScalar(p.lado);
      const [ancho] = enPerfil(e.perfil, i / (N - 1));
      const cadera = vista[i].clone().addScaledVector(lado, ancho * 0.8 * (1 + 0.25 * estado.inflado));
      cadera.y -= 0.002;
      // Cinemática inversa de dos huesos: la rodilla hacia afuera y arriba.
      const pie = p.plantado;
      const d = Math.min(cadera.distanceTo(pie), (e.muslo + e.pierna) * 0.999);
      const dir = new THREE.Vector3().subVectors(pie, cadera).normalize();
      const largoA = e.muslo, largoB = e.pierna;
      const along = (largoA * largoA - largoB * largoB + d * d) / (2 * d);
      const alto = Math.sqrt(Math.max(0, largoA * largoA - along * along));
      const polo = lado.clone().add(new THREE.Vector3(0, 0.6, 0)).addScaledVector(frente, p.adelante ? -0.3 : 0.3);
      polo.addScaledVector(dir, -polo.dot(dir)).normalize();
      const rodilla = cadera.clone().addScaledVector(dir, along).addScaledVector(polo, alto);
      const finPie = cadera.clone().addScaledVector(dir, d);
      hueso(p.muslo, cadera, rodilla, e.grosorPata * (p.adelante && especie === 'chuckwalla' ? 1.3 : 1.15));
      hueso(p.pierna, rodilla, finPie, e.grosorPata * 0.85);
      p.pie.position.copy(finPie);
      p.pie.rotation.y = Math.atan2(frente.x, frente.z) + p.lado * 0.5;
    }

    // --- La piel alrededor de la columna.
    const pos = piel.attributes.position.array;
    const frente = new THREE.Vector3(), lado = new THREE.Vector3(), arriba = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const a = vista[Math.max(0, i - 1)], b = vista[Math.min(N - 1, i + 1)];
      frente.subVectors(a, b).normalize();
      lado.crossVectors(frente, ARRIBA).normalize();
      arriba.crossVectors(lado, frente).normalize();
      const k = i / (N - 1);
      let [ancho, alto] = enPerfil(e.perfil, k);
      const cuerpo = k > e.hombro - 0.05 && k < e.cadera + 0.05 ? 1 : 0.35;
      if (especie === 'espinoso') {
        // Al desplegar se aplana de lado y se hace alto: enseña los costados azules.
        ancho *= 1 - 0.25 * estado.inflado * cuerpo;
        alto *= 1 + 0.45 * estado.inflado * cuerpo;
      } else {
        ancho *= 1 + 0.28 * estado.inflado * cuerpo;
        alto *= 1 + 0.35 * estado.inflado * cuerpo;
      }
      for (let j = 0; j < ANILLO; j++) {
        const ang = (j / ANILLO) * Math.PI * 2;
        const c = Math.cos(ang), s = Math.sin(ang);
        // La panza, más plana que el lomo.
        const v = s < 0 ? s * 0.55 : s;
        const o = (i * ANILLO + j) * 3;
        pos[o] = vista[i].x + lado.x * c * ancho + arriba.x * v * alto;
        pos[o + 1] = vista[i].y + lado.y * c * ancho + arriba.y * v * alto;
        pos[o + 2] = vista[i].z + lado.z * c * ancho + arriba.z * v * alto;
      }
    }
    piel.attributes.position.needsUpdate = true;
    piel.computeVertexNormals();
  }

  const yArriba = new THREE.Vector3(0, 1, 0);
  function hueso(malla, de, a, grosor) {
    const d = new THREE.Vector3().subVectors(a, de);
    const l = d.length();
    malla.position.copy(de);
    malla.quaternion.setFromUnitVectors(yArriba, d.divideScalar(l || 1));
    malla.scale.set(grosor, l, grosor);
  }

  return {
    objeto: grupo, estado, colocar, ir, actualizar,
    get andando() { return camino.length > 0; },
    get cabeza() { return columna[0]; },
    get rumbo() { return rumbo; },
    especie: e,
  };
}
