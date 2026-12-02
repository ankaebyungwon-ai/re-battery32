/*
 * rig/parts.ts — 1층: 부품
 * 각 부품은 (kit, 위치, 크기) 를 받아 SVG 문자열을 돌려준다. 부품끼리는 서로를 모른다.
 */
import { type Kit, type P3, M, C, f, EDGE } from './kit';

/* 볼트 머리: 짙은 원 + 밝은 점 */
export function bolt(k: Kit, p: P3, r = 1.5) {
  const [x, y] = k.P(p);
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#3a414c"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.4)}" fill="#c9ced6"/>`;
}
export function boltRow(k: Kit, a: P3, b: P3, n: number, r = 1.4) {
  let o = '';
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); o += bolt(k, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], r); }
  return o;
}

/* H빔 기둥: 기둥 + 플랜지 홈 선 + 베이스판 + 앵커 볼트 4개 */
export function column(k: Kit, x: number, y: number, z: number, h: number, w = 8) {
  let o = k.box(x - 3, y - 3, z, w + 6, w + 6, 2.2, M.steelD);
  for (const [bx, by] of [[x - 1.5, y - 1.5], [x + w + 1.5, y - 1.5], [x - 1.5, y + w + 1.5], [x + w + 1.5, y + w + 1.5]]) o += bolt(k, [bx, by, z + 2.3], 1.1);
  o += k.box(x, y, z + 2.2, w, w, h - 2.2, M.galv);
  o += k.line([[x + w / 2, y + w + 0.1, z + 3], [x + w / 2, y + w + 0.1, z + h - 1]], '#7f8893', 1.6, 'opacity=".6"');
  o += k.line([[x + w + 0.1, y + w / 2, z + 3], [x + w + 0.1, y + w / 2, z + h - 1]], '#6f7884', 1.6, 'opacity=".6"');
  return o;
}

/* X자 가새 (두 기둥 사이) */
export function brace(k: Kit, a: P3, b: P3, h: number) {
  const s = '#8a939f';
  return k.path([[a[0], a[1], a[2] + 4], [b[0], b[1], b[2] + h - 4]], s, 1.6) + k.path([[a[0], a[1], a[2] + h - 4], [b[0], b[1], b[2] + 4]], s, 1.6);
}

/* 격자 바닥판(그레이팅) 무늬 */
export function grating(k: Kit, x: number, y: number, z: number, w: number, d: number, step = 6) {
  let o = '';
  for (let i = x + step; i < x + w; i += step) o += k.line([[i, y + 1, z + 0.1], [i, y + d - 1, z + 0.1]], '#8a939f', 0.6, 'opacity=".55"');
  for (let j = y + step * 2; j < y + d; j += step * 2) o += k.line([[x + 1, j, z + 0.1], [x + w - 1, j, z + 0.1]], '#8a939f', 0.6, 'opacity=".4"');
  return o;
}

/* 안전 난간: 기둥 · 손잡이 · 중간대 · 발판막이(노랑) */
export function railing(k: Kit, a: [number, number], b: [number, number], z: number, h = 32) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 40));
  let o = k.poly([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + 4], [a[0], a[1], z + 4]], '#d6a53a', EDGE);
  for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; o += k.path([[x, y, z], [x, y, z + h]], C.yel, 2.4); }
  o += k.path([[a[0], a[1], z + h], [b[0], b[1], z + h]], C.yel, 2.6) + k.path([[a[0], a[1], z + h / 2], [b[0], b[1], z + h / 2]], C.yel, 2);
  return o;
}

/* 플랜지: 축 방향 원판 + 볼트 6개 */
export function flange(k: Kit, axis: 'x' | 'y', c: P3, r: number) {
  let o = k.disc(axis, c, r, '#b9c1ca', EDGE);
  for (const p of k.ring(axis, c, r * 0.75, 6)) o += bolt(k, p, 0.9);
  return o;
}

/* 배관: 굵은 선 세 겹(그림자 · 몸통 · 반사) + 꺾이는 곳마다 이음쇠 */
export function pipe(k: Kit, pts: P3[], w = 7, tint = '#c9ced6') {
  let o = k.path(pts, '#6f7884', w + 2) + k.path(pts, tint, w) + k.path(pts, '#f7f8fa', w * 0.28, 'opacity=".8"');
  for (const p of pts.slice(1, -1)) { const [x, y] = k.P(p); o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(w * 0.62)}" fill="#9aa3ae" stroke="#5f6873" stroke-width=".8"/>`; }
  return o;
}

