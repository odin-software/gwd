// Los rayos (D-0028: la simulación dice `rayos`: no, lejos o cerca; cuándo destella cada uno lo
// pone la vista). Kendry, 2026-12-11: "hazlos así, que se enseñe bien, que tengamos una forma
// rápida de iterar cómo se ve".
//
// - lejos: la tormenta está a más de 16 km. Destellos que encienden el cielo hacia ella, a veces
//   sin rayo (el que se queda dentro de la nube) y a veces con el rayo bajando detrás de las sierras.
// - cerca: a menos de 16 km. El rayo se ve entero y la escena se aclara un instante, con sombras.
//
// Hacia dónde: la tormenta de `lluvia_cerca` que toca; si la lista no trae una a esa distancia, un
// rumbo del día dentro del cuadro (eso lo escoge la vista: que se vea). El tiempo de los destellos
// es de verdad (segundos de reloj), no de la simulación: un destello dura lo mismo a cualquier ritmo.
// No hay trueno: el demo no tiene sonido.
//
// Todos los números de cómo se ve están en AJUSTES, y se cambian en vivo desde la consola
// (window.vista.rayos.ajustes) o con el panel de los rayos.

import * as THREE from 'three';

export const AJUSTES = {
  cadaLejos: 7,          // segundos, en promedio, entre un destello y otro
  cadaCerca: 4.5,
  conRayoLejos: 0.4,     // qué parte de los destellos lejanos muestran el rayo
  conRayoCerca: 0.85,
  alturaDelRayo: 2600,   // m: de dónde baja (dentro de la nube de tormenta)
  anchoDelRayo: 0.0011,  // radianes de ancho del núcleo (unos 2 píxeles)
  colorRayo: '#e9e4ff',
  colorDestello: '#c9c8ff',
  brilloCieloLejos: 0.8,
  brilloCieloCerca: 0.6,
  luzLejos: 0.6,         // cuánto aclara la escena (se suma a la luz)
  luzCerca: 3.2,
  distanciaLejos: 28,    // km, si la lista no trae una tormenta lejana
  distanciaCerca: 7,
};

const DISTANCIA_DIBUJO = 8200; // m: lo lejano se dibuja aquí, a su tamaño aparente (el cielo está a 9000)

function azar(semilla) {
  let s = semilla >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Un rayo en el plano: una línea quebrada de arriba (0, 1) a abajo (x, 0), con ramas.
function trazo(r) {
  const tramos = [];
  function bajar(x0, y0, x1, y1, ancho, hondo) {
    let pts = [[x0, y0], [x1, y1]];
    for (let n = 0; n < 6; n++) {
      const nuevos = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const l = Math.hypot(bx - ax, by - ay);
        // Quiebres fuertes arriba en la jerarquía y finos abajo: ángulos, no ondas.
        const k = n < 2 ? 0.7 : n < 4 ? 0.5 : 0.3;
        nuevos.push([(ax + bx) / 2 + (r() - 0.5) * l * k, (ay + by) / 2 + (r() - 0.5) * Math.abs(ay - by) * 0.3], [bx, by]);
      }
      pts = nuevos;
    }
    tramos.push({ pts, ancho });
    if (hondo < 2) {
      for (let i = 6; i < pts.length - 10; i += 6) {
        if (r() > 0.35) continue;
        const [px, py] = pts[i];
        const largo = (0.15 + r() * 0.3) * py;
        bajar(px, py, px + (r() - 0.5) * largo * 1.2, py - largo, ancho * 0.45, hondo + 1);
      }
    }
  }
  bajar(0, 1, (r() - 0.5) * 0.35, 0, 1, 0);
  return tramos;
}

