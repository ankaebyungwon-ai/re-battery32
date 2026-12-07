"""
build-refs.py — 참고문헌 데이터 만들기 (2단계)

입력
  source-105.json          기존 사이트(battery-recycling-xi) 참고문헌 105편 원본 그대로
  additions-2026-11.json   이번에 새로 찾아 Crossref로 확인한 문헌
  additions-2026-12.json   15 · 16 주제를 더하며 찾은 문헌 — 기존 번호를 지키려고 맨 끝에 이어 붙인다
출력
  ../../data/references.ts   사이트가 쓰는 목록 (분류별 최신순, 번호 새로 매김)
  ../../docs/references-verification.md   검증 기록 (무엇을 어디서 확인했고 무엇을 고쳤는지)

검증 방법 (2026-11-30 실행, 결과는 아래 CHECKS 에 기록)
  - DOI 102개: Crossref works API 일괄 조회 → 100개 등록 확인, 2개는 doi.org 핸들 API로 해석 확인
  - PMID 34개: PubMed esearch 로 "PMID AND DOI" 짝이 모두 일치하는지 한 번에 확인 → 34/34
  - PMID만 있는 1편: 논문 색인 조회로 DOI를 찾아 Crossref 재확인
  - KCI 등재번호 12개 + 1개(새로 찾음): KCI 논문 페이지의 서지 메타데이터 대조
  - arXiv 1개: arXiv 색인 조회
"""
import json, re, pathlib

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent.parent
src = json.load(open(HERE / 'source-105.json', encoding='utf-8'))
add = json.load(open(HERE / 'additions-2026-11.json', encoding='utf-8'))
add12 = json.load(open(HERE / 'additions-2026-12.json', encoding='utf-8'))

# 2026-12: 이미 있는 문헌을 새 주제(15 · 16)에서도 인용 → '인용한 주제'에 더함 (DOI 기준)
TOPIC_ADD = {
  '10.1016/j.isci.2021.102787': ['15'],        # Lander 2021 — 운송 거리 · 국내 재활용
  '10.1177/0734242x211022658': ['15'],         # Torabian 2022 — 보관 · 운송 전 방전
  '10.31536/jols.2025.22.1.005': ['16'],       # 김종우 2025 — 법제 개선
  '10.32390/ksmer.2024.61.5.388': ['16'],      # 이경아 · 차종문 2024 — EU 규정과 한국
  '10.7316/khnes.2021.32.4.263': ['16'],       # Lee · Lim 2021 — 정책 제안
  '10.1016/j.oneear.2024.06.017': ['16'],      # Zhou 2024 — EU 재생원료 목표
  '10.3390/ma19061235': ['16'],                # Zhang 2026 — 삼중고(규제)
}

