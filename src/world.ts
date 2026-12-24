import * as THREE from 'three';
import { HOODS, LAP } from './hoods.ts';
import { COATS, pack, type Load } from './loads.ts';
import { sculpt, whoIs } from './people.ts';
import { crowd, glossy, Shape } from './shape.ts';
import { DOOR, MOST, speed, WARN, type Walk } from './walk.ts';

export const INK = '#011627';
const LAPS = 4, ROLLING = 26, SHOULDER = 0.28, HIGH = 1.2;
/** Where each bag hangs: along the arm, then a little forward or back. */
const HANG = [[0.55, 0], [0.38, 0.1], [0.56, -0.24], [0.2, -0.08], [0.46, 0.26], [0.32, -0.3]];
export const sideOf = (i: number) => (i % 2 ? 1 : -1);
export type Flag = { at: number; color: string };
export type Mode = 'home' | 'walk' | 'end';

const flagOf = (color: string) => new Shape().tube('#FFFFFF', 0, 1.15, 0, 0.045, 0.045, 2.3, 0, 0, 7).ball('#FFD23F', 0, 2.34, 0, 0.1).box(INK, 0.45, 1.95, 0, 0.92, 0.62, 0.04).box(color, 0.45, 1.95, 0, 0.84, 0.54, 0.07).tube('#8FA3B8', 0, 0.05, 0, 0.16, 0.24, 0.1, 0, 0, 10).done();
function gateOf(color: string) {
  const s = new Shape();
  for (const x of [-2.05, 2.05]) for (let i = 0; i < 6; i++) s.tube(i % 2 ? '#FFFFFF' : color, x, 0.25 + i * 0.5, 0, 0.13, 0.13, 0.5, 0, 0, 10);
  for (let i = 0; i < 10; i++) s.box(i % 2 ? '#FFFFFF' : color, -1.84 + i * 0.41, 3.1, 0, 0.41, 0.5, 0.2);
  for (const x of [-2.05, 2.05]) s.ball('#FFD23F', x, 3.42, 0, 0.21);
  for (let i = 0; i < 12; i++) s.box(i % 2 ? '#011627' : '#FFFFFF', -1.76 + i * 0.32, 0.012, 0, 0.32, 0.02, 0.3).box(i % 2 ? '#FFFFFF' : '#011627', -1.76 + i * 0.32, 0.012, -0.3, 0.32, 0.02, 0.3);
  return s.done();
}
function thrownOf() {
  const ball = new Shape(true).ball('#FFFFFF', 0, 0, 0, 0.3);
  for (let i = 0; i < 3; i++) ball.ring(['#E71D36', '#1D7CF2', '#FFD23F'][i], 0, 0, 0, 0.285, 0.05, i * 1.05);
  const bird = new Shape(true).ball('#8FA3B8', 0, 0, 0, 0.2, 0.18, 0.27).ball('#6E8296', 0, 0.18, -0.2, 0.13).ball('#FF9F1C', 0, 0.16, -0.36, 0.035, 0.03, 0.09).box('#5B6E82', -0.32, 0.08, 0, 0.42, 0.05, 0.24, -0.4).box('#5B6E82', 0.32, 0.08, 0, 0.42, 0.05, 0.24, 0.4).box('#5B6E82', 0, 0, 0.32, 0.2, 0.04, 0.24);
  const cat = new Shape(true).ball('#FF9F1C', 0, 0, 0, 0.2, 0.19, 0.32).ball('#FF9F1C', 0, 0.17, -0.3, 0.18).tube('#FF9F1C', 0, 0.28, 0.38, 0.03, 0.05, 0.5, 0.5);
  for (const x of [-0.1, 0.1]) { cat.tube('#E4572E', x, 0.37, -0.3, 0.005, 0.07, 0.15, 0, 0, 4).ball('#FFFFFF', x * 0.7, 0.2, -0.46, 0.045).ball(INK, x * 0.7, 0.2, -0.5, 0.022); for (const z of [-0.2, 0.2]) cat.tube('#FFFFFF', x * 1.2, -0.22, z, 0.045, 0.05, 0.2); }
  return { ball: ball.done(), bird: bird.done(), cat: cat.done() };
}
/** A big plane coloured from top to bottom, because a plain sky looks like missing art. */
function skyOf(top: string, low: string) {
  const g = new THREE.PlaneGeometry(320, 150, 1, 8), p = g.getAttribute('position'), a = new THREE.Color(low), b = new THREE.Color(top), c = new THREE.Color(), out: number[] = [];
  for (let i = 0; i < p.count; i++) { c.copy(a).lerp(b, Math.min(1, Math.max(0, (p.getY(i) + 26) / 62))); out.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(out, 3));
  return g;
}

