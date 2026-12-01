/*
 * rig/assemblies.ts — 2층: 작은 묶음
 * 부품(rig/parts.ts)을 모아 설비 한 덩어리를 만든다. 다른 묶음과 앞뒤로 겹치는 묶음은
 * 층(back · front 등)을 나눠 돌려주고, 전체 장치(rig/devices.ts)가 그 층을 올바른 순서로 쌓는다.
 */
import { type Kit, type P3, M, C, K, f, T, EDGE } from './kit';
import { bolt, boltRow, column, brace, grating, railing, motor, roller, warnSign, nameplate, hatchBand, stackLight, spring, tire, corrugated, ladder, caster, fanGrille, led } from './parts';

/* ── 받침대(작업 발판): 기둥 · 가새 · 바닥판 · 난간 ── */
export function platform(k: Kit, x: number, y: number, w: number, d: number, top: number, gap?: [number, number]) {
  const xs = w > 130 ? [x, x + w / 2 - 4, x + w - 8] : [x, x + w - 8];
  const ys = [y, y + d - 8];
  const back = xs.map((cx) => column(k, cx, ys[0], 0, top - 6)).join('') + column(k, x, ys[1], 0, top - 6)
    + brace(k, [x + 8, y + 4, 0], [x + w - 8, y + 4, 0], top - 8) + brace(k, [x + 4, y + 8, 0], [x + 4, y + d - 8, 0], top - 8);
  const front = xs.slice(1).map((cx) => column(k, cx, ys[1], 0, top - 6)).join('') + brace(k, [x + w - 4, y + 8, 0], [x + w - 4, y + d - 8, 0], top - 8);
  const deck = k.box(x - 4, y - 4, top - 6, w + 8, d + 8, 6, M.steelD) + grating(k, x - 4, y - 4, top, w + 8, d + 8)
    + k.box(x - 4, y + d + 2, top - 6, w + 8, 2, 6, M.yel) + k.box(x + w + 2, y - 4, top - 6, 2, d + 8, 6, M.yel);
  const railBack = railing(k, [x - 3, y - 3], [x + w + 3, y - 3], top)
    + (gap ? railing(k, [x - 3, y - 3], [x - 3, gap[0]], top) + railing(k, [x - 3, gap[1]], [x - 3, y + d + 3], top) : railing(k, [x - 3, y - 3], [x - 3, y + d + 3], top));
  const railFront = railing(k, [x - 3, y + d + 3], [x + w + 3, y + d + 3], top) + railing(k, [x + w + 3, y - 3], [x + w + 3, y + d + 3], top);
  return { back, front, deck, railBack, railFront };
}

/* ── 2축 파쇄기: 몸체(보강 리브 · 점검문 · 볼트) + 구동부(기어박스 · 커플링 덮개 · 전동기) ── */
export function shredder(k: Kit, x: number, y: number, z: number, w = 80, d = 70, h = 46) {
  let body = k.box(x, y, z, w, d, h, M.mach);
  body += k.box(x - 3, y - 3, z + h, w + 6, d + 6, 3, M.machL);
  body += boltRow(k, [x - 1, y + d + 2.5, z + h + 3.1], [x + w + 1, y + d + 2.5, z + h + 3.1], 9, 1.1) + boltRow(k, [x + w + 2.5, y - 1, z + h + 3.1], [x + w + 2.5, y + d + 1, z + h + 3.1], 8, 1.1);
  for (const rx of [x + 14, x + w - 17]) body += k.box(rx, y + d, z + 3, 3, 2.5, h - 6, M.machL);
  // 점검문 + 경첩 + 손잡이 + 경고 표지 + 이름판
  body += k.poly([[x + 24, y + d + 0.2, z + 8], [x + 54, y + d + 0.2, z + 8], [x + 54, y + d + 0.2, z + 34], [x + 24, y + d + 0.2, z + 34]], '#4b535f', EDGE);
  body += boltRow(k, [x + 26, y + d + 0.4, z + 32], [x + 52, y + d + 0.4, z + 32], 5, 0.9) + boltRow(k, [x + 26, y + d + 0.4, z + 10], [x + 52, y + d + 0.4, z + 10], 5, 0.9);
  body += k.path([[x + 49, y + d + 0.5, z + 16], [x + 49, y + d + 0.5, z + 26]], '#c9ced6', 2);
  body += warnSign(k, x + 58, y + d + 0.3, z + 24, 9) + nameplate(k, x + 4, y + d + 0.3, z + 30, 12, 7);
  body += hatchBand(k, x, x + w, y + d + 0.15, z, z + 3);
  // 구동부 (오른쪽 면)
  const cy = y + d / 2, cz = z + h / 2;
  let drive = k.box(x + w, y + 8, z + 4, 20, d - 16, h - 8, M.blue);
  for (let i = 1; i < 4; i++) drive += k.line([[x + w + 20.1, y + 8 + ((d - 16) * i) / 4, z + 6], [x + w + 20.1, y + 8 + ((d - 16) * i) / 4, z + h - 6]], '#2c4a7c', 1.2, 'opacity=".6"');
  drive += boltRow(k, [x + w + 20.2, y + 10, z + h - 6], [x + w + 20.2, y + d - 10, z + h - 6], 6, 0.9);
  drive += k.box(x + w + 20, cy - 8, cz - 8, 12, 16, 16, M.yel) + k.poly([[x + w + 32.1, cy - 7, cz - 7], [x + w + 32.1, cy + 7, cz - 7], [x + w + 32.1, cy + 7, cz + 7], [x + w + 32.1, cy - 7, cz + 7]], 'url(#ls-hatch)', 'opacity=".55"');
  drive += motor(k, [x + w + 32, cy, cz], 36, 11);
  return { body, drive };
}

/* 파쇄실 안: 호퍼 아래로 보이는 두 회전축과 칼날 (칼날 무늬가 돌아간다) */
export function rotors(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  let o = k.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], '#15181d');
  for (const t of [0.32, 0.68]) {
    const c: P3 = [x + 2, y + d * t, z - 6];
    o += k.cylH('x', c, w - 4, 7.5, '#3a414c', '#4b535f');
    for (let i = 0; i < 7; i++) {
      const r = k.ring('x', [x + 6 + (i * (w - 12)) / 6, y + d * t, z - 6], 8.6, 18);
      o += k.path([...r, r[0]], '#aab2bc', 1.5, `class="ls-flow" style="stroke-dasharray:3 4;animation-direction:${t < 0.5 ? 'normal' : 'reverse'}"`);
    }
  }
  return o;
}

