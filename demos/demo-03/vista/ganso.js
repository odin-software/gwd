import * as T from 'three';

const {sin,cos,PI,sqrt}=Math;
const suave=T.MathUtils.smoothstep,mezcla=T.MathUtils.lerp;
const V=(...p)=>new T.Vector3(...p);
const color=c=>new T.Color(c);
const negro='#25242c',tinta='#15141a',blanco='#f6f2df',pata='#e87b35';

// Las anillas siguen el eje del cuello y el pico. El eje lateral permanece
// estable incluso al agachar la cabeza y volverla hacia el pecho.
function volumen(padre,material,filas,tono,n=20){
  const pasos=(filas.length-1)*5;
  const g=new T.BufferGeometry(),indices=[],rgb=[];
  const p=new T.BufferAttribute(new Float32Array((pasos+1)*n*3),3);
  g.setAttribute('position',p);
  const curva=datos=>new T.CatmullRomCurve3(datos,false,'catmullrom',.42);
  const radios=curva(filas.map(f=>V(f[3],f[4],0)));
  const eje=curva(filas.map(f=>V(...f.slice(0,3))));
  const r=[],anillo=[];
  for(let j=0;j<n;j++)anillo.push([cos(2*PI*j/n),sin(2*PI*j/n)]);
  for(let i=0;i<=pasos;i++){
    const u=i/pasos;
    r.push(radios.getPoint(u));
    for(let j=0;j<n;j++){
      const [a,b]=anillo[j];
      const c=typeof tono==='function'?tono(u,a,b):color(tono);
      rgb.push(c.r,c.g,c.b);
      const k=i*n+j,l=i*n+(j+1)%n;
      if(i)indices.push(k-n,l-n,k,l-n,l,k);
    }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);
  const m=new T.Mesh(g,material);m.receiveShadow=m.castShadow=true;padre.add(m);
  const punto=V(),d=V(),arriba=V(),lado=V();
  function trazar(){
    for(let i=0;i<=pasos;i++){
      eje.getPoint(i/pasos,punto);eje.getTangent(i/pasos,d);
      arriba.set(-d.y,d.x,0).normalize();
      lado.crossVectors(d,arriba);
      for(let j=0;j<n;j++){
        const a=r[i].x*anillo[j][0],b=r[i].y*anillo[j][1];
        p.setXYZ(i*n+j,punto.x+a*arriba.x+b*lado.x,punto.y+a*arriba.y+b*lado.y,punto.z+b*lado.z);
      }
    }
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }
  trazar();
  return {m,puntos:eje.points,trazar};
}

