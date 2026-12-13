import * as THREE from 'three';
import type { Metal, Product } from '@/lib/catalog';
import { buildJewel, disposeJewel } from './jewels';
import { createStudioEnvironment } from './materials';

/**
 * Renders a "studio photo" of a product on a transparent background.
 * Used by /dev/renders to produce the images in /public/renders.
 * Real product photography can replace these files at any time.
 */
export function createProductRenderer(size = 1200) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const env = createStudioEnvironment(renderer, 0xe6d3b5);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const pose: Record<Product['kind'], { rot: [number, number, number]; cam: [number, number, number]; look: [number, number, number]; fit: number }> = {
    ring: { rot: [0.35, -0.6, -0.12], cam: [0, 0.9, 6], look: [0, 0.35, 0], fit: 1 },
    studs: { rot: [0.15, 0, 0], cam: [0, 0.4, 5.4], look: [0, -0.05, 0], fit: 1 },
    drops: { rot: [0.1, 0.25, 0], cam: [0, 0.6, 6.2], look: [0, 0.65, 0], fit: 1 },
    pendant: { rot: [0.1, 0.2, 0], cam: [0, 0.8, 7.6], look: [0, 1.2, 0], fit: 1 },
    bracelet: { rot: [1.05, 0.3, 0], cam: [0, 0.4, 7.2], look: [0, 0, 0], fit: 1 },
  };

  function render(p: Product, metal: Metal = p.metal, type = 'image/webp', quality = 0.92): string {
    const scene = new THREE.Scene();
    scene.environment = env;
    const key = new THREE.DirectionalLight('#fff4e4', 1.2);
    key.position.set(-3, 5, 4);
    scene.add(key, new THREE.AmbientLight('#ffffff', 0.2));
    const j = buildJewel(p, metal);
    const pz = pose[p.kind];
    j.rotation.set(...pz.rot);
    scene.add(j);
    camera.position.set(...pz.cam);
    camera.lookAt(new THREE.Vector3(...pz.look));
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL(type, quality);
    disposeJewel(j);
    return url;
  }

  return { render, dispose: () => { renderer.dispose(); env.dispose(); } };
}

// ---------------------------------------------------------------------------
// "Every piece, understood": frames of a solitaire assembling from its parts.
// Frame 0 = exploded, last frame = finished ring. Used by the scroll film.

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0→1 inside [a,b] with a soft start and a soft landing (smootherstep). */
const win = (t: number, a: number, b: number) => {
  const k = clamp01((t - a) / (b - a));
  return k * k * k * (k * (k * 6 - 15) + 10);
};
/** like win, but lands with a tiny settle, the way a part drops into a setting. */
const settle = (t: number, a: number, b: number, c = 0.6) => {
  const k = clamp01((t - a) / (b - a));
  const x = k - 1; // c = overshoot amount (keep small)
  return 1 + (c + 1) * x * x * x + c * x * x;
};

export function renderAssemblyFrames(p: Product, count: number, size: number, bg: string): string[] {
  // render 1.5x larger, then scale down: thin claws and pave stay crisp, no stair-steps
  const SS = 1.5;
  const big = Math.round(size * SS);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(big, big, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingQuality = 'high';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.environment = createStudioEnvironment(renderer, 0xe6d3b5);
  const key = new THREE.DirectionalLight('#fff4e4', 1.0);
  key.position.set(-3, 5, 4);
  scene.add(key, new THREE.AmbientLight('#ffffff', 0.2));

  // soft floor shadow: faint while the parts float, denser once the ring is whole
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  grd.addColorStop(0, 'rgba(80,58,32,0.42)');
  grd.addColorStop(0.45, 'rgba(80,58,32,0.16)');
  grd.addColorStop(1, 'rgba(80,58,32,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.45;
  scene.add(shadow);

  const j = buildJewel(p, p.metal);
  const pivot = new THREE.Group();
  pivot.add(j);
  scene.add(pivot);

  // identify parts (see buildRing): band, head → stone, setting (gallery + claws), shoulders
  const band = j.children[0];
  const head = j.children[1] as THREE.Group;
  const stone = head.children[0];
  const setting = head.children[1] as THREE.Group;
  const gallery = setting.children[0];
  const claws = setting.children.slice(1);
  const shoulders = head.children.slice(2, 4);
  const base = new Map<THREE.Object3D, THREE.Vector3>();
  [band, stone, gallery, ...claws, ...shoulders].forEach((o) => base.set(o, o.position.clone()));

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const v = new THREE.Vector3();
  const frames: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // overlapping windows: something is always moving, nothing waits in a queue
    const bandK = settle(t, 0.0, 0.3, 0.4);
    const shK = settle(t, 0.1, 0.4, 0.5);
    const galK = settle(t, 0.2, 0.5, 0.5);
    const clawUp = settle(t, 0.28, 0.6, 0.4);
    const stoneK = settle(t, 0.46, 0.8, 0.25);
    const clawClose = win(t, 0.74, 0.92);

    band.position.copy(base.get(band)!).add(v.set(0, -0.35 * (1 - bandK), 0));
    band.rotation.y = (1 - bandK) * 0.8;
    shoulders.forEach((s, k) => s.position.copy(base.get(s)!).add(v.set((k ? 1 : -1) * 0.5 * (1 - shK), 0.35 * (1 - shK), 0)));
    gallery.position.copy(base.get(gallery)!).add(v.set(0, 0.5 * (1 - galK), 0));
    claws.forEach((cl) => {
      cl.position.copy(base.get(cl)!).add(v.set(0, 0.9 * (1 - clawUp), 0));
      const spread = 1 + 0.35 * (1 - clawClose); // claws open, then close around the stone
      cl.scale.set(spread, 1, spread);
    });
    stone.position.copy(base.get(stone)!).add(v.set(0, 1.55 * (1 - stoneK), 0));
    stone.rotation.y = (1 - win(t, 0.46, 0.84)) * 2.4;

    // one continuous, slowly easing turn for the whole film (never stops dead),
    // plus a gentle tilt and a slow camera push-in, like a turntable on a slider
    const turn = win(t, 0, 1);
    pivot.rotation.set(0.24 + 0.12 * (1 - turn), -1.2 + 1.15 * turn + 0.08 * Math.sin(t * Math.PI), -0.04);
    const pull = win(t, 0.25, 1);
    camera.position.set(0.25 * Math.sin(t * Math.PI * 0.9), 0.95 - 0.1 * pull, 11.1 - 3.8 * pull);
    camera.lookAt(0, 0.4 + 0.75 * (1 - pull), 0);

    const whole = win(t, 0.3, 0.9);
    shadowMat.opacity = 0.45 + 0.55 * whole;
    shadow.scale.setScalar(1.25 - 0.25 * whole);

    renderer.render(scene, camera);
    octx.drawImage(renderer.domElement, 0, 0, size, size);
    frames.push(out.toDataURL('image/webp', 0.8));
  }
  disposeJewel(j);
  renderer.dispose();
  return frames;
}
