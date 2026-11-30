/*
 * Pending — 아직 채우지 않은 자리. 무엇이 몇 단계에서 들어오는지 적어 둔다.
 * 9단계(검증 · 배포) 전에 전부 사라져야 한다.
 */
export default function Pending({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <div className="pending" role="note">
      <b>{step}단계에서 채움</b> — {children}
    </div>
  );
}
