/*
 * 작업대 미션 — 배터리 관리 장치(BMS)가 하는 일을 네 단계로 나눠 직접 배선해 본다.
 *  1 LED 깜빡이기 → 2 전지 전압 재기 → 3 온도 재고 경고 울리기 → 4 위험하면 회로 끊기
 * 온도 기준(32 · 38 · 45 °C)은 LAB 02 BMS 모형 펌웨어와 같은 값이다.
 * 끝점 표기: 'b:핀이름' = 보드 핀, 'm:모듈.핀' = 모듈 핀.
 */
import type { BoardKey } from './boards.ts';

export type ModKey = 'led' | 'batt' | 'vsens' | 'dht' | 'buzzer' | 'relay' | 'button';
export type ModPinKind = 'power' | 'gnd' | 'signal' | 'measP' | 'measN' | 'nc';
export interface ModPin { name: string; kind: ModPinKind; label: string }
export interface Module { key: ModKey; name: string; desc: string; pins: ModPin[]; color: string }

export const MODULES: Record<ModKey, Module> = {
  led: { key: 'led', name: 'LED 모듈', desc: '핀이 HIGH가 되면 켜집니다. 저항이 모듈 안에 들어 있습니다.', color: '#c0392b',
    pins: [{ name: 'S', kind: 'signal', label: 'S 신호' }, { name: 'GND', kind: 'gnd', label: '− GND' }] },
  batt: { key: 'batt', name: '18650 전지 홀더', desc: '리튬이온 전지 한 개(약 3.0~4.2 V)를 끼운 홀더입니다.', color: '#3b4a5a',
    pins: [{ name: '+', kind: 'measP', label: '+ 전지 양극' }, { name: '−', kind: 'measN', label: '− 전지 음극' }] },
  vsens: { key: 'vsens', name: '전압 센서 모듈 (0~25 V)', desc: '저항 두 개(30 kΩ · 7.5 kΩ)로 전압을 1/5로 나눠 S 핀으로 내보냅니다.', color: '#b22a2a',
    pins: [
      { name: 'VCC', kind: 'measP', label: 'VCC 잴 전압 +' }, { name: 'GND', kind: 'measN', label: 'GND 잴 전압 −' },
      { name: 'S', kind: 'signal', label: 'S 나눈 전압' }, { name: '+', kind: 'nc', label: '+ (안에서 연결 없음)' }, { name: '−', kind: 'gnd', label: '− GND' },
    ] },
  dht: { key: 'dht', name: 'DHT11 온습도 센서', desc: '0~50 °C를 1 °C 단위로 잽니다. 1초에 한 번 넘게 읽으면 안 됩니다.', color: '#1f6fb2',
    pins: [{ name: 'VCC', kind: 'power', label: '+ VCC' }, { name: 'DATA', kind: 'signal', label: 'S DATA' }, { name: 'GND', kind: 'gnd', label: '− GND' }] },
  buzzer: { key: 'buzzer', name: '능동 부저 모듈', desc: 'HIGH를 주면 정해진 높이로 삐 소리를 냅니다.', color: '#2c2f33',
    pins: [{ name: 'S', kind: 'signal', label: 'S 신호' }, { name: 'GND', kind: 'gnd', label: '− GND' }] },
  relay: { key: 'relay', name: '릴레이 모듈 (1채널)', desc: '작은 신호로 큰 회로를 붙였다 뗍니다. 오른쪽 접점에 부하(램프)가 달려 있습니다.', color: '#1d4ea3',
    pins: [{ name: 'IN', kind: 'signal', label: 'IN 신호' }, { name: 'VCC', kind: 'power', label: '+ VCC' }, { name: 'GND', kind: 'gnd', label: '− GND' }] },
  button: { key: 'button', name: '리셋 버튼', desc: '누르는 동안 두 다리가 이어집니다. INPUT_PULLUP으로 읽으면 누를 때 LOW입니다.', color: '#4a4f57',
    pins: [{ name: '1', kind: 'signal', label: '1 다리' }, { name: '2', kind: 'gnd', label: '2 다리' }] },
};

