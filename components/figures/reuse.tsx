/*
 * 02 재사용 페이지 그림 (서버에서 그림)
 *   SohStairs   — 잔존용량에 따른 세 갈래 계단. 각 칸이 해당 주제로 링크
 *   TwoLives    — 전기차 첫 번째 삶 ↔ ESS 두 번째 삶 요구 조건 비교
 *   GwpBars     — 재활용 · 2차 · 2+3차 시나리오의 지구온난화 영향 (음수 포함 막대)
 * 숫자는 모두 본문에 인용한 문헌의 값. 값을 바꾸면 캡션 · 본문도 함께 바꾼다.
 */
import Link from 'next/link';
import s from './figures.module.css';

const STAIRS = [
  { slug: 'remanufacturing', no: '01', name: '재제조', range: '대략 80% 이상', to: '다시 전기차용 배터리로', h: 3 },
  { slug: 'reuse', no: '02', name: '재사용', range: '대략 60–80%', to: 'ESS · UPS · 소형 이동수단 등', h: 2 },
  { slug: 'recycling', no: '03', name: '재활용', range: '대략 60% 미만', to: '리튬 · 니켈 · 코발트 등 원료로', h: 1 },
];

export function SohStairs({ current }: { current: string }) {
  return (
    <ol className={s.stairs}>
      {STAIRS.map((st) => {
        const here = st.slug === current;
        const inner = (
          <>
            <span className={s.stRange}>잔존용량 {st.range}</span>
            <span className={s.stName}><span className="mono">{st.no}</span> {st.name}{here && <em className={s.here}>이 페이지</em>}</span>
            <span className={s.stTo}>{st.to}</span>
          </>
        );
        return (
          <li key={st.slug} className={`${s.step} ${here ? s.stHere : ''}`} style={{ ['--h' as string]: st.h }}>
            {here ? <div className={s.stBox} aria-current="page">{inner}</div> : <Link className={s.stBox} href={`/topics/${st.slug}`}>{inner}<span className={s.stGo} aria-hidden="true">→</span></Link>}
          </li>
        );
      })}
    </ol>
  );
}

const ROWS: [string, string, string][] = [
  ['하는 일', '차를 빠르게 가속하고 먼 거리를 달리게 함', '전기를 모았다가 정해진 시간에 내보냄'],
  ['출력', '가속할 때 순간적으로 큰 출력이 필요', '1–4시간 동안 일정한 출력으로 방전 (차익 거래 · 최대 수요 줄이기)'],
  ['공간 · 무게', '좁고 가벼워야 함', '고정 설치라 부피 · 무게 제약이 덜함'],
  ['내리는 때', '필요한 성능을 못 내면 차에서 내림', '열화가 빨라지는 구간을 미리 잡아내야 함'],
];

export function TwoLives() {
  return (
    <div className="tablewrap">
      <table className={s.two}>
        <caption className="vh">전기차 첫 번째 삶과 ESS 두 번째 삶의 요구 조건 비교</caption>
        <thead><tr><th scope="col">구분</th><th scope="col">첫 번째 삶 · 전기차</th><th scope="col">두 번째 삶 · ESS</th></tr></thead>
        <tbody>
          {ROWS.map(([k, a, b]) => <tr key={k}><th scope="row">{k}</th><td>{a}</td><td>{b}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

const GWP = [
  { name: '재활용만', v: 13.85 },
  { name: '두 번째 삶 → 재활용', v: 2.84 },
  { name: '두 · 세 번째 삶 → 재활용', v: -6.83 },
];

export function GwpBars() {
  const W = 640, L = 190, R = 70, rowH = 46, top = 34;
  const min = -10, max = 15, X = (v: number) => L + ((v - min) / (max - min)) * (W - L - R);
  const H = top + GWP.length * rowH + 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={s.bars}>
      <text x={X(0)} y={16} textAnchor="middle" fontSize={12} fill="#4b5563">0</text>
      {[-5, 5, 10].map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={24} y2={H - 26} stroke="#dcdfe4" strokeDasharray="3 3" />
          <text x={X(t)} y={16} textAnchor="middle" fontSize={12} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">{t}</text>
        </g>
      ))}
      {GWP.map((g, i) => {
        const y = top + i * rowH, x0 = X(Math.min(0, g.v)), w = Math.abs(X(g.v) - X(0));
        const neg = g.v < 0;
        return (
          <g key={g.name}>
            <text x={0} y={y + 20} fontSize={14} fontWeight={600} fill="#111214">{g.name}</text>
            <rect x={x0} y={y + 4} width={w} height={24} fill={neg ? '#1b7a5a' : i === 0 ? '#6b7280' : '#0b3f8c'} />
            <text x={neg ? x0 - 6 : X(g.v) + 6} y={y + 21} textAnchor={neg ? 'end' : 'start'} fontSize={13} fontWeight={700} fill="#111214" fontFamily="IBM Plex Mono, monospace">{g.v.toFixed(2)}</text>
          </g>
        );
      })}
      <line x1={X(0)} x2={X(0)} y1={24} y2={H - 26} stroke="#111214" strokeWidth={1.5} />
      <text x={W - R + 60} y={H - 6} textAnchor="end" fontSize={12} fill="#4b5563">kg CO₂ eq / kWh · 왼쪽(음수)일수록 이득</text>
    </svg>
  );
}
