import * as T from 'three';
const {cos,sin,abs,max,min,PI,hypot}=Math;
const C=c=>new T.Color(c);
const suave=T.MathUtils.smoothstep, limitar=T.MathUtils.clamp;
export function campo(x,z){
  return .41*sin(x*1.12+sin(z*1.57))+.29*cos(z*1.92-x*.63)+.18*cos(x*3.9+z*2.34)+.12*sin(z*7.1+x*4.5);
}
// El observador mira al sur. El este queda a su izquierda.
// La curva de agua se ensancha al oeste y deja una entrada de barro al norte.
export function distancia(x,z){
  const u=x+.45*sin(.88*z),v=z+.49*sin(x*.88+.3)+.23*cos(x*1.72);
  return (hypot(u/5.12,v/3.5)-1)*4.21+.22*campo(x*1.25,z*1.25)+.055*campo(4*x,4*z);
}
export function altura(x,z){
  const d=distancia(x,z);
  const relieve=.35+.31*campo(x*.33,z*.27)+.05*campo(x*1.7,z*1.7);
  const fondo=suave(-z,25,69)*(1.97+.63*campo(x*.17,z*.15));
  return .16*Math.tanh(d*.92)+suave(d,0,4.8)*relieve+fondo+.016*campo(x*3,z*3);
}
export function pradera(x,z){
  const u=x+.78*sin(z*.47),v=z+.73*cos(x*.29);
  const manchas=.49+.67*campo(.25*u,.32*v)+.21*campo(.86*x,.86*z)+.21*campo(.13*x,.12*z);
  const claro=abs(u+3.2*sin(.32*z)+.25*z+1.9*campo(.33*x,.25*z));
  return limitar(manchas*(.17+.83*suave(claro,.63,3.6)),0,1);
}

export function suelo(escena){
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
  return {xs,zs,posiciones,piso};
}

export function charca(escena,tiempo){
  // Reflejo de la misma orilla, visto desde debajo del plano del agua.
  const reflejo=new T.WebGLRenderTarget(1024,768);
  const agua=new T.Mesh(new T.PlaneGeometry(16,12),new T.ShaderMaterial({
    uniforms:{mapa:{value:reflejo.texture},t:tiempo,lluvia:{value:0},luz:{value:1},tinte:{value:C("#ffffff")},reflejo:{value:1.8}},
    vertexShader:`varying vec3 p; varying vec2 uvPantalla;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        uvPantalla=gl_Position.xy*.5+.5;
      }`,
    fragmentShader:`uniform sampler2D mapa; uniform float t,luz,reflejo,lluvia; uniform vec3 tinte;
      varying vec3 p; varying vec2 uvPantalla;
      float rand(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ruido(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);
      }
      void main(){
        vec2 u=p.xz;
        // Romper las bandas largas del reflejo con ondas de distinta escala.
        float giro=ruido(u*3.7+vec2(.12*t,.19*t))-.5;
        float ola=ruido(u*vec2(4.7,26.)+vec2(t*.31,t*.75+giro*1.5))-.5;
        float filo=ruido(u*vec2(15.,87.)+vec2(-.48*t,1.4*t)+giro*2.)-.5;
        float m=ruido(u*vec2(.7,8.)+vec2(-t*.19,t*.43))-.5;
        vec3 imagen=texture2D(mapa,vec2(uvPantalla.x,1.-uvPantalla.y)+vec2(.0016,.009)*(ola+m)).rgb;
        float sol=exp(-pow(abs(p.x-reflejo)*.41,2.));
        vec3 color=mix(vec3(.037,.135,.159),vec3(.58,.46,.28),sol*.76+.10+m*.19);
        color=mix(color,imagen,.18+.35*sol);
        color*=1.+.13*ola+.055*filo;
        color+=vec3(1.,.84,.54)*smoothstep(.26,.59,ola+m*.38+filo*.57)*(.09+sol*.7);
        if(lluvia>0.){
          vec2 celda=u*4.1;
          float fase=t*1.84+rand(floor(celda));
          vec2 indice=floor(celda)+floor(fase)*vec2(5.,7.);
          float edad=fract(fase);
          vec2 centro=.3+.4*vec2(rand(indice),rand(indice+14.));
          float radio=length(fract(celda)-centro);
          float aro=1.-smoothstep(.006,.032,abs(radio-.29*edad));
          color+=vec3(.22,.26,.32)*aro*(1.-edad)*step(rand(indice-7.),lluvia);
        }
        gl_FragColor=vec4(color*luz*tinte,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  agua.rotation.x=-PI/2;
  escena.add(agua);

  return {agua,reflejo};
}

// Guía de la vista. Una celda representa 0,01 m² en planta. El contrato
// sigue teniendo una sola reserva por mancha y no recibe esta cuadrícula.
export function zonas(lugar){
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
  function id(x,z){
    const i=Math.floor((x-origenX)/paso),j=Math.floor((z-origenZ)/paso);
    return i<0||i>=n||j<0||j>=n ? 0 : ids[i+j*n];
  }
  return {ids,id,n,paso,origenX,origenZ,matas};
}
