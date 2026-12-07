/*
 * 작업대 3D 모듈의 설계 데이터 — 기판 크기 · 색 · 핀 줄 · 대표 부품 자리 (단위 mm).
 * three.js 없이 쓰는 순수 데이터라 시험(scripts/test-boardlab.mts)에서 바로 확인한다.
 * 실제 모양은 modModels.ts가 이 데이터로 그린다.
 */
export type ElemType =
  | 'led' | 'smdLed' | 'buzzer' | 'dht' | 'relay' | 'term' | 'tact12' | 'tact6' | 'to92' | 'bead' | 'tube' | 'ldr'
  | 'twinEyes' | 'dome' | 'joystick' | 'encoder' | 'irrx' | 'laser' | 'ushape' | 'spring' | 'mic' | 'touchPad'
  | 'tcrt' | 'chip' | 'trimpot' | 'canTube' | 'resistor' | 'powerLed';
export interface Elem { t: ElemType; at: [number, number]; color?: string; s?: number; rot?: number; n?: number }
export interface MPin { name: string; label: string; at?: [number, number]; screw?: boolean }
export interface ModSpec { title: string; pcb: string; w: number; d: number; pins: MPin[]; elems: Elem[]; extra?: 'battery' | 'lamp' }

/* ───── 미션 모듈 7개 (부품 하나씩) ───── */
export const MISSION_SPECS: Record<string, ModSpec> = {
  led: { title: 'LED 모듈', pcb: '#17181b', w: 20, d: 15, pins: [{ name: 'S', label: 'S' }, { name: 'GND', label: '−' }],
    elems: [{ t: 'led', at: [4, 0], color: '#ff3b2f' }, { t: 'resistor', at: [-3, 4.5] }] },
  batt: { title: '18650 전지 홀더', pcb: '#1a1b1e', w: 78, d: 22, pins: [{ name: '+', label: '+' }, { name: '−', label: '−' }], elems: [], extra: 'battery' },
  vsens: { title: '전압 센서 모듈', pcb: '#b8262a', w: 30, d: 14,
    pins: [{ name: 'S', label: 'S' }, { name: '+', label: '+' }, { name: '−', label: '−' },
      { name: 'VCC', label: 'VCC', at: [10.5, -2.54], screw: true }, { name: 'GND', label: 'GND', at: [10.5, 2.54], screw: true }],
    elems: [{ t: 'resistor', at: [0, -3] }, { t: 'resistor', at: [0, 3] }] },
  dht: { title: 'DHT11 온습도 센서', pcb: '#17181b', w: 26, d: 16, pins: [{ name: 'VCC', label: '+' }, { name: 'DATA', label: 'S' }, { name: 'GND', label: '−' }],
    elems: [{ t: 'dht', at: [4.5, 0] }, { t: 'resistor', at: [-4.5, 5.5] }] },
  buzzer: { title: '능동 부저 모듈', pcb: '#17181b', w: 22, d: 16, pins: [{ name: 'S', label: 'S' }, { name: 'GND', label: '−' }],
    elems: [{ t: 'buzzer', at: [4, 0] }] },
  relay: { title: '릴레이 모듈', pcb: '#1d4ea3', w: 44, d: 26, pins: [{ name: 'IN', label: 'IN' }, { name: 'VCC', label: '+' }, { name: 'GND', label: '−' }],
    elems: [{ t: 'relay', at: [3, 0] }, { t: 'term', at: [18, 0], n: 3, color: '#2b7de0' }, { t: 'powerLed', at: [-12, 9], color: '#ff3b2f' }, { t: 'to92', at: [-11, -6] }, { t: 'resistor', at: [-12, 3] }],
    extra: 'lamp' },
  button: { title: '리셋 버튼', pcb: '#17181b', w: 22, d: 18, pins: [{ name: '1', label: '1' }, { name: '2', label: '2' }],
    elems: [{ t: 'tact12', at: [4, 0], color: '#d2352b' }] },
};

/* ───── 센서 키트 40종 (공통 틀: 기판 색 · 핀 줄 · 대표 부품) ───── */
const PCB_COL: Record<string, string> = { blue: '#1d4ea3', green: '#1f7a4d', black: '#17181b', red: '#b8262a' };
const CMP_BASE: Elem[] = [{ t: 'chip', at: [-1, -3.5] }, { t: 'trimpot', at: [6, 3.2] }, { t: 'powerLed', at: [-3, 4.5], color: '#ff3b2f' }];

