import * as THREE from 'three';
import type { Metal, Stone } from '@/lib/catalog';

/**
 * A jewellery-photography lighting environment: a dark room with a few bright
 * softboxes and strip lights. Gold reflects the softboxes and diamonds break the
 * strips into sharp sparkles, the way they look under shop lighting.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer, wash = 0xd8c3a2): THREE.Texture {
  // A jewellery "light tent": bright, soft walls with a few dark cards and
  // strip lights. The dark cards give diamond facets their black/white contrast
  // and metal its depth; the strips make the sharp sparkles.
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6f6760).multiplyScalar(0.55), side: THREE.BackSide }),
  );
  scene.add(room);

  const panel = (w: number, h: number, pos: [number, number, number], intensity: number, color = 0xffffff) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  // soft key above and big front scrim
  panel(12, 6, [0, 12, 3], 3.2);
  panel(14, 6, [0, 2, 13], 1.8, 0xfff6ea);
  // side softboxes
  panel(3, 10, [-12, 2, 4], 2.6, 0xfff4e6);
  panel(3, 10, [12, 3, -3], 2.2);
  // dark cards — facet contrast
  panel(5, 9, [-9, 1, 9], 0.02, 0x000000);
  panel(4, 8, [10, 0, 7], 0.02, 0x000000);
  panel(9, 3, [0, -9, 6], 0.03, 0x000000);
  panel(3, 6, [2, 4, -12], 0.02, 0x000000);
  // strip lights for sparkle
  panel(0.35, 9, [-6, 6, -9], 12);
  panel(0.35, 9, [7, 5, 8], 10);
  panel(9, 0.3, [2, 9, -8], 10);
  panel(0.3, 7, [-3, 3, 11], 9);
  // small hot spots
  panel(0.9, 0.9, [4, 8, 6], 26, 0xfff6e0);
  panel(0.7, 0.7, [-5, 9, -4], 22);
  panel(0.6, 0.6, [9, 1, 2], 18);
  // a ring of small softboxes all around: each facet catches a different one
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const y = (i % 3) * 4 - 3;
    panel(1.6, 1.6, [Math.cos(a) * 11, y, Math.sin(a) * 11], i % 2 ? 4.5 : 2.5, i % 3 ? 0xffffff : 0xfff1dc);
  }
  // warm bounce from below
  panel(14, 14, [0, -13, 0], 0.6, wash);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(scene, 0.015).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return tex;
}

export const METAL_COLOR: Record<Metal, string> = {
  yellow: '#f5c66a',
  rose: '#f0ab92',
  white: '#e9eaee',
};

export function metalMaterial(metal: Metal): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: METAL_COLOR[metal],
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 0.95,
  });
}

export function setMetal(mat: THREE.MeshPhysicalMaterial, metal: Metal) {
  mat.color.set(METAL_COLOR[metal]);
}

const STONE_LOOK: Record<Stone, { color: string; att: string; dist: number; ior: number; disp: number }> = {
  diamond: { color: '#ffffff', att: '#ffffff', dist: 50, ior: 2.42, disp: 5 },
  emerald: { color: '#bff5d5', att: '#0d8a52', dist: 0.35, ior: 1.58, disp: 0.6 },
  sapphire: { color: '#c9d6ff', att: '#1d3fb8', dist: 0.3, ior: 1.77, disp: 0.8 },
  ruby: { color: '#ffd0d8', att: '#c3123e', dist: 0.3, ior: 1.77, disp: 0.8 },
};

// ---- diamonds ---------------------------------------------------------------

let studioCube: THREE.CubeTexture | null = null;

/**
 * A small "light tent" drawn on six canvases: soft grey walls, white softboxes,
 * black cards and thin strip lights. Canvas-based so every WebGL canvas on the
 * page can share it. The diamond shader bounces rays off this.
 */
export function diamondEnvCube(): THREE.CubeTexture {
  if (studioCube) return studioCube;
  const faces: HTMLCanvasElement[] = [];
  for (let f = 0; f < 6; f++) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    let seed = 17 + f * 101;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const grd = g.createLinearGradient(0, 0, 0, 256);
    const top = f === 2 ? '#f2eee8' : f === 3 ? '#6e665e' : '#c2b9ae';
    grd.addColorStop(0, top);
    grd.addColorStop(1, f === 2 ? '#d8d1c8' : '#8e857b');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    // dark cards
    g.fillStyle = '#070606';
    for (let i = 0; i < 4; i++) rr(rnd() * 220, rnd() * 220, 12 + rnd() * 34, 20 + rnd() * 60, 4);
    // softboxes
    g.shadowColor = 'rgba(255,255,255,0.9)';
    g.shadowBlur = 14;
    for (let i = 0; i < (f === 2 ? 8 : 6); i++) {
      g.fillStyle = i % 3 === 0 ? '#fff4e2' : '#ffffff';
      rr(rnd() * 210, rnd() * 210, 18 + rnd() * 60, 18 + rnd() * 60, 10);
    }
    // strip lights
    g.shadowBlur = 6;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 2; i++) {
      if (rnd() > 0.5) g.fillRect(rnd() * 240, 0, 5, 256); else g.fillRect(0, rnd() * 240, 256, 5);
    }
    g.shadowBlur = 0;
    faces.push(c);
  }
  studioCube = new THREE.CubeTexture(faces);
  studioCube.colorSpace = THREE.SRGBColorSpace;
  studioCube.needsUpdate = true;
  return studioCube;
}

