import * as THREE from 'three';
import type { Product, Shape, Metal, Stone } from '@/lib/catalog';
import { metalMaterial, stoneMaterial, isStoneMaterial } from './materials';

/**
 * Procedural 3D jewellery. Each builder returns a Group whose userData holds the
 * shared metal material (so metal colour can be switched live) and the stone
 * meshes (used to place sparkles).
 */

export interface Jewel extends THREE.Group {
  userData: {
    metal: THREE.MeshPhysicalMaterial;
    stones: THREE.Mesh[];
    kind: Product['kind'];
  };
}

// ---- gem cutting ----------------------------------------------------------

type Profile = [number, number][];
// [radius, height] from culet up to table; girdle sits at height 0, radius 1.
const BRILLIANT: Profile = [[0.001, -0.86], [0.55, -0.42], [1, 0], [1, 0.035], [0.8, 0.19], [0.57, 0.32], [0.001, 0.32]];
const STEP: Profile = [[0.001, -0.62], [0.5, -0.36], [1, 0], [1, 0.04], [0.86, 0.14], [0.72, 0.22], [0.001, 0.22]];
const PRINCESS: Profile = [[0.001, -0.75], [1, 0], [1, 0.04], [0.82, 0.2], [0.001, 0.2]];

const gemCache = new Map<string, THREE.BufferGeometry>();

/** A faceted stone with its girdle at y=0 and table facing +y, radius 1. */
export function gemGeometry(shape: Shape): THREE.BufferGeometry {
  const cached = gemCache.get(shape);
  if (cached) return cached;
  let profile = BRILLIANT;
  let segs = 16;
  let phi = Math.PI / 16;
  if (shape === 'emerald') { profile = STEP; segs = 8; phi = Math.PI / 8; }
  if (shape === 'princess') { profile = PRINCESS; segs = 4; phi = Math.PI / 4; }
  if (shape === 'radiant') { segs = 8; phi = Math.PI / 8; }
  const pts = profile.map(([r, h]) => new THREE.Vector2(r, h));
  let g: THREE.BufferGeometry = new THREE.LatheGeometry(pts, segs, phi);
  g = g.toNonIndexed();
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let z = pos.getZ(i);
    if (shape === 'oval') z *= 1.38;
    if (shape === 'emerald') { z *= 1.42; x *= 1.0; }
    if (shape === 'princess') { x *= 1.15; z *= 1.15; }
    if (shape === 'radiant') { x *= 1.02; z *= 1.3; }
    if (shape === 'pear') {
      if (z > 0) {
        const k = z; // 0..1
        z = k * 1.6;
        x *= 1 - 0.62 * Math.pow(k, 1.6);
      } else {
        z *= 0.95;
      }
    }
    pos.setXYZ(i, x, pos.getY(i), z);
  }
  g.computeVertexNormals();
  gemCache.set(shape, g);
  return g;
}

function gem(shape: Shape, r: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(gemGeometry(shape), mat);
  m.scale.setScalar(r);
  return m;
}

// ---- small metal helpers --------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, tip = true): THREE.Group {
  const grp = new THREE.Group();
  const len = a.distanceTo(b);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, len, 10), mat);
  cyl.position.copy(a).add(b).multiplyScalar(0.5);
  cyl.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  grp.add(cyl);
  if (tip) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 12, 10), mat);
    s.position.copy(b);
    grp.add(s);
  }
  return grp;
}

function ringTorus(radius: number, tube: number, mat: THREE.Material, seg = 48): THREE.Mesh {
  return new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, seg), mat);
}

/** Claws + gallery holding a stone whose girdle is at y=0, table up. */
function setting(shape: Shape, r: number, mat: THREE.Material, claws = 4, depth = 0.55): THREE.Group {
  const g = new THREE.Group();
  const sx = shape === 'emerald' ? 1 : shape === 'oval' ? 1 : 1;
  const sz = shape === 'emerald' ? 1.42 : shape === 'radiant' ? 1.3 : shape === 'oval' ? 1.38 : shape === 'pear' ? 1.25 : 1;
  const gallery = ringTorus(r * 0.62, r * 0.07, mat, 32);
  gallery.rotation.x = Math.PI / 2;
  gallery.scale.set(sx, sz, 1);
  gallery.position.y = -r * depth * 0.7;
  g.add(gallery);
  const angles = shape === 'pear'
    ? [Math.PI / 2, Math.PI * 1.15, Math.PI * 1.85]
    : shape === 'emerald' || shape === 'princess' || shape === 'radiant'
      ? [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]
      : Array.from({ length: claws }, (_, i) => (i * 2 * Math.PI) / claws + Math.PI / claws);
  for (const a of angles) {
    let ex = Math.cos(a) * sx;
    let ez = Math.sin(a) * sz;
    if (shape === 'princess') { ex *= 1.3; ez *= 1.3; }
    if (shape === 'emerald') { ex *= 1.05; ez *= 1.02; }
    if (shape === 'pear' && a === Math.PI / 2) ez = 1.6;
    const base = new THREE.Vector3(ex * r * 0.45, -r * depth, ez * r * 0.45);
    const top = new THREE.Vector3(ex * r * 0.98, r * 0.16, ez * r * 0.98);
    g.add(rod(base, top, r * 0.075, mat));
  }
  return g;
}