export function sensorSpec(key: string, name: string, pcb: string, pins: { name: string; label: string }[]): ModSpec {
  const n = pins.length;
  let w = 24, d = Math.max(14, n * 2.54 + 6);
  let elems: Elem[] = [];
  const cmp = (el: Elem): Elem[] => { w = 36; return [...CMP_BASE, { ...el, at: [13, 0] }]; };
  switch (key) {
    case 'ultrasonic': w = 46; d = 21; elems = [{ t: 'twinEyes', at: [6, -1] }]; break;
    case 'pir': w = 34; d = 26; elems = [{ t: 'dome', at: [4, 0] }]; break;
    case 'accel': w = 22; d = 20; elems = [{ t: 'chip', at: [5, 0] }, { t: 'powerLed', at: [5, 6] }]; break;
    case 'ds18b20': case 'hall3144': case 'anahall': elems = [{ t: 'to92', at: [6, 0] }]; break;
    case 'vibration': case 'balltilt': elems = [{ t: 'canTube', at: [6, 0] }]; break;
    case 'button': elems = [{ t: 'tact6', at: [6, 0] }]; break;
    case 'irtx': elems = [{ t: 'led', at: [6, 0], color: '#cfd9ff' }]; break;
    case 'passivebuzzer': case 'activebuzzer': w = 26; elems = [{ t: 'buzzer', at: [6, 0] }]; break;
    case 'laser': w = 28; elems = [{ t: 'laser', at: [5, 0] }]; break;
    case 'rgbsmd': elems = [{ t: 'smdLed', at: [6, 0] }]; break;
    case 'photointerrupter': elems = [{ t: 'ushape', at: [6, 0] }]; break;
    case 'dual3': elems = [{ t: 'led', at: [6, 0], color: '#ff6a3d', s: 0.65 }]; break;
    case 'dual5': elems = [{ t: 'led', at: [6, 0], color: '#ffb02e' }]; break;
    case 'rgb5': elems = [{ t: 'led', at: [6, 0], color: '#e8f1ff' }]; break;
    case 'flash7': elems = [{ t: 'led', at: [6, 0], color: '#c9d6ff' }]; break;
    case 'heartbeat': elems = [{ t: 'led', at: [3, -3], color: '#d6e2ff', s: 0.8 }, { t: 'ldr', at: [8, 3] }]; break;
    case 'thermistor': elems = [{ t: 'bead', at: [6, 0] }]; break;
    case 'dht11': elems = [{ t: 'dht', at: [6, 0] }]; w = 28; d = 18; break;
    case 'mercury': case 'minireed': elems = [{ t: 'tube', at: [6, 0] }]; break;
    case 'ldr': elems = [{ t: 'ldr', at: [6, 0] }]; break;
    case 'relay': w = 44; d = 26; elems = [{ t: 'relay', at: [3, 0] }, { t: 'term', at: [18, 0], n: 3, color: '#2b7de0' }, { t: 'powerLed', at: [-12, 9] }]; break;
    case 'irrx': elems = [{ t: 'irrx', at: [6, 0] }]; break;
    case 'joystick': w = 34; d = 26; elems = [{ t: 'joystick', at: [5, 0] }]; break;
    case 'linhall': elems = cmp({ t: 'to92', at: [0, 0] }); break;
    case 'reedcmp': elems = cmp({ t: 'tube', at: [0, 0], s: 0.8 }); break;
    case 'flame': elems = cmp({ t: 'led', at: [0, 0], color: '#2a2a33' }); break;
    case 'ntccmp': elems = cmp({ t: 'bead', at: [0, 0] }); break;
    case 'touch': elems = cmp({ t: 'touchPad', at: [0, 0] }); break;
    case 'soundbig': elems = cmp({ t: 'mic', at: [0, 0], s: 1.6 }); break;
    case 'soundmic': elems = cmp({ t: 'mic', at: [0, 0] }); break;
    case 'magiccup': w = 30; d = 20; elems = [{ t: 'tube', at: [8, -4], s: 0.8 }, { t: 'tube', at: [8, 4], s: 0.8 }, { t: 'led', at: [0, -5], s: 0.6 }, { t: 'led', at: [0, 5], s: 0.6 }]; break;
    case 'knock': elems = [{ t: 'spring', at: [6, 0] }]; break;
    case 'obstacle': w = 34; d = 16; elems = [{ t: 'led', at: [13, -3], color: '#e8eef8', s: 0.9 }, { t: 'led', at: [13, 3], color: '#2a2a33', s: 0.9 }, { t: 'trimpot', at: [2, -3.5] }, { t: 'trimpot', at: [2, 3.5] }]; break;
    case 'tracking': elems = [{ t: 'tcrt', at: [6, 0] }]; break;
    case 'encoder': w = 28; d = 20; elems = [{ t: 'encoder', at: [6, 0] }]; break;
    default: elems = [{ t: 'chip', at: [6, 0] }];
  }
  if (!elems.some((e) => e.t === 'powerLed')) elems.push({ t: 'powerLed', at: [w / 2 - 3, d / 2 - 2.2], color: '#ff3b2f' });
  return { title: name, pcb: PCB_COL[pcb] ?? '#17181b', w, d, pins: pins.map((p) => ({ name: p.name, label: p.label })), elems };
}
