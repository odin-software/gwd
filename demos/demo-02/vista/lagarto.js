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

// --- Lo que hace quieto en su sitio (Kendry: "el chiquito como que no tiene tanto movimiento").
// Todo en segundos de pantalla, no de la simulación: la vista corre el día en 4 o 24 minutos y un
// lagarto mira o hace lagartijas al mismo paso en los dos. Rangos [mín, máx]; cada vez se escoge
// dentro con el azar de su semilla.
//   mirada:    cada cuánto gira la cabeza, y hasta cuánto (rad). Giros secos y luego quieta, como
//              miran los lagartos (sin verificar: de observación, no de una medida).
//   flexiones: las lagartijas del espinoso sin nadie delante, "assertion displays": tandas de
//              subidas con las patas de adelante. Una tanda en Sceloporus undulatus son ~8
//              cabeceos (4 a 18), con las subidas grandes al principio (Jenssen 1978, Anim. Behav.
//              26: 1033, https://www.faculty.biol.vt.edu/jenssen/pdfMS/1978_anim_beh_swva.pdf);
//              aquí 3 a 5 subidas que se ven. Que las haga sin un rival a la vista también es de
//              Sceloporus (Martins 1993, Anim. Behav. 45: 25; sin verificar el texto). Cada cuánto:
//              sin verificar, a ojo.
//   cabeceo:   el chuckwalla también cabecea, más lento y más de tarde en tarde (Berry 1974,
//              "The ecology and social behavior of the chuckwalla"; sin verificar el ritmo).
//   reacomodo: un pasito o un giro del cuerpo, de pocos centímetros, y vuelve a su sitio.
//   cola:      un latigazo de la punta (espinoso) o un vaivén lento (chuckwalla); sin verificar.
// Al asolearse con frío se aplana y se ancha para recibir más sol (Pianka, Lizard Natural
// History, https://www.bio.utexas.edu/faculty/pianka/Lizard_Natural_History.html; Greenberg 1977
// en S. cyanogenys, citado en https://media.rufford.org/media/project_reports/18728-B%20The%20Importance%20of%20Body%20Posture%20and%20Orientation%20in%20the%20Thermoregulation%20of%20the%20Sungazer.pdf).
// Con calor de más se alza sobre las patas (ya estaba; sin verificar en Sceloporus).
const VIDA = {
  chuckwalla: {
    mirada: { cada: [3, 8], giro: 0.42, alza: 0.12 },
    flexiones: null,
    cabeceo: { cada: [22, 40], veces: [2, 3], periodo: 0.9 },
    reacomodo: { cada: [28, 50], lado: 0.02, dura: 1.3 },
    cola: { cada: [10, 20], latigazo: 0.6, dura: 2.4, vaiven: 0.006 },
  },
  espinoso: {
    mirada: { cada: [1.2, 3.5], giro: 0.6, alza: 0.18 },
    flexiones: { cada: [6, 12], veces: [3, 5], periodo: 0.36 },
    cabeceo: null,
    reacomodo: { cada: [12, 24], lado: 0.015, dura: 0.45 },
    cola: { cada: [4, 9], latigazo: 1, dura: 0.5, vaiven: 0.003 },
  },
};

