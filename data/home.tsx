/*
 * home.tsx — 홈 화면 글 (섹션 구조는 app/page.tsx)
 * 주제 요약은 일반적인 설명만 쓰고, 구체적인 주장에는 인용을 단다(참고문헌 페이지로 이동).
 */
import Cite from '@/components/Cite';
import type { Group } from './topics';
import type { PartKey } from '@/lib/pack';

/* INTRO — 배터리의 생애 6단계 (각 단계는 해당 주제로 이어짐) */
export const LIFE = [
  { n: 1, label: '사용 · 충전', slug: 'traceability', story: '전기차는 충전과 주행을 수없이 거듭합니다. 그동안 남은 성능(SOH)이 조금씩 줄고, 그 기록이 배터리 이력으로 남습니다.' },
  { n: 2, label: '회수 · 진단', slug: 'soh-diagnosis', story: '차에서 떼어 낸 팩을 검사 장비에 연결해 남은 성능을 잽니다. 결과에 따라 재제조 · 재사용 · 재활용 가운데 갈 길이 정해집니다.' },
  { n: 3, label: '재사용', slug: 'reuse', story: '차에는 부족해도 에너지 저장 장치(ESS)에는 충분한 배터리는 컨테이너형 ESS에서 두 번째 삶을 삽니다. 낮에 태양광 전기를 모아 두었다가 밤에 내보냅니다.' },
  { n: 4, label: '방전 · 해체', slug: 'automated-disassembly', story: '더 쓸 수 없는 팩은 남은 전기를 빼고, 덮개와 고정 볼트를 풀어 모듈을 하나씩 꺼냅니다. 이 일을 로봇에 맡기려는 연구가 이어지고 있습니다.' },
  { n: 5, label: '파쇄 · 분리', slug: 'byproduct-recovery', story: '모듈을 잘게 부수고 체로 걸러 알루미늄 · 구리 조각과 검은 가루(블랙매스)로 나눕니다. 전해액 · 흑연 같은 부산물을 어떻게 모을지도 이 단계의 과제입니다.' },
  { n: 6, label: '소재 회수', slug: 'recycling', story: '블랙매스를 산에 녹이고 금속별로 나눠 황산니켈 · 황산코발트 · 황산망간 · 탄산리튬 같은 원료로 되찾습니다.' },
  { n: 7, label: '새 배터리', slug: 'design-for-disassembly', story: '되찾은 원료로 양극재를 만들고 새 셀과 팩을 조립합니다. 처음부터 떼기 쉽게 설계하면 다음 순환이 쉬워집니다.' },
];

/* ANATOMY — 부위 4곳 */
export const PARTS: { k: PartKey; no: string; name: string; short: string; route: string }[] = [
  { k: 'cell', no: '01', name: '파우치 셀', short: '에너지가 저장되는 가장 작은 단위', route: '재활용으로 가면 파쇄되어 블랙매스(검은 가루)가 됩니다. 성능이 떨어진 셀만 바꾸면 재제조입니다.' },
  { k: 'module', no: '02', name: '모듈', short: '셀을 묶어 교체하는 단위', route: '재사용과 재제조는 보통 모듈 단위로 판단합니다. 모듈째 떼어 ESS 로 옮기기도 합니다.' },
  { k: 'bms', no: '03', name: 'BMS · 차단 장치', short: '팩의 상태를 기록하는 두뇌', route: '주황색 고전압 배선이 모이는 곳입니다. 해체 전에 방전하고 이 회로부터 분리합니다.' },
  { k: 'case', no: '04', name: '트레이 · 냉각판', short: '구조를 받치고 열을 빼내는 바닥', route: '알루미늄 · 철 구조물은 금속으로 따로 회수합니다. 볼트로 조립된 팩일수록 해체가 쉽습니다.' },
];

/* LAYERS — 네 묶음 설명 */
export const LAYERS: Record<Group, React.ReactNode> = {
  paths: <>떼어 낸 배터리는 남은 용량에 따라 다시 차로(재제조), 덜 까다로운 저장 용도로(재사용), 원료로(재활용) 갈립니다. 업사이클링은 금속 원소까지 되돌리지 않고 다른 소재로 바꾸는 네 번째 길입니다.</>,
  support: <>어느 길로 가든 먼저 상태를 재고, 안전하게 방전하고, 팩을 열어야 합니다. 금속 말고 남는 것을 회수하고, 배터리의 이력과 재활용 원료 함량을 증명하고, 떼어 낸 배터리를 안전하게 모아 옮기는 일도 여기에 듭니다.</>,
  evaluation: <>기술이 실제로 이로운지는 세 가지로 따집니다. 환경 영향은 전과정평가로, 돈이 되는지는 기술경제성 분석으로, 나라의 원료 확보에 보탬이 되는지는 공급망 관점으로 봅니다. 그 판단을 누가 어떤 규칙으로 지키게 할지는 제도가 정합니다.</>,
  design: <>처리하기 쉬운 배터리는 처음부터 그렇게 만들어야 합니다. 떼기 쉬운 체결, 표준화된 모듈, 성분을 알려 주는 표시가 뒤 단계의 비용을 줄입니다<Cite ids={[43, 28]} page="/references" />.</>,
};

