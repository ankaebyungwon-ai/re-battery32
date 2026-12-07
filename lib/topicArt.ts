/*
 * topicArt.ts — 주제 머리의 장치 그림 (홈 순환 애니메이션의 장치를 그대로 다시 씀)
 *
 * 16개 주제가 모두 다른 그림을 갖는다: 홈 순환 애니메이션의 장치 6개 + 주제 전용 장치 10개(rig/topicDevices.ts).
 * 꼬리표 없이 · 움직임 없이(완성된 모습) 독립 SVG 로 그린다.
 * 독립 SVG 는 엄격한 XML 이라 한 요소에 같은 속성이 두 번 있으면 그림 전체가 깨진다 → rbtest/xmlcheck.py 로 검사.
 * /topic-art/<slug> 에서 image/svg+xml 로 내보내고(빌드 때 정적 생성), 주제 페이지는 <img> 로 불러 HTML 을 가볍게 둔다.
 * 사이트 CSS 가 닿지 않으므로 꼭 필요한 모양(모서리 선, 숨길 요소)은 SVG 안 <style> 에 적는다.
 */
import { drawPack } from './pack';
import { kit, place, RIG_DEFS } from './rig/kit';
import { shreddingLine, diagnosisStation, essSite, dismantleStation, refinery, assemblyLine, type Device } from './rig/devices';
import { safetyBay, robotCell, upcycleLab, certLab, lcaSite, scaleUp, supplyYard, passportHub, collectionDock, policyGate } from './rig/topicDevices';

type Build = (k: ReturnType<typeof kit>) => Device;
/* 주제 → 그림 (주제가 다루는 일이 일어나는 곳) */
const ART: Record<string, { name: string; build: Build }> = {
  remanufacturing: { name: '해체 작업대 · 갠트리 크레인', build: dismantleStation },
  reuse: { name: 'ESS 단지', build: essSite },
  recycling: { name: '습식 제련 설비', build: refinery },
  upcycling: { name: '관상로 · 새 소재 실험대', build: upcycleLab },
  'soh-diagnosis': { name: '진단 스테이션', build: diagnosisStation },
  safety: { name: '방전기 · 염수 방전조 · 소화 설비', build: safetyBay },
  'automated-disassembly': { name: '로봇 해체 셀', build: robotCell },
  'byproduct-recovery': { name: '파쇄 · 분리 라인', build: (k) => shreddingLine(k) },
  traceability: { name: '배터리 여권 표찰 · 스캐너 · 서버', build: passportHub },
  certification: { name: '성분 분석 실험실 · 증명서', build: certLab },
  lca: { name: '광산과 재활용 공장', build: lcaSite },
  'techno-economic': { name: '실험실에서 공장까지', build: scaleUp },
  'supply-chain': { name: '컨테이너 야적장 · 폐팩 더미', build: supplyYard },
  'design-for-disassembly': { name: '양극재 · 셀 · 팩 조립 라인', build: assemblyLine },
  'collection-logistics': { name: '상하차장의 화물차 · 운송함 · 칸막이 보관함', build: collectionDock },
  'battery-policy': { name: '관청 · 법령 게시판 · 검사 관문과 차단기', build: policyGate },
};

export const topicArtName = (slug: string) => (ART[slug] ?? ART.remanufacturing).name;

const STYLE = '.iso-e{stroke:#111214;stroke-opacity:.28;stroke-width:.7;stroke-linejoin:round}'
  + '.ls-sky,.ls-moon,.ls-window,.ls-nightflow,.ls-fall,.ls-bubble,.ls-belt,.ls-liftoff{display:none}'
  + '.ls-flow{stroke-dasharray:6 8}';

export function drawTopicArt(slug: string): string {
  const k = kit();
  const d = (ART[slug] ?? ART.remanufacturing).build(k);
  const body = place({ k, body: d.body, top: 14 });
  const pk = drawPack({ prefix: 'tap', tags: false });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><style>${STYLE}</style>`
    + `<defs>${RIG_DEFS}<g id="ls-pack">${pk.svg}</g></defs>${body}</svg>`;
}
