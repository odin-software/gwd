import * as T from 'three';

// Atenuar el suelo mismo para seguir el relieve sin superponer planos.
// Cada animal aporta su orientación, el apoyo del cuerpo y el de cada pie.
export function contactos(material) {
  const ejes=[], cuerpos=[], pies=[];
  material.customProgramCacheKey=()=> 'apoyos-'+ejes.length;
  material.onBeforeCompile=sh=>{
    if(!ejes.length)return;
    sh.uniforms.ejes={value:ejes};
    sh.uniforms.cuerpos={value:cuerpos};
    sh.uniforms.pies={value:pies};
    sh.vertexShader='varying vec2 sueloXZ;\n'+sh.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n sueloXZ=position.xz;');
    sh.fragmentShader=`
      varying vec2 sueloXZ;
      uniform vec4 ejes[${ejes.length}], cuerpos[${ejes.length}], pies[${pies.length}];
      float huella(vec2 p,vec2 radios){
        vec2 d=p/radios;
        float a=max(0.,1.-dot(d,d));
        return a*a*a;
      }
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
      for(int i=0;i<${ejes.length};i++){
        vec4 cuerpo=cuerpos[i];
        if(cuerpo.x<=0.)continue;
        vec4 eje=ejes[i];
        vec2 d=sueloXZ-eje.xy;
        vec2 p=vec2(dot(d,eje.zw),dot(d,vec2(-eje.w,eje.z)));
        if(abs(p.x)>.99||abs(p.y)>.4)continue;
        float reposo=cuerpo.y;
        bool ave=cuerpo.z>0.;
        vec2 centro=ave?vec2(.01,0.):vec2(-.05,0.);
        vec2 radios=ave?vec2(.43,.26):vec2(.57,.31);
        float sombra=huella(p-centro,radios)*mix(.29,.77,reposo);
        if(!ave){
          float cola=huella(vec2(p.x-.57,p.y-.04-(p.x-.57)*.15-.06*reposo),vec2(.42,.087));
          sombra=max(sombra,cola*cuerpo.w);
        }
        for(int j=0;j<4;j++){
          if(ave&&j>=2)break;
          vec4 pie=pies[4*i+j];
          float apoyo=huella(p-pie.xy,ave?vec2(.112,.063):(j<2?vec2(.21,.058):vec2(.102,.049)));
          sombra=max(sombra,apoyo*pie.z);
        }
        outgoingLight*=1.-sombra*cuerpo.x;
      }
      #include <opaque_fragment>
    `);
  };
  return entes=>{
    if(entes.size>ejes.length){
      while(ejes.length<entes.size){
        ejes.push(new T.Vector4());
        cuerpos.push(new T.Vector4());
        for(let j=0;j<4;j++)pies.push(new T.Vector4());
      }
      material.needsUpdate=true;
    }
    let i=0;
    for(const {malla,modelo,ave,pesos,alza} of entes.values()){
      const fuerza=malla.visible?1-T.MathUtils.smoothstep(alza,0,ave?26:16):0;
      cuerpos[i].set(fuerza,pesos.descansar,Number(ave),.58*(1-pesos.saltar));
      if(fuerza>0){
        const {x,z}=malla.position, giro=malla.rotation.y, escala=malla.scale.x;
        ejes[i].set(x,z,Math.cos(giro)/escala,-Math.sin(giro)/escala);
        modelo.apoyos.forEach((p,j)=>{
          pies[4*i+j].set(p.x*.01,p.z*.01,.79*(1-T.MathUtils.smoothstep(p.y,0,5)),0);
        });
      }
      i++;
    }
  };
}
