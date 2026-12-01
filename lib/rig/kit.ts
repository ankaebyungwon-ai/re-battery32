/*
 * rig/kit.ts — 장치 그리기의 바탕: 등각 투영 도구 + 재질(색)
 *
 * 장치는 세 층으로 만든다.
 *   1 부품   rig/parts.ts       볼트 · H빔 기둥 · 난간 · 배관 · 플랜지 · 모터 · 롤러 · 경고 표지 · 계단 …
 *   2 묶음   rig/assemblies.ts  부품을 모아 파쇄기 · 호퍼 · 컨베이어 · 받침대 · 선별기 · 집진기 …
 *   3 전체   rig/devices.ts     묶음을 배치해 파쇄 · 분리 라인 같은 장치 하나
 * 모든 층이 같은 kit(같은 좌표계)에 그리므로, 위치만 넘기면 서로 맞물린다.
 * 화면에서 앞에 있는 것을 나중에 그린다(화가 알고리즘): x + y 가 클수록, z 가 높을수록 앞.
 */
import { createIso, type Faces } from '../iso';

export const K = Math.cos(Math.PI / 6);
export type P3 = [number, number, number];
export type { Faces };
export const f = (v: number) => v.toFixed(1);
export const EDGE = 'class="iso-e"';
/* 한 번만 일어나는 움직임: 장면 길이(--d)의 t 지점에서 시작해 len 동안 */
export const T = (t: number, len: number, extra = '') => `style="--t:${t};--len:${len};${extra}"`;

/* ── 재질 [윗면, 왼쪽 면, 오른쪽 면] — 빛은 왼쪽 위 ── */
export const M = {
  steel: ['#e7eaee', '#bfc6cf', '#a8b0ba'] as Faces,
  steelD: ['#9aa3ae', '#6f7884', '#5f6873'] as Faces,
  galv: ['#d6dbe1', '#aab2bc', '#97a0ab'] as Faces,          // 아연도금 (기둥 · 덮개)
  mach: ['#5d6674', '#3f4652', '#30363f'] as Faces,           // 기계 몸체 (짙은 회색 도장)
  machL: ['#7b8491', '#59616d', '#4a515c'] as Faces,
  yel: ['#f0c45a', '#d6a53a', '#c2922c'] as Faces,            // 안전 노랑 도장
  blue: ['#5f86c4', '#3c63a0', '#30528a'] as Faces,           // 모터 · 기어박스 도장
  white: ['#ffffff', '#e3e7ec', '#d2d8df'] as Faces,
  rubber: ['#2b313b', '#1d222a', '#151a20'] as Faces,
  wood: ['#dcc09a', '#bb9868', '#a38253'] as Faces,
  cont: ['#e2e8ee', '#aebccb', '#98a7b6'] as Faces,
  dark: ['#3a414c', '#262b33', '#1d2128'] as Faces,
  glass: ['rgba(236,242,248,.5)', 'rgba(200,212,224,.45)', 'rgba(184,198,212,.45)'] as Faces,
  body: ['rgba(250,251,252,.72)', 'rgba(222,227,233,.62)', 'rgba(205,212,220,.62)'] as Faces,
  module: ['#e4e8ec', '#b9c1ca', '#c9d0d8'] as Faces,
  hv: ['#f08a45', '#c55410', '#a8460c'] as Faces,
  bag: ['#f6f4ee', '#dcd8cc', '#cbc6b8'] as Faces,             // 톤백(폴리프로필렌)
  copper: ['#e0a57e', '#c8794a', '#a9623a'] as Faces,
};
export const C = { yel: '#e3b23c', hv: '#d9611a', bm: '#1c1f24', ink: '#111214' };
export const CRYSTAL = { ni: '#2f9e6e', co: '#b8325a', mn: '#e7c3cc', li: '#f4f6f8' };

/* 원기둥 · 배관에 쓰는 금속 그라데이션 (장면 defs 에 한 번) */
export const RIG_DEFS =
  '<linearGradient id="ls-cyl" x1="0" x2="1"><stop offset="0" stop-color="#d9dee4"/><stop offset=".35" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa3ae"/></linearGradient>'
  + '<linearGradient id="ls-cyl-d" x1="0" x2="1"><stop offset="0" stop-color="#6f7884"/><stop offset=".35" stop-color="#8a939f"/><stop offset="1" stop-color="#3f4652"/></linearGradient>'
  + '<linearGradient id="ls-cyl-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa2da"/><stop offset=".4" stop-color="#4f75b3"/><stop offset="1" stop-color="#2c4a7c"/></linearGradient>'
  + '<linearGradient id="ls-pipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset=".5" stop-color="#c3cad3"/><stop offset="1" stop-color="#8a939f"/></linearGradient>'
  + '<radialGradient id="ls-floor-g"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'
  + '<mask id="ls-floor" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#ls-floor-g)"/></mask>'
  + '<pattern id="ls-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f0c45a"/><rect width="4" height="8" fill="#1d2128"/></pattern>';

