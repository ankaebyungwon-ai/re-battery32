'use client';
/*
 * Header — 상단 고정 헤더
 * - 메뉴 7개 (data/site.ts 의 NAV 순서 그대로)
 * - '14개 주제' 버튼: 주제 목록 패널을 펼친다. 패널은 제목(h2) 없이 목록만 →
 *   어느 페이지든 첫 제목은 본문의 h1
 * - 1000px 미만: '메뉴' 버튼 하나로 메뉴와 주제 목록을 함께 펼친다
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAV, SITE } from '@/data/site';
import { topicBySlug } from '@/data/topics';
import TopicIndex from './TopicIndex';
import Logo from './Logo';
import s from './Header.module.css';

export default function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false);     // 좁은 화면 메뉴
  const [topics, setTopics] = useState(false); // 주제 목록 패널
  const ref = useRef<HTMLElement>(null);

  // 페이지를 옮기면 닫기
  useEffect(() => { setMenu(false); setTopics(false); }, [path]);

  // Esc · 바깥 클릭으로 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setTopics(false); } };
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setMenu(false); setTopics(false); } };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, []);

  // 지금 보고 있는 주제의 묶음 → 그 묶음 메뉴에 표시
  const slug = path.startsWith('/topics/') ? path.split('/')[2] : '';
  const currentGroup = slug ? topicBySlug(slug)?.group : undefined;
  const isCurrent = (item: (typeof NAV)[number]) => {
    if ('group' in item) return item.group === currentGroup || (item.group === 'evaluation' && currentGroup === 'design');
    return path === item.href || path.startsWith(item.href + '/');
  };

  return (
    <header className={`${s.header} ${menu ? s.headerOpen : ''}`} ref={ref}>
      <div className={`wrap ${s.row}`}>
        <Link href="/" className={s.brand} aria-label={`${SITE.name} 홈`}>
          <Logo />
          <span>
            <b>{SITE.name}</b>
            <small>{SITE.sub}</small>
          </span>
        </Link>

        <button
          type="button"
          className={s.topicsBtn}
          aria-expanded={topics}
          aria-controls="topic-index"
          onClick={() => setTopics((v) => !v)}
        >
          14개 주제 <span aria-hidden="true">{topics ? '▴' : '▾'}</span>
        </button>

        <button
          type="button"
          className={s.menuBtn}
          aria-expanded={menu}
          aria-controls="site-nav topic-index"
          onClick={() => setMenu((v) => !v)}
        >
          {menu ? '닫기' : '메뉴'}
        </button>

        <nav id="site-nav" aria-label="주 메뉴" className={`${s.nav} ${menu ? s.open : ''}`}>
          <ul>
            {NAV.map((item) => {
              const cur = isCurrent(item);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={cur ? ('group' in item ? 'true' : 'page') : undefined}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div id="topic-index" className={`${s.panel} ${topics || menu ? s.panelOpen : ''}`}>
        <div className="wrap">
          <TopicIndex current={slug} />
        </div>
      </div>
    </header>
  );
}
