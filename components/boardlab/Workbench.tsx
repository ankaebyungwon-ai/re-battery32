'use client';
/*
 * Workbench — 위에서 본 보드와 모듈을 점퍼선으로 잇는 작업대 (SVG).
 * 핀 하나를 누르고 다른 핀을 누르면 선이 생긴다. 선을 누르면 빠진다.
 * 실행하면 먼저 모든 선을 검사하고(wiring.ts), 통과해야 모의 실행이 시작된다.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import EvidenceTag from '@/components/EvidenceTag';
import { BOARDS, PIN_KIND_LABEL, allPins, type BoardKey } from './boards';
import { MISSIONS, MODULES } from './missions';
import {
  boardEnd, checkWiring, cutLine, cutReset, cutStep, endKind, endLabel, judge, LEVEL_NAMES, tempLine, voltRead, cellState,
  T_CAUTION, T_WARN, T_DANGER, type Check, type CutState, type Wire,
} from './wiring';
import type * as FE from './freeEngine';
import Bench3D from './Bench3D';
import type { Bench3DState, ModDesc } from './bench3d';
import s from './boardlab.module.css';

const S = 6;                 // mm → px
const BX = 40, BY = 78;      // 보드 왼쪽 위
const MW = 230;              // 모듈 열 너비 (왼쪽 끝은 보드 크기에 따라)
const SIG = ['#d99a00', '#2a6fdb', '#1d9a6c', '#8a4fd3', '#d9611a'];

type Phys = string;          // 'p:헤더.순번' | 'm:모듈.핀'
interface PWire { a: Phys; b: Phys }
/* 작업대에 놓인 모듈 (미션 모듈 또는 자유 배선의 센서) */
interface BenchPin { name: string; label: string; kind: string }
interface BenchMod { k: string; name: string; color: string; pins: BenchPin[] }
const FREE = MISSIONS.length;   // 미션 목록 끝의 '자유 배선'
const pad2 = (n: number) => String(n).padStart(2, '0');
const NEED_SHORT: Record<FE.Need, string> = { analog: '아날로그', pwm: 'PWM 출력', out: '출력', int: '인터럽트', in: '입력' };
const LV = ['정상', '주의', '경고', '위험'];

/* 보기 선택은 보드를 바꿔도 남긴다 (작업대는 보드마다 새로 만들어진다) */
let viewPref: boolean | null = null;

const toEnd = (board: BoardKey, p: Phys) => (p.startsWith('p:') ? boardEnd(board, p.slice(2)) : p);