/* ── 투입 호퍼: 아래(xb0–xb1, yb0–yb1, zb) → 위로 flare 만큼 벌어짐. 안쪽 뒷벽 / 바깥 앞벽 ── */
export function hopper(k: Kit, xb0: number, yb0: number, xb1: number, yb1: number, zb: number, zt: number, flare: number) {
  const xt0 = xb0 - flare, yt0 = yb0 - flare, xt1 = xb1 + flare, yt1 = yb1 + flare;
  const inner = k.poly([[xt0, yt0, zt], [xt1, yt0, zt], [xb1, yb0, zb], [xb0, yb0, zb]], '#2b313b') + k.poly([[xt0, yt0, zt], [xt0, yt1, zt], [xb0, yb1, zb], [xb0, yb0, zb]], '#363c46');
  let outer = k.poly([[xt0, yt1, zt], [xt1, yt1, zt], [xb1, yb1, zb], [xb0, yb1, zb]], '#8a939f', EDGE) + k.poly([[xt1, yt0, zt], [xt1, yt1, zt], [xb1, yb1, zb], [xb1, yb0, zb]], '#6f7884', EDGE);
  outer += k.poly([[xt0, yt1, zt], [xt1, yt1, zt], [xt1, yt1, zt + 3], [xt0, yt1, zt + 3]], '#b9c1ca', EDGE) + k.poly([[xt1, yt0, zt], [xt1, yt1, zt], [xt1, yt1, zt + 3], [xt1, yt0, zt + 3]], '#9aa3ae', EDGE);
  outer += boltRow(k, [xt0 + 3, yt1 + 0.2, zt + 1.5], [xt1 - 3, yt1 + 0.2, zt + 1.5], 10, 0.9);
  outer += k.poly([[xb0 + (xt0 - xb0) * 0.55, yb1 + (yt1 - yb1) * 0.55, zb + (zt - zb) * 0.55], [xb1 + (xt1 - xb1) * 0.55, yb1 + (yt1 - yb1) * 0.55, zb + (zt - zb) * 0.55], [xb1 + (xt1 - xb1) * 0.7, yb1 + (yt1 - yb1) * 0.7, zb + (zt - zb) * 0.7], [xb0 + (xt0 - xb0) * 0.7, yb1 + (yt1 - yb1) * 0.7, zb + (zt - zb) * 0.7]], 'url(#ls-hatch)', 'opacity=".7"');
  return { inner, outer };
}

/* ── 경사 벨트 컨베이어: 꼬리(a) → 머리(b), 폭 wid. 다리 · 측판 · 고무 벨트 · 리브 · 풀리 · 구동 모터 ── */
export function conveyor(k: Kit, a: P3, b: P3, wid: number) {
  const y0 = a[1] - wid / 2, y1 = a[1] + wid / 2;
  const at = (t: number, y: number, dz = 0): P3 => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t + dz];
  let back = '', front = '', belt = '';
  for (const t of [0.1, 0.42, 0.74]) {
    const p0 = at(t, y0 - 2, -6), p1 = at(t, y1 + 2, -6);
    back += k.path([p0, [p0[0], p0[1], 0]], '#8a939f', 2.6) + k.box(p0[0] - 3, p0[1] - 3, 0, 6, 6, 1.5, M.steelD);
    front += k.path([p1, [p1[0], p1[1], 0]], '#7f8893', 2.6) + k.box(p1[0] - 3, p1[1] - 3, 0, 6, 6, 1.5, M.steelD);
    back += k.path([[p0[0], p0[1], p0[2] * 0.45], [p1[0], p1[1], p1[2] * 0.45]], '#9aa3ae', 1.6);
  }
  back += k.poly([at(0, y0 - 2, -6), at(1, y0 - 2, -6), at(1, y0 - 2, 3), at(0, y0 - 2, 3)], '#9aa3ae', EDGE);
  back += roller(k, at(0, y0 - 1, -3), wid + 2, 4.5);
  belt += k.poly([at(0, y0, 0), at(1, y0, 0), at(1, y1, 0), at(0, y1, 0)], '#2b313b', EDGE);
  for (let i = 1; i < 20; i++) belt += k.line([at(i / 20, y0 + 1, 0.2), at(i / 20, y1 - 1, 0.2)], '#4b525c', 1.2);
  front += k.poly([at(0, y1 + 2, -6), at(1, y1 + 2, -6), at(1, y1 + 2, 3), at(0, y1 + 2, 3)], '#b9c1ca', EDGE);
  for (const t of [0.2, 0.5, 0.8]) front += bolt(k, at(t, y1 + 2.1, -1.5), 0.9);
  front += roller(k, at(1, y0 - 1, -3), wid + 2, 5) + k.box(b[0] - 7, y1 + 3, b[2] - 12, 12, 9, 12, M.blue) + k.cylH('y', [b[0] - 1, y1 + 12, b[2] - 6], 8, 5, 'url(#ls-cyl-b)', '#4f75b3');
  return { back, belt, front, at };
}

/* ── 진동 선별기: 받침틀 + 스프링 + (흔들리는) 체 상자 + 진동 모터 ── */
export function vibScreen(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  let base = '';
  for (const [lx, ly] of [[x + 2, y + 2], [x + w - 8, y + 2], [x + 2, y + d - 8], [x + w - 8, y + d - 8]]) base += k.box(lx, ly, 0, 6, 6, z - 8, M.yel);
  base += k.box(x - 2, y - 2, z - 10, w + 4, d + 4, 3, M.yel);
  for (const [sx, sy] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + d - 6], [x + w - 6, y + d - 6]]) base += spring(k, sx, sy, z - 7, 7);
  let body = k.box(x, y, z, w, d, 16, M.steel) + k.box(x, y, z + 16, w, 3, 8, M.galv) + k.box(x, y + d - 3, z + 16, w, 3, 4, M.galv);
  for (let i = 1; i < 12; i++) body += k.line([[x + (w * i) / 12, y + 3, z + 16.1], [x + (w * i) / 12, y + d - 3, z + 16.1]], '#8a939f', 0.7);
  body += k.cylH('x', [x + w, y + d * 0.3, z + 8], 10, 5, 'url(#ls-cyl-b)', '#4f75b3') + k.cylH('x', [x + w, y + d * 0.7, z + 8], 10, 5, 'url(#ls-cyl-b)', '#4f75b3');
  body += boltRow(k, [x + 4, y + d + 0.2, z + 13], [x + w - 4, y + d + 0.2, z + 13], 8, 0.9);
  return base + `<g class="ls-shake">${body}</g>`;
}

/* ── 사이클론 집진기: 다리 · 가새 · 회전 밸브 · 원뿔 · 원통 · 위 배출관 ── */
export function cyclone(k: Kit, cx: number, cy: number, z: number, r: number) {
  let o = '';
  const legs: [number, number][] = [[cx - r, cy - r], [cx + r - 6, cy - r], [cx - r, cy + r - 6], [cx + r - 6, cy + r - 6]];
  for (const [lx, ly] of legs.slice(0, 2)) o += column(k, lx, ly, 0, z + 34, 6);
  o += k.box(cx - 6, cy - 6, z - 8, 12, 12, 10, M.steelD) + k.cylH('x', [cx + 6, cy, z - 3], 8, 4, 'url(#ls-cyl-b)', '#4f75b3');
  o += k.cone(cx, cy, z + 2, 6, z + 40, r, 'url(#ls-cyl)') + k.cyl(cx, cy, z + 40, 64, r, 'url(#ls-cyl)', '#e3e7ec');
  for (const zz of [z + 40, z + 72, z + 104]) {
    const band: P3[] = [];
    for (let i = 0; i <= 16; i++) { const t = -Math.PI / 4 + (Math.PI * i) / 16; band.push([cx + r * Math.cos(t), cy + r * Math.sin(t), zz]); }
    o += k.path(band, '#8a939f', 1.2, 'opacity=".75"');
  }
  o += k.cyl(cx, cy, z + 104, 16, r * 0.35, 'url(#ls-cyl)', '#d2d8df');
  for (const [lx, ly] of legs.slice(2)) o += column(k, lx, ly, 0, z + 34, 6);
  o += k.path([[cx - r + 3, cy + r - 3, z + 10], [cx + r - 3, cy + r - 3, z + 30]], '#8a939f', 1.6) + k.path([[cx - r + 3, cy + r - 3, z + 30], [cx + r - 3, cy + r - 3, z + 10]], '#8a939f', 1.6);
  return o;
}

