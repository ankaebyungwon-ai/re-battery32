/*
 * 08 부산물 회수 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록 · 결론에서 대조 (전해액 66%는 Zachmann 외 2024 결론부)
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import Figure from '@/components/Figure';
import { Flow } from '@/components/figures/common';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const byproductRecovery: TopicContent = {
  description: '재활용에서 금속 말고 남는 전해액 · 흑연 · 바인더를 회수하는 기술. 전처리 7단계, 초임계 CO₂ 전해액 추출, 흑연 회수, 회수율을 정직하게 재는 법을 문헌으로 정리합니다.',
  position: '지원 기술 중 네 번째 — 재활용의 빈칸 채우기',
  asOf: '2026-12',
  intro: (
    <>
      <p>재활용은 대개 니켈 · 코발트 · 리튬 같은 값비싼 금속에 집중합니다. 그런데 배터리에는 그것 말고도 <b>전해액, 흑연, 바인더, 분리막</b>이 있습니다. 이것들은 지금 대부분 태워지거나 버려집니다.</p>
      <p>남는 것을 회수하면 자원을 더 건질 뿐 아니라 안전도 좋아집니다. 전해액은 재활용 공정에서 불과 유독 가스의 주된 원인이기 때문입니다<Cite id={115} />.</p>
    </>
  ),
  stats: [
    {
      value: '7단계', label: '재활용 전처리의 분류', tier: 'academic', refs: [73],
      body: <p>방전 · 해체 · 분쇄 · 분급 · 분리 · 용해 · 열처리. 전처리를 잘하면 회수율은 오르고 뒤 공정의 에너지는 줄어듭니다.</p>,
    },
    {
      value: '66%', label: '초임계 CO₂ 전해액 추출 최고 수율', tier: 'academic', refs: [115],
      body: <p>CO₂ 밀도 715 kg/m³에서 가장 높았고, 불화수소 같은 유독 가스는 배출 기체에서 검출되지 않았습니다.</p>,
    },
    {
      value: '99.82%', label: '초임계 CO₂로 얻은 탄산리튬 순도', tier: 'academic', refs: [108],
      body: <p>200 L 파일럿에서 리튬을 <Term id="black-mass">블랙매스</Term>에서 먼저 뽑아, 추가 정제 없이 배터리 등급 순도를 얻었습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '전처리가 무엇을 건질지를 정한다',
      body: (
        <>
          <p>재활용의 앞단인 전처리는 금속 회수율을 높이고 뒤 공정의 에너지를 줄입니다. 전처리만 다룬 한 리뷰는 이 과정을 일곱 단계로 나눴습니다<Cite id={73} />.</p>
          <Figure n={1} cite={[73]} caption={<>재활용 전처리의 일곱 단계. 리뷰<Cite id={73} />의 분류와 순서를 따랐습니다. 주황 상자는 부산물이 갈라져 나오는 지점입니다(조사자 판단).</>}>
            <Flow label="전처리 일곱 단계" items={[
              { title: '방전' },
              { title: '해체' },
              { title: '분쇄' },
              { title: '분급', sub: '크기별로 나눔' },
              { title: '분리', sub: '금속박 · 분리막 · 흑연', tone: 'accent' },
              { title: '용해', sub: '바인더 · 전해액', tone: 'accent' },
              { title: '열처리', sub: '남은 유기물 제거' },
            ]} />
          </Figure>
          <p>열처리로 전해액과 바인더를 태워 없애면 공정은 단순해지지만, 그 과정에서 불소 화합물이 나옵니다<Cite id={22} />. 그래서 부산물 회수는 <b>태우기 전에 먼저 꺼내는</b> 방향으로 가고 있습니다. 안전 문제는 <Link href="/topics/safety">06 안전 관리</Link>에서 다뤘습니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '전해액은 태우지 말고 뽑아낸다',
      body: (
        <>
          <p>전해액은 유기 용매와 리튬염으로 이뤄져 유해 물질을 품고 있고, 폐배터리에서 적지 않은 비중을 차지합니다. 국내 리뷰는 지금 쓰이는 회수 방법을 네 가지로 정리했습니다<Cite id={56} />.</p>
          <Figure n={2} cite={[56, 115, 124]} caption={<>전해액 회수 방법 네 가지. 리뷰<Cite id={56} />의 분류에 실험 연구를 더했습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">전해액 회수 방법</caption>
                <thead><tr><th scope="col">방법</th><th scope="col">내용</th></tr></thead>
                <tbody>
                  <tr><th scope="row">기계적 분리</th><td>물리적으로 분리</td></tr>
                  <tr><th scope="row">용매 추출</th><td>용매로 녹여 냄</td></tr>
                  <tr><th scope="row">초임계 CO₂ 추출</th><td>비극성 용매(DMC · EMC)를 선택적으로 완전히 추출, 리튬염은 분해되지 않음<Cite id={115} />. 보조 용매를 쓰면 18650 셀 전해액을 정량적으로 추출<Cite id={124} /></td></tr>
                  <tr><th scope="row">저온 분해</th><td>낮은 온도에서 분해</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>리뷰의 결론은 어느 한 방법도 안전과 성능을 함께 만족하지 못하므로, 여러 방법을 묶은 통합 공정이 필요하다는 것입니다<Cite id={56} />.</p>
          <p>초임계 CO₂ 연구는 압력 60–120 bar, 온도 15–55 ℃ 범위에서 전기차 파우치 셀의 전해액을 뽑았습니다. 수율을 좌우한 것은 CO₂ 밀도였고, 최고 수율은 66%였습니다. 극성 용매(EC)는 아주 조금만 나왔지만, 리튬염(LiPF₆)이 분해되지 않아 유독 가스 배출이 크게 줄었습니다. 추출 뒤 양극 활물질의 결정 구조도 바뀌지 않아, 뒤이은 <Term id="hydrometallurgy">습식 공정</Term>에 지장이 없었습니다<Cite id={115} />.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '초임계 CO₂ 하나로 여러 부산물을 노린다',
      body: (
        <>
          <p>초임계 유체 기술은 불소계 바인더와 전해액 같은 자원을 회수하는 데 유망하다고 평가됩니다<Cite id={116} />. 같은 기술이 연구마다 다른 대상을 겨냥합니다.</p>
          <Figure n={3} cite={[115, 124, 116, 108, 123]} caption={<>초임계 CO₂를 이용한 회수 연구. 대상별로 정리했습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">초임계 CO₂ 회수 대상</caption>
                <thead><tr><th scope="col">회수 대상</th><th scope="col">결과</th><th scope="col">단계</th></tr></thead>
                <tbody>
                  <tr><th scope="row">전해액 용매</th><td>DMC · EMC 선택 추출, 최고 수율 66%<Cite id={115} /></td><td>실험실</td></tr>
                  <tr><th scope="row">전해액 (보조 용매)</th><td>18650 셀에서 정량 추출<Cite id={124} /></td><td>실험실</td></tr>
                  <tr><th scope="row">바인더 · 전해액</th><td>불소계 물질 회수에 유망<Cite id={116} /></td><td>리뷰</td></tr>
                  <tr><th scope="row">리튬</th><td>250 ℃ · 100 bar에서 최대 97% 침출, 순도 99.82% 초과<Cite id={108} /></td><td>200 L 파일럿</td></tr>
                  <tr><th scope="row">코발트</th><td>초임계 CO₂ 추출로 회수<Cite id={123} /></td><td>실험실</td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p>리튬 쪽 파일럿 연구는 열 전처리를 최소화하는 것이 중요하고, 리튬이 섞인 부산물 흐름을 다시 <Term id="leaching">침출</Term>에 써도 탄산리튬 생성에 지장이 없어 경제성이 있다고 보았습니다<Cite id={108} />.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '흑연은 기존 공정 옆에 붙여 회수한다',
      body: (
        <>
          <p>음극의 흑연은 양이 많지만 값이 금속보다 낮아 그동안 관심이 적었습니다. 한 연구는 산업 현장에서 나온 실제 블랙매스에서 흑연을 회수하는 간결한 작업 흐름을 만들었고, 이 흐름을 지금 업계가 쓰는 <Term id="cathode">양극재</Term> 재활용 공정에 그대로 이어 붙일 수 있다고 보았습니다<Cite id={113} />.</p>
          <Figure n={4} concept cite={[113]} caption={<>흑연 회수를 기존 습식 공정에 덧붙이는 구조. 연구<Cite id={113} />의 취지를 이 사이트가 그림으로 옮겼습니다.</>}>
            <Flow label="흑연 회수 흐름" items={[
              { title: '블랙매스' },
              { title: '양극 금속 침출', sub: '기존 습식 공정' },
              { title: '남은 고체', sub: '흑연이 대부분', tone: 'accent' },
              { title: '흑연 정제', sub: '덧붙인 단계', tone: 'accent' },
            ]} />
          </Figure>
          <p>한 전기차 배터리에서 리튬 · 코발트 · 니켈 · 망간을 모두 회수하는 공정 연구처럼<Cite id={120} />, 금속 회수 공정이 정교해질수록 그 뒤에 남는 흑연을 깨끗이 건질 여지도 커집니다(조사자 판단).</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '회수율은 재는 방법부터 정직해야 한다',
      body: (
        <>
          <p>부산물까지 회수했다고 말하려면 무엇이 얼마나 들어 있었는지부터 정확히 재야 합니다. EU는 재활용 효율과 소재 회수율을 계산 · 검증하는 방법을 정하고 있는데, 그 출발점이 블랙매스 성분 분석입니다<Cite id={18} />.</p>
          <Figure n={5} concept cite={[18]} caption={<>블랙매스를 덜 녹이면 회수율이 부풀려지는 경로. 연구<Cite id={18} />의 지적을 단계로 옮겼습니다.</>}>
            <Flow label="회수율 과대평가 경로" items={[
              { title: '블랙매스 시료', sub: '탄소가 많고 성분이 복잡' },
              { title: '불완전 분해', sub: '다 녹지 않음', tone: 'accent' },
              { title: '투입 금속을 적게 잼' },
              { title: '회수율이 높게 계산됨', tone: 'accent' },
            ]} />
          </Figure>
          <p>블랙매스는 성분이 복잡하고 탄소가 많아 완전히 녹이기 어렵습니다. 덜 녹이거나 분석법이 제각각이면 재활용 효율이 실제보다 높게 계산될 수 있습니다. 연구진은 표준화된 분해 절차와, 이런 영향을 줄이는 전반사 X선 형광분석(TXRF) 같은 기법을 제안했습니다<Cite id={18} />. 재활용 원료 함량을 증명하는 제도는 <Link href="/topics/certification">10 재생원료 인증</Link>에서 이어집니다.</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '이 주제는 ‘확장 후보’로, 핵심 쟁점만 짚었습니다.',
      '바인더 · 분리막을 되찾는 공정의 세부와 부산물의 시장 가격은 다루지 않았습니다.',
    ],
    simplified: [
      '66% · 99.82%는 실험실 · 200 L 파일럿 규모의 결과입니다. 공장 규모에서 같은 값이 나온다는 뜻은 아닙니다.',
    ],
    assumed: [
      '전해액 추출 66%는 논문 초록이 아니라 결론부에서 옮겼습니다.',
    ],
  },
  refs: [18, 22, 56, 73, 108, 113, 115, 116, 120, 123, 124],
  policy: [],
};

export default byproductRecovery;
