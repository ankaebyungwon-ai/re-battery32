/*
 * rig/topicDevices.ts — 주제 머리 그림 전용 장치 8개 (홈 순환 애니메이션 7장면과 겹치지 않게)
 *
 * 같은 세 층(부품 → 묶음 → 전체)으로 만들고, 움직임 없이 완성된 모습만 그린다.
 *   safetyBay      06 안전 관리      방전기 · 작업대 위 모듈 · 염수 방전조 · 소화기 · 가스 감지기
 *   robotCell      07 자동화 해체    안전 울타리 · 팩 고정 작업대 · 6축 로봇 팔(너트러너) · 볼트 통
 *   upcycleLab     04 업사이클링     관상로(석영관 · 가열부) · 가스 실린더 · 도가니 · 새 소재 접시
 *   certLab        10 재생원료 인증  분석기(ICP) · 자동 시료 교환기 · 저울 · 시료병 · 도장 찍힌 증명서
 *   lcaSite        11 전과정평가     광산(계단식 채굴장 · 덤프트럭 · 분쇄동 굴뚝) ↔ 재활용 공장(지붕 태양광) · 송전탑
 *   scaleUp        12 기술경제성     실험실 유리기구 → 파일럿 반응조 → 공장 반응조 · 블랙매스 톤백 · 가격 전광판
 *   supplyYard     13 공급망         컨테이너 더미 · 지게차(톤백) · 폐팩 더미(도시 광산) · 랙 창고
 *   passportHub    09 이력관리       QR 라벨 붙은 팩 · 스캐너 · 서버 랙 · 데이터 선
 *   collectionDock 15 수거 · 운송     상하차장에 댄 화물차(위험물 9급 표지) · 핸드 파렛트 트럭 · 밀폐 운송함 · 칸막이 보관함 · 열화상 카메라 · 손상 배터리 격리함
 *   policyGate     16 제도          기둥과 박공의 관청 · 깃대 · 법령 게시판 · 검사 관문(빛 막대) · 초소와 차단기 · 수레에 실린 팩
 * 화면에서 앞에 있는 것을 나중에 그린다(x + y 가 클수록, z 가 높을수록 앞).
 */
import { K, M, C, CRYSTAL, f, EDGE, type Kit, type P3 } from './kit';
import { led, warnSign, stackLight, tire, corrugated, pipe, flange, hatchBand, caster } from './parts';
import { workbench, discharger, reactor, tonBag, pallet, cabinet } from './assemblies';
import type { Device } from './devices';

/* 바닥에 누운 원(위에서 본 원) */
function flat(k: Kit, c: P3, r: number, fill: string, extra = '') {
  const [cx, cy] = k.P(c); k.P([c[0] - r, c[1], c[2]]); k.P([c[0] + r, c[1], c[2]]); k.P([c[0], c[1] + r, c[2]]);
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * Math.SQRT2 * K)}" ry="${f(r * Math.SQRT1_2)}" fill="${fill}" ${extra}/>`;
}
/* 바닥 판 (작업 구역 표시) + 앞쪽 경계 줄무늬 */
function pad(k: Kit, x0: number, y0: number, x1: number, y1: number, fill = '#dfe3e8', hatch = false) {
  let o = k.poly([[x0, y0, 0.2], [x1, y0, 0.2], [x1, y1, 0.2], [x0, y1, 0.2]], fill);
  if (hatch) o += k.poly([[x0, y1 - 4, 0.3], [x1, y1 - 4, 0.3], [x1, y1, 0.3], [x0, y1, 0.3]], 'url(#ls-hatch)');
  return o;
}
/* 실험대: 흰 수납장 + 검은 상판 */
function labBench(k: Kit, x: number, y: number, w: number, d: number, h = 34) {
  let o = k.box(x, y, 0, w, d, h - 3, M.white) + k.box(x - 2, y - 2, h - 3, w + 4, d + 4, 3, M.dark);
  const fy = y + d + 0.1;
  for (let i = 1; i < Math.round(w / 40); i++) o += k.line([[x + (w * i) / Math.round(w / 40), fy, 3], [x + (w * i) / Math.round(w / 40), fy, h - 5]], '#c3cad3', 0.8);
  for (let i = 0; i < Math.round(w / 40); i++) o += k.path([[x + (w * (i + 0.4)) / Math.round(w / 40), fy, h - 9], [x + (w * (i + 0.6)) / Math.round(w / 40), fy, h - 9]], '#8a939f', 1.6);
  return o;
}
/* 소화기 */
function extinguisher(k: Kit, x: number, y: number) {
  return k.cyl(x, y, 0, 20, 4, '#c8312b', '#e0574f') + k.cyl(x, y, 20, 3, 1.6, '#1d2128', '#3a414c')
    + k.path([[x, y, 22], [x + 3, y + 3, 21], [x + 5, y + 5, 12]], '#1d2128', 1.2)
    + k.poly([[x - 2.5, y + 4.1, 8], [x + 2.5, y + 4.1, 8], [x + 2.5, y + 4.1, 14], [x - 2.5, y + 4.1, 14]], '#f4f6f8');
}
/* 유리병 · 비커 */
function jar(k: Kit, x: number, y: number, z: number, h: number, r: number, fill: string, level = 0.55) {
  return k.cyl(x, y, z, h * level, r, fill, fill) + k.cyl(x, y, z, h, r, 'rgba(225,235,245,.45)', 'rgba(240,246,252,.35)');
}
/* 세로 면(y = 일정) 위의 사각형 */
const yRect = (k: Kit, x0: number, x1: number, y: number, z0: number, z1: number, fill: string, extra = '') =>
  k.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], fill, extra);
/* 세로 면(x = 일정) 위의 사각형 */
const xRect = (k: Kit, x: number, y0: number, y1: number, z0: number, z1: number, fill: string, extra = '') =>
  k.poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], fill, extra);

