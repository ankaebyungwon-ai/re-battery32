/*
 * 주제 페이지 한 쪽의 내용 (2-3 틀). 16개 파일이 이 모양을 따른다.
 * 틀(app/topics/[slug]/page.tsx)이 순서와 모양을 정하고, 여기는 글 · 숫자 · 그림만 담는다.
 */
import type { Tier } from '@/data/stats';

export interface TopicStat {
  value: string;
  label: string;
  tier: Tier;
  refs?: number[];
  policy?: string[];
  body: React.ReactNode;
}

export interface TopicSection {
  id: string;              // 목차 앵커 (s1, s2 …)
  title: string;           // 결론형 문장
  body: React.ReactNode;   // 글 + 그림(그림 번호는 섹션 순서와 같게)
}

/* 이 페이지의 한계 — 모든 주제 페이지 끝(근거 절 앞)에 같은 모양으로 */
export interface TopicLimits {
  scope: string[];        // 다루지 않은 것
  simplified: string[];   // 단순하게 줄인 것 (한 연구 · 한 조건의 값 등)
  assumed: string[];      // 가정 · 판단 · 확인하지 못해 뺀 것
}

export interface TopicContent {
  description: string;     // 메타 설명 (주제마다 따로)
  position: string;        // 위치 설명 — '세 갈래 처리 경로 중 두 번째'
  asOf: string;            // 내용 기준 시점 'YYYY-MM'
  intro: React.ReactNode;  // 도입 문단
  stats: [TopicStat, TopicStat, TopicStat];
  sections: TopicSection[];
  limits: TopicLimits;
  refs: number[];          // 이 페이지가 인용한 문헌 번호 — 검사 스크립트가 본문 <Cite> 와 대조
  policy: string[];        // 이 페이지가 인용한 정책 자료 id (data/stats.ts POLICY)
}
