/*
 * 10 재생원료 인증 — 2026-12-01 다시 조사해 작성
 *  - EU 재생원료 목표: 2031년 값은 EUR-Lex 요약 [P3], 2036년 값은 Schlehuber 외 2026 초록
 *  - 일부 국내 문헌(55 · 58 · 74)은 제목 범위의 서술만 인용
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import PolicyCite from '@/components/PolicyCite';
import Figure from '@/components/Figure';
import { BarChart, Flow, Timeline } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const certification: TopicContent = {
  description: '새 배터리에 재활용 원료가 얼마나 들어갔는지 정하고 증명하는 재생원료 인증. EU 함량 목표, 목표가 오히려 순환을 해칠 수 있다는 분석, 함량을 검증하는 방법, 한국의 준비를 문헌으로 정리합니다.',
  position: '지원 기술 중 여섯 번째 — 순환을 숫자로 증명하기',
  asOf: '2026-12',
  intro: (
    <>
      <p>재활용을 늘리는 가장 직접적인 방법은 수요를 만드는 것입니다. 새 배터리에 재활용 원료를 일정 비율 이상 넣으라고 정하면, 재활용 원료를 사려는 사람이 생깁니다.</p>
      <p>EU는 2031년부터 이 의무를 시작합니다<PolicyCite id="P3" />. 그런데 목표 숫자가 현실의 재료 흐름과 맞지 않으면 엉뚱한 부작용이 생길 수 있다는 분석이 잇따릅니다<Cite ids={[24, 8]} />.</p>
    </>
  ),
  stats: [
    {
      value: '16%', label: 'EU 전기차 배터리 재생 코발트 최소 비율 (2031)', tier: 'policy', policy: ['P3'],
      body: <p>2031년 8월 18일부터 코발트 16% · 리튬 6% · 니켈 6% · 납 85%. 2036년에는 더 오릅니다.</p>,
    },
    {
      value: '124.9%', label: 'EU 자급 시 필요한 니켈 수거율 (2031–35)', tier: 'academic', refs: [8],
      body: <p>EU 안에서만 원료를 돌린다고 가정하면, 니켈 목표를 채우는 데 100%를 넘는 수거율이 필요하다는 계산입니다. 사실상 불가능하다는 뜻입니다.</p>,
    },
    {
      value: '11–12%', label: '미국에서 가능한 재생 코발트 기준 (2030)', tier: 'academic', refs: [35],
      body: <p>은퇴 배터리로 채울 수 있는 몫을 계산한 값입니다. 리튬은 7–8%, 니켈은 10–12%였습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '새 배터리에 재생원료를 넣으라는 의무가 생긴다',
      body: (
        <>
          <p>EU 배터리 규정은 산업용 · 시동용 · 전기차 배터리에 재활용 원료의 최소 비율을 정했습니다. 2031년부터 시작해 2036년에 한 번 더 올라갑니다<PolicyCite id="P3" /><Cite id={4} />.</p>
          <Figure n={1} cite={[4]} caption={<>EU 재생원료 최소 비율(%). 2031년 값은 EU 규정 요약<PolicyCite id="P3" />, 2036년 값은 논문<Cite id={4} />에서 가져왔습니다. 납(2031년 85%)은 축 범위 때문에 뺐습니다.</>}>
            <BarChart unit="새 배터리 속 재생원료 최소 비율 (%)" max={30} ticks={[10, 20, 30]} labelW={170} bars={[
              { label: '코발트 2031', value: 16, tone: 'base' },
              { label: '코발트 2036', value: 26, tone: 'accent' },
              { label: '니켈 2031', value: 6, tone: 'base' },
              { label: '니켈 2036', value: 15, tone: 'accent' },
              { label: '리튬 2031', value: 6, tone: 'base' },
              { label: '리튬 2036', value: 12, tone: 'accent' },
            ]} />
          </Figure>
          <p>같은 규정은 폐배터리에서 소재를 회수하는 비율 목표도 정했습니다. 리튬은 2027년 말까지 50%, 2031년 말까지 80%입니다<PolicyCite id="P3" />. 회수 목표가 공급을, 함량 목표가 수요를 맡는 구조입니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '목표가 오히려 순환을 해칠 수 있다',
      body: (
        <>
          <p>EU 리튬이온 배터리의 재료 흐름을 108개 시나리오로 분석한 연구는, 2036년 목표 — 특히 코발트 — 를 맞추기가 어렵다고 보았습니다. 더 큰 문제는 목표를 맞추기 <b>쉬워지는</b> 방법들이 순환에 해롭다는 점입니다<Cite id={24} />.</p>
          <Figure n={2} cite={[24]} caption={<>재생원료 목표를 맞추기 쉬워지는 세 가지 조건과 그 부작용. 연구<Cite id={24} />의 결과를 단계로 옮겼습니다.</>}>
            <Flow label="목표 달성의 역설" items={[
              { title: '제조 스크랩을 많이 유지', sub: '공장 불량이 원료가 됨', tone: 'accent' },
              { title: '배터리 재사용을 억제', sub: '빨리 재활용으로', tone: 'accent' },
              { title: '배터리를 일찍 퇴역', sub: '덜 쓰고 버림', tone: 'accent' },
              { title: '→ 순환성 저하', sub: '목표는 맞지만 자원 효율은 나빠짐' },
            ]} />
          </Figure>
          <p>연구진은 EU가 재생원료 목표를 유연하게 운영해야 한다고 권했습니다<Cite id={24} />. 재사용을 억제하는 쪽으로 가면 <Link href="/topics/reuse">02 재사용</Link>에서 본 환경 이득도 잃게 됩니다.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '재생원료는 어디서 오는가',
      body: (
        <>
          <p>목표를 맞추려면 재활용 원료가 실제로 있어야 합니다. 한 연구는 EU가 자기 안에서만 원료를 돌린다고 가정할 때 필요한 배터리 수거율을 계산했습니다<Cite id={8} />.</p>
          <Figure n={3} cite={[8]} caption={<>EU를 자급 시장으로 볼 때 2031–2035년 목표를 맞추는 데 필요한 수거율(%). 100%를 넘는 값은 현실적으로 불가능합니다.</>}>
            <BarChart unit="필요한 수거율 (%)" max={130} ticks={[50, 100]} digits={1} labelW={130} bars={[
              { label: '리튬', value: 42.5, tone: 'base' },
              { label: '코발트', value: 44.2, tone: 'base' },
              { label: '니켈', value: 124.9, tone: 'accent' },
            ]} />
          </Figure>
          <p>2036–2040년에는 리튬 31.3% · 코발트 40.5% · 니켈 72.7%로 내려가지만, 연구진은 핵심이 수거율보다 <b>EU 안의 <Term id="cathode">양극재</Term> 생산 능력</b>이라고 짚었습니다. 회수한 금속을 다시 배터리 소재로 만들 공장이 없으면, 원료는 국경을 넘어 빠져나갑니다<Cite id={8} />.</p>
          <p>다른 연구는 단기적으로는 공장이 처음 가동될 때 나오는 제조 스크랩이, 장기적으로는 은퇴 배터리가 재생원료의 주된 공급원이라고 보았습니다. 니켈 · 리튬은 두 목표를 맞추지만 코발트가 가장 어렵고, 계획된 재사용과 손실 · 수거 개선이 여유를 늘린다는 결론입니다<Cite id={4} />. 미국에 대해 같은 계산을 한 연구는 2030년 코발트 11–12% · 리튬 7–8% · 니켈 10–12%를 현실적인 기준으로 제시했고, 국내 재활용이 중국으로 수출해 재활용하는 것보다 비싸다는 점도 밝혔습니다<Cite id={35} />.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '함량은 측정과 기록으로 증명한다',
      body: (
        <>
          <p>‘재생원료 16%’를 인증하려면 그 원료가 정말 재활용에서 왔는지, 얼마나 회수됐는지를 보여 줘야 합니다. 연구들이 제시하는 검증 수단은 세 갈래입니다.</p>
          <Figure n={4} cite={[18, 36]} caption={<>재생원료 함량 · 출처를 검증하는 수단. 기록 쪽은 <Link href="/topics/traceability">09 이력관리</Link>에서 다룹니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">재생원료 검증 수단</caption>
                <thead><tr><th scope="col">수단</th><th scope="col">무엇을 증명하나</th><th scope="col">과제</th></tr></thead>
                <tbody>
                  <tr><th scope="row"><Term id="black-mass">블랙매스</Term> 성분 분석</th><td>투입 · 회수 금속량 → 재활용 효율</td><td>덜 녹이면 효율이 부풀려짐. 표준 분해 절차 필요<Cite id={18} /></td></tr>
                  <tr><th scope="row">리튬 동위원소 ‘지문’</th><td>배터리 속 리튬의 출처</td><td>원료와 가공품의 동위원소를 비교하는 새 인증 방법<Cite id={36} /></td></tr>
                  <tr><th scope="row"><Term id="battery-passport">디지털 배터리 여권</Term></th><td>공급망 기록</td><td>재사용 정보는 제공이 어려움 (09 참고)</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>리튬 동위원소 연구는 배터리 공급망이 복잡해 최종 사용자가 리튬의 출처를 확인하기 어렵다는 문제에서 출발했습니다. 원료와 가공 소재의 리튬 동위원소를 분석하면 출처를 가릴 수 있어, 배터리 속 리튬 인증의 새 방법이 될 수 있다고 보았습니다<Cite id={36} />.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '탄소만 보면 광물 자원을 놓친다',
      body: (
        <>
          <p>EU 규정은 배터리의 환경성을 주로 <b>탄소발자국</b>으로 판단합니다. 한 연구는 대표적인 리튬이온 배터리로 재생원료 · 재활용 효율 · 재생에너지 시나리오를 분석해 이 접근의 빈틈을 짚었습니다<Cite id={6} />.</p>
          <Figure n={5} cite={[6]} caption={<>재생원료 의무와 다른 조치의 효과. 연구<Cite id={6} />의 결과를 표로 옮겼습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">조치별 효과</caption>
                <thead><tr><th scope="col">조치</th><th scope="col">기후 변화</th><th scope="col">광물 · 금속 자원 사용</th></tr></thead>
                <tbody>
                  <tr><th scope="row">재생원료 의무</th><td>조금 줄어듦</td><td>—</td></tr>
                  <tr><th scope="row">효율적 재활용 · 재생에너지</th><td>줄어듦</td><td><b>늘어남</b></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>기후 변화 지표는 대부분의 환경 영향을 대신 보여 주지만, 광물 · 금속 자원 사용은 예외였습니다(상관계수 r = −0.62, 순환발자국 공식 기준). 연구진은 탄소 하나로는 부족하므로 평가 범주를 넓히고, 재생원료 요건을 확대하고, 재활용 지침을 분명히 하라고 권했습니다<Cite id={6} />. 환경 평가 방법은 <Link href="/topics/lca">11 전과정평가</Link>에서 이어집니다.</p>
        </>
      ),
    },
    {
      id: 's6',
      title: '한국도 인증 제도를 도입한다',
      body: (
        <>
          <p>한국의 「<Term id="battery-act">사용후배터리법</Term>」은 재생원료 생산 · 사용 인증과 함유율 목표제를 도입합니다<PolicyCite id="P1" />. EU 규정을 분석하고 한국의 대응을 정리한 연구<Cite id={58} />, 재사용 · 재활용 촉진을 위한 법제 개선 방향을 다룬 연구<Cite id={55} />, 사용후 배터리 활용 산업 육성 정책을 제안한 연구<Cite id={74} />가 그 배경입니다.</p>
          <Figure n={6} cite={[58]} caption={<>한국과 EU의 재생원료 제도 일정. 한국은 법률 해설<PolicyCite id="P1" />, EU는 규정 요약<PolicyCite id="P3" /> 기준입니다.</>}>
            <Timeline items={[
              { when: '2027.5.27', title: '한국 「사용후배터리법」 시행', body: <>재생원료 생산 인증 · 사용 여부와 함유율 인증 · 함유율 목표제 도입<PolicyCite id="P1" /></> },
              { when: '2031.8.18', title: 'EU 재생원료 최소 비율 의무 시작', body: <>코발트 16% · 리튬 6% · 니켈 6%<PolicyCite id="P3" /></> },
              { when: '2036', title: 'EU 목표 상향', body: <>코발트 26% · 리튬 12% · 니켈 15%<Cite id={4} /></> },
            ]} />
          </Figure>
          <p>EU에 배터리를 수출하는 한국 기업에게는 EU 목표가 곧 현실의 요구입니다. 회수한 금속을 다시 양극재로 만드는 국내 능력이 함께 갖춰져야 인증이 숫자에 그치지 않습니다(조사자 판단).</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '이 주제는 ‘확장 후보’로, 핵심 쟁점만 짚었습니다.',
      '재생원료 함량을 계산하는 세부 규칙과 한국 함유율 목표의 구체적 숫자는 다루지 않았습니다.',
    ],
    simplified: [
      '2031년 값은 EU 규정 요약에서, 2036년 값은 논문 초록에서 가져와 출처가 다릅니다.',
      '‘니켈 수거율 124.9%’는 EU 안에서만 원료를 돌린다고 가정한 모델의 값입니다.',
    ],
    assumed: [
      '일부 국내 문헌(55 · 58 · 74)은 제목이 다루는 범위의 서술만 인용했습니다.',
    ],
  },
  refs: [4, 6, 8, 18, 24, 35, 36, 55, 58, 74],
  policy: ['P1', 'P3'],
};

export default certification;
