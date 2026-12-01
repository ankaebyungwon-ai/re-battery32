'use client';
/*
 * TopicToc — '이 페이지' 목차. 번호 달린 앵커 목록.
 * 넓은 화면에서는 본문 옆에 따라다니고(sticky), 지금 읽는 섹션에 aria-current.
 */
import { useEffect, useState } from 'react';
import s from './TopicToc.module.css';

export default function TopicToc({ items }: { items: { id: string; title: string }[] }) {
  const [cur, setCur] = useState<string | null>(null);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((ents) => {
      const vis = ents.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setCur(vis[0].target.id);
    }, { rootMargin: '-20% 0px -70% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className={s.toc} aria-labelledby="toc-h">
      <p id="toc-h" className={s.h}>이 페이지</p>
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={cur === it.id ? 'location' : undefined}>
              <span className={s.n}>{i + 1}</span>{it.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
