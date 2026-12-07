/* 주제 머리의 장치 그림 — 빌드 때 16개를 정적 SVG 로 만든다 (lib/topicArt.ts) */
import { TOPICS } from '@/data/topics';
import { drawTopicArt } from '@/lib/topicArt';

export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return new Response(drawTopicArt(slug), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
