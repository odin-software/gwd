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
export function inundado(cosa){
  const limite=cosa?.se_come_con_mojado_bajo_de;
  return limite!=null&&cosa.mojado>=limite;
}

function acceso(barro){
  if(!barro.verde)return 'Sin bulbos';
  return inundado(barro)?'Bajo el agua':'Al alcance';
}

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
      return [resumen,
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
      return [cielo+'. '+lluvia,filas,
        'Cuanto más sopla el viento, más se levanta la manga de rayas. Las gotas indican lluvia en este lugar.'];
    }
    case 'agua':{
      const nivel=(o??d).mojado;
      const estado=nivel===0?'No queda humedad.':nivel===1?'La humedad está al máximo.':d.lluvia>0?'Ahora llueve y hay humedad.':'Queda humedad aunque ahora no llueve.';
      if(o?.nombre==='barro')return [
        inundado(o)?'El barro está inundado. El agua impide que los gansos alcancen los bulbos.':
          'El agua está baja. '+(o.verde?'Los gansos pueden alcanzar los bulbos.':'Ahora no quedan bulbos.'),
        [['Lluvia actual',d.lluvia>0&&d.lluvia<.05?'< 0.1 mm/h':num(d.lluvia,' mm/h')]],
        'La gota indica la humedad del barro. Puede seguir inundado aunque ya no llueva.'
      ];
      return [estado,
        [['Lluvia actual',d.lluvia>0&&d.lluvia<.05?'< 0.1 mm/h':num(d.lluvia,' mm/h')]],
        o?o.nombre==='mata-del-agua'?'La mata de la orilla mantiene acceso al agua incluso en la estación seca. El nivel de la charca permanece fijo.':'La gota representa el agua disponible en esta mata. Prueba a compararla con la de la orilla.':'La lluvia moja la azotea. El sol y el viento ayudan a secarla. La gota muestra cuánta humedad queda.'];
    }
    case 'calor':{
      const diferencia=Math.round(o.calor*10)-Math.round(d.temperatura*10);
      const objeto=o.nombre==='grieta'?'El aire de la grieta':'Este lugar';
      const lectura=diferencia===0?objeto+' está a la misma temperatura que el aire exterior.':objeto+' está '+num(Math.abs(diferencia)/10,' °C')+(diferencia>0?' por encima':' por debajo')+' del aire exterior.';
      return [lectura,
        [medida('Sol recibido',o.sol),['Ocupación',o.entes.length+' / '+o.caben+(o.entes.length?' · '+o.entes.map(nombre).join(' y '):'')]],
        'La línea marca la temperatura del aire exterior. A la derecha hace más calor. En las rocas se mide la superficie.'];
    }
    case 'pasto':{
      if(o.nombre==='barro')return [
        o.verde===0?'Ahora no quedan bulbos en el barro.':
          'Queda el '+pct(o.verde)+' de la reserva de bulbos. '+(inundado(o)
            ?'El barro está inundado y el ganso no los alcanza.'
            :'El agua está baja y el ganso puede alcanzarlos.'),
        [medida('Humedad',o.mojado)],
        'Los brotes bajos señalan cuántos bulbos quedan. Cuando el agua los cubre, los gansos pueden buscar pasto verde en la sabana.'
      ];
      const estado=o.verde===0&&o.seco===0?'Esta mata se ha quedado sin reservas.':o.verde===0?'Solo queda pasto seco.':o.seco===0?'Solo queda pasto verde.':'En esta mata hay pasto verde y seco.';
      return [estado,
        [medida('Humedad',o.mojado)],
        'Las siluetas claras marcan el máximo de cada reserva. Con agua crece el pasto verde. Parte puede secarse.'];
    }
    case 'energia':{
      const fuera=o.donde==='fuera', come=!fuera&&o.hace==='come';
      const filas=come?[['Prioridad',nombre(o.manda)]]:[['Actividad',fuera?'Fuera':nombre(o.hace)]];
      const ganso=o.clase==='ganso';
      const barro=ganso&&d.cosas.find(c=>c.nombre==='barro');
      if(barro&&o.donde!=='barro')filas.push(['Bulbos en el barro',acceso(barro)]);
      const texto=ganso&&come
        ? o.donde==='barro'?'El ganso recibe energía al sacar bulbos del barro.':'El ganso recibe energía del pasto verde de esta mata.'
        : 'Al comer, el animal recibe energía de la planta.';
      const nota=o.agotado?'Está agotado. Solo puede avanzar despacio hacia alimento cercano.':
        !ganso?'El ualabí también aprovecha el pasto seco. Le aporta menos energía que el verde.':
        inundado(barro)?'Mientras el barro está inundado, los bulbos quedan fuera de alcance. El ganso puede comer pasto verde.':
        'El ganso puede comer pasto verde y, cuando baja el agua, también bulbos. Si falta alimento, puede irse.';
      return [texto+' Cada porcentaje se mide respecto a su propio máximo.',filas,nota];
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
      return [fuera?'El animal está fuera del lugar.':explicaciones[o.manda]??nombre(o.manda),filas,
        fuera?'El mundo conserva su estado. Cuando vuelva se podrá observar su acción aquí.':'El animal sigue la primera regla de su lista que se cumple. Dos animales pueden hacer lo mismo por motivos distintos.'];
    }
  }
}
