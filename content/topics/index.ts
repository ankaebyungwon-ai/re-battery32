/*
 * 주제별 내용 모음 — slug → 내용 (16개 모두 완성)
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
import lca from './lca';
import technoEconomic from './techno-economic';
import supplyChain from './supply-chain';
import designForDisassembly from './design-for-disassembly';
import collectionLogistics from './collection-logistics';
import batteryPolicy from './battery-policy';

export const CONTENT: Partial<Record<string, TopicContent>> = {
  remanufacturing, reuse, recycling, upcycling,
  'soh-diagnosis': sohDiagnosis, safety, 'automated-disassembly': automatedDisassembly,
  'byproduct-recovery': byproductRecovery, traceability, certification,
  lca, 'techno-economic': technoEconomic, 'supply-chain': supplyChain,
  'design-for-disassembly': designForDisassembly,
  'collection-logistics': collectionLogistics, 'battery-policy': batteryPolicy,
};
