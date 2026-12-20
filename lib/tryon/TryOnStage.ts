import * as THREE from 'three';
import type { Product, Metal } from '@/lib/catalog';
import { buildJewel, disposeJewel, type Jewel } from '@/lib/three/jewels';
import { createStudioEnvironment, setMetal } from '@/lib/three/materials';
import type { LM, Results } from './mediapipe';

/**
 * Transparent 3D layer drawn over the camera picture. Works in the video's own
 * pixel space: a landmark at (x, y) in the frame becomes (x·W, −y·H) here, and a
 * perspective camera is placed so that the z = 0 plane lines up pixel for pixel.
 *
 * Realism tricks:
 *  - invisible "occluder" shapes for fingers / wrist hide the parts of a ring or
 *    bracelet that would be behind the skin
 *  - exposure follows the brightness of the room
 *  - a faint contact shadow under chains
 */

export type Mode = 'ring' | 'bracelet' | 'earrings' | 'necklace';
export type Finger = 'index' | 'middle' | 'ring' | 'little';

/** A cut-out product photo hung on the body instead of the 3D piece (earrings, pendants). */
export interface PhotoPiece {
  url: string; // transparent PNG
  forId: string; metal: Metal;
  mmW: number; mmH: number; // real size
  anchor: { x: number; y: number }; // hanging point, 0..1
  centred: boolean; // studs sit on the lobe by their centre
}

const FINGERS: Record<Finger, [number, number]> = { index: [5, 6], middle: [9, 10], ring: [13, 14], little: [17, 18] };
const SEGMENTS: [number, number, number][] = [
  // [from, to, radius factor] for every finger bone that can hide a ring
  [5, 6, 0.5], [6, 7, 0.45], [9, 10, 0.52], [10, 11, 0.46], [13, 14, 0.5], [14, 15, 0.44], [17, 18, 0.44], [18, 19, 0.4],
  [2, 3, 0.56], [3, 4, 0.5],
];

const UP = new THREE.Vector3(0, 1, 0);

export class TryOnStage {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(20, 1, 1, 100000);
  private W = 640;
  private H = 480;
  private mode: Mode = 'ring';
  private finger: Finger = 'ring';
  private jewel: Jewel | null = null;
  private earrings: THREE.Group[] = [];
  private pendant: THREE.Group | null = null;
  private chain: THREE.InstancedMesh | null = null;
  private chainShadow: THREE.InstancedMesh | null = null;
  private occluders: THREE.Mesh[] = [];
  private wristOcc: THREE.Mesh;
  private occMat = new THREE.MeshBasicMaterial({ colorWrite: false });
  private holder = new THREE.Group();
  private metal: Metal = 'yellow';
  private photo: PhotoPiece | null = null;
  private photoTex: THREE.Texture | null = null;
  private usingPhoto = false;
  private _visible = false;
  /** Handedness labels from the tracker are mirrored when the picture is not. */
  flipHand = false;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.canvas = this.renderer.domElement;
    this.scene.environment = createStudioEnvironment(this.renderer, 0xe2cfb2);
    const key = new THREE.DirectionalLight('#fff3e2', 0.9);
    key.position.set(-0.4, 1, 0.8);
    this.scene.add(key, new THREE.AmbientLight('#ffffff', 0.25), this.holder);

