/*
 * RefItem / RefList — 참고문헌 한 항목과 목록 (주제 페이지 '이 페이지의 근거', 참고문헌 페이지에서 함께 씀)
 *
 * [번호]  제목
 *         저자 · 학술지 권(호): 쪽 (연도) · 소속
 *         doi:… · PMID … · KCI ART… · arXiv …      ← 링크는 새 창
 *         주석 (있을 때만)
 * 각 항목에 id="ref-번호" → <Cite> 가 여기로 이동하고 :target 으로 강조된다.
 */
import Link from 'next/link';
import { REFERENCES, doiUrl, type Reference } from '@/data/references';
import { TOPICS } from '@/data/topics';
import s from './RefList.module.css';

const kciUrl = (id: string) => `https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=${id}`;

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}<span className="vh"> (새 창)</span></a>;
}

export function RefItem({ r, showTopics }: { r: Reference; showTopics?: boolean }) {
  return (
    <li id={`ref-${r.id}`} className={s.item}>
      <span className={s.no}>[{r.id}]</span>
      <div>
        <p className={s.title}>{r.title}</p>
        <p className={s.meta}>
          {r.authors} · {r.venue} ({r.year}){r.affiliation ? ` · ${r.affiliation}` : ''}
        </p>
        <p className={s.ids}>
          {r.doi && <Ext href={doiUrl(r.doi)}>doi:{r.doi}</Ext>}
          {r.pmid && <Ext href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`}>PMID {r.pmid}</Ext>}
          {r.kci && <Ext href={kciUrl(r.kci)}>KCI {r.kci}</Ext>}
          {r.arxiv && <Ext href={`https://arxiv.org/abs/${r.arxiv}`}>arXiv:{r.arxiv}</Ext>}
          {r.addedIn && <span className={s.added}>{r.addedIn.slice(0, 4)} 개편 때 추가</span>}
        </p>
        {r.note && <p className={s.note}>{r.note}</p>}
        {showTopics && r.topics.length > 0 && (
          <p className={s.topics}>인용한 주제{' '}
            {[...r.topics].sort().map((no, i) => { const t = TOPICS.find((x) => x.no === no)!; return (
              <span key={no}>{i > 0 && ' · '}<Link href={`/topics/${t.slug}#ref-${r.id}`}>{no} {t.title}</Link></span>
            ); })}
          </p>
        )}
      </div>
    </li>
  );
}

/* ids 를 주면 그 문헌만, 아니면 전체 */
export default function RefList({ ids, showTopics }: { ids?: number[]; showTopics?: boolean }) {
  const list = ids ? REFERENCES.filter((r) => ids.includes(r.id)) : REFERENCES;
  return <ol className={s.list}>{list.map((r) => <RefItem key={r.id} r={r} showTopics={showTopics} />)}</ol>;
}
