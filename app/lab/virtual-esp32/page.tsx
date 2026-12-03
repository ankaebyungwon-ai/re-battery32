/*
 * LAB 02 · 가상 ESP32 실험대
 * 실험대 본체는 정적 파일(public/lab/esp32/)로 그대로 옮겨 왔고, 디자인만 흰 바탕 · 검은 글자로 바꿨다(rb-theme.css).
 * 이 페이지는 실험대 소개 · 들어가는 문 · 판정 규칙 · 한계를 적는다.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import EvidenceTag from '@/components/EvidenceTag';
import s from '../lab.module.css';

export const metadata: Metadata = {
  title: '가상 ESP32 실험대',
  description: 'ESP32로 만든 배터리 관리 장치(BMS) 축소 모형을 3D로 옮긴 모의실험대. 조립 10단계, 4단계 판정과 자동 차단, 센서 40종 가상 실습.',
};

const BASE = '/lab/esp32';

const DOORS = [
  { href: `${BASE}/index.html`, no: '1', title: '3D 조립 · 실험', body: '브레드보드 2장과 ESP32 위에 부품을 한 단계씩 꽂아 BMS를 만들고, 내장 시뮬레이터로 부하를 켜고 온도를 올려 판정과 차단을 확인합니다.', note: '조립 10단계 + 부품 준비 · 점검 · 코드 · 실험' },
  { href: `${BASE}/sensors.html`, no: '2', title: '센서 40종', body: '센서 키트의 1~40번 모듈마다 가상 신호를 만들고, 잡음과 고장(단선 · 단락 · 값 멈춤)을 넣어 판정이 어떻게 바뀌는지 봅니다. 예제 코드와 예시 회로가 함께 있습니다.', note: '예제 코드 80개(40종 × Uno · ESP32)' },
];

/* 펌웨어 config.h 의 4단계 판정 값 (public/lab/esp32/lab.js 에 든 펌웨어 원문과 같음) */
const RULES = [
  { name: '과전압', unit: 'V', v: ['5.25', '5.40', '5.60'] },
  { name: '저전압', unit: 'V', v: ['4.40', '4.20', '4.00'] },
  { name: '과전류', unit: 'mA', v: ['15.0', '18.0', '23.5'] },
  { name: '과열', unit: '°C', v: ['32', '38', '45'] },
];

export default function VirtualEsp32() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실', href: '/lab' }, { label: '가상 ESP32 실험대' }]} />
        <p className={`label mono ${s.kicker}`}>LAB 02 · 모의실험</p>
        <h1>가상 ESP32 실험대</h1>
        <p className="lead">배터리 대신 USB 5V와 키트 부품으로 만든 배터리 관리 장치(BMS) 축소 모형을 3D로 옮겼습니다. 조립 순서를 따라 하고, 전압 · 전류 · 온도가 기준을 넘을 때 장치가 스스로 회로를 끊는지 확인합니다.</p>
        <p className={s.cta}><a className={s.primary} href={`${BASE}/index.html`}>실험대 열기 →</a> <span className={s.ctaNote}>새 화면에서 열립니다 · 넓은 화면 권장</span></p>
      </div></div>

      <section className="section" aria-labelledby="h-doors">
        <div className="wrap">
          <h2 id="h-doors">두 가지 화면</h2>
          <ol className={s.doors}>
            {DOORS.map((d) => (
              <li key={d.href}>
                <a href={d.href}>
                  <span className={`mono ${s.doorNo}`}>{d.no}</span>
                  <span className={s.doorT}>{d.title}</span>
                  <span className={s.doorB}>{d.body}</span>
                  <span className={`mono ${s.doorN}`}>{d.note}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="kicker">센서를 여러 개 꽂고 핀을 직접 정해 보는 연습은 <Link href="/lab/boards">LAB 03 보드 작업대</Link>의 자유 배선에서 할 수 있습니다. 이 센서 40종 정의를 그대로 쓰고, 같은 온도 기준(32 · 38 · 45 °C)으로 판정과 차단을 배선부터 해 보는 미션도 있습니다.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="h-rules">
        <div className="wrap">
          <h2 id="h-rules">판정 규칙: 네 단계, 위험이면 차단</h2>
          <p className="lead">장치는 0.1초마다 재고 1초마다 판정합니다. 기준을 넘으면 정상 → 주의 → 경고 → 위험으로 올라가고, 위험이 되면 릴레이가 부하를 끊은 채로 잠깁니다(리셋 버튼을 눌러야 풀림).</p>
          <div className={`kicker ${s.tablewrap}`} role="region" aria-labelledby="h-rules" tabIndex={0}>
            <table className={s.rules}>
              <caption>펌웨어 설정값 <EvidenceTag tier="author" /> — 이 축소 모형에 맞춰 정한 값입니다.</caption>
              <thead><tr><th scope="col">항목</th><th scope="col">주의</th><th scope="col">경고</th><th scope="col">위험 · 차단</th></tr></thead>
              <tbody>
                {RULES.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.name} <small>({r.unit})</small></th>
                    {r.v.map((v, i) => <td key={i} className="mono">{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="kicker">온도는 오르는 속도도 봅니다. 지금 속도로 45°C에 5분 안에 닿을 것 같으면, 아직 45°C가 아니어도 경고를 띄웁니다. <Link href="/topics/safety">06 안전 관리</Link>에서 본 것처럼 열폭주는 온도가 오르며 스스로 커지는 고리입니다. 이 모형은 그 고리에 들어서기 전에 온도 상승을 알아채고 회로를 끊는 방식을 작게 흉내 냅니다(조사자 판단).</p>
        </div>
      </section>

      <section className="section" aria-labelledby="h-limits">
        <div className="wrap">
          <h2 id="h-limits">한계</h2>
          <ul className={s.limits}>
            <li>기준값은 USB 5V로 움직이는 이 모형에 맞춘 것이라, 실제 ESS나 전기차 배터리에 그대로 쓸 수 없습니다.</li>
            <li>시뮬레이터의 값은 가상 데이터입니다. 실측 기록이 아닙니다.</li>
            <li>3D 화면은 WebGL을 쓰는 브라우저에서 열립니다. 실제 보드 연결(Web Serial)은 데스크톱 Chrome · Edge에서만 됩니다.</li>
          </ul>
          <p className="kicker">이어 읽기: <Link href="/topics/safety">06 안전 관리</Link> · <Link href="/topics/soh-diagnosis">05 잔존수명 진단</Link> · <Link href="/topics/traceability">09 이력관리</Link></p>
          <p className={s.src}>실험대 원본 코드: <a href="https://github.com/ankaebyungwon-ai/esp32-bms-lab3d">github · esp32-bms-lab3d</a> (v9). 3D 표시는 three.js(MIT 라이선스)를 사이트 안에 담아 씁니다.</p>
        </div>
      </section>
    </>
  );
}
