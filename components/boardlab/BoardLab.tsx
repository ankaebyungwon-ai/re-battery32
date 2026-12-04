'use client';
/*
 * BoardLab — 보드 작업대 페이지의 움직이는 부분 전체.
 * 무대(3D) · 01 작업대 · 02 보드 수업 · 03 퀴즈와 조립 · 04 비교가 같은 "고른 보드"를 함께 쓴다.
 */
import { useState } from 'react';
import Link from 'next/link';
import EvidenceTag from '@/components/EvidenceTag';
import { ATTACHED, BOARDS, BOARD_KEYS, PIN_KIND_COLOR, PIN_KIND_LABEL, type BoardKey, type PinKind } from './boards';
import Stage, { type StageCmd } from './Stage';
import Workbench from './Workbench';
import s from './boardlab.module.css';

const COMPARE: { k: string; v: Record<BoardKey, string> }[] = [
  { k: '칩', v: { uno: 'ATmega328P (8비트)', esp32: 'ESP32 (32비트 2코어)', nodemcu: 'ESP8266EX (32비트)' } },
  { k: '클럭', v: { uno: '16 MHz', esp32: '최대 240 MHz', nodemcu: '80 MHz (160까지)' } },
  { k: '플래시', v: { uno: '32 KB', esp32: '4 MB', nodemcu: '4 MB' } },
  { k: 'RAM', v: { uno: '2 KB', esp32: '520 KB', nodemcu: '약 80 KB' } },
  { k: '아날로그 입력', v: { uno: '6개 · 10비트 (0~1023)', esp32: 'ADC1 6개 + ADC2 · 12비트 (0~4095)', nodemcu: 'A0 1개 · 10비트 (0~3.2 V)' } },
  { k: '무선', v: { uno: '—', esp32: 'Wi-Fi + 블루투스', nodemcu: 'Wi-Fi' } },
  { k: '논리 전압', v: { uno: '5 V', esp32: '3.3 V', nodemcu: '3.3 V' } },
  { k: '컴퓨터 연결', v: { uno: 'USB-B', esp32: '마이크로 USB', nodemcu: '마이크로 USB (CP2102)' } },
  { k: '이 사이트에서', v: { uno: '센서 40종 예제의 Uno 판', esp32: 'LAB 02 BMS 모형', nodemcu: '작업대 미션 · 자유 배선' } },
];

