/*
 * pack.ts — 배터리팩 절단 도해 (직접 그림, 특정 제조사 제품 아님)
 *
 * 전기차 팩에서 흔한 배치를 따랐다:
 *  - 바닥에 4개 구역 × 모듈 2개 = 8개, 맨 뒤 구역 위에 한 층 더(모듈 2개) → 모듈 10개
 *  - 모듈 안에는 파우치 셀이 책꽂이의 책처럼 서 있고, 양 끝을 끝판 · 띠로 조인다
 *  - 모듈 위로 주황 고전압 버스바 · 케이블이 지나 앞쪽 차단 장치(BDU)로 모인다
 *  - 모듈 아래에 냉각판, 그 아래 알루미늄 트레이와 차체 고정 브래킷
 *  - 해부도(/anatomy)에서는 그 위에 반투명 덮개를 씌운다
 *
 * 부위 4곳은 <g class="pk" data-k="cell|module|bms|case"> 로 묶는다(같은 부위가 여러 묶음으로 나뉠 수 있음).
 * 화면에서 앞에 있는 것을 나중에 그린다(화가 알고리즘): x + y 가 클수록, z 가 높을수록 앞.
 */
import { createIso, type Faces } from './iso';

export const PART_KEYS = ['cell', 'module', 'bms', 'case'] as const;
export type PartKey = (typeof PART_KEYS)[number];
export type Box2 = [number, number, number, number];   // 화면 좌표: x, y, 너비, 높이

/* 색: [윗면, 왼쪽 면, 오른쪽 면] — 빛은 왼쪽 위 */
const TRAY: Faces = ['#5d6674', '#3f4652', '#30363f'];
const TRAY_RIM: Faces = ['#7b8491', '#4f5763', '#3b424c'];
const BRACKET: Faces = ['#4a525e', '#323840', '#262b31'];
const COOL: Faces = ['#9fb3c8', '#6f8499', '#5d7085'];
const CELL_A: Faces = ['#e4e8ec', '#b9c1ca', '#c9d0d8'];
const CELL_B: Faces = ['#d6dbe1', '#aab3bd', '#bac2cb'];
const ENDPLATE: Faces = ['#9aa3ae', '#6f7884', '#5f6873'];
const STRAP: Faces = ['#7d8691', '#5a626d', '#4b535d'];
const CASE_BOX: Faces = ['#c9ced6', '#8a939f', '#77808c'];
const DARK: Faces = ['#2b313b', '#1d222a', '#151a20'];
const HV_BOX: Faces = ['#f08a45', '#c55410', '#a8460c'];
const PCB: Faces = ['#3f6b55', '#2c4c3c', '#233d30'];
const HV = '#d9611a';        // 고전압 배선 (실제 관례대로 주황)
const HV_HI = '#ffb98a';
const LV = '#2b313b';        // 저전압 감지선

type P3 = [number, number, number];

