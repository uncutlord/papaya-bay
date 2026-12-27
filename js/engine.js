// The stage manager. One loop drives whichever set is on: photo studio, test room or island.
import * as THREE from 'three';
import gsap from 'gsap';
import { Avatar } from './avatar.js';
import { Studio, Rig } from './studio.js';
import { Island, PLACES } from './island.js';
import { Life } from './life.js';
import { Fx } from './fx.js';
import { thumbs } from './thumbs.js';
import { get, set, listen, crowd, homeOf, keepHome } from './store.js';
import { baseLook } from './looks.js';
import { music } from './music.js';
import { on } from './bus.js';
import { TABS } from './menu.js';
import { babble } from './sound.js';
import { clamp } from './geo.js';
import { PLAIN } from './toon.js';
import { Stage } from './stage.js';
import { Ghosts } from './ghosts.js';
import { AREAS } from './places.js';
import { Cams } from './cams.js';
import { Tape } from './tape.js';
import { Days } from './routine.js';

const wait = () => new Promise(r => setTimeout(r, 0)), pick = a => a[Math.random() * a.length | 0];
/** Screens with the villa at sunset behind them and everybody round the fire. */
export const FRONT = new Set(['home', 'games', 'cast', 'people']), ISLAND = new Set([...FRONT, 'villa', 'show']);
const moodAt = m => (m < 360 || m >= 1290 ? 'night' : m < 720 ? 'morning' : m < 1050 ? 'afternoon' : 'evening');
export const EYEWORK = new Set(['eyes', 'brows', 'lashes', 'liner', 'shadow']);
/** Camera framings around one contestant: [centre height, metres shown, angle]. */
const SHOTS = { head: a => [a.F.hc - 0.02, 1.13 * a.F.hs], hair: a => [a.F.hc - 0.03 + (a.look?.acc.head.s ? 0.05 : 0), (a.look?.acc.head.s ? 1.42 : 1.3) * a.F.hs, 0.55], eyes: a => [a.F.hc + a.HD.eyeY * a.F.hs, 0.64 * a.F.hs, 0.12], nose: a => [a.F.hc + a.HD.noseY * a.F.hs, 0.62 * a.F.hs, 0.6], mouth: a => [a.F.hc + a.HD.mouthY * a.F.hs, 0.62 * a.F.hs, 0.12], jaw: a => [a.F.hc - 0.12 * a.F.hs, 0.84 * a.F.hs, 0.4], ear: a => [a.F.hc - 0.04 * a.F.hs, 0.8 * a.F.hs, 1.0], neck: a => [a.F.sh + 0.03, 0.62, 0.15], body: a => [a.height / a.F.scale * 0.5, a.height / a.F.scale * 1.14, 0.25], full: a => [a.height / a.F.scale * 0.5, a.height / a.F.scale * 1.14, 0.25], legs: a => [a.F.hip * 0.66, 0.72, 0.35], rear: a => [a.height / a.F.scale * 0.5, a.height / a.F.scale * 1.14, 2.5], feet: a => [0.12, 0.46, 0.6], emote: a => [a.height / a.F.scale * 0.6, a.height / a.F.scale * 0.9, 0.15] };

/** The whole island at once: [x, y, z, metres across]. */
const MAP = [0, 0, 8, 104];

