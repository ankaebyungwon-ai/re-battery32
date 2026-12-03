/*
 * SOH 갈림길 계산기의 계산 시험 — 본문 · 캡션이 기대는 판정을 고정한다
 * 실행: node scripts/test-soh-router.mts   (npm test 가 출처 검사와 함께 돌림)
 */
import { classify, sentence, absErr, SETS, ERRORS, type Path, type SetKey } from '../components/figures/sohRouter.model.ts';
import { refById } from '../data/references.ts';

let fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fail++; console.error(`✗ ${name}\n   기대 ${JSON.stringify(want)}\n   실제 ${JSON.stringify(got)}`); }
};
const P = (soh: number, e: number, set: SetKey) => classify(soh, e, set).paths;
const R: Path = 'remanufacturing', U: Path = 'reuse', C: Path = 'recycling';

// 사이트 어림값: 80 · 60 에서 자름, 경계값은 위 칸
eq('site 72 → 재사용', P(72, 0, 'site'), [U]);
eq('site 80 → 재제조 (80 포함)', P(80, 0, 'site'), [R]);
eq('site 79.9 → 재사용', P(79.9, 0, 'site'), [U]);
eq('site 60 → 재사용 (60 포함)', P(60, 0, 'site'), [U]);
eq('site 59.9 → 재활용', P(59.9, 0, 'site'), [C]);
eq('site 100 → 재제조', P(100, 0, 'site'), [R]);
eq('site 0 → 재활용', P(0, 0, 'site'), [C]);
// 오차가 경계를 넘으면 두 경로
eq('site 79 ± 1.79 → 재제조 · 재사용', P(79, 1.79, 'site'), [R, U]);
eq('site 72 ± 6 → 재사용만', P(72, 6, 'site'), [U]);
eq('site 61 ± 1.4 → 재사용 · 재활용', P(61, 1.4, 'site'), [U, C]);
eq('오차 선택지는 최대 ±6', ERRORS.map((x) => x.e).every((e) => e <= 6), true);
eq('site 82 ± 2.9 → 79.1 까지 내려가 재제조 · 재사용', P(82, 2.9, 'site'), [R, U]);
// 문헌 범위: 회색 띠 70–80 · 30–40
eq('lit 75 → 회색 띠: 재제조 · 재사용', P(75, 0, 'lit'), [R, U]);
eq('lit 75 은 회색 띠 판정', classify(75, 0, 'lit').inGray && !classify(75, 0, 'lit').crossesBoundary, true);
eq('lit 50 → 재사용', P(50, 0, 'lit'), [U]);
eq('lit 35 → 재사용 · 재활용', P(35, 0, 'lit'), [U, C]);
eq('lit 20 → 재활용', P(20, 0, 'lit'), [C]);
eq('lit 85 ± 6 → 재제조 · 재사용 (79 이 회색 띠)', P(85, 6, 'lit'), [R, U]);
// 범위 밖 입력은 0–100 으로 자름
eq('구간 자르기 98 ± 6 → hi 100', classify(98, 6, 'site').hi, 100);
eq('구간 자르기 2 ± 6 → lo 0', classify(2, 6, 'site').lo, 0);
// 상대 오차(MAPE)는 잰 값에 곱해 %p 로
const mape = ERRORS.find((x) => x.relative)!;
eq('MAPE 6% @ 72 → ±4.32%p', Math.round(absErr(mape, 72) * 100) / 100, 4.32);
eq('MAPE 6% @ 50 → ±3%p', absErr(mape, 50), 3);
eq('MAE 는 그대로', absErr(ERRORS.find((x) => x.key === '1.4')!, 72), 1.4);
eq('72 ± 4.32 (MAPE) → 재사용 (67.7–76.3)', P(72, absErr(mape, 72), 'site'), [U]);
eq('77 ± 4.62 (MAPE) → 재제조 · 재사용', P(77, absErr(mape, 77), 'site'), [R, U]);
eq('상대 오차는 하나 (MAPE 만)', ERRORS.filter((x) => x.relative).map((x) => x.key), ['6']);

// 문장
eq('문장: 한 칸', sentence(classify(72, 0, 'site'), 0).head, '재사용');
eq('문장: 경계', sentence(classify(79, 1.79, 'site'), 1.79).head, '재제조 또는 재사용 — 경계에 걸림');
// 출처 번호가 실제 문헌인가
for (const x of [...ERRORS.flatMap((e) => e.refs), ...Object.values(SETS).flatMap((s) => s.refs)]) eq(`문헌 [${x}] 있음`, !!refById(x), true);
// 칸은 0–100 을 빈틈 · 겹침 없이 덮는가
for (const s of Object.values(SETS)) {
  eq(`${s.key} 칸 시작 0`, s.bands[0].from, 0);
  eq(`${s.key} 칸 끝 100`, s.bands[s.bands.length - 1].to, 100);
  s.bands.slice(1).forEach((b, i) => eq(`${s.key} 칸 이음 ${i}`, b.from, s.bands[i].to));
}

if (fail) { console.error(`\n✗ ${fail}건 실패`); process.exit(1); }
console.log('✓ SOH 갈림길 계산 시험 통과');
