/*
 * iso.ts — 등각 투영(30°) 그리기 도구. 서버에서 SVG 문자열을 만든다.
 * (x, y, z) → 화면 ((x − y)·cos30°, (x + y)/2 − z). 빛은 왼쪽 위: 면 색은 [윗면, 왼쪽 면, 오른쪽 면].
 */
const K = Math.cos(Math.PI / 6);
export type P3 = [number, number, number];
export type Faces = [string, string, string];

export function createIso() {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  let hold = false;   // true 인 동안 그린 것은 화면 범위(bounds)에 넣지 않는다 (바닥처럼 가장자리가 흐려지는 것)
  const pr = (x: number, y: number, z: number): [number, number] => {
    const p: [number, number] = [(x - y) * K, (x + y) * 0.5 - z];
    if (hold) return p;
    b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]);
    return p;
  };
  const pts = (a: P3[]) => a.map((p) => pr(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
  const EDGE = 'class="iso-e"';   // 모서리 선 — 모양은 globals.css 의 .iso-e (속성을 매번 쓰면 HTML 이 너무 커짐)
  const face = (a: P3[], fill: string, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: Faces) =>
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c[1], EDGE) +
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c[2], EDGE) +
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c[0], EDGE);
  const line = (a: P3[], stroke: string, width: number, extra = '') =>
    `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const bounds = () => b.slice() as [number, number, number, number];
  const hide = (on: boolean) => { hold = on; };
  return { pr, face, box, line, bounds, hide };
}
