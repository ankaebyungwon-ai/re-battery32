/*
 * stats.ts — 홈 · 주제 페이지에 나오는 숫자와 그 출처
 *
 * 규칙 (프롬프트 3-4)
 *  - 숫자마다 근거 등급(tier)과 출처(refs = 학술 문헌 번호, policy = 정책 자료 id)를 단다
 *  - 출처가 아직 확인되지 않은 숫자는 todo 에 사유를 적는다 → 검사 스크립트가 목록으로 보고하고,
 *    9단계(배포) 전에는 todo 가 하나라도 남으면 빌드를 멈춘다 (STRICT=1)
 */

export type Tier = 'academic' | 'policy' | 'company' | 'author';

export const TIER_LABEL: Record<Tier, string> = {
  academic: '학술 문헌',
  policy: '정책 · 규정',
  company: '기업 발표',
  author: '조사자 판단',
};

/* 정책 · 공공 자료 (학술 문헌이 아니어서 번호 대신 P 번호) */
export interface PolicySource { id: string; org: string; date: string; title: string; url: string; kind: string }

export const POLICY: PolicySource[] = [
  { id: 'P1', org: '법무법인(유한) 태평양', date: '2026-11-16', title: '「사용후배터리법」 시행을 앞둔 하위법령 쟁점과 우리 기업의 대응 과제 (BKL Legal Update)', url: 'https://www.bkl.co.kr/law/insight/newsletter/6861', kind: '법률 해설' },
  { id: 'C1', org: '성일하이텍', date: '2026-12-01', title: '친환경 리사이클러 소개 — "금속산화분말 기준 회수율 95% 이상" (회사 누리집, 2026-12-01 확인)', url: 'https://www.sungeelht.com/html/7', kind: '기업 발표' },
  { id: 'C2', org: '성일하이텍', date: '2022-07-14', title: '이강명 대표 인터뷰 — 폐배터리 리튬 추출 시 광산 생산 대비 CO₂ 최대 70% 절감 (한국경제신문 인터뷰, 회사 누리집 게시)', url: 'https://www.sungeelht.com/board/view/20?boardno=18', kind: '기업 발표' },
  { id: 'P4', org: 'Herbert Smith Freehills Kramer', date: '2025-10-21', title: 'EU Batteries Regulation: Latest provisions relating to battery waste management, extended producer responsibility and labelling come into effect', url: 'https://www.hsfkramer.com/insights/2025-10/eu-battery-regulation-latest-provisions-relating-to-battery-waste-management', kind: '법률 해설' },
  { id: 'P3', org: 'EUR-Lex', date: '2023', title: 'Summary: Sustainability rules for batteries and waste batteries — Regulation (EU) 2023/1542', url: 'https://eur-lex.europa.eu/EN/legal-content/summary/sustainability-rules-for-batteries-and-waste-batteries.html', kind: 'EU 규정 요약' },
];

/* 링크가 열리지 않아 뺀 정책 자료 (2026-11-30 확인). 같은 내용은 P1 에 인용돼 있어 숫자의 출처는 유지됨 */
export const POLICY_SET_ASIDE: (PolicySource & { reason: string })[] = [
  { id: 'P2', org: '산업통상부', date: '2026-05-21', title: '사용후 배터리 안전 관리체계 도입으로 배터리 순환 생태계 구축 (보도자료)', url: 'https://www.motir.go.kr/kor/article/ATCL3f49a5a8c/171852/view', kind: '정부 발표', reason: '주소가 열리지 않음 (자동 접속 차단 또는 주소 변경 가능성). 원문 위치를 다시 찾으면 복구' },
];

export interface Stat {
  key: string;
  value: string;
  label: string;
  tier: Tier;
  refs?: number[];     // REFERENCES id
  policy?: string[];   // POLICY id
  note?: string;
  todo?: string;       // 출처 확인이 남은 경우 그 사유
}

export const STATS: Stat[] = [
  { key: 'waste-2030', value: '107,500개', label: '2030년 국내 사용후 배터리 배출 전망', tier: 'policy', policy: ['P1'], note: '2023년 실적은 약 2,355개. 정부 추정치를 법률 해설(P1)에서 재인용' },
  { key: 'waste-2023', value: '2,355개', label: '2023년 국내 사용후 배터리 배출 실적', tier: 'policy', policy: ['P1'] },
  { key: 'law-2027', value: '2027.5.27', label: '「사용후 배터리의 관리 및 산업육성에 관한 법률」 시행일', tier: 'policy', policy: ['P1'], note: '떼기 전 성능평가 · 안전검사 의무' },
  { key: 'eu-li-2027', value: '리튬 50%', label: 'EU 폐배터리 리튬 회수 목표 (2027년 말)', tier: 'policy', policy: ['P3'], note: '2031년 말 80%' },
  { key: 'topics', value: '16', label: '연구 주제', tier: 'author' },
  { key: 'hydro-95', value: '95% 이상', label: '습식 공정 금속 회수율 (금속산화분말 기준, 기업 발표)', tier: 'company', policy: ['C1'], note: '국내 대표 재활용 기업이 스스로 밝힌 수치. 외부 검증 전' },
  { key: 'co2-70', value: '최대 70%', label: '폐배터리 리튬의 CO₂ 절감 (광산 생산 대비, 기업 대표 발언)', tier: 'company', policy: ['C2'], note: '2022년 언론 인터뷰의 발언. 계산 근거는 공개되지 않음' },
  { key: 'process-9-4', value: '9 → 4', label: '재활용 공정 9종 중 상용 · 준상용 4종', tier: 'author', note: '나머지 5종은 이론 · 연구 단계 (조사자 분류)' },
];

export const statByKey = (key: string) => STATS.find((s) => s.key === key);
