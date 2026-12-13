/**
 * Google MediaPipe (Apache-2.0) hand / face / pose tracking, self-hosted from
 * /public/mediapipe so no outside server is needed and camera frames never leave
 * the visitor's device.
 */

export type LM = { x: number; y: number; z: number; visibility?: number };
export type Kind = 'hands' | 'face_mesh' | 'pose';

export interface Results {
  hands?: { landmarks: LM[]; label: 'Left' | 'Right'; score: number }[];
  face?: LM[];
  pose?: LM[];
}

interface Solution {
  setOptions(o: Record<string, unknown>): void;
  onResults(cb: (r: Record<string, unknown>) => void): void;
  initialize(): Promise<void>;
  send(i: { image: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement }): Promise<void>;
  close(): Promise<void>;
}

const FILE: Record<Kind, { script: string; global: string }> = {
  hands: { script: 'hands.js', global: 'Hands' },
  face_mesh: { script: 'face_mesh.js', global: 'FaceMesh' },
  pose: { script: 'pose.js', global: 'Pose' },
};

const scripts = new Map<string, Promise<void>>();
function loadScript(src: string) {
  if (!scripts.has(src)) {
    scripts.set(src, new Promise<void>((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = () => res();
      s.onerror = () => { scripts.delete(src); rej(new Error(`Could not load ${src}`)); };
      document.head.appendChild(s);
    }));
  }
  return scripts.get(src)!;
}

/** One tracker. `run(frame)` resolves with the landmarks found in that frame. */
export class Tracker {
  private sol: Solution | null = null;
  private last: Results = {};
  constructor(public kind: Kind) {}

  async init() {
    const { script, global } = FILE[this.kind];
    await loadScript(`/mediapipe/${this.kind}/${script}`);
    const Ctor = (window as unknown as Record<string, new (c: { locateFile: (f: string) => string }) => Solution>)[global];
    if (!Ctor) throw new Error('Tracking library did not start');
    const sol = new Ctor({ locateFile: (f) => `/mediapipe/${this.kind}/${f}` });
    if (this.kind === 'hands') sol.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55, selfieMode: false });
    if (this.kind === 'face_mesh') sol.setOptions({ maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55, selfieMode: false });
    if (this.kind === 'pose') sol.setOptions({ modelComplexity: 0, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55, selfieMode: false });
    sol.onResults((r) => {
      const out: Results = {};
      if (this.kind === 'hands') {
        const lms = (r.multiHandLandmarks as LM[][] | undefined) ?? [];
        const hd = (r.multiHandedness as { label: 'Left' | 'Right'; score: number }[] | undefined) ?? [];
        out.hands = lms.map((landmarks, i) => ({ landmarks, label: hd[i]?.label ?? 'Right', score: hd[i]?.score ?? 0 }));
      }
      if (this.kind === 'face_mesh') out.face = (r.multiFaceLandmarks as LM[][] | undefined)?.[0];
      if (this.kind === 'pose') out.pose = r.poseLandmarks as LM[] | undefined;
      this.last = out;
    });
    await sol.initialize();
    this.sol = sol;
  }

  async run(image: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement): Promise<Results> {
    if (!this.sol) return {};
    this.last = {};
    await this.sol.send({ image });
    return this.last;
  }

  close() { this.sol?.close().catch(() => {}); this.sol = null; }
}

/**
 * One Euro filter: removes the shake from tracked points when the hand is still,
 * but follows quickly when it moves (Casiez et al. 2012).
 */
class OneEuro {
  private x: number | null = null;
  private dx = 0;
  constructor(private minCut = 1.2, private beta = 0.02, private dCut = 1) {}
  private static a(cut: number, dt: number) { const r = 2 * Math.PI * cut * dt; return r / (r + 1); }
  filter(v: number, dt: number) {
    if (this.x === null) { this.x = v; return v; }
    const d = (v - this.x) / dt;
    this.dx += OneEuro.a(this.dCut, dt) * (d - this.dx);
    const cut = this.minCut + this.beta * Math.abs(this.dx);
    this.x += OneEuro.a(cut, dt) * (v - this.x);
    return this.x;
  }
}

/** Smooths a whole landmark list (x, y, z per point). */
export class LandmarkSmoother {
  private f: OneEuro[] = [];
  private t = 0;
  constructor(private minCut = 1.2, private beta = 0.02) {}
  reset() { this.f = []; this.t = 0; }
  apply(lms: LM[], now: number, scale = 1): LM[] {
    const dt = this.t ? Math.max(1 / 120, Math.min(0.2, (now - this.t) / 1000)) : 1 / 30;
    this.t = now;
    if (this.f.length !== lms.length * 3) this.f = Array.from({ length: lms.length * 3 }, () => new OneEuro(this.minCut, this.beta * scale));
    return lms.map((p, i) => ({
      x: this.f[i * 3].filter(p.x, dt),
      y: this.f[i * 3 + 1].filter(p.y, dt),
      z: this.f[i * 3 + 2].filter(p.z, dt),
      visibility: p.visibility,
    }));
  }
}
