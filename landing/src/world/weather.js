// Clima de prueba. NO es la simulación de GWD: es un sustituto repetible
// (la misma fecha da siempre el mismo día). Santo Domingo ya no lo usa: su
// cielo sale de los días de la simulación (dias.js, D-0033). Lo sigue usando
// Tucson, que todavía no tiene días publicados.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const noise1 = (x) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};

export function weather(cfg, date) {
  const t = date.getTime() / 3600000; // horas
  const s = cfg.seed;
  // Un lugar puede tener una temporada con otros números (el monzón de Sonora).
  const month = new Date(date.getTime() + cfg.utcOffset * 3600000).getUTCMonth();
  if (cfg.season && cfg.season.months.includes(month)) cfg = { ...cfg, ...cfg.season };
  const cover = clamp(cfg.cover[0] + cfg.cover[1] * (noise1(t / 2.5 + s) * 2 - 1));
  const gust = noise1(t * 70 + s * 7.7);
  const wind = (cfg.wind[0] + cfg.wind[1] * noise1(t * 2.2 + s * 3.1)) * (0.65 + 0.7 * gust);
  const front = noise1(t / 1.7 + s * 5.3);
  const rain = cfg.rain * smooth(0.5, 0.8, front) * smooth(0.25, 0.55, cover);
  const wet = cfg.rain * smooth(0.42, 0.7, noise1(t / 1.7 + s * 5.3 - 0.2));
  const sunVis = sunThroughClouds(t, s, cover);
  return { cover, wind, rain, wet, sunVis };
}

// Una nube que pasa por delante del sol cada pocos minutos, más seguido
// cuanto más cubierto está el cielo. t: horas. Es aspecto, no clima: el
// clima dice cuánto cielo está cubierto; cuándo tapa una nube el sol lo
// pone la vista.
export const sunThroughClouds = (t, seed, cover) =>
  1 - 0.8 * smooth(0.5, 0.72, noise1(t * 9 + seed * 11.3)) * smooth(0.12, 0.6, cover);

// Las rachas: el viento de un minuto a otro, alrededor del que trae el clima.
export const gust = (t, seed) => 0.65 + 0.7 * noise1(t * 70 + seed * 7.7);