/* ── 제어반: 함체 · 문 틈 · 손잡이 · 화면(그래프) · 버튼 · 신호등 ── */
export function cabinet(k: Kit, x: number, y: number, w: number, d: number, h: number) {
  let o = k.box(x, y, 0, w, d, 4, M.steelD) + k.box(x, y, 4, w, d, h, M.white);
  const fy = y + d + 0.1;
  o += k.line([[x + w / 2, fy, 8], [x + w / 2, fy, h]], '#aab2bc', 1) + k.path([[x + w / 2 + 3, fy, h * 0.45], [x + w / 2 + 3, fy, h * 0.6]], '#5f6873', 2);
  o += k.poly([[x + 4, fy, h - 22], [x + w / 2 - 3, fy, h - 22], [x + w / 2 - 3, fy, h - 6], [x + 4, fy, h - 6]], '#1d222a');
  o += k.path([[x + 6, fy, h - 18], [x + 10, fy, h - 13], [x + 14, fy, h - 15], [x + w / 2 - 5, fy, h - 9]], '#3fae6e', 1.2);
  for (const [i, c] of [[0, '#3fae6e'], [1, '#d62f2f']] as const) { const [bx, by] = k.P([x + 8 + i * 7, fy, 20]); o += `<circle cx="${f(bx)}" cy="${f(by)}" r="2.2" fill="${c}" stroke="#1d2128" stroke-width=".6"/>`; }
  o += warnSign(k, x + w / 2 + 6, fy, 16, 7) + stackLight(k, x + w - 6, y + d / 2, h + 4);
  return o;
}

/* ── 스킵 통(위가 열린 쇠 통) + 안에 쌓이는 조각 더미 ── */
export function skip(k: Kit, x: number, y: number, w: number, d: number, h: number, fill: string, cls = '') {
  let o = k.box(x, y, 0, w, d, h, M.machL);
  o += k.poly([[x + 2, y + 2, h + 0.1], [x + w - 2, y + 2, h + 0.1], [x + w - 2, y + d - 2, h + 0.1], [x + 2, y + d - 2, h + 0.1]], '#15181d');
  for (const fx of [x + w * 0.2, x + w * 0.62]) o += k.poly([[fx, y + d + 0.1, 2], [fx + w * 0.18, y + d + 0.1, 2], [fx + w * 0.18, y + d + 0.1, 7], [fx, y + d + 0.1, 7]], '#15181d');
  o += mound(k, x + w / 2, y + d / 2, h - 2, Math.min(w, d) * 0.36, 9, fill, cls);
  return o;
}

/* ── 톤백(대형 자루) + 받침틀 + 고리 · 위에서 보이는 블랙매스 ── */
export function tonBag(k: Kit, x: number, y: number, s: number, h: number, cls = '') {
  let o = '';
  for (const [px, py] of [[x - 3, y - 3], [x + s, y - 3], [x - 3, y + s]]) o += k.box(px, py, 0, 3, 3, h + 10, M.galv);
  o += k.box(x, y, 0, s, s, h, M.bag);
  for (const t of [0.33, 0.66]) o += k.line([[x + s * t, y + s + 0.1, 2], [x + s * t, y + s + 0.1, h - 2]], '#b9b3a3', 0.8) + k.line([[x + s + 0.1, y + s * t, 2], [x + s + 0.1, y + s * t, h - 2]], '#b9b3a3', 0.8);
  o += k.poly([[x + 2, y + 2, h + 0.1], [x + s - 2, y + 2, h + 0.1], [x + s - 2, y + s - 2, h + 0.1], [x + 2, y + s - 2, h + 0.1]], '#2a2e33');
  o += mound(k, x + s / 2, y + s / 2, h - 1, s * 0.4, 10, C.bm, cls);
  for (const [lx, ly] of [[x + 3, y + s - 3], [x + s - 3, y + s - 3], [x + s - 3, y + 3]]) o += k.path([[lx, ly, h], [lx, ly, h + 8], [lx + (lx > x + s / 2 ? -4 : 4), ly, h + 8], [lx + (lx > x + s / 2 ? -4 : 4), ly, h]], '#c9a14a', 1.6);
  for (const [px, py] of [[x + s, y + s]]) o += k.box(px, py, 0, 3, 3, h + 10, M.galv);
  return o;
}

/* 더미(쌓인 가루 · 조각) — 화면 좌표의 언덕 모양 */
export function mound(k: Kit, x: number, y: number, z: number, r: number, h: number, fill: string, cls = '') {
  const [cx, cy] = k.P([x, y, z]); k.P([x - r, y, z]); k.P([x + r, y, z]); k.P([x, y + r, z]);
  const a = r * Math.SQRT2 * Math.cos(Math.PI / 6), b = r * Math.SQRT1_2;
  return `<g ${cls}><path d="M${f(cx - a)} ${f(cy)} C${f(cx - a * 0.45)} ${f(cy - h * 1.3)} ${f(cx + a * 0.45)} ${f(cy - h * 1.3)} ${f(cx + a)} ${f(cy)} A${f(a)} ${f(b)} 0 0 1 ${f(cx - a)} ${f(cy)} Z" fill="${fill}"/>`
    + `<path d="M${f(cx - a * 0.5)} ${f(cy - h * 0.5)} q${f(a * 0.3)} ${f(-h * 0.35)} ${f(a * 0.6)} ${f(-h * 0.1)}" stroke="#ffffff" stroke-opacity=".2" stroke-width="1.6" fill="none"/></g>`;
}

/* ════════ 장면 1: 전기차 · 급속 충전기 ════════ */

