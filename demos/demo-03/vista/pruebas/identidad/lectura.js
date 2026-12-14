import {diagrama} from './diagramas.js';
import {lugares,nombres,nombre,num,objetos,contar} from './sistemas.js';
const $=id=>document.getElementById(id);
const url=new URL(location.href), params=url.searchParams;
const m=[1,2,3].includes(+params.get('m'))?+params.get('m'):3;
const [lugar,pais,lista]=lugares[m-1];
const signo=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c';
document.querySelector('link[rel=icon]').href=signo+'.svg';
const base='/demos/demo-'+m+'/';
const marco=document.querySelector('iframe'),panel=document.querySelector('aside');
let d,modo='',paso=0,elegido='',lectura=0,datosFijos=false;
let sistema=lista.includes(params.get('s'))?params.get('s'):lista.at(-2);
const destino=params.get('ver');
$('signo').src=signo+'.svg';
$('marca').href='marca.html?m='+m+'&logo='+signo;
document.querySelectorAll('nav a').forEach((a,i)=>{
  a.href='?m='+(i+1)+'&logo='+signo;
  if(m===i+1)a.setAttribute('aria-current','page');
});
document.querySelector('h1').textContent=lugar;
document.title=lugar+' · GWD';
$('pais').textContent='0'+m+'   /   '+pais;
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
const guia=m===3?lista.slice(1):lista;
const elemento=(tag,clase,texto)=>{
  const el=document.createElement(tag);el.className=clase;if(texto!=null)el.textContent=texto;return el;
};
// En el recorrido recordamos identidades, nunca suponemos que un animal
// comió de la última mata que miró el visitante.
const hilo={mata:params.get('mata'),animal:params.get('animal')};
const relato=()=>m===3&&modo==='guia';
function protagonistas(datos){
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
    animal=aqui.find(o=>o.hace==='come')||aqui[0]||animales.find(o=>o.hace==='come'&&presente(o))||animales.find(o=>o.donde!=='fuera')||animales[0];
  }
  hilo.mata=mata.nombre;
  hilo.animal=animal.nombre;
  return {mata,animal};
}
function capitulo(datos,s,{mata,animal},texto){
  const planta=nombre(mata.nombre).toLowerCase();
  const quien=nombre(animal.nombre);
  const aqui=animal.donde===mata.nombre;
  const fuera=animal.donde==='fuera';
  const ribera=mata.nombre==='mata-del-agua';
  const llueve=datos.lluvia>0;
  const donde=nombre(animal.donde).toLowerCase();
  const alimento=animal.clase==='ganso'?mata.verde>0:mata.verde>0||mata.seco>0;
  const reserva=animal.clase==='ganso'?'pasto verde':'pasto verde o seco';
  const balance=alimento?'En la '+planta+' hay pasto que este animal puede comer. ':
    'En la '+planta+' no queda alimento para este animal. ';
  switch(s){
    case 'clima':return ['Del agua al alimento',
      llueve?'Ahora llueve en Fogg Dam. ¿Cómo llega el agua que cae sobre la sabana a influir en lo que come un animal?':
        (datos.lluvia_cerca?.length?'Llueve cerca, pero aquí no.':'Ahora no llueve en Fogg Dam.')+' ¿De dónde saca agua el pasto cuando deja de llover?',
      'Mira el suelo','La lluvia dura un rato. La humedad puede quedarse mucho más tiempo. Vamos a observar una mata.'];
    case 'agua':return ['El agua que queda',
      ribera?'Esta mata tiene una ventaja. Está junto a la charca y conserva acceso al agua incluso en la estación seca.':
        mata.mojado===0?'Esta mata está seca. Prueba con la mata de la orilla, que tiene la charca al lado.':
        llueve?'La lluvia aporta agua al suelo. La gota muestra cuánta tiene disponible esta mata ahora.':
        'Aunque ahora no llueve, esta mata aún tiene agua disponible. La gota muestra cuánta queda.',
      'Elige una mata','Puedes tocar otro punto del paisaje. En el siguiente paso verás cuánto pasto hay en la mata elegida.'];
    case 'pasto':return ['Dos reservas en una mata',
      texto+' Con agua puede crecer pasto verde. Al secarse, parte de ese pasto pasa a la reserva seca.',
      '¿Quién puede comer aquí?',mata.verde===0&&mata.seco===0?'Ahora no queda alimento en esta mata. Veamos qué hace un animal cuando necesita energía.':
        'El ganso solo aprovecha el verde. El ualabí también puede comer pasto seco, aunque le aporta menos energía.'];
    case 'energia':return ['Del pasto al animal',
      fuera?quien+' está fuera del lugar. Elige otro animal para ver qué hace ahora.':
        aqui?quien+' está en la '+planta+'. '+(animal.hace==='come'?'Está comiendo. La flecha indica que recibe energía de la planta.':'Está junto al pasto, pero ahora no está comiendo.'):
        quien+' está en otro sitio. '+(animal.hace==='come'?'Ahora come en la '+donde+'. Las reservas que ves son de esa otra mata.':'Ahora no está comiendo. Mantenerse y moverse también consume energía.'),
      'Sigue a un animal','Elige a quién observar. En el próximo paso veremos qué prioridad guía su acción ahora mismo.'];
    case 'decision':return ['¿Por qué actúa así?',
      texto,
      'Del agua a la decisión',fuera?'Cuando el animal regrese, podrás consultar su acción y su prioridad.':
        animal.hace==='come'?'El agua permite que crezca el pasto. '+quien+' puede aprovechar '+reserva+'. Ahora come en la '+donde+'.':
        balance+(animal.manda==='resguardarse'?'Para '+quien+' ahora es más importante resguardarse.':quien+' no está comiendo en este momento.')];
  }
}
const saltos=$('capitulos');
if(m===3)for(const [i,id] of guia.entries()){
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
  $('pasos').hidden=!guiar||relato();
  saltos.hidden=!relato();
  const pareja=relato()?protagonistas(d):null;
  if(pareja){
    for(const [i,b] of [...saltos.children].entries())b.setAttribute('aria-current',i===paso?'step':'false');
    elegido=paso===0?'':(paso<=2?hilo.mata:hilo.animal);
    if(params.get('mata')!==hilo.mata||params.get('animal')!==hilo.animal)compartir();
  }
  $('pasos').replaceChildren(...guia.map((_,i)=>elemento('i',i<=paso?'actual':'')));
  const opciones=objetos(d,sistema);
  if(!opciones.some(o=>o.nombre===elegido))elegido=opciones[0]?.nombre||'';
  const actual=opciones.find(o=>o.nombre===elegido);
  $('objetos').hidden=!actual;
  const selector=$('objeto');
  if(opciones.map(o=>o.nombre).join()!==Array.from(selector.options,o=>o.value).join()){
    selector.replaceChildren(...opciones.map(o=>new Option(nombre(o.nombre),o.nombre)));
  }
  selector.value=elegido;
  let [titulo,texto,filas,nota]=contar(d,sistema,actual);
  let subtitulo=guiar?nombres[sistema]:'Cómo funciona';
  if(pareja){
    [titulo,texto,subtitulo,nota]=capitulo(d,sistema,pareja,texto);
    if(paso===0)filas=filas.filter(([clave])=>clave.startsWith('Lluvia'));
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
  $('sigue').textContent=guiar?(paso===guia.length-1?'Terminar ✓':'Siguiente →'):'Recorrido ↗';
  if(pareja)$('sigue').textContent=['Ver la mata →','Ver el pasto →','Ver al animal →','Ver la decisión →','Volver al paisaje ✓'][paso];
  transicion();
  situar();
}
function escoger(id){
  if(relato()){
    if(paso<=2){
      if(hilo.mata!==id)hilo.animal=null;
      hilo.mata=id;
    }else hilo.animal=id;
  }
  elegido=id;pintar();
}
function situar(){
  if(!modo||!d||datosFijos)return;
  const proyeccion=marco.contentWindow.posiciones?.()||{};
  const sitios=objetos(d,sistema);
  const vivos=new Set();
  for(const o of sitios){
    const p=proyeccion[o.nombre]??proyeccion[o.donde];
    if(!p||p[0]<1||p[0]>99||p[1]<1||p[1]>99||Math.abs(p[2])>1)continue;
    const id=o.nombre;
    // En Tucson dos animales pueden ocupar la misma grieta.
    if(m===2&&o.donde&&id!==elegido&&sitios.some(x=>x.nombre===elegido&&x.donde===o.donde))continue;
    vivos.add(id);
    let boton=$('p-'+id);
    if(!boton){
      boton=elemento('button','marcador');boton.id='p-'+id;
      boton.setAttribute('aria-label',nombre(id));
      boton.append(elemento('span','',nombre(id)));
      boton.onclick=()=>escoger(id);$('puntos').append(boton);
    }
    boton.style.left=p[0]+'%';boton.style.top=p[1]+'%';
    boton.classList.toggle('abajo',p[1]*marco.clientHeight<6200);
    const x=p[0]*marco.clientWidth/100;
    boton.style.setProperty('--dx',(Math.min(marco.clientWidth-85,Math.max(85,x))-x)+'px');
    boton.classList.toggle('activo',id===elegido);
    boton.setAttribute('aria-pressed',String(id===elegido));
  }
  for(const e of [...$('puntos').children])if(!vivos.has(e.id.slice(2)))e.remove();
}
function compartir(){
  if(modo){params.set('ver',modo);params.set('s',sistema)}
  else{params.delete('ver');params.delete('s')}
  if(relato()&&hilo.mata&&hilo.animal){
    params.set('mata',hilo.mata);params.set('animal',hilo.animal);
  }else if(!relato()){
    params.delete('mata');params.delete('animal');
  }
  history.replaceState(null,'',url);
}
function abrir(accion,inicio=0){
  if(datosFijos)soltar();
  if(m===3&&accion==='guia'&&modo==='sistemas'){
    hilo.mata=['agua','pasto'].includes(sistema)?elegido:null;
    hilo.animal=['energia','decision'].includes(sistema)?elegido:null;
  }
  if(!accion){hilo.mata=null;hilo.animal=null}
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
let leyendo=false;
async function leer(){
  if(datosFijos||leyendo)return;
  leyendo=true;
  try{
    const r=await fetch(base+'estado',{cache:'no-store',signal:AbortSignal.timeout(7000)});
    if(!r.ok)throw Error();
    const nuevo=await r.json();
    if(datosFijos)return;
    d=nuevo.datos;lectura=Date.now();
    estado(nuevo.reloj.pausado?'En pausa':nuevo.reloj.ritmo>1?'En vivo ×'+nuevo.reloj.ritmo:'En vivo',!nuevo.reloj.pausado);
    pintar();
  }catch{if(!datosFijos)estado('Sin conexión')}
  finally{leyendo=false}
}
if(['guia','sistemas'].includes(destino))abrir(destino,Math.max(0,guia.indexOf(params.get('s'))));
leer();setInterval(leer,2500);
const inicio=Date.now();
setInterval(()=>{
  const listo=marco.contentWindow.vista;
  $('carga').hidden=!!listo;
  if(!listo&&Date.now()-inicio>15000)$('carga').textContent='La escena no está disponible. Recarga para reintentar.';
  if(modo&&!datosFijos&&lectura&&Date.now()-lectura<10000)situar();
},140);
