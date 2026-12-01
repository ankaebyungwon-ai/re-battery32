import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';
import RefList from '@/components/RefList';
import { REFERENCES, REF_CATEGORIES, SET_ASIDE } from '@/data/references';
import { POLICY_SET_ASIDE } from '@/data/stats';

export const metadata: Metadata = { title: '참고문헌', description: 'DOI · PMID · KCI로 하나씩 확인한 참고문헌 목록.' };

export default function References() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '참고문헌' }]} />
        <h1>검증된 문헌 {REFERENCES.length}편</h1>
        <p className="lead">DOI · PMID · PMCID 또는 KCI 등재번호를 하나씩 조회해 서지사항을 대조했습니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <p className="lead">{REF_CATEGORIES.map((c) => `${c.key} ${REFERENCES.filter((r) => r.category === c.key).length}편`).join(' · ')}</p>
        <div className="kicker"><Pending step={8}>정책 자료 표 · 검증 방법과 한계 · 분류 바로가기</Pending></div>
      </div></div>
      {REF_CATEGORIES.map((c) => (
        <section key={c.key} id={c.anchor} className="section" aria-labelledby={`h-${c.anchor}`}><div className="wrap">
          <h2 id={`h-${c.anchor}`}>{c.key}</h2>
          <RefList ids={REFERENCES.filter((r) => r.category === c.key).map((r) => r.id)} showTopics />
        </div></section>
      ))}
      <section className="section" aria-labelledby="h-aside"><div className="wrap">
        <h2 id="h-aside">링크가 열리지 않아 따로 뺀 자료</h2>
        <p className="lead">2026년 11월 30일에 주소를 열어 봤을 때 열리지 않은 자료입니다. 본문에서는 인용하지 않고, 대신 열리는 곳이 있으면 함께 적었습니다.</p>
        <ul className="kicker">
          {SET_ASIDE.map((x) => (
            <li key={x.oldId}>
              <b>{x.title}</b> — {x.authors} · {x.venue} ({x.year})<br />
              <small>{x.reason}{x.alt && <> · <a href={x.alt} target="_blank" rel="noopener">{x.altLabel}</a></>}</small>
            </li>
          ))}
          {POLICY_SET_ASIDE.map((p) => (
            <li key={p.id}><b>{p.org} ({p.date}) {p.title}</b><br /><small>{p.reason}</small></li>
          ))}
        </ul>
      </div></section>
    </>
  );
}
