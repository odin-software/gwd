// La visión nocturna (idea de Laura; Kendry, 2026-12-11: "en vez de un foco, night vision sería
// lo ideal"). Al oscurecer, la escena se pinta en una textura y una sola pasada la vuelve la
// imagen de un visor: la luz amplificada, en verde de fósforo, con grano que cambia cada cuadro
// y los bordes oscuros. De día no corre: cuesta cero.
// Es del espectador, no del mundo: la simulación no sabe de ella.
// ?vision=no la apaga.

import * as THREE from 'three';

export function crearVisionNocturna(render, { apagada = false } = {}) {
  const destino = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const uniforms = {
    imagen: { value: destino.texture },
    fuerza: { value: 0 },
    ganancia: { value: 120 },
    tiempo: { value: 0 },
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
      uniform float fuerza, ganancia, tiempo;
      uniform vec2 tamano;
      varying vec2 vUv;
      float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 c = texture2D(imagen, vUv).rgb;   // lineal
        // El tubo amplifica la luz y se satura suave; la raíz levanta las sombras (las piedras
        // oscuras de noche quedan en gris, no en negro).
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float v = 1.0 - exp(-sqrt(l * ganancia));
        // Grano: más donde hay poca luz, como en los visores de verdad.
        vec2 px = floor(vUv * tamano / 1.5);
        float g = azar(px + fract(tiempo * 7.31) * 113.0) - 0.5;
        v = clamp(v + g * (0.22 - 0.1 * v), 0.0, 1.0);
        // Líneas finas y el borde oscuro del ocular.
        v *= 0.94 + 0.06 * sin(vUv.y * tamano.y * 1.7);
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

  let fuerza = 0;
  // dia01: la claridad del cielo (1 de día, 0 de noche). dt: segundos de verdad.
  function pintar(escena, camara, dia01, dt) {
    const quiere = apagada ? 0 : 1 - THREE.MathUtils.smoothstep(dia01, 0.04, 0.22);
    fuerza += (quiere - fuerza) * Math.min(1, dt * 1.2);
    if (fuerza < 0.01) { render.render(escena, camara); return; }
    render.getDrawingBufferSize(medida);
    if (destino.width !== medida.x || destino.height !== medida.y) destino.setSize(medida.x, medida.y);
    render.setRenderTarget(destino);
    render.render(escena, camara);
    render.setRenderTarget(null);
    uniforms.fuerza.value = fuerza;
    uniforms.tiempo.value += dt;
    uniforms.tamano.value.copy(medida);
    render.render(escenaCuadro, camaraCuadro);
  }
  return { pintar, get fuerza() { return fuerza; } };
}
