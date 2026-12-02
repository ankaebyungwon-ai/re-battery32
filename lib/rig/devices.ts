/*
 * rig/devices.ts — 3층: 전체 장치
 * 묶음(rig/assemblies.ts)을 실제 라인처럼 배치하고, 앞뒤가 맞게 층을 쌓는다.
 *
 * 파쇄 · 분리 라인 (위에서 본 배치, 단위는 그림 좌표)
 *   투입 컨베이어(왼쪽 아래 → 호퍼 위) → 호퍼 → 2축 파쇄기(발판 위) → 낙하 슈트 → 진동 선별기(발판 아래)
 *   → 앞쪽 세 갈래 슈트 → 알루미늄 통 · 구리 통 · 블랙매스 톤백
 *   파쇄기 → 덕트 → 사이클론 집진기 → 송풍기 → 굴뚝 (뒤쪽 오른쪽),  제어반(앞 왼쪽)
 */
import { type Kit, type P3, type Label, M, C, CRYSTAL, f, T, EDGE } from './kit';
import { pipe, stairs, boltRow, bolt } from './parts';
import { platform, shredder, rotors, hopper, conveyor, vibScreen, cyclone, cabinet, skip, tonBag, ev, xrayPack, dcCharger, pallet, cyclerRack, essContainer, pcs, solarPanel, house, workbench, gantry, discharger, crate, reactor, filterPress, mixerSettler, crystallizer, crystalTray, kiln, rollerLine } from './assemblies';

export type DeviceLabel = Label;
export interface Device { body: string; labels: Label[]; under?: string }

