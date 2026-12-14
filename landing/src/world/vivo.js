// Un mundo que corre en gwd (D-0034, a-0012): la portada mira al Demo 1 y al Demo 2 vivos.
//
// Lee `estado` una vez y después escucha `flujo` (cada segundo): los datos del contrato de ese
// minuto y el reloj de la simulación. Entre mensaje y mensaje lleva el reloj sola (con el ritmo de
// la simulación) y va de los datos de antes a los últimos en línea recta, para que nada salte.
// Así pinta lo mismo que la vista del demo en ese momento.
//
// ruta: la del demo desde la raíz del sitio, p. ej. 'demos/demo-1/'.

const CAMPOS = ['sol_altura', 'luna_altura', 'luna_iluminada', 'nubes', 'lluvia', 'viento_fuerza', 'temperatura', 'mojado'];
const RUMBOS = ['sol_rumbo', 'luna_rumbo', 'viento_rumbo'];
const MINUTO = 60000;

// El momento de los datos ('AAAA-MM-DDTHH:MM', hora del lugar) en minutos, para restar.
const enMinutos = (m) => Date.parse(`${m}:00Z`) / MINUTO;

export function crearVivo(ruta) {
  const base = `${import.meta.env.BASE_URL}${ruta}`;
  let ultimo = null; // los últimos datos
  let anterior = null; // los de antes
  let reloj = null; // { instante (ms UTC), local (ms del lugar como si fuera UTC), recibido, ritmo, pausado }

  function seguir(m) {
    if (m.datos) {
      if (ultimo && m.datos.momento !== ultimo.momento) anterior = ultimo;
      ultimo = m.datos;
    }
    const r = m.reloj;
    const local = Date.parse(`${r.momento_exacto}Z`);
    reloj = { instante: r.instante_ms, local, recibido: performance.now(), ritmo: r.ritmo, pausado: r.pausado };
  }

  let canal, peticion, reintento, congelado = false, fuera = false;
  let demora = 1500;
  const visible = () => !document.hidden && !fuera;
  function detener() {
    clearTimeout(reintento);
    canal?.close();
    canal = null;
    peticion?.abort();
    peticion = null;
  }
  function recuperar() {
    detener();
    reloj = null;
    anterior = ultimo = null;
    if (!visible()) return;
    reintento = setTimeout(conectar, demora);
    demora = Math.min(15000, demora * 2);
  }
  async function conectar() {
    if (!visible() || canal || peticion || (congelado && reloj)) return;
    clearTimeout(reintento);
    const actual = new AbortController();
    peticion = actual;
    const limite = setTimeout(() => actual.abort(), 8000);
    try {
      const r = await fetch(base + 'estado', { signal: actual.signal, cache: 'no-store' });
      if (!r.ok) throw Error(String(r.status));
      const m = await r.json();
      if (peticion !== actual) return;
      // Al reabrir, la muestra anterior pertenece a otra visita. Interpolar
      // solo entre mensajes consecutivos del nuevo flujo.
      anterior = ultimo = null;
      seguir(m);
      if (congelado) { peticion = null; return; }
      const flujo = new EventSource(base + 'flujo?cada=1000');
      peticion = null;
      canal = flujo;
      flujo.onmessage = e => {
        if (canal !== flujo) return;
        demora = 1500;
        seguir(JSON.parse(e.data));
      };
      flujo.onerror = () => { if (canal === flujo) recuperar(); };
    } catch {
      if (peticion === actual) recuperar();
    } finally {
      clearTimeout(limite);
    }
  }
  const listo = conectar();
  document.addEventListener('visibilitychange', () => visible() ? conectar() : detener());
  addEventListener('pagehide', () => { fuera = true; detener(); });
  addEventListener('pageshow', () => { fuera = false; conectar(); });
  addEventListener('online', conectar);

  // El lugar del demo (lo fijo del contrato): de aquí sale lugar.cielo.brillo (D-0045, m-0031).
  let lugar = null;
  fetch(`${base}lugar.json`).then((r) => (r.ok ? r.json() : null)).then((l) => { lugar = l; }).catch(() => {});

  let fijo = 0;
  const corrido = () => congelado ? fijo : (reloj.pausado ? 0 : (performance.now() - reloj.recibido) * reloj.ritmo);

  return {
    listo,
    pausar(valor) {
      if (valor === congelado) return;
      fijo = reloj ? corrido() : 0;
      congelado = valor;
      if (valor && reloj) detener();
      else if (!valor) conectar();
    },
    lugar: () => lugar,
    // El instante de la simulación (Date, en UTC) y su hora del lugar. null hasta que responde.
    ahora() {
      if (!reloj) return null;
      const c = corrido();
      return { date: new Date(reloj.instante + c), local: new Date(reloj.local + c) };
    },
    // Los datos del contrato en este instante, de los de antes a los últimos.
    datos() {
      if (!ultimo || !reloj) return null;
      if (!anterior) return ultimo;
      const a = enMinutos(anterior.momento), u = enMinutos(ultimo.momento);
      if (!(u > a && u - a <= 30)) return ultimo; // tras un salto no se mezcla
      const ahora = (reloj.local + corrido()) / MINUTO;
      const t = Math.min(1, Math.max(0, (ahora - u) / (u - a)));
      const d = { ...ultimo };
      for (const k of CAMPOS) if (typeof ultimo[k] === 'number' && typeof anterior[k] === 'number') d[k] = anterior[k] + (ultimo[k] - anterior[k]) * t;
      for (const k of RUMBOS) {
        if (typeof ultimo[k] !== 'number' || typeof anterior[k] !== 'number') continue;
        const delta = ((ultimo[k] - anterior[k] + 540) % 360) - 180; // el camino corto
        d[k] = (anterior[k] + delta * t + 360) % 360;
      }
      return d;
    },
    // Solo con `gwd -local` (en público, la ruta no existe): mueve el reloj del demo.
    async irA(momento) {
      if (window.GWD_LOCAL !== true) return;
      const r = await fetch(`${base}orden`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orden: 'ir_a', momento }),
      });
      if (r.ok) seguir(await r.json());
      else console.warn(`El mundo en /${ruta} no aceptó ir a ${momento}`, await r.text());
    },
  };
}