export interface Req { a: string; b: string; why: string }
export type SimKind = 'blink' | 'volt' | 'temp' | 'cutoff';
export interface Mission {
  id: string;
  no: number;
  title: string;
  level: string;
  minutes: number;
  goal: string;
  intro: string;
  learn: string[];
  modules: ModKey[];
  sim: SimKind;
  wires: Record<BoardKey, Req[]>;
  code: Record<BoardKey, string>;   // nodemcu 는 파일 끝에서 Uno 코드로 만든다
  baud: Record<BoardKey, number>;
}

const BAUD = { uno: 9600, esp32: 115200, nodemcu: 115200 };

/* 4번 미션은 3번의 온도 센서 배선을 그대로 쓴다 */
const dhtWires = (b: BoardKey): Req[] => b === 'nodemcu'
  ? [
    { a: 'm:dht.VCC', b: 'b:3V3', why: 'NodeMCU 핀은 3.3 V라서 센서도 3V3으로 돌려야 DATA 신호가 3.3 V를 넘지 않습니다.' },
    { a: 'm:dht.DATA', b: 'b:D2', why: '온도 값이 한 가닥 신호로 D2(GPIO4)에 들어옵니다.' },
    { a: 'm:dht.GND', b: 'b:GND', why: '센서와 보드가 같은 0 V를 기준으로 삼아야 신호를 읽습니다.' },
  ]
  : b === 'uno'
  ? [
    { a: 'm:dht.VCC', b: 'b:5V', why: 'DHT11은 3.3~5 V에서 돕니다. Uno에서는 5V를 줍니다.' },
    { a: 'm:dht.DATA', b: 'b:D2', why: '온도 값이 한 가닥 신호로 D2에 들어옵니다.' },
    { a: 'm:dht.GND', b: 'b:GND', why: '센서와 보드가 같은 0 V를 기준으로 삼아야 신호를 읽습니다.' },
  ]
  : [
    { a: 'm:dht.VCC', b: 'b:3V3', why: 'ESP32 핀은 3.3 V라서 센서도 3V3으로 돌려야 DATA 신호가 3.3 V를 넘지 않습니다.' },
    { a: 'm:dht.DATA', b: 'b:IO4', why: '온도 값이 한 가닥 신호로 IO4에 들어옵니다.' },
    { a: 'm:dht.GND', b: 'b:GND', why: '센서와 보드가 같은 0 V를 기준으로 삼아야 신호를 읽습니다.' },
  ];

