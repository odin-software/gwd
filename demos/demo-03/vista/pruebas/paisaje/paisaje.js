// Maqueta a escala del lugar, sin conexión al reloj ni a las reservas.
import * as T from 'three';
import {campo,distancia,altura,pradera,suelo,charca,zonas} from '../../terreno.js';
import { fauna } from './fauna.js';
import { bosque } from '../../bosque.js';
import { sabana } from '../../sabana.js';
import { ribera } from '../../ribera.js';
const $=s=>document.querySelector(s), params=new URLSearchParams(location.search);
const {cos,sin,abs,max,min,PI}=Math;
const V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c);
const lugar=await (await fetch('/demos/demo-03/contrato/lugar.json')).json();
const limitar=T.MathUtils.clamp;
const escena=new T.Scene(),cam=new T.OrthographicCamera(),espejo=new T.OrthographicCamera();
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
document.body.prepend(render.domElement);
render.shadowMap.enabled=true;
render.shadowMap.type=T.PCFSoftShadowMap;
render.shadowMap.autoUpdate=false;
render.shadowMap.needsUpdate=true;
escena.background=C('#ffe1b3');
escena.fog=new T.Fog('#f7daa4',83,120);
const sol=new T.DirectionalLight('#ffe1ae',3.65);
sol.position.set(72,48,-74);sol.target.position.set(0,0,-20);
sol.castShadow=true;
Object.assign(sol.shadow.camera,{left:-45,right:45,bottom:-40,top:40,near:2,far:175});
const resolucion=innerWidth<700?2048:Math.min(4096,render.capabilities.maxTextureSize);
sol.shadow.mapSize.set(resolucion,resolucion);
sol.shadow.normalBias=.033;
sol.shadow.bias=-.00016;
escena.add(sol,sol.target,new T.HemisphereLight('#dceaff','#bf8b77',1.49));
const tiempo={value:0}, tiempoPasto={value:0}, tiempoCopas={value:0};
const {xs,zs,posiciones}=suelo(escena);
const amplitudPasto={value:1};
const entorno={escena,altura,distancia,pradera,campo,tiempo:tiempoPasto,lugar};
ribera(entorno);sabana({...entorno,amplitudPasto});
const mostrarBosque=bosque({...entorno,tiempo:tiempoCopas});
const animales=fauna({escena,lugar,sol,render,xs,zs,posiciones});
const {agua,reflejo}=charca(escena,tiempo);
function superficies(){
  const {ids,n,paso,origenX,origenZ,matas}=zonas(lugar);
  // La propia zona de contacto entre dos manchas queda dibujada.
  const pixeles=new Uint8Array(n*n*4);
  for(let k=0;k<ids.length;k++){
    const id=ids[k];
    if(!id)continue;
    const filo=ids[k-1]!==id||ids[k+1]!==id||ids[k-n]!==id||ids[k+n]!==id;
    const agua=matas[id-1].junto_al_agua;
    const color=filo?[255,248,204,249]:agua?[77,245,208,127]:
      id%2?[255,207,97,80]:[218,244,135,82];
    pixeles.set(color,k*4);
  }
  const textura=new T.DataTexture(pixeles,n,n);
  textura.colorSpace=T.SRGBColorSpace;
  textura.magFilter=T.LinearFilter;
  textura.minFilter=T.LinearMipmapLinearFilter;
  textura.generateMipmaps=true;
  textura.needsUpdate=true;
  const g=new T.PlaneGeometry(n*paso,n*paso,240,240);
  g.rotateX(-PI/2);
  g.translate(origenX+n*paso/2,0,origenZ+n*paso/2);
  const pos=g.attributes.position;
  for(let k=0;k<pos.count;k++){
    pos.setY(k,altura(pos.getX(k),pos.getZ(k))+.03);
    g.attributes.uv.setY(k,1-g.attributes.uv.getY(k));
  }
  const capa=new T.Mesh(g,new T.MeshBasicMaterial({
    map:textura,transparent:true,depthTest:false,depthWrite:false,fog:false
  }));
  capa.renderOrder=10;
  return capa;
}
let capa;

