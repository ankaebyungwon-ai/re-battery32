/*
 * 주제별 내용 모음 — slug → 내용. 아직 없는 주제는 틀의 머리만 보이고 '준비 중'.
 */
import type { TopicContent } from './types';
import remanufacturing from './remanufacturing';
import reuse from './reuse';
import recycling from './recycling';
import upcycling from './upcycling';

export const CONTENT: Partial<Record<string, TopicContent>> = {
  remanufacturing, reuse, recycling, upcycling,
};
