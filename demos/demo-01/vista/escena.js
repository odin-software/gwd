// La maqueta de la escena: la azotea mirando al noroeste, en bloques.
// Medidas en metros. El norte es -Z y el este es +X. El piso de la azotea está en y = 0.
// Nada de esto es la forma final: es para probar el encuadre y la luz.

import * as THREE from 'three';

export const MIRADA = 310;        // rumbo del centro del cuadro (V-0003)
export const OJO = 1.6;           // altura de los ojos sobre el piso de la azotea
const CALLE = -12;                // la calle, unos cuatro pisos abajo
const PISO = 3;                   // alto de un piso

const COLORES_FACHADA = ['#e9dfbf', '#efe7cf', '#d9e6ee', '#f2f0ea', '#e8d6b0', '#d6d0c2', '#efd9a8', '#cfe0d8'];
const COLOR_TECHO = '#c9c6bd';
const COLOR_PRETIL = '#9a5548';
const COLOR_TINACO = '#26282b';
const COLOR_TOLDO = '#1f5a3e';
const COLOR_VIDRIO = '#2b333d';
const COLOR_LUZ_VENTANA = '#ffcf7a';
const COLORES_ARBOL = ['#3d6b35', '#4a7a3a', '#365f2f', '#557f3c'];
const COLOR_SUELO = '#7c7b68';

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

// Azar con semilla, para que la maqueta salga igual cada vez.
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

// El horizonte medido desde Santo Domingo (relieve SRTM, investigación m-0002, pregunta 10).
// Pares [rumbo, grados sobre el horizonte], leídos de la gráfica de chief-of-staff.
const HORIZONTE = [
  [250, 0.43], [254, 1.0], [256, 0.72], [258, 0.68], [262, 1.75], [266, 1.92], [268, 1.72],
  [270, 1.73], [272, 1.55], [274, 1.56], [276, 1.02], [278, 0.96], [280, 0.97], [282, 1.03],
  [284, 1.33], [286, 1.37], [288, 1.1], [290, 1.44], [292, 1.47], [294, 1.39], [296, 1.48],
  [298, 1.4], [300, 1.5], [302, 1.17], [304, 0.97], [306, 0.81], [308, 0.77], [310, 0.78],
  [312, 0.49], [314, 0.54], [316, 0.9], [318, 0.7], [320, 1.02], [322, 0.69], [324, 0.93],
  [326, 0.53], [328, 0.43], [330, 0.3], [332, 0.67], [334, 0.18], [336, 0.58], [338, 0.46],
  [340, 0.31], [342, 0.18], [344, 0.17], [346, 0.12], [348, 0.12], [350, 0.33], [352, 0.08],
  [356, 0.03], [360, 0.03], [364, 0.1], [368, 0.06], [372, 0.26], [376, 0.12], [380, 0.04],
];

function elevacionDelHorizonte(rumbo) {
  for (let i = 0; i < HORIZONTE.length - 1; i++) {
    const [r0, e0] = HORIZONTE[i];
    const [r1, e1] = HORIZONTE[i + 1];
    if (rumbo >= r0 && rumbo <= r1) return e0 + (e1 - e0) * ((rumbo - r0) / (r1 - r0));
  }
  return 0;
}

