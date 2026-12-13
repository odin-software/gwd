import * as T from 'three';

// El borde del bosque se abre en ensenadas. Las dos copas de la orilla
// conservan las ramas finas y la corteza incluso en la cámara cercana.
export function bosque({escena, altura, distancia, campo, tiempo}) {
  let semilla = 30517;
  function r(a=0,b=1) {
    semilla = semilla*16807%2147483647;
    return a+(b-a)*semilla/2147483647;
  }
  const {cos,sin,PI,sqrt,abs}=Math;
  const V=(...xyz)=>new T.Vector3(...xyz), C=hex=>new T.Color(hex);
  const polar=(a,d,y)=>V(d*cos(a),y,d*sin(a));
  const lote=()=>({p:[],c:[],i:[]});
  const ramas=lote(), copas=lote(), hojas=lote();
  function punto(l,p,c) {
    l.p.push(p.x,p.y,p.z);
    l.c.push(c.r,c.g,c.b);
    return l.p.length/3-1;
  }

  // Secciones que siguen las curvas del eje. El pie oscuro se aclara
  // al llegar a los brazos superiores, con parches de corteza vieja.
  function palo(eje, radios, caras, tono) {
    const frente=V(0,0,1);
    for(let i=0;i<eje.length;i++) {
      const dir=eje[Math.min(i+1,eje.length-1)].clone().sub(eje[Math.max(0,i-1)]).normalize();
      const u=frente.clone().cross(dir).normalize();
      frente.crossVectors(dir,u).normalize();
      const base=ramas.p.length/3;
      for(let j=0;j<caras;j++) {
        const a=2*PI*j/caras, radio=radios[i]*r(.92,1.07);
        const v=eje[i].clone().addScaledVector(u,radio*cos(a)).addScaledVector(frente,radio*sin(a));
        const c=tono.clone().multiplyScalar((.67+.49*i/(eje.length-1))*r(.83,1.14));
        if(caras>=8 && r()<.23)c.lerp(C('#855939'),.65);
        const k=punto(ramas,v,c);
        const b=base+(j+1)%caras;
        if(i)ramas.i.push(k-caras,b-caras,k,k,b-caras,b);
      }
    }
  }

  const formas=[0,1].map(n=>new T.IcosahedronGeometry(1,n).attributes.position);
  function penacho(p,s,tono,nivel) {
    const geo=formas[nivel?1:0], fase=r(0,6.28);
    const ancho=r(.8,1.27)*s, alto=r(.45,.76)*s;
    function superficie(x,y,z) {
      const f=1+.13*sin(x*5+fase)*cos(z*4+y*5)+.09*sin(z*7-fase);
      return V(p.x+ancho*x*f,p.y+alto*y*f+s*.12*x,p.z+s*z*f);
    }
    for(let i=0;i<geo.count;i++) {
      const x=geo.getX(i),y=geo.getY(i),z=geo.getZ(i);
      const c=tono.clone().multiplyScalar(.87+.39*y+.13*x+.11*sin(5*x+fase));
      copas.i.push(punto(copas,superficie(x,y,z),c));
    }
    // Toques lanceolados de distinto tamaño en la silueta de cada grupo.
    const n=[5,72,205][nivel];
    for(let j=0;j<n;j++) {
      const h=r(-.94,1),a=r(0,PI*2),d=sqrt(1-h*h);
      const v=superficie(d*cos(a),h,d*sin(a)).add(polar(a,.045*s,0));
      const w=s*r(.053,.145), t=r(-1.1,.6);
      const largo=V(w*cos(t),w*sin(t),w*r(-.65,.65));
      const corto=V(-w*.4*sin(t),w*.4*cos(t),-w*.35);
      const c=tono.clone().multiplyScalar((1.27+.7*h)*r(.72,1.44));
      const k=punto(hojas,v.clone().sub(largo),c);
      punto(hojas,v.clone().add(corto),c);
      punto(hojas,v.clone().add(largo),c);
      punto(hojas,v.clone().sub(corto),c);
      hojas.i.push(k,k+1,k+2,k,k+2,k+3);
    }
  }

  function arbol(x,z,s,nivel) {
    if(distancia(x,z)<.6)return;
    const pie=V(x,altura(x,z)-.13,z), fase=r(0,2*PI);
    const desde=(p,a,d,h)=>p.clone().add(polar(a,d*s,h*s));
    const nudo=desde(pie,fase,.29,1.46);
    const cruz=desde(nudo,fase+2.3,.41,1.49);
    const base=C('#d3b999').lerp(C('#a5876c'),r());
    if(nivel) {
      palo([pie,desde(pie,fase,.16,.53),nudo,desde(nudo,fase+1.9,.31,.79),cruz],
        [.42,.27,.205,.18,.15].map(v=>v*s),nivel===2?13:8,base);
      for(let j=0;j<5;j++){
        const a=fase+j*1.257, fin=desde(pie,a,r(.61,1.37),0);
        fin.y=altura(fin.x,fin.z)-.06;
        palo([desde(pie,a,.11,.59),desde(pie,a,.4,.21),fin],[.17*s,.13*s,.017*s],5,C('#88654a'));
      }
    } else palo([pie,cruz],[.32*s,.14*s],5,base);
    const tono=C('#344e41').lerp(C('#8c9e50'),r(.09,.88));
    const brazos=[4,5,7][nivel];
    for(let j=0;j<brazos;j++) {
      const a=fase+j*2.4,l=r(1.14,2.64),h=r(1.45,3.1);
      const inicio=nivel && j===0?nudo:cruz;
      const codo=desde(inicio,a-.24,l*.45,h*.34);
      const punta=desde(inicio,a,l,h);
      if(nivel) {
        const horquilla=desde(codo,a+.35,l*.44,h*.28);
        palo([inicio,codo,horquilla,punta],[.134*s,.092*s,.057*s,.019*s],5,base);
        const lado=desde(horquilla,a-1.4,.72,.63);
        palo([horquilla,lado],[.047*s,.012*s],4,base);
        if(nivel===2)penacho(lado,s*.56,tono,nivel);
      } else palo([inicio,punta],[.11*s,.035*s],3,base);
      const radio=r(.78,1.36)*s;
      for(let k=0;k<[2,3,5][nivel];k++){
        const p=punta.clone().add(polar(k*2.4+a,r(.28,.85)*radio,r(-.39,.32)*radio));
        const matiz=tono.clone().lerp(C('#a6b763'),r(0,.32)).multiplyScalar(r(.74,1.11));
        penacho(p,radio*r(.65,1.14),matiz,nivel);
      }
    }
  }

  arbol(-14.8,1.8,1.04,2);
  arbol(16.6,-2,1.16,2);
  for(const [x,z] of [[-16,-42],[16,-48]]) {
    for(let i=0;i<5;i++)arbol(x+cos(i*2.4)*r(2,5),z-2+sin(i*2.4)*2,r(1.25,2.12),1);
  }
  for(const lado of [-1,1]) {
    for(let i=0;i<8;i++)arbol(lado*r(24,37),r(-39,1),r(.82,1.64),1);
  }
  for(let z=-50;z>=-100;z-=5.8) {
    for(let x=-70;x<70;x+=5.4) {
      const X=x+r(-2,2), Z=z+r(-2,2);
      const f=campo(X*.12,Z*.09);
      if(Z>-53+f*9 || f<-.64)continue;
      arbol(X,Z,r(1.12,2.06)+.37*f,abs(X)<27 && Z>-57?1:0);
    }
  }

  // Sotobosque bajo y discontinuo. Un claro junto a cada resguardo.
  for(let i=0;i<500;i++){
    const x=r(-46,46),z=r(-68,-5);
    if(z>-39 && abs(x)<20 && r()>.075)continue;
    if(Math.hypot(x+16,z+42)<3 || Math.hypot(x-16,z+48)<3)continue;
    const tam=r(.28,.98),tono=C('#475634').lerp(C('#97a344'),r(.08,.85));
    for(let j=0;j<5;j++){
      const xx=x+cos(j*2.4)*tam*r(.25,1.22),zz=z+sin(j*2.4)*tam*r(.25,1.22);
      const s=tam*r(.48,.92);
      penacho(V(xx,altura(xx,zz)+s*.37,zz),s,tono,0);
    }
  }

  for(const l of [ramas,copas,hojas]) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(l.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(l.c,3));
    geo.setIndex(l.i);
    geo.computeVertexNormals();
    if(l===hojas){
      const n=geo.attributes.normal;
      for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);
    }
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    if(l===hojas)mat.onBeforeCompile=shader=>{
      shader.uniforms.reloj=tiempo;
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
      shader.vertexShader='uniform float reloj;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed=position; transformed.x+=.027*sin(position.x*1.5+position.z-reloj*1.5);');
    };
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=l!==hojas;
    mesh.receiveShadow=true;
    escena.add(mesh);
  }
}
