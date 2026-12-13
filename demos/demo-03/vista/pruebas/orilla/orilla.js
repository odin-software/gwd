// Estudio visual autónomo. Metros, Y hacia arriba, agua a cota cero.
import * as T from 'three';
const $ = s => document.querySelector(s), params = new URLSearchParams(location.search);
const {cos,sin,abs,max,min,exp,PI,pow,atan2,hypot} = Math;
const V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c);
let semilla=612;
function azar(){semilla=semilla*16807%2147483647;return semilla/2147483647}
const r=(a=0,b=1)=>a+(b-a)*azar(), giro=()=>r(0,2*PI);
const suave=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function campo(x,z){
  return .43*sin(x*1.12+sin(z*1.57))+.29*cos(z*1.92-x*.63)+.18*cos(x*3.9+z*2.34)+.1*sin(z*7.1+x*4.5);
}
const borde=x=>1.1+1.65*sin(.47*x-.4)+.53*sin(x*1.08+1.3)+.22*sin(2*x)-.04*x;
const distancia=(x,z)=>borde(x)-z+.21*campo(x*2,z*2);
function altura(x,z){
  const d=distancia(x,z);
  return .12*Math.tanh(d*1.3)+suave(d,0,5)*(.31+.32*campo(x*.46,z*.46))
    +.045*campo(x*1.7,z*1.7)+suave(d,6,24)*(1.4+1.1*sin(.32*x+.23*z));
}
const claro=(x,z)=>abs(x+2+1.7*sin(z*.83)+.52*z)-.42*campo(x,z);
const escena=new T.Scene(), cam=new T.OrthographicCamera(), espejo=new T.OrthographicCamera();
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
document.body.prepend(render.domElement);
render.shadowMap.enabled=true;
render.shadowMap.type=T.PCFSoftShadowMap;
render.shadowMap.autoUpdate=false;
render.shadowMap.needsUpdate=true;
escena.background=C('#ffdfab');
escena.fog=new T.Fog('#ffe0aa',32,55);
const sol=new T.DirectionalLight('#ffe1a6',3.8);
sol.position.set(12,8,-9);
sol.castShadow=true;
Object.assign(sol.shadow.camera,{left:-17,right:17,bottom:-16,top:16,near:.5,far:50});
sol.shadow.mapSize.set(2048,2048);
sol.shadow.normalBias=.018;
sol.shadow.bias=-.00024;
escena.add(sol,new T.HemisphereLight('#e1ecff','#c58f87',1.54));
const tiempo={value:0};

// Lotes por material. Las hojas reciben una normal común para evitar rayas negras.
class Lote{
  p=[]; c=[]; i=[]; a=[];
  punto(p,c,a=0){
    this.p.push(...p);this.c.push(c.r,c.g,c.b);this.a.push(a);
    return this.a.length-1;
  }
  tira(k){this.i.push(k,k+2,k+1,k+1,k+2,k+3)}
  montar(viento=false,sombra=true){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);
    g.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    if(viento){
      g.setAttribute('brisa',new T.Float32BufferAttribute(this.a,1));
      mat.onBeforeCompile=sh=>{
        sh.uniforms.t=tiempo;
        sh.vertexShader='uniform float t; attribute float brisa;\n'+sh.vertexShader
         .replace('#include <begin_vertex>', 'vec3 transformed=position; transformed.x+=brisa*(sin(position.x*1.6+position.z-t*1.5)+0.35*sin(position.z*3.1-t*2.4));')
         .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal=normalMatrix*vec3(0.,1.,0.);');
        sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
      };
    }
    const mesh=new T.Mesh(g,mat);
    mesh.castShadow=sombra;mesh.receiveShadow=true;
    escena.add(mesh);
    this.p=this.i=this.a=this.c=null;
  }
}
const tierra=new Lote(), hojas=new Lote(), madera=new Lote(), copas=new Lote();
const nx=340,nz=270;
for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=(i-nx/2)*.13,z=j*.13-25,d=distancia(x,z);
  const f=campo(x,z),p=claro(x,z);
  const col=C('#735240').lerp(C('#c69567'),suave(d,0,.87))
    .lerp(C('#81723b'),suave(d,.38,1.75)*suave(p,.2,1.1))
    .lerp(C('#958443'),suave(d,2,4))
    .multiplyScalar((.84+.23*f+r(-.09,.09))*(1-.42*exp(-((x+5)**2+(z+2)**2)/5)));
  const k=tierra.punto([x,altura(x,z),z],col);
  if(i*j)tierra.i.push(k-nx-2,k-1,k-nx-1,k-nx-1,k-1,k);
}
tierra.montar(false,false);

