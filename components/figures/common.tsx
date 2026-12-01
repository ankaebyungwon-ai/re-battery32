/*
 * 여러 주제가 함께 쓰는 그림 (서버에서 그림)
 *   BarChart — 가로 막대(음수 가능). 값 · 단위는 본문 인용 문헌의 숫자 그대로
 *   Timeline — 번호 달린 시간 순서
 *   Flow     — 화살표로 이어진 단계 상자 (좁은 화면에서는 세로로)
 *   Scale    — 한 축 위의 위치(성숙도 · 등급 등) 비교
 */
import Link from 'next/link';
import s from './common.module.css';

export interface Bar { label: string; value: number; tone?: 'base' | 'accent' | 'good' | 'mute'; note?: string }
const TONE = { base: '#0b3f8c', accent: '#d9611a', good: '#1b7a5a', mute: '#6b7280' };

/* 가로 막대. HTML 로 그려 좁은 화면에서도 글자가 줄지 않는다 (좁으면 이름이 막대 위로 올라감) */
export function BarChart({ bars, unit, min, max, ticks, digits = 0 }: { bars: Bar[]; unit: string; min?: number; max?: number; ticks?: number[]; labelW?: number; digits?: number }) {
  const lo = min ?? Math.min(0, ...bars.map((b) => b.value)), hi = max ?? Math.max(0, ...bars.map((b) => b.value));
  const P = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const fmt = (v: number) => v.toLocaleString('ko-KR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <div className={s.bc}>
      <ul className={s.bcRows}>
        {bars.map((b) => {
          const a = P(Math.min(0, b.value)), w = Math.max(0.6, Math.abs(P(b.value) - P(0)));
          return (
            <li key={b.label} className={s.bcRow}>
              <span className={s.bcLabel}>{b.label}{b.note && <small>{b.note}</small>}</span>
              <span className={s.bcVal}>{fmt(b.value)}</span>
              <span className={s.bcTrack} aria-hidden="true">
                {lo < 0 && <span className={s.bcZero} style={{ left: `${P(0)}%` }} />}
                <span className={s.bcBar} style={{ left: `${a}%`, width: `${w}%`, background: TONE[b.tone ?? 'base'] }} />
              </span>
            </li>
          );
        })}
      </ul>
      <div className={s.bcAxis} aria-hidden="true">
        <span />
        <span className={s.bcTicks}>
          {(ticks ?? []).map((t) => <span key={t} style={{ left: `${P(t)}%` }}>{fmt(t)}</span>)}
        </span>
      </div>
      <p className={s.bcUnit}>{unit}</p>
    </div>
  );
}

export interface TimeItem { when: string; title: string; body?: React.ReactNode }
export function Timeline({ items }: { items: TimeItem[] }) {
  return (
    <ol className={s.tl}>
      {items.map((it, i) => (
        <li key={i}>
          <span className={s.tlN}>{i + 1}</span>
          <div>
            <p className={s.tlWhen}>{it.when}</p>
            <p className={s.tlT}>{it.title}</p>
            {it.body && <div className={s.tlB}>{it.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface FlowItem { title: string; sub?: string; href?: string; tone?: 'accent' | 'mute' }
export function Flow({ items, label }: { items: FlowItem[]; label: string }) {
  return (
    <ol className={s.flow} aria-label={label}>
      {items.map((it, i) => {
        const inner = <><span className={s.fN}>{i + 1}</span><span className={s.fT}>{it.title}</span>{it.sub && <span className={s.fS}>{it.sub}</span>}</>;
        return (
          <li key={i} className={it.tone ? s[it.tone] : undefined}>
            {it.href ? <Link href={it.href} className={s.fBox}>{inner}</Link> : <div className={s.fBox}>{inner}</div>}
          </li>
        );
      })}
    </ol>
  );
}

export interface ScaleRow { label: string; at: number; note?: string; tone?: 'base' | 'accent' | 'good' | 'mute' }
/* at: 0–100 사이 위치. stops: 축 아래 눈금 이름 */
export function Scale({ rows, stops }: { rows: ScaleRow[]; stops: string[] }) {
  return (
    <div className={s.scale}>
      <ul>
        {rows.map((r) => (
          <li key={r.label}>
            <span className={s.scL}>{r.label}{r.note && <small>{r.note}</small>}</span>
            <span className={s.scTrack}><span className={s.scDot} style={{ left: `${r.at}%`, background: TONE[r.tone ?? 'base'] }} /></span>
          </li>
        ))}
      </ul>
      <div className={s.scStops} aria-hidden="true">
        <span />
        <span className={s.scStopRow}>{stops.map((x) => <span key={x}>{x}</span>)}</span>
      </div>
    </div>
  );
}
