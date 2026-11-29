// El panel del taller (V-0006): aparece al mover el ratón y se esconde solo.
// Sus controles son las órdenes del contrato: pausar y seguir, ritmo, ir_a.

const PUNTOS_CARDINALES = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function cardinal(rumbo) {
  return PUNTOS_CARDINALES[Math.round(rumbo / 22.5) % 16];
}

function dosCifras(n) {
  return String(n).padStart(2, '0');
}

export function horaTexto(minuto) {
  const m = Math.floor(minuto);
  return `${dosCifras(Math.floor(m / 60))}:${dosCifras(m % 60)}`;
}

function fechaTexto(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

export function crearTaller(reloj, { mostrar = true } = {}) {
  const panel = document.getElementById('taller');
  const linea = document.getElementById('linea-del-dia');
  const pausa = document.getElementById('pausa');
  const ritmo = document.getElementById('ritmo');
  const fecha = document.getElementById('ir-a-fecha');
  const hora = document.getElementById('hora');
  const fechaEl = document.getElementById('fecha');
  const datos = document.getElementById('datos');

  ritmo.value = String(reloj.ritmo);
  pausa.textContent = reloj.pausado ? 'Seguir' : 'Pausa';
  let arrastrando = false;
  let temporizador = null;

  function aparecer() {
    if (!mostrar) return;
    panel.classList.remove('oculto');
    document.body.classList.remove('quieto');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      if (panel.matches(':hover') || arrastrando) return aparecer();
      panel.classList.add('oculto');
      document.body.classList.add('quieto');
    }, 2500);
  }
  window.addEventListener('pointermove', aparecer);
  window.addEventListener('keydown', aparecer);

  pausa.addEventListener('click', () => {
    reloj.pausado = !reloj.pausado;
    pausa.textContent = reloj.pausado ? 'Seguir' : 'Pausa';
  });
  ritmo.addEventListener('change', () => { reloj.ritmo = Number(ritmo.value); });
  linea.addEventListener('input', () => { reloj.minuto = Number(linea.value); });
  linea.addEventListener('pointerdown', () => { arrastrando = true; });
  window.addEventListener('pointerup', () => { arrastrando = false; });

  function actualizar(d) {
    if (!arrastrando) linea.value = String(Math.floor(d.minuto));
    hora.textContent = horaTexto(d.minuto);
    fechaEl.textContent = fechaTexto(d.fecha);
    fecha.value = d.fecha;
    const filas = [
      ['Sol', `${d.sol_altura.toFixed(1)}° de alto, hacia el ${cardinal(d.sol_rumbo)}`],
      ['Lluvia', d.lluvia < 0.05 ? 'no llueve' : `${d.lluvia.toFixed(1)} mm/h`],
      ['Nubes', `${Math.round(d.nubes * 100)} % del cielo`],
      ['Temperatura', `${d.temperatura.toFixed(1)} °C`],
      ['Viento', d.viento_fuerza < 1 ? 'calma' : `${Math.round(d.viento_fuerza)} km/h del ${cardinal(d.viento_rumbo)}`],
    ];
    datos.innerHTML = filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }

  return { actualizar, aparecer };
}