export const MISSIONS: Mission[] = [
  {
    id: 'blink', no: 1, title: 'LED 깜빡이기', level: '입문', minutes: 3, sim: 'blink',
    goal: '핀 하나를 켰다 껐다 하며 LED를 깜빡입니다.',
    intro: '전자 회로의 "Hello, world"입니다. 선 두 가닥과 짧은 코드로 첫 회로를 만듭니다. BMS가 상태를 알리는 경고등도 이렇게 켭니다.',
    learn: [
      '디지털 핀은 작은 스위치입니다. 코드가 0 V(LOW)와 전원 전압(HIGH)을 오갑니다.',
      '전류는 닫힌 고리로만 흐릅니다. 핀에서 나와 LED를 지나 GND로 돌아옵니다.',
      'LED에는 늘 전류를 줄이는 저항이 필요합니다. 이 모듈에는 이미 들어 있습니다.',
      'delay(500)은 0.5초 동안 기다리라는 뜻입니다.',
    ],
    modules: ['led'],
    wires: {
      uno: [
        { a: 'b:D13', b: 'm:led.S', why: 'D13은 코드가 0 V와 5 V로 바꾸는 핀입니다. 보드의 LED "L"도 같은 핀이라 함께 깜빡입니다.' },
        { a: 'b:GND', b: 'm:led.GND', why: '전류가 돌아갈 길입니다. GND가 없으면 LED가 켜지지 않습니다.' },
      ],
      esp32: [
        { a: 'b:IO23', b: 'm:led.S', why: 'IO23은 부팅에 영향을 주지 않는 평범한 출력 핀입니다. 코드가 0 V와 3.3 V로 바꿉니다.' },
        { a: 'b:GND', b: 'm:led.GND', why: '전류가 돌아갈 길입니다. GND가 없으면 LED가 켜지지 않습니다.' },
      ],
      nodemcu: [
        { a: 'b:D5', b: 'm:led.S', why: 'D5(GPIO14)는 부팅에 영향을 주지 않는 평범한 출력 핀입니다. 코드가 0 V와 3.3 V로 바꿉니다.' },
        { a: 'b:GND', b: 'm:led.GND', why: '전류가 돌아갈 길입니다. GND가 없으면 LED가 켜지지 않습니다.' },
      ],
    },
    baud: BAUD,
    code: {
      nodemcu: '',   // 아래 toNode 로 채움
      uno: `const int LED_PIN = 13;     // LED 모듈 S → D13

void setup() {
  pinMode(LED_PIN, OUTPUT);   // 출력으로 쓰겠다고 정함
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);  // 5 V → 켜짐
  Serial.println("LED 켜짐");
  delay(500);
  digitalWrite(LED_PIN, LOW);   // 0 V → 꺼짐
  Serial.println("LED 꺼짐");
  delay(500);
}`,
      esp32: `const int LED_PIN = 23;     // LED 모듈 S → IO23

void setup() {
  pinMode(LED_PIN, OUTPUT);   // 출력으로 쓰겠다고 정함
  Serial.begin(115200);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);  // 3.3 V → 켜짐
  Serial.println("LED 켜짐");
  delay(500);
  digitalWrite(LED_PIN, LOW);   // 0 V → 꺼짐
  Serial.println("LED 꺼짐");
  delay(500);
}`,
    },
  },
  {
    id: 'volt', no: 2, title: '전지 전압 재기', level: '기초', minutes: 6, sim: 'volt',
    goal: '18650 전지의 전압을 아날로그 핀으로 재서 숫자로 봅니다.',
    intro: 'BMS가 가장 먼저 하는 일은 셀 전압을 재는 것입니다. 전지 전압을 핀에 바로 넣지 않고, 전압 센서 모듈로 1/5로 나눠서 넣습니다. 전압을 바꿔 가며 ADC 숫자와 계산한 전압을 비교해 보세요.',
    learn: [
      '아날로그 핀은 전압을 숫자로 바꿉니다(Uno 0~1023, ESP32 0~4095).',
      '핀이 견딜 수 있는 전압보다 높은 전압은 저항 두 개로 나눠서(분배) 잽니다.',
      '숫자 → 핀 전압 → 분배비를 곱해 원래 전압, 세 단계로 계산합니다.',
      '전지 쪽 −와 보드 GND가 이어져야(공통 GND) 잰 값이 맞습니다.',
    ],
    modules: ['batt', 'vsens'],
    wires: {
      uno: [
        { a: 'm:batt.+', b: 'm:vsens.VCC', why: '잴 전압(전지 +)을 모듈의 입력 단자에 넣습니다.' },
        { a: 'm:batt.−', b: 'm:vsens.GND', why: '전지 −를 모듈 입력 단자의 GND에 넣습니다.' },
        { a: 'm:vsens.S', b: 'b:A0', why: '1/5로 나눈 전압(최대 약 0.84 V)이 A0으로 들어갑니다.' },
        { a: 'm:vsens.−', b: 'b:GND', why: '모듈 GND와 보드 GND를 이어 0 V 기준을 같게 합니다. 모듈 안에서 입력 단자 GND와 이어져 있습니다.' },
      ],
      esp32: [
        { a: 'm:batt.+', b: 'm:vsens.VCC', why: '잴 전압(전지 +)을 모듈의 입력 단자에 넣습니다.' },
        { a: 'm:batt.−', b: 'm:vsens.GND', why: '전지 −를 모듈 입력 단자의 GND에 넣습니다.' },
        { a: 'm:vsens.S', b: 'b:IO34', why: 'IO34는 ADC1 입력 전용 핀이라 Wi-Fi를 켜도 아날로그 값을 읽습니다. 4.2 V를 나누면 약 0.84 V라 3.3 V 안쪽입니다.' },
        { a: 'm:vsens.−', b: 'b:GND', why: '모듈 GND와 보드 GND를 이어 0 V 기준을 같게 합니다. 모듈 안에서 입력 단자 GND와 이어져 있습니다.' },
      ],
      nodemcu: [
        { a: 'm:batt.+', b: 'm:vsens.VCC', why: '잴 전압(전지 +)을 모듈의 입력 단자에 넣습니다.' },
        { a: 'm:batt.−', b: 'm:vsens.GND', why: '전지 −를 모듈 입력 단자의 GND에 넣습니다.' },
        { a: 'm:vsens.S', b: 'b:A0', why: 'NodeMCU의 아날로그 입력은 A0 하나뿐입니다. 4.2 V를 나누면 약 0.84 V라 A0 범위(0~3.2 V) 안쪽입니다.' },
        { a: 'm:vsens.−', b: 'b:GND', why: '모듈 GND와 보드 GND를 이어 0 V 기준을 같게 합니다. 모듈 안에서 입력 단자 GND와 이어져 있습니다.' },
      ],
    },
    baud: BAUD,
    code: {
      nodemcu: '',   // 아래 toNode 로 채움
      uno: `const int SENSOR_PIN = A0;      // 전압 센서 S → A0
const float VREF = 5.0;           // Uno ADC 기준 전압
const float DIVIDER = 5.0;        // (30 kΩ + 7.5 kΩ) / 7.5 kΩ

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(SENSOR_PIN);           // 0~1023
  float pinV = raw * VREF / 1023.0;           // 핀에 들어온 전압
  float cellV = pinV * DIVIDER;               // 나누기 전 전지 전압
  Serial.print("ADC ");
  Serial.print(raw);
  Serial.print(" → 전지 ");
  Serial.print(cellV, 2);
  Serial.println(" V");
  delay(1000);
}`,
      esp32: `const int SENSOR_PIN = 34;      // 전압 센서 S → IO34 (ADC1)
const float DIVIDER = 5.0;        // (30 kΩ + 7.5 kΩ) / 7.5 kΩ

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);       // 0~4095
}

void loop() {
  int raw = analogRead(SENSOR_PIN);
  int mv = analogReadMilliVolts(SENSOR_PIN);  // 칩에 저장된 보정값으로 mV 계산
  float cellV = mv / 1000.0 * DIVIDER;        // 나누기 전 전지 전압
  Serial.print("ADC ");
  Serial.print(raw);
  Serial.print(" → 전지 ");
  Serial.print(cellV, 2);
  Serial.println(" V");
  delay(1000);
}`,
    },
  },
  {
    id: 'temp', no: 3, title: '온도 재고 경고 울리기', level: '기초', minutes: 8, sim: 'temp',
    goal: '온도가 오르면 정상 → 주의 → 경고 → 위험으로 판정하고 부저로 알립니다.',
    intro: '전지는 뜨거워지면 위험합니다. LAB 02 BMS 모형과 같은 기준(32 · 38 · 45 °C)으로 네 단계를 나누고, 단계마다 부저를 다르게 울립니다.',
    learn: [
      '라이브러리를 쓰면 센서 통신 방식을 몰라도 readTemperature() 한 줄로 온도를 읽습니다.',
      '하나의 값을 여러 기준과 비교해 단계(level)로 바꾸는 것이 판정입니다.',
      '센서가 값을 못 읽으면 NaN이 나옵니다. 판정 전에 isnan()으로 거릅니다.',
      'GND는 센서와 부저가 함께 씁니다. 실제로는 브레드보드 − 레일로 나눠 꽂습니다.',
    ],
    modules: ['dht', 'buzzer'],
    wires: {
      uno: [...dhtWires('uno'),
        { a: 'm:buzzer.S', b: 'b:D8', why: 'D8을 HIGH로 하면 부저가 웁니다.' },
        { a: 'm:buzzer.GND', b: 'b:GND', why: '부저 전류가 돌아갈 길입니다.' }],
      esp32: [...dhtWires('esp32'),
        { a: 'm:buzzer.S', b: 'b:IO25', why: 'IO25를 HIGH로 하면 부저가 웁니다.' },
        { a: 'm:buzzer.GND', b: 'b:GND', why: '부저 전류가 돌아갈 길입니다.' }],
      nodemcu: [...dhtWires('nodemcu'),
        { a: 'm:buzzer.S', b: 'b:D6', why: 'D6(GPIO12)를 HIGH로 하면 부저가 웁니다.' },
        { a: 'm:buzzer.GND', b: 'b:GND', why: '부저 전류가 돌아갈 길입니다.' }],
    },
    baud: BAUD,
    code: {
      nodemcu: '',   // 아래 toNode 로 채움
      uno: `#include <DHT.h>               // DHT sensor library (Adafruit)

const int DHT_PIN = 2;          // DHT11 DATA → D2
const int BUZZER_PIN = 8;       // 부저 S → D8
const float T_CAUTION = 32;     // LAB 02 BMS 모형과 같은 기준 (°C)
const float T_WARN = 38;
const float T_DANGER = 45;
const char* NAMES[] = {"정상", "주의", "경고", "위험"};

DHT dht(DHT_PIN, DHT11);

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(9600);
  dht.begin();
}

int judge(float t) {            // 온도 → 단계 0~3
  if (t >= T_DANGER) return 3;
  if (t >= T_WARN) return 2;
  if (t >= T_CAUTION) return 1;
  return 0;
}

void beep(int level) {          // 위험: 길게, 경고: 두 번, 주의: 한 번
  if (level == 3) {
    digitalWrite(BUZZER_PIN, HIGH); delay(1000); digitalWrite(BUZZER_PIN, LOW);
    return;
  }
  for (int i = 0; i < level; i++) {
    digitalWrite(BUZZER_PIN, HIGH); delay(100);
    digitalWrite(BUZZER_PIN, LOW);  delay(150);
  }
}

void loop() {
  float t = dht.readTemperature();
  if (isnan(t)) {               // 배선이 빠지면 NaN
    Serial.println("센서 읽기 실패");
  } else {
    int level = judge(t);
    Serial.print("온도 ");
    Serial.print(t, 0);
    Serial.print(" °C → ");
    Serial.println(NAMES[level]);
    beep(level);
  }
  delay(2000);                  // DHT11은 천천히 읽어요
}`,
      esp32: `#include <DHT.h>               // DHT sensor library (Adafruit)

const int DHT_PIN = 4;          // DHT11 DATA → IO4
const int BUZZER_PIN = 25;      // 부저 S → IO25
const float T_CAUTION = 32;     // LAB 02 BMS 모형과 같은 기준 (°C)
const float T_WARN = 38;
const float T_DANGER = 45;
const char* NAMES[] = {"정상", "주의", "경고", "위험"};

DHT dht(DHT_PIN, DHT11);

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(115200);
  dht.begin();
}

int judge(float t) {            // 온도 → 단계 0~3
  if (t >= T_DANGER) return 3;
  if (t >= T_WARN) return 2;
  if (t >= T_CAUTION) return 1;
  return 0;
}

void beep(int level) {          // 위험: 길게, 경고: 두 번, 주의: 한 번
  if (level == 3) {
    digitalWrite(BUZZER_PIN, HIGH); delay(1000); digitalWrite(BUZZER_PIN, LOW);
    return;
  }
  for (int i = 0; i < level; i++) {
    digitalWrite(BUZZER_PIN, HIGH); delay(100);
    digitalWrite(BUZZER_PIN, LOW);  delay(150);
  }
}

void loop() {
  float t = dht.readTemperature();
  if (isnan(t)) {               // 배선이 빠지면 NaN
    Serial.println("센서 읽기 실패");
  } else {
    int level = judge(t);
    Serial.print("온도 ");
    Serial.print(t, 0);
    Serial.print(" °C → ");
    Serial.println(NAMES[level]);
    beep(level);
  }
  delay(2000);                  // DHT11은 천천히 읽어요
}`,
    },
  },
  {
    id: 'cutoff', no: 4, title: '위험하면 회로 끊기', level: '도전', minutes: 12, sim: 'cutoff',
    goal: '45 °C가 넘으면 릴레이로 부하를 끊고, 식은 뒤 리셋 버튼을 눌러야 다시 잇습니다.',
    intro: 'BMS의 마지막 방어선입니다. 위험 온도에서 회로를 끊고, 저절로 다시 붙지 않도록 잠급니다(래치). 다시 잇는 것은 사람이 확인하고 버튼을 눌렀을 때뿐입니다.',
    learn: [
      '릴레이는 작은 신호(IN)로 큰 회로의 스위치를 움직입니다.',
      '한 번 끊으면 tripped 변수로 상태를 기억해 저절로 다시 붙지 않게 합니다.',
      'INPUT_PULLUP을 쓰면 저항 없이 버튼을 읽습니다. 누르면 LOW입니다.',
      '이 미션의 규칙: 리셋은 경고 기준(38 °C) 아래로 식었을 때만 받아들입니다.',
    ],
    modules: ['dht', 'relay', 'button'],
    wires: {
      uno: [...dhtWires('uno'),
        { a: 'm:relay.IN', b: 'b:D7', why: 'D7이 릴레이를 붙였다 뗍니다.' },
        { a: 'm:relay.VCC', b: 'b:5V', why: '릴레이 코일은 5 V로 움직입니다.' },
        { a: 'm:relay.GND', b: 'b:GND', why: '릴레이 전류가 돌아갈 길입니다.' },
        { a: 'm:button.1', b: 'b:D4', why: 'D4를 INPUT_PULLUP으로 읽습니다. 평소 HIGH, 누르면 LOW.' },
        { a: 'm:button.2', b: 'b:GND', why: '버튼을 누르면 D4가 GND로 이어집니다.' }],
      esp32: [...dhtWires('esp32'),
        { a: 'm:relay.IN', b: 'b:IO26', why: 'IO26이 릴레이를 붙였다 뗍니다. 3.3 V 신호로 움직이는 모듈인지 확인합니다.' },
        { a: 'm:relay.VCC', b: 'b:5V', why: '릴레이 코일은 5 V로 움직입니다. USB 5V를 그대로 줍니다.' },
        { a: 'm:relay.GND', b: 'b:GND', why: '릴레이 전류가 돌아갈 길입니다.' },
        { a: 'm:button.1', b: 'b:IO27', why: 'IO27을 INPUT_PULLUP으로 읽습니다. 평소 HIGH, 누르면 LOW.' },
        { a: 'm:button.2', b: 'b:GND', why: '버튼을 누르면 IO27이 GND로 이어집니다.' }],
      nodemcu: [...dhtWires('nodemcu'),
        { a: 'm:relay.IN', b: 'b:D7', why: 'D7(GPIO13)이 릴레이를 붙였다 뗍니다. 3.3 V 신호로 움직이는 모듈인지 확인합니다. D3 · D4 · D8은 부팅 때 상태가 정해져 있어 피합니다.' },
        { a: 'm:relay.VCC', b: 'b:Vin', why: '릴레이 코일은 5 V로 움직입니다. NodeMCU에서는 USB 5 V가 나오는 Vin에서 줍니다.' },
        { a: 'm:relay.GND', b: 'b:GND', why: '릴레이 전류가 돌아갈 길입니다.' },
        { a: 'm:button.1', b: 'b:D1', why: 'D1(GPIO5)을 INPUT_PULLUP으로 읽습니다. 평소 HIGH, 누르면 LOW.' },
        { a: 'm:button.2', b: 'b:GND', why: '버튼을 누르면 D1이 GND로 이어집니다.' }],
    },
    baud: BAUD,
    code: {
      nodemcu: '',   // 아래 toNode 로 채움
      uno: `#include <DHT.h>               // DHT sensor library (Adafruit)

const int DHT_PIN = 2;          // DHT11 DATA → D2
const int RELAY_PIN = 7;        // 릴레이 IN → D7
const int BUTTON_PIN = 4;       // 리셋 버튼 → D4 (다른 다리는 GND)
const float T_WARN = 38;        // 리셋을 받아 주는 온도 (이 미션의 규칙)
const float T_DANGER = 45;      // 차단 온도 (LAB 02와 같음)
const int RELAY_ON = HIGH;      // 모듈에 따라 LOW가 "붙음"일 수 있어요
const unsigned long READ_MS = 2000;

DHT dht(DHT_PIN, DHT11);
bool tripped = false;           // 한 번 끊기면 리셋 버튼 전까지 잠금
float t = NAN;
unsigned long lastRead = 0;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);   // 누르면 LOW
  digitalWrite(RELAY_PIN, RELAY_ON);   // 부하 연결
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  // 1) 2초마다 온도를 읽고 판정 (delay 없이 millis로)
  if (millis() - lastRead >= READ_MS) {
    lastRead = millis();
    t = dht.readTemperature();
    if (!isnan(t) && t >= T_DANGER && !tripped) {
      tripped = true;
      digitalWrite(RELAY_PIN, !RELAY_ON);  // 부하 차단
      Serial.println("위험 온도 → 부하 차단 (잠금)");
    }
    Serial.print("온도 ");
    Serial.print(t, 0);
    Serial.println(tripped ? " °C · 차단 중" : " °C · 연결");
  }

  // 2) 버튼은 매번 확인 (눌린 순간만)
  if (tripped && digitalRead(BUTTON_PIN) == LOW) {
    if (t < T_WARN) {
      tripped = false;
      digitalWrite(RELAY_PIN, RELAY_ON);
      Serial.println("리셋 → 부하 다시 연결");
    } else {
      Serial.println("아직 뜨거워요 → 리셋 안 됨");
    }
    while (digitalRead(BUTTON_PIN) == LOW) delay(10);  // 뗄 때까지 기다림
  }
}`,
      esp32: `#include <DHT.h>               // DHT sensor library (Adafruit)

const int DHT_PIN = 4;          // DHT11 DATA → IO4
const int RELAY_PIN = 26;       // 릴레이 IN → IO26
const int BUTTON_PIN = 27;      // 리셋 버튼 → IO27 (다른 다리는 GND)
const float T_WARN = 38;        // 리셋을 받아 주는 온도 (이 미션의 규칙)
const float T_DANGER = 45;      // 차단 온도 (LAB 02와 같음)
const int RELAY_ON = HIGH;      // 모듈에 따라 LOW가 "붙음"일 수 있어요
const unsigned long READ_MS = 2000;

DHT dht(DHT_PIN, DHT11);
bool tripped = false;           // 한 번 끊기면 리셋 버튼 전까지 잠금
float t = NAN;
unsigned long lastRead = 0;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);   // 누르면 LOW
  digitalWrite(RELAY_PIN, RELAY_ON);   // 부하 연결
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  // 1) 2초마다 온도를 읽고 판정 (delay 없이 millis로)
  if (millis() - lastRead >= READ_MS) {
    lastRead = millis();
    t = dht.readTemperature();
    if (!isnan(t) && t >= T_DANGER && !tripped) {
      tripped = true;
      digitalWrite(RELAY_PIN, !RELAY_ON);  // 부하 차단
      Serial.println("위험 온도 → 부하 차단 (잠금)");
    }
    Serial.print("온도 ");
    Serial.print(t, 0);
    Serial.println(tripped ? " °C · 차단 중" : " °C · 연결");
  }

  // 2) 버튼은 매번 확인 (눌린 순간만)
  if (tripped && digitalRead(BUTTON_PIN) == LOW) {
    if (t < T_WARN) {
      tripped = false;
      digitalWrite(RELAY_PIN, RELAY_ON);
      Serial.println("리셋 → 부하 다시 연결");
    } else {
      Serial.println("아직 뜨거워요 → 리셋 안 됨");
    }
    while (digitalRead(BUTTON_PIN) == LOW) delay(10);  // 뗄 때까지 기다림
  }
}`,
    },
  },
];

