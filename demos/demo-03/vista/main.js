// La vista del Demo 3: el rincón de Fogg Dam con la simulación viva (estado y flujo, servidos por
// gwd en /demos/demo-3/). El pasto sale de `verde` y `seco` de cada mata; los entes se ponen en la
// cosa donde están (`donde`). El cielo y la luz nocturna son provisionales.

import { observador } from './observador.js';
import { ganso } from './ganso.js';
import { ualabi } from './ualabi.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearRincon, OJO, MIRA } from './escena.js';

const $ = (id) => document.getElementById(id);
const P = new URLSearchParams(location.search);
const base = new URL('.', location.href).href.replace(/\/$/, '');
const local = window.GWD_LOCAL === true;

const lugar = await (await fetch(`${base}/lugar.json`)).json();

const render = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: true });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.2;

const escena = new THREE.Scene();
escena.background = new THREE.Color('#b9cde0');
escena.fog = new THREE.Fog(escena.background.clone(), 60, 260);

const camara = new THREE.OrthographicCamera(-1,1,1,-1,.1,240);
camara.position.copy(OJO);
const controles = new OrbitControls(camara, render.domElement);
controles.minZoom=.9;
controles.maxZoom=70;
controles.maxPolarAngle=Math.PI*.48;
controles.target.copy(MIRA);
controles.enabled = local; // en público, solo la vista entera
controles.update();

const { pasto, sitioDe, actualizar, altura, apoyar } = crearRincon(escena, lugar, { densidad: THREE.MathUtils.clamp(Number(P.get('densidad') || 11) || 11, .1, 44) });

const hemi = new THREE.HemisphereLight('#c8daf0', '#6a5a48', 0.9); escena.add(hemi);
const sol = new THREE.DirectionalLight('#fff3df', 2.6);
sol.castShadow = true; sol.shadow.mapSize.setScalar(innerWidth < 700 ? 2048 : 4096);
Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 300 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
escena.add(sol, sol.target); sol.target.position.set(0, 0, -25);

