/*
 * 12 전과정평가 — 2026-12-01 다시 조사해 작성
 *  - 숫자는 논문 초록에서 대조. 국내 문헌(57 · 63)은 제목 범위의 서술만 인용
 */
import Link from 'next/link';
import Cite from '@/components/Cite';
import Figure from '@/components/Figure';
import { BarChart, Flow } from '@/components/figures/common';
import { GwpBars } from '@/components/figures/reuse';
import type { TopicContent } from './types';
import Term from '@/components/Term';

const lca: TopicContent = {
  description: '원료 채굴부터 재활용까지 환경 영향을 숫자로 비교하는 전과정평가. 재활용이 광산보다 얼마나 나은지, 공정에 따라 결론이 어떻게 달라지는지, 같은 배터리에 다른 숫자가 나오는 이유를 문헌으로 정리합니다.',
  position: '평가 중 첫 번째 — 환경에 이로운지 숫자로',
  asOf: '2026-12',
  intro: (
    <>
      <p>“재활용은 친환경적이다”는 말은 맞을 수도, 틀릴 수도 있습니다. 어떤 공정으로, 어떤 전기로, 어디까지를 계산에 넣느냐에 따라 결론이 달라지기 때문입니다.</p>
      <p>전과정평가(LCA)는 원료를 캐는 순간부터 버리거나 되살리는 순간까지의 환경 영향을 한 줄로 세워 비교하는 방법입니다. 이 페이지는 배터리 재활용을 둘러싼 LCA 결과와, 그 결과를 읽을 때 주의할 점을 정리합니다.</p>
    </>
  ),
  stats: [
    {
      value: '58% 이상', label: '산업 규모 재활용의 환경 영향 감소 (광산 대비)', tier: 'academic', refs: [15],
      body: <p>섞인 폐배터리로 배터리 등급 양극 소재를 만들 때, 온실가스 · 물 · 에너지 영향이 광산 공급망보다 적어도 58% 낮았습니다.</p>,
    },
    {
      value: '최대 5배', label: '계산 방식에 따라 달라지는 기후 영향', tier: 'academic', refs: [14],
      body: <p>업계마다 다른 지침으로 부산물 · 재활용을 처리하면, 같은 금속 1 kg의 기후 영향이 최대 다섯 배까지 차이 났습니다.</p>,
    },
    {
      value: '17 / 25', label: '폐배터리 수거를 아예 뺀 LCA 연구', tier: 'academic', refs: [45],
      body: <p>배터리 전 과정을 다룬 LCA 25편 가운데 17편이 수거 단계를 통째로 빠뜨렸습니다.</p>,
    },
  ],
  sections: [
    {
      id: 's1',
      title: '전과정평가는 요람에서 다시 요람까지 잰다',
      body: (
        <>
          <p>배터리의 일생은 원료 채굴에서 시작해 제조 · 사용을 거쳐, 재사용과 재활용으로 이어집니다. LCA는 이 모든 단계의 영향을 합산합니다. 여기서 ‘무엇을 대신했는가’가 결과를 크게 바꿉니다 — 재활용 원료가 광산 원료를, 재사용 배터리가 새 배터리를 대신한 만큼 이득으로 칩니다.</p>
          <Figure n={1} interactive concept caption={<>배터리 전과정의 단계. 상자를 누르면 해당 주제로 이동합니다.</>}>
            <Flow label="배터리 전과정" items={[
              { title: '원료 채굴 · 정제', sub: '14 공급망', href: '/topics/supply-chain' },
              { title: '제조', sub: '16 설계', href: '/topics/design-for-disassembly' },
              { title: '사용 (전기차)', sub: '충전 전력이 관건' },
              { title: '재사용 (ESS)', sub: '02 재사용', href: '/topics/reuse' },
              { title: '재활용', sub: '03 재활용', href: '/topics/recycling', tone: 'accent' },
            ]} />
          </Figure>
          <p>국내에서도 사용후 배터리 재활용 공정의 전과정평가를 고찰한 연구<Cite id={63} />와 재활용 기술 현황을 정리한 문헌 연구<Cite id={57} />가 나와 있습니다.</p>
        </>
      ),
    },
    {
      id: 's2',
      title: '재활용은 광산보다 낫다 — 전기가 깨끗할수록 더',
      body: (
        <>
          <p>산업 규모 재활용과 기존 광산 공급망을 직접 비교한 연구는, 섞인 폐배터리로 배터리 등급 소재를 만들면 온실가스 · 물 · 에너지 영향이 적어도 58% 줄어든다고 보고했습니다. 개별 금속염 대신 혼합 금속 제품으로 만들면 영향이 더 줄었습니다<Cite id={15} />.</p>
          <Figure n={2} cite={[15]} caption={<>정제 이전 단계(원료 채굴 · 운송)가 전체 환경 영향에서 차지하는 몫(%). 재활용 공급망은 ‘4% 미만’이라 상한값 4로 그렸습니다.</>}>
            <BarChart unit="정제 이전 단계의 몫 (%)" max={35} ticks={[10, 20, 30]} labelW={200} bars={[
              { label: '광산 공급망', value: 30, tone: 'mute' },
              { label: '재활용 공급망', value: 4, note: '4% 미만', tone: 'good' },
            ]} />
          </Figure>
          <p>같은 연구에서 재활용의 환경 영향을 가장 크게 좌우한 것은 <b>전기 사용</b>이었고, 어떤 전기를 쓰느냐에 따라 온실가스가 최대 다섯 배 달라졌습니다<Cite id={15} />. <Term id="cathode">양극재</Term> 재활용을 종합 평가한 리뷰도 재활용이 온실가스를 크게 줄이며 특히 니켈이 많은 양극에서 그렇다고 했지만, 수거 · 해체 · 물류 같은 앞단 요인이 그 이득을 흔든다고 짚었습니다<Cite id={19} />.</p>
        </>
      ),
    },
    {
      id: 's3',
      title: '공정에 따라 결론이 뒤집힌다',
      body: (
        <>
          <p>모든 재활용이 똑같이 친환경적이지는 않습니다. 세 가지 양극 화학(NMC622 · NCA · <Term id="ncm-lfp">LFP</Term>)과 세 가지 공정을 비교한 연구는 다소 불편한 결론을 냈습니다<Cite id={44} />.</p>
          <Figure n={3} cite={[44, 11, 107, 19]} caption={<>재활용 공정별 환경 평가. 각 칸은 인용 문헌의 결론을 옮겼습니다.</>}>
            <div className="tablewrap">
              <table>
                <caption className="vh">공정별 환경 평가</caption>
                <thead><tr><th scope="col">공정</th><th scope="col">환경 평가</th></tr></thead>
                <tbody>
                  <tr><th scope="row"><Term id="pyrometallurgy">건식 제련</Term></th><td>전 과정 온실가스를 크게 줄이지 못함<Cite id={44} />. 에너지를 많이 쓰고 배출이 큼<Cite ids={[11, 19]} /></td></tr>
                  <tr><th scope="row"><Term id="hydrometallurgy">습식 제련</Term></th><td>전 과정 온실가스를 크게 줄이지 못함<Cite id={44} />. 회수율 · 환경 성능은 건식보다 낫지만 약품 · 폐수 관리가 필요<Cite id={19} /></td></tr>
                  <tr><th scope="row">직접 재생</th><td>배출을 줄이고 경제적으로도 경쟁할 잠재력<Cite id={44} /></td></tr>
                  <tr><th scope="row">저온 용융염 (연구)</th><td>에너지 · CO₂ 약 20% 감소 추정<Cite id={107} /></td></tr>
                </tbody>
              </table>
            </div>
          </Figure>
          <p><Term id="direct-recycling">직접 재생</Term>이 유리한 이유는 양극재를 원소까지 쪼개지 않아, 처음 만들 때 들어간 에너지를 상당 부분 그대로 살리기 때문입니다. 연구진은 재활용 정책이 배터리 수거와, 에너지 효율이 높은 공정을 통한 배출 감축을 함께 장려해야 한다고 권했습니다<Cite id={44} />.</p>
          <p>위의 58% 감소<Cite id={15} />와 이 결론<Cite id={44} />은 모순이 아닙니다. 비교 대상(광산 공급망 전체 vs 새 셀 생산), 계산 범위, 전력 가정이 다르기 때문입니다. 그래서 LCA 숫자는 <b>무엇과 비교했는지</b>와 함께 읽어야 합니다.</p>
        </>
      ),
    },
    {
      id: 's4',
      title: '같은 배터리에 다른 숫자가 나오는 이유',
      body: (
        <>
          <p>LCA 결과가 연구마다 다른 데는 방법론 탓도 큽니다. 배터리 전 과정을 다룬 LCA 25편이 폐배터리 단계를 어떻게 모델링했는지 분석한 리뷰가 있습니다<Cite id={45} />.</p>
          <Figure n={4} cite={[45]} caption={<>배터리 LCA 25편의 폐배터리 단계 모델링 방식(편).</>}>
            <BarChart unit="연구 수 (편, 전체 25편)" max={25} ticks={[5, 10, 15, 20, 25]} labelW={250} bars={[
              { label: '습식 공정을 모델링', value: 21, tone: 'base' },
              { label: '‘재활용 대체’ 방식 (EOL recycling)', value: 19, tone: 'base' },
              { label: '폐배터리 수거를 아예 뺌', value: 17, tone: 'accent' },
              { label: '‘절단’ 방식 (cut-off)', value: 6, tone: 'base' },
            ]} />
          </Figure>
          <p>약 3분의 1의 연구는 두 방식을 섞어, <Term id="recycled-content">재생원료</Term> 투입과 원료 대체를 동시에 계산했습니다. 이렇게 하면 재활용 이득을 <b>두 번 세는</b> 위험이 있습니다<Cite id={45} />. 리튬 · 니켈 · 코발트 · 구리에 대한 업계별 LCA 지침을 비교한 연구는, 부산물과 재활용을 처리하는 방식이 업계 · 공급망마다 달라 같은 금속 1 kg의 기후 영향이 최대 다섯 배까지 벌어진다고 밝혔습니다. EU 시장에 곧 의무화될 배터리 LCA 지침에 국제 업계가 맞춰야 한다고도 짚었습니다<Cite id={14} />.</p>
        </>
      ),
    },
    {
      id: 's5',
      title: '재사용을 계산에 넣으면 그림이 또 바뀐다',
      body: (
        <>
          <p>재활용만 비교하던 LCA에 재사용 단계를 넣으면 결과가 크게 달라집니다. 핀란드 연구는 바로 재활용하는 경우와 두 번째 · 세 번째 삶을 거친 뒤 재활용하는 경우를 비교했습니다<Cite id={75} />.</p>
          <Figure n={5} cite={[75]} caption={<>배터리 1 kWh당 지구온난화 영향(kg CO₂ eq). 음수는 새 배터리를 대신해 줄어든 배출이 더 크다는 뜻입니다. 같은 그림이 <Link href="/topics/reuse">02 재사용</Link>에도 있습니다.</>}>
            <GwpBars />
          </Figure>
          <p>한편 화석연료 전기 비중이 높은 중국을 가정해 LFP와 NCM을 비교한 연구에서는, 첫 번째 · 두 번째 사용 단계가 전 과정 환경 영향의 대부분을 차지했습니다. NCM이 전체 환경 성능은 더 좋았지만 수명은 더 짧았습니다<Cite id={97} />. 결국 배터리의 환경 성적표는 <b>어떤 전기로 충전하느냐</b>에 크게 달려 있습니다. 비용까지 함께 따지는 방법은 <Link href="/topics/techno-economic">13 기술경제성 분석</Link>에서 이어집니다.</p>
        </>
      ),
    },
  ],
  limits: {
    scope: [
      '이 사이트가 직접 전과정평가를 계산하지는 않았습니다. 숫자는 모두 문헌의 결과입니다.',
    ],
    simplified: [
      '연구마다 기능 단위 · 계산 범위 · 전력 구성이 달라, 숫자끼리 그대로 비교할 수 없습니다(본문 4절).',
    ],
    assumed: [
      '국내 문헌(57 · 63)은 제목이 다루는 범위의 서술만 인용했습니다.',
    ],
  },
  refs: [11, 14, 15, 19, 44, 45, 57, 63, 75, 97, 107],
  policy: [],
};

export default lca;
