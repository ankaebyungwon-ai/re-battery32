/*
 * check-refs.ts — 빌드 전에 도는 출처 검사 (npm run build 가 먼저 실행)
 *
 * 하나라도 틀리면 빌드를 멈춘다:
 *  1. 문헌 번호가 1부터 빈틈 · 중복 없이 이어지는가
 *  2. DOI 가 '10.' 으로 시작하고 중복이 없는가, 식별자가 하나도 없는 문헌은 없는가
 *  3. 문헌의 주제 번호가 주제 목록(01–16) 안에 있는가, 모든 주제에 문헌이 1편 이상 있는가
 *  4. 숫자(stats)의 출처 번호 · 정책 자료가 실제로 있는가, 출처도 '조사자 판단'도 아닌 숫자는 없는가
 *  5. 본문(app · content · components · data/home.tsx)에 쓴 인용 <Cite id={n}> / <Cite ids={[…]}> 가 목록에 있는가
 *  6. 주제 데이터: 이어 읽기 slug 가 실제 주제인가
 *  7–9. 따로 뺀 문헌 · 주제 페이지 인용과 refs 목록 · 문헌의 '인용한 주제' 일치
 * 10. 분류별 합계 = 전체 문헌 수
 * 11. 용어(data/glossary.ts): 번호 · 정책 자료 · 주제가 실제로 있는가, 용어의 문헌이 그 용어를 다루는 주제 페이지에서도 인용되는가,
 *     본문의 <Term id="…"> 가 용어 목록에 있는가
 * 경고로만 알리는 것: 출처 확인이 남은 숫자(todo). STRICT=1 이면 이것도 빌드를 멈춘다 (배포 직전).
 *
 * 실행: node scripts/check-refs.mts   (Node 22.18+ 는 TypeScript 를 그대로 실행)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { REFERENCES, REF_CATEGORIES, SET_ASIDE } from '../data/references.ts';
import { STATS, POLICY } from '../data/stats.ts';
import { TOPICS } from '../data/topics.ts';
import { TERMS } from '../data/glossary.ts';

const errors: string[] = [];
const warns: string[] = [];
const fail = (m: string) => errors.push(m);

// 1. 번호
REFERENCES.forEach((r, i) => { if (r.id !== i + 1) fail(`문헌 번호가 이어지지 않음: ${i + 1}번 자리에 ${r.id}`); });

// 2. 식별자
const seen = new Map<string, number>();
for (const r of REFERENCES) {
  if (!r.doi && !r.pmid && !r.kci && !r.arxiv) fail(`[${r.id}] 식별자(DOI · PMID · KCI · arXiv)가 하나도 없음`);
  if (r.doi) {
    if (!r.doi.startsWith('10.')) fail(`[${r.id}] DOI 형식 오류: ${r.doi}`);
    const k = r.doi.toLowerCase();
    if (seen.has(k)) fail(`[${r.id}] DOI 중복 — [${seen.get(k)}]와 같음`);
    seen.set(k, r.id);
  }
  if (!REF_CATEGORIES.some((c) => c.key === r.category)) fail(`[${r.id}] 알 수 없는 분류: ${r.category}`);
}

// 3. 주제
const nos = new Set(TOPICS.map((t) => t.no));
for (const r of REFERENCES) for (const t of r.topics) if (!nos.has(t)) fail(`[${r.id}] 없는 주제 번호: ${t}`);
for (const t of TOPICS) if (!REFERENCES.some((r) => r.topics.includes(t.no))) fail(`주제 ${t.no} ${t.title}: 인용 문헌이 0편`);

// 4. 숫자
const ids = new Set(REFERENCES.map((r) => r.id));
const pids = new Set(POLICY.map((p) => p.id));
for (const s of STATS) {
  for (const n of s.refs ?? []) if (!ids.has(n)) fail(`숫자 "${s.value}": 없는 문헌 번호 [${n}]`);
  for (const p of s.policy ?? []) if (!pids.has(p)) fail(`숫자 "${s.value}": 없는 정책 자료 ${p}`);
  const sourced = (s.refs?.length ?? 0) + (s.policy?.length ?? 0) > 0;
  if (!sourced && s.tier !== 'author' && !s.todo) fail(`숫자 "${s.value}": 출처도 '조사자 판단'도 아님`);
  if (s.todo) warns.push(`숫자 "${s.value}" (${s.label}) — ${s.todo}`);
}

// 5. 본문 인용
function* files(dir: string): Generator<string> {
  let list: string[] = [];
  try { list = readdirSync(dir); } catch { return; }
  for (const f of list) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(tsx|ts|mdx)$/.test(f)) yield p;
  }
}
const CITE = /<Cite\s+ids?=\{\s*\[?([\d,\s]+)\]?\s*\}/g;
let citeCount = 0;
for (const dir of ['app', 'content', 'components', 'data']) {
  for (const f of files(dir)) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(CITE)) {
      for (const n of m[1].split(',').map((x) => Number(x.trim())).filter(Boolean)) {
        citeCount++;
        if (!ids.has(n)) fail(`${f}: 없는 문헌 번호 [${n}]를 인용`);
      }
    }
  }
}

// 7. 따로 뺀 문헌이 본 목록에 다시 들어오지 않았는가
const mainDois = new Set(REFERENCES.map((r) => r.doi?.toLowerCase()).filter(Boolean));
for (const x of SET_ASIDE) if (x.doi && mainDois.has(x.doi.toLowerCase())) fail(`따로 뺀 문헌(기존 ${x.oldId})이 본 목록에도 있음`);

// 6. 이어 읽기
const slugs = new Set(TOPICS.map((t) => t.slug));
for (const t of TOPICS) for (const r of t.related) if (!slugs.has(r)) fail(`주제 ${t.no}: 이어 읽기에 없는 주제 ${r}`);

// 8. 주제 페이지 내용(content/topics/<slug>.tsx): 본문 인용 = 그 페이지의 refs · policy 목록
//    그리고 인용한 문헌의 '인용한 주제'에 그 주제 번호가 있어야 함 (참고문헌 페이지 표시와 맞추려고)
const PCITE = /<PolicyCite\s+id="([^"]+)"/g;
const listOf = (src: string, key: string) => {
  const m = src.match(new RegExp(`\\n  ${key}: \\[([^\\]]*)\\]`));
  return m ? m[1].split(',').map((x) => x.trim().replace(/['"]/g, '')).filter(Boolean) : null;
};
let pages = 0;
for (const f of files('content/topics')) {
  if (/(types|index)\.ts$/.test(f)) continue;
  const slug = f.replace(/^.*\//, '').replace(/\.tsx$/, '');
  const t = TOPICS.find((x) => x.slug === slug);
  if (!t) { fail(`${f}: 없는 주제 slug`); continue; }
  pages++;
  const src = readFileSync(f, 'utf8');
  const used = new Set<number>();
  for (const m of src.matchAll(CITE)) for (const n of m[1].split(',').map((x) => Number(x.trim())).filter(Boolean)) used.add(n);
  const usedP = new Set([...src.matchAll(PCITE)].map((m) => m[1]));
  const refs = listOf(src, 'refs')?.map(Number), pol = listOf(src, 'policy');
  if (!refs || !pol) { fail(`${f}: refs · policy 목록을 찾지 못함`); continue; }
  for (const n of used) if (!refs.includes(n)) fail(`${f}: 본문에서 [${n}]을 인용했는데 refs 목록에 없음`);
  for (const n of refs) if (!used.has(n)) fail(`${f}: refs 목록의 [${n}]을 본문에서 인용하지 않음`);
  for (const p of usedP) { if (!pol.includes(p)) fail(`${f}: 본문에서 [${p}]를 인용했는데 policy 목록에 없음`); if (!POLICY.some((x) => x.id === p)) fail(`${f}: 없는 정책 자료 ${p}`); }
  for (const p of pol) if (!usedP.has(p)) fail(`${f}: policy 목록의 ${p}를 본문에서 인용하지 않음`);
  for (const n of refs) { const r = REFERENCES.find((x) => x.id === n); if (r && !r.topics.includes(t.no)) fail(`${f}: [${n}]의 인용한 주제에 ${t.no}가 없음`); }
}

// 9. 문헌의 '인용한 주제'와 실제 주제 페이지 인용이 일치하는가 (완성된 페이지 기준), 인용 안 된 문헌은 없는가
const citedBy: Record<string, Set<number>> = {};
for (const f of files('content/topics')) {
  if (/(types|index)\.ts$/.test(f)) continue;
  const t = TOPICS.find((x) => x.slug === f.replace(/^.*\//, '').replace(/\.tsx$/, ''));
  const refs = t && listOf(readFileSync(f, 'utf8'), 'refs');
  if (t && refs) citedBy[t.no] = new Set(refs.map(Number));
}
if (Object.keys(citedBy).length === TOPICS.length) {
  for (const r of REFERENCES) {
    for (const t of r.topics) if (!citedBy[t]?.has(r.id)) fail(`[${r.id}] 인용한 주제에 ${t}가 있으나 그 페이지는 인용하지 않음`);
    if (!Object.values(citedBy).some((set) => set.has(r.id))) fail(`[${r.id}] 어느 주제 페이지에서도 인용하지 않음`);
  }
}

// 10. 분류별 합계 = 전체 문헌 수 (참고문헌 · 소개 페이지가 분류별 수를 더해 보여 줌)
const catSum = REF_CATEGORIES.reduce((a, c) => a + REFERENCES.filter((r) => r.category === c.key).length, 0);
if (catSum !== REFERENCES.length) fail(`분류별 합계 ${catSum} ≠ 전체 문헌 ${REFERENCES.length}`);

// 11. 용어
{
  const termIds = new Set<string>();
  const pageRefs: Record<string, Set<number>> = {};
  const pagePol: Record<string, Set<string>> = {};
  for (const f of files('content/topics')) {
    if (/(types|index)\.ts$/.test(f)) continue;
    const slug = f.replace(/^.*\//, '').replace(/\.tsx$/, ''), src = readFileSync(f, 'utf8');
    pageRefs[slug] = new Set((listOf(src, 'refs') ?? []).map(Number));
    pagePol[slug] = new Set(listOf(src, 'policy') ?? []);
  }
  for (const t of TERMS) {
    if (termIds.has(t.id)) fail(`용어 id 중복: ${t.id}`);
    termIds.add(t.id);
    for (const sl of [...t.topics, ...(t.home ? [t.home] : [])]) if (!slugs.has(sl)) fail(`용어 ${t.id}: 없는 주제 ${sl}`);
    for (const n of [...(t.refs ?? []), ...(t.shortRefs ?? [])]) {
      if (!ids.has(n)) fail(`용어 ${t.id}: 없는 문헌 번호 [${n}]`);
      else if (!t.topics.some((sl) => pageRefs[sl]?.has(n))) fail(`용어 ${t.id}: 문헌 [${n}]을 다루는 주제(${t.topics.join(', ')}) 어디에서도 인용하지 않음`);
    }
    for (const p of t.policy ?? []) {
      if (!POLICY.some((x) => x.id === p)) fail(`용어 ${t.id}: 없는 정책 자료 ${p}`);
      else if (!t.topics.some((sl) => pagePol[sl]?.has(p))) fail(`용어 ${t.id}: 정책 자료 ${p}를 다루는 주제 어디에서도 인용하지 않음`);
    }
    if ((t.refs?.length || t.policy?.length) && t.tier === 'author') fail(`용어 ${t.id}: 출처가 있는데 등급이 '조사자 판단'`);
  }
  const TERM = /<Term\s+id="([^"]+)"/g;
  for (const dir of ['app', 'content', 'components', 'data']) for (const f of files(dir)) {
    for (const m of readFileSync(f, 'utf8').matchAll(TERM)) if (!termIds.has(m[1])) fail(`${f}: 없는 용어 <Term id="${m[1]}">`);
  }
}

// 결과
const byCat = REF_CATEGORIES.map((c) => `${c.key} ${REFERENCES.filter((r) => r.category === c.key).length}`).join(' · ');
console.log(`출처 검사: 문헌 ${REFERENCES.length}편 (${byCat}), 정책 자료 ${POLICY.length}건, 따로 뺀 문헌 ${SET_ASIDE.length}편, 숫자 ${STATS.length}개, 본문 인용 ${citeCount}곳, 완성된 주제 페이지 ${pages}쪽`);
if (warns.length) {
  console.log(`\n출처 확인이 남은 숫자 ${warns.length}개 (TODO):`);
  warns.forEach((w) => console.log('  - ' + w));
}
if (process.env.STRICT === '1' && warns.length) fail(`STRICT: 출처 확인이 남은 숫자 ${warns.length}개`);
if (errors.length) {
  console.error(`\n✗ ${errors.length}건 실패 — 빌드를 멈춥니다`);
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('\n✓ 통과');
