// Dónde está el sol en Tucson, mientras no haya simulación del Demo 2.
// Las mismas fórmulas de NOAA (Spencer) que herramientas/lugar.py; Tucson, 32.24 N, 111.17 O.
// Arizona no cambia la hora: siempre siete horas detrás de la hora universal.

const LAT = (32.24 * Math.PI) / 180;
const LON = -111.17;

export function diaDelAno(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 1)) / 86400000) + 1;
}

// minuto: hora de Tucson en minutos desde la medianoche. Devuelve grados.
export function solEn(dia, minuto) {
  const hora = minuto / 60;
  const g = ((2 * Math.PI) / 365) * (dia - 1 + (hora - 12) / 24);
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g)
    + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
    - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const tst = hora * 60 + eqt + 4 * LON + 420;
  const ha = ((tst / 4 - 180) * Math.PI) / 180;
  const cz = Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(ha);
  const altura = 90 - (Math.acos(Math.max(-1, Math.min(1, cz))) * 180) / Math.PI;
  const rumbo = (Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(LAT) - Math.tan(decl) * Math.cos(LAT)) * 180) / Math.PI + 180;
  return { altura, rumbo };
}
