/*
 * 보드 작업대(LAB 03) — 보드 두 개의 부품 · 핀 · 수업 내용.
 * 좌표는 mm, 보드 가운데가 (0, 0). x는 오른쪽, z는 화면 아래쪽(앞), 높이는 3D 모델에서 정한다.
 * 부품 자리는 실제 보드 사진 · 도면을 보고 맞췄지만 축척 도면은 아니다(한계 절에 적음).
 *
 * 출처
 *  - Arduino Uno Rev3 데이터시트 · 문서 (docs.arduino.cc/hardware/uno-rev3)
 *  - Espressif ESP32-DevKitC V4 사용자 안내서 (핀 J2 · J3 표, 부품 목록)
 *  - Espressif ESP32 / ESP32-WROOM-32E 데이터시트
 */

export type BoardKey = 'uno' | 'esp32' | 'nodemcu';
export type PinKind = 'power' | 'gnd' | 'digital' | 'analog' | 'bus' | 'ctrl' | 'flash' | 'nc';

export const PIN_KIND_LABEL: Record<PinKind, string> = {
  power: '전원', gnd: '접지(GND)', digital: '디지털', analog: '아날로그', bus: '통신(UART · I²C · SPI)', ctrl: '제어(RESET · EN · BOOT)', flash: '플래시 전용(쓰지 않음)', nc: '연결 없음',
};
/* 핀 색 — 범주색이라 항상 이름표 글자와 함께 쓴다. 색약 검사는 scripts/test-boardlab.mts 에서 */
export const PIN_KIND_COLOR: Record<PinKind, string> = {
  power: '#d1352b', gnd: '#59616b', digital: '#2a6fdb', analog: '#1d9a6c', bus: '#6a2c91', ctrl: '#e08a00', flash: '#9aa1ab', nc: '#c9ced6',
};

export interface Pin { name: string; kind: PinKind; note?: string }
export interface Header {
  id: string;
  x: number; z: number;          // 1번 핀 자리
  step: [number, number];        // 다음 핀까지 (dx, dz)
  female: boolean;               // 암 헤더(Uno) / 수 헤더(ESP32 · NodeMCU, 핀이 아래로)
  up?: boolean;                  // 수 헤더인데 핀이 위로 (Uno ICSP)
  pins: Pin[];
}

export type PartKind =
  | 'dip' | 'usbB' | 'qfn' | 'jack' | 'sot223' | 'cap' | 'header' | 'led' | 'tact' | 'xtal'
  | 'module' | 'antenna' | 'microUsb' | 'smdBtn' | 'resPair';

export interface Part {
  id: string;
  no: number;
  name: string;
  short: string;                  // 이름표 · 조립 접시에 쓰는 짧은 이름
  kind: PartKind;
  at: [number, number];           // 가운데 (x, z)
  size: [number, number, number]; // 가로(x) · 세로(z) · 높이(y) mm
  color?: string;
  headers?: string[];             // kind === 'header' 일 때 묶인 핀 줄
  y?: number;                     // 기판 윗면보다 높이 놓일 때 (모듈 위 LED 등)
  module?: { w: number; d: number; dx: number; color: string; lines: string[]; castN: number; castPitch: number; endN: number };
  desc: string;                   // 수업 · 선택 카드
  q: string;                      // 퀴즈 문제 ("~을 찾아보세요")
}

export interface Spec { k: string; v: string }
export interface PinGroup { title: string; body: string }

export interface Board {
  key: BoardKey;
  name: string;
  maker: string;
  year: string;
  tagline: string;
  intro: string;
  size: [number, number];         // PCB 가로 · 세로 mm
  pcb: string;                    // 기판 색
  silk: string;                   // 실크 인쇄 색
  holes: [number, number][];
  logic: string;
  short: string;                  // 'Uno' · 'ESP32' · 'NodeMCU'
  ide: string;                    // Arduino IDE 보드 이름
  baud: number;
  adc: { ref: number; max: number }; // 아날로그 입력 전 범위(V)와 최댓값
  hot: string[];                  // 3.3 V 핀에 닿으면 안 되는 보드 전원 핀
  style: { trace: string; via: string; labelOff: number; rowZ: number; decor: number; seed: number; qfn: string; ldo: string; bottom: string };
  quick: Spec[];
  specs: Spec[];
  strengths: string[];
  pitfalls: string[];
  pinGroups: PinGroup[];
  firstCode: { title: string; code: string };
  here: string;                   // 이 사이트에서 쓰는 곳
  facts: string[];
  parts: Part[];
  headers: Header[];
  silkText: { t: string; x: number; z: number; size: number; rot?: number }[];
}

const P = 2.54;
const pins = (list: string, kind: PinKind | ((n: string) => PinKind), notes: Record<string, string> = {}): Pin[] =>
  list.split(' ').map((name) => ({ name, kind: typeof kind === 'function' ? kind(name) : kind, ...(notes[name] ? { note: notes[name] } : {}) }));

/* ───────────── Arduino Uno R3 ───────────── */
const unoDigital = (n: string): PinKind => (n === 'GND' ? 'gnd' : n === 'AREF' ? 'power' : n === 'SCL' || n === 'SDA' ? 'bus' : 'digital');
const UNO_NOTES: Record<string, string> = {
  D13: '내장 LED "L"과 연결 · SPI SCK', D12: 'SPI MISO', D11: '~ PWM · SPI MOSI', D10: '~ PWM · SPI SS', D9: '~ PWM', D6: '~ PWM', D5: '~ PWM', D3: '~ PWM · 인터럽트 1', D2: '인터럽트 0',
  D1: 'TX — USB 통신과 함께 씀', D0: 'RX — USB 통신과 함께 씀', SDA: 'I²C 데이터 (A4와 같은 선)', SCL: 'I²C 클럭 (A5와 같은 선)', AREF: '아날로그 기준 전압 입력',
  A4: 'I²C SDA와 같은 선', A5: 'I²C SCL과 같은 선', '3.3V': '최대 50 mA', Vin: '전원 잭과 같은 7~12 V', IOREF: '이 보드의 논리 전압(5 V)을 알려 주는 핀', RESET: 'LOW로 당기면 재시작',
  MISO: 'ICSP · SPI', MOSI: 'ICSP · SPI', SCK: 'ICSP · SPI',
};

