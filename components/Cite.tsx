/*
 * Cite — 본문 인용 번호
 *   <Cite id={42} />        → [42]
 *   <Cite ids={[42, 43]} /> → [42, 43]
 *   <Cite id={42} page="/references" /> → 다른 페이지의 근거 목록으로 (홈처럼 목록이 없는 페이지)
 * 누르면 같은 페이지의 근거 목록(#ref-42)으로 이동하고, 그 항목이 :target 으로 강조된다.
 * 마우스를 올리면 저자 · 연도가 보인다(title). 검사 스크립트가 이 표기를 읽어 번호를 확인한다.
 */
import { refById } from '@/data/references';
import s from './Cite.module.css';

type Props = ({ id: number; ids?: never } | { ids: number[]; id?: never }) & { page?: string };

export default function Cite(props: Props) {
  const list = props.ids ?? [props.id!];
  return (
    <sup className={s.cite}>
      [
      {list.map((n, i) => {
        const r = refById(n);
        const label = r ? `${r.authors} (${r.year}) — ${r.title}` : `문헌 ${n}`;
        return (
          <span key={n}>
            {i > 0 && ', '}
            <a href={`${props.page ?? ''}#ref-${n}`} title={label} aria-label={`참고문헌 ${n}: ${label}`}>{n}</a>
          </span>
        );
      })}
      ]
    </sup>
  );
}
