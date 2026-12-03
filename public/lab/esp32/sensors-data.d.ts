/* sensors-data.js 의 타입 — LAB 03 보드 작업대(자유 배선)가 같은 센서 40종 정의를 다시 쓴다 */
export interface SensorPin { mod: string; uno: string; esp: string; sig?: string; note?: string }
export interface SensorCtrl { k: string; t: string; label: string; min?: number; max?: number; step?: number; unit?: string; def?: number | string | boolean; opts?: [string | number, string][] }
export interface SensorShow { k: string; label: string; unit?: string; dp?: number; bool?: [string, string] }
export interface SensorRule { k: string; dir: 'hi' | 'lo' | 'abs' | 'flag'; th?: number[]; eq?: number; lv?: number; name: string; unit?: string; skip?: (v: number) => boolean; when?: (e: Record<string, unknown>) => boolean }
export interface DataBoard { id: string; name: string; vcc: number; vccMv: number; adcMax: number; baud: number; esp: boolean }
export interface Sensor {
  n: number; key: string; name: string; model: string; cat: string; pcb: string; desc: string; use?: string;
  pins: SensorPin[]; notes?: string[]; ctrls?: SensorCtrl[]; period: number; nz?: number; isOut?: boolean; evOnly?: boolean; prints?: string[];
  show?: SensorShow[]; rules?: SensorRule[];
  auto?: (t: number, e: Record<string, unknown>, s?: Record<string, unknown>) => void;
  sim: (e: Record<string, unknown>, s: Record<string, unknown>, x: { B: DataBoard; t: number; dt: number; noise: number }) => { ch?: Record<string, { k: string; v: number; pu?: boolean }>; ev?: unknown; fx?: { open: number; short: number } } | undefined;
  read: (r: Record<string, unknown>, s: Record<string, unknown>, x: { B: DataBoard; t: number; dt: number; period: number; noise: number }, ev?: unknown, o?: unknown) => Record<string, unknown> | undefined;
  code: (s: Sensor, B: DataBoard) => string;
}
export const SENSORS: Sensor[];
export const BOARDS: Record<'uno' | 'esp32', DataBoard>;
export const CATS: Record<string, { name: string; tag: string }>;