/* 전기차: 옆모습(x–z) 윤곽을 차 폭(y)만큼 밀어 만든다. 보이는 면만 그린다(법선 · (1,1,1) > 0) */
export function ev(k: Kit, x: number, y: number) {
  const prof: [number, number][] = [[0, 18], [0, 38], [8, 46], [58, 50], [82, 72], [148, 73], [182, 53], [232, 47], [242, 38], [242, 18]];
  const y0 = y + 4, y1 = y + 88;
  let back = '';
  for (const wx of [50, 192]) back += k.disc('y', [x + wx, y0, 17], 17, '#1d2128');
  let o = '';
  for (let i = 0; i < prof.length; i++) {
    const [px, pz] = prof[i], [qx, qz] = prof[(i + 1) % prof.length];
    const nx = -(qz - pz), nz = qx - px;
    if (nx + nz <= 0.01) continue;
    const glass = i === 5, roof = i === 4;
    const fill = glass ? '#3e5268' : nz > Math.abs(nx) ? (roof ? '#f7f8fa' : '#f1f3f6') : '#d9dee4';
    o += k.poly([[x + px, y0, pz], [x + qx, y0, qz], [x + qx, y1, qz], [x + px, y1, pz]], fill, EDGE);
  }
  // 가까운 옆면은 따로(side) — 투시 장면에서는 바닥 팩 위에 반투명으로 덮어 차 모양이 읽히게 한다
  let side = k.poly(prof.map(([px, pz]) => [x + px, y1, pz] as P3), 'rgba(236,239,243,.5)', 'class="iso-e" style="stroke-opacity:.6"');
  side += k.poly([[x + 64, y1 + 0.1, 51], [x + 85, y1 + 0.1, 69], [x + 146, y1 + 0.1, 70], [x + 176, y1 + 0.1, 53]], 'rgba(47,61,77,.82)', EDGE);
  side += k.path([[x + 116, y1 + 0.2, 52], [x + 116, y1 + 0.2, 70]], '#eceff3', 3);
  for (const dx of [100, 152]) side += k.path([[x + dx, y1 + 0.15, 22], [x + dx, y1 + 0.15, 50]], '#b9c1ca', 0.9);
  for (const dx of [86, 136]) side += k.path([[x + dx, y1 + 0.2, 44], [x + dx + 8, y1 + 0.2, 44]], '#8a939f', 1.8);
  for (const wx of [50, 192]) side += k.poly(k.ring('y', [x + wx, y1 + 0.1, 17], 21, 24).filter((p) => p[2] >= 16), '#2b313b');
  side += k.poly([[x, y1 + 0.1, 36], [x + 6, y1 + 0.1, 36], [x + 6, y1 + 0.1, 42], [x, y1 + 0.1, 42]], '#c0392b');
  side += k.box(x + 174, y1, 52, 8, 5, 5, M.white);
  side += k.poly([[x + 236, y + 10, 44], [x + 241, y + 10, 39], [x + 241, y + 30, 39], [x + 236, y + 30, 44]], '#fff2c4', EDGE) + k.poly([[x + 236, y + 62, 44], [x + 241, y + 62, 39], [x + 241, y + 82, 39], [x + 236, y + 82, 44]], '#fff2c4', EDGE);
  // 충전구 (뒤 왼쪽 옆면) + 열린 덮개
  side += k.poly([[x + 14, y1 + 0.2, 33], [x + 25, y1 + 0.2, 33], [x + 25, y1 + 0.2, 43], [x + 14, y1 + 0.2, 43]], '#1d222a');
  side += k.poly([[x + 14, y1 + 0.2, 43], [x + 14, y1 + 8, 45], [x + 25, y1 + 8, 45], [x + 25, y1 + 0.2, 43]], '#dfe3e8', EDGE);
  let front = '';
  for (const wx of [50, 192]) front += tire(k, [x + wx, y1 + 0.6, 17], 16.5);
  return { back, body: o, side, front, port: [x + 20, y1 + 1, 38] as P3 };
}

/* 투시로 보이는 바닥 배터리팩: 모듈 칸이 차례로 차오른다 */
export function xrayPack(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  let o = k.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], 'rgba(217,97,26,.10)', `stroke="${C.hv}" stroke-width="1.6" stroke-dasharray="5 3"`);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = x + 4 + (i * (w - 8)) / n, b = a + (w - 8) / n - 3;
    const cell: P3[] = [[a, y + 5, z], [b, y + 5, z], [b, y + d - 5, z], [a, y + d - 5, z]];
    o += k.poly(cell, 'rgba(255,255,255,.35)', 'stroke="#c55410" stroke-width=".8"');
    o += k.poly(cell, '#3fae6e', `class="ls-fade" ${T(0.12 + i * 0.1, 0.08, 'opacity:.85')}`);
  }
  return o;
}

/* 급속 충전기: 받침 · 몸체 · 윗덮개 · 띠 · 화면(충전 막대) · 상태등 · 홀스터 */
export function dcCharger(k: Kit, x: number, y: number) {
  const w = 26, d = 22, h = 96, fy = y + d + 0.1;
  let o = k.box(x - 4, y - 4, 0, w + 8, d + 8, 4, M.steelD) + k.box(x, y, 4, w, d, h, M.white) + k.box(x - 2, y - 2, h + 4, w + 4, d + 4, 4, M.dark);
  o += k.poly([[x, fy, 8], [x + 4, fy, 8], [x + 4, fy, h], [x, fy, h]], '#2f9e6e');
  o += k.poly([[x + 7, fy, 58], [x + 23, fy, 58], [x + 23, fy, 86], [x + 7, fy, 86]], '#1d222a', EDGE);
  o += k.poly([[x + 10, fy + 0.1, 62], [x + 20, fy + 0.1, 62], [x + 20, fy + 0.1, 78], [x + 10, fy + 0.1, 78]], 'none', 'stroke="#9aa3ae" stroke-width="1"');
  for (let i = 0; i < 4; i++) o += k.poly([[x + 11.5, fy + 0.2, 63.5 + i * 3.6], [x + 18.5, fy + 0.2, 63.5 + i * 3.6], [x + 18.5, fy + 0.2, 66.3 + i * 3.6], [x + 11.5, fy + 0.2, 66.3 + i * 3.6]], '#3fae6e', `class="ls-bar" style="--i:${i}"`);
  o += led(k, [x + 15, fy, 91], '#3fae6e', 0, 'ls-blink-on');
  o += k.box(x + w, y + 6, 40, 6, 10, 14, M.dark) + nameplate(k, x + 7, fy, 20, 12, 6);
  return { body: o, plug: [x + w + 6, y + 11, 46] as P3 };
}

/* ════════ 장면 2: 팔레트 · 충방전 시험기 ════════ */

export function pallet(k: Kit, x: number, y: number, w: number, d: number) {
  let o = '';
  for (const by of [y, y + d / 2 - 6, y + d - 12]) for (const bx of [x, x + w / 2 - 6, x + w - 12]) o += k.box(bx, by, 0, 12, 12, 8, M.wood);
  for (let i = 0; i < 6; i++) o += k.box(x, y + (i * (d - 13)) / 5, 8, w, 13, 3, M.wood);
  return o;
}