/* 전동기: 파란 원통 + 냉각핀 + 팬 덮개(돌아가는 무늬) + 단자함 + 받침 + 축 */
export function motor(k: Kit, a: P3, len: number, r: number, spin = true) {
  let o = k.box(a[0] + 2, a[1] - r * 0.8, a[2] - r - 3, len - 4, r * 1.6, 3, M.steelD);
  o += k.cylH('x', a, len, r, 'url(#ls-cyl-b)', '#4f75b3');
  for (let i = 1; i < 7; i++) o += k.path(k.ring('x', [a[0] + (len * i) / 7, a[1], a[2]], r * 1.01, 20).slice(2, 13), '#2c4a7c', 0.9, 'opacity=".55"');
  const e: P3 = [a[0] + len, a[1], a[2]];
  o += k.disc('x', e, r * 0.78, '#3c63a0', EDGE);
  o += k.path([...k.ring('x', e, r * 0.55, 24), k.ring('x', e, r * 0.55, 24)[0]], '#a9c0e6', 1.6, spin ? 'class="ls-flow" style="stroke-dasharray:3 3"' : '');
  o += k.cylH('x', e, 5, r * 0.18, '#c9ced6', '#e3e7ec');
  o += k.box(a[0] + len * 0.35, a[1] - 4, a[2] + r - 1, 9, 8, 6, M.blue);
  return o;
}

/* 롤러 · 드럼 (축이 y) */
export function roller(k: Kit, a: P3, len: number, r: number) {
  return k.cylH('y', a, len, r, 'url(#ls-pipe)', '#d2d8df');
}

/* 경고 표지 (y = 일정한 면 위의 노란 삼각형) */
export function warnSign(k: Kit, x: number, y: number, z: number, s = 10) {
  return k.poly([[x, y, z], [x + s, y, z], [x + s / 2, y, z + s * 0.9]], '#f0c45a', 'stroke="#1d2128" stroke-width="1"')
    + k.path([[x + s / 2, y, z + s * 0.62], [x + s / 2, y, z + s * 0.3]], '#1d2128', 1.3) + bolt(k, [x + s / 2, y, z + s * 0.16], 0.6);
}

/* 이름판 (y = 일정한 면) */
export function nameplate(k: Kit, x: number, y: number, z: number, w = 14, h = 7) {
  let o = k.poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], '#f4f6f8', 'stroke="#8a939f" stroke-width=".6"');
  for (let i = 1; i < 3; i++) o += k.line([[x + 2, y, z + (h * i) / 3], [x + w - 2, y, z + (h * i) / 3]], '#8a939f', 0.6);
  return o;
}

/* 노랑 · 검정 빗금 띠 (y = 일정한 면) */
export function hatchBand(k: Kit, x0: number, x1: number, y: number, z0: number, z1: number) {
  return k.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], 'url(#ls-hatch)');
}

/* 계단: x 방향으로 오르는 계단 (아래 x0 → 위 x1, 폭 y0–y1, 높이 0 → h) + 양쪽 손잡이 */
export function stairs(k: Kit, x0: number, x1: number, y0: number, y1: number, h: number) {
  const n = Math.round(h / 9);
  let o = '';
  o += k.path([[x0, y0, 0], [x1, y0, h]], '#7f8893', 3);
  for (let i = 0; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = h * ((i + 1) / n); o += k.box(x, y0, z - 2, (x1 - x0) / n + 1, y1 - y0, 2, M.galv); }
  o += k.poly([[x0, y1, 0], [x1, y1, h - 6], [x1, y1, h], [x0, y1, 6]], '#9aa3ae', EDGE);
  for (const y of [y0, y1]) o += k.path([[x0, y, 30], [x1, y, h + 30]], C.yel, 2.4) + k.path([[x0, y, 0], [x0, y, 30]], C.yel, 2.2);
  return o;
}

/* 신호등(적 · 황 · 녹) — 녹색이 깜박인다 */
export function stackLight(k: Kit, x: number, y: number, z: number) {
  let o = k.path([[x, y, z], [x, y, z + 14]], '#5f6873', 2);
  o += `<g class="ls-blink-on">${k.cyl(x, y, z + 14, 5, 3.4, '#3fae6e', '#7fd39f')}</g>` + k.cyl(x, y, z + 19, 5, 3.4, '#e6b800', '#f3d66a', 'opacity=".55"') + k.cyl(x, y, z + 24, 5, 3.4, '#d62f2f', '#f07c7c', 'opacity=".45"');
  return o;
}

