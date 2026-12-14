import {lugares,nombres,num} from './sistemas.js';

const $=id=>document.getElementById(id);
const relatos=[
  ['Después de la lluvia','¿Qué queda en la azotea cuando deja de llover?'],
  ['El calor de las piedras','¿Por qué un lagarto deja libre una roca caliente?'],
  ['Del agua al alimento','¿Cómo pasa la energía del pasto a un animal?']
];
const preguntas={
  tiempo:['¿Está el sol sobre la azotea?','¿Ya se puso el sol en el desierto?','¿Dónde está la luna sobre la sabana?'],
  clima:['¿Llueve aquí o en los alrededores?','¿Cuánto viento sopla entre las rocas?','¿Cuánta lluvia cae sobre la sabana?'],
  agua:['¿Sigue mojada la azotea?',null,'¿Tiene más agua la mata de la orilla?'],
  calor:[null,'¿Qué roca está más caliente que el aire?'],
  pasto:[null,null,'¿Cuánto pasto verde y seco queda?'],
  energia:[null,null,'¿Qué puede comer el ualabí que el ganso deja?'],
  decision:[null,'¿Qué guía al lagarto al elegir un sitio?','¿Qué hace el ganso cuando necesita resguardo?']
};
const fichas=lugares.map(([nombre,pais,sistemas],i)=>{
  const n=i+1;
  const tarjeta=document.createElement('article');
  tarjeta.innerHTML=`
    <div class="region mono">0${n} &nbsp; / &nbsp; ${pais}</div>
    <a class="foto" href="./?m=${n}" aria-label="Abrir el paisaje de ${nombre}"><img src="mundo-${n}.jpg" alt=""></a>
    <div class="nombre"><h2>${nombre}</h2><span class="datos">Consultando…</span></div>
    <p>${relatos[i][1]}</p>
    <div class="enlaces"><a class="entrar" href="./?m=${n}">Ver paisaje</a>
    <a class="ruta" href="./?m=${n}&ver=guia" aria-label="Recorrer ${nombre}. ${relatos[i][0]}">Recorrido ↗</a></div>`;
  $('mundos').append(tarjeta);
  return {n,nombre,tarjeta,sistemas,datos:tarjeta.querySelector('.datos')};
});

const etiquetas={todos:'Todos',...nombres};
function elegir(id){
  const filtro=Object.hasOwn(etiquetas,id)?id:'todos';
  const todos=filtro==='todos';
  let cuenta=0;
  for(const boton of $('filtros').children)boton.setAttribute('aria-pressed',String(boton.value===filtro));
  for(const {n,nombre,tarjeta,sistemas} of fichas){
    tarjeta.hidden=!todos&&!sistemas.includes(filtro);
    if(tarjeta.hidden)continue;
    cuenta++;
    tarjeta.querySelector('p').textContent=preguntas[filtro]?.[n-1]??relatos[n-1][1];
    const url='./?m='+n+(todos?'':'&ver=sistemas&s='+filtro);
    const texto=todos?'Ver paisaje':'Ver '+nombres[filtro].toLowerCase();
    for(const enlace of tarjeta.querySelectorAll('.foto,.entrar')){
      enlace.href=url;
      enlace.setAttribute('aria-label',texto+' en '+nombre);
    }
    tarjeta.querySelector('.entrar').textContent=texto;
  }
  $('resumen').textContent=cuenta===1?'1 mundo con este sistema':cuenta+' mundos';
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

async function actualizar({n,datos}){
  try{
    const r=await fetch('/demos/demo-'+n+'/estado',{cache:'no-store',signal:AbortSignal.timeout(7000)});
    if(!r.ok)throw Error();
    const {datos:d,reloj}=await r.json();
    if(n===1)document.body.classList.toggle('noche',d.sol_altura<0);
    datos.textContent=d.momento.slice(11,16)+' · '+num(d.temperatura,' °C');
    datos.title=reloj.pausado?'En pausa':'Ritmo ×'+reloj.ritmo;
    datos.classList.toggle('vivo',!reloj.pausado);
  }catch{
    datos.textContent='Sin conexión';
    datos.title='';
    datos.classList.remove('vivo');
  }
}
function leer(){if(!document.hidden)fichas.forEach(actualizar)}
leer();
setInterval(leer,10000);
document.addEventListener('visibilitychange',leer);
