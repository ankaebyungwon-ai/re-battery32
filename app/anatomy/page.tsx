import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';

export const metadata: Metadata = { title: '배터리팩 해부도', description: '배터리팩을 셀 · 모듈 · BMS · 트레이와 냉각판으로 나눠 들여다보는 해부도.' };

export default function Anatomy() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '해부도' }]} />
        <h1>배터리팩 한 대를 열어 보면</h1>
        <p className="lead">셀이 모여 모듈이 되고, 모듈이 모여 팩이 됩니다. 어느 층에서 떼어 내느냐에 따라 재제조 · 재사용 · 재활용이 갈립니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <Pending step={6}>부위 4곳 선택(?part=cell · module · bms · case), 덮개 열어 보기, 왜 구조를 알아야 할까</Pending>
      </div></div>
    </>
  );
}
