/*
 * 홈 — INTRO · ANATOMY · LAYERS · TOPICS · WHY NOW · ARCHIVE
 * 글은 data/home.tsx, 숫자는 data/stats.ts, 그림은 components/home/*.
 * INTRO 의 순환 애니메이션(LifeStory)은 실제 설비 사진을 참고해 직접 그린 SVG (lib/lifeScenes.ts).
 */
import Link from 'next/link';
import StatCard from '@/components/StatCard';
import PackAnatomy from '@/components/home/PackAnatomy';
import TopicCards from '@/components/home/TopicCards';
import SectionNav from '@/components/home/SectionNav';
import { SohGauge, WasteBlocks } from '@/components/home/Figures';
import LifeStory from '@/components/home/LifeStory';
import { SCENE_DUR } from '@/lib/lifeScenes';
import { drawPack } from '@/lib/pack';
import { GROUPS, TOPICS, topicsIn } from '@/data/topics';
import { REFERENCES } from '@/data/references';
import { LIFE, PARTS, LAYERS, SUMMARY, WHY_KEYS } from '@/data/home';
import s from '@/components/home/home.module.css';

const NAV = [
  { id: 's-intro', label: 'INTRO' },
  { id: 's-anatomy', label: 'ANATOMY' },
  { id: 's-layers', label: 'LAYERS' },
  { id: 's-topics', label: 'TOPICS' },
  { id: 's-why', label: 'WHY NOW' },
  { id: 's-report', label: 'ARCHIVE' },
];

function Head({ tag, id, title, children }: { tag: string; id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className={s.secHead}>
      <p className={s.secTag}>{tag}</p>
      <h2 id={id}>{title}</h2>
      {children && <p className="lead">{children}</p>}
    </div>
  );
}

