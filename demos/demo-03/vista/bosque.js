import * as T from 'three';

// El borde del bosque se abre en ensenadas. Las dos copas de la orilla
// conservan las ramas finas y la corteza incluso en la cámara cercana.
export function bosque({escena, altura, distancia, campo, tiempo, viento={value:new T.Vector2(1,0)}, lugar, pies=[]}) {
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
    pies.push({x,z,s,nivel});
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

  // Conservar la secuencia original para el resto del paisaje.
  const sitio=lugar.cosas.find(c=>c.nombre==='sombra-agua');
  const [este,norte]=sitio?.posicion??[14.8,1.8];
  arbol(-este,norte,1.04,2);
  const finAnterior=[ramas,copas,hojas].map(l=>l.i.length);
  const originales=[];
  arbol(16.6,-2,1.16,2);
  for(const [x,z] of [[-16,-42],[16,-48]]) {
    for(let i=0;i<5;i++)arbol(x+cos(i*2.4)*r(2,5),z-2+sin(i*2.4)*2,r(1.25,2.12),1);
  }
  const oeste=lugar.cosas.find(c=>c.nombre==='sombra-oeste');
  for(const lado of [-1,1]) {
    for(let i=0;i<8;i++){
      // Mantener las tres extracciones para no mover los otros árboles.
      const x=lado*r(24,37),z=r(-39,1),s=r(.82,1.64);
      if(oeste && lado===1 && i===5)arbol(-oeste.posicion[0],oeste.posicion[1],s,1);
      else arbol(x,z,s,1);
    }
  }
  for(let z=-50;z>=-100;z-=5.8) {
    for(let x=-70;x<70;x+=5.4) {
      const X=x+r(-2,2), Z=z+r(-2,2);
      const f=campo(X*.12,Z*.09);
      if(Z>-53+f*9 || f<-.64)continue;
      arbol(X,Z,r(1.12,2.06)+.37*f,abs(X)<27 && Z>-57?1:0);
    }
  }



  const matorrales=[];
  // Sotobosque bajo y discontinuo. Un claro junto a cada resguardo.
  for(let i=0;i<500;i++){
    const x=r(-46,46),z=r(-68,-5);
    if(z>-39 && abs(x)<20 && r()>.075)continue;
    if(Math.hypot(x+16,z+42)<3 || Math.hypot(x-16,z+48)<3)continue;
    const tam=r(.28,.98),tono=C('#475634').lerp(C('#97a344'),r(.08,.85));
    for(let j=0;j<5;j++){
      const xx=x+cos(j*2.4)*tam*r(.25,1.22),zz=z+sin(j*2.4)*tam*r(.25,1.22);
      const s=tam*r(.48,.92);
      matorrales.push({x:xx,z:zz,s,tono});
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
      shader.uniforms.reloj=tiempo;shader.uniforms.aire=viento;
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
      shader.vertexShader='uniform vec2 aire; uniform float reloj;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed=position; transformed.xz+=aire*.027*sin(position.x*1.5+position.z-reloj*1.5);');
    };
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=l!==hojas;
    mesh.receiveShadow=true;
    originales.push(mesh);
    escena.add(mesh);
  }

  // El ejemplar aprobado se conserva en las dos versiones. En el resto
  // se reutilizan variantes con distinta altura de horquilla y forma de copa.
  escena.add(eucalipto(-este,norte,altura,tiempo,-1,viento));
  const nuevos=new T.Group();
  escena.add(nuevos);
  const variantes=new Map();
  for(const {x,z,s,nivel} of pies.slice(1)){
    const lejos=nivel===0 || Math.abs(x)>39 || z < -62;
    const id=lejos ? 5+Math.floor(r(0,3)) : Math.floor(r(0,5));
    if(!variantes.has(id))variantes.set(id,[]);
    const resguardo=z<-40 && x>8;
    const entrada=Math.hypot(x-16,z+48)<6;
    const ejemplar=new T.Object3D();
    ejemplar.position.set(x,altura(x,z)-.045,z);
    ejemplar.rotation.y=r(0,2*PI);
    const ancho=s*r(.73,1.04)*(entrada ? .83 : 1);
    ejemplar.scale.set(ancho,s*r(.88,1.16),ancho*r(.82,1.15));
    ejemplar.updateMatrix();
    const color=C(resguardo?'#b3dacf':'#fffce2').multiplyScalar(r(.74,1.12));
    variantes.get(id).push({matriz:ejemplar.matrix,color});
  }
  for(const [id,grupo] of variantes){
    const modelo=eucalipto(0,0,()=>0,tiempo,id,viento);
    for(const pieza of modelo.children){
      const lote=new T.InstancedMesh(pieza.geometry,pieza.material,grupo.length);
      grupo.forEach(({matriz,color},i)=>{
        lote.setMatrixAt(i,matriz);
        lote.setColorAt(i,color);
      });
      lote.castShadow=pieza.castShadow;
      lote.receiveShadow=pieza.receiveShadow;
      nuevos.add(lote);
    }
  }
  // Los arbustos se resuelven en un solo lote de ramillas enlazadas.
  const brotes=lote();
  for(const {x,z,s,tono} of matorrales){
    if(Math.hypot(x-16,z+48)<2.5)continue;
    const base=V(x,altura(x,z)-.06,z);
    const n=z<-60?9:30;
    for(let j=0;j<n;j++){
      const a=j*2.4+r(-.18,.18),d=r(.16,1.06);
      const raiz=base.clone().add(polar(a,d*.26*s,0));
      const p=base.clone().add(polar(a,d*s,s*(1.05-d*.48)*r(.57,1.35)));
      const m=raiz.clone().lerp(p,.63);m.y+=s*.19;
      const v=polar(a+PI/2,s*r(.11,.24),s*r(-.12,.12));
      const c=tono.clone().multiplyScalar(r(.62,1.17)*(1+.36*cos(a)));
      const k=punto(brotes,raiz,c.clone().multiplyScalar(.25));
      punto(brotes,m.clone().add(v),c);
      punto(brotes,p,c.clone().lerp(C('#e1c96a'),r(.04,.31)));
      punto(brotes,m.sub(v),c);
      brotes.i.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  const bajo=new T.BufferGeometry();
  bajo.setAttribute('position',new T.Float32BufferAttribute(brotes.p,3));
  bajo.setAttribute('color',new T.Float32BufferAttribute(brotes.c,3));
  bajo.setIndex(brotes.i);
  const normales=new Float32Array(brotes.p.length);
  for(let i=1;i<normales.length;i+=3)normales[i]=1;
  bajo.setAttribute('normal',new T.BufferAttribute(normales,3));
  const arbustos=new T.Mesh(bajo,originales[2].material);
  arbustos.receiveShadow=true;
  nuevos.add(arbustos);
  // El contacto acompaña el relieve, incluso donde se cruzan las raíces.
  const contactos=lote();
  for(const {x,z,s} of pies.slice(1)){
    const k=punto(contactos,V(x,altura(x,z)+.028,z),C('#ffffff'));
    for(let j=0;j<12;j++){
      const a=j*PI/6,xx=x+s*1.05*cos(a),zz=z+s*1.05*sin(a);
      punto(contactos,V(xx,altura(xx,zz)+.028,zz),C('#000000'));
      contactos.i.push(k,k+1+(j+1)%12,k+1+j);
    }
  }
  const huellas=new T.BufferGeometry();
  huellas.setAttribute('position',new T.Float32BufferAttribute(contactos.p,3));
  huellas.setAttribute('color',new T.Float32BufferAttribute(contactos.c,3));
  huellas.setIndex(contactos.i);
  nuevos.add(new T.Mesh(huellas,new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,
    vertexShader:'varying float a; void main(){a=color.r; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float a; void main(){gl_FragColor=vec4(.12,.08,.04,.69*a);}'
  })));
  return anterior=>{
    nuevos.visible=!anterior;
    originales.forEach((m,i)=>{m.visible=anterior;m.geometry.setDrawRange(finAnterior[i],Infinity)});
  };
}

