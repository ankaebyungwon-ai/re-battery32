/*
 * 홈 — 4단계에서 여섯 섹션을 채운다.
 * INTRO · ANATOMY · LAYERS · TOPICS · WHY NOW · ARCHIVE (섹션 id는 지금 정해 둔다)
 */
import Link from 'next/link';
import Pending from '@/components/Pending';

const SECTIONS = [
  { id: 's-intro',   label: 'INTRO',   what: '배경 영상(일시정지 버튼), 생애 6단계 링크, 잔존용량 눈금, 숫자 2개' },
  { id: 's-anatomy', label: 'ANATOMY', what: '배터리팩 부위 4곳(셀 · 모듈 · BMS · 트레이) 선택과 해부도 링크' },
  { id: 's-layers',  label: 'LAYERS',  what: '네 묶음(처리 경로 · 지원 기술 · 평가 · 설계) 설명과 주제 링크' },
  { id: 's-topics',  label: 'TOPICS',  what: '거르기 탭 + 펼침 카드 14장' },
  { id: 's-why',     label: 'WHY NOW', what: '출처 달린 숫자 4개와 2023 vs 2030 비교 그림' },
  { id: 's-report',  label: 'ARCHIVE', what: '주제 한눈에 · 사이트 소개 · 참고문헌 · 실험실 목록형 링크' },
];

export default function Home() {
  return (
    <>
      <section id="s-intro" className="pagehead">
        <div className="wrap">
          <p className="label">폐배터리 활용방안 · 학생 연구</p>
          <h1>버려진 배터리를 다시 자원으로</h1>
          <p className="lead">재제조부터 분해를 고려한 설계까지, 다 쓴 배터리가 갈 수 있는 열네 가지 길을 정리합니다.</p>
          <p style={{ marginTop: 20 }}><Link href="/topics">14개 주제 한눈에 →</Link></p>
        </div>
      </section>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id === 's-intro' ? undefined : s.id} className="section" aria-label={s.label}>
          <div className="wrap">
            <Pending step={4}><span className="mono">{s.label}</span> · {s.what}</Pending>
          </div>
        </section>
      ))}
    </>
  );
}
