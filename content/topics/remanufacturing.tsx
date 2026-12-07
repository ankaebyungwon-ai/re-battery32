/*
 * 01 재제조 — 2026-12-01 다시 조사해 작성
 *  - 기존 글의 'PHEV 22단계 · BEV 10단계' 숫자는 논문 원문에서 확인하지 못해 뺐다
 *  - 셀 교체 비용(−6% / +2%)과 사이클(+1% / +3%)은 Tran 외 2021 본문 대조
 *  - 법 절차는 법률 해설 [P1] 기준 (재제조사업자 = 자동차관리법상 부품제작자 등록, 2027.7.1 시행)
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import PolicyCite from '@/components/PolicyCite';
import Figure from '@/components/Figure';
import { SohStairs } from '@/components/figures/reuse';
import { BarChart, Flow, Timeline } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

/* 그림 2: 직렬로 이어진 셀 12개 중 혼자 다르게 늙은 셀 하나 (개념 그림) */
function CellRow() {
  return (
    <svg viewBox="0 0 640 140">
      {Array.from({ length: 12 }, (_, i) => {
        const x = 14 + i * 51, odd = i === 7;
        return (
          <g key={i}>
            <rect x={x} y={34} width={40} height={62} rx={4} fill={odd ? '#fde7d8' : '#e7eaee'} stroke={odd ? '#d9611a' : '#9aa3ae'} strokeWidth={odd ? 3 : 1.2} />
            <text x={x + 20} y={124} textAnchor="middle" fontSize={20} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">{i + 1}</text>
            {i < 11 && <line x1={x + 40} x2={x + 51} y1={65} y2={65} stroke="#111214" strokeWidth={2} />}
          </g>
        );
      })}
      <text x={14 + 7 * 51 + 20} y={24} textAnchor="middle" fontSize={24} fontWeight={700} fill="#d9611a">이 셀만 교체</text>
    </svg>
  );
}

