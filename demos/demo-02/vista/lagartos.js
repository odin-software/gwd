// Los lagartos, PROVISIONALES: formas simples con el tamaño y el color de cada uno, para ver a
// la simulación correr antes de modelarlos de verdad (el elemento "lagartos" está por decidir:
// [[referencias-lagartos]]). Lo que sí queda: cómo se lee cada dato.
//   donde  -> en qué cosa está; si cambia, camina hasta allá (el camino lo pone la vista).
//   hace   -> despliega: el espinoso hace lagartijas y muestra el azul; el chuckwalla se infla
//             y cabecea. come: se va fuera del cuadro. se_resguarda: metido y quieto.
//   calor  -> pegado a la piedra con frío, alzado con calor; el espinoso, oscuro con frío.

import * as THREE from 'three';

// Medidas en metros (El desierto de Sonora: el chuckwalla, 43–46 cm con la cola; el espinoso,
// hasta 14 cm de cuerpo).
const ESPECIES = {
  chuckwalla: {
    largo: 0.44, ancho: 0.1, alto: 0.05,
    colores: { cabeza: '#1d1a18', tronco: '#8a3f24', cola: '#cdbb98', patas: '#24201d', azul: null },
    velocidad: 0.9, // m/s caminando
    frio: 30, calor: 39,
  },
  espinoso: {
    largo: 0.26, ancho: 0.045, alto: 0.03,
    colores: { cabeza: '#8f8768', tronco: '#9a9070', cola: '#a39a7c', patas: '#7c7458', azul: '#2f6fa8' },
    velocidad: 1.2,
    frio: 27, calor: 35,
  },
};

// Dónde se va a comer: fuera del cuadro, detrás de las piedras.
const FUERA = new THREE.Vector3(1.5, 0, -7);

function crearCuerpo(e) {
  const g = new THREE.Group();
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const tronco = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mat(e.colores.tronco));
  tronco.scale.set(e.ancho / 2, e.alto / 2, e.largo * 0.22);
  tronco.position.set(0, e.alto * 0.5, 0);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat(e.colores.cabeza));
  cabeza.scale.set(e.ancho * 0.36, e.alto * 0.4, e.largo * 0.08);
  cabeza.position.set(0, e.alto * 0.6, -e.largo * 0.27);
  const cola = new THREE.Mesh(new THREE.ConeGeometry(e.ancho * 0.24, e.largo * 0.52, 8), mat(e.colores.cola));
  cola.rotation.x = -Math.PI / 2;
  cola.position.set(0, e.alto * 0.3, e.largo * 0.45);
  g.add(tronco, cabeza, cola);
  const patas = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(e.ancho * 0.5, e.alto * 0.3, e.ancho * 0.18), mat(e.colores.patas));
    p.position.set(x * e.ancho * 0.6, e.alto * 0.2, z * e.largo * 0.13);
    g.add(p);
    patas.push(p);
  }
  // La garganta azul del espinoso: solo se ve cuando despliega.
  let azul = null;
  if (e.colores.azul) {
    azul = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), mat(e.colores.azul));
    azul.scale.set(e.ancho * 0.42, e.alto * 0.3, e.largo * 0.1);
    azul.position.set(0, e.alto * 0.25, -e.largo * 0.14);
    azul.visible = false;
    g.add(azul);
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { grupo: g, tronco, cabeza, cola, patas, azul };
}

