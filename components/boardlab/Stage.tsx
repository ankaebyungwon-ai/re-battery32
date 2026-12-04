'use client';
/*
 * Stage — 3D 보드 무대 + 이름표 + 부품 목록 + 퀴즈 · 조립 판.
 * three.js(scene.ts)는 화면에 들어올 때 동적으로 불러온다.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ATTACHED, BOARDS, BOARD_KEYS, PIN_KIND_COLOR, PIN_KIND_LABEL, type BoardKey, type PinKind } from './boards';
import type { Hit, LabCtl, View } from './scene';
import s from './boardlab.module.css';

export type StageCmd = { type: 'quiz' | 'assemble' | 'focus'; id?: string; n: number };

const VIEWS: { v: View; t: string }[] = [{ v: 'iso', t: '3/4' }, { v: 'top', t: '위' }, { v: 'bottom', t: '아래' }, { v: 'front', t: '앞' }];
const QUIZ_N = 6;

/* 받침에 따라 조사 고르기: 받침 있으면 a, 없으면 b. 한글이 아니면 'a(b)' */
function josa(word: string, a: string, b: string) {
  const c = word.trim().slice(-1).charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) return word + ((c - 0xac00) % 28 ? a : b);
  if (/[0-9]$/.test(word)) return word + ('013678'.includes(word.slice(-1)) ? a : b);
  if (/[A-Za-z]$/.test(word)) return word + (/[LMNRlmnr]$/.test(word) ? a : b);
  return `${word}${a}(${b})`;
}

