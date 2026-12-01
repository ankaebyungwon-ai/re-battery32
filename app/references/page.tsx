/*
 * 참고문헌 — 사이트 전체 문헌 목록 (번호는 어느 페이지에서나 같음)
 * 분류별 수와 합계는 코드가 센다. 합계가 전체와 다르면 검사 스크립트가 빌드를 멈춘다.
 */
import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import EvidenceTag from '@/components/EvidenceTag';
import RefList from '@/components/RefList';
import { REFERENCES, REF_CATEGORIES, SET_ASIDE } from '@/data/references';
import { POLICY, POLICY_SET_ASIDE } from '@/data/stats';
import s from './references.module.css';

export const metadata: Metadata = {
  title: '참고문헌',
  description: 'DOI · PMID · KCI 등재번호로 하나씩 확인한 폐배터리 활용방안 참고문헌 목록과 정책 · 기업 자료, 검증 방법과 한계.',
};

const count = (k: string) => REFERENCES.filter((r) => r.category === k).length;
const CAT_NOTE: Record<string, string> = {
  '해외': '외국 학술지 논문 · 리뷰',
  '국내': '국내 학술지 · 국내 연구진',
  '재사용·재제조': '두 번째 삶 · 상태 진단 · 해체',
  '이론적 대안·실현 가능성': '실험실 단계의 새 공정 · 경제성',
};
const POLICY_KIND: Record<string, 'policy' | 'company'> = { '기업 발표': 'company' };

export default function References() {
  const withId = (k: 'doi' | 'pmid' | 'kci' | 'arxiv') => REFERENCES.filter((r) => r[k]).length;
  const added = REFERENCES.filter((r) => r.addedIn).length;
  const preprints = REFERENCES.filter((r) => r.arxiv);
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '참고문헌' }]} />
        <h1>검증된 문헌 {REFERENCES.length}편</h1>
        <p className="lead">DOI · PMID · PMCID 또는 KCI 등재번호를 하나씩 조회해 서지사항을 대조했습니다. 번호는 사이트 전체에서 하나라, 주제 페이지의 [42]와 이 페이지의 [42]는 같은 문헌입니다.</p>
        <nav className={s.jump} aria-label="분류 바로가기">
          <ul>
            {REF_CATEGORIES.map((c) => (
              <li key={c.key}><a href={`#${c.anchor}`}><b>{c.key}</b> <span className="mono">{count(c.key)}</span><small>{CAT_NOTE[c.key]}</small></a></li>
            ))}
          </ul>
          <p className={s.sum}>합계 <span className="mono">{REF_CATEGORIES.map((c) => count(c.key)).join(' + ')} = {REF_CATEGORIES.reduce((a, c) => a + count(c.key), 0)}</span>편 · 그 밖의 자료 <a href="#policy">{POLICY.length}건</a> · <a href="#method">검증 방법과 한계</a></p>
        </nav>
      </div></div>

      {REF_CATEGORIES.map((c) => (
        <section key={c.key} id={c.anchor} className="section" aria-labelledby={`h-${c.anchor}`}><div className="wrap">
          <h2 id={`h-${c.anchor}`}>{c.key} <span className={`mono ${s.n}`}>{count(c.key)}편</span></h2>
          <RefList ids={REFERENCES.filter((r) => r.category === c.key).map((r) => r.id)} showTopics />
        </div></section>
      ))}

      <section id="policy" className="section" aria-labelledby="h-policy"><div className="wrap">
        <h2 id="h-policy">정책 자료 · 그 밖의 자료</h2>
        <p className="lead">학술 문헌이 아닌 자료입니다. 본문에서는 [P1]처럼 글자가 붙은 번호로 인용합니다.</p>
        <div className={`kicker ${s.tablewrap}`} role="region" aria-labelledby="h-policy" tabIndex={0}>
          <table className={s.table}>
            <thead><tr><th scope="col">번호</th><th scope="col">구분</th><th scope="col">내용</th><th scope="col">출처 성격</th></tr></thead>
            <tbody>
              {POLICY.map((p) => (
                <tr key={p.id} id={`pol-${p.id}`}>
                  <th scope="row" className="mono">{p.id}</th>
                  <td>{p.kind}</td>
                  <td><a href={p.url} target="_blank" rel="noopener">{p.title}<span className="vh"> (새 창)</span></a><br /><small>{p.org} · {p.date}</small></td>
                  <td><EvidenceTag tier={POLICY_KIND[p.kind] ?? 'policy'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></section>

      <section id="method" className="section" aria-labelledby="h-method"><div className="wrap">
        <h2 id="h-method">검증 방법과 한계</h2>
        <div className={s.method}>
          <div>
            <h3>어떻게 확인했나</h3>
            <ul>
              <li>DOI가 있는 {withId('doi')}편은 Crossref 등록 정보와 제목 · 학술지 · 권 · 쪽을 대조했습니다. Crossref에 없는 국내 DOI는 doi.org에서 해석되는지 확인했습니다.</li>
              <li>PMID가 있는 {withId('pmid')}편은 PubMed에서 PMID와 DOI가 같은 논문을 가리키는지 확인했습니다.</li>
              <li>KCI 등재번호가 있는 {withId('kci')}편은 KCI 논문 페이지의 서지 정보와 대조했습니다.</li>
              <li>기존 사이트에서 옮긴 문헌 가운데 식별자가 다른 논문을 가리키는 경우는 없었고, 서지 표기는 40곳을 고쳤습니다. 이번 개편에서 {added}편을 더했습니다.</li>
              <li>본문의 숫자는 인용한 논문의 초록 · 하이라이트 · 본문과 하나씩 대조했고, 같은 숫자를 찾지 못하면 지웠습니다.</li>
            </ul>
          </div>
          <div>
            <h3>한계</h3>
            <ul>
              <li>모든 논문의 본문 전체를 읽지는 못했습니다. 초록과 요약만 읽은 문헌은 그 수준에서 확인되는 내용만 적었습니다.</li>
              <li>기업 수치(회수율 95% 이상, CO₂ 최대 70% 절감)는 회사가 스스로 밝힌 값입니다. 외부 검증을 거치지 않았기 때문에 <EvidenceTag tier="company" /> 표시를 붙였습니다.</li>
              {preprints.map((r) => <li key={r.id}>[{r.id}]은 동료심사 전 프리프린트(arXiv)입니다.</li>)}
              <li>법률 내용은 법률 해설(P1)과 EU 규정 요약(P3)을 기준으로 했습니다. 하위 법령이 정해지면 달라질 수 있습니다.</li>
              <li>문헌 주석에 저자 표기 차이, 한국어 제목을 확인하지 못한 경우처럼 남은 문제를 그대로 적었습니다.</li>
            </ul>
          </div>
        </div>
      </div></section>

      <section id="aside" className="section" aria-labelledby="h-aside"><div className="wrap">
        <h2 id="h-aside">링크가 열리지 않아 따로 뺀 자료</h2>
        <p className="lead">2026년 11월 30일에 주소를 열어 봤을 때 열리지 않은 자료입니다. 본문에서는 인용하지 않고, 대신 열리는 곳이 있으면 함께 적었습니다.</p>
        <ul className={`kicker ${s.aside}`}>
          {SET_ASIDE.map((x) => (
            <li key={x.oldId}>
              <b>{x.title}</b> — {x.authors} · {x.venue} ({x.year})<br />
              <small>{x.reason}{x.alt && <> · <a href={x.alt} target="_blank" rel="noopener">{x.altLabel}<span className="vh"> (새 창)</span></a></>}</small>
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