export function crearLagartos(escena, cosas) {
  const lagartos = {};
  for (const [nombre, e] of Object.entries(ESPECIES)) {
    const cuerpo = crearCuerpo(e);
    cuerpo.grupo.visible = false;
    escena.add(cuerpo.grupo);
    lagartos[nombre] = { nombre, e, ...cuerpo, donde: null, camino: null, posicion: new THREE.Vector3(), mira: 0, t: Math.random() * 10 };
  }

  // Dónde se pone un lagarto en una cosa. Si hay dos (la grieta), uno detrás del otro.
  function lugarEn(donde, indice) {
    if (donde === 'fuera') return { punto: FUERA.clone(), mira: 0, normal: new THREE.Vector3(0, 1, 0) };
    const c = cosas[donde];
    if (!c) return null;
    const punto = c.punto.clone();
    // En la grieta: metido, con la cabeza hacia la boca (hacia el sur, la cámara).
    if (donde === 'grieta') {
      punto.add(new THREE.Vector3(0.02, -0.25, -0.05 - indice * 0.28));
      return { punto, mira: Math.PI, normal: new THREE.Vector3(0, 1, 0) };
    }
    // En las demás: sobre la cara, mirando hacia donde baja la cara (o al sur si es plana).
    const plano = new THREE.Vector3(c.normal.x, 0, c.normal.z);
    const mira = plano.lengthSq() > 0.01 ? Math.atan2(-plano.x, -plano.z) : Math.PI;
    return { punto, mira, normal: c.normal.clone() };
  }

  function actualizar(d, dt) {
    const porCosa = {};
    for (const ente of d.entes || []) {
      const l = lagartos[ente.nombre];
      if (!l) continue;
      const indice = porCosa[ente.donde] = (porCosa[ente.donde] ?? -1) + 1;
      const destino = lugarEn(ente.donde, indice);
      if (!destino) continue;
      if (l.donde === null) {
        l.posicion.copy(destino.punto);
        l.mira = destino.mira;
      } else if (ente.donde !== l.donde || !l.destino || l.destino.punto.distanceTo(destino.punto) > 0.01) {
        const largo = l.posicion.distanceTo(destino.punto);
        l.camino = { desde: l.posicion.clone(), hasta: destino.punto.clone(), t: 0, dura: Math.max(0.4, largo / l.e.velocidad) };
      }
      l.donde = ente.donde;
      l.destino = destino;
      l.ente = ente;
    }

    for (const l of Object.values(lagartos)) {
      if (!l.ente) continue;
      l.t += dt;
      let andando = false;
      if (l.camino) {
        const c = l.camino;
        c.t = Math.min(1, c.t + dt / c.dura);
        const s = c.t * c.t * (3 - 2 * c.t);
        l.posicion.lerpVectors(c.desde, c.hasta, s);
        // Un arco: sube por encima de las piedras en medio del camino.
        l.posicion.y += Math.sin(Math.PI * s) * (0.25 + 0.15 * c.desde.distanceTo(c.hasta));
        const dir = c.hasta.clone().sub(c.desde);
        if (dir.lengthSq() > 1e-4) l.mira = Math.atan2(-dir.x, -dir.z);
        andando = c.t < 1;
        if (!andando) { l.camino = null; l.mira = l.destino.mira; }
      }
      const g = l.grupo;
      g.visible = !(l.ente.donde === 'fuera' && !andando);
      g.position.copy(l.posicion);
      g.rotation.set(0, l.mira, 0);

      // La postura: con frío, pegado; con calor, alzado sobre las patas.
      const tibio = THREE.MathUtils.smoothstep(l.ente.calor, l.e.frio, l.e.calor);
      let alzado = THREE.MathUtils.lerp(-0.25, 0.5, tibio) * l.e.alto;
      let cabeceo = 0;
      let inflado = 1;
      const despliega = l.ente.hace === 'despliega';
      if (despliega) {
        if (l.nombre === 'espinoso') {
          // Tandas de lagartijas: subir y bajar con las patas, con pausas.
          const fase = l.t % 2.4;
          alzado += fase < 1.4 ? Math.max(0, Math.sin(fase * Math.PI * 2.2)) * l.e.alto * 1.2 : 0;
        } else {
          inflado = 1.18;
          alzado += l.e.alto * 0.5;
          cabeceo = Math.max(0, Math.sin(l.t * Math.PI * 1.6)) * 0.35;
        }
      }
      if (andando) alzado = 0.1 * l.e.alto + Math.abs(Math.sin(l.t * 18)) * 0.004;
      if (l.ente.hace === 'se_resguarda') alzado = -0.3 * l.e.alto;
      l.tronco.position.y = l.e.alto * 0.5 + alzado;
      l.cabeza.position.y = l.e.alto * 0.6 + alzado * 1.2;
      l.cabeza.rotation.x = cabeceo;
      l.cola.position.y = l.e.alto * 0.3 + alzado * 0.4;
      l.tronco.scale.x = (l.e.ancho / 2) * inflado;
      l.tronco.scale.y = (l.e.alto / 2) * inflado;
      // Las patas: un vaivén en diagonal al caminar.
      l.patas.forEach((p, i) => {
        const diagonal = (i === 0 || i === 3) ? 1 : -1;
        p.position.z = (i < 2 ? -1 : 1) * l.e.largo * 0.13 + (andando ? diagonal * Math.sin(l.t * 14) * l.e.largo * 0.05 : 0);
        p.position.y = l.e.alto * 0.2 + alzado * 0.3;
      });
      if (l.azul) {
        l.azul.visible = despliega;
        l.azul.position.y = l.e.alto * 0.25 + alzado;
        // Con frío, oscuro; con calor, claro (El desierto de Sonora, fuente [34]).
        const claro = 0.55 + 0.45 * tibio;
        l.tronco.material.color.set(l.e.colores.tronco).multiplyScalar(claro);
        l.cabeza.material.color.set(l.e.colores.cabeza).multiplyScalar(claro);
        l.cola.material.color.set(l.e.colores.cola).multiplyScalar(claro);
      }
    }
  }

  return { actualizar, lagartos };
}
