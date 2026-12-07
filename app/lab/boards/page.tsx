/*
 * LAB 03 · 보드 작업대
 * 배터리 관리 장치(BMS)의 두뇌가 되는 보드 세 개(Arduino Uno R3, ESP32 DevKitC V4, NodeMCU 1.0)를
 * 코드로 만든 3D 모델로 뜯어 보고, 작업대에서 배선 미션을 해 본다.
 * 구성은 robotics-lab-app.vercel.app(8개 보드 3D 실습)을 참고했고, 내용 · 모델 · 미션은 이 사이트 주제에 맞춰 새로 만들었다.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import BoardLab from '@/components/boardlab/BoardLab';
import s from '../lab.module.css';

export const metadata: Metadata = {
  title: '보드 작업대',
  description: 'Arduino Uno R3 · ESP32 DevKitC V4 · NodeMCU(ESP8266)를 3D로 돌려 보고, 부품 찾기 퀴즈 · 분해 조립 · 배터리 전압 · 온도 · 차단 배선 미션과 센서 40종 자유 배선을 해 보는 모의실험대.',
};

export default function BoardsLab() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <Breadcrumb items={[{ label: '실험실', href: '/lab' }, { label: '보드 작업대' }]} />
        <p className={`label mono ${s.kicker}`}>LAB 03 · 모의실험</p>
        <h1>보드 작업대</h1>
        <p className="lead">배터리 관리 장치(BMS)의 두뇌가 되는 보드 세 개(Uno · ESP32 · NodeMCU)를 3D로 뜯어 봅니다. 부품을 하나씩 알아보고, 퀴즈와 조립으로 확인한 다음, 작업대에서 전지 전압 · 온도를 재고 위험하면 회로를 끊는 배선을 직접 이어 봅니다.</p>
      </div></div>

      <BoardLab />

      <section className="section" aria-labelledby="h-limits">
        <div className="wrap">
          <h2 id="h-limits">한계</h2>
          <ul className={s.limits}>
            <li><b>모델은 축척 도면이 아닙니다.</b> 부품 자리와 핀 순서는 제조사 문서와 사진을 보고 맞췄지만, 작은 칩 저항 · 배선 무늬는 장식이고 크기도 근사값입니다.</li>
            <li><b>작업대는 회로를 계산하지 않습니다.</b> 정해진 선과 비교하고, 합선 · 3.3 V 핀 과전압 같은 대표적인 위험만 규칙으로 찾습니다. 실제 회로에서 전류 · 전압이 어떻게 흐르는지는 시뮬레이션하지 않습니다.</li>
            <li><b>모의 측정값은 이상적인 값입니다.</b> 전압 센서의 분배비는 정확히 5로, ADC는 직선으로 계산했습니다. 실제 ESP32 ADC는 양 끝이 휘고, DHT11은 ±2 °C 정도 오차가 있습니다.</li>
            <li><b>판정 기준은 이 사이트의 모형 값입니다.</b> 32 · 38 · 45 °C는 LAB 02 축소 모형의 펌웨어 값이고, 4.20 V · 3.00 V는 18650 리튬이온 전지에서 흔한 값을 가정한 것입니다. 실제 전지는 제조사 데이터시트를 따릅니다.</li>
            <li><b>자유 배선은 센서마다 따로 돌립니다.</b> 센서의 핀 · 가상 신호 · 예제 코드는 LAB 02 센서 40종 화면의 정의를 그대로 쓰고(잡음 · 고장 · 필터는 뺌), 여러 센서를 한 보드에서 함께 돌리는 합친 코드는 만들어 주지 않습니다. 핀마다 필요한 성질(아날로그 · PWM · 인터럽트 · 출력)은 Uno 예제 코드에서 읽어 정했습니다.</li>
            <li><b>NodeMCU 자유 배선 코드는 Uno 판에서 만듭니다.</b> 센서 정의에 NodeMCU 판이 따로 없어서, Uno 판 예제 코드에 이은 핀(GPIO 번호) · 115200 baud · A0 기준 3.2 V를 넣어 만들었습니다. 아날로그 센서가 두 개 이상이면 A0 하나로는 모자라 자동 배선이 비워 둡니다.</li>
            <li><b>3D 작업대의 모듈은 코드로 그린 모형입니다.</b> 미션 모듈 7개는 부품을 하나씩 만들었고, 센서 40종은 기판 색 · 핀 줄 · 대표 부품만 맞춘 공통 틀이라 실제 모듈과 크기 · 부품 배치가 다릅니다. ESP32 · NodeMCU는 핀이 아래로 나 있어 브레드보드에 꽂은 모습으로 두고, 선은 같은 줄의 바깥 구멍에 꽂습니다.</li>
            <li><b>도면 보기의 보드 그림은 3D 모델을 위에서 찍은 것입니다.</b> 사진이 아니라서 실제 보드와 부품 크기 · 글자가 조금 다릅니다. 이 브라우저에서 3D를 그릴 수 없으면 3D 작업대는 꺼지고, 도면은 단순한 그림으로 바뀝니다. 키보드로 핀을 고를 때는 도면 보기를 씁니다.</li>
            <li><b>릴레이 모듈은 종류마다 다릅니다.</b> 신호가 LOW일 때 붙는 모듈이 많고, 5 V 모듈 중에는 ESP32의 3.3 V 신호로 움직이지 않는 것도 있습니다.</li>
          </ul>
          <p className={s.src}>
            출처: Arduino Uno Rev3 문서(docs.arduino.cc) · Espressif ESP32-DevKitC V4 사용자 안내서와 ESP32 · ESP32-WROOM-32E 데이터시트 · NodeMCU DevKit V1.0 핀 정의(2015) · Espressif ESP8266EX 데이터시트 · Aosong DHT11 데이터시트.
            구성은 <a href="https://robotics-lab-app.vercel.app/" rel="noopener">Robotics Lab</a>(보드 8종 3D 실습)을 참고했습니다.
            온도 판정 · 차단 규칙은 <Link href="/lab/virtual-esp32">LAB 02 가상 ESP32 실험대</Link>와 같습니다.
          </p>
        </div>
      </section>
    </>
  );
}
