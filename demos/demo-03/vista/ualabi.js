import * as T from 'three';

// Medidas de trabajo en cm. El origen queda entre los pies.
function postura(comiendo,tonos){
  const animal=new T.Group();
  animal.scale.setScalar(.01);
  const piel=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  // Pinceladas cortas en coordenadas del cuerpo para que sigan al modelo.
  piel.onBeforeCompile=sh=>{
    sh.vertexShader='attribute vec3 pelaje; varying vec3 punto;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n punto=pelaje;');
    sh.fragmentShader=`
      varying vec3 punto;
      float grano(vec3 p){
        p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float pelo(vec3 p){
        vec3 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
        return mix(mix(mix(grano(i),grano(i+x),f.x),mix(grano(i+y),grano(i+x+y),f.x),f.y),
          mix(mix(grano(i+z),grano(i+x+z),f.x),mix(grano(i+y+z),grano(i+x+y+z),f.x),f.y),f.z);
      }
    `+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=vec3(punto.x,punto.y+punto.x*.48,punto.z);
      float fino=pelo(p*vec3(2.,10.,9.))-.5;
      float mota=pelo(p*vec3(.58,2.6,2.3))-.5;
      diffuseColor.rgb*=1.+fino*.62+mota*.32;
    `);
  };
  const color=c=>new T.Color(c);
  // Anillos elípticos sobre el eje de cada volumen. El cuarto valor
  // mide el radio de perfil y el quinto, el del costado.
  function forma(filas,pintar,padre=animal,horizontal=false){
    const pos=[],rgb=[],idx=[],n=32;
    const curva=datos=>new T.CatmullRomCurve3(datos,false,'catmullrom',.42);
    const eje=curva(filas.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const radios=curva(filas.map(f=>new T.Vector3(f[3],f[4],0)));
    const pasos=(filas.length-1)*5;
    for(let i=0;i<=pasos;i++){
      const t=i/pasos,o=eje.getPoint(t),d=eje.getTangent(t);
      const arriba=horizontal?new T.Vector3(1,0,0):new T.Vector3(-d.y,d.x,0).normalize();
      const lateral=new T.Vector3().crossVectors(d,arriba);
      const r=radios.getPoint(t);
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,u=Math.cos(a),v=Math.sin(a);
        const p=o.clone().addScaledVector(arriba,u*r.x).addScaledVector(lateral,v*r.y);
        pos.push(...p.toArray());
        const c=typeof pintar==='function'?pintar(t,u,v,p):color(pintar);
        rgb.push(...c.toArray());
        const k=i*n+j,l=i*n+(j+1)%n;
        if(i)idx.push(k-n,l-n,k,l-n,l,k);
      }
    }
    const g=new T.BufferGeometry();
    for(const [nombre,datos] of [['position',pos],['color',rgb]])
      g.setAttribute(nombre,new T.Float32BufferAttribute(datos,3));
    g.setAttribute('pelaje',g.attributes.position.clone());
    g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,piel);m.castShadow=m.receiveShadow=true;padre.add(m);
    return m;
  }
  const suave=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
  const lomo=(t,u)=>color(tonos[0]).lerp(color(tonos[1]),suave(u,.1,1))
    .lerp(color('#edd2a3'),1-suave(u,-.77,-.29));
  // El lomo baja desde la grupa. Los pies y la cola conservan su apoyo.
  const espalda=comiendo ? [
    [-46,13,0,0,0],[-43,16,0,6.5,5.5],[-38,21,0,7.8,7],
    [-32,25,0,11,9.3],[-25,29,0,14,11],[-14,34,0,15,12],
    [-2,37,0,16,14],[10,35,0,14,13],[18,32,0,9,9],[21,30,0,0,0]
  ] : [[-42,61,0,0,0],[-37,60,0,6.6,5.5],[-32,56,0,7.8,7],[-27,50,0,11,9.3],[-21,46,0,14,11],[-10,42,0,15,12],
    [1,39,0,16,14],[11,35,0,14,13],[18,32,0,9,9],[21,30,0,0,0]];
  const cuerpo=forma(espalda,lomo);
  const cola=forma([[9,36,0,0,0],[15,32,0,8,8],[22,24,0,6,6],[30,11,0,4.6,4.5],
    [40,4,1,3.4,3.6],[55,3,3,2.8,3],[76,2.1,7,2,2.1],[91,1.3,9,1.2,1.3],[94,1,9,0,0]],
    (t,u)=>lomo(t,u).lerp(color('#d4aa77'),suave(t,.1,.48)*.63).lerp(color('#49372c'),suave(t,.75,.99)));
  // Solo estos tres volúmenes cambian de forma para alcanzar el pasto.
  const brazoBajo=s=>[[-28,31,s*7,0,0],[-29,26,s*8,5,4],[-27,18,s*9,3.6,3.2],
    [-31,10,s*9,2.5,2.2],[-34,3,s*9,1.5,1.55],[-36,1.24,s*9,1.3,1.5],[-39,.54,s*9,0,0]];
  // El codo se pliega junto al pecho. La muñeca queda por encima
  // de la palma y la mano conserva su grosor hasta los dedos.
  const brazoEchado=s=>[[-29,18,s*7,0,0],[-30,14,s*8,4.7,4],
    [-27,7,s*9,3.5,3.1],[-34,3.3,s*10,2.35,2.3],
    [-40,1.73,s*11,1.61,1.7],[-44,1.24,s*11,1.18,1.64],[-47.5,.56,s*11,0,0]];
  if(comiendo)return {cuerpo,patas:[-1,1].map(s=>({
    mano:forma(brazoBajo(s),'#a56b3e'),
    echada:forma(brazoEchado(s),'#a56b3e').geometry.attributes.position
  }))};
  const cabeza=new T.Group();animal.add(cabeza);


  const cara=forma([[-55,57,0,0,0],[-53,57,0,2.9,3.4],[-48,58.5,0,4,4.1],[-42,60,0,6.4,5.9],
    [-37,61,0,7,6.1],[-33,61,0,5,5],[-31,60,0,0,0]],
    (t,u)=>color(tonos[2]).lerp(color('#503a2c'),suave(u,.26,.76))
      .lerp(color('#f6deb0'),1-suave(u,-.48,-.21)).lerp(color('#fce5b5'),(1-suave(Math.abs(u+.07),.02,.25))*suave(t,.12,.4)*(1-suave(t,.51,.76))).lerp(color('#47342b'),1-suave(t,.06,.36)),cabeza);
  function ovalo(x,y,z,a,b,c,tinte){
    const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:tinte,roughness:.4}));
    m.position.set(x,y,z);m.scale.set(a,b,c);cabeza.add(m);return m;
  }
  ovalo(-54.3,57.5,0,1.45,1.55,2.86,'#291e19');
  const orejas=[],ojos=[],patas=[],labios=[];
  for(const s of [-1,1]){
    labios.push(forma([[-54,55.7,1.8*s,0,0],[-52,55.6,3.02*s,.14,.14],[-50,55.7,3.23*s,.11,.09],[-48,56,3.2*s,0,0]],'#493124',cabeza));
    ojos.push(ovalo(-44,62,4.97*s,2.35,1.64,.8,'#583622'),
    ovalo(-44.3,62,5.4*s,1.46,1.21,.8,'#160f0d'),
    ovalo(-44.9,62.55,6.04*s,.24,.22,.14,'#fff0c9'));
    ojos[ojos.length-3].rotation.z=.2;
    const oreja=new T.Group();oreja.position.set(-36,64,3.6*s);oreja.rotation.y=-s*.52;cabeza.add(oreja);orejas.push(oreja);
    forma([[0,-2,0,0,0],[0,1,0,1.4,1.6],[1,5,1.4*s,1.7,3.1],[2,9,3*s,1.1,2.25],[3,12,4*s,0,0]],
      (t,u)=>color('#ba8658').lerp(color('#432e25'),suave(t,.57,.94))
        .lerp(color('#ebcb98'),suave(u,.1,.48)).lerp(color('#885044'),suave(u,.53,.82)),oreja);
    const z=s*10,des=s===1?0:4;
    const pie=forma([[-12+des,1,z,0,0],[-10+des,1.22,z,1.2,2.1],[-4+des,1.7,z,1.6,2.2],
      [8+des,2.3,z,2.25,2.35],[11+des,2.45,z,1.8,1.8],[12+des,2.4,z,0,0]],
      t=>color('#46342b').lerp(color('#c29d70'),suave(t,.18,.65)));
    // La cadera y la pata comparten superficie. Las secciones horizontales
    // permiten desplazar el talón sin que el pliegue del muslo se cierre.
    const pierna=forma([[6,46.5,z,0,0],[6,45,z,6.3,3.5],[6,41,z,10.6,5.9],
      [6,35,z,13.2,7],[5.5,30,z,13.3,6.9],[4.5,26,z,11.7,6.1],
      [4.2+des*.25,23,z,9,5],[5+des*.65,20.8,z,5.9,3.9],
      [6.6+des*.94,18,z,3.85,3.2],[8+des,14,z,3.2,2.8],
      [9+des,10,z,2.8,2.5],[10+des,4,z,2.2,2],[10+des,2,z,0,0]],
      (t,u,v,p)=>lomo(t,(p.y-33)/13)
        .lerp(color('#eac88e'),1-suave(Math.abs(p.y-32+p.x*.26),1,4.4))
        .lerp(color('#d0a36f'),1-suave(p.y,20,28))
        .lerp(color('#c39462'),1-suave(p.y,13,22)),animal,true);
    const brazo=[[-24,49,s*7,0,0],[-24,43,s*8,5,4],[-23,35,s*9,3.6,3.2],[-26,28,s*8,2.5,2.2],
      [-28,24,s*7,1.5,1.55],[-27,21,s*6,1.45,1.5],[-25,20,s*6,0,0]];
    const mano=forma(brazo,
      t=>color('#a56b3e').lerp(color('#e2bd86'),suave(t,.21,.56)).lerp(color('#3c2921'),suave(t,.58,.81)));
    patas.push({pie,pierna,mano,s,des});
  }
  return {animal,cuerpo,cola,cabeza,cara,labios,ojos,orejas,patas};
}

// Las dos posturas comparten anillos. El pelaje permanece en sus coordenadas
// de reposo y cada articulación recibe el peso de la zona que la rodea.
const {sin,cos,PI}=Math;
const suave=T.MathUtils.smoothstep,mezcla=T.MathUtils.lerp;
function mover(malla,calcular,otra=malla){
  const g=malla.geometry,base=g.attributes.pelaje,fin=otra.geometry.attributes.pelaje;
  const pos=g.attributes.position;
  malla.frustumCulled=false;
  pos.setUsage(T.DynamicDrawUsage);
  return (peso=0)=>{
    const a=base.array,b=fin.array;
    for(let i=0;i<pos.count;i++){
      const j=i*3;
      calcular(pos,i,mezcla(a[j],b[j],peso),mezcla(a[j+1],b[j+1],peso),
        mezcla(a[j+2],b[j+2],peso),Math.floor(i/32)/(pos.count/32-1));
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
  };
}

// Un ciclo en el marco del animal. Durante el apoyo la superficie pasa
// hacia atrás a velocidad constante. En vuelo el pie recupera la distancia.
function paso(fase,apoyo,largo){
  const vuelo=Math.max(0,(fase-apoyo)/(1-apoyo));
  return {x:largo*(fase-apoyo/2-suave(vuelo,0,1)),alza:sin(PI*vuelo),vuelo};
}
// Unidades del modelo en centímetros y tiempo en segundos.
const zancada=22,periodo=1.08;
// La identidad permanece al cambiar de sitio o de postura.
export function ualabi(nombre){
  const tonos=nombre==='ualabi-2'?['#926549','#463632','#896048']:
    nombre==='ualabi-3'?['#cc995d','#886447','#c49263']:['#b77c49','#68442f','#ab794b'];
  const base=postura(false,tonos),baja=postura(true,tonos);
  const {animal,cabeza,orejas,ojos,labios}=base;
  const nuca=new T.Vector3(-39,60,0),centro=new T.Vector3();
  const parpados=ojos.map(o=>o.scale.y);
  let reposo=0,camina=0,salta=0,bocado=0,respira=0,altura=0,cabeceo=0;
  let cadera=0,ejeX=0,morro=0,masca=0,colaX=0,colaY=0,puntaCola=0;
  const linea=[13,16,21,25,29,34,37,35,32,30];
  const torso=mover(base.cuerpo,(p,i,x,y,z,u)=>{
    const cuello=1-suave(u,.12,.55),pecho=sin(PI*u);
    const yReposo=15+5*(1-suave(u,.1,.48))-2*pecho;
    const k=Math.min(8,Math.floor(u*9));
    const suelo=Math.max(.03,yReposo+(y-mezcla(linea[k],linea[k+1],9*u-k))*.94);
    p.setXYZ(i,x+ejeX*cuello-3*reposo*cuello,
      mezcla(y,suelo,reposo)+altura+cadera+(morro+cabeceo)*cuello+respira*pecho,
      z*(1+respira*.023*pecho));
  },baja.cuerpo);
  const ejeCola=[36,32,24,11,4,3,2.1,1.3,1];
  const rabo=mover(base.cola,(p,i,x,y,z,u)=>{
    const raiz=1-suave(u,.08,.52);
    const k=Math.min(7,Math.floor(8*u));
    const grosor=y-mezcla(ejeCola[k],ejeCola[k+1],8*u-k);
    const echado=3.9+11*(1-suave(u,.03,.53))-2.9*suave(u,.5,1);
    const vuelo=30+altura+cadera+(colaY-30-altura-cadera)*suave(u,0,1);
    const girar=salta>0?mezcla(y+cadera*raiz,vuelo+grosor,salta):y+cadera*raiz;
    p.setXYZ(i,x+colaX*(1-raiz)+reposo*5*u+salta*6*u,
      Math.max(.025,mezcla(girar,echado+grosor,reposo)+camina*puntaCola*(1-raiz)),
      z+reposo*14*u*u);
  });
  const mandibula=mover(base.cara,(p,i,x,y,z,u)=>{
    const peso=(1-suave(y,55.4,57.2))*(1-suave(u,.33,.68));
    p.setXYZ(i,x+masca*peso*.15,y-masca*peso*.48,z);
  });
  const apoyos=Array.from({length:4},()=>new T.Vector3());
  const extremidades=base.patas.map(({s,des,pie,pierna,mano},j)=>{
    let dx=0,dy=0,dz=0,inclinacion=0,apoyoX=0,apoyoY=0;
    const talon=10+des;
    const pata=mover(pierna,(p,i,x,y,z,u)=>{
      const tobillo=suave(u,.45,.93);
      const flex=sin(PI*suave(u,.32,1));
      const yDoblada=2+24*Math.pow(Math.max(0,(y-2)/44.5),1.28);
      p.setXYZ(i,x+dx*tobillo-flex*(reposo*2+salta*6+camina*2),
        mezcla(y+altura+cadera+(dy-altura-cadera)*tobillo,yDoblada,reposo),
        z+dz*tobillo+reposo*s*3*flex);
    });
    const {mano:bajaMano,echada}=baja.patas[j];
    const apoyo=bajaMano.geometry.attributes.position;
    const brazo=mover(mano,(p,i,x,y,z,u)=>{
      const punta=suave(u,.28,.81);
      x+=reposo*(echada.getX(i)-apoyo.getX(i));
      y+=reposo*(echada.getY(i)-apoyo.getY(i));
      z+=reposo*(echada.getZ(i)-apoyo.getZ(i));
      p.setXYZ(i,x+apoyoX*punta+salta*(7*sin(PI*u)-6),
        y+altura+(cadera+respira)*(1-punta)+apoyoY*punta+salta*(7*punta-9+4*(1-suave(u,0,.3))),
        z);
    },bajaMano);
    return (peso,lento,rapido,delante)=>{
      dx=camina*lento.x+salta*(rapido.x-des*.75)-reposo*(s===1?12:6);
      dy=camina*lento.alza*4.6+salta*(altura+rapido.alza*10);
      dz=reposo*s*5;
      inclinacion=salta*rapido.alza*.36+camina*.16*sin(2*PI*lento.vuelo)*lento.alza;
      apoyos[j].set(des+dx,dy,s*10+dz);
      pie.rotation.z=inclinacion;
      pie.position.set(talon+dx,2+dy,dz).sub(new T.Vector3(talon,2,0).applyQuaternion(pie.quaternion));
      apoyoX=camina*delante.x;
      apoyoY=camina*delante.alza*3.4;
      apoyos[j+2].set(-36-7*reposo+apoyoX,20*(1-peso)+apoyoY+altura,s*(9+2*reposo));
      pata();brazo(peso);
    };
  });
  const pivote=new T.Vector3();
  function animar(t,pesos){
    const {comer,andar,saltar,descansar,pedir,cansancio=0}=pesos;
    reposo=descansar;camina=andar;salta=saltar;
    const lento=t/periodo%1,rapido=t/.64%1;
    const atras=paso(lento,.62,zancada),delante=paso((lento+.5)%1,.62,zancada);
    const brinco=paso(rapido,.344,78);
    const aire=brinco.vuelo*.42;
    altura=salta*490.5*aire*(.42-aire);
    cadera=-salta*5*sin(PI*Math.min(1,rapido/.344))+camina*(1.55*atras.alza-.55*delante.alza);
    const peso=comer+camina+reposo+salta*.38;
    const ciclo=t%3.8;
    bocado=comer*suave(ciclo,.45,.98)*(1-suave(ciclo,3.03,3.78));
    masca=bocado*(.5+.5*cos(14*t));
    respira=.35*sin(2.65*t)*(1-salta);
    morro=6*bocado+camina*(6+1.3*delante.alza-1.6*atras.alza)+pedir*2;
    cabeceo=-salta*7+respira*.5-cansancio*(1-comer-reposo)*(8-5*camina);
    ejeX=-salta*5-pedir*4-comer*.7*sin(3*t);
    colaX=camina*delante.x;
    puntaCola=delante.alza*2.6;
    colaY=20+altura*.64+7*cos(2*PI*rapido);
    torso(peso);rabo();
    for(const moverPata of extremidades)moverPata(peso,atras,brinco,delante);
    const giro=.94*peso-.65*reposo-.24*bocado-.35*camina-.32*salta-.1*pedir;
    centro.set(-39-6*peso+ejeX-3*reposo,
      60-44.1*peso+altura+cadera+morro+cabeceo+5*reposo,0);
    cabeza.rotation.set(0,.12*pedir*sin(t*3)+reposo*.18,giro);
    cabeza.position.copy(centro).sub(pivote.copy(nuca).applyQuaternion(cabeza.quaternion));
    mandibula();
    for(const labio of labios)labio.position.y=-.24*masca;
    const cerrar=Math.max(reposo*.86,Math.pow(Math.max(0,cos(t*1.46+2)),370));
    ojos.forEach((o,i)=>{
      o.scale.y=parpados[i]*(1-.94*cerrar);
      if(i%3===2)o.visible=cerrar<.42;
    });
    orejas[0].rotation.z=.28-.36*cansancio-.32*salta-.47*reposo+.15*pedir;
    orejas[1].rotation.z=-.27-.36*cansancio+.14*Math.pow(Math.max(0,cos(1.25*t)),30)-.38*salta-.48*reposo;
    return {centro,altura,bocado,velocidad:(camina*zancada/periodo+salta*78/.64)/100};
  }
  return {animal,animar,apoyos};
}
