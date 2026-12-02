/*
 * DepthMeter — 조사 깊이 4단계를 네 칸 막대 + 글자로 (색만으로 구분하지 않게 항상 글자를 함께 쓴다)
 * 칸 수: 심층 분석 4 · 개괄 3 · 병목으로 다룸 2 · 확장 후보 1 ('주제 한눈에'의 조사의 깊이 표 순서)
 */
import { DEPTHS, type Depth } from '@/data/topics';
import s from './DepthMeter.module.css';

export default function DepthMeter({ depth, note }: { depth: Depth; note?: string }) {
  const n = DEPTHS.length - DEPTHS.indexOf(depth);
  return (
    <span className={s.meter}>
      <span className={s.cells} aria-hidden="true">
        {DEPTHS.map((d, i) => <i key={d} data-on={i < n} />)}
      </span>
      <span className={s.label}>{depth}{note && <span className={s.note}> · {note}</span>}</span>
    </span>
  );
}
