import * as T from 'three';
import {ualabi} from './ualabi.js';
const escena=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const render=new T.WebGLRenderer({antialias:true});
render.shadowMap.enabled=true;
render.shadowMap.type=T.PCFSoftShadowMap;
document.body.append(render.domElement);
const params=new URLSearchParams(location.search);
let comiendo=params.has('comer');
const erguido=ualabi(),agachado=ualabi(true);
escena.add(erguido.animal,agachado.animal);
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
// Penumbra en los puntos de apoyo.
for(const [x,z,w,h] of [[.1,0,1.4,.63],[.59,.05,.85,.16],[0,.1,.37,.084],[.04,-.1,.37,.084]]){
  const sombra=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 pos; void main(){pos=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 pos; void main(){gl_FragColor=vec4(.11,.07,.03,.6*pow(max(0.,1.-dot(pos,pos)),3.));}'
  }));
  sombra.rotation.x=-Math.PI/2;sombra.position.set(x,.0005,z);escena.add(sombra);
}
escena.background=new T.Color(0x30392f);
escena.fog=new T.Fog(escena.background,1,15);
const botones=[...document.querySelectorAll("nav button:not([id])")];
let vista=0,angulo=0,elevacion=0,pausa=params.has('quieto'),t=0;
function pintar(){
  const cerca=vista===2,aspect=innerWidth/innerHeight;
  const alto=cerca?Math.max(.49,.58/aspect):Math.max(1.36,1.83/aspect);
  cam.top=alto/2;cam.bottom=-cam.top;cam.right=cam.top*aspect;cam.left=-cam.right;
  const centro=cerca
    ? (comiendo ? new T.Vector3(-.45,.18,0) : new T.Vector3(-.39,.61,0))
    : new T.Vector3(.17,.38,0);
  // En vertical, mantener el borde inferior del suelo delante de la cámara.
  const distancia=Math.max(3,(alto*.5-centro.y*Math.cos(elevacion))/Math.sin(elevacion)+.12);
  cam.far=distancia+30;
  escena.fog.near=distancia-2;escena.fog.far=distancia+12;
  cam.position.set(Math.sin(angulo)*Math.cos(elevacion),Math.sin(elevacion),Math.cos(angulo)*Math.cos(elevacion)).multiplyScalar(distancia).add(centro);
  cam.lookAt(centro);cam.updateProjectionMatrix();
  (comiendo?agachado:erguido).animar(t);
  render.render(escena,cam);
}
function elegir(i){
  vista=i;angulo=[0,-.38,-.56][i];elevacion=[.11,31*Math.PI/180,.09][i];
  botones.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  pintar();
}
botones.forEach((b,i)=>b.onclick=()=>elegir(i));
const comer=document.querySelector('#comer');
function postura(){
  erguido.animal.visible=!comiendo;
  agachado.animal.visible=comiendo;
  comer.setAttribute('aria-pressed',comiendo);
}
comer.onclick=()=>{comiendo=!comiendo;postura();pintar()};
postura();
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
window.onresize=ajustar;ajustar();
elegir(params.has('cabeza')?2:params.has('mirador')?1:0);
if(params.has('limpio'))document.querySelectorAll('header,nav').forEach(e=>e.hidden=true);
let antes=performance.now();
render.setAnimationLoop(ahora=>{
  const dt=(ahora-antes)/1000;
  if(dt<.032)return;
  antes=ahora;
  if(!pausa){t+=Math.min(dt,.1);pintar()}
});
