/*
 * Figure — 그림 번호와 캡션을 단 그림 틀
 *   <Figure n={1} caption="…" concept>  <svg …/>  </Figure>
 * - 그림 안의 SVG 는 role="img" 로 감싸고 캡션을 이름으로 쓴다(aria-labelledby)
 * - concept: 출처 없는 개념 그림이라는 표시
 * - cite: 캡션 끝에 붙일 출처 번호
 * - interactive: 안에 링크 · 버튼이 있는 그림. role="img" 를 쓰면 그 안의 조작부가 가려지므로
 *   이때는 <figure aria-labelledby> 로만 이름을 단다.
 */
import { useId } from 'react';
import Cite from './Cite';
import s from './Figure.module.css';

interface Props {
  n: number;
  caption: React.ReactNode;
  concept?: boolean;
  cite?: number[];
  wide?: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

export default function Figure({ n, caption, concept, cite, wide, interactive, children }: Props) {
  const id = useId();
  return (
    <figure className={`${s.fig} ${wide ? s.wide : ''}`} aria-labelledby={interactive ? id : undefined}>
      {interactive
        ? <div className={s.frame}>{children}</div>
        : <div className={s.frame} role="img" aria-labelledby={id}>{children}</div>}
      <figcaption id={id} className={s.cap}>
        <b>그림 {n}</b>
        {concept && <span className={s.concept}>개념 그림</span>}
        <span>{caption}</span>
        {cite && cite.length > 0 && <Cite ids={cite} />}
      </figcaption>
    </figure>
  );
}
