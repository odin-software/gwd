const params=new URLSearchParams(location.search);
const n=[1,2,3].includes(+params.get('m'))?+params.get('m'):3;
const inicial=['a','b','c'].includes(params.get('logo'))?params.get('logo'):'c';
document.querySelector('link[rel=icon]').href=inicial+'.svg';
const demo=id=>'./?m='+n+'&logo='+id;
document.getElementById('regreso').href=document.getElementById('mirar').href=demo(inicial);
document.querySelector('header img').src=inicial+'.svg';
for(const [id,nombre,texto] of [
  ['a','Órbita','Una G abierta y un punto suspendido. El punto reaparece al elegir algo en el paisaje.'],
  ['b','Estratos','Tres franjas forman un mundo. Sus curvas recuerdan la tierra, el agua y el aire.'],
  ['c','Umbral','Un marco dentro de otro. La mirada puede entrar en un lugar y descubrir otro más pequeño.']
]){
  const bloque=document.createElement('div');
  bloque.innerHTML=`<a class="opcion" href="${demo(id)}">
  <div class="cab"><h2>${nombre}</h2><span class="mono">Propuesta ${id}</span></div>
  <div class="muestra"><img src="${id}.svg" alt=""></div>
  <div class="uso"><span class="marca"><img src="${id}.svg" alt="">GWD</span><img src="${id}.svg" alt="Símbolo a 16 píxeles"></div>
  <p class="descripcion">${texto}</p></a>
  <div class="prueba"><a href="${demo(id)}">Probar ${nombre} ↗</a><a class="mono" href="${id}.svg" download="gwd-${id}.svg" aria-label="Descargar ${nombre} en SVG">SVG ↓</a></div>`;
  document.getElementById('marcas').append(bloque);
}
