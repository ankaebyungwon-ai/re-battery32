/*
 * 13 기술경제성 분석 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록에서 대조. 일부 문헌(5 · 7)은 제목 범위의 서술만 인용
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import PolicyCite from '@/components/PolicyCite';
import Figure from '@/components/Figure';
import { BarChart, Flow } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const technoEconomic: TopicContent = {
  description: '실험실의 높은 회수율이 공장에서도 이익이 되는지 따지는 기술경제성 분석. 재활용 수익을 흔드는 변수, 블랙매스 생산의 기준 경제성, 공장 규모 모의 결과를 문헌으로 정리합니다.',
  position: '평가 중 두 번째 — 실험실 99%와 공장 이익 사이',
  asOf: '2026-12',
  intro: (
    <>
      <p>실험실 논문은 흔히 “회수율 99%”를 말합니다. 그런데 공장은 회수율이 아니라 <b>이익</b>으로 돌아갑니다. 운송비, 인건비, 금속 시세, 원료 매입가가 맞지 않으면 아무리 좋은 공정도 문을 닫습니다.</p>
      <p>기술경제성 분석(TEA)은 공정의 비용과 수익을 함께 계산해, 어떤 조건에서 재활용이 돈이 되는지 보여 줍니다.</p>
    </>
  ),
  stats: [
    {
      value: '±21 $/kWh', label: '재활용 손익의 범위', tier: 'academic', refs: [38],
      body: <p>재활용 1 kWh당 −21.43달러 손실에서 +21.91달러 이익까지. 운송 거리 · 임금 · 팩 설계 · 재활용 방법에 크게 좌우됐습니다.</p>,
    },
    {
      value: '93.28%', label: '기계적 공정만으로 얻은 블랙매스 분리 효율', tier: 'academic', refs: [1],
      body: <p>전기차 모듈을 파쇄 · 공기 분급 · 체질만으로 처리했습니다. 휴대폰 셀은 75.77%였습니다.</p>,
    },
    {
      value: '0.2% 미만', label: '블랙매스 생산이 손해를 볼 확률', tier: 'academic', refs: [1],
      body: <p>파일럿 측정값을 바탕으로 여러 시장 상황을 모의했을 때 손실이 날 확률이 0.2%에 못 미쳤습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '재활용은 돈이 될 수도, 안 될 수도 있다',
      body: (
        <>
          <p>재활용 장소와 공정을 직접 비교하는 종합 기술경제성 모델을 만든 연구는, 전기차 배터리 재활용이 경제성이 있을 수 있지만 그 폭이 매우 넓다는 것을 보였습니다<Cite id={38} />.</p>
          <Figure n={1} cite={[38]} caption={<>재활용 1 kWh당 손익의 범위($/kWh). 조건에 따라 손실 −21.43에서 이익 +21.91까지 벌어졌습니다.</>}>
            <BarChart unit="$ / kWh" min={-25} max={25} ticks={[-20, -10, 10, 20]} digits={2} labelW={170} bars={[
              { label: '가장 나쁜 조건', value: -21.43, tone: 'accent' },
              { label: '가장 좋은 조건', value: 21.91, tone: 'good' },
            ]} />
          </Figure>
          <p>손익을 가른 변수는 <b>운송 거리, 임금, 팩 설계, 재활용 방법</b>이었습니다. 상용 팩 가운데 테슬라 모델 S가 해체 비용이 낮고 코발트 수익이 높아 가장 수익성이 좋았습니다. 연구진은 배출과 운송비를 줄이고 원료 공급망을 지키려면 배터리를 쓴 나라 안에서 재활용하라고 권했습니다<Cite id={38} />.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '수익을 흔드는 다섯 가지 변수',
      body: (
        <>
          <p>여러 연구를 나란히 놓으면 수익성을 좌우하는 변수가 반복해서 나옵니다.</p>
          <Figure n={2} cite={[38, 91, 86]} caption={<>재활용 · 재사용 수익을 흔드는 변수. 각 칸은 인용 문헌의 결론을 옮겼습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">수익성 변수</caption>
                <thead><tr><th scope="col">변수</th><th scope="col">영향</th></tr></thead>
                <tbody>
                  <tr><th scope="row">운송 · 위치</th><td>거리가 멀수록 손해. 국내 재활용 권장<Cite id={38} /></td></tr>
                  <tr><th scope="row">배터리 조성</th><td>코발트 수익이 큰 팩이 유리<Cite id={38} /></td></tr>
                  <tr><th scope="row">임금</th><td>재활용 장소의 임금이 손익을 좌우<Cite id={38} /></td></tr>
                  <tr><th scope="row">팩 설계</th><td>해체가 쉬운 팩이 수익성이 높음<Cite id={38} /> — <Link href="/topics/design-for-disassembly">16 설계</Link></td></tr>
                  <tr><th scope="row">새 배터리 · 전기 가격</th><td>재사용의 경제성은 전기요금 · 배터리 가격 · 성능에 크게 좌우<Cite ids={[91, 86]} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>특히 <b><Term id="ncm-lfp">LFP</Term> 배터리</b>는 값비싼 코발트 · 니켈이 없어 재활용 수익을 내기 어렵다는 지적이 많습니다. 폐 LFP 재활용의 공정 · 경제성 · 탄소발자국을 정리한 리뷰가 이 문제를 다룹니다<Cite id={7} />. 재활용의 ‘삼중고’를 다룬 관점 논문도 물류비와 LFP 수익성을 경제 쪽 핵심 마찰로 꼽았습니다<Cite id={110} />.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '블랙매스까지는 이미 수익이 난다',
      body: (
        <>
          <p>재활용의 앞단, <Term id="black-mass">블랙매스</Term>를 만드는 단계의 경제성은 상대적으로 분명합니다. 한 연구는 파쇄 · 지그재그 공기 분급 · 원형 진동 체질만으로 된 순수 기계적 공정을 실제 파일럿 데이터로 평가해 공개 기준값을 내놓았습니다<Cite id={1} />.</p>
          <Figure n={3} cite={[1]} caption={<>블랙매스 생산의 기준 경제성 · 환경성. 파일럿 측정 데이터를 바탕으로 한 추정입니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">블랙매스 생산 기준값</caption>
                <thead><tr><th scope="col">항목</th><th scope="col">값</th></tr></thead>
                <tbody>
                  <tr><th scope="row">분리 효율</th><td className="num">전기차 모듈 93.28 wt% · 휴대폰 셀 75.77 wt%</td></tr>
                  <tr><th scope="row">처리 비용</th><td className="num">0.31–0.73 $/kg</td></tr>
                  <tr><th scope="row">순이익</th><td className="num">4.39–5.53 $/kg (현실적 원료 매입가 가정)</td></tr>
                  <tr><th scope="row">손실 확률</th><td className="num">0.2% 미만</td></tr>
                  <tr><th scope="row">지구온난화 영향</th><td className="num">0.210–0.241 kg CO₂ eq/kg 투입 · 저탄소 전력이면 62.8% 감소</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>환경 영향의 대부분은 전력에서 나왔습니다<Cite id={1} />. 국내 대표 기업이 밝힌 회수율(금속산화분말 기준 95% 이상)<PolicyCite id="C1" />처럼 업계 숫자는 많지만, 이렇게 비용 · 환경을 함께 공개한 기준값은 드뭅니다.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '공장 규모로 키우면 무엇이 달라지나',
      body: (
        <>
          <p>대형 재활용 공장을 공정 모델링 소프트웨어로 설계해, 모든 공정 단계와 장비의 에너지 소비를 계산한 연구가 있습니다. 열 통합과 CO₂ 포집을 넣은 사례도 함께 평가했습니다<Cite id={16} />.</p>
          <Figure n={4} cite={[16]} caption={<>대형 재활용 공장의 평가 지표와 결론. 공정 시뮬레이션 연구<Cite id={16} />입니다.</>}>
            <Flow label="대형 공장 평가 흐름" items={[
              { title: '공정 모델링', sub: '전 단계 질량 · 에너지 수지' },
              { title: '핵심 지표', sub: '회수 효율 · 에너지 · 약품 · CO₂' },
              { title: '경제성', sub: '설비비 · 운영비' },
              { title: '결론', sub: '공장 안에서 만든 수소를 태워 열을 통합하는 공정이 가장 유망', tone: 'accent' },
            ]} />
          </Figure>
          <p>CO₂ 포집을 붙여도 열 통합 공정이 가장 유망한 대형 구성으로 남았습니다<Cite id={16} />. <Term id="direct-recycling">직접 재생</Term> 쪽에서는 남아 있던 리튬을 활용해 리튬 회수를 높이는 연구가, 재활용의 수익 구조를 바꿀 수 있는 후보로 거론됩니다<Cite id={5} />.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '재사용의 경제성은 다른 질문이다',
      body: (
        <>
          <p>재사용은 재활용과 수익 구조가 다릅니다. 금속 시세가 아니라 <b>새 배터리 값과 전기요금</b>이 관건입니다. 가정 · 전력망 · 충전소용 재사용을 종합 검토한 리뷰는 경제적 이득이 전기 비용 · 배터리 비용 · 배터리 성능에 크게 좌우된다고 정리했습니다<Cite id={91} />.</p>
          <Figure n={5} interactive caption={<>재활용과 재사용의 수익을 좌우하는 것. 상자를 누르면 관련 주제로 이동합니다.</>}>
            <Flow label="경로별 수익 결정 요인" items={[
              { title: '03 재활용', sub: '금속 시세 · 운송 · 조성', href: '/topics/recycling' },
              { title: '02 재사용', sub: '새 배터리 값 · 전기요금', href: '/topics/reuse' },
              { title: '16 설계', sub: '해체 비용', href: '/topics/design-for-disassembly' },
            ]} />
          </Figure>
          <p>2024년 리뷰는 재사용 배터리가 에너지 밀도가 낮고, 규제 · 유지보수 부담이 있으며, 세제 혜택이 새 <Term id="ess">ESS</Term>에만 돌아가고, 다시 꾸미는 비용이 커서 아직 새 배터리와 경쟁할 만하다고 입증되지 않았다고 정리했습니다<Cite id={86} />. 국내에서는 리튬값이 급등하자 새 재활용 공정들이 리튬을 니켈 · 코발트보다 먼저 회수하도록 바뀌었습니다. 시세가 공정 설계까지 바꾸는 셈입니다<Cite id={67} />.</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '국내 공장의 실제 원가 자료는 공개된 것이 없어 다루지 않았습니다.',
      '금속 시세는 각 연구가 계산한 시점의 값이라, 지금 시세와 다를 수 있습니다.',
    ],
    simplified: [
      '‘±21 $/kWh’ · ‘0.2% 미만’은 논문 모델의 가정(시세 · 운송 거리 · 규모)에 따른 값입니다.',
    ],
    assumed: [
      '일부 문헌(5 · 7)은 제목이 다루는 범위의 서술만 인용했습니다.',
    ],
  },
  refs: [1, 5, 7, 16, 38, 67, 86, 91, 110],
  policy: ['C1'],
};

export default technoEconomic;
