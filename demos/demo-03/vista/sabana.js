import * as T from 'three';

// Una mata por instancia. Los tres abanicos comparten la brisa con los tallos
// vecinos, pero difieren en la inclinación, el tamaño y la edad de las hojas.
export function sabana({escena, altura, distancia, campo, tiempo, viento={value:new T.Vector2(1,0)}, amplitudPasto, pradera, reservas, zona, densidad=11}) {
  let semilla = 1739;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const suave = T.MathUtils.smoothstep;
  const oliva = new T.Color('#899045'), cobre = new T.Color('#c48343');
  const miel = new T.Color('#d9ac5b'), crema = new T.Color('#f1d092');
  const color = new T.Color();
  const grupos = [[], [], []];

  // Los últimos metros, donde empieza el bosque, se deshacen en claros.
  // Fuera del encuadre principal hay menos matas, pero de mayor diámetro.
  for (let i = 0; i < 113000*densidad/11; i++) {
    const x = azar() * 110 - 55, z = azar() * 79 - 55;
    const lejos = suave(Math.max(Math.abs(x), -z - 10, z + 19), 28, 45);
    if (azar() < lejos * .76) continue;
    const d = distancia(x,z);
    if (d <= 3.1) continue;
    const f = campo(x*.61, z*.61), fino = campo(x*1.7, z*1.7);
    const grupo = pradera(x,z);
    const borde = suave(d,3.1,4.35) * suave(z + 2*f,-55,-45);
    if (azar() > borde * (.075 + grupo*.86 + fino*.13)) continue;
    const alto = (.14 + grupo*1.08) * (.79 + azar()*.44 + .21*f);
    const h = azar() < .18 ? alto*.36 : alto;
    const ancho = (.31 + .45*h) * (.8 + azar()*.4) * (1 + lejos*.56);
    const oro = campo(x*.26+2, z*.26) + .34*f;
    color.copy(cobre).lerp(miel,suave(oro,-.71,.45))
      .lerp(crema,.48*suave(fino+.46*oro,.18,.91))
      .lerp(oliva,.83*(1-suave(d+f*2,3.1,8))+.14*suave(-oro,0,.8))
      .multiplyScalar(.82+.21*f+.24*azar());
    const espiga = h>.58 && azar()<.27+.23*f;
    const tipo = espiga ? 2 : azar()<.5 ? 0 : 1;
    grupos[tipo].push(x,altura(x,z)-.026,z,h,ancho,azar()-.5,color.r,color.g,color.b);
  }

  // Bajo los árboles cambian la altura y el tono del tapiz.
  for(let j=0;j<28000;j++){
    const x=azar()*82-41,z=-37-azar()*29;
    const f=campo(x*.44,z*.48);
    if(azar()>.47+.34*f)continue;
    const h=(.14+.32*azar())*(1+.61*f);
    color.copy(oliva).lerp(miel,.38+.41*f).multiplyScalar(.69+.3*azar());
    grupos[j%2].push(x,altura(x,z)-.03,z,h,.45+azar()*.21,azar()-.5,color.r,color.g,color.b);
  }
  // Brotes entre las macollas, con las reservas de la misma mancha.
  if(zona){
    const guardar=semilla;
    const {ids,n,paso,origenX,origenZ}=zona;
    for(let i=0;i<ids.length;i++){
      if(!ids[i]||azar()>.28)continue;
      const x=origenX+(i%n+azar())*paso;
      const z=origenZ+(Math.floor(i/n)+azar())*paso;
      if(distancia(x,z)<.38)continue;
      const f=campo(x*2.3,z*2.3);
      if(azar()>.48+.48*f)continue;
      const h=.06+.095*azar()+.035*f;
      color.copy(oliva).lerp(miel,.37+.28*f).multiplyScalar(.58+.44*azar());
      grupos[i%2].push(x,altura(x,z)-.018,z,h,.09+.12*azar(),azar()-.5,color.r,color.g,color.b);
    }
    semilla=guardar;
  }
  for (const [tipo, datos] of grupos.entries()) {
    if (!datos.length) continue;
    const puntos = [], colores = [], indices = [], nervios=[];
    function vertice(x,y,z,c,lado=0) {
      nervios.push(lado);
      puntos.push(x,y,z);
      colores.push(c.r,c.g,c.b);
    }
    // Gradiente de sombra en las raíces y filo claro donde se dobla la hoja.
    function hoja(x,y,z,w,tono,punta) {
      const k = puntos.length/3;
      const base = new T.Color(.31,.25,.22);
      vertice(-w,0,0,base,-1);
      vertice(w,0,0,base,1);
      vertice(x*.32-w*.67,y*.62,z*.32,tono,-1);
      vertice(x*.32+w*.67,y*.62,z*.32,tono,1);
      vertice(x,y,z,punta);
      indices.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
    }
    for (let j=0;j<6;j++) {
      const a = j*2.4 + tipo*.87, l = .24 + azar()*.41;
      const c = new T.Color(1,.99,.96).multiplyScalar(.74+.35*azar());
      hoja(l*Math.cos(a),1.12-.57*l+.17*azar(),l*Math.sin(a),.033+.029*azar(),
        c,c.clone().multiplyScalar(1.24));
    }
    if (tipo===2) {
      for (const lado of [-1,1]) {
        const x = lado*.15, y = 1.04 + azar()*.24;
        const c = new T.Color(.71,.5,.34);
        hoja(x,y,.05,.017,c,c);
        const k = puntos.length/3;
        vertice(x*.52,y*.84,.04,c);
        vertice(x-.039,y,.05,c);
        vertice(x+.039,y,.05,c);
        vertice(x+.06,y+.18,.08,new T.Color(1.24,1.13,.87));
        indices.push(k,k+1,k+2,k+1,k+2,k+3);
      }
    }
    // Compartir las hojas entre sectores. Acotar por las raíces reales,
    // porque la posición de cada planta se calcula en el sombreador.
    const posicion=new T.Float32BufferAttribute(puntos,3);
    // Cada hoja recibe la luz del prado. Sin normales, Three calcula una por triángulo.
    const arriba=new T.Int8BufferAttribute(new Int8Array(puntos.length),3,true);
    for(let i=0;i<arriba.count;i++)arriba.setY(i,1);
    const tono=new T.Float32BufferAttribute(colores,3);
    const borde=new T.Float32BufferAttribute(nervios,1);
    const indice=new T.Uint16BufferAttribute(indices,1);
    const sectores=new Map(), punto=new T.Vector3();
    for(let i=0;i<datos.length;i+=9){
      punto.fromArray(datos,i);
      const id=Math.floor(punto.x/14)+32*Math.floor(punto.z/14);
      if(!sectores.has(id))sectores.set(id,{filas:[],caja:new T.Box3()});
      const sector=sectores.get(id);
      sector.caja.expandByPoint(punto);
      for(let j=0;j<9;j++)sector.filas.push(datos[i+j]);
    }
    const mat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    mat.onBeforeCompile = shader => {
      shader.uniforms.relojPasto = tiempo;
      shader.uniforms.viento = viento;
      shader.uniforms.amplitudPasto = amplitudPasto;
      shader.vertexShader = `
        attribute float borde; varying float lado;
        uniform vec2 viento; uniform float relojPasto, amplitudPasto;
        attribute vec3 raiz, forma, pigmento;
      ` + shader.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= pigmento;')
        .replace('#include <begin_vertex>', `
          lado=borde;
          vec3 transformed = raiz + position * forma.yxy;
          float onda = sin(raiz.x*.86 + raiz.z*.53 - relojPasto*1.46);
          float brisa = .047*onda + .018*sin(raiz.z*2.1 - relojPasto*2.22);
          transformed.x += forma.x * position.y * position.y * (.105 + forma.z*.39);
          transformed.xz += viento * forma.x * position.y * position.y * amplitudPasto * (.043 + brisa);
          transformed.z += forma.z * position.x * forma.y;
        `);
      shader.fragmentShader = 'varying float lado;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`
          #include <color_fragment>
          // La nervadura se funde con la hoja al alejarse.
          float trazo=1.-smoothstep(.055,.28,fwidth(lado));
          float vena=1.-smoothstep(.008,.105,abs(lado));
          diffuseColor.rgb*=1.+trazo*(.13*lado+.19*vena-.055);
        `).replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n normal *= faceDirection;');
    };
    for(const {filas,caja} of sectores.values()){
      const g=new T.InstancedBufferGeometry();
      g.setAttribute('position',posicion);
      g.setAttribute('normal',arriba);
      g.setAttribute('color',tono);
      g.setAttribute('borde',borde);
      g.setIndex(indice);
      const buffer=new T.InstancedInterleavedBuffer(new Float32Array(filas),9);
      for(const [i,nombre] of ['raiz','forma','pigmento'].entries())
        g.setAttribute(nombre,new T.InterleavedBufferAttribute(buffer,3,i*3));
      g.instanceCount=filas.length/9;
      g.boundingSphere=caja.getBoundingSphere(new T.Sphere());
      g.boundingSphere.radius+=3.5;
      reservas?.conectar(g,mat,true);
      const malla=new T.Mesh(g,mat);
      malla.name='Pastizal '+tipo;
      malla.receiveShadow=true;
      escena.add(malla);
    }
  }
}
