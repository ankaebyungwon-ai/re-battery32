/*
 * pack.ts — 배터리팩 절단 도해 (직접 그림, 특정 제조사 제품 아님)
 * 부위 4곳을 <g data-k="cell|module|bms|case"> 로 묶어, 고른 부위만 진하게 보이게 한다.
 * 해부도(/anatomy)는 덮개(lid)를 함께 그리고, 부위마다 화면 범위(zoom)를 받아 그 부위로 확대한다.
 */
import { createIso, type Faces } from './iso';

const TRAY: Faces = ['#5b6472', '#3d4451', '#2d333d'];
const MOD: Faces = ['#e7eaee', '#b9c0c9', '#9aa3ae'];
const LID: Faces = ['#d5dae1', '#a9b1bc', '#8d96a2'];
const BMS: Faces = ['#c9ced6', '#7d8794', '#69737f'];
const COVER: Faces = ['#9aa3ae', '#6b7480', '#555d68'];
const HV = '#d9611a';   // 고전압 배선 (실제 관례대로 주황)

export const PART_KEYS = ['cell', 'module', 'bms', 'case'] as const;
export type PartKey = (typeof PART_KEYS)[number];
export type Box2 = [number, number, number, number];   // 화면 좌표: x, y, 너비, 높이

type Iso = ReturnType<typeof createIso>;