const UNO: Board = {
  key: 'uno',
  name: 'Arduino Uno R3',
  maker: 'Arduino',
  year: '2010',
  tagline: '거의 모두가 처음 잡는 보드',
  intro: '세계에서 가장 많이 쓰는 학습용 보드입니다. 8비트 ATmega328P 하나에 5 V 논리를 써서 실수에 너그럽고, 점퍼선을 납땜 없이 꽂을 수 있습니다. 이 사이트의 센서 40종 예제도 Uno 판이 따로 있습니다.',
  size: [68.6, 53.4],
  pcb: '#0f7f8c',
  silk: '#f4f7f6',
  holes: [[-20.3, 24.1], [-19.0, -24.0], [31.8, 19.1], [31.8, -8.8]],
  logic: '5 V',
  short: 'Uno', ide: 'Arduino Uno', baud: 9600, adc: { ref: 5, max: 1023 }, hot: [],
  style: { trace: 'rgba(160,230,235,.16)', via: 'rgba(210,240,240,.35)', labelOff: 2.9, rowZ: 24.13, decor: 34, seed: 7, qfn: '16U2', ldo: '1117-5.0', bottom: 'UNO R3' },
  quick: [
    { k: '클럭', v: '16 MHz' }, { k: '플래시', v: '32 KB' }, { k: 'RAM', v: '2 KB' },
    { k: '핀', v: '디지털 14 + 아날로그 6' }, { k: '논리 전압', v: '5 V' }, { k: '무선', v: '없음' },
  ],
  specs: [
    { k: '마이크로컨트롤러', v: 'ATmega328P (8비트 AVR)' },
    { k: '클럭', v: '16 MHz' },
    { k: '플래시 메모리', v: '32 KB (부트로더가 0.5 KB 사용)' },
    { k: 'RAM / EEPROM', v: '2 KB / 1 KB' },
    { k: '디지털 핀', v: '14개, 그중 6개 PWM (~3, 5, 6, 9, 10, 11)' },
    { k: '아날로그 입력', v: '6개 (10비트, 0~1023)' },
    { k: '논리 전압', v: '5 V' },
    { k: '전원', v: 'USB 5 V, 또는 전원 잭 · Vin 7~12 V' },
    { k: '핀당 전류', v: '20 mA (절대 최대 40 mA)' },
    { k: '통신', v: 'UART · I²C · SPI' },
    { k: '컴퓨터 연결', v: 'USB-B, ATmega16U2가 변환' },
    { k: '크기 · 무게', v: '68.6 × 53.4 mm, 25 g' },
  ],
  strengths: [
    '5 V 논리와 튼튼한 핀 덕분에 처음 하는 실수를 꽤 견딥니다.',
    '자료가 아주 많아서 막히는 곳마다 이미 답과 예제가 있습니다.',
    '실드(shield)라 부르는 확장 보드를 위에 그대로 꽂아 쓸 수 있습니다.',
    '칩이 소켓에 꽂혀 있어 망가지면 칩만 바꿀 수 있습니다.',
  ],
  pitfalls: [
    '핀 하나에서 20 mA 넘게 뽑지 않습니다. LED에는 저항을, 모터 · 릴레이는 드라이버나 트랜지스터를 거칩니다.',
    '모터 · 서보를 보드 5V 핀에서 돌리지 않습니다. 따로 전원을 주고 GND만 잇습니다.',
    '3.3 V 부품의 신호선을 5 V 핀에 바로 잇지 않습니다. 레벨 변환기를 씁니다.',
    'D0 · D1은 USB 통신과 같은 선이라, 여기에 무언가 꽂혀 있으면 업로드가 실패할 수 있습니다.',
  ],
  pinGroups: [
    { title: '전원', body: '5V · 3.3V는 센서와 모듈에 전기를 주는 출력이고, GND는 회로 전체가 같이 쓰는 기준(0 V)입니다. Vin은 7~12 V 입력입니다. 3.3V 핀은 50 mA까지만 줍니다.' },
    { title: '디지털 핀과 PWM', body: 'D0~D13은 0 V / 5 V로 입력과 출력을 합니다. ~ 표시(3, 5, 6, 9, 10, 11)는 PWM이라 analogWrite()로 밝기 · 속도를 조절합니다.' },
    { title: '아날로그 입력', body: 'A0~A5는 0~5 V를 analogRead()로 읽어 0~1023 숫자로 바꿉니다. 1 칸이 약 4.9 mV입니다. 디지털 핀이 모자라면 D14~D19로도 씁니다.' },
    { title: '통신선', body: 'UART는 D0(RX) · D1(TX), I²C는 SDA · SCL(= A4 · A5), SPI는 D10~D13과 ICSP 헤더입니다.' },
    { title: '인터럽트', body: 'D2 · D3은 프로그램이 다른 일을 하는 중에도 신호에 바로 반응합니다(attachInterrupt).' },
  ],
  firstCode: {
    title: '첫 스케치: 내장 LED 깜빡이기',
    code: `// 보드의 LED "L"은 D13에 이미 연결되어 있어요.
// LED_BUILTIN 은 그 핀의 이름이에요.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);     // D13을 출력으로
  Serial.begin(9600);               // 컴퓨터와 USB 통신 시작
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // 5 V — LED 켜짐
  Serial.println("켜짐");            // 시리얼 모니터에 보임
  delay(500);                       // 0.5초 기다림
  digitalWrite(LED_BUILTIN, LOW);   // 0 V — LED 꺼짐
  Serial.println("꺼짐");
  delay(500);
}`,
  },
  here: '센서 40종 예제의 Uno 판',
  facts: [
    'Uno는 이탈리아어로 "하나"입니다. Arduino 1.0 소프트웨어 출시에 맞춰 붙인 이름입니다.',
    '회로도와 기판 설계 파일이 공개되어 있어서 호환 보드가 많습니다.',
  ],
  headers: [
    { id: 'digHi', x: -12.96, z: -24.13, step: [P, 0], female: true, pins: pins('SCL SDA AREF GND D13 D12 D11 D10 D9 D8', unoDigital, UNO_NOTES) },
    { id: 'digLo', x: 13.9, z: -24.13, step: [P, 0], female: true, pins: pins('D7 D6 D5 D4 D3 D2 D1 D0', unoDigital, UNO_NOTES) },
    { id: 'power', x: -6.36, z: 24.13, step: [P, 0], female: true, pins: pins('NC IOREF RESET 3.3V 5V GND GND Vin', (n) => (n === 'NC' ? 'nc' : n === 'GND' ? 'gnd' : n === 'RESET' ? 'ctrl' : 'power'), UNO_NOTES) },
    { id: 'analog', x: 16.5, z: 24.13, step: [P, 0], female: true, pins: pins('A0 A1 A2 A3 A4 A5', 'analog', UNO_NOTES) },
    { id: 'icspA', x: 29.6, z: -P, step: [0, P], female: false, up: true, pins: pins('MISO SCK RESET', (n) => (n === 'RESET' ? 'ctrl' : 'bus'), UNO_NOTES) },
    { id: 'icspB', x: 29.6 + P, z: -P, step: [0, P], female: false, up: true, pins: pins('5V MOSI GND', (n) => (n === '5V' ? 'power' : n === 'GND' ? 'gnd' : 'bus'), UNO_NOTES) },
  ],
  silkText: [
    { t: 'UNO', x: 6, z: -9, size: 7 },
    { t: 'R3', x: 19.5, z: -9, size: 3.2 },
    { t: 'DIGITAL (PWM~)', x: 9.5, z: -19.6, size: 1.9 },
    { t: 'POWER', x: 2.5, z: 19.8, size: 1.9 },
    { t: 'ANALOG IN', x: 22.9, z: 19.8, size: 1.9 },
    { t: 'ICSP', x: 30.9, z: 5.4, size: 1.6 },
    { t: 'ON', x: 26, z: -11.6, size: 1.6 },
    { t: 'L', x: -3.2, z: -17, size: 1.6 },
    { t: 'TX', x: -3, z: -13.4, size: 1.5 },
    { t: 'RX', x: -3, z: -10.6, size: 1.5 },
    { t: 'RESET', x: -28, z: -19.2, size: 1.5 },
  ],
  parts: [
    { id: 'mcu', no: 1, name: 'ATmega328P 마이크로컨트롤러', short: 'ATmega328P', kind: 'dip', at: [11.5, 13], size: [35.6, 7.6, 3.4],
      desc: '보드의 두뇌입니다. 올린 프로그램(스케치)을 저장하고 1초에 1600만 번 박자로 실행하며, 모든 핀을 다룹니다. 소켓에 꽂혀 있어 뽑아서 바꿀 수 있습니다.',
      q: '보드의 두뇌, 마이크로컨트롤러' },
    { id: 'usb', no: 2, name: 'USB-B 단자', short: 'USB-B', kind: 'usbB', at: [-32.3, -13], size: [16, 12, 10.9],
      desc: '컴퓨터에서 오는 케이블(네모난 "프린터용" USB)을 꽂는 곳입니다. 이 선으로 5 V 전원을 받고, 프로그램을 받고, 컴퓨터와 글자를 주고받습니다.',
      q: '컴퓨터 케이블을 꽂는 USB 단자' },
    { id: 'bridge', no: 3, name: 'ATmega16U2 USB 변환 칩', short: 'ATmega16U2', kind: 'qfn', at: [-15, -13], size: [5, 5, 0.9],
      desc: '컴퓨터와 주 칩 사이의 통역입니다. USB를 단순한 직렬 통신(UART)으로 바꿉니다. 스케치 업로드와 시리얼 모니터 글자가 모두 이 칩을 지나갑니다.',
      q: 'USB를 직렬 통신으로 바꾸는 작은 칩' },
    { id: 'jack', no: 4, name: '전원 잭 (7~12 V)', short: '전원 잭', kind: 'jack', at: [-30, 14.5], size: [14, 9, 11],
      desc: '어댑터나 건전지 묶음을 꽂는 5.5 × 2.1 mm 원통 단자입니다(가운데 +). USB 없이 움직이는 장치에 씁니다. 12 V를 넘기면 레귤레이터가 과열됩니다.',
      q: 'USB 없이 전원을 넣는 둥근 단자' },
    { id: 'reg', no: 5, name: '5 V 레귤레이터 (NCP1117)', short: '5 V 레귤레이터', kind: 'sot223', at: [-14, 22], size: [6.5, 7, 1.8],
      desc: '전원 잭의 7~12 V를 보드가 쓰는 5 V로 낮춥니다. 남는 전압은 열로 버리기 때문에 부하가 크면 따뜻해집니다. 모터까지 돌릴 힘은 없습니다.',
      q: '높은 전압을 5 V로 낮추는 부품' },
    { id: 'caps', no: 6, name: '전해 커패시터 47 µF', short: '커패시터', kind: 'cap', at: [-14.5, 12.5], size: [13.2, 6.4, 5.6],
      desc: '레귤레이터 앞뒤의 작은 전기 저장통입니다. 옆에서 무언가 갑자기 켜질 때 전압이 순간 꺼지는 것을 메워서, 칩이 혼자 재시작하지 않게 합니다.',
      q: '전압이 순간 꺼지는 것을 메우는 원통 두 개' },
    { id: 'digital', no: 7, name: '디지털 핀 0~13', short: '디지털 핀', kind: 'header', headers: ['digHi', 'digLo'], at: [9.4, -24.13], size: [47.2, 2.54, 8.5],
      desc: '핀 하나하나가 입력(버튼 · 센서)이나 출력(LED · 릴레이 신호)이 됩니다. ~ 표시 핀은 PWM을 냅니다. 왼쪽 끝에 GND · AREF와 I²C용 SDA · SCL이 있습니다.',
      q: 'D0부터 D13까지 있는 핀 줄' },
    { id: 'power', no: 8, name: '전원 헤더 (POWER)', short: '전원 헤더', kind: 'header', headers: ['power'], at: [2.53, 24.13], size: [20.3, 2.54, 8.5],
      desc: '센서와 모듈에 전기를 나눠 주는 곳입니다. 5V · 3.3V · GND가 있고, Vin은 전원 잭과 이어진 7~12 V입니다. RESET은 바깥 버튼으로 재시작할 때 씁니다.',
      q: '5V · 3.3V · GND가 모여 있는 핀 줄' },
    { id: 'analog', no: 9, name: '아날로그 입력 A0~A5', short: '아날로그 입력', kind: 'header', headers: ['analog'], at: [22.85, 24.13], size: [15.2, 2.54, 8.5],
      desc: '0~5 V 전압을 재서 0~1023 숫자로 바꿉니다. 가변저항 · 빛 센서 · 전압 센서 모듈이 여기에 연결됩니다. 작업대의 전지 전압 재기도 A0을 씁니다.',
      q: '전압을 숫자로 읽는 A0~A5 핀 줄' },
    { id: 'ledL', no: 10, name: 'LED "L" (D13)', short: 'LED L', kind: 'led', at: [-6, -17], size: [1.6, 0.8, 0.6], color: '#f2b300',
      desc: 'D13에 연결된 내장 LED입니다. 부품을 하나도 꽂지 않고 첫 깜빡이기를 해 볼 수 있습니다.',
      q: 'D13에 연결된 내장 LED' },
    { id: 'txrx', no: 11, name: 'TX · RX LED', short: 'TX · RX', kind: 'led', at: [-6, -12], size: [1.6, 3.6, 0.6], color: '#f2b300',
      desc: 'USB로 데이터를 보낼 때(TX)와 받을 때(RX) 깜빡입니다. 업로드 중에 빠르게 깜빡이면 컴퓨터와 잘 연결된 것입니다.',
      q: '데이터를 주고받을 때 깜빡이는 LED 두 개' },
    { id: 'ledOn', no: 12, name: 'ON LED', short: 'ON LED', kind: 'led', at: [26, -14], size: [1.6, 0.8, 0.6], color: '#2bd45a',
      desc: '보드에 전원이 들어오면 켜집니다. 꺼져 있으면 케이블 · 건전지, 그리고 5V와 GND가 합선되지 않았는지 봅니다.',
      q: '전원이 들어왔는지 알려 주는 LED' },
    { id: 'reset', no: 13, name: 'RESET 버튼', short: 'RESET', kind: 'tact', at: [-28, -23], size: [6, 6, 3.5],
      desc: '프로그램을 처음부터 다시 시작합니다. 컴퓨터를 재부팅하는 것과 같고, 스케치가 지워지지는 않습니다.',
      q: '프로그램을 처음부터 다시 시작하는 버튼' },
    { id: 'xtal', no: 14, name: '16 MHz 크리스털', short: '크리스털', kind: 'xtal', at: [-8, -4], size: [11, 4.6, 3.6],
      desc: '금속 통 안의 정밀한 메트로놈입니다. USB 변환 칩의 박자를 맞춥니다. 주 칩 옆에는 작은 16 MHz 세라믹 발진자가 따로 있어 delay() · millis() · 통신 속도의 기준이 됩니다.',
      q: '박자를 맞추는 금속 통 (16 MHz)' },
    { id: 'icsp', no: 15, name: 'ICSP 헤더', short: 'ICSP', kind: 'header', headers: ['icspA', 'icspB'], at: [30.87, 0], size: [5.1, 7.6, 8.5],
      desc: '외부 프로그래머로 칩에 직접 프로그램을 넣는 6핀입니다. 새 칩에 부트로더를 구울 때 씁니다. SPI 선(MISO · MOSI · SCK)도 함께 나옵니다.',
      q: '칩에 직접 프로그램을 넣는 6핀 (2 × 3)' },
  ],
};

