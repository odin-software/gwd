// Un lagarto con esqueleto, animado en código (V-0014).
//
// El esqueleto es una cadena de puntos sobre la superficie, de la nuca a la punta de la cola. La
// nuca va adelante por un camino; cada punto sigue al anterior a distancia fija, medida en 3D
// (así en una cuesta no se estira), y se vuelve a apoyar en la superficie. El cuerpo se levanta
// de la superficie por su normal, no hacia arriba: en una cara empinada sigue encima de la
// piedra. Al caminar, el tronco y la cola ondulan de lado al ritmo de los pasos.
//
// Cada pata es un hueso doble (muslo y pierna) que busca un punto de la superficie; el pie se
// queda plantado hasta que queda atrás y entonces da el paso, en pares diagonales. La cabeza es
// una pieza aparte, con su forma (quijadas, hocico, ojos). La piel es un tubo de anillos
// alrededor de la columna, con color por tramos y una textura de escamas y dibujo, suave.

import * as THREE from 'three';

// Medidas en metros. perfil: [donde va (0 nuca, 1 punta de cola), medio ancho, medio alto].
export const ESPECIES = {
  chuckwalla: {
    largo: 0.4, puntos: 28,
    // La cabeza: largo, medio ancho y medio alto; la punta del hocico, en fracción del ancho.
    // Grande y en cuña, con quijadas pesadas (las fotos del grupo A de las referencias).
    cabeza: { largo: 0.066, ancho: 0.027, alto: 0.016, hocico: 0.5, color: '#1b1816', ojo: '#0a0908' },
    // El tronco se angosta hacia los hombros; la cola, gruesa en la base.
    perfil: [[0, 0.016, 0.01], [0.06, 0.025, 0.016], [0.13, 0.033, 0.02], [0.25, 0.042, 0.024],
      [0.35, 0.039, 0.022], [0.43, 0.029, 0.018], [0.5, 0.021, 0.015], [0.75, 0.012, 0.009], [1, 0.003, 0.003]],
    // Negro la cabeza, el cuello y los hombros; el óxido en el medio; gris oscuro en las caderas;
    // la cola clara. Los bordes se ensucian con manchas en la textura.
    colores: [[0, '#1d1a17'], [0.12, '#221d19'], [0.2, '#6f3420'], [0.27, '#8c4428'], [0.34, '#7d3d25'], [0.41, '#3a2c24'], [0.46, '#8f826a'], [0.52, '#cdbb94'], [1, '#d8c7a0']],
    vientre: '#3c2e26', azul: null,
    escamas: { alrededor: 44, alo_largo: 150, relieve: 0.35, motas: 0.5, bandas: 0, quilla: false, manchas: true },
    hombro: 0.12, cadera: 0.44, muslo: 0.046, pierna: 0.044, grosorPata: 0.0085, colorPata: ['#1f1a17', '#26201c'],
    paso: 0.08, velocidad: 0.7, ondula: 0.012,
  },
  espinoso: {
    largo: 0.245, puntos: 28,
    cabeza: { largo: 0.034, ancho: 0.012, alto: 0.0085, hocico: 0.38, color: '#857d60', ojo: '#14120e' },
    perfil: [[0, 0.008, 0.006], [0.05, 0.012, 0.009], [0.1, 0.018, 0.011], [0.24, 0.02, 0.012],
      [0.36, 0.017, 0.011], [0.42, 0.011, 0.008], [0.7, 0.005, 0.004], [1, 0.0015, 0.0015]],
    colores: [[0, '#7c7458'], [0.045, '#4a4232'], [0.075, '#3b3529'], [0.1, '#958c6c'], [0.42, '#8f8668'], [1, '#a59d80']],
    vientre: '#cfc8b0', azul: '#2d6eb0',
    escamas: { alrededor: 22, alo_largo: 70, relieve: 0.7, motas: 0, bandas: 5, quilla: true },
    hombro: 0.08, cadera: 0.37, muslo: 0.022, pierna: 0.024, grosorPata: 0.0037, colorPata: ['#7d7559', '#8a8366'],
    paso: 0.045, velocidad: 1.0, ondula: 0.007,
  },
};

const ANILLO = 12; // vértices por anillo de la piel (más uno repetido, por la costura de la textura)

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

