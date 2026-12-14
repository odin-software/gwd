import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';

export async function listar(){
  const r=await fetch('/mundos/lugares.json',{signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('No se pudo consultar Mundos');
  const lista=await r.json();
  return lista.map(({lugar,demo})=>({
    n:demo, ruta:'/mundos/'+encodeURIComponent(lugar)+'/', base:'/demos/demo-'+demo+'/'
  }));
}

export const numero=n=>String(n).padStart(2,'0');

export async function cargar(lugar){
  if(!lugar)throw Error('Lugar no disponible');
  const r=await fetch(lugar.base+'lectura.json',{signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('No se pudo leer '+lugar.ruta);
  const contenido=await r.json();
  return {...lugar,...contenido,sistemas:Object.keys(contenido.fichas)};
}