    const cyl = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false);
    for (let i = 0; i < SEGMENTS.length; i++) {
      const m = new THREE.Mesh(cyl, this.occMat);
      m.renderOrder = -1;
      m.visible = false;
      this.scene.add(m);
      this.occluders.push(m);
    }
    this.wristOcc = new THREE.Mesh(cyl, this.occMat);
    this.wristOcc.renderOrder = -1;
    this.wristOcc.visible = false;
    this.scene.add(this.wristOcc);
  }

  /** Match the video frame size (in pixels). */
  setSize(w: number, h: number) {
    this.W = w;
    this.H = h;
    this.renderer.setSize(w, h, false);
    const fov = this.camera.fov * (Math.PI / 180);
    const d = (h / 2) / Math.tan(fov / 2);
    this.camera.aspect = w / h;
    this.camera.position.set(w / 2, -h / 2, d);
    this.camera.near = d / 20;
    this.camera.far = d * 20;
    this.camera.lookAt(w / 2, -h / 2, 0);
    this.camera.updateProjectionMatrix();
  }

  setExposure(e: number) { this.renderer.toneMappingExposure = e; }
  setFinger(f: Finger) { this.finger = f; }
  get visible() { return this._visible; }

  /** Use (or stop using) a product photo; applied on the next setProduct. */
  setPhotoPiece(piece: PhotoPiece | null) {
    if (piece?.url === this.photo?.url) { this.photo = piece; return; }
    this.photoTex?.dispose();
    this.photoTex = null;
    this.photo = piece;
    if (piece) {
      const t = new THREE.TextureLoader().load(piece.url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      this.photoTex = t;
    }
  }

  private photoPlane(mirror = false) {
    const ph = this.photo!;
    const mat = new THREE.MeshBasicMaterial({ map: this.photoTex, transparent: true, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ph.mmW, ph.mmH), mat);
    // put the hanging point at the group's origin
    m.position.set((0.5 - ph.anchor.x) * ph.mmW * (mirror ? -1 : 1), ph.centred ? 0 : -ph.mmH / 2, 0);
    if (mirror) m.scale.x = -1;
    m.renderOrder = 2;
    return m;
  }

  setProduct(p: Product, metal: Metal, mode: Mode) {
    this.clear();
    this.mode = mode;
    this.metal = metal;
    const j = buildJewel(p, metal);
    this.usingPhoto = !!this.photo && !!this.photoTex && this.photo.forId === p.id && this.photo.metal === metal && (mode === 'earrings' || mode === 'necklace');
    if (this.usingPhoto && mode === 'earrings') {
      // the photo of one earring, mirrored for the other ear
      [false, true].forEach((mirror) => { const g = new THREE.Group(); g.add(this.photoPlane(mirror)); g.visible = false; this.holder.add(g); this.earrings.push(g); });
      this.jewel = j;
    } else if (this.usingPhoto && mode === 'necklace') {
      const g = new THREE.Group();
      g.add(this.photoPlane());
      g.visible = false;
      this.holder.add(g);
      this.pendant = g;
      this.jewel = j;
      const linkGeo = new THREE.TorusGeometry(1, 0.36, 5, 10);
      this.chain = new THREE.InstancedMesh(linkGeo, j.userData.metal, 700);
      this.chainShadow = new THREE.InstancedMesh(linkGeo, new THREE.MeshBasicMaterial({ color: 0x2a1a10, transparent: true, opacity: 0.16, depthWrite: false }), 700);
      this.chainShadow.renderOrder = -0.5;
      this.chain.visible = this.chainShadow.visible = false;
      this.holder.add(this.chainShadow, this.chain);
    } else if (mode === 'earrings') {
      // the model is a pair side by side: take each earring on its own
      [...j.children].forEach((e) => { e.position.x = 0; const g = new THREE.Group(); g.add(e); g.visible = false; this.holder.add(g); this.earrings.push(g); });
      this.jewel = j;
    } else if (mode === 'necklace') {
      // keep the pendant and bail; the chain is drawn live between the neck points
      [...j.children].forEach((c) => { if (c.userData.chain) c.visible = false; });
      const g = new THREE.Group();
      g.add(j);
      g.visible = false;
      this.holder.add(g);
      this.pendant = g;
      this.jewel = j;
      const linkGeo = new THREE.TorusGeometry(1, 0.36, 5, 10);
      this.chain = new THREE.InstancedMesh(linkGeo, j.userData.metal, 700);
      this.chainShadow = new THREE.InstancedMesh(linkGeo, new THREE.MeshBasicMaterial({ color: 0x2a1a10, transparent: true, opacity: 0.16, depthWrite: false }), 700);
      this.chainShadow.renderOrder = -0.5;
      this.chain.visible = this.chainShadow.visible = false;
      this.holder.add(this.chainShadow, this.chain);
    } else {
      j.visible = false;
      this.holder.add(j);
      this.jewel = j;
    }
  }

  setMetal(metal: Metal) {
    this.metal = metal;
    if (this.jewel) setMetal(this.jewel.userData.metal, metal);
  }

  private clear() {
    if (this.jewel) disposeJewel(this.jewel);
    this.holder.clear();
    this.jewel = null;
    this.earrings = [];
    this.pendant = null;
    this.chain = this.chainShadow = null;
  }

  private P(l: LM, out = new THREE.Vector3()) {
    return out.set(l.x * this.W, -l.y * this.H, -l.z * this.W);
  }

  private hideAll() {
    this._visible = false;
    if (this.jewel && this.mode !== 'earrings' && this.mode !== 'necklace') this.jewel.visible = false;
    this.earrings.forEach((e) => (e.visible = false));
    if (this.pendant) this.pendant.visible = false;
    if (this.chain) this.chain.visible = false;
    if (this.chainShadow) this.chainShadow.visible = false;
    this.occluders.forEach((o) => (o.visible = false));
    this.wristOcc.visible = false;
  }

  /** Place the piece from the latest landmarks and draw. */
  update(r: Results) {
    this.hideAll();
    if (this.mode === 'ring' || this.mode === 'bracelet') {
      const h = r.hands?.[0];
      if (h) this.placeOnHand(h.landmarks, h.label);
    } else if (this.mode === 'earrings') {
      if (r.face) this.placeEarrings(r.face);
    } else if (r.pose) this.placeNecklace(r.pose);
    this.renderer.render(this.scene, this.camera);
  }

  // ---------------------------------------------------------------- hand
  private placeOnHand(lms: LM[], label: 'Left' | 'Right') {
    const p = lms.map((l) => this.P(l));
    const spacing = (p[5].distanceTo(p[9]) + p[9].distanceTo(p[13]) + p[13].distanceTo(p[17])) / 3;
    const fingerW = spacing * 0.9;

    // back-of-hand direction: palm normal, sign set by which hand it is
    const nRaw = new THREE.Vector3().subVectors(p[5], p[0]).cross(new THREE.Vector3().subVectors(p[17], p[0])).normalize();
    const isRight = (label === 'Right') !== this.flipHand;
    const dorsal = nRaw.multiplyScalar(isRight ? -1 : 1);

    // finger occluders
    SEGMENTS.forEach(([a, b, k], i) => {
      const o = this.occluders[i];
      const len = p[a].distanceTo(p[b]);
      const dir = new THREE.Vector3().subVectors(p[b], p[a]).normalize();
      o.position.lerpVectors(p[a], p[b], 0.5);
      o.quaternion.setFromUnitVectors(UP, dir);
      const rad = fingerW * k * 1.9 * 0.5;
      o.scale.set(rad, len * 1.15, rad);
      o.visible = true;
    });

    const j = this.jewel;
    if (!j) return;
    if (this.mode === 'ring') {
      const [m, q] = FINGERS[this.finger];
      const d = new THREE.Vector3().subVectors(p[q], p[m]).normalize();
      const pos = new THREE.Vector3().lerpVectors(p[m], p[q], 0.36);
      const y = dorsal.clone().sub(d.clone().multiplyScalar(dorsal.dot(d))).normalize();
      const x = new THREE.Vector3().crossVectors(y, d).normalize();
      j.matrixAutoUpdate = true;
      j.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, d));
      j.position.copy(pos);
      // finger radius → band inner radius 0.925 (model units), a hair of room
      const fr = fingerW * (this.finger === 'little' ? 0.42 : this.finger === 'middle' ? 0.52 : 0.5);
      j.scale.setScalar((fr / 0.925) * 1.06);
      j.visible = true;
    } else {
      // bracelet: just below the wrist joint, around the forearm
      const axis = new THREE.Vector3().subVectors(p[9], p[0]).normalize();
      const pos = p[0].clone().add(new THREE.Vector3().subVectors(p[0], p[9]).multiplyScalar(0.16));
      const across = new THREE.Vector3().subVectors(p[5], p[17]);
      const wristW = across.length() * 0.92;
      const x = across.sub(axis.clone().multiplyScalar(across.dot(axis))).normalize();
      const z = new THREE.Vector3().crossVectors(x, axis).normalize();
      const basis = new THREE.Matrix4().makeBasis(x, axis, z);
      j.quaternion.setFromRotationMatrix(basis);
      j.position.copy(pos);
      const s = (wristW / 2 / 1.45) * 1.12;
      j.scale.setScalar(s);
      j.visible = true;
      // forearm occluder (elliptical, a little smaller than the bracelet)
      const o = this.wristOcc;
      const len = p[0].distanceTo(p[9]) * 2.2;
      o.quaternion.setFromRotationMatrix(basis);
      o.position.copy(pos).sub(axis.clone().multiplyScalar(len * 0.42));
      o.scale.set(1.45 * s * 0.88, len, 1.05 * s * 0.84);
      o.visible = true;
    }
    this._visible = true;
  }

  // ---------------------------------------------------------------- face
  private placeEarrings(f: LM[]) {
    const p = (i: number) => this.P(f[i]);
    const R = p(234), L = p(454), nose = p(1), chin = p(152), brow = p(10);
    const fw = R.distanceTo(L);
    const down = new THREE.Vector3().subVectors(chin, brow).normalize();
    const dR = Math.abs(nose.x - R.x), dL = Math.abs(L.x - nose.x);
    const yaw = (dR - dL) / Math.max(1, dR + dL); // −1…1
    const kind = this.jewel?.userData.kind;
    // sizes: studs ~7 mm across, drops ~32 mm long, against a ~145 mm face width
    const s = kind === 'drops' ? fw * (38 / 145) / 1.9 : fw * (8 / 145) / 0.8;
    // face outline points going down each side: 234→93→132 (right), 454→323→361 (left).
    // The lobe sits just outside the outline, a little below nose level.
    const sides = [
      { top: R, mid: p(93), low: p(132), out: -1, vis: dR / Math.max(1, dR + dL) },
      { top: L, mid: p(323), low: p(361), out: 1, vis: dL / Math.max(1, dR + dL) },
    ];
    sides.forEach((sd, i) => {
      const e = this.earrings[i];
      if (!e) return;
      if (sd.vis < 0.22) return; // that ear has turned away from the camera
      const lobe = sd.mid.clone().lerp(sd.low, 0.45);
      // push out from the face centre to where the lobe hangs
      const outward = new THREE.Vector3().subVectors(sd.top, nose).setZ(0).normalize();
      lobe.addScaledVector(outward, fw * (0.02 + 0.05 * Math.max(0, sd.vis - 0.35)));
      lobe.z = sd.top.z - fw * 0.05;
      e.position.copy(lobe);
      if (this.usingPhoto) {
        // flat photo: keep it facing the camera, sized in millimetres against the face width (~145 mm)
        e.rotation.set(0, 0, -Math.atan2(down.x, -down.y));
        e.scale.setScalar(fw / 145);
        e.visible = true;
        return;
      }
      e.rotation.set(0, sd.out * (kind === 'drops' ? 0.55 : 0.35) - yaw * 0.9, -Math.atan2(down.x, -down.y) * 0.3);
      e.scale.setScalar(s);
      e.children.forEach((c) => (c.position.y = kind === 'drops' ? -0.92 : 0)); // drops: hook pierces at the top stone
      e.visible = true;
    });
    this._visible = this.earrings.some((e) => e.visible);
  }

  // ---------------------------------------------------------------- neck
  private placeNecklace(pl: LM[]) {
    const vis = (i: number) => (pl[i]?.visibility ?? 1) > 0.5;
    if (!vis(11) || !vis(12)) return;
    const v2 = (i: number) => new THREE.Vector3(pl[i].x * this.W, -pl[i].y * this.H, 0);
    const Ls = v2(11), Rs = v2(12);
    const mid = Ls.clone().add(Rs).multiplyScalar(0.5);
    const sw = Ls.distanceTo(Rs);
    const mouth = v2(9).add(v2(10)).multiplyScalar(0.5);
    const up = mouth.clone().sub(mid).normalize();
    const side = Ls.clone().sub(Rs).normalize();
    // chain leaves the neck where it meets the shoulders and hangs in a soft V,
    // pulled down by the pendant (measured against a real chain on a real neck)
    const neckBase = mid.clone().addScaledVector(up, sw * 0.1);
    const aL = neckBase.clone().addScaledVector(side, sw * 0.125).addScaledVector(up, sw * 0.04);
    const aR = neckBase.clone().addScaledVector(side, -sw * 0.125).addScaledVector(up, sw * 0.04);
    const drop = mid.clone().addScaledVector(up, -sw * 0.15);

    const pend = this.pendant;
    const ps = sw * 0.04 / 0.8;
    if (pend && this.usingPhoto) {
      // the photo hangs from the bail at the bottom of the chain; shoulders ~360 mm apart
      pend.position.copy(drop);
      pend.rotation.set(0, 0, Math.atan2(side.y, side.x));
      pend.scale.setScalar(sw / 360);
      pend.visible = true;
    } else if (pend) {
      pend.position.copy(drop).addScaledVector(up, -0.78 * ps);
      pend.rotation.set(0.12, 0, Math.atan2(side.y, side.x));
      pend.scale.setScalar(ps);
      pend.visible = true;
    }
    const bail = drop.clone();
    // each side: steep near the neck, curving in towards the pendant
    const sideCurve = (a: THREE.Vector3, sgn: number) => [
      a,
      a.clone().lerp(bail, 0.38).addScaledVector(side, sgn * sw * 0.012),
      a.clone().lerp(bail, 0.72).addScaledVector(side, sgn * sw * 0.01).addScaledVector(up, -sw * 0.006),
    ];
    const curve = new THREE.CatmullRomCurve3([
      ...sideCurve(aL, 1),
      bail,
      ...sideCurve(aR, -1).reverse(),
    ], false, 'catmullrom', 0.5);
    const chain = this.chain!, shadow = this.chainShadow!;
    const linkLen = Math.max(1.1, sw * 0.0034); // fine cable chain, ~1 mm links
    const total = curve.getLength();
    const n = Math.min(700, Math.floor(total / (linkLen * 1.5)));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(linkLen, linkLen * 0.8, linkLen), pos = new THREE.Vector3();
    const off = new THREE.Vector3(sw * 0.0015, -sw * 0.0025, -1);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      curve.getPointAt(t, pos);
      const tan = curve.getTangentAt(t);
      q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan);
      if (i % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
      m.compose(pos, q, sc);
      chain.setMatrixAt(i, m);
      m.compose(pos.clone().add(off), q, sc);
      shadow.setMatrixAt(i, m);
    }
    chain.count = shadow.count = n;
    chain.instanceMatrix.needsUpdate = shadow.instanceMatrix.needsUpdate = true;
    chain.visible = shadow.visible = true;
    this._visible = true;
  }

  dispose() {
    this.clear();
    this.photoTex?.dispose();
    this.renderer.dispose();
  }
}
