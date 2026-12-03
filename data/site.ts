/*
 * site.ts — 사이트 정체성과 메뉴
 */

export const SITE = {
  name: 'Re-Battery',
  sub: 'BATTERY AFTERLIFE',
  motto: 'Finite Batteries, Infinite Resources',
  credit: 'Battery Recycling Research Project',
  year: 2026,
  homeTitle: 'Re-Battery — 폐배터리 활용방안 14개 주제',
  description: '폐배터리 활용방안을 처리 경로 · 지원 기술 · 평가 · 설계의 14개 주제로 정리한 학생 연구. 모든 수치에 출처를 달았습니다.',
};

/* 헤더 메뉴 7개 — 순서 고정 */
export const NAV = [
  { label: '소개',       href: '/about' },
  { label: '해부도',     href: '/anatomy' },
  { label: '처리 경로',  href: '/topics#paths',      group: 'paths' },
  { label: '지원 기술',  href: '/topics#support',    group: 'support' },
  { label: '평가 · 설계', href: '/topics#evaluation', group: 'evaluation' },
  { label: '실험실',     href: '/lab' },
  { label: '참고문헌',   href: '/references' },
] as const;

/* 푸터 ARCHIVE 묶음 */
export const ARCHIVE = [
  { label: '사이트 소개', href: '/about' },
  { label: '주제 한눈에', href: '/topics' },
  { label: '실험실',     href: '/lab' },
  { label: '참고문헌',   href: '/references' },
  { label: '용어 모음',  href: '/glossary' },
];
