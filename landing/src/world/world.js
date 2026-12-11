import * as THREE from 'three';
import { sunPosition, localTime } from './sun.js';
import { weather, lerp, sunThroughClouds, gust } from './weather.js';
import { skyModel, createSky } from './sky.js';

// Un mundo: el mismo cielo, el mismo sol y el mismo clima para cualquier
// lugar. Lo único que cambia de un lugar a otro es `cfg` (los números) y
// lo que `cfg.build` pone en el suelo.
export class World {
  constructor(cfg) {
    this.cfg = cfg;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(cfg.fov, 1, 0.2, 60000);
    this.camera.position.set(...cfg.eye);
    this.camera.lookAt(...cfg.look);

    this.sky = createSky();
    this.sky.uniforms.uSeed.value = cfg.seed;
    this.scene.add(this.sky.mesh);

    this.scene.fog = new THREE.FogExp2(0xffffff, cfg.fog);

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 90;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    this.moon = new THREE.DirectionalLight(0x8fa8d8, 0);
    this.moon.position.set(-0.4, 0.8, 0.5);
    this.scene.add(this.moon);

    this.hemi = new THREE.HemisphereLight(0xffffff, cfg.bounce, 1);
    this.scene.add(this.hemi);

    this.sunDir = new THREE.Vector3();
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

  // El cielo de este instante: de los días de la simulación si el lugar los
  // tiene (cfg.dias), o del clima de prueba. null si los días no han llegado.
  momento(date) {
    const { cfg } = this;
    if (!cfg.dias) return { sp: sunPosition(date, cfg.lat, cfg.lon), w: weather(cfg, date), dato: null };
    const d = cfg.dias.en(date);
    if (!d) return null;
    const t = date.getTime() / 3600000;
    if (d.sinDatos) {
      // Sin días no se inventa clima: despejado y en calma, con el sol de la cuenta.
      return { sp: sunPosition(date, cfg.lat, cfg.lon), w: { cover: 0, rain: 0, wet: 0, wind: 0.3, sunVis: 1, from: null }, dato: d };
    }
    // Del contrato del Demo 1 a lo que pinta la portada.
    const R = Math.PI / 180;
    const rain = 1 - Math.exp(-d.lluvia / 8); // la regla de los demos: 0.3 con 2.8 mm/h, casi 1 con 28
    const w = {
      cover: d.nubes,
      rain,
      wet: d.mojado,
      wind: (d.viento_fuerza / 20) * gust(t, cfg.seed), // 20 km/h es viento de 1
      sunVis: sunThroughClouds(t, cfg.seed, d.nubes) * (1 - 0.9 * rain),
      from: d.viento_rumbo,
    };
    return { sp: { el: d.sol_altura * R, az: d.sol_rumbo * R }, w, dato: d };
  }

  update(date, seconds) {
    const { cfg } = this;
    const ahora = this.momento(date);
    if (!ahora) return false;
    const { sp, w, dato } = ahora;
    this.dir(sp.az, sp.el, this.sunDir);
    const se = Math.sin(sp.el);
    const m = skyModel(se, cfg.haze + w.cover * 0.25);
    const u = this.sky.uniforms;

    u.uSun.value.copy(this.sunDir);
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
    if (w.from != null) {
      // Las nubes van con el viento: uWind apunta hacia de donde viene.
      const v = this.dir((w.from * Math.PI) / 180, 0, new THREE.Vector3());
      u.uWind.value.set(v.x, v.z).multiplyScalar(0.006 * (0.4 + w.wind));
    } else {
      u.uWind.value.set(cfg.windDir[0] * 0.006 * (0.4 + w.wind), cfg.windDir[1] * 0.006 * (0.4 + w.wind));
    }

    this.scene.fog.color.setRGB(...m.horizon);

    const direct = m.sunLight * w.sunVis;
    this.sun.intensity = direct;
    this.sun.color.setRGB(...m.sunColor);
    this.sun.target.position.set(...cfg.shadowCenter);
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 40);
    this.sun.castShadow = direct > 0.02;
    this.moon.intensity = 0.22 * (1 - m.day);
    this.hemi.color.setRGB(
      lerp(m.zenith[0], m.horizon[0], 0.6), lerp(m.zenith[1], m.horizon[1], 0.6), lerp(m.zenith[2], m.horizon[2], 0.6),
    );
    this.hemi.intensity = 0.22 + 3.0 * m.day * (0.8 + 0.2 * w.sunVis);
    this.exposure = lerp(1.7, 0.9, m.day);

    const lt = localTime(date, cfg.utcOffset);
    this.state = { ...w, model: m, se, el: sp.el, az: sp.az, time: lt, direct, seconds, bright: m.day > 0.62, dato };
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
    renderer.render(this.scene, cam);
  }
}

// Un lienzo con uno o varios mundos dibujados por el mismo renderer.
export class Stage {
  constructor(canvas, views, clock, { reduced = false } = {}) {
    this.canvas = canvas;
    this.views = views;
    this.clock = clock;
    this.reduced = reduced;
    this.visible = true;
    this.last = 0;
    this.onFrame = null;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap; // three 0.187 ya no tiene PCFSoftShadowMap y avisaba
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '80px 0px' }).observe(canvas);
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!this.visible || document.hidden) return;
      if (this.reduced && now - this.last < 1000) return;
      this.last = now;
      this.frame(now / 1000);
    };
    requestAnimationFrame(loop);
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h, false);
    this.w = w;
    this.h = h;
  }

  frame(seconds) {
    const date = this.clock.now();
    const t = this.reduced ? 0 : seconds;
    for (const v of this.views) {
      const [x, y, w, h] = v.rect(this.w, this.h);
      // Mientras no llegan los días, ese mundo no se pinta (un instante al cargar).
      if (v.world.update(date, t) === false) continue;
      v.world.render(this.renderer, x, y, w, h);
    }
    this.onFrame?.(date);
  }
}
