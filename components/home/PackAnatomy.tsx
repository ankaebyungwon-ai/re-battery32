'use client';
/*
 * PackAnatomy — 홈 ANATOMY: 팩 도해 + 부위 4곳 고르기
 * SVG 는 서버에서 만든 문자열(lib/pack.ts)을 받는다. 고른 부위 말고는 흐리게.
 * 버튼은 aria-pressed 토글 묶음. 고른 부위의 설명과 해부도 링크가 아래에 바뀌어 나온다.
 */
import { useState } from 'react';
import Link from 'next/link';
import type { PartKey } from '@/lib/pack';
import s from './home.module.css';

interface Part { k: PartKey; no: string; name: string; short: string; route: string }

export default function PackAnatomy({ svg, viewBox, parts }: { svg: string; viewBox: string; parts: Part[] }) {
  const [sel, setSel] = useState<PartKey>('cell');
  const p = parts.find((x) => x.k === sel)!;
  return (
    <div className={s.anat}>
      <div className={s.packWrap} data-sel={sel}>
        <svg className={s.pack} viewBox={viewBox} role="img" aria-label={`배터리팩 절단 도해. 지금 강조: ${p.name}`} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <div>
        <div className={s.parts} role="group" aria-label="강조할 부위">
          {parts.map((x) => (
            <button key={x.k} type="button" aria-pressed={sel === x.k} onClick={() => setSel(x.k)} className={s.partBtn}>
              <span className="mono">{x.no}</span> {x.name}
            </button>
          ))}
        </div>
        <div className={s.partInfo} aria-live="polite">
          <p className={s.partName}><span className="mono">{p.no}</span> {p.name}</p>
          <p className={s.partShort}>{p.short}</p>
          <p>{p.route}</p>
          <p className="kicker"><Link href={`/anatomy?part=${p.k}`}>해부도에서 {p.name} 자세히 →</Link></p>
        </div>
      </div>
    </div>
  );
}
