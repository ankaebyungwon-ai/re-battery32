/*
 * 보드 작업대(LAB 03) 시험 — 핀 표 · 미션 배선 · 위험 검사 · 모의 계산 · 핀 색 구분
 * 실행: node scripts/test-boardlab.mts   (npm test 가 함께 돌림)
 */
import { BOARDS, BOARD_KEYS, PIN_KIND_COLOR, allPins, type PinKind } from '../components/boardlab/boards.ts';
import { MISSIONS, MODULES } from '../components/boardlab/missions.ts';
import { checkWiring, voltRead, judge, cutStep, cutReset, cellState, type Wire } from '../components/boardlab/wiring.ts';
import * as F from '../components/boardlab/freeEngine.ts';
import { MISSION_SPECS, sensorSpec, type ModSpec } from '../components/boardlab/modSpecs.ts';

let fail = 0, n = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.error(`✗ ${name}\n   기대 ${JSON.stringify(want)}\n   실제 ${JSON.stringify(got)}`); }
};

/* 1. 핀 표 — Espressif DevKitC V4 안내서의 J2 · J3 순서 그대로 */
const esp = BOARDS.esp32;
eq('J2 순서', esp.headers.find((h) => h.id === 'J2')!.pins.map((p) => p.name).join(' '), '3V3 EN VP VN IO34 IO35 IO32 IO33 IO25 IO26 IO27 IO14 IO12 GND IO13 D2 D3 CMD 5V');
eq('J3 순서', esp.headers.find((h) => h.id === 'J3')!.pins.map((p) => p.name).join(' '), 'GND IO23 IO22 TX RX IO21 GND IO19 IO18 IO5 IO17 IO16 IO4 IO0 IO2 IO15 D1 D0 CLK');
eq('ESP32 핀 38개', allPins(esp).length, 38);
const unoNames = new Set(allPins(BOARDS.uno).map((p) => p.pin.name));
eq('Uno D0~D13 모두', Array.from({ length: 14 }, (_, i) => unoNames.has(`D${i}`)).every(Boolean), true);
eq('Uno A0~A5 모두', Array.from({ length: 6 }, (_, i) => unoNames.has(`A${i}`)).every(Boolean), true);
eq('Uno PWM 핀 표시', allPins(BOARDS.uno).filter((p) => p.pin.note?.includes('PWM')).map((p) => p.pin.name).sort().join(' '), 'D10 D11 D3 D5 D6 D9');

/* 2. 부품 번호 · 퀴즈 문제 */
for (const k of BOARD_KEYS) {
  const b = BOARDS[k];
  eq(`${k} 부품 번호 1부터 차례로`, b.parts.map((p) => p.no), b.parts.map((_, i) => i + 1));
  eq(`${k} 퀴즈 문제 겹치지 않음`, new Set(b.parts.map((p) => p.q)).size, b.parts.length);
  for (const p of b.parts) if (p.kind === 'header') eq(`${k} ${p.id} 핀 줄 있음`, (p.headers ?? []).every((h) => b.headers.some((x) => x.id === h)), true);
  // 부품이 기판 밖으로 너무 나가지 않음 (단자 · 안테나는 조금 나감)
  for (const p of b.parts) {
    const over = Math.abs(p.at[0]) + p.size[0] / 2 - b.size[0] / 2;
    eq(`${k} ${p.id} 기판 안쪽`, over < 7, true);
  }
}

