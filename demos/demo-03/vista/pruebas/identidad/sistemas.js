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
    case 'tiempo':{
      const sol=d.sol_altura,luna=d.luna_altura;
      const posicion=a=>a===0?'En el horizonte':num(Math.abs(a),'°')+(a>0?' por encima':' por debajo');
      const resumen=sol===0||luna===0
        ?sol===luna?'El sol y la luna están en el horizonte.':(sol===0?'El sol':'La luna')+' está en el horizonte.'
        :sol>0
          ?luna>0?'El sol y la luna están sobre el horizonte.':'El sol está sobre el horizonte y la luna está debajo.'
          :luna>0?'La luna está sobre el horizonte. El sol está debajo.':'El sol y la luna están bajo el horizonte.';
      return ['¿Qué hay en el cielo?',resumen,
        [['Sol',posicion(sol)],['Luna',posicion(luna)],medida('Luna iluminada',d.luna_iluminada),['Fecha local',d.momento.slice(0,10)]],
        'La línea representa el horizonte. A mayor altura del sol, más cortas son las sombras. La parte iluminada de la luna se mide incluso cuando está bajo el horizonte.'];
    }
    case 'clima':{
      const cielo=d.nubes===0?'Cielo despejado':d.nubes<.25?'Pocas nubes':d.nubes<.75?'Cielo parcialmente nublado':d.nubes<1?'Cielo muy nublado':'Cielo cubierto';
      const lluvia=d.lluvia>0?'Llueve aquí.':d.lluvia_cerca?.length?'Ahora llueve cerca, pero aquí no.':'Ahora no llueve.';
      const filas=[['Aire',temp(d.temperatura)],medida('Nubosidad',d.nubes),['Viento',num(d.viento_fuerza,' km/h')],['Lluvia aquí',d.lluvia>0&&d.lluvia<.05?'< 0.1 mm/h':num(d.lluvia,' mm/h')]];
      if(d.lluvia_cerca?.length){
        const distancia=Math.min(...d.lluvia_cerca.map(a=>a.distancia));
        filas.push(['Lluvia más cercana',distancia<.05?'< 0.1 km':num(distancia,' km')]);
      }
      return ['¿Qué tiempo hace?',cielo+'. '+lluvia,filas,
        'Cuanto más sopla el viento, más se levanta la manga de rayas. Las gotas indican lluvia en este lugar.'];
    }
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
      const filas=o.hace==='come'?[['Prioridad',nombre(o.manda)]]:[['Actividad',o.donde==='fuera'?'Fuera':nombre(o.hace)]];
      return ['¿De dónde sale la energía?', 'Al comer, el animal recibe energía de la planta. Cada porcentaje se mide respecto a su propio máximo.',filas,
        o.agotado?'Está agotado. Solo puede avanzar despacio hacia alimento cercano.':o.clase==='ganso'?'El ganso aprovecha la reserva verde. Cuando falta, puede irse y volver de visita.':'El ualabí puede aprovechar también la reserva seca. Le aporta menos energía que el verde.'];
    }
    case 'decision':return ['¿Qué tiene prioridad?', 'Cada animal atiende la primera prioridad de su lista que se cumple. La acción visible puede ser la misma por motivos distintos.',
      [['Lugar',nombre(o.donde)],['Actividad',o.donde==='fuera'?'Fuera':nombre(o.hace)],['Prioridad',nombre(o.manda)],['Calor corporal',temp(o.calor)],...(o.ante?[['Ante',nombre(o.ante)]]:[])],
      o.donde==='fuera'?'Está fuera del encuadre. El mundo conserva su estado.':o.manda==='lo_demas'?'La simulación no señala otra prioridad concreta en este momento.':'La prioridad viene de la simulación. Explica qué manda ahora, sin reconstruir decisiones anteriores.'];
  }
}
