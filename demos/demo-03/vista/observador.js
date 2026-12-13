import * as THREE from 'three';

// El seguimiento pertenece al navegador. No envía órdenes al reloj.
export function observador(camara, controles, entes, pasto) {
  const $ = id => document.getElementById(id);
  const selector = $('animal'), volver = $('volver'), despejar = $('despejar');
  const botonDatos = $('datos');
  const reserva=$('reserva');
  function indicar(){
    reserva.hidden=!elegido||!$('caja').hidden;
    if(reserva.hidden)return;
    const e=elegido.estado;
    const porcentaje=Math.round(100*e.energia);
    const valor=e.energia>0&&porcentaje===0?'<1':porcentaje;
    reserva.textContent=(e.agotado?'Agotado · ':'')+'Energía '+valor+' %';
    reserva.classList.toggle('agotado',e.agotado);
  }
  const canvas = controles.domElement;
  const foco = new THREE.Vector3(), anterior = new THREE.Vector3();
  const opciones = new Map();
  let desdeGrupo=false;
  let elegido = null, origen = null, inicio = null;
  $('observador').hidden = false;
  const solicitado = new URLSearchParams(location.search).get('seguir');
  let pendiente = solicitado;
  function datos(mostrar) {
    $('caja').hidden = !mostrar;
    botonDatos.setAttribute('aria-pressed', mostrar);
    indicar();
  }
  datos(!$('caja').hidden);
  botonDatos.onclick = () => datos($('caja').hidden);

  // Encuadrar juntos los puestos visibles una vez. No arrastrar la cámara
  // cada vez que un animal se mueve, ni cambiar la escala de los modelos.
  function encuadrar(){
    const limites=new THREE.Box3();
    for(const v of entes.values()){
      if(v.meta&&v.malla.visible)limites.expandByPoint(v.malla.position);
    }
    if(limites.isEmpty())return cambiar('');
    const tam=limites.getSize(new THREE.Vector3());
    const aspecto=camara.right/camara.top;
    const lateral=aspecto<.85&&tam.x>tam.z;
    const ancho=lateral?tam.z:tam.x;
    const fondo=lateral?tam.x:tam.z;
    const vertical=aspecto<.85;
    const seno=vertical ? .81 : .52;
    const arriba=Math.min(.39,($('prueba').hidden?72:122)/innerHeight);
    const alto=Math.max(7,(ancho+3.5)/aspecto,(fondo*seno+tam.y+3)/(1-arriba));
    const margen=alto*arriba/(2*seno);
    limites.getCenter(controles.target);
    // Reservar aire para los controles en el borde superior.
    if(lateral)controles.target.x+=margen;
    else controles.target.z-=margen;
    controles.minZoom=.25;
    camara.position.set(lateral?-1:0,0,lateral?0:1).multiplyScalar(Math.sqrt(1-seno*seno));
    camara.position.y=seno;
    camara.position.multiplyScalar(Math.max(75,alto)).add(controles.target);
    camara.zoom=2*camara.top/(alto*1.09);
    camara.updateProjectionMatrix();
    controles.update();
  }
  function cambiar(nombre) {
    const v = entes.get(nombre);
    pendiente = null;
    const grupo=nombre==='grupo';
    if (!grupo&&(!v?.malla.visible || !v.meta)) {
      if (origen) {
        camara.position.copy(origen.ojo);
        camara.zoom=origen.zoom;
        controles.target.copy(origen.centro);
        controles.enablePan = origen.pan;
        controles.minZoom=origen.minZoom;
        controles.minDistance = origen.min;
        controles.maxDistance = origen.max;
        controles.maxPolarAngle = origen.polar;
        datos(origen.datos);
      }
      origen = elegido = null;
      desdeGrupo=false;
      selector.value = '';
      pasto.despejar(null);
    } else {
      if (!origen) {
        origen = {minZoom:controles.minZoom,zoom:camara.zoom, ojo: camara.position.clone(), centro: controles.target.clone(), datos: !$('caja').hidden,
          pan: controles.enablePan, min: controles.minDistance, max: controles.maxDistance, polar: controles.maxPolarAngle};
        datos(false);
      }
      if(grupo){
        elegido=null;
        desdeGrupo=true;
        pasto.despejar(null);
        selector.value=nombre;
        controles.enablePan=true;
        controles.maxDistance=origen.max;
        controles.minDistance=origen.min;
        controles.maxPolarAngle=origen.polar;
        despejar.hidden=true;
        volver.hidden=false;
        indicar();
        return encuadrar();
      }
      elegido = v;
      selector.value = nombre;
      controles.enablePan = false;
      controles.minZoom=origen.minZoom;
      controles.minDistance = 1.25;
      controles.maxDistance = 18;
      controles.maxPolarAngle = Math.PI * .48;
      anterior.copy(v.malla.position);
      controles.target.copy(anterior);
      controles.target.y += v.altura;
      const aspecto=camara.right/camara.top;
      camara.zoom = 2*camara.top/(Math.max(2.25,2.85/aspecto)*Math.max(.86,v.malla.scale.x));
      const distancia = Math.max(3.2,2*camara.top/camara.zoom);
      camara.position.set(.19, .52, .83);
      if (v.ave) camara.position.set(-.32, .46, .83);
      camara.position.applyQuaternion(v.malla.quaternion).multiplyScalar(distancia).add(controles.target);
    }
    indicar();
    volver.hidden = despejar.hidden = !elegido;
    camara.updateProjectionMatrix();
    controles.update();
    actualizar();
  }
  function actualizar() {
    if (!elegido) return;
    if (!elegido.malla.visible||!elegido.meta) return cambiar('');
    foco.subVectors(elegido.malla.position, anterior);
    if (elegido.ave) {
      // Seguir el ascenso sin transmitir la oscilación de cada aletazo.
      const alza=.62*elegido.malla.scale.x*THREE.MathUtils.smoothstep(elegido.pesos.volar,.22,.91);
      foco.y+=alza+elegido.altura+anterior.y-controles.target.y;
    }
    camara.position.add(foco);
    controles.target.add(foco);
    anterior.copy(elegido.malla.position);
    // Con proyección ortográfica, alejar el ojo mantiene el tamaño y evita
    // que el plano cercano corte el suelo en las pantallas verticales.
    const eje=foco.subVectors(camara.position,controles.target);
    const margen=camara.top/camara.zoom;
    const minimo=Math.min(18,Math.max(3.2,margen/Math.max(.12,eje.y/eje.length())));
    camara.position.copy(controles.target).add(eje.setLength(minimo));
    pasto.despejar(despejar.getAttribute('aria-pressed') === 'true' ? controles.target : null);
  }
  function listar() {
    for (const [nombre, v] of entes) {
      if (!opciones.has(nombre)) {
        const op = new Option(nombre.replace('ualabi-', 'Ualabí ').replace('ganso-', 'Ganso '), nombre);
        selector.add(op);
        opciones.set(nombre, op);
      }
      const op=opciones.get(nombre);
      op.disabled=!v.meta||!v.malla.visible;
      const titulo=nombre.replace('ualabi-', 'Ualabí ').replace('ganso-', 'Ganso ')+(op.disabled?' · fuera':'');
      if(op.text!==titulo)op.text=titulo;
    }
    indicar();
    if (pendiente==='grupo')cambiar('grupo');
    if (pendiente && entes.get(pendiente)?.meta && entes.get(pendiente)?.malla.visible) cambiar(pendiente);
    actualizar();
  }
  function reajustar(){
    if(selector.value==='grupo')encuadrar();
  }
  $('ensayo').addEventListener('change',()=>requestAnimationFrame(reajustar));
  window.addEventListener('resize',()=>requestAnimationFrame(()=>{
    if(elegido)cambiar(selector.value);
    else reajustar();
  }));
  selector.onchange = () => cambiar(selector.value);
  volver.onclick = () => cambiar(desdeGrupo&&elegido?'grupo':'');
  despejar.onclick = () => {
    despejar.setAttribute('aria-pressed', despejar.getAttribute('aria-pressed') !== 'true');
    actualizar();
  };
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && origen) volver.click(); });
  // Dar un margen de toque a las siluetas pequeñas sin confundir el giro con un clic.
  canvas.addEventListener('pointerdown', e => {
    inicio = e.isPrimary && e.button === 0 ? {x:e.clientX, y:e.clientY} : null;
  });
  canvas.addEventListener('pointercancel', () => { inicio = null; });
  canvas.addEventListener('pointerup', e => {
    if (!inicio || Math.hypot(e.clientX-inicio.x, e.clientY-inicio.y)>5) return;
    inicio = null;
    let cerca = 24, nombre;
    for (const [id, v] of entes) {
      if (!v.malla.visible||!v.meta) continue;
      foco.copy(v.malla.position);
      foco.y += v.altura;
      foco.project(camara);
      if (Math.abs(foco.z)>1) continue;
      const d = Math.hypot((foco.x+1)*innerWidth/2-e.clientX,(1-foco.y)*innerHeight/2-e.clientY);
      if (d<cerca) { cerca=d; nombre=id; }
    }
    if (nombre && entes.get(nombre)!==elegido) cambiar(nombre);
  });
  return { listar, actualizar, activo: () => !!elegido };
}