export function shreddingLine(k: Kit, opts: { animate?: boolean } = {}): { body: string; labels: DeviceLabel[] } {
  const anim = opts.animate !== false;
  const TOP = 100;                                    // 발판 높이
  let o = k.ground(-260, -50, 350, 230);

  /* 뒤쪽: 집진기 · 송풍기 · 굴뚝 */
  o += cyclone(k, 262, 26, 44, 24);
  o += k.box(298, 8, 0, 26, 30, 26, M.blue) + k.cylH('x', [324, 23, 13], 6, 8, 'url(#ls-cyl-b)', '#4f75b3');
  o += k.cyl(311, 23, 26, 190, 6, 'url(#ls-cyl)', '#d2d8df');
  o += pipe(k, [[262, 26, 164], [262, 26, 186], [311, 23, 186]], 6);

  /* 투입 컨베이어 (다리 · 뒤 측판) */
  const cv = conveyor(k, [-236, 64, 14], [44, 64, 196], 22);
  o += cv.back;

  /* 받침대 뒤쪽 기둥 · 가새, 계단 */
  const pf = platform(k, 0, 0, 180, 140, TOP, [100, 130]);
  o += pf.back;
  o += stairs(k, -100, -4, 102, 128, TOP);

  /* 발판 아래: 낙하 슈트 · 진동 선별기 · 앞쪽 세 갈래 슈트 */
  o += k.box(80, 48, 66, 26, 26, 28, M.steelD) + boltRow(k, [82, 74.2, 90], [104, 74.2, 90], 4, 0.9);
  o += vibScreen(k, 26, 30, 50, 130, 74);
  const chutes: [number, number, string][] = [[34, 56, '#c9ced6'], [100, 122, '#c8794a'], [138, 160, C.bm]];
  for (const [x0, x1] of chutes) {
    o += k.poly([[x0, 104, 56], [x1, 104, 56], [x1, 150, 40], [x0, 150, 40]], '#aab2bc', EDGE);
    o += k.poly([[x1, 104, 56], [x1, 150, 40], [x1, 150, 46], [x1, 104, 62]], '#8a939f', EDGE);
  }

  /* 발판 바닥 · 뒤 난간 */
  o += pf.deck + pf.railBack;

  /* 파쇄기 몸체 · 구동부, 파쇄실(회전 칼날), 호퍼 안쪽 → 컨베이어 벨트 → 호퍼 바깥 */
  const sh = shredder(k, 40, 30, TOP, 80, 70, 46);
  o += sh.body;
  const hp = hopper(k, 44, 36, 116, 94, 149, 188, 14);
  o += hp.inner + rotors(k, 44, 36, 149.2, 72, 58);
  o += cv.belt;
  if (anim) {
    const a0 = cv.at(0.03, 58, 0.5), a1 = cv.at(0.94, 58, 0.5);
    const [sx, sy] = k.P(a0), [ex, ey] = k.P(a1);
    for (let i = 0; i < 5; i++) {
      // 조각은 꼬리 위치에 그리고, CSS(ls-belt)가 머리까지 옮긴다
      const piece = k.box(a0[0], 59, a0[2], 13, 11, 7, i % 2 ? M.module : M.machL) + k.line([[a0[0] + 2, 59, a0[2] + 7.2], [a0[0] + 11, 70, a0[2] + 7.2]], C.hv, 1.2);
      o += `<g class="ls-belt" style="--i:${i};--dx:${f(ex - sx)}px;--dy:${f(ey - sy)}px">${piece}</g>`;
    }
  }
  o += cv.front + hp.outer + sh.drive;

  /* 덕트: 파쇄기 → 집진기 입구 */
  o += pipe(k, [[100, 34, 150], [100, 34, 214], [238, 34, 214], [238, 26, 214], [238, 26, 140]], 9);

  /* 앞 난간 · 앞 기둥 */
  o += pf.railFront + pf.front;

  /* 앞쪽: 알루미늄 · 구리 통, 블랙매스 톤백 — 그리고 떨어지는 조각 */
  o += skip(k, 26, 150, 38, 34, 30, '#c9ced6', anim ? `class="ls-grow" style="--t:.35;--len:.55"` : '');
  o += skip(k, 92, 150, 38, 34, 30, '#c8794a', anim ? `class="ls-grow" style="--t:.4;--len:.5"` : '');
  o += tonBag(k, 138, 152, 36, 32, anim ? `class="ls-grow" style="--t:.25;--len:.65"` : '');
  if (anim) for (const [x0, x1, col] of chutes) for (let i = 0; i < 5; i++) {
    const [cx, cy] = k.P([(x0 + x1) / 2 + ((i % 3) - 1) * 4, 150, 40]);
    o += `<circle class="ls-fall" cx="${f(cx)}" cy="${f(cy)}" r="1.8" fill="${col}" style="--i:${i};--fy:16px"/>`;
  }
  /* 제어반 */
  o += cabinet(k, -160, 150, 30, 16, 58);

  return {
    body: o,
    labels: [
      { p: [80, 60, 196], text: '호퍼 · 2축 파쇄기', chip: true, dy: -40 },
      { p: [-150, 64, 60], text: '투입 컨베이어', anchor: 'middle', dy: -24 },
      { p: [262, 26, 152], text: '사이클론 집진기', anchor: 'start', dx: 30, dy: 0 },
      { p: [156, 60, 56], text: '진동 선별기', anchor: 'start', dx: 14, dy: 6 },
      { p: [45, 184, 15], text: 'AL', stencil: true, dy: 4 },
      { p: [111, 184, 15], text: 'CU', stencil: true, dy: 4 },
      { p: [26, 184, 0], text: '알루미늄 · 구리 조각', anchor: 'end', dx: -8, dy: 8 },
      { p: [156, 188, 0], text: '블랙매스 톤백', chip: true, hi: true, dy: 26, anim: anim ? { cls: 'ls-fade', t: 0.55, len: 0.08 } : undefined },
      { p: [-145, 166, 0], text: '제어반', anchor: 'middle', dy: 20 },
    ],
  };
}

