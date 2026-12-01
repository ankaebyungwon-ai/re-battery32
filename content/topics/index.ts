/*
 * 주제별 내용 모음 — slug → 내용. 아직 없는 주제는 틀의 머리만 보이고 '준비 중'.
 */
import type { TopicContent } from './types';
import remanufacturing from './remanufacturing';
import reuse from './reuse';
import recycling from './recycling';
import upcycling from './upcycling';
import sohDiagnosis from './soh-diagnosis';
import safety from './safety';
import automatedDisassembly from './automated-disassembly';
import byproductRecovery from './byproduct-recovery';
import traceability from './traceability';
import certification from './certification';

export const CONTENT: Partial<Record<string, TopicContent>> = {
  remanufacturing, reuse, recycling, upcycling,
  'soh-diagnosis': sohDiagnosis, safety, 'automated-disassembly': automatedDisassembly,
  'byproduct-recovery': byproductRecovery, traceability, certification,
};