const puntos=lugar.cosas.map(c=>{
  const [este,norte]=c.posicion;
  const etiqueta=document.createElement('span');
  etiqueta.textContent=c.junto_al_agua?'Pasto de agua':c.nombre.replace('mata-','');
  etiqueta.className='sitio';
  if(c.area)etiqueta.title=c.nombre+' · '+c.area+' m²';
  $('#sitios').append(etiqueta);
  return {etiqueta,p:V(-este,altura(-este,norte)+.2,norte)};
});
const aro=$('#localizador');
let aviso;
function localizar(id){
  clearTimeout(aviso);
  aro.hidden=true;
  const p=animales.focos[id];
  if(!p||vista!=='general'||params.has('limpio'))return;
  const punto=V(p.x,p.y+.24,p.z).project(cam);
  aro.style.left=(1+punto.x)*50+'%';
  aro.style.top=(1-punto.y)*50+'%';
  aro.hidden=false;
  aviso=setTimeout(()=>aro.hidden=true,2300);
}
function marcar(){
  aro.hidden=true;
  for(const {etiqueta,p} of puntos){
    const {x,y}=p.clone().project(cam);
    etiqueta.style.left=(1+x)*50+'%';
    etiqueta.style.top=(1-y)*50+'%';
    etiqueta.hidden=abs(x)>.98||abs(y)>.97;
  }
}
const ang=31*PI/180;
let vista=params.get('vista')||'general',pausa=params.has('quieto');
let x=0,z=0,h,w;
const clip=[new T.Plane(V(0,1,0),0)];
function encuadrar(){
  for(const ojo of [cam,espejo]){
    Object.assign(ojo,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:180});
    ojo.position.set(x,75*sin(ang)*(ojo===cam?1:-1),75*cos(ang)+z);
    ojo.lookAt(x,0,z);ojo.updateProjectionMatrix();
  }
  if(capa)capa.visible=false;
  agua.visible=false;
  render.clippingPlanes=clip;
  render.setRenderTarget(reflejo);render.render(escena,espejo);
  render.setRenderTarget(null);agua.visible=true;
  render.clippingPlanes=[];
  if(capa)capa.visible=!$('#sitios').hidden;
  render.render(escena,cam);
  marcar();
}
const botones=document.querySelectorAll('[data-vista]');
function elegir(nombre){
  const aspect=innerWidth/innerHeight;
  const vistas={
    general:[0,-26,min(97/aspect,max(42,min(46,54/aspect)))],
    arbol:[-14.8,-5.5,max(10.7,10.9/aspect)],
    orilla:[0,-3,min(42/aspect,max(17,min(19,31/aspect)))],
    resguardo:[16,-52,min(40/aspect,max(17,min(20,30/aspect)))],
    bosque:[-14,-47,min(40/aspect,max(18,min(20,30/aspect)))]
  };
  for(const [id,p] of Object.entries(animales.focos)){
    vistas[id]=[p.x,p.z-(p.y+.29)/Math.tan(ang),max(2.28,3.12/aspect)];
  }
  const previa=vista;
  vista=Object.hasOwn(vistas,nombre)?nombre:'general';
  amplitudPasto.value=cerca() ? .32 : 1;
  [x,z,h]=vistas[vista]; w=h*aspect;
  for(const b of botones)b.setAttribute('aria-pressed',b.dataset.vista===vista);
  encuadrar();
  localizar(previa);
}
function cerca(){return vista==='arbol'||Object.hasOwn(animales.focos,vista)}
function tamano(){
  render.setPixelRatio(min(devicePixelRatio,1.65,2160/innerWidth,1600/innerHeight));
  render.setSize(innerWidth,innerHeight,false);
  elegir(vista);
}
for(const b of botones){
  b.onclick=()=>elegir(b.dataset.vista);
  b.onpointerenter=()=>localizar(b.dataset.vista);
  b.onfocus=()=>localizar(b.dataset.vista);
}
const canvas=render.domElement;
let inicio=null,pendiente=false;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  inicio={id:e.pointerId,x,z,u:e.clientX,v:e.clientY};
};
canvas.onpointermove=e=>{
  if(inicio?.id!==e.pointerId)return;
  x=limitar(inicio.x-(e.clientX-inicio.u)*w/innerWidth,-max(0,44-w/2),max(0,44-w/2));
  z=limitar(inicio.z-(e.clientY-inicio.v)*h/innerHeight/sin(ang),-56+h*.48,14-h*.86);
  if(!pendiente){
    pendiente=true;requestAnimationFrame(()=>{pendiente=false;encuadrar()});
  }
};
canvas.onlostpointercapture=()=>{inicio=null};
$('#mapa').onclick=()=>{
  const oculto=$('#sitios').hidden;
  if(!capa){capa=superficies();escena.add(capa)}
  capa.visible=oculto;
  render.render(escena,cam);
  $('#sitios').hidden=!oculto;
  $('#mapa').setAttribute('aria-pressed',oculto);
};
function boton(){
  const texto=pausa?'Seguir':'Pausa';
  $('#pausa').title=texto;$('#pausa').setAttribute('aria-label',texto);
  $('#pausa path').setAttribute('d',pausa?'M7 5 18 12 7 19Z':'M8 5v14M16 5v14');
}
$('#pausa').onclick=()=>{pausa=!pausa;boton()};
window.addEventListener('resize',tamano);
function comparar(anterior){
  mostrarBosque(anterior);
  render.shadowMap.needsUpdate=true;
  $('#antes').setAttribute('aria-pressed',anterior);
  $('#antes').textContent=anterior?'Bosque nuevo':'Bosque anterior';
}
$('#antes').onclick=()=>{comparar($('#antes').getAttribute('aria-pressed')!=='true');encuadrar()};
$('#antes').hidden=params.has('limpio');
comparar(params.has('antes'));
tamano();boton();
$('#estado').hidden=true;
$('nav').hidden=params.has('limpio');
$('#fauna').hidden=params.has('limpio');
$('#refugio').hidden=params.has('limpio');
if(params.has('sitios'))$('#mapa').click();
let antes=performance.now();
render.setAnimationLoop(ahora=>{
  if(pausa||ahora-antes<32||pendiente)return;
  const dt=min(.1,(ahora-antes)/1000);
  antes=ahora;
  tiempo.value+=dt;
  animales.actualizar(tiempo.value);
  // En primer plano el pasto se mece más despacio que la copa.
  tiempoPasto.value+=dt*(cerca() ? .25 : 1);
  tiempoCopas.value+=dt*(cerca() ? .4 : 1);
  render.render(escena,cam);
});
