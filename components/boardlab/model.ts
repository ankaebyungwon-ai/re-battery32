/*
 * 보드 3D 모델 — 사진이나 3D 파일 없이 코드로 만든다.
 * 단위 mm. 기판 윗면이 y = 0. 부품마다 Group 하나(userData.part = id)로 묶어
 * 이름표 · 퀴즈 · 조립에서 같은 덩어리를 가리킨다.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PIN_KIND_COLOR, pinPos, type Board, type Part } from './boards';

const PCB_T = 1.6;

export interface BuiltBoard {
  root: THREE.Group;
  parts: Map<string, THREE.Group>;
  home: Map<string, THREE.Vector3>;
  footprints: Map<string, THREE.Mesh>;
  pins: THREE.Mesh[];
  anchors: Map<string, THREE.Vector3>;
  setPinColors(on: boolean): void;
  dispose(): void;
}

/* ── 재료 ── */
export const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
export const metal = (color = '#c8ccd1', rough = 0.32) => std(color, { metalness: 0.9, roughness: rough });
export const gold = () => std('#d7b45a', { metalness: 0.85, roughness: 0.3 });
export const plastic = (color = '#16181b') => std(color, { roughness: 0.62 });

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, aniso = 4) {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext('2d')!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/* 0~1 사이 고정 난수 (매번 같은 무늬) */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function box(w: number, h: number, d: number, mat: THREE.Material, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function cyl(r: number, h: number, mat: THREE.Material, seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
/** 윗면 글자판 */
export function topText(w: number, d: number, lines: { t: string; size: number; color: string }[], y: number) {
  const K = 40;
  const tex = canvasTex(w * K, d * K, (g) => {
    g.clearRect(0, 0, w * K, d * K);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const total = lines.reduce((a, l) => a + l.size * 1.35, 0);
    let yy = (d * K) / 2 - (total * K) / 2;
    for (const l of lines) {
      g.fillStyle = l.color;
      g.font = `600 ${l.size * K}px "IBM Plex Mono", ui-monospace, monospace`;
      g.fillText(l.t, (w * K) / 2, yy + (l.size * 1.35 * K) / 2);
      yy += l.size * 1.35 * K;
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y + 0.01;
  return m;
}

/* ── 부품별 모양 ── */
function buildPart(b: Board, p: Part, pins: THREE.Mesh[]): THREE.Group {
  const g = new THREE.Group();
  const [w, d, h] = p.size;
  switch (p.kind) {
    case 'dip': {
      const sock = box(w + 2.2, 1.6, d + 2.6, plastic('#1c1d20'));
      sock.position.y = 0.8; g.add(sock);
      const body = box(w, h - 1.6, 6.4, plastic('#232427'), 0.25);
      body.position.y = 1.6 + (h - 1.6) / 2; g.add(body);
      const notch = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 20, 1, false, 0, Math.PI), plastic('#0d0e10'));
      notch.position.set(-w / 2, h + 0.01, 0); notch.rotation.y = Math.PI / 2; g.add(notch);
      g.add(topText(w * 0.8, 5, [{ t: 'ATMEGA328P-PU', size: 1.1, color: '#cfd3d8' }, { t: '1426 · AVR', size: 0.8, color: '#9aa0a6' }], h));
      const leg = metal('#b9bec4');
      for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
        const l = box(0.5, 1.1, 0.9, leg); l.position.set(-w / 2 + 1.27 + i * 2.54, 1.9, s * 3.55); g.add(l);
      }
      break;
    }
    case 'usbB': {
      const shell = box(w, h, d, metal('#c3c7cc', 0.28), 0.4);
      shell.position.y = h / 2; g.add(shell);
      const mouth = box(0.6, 7.6, 8.4, plastic('#0f1012'));
      mouth.position.set(-w / 2 - 0.05, h / 2 + 0.6, 0); g.add(mouth);
      const tongue = box(0.7, 3, 6.2, plastic('#f2f2f2'));
      tongue.position.set(-w / 2 + 0.2, h / 2, 0); g.add(tongue);
      break;
    }
    case 'qfn': {
      const body = box(w, h, d, plastic('#2a2c30'), 0.15); body.position.y = h / 2; g.add(body);
      g.add(topText(w * 0.9, d * 0.6, [{ t: b.style.qfn, size: 0.8, color: '#b7bcc2' }], h));
      const pad = metal('#c9ccd0');
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
        const a = box(0.3, 0.2, 0.5, pad); a.position.set(-1.9 + i * 0.76, 0.1, s * (d / 2 + 0.15)); g.add(a);
        const c = box(0.5, 0.2, 0.3, pad); c.position.set(s * (w / 2 + 0.15), 0.1, -1.9 + i * 0.76); g.add(c);
      }
      break;
    }
    case 'jack': {
      const body = box(w, h, d, plastic('#141518'), 0.6); body.position.y = h / 2; g.add(body);
      const hole = cyl(3.1, 1, plastic('#050506')); hole.rotation.z = Math.PI / 2; hole.position.set(-w / 2 - 0.3, h / 2 + 0.5, 0); g.add(hole);
      const pin = cyl(1.0, 1.4, metal()); pin.rotation.z = Math.PI / 2; pin.position.set(-w / 2 - 0.2, h / 2 + 0.5, 0); g.add(pin);
      break;
    }
    case 'sot223': {
      const body = box(6.5, 1.6, 3.5, plastic('#1e2023'), 0.15); body.position.set(0, 0.8, 0.9); g.add(body);
      const tab = box(3.2, 0.25, 2.2, metal('#c9ccd0')); tab.position.set(0, 0.12, -2.3); g.add(tab);
      for (const x of [-2.3, 0, 2.3]) { const l = box(0.7, 0.25, 1.6, metal('#c9ccd0')); l.position.set(x, 0.12, 3.2); g.add(l); }
      const label = topText(5.6, 2.6, [{ t: b.style.ldo, size: 0.62, color: '#aeb3b9' }], 1.6);
      label.position.z = 0.9; g.add(label);
      break;
    }
    case 'cap': {
      for (const s of [-1, 1]) {
        const c = new THREE.Group();
        const base = box(6.6, 0.9, 6.6, plastic('#191a1d')); base.position.y = 0.45; c.add(base);
        const can = cyl(3.1, h - 0.9, metal('#cdd1d6', 0.35)); can.position.y = 0.9 + (h - 0.9) / 2; c.add(can);
        const mark = new THREE.Mesh(new THREE.CylinderGeometry(3.12, 3.12, 0.05, 28, 1, false, 0, Math.PI / 2), plastic('#202226'));
        mark.position.y = h + 0.01; c.add(mark);
        const vent = box(4.2, 0.06, 0.25, plastic('#8d9297')); vent.position.y = h + 0.03; c.add(vent);
        const vent2 = vent.clone(); vent2.rotation.y = Math.PI / 2; c.add(vent2);
        c.position.x = s * 3.3; g.add(c);
      }
      break;
    }
    case 'led': {
      const many = p.size[1] > 2;
      for (const z of many ? [-1, 1] : [0]) {
        const lens = box(1.6, 0.6, 0.8, std(p.color!, { emissive: p.color!, emissiveIntensity: 0.35, roughness: 0.25, transparent: true, opacity: 0.92 }));
        lens.position.set(0, 0.3, z); g.add(lens);
        for (const s of [-1, 1]) { const e = box(0.3, 0.35, 0.8, metal('#cfd3d8')); e.position.set(s * 0.8, 0.18, z); g.add(e); }
      }
      break;
    }
    case 'tact': {
      const base = box(w, 2.2, d, metal('#bfc3c8', 0.4), 0.2); base.position.y = 1.1; g.add(base);
      const ring = box(w - 1.2, 0.5, d - 1.2, plastic('#2a2b2e')); ring.position.y = 2.45; g.add(ring);
      const btn = cyl(1.7, 1.3, plastic('#111214')); btn.position.y = 3.2; g.add(btn);
      break;
    }
    case 'xtal': {
      const can = box(w, h, d, metal('#d4d7db', 0.25), 1.6); can.position.y = h / 2; g.add(can);
      g.add(topText(w * 0.7, d * 0.6, [{ t: '16.000', size: 1.1, color: '#6f757c' }], h));
      break;
    }
    case 'module': {
      // 모듈 기판(안테나까지 이어짐)은 이 부품에 넣고, 금속 덮개를 올린다
      const M = p.module!;
      const mpcb = box(M.w, 0.8, M.d, std(M.color, { roughness: 0.55 }), 0.15);
      mpcb.position.set(M.dx, 0.4, 0); g.add(mpcb);
      const shield = box(w, h - 0.8, d, metal('#c9cdd2', 0.34), 0.3);
      shield.position.y = 0.8 + (h - 0.8) / 2; g.add(shield);
      // 덮개 둘레의 살짝 낮은 테 (프레스 자국)
      const rim = box(w - 0.9, 0.05, d - 0.9, metal('#bcc1c7', 0.45));
      rim.position.y = h + 0.02; g.add(rim);
      g.add(topText(w * 0.86, d * 0.78, M.lines.map((t, i) => ({ t, size: i === 0 ? 1.15 : 0.82, color: i === 0 ? '#3f454c' : '#565c63' })), h + 0.05));
      // 모듈 가장자리 반쪽 구멍 납땜 자리 (캐스텔레이션) — 긴 두 변 + 안테나 반대쪽 끝
      const cast = gold();
      const x0 = M.dx + M.w / 2 - 1.0;   // 안테나 반대쪽 끝에서부터
      for (let i = 0; i < M.castN; i++) for (const sg of [-1, 1]) {
        const c = box(0.7, 0.85, 0.55, cast); c.position.set(x0 - i * M.castPitch, 0.42, sg * (M.d / 2)); g.add(c);
      }
      for (let i = 0; i < M.endN; i++) {
        const c = box(0.55, 0.85, 0.7, cast); c.position.set(M.dx + M.w / 2, 0.42, (i - (M.endN - 1) / 2) * M.castPitch); g.add(c);
      }
      break;
    }
    case 'antenna': {
      // 구불구불한 안테나 선 (모듈 기판 끝, 위에서 본 모양) — 크기에 맞춰 늘어남
      const tr = std('#c9a24e', { metalness: 0.8, roughness: 0.35 });
      const y = 0.83;
      const lane = (x: number, z: number, lw: number, ld: number) => { const m = box(lw, 0.06, ld, tr); m.position.set(x, y, z); g.add(m); };
      const n = Math.max(3, Math.floor((w - 1.4) / 1.2));
      const L = d * 0.68;
      const xs = Array.from({ length: n }, (_, i) => -((n - 1) * 1.2) / 2 + i * 1.2);
      xs.forEach((x, i) => { lane(x, 0, 0.42, L); if (i < xs.length - 1) lane(x + 0.6, i % 2 ? L / 2 : -L / 2, 1.62, 0.42); });
      lane(xs[xs.length - 1] + 0.9, (n - 1) % 2 ? L / 2 : -L / 2, 1.2, 0.42);
      break;
    }
    case 'resPair': {
      // 0603 칩 저항 두 개: 검은 몸통 + 은색 양 끝
      for (const sx of [-0.9, 0.9]) {
        const body = box(0.9, 0.42, 1.7, std('#1b1c1f', { roughness: 0.5 })); body.position.set(sx, 0.21, 0); g.add(body);
        for (const sz of [-1, 1]) { const e = box(0.92, 0.45, 0.32, metal('#d0d3d7', 0.3)); e.position.set(sx, 0.22, sz * 0.95); g.add(e); }
      }
      g.add(topText(2.6, 0.9, [{ t: '224 104', size: 0.42, color: '#c9ccd0' }], 0.44));
      break;
    }
    case 'microUsb': {
      const shell = box(w, h, d, metal('#c3c7cc', 0.28), 0.5); shell.position.y = h / 2; g.add(shell);
      const mouth = box(0.4, 1.6, 6.2, plastic('#0f1012')); mouth.position.set(w / 2 + 0.02, h / 2, 0); g.add(mouth);
      break;
    }
    case 'smdBtn': {
      const base = box(w, 1.1, d, metal('#bfc3c8', 0.4), 0.15); base.position.y = 0.55; g.add(base);
      const btn = box(2.2, 0.8, 1.6, plastic('#1a1b1e'), 0.3); btn.position.y = 1.5; g.add(btn);
      break;
    }
    case 'header': {
      for (const hid of p.headers ?? []) {
        const hd = b.headers.find((x) => x.id === hid)!;
        const n = hd.pins.length;
        const alongX = hd.step[0] !== 0;
        const [x0, z0] = pinPos(hd, 0);
        const [x1, z1] = pinPos(hd, n - 1);
        const cx = (x0 + x1) / 2 - p.at[0], cz = (z0 + z1) / 2 - p.at[1];
        const len = n * 2.54;
        if (hd.female) {
          const strip = box(alongX ? len : 2.54, h, alongX ? 2.54 : len, plastic('#141518'), 0.12);
          strip.position.set(cx, h / 2, cz); g.add(strip);
          hd.pins.forEach((pin, i) => {
            const [px, pz] = pinPos(hd, i);
            const hole = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 1.05), std('#050506', { roughness: 0.9 }));
            hole.position.set(px - p.at[0], h + 0.04, pz - p.at[1]);
            hole.userData = { pin: `${hid}.${i}`, name: pin.name, kind: pin.kind, note: pin.note ?? '' };
            pins.push(hole); g.add(hole);
          });
        } else if (hd.up) {
          // ICSP: 수 헤더, 핀이 위로
          const base = box(2.54, 2.5, 2.54 * n, plastic('#141518'));
          base.position.set(cx, 1.25, cz); g.add(base);
          hd.pins.forEach((pin, i) => {
            const [px, pz] = pinPos(hd, i);
            const post = box(0.64, 6, 0.64, gold());
            post.position.set(px - p.at[0], 3, pz - p.at[1]);
            post.userData = { pin: `${hid}.${i}`, name: pin.name, kind: pin.kind, note: pin.note ?? '' };
            pins.push(post); g.add(post);
          });
        } else {
          // ESP32 · NodeMCU: 핀이 아래로. 기판 아래 플라스틱 받침 + 윗면 볼록한 납땜
          const strip = box(len, 2.5, 2.54, plastic('#141518'), 0.15);
          strip.position.set(cx, -PCB_T - 1.25, cz); g.add(strip);
          const tin = std('#dfe2e6', { metalness: 0.9, roughness: 0.22 });
          hd.pins.forEach((pin, i) => {
            const [px, pz] = pinPos(hd, i);
            const post = box(0.64, 8.6, 0.64, gold());
            post.position.set(px - p.at[0], -PCB_T - 4.3 + 0.6, pz - p.at[1]); g.add(post);
            const ring = cyl(0.95, 0.06, std('#c9a24e', { metalness: 0.8, roughness: 0.35 }), 20);
            ring.position.set(px - p.at[0], 0.03, pz - p.at[1]); g.add(ring);
            const pad = new THREE.Mesh(new THREE.SphereGeometry(0.82, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), tin.clone());
            pad.scale.y = 0.55; pad.castShadow = true;
            pad.position.set(px - p.at[0], 0.02, pz - p.at[1]);
            pad.userData = { pin: `${hid}.${i}`, name: pin.name, kind: pin.kind, note: pin.note ?? '' };
            pins.push(pad); g.add(pad);
          });
        }
      }
      break;
    }
  }
  g.traverse((o) => { o.userData.part ??= p.id; });
  return g;
}

