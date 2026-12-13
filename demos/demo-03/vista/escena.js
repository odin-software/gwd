// Misma orientación que el Mirador: este hacia -X, norte hacia +Z.
import * as THREE from 'three';
import { campo, distancia, altura, pradera, suelo, charca, zonas } from './terreno.js';
import { bosque } from './bosque.js';
import { sabana } from './sabana.js';
import { ribera } from './ribera.js';

const angulo = 31 * Math.PI/180;
export const MIRA = new THREE.Vector3(0,0,-26);
export const OJO = new THREE.Vector3(0,75*Math.sin(angulo),75*Math.cos(angulo)).add(MIRA);

// Una reserva por mancha. El índice cero conserva el tapiz ambiental.
// La raíz decide la pertenencia de toda la planta, también en la orilla.
function cobertura(zona) {
  const indices = new Map(zona.matas.map((c,i)=>[c.nombre,i+1]));
  const valores = Array.from({length:indices.size+1},()=>new THREE.Vector2(1,0));
  const foco = new THREE.Vector4();
  function conectar(g,mat,instancias) {
    const raices = g.attributes.raiz;
    const codigos = new Float32Array(raices.count);
    for (let i=0;i<raices.count;i++) codigos[i]=zona.id(raices.getX(i),raices.getZ(i));
    const Atributo = instancias ? THREE.InstancedBufferAttribute : THREE.BufferAttribute;
    g.setAttribute('zona',new Atributo(codigos,1));
    const original=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>instancias?'sabana-viva':'ribera-viva';
    mat.onBeforeCompile=sh=>{
      original(sh);
      sh.uniforms.reservas={value:valores};
      sh.uniforms.foco={value:foco};
      sh.vertexShader=`
        uniform vec2 reservas[${valores.length}];
        uniform vec4 foco;
        attribute float zona;
        ${instancias?'':'attribute vec3 raiz;'}
      `+sh.vertexShader.replace('#include <project_vertex>',`
        if(zona>.5){
          vec2 r=reservas[int(zona)];
          float total=clamp(r.x+r.y,0.,1.);
          float verde=r.x/max(.001,r.x+r.y);
          float orden=clamp(.5+.24*sin(raiz.x*1.7+raiz.z)+.23*sin(raiz.z*2.6-raiz.x*.9)
            +.12*sin(raiz.x*18.+raiz.z*17.),.05,.95);
          float queda=smoothstep(orden-.08,orden+.08,total);
          float crecimiento=mix(1.,.25+.75*total,verde);
          float alto=mix(.08,crecimiento,mix(queda,1.,verde*.72));
          transformed.y=raiz.y+(transformed.y-raiz.y)*alto;
          transformed.xz=mix(raiz.xz,transformed.xz,.36+.64*alto);
          vec3 tono=mix(vec3(.72,.39,.11),vec3(.27,.37,.09),smoothstep(orden-.17,orden+.17,verde));
          float brillo=dot(vColor.rgb,vec3(.30,.58,.12));
          vColor.rgb=mix(vColor.rgb,tono*clamp(brillo*3.4,.22,1.35),.73);
        }
        if(foco.w>.5){
          vec3 eje=normalize(cameraPosition-foco.xyz);
          vec3 delta=raiz-foco.xyz;
          float radio=length(delta-eje*max(0.,dot(eje,delta)));
          transformed=mix(raiz,transformed,smoothstep(.51,1.03,radio));
        }
        #include <project_vertex>
      `);
    };
  }
  return {
    conectar,
    poner(nombre,verde,seco) {
      const i=indices.get(nombre);
      if(i)valores[i].set(verde,seco);
    },
    despejar(p) { if(p)foco.set(p.x,p.y,p.z,1);else foco.w=0; }
  };
}

