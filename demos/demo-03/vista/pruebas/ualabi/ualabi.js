import * as T from 'three';

// Medidas de trabajo en cm. El origen queda entre los pies.
export function ualabi(comiendo=false){
  const animal=new T.Group();
  animal.scale.setScalar(.01);
  const piel=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  // Pinceladas cortas en coordenadas del cuerpo para que sigan al modelo.
  piel.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 punto;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n punto=position;');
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
    g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,piel);m.castShadow=m.receiveShadow=true;padre.add(m);
    return m;
  }
  const suave=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
  const lomo=(t,u)=>color('#b77c49').lerp(color('#68442f'),suave(u,.1,1))
    .lerp(color('#edd2a3'),1-suave(u,-.77,-.29));
  // El lomo baja desde la grupa. Los pies y la cola conservan su apoyo.
  const espalda=comiendo ? [
    [-46,13,0,0,0],[-43,16,0,6.5,5.5],[-38,21,0,7.8,7],
    [-32,25,0,11,9.3],[-25,29,0,14,11],[-14,34,0,15,12],
    [-2,37,0,16,14],[10,35,0,14,13],[18,32,0,9,9],[21,30,0,0,0]
  ] : [[-42,61,0,0,0],[-37,60,0,6.6,5.5],[-32,56,0,7.8,7],[-27,50,0,11,9.3],[-21,46,0,14,11],[-10,42,0,15,12],
    [1,39,0,16,14],[11,35,0,14,13],[18,32,0,9,9],[21,30,0,0,0]];
  forma(espalda,lomo);
  forma([[9,36,0,0,0],[15,32,0,8,8],[22,24,0,6,6],[30,11,0,4.6,4.5],
    [40,4,1,3.4,3.6],[55,3,3,2.8,3],[76,2.1,7,2,2.1],[91,1.3,9,1.2,1.3],[94,1,9,0,0]],
    (t,u)=>lomo(t,u).lerp(color('#d4aa77'),suave(t,.1,.48)*.63).lerp(color('#49372c'),suave(t,.75,.99)));
  const cabeza=new T.Group();animal.add(cabeza);
  if(comiendo){
    // Girar el cráneo completo alrededor de la nuca.
    cabeza.rotation.z=.94;
    cabeza.position.set(-45,15.9,0).sub(new T.Vector3(-39,60,0).applyQuaternion(cabeza.quaternion));
  }

  forma([[-55,57,0,0,0],[-53,57,0,2.9,3.4],[-48,58.5,0,4,4.1],[-42,60,0,6.4,5.9],
    [-37,61,0,7,6.1],[-33,61,0,5,5],[-31,60,0,0,0]],
    (t,u)=>color('#ab794b').lerp(color('#503a2c'),suave(u,.26,.76))
      .lerp(color('#f6deb0'),1-suave(u,-.48,-.21)).lerp(color('#fce5b5'),(1-suave(Math.abs(u+.07),.02,.25))*suave(t,.12,.4)*(1-suave(t,.51,.76))).lerp(color('#47342b'),1-suave(t,.06,.36)),cabeza);
  function ovalo(x,y,z,a,b,c,tinte){
    const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:tinte,roughness:.4}));
    m.position.set(x,y,z);m.scale.set(a,b,c);cabeza.add(m);return m;
  }
  ovalo(-54.3,57.5,0,1.45,1.55,2.86,'#291e19');
  const orejas=[];
  for(const s of [-1,1]){
    forma([[-54,55.7,1.8*s,0,0],[-52,55.6,3.02*s,.14,.14],[-50,55.7,3.23*s,.11,.09],[-48,56,3.2*s,0,0]],'#493124',cabeza);
    ovalo(-44,62,4.97*s,2.35,1.64,.8,'#583622').rotation.z=.2;
    ovalo(-44.3,62,5.4*s,1.46,1.21,.8,'#160f0d');
    ovalo(-44.9,62.55,6.04*s,.24,.22,.14,'#fff0c9');
    const oreja=new T.Group();oreja.position.set(-36,64,3.6*s);oreja.rotation.y=-s*.52;cabeza.add(oreja);orejas.push(oreja);
    forma([[0,-2,0,0,0],[0,1,0,1.4,1.6],[1,5,1.4*s,1.7,3.1],[2,9,3*s,1.1,2.25],[3,12,4*s,0,0]],
      (t,u)=>color('#ba8658').lerp(color('#432e25'),suave(t,.57,.94))
        .lerp(color('#ebcb98'),suave(u,.1,.48)).lerp(color('#885044'),suave(u,.53,.82)),oreja);
    const z=s*10,des=s===1?0:4;
    forma([[-12+des,1,z,0,0],[-10+des,1.22,z,1.2,2.1],[-4+des,1.7,z,1.6,2.2],
      [8+des,2.3,z,2.25,2.35],[11+des,2.45,z,1.8,1.8],[12+des,2.4,z,0,0]],
      t=>color('#46342b').lerp(color('#c29d70'),suave(t,.18,.65)));
    // La cadera y la pata comparten superficie. Las secciones horizontales
    // permiten desplazar el talón sin que el pliegue del muslo se cierre.
    forma([[6,46.5,z,0,0],[6,45,z,6.3,3.5],[6,41,z,10.6,5.9],
      [6,35,z,13.2,7],[5.5,30,z,13.3,6.9],[4.5,26,z,11.7,6.1],
      [4.2+des*.25,23,z,9,5],[5+des*.65,20.8,z,5.9,3.9],
      [6.6+des*.94,18,z,3.85,3.2],[8+des,14,z,3.2,2.8],
      [9+des,10,z,2.8,2.5],[10+des,4,z,2.2,2],[10+des,2,z,0,0]],
      (t,u,v,p)=>lomo(t,(p.y-33)/13)
        .lerp(color('#eac88e'),1-suave(Math.abs(p.y-32+p.x*.26),1,4.4))
        .lerp(color('#d0a36f'),1-suave(p.y,20,28))
        .lerp(color('#c39462'),1-suave(p.y,13,22)),animal,true);
    const brazo=comiendo ? [
      [-28,31,s*7,0,0],[-29,26,s*8,5,4],[-27,18,s*9,3.6,3.2],
      [-31,10,s*9,2.5,2.2],[-34,3,s*9,1.5,1.55],[-36,1.24,s*9,1.3,1.5],[-39,.54,s*9,0,0]
    ] : [[-24,49,s*7,0,0],[-24,43,s*8,5,4],[-23,35,s*9,3.6,3.2],[-26,28,s*8,2.5,2.2],
      [-28,24,s*7,1.5,1.55],[-27,21,s*6,1.45,1.5],[-25,20,s*6,0,0]];
    forma(brazo,
      t=>color('#a56b3e').lerp(color('#e2bd86'),suave(t,.21,.56)).lerp(color('#3c2921'),suave(t,.58,.81)));
  }
  return {animal,animar(t){
    orejas[0].rotation.z=.28;
    orejas[1].rotation.z=-.27+.14*Math.pow(Math.max(0,Math.cos(1.25*t)),30);
  }};
}
