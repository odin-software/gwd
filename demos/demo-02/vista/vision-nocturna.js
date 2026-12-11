// La visión nocturna (idea de Laura; Kendry, 2026-12-11: "en vez de un foco, night vision sería
// lo ideal"). Al oscurecer, la escena se pinta en una textura y una sola pasada la vuelve la
// imagen de un visor: la luz amplificada, en verde de fósforo, con grano que cambia cada cuadro
// y los bordes oscuros. De día no corre: cuesta cero.
// Es del espectador, no del mundo: la simulación no sabe de ella.
// ?vision=no la apaga; en la vista, el aviso de arriba o la tecla N la prenden y la apagan.

import * as THREE from 'three';

export function crearVisionNocturna(render, { apagada = false } = {}) {
  let quiereApagada = apagada;
  const destino = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const uniforms = {
    imagen: { value: destino.texture },
    fuerza: { value: 0 },
    ganancia: { value: 120 },
    cuadro: { value: 0 },
    tamano: { value: new THREE.Vector2(1, 1) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D imagen;
      uniform float fuerza, ganancia, cuadro;
      uniform vec2 tamano;
      varying vec2 vUv;
      float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 c = texture2D(imagen, vUv).rgb;   // lineal
        // El tubo amplifica la luz y se satura suave; la raíz levanta las sombras (las piedras
        // oscuras de noche quedan en gris, no en negro).
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float v = 1.0 - exp(-sqrt(l * ganancia));
        // Grano: más donde hay poca luz, como en los visores de verdad. En celdas de 2 píxeles
        // enteros (con 1.5 las celdas alternaban 1 y 2 filas y salían rayas), y cambia a 24 por
        // segundo, no en cada cuadro: a 60 parpadeaba.
        vec2 px = floor(gl_FragCoord.xy / 2.0);
        float g = azar(px + vec2(mod(cuadro * 17.0, 251.0), mod(cuadro * 31.0, 239.0))) - 0.5;
        v = clamp(v + g * (0.18 - 0.08 * v), 0.0, 1.0);
        // Sin líneas de barrido: un seno cada 3.7 píxeles hacía moiré con la pantalla (rayas en
        // el cielo, Kendry 2026-12-11). Queda el borde oscuro del ocular.
        vec2 d = (vUv - 0.5) * vec2(tamano.x / tamano.y, 1.0);
        v *= 1.0 - 0.85 * smoothstep(0.55, 1.05, length(d));
        // Contraste de fósforo: negro abajo, brillo arriba.
        float f = smoothstep(0.08, 0.95, v);
        vec3 verde = vec3(0.30, 1.0, 0.40) * f * f * 1.25 + vec3(0.004, 0.015, 0.006);
        gl_FragColor = vec4(mix(c, verde, fuerza), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  cuadro.frustumCulled = false;
  const escenaCuadro = new THREE.Scene();
  escenaCuadro.add(cuadro);
  const camaraCuadro = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const medida = new THREE.Vector2();

  let fuerza = 0, tiempo = 0;
  // dia01: la claridad del cielo (1 de día, 0 de noche). dt: segundos de verdad.
  function pintar(escena, camara, dia01, dt) {
    const quiere = quiereApagada ? 0 : 1 - THREE.MathUtils.smoothstep(dia01, 0.04, 0.22);
    fuerza += (quiere - fuerza) * Math.min(1, dt * 1.2);
    if (fuerza < 0.01) { render.render(escena, camara); return; }
    render.getDrawingBufferSize(medida);
    if (destino.width !== medida.x || destino.height !== medida.y) destino.setSize(medida.x, medida.y);
    render.setRenderTarget(destino);
    render.render(escena, camara);
    render.setRenderTarget(null);
    uniforms.fuerza.value = fuerza;
    tiempo += dt;
    uniforms.cuadro.value = Math.floor(tiempo * 24);
    uniforms.tamano.value.copy(medida);
    render.render(escenaCuadro, camaraCuadro);
  }
  return {
    pintar,
    get fuerza() { return fuerza; },
    get apagada() { return quiereApagada; },
    set apagada(v) { quiereApagada = v; },
  };
}