export default function BoardLab() {
  const [board, setBoard] = useState<BoardKey>('uno');
  const [cmd, setCmd] = useState<StageCmd | null>(null);
  const [copied, setCopied] = useState(false);
  const B = BOARDS[board];
  const send = (c: Omit<StageCmd, 'n'>) => setCmd({ ...c, n: Date.now() });

  return (
    <>
      <section className={`section ${s.stageSec}`} aria-labelledby="h-stage">
        <div className="wrap">
          <h2 id="h-stage" className="vh">3D 보드</h2>
          <Stage board={board} onBoard={setBoard} cmd={cmd} />
        </div>
      </section>

      <section className="section" aria-labelledby="h-bench" id="bench">
        <div className="wrap">
          <p className={`label ${s.num} ${s.secNo}`}>01 작업대</p>
          <h2 id="h-bench">선을 이어 배터리 관리 장치를 한 단계씩</h2>
          <p className="lead">보드와 모듈을 점퍼선으로 잇고 실행합니다. 작업대가 전원을 넣기 전에 모든 선을 검사해서, 빠진 선과 합선 · 과전압 같은 위험한 선을 먼저 알려 줍니다. 네 미션은 BMS가 하는 일(알리기 → 전압 재기 → 온도 판정 → 차단) 순서이고, 마지막 자유 배선에서는 센서 키트 40종 가운데 최대 4개를 골라 직접 핀을 정해 봅니다.</p>
          <p className={s.boardNow}>지금 보드: <b>{B.name}</b> · 위의 보드 탭에서 바꿀 수 있어요.</p>
          <Workbench key={board} board={board} />
        </div>
      </section>

      <section className="section" aria-labelledby="h-lesson" id="lesson">
        <div className="wrap">
          <p className={`label ${s.num} ${s.secNo}`}>02 보드 수업</p>
          <h2 id="h-lesson">{B.name}: 알아 둘 것</h2>
          <div className={s.lessonTop}>
            <div>
              <p className={`label ${s.num}`}>{B.maker} · {B.year} · {B.tagline}</p>
              <p className={s.intro}>{B.intro}</p>
            </div>
            <dl className={s.quick}>
              {B.quick.map((q) => <div key={q.k}><dt>{q.k}</dt><dd className={s.num}>{q.v}</dd></div>)}
            </dl>
          </div>

          <div className={s.lessonGrid}>
            <div>
              <h3>사양</h3>
              <table className={s.specs}>
                <caption>제조사 문서 기준 <EvidenceTag tier="company" /></caption>
                <tbody>{B.specs.map((r) => <tr key={r.k}><th scope="row">{r.k}</th><td>{r.v}</td></tr>)}</tbody>
              </table>
            </div>
            <div>
              <h3>보드 위 부품 {B.parts.length}개</h3>
              <p className={s.small}>3D 모델의 번호와 같습니다. 누르면 위의 모델이 그 부품으로 날아갑니다.</p>
              <ol className={s.partsLesson}>
                {B.parts.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => send({ type: 'focus', id: p.id })}><span className={`mono ${s.no}`}>{p.no}</span><b>{p.name}</b></button>
                    <p>{p.desc}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className={s.pros}>
            <div><h3>좋은 점</h3><ul>{B.strengths.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className={s.cons}><h3>조심할 점</h3><ul>{B.pitfalls.map((t) => <li key={t}>{t}</li>)}</ul></div>
          </div>

          <h3 className={s.h3gap}>핀</h3>
          <div className={s.pinGroups}>
            {B.pinGroups.map((g) => <div key={g.title}><h4>{g.title}</h4><p>{g.body}</p></div>)}
          </div>
          <ul className={`${s.legend} ${s.legendRow}`} aria-label="3D 모델의 핀 색 범례 (핀 색 단추를 켰을 때)">
            {(Object.keys(PIN_KIND_LABEL) as PinKind[]).filter((k) => B.headers.some((h) => h.pins.some((p) => p.kind === k))).map((k) => (
              <li key={k}><span style={{ background: PIN_KIND_COLOR[k] }} aria-hidden="true" />{PIN_KIND_LABEL[k]}</li>
            ))}
          </ul>

          <h3 className={s.h3gap}>첫 코드</h3>
          <p className={s.codeHead}><span>{B.firstCode.title}</span>
            <button type="button" className={s.linkBtn} onClick={() => navigator.clipboard?.writeText(B.firstCode.code).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1400); })}>{copied ? '복사했어요' : '복사'}</button></p>
          <pre className={s.code}><code>{B.firstCode.code}</code></pre>

          <div className={s.facts}>
            <div><h4>이 사이트에서</h4><p>{board === 'esp32' ? <><Link href="/lab/virtual-esp32">LAB 02 가상 ESP32 실험대</Link>의 BMS 모형이 이 보드로 만들어졌습니다.</> : board === 'uno' ? <><Link href="/lab/virtual-esp32">LAB 02</Link>의 센서 40종 화면에 각 센서의 Uno 예제 코드가 있습니다.</> : <>이 사이트의 BMS 모형에는 쓰지 않았지만, 위 작업대의 미션 4개와 자유 배선을 NodeMCU로도 해 볼 수 있습니다. 핀이 모자라고 아날로그 입력이 하나라서, ESP32와 비교해 보면 보드 고르는 기준이 보입니다.</>}</p></div>
            <div><h4>알고 보면</h4><ul>{B.facts.map((f) => <li key={f}>{f}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="h-quiz" id="quiz">
        <div className="wrap">
          <p className={`label ${s.num} ${s.secNo}`}>03 퀴즈 · 조립</p>
          <h2 id="h-quiz">이제 직접 손으로</h2>
          <p className="lead">읽은 것은 직접 찾아봐야 남습니다. 둘 다 맨 위 3D 모델에서 하고, 세 보드 모두 됩니다.</p>
          <div className={s.doCards}>
            <div className={s.doCard}>
              <p className="label">퀴즈 · 약 1분</p>
              <h3>부품 찾기</h3>
              <ol>
                <li><b>문제를 읽어요.</b> &ldquo;보드의 두뇌, 마이크로컨트롤러를 찾아 눌러 보세요.&rdquo;</li>
                <li><b>부품을 눌러요.</b> 모르겠으면 힌트를 보거나 건너뛰어요.</li>
                <li><b>점수를 봐요.</b> 힌트 없이 처음에 맞힌 것만 1점이에요.</li>
              </ol>
              <button type="button" className={s.btnPri} onClick={() => send({ type: 'quiz' })}>퀴즈 시작 · {B.name}</button>
              <p className={s.small}>6문제</p>
            </div>
            <div className={s.doCard}>
              <p className="label">조립 · 몇 분</p>
              <h3>분해했다가 다시 조립하기</h3>
              <ol>
                <li><b>접시에서 부품을 골라요.</b> 칩, 단자, 핀 줄, 버튼.</li>
                <li><b>제자리에 놓아요.</b> 기판의 흰 테두리와 패드가 자리입니다.</li>
                <li><b>납땜해요.</b> 마지막 부품까지 납땜하면 보드가 다시 완성돼요.</li>
              </ol>
              <button type="button" className={s.btnPri} onClick={() => send({ type: 'assemble' })}>조립 시작 · {B.name}</button>
              <p className={s.small}>부품 {B.parts.filter((p) => !ATTACHED[p.id]).length}개</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="h-compare" id="compare">
        <div className="wrap">
          <p className={`label ${s.num} ${s.secNo}`}>04 비교</p>
          <h2 id="h-compare">세 보드를 나란히</h2>
          <p className="lead">어느 보드가 맞는지 정하는 숫자들입니다. 보드 이름을 누르면 무대 · 작업대 · 수업이 모두 그 보드로 바뀝니다.</p>
          <div className={s.tablewrap} role="region" aria-labelledby="h-compare" tabIndex={0}>
            <table className={s.compare}>
              <thead>
                <tr><th scope="col">항목</th>{BOARD_KEYS.map((k) => (
                  <th scope="col" key={k} className={k === board ? s.colOn : ''}>
                    <button type="button" aria-pressed={k === board} onClick={() => setBoard(k)}>{BOARDS[k].name}</button>
                  </th>
                ))}</tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.k}><th scope="row">{r.k}</th>{BOARD_KEYS.map((k) => <td key={k} className={k === board ? s.colOn : ''}>{r.v[k]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={s.small}>값은 제조사 문서 기준입니다 <EvidenceTag tier="company" />. NodeMCU의 RAM은 Wi-Fi가 쓰고 남는 데이터 영역의 어림값입니다. 논리 전압은 입출력 핀의 전압이라, 3.3 V 보드에 5 V 신호를 넣으면 안 됩니다. BMS 모형에 ESP32를 고른 것은 측정값을 Wi-Fi 웹 화면으로 보여 주려는 목적 때문입니다(조사자 판단).</p>
        </div>
      </section>
    </>
  );
}