/* 충방전 시험기 랙: 채널 칸(LED · 작은 화면) · 옆 통풍구 · 위 모니터(곡선이 그려짐) · 판정 등 */
export function cyclerRack(k: Kit, x: number, y: number, w: number, d: number, h: number) {
  const fy = y + d + 0.1;
  let o = k.box(x - 2, y - 2, 0, w + 4, d + 4, 4, M.steelD) + k.box(x, y, 4, w, d, h, M.white);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) {
    const x0 = x + 4 + c * (w / 2 - 2), z0 = 12 + r * 20;
    o += k.poly([[x0, fy, z0], [x0 + w / 2 - 6, fy, z0], [x0 + w / 2 - 6, fy, z0 + 16], [x0, fy, z0 + 16]], '#3a414c', EDGE);
    o += k.poly([[x0 + 3, fy + 0.1, z0 + 8], [x0 + 13, fy + 0.1, z0 + 8], [x0 + 13, fy + 0.1, z0 + 13], [x0 + 3, fy + 0.1, z0 + 13]], '#123', '');
    o += led(k, [x0 + 18, fy + 0.2, z0 + 11], '#3fae6e', r * 2 + c) + led(k, [x0 + 22, fy + 0.2, z0 + 11], '#e6b800', (r * 2 + c + 3) % 7);
  }
  for (let i = 0; i < 6; i++) o += k.path([[x + w + 0.1, y + 6, 20 + i * 14], [x + w + 0.1, y + d - 6, 20 + i * 14]], '#aab2bc', 1);
  // 판정 등 3개
  ['#3fae6e', '#e6b800', C.hv].forEach((c, i) => {
    o += k.poly([[x + 6 + i * 10, fy, h - 6], [x + 13 + i * 10, fy, h - 6], [x + 13 + i * 10, fy, h - 1], [x + 6 + i * 10, fy, h - 1]], '#c9ced6', EDGE);
    if (i === 1) o += k.poly([[x + 6 + i * 10, fy + 0.1, h - 6], [x + 13 + i * 10, fy + 0.1, h - 6], [x + 13 + i * 10, fy + 0.1, h - 1], [x + 6 + i * 10, fy + 0.1, h - 1]], c, `class="ls-fade" ${T(0.66, 0.05)}`);
  });
  // 모니터 (팔 · 화면 · 성능 곡선)
  const mz = h + 22, my = y + d - 8;
  o += k.path([[x + w / 2, y + d / 2, h + 4], [x + w / 2, y + d / 2, mz]], '#5f6873', 3);
  o += k.box(x - 4, my, mz, w + 8, 4, 32, M.dark);
  const sy = my + 4.1;
  o += k.poly([[x - 1, sy, mz + 3], [x + w + 1, sy, mz + 3], [x + w + 1, sy, mz + 29], [x - 1, sy, mz + 29]], '#101418');
  o += k.path([[x + 2, sy + 0.1, mz + 6], [x + 2, sy + 0.1, mz + 26]], '#5b6472', 0.8) + k.path([[x + 2, sy + 0.1, mz + 6], [x + w - 2, sy + 0.1, mz + 6]], '#5b6472', 0.8);
  const curve: P3[] = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24; curve.push([x + 3 + t * (w - 6), sy + 0.2, mz + 24 - (0.12 * t + 0.78 * Math.pow(t, 7)) * 17]); }
  o += `<polyline class="ls-draw" pathLength="1" ${T(0.36, 0.24)} points="${k.pts(curve)}" fill="none" stroke="${C.hv}" stroke-width="2.2" stroke-linecap="round"/>`;
  return o;
}

/* ════════ 장면 3: ESS 컨테이너 · PCS · 변압기 · 태양광 · 집 ════════ */

export function essContainer(k: Kit, x: number, y: number, w: number, d: number, h: number) {
  let o = k.box(x, y, 0, w, d, h, M.cont);
  o += corrugated(k, x + 4, x + w - 4, y + d + 0.1, 4, h - 4, 6, '#b8c5d1', '#a2b1bf');
  o += k.box(x, y, h - 3, w, d, 3, ['#eef2f6', '#c3ced9', '#b0bdca']);
  // 공조기 (왼쪽 옆면) — 팬이 돈다
  o += k.box(x + 12, y + d, 40, 32, 9, 30, M.white) + fanGrille(k, [x + 28, y + d + 9.2, 55], 11);
  // 열린 끝면: 랙 3대 · 모듈 · LED · BMS 화면
  const ex = x + w + 0.1;
  o += k.poly([[ex, y + 3, 3], [ex, y + d - 3, 3], [ex, y + d - 3, h - 4], [ex, y + 3, h - 4]], '#22272e');
  for (let r = 0; r < 3; r++) {
    const y0 = y + 6 + r * ((d - 12) / 3), y1 = y0 + (d - 12) / 3 - 3;
    o += k.poly([[ex + 0.1, y0, 6], [ex + 0.1, y1, 6], [ex + 0.1, y1, h - 8], [ex + 0.1, y0, h - 8]], '#3a414c', EDGE);
    for (let m = 0; m < 6; m++) {
      const z0 = 10 + m * ((h - 26) / 6);
      o += k.poly([[ex + 0.2, y0 + 2, z0], [ex + 0.2, y1 - 2, z0], [ex + 0.2, y1 - 2, z0 + 8], [ex + 0.2, y0 + 2, z0 + 8]], '#c9ced6');
      o += k.poly([[ex + 0.3, y0 + 3, z0 + 6], [ex + 0.3, y1 - 6, z0 + 6], [ex + 0.3, y1 - 6, z0 + 7], [ex + 0.3, y0 + 3, z0 + 7]], C.hv);
      o += led(k, [ex + 0.4, y1 - 3.5, z0 + 3], '#3fae6e', (r * 6 + m) % 7);
    }
  }
  // 모서리 주물 (보이는 모서리 6곳)
  for (const [cx, cy, cz] of [[x, y + d - 6, 0], [x + w - 6, y + d - 6, 0], [x + w - 6, y, 0], [x, y + d - 6, h - 6], [x + w - 6, y + d - 6, h - 6], [x + w - 6, y, h - 6]]) o += k.box(cx, cy, cz, 6, 6, 6, M.dark);
  // 열린 문 + 잠금대 2개 + 손잡이
  const door: P3[] = [[x + w, y + d, 2], [x + w, y + d, h - 2], [x + w + 30, y + d + 24, h - 2], [x + w + 30, y + d + 24, 2]];
  o += k.poly(door, '#aebccb', EDGE);
  for (const t of [0.3, 0.7]) o += k.path([[x + w + 30 * t, y + d + 24 * t, 4], [x + w + 30 * t, y + d + 24 * t, h - 4]], '#7f8d9b', 1.8) + k.path([[x + w + 30 * t, y + d + 24 * t, 36], [x + w + 30 * t + 4, y + d + 24 * t + 3, 36]], '#5f6873', 2);
  o += warnSign(k, x + w - 40, y + d + 0.3, h - 22, 10);
  return o;
}

/* 전력 변환 장치(PCS) · 변압기 */
export function pcs(k: Kit, x: number, y: number) {
  let o = k.box(x - 2, y - 2, 0, 44, 32, 3, M.steelD) + k.box(x, y, 3, 40, 28, 60, M.white);
  const fy = y + 28.1;
  for (let i = 0; i < 5; i++) o += k.path([[x + 4, fy, 10 + i * 4], [x + 18, fy, 10 + i * 4]], '#aab2bc', 1);
  o += k.poly([[x + 22, fy, 40], [x + 36, fy, 40], [x + 36, fy, 54], [x + 22, fy, 54]], '#1d222a') + led(k, [x + 29, fy + 0.1, 47], '#3fae6e', 1, 'ls-blink-on');
  o += k.path([[x + 20, fy, 6], [x + 20, fy, 60]], '#c9ced6', 0.8);
  // 변압기 (방열판 · 부싱)
  const tx = x + 50;
  o += k.box(tx, y, 0, 34, 28, 38, M.steelD);
  for (let i = 0; i < 6; i++) o += k.box(tx + 3 + i * 5, y + 28, 4, 2, 5, 30, M.steel);
  for (const bx of [tx + 8, tx + 17, tx + 26]) o += k.cyl(bx, y + 14, 38, 10, 2.4, '#c9a65a', '#e8cf8f');
  o += warnSign(k, tx + 2, y + 33.2, 22, 8);
  return o;
}