/* ───────────── ESP32 DevKitC V4 (WROOM-32E) ───────────── */
const espKind = (n: string): PinKind => {
  if (n === 'GND') return 'gnd';
  if (n === '3V3' || n === '5V') return 'power';
  if (n === 'EN') return 'ctrl';
  if (['D0', 'D1', 'D2', 'D3', 'CMD', 'CLK'].includes(n)) return 'flash';
  if (n === 'TX' || n === 'RX' || n === 'IO21' || n === 'IO22') return 'bus';
  if (['VP', 'VN', 'IO34', 'IO35', 'IO32', 'IO33'].includes(n)) return 'analog';   // ADC1 — Wi-Fi를 켜도 읽힘
  return 'digital';
};
const ESP_NOTES: Record<string, string> = {
  VP: 'GPIO36 · 입력 전용 · ADC1', VN: 'GPIO39 · 입력 전용 · ADC1', IO34: '입력 전용 · ADC1', IO35: '입력 전용 · ADC1', IO32: 'ADC1 · 터치', IO33: 'ADC1 · 터치',
  IO25: 'ADC2 · DAC1', IO26: 'ADC2 · DAC2', IO27: 'ADC2 · 터치', IO14: 'ADC2', IO12: 'ADC2 · 부팅 때 LOW여야 함', IO13: 'ADC2', IO4: 'ADC2', IO2: 'ADC2 · 부팅 때 영향', IO15: 'ADC2 · 부팅 때 영향', IO0: 'BOOT 버튼과 같은 선 · ADC2',
  IO21: 'I²C SDA (기본)', IO22: 'I²C SCL (기본)', TX: 'UART0 TX — USB 통신과 함께 씀', RX: 'UART0 RX — USB 통신과 함께 씀', IO23: 'SPI MOSI (VSPI)', IO19: 'SPI MISO (VSPI)', IO18: 'SPI SCK (VSPI)', IO5: 'SPI SS · 부팅 때 영향',
  EN: '칩 켜기 · LOW면 리셋', '3V3': '3.3 V (입력 또는 출력)', '5V': 'USB 5 V (입력 또는 출력)',
  CLK: 'GPIO6 · 내부 플래시', D0: 'GPIO7 · 내부 플래시', D1: 'GPIO8 · 내부 플래시', D2: 'GPIO9 · 내부 플래시', D3: 'GPIO10 · 내부 플래시', CMD: 'GPIO11 · 내부 플래시',
};

