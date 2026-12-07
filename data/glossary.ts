/*
 * glossary.ts — 용어 풀이 (본문의 점선 밑줄 말풍선 · /glossary 용어 모음이 같은 글을 쓴다)
 *
 * 한 용어 = 짧은 풀이(short, 일반적인 뜻) + 이 사이트에서 가리키는 값(site) + 그 값의 근거(tier · refs · policy).
 *  - site 의 숫자 · 날짜는 주제 페이지 본문과 같은 값만 쓴다. 본문을 고치면 여기도 고친다.
 *  - match: 본문에서 이 용어를 찾을 글자들(앞에 있을수록 먼저 찾음). 비우면 자동 연결하지 않는다
 *    (재제조 · 재사용처럼 곳곳에 나오는 기본 낱말은 밑줄이 너무 많아져서 용어 모음에만 둔다).
 *  - home: 이 용어가 곧 그 주제인 페이지(예: LCA ↔ 11 전과정평가). 그 페이지에서는 본문에 밑줄을 달지 않는다.
 * JSX 없이 글자만 둔다 — 검사 스크립트(node)가 그대로 읽는다.
 */
import type { Tier } from './stats.ts';

export type TermGroup = 'paths' | 'parts' | 'health' | 'process' | 'policy';

export const TERM_GROUPS: { key: TermGroup; title: string; note: string }[] = [
  { key: 'paths', title: '처리 경로', note: '떼어 낸 배터리가 갈 수 있는 길' },
  { key: 'parts', title: '배터리의 구조와 소재', note: '무엇을 되찾고 무엇을 바꾸나' },
  { key: 'health', title: '진단 · 안전', note: '얼마나 남았고, 얼마나 위험한가' },
  { key: 'process', title: '재활용 공정', note: '부수고 녹이고 가려내는 방법' },
  { key: 'policy', title: '평가 · 제도', note: '좋은지 판단하고, 규칙으로 정하는 일' },
];

export interface Term {
  id: string;
  term: string;          // 표제어
  aka?: string;          // 영문 · 약어
  group: TermGroup;
  short: string;         // 일반적인 뜻 (한두 문장) — 조사자가 정리한 사전적 설명
  shortRefs?: number[];  // 그 뜻을 본문이 문헌으로 정의한 경우에만 번호
  site?: string;         // 이 사이트에서 가리키는 값 · 쓰임
  tier?: Tier;           // site 문장의 근거 등급
  refs?: number[];       // site 문장의 학술 문헌 번호
  policy?: string[];     // site 문장의 정책 자료 id
  note?: string;         // 이 사이트가 정한 어림값 · 쓰는 방식 (항상 '조사자 판단'으로 따로 표시)
  topics: string[];      // 자세히 다루는 주제 slug
  home?: string;         // 이 용어가 곧 주제인 페이지 — 거기서는 밑줄 생략
  match: string[];
}

