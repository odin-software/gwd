// Las copas de los árboles pintadas como masas, a la manera de Gauguin (Kendry escogió su
// Martinica, [[referencias-viento]]): cada grupo de hojas es una mancha con su luz, la luz cae
// en dos o tres tonos y no en degradado, el borde se quiebra en grupos, y el verde varía dentro
// de la copa (más amarillo donde da el sol, más azul en la sombra).
//
// Va después de las sombras de las nubes: usa lo que ellas le ponen al shader (vMundoNube y
// ruidoNubes).

import * as THREE from 'three';
import { direccionDeRumbo } from './escena.js';

// Con viento, las ráfagas voltean las hojas y la copa se aclara del lado de donde sopla; las
// ráfagas corren por la ciudad como las bandas en el pasto (Kendry escogió c2).
export function pintarCopas(material) {
  const uniforms = {
    rafagaTiempo: { value: 0 },
    haciaDondeSopla: { value: new THREE.Vector2(1, 0) },
    fuerzaRafagas: { value: 0 },
    velocidadRafagas: { value: 0 },
  };
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (shader, render) => {
    if (antes) antes(shader, render);
    Object.assign(shader.uniforms, uniforms);
    if (!shader.vertexShader.includes('vMundoNube')) {
      throw new Error('Las copas necesitan las sombras de las nubes (vMundoNube y ruidoNubes)');
    }
    // El patrón de la copa va pegado al árbol, no al mundo: si no, cuando el árbol se mece, la
    // copa corre por debajo del patrón y parece que cambia de color (Kendry, 2026-12-08).
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCopa;
        varying float vRafaga;
        uniform float rafagaTiempo;
        uniform vec2 haciaDondeSopla;
        uniform float fuerzaRafagas;
        uniform float velocidadRafagas;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRafaga = 0.0;
        #ifdef USE_INSTANCING
          mat3 formaCopa = mat3(instanceMatrix);
          vCopa = formaCopa * transformed + float(gl_InstanceID) * vec3(17.3, 5.1, 11.7);
          // El árbol se dobla con el viento: la copa se inclina más arriba que abajo, y cada
          // grupo de hojas se mueve a su ritmo. Mover la copa entera de lado no se lee como
          // viento (Kendry, 2026-12-08).
          vec3 dondeArbol = instanceMatrix[3].xyz;
          vec2 lado = vec2(-haciaDondeSopla.y, haciaDondeSopla.x);
          // Las ráfagas: bandas anchas que corren con el viento por la ciudad (c2), y doblan
          // más los árboles por donde pasan.
          float avance = dot(dondeArbol.xz, haciaDondeSopla) - velocidadRafagas * rafagaTiempo;
          float rafaga = 0.5 + 0.35 * sin(avance / 7.0) + 0.25 * sin(dot(dondeArbol.xz, lado) / 11.0 + rafagaTiempo * 0.23);
          rafaga = smoothstep(0.35, 0.95, rafaga);
          vRafaga = rafaga;
          float alto = clamp((transformed.y + 1.0) * 0.5, 0.0, 1.0);
          float radio = length(formaCopa[0]);
          float semilla = float(gl_InstanceID) * 1.37;
          float vaiven = sin(rafagaTiempo * 1.1 + semilla) * 0.5 + 0.5;
          float inclina = fuerzaRafagas * radio * alto * alto * (0.06 + 0.1 * vaiven + 0.16 * rafaga);
          // Los grupos de hojas: una onda que recorre la copa, más rápida y chica.
          float hojas = sin(rafagaTiempo * (2.2 + 1.5 * fuerzaRafagas) + dot(vCopa, vec3(1.3, 0.8, 1.1)));
          float tiembla = (0.03 + 0.07 * fuerzaRafagas * (0.5 + rafaga)) * radio * (0.3 + 0.7 * alto) * hojas;
          vec3 mundo = vec3(haciaDondeSopla.x, 0.0, haciaDondeSopla.y) * (inclina + tiembla)
                     + vec3(lado.x, 0.0, lado.y) * tiembla * 0.5
                     + vec3(0.0, -0.3, 0.0) * inclina;
          transformed += inverse(formaCopa) * mundo;
        #else
          vCopa = transformed;
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCopa;
        varying float vRafaga;
        uniform vec2 haciaDondeSopla;
        uniform float fuerzaRafagas;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // El ruido medido va casi todo de 0.2 a 0.56 (r): se estira a 0..1.
        #define RC(p) smoothstep(0.2, 0.56, texture(ruidoNubes, p).r)
        // Grupos de hojas de un metro, más o menos.
        float grupo = RC(vCopa / 2.3);
        float grupoFino = RC(vCopa / 0.9 + 0.37);
        // Dentro de la copa el verde cambia: unas manchas más amarillas, otras más azules.
        diffuseColor.rgb *= mix(vec3(0.9, 0.97, 1.08), vec3(1.1, 1.07, 0.82), grupo);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // Cada grupo de hojas mira hacia su lado: así la luz cae a manchas y no en degradado.
        vec3 torcer = vec3(
          RC(vCopa / 2.4 + vec3(0.1, 0.0, 0.0)),
          RC(vCopa / 2.4 + vec3(0.0, 0.43, 0.0)),
          RC(vCopa / 2.4 + vec3(0.0, 0.0, 0.71))) - 0.5;
        vec3 normalLisa = normal;
        normal = normalize(normal + 0.75 * torcer);
        // El borde de la copa se quiebra en grupos: donde la copa se ve de canto, se recorta.
        float deCanto = 1.0 - abs(dot(normalLisa, normalize(vViewPosition)));
        if (deCanto > 0.8 + 0.25 * (grupoFino - 0.5) * 2.0) discard;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // La luz del sol en dos o tres tonos, no en degradado.
        #if NUM_DIR_LIGHTS > 0
          float ndl = dot(normal, directionalLights[0].direction);
          float tono = 0.18 + 0.82 * smoothstep(0.0, 0.22, ndl);
          tono = mix(tono, 1.15, smoothstep(0.55, 0.7, ndl) * 0.5);
          reflectedLight.directDiffuse *= ndl > 0.0 ? clamp(tono / max(ndl, 0.12), 0.0, 4.0) : 0.0;
        #endif
        // Donde pasa una ráfaga, las hojas del borde de donde sopla se voltean y muestran el envés,
        // un poco más claro. Poco y solo ahí: si el color cambia solo, se lee como parpadeo.
        float rafaga = vRafaga;
        vec3 normalMundo = (vec4(normalLisa, 0.0) * viewMatrix).xyz;
        float barlovento = smoothstep(0.35, 0.85, dot(normalMundo.xz, -haciaDondeSopla));
        float enves = 0.3 * fuerzaRafagas * rafaga * barlovento * grupoFino;
        vec3 luzHoja = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        float brillo = dot(luzHoja, vec3(0.3, 0.55, 0.15));
        reflectedLight.indirectDiffuse += enves * (vec3(brillo) * vec3(0.95, 1.0, 0.85) * 0.55 + 0.02);`);
  };
  material.customProgramCacheKey = () => 'copas-pintadas';
  material.needsUpdate = true;

  // dt: segundos de verdad, como el vaivén de las ramas: el taller adelantado no acelera las hojas.
  let fuerzaSuave = null;
  function actualizar(d, dt) {
    const kmh = d.viento_fuerza ?? 0;
    const fuerza = THREE.MathUtils.smoothstep(kmh, 4, 28);
    fuerzaSuave = fuerzaSuave === null ? fuerza : fuerzaSuave + (fuerza - fuerzaSuave) * Math.min(1, dt * 0.8);
    const sopla = direccionDeRumbo(((d.viento_rumbo ?? 0) + 180) % 360);
    uniforms.haciaDondeSopla.value.set(sopla.x, sopla.z).normalize();
    uniforms.fuerzaRafagas.value = fuerzaSuave;
    // Las ráfagas corren más despacio que el viento: con su velocidad de verdad, sobre bandas
    // de esta escala, la copa titila.
    uniforms.velocidadRafagas.value = 0.8 + kmh / 12;
    uniforms.rafagaTiempo.value += dt;
  }
  return { actualizar };
}

// Las palmas peinadas: con viento, todas las pencas se van hacia donde sopla, más en la punta,
// y las del lado de donde viene pasan por encima del cogollo (Homer, d4). Se hace en el vértice,
// en el espacio del mundo, y se pasa al de cada palma.
export function peinarPalmas(material) {
  const uniforms = {
    peinado: { value: 0 },
    haciaDondePeina: { value: new THREE.Vector2(1, 0) },
    tiempoPencas: { value: 0 },
  };
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (shader, render) => {
    if (antes) antes(shader, render);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float peinado;
        uniform vec2 haciaDondePeina;
        uniform float tiempoPencas;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float largo = length(transformed.xz);  // 0 en el cogollo, 1 en la punta
          mat3 giroPalma = mat3(instanceMatrix);
          float escala = length(giroPalma[0]);
          float tiembla = 0.12 * sin(tiempoPencas * 3.1 + largo * 4.0 + instanceMatrix[3].x);
          vec3 mundo = vec3(haciaDondePeina.x, 0.0, haciaDondePeina.y) * peinado * (1.0 + tiembla) * largo * largo * escala * 0.9;
          mundo.y -= 0.25 * peinado * largo * escala;
          transformed += transpose(giroPalma) * mundo / (escala * escala);
        #endif`);
  };
  material.customProgramCacheKey = () => 'palmas-peinadas';
  material.needsUpdate = true;

  let suave = null;
  function actualizar(d, dt) {
    const p = THREE.MathUtils.smoothstep(d.viento_fuerza ?? 0, 2, 30) * 0.9;
    suave = suave === null ? p : suave + (p - suave) * Math.min(1, dt * 0.8);
    const sopla = direccionDeRumbo(((d.viento_rumbo ?? 0) + 180) % 360);
    uniforms.haciaDondePeina.value.set(sopla.x, sopla.z).normalize();
    uniforms.peinado.value = suave;
    uniforms.tiempoPencas.value += dt * (0.6 + suave);
  }
  return { actualizar };
}
