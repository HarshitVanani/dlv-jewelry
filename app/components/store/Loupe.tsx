'use client';

import { useEffect, useRef } from 'react';

/**
 * A jeweller's loupe. Any element with a `data-loupe` attribute that contains an
 * <img> can be inspected:
 *  - mouse: hover over it and the lens follows the cursor
 *  - touch: press and hold, then slide your finger; the lens sits above your finger
 */
const ZOOM = 2.6;
const SIZE = 190;

export default function Loupe() {
  const lens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lens.current!;
    let current: HTMLElement | null = null;
    let touchMode = false;

    const place = (target: HTMLElement, x: number, y: number) => {
      const img = target.querySelector('img');
      if (!img) return;
      const r = img.getBoundingClientRect();
      if (current !== target) {
        current = target;
        el.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      }
      const cx = Math.min(Math.max(x, r.left), r.right);
      const cy = Math.min(Math.max(y, r.top), r.bottom);
      el.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
      el.style.backgroundPosition = `${-(cx - r.left) * ZOOM + SIZE / 2}px ${-(cy - r.top) * ZOOM + SIZE / 2}px`;
      const ly = touchMode ? y - SIZE * 0.95 : y;
      el.style.transform = `translate3d(${x - SIZE / 2}px, ${ly - SIZE / 2}px, 0) scale(1)`;
      el.dataset.on = '1';
    };
    const hide = () => { el.dataset.on = ''; current = null; el.style.transform += ' scale(0.6)'; };

    // ---- mouse
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = (e.target as Element)?.closest?.('[data-loupe]') as HTMLElement | null;
      touchMode = false;
      if (t) place(t, e.clientX, e.clientY); else if (current) hide();
    };

    // ---- touch: press and hold
    let hold: ReturnType<typeof setTimeout> | null = null;
    let start: [number, number] | null = null;
    let active = false;
    const onTouchStart = (e: TouchEvent) => {
      const t = (e.target as Element)?.closest?.('[data-loupe]') as HTMLElement | null;
      if (!t) return;
      const p = e.touches[0];
      start = [p.clientX, p.clientY];
      hold = setTimeout(() => {
        active = true;
        touchMode = true;
        t.dataset.held = '1';
        place(t, p.clientX, p.clientY);
        if (navigator.vibrate) try { navigator.vibrate(14); } catch { /* ignore */ }
      }, 280);
    };
    const onTouchMove = (e: TouchEvent) => {
      const p = e.touches[0];
      if (active && current) { e.preventDefault(); place(current, p.clientX, p.clientY); return; }
      if (hold && start && Math.hypot(p.clientX - start[0], p.clientY - start[1]) > 10) { clearTimeout(hold); hold = null; }
    };
    const onTouchEnd = () => {
      if (hold) clearTimeout(hold);
      hold = null;
      if (active) {
        const held = current;
        active = false;
        hide();
        // swallow the tap that would otherwise open the piece
        setTimeout(() => { if (held) delete held.dataset.held; }, 350);
      }
    };
    const onContext = (e: Event) => { if ((e.target as Element)?.closest?.('[data-loupe]')) e.preventDefault(); };

    const onAway = () => { if (current && !active) hide(); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onAway, { passive: true });
    window.addEventListener('scroll', onAway, { passive: true });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
    document.addEventListener('touchcancel', onTouchEnd);
    document.addEventListener('contextmenu', onContext);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onAway);
      window.removeEventListener('scroll', onAway);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('touchcancel', onTouchEnd);
      document.removeEventListener('contextmenu', onContext);
    };
  }, []);

  return (
    <div
      ref={lens}
      aria-hidden="true"
      className="loupe pointer-events-none fixed left-0 top-0 z-[200] rounded-full opacity-0 transition-[opacity,transform] duration-200 ease-out data-[on=1]:opacity-100"
      style={{ width: SIZE, height: SIZE, backgroundColor: '#e7dccd', backgroundRepeat: 'no-repeat' }}
    />
  );
}
