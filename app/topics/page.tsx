/*
 * 16개 주제 한눈에 — 묶음 4개에 각각 id(paths · support · evaluation · design)
 * 메뉴의 '평가 · 설계'는 #evaluation 으로 오고, 설계 묶음이 바로 아래 이어진다.
 * 한 줄 = 도면 부품표처럼: 번호 | 제목 · 영문 · 한 줄 요약 | 핵심 숫자(주제 페이지 요약의 첫 숫자 + 근거 표식) | 조사 깊이 · 문헌 수 | →
 * 묶음 색(--c)은 큰 묶음 글자 · 줄 왼쪽 띠 · 번호 · 깊이 막대에 쓴다.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import DepthMeter from '@/components/DepthMeter';
import EvidenceTag from '@/components/EvidenceTag';
import { DEPTHS, GROUPS, TOPICS, topicsIn } from '@/data/topics';
import { CONTENT } from '@/content/topics';
import s from './topics.module.css';

export const metadata: Metadata = { title: '16개 주제 한눈에', description: '처리 경로 · 지원 기술 · 평가 · 설계, 네 가지 질문으로 나눈 폐배터리 활용방안 16개 주제.' };

const DEPTH_NOTE: Record<(typeof DEPTHS)[number], string> = {
  '심층 분석': '보고서의 중심 주제',
  '개괄': '흐름과 사례를 짚음',
  '병목으로 다룸': '다른 경로를 막는 걸림돌로 다룸',
  '확장 후보': '보고서 뒤에 넓혀 볼 주제',
};

export default function Topics() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '주제 한눈에' }]} />
        <h1>네 개의 질문, 열여섯 개의 주제</h1>
        <p className="lead">폐배터리 활용방안은 리사이클링 공정만으로 이루어지지 않습니다. 무엇을 할지, 무엇이 있어야 하는지, 좋은지 어떻게 판단하는지, 처음부터 어떻게 만들지로 나눴습니다.</p>
      </div></div>

      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className={`section ${s.group}`} style={{ ['--c' as string]: `var(--grp-${g.id})` }} aria-labelledby={`h-${g.id}`}>
          <div className="wrap">
            <div className={s.ghead}>
              <span className={s.bigLetter} aria-hidden="true">{g.letter}</span>
              <div>
                <p className={s.meta}><span className={s.letter}>{g.letter}</span> {g.en} · <span className="mono">{g.range}</span></p>
                <h2 id={`h-${g.id}`}>{g.ko}</h2>
                <p className={s.q}>{g.question}</p>
              </div>
            </div>
            <ol className={s.list}>
              {topicsIn(g.id).map((t, i) => {
                const c = CONTENT[t.slug];
                const key = c?.stats[0];
                return (
                  <li key={t.slug} style={{ ['--i' as string]: i }}>
                    <Link href={`/topics/${t.slug}`}>
                      <span className={`mono ${s.no}`}>{t.no}</span>
                      <span className={s.what}><b>{t.title}</b> <span className={s.en}>{t.en}</span><small>{t.tagline}</small></span>
                      {key && (
                        <span className={s.key}>
                          <span className={s.keyV}>{key.value} <EvidenceTag tier={key.tier} /></span>
                          <span className={s.keyL}>{key.label}</span>
                        </span>
                      )}
                      <span className={s.meterCol}><DepthMeter depth={t.depth} note={c ? `문헌 ${c.refs.length}` : undefined} /></span>
                      <span className={s.arrow} aria-hidden="true">→</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ))}

      <section className="section" aria-labelledby="h-depth">
        <div className="wrap">
          <h2 id="h-depth">조사의 깊이</h2>
          <p className="lead">원래 조사 보고서에서 주제마다 다룬 깊이입니다. 이 사이트에서는 16개 주제 모두 같은 틀로 문헌을 보강했고(15 · 16은 2026년 12월에 더한 주제), 괄호 안은 각 쪽에서 인용한 학술 문헌 수입니다.</p>
          <div className={`kicker ${s.tablewrap}`} role="region" aria-labelledby="h-depth" tabIndex={0}>
            <table className={s.depth}>
              <thead><tr><th scope="col">조사 깊이</th><th scope="col">주제</th></tr></thead>
              <tbody>
                {DEPTHS.map((d) => (
                  <tr key={d}>
                    <th scope="row">{d}<small>{DEPTH_NOTE[d]}</small></th>
                    <td>
                      <ul className={s.depthList}>
                        {TOPICS.filter((t) => t.depth === d).map((t) => (
                          <li key={t.slug}><Link href={`/topics/${t.slug}`}><span className="mono">{t.no}</span> {t.title}</Link> <span className={`mono ${s.cnt}`}>({CONTENT[t.slug]?.refs.length ?? 0}편)</span></li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
