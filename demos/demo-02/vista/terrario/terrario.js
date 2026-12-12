// El terrario (D-0042, m-0028): la prueba de los lagartos dentro de una caja de Kendry (25.5 cm de
// ancho, 30 de fondo, 28.5 de alto), vista por tres caras con cámaras sin perspectiva: el frente,
// un lado y arriba. Las tres van en un solo cuadro, dobladas como la caja abierta:
//
//   lado derecho:  [ arriba  ][ ··· ]      lado izquierdo:  [ ··· ][ arriba  ]
//                  [ frente  ][lado ]                       [lado ][ frente  ]
//
// Cada cara toca a su vecina por la misma arista que en la caja, así Ghost Arcade las calza
// moviendo esquinas. Lo que no es caja queda negro: en un proyector, negro es no echar luz.
//
// Es una capa de Three.js de Ghost Arcade (https://ghostarcade.live/docs/contribute/threejs):
// un solo archivo, sin red, Three.js lo pone el programa, sin addons ni setPixelRatio, y los
// controles en window.shaderParams. `hacer.mjs` lo arma en `terrario.html`.

import * as THREE from 'three';
import { crearLagarto, crearSuperficie } from '../lagarto.js';

// `hacer.mjs` arma dos archivos: el terrario entero, y el que sigue al chuckwalla (cambia 'no' por
// 'chuckwalla' y 1 por 2.2 en estas dos listas).
window.shaderParams = { lado: 'derecho', guias: false, modo: 'solo', sigue: 'no', acerca: 1, hondo: true, ojo: 45 };
window.shaderParamDefs = [
  { name: 'lado', type: 'select', options: ['derecho', 'izquierdo'], default: 'derecho', label: 'Lado que ve el proyector' },
  { name: 'guias', type: 'boolean', default: false, label: 'Bordes de las caras (para calzar)' },
  { name: 'modo', type: 'select', options: ['solo', 'camina', 'se_asolea', 'despliega', 'frio', 'se_resguarda'], default: 'solo', label: 'Qué hacen' },
  { name: 'sigue', type: 'select', options: ['no', 'chuckwalla', 'espinoso'], default: 'no', label: 'A quién sigue' },
  { name: 'acerca', type: 'number', min: 1, max: 4, default: 1, label: 'Cuánto acerca al seguir' },
  { name: 'hondo', type: 'boolean', default: true, label: 'Arriba con profundidad' },
  { name: 'ojo', type: 'number', min: 15, max: 150, default: 45, label: 'Altura del ojo sobre la tapa (cm)' },
];
const P = () => window.shaderParams || {};

// --- La caja, en las mismas unidades que los lagartos (el chuckwalla mide 0.4).
// La caja de Kendry (2026-12-12), en cm: frente 25.5 × 28.5, lado 30 × 28.5, arriba 25.5 × 30.
// Una unidad son 20 cm: el chuckwalla (0.4) ocupa un tercio del frente.
const CM = 1 / 20;
const ANCHO = 25.5 * CM, FONDO = 30 * CM, ALTO = 28.5 * CM;
const AX = ANCHO / 2, AZ = FONDO / 2;
const ARENA = 0.1; // el sustrato: se ve de canto contra el vidrio

const render = new THREE.WebGLRenderer({ antialias: true });
render.setClearColor(0x000000, 1);
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.autoClear = false;
document.body.appendChild(render.domElement);

const escena = new THREE.Scene();

// La luz de la mañana, desde arriba, adelante y a la derecha: así las tres caras tienen luz.
const sol = new THREE.DirectionalLight('#fff1d8', 3.0);
sol.position.set(1.4, 2.4, 1.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.1, far: 8 });
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.01;
escena.add(sol);
escena.add(new THREE.HemisphereLight('#c8dcf5', '#b08a62', 1.1));

// --- La arena: arriba ondula un poco; de canto, contra el vidrio, se ven sus capas.
const alto = (x, z) => ARENA + 0.015 * Math.sin(x * 3.1) * Math.cos(z * 2.3);

