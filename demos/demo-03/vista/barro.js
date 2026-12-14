import * as T from 'three';
import {altura,campo,distancia} from './terreno.js';

// Una sola reserva. La cuadrícula decide dónde se dibuja, nunca cuánto hay.
export function franja(lugar,zona){
  const cosa=lugar.cosas.find(c=>c.clase==='barro');
  if(!cosa)return null;
  const {paso,n,origenX,origenZ,ids}=zona;
  const [este,norte]=cosa.posicion;
  const [arbolE,arbolN]=lugar.cosas.find(c=>c.nombre==='sombra-agua').posicion;
  const indice=(x,z)=>{
    const i=Math.floor((x-origenX)/paso),j=Math.floor((z-origenZ)/paso);
    return i<0||i>=n||j<0||j>=n?-1:i+n*j;
  };
  const pendientes=new Map();
  for(let j=0;j<n;j++){
    const z=origenZ+(j+.5)*paso, v=z-norte;
    if(Math.abs(v)>8)continue;
    for(let i=0;i<n;i++){
      const x=origenX+(i+.5)*paso, e=-x;
      if(e<este-5.2||e>este+4.8||Math.hypot(e-arbolE,z-arbolN)<2.6)continue;
      const k=i+j*n;
      let libre=distancia(x,z)>.2;
      for(let a=-2;a<=2&&libre;a++)for(let b=-2;b<=2;b++)if(ids[k+a*n+b])libre=false;
      if(libre)pendientes.set(k,{k,x,z,coste:Math.hypot(e,1.12*v)+.2*v*v+.34*v+3*Math.max(0,este-3.4-e)+.41*campo(x*1.35,z*1.3)});
    }
  }
  // Crecer desde el centro por lados contiguos, sin islas sueltas.
  const dentro=new Set(),celdas=[];
  const limite=Math.round(cosa.area/(paso*paso));
  const borde=[];
  function sumar(k){
    if(!pendientes.has(k))return;
    borde.push(pendientes.get(k));
    pendientes.delete(k);
  }
  sumar(indice(-este,norte));
  while(borde.length&&celdas.length<limite){
    let mejor=0;
    for(let i=1;i<borde.length;i++)if(borde[i].coste<borde[mejor].coste)mejor=i;
    const [celda]=borde.splice(mejor,1),k=celda.k;
    dentro.add(k);celdas.push(celda);
    sumar(k-1);sumar(k+1);sumar(k-n);sumar(k+n);
  }
  return {cosa,celdas,contiene:(x,z)=>dentro.has(indice(x,z))};
}

export const puestos=[[.45,.85],[-.89,-1.13]];

// Las bases de juncia y los huecos entre ellas hacen visible una reserva
// enterrada. El orden es estable incluso al retroceder en el taller.
export function juncias(escena,piso,barro,tiempo,viento){
  const {position,color}=piso.geometry.attributes;
  const tierra=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i);
    if(!barro.contiene(x,z))continue;
    const veta=campo(x*1.5,z*2.2)+.38*campo(x*5,z*7);
    const vecinos=[[-.42,0],[.42,0],[0,.42],[0,-.42]].filter(([a,b])=>barro.contiene(x+a,z+b)).length;
    const previo=new T.Color().fromBufferAttribute(color,i);
    const mezcla=T.MathUtils.clamp(.04+.22*vecinos+.19*veta,0,1);
    const seco=new T.Color('#bc885e').multiplyScalar(.88+.44*veta).lerp(previo,1-mezcla);
    const mojado=new T.Color('#71503d').multiplyScalar(.88+.58*veta).lerp(previo,1-mezcla);
    tierra.push({i,seco,mojado});
  }
  let semilla=313;
  const azar=()=> (semilla=semilla*16807%2147483647)/2147483647;
  const grupos=[];
  const [e,n]=barro.cosa.posicion;
  for(const {x,z} of barro.celdas){
    if(puestos.some(([dx,dz])=>Math.hypot(x+e-dx,z-n-dz)<.59))continue;
    const mancha=campo(x*1.8,z*1.6);
    if(azar()>.101+.09*mancha)continue;
    grupos.push({x,z,orden:azar()-.4*mancha});
  }
  grupos.sort((a,b)=>a.orden-b.orden);
  const posiciones=[],colores=[],flexion=[],cortes=[0];
  function punto(x,y,z,c){posiciones.push(x,y,z);colores.push(c.r,c.g,c.b)}
  for(const {x,z} of grupos){
    const y=altura(x,z)-.034, h=.10+.21*azar();
    const base=new T.Color('#694018'), tallo=new T.Color('#93873e');
    const punta=new T.Color('#808932').lerp(new T.Color('#ded676'),azar());
    for(let i=0;i<8;i++){
      const a=2.4*i+azar(),u=Math.cos(a),v=Math.sin(a);
      const l=h*(.62+azar()*.54),r=h*(.24+azar()*.48),w=.008+azar()*.014;
      const hoja=(t,lado,c)=>{
        punto(x+r*u*t*t+w*v*lado,y+l*(t-.15*t*t*t),z+r*v*t*t-w*u*lado,c);
        flexion.push(l*t*t);
      };
      hoja(0,-1,base);hoja(0,1,base);hoja(.52,1,tallo);
      hoja(0,-1,base);hoja(.52,1,tallo);hoja(.52,-1,tallo);
      hoja(.52,-1,tallo);hoja(.52,1,tallo);hoja(1,0,punta);
    }
    cortes.push(posiciones.length/3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(posiciones,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3));
  geo.computeVertexNormals();
  const brotes=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  geo.setAttribute('flexion',new T.Float32BufferAttribute(flexion,1));
  brotes.material.onBeforeCompile=sh=>{
    sh.uniforms.brisa=tiempo;
    sh.uniforms.viento=viento;
    sh.vertexShader='uniform float brisa; uniform vec2 viento; attribute float flexion;\n'+
      sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.xz+=flexion*viento*(.044+.033*sin(position.x*1.7+position.z-brisa*1.46));
      `);
  };
  brotes.receiveShadow=true;
  escena.add(brotes);
  let humedad;
  const tono=new T.Color();
  return ({verde,mojado})=>{
    geo.setDrawRange(0,cortes[Math.ceil(verde*grupos.length)]);
    if(mojado===humedad)return;
    humedad=mojado;
    for(const {i,seco,mojado:h} of tierra){
      tono.copy(seco).lerp(h,mojado);
      color.setXYZ(i,tono.r,tono.g,tono.b);
    }
    color.needsUpdate=true;
  };
}