/* ── 기판 윗면 무늬: 배선 · 실크 인쇄 · 부품 자리 테두리 ── */
function pcbTop(b: Board) {
  const [W, D] = b.size;
  const K = 14;
  const X = (x: number) => (x + W / 2) * K;
  const Z = (z: number) => (z + D / 2) * K;
  return canvasTex(W * K, D * K, (g) => {
    g.fillStyle = b.pcb; g.fillRect(0, 0, W * K, D * K);
    // 배선 무늬 (장식, 실제 배선 아님)
    const r = rng(b.style.seed);
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = b.style.trace;
      g.lineWidth = (0.25 + r() * 0.35) * K;
      let x = -W / 2 + r() * W, z = -D / 2 + r() * D;
      g.beginPath(); g.moveTo(X(x), Z(z));
      for (let k = 0; k < 3; k++) {
        const len = 3 + r() * 12; const dir = Math.floor(r() * 4);
        if (dir === 0) x += len; else if (dir === 1) z += len * 0.6; else if (dir === 2) { x += len * 0.7; z -= len * 0.7; } else x -= len;
        x = Math.max(-W / 2 + 1, Math.min(W / 2 - 1, x)); z = Math.max(-D / 2 + 1, Math.min(D / 2 - 1, z));
        g.lineTo(X(x), Z(z));
      }
      g.stroke();
      g.fillStyle = b.style.via;
      g.beginPath(); g.arc(X(x), Z(z), 0.45 * K, 0, Math.PI * 2); g.fill();
    }
    // 부품 자리 테두리 (조립할 때 어디에 놓는지 보이는 실크)
    g.strokeStyle = b.silk; g.lineWidth = 0.16 * K; g.globalAlpha = 0.6;
    for (const p of b.parts) {
      if (p.kind === 'antenna' || p.kind === 'led') continue;
      if (p.kind === 'header' || p.kind === 'resPair' || p.y) continue;
      const [w, d] = p.kind === 'dip' ? [p.size[0] + 2.6, p.size[1] + 3] : p.module ? [p.module.w, p.module.d] : [p.size[0] + 0.8, p.size[1] + 0.8];
      const cx = p.module ? p.at[0] + p.module.dx : p.at[0];
      g.strokeRect(X(cx - w / 2), Z(p.at[1] - d / 2), w * K, d * K);
    }
    g.globalAlpha = 1;
    // 핀 자리(금색 링)와 핀 이름
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const hd of b.headers) {
      hd.pins.forEach((pin, i) => {
        const [px, pz] = pinPos(hd, i);
        g.fillStyle = '#d7b45a'; g.beginPath(); g.arc(X(px), Z(pz), 0.95 * K, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2a2016'; g.beginPath(); g.arc(X(px), Z(pz), 0.45 * K, 0, Math.PI * 2); g.fill();
        if (hd.up || pin.name === 'RSV') return;
        const label = pin.name.replace(/^IO/, '');
        g.save();
        g.fillStyle = b.silk; g.font = `600 ${1.05 * K}px "IBM Plex Mono", monospace`;
        const off = pz < 0 ? b.style.labelOff : -b.style.labelOff;
        g.translate(X(px), Z(pz + off)); g.rotate(-Math.PI / 2);
        g.fillText(label, 0, 0);
        g.restore();
      });
    }
    // 글자
    for (const t of b.silkText) {
      g.save(); g.fillStyle = b.silk; g.font = `700 ${t.size * K}px "Pretendard Variable", "IBM Plex Mono", sans-serif`;
      g.translate(X(t.x), Z(t.z)); if (t.rot) g.rotate(t.rot); g.fillText(t.t, 0, 0); g.restore();
    }
    // 고정 구멍
    for (const [hx, hz] of b.holes) {
      g.fillStyle = '#d7b45a'; g.beginPath(); g.arc(X(hx), Z(hz), 2.1 * K, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e9e5dc'; g.beginPath(); g.arc(X(hx), Z(hz), 1.6 * K, 0, Math.PI * 2); g.fill();
    }
    // 테두리
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.5 * K; g.strokeRect(0, 0, W * K, D * K);
  }, 8);
}
function pcbBottom(b: Board) {
  const [W, D] = b.size;
  const K = 8;
  const X = (x: number) => (x + W / 2) * K;
  const Z = (z: number) => (D / 2 - z) * K;   // 아래에서 보는 면
  return canvasTex(W * K, D * K, (g) => {
    g.fillStyle = b.pcb; g.fillRect(0, 0, W * K, D * K);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, W * K, D * K);
    g.fillStyle = '#d9dde1';
    for (const hd of b.headers) hd.pins.forEach((_, i) => { const [px, pz] = pinPos(hd, i); g.beginPath(); g.arc(X(px), Z(pz), 1.0 * K, 0, Math.PI * 2); g.fill(); });
    for (const p of b.parts) if (p.kind === 'dip') for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
      g.beginPath(); g.arc(X(p.at[0] - p.size[0] / 2 + 1.27 + i * 2.54), Z(p.at[1] + s * 3.81), 0.9 * K, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = b.silk; g.font = `700 ${3 * K}px "IBM Plex Mono", monospace`; g.textAlign = 'center';
    g.save(); g.translate(X(0), Z(0)); g.scale(-1, 1); g.fillText(b.style.bottom, 0, 0); g.restore();
  });
}

