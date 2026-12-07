/*
 * 주제 상세 — 16쪽이 같은 틀 (프롬프트 2-3)
 * 빵부스러기 · 위 이전/다음 → 히어로(왼쪽: 번호 · 묶음 · 위치 · h1 · 요약 · 도입 / 오른쪽: 장치 그림 + 도면 표제란)
 * → 요약 숫자 3개 + 등급 범례 → [목차 | 본문 섹션 5–6개] → 이 페이지의 근거 → 이어 읽기 → 아래 이전/다음
 * 글은 content/topics/<slug>.tsx. 아직 없는 주제는 틀의 머리만 보이고 '준비 중' 표시.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';
import PrevNext from '@/components/PrevNext';
import StatCard from '@/components/StatCard';
import { TierLegend } from '@/components/EvidenceTag';
import TopicToc from '@/components/TopicToc';
import DepthMeter from '@/components/DepthMeter';
import { topicArtName } from '@/lib/topicArt';
import RefList from '@/components/RefList';
import { TOPICS, groupOf, topicBySlug } from '@/data/topics';
import { POLICY } from '@/data/stats';
import { CONTENT } from '@/content/topics';
import s from './topic.module.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;   // 16개 말고는 404
export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = topicBySlug((await params).slug);
  if (!t) return {};
  const c = CONTENT[t.slug];
  return { title: `${t.no}. ${t.title}`, description: c?.description ?? `${t.title} — ${t.tagline}` };
}

const ym = (v: string) => `${v.slice(0, 4)}년 ${Number(v.slice(5, 7))}월`;

export default async function TopicPage({ params }: Props) {
  const t = topicBySlug((await params).slug);
  if (!t) notFound();
  const g = groupOf(t.group);
  const c = CONTENT[t.slug];
  const related = t.related.map((r) => topicBySlug(r)!).filter(Boolean);

  return (
    <article style={{ ['--c' as string]: `var(--grp-${g.id})` }}>
      {/* 히어로 */}
      <header className="pagehead"><div className="wrap">
        <div className={s.toprow}>
          <Breadcrumb items={[{ label: '주제 한눈에', href: '/topics' }, { label: g.ko, href: `/topics#${g.id}` }, { label: `${t.no} ${t.title}` }]} />
          <PrevNext slug={t.slug} variant="mini" />
        </div>
        <div className={s.hero}>
          <div className={s.heroText}>
            {/* 큰 번호를 옅게 깔아 16개 중 몇 번째인지 먼저 보이게 */}
            <span className={s.bigNo} aria-hidden="true">{t.no}</span>
            <p className={s.eyebrow}>
              <span className="mono">{t.no}</span> {g.ko}
              {c && <span className={s.pos}>· {c.position}</span>}
              <span className={s.en}>{t.en}</span>
            </p>
            <h1>{t.title}</h1>
            <p className={s.tagline}>{t.tagline}</p>
            {c && <div className={s.intro}>{c.intro}</div>}
          </div>

          {/* 도면 표제란: 이 페이지가 무엇인지 · 근거의 성격 · 기준 시점 */}
          <aside className={s.block} aria-label="이 페이지 정보">
            <figure className={s.art}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 빌드 때 만든 정적 SVG (/topic-art) */}
              <img src={`/topic-art/${t.slug}`} alt="" width={800} height={450} decoding="async" />
              <figcaption>그림: {topicArtName(t.slug)} — 개념 그림, 축척 아님</figcaption>
            </figure>
            <dl className={s.tb}>
              <div><dt>번호</dt><dd className="mono">{t.no} / {TOPICS.length}</dd></div>
              <div><dt>묶음</dt><dd><span className={s.gl}>{g.letter}</span> {g.ko}</dd></div>
              <div><dt>조사 깊이</dt><dd><DepthMeter depth={t.depth} /></dd></div>
              <div><dt>기준 시점</dt><dd>{ym(c?.asOf ?? t.asOf)}</dd></div>
              {c && <div className={s.wide}><dt>인용</dt><dd>학술 문헌 <b>{c.refs.length}</b>편{c.policy.length > 0 && <> · 그 밖의 자료 <b>{c.policy.length}</b>건</>}</dd></div>}
            </dl>
          </aside>
        </div>
      </div></header>

      {!c ? (
        <div className="section"><div className="wrap">
          <Pending step={5}>02 재사용 쪽을 승인받은 뒤 같은 틀로 채웁니다.</Pending>
        </div></div>
      ) : (
        <>
          {/* 요약 — 숫자 세 개와 그 근거 */}
          <section className={`section ${s.summary}`} aria-labelledby="h-sum"><div className="wrap">
            <h2 id="h-sum" className={s.sumH}>요약 — 숫자 세 개와 그 근거</h2>
            <div className={s.stats}>
              {c.stats.map((st) => (
                <StatCard key={st.label} value={st.value} label={st.label} tier={st.tier} refs={st.refs} policy={st.policy}>{st.body}</StatCard>
              ))}
            </div>
            <div className={s.legend}><TierLegend /></div>
          </div></section>

          {/* 목차 | 본문 */}
          <div className={`wrap ${s.body}`}>
            <aside className={s.aside}><TopicToc items={[...c.sections.map((x) => ({ id: x.id, title: x.title })), { id: 'limits', title: '이 페이지의 한계' }, { id: 'evidence', title: '이 페이지의 근거' }]} /></aside>
            <div className={s.main}>
              {c.sections.map((sec, i) => (
                <section key={sec.id} id={sec.id} className={s.sec} aria-labelledby={`h-${sec.id}`}>
                  <h2 id={`h-${sec.id}`}><span className={s.secN}>{i + 1}</span>{sec.title}</h2>
                  <div className={s.prose}>{sec.body}</div>
                </section>
              ))}

              {/* 이 페이지의 한계 — 다루지 않은 것 · 줄인 것 · 가정 */}
              <section id="limits" className={`${s.sec} ${s.limits}`} aria-labelledby="h-limits">
                <h2 id="h-limits"><span className={s.secN}>!</span>이 페이지의 한계</h2>
                <p className={s.evNote}>이 페이지의 숫자는 논문의 초록 · 하이라이트(일부는 본문)와 정책 자료에서 옮겼습니다. 실험이나 계산을 다시 해 보지는 않았습니다.</p>
                <div className={s.limGrid}>
                  {([['scope', '다루지 않은 것'], ['simplified', '단순하게 줄인 것'], ['assumed', '가정 · 판단 · 뺀 것']] as const).map(([k, label]) => (
                    <div key={k} className={s.limCol}>
                      <h3 className={s.limH}>{label}</h3>
                      <ul>{c.limits[k].map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* 이 페이지의 근거 */}
              <section id="evidence" className={`${s.sec} ${s.evidence}`} aria-labelledby="h-evidence">
                <h2 id="h-evidence"><span className={s.secN}>※</span>이 페이지의 근거</h2>
                <p className={s.evNote}>본문의 번호를 누르면 여기로 옵니다. 학술 문헌은 DOI · KCI · arXiv 번호로 실제로 있는지와 서지를 확인했습니다.</p>
                <h3 className={s.evH}>학술 문헌 {c.refs.length}편</h3>
                <RefList ids={c.refs} />
                {c.policy.length > 0 && (
                  <>
                    <h3 className={s.evH}>그 밖의 자료</h3>
                    <ol className={s.pol}>
                      {c.policy.map((id) => {
                        const p = POLICY.find((x) => x.id === id)!;
                        return (
                          <li key={id} id={`pol-${id}`}>
                            <span className={s.polId}>[{id}]</span>
                            <div>
                              <p className={s.polT}>{p.title}</p>
                              <p className={s.polM}>{p.org} · {p.kind} · {p.date} · <a href={p.url} target="_blank" rel="noopener">원문 열기<span className="vh"> (새 창)</span></a></p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </>
                )}
                <p className={s.evAll}>전체 목록은 <Link href="/references">참고문헌</Link> 페이지에 있습니다.</p>
              </section>
            </div>
          </div>

          {/* 이어 읽기 */}
          <section className="section" aria-labelledby="h-rel"><div className="wrap">
            <h2 id="h-rel" className={s.relH}>→ 이어 읽기</h2>
            <ul className={s.rel}>
              {related.map((r) => (
                <li key={r.slug} style={{ ['--c' as string]: `var(--grp-${r.group})` }}>
                  <Link href={`/topics/${r.slug}`}>
                    <span className={s.relNo}>{r.no}</span>
                    <span className={s.relT}>{r.title}</span>
                    <span className={s.relTag}>{r.tagline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div></section>
        </>
      )}

      <div className="wrap"><PrevNext slug={t.slug} /></div>
    </article>
  );
}