function capas() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  let s = 11;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const tonos = ['#b8956a', '#a8845c', '#c4a276', '#96744f', '#b08c62'];
  for (let y = 0; y < c.height; y += 2 + Math.floor(azar() * 6)) {
    g.fillStyle = tonos[Math.floor(azar() * tonos.length)];
    g.fillRect(0, y, c.width, 8);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = azar() < 0.5 ? 'rgba(60,40,20,0.35)' : 'rgba(240,220,190,0.3)';
    g.fillRect(azar() * c.width, azar() * c.height, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

const arriba = new THREE.PlaneGeometry(ANCHO, FONDO, 100, 50).rotateX(-Math.PI / 2);
const pa = arriba.attributes.position;
for (let i = 0; i < pa.count; i++) pa.setY(i, alto(pa.getX(i), pa.getZ(i)));
arriba.computeVertexNormals();
const mArena = new THREE.Mesh(arriba, new THREE.MeshLambertMaterial({ color: '#c9a77c' }));
mArena.receiveShadow = true;
escena.add(mArena);

// Los cuatro cantos: una tira que va del fondo de la caja al borde ondulado de arriba.
const texCapas = capas();
// De los dos lados: desde afuera es el canto contra el vidrio; desde arriba, con profundidad, se ve
// por dentro, al pie de las paredes.
const mCanto = new THREE.MeshLambertMaterial({ map: texCapas, side: THREE.DoubleSide });
for (const [x0, z0, x1, z1] of [[-AX, AZ, AX, AZ], [AX, AZ, AX, -AZ], [AX, -AZ, -AX, -AZ], [-AX, -AZ, -AX, AZ]]) {
  const n = 80, pos = [], uv = [], idx = [];
  const largo = Math.hypot(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = alto(x, z);
    pos.push(x, 0, z, x, y, z);
    uv.push(t * largo * 2, 0, t * largo * 2, y / ARENA * 0.5);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  escena.add(new THREE.Mesh(g, mCanto));
}

// --- Las paredes por dentro: solo las ve la cámara de arriba cuando mira con profundidad (van en
// la capa PAREDES, que las otras cámaras no miran). Oscuras arriba y con algo de la luz de la
// arena abajo, como un pozo: es lo que dice "adentro".
const PAREDES = 1;
{
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0e0b08');
  grad.addColorStop(0.6, '#3a2e22');
  grad.addColorStop(1, '#7d6449');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: t }); // sin luz: el sol casi no les da, y solo se ven negras
  const fuera = 0.003; // un pelo afuera del canto de arena, para que no se peleen
  for (const [largo, x, z, giro] of [[ANCHO, 0, AZ + fuera, Math.PI], [ANCHO, 0, -AZ - fuera, 0], [FONDO, AX + fuera, 0, -Math.PI / 2], [FONDO, -AX - fuera, 0, Math.PI / 2]]) {
    const pared = new THREE.Mesh(new THREE.PlaneGeometry(largo, ALTO - ARENA + 0.03), m);
    pared.position.set(x, (ALTO + ARENA - 0.03) / 2, z);
    pared.rotation.y = giro;
    pared.receiveShadow = true;
    pared.layers.set(PAREDES);
    escena.add(pared);
  }
}

// --- La piedra: la misma de la prueba (domo de base ancha), más chica para que quepa.
const piedraG = new THREE.IcosahedronGeometry(1, 3);
const pp = piedraG.attributes.position;
for (let i = 0; i < pp.count; i++) {
  const v = new THREE.Vector3().fromBufferAttribute(pp, i);
  const y = Math.max(0, v.y);
  const abre = 1 + 0.45 * (1 - y);
  v.set(v.x * 0.55 * abre, y * 0.34 - 0.02, v.z * 0.45 * abre);
  v.multiplyScalar(1 + 0.04 * Math.sin(v.x * 17 + v.z * 11));
  pp.setXYZ(i, v.x, v.y, v.z);
}
piedraG.computeVertexNormals();
const piedra = new THREE.Mesh(piedraG.toNonIndexed(), new THREE.MeshLambertMaterial({ color: '#7a4630', flatShading: true }));
piedra.position.set(0.12, ARENA, -0.22);
piedra.scale.set(0.42, 0.85, 0.55);
piedra.castShadow = piedra.receiveShadow = true;
escena.add(piedra);
piedra.updateMatrixWorld();

// Unas piedritas sueltas en la arena.
{
  let s = 5;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = new THREE.DodecahedronGeometry(1, 0);
  const tonos = ['#6e5a48', '#8a6f55', '#5c4a3c', '#9a8068'];
  for (let i = 0; i < 26; i++) {
    const x = -AX + 0.06 + azar() * (ANCHO - 0.12), z = -AZ + 0.06 + azar() * (FONDO - 0.12);
    if (Math.hypot((x - 0.12) / 0.36, (z + 0.22) / 0.38) < 1) continue; // no encima de la piedra
    const r = 0.008 + azar() * 0.02;
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: tonos[i % tonos.length], flatShading: true }));
    m.position.set(x, alto(x, z) + r * 0.3, z);
    m.scale.set(r * (1 + azar() * 0.6), r * 0.6, r);
    m.rotation.set(azar() * 3, azar() * 3, azar() * 3);
    m.castShadow = m.receiveShadow = true;
    escena.add(m);
  }
}