const ESP32: Board = {
  key: 'esp32',
  name: 'ESP32 DevKitC V4',
  maker: 'Espressif',
  year: '2016',
  tagline: 'Wi-Fi가 들어 있는 3.3 V 보드',
  intro: 'ESP32 칩이 든 WROOM-32E 모듈을 얹은 Espressif의 공식 개발 보드입니다. 두 개의 코어가 최대 240 MHz로 돌고 Wi-Fi · 블루투스가 들어 있습니다. 이 사이트의 LAB 02 배터리 관리 장치(BMS) 모형이 이 보드로 만들어졌습니다.',
  size: [54.4, 27.9],
  pcb: '#17191c',
  silk: '#e9ecef',
  holes: [],
  logic: '3.3 V',
  short: 'ESP32', ide: 'ESP32 Dev Module', baud: 115200, adc: { ref: 3.3, max: 4095 }, hot: ['5V'],
  style: { trace: 'rgba(255,255,255,.07)', via: 'rgba(200,200,200,.18)', labelOff: 2.3, rowZ: 12.7, decor: 18, seed: 11, qfn: 'CP2102N', ldo: 'LDO 3V3', bottom: 'DevKitC V4' },
  quick: [
    { k: '클럭', v: '최대 240 MHz × 2코어' }, { k: '플래시', v: '4 MB' }, { k: 'RAM', v: '520 KB' },
    { k: '핀', v: '38개 (플래시 전용 6개)' }, { k: '논리 전압', v: '3.3 V' }, { k: '무선', v: 'Wi-Fi + 블루투스' },
  ],
  specs: [
    { k: '모듈 · 칩', v: 'ESP32-WROOM-32E (ESP32, Xtensa LX6 2코어)' },
    { k: '클럭', v: '최대 240 MHz' },
    { k: '플래시 메모리', v: '4 MB (모듈 종류에 따라 8 · 16 MB)' },
    { k: 'RAM', v: '520 KB SRAM' },
    { k: '핀', v: '38개 (J2 19 + J3 19), 그중 6개는 내부 플래시 전용' },
    { k: '아날로그 입력', v: '12비트(0~4095) ADC, ADC1 · ADC2 두 묶음' },
    { k: '아날로그 출력', v: '8비트 DAC 2개 (IO25 · IO26)' },
    { k: '논리 전압', v: '3.3 V — 5 V 신호를 넣으면 안 됨' },
    { k: '전원', v: '마이크로 USB, 5V 핀, 3V3 핀 중 하나만' },
    { k: '무선', v: 'Wi-Fi 802.11 b/g/n, 블루투스 4.2 + BLE' },
    { k: '통신', v: 'UART · I²C · SPI · I²S, 터치 입력' },
    { k: '컴퓨터 연결', v: '마이크로 USB, USB-UART 변환 칩 (최대 3 Mbps)' },
  ],
  strengths: [
    'Uno보다 훨씬 빠르고(최대 240 MHz) 메모리도 크게 많습니다.',
    'Wi-Fi가 들어 있어 측정값을 웹 화면으로 바로 보낼 수 있습니다. LAB 02 BMS 모형이 이렇게 합니다.',
    'ADC가 12비트라 0~4095로 더 잘게 나눠 읽습니다.',
    'Arduino IDE에 보드 패키지만 더하면 Uno와 거의 같은 코드로 씁니다.',
  ],
  pitfalls: [
    '핀은 3.3 V입니다. 5 V 센서 출력을 그대로 넣지 말고 분배 저항이나 레벨 변환기를 거칩니다.',
    'IO34 · IO35 · VP · VN은 입력 전용이라 LED를 켤 수 없습니다.',
    'Wi-Fi를 켜면 ADC2 핀(IO0 · 2 · 4 · 12~15 · 25~27)으로는 아날로그 값을 읽을 수 없습니다. 아날로그는 ADC1(IO32~39)에 꽂습니다.',
    'D0~D3 · CMD · CLK는 내부 플래시 전용이고, IO0 · IO2 · IO12 · IO15는 부팅 방식에 영향을 줍니다. 처음에는 피합니다.',
    '전원은 USB, 5V 핀, 3V3 핀 중 한 곳에서만 넣습니다. 두 곳에서 넣으면 보드나 전원이 상할 수 있습니다.',
  ],
  pinGroups: [
    { title: '전원', body: '5V는 USB에서 온 5 V, 3V3은 보드 안 레귤레이터가 만든 3.3 V입니다. 센서는 대부분 3V3에서 전원을 받습니다. GND는 J2에 1개, J3에 2개 있습니다.' },
    { title: '디지털 핀', body: 'IO 번호가 곧 코드의 핀 번호입니다(IO23 → 23). 모든 출력 핀이 PWM(LEDC)을 낼 수 있습니다.' },
    { title: '아날로그 입력', body: '기본 설정에서 대략 0~3.1 V를 0~4095로 읽습니다. 0 V 근처와 위쪽 끝은 덜 정확해서, 측정용은 ADC1 핀(VP · VN · IO32~35)에 꽂고 analogReadMilliVolts()처럼 보정값을 쓰는 함수로 읽습니다.' },
    { title: '통신선', body: 'I²C는 IO21(SDA) · IO22(SCL), SPI는 IO18 · 19 · 23 · 5, UART0은 TX · RX(USB와 함께 씀)입니다. 대부분 다른 핀으로 옮길 수도 있습니다.' },
    { title: '제어', body: 'EN 버튼은 재시작, BOOT 버튼(IO0)은 EN과 함께 누르면 업로드 모드로 들어갑니다. 요즘 보드는 대개 자동으로 들어갑니다.' },
  ],
  firstCode: {
    title: '첫 스케치: IO23에 꽂은 LED 깜빡이기',
    code: `// DevKitC에는 직접 켤 수 있는 LED가 없어서
// IO23에 LED 모듈을 꽂아 깜빡여요.
const int LED_PIN = 23;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);          // ESP32는 보통 115200
}

void loop() {
  digitalWrite(LED_PIN, HIGH);   // 3.3 V — LED 켜짐
  Serial.println("켜짐");
  delay(500);
  digitalWrite(LED_PIN, LOW);    // 0 V — LED 꺼짐
  Serial.println("꺼짐");
  delay(500);
}`,
  },
  here: 'LAB 02 배터리 관리 장치(BMS) 모형',
  facts: [
    'ESP32는 중국 상하이의 Espressif Systems가 2016년에 내놓은 칩입니다.',
    '모듈 왼쪽 끝의 구불구불한 금속선이 Wi-Fi 안테나입니다. 그래서 보드 끝 바깥으로 조금 나와 있고, 그 아래에는 금속을 두지 않습니다.',
  ],
  headers: [
    { id: 'J3', x: -22.86, z: -12.7, step: [P, 0], female: false, pins: pins('GND IO23 IO22 TX RX IO21 GND IO19 IO18 IO5 IO17 IO16 IO4 IO0 IO2 IO15 D1 D0 CLK', espKind, ESP_NOTES) },
    { id: 'J2', x: -22.86, z: 12.7, step: [P, 0], female: false, pins: pins('3V3 EN VP VN IO34 IO35 IO32 IO33 IO25 IO26 IO27 IO14 IO12 GND IO13 D2 D3 CMD 5V', espKind, ESP_NOTES) },
  ],
  silkText: [
    { t: 'ESP32-DevKitC V4', x: 7.6, z: -4.4, size: 1.55 },
    { t: 'EN', x: 19, z: -4.9, size: 1.5 },
    { t: 'BOOT', x: 19, z: 4.9, size: 1.5 },
    { t: 'J3', x: -26, z: -9.6, size: 1.5 },
    { t: 'J2', x: -26, z: 9.6, size: 1.5 },
  ],
  parts: [
    { id: 'module', no: 1, name: 'ESP32-WROOM-32E 모듈', short: 'WROOM-32E', kind: 'module', at: [-13.8, 0], size: [17.4, 15.4, 3.2],
      module: { w: 25.5, d: 18, dx: -3.45, color: '#1b2633', lines: ['ESP32-WROOM-32E', 'Espressif', '4MB FLASH'], castN: 14, castPitch: 1.27, endN: 0 },
      desc: '금속 덮개 안에 ESP32 칩, 4 MB 플래시, 40 MHz 크리스털이 들어 있습니다. 측정 · 판정 · Wi-Fi를 모두 이 모듈이 합니다.',
      q: 'ESP32 칩이 든 금속 덮개 모듈' },
    { id: 'antenna', no: 2, name: 'PCB 안테나', short: '안테나', kind: 'antenna', at: [-26.6, 0], size: [6.6, 18, 0.9],
      desc: '모듈 끝의 구불구불한 구리선이 Wi-Fi · 블루투스 안테나입니다. 이 위나 아래에 금속(손, 케이스, 다른 보드)이 가까이 있으면 전파가 약해집니다.',
      q: 'Wi-Fi 전파를 내는 구불구불한 선' },
    { id: 'uart', no: 3, name: 'USB-UART 변환 칩', short: 'USB-UART 칩', kind: 'qfn', at: [9, 1], size: [5, 5, 0.9],
      desc: '컴퓨터 USB를 ESP32의 직렬 통신(UART)으로 바꿉니다(최대 3 Mbps). 보드에 따라 CP210x 계열이나 CH9102가 쓰이고, 컴퓨터에 맞는 드라이버가 있어야 포트가 보입니다.',
      q: 'USB를 직렬 통신으로 바꾸는 칩' },
    { id: 'usb', no: 4, name: '마이크로 USB 포트', short: '마이크로 USB', kind: 'microUsb', at: [25.6, 0], size: [5.8, 7.6, 2.9],
      desc: '전원(5 V)과 업로드 · 시리얼 통신이 모두 이 포트로 들어옵니다. 충전 전용 케이블은 데이터선이 없어서 포트가 안 보입니다.',
      q: '케이블을 꽂는 마이크로 USB 포트' },
    { id: 'ldo', no: 5, name: '3.3 V 레귤레이터', short: '3.3 V 레귤레이터', kind: 'sot223', at: [0.5, 5], size: [6.5, 7, 1.8],
      desc: 'USB의 5 V를 칩이 쓰는 3.3 V로 낮춥니다. Wi-Fi가 전파를 보낼 때 전류가 순간 크게 늘기 때문에, 3V3 핀에서 센서를 많이 돌리면 전압이 출렁일 수 있습니다.',
      q: '5 V를 3.3 V로 낮추는 부품' },
    { id: 'en', no: 6, name: 'EN 버튼 (리셋)', short: 'EN', kind: 'smdBtn', at: [19, -8], size: [4.6, 3.6, 1.8],
      desc: '누르면 칩이 재시작합니다. Uno의 RESET 버튼과 같은 역할입니다.',
      q: '칩을 재시작하는 EN 버튼' },
    { id: 'boot', no: 7, name: 'BOOT 버튼', short: 'BOOT', kind: 'smdBtn', at: [19, 8], size: [4.6, 3.6, 1.8],
      desc: 'IO0과 이어져 있습니다. 누른 채로 EN을 누르면 업로드 모드로 들어갑니다. 업로드가 "Connecting…"에서 멈추면 이 버튼을 눌러 봅니다.',
      q: '업로드 모드로 들어갈 때 누르는 버튼' },
    { id: 'led', no: 8, name: '전원 LED', short: '전원 LED', kind: 'led', at: [13.5, -8], size: [1.6, 0.8, 0.6], color: '#ff3b2f',
      desc: 'USB나 5V 핀으로 전원이 들어오면 켜집니다. 직접 켜고 끌 수 있는 LED는 이 보드에 없습니다.',
      q: '전원이 들어왔는지 알려 주는 LED' },
    { id: 'j2', no: 9, name: 'J2 핀 줄 (19핀)', short: 'J2', kind: 'header', headers: ['J2'], at: [0, 12.7], size: [48.3, 2.54, 2.5],
      desc: '3V3 · EN부터 5V까지 19핀입니다. 아날로그 입력용 ADC1 핀(VP · VN · IO32~35)이 이 줄에 모여 있습니다.',
      q: '3V3에서 시작해 5V로 끝나는 핀 줄' },
    { id: 'j3', no: 10, name: 'J3 핀 줄 (19핀)', short: 'J3', kind: 'header', headers: ['J3'], at: [0, -12.7], size: [48.3, 2.54, 2.5],
      desc: 'GND부터 CLK까지 19핀입니다. I²C(IO21 · IO22), SPI(IO18 · 19 · 23), UART(TX · RX)가 이 줄에 있습니다.',
      q: 'GND에서 시작해 I²C · SPI 핀이 있는 핀 줄' },
  ],
};


