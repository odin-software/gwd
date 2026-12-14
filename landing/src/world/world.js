import * as THREE from 'three';
import { lerp, smooth, sunThroughClouds, gust } from './ruido.js';
const smoothstep = (a, b, x) => smooth(a, b, x);
import { skyModel, createSky } from './sky.js';
import { crearEstrellas } from './estrellas.js';

// Un mundo: el mismo cielo, el mismo sol y el mismo clima para cualquier
// lugar. Lo único que cambia de un lugar a otro es `cfg` (los números) y
// lo que `cfg.build` pone en el suelo.
// La hora del lugar (un Date con la hora local guardada como UTC), como en las lecturas.
const horaTexto = (local) => {
  const h = local.getUTCHours(), m = local.getUTCMinutes();
  return { h, m, text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
};

export class World {
  constructor(cfg) {
    this.cfg = cfg;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(cfg.fov, 1, 0.2, 60000);
    this.camera.position.set(...cfg.eye);
    this.camera.lookAt(...cfg.look);

    this.sky = createSky();
    this.sky.uniforms.uSeed.value = cfg.seed;
    this.corrido = new THREE.Vector2(); // lo que ha soplado sobre las nubes (a-0013)
    this.antes = null; // el instante de la simulación en el cuadro anterior, en ms
    this.antesReal = null; // y el del reloj de la página
    this.scene.add(this.sky.mesh);
    this.estrellas = crearEstrellas(cfg, this.sky.uniforms);
    this.scene.add(...this.estrellas.mallas);

    this.scene.fog = new THREE.FogExp2(0xffffff, cfg.fog);

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 90;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    this.moon = new THREE.DirectionalLight(0xa9b3c2, 0); // luz de luna, apenas fría: en la ciudad, las ventanas alumbran más que ella
    this.moon.position.set(-0.4, 0.8, 0.5);
    this.scene.add(this.moon);

    this.hemi = new THREE.HemisphereLight(0xffffff, cfg.bounce, 1);
    this.scene.add(this.hemi);

    this.sunDir = new THREE.Vector3();
    this.moonDir = new THREE.Vector3(0, -1, 0);
    this.state = {};
    this.exposure = 1;
    this.parts = cfg.build(this);
  }

  // Dirección en la escena para un azimut (desde el norte, hacia el este)
  // y una elevación. La cámara mira hacia -Z, que es `cfg.viewAz`.
  dir(az, el, out = new THREE.Vector3()) {
    const a = az - (this.cfg.viewAz * Math.PI) / 180;
    return out.set(Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el));
  }

  // El cielo de este instante: el del mundo que corre (cfg.vivo, D-0034), con su reloj.
  // null mientras no responde.
  momento() {
    const { cfg } = this;
    const ahora = cfg.vivo.ahora();
    const d = cfg.vivo.datos();
    if (!ahora || !d) return null;
    const t = ahora.date.getTime() / 3600000;
    // Del contrato a lo que pinta la portada.
    const R = Math.PI / 180;
    const rain = 1 - Math.exp(-d.lluvia / 8); // la regla de los demos: 0.3 con 2.8 mm/h, casi 1 con 28
    const w = {
      cover: d.nubes,
      rain,
      wet: d.mojado ?? 0, // el Demo 2 no tiene mojado
      wind: (d.viento_fuerza / 20) * gust(t, cfg.seed), // 20 km/h es viento de 1
      sunVis: sunThroughClouds(t, cfg.seed, d.nubes) * (1 - 0.9 * rain),
      from: d.viento_rumbo,
    };
    // La luna llega en el contrato v4 (m-0029). Sin ella (datos viejos), queda la luz fija de antes.
    const mp = d.luna_altura == null ? null : { el: d.luna_altura * R, az: d.luna_rumbo * R, ilum: d.luna_iluminada };
    return { sp: { el: d.sol_altura * R, az: d.sol_rumbo * R }, mp, w, dato: d, ...ahora };
  }

  update(seconds) {
    const { cfg } = this;
    const ahora = this.momento();
    if (!ahora) return false;
    const { sp, mp, w, dato, date, local } = ahora;
    // El brillo del cielo del lugar, en mag/arcsec²: el del archivo del lugar (lugar.cielo.brillo);
    // mientras no llega, el de la configuración. De él sale cuánta luz echa la ciudad, de 0 a 1.
    const brillo = cfg.vivo.lugar()?.cielo?.brillo ?? cfg.cieloBrillo ?? 21.8;
    const ciudad = Math.min(1, Math.max(0, (21.5 - brillo) / 4));
    this.dir(sp.az, sp.el, this.sunDir);
    // Cuánto alumbra la luna, de 0 a 1 (llena y alta). La media luna da como la décima parte de la
    // llena (0,02 contra 0,2 lux), de ahí la potencia; baja, se apaga en el aire
    // (el-cielo-de-noche-en-santo-domingo.md).
    let lunaLuz = 0;
    if (mp) {
      this.dir(mp.az, mp.el, this.moonDir);
      const sm = Math.sin(mp.el);
      lunaLuz = Math.pow(mp.ilum, 3.3) * smoothstep(-0.01, 0.5, sm);
    }
    const se = Math.sin(sp.el);
    const m = skyModel(se, cfg.haze + w.cover * 0.25, ciudad);
    const u = this.sky.uniforms;

    u.uSun.value.copy(this.sunDir);
    u.uMoon.value.copy(this.moonDir);
    u.uMoonVis.value = mp ? (1 - m.day * 0.85) * (1 - 0.9 * w.rain) : 0;
    u.uZenith.value.setRGB(...m.zenith);
    u.uHorizon.value.setRGB(...m.horizon);
    u.uWarm.value.setRGB(...m.warm);
    u.uSunColor.value.setRGB(...m.sunColor);
    u.uCloudLit.value.setRGB(...m.cloudLit);
    u.uCloudShade.value.setRGB(...m.cloudShade);
    u.uTime.value = (date.getTime() / 1000) % 200000;
    u.uCover.value = w.cover;
    u.uDay.value = m.day;
    u.uRain.value = w.rain;
    u.uGlow.value = m.glow;
    u.uWarmAmount.value = m.warmAmount;
    u.uCiudad.value = m.ciudad;
    // Las nubes van con el viento (v apunta hacia de donde viene). Se acumula lo que ha soplado,
    // como en los demos (motor/vista/nubes.js): si el viento cambia, cambia la velocidad, no la
    // posición (a-0013). Viento × hora absoluta hacía saltar la nube entera en cada cambio.
    const v = this.dir((w.from * Math.PI) / 180, 0, new THREE.Vector3());
    const ms = date.getTime();
    // Los segundos de la simulación desde el cuadro anterior. Si el reloj va hacia atrás (se
    // corrige al llegar un mensaje), si salta (ir_a en local) o si la pestaña estuvo dormida,
    // la nube no se mueve en ese cuadro: sigue desde donde estaba.
    const real = performance.now();
    const dt = this.antes == null ? 0 : (ms - this.antes) / 1000;
    const despierta = this.antesReal != null && real - this.antesReal < 500;
    this.antes = ms;
    this.antesReal = real;
    if (despierta && dt > 0 && dt < 600) this.corrido.addScaledVector(new THREE.Vector2(v.x, v.z), 0.006 * (0.4 + w.wind) * dt);
    u.uDrift.value.copy(this.corrido);

    this.scene.fog.color.setRGB(...m.horizon);

    const direct = m.sunLight * w.sunVis;
    this.sun.intensity = direct;
    this.sun.color.setRGB(...m.sunColor);
    this.sun.target.position.set(...cfg.shadowCenter);
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 40);
    this.sun.castShadow = direct > 0.02;
    // De noche, la misma luz con sombras sirve de luna: llena y alta, le gana a la ciudad por 2 a 6.
    const night = 1 - m.day;
    const lunar = 0.55 * lunaLuz * night * w.sunVis;
    if (mp && direct < 0.02 && lunar > 0.004) {
      this.sun.intensity = lunar;
      this.sun.color.setRGB(0.78, 0.8, 0.84);
      this.sun.position.copy(this.sun.target.position).addScaledVector(this.moonDir, 40);
      this.sun.castShadow = lunar > 0.05;
    }
    this.moon.intensity = mp ? 0 : 0.22 * night;
    this.estrellas.update(date, { sunEl: sp.el, lunaLuz, moonEl: mp ? mp.el : -1, brillo }, this.camera, this.escala ?? 1);
    this.hemi.color.setRGB(
      lerp(m.zenith[0], m.horizon[0], 0.6), lerp(m.zenith[1], m.horizon[1], 0.6), lerp(m.zenith[2], m.horizon[2], 0.6),
    );
    this.hemi.intensity = 0.22 + 3.0 * m.day * (0.8 + 0.2 * w.sunVis);
    this.exposure = lerp(1.7, 0.9, m.day);

    const lt = horaTexto(local);
    this.state = { ...w, model: m, lunaLuz, moonDir: this.moonDir, se, el: sp.el, az: sp.az, time: lt, direct, seconds, bright: m.day > 0.62, dato };
    this.parts?.update?.(this.state, this);
    return true;
  }

  render(renderer, x, y, w, h) {
    const cam = this.camera;
    const aspect = w / h;
    if (cam.aspect !== aspect) {
      cam.aspect = aspect;
      // En vertical se abre el campo para que quepa el mismo trozo de mundo.
      cam.fov = aspect >= 1.2 ? this.cfg.fov : Math.min(82, this.cfg.fov * (1 + (1.2 - aspect) * 0.75));
      cam.updateProjectionMatrix();
    }
    this.sky.mesh.position.copy(cam.position);
    this.sky.mesh.scale.setScalar(1000);
    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.setScissorTest(true);
    renderer.toneMappingExposure = this.exposure;
    this.escala = renderer.getPixelRatio();
    renderer.render(this.scene, cam);
  }
}

