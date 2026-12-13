'use client';

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Metal, Product } from '@/lib/catalog';
import type { BoxStage } from '@/lib/three/BoxStage';

export interface RingBoxHandle {
  toggle: () => void;
  open: () => void;
  close: () => void;
}

interface Props {
  product: Product;
  metal?: Metal;
  autoOpen?: boolean;
  background?: string;
  className?: string;
  onOpenChange?: (open: boolean) => void;
}

/** Mounts the WebGL ring box. three.js is loaded only in the browser, on demand. */
const RingBoxCanvas = forwardRef<RingBoxHandle, Props>(function RingBoxCanvas(
  { product, metal, autoOpen = true, background, className, onOpenChange },
  ref,
) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<BoxStage | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const cb = useRef(onOpenChange);
  cb.current = onOpenChange;

  useImperativeHandle(ref, () => ({
    toggle: () => stage.current?.toggle(),
    open: () => stage.current?.open(),
    close: () => stage.current?.close(),
  }));

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { BoxStage } = await import('@/lib/three/BoxStage');
        if (!alive || !host.current) return;
        stage.current = new BoxStage(host.current, { autoOpen, background, onOpenChange: (o) => cb.current?.(o) });
        await stage.current.setProduct(product, metal ?? product.metal, false);
        setLoaded(true);
        if (autoOpen) setTimeout(() => alive && stage.current?.open(), 500);
      } catch (e) {
        console.error(e);
        if (alive) setFailed(true);
      }
    })();
    return () => { alive = false; stage.current?.dispose(); stage.current = null; };
    // the stage is created once; product/metal changes are handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    stage.current?.setProduct(product, metal ?? product.metal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  useEffect(() => { if (metal) stage.current?.setMetal(metal); }, [metal]);

  return (
    <div className={`relative ${className ?? ''}`}>
      <div ref={host} className="absolute inset-0" />
      {!loaded && !failed && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="h-10 w-10 rounded-full border border-dlv-gold/30 border-t-dlv-gold animate-spin" />
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 grid place-items-center text-center px-6 text-dlv-muted text-sm">
          3D preview isn’t supported on this device.
        </div>
      )}
    </div>
  );
});

export default RingBoxCanvas;