function pushStones(group: Jewel, root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && isStoneMaterial(m.material as THREE.Material)) group.userData.stones.push(m);
  });
}

function newJewel(kind: Product['kind'], metal: Metal): Jewel {
  const j = new THREE.Group() as Jewel;
  j.userData = { metal: metalMaterial(metal), stones: [], kind };
  return j;
}


// ---- plain gold / small-stone variants (pieces imported from a stock sheet) --

/** No diamonds at all. */
const isPlain = (p: Product) => !(p.stoneCarat > 0);
/** Only tiny accent stones, no centre stone worth drawing as one. */
const isCentreless = (p: Product) => isPlain(p) || (p.stoneCarat < 0.2 && p.stoneCount > 1 && !p.opts?.halo);

function plainRing(p: Product, metal: Metal): Jewel {
  const j = newJewel('ring', metal);
  const M = j.userData.metal;
  const R = 1;
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.1, 32, 180), M);
  band.scale.z = 2.1;
  j.add(band);
  if (p.stoneCount > 0) {
    // a short pavé bar across the top of the band
    const SD = stoneMaterial('diamond');
    const n = Math.min(14, p.stoneCount);
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (i - (n - 1) / 2) * 0.075;
      const s = gem('round', 0.045, SD);
      s.position.set(Math.cos(a) * (R + 0.1), Math.sin(a) * (R + 0.1), 0);
      s.lookAt(s.position.clone().multiplyScalar(2));
      s.rotateX(Math.PI / 2);
      j.add(s);
    }
  }
  pushStones(j, j);
  return j;
}

function plainStuds(p: Product, metal: Metal): Jewel {
  const j = newJewel('studs', metal);
  const M = j.userData.metal;
  const tear = p.shape === 'pear';
  for (const x of [-0.62, 0.62]) {
    const e = new THREE.Group();
    // a polished dome (or teardrop) facing the viewer
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(t) * 0.38, Math.cos(t) * 0.22)); }
    const dome = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 48), M);
    if (tear) dome.scale.set(1, 1, 1.7);
    e.add(dome);
    if (p.stoneCount > 0) {
      const SD = stoneMaterial('diamond');
      const c = gem('round', 0.12, SD);
      c.position.y = 0.2;
      e.add(c);
    }
    e.add(rod(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.5, 0), 0.035, M, false));
    e.rotation.x = Math.PI / 2 - 0.15;
    e.position.x = x;
    j.add(e);
  }
  pushStones(j, j);
  return j;
}

function hoops(p: Product, metal: Metal): Jewel {
  const j = newJewel('drops', metal);
  const M = j.userData.metal;
  for (const x of [-0.6, 0.6]) {
    const e = new THREE.Group();
    // hoop hanging from the lobe: its top sits at y = 0.9, like the drop's top stone
    const r = 0.55;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 24, 96), M);
    hoop.position.y = 0.9 - r;
    hoop.rotation.y = Math.PI / 2 * 0.15;
    e.add(hoop);
    if (p.stoneCount > 0) {
      const SD = stoneMaterial('diamond');
      const n = Math.min(16, p.stoneCount);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.16;
        const s = gem('round', 0.05, SD);
        s.position.set(Math.cos(a) * r, 0.9 - r + Math.sin(a) * r, 0.08);
        s.rotation.x = Math.PI / 2;
        e.add(s);
      }
    }
    e.position.x = x;
    j.add(e);
  }
  pushStones(j, j);
  return j;
}

