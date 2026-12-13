// Maqueta a escala del lugar, sin conexión al reloj ni a las reservas.
import * as T from 'three';
import { fauna } from './fauna.js';
import { bosque } from './bosque.js';
import { sabana } from './sabana.js';
import { ribera } from './ribera.js';
const $=s=>document.querySelector(s), params=new URLSearchParams(location.search);
const {cos,sin,abs,max,min,exp,PI,hypot}=Math;
const V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c);
const lugar=await (await fetch('/demos/demo-03/contrato/lugar.json')).json();
const suave=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const limitar=T.MathUtils.clamp;
function campo(x,z){
  return .41*sin(x*1.12+sin(z*1.57))+.29*cos(z*1.92-x*.63)+.18*cos(x*3.9+z*2.34)+.12*sin(z*7.1+x*4.5);
}
// El observador mira al sur. El este queda a su izquierda.
// La curva de agua se ensancha al oeste y deja una entrada de barro al norte.
function distancia(x,z){
  const u=x+.45*sin(.88*z),v=z+.49*sin(x*.88+.3)+.23*cos(x*1.72);
  return (hypot(u/5.12,v/3.5)-1)*4.21+.22*campo(x*1.25,z*1.25)+.055*campo(4*x,4*z);
}
function altura(x,z){
  const d=distancia(x,z);
  const relieve=.35+.31*campo(x*.33,z*.27)+.05*campo(x*1.7,z*1.7);
  const fondo=suave(-z,25,69)*(1.97+.63*campo(x*.17,z*.15));
  return .16*Math.tanh(d*.92)+suave(d,0,4.8)*relieve+fondo+.016*campo(x*3,z*3);
}
function pradera(x,z){
  const u=x+.78*sin(z*.47),v=z+.73*cos(x*.29);
  const manchas=.49+.67*campo(.25*u,.32*v)+.21*campo(.86*x,.86*z)+.21*campo(.13*x,.12*z);
  const claro=abs(u+3.2*sin(.32*z)+.25*z+1.9*campo(.33*x,.25*z));
  return limitar(manchas*(.17+.83*suave(claro,.63,3.6)),0,1);
}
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
// Malla adaptada a la ribera. Los pasos cortos quedan junto al agua.
function eje(a,b){
  const puntos=[];
  for(let i=a;i<b;i+=abs(i)<8?.09:abs(i)<15?.25:.52)puntos.push(i);
  return puntos;
}
const xs=eje(-72,72),zs=eje(-104,45);
const posiciones=[],colores=[],indices=[];
for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
  const d=distancia(x,z),p=pradera(x,z);
  const f=campo(x*.94,z*.94), lejos=suave(d,1,4);
  const barro=C('#785143').lerp(C('#cc9a70'),suave(d,0,.89));
  const hierba=C('#bb9064').lerp(C('#8f8746'),suave(p,.13,.55)).lerp(C('#7f7132'),suave(p,.47,1));
  const verde=C('#74803f').lerp(hierba,lejos);
  const col=barro.lerp(verde,suave(d+f*.36,.4,1.94))
    .lerp(C('#504b2f'),suave(-z+campo(.22*x,.15*z)*7,42,57))
    .multiplyScalar(.91+.13*f+.09*campo(x*2,z*2));
  posiciones.push(x,altura(x,z),z);colores.push(col.r,col.g,col.b);
  const k=j*xs.length+i,n=xs.length;
  if(i*j)indices.push(k-n-1,k-1,k-n,k-n,k-1,k);
}
const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.Float32BufferAttribute(posiciones,3));
geo.setAttribute('color',new T.Float32BufferAttribute(colores,3));
geo.setIndex(indices);geo.computeVertexNormals();
// Grano fino y trazos de materia seca en el suelo, sin depender de imágenes externas.
const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=512;
const ctx=lienzo.getContext('2d');
let semilla=727;
function azar(){semilla=semilla*16807%2147483647;return semilla/2147483647}
ctx.fillStyle='#eee';ctx.fillRect(0,0,512,512);
for(let i=0;i<31000;i++){
  const x=azar()*512,y=azar()*512,a=azar()*PI;
  ctx.fillStyle=azar()<.35?'#64422b38':'#ffffdfae';
  ctx.beginPath();ctx.ellipse(x,y,azar()*4+.3,.3+azar()*.9,a,0,PI*2);ctx.fill();
}
const mapa=new T.CanvasTexture(lienzo);mapa.wrapS=mapa.wrapT=T.RepeatWrapping;
mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
const uv=[];for(const z of zs)for(const x of xs)uv.push(x/5,z/5);
geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
const piso=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map:mapa}));
piso.receiveShadow=true;escena.add(piso);
const amplitudPasto={value:1};
const entorno={escena,altura,distancia,pradera,campo,tiempo:tiempoPasto,lugar};
ribera(entorno);sabana({...entorno,amplitudPasto});
const mostrarBosque=bosque({...entorno,tiempo:tiempoCopas});
const animales=fauna({escena,lugar,sol,render,xs,zs,posiciones});
// Reflejo de la misma orilla, visto desde debajo del plano del agua.
const reflejo=new T.WebGLRenderTarget(1024,768);
const agua=new T.Mesh(new T.PlaneGeometry(16,12),new T.ShaderMaterial({
  uniforms:{mapa:{value:reflejo.texture},t:tiempo},
  vertexShader:`varying vec3 p; varying vec2 uvPantalla;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      uvPantalla=gl_Position.xy*.5+.5;
    }`,
  fragmentShader:`uniform sampler2D mapa; uniform float t;
    varying vec3 p; varying vec2 uvPantalla;
    float rand(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float ruido(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);
    }
    void main(){
      vec2 u=p.xz;
      float ola=ruido(u*vec2(2.,26.)+vec2(t*.31,t*.75))-.5;
      float m=ruido(u*vec2(.7,8.)+vec2(-t*.19,t*.43))-.5;
      vec3 imagen=texture2D(mapa,vec2(uvPantalla.x,1.-uvPantalla.y)+vec2(.0016,.009)*(ola+m)).rgb;
      float sol=exp(-pow(abs(p.x-1.8)*.41,2.));
      vec3 color=mix(vec3(.037,.135,.159),vec3(.58,.46,.28),sol*.76+.10+m*.19);
      color=mix(color,imagen,.18+.35*sol);
      color+=vec3(1.,.79,.39)*(smoothstep(.28,.5,ola+m*.53)*(.11+sol*.95));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
}));
agua.rotation.x=-PI/2;
escena.add(agua);

// Guía de la vista. Una celda representa 0,01 m² en planta. El contrato
// sigue teniendo una sola reserva por mancha y no recibe esta cuadrícula.
function superficies(){
  const paso=.1, n=640, origenX=-32, origenZ=-50;
  const ids=new Uint8Array(n*n);
  const matas=lugar.cosas.filter(c=>c.clase==='mata');
  const faltan=matas.map(c=>Math.round(c.area/(paso*paso)));
  // Se compite por la misma superficie una sola vez. La mata de agua
  // tiene preferencia en la franja de tierra pegada a la orilla.
  const opciones=[];
  matas.forEach((c,i)=>{
    const [este,norte]=c.posicion;
    const radio=Math.ceil(Math.sqrt(c.area)*1.08/paso);
    const ix=Math.round((-este-origenX)/paso), iz=Math.round((norte-origenZ)/paso);
    for(let j=max(0,iz-radio);j<min(n,iz+radio);j++){
      const z=origenZ+(j+.5)*paso;
      for(let k=max(0,ix-radio);k<min(n,ix+radio);k++){
        const x=origenX+(k+.5)*paso, d=distancia(x,z);
        if(d<.06)continue;
        const coste=c.junto_al_agua
          ? d-.2*campo(x*.84+4,z*.84-3)-12
          : hypot(x+este+1.12*campo(z*.48,x*.39),z-norte+.84*campo(x*.55,z*.25))
            -3.25*pradera(x,z)+.28*campo(x*.6,z*.6);
        opciones.push({coste,i,celda:j*n+k});
      }
    }
  });
  opciones.sort((a,b)=>a.coste-b.coste);
  for(const {i,celda} of opciones){
    if(faltan[i] && !ids[celda]){
      ids[celda]=i+1;
      faltan[i]--;
    }
  }
  if(faltan.some(Boolean))throw Error('No hay superficie suficiente para las matas');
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
