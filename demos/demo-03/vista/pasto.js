// El pasto del Demo 3: cada mata del contrato es una mancha de pasto hecha de miles de matitas.
//
// Lo que se ve sale de dos números por mata, los del contrato: `verde` y `seco`, fracciones de su tope.
//   - Cuánto pasto queda (verde + seco) decide la altura y cuántas matitas siguen en pie: una mancha
//     comida se ve baja y rala, con tierra entre las matitas (referencia p7).
//   - Qué parte es verde decide el color: verde grisáceo con cresta rojiza de espigas en las lluvias
//     (p1), paja canela en la seca (p3). Pasar de verde a seco cambia el color, no la forma.
//   - La mata del agua es hymenachne: más baja y siempre verde (p8).
//   - De lejos el pastizal es manchas suaves (p11): las matitas lejanas se ensanchan para no titilar.
//
// Colores medidos en las fotos (promedio de una zona, sRGB), ver vault/visual/demo-03/elementos/pasto.md.
// Ejes como en la vista del Demo 2: este +X, norte -Z, arriba +Y. Medidas en metros.

import * as THREE from 'three';

export const TIPO = { sorgo: 0, hymenachne: 1, fondo: 2 };

function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ruido de valores 2D suave (fbm de 4 octavas), entre -1 y 1 más o menos.
function ruido2(semilla) {
  const h = (i, j) => {
    let t = (i * 374761393 + j * 668265263 + semilla * 1274126177) | 0;
    t = Math.imul(t ^ (t >>> 13), 1274126177);
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296 * 2 - 1;
  };
  const suave = (t) => t * t * (3 - 2 * t);
  const v = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = suave(x - i), fy = suave(y - j);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  return (x, y) => v(x, y) * 0.53 + v(x * 2.03 + 17, y * 2.03) * 0.27 + v(x * 4.1, y * 4.1 + 31) * 0.13 + v(x * 8.3 + 5, y * 8.3) * 0.07;
}

