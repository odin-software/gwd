// De dónde salen los datos: la simulación o el día de ejemplo (encargo m-0008).
//
// Con la simulación, la vista pide días enteros (`/dia` y `/dia-cerca`) y los interpola
// igual que el día de ejemplo: así se mueve suave entre un dato y el siguiente, y una fecha
// da siempre el mismo día (D-0020). El flujo (`/flujo`) solo trae el reloj: qué momento es,
// si está en pausa y a qué ritmo. La vista lleva su propio reloj entre mensaje y mensaje y
// lo corrige con cada uno. Las órdenes del taller van por `POST /orden`.
//
// Cuál se usa:
//   ?fuente=sim       la simulación, en el mismo servidor que sirve la vista (puerto 8124)
//   ?fuente=sim&sim=http://127.0.0.1:8124   la simulación en otro servidor
//   ?fuente=ejemplo   el día de ejemplo del contrato
//   sin nada: la simulación si responde; si no, el día de ejemplo.

import { cargarDiaDeEjemplo, cargarLluviaCerca, datosEn, lluviaCercaEn } from './datos.js';

const PASO = 5; // minutos entre renglón y renglón de los días que se piden

function sumarDias(fecha, n) {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function respondeLaSimulacion(base) {
  try {
    const r = await fetch(`${base}/estado`, { signal: AbortSignal.timeout(1500) });
    return r.ok && (await r.json()).datos !== undefined;
  } catch {
    return false;
  }
}

async function fuenteDeEjemplo(reloj) {
  const dia = await cargarDiaDeEjemplo('../contrato/dia-de-ejemplo.csv');
  const cerca = await cargarLluviaCerca('../contrato/dia-de-ejemplo-lluvia-cerca.csv');
  return {
    tipo: 'ejemplo',
    ocupada: () => false,
    fecha: () => dia.fecha,
    datos: (minuto) => datosEn(dia, minuto),
    lluviaCerca: (minuto) => lluviaCercaEn(cerca, minuto, 10),
    avanzarDia() {},             // hay un solo día: da la vuelta
    pausar(p) { reloj.pausado = p; },
    ritmo(v) { reloj.ritmo = v; },
    irA(fecha, minuto) { reloj.minuto = minuto; },
  };
}

async function fuenteDeSimulacion(base, reloj) {
  const dias = new Map(); // fecha → { dia, cerca }, o la promesa de cargarlo
  function cargar(fecha) {
    if (!dias.has(fecha)) {
      const promesa = Promise.all([
        cargarDiaDeEjemplo(`${base}/dia?fecha=${fecha}&paso=${PASO}`),
        cargarLluviaCerca(`${base}/dia-cerca?fecha=${fecha}&paso=${PASO}`),
      ]).then(([dia, cerca]) => { dias.set(fecha, { dia, cerca }); return dias.get(fecha); });
      dias.set(fecha, promesa);
      promesa.catch(() => dias.delete(fecha));
    }
    return dias.get(fecha);
  }
  const listo = (fecha) => { const x = dias.get(fecha); return x && !(x instanceof Promise) ? x : null; };

  function leerReloj(r) {
    const [fecha, hora] = r.momento_exacto.split('T');
    const [h, m, s] = hora.split(':').map(Number);
    return { fecha, minuto: h * 60 + m + s / 60, pausado: r.pausado, ritmo: r.ritmo };
  }

  let fecha;
  // El reloj de la simulación manda. Si la vista se separó poco, se acerca de a poco
  // (que no salte); si se separó mucho (un salto, una pausa larga), va directo.
  async function seguirReloj(r) {
    const s = leerReloj(r);
    reloj.pausado = s.pausado;
    reloj.ritmo = s.ritmo;
    if (s.fecha !== fecha) {
      await cargar(s.fecha);
      fecha = s.fecha;
      reloj.minuto = s.minuto;
    } else {
      const diferencia = s.minuto - reloj.minuto;
      if (Math.abs(diferencia) > 2 + s.ritmo / 60) reloj.minuto = s.minuto;
      else reloj.minuto += diferencia * 0.3;
    }
    cargar(sumarDias(fecha, 1)); // el día siguiente, antes de llegar
  }

  let pendientes = 0; // órdenes que todavía no se ven en la vista (un salto carga un día)
  async function orden(cuerpo) {
    pendientes++;
    try {
      const r = await fetch(`${base}/orden`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo),
      });
      if (r.ok) await seguirReloj((await r.json()).reloj);
      else console.warn('La simulación no aceptó la orden', cuerpo, await r.text());
    } finally {
      pendientes--;
    }
  }

  await seguirReloj((await (await fetch(`${base}/estado`)).json()).reloj);
  const flujo = new EventSource(`${base}/flujo?cada=1000`);
  flujo.onmessage = (e) => { seguirReloj(JSON.parse(e.data).reloj); };

  return {
    tipo: 'sim',
    ocupada: () => pendientes > 0,
    fecha: () => fecha,
    datos: (minuto) => {
      const d = datosEn(listo(fecha).dia, minuto);
      d.fecha = fecha;
      return d;
    },
    lluviaCerca: (minuto) => lluviaCercaEn(listo(fecha).cerca, minuto, PASO),
    // A medianoche, la vista pasa sola al día siguiente si ya lo tiene; el flujo lo confirma.
    avanzarDia() {
      const siguiente = sumarDias(fecha, 1);
      if (listo(siguiente)) fecha = siguiente;
    },
    pausar(p) { reloj.pausado = p; orden({ orden: p ? 'pausar' : 'seguir' }); },
    ritmo(v) { reloj.ritmo = v; orden({ orden: 'ritmo', valor: v }); },
    irA(f, minuto) {
      const m = Math.floor(minuto);
      const momento = `${f}T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      orden({ orden: 'ir_a', momento });
    },
  };
}

export async function crearFuente(parametros, reloj) {
  const pedida = parametros.get('fuente');
  const base = (parametros.get('sim') || new URL('..', location.href).href).replace(/\/$/, '');
  if (pedida !== 'ejemplo' && (pedida === 'sim' || await respondeLaSimulacion(base))) {
    return fuenteDeSimulacion(base, reloj);
  }
  return fuenteDeEjemplo(reloj);
}
