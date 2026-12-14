import {listar,cargar,numero} from './lugares.js';
import {diagrama} from './diagramas.js';
import {nombres,nombre,num,objetos,contar,inundado} from './sistemas.js';
const $=id=>document.getElementById(id);
const url=new URL(location.href), params=url.searchParams;
const ruta=decodeURIComponent(location.pathname);
const lugares=await listar().catch(()=>[]);
const actual=lugares.find(l=>decodeURIComponent(l.ruta)===ruta);
const {n:m,base,nombre:lugar,pais,sistemas:lista,fichas,recorrido}=await cargar(actual).catch(error=>{
  $('carga').textContent='No se pudo abrir el mundo. Recarga para reintentar.';
  $('estado').textContent='Sin conexión';
  $('acciones').hidden=true;
  $('limpio').hidden=true;
  throw error;
});
const marco=document.querySelector('iframe'),panel=document.querySelector('aside');
let d,modo='',paso=0,elegido='',lectura=0,datosFijos=false;
let sistema=lista.includes(params.get('s'))?params.get('s'):lista.at(-2);
const destino=params.get('ver');
const nav=document.querySelector('nav');
const otros=[];
for(const [i,l] of lugares.entries()){
  const a=document.createElement('a');
  a.dataset.indice=i;
  nav.append(a);
  // Una ficha lenta de otro lugar no debe retrasar la escena.
  const ficha=l===actual?Promise.resolve({sistemas:lista,nombre:lugar}):cargar(l);
  ficha.then(otro=>{
    otros[i]=otro;
    a.textContent=otro.nombre;
    enlaces();
  }).catch(()=>a.remove());
}
function enlaces(){
  const explorar=modo==='sistemas';
  $('todos').href='/mundos/'+(explorar?'?s='+sistema:'');
  nav.querySelectorAll('a').forEach(a=>{
    const i=Number(a.dataset.indice);
    if(!otros[i])return;
    const destino=new URLSearchParams();
    if(explorar&&otros[i]?.sistemas.includes(sistema)){
      destino.set('ver','sistemas');destino.set('s',sistema);
    }else if(modo==='guia')destino.set('ver','guia');
    if(lugares[i]===actual){
      a.setAttribute('aria-current','page');
      a.removeAttribute('href');
    }else a.href=lugares[i].ruta+(destino.size?'?'+destino:'');
  });
}
enlaces();
document.querySelector('h1').textContent=lugar;
document.title=lugar+' · GWD';
$('pais').textContent=numero(m)+'   /   '+pais;
marco.src=base+'?panel=0';
const iconos={
  tiempo:'M12 3a9 9 0 1 0 .01 0M12 6v6l4 2',
  clima:'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7Z',
  agua:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z',
  pasto:'M12 22v-9Q12 4 22 4Q22 13 12 13M12 17Q2 17 2 8Q12 8 12 17',
  energia:'M14 2 4 14h7l-1 8 10-12h-7Z',
  calor:'M9 13V5a3 3 0 1 1 6 0v8a5 5 0 1 1-6 0M12 10v8',
  decision:'M12 22v-6Q12 11 4 5M4 11V5h6M12 16Q12 11 20 5M14 5h6v6'
};
for(const id of lista){
  const boton=document.createElement('button');
  boton.dataset.sistema=id;
  boton.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconos[id]}"/></svg>${nombres[id]}`;
  boton.onclick=()=>{
    if(id===sistema)return;
    sistema=id;
    $('hoja').scrollTop=0;
    pintar();compartir();
  };
  $('eleccion').append(boton);
}
let anterior='';
function transicion(){
  const clave=modo+'/'+sistema+'/'+elegido;
  if(anterior===clave)return;
  anterior=clave;
  const ficha=$('lectura');
  ficha.getAnimations().forEach(a=>a.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    ficha.animate([{opacity:.28,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
      {duration:220,easing:'cubic-bezier(.22,.7,.3,1)'});
  }
}
const guia=recorrido.map(p=>p.sistema);
const elemento=(tag,clase,texto)=>{
  const el=document.createElement(tag);el.className=clase;if(texto!=null)el.textContent=texto;return el;
};
// En el recorrido recordamos identidades, nunca suponemos que un animal
// comió de la última mata que miró el visitante.
const hilo={sitio:params.get('sitio'),mata:params.get('mata'),animal:params.get('animal')};
const conMatas=lista.includes('pasto');
const conSitios=lista.includes('calor');
const claves=conMatas?['mata','animal']:conSitios?['sitio','animal']:[];
const seleccion={calor:'sitio',agua:'mata',pasto:'mata',decision:'animal',energia:'animal'};
function protagonistas(datos){
  if(!claves.length)return {};
  if(conSitios){
    let animal=datos.entes.find(o=>o.nombre===hilo.animal);
    const sitio=datos.cosas.find(o=>o.nombre===hilo.sitio)||
      datos.cosas.find(o=>o.nombre===animal?.donde)||datos.cosas[0];
    animal??=datos.entes.find(o=>o.donde===sitio.nombre)||datos.entes[0];
    hilo.sitio=sitio.nombre;
    hilo.animal=animal.nombre;
    return {sitio,animal};
  }
  const matas=objetos(datos,'pasto');
  const animales=datos.entes;
  let mata=matas.find(o=>o.nombre===hilo.mata);
  let animal=animales.find(o=>o.nombre===hilo.animal);
  const presente=o=>matas.some(c=>c.nombre===o.donde);
  if(!mata){
    const visitante=animal||animales.find(o=>presente(o)&&o.hace==='come')||animales.find(presente);
    mata=matas.find(o=>o.nombre===visitante?.donde)||matas.find(o=>o.nombre!=='mata-del-agua')||matas[0];
  }
  if(!animal){
    const aqui=animales.filter(o=>o.donde===mata.nombre);
    const especie=mata.nombre==='barro'?'ganso':'ualabi';
    const candidatos=animales.filter(o=>o.clase===especie);
    animal=aqui.find(o=>o.hace==='come')||aqui[0]||candidatos.find(o=>o.donde!=='fuera')||
      candidatos[0]||animales[0];
  }
  hilo.mata=mata.nombre;
  hilo.animal=animal.nombre;
  return {mata,animal};
}
// En cada variante de la guía se toma la primera condición que se cumple.
function capitulo(d,{mata,sitio,animal},texto){
  const c=recorrido[paso];
  const llueve=d.lluvia>0, seca=(mata??d).mojado===0;
  const actual=d.cosas?.find(o=>o.nombre===animal?.donde);
  const aqui=mata&&animal.donde===mata.nombre, come=animal?.hace==='come';
  const ganso=animal?.clase==='ganso';
  const comePastoGanso=ganso&&come&&actual?.verde!=null&&actual.nombre!=='barro';
  const condiciones={
    inundado:inundado(mata),comePastoGanso,
    pastoInundado:comePastoGanso&&inundado(d.cosas.find(c=>c.nombre==='barro')),
    dia:d.sol_altura>0,llueve,seca,secaConLluvia:seca&&llueve,cerca:d.lluvia_cerca?.length,
    ocupado:sitio?.entes.length,juntos:sitio&&sitio===actual,enSitio:!!actual,
    orilla:mata?.nombre==='mata-del-agua',sinPasto:mata?.verde===0&&mata.seco===0,
    barro:mata?.nombre==='barro',sinBulbos:mata?.nombre==='barro'&&mata.verde===0,
    ganso,enBarro:actual?.nombre==='barro',comeBulbos:come&&actual?.nombre==='barro',
    aqui,come,comeAqui:aqui&&come,fuera:animal?.donde==='fuera',
    alimento:mata?.verde>0||(!ganso&&mata?.seco>0),resguardo:animal?.manda==='resguardarse',
    otro:true
  };
  const valores={
    texto,aire:num(d.temperatura,' °C'),calor:num(actual?.calor,' °C'),cuerpo:num(animal?.calor,' °C'),
    planta:nombre(mata?.nombre).toLowerCase(),quien:nombre(animal?.nombre),
    donde:nombre(animal?.donde).toLowerCase()
  };
  function narrar(parte){
    if(Array.isArray(parte))return parte.map(narrar).join('');
    if(typeof parte==='string')return parte.replace(/{(\w+)}/g,(_,k)=>valores[k]);
    return narrar(parte[Object.keys(parte).find(k=>condiciones[k])]);
  }
  return [c.titulo,narrar(c.texto),c.subtitulo,narrar(c.nota)];
}
const saltos=$('capitulos');
for(const [i,id] of guia.entries()){
  const boton=elemento('button','',nombres[id]);
  boton.onclick=()=>{paso=i;pintar();compartir();$('hoja').scrollTop=0};
  saltos.append(boton);
}

function estado(mensaje,ok=false){
  $('estado').textContent=mensaje;
  $('estado').classList.toggle('ok',ok);
}
function pintar(){
  if(!d)return;
  document.body.classList.toggle('noche',d.sol_altura<0);
  const datos=[['Hora local',d.momento.slice(11,16)],['Aire',num(d.temperatura,' °C')],['Viento',num(d.viento_fuerza,' km/h')]];
  $('datos').replaceChildren(...datos.map(([k,v])=>{const dl=elemento('dl','');dl.append(elemento('dt','',k),elemento('dd','',v));return dl}));
  if(!modo)return;
  const guiar=modo==='guia';
  if(guiar)sistema=guia[paso];
  $('tipo').textContent=guiar?'0'+(paso+1)+' / 0'+guia.length+' · '+nombres[sistema]:'Explorar sistemas';
  for(const boton of $('eleccion').children){
    boton.setAttribute('aria-pressed',String(boton.dataset.sistema===sistema));
  }
  $('eleccion').hidden=guiar;
  saltos.hidden=!guiar;
  const pareja=guiar?protagonistas(d):null;
  if(pareja){
    for(const [i,b] of [...saltos.children].entries())b.setAttribute('aria-current',i===paso?'step':'false');
    elegido=hilo[seleccion[sistema]]||'';
    if(claves.some(k=>params.get(k)!==hilo[k]))compartir();
  }
  const opciones=objetos(d,sistema);
  if(!opciones.some(o=>o.nombre===elegido))elegido=opciones[0]?.nombre||'';
  const actual=opciones.find(o=>o.nombre===elegido);
  $('objetos').hidden=!actual;
  const selector=$('objeto');
  if(opciones.map(o=>o.nombre).join()!==Array.from(selector.options,o=>o.value).join()){
    selector.replaceChildren(...opciones.map(o=>new Option(nombre(o.nombre),o.nombre)));
  }
  selector.value=elegido;
  let titulo=fichas[sistema].titulo;
  let [texto,filas,nota]=contar(d,sistema,actual);
  let subtitulo=guiar?nombres[sistema]:'Cómo funciona';
  if(pareja){
    [titulo,texto,subtitulo,nota]=capitulo(d,pareja,texto);
    if(conMatas&&sistema==='clima')filas=filas.filter(([clave])=>clave.startsWith('Lluvia'));
  }
  if($('titulo').textContent!==titulo)$('titulo').textContent=titulo;
  $('texto').textContent=texto;
  diagrama(d,sistema,actual);
  const partes=[];
  for(const [k,v,p] of filas){
    const fila=elemento('div','fila');fila.append(elemento('span','',k),elemento('b','',v));partes.push(fila);
    if(p!=null){const barra=elemento('div','medida'),i=elemento('i','');i.style.width=100*p+'%';barra.append(i);partes.push(barra)}
  }
  $('ficha').replaceChildren(...partes);
  $('nota').replaceChildren(elemento('strong','',subtitulo),document.createTextNode(nota));
  $('previo').textContent=guiar?(paso?'← Atrás':'Ver sistemas'):(datosFijos?'Actualizar datos':'Fijar datos');
  $('sigue').textContent=!guiar?'Recorrido ↗':paso===guia.length-1?'Volver al paisaje ✓':recorrido[paso].siguiente+' →';
  transicion();
  situar();
}
function escoger(id){
  if(modo==='guia'){
    const clave=seleccion[sistema];
    if(clave!=='animal'&&hilo[clave]!==id)hilo.animal=null;
    hilo[clave]=id;
  }
  elegido=id;pintar();
}
function situar(){
  if(!modo||!d||datosFijos)return;
  const proyeccion=marco.contentWindow.vista?.lectura?.posiciones()||{};
  const sitios=objetos(d,sistema);
  const vivos=new Set();
  for(const o of sitios){
    const p=proyeccion[o.nombre]??proyeccion[o.donde];
    if(!p||p[0]<.01||p[0]>.99||p[1]<.01||p[1]>.99)continue;
    const id=o.nombre;
    // Dos animales pueden ocupar la misma grieta.
    if(conSitios&&o.donde&&id!==elegido&&sitios.some(x=>x.nombre===elegido&&x.donde===o.donde))continue;
    vivos.add(id);
    let boton=$('p-'+id);
    if(!boton){
      boton=elemento('button','marcador');boton.id='p-'+id;
      boton.setAttribute('aria-label',nombre(id));
      boton.append(elemento('span','',nombre(id)));
      boton.onclick=()=>escoger(id);$('puntos').append(boton);
    }
    boton.style.left=100*p[0]+'%';boton.style.top=100*p[1]+'%';
    boton.classList.toggle('abajo',p[1]*marco.clientHeight<62);
    const x=p[0]*marco.clientWidth;
    boton.style.setProperty('--dx',(Math.min(marco.clientWidth-85,Math.max(85,x))-x)+'px');
    boton.classList.toggle('activo',id===elegido);
    boton.setAttribute('aria-pressed',String(id===elegido));
  }
  for(const e of [...$('puntos').children])if(!vivos.has(e.id.slice(2)))e.remove();
}
function compartir(){
  if(modo){params.set('ver',modo);params.set('s',sistema)}
  else{params.delete('ver');params.delete('s')}
  for(const clave of Object.keys(hilo)){
    if(modo==='guia'&&claves.includes(clave)&&hilo[clave])params.set(clave,hilo[clave]);
    else params.delete(clave);
  }
  history.replaceState(null,'',url);
  enlaces();
}
function abrir(accion,inicio=0){
  if(datosFijos)soltar();
  if(!accion||(accion==='guia'&&modo==='sistemas')){
    for(const clave of claves)hilo[clave]=accion&&seleccion[sistema]===clave?elegido:null;
  }
  anterior='';modo=accion;panel.hidden=!modo;document.body.classList.toggle('abierto',!!modo);
  $('puntos').replaceChildren();$('hoja').scrollTop=0;
  if(modo==='guia'){paso=inicio;sistema=guia[paso]}
  pintar();compartir();
}
$('explora').onclick=()=>abrir(modo==='sistemas'?'':'sistemas');
$('guia').onclick=()=>abrir(modo==='guia'?'':'guia');
$('cerrar').onclick=()=>abrir('');

$('objeto').onchange=e=>escoger(e.target.value);
function soltar(){datosFijos=false;lectura=0;leer()}
$('previo').onclick=()=>{
  if(!d)return;
  if(modo==='sistemas'){
    if(datosFijos)soltar();
    else{datosFijos=true;estado('Datos fijos');$('puntos').replaceChildren()}
  }else if(paso)paso--;else return abrir('sistemas');
  pintar();compartir();$('hoja').scrollTop=0;
};
$('sigue').onclick=()=>{
  if(modo!=='guia')return abrir('guia');
  if(paso===guia.length-1){abrir('');$('guia').focus();return}
  paso++;
  pintar();compartir();$('hoja').scrollTop=0;
};
function solo(activo){
  if(modo)abrir('');
  document.body.classList.toggle('solo',activo);$('volver').hidden=!activo;
}
$('limpio').onclick=()=>solo(true);
$('volver').onclick=()=>solo(false);
addEventListener('keydown',e=>{if(e.key==='Escape')solo(false)});
const inicio=performance.now();
function leer(){
  if(datosFijos||document.hidden)return;
  const api=marco.contentWindow.vista?.lectura;
  const ahora=performance.now();
  if(api&&d&&lectura&&ahora-lectura<500)return situar();
  const nuevo=api?.datos();
  if(!nuevo){
    if(ahora-inicio>15000){
      estado('Sin conexión');
      $('carga').textContent='La escena no está disponible. Recarga para reintentar.';
    }
    return;
  }
  $('carga').hidden=true;
  d=nuevo;
  lectura=ahora;
  const {pausado,ritmo}=d.reloj;
  estado(pausado?'En pausa':ritmo>1?'En vivo ×'+ritmo:'En vivo',!pausado);
  pintar();
}
if(['guia','sistemas'].includes(destino))abrir(destino,Math.max(0,guia.indexOf(params.get('s'))));
leer();
setInterval(leer,140);
