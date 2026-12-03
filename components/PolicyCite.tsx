/*
 * PolicyCite — 정책 · 법령 자료 인용  <PolicyCite id="P1" />  →  [P1]
 * 같은 페이지 '그 밖의 자료'(#pol-P1)로 이동한다. page="/references" 면 그 페이지의 목록으로. 검사 스크립트가 id 가 POLICY 에 있는지 확인.
 */
import { POLICY } from '@/data/stats';
import s from './Cite.module.css';

export default function PolicyCite({ id, page }: { id: string; page?: string }) {
  const p = POLICY.find((x) => x.id === id);
  const label = p ? `${p.org} (${p.date}) — ${p.title}` : id;
  return (
    <sup className={s.cite}>
      [<a href={`${page ?? ''}#pol-${id}`} title={label} aria-label={`정책 자료 ${id}: ${label}`}>{id}</a>]
    </sup>
  );
}
