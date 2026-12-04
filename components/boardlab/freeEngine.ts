/*
 * 작업대 자유 배선 — 센서 키트 40종(LAB 02 센서 화면과 같은 정의)을 골라 꽂고, 핀을 정하고, 검사하고, 돌려 본다.
 * 센서의 핀 · 가상 신호(sim) · 읽기(read) · 예제 코드(code)는 public/lab/esp32/sensors-data.js 를 그대로 쓰고,
 * 이 파일은 (1) 핀마다 필요한 성질 찾기 (2) 자동 핀 배정 (3) 배선 검사 (4) 모의 실행만 한다.
 * 브라우저 없이 시험할 수 있는 순수 함수만 둔다 (scripts/test-boardlab.mts).
 */
import { SENSORS, BOARDS as DATA_BOARDS, CATS, type Sensor, type DataBoard } from '../../public/lab/esp32/sensors-data.js';
import { BOARDS, NODE_GPIO, allPins, type BoardKey, type PinKind } from './boards.ts';

export { SENSORS, CATS };
export type { Sensor };
export const MAX_SENSORS = 4;
/* 센서 데이터에는 Uno · ESP32만 있어서, NodeMCU는 Uno 판 코드 생성기를 3.3 V · 115200 baud로 돌린다 */
const NODE_DATA: DataBoard = { id: 'nodemcu', name: 'NodeMCU 1.0', vcc: 3.3, vccMv: 3300, adcMax: 1023, baud: 115200, esp: false };
const dataBoard = (b: BoardKey): DataBoard => (b === 'nodemcu' ? NODE_DATA : DATA_BOARDS[b]);
const GPIO_TO_NODE: Record<number, string> = Object.fromEntries(Object.entries(NODE_GPIO).map(([k, v]) => [v, k]));
export const sensorByN = (n: number): Sensor => SENSORS.find((s) => s.n === n)!;
export const sensorLabel = (n: number) => `${String(n).padStart(2, '0')} ${sensorByN(n).name}`;

export interface Placed { id: string; n: number }
export interface Wire { a: string; b: string }   // 'b:핀이름' | 'm:s1.2' (모듈 id . 핀 순번)

export type Role = 'power' | 'gnd' | 'nc' | 'signal';
export type Need = 'analog' | 'pwm' | 'out' | 'int' | 'in';
export const NEED_LABEL: Record<Need, string> = { analog: '아날로그 입력', pwm: 'PWM 출력', out: '디지털 출력', int: '인터럽트 입력', in: '디지털 입력' };
export interface FPin { idx: number; mod: string; role: Role; supply?: string; sig?: string; need?: Need; rec?: string | null; note?: string }

/* ── 보드 핀 이름 ↔ 센서 데이터 표기 ── */
export function toOurs(board: BoardKey, v: string): string | null {
  if (!v || v === '연결 안 함') return null;
  if (v === 'GND') return 'GND';
  if (v.startsWith('5V')) return board === 'nodemcu' ? 'Vin' : '5V';
  if (v === '3V3' || v === '3.3V') return board === 'uno' ? '3.3V' : '3V3';
  if (board === 'nodemcu') {
    if (v.startsWith('GPIO')) return GPIO_TO_NODE[Number(v.slice(4))] ?? null;   // NodeMCU에 없는 GPIO면 자동 배선이 새로 고름
    return v;
  }
  if (board === 'esp32') {
    if (v === 'GPIO36') return 'VP';
    if (v === 'GPIO39') return 'VN';
    if (v.startsWith('GPIO')) return `IO${v.slice(4)}`;
  }
  return v;
}
export function toData(board: BoardKey, name: string): string {
  if (board === 'uno') return name;
  if (board === 'nodemcu') return name in NODE_GPIO ? `D${NODE_GPIO[name]}` : name;   // Uno 판 생성기가 'D14' → 14 로 바꾼다
  if (name === 'VP') return 'GPIO36';
  if (name === 'VN') return 'GPIO39';
  if (name.startsWith('IO')) return `GPIO${name.slice(2)}`;
  if (name === '5V') return '5V(VIN)';
  return name;
}

