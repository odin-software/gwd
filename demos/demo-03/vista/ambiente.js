// Dos texturas originales. El viento filtra ruido grave y el aguacero
// suma impactos breves de distintas alturas. No se descargan grabaciones.
function crearAmbiente(ctx){
  const salida=ctx.createGain();
  salida.gain.value=0;
  salida.connect(ctx.destination);
  function capa(gotas){
    const f=ctx.sampleRate;
    const buffer=ctx.createBuffer(2,f*11,f);
    for(let canal=0;canal<2;canal++){
      const a=buffer.getChannelData(canal);
      for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*(gotas ? .13 : 1);
      if(gotas){
        for(let j=0;j<3900;j++){
          const inicio=Math.floor(Math.random()*a.length);
          const duracion=Math.floor(f*(.009+.038*Math.random()));
          const tono=520+Math.random()*2650,volumen=.023+.22*Math.random()**4;
          for(let k=0;k<duracion;k++){
            const t=k/duracion;
            a[(inicio+k)%a.length]+=volumen*Math.sin(k*6.283*tono*(1+.12*t)/f)*Math.exp(-7*t);
          }
        }
      }
    }
    const fuente=ctx.createBufferSource();
    fuente.buffer=buffer;
    fuente.loop=true;
    const filtro=ctx.createBiquadFilter();
    filtro.type=gotas?'highpass':'lowpass';
    filtro.frequency.value=gotas?680:420;
    filtro.Q.value=-3;
    const nivel=ctx.createGain();
    nivel.gain.value=0;
    fuente.connect(filtro).connect(nivel).connect(salida);
    fuente.start();
    return {filtro,nivel};
  }
  const viento=capa(false), lluvia=capa(true);
  const rafaga=ctx.createOscillator(), amplitud=ctx.createGain();
  rafaga.frequency.value=.16;
  amplitud.gain.value=100;
  rafaga.connect(amplitud).connect(viento.filtro.frequency);
  rafaga.start();
  return (d,activo)=>{
    const ahora=ctx.currentTime;
    const aire=Math.min(1,d.viento_fuerza/26);
    const agua=Math.min(1,Math.sqrt(d.lluvia/32));
    salida.gain.setTargetAtTime(activo ? .55 : 0,ahora,.06);
    viento.nivel.gain.setTargetAtTime(aire*.72,ahora,.65);
    viento.filtro.frequency.setTargetAtTime(280+aire*490,ahora,.85);
    lluvia.nivel.gain.setTargetAtTime(agua*.87,ahora,.36);
  };
}

export function ambiente(boton){
  let ctx,mezclar,datos,pausa,activo=false;
  if(!window.AudioContext)return ()=>{};
  boton.hidden=false;
  function actualizar(){
    if(mezclar&&datos)mezclar(datos,activo&&!document.hidden);
  }
  boton.onclick=async()=>{
    if(!ctx){
      ctx=new AudioContext();
      mezclar=crearAmbiente(ctx);
    }
    clearTimeout(pausa);
    if(!activo)await ctx.resume();
    activo=!activo;
    boton.setAttribute('aria-pressed',String(activo));
    boton.title=activo?'Silenciar ambiente':'Escuchar viento y lluvia';
    actualizar();
    if(!activo)pausa=setTimeout(()=>ctx.suspend(),500);
  };
  document.addEventListener('visibilitychange',actualizar);
  return d=>{datos=d;actualizar()};
}