export default function Home() {
  const pack = drawPack();
  return (
    <>
      {/* INTRO */}
      <section id="s-intro" className={s.intro} aria-labelledby="h-intro">
        <div className="wrap">
          <p className="label">폐배터리 활용방안 · 학생 연구 · 문헌 {REFERENCES.length}편</p>
          <h1 id="h-intro" style={{ marginTop: 10 }}>버려진 배터리를 다시 자원으로</h1>
          <p className="lead">재제조부터 분해를 고려한 설계까지, 다 쓴 전기차 배터리가 갈 수 있는 길을 열여섯 가지 주제로 정리했습니다. 모든 수치에는 출처를 달았습니다.</p>
          <div className={s.introGrid}>
            <LifeStory steps={LIFE} dur={SCENE_DUR} />
            <div className={s.introSide}>
              <SohGauge />
              <div className={s.introStats}>
                <StatCard statKey="waste-2030" />
                <StatCard statKey="topics"><p>처리 경로 4 · 지원 기술 6 · 평가 3 · 설계 1</p></StatCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANATOMY */}
      <section id="s-anatomy" className="section" aria-labelledby="h-anatomy">
        <div className="wrap">
          <Head tag="ANATOMY" id="h-anatomy" title="배터리팩은 네 부분으로 나뉩니다">
            어디를 떼어 내느냐에 따라 갈 수 있는 길이 달라집니다. 부위를 골라 보세요.
          </Head>
          <PackAnatomy svg={pack.svg} viewBox={pack.viewBox} parts={PARTS} />
        </div>
      </section>

      {/* LAYERS */}
      <section id="s-layers" className="section" aria-labelledby="h-layers">
        <div className="wrap">
          <Head tag="LAYERS" id="h-layers" title="열여섯 주제, 네 가지 질문">
            주제는 서로 다른 질문에 답합니다. 무엇을 할지, 무엇이 있어야 하는지, 좋은지 어떻게 아는지, 애초에 어떻게 만들지.
          </Head>
          <ol className={s.layers}>
            {GROUPS.map((g) => (
              <li key={g.id} className={s.layer} style={{ ['--c' as string]: `var(--grp-${g.id})` }}>
                <div className={s.layerName}>
                  <span className={s.layerLetter}>{g.letter} · {g.en} · {g.range}</span>
                  <h3 className={s.layerKo}><Link href={`/topics#${g.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{g.ko}</Link></h3>
                  <span className={s.layerQ}>{g.question}</span>
                </div>
                <p>{LAYERS[g.id]}</p>
                <ul className={s.layerTopics}>
                  {topicsIn(g.id).map((t) => (
                    <li key={t.slug}><Link href={`/topics/${t.slug}`}><span className="mono">{t.no}</span>{t.title}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TOPICS */}
      <section id="s-topics" className="section" aria-labelledby="h-topics">
        <div className="wrap">
          <Head tag="TOPICS" id="h-topics" title={`주제 ${TOPICS.length}개`}>카드를 누르면 짧은 요약이, 요약 아래 링크로 보고서가 열립니다.</Head>
          <TopicCards
            tabs={[{ id: 'all', label: `전체 ${TOPICS.length}` }, ...GROUPS.map((g) => ({ id: g.id, label: `${g.letter} ${g.ko} ${topicsIn(g.id).length}` }))]}
            cards={TOPICS.map((t) => ({ no: t.no, slug: t.slug, title: t.title, en: t.en, group: t.group, tagline: t.tagline, summary: SUMMARY[t.slug] }))}
          />
        </div>
      </section>

      {/* WHY NOW */}
      <section id="s-why" className="section" aria-labelledby="h-why">
        <div className="wrap">
          <Head tag="WHY NOW" id="h-why" title="규제가 수요를 만들고, 수요가 기술을 끌어낸다">
            쏟아져 나올 배터리의 양과 새 법의 시행일이 정해졌습니다. 어떻게 처리할지가 이제 현실의 문제입니다.
          </Head>
          <div className={s.whyStats}>
            {WHY_KEYS.map((k) => <StatCard key={k} statKey={k} />)}
          </div>
          <figure className={s.whyFig} aria-labelledby="why-cap">
            <div role="img" aria-labelledby="why-cap why-txt"><WasteBlocks /></div>
            <figcaption>
              <p id="why-cap" className={s.figLabel}>2023년 실적과 2030년 전망 — 같은 크기의 칸으로</p>
              <p id="why-txt">2023년에 나온 사용후 배터리 약 2,355개를 한 칸으로 놓으면, 2030년 전망치 107,500개는 약 46칸입니다. 일곱 해 사이에 마흔다섯 배 넘게 늘어나는 셈입니다.</p>
              <p className="kicker" style={{ fontSize: 14, color: 'var(--mute)' }}>정부 추정치를 법률 해설(태평양, 2026.11)에서 재인용. 개수는 팩 기준이며 추정 방식에 따라 달라질 수 있습니다.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ARCHIVE */}
      <section id="s-report" className="section" aria-labelledby="h-report">
        <div className="wrap">
          <Head tag="ARCHIVE" id="h-report" title="모든 수치에는 출처가 있습니다" />
          <ul className={s.arch}>
            {[
              { href: '/topics', t: '주제 한눈에', d: `네 묶음 · ${TOPICS.length}개 주제와 조사의 깊이` },
              { href: '/about', t: '사이트 소개', d: '왜 이 연구를 했는지, 근거 등급을 어떻게 매겼는지' },
              { href: '/references', t: `참고문헌 ${REFERENCES.length}편`, d: 'DOI · PMID · KCI 로 하나씩 확인한 목록' },
              { href: '/lab', t: '실험실', d: 'BMS 보호 회로 돌려 보기 · 보드 3D 작업대' },
            ].map((a) => (
              <li key={a.href}><Link href={a.href}><span className={s.archT}>{a.t}</span><span className={s.archD}>{a.d}</span><span className={s.archArrow} aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
          <div className={s.homeEnd} />
        </div>
      </section>

      <SectionNav items={NAV} />
    </>
  );
}
