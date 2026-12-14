// De dónde salen los datos del Demo 2: el Demo 2 vivo, servido por gwd en /demos/demo-2/
// (D-0034, a-0012). Las rutas son relativas a la página.
//
// La vista escucha `flujo` y lleva su propio reloj entre mensaje y mensaje, para que el sol se
// mueva suave. Lo de las cosas y los entes se toma tal cual llega. Las órdenes (`orden`) solo
// existen con `gwd -local` (window.GWD_LOCAL); en público no hay ninguna.

import { flujoVisible } from '/motor/vista/flujo.js';
import { diaDelAno, solEn } from './sol.js';

function leerMomento(texto) {
  const [fecha, hora] = texto.split('T');
  const [h, m, s] = hora.split(':').map(Number);
  return { fecha, minuto: h * 60 + m + (s || 0) / 60 };
}

export async function crearFuente(reloj, alRetomar) {
  const base = new URL('.', location.href).href.replace(/\/$/, '');
  const local = window.GWD_LOCAL === true;
  let ultimo = null; // los últimos datos de la simulación
  let anterior = null; // los de antes, para pasar de unos a otros sin saltos
  let fecha;
  let pendientes = 0;

  function seguir(mensaje, primero = false) {
    // El primer mensaje ya tiene la hora actual. No interpolar desde la pestaña oculta.
    if (primero) {
      anterior = null;
      alRetomar?.();
    }
    if (mensaje.datos) {
      if (!primero && ultimo && mensaje.datos.momento !== ultimo.momento) anterior = ultimo;
      ultimo = mensaje.datos;
    }
    const r = mensaje.reloj;
    const s = leerMomento(r.momento_exacto);
    reloj.pausado = r.pausado;
    reloj.ritmo = r.ritmo;
    const diferencia = s.minuto - reloj.minuto;
    if (primero || s.fecha !== fecha || Math.abs(diferencia) > 2 + r.ritmo / 60) reloj.minuto = s.minuto;
    else reloj.minuto += diferencia * 0.3;
    fecha = s.fecha;
  }

  async function orden(cuerpo) {
    if (!local) return; // en público no hay órdenes
    pendientes++;
    try {
      const r = await fetch(`${base}/orden`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo),
      });
      if (r.ok) seguir(await r.json());
      else console.warn('La simulación no aceptó la orden', cuerpo, await r.text());
    } finally {
      pendientes--;
    }
  }

  seguir(await (await fetch(`${base}/estado`)).json());
  flujoVisible(`${base}/flujo?cada=250`, seguir);

  return {
    local,
    fecha: () => fecha,
    ocupada: () => pendientes > 0,
    // El sol, de la cuenta de Tucson con el reloj de la vista (suave); lo demás, de la simulación.
    // Las nubes, la lluvia y el viento llegan minuto a minuto: la vista va de un dato al
    // siguiente en ese minuto, como el Demo 1 entre renglón y renglón. Sin esto, cada minuto la
    // capa de nubes cambia de golpe (una tormenta sube varios mm/h de un minuto a otro). Va un
    // dato detrás de la simulación; tras un salto (ir_a) no se mezcla.
    datos(minuto) {
      const s = solEn(diaDelAno(fecha), minuto);
      const d = { ...ultimo, minuto, sol_altura: s.altura, sol_rumbo: s.rumbo };
      if (anterior) {
        const enMinutos = (m) => Date.parse(`${m}:00Z`) / 60000;
        const a = enMinutos(anterior.momento), u = enMinutos(ultimo.momento);
        const ahora = Date.parse(`${fecha}T00:00:00Z`) / 60000 + minuto;
        if (u > a && u - a <= 30) {
          const t = Math.min(1, Math.max(0, (ahora - u) / (u - a)));
          for (const k of ['nubes', 'lluvia', 'viento_fuerza']) {
            if (typeof ultimo[k] === 'number' && typeof anterior[k] === 'number') d[k] = anterior[k] + (ultimo[k] - anterior[k]) * t;
          }
        }
      }
      return d;
    },
    orden,
  };
}