const DIAMOND_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// Light enters through a facet, bounces off two pavilion facets inside the stone
// (worked out from which "slice" of the stone we are in) and comes back out,
// with red/green/blue taking slightly different paths (fire).
const DIAMOND_FRAG = /* glsl */ `
  uniform mat4 modelMatrix;
  uniform samplerCube envCube;
  uniform float uGain;
  varying vec3 vWorldPos;
  varying vec3 vLocal;
  vec3 env(vec3 d) { vec3 c = textureCube(envCube, d).rgb; return c * c; }
  vec3 facetN(float a, float tilt) { return normalize((modelMatrix * vec4(cos(a) * tilt, -0.62, sin(a) * tilt, 0.0)).xyz); }
  void main() {
    vec3 V = normalize(vWorldPos - cameraPosition);
    vec3 N = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
    if (dot(N, V) > 0.0) N = -N;
    float cosi = clamp(dot(-V, N), 0.0, 1.0);
    float fres = 0.17 + 0.83 * pow(1.0 - cosi, 5.0);
    vec3 refl = env(reflect(V, N));
    vec3 T = refract(V, N, 1.0 / 2.42);
    float seg = 6.2831853 / 16.0;
    float ang = atan(vLocal.z, vLocal.x);
    float s0 = floor(ang / seg);
    float a0 = (s0 + 0.5) * seg;
    float outer = step(0.55, length(vLocal.xz));
    vec3 d = reflect(T, facetN(a0, mix(0.5, 0.95, outer)));
    d = reflect(d, facetN(a0 + 3.14159 + seg * (mod(s0, 2.0) - 0.5), mix(0.95, 0.5, outer)));
    d = normalize(d);
    vec3 side = normalize(cross(d, N) + 1e-4);
    vec3 inner = vec3(env(d - side * 0.008).r, env(d).g, env(d + side * 0.008).b) * uGain;
    vec3 col = mix(inner, refl, fres);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function diamondMaterial(): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { envCube: { value: diamondEnvCube() }, uGain: { value: 1.22 } },
    vertexShader: DIAMOND_VERT,
    fragmentShader: DIAMOND_FRAG,
  });
  m.userData.isStone = true;
  return m;
}

/** Faceted gemstones: diamonds use the bounce shader, coloured stones real transmission. */
export function stoneMaterial(stone: Stone = 'diamond'): THREE.Material {
  if (stone === 'diamond') return diamondMaterial();
  const s = STONE_LOOK[stone];
  const m = new THREE.MeshPhysicalMaterial({
    color: s.color,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 1.2,
    ior: s.ior,
    dispersion: s.disp,
    attenuationColor: new THREE.Color(s.att),
    attenuationDistance: s.dist,
    specularIntensity: 1,
    envMapIntensity: 3,
    flatShading: true,
  });
  m.userData.isStone = true;
  return m;
}

/** True for any gemstone material (used to find stones for sparkles). */
export const isStoneMaterial = (m: THREE.Material) => m.userData?.isStone === true;

/** Fine fabric grain used as a bump map so velvet and satin have a real weave. */
export function fabricTexture(size = 256, seed = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  let s = seed * 9301;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) {
    const v = 110 + rnd() * 90;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

export function velvetMaterial(color = '#5c0f24', sheen = '#d9708a'): THREE.MeshPhysicalMaterial {
  const bump = fabricTexture(256, 3);
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.95,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(sheen),
    bumpMap: bump,
    bumpScale: 0.6,
    envMapIntensity: 0.55,
  });
}

export function satinMaterial(color = '#efe2d0'): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    sheen: 0.7,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color('#ffffff'),
    envMapIntensity: 0.7,
  });
}

/** Soft round shadow drawn under objects (cheaper and softer than shadow maps). */
export function contactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.75)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.35)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** Four-point star used for diamond glints. */
export function glintTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const glow = g.createRadialGradient(64, 64, 0, 64, 64, 30);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.3, 'rgba(255,250,235,0.5)');
  glow.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter';
  for (const [w, h] of [[64, 2.2], [2.2, 64]]) {
    const ray = g.createLinearGradient(64 - w, 64 - h, 64 + w, 64 + h);
    ray.addColorStop(0, 'rgba(255,255,255,0)');
    ray.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    ray.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = ray;
    g.fillRect(64 - w, 64 - h, w * 2, h * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
