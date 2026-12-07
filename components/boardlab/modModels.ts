/*
 * 작업대 3D 모듈 — 미션 모듈 7개는 부품 하나씩, 센서 키트 40종은 공통 틀(기판 색 · 핀 줄 · 대표 부품)로 만든다.
 * 단위 mm, 모듈 기판 윗면이 y = 0, 핀 줄은 모듈 왼쪽 끝(보드 쪽)에 세운다.
 * 사진 · 3D 파일 없이 모두 코드로 그린다.
 */
import * as THREE from 'three';
import { box, canvasTex, cyl, gold, metal, plastic, std, topText } from './model';
import type { Elem, ModSpec, MPin } from './modSpecs';
export { MISSION_SPECS, sensorSpec, type ModSpec } from './modSpecs';

const PCB_T = 1.6;

export interface BuiltModule {
  group: THREE.Group;
  anchors: Map<string, THREE.Vector3>;   // 핀 이름 → 선을 꽂는 끝(모듈 좌표)
  screws: Map<string, THREE.Vector3>;    // 나사 단자: 핀 이름 → 나사 머리 위 (선 끝은 anchors의 단자 입구)
  size: [number, number];
  setLit(on: boolean): void;             // LED · 램프 켜기
  setStatus(color: string | null): void; // 자유 배선 판정 색 (모듈 위 작은 표시등)
  dispose(): void;
}