export function buildBoard(b: Board): BuiltBoard {
  const root = new THREE.Group();
  const [W, D] = b.size;
  const disposables: { dispose(): void }[] = [];

  // 기판 단면은 유리섬유(FR4) 색, 위아래 면은 무늬 판으로 덮는다
  const pcbMat = std('#a99a6b', { roughness: 0.85 });
  const pcb = box(W, PCB_T, D, pcbMat, 0.5);
  pcb.position.y = -PCB_T / 2; pcb.userData.part = '__pcb'; root.add(pcb);
  const topTex = pcbTop(b);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, D - 0.12), new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.42, metalness: 0.05 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.005; top.receiveShadow = true; top.userData.part = '__pcb'; root.add(top);
  const botTex = pcbBottom(b);
  const bot = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, D - 0.12), new THREE.MeshStandardMaterial({ map: botTex, roughness: 0.55 }));
  bot.rotation.x = Math.PI / 2; bot.position.y = -PCB_T - 0.005; bot.userData.part = '__pcb'; root.add(bot);
  disposables.push(topTex, botTex);

  // 장식용 작은 칩 부품(저항 · 콘덴서) — 부품 번호 없음
  const r = rng(b.style.seed + 101);
  const tiny = [std('#1d1e21', { roughness: 0.5 }), std('#b8925a', { roughness: 0.45 }), std('#2c2e33', { roughness: 0.5 })];
  const capEnd = metal('#d2d5d9', 0.3);
  const busy = (x: number, z: number) => b.parts.some((p) => {
    const [w, d] = p.module ? [p.module.w + 6, p.module.d + 1] : [p.size[0] + 3, p.size[1] + 3];
    const cx = p.module ? p.at[0] + p.module.dx : p.at[0];
    return Math.abs(x - cx) < w / 2 && Math.abs(z - p.at[1]) < d / 2;
  }) || b.holes.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 3.4) || Math.abs(Math.abs(z) - b.style.rowZ) < 3.6;
  for (let i = 0; i < b.style.decor; i++) {
    const x = -W / 2 + 3 + r() * (W - 6), z = -D / 2 + 3 + r() * (D - 6);
    if (busy(x, z)) continue;
    // 0603 칩 부품: 몸통 + 은색 양 끝
    const m = new THREE.Group();
    const bodyM = box(1.0, 0.45, 0.8, tiny[i % 3]); bodyM.position.y = 0.225; m.add(bodyM);
    for (const sx of [-1, 1]) { const e = box(0.32, 0.48, 0.82, capEnd); e.position.set(sx * 0.62, 0.24, 0); m.add(e); }
    m.position.set(x, 0, z); if (r() > 0.5) m.rotation.y = Math.PI / 2;
    m.traverse((o) => { o.userData.part = '__pcb'; });
    root.add(m);
  }

  const parts = new Map<string, THREE.Group>();
  const home = new Map<string, THREE.Vector3>();
  const footprints = new Map<string, THREE.Mesh>();
  const anchors = new Map<string, THREE.Vector3>();
  const pins: THREE.Mesh[] = [];
  for (const p of b.parts) {
    const g = buildPart(b, p, pins);
    g.position.set(p.at[0], p.y ?? 0, p.at[1]);
    g.userData.part = p.id;
    root.add(g);
    parts.set(p.id, g);
    home.set(p.id, g.position.clone());
    const fw = p.module ? p.module.w : p.size[0] + 1.2, fd = p.module ? p.module.d : p.size[1] + 1.2;
    const fx = p.module ? p.at[0] + p.module.dx : p.at[0];
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), new THREE.MeshBasicMaterial({ color: '#ffb000', transparent: true, opacity: 0, depthWrite: false }));
    fp.rotation.x = -Math.PI / 2; fp.position.set(fx, 0.06, p.at[1]);
    fp.userData = { footprint: p.id }; fp.visible = false;
    root.add(fp); footprints.set(p.id, fp);
    const maleDown = p.kind === 'header' && b.headers.some((h) => (p.headers ?? []).includes(h.id) && !h.female && !h.up);
    const topY = (p.y ?? 0) + (maleDown ? 1.2 : p.size[2]);
    anchors.set(p.id, new THREE.Vector3(p.kind === 'module' ? p.at[0] + 2 : p.at[0], topY + 1.2 - (p.y ?? 0), p.at[1]));
  }

  const pinMats = pins.map((m) => m.material as THREE.MeshStandardMaterial);
  const pinBase = pinMats.map((m) => m.color.clone());
  return {
    root, parts, home, footprints, pins, anchors,
    setPinColors(on) {
      pins.forEach((m, i) => {
        const mat = pinMats[i];
        if (on) { const c = new THREE.Color(PIN_KIND_COLOR[m.userData.kind as keyof typeof PIN_KIND_COLOR]); mat.color.copy(c); mat.emissive.copy(c); mat.emissiveIntensity = 0.45; }
        else { mat.color.copy(pinBase[i]); mat.emissive.setRGB(0, 0, 0); mat.emissiveIntensity = 0; }
      });
    },
    dispose() {
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      disposables.forEach((x) => x.dispose());
    },
  };
}