const superficie = crearSuperficie(alto, [piedra]);

// --- Los lagartos y lo que hacen, como en la prueba, con recorridos que caben en la caja.
//
// Ghost Arcade abre una copia de la página por cada capa, y cada cara es una capa: para que los
// lagartos coincidan en las tres, todas calculan lo mismo. La función es una vuelta de CICLO
// segundos que empieza a la misma hora del reloj de la computadora en todas las copias
// (Date.now() / CICLO), en pasos fijos de 1/60 s, con lagartos nuevos de semilla fija. Una copia
// que se abre a media vuelta se pone al día antes de mostrar nada. La vuelta termina con los dos
// quietos en su sitio, donde empieza la siguiente, así el reinicio casi no se nota.
const CICLO = 40, PASO = 1 / 60, TRAMO = 8;
const MODOS = ['camina', 'se_asolea', 'despliega', 'frio', 'se_resguarda'];
const rutas = {
  chuck: [[-0.38, 0.3], [-0.38, -0.4], [0.12, -0.22], [0.42, 0.25], [-0.05, 0.5], [-0.42, 0.0]],
  espi: [[-0.4, 0.55], [0.05, 0.62], [0.42, 0.55], [0.4, 0.2], [-0.3, 0.35]],
};
const quietos = { chuck: [[-0.12, -0.22], [0.15, -0.22]], espi: [[-0.4, 0.5], [-0.12, 0.5]] };
const semillas = { chuck: 1103, espi: 2207 };
const especies = { chuck: 'chuckwalla', espi: 'espinoso' };

let lagartos = null, iRuta, modoActual, pasos = 0, vuelta = null, modo = null;

function nuevos() {
  if (lagartos) for (const l of Object.values(lagartos)) {
    escena.remove(l.objeto);
    l.objeto.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) { for (const t of Object.values(m)) if (t?.isTexture) t.dispose(); m.dispose(); }
    });
  }
  lagartos = {};
  for (const k of ['chuck', 'espi']) {
    const l = crearLagarto(especies[k], superficie, semillas[k]);
    const [[ax, az], [x, z]] = quietos[k];
    l.colocar(x, z, Math.atan2(ax - x, az - z)); // mirando como llega a su sitio
    l.objeto.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    escena.add(l.objeto);
    lagartos[k] = l;
  }
  iRuta = { chuck: 0, espi: 0 };
  modoActual = null;
  pasos = 0;
  seguir(true);
}

function aplicar(m) {
  modoActual = m;
  for (const k of ['chuck', 'espi']) {
    const l = lagartos[k];
    l.estado.hace = m === 'frio' || m === 'camina' ? 'se_asolea' : m;
    l.estado.calor = m === 'frio' ? 0.05 : m === 'se_resguarda' ? 0.2 : 0.75;
    if (m !== 'camina' && !l.andando) {
      const [[ax, az], [x, z]] = quietos[k];
      if (Math.hypot(l.cabeza.x - x, l.cabeza.z - z) > 0.05) l.ir([{ x: ax, z: az }, { x, z }]);
    }
  }
}