/* 3. 미션 — 정답 배선은 통과, 보드 핀 이름은 그 보드에 있음 */
for (const m of MISSIONS) for (const k of BOARD_KEYS) {
  const names = new Set(allPins(BOARDS[k]).map((p) => p.pin.name));
  for (const r of m.wires[k]) for (const e of [r.a, r.b]) {
    if (e.startsWith('b:')) eq(`${m.id}/${k} 핀 ${e} 있음`, names.has(e.slice(2)), true);
    else { const [mod, pin] = e.slice(2).split('.'); eq(`${m.id}/${k} 모듈 ${e} 있음`, MODULES[mod as keyof typeof MODULES]?.pins.some((p) => p.name === pin) ?? false, true); }
  }
  const all: Wire[] = m.wires[k].map((r) => ({ a: r.b, b: r.a }));   // 방향을 뒤집어도 같아야
  const c = checkWiring(k, m, all);
  eq(`${m.id}/${k} 정답 배선 통과`, { ok: c.ok, danger: c.danger.map((d) => d.msg) }, { ok: true, danger: [] });
  const less = checkWiring(k, m, all.slice(1));
  eq(`${m.id}/${k} 한 가닥 빠지면 실패`, [less.ok, less.missing], [false, [0]]);
  eq(`${m.id}/${k} 모든 모듈이 미션 모듈`, m.wires[k].flatMap((r) => [r.a, r.b]).filter((e) => e.startsWith('m:')).every((e) => m.modules.includes(e.slice(2).split('.')[0] as never)), true);
}

/* 4. 위험 검사 */
const blink = MISSIONS[0], volt = MISSIONS[1];
eq('Uno 5V↔GND 합선', checkWiring('uno', blink, [{ a: 'b:5V', b: 'b:GND' }]).danger.length, 1);
eq('ESP32 5V→IO23 과전압', checkWiring('esp32', blink, [{ a: 'b:5V', b: 'b:IO23' }]).danger.length, 1);
eq('ESP32 전지+→IO34 과전압', checkWiring('esp32', volt, [{ a: 'm:batt.+', b: 'b:IO34' }]).danger.length, 1);
eq('Uno 전지+→A0 은 위험 아님(5 V 안쪽)', checkWiring('uno', volt, [{ a: 'm:batt.+', b: 'b:A0' }]).danger.length, 0);
eq('ESP32 플래시 핀', checkWiring('esp32', blink, [{ a: 'm:led.S', b: 'b:CLK' }]).danger.length, 1);
eq('전지 +↔− 합선', checkWiring('uno', volt, [{ a: 'm:batt.+', b: 'm:batt.−' }]).danger.length, 1);
eq('5V↔3.3V 전원끼리', checkWiring('uno', blink, [{ a: 'b:5V', b: 'b:3.3V' }]).danger.length, 1);
eq('센서 VCC←5V 는 정상', checkWiring('uno', MISSIONS[2], [{ a: 'm:dht.VCC', b: 'b:5V' }]).danger.length, 0);
eq('필요 없는 선은 실패', checkWiring('uno', blink, [...blink.wires.uno, { a: 'b:D12', b: 'm:led.S' }]).extra.length, 1);

/* 5. 모의 계산 */
eq('Uno 4.20 V → ADC 172', voltRead('uno', 4.2).raw, 172);
eq('Uno 4.20 V 다시 계산', voltRead('uno', 4.2).back.toFixed(2), '4.20');
eq('ESP32 4.20 V → ADC 1042', voltRead('esp32', 4.2).raw, 1042);
eq('ESP32 3.70 V 다시 계산', voltRead('esp32', 3.7).back.toFixed(2), '3.70');
eq('핀 전압은 3.3 V 안쪽 (4.3 V에서도)', voltRead('esp32', 4.3).pinV < 3.3, true);
eq('전지 상태', [4.25, 4.2, 3.2, 2.9].map((v) => cellState(v).tone), [2, 0, 1, 2]);
eq('온도 판정 경계', [31, 32, 37, 38, 44, 45].map(judge), [0, 1, 1, 2, 2, 3]);
let st = { tripped: false };
st = cutStep(st, 44).s; eq('44 °C 차단 안 함', st.tripped, false);
st = cutStep(st, 45).s; eq('45 °C 차단', st.tripped, true);
st = cutStep(st, 30).s; eq('식어도 저절로 안 붙음(잠금)', st.tripped, true);
eq('40 °C 리셋 거절', cutReset({ tripped: true }, 40).s.tripped, true);
eq('37 °C 리셋 받음', cutReset({ tripped: true }, 37).s.tripped, false);

