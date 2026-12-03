/*
 * Term — 본문의 전문 용어. 점선 밑줄을 누르면 한두 문장 풀이가 뜬다.
 *   <Term id="soh">잔존용량</Term>
 * 풀이 글은 data/glossary.ts 에 하나만 두고, 용어 모음(/glossary)과 같은 글을 쓴다.
 * 이 파일은 서버에서 글을 찾아 넘기기만 한다 — 용어 목록 전체가 브라우저로 가지 않게.
 */
import { termById } from '@/data/glossary';
import { TIER_LABEL } from '@/data/stats';
import TermTip from './TermTip';

export default function Term({ id, children }: { id: string; children: React.ReactNode }) {
  const t = termById(id);
  if (!t) throw new Error(`용어 없음: ${id}`);
  return (
    <TermTip
      id={t.id} term={t.term} aka={t.aka} short={t.short} site={t.site}
      tier={t.tier} tierLabel={t.tier ? TIER_LABEL[t.tier] : undefined}
      refs={t.refs} policy={t.policy} note={t.note} shortRefs={t.shortRefs}
    >
      {children}
    </TermTip>
  );
}
