'use client';
/*
 * SohRouter — SOH 갈림길 계산기 (05 잔존수명 진단 그림 4)
 *  - 잰 잔존용량(끌기 · 슬라이더 · 키보드)과 진단 오차 · 경계 기준(라디오)을 고르면,
 *    [값 − 오차, 값 + 오차] 구간이 어느 경로 칸에 걸치는지 판정한다. 계산은 sohRouter.model.ts (시험: scripts/test-soh-router.mts).
 *  - 그림은 실제 폭을 재서(ResizeObserver) 좌표를 다시 계산한다 → 휴대폰에서도 글자가 작아지지 않는다.
 *  - 띠를 끌 때 세로 스크롤은 막지 않는다(touch-action: pan-y). 키보드는 슬라이더 · 라디오로.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { classify, sentence, fmt, absErr, SETS, ERRORS, PATH_INFO, type Path, type SetKey } from './sohRouter.model';
import ev from '../EvidenceTag.module.css';
import s from './SohRouter.module.css';

const FILL: Record<Path, string> = { remanufacturing: '#1b7a5a', reuse: '#8cc2ad', recycling: '#d6e8e0' };
const INK: Record<Path, string> = { remanufacturing: '#ffffff', reuse: '#0f3d2e', recycling: '#0f3d2e' };
const H = 104, PAD = 16, Z0 = 38, Z1 = 74;

export default function SohRouter() {
  const [soh, setSoh] = useState(79);
  const [errKey, setErrKey] = useState('1.8');
  const [setKey, setSetKey] = useState<SetKey>('site');
  const [w, setW] = useState(640);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const err = ERRORS.find((x) => x.key === errKey)!;
  const set = SETS[setKey];
  const e = absErr(err, soh);          // %p (상대 오차는 잰 값에 곱함)
  const v = classify(soh, e, setKey);
  const txt = sentence(v, e);
  const x = (p: number) => PAD + (p / 100) * (w - 2 * PAD);
  const toVal = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    return Math.round(Math.min(100, Math.max(0, ((clientX - r.left - PAD) / (r.width - 2 * PAD)) * 100)));
  };
  const narrow = w < 480;
  const ticks = narrow ? [0, 20, 40, 60, 80, 100] : [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <div className={s.router}>
      <div className={s.controls}>
        <fieldset className={s.seg}>
          <legend>경계 기준</legend>
          {(Object.keys(SETS) as SetKey[]).map((k) => (
            <label key={k} className={s.opt}>
              <input type="radio" name="soh-set" value={k} checked={setKey === k} onChange={() => setSetKey(k)} />
              <span><b>{SETS[k].label}</b><small>{SETS[k].note}</small></span>
            </label>
          ))}
        </fieldset>
        <fieldset className={s.seg}>
          <legend>진단 오차 <small>(그림 3의 보고값)</small></legend>
          {ERRORS.map((o) => (
            <label key={o.key} className={`${s.opt} ${s.optS}`}>
              <input type="radio" name="soh-err" value={o.key} checked={errKey === o.key} onChange={() => setErrKey(o.key)} />
              <span><b>{o.label}{o.e > 0 && <span className={s.unit}>{o.relative ? '%' : '%p'}</span>}</b></span>
            </label>
          ))}
        </fieldset>
        <p className={s.errNote}>{err.note}{err.relative && <> → 지금 값에서 ±{fmt(e)}%p</>}</p>
      </div>

      {/* 띠: 끌어서 값 바꾸기 */}
      <div
        ref={box} className={s.band}
        onPointerDown={(e) => { drag.current = true; (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId); setSoh(toVal(e.clientX)); }}
        onPointerMove={(e) => { if (drag.current) setSoh(toVal(e.clientX)); }}
        onPointerUp={() => { drag.current = false; }}
        onPointerCancel={() => { drag.current = false; }}
      >
        <svg width={w} height={H} role="img" aria-label={`잔존용량 ${soh}%, 오차 ±${fmt(e)}%p, 판정 ${txt.head}`}>
          <defs>
            <pattern id="soh-gray" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="#eef0f3" /><rect width="2.4" height="7" fill="#b9c0c9" />
            </pattern>
          </defs>
          {set.bands.map((b) => {
            const x0 = x(b.from), x1 = x(b.to), bw = x1 - x0;
            const fill = b.path ? FILL[b.path] : 'url(#soh-gray)';
            const label = b.path ? PATH_INFO[b.path].name : '문헌마다 다름';
            const fits = bw > (b.path ? 52 : 76);
            return (
              <g key={b.from}>
                <rect x={x0} y={Z0} width={bw} height={Z1 - Z0} fill={fill} />
                {fits && <text x={x0 + bw / 2} y={(Z0 + Z1) / 2 + 5} textAnchor="middle" className={s.zt} fill={b.path ? INK[b.path] : '#3b4350'}>{label}</text>}
              </g>
            );
          })}
          <rect x={x(0)} y={Z0} width={x(100) - x(0)} height={Z1 - Z0} fill="none" stroke="#111214" strokeWidth="1" />
          {/* 눈금 */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={Z1} y2={Z1 + 5} stroke="#111214" strokeWidth="1" />
              <text x={x(t)} y={Z1 + 19} textAnchor="middle" className={s.tick}>{t}{t === 100 ? '%' : ''}</text>
            </g>
          ))}
          {/* 오차 구간: 치수선 (양 끝 꺾쇠) */}
          {e > 0 && (
            <g>
              <rect x={x(v.lo)} y={Z0} width={Math.max(1, x(v.hi) - x(v.lo))} height={Z1 - Z0} fill="rgba(17,18,20,.16)" />
              <line x1={x(v.lo)} x2={x(v.hi)} y1={28} y2={28} stroke="#111214" strokeWidth="1.4" />
              <path d={`M${x(v.lo)} 22 V34 M${x(v.hi)} 22 V34`} stroke="#111214" strokeWidth="1.4" />
            </g>
          )}
          {/* 잰 값 */}
          <line x1={x(soh)} x2={x(soh)} y1={20} y2={Z1 + 2} stroke="#111214" strokeWidth="2.4" />
          <circle cx={x(soh)} cy={Z1 + 2} r={6} fill="#fff" stroke="#111214" strokeWidth="2" />
          <text x={Math.min(w - PAD - 2, Math.max(PAD + 2, x(soh)))} y={14} textAnchor={x(soh) < PAD + 30 ? 'start' : x(soh) > w - PAD - 30 ? 'end' : 'middle'} className={s.val}>{soh}%{e > 0 && ` ± ${fmt(e)}`}</text>
        </svg>
      </div>

      {setKey === 'lit' && (
        <p className={s.legend}><svg width="22" height="12" aria-hidden="true"><rect width="22" height="12" fill="url(#soh-gray)" stroke="#9aa3ae" /></svg> 빗금 띠: 문헌마다 경계가 다른 구간 — 여기에 걸리면 두 경로 모두 후보</p>
      )}
      <label className={s.slider}>
        <span>잰 잔존용량</span>
        <input type="range" min={0} max={100} step={1} value={soh} onChange={(e) => setSoh(Number(e.target.value))} aria-valuetext={`${soh}%`} />
        <output className={s.out}>{soh}%</output>
      </label>

      {/* 판정 */}
      <div className={s.result} aria-live="polite">
        <p className={s.rLabel}>판정</p>
        <p className={s.rHead}>{txt.head}</p>
        <p className={s.rBody}>{txt.body}</p>
        <ul className={s.rGo}>
          {v.paths.map((p) => (
            <li key={p}><Link href={`/topics/${p}`}><span className={s.rNo}>{PATH_INFO[p].no}</span> {PATH_INFO[p].name} — {PATH_INFO[p].to} →</Link></li>
          ))}
        </ul>
      </div>

      {/* 이 계산의 근거 */}
      <dl className={s.src}>
        <div>
          <dt>경계</dt>
          <dd>
            {set.refs.length === 0
              ? <><span className={`${ev.tag} ${ev.author}`}>조사자 판단</span> 이 사이트 계단 그림의 어림값</>
              : <><span className={`${ev.tag} ${ev.academic}`}>학술 문헌</span> {set.note} {set.refs.map((n) => <a key={n} href={`#ref-${n}`}>[{n}]</a>)}</>}
          </dd>
        </div>
        <div>
          <dt>오차</dt>
          <dd>
            {err.refs.length === 0
              ? <>없음으로 두고 계산</>
              : <><span className={`${ev.tag} ${ev.academic}`}>학술 문헌</span> {err.note} {err.refs.map((n) => <a key={n} href={`#ref-${n}`}>[{n}]</a>)}</>}
          </dd>
        </div>
        <div>
          <dt>판정 방식</dt>
          <dd><span className={`${ev.tag} ${ev.author}`}>조사자 판단</span> 논문의 평균 오차를 그대로 ± 폭으로 쓴 단순 모형입니다(상대 오차는 잰 값에 곱해 %p로 바꿈). 실제로 틀릴 확률을 계산한 것은 아닙니다.</dd>
        </div>
      </dl>
    </div>
  );
}
