import {listar,cargar,numero} from './lugares.js';
import {nombres,num} from './sistemas.js';

const $=id=>document.getElementById(id);
$('resumen').textContent='Cargando mundos…';
const lugares=await listar().catch(()=>[]);
if(lugares.length)$('serie').textContent=numero(lugares[0].n)+' — '+numero(lugares.at(-1).n)+'  /  ';
const resultados=await Promise.allSettled(lugares.map(cargar));
const disponibles=resultados.filter(r=>r.status==='fulfilled').map(r=>r.value);
const fichas=disponibles.map(({nombre,pais,sistemas,n,ruta,base,pregunta,recorrido,fichas})=>{
  const tarjeta=document.createElement('article');
  tarjeta.innerHTML=`
    <div class="region mono">${numero(n)} &nbsp; / &nbsp; ${pais}</div>
    <a class="foto" href="${ruta}" aria-label="Abrir el paisaje de ${nombre}"><img src="${base}mundo.webp" alt=""></a>
    <div class="nombre"><h2>${nombre}</h2><span class="datos">Consultando…</span></div>
    <p>${pregunta}</p>
    <div class="enlaces"><a class="entrar" href="${ruta}">Ver paisaje</a>
    <a class="ruta" href="${ruta}?ver=guia" aria-label="Recorrer ${nombre}. ${recorrido[0].titulo}">Recorrido ↗</a></div>`;
  $('mundos').append(tarjeta);
  return {ruta,pregunta,preguntas:fichas,base,nombre,tarjeta,sistemas,datos:tarjeta.querySelector('.datos')};
});

const etiquetas={todos:'Todos',...nombres};
function elegir(id){
  const filtro=Object.hasOwn(etiquetas,id)?id:'todos';
  const todos=filtro==='todos';
  let cuenta=0;
  for(const boton of $('filtros').children)boton.setAttribute('aria-pressed',String(boton.value===filtro));
  for(const {ruta,pregunta,preguntas,nombre,tarjeta,sistemas} of fichas){
    tarjeta.hidden=!todos&&!sistemas.includes(filtro);
    if(tarjeta.hidden)continue;
    cuenta++;
    tarjeta.querySelector('p').textContent=preguntas[filtro]?.pregunta??pregunta;
    const url=ruta+(todos?'':'?ver=sistemas&s='+filtro);
    const texto=todos?'Ver paisaje':'Ver '+nombres[filtro].toLowerCase();
    for(const enlace of tarjeta.querySelectorAll('.foto,.entrar')){
      enlace.href=url;
      enlace.setAttribute('aria-label',texto+' en '+nombre);
    }
    tarjeta.querySelector('.entrar').textContent=texto;
  }
  $('resumen').textContent=cuenta===1?'1 mundo con este sistema':cuenta+' mundos';
  if(!lugares.length)$('resumen').textContent='No se pudieron cargar los mundos. Recarga para reintentar.';
  else if(disponibles.length<lugares.length)$('resumen').textContent+=' · Carga incompleta. Recarga para reintentar.';
}
for(const [clave,etiqueta] of Object.entries(etiquetas)){
  const boton=document.createElement('button');
  boton.textContent=etiqueta;
  boton.value=clave;
  boton.onclick=()=>{
    const url=new URL(location.href);
    if(clave==='todos')url.searchParams.delete('s');else url.searchParams.set('s',clave);
    history.replaceState(null,'',url);
    elegir(clave);
  };
  $('filtros').append(boton);
}
elegir(new URLSearchParams(location.search).get('s'));

async function actualizar({base,datos},salida){
  try{
    const r=await fetch(base+'estado',{cache:'no-store',signal:AbortSignal.any([salida,AbortSignal.timeout(7000)])});
    if(!r.ok)throw Error();
    const {datos:d,reloj}=await r.json();
    if(salida.aborted)return;
    if(base===disponibles[0].base)document.body.classList.toggle('noche',d.sol_altura<0);
    datos.textContent=d.momento.slice(11,16)+' · '+num(d.temperatura,' °C');
    datos.title=reloj.pausado?'En pausa':'Ritmo ×'+reloj.ritmo;
    datos.classList.toggle('vivo',!reloj.pausado);
  }catch{
    if(salida.aborted)return;
    datos.textContent='Sin conexión';
    datos.title='';
    datos.classList.remove('vivo');
  }
}
// Mundos no abre flujos. Suspender también las consultas de las tarjetas.
let salida, intervalo;
function detener(){
  clearInterval(intervalo);
  salida?.abort();
  salida=null;
}
function iniciar(){
  if(document.hidden||salida)return;
  salida=new AbortController();
  const leer=()=>fichas.forEach(ficha=>actualizar(ficha,salida.signal));
  leer();
  intervalo=setInterval(leer,10000);
}
document.addEventListener('visibilitychange',()=>document.hidden?detener():iniciar());
addEventListener('pagehide',detener);
addEventListener('pageshow',iniciar);
iniciar();
