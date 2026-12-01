/*
 * lifeScenes.ts — 홈 INTRO 순환 애니메이션의 장면 7개 (서버에서 SVG 문자열로 그림 → /life-scenes.json)
 *
 * 장면마다 장치 하나를 lib/rig 에서 부품 → 묶음 → 전체 순서로 조립해 넣는다.
 *   1 충전소 · 전기차    2 진단 스테이션    3 ESS 단지    4 해체 스테이션
 *   5 파쇄 · 분리 라인    6 습식 제련 설비    7 양극재 · 셀 · 팩 조립 라인
 * 움직임은 CSS 가 맡는다(components/home/story.module.css): 장면이 켜지면(data-on) 그 안의 애니메이션이 처음부터 돈다.
 *   한 번만 일어나는 동작은 style="--t:시작 비율; --len:길이 비율" (장면 길이 --d 에 곱함), 계속 도는 동작은 클래스만.
 * 동작 줄이기 설정이면 애니메이션이 꺼지고 각 요소의 기본 모습(완성된 장면)만 보인다.
 * 움직임 검사: rbtest/frames.py 가 장면을 프레임 단위로 멈춰 찍고, data-chk 요소의 위치를 비교한다.
 */
import { drawPack } from './pack';
import { kit, place, CRYSTAL, RIG_DEFS } from './rig/kit';
import { shreddingLine, chargingBay, diagnosisStation, essSite, dismantleStation, refinery, assemblyLine, type Device } from './rig/devices';
export { CRYSTAL };

export const SCENE_DUR = [7, 7.5, 8, 9, 8.5, 8, 8];

/* 장면 1–3 은 왼쪽 위에 SOH 표시가 떠 있어 위쪽을 더 비운다 */
function scene(build: (k: ReturnType<typeof kit>) => Device, i: number): string {
  const k = kit();
  const d = build(k);
  return place({ k, body: d.body, labels: d.labels, under: d.under, top: i < 3 ? 116 : 80 });
}

export function drawLifeScenes(): { defs: string; scenes: string[] } {
  const pk = drawPack({ prefix: 'lsp', tags: false });
  return {
    defs: RIG_DEFS + `<g id="ls-pack">${pk.svg}</g>`,
    scenes: [chargingBay, diagnosisStation, essSite, dismantleStation, (k: ReturnType<typeof kit>) => shreddingLine(k), refinery, assemblyLine].map(scene),
  };
}
