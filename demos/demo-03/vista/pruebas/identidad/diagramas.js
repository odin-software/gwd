import {nombre,num} from './sistemas.js';

// Solo la altura mueve los símbolos. La separación horizontal distingue los astros.
function cielo(d){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 140');
  svg.setAttribute('aria-hidden','true');
  let dibujo=`
    <rect y="70" width="320" height="70" fill="currentColor" opacity=".055"/>
    <path d="M0 70H120 M200 70H320" stroke="currentColor" opacity=".55"/>
    <text x="160" y="74">Horizonte</text>`;
  for(const [astro,x] of [['sol',65],['luna',255]]){
    const altura=d[astro+'_altura'];
    const y=70-altura*55/90;
    const signo=astro==='sol'
      ? '<circle r="7"/><path stroke="var(--sol)" stroke-width="1.5" stroke-linecap="round" d="M0 -10V-13M0 10V13M10 0H13M-10 0H-13M7 7L9 9M-7 -7L-9 -9M7 -7L9 -9M-7 7L-9 9"/>'
      : '<path d="M3 -10 A10 10 0 1 0 9 5 A10 10 0 0 1 3 -10Z"/>';
    dibujo+=`<path d="M${x} 70V${y}" stroke="var(--${astro})" stroke-dasharray="2 3"/>
      <g transform="translate(${x} ${y})" fill="var(--${astro})">
        <circle r="14" fill="var(--fondo)"/>${signo}
      </g>`;
  }
  svg.innerHTML=dibujo;
  return svg;
}

function energia(d,o){
  const planta=d.cosas.find(c=>c.nombre===o.donde&&c.verde!=null);
  const come=planta&&o.hace==='come';
  const bloque=document.createElement('div');
  bloque.className='intercambio';
  const origen=document.createElement('div');
  origen.className='origen';
  const titulo=document.createElement('strong');
  titulo.textContent=nombre(o.donde);
  origen.append(titulo);
  if(planta){
    for(const [k,etiqueta] of [['verde','Verde'],['seco','Seco']]){
      if(k==='seco'&&o.clase==='ganso')continue;
      const fila=document.createElement('div');
      fila.className='reserva '+k;
      fila.innerHTML=`<span>${etiqueta}</span><b>${num(planta[k]*100,' %')}</b><i style="--nivel:${100*planta[k]}%"></i>`;
      origen.append(fila);
    }
  }else{
    const p=document.createElement('small');
    p.textContent=o.donde==='fuera'?'Sin observación':'Sin planta en este lugar';
    origen.append(p);
  }
  const enlace=document.createElement('div');
  enlace.className='enlace';
  enlace.textContent=come?'Come':o.donde==='fuera'?'—':'Sin comer';
  enlace.insertAdjacentHTML('beforeend',come?
    '<svg viewBox="0 0 62 14" aria-hidden="true"><path d="M1 7H60L54 1M60 7L54 13"/></svg>':
    '<svg viewBox="0 0 62 14" aria-hidden="true"><path stroke-dasharray="3 4" opacity=".5" d="M1 7H61"/></svg>');
  const destino=document.createElement('div');
  destino.className='destino';
  destino.innerHTML=`<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="37" stroke="var(--linea)"/><circle cx="42" cy="42" r="37" stroke="var(--acento)" pathLength="100" stroke-dasharray="${o.energia*100} 100" transform="rotate(-90 42 42)"/></svg><b>${num(o.energia*100,' %')}</b><small>Energía</small>`;
  bloque.append(origen,enlace,destino);
  return bloque;
}

export function diagrama(d,s,o){
  const zona=document.getElementById('diagrama');
  zona.hidden=s!=='tiempo'&&s!=='energia';
  if(zona.hidden){zona.replaceChildren();return}
  zona.replaceChildren(s==='tiempo'?cielo(d):energia(d,o));
}
