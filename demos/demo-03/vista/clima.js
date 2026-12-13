import * as T from 'three';

// Colorear cada vértice desde su tono original. El barro conserva la
// humedad de su propia mata cuando deja de llover.
export function cubiertaDelSuelo(piso,zona){
  const {position,color}=piso.geometry.attributes;
  const original=color.array.slice();
  const tierra=new T.Color('#b6875d');
  const grupos=new Map(zona.matas.map(c=>[c.nombre,{vertices:[],ultimo:-1}]));
  for(let i=0;i<position.count;i++){
    const id=zona.id(position.getX(i),position.getZ(i));
    if(id)grupos.get(zona.matas[id-1].nombre).vertices.push(i);
  }
  return cosas=>{
    for(const c of cosas){
      const grupo=grupos.get(c.nombre);
      if(!grupo||(grupo.ultimo===c.mojado && grupo.total===c.verde+c.seco))continue;
      const agua=grupo.ultimo=c.mojado;
      grupo.total=c.verde+c.seco;
      const claro=.84*(1-T.MathUtils.smoothstep(grupo.total,0,.56));
      for(const i of grupo.vertices){
        const r=original[i*3],g=original[i*3+1],b=original[i*3+2];
        const grano=.54+.85*r+g;
        color.setXYZ(i,
          T.MathUtils.lerp(r,tierra.r*grano,claro)*(1-.42*agua),
          T.MathUtils.lerp(g,tierra.g*grano,claro)*(1-.32*agua),
          T.MathUtils.lerp(b,tierra.b*grano,claro)*(1-.23*agua));
      }
      color.needsUpdate=true;
    }
  };
}

// Una cortina en el espacio de la cámara, con profundidad y caída en
// coordenadas del mundo. El terreno y la vegetación ocultan las gotas.
export function precipitacion(escena,viento){
  const cantidad=9600;
  const g=new T.BufferGeometry(),p=[];
  let semilla=457;
  const azar=()=> (semilla=semilla*16807%2147483647)/2147483647;
  for(let i=0;i<cantidad;i++){
    const x=azar(),y=azar(),z=azar();
    p.push(x,y,z,x,y,z);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const u={caida:{value:new T.Vector3()},viento,radio:{value:1},alpha:{value:0},profundidad:{value:1}};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:u,
    vertexShader:`
      uniform vec3 caida; uniform float radio,profundidad;
      uniform vec2 viento;
      varying float op;
      void main(){
        vec3 velocidad=mat3(viewMatrix)*vec3(viento.x*1.7,-7.,viento.y*1.7);
        vec2 tramo=vec2(2.2/projectionMatrix[0][0],2.2/projectionMatrix[1][1]);
        float punta=mod(float(gl_VertexID),2.);
        vec2 avance=caida.xy*(.73+.48*position.z);
        vec2 base=(fract(position.xy+avance/tramo)-.5)*tramo;
        vec3 v=vec3(base,-.18-position.z*profundidad);
        v+=velocidad*punta*(.012+.065*radio)*(.65+.51*position.x);
        op=(.35+.65*position.y)*(1.-punta*.74);
        gl_Position=projectionMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      uniform float alpha;
      varying float op;
      void main(){gl_FragColor=vec4(.78,.86,.92,op*alpha);}
    `
  });
  const lluvia=new T.LineSegments(g,mat);
  lluvia.frustumCulled=false;
  lluvia.layers.set(1);
  escena.add(lluvia);
  const velocidad=new T.Vector3();
  return (dt,camara,d,luz)=>{
    const fuerza=Math.min(1,Math.sqrt(d.lluvia/36));
    lluvia.visible=fuerza>0;
    if(!lluvia.visible)return 0;
    const lejos=T.MathUtils.smoothstep(camara.top/camara.zoom,1,20);
    u.radio.value=lejos;
    u.profundidad.value=camara.position.y/Math.max(.12,camara.matrixWorldInverse.elements[6])+2;
    velocidad.set(viento.value.x*1.7,-7,viento.value.y*1.7).applyQuaternion(camara.quaternion.clone().invert());
    u.caida.value.addScaledVector(velocidad,dt);
    u.alpha.value=(.14+.24*fuerza)*Math.min(1,.19+luz.agua*1.8);
    g.setDrawRange(0,2*Math.ceil(cantidad*fuerza*(.046+.954*lejos)));
    return fuerza;
  };
}