export default function Workbench({ board }: { board: BoardKey }) {
  const B = BOARDS[board];
  const [mi, setMi] = useState(0);
  const free = mi === FREE;
  const M = MISSIONS[Math.min(mi, MISSIONS.length - 1)];
  /* 자유 배선 */
  const [eng, setEng] = useState<typeof FE | null>(null);
  const [placed, setPlaced] = useState<FE.Placed[]>([]);
  const [pickN, setPickN] = useState(25);
  const [autoScn, setAutoScn] = useState(true);
  const [codeId, setCodeId] = useState<string | null>(null);
  const [freeShown, setFreeShown] = useState<FE.FreeCheck | null>(null);
  const [unassigned, setUnassigned] = useState<string[]>([]);
  const runs = useRef<FE.Run[]>([]);
  const [, setTick] = useState(0);
  const seq = useRef(0);
  const autoRef = useRef(autoScn); autoRef.current = autoScn;
  useEffect(() => { if (free && !eng) import('./freeEngine').then((m) => setEng(m)); }, [free, eng]);
  const [wires, setWires] = useState<PWire[]>([]);
  const [pending, setPending] = useState<Phys | null>(null);
  const [flashEnds, setFlashEnds] = useState<Phys[]>([]);
  const [tab, setTab] = useState<'steps' | 'code' | 'serial'>('steps');
  const [check, setCheck] = useState<Check | null>(null);
  const [running, setRunning] = useState(false);
  const [serial, setSerial] = useState<string[]>([]);
  const [cell, setCell] = useState(3.7);
  const [temp, setTemp] = useState(25);
  const [cut, setCut] = useState<CutState>({ tripped: false });
  const [ledOn, setLedOn] = useState(false);
  const [beep, setBeep] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [copied, setCopied] = useState(false);
  const lastT = useRef(25);
  const serialBox = useRef<HTMLPreElement>(null);
  const scrollBox = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [zoom, setZoom] = useState<Phys | null>(null);
  /* 보기: 3D 작업대 / 도면. 고르지 않았으면 넓은 화면은 3D, 좁은 화면은 도면 */
  const [view3d, setView3dRaw] = useState<boolean | null>(viewPref);
  const setView3d = (v: boolean) => { viewPref = v; setView3dRaw(v); };
  const [no3d, setNo3d] = useState(false);
  const [measured, setMeasured] = useState(false);
  const show3d = !no3d && (view3d ?? (measured && !narrow));
  /* 보드 그림: 3D 모델을 위에서 찍은 실물 그림 (WebGL이 안 되면 단순한 도면으로) */
  const [topImg, setTopImg] = useState<{ url: string; x0: number; z0: number; w: number; d: number } | null>(null);
  useEffect(() => {
    let alive = true;
    const el = scrollBox.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import('./scene').then((m) => { if (!alive) return; try { setTopImg(m.renderTopView(board)); } catch { /* 도면으로 둔다 */ } }).catch(() => {});
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [board]);   // 좁은 화면: 누른 핀 둘레를 크게 보여 주고 고르게 한다
  useEffect(() => {
    const el = scrollBox.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => { setNarrow(e.contentRect.width < 620); setMeasured(true); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { stop(); setWires([]); setPending(null); setCheck(null); setFreeShown(null); setUnassigned([]); setZoom(null); setSerial([]); setCut({ tripped: false }); }, [board, mi]);

  const pins = useMemo(() => allPins(B), [B]);
  const W = B.size[0] * S, D = B.size[1] * S;
  const cx = BX + W / 2, cz = BY + D / 2;
  // 넓으면 모듈을 보드 오른쪽에, 좁으면 보드 아래에 둔다
  const MX = narrow ? BX + 70 : BX + W + 170;
  const MY0 = narrow ? BY + D + 96 : 24;

  /* 모듈 배치 */
  const benchMods: BenchMod[] = free
    ? (eng ? placed.map((pl) => {
      const sn = eng.sensorByN(pl.n);
      return {
        k: pl.id, name: `${pad2(pl.n)} ${sn.name}`, color: eng.PCB_COLOR[sn.pcb] ?? '#2c2f33',
        pins: eng.sensorPins(pl.n, board).map((q) => ({
          name: String(q.idx),
          kind: q.role,
          label: (q.role === 'power' ? `${q.mod} · 전원 ${q.supply}` : q.role === 'gnd' ? `${q.mod} · GND` : q.role === 'nc' ? `${q.mod} (연결 안 함)` : `${q.mod} · ${NEED_SHORT[q.need ?? 'in']}`) + (q.note && q.role !== 'signal' ? ' ※' : ''),
        })),
      };
    }) : [])
    : M.modules.map((k) => ({ k, name: MODULES[k].name, color: MODULES[k].color, pins: MODULES[k].pins }));
  let my = MY0;
  const mods = benchMods.map((m) => {
    const h = 46 + m.pins.length * 26;
    const box = { k: m.k, m, x: MX, y: my, w: MW, h };
    my += h + 26;
    return box;
  });
  const H = Math.max(BY + D + 86, (mods.at(-1)?.y ?? 0) + (mods.at(-1)?.h ?? 0) + 30);

  /* 끝점 좌표와 바깥쪽 방향 */
  const pos = (p: Phys): { x: number; y: number; nx: number; ny: number } => {
    if (p.startsWith('p:')) {
      const pin = pins.find((q) => q.id === p.slice(2));
      if (!pin) return { x: 0, y: 0, nx: 0, ny: 0 };
      const icsp = pin.header.startsWith('icsp');
      return { x: cx + pin.x * S, y: cz + pin.z * S, nx: icsp ? 1 : 0, ny: icsp ? 0 : pin.z < 0 ? -1 : 1 };
    }
    const [k, name] = p.slice(2).split('.');
    const box = mods.find((m) => m.k === k);
    if (!box) return { x: 0, y: 0, nx: 0, ny: 0 };
    const i = box.m.pins.findIndex((q) => q.name === name);
    return { x: box.x, y: box.y + 46 + i * 26, nx: -1, ny: 0 };
  };

  /* 끝점의 종류 · 이름 (자유 배선 모듈도 함께) */
  const modPin = (e: string) => {
    const [k, name] = e.slice(2).split('.');
    const m = benchMods.find((x) => x.k === k);
    return m ? { m, pin: m.pins.find((q) => q.name === name) } : null;
  };
  const kindOfEnd = (e: string) => (e.startsWith('b:') || !free ? endKind(board, e) : modPin(e)?.pin?.kind ?? 'nc');
  const labelOf = (e: string) => {
    if (e.startsWith('b:') || !free) return endLabel(board, e);
    const mp = modPin(e);
    return mp ? `${mp.m.name} ${mp.pin?.label.split(' · ')[0] ?? ''}` : e;
  };
  const wireColor = (w: PWire, i: number) => {
    const ka = kindOfEnd(toEnd(board, w.a)), kb = kindOfEnd(toEnd(board, w.b));
    if ([ka, kb].some((k) => k === 'gnd' || k === 'measN')) return '#2b2f36';
    if ([ka, kb].some((k) => k === 'power' || k === 'measP')) return '#d1352b';
    return SIG[i % SIG.length];
  };
  const path = (w: PWire, i: number) => {
    const a = pos(w.a), b = pos(w.b);
    const k = 70 + (i % 4) * 14;
    return `M${a.x},${a.y} C${a.x + a.nx * k},${a.y + a.ny * k} ${b.x + b.nx * k},${b.y + b.ny * k} ${b.x},${b.y}`;
  };

  const ends: Wire[] = wires.map((w) => ({ a: toEnd(board, w.a), b: toEnd(board, w.b) }));
  const live = checkWiring(board, M, ends);
  const req = free ? [] : M.wires[board];
  const fc = free && eng ? eng.checkFree(board, placed, ends) : null;
  const usedNames = new Set((free ? ends.flatMap((w) => [w.a, w.b]) : req.flatMap((r) => [r.a, r.b])).filter((e) => e.startsWith('b:')).map((e) => e.slice(2)));
  const baud = B.baud;

  function tapEnd(p: Phys) {
    if (running) return;
    setCheck(null); setFreeShown(null);
    if (!pending) { setPending(p); return; }
    if (pending === p) { setPending(null); return; }
    const exists = wires.some((w) => (w.a === pending && w.b === p) || (w.a === p && w.b === pending));
    if (!exists) setWires([...wires, { a: pending, b: p }]);
    setPending(null);
  }
  const removeWire = (i: number) => { if (running) return; setWires(wires.filter((_, j) => j !== i)); setCheck(null); setFreeShown(null); };

  /* 대신 연결: 이름 끝점 → 실제 핀 (GND는 여러 개를 돌아가며) */
  function toPhys(list: Wire[]): PWire[] {
    let g = 0;
    const gnds = pins.filter((p) => p.pin.kind === 'gnd' && !p.header.startsWith('icsp'));
    const phys = (e: string): Phys => {
      if (!e.startsWith('b:')) return e;
      const n = e.slice(2);
      if (n === 'GND') return `p:${gnds[g++ % gnds.length].id}`;
      return `p:${pins.find((p) => p.pin.name === n && !p.header.startsWith('icsp'))!.id}`;
    };
    return list.map((r) => ({ a: phys(r.b.startsWith('b:') ? r.b : r.a), b: phys(r.b.startsWith('b:') ? r.a : r.b) }));
  }
  function autoWire() {
    if (free) {
      if (!eng) return;
      const r = eng.autoAssign(board, placed);
      setWires(toPhys(r.wires)); setUnassigned(r.unassigned);
    } else setWires(toPhys(req));
    setPending(null); setCheck(null); setFreeShown(null);
  }
  /* 자유 배선: 센서 꽂기 · 빼기 */
  function addSensor() {
    if (!eng || placed.length >= eng.MAX_SENSORS || running) return;
    seq.current += 1;
    const id = `s${seq.current}`;
    setPlaced([...placed, { id, n: pickN }]);
    setCodeId(id); setFreeShown(null);
  }
  function removeSensor(id: string) {
    if (running) return;
    setPlaced(placed.filter((p) => p.id !== id));
    setWires(wires.filter((w) => !w.a.startsWith(`m:${id}.`) && !w.b.startsWith(`m:${id}.`)));
    setFreeShown(null); setUnassigned([]);
  }
  const showReq = (i: number) => {
    const r = req[i];
    const phys = (e: string) => (e.startsWith('b:') ? pins.filter((p) => p.pin.name === e.slice(2)).map((p) => `p:${p.id}`) : [e]);
    setFlashEnds([...phys(r.a), ...phys(r.b)]);
    window.setTimeout(() => setFlashEnds([]), 2600);
  };

  /* ── 실행 ── */
  function stop() { setRunning(false); setLedOn(false); setBeep(0); }
  function run() {
    if (free) {
      if (!eng) return;
      const c = eng.checkFree(board, placed, ends);
      setFreeShown(c);
      if (!c.ok) return;
      runs.current = placed.map((pl) => eng.newRun(pl.id, pl.n));
      setSerial([`— 전원 켬 · ${baud} baud · 센서마다 예제 코드를 올렸을 때의 출력 —`]);
      setRunning(true);
      setTab('serial');
      return;
    }
    const c = checkWiring(board, M, ends);
    setCheck(c);
    if (!c.ok) return;
    setSerial([`— 전원 켬 · ${M.baud[board]} baud —`]);
    setCut({ tripped: false });
    lastT.current = temp;
    setRunning(true);
    setTab('serial');
  }
  const log = (line: string) => setSerial((x) => [...x.slice(-60), line]);

  const tempRef = useRef(temp); tempRef.current = temp;
  const cellRef = useRef(cell); cellRef.current = cell;
  const cutRef = useRef(cut); cutRef.current = cut;
  useEffect(() => {
    if (!running) return;
    if (free) {
      if (!eng) return;
      const id = window.setInterval(() => {
        for (const r of runs.current) { const line = eng.stepRun(r, board, autoRef.current); if (line) log(`[${pad2(r.n)}] ${line}`); }
      }, eng.DT * 1000);
      const ui = window.setInterval(() => setTick((t) => t + 1), 250);
      return () => { window.clearInterval(id); window.clearInterval(ui); };
    }
    let n = 0;
    const tick = () => {
      if (M.sim === 'blink') { const on = n % 2 === 0; setLedOn(on); log(on ? 'LED 켜짐' : 'LED 꺼짐'); }
      else if (M.sim === 'volt') log(voltRead(board, cellRef.current).line);
      else if (M.sim === 'temp') { const t = tempRef.current; lastT.current = t; log(tempLine(t)); const lv = judge(t); setBeep(lv); window.setTimeout(() => setBeep(0), lv === 3 ? 1000 : lv * 250); }
      else {
        const t = tempRef.current; lastT.current = t;
        const r = cutStep(cutRef.current, t);
        if (r.log) log(r.log);
        setCut(r.s); cutRef.current = r.s;
        log(cutLine(r.s, t));
      }
      n++;
    };
    tick();
    const id = window.setInterval(tick, M.sim === 'blink' ? 500 : M.sim === 'volt' ? 1000 : 2000);
    return () => window.clearInterval(id);
  }, [running, M, board, free, eng]);
  useEffect(() => { const el = serialBox.current; if (el) el.scrollTop = el.scrollHeight; }, [serial, tab]);

  function pressReset() {
    setPressed(true); window.setTimeout(() => setPressed(false), 300);
    if (!running || M.sim !== 'cutoff') return;
    const r = cutReset(cutRef.current, lastT.current);
    setCut(r.s); cutRef.current = r.s;
    log(r.log);
  }

  const vr = voltRead(board, cell);
  const cs = cellState(cell);
  const lv = judge(temp);
  const relayClosed = running && !cut.tripped;

  /* ── 3D 작업대에 넘길 상태 ── */
  const physOf = (e: string): Phys[] => (e.startsWith('b:') ? pins.filter((p) => p.pin.name === e.slice(2) && !p.header.startsWith('icsp')).map((p) => `p:${p.id}`) : [e]);
  const glow: Phys[] = (() => {
    if (running || !show3d) return [];
    if (!free) {
      const i = req.findIndex((_, j) => !live.done[j]);
      return i < 0 ? [] : [...physOf(req[i].a), ...physOf(req[i].b)];
    }
    if (!eng || !fc) return [];
    const row = fc.rows.find((r) => r.state === 'missing');
    if (!row) return [];
    const end = `m:${row.id}.${row.idx}`;
    const used = new Set(wires.flatMap((w) => [w.a, w.b]));
    const rec = eng.autoAssign(board, placed).wires.find((w) => w.a === end);
    return [end, ...(rec ? physOf(rec.b).filter((p) => row.role !== 'signal' || !used.has(p)) : [])];
  })();
  const LV_COL = ['#1d9a6c', '#e0a100', '#d9611a', '#e0322b'];
  const mods3d: ModDesc[] = free
    ? (eng ? placed.map((pl) => {
      const sn = eng.sensorByN(pl.n);
      return { k: pl.id, key: sn.key, name: `${pad2(pl.n)} ${sn.name}`, pcb: sn.pcb, sensor: true, pins: eng.sensorPins(pl.n, board).map((q) => ({ name: String(q.idx), label: q.mod })) };
    }) : [])
    : M.modules.map((k) => ({ k, key: k, name: MODULES[k].name, pins: MODULES[k].pins.map((p) => ({ name: p.name, label: p.name })) }));
  const vals3d: Bench3DState['values'] = {};
  const status3d: Bench3DState['status'] = {};
  if (free) {
    if (running) for (const r of runs.current) { status3d[r.id] = LV_COL[r.lv]; vals3d[r.id] = { text: `${LV[r.lv]}${r.msg ? ` · ${r.msg.length > 14 ? `${r.msg.slice(0, 13)}…` : r.msg}` : ''}`, tone: r.lv }; }
  } else {
    if (M.modules.includes('batt')) vals3d.batt = { text: `${cell.toFixed(2)} V`, tone: [0, 1, 3][cs.tone] };
    if (running && M.modules.includes('vsens')) vals3d.vsens = { text: `S ${vr.pinV.toFixed(3)} V` };
    if (running && M.modules.includes('dht')) vals3d.dht = { text: `${Math.round(temp)} °C`, tone: lv };
    if (running && M.modules.includes('relay')) vals3d.relay = { text: relayClosed ? '부하 연결' : '차단', tone: relayClosed ? 0 : 3 };
  }
  const state3d: Bench3DState = {
    mods: mods3d,
    wires: wires.map((w, i) => ({ a: w.a, b: w.b, color: wireColor(w, i), title: `${labelOf(toEnd(board, w.a))} → ${labelOf(toEnd(board, w.b))}` })),
    pending, glow, flash: flashEnds,
    lit: { led: ledOn, relay: relayClosed }, status: status3d, values: vals3d, beep, pressed,
  };
  const hint3d = running ? '실행 중 — 선을 고치려면 멈춤을 누르세요'
    : pending ? `${labelOf(toEnd(board, pending))}을(를) 골랐어요. 이을 핀을 누르세요`
    : free && !placed.length ? '위에서 센서를 골라 꽂으면 작업대에 놓여요'
    : glow.length ? '빛나는 핀을 누른 다음, 이을 핀을 누르세요'
    : '핀을 누르고 이을 핀을 누르면 선이 생겨요';

  /* ── 그리기 ── */
  const partRects = B.parts.filter((p) => p.kind !== 'header' && p.kind !== 'led');
  const fillOf = (k: string) => (['usbB', 'xtal', 'tact', 'microUsb', 'smdBtn', 'module'].includes(k) ? '#c9cdd2' : k === 'cap' ? '#d3d6da' : k === 'antenna' ? '#1b2633' : '#26282c');
  const textOf = (k: string) => (['usbB', 'xtal', 'tact', 'microUsb', 'smdBtn', 'module', 'cap'].includes(k) ? '#2b2f36' : '#e9ecef');

  return (
    <div className={s.bench}>
      <ol className={s.missions} aria-label="미션">
        {MISSIONS.map((m, i) => (
          <li key={m.id}>
            <button type="button" aria-pressed={i === mi} onClick={() => setMi(i)}>
              <span className={`mono ${s.mNo}`}>{m.no}</span>
              <span className={s.mT}>{m.title}</span>
              <span className={`${s.num} ${s.mMeta}`}>{m.level} · {m.minutes}분</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" aria-pressed={free} onClick={() => setMi(FREE)}>
            <span className={`${s.mNo} ${s.mFree}`} aria-hidden="true">+</span>
            <span className={s.mT}>자유 배선</span>
            <span className={`${s.num} ${s.mMeta}`}>센서 40종 · 최대 4개</span>
          </button>
        </li>
      </ol>

      <div className={s.benchMain}>
        <div className={s.benchHead}>
          {free ? (
            <div>
              <h3>자유 배선</h3>
              <p>센서 키트 40종 가운데 최대 4개를 꽂고 직접 핀을 정해 봅니다. 자동 배선을 누르면 핀이 겹치지 않게 정해 주고, 실행 전에 전원 · GND · 핀 종류(아날로그 · PWM · 인터럽트)와 겹침을 검사합니다.</p>
            </div>
          ) : (
            <div>
              <h3>{M.no}. {M.title}</h3>
              <p>{M.intro}</p>
            </div>
          )}
          <div className={s.benchBtns}>
            {running
              ? <button type="button" className={s.btnStop} onClick={stop}>■ 멈춤</button>
              : <button type="button" className={s.btnPri} onClick={run} disabled={free && !placed.length}>▶ 실행</button>}
            <button type="button" onClick={autoWire} disabled={running || (free && !placed.length)}>{free ? '자동 배선' : '대신 연결'}</button>
            <button type="button" onClick={() => { setWires([]); setCheck(null); setFreeShown(null); setPending(null); }} disabled={running || !wires.length}>선 모두 빼기</button>
          </div>
        </div>

        {free && (
          <div className={s.picker}>
            {!eng ? <p className={s.simNote}>센서 목록을 불러오는 중…</p> : (
              <>
                <label className={s.pickLabel}>
                  <span>센서 고르기</span>
                  <select value={pickN} onChange={(e) => setPickN(+e.target.value)} disabled={running}>
                    {Object.entries(eng.CATS).map(([ck, c]) => (
                      <optgroup key={ck} label={c.name}>
                        {eng.SENSORS.filter((x) => x.cat === ck).map((x) => <option key={x.n} value={x.n}>{pad2(x.n)} {x.name} ({x.model})</option>)}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <button type="button" className={s.btnPri} onClick={addSensor} disabled={running || placed.length >= eng.MAX_SENSORS}>꽂기</button>
                <span className={s.num}>{placed.length} / {eng.MAX_SENSORS}</span>
                {placed.length > 0 && (
                  <ul className={s.placed} aria-label="꽂은 센서">
                    {placed.map((pl) => (
                      <li key={pl.id}><span>{pad2(pl.n)} {eng.sensorByN(pl.n).name}</span><button type="button" onClick={() => removeSensor(pl.id)} disabled={running} aria-label={`${eng.sensorByN(pl.n).name} 빼기`}>×</button></li>
                    ))}
                  </ul>
                )}
                <p className={s.pickDesc}>{eng.sensorByN(pickN).desc}</p>
              </>
            )}
          </div>
        )}
        {free && unassigned.length > 0 && (
          <div className={s.checkBox} role="alert">
            <p><b>자동 배선으로 핀을 다 정하지 못했어요.</b> {board === 'uno' ? 'Uno는 인터럽트 핀이 2개(D2 · D3), PWM 핀이 6개뿐이라' : board === 'nodemcu' ? 'NodeMCU는 아날로그 입력이 A0 하나, 쓸 만한 디지털 핀이 D0~D8뿐이라' : '맞는 핀이 모자라서'} 다음 핀은 비어 있어요: {unassigned.join(' · ')}. 센서를 하나 빼거나 다른 보드로 바꿔 보세요.</p>
          </div>
        )}
        {free && freeShown && !freeShown.ok && (
          <div className={s.checkBox} role="alert">
            <p><b>전원을 넣기 전에 고칠 곳이 있어요.</b></p>
            {freeShown.problems.length > 0 && <ul className={s.danger}>{freeShown.problems.map((d, i) => <li key={i}>{d}</li>)}</ul>}
            {freeShown.rows.some((r) => r.state === 'missing') && <p>선이 없는 핀: {freeShown.rows.filter((r) => r.state === 'missing').map((r) => `${pad2(r.n)} ${r.mod}`).join(' · ')}</p>}
          </div>
        )}

        {!free && check && !check.ok && (
          <div className={s.checkBox} role="alert">
            <p><b>전원을 넣기 전에 고칠 곳이 있어요.</b></p>
            {check.danger.length > 0 && <ul className={s.danger}>{check.danger.map((d, i) => <li key={i}>위험 — {d.msg}</li>)}</ul>}
            {check.missing.length > 0 && <p>빠진 선 {check.missing.length}개: {check.missing.map((i) => `${endLabel(board, M.wires[board][i].a)} → ${endLabel(board, M.wires[board][i].b)}`).join(' · ')}</p>}
            {check.extra.length > 0 && <p>필요 없는 선 {check.extra.length}개: {check.extra.map((w) => `${endLabel(board, w.a)} → ${endLabel(board, w.b)}`).join(' · ')}</p>}
          </div>
        )}

        <div className={s.viewSeg} role="group" aria-label="작업대 보기">
          <button type="button" aria-pressed={show3d} disabled={no3d} onClick={() => setView3d(true)}>3D 작업대</button>
          <button type="button" aria-pressed={!show3d} onClick={() => setView3d(false)}>도면</button>
        </div>
        <div className={s.benchScroll} ref={scrollBox} onKeyDown={(e) => { if (e.key === 'Escape') setPending(null); }}>
          {!measured && view3d === null ? <div className={s.b3Wrap} aria-hidden="true" /> : show3d ? (
            <Bench3D board={board} state={state3d} hint={hint3d}
              label={`${B.name}와 모듈이 놓인 3D 작업대. 끌어서 돌려 볼 수 있어요. 키보드로 핀을 고르려면 도면 보기를 쓰세요.`}
              onTap={(e) => tapEnd(e)} onWire={removeWire} onPress={(k) => { if (k === 'button') pressReset(); }} onFail={() => setNo3d(true)} />
          ) : (
          <svg className={`${s.benchSvg} ${narrow ? s.benchNarrow : ''}`} viewBox={`0 0 ${Math.max(MX + MW + 20, BX + W + 30)} ${H}`} role="group" aria-label={`${B.name} 작업대`}
            onKeyDown={(e) => { if (e.key === 'Escape') setPending(null); }}>
            <defs>
              <pattern id="bmat" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#dfe3e8" strokeWidth="1" /></pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bmat)" />

            {/* 보드 */}
            {topImg && (
              <g aria-hidden="true">
                <image href={topImg.url} x={cx + topImg.x0 * S} y={cz + topImg.z0 * S} width={topImg.w * S} height={topImg.d * S} preserveAspectRatio="none" />
                <text x={BX} y={BY + D + (narrow ? 66 : 58)} className={s.svgCap}>{B.name} · 위에서 본 모습 (3D 모델을 찍은 것)</text>
              </g>
            )}
            <g aria-hidden="true" style={topImg ? { display: 'none' } : undefined}>
              <rect x={BX} y={BY} width={W} height={D} rx={board === 'uno' ? 14 : 8} fill={B.pcb} />
              {B.holes.map(([x, z], i) => <circle key={i} cx={cx + x * S} cy={cz + z * S} r={10} fill="#e9e5dc" stroke="#d7b45a" strokeWidth={3} />)}
              {partRects.map((p) => {
                const isMod = p.kind === 'module';
                const w = (isMod ? 17.4 : p.size[0]) * S, d = p.size[1] * S;
                const x = cx + p.at[0] * S - w / 2, y = cz + p.at[1] * S - d / 2;
                return (
                  <g key={p.id}>
                    {isMod && <rect x={cx + -30 * S} y={cz - 9 * S} width={25.5 * S} height={18 * S} rx={3} fill="#1b2633" />}
                    <rect x={x} y={y} width={w} height={d} rx={p.kind === 'cap' ? d / 2 : 3} fill={fillOf(p.kind)} />
                    {w > 40 && d > 14 && <text x={x + w / 2} y={y + d / 2 + 4} textAnchor="middle" fontSize={Math.min(12, d * 0.4)} fill={textOf(p.kind)} className={s.svgMono}>{p.short}</text>}
                  </g>
                );
              })}
              {B.headers.map((h) => {
                const n = h.pins.length;
                const x0 = cx + h.x * S, z0 = cz + h.z * S;
                const along = h.step[0] !== 0;
                const len = (n - 1) * 2.54 * S;
                return <rect key={h.id} x={x0 - 8} y={z0 - 8} width={along ? len + 16 : 16} height={along ? 16 : len + 16} rx={3} fill={h.female ? '#141518' : '#2b2d31'} />;
              })}
              <text x={BX} y={BY + D + (narrow ? 66 : 58)} className={s.svgCap}>{B.name} · 위에서 본 모습 (축척 아님)</text>
            </g>
            {/* 선 — 핀과 모듈 아래에 깔아서 글자를 가리지 않게 */}
            {wires.map((w, i) => (
              <g key={`${w.a}-${w.b}`} className={s.wireG} role="button" tabIndex={-1} onClick={() => removeWire(i)}>
                <title>{`${labelOf(toEnd(board, w.a))} → ${labelOf(toEnd(board, w.b))} (누르면 빠짐)`}</title>
                <path d={path(w, i)} fill="none" stroke="transparent" strokeWidth={14} />
                <path d={path(w, i)} fill="none" stroke="#0b0c0e" strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" />
                <path d={path(w, i)} fill="none" stroke={wireColor(w, i)} strokeWidth={3.6} strokeLinecap="round" />
              </g>
            ))}
            {/* 보드 핀 */}
            {pins.map((p) => {
              const id = `p:${p.id}`;
              const x = cx + p.x * S, y = cz + p.z * S;
              const icsp = p.header.startsWith('icsp');
              const used = usedNames.has(p.pin.name);
              const on = pending === id, fl = flashEnds.includes(id);
              const up = p.z < 0;
              return (
                <g key={id} role="button" tabIndex={0} className={s.pinG}
                  aria-label={`${B.short} ${p.pin.name} 핀${p.pin.note ? `, ${p.pin.note}` : ''}${on ? ', 고름' : ''}`}
                  onClick={() => { if (narrow && !running) setZoom(id); else tapEnd(id); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapEnd(id); } }}>
                  <title>{`${p.pin.name}${p.pin.note ? ` · ${p.pin.note}` : ''}`}</title>
                  {/* 누르는 자리: 핀과 이름표를 함께 덮는다 */}
                  <rect x={x - 7.6} y={icsp ? y - 7.6 : up ? y - 52 : y - 7.6} width={15.2} height={icsp ? 15.2 : 59.6} fill="transparent" />
                  {(on || fl || zoom === id) && <circle cx={x} cy={y} r={11} className={fl || zoom === id ? s.pulse : ''} fill="none" stroke="#d9611a" strokeWidth={3} />}
                  {topImg
                    ? <circle cx={x} cy={y} r={5.6} fill={on ? '#d9611a' : 'rgba(255,210,90,.18)'} stroke={on ? '#d9611a' : '#ffd25a'} strokeWidth={1.8} className={s.pinRing} />
                    : <circle cx={x} cy={y} r={5.2} fill={on ? '#d9611a' : '#d7b45a'} stroke="#0b0c0e" strokeWidth={1.5} />}
                  {!icsp && (
                    <text x={x + 3.5} y={up ? y - 13 : y + 13} transform={`rotate(-90 ${x + 3.5} ${up ? y - 13 : y + 13})`} textAnchor={up ? 'start' : 'end'}
                      className={`${s.svgPin} ${used ? s.svgPinUsed : ''}`}>{p.pin.name}</text>
                  )}
                </g>
              );
            })}

            {/* 모듈 */}
            {mods.map((box) => {
              const m = box.m;
              const fr = free ? runs.current.find((r) => r.id === box.k) : undefined;
              const vx = box.x + MW - 52, vy = box.y + 46 + ((m.pins.length - 1) * 26) / 2;
              return (
                <g key={box.k}>
                  <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill="#fff" stroke="#c9ced6" />
                  <rect x={box.x} y={box.y} width={box.w} height={28} rx={8} fill={m.color} />
                  <rect x={box.x} y={box.y + 20} width={box.w} height={8} fill={m.color} />
                  <text x={box.x + 12} y={box.y + 19} className={s.svgModT}>{m.name}</text>
                  {m.pins.map((pin, i) => {
                    const id = `m:${box.k}.${pin.name}`;
                    const y = box.y + 46 + i * 26;
                    const on = pending === id, fl = flashEnds.includes(id);
                    return (
                      <g key={id} role="button" tabIndex={0} className={s.pinG} aria-label={`${m.name} ${pin.label} 핀${on ? ', 고름' : ''}`}
                        onClick={() => tapEnd(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapEnd(id); } }}>
                        <rect x={box.x - 10} y={y - 11} width={120} height={22} fill="transparent" />
                        {(on || fl) && <circle cx={box.x} cy={y} r={11} className={fl ? s.pulse : ''} fill="none" stroke="#d9611a" strokeWidth={3} />}
                        <circle cx={box.x} cy={y} r={5.5} fill={on ? '#d9611a' : pin.kind === 'nc' ? '#c9ced6' : '#d7b45a'} stroke="#0b0c0e" strokeWidth={1.5} />
                        <text x={box.x + 14} y={y + 4} className={s.svgModPin}>{pin.label}</text>
                      </g>
                    );
                  })}
                  {/* 상태 그림 */}
                  {free && running && fr && (
                    <g>
                      <circle cx={box.x + MW - 16} cy={box.y + 14} r={7} fill={['#1d9a6c', '#e0a100', '#d9611a', '#e0322b'][fr.lv]} stroke="#fff" strokeWidth={2} />
                    </g>
                  )}
                  {box.k === 'led' && <circle cx={vx + 20} cy={vy} r={15} fill={ledOn ? '#ff4b3a' : '#f1d0cc'} stroke="#b33" className={ledOn ? s.glowLed : ''} />}
                  {box.k === 'buzzer' && (
                    <g>
                      <circle cx={vx + 14} cy={vy} r={13} fill="#1a1b1e" />
                      <circle cx={vx + 14} cy={vy} r={3} fill="#555" />
                      {beep > 0 && [1, 2, 3].slice(0, beep).map((k) => <path key={k} d={`M${vx + 30 + k * 6},${vy - 10 - k * 2} q8,${10 + k * 2} 0,${20 + k * 4}`} fill="none" stroke="#d9611a" strokeWidth={2.2} />)}
                    </g>
                  )}
                  {box.k === 'dht' && <text x={vx + 30} y={vy + 6} textAnchor="middle" className={s.svgRead}>{running ? `${Math.round(temp)}°C` : '— °C'}</text>}
                  {box.k === 'batt' && (
                    <g>
                      <rect x={vx - 8} y={vy - 11} width={50} height={22} rx={5} fill="#e7ebf0" stroke="#3b4a5a" />
                      <rect x={vx - 5} y={vy - 8} width={Math.max(2, Math.min(44, ((cell - 2.5) / 1.7) * 44))} height={16} rx={3} fill={cs.tone === 2 ? '#e0322b' : cs.tone === 1 ? '#e0a100' : '#1d9a6c'} />
                      <text x={vx + 17} y={vy + 27} textAnchor="middle" className={s.svgSmall}>{cell.toFixed(2)} V</text>
                    </g>
                  )}
                  {box.k === 'vsens' && <text x={vx + 26} y={box.y + 46 + 2 * 26 + 4} textAnchor="middle" className={s.svgSmall}>{running ? `${vr.pinV.toFixed(3)} V` : ''}</text>}
                  {box.k === 'relay' && (
                    <g>
                      <circle cx={vx + 28} cy={vy - 8} r={11} fill={relayClosed ? '#ffd35a' : '#e8e8e8'} stroke="#8a8f96" className={relayClosed ? s.glowLamp : ''} />
                      <text x={vx + 28} y={vy + 22} textAnchor="middle" className={s.svgSmall}>{!running ? '부하' : relayClosed ? '연결' : '차단'}</text>
                    </g>
                  )}
                  {box.k === 'button' && (
                    <g role="button" tabIndex={running ? 0 : -1} aria-label="리셋 버튼 누르기" onClick={pressReset} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pressReset(); } }} className={s.pinG}>
                      <rect x={vx + 6} y={vy - 14} width={28} height={28} rx={4} fill="#c9cdd2" />
                      <circle cx={vx + 20} cy={vy} r={pressed ? 7 : 9} fill="#1a1b1e" />
                    </g>
                  )}
                </g>
              );
            })}

          </svg>
          )}
        </div>
        {!show3d && zoom && (() => {
          const pin = pins.find((q) => `p:${q.id}` === zoom);
          if (!pin) return null;
          const same = pins.filter((q) => q.header === pin.header);
          const i = same.findIndex((q) => q.id === pin.id);
          const near = same.slice(Math.max(0, i - 3), i + 4);
          return (
            <div className={s.zoomPick} role="group" aria-label="가까운 핀 크게 보기">
              <p>{pending ? `${labelOf(toEnd(board, pending))}에서 이을 핀을 고르세요` : '어느 핀인가요?'}</p>
              <div>
                {near.map((q) => (
                  <button key={q.id} type="button" aria-pressed={q.id === pin.id} onClick={() => { setZoom(null); tapEnd(`p:${q.id}`); }}
                    ref={(el) => { const par = el?.parentElement; if (el && par && q.id === pin.id) par.scrollLeft = el.offsetLeft - par.offsetLeft - (par.clientWidth - el.offsetWidth) / 2; }}>
                    <b>{q.pin.name}</b><span>{q.pin.note ?? PIN_KIND_LABEL[q.pin.kind]}</span>
                  </button>
                ))}
                <button type="button" className={s.zoomX} onClick={() => setZoom(null)}>취소</button>
              </div>
            </div>
          );
        })()}
        <p className={s.benchHint}>{show3d ? '화면을 끌면 돌아가고, 오른쪽 아래 단추로 확대해요. 핀에 마우스를 올리면 이름이 나오고, 선을 누르면 빠져요. 키보드로 고르려면 도면 보기를 쓰세요.' : pending ? `${labelOf(toEnd(board, pending))}을(를) 골랐어요. 이을 핀을 누르세요 (Esc로 취소).` : '핀을 하나 누르고, 이을 핀을 누르면 선이 생겨요. 선을 누르면 빠져요. 실제 보드는 핀 하나에 선 하나라서, 같은 핀을 여러 번 쓰려면 브레드보드 레일로 나눠요.'}</p>

        {/* 실행 중 조작 — 자유 배선 */}
        {free && running && eng && (
          <div className={s.simPanel}>
            <label className={s.check}><input type="checkbox" checked={autoScn} onChange={(e) => setAutoScn(e.target.checked)} /> 자동 시나리오 (끄면 직접 조작)</label>
            <div className={s.freeCards}>
              {runs.current.map((r) => {
                const sn = eng.sensorByN(r.n);
                return (
                  <section key={r.id} className={s.freeCard} aria-label={sn.name}>
                    <h4><span className={s.num}>{pad2(r.n)}</span> {sn.name} <em data-lv={r.lv} className={s.lvBadge}>{LV[r.lv]}{r.msg ? ` · ${r.msg}` : ''}</em></h4>
                    <dl className={s.freeVals}>
                      {(sn.show ?? []).map((sh) => {
                        const v = r.last[sh.k];
                        const txt = v === undefined ? '—' : sh.bool ? sh.bool[v ? 1 : 0] : typeof v === 'number' ? (sh.dp != null ? v.toFixed(sh.dp) : eng.fmtShow(v)) : String(v);
                        return <div key={sh.k}><dt>{sh.label}</dt><dd className="mono">{txt}{sh.unit && v !== undefined && !sh.bool ? ` ${sh.unit}` : ''}</dd></div>;
                      })}
                    </dl>
                    {!autoScn && (
                      <div className={s.freeCtrls}>
                        {(sn.ctrls ?? []).map((c) => {
                          const val = r.e[c.k];
                          if (c.t === 'range') return (
                            <label key={c.k} className={s.slider}><span>{c.label} <b className={s.num}>{Number(val).toFixed(c.step && c.step < 1 ? (String(c.step).split('.')[1]?.length ?? 1) : 0)}{c.unit ? ` ${c.unit}` : ''}</b></span>
                              <input type="range" min={c.min} max={c.max} step={c.step} value={Number(val)} onChange={(e) => { r.e[c.k] = +e.target.value; setTick((t) => t + 1); }} /></label>);
                          if (c.t === 'toggle') return (
                            <label key={c.k} className={s.check}><input type="checkbox" checked={!!val} onChange={(e) => { r.e[c.k] = e.target.checked; setTick((t) => t + 1); }} /> {c.label}</label>);
                          if (c.t === 'hold') return (
                            <button key={c.k} type="button" className={s.holdBtn}
                              onPointerDown={() => { r.e[c.k] = true; }} onPointerUp={() => { r.e[c.k] = false; }} onPointerLeave={() => { r.e[c.k] = false; }}
                              onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') r.e[c.k] = true; }} onKeyUp={() => { r.e[c.k] = false; }}>{c.label} (누르는 동안)</button>);
                          if (c.t === 'select') return (
                            <label key={c.k} className={s.pickLabel}><span>{c.label}</span>
                              <select value={String(val)} onChange={(e) => { const o = c.opts?.find((x) => String(x[0]) === e.target.value); r.e[c.k] = o ? o[0] : e.target.value; setTick((t) => t + 1); }}>
                                {(c.opts ?? []).map((o) => <option key={String(o[0])} value={String(o[0])}>{o[1]}</option>)}
                              </select></label>);
                          return <p key={c.k} className={s.simNote}>{c.label}: 이 조작은 <Link href="/lab/esp32/sensors.html">LAB 02 센서 40종 화면</Link>에서 할 수 있어요.</p>;
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            <p className={s.simNote}>센서의 가상 신호와 판정 기준은 LAB 02 센서 40종 화면과 같습니다(잡음 · 고장 · 필터 없이). 판정은 센서마다 이 사이트가 정한 예시 기준입니다 <EvidenceTag tier="author" />.</p>
          </div>
        )}

        {/* 실행 중 조작 */}
        {!free && running && M.sim !== 'blink' && (
          <div className={s.simPanel}>
            {M.sim === 'volt' && (
              <>
                <label className={s.slider}><span>전지 전압 <b className="mono">{cell.toFixed(2)} V</b></span>
                  <input type="range" min={2.5} max={4.3} step={0.01} value={cell} onChange={(e) => setCell(+e.target.value)} />
                </label>
                <dl className={s.readout}>
                  <div><dt>핀 전압 (÷5)</dt><dd className="mono">{vr.pinV.toFixed(3)} V</dd></div>
                  <div><dt>ADC 숫자</dt><dd className="mono">{vr.raw} / {vr.max}</dd></div>
                  <div><dt>계산한 전압</dt><dd className="mono">{vr.back.toFixed(2)} V</dd></div>
                  <div><dt>상태 <EvidenceTag tier="author" /></dt><dd className={cs.tone === 2 ? s.toneBad : cs.tone === 1 ? s.toneWarn : s.toneOk}>{cs.name}</dd></div>
                </dl>
                <p className={s.simNote}>모의 계산: 분배비 5, ADC는 이상적인 직선으로 계산했어요. 상태 기준 4.20 V · 3.00 V는 18650 리튬이온 전지에서 흔히 쓰는 값을 가정한 것입니다. {board === 'esp32' ? 'ESP32는 0~3.3 V를 0~4095에 맞춘 직선으로 계산했어요. 실제 ADC는 0 V 근처와 위쪽 끝이 휘어서, LAB 02에서도 0점을 따로 맞췄어요.' : board === 'nodemcu' ? 'NodeMCU A0는 보드 분배 저항 덕분에 0~3.2 V를 0~1023으로 읽어요(한 칸 약 3.1 mV). 전압 센서 모듈의 출력 저항(7.5 kΩ)이 보드 분배 저항과 이어져 실제 값은 조금 낮게 나올 수 있어요.' : 'Uno 10비트 ADC는 한 칸이 약 4.9 mV라, 전지 전압으로는 약 0.024 V씩 움직입니다.'}</p>
              </>
            )}
            {(M.sim === 'temp' || M.sim === 'cutoff') && (
              <>
                <label className={s.slider}><span>센서 주변 온도 <b className="mono">{temp} °C</b></span>
                  <input type="range" min={20} max={50} step={1} value={temp} onChange={(e) => setTemp(+e.target.value)} />
                </label>
                <ol className={s.levels} aria-label="온도 판정 단계">
                  {LEVEL_NAMES.map((n, i) => (
                    <li key={n} className={i === lv ? s.lvOn : ''} data-lv={i}>
                      <b>{n}</b><span className="mono">{i === 0 ? `< ${T_CAUTION}` : i === 1 ? `${T_CAUTION}~` : i === 2 ? `${T_WARN}~` : `${T_DANGER} °C~`}</span>
                    </li>
                  ))}
                </ol>
                {M.sim === 'cutoff' && (
                  <p className={s.cutRow}>
                    <span className={cut.tripped ? s.toneBad : s.toneOk}><b>{cut.tripped ? '차단 · 잠김' : '부하 연결'}</b></span>
                    <span className={s.num}>마지막으로 읽은 온도 {Math.round(lastT.current)} °C</span>
                    <button type="button" className={s.btnPri} onClick={pressReset}>리셋 버튼 누르기</button>
                  </p>
                )}
                <p className={s.simNote}>판정 기준 32 · 38 · 45 °C는 <Link href="/lab/virtual-esp32">LAB 02 BMS 모형</Link>의 펌웨어 값입니다 <EvidenceTag tier="author" />. 센서는 2초마다 읽어요. {M.sim === 'cutoff' ? '리셋은 마지막으로 읽은 온도가 38 °C 아래일 때만 받아 줘요(이 미션의 규칙).' : ''}</p>
              </>
            )}
          </div>
        )}
      </div>

      <div className={s.benchSide}>
        <div className={s.tabs} role="tablist" aria-label="미션 자료">
          {([['steps', free ? `배선표 ${fc ? fc.rows.filter((r) => r.state === 'ok').length : 0}/${fc ? fc.rows.filter((r) => r.state !== 'skip').length : 0}` : `단계 ${live.done.filter(Boolean).length}/${req.length}`], ['code', '코드'], ['serial', '시리얼']] as const).map(([k, t]) => (
            <button key={k} type="button" role="tab" id={`bt-${k}`} aria-selected={tab === k} aria-controls={`bp-${k}`} onClick={() => setTab(k)}>{t}</button>
          ))}
        </div>
        {tab === 'steps' && free && (
          <div role="tabpanel" id="bp-steps" aria-labelledby="bt-steps" className={s.panel}>
            {!placed.length || !fc ? <p className={s.goal}>센서를 꽂으면 여기에 핀마다 어디에 이었는지와 검사 결과가 나와요.</p> : (
              <>
                {placed.map((pl) => (
                  <div key={pl.id} className={s.ftable}>
                    <h4>{pad2(pl.n)} {eng?.sensorByN(pl.n).name}</h4>
                    <table>
                      <thead><tr><th scope="col">모듈 핀</th><th scope="col">필요</th><th scope="col">보드 핀</th></tr></thead>
                      <tbody>
                        {fc.rows.filter((r) => r.id === pl.id).map((r) => (
                          <tr key={r.idx} data-st={r.state}>
                            <th scope="row">{r.mod}{(() => { const note = eng?.sensorPins(r.n, board)[r.idx]?.note; return note ? <span className={s.rowMsg}>※ {note}</span> : null; })()}</th>
                            <td>{r.role === 'power' ? `전원 ${r.supply}` : r.role === 'gnd' ? 'GND' : r.role === 'nc' ? '연결 안 함' : NEED_SHORT[r.need ?? 'in']}</td>
                            <td>{r.state === 'skip' ? '—' : r.to.length ? r.to.join(', ') : '없음'}{r.state === 'ok' ? ' ✓' : ''}{r.msg && r.state !== 'ok' ? <span className={s.rowMsg}>{r.msg}</span> : null}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
                {fc.cautions.length > 0 && (<><h4>알아 둘 것</h4><ul className={s.learn}>{fc.cautions.map((c, i) => <li key={i}>{c}</li>)}</ul></>)}
              </>
            )}
            {wires.length > 0 && (
              <details className={s.wireList}>
                <summary>꽂은 선 {wires.length}개</summary>
                <ul>{wires.map((w, i) => <li key={i}><span>{labelOf(toEnd(board, w.a))} → {labelOf(toEnd(board, w.b))}</span><button type="button" onClick={() => removeWire(i)} disabled={running}>빼기</button></li>)}</ul>
              </details>
            )}
            <h4>핀 고르는 규칙</h4>
            <ul className={s.learn}>
              <li>아날로그 입력은 {board === 'uno' ? 'A0~A5' : board === 'nodemcu' ? 'A0 하나(0~3.2 V)' : 'ADC 핀(가능하면 ADC1: VP · VN · IO32~35)'}에 꽂아요.</li>
              <li>{board === 'uno' ? 'PWM 출력은 ~ 표시 핀(D3 · 5 · 6 · 9 · 10 · 11), 인터럽트는 D2 · D3만 됩니다.' : board === 'nodemcu' ? 'D0은 PWM · 인터럽트가 안 되고, D3 · D4 · D8은 부팅에 영향을 줘서 마지막에 써요. SD0~SD3 · CMD · CLK는 플래시 전용이에요.' : 'IO34 · 35 · VP · VN은 입력 전용이라 출력에 못 씁니다. IO0 · 2 · 5 · 12 · 15는 부팅에 영향을 줘서 피해요.'}</li>
              <li>신호 핀 하나에는 센서 신호 하나만. 전원 · GND는 브레드보드 레일로 나눠 여러 센서가 같이 씁니다.</li>
            </ul>
          </div>
        )}
        {tab === 'steps' && !free && (
          <div role="tabpanel" id="bp-steps" aria-labelledby="bt-steps" className={s.panel}>
            <p className={s.goal}>{M.goal}</p>
            <ol className={s.steps}>
              {req.map((r, i) => (
                <li key={i} className={live.done[i] ? s.stepDone : ''}>
                  <span className={s.stepMark} aria-hidden="true">{live.done[i] ? '✓' : i + 1}</span>
                  <div>
                    <b>{endLabel(board, r.a)} → {endLabel(board, r.b)}</b>
                    <span>{r.why}</span>
                    <button type="button" className={s.linkBtn} onClick={() => showReq(i)}>어디인지 보여 줘</button>
                  </div>
                </li>
              ))}
            </ol>
            {wires.length > 0 && (
              <details className={s.wireList}>
                <summary>꽂은 선 {wires.length}개</summary>
                <ul>{wires.map((w, i) => <li key={i}><span>{labelOf(toEnd(board, w.a))} → {labelOf(toEnd(board, w.b))}</span><button type="button" onClick={() => removeWire(i)} disabled={running}>빼기</button></li>)}</ul>
              </details>
            )}
            <h4>배우는 것</h4>
            <ul className={s.learn}>{M.learn.map((l, i) => <li key={i}>{l}</li>)}</ul>
          </div>
        )}
        {tab === 'code' && free && (
          <div role="tabpanel" id="bp-code" aria-labelledby="bt-code" className={s.panel}>
            {!placed.length || !eng || !fc ? <p className={s.goal}>센서를 꽂으면 그 센서의 예제 코드가 나와요.</p> : (() => {
              const cur = placed.find((p) => p.id === codeId) ?? placed[0];
              const code = eng.codeFor(board, cur.n, fc.assign[cur.id] ?? {});
              return (
                <>
                  <div className={s.codePick} role="group" aria-label="코드를 볼 센서">
                    {placed.map((pl) => <button key={pl.id} type="button" aria-pressed={pl.id === cur.id} onClick={() => setCodeId(pl.id)}>{pad2(pl.n)} {eng.sensorByN(pl.n).name}</button>)}
                  </div>
                  <p className={s.codeHead}><span className={s.num}>{B.ide} · {baud} baud</span>
                    <button type="button" className={s.linkBtn} onClick={() => { navigator.clipboard?.writeText(code).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1400); }); }}>{copied ? '복사했어요' : '복사'}</button></p>
                  <pre className={s.code}><code>{code}</code></pre>
                  <p className={s.simNote}>핀 번호는 작업대에서 이은 핀으로 바뀝니다(아직 안 이은 핀은 키트 매뉴얼의 추천 핀). 센서마다 따로 올리는 예제라, 여러 센서를 한 보드에서 함께 쓰려면 loop()를 하나로 합쳐야 해요.</p>
                </>
              );
            })()}
          </div>
        )}
        {tab === 'code' && !free && (
          <div role="tabpanel" id="bp-code" aria-labelledby="bt-code" className={s.panel}>
            <p className={s.codeHead}><span className={s.num}>{B.ide} · {M.baud[board]} baud</span>
              <button type="button" className={s.linkBtn} onClick={() => { navigator.clipboard?.writeText(M.code[board]).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1400); }); }}>{copied ? '복사했어요' : '복사'}</button></p>
            <pre className={s.code}><code>{M.code[board]}</code></pre>
            {(M.sim === 'temp' || M.sim === 'cutoff') && <p className={s.simNote}>라이브러리: Arduino IDE 라이브러리 매니저에서 <b>DHT sensor library</b>(Adafruit)를 설치합니다. 함께 깔리는 Adafruit Unified Sensor도 필요합니다.</p>}
            {board === 'esp32' && <p className={s.simNote}>ESP32는 Arduino IDE의 보드 매니저에서 esp32(Espressif) 패키지를 설치한 뒤 보드를 ESP32 Dev Module로 고릅니다.</p>}
            {board === 'nodemcu' && <p className={s.simNote}>NodeMCU는 환경설정의 추가 보드 URL에 ESP8266 패키지 주소를 넣고 보드 매니저에서 esp8266을 설치한 뒤, 보드를 NodeMCU 1.0 (ESP-12E Module)으로 고릅니다. 코드의 D5 · D2 같은 이름은 이 보드 패키지가 GPIO 번호로 바꿔 줍니다.</p>}
          </div>
        )}
        {tab === 'serial' && (
          <div role="tabpanel" id="bp-serial" aria-labelledby="bt-serial" className={s.panel}>
            <p className={s.codeHead}><span className={s.num}>시리얼 모니터 · {baud} baud</span><button type="button" className={s.linkBtn} onClick={() => setSerial([])}>지우기</button></p>
            <pre className={s.serial} ref={serialBox} aria-live="off">{serial.length ? serial.join('\n') : '실행하면 여기에 보드가 보낸 글자가 나와요.'}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