# ── 1. 기존 105편에서 고친 곳 (Crossref · KCI 원본 기준) ─────────────
FIX = {
  # 제목: 사이트에서 줄여 쓴 것 → 원 제목
  3:  {'t': 'Sustainable Recycling of Lithium-Ion Battery Cathodes: Life Cycle Assessment, Technologies, and Economic Insights'},
  4:  {'t': 'Critical Pathways for Transforming the Energy Future: A Review of Innovations and Challenges in Spent Lithium Battery Recycling Technologies'},
  5:  {'t': 'Stepwise recycling of valuable metals from Ni-rich cathode material of spent lithium-ion batteries'},
  7:  {'t': 'Recycling of spent lithium-ion batteries for a sustainable future: recent advancements'},
  9:  {'t': 'Maximizing Lithium Recovery in Direct Recycling: Relithiation of Layered Oxide Cathodes Using Residual Lithium'},
  10: {'t': 'Recovery of valuable metals from spent lithium-ion batteries using microbial agents for bioleaching: a review'},
  11: {'t': 'Improvement of Li and Mn bioleaching from spent lithium-ion batteries, using step-wise addition of biogenic sulfuric acid by Acidithiobacillus thiooxidans'},
  12: {'t': 'Metal recovery from spent lithium-ion batteries via two-step bioleaching using adapted chemolithotrophs from an acidic mine pit lake'},
  13: {'t': 'Recycling of spent lithium iron phosphate batteries–a review of processes, economics, and carbon footprint'},
  18: {'t': 'Unraveling Redox Mediator-Assisted Chemical Relithiation Mechanism for Direct Recycling of Spent Ni-Rich Layered Cathode Materials', 'v': 'Advanced Science 12: 2417094'},
  19: {'v': 'Advanced Science 13(52): e75879'},
  21: {'t': 'Toward closed-loop hydrometallurgy: a critical review of wastewater reuse strategies for end-of-life LiFePO₄ battery recycling'},
  22: {'t': 'Hydrometallurgical Recycling of Black Mass of Spent Lithium-Ion Batteries Using Methanesulfonic Acid: Leaching, Kinetic Studies, and Potential for Total Recovery of Valuable Components', 'v': 'Journal of Sustainable Metallurgy 11: 1187–1201'},
  28: {'t': 'Mechanochemical Ball Milling Achieves Green and Ultrahighly Efficient Recycling of Lithium-Ion Batteries'},
  32: {'t': 'Toward Sustainable Li-Ion Battery Recycling: Green Metal–Organic Framework as a Molecular Sieve for the Selective Separation of Cobalt and Nickel'},
  33: {'t': 'Membranes Based on Metal–Organic Framework Nanostructures for Recovering Nickel, Cobalt, and Manganese Ions from Spent Lithium-Ion Batteries', 'v': 'ACS Applied Nano Materials 9: 424–436'},
  34: {'t': 'Redox-Ligand-Coupled Chemical Reprogramming of Battery Waste Into Metal–Organic Electrodes for Closed-Loop Energy Storage', 'v': 'Advanced Materials 38(57): e74588'},
  35: {'t': 'The Lithium-Ion Battery Recycling Trilemma: Bridging the Gap Between Material Science, Economic Reality, and Regulatory Policy'},
  53: {'t': 'Review—“Knees” in Lithium-Ion Battery Aging Trajectories'},
  105: {'t': '전기차 폐배터리 진단/해체 기술 동향 및 향후 친환경적 개발 전략'},
  # 권 · 쪽: 빠졌거나 틀린 것
  6:  {'v': 'Small 21: 2400557', 'n': '기존 사이트는 20권으로 적었으나 Crossref 등록 기준 21권'},
  24: {'v': 'Waste Management 226: 115811'},
  25: {'v': 'iScience 26: 107195'},
  26: {'v': 'Journal of Remanufacturing 15: 381–410'},
  29: {'v': 'Waste Management 51: 245–251', 'doi': '10.1016/j.wasman.2016.03.009'},
  41: {'v': 'Waste Management 102: 579–586'},
  43: {'v': 'Resources, Conservation and Recycling 196: 107061'},
  45: {'v': 'Journal of Materials Chemistry A 10(36): 18626–18635'},
  49: {'v': 'Advanced Functional Materials 34: 2401470'},
  55: {'v': 'Waste Management 76: 242–249'},
  59: {'v': 'RSC Advances 13(30): 20761–20779'},
  60: {'v': 'Advanced Materials 36: 2402024'},
  61: {'v': 'Journal of Hazardous Materials 496: 139545'},
  80: {'kci': 'ART003285211'},
  8:  {'t': 'Direct recycling of end-of-life lithium-ion batteries cathode active materials by hydrothermal route', 'v': 'Scientific Reports 16: 11594'},
}

# 검증 결과 (출처별)
CHECKS = {
  'added12': len(add12),
  'crossref': 100, 'doiHandle': ['10.22680/kasa2025.17.4.092', '10.5762/KAIS.2018.19.9.326'],
  'pmidPairs': 34, 'kci': 13, 'arxiv': 1, 'added': len(add),
}

