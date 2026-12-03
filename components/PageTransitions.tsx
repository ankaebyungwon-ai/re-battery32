'use client';
/*
 * PageTransitions — 페이지를 옮겨 갈 때 화면이 부드럽게 바뀌게 한다 (View Transitions API)
 *
 *  - 사이트 안 링크를 누르면 브라우저가 지금 화면을 찍어 두고(document.startViewTransition),
 *    새 페이지가 그려진 뒤 옛 화면은 위로 조금 빠지며 사라지고 새 화면이 아래에서 올라온다(중간 세기, 약 0.4초).
 *    이전 주제(rel=prev) · 이동 경로 · 홈으로 가는 링크는 위아래가 반대(html[data-vt=back]).
 *    움직임 모양은 globals.css 의 ::view-transition-* 가 정한다. 머리글은 따로 이름을 붙여 제자리에 둔다.
 *  - 실제 이동은 Next 라우터(router.push)가 한다. 새 주소가 화면에 반영되면(usePathname) 전환을 끝낸다.
 *    늦어지면 1.5초 뒤 그냥 끝낸다(그동안 화면이 멈춰 보이지 않게).
 *  - 손대지 않는 경우: 같은 페이지 안(#) 이동, 새 탭 · 수정키 클릭, 다른 사이트, 파일(.html · .pdf 등),
 *    전환을 지원하지 않는 브라우저, '동작 줄이기' 설정. 이때는 원래대로 이동한다.
 *  - 실험실(/lab/esp32/*.html)처럼 페이지를 새로 여는 이동은 CSS @view-transition 이 맡는다.
 */
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function PageTransitions() {
  const router = useRouter();
  const path = usePathname();
  const done = useRef<(() => void) | null>(null);

  // 새 페이지가 그려졌다 → 기다리던 전환을 끝낸다
  useEffect(() => { done.current?.(); done.current = null; }, [path]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (typeof document.startViewTransition !== 'function' || reduce.matches) return;
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!(a instanceof HTMLAnchorElement)) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return;          // 정적 파일은 브라우저가 연다
      if (url.pathname === location.pathname) return;           // 같은 페이지 안 이동은 그대로
      e.preventDefault();                                       // Next Link 도 이걸 보고 스스로 이동하지 않는다
      const href = url.pathname + url.search + url.hash;
      const back = a.rel === 'prev' || url.pathname === '/' || !!a.closest('nav[aria-label="현재 위치"]');
      const html = document.documentElement;
      html.dataset.vt = back ? 'back' : 'fwd';
      const vt = document.startViewTransition(() => new Promise<void>((resolve) => {
        const t = window.setTimeout(resolve, 1500);
        done.current = () => { window.clearTimeout(t); resolve(); };
        router.push(href);
      }));
      vt.finished.finally(() => { delete html.dataset.vt; });
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