// Una matita: varias hojas que salen de la base en abanico. La altura va normalizada (0 a 1): el
// shader la escala. Cada vértice trae `aCruz`, el medio ancho de la hoja hacia un lado, aparte de la
// línea del centro, para poder ensancharla de lejos.
function geometriaDeMatita(azar, hojas = 7, tramos = 4) {
  const pos = [], cruz = [], alto = [], idx = [], hoja = [];
  for (let b = 0; b < hojas; b++) {
    const ang = azar() * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang));
    const lado = new THREE.Vector3(-dir.z, 0, dir.x);
    const abre = 0.05 + azar() * 0.18;   // cuánto se abre la hoja hacia afuera
    const largo = 0.75 + azar() * 0.25;
    const ancho = 0.012 + azar() * 0.01;
    const h = azar();  // cada hoja trae su azar: unas son viejas y están secas aunque la mata esté verde
    const base = pos.length / 3;
    for (let s = 0; s <= tramos; s++) {
      const t = s / tramos;
      const y = t * largo;
      const fuera = abre * t * t;          // se curva hacia afuera arriba
      const w = ancho * (1 - 0.85 * t);
      for (const k of [-1, 1]) {
        pos.push(dir.x * fuera, y, dir.z * fuera);
        cruz.push(lado.x * w * k, 0, lado.z * w * k);
        alto.push(t);
        hoja.push(h);
      }
    }
    for (let s = 0; s < tramos; s++) {
      const a = base + s * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aCruz', new THREE.Float32BufferAttribute(cruz, 3));
  g.setAttribute('aAlto', new THREE.Float32BufferAttribute(alto, 1));
  g.setAttribute('aHoja', new THREE.Float32BufferAttribute(hoja, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx);
  return g;
}

const MAX_MATAS = 24;

const GLSL_COMUN = /* glsl */ `
  attribute vec3 aCruz;
  attribute float aAlto;
  attribute float aHoja;
  attribute vec2 aVar;            // x: tamaño de la matita (0 chica, 1 macollo grande); y: tono (azulado a amarillento)
  attribute vec4 aDatos;          // x: índice de la mata; y, z: azar; w: cerca del borde (0 a 1)
  attribute vec3 aMascara;        // x: orden en que se come; y: orden en que se seca (0 a 1 dentro de su mata); z: alto del lugar
  uniform float uVerde[${MAX_MATAS}];
  uniform float uSeco[${MAX_MATAS}];
  uniform float uTipo[${MAX_MATAS}];
  uniform float uTiempo;
  uniform vec3 uOjo;
  uniform float uAnchoLejos;
  varying float vAlto;
  varying float vFv;
  varying float vCant;
  varying float vTipo;
  varying float vAzar;
  varying float vSeca;
  varying float vTono;
  varying float vLugar;

  // Mueve la matita: altura según lo que queda, tumba lo seco, mece con el viento, ensancha lejos.
  vec3 matita(vec3 p, out float visible) {
    int i = int(aDatos.x + 0.5);
    float v = uVerde[i], s = uSeco[i], tipo = uTipo[i];
    float cant = clamp(v + s, 0.0, 1.0);
    float fv = v / max(v + s, 1e-3);
    float r1 = aDatos.y, r2 = aDatos.z;
    // Altura llena: sorgo ~1,8 m (de 1 a 3 m en Howard Springs), hymenachne ~0,7 m, fondo ~1,5 m.
    float lleno = tipo < 0.5 ? 1.8 : (tipo < 1.5 ? 0.7 : 1.5);
    // En el borde de la mancha, más bajo y más ralo: así se juntan sin raya.
    lleno *= 1.0 - 0.25 * aDatos.w;
    // Lo que falta de una mata (1 - cant) se reparte con una máscara, no parejo en toda la mancha.
    // En las lluvias, lo que falta es pasto que todavía no creció: toda la mancha más baja.
    // En la seca, lo que falta es lo comido: claros de rastrojo y tierra entre matas enteras (p7).
    // La máscara ordena las matitas de cada mata: las primeras en comerse son las de los claros.
    float crece = tipo > 0.5 && tipo < 1.5 ? 0.0 : fv;  // la hymenachne no se seca: lo que le falta es comido
    float altoParejo = mix(1.0, mix(0.25, 1.0, cant), crece);
    float comido = (1.0 - cant) * (1.0 - 0.6 * crece);
    float e = smoothstep(aMascara.x - 0.05, aMascara.x + 0.05, comido * 1.1 - 0.05);
    float tam = aVar.x;
    // Tres tamaños: pasto bajo entre las matas (un 20 %), matitas, y macollos grandes y altos.
    float porTam = tam < 0.2 ? 0.18 + tam : (0.65 + 0.6 * (tam - 0.2) / 0.8);
    float alto = lleno * porTam * (0.85 + 0.3 * r2) * (1.0 + 0.25 * aMascara.z) * altoParejo * mix(1.0, 0.05 + 0.1 * r2, e);
    visible = 1.0 - e * step(0.5, r1);  // en los claros, la mitad de las matitas ya no está: se ve la tierra
    // Lo verde también va por manchas: unas partes se secan antes que otras.
    fv = smoothstep(aMascara.y - 0.2, aMascara.y + 0.2, fv * 1.4 - 0.2);
    vec4 o = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float lejos = length(o.xyz - uOjo);
    float ensancha = max(1.0, lejos * uAnchoLejos);
    // La matita se abre más cuanto más alta, y un poco más cuando está seca.
    float abre = (0.4 + 0.6 * alto / lleno) * mix(1.0, 1.4, 1.0 - fv);
    vec3 q = vec3(p.x * abre, p.y * alto, p.z * abre) + aCruz * ensancha;
    // Lo seco se inclina y se cruza un poco (p3), sin caerse.
    float tumba = (1.0 - fv) * 0.25 * r2 * aAlto * aAlto * alto;
    q.x += tumba * cos(r1 * 40.0);
    q.z += tumba * sin(r1 * 40.0);
    // Viento suave.
    float m = sin(uTiempo * 1.3 + o.x * 0.35 + o.z * 0.2 + r1 * 6.0) * 0.5 + sin(uTiempo * 2.1 + o.x * 0.9) * 0.2;
    q.x += m * 0.06 * aAlto * aAlto * alto;
    // Hojas secas dentro de lo verde: un 12 % siempre (hojas viejas), más a medida que se seca.
    vSeca = step(aHoja, 0.12 + 0.88 * (1.0 - fv));
    vTono = aVar.y;
    vLugar = aMascara.z;
    vAlto = aAlto; vFv = fv; vCant = cant; vTipo = tipo; vAzar = r2;
    return q * visible;
  }
`;

export function crearPasto({ matas, ojo, semilla = 7, densidad = 9, region, aceptar = () => 1 }) {
  // aceptar(x, z): qué fracción de las matitas se pone ahí (lejos, menos y más anchas).
  // Cada mata puede traer `densidad`, un multiplicador (la hymenachne es un colchón).
  // matas: [{ nombre, tipo, centro: [x, z], forma: (x, z) => distancia normalizada (<1 adentro) }]
  // Cada punto del terreno es de la mata más cercana (en la medida de su forma).
  const azar = azarConSemilla(semilla);
  const geo = geometriaDeMatita(azar);
  const { x0, x1, z0, z1 } = region;
  const n = Math.round((x1 - x0) * (z1 - z0) * densidad);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let k = 0;
  const cap = Math.round(n * 1.6);
  const datos2 = new Float32Array(cap * 4), mats2 = new Float32Array(cap * 16);
  for (let j = 0; j < n && k < cap - 4; j++) {
    const x = x0 + azar() * (x1 - x0), z = z0 + azar() * (z1 - z0);
    const pa = aceptar(x, z);
    if (azar() > pa) continue;
    let mejor = -1, dMin = Infinity, segundo = Infinity;
    for (let i = 0; i < matas.length; i++) {
      const d = matas[i].forma(x, z);
      if (d < dMin) { segundo = dMin; dMin = d; mejor = i; } else if (d < segundo) segundo = d;
    }
    if (mejor < 0 || dMin >= 1) continue;           // agua o fuera
    const borde = Math.max(0, 1 - (segundo - dMin) / 0.25) * 0.5 + Math.max(0, (dMin - 0.8) / 0.2) * 0.5;
    const mult = matas[mejor].densidad ?? 1;
    const copias = Math.floor(mult) + (azar() < mult % 1 ? 1 : 0);
    for (let c = 0; c < copias; c++) {
      const jx = c ? (azar() - 0.5) * 0.5 : 0, jz = c ? (azar() - 0.5) * 0.5 : 0;
      q.setFromAxisAngle(up, azar() * Math.PI * 2);
      const esc = (0.8 + azar() * 0.5) / Math.sqrt(pa);
      m4.compose(e.set(x + jx, 0, z + jz), q, new THREE.Vector3(esc, 1, esc));
      m4.toArray(mats2, k * 16);
      datos2.set([mejor, azar(), azar(), Math.min(1, borde)], k * 4);
      k++;
    }
  }
  const datos = datos2, mats = mats2;
  geo.setAttribute('aDatos', new THREE.InstancedBufferAttribute(datos.subarray(0, k * 4), 4));

  // Las máscaras. Comer: claros de 2 a 4 m. Secarse: manchas más grandes, de 6 a 10 m. El alto del
  // lugar: ondas suaves de 8 a 12 m. Las dos primeras se pasan a orden dentro de cada mata (0 a 1),
  // para que la fracción comida o seca de la mancha sea la que dice la simulación.
  const rc = ruido2(semilla + 1), rs = ruido2(semilla + 2), ra = ruido2(semilla + 3), rt = ruido2(semilla + 4), rg = ruido2(semilla + 5);
  const mascara = new Float32Array(k * 3), variedad = new Float32Array(k * 2);
  const porMata = new Map();
  for (let j = 0; j < k; j++) {
    const x = mats[j * 16 + 12], z = mats[j * 16 + 14];
    mascara[j * 3] = rc(x / 3.2, z / 3.2) + 0.25 * (azar() - 0.5);
    mascara[j * 3 + 1] = rs(x / 8, z / 8) + 0.15 * (azar() - 0.5);
    mascara[j * 3 + 2] = ra(x / 10, z / 10);
    // Tamaño por grupos: donde el ruido sube hay macollos grandes juntos; donde baja, pasto chico.
    const grupo = rg(x / 1.6, z / 1.6);
    variedad[j * 2] = Math.min(1, Math.max(0, 0.5 + grupo * 0.9 + (azar() - 0.5) * 0.6));
    variedad[j * 2 + 1] = Math.min(1, Math.max(0, 0.5 + rt(x / 2.2, z / 2.2) * 1.1 + (azar() - 0.5) * 0.3));
    // Los macollos grandes también son más anchos.
    const ancho = 0.75 + 0.7 * variedad[j * 2];
    for (const c of [0, 2, 8, 10]) mats[j * 16 + c] *= ancho;
    const m = datos[j * 4];
    if (!porMata.has(m)) porMata.set(m, []);
    porMata.get(m).push(j);
  }
  for (const lista of porMata.values()) {
    for (const c of [0, 1]) {
      const orden = lista.slice().sort((a, b) => mascara[a * 3 + c] - mascara[b * 3 + c]);
      orden.forEach((j, r) => { mascara[j * 3 + c] = (r + 0.5) / orden.length; });
    }
  }
  geo.setAttribute('aMascara', new THREE.InstancedBufferAttribute(mascara, 3));
  geo.setAttribute('aVar', new THREE.InstancedBufferAttribute(variedad, 2));

  const uniforms = {
    uVerde: { value: new Array(MAX_MATAS).fill(1) },
    uSeco: { value: new Array(MAX_MATAS).fill(0) },
    uTipo: { value: new Array(MAX_MATAS).fill(0) },
    uTiempo: { value: 0 },
    uOjo: { value: ojo.clone() },
    uFoco: { value: new THREE.Vector4() },
    uAnchoLejos: { value: 1 / 14 },
    uBrillo: { value: 1.12 },
    // Colores (sRGB medidos en las fotos; THREE.Color los pasa a lineal).
    uVerdeBajo: { value: new THREE.Color('#6e8a38') },
    uVerdeAlto: { value: new THREE.Color('#94a54c') },
    uCresta: { value: new THREE.Color('#7a4f30') },
    uSecoBajo: { value: new THREE.Color('#6f5238') },
    uSecoAlto: { value: new THREE.Color('#b08a5a') },
    uHymBajo: { value: new THREE.Color('#56902c') },
    uHymAlto: { value: new THREE.Color('#8db848') },
  };
  matas.forEach((m, i) => { uniforms.uTipo.value[i] = m.tipo; });

  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    // Solo en el pase de color. Las sombras y la cantidad de pasto se conservan.
    sh.vertexShader = 'uniform vec4 uFoco;\n' + GLSL_COMUN + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(vec3(normal), vec3(0.0, 1.0, 0.0), 0.5));')
      .replace('#include <begin_vertex>', 'float visible; vec3 transformed = matita(position, visible);');
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
      if (uFoco.w > .5) {
        vec3 eje = normalize(uOjo-uFoco.xyz);
        vec3 delta = instanceMatrix[3].xyz-uFoco.xyz;
        float delante = max(0., dot(delta,eje));
        float radio = length(delta-eje*delante);
        transformed *= smoothstep(.55,1.08,radio);
      }
      #include <project_vertex>
    `);
    sh.fragmentShader = /* glsl */ `
      uniform vec3 uVerdeBajo, uVerdeAlto, uCresta, uSecoBajo, uSecoAlto, uHymBajo, uHymAlto; uniform float uBrillo;
      varying float vAlto; varying float vFv; varying float vCant; varying float vTipo; varying float vAzar; varying float vSeca; varying float vTono; varying float vLugar;
    ` + sh.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      vec3 vb = vTipo > 0.5 && vTipo < 1.5 ? uHymBajo : uVerdeBajo;
      vec3 va = vTipo > 0.5 && vTipo < 1.5 ? uHymAlto : uVerdeAlto;
      vec3 verde = mix(vb, va, smoothstep(0.0, 0.8, vAlto));
      // El tono de cada matita: unas tiran a azulado, otras a amarillento.
      verde *= mix(vec3(0.86, 0.97, 1.05), vec3(1.1, 1.03, 0.82), vTono);
      vec3 seco = mix(uSecoBajo, uSecoAlto, smoothstep(0.0, 0.8, vAlto));
      seco *= mix(vec3(0.92, 0.94, 0.98), vec3(1.06, 1.0, 0.9), vTono);
      vec3 c = mix(seco, verde, 1.0 - vSeca);
      // La cresta rojiza de espigas del sorgo alto y verde (p1).
      if (vTipo < 0.5) c = mix(c, uCresta, smoothstep(0.86, 0.97, vAlto) * smoothstep(0.5, 0.9, vCant) * (0.35 + 0.65 * vFv) * step(0.45, vAzar));
      c *= 0.8 + 0.4 * vAzar;
      // Manchas grandes de más y menos luz (de 8 a 12 m): el pastizal no es parejo de lejos (p11).
      c *= 1.0 + 0.16 * vLugar;
      // Abajo, entre las hojas, está oscuro.
      c *= mix(mix(0.7, 0.6, vFv), 1.0, smoothstep(0.0, 0.5, vAlto));
      c *= uBrillo;
      diffuseColor.rgb = c;
    `);
  };
  mat.customProgramCacheKey = () => 'pasto-demo3';

  const prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  prof.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = GLSL_COMUN + sh.vertexShader
      .replace('#include <begin_vertex>', 'float visible; vec3 transformed = matita(position, visible);');
  };
  prof.customProgramCacheKey = () => 'pasto-demo3-prof';

  const malla = new THREE.InstancedMesh(geo, mat, k);
  malla.instanceMatrix.array.set(mats.subarray(0, k * 16));
  malla.instanceMatrix.needsUpdate = true;
  malla.customDepthMaterial = prof;
  malla.castShadow = true;
  malla.receiveShadow = true;
  malla.frustumCulled = false;

  const indice = Object.fromEntries(matas.map((m, i) => [m.nombre, i]));
  return {
    malla,
    cuantas: k,
    poner(nombre, verde, seco) {
      const i = indice[nombre];
      if (i === undefined) return;
      uniforms.uVerde.value[i] = verde;
      uniforms.uSeco.value[i] = seco;
    },
    despejar(centro) {
      if (centro) uniforms.uFoco.value.set(centro.x,centro.y,centro.z,1);
      else uniforms.uFoco.value.w = 0;
    },
    actualizar(t, ojoNuevo) {
      uniforms.uTiempo.value = t;
      if (ojoNuevo) uniforms.uOjo.value.copy(ojoNuevo);
    },
  };
}
