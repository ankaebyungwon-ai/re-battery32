'use client';
/*
 * Stepper — 공정 지도 (단계 탭 + 상세 패널 + 이전/다음 + 공정 재생)
 *
 *   <Stepper label="재사용 공정" phases={[…]} steps={[…]} />
 *
 * 접근성 (프롬프트 3-2, 3-3)
 *  - 단계 버튼: role="tab" + aria-selected, 지금 단계만 tabIndex=0 (로빙 탭인덱스)
 *  - ← → (및 Home/End) 키로 단계 이동, 패널은 role="tabpanel" + aria-live
 *  - '← 이전 단계' · '다음 단계 →' 는 끝에서 disabled
 *  - 지나온 단계는 '완료' 모양, 지금 단계는 주황
 *  - 공정 재생: 버튼 하나(aria-pressed), 단계당 2.8초. 사용자가 단계를 직접 고르면 재생은 멈춘다
 *  - 동작 줄이기(prefers-reduced-motion): 자동 재생 대신 마지막 단계(결과)만 보여 준다
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import s from './Stepper.module.css';

export interface Step {
  title: string;
  body: React.ReactNode;        // 무슨 일이 일어나는지
  input?: React.ReactNode;      // 들어가는 것
  output?: React.ReactNode;     // 나오는 것
  example?: React.ReactNode;    // 실제 사례 (인용 포함 가능)
}
export interface Phase { name: string; from: number; to: number } // 단계 번호(0부터) 범위, 양끝 포함

const INTERVAL = 2800;

export default function Stepper({ label, steps, phases }: { label: string; steps: Step[]; phases?: Phase[] }) {
  const uid = useId();
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const last = steps.length - 1;

  const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 자동 재생: 마지막 단계에서 멈춤
  useEffect(() => {
    if (!playing) return;
    if (cur >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setCur((c) => Math.min(c + 1, last)), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, cur, last]);

  const go = useCallback((i: number, focus = false) => {
    const n = Math.max(0, Math.min(last, i));
    setCur(n);
    if (focus) tabs.current[n]?.focus();
  }, [last]);

  const pick = (i: number, focus = false) => { setPlaying(false); go(i, focus); };

  function onKey(e: React.KeyboardEvent) {
    const map: Record<string, number> = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: last };
    if (e.key in map) { e.preventDefault(); pick(map[e.key], true); }
  }

  function togglePlay() {
    if (playing) { setPlaying(false); return; }
    if (reduce()) { setCur(last); return; }        // 움직임 없이 결과만
    if (cur >= last) setCur(0);
    setPlaying(true);
  }

  const phaseOf = (i: number) => phases?.findIndex((p) => i >= p.from && i <= p.to) ?? -1;
  const step = steps[cur];

  return (
    <section className={s.wrap} aria-label={label}>
      {phases && phases.length > 0 && (
        <div className={s.phases} aria-label="구간">
          {phases.map((p, k) => (
            <button key={p.name} type="button" className={s.phase} aria-pressed={phaseOf(cur) === k} onClick={() => pick(p.from)}>
              {p.name} <span className="mono">{p.from + 1}–{p.to + 1}</span>
            </button>
          ))}
        </div>
      )}

      <ol className={s.track} role="tablist" aria-label={`${label} 단계`} onKeyDown={onKey}>
        {steps.map((st, i) => (
          <li key={i} className={i < cur ? s.done : undefined}>
            <button
              ref={(el) => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`${uid}-t${i}`}
              aria-selected={i === cur}
              aria-controls={`${uid}-panel`}
              tabIndex={i === cur ? 0 : -1}
              onClick={() => pick(i)}
            >
              <span className={s.dot} aria-hidden="true">{i < cur ? '✓' : i + 1}</span>
              <span className={s.name}>{st.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={s.panel} role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-t${cur}`} aria-live="polite">
        <div className={s.main}>
          <p className={s.count}>{cur + 1} / {steps.length}{phases && phaseOf(cur) >= 0 ? ` · ${phases[phaseOf(cur)].name}` : ''}</p>
          <h3>{step.title}</h3>
          <div className={s.body}>{step.body}</div>
        </div>
        {(step.input || step.output || step.example) && (
          <dl className={s.side}>
            {step.input && <div><dt>들어가는 것</dt><dd>{step.input}</dd></div>}
            {step.output && <div><dt>나오는 것</dt><dd>{step.output}</dd></div>}
            {step.example && <div><dt>실제 사례</dt><dd>{step.example}</dd></div>}
          </dl>
        )}
      </div>

      <div className={s.controls}>
        <button type="button" onClick={() => pick(cur - 1)} disabled={cur === 0}>← 이전 단계</button>
        <button type="button" className={s.play} aria-pressed={playing} onClick={togglePlay}>
          {playing ? '일시정지' : cur >= last ? '처음부터 재생' : '공정 재생'}
        </button>
        <button type="button" onClick={() => pick(cur + 1)} disabled={cur === last}>다음 단계 →</button>
      </div>
    </section>
  );
}
