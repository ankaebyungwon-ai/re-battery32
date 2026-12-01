/*
 * 주제별 내용 모음 — slug → 내용. 아직 없는 주제는 틀의 머리만 보이고 '준비 중'.
 * 5단계: 02 재사용부터. 승인 후 나머지 13쪽을 같은 틀로 추가한다.
 */
import type { TopicContent } from './types';
import reuse from './reuse';

export const CONTENT: Partial<Record<string, TopicContent>> = {
  reuse,
};
