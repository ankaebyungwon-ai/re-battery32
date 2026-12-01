/*
 * 실험실 — LAB 02 가상 ESP32 실험대. (LAB 01 실측 기록은 이번 판에서 뺌)
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import s from './lab.module.css';

export const metadata: Metadata = { title: '실험실', description: '읽은 것을 손으로 확인하는 곳. ESP32로 만든 배터리 관리 장치 모의실험.' };

export default function Lab() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실' }]} />
        <p className={`label ${s.kicker}`}>LAB · 직접 재 본 기록</p>
        <h1>실험실</h1>
        <p className="lead">읽은 것을 손으로 확인하는 곳입니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <ul className={s.list}>
          <li className={s.item}>
            <p className="label mono">LAB 02 · 모의실험</p>
            <h2>가상 ESP32 실험대</h2>
            <p>ESP32로 만든 배터리 관리 장치(BMS) 축소 모형을 3D로 옮긴 실험대입니다. 조립 순서를 따라 하고, 전압 · 전류 · 온도가 기준을 넘을 때 스스로 회로를 끊는지 확인합니다.</p>
            <p className={`mono ${s.meta}`}>조립 10단계 · 판정 4단계 · 센서 40종</p>
            <p className={s.go}><Link href="/lab/virtual-esp32">실험대 열기 →</Link></p>
          </li>
        </ul>
      </div></div>
    </>
  );
}
