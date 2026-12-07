/*
 * layout.tsx — 모든 페이지 공통 틀
 * 본문 바로가기 → 헤더(메뉴 · 16개 주제) → <main id="main"> → 푸터
 * PageTransitions: 페이지를 옮길 때 화면 전환 (globals.css 의 ::view-transition-*)
 */
import type { Metadata, Viewport } from 'next';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageTransitions from '@/components/PageTransitions';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: { default: SITE.homeTitle, template: `%s | ${SITE.name}` },
  description: SITE.description,
  robots: { index: false, follow: false },   // 학생 과제물: 검색 노출 안 함
  openGraph: { siteName: SITE.name, locale: 'ko_KR', type: 'website' },
};

export const viewport: Viewport = {
  themeColor: '#0b3f8c',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">본문 바로가기</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <PageTransitions />
      </body>
    </html>
  );
}