export function crearRincon(escena,lugar,{densidad=11}={}) {
  suelo(escena);
  const zona=zonas(lugar),pasto=cobertura(zona);
  const reloj={value:0},brisa={value:0},copas={value:0},amplitudPasto={value:1};
  const entorno={escena,altura,distancia,pradera,campo,tiempo:brisa,lugar,reservas:pasto};
  ribera(entorno);
  sabana({...entorno,densidad,amplitudPasto});
  const pies=[];
  bosque({...entorno,tiempo:copas,pies})(false);
  const {agua,reflejo}=charca(escena,reloj);
  const espejo=new THREE.OrthographicCamera();
  const corte=[new THREE.Plane(new THREE.Vector3(0,1,0),0)];
  const frustum=new THREE.Frustum(), matriz=new THREE.Matrix4();
  let ultimo=-10;
  const previa=new THREE.Matrix4();
  function actualizar(dt,camara,render,luz,cerca){
    reloj.value+=dt;
    brisa.value+=dt*(cerca ? .25 : 1);
    copas.value+=dt*(cerca ? .4 : 1);
    amplitudPasto.value=cerca ? .32 : 1;
    agua.material.uniforms.luz.value=luz;
    // El reflejo cambia con la cámara y el cielo, las ondas en cada cuadro.
    matriz.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse);
    if(reloj.value-ultimo<.25 && previa.equals(matriz))return;
    if(!frustum.setFromProjectionMatrix(matriz).intersectsObject(agua))return;
    ultimo=reloj.value;
    previa.copy(matriz);
    espejo.copy(camara);
    espejo.position.y*=-1;
    const objetivo=camara.getWorldDirection(new THREE.Vector3());
    objetivo.y*=-1;
    espejo.lookAt(objetivo.add(espejo.position));
    agua.visible=false;
    render.clippingPlanes=corte;
    render.setRenderTarget(reflejo);
    render.render(escena,espejo);
    render.setRenderTarget(null);
    render.clippingPlanes=[];
    agua.visible=true;
  }

  const sitios=new Map(lugar.cosas.map(c=>[c.nombre,c]));
  // Elegir puestos una vez por reparto. Dejar libres el tronco y la línea
  // de visión inicial sin quitar árboles ni mover el sitio del contrato.
  const puestos=new Map();
  function sitioDe(nombre,n,total) {
    const clave=nombre+'/'+n+'/'+total;
    if(puestos.has(clave))return puestos.get(clave);
    const c=sitios.get(nombre);
    if(!c)return null;
    const [este,norte]=c.posicion;
    let x=-este,z=norte;
    if(c.clase==='mata'){
      const id=zona.matas.indexOf(c)+1;
      const a=c.junto_al_agua?Math.PI/2+(n-(total-1)/2)*.57:n*2.4+.7;
      const radio=c.junto_al_agua?4.9:1.9*Math.sqrt(n/total);
      // Buscar el puesto más próximo dentro del contorno aprobado.
      let mejor=Infinity;
      for(let i=0;i<90;i++){
        const r=radio+.14*(i%11-5),b=a+.08*(Math.floor(i/11)-4);
        const u=-este+r*Math.cos(b)*(c.junto_al_agua?1.35:1),v=norte+r*Math.sin(b);
        if(zona.id(u,v)!==id)continue;
        const coste=Math.abs(r-radio)+Math.abs(b-a);
        if(coste<mejor){x=u;z=v;mejor=coste}
      }
    } else {
      const radio=c.nombre==='resguardo'?2.3:1.35;
      let mejor=Infinity;
      for(let i=0;i<64;i++){
        const a=.7+n*2.4+i*2.4, r=radio*(.45+.55*((i*13)%64)/63);
        const u=-este+r*Math.cos(a),v=norte+r*Math.sin(a);
        let coste=Math.abs(r-radio*.8);
        for(const pie of pies){
          const dx=pie.x-u,dz=pie.z-v;
          if(Math.abs(dx)>4||Math.abs(dz)>4)continue;
          const paso=THREE.MathUtils.clamp(dz,0,2.7);
          coste+=12*Math.max(0,.87+.16*pie.s-Math.hypot(dx-paso*.23,dz-paso));
        }
        for(let k=0;k<n;k++){
          const otro=sitioDe(nombre,k,total);
          coste+=10*Math.max(0,1.6-Math.hypot(otro.x-u,otro.z-v));
        }
        if(coste<mejor){x=u;z=v;mejor=coste}
      }
    }
    const puesto=new THREE.Vector3(x,altura(x,z),z);
    puestos.set(clave,puesto);
    return puesto;
  }
  return {pasto,sitioDe,actualizar,altura};
}

// Modelo provisional del ganso.
export function crearGanso() {
  const g = new THREE.Group();
  const b = new THREE.MeshLambertMaterial({ color: '#e8e6e0' }), n = new THREE.MeshLambertMaterial({ color: '#1b1b1d' });
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.25, 4, 8), b); cuerpo.rotation.x = Math.PI / 2; cuerpo.position.y = 0.42; g.add(cuerpo);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.35, 6), n); cuello.position.set(0, 0.68, 0.2); g.add(cuello);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), n); cab.position.set(0, 0.86, 0.22); g.add(cab);
  const patas = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.03), new THREE.MeshLambertMaterial({ color: '#c96a3a' })); patas.position.y = 0.15; g.add(patas);
  g.traverse((o) => { o.castShadow = true; });
  return g;
}
