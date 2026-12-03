/*
 * 09 이력관리 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록 · 하이라이트에서 대조. 일부 문헌(9 · 58 · 90)은 제목 범위의 서술만 인용
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import PolicyCite from '@/components/PolicyCite';
import Figure from '@/components/Figure';
import { Flow, Timeline } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const traceability: TopicContent = {
  description: '배터리가 만들어지고 쓰이고 재활용되기까지의 기록을 따라가는 이력관리. 배터리 여권에 무엇이 담기는지, EU · 한국 제도의 일정, 기록이 없을 때 화학 조성을 알아내는 방법을 문헌으로 정리합니다.',
  position: '지원 기술 중 다섯 번째 — 모든 단계를 잇는 데이터',
  asOf: '2026-12',
  intro: (
    <>
      <p>앞의 주제들이 계속 부딪힌 벽은 같았습니다. 진단은 사용 이력이 없어서<Cite id={79} />, 해체는 설계 정보가 없어서(<Link href="/topics/automated-disassembly">07</Link>) 어렵습니다. 이력관리는 이 빈칸을 처음부터 채워 두자는 생각입니다.</p>
      <p>순환하는 배터리 가치사슬로 가려면 이해관계자가 결정에 쓸 좋은 데이터를 손에 쥘 수 있어야 하고, <b>디지털 배터리 여권</b>이 그 데이터 창고 역할을 할 수 있습니다<Cite id={33} />.</p>
    </>
  ),
  stats: [
    {
      value: '54개', label: '전기차 배터리 여권의 데이터 항목 (제안)', tier: 'academic', refs: [33],
      body: <p>배터리 · 지속가능성과 순환 · 진단과 정비 · 가치사슬 주체의 네 범주로 묶었습니다.</p>,
    },
    {
      value: '2027.2', label: 'EU 디지털 배터리 여권 시행', tier: 'academic', refs: [21],
      body: <p>EU 배터리 규정에 따라 2027년 2월부터 유럽 시장에 적용됩니다.</p>,
    },
    {
      value: '1%', label: '이력 없이 양극재 종류를 가려낸 오차', tier: 'academic', refs: [29],
      body: <p>제조사 7곳 · <Term id="cathode">양극재</Term> 5종 배터리 130개를 연합학습으로 분류했습니다. 조건이 섞인 환경에서는 3%였습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '경로마다 필요한 기록이 다르다',
      body: (
        <>
          <p>폐배터리가 어느 길로 가느냐에 따라 필요한 정보가 다릅니다. 재사용은 건강 상태와 사용 이력, 재제조는 팩 구조와 셀 정보, 재활용은 화학 조성이 필요합니다(조사자 정리).</p>
          <Figure n={1} interactive concept caption={<>경로별로 필요한 기록. 상자를 누르면 해당 주제로 이동합니다.</>}>
            <Flow label="경로별로 필요한 기록" items={[
              { title: '02 재사용', sub: '건강 상태 · 사용 이력', href: '/topics/reuse' },
              { title: '01 재제조', sub: '팩 구조 · 셀 정보', href: '/topics/remanufacturing' },
              { title: '07 자동화 해체', sub: '체결 · 부품 데이터', href: '/topics/automated-disassembly' },
              { title: '03 재활용', sub: '화학 조성', href: '/topics/recycling' },
            ]} />
          </Figure>
          <p>은퇴 배터리 진단이 어려운 첫째 이유는 측정이 드물고 사용 기록이 불완전하다는 점입니다<Cite id={79} />. 기록이 처음부터 남아 있다면 이 비용의 상당 부분이 사라집니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '배터리 여권에는 54가지 정보가 담긴다',
      body: (
        <>
          <p>한 연구는 이해관계자 분석과 체계적 문헌 검토로 전기차 배터리 여권의 개념을 처음 제시했습니다. 여권에 담을 정보를 54개 항목으로 정하고, 네 범주로 묶었습니다<Cite id={33} />.</p>
          <Figure n={2} cite={[33]} caption={<>디지털 배터리 여권의 네 정보 범주. 범주는 연구<Cite id={33} />의 분류이고, 쓰임새는 이 사이트가 덧붙인 예입니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">배터리 여권 정보 범주</caption>
                <thead><tr><th scope="col">범주</th><th scope="col">쓰임새 (예)</th></tr></thead>
                <tbody>
                  <tr><th scope="row">1. 배터리</th><td>무엇으로 만든 어떤 배터리인가 — 재활용의 화학 조성 확인</td></tr>
                  <tr><th scope="row">2. 지속가능성 · 순환</th><td>탄소발자국 · 재생원료 함량 — <Link href="/topics/certification">10 재생원료 인증</Link></td></tr>
                  <tr><th scope="row">3. 진단 · 정비 · 성능</th><td>건강 상태 · 사용 이력 — 재사용 · 재제조 판정</td></tr>
                  <tr><th scope="row">4. 가치사슬 주체</th><td>누가 만들고 고치고 넘겼나</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>연구진은 전기차 생애에 걸친 네 가지 사용 사례로 개념을 보여 주고, 다른 제품의 디지털 여권을 만들 때도 지침이 될 수 있다고 보았습니다<Cite id={33} />. 여권이 중고차 재판매와 배터리 용도 전환을 촉진할 수 있다는 논의도 있습니다<Cite id={90} />.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: 'EU 여권은 재활용 쪽으로 기울어 있다',
      body: (
        <>
          <p>EU와 한국 모두 이력관리를 법으로 만들고 있습니다.</p>
          <Figure n={3} cite={[21, 58]} caption={<>EU와 한국의 이력관리 제도 일정. 한국 일정은 법률 해설<PolicyCite id="P1" />을 따랐습니다.</>}>
            <Timeline items={[
              { when: '2027.2', title: 'EU 디지털 배터리 여권 시행', body: <>EU 배터리 규정에 따라 유럽 시장에 적용<Cite id={21} /></> },
              { when: '2027.5.27', title: '한국 「사용후배터리법」 시행', body: <>공공 거래시스템과 이력관리시스템 도입<PolicyCite id="P1" /></> },
            ]} />
          </Figure>
          <p>업계 이해관계자 35명을 인터뷰한 연구는 EU 여권이 재사용과 재활용을 함께 돕는다고 보면서도 한계를 짚었습니다. <b>재활용에 필요한 데이터는 내놓기 쉽지만, 재사용에 필요한 정보는 구하기 어렵고 지식재산권 문제가 걸린다</b>는 것입니다. <Term id="recycled-content">재생원료</Term> 함량 · 회수 목표처럼 규정 곳곳에 재활용을 우대하는 장치가 있어, 환경적으로 더 나은 재사용이 밀릴 수 있다고 지적했습니다<Cite id={21} />.</p>
          <p>국내에서도 EU 배터리 규정을 분석하고 한국의 대응 현황을 정리한 연구가 나왔습니다<Cite id={58} />.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '기록이 없으면 측정으로 알아낸다',
      body: (
        <>
          <p>여권이 자리 잡기 전에 나온 배터리는 기록이 없습니다. 이때는 배터리를 재서 화학 조성을 알아내야 합니다. 조성이 다른 배터리가 섞이지 않게 기계 처리 전에 가려내면 전체 재활용 효율이 오릅니다<Cite id={13} />.</p>
          <Figure n={4} cite={[13, 9, 29]} caption={<>기록 없이 화학 조성을 알아내는 세 가지 방법.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">화학 조성 식별 방법</caption>
                <thead><tr><th scope="col">방법</th><th scope="col">무엇을 재나</th><th scope="col">결과 · 한계</th></tr></thead>
                <tbody>
                  <tr><th scope="row">증분 용량 분석 (ICA)</th><td>충방전 곡선의 모양</td><td><Term id="ncm-lfp">LFP</Term>는 확실히 구분, LCO · NCA · NMC는 정도 차이. 많이 쓴 배터리일수록 어려움<Cite id={13} /></td></tr>
                  <tr><th scope="row">X선 형광분석 (XRF)</th><td>원소 신호</td><td>양극 화학을 빠르게 식별<Cite id={9} /></td></tr>
                  <tr><th scope="row">연합 기계학습</th><td>마지막 충방전 사이클의 특징</td><td>과거 운행 데이터 없이 양극재 5종을 오차 1–3%로 분류<Cite id={29} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>연합학습 연구는 또 하나의 문제를 풀었습니다. 재활용 협력사들은 자기 데이터를 공개하기 꺼리는데, 각자 데이터를 내놓지 않고도 함께 모델을 학습해 데이터 비밀을 지킬 수 있습니다<Cite id={29} />. 이 방식은 조성별로 정확히 나눠야 하는 <Term id="direct-recycling">직접 재생</Term>에 특히 쓸모가 있습니다.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '데이터는 기술 · 경제 · 제도를 잇는 고리다',
      body: (
        <>
          <p>한 관점 논문은 재활용이 ‘삼중고’에 빠져 있다고 봅니다. 소재 분리 기술이 발전해도 경제 변동과 지역마다 다른 규제가 그 성과를 깎아 먹는다는 것입니다<Cite id={110} />.</p>
          <Figure n={5} cite={[110]} caption={<>재활용 삼중고와 그 해법. 논문<Cite id={110} />이 제안한 세 가지 동시 조치입니다.</>}>
            <Flow label="재활용 삼중고의 해법" items={[
              { title: '소재 과학', sub: '바인더 제거 · 불순물 민감도' },
              { title: '경제 현실', sub: '물류비 · LFP 수익성' },
              { title: '규제', sub: 'EU · 미국의 차이' },
              { title: '해법', sub: '재활용 설계 + 시장 안정 + 조화된 디지털 여권', tone: 'accent' },
            ]} />
          </Figure>
          <p>논문은 진정한 순환을 위해 재활용을 고려한 설계, 시장 안정 장치, 그리고 <b>지역 간에 조화된 디지털 제품 여권</b>이 함께 맞물려야 한다고 결론 내렸습니다<Cite id={110} />. 이력 데이터를 설계 단계로 되먹이는 이야기는 <Link href="/topics/design-for-disassembly">14 분해를 고려한 설계</Link>에서 이어집니다.</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '이 주제는 ‘확장 후보’로, 핵심 쟁점만 짚었습니다.',
      'EU 여권의 세부 기술 표준 · 데이터 형식과 국내 이력관리시스템의 실제 항목은 다루지 않았습니다.',
    ],
    simplified: [
      '‘54개 항목’은 한 연구의 제안이며 법으로 정한 목록이 아닙니다.',
    ],
    assumed: [
      '일부 문헌(9 · 58 · 90)은 원문을 다 읽지 않고 제목이 다루는 범위의 서술만 인용했습니다.',
    ],
  },
  refs: [9, 13, 21, 29, 33, 58, 79, 90, 110],
  policy: ['P1'],
};

export default traceability;