const rumbo = (az, el) => new THREE.Vector3(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
const R = Math.PI / 180;
const CIELO_NOCHE = new THREE.Color('#859bd1'), CIELO_DIA = new THREE.Color('#dceaff');
const TIERRA_NOCHE = new THREE.Color('#464463'), TIERRA_DIA = new THREE.Color('#bf8b77');
const DIA = new THREE.Color('#b9cde0'), ALBA = new THREE.Color('#e8c9a6'), NOCHE = new THREE.Color('#0b1018');

// La luz sale de sol_altura y sol_rumbo (y de la luna de noche). Provisional hasta trabajar el cielo.
function luz(d) {
  const el = d.sol_altura * R, alto = Math.max(0, Math.sin(el));
  if (d.sol_altura > -2) {
    sol.position.copy(sol.target.position).addScaledVector(rumbo(d.sol_rumbo * R, Math.max(el, 0.02)), 150);
    const calido = 1 - Math.min(1, alto / 0.5);
    sol.color.set('#fff6e8').lerp(new THREE.Color('#ffb070'), calido * 0.8);
    sol.intensity = 2.8 * Math.min(1, alto * 4) * (1 - 0.6 * (d.nubes ?? 0));
  } else if ((d.luna_altura ?? -1) > 0) {
    sol.position.copy(sol.target.position).addScaledVector(rumbo(d.luna_rumbo * R, d.luna_altura * R), 150);
    sol.color.set('#a9b3c2');
    sol.intensity = 0.35 * Math.pow(d.luna_iluminada ?? 0, 1.5) * Math.min(1, Math.sin(d.luna_altura * R) * 4);
  } else sol.intensity = 0;
  const dia = Math.min(1, Math.max(0, (d.sol_altura + 6) / 12));
  hemi.color.copy(CIELO_NOCHE).lerp(CIELO_DIA,dia);
  hemi.groundColor.copy(TIERRA_NOCHE).lerp(TIERRA_DIA,dia);
  hemi.intensity = 0.055 + 1.35 * dia * (1 - 0.3 * (d.nubes ?? 0));
  const cielo = NOCHE.clone().lerp(DIA.clone().lerp(ALBA, (1 - Math.min(1, alto / 0.5)) * 0.6), dia);
  escena.background.copy(cielo); escena.fog.color.copy(cielo);
}

// Los entes: uno por nombre; caminan al sitio de su cosa.
const entes = new Map();
if (P.get('panel') === '0') $('caja').hidden = true;
const seguimiento = local ? observador(camara, controles, entes, pasto) : null;
function ponerEntes(d) {
  const porCosa = {};
  for (const e of d.entes) (porCosa[e.donde] ??= []).push(e);
  for (const e of d.entes) {
    let v = entes.get(e.nombre);
    if (!v) {
      const ave = e.clase === 'ganso';
      const modelo = ave ? ganso() : ualabi();
      const escala = Math.cbrt(e.tamano / (ave ? 2.5 : 20));
      const malla = new THREE.Group();
      malla.add(modelo.animal);
      malla.scale.setScalar(escala);
      v = { malla, modelo, ave, altura: .31 * escala, fase: entes.size * .39,
        pesos: {comer:0, descansar:0, pedir:0, saltar:0, andar:0, volar:0} };
      v.malla.visible = false;
      escena.add(v.malla); entes.set(e.nombre, v);
    }
    const lista = porCosa[e.donde];
    const meta = e.donde === 'fuera' ? null : sitioDe(e.donde, lista.indexOf(e), lista.length);
    if (!meta) { v.malla.visible = false; v.meta = null; continue; }
    if (!v.malla.visible || reloj?.pausado && !v.meta?.equals(meta)) { v.malla.position.copy(meta); v.malla.visible = true; v.iniciado = false; }
    if (!v.meta || !v.meta.equals(meta)) {
      // La simulación indica el sitio, la vista interpreta el trayecto.
      const recorrido = meta.distanceTo(v.malla.position);
      v.marcha = v.ave ? (recorrido > 6 ? 'volar' : 'andar')
        : (recorrido < 1.5 ? 'andar' : 'saltar');
    }
    v.meta = meta;
    v.accion = {come:'comer', descansa:'descansar', se_resguarda:'descansar', pide:'pedir'}[e.hace];
  }
  const presentes = new Set(d.entes.map(e => e.nombre));
  for (const [nombre, v] of entes) if (!presentes.has(nombre)) v.malla.visible = false;
  seguimiento?.listar();
}

let ultimo = null, reloj = null;
const NOMBRE_HACE = { come: 'come', descansa: 'descansa', se_resguarda: 'se resguarda', pide: 'pide sitio', visita: 'visita' };
function seguir(m) {
  reloj = m.reloj;
  if (!m.datos) return;
  ultimo = m.datos;
  for (const c of ultimo.cosas) if (c.verde !== undefined) pasto.poner(c.nombre, c.verde, c.seco);
  luz(ultimo);
  ponerEntes(ultimo);
  texto();
}
function texto() {
  const d = ultimo;
  const [f, h] = d.momento.split('T');
  const lineas = [`${f} ${h} · Darwin · ${d.temperatura.toFixed(0)} °C${d.lluvia > 0 ? ` · llueve ${d.lluvia.toFixed(1)} mm/h` : ''}${reloj?.pausado ? ' · en pausa' : reloj?.ritmo > 1 ? ` · ×${reloj.ritmo}` : ''}`];
  for (const e of d.entes) lineas.push(`${e.nombre.padEnd(9)} ${e.donde.padEnd(13)} ${(NOMBRE_HACE[e.hace] ?? e.hace).padEnd(12)} energía ${e.energia.toFixed(2)}${e.ante ? ` · ante ${e.ante}` : ''}`);
  if (P.get('matas') !== '0') {
    const ms = d.cosas.filter((c) => c.verde !== undefined).map((c) => `${c.nombre.replace('mata-', '')} ${c.verde.toFixed(2)}/${c.seco.toFixed(2)}`);
    lineas.push('verde/seco: ' + ms.slice(0, 7).join('  '), '            ' + ms.slice(7).join('  '));
  }
  $('taller').textContent = lineas.join('\n');
}

function tam() {
  render.setSize(innerWidth,innerHeight,false);
  const aspecto=innerWidth/innerHeight;
  const h=Math.min(97/aspecto,Math.max(42,Math.min(46,54/aspecto)));
  camara.left=-h*aspecto/2;camara.right=-camara.left;
  camara.top=h/2;camara.bottom=-h/2;
  camara.updateProjectionMatrix();
}
addEventListener('resize', tam); tam();

seguir(await (await fetch(`${base}/estado`)).json());
new EventSource(`${base}/flujo?cada=250`).onmessage = (e) => seguir(JSON.parse(e.data));

// En local, el taller: pausa, ritmo e ir a una fecha (órdenes que mueven el reloj para todos).
async function orden(cuerpo) {
  if (!local) return;
  const r = await fetch(`${base}/orden`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  if (r.ok) seguir(await r.json()); else console.warn('La simulación no aceptó la orden', cuerpo, await r.text());
}
if (local) {
  $('controles').hidden = false;
  $('pausa').onclick = () => orden({ orden: reloj?.pausado ? 'seguir' : 'pausar' });
  $('ritmo').onchange = (e) => orden({ orden: 'ritmo', valor: Number(e.target.value) });
  $('ir').onclick = () => { const f = $('fecha').value, h = $('hora').value || '07:00'; if (f) orden({ orden: 'ir_a', momento: `${f}T${h}` }); };
}
const t0 = performance.now();
let antes = t0;
render.setAnimationLoop((ahora) => {
  const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
  for (const v of entes.values()) {
    if (!v.meta || !v.malla.visible) continue;
    const falta = v.meta.clone().sub(v.malla.position); falta.y = 0;
    const vuela = v.marcha === 'volar';
    const velocidad = (v.ave ? (vuela ? 5.6 : .30/.84)
      : (v.marcha === 'andar' ? .22/1.08 : .78/.64)) * v.malla.scale.x;
    const ritmo = Math.max(1, (reloj?.ritmo ?? 1) / 60);
    const distancia = falta.length();
    const paso = reloj?.pausado ? 0 : Math.min(distancia, dt * velocidad * ritmo);
    if (paso > .00001) {
      v.malla.position.addScaledVector(falta.normalize(), paso);
      v.malla.rotation.y = Math.atan2(falta.z,-falta.x);
    }
    const {x,z}=v.malla.position;
    v.malla.position.y=altura(x,z);
    const normal=new THREE.Vector3(altura(x-.4,z)-altura(x+.4,z),.8,altura(x,z-.4)-altura(x,z+.4)).normalize();
    normal.applyAxisAngle(new THREE.Vector3(0,1,0),-v.malla.rotation.y);
    if (v.ave) normal.lerp(new THREE.Vector3(0,1,0),v.pesos.volar).normalize();
    v.modelo.animal.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
    const accion = paso > .00001 ? v.marcha : v.accion;
    if (v.iniciado && reloj?.pausado && distancia > 0) continue;
    const mezcla = v.iniciado ? 1 - Math.exp(-dt*6) : 1;
    const vuelo = accion==='volar' ? THREE.MathUtils.smoothstep(distancia-paso,.6,3.2) : 0;
    for (const a in v.pesos) {
      const meta = a==='volar' ? vuelo : Number(a===accion);
      v.pesos[a] += (meta-v.pesos[a])*mezcla;
      if (v.pesos[a]<.0001) v.pesos[a]=0;
    }
    v.iniciado = true;
    if (!reloj?.pausado) v.fase += dt * (paso > .001 ? Math.min(ritmo, 2) : 1);
    v.alza=v.modelo.animar(v.fase,v.pesos).altura;
  }
  apoyar(entes);
  seguimiento?.actualizar();
  // Adaptación más fuerte al observar un animal que al mirar todo el lugar.
  const iluminacion = hemi.intensity + .35 * sol.intensity;
  const cerca = seguimiento?.activo();
  render.toneMappingExposure = cerca
    ? THREE.MathUtils.clamp(2.5 / iluminacion, 1.45, 46)
    : THREE.MathUtils.clamp(1.9 / iluminacion, 1.18, 25);
  camara.updateMatrixWorld();
  actualizar(dt,camara,render,Math.min(1,iluminacion*.38)*Math.min(1,iluminacion+.08),cerca);
  render.render(escena, camara);
});
window.vista = { escena, pasto, datos: () => ultimo };