export function drawPack(opts: { lid?: boolean } = {}): { svg: string; viewBox: string; zoom: Record<PartKey, Box2> } {
  const all = createIso();
  /* 부위마다 따로 그려서 그 부위의 화면 범위를 잰다. 전체 범위(all)에도 같은 점을 넣는다. */
  const part = (draw: (t: Iso) => string) => {
    const t = createIso();
    const out = draw(t);
    draw(all);
    const [x0, y0, x1, y1] = t.bounds();
    return { out, b: [x0, y0, x1 - x0, y1 - y0] as Box2 };
  };

  // 바닥 그림자
  let s = all.face([[16, 16, 0], [556, 16, 0], [556, 326, 0], [16, 326, 0]], 'rgba(17,18,20,.14)', 'filter="url(#pk-sh)"');

  // 04 트레이 · 냉각판 (+ 고정 브래킷)
  const tray = part(({ box, face, line }) => {
    let o = '';
    for (let i = 0; i < 5; i++) o += box(40 + i * 104, 300, 0, 34, 26, 14, TRAY);
    for (let i = 0; i < 2; i++) o += box(540, 60 + i * 150, 0, 26, 34, 14, TRAY);
    o += box(0, 0, 14, 540, 300, 16, TRAY);
    o += face([[10, 10, 30], [530, 10, 30], [530, 290, 30], [10, 290, 30]], '#4b5361');
    for (let y = 40; y < 290; y += 50) o += line([[14, y, 30.5], [400, y, 30.5]], '#6f8fb8', 2.2, 'opacity=".55"');
    return o;
  });

  // 02 모듈 (앞 4열 × 2줄 + 뒤쪽 2단)
  const list: [number, number, number, number, number, number][] = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) list.push([22 + c * 96, 24 + r * 132, 30, 88, 118, 26]);
  list.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));   // 뒤 → 앞
  const mods = part(({ box }) => {
    let o = '';
    for (const [x, y, z, w, d, h] of list) o += box(x, y, z, w, d, h, MOD) + box(x - 2, y + d - 6, z, w + 4, 6, h + 4, ['#cbd1d8', '#8f99a5', '#7b8590']);
    o += box(412, 24, 30, 112, 250, 30, MOD) + box(412, 24, 60, 112, 250, 30, LID);
    return o;
  });

  // 01 셀 (모듈 윗면의 셀 줄무늬). 확대할 때는 앞줄 모듈 두 개만 본다.
  const cells = part(({ line }) => {
    let o = '';
    for (const [x, y, z, w, d, h] of list) for (let k = 1; k < 12; k++) o += line([[x + 4, y + k * (d / 12), z + h + 0.3], [x + w - 4, y + k * (d / 12), z + h + 0.3]], '#8e98a4', 0.8, 'opacity=".75"');
    for (let k = 1; k < 18; k++) o += line([[416, 24 + k * 13.6, 90.3], [520, 24 + k * 13.6, 90.3]], '#8e98a4', 0.8, 'opacity=".7"');
    return o;
  });
  const cellFocus = createIso(); cellFocus.box(22, 150, 30, 184, 124, 26, MOD);
  const [c0, c1, c2, c3] = cellFocus.bounds();

  // 03 BMS · 차단 장치 + 고전압 배선
  const bms = part(({ box, line }) => {
    let o = box(420, 60, 90, 96, 96, 34, BMS) + box(436, 76, 124, 30, 24, 8, ['#2b313b', '#1d222a', '#151a20']) + box(476, 80, 124, 26, 50, 6, ['#e9edf1', '#b3bbc5', '#99a2ad']);
    const hv: [number, number, number][] = [[30, 150, 57], [400, 150, 57], [430, 150, 92], [440, 110, 125]];
    o += line(hv, HV, 6) + line(hv, '#ffb98a', 1.6, 'opacity=".7"');
    o += line([[118, 40, 57], [118, 260, 57]], HV, 4) + line([[310, 40, 57], [310, 260, 57]], HV, 4);
    o += line([[400, 150, 57], [400, 280, 57], [420, 290, 92]], HV, 4);
    o += box(392, 140, 56, 20, 20, 10, ['#f08a45', '#c55410', '#a8460c']);
    return o;
  });
  const bmsFocus = createIso(); bmsFocus.box(380, 50, 50, 150, 120, 85, BMS);
  const [b0, b1, b2, b3] = bmsFocus.bounds();

  s += `<g class="pk" data-k="case">${tray.out}</g><g class="pk" data-k="module">${mods.out}</g><g class="pk" data-k="cell">${cells.out}</g><g class="pk" data-k="bms">${bms.out}</g>`;

  // 덮개 (해부도에서만). 한 장의 상자로 팩 위를 덮는다.
  if (opts.lid) {
    const lid = part(({ box, line }) => box(-4, -4, 30, 548, 308, 106, COVER) + line([[30, 40, 136.3], [500, 40, 136.3]], '#c3c9d1', 1.2) + line([[30, 260, 136.3], [500, 260, 136.3]], '#c3c9d1', 1.2));
    s += `<g class="lid">${lid.out}</g>`;
  }

  // 번호 표지
  const tags: [PartKey, number, [number, number, number]][] = [['cell', 1, [150, 70, 58]], ['module', 2, [250, 230, 58]], ['bms', 3, [470, 100, 132]], ['case', 4, [540, 240, 22]]];
  for (const [k, n, at] of tags) {
    const [x, y] = all.pr(...at);
    const x2 = x + (n === 4 ? 26 : 0), y2 = y - 34;
    all.pr(...at); // 범위
    s += `<g class="pktag" data-k="${k}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 + 12).toFixed(1)}" stroke="#111214" stroke-width="1.2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#111214"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="13" fill="#111214"/><text x="${x2.toFixed(1)}" y="${(y2 + 4.6).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#fff">0${n}</text></g>`;
  }
  const [x0, y0, x1, y1] = all.bounds(); const pad = 20;
  return {
    svg: `<defs><filter id="pk-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>${s}`,
    viewBox: `${(x0 - pad).toFixed(0)} ${(y0 - pad - 40).toFixed(0)} ${(x1 - x0 + pad * 2).toFixed(0)} ${(y1 - y0 + pad * 2 + 40).toFixed(0)}`,
    zoom: { case: tray.b, module: mods.b, cell: [c0, c1, c2 - c0, c3 - c1], bms: [b0, b1, b2 - b0, b3 - b1] },
  };
}
