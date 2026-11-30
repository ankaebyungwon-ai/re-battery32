/*
 * StatCard — 큰 숫자 + 무엇의 숫자인지 + 한두 문장 + 출처 + 근거 등급
 * 숫자는 data/stats.ts 의 key 로 불러오거나(statKey), 주제 페이지에서 직접 넘긴다.
 * 출처가 남지 않은 숫자(todo)는 화면에 '출처 확인 중'으로 드러낸다 — 숨기지 않는다.
 */
import { statByKey, POLICY, type Tier } from '@/data/stats';
import Cite from './Cite';
import EvidenceTag from './EvidenceTag';
import s from './StatCard.module.css';

type Direct = { value: string; label: string; tier: Tier; refs?: number[]; policy?: string[]; children?: React.ReactNode };
type Props = ({ statKey: string } & { children?: React.ReactNode }) | Direct;

export default function StatCard(props: Props) {
  const st = 'statKey' in props ? statByKey(props.statKey) : props;
  if (!st) throw new Error(`StatCard: 없는 숫자 key ${'statKey' in props ? props.statKey : ''}`);
  const todo = 'todo' in st ? (st as { todo?: string }).todo : undefined;
  const note = 'note' in st ? (st as { note?: string }).note : undefined;
  return (
    <div className={s.card}>
      <p className={s.value}>{st.value}</p>
      <p className={s.label}>{st.label}</p>
      {(props.children || note) && <div className={s.body}>{props.children ?? <p>{note}</p>}</div>}
      <p className={s.src}>
        <EvidenceTag tier={st.tier} />
        {st.refs && st.refs.length > 0 && <Cite ids={st.refs} />}
        {st.policy?.map((p) => {
          const ps = POLICY.find((x) => x.id === p);
          return ps ? <a key={p} className={s.pol} href={ps.url} rel="noopener" target="_blank">{ps.org} ({ps.date.slice(0, 7)})<span className="vh"> — 새 창</span></a> : null;
        })}
        {todo && <span className={s.todo}>출처 확인 중</span>}
      </p>
    </div>
  );
}
