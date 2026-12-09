// De dónde salen los datos del Demo 2: la simulación (demos/demo-02/sim, puerto 8127) o, si no
// responde, un cielo fijo con el sol de Tucson y sin lagartos.
//
// Con la simulación, la vista escucha /flujo y lleva su propio reloj entre mensaje y mensaje,
// para que el sol se mueva suave. Lo de las cosas y los entes se toma tal cual llega.

import { diaDelAno, solEn } from './sol.js';

function leerMomento(texto) {
  const [fecha, hora] = texto.split('T');
  const [h, m, s] = hora.split(':').map(Number);
  return { fecha, minuto: h * 60 + m + (s || 0) / 60 };
}

async function responde(base) {
  try {
    const r = await fetch(`${base}/estado`, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function crearFuente(parametros, reloj) {
  const base = (parametros.get('sim') || `${location.protocol}//${location.hostname}:8127`).replace(/\/$/, '');
  const conSim = parametros.get('fuente') !== 'ejemplo' && await responde(base);
  const fijo = {
    nubes: Number(parametros.get('nubes') ?? 0.15),
    viento_fuerza: Number(parametros.get('viento') ?? 8),
  };

  if (!conSim) {
    const fecha = parametros.get('fecha') || '2026-07-20';
    const dia = diaDelAno(fecha);
    return {
      tipo: 'ejemplo',
      fecha: () => fecha,
      ocupada: () => false,
      datos(minuto) {
        const s = solEn(dia, minuto);
        return { minuto, sol_altura: s.altura, sol_rumbo: s.rumbo, nubes: fijo.nubes, lluvia: 0,
          viento_fuerza: fijo.viento_fuerza, viento_rumbo: 200, rayos: 'no', lluvia_cerca: [], cosas: [], entes: [] };
      },
      orden() {},
    };
  }

  let ultimo = null; // los últimos datos de la simulación
  let fecha;
  let pendientes = 0;

  function seguir(mensaje) {
    if (mensaje.datos) ultimo = mensaje.datos;
    const r = mensaje.reloj;
    const s = leerMomento(r.momento_exacto);
    reloj.pausado = r.pausado;
    reloj.ritmo = r.ritmo;
    const diferencia = s.minuto - reloj.minuto;
    if (s.fecha !== fecha || Math.abs(diferencia) > 2 + r.ritmo / 60) reloj.minuto = s.minuto;
    else reloj.minuto += diferencia * 0.3;
    fecha = s.fecha;
  }

  async function orden(cuerpo) {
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
  const flujo = new EventSource(`${base}/flujo?cada=250`);
  flujo.onmessage = (e) => seguir(JSON.parse(e.data));

  return {
    tipo: 'sim',
    fecha: () => fecha,
    ocupada: () => pendientes > 0,
    // El sol, de la cuenta de Tucson con el reloj de la vista (suave); lo demás, de la simulación.
    datos(minuto) {
      const s = solEn(diaDelAno(fecha), minuto);
      return { ...ultimo, minuto, sol_altura: s.altura, sol_rumbo: s.rumbo };
    },
    orden,
  };
}
