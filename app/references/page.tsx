import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';
import { REFERENCES, REF_CATEGORIES } from '@/data/references';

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
        <div className="kicker"><Pending step={8}>분류별 목록 · 식별자 링크 · 인용한 주제 · 정책 자료 표 · 검증 방법과 한계</Pending></div>
      </div></div>
    </>
  );
}
