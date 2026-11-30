/*
 * 실험실 — LAB 01(실측)은 원자료를 받은 뒤 추가. 지금은 LAB 02만.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';

export const metadata: Metadata = { title: '실험실', description: '읽은 것을 손으로 확인하는 곳. ESP32로 만든 배터리 관리 장치 모의실험.' };

export default function Lab() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실' }]} />
        <p className="label" style={{ marginTop: 20 }}>LAB · 직접 재 본 기록</p>
        <h1>실험실</h1>
        <p className="lead">읽은 것을 손으로 확인하는 곳입니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line)' }}>
          <li style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
            <p className="label mono">LAB 02 · 모의실험</p>
            <h2 style={{ fontSize: 22, margin: '4px 0 6px' }}>가상 ESP32 실험대</h2>
            <p style={{ color: 'var(--ink-2)' }}>ESP32 배터리 관리 장치를 3D로 옮긴 실험대입니다. 7단계에서 채웁니다.</p>
            <p style={{ marginTop: 8 }}><Link href="/lab/virtual-esp32">실험대 열기 →</Link></p>
          </li>
        </ul>
      </div></div>
    </>
  );
}
