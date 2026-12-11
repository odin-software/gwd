// Posición del sol para una fecha y un lugar. Aproximación astronómica
// estándar (precisión de una fracción de grado), suficiente para la luz.
const R = Math.PI / 180;

export function sunPosition(date, lat, lon) {
  const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const L = (280.46 + 0.9856474 * d) % 360;
  const g = ((357.528 + 0.9856003 * d) % 360) * R;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
  const eps = (23.439 - 0.0000004 * d) * R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * R - ra;
  const la = lat * R;
  const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
  return { el, az: (az + 2 * Math.PI) % (2 * Math.PI) };
}

// Hora del lugar a partir de un desfase fijo de UTC (ni Santo Domingo ni
// Arizona cambian de hora en el año).
export function localTime(date, utcOffset) {
  const t = new Date(date.getTime() + utcOffset * 3600000);
  const h = t.getUTCHours();
  const m = t.getUTCMinutes();
  return { h, m, text: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') };
}