/* ════════ 06 안전 관리 ════════ */
export function safetyBay(k: Kit): Device {
  let o = k.ground(-80, -70, 360, 240);
  o += pad(k, -30, -20, 330, 180, '#dfe3e8', true);
  // 가스 감지기 기둥 (뒤 오른쪽)
  o += k.box(300, -6, 0, 4, 4, 70, M.galv) + k.box(296, -2, 58, 12, 7, 12, M.white) + led(k, [302, 5.2, 66], '#d62f2f', 0, '') + warnSign(k, 302, 5.1, 54, 6);
  // 방전기 → 작업대 위 모듈 (주황 + / 검정 − 리드)
  o += discharger(k, -10, 40);
  o += workbench(k, 60, 30, 110, 70, 30);
  o += k.box(82, 44, 30, 66, 40, 20, M.module);
  for (let i = 1; i < 8; i++) o += k.line([[82 + i * 8.2, 84.1, 32], [82 + i * 8.2, 84.1, 48]], '#9aa3ae', 0.7);
  o += k.box(86, 50, 50, 8, 6, 4, M.hv) + k.box(134, 50, 50, 8, 6, 4, M.dark);
  o += k.path(k.sag([26, 68.2, 40], [90, 53, 54], 18), C.hv, 2.4) + k.path(k.sag([20, 68.2, 40], [138, 53, 54], 26), '#1d2128', 2.4);
  // 염수 방전조: 물 아래 잠긴 모듈
  const tx = 200, ty = 20, tw = 100, td = 76, th = 36;
  o += k.box(tx, ty, 0, tw, td, th, M.galv);
  o += k.poly([[tx + 3, ty + 3, th + 0.1], [tx + tw - 3, ty + 3, th + 0.1], [tx + tw - 3, ty + td - 3, th + 0.1], [tx + 3, ty + td - 3, th + 0.1]], '#2b3f57');
  o += k.poly([[tx + 22, ty + 18, th + 0.2], [tx + 78, ty + 18, th + 0.2], [tx + 78, ty + 52, th + 0.2], [tx + 22, ty + 52, th + 0.2]], '#8fa3b8');
  o += k.poly([[tx + 3, ty + 3, th + 0.3], [tx + tw - 3, ty + 3, th + 0.3], [tx + tw - 3, ty + td - 3, th + 0.3], [tx + 3, ty + td - 3, th + 0.3]], 'rgba(86,156,214,.55)');
  for (const [bx, by, r] of [[tx + 30, ty + 30, 2], [tx + 44, ty + 40, 1.4], [tx + 62, ty + 28, 1.8], [tx + 70, ty + 46, 1.2]]) o += flat(k, [bx, by, th + 0.4], r, 'rgba(255,255,255,.85)');
  o += warnSign(k, tx + 12, ty + td + 0.1, 22, 9) + yRect(k, tx + 40, tx + 80, ty + td + 0.1, 20, 28, '#2f6fb0');
  o += pipe(k, [[tx + tw, ty + 20, 30], [tx + tw + 14, ty + 20, 30], [tx + tw + 14, ty + 20, 0]], 4);
  // 소화기 · 모래통 (앞)
  o += extinguisher(k, 196, 150) + extinguisher(k, 210, 150);
  o += k.cyl(236, 150, 0, 14, 7, '#c8312b', '#2a2e33') + flat(k, [236, 150, 14.1], 6, '#d8c49a');
  return { body: o, labels: [] };
}

/* ════════ 07 자동화 해체 ════════ */
export function robotCell(k: Kit): Device {
  let o = k.ground(-80, -80, 380, 240);
  o += pad(k, -20, -20, 340, 190, '#dfe3e8', true);
  // 안전 울타리 (뒤 · 왼쪽): 노란 기둥 + 철망
  const fence = (a: [number, number], b: [number, number]) => {
    let g = '';
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60);
    for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; g += k.box(x - 2, y - 2, 0, 4, 4, 64, M.yel); }
    for (let z = 8; z <= 60; z += 6) g += k.line([[a[0], a[1], z], [b[0], b[1], z]], '#8a939f', 0.5);
    for (let t = 0; t <= 1.0001; t += 1 / (n * 8)) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; g += k.line([[x, y, 4], [x, y, 62]], '#8a939f', 0.5); }
    return g;
  };
  o += fence([-20, -20], [340, -20]) + fence([-20, -20], [-20, 190]);
  o += cabinet(k, 6, 0, 36, 24, 70);
  // 작업대 + 팩 (덮개 연 모습) + 고정 클램프
  o += workbench(k, 70, 40, 200, 130, 26);
  o += k.pack(78, 46, 26, 0.31);
  for (const [cx, cy] of [[74, 60], [74, 150], [266, 60], [266, 150]]) o += k.box(cx - 3, cy - 4, 26, 6, 8, 8, M.yel);
  // 볼트 통
  o += k.box(226, 160, 26, 30, 18, 6, M.blue);
  for (let i = 0; i < 9; i++) o += flat(k, [230 + (i % 5) * 5, 164 + Math.floor(i / 5) * 6, 32.2], 1.3, '#c9ced6');
  // 6축 로봇 팔: 받침 → 어깨 → 위팔 → 팔꿈치 → 아래팔 → 손목 → 너트러너
  const OR = '#e07b2a', ORL = '#f19a4f', ORD = '#b85f1c';
  const bx = 300, by = 120;
  o += k.box(bx - 22, by - 22, 0, 44, 44, 6, M.dark) + k.cyl(bx, by, 6, 14, 17, `url(#ls-cyl-d)`, '#5d6674');
  o += k.cyl(bx, by, 20, 16, 14, ORD, OR);
  const sh: P3 = [bx, by, 44], el: P3 = [bx - 40, by - 30, 120], wr: P3 = [196, 96, 92], tip: P3 = [196, 96, 50];
  o += k.box(bx - 9, by - 9, 34, 18, 18, 12, [ORL, OR, ORD]);
  o += k.path([sh, el], ORD, 17) + k.path([sh, el], OR, 13) + k.path([[sh[0], sh[1], sh[2] + 3], [el[0], el[1], el[2] + 3]], ORL, 4);
  o += k.disc('y', [sh[0], sh[1] + 9, sh[2]], 10, '#3a414c', EDGE) + k.disc('y', [sh[0], sh[1] + 9.2, sh[2]], 5, '#8a939f');
  o += k.path([el, wr], ORD, 12) + k.path([el, wr], OR, 9) + k.path([[el[0], el[1], el[2] + 2], [wr[0], wr[1], wr[2] + 2]], ORL, 3);
  o += k.disc('y', [el[0], el[1] + 7, el[2]], 8, '#3a414c', EDGE) + k.disc('y', [el[0], el[1] + 7.2, el[2]], 4, '#8a939f');
  o += k.path(k.sag([sh[0] + 6, sh[1] + 8, sh[2] - 4], [el[0] + 6, el[1] + 8, el[2] - 6], 6), '#1d2128', 1.4);
  o += k.cyl(wr[0], wr[1], wr[2] - 10, 12, 6, '#3a414c', '#5d6674');
  o += k.cyl(wr[0], wr[1], tip[2] + 8, wr[2] - tip[2] - 18, 3.6, `url(#ls-cyl)`, '#c9ced6') + k.cyl(wr[0], wr[1], tip[2], 8, 1.6, '#1d2128', '#3a414c');
  o += stackLight(k, 334, -16, 64);
  return { body: o, labels: [] };
}