export function drawPack(opts: { lid?: boolean; prefix?: string; tags?: boolean } = {}): { svg: string; viewBox: string; zoom: Record<PartKey, Box2> } {
  const P = opts.prefix ?? 'pk';   // id 접두사 — 한 페이지에 팩을 두 번 그릴 때 겹치지 않게
  const iso = createIso();
  const { pr, face, box, line } = iso;

  /* 같은 부위가 이어지면 한 <g> 로 묶어서 내보낸다 */
  const out: string[] = [];
  let openKey: string | null = null;
  const emit = (k: PartKey | 'lid' | 'none', svg: string) => {
    if (k !== openKey) {
      if (openKey) out.push('</g>');
      out.push(k === 'lid' ? '<g class="lid">' : k === 'none' ? '<g>' : `<g class="pk" data-k="${k}">`);
      openKey = k;
    }
    out.push(svg);
  };
  const draw = (k: PartKey | 'lid' | 'none', fn: () => string) => emit(k, fn());
  const cable = (pts: P3[], w = 5) => line(pts, HV, w) + line(pts, HV_HI, w * 0.28, 'opacity=".75"');

  /* ── 바닥 그림자 ── */
  draw('none', () => face([[18, 18, 0], [600, 18, 0], [600, 372, 0], [18, 372, 0]], 'rgba(17,18,20,.16)', `filter="url(#${P}-sh)"`));

  /* ── 04 트레이 · 냉각판 (뒤쪽 벽까지) ── */
  draw('case', () => {
    let o = '';
    for (let i = 0; i < 2; i++) o += box(540, 70 + i * 160, 0, 28, 36, 12, BRACKET);           // 오른쪽 끝 브래킷
    o += box(0, 0, 10, 540, 330, 16, TRAY);                                                        // 바닥판
    o += box(0, 0, 26, 540, 6, 18, TRAY_RIM) + box(0, 6, 26, 6, 324, 18, TRAY_RIM);              // 뒤쪽 · 왼쪽 벽
    o += box(58, 12, 26, 458, 306, 4, COOL);                                                       // 냉각판
    for (let y = 40; y < 310; y += 46) o += line([[60, y, 30.3], [514, y, 30.3]], '#c9d6e3', 1.4, 'opacity=".7"');  // 냉각수 길
    o += line([[6, 110, 33], [-22, 110, 33]], '#6f8499', 6) + line([[6, 140, 33], [-22, 140, 33]], '#6f8499', 6);   // 냉각수 입출구
    return o;
  });

  /* ── 03 차단 장치(BDU): 앞쪽 끝 ── */
  draw('bms', () => {
    let o = box(10, 176, 30, 42, 136, 40, CASE_BOX);
    o += box(16, 196, 70, 30, 22, 12, HV_BOX) + box(16, 228, 70, 30, 22, 12, HV_BOX);   // 주 릴레이(컨택터) 두 개
    o += box(18, 262, 70, 26, 30, 7, DARK);                                                // 전류 센서 · 퓨즈 덮개
    return o;
  });

  /* ── 모듈 하나: 끝판 → 셀(뒤에서 앞으로) → 끝판 → 조임 띠 ── */
  const drawModule = (x: number, y: number, z: number, w: number, d: number, h: number, n: number) => {
    const t = (d - 10) / n;
    draw('module', () => box(x, y, z, w, 5, h, ENDPLATE));
    draw('cell', () => {
      let o = '';
      for (let i = 0; i < n; i++) o += box(x + 3, y + 5 + i * t, z + 1, w - 6, t - 0.7, h - 3, i % 2 ? CELL_B : CELL_A);
      return o;
    });
    draw('module', () => {
      let o = box(x, y + d - 5, z, w, 5, h, ENDPLATE);
      for (const sx of [x + 14, x + w - 18]) o += box(sx, y, z + h, 4, d, 1.4, STRAP);    // 조임 띠
      o += line([[x + w / 2, y + 8, z + h + 0.4], [x + w / 2, y + d - 8, z + h + 0.4]], LV, 1.1, 'opacity=".8"');   // 전압 감지선
      return o;
    });
  };

  /* 바닥 4개 구역 × 2 (뒤 → 앞 순서) */
  const SX = [64, 176, 288, 400], SW = 104, ROWS: [number, number][] = [[18, 142], [170, 142]];
  const floor: [number, number][] = [];
  for (const [ry] of ROWS) for (const sx of SX) floor.push([sx, ry]);
  floor.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  for (const [sx, ry] of floor) drawModule(sx, ry, 30, SW, 142, 36, 20);

  /* 앞쪽 · 오른쪽 벽 (낮게 — 모듈 아래쪽만 가린다) + 앞쪽 브래킷 */
  draw('case', () => {
    let o = box(0, 324, 26, 540, 6, 10, TRAY_RIM) + box(534, 6, 26, 6, 318, 10, TRAY_RIM);
    for (let i = 0; i < 5; i++) o += box(40 + i * 108, 330, 0, 36, 26, 12, BRACKET);
    return o;
  });

  /* 바닥 모듈 위 고전압 배선: 구역마다 양 끝 버스바 + 가운데 간선 → BDU */
  draw('bms', () => {
    let o = '';
    for (const sx of SX) for (const yy of [24, 306]) o += box(sx + 6, yy - 3, 66, SW - 12, 6, 1.6, HV_BOX);
    o += cable([[400 + 52, 165, 67], [64 + 52, 165, 67]], 6);
    o += cable([[64 + 52, 165, 67], [40, 165, 67], [31, 200, 82]], 6);
    o += cable([[64 + 52, 175, 67], [48, 250, 70], [31, 240, 82]], 5);
    o += box(22, 330, 30, 20, 16, 22, HV_BOX);                                             // 차량으로 나가는 고전압 커넥터
    o += cable([[31, 300, 70], [31, 336, 52]], 5);
    return o;
  });

  /* 위층: 맨 뒤 구역 위 모듈 2개(조금 좁게) */
  const up: [number, number][] = [[404, 30], [404, 170]];
  for (const [ux, uy] of up) drawModule(ux, uy, 68, 96, 130, 34, 18);

  /* BMS 기판(위층 위) + 위층 버스바 · 아래층과 잇는 케이블 */
  draw('bms', () => {
    let o = box(416, 120, 102, 72, 90, 9, CASE_BOX);
    o += box(424, 132, 111, 40, 30, 3, PCB) + box(470, 140, 111, 12, 50, 6, DARK);
    for (const yy of [36, 294]) o += box(410, yy - 3, 102, 84, 6, 1.6, HV_BOX);
    o += cable([[452, 165, 112], [452, 300, 104], [452, 312, 80], [452, 306, 67]], 5);
    o += line([[440, 210, 112], [440, 230, 102], [300, 230, 67]], LV, 1.6, 'opacity=".9"');   // 셀 감지선 → BMS
    return o;
  });

  /* ── 덮개 (해부도에서만): 반투명, 위층 부분은 높게 ── */
  if (opts.lid) {
    draw('lid', () => {
      const F = `url(#${P}-lid)`, E = 'stroke="#ffffff" stroke-opacity=".9" stroke-width="1.2" stroke-linejoin="round"';
      const E2 = 'stroke="#111214" stroke-opacity=".35" stroke-width="1"';
      let o = '';
      // 보이지 않는 뒤쪽 모서리를 가는 선으로 (유리 상자처럼)
      o += line([[-2, -2, 26], [-2, -2, 82]], '#111214', 0.8, 'opacity=".25"') + line([[-2, -2, 82], [-2, 332, 82]], '#ffffff', 1, 'opacity=".8"') + line([[-2, -2, 82], [396, -2, 82]], '#ffffff', 1, 'opacity=".8"');
      o += face([[-2, -2, 82], [542, -2, 82], [542, 332, 82], [-2, 332, 82]], F, `${E} fill-opacity=".55"`);
      o += face([[-2, 332, 26], [542, 332, 26], [542, 332, 82], [-2, 332, 82]], F, `${E2} fill-opacity=".38"`);
      o += face([[542, -2, 26], [542, 332, 26], [542, 332, 82], [542, -2, 82]], F, `${E2} fill-opacity=".3"`);
      // 위층 덮개
      o += face([[396, 20, 82], [512, 20, 82], [512, 314, 82], [396, 314, 82]], 'none', 'stroke="#ffffff" stroke-width="1" stroke-opacity=".8"');
      o += face([[396, 20, 126], [512, 20, 126], [512, 314, 126], [396, 314, 126]], F, `${E} fill-opacity=".55"`);
      o += face([[396, 314, 82], [512, 314, 82], [512, 314, 126], [396, 314, 126]], F, `${E2} fill-opacity=".38"`);
      o += face([[512, 20, 82], [512, 314, 82], [512, 314, 126], [512, 20, 126]], F, `${E2} fill-opacity=".3"`);
      // 빛 반사 띠
      o += face([[60, -2, 82.2], [140, -2, 82.2], [40, 332, 82.2], [-2, 332, 82.2]], '#ffffff', 'opacity=".22"');
      o += face([[430, 20, 126.2], [470, 20, 126.2], [420, 314, 126.2], [396, 314, 126.2]], '#ffffff', 'opacity=".2"');
      return o;
    });
  }
  if (openKey) out.push('</g>');

  /* 번호 표지 (맨 위) */
  const tags: [PartKey, number, P3][] = [['cell', 1, [232, 90, 66]], ['module', 2, [344, 250, 67]], ['bms', 3, [31, 210, 82]], ['case', 4, [540, 258, 12]]];
  let tagSvg = '', tagTop = Infinity;
  for (const [k, n, at] of opts.tags === false ? [] : tags) {
    const [x, y] = pr(...at);
    const x2 = x + (n === 4 ? 26 : n === 3 ? -20 : 0), y2 = y - (opts.lid && n !== 4 ? 70 : 36);
    tagSvg += `<g class="pktag" data-k="${k}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 + 12).toFixed(1)}" stroke="#111214" stroke-width="1.2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#111214"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="13" fill="#111214"/><text x="${x2.toFixed(1)}" y="${(y2 + 4.6).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#fff">0${n}</text></g>`;
    tagTop = Math.min(tagTop, y2 - 14);
  }

  /* 확대할 범위: 셀 = 앞줄 모듈 두 개, 모듈 = 한 구역(모듈 2개), BMS = 차단 장치 둘레, 케이스 = 전체 */
  const focus = (x: number, y: number, z: number, w: number, d: number, h: number): Box2 => {
    const t = createIso(); t.box(x, y, z, w, d, h, TRAY); const [a, b, c, e] = t.bounds(); return [a, b, c - a, e - b];
  };
  const [x0, y0, x1, y1] = iso.bounds();
  const pad = 20;
  const top = Math.min(y0, tagTop);
  const defs = `<defs><filter id="${P}-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>`
    + `<linearGradient id="${P}-lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset=".55" stop-color="#c9d4df"/><stop offset="1" stop-color="#aebccb"/></linearGradient></defs>`;
  return {
    svg: defs + out.join('') + tagSvg,
    viewBox: `${(x0 - pad).toFixed(0)} ${(top - pad).toFixed(0)} ${(x1 - x0 + pad * 2).toFixed(0)} ${(y1 - top + pad * 2).toFixed(0)}`,
    zoom: {
      cell: focus(64, 170, 30, 216, 142, 36),
      module: focus(176, 18, 30, 104, 294, 36),
      bms: focus(0, 150, 26, 100, 200, 60),
      case: [x0 - pad, top - pad, x1 - x0 + pad * 2, y1 - top + pad * 2],
    },
  };
}