function shuffle<T>(a: T[], seed = Date.now()): T[] {
  const r = [...a]; let x = seed % 2147483647 || 1;
  for (let i = r.length - 1; i > 0; i--) { x = (x * 48271) % 2147483647; const j = x % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

interface Quiz { order: string[]; i: number; score: number; tries: number; hinted: boolean; msg: string; tone: 'ok' | 'bad' | ''; done: boolean }
interface Asm { tray: string[]; placed: string[]; soldered: string[]; pick: string | null; misses: number; msg: string; tone: 'ok' | 'bad' | '' }

export default function Stage({ board, onBoard, cmd }: { board: BoardKey; onBoard: (k: BoardKey) => void; cmd: StageCmd | null }) {
  const B = BOARDS[board];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const ctl = useRef<LabCtl | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>('iso');
  const [rotate, setRotate] = useState(false);
  const [labels, setLabels] = useState(true);
  const [pinColors, setPinColors] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [pinInfo, setPinInfo] = useState<{ name: string; kind: string; note: string } | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; t: string } | null>(null);
  const [zoomHint, setZoomHint] = useState(false);
  const [mode, setMode] = useState<'explore' | 'quiz' | 'assemble'>('explore');
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [asm, setAsm] = useState<Asm | null>(null);
  const live = useRef<HTMLParagraphElement>(null);

  const name = useCallback((id: string) => B.parts.find((p) => p.id === id)?.short ?? id, [B]);
  const quizRef = useRef(quiz); quizRef.current = quiz;
  const asmRef = useRef(asm); asmRef.current = asm;
  const modeRef = useRef(mode); modeRef.current = mode;

  /* ── 3D 무대 켜기 ── */
  useEffect(() => {
    let alive = true;
    let hintTimer = 0;
    const el = wrapRef.current!;
    const start = () => {
      import('./scene').then(({ createLab }) => {
        if (!alive || !canvasRef.current) return;
        try {
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          ctl.current = createLab(canvasRef.current, overlayRef.current!, {
            onHover(h, x, y) {
              const r = wrapRef.current?.getBoundingClientRect();
              if (!h || !r || h.type === 'footprint') { setTip(null); return; }
              const t = h.type === 'pin'
                ? `${h.name} · ${PIN_KIND_LABEL[h.kind as PinKind]}${h.note ? ` · ${h.note}` : ''}`
                : modeRef.current === 'quiz' ? '이 부품일까요?' : BOARDS[boardRef.current].parts.find((p) => p.id === h.id)?.name ?? '';
              setTip({ x: x - r.left, y: y - r.top, t });
            },
            onPick(h) { pickRef.current(h); },
            onZoomHint() { setZoomHint(true); window.clearTimeout(hintTimer); hintTimer = window.setTimeout(() => setZoomHint(false), 1600); },
          }, { reduced });
          ctl.current.setBoard(boardRef.current);
          setReady(true);
        } catch { setFailed(true); }
      }).catch(() => setFailed(true));
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); window.clearTimeout(hintTimer); ctl.current?.dispose(); ctl.current = null; };
  }, []);

  const boardRef = useRef(board); boardRef.current = board;
  useEffect(() => {
    if (!ready) return;
    ctl.current?.setBoard(board);
    ctl.current?.setPinColors(pinColors);
    setSel(null); setPinInfo(null); setQuiz(null); setAsm(null); setMode('explore'); ctl.current?.setMode('explore');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, ready]);
  useEffect(() => { ctl.current?.setAutoRotate(rotate); }, [rotate, ready]);
  useEffect(() => { ctl.current?.setPinColors(pinColors); }, [pinColors, ready]);

  const announce = (t: string) => { if (live.current) live.current.textContent = t; };

  /* ── 고르기 ── */
  const selectPart = useCallback((id: string | null, fly = true) => {
    setSel(id); setPinInfo(null);
    ctl.current?.select(id, fly);
  }, []);

  const answerQuiz = useCallback((id: string) => {
    const q = quizRef.current; if (!q || q.done) return;
    const target = q.order[q.i];
    if (id === target) {
      const first = q.tries === 0 && !q.hinted;
      ctl.current?.flash(id, 'ok', 900);
      const nq = { ...q, score: q.score + (first ? 1 : 0), msg: `맞아요! ${name(id)}${first ? ' · 1점' : ''}`, tone: 'ok' as const };
      setQuiz(nq); announce(nq.msg);
      window.setTimeout(() => setQuiz((cur) => cur && cur.i === q.i ? (cur.i + 1 >= cur.order.length ? { ...cur, done: true, msg: '', tone: '' } : { ...cur, i: cur.i + 1, tries: 0, hinted: false, msg: '', tone: '' }) : cur), 950);
    } else {
      ctl.current?.flash(id, 'bad', 700);
      const nq = { ...q, tries: q.tries + 1, msg: `그건 ${josa(name(id), '이에요', '예요')}. 다시 찾아보세요.`, tone: 'bad' as const };
      setQuiz(nq); announce(nq.msg);
    }
  }, [name]);

  const dropOn = useCallback((fp: string) => {
    const a = asmRef.current; if (!a) return;
    if (!a.pick) { setAsm({ ...a, msg: '먼저 아래 접시에서 부품을 고르세요.', tone: 'bad' }); return; }
    if (fp === a.pick) {
      ctl.current?.place(fp);
      const na = { ...a, tray: a.tray.filter((x) => x !== fp), placed: [...a.placed, fp], pick: null, msg: `${josa(name(fp), '을', '를')} 제자리에 놓았어요. 납땜해 주세요.`, tone: 'ok' as const };
      setAsm(na); announce(na.msg);
    } else {
      const na = { ...a, misses: a.misses + 1, msg: `그 자리는 ${name(fp)} 자리예요.`, tone: 'bad' as const };
      setAsm(na); announce(na.msg);
    }
  }, [name]);

  const pickRef = useRef<(h: Hit | null) => void>(() => {});
  pickRef.current = (h) => {
    const m = modeRef.current;
    if (m === 'quiz') { if (h && h.type !== 'footprint') answerQuiz(h.type === 'pin' ? h.part : h.id); return; }
    if (m === 'assemble') {
      if (h?.type === 'footprint') dropOn(h.id);
      else if (h?.type === 'part' && asmRef.current?.placed.includes(h.id)) solder(h.id);
      return;
    }
    if (!h) { selectPart(null, false); return; }
    if (h.type === 'pin') { setSel(h.part); ctl.current?.select(h.part, false); setPinInfo({ name: h.name, kind: h.kind, note: h.note }); return; }
    if (h.type === 'part') selectPart(h.id);
  };

  const solder = (id: string) => {
    const a = asmRef.current; if (!a || !a.placed.includes(id)) return;
    ctl.current?.flash(id, 'solder', 700);
    const soldered = [...a.soldered, id];
    const placed = a.placed.filter((x) => x !== id);
    const done = a.tray.length === 0 && placed.length === 0;
    const na = { ...a, placed, soldered, msg: done ? `다 됐어요! 부품 ${soldered.length}개를 모두 납땜했어요 · 틀린 자리 ${a.misses}번` : `${name(id)} 납땜 완료.`, tone: 'ok' as const };
    setAsm(na); announce(na.msg);
  };

  /* ── 퀴즈 · 조립 시작 ── */
  const startQuiz = useCallback(() => {
    const order = shuffle(BOARDS[boardRef.current].parts.map((p) => p.id)).slice(0, QUIZ_N);
    setQuiz({ order, i: 0, score: 0, tries: 0, hinted: false, msg: '', tone: '', done: false });
    setAsm(null); setMode('quiz'); ctl.current?.setMode('quiz'); setSel(null); ctl.current?.select(null, false); setPinInfo(null);
    setRotate(false); ctl.current?.setView('iso'); setView('iso');
  }, []);
  const startAsm = useCallback(() => {
    const ids = BOARDS[boardRef.current].parts.map((p) => p.id).filter((id) => !ATTACHED[id]);
    setAsm({ tray: shuffle(ids), placed: [], soldered: [], pick: null, misses: 0, msg: '', tone: '' });
    setQuiz(null); setMode('assemble'); ctl.current?.setMode('assemble'); setSel(null); ctl.current?.select(null, false); setPinInfo(null);
    setRotate(false); ctl.current?.setView('iso'); setView('iso');
    window.setTimeout(() => ctl.current?.disassemble(ids), 150);
  }, []);
  const exitMode = () => { setMode('explore'); setQuiz(null); setAsm(null); ctl.current?.setMode('explore'); };

  useEffect(() => {
    if (!cmd) return;
    wrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const go = () => {
      if (cmd.type === 'quiz') startQuiz();
      else if (cmd.type === 'assemble') startAsm();
      else if (cmd.id) { if (modeRef.current !== 'explore') exitMode(); selectPart(cmd.id); }
    };
    if (ctl.current) go(); else { const t = window.setInterval(() => { if (ctl.current) { window.clearInterval(t); go(); } }, 120); return () => window.clearInterval(t); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cmd]);

  const selPart = sel ? B.parts.find((p) => p.id === sel) : null;
  const curQ = quiz && !quiz.done ? B.parts.find((p) => p.id === quiz.order[quiz.i]) : null;
  const usedKinds = useMemo(() => [...new Set(B.headers.flatMap((h) => h.pins.map((p) => p.kind)))] as PinKind[], [B]);

  return (
    <div className={s.stageBlock}>
      <div className={s.boardTabs} role="radiogroup" aria-label="보드 고르기">
        {BOARD_KEYS.map((k, i) => (
          <button key={k} type="button" role="radio" aria-checked={board === k} className={board === k ? s.on : ''} onClick={() => onBoard(k)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              e.preventDefault();
              const nk = BOARD_KEYS[(i + (e.key === 'ArrowRight' ? 1 : BOARD_KEYS.length - 1)) % BOARD_KEYS.length];
              onBoard(nk);
              (e.currentTarget.parentElement?.querySelector(`[data-k="${nk}"]`) as HTMLElement)?.focus();
            }}
            data-k={k} tabIndex={board === k ? 0 : -1}>
            <span className={s.tabName}>{BOARDS[k].name}</span>
            <span className={`mono ${s.tabMeta}`}>{BOARDS[k].maker} · {BOARDS[k].year} · {BOARDS[k].logic}</span>
          </button>
        ))}
      </div>

      <div className={s.stageGrid}>
        <div className={s.viewport}>
          <div className={s.canvasBox} ref={wrapRef}>
          <canvas ref={canvasRef} className={s.canvas} aria-label={`${B.name} 3D 모델. 끌어서 돌리고, 부품을 누르면 설명이 나옵니다.`} role="img" />
          <div className={s.overlay} ref={overlayRef} aria-hidden={mode !== 'explore' && mode !== 'assemble'}>
            {ready && labels && mode === 'explore' && B.parts.map((p) => (
              <button key={p.id} type="button" data-anchor={p.id} className={`${s.pinLabel} ${sel === p.id ? s.pinLabelOn : ''}`}
                onClick={() => selectPart(sel === p.id ? null : p.id)} aria-label={`${p.no} ${p.name}`}>
                <span className="mono">{p.no}</span>{sel === p.id && <em>{p.short}</em>}
              </button>
            ))}
            {ready && mode === 'assemble' && asm && B.parts.filter((p) => !ATTACHED[p.id] && asm.tray.includes(p.id)).map((p, i) => (
              <button key={p.id} type="button" data-anchor={p.id} data-ghost="1" className={s.fpMark} onClick={() => dropOn(p.id)} aria-label={`빈 자리 ${i + 1}`}>
                <span aria-hidden="true">+</span>
              </button>
            ))}
          </div>
          {!ready && !failed && <p className={s.loading}>보드를 만드는 중…</p>}
          {failed && <p className={s.loading}>이 브라우저에서는 3D를 그릴 수 없어요(WebGL 필요). 아래 수업과 작업대는 그대로 쓸 수 있어요.</p>}
          {tip && <div className={s.tip} style={{ left: tip.x, top: tip.y }}>{tip.t}</div>}
          {zoomHint && <div className={s.zoomHint}>확대하려면 Ctrl(⌘)을 누른 채 휠을 굴리거나, 터치패드를 집어 주세요</div>}

          <div className={s.toolbar} role="toolbar" aria-label="3D 보기 도구">
            <div className={s.seg} role="group" aria-label="시점">
              {VIEWS.map((x) => (
                <button key={x.v} type="button" aria-pressed={view === x.v} onClick={() => { setView(x.v); ctl.current?.setView(x.v); }}>{x.t}</button>
              ))}
            </div>
            <button type="button" aria-pressed={rotate} onClick={() => setRotate(!rotate)}>회전</button>
            {mode === 'explore' && <button type="button" aria-pressed={labels} onClick={() => setLabels(!labels)}>이름표</button>}
            {mode === 'explore' && <button type="button" aria-pressed={pinColors} onClick={() => setPinColors(!pinColors)}>핀 색</button>}
            <button type="button" aria-label="확대" onClick={() => ctl.current?.zoom(0.8)}>＋</button>
            <button type="button" aria-label="축소" onClick={() => ctl.current?.zoom(1.25)}>－</button>
          </div>
          </div>

          {/* 아래 판: 설명 · 퀴즈 · 조립 */}
          {mode === 'explore' && selPart && (
            <div className={s.card}>
              <p className={`mono ${s.cardNo}`}>{String(selPart.no).padStart(2, '0')}</p>
              <div>
                <h3>{pinInfo ? `${pinInfo.name} 핀` : selPart.name}</h3>
                {pinInfo
                  ? <p><span className={s.kindDot} style={{ background: PIN_KIND_COLOR[pinInfo.kind as PinKind] }} aria-hidden="true" />{PIN_KIND_LABEL[pinInfo.kind as PinKind]}{pinInfo.note ? ` · ${pinInfo.note}` : ''}. <span className={s.cardSub}>{selPart.name}의 핀입니다.</span></p>
                  : <p>{selPart.desc}</p>}
              </div>
              <button type="button" className={s.close} onClick={() => selectPart(null, false)} aria-label="설명 닫기">×</button>
            </div>
          )}
          <p className="vh" aria-live="polite" ref={live} />
        </div>

        {mode !== 'explore' ? (
          <aside className={s.partList} aria-label={mode === 'quiz' ? '부품 찾기 퀴즈' : '분해 · 조립'}>
          {mode === 'quiz' && quiz && (
            <div className={s.sideCard}>
              {quiz.done ? (
                <div>
                  <p className="label">부품 찾기 · 끝</p>
                  <h3>{quiz.score} / {quiz.order.length}점</h3>
                  <p>{quiz.score === quiz.order.length ? '모두 한 번에 찾았어요.' : '힌트 없이 처음에 맞힌 것만 점수에 들어가요.'}</p>
                  <p className={s.cardBtns}><button type="button" className={s.btnPri} onClick={startQuiz}>다시 하기</button><button type="button" onClick={exitMode}>둘러보기로</button></p>
                </div>
              ) : curQ && (
                <div>
                  <p className={`label ${s.num}`}>부품 찾기 · {quiz.i + 1} / {quiz.order.length} · 점수 {quiz.score}</p>
                  <h3>{josa(curQ.q, '을', '를')} 찾아 눌러 보세요</h3>
                  <p className={`${s.fb} ${quiz.tone === 'ok' ? s.fbOk : quiz.tone === 'bad' ? s.fbBad : ''}`}>{quiz.msg || '보드를 돌리고 뒤집어 봐도 돼요.'}</p>
                  <p className={s.cardBtns}>
                    <button type="button" onClick={() => { ctl.current?.flash(curQ.id, 'hint', 2200); setQuiz({ ...quiz, hinted: true, msg: '반짝이는 곳을 보세요. (이 문제는 점수 없음)', tone: '' }); }}>힌트</button>
                    <button type="button" onClick={() => { ctl.current?.select(curQ.id, true); ctl.current?.flash(curQ.id, 'hint', 1400); setQuiz({ ...quiz, hinted: true, msg: `정답은 ${curQ.no}번 ${josa(curQ.short, '이에요', '예요')}.`, tone: '' }); window.setTimeout(() => setQuiz((c) => c && c.i === quiz.i ? (c.i + 1 >= c.order.length ? { ...c, done: true, msg: '' } : { ...c, i: c.i + 1, tries: 0, hinted: false, msg: '', tone: '' }) : c), 1500); }}>건너뛰기</button>
                    <button type="button" onClick={exitMode}>그만</button>
                  </p>
                  <details className={s.kbd}><summary>키보드로 고르기</summary>
                    <ul>{B.parts.map((p) => <li key={p.id}><button type="button" onClick={() => answerQuiz(p.id)}>{p.short}</button></li>)}</ul>
                  </details>
                </div>
              )}
            </div>
          )}
          {mode === 'assemble' && asm && (
            <div className={s.sideCard}>
              <div>
                <p className={`label ${s.num}`}>분해 · 조립 · 남은 부품 {asm.tray.length} · 납땜 {asm.soldered.length} / {asm.soldered.length + asm.placed.length + asm.tray.length}</p>
                {asm.tray.length === 0 && asm.placed.length === 0 ? (
                  <>
                    <h3>보드가 다시 완성됐어요</h3>
                    <p className={`${s.fb} ${s.fbOk}`}>{asm.msg}</p>
                    <p className={s.cardBtns}><button type="button" className={s.btnPri} onClick={startAsm}>다시 분해</button><button type="button" onClick={exitMode}>둘러보기로</button></p>
                  </>
                ) : (
                  <>
                    <h3>{asm.pick ? `${name(asm.pick)}: 기판의 빈 자리(+)를 누르세요` : '접시에서 부품을 고르세요'}</h3>
                    <p className={`${s.fb} ${asm.tone === 'ok' ? s.fbOk : asm.tone === 'bad' ? s.fbBad : ''}`}>{asm.msg || '흰 테두리와 금색 패드가 부품 자리입니다.'}</p>
                    {asm.placed.length > 0 && (
                      <p className={s.cardBtns}>{asm.placed.map((id) => <button key={id} type="button" className={s.btnSolder} onClick={() => solder(id)}>{BOARDS[board].parts.find((p) => p.id === id)?.short} 납땜하기</button>)}</p>
                    )}
                    <ul className={s.tray} aria-label="부품 접시">
                      {asm.tray.map((id) => (
                        <li key={id}><button type="button" aria-pressed={asm.pick === id} onClick={() => setAsm({ ...asm, pick: asm.pick === id ? null : id, msg: '', tone: '' })}>{BOARDS[board].parts.find((p) => p.id === id)?.short}</button></li>
                      ))}
                    </ul>
                    <p className={s.cardBtns}><button type="button" onClick={exitMode}>그만하고 원래대로</button></p>
                  </>
                )}
              </div>
            </div>
          )}
          </aside>
        ) : (
          <aside className={s.partList} aria-label={`${B.name} 부품 목록`}>
          <p className="label">이름표 · 부품 {B.parts.length}개</p>
          <ol>
            {B.parts.map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={sel === p.id} onClick={() => { if (mode !== 'explore') exitMode(); selectPart(sel === p.id ? null : p.id); }}>
                  <span className={`mono ${s.no}`}>{p.no}</span>{p.name}
                </button>
              </li>
            ))}
          </ol>
          {pinColors && (
            <ul className={s.legend} aria-label="핀 색 범례">
              {usedKinds.map((k) => <li key={k}><span style={{ background: PIN_KIND_COLOR[k] }} aria-hidden="true" />{PIN_KIND_LABEL[k]}</li>)}
            </ul>
          )}
          <p className={s.hint}>끌어서 돌리기 · 오른쪽 끌기로 옮기기 · Ctrl + 휠로 확대. 핀 위에 마우스를 올리면 이름이 나와요.</p>
        </aside>
        )}
      </div>
    </div>
  );
}
