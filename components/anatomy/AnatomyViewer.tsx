'use client';
/*
 * AnatomyViewer — 해부도 본체
 * - 부위 번호 버튼 4개(aria-pressed). 올리면(또는 초점) 덮개가 비치고, 누르면 그 부위로 확대 + 덮개가 열린다.
 * - '덮개 열어 보기' 토글(aria-pressed).
 * - ?part=cell|module|bms|case 로 들어오면 그 부위가 고른 상태로 열리고, 고르면 주소도 바뀐다.
 * - 확대는 viewBox 를 0.45초 동안 옮긴다. 동작 줄이기 설정이면 바로 바뀐다.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Box2, PartKey } from '@/lib/pack';
import { ANATOMY, PATH_LABEL, isPartKey, type PathKey } from '@/data/anatomy';
import { topicBySlug } from '@/data/topics';
import s from './anatomy.module.css';

const PATHS: PathKey[] = ['remanufacturing', 'reuse', 'recycling', 'upcycling'];

function parseBox(v: string): Box2 { const [a, b, c, d] = v.split(/\s+/).map(Number); return [a, b, c, d]; }

/* 부위 범위를 전체 그림과 같은 가로세로 비율로 넓혀서, 확대해도 그림 칸 크기가 그대로이게 한다 */
function fit(part: Box2, full: Box2): Box2 {
  const ratio = full[2] / full[3];
  let [x, y, w, h] = part;
  const pad = Math.max(w, h) * 0.18;
  x -= pad; y -= pad; w += pad * 2; h += pad * 2;
  if (w / h > ratio) { const nh = w / ratio; y -= (nh - h) / 2; h = nh; } else { const nw = h * ratio; x -= (nw - w) / 2; w = nw; }
  if (w > full[2]) return full;
  return [x, y, w, h];
}

export default function AnatomyViewer({ svg, viewBox, zoom }: { svg: string; viewBox: string; zoom: Record<PartKey, Box2> }) {
  const full = parseBox(viewBox);
  const [sel, setSel] = useState<PartKey | null>(null);
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState<PartKey | null>(null);
  const [vb, setVb] = useState<Box2>(full);
  const vbRef = useRef<Box2>(full);
  const raf = useRef(0);

  /* viewBox 를 목표로 옮기기 */
  const moveTo = useCallback((to: Box2) => {
    cancelAnimationFrame(raf.current);
    const from = vbRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { vbRef.current = to; setVb(to); return; }
    const t0 = performance.now(), dur = 450;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const cur = from.map((v, i) => v + (to[i] - v) * e) as Box2;
      vbRef.current = cur; setVb(cur);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  /* 고르기: 상태 · 주소 · 확대를 함께 바꾼다 */
  const choose = useCallback((k: PartKey | null, push = true) => {
    setSel(k);
    if (k) setOpen(true);
    moveTo(k ? fit(zoom[k], full) : full);
    if (push) {
      const url = new URL(window.location.href);
      if (k) url.searchParams.set('part', k); else url.searchParams.delete('part');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveTo, zoom, viewBox]);

  /* 처음 열릴 때와 뒤로 · 앞으로 갈 때 주소의 ?part= 읽기 */
  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get('part');
      choose(isPartKey(v) ? v : null, false);
    };
    read();
    window.addEventListener('popstate', read);
    return () => { window.removeEventListener('popstate', read); cancelAnimationFrame(raf.current); };
  }, [choose]);

  const p = ANATOMY.find((x) => x.k === sel);
  const lidState = open ? 'open' : peek ? 'peek' : 'closed';

  return (
    <div className={s.viewer}>
      <div className={s.stage} data-sel={sel ?? 'none'} data-lid={lidState} style={{ aspectRatio: `${full[2]} / ${full[3]}` }}>
        <svg className={s.svg} viewBox={vb.map((v) => v.toFixed(2)).join(' ')} role="img"
          aria-label={`배터리팩 도해. 덮개 ${open ? '열림' : '닫힘'}${p ? `, ${p.name} 확대` : ', 전체 보기'}`}
          dangerouslySetInnerHTML={{ __html: svg }} />
      </div>

      <div className={s.side}>
        <div className={s.controls}>
          <button type="button" className={s.lidBtn} aria-pressed={open} onClick={() => setOpen((v) => !v)}>
            덮개 열어 보기
          </button>
          <button type="button" className={s.allBtn} onClick={() => choose(null)} disabled={!sel}>전체 보기</button>
        </div>

        <div className={s.parts} role="group" aria-label="부위 고르기">
          {ANATOMY.map((x) => (
            <button key={x.k} type="button" aria-pressed={sel === x.k} className={s.partBtn}
              onClick={() => choose(sel === x.k ? null : x.k)}
              onMouseEnter={() => setPeek(x.k)} onMouseLeave={() => setPeek(null)}
              onFocus={() => setPeek(x.k)} onBlur={() => setPeek(null)}>
              <span className="mono">{x.no}</span>
              <span>{x.name}<small>{x.short}</small></span>
            </button>
          ))}
        </div>

        <div className={s.info} aria-live="polite">
          {p ? (
            <>
              <p className={s.infoName}><span className="mono">{p.no}</span> {p.name}</p>
              <p className={s.infoShort}>{p.short}</p>
              <p>{p.inside}</p>
              <p className={s.pathsLabel}>이 부위에서 갈리는 처리 경로</p>
              <ul className={s.paths}>
                {PATHS.map((k) => (
                  <li key={k} data-on={p.paths.includes(k)}>
                    {p.paths.includes(k) ? <Link href={`/topics/${k}`}>{PATH_LABEL[k]}</Link> : <span>{PATH_LABEL[k]}</span>}
                    <span className="vh">{p.paths.includes(k) ? ' (해당)' : ' (해당 없음)'}</span>
                  </li>
                ))}
              </ul>
              <p>{p.route}</p>
              <p className={s.pathsLabel}>더 읽기</p>
              <ul className={s.more}>
                {p.topics.map((slug) => { const t = topicBySlug(slug)!; return (
                  <li key={slug}><Link href={`/topics/${slug}`}><span className="mono">{t.no}</span> {t.title}</Link></li>
                ); })}
              </ul>
            </>
          ) : (
            <p className={s.hint}>번호를 누르면 그 부위로 확대하고 설명을 보여 줍니다. 번호에 마우스를 올리면 덮개 아래가 비칩니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