// La superficie: el suelo (una función de altura) y las piedras (mallas). superficie(x, z) da la
// altura y la normal de lo que hay ahí: lo más alto entre el suelo y las piedras.
// huecos: [{ x, z, radio, techo }]: dentro, el rayo baja desde `techo` y no desde arriba de
// todo, así se encuentra el piso de una grieta y no el lomo de las piedras que la forman.
export function crearSuperficie(alto, rocas, huecos = []) {
  const rayo = new THREE.Raycaster();
  const desde = new THREE.Vector3();
  const abajo = new THREE.Vector3(0, -1, 0);
  rayo.far = 20;
  const salida = { y: 0, normal: new THREE.Vector3() };
  function en(x, z) {
    const y = alto(x, z);
    let techo = 10;
    for (const h of huecos) if (Math.hypot(x - h.x, z - h.z) < h.radio) techo = h.techo;
    desde.set(x, techo, z);
    rayo.set(desde, abajo);
    const g = rayo.intersectObjects(rocas, false)[0];
    if (g && g.point.y > y) {
      salida.y = g.point.y;
      salida.normal.copy(g.face.normal).transformDirection(g.object.matrixWorld);
      if (salida.normal.y < 0.05) salida.normal.y = 0.05; // nunca boca abajo
      salida.normal.normalize();
    } else {
      const d = 0.01;
      salida.y = y;
      salida.normal.set(alto(x - d, z) - alto(x + d, z), 2 * d, alto(x, z - d) - alto(x, z + d)).normalize();
    }
    return salida;
  }
  en.altura = (x, z) => en(x, z).y;
  return en;
}

// --- La textura de la piel: escamas (relieve) y dibujo. u da la vuelta al cuerpo (0 un costado,
// 0.25 el lomo, 0.5 el otro costado, 0.75 la panza); v va de la nuca (arriba) a la cola.
function texturasDePiel(e) {
  const W = 256, H = 1024;
  const dibujo = document.createElement('canvas');
  dibujo.width = W; dibujo.height = H;
  const relieve = document.createElement('canvas');
  relieve.width = W; relieve.height = H;
  const cd = dibujo.getContext('2d');
  const cr = relieve.getContext('2d');
  cd.fillStyle = '#ffffff'; cd.fillRect(0, 0, W, H);
  cr.fillStyle = '#808080'; cr.fillRect(0, 0, W, H);
  const es = e.escamas;
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

  // El dibujo, antes de las escamas: bandas en V sobre el lomo (espinoso) y motas claras (chuckwalla).
  for (let b = 0; b < es.bandas; b++) {
    const v = (0.12 + b * 0.065) * H;
    cd.fillStyle = 'rgba(60,52,36,0.28)';
    cd.beginPath();
    cd.moveTo(W * 0.08, v - 14); cd.lineTo(W * 0.25, v + 8); cd.lineTo(W * 0.42, v - 14);
    cd.lineTo(W * 0.42, v - 4); cd.lineTo(W * 0.25, v + 18); cd.lineTo(W * 0.08, v - 4);
    cd.fill();
  }
  // Bandas suaves en la cola.
  for (let v = 0.5 * H; v < H; v += (es.bandas ? 34 : 46)) {
    cd.fillStyle = es.bandas ? 'rgba(70,62,44,0.12)' : 'rgba(120,96,60,0.07)';
    cd.fillRect(0, v, W, 14);
  }
  if (es.manchas) {
    // El negro de adelante y el gris de atrás se meten en el óxido como manchas, no como un borde.
    for (let i = 0; i < 700; i++) {
      const delante = i % 2 === 0;
      // Más manchas cerca del negro, menos hacia el medio.
      const r = azar() * azar();
      const v = (delante ? 0.13 + r * 0.14 : 0.42 - r * 0.12) * H;
      const u = azar() * W;
      cd.fillStyle = delante ? `rgba(28,24,21,${0.3 + azar() * 0.35})` : `rgba(55,44,38,${0.25 + azar() * 0.35})`;
      cd.beginPath(); cd.ellipse(u, v, 1 + azar() * 2.5, 1.5 + azar() * 4, azar() * 3, 0, Math.PI * 2); cd.fill();
    }
  }
  for (let i = 0; i < 400 * es.motas; i++) {
    const u = (0.06 + azar() * 0.38) * W, v = (0.1 + azar() * 0.32) * H;
    cd.fillStyle = `rgba(235,210,170,${0.25 + azar() * 0.25})`;
    cd.beginPath(); cd.arc(u, v, 1.2 + azar() * 1.6, 0, Math.PI * 2); cd.fill();
  }

  // Las escamas: filas al tresbolillo. Cada una, un borde oscuro en el dibujo y un bulto en el
  // relieve; con quilla (espinoso), en punta hacia la cola.
  const du = W / es.alrededor, dv = H / es.alo_largo;
  cd.strokeStyle = 'rgba(30,24,18,0.1)';
  cd.lineWidth = 1;
  cr.fillStyle = 'rgba(255,255,255,0.55)';
  cr.strokeStyle = 'rgba(255,255,255,0.8)';
  for (let fila = 0; fila < es.alo_largo; fila++) {
    const v = fila * dv;
    const escala = v / H > 0.45 ? 0.8 : 1;
    for (let col = -1; col <= es.alrededor; col++) {
      const u = (col + (fila % 2) * 0.5) * du;
      const rx = du * 0.5 * escala, ry = dv * 0.62 * escala;
      if (es.quilla) {
        for (const c of [cd, cr]) {
          c.beginPath();
          c.moveTo(u - rx, v - ry * 0.4); c.lineTo(u, v + ry * 1.1); c.lineTo(u + rx, v - ry * 0.4); c.lineTo(u, v - ry * 0.8);
          c.closePath();
        }
        cd.stroke(); cr.fill();
        cr.beginPath(); cr.moveTo(u, v - ry * 0.5); cr.lineTo(u, v + ry); cr.stroke();
      } else {
        for (const c of [cd, cr]) { c.beginPath(); c.ellipse(u, v, rx * 0.9, ry * 0.75, 0, 0, Math.PI * 2); }
        cd.stroke(); cr.fill();
      }
    }
  }

  const mapa = new THREE.CanvasTexture(dibujo);
  mapa.colorSpace = THREE.SRGBColorSpace;
  const bulto = new THREE.CanvasTexture(relieve);
  for (const t of [mapa, bulto]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; }
  return { mapa, bulto };
}