// Un paso fijo de la vuelta.
function paso() {
  const t = pasos * PASO;
  const m = modo === 'solo' ? MODOS[Math.min(MODOS.length - 1, Math.floor(t / TRAMO))] : modo;
  if (m !== modoActual) aplicar(m);
  if (m === 'camina') {
    for (const k of ['chuck', 'espi']) {
      const l = lagartos[k];
      if (!l.andando) { const [x, z] = rutas[k][iRuta[k]++ % rutas[k].length]; l.ir([{ x, z }]); }
    }
  }
  lagartos.chuck.actualizar(PASO);
  lagartos.espi.actualizar(PASO);
  pasos++;
  seguir(false);
}

// Lleva la vuelta a la hora del reloj. Devuelve si ya está al día (si no, la cara queda negra).
function alDia() {
  const ahora = Date.now() / 1000;
  const pedido = P().modo || 'solo';
  const v = Math.floor(ahora / CICLO);
  if (v !== vuelta || pedido !== modo) { vuelta = v; modo = pedido; nuevos(); }
  const meta = Math.floor((ahora - v * CICLO) / PASO);
  const hasta = performance.now() + 25; // no más de 25 ms por cuadro poniéndose al día
  while (pasos < meta && performance.now() < hasta) paso();
  return meta - pasos < 4;
}

// --- Seguir a un lagarto: el centro de su cuerpo, suavizado en los pasos fijos (no en los
// cuadros), así las copias de cada cara encuadran igual.
const foco = new THREE.Vector3();
const quiere = new THREE.Vector3();
function seguir(deUna) {
  const quien = P().sigue === 'espinoso' ? lagartos.espi : lagartos.chuck;
  // Hacia atrás desde la cabeza: hasta el medio del cuerpo de lejos; de cerca, menos, para que la
  // cabeza nunca se salga del cuadro (lo que se corta es la cola).
  const z = Math.max(1, Number(P().acerca) || 1);
  const largo = quien === lagartos.espi ? 0.245 : 0.4;
  const medio = largo * THREE.MathUtils.clamp(0.42 - (z - 2.2) * 0.17, 0.25, 0.42);
  quiere.copy(quien.cabeza);
  quiere.x += Math.sin(quien.rumbo) * medio;
  quiere.z += Math.cos(quien.rumbo) * medio;
  if (deUna) foco.copy(quiere);
  else foco.lerp(quiere, 1 - Math.exp(-PASO * (1 + 1.5 * z)));
}

// --- Las tres cámaras, sin perspectiva; cada una ve exactamente su cara de la caja.
const LEJOS = 3;
const frente = new THREE.OrthographicCamera(-AX, AX, ALTO, 0, 0.01, LEJOS);
frente.position.set(0, 0, AZ + 0.5);
frente.lookAt(0, 0, 0);
const techo = new THREE.OrthographicCamera(-AX, AX, AZ, -AZ, 0.01, LEJOS);
techo.position.set(0, ALTO + 0.5, 0);
techo.up.set(0, 0, -1); // arriba en la imagen es el fondo de la caja: el frente toca la cara de frente
techo.lookAt(0, 0, 0);
// Con profundidad: la cara de arriba como una ventana, vista desde un ojo encima de la tapa. El
// cuadro es justo la tapa (proyección descentrada): lo de abajo se achica y las paredes de adentro
// se ven bajar hasta el piso.
const pozo = new THREE.PerspectiveCamera();
pozo.up.set(0, 0, -1);
pozo.layers.enable(PAREDES);
const camArriba = () => (P().hondo === false ? techo : pozo);
const derecha = new THREE.OrthographicCamera(-AZ, AZ, ALTO, 0, 0.01, LEJOS);
derecha.position.set(AX + 0.5, 0, 0);
derecha.lookAt(0, 0, 0);
const izquierda = new THREE.OrthographicCamera(-AZ, AZ, ALTO, 0, 0.01, LEJOS);
izquierda.position.set(-AX - 0.5, 0, 0);
izquierda.lookAt(0, 0, 0);
// lookAt deja la y de las cámaras de lado en 0; el encuadre va de 0 a ALTO.

