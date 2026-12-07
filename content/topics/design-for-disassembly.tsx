/*
 * 16 분해를 고려한 설계 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록 · 하이라이트에서 대조. 일부 문헌(9 · 30 · 64 · 72)은 제목 범위의 서술만 인용
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import Figure from '@/components/Figure';
import { BarChart, Flow } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const designForDisassembly: TopicContent = {
  description: '처음부터 진단 · 해체 · 재활용하기 쉽게 배터리를 만드는 분해를 고려한 설계. 팩 설계가 해체비를 얼마나 바꾸는지, 무엇이 해체를 어렵게 하는지, 설계 · 데이터 · 시장을 함께 맞추는 법을 문헌으로 정리합니다.',
  position: '설계 — 애초에 어떻게 만들 것인가',
  asOf: '2026-12',
  intro: (
    <>
      <p>앞의 열다섯 주제가 부딪힌 문제 — 진단이 어렵다, 해체가 비싸다, 셀을 손상 없이 떼기 어렵다, 성분을 모른다 — 는 상당 부분 <b>배터리를 만들 때</b> 정해집니다.</p>
      <p>제품 설계는 재활용 공정의 효율과 경제성을 좌우하는 중요한 요인입니다<Cite id={43} />. 그래서 마지막 주제는 처음으로 돌아가, 처리하기 쉬운 배터리를 어떻게 만들지 묻습니다.</p>
    </>
  ),
  stats: [
    {
      value: '최대 75%', label: '팩 설계에 따른 해체 비용 차이', tier: 'academic', refs: [28],
      body: <p>상용 전기차 팩 여섯 종을 분해 비용으로 비교한 결과입니다. 모듈과 체결부가 적을수록 쌌습니다.</p>,
    },
    {
      value: '600%', label: '완전 자동화가 늘릴 수 있는 해체 능력', tier: 'academic', refs: [28],
      body: <p>2040년까지 해체가 경제성을 가지려면 완전 자동화가 필요하며, 그러면 해체 능력이 최대 600% 늘고 한 해 최대 1억 9천만 달러를 아낄 수 있다고 추정했습니다.</p>,
    },
    {
      value: '1.33년', label: '여러 모듈에 맞춰 바꿀 수 있는 로봇 셀의 투자 회수', tier: 'academic', refs: [77],
      body: <p>모듈 설계가 달라도 배치 · 프로그램을 쉽게 바꿀 수 있게 만든 로봇 셀의 추정값입니다. 설계가 표준화될수록 이런 셀은 더 쉬워집니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '설계가 뒤 단계 비용을 정한다',
      body: (
        <>
          <p>배터리를 설계하는 순간 정해지는 제품 구조와 물리적 성질은, 재제조가 가능한지, 돈이 되는지, 환경에 이로운지를 좌우하는 핵심 요인입니다. 국내 연구는 배터리 설계 · 회수 가능한 배터리의 양과 질 · 재제조 배터리 수요를 함께 고려해 재제조 가능성을 경제 · 환경 양쪽에서 평가하는 모델을 내놓았습니다<Cite id={59} />.</p>
          <Figure n={1} interactive concept caption={<>설계 결정이 영향을 미치는 뒤 단계들. 상자를 누르면 해당 주제로 이동합니다.</>}>
            <Flow label="설계가 영향을 미치는 단계" items={[
              { title: '16 설계', sub: '체결 · 모듈 수 · 표시', tone: 'accent' },
              { title: '05 진단', sub: '셀 단위 감시', href: '/topics/soh-diagnosis' },
              { title: '07 해체', sub: '나사 vs 접착', href: '/topics/automated-disassembly' },
              { title: '01 재제조', sub: '셀 접근성', href: '/topics/remanufacturing' },
              { title: '03 재활용', sub: '성분 식별', href: '/topics/recycling' },
            ]} />
          </Figure>
          <p>국내에서는 전기차 폐배터리 진단 · 해체 기술의 동향과 친환경적인 개발 전략을 정리한 연구<Cite id={72} />, 한국에서 전기차 배터리를 재활용 · 재사용할 때의 효과를 분석한 연구<Cite id={64} />가 나와 있습니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '모듈과 체결부 수가 해체비를 가른다',
      body: (
        <>
          <p>상용 전기차 팩 여섯 종 — 르노 조에, 닛산 리프, 테슬라 모델 3, 푸조 208, BAIC, BYD 한 — 의 해체 과정을 경제적으로 쪼개 본 연구가 있습니다<Cite id={28} />.</p>
          <Figure n={2} cite={[28]} caption={<>팩 한 개를 해체하는 비용(달러). 여섯 종 가운데 가장 싼 둘과 가장 비싼 둘입니다.</>}>
            <BarChart unit="팩 1개 해체 비용 (US$)" max={210} ticks={[50, 100, 150, 200]} digits={2} labelW={160} bars={[
              { label: 'BYD 한', value: 47.41, tone: 'good' },
              { label: 'BAIC', value: 50.45, tone: 'good' },
              { label: '푸조 208', value: 186.35, tone: 'accent' },
              { label: '닛산 리프', value: 194.11, tone: 'accent' },
            ]} />
          </Figure>
          <p>가장 싼 팩과 가장 비싼 팩은 네 배 가까이 차이 났고, 그 차이는 대부분 <b>모듈 수와 체결부 수</b>에서 나왔습니다. 모듈과 체결부를 줄이면 해체 비용이 줄어든다는 것이 이 연구의 핵심 결론입니다<Cite id={28} />.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '로봇이 열 수 있게 만든다',
      body: (
        <>
          <p>해체 자동화를 가로막는 장애물은 대부분 설계에서 옵니다. 전문가 조사는 제품 쪽의 수많은 변형, 공정 쪽의 덮개 열기 · 케이블과 커넥터 떼기를 꼽았고<Cite id={89} />, 자동화 평가 연구는 나사 풀기는 로봇이 하기 좋고 들어 올리기는 사람이 낫다고 보았습니다<Cite id={102} />.</p>
          <Figure n={3} cite={[28, 102, 89, 30]} caption={<>설계 요소별로 해체에 미치는 영향. 문헌의 결과를 이 사이트가 설계 지침 형태로 정리했습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">설계 요소와 해체 영향</caption>
                <thead><tr><th scope="col">설계 요소</th><th scope="col">해체하기 쉬운 쪽</th><th scope="col">근거</th></tr></thead>
                <tbody>
                  <tr><th scope="row">모듈 수</th><td>적게</td><td><Cite id={28} /></td></tr>
                  <tr><th scope="row">체결부 수</th><td>적게</td><td><Cite id={28} /></td></tr>
                  <tr><th scope="row">체결 방식</th><td>로봇이 풀 수 있는 나사</td><td><Cite id={102} /></td></tr>
                  <tr><th scope="row">접착제</th><td>재활용을 고려해 고른 접착제</td><td><Cite id={30} /></td></tr>
                  <tr><th scope="row">케이블 · 커넥터</th><td>적고 접근하기 쉽게</td><td><Cite id={89} /></td></tr>
                  <tr><th scope="row">변형</th><td>표준화 · 공통 설계</td><td><Cite id={89} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>접착제는 팩을 튼튼하게 하지만 떼기 어렵게 만듭니다. 재활용을 위한 배터리 설계에서 접착제의 역할을 다룬 연구가 이 문제를 정면으로 다룹니다<Cite id={30} />. 여러 모듈 설계에 맞게 바꿀 수 있는 로봇 셀도 있지만<Cite id={77} />, 설계가 표준화되면 로봇은 훨씬 단순해집니다(조사자 판단).</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '무엇으로 만들었는지 알 수 있게 만든다',
      body: (
        <>
          <p>재활용 공장에 들어온 배터리의 화학 조성을 모르면, 다른 조성이 섞여 효율이 떨어집니다. 기계 처리 전에 조성을 가려내면 재활용 효율이 오릅니다<Cite id={13} />.</p>
          <Figure n={4} cite={[13, 9, 48]} caption={<>설계 · 표시 단계에서 정보를 남기면 줄어드는 뒤 단계의 일. 이 사이트가 문헌을 바탕으로 정리했습니다.</>}>
            <Flow label="정보를 남기는 설계" items={[
              { title: '표시 · 여권', sub: '조성 · 구조 정보' },
              { title: '측정 없이 분류', sub: '지금은 ICA · XRF로 추정', tone: 'accent' },
              { title: '조성별 처리', sub: '직접 재생에 유리' },
            ]} />
          </Figure>
          <p>지금은 기록이 없어 충방전 곡선 분석(ICA)<Cite id={13} />이나 X선 형광분석(XRF)<Cite id={9} />으로 조성을 추정합니다. 처음부터 정보를 남겨 두면 이 단계가 줄고, 조성을 정확히 나눠야 하는 <Term id="direct-recycling">직접 재생</Term> — 예컨대 전극을 집전체에서 떼어 내며 리튬을 채우는 공정<Cite id={48} /> — 이 쉬워집니다. <Term id="battery-passport">배터리 여권</Term>은 <Link href="/topics/traceability">09 이력관리</Link>에서 다뤘습니다.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '설계 · 시장 · 데이터를 함께 맞춘다',
      body: (
        <>
          <p>설계만 바꾼다고 순환이 완성되지는 않습니다. 재활용의 ‘삼중고’를 다룬 관점 논문은 소재 기술의 발전이 경제 변동과 지역마다 다른 규제에 번번이 가로막힌다고 진단하고, 세 가지를 동시에 맞춰야 한다고 제안했습니다<Cite id={110} />.</p>
          <Figure n={5} cite={[110]} caption={<>진정한 순환을 위한 세 가지 동시 조치. 논문<Cite id={110} />의 제안입니다.</>}>
            <Flow label="세 가지 동시 조치" items={[
              { title: '재활용을 고려한 설계', sub: '바인더 제거 · 불순물 민감도', tone: 'accent' },
              { title: '시장 안정 장치', sub: '물류비 · LFP 수익성' },
              { title: '조화된 디지털 여권', sub: 'EU · 미국 등 지역 간' },
            ]} />
          </Figure>
          <p>이 사이트의 주제를 한 줄로 묶으면 이렇습니다. 쓰고 난 배터리를 어디로 보낼지(처리 경로), 그러려면 무엇이 필요한지(지원 기술), 좋은지 어떻게 판단할지(평가)를 따지다 보면, 결국 처음에 어떻게 만들지(설계)로 돌아옵니다. 다만 잘 만든 배터리도 거둬 오지 못하면 돌아오지 않습니다. 그 길과 규칙은 <Link href="/topics/collection-logistics">11 수거 · 운송 · 보관</Link>과 <Link href="/topics/battery-policy">15 사용후 배터리 제도</Link>에서 이어집니다.</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '이 주제는 ‘확장 후보’로, 핵심 쟁점만 짚었습니다.',
      '제조사의 실제 설계 지침 · 특허와, 최신 팩 구조별 해체 난이도 비교는 다루지 않았습니다.',
    ],
    simplified: [
      '‘최대 75%’ · ‘600%’ · ‘1.33년’은 각각 한 연구의 모델 · 사례 값입니다.',
    ],
    assumed: [
      '일부 문헌(9 · 30 · 64 · 72)은 제목이 다루는 범위의 서술만 인용했습니다.',
    ],
  },
  refs: [9, 13, 28, 30, 43, 48, 59, 64, 72, 77, 89, 102, 110],
  policy: [],
};

export default designForDisassembly;
