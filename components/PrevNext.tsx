/*
 * PrevNext — 이전 · 다음 주제
 *   variant="mini"  : 페이지 위쪽 작은 버튼 (← 01 · 03 →)
 *   variant="full"  : 페이지 아래쪽 큰 카드 (이전 주제 01 재제조 · 다음 주제 03 재활용)
 * 01 에는 이전이, 14 에는 다음이 없다. 빈 자리는 비워 둔다(레이아웃 유지).
 */
import Link from 'next/link';
import { neighbors } from '@/data/topics';
import s from './PrevNext.module.css';

export default function PrevNext({ slug, variant = 'full' }: { slug: string; variant?: 'mini' | 'full' }) {
  const { prev, next } = neighbors(slug);
  if (variant === 'mini') {
    return (
      <nav aria-label="이웃 주제" className={s.mini}>
        {prev ? <Link href={`/topics/${prev.slug}`} aria-label={`이전 주제 ${prev.no} ${prev.title}`} rel="prev">← {prev.no}</Link> : <span />}
        {next ? <Link href={`/topics/${next.slug}`} aria-label={`다음 주제 ${next.no} ${next.title}`} rel="next">{next.no} →</Link> : <span />}
      </nav>
    );
  }
  return (
    <nav aria-label="이전 · 다음 주제" className={s.full}>
      {prev ? (
        <Link href={`/topics/${prev.slug}`} className={s.card} rel="prev"><small>이전 주제</small><span><span className="mono">{prev.no}</span> {prev.title}</span></Link>
      ) : <span />}
      {next ? (
        <Link href={`/topics/${next.slug}`} className={`${s.card} ${s.right}`} rel="next"><small>다음 주제</small><span><span className="mono">{next.no}</span> {next.title}</span></Link>
      ) : <span />}
    </nav>
  );
}