/* 태양광 패널 한 장 (경사, 테두리 · 셀 격자) + 가대 */
export function solarPanel(k: Kit, x: number, y: number) {
  let o = '';
  for (const lx of [x + 6, x + 64]) o += k.path([[lx, y + 4, 0], [lx, y + 4, 40]], '#8a939f', 2.2) + k.path([[lx, y + 46, 0], [lx, y + 46, 16]], '#8a939f', 2.2) + k.path([[lx, y + 4, 0], [lx, y + 46, 16]], '#9aa3ae', 1.4);
  o += k.poly([[x, y, 42], [x + 70, y, 42], [x + 70, y + 52, 15], [x, y + 52, 15]], '#d2d8df', EDGE);
  o += k.poly([[x + 1.5, y + 1.5, 41.2], [x + 68.5, y + 1.5, 41.2], [x + 68.5, y + 50.5, 15.8], [x + 1.5, y + 50.5, 15.8]], '#1f3b6e');
  for (let i = 1; i < 6; i++) { const t = i / 6; o += k.line([[x + 1.5, y + 1.5 + 49 * t, 41.2 - 25.4 * t], [x + 68.5, y + 1.5 + 49 * t, 41.2 - 25.4 * t]], '#8fb0e0', 0.6, 'opacity=".75"'); }
  for (let i = 1; i < 10; i++) o += k.line([[x + 1.5 + 6.7 * i, y + 1.5, 41.2], [x + 1.5 + 6.7 * i, y + 50.5, 15.8]], '#8fb0e0', 0.6, 'opacity=".75"');
  o += k.poly([[x + 6, y + 3, 41], [x + 20, y + 3, 41], [x + 8, y + 30, 26], [x + 2, y + 30, 26]], '#ffffff', 'opacity=".12"');
  return o;
}

/* 집: 벽 · 박공지붕(기와 줄) · 창(밤에 불) · 문 */
export function house(k: Kit, x: number, y: number) {
  let o = k.box(x, y, 0, 72, 62, 44, M.white);
  o += k.poly([[x + 72, y, 44], [x + 72, y + 62, 44], [x + 72, y + 31, 70]], '#e3e7ec', EDGE);
  o += k.poly([[x - 3, y + 65, 42], [x + 75, y + 65, 42], [x + 75, y + 31, 71], [x - 3, y + 31, 71]], '#5b6472', EDGE);
  for (let i = 1; i < 5; i++) { const t = i / 5; o += k.line([[x - 3, y + 65 - 34 * t, 42 + 29 * t], [x + 75, y + 65 - 34 * t, 42 + 29 * t]], '#48505b', 0.9); }
  const fy = y + 62.1;
  o += k.poly([[x + 12, fy, 16], [x + 32, fy, 16], [x + 32, fy, 32], [x + 12, fy, 32]], '#dfe3e8', EDGE);
  o += k.poly([[x + 12, fy + 0.1, 16], [x + 32, fy + 0.1, 16], [x + 32, fy + 0.1, 32], [x + 12, fy + 0.1, 32]], '#f3c96b', 'class="ls-window"');
  o += k.path([[x + 22, fy + 0.2, 16], [x + 22, fy + 0.2, 32]], '#8a939f', 1) + k.path([[x + 12, fy + 0.2, 24], [x + 32, fy + 0.2, 24]], '#8a939f', 1);
  o += k.poly([[x + 46, fy, 0], [x + 60, fy, 0], [x + 60, fy, 30], [x + 46, fy, 30]], '#c9a37a', EDGE);
  return o;
}

/* ════════ 장면 4: 해체 작업대 · 갠트리 크레인 · 방전기 · 모듈 상자 ════════ */

export function workbench(k: Kit, x: number, y: number, w: number, d: number, z: number) {
  let o = k.poly([[x - 16, y - 16, 0.2], [x + w + 16, y - 16, 0.2], [x + w + 16, y + d + 16, 0.2], [x - 16, y + d + 16, 0.2]], '#3a414c');
  o += k.poly([[x - 16, y + d + 12, 0.3], [x + w + 16, y + d + 12, 0.3], [x + w + 16, y + d + 16, 0.3], [x - 16, y + d + 16, 0.3]], 'url(#ls-hatch)');
  for (const [lx, ly] of [[x + 4, y + 4], [x + w - 12, y + 4], [x + 4, y + d - 12], [x + w - 12, y + d - 12]]) o += k.box(lx, ly, 0, 8, 8, z - 6, M.steelD);
  o += k.box(x, y, z - 6, w, d, 6, M.machL);
  for (let i = 1; i < 6; i++) o += k.line([[x + 2, y + (d * i) / 6, z + 0.1], [x + w - 2, y + (d * i) / 6, z + 0.1]], '#4a515c', 1);
  return o;
}

/* 갠트리 크레인: A자 다리(캐스터) · I빔 · 트롤리 · 호이스트 · 체인 · 훅 블록 · 스프레더.
   들어 올릴 물체의 윗면 중심(hx, hy, top)과 옮길 거리(dx: x 방향), 들기 높이(lift), 내릴 깊이(drop)를 받아
   CSS 변수로 움직임을 맞춘다. 체인 길이 비율도 여기서 계산한다. */
export function gantry(k: Kit, o: { x0: number; x1: number; y: number; zBeam: number; hx: number; hy: number; top: number; dx: number; lift: number; drop: number; load: string; up?: number }) {
  const { x0, x1, y, zBeam, hx, hy, top, dx, lift, drop } = o;
  const zHoist = zBeam - 14, zBlockTop = top + 16;      // 호이스트 아래 · 훅 블록 위
  const L0 = zHoist - zBlockTop, up = o.up ?? L0 - 6;    // 체인 길이(내려간 상태), 올려 둔 높이
  const mx = dx * K, my = dx * 0.5;
  const vars = `--mx:${f(mx)}px;--my:${f(my)}px;--lift:${lift}px;--drop:${drop}px;--up:${f(up)}px;--s0:${((L0 - up) / L0).toFixed(3)};--s1:${((L0 - lift) / L0).toFixed(3)};--s2:${((L0 + drop) / L0).toFixed(3)}`;
  const leg = (lx: number) => k.path([[lx - 16, y, 0], [lx, y, zBeam]], '#c2922c', 4) + k.path([[lx + 16, y, 0], [lx, y, zBeam]], '#d6a53a', 4) + k.path([[lx - 10, y, zBeam * 0.35], [lx + 10, y, zBeam * 0.35]], '#c2922c', 2.4) + caster(k, lx - 16, y) + caster(k, lx + 16, y);
  const back = leg(x0);
  const beam = k.box(x0 - 6, y - 4, zBeam, x1 - x0 + 12, 8, 9, M.yel) + k.path([[x0 - 6, y + 4.1, zBeam + 4.5], [x1 + 6, y + 4.1, zBeam + 4.5]], '#b8862a', 1.2) + boltRow(k, [x0, y + 4.2, zBeam + 1.5], [x1, y + 4.2, zBeam + 1.5], 8, 0.8);
  // 트롤리 + 호이스트 + 체인 (트롤리와 함께 움직임, 체인은 늘고 줄어듦)
  const [cx0, cy0] = k.P([hx, hy, zHoist]), [cx1, cy1] = k.P([hx, hy, zBlockTop]);
  const trolley = `<g class="ls-trolley" style="${vars}" data-chk="trolley">`
    + k.box(hx - 10, y - 7, zBeam + 9, 20, 14, 5, M.steelD) + k.disc('y', [hx - 6, y + 7.1, zBeam + 11], 2.5, '#1d2128') + k.disc('y', [hx + 6, y + 7.1, zBeam + 11], 2.5, '#1d2128')
    + k.box(hx - 8, hy - 6, zHoist, 16, 12, zBeam - zHoist, M.blue)
    + `<line class="ls-chain" data-chk="chain" x1="${f(cx0)}" y1="${f(cy0)}" x2="${f(cx1)}" y2="${f(cy1)}" stroke="#4b525c" stroke-width="2" stroke-dasharray="2.4 1.6"/>`
    + '</g>';
  // 훅 블록 + 스프레더 + 두 줄 + 짐(load) — 같이 움직임
  const sp = k.box(hx - 4, hy - 4, zBlockTop - 6, 8, 8, 6, M.yel) + k.path([[hx, hy, zBlockTop - 6], [hx, hy, top + 10]], '#4b525c', 1.6)
    + k.box(hx - 20, hy - 2, top + 8, 40, 4, 3, M.steelD) + k.path([[hx - 18, hy, top + 8], [hx - 18, hy, top]], '#4b525c', 1.4) + k.path([[hx + 18, hy, top + 8], [hx + 18, hy, top]], '#4b525c', 1.4);
  const [bx, by] = k.P([hx, hy, zBlockTop]);
  const block = `<g class="ls-hookblk" style="${vars}">${sp}<circle data-chk="blocktop" cx="${f(bx)}" cy="${f(by)}" r=".5" fill="none"/></g>`;
  const loadG = `<g class="ls-mod" style="${vars}" data-chk="load">${o.load}</g>`;
  const front = leg(x1);
  return { back, beam, trolley, block, load: loadG, front };
}

