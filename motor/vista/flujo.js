// El flujo de un mundo, abierto solo mientras la página se ve (encargos m-0044 y v-0011).
//
// Sin HTTP/2 el navegador abre como mucho seis conexiones por sitio entre todas las pestañas, y
// cada `flujo` ocupa una mientras está abierto. Por eso cada página suelta el suyo cuando nadie
// la mira y lo vuelve a abrir al volver.
//
//   import { flujoVisible } from '/motor/vista/flujo.js';
//   const f = flujoVisible('flujo', (dato, primero) => { ... });
//   f.cerrar();   // si la página ya no lo quiere nunca más
//
// flujoVisible(url, recibir):
//   - abre un solo EventSource a `url` si la página se ve;
//   - lo cierra al ocultarse (visibilitychange a hidden) y al dejarse (pagehide);
//   - lo reabre al volver a verse y en pageshow (también al volver del historial), sin abrir
//     nunca dos a la vez;
//   - en cada mensaje llama recibir(JSON.parse(e.data), primero). `primero` es true en el primer
//     mensaje de cada apertura y de cada reconexión, también cuando el EventSource se reconecta
//     solo después de un error: el servidor manda el estado entero al abrir, y con `primero` la
//     vista sabe que tiene que ponerse al día en vez de seguir de a poco;
//   - ignora lo que llegue de un canal anterior (ya cerrado).
// Si el servidor cierra el canal del todo (el EventSource queda CLOSED, por ejemplo con un 503),
// lo vuelve a intentar a los ESPERA ms mientras la página se vea.
// Devuelve { cerrar() }: suelta el canal y deja de escuchar la página.
//
// El reloj, los datos y la primera carga con `estado` son de cada vista; esto solo maneja el canal.

const ESPERA = 3000; // ms antes de reabrir un canal que el servidor cerró del todo

export function flujoVisible(url, recibir) {
  const doc = globalThis.document;
  let fuente = null;   // el EventSource de ahora, o null
  let canal = 0;       // cuenta los canales: lo de uno anterior no se oye
  let reintento = null;
  let terminado = false;

  const oculta = () => doc.visibilityState === 'hidden';

  function abrir() {
    if (terminado || fuente || oculta()) return;
    clearTimeout(reintento);
    reintento = null;
    const mio = ++canal;
    let primero = true;
    const f = (fuente = new EventSource(url));
    // Cada vez que abre (también al reconectarse solo), lo siguiente que llega es el estado.
    f.onopen = () => {
      if (mio === canal) primero = true;
    };
    f.onerror = () => {
      if (mio !== canal) return;
      primero = true;
      if (f.readyState === 2) { // CLOSED: no se va a reconectar solo
        f.close();
        fuente = null;
        reintento = setTimeout(abrir, ESPERA);
      }
    };
    f.onmessage = (e) => {
      if (mio !== canal) return;
      const dato = JSON.parse(e.data);
      const p = primero;
      primero = false;
      recibir(dato, p);
    };
  }

  function soltar() {
    clearTimeout(reintento);
    reintento = null;
    if (!fuente) return;
    canal++;
    fuente.close();
    fuente = null;
  }

  const alCambiar = () => (oculta() ? soltar() : abrir());
  doc.addEventListener('visibilitychange', alCambiar);
  globalThis.addEventListener('pagehide', soltar);
  globalThis.addEventListener('pageshow', abrir);
  abrir();

  return {
    cerrar() {
      terminado = true;
      soltar();
      doc.removeEventListener('visibilitychange', alCambiar);
      globalThis.removeEventListener('pagehide', soltar);
      globalThis.removeEventListener('pageshow', abrir);
    },
  };
}
