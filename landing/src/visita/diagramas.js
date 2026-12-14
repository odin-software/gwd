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
    const reservas=planta.nombre==='barro'?[['verde','Bulbos']]:[['verde',o.clase==='ganso'?'Pasto verde':'Verde'],['seco','Seco']];
    for(const [k,etiqueta] of reservas){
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

// Esquema del clima local. La manga muestra fuerza, sin codificar el rumbo.
function clima(d){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 120');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('atmosfera');
  const viento=d.viento_fuerza/(d.viento_fuerza+12);
  const lluvia=d.lluvia/(d.lluvia+5);
  const noche=d.sol_altura<0;
  let fondo='';
  if(noche){
    for(let i=0;i<26;i++){
      fondo+=`<circle cx="${(i*131+19)%320}" cy="${(i*i*13+3)%64}" r="${i%3===0?1:.6}" opacity="${.7*(1-d.nubes)}"/>`;
    }
  }else if(d.nubes<.9){
    fondo='<circle cx="261" cy="31" r="14" fill="var(--sol)" opacity=".75"/>';
  }
  // Los bancos crecen desde los extremos hacia el centro.
  let nubes='';
  for(const [x,y,escala,signo,opacidad] of [[0,29,1.21,1,.6],[320,42,1,-1,.83],[0,49,.73,1,1]]){
    if(!d.nubes)break;
    const ancho=160*escala*d.nubes;
    nubes+=`<g transform="translate(${x} ${y}) scale(${signo*ancho/100} ${Math.min(1,ancho/55)})">
      <path fill="var(--nube)" opacity="${opacidad}" d="M0 0V-25Q17-30 28-16C35-23 48-21 53-12Q74-17 80-6Q95-8 100 0Z"/></g>`;
  }
  if(d.nubes>.75){
    const alto=(d.nubes-.75)*4;
    nubes='<path fill="var(--nube)" opacity="'+alto+'" d="M0 0H320V30Q292 36 257 27Q220 40 191 32Q143 44 102 29Q68 37 0 24Z"/>'+nubes;
  }
  let gotas='';
  if(lluvia){
    const cantidad=Math.ceil(8+lluvia*90);
    for(let i=0;i<cantidad;i++){
      gotas+=`M${(i*137+22+i*i*7)%331-8} ${44+(i*31+i*i*3)%53}l${-viento*6} ${4+lluvia*7}`;
    }
  }
  const angulo=85*(1-viento)**2;
  svg.innerHTML=`
    <g fill="var(--tinta)">${fondo}</g>${nubes}
    <path fill="var(--loma)" opacity=".45" d="M0 86Q43 66 89 81T179 88L232 76Q274 60 320 77V120H0Z"/>
    <path fill="var(--loma)" opacity=".74" d="M0 100Q70 72 138 93T263 91L320 82V120H0Z"/>
    <path stroke="var(--gota)" stroke-width="1.35" stroke-linecap="round" d="${gotas}"/>
    <path fill="var(--suelo)" d="M0 104Q37 108 90 101Q143 94 211 104T320 99V120H0Z"/>
    <path d="M136 103V50" stroke="var(--poste)" stroke-width="2"/>
    <circle cx="136" cy="50" r="2.4" fill="var(--poste)"/>
    <g transform="translate(136 53) rotate(${angulo}) scale(.86 1)">
      <path d="M0 0L10-7V7Z" stroke="var(--poste)" fill="none"/>
      <path fill="#f5efe1" d="M10-7L53-3V3L10 7Z"/>
      <path fill="var(--manga)" d="M10-7L19-6.2V6.2L10 7ZM28-5.3L37-4.5V4.5L28 5.3ZM45-3.8L53-3V3L45 3.8Z"/>
    </g>`;
  return svg;
}

function lamina(alto,contenido){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 '+alto);
  svg.classList.add('lamina');
  svg.innerHTML=contenido;
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',Array.from(svg.querySelectorAll('text'),t=>t.textContent).join('. '));
  return svg;
}

function agua(d,o){
  const nivel=(o??d).mojado;
  const y=95-78*nivel;
  const gota='M80 17C73 32 52 52 52 67a28 28 0 0 0 56 0C108 52 87 32 80 17Z';
  const lluvia=d.lluvia>0;
  let trazos='';
  for(let i=0;i<10;i++){
    trazos+=`<path d="M${205+i%5*15} ${62+15*Math.floor(i/5)}l-4 8" stroke="var(--luna)" stroke-width="2" stroke-linecap="round"/>`;
  }
  return lamina(130,`
    <defs><clipPath id="gota"><path d="${gota}"/></clipPath></defs>
    <path d="${gota}" fill="var(--luna)" opacity=".09"/>
    <rect clip-path="url(#gota)" x="50" y="${y}" width="60" height="80" fill="var(--luna)" opacity=".85"/>
    <path d="${gota}" fill="none" stroke="var(--luna)" stroke-width="1.7"/>
    <path d="M160 15V99" stroke="var(--linea)"/>
    <path d="M207 55a12 12 0 0 1 1-24 21 21 0 0 1 40-4 14 14 0 1 1 5 28Z" fill="var(--sutil)" opacity="${lluvia?.75:.18}"/>
    ${lluvia?trazos:'<path d="M205 82H260" stroke="var(--linea)" stroke-dasharray="2 4"/>'}
    <text x="80" y="118">Humedad · ${num(nivel*100,' %')}</text>
    <text x="232" y="118">${lluvia?'Llueve ahora':'Ahora sin lluvia'}</text>`);
}

// Cada grupo tiene su propia escala. El dibujo representa reservas, no una tasa.
function pasto(d,o){
  if(o.nombre==='barro'){
    // Diez partes de la reserva. La última se rellena de forma proporcional.
    let dibujo='<path d="M21 52H299" stroke="var(--sutil)"/>';
    for(let i=0;i<10;i++){
      const x=34+28*i, parte=Math.max(0,Math.min(1,10*o.verde-i));
      dibujo+=`<g transform="translate(${x} 52)">
        <path d="M0 0Q-11-9-10-23Q-2-17 0-3Q0-25 8-33Q9-19 3-6L11-15Q9-4 0 0" fill="var(--acento)" opacity="${.13+.87*parte}"/>
        <path d="M0 0C-1 8-10 9-10 19A10 10 0 0 0 10 19C10 9 1 8 0 0" fill="var(--sol)" opacity=".15"/>
        <clipPath id="parte-${i}"><rect x="-11" y="${29*(1-parte)}" width="22" height="29"/></clipPath>
        <path d="M0 0C-1 8-10 9-10 19A10 10 0 0 0 10 19C10 9 1 8 0 0" fill="var(--sol)" clip-path="url(#parte-${i})"/>
      </g>`;
    }
    return lamina(115,dibujo+`<text x="160" y="103">Bulbos · ${num(o.verde*100,' %')}</text>`);
  }
  let dibujo='<path d="M160 14V92" stroke="var(--linea)"/>';
  for(const [x,valor,color,texto] of [[80,o.verde,'var(--acento)','Verde'],[240,o.seco,'var(--sol)','Seco']]){
    for(let i=0;i<29;i++){
      const base=x+(i*43%101)-50;
      const a=(i*31%37)-18;
      const alto=(43+i*17%31);
      const hoja=k=>`M${base} 89q${a*.17*k} ${-alto*.65*k} ${a*k} ${-alto*k}q${(5-a*.74)*k} ${alto*.45*k} ${5-a*k} ${alto*k}Z`;
      dibujo+=`<path d="${hoja(1)}" fill="${color}" opacity=".07"/>`;
      if(valor>0)dibujo+=`<path d="${hoja(valor)}" fill="${color}" opacity="${.55+i%5*.1}"/>`;
    }
    dibujo+=`<path d="M${x-61} 90h122" stroke="var(--sutil)"/><text x="${x}" y="113">${texto} · ${num(valor*100,' %')}</text>`;
  }
  return lamina(124,dibujo);
}

function bloque(etiqueta,clase,texto){
  const nodo=document.createElement(etiqueta);
  nodo.className=clase;
  if(texto!==undefined)nodo.textContent=texto;
  return nodo;
}

function calor(d,o){
  const tabla=bloque('div','termica');
  const filas=[['Aire',d.temperatura],...d.cosas.map(c=>[nombre(c.nombre),c.calor,c===o])];
  const valores=filas.map(f=>f[1]);
  const bajo=Math.min(...valores),alto=Math.max(...valores);
  const centro=(alto+bajo)/2,amplitud=Math.max(10,alto-bajo);
  const posicion=v=>50+90*(v-centro)/amplitud+'%';
  tabla.style.setProperty('--aire',posicion(d.temperatura));
  for(const [sitio,valor,activo] of filas){
    const fila=bloque('div',activo?'termometro elegido':'termometro');
    const escala=bloque('div','escala');
    escala.style.setProperty('--sitio',posicion(valor));
    escala.style.setProperty('--tono',valor>d.temperatura?'var(--sol)':valor<d.temperatura?'var(--luna)':'var(--sutil)');
    fila.append(bloque('span','',sitio),escala,bloque('b','',num(valor,' °C')));
    tabla.append(fila);
  }
  return tabla;
}

function decision(d,o){
  const flujo=bloque('div','prioridad');
  const fuera=o.donde==='fuera';
  const pasos=fuera?[['Estado','Fuera del lugar']]:[
    ['Prioridad',nombre(o.manda)],['Acción',nombre(o.hace)],['Lugar',nombre(o.donde)]
  ];
  for(const [i,[titulo,valor]] of pasos.entries()){
    const fila=bloque('div','paso');
    const icono=bloque('span','sello');
    icono.setAttribute('aria-hidden','true');
    icono.innerHTML=[
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
      '<svg viewBox="0 0 24 24"><path d="M3 12h5l3-8 3 16 3-8h4"/></svg>',
      '<svg viewBox="0 0 24 24"><path d="M12 22Q5 14 5 9a7 7 0 1 1 14 0Q19 14 12 22Z"/><circle cx="12" cy="9" r="2"/></svg>'
    ][i];
    fila.append(icono,bloque('span','',titulo),bloque('strong','',valor));
    flujo.append(fila);
  }
  return flujo;
}

const dibujos={tiempo:cielo,energia,clima,agua,pasto,calor,decision};

export function diagrama(d,s,o){
  const zona=document.getElementById('diagrama');
  zona.hidden=!dibujos[s];
  if(zona.hidden){zona.replaceChildren();return}
  zona.replaceChildren(dibujos[s](d,o));
}