class Engine {
  constructor() { this.root = new THREE.Group(); this.rig = new Rig(); this.free = null; this.t = 0; this.cost = 0; this.cast = []; this.err = null; this.v = new THREE.Vector3(); this.finger = null; this.small = false; }
  /** Build everything in small steps so the page keeps breathing. */
  async prepare(small) {
    this.small = small; const people = crowd().slice(0, 12), step = async (n, k) => { set({ note: n, progress: k }); await wait(); }; await step('Setting up the studio', 0.04); this.studio = new Studio(); if (small) this.studio.key.shadow.mapSize.set(1024, 1024); this.root.add(this.studio.root); this.fx = new Fx(); this.root.add(this.fx.mesh); this.ed = new Avatar(people[0]?.look || baseLook(), 'day', { face: small ? 768 : 1024, q: 1, cloth: small ? 1024 : 2048 }); this.studio.root.add(this.ed.group);
    await step('Filling the pool', 0.12); this.island = new Island(small); this.root.add(this.island.root); this.life = new Life(this.island, people, { small, slot: 'night' }); this.life.fx = this.fx; this.days = this.life.mind = new Days(this.life); this.days.save = () => keepHome(this.days.H?.s); this.cams = new Cams(this); this.tape = new Tape(this); this.life.heard = (r, [e, k]) => { const s = get(); if (this.stage && !this.stage.roam || FRONT.has(s.screen)) return; const d = r.pos.distanceTo(this.v); music.feel(e, k, s.follow === r.p.id ? 1 : s.follow ? (d < 2.2 ? 0.7 : 0) : d < 5 ? 0.62 : 0); }; this.island.root.add(this.life.root); for (let i = 0; i < people.length; i++) { await step('Doing hair: ' + (people[i].name.split(' ')[0] || 'someone new'), 0.22 + 0.72 * i / people.length); this.life.add(people[i]); }
    this.mode = null; this.tour = 0; this.bind(); set({ progress: 1, note: '', ready: true });
  }
  bind() {
    on('edited', p => this.react(p)); on('saved', () => { this.ed.play('joy', 1.6); this.ed.flash({ jaw: 0.7, mL: 1, mR: 1 }, 1.4); this.fx.emit('confetti', this.at(0.3), { n: 34, rise: 1.6, fall: 1.5, burst: 0.9, size: 0.055, life: 2.4, spread: 0.3 }); }); on('say', s => this.ed.say(s)); on('view', () => (this.shot = null)); on('test', k => this.test(k)); on('go', p => this.goTo(p)); on('mark', ([k, o]) => this.fx.emit(k, this.at(0.35), o));
    let cast = crowd(); this.life.sync(cast); listen(() => { const c = crowd(); if (c !== cast) { cast = c; this.life.sync(c); } });
  }
  /** A season takes over the island. */
  open() { this.close(); this.life.together = false; this.stage = new Stage(this); return this.stage; }
  close() { const s = this.stage; this.stage = null; s?.stop(); }
  /** While a scene plays the camera belongs to the director. */
  get locked() { return get().screen === 'show' && !!this.stage && !this.stage.roam; }
  /** How fast time runs on the island: 0 holds it still. */
  get pace() { const s = get(); if (FRONT.has(s.screen) || this.locked) return 1; const v = s.speed ?? 1; return v === 1 && s.screen === 'villa' && this.days.still ? 7 : v === 1 && s.prefs.skim && this.cams.quiet ? 4 : v; }
  /** In the everyday villa three minutes go by every two seconds, and the light goes with it. */
  hours(dt, s) { if (this.mins === undefined || Math.floor(this.mins) !== s.clock) { this.mins = s.clock; this.tape.clear(); if (s.notice) set({ notice: null }); } const was = s.clock; this.mins = (this.mins + dt * 1.5) % 1440; this.life.clock = this.mins; const now = Math.floor(this.mins); if (now === was) return; const m = moodAt(now); if (m !== moodAt(was) && m !== s.mood) { set({ clock: now, mood: m }); music.mood(m); } else set({ clock: now }); }
  /** One finger on the picture, in radians. */
  drag(dx, dy) { this.cams.turn(dx, dy) || this.rig.drag(dx, dy); }
  /** Free time: look around from wherever somebody is standing. */
  roam(r, place) { const near = r && !r.off; this.goTo(place || (near ? this.life.whereabouts(r) : this.life.busiest())); if (near && !place) this.rig.to({ x: this.want.at[0] * 0.4 + r.pos.x * 0.6, z: this.want.at[2] * 0.4 + r.pos.z * 0.6 }); }
  /** An angle on somebody with no parasol, roof, wall or other person in the way. */
  angle(p, yaw, pol, h) { return this.cams.angle(p, yaw, pol, h); }
  at(dy = 0) { return this.ed.face(this.v, dy).clone(); }
  /** They notice every change you make. */
  react(p) {
    const a = this.ed, now = this.t; if (get().screen !== 'create' || get().tab === 'feel' || now - (this.last || 0) < 0.5) return; this.last = now; const is = (...k) => k.some(x => p.startsWith(x));
    if (is('hair')) a.shake(0.8).flash({ lidL: 0.3, lidR: 0.3, mL: 0.7, mR: 0.7 }, 0.8); else if (is('beard', 'details.stubble')) a.play('think', 1.7); else if (is('mouth', 'makeup.lip', 'makeup.gloss')) a.flash({ pout: 0.75, mw: -0.3 }, 0.9); else if (is('eyes', 'makeup.lash', 'makeup.liner', 'makeup.shadow', 'makeup.lid', 'makeup.lens')) a.blink(); else if (is('brows')) a.flash({ brL: 0.8, brR: 0.8 }, 0.8); else if (is('nose')) a.flash({ nose: 1 }, 0.7); else if (is('acc.glasses')) a.nod(0.6).flash({ brL: 0.5, brR: 0.5, mL: 0.8, mR: 0.6 }, 0.9); else if (is('acc')) a.shake(0.4); else if (is('fits.')) { this.spin(); a.flash({ mL: 0.8, mR: 0.8 }, 1); } else if (is('fits', 'body')) a.boing(0.7); else if (is('idle')) { a.act = null; } else if (is('walk')) this.stroll = 5; else if (is('random')) { a.boing(1.3); a.play('joy', 1.1); this.fx.emit('spark', this.at(0.2), { n: 9, burst: 1.1, rise: 0.7, spread: 0.35, size: 0.12, life: 1 }); }
  }
  /** A shader was refused by this device: redraw everything without the painted extras. */
  plainLook() { if (PLAIN.on) return; PLAIN.on = true; for (const r of [this.root, thumbs.scene]) r?.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
  spin() { const g = this.ed.group; gsap.killTweensOf(g.rotation); gsap.to(g.rotation, { y: g.rotation.y + Math.PI * 2, duration: 0.95, ease: 'power2.inOut', onComplete: () => { g.rotation.y = 0; } }); }
  test(k) { const a = this.ed, s = get(), e = n => { set({ emo: { ...s.emo, name: n, k: 1, manual: {} } }); }; ({ blink: () => a.blink(), wink: () => a.wink(pick(['L', 'R'])), talk: () => { a.say(2.6); a.play('talk', 2.6); for (let i = 0; i < 14; i++) setTimeout(() => babble(s.draft?.voice ?? 0.5), i * 175); }, smile: () => e('Happy'), angry: () => e('Angry'), nod: () => a.nod(1.4), shake: () => a.shake(1), track: () => set({ track: !s.track }) })[k]?.(); }
  /** Apply the draft. Heavy rebuilds are spaced out by what they cost on this device. */
  wear(look, slot, person) { const now = performance.now(); if (look === this.worn && slot === this.wornSlot) return; if (now - (this.wornAt || 0) < Math.min(260, this.cost * 1.4)) return; const t = performance.now(); this.ed.set(look, slot); this.cost = performance.now() - t; this.worn = look; this.wornSlot = slot; this.wornAt = performance.now(); if (person) this.edPerson = person; }
  frame(dt, gl, scene, cam, W, H) {
    let s = get(); if (!s.ready) return; dt = Math.min(dt, 0.08); this.t += dt; const m = ISLAND.has(s.screen) ? 'island' : 'studio', rect = this.free || { x: 0, y: 0, w: W, h: H }; if (m !== this.mode) { this.mode = m; this.studio.root.visible = m === 'studio'; this.island.root.visible = m === 'island'; scene.fog = m === 'island' ? this.island.fog : null; this.shot = null; this.fx.list.length = 0; this.fresh = true; }
    this.cams.twin = null; if (s.screen !== this.screen) { this.screen = s.screen; this.enter(s); this.shot = null; s = get(); }
    if (s.screen !== 'hair') { this.studio.yaw = this.studio.tone = undefined; this.studio.gain = 1; if (this.copies) this.copies.root.visible = this.sheet.visible = false; this.ed.group.visible = true; } if (m === 'studio') s.screen === 'hair' ? this.salon(dt, s, cam, W, H, rect) : s.screen === 'test' ? this.lab(dt, s, cam, W, H, rect) : this.create(dt, s, cam, W, H, rect); else { if (!this.rig.held) this.island.grow(this.small ? 5 : 7); this.stage?.clock(dt); this.rig.fly = !this.locked; this.island.close = this.locked ? 1 : 0.6; if (this.locked) { if (this.days.H) this.days.close(); if (this.tape.on) this.tape.close(); if (this.cams.mode) this.cams.swap(''); this.stage.frame(dt, cam, W, H, rect); } else this.villa(dt, s, cam, W, H, rect); } this.cams.second(gl, scene, W, H); if (m === 'island' && !FRONT.has(s.screen) && !this.tape.on) { this.tape.rec(); this.every?.(); } this.fx.update(m !== 'island' ? dt : this.tape.on ? (this.tape.play ? dt * (s.speed || 1) : 0) : dt * this.pace); this.fresh = false; if (!this.rig.held) thumbs.step(gl, this.small ? 14 : 9);
  }
  enter(s) { const left = this.days.close(); if (left) keepHome(left); this.tape.clear(); this.fresh_?.(); this.cams.swap(''); set({ map: null, cam: 'follow', speed: 1, story: null, tray: null, notice: null, lens: null }); if (s.screen === 'villa' && moodAt(s.clock) !== s.mood) set({ clock: { morning: 480, afternoon: 780, evening: 1080, night: 1320 }[s.mood] }); const a = this.ed; a.look3 = null; a.act = null; a.speed = 0; a.seated = false; a.setPose('idle'); a.manual = null; a.group.position.set(0, 0, 0); a.group.rotation.y = 0; this.mate && (this.mate.group.visible = false); this.stroll = 0; if (s.screen === 'villa') { this.life.together && (this.life.mood = s.mood); const at = get().clock; this.life.scatter(); this.life.setMood(s.mood); this.mins = at; this.life.clock = at; this.days.open(crowd(), homeOf(), get().show, at); this.island.setMood(s.mood, true); if (s.follow) this.rig.to({ h: 3.1, w: 2.2, pol: 1.22 }, true); else this.goTo(s.place && PLACES[s.place] && this.life.list.some(r => !r.off && r.at?.place === s.place) ? s.place : this.life.busiest(), true); } const front = FRONT.has(s.screen), was = this.front; this.front = front; if (front && !was) { this.life.mood = 'evening'; if (this.life.slot !== 'night') { this.life.slot = 'night'; for (const r of this.life.list) r.av.set(r.p.look, 'night'); } this.life.gather(); this.island.setMood('evening', !this.seen); this.seen = 1; this.tour = 0; } this.worn = null; this.wornAt = 0; }
  /* ---------- creator ---------- */
  create(dt, s, cam, W, H, rect) {
    const d = s.draft, a = this.ed, L = this.studio, R = this.rig; if (!d) return; let look = s.compare && s.before ? s.before : d.look;
    // working on the eyes: glasses come off, and hair is pinned back if asked
    if (EYEWORK.has(s.sub) && s.tab !== 'feel' && (look.acc.glasses.s || s.pinned)) { if (this.pinOf !== look || this.pinHow !== s.pinned) { this.pinOf = look; this.pinHow = s.pinned; this.pinLook = { ...look, acc: { ...look.acc, glasses: { ...look.acc.glasses, s: 0 }, ...(s.pinned ? { head: { ...look.acc.head, s: 0 } } : {}) }, ...(s.pinned ? { hair: { ...look.hair, style: 'feathered', front: { s: '', c: null }, sides: { s: '', c: null }, rear: { s: '', c: null } } } : {}) }; } look = this.pinLook; } this.wear(look, s.slot, d); const feel = s.tab === 'feel'; if (feel) { a.feel_(s.emo.name, s.emo.k); a.manual = Object.keys(s.emo.manual).length ? s.emo.manual : null; } else { a.manual = null; a.feel_('Happy', 0.35); }
    R.fov = 24; R.lim = { pol: [0.5, 1.68], zoom: [0.42, 1.7] }; R.far = 60; R.floor = 0.03; R.rate = 7; const T = TABS.find(t => t.id === s.tab), U = T?.subs.find(u => u.id === s.sub) || T?.subs[0], v = s.view === 'auto' ? U?.view || 'body' : s.view, key = v + (s.view === 'auto' ? '' : '!'); if (this.shot !== key) { const first = !this.shot || this.fresh; this.shot = key; const [y, h, az] = (SHOTS[v] || SHOTS.body)(a), S = a.F.scale; R.to({ x: 0, y: y * S, z: 0, h: h * S, w: h * S * 0.74, pol: 1.47, ...(az !== undefined || first ? { az: az ?? 0.2 } : {}) }, first); }
    // eyes follow the camera, or a finger while testing
    const eye = (this.eye ??= new THREE.Vector3()); if (s.track && this.finger) { const y = a.face(this.v).y; eye.set((this.finger[0] - rect.x - rect.w / 2) / rect.w * 2.2, y - (this.finger[1] - rect.y - rect.h / 2) / rect.h * 1.6, 1.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), R.a.az); } else eye.copy(cam.position); const turned = Math.abs(Math.atan2(Math.sin(R.a.az), Math.cos(R.a.az))) > 1.35; a.look3 = turned && !s.track ? null : eye;
    if (this.stroll > 0) { this.stroll -= dt; a.speed += ((this.stroll > 0.4 ? 0.85 : 0) - a.speed) * Math.min(1, dt * 6); } else if (a.speed) a.speed = Math.max(0, a.speed - dt * 3); a.wind = 0; a.update(dt); R.update(dt, cam, W, H, rect); L.set(s.light); L.pod.visible = true; L.update(dt, { cx: R.sx, cy: R.sy + 0.02, aspect: W / H, r: 0.8 * rect.h / H });
  }
  /* ---------- hair room ---------- */
  salon(dt, s, cam, W, H, rect) {
    const r = s.room, a = this.ed, R = this.rig, S = this.studio, mv = r.move; this.wear(r.look, 'day', null); a.manual = null; a.feel_('Neutral', 1); if (this.mvOf !== r.since) { this.mvOf = r.since; this.lt = 0; this.beat = 0; } this.lt += dt; this.beat -= dt;
    a.speed = mv === 'walk' ? 0.9 : mv === 'run' ? 2.2 : 0; if (!a.speed && a.pose !== 'stand') a.setPose('stand'); if (this.beat <= 0) { if (mv === 'nod') a.nod(1.5); if (mv === 'shake') a.shake(1.3); this.beat = 1.15; } a.group.position.y = mv === 'hop' ? Math.abs(Math.sin(this.lt * 5.6)) * 0.2 : 0; a.wind = mv === 'wind' ? 18 : 0;
    const eye = (this.eye ??= new THREE.Vector3()); if (mv === 'look') { const y = a.F.hc * a.F.scale, q = Math.sin(this.lt * 1.1) * 1.5; eye.set(Math.sin(q) * 3, y + Math.sin(this.lt * 0.7) * 0.9, Math.cos(q) * 3); a.look3 = eye; } else a.look3 = null; a.update(dt);
    const four = r.four, hc = a.F.hc * a.F.scale, wide = rect.w > rect.h * 1.25, u = 0.92 * a.F.scale * (a.F.hs / 0.97), key = r.view + four + r.at + wide; if (this.shot !== key) { const f = !this.shot; this.shot = key; const az = { front: 0, three: 0.78, side: Math.PI / 2, back: Math.PI }[r.view]; R.to(four ? { x: 0, y: hc - (wide ? 0 : u / 2), z: 0, h: wide ? u * 1.05 : u * 2.05, w: wide ? u * 4 : u * 2, pol: 1.5, az: 0 } : { x: 0, y: hc - 0.05, z: 0, h: 1.12 * a.F.hs * a.F.scale, w: 0.92 * a.F.hs * a.F.scale, pol: 1.5, az }, f); }
    this.copies ??= (g => { S.root.add(g.root); return g; })(new Ghosts(4)); this.copies.root.visible = four; a.group.visible = !four; this.sheet ??= (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), new THREE.ShaderMaterial({ toneMapped: false, uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4( c, 1.0 );\n#include <colorspace_fragment>\n}' })); S.root.add(m); return m; })(); this.sheet.visible = four && !wide; if (this.sheet.visible) { this.sheet.material.uniforms.c.value.set(r.tone); this.sheet.position.set(0, hc - u * 0.47 - 2, 0.8); } if (four) { this.copies.sync(a); [0, 0.78, Math.PI / 2, Math.PI].forEach((y, i) => { const g = this.copies.list[i].g; g.position.set(wide ? (i - 1.5) * u : (i % 2 - 0.5) * u, wide ? 0 : i < 2 ? 0 : -u, wide || i < 2 ? 0 : 1.6); g.rotation.y = -y + R.a.az; }); }
    R.fov = 24; R.lim = { pol: [0.4, 2.0], zoom: [0.3, 1.8] }; R.far = 60; R.floor = undefined; R.rate = 7; if (four) { const az = R.a.az, bz = R.b.az; R.a.az = R.b.az = 0; R.update(dt, cam, W, H, rect); R.a.az = az + (bz - az) * Math.min(1, dt * 7); R.b.az = bz; } else R.update(dt, cam, W, H, rect); S.set(r.light || 'neutral'); S.yaw = r.yaw - 0.35 + (four ? 0 : R.a.az); S.gain = r.gain; S.tone = r.tone; S.pod.visible = false; S.update(dt, { cx: 9, cy: 9, aspect: W / H, r: 0.1, wide: true, focus: { x: 0, y: hc - (four && !wide ? u / 2 : 0), z: 0 } });
  }
  /* ---------- test room ---------- */
  lab(dt, s, cam, W, H, rect) {
    const T = s.test, L = s.people, p = L.find(c => c.id === T.who) || L[0], a = this.ed, g = a.group, R = this.rig, pair = ['chat', 'flirt', 'row'].includes(T.scene), roam = T.scene === 'solo' && (T.act === 'walk' || T.act === 'run'); if (!p) return; this.wear(p.look, T.slot || 'day', p); if (this.scene !== T.scene + T.act + p.id) { this.scene = T.scene + T.act + p.id; a.act = null; a.speed = 0; this.lt = 0; this.beat = 0; if (!roam) { g.position.set(pair ? -0.52 : 0, 0, 0); g.rotation.y = pair ? Math.PI / 2 : 0; } else if (Math.hypot(g.position.x, g.position.z) < 0.9) { g.position.set(1.25, 0, 0); g.rotation.y = 0; this.ang = 0; } } this.lt += dt; a.manual = Object.keys(s.emo.manual).length ? s.emo.manual : null;
    if (pair) this.duet(dt, s, T, p); else { if (this.mate) this.mate.group.visible = false; a.feel_(s.emo.name, s.emo.k); if (roam) { const v = T.act === 'run' ? Math.max(1.9, T.speed * 2.2) : T.speed; this.ang = (this.ang || 0) - v * dt / 1.25; g.position.set(Math.cos(this.ang) * 1.25, 0, Math.sin(this.ang) * 1.25); g.rotation.y = -this.ang + Math.PI; a.speed = v; } else { a.speed = 0; if (T.scene === 'hair') this.shampoo(dt, a, g); else if (a.pose !== T.act) a.setPose(T.act === 'walk' || T.act === 'run' ? 'idle' : T.act, 0.3); a.seated = false; } }
    a.wind = T.wind ? 14 : 0; const sit = ['sit', 'sitTalk', 'sitLaugh', 'cuddle', 'lounge', 'sleep', 'ring'].includes(a.pose); if (!s.spinHold && T.spin) { R.b.az += dt * 0.55; } const eye = (this.eye ??= new THREE.Vector3()).copy(cam.position); if (!pair) a.look3 = roam || Math.abs(Math.atan2(Math.sin(R.a.az - g.rotation.y), Math.cos(R.a.az - g.rotation.y))) > 1.3 ? null : eye; a.update(dt); R.fov = 24; R.lim = { pol: [0.35, 1.6], zoom: [0.3, 1.6] }; R.far = 60; R.floor = 0.05; R.rate = 6; const key = T.scene + (roam ? 'r' : '') + (s.view === 'head' ? 'h' : s.view === 'hair' ? 'k' : '') + sit; if (this.shot !== key) { const f = !this.shot; this.shot = key; const S = a.F.scale, close = s.view === 'head' || s.view === 'hair'; R.to({ x: 0, y: close ? a.F.hc * S : 0.74, z: 0, h: close ? 1.35 * a.F.hs * S : roam ? 3.0 : 1.95, w: close ? 0.9 : roam ? 3.1 : pair ? 2.0 : 1.2, pol: roam ? 1.2 : 1.42, ...(f ? { az: 0.3 } : {}) }, f); }
    if (roam && s.view !== 'auto') { R.b.x = g.position.x; R.b.z = g.position.z; } R.update(dt, cam, W, H, rect); this.studio.set(s.testLight || 'neutral'); this.studio.update(dt, { cx: R.sx, cy: R.sy, aspect: W / H, r: 0.8 * rect.h / H, wide: true });
  }
  /** Hair physics routine: shake, hop, whirl, gust, rest. */
  shampoo(dt, a, g) { const c = this.lt % 9; const b = c < 1.4 ? 1 : c < 3 ? 2 : c < 4.6 ? 3 : c < 7 ? 4 : 5; if (b !== this.beat) { this.beat = b; if (b === 1) a.shake(1.2); if (b === 4) this.gust = 2.4; } if (a.pose !== 'stand') a.setPose('stand'); g.position.y = b === 2 ? Math.abs(Math.sin((c - 1.4) * 5.9)) * 0.22 : 0; if (b === 3) g.rotation.y += dt * 7.5 * Math.sin(Math.min(1, (c - 3) / 1.6) * Math.PI); else if (b === 5 || b === 1) g.rotation.y += Math.atan2(Math.sin(-g.rotation.y), Math.cos(-g.rotation.y)) * Math.min(1, dt * 5); this.gust = Math.max(0, (this.gust || 0) - dt); if (this.gust > 0) a.wind = 24; }
  duet(dt, s, T, p) {
    const L = s.people, q = L.find(c => c.id === T.mate && c.id !== p.id) || L.find(c => c.id !== p.id); if (!q) return; if (!this.mate) { this.mate = new Avatar(q.look, 'day', { face: this.small ? 512 : 768, q: 0.9, cloth: 1024 }); this.studio.root.add(this.mate.group); this.mateId = q.id; this.mateLook = q.look; } const m = this.mate, a = this.ed; if (this.mateLook !== q.look) { m.set(q.look, 'day'); this.mateLook = q.look; } m.group.visible = true; m.group.position.set(0.52, 0, 0); m.group.rotation.y = -Math.PI / 2; a.look3 = m.face((this.e1 ??= new THREE.Vector3())); m.look3 = a.face((this.e2 ??= new THREE.Vector3()));
    this.beat -= dt; if (this.beat <= 0) { this.turn = !this.turn; this.beat = 2.6; const [x, y, px] = this.turn ? [a, m, p] : [m, a, q], S = { chat: [['Happy', 'Excited', 'Confused', 'Sarcastic'], ['Happy', 'Extremely happy', 'Neutral', 'Confused'], 'talk', ['laugh', 'note', 'what']], flirt: [['Flirty', 'Confident', 'Shy'], ['Shy', 'In love', 'Embarrassed'], pick(['talk', 'blowkiss', 'flirt']), ['heart', 'lips', 'spark']], row: [['Angry', 'Furious', 'Betrayed'], ['Annoyed', 'Sarcastic', 'Angry'], 'argue', ['anger', 'shock']] }[T.scene]; x.feel_(pick(S[0]), s.emo.k); y.feel_(pick(S[1]), s.emo.k); x.say(2); x.play(S[2], 2.6); y.play(T.scene === 'row' ? 'crossed' : 'listen', 2.6); for (let i = 0; i < 9; i++) setTimeout(() => babble(px.voice, T.scene === 'row' ? 0.5 : 0), i * 200); this.fx.emit(pick(S[3]), x.face(new THREE.Vector3(), 0.5), { n: T.scene === 'flirt' ? 3 : 1, size: 0.16, rise: 0.3 }); } m.wind = a.wind; m.update(dt);
  }
  /* ---------- island ---------- */
  goTo(name, snap) { const P = PLACES[name]; if (!P) return; if (P.site) this.island.need(P.site); music.place(name); const c = get().cam; set({ place: name, follow: null, map: null, story: null, cam: c === 'walk' || c === 'free' ? c : 'follow' }); this.want = P; if (c === 'walk') return void this.cams.visit(P); const [az, pol, d] = P.cam, h = 2 * d * Math.tan(19 * Math.PI / 180); this.rig.to({ x: P.at[0], y: P.at[1], z: P.at[2], az, pol, h, w: h * 0.86 }, snap); }
  villa(dt, s, cam, W, H, rect) {
    const R = this.rig, home = FRONT.has(s.screen); if (home) { if (s.screen === 'home' && rect.w > W * 0.8) rect = { x: 0, y: Math.min(rect.y, H * 0.17), w: W, h: Math.max(rect.h, H * 0.46) }; } else if (H < 520 && rect.w > W * 0.8) rect = { ...rect, h: Math.max(rect.h, H * 0.64) }; R.fov = 34; R.far = 900; R.floor = 0.25; R.lim = { pol: [0.45, 1.42], zoom: [0.35, 1.5] }; R.rate = home ? 1.1 : 3.4; if (s.screen === 'show' && !this.stage) return; if (s.screen === 'show' && this.season_?.()) this.days.sit(this.season_()); if (this.island.mood !== s.mood && !home) { this.island.setMood(s.mood); this.life.setMood(s.mood); } if (s.map && !home) return this.chart(dt, s, cam, W, H, rect); if (this.shot?.map) { this.shot = null; if (!s.follow && this.want) this.goTo(s.place && PLACES[s.place] ? s.place : 'pool'); }
    if (home) { if (!this.tour) { this.tour = 1; R.to({ x: 10.6, y: 0.95, z: 2.7, az: -0.5, pol: 1.16, h: 4.6, w: 4.7 }, true); } R.b.az = -0.12 + Math.sin(this.t * 0.07 - 1.2) * 0.42; }
    if (home) return this.watch(dt, cam, W, H, rect, 0.62, this.small ? 11 : 14);
    if (s.screen === 'villa' && !this.tape.on) this.hours(dt * this.pace, s);
    const f = s.follow && this.life.list.find(r => r.p.id === s.follow && (!r.off || this.tape.on)) || null; if (f && (this.pw = (this.pw || 0) - dt) < 0) { this.pw = 0.7; const w = this.life.whereabouts(f); if (w !== s.place) { set({ place: w }); music.place(w); } }
    this.watch(dt, cam, W, H, rect, 0.62, this.small ? 11 : 14, () => this.cams.frame(dt, s, cam, W, H, rect, f));
  }
  /** Move everybody, aim the camera and draw only what it can see. aim: places the camera, and returns true when it has set this.v too. */
  watch(dt, cam, W, H, rect, k, far, aim) { const R = this.rig, c = this.v, q = dt * this.pace; this.life.az = R.a.az; this.life.eye = get().follow; this.island.high = clamp(((R.d || 10) - 52) / 34); this.life.root.visible = this.island.high < 0.9; const T = this.tape, back = T.on, sp = back ? (T.play && !T.held ? dt * (get().speed || 1) : 0) : q; back ? T.step(dt, get().speed || 1) : this.life.update(q, c); if (!aim) R.update(dt, cam, W, H, rect); if (!aim?.()) c.set(R.a.x, R.a.y, R.a.z); this.island.part(cam, c); this.island.update(sp, c, clamp(R.d * k, 5, far)); if (back) T.after(); }
  /** The map: the island from above. s.map is 'all' or the part that is being looked at. */
  chart(dt, s, cam, W, H, rect) {
    const R = this.rig, A = AREAS.find(a => a.id === s.map); R.fov = 30; R.far = 1600; R.floor = 8; R.lim = { pol: [0.25, 1.05], zoom: [0.3, 1.35] }; R.rate = 3.2; if (this.shot?.map !== s.map) { this.shot = { map: s.map }; const [x, y, z, h] = A ? A.see : MAP; R.to({ x, y, z, az: 0, pol: A ? 0.72 : rect.h > rect.w ? 0.36 : 0.62, h: A ? h * 0.72 : MAP[3] * 0.62, w: A ? h * 0.92 : MAP[3] }); } this.watch(dt, cam, W, H, rect, 0.5, this.small ? 16 : 24);
  }
  /** Drag the map about. */
  pan(dx, dy) { if (!get().map) return this.cams.pan(dx, dy); const f = this.free; this.rig.slide(dx, dy, f?.h || innerHeight, [-60, -24, 60, 40]); }
  /** Who is under a tap at x, y in pixels? */
  pick(x, y, cam, W, H) { const o = this.cams.twin && get().duo; if (o) { const id = (o.flat ? x : y) < o.cut ? o.a : o.b; return this.life.list.find(r => r.p.id === id) || null; } let best = null, bd = 52; for (const r of this.life.list) { const p = r.av.face(new THREE.Vector3()).project(cam); if (p.z > 1) continue; const d = Math.hypot((p.x + 1) / 2 * W - x, (1 - p.y) / 2 * H - y); if (d < bd) { bd = d; best = r; } } return best; }
  /** Screen position above someone's head, or null if out of sight. */
  above(id, cam, W, H) { const r = this.life?.list.find(q => q.p.id === id); if (!r) return null; const o = this.cams.twin && get().duo; if (o) return id === o.a || id === o.b ? this.cams.over_(r, id === o.b, cam, W, H) : null; const p = r.av.face(new THREE.Vector3(), 0.5).project(cam); return p.z > 1 ? null : [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
}
export const engine = new Engine();
export { PLACES };