/* ════════ 04 업사이클링 ════════ */
export function upcycleLab(k: Kit): Device {
  let o = k.ground(-90, -60, 340, 220);
  // 가스 실린더 (뒤 왼쪽) + 배관
  o += k.cyl(-40, 20, 0, 74, 9, '#3f7d5f', '#5a9c7a') + k.cone(-40, 20, 74, 9, 80, 4, '#3f7d5f') + k.cyl(-40, 20, 80, 6, 2.4, '#c9ced6', '#e7eaee');
  o += k.path([[-40, 20, 86], [-40, 20, 92], [-8, 40, 92], [10, 46, 60]], '#8a939f', 1.6);
  o += labBench(k, 0, 20, 270, 74);
  // 관상로: 흰 몸체 + 가열부 창 + 석영관 + 양끝 플랜지
  const fz = 34, fx = 40;
  o += k.box(fx, 30, fz, 112, 50, 6, M.steelD);
  o += k.cylH('x', [fx - 26, 55, fz + 28], 164, 7, 'rgba(225,236,246,.75)', 'rgba(240,246,252,.9)');
  o += k.box(fx + 14, 32, fz + 6, 84, 46, 40, M.white);
  o += yRect(k, fx + 26, fx + 86, 78.1, fz + 14, fz + 36, '#1d222a') + yRect(k, fx + 30, fx + 82, 78.2, fz + 18, fz + 32, '#e9802f') + yRect(k, fx + 40, fx + 72, 78.3, fz + 22, fz + 28, '#ffd08a');
  o += yRect(k, fx + 16, fx + 24, 78.1, fz + 30, fz + 36, '#1d222a') + led(k, [fx + 20, 78.2, fz + 14], '#3fae6e', 0, '');
  o += flange(k, 'x', [fx - 26, 55, fz + 28], 9) + flange(k, 'x', [fx + 138, 55, fz + 28], 9);
  // 도가니(옛 양극 가루) → 새 소재 접시(촉매 알갱이)
  for (const [i, x] of [180, 204].entries()) { o += k.box(x, 36, fz, 18, 10, 5, ['#efe6d8', '#d8ccb8', '#c6b9a2']); o += k.poly([[x + 2, 38, fz + 5.1], [x + 16, 38, fz + 5.1], [x + 16, 44, fz + 5.1], [x + 2, 44, fz + 5.1]], i ? '#3a3f46' : '#1c1f24'); }
  o += flat(k, [222, 72, fz], 16, '#e7eaee', EDGE) + flat(k, [222, 72, fz + 1.5], 13, '#f6f7f9');
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 3 + (i % 5) * 1.9; o += flat(k, [222 + r * Math.cos(a), 72 + r * Math.sin(a), fz + 2.5], 1.7, i % 3 ? '#2f6f5a' : '#3f8f74'); }
  o += jar(k, 252, 40, fz, 18, 5, CRYSTAL.ni) + jar(k, 252, 58, fz, 14, 4.4, '#1c1f24', 0.35);
  return { body: o, labels: [] };
}

/* ════════ 10 재생원료 인증 ════════ */
export function certLab(k: Kit): Device {
  let o = k.ground(-70, -60, 360, 220);
  o += labBench(k, 0, 20, 290, 80);
  const z = 34;
  // ICP 분석기: 흰 몸체 · 플라스마 창(보라) · 위 배기관
  o += k.box(14, 28, z, 92, 56, 50, M.white) + k.box(12, 26, z + 50, 96, 60, 3, M.steel);
  o += yRect(k, 24, 60, 84.1, z + 22, z + 42, '#1d222a') + yRect(k, 36, 48, 84.2, z + 26, z + 38, '#8f6be0') + yRect(k, 39, 45, 84.3, z + 28, z + 36, '#e5d8ff');
  o += yRect(k, 70, 98, 84.1, z + 30, z + 42, '#1d222a') + k.path([[73, 84.2, z + 33], [79, 84.2, z + 38], [85, 84.2, z + 35], [95, 84.2, z + 40]], '#3fae6e', 1);
  o += k.cyl(60, 50, z + 53, 26, 5, `url(#ls-cyl)`, '#c9ced6');
  // 자동 시료 교환기: 시험관 격자
  o += k.box(112, 40, z, 46, 40, 6, M.machL);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) o += k.cyl(117 + j * 8.4, 45 + i * 9, z + 6, 9, 2, 'rgba(225,236,246,.8)', ['#2f9e6e', '#b8325a', '#e7c3cc', '#f4f6f8'][(i + j) % 4]);
  o += k.path([[110, 60, z + 30], [135, 60, z + 30], [135, 60, z + 16]], '#5f6873', 2);
  // 저울(유리 바람막이)
  o += k.box(170, 40, z, 34, 32, 6, M.white) + k.box(173, 42, z + 6, 28, 26, 22, M.glass) + yRect(k, 176, 196, 72.1, z + 1.5, z + 4.5, '#1d222a');
  // 회수 소재 시료병 (니켈 · 코발트 · 망간 · 리튬)
  for (const [i, c] of [CRYSTAL.ni, CRYSTAL.co, CRYSTAL.mn, CRYSTAL.li].entries()) o += jar(k, 216 + i * 11, 42, z, 16, 4.2, c, 0.5);
  // 증명서: 글줄 + 붉은 도장
  const px = 214, py = 62;
  o += k.poly([[px, py, z + 0.3], [px + 50, py, z + 0.3], [px + 50, py + 30, z + 0.3], [px, py + 30, z + 0.3]], '#ffffff', EDGE);
  for (let i = 0; i < 5; i++) o += k.line([[px + 5, py + 5 + i * 4.2, z + 0.4], [px + (i === 0 ? 30 : 40), py + 5 + i * 4.2, z + 0.4]], i === 0 ? '#1d2128' : '#aab2bc', i === 0 ? 1.4 : 0.8);
  o += flat(k, [px + 40, py + 22, z + 0.5], 5.5, 'none', 'stroke="#c8312b" stroke-width="1.6"') + flat(k, [px + 40, py + 22, z + 0.5], 3, 'rgba(200,49,43,.75)');
  // 모니터: 회수율 막대
  o += k.box(262, 30, z, 6, 6, 10, M.dark) + k.box(250, 28, z + 10, 30, 3, 22, M.dark);
  for (const [i, hh] of [14, 18, 11, 16].entries()) o += yRect(k, 253 + i * 6.4, 257 + i * 6.4, 31.1, z + 13, z + 13 + hh * 0.9, ['#2f9e6e', '#b8325a', '#e7c3cc', '#c9ced6'][i]);
  return { body: o, labels: [] };
}

