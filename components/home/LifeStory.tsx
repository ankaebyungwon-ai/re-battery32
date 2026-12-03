'use client';
/*
 * LifeStory — 홈 INTRO: 배터리 순환 7장면 애니메이션 (그림은 lib/lifeScenes.ts 가 서버에서 그림)
 *
 *  1 사용 · 충전 → 2 회수 · 진단 → 3 재사용 → 4 방전 · 해체 → 5 파쇄 · 분리 → 6 소재 회수 → 7 새 배터리 → 다시 1
 *
 * 움직임은 CSS(story.module.css)가 맡고, 여기서는 '지금 장면'과 시간만 관리한다.
 *  - 장면을 켜면(data-pos=on) 그 안의 애니메이션이 처음부터 돈다. 나가는 장면(out)은 하던 움직임 그대로 빠진다.
 *  - 장면 전환은 카메라가 공정을 따라 옆으로 옮겨 가듯: 앞으로 가면 새 장면이 오른쪽 화면 밖에서 밀려 들어오고
 *    앞 장면은 왼쪽 화면 밖으로 밀려난다(뒤로 가면 반대). 두 장면이 한 띠로 이어져 함께 움직인다.
 *    장면마다 data-pos = on(지금) · out(나가는 중) · idle(들어올 쪽 화면 밖에 대기), --dir = 1 / -1.
 *  - 재생/일시정지(aria-pressed). 일시정지하면 CSS 애니메이션도 그 자리에서 멈춘다.
 *  - 단계 버튼을 누르면 그 장면을 한 번 보여 주고 멈춘다.
 *  - 동작 줄이기 설정이면 자동 재생 없이 장면마다 완성된 모습만 보여 준다.
 *  - 화면 밖으로 나가거나 탭이 가려지면 시간을 멈춘다.
 * SOH 값은 흐름을 보여 주는 예시다(개념 그림). 갈림 기준(80 · 60%)의 근거는 02 재사용 주제에 있다.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { topicBySlug } from '@/data/topics';
import s from './story.module.css';

interface Step { n: number; label: string; slug: string; story: string }

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));

/* 장면별 SOH (예시 값). null 이면 표시를 숨긴다 */
function soh(k: number, u: number): number | null {
  if (k === 0) return Math.round(100 - 28 * seg(u, 0.1, 0.9));
  if (k === 1) return 72;
  if (k === 2) return Math.round(72 - 16 * seg(u, 0.2, 0.9));
  return null;
}