/* 코일 스프링 (진동 선별기 받침) */
export function spring(k: Kit, x: number, y: number, z: number, h: number, r = 3) {
  const pts: P3[] = [];
  for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 2 * 4; pts.push([x + r * Math.cos(t), y + r * Math.sin(t), z + (h * i) / 24]); }
  return k.path(pts, '#4b525c', 1.4);
}

/* ── 장면 1–7 에서 더 쓰는 부품 ── */

/* 바퀴: 타이어 · 휠 · 스포크 5개 · 허브 (y = 일정한 면) */
export function tire(k: Kit, c: P3, r: number, rim = true) {
  let o = k.disc('y', c, r, '#1d2128', EDGE);
  if (!rim) return o;
  o += k.disc('y', [c[0], c[1] + 0.3, c[2]], r * 0.62, '#c9ced6', EDGE);
  for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2 + 0.3; o += k.path([[c[0], c[1] + 0.4, c[2]], [c[0] + r * 0.58 * Math.cos(t), c[1] + 0.4, c[2] + r * 0.58 * Math.sin(t)]], '#8a939f', 2.2); }
  return o + k.disc('y', [c[0], c[1] + 0.5, c[2]], r * 0.18, '#5f6873');
}

/* 골판 벽 (y = 일정한 면, x0–x1, z0–z1): 밝고 어두운 띠가 번갈아 */
export function corrugated(k: Kit, x0: number, x1: number, y: number, z0: number, z1: number, step: number, light: string, dark: string) {
  let o = '';
  for (let x = x0, i = 0; x < x1; x += step, i++) o += k.poly([[x, y, z0], [Math.min(x + step, x1), y, z0], [Math.min(x + step, x1), y, z1], [x, y, z1]], i % 2 ? dark : light);
  return o;
}

/* 사다리 (y = 일정한 면) */
export function ladder(k: Kit, x: number, y: number, z0: number, z1: number, w = 8) {
  let o = k.path([[x, y, z0], [x, y, z1]], '#8a939f', 1.8) + k.path([[x + w, y, z0], [x + w, y, z1]], '#8a939f', 1.8);
  for (let z = z0 + 6; z < z1; z += 7) o += k.path([[x, y, z], [x + w, y, z]], '#9aa3ae', 1.4);
  return o;
}

/* 바퀴 달린 다리 끝(캐스터) */
export function caster(k: Kit, x: number, y: number) {
  return k.box(x - 3, y - 3, 6, 6, 6, 2, M.steelD) + k.disc('y', [x, y + 2, 3.2], 3.2, '#1d2128') + k.disc('y', [x, y + 2.3, 3.2], 1.2, '#9aa3ae');
}

/* 원심 펌프: 받침 · 전동기 · 볼류트(달팽이 몸통) · 입출구 */
export function pump(k: Kit, x: number, y: number) {
  let o = k.box(x - 2, y - 6, 0, 40, 14, 4, M.steelD);
  o += motor(k, [x + 12, y, 12], 24, 7, false);
  o += k.cylH('x', [x, y, 12], 12, 9, 'url(#ls-cyl)', '#d2d8df') + k.cyl(x + 6, y, 21, 8, 3, 'url(#ls-cyl)', '#e3e7ec');
  return o;
}

/* 원형 팬 덮개 (y = 일정한 면) — 돌아가는 무늬 */
export function fanGrille(k: Kit, c: P3, r: number) {
  const ring = (rr: number) => { const a = k.ring('y', c, rr, 24); return [...a, a[0]]; };
  let o = k.disc('y', c, r, '#3a414c', EDGE);
  o += k.path(ring(r * 0.8), '#9aa3ae', 1.2) + k.path(ring(r * 0.55), '#9aa3ae', 1.2, 'class="ls-flow" style="stroke-dasharray:4 3"');
  return o + k.disc('y', [c[0], c[1] + 0.2, c[2]], r * 0.18, '#9aa3ae');
}

/* LED 점 (깜박임) — 화면 좌표의 작은 원 */
export function led(k: Kit, p: P3, color: string, i = 0, cls = 'ls-led') {
  const [x, y] = k.P(p);
  return `<circle class="${cls}" style="--i:${i}" cx="${f(x)}" cy="${f(y)}" r="1.5" fill="${color}"/>`;
}
