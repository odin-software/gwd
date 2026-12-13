import * as T from 'three';
import {ganso} from '../../ganso.js';
const escena=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const render=new T.WebGLRenderer({antialias:true});
render.shadowMap.enabled=true;
render.shadowMap.type=T.PCFSoftShadowMap;
document.body.append(render.domElement);
const params=new URLSearchParams(location.search);
const modelo=ganso();
escena.add(modelo.animal);
escena.add(new T.HemisphereLight(0xfff4e0,0xdebc9a,1.55));
const sol=new T.DirectionalLight(0xffe2af,2.5);
sol.position.set(-3,5,1);sol.castShadow=true;
sol.shadow.mapSize.set(2048,2048);
Object.assign(sol.shadow.camera,{left:-1.4,right:1.4,bottom:-1.4,top:1.4});
sol.shadow.normalBias=.002;
escena.add(sol);
const suelo=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshLambertMaterial({color:0x797155}));
suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;
escena.add(suelo);
// Referencias discretas de velocidad en el suelo del estudio. La cámara
// sigue al animal y las huellas de luz se desplazan con la tierra.
const tierra=new T.Group();escena.add(tierra);
let semilla=548;
function azar(){semilla=(1664525*semilla+1013904223)>>>0;return semilla/4294967296}
const guijarros=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),
  new T.MeshLambertMaterial(),420);
