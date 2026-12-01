'use client';
/*
 * SubstitutionGrid — 100칸 격자(1칸 = 새 배터리 제조 영향의 1%) + 영향 범주 탭
 * 재사용 배터리가 새 배터리 생산을 몇 % 넘게 대신해야 이득인지(문턱)를 칸 수로 보여 준다.
 * 탭: role=tablist, ←/→/Home/End.
 */
import { useRef, useState } from 'react';
import s from './figures.module.css';

export interface Cat { key: string; name: string; pct: number; text: string }

export default function SubstitutionGrid({ cats }: { cats: Cat[] }) {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = cats[i];
  const go = (n: number) => { setI(n); refs.current[n]?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    const n = cats.length;
    const to = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to >= 0) { e.preventDefault(); go(to); }
  };
  return (
    <div className={s.sub}>
      <div role="tablist" aria-label="영향 범주" className={s.subTabs}>
        {cats.map((x, k) => (
          <button key={x.key} ref={(el) => { refs.current[k] = el; }} type="button" role="tab" id={`sg-${x.key}`} aria-controls="sg-panel"
            aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => setI(k)} onKeyDown={onKey} className={s.subTab}>
            {x.name}
          </button>
        ))}
      </div>
      <div id="sg-panel" role="tabpanel" aria-labelledby={`sg-${c.key}`} className={s.subPanel}>
        <div className={s.grid} aria-hidden="true">
          {Array.from({ length: 100 }, (_, k) => <span key={k} className={k < c.pct ? s.on : undefined} />)}
        </div>
        <div aria-live="polite">
          <p className={s.subPct}>{c.pct}%</p>
          <p className={s.subName}>{c.name}</p>
          <p className={s.subText}>{c.text}</p>
        </div>
      </div>
    </div>
  );
}
