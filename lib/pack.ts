/*
 * pack.ts — 홈 ANATOMY 의 배터리팩 절단 도해 (직접 그림, 특정 제조사 제품 아님)
 * 부위 4곳을 <g data-k="cell|module|bms|case"> 로 묶어, 고른 부위만 진하게 보이게 한다.
 */
import { createIso, type Faces } from './iso';

const TRAY: Faces = ['#5b6472', '#3d4451', '#2d333d'];
const MOD: Faces = ['#e7eaee', '#b9c0c9', '#9aa3ae'];
const LID: Faces = ['#d5dae1', '#a9b1bc', '#8d96a2'];
const BMS: Faces = ['#c9ced6', '#7d8794', '#69737f'];
const HV = '#d9611a';   // 고전압 배선 (실제 관례대로 주황)

export const PART_KEYS = ['cell', 'module', 'bms', 'case'] as const;
export type PartKey = (typeof PART_KEYS)[number];

export function drawPack(): { svg: string; viewBox: string } {
  const { pr, face, box, line, bounds } = createIso();

  // 바닥 그림자
  let s = face([[16, 16, 0], [556, 16, 0], [556, 326, 0], [16, 326, 0]], 'rgba(17,18,20,.14)', 'filter="url(#pk-sh)"');

  // 04 트레이 · 냉각판 (+ 고정 브래킷)
  let tray = '';
  for (let i = 0; i < 5; i++) tray += box(40 + i * 104, 300, 0, 34, 26, 14, TRAY);
  for (let i = 0; i < 2; i++) tray += box(540, 60 + i * 150, 0, 26, 34, 14, TRAY);
  tray += box(0, 0, 14, 540, 300, 16, TRAY);
  tray += face([[10, 10, 30], [530, 10, 30], [530, 290, 30], [10, 290, 30]], '#4b5361');
  for (let y = 40; y < 290; y += 50) tray += line([[14, y, 30.5], [400, y, 30.5]], '#6f8fb8', 2.2, 'opacity=".55"');

  // 02 모듈 (앞 4열 × 2줄 + 뒤쪽 2단), 01 셀 (모듈 윗면의 셀 줄무늬)
  let mods = '', cells = '';
  const list: [number, number, number, number, number, number][] = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) list.push([22 + c * 96, 24 + r * 132, 30, 88, 118, 26]);
  list.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));   // 뒤 → 앞
  for (const [x, y, z, w, d, h] of list) {
    mods += box(x, y, z, w, d, h, MOD) + box(x - 2, y + d - 6, z, w + 4, 6, h + 4, ['#cbd1d8', '#8f99a5', '#7b8590']);
    for (let k = 1; k < 12; k++) cells += line([[x + 4, y + k * (d / 12), z + h + 0.3], [x + w - 4, y + k * (d / 12), z + h + 0.3]], '#8e98a4', 0.8, 'opacity=".75"');
  }
  mods += box(412, 24, 30, 112, 250, 30, MOD) + box(412, 24, 60, 112, 250, 30, LID);
  for (let k = 1; k < 18; k++) cells += line([[416, 24 + k * 13.6, 90.3], [520, 24 + k * 13.6, 90.3]], '#8e98a4', 0.8, 'opacity=".7"');

  // 03 BMS · 차단 장치 + 고전압 배선
  let bms = box(420, 60, 90, 96, 96, 34, BMS) + box(436, 76, 124, 30, 24, 8, ['#2b313b', '#1d222a', '#151a20']) + box(476, 80, 124, 26, 50, 6, ['#e9edf1', '#b3bbc5', '#99a2ad']);
  const hv: [number, number, number][] = [[30, 150, 57], [400, 150, 57], [430, 150, 92], [440, 110, 125]];
  bms += line(hv, HV, 6) + line(hv, '#ffb98a', 1.6, 'opacity=".7"');
  bms += line([[118, 40, 57], [118, 260, 57]], HV, 4) + line([[310, 40, 57], [310, 260, 57]], HV, 4);
  bms += line([[400, 150, 57], [400, 280, 57], [420, 290, 92]], HV, 4);
  bms += box(392, 140, 56, 20, 20, 10, ['#f08a45', '#c55410', '#a8460c']);

  s += `<g class="pk" data-k="case">${tray}</g><g class="pk" data-k="module">${mods}</g><g class="pk" data-k="cell">${cells}</g><g class="pk" data-k="bms">${bms}</g>`;

  // 번호 표지
  const tags: [PartKey, number, [number, number, number]][] = [['cell', 1, [150, 70, 58]], ['module', 2, [250, 230, 58]], ['bms', 3, [470, 100, 132]], ['case', 4, [540, 240, 22]]];
  for (const [k, n, at] of tags) {
    const [x, y] = pr(...at);
    const x2 = x + (n === 4 ? 26 : 0), y2 = y - 34;
    s += `<g class="pktag" data-k="${k}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 + 12).toFixed(1)}" stroke="#111214" stroke-width="1.2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#111214"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="13" fill="#111214"/><text x="${x2.toFixed(1)}" y="${(y2 + 4.6).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#fff">0${n}</text></g>`;
  }
  const [x0, y0, x1, y1] = bounds(); const pad = 20;
  return {
    svg: `<defs><filter id="pk-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>${s}`,
    viewBox: `${(x0 - pad).toFixed(0)} ${(y0 - pad - 40).toFixed(0)} ${(x1 - x0 + pad * 2).toFixed(0)} ${(y1 - y0 + pad * 2 + 40).toFixed(0)}`,
  };
}
