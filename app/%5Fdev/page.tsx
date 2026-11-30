/*
 * /_dev — 부품 모음 (3단계 확인용). 배포 전에 이 폴더를 지운다 (체크리스트 마지막 항목).
 * 폴더 이름 %5Fdev 는 Next.js 에서 주소 /_dev 가 된다 (밑줄로 시작하는 폴더는 원래 숨겨지기 때문).
 */
import type { Metadata } from 'next';
import Cite from '@/components/Cite';
import EvidenceTag, { TierLegend } from '@/components/EvidenceTag';
import StatCard from '@/components/StatCard';
import Figure from '@/components/Figure';
import RefList from '@/components/RefList';
import PrevNext from '@/components/PrevNext';
import Breadcrumb from '@/components/Breadcrumb';
import Stepper from '@/components/Stepper';
import s from './dev.module.css';

export const metadata: Metadata = { title: '부품 모음 (개발용)', robots: { index: false, follow: false } };

export default function Dev() {
  return (
    <div className="wrap">
      <div className="pagehead">
        <p className="label mono">/_dev · 배포 전 삭제</p>
        <h1>부품 모음</h1>
        <p className="lead">3단계에서 만든 공통 부품을 한 화면에 모았습니다. 키보드(Tab · 화살표 · Enter)만으로 모두 써 볼 수 있어야 합니다.</p>
      </div>

      <section className={s.block} aria-labelledby="d-crumb">
        <h2 id="d-crumb">Breadcrumb · PrevNext</h2>
        <Breadcrumb items={[{ label: '주제 한눈에', href: '/topics' }, { label: '처리 경로', href: '/topics#paths' }, { label: '02 재사용' }]} />
        <div className={s.row}><PrevNext slug="reuse" variant="mini" /></div>
        <PrevNext slug="reuse" />
        <p className={s.note}>처음(01)과 끝(14)에서는 한쪽이 비어야 합니다:</p>
        <div className={s.row}><PrevNext slug="remanufacturing" variant="mini" /><PrevNext slug="design-for-disassembly" variant="mini" /></div>
      </section>

      <section className={s.block} aria-labelledby="d-cite">
        <h2 id="d-cite">Cite · EvidenceTag</h2>
        <p>
          문장 끝에 인용을 단 예입니다<Cite id={1} />. 여러 편은 한 번에 답니다<Cite ids={[33, 34, 35]} />.
          번호를 누르면 아래 근거 목록으로 이동하고 그 항목이 강조됩니다.
        </p>
        <div className={s.row}>
          <EvidenceTag tier="academic" /><EvidenceTag tier="policy" /><EvidenceTag tier="company" /><EvidenceTag tier="author" />
        </div>
        <TierLegend />
      </section>

      <section className={s.block} aria-labelledby="d-stat">
        <h2 id="d-stat">StatCard</h2>
        <div className={s.grid3}>
          <StatCard statKey="waste-2030" />
          <StatCard statKey="eu-li-2027" />
          <StatCard statKey="hydro-95" />
        </div>
        <p className={s.note}>세 번째 카드는 출처가 아직 확인되지 않은 숫자라 &lsquo;출처 확인 중&rsquo;이 보여야 합니다.</p>
      </section>

      <section className={s.block} aria-labelledby="d-fig">
        <h2 id="d-fig">Figure</h2>
        <Figure n={1} concept caption="잔존용량에 따라 갈리는 세 갈래 (경계값은 일반적인 예이며 제조사 · 용도마다 다름)">
          <svg viewBox="0 0 600 160" aria-hidden="true">
            <rect x="0" y="20" width="190" height="40" fill="#e9f3ef" stroke="#1b7a5a" />
            <text x="12" y="46" fontSize="15" fill="#111214">재제조 · 높음</text>
            <rect x="200" y="60" width="190" height="40" fill="#e9f3ef" stroke="#1b7a5a" />
            <text x="212" y="86" fontSize="15" fill="#111214">재사용 · 중간</text>
            <rect x="400" y="100" width="190" height="40" fill="#e9f3ef" stroke="#1b7a5a" />
            <text x="412" y="126" fontSize="15" fill="#111214">재활용 · 낮음</text>
          </svg>
        </Figure>
      </section>

      <section className={s.block} aria-labelledby="d-step">
        <h2 id="d-step">Stepper (공정 지도)</h2>
        <p className={s.note}>단계 버튼에 초점을 둔 뒤 ← → · Home · End 로 움직여 보세요. &lsquo;공정 재생&rsquo; 중에 단계를 누르면 재생이 멈춥니다.</p>
        <Stepper
          label="재사용 공정 (예시)"
          phases={[{ name: '준비', from: 0, to: 1 }, { name: '활용처', from: 2, to: 4 }]}
          steps={[
            { title: '등급 판정', body: '떼어 낸 배터리의 잔존용량과 내부저항을 재서 다시 쓸 수 있는지 가른다.', input: '차에서 떼어 낸 팩 · 모듈', output: '등급 판정 결과', example: <>펄스 시험과 머신러닝으로 진단 시간을 줄인 연구<Cite id={83} /></> },
            { title: '재포장', body: '비슷한 등급끼리 묶고 새 관리 장치(BMS)를 달아 다시 쓸 수 있는 묶음으로 만든다.', input: '등급별 모듈', output: '재사용 배터리 묶음' },
            { title: 'ESS', body: '태양광 · 계통 옆 에너지저장장치로 쓴다.', output: '두 번째 삶' },
            { title: 'UPS', body: '정전에 대비한 비상 전원으로 쓴다.', output: '두 번째 삶' },
            { title: '소형 모빌리티', body: '요구 성능이 낮은 소형 이동수단에 쓴다.', output: '두 번째 삶' },
          ]}
        />
      </section>

      <section className={s.block} aria-labelledby="d-ref">
        <h2 id="d-ref">RefList (이 페이지의 근거)</h2>
        <RefList ids={[1, 33, 34, 35, 83]} showTopics />
      </section>
    </div>
  );
}