function plainPendant(p: Product, metal: Metal): Jewel {
  const j = newJewel('pendant', metal);
  const M = j.userData.metal;
  // a small gold bar or plaque, with its accent stones in a grid
  const w = 0.42, h = 0.9;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), M);
  j.add(plaque);
  if (p.stoneCount > 0) {
    const SD = stoneMaterial('diamond');
    const n = Math.min(12, p.stoneCount);
    const cols = n > 5 ? 2 : 1, rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const c = i % cols, rr = Math.floor(i / cols);
      const s = gem('round', 0.075, SD);
      s.position.set(cols === 2 ? (c ? 0.1 : -0.1) : 0, h / 2 - 0.12 - rr * ((h - 0.24) / Math.max(1, rows - 1)), 0.075);
      s.rotation.x = Math.PI / 2;
      j.add(s);
    }
  }
  const topY = h / 2;
  const bail = ringTorus(0.1, 0.032, M, 24);
  bail.rotation.y = Math.PI / 2;
  bail.position.y = topY + 0.14;
  j.add(bail);
  const linkGeo = new THREE.TorusGeometry(0.03, 0.009, 6, 12);
  for (const sgn of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, topY + 0.22, 0), new THREE.Vector3(sgn * 0.35, topY + 0.66, -0.1), new THREE.Vector3(sgn * 0.9, topY + 1.66, -0.3), new THREE.Vector3(sgn * 1.2, topY + 2.86, -0.5),
    ]);
    const n = 70;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const l = new THREE.Mesh(linkGeo, M);
      l.position.copy(c.getPoint(t));
      l.lookAt(c.getPoint(Math.min(1, t + 0.01)));
      l.rotateY(Math.PI / 2);
      if (i % 2) l.rotateX(Math.PI / 2);
      l.userData.chain = true;
      j.add(l);
    }
  }
  pushStones(j, j);
  return j;
}

function bangle(p: Product, metal: Metal): Jewel {
  const j = newJewel('bracelet', metal);
  const M = j.userData.metal;
  // a rigid round bangle, same size as the tennis line (rx 1.45, rz 1.05)
  const b = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.11, 24, 160), M);
  b.rotation.x = Math.PI / 2;
  b.scale.set(1.12, 0.81, 1.25);
  j.add(b);
  pushStones(j, j);
  return j;
}

// ---- pieces ---------------------------------------------------------------

function buildRing(p: Product, metal: Metal): Jewel {
  const j = newJewel('ring', metal);
  const M = j.userData.metal;
  const S = stoneMaterial(p.opts?.centre ?? 'diamond');
  const R = 1;
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.075, 28, 180), M);
  band.scale.z = 1.6;
  j.add(band);

  const r = (p.opts?.halo ? 0.3 : p.shape === 'emerald' || p.shape === 'radiant' ? 0.3 : 0.37) * (p.opts?.stoneScale ?? 1);
  const head = new THREE.Group();
  const girdleY = R + 0.2 + r * 0.3;
  head.position.y = girdleY;
  const stone = gem(p.shape, r, S);
  if (p.shape === 'pear' || p.shape === 'oval' || p.shape === 'emerald' || p.shape === 'radiant') stone.rotation.y = Math.PI / 2; // long axis along finger? keep facing viewer
  head.add(stone);
  const set = setting(p.shape, r, M, p.shape === 'round' && !p.opts?.halo ? 6 : 4);
  if (stone.rotation.y) set.rotation.y = stone.rotation.y;
  head.add(set);
  // shoulders joining head to band
  for (const sgn of [-1, 1]) {
    head.add(rod(new THREE.Vector3(sgn * 0.32, R - girdleY + 0.02, 0), new THREE.Vector3(sgn * r * 0.4, -r * 0.42, 0), 0.05, M, false));
  }

  if (p.opts?.halo) {
    const hr = r * 1.3;
    const halo = ringTorus(hr, 0.05, M, 64);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.02;
    head.add(halo);
    const SD = stoneMaterial('diamond');
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const s = gem('round', 0.075, SD);
      s.position.set(Math.cos(a) * hr, 0.03, Math.sin(a) * hr);
      head.add(s);
    }
  }
  if (p.opts?.sides) {
    const SD = stoneMaterial('diamond');
    for (const sgn of [-1, 1]) {
      const s = gem('round', 0.16, SD);
      s.position.set(sgn * r * 1.5, -0.06, 0);
      s.rotation.z = -sgn * 0.25;
      head.add(s);
      const st = setting('round', 0.16, M, 4, 0.5);
      st.position.copy(s.position);
      st.rotation.z = s.rotation.z;
      head.add(st);
    }
  }
  j.add(head);

  if (p.opts?.pave) {
    const SD = stoneMaterial('diamond');
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI / 2 + side * (0.42 + i * 0.13);
        const s = gem('round', 0.048, SD);
        s.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.115);
        s.rotation.x = Math.PI / 2;
        j.add(s);
      }
    }
  }
  pushStones(j, j);
  return j;
}