const grava=new T.Object3D();
for(let i=0;i<140;i++){
  const x=azar()*4-2,z=azar()*2.8-1.4,r=.003+.012*azar();
  grava.scale.set(r*1.6,r*.34,r);
  grava.rotation.y=6*azar();
  const color=new T.Color(0x786949).multiplyScalar(.66+.64*azar());
  for(let j=-1;j<=1;j++){
    grava.position.set(x+j*4,0,z);
    grava.updateMatrix();
    guijarros.setMatrixAt(i*3+j+1,grava.matrix);
    guijarros.setColorAt(i*3+j+1,color);
  }
}
tierra.add(guijarros);
// Orilla somera para ver el pico sumergido.
const ondas={value:0};
const charco=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{reloj:ondas,nivel:{value:0}},
  vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform float reloj,nivel;
    void main(){
      float d=length(p+vec2(.41,0.));
      float onda=sin(d*148.-reloj*14.)*exp(-d*5.);
      float luz=sin(p.y*54.+sin(p.x*16.-reloj*3.+p.y*11.)+sin(p.x*41.+reloj*2.+p.y*9.));
      vec3 c=mix(vec3(.058,.103,.091),vec3(.16,.25,.24),smoothstep(-.45,.75,p.y));
      c+=vec3(.33,.28,.19)*max(0.,onda)+.012*luz;
      gl_FragColor=vec4(c,nivel*(.76+.1*onda));
      #include <colorspace_fragment>
    }`
}));
charco.rotation.x=-Math.PI/2;escena.add(charco);
// Penumbra en los puntos de apoyo.
const sombras=[];
for(const [x,z,w,h] of [[0,0,.9,.46],[-.05,0,.42,.24]]){
  const sombra=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{fuerza:{value:1}},
    vertexShader:'varying vec2 pos; void main(){pos=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float fuerza;varying vec2 pos; void main(){gl_FragColor=vec4(.11,.07,.03,fuerza*.6*pow(max(0.,1.-dot(pos,pos)),3.));}'
  }));
  sombra.rotation.x=-Math.PI/2;sombra.position.set(x,.0005,z);escena.add(sombra);sombras.push(sombra);
}
escena.background=new T.Color(0x30392f);
escena.fog=new T.Fog(escena.background,1,15);
const botones=[...document.querySelectorAll('[data-vista]')];
const acciones=[...document.querySelectorAll('[data-accion]')];
const estado=document.querySelector('#estado');
const nombres=Object.fromEntries(acciones.map(b=>[b.dataset.accion,b.textContent]));
const lista=Object.keys(nombres).filter(a=>a!=='ciclo');
let vista=0,angulo=0,elevacion=0,pausa=params.has('quieto'),t=Number(params.get('t'))||0;
let lenta=false,modo=lista.find(a=>a!=='quieto'&&params.has(a))||'ciclo';
const secuencia=[['quieto',2],['comer',3.6],['agua',3.9],['andar',4.9],['pedir',2.9],['volar',5.4],['quieto',1.6],['descansar',5.8]];
const duracion=secuencia.reduce((s,[,d])=>s+d,0);
const pesos=Object.fromEntries(lista.map(a=>[a,0]));
let desde=0;
let inicio=0,origen={...pesos},destino='';
function cambiar(accion,inmediato){
  if(accion!==destino){
    origen={...pesos};inicio=inmediato?t-2:t;destino=accion;
    estado.textContent=nombres[accion];
  }
  const f=inmediato?1:T.MathUtils.smoothstep(t-inicio,0,accion==='descansar'||origen.descansar>.1?1.45:.84);
  for(const a of lista)pesos[a]=T.MathUtils.lerp(origen[a],Number(a===destino),f);
}
function avanzar(inmediato=false){
  let accion=modo;
  if(modo==='ciclo'){
    let fase=(t-desde)%duracion;
    for(const [a,d] of secuencia){
      if(fase<d){accion=a;break}
      fase-=d;
    }
  }
  cambiar(accion,inmediato);
}
function pintar(dt=0){
  const {centro:nuca,altura,velocidad}=modelo.animar(t,pesos);
  tierra.position.x=(tierra.position.x+dt*velocidad)%4;
  charco.visible=pesos.agua>.01;
  charco.position.y=.001+.165*pesos.agua;
  ondas.value=t;charco.material.uniforms.nivel.value=pesos.agua;
  sombras.forEach((s,i)=>{
    const contacto=i===1?1-pesos.volar:1-altura*.027;
    s.material.uniforms.fuerza.value=Math.max(0,contacto);
  });
  const cerca=vista===2,aspect=innerWidth/innerHeight;
  const alto=cerca?Math.max(.39,.38/aspect):Math.max(1.23+1.42*pesos.volar,(1.13+1.04*pesos.volar)/aspect);
  cam.top=alto/2;cam.bottom=-cam.top;cam.right=cam.top*aspect;cam.left=-cam.right;
  const centro=cerca
    ? nuca.clone().multiplyScalar(.01).add(new T.Vector3(-.042,0,0))
    : new T.Vector3(-.05,.34+altura*.009-.15*pesos.descansar-.10*(pesos.comer+pesos.agua),0);
  // En vertical, mantener el borde inferior del suelo delante de la cámara.
  const distancia=Math.max(3,(alto*.5-(centro.y-charco.position.y)*Math.cos(elevacion))/Math.sin(elevacion)+.12);
  cam.far=distancia+30;
  escena.fog.near=distancia-2;escena.fog.far=distancia+12;
  cam.position.set(Math.sin(angulo)*Math.cos(elevacion),Math.sin(elevacion),Math.cos(angulo)*Math.cos(elevacion)).multiplyScalar(distancia).add(centro);
  cam.lookAt(centro);cam.updateProjectionMatrix();

  render.render(escena,cam);
}
function elegir(i){
  vista=i;angulo=[0,-.54,-.42][i];elevacion=[.12,31*Math.PI/180,.1][i];
  botones.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  pintar();
}
botones.forEach((b,i)=>b.onclick=()=>elegir(i));
function seleccionar(a){
  modo=a;
  desde=t;
  acciones.forEach(b=>b.setAttribute('aria-pressed',b.dataset.accion===a));
  avanzar(pausa||!destino);pintar();
}
acciones.forEach(b=>b.onclick=()=>seleccionar(b.dataset.accion));
const lento=document.querySelector('#lento');
lento.onclick=()=>{lenta=!lenta;lento.setAttribute('aria-pressed',lenta)};
function actualizar(){document.querySelector('#pausa').textContent=pausa?'Seguir':'Pausa'}
document.querySelector('#pausa').onclick=()=>{pausa=!pausa;actualizar()};
actualizar();
const lienzo=render.domElement;
lienzo.onpointerdown=e=>lienzo.setPointerCapture(e.pointerId);
lienzo.onpointermove=e=>{
  if(!lienzo.hasPointerCapture(e.pointerId))return;
  angulo-=e.movementX*.009;elevacion=T.MathUtils.clamp(elevacion+e.movementY*.007,.05,1.45);
  pintar();
};
function ajustar(){
  render.setPixelRatio(Math.min(devicePixelRatio,2));
  render.setSize(innerWidth,innerHeight);pintar();
}
window.onresize=ajustar;seleccionar(modo);ajustar();
elegir(params.has('cabeza')?2:params.has('mirador')?1:0);
if(params.has('limpio'))document.querySelectorAll('header,nav').forEach(e=>e.hidden=true);
let antes=performance.now();
render.setAnimationLoop(ahora=>{
  const dt=(ahora-antes)/1000;
  if(dt<.016)return;
  antes=ahora;
  if(!pausa){
    const paso=Math.min(dt,.1)*(lenta ? .25 : 1);
    t+=paso;
    avanzar();
    pintar(paso);
  }
});
