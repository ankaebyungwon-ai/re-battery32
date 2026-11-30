/* Breadcrumb — 홈 › … › 현재 페이지 (마지막 항목은 링크 없음) */
import Link from 'next/link';
import s from './Breadcrumb.module.css';

export interface Crumb { label: string; href?: string }

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  const all = [{ label: '홈', href: '/' }, ...items];
  return (
    <nav aria-label="현재 위치" className={s.crumb}>
      <ol>
        {all.map((c, i) => (
          <li key={i}>
            {c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
