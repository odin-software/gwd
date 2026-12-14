// Ensayos locales con entradas constantes. Se usa el contorno real del lugar
// y se sustituyen solo las lecturas. No hay reloj ni órdenes del taller.
export function estudio(lugar,seleccion,mostrar){
  const lista=[
    ['alba','Amanecer',{sol_altura:7}],
    ['dia','Mediodía',{sol_altura:65}],
    ['tarde','Atardecer',{sol_altura:5,sol_rumbo:254}],
    ['llena','Luna llena',{sol_altura:-30,luna_iluminada:1}],
    ['media','Media luna',{sol_altura:-30,luna_iluminada:.5}],
    ['oscura','Sin luna',{sol_altura:-30,luna_altura:-15}],
    ['lluvia','Aguacero',{lluvia:32,nubes:.98,viento_fuerza:17},[.67,.14,1]],
    ['escampa','Después de llover',{},[.67,.14,1]],
    ['verde','Pasto verde',{},[.92,.08,.85]],
    ['seca','Caña seca',{},[.05,.85,.07]],
    ['pelada','Tierra descubierta',{},[0,0,.07]],
    ['brote','Rebrote',{},[.30,.04,.52]],
    ['inundado','Barro inundado · pasto',{},undefined,[.867,.8]],
    ['bulbos','Baja el agua · bulbos',{},undefined,[.867,.18]],
    ['pocos','Barro · últimos bulbos',{},undefined,[.067,.08]],
    ['vacio','Barro · sin bulbos',{},undefined,[0,.08]],
    ['descanso','Descanso',{}],
    ['paso','Paso corto',{}],
    ['agotado','Agotamiento',{}],
    ['fuera','Salida de los gansos',{}],
    ['visita','Regreso de los gansos',{}]
  ];
  const menu=document.getElementById('ensayo');
  for(const [id,nombre] of lista)menu.add(new Option(nombre,id));
  menu.value=lista.some(([id])=>id===seleccion)?seleccion:'alba';
  menu.parentElement.hidden=false;
  function cambiar(){
    const [id,,cielo,pasto=[.55,.2,.4],[bulbos,humedad]=[.5,pasto[2]]]=lista[menu.selectedIndex];
    const barro=lugar.cosas.find(c=>c.clase==='barro');
    const comida=humedad>=barro.se_come_con_mojado_bajo_de?'mata-04':barro.nombre;
    const cosas=lugar.cosas.map(c=>{
      if(c.clase==='barro')return {nombre:c.nombre,verde:bulbos,seco:0,mojado:humedad};
      if(c.clase!=='mata')return {nombre:c.nombre};
      const [verde,seco,mojado]=c.junto_al_agua?[.75,.06,1]:pasto;
      return {nombre:c.nombre,verde,seco,mojado};
    });
    const entes=[20,12,10,2.5,2].map((tamano,i)=>{
      const ave=i>2,clase=ave?'ganso':'ualabi',nombre=clase+'-'+(ave?i-2:i+1);
      const agotado=id==='agotado'&&i===0;
      const descanso=id==='descanso'||i===4&&!['inundado','bulbos','pocos'].includes(id);
      const donde=ave?(id==='fuera'||id==='vacio'?'fuera':descanso||id==='visita'?'orilla':comida):
        descanso?'resguardo':'mata-0'+(i+1);
      const hace=donde==='fuera'?'fuera':ave&&id==='visita'?'visita':descanso?'descansa':'come';
      return {nombre,clase,tamano,donde,hace,energia:agotado?0:.74,agotado};
    });
    const datos={cosas,entes,sol_altura:37,sol_rumbo:112,
      luna_altura:38,luna_rumbo:126,luna_iluminada:0,nubes:.12,lluvia:0,
      viento_fuerza:8,viento_rumbo:250,...cielo};
    // Reiniciar cada encuadre sin esperar un cruce del paisaje. En el
    // ensayo de paso, el segundo ualabí ocupa el primer puesto de la mata.
    if(id!=='fuera'&&id!=='visita')mostrar({reloj:{pausado:true},datos});
    if(id==='paso'||id==='agotado'){
      entes[1].donde='mata-01';
      entes.unshift(...entes.splice(1,1));
    }
    mostrar({reloj:{ritmo:1},datos});
    const url=new URL(location.href);
    url.searchParams.set('estudio',id);
    history.replaceState(null,'',url);
  }
  menu.onchange=cambiar;
  cambiar();
}
