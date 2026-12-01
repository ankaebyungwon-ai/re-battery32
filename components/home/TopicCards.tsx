'use client';
/*
 * TopicCards — 홈 TOPICS: 묶음 거르기 탭 + 펼침 카드 14장
 * - 탭: role=tablist, ←/→/Home/End 로 이동(roving tabindex). 고른 묶음은 주소 ?group= 에 남는다.
 * - 카드: 제목 버튼이 aria-expanded 로 요약을 펼친다. 요약(인용 포함)은 서버에서 만들어 넘긴다.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Group } from '@/data/topics';
import s from './home.module.css';

interface Card { no: string; slug: string; title: string; en: string; group: Group; tagline: string; summary: React.ReactNode }
interface Tab { id: Group | 'all'; label: string }

export default function TopicCards({ cards, tabs }: { cards: Card[]; tabs: Tab[] }) {
  const [cur, setCur] = useState<Tab['id']>('all');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // 처음 열 때 주소의 ?group= 을 읽는다 (정적 페이지라 브라우저에서)
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get('group');
    if (g && tabs.some((t) => t.id === g)) setCur(g as Tab['id']);
  }, [tabs]);

  const choose = (id: Tab['id'], focus = false) => {
    setCur(id);
    const url = new URL(window.location.href);
    if (id === 'all') url.searchParams.delete('group'); else url.searchParams.set('group', id);
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    if (focus) refs.current[tabs.findIndex((t) => t.id === id)]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = tabs.length;
    const to = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    choose(tabs[to].id, true);
  };
  const toggle = (slug: string) => setOpen((o) => { const n = new Set(o); if (n.has(slug)) n.delete(slug); else n.add(slug); return n; });
  const shown = cur === 'all' ? cards : cards.filter((c) => c.group === cur);

  return (
    <>
      <div className={s.tabs} role="tablist" aria-label="묶음으로 거르기">
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`tt-${t.id}`} aria-controls="topic-panel"
            aria-selected={cur === t.id} tabIndex={cur === t.id ? 0 : -1} onClick={() => choose(t.id)} onKeyDown={(e) => onKey(e, i)}
            className={s.tab} style={t.id !== 'all' ? { ['--c' as string]: `var(--grp-${t.id})` } : undefined}>
            {t.label}
          </button>
        ))}
      </div>
      <div id="topic-panel" role="tabpanel" aria-labelledby={`tt-${cur}`}>
        <p className="vh" aria-live="polite">{shown.length}개 주제</p>
        <ul className={s.cards}>
          {shown.map((c) => {
            const isOpen = open.has(c.slug);
            return (
              <li key={c.slug} className={s.card} style={{ ['--c' as string]: `var(--grp-${c.group})` }}>
                <h3 className={s.cardH}>
                  <button type="button" aria-expanded={isOpen} aria-controls={`sum-${c.slug}`} onClick={() => toggle(c.slug)} className={s.cardBtn}>
                    <span className={s.cardNo}>{c.no}</span>
                    <span className={s.cardT}>{c.title}<span className={s.cardEn}>{c.en}</span></span>
                    <span className={s.chev} aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                </h3>
                <p className={s.cardTag}>{c.tagline}</p>
                <div id={`sum-${c.slug}`} hidden={!isOpen} className={s.cardSum}>
                  <p>{c.summary}</p>
                  <p className={s.cardMore}><Link href={`/topics/${c.slug}`}>{c.title} 보고서 읽기 →</Link></p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
