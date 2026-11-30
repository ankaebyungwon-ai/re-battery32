import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';

export const metadata: Metadata = { title: '가상 ESP32 실험대', description: 'ESP32 배터리 관리 장치를 3D로 옮긴 모의실험대.' };

export default function VirtualEsp32() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실', href: '/lab' }, { label: '가상 ESP32 실험대' }]} />
        <p className="label" style={{ marginTop: 20 }}>LAB 02 · 모의실험</p>
        <h1>가상 ESP32 실험대</h1>
      </div></div>
      <div className="section"><div className="wrap">
        <Pending step={7}>esp32-bms-lab3d v9 3D 회로 시뮬레이션을 흰 바탕 · 검은 글자 디자인으로 옮겨 넣기</Pending>
      </div></div>
    </>
  );
}
