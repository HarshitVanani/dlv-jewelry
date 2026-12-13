import * as THREE from 'three';
import { startTilt, readTilt } from './tilt';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Metal, Product } from '@/lib/catalog';
import { buildJewel, disposeJewel, type Jewel } from './jewels';
import {
  createStudioEnvironment, velvetMaterial, satinMaterial, metalMaterial, setMetal,
  contactShadowTexture, glintTexture,
} from './materials';

const W = 3.0, D = 2.8, BASE_H = 1.35, LID_H = 0.9;
const LID_OPEN = 1.98; // radians the lid swings back
const CUSHION_TOP = BASE_H + 0.1;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => { const c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function logoTexture(lines: [string, string], color: string, bg: string | null, w = 1024, h = 1024): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  if (bg) {
    const grd = g.createRadialGradient(w / 2, h * 0.4, 50, w / 2, h / 2, w * 0.7);
    grd.addColorStop(0, '#f8efe3');
    grd.addColorStop(1, bg);
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `italic 600 ${Math.round(h * 0.2)}px "Bodoni Moda", Didot, Georgia, serif`;
  g.fillText(lines[0], w / 2, h * 0.46);
  g.font = `500 ${Math.round(h * 0.045)}px "Jost", Arial, sans-serif`;
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(h * 0.02)}px`;
  g.fillText(lines[1], w / 2, h * 0.62);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export interface StageOptions {
  autoOpen?: boolean;
  background?: string;
  onTap?: () => void;
  onOpenChange?: (open: boolean) => void;
}

export class BoxStage {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private lid = new THREE.Group();
  private holder = new THREE.Group(); // jewel mount (lift + spin)
  private jewel: Jewel | null = null;
  private product: Product | null = null;
  private glints: { s: THREE.Sprite; stone: THREE.Mesh; v: THREE.Vector3; life: number; max: number }[] = [];
  private glintTex = glintTexture();
  private t = 0; // open progress 0..1
  private target = 0;
  private yaw = 0; private yawV = 0; private pitch = 0;
  private dragging = false; private moved = 0; private lastX = 0; private lastY = 0;
  private parallax = new THREE.Vector2(); private parallaxT = new THREE.Vector2();
  private raf = 0; private visible = true; private last = 0; private time = 0;
  private io: IntersectionObserver; private ro: ResizeObserver;
  private opts: StageOptions;
  private disposed = false;
  private stopTilt = startTilt();
  private mobile: boolean;
  ready = false;

  constructor(host: HTMLElement, opts: StageOptions = {}) {
    this.host = host;
    this.opts = opts;
    this.mobile = matchMedia('(max-width: 820px)').matches || matchMedia('(pointer: coarse)').matches;

    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.6 : 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.style.display = 'block';
    r.domElement.style.width = '100%';
    r.domElement.style.height = '100%';
    r.domElement.style.touchAction = 'pan-y';
    host.appendChild(r.domElement);
    this.renderer = r;

    const bg = new THREE.Color(opts.background ?? '#ece2d3');
    this.scene.background = bg;
    this.scene.fog = new THREE.Fog(bg, 12, 24);
    this.scene.environment = createStudioEnvironment(r);

    this.buildSet();

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.12, 0.3, 1.25);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.bindPointer();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }, { threshold: 0.01 });
    this.io.observe(host);
    this.resize();
    this.loop();
  }

  // ---------------------------------------------------------------- scene
  private buildSet() {
    // deep burgundy velvet box with a champagne satin lining, sitting on cream silk
    const velvet = velvetMaterial('#5c1024', '#e58aa0');
    const velvetInner = velvetMaterial('#3e0a18', '#b8485f');
    const cushionMat = velvetMaterial('#6e1630', '#f2a2b6');
    const brass = metalMaterial('yellow');
    brass.roughness = 0.28;

    // floor + soft shadow
    const floorMat = satinMaterial('#e9dfd0');
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 2.4, D * 2.4),
      new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, opacity: 0.55, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.005;
    this.scene.add(shadow);

    // base
    const base = new THREE.Mesh(new RoundedBoxGeometry(W, BASE_H, D, 5, 0.2), velvet);
    base.position.y = BASE_H / 2;
    this.scene.add(base);
    // opening: darker inner well
    const well = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.26, D - 0.26), velvetInner);
    well.rotation.x = -Math.PI / 2;
    well.position.y = BASE_H + 0.002;
    this.scene.add(well);
    // two cushion rolls with the slit between them
    for (const z of [-0.36, 0.36]) {
      const roll = new THREE.Mesh(new RoundedBoxGeometry(W - 0.42, 0.6, 0.7, 6, 0.28), cushionMat);
      roll.position.set(0, CUSHION_TOP - 0.3, z * 1.0 + 0.04);
      this.scene.add(roll);
    }
    // brass clasp on the front
    const claspB = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.16, 0.08, 3, 0.03), brass);
    claspB.position.set(0, BASE_H - 0.1, D / 2 + 0.02);
    this.scene.add(claspB);

    // lid, hinged at the back top edge
    this.lid.position.set(0, BASE_H, -D / 2);
    const lidBox = new THREE.Mesh(new RoundedBoxGeometry(W, LID_H, D, 5, 0.2), velvet);
    lidBox.position.set(0, LID_H / 2, D / 2);
    this.lid.add(lidBox);
    const satin = satinMaterial();
    satin.map = logoTexture(['dlv', 'JEWELRY'], '#9c7a3e', '#eadcc6');
    const lining = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.26, D - 0.26), satin);
    lining.rotation.x = Math.PI / 2;
    lining.position.set(0, -0.004, D / 2);
    this.lid.add(lining);
    // gold monogram embossed on the lid top
    const mono = new THREE.MeshPhysicalMaterial({
      color: '#e3b964', metalness: 1, roughness: 0.22, transparent: true,
      alphaMap: logoTexture(['dlv', ''], '#ffffff', null, 512, 512), depthWrite: false,
    });
    const monoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), mono);
    monoMesh.rotation.x = -Math.PI / 2;
    monoMesh.position.set(0, LID_H + 0.003, D / 2);
    this.lid.add(monoMesh);
    const claspL = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.12, 0.08, 3, 0.03), brass);
    claspL.position.set(0, 0.06, D + 0.02);
    this.lid.add(claspL);
    this.scene.add(this.lid);

    this.scene.add(this.holder);

    // lights for velvet sheen (environment does the jewellery lighting)
    const key = new THREE.SpotLight('#fff1e0', 45, 30, 0.55, 0.8);
    key.position.set(-4, 9, 6);
    key.target.position.set(0, 1, 0);
    this.scene.add(key, key.target);
    const rim = new THREE.DirectionalLight('#fff0dc', 1.2);
    rim.position.set(5, 4, -6);
    this.scene.add(rim);
    this.scene.add(new THREE.AmbientLight('#ffffff', 0.15));
  }

  // ---------------------------------------------------------------- public
  async setProduct(p: Product, metal: Metal = p.metal, reopen = this.opts.autoOpen ?? true) {
    if (this.product && this.target > 0) {
      this.close();
      await this.waitFor(() => this.t <= 0.001);
    }
    if (this.disposed) return;
    if (this.jewel) { this.holder.remove(this.jewel); disposeJewel(this.jewel); }
    this.product = p;
    const j = buildJewel(p, metal);
    // hide the long pendant chain inside the box — it tucks into the cushion
    if (p.kind === 'pendant') j.traverse((o) => { if (o.userData.chain) o.visible = false; });
    const scale = { ring: 0.66, studs: 0.62, drops: 0.6, pendant: 0.66, bracelet: 0.55 }[p.kind];
    j.scale.setScalar(scale);
    if (p.kind === 'bracelet') j.rotation.x = -0.55;
    if (p.kind === 'drops') j.position.y = -0.35;
    if (p.kind === 'pendant') j.position.y = -0.1;
    this.jewel = j;
    this.holder.add(j);
    this.yaw = 0; this.yawV = 0;
    this.spawnGlints();
    this.ready = true;
    if (reopen) { await new Promise((r) => setTimeout(r, 120)); this.open(); }
  }

  setMetal(m: Metal) { if (this.jewel) setMetal(this.jewel.userData.metal, m); }
  open() { this.target = 1; this.opts.onOpenChange?.(true); this.loop(); if (navigator.vibrate) try { navigator.vibrate([6, 30, 6]); } catch { /* ignore */ } }
  close() { this.target = 0; this.opts.onOpenChange?.(false); this.loop(); }
  toggle() { if (this.target > 0) this.close(); else this.open(); }
  get isOpen() { return this.target > 0; }

  dispose() {
    this.stopTilt();
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.io.disconnect(); this.ro.disconnect();
    if (this.jewel) disposeJewel(this.jewel);
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  // ---------------------------------------------------------------- internals
  private waitFor(cond: () => boolean) {
    return new Promise<void>((res) => { const tick = () => (cond() || this.disposed ? res() : requestAnimationFrame(tick)); tick(); });
  }

  private spawnGlints() {
    this.glints.forEach((g) => this.scene.remove(g.s));
    this.glints = [];
    if (!this.jewel) return;
    const stones = this.jewel.userData.stones;
    const count = Math.min(3, Math.max(1, Math.round(stones.length / 6)));
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glintTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
      this.scene.add(s);
      this.glints.push({ s, stone: stones[0], v: new THREE.Vector3(), life: Math.random() * 2, max: 1 });
      this.reseed(this.glints[i]);
    }
  }

  private reseed(g: (typeof this.glints)[number]) {
    if (!this.jewel) return;
    const stones = this.jewel.userData.stones;
    // big centre stone gets most glints
    g.stone = Math.random() < 0.65 ? stones[0] : stones[Math.floor(Math.random() * stones.length)];
    const pos = g.stone.geometry.attributes.position as THREE.BufferAttribute;
    let i = 0, tries = 0;
    do { i = Math.floor(Math.random() * pos.count); tries++; } while (pos.getY(i) < 0.05 && tries < 20); // crown only
    g.v.fromBufferAttribute(pos, i);
    g.max = 0.6 + Math.random() * 0.9;
    g.life = -Math.random() * 1.6; // delay before appearing
  }

  private bindPointer() {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      this.dragging = true; this.moved = 0; this.lastX = e.clientX; this.lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      const rect = this.host.getBoundingClientRect();
      if (e.pointerType === 'mouse') {
        this.parallaxT.set(((e.clientX - rect.left) / rect.width - 0.5) * 2, ((e.clientY - rect.top) / rect.height - 0.5) * 2).clampScalar(-1.2, 1.2);
      }
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
      this.moved += Math.abs(dx) + Math.abs(dy);
      this.lastX = e.clientX; this.lastY = e.clientY;
      if (this.target > 0) {
        this.yawV = dx * 0.012;
        this.yaw += dx * 0.012;
        this.pitch = Math.max(-0.35, Math.min(0.5, this.pitch + dy * 0.004));
        this.loop();
      }
    });
    window.addEventListener('pointerup', () => {
      if (!this.dragging) return;
      this.dragging = false;
      if (this.moved < 8) (this.opts.onTap ?? (() => this.toggle()))();
    });
  }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.bloom.resolution.set(w / 2, h / 2);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.loop();
  }

  private loop = () => {
    if (this.disposed || this.raf) return;
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = () => {
    this.raf = 0;
    if (this.disposed || !this.visible || document.hidden) return;
    const now = performance.now();
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    this.time += dt;
    const time = this.time;

    // open / close progress
    const dir = Math.sign(this.target - this.t);
    this.t = clamp01(this.t + dir * dt / 1.5);
    const lidP = dir >= 0 ? easeOutBack(clamp01(this.t / 0.75)) : ease(clamp01(this.t / 0.75));
    this.lid.rotation.x = -LID_OPEN * Math.min(lidP, 1.04);
    const lift = ease(clamp01((this.t - 0.3) / 0.7));

    // jewel: rises out of the cushion, then sways gently / follows drag
    const kind = this.product?.kind;
    const sunk = CUSHION_TOP - (kind === 'ring' ? 0.35 : 0.55);
    const raised = CUSHION_TOP + (kind === 'ring' ? 0.32 : kind === 'bracelet' ? 0.25 : 0.55);
    this.holder.position.y = sunk + (raised - sunk) * lift;
    if (!this.dragging) {
      this.yawV *= 0.94;
      this.yaw += this.yawV;
      this.yaw *= 0.985; // drift back to front
      this.pitch *= 0.97;
    }
    const sway = Math.sin(time * 0.6) * 0.32 * lift;
    const tilt = readTilt(dt); // phone tilt turns the piece a little: light slides across the stone
    this.holder.rotation.set(this.pitch * lift + tilt.y * 0.28 * lift, this.yaw + sway + tilt.x * 0.4 * lift, 0);

    // camera: from a high three-quarter view down to the jewel
    this.parallax.lerp(this.parallaxT, 0.06);
    const portrait = this.camera.aspect < 0.9;
    const far = portrait ? 1.0 / Math.max(0.55, this.camera.aspect) * 0.95 : 1;
    const closedPos = new THREE.Vector3(0, 5.4, 9.6).multiplyScalar(far);
    const openPos = new THREE.Vector3(0, 5.5, 5.2).multiplyScalar(portrait ? far * 0.9 : 1);
    const k = ease(this.t);
    this.camera.position.lerpVectors(closedPos, openPos, k);
    this.camera.position.x += this.parallax.x * 0.45;
    this.camera.position.y -= this.parallax.y * 0.25;
    const look = new THREE.Vector3(0, 0.9 + (raised + 0.7 - 0.9) * k, 0.15 * k);
    this.camera.lookAt(look);

    // glints only while the piece is out
    for (const g of this.glints) {
      g.life += dt;
      const p = clamp01(g.life / g.max);
      const a = g.life < 0 ? 0 : Math.sin(p * Math.PI);
      g.s.material.opacity = a * lift * 0.55;
      const wp = g.v.clone();
      g.stone.localToWorld(wp);
      g.s.position.copy(wp);
      const size = (0.06 + 0.13 * a) * (this.product?.kind === 'bracelet' ? 0.7 : 1);
      g.s.scale.setScalar(size);
      g.s.material.rotation = time * 0.4;
      if (g.life > g.max) this.reseed(g);
    }

    this.composer.render(dt);

    const animating = this.t !== this.target || lift > 0 || Math.abs(this.yawV) > 1e-4 || this.parallax.distanceTo(this.parallaxT) > 1e-3;
    if (animating) this.loop(); else this.last = 0;
  };
}
