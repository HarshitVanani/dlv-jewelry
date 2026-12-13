/**
 * Tilt-to-sparkle: on phones, tilting the device turns the jewel a little, so
 * the light slides across the stone like turning a real ring in your hand.
 *
 * Shared by every 3D stage. Readings are relative to how the phone is being held
 * (the "rest" angle slowly follows the hand), smoothed, and limited to -1…1.
 * iPhones need a one-time permission, asked on the first tap.
 */

type Orient = DeviceOrientationEvent & { webkitCompassHeading?: number };
type PermissionCapable = { requestPermission?: () => Promise<'granted' | 'denied'> };

const state = { x: 0, y: 0, tx: 0, ty: 0, rb: NaN, rg: NaN, users: 0, started: false, last: 0 };

function onOrient(e: Orient) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta, g = e.gamma;
  if (Number.isNaN(state.rb)) { state.rb = b; state.rg = g; }
  // rest angle drifts towards the current hold (about 3 s), so only movement counts
  state.rb += (b - state.rb) * 0.012;
  state.rg += (g - state.rg) * 0.012;
  state.tx = Math.max(-1, Math.min(1, (g - state.rg) / 22));
  state.ty = Math.max(-1, Math.min(1, (b - state.rb) / 22));
}

function askOnFirstTap() {
  const D = (typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null) as unknown as PermissionCapable | null;
  if (!D?.requestPermission) return;
  const ask = () => {
    D.requestPermission!().then((r) => { if (r === 'granted') window.addEventListener('deviceorientation', onOrient as EventListener); }).catch(() => {});
    window.removeEventListener('pointerdown', ask);
  };
  window.addEventListener('pointerdown', ask, { once: true });
}

/** Start listening (counted, so several stages can share it). */
export function startTilt(): () => void {
  if (typeof window === 'undefined') return () => {};
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!touch || reduced) return () => {};
  state.users++;
  if (!state.started) {
    state.started = true;
    window.addEventListener('deviceorientation', onOrient as EventListener);
    askOnFirstTap();
  }
  return () => {
    state.users = Math.max(0, state.users - 1);
    if (!state.users && state.started) {
      window.removeEventListener('deviceorientation', onOrient as EventListener);
      state.started = false;
      state.rb = state.rg = NaN;
      state.x = state.y = state.tx = state.ty = 0;
    }
  };
}

/** Smoothed tilt, -1…1 on each axis. Call once per frame. */
export function readTilt(dt: number): { x: number; y: number } {
  const k = 1 - Math.exp(-dt * 7);
  state.x += (state.tx - state.x) * k;
  state.y += (state.ty - state.y) * k;
  return { x: state.x, y: state.y };
}