function eucalipto(x,z,altura,tiempo,modelo,viento){
  const unico=modelo<0, fondo=modelo>=5;
  const {sin,cos,PI}=Math, V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c);
  let semilla=unico?938:941+modelo*7103;
  const r=(a=0,b=1)=>a+(b-a)*(semilla=semilla*16807%2147483647)/2147483647;
  const arbol=new T.Group(), nivel=altura(x,z);
  arbol.position.set(x,nivel,z);
  const lote=()=>({p:[],c:[],i:[],v:[]});
  const tronco=lote(),hojas=lote();
  function punto(l,p,c,v=0){
    l.p.push(p.x,p.y,p.z);l.c.push(c.r,c.g,c.b);l.v.push(v);
    return l.v.length-1;
  }
  // Anillos perpendiculares al eje. Las estrías siguen la curva de la rama.
  function rama(camino,ancho,fin,caras=8,raiz=false){
    if(!unico){
      caras=Math.min(caras,fondo?4:7);
      if(fondo && ancho<.035)return;
    }
    const curva=new T.CatmullRomCurve3(camino);
    const n=(camino.length-1)*(unico?(caras>10?5:2):1);
    const marco=curva.computeFrenetFrames(n,false);
    const fase=r(0,6.28);
    for(let i=0;i<=n;i++){
      const t=i/n,p=curva.getPointAt(t);
      const radio=fin+(ancho-fin)*(1-t)**(raiz?2.1:1.12);
      const base=tronco.v.length;
      for(let j=0;j<caras;j++){
        const a=2*PI*j/caras;
        const v=marco.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(marco.binormals[i],sin(a));
        const estria=sin(a*7+fase+t*4)*.52+sin(a*11-t*5)*.3+.18*sin(3*a);
        const q=p.clone().addScaledVector(v,radio*(1+.075*estria+.046*sin(16*t+fase)));
        const b=q.y+.48*estria+.23*sin(q.x*8+q.z*6);
        const c=C('#543c35').lerp(C('#946448'),T.MathUtils.smoothstep(b,.05,1.7))
          .lerp(C('#e0cba7'),T.MathUtils.smoothstep(b,1.7,2.36))
          .multiplyScalar((.88+.18*estria+.09*sin(4*a+12*t))*r(.91,1.07));
        const k=punto(tronco,q,c),sig=base+(j+1)%caras;
        if(i)tronco.i.push(k-caras,sig-caras,k,k,sig-caras,sig);
      }
    }
  }
  for(let i=0;i<(fondo?0:unico?8:4);i++){
    const a=i*2.4,l=r(.65,1.25),u=cos(a)*l,w=sin(a)*l;
    rama([V(-.04,.46,0),V(u*.38,.16,w*.42),V(u*.68,.055,w*.61),
      V(u,altura(x+u,z+w)-nivel-.045,w)],.19,.025,9,true);
  }
  const pie=V(0,-.13,0),bajo=V(-.28,2.02,.06),cruz=V(.11,3.13,-.12);
  rama([pie,V(-.06,.49,.03),V(-.24,1.15,.1),bajo,V(-.03,2.58,-.08),cruz],.49,.205,32,true);

  // Cada penacho agrupa ramillas con hojas estrechas y algo caídas.
  function penacho(p,s,tono){
    for(let j=0;j<(unico?53:fondo?7:18);j++){
      const a=r(0,PI*2),l=s*Math.sqrt(r()),h=r(-.44,.59)*s;
      const u=cos(a),w=sin(a);
      const centro=p.clone().add(V(u*l,h-.21*l,w*l*.87));
      const luz=T.MathUtils.clamp(.45+.5*h/s+.22*u-.2*w+r(-.14,.14),0,1);
      const color=C('#254a3b').lerp(tono,luz).lerp(C('#cdd875'),luz**4*.69);
      const ang=r(-.85,.85)+a;
      for(let k=0;k<(unico?10:fondo?4:7);k++){
        const escala=unico?1:fondo?1.8:1.31;
        const theta=ang+r(-1.35,1.35),len=r(.22,.52)*s*escala;
        const origen=centro.clone().add(V(r(-.1,.1),r(-.06,.08),r(-.1,.1)));
        const extremo=origen.clone().add(V(cos(theta)*len,-len*r(.28,1.18),sin(theta)*len));
        const mitad=origen.clone().lerp(extremo,.43);mitad.y+=len*.2;
        const lado=V(-sin(theta),r(-.46,.46),cos(theta)).multiplyScalar(r(.04,.084)*s*escala*(unico?1:1.18));
        const c=color.clone().multiplyScalar(r(.66,1.29)),v=.025+.018*l;
        const id=punto(hojas,origen,c,v);
        punto(hojas,mitad.clone().add(lado),c,v+.005);
        punto(hojas,extremo,c.clone().multiplyScalar(1.19),v+.022);
        punto(hojas,mitad.sub(lado),c,v+.005);
        hojas.i.push(id,id+1,id+2,id,id+2,id+3);
      }
    }
  }
  // Las horquillas se dibujan individualmente para dejar ventanas entre copas.
  function brazo(inicio,via,ancho,s){
    const camino=[inicio,...via.map(p=>V(...p))];
    if(!unico){
      // Sólo el extremo es libre. Los nudos compartidos siguen unidos.
      const extremo=camino.at(-1);
      extremo.x+=r(-.63,.63);extremo.y+=r(-.48,.82);extremo.z+=r(-.4,.4);
      s*=r(.78,1.21);
    }
    rama(camino,ancho,.028,ancho>.12?16:9);
    const tono=C('#547d49').lerp(C('#8faa59'),r());
    const punta=camino.at(-1);
    for(let i=0;i<(unico?6:fondo?4:5);i++){
      const a=i*2.4+r(-.45,.45),l=r(.46,1.31)*s;
      const p=punta.clone().add(V(cos(a)*l,r(-.14,.91)*s,sin(a)*l));
      const arranque=i%3?punta:camino.at(-2);
      const medio=arranque.clone().lerp(p,.56).add(V(r(-.16,.16),.21,r(-.18,.18)));
      rama([arranque,medio,p],.04,.008,5);
      penacho(p,r(.53,.91)*s,tono);
    }
  }
  brazo(bajo,[[-.82,2.58,.15],[-1.75,2.79,.42],[-2.47,3.21,.38],[-3.39,3.85,.14]],.155,.89);
  brazo(V(-1.75,2.79,.42),[[-2.12,3.27,1],[-2.26,3.85,1.39]],.074,.62);
  brazo(cruz,[[.77,3.43,.17],[1.64,3.64,.54],[2.32,4.25,.56],[2.96,4.46,.38]],.164,.94);
  brazo(V(1.64,3.64,.54),[[1.72,4.33,1.05],[1.97,4.65,1.65]],.093,.78);
  brazo(cruz,[[-.12,3.92,-.36],[-.76,4.55,-.48],[-1.56,5.39,-.9]],.18,1.14);
  brazo(V(-.12,3.92,-.36),[[.42,4.93,-.68],[.59,5.65,-1.16],[1.19,6.25,-1.46]],.131,1.06);
  brazo(V(-.76,4.55,-.48),[[-1.23,5.46,.45],[-.53,6.07,.94]],.095,.87);
  brazo(V(.77,3.43,.17),[[1.38,4,-.68],[2.51,4.23,-1.7]],.096,.84);
  // Ramillas bajo el borde de los penachos y una punta seca en la horquilla.
  rama([V(-1.75,2.79,.42),V(-1.56,3.13,.12),V(-1.65,3.51,.04),V(-1.45,3.86,-.05)],.058,.008,6);
  rama([V(-1.56,3.13,.12),V(-1.24,3.27,.24),V(-1.09,3.54,.29)],.027,.004,5);
  rama([V(.77,3.43,.17),V(1.02,3.78,.44),V(.99,4.08,.47),V(1.22,4.34,.52)],.06,.007,6);
  rama([V(.99,4.08,.47),V(.87,4.27,.51),V(.88,4.46,.56)],.024,.004,5);
  if(unico){
  // Sombra de contacto sobre el relieve al pie de la corteza.
  const suelo=new T.PlaneGeometry(2.7,2.7,32,32);
  suelo.rotateX(-Math.PI/2);
  const pos=suelo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,altura(x+pos.getX(i),z+pos.getZ(i))-nivel+.013);
  const contacto=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.13,.08,.04,.64*(1.-smoothstep(.2,1.28,length(p))));}'
  });
  arbol.add(new T.Mesh(suelo,contacto));
  }
  for(const l of [tronco,hojas]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(l.c,3));
    g.setIndex(l.i);
    if(!unico){
      const pos=g.attributes.position;
      const apertura=[.83,1.12,.94,1.19,.91,1.05,.9,1.16][modelo];
      const giro=[.18,-.13,.06,-.19,.17,-.12,.12,.17][modelo];
      for(let i=0;i<pos.count;i++){
        const y=pos.getY(i), t=T.MathUtils.smoothstep(y,.4,5);
        const fino=.7+.3*t;
        pos.setX(i,pos.getX(i)*apertura*fino+giro*t*y);
        pos.setZ(i,pos.getZ(i)*fino);
        pos.setY(i,y+(.98-apertura)*t*3.1);
      }
    }
    g.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    if(l===hojas){
      g.setAttribute('brisa',new T.Float32BufferAttribute(l.v,1));
      mat.onBeforeCompile=sh=>{
        sh.uniforms.t=tiempo;sh.uniforms.aire=viento;
        sh.vertexShader='uniform vec2 aire; uniform float t; attribute float brisa;\n'+sh.vertexShader
          .replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);')
          .replace('#include <begin_vertex>', 'vec3 transformed=position; float fase=0.; vec2 soplo=aire;\n#ifdef USE_INSTANCING\n soplo=(transpose(mat3(instanceMatrix))*vec3(aire.x,0.,aire.y)).xz; fase=instanceMatrix[3].x*.81+instanceMatrix[3].z;\n#endif\n transformed.xz+=soplo*brisa*(.45+sin(position.x*1.6+position.z+fase-t*1.5)+0.35*sin(position.z*3.1-t*2.4));');
        sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
      };
    }
    if(l===tronco)mat.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 local;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n local=position;');
      sh.fragmentShader='varying vec3 local;\n'+sh.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        float a=atan(local.z-.09,local.x+.18);
        float h=local.y;
        float veta=a*24.+sin(h*5.+a*3.)*.8+sin(a*17.-h*3.);
        float grieta=sin(veta)*.44+sin(veta*2.6+h)*.27+sin(veta*4.4)*.23;
        float placa=smoothstep(.38,.52,grieta+.42*sin(h*5.7+a*8.));
        diffuseColor.rgb*=1.+(grieta*.32-placa*.37)*(1.-smoothstep(2.,3.,h));
        diffuseColor.rgb+=vec3(.18,.11,.055)*placa*smoothstep(.8,2.,h);
      `);
    };
    const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=l===tronco;
    arbol.add(m);
  }
  return arbol;
}