// --- La cabeza: una esfera deformada en cuña. Local: x al costado, y arriba, z hacia el hocico.
// Vista de arriba, un triángulo de punta redonda, ancho en las quijadas; de lado, el cráneo
// plano que baja en rampa hasta el hocico, y la mandíbula recta. La sección es casi cuadrada.
function geometriaDeCabeza(c) {
  const g = new THREE.SphereGeometry(1, 20, 12);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const cuadrar = (u) => Math.sign(u) * Math.pow(Math.abs(u), 0.65);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // La esfera tiene el eje en y: lo paso a z girándola (y -> -z), no reflejándola. Cambiar y por
    // z sin el signo es un espejo: voltea las caras, se ven por dentro y la cabeza parece hueca.
    let x = v.x, y = v.z, z = -v.y;
    const s = (z + 1) / 2; // 0 la nuca, 1 el hocico
    const ancho = s < 0.28 ? 0.86 + 0.14 * (s / 0.28) : 1 - (1 - c.hocico) * ((s - 0.28) / 0.72);
    const arriba = 1 - 0.5 * Math.max(0, (s - 0.35) / 0.65); // la rampa del hocico
    const abajo = 0.62 - 0.22 * s;
    // Sección casi cuadrada; las puntas (nuca y hocico) siguen redondas.
    const lleno = Math.sqrt(Math.max(0, 1 - z * z));
    const xc = lleno > 0.05 ? cuadrar(x / lleno) * lleno : x;
    const yc = lleno > 0.05 ? cuadrar(y / lleno) * lleno : y;
    p.setXYZ(i, xc * c.ancho * ancho, (yc > 0 ? yc * arriba : yc * abajo) * c.alto, z * c.largo / 2);
  }
  g.computeVertexNormals();
  return g;
}

