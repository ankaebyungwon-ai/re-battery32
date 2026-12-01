/*
 * 홈 전용 그림 3개 (서버에서 그림)
 *   Lifecycle   — 배터리 생애 6단계, 단계마다 주제 링크 (영상 대신)
 *   SohGauge    — 잔존용량 눈금: 어느 길로 보낼지의 대략적 기준 (조사자 판단 예시)
 *   WasteBlocks — 2023 실적 vs 2030 전망을 같은 크기 블록으로 비교
 */
import Link from 'next/link';
import { topicBySlug } from '@/data/topics';
import { statByKey } from '@/data/stats';
import EvidenceTag from '@/components/EvidenceTag';
import s from './home.module.css';

export function Lifecycle({ steps }: { steps: { n: number; label: string; slug: string }[] }) {
  return (
    <div className={s.life}>
      <p className={s.figLabel}>배터리의 생애 — 단계를 누르면 관련 주제로</p>
      <ol className={s.lifeList}>
        {steps.map((st) => {
          const t = topicBySlug(st.slug)!;
          return (
            <li key={st.n} style={{ ['--c' as string]: `var(--grp-${t.group})` }}>
              <Link href={`/topics/${t.slug}`}>
                <span className={s.lifeN}>{st.n}</span>
                <span className={s.lifeL}>{st.label}</span>
                <span className={s.lifeT}>{t.no} {t.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className={s.lifeBack} aria-hidden="true">↺ 회수한 소재는 다시 1 제조로</p>
    </div>
  );
}

const BANDS = [
  { from: 0, to: 60, name: '재활용', sub: '원료로', slug: 'recycling', fill: '#e7e9ed' },
  { from: 60, to: 80, name: '재사용', sub: 'ESS · UPS 로', slug: 'reuse', fill: '#cfd5de' },
  { from: 80, to: 100, name: '재제조', sub: '다시 전기차로', slug: 'remanufacturing', fill: '#b3bdcb' },
];

export function SohGauge() {
  const W = 400, X = (v: number) => 10 + (v / 100) * (W - 20);
  return (
    <div className={s.gauge}>
      <p className={s.figLabel} id="soh-cap">잔존용량(SOH)에 따라 갈리는 길</p>
      <svg viewBox={`0 0 ${W} 96`} role="img" aria-labelledby="soh-cap soh-desc" className={s.gaugeSvg}>
        <desc id="soh-desc">처음 용량 대비 80% 이상이면 재제조, 60에서 80%면 재사용, 60% 미만이면 재활용으로 보내는 것이 대략적인 기준입니다. 예시로 72% 배터리는 재사용 구간에 듭니다.</desc>
        {BANDS.map((b) => (
          <g key={b.name}>
            <rect x={X(b.from)} y={30} width={X(b.to) - X(b.from)} height={22} fill={b.fill} stroke="#fff" strokeWidth={2} />
            <text x={(X(b.from) + X(b.to)) / 2} y={22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#111214">{b.name}</text>
          </g>
        ))}
        {[0, 60, 80, 100].map((v) => (
          <text key={v} x={X(v)} y={72} textAnchor={v === 0 ? 'start' : v === 100 ? 'end' : 'middle'} fontSize={11} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">{v}%</text>
        ))}
        <line x1={X(72)} x2={X(72)} y1={26} y2={56} stroke="#d9611a" strokeWidth={3} />
        <text x={X(72)} y={90} textAnchor="middle" fontSize={11.5} fill="#111214" fontWeight={600}>예: 72%</text>
      </svg>
      <p className={s.gaugeNote}>
        <EvidenceTag tier="author" /> 경계값은 업체 · 용도마다 다릅니다. 여기 숫자는 흔히 쓰이는 어림값입니다. <Link href="/topics/soh-diagnosis">진단 방법 →</Link>
      </p>
    </div>
  );
}

export function WasteBlocks() {
  const a = 2355, b = 107500;            // data/stats.ts 의 waste-2023 · waste-2030 과 같은 값
  const per = a, full = Math.floor(b / per), part = b / per - full;   // 45 개 + 0.65 개
  const COLS = 10, S = 22, G = 4, total = full + 1;
  const rows = Math.ceil(total / COLS);
  const W = 120 + COLS * (S + G), H = Math.max(rows * (S + G), S) + 30;
  const blocks = [];
  for (let i = 0; i < total; i++) {
    const x = 120 + (i % COLS) * (S + G), y = 22 + Math.floor(i / COLS) * (S + G);
    const w = i < full ? S : S * part;
    blocks.push(<rect key={i} x={x} y={y} width={w} height={S} fill="#0b3f8c" />);
    if (i === full) blocks.push(<rect key="o" x={x} y={y} width={S} height={S} fill="none" stroke="#0b3f8c" strokeDasharray="3 2" />);
  }
  if (!statByKey('waste-2030') || !statByKey('waste-2023')) throw new Error('WasteBlocks: 숫자 key 없음');
  return (
    <svg viewBox={`0 0 ${W} ${H + 56}`} className={s.blocks}>
      <text x={0} y={14} fontSize={13} fill="#4b5563">한 칸 = 2,355개</text>
      <text x={0} y={52} fontSize={15} fontWeight={700} fill="#111214">2023 실적</text>
      <rect x={120} y={36} width={S} height={S} fill="#6b7280" />
      <text x={120 + S + 8} y={52} fontSize={13} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">2,355</text>
      <g transform="translate(0,44)">
        <text x={0} y={38} fontSize={15} fontWeight={700} fill="#111214">2030 전망</text>
        <text x={0} y={58} fontSize={13} fill="#4b5563" fontFamily="IBM Plex Mono, monospace">107,500</text>
        {blocks}
      </g>
    </svg>
  );
}
