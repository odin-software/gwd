// El muro mojado: el dato `mojado` del contrato (versión 2, D-0019), de 0 (seco) a 1 (empapado),
// pintado en el muro de la azotea.
//
// Kendry escogió las referencias el 2026-12-08 ([[referencias-mojado]]): el muro empapado con
// franjas que entran desde arriba, las primeras gotas que se van uniendo, los parches que se
// secan y la terraza de Hasui (el mismo tono, más oscuro, con un brillo simple del cielo).
//
// El contrato da un solo número para todo el lugar. Cómo se reparte en el muro lo pone la
// vista: cada punto tiene su umbral, y está mojado cuando `mojado` lo pasa. Al mojarse, el
// umbral es bajo en las gotas y en las franjas de arriba; al secarse, en parches, y arriba
// se seca primero.

import * as THREE from 'three';

const glslMojado = /* glsl */`
  uniform float mojado;        // del contrato
  uniform float secando;       // 0 mojándose, 1 secándose (lo decide la vista mirando atrás)
  uniform vec3 derechaMuro;    // a lo largo del muro
  uniform float altoMuro;
  uniform vec3 cieloMojado;    // lo que refleja el agua
`;

export function mojarMuro(muro, derecha) {
  const uniforms = {
    mojado: { value: 0 },
    secando: { value: 0 },
    derechaMuro: { value: derecha.clone() },
    altoMuro: { value: muro.geometry.parameters.height },
    cieloMojado: { value: new THREE.Color() },
  };
  const material = muro.material;
  const antes = material.onBeforeCompile; // las sombras de las nubes, si ya las tiene
  material.onBeforeCompile = (shader, render) => {
    if (antes) antes(shader, render);
    Object.assign(shader.uniforms, uniforms);
    if (!shader.vertexShader.includes('vMundoNube')) {
      throw new Error('El muro mojado necesita las sombras de las nubes (vMundoNube y ruidoNubes)');
    }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + glslMojado)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // Dónde en el muro: u, metros a lo largo; v, de 0 abajo a 1 arriba.
        float u = dot(vMundoNube, derechaMuro);
        float v = clamp(vMundoNube.y / altoMuro, 0.0, 1.0);
        float y = vMundoNube.y;
        // El ruido no se reparte parejo (medido: el canal r va casi todo de 0.2 a 0.55, el g de
        // 0.3 a 0.67). Se estira a 0..1 para que los umbrales cubran todo el rango de mojado.
        // Dos muestras a escalas que no se dividen entre sí, para que no se note que el ruido se repite.
        #define R(p) smoothstep(0.2, 0.56, texture(ruidoNubes, p).r)
        #define G(p) smoothstep(0.3, 0.67, texture(ruidoNubes, p).g)
        // Mojándose: primeras gotas sueltas que se van uniendo, y franjas que bajan desde arriba.
        float gotas = smoothstep(0.2, 0.8, G(vec3(u * 1.3, y * 1.3, 0.31)) * 0.6 + G(vec3(u * 0.47, y * 0.47, 0.77)) * 0.4); // el promedio vuelve a apretar el rango
        float franja = R(vec3(u / 3.1, y / 25.0, 0.73)) * 0.6 + R(vec3(u / 1.7, y / 18.0, 0.19)) * 0.4;
        float umbralMoja = min(0.1 + 0.85 * (1.0 - gotas), 1.1 - 0.55 * v - 0.7 * franja);
        // Secándose: parches de borde suave, y arriba primero.
        float parche = smoothstep(0.2, 0.8, R(vec3(u / 2.9, y / 2.9, 0.52)) * 0.7 + R(vec3(u / 1.3, y / 1.3, 0.11)) * 0.3);
        float umbralSeca = 0.05 + 0.65 * parche + 0.25 * v;
        float umbral = clamp(mix(umbralMoja, umbralSeca, secando), 0.02, 0.95);
        float mojadoAqui = mojado < 0.002 ? 0.0 : smoothstep(umbral - 0.05, umbral + 0.05, mojado);
        // Mojado: el mismo color, más oscuro y más intenso (el rojo se ahonda, no se agrisa).
        vec3 colorMojado = pow(diffuseColor.rgb, vec3(1.35)) * 0.8;
        diffuseColor.rgb = mix(diffuseColor.rgb, colorMojado, mojadoAqui);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // Un brillo simple del cielo, sobre todo en el borde de arriba, donde se junta el agua.
        vec3 normalMundo = normalize(transpose(mat3(viewMatrix)) * normal);
        float arriba = smoothstep(0.6, 0.9, normalMundo.y);
        // (En el material Lambert la luz especular no se pinta: el brillo va como luz que sale.)
        // En la cara del muro no: el azul del cielo sobre el rojo oscuro lo vuelve morado.
        reflectedLight.indirectDiffuse += cieloMojado * mojadoAqui * 0.22 * arriba;`);
  };
  material.customProgramCacheKey = () => 'muro-mojado';
  material.needsUpdate = true;

  // mojado: el de ahora. antes: el de hace un rato, para saber si se moja o se seca.
  function actualizar(mojadoAhora, mojadoAntes, colores, dt) {
    uniforms.mojado.value = mojadoAhora;
    let meta = uniforms.secando.value;
    if (mojadoAhora < mojadoAntes - 0.002) meta = 1;
    else if (mojadoAhora > mojadoAntes + 0.002) meta = 0;
    if (mojadoAhora < 0.002) meta = 0;
    uniforms.secando.value += (meta - uniforms.secando.value) * Math.min(1, dt * 2);
    // Lo que refleja el agua: el cielo cerca del horizonte, algo agrisado.
    uniforms.cieloMojado.value.copy(colores.horizonte).lerp(new THREE.Color(0.5, 0.5, 0.5), 0.3);
  }

  return { actualizar };
}