export default function LifeStory({ steps, dur }: { steps: Step[]; dur: number[] }) {
  const N = steps.length;
  /* 장면 그림은 크기가 커서 HTML 에 넣지 않고 /life-scenes.json 에서 받아 온다 */
  const [art, setArt] = useState<{ defs: string; scenes: string[] } | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/life-scenes.json').then((r) => r.json()).then((d) => { if (alive) setArt(d); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  // 지금 켜진 장면(on, 다시 켤 때 잠깐 -1) · 나가는 장면(out) · 방향(dir: 1 앞으로, -1 뒤로)
  const [view, setView] = useState({ on: 0, out: -1, dir: 1 });
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const st = useRef({ k: 0, u: 0, mode: 'auto' as 'auto' | 'single', playing: true, visible: true, last: 0 });

  const paint = useCallback((k: number, u: number) => {
    if (bar.current) bar.current.style.width = `${(u * 100).toFixed(1)}%`;
    const h = hud.current;
    if (!h) return;
    const v = soh(k, u);
    h.style.opacity = v === null ? '0' : '1';
    if (v === null) return;
    const val = h.querySelector<HTMLElement>('[data-v]'), fill = h.querySelector<HTMLElement>('[data-f]'), note = h.querySelector<HTMLElement>('[data-n]');
    if (val) val.textContent = `${v}%`;
    if (fill) { fill.style.width = `${v}%`; fill.style.background = v >= 80 ? '#1b7a5a' : v >= 60 ? '#9a5b00' : '#c55410'; }
    if (note) note.textContent = v >= 80 ? '재제조 가능' : v >= 60 ? '재사용 구간' : '재활용 구간';
  }, []);

  /* 장면 바꾸기. ① 새 방향으로 대기 자리를 먼저 잡고(이때 앞 장면은 나가기 시작) ② 두 프레임 뒤 새 장면을 켠다.
     같은 장면이면 껐다 켜서 애니메이션을 처음부터 */
  const show = useCallback((k: number, dir = 1) => {
    const S = st.current;
    const out = S.k === k ? -1 : S.k;
    S.k = k; S.u = 0;
    setScene(k);
    setView({ on: -1, out, dir });
    requestAnimationFrame(() => requestAnimationFrame(() => setView({ on: k, out, dir })));
    paint(k, 0);
  }, [paint]);

  useEffect(() => {
    const S = st.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduced(mq.matches);
      if (mq.matches) { S.playing = false; setPlaying(false); S.u = 1; paint(S.k, 0.95); }
    };
    apply();
    mq.addEventListener('change', apply);
    const io = new IntersectionObserver(([e]) => { S.visible = e.isIntersecting; }, { threshold: 0.1 });
    if (root.current) io.observe(root.current);
    let raf = 0;
    const tick = (now: number) => {
      const dt = S.last ? Math.min(0.1, (now - S.last) / 1000) : 0;
      S.last = now;
      if (S.playing && S.visible && !document.hidden) {
        S.u += dt / dur[S.k];
        if (S.u >= 1) {
          if (S.mode === 'auto') show((S.k + 1) % N);
          else { S.u = 1; S.playing = false; setPlaying(false); }
        }
        paint(S.k, Math.min(S.u, 1));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); mq.removeEventListener('change', apply); };
  }, [N, dur, paint, show]);

  const go = (k: number) => {
    const S = st.current;
    if (reduced) { S.k = k; setScene(k); setView({ on: k, out: -1, dir: 1 }); paint(k, 0.95); return; }
    const dir = k >= S.k ? 1 : -1;
    S.mode = 'single'; S.playing = true; setPlaying(true);
    show(k, dir);
  };
  const toggle = () => {
    const S = st.current;
    if (S.playing) { S.playing = false; setPlaying(false); return; }
    S.mode = 'auto'; S.playing = true; setPlaying(true);
    if (S.u >= 1) show((S.k + 1) % N);
  };

  const cur = steps[scene], t = topicBySlug(cur.slug)!;
  return (
    <div className={s.story} ref={root}>
      <div className={s.stage} data-paused={!playing}>
        <svg viewBox="0 0 800 450" className={s.svg} style={{ ['--dir' as string]: view.dir }} role="img" aria-label={`배터리 순환 그림 ${cur.n}단계: ${cur.label}`} aria-busy={!art}>
          {!art && <text x="400" y="230" textAnchor="middle" className={s.loading}>그림을 불러오는 중…</text>}
          {art && <defs dangerouslySetInnerHTML={{ __html: art.defs }} />}
          {art?.scenes.map((html, i) => (
            <g key={i} className="ls-scene" data-on={view.on === i} data-pos={view.on === i ? 'on' : view.out === i ? 'out' : 'idle'} style={{ ['--d' as string]: `${dur[i]}s` }} dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </svg>
        <div className={s.hud} ref={hud} aria-hidden="true">
          <span className={s.hudL}>남은 성능(SOH)</span>
          <span className={s.hudV} data-v>100%</span>
          <span className={s.hudBar}><span data-f /></span>
          <span className={s.hudN} data-n>재제조 가능</span>
        </div>
      </div>

      <div className={s.controls}>
        {!reduced && (
          <button type="button" className={s.play} aria-pressed={playing} onClick={toggle} aria-label={playing ? '순환 애니메이션 일시정지' : '순환 애니메이션 재생'}>
            {playing ? <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2 L14 8 L4 14 Z" /></svg>}
          </button>
        )}
        <ol className={s.steps} aria-label="배터리 순환 단계">
          {steps.map((x, i) => (
            <li key={x.n}>
              <button type="button" onClick={() => go(i)} aria-current={i === scene ? 'step' : undefined} className={s.step}>
                <span className="mono">{x.n}</span> {x.label}
                {i === scene && <span className={s.prog} aria-hidden="true"><span ref={bar} /></span>}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.caption} aria-live={playing ? 'off' : 'polite'} style={{ ['--dir' as string]: view.dir }}>
        {/* 장면이 바뀌면 설명도 같은 방향에서 들어온다 (key 로 새로 그림) */}
        <div key={scene} className={s.capIn}>
          <p className={s.capHead}><span className="mono">{cur.n} / {N}</span> <b>{cur.label}</b></p>
          <p>{cur.story}</p>
          <p className={s.capLink}><Link href={`/topics/${t.slug}`}>{t.no} {t.title} 자세히 →</Link>{scene === N - 1 && <span className={s.capBack}>↺ 새 배터리는 다시 1 사용으로</span>}</p>
        </div>
      </div>
      <p className={s.note}><span className={s.concept}>개념 그림</span> 실제 해체 · 파쇄 · 제련 설비 사진을 참고해 직접 그린 순환 과정입니다. SOH 값은 흐름을 보여 주는 예시이고, 갈림 기준(80% · 60%)의 근거는 <Link href="/topics/reuse">02 재사용</Link>에 있습니다.</p>
    </div>
  );
}
