// La vista del Demo 3: el rincón de Fogg Dam con la simulación viva (estado y flujo, servidos por
// gwd en /demos/demo-3/). El pasto sale de `verde` y `seco` de cada mata; los entes se ponen en la
// cosa donde están (`donde`).
import { flujoVisible } from '/motor/vista/flujo.js';
import { ambiente } from './ambiente.js';
import { iluminar } from './luz.js';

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
const taller = local && P.get('panel') !== '0';

const ensayo=local && P.has("estudio");
const lugar = await (await fetch(`${base}/lugar.json`)).json();
const umbrales = new Map(lugar.cosas.filter(c=>c.se_come_con_mojado_bajo_de!=null)
  .map(c=>[c.nombre,c.se_come_con_mojado_bajo_de]));

const render = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: true });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFShadowMap;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.2;

const escena = new THREE.Scene();
escena.background = new THREE.Color('#b9cde0');
escena.fog = new THREE.Fog(escena.background.clone(), 60, 260);

const camara = new THREE.OrthographicCamera(-1,1,1,-1,.1,240);
camara.position.copy(OJO);
camara.layers.enable(1);
const controles = new OrbitControls(camara, render.domElement);
controles.minZoom=.9;
controles.maxZoom=70;
controles.maxPolarAngle=Math.PI*.48;
controles.target.copy(MIRA);
controles.enabled = taller; // en público, solo la vista entera
controles.update();

const { pasto, sitioDe, actualizar, altura, apoyar, pintarSuelo } = crearRincon(escena, lugar, { densidad: THREE.MathUtils.clamp(Number(P.get('densidad') || 11) || 11, .1, 44) });

const hemi = new THREE.HemisphereLight('#c8daf0', '#6a5a48', 0.9); escena.add(hemi);
const sol = new THREE.DirectionalLight('#fff3df', 2.6);
sol.castShadow = true; sol.shadow.mapSize.setScalar(innerWidth < 700 ? 2048 : 4096);
Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 300 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
escena.add(sol, sol.target); sol.target.position.set(0, 0, -25);

let luz;

