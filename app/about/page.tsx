/*
 * 사이트 소개 — 왜 16개의 주제인가
 * 숫자는 모두 데이터에서 센다(문헌 수 · 주제 수 · 개편 현황 · 바로잡은 기록 수).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { TierLegend } from '@/components/EvidenceTag';
import { GROUPS, TOPICS, topicsIn } from '@/data/topics';
import { REFERENCES, REF_CATEGORIES } from '@/data/references';
import { POLICY } from '@/data/stats';
import { CONTENT } from '@/content/topics';
import { CORRECTIONS } from '@/data/corrections';
import s from './about.module.css';

export const metadata: Metadata = {
  title: '사이트 소개',
  description: '왜 16개의 주제인지, 이 사이트를 읽는 법, 근거를 다루는 원칙과 바로잡은 기록, 만든 방법과 고지.',
};

const SWATCH = [
  { v: '--grp-paths', name: 'A 처리 경로', from: '황산니켈 결정의 에메랄드' },
  { v: '--grp-support', name: 'B 지원 기술', from: '딥 블루' },
  { v: '--grp-evaluation', name: 'C 평가', from: '황산코발트 결정의 로즈' },
  { v: '--grp-design', name: 'D 설계', from: '크라프트 종이 상자' },
  { v: '--hv', name: '주황', from: '고전압 배선 관례 — 배선과 "선택됨" 표시에만' },
];

export default function About() {
  const done = TOPICS.filter((t) => CONTENT[t.slug]).length;
  const left = TOPICS.filter((t) => !CONTENT[t.slug]).map((t) => t.no);
  const kr = REFERENCES.filter((r) => r.category === '국내').length;
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '사이트 소개' }]} />
        <h1>왜 16개의 주제인가</h1>
        <p className="lead">폐배터리 활용방안은 리사이클링 공정 하나로 끝나지 않습니다. 무엇을 할지, 무엇이 있어야 하는지, 좋은지 어떻게 판단하는지, 처음부터 어떻게 만들지 — 네 가지 질문으로 나눠 열네 개의 주제를 골랐고, 2026년 12월에 배터리를 모아 옮기는 일(11)과 그 규칙(15)을 더했습니다.</p>
        <nav className={s.toc} aria-label="이 페이지 차례">
          <ol>
            <li><a href="#summary">숫자로 본 이 사이트</a></li>
            <li><a href="#questions">네 개의 질문</a></li>
            <li><a href="#how-to-read">이 사이트를 읽는 법</a></li>
            <li><a href="#principles">근거를 다루는 원칙과 바로잡은 기록</a></li>
            <li><a href="#making">만든 방법과 개편 현황</a></li>
            <li><a href="#colors">색과 그림에 관하여 · 고지</a></li>
          </ol>
        </nav>
      </div></div>

      <section id="summary" className="section" aria-labelledby="h-summary"><div className="wrap">
        <h2 id="h-summary">숫자로 본 이 사이트</h2>
        <dl className={s.nums}>
          <div><dt>주제</dt><dd className="mono">{TOPICS.length}</dd><p>네 묶음 · 같은 틀의 페이지</p></div>
          <div><dt>검증된 학술 문헌</dt><dd className="mono">{REFERENCES.length}</dd><p>{REF_CATEGORIES.map((c) => `${c.key} ${REFERENCES.filter((r) => r.category === c.key).length}`).join(' · ')}</p></div>
          <div><dt>국내 문헌</dt><dd className="mono">{kr}</dd><p>KCI 등재 논문 포함</p></div>
          <div><dt>그 밖의 자료</dt><dd className="mono">{POLICY.length}</dd><p>법률 해설 · EU 규정 요약 · 기업 발표</p></div>
          <div><dt>바로잡은 기록</dt><dd className="mono">{CORRECTIONS.length}</dd><p>날짜 · 페이지 · 이유와 함께 아래에</p></div>
        </dl>
      </div></section>

      <section id="questions" className="section" aria-labelledby="h-questions"><div className="wrap">
        <h2 id="h-questions">네 개의 질문</h2>
        <p className="lead">배터리 한 대가 차에서 내려온 뒤를 따라가면 질문이 네 번 바뀝니다. 질문마다 묶음 하나를 두었습니다.</p>
        <ol className={s.groups}>
          {GROUPS.map((g) => (
            <li key={g.id} style={{ ['--c' as string]: `var(--grp-${g.id})` }}>
              <p className={s.gHead}><span className={s.gLetter}>{g.letter}</span> <span className="mono">{g.en} · {g.range}</span></p>
              <h3><Link href={`/topics#${g.id}`}>{g.ko}</Link> — {g.question}</h3>
              <p className={s.gTopics}>{topicsIn(g.id).map((t, i) => <span key={t.slug}>{i > 0 && ' · '}<Link href={`/topics/${t.slug}`}>{t.no} {t.title}</Link></span>)}</p>
            </li>
          ))}
        </ol>
      </div></section>

      <section id="how-to-read" className="section" aria-labelledby="h-read"><div className="wrap">
        <h2 id="h-read">이 사이트를 읽는 법</h2>
        <div className={s.read}>
          <ol className={s.steps}>
            <li><b>처음이라면</b> 홈의 순환 일곱 단계나 <Link href="/anatomy">해부도</Link>에서 시작하세요. 배터리팩의 어느 부위가 어느 주제로 이어지는지 보입니다.</li>
            <li><b>주제 페이지</b>는 모두 같은 틀입니다. 숫자 세 개로 요약하고, 결론을 제목으로 단 섹션 5–6개가 그림 한 개씩과 함께 이어지고, 끝에 <b>이 페이지의 한계</b>(다루지 않은 것 · 줄인 것 · 가정)와 근거 목록이 붙습니다.</li>
            <li><b>점선 밑줄</b>이 있는 말은 누르면 풀이가 나옵니다. 풀이는 일반적인 뜻과 이 사이트에서 가리키는 값으로 나뉘고, <Link href="/glossary">용어 모음</Link>에서 한꺼번에 볼 수 있습니다.</li>
            <li><b>[42] 같은 번호</b>를 누르면 그 페이지 아래 근거 목록으로 갑니다. 번호는 사이트 전체에서 같아서 <Link href="/references">참고문헌</Link>의 [42]와 같은 문헌입니다. [P1]처럼 글자가 붙은 번호는 법률 해설 · 기업 발표 같은 그 밖의 자료입니다.</li>
            <li><b>&lsquo;개념 그림&rsquo;</b> 표시가 있는 그림은 실제 측정값이 아니라 원리를 보여 주려고 그린 것입니다.</li>
          </ol>
          <div>
            <p className={s.legendHead}>숫자 옆의 근거 등급</p>
            <TierLegend />
          </div>
        </div>
      </div></section>

      <section id="principles" className="section" aria-labelledby="h-principles"><div className="wrap">
        <h2 id="h-principles">근거를 다루는 원칙과 바로잡은 기록</h2>
        <ul className={s.rules}>
          <li>본문의 숫자에는 모두 출처 번호가 있거나 &lsquo;조사자 판단&rsquo; 표시가 있습니다. 둘 다 없으면 숫자를 쓰지 않습니다.</li>
          <li>문헌 번호 · 제목 · 저자는 식별자(DOI · PMID · KCI)로 확인한 것만 씁니다. 기억이나 다른 글에서 옮겨 적지 않습니다.</li>
          <li>기업이 스스로 밝힌 수치는 바로 옆에 &lsquo;기업 발표&rsquo;라고 적습니다. 정책 내용에는 기준 시점을 붙입니다.</li>
          <li>원문에서 확인되지 않은 숫자는 지우고, 고친 내용은 아래 표에 한 줄씩 남깁니다.</li>
          <li>빌드 전 검사가 문헌 번호 · DOI 형식 · 본문 인용 · 분류별 합계를 확인하고, 하나라도 틀리면 사이트를 만들지 않습니다.</li>
        </ul>
        <h3 className={s.corrHead} id="corrections">바로잡은 기록</h3>
        <div className={s.tablewrap} role="region" aria-labelledby="corrections" tabIndex={0}>
          <table className={s.table}>
            <thead><tr><th scope="col">날짜</th><th scope="col">페이지</th><th scope="col">무엇을</th><th scope="col">왜</th></tr></thead>
            <tbody>
              {CORRECTIONS.map((c, i) => (
                <tr key={i}>
                  <td className="mono">{c.date}</td>
                  <td>{c.href ? <Link href={c.href}>{c.page}</Link> : c.page}</td>
                  <td>{c.what}</td>
                  <td>{c.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></section>

      <section id="making" className="section" aria-labelledby="h-making"><div className="wrap">
        <h2 id="h-making">만든 방법과 개편 현황</h2>
        <p className={s.progress}>주제 페이지 개편 <b className="mono">{done} / {TOPICS.length}</b> 완료{left.length > 0 ? <> · 남은 번호 <span className="mono">{left.join(' · ')}</span></> : <> · 남은 번호 없음</>}</p>
        <div className={s.bar} aria-hidden="true"><span style={{ width: `${(done / TOPICS.length) * 100}%` }} /></div>
        <ul className={s.rules}>
          <li>기존 사이트(RE:CELL 14)의 구조와 주제를 바탕으로 처음부터 다시 썼습니다. 내용은 옮겨 적지 않고 문헌을 다시 찾아 보강했고, 그림과 표로 정리했습니다.</li>
          <li>모든 페이지는 빌드할 때 미리 만들어 둡니다(정적 생성). 서버 · 데이터베이스 · 로그인 · 추적기 · 쿠키가 없습니다.</li>
          <li>글꼴(Pretendard · IBM Plex Mono)과 3D 표시 라이브러리(three.js)는 사이트 안에 담아 외부 서버에 기대지 않습니다.</li>
          <li>실험실의 <Link href="/lab/virtual-esp32">LAB 02 가상 ESP32 실험대</Link>는 따로 만든 실습 사이트를 옮겨 오고 디자인만 이 사이트에 맞췄습니다.</li>
          <li><Link href="/lab/boards">LAB 03 보드 작업대</Link>는 Robotics Lab(보드 8종 3D 실습)의 구성을 참고해 새로 만들었습니다. 보드 모델은 사진이나 3D 파일 없이 코드로 그렸고, 미션은 이 사이트의 BMS 주제에 맞췄습니다.</li>
        </ul>
      </div></section>

      <section id="colors" className="section" aria-labelledby="h-colors"><div className="wrap">
        <h2 id="h-colors">색과 그림에 관하여</h2>
        <p className="lead">흰 바탕에 검정에 가까운 글자가 기본이고, 짙은 파랑은 링크에만 씁니다. 묶음색 네 가지는 실제 물질의 색(황산니켈 · 황산코발트 결정, 크라프트 종이 등)에서 가져왔고, 번호 · 태그 · 선에만 씁니다.</p>
        <ul className={s.swatches}>
          {SWATCH.map((c) => (
            <li key={c.v}><span className={s.chip} style={{ background: `var(${c.v})` }} aria-hidden="true" /><b>{c.name}</b><small>{c.from}</small></li>
          ))}
        </ul>
        <p className="kicker">그림과 도해는 모두 코드(SVG)로 직접 그렸습니다. 홈의 순환 애니메이션은 실제 해체 · 파쇄 · 제련 설비 사진을 참고해 그렸고, AI로 만든 이미지와 기업 로고는 쓰지 않았습니다. 배터리팩 그림은 특정 제조사 제품이 아닌 예시입니다.</p>
        <h3 className={s.corrHead}>고지</h3>
        <p className={s.notice}>학생 과제물 · 비영리 교육 목적입니다. 언급된 기업과 관련이 없으며, 기업명은 사실 서술에만 썼습니다. 수치의 출처는 각 페이지 아래 &lsquo;이 페이지의 근거&rsquo;와 <Link href="/references">참고문헌</Link>에 있고, 기업 발표 수치는 회사의 자체 발표 기준입니다. 이 사이트의 내용은 실제 배터리를 다루는 안내가 아닙니다. 사용후 배터리는 감전 · 화재 위험이 있으니 직접 분해하지 마세요.</p>
      </div></section>
    </>
  );
}
