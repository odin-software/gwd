// Los lagartos en la escena (V-0014): los de esqueleto de lagarto.js, movidos por los datos de la
// simulación. Cómo se lee cada dato:
//   donde  -> en qué cosa está. Si cambia, camina hasta allá por la superficie (el recorrido lo
//             pinta la vista: en la simulación, pasar de un sitio a otro no toma tiempo).
//   hace   -> despliega: el espinoso hace lagartijas y enseña el azul; el chuckwalla se infla,
//             se alza y cabecea. come: sale del cuadro. se_resguarda: metido y pegado.
//   calor  -> con frío, pegado a la piedra (y el espinoso oscuro); a gusto, la panza contra la
//             piedra; pasado el gusto, alzado sobre las patas.

import * as THREE from 'three';
import { crearLagarto, crearSuperficie } from './lagarto.js';

// El calor de cada especie, en °C: el mismo de la simulación (demos/demo-02/sim/config/entes.json,
// no_andar_frio y a_gusto). La vista solo lo usa para la postura.
const CALOR = {
  chuckwalla: { frio: 34, gusto: [34, 39] },
  espinoso: { frio: 29, gusto: [29, 35] },
};

// De °C a la escala de la postura de lagarto.js: 0 a 0.4 con frío, 0.4 a 0.7 a gusto, 0.7 a 1
// pasado el gusto (hasta 4 °C de más).
function calor01(especie, c) {
  const { frio, gusto } = CALOR[especie];
  if (c < frio) return 0.4 * THREE.MathUtils.clamp((c - (frio - 8)) / 8, 0, 1);
  if (c <= gusto[1]) return 0.4 + 0.3 * (c - gusto[0]) / (gusto[1] - gusto[0]);
  return 0.7 + 0.3 * THREE.MathUtils.clamp((c - gusto[1]) / 4, 0, 1);
}

// Hacia dónde mira cada uno en cada cosa (brújula): de lado a la cámara.
const PERFIL = { 'piedra-buena': 115, 'piedra-peor': 295, sombra: 115 };

// Dónde se va a comer: fuera del cuadro, detrás de las piedras.
const FUERA = new THREE.Vector3(1.6, 0, -6);

export function crearLagartos(escena, partes) {
  const { cosas } = partes;
  // La grieta es un hueco: adentro, el piso y no el lomo de las piedras.
  const g = cosas.grieta.punto;
  // El hueco sigue la ranura, de la boca hacia adentro (al revés de donde mira la grieta):
  // si no, la cola queda fuera del hueco, se apoya en el lomo del bloque y el lagarto se para.
  const boca = THREE.MathUtils.degToRad(cosas.grieta.mira);
  const huecos = [0, 0.15, 0.3, 0.45].map((adentro) => ({
    x: g.x - Math.sin(boca) * adentro, z: g.z + Math.cos(boca) * adentro, radio: 0.14, techo: 0.12, // adentro se pisa el suelo, no las paredes de los bloques
  }));
  const superficie = crearSuperficie(partes.alturaDelTerreno, partes.rocas, huecos);
  const lagartos = {};
  for (const especie of Object.keys(CALOR)) {
    const l = crearLagarto(especie, superficie);
    l.objeto.visible = false;
    escena.add(l.objeto);
    lagartos[especie] = { especie, l, donde: null, meta: null, ente: null };
  }

  // Dónde se pone la nuca y hacia dónde mira (rumbo: 0 al norte, -Z). Si hay dos en la grieta,
  // el segundo más adentro.
  function lugarEn(donde, indice, especie) {
    if (donde === 'fuera') return { x: FUERA.x, z: FUERA.z, rumbo: 0 };
    const c = cosas[donde];
    if (!c) return null;
    if (donde === 'grieta') {
      // La boca da a donde mira la grieta (hacia la cámara). El chuckwalla deja la cabeza afuera
      // (V-0014); el que entra segundo queda más adentro. Adentro es al revés de la boca.
      const adentro = indice * 0.2 + (especie === 'chuckwalla' ? 0 : 0.08) - 0.12;
      const boca = THREE.MathUtils.degToRad(c.mira);
      return { x: c.punto.x - Math.sin(boca) * adentro, z: c.punto.z + Math.cos(boca) * adentro, rumbo: -boca };
    }
    // En una cara o en el suelo: de lado a la cámara, para que se lea la silueta (de frente, un
    // lagarto es una mancha). La cámara mira a 25°; de lado es a 115° (la cabeza a la derecha) o
    // a 295° (a la izquierda). Rumbo de brújula b -> rumbo de lagarto.js: -b.
    const rumbo = -THREE.MathUtils.degToRad(PERFIL[donde] ?? 115);
    const largo = lagartos[especie].l.especie.largo * 0.2;
    return { x: c.punto.x - Math.sin(rumbo) * largo, z: c.punto.z - Math.cos(rumbo) * largo, rumbo };
  }

  function actualizar(d, dt) {
    const porCosa = {};
    for (const ente of d.entes || []) {
      const x = lagartos[ente.nombre];
      if (!x) continue;
      const indice = porCosa[ente.donde] = (porCosa[ente.donde] ?? -1) + 1;
      const meta = lugarEn(ente.donde, indice, ente.nombre);
      if (!meta) continue;
      if (x.donde === null) {
        // La primera vez, ya está ahí.
        x.l.colocar(meta.x, meta.z, meta.rumbo);
      } else if (ente.donde !== x.donde || Math.hypot(meta.x - x.meta.x, meta.z - x.meta.z) > 0.02) {
        // Camina: llega por detrás de la meta, así queda mirando hacia donde debe.
        const atras = 0.12;
        x.l.ir([
          { x: meta.x + Math.sin(meta.rumbo) * atras, z: meta.z + Math.cos(meta.rumbo) * atras },
          { x: meta.x, z: meta.z },
        ]);
      }
      x.donde = ente.donde;
      x.meta = meta;
      x.ente = ente;
    }

    for (const x of Object.values(lagartos)) {
      if (!x.ente) continue;
      x.l.estado.calor = calor01(x.especie, x.ente.calor);
      x.l.estado.hace = x.ente.hace;
      x.l.actualizar(dt);
      // Fuera del cuadro, cuando ya llegó, no se dibuja.
      x.l.objeto.visible = !(x.donde === 'fuera' && !x.l.andando);
    }
  }

  return { actualizar, lagartos };
}
