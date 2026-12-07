/*
 * 실험실 — LAB 02 가상 ESP32 실험대, LAB 03 보드 작업대. (LAB 01 실측 기록은 이번 판에서 뺌)
 * 대표 그림은 각 실험실 화면을 이 사이트에서 직접 찍은 것이다(public/lab/thumbs, rbtest/lab_thumbs.py).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import s from './lab.module.css';

export const metadata: Metadata = { title: '실험실', description: '읽은 것을 손으로 확인하는 곳. ESP32로 만든 배터리 관리 장치 모의실험과, 보드 세 개를 3D로 뜯어 보고 3D 작업대에서 배선해 보는 곳.' };

const LABS = [
  {
    no: 'LAB 02', kind: '모의실험', title: '가상 ESP32 실험대', href: '/lab/virtual-esp32',
    img: '/lab/thumbs/esp32.webp', alt: '브레드보드 두 장 위에 ESP32와 센서 · 릴레이 · 화면을 꽂아 만든 배터리 관리 장치 3D 모형',
    body: 'ESP32로 만든 배터리 관리 장치(BMS) 축소 모형을 3D로 옮긴 실험대입니다. 조립 순서를 따라 하고, 전압 · 전류 · 온도가 기준을 넘을 때 스스로 회로를 끊는지 확인합니다.',
    meta: ['조립 10단계', '판정 4단계', '센서 40종'], go: '실험대 열기',
  },
  {
    no: 'LAB 03', kind: '모의실험', title: '보드 작업대', href: '/lab/boards',
    img: '/lab/thumbs/boards.webp', alt: '코드로 그린 Arduino Uno R3 3D 모델',
    body: 'BMS의 두뇌가 되는 Arduino Uno · ESP32 · NodeMCU를 3D로 돌려 보고 부품 하나하나를 알아봅니다. 부품 찾기 퀴즈와 분해 · 조립을 하고, 3D 작업대에서 빛나는 핀을 따라 점퍼선을 이어 전지 전압 · 온도를 재고 위험하면 끊는 회로를 만들고, 센서 40종으로 자유 배선도 해 봅니다.',
    meta: ['보드 3종', '부품 37개', '배선 미션 4개', '자유 배선'], go: '작업대 열기',
  },
];

export default function Lab() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실' }]} />
        <p className={`label ${s.kicker}`}>LAB · 직접 해 보는 곳</p>
        <h1>실험실</h1>
        <p className="lead">읽은 것을 손으로 확인하는 곳입니다. 두 실험실 모두 브라우저에서 바로 열립니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <ul className={s.cards}>
          {LABS.map((l) => (
            <li key={l.href} className={s.card}>
              <Link href={l.href} className={s.thumb} tabIndex={-1} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.img} alt="" width={960} height={600} loading="lazy" decoding="async" />
                <span className={`mono ${s.thumbTag}`}>{l.no}</span>
              </Link>
              <div className={s.cardBody}>
                <p className="label mono">{l.no} · {l.kind}</p>
                <h2><Link href={l.href}>{l.title}</Link></h2>
                <p className={s.cardText}>{l.body}</p>
                <ul className={s.chips} aria-label="규모">{l.meta.map((m) => <li key={m}>{m}</li>)}</ul>
                <p className={s.go}><Link href={l.href}>{l.go} →</Link></p>
              </div>
            </li>
          ))}
        </ul>
      </div></div>
    </>
  );
}
