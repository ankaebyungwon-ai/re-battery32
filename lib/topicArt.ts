/*
 * topicArt.ts — 주제 머리의 장치 그림 (홈 순환 애니메이션의 장치를 그대로 다시 씀)
 *
 * 주제마다 가장 가까운 장면 하나를 골라, 꼬리표 없이 · 움직임 없이(완성된 모습) 독립 SVG 로 그린다.
 * /topic-art/<slug> 에서 image/svg+xml 로 내보내고(빌드 때 정적 생성), 주제 페이지는 <img> 로 불러 HTML 을 가볍게 둔다.
 * 사이트 CSS 가 닿지 않으므로 꼭 필요한 모양(모서리 선, 숨길 요소)은 SVG 안 <style> 에 적는다.
 */
import { drawPack } from './pack';
import { kit, place, RIG_DEFS } from './rig/kit';
import { shreddingLine, chargingBay, diagnosisStation, essSite, dismantleStation, refinery, assemblyLine, type Device } from './rig/devices';

type Build = (k: ReturnType<typeof kit>) => Device;
const SCENES: { name: string; build: Build }[] = [
  { name: '충전소 · 전기차', build: chargingBay },
  { name: '진단 스테이션', build: diagnosisStation },
  { name: 'ESS 단지', build: essSite },
  { name: '해체 작업대', build: dismantleStation },
  { name: '파쇄 · 분리 라인', build: (k) => shreddingLine(k) },
  { name: '습식 제련 설비', build: refinery },
  { name: '양극재 · 셀 · 팩 조립 라인', build: assemblyLine },
];

/* 주제 → 장면 (주제가 다루는 일이 일어나는 곳) */
const PICK: Record<string, number> = {
  remanufacturing: 3, reuse: 2, recycling: 5, upcycling: 5,
  'soh-diagnosis': 1, safety: 3, 'automated-disassembly': 3, 'byproduct-recovery': 4,
  traceability: 0, certification: 6,
  lca: 2, 'techno-economic': 4, 'supply-chain': 5,
  'design-for-disassembly': 6,
};

export const topicArtName = (slug: string) => SCENES[PICK[slug] ?? 3].name;

const STYLE = '.iso-e{stroke:#111214;stroke-opacity:.28;stroke-width:.7;stroke-linejoin:round}'
  + '.ls-sky,.ls-moon,.ls-window,.ls-nightflow,.ls-fall,.ls-bubble,.ls-belt,.ls-liftoff{display:none}'
  + '.ls-flow{stroke-dasharray:6 8}';

export function drawTopicArt(slug: string): string {
  const k = kit();
  const d = SCENES[PICK[slug] ?? 3].build(k);
  const body = place({ k, body: d.body, top: 14 });
  const pk = drawPack({ prefix: 'tap', tags: false });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><style>${STYLE}</style>`
    + `<defs>${RIG_DEFS}<g id="ls-pack">${pk.svg}</g></defs>${body}</svg>`;
}