function buildStuds(p: Product, metal: Metal): Jewel {
  const j = newJewel('studs', metal);
  const M = j.userData.metal;
  const S = stoneMaterial();
  for (const x of [-0.62, 0.62]) {
    const e = new THREE.Group();
    const ring = p.opts?.halo || p.opts?.flower;
    const r = (p.shape === 'princess' ? 0.34 : 0.4) * (ring ? 0.62 : 1);
    e.add(gem(p.shape, r, S));
    e.add(setting(p.shape, r, M, 4, 0.6));
    if (ring) {
      // halo: a band of small stones; cluster: six petals around the centre
      const n = p.opts?.halo ? 14 : 6, rr = p.opts?.halo ? r * 1.38 : r * 1.75, sr = p.opts?.halo ? 0.07 : 0.15;
      if (p.opts?.halo) { const t = ringTorus(rr, 0.04, M, 48); t.rotation.x = Math.PI / 2; e.add(t); }
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const st = gem('round', sr, S);
        st.position.set(Math.cos(a) * rr, 0.02, Math.sin(a) * rr);
        e.add(st);
      }
    }
    const post = rod(new THREE.Vector3(0, -r * 0.5, 0), new THREE.Vector3(0, -r * 2.2, 0), 0.035, M, false);
    e.add(post);
    e.rotation.x = Math.PI / 2 - 0.15; // table faces the viewer
    e.position.x = x;
    j.add(e);
  }
  pushStones(j, j);
  return j;
}

function buildDrops(p: Product, metal: Metal): Jewel {
  const j = newJewel('drops', metal);
  const M = j.userData.metal;
  const S = stoneMaterial();
  for (const x of [-0.6, 0.6]) {
    const e = new THREE.Group();
    // small round top stone in a bezel
    const top = gem('round', 0.15, S);
    top.rotation.x = Math.PI / 2;
    top.position.y = 0.9;
    e.add(top);
    const bezel = ringTorus(0.155, 0.03, M, 28);
    bezel.position.y = 0.9;
    e.add(bezel);
    e.add(rod(new THREE.Vector3(0, 0.74, 0), new THREE.Vector3(0, 0.42, 0), 0.025, M, false));
    // drop stone
    const r = p.shape === 'emerald' ? 0.26 : 0.3;
    const drop = new THREE.Group();
    const dg = gem(p.shape, r, S);
    const ds = setting(p.shape, r, M, 4, 0.5);
    if (p.shape === 'pear') { dg.rotation.y = Math.PI; ds.rotation.y = Math.PI; } // point upward
    drop.add(dg, ds);
    drop.rotation.x = Math.PI / 2; // table faces the viewer
    drop.position.y = p.shape === 'pear' ? -0.05 : 0.05;
    e.add(drop);
    // hook
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.05, 0), new THREE.Vector3(0, 1.35, -0.05), new THREE.Vector3(0.12, 1.55, -0.2), new THREE.Vector3(0.22, 1.45, -0.42), new THREE.Vector3(0.2, 1.1, -0.5),
    ]);
    e.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.022, 8), M));
    e.position.x = x;
    j.add(e);
  }
  pushStones(j, j);
  return j;
}