/* ════════ 11 전과정평가 ════════ */
export function lcaSite(k: Kit): Device {
  let o = k.ground(-290, -120, 330, 220);
  // 광산(왼쪽): 땅을 파 내려간 계단식 노천 채굴장 — 가장 깊은 바닥부터 그리고, 위 계단 테두리가 앞을 덮는다
  const ex = -260, ey = -80, EW = 170, ED = 150, n = 4, g = 15, dz = 11;
  const SOIL = ['#cdb48a', '#c2a87c', '#b69b6e', '#a98e62', '#9c8257'];
  const rect = (i: number) => [ex + g * i, ey + g * i, ex + EW - g * i, ey + ED - g * i];
  { const [a, b, c, d] = rect(n); o += k.poly([[a, b, -dz * n], [c, b, -dz * n], [c, d, -dz * n], [a, d, -dz * n]], SOIL[n]); }
  for (let i = n - 1; i >= 0; i--) {
    const [a, b, c, d] = rect(i), [a2, b2, c2, d2] = rect(i + 1), z0 = -dz * i, z1 = -dz * (i + 1);
    o += k.poly([[a2, b2, z1], [c2, b2, z1], [c2, b2, z0], [a2, b2, z0]], '#8d7550', EDGE);        // 뒷벽 (안쪽 면)
    o += k.poly([[a2, b2, z1], [a2, d2, z1], [a2, d2, z0], [a2, b2, z0]], '#9b8359', EDGE);        // 왼벽 (안쪽 면)
    o += k.poly([[a, b, z0], [c, b, z0], [c, d, z0], [a, d, z0], [a, b, z0], [a2, b2, z0], [a2, d2, z0], [c2, d2, z0], [c2, b2, z0], [a2, b2, z0]], SOIL[i], 'fill-rule="evenodd"');
  }
  o += k.path([[ex + EW - 4, ey + 20, 0], [ex + EW - 34, ey + 50, -dz * 2], [ex + EW - 64, ey + 70, -dz * 4]], '#7a6343', 3, 'opacity=".45"');   // 내려가는 길
  // 분쇄동 + 굴뚝 연기
  o += k.box(-140, 90, 0, 50, 40, 42, M.cont) + k.cyl(-104, 104, 42, 50, 5, `url(#ls-cyl)`, '#5f6873');
  for (const [dx, dz, r, a] of [[0, 104, 9, 0.75], [10, 118, 12, 0.6], [24, 132, 15, 0.45]]) { const [cx, cy] = k.P([-104 + dx, 104, dz]); o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="#8a939f" opacity="${a}"/>`; }
  // 덤프트럭
  const tx = -150, ty = 150;
  o += k.box(tx, ty, 8, 56, 26, 6, M.dark) + k.box(tx + 4, ty, 14, 34, 26, 16, M.yel) + k.box(tx + 40, ty + 2, 14, 16, 22, 18, M.yel) + yRect(k, tx + 44, tx + 54, ty + 24.1, 22, 30, '#2f3d4d');
  o += mound(k, tx + 21, ty + 13, 30, 10, 6, '#a98a5e');
  for (const wx of [tx + 10, tx + 46]) o += tire(k, [wx, ty + 26.2, 8], 8);
  // 송전탑 (가운데 뒤)
  const T0 = [-20, -40];
  for (const [dx, dy] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) o += k.line([[T0[0] + dx, T0[1] + dy, 0], [T0[0], T0[1], 150]], '#6f7884', 1.4);
  for (const z of [40, 80, 115]) o += k.line([[T0[0] - 30 * (1 - z / 160), T0[1], z], [T0[0] + 30 * (1 - z / 160), T0[1], z]], '#6f7884', 1.4);
  o += k.path(k.sag([T0[0] - 22, T0[1], 112], [-128, 96, 44], 16), '#3a414c', 0.8) + k.path(k.sag([T0[0] + 22, T0[1], 112], [128, 16, 62], 18), '#3a414c', 0.8);
  // 재활용 공장(오른쪽): 지붕 태양광 · 가는 굴뚝(옅은 김)
  const px = 120, py = 10;
  o += k.box(px, py, 0, 150, 100, 60, M.cont);
  o += corrugated(k, px, px + 150, py + 100.1, 4, 56, 10, '#c9d3de', '#b6c2cf') + yRect(k, px + 20, px + 50, py + 100.2, 0, 34, '#5f6873') + yRect(k, px + 64, px + 140, py + 100.2, 40, 50, '#2f3d4d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = px + 10 + i * 34, y = py + 12 + j * 42; o += k.poly([[x, y, 60.5], [x + 28, y, 60.5], [x + 28, y + 30, 66], [x, y + 30, 66]], '#2b4a86', EDGE); }
  o += k.cyl(px + 140, py + 10, 60, 30, 3.4, `url(#ls-cyl)`, '#5f6873');
  { const [cx, cy] = k.P([px + 140, py + 10, 98]); o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="6" fill="#e3e7ec" opacity=".8"/>`; }
  // 공장 앞: 폐배터리 팔레트
  o += pallet(k, 150, 140, 60, 40) + k.pack(152, 142, 11, 0.09);
  return { body: o, labels: [] };
}
function mound(k: Kit, x: number, y: number, z: number, r: number, h: number, fill: string) {
  const [cx, cy] = k.P([x, y, z]);
  const a = r * Math.SQRT2 * K, b = r * Math.SQRT1_2;
  return `<path d="M${f(cx - a)} ${f(cy)} Q${f(cx)} ${f(cy - h * 2.2)} ${f(cx + a)} ${f(cy)} A${f(a)} ${f(b)} 0 0 1 ${f(cx - a)} ${f(cy)} Z" fill="${fill}"/>`;
}

/* ════════ 12 기술경제성 분석 ════════ */
export function scaleUp(k: Kit): Device {
  let o = k.ground(-120, -90, 380, 220);
  // 가격 전광판 (뒤): 기둥 + 화면(손익 곡선)
  const BX = 300, BY = -30;
  o += k.box(BX + 38, BY + 2, 0, 5, 5, 96, M.galv) + k.box(BX, BY, 96, 86, 4, 46, M.dark);
  o += k.path([[BX + 6, BY + 4.1, 110], [BX + 20, BY + 4.1, 118], [BX + 32, BY + 4.1, 112], [BX + 46, BY + 4.1, 126], [BX + 60, BY + 4.1, 120], [BX + 80, BY + 4.1, 134]], '#3fae6e', 1.6);
  o += k.line([[BX + 6, BY + 4.1, 116], [BX + 80, BY + 4.1, 116]], '#5f6873', 0.6);
  // 공장 반응조(오른쪽 뒤, 크게) · 파일럿(가운데) · 실험실 유리기구(왼쪽 앞, 작게)
  o += reactor(k, 240, 20, 30, 96, 0);
  o += reactor(k, 140, 70, 15, 44, 1);
  o += labBench(k, -40, 110, 110, 46, 32);
  o += jar(k, -24, 126, 32, 14, 5, '#3e8f7a') + jar(k, -8, 128, 32, 10, 4, '#b8325a') + jar(k, 8, 124, 32, 18, 4.4, '#cfe3ef');
  o += k.cone(30, 130, 32, 7, 44, 2, 'rgba(225,236,246,.6)') + k.cyl(30, 130, 44, 8, 2, 'rgba(225,236,246,.6)', 'rgba(240,246,252,.6)');
  o += k.cone(30, 130, 32, 6.4, 38, 3.4, '#3e8f7a');
  o += k.box(46, 120, 32, 18, 16, 4, M.white) + flat(k, [55, 128, 36.2], 6, '#c9ced6');
  // 블랙매스 톤백 (오른쪽 앞) — 공장에서 나오는 '팔 것'
  o += tonBag(k, 230, 140, 34, 34) + tonBag(k, 276, 140, 34, 34);
  // 크기 비교 치수선 (바닥): 실험실 → 공장
  o += k.path([[-40, 190, 0.5], [270, 190, 0.5]], '#5f6873', 0.9) + k.path([[-40, 186, 0.5], [-40, 194, 0.5]], '#5f6873', 0.9) + k.path([[270, 186, 0.5], [270, 194, 0.5]], '#5f6873', 0.9);
  o += k.path([[260, 186, 0.5], [270, 190, 0.5], [260, 194, 0.5]], '#5f6873', 0.9);
  return { body: o, labels: [] };
}

/* ════════ 13 공급망 · 자원안보 ════════ */
export function supplyYard(k: Kit): Device {
  let o = k.ground(-120, -110, 400, 230);
  o += pad(k, -100, -90, 380, 210, '#d8dce2');
  // 컨테이너 더미 (뒤): 골판 앞면 · 문 · 색 다르게
  const box = (x: number, y: number, z: number, c: [string, string, string]) => {
    let g = k.box(x, y, z, 120, 46, 50, c);
    g += corrugated(k, x + 2, x + 118, y + 46.1, z + 3, z + 47, 6, c[1], c[2]);
    for (let i = 1; i < 8; i++) g += k.line([[x + 120.1, y + (46 * i) / 8, z + 3], [x + 120.1, y + (46 * i) / 8, z + 47]], c[0], 0.8);
    g += k.line([[x + 120.2, y + 23, z + 3], [x + 120.2, y + 23, z + 47]], '#1d2128', 0.8);
    return g;
  };
  const RED: [string, string, string] = ['#c76b4f', '#a5513a', '#8c4330'], BLU: [string, string, string] = ['#5f86c4', '#3c63a0', '#30528a'], GRN: [string, string, string] = ['#5f9c87', '#3f7d68', '#336a58'];
  o += box(-90, -80, 0, BLU) + box(-90, -80, 50, RED) + box(-90, -30, 0, GRN) + box(40, -80, 0, RED);
  // 랙 창고 (오른쪽 뒤): 기둥 · 선반 · 톤백
  for (const x of [190, 250, 310]) for (const y of [-80, -40]) o += k.box(x, y, 0, 4, 4, 90, M.blue);
  for (const z of [0, 44]) o += k.box(190, -80, z + 2, 124, 44, 3, M.yel);
  for (const [x, z] of [[196, 5], [256, 5], [196, 49], [256, 49]]) o += k.box(x, -72, z, 48, 32, 30, M.bag);
  // 폐팩 더미 (도시 광산): 팔레트 위에 쌓인 팩
  for (const [x, y] of [[-60, 70], [10, 70]]) { o += pallet(k, x, y, 60, 40); o += k.pack(x + 2, y + 2, 11, 0.093) + k.pack(x + 4, y + 4, 23, 0.085); }
  // 지게차: 몸체 · 운전석 틀 · 마스트 · 포크에 든 톤백
  const fx = 170, fy = 90;
  o += k.box(fx, fy, 8, 56, 34, 22, M.yel) + k.box(fx + 34, fy, 30, 22, 34, 10, M.dark);
  for (const [dx, dy] of [[4, 2], [4, 30], [30, 2], [30, 30]]) o += k.line([[fx + dx, fy + dy, 30], [fx + dx, fy + dy, 64]], '#1d2128', 2);
  o += k.box(fx + 2, fy, 64, 30, 34, 3, M.dark);
  o += tonBag(k, fx - 46, fy + 2, 30, 28);
  for (const y of [fy + 4, fy + 26]) o += k.box(fx - 50, y, 12, 50, 4, 2, M.dark);
  for (const y of [fy + 1, fy + 31]) o += k.box(fx - 4, y, 4, 4, 2, 70, M.dark);
  for (const wx of [fx + 10, fx + 44]) o += tire(k, [wx, fy + 34.2, 8], 8);
  return { body: o, labels: [] };
}

/* ════════ 09 이력관리 ════════ */
export function passportHub(k: Kit): Device {
  let o = k.ground(-100, -90, 360, 220);
  // 서버 랙 2대 (뒤 오른쪽): 앞면 LED 줄
  for (const x of [190, 236]) {
    o += k.box(x, -50, 0, 40, 36, 110, M.dark);
    for (let r = 0; r < 9; r++) { o += yRect(k, x + 4, x + 36, -13.9, 8 + r * 11, 16 + r * 11, '#262b33'); o += led(k, [x + 8, -13.8, 12 + r * 11], r % 3 ? '#3fae6e' : '#5fa8e8', r, ''); o += k.line([[x + 14, -13.8, 12 + r * 11], [x + 32, -13.8, 12 + r * 11]], '#5f6873', 0.8); }
  }
  // 데이터 선: 랙 → 바닥 → 스캐너 (점선)
  o += k.path([[236, -14, 2], [236, 40, 2], [140, 40, 2], [140, 120, 2]], '#2f6fb0', 1.6, 'stroke-dasharray="5 6"');
  // 팔레트 위 팩
  o += pallet(k, -60, 20, 160, 110);
  o += k.pack(-56, 24, 11, 0.25);
  // 배터리 여권 표찰: 팩 앞에 세운 판 + QR 무늬(고정된 무늬 — 매번 같은 그림)
  const qx = 60, fy = 138, qz = 16, Q = 34, n = 9, cell = Q / n;
  o += k.box(qx + Q / 2 - 1.5, fy - 3, 0, 3, 3, qz, M.galv);
  o += yRect(k, qx - 3, qx + Q + 3, fy, qz - 3, qz + Q + 3, '#ffffff', EDGE);
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const finder = (i: number, j: number) => [[0, 0], [n - 3, 0], [0, n - 3]].some(([a, b]) => i >= a && i < a + 3 && j >= b && j < b + 3);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const on = finder(i, j) || rnd() > 0.5;
    if (on) o += yRect(k, qx + i * cell, qx + (i + 1) * cell, fy + 0.1, qz + Q - (j + 1) * cell, qz + Q - j * cell, '#111214');
  }
  const qc: P3 = [qx + Q / 2, fy + 0.2, qz + Q / 2];
  // 스캐너: 삼각대 + 몸체 + 붉은 빛
  const sx = 140, sy = 140;
  for (const [dx, dy] of [[-10, -6], [10, -6], [0, 10]]) o += k.line([[sx + dx, sy + dy, 0], [sx, sy, 46]], '#3a414c', 1.4);
  o += k.box(sx - 8, sy - 5, 46, 16, 10, 9, M.dark) + yRect(k, sx - 5, sx + 5, sy + 5.1, 48, 53, '#5fa8e8');
  o += k.path([[sx - 8, sy, 50], qc], '#e04a3a', 0.9, 'opacity=".8"');
  // 태블릿: 이력 화면
  o += k.box(170, 150, 0, 4, 4, 40, M.galv) + k.box(158, 152, 40, 30, 2, 22, M.dark);
  for (let i = 0; i < 4; i++) o += k.line([[162, 154.1, 56 - i * 4.4], [162 + [20, 14, 18, 10][i], 154.1, 56 - i * 4.4]], i ? '#8a939f' : '#ffffff', i ? 0.9 : 1.4);
  return { body: o, labels: [] };
}

/* ════════ 15 수거 · 운송 · 보관 ════════ */
/* 세로 면(y = 일정) 위의 마름모 위험물 표지 — 9급(그 밖의 위험물): 위쪽 절반에 검은 세로줄 */
function class9(k: Kit, cx: number, y: number, cz: number, r: number) {
  let o = k.poly([[cx, y, cz + r], [cx + r, y, cz], [cx, y, cz - r], [cx - r, y, cz]], '#ffffff', 'stroke="#1d2128" stroke-width=".9"');
  for (let i = -3; i <= 3; i++) {
    const dx = (i / 3.6) * r, top = r - Math.abs(dx) - 0.6;
    if (top > 1) o += k.line([[cx + dx, y + 0.1, cz + 0.8], [cx + dx, y + 0.1, cz + top]], '#1d2128', 1.3);
  }
  return o + k.line([[cx - r * 0.25, y + 0.1, cz - r * 0.45], [cx + r * 0.25, y + 0.1, cz - r * 0.45]], '#1d2128', 1.2);
}
/* 밀폐 운송함: 강철 상자 + 뚜껑 띠 + 표지 */
function transportBox(k: Kit, x: number, y: number, z: number, w = 30, d = 24, h = 20) {
  const ST: [string, string, string] = ['#c7cdd4', '#99a2ad', '#87909b'];
  let o = k.box(x, y, z, w, d, h, ST) + k.box(x - 1, y - 1, z + h, w + 2, d + 2, 3, ['#aeb6c0', '#7f8893', '#717a85']);
  for (let i = 1; i < 4; i++) o += k.line([[x + (w * i) / 4, y + d + 0.1, z + 2], [x + (w * i) / 4, y + d + 0.1, z + h - 2]], '#7f8893', 0.8);
  o += class9(k, x + w * 0.72, y + d + 0.2, z + h * 0.5, 5);
  o += yRect(k, x + 3, x + w * 0.45, y + d + 0.2, z + h * 0.35, z + h * 0.65, '#ffffff', 'stroke="#8a939f" stroke-width=".5"');
  return o;
}
export function collectionDock(k: Kit): Device {
  let o = k.ground(-240, -100, 380, 210);
  // 보관 구역 (뒤 오른쪽): 바닥 칸 표시 · 칸막이 보관함 3개 (서로 떨어뜨려 둠)
  o += pad(k, 150, -84, 352, 40, '#dde1e6');
  for (const x of [150, 214, 278, 352]) o += k.line([[x, -84, 0.4], [x, 40, 0.4]], '#e3b23c', 2.2);
  o += k.line([[150, 40, 0.4], [352, 40, 0.4]], '#e3b23c', 2.2);
  // 열화상 카메라 기둥 (보관 구역 뒤 오른쪽): 보관함을 내려다봄
  const cx = 350, cy = -82;
  o += k.box(cx, cy, 0, 4, 4, 104, M.galv) + k.box(cx - 12, cy - 2, 98, 14, 8, 8, M.dark) + yRect(k, cx - 10, cx - 5, cy + 6.1, 100, 104, '#e9802f');
  for (const t of [[190, 10, 0.5], [250, 10, 0.5], [310, 10, 0.5]] as P3[]) o += k.path([[cx - 10, cy + 6, 100], t], '#e9802f', 0.9, 'stroke-dasharray="4 5" opacity=".7"');
  const CAB: [string, string, string] = ['#8d97a3', '#66707c', '#58616c'];
  for (const x of [160, 224, 288]) {
    o += k.box(x, -66, 0, 44, 36, 60, CAB) + k.box(x - 2, -68, 60, 48, 40, 3, ['#a3acb6', '#7b8490', '#6d7681']);
    o += k.line([[x + 22, -29.9, 3], [x + 22, -29.9, 57]], '#3f4652', 1);
    for (let r = 0; r < 4; r++) o += k.line([[x + 5, -29.9, 44 + r * 3.2], [x + 17, -29.9, 44 + r * 3.2]], '#3f4652', 0.9);
    o += hatchBand(k, x, x + 44, -29.9, 4, 8) + warnSign(k, x + 28, -29.8, 40, 8) + led(k, [x + 40, -29.8, 52], '#3fae6e', 0, '');
  }
  // 화물차 (왼쪽): 뒷문을 상하차장에 댄 모습 — 운전석 · 적재함 · 옆 띠 · 9급 위험물 표지
  const tx = -212, ty = 64;
  o += k.box(tx, ty, 9, 172, 46, 6, M.dark);
  o += k.box(tx, ty, 15, 40, 46, 38, ['#eef1f5', '#c9d0d8', '#b7bfc9']) + k.box(tx + 2, ty + 2, 53, 34, 42, 6, ['#dfe4ea', '#bcc4cd', '#aab3bd']);
  o += yRect(k, tx + 6, tx + 30, ty + 46.1, 34, 49, '#3e5268') + k.line([[tx + 33, ty + 46.1, 30], [tx + 37, ty + 46.1, 30]], '#5f6873', 1.6);
  o += k.box(tx + 42, ty, 15, 130, 46, 64, ['#f7f8fa', '#e1e6ec', '#cdd4dc']);
  o += yRect(k, tx + 44, tx + 170, ty + 46.1, 22, 27, '#1d3f9e') + yRect(k, tx + 44, tx + 170, ty + 46.1, 28, 29.5, '#d9611a');
  o += class9(k, tx + 140, ty + 46.2, 52, 11);
  o += xRect(k, tx + 172.1, ty + 4, ty + 42, 17, 77, '#2b313b');
  o += xRect(k, tx + 172.2, ty + 46, ty + 70, 17, 77, '#e8ecf0', EDGE) + k.line([[tx + 172.3, ty + 50, 46], [tx + 172.3, ty + 66, 46]], '#9aa3ae', 1.2);
  for (const wx of [tx + 22, tx + 112, tx + 142]) o += tire(k, [wx, ty + 46.3, 10], 10);
  // 상하차장 (가운데): 높인 콘크리트 판 + 앞 가장자리 경고 줄무늬 + 차와 잇는 발판
  const DZ = 24, CON: [string, string, string] = ['#e4e7eb', '#c6cbd2', '#b4bac2'];
  o += k.box(-38, 24, 0, 176, 128, DZ, CON);
  o += hatchBand(k, -38, 138, 152.1, DZ - 4, DZ);
  o += k.poly([[-38, 74, DZ + 0.1], [-26, 74, DZ + 0.1], [-26, 104, DZ + 0.1], [-38, 104, DZ + 0.1]], '#8a939f', EDGE);
  // 쌓아 둔 운송함 (상하차장 뒤쪽)
  o += transportBox(k, 6, 34, DZ) + transportBox(k, 44, 34, DZ) + transportBox(k, 6, 34, DZ + 23);
  // 핸드 파렛트 트럭이 옮기는 운송함 (상하차장 앞쪽)
  const jx = 50, jy = 98;
  for (const y of [jy + 3, jy + 19]) o += k.box(jx - 2, y, DZ + 1, 40, 4, 2.2, M.hv);
  o += k.box(jx, jy, DZ + 3.2, 34, 28, 3, M.wood);
  o += transportBox(k, jx + 2, jy + 2, DZ + 6.2, 30, 24, 22);
  o += k.box(jx + 38, jy + 6, DZ, 10, 16, 9, M.hv) + k.disc('y', [jx + 43, jy + 22.2, DZ + 2.6], 2.6, '#1d2128');
  o += k.path([[jx + 46, jy + 14, DZ + 9], [jx + 60, jy + 14, DZ + 38]], '#1d2128', 2.2) + k.path([[jx + 58, jy + 8, DZ + 38], [jx + 62, jy + 20, DZ + 38]], '#1d2128', 3);
  // 손상 배터리 격리함 (앞 오른쪽, 바닥): 붉은 함 + 줄무늬 + 경고 표지
  const ix = 196, iy = 98;
  o += k.box(ix, iy, 0, 54, 40, 30, ['#d0543c', '#a63f2c', '#8c3424']) + k.box(ix - 1, iy - 1, 30, 56, 42, 3, ['#b9472f', '#8c3424', '#7a2e20']);
  o += hatchBand(k, ix, ix + 54, iy + 40.1, 4, 9) + warnSign(k, ix + 20, iy + 40.2, 14, 11);
  return { body: o, labels: [] };
}

/* ════════ 16 사용후 배터리 제도 ════════ */
export function policyGate(k: Kit): Device {
  let o = k.ground(-170, -140, 360, 200);
  // 관청 (뒤 왼쪽): 기단 3단 · 건물 몸통 · 기둥 6개 · 처마 · 박공 지붕
  const STONE: [string, string, string] = ['#f3efe6', '#dad3c5', '#c9c1b1'];
  o += k.box(-126, -118, 0, 196, 96, 4, STONE) + k.box(-120, -112, 4, 184, 84, 4, STONE) + k.box(-114, -106, 8, 172, 72, 4, STONE);
  o += k.box(-104, -100, 12, 152, 36, 60, ['#f3efe6', '#e4ded2', '#d6cfc0']);
  o += yRect(k, -44, -24, -63.9, 12, 44, '#3a414c') + k.line([[-34, -63.8, 12], [-34, -63.8, 44]], '#5f6873', 0.8);
  for (const x of [-80, -52, -16, 12]) o += yRect(k, x, x + 12, -63.9, 34, 52, '#6f7f93');
  for (const x of [-96, -68, -40, -12, 16, 40]) o += k.cyl(x, -46, 12, 58, 4.6, 'url(#ls-cyl)', '#ece7dc');
  o += k.box(-108, -104, 70, 160, 64, 8, STONE);
  const ry0 = -104, ry1 = -40, RZ = 94;
  o += k.poly([[-28, ry0, RZ], [52, ry0, 78], [52, ry1, 78], [-28, ry1, RZ]], '#ddd6c8', EDGE);
  o += k.poly([[-108, ry1, 78], [52, ry1, 78], [-28, ry1, RZ]], '#f3efe6', EDGE);
  o += k.poly([[-92, ry1 + 0.1, 80], [36, ry1 + 0.1, 80], [-28, ry1 + 0.1, RZ - 4]], '#e6e0d3');
  { const [ex, ey] = k.P([-28, ry1 + 0.2, 85.5]); o += `<ellipse cx="${f(ex)}" cy="${f(ey)}" rx="4.2" ry="3.6" fill="#c9c1b1"/>`; }
  // 깃대 3개 (건물 앞 왼쪽): 무늬 없는 깃발
  for (const [i, c] of ['#1d3f9e', '#f4f6f8', '#1b7a5a'].entries()) {
    const fx = -150 + i * 22, fy = 0;
    o += k.cyl(fx, fy, 0, 2.5, 3, '#8a939f', '#c9ced6') + k.box(fx - 0.6, fy - 0.6, 0, 1.2, 1.2, 110, M.galv);
    o += k.poly([[fx, fy, 108], [fx, fy + 24, 104], [fx, fy + 26, 96], [fx, fy + 2, 92]], c, 'stroke="#8a939f" stroke-width=".6"');
  }
  // 법령 게시판 (가운데 뒤): 다리 2개 + 판 + 머리띠 + 글줄
  const bx = 92, by = -6;
  for (const x of [bx + 4, bx + 58]) o += k.box(x, by - 2, 0, 3, 3, 56, M.galv);
  o += yRect(k, bx, bx + 66, by + 1, 22, 58, '#ffffff', EDGE) + yRect(k, bx, bx + 66, by + 1.1, 51, 58, '#1d3f9e');
  for (let i = 0; i < 6; i++) o += k.line([[bx + 5, by + 1.2, 45 - i * 4], [bx + [52, 44, 56, 38, 50, 30][i], by + 1.2, 45 - i * 4]], '#aab2bc', 0.9);
  o += k.line([[bx + 5, by + 1.2, 25], [bx + 22, by + 1.2, 25]], '#1d2128', 1.4);
  // 검사 차로 (앞): 바닥 판 · 진행 화살표
  o += pad(k, 30, 60, 340, 140, '#d8dce2');
  for (const x of [60, 200, 300]) o += k.path([[x, 92, 0.4], [x + 12, 100, 0.4], [x, 108, 0.4]], '#ffffff', 2.4);
  // 초소 (차로 뒤 오른쪽): 몸통 · 창 띠 · 처마
  o += k.box(236, 10, 0, 42, 34, 44, ['#f4f6f8', '#dde2e8', '#cbd2da']) + k.box(232, 6, 44, 50, 42, 4, M.steelD);
  o += yRect(k, 240, 274, 44.1, 24, 38, '#3e5268') + xRect(k, 278.1, 14, 40, 24, 38, '#3e5268');
  // 차단기: 받침 + 빨강 · 흰 줄무늬 막대 (차로를 가로지름)
  o += k.box(246, 50, 0, 10, 8, 26, M.yel);
  for (let i = 0; i < 6; i++) o += k.box(249, 58 + i * 13, 21, 3, 13, 3, [i % 2 ? '#ffffff' : '#d23b30', i % 2 ? '#e3e7ec' : '#a62c23', i % 2 ? '#d2d8df' : '#8c251d']);
  // 수레에 실린 팩 (검사 관문 앞)
  const cx0 = 66, cy0 = 70;
  o += k.box(cx0, cy0, 6, 64, 44, 4, M.steelD);
  for (const [dx, dy] of [[6, 6], [58, 6], [6, 38], [58, 38]]) o += caster(k, cx0 + dx, cy0 + dy);
  o += k.pack(cx0 + 2, cy0 + 2, 10, 0.1);
  o += k.path([[cx0, cy0 + 22, 10], [cx0 - 14, cy0 + 22, 34]], '#3a414c', 2) + k.path([[cx0 - 14, cy0 + 12, 34], [cx0 - 14, cy0 + 32, 34]], '#3a414c', 2.6);
  // 검사 관문: 기둥 2개 · 윗보 · 초록 빛 막대 · 기둥의 감지판
  const gx = 160;
  for (const y of [56, 136]) { o += k.box(gx, y, 0, 8, 6, 62, M.machL); o += yRect(k, gx + 1, gx + 7, y + 6.1, 14, 50, '#2b313b'); }
  o += k.box(gx, 56, 62, 8, 86, 7, M.machL) + yRect(k, gx + 1, gx + 7, 142.1, 63, 68, '#3fae6e');
  for (let i = 0; i < 6; i++) o += led(k, [gx + 8.1, 66 + i * 13, 64.5], '#3fae6e', i, '');
  return { body: o, labels: [] };
}

export const TOPIC_DEVICES = { safetyBay, robotCell, upcycleLab, certLab, lcaSite, scaleUp, supplyYard, passportHub, collectionDock, policyGate };