/* 빛 번짐 그림 (더하기 섞기) */
let glowTex: THREE.Texture | null = null;
function glowSprite(color: string, size: number) {
  if (!glowTex) {
    glowTex = canvasTex(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
  }
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.scale.set(size, size, 1);
  m.visible = false;
  return m;
}

/* 기판 윗면: 마스크 색 + 핀 이름 실크 + 고정 구멍 */
function modTop(spec: ModSpec, pins: { p: MPin; x: number; z: number }[]) {
  const K = 16, { w, d } = spec;
  const X = (x: number) => (x + w / 2) * K, Z = (z: number) => (z + d / 2) * K;
  return canvasTex(w * K, d * K, (g) => {
    g.fillStyle = spec.pcb; g.fillRect(0, 0, w * K, d * K);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 0.35 * K;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(X(-w / 2 + 4), Z(-d / 2 + 2 + i * (d - 4) / 5)); g.lineTo(X(w / 2 - 3), Z(-d / 2 + 2 + ((i * 3) % 5) * (d - 4) / 5)); g.stroke(); }
    g.fillStyle = '#f2f4f5'; g.textBaseline = 'middle';
    g.font = `600 ${1.25 * K}px "IBM Plex Mono", monospace`;
    for (const { p, x, z } of pins) {
      if (p.screw) continue;
      g.textAlign = 'left'; g.fillText(p.label, X(x + 1.9), Z(z));
      g.fillStyle = '#d7b45a'; g.beginPath(); g.arc(X(x), Z(z), 0.95 * K, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2f4f5';
    }
    // 고정 구멍 하나 (오른쪽 위)
    g.fillStyle = '#d7b45a'; g.beginPath(); g.arc(X(w / 2 - 2.4), Z(-d / 2 + 2.4), 1.6 * K, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4c4a44'; g.beginPath(); g.arc(X(w / 2 - 2.4), Z(-d / 2 + 2.4), 1.1 * K, 0, Math.PI * 2); g.fill();
  }, 8);
}

function legs(g: THREE.Group, x: number, z: number, n: number, gap: number, h: number) {
  const m = metal('#cfd3d7', 0.3);
  for (let i = 0; i < n; i++) { const l = box(0.45, h, 0.45, m); l.position.set(x + (i - (n - 1) / 2) * gap, h / 2, z); g.add(l); }
}

/* 대표 부품 하나 그리기 */
function elem(e: Elem, lit: THREE.Object3D[], litMats: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = new THREE.Group();
  const s = e.s ?? 1;
  switch (e.t) {
    case 'led': {
      // 5 mm LED: 다리 + 반투명 몸통 + 둥근 머리
      legs(g, 0, 0, 2, 2.54, 3);
      const col = e.color ?? '#ff3b2f';
      const mat = std(col, { roughness: 0.15, transparent: true, opacity: 0.78, emissive: col, emissiveIntensity: 0.06 });
      const body = cyl(2.5 * s, 4.6 * s, mat); body.position.y = 3 + 2.3 * s; g.add(body);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.5 * s, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat); cap.position.y = 3 + 4.6 * s; g.add(cap);
      const rim = cyl(2.85 * s, 0.9, mat); rim.position.y = 3.45; g.add(rim);
      const sp = glowSprite(col, 22 * s); sp.position.y = 3 + 4 * s; g.add(sp);
      lit.push(sp); litMats.push(mat);
      break;
    }
    case 'powerLed': {
      const mat = std(e.color ?? '#ff3b2f', { roughness: 0.2, emissive: e.color ?? '#ff3b2f', emissiveIntensity: 0.9 });
      const l = box(1.6, 0.6, 0.8, mat); l.position.y = 0.3; g.add(l);
      g.userData.status = mat;
      break;
    }
    case 'smdLed': {
      const b = box(5, 1.4, 5, std('#f4f4f2', { roughness: 0.4 })); b.position.y = 0.7; g.add(b);
      const lens = cyl(1.9, 0.15, std('#fff6d6', { roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.05 })); lens.position.y = 1.45; g.add(lens);
      const sp = glowSprite('#ffffff', 16); sp.position.y = 2.5; g.add(sp); lit.push(sp);
      break;
    }
    case 'buzzer': {
      const r = 6 * s;
      const body = cyl(r, 9, plastic('#111214'), 36); body.position.y = 4.5; g.add(body);
      const lab = cyl(r * 0.8, 0.05, std('#f3f3f0', { roughness: 0.7 })); lab.position.y = 9.03; g.add(lab);
      const hole = cyl(1, 0.06, plastic('#000')); hole.position.y = 9.06; g.add(hole);
      g.add(topText(r * 1.4, r * 0.6, [{ t: '+', size: 2.4, color: '#222' }], 9.08).translateX(-r * 0.4));
      break;
    }
    case 'dht': {
      const housing = box(15.5, 5.6, 12, std('#2f7fd3', { roughness: 0.55 }), 0.6); housing.position.set(0, 2.8 + 1, 0); g.add(housing);
      const grid = canvasTex(155, 120, (c) => {
        c.fillStyle = '#2f7fd3'; c.fillRect(0, 0, 155, 120);
        c.fillStyle = '#123a66';
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) c.fillRect(14 + i * 22, 14 + j * 24, 14, 16);
      });
      const top = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 11.2), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.6 }));
      top.rotation.x = -Math.PI / 2; top.position.y = 6.62; g.add(top);
      legs(g, -9, 0, 1, 0, 1);
      break;
    }
    case 'relay': {
      const b = box(19, 15.5, 15.5, std('#2a64c8', { roughness: 0.45 }), 0.4); b.position.y = 7.75; g.add(b);
      g.add(topText(17, 13, [{ t: 'SRD-05VDC-SL-C', size: 1.3, color: '#e8eef8' }, { t: '10A 250VAC', size: 1.1, color: '#cdd9ee' }, { t: '10A 30VDC', size: 1.1, color: '#cdd9ee' }], 15.5));
      break;
    }
    case 'term': {
      const n = e.n ?? 2;
      const col = e.color ?? '#2b7de0';
      const b = box(7.6, 9.5, 5.08 * n, std(col, { roughness: 0.55 }), 0.3); b.position.y = 4.75; g.add(b);
      for (let i = 0; i < n; i++) {
        const z = (i - (n - 1) / 2) * 5.08;
        const scr = cyl(1.5, 0.6, metal('#cfd3d7', 0.35), 18); scr.position.set(0.8, 9.8, z); g.add(scr);
        const slot = box(2.6, 0.2, 0.4, plastic('#5a5f66')); slot.position.set(0.8, 10.15, z); g.add(slot);
        const mouth = box(0.2, 2.8, 3, plastic('#0b0b0c')); mouth.position.set(3.85, 3.2, z); g.add(mouth);
      }
      break;
    }
    case 'tact12': {
      const base = box(12, 3.5, 12, metal('#c5c9ce', 0.4), 0.3); base.position.y = 1.75; g.add(base);
      const cap = cyl(4.6, 3.2, plastic(e.color ?? '#d2352b'), 32); cap.position.y = 5.1; g.add(cap);
      g.userData.cap = cap;
      break;
    }
    case 'tact6': {
      const base = box(6, 3.4, 6, metal('#c5c9ce', 0.4), 0.2); base.position.y = 1.7; g.add(base);
      const cap = cyl(1.75, 1.6, plastic('#151618'), 20); cap.position.y = 4.2; g.add(cap);
      break;
    }
    case 'to92': {
      legs(g, 0, 0, 3, 1.27, 3.2);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 4.5, 24, 1, false, 0, Math.PI), plastic('#151617'));
      body.rotation.y = Math.PI / 2; body.position.y = 3.2 + 2.25; body.castShadow = true; g.add(body);
      const flat = box(4.6, 4.5, 0.05, plastic('#1c1d1f')); flat.position.set(0, 3.2 + 2.25, 0); g.add(flat);
      break;
    }
    case 'bead': {
      legs(g, 0, 0, 2, 1.4, 4);
      const b = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), std('#1a1a1a', { roughness: 0.3 })); b.position.y = 4.6; g.add(b);
      break;
    }
    case 'tube': {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.5 * s, 1.5 * s, 9 * s, 20), new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', roughness: 0.05, transmission: 0.7, transparent: true, opacity: 0.55, thickness: 0.5 }));
      glass.rotation.z = Math.PI / 2; glass.position.y = 2.2; g.add(glass);
      for (const sx of [-1, 1]) { const c = cyl(1.55 * s, 1.2, metal('#c4c8cd'), 16); c.rotation.z = Math.PI / 2; c.position.set(sx * 4.6 * s, 2.2, 0); g.add(c); }
      const ball = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 10), metal('#dfe2e6', 0.15)); ball.position.set(2.2, 2.2, 0); g.add(ball);
      break;
    }
    case 'ldr': {
      legs(g, 0, 0, 2, 3.4, 3.5);
      const disk = cyl(2.6, 1.4, std('#c96a2a', { roughness: 0.4 }), 24); disk.position.y = 4.2; g.add(disk);
      g.add(topText(4.4, 4.4, [{ t: '≋', size: 3.6, color: '#3a1c0a' }], 4.92));
      break;
    }
    case 'twinEyes': {
      for (const sx of [-1, 1]) {
        const c = cyl(8, 12, metal('#d0d4d8', 0.35), 32); c.position.set(sx * 13, 6, 0); g.add(c);
        const mesh = cyl(6.6, 0.1, plastic('#2a2b2d'), 32); mesh.position.set(sx * 13, 12.06, 0); g.add(mesh);
      }
      const x = box(10, 3.4, 4, metal('#d9dcdf', 0.2), 1.6); x.position.set(0, 1.7, 6); g.add(x);
      break;
    }
    case 'dome': {
      const ring = box(24, 2.4, 24, plastic('#f2f2ef'), 1); ring.position.y = 1.2; g.add(ring);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(11.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#f6f6f3', { roughness: 0.5 }));
      dome.position.y = 2.4; dome.castShadow = true; g.add(dome);
      break;
    }
    case 'joystick': {
      const b = box(16, 6, 16, plastic('#2b2c30'), 0.5); b.position.y = 3; g.add(b);
      const gim = new THREE.Mesh(new THREE.SphereGeometry(5.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plastic('#1d1e21')); gim.position.y = 6; g.add(gim);
      const stick = cyl(1.4, 7, plastic('#18191b')); stick.position.y = 12; g.add(stick);
      const cap = cyl(7, 4.5, plastic('#141517'), 32); cap.position.y = 16.5; g.add(cap);
      break;
    }
    case 'encoder': {
      const b = box(12, 6.5, 13, metal('#c2c6cb', 0.4), 0.3); b.position.y = 3.25; g.add(b);
      const bush = cyl(3.5, 6, metal('#d5d8db', 0.3)); bush.position.y = 9.5; g.add(bush);
      const shaft = cyl(3, 9, metal('#b9bdc2', 0.5), 24); shaft.position.y = 17; g.add(shaft);
      break;
    }
    case 'irrx': {
      legs(g, 0, 0, 3, 2.54, 2.8);
      const b = box(6.6, 7, 5.5, plastic('#141517'), 0.4); b.position.y = 2.8 + 3.5; g.add(b);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), plastic('#0a0a0b'));
      lens.rotation.x = Math.PI / 2; lens.position.set(0, 7, 2.75); g.add(lens);
      break;
    }
    case 'laser': {
      const c = cyl(3, 14, metal('#c9a24e', 0.35), 24); c.rotation.z = Math.PI / 2; c.position.y = 3.5; g.add(c);
      const lens = cyl(1.6, 0.4, std('#ff4b3a', { emissive: '#ff2a1a', emissiveIntensity: 0.3 })); lens.rotation.z = Math.PI / 2; lens.position.set(7.1, 3.5, 0); g.add(lens);
      break;
    }
    case 'ushape': {
      for (const sz of [-1, 1]) { const arm = box(6, 10, 3.2, plastic('#151618'), 0.3); arm.position.set(0, 5, sz * 3.5); g.add(arm); }
      const base = box(6, 3, 10.2, plastic('#151618')); base.position.y = 1.5; g.add(base);
      break;
    }
    case 'spring': {
      const mat = metal('#d7dbdf', 0.25);
      const post = cyl(0.4, 9, mat); post.position.y = 4.5; g.add(post);
      for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.18, 6, 18), mat); t.rotation.x = Math.PI / 2; t.position.y = 2 + i * 0.75; g.add(t); }
      break;
    }
    case 'mic': {
      const r = 3 * s;
      const c = cyl(r, 5, metal('#cfd3d7', 0.35), 28); c.position.y = 2.5 + 2; g.add(c);
      const felt = cyl(r * 0.85, 0.1, plastic('#151517'), 28); felt.position.y = 7.06; g.add(felt);
      legs(g, 0, 0, 2, 1.6, 2);
      break;
    }
    case 'touchPad': {
      legs(g, 0, 0, 1, 0, 6);
      const pad = cyl(3, 0.5, metal('#d9dcdf', 0.25), 24); pad.position.y = 6.2; g.add(pad);
      break;
    }
    case 'tcrt': {
      const b = box(10, 6, 5.8, plastic('#141517'), 0.3); b.position.y = 3; g.add(b);
      for (const sx of [-1, 1]) { const l = cyl(1.4, 0.3, std(sx < 0 ? '#3a3d45' : '#6b4f8a', { roughness: 0.2 }), 16); l.position.set(sx * 2.4, 6.1, 0); g.add(l); }
      break;
    }
    case 'chip': {
      const b = box(5, 1.5, 4, plastic('#1d1e21'), 0.1); b.position.y = 0.75; g.add(b);
      const leg = metal('#c9ccd0');
      for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) { const l = box(0.4, 0.4, 1.1, leg); l.position.set(-1.9 + i * 1.27, 0.25, sz * 2.4); g.add(l); }
      break;
    }
    case 'trimpot': {
      const b = box(9.5, 10, 4.8, std('#2a5fcf', { roughness: 0.5 })); b.position.y = 5; g.add(b);
      const sc = cyl(1.7, 0.7, metal('#e6d29a', 0.3), 18); sc.position.set(-3, 10.3, 0); g.add(sc);
      const slot = box(2.8, 0.2, 0.5, plastic('#3a3020')); slot.position.set(-3, 10.7, 0); g.add(slot);
      break;
    }
    case 'canTube': {
      const c = cyl(2, 8, metal('#c8ccd0', 0.35), 20); c.rotation.z = Math.PI / 2; c.position.y = 2.2; g.add(c);
      break;
    }
    case 'resistor': {
      const b = box(1.6, 0.5, 0.8, plastic('#1b1c1f')); b.position.y = 0.25; g.add(b);
      for (const sx of [-1, 1]) { const c = box(0.3, 0.52, 0.82, metal('#d0d3d7', 0.3)); c.position.set(sx * 0.8, 0.26, 0); g.add(c); }
      break;
    }
  }
  g.position.set(e.at[0], 0, e.at[1]);
  if (e.rot) g.rotation.y = e.rot;
  return g;
}

