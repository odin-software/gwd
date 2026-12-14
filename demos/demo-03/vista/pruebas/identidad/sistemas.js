// Los nombres y los recorridos son una propuesta editorial de visual.
// Los números, las acciones y la prioridad salen de la última lectura.
export const lugares=[
  ['Santo Domingo','República Dominicana',['tiempo','clima','agua']],
  ['Tucson','Arizona, EE. UU.',['tiempo','clima','calor','decision']],
  ['Fogg Dam','Australia',['tiempo','clima','agua','pasto','energia','decision']]
];
export const nombres={tiempo:'Tiempo',clima:'Clima',agua:'Humedad',pasto:'Crecimiento',calor:'Calor',decision:'Decisiones',energia:'Energía'};
const alias={
  'piedra-buena':'Piedra principal','piedra-peor':'Piedra secundaria','mata-del-agua':'Mata de la orilla',
  'sombra-agua':'Sombra del agua','sombra-oeste':'Sombra oeste',chuckwalla:'Chuckwalla',espinoso:'Espinoso',
  se_asolea:'Al sol',se_resguarda:'Se resguarda',despliega:'Despliegue',come:'Come',descansa:'Descansa',
  pide:'Pide sitio',visita:'De visita',fuera:'Fuera del lugar',resguardarse:'Buscar resguardo',
  no_pasarse_de_calor:'Evitar el exceso de calor',no_andar_frio:'Evitar el frío',ceder:'Ceder el sitio',
  comer_urgente:'Conseguir alimento urgente',comer:'Comer',irse:'Salir del lugar',lo_demas:'Sin otra prioridad'
};
export function nombre(id){
  if(!id)return '—';
  const s=id.replace('ualabi','ualabí').replaceAll('-',' ').replaceAll('_',' ');
  return alias[id]||s[0].toUpperCase()+s.slice(1);
}
export const num=(x,u='')=>Number.isFinite(x)?x.toLocaleString('es-DO',{maximumFractionDigits:1})+u:'—';
const pct=x=>num(x*100,' %'),temp=x=>num(x,' °C');
const medida=(k,x)=>[k,pct(x),x];
export function objetos(d,s){
  if(s==='calor')return d.cosas;
  if(s==='pasto'||s==='agua')return (d.cosas||[]).filter(c=>c.verde!=null);
  if(s==='energia'||s==='decision')return d.entes;
  return [];
}

export function contar(d,s,o){
  switch(s){
    case 'tiempo':return ['¿Dónde está el sol?', 'La hora del lugar sitúa el sol y la luna sobre el paisaje.',
      [['Fecha',d.momento.slice(0,10)],['Altura del sol',num(d.sol_altura,'°')],['Altura lunar',num(d.luna_altura,'°')],medida('Luna iluminada',d.luna_iluminada)],
      d.sol_altura<0?'El sol está bajo el horizonte. Una luna iluminada puede estar también fuera de vista.':'Fíjate en la dirección de las sombras y en cómo cambia su longitud con la altura del sol.'];
    case 'clima':return ['¿Qué trae el viento?', 'Una misma lectura del clima da intensidad a la lluvia y movimiento al paisaje.',
      [['Aire',temp(d.temperatura)],medida('Nubosidad',d.nubes),['Viento',num(d.viento_fuerza,' km/h')],['Lluvia',num(d.lluvia,' mm/h')]],
      d.lluvia>0?'Llueve en este punto del mundo. La lectura indica cuánta lluvia cae por hora.':d.lluvia_cerca?.length?'Hay lluvia en los alrededores. Aquí todavía no cae.':'Ahora no llueve aquí. La nubosidad y la lluvia se miden por separado.'];
    case 'agua':return ['¿Qué queda de la lluvia?',o?'La humedad se guarda por mata. Compara la orilla con un punto de la sabana.':'Una pared puede seguir mojada cuando el cielo ya se ha despejado.',
      [['Lluvia actual',num(d.lluvia,' mm/h')],medida(o?'Humedad de la mata':'Humedad del lugar',o?o.mojado:d.mojado)],
      o?o.nombre==='mata-del-agua'?'Esta mata mantiene acceso al agua durante la seca. El nivel de la charca permanece fijo.':'El suelo retiene humedad. Cuando disminuye, parte del pasto verde puede pasar a seco.':'La lluvia moja la azotea. El sol y el viento ayudan a secarla. El dato conserva el efecto de lo que ya pasó.'];
    case 'calor':return ['¿Dónde queda el calor?', 'La roca y el aire pueden tener temperaturas distintas. Elige un lugar y compara.',
      [['Aire',temp(d.temperatura)],['Lugar',temp(o.calor)],medida('Sol recibido',o.sol),['Ocupación',o.entes.length+' / '+o.caben]],
      o.entes.length?'Aquí están ahora · '+o.entes.map(nombre).join(' y '):'Ahora está libre. La temperatura del lugar es una de las señales que puede notar el lagarto.'];
    case 'pasto':return ['¿Qué puede volver a crecer?', 'Cada mancha de pasto guarda dos reservas. Las barras indican la fracción del máximo de esa mata.',
      [medida('Verde',o.verde),medida('Seco',o.seco),medida('Humedad',o.mojado)],
      'El verde puede crecer con agua o pasar a seco. Ambos disminuyen al consumirse. Una mata pelada por sí sola no revela quién comió.'];
    case 'energia':{
      const c=d.cosas.find(c=>c.nombre===o.donde);
      const filas=[medida('Energía',o.energia),['Lugar',nombre(o.donde)],['Actividad',o.donde==='fuera'?'Fuera':nombre(o.hace)]];
      if(c?.verde!=null)filas.push(medida('Verde del lugar',c.verde),medida('Seco del lugar',c.seco));
      return ['¿De dónde sale la energía?', 'Al comer, una parte de la reserva de la planta pasa al animal. Mantenerse y moverse consumen energía.',filas,
        o.agotado?'Está agotado. Solo puede avanzar despacio hacia alimento cercano.':o.clase==='ganso'?'El ganso aprovecha la reserva verde. Cuando falta, puede irse y volver de visita.':'El ualabí puede aprovechar también la reserva seca. Le aporta menos energía que el verde.'];
    }
    case 'decision':return ['¿Qué tiene prioridad?', 'Cada animal atiende la primera prioridad de su lista que se cumple. La acción visible puede ser la misma por motivos distintos.',
      [['Lugar',nombre(o.donde)],['Actividad',o.donde==='fuera'?'Fuera':nombre(o.hace)],['Prioridad',nombre(o.manda)],['Calor corporal',temp(o.calor)],...(o.ante?[['Ante',nombre(o.ante)]]:[])],
      o.donde==='fuera'?'Está fuera del encuadre. El mundo conserva su estado.':o.manda==='lo_demas'?'La simulación no señala otra prioridad concreta en este momento.':'La prioridad viene de la simulación. Explica qué manda ahora, sin reconstruir decisiones anteriores.'];
  }
}
