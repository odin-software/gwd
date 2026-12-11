// Los días de Santo Domingo que saca la simulación de GWD (D-0033, A-0005, encargo a-0006).
//
// Al construir la página se escribe un archivo por día en dias/demo-01/dia/AAAA-MM-DD.csv: el mismo CSV que
// da /dia, con las columnas del contrato del Demo 1, cada 10 minutos, y la fecha y la hora de
// Santo Domingo. La página baja el día que le toca y va de una fila a la siguiente en línea recta.
//
// Si falta el día pedido, no se inventa: se usa el más cercano que haya, con su misma hora.
// Si no hay ningún día (la página sin construir, o pnpm dev sin sacar los días), el cielo queda
// despejado y en calma, con el sol de la cuenta, y se avisa en la consola.

// ruta: la carpeta de una serie, desde la raíz del sitio (p. ej. 'dias/demo-01/dia/', a-0008).
const CERCA = 7; // días hacia cada lado en que se busca el más cercano

const dosCifras = (n) => String(n).padStart(2, '0');
const comoFecha = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${dosCifras(d.getUTCMonth() + 1)}-${dosCifras(d.getUTCDate())}`;
};
const DIA = 86400000;

function leer(texto) {
  const [cabeza, ...lineas] = texto.trim().split('\n');
  const nombres = cabeza.split(',');
  const filas = lineas.map((l) => {
    const v = l.split(',');
    const f = {};
    nombres.forEach((n, i) => { f[n] = n === 'momento' ? v[i] : Number(v[i]); });
    const [h, m] = f.momento.split('T')[1].split(':').map(Number);
    f.minuto = h * 60 + m;
    return f;
  });
  return filas.length ? filas : null;
}

async function bajar(BASE, fecha) {
  try {
    const r = await fetch(`${BASE}${fecha}.csv`);
    if (!r.ok) return null;
    const t = await r.text();
    // pnpm dev contesta con la página cuando el archivo no existe.
    return t.startsWith('momento,') ? leer(t) : null;
  } catch {
    return null;
  }
}

const mezcla = (a, b, t) => a + (b - a) * t;
// Para los rumbos: por el lado corto del círculo.
const mezclaRumbo = (a, b, t) => (a + ((((b - a) % 360) + 540) % 360 - 180) * t + 360) % 360;

export function crearDias(utcOffset, ruta) {
  const BASE = `${import.meta.env.BASE_URL}${ruta}`;
  const dias = new Map(); // fecha -> filas | null (no está) | Promise
  let ninguno = false; // ya se buscó y no hay ni uno
  const avisado = new Set();

  function pedir(fecha) {
    if (!dias.has(fecha)) dias.set(fecha, bajar(BASE, fecha).then((f) => { dias.set(fecha, f); return f; }));
    return dias.get(fecha);
  }
  const listo = (fecha) => { const f = dias.get(fecha); return f && !(f instanceof Promise) ? f : undefined; };

  // El día que se usa para una fecha: ella misma o la más cercana que haya.
  const usado = new Map(); // fecha pedida -> fecha usada | null
  function buscar(fecha) {
    if (usado.has(fecha)) return;
    usado.set(fecha, undefined);
    (async () => {
      if (await pedir(fecha)) { usado.set(fecha, fecha); return; }
      const ms = Date.parse(`${fecha}T00:00:00Z`);
      for (let k = 1; k <= CERCA; k++) {
        for (const s of [-1, 1]) {
          const otra = comoFecha(ms + s * k * DIA);
          if (await pedir(otra)) {
            usado.set(fecha, otra);
            if (!avisado.has(fecha)) { avisado.add(fecha); console.info(`Sin el día ${fecha}: se usa ${otra}, el más cercano.`); }
            return;
          }
        }
      }
      usado.set(fecha, null);
      ninguno = true;
      console.warn(`No hay días de la simulación cerca de ${fecha} (dias/AAAA-MM-DD.csv): el cielo queda despejado.`);
    })();
  }

  // Los datos del contrato en ese instante, o null si todavía no han llegado.
  // { ...fila, sinDatos } con sinDatos = true cuando no hay ningún día.
  function en(date) {
    const local = date.getTime() + utcOffset * 3600000;
    const fecha = comoFecha(local);
    const minuto = (local - Date.parse(`${fecha}T00:00:00Z`)) / 60000;
    buscar(fecha);
    const u = usado.get(fecha);
    if (u === null) return { sinDatos: true };
    if (u === undefined) return ninguno ? { sinDatos: true } : null;
    const filas = listo(u);
    const paso = filas.length > 1 ? filas[1].minuto - filas[0].minuto : 10;
    const i = Math.min(filas.length - 1, Math.floor(minuto / paso));
    const a = filas[i];
    // La fila siguiente: la de este día o la primera del siguiente (si ya está).
    let b = filas[i + 1];
    if (!b) {
      const manana = comoFecha(Date.parse(`${u}T00:00:00Z`) + DIA);
      pedir(manana);
      b = listo(manana)?.[0] ?? a;
    }
    const t = Math.min(1, Math.max(0, (minuto - a.minuto) / paso));
    // Se pide el día siguiente con tiempo, para la medianoche.
    if (minuto > 23 * 60) pedir(comoFecha(local + DIA));
    return {
      momento: a.momento,
      sol_altura: mezcla(a.sol_altura, b.sol_altura, t),
      sol_rumbo: mezclaRumbo(a.sol_rumbo, b.sol_rumbo, t),
      lluvia: mezcla(a.lluvia, b.lluvia, t),
      nubes: mezcla(a.nubes, b.nubes, t),
      temperatura: mezcla(a.temperatura, b.temperatura, t),
      viento_fuerza: mezcla(a.viento_fuerza, b.viento_fuerza, t),
      viento_rumbo: mezclaRumbo(a.viento_rumbo, b.viento_rumbo, t),
      mojado: mezcla(a.mojado ?? 0, b.mojado ?? 0, t),
      dia: u,
      sinDatos: false,
    };
  }

  return { en };
}