/* ───────────── NodeMCU 1.0 (ESP-12E, Amica 판) ───────────── */
const nodeKind = (n: string): PinKind => {
  if (n === 'GND') return 'gnd';
  if (n === '3V3' || n === 'Vin') return 'power';
  if (n === 'EN' || n === 'RST') return 'ctrl';
  if (n === 'RSV') return 'nc';
  if (['SD0', 'SD1', 'SD2', 'SD3', 'CMD', 'CLK'].includes(n)) return 'flash';
  if (n === 'A0') return 'analog';
  if (n === 'RX' || n === 'TX') return 'bus';
  return 'digital';
};
const NODE_NOTES: Record<string, string> = {
  D0: 'GPIO16 · 인터럽트 · PWM · I²C 안 됨, 깊은 잠에서 깨우기용 · 보드 LED',
  D1: 'GPIO5 · I²C SCL (기본)', D2: 'GPIO4 · I²C SDA (기본)',
  D3: 'GPIO0 · FLASH 버튼과 같은 선 · 켤 때 HIGH여야 함', D4: 'GPIO2 · 모듈 파란 LED · 켤 때 HIGH여야 함',
  D5: 'GPIO14 · SPI SCK', D6: 'GPIO12 · SPI MISO', D7: 'GPIO13 · SPI MOSI', D8: 'GPIO15 · 켤 때 LOW여야 함',
  RX: 'GPIO3 · USB 통신과 함께 씀', TX: 'GPIO1 · USB 통신과 함께 씀',
  A0: '유일한 아날로그 입력 · 보드 분배 저항으로 0~3.2 V', Vin: 'USB 5 V가 나옴 (또는 5 V 입력)', '3V3': '3.3 V 출력',
  EN: '칩 켜기', RST: 'LOW면 재시작', RSV: '연결 없음',
  SD3: 'GPIO10 · 내부 플래시', SD2: 'GPIO9 · 내부 플래시', SD1: 'GPIO8 · 내부 플래시', CMD: 'GPIO11 · 내부 플래시', SD0: 'GPIO7 · 내부 플래시', CLK: 'GPIO6 · 내부 플래시',
};
/** NodeMCU 핀 이름 → ESP8266 GPIO 번호 (코드에 쓰는 번호) */
export const NODE_GPIO: Record<string, number> = { D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15, RX: 3, TX: 1 };