export function newWorld() {
  const root = new THREE.Group(), camera = new THREE.PerspectiveCamera(50, 0.5, 0.1, 220), mat = glossy(), plain = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const mesh = (g?: THREE.BufferGeometry, m: THREE.Material = mat) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; return x; };
  const hemi = new THREE.HemisphereLight('#ffffff', '#ffd9b0', 2.1), sun = new THREE.DirectionalLight('#ffffff', 1.8);
  sun.position.set(3, 7, 5); root.add(hemi, sun);
  const laps = Array.from({ length: LAPS }, () => mesh()), sky = mesh(undefined, plain), back = mesh(undefined, plain), disc = mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ fog: false }));
  sky.position.set(0, 18, -130); disc.position.set(13, 24, -120); root.add(...laps, sky, disc, back);

  const shade = mesh(new THREE.CircleGeometry(0.62, 28), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.28, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.02;
  const who = new THREE.Group(), turned = new THREE.Group(), body = mesh(), head = mesh(), arms = [mesh(), mesh()], hips = [mesh(), mesh()], joints = [new THREE.Group(), new THREE.Group()];
  head.position.y = 1.3;
  hips.forEach((h, i) => { h.position.set(i ? 0.14 : -0.14, 0.6, 0); });
  joints.forEach((j, i) => { j.position.set(i ? SHOULDER : -SHOULDER, HIGH, 0); j.scale.x = i ? 1 : -1; j.add(arms[i]); });
  who.add(body, head, ...hips, ...joints); turned.add(who); root.add(shade, turned);
  const bags = Array.from({ length: MOST }, (_, i) => { const m = mesh(); m.visible = false; m.scale.setScalar(0.78); joints[i % 2].add(m); return m; });

  const gate = mesh(), offer = mesh(), halo = mesh(new THREE.TorusGeometry(0.62, 0.07, 8, 36), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })), flags = Array.from({ length: 3 }, () => mesh()), things = thrownOf(), thrown = mesh();
  const dash = mesh(new THREE.PlaneGeometry(1.5, 0.5), new THREE.MeshBasicMaterial({ color: '#E71D36', transparent: true, opacity: 0.6, depthWrite: false }));
  dash.rotation.x = -Math.PI / 2; dash.position.y = 0.03;
  const spill = crowd(new Shape(true).ball('#FFFFFF', 0, 0, 0, 0.1).done(), ROLLING, new THREE.MeshPhongMaterial({ shininess: 60 }));
  const bits = crowd(new THREE.BoxGeometry(0.1, 0.16, 0.02), 60, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  root.add(gate, offer, halo, ...flags, thrown, dash, spill, bits);

  type Loose = { x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; turn: number };
  const cache = new Map<string, THREE.BufferGeometry>(), rolling: Loose[] = [], paper: (Loose & { life: number })[] = [], loose: (Loose & { m: THREE.Mesh })[] = [];
  const doll = new THREE.Object3D(), tint = new THREE.Color(), COLORS = ['#FF9F1C', '#E71D36', '#7ED957', '#FFD23F', '#F15BB5'], v = new THREE.Vector3();
  let scene: THREE.Scene | null = null, hood = -1, dressed = '', lists = '', wide = 400, high = 800, clock = 0, face = Math.PI, over = 0, shake = 0, gone = 0, held: Load[] = [], swing = 0, swingSpeed = 0, flew = 0, thrownAt: { side: number; what: keyof typeof things } | null = null;
  const bagOf = (load: Load, i: number) => { const coat = COATS[i % COATS.length], key = load.name + coat; let g = cache.get(key); if (!g) { g = pack(load, coat); cache.set(key, g); } return g; };
  const paintAir = () => { if (!scene || hood < 0) return; const h = HOODS[hood]; scene.background = new THREE.Color(h.low); scene.fog = new THREE.Fog(h.low, 34, 86); };

  const api = {
    stage: { root, camera, attach(s: THREE.Scene) { scene = s; paintAir(); } },
    size(w: number, h: number) { if (w === wide && h === high) return; wide = w; high = h; camera.aspect = w / h; camera.updateProjectionMatrix(); },
    build(i: number) {
      if (i === hood) return;
      hood = i;
      const h = HOODS[i], a = new Shape(), b = new Shape(true);
      a.box(h.lawn, 0, -0.16, -LAP / 2, 70, 0.2, LAP).box(h.path, 0, -0.06, -LAP / 2, 3.9, 0.14, LAP);
      for (let k = 0; k < 8; k++) a.box(h.line, 0, 0.012, -1.5 - k * 3, 3.9, 0.01, 0.09);
      h.lap(a); h.back(b);
      for (const m of [laps[0], sky, back, gate]) m.geometry?.dispose();
      const g = a.done(); laps.forEach((m) => { m.geometry = g; });
      back.geometry = b.done(); sky.geometry = skyOf(h.sky, h.low); (disc.material as THREE.MeshBasicMaterial).color.set(h.sun); gate.geometry = gateOf(h.gate);
      hemi.intensity = h.dark ? 1.8 : 2.1; hemi.groundColor.set(h.dark ? '#9B7BFF' : '#ffd9b0'); paintAir();
    },
    dress(id: string) {
      if (id === dressed) return;
      dressed = id;
      for (const m of [body, head, arms[0], hips[0]]) m.geometry.dispose();
      const g = sculpt(whoIs(id)); body.geometry = g.body; head.geometry = g.head; arms.forEach((m) => { m.geometry = g.arm; }); hips.forEach((m) => { m.geometry = g.leg; });
    },
    carry(list: Load[]) { held = list; loose.length = 0; bags.forEach((m, i) => { m.visible = i < list.length; if (list[i]) m.geometry = bagOf(list[i], i); if (m.parent !== joints[i % 2]) joints[i % 2].add(m); m.scale.setScalar(0.78); }); },
    offer(load: Load, i: number) { offer.geometry = bagOf(load, i); },
    flags(list: Flag[]) { const key = list.map((f) => f.color).join(); if (key !== lists) { lists = key; flags.forEach((m, i) => { m.geometry.dispose(); if (list[i]) m.geometry = flagOf(list[i].color); }); } flags.forEach((m, i) => { m.userData.at = list[i]?.at ?? -1; }); },
    /** Everything goes everywhere, once. */
    spill(w: Walk) {
      const side = Math.sign(w.tilt) || 1; over = 0; gone = 1; shake = 0.23;
      root.updateMatrixWorld(true);
      bags.forEach((m, i) => { if (i >= held.length) return; m.getWorldPosition(v); root.add(m); m.position.copy(v); m.scale.setScalar(0.78); loose.push({ m, x: v.x, y: v.y, z: v.z, vx: side * (0.8 + Math.random() * 2.4) + sideOf(i) * 0.7, vy: 2.2 + Math.random() * 2.6, vz: -1.5 - Math.random() * 2.5, spin: (Math.random() - 0.5) * 12, turn: 0 }); });
      for (let i = 0; i < ROLLING; i++) { rolling[i] = { x: side * 0.5, y: 0.9, z: 0, vx: side * Math.random() * 2.6 + (Math.random() - 0.5) * 2.4, vy: 1.5 + Math.random() * 4, vz: -Math.random() * 4.5 + 0.6, spin: 0, turn: 0 }; spill.setColorAt(i, tint.set(COLORS[i % 5])); }
      if (spill.instanceColor) spill.instanceColor.needsUpdate = true;
    },
    stand() { gone = 0; over = 0; rolling.length = 0; flew = 0; thrownAt = null; swing = 0; },
    cheer(n: number, x = 0, z = -1.5, y = 2.4) { for (let i = 0; i < n; i++) { if (paper.length > 59) paper.shift(); paper.push({ x: x + (Math.random() - 0.5) * 3, y: y + Math.random() * 0.6, z: z - Math.random(), vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 3, vz: (Math.random() - 0.2) * 2, spin: Math.random() * 12 - 6, turn: i, life: 1.4 }); } },
    jolt() { shake = 0.1; },
    /** Screen point of a spot on the street, or null when it is behind the camera. */
    where(x: number, y: number, z: number) { v.set(x, y, z).project(camera); return v.z > 1 ? null : { x: (v.x * 0.5 + 0.5) * wide, y: (0.5 - v.y * 0.5) * high }; },
    frame(dt: number, w: Walk | null, mode: Mode, low = 0, back = 0) {
      clock += dt;
      const far = w?.at ?? 0, tilt = w?.tilt ?? Math.sin(clock * 1.7) * 0.06, pace = w && !w.down ? speed(w) : 0, beat = mode === 'home' ? clock * 3 : far * 3.1;
      const slip = far % LAP;
      laps.forEach((m, i) => { m.position.z = LAP + slip - i * LAP; });
      // The walker shows their face at home and turns to the street when the trip starts.
      face += ((mode === 'home' ? Math.PI : 0) - face) * Math.min(1, dt * 9);
      turned.rotation.y = face;
      if (gone) over = Math.min(1, over + dt * 3.2);
      const lean = gone ? Math.sign(tilt) * (Math.abs(tilt) + (Math.PI / 2 - Math.abs(tilt)) * (1 - (1 - over) ** 2)) : tilt;
      who.rotation.z = -lean; who.position.y = gone ? over * 0.24 : Math.abs(Math.sin(beat)) * (mode === 'home' ? 0.025 : 0.045);
      const stride = gone ? Math.sin(clock * 14) * 0.5 * Math.max(0, 1.6 - gone) : mode === 'home' ? 0 : 0.6;
      if (gone) gone += dt;
      hips[0].rotation.x = gone ? stride : Math.sin(beat) * stride; hips[1].rotation.x = gone ? -stride : -Math.sin(beat) * stride;
      const scare = Math.min(1, Math.abs(tilt) / 0.5), wave = Math.sin(clock * 22) * 0.2 * scare * scare;
      joints[0].rotation.z = 0.5 - lean * 0.75 - wave; joints[1].rotation.z = -0.5 - lean * 0.75 + wave;
      head.rotation.z = lean * 0.45; head.rotation.x = mode === 'home' ? Math.sin(clock * 2.1) * 0.05 : 0; head.position.y = 1.3 + Math.sin(beat * 2) * 0.012;
      body.scale.set(1 + 0.02 * Math.sin(beat * 2), 1 - 0.02 * Math.sin(beat * 2), 1);
      // The bags lag behind the body like small pendulums.
      swingSpeed += (-(swing + tilt * 0.9) * 46 - swingSpeed * 4.5) * dt; swing += swingSpeed * dt;
      if (!gone) held.forEach((_, i) => { const m = bags[i], k = Math.floor(i / 2), mirror = i % 2 ? 1 : -1, j = joints[i % 2].rotation.z; m.position.set(HANG[k][0], -0.09, HANG[k][1]); m.rotation.set(Math.sin(beat + i) * (pace ? 0.13 : 0.05), 0, mirror * (-j + lean - swing * (0.8 + k * 0.08)) ); });
      for (const b of loose) { b.vy -= 12 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.42) { b.y = 0.42; b.vy *= -0.35; b.vx *= 0.7; b.vz *= 0.7; b.spin *= 0.5; } b.turn += b.spin * dt; b.m.position.set(b.x, b.y, b.z); b.m.rotation.set(b.turn * 0.4, 0, b.turn); }
      shade.position.x = Math.sin(lean) * 0.5; shade.scale.setScalar(1 + 0.3 * Math.abs(Math.sin(lean)));

      const walking = !!w && mode !== 'home';
      const put = (m: THREE.Object3D, at: number, x: number) => { m.position.x = x; m.position.z = -(at - far); m.visible = walking && at > 0 && at - far > -5 && at - far < 70; };
      put(gate, w ? (far - w.doors * DOOR < 3 && w.doors ? w.doors : w.doors + 1) * DOOR : -1, 0);
      flags.forEach((m, i) => { put(m, m.userData.at, i % 2 ? 1.75 : -1.75); m.scale.x = i % 2 ? -1 : 1; m.rotation.y = Math.sin(clock * 3 + i) * 0.12; });
      const side = held.length % 2 ? 1 : -1; put(offer, w && Number.isFinite(w.offer) && !w.down ? w.offer : -1, side * 0.95); offer.position.y = 1.5 + Math.sin(clock * 5) * 0.08; offer.rotation.y = clock * 2;
      halo.visible = offer.visible; halo.position.copy(offer.position); halo.position.y -= 0.2; halo.scale.setScalar(1 + 0.1 * Math.sin(clock * 9)); (halo.material as THREE.MeshBasicMaterial).color.set(w && w.offer - far < 3.2 ? '#FFFFFF' : '#FFD23F');

      const push = w?.shove;
      if (push) { thrownAt = { side: push.side, what: push.what }; flew = 0; }
      if (thrownAt && w) {
        const near = push ? push.in / WARN : 0; if (!push) flew += dt;
        thrown.visible = flew < 0.6; if (thrown.geometry !== things[thrownAt.what]) thrown.geometry = things[thrownAt.what];
        // It comes from the side it does not push to.
        const x = -thrownAt.side * (push ? 0.45 + near * 3 : 0.45 + flew * 5); thrown.position.set(x, (push ? 1.15 + Math.sin(near * Math.PI) * 0.9 : 1.15 + flew * 2 - flew * flew * 6), push ? -near * 3.4 : flew * 2); thrown.rotation.set(clock * (thrownAt.what === 'ball' ? 9 : 0), thrownAt.side > 0 ? -Math.PI / 2 : Math.PI / 2, thrownAt.what === 'bird' ? Math.sin(clock * 30) * 0.4 : 0);
        dash.visible = !!push; dash.position.set(-thrownAt.side * 1.25, 0.03, -0.3); (dash.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.35 * Math.abs(Math.sin(clock * 16));
        if (flew >= 0.6) thrownAt = null;
      } else { thrown.visible = false; dash.visible = false; }

      spill.count = rolling.length;
      rolling.forEach((b, i) => { b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.1) { b.y = 0.1; b.vy *= -0.5; b.vx *= 0.88; b.vz *= 0.88; } doll.position.set(b.x, b.y, b.z); doll.rotation.set(0, 0, 0); doll.scale.setScalar(0.8 + (i % 4) * 0.2); doll.updateMatrix(); spill.setMatrixAt(i, doll.matrix); });
      spill.instanceMatrix.needsUpdate = true;
      for (let i = paper.length - 1; i >= 0; i--) { const b = paper[i]; b.life -= dt; if (b.life <= 0) { paper.splice(i, 1); continue; } b.vy -= 5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz + pace) * dt; b.turn += b.spin * dt; }
      bits.count = paper.length;
      paper.forEach((b, i) => { doll.position.set(b.x, b.y, b.z); doll.rotation.set(b.turn, b.turn * 0.7, 0); doll.scale.setScalar(Math.min(1, b.life * 2)); doll.updateMatrix(); bits.setMatrixAt(i, doll.matrix); bits.setColorAt(i, tint.set(COLORS[i % 5])); });
      bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;

      shake = Math.max(0, shake - dt);
      const home = mode === 'home', flat = gone ? Math.sign(tilt) * 0.95 : 0, goal = home ? [0, 1.5, 4.6 + back] : [flat, 2.35, gone ? 5.4 : 4.7], q = Math.min(1, dt * 5), j = shake * 0.35;
      camera.position.x += (goal[0] + Math.sin(tilt) * (home || gone ? 0 : 0.35) - camera.position.x) * q; camera.position.y += (goal[1] - camera.position.y) * q; camera.position.z += (goal[2] - camera.position.z) * q;
      const x = camera.position.x, y = camera.position.y;
      camera.position.x += (Math.random() - 0.5) * j; camera.position.y += (Math.random() - 0.5) * j;
      camera.lookAt(gone ? x : x * 0.4, home ? 1.0 : gone ? 0.9 : 1.3, home ? 0 : -1.6); camera.rotateZ(home || gone ? 0 : -tilt * 0.22);
      // The panel covers the lower part, so the picture slides up by the same amount.
      if (low) camera.setViewOffset(wide, high, 0, low, wide, high); else if (camera.view?.enabled) camera.clearViewOffset();
      camera.updateMatrixWorld(); camera.position.x = x; camera.position.y = y;
    },
    jump() { camera.position.set(0, 1.5, 4.6); face = Math.PI; },
  };
  api.jump();
  return api;
}
export type World = ReturnType<typeof newWorld>;
