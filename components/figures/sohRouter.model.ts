/*
 * sohRouter.model.ts — SOH 갈림길 계산기의 계산 (브라우저 없이 시험할 수 있는 순수 함수)
 *
 * 생각의 틀(조사자가 만든 단순 모형):
 *   잰 잔존용량 s 에 진단 오차 ±e 를 더해 [s − e, s + e] 구간을 만들고,
 *   그 구간이 어느 경로의 칸에 걸치는지 본다. 두 칸 이상에 걸치면 '경계에 걸림'.
 *   문헌 기준에서는 문헌마다 경계가 다른 '회색 띠'가 있어, 거기에 걸쳐도 두 경로가 모두 후보가 된다.
 *
 * 경계 · 오차 값의 출처 (문헌 번호는 data/references.ts)
 *   site : 80 · 60 — 이 사이트 계단 그림의 어림값 (조사자 판단)
 *   lit  : 첫 번째 삶의 끝 SOH 약 70–80%, 두 번째 삶의 끝 30–40%까지 쓰는 경우도 [80]
 *   오차 : 임피던스 40초 1.4% MAE [76] · 펄스 + 랜덤 포레스트 1.79% [83] · 임피던스 0.04초 2.9% [76] · 생성 모델 MAPE 6% 미만 [82]
 *          논문의 평균 오차를 그대로 ± 폭으로 쓴다 — 단순화(가정). 실제 한 번의 오차는 이보다 클 수도 작을 수도 있다.
 *          단위: MAE 는 SOH 와 같은 단위(%p)라 그대로 쓴다. MAPE 는 잰 값에 대한 상대 오차(%)라 잰 값 × 비율로 %p 로 바꾼다
 *          (SOH 72% 에서 6% → ±4.3%p). 펄스 시험의 '오차율 1.79%'는 초록만으로 절대 · 상대를 가를 수 없어 %p 로 다룬다(가정).
 */
export type Path = 'remanufacturing' | 'reuse' | 'recycling';
export type SetKey = 'site' | 'lit';

export const PATH_INFO: Record<Path, { no: string; name: string; to: string }> = {
  remanufacturing: { no: '01', name: '재제조', to: '지친 셀만 바꿔 다시 전기차로' },
  reuse: { no: '02', name: '재사용', to: 'ESS 같은 덜 까다로운 용도로' },
  recycling: { no: '03', name: '재활용', to: '부수고 녹여 원료로' },
};
/* 위(높은 SOH)에서 아래 순서 */
export const PATH_ORDER: Path[] = ['remanufacturing', 'reuse', 'recycling'];

export interface Band { from: number; to: number; path?: Path; between?: [Path, Path] }   // from ≤ x < to (맨 위 칸은 100 포함)
export interface BoundarySet { key: SetKey; label: string; note: string; bands: Band[]; refs: number[] }

export const SETS: Record<SetKey, BoundarySet> = {
  site: {
    key: 'site', label: '이 사이트의 어림값', note: '80% · 60%에서 자름', refs: [],
    bands: [
      { from: 0, to: 60, path: 'recycling' },
      { from: 60, to: 80, path: 'reuse' },
      { from: 80, to: 100, path: 'remanufacturing' },
    ],
  },
  lit: {
    key: 'lit', label: '문헌의 범위', note: '첫 삶의 끝 70–80% · 두 번째 삶의 끝 30–40%', refs: [80],
    bands: [
      { from: 0, to: 30, path: 'recycling' },
      { from: 30, to: 40, between: ['reuse', 'recycling'] },
      { from: 40, to: 70, path: 'reuse' },
      { from: 70, to: 80, between: ['remanufacturing', 'reuse'] },
      { from: 80, to: 100, path: 'remanufacturing' },
    ],
  },
};

export interface ErrOption { key: string; e: number; label: string; note: string; refs: number[]; relative?: boolean }
export const ERRORS: ErrOption[] = [
  { key: '0', e: 0, label: '오차 없음', note: '정확히 쟀다고 치면', refs: [] },
  { key: '1.4', e: 1.4, label: '±1.4', note: '임피던스 40초 측정 (평균 절대 오차)', refs: [76] },
  { key: '1.8', e: 1.79, label: '±1.8', note: '펄스 시험 + 기계학습 (시험 오차율 1.79% — 절대 · 상대 구분이 초록에 없어 %p로 계산)', refs: [83] },
  { key: '2.9', e: 2.9, label: '±2.9', note: '임피던스 0.04초 측정 (평균 절대 오차)', refs: [76] },
  { key: '6', e: 6, label: '±6', note: '생성 모델로 데이터 보강 (MAPE 6% 미만 — 상대 오차라 잰 값의 6%로 계산)', refs: [82], relative: true },
];

/* 고른 오차를 %p 로: 상대 오차(MAPE)는 잰 값에 곱한다 */
export const absErr = (o: ErrOption, soh: number) => (o.relative ? (Math.min(100, Math.max(0, soh)) * o.e) / 100 : o.e);

const inBand = (b: Band, lo: number, hi: number) => hi >= b.from && (b.to >= 100 ? lo <= 100 : lo < b.to);
const clamp = (v: number) => Math.min(100, Math.max(0, v));

export interface Verdict {
  lo: number; hi: number;
  paths: Path[];          // 후보 경로 (위 → 아래 순서)
  crossesBoundary: boolean;  // 오차 구간이 칸 경계를 넘는가
  inGray: boolean;        // 문헌마다 다른 회색 띠에 걸리는가
  at: Band;               // 잰 값 자체가 놓인 칸
}

export function classify(soh: number, e: number, set: SetKey): Verdict {
  const s = clamp(soh);
  const lo = clamp(s - e), hi = clamp(s + e);
  const bands = SETS[set].bands;
  const hit = bands.filter((b) => inBand(b, lo, hi));
  const at = bands.find((b) => inBand(b, s, s))!;
  const set_ = new Set<Path>();
  for (const b of hit) { if (b.path) set_.add(b.path); if (b.between) b.between.forEach((p) => set_.add(p)); }
  const paths = PATH_ORDER.filter((p) => set_.has(p));
  const inGray = hit.some((b) => b.between);
  const crossesBoundary = hit.length > 1;
  return { lo, hi, paths, crossesBoundary, inGray, at };
}

/* 판정 한 줄 + 설명 한 줄 */
export function sentence(v: Verdict, e: number): { head: string; body: string } {
  const names = v.paths.map((p) => PATH_INFO[p].name);
  if (v.paths.length === 1) {
    return {
      head: `${names[0]}`,
      body: e > 0
        ? `오차 ±${fmt(e)}을 더해도 ${fmt(v.lo)}–${fmt(v.hi)}%로 한 칸 안에 있어요. 이 값이면 판정이 흔들리지 않아요.`
        : `잰 값 ${fmt(v.lo)}%는 ${v.at.from}–${v.at.to}% 칸 안이에요.`,
    };
  }
  const head = names.join(' 또는 ');
  if (v.inGray && !v.crossesBoundary) {
    return { head, body: '문헌마다 경계가 다른 회색 띠 안이에요. 어느 기준을 쓰느냐에 따라 길이 갈려요.' };
  }
  return {
    head: `${head} — 경계에 걸림`,
    body: `오차를 더하면 ${fmt(v.lo)}–${fmt(v.hi)}%라 칸 경계를 넘어요. 한 번 잰 값만 믿으면 등급이 한 칸 다르게 나올 수 있어요.`,
  };
}

export const fmt = (v: number) => (Math.round(v * 10) / 10).toString();