const remanufacturing: TopicContent = {
  description: '잔존용량이 높은 전기차 배터리를 분해해 지친 셀이나 모듈만 바꾸고 다시 차에 싣는 재제조. 어디까지 분해할지, 셀 교체가 언제 이득인지, 2027년 법 절차를 문헌으로 정리합니다.',
  position: '세 갈래 처리 경로 중 맨 위',
  asOf: '2026-12',
  intro: (
    <>
      <p>재제조는 쓰던 제품을 분해 · 세척 · 선별 · 복원 · 재조립해 <b>적어도 원래 성능으로</b> 되돌리는 일입니다<Cite id={78} />. 배터리에서는 팩을 열어 지친 부분만 바꾸고 다시 전기차에 싣는 길을 뜻합니다.</p>
      <p>다시 사람을 태우는 차로 돌아가기 때문에 세 갈래 가운데 요구 성능과 안전 기준이 가장 높습니다. 그만큼 어디까지 뜯어서 무엇을 바꿀지가 핵심 질문이 됩니다.</p>
    </>
  ),
  stats: [
    {
      value: '−6%', label: '셀만 바꿀 때의 총비용 (팩 교체 대비)', tier: 'academic', refs: [104],
      body: <p><Term id="soh">잔존용량</Term> 80%를 교체 시점으로 잡은 모의실험 결과입니다. 70%로 잡으면 정비 횟수가 늘어 오히려 2% 비쌌습니다.</p>,
    },
    {
      value: '1.33년', label: '모듈 해체 로봇 셀의 투자 회수 기간', tier: 'academic', refs: [77],
      body: <p>모형 모듈로 시험한 결과, 로봇 셀 하나가 작업자 5.5명 몫을 해내 이 기간이면 투자비를 회수한다고 추정했습니다.</p>,
    },
    {
      value: '2027.7.1', label: '재제조사업자 등록 근거 시행', tier: 'policy', policy: ['P1'],
      body: <p>재제조사업자는 개정 「자동차관리법」에 따른 부품제작자로 등록하고, 안전성시험과 유통 전 안전검사를 받습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '세 갈래 중 가장 높은 층, 그리고 같은 말 다른 뜻',
      body: (
        <>
          <p>떼어 낸 배터리는 남은 용량에 따라 세 갈래로 나뉩니다. 재제조는 그 가운데 가장 많이 남은 배터리가 가는 길로, 결과물이 다시 전기차용 배터리입니다.</p>
          <Figure n={1} interactive cite={[78]} caption={<>잔존용량에 따른 세 갈래. 칸을 누르면 그 주제로 이동합니다. 경계값은 흔히 쓰이는 어림값입니다.</>}>
            <SohStairs current="remanufacturing" />
          </Figure>
          <p>주의할 점이 있습니다. 논문마다 ‘재제조(remanufacturing)’가 가리키는 대상이 다릅니다. 이 페이지는 첫 번째 뜻을 따릅니다.</p>
          <div className="tablewrap">
            <table>
              <caption className="vh">문헌별 재제조의 뜻</caption>
              <thead><tr><th scope="col">문헌</th><th scope="col">‘재제조’가 뜻하는 것</th></tr></thead>
              <tbody>
                <tr><td>Ohnemüller 외 2025<Cite id={78} /></td><td>분해 · 세척 · 선별 · 복원 · 재조립으로 적어도 원래 성능까지 되돌림. 목표는 가장 작은 불량 단위(셀) 교체</td></tr>
                <tr><td>Rüther 외 2023<Cite id={92} /></td><td>고장 났거나 혼자 다르게 늙은 (하위)모듈 · 셀만 바꾸는 일</td></tr>
                <tr><td>Kampker 외 2021<Cite id={103} /></td><td>셀 하나하나를 재제조의 ‘핵심 부품’으로 보고, 셀 조합으로 모듈 가치를 정함</td></tr>
                <tr><td>Xiong 외 2020<Cite id={106} /></td><td>회수한 원료로 <b>새 셀을 만드는 일</b> — 이 사이트 분류로는 재활용에 가까움</td></tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: 's2',
      title: '먼저 혼자 다르게 늙은 셀을 찾아야 한다',
      body: (
        <>
          <p>직렬로 이어진 셀들은 쓰면 쓸수록 서로 달라집니다. 재제조할지, 수리할지, 재활용할지를 정하려면 이 차이를 재는 시험과 분석이 먼저 필요합니다<Cite id={92} />.</p>
          <Figure n={2} concept cite={[92]} caption={<>직렬 연결된 셀 가운데 하나만 다르게 늙은 상황. 이 셀을 찾아 바꾸는 것이 재제조의 출발점입니다.</>}>
            <CellRow />
          </Figure>
          <p>한 연구는 같은 종류의 셀 12개를 측정해 가상의 팩을 여러 형태로 만들고, 임피던스(교류 저항)에서 뽑은 특징으로 이상한 셀을 가려낼 수 있는지 시험했습니다. 가장 민감한 특징인 ‘저주파 최솟값’은 많은 셀이 직렬로 이어져 있어도 혼자 튀는 셀 하나를 찾아냈습니다<Cite id={92} />.</p>
          <p>다만 이런 정밀 측정은 시간이 듭니다. 은퇴한 배터리는 측정 기록이 드물고 화학 조성도 제각각이라, 빠르면서도 정확한 진단은 여전히 풀어야 할 문제입니다<Cite id={79} />. 진단 기술은 <Link href="/topics/soh-diagnosis">05 잔존수명 진단</Link>에서 이어 다룹니다.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '가치를 다 살리려면 셀까지 뜯어야 한다',
      body: (
        <>
          <p>지금 산업 현장에서는 문제가 생기면 모듈 전체나 팩 전체를 통째로 바꿉니다. 재제조 연구가 겨냥하는 것은 가장 작은 불량 단위, 곧 <b>셀</b>만 바꾸는 것입니다<Cite id={78} />.</p>
          <Figure n={3} cite={[78, 103, 105]} caption={<>교체 단위별로 살리는 가치와 어려움. 문헌의 서술을 이 사이트가 표로 정리했습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">교체 단위 비교</caption>
                <thead><tr><th scope="col">교체 단위</th><th scope="col">살리는 가치</th><th scope="col">어려움</th></tr></thead>
                <tbody>
                  <tr><th scope="row">팩 전체</th><td>가장 적음 — 멀쩡한 셀도 함께 버림</td><td>작업은 단순</td></tr>
                  <tr><th scope="row">모듈</th><td>중간 — 현재 산업의 일반적 수준<Cite id={78} /></td><td>모듈 안의 멀쩡한 셀은 버림</td></tr>
                  <tr><th scope="row">셀</th><td>가장 큼 — 셀마다 따로 가치를 매김<Cite id={103} /></td><td>용접 · 접착 등 설계 탓에 손상 없이 떼기 어려움<Cite id={103} />, 자동화와 상태 판정을 함께 설계해야 함<Cite id={105} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>Kampker 등은 셀을 떼기 어렵게 만드는 설계를 문제로 짚고, 레이저로 자르고 다시 용접하는 공정을 포함한 해결책을 제안했습니다<Cite id={103} />. 다른 연구는 전기차(BEV)와 플러그인 하이브리드(PHEV) 팩 두 종의 해체 순서를 그래프로 만들어, 셀을 손상 없이 바꾸는 데 걸리는 장애물과 필요한 공구를 분석했습니다<Cite id={78} />.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '셀만 바꾼다고 늘 이득은 아니다',
      body: (
        <>
          <p>한 모의실험 연구는 셀 전압 · 열화 모델로 팩의 일생을 모의하면서, 지친 셀만 바꾸는 방식과 팩을 통째로 바꾸는 방식을 비교했습니다<Cite id={104} />.</p>
          <Figure n={4} cite={[104]} caption={<>셀 교체 방식의 총비용과 사이클 수가 팩 교체 대비 얼마나 달라지는지(%). 모의실험 결과이며, 실제 차량 시험이 아닙니다.</>}>
            <BarChart unit="팩 교체 대비 변화 (%)" min={-8} max={5} ticks={[-5, 0, 5]} labelW={230} bars={[
              { label: '총비용 · 80% 교체 기준', value: -6, tone: 'good' },
              { label: '총비용 · 70% 교체 기준', value: 2, tone: 'accent' },
              { label: '사이클 수 · 80% 교체 기준', value: 1, tone: 'base' },
              { label: '사이클 수 · 70% 교체 기준', value: 3, tone: 'base' },
            ]} />
          </Figure>
          <p>잔존용량 80%에서 셀을 바꾸면 총비용이 약 6% 줄고 사이클이 1% 늘었습니다. 70%까지 쓰고 바꾸면 사이클은 3% 늘었지만, 정비 방문이 많아져 비용은 2% 더 들었습니다<Cite id={104} />.</p>
          <p>연구진은 셀 교체가 현실이 되려면 두 가지 설계 조건, 곧 <b>셀 하나하나를 감시하는 <Term id="bms">BMS</Term></b>와 <b>고장 난 셀에 쉽게 손이 닿는 구조</b>가 필요하다고 정리했습니다<Cite id={104} />. 이 조건은 <Link href="/topics/design-for-disassembly">16 분해를 고려한 설계</Link>와 이어집니다.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '폐기물이 아니라 제품으로 다뤄진다',
      body: (
        <>
          <p>2027년부터 한국에서 재제조는 별도의 법 절차를 따릅니다. 하나의 배터리라도 거래 · 평가 · 재제조 · 재활용 단계마다 다른 부처의 법이 함께 적용되는 구조입니다<PolicyCite id="P1" />.</p>
          <Figure n={5} cite={[]} caption={<>재제조와 관련된 법 절차. 법률 해설<PolicyCite id="P1" />의 내용을 시간 순서로 정리했습니다.</>}>
            <Timeline items={[
              { when: '2027.5.27', title: '「사용후배터리법」 시행', body: <>유통 · 재사용사업자 등록제, 떼기 전 성능평가, 안전검사, 이력관리시스템 도입<PolicyCite id="P1" /></> },
              { when: '떼기 전', title: '성능평가 → 재제조 등급 판정', body: <>등급이 정해지면 그 용도로만 씀. 높은 등급을 낮은 등급 용도로 쓰는 것은 허용<PolicyCite id="P1" /></> },
              { when: '2027.7.1', title: '재제조사업자 = 부품제작자 등록', body: <>개정 「자동차관리법」에 따라 등록하고 안전성시험을 받음<PolicyCite id="P1" /></> },
              { when: '장착 후', title: '재제조 배터리 장착 차량의 유통 전 안전검사', body: <>팔기 전에 안전검사를 거침<PolicyCite id="P1" /></> },
            ]} />
          </Figure>
          <p>그동안 주로 폐기물로 다뤄지던 사용후 배터리를 제품으로 관리하는 틀이 생기는 셈입니다. 대신 그 결과를 위조하거나 바꾸면 형사처벌 대상이 됩니다<PolicyCite id="P1" />.</p>
        </>
      ),
    },
    {
      id: 's6',
      title: '막히는 곳은 진단과 해체 두 군데',
      body: (
        <>
          <p>재제조가 넓게 퍼지려면 두 병목을 넘어야 합니다. 하나는 빠르고 정확한 진단, 다른 하나는 안전하고 싼 해체입니다.</p>
          <Figure n={6} interactive cite={[79, 77]} caption={<>재제조의 두 병목과 그것을 다루는 주제. 상자를 누르면 해당 주제로 이동합니다.</>}>
            <Flow label="재제조 병목과 관련 주제" items={[
              { title: '진단', sub: '기록이 부족하고 조성이 제각각 — 정밀 진단은 느림', tone: 'accent' },
              { title: '05 잔존수명 진단', sub: '빠른 판정 기술', href: '/topics/soh-diagnosis' },
              { title: '해체', sub: '손으로 하는 해체는 위험하고 비쌈', tone: 'accent' },
              { title: '07 자동화 해체', sub: '로봇 해체 셀', href: '/topics/automated-disassembly' },
            ]} />
          </Figure>
          <p>해체 쪽에서는 한 연구진이 여러 모듈 설계에 맞게 다시 설정할 수 있는 로봇 해체 셀을 만들었습니다. 보호창과 안전 장치로 작업 공간을 감싸고 값싼 공구를 썼으며, 모형 모듈 시험에서 작업자 5.5명 몫의 생산성, 한 달 1만 5천 파운드 넘는 운영비 절감, 1.33년의 투자 회수 기간을 추정했습니다<Cite id={77} />.</p>
          <p>진단 쪽 병목의 근본 원인은 데이터 부족입니다<Cite id={79} />. 두 병목 모두 배터리를 처음부터 진단 · 해체하기 쉽게 만들면 줄어듭니다(조사자 판단).</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '업체별 재제조 공정 · 비용 · 품질 보증 조건의 실제 사례는 다루지 않았습니다.',
      '차종 · 팩 구조에 따라 해체 순서가 얼마나 다른지는 비교하지 않았습니다. 기존 글의 ‘PHEV 22단계 · BEV 10단계’는 논문 원문에서 확인하지 못해 뺐습니다.',
    ],
    simplified: [
      '셀 교체의 비용(−6% / +2%)과 사이클(+1% / +3%)은 한 모의실험 연구의 조건에서 나온 값입니다. 다른 팩 · 사용 방식에 그대로 옮길 수 없습니다.',
    ],
    assumed: [
      '세 갈래 계단 그림의 경계(80% · 60%)는 이해를 돕는 어림값입니다(조사자 판단).',
      '재제조사업자 등록 절차는 시행 전 법률 해설 기준이라, 하위법령이 나오면 달라질 수 있습니다.',
    ],
  },
  refs: [77, 78, 79, 92, 103, 104, 105, 106],
  policy: ['P1'],
};

export default remanufacturing;