/* 2D 볼록 껍질 (가로 원기둥의 옆모습을 만들 때) */
function hull(p: [number, number][]) {
  const a = [...p].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cross = (o: number[], u: number[], v: number[]) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of a) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...a].reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

/* ── kit: 장면(또는 장치) 하나마다 새로 만든다 — 화면 범위를 따로 재려고 ── */
export function kit() {
  const I = createIso();
  const { pr, face, box, line } = I;
  const P = (p: P3) => pr(...p);
  const pts = (a: P3[]) => a.map((p) => P(p).map(f).join(',')).join(' ');
  const poly = (a: P3[], fill: string, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
  const rx = (r: number) => r * Math.SQRT2 * K, ry = (r: number) => r * Math.SQRT1_2;
  const path = (a: P3[], stroke: string, w: number, extra = '') => `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  /* 세로 원기둥 */
  const cyl = (x: number, y: number, z: number, h: number, r: number, side: string, top: string, extra = '') => {
    for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { P([x + dx, y + dy, z]); P([x + dx, y + dy, z + h]); }
    const [bx, by] = P([x, y, z]), [tx, ty] = P([x, y, z + h]), a = rx(r), b = ry(r);
    return `<path d="M${f(tx - a)} ${f(ty)} L${f(bx - a)} ${f(by)} A${f(a)} ${f(b)} 0 0 0 ${f(bx + a)} ${f(by)} L${f(tx + a)} ${f(ty)} Z" fill="${side}" ${EDGE} ${extra}/>`
      + `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(a)}" ry="${f(b)}" fill="${top}" ${EDGE}/>`;
  };
  /* 원뿔대 */
  const cone = (x: number, y: number, z0: number, r0: number, z1: number, r1: number, side: string) => {
    const [bx, by] = P([x, y, z0]), [tx, ty] = P([x, y, z1]);
    for (const [dx, dy] of [[-r1, 0], [r1, 0], [0, r1], [-r0, 0], [r0, 0]]) { P([x + dx, y + dy, z1]); P([x + dx, y + dy, z0]); }
    return `<path d="M${f(tx - rx(r1))} ${f(ty)} L${f(bx - rx(r0))} ${f(by)} A${f(rx(r0))} ${f(ry(r0))} 0 0 0 ${f(bx + rx(r0))} ${f(by)} L${f(tx + rx(r1))} ${f(ty)} Z" fill="${side}" ${EDGE}/>`;
  };
  /* 축이 x 또는 y 인 원 위의 점들 */
  const ring = (axis: 'x' | 'y', c: P3, r: number, n = 28): P3[] => {
    const o: P3[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      o.push(axis === 'x' ? [c[0], c[1] + r * Math.cos(t), c[2] + r * Math.sin(t)] : [c[0] + r * Math.cos(t), c[1], c[2] + r * Math.sin(t)]);
    }
    return o;
  };
  /* 가로 원기둥 (모터 · 롤러 · 배관): 축 방향 axis, 시작 a → 끝 b(보이는 끝). 옆면은 두 끝 원의 볼록 껍질 */
  const cylH = (axis: 'x' | 'y', a: P3, len: number, r: number, side: string, end: string, extra = '') => {
    const b: P3 = axis === 'x' ? [a[0] + len, a[1], a[2]] : [a[0], a[1] + len, a[2]];
    const ra = ring(axis, a, r), rb = ring(axis, b, r);
    const h = hull([...ra, ...rb].map((p) => P(p)));
    return `<polygon points="${h.map((p) => p.map(f).join(',')).join(' ')}" fill="${side}" ${EDGE} ${extra}/>` + poly(rb, end, EDGE);
  };
  /* 축이 x/y 인 원판 (바퀴 · 축 끝 · 플랜지) */
  const disc = (axis: 'x' | 'y', c: P3, r: number, fill: string, extra = '') => poly(ring(axis, c, r), fill, extra);
  /* 처진 곡선(케이블) */
  const sag = (a: P3, b: P3, drop: number, n = 18): P3[] => {
    const o: P3[] = [];
    for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(Math.PI * t) * drop]); }
    return o;
  };
  /* 바닥: 옅은 판 + 격자 */
  /* 바닥: 옅은 판 + 격자. 가장자리는 마스크로 흐리게 하고, 장면 크기를 잴 때는 빼서 장치가 화면을 채우게 한다 */
  const ground = (x0: number, y0: number, x1: number, y1: number) => {
    I.hide(true);
    let o = poly([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], '#eceef1');
    for (let x = x0 + 40; x < x1; x += 40) o += line([[x, y0, 0.1], [x, y1, 0.1]], '#ffffff', 1, 'opacity=".9"');
    for (let y = y0 + 40; y < y1; y += 40) o += line([[x0, y, 0.1], [x1, y, 0.1]], '#ffffff', 1, 'opacity=".9"');
    I.hide(false);
    return `<g mask="url(#ls-floor)">${o}</g>`;
  };
  /* 다른 데서 그린 배터리팩(#ls-pack)을 (x, y, z) 에 s 배로 — 등각 투영은 선형이라 그대로 맞는다 */
  const pack = (x: number, y: number, z: number, s: number, extra = '') => {
    for (const [a, b, c] of [[0, 0, 0], [600, 0, 0], [0, 372, 0], [600, 372, 0], [540, 0, 130]]) P([x + a * s, y + b * s, z + c * s]);
    const [px, py] = P([x, y, z]);
    return `<use href="#ls-pack" transform="translate(${f(px)} ${f(py)}) scale(${s})" ${extra}/>`;
  };
  return { I, P, pr, face, box, line, poly, pts, path, cyl, cone, ring, cylH, disc, sag, ground, pack };
}
export type Kit = ReturnType<typeof kit>;