/* 방전기 카트: 몸체 · 화면(전압 막대가 줄어듦) · 캐스터 */
export function discharger(k: Kit, x: number, y: number) {
  let o = '';
  for (const [cx, cy] of [[x + 3, y + 3], [x + 33, y + 3], [x + 3, y + 25], [x + 33, y + 25]]) o += caster(k, cx, cy);
  o += k.box(x, y, 8, 36, 28, 48, M.white) + k.box(x - 1, y - 1, 56, 38, 30, 3, M.dark);
  const fy = y + 28.1;
  o += k.poly([[x + 5, fy, 34], [x + 31, fy, 34], [x + 31, fy, 50], [x + 5, fy, 50]], '#1d222a');
  o += k.poly([[x + 7, fy + 0.1, 38], [x + 29, fy + 0.1, 38], [x + 29, fy + 0.1, 45], [x + 7, fy + 0.1, 45]], '#2f9e6e', `class="ls-drain" ${T(0.02, 0.16)}`);
  o += warnSign(k, x + 6, fy, 14, 9) + led(k, [x + 27, fy, 20], C.hv, 0, 'ls-blink-on');
  return o;
}

/* 모듈 상자: 테두리 · 세로 리브 · 손잡이 구멍 · 안쪽 */
export function crate(k: Kit, x: number, y: number, w: number, d: number, h: number) {
  // 속이 빈 상자: 뒤(바닥 · 뒷벽 · 왼벽)와 앞(오른벽 · 앞벽 · 리브 · 손잡이)을 나눠, 사이에 짐을 그릴 수 있게 한다
  const t = 2.4, C3: [string, string, string] = ['#4b78b8', '#335f9e', '#2a4f86'];
  let back = k.poly([[x, y, 0.2], [x + w, y, 0.2], [x + w, y + d, 0.2], [x, y + d, 0.2]], '#14233b');
  back += k.box(x, y, 0, w, t, h, C3) + k.box(x, y, 0, t, d, h, C3);
  back += k.poly([[x + t, y + t, 0.4], [x + w - t, y + t, 0.4], [x + w - t, y + d - t, 0.4], [x + t, y + d - t, 0.4]], '#1b2d4a');
  let front = k.box(x + w - t, y, 0, t, d, h, C3) + k.box(x, y + d - t, 0, w, t, h, C3);
  for (let i = 1; i < 6; i++) front += k.path([[x + (w * i) / 6, y + d + 0.1, 3], [x + (w * i) / 6, y + d + 0.1, h - 5]], '#2a4f86', 1.4);
  front += k.poly([[x + w * 0.38, y + d + 0.15, h - 9], [x + w * 0.62, y + d + 0.15, h - 9], [x + w * 0.62, y + d + 0.15, h - 5], [x + w * 0.38, y + d + 0.15, h - 5]], '#1d2f4f');
  return { back, front };
}

/* ════════ 장면 6: 습식 제련 ════════ */

/* 침출 반응조: 다리 · 몸통 · 접시형 위뚜껑 · 교반기(모터 · 감속기) · 노즐 · 들여다보는 창 · 사다리 */
export function reactor(k: Kit, x: number, y: number, r: number, h: number, i: number) {
  let o = '';
  for (const [lx, ly] of [[x - r * 0.7, y - r * 0.7], [x + r * 0.7 - 5, y - r * 0.7]]) o += column(k, lx, ly, 0, 22, 5);
  o += k.cone(x, y, 16, r * 0.5, 24, r, 'url(#ls-cyl)') + k.cyl(x, y, 24, h, r, 'url(#ls-cyl)', '#e3e7ec');
  for (const zz of [24 + h * 0.33, 24 + h * 0.66]) { const band: P3[] = []; for (let j = 0; j <= 16; j++) { const t = -Math.PI / 4 + (Math.PI * j) / 16; band.push([x + r * Math.cos(t), y + r * Math.sin(t), zz]); } o += k.path(band, '#9aa3ae', 1.2); }
  for (const [lx, ly] of [[x - r * 0.7, y + r * 0.7 - 5], [x + r * 0.7 - 5, y + r * 0.7 - 5]]) o += column(k, lx, ly, 0, 22, 5);
  o += k.cyl(x, y, 24 + h, 4, r * 0.92, '#d2d8df', '#eef1f4');
  o += k.box(x - 7, y - 7, 28 + h, 14, 14, 10, M.blue) + k.cyl(x, y, 38 + h, 12, 5, 'url(#ls-cyl-b)', '#4f75b3');
  const [tx, ty] = k.P([x, y, 50 + h]);
  o += `<ellipse class="ls-flow" cx="${f(tx)}" cy="${f(ty)}" rx="${f(5 * Math.SQRT2 * K)}" ry="${f(5 * Math.SQRT1_2)}" fill="none" stroke="#a9c0e6" stroke-width="1.6" style="stroke-dasharray:3 3"/>`;
  for (const nx of [x - r * 0.5, x + r * 0.3]) o += k.cyl(nx, y + r * 0.3, 27 + h, 6, 3, '#c9ced6', '#e3e7ec');
  // 창: 액체 색이 검정 → 청록으로
  const [wx, wyb] = k.P([x + r * 0.42, y + r * 0.92, 32]), [, wyt] = k.P([x + r * 0.42, y + r * 0.92, 18 + h]);
  o += `<rect x="${f(wx - 5)}" y="${f(wyt)}" width="10" height="${f(wyb - wyt)}" rx="3" fill="#2a2e33" stroke="#5b6472" stroke-width="1.2"/>`;
  o += `<rect class="ls-fade" ${T(0.1 + i * 0.08, 0.2)} x="${f(wx - 4)}" y="${f(wyt + 2)}" width="8" height="${f(wyb - wyt - 4)}" rx="2.5" fill="#3e8f7a"/>`;
  o += `<circle class="ls-bubble" cx="${f(wx)}" cy="${f(wyb - 6)}" r="1.8" fill="#fff" style="--i:${i * 2}"/><circle class="ls-bubble" cx="${f(wx - 1.5)}" cy="${f(wyb - 6)}" r="1.3" fill="#fff" style="--i:${i * 2 + 1}"/>`;
  o += ladder(k, x - r * 0.9, y + r * 0.45, 0, 24 + h, 7);
  return o;
}

