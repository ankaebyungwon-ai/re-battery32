import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import Pending from '@/components/Pending';

export const metadata: Metadata = { title: '사이트 소개', description: '왜 14개의 주제인지, 근거를 어떻게 다루는지, 무엇을 바로잡았는지.' };

export default function About() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '사이트 소개' }]} />
        <h1>왜 14개의 주제인가</h1>
        <p className="lead">폐배터리 활용방안은 리사이클링 공정 하나로 끝나지 않습니다. 네 가지 질문으로 나눠 열네 개의 주제를 골랐습니다.</p>
      </div></div>
      <div className="section"><div className="wrap">
        <Pending step={8}>요약 숫자 · 네 개의 질문 · 읽는 법 · 근거 원칙과 바로잡은 기록 · 만든 방법 · 색과 그림 · 고지</Pending>
      </div></div>
    </>
  );
}
