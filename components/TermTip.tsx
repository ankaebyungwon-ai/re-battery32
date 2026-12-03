'use client';
/*
 * TermTip — 용어 말풍선 (Term 이 서버에서 글을 넘겨 준다)
 *  - 문단(<p>) 안에 들어가므로 모두 <span>. 버튼을 누르면 열리고, 다시 누르기 · Esc · 바깥 누르기로 닫힌다.
 *  - Esc 로 닫으면 초점이 버튼으로 돌아온다. 한 번에 하나만 열린다(다른 말풍선이 열리면 닫힘).
 *  - 말풍선은 화면에 고정(position: fixed)해 버튼 바로 아래에 띄운다 — 표 · 그림처럼 넘치면 잘리는 상자 안에서도 보이게.
 *    열린 뒤 크기를 재서 화면 밖으로 나가지 않게 당기고, 아래 자리가 모자라면 버튼 위로 올린다. 스크롤 · 창 크기가 바뀌면 다시 잰다.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ev from './EvidenceTag.module.css';
import s from './Term.module.css';

interface Props {
  id: string; term: string; aka?: string; short: string; site?: string;
  tier?: 'academic' | 'policy' | 'company' | 'author'; tierLabel?: string;
  refs?: number[]; policy?: string[]; note?: string; shortRefs?: number[]; children: React.ReactNode;
}

const OPEN_EVENT = 'rb-term-open';

export default function TermTip({ id, term, aka, short, site, tier, tierLabel, refs, policy, note, shortRefs, children }: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const pid = useId();
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLSpanElement>(null);

  // 열리면: 다른 말풍선 닫기 · 바깥 누르기 / Esc 로 닫기
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: pid }));
    const onOther = (e: Event) => { if ((e as CustomEvent).detail !== pid) setOpen(false); };
    const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    window.addEventListener(OPEN_EVENT, onOther);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOther);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, pid]);

  // 버튼 기준으로 자리 잡기 (화면 밖으로 나가지 않게)
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const place = () => {
      const b = btn.current?.getBoundingClientRect(), p = pop.current?.getBoundingClientRect();
      if (!b || !p) return;
      const vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 12, gap = 8;
      const left = Math.max(pad, Math.min(b.left, vw - pad - p.width));
      const below = b.bottom + gap, above = b.top - gap - p.height;
      const top = below + p.height <= vh - pad || above < pad ? below : above;
      setPos({ left, top });
    };
    place();
    window.addEventListener('scroll', place, { capture: true, passive: true });
    window.addEventListener('resize', place);
    return () => { window.removeEventListener('scroll', place, { capture: true }); window.removeEventListener('resize', place); };
  }, [open]);

  return (
    <span className={s.wrap} ref={wrap}>
      <button
        ref={btn} type="button" className={s.btn}
        aria-expanded={open} aria-controls={pid}
        onClick={() => setOpen((v) => !v)}
      >
        {children}<span className="vh"> — 용어 풀이 {open ? '닫기' : '열기'}</span>
      </button>
      {open && (
        <span id={pid} className={s.pop} role="group" aria-label={`용어 풀이: ${term}`} ref={pop} style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }}>
          <span className={s.head}><b>{term}</b>{aka && <span className={s.aka}>{aka}</span>}</span>
          <span className={s.short}>{short}{shortRefs?.map((n) => <a key={n} className={s.sref} href={`/references#ref-${n}`}>[{n}]</a>)}</span>
          {site && (
            <span className={s.site}>
              <span className={s.siteL}>이 사이트에서</span>
              {site}
              <span className={s.src}>
                {tier && tierLabel && <span className={`${ev.tag} ${ev[tier]}`}>{tierLabel}</span>}
                {refs?.map((n) => <a key={n} href={`/references#ref-${n}`}>[{n}]</a>)}
                {policy?.map((p) => <a key={p} href={`/references#pol-${p}`}>[{p}]</a>)}
              </span>
            </span>
          )}
          {note && (
            <span className={s.note}>
              <span className={`${ev.tag} ${ev.author}`}>조사자 판단</span> {note}
            </span>
          )}
          <Link className={s.more} href={`/glossary#t-${id}`}>용어 모음에서 보기 →</Link>
        </span>
      )}
    </span>
  );
}