// La caja abierta: el frente y el lado abajo, arriba encima del frente; cada cara, en fracciones del lienzo (x, y desde abajo, ancho, alto).
function caras() {
  const d = P().lado !== 'izquierdo';
  const W = ANCHO + FONDO, H = ALTO + FONDO;
  const a = ANCHO / W, f = FONDO / W, h = ALTO / H, t = FONDO / H;
  return d
    ? [[frente, 0, 0, a, h], [derecha, a, 0, f, h], [camArriba(), 0, h, a, t]]
    : [[frente, f, 0, a, h], [izquierda, 0, 0, f, h], [camArriba(), f, h, a, t]];
}

// Cada cámara ve su cara entera o, al seguir, un pedazo 'acerca' veces más chico centrado en el
// lagarto, sin salirse de la caja y con el piso abajo.
const entre = (c, medio, lim) => Math.min(lim - medio, Math.max(-lim + medio, c));
function encuadrar() {
  const z = P().sigue && P().sigue !== 'no' ? Math.max(1, Number(P().acerca) || 1) : 1;
  const w = ANCHO / z, d = FONDO / z, h = ALTO / z;
  const fx = entre(foco.x, w / 2, AX), fz = entre(foco.z, d / 2, AZ);
  const piso = Math.min(ALTO - h, Math.max(0, foco.y - 0.3 * h));
  const poner = (cam, l, r, t, b) => { cam.left = l; cam.right = r; cam.top = t; cam.bottom = b; cam.updateProjectionMatrix(); };
  poner(frente, fx - w / 2, fx + w / 2, piso + h, piso);
  poner(derecha, -fz - d / 2, -fz + d / 2, piso + h, piso); // en la cámara derecha, x es -z
  poner(izquierda, fz - d / 2, fz + d / 2, piso + h, piso);
  poner(techo, fx - w / 2, fx + w / 2, -fz + d / 2, -fz - d / 2); // en la de arriba, y es -z
  // El ojo, encima del medio de lo que se ve; la ventana, la tapa (o el pedazo que se sigue).
  const D = Math.max(15, Number(P().ojo) || 45) * CM;
  const n = 0.02;
  pozo.position.set(fx, ALTO + D, fz);
  pozo.lookAt(fx, 0, fz);
  pozo.updateMatrixWorld();
  pozo.projectionMatrix.makePerspective((-w / 2) * n / D, (w / 2) * n / D, (d / 2) * n / D, (-d / 2) * n / D, n, D + ALTO + 1);
  pozo.projectionMatrixInverse.copy(pozo.projectionMatrix).invert();
}

function ajustar() { render.setSize(innerWidth, innerHeight); }
addEventListener('resize', ajustar);
ajustar();

let cuadros = 0;
function cuadro() {
  requestAnimationFrame(cuadro);
  const listo = alDia();
  if (listo) encuadrar();

  const W = innerWidth, H = innerHeight;
  render.setScissorTest(false);
  render.setClearColor(0x000000, 1);
  render.clear();
  render.setScissorTest(true);
  for (const [cam, fx, fy, fw, fh] of caras()) {
    let x = Math.round(fx * W), y = Math.round(fy * H), w = Math.round((fx + fw) * W) - x, h = Math.round((fy + fh) * H) - y;
    if (P().guias) {
      render.setScissor(x, y, w, h);
      render.setClearColor(0xffffff, 1);
      render.clear();
      render.setClearColor(0x000000, 1);
      x += 2; y += 2; w -= 4; h -= 4;
    }
    render.setViewport(x, y, w, h);
    render.setScissor(x, y, w, h);
    render.clear(); // también la profundidad: cada cara se dibuja aparte
    if (listo) render.render(escena, cam);
  }
  window.terrario.cuadros = ++cuadros;
}
window.terrario = { get lagartos() { return lagartos; }, get pasos() { return pasos; }, cuadros: 0 };
requestAnimationFrame(cuadro);