# 링크 확인 (2026-11-30): DOI가 가리키는 주소가 열리지 않는 문헌 → 본 목록에서 빼서 따로 보관
UNREACHABLE = {
  80: {'reason': 'DOI가 옛 KoreaScience 주소(koreascience.or.kr)로 연결되는데 502 오류로 열리지 않음', 'alt': 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003285211', 'altLabel': 'KCI 논문 페이지 (열림)'},
  95: {'reason': 'DOI가 옛 KoreaScience 주소(koreascience.or.kr)로 연결되는데 502 오류로 열리지 않음', 'alt': 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002385746', 'altLabel': 'KCI 논문 페이지 (열림)'},
}

CAT_ORDER = ['intl', 'dom', 'reuse', 'emerg']
CAT_KO = {'intl': '해외', 'dom': '국내', 'reuse': '재사용·재제조', 'emerg': '이론적 대안·실현 가능성'}

rows = []
for r in src:
    r = dict(r)
    fx = FIX.get(r['o'], {})
    old = {k: r.get(k) for k in fx}
    r.update(fx)
    r['_fix'] = {k: (old[k], fx[k]) for k in fx}
    r['added'] = None
    rows.append(r)
for r in add:
    r = dict(r); r['o'] = None; r['_fix'] = {}; r['added'] = '2026-11'
    rows.append(r)

for r in rows:
    extra = TOPIC_ADD.get((r.get('doi') or '').lower())
    if extra: r['tp'] = sorted(set(r['tp']) | set(extra))
assert sum(1 for r in rows if (r.get('doi') or '').lower() in TOPIC_ADD) == len(TOPIC_ADD), 'TOPIC_ADD DOI 불일치'

# 2026-12: 묶음 순서대로 주제 번호를 다시 매김 (data/topics.ts 와 같게). 입력 JSON 은 옛 번호 그대로 두고 여기서 바꾼다
RENUMBER = {'15': '11', '11': '12', '12': '13', '13': '14', '16': '15', '14': '16'}
for r in rows:
    r['tp'] = sorted({RENUMBER.get(t, t) for t in r['tp']})

set_aside = [r for r in rows if r['o'] in UNREACHABLE]
rows = [r for r in rows if r['o'] not in UNREACHABLE]

# ── 2. 순서: 분류 → 연도 최신순 → 제목 가나다/ABC 순, 번호 새로 매김 ──
rows.sort(key=lambda r: (CAT_ORDER.index(r['c']), -r['y'], r['t'].lower()))
for i, r in enumerate(rows, 1):
    r['id'] = i
# 2026-12 추가분: 같은 규칙(분류 → 최신순)으로 정렬하되 번호는 125번부터 (기존 번호가 바뀌면 본문 인용이 깨짐)
new12 = []
for r in add12:
    r = dict(r); r['o'] = None; r['_fix'] = {}; r['added'] = '2026-12'
    r['tp'] = sorted({RENUMBER.get(t, t) for t in r['tp']})
    new12.append(r)
new12.sort(key=lambda r: (CAT_ORDER.index(r['c']), -r['y'], r['t'].lower()))
for r in new12:
    r['id'] = len(rows) + 1
    rows.append(r)

# 중복 DOI 검사
dois = [r['doi'].lower() for r in rows if r.get('doi')]
assert len(dois) == len(set(dois)), '중복 DOI'

# ── 3. data/references.ts ─────────────────────────────────────────────
def ts_str(s): return json.dumps(s, ensure_ascii=False)
lines = []
for r in rows:
    f = [f"id: {r['id']}", f"category: {ts_str(CAT_KO[r['c']])}", f"title: {ts_str(r['t'])}",
         f"authors: {ts_str(r['a'])}", f"venue: {ts_str(r['v'])}", f"year: {r['y']}"]
    if r.get('af'): f.append(f"affiliation: {ts_str(r['af'])}")
    for k in ('doi', 'pmid', 'kci', 'arxiv'):
        if r.get(k): f.append(f"{k}: {ts_str(r[k])}")
    if r.get('n'): f.append(f"note: {ts_str(r['n'])}")
    f.append(f"topics: {ts_str(r['tp'])}")
    if r['o']: f.append(f"oldId: {r['o']}")
    if r['added']: f.append(f"addedIn: {ts_str(r['added'])}")
    lines.append('  { ' + ', '.join(f) + ' },')

ts = f'''/*
 * references.ts — 사이트 전체 참고문헌 (자동 생성: scripts/refs/build-refs.py)
 * 직접 고치지 말고 scripts/refs/*.json 을 고친 뒤 `python3 scripts/refs/build-refs.py` 실행.
 *
 * 순서: 분류(해외 → 국내 → 재사용·재제조 → 이론적 대안) 안에서 연도 최신순, 번호는 사이트 전체에서 하나.
 * 2026-12 추가분(125번부터)은 기존 번호를 지키려고 맨 끝에 이어 붙였다.
 * oldId 는 기존 사이트(battery-recycling-xi)의 번호 — 옮긴 문헌 추적용.
 * 검증 기록: docs/references-verification.md
 */

export type RefCategory = '해외' | '국내' | '재사용·재제조' | '이론적 대안·실현 가능성';

export interface Reference {{
  id: number;
  category: RefCategory;
  title: string;
  authors: string;
  venue: string;
  year: number;
  affiliation?: string;
  doi?: string;
  pmid?: string;
  kci?: string;
  arxiv?: string;
  note?: string;
  topics: string[];      // 인용한 주제 번호 ('01'–'16')
  oldId?: number;        // 기존 사이트 번호
  addedIn?: string;      // 이번 개편에서 추가한 문헌
}}

export const REF_CATEGORIES: {{ key: RefCategory; anchor: string }}[] = [
  {{ key: '해외', anchor: 'international' }},
  {{ key: '국내', anchor: 'domestic' }},
  {{ key: '재사용·재제조', anchor: 'reuse' }},
  {{ key: '이론적 대안·실현 가능성', anchor: 'emerging' }},
];

export const REFERENCES: Reference[] = [
{chr(10).join(lines)}
];

/* 링크가 열리지 않아 본 목록에서 뺀 문헌 (인용하지 않음, 참고문헌 페이지 아래에 따로 표시) */
export interface SetAside {{ oldId: number; title: string; authors: string; venue: string; year: number; doi?: string; kci?: string; reason: string; alt?: string; altLabel?: string; checkedOn: string }}
export const SET_ASIDE: SetAside[] = __SET_ASIDE__;

export const refById = (id: number) => REFERENCES.find((r) => r.id === id);
export const refsForTopic = (no: string) => REFERENCES.filter((r) => r.topics.includes(no));
export const doiUrl = (doi: string) => `https://doi.org/${{doi}}`;
'''
sa = [dict(oldId=r['o'], title=r['t'], authors=r['a'], venue=r['v'], year=r['y'], doi=r.get('doi'), kci=r.get('kci'), checkedOn='2026-11-30', **UNREACHABLE[r['o']]) for r in set_aside]
ts = ts.replace('__SET_ASIDE__', json.dumps(sa, ensure_ascii=False, indent=2))
(ROOT / 'data' / 'references.ts').write_text(ts, encoding='utf-8')

# ── 4. 검증 기록 문서 ─────────────────────────────────────────────────
from collections import Counter
cnt = Counter(r['c'] for r in rows)
md = [
  '# 참고문헌 검증 기록',
  '',
  f'- 실행일: 2026-11-30',
  f'- 기존 사이트 문헌: **105편** (해외 40 · 국내 25 · 재사용·재제조 25 · 이론적 대안 15)',
  f'- 새로 추가: **{len(add)}편**, 링크가 열리지 않아 따로 뺀 문헌: **{len(set_aside)}편** → 본 목록 **{len(rows)}편** (' + ' · '.join(f"{CAT_KO[c]} {cnt[c]}" for c in CAT_ORDER) + ')',
  '',
  '## 확인 방법과 결과',
  '',
  '| 식별자 | 개수 | 확인 방법 | 결과 |',
  '| --- | --- | --- | --- |',
  '| DOI | 102 | Crossref works API 일괄 조회 (제목 · 학술지 · 권 · 쪽 대조) | 100개 등록 확인 |',
  '| DOI (Crossref 밖) | 2 | doi.org 핸들 API (`responseCode: 1` = 해석됨) | 2개 모두 해석됨 (KoreaScience로 연결) |',
  '| PMID | 34 | PubMed esearch: `PMID[uid] AND "DOI"[aid]` 34쌍을 한 번에 조회 | 34/34 일치 |',
  '| PMID만 있음 | 1 | 논문 색인에서 DOI를 찾아 Crossref 재확인 | DOI 10.1016/j.wasman.2016.03.009 추가 |',
  '| KCI 등재번호 | 12 | KCI 논문 페이지의 서지 메타데이터 | 12/12 일치 |',
  '| arXiv | 1 | arXiv 색인 | 존재 · 저자 5명 확인, 동료심사 전 프리프린트 |',
  f'| 새로 추가한 문헌 | {len(add)} | Crossref works API (저자 · 제목 · 학술지 · 권 · 쪽) | {len(add)}/{len(add)} 등록 확인 |',
  '',
  '**결론: 기존 105편 모두 실재. 식별자가 다른 논문을 가리키는 오류는 0건.** 다만 서지 표기에서 아래를 고쳤습니다.',
  '',
  '## 고친 곳',
  '',
  '| 새 번호 | 기존 번호 | 항목 | 기존 | 수정 |',
  '| --- | --- | --- | --- | --- |',
]
labels = {'t': '제목', 'v': '학술지 · 권 · 쪽', 'doi': 'DOI 추가', 'kci': 'KCI 추가', 'n': '주석'}
for r in rows:
    for k, (a, b) in r['_fix'].items():
        if k == 'n': continue
        a = (a or '—'); a = a if len(a) < 60 else a[:57] + '…'
        b2 = b if len(b) < 70 else b[:67] + '…'
        md.append(f"| {r['id']} | {r['o']} | {labels[k]} | {a} | {b2} |")
md += ['', '## 링크 확인 (2026-11-30)', '',
  '독자가 누르는 주소가 실제로 열리는지 브라우저 엔진으로 확인했습니다.', '',
  '| 대상 | 개수 | 결과 |', '| --- | --- | --- |',
  '| 국내 학술지 DOI (j-kirr · kseeg · jksmer · earticle · kswm · e-lca · DBpia · 수소학회) | 18 | 16개 열림, **2개 안 열림** (옛 KoreaScience 주소, 502) |',
  '| 형식이 특이한 2026년 DOI (Wiley 신형 번호 2, Nature 2026, Cell 계열 1) | 4 | 4개 모두 열림 |',
  '| 대형 출판사 표본 (MDPI) | 1 | 열림 |',
  '| arXiv · KCI 페이지 | 2 | 모두 열림 |',
  '| 정책 자료 (BKL · 산업통상부 · EUR-Lex) | 3 | 2개 열림, **산업통상부 보도자료 안 열림** |', '',
  '대형 출판사(Elsevier · RSC · Springer · ACS · Frontiers · PNAS · IOP · SAGE · IEEE · ECS)는 DOI 등록(Crossref)까지 확인했고, 착지 페이지는 표본만 열어 봤습니다.', '',
  '### 따로 뺀 문헌', '', '| 기존 번호 | 제목 | 이유 | 대신 열리는 곳 |', '| --- | --- | --- | --- |']
for r in set_aside:
    u = UNREACHABLE[r['o']]
    md.append(f"| {r['o']} | {r['t']} | {u['reason']} | [{u['altLabel']}]({u['alt']}) |")
md += ['', '## 새로 추가한 문헌', '', '| 새 번호 | 분류 | 연도 | 제목 | 주제 | DOI |', '| --- | --- | --- | --- | --- | --- |']
for r in rows:
    if r['added'] == '2026-11':
        md.append(f"| {r['id']} | {CAT_KO[r['c']]} | {r['y']} | {r['t']} | {', '.join(r['tp'])} | [{r['doi']}](https://doi.org/{r['doi']}) |")
md += ['', '## 2026-12 추가 (11 수거 · 운송 · 보관 · 15 사용후 배터리 제도)', '',
  '- 실행일: 2026-12-07',
  f'- 새 문헌 **{len(add12)}편** — 기존 번호를 바꾸지 않으려고 125번부터 맨 끝에 이어 붙임',
  '- 확인: 해외 9편은 Crossref works API로 제목 · 학술지 · 권 · 쪽 · 저자 대조, PMID 3개는 PubMed 초록 페이지에서 DOI 짝 확인',
  '- 국내 3편은 KCI 논문 페이지의 서지(저자 · 학술지 · 권호 · 쪽 · DOI)와 대조하고, DOI는 doi.org 핸들 API로 해석 확인(`responseCode: 1`)',
  '- 기존 문헌 7편은 새 주제에서도 인용해 \'인용한 주제\'에 새 주제 번호를 더함 (DOI 기준, 스크립트의 TOPIC_ADD)',
  '- 주제 번호를 묶음 순서대로 다시 매김: 11 전과정평가 → 12, 12 기술경제성 → 13, 13 공급망 → 14, 14 설계 → 16, 새 주제는 11 · 15 (입력 JSON 은 옛 번호, 스크립트의 RENUMBER 가 바꿈)', '',
  '| 새 번호 | 분류 | 연도 | 제목 | 주제 | 식별자 |', '| --- | --- | --- | --- | --- | --- |']
for r in rows:
    if r['added'] == '2026-12':
        ident = f"[{r['doi']}](https://doi.org/{r['doi']})" + (f" · KCI {r['kci']}" if r.get('kci') else '') + (f" · PMID {r['pmid']}" if r.get('pmid') else '')
        md.append(f"| {r['id']} | {CAT_KO[r['c']]} | {r['y']} | {r['t']} | {', '.join(r['tp'])} | {ident} |")
md += ['', '## 번호 대응표 (기존 → 새)', '', '기존 사이트 번호로 쓴 글을 옮길 때 씁니다.', '',
       ', '.join(f"{r['o']}→{r['id']}" for r in sorted([x for x in rows if x['o']], key=lambda x: x['o']))]
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'references-verification.md').write_text('\n'.join(md) + '\n', encoding='utf-8')

# 주제별 문헌 수
tc = Counter(t for r in rows for t in r['tp'])
print('total', len(rows), dict(cnt))
print('per topic', dict(sorted(tc.items())))
print('fixes', sum(len([k for k in r['_fix'] if k != 'n']) for r in rows))
