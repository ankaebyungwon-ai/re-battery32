/*
 * 용어 모음 — 본문의 점선 밑줄 말풍선(Term)과 같은 글 (data/glossary.ts 하나에서 나온다)
 * 한 용어 = 일반적인 뜻 + '이 사이트에서' 가리키는 값(근거 등급 · 문헌 번호) + 자세히 다루는 주제
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import Cite from '@/components/Cite';
import EvidenceTag from '@/components/EvidenceTag';
import PolicyCite from '@/components/PolicyCite';
import { TERMS, TERM_GROUPS } from '@/data/glossary';
import { topicBySlug } from '@/data/topics';
import s from './glossary.module.css';

export const metadata: Metadata = {
  title: '용어 모음',
  description: '잔존용량(SOH) · 블랙매스 · 습식 제련 · 배터리 여권처럼 폐배터리 활용방안을 읽을 때 나오는 용어의 뜻과, 이 사이트에서 그 말이 가리키는 값.',
};

export default function Glossary() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '용어 모음' }]} />
        <h1>용어 {TERMS.length}개</h1>
        <p className="lead">주제 페이지에서 점선 밑줄이 있는 말을 누르면 나오는 풀이를 한곳에 모았습니다. 풀이는 두 부분입니다 — 그 말의 일반적인 뜻, 그리고 <b>이 사이트에서</b> 그 말이 가리키는 값과 근거.</p>
        <p className={s.how}>일반적인 뜻은 조사자가 정리한 사전적 설명입니다. 본문이 문헌으로 정의한 말에만 번호를 달았습니다. ‘이 사이트에서’ 부분에는 근거 등급과 문헌 번호를 함께 적었습니다.</p>
        <nav className={s.jump} aria-label="용어 바로가기">
          {TERM_GROUPS.map((g) => (
            <div key={g.key} className={s.jg}>
              <a className={s.jgT} href={`#g-${g.key}`}>{g.title}</a>
              <ul>
                {TERMS.filter((t) => t.group === g.key).map((t) => <li key={t.id}><a href={`#t-${t.id}`}>{t.term}</a></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div></div>

      {TERM_GROUPS.map((g) => (
        <section key={g.key} id={`g-${g.key}`} className="section" aria-labelledby={`h-g-${g.key}`}><div className="wrap">
          <h2 id={`h-g-${g.key}`}>{g.title} <small className={s.gNote}>{g.note}</small></h2>
          <dl className={s.list}>
            {TERMS.filter((t) => t.group === g.key).map((t) => (
              <div key={t.id} id={`t-${t.id}`} className={s.item}>
                <dt><b>{t.term}</b>{t.aka && <span className={s.aka}>{t.aka}</span>}</dt>
                <dd>
                  <p className={s.short}>{t.short}{t.shortRefs && <Cite ids={t.shortRefs} page="/references" />}</p>
                  {t.site && (
                    <div className={s.site}>
                      <p className={s.siteL}>이 사이트에서</p>
                      <p>
                        {t.site}
                        {t.refs && <Cite ids={t.refs} page="/references" />}
                        {t.policy?.map((p) => <PolicyCite key={p} id={p} page="/references" />)}
                      </p>
                      {t.tier && <EvidenceTag tier={t.tier} />}
                    </div>
                  )}
                  {t.note && <p className={s.note}><EvidenceTag tier="author" /> {t.note}</p>}
                  <p className={s.more}>
                    자세히:{' '}
                    {t.topics.map((slug, i) => {
                      const tp = topicBySlug(slug)!;
                      return <span key={slug}>{i > 0 && ' · '}<Link href={`/topics/${slug}`}>{tp.no} {tp.title}</Link></span>;
                    })}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </div></section>
      ))}
    </>
  );
}