export function crearLagarto(especie, superficie) {
  const e = ESPECIES[especie];
  const N = e.puntos;
  const tramo = e.largo / (N - 1);
  const V = ANILLO + 1;
  const grupo = new THREE.Group();
  const altura = superficie.altura;

  // --- La piel
  const piel = new THREE.BufferGeometry();
  const posiciones = new Float32Array(N * V * 3);
  const uvs = new Float32Array(N * V * 2);
  const colores = new Float32Array(N * V * 3);
  const coloresAzul = new Float32Array(N * V * 3);
  const indices = [];
  for (let i = 0; i < N - 1; i++) {
    for (let j = 0; j < ANILLO; j++) {
      const a = i * V + j, b = a + 1, c = a + V, d = b + V;
      indices.push(a, b, c, b, d, c);
    }
  }
  const vientre = new THREE.Color(e.vientre);
  const azul = e.azul ? new THREE.Color(e.azul) : null;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const lomo = colorEn(e.colores, t);
    for (let j = 0; j < V; j++) {
      const ang = (j / ANILLO) * Math.PI * 2; // 0 a un lado, pi/2 arriba
      uvs[(i * V + j) * 2] = j / ANILLO;
      uvs[(i * V + j) * 2 + 1] = 1 - t;
      const abajo = Math.max(0, -Math.sin(ang));
      const c = lomo.clone().lerp(vientre, Math.min(1, abajo * 1.4));
      c.toArray(colores, (i * V + j) * 3);
      // El azul del espinoso: los parches del vientre, que se ven de lado al alzarse.
      const conAzul = azul && t > 0.1 && t < 0.36 && Math.sin(ang) < 0.55;
      (conAzul ? azul.clone().lerp(c, 0.15) : c).toArray(coloresAzul, (i * V + j) * 3);
    }
  }
  piel.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  piel.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  piel.setAttribute('color', new THREE.BufferAttribute(colores.slice(), 3));
  piel.setIndex(indices);
  const { mapa, bulto } = texturasDePiel(e);
  const materialPiel = new THREE.MeshLambertMaterial({ vertexColors: true, map: mapa, bumpMap: bulto, bumpScale: e.escamas.relieve, side: THREE.DoubleSide });
  const mallaPiel = new THREE.Mesh(piel, materialPiel);
  mallaPiel.castShadow = true;
  mallaPiel.receiveShadow = true;
  mallaPiel.frustumCulled = false;
  grupo.add(mallaPiel);

  // --- La cabeza, con sus ojos; la garganta azul del espinoso, por color de vértice.
  const geoCabeza = geometriaDeCabeza(e.cabeza);
  const colCabeza = new Float32Array(geoCabeza.attributes.position.count * 3);
  const colCabezaAzul = colCabeza.slice();
  {
    const base = new THREE.Color(e.cabeza.color);
    const claro = base.clone().lerp(vientre, 0.22);
    const p = geoCabeza.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / e.cabeza.alto, z = p.getZ(i) / (e.cabeza.largo / 2);
      // La línea de la boca, oscura; abajo, la mandíbula y la garganta más claras.
      const boca = y > -0.22 && y < -0.08 && z > -0.3;
      const c = boca ? base.clone().multiplyScalar(0.45) : y < -0.22 ? claro.clone() : base.clone();
      c.toArray(colCabeza, i * 3);
      const garganta = azul && y < -0.4 && z < 0.2;
      (garganta ? azul.clone() : c).toArray(colCabezaAzul, i * 3);
    }
  }
  geoCabeza.setAttribute('color', new THREE.BufferAttribute(colCabeza.slice(), 3));
  const cabeza = new THREE.Mesh(geoCabeza, new THREE.MeshLambertMaterial({ vertexColors: true }));
  cabeza.castShadow = true;
  grupo.add(cabeza);
  const matOjo = new THREE.MeshLambertMaterial({ color: e.cabeza.ojo });
  for (const lado of [-1, 1]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), matOjo);
    const r = e.cabeza.alto * 0.24;
    ojo.scale.set(r * 0.6, r * 0.85, r * 1.2);
    ojo.position.set(lado * e.cabeza.ancho * 0.86, e.cabeza.alto * 0.38, e.cabeza.largo * 0.05);
    cabeza.add(ojo);
  }

  // --- Las patas: muslo y pierna, cilindros que se orientan en cada cuadro; y el pie con dedos.
  const cilindro = new THREE.CylinderGeometry(1, 0.6, 1, 8).translate(0, 0.5, 0);
  const dedo = new THREE.CylinderGeometry(0.35, 0.6, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  const matMuslo = new THREE.MeshLambertMaterial({ color: e.colorPata[0] });
  const matPierna = new THREE.MeshLambertMaterial({ color: e.colorPata[1] });
  const patas = [];
  // lado: -1 izquierda, 1 derecha. adelante: true las de adelante.
  for (const [adelante, lado] of [[true, -1], [true, 1], [false, -1], [false, 1]]) {
    const negra = adelante && especie === 'chuckwalla' ? new THREE.MeshLambertMaterial({ color: '#171412' }) : null;
    const muslo = new THREE.Mesh(cilindro, negra || matMuslo);
    const pierna = new THREE.Mesh(cilindro, negra || matPierna);
    // El pie: una palma y cinco dedos finos, abiertos en abanico. Atrás, el cuarto es el más
    // largo, como en los lagartos. Local: y la normal de la superficie, z hacia donde apunta.
    const pie = new THREE.Group();
    const g = e.grosorPata;
    const palma = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 5), negra || matPierna);
    palma.scale.set(g * 1.1, g * 0.4, g * 1.2);
    palma.position.set(0, g * 0.3, g * 0.5);
    pie.add(palma);
    const afuera = -lado; // en el pie, +x local apunta hacia adentro en la pata derecha
    const angulos = adelante ? [-0.95, -0.45, 0, 0.45, 0.95] : [-0.9, -0.45, -0.05, 0.3, 0.85];
    const largos = adelante ? [0.55, 0.85, 1, 0.9, 0.6] : [0.5, 0.75, 1, 1.3, 0.65];
    for (let d = 0; d < 5; d++) {
      const L = g * (adelante ? 1.9 : 2.3) * largos[d];
      const m = new THREE.Mesh(dedo, negra || matPierna);
      const ang = angulos[d] * afuera;
      m.rotation.y = ang;
      m.scale.set(g * 0.45, g * 0.38, L);
      m.position.set(Math.sin(ang) * g * 0.8, g * 0.2, g * 0.5 + Math.cos(ang) * g * 0.8);
      pie.add(m);
    }
    for (const m of [muslo, pierna]) { m.castShadow = true; grupo.add(m); }
    grupo.add(pie);
    patas.push({ adelante, lado, muslo, pierna, pie, plantado: new THREE.Vector3(), paso: null, par: (adelante ? 0 : 1) ^ (lado > 0 ? 1 : 0) });
  }

  // --- El estado
  const columna = Array.from({ length: N }, () => new THREE.Vector3()); // sobre la superficie
  const normales = Array.from({ length: N }, () => new THREE.Vector3(0, 1, 0));
  const centro = Array.from({ length: N }, () => new THREE.Vector3()); // el eje del cuerpo
  const suaves = Array.from({ length: N }, () => new THREE.Vector3());
  let rumbo = 0;           // hacia dónde mira (radianes; 0 = -Z, el norte)
  let camino = [];         // puntos por recorrer (x, z)
  let rapidez = 0;
  let fase = 0;            // el ciclo de los pasos
  let pausa = 0, carrera = 0;
  let parQuePisa = 0;
  let t = Math.random() * 10;
  const estado = { calor: 0.5, hace: 'se_asolea', inflado: 0 };
  let alzadoAdelante = 0.1, alzadoAtras = 0.05, cabeceo = 0, conAzul = false;

  // Qué tan ancho y alto está el cuerpo en k, con lo que lo infla o lo aplana.
  function seccion(k) {
    let [ancho, alto] = enPerfil(e.perfil, k);
    const cuerpo = k > e.hombro - 0.05 && k < e.cadera + 0.05 ? 1 : 0.35;
    if (especie === 'espinoso') {
      // Al desplegar se aplana de lado y se hace alto: enseña los costados azules.
      ancho *= 1 - 0.25 * estado.inflado * cuerpo;
      alto *= 1 + 0.45 * estado.inflado * cuerpo;
    } else {
      ancho *= 1 + 0.16 * estado.inflado * cuerpo;
      alto *= 1 + 0.22 * estado.inflado * cuerpo;
    }
    return [ancho, alto];
  }

  // Cuánto se separa el eje del cuerpo de la superficie, por la normal.
  function separacion(i) {
    const k = i / (N - 1);
    const alz = alzadoAdelante + (alzadoAtras - alzadoAdelante) * Math.min(1, Math.max(0, (k - e.hombro) / (e.cadera - e.hombro)));
    const pata = e.muslo + e.pierna;
    const [, alto] = seccion(k);
    const cola = k > e.cadera + 0.06 ? Math.max(0, 1 - (k - e.cadera - 0.06) * 6) : 1;
    // La panza es más plana que el lomo (0.55 del alto): con 0.6, apenas toca.
    // Alzado del todo, las patas casi rectas: así se paran al desplegar.
    return alto * 0.6 + pata * 0.75 * alz * cola;
  }

  function apoyar(p, n) {
    const s = superficie(p.x, p.z);
    p.y = s.y;
    if (n) n.copy(s.normal);
  }

  // Cada tramo de la columna mide siempre `tramo` (Kendry: "el lagarto incluso sube como que se
  // extiende"): al apoyar un punto cambia su altura, y con eso el largo del tramo; aquí se
  // corrige en planta para que vuelva a medir lo mismo. Y el tramo no sube ni baja más de ~45°:
  // al borde de una piedra la altura de abajo salta al suelo y la cola colgaba vertical; así,
  // pasado el borde, la cola sigue tiesa en el aire.
  const PENDIENTE = 0.7;
  function ajustarTramo(p, a, n, na) {
    let dy = p.y - a.y;
    const lim = tramo * PENDIENTE;
    if (Math.abs(dy) > lim) { dy = Math.sign(dy) * lim; if (n && na) n.copy(na); }
    let hx = p.x - a.x, hz = p.z - a.z;
    const h = Math.hypot(hx, hz);
    if (h < 1e-6) { hx = Math.sin(rumbo); hz = Math.cos(rumbo); } else { hx /= h; hz /= h; }
    const enPlanta = Math.sqrt(tramo * tramo - dy * dy);
    p.set(a.x + hx * enPlanta, a.y + dy, a.z + hz * enPlanta);
  }

  function colocar(x, z, haciaRumbo) {
    rumbo = haciaRumbo;
    const atras = new THREE.Vector3(Math.sin(rumbo), 0, Math.cos(rumbo));
    for (let i = 0; i < N; i++) {
      columna[i].set(x, 0, z).addScaledVector(atras, i * tramo);
      apoyar(columna[i], normales[i]);
      if (i > 0) ajustarTramo(columna[i], columna[i - 1], normales[i], normales[i - 1]);
    }
    camino = [];
    calcularCentro(0);
    for (const p of patas) p.plantado.copy(dondeDescansa(p));
  }

  // Dónde quiere estar el pie: al costado del hombro o la cadera, abierto como en los lagartos.
  function dondeDescansa(p, adelanto = 0) {
    const i = Math.round((p.adelante ? e.hombro : e.cadera) * (N - 1));
    const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
    const frente = new THREE.Vector3(a.x - b.x, 0, a.z - b.z).normalize();
    const lado = new THREE.Vector3(-frente.z, 0, frente.x).multiplyScalar(p.lado);
    const [ancho] = seccion(i / (N - 1));
    const alz = p.adelante ? alzadoAdelante : alzadoAtras;
    const abierto = (ancho * 0.75 + e.muslo * 0.95 + e.pierna * 0.2) * (1 - 0.35 * Math.min(1, alz));
    const r = columna[i].clone().addScaledVector(lado, abierto).addScaledVector(frente, (p.adelante ? 0.25 : -0.15) * e.muslo + adelanto);
    r.y = altura(r.x, r.z);
    return r;
  }

  function ir(puntos) {
    camino = puntos.map((p) => new THREE.Vector2(p.x, p.z));
  }

  // El eje del cuerpo: la columna levantada por la normal, con la ondulación al caminar.
  function calcularCentro(onda) {
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
      const fx = a.x - b.x, fz = a.z - b.z;
      const l = Math.hypot(fx, fz) || 1;
      const cuanto = onda * e.ondula * Math.min(1, k * 3) * (1 + k);
      const lado = Math.sin(fase * Math.PI - k * 5) * cuanto;
      centro[i].copy(columna[i]).addScaledVector(normales[i], separacion(i));
      centro[i].x += (-fz / l) * lado;
      centro[i].z += (fx / l) * lado;
      // Nunca por debajo de lo que hay justo debajo (en una arista, la superficie sube).
      const piso = altura(centro[i].x, centro[i].z) + separacion(i) * 0.5;
      if (centro[i].y < piso) centro[i].y = piso;
    }
  }

  const tmp = new THREE.Vector3();
  function actualizar(dt) {
    t += dt;
    const caliente = estado.calor;
    // --- La postura, con suavidad. Asoleándose, la panza contra la piedra; solo pasado el calor
    // de gusto se alza sobre las patas, para separarse de la piedra caliente.
    const acalorado = THREE.MathUtils.smoothstep(caliente, 0.7, 1);
    let objAdelante = 0.1 + 0.9 * acalorado, objAtras = 0.05 + 0.75 * acalorado;
    let objCabeceo = 0.25 + 0.3 * caliente;
    let inflar = 0;
    const despliega = estado.hace === 'despliega' && camino.length === 0;
    if (despliega) {
      if (especie === 'espinoso') {
        // Tandas de lagartijas: tres o cuatro subidas rápidas, pausa.
        const ciclo = t % 2.6;
        const sube = ciclo < 1.5 ? Math.max(0, Math.sin((ciclo / 1.5) * Math.PI * 4)) : 0;
        objAdelante = 0.45 + 0.55 * sube; objAtras = 0.25 + 0.45 * sube;
        objCabeceo = 0.7;
        inflar = 1;
      } else {
        inflar = 1;
        objAdelante = 0.75; objAtras = 0.4;
        objCabeceo = 0.5 + 0.6 * Math.max(0, Math.sin(t * Math.PI * 1.4));
      }
    }
    if (estado.hace === 'se_resguarda') { objAdelante = 0.05; objAtras = 0.05; objCabeceo = 0; }
    if (camino.length) { objAdelante = 0.45; objAtras = 0.4; objCabeceo = 0.3; }
    const rapido = despliega && especie === 'espinoso' ? 18 : 5;
    alzadoAdelante += (objAdelante - alzadoAdelante) * Math.min(1, dt * rapido);
    alzadoAtras += (objAtras - alzadoAtras) * Math.min(1, dt * rapido);
    cabeceo += (objCabeceo - cabeceo) * Math.min(1, dt * 8);
    estado.inflado += (inflar - estado.inflado) * Math.min(1, dt * 2);
    if (conAzul !== despliega && e.azul) {
      conAzul = despliega;
      piel.attributes.color.array.set(conAzul ? coloresAzul : colores);
      piel.attributes.color.needsUpdate = true;
      geoCabeza.attributes.color.array.set(conAzul ? colCabezaAzul : colCabeza);
      geoCabeza.attributes.color.needsUpdate = true;
    }
    // El espinoso: oscuro con frío, claro con calor.
    if (especie === 'espinoso') {
      materialPiel.color.setScalar(0.6 + 0.45 * caliente);
      cabeza.material.color.setScalar(0.6 + 0.45 * caliente);
    }

    // --- La nuca avanza por el camino, a tirones, como los lagartos: corre y se para.
    if (camino.length) {
      const meta = camino[0];
      const nuca = columna[0];
      const fx = meta.x - nuca.x, fz = meta.y - nuca.z;
      const falta = Math.hypot(fx, fz);
      if (pausa > 0) { pausa -= dt; rapidez = Math.max(0, rapidez - dt * 6); }
      else {
        carrera += dt;
        rapidez = Math.min(e.velocidad, rapidez + dt * 8);
        if (carrera > 0.6 + Math.random() * 0.8) { carrera = 0; pausa = 0.25 + Math.random() * 0.5; }
      }
      const queria = Math.atan2(-fx, -fz);
      const giro = ((queria - rumbo + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      rumbo += Math.max(-dt * 5, Math.min(dt * 5, giro));
      // En una cuesta avanza menos en planta: lo que cuenta es el largo sobre la piedra.
      const cuesta = Math.max(0.35, normales[0].y);
      const avance = Math.min(falta, rapidez * dt * Math.max(0.2, Math.cos(giro)) * cuesta);
      nuca.x -= Math.sin(rumbo) * avance;
      nuca.z -= Math.cos(rumbo) * avance;
      fase += avance / cuesta / e.paso;
      if (falta < 0.01) camino.shift();
    } else {
      rapidez = 0;
    }
    apoyar(columna[0], tmp);
    normales[0].lerp(tmp, Math.min(1, dt * 12)).normalize();

    // --- La columna: cada punto sigue al anterior a distancia fija, en 3D, y se vuelve a apoyar.
    for (let i = 1; i < N; i++) {
      const a = columna[i - 1], p = columna[i];
      for (let vuelta = 0; vuelta < 2; vuelta++) {
        tmp.subVectors(p, a);
        const l = tmp.length() || 1e-6;
        p.copy(a).addScaledVector(tmp, tramo / l);
        apoyar(p, null);
      }
      apoyar(p, tmp);
      ajustarTramo(p, a, tmp, normales[i - 1]);
      normales[i].lerp(tmp, Math.min(1, dt * 12)).normalize();
    }
    // La curva se reparte entre varias vértebras: cada normal se promedia con las vecinas.
    for (let vuelta = 0; vuelta < 2; vuelta++) {
      for (let i = 1; i < N - 1; i++) suaves[i].copy(normales[i - 1]).add(normales[i]).add(normales[i]).add(normales[i + 1]).normalize();
      for (let i = 1; i < N - 1; i++) normales[i].copy(suaves[i]);
    }
    calcularCentro(Math.min(1, rapidez / (e.velocidad * 0.5)));

    // --- La cabeza: delante de la nuca, en la dirección del cuello, levantada por el cabeceo.
    {
      const frente = new THREE.Vector3().subVectors(centro[0], centro[2]).normalize();
      const lado = new THREE.Vector3().crossVectors(frente, normales[0]).normalize();
      frente.applyAxisAngle(lado, cabeceo * 0.45).normalize();
      const arriba = new THREE.Vector3().crossVectors(lado, frente).normalize();
      cabeza.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lado.clone().negate(), arriba, frente));
      cabeza.position.copy(centro[0]).addScaledVector(frente, e.cabeza.largo * 0.3);
      const garganta = especie === 'chuckwalla' ? 1 + 0.12 * estado.inflado : 1;
      cabeza.scale.set(garganta, garganta, 1);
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
        p.plantado.y = Math.max(p.plantado.y, altura(p.plantado.x, p.plantado.z)) + Math.sin(Math.PI * s) * e.muslo * 0.8;
        if (s >= 1) { p.plantado.copy(p.paso.hasta); p.paso = null; }
      }
      // El hombro o la cadera, en el costado del cuerpo (con el ancho de ahora).
      const i = Math.round((p.adelante ? e.hombro : e.cadera) * (N - 1));
      const a = centro[Math.max(0, i - 1)], b = centro[Math.min(N - 1, i + 1)];
      const frente = new THREE.Vector3().subVectors(a, b).normalize();
      const n = normales[i];
      // Hacia afuera, del mismo lado que el pie (dondeDescansa): ojo con el signo.
      const lado = new THREE.Vector3().crossVectors(frente, n).normalize().multiplyScalar(p.lado);
      const [ancho, alto] = seccion(i / (N - 1));
      const cadera = centro[i].clone().addScaledVector(lado, ancho * 0.7).addScaledVector(n, -alto * 0.25);
      // Cinemática inversa de dos huesos: la rodilla hacia afuera y un poco arriba.
      const pie = p.plantado;
      const d = Math.min(cadera.distanceTo(pie), (e.muslo + e.pierna) * 0.999);
      const dir = new THREE.Vector3().subVectors(pie, cadera).normalize();
      const along = (e.muslo * e.muslo - e.pierna * e.pierna + d * d) / (2 * d);
      const altoR = Math.sqrt(Math.max(0, e.muslo * e.muslo - along * along));
      // El codo apunta atrás y la rodilla adelante, los dos afuera y arriba.
      const polo = lado.clone().multiplyScalar(0.5).addScaledVector(n, 0.6).addScaledVector(frente, p.adelante ? -0.8 : 0.7);
      polo.addScaledVector(dir, -polo.dot(dir)).normalize();
      const rodilla = cadera.clone().addScaledVector(dir, along).addScaledVector(polo, altoR);
      const finPie = cadera.clone().addScaledVector(dir, d);
      hueso(p.muslo, cadera, rodilla, e.grosorPata * (p.adelante && especie === 'chuckwalla' ? 1.3 : 1.15));
      hueso(p.pierna, rodilla, finPie, e.grosorPata * 0.85);
      // El pie, plano sobre la superficie, con los dedos hacia adelante y afuera.
      p.pie.position.copy(finPie);
      const np = superficie(finPie.x, finPie.z).normal.clone();
      const fPie = p.adelante ? frente.clone().addScaledVector(lado, 0.7) : frente.clone().multiplyScalar(0.35).addScaledVector(lado, 1);
      fPie.addScaledVector(np, -fPie.dot(np)).normalize();
      const lPie = new THREE.Vector3().crossVectors(np, fPie);
      p.pie.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lPie, np, fPie));
    }

    // --- La piel alrededor del eje.
    const pos = piel.attributes.position.array;
    const frente = new THREE.Vector3(), lado = new THREE.Vector3(), arriba = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const a = centro[Math.max(0, i - 1)], b = centro[Math.min(N - 1, i + 1)];
      frente.subVectors(a, b).normalize();
      lado.crossVectors(frente, normales[i]).normalize();
      arriba.crossVectors(lado, frente).normalize();
      const [ancho, alto] = seccion(i / (N - 1));
      for (let j = 0; j < V; j++) {
        const ang = (j / ANILLO) * Math.PI * 2;
        const c = Math.cos(ang), s = Math.sin(ang);
        const v = s < 0 ? s * 0.55 : s; // la panza, más plana que el lomo
        const o = (i * V + j) * 3;
        pos[o] = centro[i].x + lado.x * c * ancho + arriba.x * v * alto;
        pos[o + 1] = centro[i].y + lado.y * c * ancho + arriba.y * v * alto;
        pos[o + 2] = centro[i].z + lado.z * c * ancho + arriba.z * v * alto;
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

  // Para que los rayos del sol de la escena no los cuenten como piedras.
  grupo.traverse((o) => { o.userData.lagarto = true; });

  return {
    objeto: grupo, estado, colocar, ir, actualizar,
    get andando() { return camino.length > 0; },
    get cabeza() { return columna[0]; },
    get columna() { return columna; }, // para medir (herramientas)
    get rumbo() { return rumbo; },
    especie: e,
  };
}