/* TOPICS — 펼치면 보이는 두세 문장 */
export const SUMMARY: Record<string, React.ReactNode> = {
  remanufacturing: <>팩을 열어 성능이 떨어진 셀이나 모듈만 바꾸고 다시 전기차용 배터리로 쓰는 길입니다. 셀 단위까지 분해하고 선별하는 공정이 전제됩니다<Cite id={103} page="/references" />.</>,
  reuse: <>차에는 부족해진 배터리를 ESS · UPS 처럼 요구 성능이 낮은 용도로 옮겨 한 번 더 씁니다. 비용 · 에너지 · 탄소 면에서 이득이 있지만, 새 배터리를 얼마나 대신하느냐에 따라 크기가 달라집니다<Cite ids={[91, 96]} page="/references" />.</>,
  recycling: <>배터리를 부수고 녹여 니켈 · 코발트 · 리튬 같은 금속을 원료로 되돌립니다. 국내 대표 재활용 기업은 10년 넘게 상용 공정을 운영해 왔고, 상용 공정은 습식 제련을 바탕으로 합니다<Cite ids={[67, 61]} page="/references" />.</>,
  upcycling: <>폐양극재를 금속 원소까지 분해하지 않고 촉매나 다른 전극 소재로 바꾸는 연구 단계의 길입니다<Cite ids={[114, 119]} page="/references" />. 아직 공장 규모로 검증된 사례는 드뭅니다.</>,
  'soh-diagnosis': <>떼어 낸 배터리의 남은 용량과 건강 상태를 재서 어느 길로 보낼지 정합니다. 이력 자료가 없을 때 짧은 펄스 시험과 기계학습으로 판정 시간을 줄이는 연구가 이어지고 있습니다<Cite id={83} page="/references" />.</>,
  safety: <>모든 처리는 방전에서 시작합니다. 소금물 방전처럼 흔히 쓰는 방법도 한계가 있고<Cite id={46} page="/references" />, 불이 나면 유독한 불화 가스가 나올 수 있습니다<Cite id={47} page="/references" />.</>,
  'automated-disassembly': <>나사 · 접착제 · 케이블로 묶인 팩을 로봇이 엽니다. 차종마다 다른 설계 때문에 자동화할 수 있는 단계가 제한됩니다<Cite ids={[102, 89]} page="/references" />.</>,
  'byproduct-recovery': <>금속 말고 남는 전해액 · 흑연 · 분리막을 회수하는 기술입니다. 파쇄 전처리에서 이 성분들을 어떻게 나누느냐가 회수율을 좌우합니다<Cite ids={[73, 113]} page="/references" />.</>,
  traceability: <>배터리가 만들어지고 쓰이고 재활용되는 기록을 따라가는 체계입니다. EU 의 디지털 배터리 여권이 대표적인 예입니다<Cite ids={[33, 90]} page="/references" />.</>,
  certification: <>새 배터리에 재활용 원료가 얼마나 들어갔는지 계산하고 증명하는 제도입니다. EU 는 재생원료 의무 비율을 정했지만, 지금 목표가 오히려 핵심 소재 회수를 늦출 수 있다는 분석도 있습니다<Cite id={24} page="/references" />.</>,
  lca: <>원료 채굴부터 재활용까지 환경 영향을 숫자로 비교합니다. 산업 규모 재활용과 광산 공급망을 비교한 연구처럼, 어떤 경계와 가정을 쓰느냐가 결론을 바꿉니다<Cite id={15} page="/references" />.</>,
  'techno-economic': <>실험실의 높은 회수율이 공장에서도 이익이 되는지 따집니다. 금속 가격 · 운송비 · 공장 규모가 수익성을 크게 흔듭니다<Cite id={38} page="/references" />.</>,
  'supply-chain': <>수입에 기대는 핵심 광물을 폐배터리에서 얼마나 되찾을 수 있는지 보는 관점입니다. 순환 전략이 원료 의존을 줄이지만, 그 효과는 시간이 걸려 나타납니다<Cite ids={[37, 12]} page="/references" />.</>,
  'design-for-disassembly': <>처음부터 떼기 쉽게 만드는 설계입니다. 팩 설계가 해체 비용을 얼마나 바꾸는지 따진 연구가 근거가 됩니다<Cite ids={[28, 43]} page="/references" />.</>,
  'collection-logistics': <>떼어 낸 배터리를 모으고 옮기고 쌓아 두는 단계입니다. 운송비가 재활용 비용의 큰 몫을 차지하고<Cite id={133} page="/references" />, 상태가 나쁜 배터리는 운송 중 불이 날 위험이 커서 상태에 맞는 기준이 필요합니다<Cite id={134} page="/references" />.</>,
  'battery-policy': <>누가 배터리를 거두고 상태를 재며 어떤 용도로 쓸지 정하는 규칙입니다. EU는 생산자에게 회수 책임을 지웠고, 한국은 2027년 「사용후배터리법」을 시행합니다. 정책은 하나보다 묶어 쓸 때 효과가 컸다는 모의 연구가 있습니다<Cite id={125} page="/references" />.</>,
};

/* 홈 WHY NOW 숫자 (data/stats.ts 의 key) — 출처가 확인된 것만 */
export const WHY_KEYS = ['waste-2030', 'law-2027', 'eu-li-2027', 'process-9-4'];
