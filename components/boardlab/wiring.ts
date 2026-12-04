/*
 * 작업대 배선 검사와 모의 계산 — 브라우저 없이 시험할 수 있는 순수 함수만 둔다.
 * (scripts/test-boardlab.mts 가 시험)
 */
import { BOARDS, allPins, type BoardKey, type PinKind } from './boards.ts';
import { MODULES, type Mission, type ModPinKind } from './missions.ts';

export type End = string;            // 'b:D13' | 'm:led.S'
export interface Wire { a: End; b: End }

/** 보드 핀 id(헤더.순번)를 이름 끝점으로 */
export function boardEnd(board: BoardKey, pinId: string): End {
  const p = allPins(BOARDS[board]).find((x) => x.id === pinId);
  return p ? `b:${p.pin.name}` : `b:?`;
}

type Kind = PinKind | ModPinKind;
export function endKind(board: BoardKey, e: End): Kind {
  if (e.startsWith('b:')) {
    const name = e.slice(2);
    const p = allPins(BOARDS[board]).find((x) => x.pin.name === name);
    return p ? p.pin.kind : 'nc';
  }
  const [mod, pin] = e.slice(2).split('.');
  const m = MODULES[mod as keyof typeof MODULES];
  return m?.pins.find((p) => p.name === pin)?.kind ?? 'nc';
}

/** 끝점 이름: 'Uno D13', 'LED 모듈 S' */
export function endLabel(board: BoardKey, e: End): string {
  if (e.startsWith('b:')) return `${BOARDS[board].short} ${e.slice(2)}`;
  const [mod, pin] = e.slice(2).split('.');
  return `${MODULES[mod as keyof typeof MODULES]?.name ?? mod} ${pin}`;
}

const key = (w: Wire) => [w.a, w.b].sort().join('|');

export interface Problem { wire: Wire; msg: string }
export interface Check {
  done: boolean[];          // 미션의 선 하나하나가 이어졌는지
  missing: number[];        // 빠진 선 번호
  extra: Wire[];            // 필요 없는 선
  danger: Problem[];        // 전원을 넣으면 위험한 선
  ok: boolean;
}

/* 보드의 전원 핀(5V · 3V3 · Vin …)만 전기를 내보낸다. 모듈의 VCC는 받는 쪽이다. */
const isSupply = (board: BoardKey, e: End) => e.startsWith('b:') && endKind(board, e) === 'power';
const isHot = (board: BoardKey, e: End) => isSupply(board, e) || endKind(board, e) === 'measP';
const isGround = (board: BoardKey, e: End) => { const k = endKind(board, e); return k === 'gnd' || k === 'measN'; };
const isBoardIo = (board: BoardKey, e: End) => {
  if (!e.startsWith('b:')) return false;
  const k = endKind(board, e);
  return k === 'digital' || k === 'analog' || k === 'bus';
};

/** 전원을 넣기 전에 선을 모두 검사한다 */
export function checkWiring(board: BoardKey, mission: Mission, wires: Wire[]): Check {
  const req = mission.wires[board];
  const have = new Set(wires.map(key));
  const done = req.map((r) => have.has(key(r)));
  const reqKeys = new Set(req.map(key));
  const extra = wires.filter((w) => !reqKeys.has(key(w)));
  const danger: Problem[] = [];
  for (const w of wires) {
    const la = endLabel(board, w.a), lb = endLabel(board, w.b);
    if ((isHot(board, w.a) && isGround(board, w.b)) || (isHot(board, w.b) && isGround(board, w.a))) {
      const batt = w.a.startsWith('m:batt') && w.b.startsWith('m:batt');
      danger.push({ wire: w, msg: `${la} ↔ ${lb}: ${batt ? '전지의 +와 −를' : '전원과 GND를'} 바로 이으면 합선입니다.` });
      continue;
    }
    if (isSupply(board, w.a) && isSupply(board, w.b) && w.a !== w.b) {
      danger.push({ wire: w, msg: `${la} ↔ ${lb}: 서로 다른 전원끼리 이으면 안 됩니다.` });
      continue;
    }
    if ((isHot(board, w.a) && endKind(board, w.b) === 'measP') || (isHot(board, w.b) && endKind(board, w.a) === 'measP')) {
      if (w.a.startsWith('b:') || w.b.startsWith('b:')) {
        danger.push({ wire: w, msg: `${la} ↔ ${lb}: 보드 전원과 전지 +를 바로 이으면 서로 전류가 거꾸로 흐를 수 있습니다.` });
        continue;
      }
    }
    // 3.3 V 보드(ESP32 · NodeMCU)의 입출력 핀은 3.3 V까지 — 5 V 핀이나 전지 +(최대 4.2 V)가 닿으면 위험
    if (BOARDS[board].logic === '3.3 V') {
      const hot5 = (e: End) => (e.startsWith('b:') && BOARDS[board].hot.includes(e.slice(2))) || endKind(board, e) === 'measP';
      if ((hot5(w.a) && isBoardIo(board, w.b)) || (hot5(w.b) && isBoardIo(board, w.a))) {
        danger.push({ wire: w, msg: `${la} ↔ ${lb}: ${BOARDS[board].short} 핀은 3.3 V까지입니다. 이보다 높은 전압이 들어가면 칩이 상합니다.` });
        continue;
      }
      if (endKind(board, w.a) === 'flash' || endKind(board, w.b) === 'flash') {
        danger.push({ wire: w, msg: `${la} ↔ ${lb}: 이 핀은 보드 안 플래시 메모리가 쓰고 있어서, 건드리면 프로그램이 멈출 수 있습니다.` });
        continue;
      }
    }
  }
  const missing = done.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0);
  return { done, missing, extra, danger, ok: missing.length === 0 && extra.length === 0 && danger.length === 0 };
}

