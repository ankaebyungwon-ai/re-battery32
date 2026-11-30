import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';

export const metadata: Metadata = { title: '참고문헌', description: 'DOI · PMID · KCI로 하나씩 확인한 참고문헌 목록.' };

export default function References() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '참고문헌' }]} />
        <h1>검증된 문헌</h1>
        <p className="lead">DOI · PMID · PMCID 또는 KCI 등재번호를 하나씩 조회해 서지사항을 대조했습니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <Pending step={2}>기존 91편을 옮기고 DOI가 실제로 열리는지 확인 · 문헌 추가 · 순서 재정리 (8단계에서 화면 완성)</Pending>
      </div></div>
    </>
  );
}