function grupo(padre,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);padre.add(g);return g;
}
const esfera=new T.SphereGeometry(1,24,16);
function ovalo(padre,x,y,z,a,b,c,tono,brillo=.85){
  const m=new T.Mesh(esfera,new T.MeshStandardMaterial({color:tono,roughness:brillo}));
  m.position.set(x,y,z);m.scale.set(a,b,c);
  m.castShadow=m.receiveShadow=true;padre.add(m);return m;
}
function plumaje(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 local;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n local=position;');
    sh.fragmentShader='varying vec3 local;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 q=floor(vec3(local.x*1.7,(local.y+local.x*.24)*9.,local.z*7.));
      float fino=fract(sin(dot(q,vec3(13.1,47.2,28.7)))*2561.3);
      diffuseColor.rgb*=.91+.18*fino;
    `);
  };
  return mat;
}

// Cada pluma tiene un raquis arqueado y dos barbas de distinta anchura.
// En reposo se superponen sobre el flanco. Al abrirse, la muñeca se
// adelanta y las primarias se separan más que las secundarias.
function ala(padre,s,mat){
  const g=new T.BufferGeometry(),datos=[],rgb=[],idx=[];
  function pluma(inicio,fin,ancho,nivel,tono){
    const k=datos.length;
    for(let j=0;j<=9;j++){
      const t=j/9;
      const radio=ancho*(.12+.88*Math.pow(sin(PI*t),.57));
      for(const lado of [-1,0,1]){
        const u=mezcla(inicio[0],fin[0],t),v=mezcla(inicio[1],fin[1],t);
        const du=fin[0]-inicio[0],dv=fin[1]-inicio[1];
        const ang=Math.atan2(dv*27,du*73);
        const w=lado*radio*(lado<0?.82:1);
        datos.push([u-sin(ang)*w/73,v+cos(ang)*w/27,nivel+(1-Math.abs(lado))*.52+.53*sin(PI*t)]);
        const c=color(tono).multiplyScalar((lado===0?1.13:.81)*(.83+.28*t));
        rgb.push(c.r,c.g,c.b);
        if(j&&lado!==1){
          const a=k+j*3+lado+1;
          idx.push(a-3,a,a+1,a-3,a+1,a-2);
        }
      }
    }
  }
  for(let j=0;j<10;j++){
    const u=j/9;
    pluma([.51+.17*u,.32-.23*u],[.65+.36*u,1.01-.93*u],3.35-.76*u,.05+j*.065,j%2?'#252431':'#302f38');
  }
  for(let j=0;j<14;j++){
    const u=j/13;
    pluma([.02+.51*u,.19],[.055+.59*u,.89+.12*sin(PI*u)],2.72,.78+.025*j,j%3?'#30303a':'#383743');
  }
  for(let j=0;j<18;j++){
    const u=j/17;
    pluma([.015+.58*u,.03],[.04+.66*u,.65-.11*u+.035*cos(28*u)],2.75,1.32+j*.02,u<.17?blanco:negro);
  }
  for(let j=0;j<19;j++){
    const u=j/18;
    pluma([.015+.6*u,.06],[.03+.66*u,.41-.2*u+.036*sin(25*u)],2.47,1.93+j*.016,u<.51+.08*sin(17*u)?'#ede9dc':negro);
  }
  const p=new T.BufferAttribute(new Float32Array(datos.length*3),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
  const malla=new T.Mesh(g,mat);malla.receiveShadow=malla.castShadow=true;padre.add(malla);
  function mover(abre,fase){
    const batida=sin(fase),mano=sin(fase-.76);
    const a=batida*.97+.21,b=mano*1.09+.12;
    for(let i=0;i<datos.length;i++){
      const [u,v,h]=datos[i];
      const x=-14+44*u+(12-5*u)*v;
      const ancho=Math.max(.15,1-.88*u*u);
      const y=(8.4-13*v)*ancho+1.8-8*u*u+h*.57+sin(u*PI*2)*1.4-2.8*(1-suave(v,0,.24));
      const z=(6.55+5.35*sin(PI*Math.min(1,v)))*ancho+h*.79;
      const brazo=Math.min(u,.51)*72,externo=Math.max(0,u-.51)*72;
      const extendida=-12+v*28+3*sin(2*PI*u)-5*u;
      const alto=5+brazo*sin(a)+externo*sin(b)+h+1.4*sin(PI*v)-3*batida*v;
      const anchoAbierto=6+brazo*cos(a)+externo*cos(b);
      p.setXYZ(i,mezcla(x,extendida,abre),mezcla(y,alto,abre),s*mezcla(z,anchoAbierto,abre));
    }
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }
  mover(0,0);
  return mover;
}

// En centímetros, mirando a -X. Las posturas son pesos entre cero y uno.
export function ganso(){
  const animal=new T.Group();animal.scale.setScalar(.01);
  const cuerpo=grupo(animal),mat=plumaje();
  volumen(cuerpo,mat,[[-23,2,0,0,0],[-20,1,0,7.7,7.5],[-14,0,0,11,10],[-4,0,0,12,11],
    [7,0,0,10.7,9.4],[17,-1,0,7.1,6.3],[24,-2,0,3,4],[27,-2.4,0,0,0]],
    (t,u)=>color(blanco).lerp(color('#b7ad9e'),.42*suave(-u,.28,1)).lerp(color(negro),1-suave(t,.05,.21)));
  for(let i=-4;i<=4;i++){
    const l=37-Math.abs(i)*.96;
    volumen(cuerpo,mat,[[13,2,i,0,0],[21,-.5,i*1.32,1,1.66],[l-4,-5,i*1.64,.69,1.42],[l,-6,i*1.72,0,0]],i%2?negro:'#34303a',8);
  }
  const alas=[ala(cuerpo,-1,mat),ala(cuerpo,1,mat)];
  const cuello=volumen(animal,mat,[[-16,33,0,7.6,7.9],[-21,38,0,6.2,6],[-24,45,0,4.2,4.4],
    [-23,52,0,3.45,3.6],[-25,58,0,3.25,3.3],[-27,62,0,3.4,3.4]],negro,24);
  const cabeza=grupo(animal);
  volumen(cabeza,mat,[[-6,-1,0,0,0],[-4,0,0,3,3],[-2,1,0,4.2,4.2],[.5,1,0,5,4.4],
    [3,.5,0,4.2,3.9],[5,-1,0,2.2,2],[5.4,-1.4,0,0,0]],negro);
  ovalo(cabeza,-1.25,4.36,0,2.1,2.8,2.51,'#262529');
  const pico=grupo(cabeza,-3,0,0);
  volumen(pico,mat,[[-12,-3.9,0,0,0],[-11.55,-3,0,.91,.86],[-10,-2.4,0,1,1.54],[-6,-1.3,0,1.31,1.99],
    [-2,.29,0,1.93,2.74],[.75,1.08,0,2.16,3.36],[2.5,1.8,0,0,0]],
    (t,u)=>color('#de977e').lerp(color('#ead4b0'),suave(u,.15,.88)).lerp(color('#443739'),1-suave(t,.15,.34)));
  const inferior=grupo(cabeza,-3,-1,0);
  volumen(inferior,mat,[[-11,-2.93,0,0,0],[-9.5,-2.55,0,.44,1.53],[-4,-1.37,0,.61,2.24],[0,-.56,0,.9,2.8],[2,0,0,0,0]],'#a86654');
  const ojos=[],patas=[];
  for(const s of [-1,1]){
    ovalo(cabeza,-3.36,1.13,2.79*s,2.39,2.13,.95,'#b97c6b');
    ovalo(cabeza,-2.75,1.64,3.63*s,1.24,1.16,.36,'#cd9576');
    ojos.push(ovalo(cabeza,-2.82,1.62,3.9*s,.83,.84,.39,'#25150f',.26));
    ojos.push(ovalo(cabeza,-3.04,1.93,4.24*s,.17,.17,.08,'#ffefcb'));
    ovalo(pico,-6.7,-.77,s*1.82,1.07,.27,.17,'#613f33').rotation.z=.27;
    const huesos=volumen(animal,mat,[[0,28,5*s,2.2,2],[-1,24,5*s,1.7,1.6],[2,15,5*s,1.12,1.1],
      [1,13,5*s,.85,.88],[-1,2,5*s,.65,.73],[-1,1,5*s,.94,.93]],
      t=>color(pata).lerp(color(tinta),1-suave(t,.17,.32)),12);
    const pie=grupo(animal);
    for(const j of [-1,0,1,2]){
      const largo=j===2?-3.4:j===0?9:7.3;
      volumen(pie,mat,[[0,.1,0,.65,.61],[-largo*.45,-.29,j*1.3,.45,.5],[-largo*.89,-.55,j*2,.33,.32],[-largo,-.84,j*2.3,0,0]],
        t=>color(pata).lerp(color('#68442e'),suave(t,.67,1)),8);
    }
    patas.push({huesos,pie,s});
  }
  let abiertas=false;
  const giro=V(0,0,1);
  const apoyos=patas.map(()=>new T.Vector3());
  function animar(t,{comer=0,andar=0,volar=0,descansar=0,pedir=0,agua=0,cansancio=0}={}){
    const fase=2*PI*t*2.82;
    const paso=t/.84,respira=.24*sin(t*2.26);
    const picar=1-suave(cos(t*3.6),-.25,.92);
    const baja=(comer+agua)*(.76+.24*picar);
    const reposo=descansar,vuelo=suave(volar,.22,.91);
    const alza=vuelo*(62-2.5*sin(fase-.38));
    const y=33-21.31*reposo+alza+respira*(1-reposo)+.81*andar*cos(4*PI*paso);
    cuerpo.position.y=y;
    cuerpo.scale.z=1+reposo*.016*sin(t*2.26);
    cuerpo.rotation.z=.26*baja-.08*vuelo-.09*reposo+.16*agua;
    if(volar>0||abiertas)for(const mover of alas)mover(suave(volar,0,.62),fase);
    abiertas=volar>0;
    const base=cuello.puntos[0].set(-16,2,0).applyAxisAngle(giro,cuerpo.rotation.z).add(cuerpo.position);
    const mirar=sin(1.6*t)*.14*(1-baja-vuelo)+.22*pedir;
    const centro=cabeza.position;
    centro.set(-27-11*baja-23*vuelo+3*reposo-4*pedir+andar*1.9*sin(4*PI*paso),
      y+29-cansancio*9*(1-baja)*(1-reposo)-47.0*baja-21*vuelo-10*reposo+3*pedir+andar*cos(4*PI*paso),0);
    cabeza.rotation.set(0,mirar,.04+.98*baja-.17*vuelo+.18*reposo-.18*pedir);
    inferior.rotation.z=.022+.12*pedir*(.5+.5*cos(t*12))+.13*baja*(.5+.5*sin(15*t));
    const pliegue=1-vuelo;
    for(let i=1;i<=5;i++){
      const u=i/5;
      const c=cuello.puntos[i].lerpVectors(base,centro,u);
      c.x+=pliegue*(-3.75*sin(2*PI*u)-reposo*2*sin(PI*u)+baja*(4*sin(2*PI*u)-3*sin(PI*u)));
      c.y+=sin(PI*u)*(10*baja+4*reposo-2*vuelo);
    }
    cuello.trazar();
    const cierre=Math.max(.72*reposo,Math.pow(Math.max(0,cos(1.65*t+1.4)),180));
    ojos.forEach((o,i)=>{if(i%2)o.visible=cierre<.5;else o.scale.y=.84*(1-.96*cierre)});
    for(const [j,{huesos,pie,s}] of patas.entries()){
      const f=(paso+(s+1)/4)%1;
      const avance=suave(f,.59,1),recoge=Math.max(0,(f-.59)/.41);
      const alto=sin(PI*recoge)**2;
      const dx=andar*30*(f-.295-avance);
      const estira=suave(volar,.43,.99);
      const x=-1+s*1.7+dx+estira*38-reposo*3;
      const h=.88+andar*10*alto+alza+estira*24;
      const z=5*s;
      pie.position.set(x,h,z);
      pie.rotation.z=andar*alto*.53+estira*2.96;
      const [a,b,c,d,e,g]=huesos.puntos;
      a.set(-1,y-4,z);b.set(-2+estira*7,y-10+reposo*6,z);
      g.copy(pie.position);
      const l=Math.hypot(x-b.x,h-b.y);
      const doblez=sqrt(Math.max(1,12.3**2-l*l*.25));
      c.copy(b).lerp(g,.48);
      c.x+=(doblez+1.9*andar*alto)*(1-estira)-reposo*2;
      c.y-=estira*4;
      d.copy(c).lerp(g,.13);
      // Al echarse, el tarso se recoge dentro del plumaje ventral.
      const plegar=suave(reposo,.35,1);
      c.lerp(V(5,5.2,s*2),plegar);d.lerp(V(4,4.4,s*2),plegar);
      pie.position.lerp(V(3,4.7,s*1.6),plegar);
      apoyos[j].set(pie.position.x-4,pie.position.y-.88,pie.position.z);
      g.copy(pie.position);e.copy(g).lerp(c,.14);
      huesos.trazar();
    }
    return {centro,altura:alza,bocado:picar,velocidad:andar*.30/.84+vuelo*1.7};
  }
  animar(0);
  return {animal,animar,apoyos};
}