/* ───── 모의 계산 ───── */

/** 1 깜빡이기: t ms 일 때 켜져 있나 */
export const blinkOn = (tMs: number) => Math.floor(tMs / 500) % 2 === 0;

/** 2 전압 재기 — 분배비 5, 이상적인 ADC(직선)로 계산 */
export const DIVIDER = 5;
export function voltRead(board: BoardKey, cellV: number) {
  const pinV = cellV / DIVIDER;
  const { ref, max } = BOARDS[board].adc;
  const raw = Math.max(0, Math.min(max, Math.round((pinV / ref) * max)));
  // ESP32 코드는 analogReadMilliVolts()로 mV를 바로 쓰고, Uno · NodeMCU 코드는 숫자에서 거꾸로 계산한다
  const back = board === 'esp32' ? Math.round(pinV * 1000) / 1000 * DIVIDER : (raw * ref) / max * DIVIDER;
  return { pinV, raw, max, back, line: `ADC ${raw} → 전지 ${back.toFixed(2)} V` };
}
/** 18650 리튬이온 전지의 흔한 기준 (가정): 4.20 V 만충, 3.00 V 방전 끝 */
export function cellState(v: number): { name: string; tone: 0 | 1 | 2 } {
  if (v > 4.2) return { name: '과충전 — 4.20 V 넘음', tone: 2 };
  if (v < 3.0) return { name: '과방전 — 3.00 V 아래', tone: 2 };
  if (v < 3.3) return { name: '거의 비었음', tone: 1 };
  return { name: '사용 범위', tone: 0 };
}

/** 3 · 4 온도 판정 — LAB 02 BMS 모형과 같은 기준 */
export const T_CAUTION = 32, T_WARN = 38, T_DANGER = 45;
export const LEVEL_NAMES = ['정상', '주의', '경고', '위험'] as const;
export function judge(t: number): 0 | 1 | 2 | 3 {
  if (t >= T_DANGER) return 3;
  if (t >= T_WARN) return 2;
  if (t >= T_CAUTION) return 1;
  return 0;
}
export const tempLine = (t: number) => `온도 ${Math.round(t)} °C → ${LEVEL_NAMES[judge(t)]}`;

/** 4 차단 · 잠금 상태 기계 */
export interface CutState { tripped: boolean }
export function cutStep(s: CutState, t: number): { s: CutState; log?: string } {
  if (!s.tripped && t >= T_DANGER) return { s: { tripped: true }, log: '위험 온도 → 부하 차단 (잠금)' };
  return { s };
}
export function cutReset(s: CutState, t: number): { s: CutState; log: string } {
  if (!s.tripped) return { s, log: '이미 연결되어 있어요' };
  if (t < T_WARN) return { s: { tripped: false }, log: '리셋 → 부하 다시 연결' };
  return { s, log: '아직 뜨거워요 → 리셋 안 됨' };
}
export const cutLine = (s: CutState, t: number) => `온도 ${Math.round(t)}${s.tripped ? ' °C · 차단 중' : ' °C · 연결'}`;
