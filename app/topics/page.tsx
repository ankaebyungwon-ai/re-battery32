/*
 * 14개 주제 한눈에 — 묶음 4개에 각각 id(paths · support · evaluation · design)
 * 메뉴의 '평가 · 설계'는 #evaluation 으로 오고, 설계 묶음이 바로 아래 이어진다.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';
import { GROUPS, topicsIn } from '@/data/topics';
import s from './topics.module.css';

export const metadata: Metadata = { title: '14개 주제 한눈에', description: '처리 경로 · 지원 기술 · 평가 · 설계, 네 가지 질문으로 나눈 폐배터리 활용방안 14개 주제.' };

export default function Topics() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '주제 한눈에' }]} />
        <h1>네 개의 질문, 열네 개의 주제</h1>
        <p className="lead">폐배터리 활용방안은 리사이클링 공정만으로 이루어지지 않습니다. 무엇을 할지, 무엇이 있어야 하는지, 좋은지 어떻게 판단하는지, 처음부터 어떻게 만들지로 나눴습니다.</p>
      </div></div>

      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className={`section ${s.group}`} style={{ ['--c' as string]: `var(--grp-${g.id})` }} aria-labelledby={`h-${g.id}`}>
          <div className="wrap">
            <p className={s.meta}><span className={s.letter}>{g.letter}</span> {g.en} · <span className="mono">{g.range}</span></p>
            <h2 id={`h-${g.id}`}>{g.ko}</h2>
            <p className={s.q}>{g.question}</p>
            <ol className={s.list}>
              {topicsIn(g.id).map((t) => (
                <li key={t.slug}>
                  <Link href={`/topics/${t.slug}`}>
                    <span className={`mono ${s.no}`}>{t.no}</span>
                    <span><b>{t.title}</b><small>{t.tagline}</small></span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      <section className="section" aria-labelledby="h-depth">
        <div className="wrap">
          <h2 id="h-depth">조사의 깊이</h2>
          <div style={{ marginTop: 16 }}><Pending step={5}>주제별 조사 깊이 표 (심층 분석 · 개괄 · 병목으로 다룸 · 확장 후보)</Pending></div>
        </div>
      </section>
    </>
  );
}