// Los entes: uno por nombre; caminan al sitio de su cosa.
const entes = new Map();
if (ensayo || P.get('panel') === '0') $('caja').hidden = true;
const escuchar=taller?ambiente($('sonido')):null;
const seguimiento = taller ? observador(camara, controles, entes, pasto) : null;
function desvanecer(v,opacidad){
  v.malla.traverse(o=>{
    if(!o.isMesh)return;
    const mat=o.material;
    if(mat.transparent!==(opacidad<1)){
      mat.transparent=opacidad<1;
      mat.needsUpdate=true;
    }
    mat.opacity=opacidad;
    o.castShadow=opacidad>.5;
  });
}
function ponerEntes(d, retomando) {
  const porCosa = {};
  for (const e of d.entes) (porCosa[e.donde] ??= []).push(e);
  for (const e of d.entes) {
    let v = entes.get(e.nombre);
    if (!v) {
      const ave = e.clase === 'ganso';
      const modelo = ave ? ganso() : ualabi(e.nombre);
      const escala = Math.cbrt(e.tamano / (ave ? 2.5 : 20));
      const malla = new THREE.Group();
      malla.add(modelo.animal);
      malla.scale.setScalar(escala);
      v = { malla, modelo, ave, altura: .31 * escala, fase: entes.size * .39,
        pesos: {cansancio:0,comer:0, descansar:0, pedir:0, saltar:0, andar:0, volar:0} };
      v.malla.visible = false;
      escena.add(v.malla); entes.set(e.nombre, v);
    }
    v.estado=e;
    const lista = porCosa[e.donde];
    const meta = e.donde === 'fuera' ? null : sitioDe(e.donde, lista.indexOf(e), lista.length);
    // Al volver, solo continuar una marcha si el destino sigue siendo el mismo.
    if (retomando && (!meta || !v.meta?.equals(meta))) {
      v.malla.visible = false;
      v.fuera = false;
      v.salida = null;
      if (v.ave) desvanecer(v, 1);
    }
    if (!meta) {
      if(!retomando && v.meta && v.ave && !reloj?.pausado) v.salida=0;
      if(reloj?.pausado || v.salida==null)v.malla.visible=false;
      v.meta=null;
      v.fuera=true;
      continue;
    }
    if(v.fuera){
      // Solo representar el aterrizaje en el puesto que acaba de comunicar el mundo.
      v.malla.visible=false;
      v.fuera=false;
      if(v.ave)desvanecer(v,1);
      v.salida=null;
      if(v.ave&&!reloj?.pausado&&!e.agotado){
        for(const a in v.pesos)v.pesos[a]=Number(a==='volar');
        v.llega=true;
      }
    }
    if (!v.malla.visible || reloj?.pausado && !v.meta?.equals(meta)) { v.malla.position.copy(meta); v.malla.visible = true; v.iniciado = false; }
    if(v.llega){v.iniciado=true;v.llega=false}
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
function seguir(m, primero = false) {
  reloj = m.reloj;
  if (!m.datos) return;
  ultimo = m.datos;
  for (const c of ultimo.cosas) if (c.verde !== undefined) pasto.poner(c.nombre, c.verde, c.seco);
  escuchar?.(ultimo);
  pintarSuelo(ultimo.cosas);
  luz=iluminar(hemi,sol,escena,ultimo);
  ponerEntes(ultimo, primero);
  texto();
}
function texto() {
  const d = ultimo;
  const [f, h] = (d.momento??'T').split('T');
  const lineas = ensayo?['Prueba visual · datos de ejemplo']:[`${f} ${h} · Darwin · ${d.temperatura.toFixed(0)} °C${d.lluvia > 0 ? ` · llueve ${d.lluvia.toFixed(1)} mm/h` : ''}${reloj?.pausado ? ' · en pausa' : reloj?.ritmo > 1 ? ` · ×${reloj.ritmo}` : ''}`];
  for (const e of d.entes) lineas.push(`${e.nombre.padEnd(9)} ${e.donde.padEnd(13)} ${(NOMBRE_HACE[e.hace] ?? e.hace).padEnd(12)} energía ${e.energia.toFixed(2)}${e.agotado?' · AGOTADO':''}${e.ante ? ` · ante ${e.ante}` : ''}`);
  if (P.get('matas') !== '0') {
    const barro=d.cosas.find(c=>c.nombre==='barro');
    const ms = d.cosas.filter((c) => c!==barro && c.verde !== undefined).map((c) => `${c.nombre.replace('mata-', '')} ${c.verde.toFixed(2)}/${c.seco.toFixed(2)}`);
    lineas.push('verde/seco: ' + ms.slice(0, 7).join('  '), '            ' + ms.slice(7).join('  '));
    if(barro)lineas.push(`barro · bulbos ${(100*barro.verde).toFixed(1)} % · humedad ${(100*barro.mojado).toFixed(1)} %`);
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

if(ensayo){
  const {estudio}=await import('./estudio.js');
  estudio(lugar,P.get('estudio'),seguir);
}else{
  seguir(await (await fetch(`${base}/estado`)).json());
  flujoVisible(`${base}/flujo?cada=250`, seguir);
}

// En local, el taller: pausa, ritmo e ir a una fecha (órdenes que mueven el reloj para todos).
async function orden(cuerpo) {
  if (!local || ensayo) return;
  const r = await fetch(`${base}/orden`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  if (r.ok) seguir(await r.json()); else console.warn('La simulación no aceptó la orden', cuerpo, await r.text());
}
if (taller && !ensayo) {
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
    if (!v.malla.visible) continue;
    if(!v.meta){
      // Breve despedida local. El seguimiento ya terminó y no hay un
      // destino simulado fuera del rincón.
      if(v.salida==null || reloj?.pausado){v.malla.visible=false;continue}
      v.salida+=dt;
      const f=1-Math.exp(-dt*6);
      for(const a in v.pesos)v.pesos[a]+=(Number(a==='volar')-v.pesos[a])*f;
      v.malla.translateX(-dt*6*f);
      v.malla.position.y+=dt*3.6*f;
      v.fase+=dt;
      v.alza=v.modelo.animar(v.fase,v.pesos).altura;
      if(v.salida>.9)desvanecer(v,1-THREE.MathUtils.smoothstep(v.salida,.9,1.35));
      if(v.salida>=1.35){v.malla.visible=false;v.salida=null}
      continue;
    }
    const falta = v.meta.clone().sub(v.malla.position); falta.y = 0;
    const marcha=v.estado.agotado?'andar':v.marcha;
    const vuela = marcha === 'volar';
    const velocidad = (v.ave ? (vuela ? 5.6 : .30/.84)
      : (marcha === 'andar' ? .22/1.08 : .78/.64)) * v.malla.scale.x;
    const ritmo = Math.max(1, (reloj?.ritmo ?? 1) / 60);
    const cadencia=v.estado.agotado ? .55 : 1;
    const distancia = falta.length();
    const paso = reloj?.pausado ? 0 : Math.min(distancia, dt * velocidad * ritmo * cadencia);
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
    const accion = paso > .00001 ? marcha : v.accion;
    if (v.iniciado && reloj?.pausado && distancia > 0) continue;
    const mezcla = v.iniciado ? 1 - Math.exp(-dt*6) : 1;
    const vuelo = accion==='volar' ? THREE.MathUtils.smoothstep(distancia-paso,.6,3.2) : 0;
    for (const a in v.pesos) {
      const meta = a==='cansancio'?Number(v.estado.agotado):a==='volar' ? vuelo : Number(a===accion);
      v.pesos[a] += (meta-v.pesos[a])*mezcla;
      if (v.pesos[a]<.0001) v.pesos[a]=0;
    }
    v.iniciado = true;
    if (!reloj?.pausado) v.fase += dt * cadencia * (paso > .001 ? Math.min(ritmo, 2) : 1);
    v.alza=v.modelo.animar(v.fase,v.pesos).altura;
  }
  apoyar(entes);
  seguimiento?.actualizar();
  // Adaptación más fuerte al observar un animal que al mirar todo el lugar.
  const cerca = seguimiento?.activo();
  render.toneMappingExposure=luz.exposicion*(cerca?luz.cerca:1);
  camara.updateMatrixWorld();
  actualizar(dt,camara,render,luz,cerca,ultimo);
  render.render(escena, camara);
  pintado = ultimo && { ...ultimo, reloj };
});
// La visita lee una copia del último cuadro terminado.
let pintado;
function datosPintados() {
  if (!pintado) return null;
  // La visita lee el umbral del lugar junto a la humedad de este cuadro.
  const copia=structuredClone(pintado);
  for(const cosa of copia.cosas){
    if(umbrales.has(cosa.nombre))cosa.se_come_con_mojado_bajo_de=umbrales.get(cosa.nombre);
  }
  return copia;
}

function posiciones() {
  const puntos = {};
  function proyectar(nombre, punto) {
    const { x, y, z } = punto.clone().project(camara);
    if (Math.abs(z) <= 1) puntos[nombre] = [(1 + x) / 2, (1 - y) / 2];
  }
  for (const c of lugar.cosas) {
    const [e, z] = c.posicion;
    proyectar(c.nombre, c.junto_al_agua ? sitioDe(c.nombre, 0, 1) : new THREE.Vector3(-e, altura(-e, z), z));
  }
  for (const [id, v] of entes) {
    if (!v.meta || !v.malla.visible) continue;
    const p = v.malla.position.clone();
    p.y += v.altura + (v.alza || 0) * v.malla.scale.x * .01;
    proyectar(id, p);
  }
  return puntos;
}
const lectura = Object.freeze({ datos: datosPintados, posiciones });

window.vista = { lectura, escena, pasto, datos: () => ultimo };