// Tallos curvos, con sombra de contacto pintada desde la raíz.
function mata(x,z,y,h,tono,n,ancho,espiga=false){
  const base=tono.clone().multiplyScalar(.24);
  for(let b=0;b<n;b++){
    const a=giro(),u=cos(a),v=sin(a),l=r(.48,1.17)*h,w=ancho*r(.45,1.24);
    const abre=l*r(.19,.84),sesgo=.14*l;
    const dx=w*v,dz=-w*u;
    const c=tono.clone().multiplyScalar(r(.66,1.26));
    const k=hojas.punto([x-dx,y,z-dz],base);
    hojas.punto([x+dx,y,z+dz],base);
    const X=x+u*abre*.32+sesgo*.35,Z=z+v*abre*.32;
    hojas.punto([X-dx*.7,y+l*.63,Z-dz*.7],c,l*.022);
    hojas.punto([X+dx*.7,y+l*.63,Z+dz*.7],c,l*.022);
    hojas.tira(k);
    hojas.punto([x+u*abre+sesgo,y+l-.26*abre,z+v*abre],c.clone().lerp(C('#ffdf87'),.21),l*.066);
    hojas.i.push(k+2,k+4,k+3);
  }
  if(espiga){
    const c=C(azar()<.44?'#af5736':'#e7b76b');
    for(let j=0;j<3;j++){
      const a=r(-.28,.28)*h,l=h*r(1.02,1.5);
      const k=hojas.punto([x,y,z],base);
      hojas.punto([x+.013,y,z],base);
      hojas.punto([x+a-.012,y+l,z],c,l*.06);
      hojas.punto([x+a+.012,y+l,z],c,l*.06);
      hojas.tira(k);
      hojas.punto([x+a*1.15+.045,y+l*1.17,z],C('#ffdf94'),l*.079);
      hojas.i.push(k+2,k+4,k+3);
    }
  }
}
for(let i=0;i<37000;i++){
  const x=r(-16,16),z=r(-19,4),d=distancia(x,z);
  if(d<.05 || z<-10 && azar()<.44)continue;
  const f=campo(x*.64,z*.64),g=campo(x*1.9,z*1.9),p=claro(x,z);
  const grupo=suave(f+.38*g,-.5,.65),orilla=suave(d,.08,.96);
  const abierta=suave(p,.17,1.2);
  if(azar()>orilla*(.26+.84*grupo)*(.07+.93*abierta))continue;
  const seco=suave(d+f*1.6,1,6);
  const tono=C('#437548').lerp(C('#9bbc50'),grupo).lerp(C('#ca8e45').lerp(C('#e0ba69'),grupo),seco)
    .multiplyScalar(.81+.21*g);
  const h=(.12+pow(grupo,1.8)*(.52+seco*.57))*r(.59,1.31)*(.35+.65*abierta);
  mata(x,z,altura(x,z)-.022,h,tono,z<-9?4:7,.017+h*.022,azar()<seco*.18&&h>.47);
}
// Piedras y volúmenes irregulares de follaje.
const ico=[0,1,2].map(n=>new T.IcosahedronGeometry(1,n).attributes.position);
function bulto(lote,x,y,z,a,b,c,color,detalle=0){
  const geo=ico[detalle],fase=giro();
  for(let i=0;i<geo.count;i+=3){
    const tono=color.clone().multiplyScalar(r(.89,1.09));
    for(let j=i;j<i+3;j++){
      const u=geo.getX(j),v=geo.getY(j),w=geo.getZ(j);
      const s=1+.18*sin(u*6+fase)*cos(w*6+v*4);
      lote.i.push(lote.punto([x+a*u*s,y+b*v*s,z+c*w*s],tono.clone().multiplyScalar(1+v*.32)));
    }
  }
}
for(let i=0;i<1400;i++){
  const x=r(-11,11),z=borde(x)-r(-.13,2);
  const s=r(.013,.073)*(.55+suave(campo(x,z),-.2,.7)*1.6);
  bulto(madera,x,altura(x,z),z,s,s*r(.27,.67),s*r(.6,1.25),C('#745543').lerp(C('#d9ae7d'),azar()));
}
function rama(a,b,ra,rb,col){
  const eje=b.clone().sub(a).normalize();
  const u=eje.clone().cross(V(0,0,1)).normalize(),v=eje.clone().cross(u);
  for(let j=0;j<=8;j++){
    const dir=u.clone().multiplyScalar(cos(j*PI/4)).addScaledVector(v,sin(j*PI/4));
    const tono=col.clone().multiplyScalar(1+.16*cos(j*PI*.75));
    const k=madera.punto(a.clone().addScaledVector(dir,ra),tono);
    madera.punto(b.clone().addScaledVector(dir,rb),tono);
    if(j)madera.tira(k-2);
  }
}
function copa(x,y,z,s){
  const tono=C('#40583c').lerp(C('#91a856'),azar());
  for(let i=0;i<11;i++){
    const a=giro(),l=r(0,.85)*s;
    const X=x+l*cos(a),Y=y+r(-.24,.28)*s,Z=z+l*sin(a);
    const t=tono.clone().multiplyScalar(r(.68,1.08));
    bulto(copas,X,Y,Z,s*.64,s*.5,s*.65,t,1);
    for(let j=0;j<64;j++){
      const ang=giro(),h=r(-1,1),rad=Math.sqrt(1-h*h)*r(.51,.79)*s;
      const xx=X+cos(ang)*rad,yy=Y+h*s*.52,zz=Z+sin(ang)*rad;
      const w=s*r(.047,.14),c=t.clone().multiplyScalar((1.14+h*.67)*r(.72,1.53));
      const k=hojas.punto([xx-w,yy,zz],c,.026);
      hojas.punto([xx,yy+w*.55,zz-w*.42],c,.026);
      hojas.punto([xx+w,yy-w*.32,zz],c,.03);
      hojas.punto([xx,yy-w*.5,zz+w*.57],c,.032);
      hojas.i.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
}
function arbol(x,z,s){
  const pie=V(x,altura(x,z)-.13,z),m=pie.clone().add(V(.31*s,1.25*s,.1));
  const f=m.clone().add(V(-.23*s,1.1*s,.13));
  rama(pie,m,.36*s,.21*s,C('#99775b'));rama(m,f,.21*s,.17*s,C('#c8ab88'));
  // Franjas de corteza siguiendo los dos tramos del tronco.
  for(const [inicio,fin,ancho,alto] of [[pie,m,.36,.21],[m,f,.21,.17]]){
    for(let j=0;j<34;j++){
      const t=(j*.618)%1,a=j*2.4;
      const posicion=k=>inicio.clone().lerp(fin,k).addScaledVector(V(cos(a),0,sin(a)),s*(ancho+(alto-ancho)*k)*.98);
      rama(posicion(t),posicion(min(t+.07+.26*(j%5)/4,1)),s*.023,s*.006,C(['#9b7153','#d1b486','#775640','#e2c7a5'][j%4]));
    }
  }
  const nudo=m.clone().add(V(-.62,.35,.26));
  rama(m,nudo,.12,.065,C('#9e7754'));
  rama(nudo,nudo.clone().add(V(-.39,.58,.03)),.065,.014,C('#bc9970'));
  for(let i=0;i<6;i++){
    const a=i*2.4,l=r(.9,2.22)*s;
    const c=f.clone().add(V(cos(a)*l*.6,r(.42,1.6)*s,sin(a)*l*.6));
    const d=c.clone().add(V(cos(a)*l*.4,r(.67,1.64)*s,sin(a)*l*.4));
    rama(f,c,.135*s,.087*s,C('#d6bd94'));rama(c,d,.087*s,.04*s,C('#b69674'));
    copa(d.x,d.y,d.z,s*r(.89,1.33));
    const raiz=pie.clone().add(V(.91*cos(a)*s,.12,.91*sin(a)*s));
    rama(pie.clone().add(V(0,.45,0)),raiz,.16*s,.025,C('#795038'));
  }
}
arbol(-6.75,-1.6,1.12);arbol(7.55,-5,1.04);
arbol(9,-3,.72);
for(let i=0;i<14;i++)arbol(r(-18,18),r(-21,-13),r(.72,1.51));
for(let i=0;i<55;i++){
  const x=r(-11,11),z=r(-10,1);
  if(claro(x,z)<1.1 || distancia(x,z)<.6)continue;
  const y=altura(x,z),s=r(.26,.68);
  copa(x,y+s*.34,z,s);
}
for(let i=0;i<80;i++){
  const x=r(-11,11),z=r(-8,1);
  if(distancia(x,z)<.3||claro(x,z)<.8)continue;
  for(let j=0;j<14;j++){
    const X=x+r(-.4,.4),Z=z+r(-.3,.3),y=altura(X,Z)+r(.18,.45);
    const k=hojas.punto([X-.04,altura(X,Z),Z],C('#5b692c'));
    hojas.punto([X-.02,altura(X,Z),Z],C('#66723b'));
    hojas.punto([X,y,Z],C('#9ba748'));
    hojas.i.push(k,k+1,k+2);
    bulto(madera,X,y,Z,.034,.044,.035,C(i%3?'#ffe6a3':'#e7ae82'));
  }
}
// Pasto bajo entre macollos y tallos sueltos en los claros.
for(let i=0;i<10500;i++){
  const x=r(-12,12),z=r(-9,3),d=distancia(x,z);
  if(d<.17 || azar()>.61+.32*campo(x*2,z*2) || claro(x,z)<r(-.1,.65))continue;
  const h=r(.05,.24)*suave(d,0,.6);
  mata(x,z,altura(x,z)-.012,h,C('#829448').lerp(C('#dbad5d'),suave(d,1,5)),4,.014);
}
// Juncos discontinuos, en bancos bajos sobre el agua.
for(let i=0;i<430;i++){
  const x=r(-11,11),z=borde(x)+r(.02,.64);
  if(campo(x*1.4,z)<.21||altura(x,z)>.04)continue;
  mata(x,z,-.12,r(.28,.75),C('#788232').lerp(C('#d7a849'),azar()),6,.016);
}
madera.montar();copas.montar();hojas.montar(true,false);

// Reflejo de la misma orilla, visto desde debajo del plano del agua.
const reflejo=new T.WebGLRenderTarget(1024,768);
const agua=new T.Mesh(new T.PlaneGeometry(50,36),new T.ShaderMaterial({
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
      vec3 imagen=texture2D(mapa,vec2(uvPantalla.x,1.-uvPantalla.y)+vec2(.003,.024)*(ola+m)).rgb;
      float sol=exp(-pow(abs(p.x-3.3)*.41,2.));
      vec3 color=mix(vec3(.073,.19,.205),vec3(.58,.46,.28),sol*.76+.18+m*.19);
      color=mix(color,imagen,.46+.14*sol);
      color+=vec3(1.,.79,.39)*(smoothstep(.28,.5,ola+m*.53)*(.11+sol*.95));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
}));
agua.rotation.x=-PI/2;
escena.add(agua);
let alta=params.get('cam')==='2',pausa=params.has('quieto');
function encuadrar(){
  const aspect=innerWidth/innerHeight;
  const h=min(12.8,39/aspect,max(11.3,11/aspect)),w=h*aspect;
  render.setPixelRatio(min(devicePixelRatio,1.6,2048/innerWidth,1600/innerHeight));
  render.setSize(innerWidth,innerHeight,false);
  const ang=(alta?56:31)*PI/180;
  for(const ojo of [cam,espejo]){
    Object.assign(ojo,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:90});
    const centro=aspect<.86?-1.65:0;
    ojo.position.set(centro,32*sin(ang)*(ojo===cam?1:-1),32*cos(ang)-1);
    ojo.lookAt(centro,0,-1);ojo.updateProjectionMatrix();
  }
  agua.visible=false;
  render.clippingPlanes=[new T.Plane(V(0,1,0),0)];
  render.setRenderTarget(reflejo);render.render(escena,espejo);
  render.clippingPlanes=[];
  render.setRenderTarget(null);agua.visible=true;
  render.render(escena,cam);
  $('#alta').setAttribute('aria-pressed',alta);
  $('#baja').setAttribute('aria-pressed',!alta);
}
function boton(){ $('#pausa').textContent=pausa?'Seguir':'Pausa' }
$('#alta').onclick=()=>{alta=true;encuadrar()};
$('#baja').onclick=()=>{alta=false;encuadrar()};
$('#pausa').onclick=()=>{pausa=!pausa;boton()};
window.addEventListener('resize',encuadrar);
encuadrar();boton();
$('#estado').hidden=true;
$('nav').hidden=params.has('limpio');
let antes=performance.now();
render.setAnimationLoop(ahora=>{
  if(pausa||ahora-antes<32)return;
  tiempo.value+=min(.1,(ahora-antes)/1000);antes=ahora;
  render.render(escena,cam);
});