/* ── 꼬리표(글자)와 장면 배치 ── */
export interface Label {
  p: P3; text: string;
  chip?: boolean; hi?: boolean; stencil?: boolean;
  anchor?: 'start' | 'middle' | 'end'; dx?: number; dy?: number;
  anim?: { cls: string; t: number; len: number };   // 예: { cls: 'ls-fade', t: .5, len: .08 }
}
export interface Built { k: Kit; body: string; labels?: Label[]; under?: string; top?: number }

/* 장면을 800×450 화면에 맞춰 넣는다 (왼쪽 위는 SOH 표시 자리라 조금 비움). 글자는 배율과 상관없이 같은 크기 */
export function place({ k, body, labels = [], under = '', top = 80 }: Built): string {
  const [x0, y0, x1, y1] = k.I.bounds();
  const W = 740, H = 420 - top, sc = Math.min(W / (x1 - x0), H / (y1 - y0), 1.6);
  const tx = 30 + (W - (x1 - x0) * sc) / 2 - x0 * sc, ty = top + (H - (y1 - y0) * sc) / 2 - y0 * sc;
  let lab = '';
  for (const L of labels) {
    const [sx, sy] = k.P(L.p);
    const X = tx + sx * sc + (L.dx ?? 0), Y = ty + sy * sc + (L.dy ?? 0), anc = L.anchor ?? 'middle';
    const anim = L.anim ? ` ${L.anim.cls}` : '', st = L.anim ? ` ${T(L.anim.t, L.anim.len)}` : '';
    if (L.chip) {
      const w = [...L.text].reduce((a, c) => a + (/[가-힣]/.test(c) ? 13.5 : 7.6), 0) + 18;
      const rx0 = anc === 'middle' ? X - w / 2 : anc === 'start' ? X : X - w;
      lab += `<g class="ls-chip${L.hi ? ' ls-chip-hi' : ''}${anim}"${st}><rect x="${f(rx0)}" y="${f(Y - 15)}" width="${f(w)}" height="24" rx="5"/><text x="${f(rx0 + w / 2)}" y="${f(Y + 2)}" text-anchor="middle">${L.text}</text></g>`;
    } else if (L.stencil) {
      lab += `<text class="ls-stencil${anim}"${st} x="${f(X)}" y="${f(Y)}" text-anchor="middle">${L.text}</text>`;
    } else {
      lab += `<text class="ls-lab${anim}"${st} x="${f(X)}" y="${f(Y)}" text-anchor="${anc}">${L.text}</text>`;
    }
  }
  return `${under}<g transform="translate(${f(tx)} ${f(ty)}) scale(${sc.toFixed(4)})">${body}</g>${lab}`;
}