/* 6. 자유 배선 — 센서 40종 하나씩: 자동 배선이 검사를 통과하고, 돌리면 값이 나오고, 코드의 핀이 채워짐 */
eq('센서 40종', F.SENSORS.length, 40);
for (const k of BOARD_KEYS) for (const sn of F.SENSORS) {
  const placed = [{ id: 's1', n: sn.n }];
  const a = F.autoAssign(k, placed);
  const c = F.checkFree(k, placed, a.wires);
  const analogs = Object.values(F.sigNeeds(sn)).filter((x) => x === 'analog').length;
  if (k === 'nodemcu' && analogs > 1) {
    // NodeMCU는 아날로그 입력이 A0 하나뿐 — 두 번째 아날로그 핀은 못 정하는 게 맞다
    eq(`자유/${k} ${sn.n} 아날로그 ${analogs}개 → ${analogs - 1}개 못 정함`, a.unassigned.length, analogs - 1);
    continue;
  }
  eq(`자유/${k} ${sn.n} 자동 배선 통과`, [c.ok, a.unassigned, c.problems], [true, [], []]);
  const run = F.newRun('s1', sn.n); let lines = 0;
  for (let i = 0; i < 200; i++) if (F.stepRun(run, k, true)) lines++;
  if (!sn.isOut && !sn.evOnly) eq(`자유/${k} ${sn.n} 10초 동안 시리얼 출력`, lines > 0, true);
  const code = F.codeFor(k, sn.n, c.assign.s1);
  eq(`자유/${k} ${sn.n} 코드 핀 채워짐`, /연결 안 함|undefined|NaN/.test(code.split('\n').filter((l) => /const\s|#define/.test(l)).join('\n')), false);
}
// 핀 성질 (Uno 예제 코드에서 읽음)
eq('초음파 Trig = 출력', F.sigNeeds(F.sensorByN(1)).TRIG, 'out');
eq('진동 센서 = 인터럽트', F.sigNeeds(F.sensorByN(5)).S, 'int');
eq('RGB LED = PWM', F.sigNeeds(F.sensorByN(11)), { R: 'pwm', G: 'pwm', B: 'pwm' });
// Uno 인터럽트 핀은 2개뿐 → 인터럽트 센서 3개는 하나가 남음
eq('Uno 인터럽트 3개 → 1개 못 정함', F.autoAssign('uno', [5, 6, 12].map((n, i) => ({ id: `s${i}`, n }))).unassigned.length, 1);
eq('ESP32 인터럽트 3개 → 모두 정함', F.autoAssign('esp32', [5, 6, 12].map((n, i) => ({ id: `s${i}`, n }))).unassigned.length, 0);
// 잘못된 배선
const one = [{ id: 's1', n: 1 }];   // 초음파: VCC Trig Echo GND
const ultra = (to: string[]) => F.checkFree('esp32', one, to.map((b, i) => ({ a: `m:s1.${i}`, b: `b:${b}` })));
eq('ESP32 초음파 정상', ultra(['5V', 'IO21', 'IO22', 'GND']).ok, true);
eq('ESP32 출력(Trig)을 입력 전용 IO34에', ultra(['5V', 'IO34', 'IO22', 'GND']).ok, false);
eq('전원 거꾸로(VCC→GND)', ultra(['GND', 'IO21', 'IO22', 'GND']).problems.some((p) => p.includes('거꾸로')), true);
eq('신호 두 개를 한 핀에', ultra(['5V', 'IO21', 'IO21', 'GND']).problems.some((p) => p.includes('겹쳤')), true);
eq('빠진 핀', ultra(['5V', 'IO21']).rows.filter((r) => r.state === 'missing').length, 2);
eq('Echo 5V 주의', ultra(['5V', 'IO21', 'IO22', 'GND']).cautions.some((c) => c.includes('분배')), true);
const pot = F.SENSORS.find((x) => Object.values(F.sigNeeds(x)).includes('analog'))!;
const potPins = F.sensorPins(pot.n, 'uno');
const potWires = potPins.filter((p) => p.role !== 'nc').map((p) => ({ a: `m:s1.${p.idx}`, b: `b:${p.role === 'gnd' ? 'GND' : p.role === 'power' ? p.supply : 'D7'}` }));
eq(`Uno 아날로그 센서(${pot.n})를 D7에 → 실패`, F.checkFree('uno', [{ id: 's1', n: pot.n }], potWires).ok, false);
const esp3v = F.SENSORS.find((x) => F.sensorPins(x.n, 'esp32').some((p) => p.supply === '3V3'))!;
const e3 = F.sensorPins(esp3v.n, 'esp32').filter((p) => p.role !== 'nc').map((p) => ({ a: `m:s1.${p.idx}`, b: `b:${p.role === 'gnd' ? 'GND' : p.role === 'power' ? '5V' : (F.autoAssign('esp32', [{ id: 's1', n: esp3v.n }]).wires.find((w) => w.a === `m:s1.${p.idx}`)!.b.slice(2))}` }));
eq(`ESP32 3.3V 센서(${esp3v.n})를 5V로 → 실패`, F.checkFree('esp32', [{ id: 's1', n: esp3v.n }], e3).ok, false);

/* 7. NodeMCU */
const nm = BOARDS.nodemcu;
eq('NodeMCU D 줄 순서', nm.headers.find((h) => h.id === 'R')!.pins.map((p) => p.name).join(' '), 'D0 D1 D2 D3 D4 3V3 GND D5 D6 D7 D8 RX TX GND 3V3');
eq('NodeMCU A0 줄 순서', nm.headers.find((h) => h.id === 'L')!.pins.map((p) => p.name).join(' '), 'A0 RSV RSV SD3 SD2 SD1 CMD SD0 CLK GND 3V3 EN RST GND Vin');
eq('NodeMCU 핀 30개', allPins(nm).length, 30);
eq('NodeMCU Vin→D5 과전압', checkWiring('nodemcu', blink, [{ a: 'b:Vin', b: 'b:D5' }]).danger.length, 1);
eq('NodeMCU 전지+→A0 과전압(3.2 V 넘음)', checkWiring('nodemcu', volt, [{ a: 'm:batt.+', b: 'b:A0' }]).danger.length, 1);
eq('NodeMCU 플래시 핀', checkWiring('nodemcu', blink, [{ a: 'm:led.S', b: 'b:SD2' }]).danger.length, 1);
eq('NodeMCU 4.20 V → ADC 269', voltRead('nodemcu', 4.2).raw, 269);
eq('NodeMCU D0은 PWM 안 됨', F.unfit('nodemcu', 'D0', 'pwm') !== null, true);
eq('NodeMCU A0는 디지털 안 됨', F.unfit('nodemcu', 'A0', 'in') !== null, true);
eq('NodeMCU 아날로그는 A0만', F.unfit('nodemcu', 'D5', 'analog') !== null, true);
const vib = F.autoAssign('nodemcu', [{ id: 's1', n: 5 }]);
const vibCode = F.codeFor('nodemcu', 5, F.checkFree('nodemcu', [{ id: 's1', n: 5 }], vib.wires).assign.s1);
eq('NodeMCU 인터럽트 함수는 IRAM_ATTR', /void IRAM_ATTR \w+\(/.test(vibCode), true);
eq('NodeMCU 코드 115200 baud', vibCode.includes('Serial.begin(115200)'), true);
const potCode = F.codeFor('nodemcu', pot.n, F.checkFree('nodemcu', [{ id: 's1', n: pot.n }], F.autoAssign('nodemcu', [{ id: 's1', n: pot.n }]).wires).assign.s1);
eq('NodeMCU 아날로그 코드는 3.2 V 기준', potCode.includes('3200.0') && !potCode.includes('analogReadMilliVolts'), true);
for (const m of MISSIONS) eq(`NodeMCU 미션 ${m.id} 코드 115200`, m.code.nodemcu.includes('Serial.begin(115200)') && !m.code.nodemcu.includes('9600'), true);

/* 8. 핀 색 — 같은 보드에 쓰는 색끼리 색약 시뮬레이션에서도 구분되는지 (Machado 2009, 심도 1.0) */
const M: Record<string, number[]> = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900],
};
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (hex: string) => [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
const lab = ([r, g, b]: number[]) => {
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};
const sim = (c: number[], m: number[]) => [0, 1, 2].map((i) => Math.max(0, Math.min(1, m[i * 3] * c[0] + m[i * 3 + 1] * c[1] + m[i * 3 + 2] * c[2])));
const dE = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let worst = { d: 999, pair: '' };
for (const k of BOARD_KEYS) {
  const kinds = [...new Set(allPins(BOARDS[k]).map((p) => p.pin.kind))] as PinKind[];
  for (let i = 0; i < kinds.length; i++) for (let j = i + 1; j < kinds.length; j++) for (const [cvd, m] of Object.entries({ normal: [1, 0, 0, 0, 1, 0, 0, 0, 1], ...M })) {
    const d = dE(lab(sim(rgb(PIN_KIND_COLOR[kinds[i]]), m)), lab(sim(rgb(PIN_KIND_COLOR[kinds[j]]), m)));
    if (d < worst.d) worst = { d, pair: `${k} ${kinds[i]}/${kinds[j]} (${cvd})` };
  }
}
n++;
if (worst.d < 12) { fail++; console.error(`✗ 핀 색 구분 부족: ΔE ${worst.d.toFixed(1)} — ${worst.pair}`); }


/* 7. 3D 작업대 모듈 — 미션 모듈은 핀 이름이 배선 데이터와 같고, 40종은 모두 제 모양을 가진다 */
const inside = (sp: ModSpec) => sp.elems.every((e) => Math.abs(e.at[0]) <= sp.w / 2 && Math.abs(e.at[1]) <= sp.d / 2)
  && sp.pins.every((p) => !p.at || (Math.abs(p.at[0]) <= sp.w / 2 && Math.abs(p.at[1]) <= sp.d / 2));
const headerFits = (sp: ModSpec) => sp.pins.filter((p) => !p.at).length * 2.54 <= sp.d;
for (const k of Object.keys(MODULES) as (keyof typeof MODULES)[]) {
  const sp = MISSION_SPECS[k];
  eq(`3D 모듈 ${k} 있음`, !!sp, true);
  if (!sp) continue;
  eq(`3D 모듈 ${k} 핀 이름`, sp.pins.map((p) => p.name).sort(), MODULES[k].pins.map((p) => p.name).sort());
  eq(`3D 모듈 ${k} 부품이 기판 안`, inside(sp), true);
  eq(`3D 모듈 ${k} 핀 줄이 기판에 들어감`, headerFits(sp), true);
}
const fallback = JSON.stringify(sensorSpec('__없음__', '', 'black', [{ name: '0', label: 'S' }]).elems);
for (const sn of F.SENSORS) {
  const pins = sn.pins.map((p, i) => ({ name: String(i), label: p.mod }));
  const sp = sensorSpec(sn.key, sn.name, sn.pcb, pins);
  eq(`3D 센서 ${sn.n} ${sn.key} 전용 모양`, JSON.stringify(sp.elems) !== fallback, true);
  eq(`3D 센서 ${sn.n} 핀 수`, sp.pins.length, sn.pins.length);
  eq(`3D 센서 ${sn.n} 부품이 기판 안`, inside(sp), true);
  eq(`3D 센서 ${sn.n} 핀 줄이 기판에 들어감`, headerFits(sp), true);
  eq(`3D 센서 ${sn.n} 부품이 핀 줄과 안 겹침`, sp.elems.every((e) => e.t === 'powerLed' || e.t === 'resistor' || e.at[0] > -sp.w / 2 + 6), true);
}

console.log(fail ? `보드 작업대 시험 ${fail}/${n} 실패` : `보드 작업대 시험 ${n}개 통과 · 핀 색 최소 ΔE ${worst.d.toFixed(1)} (${worst.pair})`);
process.exit(fail ? 1 : 0);