// Un lienzo con uno o varios mundos dibujados por el mismo renderer.
export class Stage {
  constructor(canvas, views, { pausa, fallo, listo }) {
    this.canvas = canvas;
    this.views = views;
    this.pausa = pausa;
    this.listo = listo;
    this.visible = false;
    this.last = 0;
    this.sucio = true;
    this.perdido = false;
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.perdido = true;
      fallo();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.perdido = false;
      this.sucio = true;
    });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap; // three 0.187 ya no tiene PCFSoftShadowMap y avisaba
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '80px 0px' }).observe(canvas);
    const loop = now => {
      requestAnimationFrame(loop);
      if (!this.visible || document.hidden || this.perdido || !this.w) return;
      if (canvas.id === 'world-hero' && canvas.parentElement.classList.contains('cubierta')) return;
      if (this.pausa && !this.sucio) return;
      if (now - this.last < 32) return;
      this.last = now;
      try {
        this.frame(now / 1000);
      } catch (error) {
        this.perdido = true;
        fallo();
        console.warn('Se interrumpió el dibujo.', error);
      }
    };
    requestAnimationFrame(loop);
  }

  pausar(valor) {
    this.pausa = valor;
    this.sucio = true;
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h, false);
    this.sucio = true;
    this.w = w;
    this.h = h;
  }

  frame(seconds) {
    if (!this.views.every(v => v.world.cfg.vivo.ahora())) return;
    const t = this.pausa ? (this.ultimo ?? 0) : seconds;
    this.ultimo = t;
    for (const v of this.views) {
      const [x, y, w, h] = v.rect(this.w, this.h);
      // Mientras el mundo no responde, no se pinta (un instante al cargar).
      if (v.world.update(t) === false) continue;
      v.world.render(this.renderer, x, y, w, h);
    }
    this.sucio = false;
    if (this.canvas.dataset.estado !== 'listo') {
      this.canvas.dataset.estado = 'listo';
      this.listo();
    }
  }
}
