/*
 * 보드 작업대 3D 무대 — 렌더러 · 카메라 · 고르기 · 강조 · 분해와 조립 움직임.
 * React 쪽(Stage.tsx)은 이 컨트롤러에 명령만 내리고, 고른 결과는 콜백으로 받는다.
 * three.js 는 이 파일과 model.ts 에서만 쓰고, 페이지에서 동적으로 불러온다.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ATTACHED, BOARDS, type BoardKey } from './boards';
import { buildBoard, type BuiltBoard } from './model';

export type View = 'iso' | 'top' | 'bottom' | 'front';
export type Mode = 'explore' | 'quiz' | 'assemble';
export type Hit =
  | { type: 'part'; id: string }
  | { type: 'pin'; id: string; part: string; name: string; kind: string; note: string }
  | { type: 'footprint'; id: string };
export type Glow = 'ok' | 'bad' | 'hint' | 'solder';

export interface LabCallbacks {
  onHover(hit: Hit | null, x: number, y: number): void;
  onPick(hit: Hit | null): void;
  onZoomHint(): void;
}

export interface LabCtl {
  setBoard(k: BoardKey): void;
  setView(v: View): void;
  setAutoRotate(on: boolean): void;
  setPinColors(on: boolean): void;
  select(id: string | null, fly?: boolean): void;
  flash(id: string, g: Glow, ms?: number): void;
  setMode(m: Mode): void;
  disassemble(ids: string[]): void;
  place(id: string): void;
  restoreAll(): void;
  zoom(f: number): void;
  dispose(): void;
}

const DIRS: Record<View, THREE.Vector3> = {
  iso: new THREE.Vector3(0.5, 0.78, 0.95).normalize(),
  top: new THREE.Vector3(0, 1, 0.0001),
  bottom: new THREE.Vector3(0, -1, 0.0001),
  front: new THREE.Vector3(0, 0.22, 1).normalize(),
};
const GLOW: Record<Glow | 'sel' | 'hover', [string, number]> = {
  ok: ['#18b26b', 0.9], bad: ['#e0322b', 0.9], hint: ['#ff9a1a', 0.85], solder: ['#ffd36b', 1.1], sel: ['#d9611a', 0.55], hover: ['#4f7bd6', 0.32],
};
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

const BG = '#d6dce3';
/** 작업 매트 무늬 (한 장 = 50 mm, 1400 mm 판에 28번 되풀이) */
function matTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#5f6b79'; g.fillRect(0, 0, 512, 512);
  const step = 512 / 5;   // 10 mm
  for (let i = 0; i <= 5; i++) {
    const thick = i === 0 || i === 5;
    g.strokeStyle = thick ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.16)';
    g.lineWidth = thick ? 3 : 1.4;
    g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * step); g.lineTo(512, i * step); g.stroke();
  }
  // 아주 옅은 얼룩 — 매트 질감
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(28, 28);
  t.anisotropy = 8;
  return t;
}

