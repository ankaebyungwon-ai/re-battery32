import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="pagehead"><div className="wrap">
      <p className="label mono">404</p>
      <h1>이 주소에는 페이지가 없습니다</h1>
      <p className="lead">주소를 다시 확인하거나 아래에서 이어 가세요.</p>
      <ul className="kicker">
        <li><Link href="/">홈</Link></li>
        <li><Link href="/topics">14개 주제 한눈에</Link></li>
        <li><Link href="/references">참고문헌</Link></li>
      </ul>
    </div></div>
  );
}