// Un azar con semilla (mulberry32): mismo lagarto, misma vida.
function azarCon(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
let cuantos = 0; // cada lagarto que se crea, otra semilla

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
    vida: VIDA.chuckwalla,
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
    vida: VIDA.espinoso,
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
// `zonas`: círculos { x, z, radio, sin } donde las piedras de `sin` no cuentan para el cuerpo.
// En la grieta: si la cola cae sobre un bloque, se mete en él (no se ve) en vez de pararse por la
// pared como un palo (Kendry, 2026-12-11). Los caminos no usan zonas: los bloques los rodean.
export function crearSuperficie(alto, rocas, huecos = [], zonas = []) {
  for (const z of zonas) z.rocas = rocas.filter((r) => !z.sin.includes(r));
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
    let contra = rocas;
    for (const zo of zonas) if (Math.hypot(x - zo.x, z - zo.z) < zo.radio) contra = zo.rocas;
    const g = rayo.intersectObjects(contra, false)[0];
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

// semilla: opcional; sin ella, una por especie y orden de creación (determinista igual).
export function crearLagarto(especie, superficie, semilla) {
  const e = ESPECIES[especie];
  const azar = azarCon(semilla ?? (especie.length * 7919 + ++cuantos * 104729));
  const entre = ([a, b]) => a + (b - a) * azar();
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
  let t = azar() * 10;
  // sol: opcional, la dirección hacia el sol (Vector3). Con ella, al asolearse con frío se ladea
  // y le da el costado (sin ella, solo se aplana). conducta: qué hace ahora quieto (para mirar).
  const estado = { calor: 0.5, hace: 'se_asolea', inflado: 0, aplanado: 0, sol: null, conducta: '' };
  let alzadoAdelante = 0.1, alzadoAtras = 0.05, cabeceo = 0, conAzul = false;

  // --- La vida quieto (ver VIDA). Cada conducta tiene su próxima vez, en segundos de pantalla.
  const vida = e.vida;
  const casa = { x: 0, z: 0, lx: 1, lz: 0 }; // dónde está su sitio (la nuca) y su costado
  let mirada = 0, miradaObj = 0, alzaObj = 0, alzaCabeza = 0;
  let proxMirada = 0, proxFlex = 0, proxCabeceo = 0, proxReacomodo = 0, proxCola = 0;
  let tanda = null;    // { t0, veces, periodo }: las lagartijas o el cabeceo en curso
  let reacomodo = null; // { t0, dura, desde: {x,z}, hasta: {x,z} }
  let latigazo = null;  // { t0, lado }
  let ladeo = 0;        // cuánto se ladea hacia el sol (rad)
  function programar() {
    proxMirada = t + entre(vida.mirada.cada) * 0.5;
    proxFlex = vida.flexiones ? t + entre(vida.flexiones.cada) * 0.5 : Infinity;
    proxCabeceo = vida.cabeceo ? t + entre(vida.cabeceo.cada) * 0.5 : Infinity;
    proxReacomodo = t + entre(vida.reacomodo.cada);
    proxCola = t + entre(vida.cola.cada) * 0.5;
  }
  function tomarCasa() {
    casa.x = columna[0].x; casa.z = columna[0].z;
    const fx = columna[0].x - columna[3].x, fz = columna[0].z - columna[3].z, l = Math.hypot(fx, fz) || 1;
    casa.lx = -fz / l; casa.lz = fx / l;
    reacomodo = null;
    programar();
  }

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
    // Aplanado al sol: más ancho y más bajo (abre las costillas).
    ancho *= 1 + 0.2 * estado.aplanado * cuerpo;
    alto *= 1 - 0.22 * estado.aplanado * cuerpo;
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
  const CUELLO = THREE.MathUtils.degToRad(50);
  const DOBLEZ = THREE.MathUtils.degToRad(Math.min(30, 220 / (N - 1))); // la columna entera dobla hasta ~220°: una C, no un pliegue
  const PENDIENTE = 0.92; // hasta ~67° entre tramos: con 44° el cuerpo se metía en la piedra al bajar caras empinadas
  // El rastro de la nuca: por dónde pasó la cabeza (cada medio tramo, lo que mide el cuerpo y
  // algo más). Un punto del cuerpo solo sube una pared si la cabeza pasó por ahí: si no (la cola
  // que cae sobre la arista de una piedra al girar), se queda abajo y se mete en la piedra, donde
  // no se ve, en vez de pararse como un palo (Kendry, 2026-12-11: "en esa esquina está lo de que
  // está vertical").
  let rastro = [];
  function anotarRastro() {
    const c = columna[0], u = rastro[rastro.length - 1];
    if (u && Math.hypot(c.x - u.x, c.z - u.z) < tramo * 0.5) return;
    rastro.push(c.clone());
    if (rastro.length > 2 * N + 8) rastro.shift();
  }
  function pisado(p) {
    for (const r of rastro) if (Math.abs(r.x - p.x) < 0.05 && Math.abs(r.z - p.z) < 0.05 && Math.abs(r.y - p.y) < 0.08) return true;
    return false;
  }
  function ajustarTramo(p, a, n, na, conRastro = false) {
    let dy = p.y - a.y;
    const lim = tramo * PENDIENTE;
    if (conRastro && dy > lim * 0.5 && !pisado(p)) { dy = Math.min(dy, tramo * 0.15); if (n && na) n.copy(na); }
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
    rastro = columna.map((c) => c.clone()).reverse();
    calcularCentro(0);
    for (const p of patas) {
      p.paso = null;
      p.plantado.copy(dondeDescansa(p));
    }
    tomarCasa();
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
    reacomodo = null; tanda = null;
  }

  // La cola, quieta: se dobla de lado como una cadena (cada tramo gira un poco más que el
  // anterior), así no se estira. Devuelve cuánto se dobla el tramo i (rad).
  const iCola = Math.round((e.cadera + 0.06) * (N - 1));
  function dobleDeCola(i) {
    const kc = (i - iCola) / (N - 1 - iCola); // 0 la base, 1 la punta
    if (kc <= 0) return 0;
    const c = vida.cola;
    let a = c.vaiven * 6 * Math.sin(t * 0.7 + kc * 2.5);
    if (latigazo) {
      const s = (t - latigazo.t0) / c.dura;
      if (s >= 1) latigazo = null;
      else a += latigazo.lado * c.latigazo * 0.05 * Math.sin(Math.PI * s) * Math.sin(Math.PI * (2 * s - kc));
    }
    return a * (0.3 + kc);
  }

  // El eje del cuerpo: la columna levantada por la normal, con la ondulación al caminar.
  function calcularCentro(onda) {
    let angCola = 0, ladoCola = 0, atrasCola = 0;
    const quietud = 1 - Math.min(1, onda);
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      const a = columna[Math.max(0, i - 1)], b = columna[Math.min(N - 1, i + 1)];
      const fx = a.x - b.x, fz = a.z - b.z;
      const l = Math.hypot(fx, fz) || 1;
      const cuanto = onda * e.ondula * Math.min(1, k * 3) * (1 + k);
      const lado = Math.sin(fase * Math.PI - k * 5) * cuanto;
      centro[i].copy(columna[i]).addScaledVector(normales[i], separacion(i));
      // El cuello acompaña la mirada (la cabeza gira hacia -lado con mirada positiva).
      const cuello = i < 3 ? -Math.sin(mirada) * tramo * 0.9 * (1 - i / 3) : 0;
      centro[i].x += (-fz / l) * (lado + cuello);
      centro[i].z += (fx / l) * (lado + cuello);
      if (i > iCola && quietud > 0) {
        angCola += dobleDeCola(i) * quietud;
        ladoCola += tramo * Math.sin(angCola);
        atrasCola += tramo * (1 - Math.cos(angCola));
        centro[i].x += (-fz / l) * ladoCola + (fx / l) * atrasCola;
        centro[i].z += (fx / l) * ladoCola + (fz / l) * atrasCola;
      }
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

    // --- La vida quieto (VIDA): mirar, lagartijas o cabeceo, reacomodarse, la cola.
    const quieto = camino.length === 0;
    const resguardado = estado.hace === 'se_resguarda';
    const libre = quieto && !despliega && estado.hace !== 'come';
    const despierto = THREE.MathUtils.smoothstep(caliente, 0.1, 0.4); // con frío, lento y poco
    if (!quieto) { miradaObj = 0; alzaObj = 0; }
    else if (t >= proxMirada) {
      const m = vida.mirada;
      const amplio = resguardado ? 0.45 : 1;
      miradaObj = azar() < 0.3 ? 0 : (azar() * 2 - 1) * m.giro * amplio;
      alzaObj = (azar() * 2 - 1) * m.alza;
      proxMirada = t + entre(m.cada) / Math.max(0.35, despierto);
    }
    if (libre && !resguardado && caliente > 0.3 && !tanda && !reacomodo) {
      const d = t >= proxFlex ? vida.flexiones : t >= proxCabeceo ? vida.cabeceo : null;
      if (d) {
        tanda = { t0: t, veces: Math.round(entre(d.veces)), periodo: d.periodo };
        if (d === vida.flexiones) proxFlex = t + entre(d.cada); else proxCabeceo = t + entre(d.cada);
      }
    }
    if (tanda && !libre) tanda = null;
    let enTanda = false;
    if (tanda) {
      const s = (t - tanda.t0) / tanda.periodo;
      if (s >= tanda.veces) tanda = null;
      else {
        enTanda = true;
        // Cada subida, un medio seno; las primeras más altas (Jenssen 1978).
        const sube = Math.sin(Math.PI * (s % 1)) * (1 - 0.12 * Math.floor(s));
        miradaObj *= 0.3;
        if (vida.flexiones) {
          objAdelante = Math.max(objAdelante, 0.3 + 0.7 * sube);
          objAtras = Math.max(objAtras, 0.1 + 0.12 * sube); // suben los hombros; la cadera, poco
          objCabeceo = 0.6;
          inflar = 0.45; // de lado se aprieta un poco y se hace alto, y enseña el azul
        } else {
          objCabeceo = 0.35 + 0.75 * sube;
          objAdelante = Math.max(objAdelante, 0.25 + 0.2 * sube);
        }
      }
    }
    // El reacomodo: la nuca va unos centímetros al costado (o de vuelta a su sitio) y el cuerpo la
    // sigue; las patas dan el paso solas. Nunca más lejos que `lado` de su sitio.
    if (libre && !resguardado && caliente > 0.2 && !tanda && !reacomodo && t >= proxReacomodo) {
      const r = vida.reacomodo;
      const nx = columna[0].x, nz = columna[0].z;
      const fuera = Math.hypot(nx - casa.x, nz - casa.z);
      let hx = casa.x, hz = casa.z;
      if (fuera < r.lado * 0.3) {
        const lado = (azar() < 0.5 ? -1 : 1) * r.lado * (0.6 + 0.4 * azar());
        const adelante = r.lado * (azar() * 0.5 - 0.15);
        hx += casa.lx * lado + casa.lz * adelante;
        hz += casa.lz * lado - casa.lx * adelante;
      }
      reacomodo = { t0: t, dura: r.dura, desde: { x: nx, z: nz }, hasta: { x: hx, z: hz } };
      proxReacomodo = t + entre(r.cada);
    }
    if (reacomodo && !libre) reacomodo = null;
    if (libre && !resguardado && t >= proxCola && !latigazo) {
      latigazo = { t0: t, lado: azar() < 0.5 ? -1 : 1 };
      proxCola = t + entre(vida.cola.cada) / Math.max(0.35, despierto);
    }
    // Aplanado al sol con frío; ladeado hacia el sol si se sabe dónde está.
    const aplanar = quieto && estado.hace === 'se_asolea' && !enTanda ? 1 - THREE.MathUtils.smoothstep(caliente, 0.35, 0.6) : 0;
    estado.aplanado += (aplanar - estado.aplanado) * Math.min(1, dt * 1.5);
    estado.conducta = !quieto ? 'anda' : tanda ? (vida.flexiones ? 'lagartijas' : 'cabeceo') : reacomodo ? 'se reacomoda' : latigazo ? 'cola' : 'mira';
    mirada += (miradaObj - mirada) * Math.min(1, dt * (especie === 'espinoso' ? 16 : 7)); // giros secos
    alzaCabeza += (alzaObj - alzaCabeza) * Math.min(1, dt * 8);

    const rapido = (despliega || enTanda) && especie === 'espinoso' ? 18 : 5;
    alzadoAdelante += (objAdelante - alzadoAdelante) * Math.min(1, dt * rapido);
    alzadoAtras += (objAtras - alzadoAtras) * Math.min(1, dt * rapido);
    cabeceo += (objCabeceo - cabeceo) * Math.min(1, dt * 8);
    estado.inflado += (inflar - estado.inflado) * Math.min(1, dt * 2);
    // Las lagartijas del espinoso enseñan el azul del vientre y la garganta (Kendry: "el chiquito
    // ... no se ve tanto"; en Sceloporus los parches se ven de lado al alzarse).
    const quiereAzul = despliega || (enTanda && vida.flexiones);
    if (conAzul !== quiereAzul && e.azul) {
      conAzul = quiereAzul;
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
        if (carrera > 0.6 + azar() * 0.8) { carrera = 0; pausa = 0.25 + azar() * 0.5; }
      }
      const queria = Math.atan2(-fx, -fz);
      const giro = ((queria - rumbo + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      rumbo += Math.max(-dt * 5, Math.min(dt * 5, giro));
      // La cabeza no se aparta más de 50° del cuerpo: una vuelta cerrada se hace avanzando en
      // curva, no girando el cuello en el sitio (Kendry vio el cuerpo doblado sobre sí mismo).
      const cuerpoR = Math.atan2(-(columna[0].x - columna[2].x), -(columna[0].z - columna[2].z));
      const desvio = ((rumbo - cuerpoR + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      if (Math.abs(desvio) > CUELLO) rumbo = cuerpoR + Math.sign(desvio) * CUELLO;
      // En una cuesta avanza menos en planta: lo que cuenta es el largo sobre la piedra.
      const cuesta = Math.max(0.35, normales[0].y);
      // Si el punto le queda de lado o detrás, avanza más lento mientras dobla.
      const avance = Math.min(falta, rapidez * dt * Math.max(0.3, Math.cos(giro)) * cuesta);
      nuca.x -= Math.sin(rumbo) * avance;
      nuca.z -= Math.cos(rumbo) * avance;
      fase += avance / cuesta / e.paso;
      // Llegó: a 1 cm, o a 4 cm si el punto le quedó detrás (no se voltea por 2 cm).
      if (falta < 0.01 || (falta < 0.04 && Math.cos(giro) < 0.3)) { camino.shift(); if (!camino.length) tomarCasa(); }
    } else {
      rapidez = 0;
      if (reacomodo) {
        const s = Math.min(1, (t - reacomodo.t0) / reacomodo.dura);
        const k = s * s * (3 - 2 * s);
        columna[0].x = reacomodo.desde.x + (reacomodo.hasta.x - reacomodo.desde.x) * k;
        columna[0].z = reacomodo.desde.z + (reacomodo.hasta.z - reacomodo.desde.z) * k;
        if (s >= 1) reacomodo = null;
      }
    }
    apoyar(columna[0], tmp);
    normales[0].lerp(tmp, Math.min(1, dt * 12)).normalize();
    anotarRastro();

    // --- La columna: cada punto sigue al anterior a distancia fija, en 3D, y se vuelve a apoyar.
    for (let i = 1; i < N; i++) {
      const a = columna[i - 1], p = columna[i];
      // Doblez máximo entre una vértebra y la siguiente (en planta): al girar casi en el sitio,
      // sin esto el cuerpo se plegaba sobre sí mismo (Kendry, 2026-12-11).
      if (i >= 2) {
        const b = columna[i - 2];
        const antes = Math.atan2(a.x - b.x, a.z - b.z);
        const ahora = Math.atan2(p.x - a.x, p.z - a.z);
        const d = ((ahora - antes + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(d) > DOBLEZ) {
          const r = antes + Math.sign(d) * DOBLEZ, h = Math.hypot(p.x - a.x, p.z - a.z) || tramo;
          p.x = a.x + Math.sin(r) * h;
          p.z = a.z + Math.cos(r) * h;
        }
      }
      for (let vuelta = 0; vuelta < 2; vuelta++) {
        tmp.subVectors(p, a);
        const l = tmp.length() || 1e-6;
        p.copy(a).addScaledVector(tmp, tramo / l);
        apoyar(p, null);
      }
      apoyar(p, tmp);
      ajustarTramo(p, a, tmp, normales[i - 1], true);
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
      frente.applyAxisAngle(normales[0], mirada).normalize(); // mira a un lado
      const lado = new THREE.Vector3().crossVectors(frente, normales[0]).normalize();
      frente.applyAxisAngle(lado, (cabeceo + alzaCabeza) * 0.45).normalize();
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
    {
      // El ladeo: el lomo se inclina hacia el sol, más cuanto más de lado le da.
      const m = Math.round((e.hombro + e.cadera) / 2 * (N - 1));
      frente.subVectors(centro[m - 1], centro[m + 1]).normalize();
      lado.crossVectors(frente, normales[m]).normalize();
      const quiere = estado.sol ? estado.aplanado * 0.3 * THREE.MathUtils.clamp(lado.dot(estado.sol) * 1.5, -1, 1) : 0;
      ladeo += (quiere - ladeo) * Math.min(1, dt * 1.5);
    }
    const ca = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const a = centro[Math.max(0, i - 1)], b = centro[Math.min(N - 1, i + 1)];
      frente.subVectors(a, b).normalize();
      lado.crossVectors(frente, normales[i]).normalize();
      arriba.crossVectors(lado, frente).normalize();
      const [ancho, alto] = seccion(i / (N - 1));
      const k = i / (N - 1);
      const g = ladeo * THREE.MathUtils.smoothstep(k, e.hombro - 0.08, e.hombro + 0.02) * (1 - THREE.MathUtils.smoothstep(k, e.cadera, e.cadera + 0.15));
      if (g !== 0) {
        // Gira el anillo alrededor del eje y lo sube lo que baja el borde, para no hundirlo.
        const cg = Math.cos(g), sg = Math.sin(g);
        ca.copy(lado);
        lado.multiplyScalar(cg).addScaledVector(arriba, -sg);
        arriba.multiplyScalar(cg).addScaledVector(ca, sg);
      }
      const sube = Math.abs(Math.sin(g)) * ancho * 0.8;
      for (let j = 0; j < V; j++) {
        const ang = (j / ANILLO) * Math.PI * 2;
        const c = Math.cos(ang), s = Math.sin(ang);
        const v = s < 0 ? s * 0.55 : s; // la panza, más plana que el lomo
        const o = (i * V + j) * 3;
        pos[o] = centro[i].x + lado.x * c * ancho + arriba.x * v * alto;
        pos[o + 1] = centro[i].y + sube + lado.y * c * ancho + arriba.y * v * alto;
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
    get casa() { return casa; }, // su sitio, para medir que no se va (herramientas)
    especie: e,
  };
}