/* ── 핀마다 필요한 성질: Uno 예제 코드에서 읽는다 ── */
const needCache = new Map<number, Record<string, Need>>();
export function sigNeeds(s: Sensor): Record<string, Need> {
  const hit = needCache.get(s.n); if (hit) return hit;
  const code = s.code(s, DATA_BOARDS.uno);
  const consts = new Map<string, string>();
  for (const m of code.matchAll(/const\s+(?:int|uint8_t|byte)\s+([^;]+);/g)) for (const part of m[1].split(',')) {
    const mm = part.match(/(\w+)\s*=\s*(A?\d+)\b/); if (mm) consts.set(mm[1], mm[2]);
  }
  for (const m of code.matchAll(/#define\s+(\w+)\s+(A?\d+)\b/g)) consts.set(m[1], m[2]);
  const sigOfVal = new Map<string, string>();
  for (const p of s.pins) if (p.sig && /^[DA]\d/.test(p.uno)) sigOfVal.set(p.uno.startsWith('D') ? p.uno.slice(1) : p.uno, p.sig);
  const out: Record<string, Need> = {};
  const rank: Record<Need, number> = { in: 0, out: 1, analog: 2, pwm: 3, int: 4 };
  const mark = (re: RegExp, need: Need) => {
    for (const m of code.matchAll(re)) {
      const v = consts.get(m[1]) ?? m[1];
      const sig = sigOfVal.get(v);
      if (sig && (!out[sig] || rank[need] > rank[out[sig]])) out[sig] = need;
    }
  };
  mark(/pinMode\(\s*(\w+)\s*,\s*OUTPUT/g, 'out');
  mark(/digitalWrite\(\s*(\w+)/g, 'out');
  mark(/tone\(\s*(\w+)/g, 'out');
  mark(/(?:analogRead|readMv|analogReadMilliVolts)\(\s*(\w+)/g, 'analog');
  mark(/analogWrite\(\s*(\w+)/g, 'pwm');
  mark(/attachInterrupt\(\s*digitalPinToInterrupt\(\s*(\w+)/g, 'int');
  needCache.set(s.n, out);
  return out;
}

export function sensorPins(n: number, board: BoardKey): FPin[] {
  const s = sensorByN(n);
  const needs = sigNeeds(s);
  return s.pins.map((p, idx) => {
    const raw = board === 'uno' ? p.uno : p.esp;
    const base = { idx, mod: p.mod, ...(p.note ? { note: p.note } : {}) };
    if (p.sig) return { ...base, role: 'signal' as const, sig: p.sig, need: needs[p.sig] ?? 'in', rec: toOurs(board, raw) };
    if (raw === 'GND' || p.uno === 'GND') return { ...base, role: 'gnd' as const };
    if (raw === '연결 안 함') return { ...base, role: 'nc' as const };
    return { ...base, role: 'power' as const, supply: toOurs(board, raw) ?? '5V' };
  });
}

/* ── 보드 핀의 능력 ── */
const UNO_ANALOG = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const UNO_PWM = ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'];
const UNO_INT = ['D2', 'D3'];
const ESP_ADC1 = ['VP', 'VN', 'IO32', 'IO33', 'IO34', 'IO35'];
const ESP_ADC2 = ['IO0', 'IO2', 'IO4', 'IO12', 'IO13', 'IO14', 'IO15', 'IO25', 'IO26', 'IO27'];
const ESP_IN_ONLY = ['VP', 'VN', 'IO34', 'IO35'];
const PREF: Record<BoardKey, Record<Need, string[]>> = {
  uno: {
    in: ['D4', 'D7', 'D8', 'D12', 'D13', 'D2', 'D3', 'D5', 'D6', 'D9', 'D10', 'D11', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    out: ['D4', 'D7', 'D8', 'D12', 'D13', 'D2', 'D3', 'D5', 'D6', 'D9', 'D10', 'D11', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    pwm: UNO_PWM, int: UNO_INT, analog: UNO_ANALOG,
  },
  esp32: {
    in: ['IO32', 'IO33', 'IO25', 'IO26', 'IO27', 'IO14', 'IO13', 'IO4', 'IO16', 'IO17', 'IO18', 'IO19', 'IO21', 'IO22', 'IO23', 'IO34', 'IO35', 'VP', 'VN'],
    out: ['IO25', 'IO26', 'IO27', 'IO14', 'IO13', 'IO4', 'IO16', 'IO17', 'IO18', 'IO19', 'IO21', 'IO22', 'IO23', 'IO32', 'IO33'],
    pwm: ['IO25', 'IO26', 'IO27', 'IO14', 'IO13', 'IO4', 'IO16', 'IO17', 'IO18', 'IO19', 'IO21', 'IO22', 'IO23', 'IO32', 'IO33'],
    int: ['IO32', 'IO33', 'IO25', 'IO26', 'IO27', 'IO14', 'IO13', 'IO4', 'IO16', 'IO17', 'IO18', 'IO19', 'IO21', 'IO22', 'IO23', 'IO34', 'IO35', 'VP', 'VN'],
    analog: ['IO34', 'IO35', 'VP', 'VN', 'IO32', 'IO33'],
  },
  nodemcu: {
    in: ['D5', 'D6', 'D7', 'D1', 'D2', 'D0', 'D3', 'D4', 'D8'],
    out: ['D5', 'D6', 'D7', 'D1', 'D2', 'D0', 'D3', 'D4', 'D8'],
    pwm: ['D5', 'D6', 'D7', 'D1', 'D2', 'D3', 'D4', 'D8'],
    int: ['D5', 'D6', 'D7', 'D1', 'D2', 'D3', 'D4', 'D8'],
    analog: ['A0'],
  },
};
const STRAP: Record<BoardKey, string[]> = { uno: [], esp32: ['IO0', 'IO2', 'IO5', 'IO12', 'IO15'], nodemcu: ['D3', 'D4', 'D8'] };

const kindOf = (board: BoardKey, name: string): PinKind | null => allPins(BOARDS[board]).find((p) => p.pin.name === name)?.pin.kind ?? null;
const SPI_DUP = ['MISO', 'MOSI', 'SCK'];
export function signalCapable(board: BoardKey, name: string) {
  const k = kindOf(board, name);
  return !!k && (k === 'digital' || k === 'analog' || k === 'bus') && !SPI_DUP.includes(name);
}
/** 이 핀이 그 성질을 낼 수 있나. 못 하면 까닭, 되면 null */
export function unfit(board: BoardKey, name: string, need: Need): string | null {
  if (!signalCapable(board, name)) return `${name}은(는) 신호 핀이 아닙니다`;
  if (board === 'uno') {
    if (need === 'analog' && !UNO_ANALOG.includes(name)) return `${NEED_LABEL.analog}은 A0~A5에서만 됩니다`;
    if (need === 'pwm' && !UNO_PWM.includes(name)) return `${NEED_LABEL.pwm}은 ~ 표시 핀(D3 · 5 · 6 · 9 · 10 · 11)에서만 됩니다`;
    if (need === 'int' && !UNO_INT.includes(name)) return `${NEED_LABEL.int}은 Uno에서 D2 · D3만 됩니다`;
  } else if (board === 'nodemcu') {
    if (need === 'analog' && name !== 'A0') return 'NodeMCU의 아날로그 입력은 A0 하나뿐입니다';
    if (need !== 'analog' && name === 'A0') return 'A0는 아날로그 입력 전용이라 디지털 신호에 못 씁니다';
    if ((need === 'pwm' || need === 'int') && name === 'D0') return `D0(GPIO16)은 ${need === 'pwm' ? 'PWM' : '인터럽트'}이 안 됩니다`;
  } else {
    if (need === 'analog' && !ESP_ADC1.includes(name) && !ESP_ADC2.includes(name)) return `${name}은(는) 아날로그 입력(ADC)이 없습니다`;
    if ((need === 'out' || need === 'pwm') && ESP_IN_ONLY.includes(name)) return `${name}은(는) 입력 전용이라 출력을 낼 수 없습니다`;
  }
  return null;
}
function cautionsFor(board: BoardKey, name: string, pin: FPin): string[] {
  const c: string[] = [];
  if (board === 'uno' && (name === 'D0' || name === 'D1')) c.push(`${name}은 USB 통신과 같은 선이라 업로드가 실패할 수 있어요`);
  if (board !== 'uno') {
    if (name === 'TX' || name === 'RX') c.push(`${name}은 USB 통신과 같은 선이라 업로드 · 시리얼과 부딪힐 수 있어요`);
    if (STRAP[board].includes(name)) c.push(`${name}은 부팅 방식을 정하는 핀이라, 켤 때 센서가 이 핀을 당기면 부팅이 안 될 수 있어요`);
    if (board === 'esp32' && pin.need === 'analog' && ESP_ADC2.includes(name)) c.push(`${name}은 ADC2라 Wi-Fi를 켜면 아날로그 값을 읽지 못해요`);
    if (pin.note && /5V/.test(pin.note)) c.push(pin.note.replace(/ESP32/g, BOARDS[board].short));
  }
  return c;
}

/* ── 자동 핀 배정 ── */
export function autoAssign(board: BoardKey, placed: Placed[]): { wires: Wire[]; unassigned: string[] } {
  const used = new Set<string>();
  const wires: Wire[] = [];
  const unassigned: string[] = [];
  for (const pl of placed) {
    for (const p of sensorPins(pl.n, board)) {
      const end = `m:${pl.id}.${p.idx}`;
      if (p.role === 'nc') continue;
      if (p.role === 'gnd') { wires.push({ a: end, b: 'b:GND' }); continue; }
      if (p.role === 'power') { wires.push({ a: end, b: `b:${p.supply}` }); continue; }
      const need = p.need ?? 'in';
      const cand = [...(p.rec ? [p.rec] : []), ...PREF[board][need]];
      const ok = (c: string) => !used.has(c) && !unfit(board, c, need);
      // 부팅 핀은 추천 핀일 때만 먼저 쓰고, 나머지가 모자랄 때 마지막으로 쓴다
      const pick = cand.find((c) => ok(c) && (!STRAP[board].includes(c) || c === p.rec)) ?? cand.find(ok);
      if (pick) { used.add(pick); wires.push({ a: end, b: `b:${pick}` }); } else unassigned.push(`${sensorLabel(pl.n)} ${p.mod}`);
    }
  }
  return { wires, unassigned };
}

/* ── 배선 검사 ── */
export interface PinRow { id: string; n: number; idx: number; mod: string; role: Role; need?: Need; supply?: string; to: string[]; state: 'ok' | 'missing' | 'bad' | 'skip'; msg?: string }
export interface FreeCheck { rows: PinRow[]; problems: string[]; cautions: string[]; ok: boolean; assign: Record<string, Record<number, string>> }

export function checkFree(board: BoardKey, placed: Placed[], wires: Wire[]): FreeCheck {
  const problems: string[] = [];
  const cautions: string[] = [];
  const isB = (e: string) => e.startsWith('b:');
  const toByEnd = new Map<string, string[]>();
  for (const w of wires) {
    if (isB(w.a) && isB(w.b)) { problems.push(`${w.a.slice(2)} ↔ ${w.b.slice(2)}: 보드 핀끼리 바로 이은 선입니다${(kindOf(board, w.a.slice(2)) === 'power' && kindOf(board, w.b.slice(2)) === 'gnd') || (kindOf(board, w.b.slice(2)) === 'power' && kindOf(board, w.a.slice(2)) === 'gnd') ? ' (전원과 GND — 합선)' : ''}.`); continue; }
    if (!isB(w.a) && !isB(w.b)) { problems.push('모듈끼리 바로 이은 선이 있습니다. 이 작업대에서는 모든 선을 보드 핀에 이어요.'); continue; }
    const m = isB(w.a) ? w.b : w.a, b = isB(w.a) ? w.a : w.b;
    toByEnd.set(m, [...(toByEnd.get(m) ?? []), b.slice(2)]);
  }
  const rows: PinRow[] = [];
  const sigUse = new Map<string, string[]>();
  const assign: Record<string, Record<number, string>> = {};
  for (const pl of placed) {
    assign[pl.id] = {};
    for (const p of sensorPins(pl.n, board)) {
      const to = toByEnd.get(`m:${pl.id}.${p.idx}`) ?? [];
      const row: PinRow = { id: pl.id, n: pl.n, idx: p.idx, mod: p.mod, role: p.role, need: p.need, supply: p.supply, to, state: 'ok' };
      const who = `${sensorLabel(pl.n)} ${p.mod}`;
      if (p.role === 'nc') {
        row.state = 'skip';
        if (to.length) cautions.push(`${who}: 연결하지 않는 핀인데 선이 꽂혀 있어요`);
      } else if (!to.length) { row.state = 'missing'; row.msg = '아직 선이 없어요'; }
      else if (to.length > 1) { row.state = 'bad'; row.msg = '한 핀에 선이 두 개 이상 꽂혔어요'; }
      else {
        const t = to[0], k = kindOf(board, t);
        if (p.role === 'power') {
          if (k === 'gnd') { row.state = 'bad'; row.msg = '전원 핀이 GND에 꽂혔어요 (거꾸로 연결)'; }
          else if (k !== 'power' || t === 'EN' || t === 'AREF' || t === 'IOREF') { row.state = 'bad'; row.msg = `전원 핀은 보드의 ${p.supply}에 꽂아요`; }
          else if (t !== p.supply && !(t === 'Vin' && p.supply === '5V')) {
            row.state = 'bad';
            row.msg = p.supply === '5V' ? `이 센서는 5V가 필요해요 (${t} 아님)` : `ESP32에서는 이 센서를 3V3으로 돌려야 신호가 3.3 V를 넘지 않아요`;
          }
          if (t === 'Vin') cautions.push(`${who}: Vin은 USB로만 켤 때 5V보다 조금 낮아요. 5V 핀을 권해요`);
        } else if (p.role === 'gnd') {
          if (k !== 'gnd') { row.state = 'bad'; row.msg = k === 'power' ? 'GND 핀이 전원에 꽂혔어요 (합선 위험)' : 'GND 핀은 보드의 GND에 꽂아요'; }
        } else {
          const why = unfit(board, t, p.need ?? 'in');
          if (k === 'flash') { row.state = 'bad'; row.msg = `${t}은(는) 보드 안 플래시 메모리가 쓰는 핀이에요`; }
          else if (why) { row.state = 'bad'; row.msg = why; }
          else {
            assign[pl.id][p.idx] = t;
            sigUse.set(t, [...(sigUse.get(t) ?? []), who]);
            for (const c of cautionsFor(board, t, p)) cautions.push(`${who} → ${t}: ${c}`);
          }
        }
      }
      if (row.state === 'bad') problems.push(`${who} → ${to.join(', ')}: ${row.msg}`);
      rows.push(row);
    }
  }
  for (const [pin, whos] of sigUse) if (whos.length > 1) {
    problems.push(`${pin} 하나에 신호 ${whos.length}개가 겹쳤어요: ${whos.join(' · ')}`);
    for (const r of rows) if (r.to[0] === pin && r.role === 'signal') { r.state = 'bad'; r.msg = `${pin}을(를) 다른 신호와 같이 써요`; }
  }
  const missing = rows.filter((r) => r.state === 'missing').length;
  return { rows, problems, cautions: [...new Set(cautions)], ok: placed.length > 0 && missing === 0 && problems.length === 0, assign };
}

/** 고른 핀으로 예제 코드 만들기 (센서 데이터의 코드 생성기에 핀만 바꿔 넣는다) */
export function codeFor(board: BoardKey, n: number, assign: Record<number, string>): string {
  const s = sensorByN(n);
  const field = board === 'esp32' ? 'esp' : 'uno';
  const pins = s.pins.map((p, i) => (assign[i] ? { ...p, [field]: toData(board, assign[i]) } : p));
  let code = s.code({ ...s, pins }, dataBoard(board));
  if (board === 'nodemcu') {
    // Uno 판 코드를 NodeMCU에 맞게: A0 기준 전압, 인터럽트 함수는 IRAM에
    code = code.replace(
      /const float VCC_MV = 5000\.0;[^\n]*\nconst int ADC_MAX = 1023;[^\n]*\n\n\/\/ Uno는[^\n]*\nfloat readMv\(int pin\) \{[^\n]*\}/,
      'const float VCC_MV = 3300.0;     // 모듈 전원 3.3V\nconst int ADC_MAX = 1023;         // NodeMCU A0 10비트\n\n// NodeMCU A0는 보드 분배 저항으로 0~3.2V를 0~1023으로 읽음\nfloat readMv(int pin) { return analogRead(pin) * 3200.0 / ADC_MAX; }',
    );
    for (const m of [...code.matchAll(/attachInterrupt\(\s*digitalPinToInterrupt\(\s*\w+\s*\)\s*,\s*(\w+)/g)]) {
      code = code.replace(new RegExp(`\\bvoid\\s+${m[1]}\\s*\\(`), `void IRAM_ATTR ${m[1]}(`);
    }
    code = code.replace(/ · NodeMCU 1\.0용/, ' · NodeMCU 1.0용 (핀 번호는 GPIO 번호: D5 = 14)');
  }
  return code;
}

/* ── 모의 실행 (LAB 02 센서 화면의 엔진을 고장 · 필터 없이 옮김) ── */
export const DT = 0.05;
const NOISE = 0.3;
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
function adc(v: number, B: DataBoard) {
  if (B.id === 'nodemcu') {
    const raw = clamp(Math.round((v / 3.2) * 1023), 0, 1023);
    return { v, raw, mv: (raw * 3200) / 1023 };
  }
  if (B.esp) {
    const raw = v < 0.075 ? 0 : v >= 3.1 ? 4095 : Math.round(((v - 0.075) / (3.1 - 0.075)) * 4095);
    return { v, raw, mv: Math.max(0, Math.round(Math.min(v, 3.15) * 1000 + gauss() * 3)) };
  }
  const raw = clamp(Math.round((v / B.vcc) * 1023), 0, 1023);
  return { v, raw, mv: (raw * B.vccMv) / 1023 };
}

export interface Run {
  id: string; n: number; e: Record<string, unknown>; s: Record<string, unknown>; t: number; next: number;
  r: Record<string, unknown>; ev: unknown; o: unknown; last: Record<string, unknown>; lv: 0 | 1 | 2 | 3; msg: string; lastLine: string; lastPrint: number;
}
export function newRun(id: string, n: number): Run {
  const s = sensorByN(n);
  const e: Record<string, unknown> = {};
  for (const c of s.ctrls ?? []) {
    if (c.t === 'range') e[c.k] = c.def ?? c.min;
    else if (c.t === 'toggle') e[c.k] = !!c.def;
    else if (c.t === 'hold') e[c.k] = false;
    else if (c.t === 'select') e[c.k] = c.def ?? c.opts?.[0]?.[0];
    else if (c.t === 'pad') { e.jx = 0; e.jy = 0; }
  }
  return { id, n, e, s: {}, t: 0, next: 0, r: {}, ev: null, o: { ch: {} }, last: {}, lv: 0, msg: '', lastLine: '', lastPrint: -99 };
}
const fmtNum = (v: unknown) => (typeof v !== 'number' ? String(v) : Number.isNaN(v) ? 'nan' : String(v));

function judge(s: Sensor, vals: Record<string, unknown>, e: Record<string, unknown>) {
  let lv = 0, msg = '';
  for (const ru of s.rules ?? []) {
    const v = vals[ru.k];
    if (typeof v !== 'number' || Number.isNaN(v)) continue;
    if (ru.skip && ru.skip(v)) continue;
    if (ru.when && !ru.when(e)) continue;
    let l = 0;
    if (ru.dir === 'flag') l = v === ru.eq ? ru.lv ?? 1 : 0;
    else (ru.th ?? []).forEach((t, k) => { const ok = ru.dir === 'hi' ? v >= t : ru.dir === 'lo' ? v <= t : Math.abs(v) >= t; if (ok) l = k + 1; });
    if (l > lv) { lv = l; msg = ru.dir === 'flag' ? ru.name : `${ru.name} ${fmtShow(v)}${ru.unit ? ` ${ru.unit}` : ''}`; }
  }
  return { lv: lv as 0 | 1 | 2 | 3, msg };
}
export const fmtShow = (v: unknown) => (typeof v !== 'number' ? String(v) : Number.isInteger(v) ? String(v) : Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));

/** 한 걸음(DT초). 읽기가 일어나 시리얼로 찍을 줄이 생기면 돌려준다 */
export function stepRun(run: Run, board: BoardKey, auto: boolean): string | null {
  const s = sensorByN(run.n), B = dataBoard(board);
  if (auto && s.auto) s.auto(run.t, run.e, run.s);
  const o = s.sim(run.e, run.s, { B, t: run.t, dt: DT, noise: NOISE }) ?? { ch: {} };
  run.o = o; if (o.ev) run.ev = o.ev;
  const r: Record<string, unknown> = { B };
  for (const [name, ch] of Object.entries(o.ch ?? {})) {
    if (ch.k === 'a') r[name] = adc(clamp(ch.v + gauss() * (s.nz ?? 0.004) * B.vcc * NOISE * 2, 0, B.vcc), B);
    else r[name] = ch.v;
  }
  run.r = r;
  run.t = Math.round((run.t + DT) * 1000) / 1000;
  if (run.t + 1e-9 < run.next) return null;
  run.next = Math.round((run.next + s.period / 1000) * 1000) / 1000;
  const ev = run.ev; run.ev = null;
  const out = s.read({ ...run.r, B }, run.s, { B, t: run.t, dt: s.period / 1000, period: s.period, noise: NOISE }, ev, run.o) ?? {};
  for (const [k, v] of Object.entries(out)) if (k[0] !== '_') run.last[k] = v;
  const j = judge(s, run.last, run.e); run.lv = j.lv; run.msg = j.msg;
  const keys = (s.prints ?? Object.keys(out)).filter((k) => k[0] !== '_' && out[k] !== undefined);
  const txt = keys.map((k) => `${k}:${fmtNum(out[k])}`).join(',');
  let line: string | null;
  if (s.evOnly) line = ev && keys.length && !(ev as { garbage?: boolean }).garbage ? txt : null;
  else if (s.isOut) line = txt !== run.lastLine ? txt : null;
  else line = txt;
  if (!line) return null;
  run.lastLine = line;
  // 시리얼 창이 넘치지 않게 센서마다 0.5초에 한 줄까지만 (이벤트 · 출력 모듈은 그대로)
  if (!s.evOnly && !s.isOut && run.t - run.lastPrint < 0.5) return null;
  run.lastPrint = run.t;
  return line;
}

export const PCB_COLOR: Record<string, string> = { blue: '#1d4ea3', green: '#1f7a4d', black: '#2c2f33', red: '#b22a2a' };