function buildPendant(p: Product, metal: Metal): Jewel {
  const j = newJewel('pendant', metal);
  const M = j.userData.metal;
  const S = stoneMaterial(p.opts?.centre ?? 'diamond');
  const face = new THREE.Group();
  face.rotation.x = Math.PI / 2; // table faces the viewer
  if (p.opts?.flower) {
    face.add(gem('round', 0.2, S));
    face.add(setting('round', 0.2, M, 4, 0.5));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const s = gem('round', 0.2, S);
      s.position.set(Math.cos(a) * 0.42, -0.04, Math.sin(a) * 0.42);
      face.add(s);
      const st = setting('round', 0.2, M, 4, 0.45);
      st.position.copy(s.position);
      face.add(st);
    }
  } else {
    const r = p.opts?.halo ? 0.32 : 0.4;
    const stone = gem(p.shape, r, S);
    if (p.shape === 'pear') stone.rotation.y = Math.PI; // point up
    face.add(stone);
    const set = setting(p.shape, r, M, 4, 0.55);
    set.rotation.y = stone.rotation.y;
    face.add(set);
    if (p.opts?.halo) {
      const hr = r * 1.32;
      const halo = ringTorus(hr, 0.055, M, 64);
      halo.rotation.x = Math.PI / 2;
      face.add(halo);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const s = gem('round', 0.085, stoneMaterial());
        s.position.set(Math.cos(a) * hr, 0.03, Math.sin(a) * hr);
        face.add(s);
      }
    }
  }
  j.add(face);
  const topY = p.opts?.flower ? 0.68 : p.shape === 'pear' ? 0.72 : p.opts?.halo ? 0.6 : 0.62;
  const bail = ringTorus(0.1, 0.032, M, 24);
  bail.rotation.y = Math.PI / 2;
  bail.position.y = topY + 0.08;
  j.add(bail);
  j.add(rod(new THREE.Vector3(0, topY - 0.12, 0), new THREE.Vector3(0, topY, 0), 0.03, M, false));
  // chain: two sweeping curves made of tiny links
  const linkGeo = new THREE.TorusGeometry(0.03, 0.009, 6, 12);
  for (const sgn of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, topY + 0.16, 0), new THREE.Vector3(sgn * 0.35, topY + 0.6, -0.1), new THREE.Vector3(sgn * 0.9, topY + 1.6, -0.3), new THREE.Vector3(sgn * 1.2, topY + 2.8, -0.5),
    ]);
    const n = 70;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const l = new THREE.Mesh(linkGeo, M);
      l.position.copy(c.getPoint(t));
      l.lookAt(c.getPoint(Math.min(1, t + 0.01)).add(new THREE.Vector3(0, 0, 0)));
      l.rotateY(Math.PI / 2);
      if (i % 2) l.rotateX(Math.PI / 2);
      l.userData.chain = true;
      j.add(l);
    }
  }
  pushStones(j, j);
  return j;
}

function buildBracelet(p: Product, metal: Metal): Jewel {
  const j = newJewel('bracelet', metal);
  const M = j.userData.metal;
  const SD = stoneMaterial();
  const SA = p.opts?.accent ? stoneMaterial(p.opts.accent) : SD;
  const n = 26;
  const rx = 1.45, rz = 1.05;
  const cupGeo = new THREE.CylinderGeometry(0.13, 0.1, 0.12, 16);
  const ring = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
    const cell = new THREE.Group();
    cell.position.set(x, 0, z);
    // face outward and slightly up
    cell.lookAt(x * 2, 0.6, z * 2);
    cell.rotateX(Math.PI / 2);
    const cup = new THREE.Mesh(cupGeo, M);
    cup.position.y = -0.07;
    cell.add(cup);
    const accent = p.opts?.accent && i % 3 === 0;
    cell.add(gem('round', 0.11, accent ? SA : SD));
    for (let k = 0; k < 4; k++) {
      const b = (k / 4) * Math.PI * 2 + Math.PI / 4;
      cell.add(rod(new THREE.Vector3(Math.cos(b) * 0.1, -0.05, Math.sin(b) * 0.1), new THREE.Vector3(Math.cos(b) * 0.115, 0.03, Math.sin(b) * 0.115), 0.016, M));
    }
    ring.add(cell);
  }
  // clasp
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.3), M);
  clasp.position.set(rx + 0.02, -0.02, 0);
  ring.add(clasp);
  j.add(ring);
  pushStones(j, j);
  return j;
}

export function buildJewel(p: Product, metal: Metal = p.metal): Jewel {
  switch (p.kind) {
    case 'ring': return isCentreless(p) ? plainRing(p, metal) : buildRing(p, metal);
    case 'studs': return isPlain(p) ? plainStuds(p, metal) : buildStuds(p, metal);
    case 'drops': return p.opts?.hoop || isPlain(p) ? hoops(p, metal) : buildDrops(p, metal);
    case 'pendant': return isCentreless(p) ? plainPendant(p, metal) : buildPendant(p, metal);
    case 'bracelet': return isPlain(p) ? bangle(p, metal) : buildBracelet(p, metal);
  }
}

export function disposeJewel(j: THREE.Object3D) {
  j.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (![...gemCache.values()].includes(m.geometry)) m.geometry.dispose();
  });
}

export type { Stone };
