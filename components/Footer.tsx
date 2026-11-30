/*
 * Footer — 로고 · 표어, 링크 묶음 5개(PATHWAYS · ENABLING TECH · ASSESSMENT · DESIGN · ARCHIVE),
 * 고지문, 저작 표기
 */
import Link from 'next/link';
import { GROUPS, topicsIn } from '@/data/topics';
import { ARCHIVE, SITE } from '@/data/site';
import Logo from './Logo';
import s from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.top}`}>
        <div className={s.brand}>
          <Link href="/" aria-label={`${SITE.name} 홈`}><Logo /><b>{SITE.name}</b></Link>
          <p className="mono">{SITE.motto}</p>
        </div>
        <nav aria-label="사이트 전체 링크" className={s.cols}>
          {GROUPS.map((g) => (
            <div key={g.id}>
              <p className={s.colhead} style={{ color: `var(--grp-${g.id})` }}>{g.en} <span>{g.range}</span></p>
              <ul>
                {topicsIn(g.id).map((t) => (
                  <li key={t.slug}><Link href={`/topics/${t.slug}`}>{t.no} {t.title}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className={s.colhead}>ARCHIVE</p>
            <ul>
              {ARCHIVE.map((a) => <li key={a.href}><Link href={a.href}>{a.label}</Link></li>)}
            </ul>
          </div>
        </nav>
      </div>
      <div className={`wrap ${s.note}`}>
        <p>학생 과제물 · 비영리 교육 목적입니다. 언급된 기업과 관련이 없으며, 기업명은 사실 서술에만 쓰고 로고는 쓰지 않았습니다.</p>
        <p>일러스트와 도식은 직접 만들었습니다. 수치의 출처는 각 페이지 하단과 참고문헌 페이지에 있으며, 기업 발표 수치는 자체 발표 기준입니다.</p>
        <p className={s.copy}>© {SITE.year} {SITE.name} · {SITE.credit}</p>
      </div>
    </footer>
  );
}
