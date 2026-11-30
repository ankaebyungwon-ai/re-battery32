/*
 * TopicIndex — 네 묶음 × 14개 주제 링크
 * 헤더 패널과 푸터에서 함께 쓴다. 제목 태그를 쓰지 않아 페이지 제목 순서를 흐리지 않는다.
 */
import Link from 'next/link';
import { GROUPS, topicsIn } from '@/data/topics';
import s from './TopicIndex.module.css';

export default function TopicIndex({ current }: { current?: string }) {
  return (
    <div className={s.index}>
      <p className={s.title}>폐배터리 활용방안 14개 주제</p>
      <div className={s.groups}>
        {GROUPS.map((g) => (
          <div key={g.id} className={s.group} style={{ ['--c' as string]: `var(--grp-${g.id})` }}>
            <p className={s.ghead}>
              <span className={s.letter}>{g.letter}</span> {g.ko} <span className="mono">{g.range}</span>
            </p>
            <ul>
              {topicsIn(g.id).map((t) => (
                <li key={t.slug}>
                  <Link href={`/topics/${t.slug}`} aria-current={current === t.slug ? 'page' : undefined}>
                    <span className="mono">{t.no}</span> {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