const NODEMCU: Board = {
  key: 'nodemcu',
  name: 'NodeMCU 1.0 (ESP8266)',
  maker: 'NodeMCU · Amica',
  year: '2015',
  tagline: '몇 천 원짜리 Wi-Fi 보드',
  intro: 'ESP8266 칩이 든 ESP-12E 모듈을 브레드보드에 꽂기 좋게 얹은 오픈 하드웨어 보드입니다. 작고 싸고 Wi-Fi가 있어서, 측정값을 휴대폰이나 서버로 보내는 작은 장치에 많이 씁니다. 대신 아날로그 입력이 A0 하나뿐이고, 보드에 적힌 D1 · D2가 칩의 GPIO 번호와 다릅니다.',
  size: [49, 26],
  pcb: '#141619',
  silk: '#eef0f2',
  holes: [[-22.2, -10.6], [-22.2, 10.6], [22.2, -10.6], [22.2, 10.6]],
  logic: '3.3 V',
  short: 'NodeMCU', ide: 'NodeMCU 1.0 (ESP-12E Module)', baud: 115200, adc: { ref: 3.2, max: 1023 }, hot: ['Vin'],
  style: { trace: 'rgba(255,255,255,.06)', via: 'rgba(210,210,210,.16)', labelOff: 2.2, rowZ: 11.43, decor: 14, seed: 13, qfn: 'CP2102', ldo: 'AMS1117 3.3', bottom: 'NodeMCU 1.0' },
  quick: [
    { k: '클럭', v: '80 MHz (160까지)' }, { k: '플래시', v: '4 MB' }, { k: 'RAM', v: '약 80 KB' },
    { k: '핀', v: 'GPIO 11 + A0' }, { k: '논리 전압', v: '3.3 V' }, { k: '무선', v: 'Wi-Fi' },
  ],
  specs: [
    { k: '모듈 · 칩', v: 'ESP-12E (ESP8266EX, 32비트 Tensilica L106)' },
    { k: '클럭', v: '80 MHz (160 MHz까지)' },
    { k: '플래시 메모리', v: '4 MB' },
    { k: 'RAM', v: '데이터용 약 80 KB (Wi-Fi가 일부를 씀)' },
    { k: '디지털 핀', v: '11개 (D0~D8, RX, TX) — 이름표와 GPIO 번호가 다름' },
    { k: '아날로그 입력', v: 'A0 하나 · 10비트 (0~1023), 보드 분배 저항으로 0~3.2 V' },
    { k: '논리 전압', v: '3.3 V — 5 V 신호를 넣으면 안 됨' },
    { k: '전원', v: '마이크로 USB 5 V, 또는 Vin' },
    { k: '핀당 전류', v: '12 mA 안쪽 (칩 데이터시트)' },
    { k: '무선', v: 'Wi-Fi 802.11 b/g/n (2.4 GHz), 블루투스 없음' },
    { k: '통신', v: 'UART · I²C(소프트웨어) · SPI' },
    { k: '컴퓨터 연결', v: '마이크로 USB, CP2102 USB-UART 칩' },
    { k: '크기', v: '약 49 × 26 mm (Amica 판), 핀 줄 간격 22.86 mm' },
  ],
  strengths: [
    'Wi-Fi가 들어 있는데 보드가 아주 싸고 작습니다.',
    'Arduino IDE에 ESP8266 보드 패키지만 더하면 Uno와 거의 같은 코드로 씁니다.',
    '깊은 잠(deep sleep) 모드로 전지 하나로 오래 돌릴 수 있습니다.',
    '자료와 예제가 많습니다. ESP32보다 먼저 나와 오래 쓰였습니다.',
  ],
  pitfalls: [
    '보드에 적힌 이름(D1)과 칩의 GPIO 번호(5)가 다릅니다. 코드에서는 D1처럼 보드 이름을 그대로 쓰는 것이 안전합니다.',
    '아날로그 입력은 A0 하나뿐이고 3.2 V를 넘기면 안 됩니다. 센서가 여러 개면 멀티플렉서나 ADC 칩을 씁니다.',
    'D3 · D4는 켤 때 HIGH, D8은 LOW여야 부팅됩니다. 이 핀에 버튼 · 릴레이를 달면 켜지지 않을 수 있습니다.',
    'D0(GPIO16)은 인터럽트 · PWM · I²C가 안 됩니다. 깊은 잠에서 깨울 때는 D0을 RST에 잇습니다.',
    'SD0~SD3 · CMD · CLK는 내부 플래시가 쓰는 핀이라 건드리지 않습니다.',
  ],
  pinGroups: [
    { title: '전원', body: 'Vin은 USB에서 들어온 5 V가 그대로 나오는 핀(또는 5 V 입력), 3V3은 보드의 AMS1117이 만든 3.3 V입니다. 3V3 · GND가 양쪽 줄에 여러 개 있습니다.' },
    { title: '디지털 핀', body: 'D0~D8은 0 V / 3.3 V로 입력 · 출력을 합니다. D0을 뺀 핀은 PWM(analogWrite)과 인터럽트가 됩니다. 코드에서는 D5처럼 보드 이름을 그대로 씁니다.' },
    { title: '아날로그 입력', body: 'A0 하나뿐입니다. 칩의 ADC는 0~1 V지만, 보드에 220 kΩ · 100 kΩ 분배 저항이 있어서 A0 핀 기준 약 0~3.2 V를 0~1023으로 읽습니다.' },
    { title: '통신선', body: 'I²C는 D2(SDA) · D1(SCL)이 기본, SPI는 D5~D8, UART는 RX · TX(USB와 함께 씀)입니다.' },
    { title: '제어', body: 'RST 버튼은 재시작, FLASH 버튼은 D3(GPIO0)과 이어져 업로드 모드에 씁니다. 대개 자동으로 들어갑니다.' },
  ],
  firstCode: {
    title: '첫 스케치: 모듈의 파란 LED 깜빡이기',
    code: `// NodeMCU 1.0에서 LED_BUILTIN 은 D4(GPIO2), 모듈의 파란 LED예요.
// 이 LED는 LOW일 때 켜져요(거꾸로).
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(LED_BUILTIN, LOW);   // 켜짐
  Serial.println("켜짐");
  delay(500);
  digitalWrite(LED_BUILTIN, HIGH);  // 꺼짐
  Serial.println("꺼짐");
  delay(500);
}`,
  },
  here: '작업대 미션 · 자유 배선',
  facts: [
    'NodeMCU는 원래 ESP8266에서 Lua 언어를 돌리는 펌웨어 이름이었습니다. 지금은 대부분 Arduino IDE로 C++ 코드를 올립니다.',
    'ESP-12E 모듈 한쪽 끝의 구불구불한 금속선이 Wi-Fi 안테나입니다. 그래서 모듈이 보드 끝에 걸쳐 있습니다.',
  ],
  headers: [
    { id: 'R', x: -17.78, z: -11.43, step: [P, 0], female: false, pins: pins('D0 D1 D2 D3 D4 3V3 GND D5 D6 D7 D8 RX TX GND 3V3', nodeKind, NODE_NOTES) },
    { id: 'L', x: -17.78, z: 11.43, step: [P, 0], female: false, pins: pins('A0 RSV RSV SD3 SD2 SD1 CMD SD0 CLK GND 3V3 EN RST GND Vin', nodeKind, NODE_NOTES) },
  ],
  silkText: [
    { t: 'NodeMCU 1.0', x: 7.5, z: -3.4, size: 1.9 },
    { t: 'ESP-12E', x: 7.5, z: -0.9, size: 1.4 },
    { t: 'RST', x: 17.4, z: -7.6, size: 1.3 },
    { t: 'FLASH', x: 16.8, z: 7.6, size: 1.3 },
    { t: 'CP2102', x: 9.5, z: 6.4, size: 1.2 },
  ],
  parts: [
    { id: 'module', no: 1, name: 'ESP-12E 모듈 (ESP8266)', short: 'ESP-12E', kind: 'module', at: [-9, 0], size: [15.5, 12, 3.0],
      module: { w: 24, d: 16, dx: -3.6, color: '#0f1319', lines: ['ESP8266MOD', 'ISM 2.4GHz', 'PA +25dBm', '802.11b/g/n'], castN: 8, castPitch: 2.0, endN: 6 },
      desc: '금속 덮개 안에 ESP8266EX 칩, 4 MB 플래시, 26 MHz 크리스털이 들어 있습니다. 측정 · 판정 · Wi-Fi를 모두 이 모듈이 합니다. 가장자리의 반쪽 구멍(캐스텔레이션)으로 보드에 납땜되어 있습니다.',
      q: 'ESP8266 칩이 든 금속 덮개 모듈' },
    { id: 'antenna', no: 2, name: 'PCB 안테나', short: '안테나', kind: 'antenna', at: [-21.1, 0], size: [6.4, 15, 0.9],
      desc: '모듈 끝의 구불구불한 구리선이 Wi-Fi 안테나입니다. 손이나 금속 케이스가 가까이 있으면 전파가 약해집니다.',
      q: 'Wi-Fi 전파를 내는 구불구불한 선' },
    { id: 'ledMod', no: 3, name: '모듈 파란 LED (D4)', short: '모듈 LED', kind: 'led', at: [-17.4, -6.6], size: [1.6, 0.8, 0.6], color: '#2f7bff', y: 0.8,
      desc: 'D4(GPIO2)에 이어진 모듈의 파란 LED입니다. LOW일 때 켜집니다. 업로드할 때도 깜빡입니다.',
      q: 'D4에 이어진 모듈 위의 작은 LED' },
    { id: 'uart', no: 4, name: 'CP2102 USB-UART 칩', short: 'CP2102', kind: 'qfn', at: [9.5, 3], size: [5, 5, 0.9],
      desc: '컴퓨터 USB를 ESP8266의 직렬 통신(UART)으로 바꿉니다. 컴퓨터에 CP210x 드라이버가 있어야 포트가 보입니다. 값싼 판(LoLin 등)은 CH340을 씁니다.',
      q: 'USB를 직렬 통신으로 바꾸는 칩' },
    { id: 'usb', no: 5, name: '마이크로 USB 포트', short: '마이크로 USB', kind: 'microUsb', at: [23.2, 0], size: [5.8, 7.6, 2.9],
      desc: '전원(5 V)과 업로드 · 시리얼 통신이 모두 이 포트로 들어옵니다. 충전 전용 케이블은 데이터선이 없어 포트가 안 보입니다.',
      q: '케이블을 꽂는 마이크로 USB 포트' },
    { id: 'ldo', no: 6, name: 'AMS1117-3.3 레귤레이터', short: '3.3 V 레귤레이터', kind: 'sot223', at: [14.2, -4.6], size: [6.5, 7, 1.8],
      desc: 'USB의 5 V를 3.3 V로 낮춥니다. Wi-Fi가 전파를 보낼 때 전류가 순간 크게 늘어, 3V3 핀에 센서를 많이 달면 전압이 출렁일 수 있습니다.',
      q: '5 V를 3.3 V로 낮추는 부품' },
    { id: 'rst', no: 7, name: 'RST 버튼', short: 'RST', kind: 'smdBtn', at: [21.2, -7.6], size: [4.6, 3.6, 1.8],
      desc: '누르면 칩이 재시작합니다. Uno의 RESET, ESP32의 EN 버튼과 같은 역할입니다.',
      q: '칩을 재시작하는 RST 버튼' },
    { id: 'flash', no: 8, name: 'FLASH 버튼', short: 'FLASH', kind: 'smdBtn', at: [21.2, 7.6], size: [4.6, 3.6, 1.8],
      desc: 'D3(GPIO0)과 이어져 있습니다. 누른 채로 RST를 누르면 업로드 모드로 들어갑니다. 프로그램에서 입력 버튼으로도 쓸 수 있습니다.',
      q: '업로드 모드로 들어갈 때 누르는 버튼' },
    { id: 'ledBoard', no: 9, name: '보드 LED (D0)', short: '보드 LED', kind: 'led', at: [4.2, -7.4], size: [1.6, 0.8, 0.6], color: '#2f7bff',
      desc: 'D0(GPIO16)에 이어진 보드의 LED입니다. 이것도 LOW일 때 켜집니다.',
      q: 'D0에 이어진 보드 위의 LED' },
    { id: 'divider', no: 10, name: 'A0 분배 저항 (220 kΩ · 100 kΩ)', short: 'A0 분배 저항', kind: 'resPair', at: [1.6, 8.2], size: [3.4, 3.0, 0.5],
      desc: '칩의 ADC는 0~1 V만 읽어서, 저항 두 개로 A0 핀 전압을 약 1/3.2로 줄여 줍니다. 그래서 A0 핀 기준으로 0~3.2 V를 읽을 수 있습니다.',
      q: 'A0 전압을 줄여 주는 저항 두 개' },
    { id: 'rowD', no: 11, name: 'D 핀 줄 (D0~D8 · RX · TX)', short: 'D 핀 줄', kind: 'header', headers: ['R'], at: [0, -11.43], size: [38.1, 2.54, 2.5],
      desc: 'D0~D8, RX · TX와 3V3 · GND가 있는 줄입니다. 센서와 모듈 신호선은 대부분 이 줄에 꽂습니다.',
      q: 'D0부터 D8까지 있는 핀 줄' },
    { id: 'rowA', no: 12, name: 'A0 · 전원 핀 줄', short: 'A0 핀 줄', kind: 'header', headers: ['L'], at: [0, 11.43], size: [38.1, 2.54, 2.5],
      desc: 'A0, 플래시 전용 핀(SD0~SD3 · CMD · CLK), EN · RST, Vin이 있는 줄입니다. 쓸 핀은 A0 · Vin · 3V3 · GND 정도입니다.',
      q: 'A0에서 시작해 Vin으로 끝나는 핀 줄' },
  ],
};

export const BOARDS: Record<BoardKey, Board> = { uno: UNO, esp32: ESP32, nodemcu: NODEMCU };
export const BOARD_KEYS: BoardKey[] = ['uno', 'esp32', 'nodemcu'];

/** 핀 줄의 i번째 핀 자리 (x, z) */
export const pinPos = (h: Header, i: number): [number, number] => [h.x + i * h.step[0], h.z + i * h.step[1]];

/** 보드의 모든 핀 (같은 이름 GND가 여러 개라 id는 헤더 · 순번으로) */
export interface PinRef { id: string; header: string; index: number; pin: Pin; x: number; z: number }
export function allPins(b: Board): PinRef[] {
  return b.headers.flatMap((h) => h.pins.map((pin, i) => {
    const [x, z] = pinPos(h, i);
    return { id: `${h.id}.${i}`, header: h.id, index: i, pin, x, z };
  }));
}

/** 따로 떼어 낼 수 없는 부품 → 함께 움직이는 부품 (조립 접시에 따로 나오지 않는다) */
export const ATTACHED: Record<string, string> = { antenna: 'module', ledMod: 'module' };
