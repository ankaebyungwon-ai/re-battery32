/*
 * 07 자동화 해체 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록에서 대조. 기존 글의 '57% · 24% · 19%'(기술경제성 논문)는 원문을 확인하지 못해 뺐다
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import Figure from '@/components/Figure';
import Stepper from '@/components/Stepper';
import { Flow } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const automatedDisassembly: TopicContent = {
  description: '아직 대부분 사람 손으로 하는 배터리 팩 해체를 로봇으로 옮기려는 연구. 무엇이 어렵고, 어떤 작업을 로봇에 맡기며, 사람과 어떻게 나누고, 돈이 되는지 문헌으로 정리합니다.',
  position: '지원 기술 중 세 번째 — 재제조 · 재활용의 공통 관문',
  asOf: '2026-12',
  intro: (
    <>
      <p>재활용이든 재사용이든 재제조든, 첫 처리 단계는 대개 <b>해체</b>입니다<Cite id={84} />. 그리고 이 해체가 대량 재활용의 핵심 병목으로 꼽힙니다<Cite id={99} />.</p>
      <p>사람이 손으로 하는 해체는 느리고 비싸며, 고전압과 <Term id="thermal-runaway">열폭주</Term> 때문에 위험합니다<Cite id={101} />. 로봇이 대신하면 좋겠지만, 자동차 공장과 달리 해체 공장에는 모양이 제각각인 팩이 들어옵니다.</p>
    </>
  ),
  stats: [
    {
      value: '46단계', label: '한 전기차 팩을 여는 해체 순서', tier: 'academic', refs: [102],
      body: <p>2017년형 쉐보레 볼트 배터리의 부품 · 체결 관계를 그래프로 그려 46단계의 해체 순서를 만들었습니다.</p>,
    },
    {
      value: '약 2배', label: '로봇의 절단 속도 (사람 대비)', tier: 'academic', refs: [101],
      body: <p>모듈 케이스 절단은 로봇이 거의 두 배 빨랐지만, 집어서 옮기는 작업은 사람보다 느렸습니다.</p>,
    },
    {
      value: '5.5명', label: '모듈 해체 로봇 셀 하나의 생산성', tier: 'academic', refs: [77],
      body: <p>모형 모듈 시험에서 로봇 셀 하나가 일주일에 작업자 5.5명 몫을 해, 투자비를 1.33년에 회수한다고 추정했습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '로봇에게 어려운 건 팩마다 다르다는 점이다',
      body: (
        <>
          <p>배터리 팩 생산에는 제조 표준과 안전에 관한 규정이 부족하고<Cite id={95} />, 은퇴한 팩은 종류가 많고 상태도 불확실합니다<Cite id={99} />. 배터리 가치사슬의 여러 전문가를 조사한 연구는 어려움을 제품 쪽과 공정 쪽으로 나눴습니다<Cite id={89} />.</p>
          <Figure n={1} cite={[89, 95, 99]} caption={<>자동화 해체를 가로막는 어려움. 전문가 조사<Cite id={89} />의 분류에 다른 문헌을 더했습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">자동화 해체의 어려움</caption>
                <thead><tr><th scope="col">쪽</th><th scope="col">어려움</th><th scope="col">근거</th></tr></thead>
                <tbody>
                  <tr><th scope="row">제품</th><td>차종 · 연식마다 다른 수많은 변형</td><td><Cite id={89} /></td></tr>
                  <tr><th scope="row">제품</th><td>제조 표준 · 안전 규정이 부족함</td><td><Cite id={95} /></td></tr>
                  <tr><th scope="row">공정</th><td>하우징 덮개 열기, 케이블 · 커넥터 떼기</td><td><Cite id={89} /></td></tr>
                  <tr><th scope="row">공정</th><td>팩 주변이 폭발 위험 구역(ATEX)이 될 수 있어 공구 설계가 까다로움</td><td><Cite id={95} /></td></tr>
                  <tr><th scope="row">데이터</th><td>제품 · 부품 정보와 공정 변수를 구하기 어려움 — 핵심 과제</td><td><Cite id={89} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>연구진이 가장 핵심으로 꼽은 것은 <b>데이터</b>였습니다. 어느 팩이 어떻게 조립됐는지 모르면 로봇은 매번 처음부터 더듬어야 합니다<Cite id={89} />. 이 문제는 <Link href="/topics/traceability">09 이력관리</Link>와 이어집니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '모든 단계를 자동화할 필요는 없다',
      body: (
        <>
          <p>한 연구는 2017년형 쉐보레 볼트 배터리로 46단계 해체 순서를 만들고, 각 단계를 자동화할지 판정하는 평가표를 만들었습니다. 평가 기준은 열 가지 — 기술적으로 가능한가 다섯, 자동화가 꼭 필요한가 다섯 — 이고 점수는 −100에서 100까지입니다<Cite id={102} />.</p>
          <Figure n={2} cite={[102]} caption={<>자동화 여부를 정하는 규칙과 결과. 쉐보레 볼트와 아우디 Q5 배터리에 적용한 결과입니다.</>}>
            <Flow label="자동화 판정 규칙" items={[
              { title: '기술 가능성 점수', sub: '기준 5개' },
              { title: '필요성 점수', sub: '기준 5개' },
              { title: '가능성 50점 초과 + 필요성 양수', sub: '→ 자동화', tone: 'accent' },
              { title: '결과', sub: '나사 풀기는 로봇, 들어 올리기는 사람' },
            ]} />
          </Figure>
          <p>두 배터리 모두에서 <b>나사 풀기는 대부분 자동화</b>해야 하고, <b>들어 올리기는 대부분 사람</b>이 해야 한다는 결과가 나왔습니다<Cite id={102} />. 무게와 모양이 제각각인 부품을 다루는 일은 아직 사람이 낫다는 뜻입니다.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '로봇 해체 셀은 보고, 풀고, 꺼낸다',
      body: (
        <>
          <p>산업용 로봇 네 대로 플러그인 하이브리드 배터리 팩을 모듈 단위까지 손상 없이 해체한 사례 연구가 있습니다<Cite id={84} />. 그 흐름을 단계로 정리하면 이렇습니다.</p>
          <Figure n={3} interactive concept cite={[84, 89, 101]} caption={<>로봇 해체 셀의 작업 흐름. 단계 구분은 이 사이트가 문헌을 바탕으로 정리한 것입니다.</>}>
            <Stepper
              label="로봇 해체 셀"
              phases={[{ name: '팩 → 모듈', from: 0, to: 4 }, { name: '모듈 → 부품', from: 5, to: 5 }]}
              steps={[
                { title: '위치 인식', body: <>카메라로 두 단계에 걸쳐 부품 위치를 찾아, 팩마다 다른 위치 오차를 보정합니다<Cite id={84} />.</>, input: '들어온 팩', output: '부품 좌표' },
                { title: '나사 풀기', body: <>덜 조여진 나사, 꽉 낀 나사를 다루고, 너트러너 어댑터를 스스로 바꿉니다<Cite id={84} />.</>, input: '체결부', output: '풀린 나사' },
                { title: '케이블 · 커넥터', body: <>전문가들이 꼽은 대표적인 공정 난관입니다<Cite id={89} />. 협업 셀에서는 사람이 맡는 경우가 많습니다<Cite id={101} />.</>, input: '배선', output: '분리된 배선' },
                { title: '덮개 열기', body: <>하우징 덮개 열기도 자동화가 어려운 단계로 꼽힙니다<Cite id={89} />.</>, input: '팩 하우징', output: '열린 팩' },
                { title: '모듈 꺼내기', body: <>모듈의 손상 없이 꺼내야 재사용 · 재제조가 가능합니다<Cite id={84} />.</>, input: '열린 팩', output: '모듈' },
                { title: '모듈 절단', body: <>고속 회전 절단 휠로 모듈 케이스를 정밀하게 자릅니다. 사람의 표준 방법보다 직접적인 해체가 가능했습니다<Cite id={101} />.</>, input: '모듈', output: '셀 · 부품' },
              ]}
            />
          </Figure>
          <p>로봇과 사람의 작업 시간도 비교했지만, 연구진은 플랫폼의 한계도 함께 보고하며 남은 연구 방향을 제시했습니다<Cite id={84} />. 셀 단위까지 손상 없이 떼려면 레이저 절단 · 용접 같은 공정과 설계 변경이 함께 필요하다는 연구도 있습니다<Cite id={103} />.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '완전 자동화보다 사람과 로봇의 분업',
      body: (
        <>
          <p>문헌들의 결론은 대체로 같습니다. 완전 자동 해체는 아직 어렵고, <b>사람-로봇 협업</b>이 유연성과 생산성을 함께 잡는다는 것입니다<Cite ids={[95, 85]} />.</p>
          <Figure n={4} cite={[101, 102, 95]} caption={<>로봇과 사람의 역할 나누기. 각 칸은 인용 문헌의 결과를 옮겼습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">로봇과 사람의 역할</caption>
                <thead><tr><th scope="col">작업</th><th scope="col">맡는 쪽</th><th scope="col">이유</th></tr></thead>
                <tbody>
                  <tr><th scope="row">절단</th><td>로봇</td><td>거의 두 배 빠르고, 절단 중 셀 단락 위험에서 사람을 떼어 놓음<Cite id={101} /></td></tr>
                  <tr><th scope="row">나사 풀기</th><td>로봇</td><td>자동화 점수가 높음<Cite id={102} /></td></tr>
                  <tr><th scope="row">집어 옮기기 · 분류</th><td>사람</td><td>로봇이 더 느림<Cite id={101} /></td></tr>
                  <tr><th scope="row">들어 올리기</th><td>사람</td><td>자동화 점수가 낮음<Cite id={102} /></td></tr>
                  <tr><th scope="row">커넥터 · 체결부</th><td>사람</td><td>로봇이 다루기 어려움<Cite id={101} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>한 연구는 운영자의 도움을 받는 로봇 셀 설계 지침을 내면서, 해체에 필요한 기술 요건과 폭발 위험 구역 분석, 그 구역 안에서 쓸 공구 설계를 국제 표준에 맞춰 다뤘습니다<Cite id={95} />.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '돈이 되는 로봇 셀은 바꿔 끼울 수 있어야 한다',
      body: (
        <>
          <p>로봇 해체의 경제성은 얼마나 여러 팩에 쓸 수 있느냐에 달려 있습니다. 한 연구진은 시장의 여러 모듈 설계에 맞게 배치와 프로그램을 쉽게 바꿀 수 있는 로봇 셀을 만들고, 값싼 공구를 썼습니다<Cite id={77} />.</p>
          <Figure n={5} cite={[77]} caption={<>모형 모듈(12S1P) 시험으로 추정한 로봇 셀의 경제성. 실제 공장 운영 결과가 아닌 추정입니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">로봇 해체 셀의 경제성 추정</caption>
                <thead><tr><th scope="col">항목</th><th scope="col">값</th></tr></thead>
                <tbody>
                  <tr><th scope="row">생산성</th><td className="num">작업자 5.5명 몫 (주당)</td></tr>
                  <tr><th scope="row">운영비 절감</th><td className="num">월 15,000파운드 이상</td></tr>
                  <tr><th scope="row">투자 회수 기간</th><td className="num">1.33년</td></tr>
                  <tr><th scope="row">안전 장치</th><td>보호창으로 작업 공간 감쌈 · 조건 불충족 시 작동 정지</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>로봇 관점에서 해체의 기술경제성을 따진 연구도 과제와 기회를 함께 정리했습니다<Cite id={81} />. 해체를 자동화하려면 모듈의 상태에 따라 공정을 바꾸는 ‘상태 기반 재제조’와 함께 설계해야 한다는 제안도 있습니다<Cite id={105} />.</p>
        </>
      ),
    },
    {
      id: 's6',
      title: 'AI는 도움이 되지만 완전한 자율까지는 멀다',
      body: (
        <>
          <p>인공지능 · 기계학습은 은퇴 배터리의 다양성과 불확실성, 그리고 안전 문제를 다루는 데 해체 전 과정에서 도움이 될 수 있습니다<Cite id={99} />.</p>
          <Figure n={6} interactive cite={[99]} caption={<>AI가 해체에 기여할 수 있는 세 영역<Cite id={99} />과 관련 주제. 상자를 누르면 해당 주제로 이동합니다.</>}>
            <Flow label="AI가 돕는 해체 영역" items={[
              { title: '배터리 상태 예측', sub: '→ 05 잔존수명 진단', href: '/topics/soh-diagnosis' },
              { title: '해체 의사결정', sub: '어디까지 · 어떤 순서로', tone: 'accent' },
              { title: '대상 인식', sub: '나사 · 커넥터 · 부품 찾기', tone: 'accent' },
              { title: '설계 정보', sub: '→ 14 분해를 고려한 설계', href: '/topics/design-for-disassembly' },
            ]} />
          </Figure>
          <p>다만 지금 AI의 본질적 한계, 기계적 · 화학적 복잡성, 지속가능성 이득에 대한 의문 때문에 넓은 범위의 자율 해체까지는 과제가 남아 있습니다<Cite id={99} />. 결국 가장 확실한 해법은 처음부터 로봇이 열기 쉽게 만드는 것입니다(조사자 판단).</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '로봇 해체 셀의 실제 도입 비용을 공개한 자료와 국내 해체 설비 현황은 다루지 않았습니다.',
    ],
    simplified: [
      '‘46단계’ · ‘약 2배’ · ‘5.5명’은 각각 특정 팩 · 특정 실험 셀을 대상으로 한 연구의 값입니다.',
    ],
    assumed: [
      '기존 글의 ‘57% · 24% · 19%’(기술경제성 논문)는 원문을 확인하지 못해 뺐습니다.',
    ],
  },
  refs: [77, 81, 84, 85, 89, 95, 99, 101, 102, 103, 105],
  policy: [],
};

export default automatedDisassembly;