/* 필터 프레스: 끝판 2개 · 레일 · 여과판 여러 장 · 유압 실린더 · 받이 판 */
export function filterPress(k: Kit, x: number, y: number) {
  let o = k.box(x - 4, y - 4, 0, 118, 44, 3, M.steelD) + k.box(x + 4, y + 26, 3, 100, 10, 4, ['#c9ced6', '#8a939f', '#77808c']);
  o += k.box(x, y, 3, 12, 36, 40, M.blue);
  for (let i = 0; i < 12; i++) o += k.box(x + 14 + i * 6, y + 3, 6, 5, 30, 32, i % 2 ? ['#d9dee4', '#a9b1bb', '#98a0ab'] : ['#e7eaee', '#b9c1ca', '#a8b0ba']);
  o += k.box(x + 88, y, 3, 12, 36, 40, M.blue) + k.cylH('x', [x + 100, y + 18, 24], 12, 5, 'url(#ls-pipe)', '#d2d8df');
  o += k.path([[x, y + 2, 43], [x + 100, y + 2, 43]], '#5f6873', 3) + k.path([[x, y + 34, 43], [x + 100, y + 34, 43]], '#5f6873', 3);
  return o;
}

/* 혼합 침강조 (용매 추출 한 단): 혼합칸(교반 모터) + 침강칸(두 층 색) */
export function mixerSettler(k: Kit, x: number, y: number, color: string, i: number) {
  let o = k.box(x, y, 0, 18, 30, 26, M.steel) + k.box(x + 18, y, 0, 40, 30, 22, M.steel);
  o += k.poly([[x + 20, y + 2, 22.1], [x + 56, y + 2, 22.1], [x + 56, y + 28, 22.1], [x + 20, y + 28, 22.1]], '#cfe3ef');
  o += k.poly([[x + 20, y + 2, 22.2], [x + 56, y + 2, 22.2], [x + 56, y + 28, 22.2], [x + 20, y + 28, 22.2]], color, `class="ls-fade" ${T(0.3 + i * 0.07, 0.1)}`);
  o += k.cyl(x + 9, y + 15, 26, 8, 4, 'url(#ls-cyl-b)', '#4f75b3');
  const [mx, my] = k.P([x + 9, y + 15, 34]);
  o += `<ellipse class="ls-flow" cx="${f(mx)}" cy="${f(my)}" rx="${f(4 * Math.SQRT2 * K)}" ry="${f(4 * Math.SQRT1_2)}" fill="none" stroke="#a9c0e6" stroke-width="1.4" style="stroke-dasharray:2.5 2.5"/>`;
  return o;
}

/* 결정기: 원통 + 원뿔 바닥 + 다리 + 증기 재킷 줄 */
export function crystallizer(k: Kit, x: number, y: number) {
  const r = 24, h = 64, legs = r - 6;
  let o = '';
  for (const [lx, ly] of [[x - legs, y - legs], [x + legs - 5, y - legs]]) o += column(k, lx, ly, 0, 30, 5);
  o += k.cone(x, y, 14, 5, 34, r, 'url(#ls-cyl)') + k.cyl(x, y, 34, h, r, 'url(#ls-cyl)', '#e3e7ec');
  // 가열 재킷 띠 · 맨 위 증기관
  for (const zz of [46, 62, 78]) { const band: P3[] = []; for (let j = 0; j <= 16; j++) { const t = -Math.PI / 4 + (Math.PI * j) / 16; band.push([x + r * Math.cos(t), y + r * Math.sin(t), zz]); } o += k.path(band, '#c55410', 1.2, 'opacity=".55"'); }
  o += k.cyl(x, y, 34 + h, 10, 5, 'url(#ls-cyl)', '#d2d8df');
  for (const [lx, ly] of [[x - legs, y + legs - 5], [x + legs - 5, y + legs - 5]]) o += column(k, lx, ly, 0, 30, 5);
  return o;
}
export function crystalTray(k: Kit, x: number, y: number, color: string, i: number) {
  const o = k.cyl(x, y, 0, 6, 20, '#d2d8df', '#eef1f4');
  const [cx, cy] = k.P([x, y, 6]);
  let cr = '';
  [[-13, 0, 9], [0, -4, 12], [13, 0, 9], [-6, -10, 8], [6, -10, 8], [0, -17, 8]].forEach(([dx, dy, r]) => {
    cr += `<polygon points="${f(cx + dx)},${f(cy + dy - r)} ${f(cx + dx + r * 0.75)},${f(cy + dy)} ${f(cx + dx)},${f(cy + dy + r * 0.6)} ${f(cx + dx - r * 0.75)},${f(cy + dy)}" fill="${color}" stroke="${color === '#f4f6f8' ? '#9aa3ae' : '#ffffff'}" stroke-width="1"/>`;
  });
  return o + `<g class="ls-grow" ${T(0.55 + i * 0.07, 0.12)}>${cr}</g>`;
}

/* ════════ 장면 7: 소성로 · 셀 라인 ════════ */

/* 롤러 하스 소성로: 긴 몸체 · 히터 창(빛남) · 굴뚝 · 입출구 */
export function kiln(k: Kit, x: number, y: number, w: number) {
  let o = k.box(x, y, 0, w, 40, 8, M.steelD) + k.box(x, y, 8, w, 40, 36, ['#d9dee4', '#aab2bc', '#97a0ab']);
  const fy = y + 40.1;
  for (let i = 0; i < 6; i++) {
    const x0 = x + 8 + (i * (w - 16)) / 6, x1 = x0 + (w - 16) / 6 - 6;
    o += k.poly([[x0, fy, 18], [x1, fy, 18], [x1, fy, 34], [x0, fy, 34]], '#3a2a22', EDGE);
    o += k.poly([[x0 + 2, fy + 0.1, 20], [x1 - 2, fy + 0.1, 20], [x1 - 2, fy + 0.1, 32], [x0 + 2, fy + 0.1, 32]], '#f08a45', `class="ls-glow" style="opacity:.8"`);
  }
  for (const cx of [x + w * 0.3, x + w * 0.7]) o += k.cyl(cx, y + 20, 44, 26, 4, 'url(#ls-cyl)', '#c9ced6');
  o += k.poly([[x + w + 0.1, y + 10, 10], [x + w + 0.1, y + 30, 10], [x + w + 0.1, y + 30, 22], [x + w + 0.1, y + 10, 22]], '#1d222a');
  return o;
}

/* 롤러 컨베이어(수평): 받침 · 롤러 여러 개 */
export function rollerLine(k: Kit, x: number, y: number, w: number, d: number, z: number) {
  let o = '';
  for (const lx of [x + 4, x + w - 8]) o += k.box(lx, y + 2, 0, 4, 4, z - 3, M.steelD) + k.box(lx, y + d - 6, 0, 4, 4, z - 3, M.steelD);
  o += k.box(x, y, z - 4, w, 3, 4, M.steelD);
  for (let rx = x + 4; rx < x + w - 2; rx += 9) o += roller(k, [rx, y + 2, z], d - 4, 2.6);
  o += k.box(x, y + d - 3, z - 4, w, 3, 4, M.steelD);
  return o;
}
