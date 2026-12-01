/*
 * anatomy.ts — 해부도(/anatomy) 부위 4곳의 설명
 * 숫자는 쓰지 않는다(부위 정의와 처리 경로 연결만). 근거는 연결된 주제 페이지에 있다.
 */
import type { PartKey } from '@/lib/pack';

export type PathKey = 'remanufacturing' | 'reuse' | 'recycling' | 'upcycling';

export interface AnatomyPart {
  k: PartKey;
  no: string;
  name: string;
  short: string;              // 한 줄 정의
  inside: string;             // 무엇으로 이루어졌나
  paths: PathKey[];           // 이 부위에서 갈리는 처리 경로
  route: string;              // 경로와 어떻게 이어지는지
  topics: string[];           // 관련 주제 slug
}

export const PATH_LABEL: Record<PathKey, string> = {
  remanufacturing: '01 재제조',
  reuse: '02 재사용',
  recycling: '03 재활용',
  upcycling: '04 업사이클링',
};

export const ANATOMY: AnatomyPart[] = [
  {
    k: 'cell', no: '01', name: '파우치 셀', short: '에너지가 저장되는 가장 작은 단위',
    inside: '양극 · 음극 · 분리막을 겹쳐 전해액과 함께 알루미늄 파우치에 봉한 납작한 전지입니다. 모듈 안에서는 책꽂이의 책처럼 나란히 서 있습니다.',
    paths: ['remanufacturing', 'recycling', 'upcycling'],
    route: '성능이 떨어진 셀만 골라 바꾸면 재제조입니다. 더 쓸 수 없는 셀은 방전 뒤 파쇄해 블랙매스(검은 가루)로 만들고, 금속을 녹여 되찾거나(재활용) 소재째 고쳐 씁니다(업사이클링). 전해액과 흑연은 부산물 회수의 대상입니다.',
    topics: ['remanufacturing', 'recycling', 'byproduct-recovery'],
  },
  {
    k: 'module', no: '02', name: '모듈', short: '셀을 묶어 교체하는 단위',
    inside: '셀 여러 장을 양 끝의 끝판과 띠로 조여 묶고, 버스바로 직렬 · 병렬 연결한 단위입니다. 온도 · 전압 감지선이 함께 붙습니다.',
    paths: ['reuse', 'remanufacturing'],
    route: '재사용과 재제조는 보통 모듈 단위로 판단합니다. 남은 성능을 재고, 충분하면 모듈째 떼어 ESS(에너지 저장 장치)로 옮기거나 같은 차의 팩에 다시 넣습니다.',
    topics: ['reuse', 'soh-diagnosis', 'remanufacturing'],
  },
  {
    k: 'bms', no: '03', name: 'BMS · 차단 장치', short: '팩의 상태를 기록하는 두뇌',
    inside: 'BMS(배터리 관리 시스템)는 셀 전압 · 전류 · 온도를 재고 기록합니다. 차단 장치(BDU)에는 주 릴레이(컨택터) · 퓨즈 · 전류 센서가 들어 있어, BMS의 명령에 따라 고전압 회로를 잇거나 끊습니다. 주황색 고전압 배선이 이곳으로 모입니다.',
    paths: ['remanufacturing', 'reuse', 'recycling'],
    route: '어느 경로로 갈지 정하는 데 BMS 기록이 쓰입니다. 쌓인 사용 이력은 잔존수명 진단과 배터리 이력관리(배터리 여권)의 출발점이고, 해체할 때는 방전한 뒤 이 회로부터 분리합니다.',
    topics: ['soh-diagnosis', 'traceability', 'safety'],
  },
  {
    k: 'case', no: '04', name: '트레이 · 냉각판', short: '구조를 받치고 열을 빼내는 바닥',
    inside: '모듈을 받치는 알루미늄 트레이, 모듈 바로 아래에서 냉각수가 흐르는 냉각판, 차체에 고정하는 브래킷입니다. 위는 덮개로 닫습니다.',
    paths: ['recycling'],
    route: '알루미늄 · 철 구조물은 금속으로 따로 회수합니다. 덮개와 트레이가 볼트로 조립되어 있으면 떼기 쉽고, 접착제로 붙어 있으면 해체가 어려워집니다.',
    topics: ['automated-disassembly', 'design-for-disassembly', 'recycling'],
  },
];

export const isPartKey = (v: string | null): v is PartKey => !!v && ANATOMY.some((p) => p.k === v);
