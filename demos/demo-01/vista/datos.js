// Lee el día de ejemplo del contrato y da los ocho datos en cualquier minuto del día.
// Cuando exista la simulación, este archivo es lo único que cambia: la vista sigue
// pidiendo "los datos de este momento" y le da igual de dónde vienen.

const CAMPOS = ['sol_altura', 'sol_rumbo', 'lluvia', 'nubes', 'temperatura', 'viento_fuerza', 'viento_rumbo'];

export async function cargarDiaDeEjemplo(url) {
  const texto = await (await fetch(url)).text();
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
