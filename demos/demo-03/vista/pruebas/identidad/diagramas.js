import {nombre,num} from './sistemas.js';

// Solo se enlazan posiciones observadas durante esta visita.
const muestras=[];
export function registrar(d){
  const t=Date.parse(d.momento+'Z')/60000;
  if(!Number.isFinite(t))return;
  const ultima=muestras.at(-1);
  if(ultima&&t<ultima.t)muestras.length=0;
  if(ultima?.t===t)muestras.pop();
  muestras.push({t,d});
  while(muestras[0].t<t-360)muestras.shift();
}

function cielo(d){
  const x=r=>16+r*288/360,y=a=>61-a*48/90;
  const frag=document.createDocumentFragment();
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 135');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',`Sol a ${num(d.sol_altura)} grados de altura, rumbo ${num(d.sol_rumbo)} grados. Luna a ${num(d.luna_altura)} grados, rumbo ${num(d.luna_rumbo)} grados. La línea horizontal marca el horizonte.`);
  let dibujo='<rect x="0" y="61" width="320" height="53" fill="currentColor" opacity=".048"/>';
  for(const [i,p] of ['N','E','S','O','N'].entries()){
    const a=x(i*90);
    dibujo+=`<path d="M${a} 7V114" stroke="var(--linea)" stroke-dasharray="2 4"/><text x="${a}" y="130">${p}</text>`;
  }
  dibujo+='<path d="M0 61H320" stroke="currentColor" opacity=".55"/>';
  for(const [astro,etiqueta] of [['sol','Sol'],['luna','Luna']]){
    const r=astro+'_rumbo',a=astro+'_altura';
    let trazo='',anterior;
    for(const m of muestras){
      const unir=anterior&&m.t-anterior.t<=6&&Math.abs(m.d[r]-anterior.d[r])<180;
      trazo+=(unir?'L':'M')+x(m.d[r])+' '+y(m.d[a]);
      anterior=m;
    }
    const X=x(d[r]),Y=y(d[a]),color='var(--'+astro+')';
    const delta=x(d.sol_rumbo)-x(d.luna_rumbo);
    const cerca=Math.abs(delta)<54&&Math.abs(y(d.sol_altura)-y(d.luna_altura))<22;
    const lado=cerca?(astro==='sol'?delta>=0:delta<0):X<255;
    const tx=Math.max(19,Math.min(301,X+(lado?29:-29)));
    const ty=cerca&&Math.abs(tx-X)<20?Y+(Y>60?-17:19):Y;
    dibujo+=`<path d="${trazo}" stroke="${color}" stroke-width="2" fill="none"/>
      <g transform="translate(${X} ${Y})" fill="${color}">
      ${astro==='sol'?'<circle r="6"/><circle r="10" fill="none" stroke="currentColor" opacity=".35"/>':'<path d="M3 -7 A7.6 7.6 0 1 0 7 4 A8 8 0 0 1 3 -7Z"/>'}
      </g><text class="astro" x="${tx}" y="${ty+4}">${etiqueta}</text>`;
  }
  svg.innerHTML=dibujo;
  frag.append(svg);
  const pie=document.createElement('div');
  pie.className='leyenda';
  const duracion=muestras.length?muestras.at(-1).t-muestras[0].t:0;
  pie.textContent=duracion?'Rastro observado · '+duracion+' min del mundo':'El rastro empieza al abrir el mundo.';
  frag.append(pie);
  return frag;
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