export function crearRayos({ escena, camara, luzDelCielo }) {
  const A = AJUSTES;

  // --- El rayo: cintas de cara a la cámara, núcleo blanco y halo, aditivas.
  const matNucleo = new THREE.MeshBasicMaterial({ color: A.colorRayo, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const matHalo = new THREE.MeshBasicMaterial({ color: A.colorDestello, side: THREE.DoubleSide, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const rayo = new THREE.Group();
  rayo.visible = false;
  rayo.renderOrder = 5;
  escena.add(rayo);

  function armarRayo(semilla, rumbo, km) {
    for (const h of [...rayo.children]) { h.geometry.dispose(); rayo.remove(h); }
    const r = azar(semilla);
    const m = Math.min(km * 1000, DISTANCIA_DIBUJO);
    const escala = m / (km * 1000);
    const alto = A.alturaDelRayo * escala;
    const ru = THREE.MathUtils.degToRad(rumbo);
    const hacia = new THREE.Vector3(Math.sin(ru), 0, -Math.cos(ru));
    const lado = new THREE.Vector3(-hacia.z, 0, hacia.x);
    const base = camara.position.clone().setY(0).addScaledVector(hacia, m);
    const ancho = A.anchoDelRayo * m;
    for (const { pts, ancho: a } of trazo(r)) {
      for (const [mat, k] of [[matNucleo, 1], [matHalo, 7]]) {
        const pos = [];
        const w = Math.max(ancho * a * k, ancho * 0.5);
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
          const p0 = base.clone().addScaledVector(lado, ax * alto).setY(ay * alto);
          const p1 = base.clone().addScaledVector(lado, bx * alto).setY(by * alto);
          // de cara a la cámara: el ancho va perpendicular al tramo y a la línea de vista
          const d = p1.clone().sub(p0), vista = p0.clone().sub(camara.position);
          const n = d.clone().cross(vista).normalize().multiplyScalar(w / 2);
          pos.push(...p0.clone().sub(n).toArray(), ...p0.clone().add(n).toArray(), ...p1.clone().add(n).toArray(),
            ...p0.clone().sub(n).toArray(), ...p1.clone().add(n).toArray(), ...p1.clone().sub(n).toArray());
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        const malla = new THREE.Mesh(g, mat);
        malla.frustumCulled = false;
        malla.renderOrder = 5;
        rayo.add(malla);
      }
    }
    return { hacia, alto, m };
  }

  // --- El resplandor del cielo: una esfera por dentro del cielo, aditiva, más fuerte hacia la
  // tormenta y en lo alto de ella. Las sierras (a 7 km) la tapan.
  const uniformsCielo = {
    hacia: { value: new THREE.Vector3(0, 0.2, -1) },
    brillo: { value: 0 },
    abierto: { value: 0.3 },
    color: { value: new THREE.Color(A.colorDestello) },
  };
  const cielo = new THREE.Mesh(
    new THREE.SphereGeometry(8600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      uniforms: uniformsCielo,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 hacia, color; uniform float brillo, abierto;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float cerca = max(dot(d, normalize(hacia)), 0.0);
          // un foco en la tormenta y, con 'abierto', todo el cielo
          float f = pow(cerca, 24.0) * 0.8 + pow(cerca, 4.0) * 0.3 + abierto * 0.25;
          f *= smoothstep(-0.02, 0.06, d.y);
          gl_FragColor = vec4(color * f * brillo, 1.0);
        }`,
    }),
  );
  cielo.frustumCulled = false;
  cielo.renderOrder = 4;
  escena.add(cielo);

  // --- La luz sobre la escena: desde la tormenta, con sombras solo mientras destella.
  const luz = new THREE.DirectionalLight(A.colorDestello, 0);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  Object.assign(luz.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 });
  luz.shadow.autoUpdate = false;
  luz.target.position.set(0.5, 0, -1);
  escena.add(luz, luz.target);
  const luzBase = { valor: null };

  // --- El reloj de los destellos.
  let modo = 'no';            // lo que pide la simulación (o lo forzado)
  let proximo = 1.5;          // segundos hasta el siguiente
  let golpe = null;           // el destello en curso: { t, pulsos: [[inicio, fuerza]], conRayo, lejos }
  let reloj = 0;
  let donde = { rumbo: 25, km: 10 };

  function rumboDelDia(fecha, lejos) {
    // Un rumbo del día dentro del cuadro (centro 25°, ±25°).
    let h = 0; for (const c of `${fecha}${lejos}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return 15 + (azar(h)() - 0.5) * 30; // donde el cuadro deja ver cielo (entre los saguaros, antes del palo verde)
  }

  // Dónde está la tormenta, de los datos.
  function buscarTormenta(d, fecha) {
    const lejos = modo === 'lejos';
    const lista = (d.lluvia_cerca || []).filter((a) => (lejos ? a.distancia >= 16 : a.distancia < 16));
    if (lista.length) {
      const a = lista.reduce((x, y) => (y.fuerza > x.fuerza ? y : x));
      return { rumbo: a.rumbo, km: a.distancia };
    }
    if (!lejos && (d.lluvia || 0) > 0.1) return { rumbo: rumboDelDia(fecha, 'aqui'), km: 3 };
    return { rumbo: rumboDelDia(fecha, lejos), km: lejos ? A.distanciaLejos : A.distanciaCerca };
  }

  function disparar(lejosForzado) {
    const lejos = lejosForzado ?? modo === 'lejos';
    const r = Math.random;
    const pulsos = [];
    let t = 0;
    const n = 1 + Math.floor(r() * (lejos ? 3 : 4));
    for (let i = 0; i < n; i++) { pulsos.push([t, i === 0 ? 1 : 0.5 + r() * 0.5]); t += 0.05 + r() * 0.12; }
    const conRayo = r() < (lejos ? A.conRayoLejos : A.conRayoCerca);
    // cada destello cae en otro punto de la tormenta
    const rumbo = donde.rumbo + (r() - 0.5) * (lejos ? 8 : 20);
    const km = Math.max(1.5, donde.km + (r() - 0.5) * (lejos ? 6 : 4));
    const forma = armarRayo(Math.floor(r() * 1e9), rumbo, km);
    uniformsCielo.hacia.value.copy(forma.hacia).setY(lejos ? 0.12 : 0.35).normalize();
    uniformsCielo.abierto.value = lejos ? 0.15 : 1;
    luz.position.copy(luz.target.position).addScaledVector(forma.hacia, 50).setY(lejos ? 8 : 30);
    luz.shadow.needsUpdate = true;
    golpe = { t: 0, pulsos, conRayo, lejos, fin: t + 0.35 };
  }

  // La forma del brillo en el tiempo: cada pulso sube de golpe y cae en unos 70 ms.
  function brilloEn(t) {
    let b = 0;
    for (const [t0, f] of golpe.pulsos) if (t >= t0) b = Math.max(b, f * Math.exp(-(t - t0) / 0.07));
    return b;
  }

  // d: los datos del momento. dt: segundos de reloj. dia01: claridad del cielo (0 noche, 1 día).
  // forzado: null (lo de la simulación), 'no', 'lejos' o 'cerca'.
  function actualizar(d, dt, dia01, fecha, forzado) {
    reloj += dt;
    const antes = modo;
    modo = forzado || d.rayos || 'no';
    if (modo !== antes) proximo = Math.min(proximo, 1.2);
    if (modo !== 'no') donde = buscarTormenta(d, fecha);
    if (!golpe && modo !== 'no') {
      proximo -= dt;
      if (proximo <= 0) {
        disparar();
        const cada = modo === 'lejos' ? A.cadaLejos : A.cadaCerca;
        proximo = cada * (0.3 + Math.random() * 1.4);
      }
    }
    if (luzBase.valor === null) luzBase.valor = 0;
    if (!golpe) { rayo.visible = false; uniformsCielo.brillo.value = 0; luz.intensity = 0; cielo.visible = false; return 0; }
    golpe.t += dt;
    const b = golpe.fijo ?? brilloEn(golpe.t);
    // De día se ve menos: el cielo ya está claro.
    const deNoche = 1 - 0.75 * dia01;
    cielo.visible = true;
    uniformsCielo.color.value.set(A.colorDestello);
    uniformsCielo.brillo.value = b * (golpe.lejos ? A.brilloCieloLejos : A.brilloCieloCerca) * deNoche;
    rayo.visible = golpe.conRayo && b > 0.08;
    matNucleo.opacity = Math.min(1, b * 1.6);
    matHalo.opacity = 0.25 * b;
    matNucleo.color.set(A.colorRayo);
    luz.color.set(A.colorDestello);
    luz.intensity = b * (golpe.lejos ? A.luzLejos : A.luzCerca) * deNoche;
    if (golpe.fijo === undefined && golpe.t > golpe.fin) golpe = null;
    return b;
  }

  // Para mirarlo quieto (capturas, o desde la consola): un destello congelado con ese brillo.
  // congelar(null) lo suelta.
  function congelar(lejos, brillo = 1) {
    if (lejos === null) { golpe = null; return; }
    disparar(lejos);
    golpe.conRayo = true;
    golpe.fijo = brillo;
  }

  return { actualizar, disparar, congelar, ajustes: A, get modo() { return modo; }, get donde() { return donde; } };
}
