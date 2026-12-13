import * as T from 'three';

const suave=T.MathUtils.smoothstep, rad=T.MathUtils.degToRad;
const color=hex=>new T.Color(hex);
const noche=color('#7282f4'), dia=color('#d3e3ff'), horizonte=color('#ecac82');
const tierra=color('#bb8c6e'), sombra=color('#414963');

// El sol y la luna comparten el mapa de sombras. El cambio de dirección
// ocurre al apagarse la luz directa, dentro del crepúsculo.
export function iluminar(hemi,sol,escena,d) {
  const h=d.sol_altura, nube=d.nubes??0;
  const claro=suave(h,-8,11), cenit=suave(h,2,29);
  const luna=suave(d.luna_altura??-1,0,42)*Math.pow(d.luna_iluminada??0,1.5)*(1-.83*nube);
  const lunar=h< -1;
  const az=rad(lunar?d.luna_rumbo??0:d.sol_rumbo);
  const el=rad(Math.max(1,lunar?d.luna_altura??0:h));
  sol.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
    .multiplyScalar(150).add(sol.target.position);
  sol.color.copy(color('#ff9853')).lerp(color('#fff4df'),cenit);
  sol.intensity=2.92*suave(h,-1,12)*(1-.84*nube);
  if(lunar){
    sol.color.set('#aec1ff');
    sol.intensity=.235*luna*suave(-h,1,8);
  }
  hemi.color.copy(noche).lerp(dia,claro);
  hemi.groundColor.copy(sombra).lerp(tierra,claro);
  hemi.intensity=(.074+.034*luna)*(1-claro)+claro*(.89+.45*cenit)*(1-.17*nube);
  const oro=claro*(1-cenit)*(1-nube*.8);
  escena.background.set('#0b1428').lerp(color('#bbd1e2'),claro).lerp(horizonte,oro);
  escena.fog.color.copy(escena.background);
  escena.fog.color.lerp(color('#385484'),(1-claro)*.81);
  escena.fog.near=56-84*(1-claro);
  escena.fog.far=220+59*(1-claro)-69*oro-47*nube;
  // Exposición artística. La adaptación de cerca mantiene el pelaje legible.
  const exposicion=1.15+.69*oro+(19/(1+1.55*luna)-1.15)*(1-claro)**5;
  return {exposicion, cerca:1.24+.35*(1-claro),
    agua:.024+.064*luna*(1-claro)+claro*(1.36-.44*cenit)*(1-.54*nube),
    tinte:color('#7599ff').lerp(color('#effaff'),claro).lerp(color('#ff952f'),oro),
    reflejo:-Math.sin(az)*2.5*(lunar?luna*suave(-h,1,8):suave(h,-1,5))};
}
