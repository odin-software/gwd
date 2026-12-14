import * as T from 'three';

// Franja de vegetación de la prueba artística. Las dos entradas quedan
// abiertas también cuando se mira el anillo desde el lado bajo del mirador.
export function ribera({escena, altura, distancia, campo, tiempo, vientoAire={value:new T.Vector2(1,0)}, reservas}) {
  let semilla = 7311;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const entre = (a,b) => a + (b-a)*azar();
  const {sin,cos,abs,PI} = Math;
  const suave = T.MathUtils.smoothstep;
  const color = hex => new T.Color(hex);
  const raiz = color('#324329'), crema = color('#ffe5a0'), oliva = color('#aab849');
  const p=[], tonos=[], viento=[], indices=[];
  const raices=[], alturas=[];
  let raizActual, altoActual;
  function punto(x,y,z,c,v=0) {
    if(reservas){raices.push(...raizActual);alturas.push(altoActual)}
    p.push(x,y,z);
    tonos.push(c.r,c.g,c.b);
    viento.push(v);
    return viento.length-1;
  }
  function abanico(x,y,z,h,c,junco) {
    const giro=azar()*2*PI;
    for(let j=0;j<6;j++) {
      const a=giro+j*2.4, u=cos(a), v=sin(a);
      const largo=h*entre(.53,1.14);
      const curva=largo*entre(.2,junco?.43:.96);
      const ancho=entre(.018,.036)*(junco?.57:1);
      const dx=ancho*v, dz=-ancho*u;
      const base=c.clone().lerp(raiz,.82).multiplyScalar(.68);
      const medio=c.clone().multiplyScalar(entre(.64,1.24));
      const punta=medio.clone().lerp(crema,entre(.08,.25));
      const mx=x+curva*u*.31+.035*largo, my=y+largo*.65, mz=z+curva*v*.31;
      const k=punto(x-dx,y,z-dz,base);
      punto(x+dx,y,z+dz,base);
      punto(mx-dx*.68,my,mz-dz*.68,medio,largo*.025);
      punto(mx+dx*.68,my,mz+dz*.68,medio,largo*.025);
      punto(x+curva*u+.14*largo,y+largo-curva*.34,z+curva*v,punta,largo*.071);
      indices.push(k,k+2,k+1,k+1,k+2,k+3,k+2,k+4,k+3);
    }
  }
  function espiga(x,y,z,h,c,flor) {
    const u=x+entre(-.14,.22)*h, v=z+entre(-.15,.15)*h, w=flor?.038:.022;
    const largo=flor?.07:.17*h;
    const k=punto(x-.009,y,z,raiz);
    punto(x+.009,y,z,raiz);
    punto(u-.008,y+h,v,c,.05*h);
    punto(u+.008,y+h,v,c,.05*h);
    const cabeza=flor?crema:color(azar()<.5?'#a96332':'#d89b4f');
    punto(u-w,y+h+largo*.35,v,cabeza,.053*h);
    punto(u+w,y+h+largo*.35,v,cabeza,.053*h);
    punto(u+(flor?0:.04),y+h+largo,v,crema,.061*h);
    indices.push(k,k+2,k+1,k+1,k+2,k+3,k+2,k+4,k+3,k+3,k+4,k+5,k+4,k+6,k+5);
  }

  // Muestreo estratificado. El ruido ancho selecciona bancos enteros;
  // la segunda frecuencia abre huecos pequeños de barro entre ellos.
  for(let ix=-100;ix<100;ix++) for(let iz=-85;iz<85;iz++) {
    const x=(ix+azar())*.10, z=(iz+azar())*.10;
    const d=distancia(x,z);
    if(d<-.45 || d>3.7) continue;
    const banco=campo(x*.84+4,z*.84-3);
    const manchas=suave(banco+.44*campo(2.4*x,2.4*z),-.69,.59);
    const paso=suave(abs(z-.43*sin(x*1.34)),.28,1.27);
    const junco=d<.1;
    const densidad=junco ? .48*suave(banco,.04,.63) :
      (.25+.73*manchas)*suave(d,.06,.8)*(1-suave(d,2.58,3.7));
    if(azar()>densidad*(.035+.965*paso)) continue;
    const y=altura(x,z)-.024;
    const seco=suave(d+.57*campo(x*.52,z*.52),1.68,3.73);
    const h=junco ? entre(.54,1.01) : (.15+.55*manchas)*entre(.64,1.17)*(.47+.53*paso);
    const c=color('#407346').lerp(oliva,.13+.67*manchas)
      .lerp(color('#cb9b4b'),junco?.47:seco).multiplyScalar(entre(.79,1.02));
    raizActual=[x,y,z];altoActual=h;
    abanico(x,y,z,h,c,junco);
    if(azar()<(junco?.36:.08)) espiga(x,y,z,h*entre(1.05,1.5),c,false);
    if(!junco && campo(x*1.8+6,z*1.8)>.52 && azar()<.22)
      espiga(x,y,z,h+.07,c,true);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  // Igual que el pastizal, la franja de la orilla se ilumina como una cubierta.
  const arriba=new T.Int8BufferAttribute(new Int8Array(p.length),3,true);
  for(let i=0;i<arriba.count;i++)arriba.setY(i,1);
  g.setAttribute('normal',arriba);
  g.setAttribute('color',new T.Float32BufferAttribute(tonos,3));
  g.setAttribute('brisa',new T.Float32BufferAttribute(viento,1));
  g.setIndex(indices);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.t=tiempo;sh.uniforms.aire=vientoAire;
    sh.vertexShader='uniform vec2 aire; uniform float t; attribute float brisa;\n'+sh.vertexShader
      .replace('#include <begin_vertex>', 'vec3 transformed=position; transformed.xz+=aire*brisa*(.52+sin(position.x*1.6+position.z-t*1.5)+0.35*sin(position.z*3.1-t*2.4));');
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
  };
  if(reservas){
    g.setAttribute('altoPlanta',new T.Float32BufferAttribute(alturas,1));
    g.setAttribute('raiz',new T.Float32BufferAttribute(raices,3));
    reservas.conectar(g,mat,false);
  }
  const malla=new T.Mesh(g,mat);
  malla.receiveShadow=true;
  escena.add(malla);

  // Grava medio enterrada. Las manchas más oscuras tocan el agua.
  const grava=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),720);
  const objeto=new T.Object3D();
  let n=0;
  for(let i=0;i<5400 && n<720;i++){
    const x=entre(-7,7),z=entre(-5.4,5.4),d=distancia(x,z);
    if(d<-.06 || d>1.36 || azar()>.54+.55*campo(x*2,z*2))continue;
    const radio=.017+.119*azar()**3;
    objeto.position.set(x,altura(x,z),z);
    objeto.rotation.set(entre(-.2,.2),azar()*PI,entre(-.26,.26));
    objeto.scale.set(radio,radio*entre(.28,.65),radio*entre(.55,1.45));
    objeto.updateMatrix();
    grava.setMatrixAt(n,objeto.matrix);
    grava.setColorAt(n,color('#775039').lerp(color('#ccaa83'),azar()).multiplyScalar(.61+.39*suave(d,0,.44)));
    n++;
  }
  grava.count=n;
  grava.receiveShadow=true;
  grava.castShadow=true;
  escena.add(grava);
}
