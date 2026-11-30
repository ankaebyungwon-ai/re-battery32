/*
 * topics.ts — 사이트 전체의 뼈대: 네 묶음과 14개 주제
 * 번호 · slug · 묶음은 바꾸지 않는다 (주소가 바뀌면 바깥 링크가 깨짐).
 */

export type Group = 'paths' | 'support' | 'evaluation' | 'design';

export interface GroupInfo {
  id: Group;
  letter: 'A' | 'B' | 'C' | 'D';
  en: string;          // 'PATHWAYS'
  ko: string;          // '처리 경로'
  range: string;       // '01–04'
  question: string;    // 묶음이 답하는 질문
}

export interface Topic {
  no: string;          // '01'
  slug: string;
  title: string;
  en: string;
  group: Group;
  tagline: string;     // 카드 한 줄 요약 (보고서 원문 확인 후 다듬기)
  depth: Depth;        // 조사 깊이 ('조사의 깊이' 표)
  asOf: string;        // 내용 기준 시점
  related: string[];   // 이어 읽기 slug 3개
}

export type Depth = '심층 분석' | '개괄' | '병목으로 다룸' | '확장 후보';
export const DEPTHS: Depth[] = ['심층 분석', '개괄', '병목으로 다룸', '확장 후보'];

export const GROUPS: GroupInfo[] = [
  { id: 'paths',      letter: 'A', en: 'PATHWAYS',      ko: '처리 경로', range: '01–04', question: '무엇을 할 것인가' },
  { id: 'support',    letter: 'B', en: 'ENABLING TECH', ko: '지원 기술', range: '05–10', question: '무엇이 있어야 가능한가' },
  { id: 'evaluation', letter: 'C', en: 'ASSESSMENT',    ko: '평가',     range: '11–13', question: '좋은지 어떻게 판단하는가' },
  { id: 'design',     letter: 'D', en: 'DESIGN',        ko: '설계',     range: '14',    question: '애초에 어떻게 만들 것인가' },
];

export const TOPICS: Topic[] = [
  { no: '01', slug: 'remanufacturing',        title: '재제조',            en: 'Remanufacturing',         group: 'paths',      tagline: '지친 셀만 바꿔 다시 전기차로', depth: '개괄', asOf: '2026-09', related: ['soh-diagnosis', 'automated-disassembly', 'reuse'] },
  { no: '02', slug: 'reuse',                  title: '재사용',            en: 'Reuse · Second Life',     group: 'paths',      tagline: '자동차엔 부족해도 ESS엔 충분하다', depth: '개괄', asOf: '2026-09', related: ['soh-diagnosis', 'lca', 'recycling'] },
  { no: '03', slug: 'recycling',              title: '재활용',            en: 'Recycling',               group: 'paths',      tagline: '배터리를 원소로 되돌린다', depth: '심층 분석', asOf: '2026-09', related: ['byproduct-recovery', 'techno-economic', 'certification'] },
  { no: '04', slug: 'upcycling',              title: '업사이클링',         en: 'Upcycling',               group: 'paths',      tagline: '원소로 돌아가지 않고 새 소재로', depth: '심층 분석', asOf: '2026-09', related: ['recycling', 'lca', 'techno-economic'] },
  { no: '05', slug: 'soh-diagnosis',          title: '잔존수명 진단',      en: 'SOH Diagnosis',           group: 'support',    tagline: '세 갈래 경로의 입구', depth: '병목으로 다룸', asOf: '2026-09', related: ['reuse', 'remanufacturing', 'traceability'] },
  { no: '06', slug: 'safety',                 title: '안전 관리',          en: 'Safety',                  group: 'support',    tagline: '모든 공정은 방전에서 시작한다', depth: '확장 후보', asOf: '2026-09', related: ['automated-disassembly', 'recycling', 'soh-diagnosis'] },
  { no: '07', slug: 'automated-disassembly',  title: '자동화 해체',        en: 'Automated Disassembly',   group: 'support',    tagline: '사람 손에서 로봇 팔로', depth: '병목으로 다룸', asOf: '2026-09', related: ['design-for-disassembly', 'safety', 'remanufacturing'] },
  { no: '08', slug: 'byproduct-recovery',     title: '부산물 회수',        en: 'By-product Recovery',     group: 'support',    tagline: '전해액과 흑연까지', depth: '확장 후보', asOf: '2026-09', related: ['recycling', 'lca', 'safety'] },
  { no: '09', slug: 'traceability',           title: '이력관리',           en: 'Battery Passport · Traceability', group: 'support', tagline: '제조부터 재활용까지 추적', depth: '확장 후보', asOf: '2026-09', related: ['certification', 'soh-diagnosis', 'supply-chain'] },
  { no: '10', slug: 'certification',          title: '재생원료 인증',      en: 'Recycled Content Certification', group: 'support', tagline: '얼마나 되찾았는지 증명', depth: '확장 후보', asOf: '2026-09', related: ['traceability', 'supply-chain', 'recycling'] },
  { no: '11', slug: 'lca',                    title: '전과정평가',         en: 'Life Cycle Assessment',   group: 'evaluation', tagline: '환경에 이로운지 숫자로', depth: '심층 분석', asOf: '2026-09', related: ['techno-economic', 'reuse', 'recycling'] },
  { no: '12', slug: 'techno-economic',        title: '기술경제성 분석',    en: 'Techno-economic Analysis', group: 'evaluation', tagline: '실험실 99%와 공장 이익 사이', depth: '심층 분석', asOf: '2026-09', related: ['lca', 'recycling', 'supply-chain'] },
  { no: '13', slug: 'supply-chain',           title: '공급망 · 자원안보',  en: 'Supply Chain · Resource Security', group: 'evaluation', tagline: '도시 광산으로서의 폐배터리', depth: '확장 후보', asOf: '2026-09', related: ['certification', 'techno-economic', 'recycling'] },
  { no: '14', slug: 'design-for-disassembly', title: '분해를 고려한 설계', en: 'Design for Disassembly',  group: 'design',     tagline: '처음부터 처리하기 쉽게', depth: '확장 후보', asOf: '2026-09', related: ['automated-disassembly', 'traceability', 'recycling'] },
];

export const groupOf = (id: Group) => GROUPS.find((g) => g.id === id)!;
export const topicsIn = (id: Group) => TOPICS.filter((t) => t.group === id);
export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);

/* 이전 · 다음 주제 (01에는 이전, 14에는 다음이 없음) */
export function neighbors(slug: string) {
  const i = TOPICS.findIndex((t) => t.slug === slug);
  return { prev: i > 0 ? TOPICS[i - 1] : undefined, next: i < TOPICS.length - 1 ? TOPICS[i + 1] : undefined };
}
