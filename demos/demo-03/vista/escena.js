// Misma orientación que el Mirador: este hacia -X, norte hacia +Z.
import * as THREE from 'three';
import { campo, distancia, altura, pradera, suelo, charca, zonas } from './terreno.js';
import { cubiertaDelSuelo, precipitacion } from './clima.js';
import { franja, juncias, puestos as puestosBarro } from './barro.js';
import { contactos } from './contacto.js';
import { bosque } from './bosque.js';
import { sabana } from './sabana.js';
import { ribera } from './ribera.js';

const angulo = 31 * Math.PI/180;
export const MIRA = new THREE.Vector3(0,0,-26);
export const OJO = new THREE.Vector3(0,75*Math.sin(angulo),75*Math.cos(angulo)).add(MIRA);

// Una reserva por mancha. El índice cero conserva el tapiz ambiental.
// La raíz decide la pertenencia de toda la planta, también en la orilla.
function cobertura(zona,barro) {
  const indices = new Map(zona.matas.map((c,i)=>[c.nombre,i+1]));
  const valores = Array.from({length:indices.size+1},()=>new THREE.Vector2(1,0));
  const foco = new THREE.Vector4();
  const conectados=new WeakSet();
  function conectar(g,mat,instancias) {
    const raices = g.attributes.raiz;
    const codigos = new Float32Array(raices.count);
    for (let i=0;i<raices.count;i++) {
      const x=raices.getX(i),z=raices.getZ(i);
      codigos[i]=barro?.contiene(x,z)?-1:zona.id(x,z);
    }
    const Atributo = instancias ? THREE.InstancedBufferAttribute : THREE.BufferAttribute;
    g.setAttribute('zona',new Atributo(codigos,1));
    if(conectados.has(mat))return;
    conectados.add(mat);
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
        ${instancias?'':'attribute vec3 raiz; attribute float altoPlanta;'}
      `+sh.vertexShader.replace('#include <project_vertex>',`
        float alturaHoja=${instancias?'forma.x':'altoPlanta'};
        if(zona<0.)transformed=raiz;
        if(zona>.5){
          vec2 r=reservas[int(zona)];
          float total=clamp(r.x+r.y,0.,1.);
          float verde=r.x/max(.001,r.x+r.y);
          float orden=clamp(.5+.24*sin(raiz.x*1.7+raiz.z)+.23*sin(raiz.z*2.6-raiz.x*.9)
            +.12*sin(raiz.x*18.+raiz.z*17.),.05,.95);
          float queda=smoothstep(orden-.08,orden+.08,total);
          // Las cañas secas que quedan siguen altas. Los brotes aparecen
          // escalonados para que una reserva pequeña no cubra toda la mata.
          float crecimiento=mix(1.,.12+.88*sqrt(total),verde);
          float cobertura=mix(queda,smoothstep(orden*.58-.12,orden*.58+.12,total),verde);
          float alto=mix(.045,crecimiento,cobertura*smoothstep(0.,.09,total));
          alturaHoja*=alto;
          transformed.y=raiz.y+(transformed.y-raiz.y)*alto;
          transformed.xz=mix(raiz.xz,transformed.xz,.36+.64*alto);
          vec3 tono=mix(vec3(.71,.34,.083),vec3(.112,.315,.061),smoothstep(orden-.17,orden+.17,verde));
          float brillo=dot(vColor.rgb,vec3(.30,.58,.12));
          vColor.rgb=mix(vColor.rgb,tono*clamp(brillo*3.25,.18,1.35),.84);
        }
        if(foco.w>.5){
          // Bajar solo lo que se interpone entre el ojo y el animal.
          // Conservar las hojas bajas y dejar crecer el fondo.
          vec3 eje=normalize(cameraPosition-foco.xyz);
          float horizontal=length(eje.xz);
          vec2 frente=eje.xz/max(.001,horizontal);
          vec2 delta=raiz.xz-foco.xz;
          float fondo=dot(delta,frente);
          float lado=abs(dot(delta,vec2(-frente.y,frente.x)));
          float peso=smoothstep(.02,.32,horizontal)*smoothstep(-.59,-.14,fondo)*(1.-smoothstep(.5,.96,lado));
          float limite=max(.092,foco.y-raiz.y-.32+max(0.,fondo-.34)*eje.y/max(.08,horizontal));
          float h=max(.001,alturaHoja);
          float escala=mix(1.,min(1.,limite/h),peso);
          transformed.y=raiz.y+(transformed.y-raiz.y)*escala;
          transformed.xz=mix(raiz.xz,transformed.xz,.23+.77*escala);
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
  const {piso}=suelo(escena);
  const apoyar=contactos(piso.material);
  const zona=zonas(lugar),barro=franja(lugar,zona),pasto=cobertura(zona,barro);
  const reloj={value:0},brisa={value:0},copas={value:0},amplitudPasto={value:1};
  const viento={value:new THREE.Vector2()},objetivoViento=new THREE.Vector2();
  const pintarMatas=cubiertaDelSuelo(piso,zona),llover=precipitacion(escena,viento);
  const pintarBarro=barro&&juncias(escena,piso,barro,brisa,viento);
  function pintarSuelo(cosas){
    pintarMatas(cosas);
    if(!barro)return;
    const reserva=cosas.find(c=>c.nombre===barro.cosa.nombre);
    if(reserva?.verde!=null)pintarBarro(reserva);
  }
  const entorno={escena,viento,altura,distancia,pradera,campo,tiempo:brisa,lugar,reservas:pasto};
  ribera({...entorno,vientoAire:viento});
  sabana({...entorno,densidad,amplitudPasto,zona});
  const pies=[];
  bosque({...entorno,tiempo:copas,pies})(false);
  const {agua,reflejo}=charca(escena,reloj);
  const espejo=new THREE.OrthographicCamera();
  const corte=[new THREE.Plane(new THREE.Vector3(0,1,0),0)];
  const frustum=new THREE.Frustum(), matriz=new THREE.Matrix4();
  let ultimo=-10;
  const previa=new THREE.Matrix4();
  function actualizar(dt,camara,render,luz,cerca,d){
    // El contrato da el origen del viento, este hacia -X y norte hacia +Z.
    const a=THREE.MathUtils.degToRad(d.viento_rumbo);
    objetivoViento.set(Math.sin(a),-Math.cos(a)).multiplyScalar(Math.min(1.8,d.viento_fuerza/12));
    viento.value.lerp(objetivoViento,1-Math.exp(-dt*2));
    reloj.value+=dt;
    brisa.value+=dt*(cerca ? .25 : 1);
    copas.value+=dt*(cerca ? .4 : 1);
    amplitudPasto.value=cerca ? .32 : 1;
    const u=agua.material.uniforms;
    u.lluvia.value=llover(dt,camara,d,luz);
    u.luz.value=luz.agua;
    u.tinte.value.copy(luz.tinte);
    u.reflejo.value=luz.reflejo;
    // El reflejo cambia con la cámara y el cielo, las ondas en cada cuadro.
    matriz.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse);
    if(reloj.value-ultimo<.25 && previa.equals(matriz))return;
    if(!frustum.setFromProjectionMatrix(matriz).intersectsObject(agua))return;
    ultimo=reloj.value;
    previa.copy(matriz);
    espejo.copy(camara);
    espejo.layers.disable(1);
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
    if(c===barro?.cosa){
      // Dejar el pico y la silueta de cada ganso libres desde el mirador.
      const [dx,dz]=puestosBarro[n];
      x+=dx;z+=dz;
    } else if(c.clase==='mata'){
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
  return {pasto,sitioDe,actualizar,altura,apoyar,pintarSuelo};
}
