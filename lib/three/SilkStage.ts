import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Product, Metal } from '@/lib/catalog';
import { buildJewel, disposeJewel, type Jewel } from './jewels';
import { createStudioEnvironment, glintTexture } from './materials';

/**
 * Hero scene: a solitaire floats in on a golden light trail over slowly moving
 * cream silk, with soft bokeh lights — a live 3D take on a cinematic jewellery
 * film. Used until a real hero video is added.
 */

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function softDot(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  grd.addColorStop(0.8, 'rgba(255,255,255,0.12)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const TRAIL_N = 220;

export class SilkStage {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private silk: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhysicalMaterial>;
  private silkBase: Float32Array;
  private bokeh: { s: THREE.Sprite; v: THREE.Vector3; base: number; phase: number }[] = [];
  private ringHolder = new THREE.Group();
  private jewel: Jewel | null = null;
  private trail: THREE.Points;
  private trailHist: THREE.Vector3[] = [];
  private trailJitter: Float32Array;
  private glints: { s: THREE.Sprite; v: THREE.Vector3; life: number; max: number }[] = [];
  private rest = new THREE.Vector3(2.1, 0.25, 1.4);
  private flight: THREE.CatmullRomCurve3;
  private t = 0; private last = 0;
  private pointer = new THREE.Vector2(); private pointerS = new THREE.Vector2();
  private raf = 0; private visible = true; private disposed = false;
  private io: IntersectionObserver; private ro: ResizeObserver;
  private mobile: boolean;
  private reduced: boolean;

  constructor(host: HTMLElement, product: Product, metal: Metal = 'white') {
    this.host = host;
    this.mobile = matchMedia('(max-width: 820px)').matches || matchMedia('(pointer: coarse)').matches;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.6 : 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    Object.assign(r.domElement.style, { display: 'block', width: '100%', height: '100%' });
    host.appendChild(r.domElement);
    this.renderer = r;

    this.scene.background = new THREE.Color('#ece0cf');
    this.scene.environment = createStudioEnvironment(r, 0xe6d3b5);

    // ---- silk cloth
    const segX = this.mobile ? 110 : 170, segY = this.mobile ? 70 : 105;
    const geo = new THREE.PlaneGeometry(24, 14, segX, segY);
    this.silkBase = Float32Array.from(geo.attributes.position.array as Float32Array);
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#e8d8bf', roughness: 0.3, metalness: 0,
      sheen: 1, sheenRoughness: 0.22, sheenColor: new THREE.Color('#fff7ea'),
      envMapIntensity: 0.55, side: THREE.DoubleSide,
    });
    this.silk = new THREE.Mesh(geo, mat);
    this.silk.position.set(0, 0, -2.6);
    this.silk.rotation.set(-0.12, 0, 0.06);
    this.scene.add(this.silk);

    const key = new THREE.DirectionalLight('#fff3df', 2.4);
    key.position.set(-5, 6, 6);
    const fill = new THREE.DirectionalLight('#ffe9cc', 0.7);
    fill.position.set(6, -2, 5);
    this.scene.add(key, fill, new THREE.AmbientLight('#fff8ee', 0.35));

    // ---- bokeh lights
    const dot = softDot();
    const nB = this.mobile ? 16 : 26;
    for (let i = 0; i < nB; i++) {
      const front = Math.random() < 0.35;
      const m = new THREE.SpriteMaterial({
        map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        color: new THREE.Color().setHSL(0.11 + Math.random() * 0.03, 0.6, 0.62 + Math.random() * 0.2),
        opacity: 0,
      });
      const s = new THREE.Sprite(m);
      const v = new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.3) * 7, front ? 2.5 + Math.random() * 2 : -1.8 + Math.random() * 2.5);
      const base = front ? 0.9 + Math.random() * 1.2 : 0.35 + Math.random() * 0.7;
      s.scale.setScalar(base);
      this.scene.add(s);
      this.bokeh.push({ s, v, base, phase: Math.random() * Math.PI * 2 });
    }

    // ---- the ring
    this.jewel = buildJewel(product, metal);
    this.jewel.scale.setScalar(0.72);
    this.ringHolder.add(this.jewel);
    this.scene.add(this.ringHolder);

    // ---- golden light trail
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
    tg.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(TRAIL_N), 1));
    tg.setAttribute('size', new THREE.BufferAttribute(Float32Array.from({ length: TRAIL_N }, (_, i) => (i < 6 ? 3.2 : 0.6 + Math.random() * 1.6)), 1));
    this.trailJitter = Float32Array.from({ length: TRAIL_N * 3 }, () => (Math.random() - 0.5));
    const tm = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color('#c98d2e') }, uPR: { value: r.getPixelRatio() } },
      vertexShader: `
        attribute float alpha; attribute float size; varying float vA; uniform float uPR;
        void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = size * uPR * (420.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a;
          gl_FragColor = vec4(uColor * (0.9 + a * 1.6), clamp(a * vA * 1.35, 0.0, 1.0)); }`,
      transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    });
    this.trail = new THREE.Points(tg, tm);
    this.trail.frustumCulled = false;
    this.scene.add(this.trail);

    // ---- glints
    const gt = glintTexture();
    for (let i = 0; i < 2; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
      this.scene.add(s);
      const g = { s, v: new THREE.Vector3(), life: -Math.random() * 2, max: 1 };
      this.glints.push(g);
      this.reseed(g);
    }

    this.flight = new THREE.CatmullRomCurve3([]);
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.15, 0.35, 1.3);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    window.addEventListener('pointermove', this.onPointer, { passive: true });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }, { threshold: 0.01 });
    this.io.observe(host);
    this.resize();
    if (this.reduced) this.t = 10;
    this.loop();
  }

  setMetal(m: Metal) { this.jewel?.userData.metal.color.set({ yellow: '#f5c66a', rose: '#f0ab92', white: '#e9eaee' }[m]); }

  /** Replays the fly-in. */
  replay() { this.t = 0; this.trailHist = []; this.loop(); }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.onPointer);
    this.io.disconnect(); this.ro.disconnect();
    if (this.jewel) disposeJewel(this.jewel);
    this.silk.geometry.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = this.host.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width - 0.5) * 2, ((e.clientY - rect.top) / rect.height - 0.5) * 2).clampScalar(-1, 1);
  };

  private reseed(g: (typeof this.glints)[number]) {
    const stone = this.jewel?.userData.stones[0];
    if (!stone) return;
    const pos = stone.geometry.attributes.position as THREE.BufferAttribute;
    let i = 0, n = 0;
    do { i = Math.floor(Math.random() * pos.count); n++; } while (pos.getY(i) < 0.05 && n < 20);
    g.v.fromBufferAttribute(pos, i);
    g.max = 0.5 + Math.random() * 0.8;
    g.life = -Math.random() * 1.4;
  }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.bloom.resolution.set(w / 2, h / 2);
    this.camera.aspect = w / h;
    // keep the scene filled on tall phones
    this.camera.fov = this.camera.aspect < 0.8 ? 46 : 30;
    this.camera.updateProjectionMatrix();
    // where the ring rests: right side on wide screens, upper centre on phones
    if (this.camera.aspect < 0.8) this.rest.set(0, 2.15, 1.2);
    else if (this.camera.aspect < 1.25) this.rest.set(1.3, 0.55, 1.3);
    else this.rest.set(2.2, 0.2, 1.4);
    const r0 = this.rest;
    this.flight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(r0.x + 5.5, r0.y - 4.5, 2.6),
      new THREE.Vector3(r0.x + 2.4, r0.y - 2.6, 3.4),
      new THREE.Vector3(r0.x - 1.2, r0.y - 0.6, 2.6),
      r0.clone().add(new THREE.Vector3(-0.5, 0.8, 0.5)),
      r0.clone(),
    ]);
    this.loop();
  }

  private loop = () => { if (!this.disposed && !this.raf) this.raf = requestAnimationFrame(this.frame); };

  private frame = () => {
    this.raf = 0;
    if (this.disposed || !this.visible || document.hidden) { this.last = 0; return; }
    const now = performance.now();
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    this.t += dt;
    const t = this.t;

    // silk waves
    const pos = this.silk.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const slow = this.reduced ? 0 : t;
    for (let i = 0; i < arr.length; i += 3) {
      const x = this.silkBase[i], y = this.silkBase[i + 1];
      const diag = x * 0.42 + y * 0.9;
      arr[i + 2] =
        0.62 * Math.sin(diag * 0.75 + slow * 0.32) +
        0.32 * Math.sin(x * 0.55 - y * 0.38 - slow * 0.21) +
        0.16 * Math.sin(diag * 1.9 + slow * 0.5) +
        0.22 * Math.sin(x * 2.4 + y * 0.9 + slow * 0.4) * Math.max(0, Math.sin(diag * 0.6)) +
        0.85 * Math.exp(-((diag - 1.2) ** 2) / 1.6) * Math.sin(x * 0.3 + slow * 0.18);
    }
    pos.needsUpdate = true;
    this.silk.geometry.computeVertexNormals();

    // bokeh drift + breathe
    const intro = clamp01(t / 2.2);
    for (const b of this.bokeh) {
      b.s.position.set(b.v.x + Math.sin(t * 0.12 + b.phase) * 0.4, b.v.y + Math.cos(t * 0.1 + b.phase) * 0.25, b.v.z);
      const breathe = 0.65 + 0.35 * Math.sin(t * 0.7 + b.phase);
      b.s.material.opacity = (b.v.z > 2 ? 0.16 : 0.32) * breathe * intro;
    }

    // ring: flies in along the curve, then floats and turns
    const fp = clamp01(t / 2.8);
    const fe = easeOut(fp);
    this.pointerS.lerp(this.pointer, 0.05);
    const floatY = Math.sin(t * 1.1) * 0.08 * fe;
    this.ringHolder.position.copy(this.flight.getPoint(fe)).add(new THREE.Vector3(0, floatY, 0));
    const spin = (1 - fe) * 7.5;
    this.ringHolder.rotation.set(
      0.38 + this.pointerS.y * 0.18 + (1 - fe) * 0.6,
      -0.55 + Math.sin(t * 0.45) * 0.55 + spin + this.pointerS.x * 0.35,
      -0.32 + (1 - fe) * -0.8,
    );
    const sc = 0.55 + 0.45 * fe;
    this.ringHolder.scale.setScalar(sc);

    // trail head: spirals around the flying ring, then circles it lazily
    const c = this.ringHolder.position;
    let head: THREE.Vector3;
    if (fp < 1) {
      const a = t * 7;
      head = new THREE.Vector3(c.x + Math.cos(a) * 0.9 * (1 - fe * 0.3), c.y + Math.sin(a) * 0.45, c.z + Math.sin(a) * 0.6);
    } else {
      const a = (t - 2.8) * 0.9 + Math.PI;
      head = new THREE.Vector3(c.x + Math.cos(a) * 1.55, c.y - 0.35 + Math.sin(a * 2) * 0.22, c.z + Math.sin(a) * 0.8);
    }
    this.trailHist.unshift(head);
    if (this.trailHist.length > TRAIL_N) this.trailHist.length = TRAIL_N;
    const tp = this.trail.geometry.attributes.position as THREE.BufferAttribute;
    const ta = this.trail.geometry.attributes.alpha as THREE.BufferAttribute;
    const settle = fp < 1 ? 1 : 0.7 + 0.3 * Math.sin(t * 0.8);
    for (let i = 0; i < TRAIL_N; i++) {
      const p = this.trailHist[Math.min(i, this.trailHist.length - 1)];
      const age = i / TRAIL_N;
      const spread = age * age * 0.9;
      tp.setXYZ(i, p.x + this.trailJitter[i * 3] * spread, p.y + this.trailJitter[i * 3 + 1] * spread + age * 0.15, p.z + this.trailJitter[i * 3 + 2] * spread);
      const flick = 0.6 + 0.4 * Math.sin(t * 9 + i * 1.7);
      ta.setX(i, i < this.trailHist.length ? Math.pow(1 - age, 1.6) * flick * settle : 0);
    }
    tp.needsUpdate = true; ta.needsUpdate = true;

    // diamond glints once it has landed
    const landed = clamp01((t - 2.2) / 0.8);
    const stone = this.jewel?.userData.stones[0];
    for (const g of this.glints) {
      g.life += dt;
      const p = clamp01(g.life / g.max);
      const a = g.life < 0 ? 0 : Math.sin(p * Math.PI);
      g.s.material.opacity = a * landed * 0.55;
      if (stone) { const wp = g.v.clone(); stone.localToWorld(wp); g.s.position.copy(wp); }
      g.s.scale.setScalar((0.07 + 0.18 * a) * sc);
      g.s.material.rotation = t * 0.5;
      if (g.life > g.max) this.reseed(g);
    }

    // camera: slow push-in with gentle parallax
    const push = easeOut(clamp01(t / 4));
    const portrait = this.camera.aspect < 0.8;
    this.camera.position.set(this.pointerS.x * 0.35, 0.2 - this.pointerS.y * 0.2, (portrait ? 11 : 9.6) - push * 0.6);
    this.camera.lookAt(portrait ? 0 : 0.6, portrait ? 0.6 : 0.1, 0);

    this.composer.render(dt);
    this.loop();
  };
}
