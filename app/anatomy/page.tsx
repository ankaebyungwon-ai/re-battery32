/*
 * 해부도 — 배터리팩 한 대를 부위 4곳으로 나눠 본다.
 * ?part=cell|module|bms|case 로 들어오면 그 부위를 고른 채로 연다 (AnatomyViewer 가 주소를 읽고 바꿈).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import Figure from '@/components/Figure';
import Cite from '@/components/Cite';
import AnatomyViewer from '@/components/anatomy/AnatomyViewer';
import { drawPack } from '@/lib/pack';
import { topicBySlug } from '@/data/topics';
import s from '@/components/anatomy/anatomy.module.css';

export const metadata: Metadata = {
  title: '배터리팩 해부도',
  description: '배터리팩을 셀 · 모듈 · BMS · 트레이와 냉각판으로 나눠 들여다보고, 각 부위가 어느 처리 경로로 이어지는지 보여 주는 해부도.',
};

const LAYERS = [
  { layer: '팩 통째로', what: '덮개를 열지 않고 팩을 그대로 다른 용도에 씁니다.', path: '02 재사용', slug: 'reuse' },
  { layer: '모듈', what: '모듈을 떼어 상태를 재고, 좋은 모듈을 모아 새 팩을 꾸리거나 원래 팩에 다시 넣습니다.', path: '01 재제조 · 02 재사용', slug: 'remanufacturing' },
  { layer: '셀', what: '모듈을 열어 지친 셀만 바꾸거나, 셀을 방전 · 파쇄해 블랙매스로 만듭니다.', path: '01 재제조 · 03 재활용 · 04 업사이클링', slug: 'recycling' },
  { layer: '구조물 · 전장품', what: '트레이 · 냉각판 · 덮개의 알루미늄과 철, 배선의 구리를 따로 모읍니다.', path: '03 재활용', slug: 'recycling' },
];

const WHY = [
  { slug: 'automated-disassembly', body: '팩을 여는 순서와 체결 방식을 알아야 로봇이 어느 단계를 맡을지 정할 수 있습니다.' },
  { slug: 'traceability', body: 'BMS에 쌓인 기록과 부위별 정보가 배터리 여권의 내용이 됩니다.' },
  { slug: 'design-for-disassembly', body: '떼기 쉬운 체결과 표준화된 모듈은 처음 설계할 때 정해집니다.' },
];

export default function Anatomy() {
  const pack = drawPack({ lid: true });
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '해부도' }]} />
        <h1>배터리팩 한 대를 열어 보면</h1>
        <p className="lead">셀이 모여 모듈이 되고, 모듈이 모여 팩이 됩니다. 어느 층에서 떼어 내느냐에 따라 재제조 · 재사용 · 재활용이 갈립니다.</p>
      </div></div>

      <section className={`section ${s.first}`} aria-labelledby="h-parts">
        <div className="wrap">
          <h2 id="h-parts" className="vh">부위 네 곳</h2>
          <Figure n={1} concept interactive caption={<>직접 그린 예시 팩입니다. 전기차 팩에서 흔한 배치를 따랐습니다. 바닥 4개 구역에 모듈 8개를 놓고 맨 뒤 구역 위에 모듈 2개를 한 층 더 얹었으며, 모듈 위로 주황 고전압 배선이 지나 앞쪽 차단 장치(BDU)로 모이고, 모듈 아래에는 냉각판이 있습니다. 특정 제조사 제품이 아니며 크기와 간격은 단순하게 바꿨습니다. 부위 구성은 자동 해체 연구의 팩 구조 설명을 참고했습니다<Cite id={89} page="/references" />.</>}>
            <AnatomyViewer svg={pack.svg} viewBox={pack.viewBox} zoom={pack.zoom} />
          </Figure>
        </div>
      </section>

      <section className="section" aria-labelledby="h-layers">
        <div className="wrap">
          <h2 id="h-layers">어느 층에서 떼어 내나</h2>
          <p className="lead">같은 팩이라도 어디까지 여느냐에 따라 가는 길이 다릅니다. 깊이 열수록 손이 많이 가고, 되찾는 것은 원료에 가까워집니다.</p>
          <div className={`kicker ${s.tablewrap}`} role="region" aria-labelledby="h-layers" tabIndex={0}>
            <table className={s.layers}>
              <thead><tr><th scope="col">떼어 내는 층</th><th scope="col">하는 일</th><th scope="col">이어지는 경로</th></tr></thead>
              <tbody>
                {LAYERS.map((l) => (
                  <tr key={l.layer}>
                    <th scope="row">{l.layer}</th>
                    <td>{l.what}</td>
                    <td><Link href={`/topics/${l.slug}`}>{l.path}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="h-why">
        <div className="wrap">
          <h2 id="h-why">왜 구조를 알아야 할까</h2>
          <p className="lead">구조를 알면 해체를 자동화하고, 이력을 남기고, 처음부터 떼기 쉽게 만들 수 있습니다.</p>
          <ul className={`kicker ${s.why}`}>
            {WHY.map((w) => { const t = topicBySlug(w.slug)!; return (
              <li key={w.slug}>
                <Link href={`/topics/${w.slug}`}>
                  <span className={s.whyNo}>{t.no}</span>
                  <span className={s.whyT}>{t.title}</span>
                  <span className={s.whyD}>{w.body}</span>
                  <span className={s.whyGo} aria-hidden="true">→</span>
                </Link>
              </li>
            ); })}
          </ul>
        </div>
      </section>
    </>
  );
}
