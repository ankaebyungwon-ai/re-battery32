'use client';
/* 3D 작업대 — three.js 장면(bench3d.ts)을 필요할 때만 불러와 Workbench의 상태를 그대로 넘긴다 */
import { useEffect, useRef, useState } from 'react';
import type { BoardKey } from './boards';
import type { Bench3DCtl, Bench3DState } from './bench3d';
import s from './boardlab.module.css';

interface Props {
  board: BoardKey;
  state: Bench3DState;
  label: string;
  hint: string;
  onTap(end: string): void;
  onWire(i: number): void;
  onPress(k: string): void;
  onFail(): void;
}

export default function Bench3D({ board, state, label, hint, onTap, onWire, onPress, onFail }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const ctl = useRef<Bench3DCtl | null>(null);
  const cbs = useRef({ onTap, onWire, onPress, onFail });
  cbs.current = { onTap, onWire, onPress, onFail };
  const stateRef = useRef(state);
  stateRef.current = state;
  const [ready, setReady] = useState(false);
  const [zoomHint, setZoomHint] = useState(false);

  useEffect(() => {
    let alive = true;
    let hintT = 0;
    import('./bench3d').then((m) => {
      if (!alive || !canvas.current || !overlay.current) return;
      try {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        ctl.current = m.createBench3D(canvas.current, overlay.current, board, {
          onTap: (e) => cbs.current.onTap(e),
          onWire: (i) => cbs.current.onWire(i),
          onPress: (k) => cbs.current.onPress(k),
          onZoomHint: () => { setZoomHint(true); window.clearTimeout(hintT); hintT = window.setTimeout(() => setZoomHint(false), 1400); },
        }, { tag: s.b3Tag, tagOn: s.b3TagOn, tagHover: s.b3TagHover, modTag: s.b3ModTag, val: s.b3Val }, { reduced });
        ctl.current.update(stateRef.current);
        setReady(true);
      } catch { cbs.current.onFail(); }
    }).catch(() => cbs.current.onFail());
    return () => { alive = false; window.clearTimeout(hintT); ctl.current?.dispose(); ctl.current = null; };
  }, [board]);

  useEffect(() => { ctl.current?.update(state); }, [state]);

  return (
    <div className={s.b3Wrap}>
      <canvas ref={canvas} className={s.b3Canvas} role="img" aria-label={label} />
      <div ref={overlay} className={s.b3Overlay} />
      {ready && hint && <p className={s.b3Hint}>{hint}</p>}
      {!ready && <p className={s.b3Loading}>3D 작업대를 준비하는 중…</p>}
      {zoomHint && <p className={s.b3ZoomHint}>확대 · 축소는 Ctrl(⌘) + 휠, 또는 오른쪽 아래 단추</p>}
      <div className={s.b3Tools}>
        <button type="button" onClick={() => ctl.current?.zoom(0.8)} aria-label="확대">＋</button>
        <button type="button" onClick={() => ctl.current?.zoom(1.25)} aria-label="축소">−</button>
        <button type="button" onClick={() => ctl.current?.home()}>처음 보기</button>
      </div>
    </div>
  );
}
