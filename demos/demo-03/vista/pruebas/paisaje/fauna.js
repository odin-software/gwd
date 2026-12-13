import * as T from 'three';
import {ualabi} from '../ualabi/ualabi.js';

// Tres composiciones de estudio, independientes de la jornada simulada.
// El modelo de referencia representa al mayor. Se conserva la proporción
// entre longitudes suponiendo igual densidad para los tres tamaños.
const muestras=[
  ['pasto','mata-01',-.13,.03,.35,20,'comer'],
  ['ribera','orilla',-.075,-.225,-.35,12,'quieto'],
  ['siesta','resguardo',-1.415,1.37,.17,10,'descansar']
];

// Interpolar sobre los mismos triángulos que se dibujan bajo los pies.
function terreno(xs,zs,posiciones){
  function indice(eje,x){
    let i=0;
    while(eje[i+1]<x)i++;
    return i;
  }
  return (x,z)=>{
    const i=indice(xs,x),j=indice(zs,z);
    const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]);
    const n=xs.length,k=j*n+i;
    const y=p=>posiciones[p*3+1];
    return u+v<=1 ? y(k)*(1-u-v)+u*y(k+1)+v*y(k+n)
      : (u+v-1)*y(k+n+1)+(1-u)*y(k+n)+(1-v)*y(k+1);
  };
}

export function fauna({escena,lugar,sol,render,xs,zs,posiciones}){
  const suelo=terreno(xs,zs,posiciones);
  const focos={};
  const blanco=new T.MeshBasicMaterial({side:T.DoubleSide});
  const solLocal=sol.position.clone().sub(sol.target.position).normalize();
  const ejemplares=muestras.map(([vista,sitio,dx,dz,giro,tamano,accion],i)=>{
    const [este,norte]=lugar.cosas.find(c=>c.nombre===sitio).posicion;
    const x=-este+dx,z=norte+dz,y=suelo(x,z);
    const {animal,animar}=ualabi();
    const apoyo=new T.Group();
    apoyo.position.set(x,y,z);
    const normal=new T.Vector3(suelo(x-.4,z)-suelo(x+.4,z),.8,suelo(x,z-.4)-suelo(x,z+.4)).normalize();
    apoyo.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);
    animal.rotation.y=giro;
    animal.scale.multiplyScalar(Math.cbrt(tamano/20));
    apoyo.add(animal);escena.add(apoyo);
    const pesos={comer:0,andar:0,saltar:0,descansar:0,pedir:0,[accion]:1};
    focos[vista]={x,y,z};

    // Solo el animal proyecta en este pequeño mapa. Así la sombra sigue la
    // cabeza sin tener que volver a dibujar el bosque desde el sol cada vez.
    const capa=i+1;
    animal.traverse(o=>{o.layers.enable(capa);o.castShadow=false});
    const luz=new T.OrthographicCamera(-1.5,1.5,1.5,-1.5,.1,10);
    luz.layers.set(capa);
    luz.position.copy(apoyo.position).addScaledVector(solLocal,5);
    luz.lookAt(apoyo.position);luz.updateMatrixWorld();
    const proy=new T.Matrix4().multiplyMatrices(luz.projectionMatrix,luz.matrixWorldInverse);
    const silueta=new T.WebGLRenderTarget(192,192);
    const g=new T.PlaneGeometry(4,4,44,44);
    g.rotateX(-Math.PI/2);g.translate(x,0,z);
    const p=g.attributes.position;
    for(let k=0;k<p.count;k++)p.setY(k,suelo(p.getX(k),p.getZ(k))+.003);
    const sombra=new T.Mesh(g,new T.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      uniforms:{proy:{value:proy},mapa:{value:silueta.texture},origen:{value:new T.Vector2(x,z)}},
      vertexShader:`uniform mat4 proy; varying vec2 coord,local; uniform vec2 origen;
        void main(){coord=(proy*vec4(position,1.)).xy*.5+.5;local=position.xz-origen;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D mapa;varying vec2 coord,local;
        void main(){
          float a=0.;
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
            a+=texture2D(mapa,coord+vec2(float(i),float(j))/192.).a;
          float contacto=exp(-dot(local*vec2(2.8,7.),local*vec2(2.8,7.)));
          gl_FragColor=vec4(.09,.06,.035,.046*a+.27*contacto);
        }`
    }));
    escena.add(sombra);
    return {animar,pesos,luz,silueta};
  });
  function actualizar(t){
    const fondo=escena.background,actualizarSol=render.shadowMap.needsUpdate;
    const alfa=render.getClearAlpha();
    escena.background=null;escena.overrideMaterial=blanco;
    render.setClearAlpha(0);render.shadowMap.needsUpdate=false;
    for(const {animar,pesos,luz,silueta} of ejemplares){
      animar(t,pesos);
      render.setRenderTarget(silueta);render.render(escena,luz);
    }
    render.setRenderTarget(null);render.setClearAlpha(alfa);
    render.shadowMap.needsUpdate=actualizarSol;
    escena.overrideMaterial=null;escena.background=fondo;
  }
  actualizar(0);
  return {focos,actualizar};
}
