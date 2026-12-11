// De dónde salen los datos del Demo 2:
//   ?fuente=sim      la simulación (demos/demo-02/sim, puerto 8127), en vivo.
//   ?fuente=dias     los días que la simulación dejó en archivos (/dias/demo-02/<serie>/AAAA-MM-DD.csv,
//                    A-0007, encargo a-0008): para mirar el demo sin simulación, como en gwd.systems.
//                    Lleva su propio reloj; las órdenes solo lo mueven a él. ?dias=<url> los busca en otro lado.
//   ?fuente=ejemplo  un cielo fijo con el sol de Tucson y sin lagartos.
//   sin nada: en la máquina, la simulación si responde y si no el ejemplo; publicada (fuera de
//   localhost y de Tailscale), los días.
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

// En la máquina de quien trabaja (o por Tailscale) hay simulación; publicada, no.
const enLaMaquina = /^(localhost|127\.|100\.)|\.ts\.net$/.test(location.hostname);

export async function crearFuente(parametros, reloj) {
  const pedida = parametros.get('fuente');
  if (pedida === 'dias' || (!pedida && !enLaMaquina)) {
    const dias = await fuenteDeDias(parametros, reloj);
    if (dias) return dias;
  }
  const base = (parametros.get('sim') || `${location.protocol}//${location.hostname}:8127`).replace(/\/$/, '');
  const conSim = pedida !== 'ejemplo' && pedida !== 'dias' && enLaMaquina && await responde(base);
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
  let anterior = null; // los de antes, para pasar de unos a otros sin saltos
  let fecha;
  let pendientes = 0;

  function seguir(mensaje) {
    if (mensaje.datos) {
      if (ultimo && mensaje.datos.momento !== ultimo.momento) anterior = ultimo;
      ultimo = mensaje.datos;
    }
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

// --- Los días guardados (?fuente=dias). Cada fecha son cuatro archivos, iguales a lo que dan
// /dia, /dia-cerca, /dia-cosas y /dia-entes: el cielo cada 10 minutos (sale para cualquier fecha) y,
// en la temporada (abril a septiembre), la lluvia de lejos, las cosas y los entes.

const DIA_MS = 86400000;
const sumarDias = (fecha, n) => new Date(Date.parse(`${fecha}T00:00:00Z`) + n * DIA_MS).toISOString().slice(0, 10);
const aMinuto = (momento) => { const [h, m] = momento.split('T')[1].split(':').map(Number); return h * 60 + m; };

async function csv(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const t = await r.text();
    if (!t.startsWith('momento,')) return null; // un servidor de desarrollo contesta con la página
    const [cabeza, ...lineas] = t.trim().split(/\r?\n/);
    const nombres = cabeza.split(',');
    return lineas.map((l) => { const v = l.split(','); const f = {}; nombres.forEach((n, i) => { f[n] = v[i]; }); return f; });
  } catch {
    return null;
  }
}
const porMinuto = (filas, convertir) => {
  const m = new Map();
  for (const f of filas || []) { const k = aMinuto(f.momento); if (!m.has(k)) m.set(k, []); m.get(k).push(convertir(f)); }
  return m;
};
const NUMEROS = ['sol_altura', 'sol_rumbo', 'lluvia', 'nubes', 'temperatura', 'viento_fuerza', 'viento_rumbo'];

async function bajarDia(base, fecha) {
  // Primero el cielo: si no está, la fecha no está, y no se piden las otras tres.
  const dia = await csv(`${base}/dia/${fecha}.csv`);
  if (!dia || !dia.length) return null;
  const [cerca, cosas, entes] = await Promise.all(['dia-cerca', 'dia-cosas', 'dia-entes'].map((s) => csv(`${base}/${s}/${fecha}.csv`)));
  const filas = dia.map((f) => { const x = { momento: f.momento, minuto: aMinuto(f.momento), rayos: f.rayos || 'no' }; for (const n of NUMEROS) x[n] = Number(f[n]); return x; });
  return {
    filas,
    paso: filas.length > 1 ? filas[1].minuto - filas[0].minuto : 10,
    cerca: porMinuto(cerca, (f) => ({ rumbo: Number(f.rumbo), distancia: Number(f.distancia), fuerza: Number(f.fuerza) })),
    cosas: porMinuto(cosas, (f) => ({ nombre: f.nombre, sol: Number(f.sol), calor: Number(f.calor), caben: Number(f.caben), entes: f.entes ? f.entes.split(';') : [] })),
    entes: porMinuto(entes, (f) => ({ nombre: f.nombre, donde: f.donde, hace: f.hace, ante: f.ante || '', calor: Number(f.calor), manda: f.manda })),
  };
}

const mezcla = (a, b, t) => a + (b - a) * t;
const mezclaRumbo = (a, b, t) => (a + ((((b - a) % 360) + 540) % 360 - 180) * t + 360) % 360;

// La lluvia de lejos entre dos tomas: cada aguacero va hacia el más cercano de la toma siguiente;
// el que no tiene pareja se apaga o nace en ese tramo (como la vista del Demo 1).
function lluviaEntre(antes, despues, t) {
  const plano = (a) => { const r = (a.rumbo * Math.PI) / 180; return { x: Math.sin(r) * a.distancia, z: -Math.cos(r) * a.distancia, fuerza: a.fuerza }; };
  const A = antes.map(plano), B = despues.map(plano), usados = new Set(), out = [];
  for (const a of A) {
    let mejor = -1, dMejor = 6; // km: más lejos que eso no es el mismo aguacero
    B.forEach((b, i) => { const d = Math.hypot(a.x - b.x, a.z - b.z); if (!usados.has(i) && d < dMejor) { dMejor = d; mejor = i; } });
    if (mejor >= 0) { usados.add(mejor); const b = B[mejor]; out.push({ x: mezcla(a.x, b.x, t), z: mezcla(a.z, b.z, t), fuerza: mezcla(a.fuerza, b.fuerza, t) }); }
    else out.push({ ...a, fuerza: a.fuerza * (1 - t) });
  }
  B.forEach((b, i) => { if (!usados.has(i)) out.push({ ...b, fuerza: b.fuerza * t }); });
  return out.filter((a) => a.fuerza > 0.01).map((a) => ({
    rumbo: ((Math.atan2(a.x, -a.z) * 180) / Math.PI + 360) % 360, distancia: Math.hypot(a.x, a.z), fuerza: a.fuerza,
  }));
}

async function fuenteDeDias(parametros, reloj) {
  const base = (parametros.get('dias') || new URL('/dias/demo-02', location.href).href).replace(/\/$/, '');
  const dias = new Map();
  const pedir = (f) => { if (!dias.has(f)) dias.set(f, bajarDia(base, f).then((d) => { dias.set(f, d); return d; })); return dias.get(f); };
  const listo = (f) => { const d = dias.get(f); return d && !(d instanceof Promise) ? d : null; };

  // La fecha de Tucson ahora (siempre siete horas detrás de la hora universal), o la de ?fecha.
  const hoy = new Date(Date.now() - 7 * 3600000).toISOString().slice(0, 10);
  const pedida = parametros.get('fecha') || hoy;
  // Si falta, la más cercana que haya (hasta 7 días hacia cada lado); no se inventa.
  let fecha = null;
  for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6, -7, 7]) {
    if (await pedir(sumarDias(pedida, k))) { fecha = sumarDias(pedida, k); break; }
  }
  if (!fecha) { console.warn(`No hay días guardados cerca de ${pedida} en ${base}`); return null; }
  if (fecha !== pedida) console.info(`Sin el día ${pedida}: se usa ${fecha}, el más cercano.`);
  pedir(sumarDias(fecha, 1));
  let minutoAntes = reloj.minuto;
  let pendientes = 0;

  return {
    tipo: 'dias',
    fecha: () => fecha,
    ocupada: () => pendientes > 0,
    datos(minuto) {
      // A medianoche (el reloj da la vuelta), al día siguiente si ya llegó.
      if (minuto < minutoAntes - 720) {
        const siguiente = sumarDias(fecha, 1);
        if (listo(siguiente)) { fecha = siguiente; pedir(sumarDias(fecha, 1)); }
      }
      minutoAntes = minuto;
      const d = listo(fecha);
      const i = Math.min(d.filas.length - 1, Math.floor(minuto / d.paso));
      const a = d.filas[i];
      const b = d.filas[i + 1] ?? listo(sumarDias(fecha, 1))?.filas[0] ?? a;
      const t = Math.min(1, Math.max(0, (minuto - a.minuto) / d.paso));
      const s = solEn(diaDelAno(fecha), minuto);
      return {
        momento: a.momento, minuto, sol_altura: s.altura, sol_rumbo: s.rumbo,
        lluvia: mezcla(a.lluvia, b.lluvia, t), nubes: mezcla(a.nubes, b.nubes, t),
        temperatura: mezcla(a.temperatura, b.temperatura, t),
        viento_fuerza: mezcla(a.viento_fuerza, b.viento_fuerza, t), viento_rumbo: mezclaRumbo(a.viento_rumbo, b.viento_rumbo, t),
        rayos: a.rayos,
        lluvia_cerca: lluviaEntre(d.cerca.get(a.minuto) || [], d.cerca.get(a.minuto + d.paso) || [], t),
        // Lo de las cosas y los entes cambia de toma en toma, como llega de la simulación.
        cosas: d.cosas.get(a.minuto) || [], entes: d.entes.get(a.minuto) || [],
      };
    },
    // Las órdenes del taller mueven solo el reloj de quien mira.
    async orden(cuerpo) {
      if (cuerpo.orden === 'pausar') reloj.pausado = true;
      else if (cuerpo.orden === 'seguir') reloj.pausado = false;
      else if (cuerpo.orden === 'ritmo') { reloj.ritmo = cuerpo.valor; reloj.pausado = false; }
      else if (cuerpo.orden === 'ir_a') {
        const [f] = cuerpo.momento.split('T');
        pendientes++;
        try {
          if (await pedir(f)) { fecha = f; reloj.minuto = minutoAntes = aMinuto(cuerpo.momento); pedir(sumarDias(f, 1)); }
          else console.warn(`No hay días guardados para ${f}`);
        } finally { pendientes--; }
      }
    },
  };
}
