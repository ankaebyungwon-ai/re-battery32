/*
 * EvidenceTag — 근거 등급 표시. 색만으로 구분하지 않도록 항상 글자를 함께 쓴다.
 * TierLegend — 네 등급 범례
 */
import { TIER_LABEL, type Tier } from '@/data/stats';
import s from './EvidenceTag.module.css';

export default function EvidenceTag({ tier }: { tier: Tier }) {
  return <span className={`${s.tag} ${s[tier]}`}>{TIER_LABEL[tier]}</span>;
}

const NOTE: Record<Tier, string> = {
  academic: '동료심사를 거친 논문',
  policy: '법령 · 정부 발표 · 공공기관 자료',
  company: '기업이 스스로 밝힌 수치 (외부 검증 전)',
  author: '문헌을 읽고 조사자가 정리한 판단',
};

export function TierLegend() {
  return (
    <dl className={s.legend} aria-label="근거 등급 범례">
      {(Object.keys(TIER_LABEL) as Tier[]).map((t) => (
        <div key={t}>
          <dt><EvidenceTag tier={t} /></dt>
          <dd>{NOTE[t]}</dd>
        </div>
      ))}
    </dl>
  );
}
