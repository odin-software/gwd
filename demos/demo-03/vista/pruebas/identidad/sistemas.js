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
    case 'agua':{
      const nivel=(o??d).mojado;
      const estado=nivel===0?'Está seca.':nivel===1?'La humedad está al máximo.':d.lluvia>0?'Ahora llueve y hay humedad.':'Queda humedad aunque ahora no llueve.';
      return [o?'¿Cuánta agua tiene la mata?':'¿Sigue mojada la azotea?',estado,
        [['Lluvia actual',d.lluvia>0&&d.lluvia<.05?'< 0.1 mm/h':num(d.lluvia,' mm/h')]],
        o?o.nombre==='mata-del-agua'?'La mata de la orilla mantiene acceso al agua incluso en la estación seca. El nivel de la charca permanece fijo.':'La gota representa el agua disponible en esta mata. Prueba a compararla con la de la orilla.':'La lluvia moja la azotea. El sol y el viento ayudan a secarla. La gota muestra cuánta humedad queda.'];
    }
    case 'calor':{
      const diferencia=Math.round(o.calor*10)-Math.round(d.temperatura*10);
      const objeto=o.nombre==='grieta'?'El aire de la grieta':'Este lugar';
      const lectura=diferencia===0?objeto+' está a la misma temperatura que el aire exterior.':objeto+' está '+num(Math.abs(diferencia)/10,' °C')+(diferencia>0?' por encima':' por debajo')+' del aire exterior.';
      return ['¿Dónde hace más calor?',lectura,
        [medida('Sol recibido',o.sol),['Ocupación',o.entes.length+' / '+o.caben+(o.entes.length?' · '+o.entes.map(nombre).join(' y '):'')]],
        'La línea marca la temperatura del aire exterior. A la derecha hace más calor. En las rocas se mide la superficie.'];
    }
    case 'pasto':{
      const estado=o.verde===0&&o.seco===0?'Esta mata se ha quedado sin reservas.':o.verde===0?'Solo queda pasto seco.':o.seco===0?'Solo queda pasto verde.':'En esta mata hay pasto verde y seco.';
      return ['¿Cuánto pasto queda?',estado,
        [medida('Humedad',o.mojado)],
        'Las siluetas claras marcan el máximo de cada reserva. Con agua crece el pasto verde. Parte puede secarse.'];
    }
    case 'energia':{
      const filas=o.hace==='come'?[['Prioridad',nombre(o.manda)]]:[['Actividad',o.donde==='fuera'?'Fuera':nombre(o.hace)]];
      return ['¿De dónde sale la energía?', 'Al comer, el animal recibe energía de la planta. Cada porcentaje se mide respecto a su propio máximo.',filas,
        o.agotado?'Está agotado. Solo puede avanzar despacio hacia alimento cercano.':o.clase==='ganso'?'El ganso aprovecha la reserva verde. Cuando falta, puede irse y volver de visita.':'El ualabí puede aprovechar también la reserva seca. Le aporta menos energía que el verde.'];
    }
    case 'decision':{
      const explicaciones={
        resguardarse:'Ahora lo primero es buscar resguardo.',
        no_pasarse_de_calor:'Ahora necesita evitar el exceso de calor.',
        no_andar_frio:'Ahora necesita evitar el frío.',
        ceder:'Ahora tiene prioridad ceder el sitio a otro animal.',
        comer_urgente:'Conseguir alimento es urgente.',
        comer:'Ahora lo primero es conseguir alimento.',
        irse:'Ahora tiene prioridad salir de este lugar.',
        lo_demas:'En este momento no se señala una prioridad concreta.'
      };
      const fuera=o.donde==='fuera';
      const filas=[['Calor corporal',temp(o.calor)],...(o.energia!=null?[medida('Energía',o.energia)]:[]),...(o.ante?[['Ante',nombre(o.ante)]]:[])];
      return ['¿Qué guía al animal?',fuera?'El animal está fuera del lugar.':explicaciones[o.manda]??nombre(o.manda),filas,
        fuera?'El mundo conserva su estado. Cuando vuelva se podrá observar su acción aquí.':'El animal sigue la primera regla de su lista que se cumple. Dos animales pueden hacer lo mismo por motivos distintos.'];
    }
  }
}
