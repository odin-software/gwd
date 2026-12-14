import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';

export const lugares = ['santo-domingo','tucson','fogg-dam'].map((slug,i)=>({
  n:i+1, ruta:'/mundos/'+slug+'/', base:'/demos/demo-'+(i+1)+'/'
}));

export async function cargar(lugar){
  const r=await fetch(lugar.base+'lectura.json',{signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('No se pudo leer '+lugar.ruta);
  const contenido=await r.json();
  return {...lugar,...contenido,sistemas:Object.keys(contenido.fichas)};
}