/* ════════ 1 사용 · 충전: 주차면 · 전기차(투시 배터리) · 급속 충전기 ════════ */
export function chargingBay(k: Kit): Device {
  let o = k.ground(-170, -50, 330, 200);
  for (const y of [-14, 112]) o += k.line([[-30, y, 0.2], [290, y, 0.2]], '#ffffff', 4);
  o += k.poly([[-30, -14, 0.25], [-14, -14, 0.25], [-14, 112, 0.25], [-30, 112, 0.25]], '#2f9e6e', 'opacity=".25"');
  o += k.box(-22, 18, 0, 6, 60, 5, M.yel);
  const ch = dcCharger(k, -124, 100);
  const car = ev(k, 0, 0);
  o += car.back + car.body;
  o += xrayPack(k, 30, 12, 13, 180, 72);
  o += car.side + car.front + ch.body;
  const c = k.sag(ch.plug, car.port, 18);
  o += k.path(c, '#1d2128', 5) + k.path(c, '#f0c45a', 1.8, 'class="ls-flow"') + k.box(car.port[0] - 4, car.port[1] - 1, car.port[2] - 4, 8, 6, 8, M.dark);
  return { body: o, labels: [
    { p: [-104, 100, 100], text: '급속 충전기', chip: true, anchor: 'start', dx: 22, dy: -4 },
    { p: [120, 48, 13], text: '바닥 배터리팩 (투시)', chip: true, dy: -86 },
  ] };
}

