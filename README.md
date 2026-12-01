# Re-Battery

폐배터리 활용방안을 **처리 경로 · 지원 기술 · 평가 · 설계**의 14개 주제로 정리한 학생 연구 사이트입니다.
모든 수치에 출처(DOI · PMID · KCI)를 답니다.

> 0–9단계를 모두 마쳤습니다. 주제 14쪽 · 해부도 · 실험실(LAB 02) · 참고문헌 · 소개가 완성되어 있고, 빌드 전 출처 검사를 통과해야만 배포됩니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 배포용 빌드 (모든 페이지를 미리 만듦)
npm run lint
npm run typecheck
```

## 폴더

```
app/
  layout.tsx              공통 틀: 본문 바로가기 · 헤더 · <main id="main"> · 푸터
  page.tsx                홈 (섹션 id: s-intro, s-anatomy, s-layers, s-topics, s-why, s-report)
  about/                  사이트 소개
  anatomy/                배터리팩 해부도 (?part=cell|module|bms|case)
  topics/page.tsx         14개 주제 한눈에 (묶음 id: paths, support, evaluation, design)
  topics/[slug]/          주제 상세 14쪽 — 같은 틀
  lab/                    실험실
  lab/virtual-esp32/      LAB 02 소개 · 판정 규칙 · 한계 (실험대 본체는 public/lab/esp32/)
  references/             참고문헌
  not-found.tsx           404
components/
  Header · TopicIndex · Footer · Logo   공통 틀
  Breadcrumb · PrevNext                  위치 · 이전/다음 주제
  Cite · RefList                         인용 번호 [n] → 근거 목록 #ref-n
  StatCard · EvidenceTag(TierLegend)     숫자 카드 · 근거 등급 4종
  Figure                                 그림 번호 · 캡션 · 개념 그림 표시
  Stepper                                공정 지도 (탭 · 화살표 키 · 공정 재생 · 동작 줄이기)
  anatomy/AnatomyViewer                  해부도: 부위 고르기 · 덮개 · 확대 · 주소(?part=) 연동
  figures/                               주제 페이지 그림 (막대 · 시간 순서 · 흐름 · 눈금 등)
data/
  site.ts                 이름 · 표어 · 메뉴 7개
  topics.ts               네 묶음과 14개 주제 (번호 · slug는 바꾸지 않음)
  references.ts           참고문헌 124편 (자동 생성 — 직접 고치지 않음)
  anatomy.ts              해부도 부위 4곳 설명
  corrections.ts          바로잡은 기록 (/about) — 내용을 고칠 때마다 한 줄
  stats.ts                화면에 나오는 숫자 · 근거 등급 · 정책 자료
scripts/
  check-refs.mts          빌드 전 출처 검사 (npm run build 가 먼저 실행)
  refs/                   참고문헌 원본(JSON)과 생성 스크립트
docs/references-verification.md   문헌 검증 기록 · 고친 곳 · 번호 대응표
content/topics/           주제 14쪽 본문 (slug.tsx) — refs · policy 목록과 본문 인용이 같아야 빌드됨
public/lab/esp32/         LAB 02 실험대 원본(esp32-bms-lab3D v9) + 흰 바탕 · 검은 글자 테마(rb-theme.css),
                          three.js · 글꼴을 함께 담아 외부 서버 없이 동작
styles/tokens.css         색 · 글자 · 간격 토큰 (여기 한 곳에만)
```

## 참고문헌 고치기

1. `scripts/refs/source-105.json`(기존) 또는 `additions-2026-11.json`(추가)을 고친다
2. `npm run refs:build` → `data/references.ts` 와 검증 기록이 다시 만들어진다
3. `npm run check:refs` → 번호 · DOI · 인용 · 숫자 출처 검사 (빌드 때도 자동 실행)

## 디자인 원칙

- 흰 바탕, 검정에 가까운 글자(`--ink`). 짙은 파랑(`#0b3f8c`)은 링크와 테마 색에만.
- 묶음색 4개는 금속 결정 색에서: A 에메랄드(황산니켈) · B 딥 블루 · C 로즈(황산코발트) · D 크라프트.
- 주황(`--hv`)은 고전압 배선과 '선택됨' 표시에만.
- 페이지마다 첫 제목은 h1 하나. 주제 목록 패널은 제목 태그를 쓰지 않습니다.
- 글꼴은 Pretendard · IBM Plex Mono를 npm 패키지로 직접 담아 외부 글꼴 서버에 기대지 않습니다.

## 진행 단계

| 단계 | 내용 | 상태 |
| --- | --- | --- |
| 0 | 자료 확인 | 완료 |
| 1 | 뼈대: 프로젝트 · 토큰 · 헤더 · 주제 목록 · 푸터 · 빈 페이지 · 404 | 완료 |
| 2 | 데이터: 참고문헌 124편(기존 103 + 추가 21) · 링크가 안 열리는 2편은 따로 · 숫자 · 출처 검사 | 완료 |
| 3 | 공통 부품: Cite · RefList · Figure · StatCard · EvidenceTag · Stepper · PrevNext · Breadcrumb | 완료 |
| 4 | 홈 | ✅ 여섯 섹션 · 팩 도해 · 거르기 탭 · 섹션 바로가기 (영상은 TODO) |
| 5 | 주제 14쪽 | ✅ 14쪽 완성 (문헌 124편 전부 인용·태그 일치, 모바일 막대그래프 HTML화) |
| 6 | 해부도 | ✅ 부위 4곳 · 덮개 열기 · 확대 · ?part= 주소 연동, 층별 경로 표 |
| 7 | 실험실 (LAB 02) | ✅ 실험대 3화면을 흰 바탕 · 검은 글자로, 판정 규칙표 · 한계 (LAB 01은 이번 판에서 뺌) |
| 8 | 참고문헌 · 소개 | ✅ 분류 합계 = 전체(검사 10), 정책 자료 표, 검증 방법과 한계, 바로잡은 기록 |
| 9 | 검증 · 배포 | ✅ 체크리스트 점검, /_dev 삭제, Vercel 배포 |

## 고지

학생 과제물 · 비영리 교육 목적입니다. 언급된 기업과 관련이 없으며, 기업 로고를 쓰지 않았습니다.
