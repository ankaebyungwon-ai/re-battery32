/*
 * /life-scenes.json — 홈 순환 애니메이션 장면 그림 (빌드 때 한 번 만들어 정적 파일로)
 * 그림이 커서 HTML 에 넣지 않고, 홈의 LifeStory 가 따로 받아 온다.
 */
import { drawLifeScenes } from '@/lib/lifeScenes';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(drawLifeScenes());
}