export const TERMS: Term[] = [
  /* ── 처리 경로 ── */
  {
    id: 'remanufacturing', term: '재제조', aka: 'Remanufacturing', group: 'paths',
    short: '쓰던 제품을 분해 · 세척 · 선별 · 복원 · 재조립해 적어도 원래 성능으로 되돌리는 일.', shortRefs: [78],
    site: '배터리에서는 팩을 열어 지친 셀 · 모듈만 바꿔 다시 전기차에 싣는 길입니다. 세 갈래 가운데 요구 성능과 안전 기준이 가장 높습니다.',
    tier: 'author', topics: ['remanufacturing'], match: [],
  },
  {
    id: 'reuse', term: '재사용', aka: 'Reuse · Second life', group: 'paths',
    short: '차에서 내린 배터리를 고치지 않거나 조금만 손봐 성능 요구가 낮은 다른 용도로 한 번 더 쓰는 일.',
    site: '대표 용도는 한곳에 고정된 에너지저장장치(ESS)입니다. 재활용을 대신하는 길이 아니라 그 앞에 끼워 넣는 단계입니다.',
    tier: 'author', topics: ['reuse'], match: [],
  },
  {
    id: 'recycling', term: '재활용', aka: 'Recycling', group: 'paths',
    short: '배터리를 부수고 녹여 리튬 · 니켈 · 코발트 같은 원료로 되돌리는 일.',
    site: '재제조 · 재사용을 거친 배터리도 마지막에는 여기로 옵니다. 국내 상용 공정은 블랙매스를 산에 녹이는 습식 제련입니다.',
    tier: 'academic', refs: [41], topics: ['recycling'], match: [],
  },
  {
    id: 'upcycling', term: '업사이클링', aka: 'Upcycling', group: 'paths',
    short: '폐배터리의 부품을 금속까지 분해하지 않은 채 다른 기능성 소재로 다시 짓는 일.',
    site: '실험실 성능은 인상적이지만, 공장 규모로 검증된 사례는 아직 드뭅니다(04 업사이클링).',
    tier: 'author', topics: ['upcycling'], match: [],
  },
  {
    id: 'ess', term: 'ESS', aka: '에너지저장장치 · Energy Storage System', group: 'paths',
    short: '전기를 저장해 두었다가 필요할 때 내보내는 고정형 장치. 남는 태양광 전기를 담거나 전력 수요가 몰릴 때를 메웁니다.',
    site: '전기차에서 은퇴한 배터리의 대표 재사용처입니다. 차보다 공간 · 무게 제약이 느슨해, 남은 용량으로도 쓸 수 있습니다.',
    tier: 'author', topics: ['reuse'], match: ['ESS'],
  },

  /* ── 배터리의 구조와 소재 ── */
  {
    id: 'cell-module-pack', term: '셀 · 모듈 · 팩', aka: 'Cell · Module · Pack', group: 'parts',
    short: '셀은 에너지가 저장되는 가장 작은 단위, 모듈은 셀 여러 개를 묶은 교체 단위, 팩은 모듈 · BMS · 냉각 장치를 한 상자에 담은 완성품입니다.',
    site: '해부도 페이지에서 부품마다 어느 처리 경로로 가는지 볼 수 있습니다.',
    tier: 'author', topics: ['remanufacturing', 'automated-disassembly'], match: [],
  },
  {
    id: 'bms', term: 'BMS', aka: '배터리 관리 시스템 · Battery Management System', group: 'parts',
    short: '셀의 전압 · 전류 · 온도를 재고 기록해 배터리를 보호하는 팩의 두뇌.',
    site: '셀 하나하나를 감시하는 BMS는 셀만 바꾸는 재제조가 현실이 되기 위한 설계 조건으로 꼽힙니다(01 재제조).',
    tier: 'academic', refs: [104], topics: ['remanufacturing', 'soh-diagnosis'], match: ['BMS'],
  },
  {
    id: 'cathode', term: '양극재', aka: 'Cathode active material', group: 'parts',
    short: '배터리 양극에 바르는 활물질. 리튬과 니켈 · 코발트 · 망간 같은 값비싼 금속이 들어 있어 재활용의 주된 대상입니다.',
    site: 'EU 재생원료 목표를 채우는 열쇠는 수거율보다 EU 안의 양극재 생산 능력이라는 분석이 있습니다. 회수한 금속을 다시 배터리 소재로 만들 공장이 없으면 원료는 국경을 넘어 빠져나갑니다(10 재생원료 인증).',
    tier: 'academic', refs: [8], topics: ['recycling', 'certification'], match: ['양극재'],
  },
  {
    id: 'ncm-lfp', term: 'NCM · LFP', aka: '양극재의 두 대표 계열 (NCM 은 NMC 라고도 씀)', group: 'parts',
    short: 'NCM은 니켈 · 코발트 · 망간 산화물 양극재로 에너지 밀도가 높습니다. LFP는 리튬 인산철 양극재로 값싸고 안정적이지만, 되찾을 값비싼 금속이 적습니다.',
    site: '양극 화학(NMC · NCA · LFP)과 재활용 공정을 함께 바꿔 가며 환경 영향을 비교한 연구가 있습니다(11 전과정평가).',
    tier: 'academic', refs: [44], topics: ['lca', 'recycling'], match: ['LFP', 'NCM'],
  },
  {
    id: 'electrolyte', term: '전해액', aka: 'Electrolyte', group: 'parts',
    short: '양극과 음극 사이에서 리튬 이온이 오가는 통로가 되는 액체. 불붙기 쉬운 유기 용매에 리튬염(LiPF₆)을 녹여 만듭니다.',
    site: '재활용 공정에서 불과 유독 가스의 주된 원인이며, 지금은 대부분 태워지거나 버려집니다(08 부산물 회수).',
    tier: 'author', topics: ['byproduct-recovery', 'safety'], home: 'byproduct-recovery', match: ['전해액'],
  },

  /* ── 진단 · 안전 ── */
  {
    id: 'soh', term: '잔존용량', aka: 'SOH · State of Health', group: 'health',
    short: '배터리가 지금 담을 수 있는 용량이 새것일 때의 몇 %인지 나타낸 값. 100%에서 시작해 쓸수록 줄어듭니다.',
    site: '전기차에서 은퇴하는 시점은 흔히 약 80%로 잡고, 첫 번째 삶의 끝을 70–80%로 넓게 보는 리뷰도 있습니다.',
    note: '이 사이트의 계단 그림과 갈림길 계산기는 80% 이상 재제조 · 60–80% 재사용 · 60% 미만 재활용을 어림값으로 씁니다. 문헌과 용도마다 다릅니다.',
    tier: 'academic', refs: [98, 80], topics: ['soh-diagnosis', 'reuse'], home: 'soh-diagnosis', match: ['잔존용량', 'SOH'],
  },
  {
    id: 'sos', term: '안전 상태', aka: 'SOS · State of Safety', group: 'health',
    short: '배터리가 열 · 전기 면에서 위험한 상태로 가고 있지 않은지를 나타내는 지표. 용량이 충분해도 안전 상태가 나쁘면 다시 쓸 수 없습니다.',
    site: '재사용으로 가려면 잔존용량과 함께 잽니다. 오래된 배터리일수록 위험이 커서 더 중요합니다(05 잔존수명 진단).',
    tier: 'academic', refs: [80], topics: ['soh-diagnosis', 'reuse'], home: 'soh-diagnosis', match: ['SOS'],
  },
  {
    id: 'soc', term: '충전 상태', aka: 'SOC · State of Charge', group: 'health',
    short: '지금 들어 있는 전기가 가득 찼을 때의 몇 %인지 나타낸 값. 휴대폰의 배터리 표시와 같은 개념입니다.',
    site: '잔존용량과 안전 상태를 추정하는 일은 충전 상태를 정확히 아는 데서 출발합니다(05 잔존수명 진단).',
    tier: 'academic', refs: [80], topics: ['soh-diagnosis'], home: 'soh-diagnosis', match: ['SOC'],
  },
  {
    id: 'thermal-runaway', term: '열폭주', aka: 'Thermal runaway', group: 'health',
    short: '셀이 과열되면 안에서 열을 내는 반응이 연쇄로 일어나 온도가 걷잡을 수 없이 오르는 현상. 불과 폭발로 이어질 수 있습니다.',
    site: '해체 · 파쇄 전에 반드시 방전하고 안전 관리를 하는 이유입니다(06 안전 관리).',
    tier: 'author', topics: ['safety', 'automated-disassembly'], home: 'safety', match: ['열폭주'],
  },
  {
    id: 'brine-discharge', term: '소금물 방전', aka: 'Brine discharge', group: 'health',
    short: '배터리를 소금물에 담가 남은 전기를 빼는 가장 흔한 방법. 간단하고 싸지만, 통째로 담그면 단자가 심하게 부식할 수 있습니다.',
    site: '소금물 방전 뒤 개방 전압을 2.0 V까지 낮추는 방법이 제시됐습니다. 그 전에는 전압이 다시 올라 잘못 읽힐 수 있습니다.',
    tier: 'academic', refs: [39], topics: ['safety'], home: 'safety', match: ['소금물 방전'],
  },

  /* ── 재활용 공정 ── */
  {
    id: 'black-mass', term: '블랙매스', aka: 'Black mass', group: 'process',
    short: '방전한 배터리를 파쇄 · 선별한 뒤 남는 검은 가루. 양극과 음극의 활물질이 섞여 있어 금속을 되찾는 원료가 됩니다.',
    site: '국내 상용 재활용은 블랙매스를 산에 녹여 금속을 하나씩 가려내는 습식 제련입니다(03 재활용).',
    tier: 'academic', refs: [41], topics: ['recycling', 'byproduct-recovery'], home: 'recycling', match: ['블랙매스'],
  },
  {
    id: 'leaching', term: '침출', aka: 'Leaching', group: 'process',
    short: '고체 속 금속을 산 같은 용액에 녹여 내는 단계. 습식 제련의 첫 화학 단계입니다.',
    site: '국내 상용 공정은 황산으로 침출합니다(03 재활용).',
    tier: 'academic', refs: [41], topics: ['recycling', 'byproduct-recovery'], match: ['침출'],
  },
  {
    id: 'hydrometallurgy', term: '습식 제련', aka: 'Hydrometallurgy', group: 'process',
    short: '금속을 산 같은 용액에 녹인 뒤, 화학적 성질의 차이로 하나씩 분리해 되찾는 방법.',
    site: '리튬까지 회수할 수 있고 건식보다 에너지를 덜 쓰지만, 유해 약품 · 부식 · 용매 재생이 과제입니다. 상용이며 황산 침출이 기준입니다.',
    tier: 'academic', refs: [11, 41], topics: ['recycling', 'lca'], home: 'recycling', match: ['습식 제련', '습식 공정', '습식'],
  },
  {
    id: 'pyrometallurgy', term: '건식 제련', aka: 'Pyrometallurgy', group: 'process',
    short: '높은 온도로 녹여 니켈 · 코발트 같은 금속을 합금으로 되찾는 방법.',
    site: '에너지를 많이 쓰고 배출 · 비용이 크며, 리튬을 잃기 쉽습니다. 상용입니다.',
    tier: 'academic', refs: [11, 10], topics: ['recycling', 'lca'], home: 'recycling', match: ['건식 제련', '건식'],
  },
  {
    id: 'direct-recycling', term: '직접 재생', aka: 'Direct recycling', group: 'process',
    short: '양극재를 원소까지 녹이지 않고, 빠져나간 리튬만 다시 채워 결정 구조를 되살리는 방법.', shortRefs: [3],
    site: '에너지와 약품을 덜 쓰지만 순도 확보와 경제성이 과제이며, 아직 파일럿 · 연구 단계입니다.',
    tier: 'academic', refs: [3, 11], topics: ['recycling', 'lca'], home: 'recycling', match: ['직접 재생'],
  },

  /* ── 평가 · 제도 ── */
  {
    id: 'lca', term: '전과정평가', aka: 'LCA · Life Cycle Assessment', group: 'policy',
    short: '원료를 캐는 순간부터 버리거나 되살리는 순간까지의 환경 영향을 한 줄로 세워 비교하는 방법.',
    site: '같은 재활용이라도 어떤 공정으로, 어떤 전기로, 어디까지를 계산에 넣느냐에 따라 결론이 달라집니다(11 전과정평가).',
    tier: 'author', topics: ['lca'], home: 'lca', match: ['전과정평가', 'LCA'],
  },
  {
    id: 'tea', term: '기술경제성 분석', aka: 'TEA · Techno-Economic Analysis', group: 'policy',
    short: '공정의 비용과 수익을 함께 계산해, 어떤 조건에서 그 기술이 돈이 되는지 따지는 방법.',
    site: '실험실의 “회수율 99%”가 공장의 이익으로 이어지는지는 운송비 · 인건비 · 금속 시세 · 원료 매입가에 달려 있습니다(12 기술경제성 분석).',
    tier: 'author', topics: ['techno-economic'], home: 'techno-economic', match: ['기술경제성 분석', 'TEA'],
  },
  {
    id: 'battery-passport', term: '배터리 여권', aka: 'Battery passport', group: 'policy',
    short: '배터리의 소재 · 제조 · 사용 · 수리 이력을 담아 가치사슬 전체가 함께 보는 디지털 기록.',
    site: 'EU 배터리 규정에 따라 2027년 2월부터 유럽 시장에 적용됩니다(09 이력관리).',
    tier: 'academic', refs: [21], topics: ['traceability'], home: 'traceability', match: ['디지털 배터리 여권', '배터리 여권'],
  },
  {
    id: 'recycled-content', term: '재생원료 함유율', aka: 'Recycled content', group: 'policy',
    short: '새 배터리에 들어간 원료 가운데 재활용으로 되찾은 원료의 비율.',
    site: 'EU는 2031년 8월 18일부터 전기차 배터리에 코발트 16% · 리튬 6% · 니켈 6% 이상을 의무로 정했습니다. 한국 「사용후배터리법」도 함유율 인증과 목표제를 도입합니다.',
    tier: 'policy', policy: ['P3', 'P1'], topics: ['certification'], home: 'certification', match: ['재생원료'],
  },
  {
    id: 'battery-act', term: '사용후배터리법', aka: '한국', group: 'policy',
    short: '전기차 등에서 나온 사용후 배터리의 성능평가 · 재사용 · 재활용 · 이력관리를 정한 한국 법.',
    site: '2027년 5월 27일 시행. 차에서 떼기 전 성능평가로 재제조 · 재사용 · 재활용 등급을 판정하고 그 등급의 용도로 쓰게 합니다(높은 등급을 낮은 등급 용도로 쓰는 것은 허용). 재생원료 인증 제도도 둡니다.',
    tier: 'policy', policy: ['P1'], topics: ['reuse', 'certification', 'battery-policy'], match: ['사용후배터리법'],
  },
  {
    id: 'epr', term: '생산자책임재활용', aka: 'EPR · Extended Producer Responsibility', group: 'policy',
    short: '제품을 만든(수입한) 회사가 그 제품이 버려진 뒤의 수거 · 재활용까지 책임지게 하는 제도. 확대생산자책임이라고도 합니다.',
    site: 'EU는 2025년 8월 18일부터 전기차 배터리 생산자가 폐배터리를 무상으로 회수하고, 나라 전역을 덮는 회수 체계를 갖추게 했습니다(16 사용후 배터리 제도).',
    tier: 'policy', policy: ['P4'], topics: ['battery-policy'], match: ['생산자책임재활용', '생산자 책임'],
  },
  {
    id: 'reverse-logistics', term: '역물류', aka: 'Reverse logistics', group: 'policy',
    short: '쓰고 난 제품을 소비자 쪽에서 거둬 수리 · 재사용 · 재활용 시설로 되돌려 보내는 물류. 보통의 물류와 방향이 반대입니다.',
    site: '전기차 배터리 문헌 17편의 추정을 모으면, 운송비는 재활용 총비용의 평균 41%였습니다(15 수거 · 운송 · 보관).',
    tier: 'academic', refs: [133], topics: ['collection-logistics'], home: 'collection-logistics', match: ['역물류'],
  },
  {
    id: 'urban-mine', term: '도시 광산', aka: 'Urban mining', group: 'policy',
    short: '버려진 제품 속 금속을 광산처럼 보고 되찾자는 생각. 폐배터리는 리튬 · 코발트 · 니켈의 도시 광산으로 불립니다.',
    site: '다만 이 광산은 배터리가 은퇴해야 열리고, 그 크기는 생각보다 작을 수 있습니다(13 공급망 · 자원안보).',
    tier: 'author', topics: ['supply-chain'], home: 'supply-chain', match: ['도시 광산'],
  },
  {
    id: 'dfd', term: '분해를 고려한 설계', aka: 'Design for disassembly', group: 'policy',
    short: '처음 만들 때부터 진단 · 해체 · 재활용이 쉽도록 배터리를 설계하는 것.',
    site: '다른 주제들이 부딪힌 문제 — 진단이 어렵다, 해체가 비싸다, 성분을 모른다 — 는 상당 부분 배터리를 만들 때 정해집니다(14).',
    tier: 'author', topics: ['design-for-disassembly'], match: [],
  },
];

export const termById = (id: string) => TERMS.find((t) => t.id === id);
