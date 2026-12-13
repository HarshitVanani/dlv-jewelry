import * as THREE from 'three';
import { startTilt, readTilt } from './tilt';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Metal, Product } from '@/lib/catalog';
import { buildJewel, disposeJewel, type Jewel } from './jewels';
import { createStudioEnvironment, satinMaterial, contactShadowTexture, glintTexture, setMetal } from './materials';

/**
 * Turntable for the custom ring builder. The ring sits on cream satin under
 * studio light and turns slowly; drag to look around it, use the close-up button
 * to inspect the stone. Every change of specification rebuilds the ring.
 */
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class ConfiguratorStage {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  private holder = new THREE.Group();
  private jewel: Jewel | null = null;
  private outgoing: { j: Jewel; t: number } | null = null;
  private pop = 1;
  private glints: { s: THREE.Sprite; v: THREE.Vector3; life: number; max: number; stone: THREE.Mesh }[] = [];
  private glintTex = glintTexture();
  private yaw = -0.5; private yawV = 0.004; private pitch = 0.0;
  private dragging = false; private lastX = 0; private lastY = 0; private idle = 0;
  private zoom = 0; private zoomT = 0;
  private raf = 0; private last = 0; private time = 0; private visible = true; private disposed = false;
  private io: IntersectionObserver; private ro: ResizeObserver;
  private reduced: boolean;
  private stopTilt = startTilt();
  private engraving = '';
  private engraveMesh: THREE.Object3D | null = null;
  private showInside = 0; private showInsideT = 0;

  constructor(host: HTMLElement) {
    this.host = host;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = matchMedia('(max-width: 820px)').matches || matchMedia('(pointer: coarse)').matches;
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.6 : 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    Object.assign(r.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'pan-y', cursor: 'grab' });
    host.appendChild(r.domElement);
    this.renderer = r;

    const bg = new THREE.Color('#ede3d5');
    this.scene.background = bg;
    this.scene.fog = new THREE.Fog(bg, 9, 20);
    this.scene.environment = createStudioEnvironment(r, 0xe6d3b5);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 64), satinMaterial('#e9dfd0'));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    this.scene.add(floor);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 2.4),
      new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, opacity: 0.45, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.24;
    this.scene.add(shadow);

    const key = new THREE.DirectionalLight('#fff3e2', 1.4);
    key.position.set(-3, 6, 4);
    this.scene.add(key, new THREE.AmbientLight('#ffffff', 0.2));
    this.scene.add(this.holder);

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.1, 0.3, 1.3);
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

  /** Rebuild the ring for a new specification. */
  setProduct(p: Product, metal: Metal) {
    if (this.jewel) this.outgoing = { j: this.jewel, t: 0 };
    const j = buildJewel(p, metal);
    j.scale.setScalar(0.9);
    this.jewel = j;
    this.holder.add(j);
    this.applyEngraving();
    this.pop = 0;
    this.glints.forEach((g) => this.scene.remove(g.s));
    this.glints = [];
    const stones = j.userData.stones;
    for (let i = 0; i < Math.min(3, Math.max(1, Math.round(stones.length / 6))); i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glintTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
      this.scene.add(s);
      const g = { s, v: new THREE.Vector3(), life: 0, max: 1, stone: stones[0] };
      this.reseed(g);
      this.glints.push(g);
    }
    this.loop();
  }

  setMetal(m: Metal) { if (this.jewel) setMetal(this.jewel.userData.metal, m); this.loop(); }

  /** Text engraved inside the band. Turns the ring for a moment so it can be read. */
  setEngraving(text: string) {
    const changed = text !== this.engraving;
    this.engraving = text;
    this.applyEngraving();
    if (changed && text) { this.showInsideT = 1; this.idle = 0; this.yawV = 0; }
    this.loop();
  }

  private applyEngraving() {
    if (this.engraveMesh) {
      this.engraveMesh.parent?.remove(this.engraveMesh);
      this.engraveMesh.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); const mat = m.material as THREE.MeshPhysicalMaterial; mat.alphaMap?.dispose(); mat.dispose(); } });
      this.engraveMesh = null;
    }
    const text = this.engraving.trim();
    if (!text || !this.jewel) return;
    // text drawn on a strip that wraps the inside of the band (inner radius 0.925)
    const W = 2048, H = 96;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.translate(0, H); g.scale(1, -1); // seen from inside the ring and upside down, so flip it
    g.fillStyle = '#fff';
    g.font = 'italic 600 64px "Cormorant Garamond", Georgia, "Times New Roman", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, W / 2, H / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    const metal = this.jewel.userData.metal;
    const mat = new THREE.MeshPhysicalMaterial({
      color: metal.color.clone().multiplyScalar(0.3), metalness: 1, roughness: 0.8,
      alphaMap: tex, transparent: true, side: THREE.BackSide, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: 0.6,
    });
    const strip = new THREE.Mesh(new THREE.CylinderGeometry(0.921, 0.921, 0.15, 160, 1, true), mat);
    strip.rotation.x = Math.PI / 2;
    const g2 = new THREE.Group();
    g2.rotation.z = Math.PI; // centre of the text at the bottom of the band, facing up into the ring
    g2.add(strip);
    this.jewel.add(g2);
    this.engraveMesh = g2;
  }

  /** Toggle a close-up on the centre stone. Returns the new state. */
  toggleZoom() { this.zoomT = this.zoomT ? 0 : 1; this.loop(); return this.zoomT === 1; }

  dispose() {
    this.stopTilt();
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.io.disconnect(); this.ro.disconnect();
    if (this.jewel) disposeJewel(this.jewel);
    if (this.outgoing) disposeJewel(this.outgoing.j);
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private reseed(g: (typeof this.glints)[number]) {
    const stones = this.jewel?.userData.stones;
    if (!stones?.length) return;
    g.stone = Math.random() < 0.7 ? stones[0] : stones[Math.floor(Math.random() * stones.length)];
    const pos = g.stone.geometry.attributes.position as THREE.BufferAttribute;
    let i = 0, n = 0;
    do { i = Math.floor(Math.random() * pos.count); n++; } while (pos.getY(i) < 0.05 && n < 20);
    g.v.fromBufferAttribute(pos, i);
    g.max = 0.5 + Math.random() * 0.8;
    g.life = -Math.random() * 1.5;
  }

  private bindPointer() {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => { this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY; el.style.cursor = 'grabbing'; });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
      this.lastX = e.clientX; this.lastY = e.clientY;
      this.yaw += dx * 0.011;
      this.yawV = dx * 0.011;
      this.pitch = Math.max(-0.5, Math.min(0.75, this.pitch + dy * 0.005));
      this.idle = 0;
      this.loop();
    });
    window.addEventListener('pointerup', () => { if (this.dragging) { this.dragging = false; el.style.cursor = 'grab'; } });
    el.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      this.zoomT = clamp01(this.zoomT - e.deltaY * 0.004);
      this.loop();
    }, { passive: false });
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

  private loop = () => { if (!this.disposed && !this.raf) this.raf = requestAnimationFrame(this.frame); };

  private frame = () => {
    this.raf = 0;
    if (this.disposed || !this.visible || document.hidden) { this.last = 0; return; }
    const now = performance.now();
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    this.time += dt;

    // turntable: slow auto-turn when idle, inertia after a drag
    this.idle += dt;
    if (!this.dragging) {
      const auto = this.reduced ? 0 : 0.0045 * clamp01((this.idle - 1.5) / 1.5);
      this.yawV += (auto - this.yawV) * 0.04;
      this.yaw += this.yawV;
    }
    const tilt = readTilt(dt); // phone tilt turns the ring a little: light slides across the stone
    // after typing an engraving: face the ring to the camera and tip it back to show inside
    if (this.showInsideT && !this.dragging) { this.showInsideT = Math.max(0, this.showInsideT - dt / 4.5); }
    this.showInside += ((this.showInsideT > 0 ? 1 : 0) - this.showInside) * 0.06;
    const si = ease(clamp01(this.showInside));
    if (si > 0.01 && !this.dragging) this.yaw += (Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2 - this.yaw) * 0.08 * si;
    this.holder.rotation.set(0.12 + this.pitch * (1 - si) + tilt.y * 0.28 + si * 0.5, this.yaw + tilt.x * 0.4, -0.05);

    // spec change: old ring dips away, new ring pops in
    if (this.outgoing) {
      this.outgoing.t += dt / 0.35;
      const k = clamp01(this.outgoing.t);
      this.outgoing.j.scale.setScalar(0.9 * (1 - 0.25 * k));
      this.outgoing.j.visible = k < 1;
      if (k >= 1) { this.holder.remove(this.outgoing.j); disposeJewel(this.outgoing.j); this.outgoing = null; }
    }
    if (this.jewel && this.pop < 1) {
      this.pop = clamp01(this.pop + dt / 0.5);
      const p = this.pop;
      const s = 0.9 * (0.82 + 0.18 * (1 + 0.12 * Math.sin(p * Math.PI)) * ease(p));
      this.jewel.scale.setScalar(this.outgoing ? s * 0.98 : s);
      this.jewel.visible = !this.outgoing || this.outgoing.t > 0.5;
    }

    // camera: full view or close-up on the stone
    this.zoom += (this.zoomT - this.zoom) * 0.08;
    const z = ease(clamp01(this.zoom));
    const portrait = this.camera.aspect < 0.85;
    const dist = (portrait ? 9.2 : 7.9) * (1 - z * 0.55) * (1 - si * 0.32);
    // a three-quarter view from above, so the stone's face is visible;
    // while showing an engraving, move in on the inside of the band
    this.camera.position.set(0, (3.1 - z * 0.6) * (1 - si * 0.25), dist);
    this.camera.lookAt(0, (0.15 + z * 0.95) * (1 - si) - si * 0.3, 0);

    // sparkles
    for (const g of this.glints) {
      g.life += dt;
      const p = clamp01(g.life / g.max);
      const a = g.life < 0 ? 0 : Math.sin(p * Math.PI);
      g.s.material.opacity = a * clamp01(this.pop * 2 - 0.6) * 0.55;
      const wp = g.v.clone();
      g.stone.localToWorld(wp);
      g.s.position.copy(wp);
      g.s.scale.setScalar((0.06 + 0.14 * a) * (1 - z * 0.35));
      g.s.material.rotation = this.time * 0.5;
      if (g.life > g.max) this.reseed(g);
    }

    this.composer.render(dt);
    this.loop();
  };
}
