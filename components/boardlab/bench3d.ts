/*
 * 3D 작업대 — 매트 위에 보드와 모듈을 놓고, 핀을 눌러 점퍼선(듀폰 단자 포함)을 잇는다.
 * 보드 모델은 model.ts, 모듈 모델은 modModels.ts. 끝점 이름은 2D 작업대와 같다
 * ('p:헤더.순번' 보드 핀, 'm:모듈.핀' 모듈 핀).
 * ESP32 · NodeMCU는 핀이 아래로 나 있어 브레드보드에 꽂고, 선은 같은 줄의 바깥쪽 구멍에 꽂는다.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BOARDS, type BoardKey } from './boards';
import { buildBoard, box, canvasTex, plastic, std, type BuiltBoard } from './model';
import { buildModule, MISSION_SPECS, sensorSpec, type BuiltModule } from './modModels';

export interface ModDesc { k: string; key: string; name: string; pcb?: string; sensor?: boolean; pins: { name: string; label: string }[] }
export interface Bench3DState {
  mods: ModDesc[];
  wires: { a: string; b: string; color: string; title: string }[];
  pending: string | null;
  glow: string[];
  flash: string[];
  lit: Record<string, boolean>;
  status: Record<string, string | null>;
  values: Record<string, { text: string; tone?: number }>;
  beep: number;
  pressed: boolean;
}
export interface Bench3DCallbacks {
  onTap(end: string): void;
  onWire(i: number): void;
  onPress(k: string): void;
  onZoomHint(): void;
}
export interface Bench3DCls { tag: string; tagOn: string; tagHover: string; modTag: string; val: string }
export interface Bench3DCtl { update(s: Bench3DState): void; home(): void; zoom(f: number): void; dispose(): void }

const BG = '#d6dce3';
const ORANGE = '#ff8a1f';
const PITCH = 2.54;

function matTexture() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#5f6b79'; g.fillRect(0, 0, 512, 512);
    const step = 512 / 5;
    for (let i = 0; i <= 5; i++) {
      const thick = i === 0 || i === 5;
      g.strokeStyle = thick ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.16)';
      g.lineWidth = thick ? 3 : 1.4;
      g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i * step); g.lineTo(512, i * step); g.stroke();
    }
  }, 8);
}

type EndKind = 'hole' | 'pinUp' | 'screw';
interface EndInfo { pos: THREE.Vector3; ring: THREE.Vector3; kind: EndKind; name: string; hit: THREE.Mesh; mod?: string }

export function createBench3D(canvas: HTMLCanvasElement, overlay: HTMLElement, board: BoardKey, cb: Bench3DCallbacks, cls: Bench3DCls, opt: { reduced: boolean }): Bench3DCtl {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.8;
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 520, 1300);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c1cc, 0.5));
  const sun = new THREE.DirectionalLight(0xfff6ea, 1.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);

  const matTex = matTexture();
  matTex.wrapS = matTex.wrapT = THREE.RepeatWrapping;
  matTex.repeat.set(36, 36);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 40;
  controls.maxDistance = 700;
  controls.maxPolarAngle = Math.PI * 0.47;
  const onWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) { e.stopImmediatePropagation(); cb.onZoomHint(); } };
  canvas.addEventListener('wheel', onWheel, { capture: true });

  /* ── 보드 (+ 브레드보드) ── */
  const B = BOARDS[board];
  const built: BuiltBoard = buildBoard(B);
  scene.add(built.root);
  built.root.updateMatrixWorld(true);
  const ends = new Map<string, EndInfo>();
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitGeo = new THREE.SphereGeometry(1.7, 10, 8);
  const pinHits: THREE.Mesh[] = [];
  const addHit = (end: string, pos: THREE.Vector3, kind: EndKind, name: string, mod?: string, ring?: THREE.Vector3) => {
    const hit = new THREE.Mesh(hitGeo, hitMat);
    const r = (ring ?? pos).clone();
    hit.position.copy(r).add(new THREE.Vector3(0, kind === 'hole' ? 1 : kind === 'screw' ? 0 : -1.5, 0));
    if (kind === 'screw') hit.scale.setScalar(1.6);
    hit.userData.end = end;
    scene.add(hit); pinHits.push(hit);
    ends.set(end, { pos: pos.clone(), ring: r, kind, name, hit, mod });
  };

  const downPins = B.headers.some((h) => !h.female && !h.up);
  const boardBox = new THREE.Box3().setFromObject(built.root);
  let groundY = boardBox.min.y;
  let bread: THREE.Group | null = null;
  if (downPins) {
    // 브레드보드: 윗면이 헤더 받침 아래(y = -1.6 - 2.5)에 닿는다
    const top = -1.6 - 2.5, T = 8.5;
    const halfZ = Math.max(Math.abs(boardBox.min.z), Math.abs(boardBox.max.z));
    const outRows = new Map<string, number>();
    let maxZ = 0;
    for (const m of built.pins) {
      const p = m.getWorldPosition(new THREE.Vector3());
      const k = Math.ceil((halfZ + 1.2 - Math.abs(p.z)) / PITCH);
      outRows.set(m.userData.pin, k);
      maxZ = Math.max(maxZ, Math.abs(p.z) + k * PITCH);
    }
    const xs = built.pins.map((m) => m.getWorldPosition(new THREE.Vector3()).x);
    const x0 = Math.min(...xs) - 3 * PITCH, x1 = Math.max(...xs) + 3 * PITCH;
    const z1 = maxZ + 2.5 * PITCH;
    const w = x1 - x0, d = 2 * z1;
    const ref = built.pins[0].getWorldPosition(new THREE.Vector3());
    const K = 12;
    const tex = canvasTex(w * K, d * K, (g) => {
      g.fillStyle = '#efeee9'; g.fillRect(0, 0, w * K, d * K);
      // 가운데 홈 · 전원 레일 선
      g.fillStyle = '#d9d7cf'; g.fillRect(0, (d / 2 - 1.2) * K, w * K, 2.4 * K);
      g.fillStyle = '#d43a32'; g.fillRect(0, 1.2 * K, w * K, 0.35 * K);
      g.fillStyle = '#2d5fcf'; g.fillRect(0, (d - 1.55) * K, w * K, 0.35 * K);
      g.fillStyle = '#3b3d40';
      for (let xx = ref.x - Math.floor((ref.x - x0) / PITCH) * PITCH; xx < x1 - 1; xx += PITCH) {
        for (let zz = ref.z - Math.floor((ref.z + z1) / PITCH) * PITCH; zz < z1 - 1; zz += PITCH) {
          if (Math.abs(zz) < 2) continue;
          g.fillRect((xx - x0 - 0.5) * K, (zz + z1 - 0.5) * K, 1.0 * K, 1.0 * K);
        }
      }
    });
    bread = new THREE.Group();
    const body = box(w, T, d, std('#f3f2ee', { roughness: 0.7 }), 0.8);
    body.position.set((x0 + x1) / 2, top - T / 2, 0); bread.add(body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    face.rotation.x = -Math.PI / 2; face.position.set((x0 + x1) / 2, top + 0.01, 0); face.receiveShadow = true; bread.add(face);
    scene.add(bread);
    groundY = top - T;
    for (const m of built.pins) {
      const p = m.getWorldPosition(new THREE.Vector3());
      const k = outRows.get(m.userData.pin)!;
      const at = new THREE.Vector3(p.x, top, p.z + Math.sign(p.z || 1) * k * PITCH);
      addHit(`p:${m.userData.pin}`, at, 'hole', m.userData.name);
    }
  } else {
    for (const m of built.pins) {
      const p = m.getWorldPosition(new THREE.Vector3());
      const up = String(m.userData.pin).startsWith('icsp');
      if (up) p.y += 3; // 핀 끝 (기둥 가운데 + 3)
      addHit(`p:${m.userData.pin}`, p, up ? 'pinUp' : 'hole', m.userData.name);
    }
  }
  ground.position.y = groundY - 0.05;

  /* ── 모듈 ── */
  interface ModRec { sig: string; built: BuiltModule; box: THREE.Box3; cap?: THREE.Object3D }
  const mods = new Map<string, ModRec>();
  const modHits: THREE.Mesh[] = [];
  let layoutSig = '';
  function rebuildMods(list: ModDesc[]) {
    const sig = list.map((m) => `${m.k}:${m.key}:${m.pins.length}`).join('|');
    if (sig === layoutSig) return;
    layoutSig = sig;
    for (const [, r] of mods) { scene.remove(r.built.group); r.built.dispose(); }
    for (const h of modHits) { scene.remove(h); h.geometry.dispose(); }
    modHits.length = 0;
    for (const [e, info] of ends) if (info.mod) { scene.remove(info.hit); ends.delete(e); pinHits.splice(pinHits.indexOf(info.hit), 1); }
    mods.clear();
    // 보드 오른쪽에 위에서 아래로, 넘치면 다음 열
    const startX = boardBox.max.x + 34;
    const zTop = Math.min(boardBox.min.z, -40);
    const maxH = Math.max(boardBox.max.z - boardBox.min.z + 40, 110);
    let x = startX, z = zTop, colW = 0;
    for (const m of list) {
      const spec = m.sensor ? sensorSpec(m.key, m.name, m.pcb ?? 'black', m.pins) : MISSION_SPECS[m.key];
      if (!spec) continue;
      const bm = buildModule(spec);
      const [w, d] = bm.size;
      if (z + d > zTop + maxH && z > zTop) { x += colW + 34; z = zTop; colW = 0; }
      const y = groundY + 1.6 + 1.2;
      bm.group.position.set(x + spec.w / 2, y, z + d / 2);
      scene.add(bm.group);
      bm.group.updateMatrixWorld(true);
      for (const [pn, a] of bm.anchors) {
        const pin = spec.pins.find((p) => p.name === pn)!;
        const head = bm.screws.get(pn);
        addHit(`m:${m.k}.${pn}`, a.clone().add(bm.group.position), head ? 'screw' : 'pinUp', pin.label, m.k, head?.clone().add(bm.group.position));
      }
      let cap: THREE.Object3D | undefined;
      bm.group.traverse((o) => { if (o.userData.cap) cap = o.userData.cap; });
      if (m.key === 'button') {
        const h = new THREE.Mesh(new THREE.BoxGeometry(13, 10, 13), hitMat);
        h.position.set(bm.group.position.x + 4, y + 5, bm.group.position.z);
        h.userData.press = m.k; scene.add(h); modHits.push(h);
      }
      mods.set(m.k, { sig: m.key, built: bm, box: new THREE.Box3().setFromObject(bm.group), cap });
      z += d + 22; colW = Math.max(colW, w);
    }
    frame(false);
  }

  /* ── 선 ── */
  const wireGroup = new THREE.Group(); scene.add(wireGroup);
  const wireHits: THREE.Mesh[] = [];
  let wireSig = '';
  const housingMat = plastic('#18191c');
  const tipMat = std('#d7b45a', { metalness: 0.85, roughness: 0.3 });
  const housingGeo = new THREE.BoxGeometry(2.5, 14, 2.5);
  const wireMats = new Map<string, THREE.MeshStandardMaterial>();
  const wireMat = (c: string) => { let m = wireMats.get(c); if (!m) { m = std(c, { roughness: 0.45 }); wireMats.set(c, m); } return m; };
  function plugTop(e: EndInfo) { return e.kind === 'screw' ? e.pos.clone() : e.pos.clone().add(new THREE.Vector3(0, e.kind === 'hole' ? 14.3 : 8.3, 0)); }
  const UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(1, 0.35, 0).normalize();
  function addPlug(e: EndInfo, color: string) {
    if (e.kind === 'screw') {
      // 나사 단자에는 벗긴 구리선 끝만 들어간다
      const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3, 8), std('#c8783a', { metalness: 0.8, roughness: 0.35 }));
      cu.rotation.z = Math.PI / 2; cu.position.copy(e.pos).add(new THREE.Vector3(-0.6, 0, 0)); wireGroup.add(cu);
      return;
    }
    const h = new THREE.Mesh(housingGeo, housingMat);
    h.castShadow = true;
    h.position.copy(e.pos).add(new THREE.Vector3(0, e.kind === 'hole' ? 7.3 : 1.3, 0));
    wireGroup.add(h);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 2.6), wireMat(color));
    band.position.copy(plugTop(e)).add(new THREE.Vector3(0, -0.9, 0));
    wireGroup.add(band);
    if (e.kind === 'hole') { const pin = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.2, 0.64), tipMat); pin.position.copy(e.pos).add(new THREE.Vector3(0, 0, 0)); wireGroup.add(pin); }
  }
  function curve(a: EndInfo, b: EndInfo, i: number) {
    const p0 = plugTop(a), p3 = plugTop(b);
    const dist = p0.distanceTo(p3);
    const lift = 10 + dist * 0.28 + (i % 4) * 3.5;
    const d0 = a.kind === 'screw' ? OUT : UP, d3 = b.kind === 'screw' ? OUT : UP;
    const p0s = a.kind === 'screw' ? p0.clone().add(new THREE.Vector3(1.4, 0, 0)) : p0, p3s = b.kind === 'screw' ? p3.clone().add(new THREE.Vector3(1.4, 0, 0)) : p3;
    return new THREE.CubicBezierCurve3(p0s, p0s.clone().addScaledVector(d0, lift), p3s.clone().addScaledVector(d3, lift), p3s);
  }
  function rebuildWires(list: Bench3DState['wires']) {
    const sig = list.map((w) => `${w.a}>${w.b}>${w.color}`).join('|') + '#' + layoutSig;
    if (sig === wireSig) return;
    wireSig = sig;
    for (const o of [...wireGroup.children]) { wireGroup.remove(o); const m = o as THREE.Mesh; if (m.geometry !== housingGeo) m.geometry?.dispose(); }
    wireHits.length = 0;
    list.forEach((w, i) => {
      const a = ends.get(w.a), b = ends.get(w.b);
      if (!a || !b) return;
      const c = curve(a, b, i);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.62, 8), wireMat(w.color));
      tube.castShadow = true; wireGroup.add(tube);
      const hit = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 2.2, 6), hitMat);
      hit.userData.wire = i; hit.userData.title = w.title; wireGroup.add(hit); wireHits.push(hit);
      addPlug(a, w.color); addPlug(b, w.color);
    });
  }
  // 고른 핀에서 마우스가 가리키는 핀까지 미리 보기
  const previewMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.55, depthWrite: false });
  let preview: THREE.Mesh | null = null;
  let previewKey = '';
  function setPreview(a: string | null, b: string | null) {
    const key = `${a}>${b}`;
    if (key === previewKey) return;
    previewKey = key;
    if (preview) { scene.remove(preview); preview.geometry.dispose(); preview = null; }
    const ea = a && ends.get(a), eb = b && ends.get(b);
    if (!ea || !eb || a === b) return;
    preview = new THREE.Mesh(new THREE.TubeGeometry(curve(ea, eb, 0), 40, 0.5, 6), previewMat);
    scene.add(preview);
  }

  /* ── 빛나는 고리 ── */
  const ringGeo = new THREE.TorusGeometry(1.9, 0.32, 10, 36);
  const ringPool: THREE.Mesh[] = [];
  const ringOf = (i: number) => {
    while (ringPool.length <= i) {
      const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      r.rotation.x = -Math.PI / 2; r.renderOrder = 5; r.visible = false; scene.add(r); ringPool.push(r);
    }
    return ringPool[i];
  };

  /* ── 부저 소리 고리 ── */
  const waveMat = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, depthWrite: false });
  const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(7, 0.35, 8, 40), waveMat.clone()); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });

  /* ── 이름표 (DOM) ── */
  const tagPool: HTMLElement[] = [];
  const tagOf = (i: number) => {
    while (tagPool.length <= i) { const el = document.createElement('div'); el.setAttribute('aria-hidden', 'true'); overlay.appendChild(el); tagPool.push(el); }
    return tagPool[i];
  };

  /* ── 상태 ── */
  let st: Bench3DState = { mods: [], wires: [], pending: null, glow: [], flash: [], lit: {}, status: {}, values: {}, beep: 0, pressed: false };
  let hoverEnd: string | null = null;
  let hoverWire = -1;
  let beepT0 = 0;

  /* 장면 상자의 여덟 모서리가 화면 안(가장자리 8 % 여유)에 들어오는 가장 가까운 거리 */
  function fitDist(bb: THREE.Box3, c: THREE.Vector3) {
    const corners: THREE.Vector3[] = [];
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) corners.push(new THREE.Vector3(x, y, z));
    const cam = camera.clone();
    const fits = (d: number) => {
      cam.position.copy(c).addScaledVector(DIR, d); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      return corners.every((p) => { const q = p.clone().project(cam); return Math.abs(q.x) < 0.9 && q.y < 0.8 && q.y > -0.9; });
    };
    let lo = 20, hi = 2000;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  const DIR = new THREE.Vector3(0, 1.25, 1).normalize();
  function frame(animate: boolean) {
    const bb = new THREE.Box3().setFromObject(built.root);
    if (bread) bb.expandByObject(bread);
    for (const [, r] of mods) bb.union(r.box);
    const c = bb.getCenter(new THREE.Vector3()); c.y = groundY + 4;
    const pos = c.clone().addScaledVector(DIR, fitDist(bb, c));
    // 그림자 범위도 장면 크기에 맞춘다
    const half = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 20;
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 10, far: 600 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(c.x + 60, 220, c.z + 70); sun.target.position.copy(c);
    if (!animate || opt.reduced) { camera.position.copy(pos); controls.target.copy(c); controls.update(); return; }
    const p0 = camera.position.clone(), t0 = controls.target.clone(), s0 = performance.now();
    anim = (now) => { const k = Math.min(1, (now - s0) / 600); const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, c, e); return k < 1; };
  }
  let anim: ((now: number) => boolean) | null = null;

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas.parentElement!);
  resize();
  frame(false);

  /* ── 누르기 ── */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e: { clientX: number; clientY: number }): { end?: string; wire?: number; press?: string } {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([...pinHits, ...wireHits, ...modHits], false);
    // 핀이 선보다 먼저 (같은 자리에 겹치면)
    const pin = hits.find((h) => h.object.userData.end);
    if (pin && (!hits[0].object.userData.wire || pin.distance - hits[0].distance < 6)) return { end: pin.object.userData.end };
    const h = hits[0];
    if (!h) return {};
    if (h.object.userData.wire !== undefined) return { wire: h.object.userData.wire };
    if (h.object.userData.press) return { press: h.object.userData.press };
    return {};
  }
  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 6) return;
    const p = pick(e);
    if (p.end) cb.onTap(p.end);
    else if (p.wire !== undefined) cb.onWire(p.wire);
    else if (p.press) cb.onPress(p.press);
  };
  let moveQ: PointerEvent | null = null;
  const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') moveQ = e; };
  const onLeave = () => { hoverEnd = null; hoverWire = -1; canvas.style.cursor = ''; setPreview(null, null); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  /* ── 그리기 ── */
  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }, { rootMargin: '100px' });
  io.observe(canvas);
  const v = new THREE.Vector3();
  const project = (p: THREE.Vector3) => {
    v.copy(p).project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, ok: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 };
  };
  function placeTag(i: number, at: THREE.Vector3, text: string, className: string, end?: string, pin?: THREE.Vector3) {
    const el = tagOf(i);
    const p = project(at);
    // 시험용: 이 이름표가 가리키는 끝점과 화면 위치
    if (end && pin) { const q = project(pin); el.dataset.end = end; el.dataset.px = q.x.toFixed(1); el.dataset.py = q.y.toFixed(1); } else delete el.dataset.end;
    if (text && el.textContent !== text) { el.textContent = text; delete el.dataset.key; }
    if (el.className !== className) el.className = className;
    el.style.display = p.ok ? '' : 'none';
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
  }

  let raf = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    if (anim && !anim(now)) anim = null;
    controls.update();
    // 마우스 아래 (한 프레임에 한 번)
    if (moveQ) {
      const p = pick(moveQ); moveQ = null;
      hoverEnd = p.end ?? null; hoverWire = p.wire ?? -1;
      canvas.style.cursor = p.end || p.wire !== undefined || p.press ? 'pointer' : '';
      setPreview(st.pending, hoverEnd);
    }
    // 고리: 빛나는 핀 + 고른 핀 + 위치 알림
    const glowSet = new Set([...st.glow, ...st.flash]);
    if (st.pending) glowSet.add(st.pending);
    if (hoverEnd) glowSet.add(hoverEnd);
    let ri = 0, ti = 0;
    const pulse = opt.reduced ? 0.8 : 0.55 + 0.45 * Math.sin(now / 260);
    for (const e of glowSet) {
      const info = ends.get(e); if (!info) continue;
      const r = ringOf(ri++);
      const strong = e === st.pending || st.flash.includes(e);
      r.visible = true;
      r.position.copy(info.ring).add(new THREE.Vector3(0, info.kind === 'hole' ? 0.25 : 0.2, 0));
      const sc = e === hoverEnd && !st.glow.includes(e) && !strong ? 0.85 : 1 + (strong ? 0.25 : 0.12) * pulse;
      r.scale.setScalar(sc);
      (r.material as THREE.MeshBasicMaterial).opacity = e === hoverEnd && !st.glow.includes(e) && !strong ? 0.6 : 0.45 + 0.55 * pulse;
      const top = info.ring.clone().add(new THREE.Vector3(0, info.kind === 'hole' ? 3 : 2, 0));
      placeTag(ti++, top, info.name, e === st.pending ? `${cls.tag} ${cls.tagOn}` : st.glow.includes(e) || st.flash.includes(e) ? cls.tag : cls.tagHover, e, info.hit.position);
    }
    for (let i = ri; i < ringPool.length; i++) ringPool[i].visible = false;
    // 선 위 마우스: 끝 이름 둘
    if (hoverWire >= 0 && st.wires[hoverWire]) {
      const w = st.wires[hoverWire];
      const a = ends.get(w.a), b = ends.get(w.b);
      if (a && b) { const mid = curve(a, b, hoverWire).getPoint(0.5); placeTag(ti++, mid.add(new THREE.Vector3(0, 2, 0)), `${w.title} · 누르면 빠짐`, cls.tagHover); }
    }
    // 모듈 이름 (+ 실행 중 값) — 모듈 앞쪽 아래에 한 덩어리로
    for (const [k, r] of mods) {
      const c = new THREE.Vector3((r.box.min.x + r.box.max.x) / 2, groundY, r.box.max.z + 2);
      const d = st.mods.find((m) => m.k === k);
      if (!d) continue;
      const val = st.values[k];
      placeTag(ti++, c, '', cls.modTag);
      const el = tagOf(ti - 1);
      const key = `${d.name}|${val?.text ?? ''}|${val?.tone ?? 0}`;
      if (el.dataset.key !== key) {
        el.dataset.key = key;
        el.textContent = '';
        const nm = document.createElement('span'); nm.textContent = d.name; el.appendChild(nm);
        if (val) { const b = document.createElement('b'); b.className = cls.val; b.dataset.tone = String(val.tone ?? 0); b.textContent = val.text; el.appendChild(b); }
      }
    }
    for (let i = ti; i < tagPool.length; i++) tagPool[i].style.display = 'none';
    // 부저 소리
    const bz = mods.get('buzzer');
    if (bz && st.beep > 0) {
      const t = ((now - beepT0) / 900) % 1;
      waves.forEach((w, i) => {
        if (i >= st.beep) { w.visible = false; return; }
        const k = (t + i / 3) % 1;
        w.visible = true;
        w.position.set(bz.built.group.position.x + 4, bz.built.group.position.y + 10 + k * 10, bz.built.group.position.z);
        w.scale.setScalar(0.7 + k * 1.4);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.85;
      });
    } else waves.forEach((w) => { w.visible = false; });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    update(s) {
      const hadBeep = st.beep;
      st = s;
      if (s.beep && !hadBeep) beepT0 = performance.now();
      rebuildMods(s.mods);
      rebuildWires(s.wires);
      for (const [k, r] of mods) {
        r.built.setLit(!!s.lit[k]);
        r.built.setStatus(s.status[k] ?? null);
        if (r.cap) r.cap.position.y = s.pressed ? 4.1 : 5.1;
      }
      setPreview(s.pending, hoverEnd);
    },
    home() { frame(true); },
    zoom(f) {
      const dir = camera.position.clone().sub(controls.target);
      const len = THREE.MathUtils.clamp(dir.length() * f, controls.minDistance, controls.maxDistance);
      camera.position.copy(controls.target).addScaledVector(dir.normalize(), len);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener('wheel', onWheel, { capture: true });
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      controls.dispose();
      for (const [, r] of mods) r.built.dispose();
      built.dispose();
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry) m.geometry.dispose(); });
      for (const el of tagPool) el.remove();
      envTex.dispose(); pmrem.dispose(); matTex.dispose();
      renderer.dispose();
    },
  };
}