function crearMontanas() {
  const R = 6000;
  const desde = 240;
  const hasta = 385;
  const pasos = 290;
  const posiciones = [];
  const indices = [];
  for (let i = 0; i <= pasos; i++) {
    const rumbo = desde + ((hasta - desde) * i) / pasos;
    const e = THREE.MathUtils.degToRad(elevacionDelHorizonte(rumbo));
    const dir = direccionDeRumbo(rumbo).multiplyScalar(R);
    const arriba = Math.tan(e) * R + OJO;
    posiciones.push(dir.x, CALLE - 40, dir.z, dir.x, arriba, dir.z);
    if (i < pasos) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geo.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({ color: '#6f7f97', fog: false, side: THREE.DoubleSide });
  const malla = new THREE.Mesh(geo, material);
  malla.renderOrder = 0;
  return malla;
}

export function crearEscena() {
  const escena = new THREE.Scene();
  const azar = azarConSemilla(2026);
  const adelante = direccionDeRumbo(MIRADA);
  const derecha = new THREE.Vector3(-adelante.z, 0, adelante.x);

  // --- El suelo de la ciudad
  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(20000, 20000).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: COLOR_SUELO }),
  );
  suelo.position.y = CALLE;
  suelo.receiveShadow = true;
  escena.add(suelo);

  // --- La azotea y su pretil
  const azotea = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.3, 16),
    new THREE.MeshLambertMaterial({ color: '#b9a99a' }),
  );
  azotea.position.y = -0.15;
  azotea.receiveShadow = true;
  escena.add(azotea);

  const pretil = new THREE.Mesh(
    new THREE.BoxGeometry(18, 1.2, 0.22),
    new THREE.MeshLambertMaterial({ color: COLOR_PRETIL }),
  );
  pretil.position.copy(adelante.clone().multiplyScalar(2.6)).setY(0.6);
  pretil.lookAt(pretil.position.clone().add(adelante));
  pretil.castShadow = true;
  pretil.receiveShadow = true;
  escena.add(pretil);

  // --- Los edificios, los tinacos, los toldos y las ventanas
  const edificios = [];
  const arboles = [];
  const celda = 14;
  for (let gx = -90; gx <= 90; gx++) {
    for (let gz = -90; gz <= 90; gz++) {
      const centro = new THREE.Vector3(gx * celda, 0, gz * celda);
      const distancia = centro.length();
      if (distancia < 30 || distancia > 1300) continue;
      const rumbo = (THREE.MathUtils.radToDeg(Math.atan2(centro.x, -centro.z)) + 360) % 360;
      const desvio = ((rumbo - MIRADA + 540) % 360) - 180;
      if (Math.abs(desvio) > 48) continue;
      const lejos = distancia > 350;
      const r = azar();
      // Como en las fotos: la ciudad es una alfombra de árboles con edificios que asoman.
      if (distancia > 55 && distancia < 900 && r < (lejos ? 0.45 : 0.38)) {
        arboles.push({ x: centro.x + (azar() - 0.5) * 8, z: centro.z + (azar() - 0.5) * 8, distancia, palma: azar() < 0.22 });
        if (azar() < 0.6) continue;
      }
      if (lejos && r < 0.55) continue;
      const pisos = lejos ? 1 + Math.floor(azar() * 4) + (azar() < 0.03 ? 4 : 0) : 2 + Math.floor(azar() * 3);
      edificios.push({
        x: centro.x + (azar() - 0.5) * 2,
        z: centro.z + (azar() - 0.5) * 2,
        ancho: 8 + azar() * 4,
        fondo: 8 + azar() * 4,
        alto: pisos * PISO,
        color: COLORES_FACHADA[Math.floor(azar() * COLORES_FACHADA.length)],
        distancia,
        tinaco: azar() < 0.7,
        toldos: distancia < 160 && azar() < 0.6,
      });
    }
  }

  const caja = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const matEdificio = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const mallaEdificios = new THREE.InstancedMesh(caja, matEdificio, edificios.length);
  mallaEdificios.castShadow = true;
  mallaEdificios.receiveShadow = true;
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  edificios.forEach((e, i) => {
    m.compose(new THREE.Vector3(e.x, CALLE, e.z), new THREE.Quaternion(), new THREE.Vector3(e.ancho, e.alto, e.fondo));
    mallaEdificios.setMatrixAt(i, m);
    mallaEdificios.setColorAt(i, c.set(e.color));
  });
  escena.add(mallaEdificios);

  // Techos claros encima de cada edificio cercano.
  const cercanos = edificios.filter((e) => e.distancia < 350);
  const mallaTechos = new THREE.InstancedMesh(caja, new THREE.MeshLambertMaterial({ color: COLOR_TECHO }), cercanos.length);
  mallaTechos.receiveShadow = true;
  cercanos.forEach((e, i) => {
    m.compose(new THREE.Vector3(e.x, CALLE + e.alto, e.z), new THREE.Quaternion(), new THREE.Vector3(e.ancho - 0.3, 0.25, e.fondo - 0.3));
    mallaTechos.setMatrixAt(i, m);
  });
  escena.add(mallaTechos);

  const conTinaco = cercanos.filter((e) => e.tinaco);
  const mallaTinacos = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.6, 0.6, 1.4, 10).translate(0, 0.7, 0),
    new THREE.MeshLambertMaterial({ color: COLOR_TINACO }),
    conTinaco.length,
  );
  mallaTinacos.castShadow = true;
  conTinaco.forEach((e, i) => {
    const px = e.x + (azar() - 0.5) * (e.ancho - 2);
    const pz = e.z + (azar() - 0.5) * (e.fondo - 2);
    m.compose(new THREE.Vector3(px, CALLE + e.alto + 0.25, pz), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    mallaTinacos.setMatrixAt(i, m);
  });
  escena.add(mallaTinacos);

  // Ventanas y toldos en las dos caras que dan hacia la azotea: la del sur (+Z) y la del este (+X).
  const ventanas = [];
  const toldos = [];
  for (const e of edificios.filter((x) => x.distancia < 700)) {
    const pisos = Math.round(e.alto / PISO);
    for (const cara of ['sur', 'este']) {
      const largo = cara === 'sur' ? e.ancho : e.fondo;
      const n = Math.max(1, Math.floor(largo / 3.2));
      for (let p = 0; p < pisos; p++) {
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n - 0.5;
          const y = CALLE + p * PISO + 1.6;
          const pos = cara === 'sur'
            ? new THREE.Vector3(e.x + t * largo, y, e.z + e.fondo / 2 + 0.03)
            : new THREE.Vector3(e.x + e.ancho / 2 + 0.03, y, e.z + t * largo);
          const giro = cara === 'sur' ? 0 : Math.PI / 2;
          ventanas.push({ pos, giro, encendida: azar() < 0.35 });
          if (e.toldos && azar() < 0.7) toldos.push({ pos: pos.clone().setY(y + 0.95), giro, cara });
        }
      }
    }
  }
  const placa = new THREE.PlaneGeometry(1.3, 1.4);
  const matVidrio = new THREE.MeshBasicMaterial({ color: COLOR_VIDRIO });
  const matEncendida = new THREE.MeshBasicMaterial({ color: COLOR_VIDRIO });
  const apagadas = ventanas.filter((v) => !v.encendida);
  const encendidas = ventanas.filter((v) => v.encendida);
  const q = new THREE.Quaternion();
  const llenar = (lista, mat) => {
    const malla = new THREE.InstancedMesh(placa, mat, lista.length);
    lista.forEach((v, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), v.giro);
      m.compose(v.pos, q, new THREE.Vector3(1, 1, 1));
      malla.setMatrixAt(i, m);
    });
    escena.add(malla);
    return malla;
  };
  llenar(apagadas, matVidrio);
  llenar(encendidas, matEncendida);

  const mallaToldos = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.6, 0.06, 0.8).translate(0, 0, 0.4).rotateX(0.45),
    new THREE.MeshLambertMaterial({ color: COLOR_TOLDO }),
    toldos.length,
  );
  mallaToldos.castShadow = true;
  toldos.forEach((t, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.giro);
    m.compose(t.pos, q, new THREE.Vector3(1, 1, 1));
    mallaToldos.setMatrixAt(i, m);
  });
  escena.add(mallaToldos);

  // --- Árboles y palmas: decorado que se mueve con el viento
  const copa = new THREE.IcosahedronGeometry(1, 0);
  const tronco = new THREE.CylinderGeometry(0.18, 0.25, 1, 6).translate(0, 0.5, 0);
  const matCopa = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true });
  const matTronco = new THREE.MeshLambertMaterial({ color: '#5d4a3a' });
  const mallaCopas = new THREE.InstancedMesh(copa, matCopa, arboles.length);
  const mallaTroncos = new THREE.InstancedMesh(tronco, matTronco, arboles.length);
  mallaCopas.castShadow = true;
  mallaCopas.frustumCulled = false; // sus matrices cambian en cada cuadro
  mallaTroncos.castShadow = true;
  arboles.forEach((a, i) => {
    a.altoTronco = a.palma ? 11 + azar() * 6 : 4 + azar() * 3.5;
    a.radioCopa = a.palma ? 2.4 : 3 + azar() * 2.5;
    a.fase = azar() * Math.PI * 2;
    mallaCopas.setColorAt(i, c.set(COLORES_ARBOL[Math.floor(azar() * COLORES_ARBOL.length)]));
    m.compose(new THREE.Vector3(a.x, CALLE, a.z), new THREE.Quaternion(), new THREE.Vector3(a.palma ? 0.8 : 1.4, a.altoTronco, a.palma ? 0.8 : 1.4));
    mallaTroncos.setMatrixAt(i, m);
  });
  escena.add(mallaCopas, mallaTroncos);

  function moverArboles(segundos, viento) {
    const fuerza = THREE.MathUtils.clamp(viento.viento_fuerza / 40, 0, 1);
    const haciaDonde = direccionDeRumbo((viento.viento_rumbo + 180) % 360);
    arboles.forEach((a, i) => {
      const vaiven = Math.sin(segundos * (1.2 + fuerza * 1.5) + a.fase) * 0.5 + 0.5;
      const empuje = fuerza * (a.palma ? 1.4 : 0.6) * (0.4 + 0.6 * vaiven);
      const arriba = CALLE + a.altoTronco + a.radioCopa * (a.palma ? 0.3 : 0.6);
      m.compose(
        new THREE.Vector3(a.x + haciaDonde.x * empuje, arriba, a.z + haciaDonde.z * empuje),
        new THREE.Quaternion(),
        a.palma ? new THREE.Vector3(a.radioCopa * 1.4, a.radioCopa * 0.5, a.radioCopa * 1.4) : new THREE.Vector3(a.radioCopa, a.radioCopa * 0.85, a.radioCopa),
      );
      mallaCopas.setMatrixAt(i, m);
    });
    mallaCopas.instanceMatrix.needsUpdate = true;
  }

  // --- Las montañas del horizonte
  const montanas = crearMontanas();
  escena.add(montanas);

  // --- Las luces
  const sol = new THREE.DirectionalLight('#ffffff', 2.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  sol.shadow.camera.left = -140;
  sol.shadow.camera.right = 140;
  sol.shadow.camera.top = 140;
  sol.shadow.camera.bottom = -140;
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 900;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.4;
  sol.target.position.copy(adelante.clone().multiplyScalar(90)).setY(CALLE);
  escena.add(sol, sol.target);

  const cielo = new THREE.HemisphereLight('#bcd4f0', '#6b6a5a', 0.9);
  escena.add(cielo);

  escena.fog = new THREE.FogExp2('#b4cdea', 0.0011);

  return {
    escena,
    sol,
    luzDelCielo: cielo,
    montanas,
    ventanasEncendidas: matEncendida,
    colorVidrio: new THREE.Color(COLOR_VIDRIO),
    colorLuzVentana: new THREE.Color(COLOR_LUZ_VENTANA),
    moverArboles,
    adelante,
    derecha,
  };
}
