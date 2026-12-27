// A living contestant: skinned body, sculpted head, a face laid on the skin, solved poses, damped hair.
import * as THREE from 'three';
import { BONES, PARENT, B, HAIR_PARTS, BODY_PARTS, buildFigure } from './figure.js';
import { makeHead, buildHeadMesh, MORPHS, JAW } from './head.js';
import { paintSkin } from './paint.js';
import { Face, skinWeights } from './face.js';
import { Expression } from './expression.js';
import { paintCloth, CLOTH } from './fabric.js';
import { paintHat } from './hats.js';
import { EMOTIONS } from './emotions.js';
import { POSES, WALKS, SEATED, SEAT_SWAP } from './poses.js';
import { solve, plant, qmul, qinv, qrot, qeul, qlerp } from './rig.js';
import { toon, hairMats } from './toon.js';
import { HAIR_BONES } from './hair.js';
import { covers, feelOf } from './hairmix.js';
import { Geo, clamp, lerp, TAU } from './geo.js';

/** Geo bucket -> three.js BufferGeometry */
export function toGeometry(b, skinned) {
  const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
  F('position', b.pos, 3); F('normal', b.nor, 3); F('color', b.col, 3); F('uv', b.uv, 2); if (b.flow) { const f = new Float32Array(b.pos.length / 3 * 4); f.set(b.flow); g.setAttribute('flow', new THREE.BufferAttribute(f, 4)); }
  if (skinned) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(b.si), 4)); F('skinWeight', b.sw, 4); }
  g.setIndex(new THREE.BufferAttribute(b.pos.length / 3 > 65535 ? new Uint32Array(b.idx) : new Uint16Array(b.idx), 1)); return g;
}
const canvasTex = (n, mip) => { const c = document.createElement('canvas'); c.width = c.height = n; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return [c.getContext('2d'), t]; };
/** Lens texture: tinted glass, a soft gradient and two painted glare strokes. */
const lensTex = base => { const [c, t] = canvasTex(128, 1), g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, `rgba(255,255,255,${base})`); g.addColorStop(1, `rgba(255,255,255,${base * 0.78})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineCap = 'round'; for (const [x, w, l] of [[40, 11, 40], [58, 5, 26]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, 34 + l * 0.75); c.lineTo(x + l * 0.62, 34 - l * 0.1); c.stroke(); } return t; };
let shared; const mats = () => (shared ??= { ...hairMats(), glass: new THREE.MeshBasicMaterial({ map: lensTex(0.13), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), shade: toon({ map: lensTex(0.86), transparent: true, depthWrite: false, side: THREE.DoubleSide }, { gloss: 0.25, sharp: 90 }) });
/** Props that stand up in a closed hand. The rest follow the fingers. */
const UPRIGHT = new Set(['drink', 'cone', 'paddle', 'mic']);
const J = 17, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), soft = (x, a, b) => { const c = x < 0 ? a : b; return c < 1e-3 ? 0 : c * Math.tanh(x / c); };
/** Swing limits for each lock of hair: [back-forth min, max, side min, max]. Hair never swings through the face or neck. */
const LIM = { hF: [-0.4, 0.02, -0.25, 0.25], hFL: [-0.4, 0.05, -0.03, 0.34], hFR: [-0.4, 0.05, -0.34, 0.03], hL: [-0.24, 0.3, -0.02, 0.42], hR: [-0.24, 0.3, -0.42, 0.02], hBL: [-0.02, 0.5, -0.12, 0.34], hB: [-0.02, 0.55, -0.26, 0.26], hBR: [-0.02, 0.5, -0.34, 0.12], hT: [-0.24, 0.24, -0.24, 0.24], t1: [-0.16, 1.15, -0.75, 0.75], t2: [-0.5, 0.9, -0.7, 0.7], u1: [-0.5, 0.9, -0.75, 0.3], u2: [-0.5, 0.9, -0.7, 0.7], earL: [-0.8, 0.8, -0.06, 0.9], earR: [-0.8, 0.8, -0.9, 0.06] };
/** Spring feel by hair type: stiffness, damping, how much gravity rules. */
const FEEL = { Short: [210, 13, 0.1], Long: [92, 8.5, 0.75], Curly: [165, 9, 0.45], Braids: [78, 6.5, 0.85] };

export class Avatar {
  constructor(look, slot = 'day', o = {}) {
    this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); this.q = o.q ?? 1;
    this.bones = BONES.map(n => { const b = new THREE.Bone(); b.name = n; return b; }); this.bones.forEach((b, i) => (PARENT[i] < 0 ? this.body : this.bones[PARENT[i]]).add(b));
    this.t = Math.random() * 60; this.phase = Math.random(); this.pose = 'idle'; this.speed = 0; this.seat = 0.42; this.side = 1; this.half = 0.1; this.stance = 0.6; this.wind = 0;
    this.cur = Array.from({ length: J }, () => [0, 0, 0, 1]); this.hip = [0, 0, 0]; this.feet = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; this.pw = 1; this.st = [1, 1]; this.ease = 0;
    this.gaze = [0, 0]; this.gazeT = [0, 0]; this.nextGaze = 1; this.ly = 0; this.lp = 0; this.look3 = null; this.open = 0; this.rise = 0; this.sq = 0; this.sqv = 0; this.lift = 0; this.faceGap = o.faceGap ?? 0; this.since = 9; this.dirty = true; this.visible = true; this.bob = {};
    this.X = new Expression(); this.R = this.X.out; this.mug = new Face(); this.size = o.face || 512; [this.fc, this.faceTex] = canvasTex(this.size, 1); [this.cc, this.clothTex] = canvasTex(this.cloth = o.cloth || CLOTH, 1);
    this.headMat = toon({ map: this.faceTex }, { warm: 0, clear: 0.2, tones: 'skin', plum: 0.7 }); this.bodyMat = toon({ map: this.clothTex }); this.sig = {}; this.parts = {}; this.set(look, slot);
  }
  /** Apply a look. Only the parts that changed are rebuilt, so sliders stay quick. */
  set(look, slot = this.slot) {
    this.look = look; this.slot = slot; const fit = look.fits[slot], S = JSON.stringify, sHead = S([look.face, look.nose, look.body.build, look.body.shoulders, look.body.curve, look.ears, look.eyes.gap, look.eyes.y, look.mouth.y, covers(look.hair)]), sSkin = S([sHead, look.skin, look.ink, look.details, look.hair, look.acc.head.s, look.makeup]), sFig = S([sHead, look.skin, look.hair, look.beard, look.acc, look.body, fit, look.eyes.size, look.brows.y]), sCloth = S([fit, look.skin]), sHat = look.acc.head.s ? S(look.acc.head) : '', same = this.sig;
    if (sHead !== same.head) this.HD = makeHead(look, this.q); this.sigHead = sHead; this.HD.look = look;
    if (sHead !== same.head) this.head(); if (sHat && sHat !== same.hat) { const n = this.cloth >= 2048 ? 1024 : this.cloth >= 1024 ? 512 : 384; if (!this.hc) { [this.hc, this.hatTex] = canvasTex(n, 1); this.hatMat = toon({ map: this.hatTex }); } paintHat(this.hc, n, look.acc.head); this.hatTex.needsUpdate = true; } if (sFig !== same.fig) this.figure(fit); if (sCloth !== same.cloth) { paintCloth(this.cc, fit, this.cloth, look.skin); this.clothTex.needsUpdate = true; }
    if (sSkin !== same.skin) { paintSkin(this.fc, this.size, look, this.HD, this.fringe); this.faceTex.needsUpdate = true; } this.mug.set(look, this.HD, this.headY); this.sig = { head: sHead, fig: sFig, cloth: sCloth, skin: sSkin, hat: sHat }; this.dirty = true; return this;
  }
  figure(fit) {
    const L = this.look, sig = JSON.stringify([this.sigHead, L.skin, L.hair, L.beard, L.acc.head.s, L.body]), same = sig === this.sigHair, { g, F, tail, tail2, fringe, prof } = buildFigure(L, fit, this.HD, this.q, same ? this.kept : null); this.sigHair = sig; this.kept = { buckets: Object.fromEntries(HAIR_PARTS.map(n => [n, g.buckets[n]])), tail, tail2, fringe, prof }; this.fringe = fringe || []; this.F = F; const h = (x, y, z) => [x * F.hs, y * F.hs + F.hc, z * F.hs], HD = this.HD, e = lerp(0.72, 1.4, this.look.ears ?? 0.5), ear = s => h(s * (HD.atY(HD.earY).w * 0.985 + 0.02 * e), HD.earY - 0.05 * e, -0.014), ax = F.sh - 0.03, up = (p, k) => [p[0], p[1], p[2]];
    const T1 = tail || [[0, 0.12, -0.27], [0, -0.1, -0.33]], T2 = tail2 || [[-0.25, 0.1, -0.06], [-0.3, -0.12, -0.06]];
    const at = { hips: [0, F.hip, 0], spine: [0, F.hip + 0.08 * F.TS, 0], chest: [0, F.hip + 0.19 * F.TS, 0], neck: [0, F.neck, 0], head: [0, F.headY, 0], armL: [F.sx, ax, 0], foreL: [F.sx + 0.003, ax - F.arm * 0.5, 0], handL: [F.sx + 0.005, ax - F.arm, 0], legL: [F.lx, F.hip, 0], shinL: [F.lx, F.knee, 0], footL: [F.lx, F.ank, 0], jaw: h(0, HD.jawHinge[1], HD.jawHinge[2]), browL: h(HD.eyeX, HD.eyeY + 0.07, 0.22), browR: h(-HD.eyeX, HD.eyeY + 0.07, 0.22), noseT: h(0, HD.noseY, 0.24), earL: ear(1), earR: ear(-1), hF: h(0, 0.26, 0.19), hFL: h(0.16, 0.19, 0.15), hFR: h(-0.16, 0.19, 0.15), hL: h(0.27, 0.05, 0), hR: h(-0.27, 0.05, 0), hBL: h(0.18, 0.03, -0.18), hB: h(0, 0.05, -0.25), hBR: h(-0.18, 0.03, -0.18), hT: h(0, 0.27, -0.02), t1: h(...T1[0]), t2: h(...T1[1]), u1: h(...T2[0]), u2: h(...T2[1]) };
    for (const n of ['arm', 'fore', 'hand', 'leg', 'shin', 'foot']) { const p = at[n + 'L']; at[n + 'R'] = [-p[0], p[1], p[2]]; }
    this.rest = BONES.map(n => at[n]); this.off = this.rest.map((q, i) => { const p = PARENT[i] < 0 ? [0, 0, 0] : this.rest[PARENT[i]]; return [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; });
    this.bones.forEach((b, i) => { b.position.set(...this.off[i]); b.quaternion.set(0, 0, 0, 1); b.scale.set(1, 1, 1); }); this.body.position.set(0, 0, 0); this.body.scale.set(1, 1, 1); this.group.updateMatrixWorld(true);
    // bind matrices come straight from the rest pose, so parts can be swapped at any time
    const inv = this.bones.map((b, i) => new THREE.Matrix4().makeTranslation(-this.rest[i][0], -this.rest[i][1], -this.rest[i][2])), skel = same && this.skel ? this.skel : new THREE.Skeleton(this.bones, inv), sph = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.5), M = mats(), I4 = new THREE.Matrix4(); if (this.skel !== skel) this.skel?.dispose?.(); this.skel = skel;
    for (const n of same ? BODY_PARTS : [...BODY_PARTS, ...HAIR_PARTS]) { const old = this.parts[n], b = g.buckets[n]; if (old) { this.body.remove(old); old.geometry.dispose(); delete this.parts[n]; } if (!b?.pos.length) continue; const m = new THREE.SkinnedMesh(toGeometry(b, true), n === 'main' ? this.bodyMat : n === 'hat' ? this.hatMat : n === 'ties' ? M.gloss : M[n]); m.castShadow = n !== 'glass' && n !== 'shade'; m.receiveShadow = m.castShadow; if (!m.castShadow) m.renderOrder = 3; m.boundingSphere = sph.clone(); m.geometry.boundingSphere = sph.clone(); m.frustumCulled = true; this.body.add(m); m.bind(skel, I4); this.parts[n] = m; }
    this.tris = Object.values(this.parts).reduce((s, m) => s + m.geometry.index.count / 3, 0); this.feel = FEEL[feelOf(this.look.hair)] || FEEL.Short;
    // only simulate locks this hairstyle uses
    const used = new Set(); for (const n of ['hair', 'curl', 'locks', 'gloss', 'ties']) { const b = g.buckets[n]; if (b) for (let i = 0; i < b.si.length; i++) if (b.sw[i] > 0.02 && b.si[i] >= B.earL) used.add(BONES[b.si[i]]); } this.locks = [...HAIR_BONES.filter(n => used.has(n)), ...['earL', 'earR'].filter(n => used.has(n))]; if (this.locks.includes('t2') && !this.locks.includes('t1')) this.locks.unshift('t1'); this.bob = {};
    this.height = (F.hc + HD.top * F.hs) * F.scale; this.lift = fit.shoes === 3 ? 0.035 * F.scale : 0; this.fresh = true;
  }
  head() {
    this.headY = -this.HD.bot * this.HD.hs - 0.038; const { g, morphs } = buildHeadMesh(this.HD, this.headY, !covers(this.look.hair)), geo = toGeometry(g.buckets.main); if (this.mHead) { this.bones[4].remove(this.mHead); this.mHead.geometry.dispose(); }
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, this.headY, 0), 0.7); this.mHead = new THREE.Mesh(geo, this.headMat); this.mHead.castShadow = this.mHead.receiveShadow = true; this.bones[4].add(this.mHead, this.mug.mesh); this.M = { P0: geo.attributes.position.array.slice(), N0: geo.attributes.normal.array.slice(), morphs, w: MORPHS.map(() => 0) }; this.tris0 = geo.index.count / 3;
  }
  /** One-shot squash and stretch. */
  boing(k = 1) { this.sqv += 3 * k; return this; }
  /** Mood and mouth all go through one controller; see expression.js for the order things are decided in. */
  feel_(name, k = 1) { this.X.feel(name, k); return this; }
  get emotion() { return this.X.next?.[0] ?? this.X.name; } set emotion(n) { this.X.feel(n, this.X.k); }
  get k() { return this.X.k; } set k(v) { this.X.k = v; }
  get manual() { return this.X.manual; } set manual(m) { this.X.manual = m; }
  get talking() { return this.X.talk; } set talking(v) { this.X.talk = v; }
  /** Do something for a moment, then go back. */
  play(p, sec = 1.6) { if (POSES[p]) { this.act = { p, t: sec }; this.ease = 0; } return this; }
  /** Pull a face for a moment: any rig channels, eased in and out. */
  flash(ch, sec = 0.9) { this.X.flash(ch, sec); return this; }
  /** Shake or nod the head. */
  shake(k = 1) { this.X.shake(k); return this; }
  nod(k = 1) { this.X.nod(k); return this; }
  setPose(p, seat) { if (seat !== undefined) this.seat = seat; if (POSES[p]) { if (p !== this.pose) this.ease = 0; this.pose = p; } return this; }
  say(sec) { this.X.say(sec); return this; }
  blink() { this.X.blink(); return this; }
  wink(side = 'R') { this.X.wink(side); return this; }
  /** Show a mood for a few seconds, then go back to the one before. */
  pass(name, k = 1, sec = 2) { this.X.pass(name, k, sec); return this; }
  hold(kind) {
    if (this.held === kind) return; this.held = kind; if (this.prop) { this.bones[B.handR].remove(this.prop); this.prop.geometry.dispose(); this.prop = null; } if (this.twin) { this.bones[B.handL].remove(this.twin); this.twin = null; } if (!kind) return; const g = new Geo();
    if (kind === 'bells') { g.tube([[0.012, -0.004, -0.07], [0.012, -0.004, 0.07]], 0.01, { straight: true, n: 1, seg: 7, c: '#d9dde4' }); for (const s of [-1, 1]) g.at(0.012, -0.004, s * 0.07, () => g.cyl(0, -0.021, 0, 0.036, 0.036, 0.042, { c: '#ffc52e', seg: 6, e: 0.006 }), 0, 1, Math.PI / 2); }
    if (kind === 'cone') { g.lathe(0, -0.07, 0, [[0.004, 0], [0.034, 0.1], [0, 0.1]], { c: '#e8b06a', seg: 12 }); g.ball(0, 0.052, 0, 0.041, 0.038, 0.041, { c: ['#ffb3c7', '#fff1dc', '#b9e8d0', '#c98a5a'][Math.random() * 4 | 0], su: 12, sv: 9 }); g.ball(0.008, 0.1, 0, 0.03, 0.028, 0.03, { c: '#ffffff', su: 10, sv: 7 }); }
    if (kind === 'paddle') { g.cyl(0, -0.62, 0, 0.012, 0.012, 1.08, { c: '#c08350', seg: 8 }); g.ball(0, -0.7, 0, 0.075, 0.15, 0.014, { c: '#ff5f8f', su: 14, sv: 10 }); g.box(0, 0.45, 0, 0.09, 0.025, 0.025, { c: '#8a5530', r: 0.01 }); }
    if (kind === 'cue') g.tube([[0, 0.34, 0], [0, -0.2, 0], [0, -0.92, 0]], t => 0.015 - 0.008 * t, { n: 8, seg: 8, c: t => (t > 0.97 ? '#7fd0f5' : t < 0.42 ? '#3a2a3e' : '#e8c9a4') });
    if (kind === 'dart') { g.tube([[0, 0.05, 0], [0, -0.05, 0]], 0.006, { straight: true, n: 2, seg: 6, c: '#c9ccd6' }); for (const [a, b] of [[0.02, 0.003], [0.003, 0.02]]) g.box(0, 0.04, 0, a * 2, 0.03, b * 2, { c: '#f42d67', r: 0.001 }); }
    if (kind === 'spoon') { g.tube([[0, 0.06, 0], [0, -0.2, 0]], 0.009, { straight: true, n: 2, seg: 6, c: '#c08350' }); g.ball(0, -0.22, 0, 0.026, 0.036, 0.012, { c: '#c08350', su: 10, sv: 7 }); }
    if (kind === 'spade') { g.tube([[0, 0.05, 0], [0, -0.12, 0]], 0.011, { straight: true, n: 2, seg: 7, c: '#ffc52e' }); g.ball(0, -0.18, 0, 0.045, 0.07, 0.014, { c: '#f42d67', su: 12, sv: 8 }); }
    if (kind === 'book') { for (const s of [-1, 1]) { g.box(0.014 + 0.008, -0.13, -0.08 + s * 0.072, 0.014, 0.19, 0.138, { c: '#f42d67', r: 0.004 }); g.box(0.03, -0.122, -0.08 + s * 0.068, 0.018, 0.174, 0.124, { c: '#fff6ea', r: 0.004 }); } }
    if (kind === 'pad') { g.box(0.012, -0.075, -0.06, 0.03, 0.055, 0.12, { c: '#23242c', r: 0.014 }); for (const s of [-1, 1]) g.ball(0.006, -0.035, -0.06 + s * 0.058, 0.02, 0.034, 0.02, { c: '#23242c', su: 10, sv: 7 }); g.ball(0.03, -0.055, -0.03, 0.008, 0.008, 0.008, { c: '#ffc52e', su: 7, sv: 5 }); g.ball(0.03, -0.055, -0.09, 0.008, 0.008, 0.008, { c: '#0aa5a0', su: 7, sv: 5 }); }
    if (kind === 'camera') { g.box(-0.005, -0.09, -0.085, 0.055, 0.09, 0.15, { c: '#2b2536', r: 0.012 }); g.at(-0.04, -0.045, -0.085, () => g.lathe(0, 0, 0, [[0, 0], [0.034, 0], [0.036, 0.045], [0.028, 0.045], [0, 0.03]], { c: '#7fd0f5', seg: 16 }), 0, 1, 0); g.box(-0.005, 0.0, -0.085, 0.03, 0.02, 0.05, { c: '#c9ccd6', r: 0.005 }); }
    if (kind === 'snack') { g.tube(Array.from({ length: 12 }, (_, i) => [0.022 + Math.sin(i / 12 * TAU) * 0.024, -0.055 + Math.cos(i / 12 * TAU) * 0.024, 0]), 0.013, { loop: true, n: 22, seg: 7, c: t => (Math.floor(t * 9) % 3 ? '#ff9dba' : '#ffd23f') }); }
    if (kind === 'drink') { g.lathe(0, -0.03, 0, [[0, 0], [0.024, 0], [0.036, 0.1], [0.036, 0.1], [0.032, 0.098], [0, 0.094]], { c: '#ff8a3d', seg: 14 }); g.tube([[0.008, 0.06, 0], [0.018, 0.14, 0.004], [0.04, 0.155, 0.004]], 0.0045, { n: 6, seg: 5, c: '#ffffff' }); g.ball(-0.032, 0.07, 0, 0.022, 0.022, 0.007, { c: '#ffd23f', su: 9, sv: 6 }); }
    if (kind === 'mic') { g.cyl(0, -0.07, 0, 0.011, 0.015, 0.1, { c: '#23242c', seg: 10 }); g.ball(0, 0.048, 0, 0.027, 0.029, 0.027, { c: '#d9dde4', su: 12, sv: 8 }); }
    if (kind === 'conch') g.surf(16, 10, (u, v) => { const a = u * TAU, r = 0.055 * Math.sin(Math.min(1, v * 1.15 + 0.06) * Math.PI * 0.85) * (1 + 0.16 * Math.sin(a * 3 + v * 9)); return [Math.sin(a) * r, v * 0.17 - 0.07, Math.cos(a) * r]; }, { c: (u, v) => (v > 0.6 ? '#ff9fb4' : '#ffe3c9'), wrap: true });
    if (kind === 'lantern') { g.cyl(0, -0.2, 0, 0.04, 0.045, 0.02, { c: '#8a5a3b', seg: 10 }); g.ball(0, -0.13, 0, 0.055, 0.062, 0.055, { c: '#ffb347', su: 12, sv: 8 }); g.cyl(0, -0.075, 0, 0.04, 0.03, 0.02, { c: '#8a5a3b', seg: 10 }); g.tube([[-0.03, -0.055, 0], [0, -0.005, 0], [0.03, -0.055, 0]], 0.004, { n: 8, seg: 5, c: '#8a5a3b' }); }
    this.prop = new THREE.Mesh(toGeometry(g.buckets.main), mats().gloss); this.prop.castShadow = true; this.prop.position.set(0, -0.06, 0.018); if (UPRIGHT.has(kind)) this.prop.rotation.x = Math.PI / 2; this.bones[B.handR].add(this.prop); if (kind === 'bells') { this.twin = new THREE.Mesh(this.prop.geometry, this.prop.material); this.twin.castShadow = true; this.twin.position.copy(this.prop.position); this.bones[B.handL].add(this.twin); }
  }
  dispose() { for (const m of [...Object.values(this.parts), this.mHead, this.prop]) m?.geometry.dispose(); this.mug.dispose(); this.headMat.dispose(); this.bodyMat.dispose(); this.faceTex.dispose(); this.clothTex.dispose(); this.hatTex?.dispose(); this.hatMat?.dispose(); this.skel.dispose?.(); }
  /** World position of the face, for cameras and speech bubbles. */
  /** Where their lips are right now. */
  lips(out = new THREE.Vector3()) { const h = this.hw, S = this.F.hs * this.F.scale, y = this.HD.mouthY; if (!h) return this.face(out); const v = qrot(h.q, [0, y * S, (this.HD.front(0, y) + 0.012) * S]); return out.set(h.p[0] + v[0], h.p[1] + v[1], h.p[2] + v[2]).add(this.group.position); }
  face(out = new THREE.Vector3(), dy = 0) { const p = this.hw?.p || [0, this.F.hc, 0]; return out.set(...p).add(this.group.position).setY(p[1] + this.group.position.y + dy); }
  /** Move at a speed in metres per second; the stride works itself out so feet never slide. */
  gait(dt) {
    const v = this.speed / this.F.scale, run = v > 1.75, g = WALKS[this.walkAs ?? this.look.walk] || WALKS[0], leg = this.F.hip - this.F.ank, step = run ? clamp(leg * (0.72 + 0.26 * v), 0.24, 0.62) : clamp(leg * (0.36 + 0.34 * v), 0.07, 0.3) * g.len; this.stance = run ? 0.38 : 0.6; this.half = step * this.stance; this.phase = (this.phase + dt * v / (2 * step)) % 1; return run ? 'run' : 'walk';
  }
  update(dt, snap = false) {
    dt = Math.min(dt, 0.1); this.t += dt; const F = this.F, t = this.t, E = EMOTIONS[this.emotion] || EMOTIONS.Neutral, moving = this.speed > 0.04; if (this.fresh) { snap = true; this.fresh = false; }
    if (this.act && (this.act.t -= dt) <= 0) { this.act = null; this.ease = 0; } let pose = moving ? this.gait(dt) : this.act ? this.act.p : this.pose; if (this.wasMoving !== moving) { this.ease = 0; this.wasMoving = moving; } this.ease = Math.min(1, this.ease + dt * 3.5); if (this.seated && !SEATED.has(pose)) pose = SEAT_SWAP[pose] || 'sit';
    // ---- body: base pose, with the emotion's pose blended in by its intensity
    let o = solve(POSES[pose], t, this); const ep = E.pose && !moving && !this.act && pose === 'idle' ? E.pose : null; if (ep && this.k > 0.02) { const p = solve(POSES[ep], t, this), k = clamp(this.k * 1.15); o = k > 0.98 ? p : { q: o.q.map((q, i) => qlerp(q, p.q[i], k)), hip: o.hip.map((v, i) => lerp(v, p.hip[i], k)), plant: lerp(o.plant, p.plant, k), rate: lerp(o.rate, p.rate, k), feet: o.feet.map((f, i) => f.map((v, j) => lerp(v, p.feet[i][j], k))), st: o.st.map((v, i) => lerp(v, p.st[i], k)), hold: k > 0.5 ? p.hold : o.hold }; }
    const C = this.cur, ks = snap ? 1 : 1 - Math.exp(-o.rate * lerp(0.6, 1, this.ease) * dt); for (let i = 0; i < J; i++) if (i < 11 || o.plant < 0.99) C[i] = qlerp(C[i], o.q[i], ks); for (let i = 0; i < 3; i++) this.hip[i] += (o.hip[i] - this.hip[i]) * ks; for (let i = 0; i < 2; i++) this.st[i] += (o.st[i] - this.st[i]) * ks; this.pw += (o.plant - this.pw) * ks;
    const kf = snap ? 1 : this.ease >= 1 && moving ? 1 : 1 - Math.exp(-lerp(12, 60, this.ease) * dt); for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) this.feet[i][j] += (o.feet[i][j] - this.feet[i][j]) * kf;
    const Q = C.map(q => q); if (this.pw > 0.01) { const L = {}; plant(this, C[0], this.hip, this.feet, L); for (const i in L) Q[i] = this.pw > 0.99 ? (C[i] = L[i]) : qlerp(C[i], L[i], this.pw); }
    // ---- where to look: eyes jump first, the head follows, the chest helps on big turns
    const yaw = this.group.rotation.y, gp = this.group.position, S = F.scale; let want = null, tx = 0, ty = 0;
    if (this.look3 && pose !== 'sleep') { const h = this.hw?.p || [0, F.hc * S, 0], dx = this.look3.x - gp.x - h[0], dy = this.look3.y - gp.y - h[1], dz = this.look3.z - gp.z - h[2]; want = [clamp(wrap(Math.atan2(dx, dz) - yaw), -1.45, 1.45), clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.7, 0.7)]; }
    const hk = o.hold ? 0.35 : 1, kh = snap ? 1 : 1 - Math.exp(-5.5 * dt); this.ly += ((want ? want[0] * (0.86 - this.open) : 0) * hk - this.ly) * kh; this.lp += ((want ? want[1] * 0.75 : 0) * hk - this.lp) * kh; const R = this.R, hq = qeul(this.lp * 0.72 + R.hp, this.ly * 0.62 + R.hy, R.ht);
    Q[2] = qmul(Q[2], qeul(0, this.ly * 0.14, 0)); Q[3] = qmul(Q[3], qeul(this.lp * 0.28, this.ly * 0.24, 0)); Q[4] = qmul(hq, Q[4]);
    if (want) { tx = clamp((want[0] - this.ly) * 1.5 + (o.hold ? want[0] * 0.3 : 0), -1, 1); ty = clamp(-(want[1] - this.lp) * 1.6, -0.9, 0.9); } this.nextGaze -= dt; if (this.nextGaze < 0) { this.nextGaze = 0.7 + Math.random() * 2.6; const w = want ? 0.1 : 0.34; this.gazeT = [(Math.random() * 2 - 1) * w, (Math.random() * 2 - 1) * w * 0.55]; } const kg = snap ? 1 : 1 - Math.exp(-26 * dt); this.gaze[0] += (tx + this.gazeT[0] - this.gaze[0]) * kg; this.gaze[1] += (ty + this.gazeT[1] - this.gaze[1]) * kg;
    const bn = this.bones; for (let i = 0; i < J; i++) bn[i].quaternion.set(...Q[i]); const r0 = this.rest[0]; bn[0].position.set(r0[0] + this.hip[0], r0[1] + this.hip[1], r0[2] + this.hip[2]); for (const [k, a] of [[0, B.foreL], [1, B.foreR]]) for (const i of [a, a + 1]) bn[i].position.set(this.off[i][0], this.off[i][1] * this.st[k], this.off[i][2]);
    if (dt) { const d = Math.min(dt, 0.033); this.sqv += (-this.sq * 260 - this.sqv * 15) * d; this.sq += this.sqv * d; } const sq = clamp(this.sq, -0.3, 0.3); this.body.scale.set(S * (1 - sq * 0.5), S * (1 + sq), S * (1 - sq * 0.5)); this.body.position.y = this.lift + this.rise;
    this.hairStep(dt, Q, yaw, snap); this.faceStep(dt, E, snap);
  }
  /** Each lock hangs from its root like a damped pendulum in world space, then is limited so it stays off the face. */
  hairStep(dt, Q, yaw, snap) {
    const F = this.F, S = F.scale, r = this.rest, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; let p = add(r[0], this.hip), q = Q[0]; for (let i = 1; i <= 4; i++) { p = add(p, qrot(q, sub(r[i], r[i - 1]))); q = qmul(q, Q[i]); }
    const Y = qeul(0, yaw, 0), W = qmul(Y, q), gp = this.group.position, c0 = qrot(Y, [p[0] * S, p[1] * S + this.lift + this.rise, p[2] * S]), ctr = add(c0, qrot(W, [0, (F.hc - F.headY) * S, 0])); this.hw = { p: ctr, q: W }; const inv = qinv(W), base = [c0[0] + gp.x, c0[1] + gp.y, c0[2] + gp.z], n = dt > 0.022 ? 2 : 1, h = dt / n, [K, D, G] = this.feel, wn = this.wind; let q1 = null, q2 = null;
    for (const b of this.locks) {
      const i = B[b], top = b === 'hT', ear = b[0] === 'e', L = (ear ? 0.1 : 0.26) * S, lim = LIM[b], kk = ear ? 120 : b === 't2' || b === 'u2' ? K * 0.7 : K, dd = ear ? 5 : D, gg = ear ? 1 : top ? 0 : G, up = top ? 1 : -1; let piv = r[i]; const lo = sub(piv, r[4]), pw = add(base, qrot(W, lo), S), dn = qrot(W, [0, up, 0]), T = [0, 1, 2].map(j => pw[j] + L * lerp(dn[j], j === 1 ? -1 : 0, gg)); let s = this.bob[b];
      if (!s || snap || Math.hypot(...sub(T, s.p)) > 1.2) s = this.bob[b] = { p: T.slice(), v: [0, 0, 0], T: T.slice() }; if (dt > 0) { const tv = [0, 1, 2].map(j => clamp((T[j] - s.T[j]) / dt, -6, 6)), ph = i * 1.7, wx = wn * (0.5 + 0.5 * Math.sin(this.t * 1.3 + ph)) * (0.6 + 0.4 * Math.sin(this.t * 2.9 + ph)); for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) { const goal = lerp(s.T[j], T[j], (k + 1) / n); s.v[j] += ((goal - s.p[j]) * kk - (s.v[j] - tv[j] * 0.45) * dd + (j === 0 ? wx : j === 2 ? wx * 0.5 : 0)) * h; s.p[j] += s.v[j] * h; } } s.T = T;
      const d = qrot(inv, sub(s.p, pw)), x = soft(Math.atan2(-d[2] * -up, d[1] * up), -lim[0], lim[1]), z = soft(Math.atan2(d[0] * -up, d[1] * up), -lim[2], lim[3]), e = qeul(x, 0, z); let out = e; if (b === 't1') q1 = e; if (b === 'u1') q2 = e; if (b === 't2' && q1) out = qmul(qinv(q1), e); if (b === 'u2' && q2) out = qmul(qinv(q2), e); this.bones[i].quaternion.set(...out);
    }
  }
  /** The face: one controller decides, then the skin and everything drawn on it move by the same amounts. */
  faceStep(dt, E, snap) {
    const X = this.X.step(dt, this.gaze, snap), u = this.F.hs, b = this.bones, o = this.off; this.R = X; this.since += dt;
    // small bones that carry beards, piercings and jewellery
    b[B.jaw].position.set(o[B.jaw][0], o[B.jaw][1] - JAW * X.jaw * u, o[B.jaw][2] - 0.004 * X.jaw * u); for (const [n, s] of [['L', 1], ['R', -1]]) { const i = B['brow' + n]; b[i].position.set(o[i][0] - s * X.bs * 0.012 * u, o[i][1] + (X['br' + n] * 0.033 - X.bs * 0.006) * u, o[i][2]); b[i].quaternion.set(...qeul(0, 0, -s * X['ba' + n] * 0.3)); } b[B.noseT].position.set(o[B.noseT][0], o[B.noseT][1] + X.nose * 0.008 * u, o[B.noseT][2]);
    if (!snap && (!this.visible || this.since < this.faceGap)) return; this.since = 0;
    const M = this.M, w = skinWeights(X); let ch = 0; for (let i = 0; i < 7; i++) ch = Math.max(ch, Math.abs(w[i] - M.w[i]));
    if (ch > 0.006) { const pa = this.mHead.geometry.attributes.position, na = this.mHead.geometry.attributes.normal, P = pa.array, N = na.array; for (let i = 0; i < 7; i++) if (M.w[i]) for (const v of M.morphs[i].id) for (let q = v * 3, e = q + 3; q < e; q++) { P[q] = M.P0[q]; N[q] = M.N0[q]; } for (let i = 0; i < 7; i++) { const k = (M.w[i] = Math.abs(w[i]) < 0.004 ? 0 : w[i]); if (!k) continue; const { id, dp, dn } = M.morphs[i]; for (let j = 0, r = 0; j < id.length; j++) { let v = id[j] * 3; for (let q = 0; q < 3; q++, v++, r++) { P[v] += dp[r] * k; N[v] += dn[r] * k; } } } pa.needsUpdate = na.needsUpdate = true; }
    // brows show faintly through a fringe, but never through a hand held up to the face
    { const h = this.hw, gp = this.group.position, S = u * this.F.scale, v = h && qrot(h.q, [0, (this.HD.eyeY + 0.06) * S, 0.24 * S]), near = i => { const e = this.bones[i].matrixWorld.elements; return Math.hypot(e[12] - gp.x - h.p[0] - v[0], e[13] - gp.y - h.p[1] - v[1], e[14] - gp.z - h.p[2] - v[2]) < 0.22; }; this.mug.hands = !!h && (near(B.handL) || near(B.handR)); }
    this.mug.update(X, this.t, this.faceGap < 0.06);
  }
}
