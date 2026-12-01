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

export function BarChart({ bars, unit, min, max, ticks, labelW = 200, digits = 0 }: { bars: Bar[]; unit: string; min?: number; max?: number; ticks?: number[]; labelW?: number; digits?: number }) {
  const lo = min ?? Math.min(0, ...bars.map((b) => b.value)), hi = max ?? Math.max(0, ...bars.map((b) => b.value));
  const W = 680, R = 80, rowH = 44, top = 30;
  const X = (v: number) => labelW + ((v - lo) / (hi - lo)) * (W - labelW - R);
  const H = top + bars.length * rowH + 28;
  const fmt = (v: number) => v.toLocaleString('ko-KR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.svg}>
      {(ticks ?? []).map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={22} y2={H - 24} stroke="#dcdfe4" strokeDasharray="3 3" />
          <text x={X(t)} y={14} textAnchor="middle" fontSize={12} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">{fmt(t)}</text>
        </g>
      ))}
      {bars.map((b, i) => {
        const y = top + i * rowH, neg = b.value < 0;
        const x0 = X(Math.min(0, b.value)), w = Math.max(1.5, Math.abs(X(b.value) - X(0)));
        return (
          <g key={b.label}>
            <text x={0} y={y + 19} fontSize={14} fontWeight={600} fill="#111214">{b.label}</text>
            {b.note && <text x={0} y={y + 35} fontSize={11.5} fill="#4b5563">{b.note}</text>}
            <rect x={x0} y={y + 4} width={w} height={22} fill={TONE[b.tone ?? 'base']} />
            <text x={neg ? x0 - 6 : X(b.value) + 6} y={y + 20} textAnchor={neg ? 'end' : 'start'} fontSize={13} fontWeight={700} fill="#111214" fontFamily="IBM Plex Mono, monospace">{fmt(b.value)}</text>
          </g>
        );
      })}
      {lo < 0 && <line x1={X(0)} x2={X(0)} y1={22} y2={H - 24} stroke="#111214" strokeWidth={1.5} />}
      <text x={W} y={H - 4} textAnchor="end" fontSize={12} fill="#4b5563">{unit}</text>
    </svg>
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
