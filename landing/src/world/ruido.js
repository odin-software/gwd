// Herramientas de la portada: mezclas y un ruido suave para lo que se mueve (ráfagas, el sol
// que entra y sale de las nubes). El clima no sale de aquí: sale de los mundos vivos (vivo.js).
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

// Una nube que pasa por delante del sol cada pocos minutos, más seguido
// cuanto más cubierto está el cielo. t: horas. Es aspecto, no clima: el
// clima dice cuánto cielo está cubierto; cuándo tapa una nube el sol lo
// pone la vista.
export const sunThroughClouds = (t, seed, cover) =>
  1 - 0.8 * smooth(0.5, 0.72, noise1(t * 9 + seed * 11.3)) * smooth(0.12, 0.6, cover);

// Las rachas: el viento de un minuto a otro, alrededor del que trae el clima.
export const gust = (t, seed) => 0.65 + 0.7 * noise1(t * 70 + seed * 7.7);