/* NodeMCU 코드는 Uno 코드에서 핀 · 통신 속도 · 기준 전압만 바꿔 만든다 (코드에서는 D5처럼 보드 이름을 쓴다) */
function toNode(code: string, subs: [string, string][]): string {
  let c = code;
  for (const [a, b] of subs) {
    if (!c.includes(a)) throw new Error(`NodeMCU 코드 바꾸기 실패: ${a}`);
    c = c.split(a).join(b);
  }
  return c;
}
const BAUD_SUB: [string, string] = ['Serial.begin(9600);', 'Serial.begin(115200);'];
const NODE_SUBS: Record<string, [string, string][]> = {
  blink: [['const int LED_PIN = 13;     // LED 모듈 S → D13', 'const int LED_PIN = D5;     // LED 모듈 S → D5 (GPIO14)'], ['// 5 V → 켜짐', '// 3.3 V → 켜짐'], BAUD_SUB],
  volt: [['const int SENSOR_PIN = A0;      // 전압 센서 S → A0', 'const int SENSOR_PIN = A0;      // 전압 센서 S → A0 (유일한 아날로그 입력)'],
    ['const float VREF = 5.0;           // Uno ADC 기준 전압', 'const float VREF = 3.2;           // A0 전 범위 (보드의 220 kΩ · 100 kΩ 분배)'], BAUD_SUB],
  temp: [['const int DHT_PIN = 2;          // DHT11 DATA → D2', 'const int DHT_PIN = D2;         // DHT11 DATA → D2 (GPIO4)'],
    ['const int BUZZER_PIN = 8;       // 부저 S → D8', 'const int BUZZER_PIN = D6;      // 부저 S → D6 (GPIO12)'], BAUD_SUB],
  cutoff: [['const int DHT_PIN = 2;          // DHT11 DATA → D2', 'const int DHT_PIN = D2;         // DHT11 DATA → D2 (GPIO4)'],
    ['const int RELAY_PIN = 7;        // 릴레이 IN → D7', 'const int RELAY_PIN = D7;       // 릴레이 IN → D7 (GPIO13)'],
    ['const int BUTTON_PIN = 4;       // 리셋 버튼 → D4 (다른 다리는 GND)', 'const int BUTTON_PIN = D1;      // 리셋 버튼 → D1 (GPIO5, 다른 다리는 GND)'], BAUD_SUB],
};
for (const m of MISSIONS) m.code.nodemcu = toNode(m.code.uno, NODE_SUBS[m.id]);
