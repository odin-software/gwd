// Lee el día de ejemplo del contrato y da los ocho datos en cualquier minuto del día.
// Cuando exista la simulación, este archivo es lo único que cambia: la vista sigue
// pidiendo "los datos de este momento" y le da igual de dónde vienen.

const CAMPOS = ['sol_altura', 'sol_rumbo', 'lluvia', 'nubes', 'temperatura', 'viento_fuerza', 'viento_rumbo', 'mojado'];

export async function cargarDiaDeEjemplo(url) {
  return leerDia(await (await fetch(url)).text());
}

export function leerDia(texto) {
  // El archivo viene con finales de línea de Windows (\r\n): sin quitarlos, la última
  // columna se llama "viento_rumbo\r" y el viento sale NaN.
  const [cabeza, ...lineas] = texto.trim().split(/\r?\n/);
  const columnas = cabeza.split(',');
  const filas = lineas.map((linea) => {
    const v = linea.split(',');
    const fila = { momento: v[0] };
    columnas.slice(1).forEach((c, i) => { fila[c] = Number(v[i + 1]); });
    const [, hhmm] = v[0].split('T');
    const [h, m] = hhmm.split(':').map(Number);
    fila.minuto = h * 60 + m;
    return fila;
  });
  const fecha = filas[0].momento.split('T')[0];
  return { fecha, filas };
}

// Mezcla dos ángulos en grados por el camino corto.
function mezclarAngulo(a, b, t) {
  const d = ((b - a + 540) % 360) - 180;
  return (a + d * t + 360) % 360;
}

export function datosEn(dia, minuto) {
  const { filas } = dia;
  const m = ((minuto % 1440) + 1440) % 1440;
  let i = filas.findIndex((f) => f.minuto > m) - 1;
  if (i < 0) i = filas.length - 1;
  const a = filas[i];
  const b = filas[(i + 1) % filas.length];
  const tramo = ((b.minuto - a.minuto + 1440) % 1440) || 1440;
  const t = ((m - a.minuto + 1440) % 1440) / tramo;
  const d = { minuto: m, fecha: dia.fecha };
  for (const c of CAMPOS) {
    d[c] = (c === 'sol_rumbo' || c === 'viento_rumbo')
      ? mezclarAngulo(a[c], b[c], t)
      : a[c] + (b[c] - a[c]) * t;
  }
  return d;
}

// --- La lluvia que se ve y no cae aquí (contrato, versión 3): una lista de aguaceros,
// cada uno con rumbo (grados), distancia (km) y fuerza (mm/h). El archivo trae un renglón
// por aguacero y momento, cada diez minutos, sin nombre: entre dos momentos, cada aguacero
// se empareja con el más cercano del momento siguiente. El que no tiene pareja nace o se
// apaga en ese tramo.

export async function cargarLluviaCerca(url) {
  return leerLluviaCerca(await (await fetch(url)).text());
}

export function leerLluviaCerca(texto) {
  const [, ...lineas] = texto.trim().split(/\r?\n/);
  const porMinuto = new Map();
  for (const linea of lineas) {
    const [momento, rumbo, distancia, fuerza] = linea.split(',');
    const [h, m] = momento.split('T')[1].split(':').map(Number);
    const minuto = h * 60 + m;
    if (!porMinuto.has(minuto)) porMinuto.set(minuto, []);
    porMinuto.get(minuto).push({ rumbo: Number(rumbo), distancia: Number(distancia), fuerza: Number(fuerza) });
  }
  return porMinuto;
}

function aPlano(a) {
  const r = (a.rumbo * Math.PI) / 180;
  return { x: Math.sin(r) * a.distancia, z: -Math.cos(r) * a.distancia, fuerza: a.fuerza };
}

export function lluviaCercaEn(porMinuto, minuto, cada = 10) {
  const m = ((minuto % 1440) + 1440) % 1440;
  const m0 = Math.floor(m / cada) * cada;
  const t = (m - m0) / cada;
  const antes = (porMinuto.get(m0) || []).map(aPlano);
  const despues = (porMinuto.get((m0 + cada) % 1440) || []).map(aPlano);
  const usados = new Set();
  const salida = [];
  for (const a of antes) {
    let mejor = -1, dMejor = 6; // más de 6 km en diez minutos: no es el mismo
    despues.forEach((b, j) => {
      const dd = Math.hypot(a.x - b.x, a.z - b.z);
      if (!usados.has(j) && dd < dMejor) { mejor = j; dMejor = dd; }
    });
    if (mejor >= 0) {
      usados.add(mejor);
      const b = despues[mejor];
      salida.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, fuerza: a.fuerza + (b.fuerza - a.fuerza) * t });
    } else {
      salida.push({ ...a, fuerza: a.fuerza * (1 - t) });
    }
  }
  despues.forEach((b, j) => { if (!usados.has(j)) salida.push({ ...b, fuerza: b.fuerza * t }); });
  return salida; // x, z en km (x al este, z al sur, como la escena), fuerza en mm/h
}