export function createLab(canvas: HTMLCanvasElement, overlay: HTMLElement, cb: LabCallbacks, opt: { reduced: boolean }): LabCtl {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c1cc, 0.5));
  const sun = new THREE.DirectionalLight(0xfff6ea, 1.55);
  sun.position.set(55, 120, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 300 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  // 작업 매트: 10 mm 눈금(굵은 선은 50 mm), 멀어질수록 배경색으로 흐려짐
  const matTex = matTexture();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92, metalness: 0 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 320, 900);

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 35;
  controls.maxDistance = 420;
  controls.autoRotateSpeed = 1.1;

  // 페이지 스크롤을 빼앗지 않도록 Ctrl(⌘) + 휠, 또는 터치패드 집기만 확대한다
  const onWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) { e.stopImmediatePropagation(); cb.onZoomHint(); } };
  canvas.addEventListener('wheel', onWheel, { capture: true });

  let key: BoardKey = 'uno';
  let built: BuiltBoard | null = null;
  let view: View = 'iso';
  let mode: Mode = 'explore';
  let fitDist = 140;
  let hovered: string | null = null;
  let selected: string | null = null;
  const flashes = new Map<string, { g: Glow; until: number; blink: boolean }>();
  const applied = new Map<string, string>();
  const tweens: { t0: number; dur: number; step: (k: number) => void; done?: () => void }[] = [];

  const tween = (dur: number, step: (k: number) => void, done?: () => void, delay = 0) => {
    if (opt.reduced) { step(1); done?.(); return; }
    tweens.push({ t0: performance.now() + delay, dur, step, done });
  };

  function frameBoard(dir: THREE.Vector3, animate: boolean) {
    const target = new THREE.Vector3(0, BOARDS[key].headers.some((h) => !h.female && !h.up) ? -1 : 2, 0);
    const pos = target.clone().addScaledVector(dir, fitDist);
    if (!animate) { camera.position.copy(pos); controls.target.copy(target); controls.update(); return; }
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    tween(700, (k) => { const e = ease(k); camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, target, e); });
  }

  function setBoard(k: BoardKey) {
    key = k;
    if (built) { scene.remove(built.root); built.dispose(); }
    built = buildBoard(BOARDS[k]);
    scene.add(built.root);
    applied.clear(); flashes.clear(); selected = null; hovered = null;
    const bb = new THREE.Box3().setFromObject(built.root);
    ground.position.y = bb.min.y - 0.05;
    const size = bb.getSize(new THREE.Vector3());
    fitDist = (Math.max(size.x, size.z) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.22 / Math.min(1, camera.aspect * 0.95);
    setMode(mode);
    frameBoard(DIRS[view], false);
  }

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { resize(); if (built) setFitOnly(); });
  function setFitOnly() {
    const bb = new THREE.Box3().setFromObject(built!.root);
    const size = bb.getSize(new THREE.Vector3());
    fitDist = (Math.max(size.x, size.z) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.22 / Math.min(1, camera.aspect * 0.95);
  }
  ro.observe(canvas.parentElement!);
  resize();

  /* ── 강조 ── */
  function glowPart(id: string, g: Glow | 'sel' | 'hover' | null) {
    const sig = g ?? '';
    if (applied.get(id) === sig) return;
    applied.set(id, sig);
    const grp = built?.parts.get(id); if (!grp) return;
    grp.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || o.userData.pin) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        const s = mat as THREE.MeshStandardMaterial;
        if (!s.emissive) continue;
        if (!s.userData.base) s.userData.base = { c: s.emissive.clone(), i: s.emissiveIntensity };
        if (g) { s.emissive.set(GLOW[g][0]); s.emissiveIntensity = GLOW[g][1]; }
        else { s.emissive.copy(s.userData.base.c); s.emissiveIntensity = s.userData.base.i; }
      }
    });
  }
  function updateGlow(now: number) {
    if (!built) return;
    for (const id of built.parts.keys()) {
      const f = flashes.get(id);
      let g: Glow | 'sel' | 'hover' | null = null;
      if (f) {
        if (now > f.until) flashes.delete(id);
        else g = f.blink && Math.floor(now / 220) % 2 ? null : f.g;
      }
      if (!g && id === selected && mode === 'explore') g = 'sel';
      if (!g && id === hovered && mode !== 'assemble') g = 'hover';
      glowPart(id, g);
    }
  }

  /* ── 고르기 ── */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function hitAt(cx: number, cy: number): Hit | null {
    if (!built) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (mode === 'assemble') {
      const fps = [...built.footprints.values()].filter((f) => f.visible);
      const hf = ray.intersectObjects(fps, false)[0];
      if (hf) return { type: 'footprint', id: hf.object.userData.footprint };
    }
    const hits = ray.intersectObjects(built.root.children, true);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      let shown = true;
      for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) { shown = false; break; }
      if (!shown) continue;
      if (o.userData.footprint) continue;
      if (o.userData.pin && mode === 'explore') {
        const u = o.userData;
        return { type: 'pin', id: u.pin, part: u.part, name: u.name, kind: u.kind, note: u.note };
      }
      while (o && !o.userData.part) o = o.parent;
      if (!o) continue;
      const id = o.userData.part as string;
      if (id === '__pcb') return null;
      return { type: 'part', id };
    }
    return null;
  }
  let down: { x: number; y: number } | null = null;
  let moveQueued: PointerEvent | null = null;
  const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: PointerEvent) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) cb.onPick(hitAt(e.clientX, e.clientY));
    down = null;
  };
  const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') moveQueued = e; };
  const onLeave = () => { hovered = null; cb.onHover(null, 0, 0); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  /* ── 이름표 자리 ── */
  const v = new THREE.Vector3();
  function placeLabels() {
    if (!built) return;
    const r = canvas.getBoundingClientRect();
    const items: { el: HTMLElement; x: number; y: number; w: number; show: boolean; ghost: boolean }[] = [];
    overlay.querySelectorAll<HTMLElement>('[data-anchor]').forEach((el) => {
      const id = el.dataset.anchor!;
      const grp = built!.parts.get(id);
      let show: boolean;
      if (el.dataset.ghost) {
        // 조립: 빈 자리 표시는 부품 자리 가운데
        const fp = built!.footprints.get(id); if (!fp) return;
        v.set(fp.position.x, 0.6, fp.position.z).project(camera);
        show = v.z < 1;
      } else {
        const a = built!.anchors.get(id);
        if (!a || !grp) return;
        v.copy(a); v.y += grp.position.y; v.project(camera);
        show = grp.visible && v.z < 1;
      }
      items.push({ el, x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, w: el.offsetWidth || 24, show, ghost: !!el.dataset.ghost });
    });
    // 이름표끼리 겹치면 가장 가까운 빈자리(옆 · 위아래 한 칸)로 비켜 놓는다 — 부품에서 멀어지지 않게
    const boxes: { x: number; y: number; w: number }[] = [];
    const clash = (x: number, y: number, w: number) => boxes.some((p) => Math.abs(p.y - y) < 24 && x < p.x + p.w + 2 && p.x < x + w + 2);
    items.filter((it) => it.show).sort((a, b) => a.y - b.y || a.x - b.x).forEach((it) => {
      if (clash(it.x, it.y, it.w)) {
        const dx = it.w + 3;
        const tries: [number, number][] = [[dx, 0], [-dx, 0], [0, -25], [0, 25], [dx, -25], [-dx, -25], [dx, 25], [-dx, 25], [2 * dx, 0], [-2 * dx, 0]];
        const ok = tries.find(([x, y]) => !clash(it.x + x, it.y + y, it.w));
        if (ok) { it.x += ok[0]; it.y += ok[1]; }
      }
      boxes.push({ x: it.x, y: it.y, w: it.w });
    });
    for (const it of items) {
      it.el.style.visibility = it.show ? 'visible' : 'hidden';
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)`;
    }
  }

  /* ── 그리기 ── */
  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }, { threshold: 0 });
  io.observe(canvas);
  let raf = 0;
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    for (let i = tweens.length - 1; i >= 0; i--) {
      const t = tweens[i];
      if (now < t.t0) continue;
      const k = Math.min(1, (now - t.t0) / t.dur);
      t.step(k);
      if (k >= 1) { tweens.splice(i, 1); t.done?.(); }
    }
    if (!visible && !tweens.length) return;
    if (moveQueued) {
      const e = moveQueued; moveQueued = null;
      const h = hitAt(e.clientX, e.clientY);
      hovered = h?.type === 'part' ? h.id : h?.type === 'pin' ? h.part : null;
      cb.onHover(h, e.clientX, e.clientY);
      canvas.style.cursor = h ? 'pointer' : 'grab';
    }
    controls.update();
    updateGlow(now);
    renderer.render(scene, camera);
    placeLabels();
  }
  raf = requestAnimationFrame(loop);

  function setMode(m: Mode) {
    mode = m;
    if (!built) return;
    for (const f of built.footprints.values()) f.visible = m === 'assemble';
    if (m !== 'assemble') restoreAll();
  }
  function follow(id: string, fn: (g: THREE.Group) => void) {
    const g = built?.parts.get(id); if (g) fn(g);
    for (const [child, parent] of Object.entries(ATTACHED)) if (parent === id) { const c = built?.parts.get(child); if (c) fn(c); }
  }
  function restoreAll() {
    if (!built) return;
    for (const [id, g] of built.parts) { g.visible = true; g.position.copy(built.home.get(id)!); }
  }

  setBoard('uno');

  return {
    setBoard,
    setView(vw) { view = vw; frameBoard(DIRS[vw], true); },
    setAutoRotate(on) { controls.autoRotate = on && !opt.reduced; },
    setPinColors(on) { built?.setPinColors(on); },
    select(id, fly = true) {
      selected = id;
      if (!id || !fly || !built) return;
      const a = built.anchors.get(id); if (!a) return;
      const target = new THREE.Vector3(a.x, Math.max(0, a.y - 3), a.z);
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (dir.y < 0.35) { dir.y = 0.55; dir.normalize(); }
      const pos = target.clone().addScaledVector(dir, Math.max(60, fitDist * 0.6));
      const p0 = camera.position.clone(), t0 = controls.target.clone();
      tween(650, (k) => { const e = ease(k); camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, target, e); });
    },
    flash(id, g, ms = 900) { flashes.set(id, { g, until: performance.now() + (opt.reduced ? ms : ms), blink: g === 'hint' }); applied.delete(id); },
    setMode,
    disassemble(ids) {
      ids.forEach((id, i) => follow(id, (g) => {
        const h = built!.home.get(g.userData.part as string)!;
        tween(420, (k) => { g.position.y = h.y + ease(k) * 36; }, () => { g.visible = false; }, i * 45);
      }));
    },
    place(id) {
      follow(id, (g) => {
        const h = built!.home.get(g.userData.part as string)!;
        g.visible = true; g.position.set(h.x, h.y + 30, h.z);
        tween(460, (k) => { g.position.y = h.y + (1 - ease(k)) * 30; });
      });
    },
    restoreAll,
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
      built?.dispose();
      envTex.dispose(); pmrem.dispose(); matTex.dispose();
      renderer.dispose();
    },
  };
}


/**
 * 작업대용 위에서 본 그림 — 같은 3D 모델을 정사영 카메라로 한 장 찍는다.
 * 돌려주는 x0 · z0 · w · d(mm)로 작업대 SVG에 그대로 겹친다.
 */
export function renderTopView(key: BoardKey, ppm = 12): { url: string; x0: number; z0: number; w: number; d: number } {
  const built = buildBoard(BOARDS[key]);
  const bb = new THREE.Box3().setFromObject(built.root);
  const pad = 1.5;
  const x0 = bb.min.x - pad, x1 = bb.max.x + pad, z0 = bb.min.z - pad, z1 = bb.max.z + pad;
  const w = x1 - x0, d = z1 - z0;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(Math.round(w * ppm), Math.round(d * ppm), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.7;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c1cc, 0.4));
  const sun = new THREE.DirectionalLight(0xfff6ea, 1.15);
  sun.position.set(-35, 120, -55);   // 왼쪽 위에서 비춰 부품 그림자가 오른쪽 아래로
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 300 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(built.root);
  const cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 500);
  cam.position.set(0, 200, 0);
  cam.up.set(0, 0, -1);
  cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
  const c = renderer.domElement;
  let url = c.toDataURL('image/webp', 0.9);
  if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
  built.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose();
  return { url, x0, z0, w, d };
}
