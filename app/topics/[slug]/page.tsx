/*
 * 주제 상세 — 14쪽이 같은 틀 (5단계에서 02 재사용부터 채움)
 * 빵부스러기 · 위 이전/다음 · 히어로 · [요약 숫자 3개 · 목차 · 본문 · 근거 · 이어 읽기] · 아래 이전/다음
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';
import { TOPICS, groupOf, neighbors, topicBySlug } from '@/data/topics';
import s from './topic.module.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;   // 14개 말고는 404
export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = topicBySlug((await params).slug);
  return t ? { title: `${t.no}. ${t.title}`, description: `${t.title} — ${t.tagline}` } : {};
}

export default async function TopicPage({ params }: Props) {
  const t = topicBySlug((await params).slug);
  if (!t) notFound();
  const g = groupOf(t.group);
  const { prev, next } = neighbors(t.slug);

  return (
    <article style={{ ['--c' as string]: `var(--grp-${g.id})` }}>
      <div className="pagehead"><div className="wrap">
        <div className={s.toprow}>
          <Breadcrumb items={[{ label: '주제 한눈에', href: '/topics' }, { label: g.ko, href: `/topics#${g.id}` }, { label: `${t.no} ${t.title}` }]} />
          <nav aria-label="이웃 주제" className={s.mini}>
            {prev ? <Link href={`/topics/${prev.slug}`} aria-label={`이전 주제 ${prev.no} ${prev.title}`}>← {prev.no}</Link> : <span />}
            {next ? <Link href={`/topics/${next.slug}`} aria-label={`다음 주제 ${next.no} ${next.title}`}>{next.no} →</Link> : <span />}
          </nav>
        </div>
        <p className={s.eyebrow}><span className="mono">{t.no}</span> {g.ko} <span className={s.en}>{t.en}</span></p>
        <h1>{t.title}</h1>
        <p className="lead">{t.tagline}</p>
      </div></div>

      <div className="section"><div className="wrap">
        <Pending step={5}>요약 숫자 3개와 근거 등급 · 이 페이지 목차 · 본문 5–6섹션(그림 · 표 · 그래프) · 이 페이지의 근거 · 이어 읽기</Pending>
      </div></div>

      <nav aria-label="이전 · 다음 주제" className={`wrap ${s.prevnext}`}>
        {prev ? (
          <Link href={`/topics/${prev.slug}`} className={s.pn}><small>이전 주제</small><span><span className="mono">{prev.no}</span> {prev.title}</span></Link>
        ) : <span />}
        {next ? (
          <Link href={`/topics/${next.slug}`} className={`${s.pn} ${s.right}`}><small>다음 주제</small><span><span className="mono">{next.no}</span> {next.title}</span></Link>
        ) : <span />}
      </nav>
    </article>
  );
}