/* ════════ 2 회수 · 진단: 팔레트 위 팩 · 충방전 시험기 · 리드선 ════════ */
export function diagnosisStation(k: Kit): Device {
  let o = k.ground(-120, -90, 420, 240);
  o += k.poly([[-20, -54, 0.2], [368, -54, 0.2], [368, 190, 0.2], [-20, 190, 0.2]], '#cdd8d0', 'opacity=".6"');
  o += pallet(k, 0, 0, 236, 150);
  const s = 0.37, pz = 11;
  o += k.pack(6, 6, pz, s);
  // 팩 위 이력 라벨(QR)
  o += k.poly([[40, 120, pz + 26 * s + 0.6], [62, 120, pz + 26 * s + 0.6], [62, 136, pz + 26 * s + 0.6], [40, 136, pz + 26 * s + 0.6]], '#ffffff', 'stroke="#8a939f" stroke-width=".6"');
  for (const [a, b] of [[42, 122], [50, 122], [42, 130], [55, 128]]) o += k.poly([[a, b, pz + 26 * s + 0.7], [a + 4, b, pz + 26 * s + 0.7], [a + 4, b + 4, pz + 26 * s + 0.7], [a, b + 4, pz + 26 * s + 0.7]], '#1d2128');
  // 시험기는 팩 오른쪽 뒤에 둔다 (화면에서 팩과 겹치지 않게)
  const RX = 300, RY = -34;
  o += cyclerRack(k, RX, RY, 52, 70, 120);
  // 고전압 리드(주황) · 통신선(검정) — 차례로 이어진다
  const term: P3 = [6 + 32 * s, 6 + 338 * s, pz + 40 * s];
  const hvA: P3[] = [[RX + 8, RY + 70.5, 22], [RX + 8, RY + 78, 2], [RX + 8, 172, 2], [40, 172, 2], [term[0], 160, 2], [term[0], term[1] + 4, term[2]]];
  o += `<polyline class="ls-draw" pathLength="1" ${T(0.12, 0.16)} points="${k.pts(hvA)}" fill="none" stroke="${C.hv}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const bms: P3 = [6 + 452 * s, 6 + 165 * s, pz + 112 * s];
  const sig: P3[] = [[RX, RY + 40, 70], [236, RY + 40, 70], [bms[0] + 8, bms[1], bms[2] + 10], bms];
  o += `<polyline class="ls-draw" pathLength="1" ${T(0.22, 0.12)} points="${k.pts(sig)}" fill="none" stroke="#1d2128" stroke-width="1.8" stroke-linejoin="round"/>`;
  o += `<g class="ls-fade" ${T(0.27, 0.04)}>${k.box(term[0] - 4, term[1] + 2, term[2] - 3, 8, 6, 6, M.hv)}</g>`;
  const mon: P3 = [RX + 26, RY + 70, 172];
  return { body: o, labels: [
    { p: mon, text: 'SOH 72%', chip: true, hi: true, dy: -16, anim: { cls: 'ls-pop', t: 0.6, len: 0.06 } },
    { p: [RX, RY + 70, 176], text: '재제조 80%↑', chip: true, anchor: 'end', dx: -22, dy: -30, anim: { cls: 'ls-fade', t: 0.68, len: 0.06 } },
    { p: [RX, RY + 70, 176], text: '재사용 60–80%', chip: true, hi: true, anchor: 'end', dx: -22, dy: 0, anim: { cls: 'ls-fade', t: 0.72, len: 0.06 } },
    { p: [RX, RY + 70, 176], text: '재활용 60%↓', chip: true, anchor: 'end', dx: -22, dy: 30, anim: { cls: 'ls-fade', t: 0.76, len: 0.06 } },
    { p: [RX + 26, RY + 70, 0], text: '충방전 시험기', chip: true, anchor: 'middle', dy: 24 },
    { p: [0, 150, 0], text: '차에서 떼어 낸 팩', chip: true, anchor: 'end', dx: -10, dy: 8 },
  ] };
}

/* ════════ 3 재사용: ESS 컨테이너 · PCS · 변압기 · 태양광 · 집 ════════ */
export function essSite(k: Kit): Device {
  // 왼쪽 → 오른쪽: 태양광 → ESS 컨테이너 → PCS · 변압기 → 집 (화면 가로로 늘어서게 x 는 늘리고 y 는 줄인다)
  let o = k.ground(-250, -150, 440, 220);
  const sol: [number, number][] = [[-206, 96], [-128, 96]];
  for (const [x, y] of sol) o += solarPanel(k, x, y);
  o += k.path([[-58, 124, 1], [-8, 124, 1], [-8, 60, 1], [20, 60, 1]], '#9aa3ae', 4) + k.path([[-58, 124, 1.2], [-8, 124, 1.2], [-8, 60, 1.2], [20, 60, 1.2]], '#f0c45a', 2.4, 'class="ls-flow ls-day"');
  o += essContainer(k, 20, -10, 214, 92, 88);
  const lead = (pts: P3[]) => k.path(pts, '#9aa3ae', 4) + k.path(pts.map(([x, y, z]) => [x, y, z + 0.2] as P3), C.hv, 2.2, 'class="ls-flow ls-nightflow"');
  o += lead([[234, 40, 1], [250, 40, 1], [250, 24, 1], [262, 24, 1]]);
  o += lead([[282, 10, 1], [282, -80, 1], [330, -80, 1]]);
  o += house(k, 330, -112);
  o += pcs(k, 262, 10);
  const under = '<rect class="ls-sky" x="-120" y="-20" width="1040" height="490" fill="#0b1730"/>'
    + '<g class="ls-sun"><circle cx="560" cy="70" r="18" fill="#e9a23b"/></g>'
    + '<path class="ls-moon" d="M570 50 a18 18 0 1 0 16 25 a14 14 0 1 1 -16 -25z" fill="#9aa3ae"/>';
  return { under, body: o, labels: [
    { p: [127, 36, 90], text: 'ESS 컨테이너 — 재사용 배터리 랙', chip: true, dy: -16 },
    { p: [-90, 148, 0], text: '태양광', chip: true, anchor: 'middle', dy: 24 },
    { p: [282, 38, 0], text: 'PCS · 변압기', chip: true, anchor: 'middle', dy: 24 },
    { p: [366, -50, 0], text: '집', chip: true, anchor: 'middle', dy: 24 },
  ] };
}

/* ════════ 4 방전 · 해체: 작업대 · 팩 · 볼트 풀기 · 덮개 · 갠트리 크레인 · 모듈 상자 ════════ */
export function dismantleStation(k: Kit): Device {
  const s = 0.42, z0 = 28;
  let o = k.ground(-130, -60, 440, 240);
  const mx = 64 * s, my = 170 * s, mz = z0 + 30 * s, mw = 104 * s, md = 142 * s, mh = 36 * s, top = mz + mh;
  const hx = mx + mw / 2, hy = my + md / 2, binX = 322;
  const load = k.box(mx, my, mz, mw, md, mh, M.module) + Array.from({ length: 9 }, (_, i) => k.line([[mx + 2, my + 4 + i * 6.4, top + 0.3], [mx + mw - 2, my + 4 + i * 6.4, top + 0.3]], '#8e98a4', 0.7)).join('')
    + k.box(mx + 2, my + 2, top, mw - 4, 3, 1.5, M.hv);
  const g = gantry(k, { x0: -44, x1: 384, y: hy, zBeam: 172, hx, hy, top, dx: binX - hx, lift: 84, drop: mz - 4, load });
  o += g.back;
  o += workbench(k, -12, -12, 276, 176, z0);
  o += k.pack(0, 0, z0, s);
  o += k.poly([[mx, my, top + 0.2], [mx + mw, my, top + 0.2], [mx + mw, my + md, top + 0.2], [mx, my + md, top + 0.2]], '#1d2128', `class="ls-fade" ${T(0.46, 0.04)}`);
  // 덮개: 볼트를 차례로 풀고(사라짐) 들어 낸다
  const lz = z0 + 82 * s;
  const lid = k.box(-1, -1, z0 + 26 * s, 228, 140, 56 * s, ['#b8c0ca', '#8f98a3', '#7b8490']) + k.box(166, 8, lz, 49, 124, 44 * s, ['#b8c0ca', '#8f98a3', '#7b8490']);
  let bolts = '';
  for (let i = 0; i < 9; i++) bolts += `<g class="ls-fadeout" ${T(0.15 + i * 0.012, 0.02)}>${bolt(k, [4 + i * 20, 136, lz + 0.2], 1.6)}</g>`;
  for (let i = 0; i < 6; i++) bolts += `<g class="ls-fadeout" ${T(0.15 + (9 + i) * 0.012, 0.02)}>${bolt(k, [224, 6 + i * 25, lz + 0.2], 1.6)}</g>`;
  o += `<g class="ls-liftoff" ${T(0.34, 0.1)}>${lid}${bolts}</g>`;
  // 방전기 + 집게선
  o += discharger(k, -110, 132);
  const clamp: P3 = [6 + 32 * s, 338 * s + 4, z0 + 40 * s];
  o += `<g class="ls-fadeout" ${T(0.3, 0.05)}>${k.path(k.sag([-74, 146, 40], clamp, 14), '#c0392b', 2.4)}${k.path(k.sag([-74, 150, 38], [clamp[0] + 6, clamp[1], clamp[2]], 16), '#1d2128', 2.4)}</g>`;
  // 크레인: 짐(모듈) → 보 → 트롤리 · 체인 → 훅 블록 → 상자 → 앞다리
  const cr = crate(k, binX - 30, hy - 30, 60, 60, 30);
  o += cr.back + g.load + cr.front + g.beam + g.trolley + g.block;
  o += g.front;
  return { body: o, labels: [
    { p: [-92, 146, 59], text: '방전기', chip: true, dy: -14 },
    { p: [170, hy, 186], text: '갠트리 크레인 — 모듈을 하나씩 들어 상자로', chip: true, dy: -18, anim: { cls: 'ls-fade', t: 0.36, len: 0.06 } },
    { p: [binX, hy + 30, 0], text: '모듈 상자', chip: true, anchor: 'middle', dy: 24 },
    { p: [110, 176, 0], text: '볼트 풀기 → 덮개 열기', chip: true, anchor: 'middle', dy: 26, anim: { cls: 'ls-fadeout', t: 0.42, len: 0.05 } },
  ] };
}

/* ════════ 6 소재 회수: 침출 반응조 · 필터 프레스 · 용매 추출 · 결정기 · 결정 ════════ */
export function refinery(k: Kit): Device {
  let o = k.ground(-110, -90, 440, 320);
  // 배관 선반 (뒤)
  for (const x of [-70, 50, 170, 290]) o += k.box(x, -52, 0, 5, 5, 112, M.galv);
  o += k.box(-72, -52, 108, 370, 6, 4, M.steelD);
  o += pipe(k, [[-70, -46, 100], [296, -46, 100]], 6) + pipe(k, [[-70, -46, 90], [296, -46, 90]], 5, '#b9d3c8');
  o += reactor(k, -30, 20, 28, 92, 0) + reactor(k, 60, 20, 28, 92, 1);
  // 반응조 → 필터 프레스 → 용매 추출(믹서-세틀러) → 결정기 (배관 + 흐름)
  const flow = (pts: P3[], col: string) => pipe(k, pts, 5) + k.path(pts, col, 1.8, `class="ls-flow" style="opacity:.9"`);
  o += flow([[-30, 48, 14], [-30, 72, 14], [118, 72, 14], [118, 92, 14]], '#3e8f7a');
  o += flow([[308, 24, 16], [340, 24, 16], [340, 24, 60]], '#b9d3c8');
  o += crystallizer(k, 364, 4);
  o += mixerSettler(k, 250, 0, CRYSTAL.ni, 0) + mixerSettler(k, 250, 40, CRYSTAL.co, 1) + mixerSettler(k, 250, 80, '#cfe3ef', 2);
  o += filterPress(k, 110, 96);
  o += flow([[224, 114, 24], [264, 114, 24], [264, 110, 20]], '#3e8f7a');
  const tray: [number, number, string][] = [[167, 303, CRYSTAL.ni], [217, 253, CRYSTAL.co], [267, 203, CRYSTAL.mn], [317, 153, CRYSTAL.li]];
  for (const [i, [x, y, c]] of tray.entries()) o += crystalTray(k, x, y, c, i);
  return { body: o, labels: [
    { p: [15, 20, 150], text: '침출 반응조 — 산에 녹이기', chip: true, dy: -22 },
    { p: [166, 132, 0], text: '필터 프레스', chip: true, anchor: 'middle', dy: 26 },
    { p: [279, 0, 30], text: '용매 추출 — 금속별로 나누기', chip: true, anchor: 'middle', dy: -40 },
    { p: [388, 4, 80], text: '결정기', chip: true, anchor: 'start', dx: 10 },
    { p: [181, 317, 0], text: '황산니켈', anchor: 'middle', dy: 20 },
    { p: [231, 267, 0], text: '황산코발트', anchor: 'middle', dy: 20 },
    { p: [281, 217, 0], text: '황산망간', anchor: 'middle', dy: 20 },
    { p: [331, 167, 0], text: '탄산리튬', anchor: 'middle', dy: 20 },
  ] };
}

/* ════════ 7 새 배터리: 양극재 소성로 · 셀 라인 · 갠트리로 모듈 넣기 · 덮개 ════════ */
export function assemblyLine(k: Kit): Device {
  // 소성로는 셀 라인 왼쪽 앞에 둔다 (화면 가로로 늘어서게)
  let o = k.ground(-250, -30, 440, 320);
  const KX = 170, KY = 235, SY = 26 + KY;
  o += rollerLine(k, -320 + KX, 22 + KY, 40, 26, 20) + kiln(k, -280 + KX, 15 + KY, 150) + rollerLine(k, -126 + KX, 22 + KY, 48, 26, 20);
  const saggar = (x: number, fill: string) => k.box(x, SY, 20, 12, 18, 7, ['#e8dccb', '#c8b79e', '#b5a389']) + k.poly([[x + 1.5, SY + 1.5, 27.1], [x + 10.5, SY + 1.5, 27.1], [x + 10.5, SY + 16.5, 27.1], [x + 1.5, SY + 16.5, 27.1]], fill);
  const beltG = (x0: number, x1: number, fill: string, n: number, dur: string) => {
    const [sx, sy] = k.P([x0, SY, 20]), [ex, ey] = k.P([x1, SY, 20]);
    let g = '';
    for (let i = 0; i < n; i++) g += `<g class="ls-belt" style="--i:${i};--dx:${f(ex - sx)}px;--dy:${f(ey - sy)}px;animation-duration:${dur}">${saggar(x0, fill)}</g>`;
    return g;
  };
  o += beltG(-318 + KX, -294 + KX, '#8fa7a0', 3, '3s') + beltG(-126 + KX, -92 + KX, '#2b2f35', 3, '3s');
  // 셀 라인 (컨베이어 위 파우치 셀)
  o += rollerLine(k, -60, 120, 170, 26, 22);
  const [sx, sy] = k.P([-56, 124, 22]), [ex, ey] = k.P([96, 124, 22]);
  for (let i = 0; i < 6; i++) {
    const cell = k.box(-56, 124, 22, 4, 18, 24, M.module) + k.box(-56, 128, 46, 4, 3, 3, M.hv) + k.box(-56, 135, 46, 4, 3, 3, ['#e3e7ec', '#b9c1ca', '#a8b0ba']);
    o += `<g class="ls-belt" style="--i:${i};--dx:${f(ex - sx)}px;--dy:${f(ey - sy)}px">${cell}</g>`;
  }
  // 모듈 받침대 (집어 갈 자리)
  const s = 0.36, px = 176, py = 20, pz = 24;
  const mw = 104 * s, md = 142 * s, mh = 36 * s;
  const slotX = px + 64 * s, slotY = py + 170 * s, slotZ = pz + 30 * s;
  const hy = slotY + md / 2, pickX = 120;
  o += k.box(pickX - 6, hy - md / 2 - 6, 0, mw + 12, md + 12, 30, M.steelD);
  const load = k.box(pickX, hy - md / 2, 30, mw, md, mh, M.module) + Array.from({ length: 8 }, (_, i) => k.line([[pickX + 2, hy - md / 2 + 4 + i * 6, 30 + mh + 0.3], [pickX + mw - 2, hy - md / 2 + 4 + i * 6, 30 + mh + 0.3]], '#8e98a4', 0.7)).join('') + k.box(pickX + 2, hy - md / 2 + 2, 30 + mh, mw - 4, 3, 1.5, M.hv);
  const g = gantry(k, { x0: 90, x1: 420, y: hy, zBeam: 150, hx: pickX + mw / 2, hy, top: 30 + mh, dx: slotX - pickX, lift: 50, drop: -(slotZ - 30), load });
  o += g.back;
  o += rollerLine(k, px - 8, py - 6, 230, 148, pz);
  o += k.pack(px, py, pz, s);
  o += k.poly([[slotX, slotY, slotZ + mh + 0.3], [slotX + mw, slotY, slotZ + mh + 0.3], [slotX + mw, slotY + md, slotZ + mh + 0.3], [slotX, slotY + md, slotZ + mh + 0.3]], '#1d2128', `class="ls-fadeout" ${T(0.86, 0.04)}`);
  o += g.load + g.beam + g.trolley + g.block;
  o += `<g class="ls-drop" ${T(0.9, 0.08)}>${k.box(px - 1, py - 1, pz + 26 * s, 544 * s, 334 * s, 56 * s, M.glass)}${k.box(px + 396 * s, py + 20 * s, pz + 82 * s, 116 * s, 294 * s, 44 * s, M.glass)}</g>`;
  o += g.front;
  return { body: o, labels: [
    { p: [-205 + 170, 35 + 235, 70], text: '양극재 소성로', chip: true, dy: -10 },
    { p: [25, 146, 0], text: '셀 라인', chip: true, anchor: 'middle', dy: 24 },
    { p: [290, 90, 60], text: 'NEW — 새 배터리팩', chip: true, hi: true, dy: -30, anim: { cls: 'ls-pop', t: 0.93, len: 0.05 } },
  ] };
}