/** 모듈 하나 만들기 */
export function buildModule(spec: ModSpec): BuiltModule {
  const group = new THREE.Group();
  const { w, d } = spec;
  const lit: THREE.Object3D[] = [];
  const litMats: THREE.MeshStandardMaterial[] = [];
  const anchors = new Map<string, THREE.Vector3>();
  const screwHeads = new Map<string, THREE.Vector3>();

  // 핀 자리: 따로 정하지 않은 핀은 왼쪽 끝에 세로로 늘어선다
  const header = spec.pins.filter((p) => !p.at);
  const pinPos = spec.pins.map((p) => {
    if (p.at) return { p, x: p.at[0], z: p.at[1] };
    const i = header.indexOf(p);
    return { p, x: -w / 2 + 2.2, z: (i - (header.length - 1) / 2) * 2.54 };
  });

  const pcb = box(w, PCB_T, d, std('#a99a6b', { roughness: 0.85 }), 0.6); pcb.position.y = -PCB_T / 2; group.add(pcb);
  const topTex = modTop(spec, pinPos);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, d - 0.12), new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.42 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.005; top.receiveShadow = true; group.add(top);

  // 수 헤더 핀 (위로)
  const post = gold();
  for (const { p, x, z } of pinPos) {
    if (p.screw) continue;
    const base = box(2.54, 2.5, 2.54, plastic('#141518')); base.position.set(x, 1.25, z); group.add(base);
    const pin = box(0.64, 8.5, 0.64, post); pin.position.set(x, 4.25, z); group.add(pin);
    anchors.set(p.name, new THREE.Vector3(x, 8.5, z));
  }
  // 나사 단자 (선 끝은 나사 머리 위)
  const screws = pinPos.filter((q) => q.p.screw);
  if (screws.length) {
    const zs = screws.map((q) => q.z);
    const tb = elem({ t: 'term', at: [screws[0].x, (Math.min(...zs) + Math.max(...zs)) / 2], n: screws.length, color: '#2b7de0' }, lit, litMats);
    group.add(tb);
    for (const q of screws) { anchors.set(q.p.name, new THREE.Vector3(q.x + 3.9, 3.2, q.z)); screwHeads.set(q.p.name, new THREE.Vector3(q.x + 0.8, 10.2, q.z)); }
  }
  let status: THREE.MeshStandardMaterial | null = null;
  for (const e of spec.elems) {
    const g = elem(e, lit, litMats);
    group.add(g);
    if (g.userData.status) status = g.userData.status;
  }

  // 덧붙이는 것: 18650 전지 홀더 · 릴레이에 달린 램프
  if (spec.extra === 'battery') {
    const holder = box(w - 6, 3, d - 2, plastic('#141518'), 0.6); holder.position.set(2, 1.5, 0); group.add(holder);
    for (const sx of [-1, 1]) { const wall = box(2, 16, d - 2, plastic('#141518'), 0.5); wall.position.set(2 + sx * ((w - 6) / 2 - 1), 8, 0); group.add(wall); }
    const cell = cyl(9, 65, std('#2f6fd0', { roughness: 0.35, metalness: 0.2 }), 36); cell.rotation.z = Math.PI / 2; cell.position.set(2, 12, 0); group.add(cell);
    const cap = cyl(9.02, 2, metal('#cfd3d7', 0.3), 36); cap.rotation.z = Math.PI / 2; cap.position.set(2 + 33.5, 12, 0); group.add(cap);
    const nub = cyl(3, 1.5, metal('#dfe2e5', 0.25), 20); nub.rotation.z = Math.PI / 2; nub.position.set(2 + 35, 12, 0); group.add(nub);
    const band = cyl(9.03, 10, std('#d8e4f5', { roughness: 0.4 }), 36); band.rotation.z = Math.PI / 2; band.position.set(2 - 8, 12, 0); group.add(band);
    group.add(topText(20, 6, [{ t: '18650 3.7V', size: 2.4, color: '#1d2a44' }], 21.02).translateX(-6));
  }
  let lampMat: THREE.MeshPhysicalMaterial | null = null;
  if (spec.extra === 'lamp') {
    const lamp = new THREE.Group();
    const sock = cyl(4, 8, std('#2b2c30', { roughness: 0.5 }), 24); sock.position.y = 4; lamp.add(sock);
    lampMat = new THREE.MeshPhysicalMaterial({ color: '#fff3c4', roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85, emissive: '#ffcf4a', emissiveIntensity: 0 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(6.5, 28, 20), lampMat); bulb.position.y = 13.5; bulb.castShadow = true; lamp.add(bulb);
    const sp = glowSprite('#ffd35a', 30); sp.position.y = 13.5; lamp.add(sp); lit.push(sp);
    lamp.position.set(w / 2 + 14, 0, 0);
    group.add(lamp);
    // 단자에서 램프로 가는 전선 두 가닥
    for (const [sz, col] of [[-1, '#d1352b'], [1, '#1f2328']] as const) {
      const a = new THREE.Vector3(w / 2 - 4, 6, sz * 5.08 / 2), b = new THREE.Vector3(w / 2 + 14 + sz * 2.5, 1.5, 0);
      const c = new THREE.CubicBezierCurve3(a, a.clone().add(new THREE.Vector3(6, 6, 0)), b.clone().add(new THREE.Vector3(-6, 4, 0)), b);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.6, 8), std(col, { roughness: 0.5 })); tube.castShadow = true; group.add(tube);
    }
  }

  group.traverse((o) => { o.castShadow = o.castShadow || (o as THREE.Mesh).isMesh; });
  return {
    group, anchors, screws: screwHeads, size: [w + (spec.extra === 'lamp' ? 28 : 0), d],
    setLit(on) {
      for (const o of lit) o.visible = on;
      for (const m of litMats) m.emissiveIntensity = on ? 1.6 : 0.06;
      if (lampMat) lampMat.emissiveIntensity = on ? 0.9 : 0;
    },
    setStatus(color) {
      if (!status) return;
      if (color) { status.color.set(color); status.emissive.set(color); status.emissiveIntensity = 1.2; }
      else { status.color.set('#ff3b2f'); status.emissive.set('#ff3b2f'); status.emissiveIntensity = 0.9; }
    },
    dispose() {
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      topTex.dispose();
    },
  };
}
