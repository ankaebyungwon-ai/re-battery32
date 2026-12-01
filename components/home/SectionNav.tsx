'use client';
/*
 * SectionNav — 홈 아래에 떠 있는 섹션 바로가기. 지금 보고 있는 섹션에 aria-current.
 */
import { useEffect, useState } from 'react';
import s from './home.module.css';

export default function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [cur, setCur] = useState(items[0].id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((ents) => {
      const vis = ents.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setCur(vis[0].target.id);
    }, { rootMargin: '-40% 0px -55% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className={s.snav} aria-label="홈 섹션">
      <ol>
        {items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} aria-current={cur === i.id ? 'location' : undefined}>{i.label}</a></li>
        ))}
      </ol>
    </nav>
  );
}
