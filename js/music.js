// The villa band. It plays the tunes in score.js on the instruments in instruments.js. The conductor tells it which tune fits what people feel
// and how intense things are; the band adds or drops players, gets brighter or darker, and changes tune on the beat.
// It only ever starts after the player has tapped something.
import { audio } from './sound.js';
import { get } from './store.js';
import { hz, PITCHED, DRUMS, HITS, RATE } from './instruments.js';
import { TUNES, BEDS, STINGS, chord, degree } from './score.js';
import { Conductor, inWords } from './conductor.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), jit = v => (Math.random() * 2 - 1) * v, LEVEL = 0.95;
/** A place: how close the sea is, and how much livelier it is than elsewhere. */
const SPOT = { beach: [1.9, 0], dock: [2.1, -0.02], pool: [1, 0.05], terrace: [0.9, 0.06], bar: [0.9, 0.08], gym: [0.7, 0.1], fire: [1, 0.03], lounge: [0.45, 0], kitchen: [0.45, 0.02], bedroom: [0.35, -0.1], dressing: [0.35, 0], shell: [0.5, -0.05], hideaway: [0.35, -0.06], blue: [0.35, -0.1], bath: [0.35, 0], balcony: [0.9, -0.02], garden: [1, 0], dining: [0.45, 0.03], games: [0.45, 0.08], snug: [0.35, -0.08], roof: [0.9, 0.06], grill: [1, 0.05], bonfire: [1.8, 0.02], sandcastle: [2, 0], hammocks: [1.8, -0.06], frame: [1.8, 0], paddle: [2.2, 0], volley: [1.7, 0.1], cart: [1.6, 0.03], shack: [1.5, 0.06], eastsun: [1.8, 0], bouncy: [2, 0.12], slide: [2, 0.12], rafts: [2.1, 0.06], marina: [2.1, -0.02], skis: [2.2, 0.12], cruiser: [2.2, 0.04] };
/** Where each chord instrument likes to sit. */
const SEAT = { uke: 67, gtr: 59, ep: 61, acc: 64, brs: 63, pizz: 64, str: 62, piano: 59, pad: 60, choir: 61, lead: 67 }, RINGS = new Set(['uke', 'gtr', 'lead', 'ep', 'piano']);
/** A tune with its text taken apart, done once. */
const ready = t => (t.P ? t : Object.assign(t, { C: t.ch.map(s => s.split(' ').map(chord)), P: t.p.map(([at, inst, how, pat, lv, oct = 0, x = {}], i) => ({ i, at, inst, how, L: Array.isArray(pat) ? pat : [pat], lv, oct, on: x.on, to: x.to })) }));
/** How many steps a note is held. */
const steps = (s, q) => { let n = 1; while (q + n < 16 && s[q + n] === '-') n++; return n; }, gap = (s, q) => { let n = 1; while (q + n < 16 && s[q + n] === '.') n++; return n; };
/** A chord with every note as close as it can be to one place, so the hands hardly move between chords. */
const hands = (c, k, seat, wide) => { const L = (c.q.length > 4 ? c.q.slice(1) : c.q).map(v => { const n = c.r + v + k + 120; return seat + ((((n - seat) % 12) + 18) % 12) - 6; }).sort((a, b) => a - b); if (wide && L.length > 2) { L[L.length - 2] -= 12; L.sort((a, b) => a - b); } return L; };
/** The notes of a chord from the bottom up, as far as anybody can reach. */
const ladder = (c, k) => { const base = 48 + (((c.r + k) % 12) + 12) % 12, S = new Set(); for (let o = 0; o < 4; o++) for (const v of c.q) S.add(v + 12 * o); if (c.q.some(v => v > 12)) S.delete(12); return [...S].sort((a, b) => a - b).map(v => base + v); };

export class Band {
  constructor() { this.c = new Conductor(); this.S = new Map(); this.B = {}; this.next = 0; this.q = 0; this.bar = 0; this.I = 0.2; this.act = new Set(); this.todo = []; this.last = {}; this.n = 0; }

  /* ---------- what the game tells the band ---------- */
  /** What is going on: a time of day, the tune of a scene with k, how much is at stake (0 to 1), or null for silence. */
  mood(n, k) { this.lock = null; if (!n) { this.c.reset(); this.live = false; return; } this.live = true; if (n in BEDS) { this.c.setBed(n, BEDS[n]); this.c.setCue(null); } else this.c.setCue(n, k); this.start(); }
  /** Somebody feels something. w: how much they matter right now. */
  feel(e, k, w) { if (!this.lock) this.c.feel(e, k, w); }
  /** One tune at one intensity until the next mood(): for listening to it. */
  only(n, I) { this.live = true; this.lock = { n, I }; this.start(); }
  /** Start a tune so that its first beat lands sec seconds from now, and keep it perfectly steady. */
  sync(n, sec) { this.live = true; this.lock = { n, I: 0.86, fix: 1 }; this.start(); const a = audio(false); if (!a || a.ac.state !== 'running') return; if (!this.vol) this.setup(a); for (const j of this.needs(n)) this.sample(...j); this.turn(n, a.ac.currentTime + sec); }
  /** Back to whatever the villa wants after only() or sync(). */
  free() { this.lock = null; }
  /** Where we are: the sea is close on the beach and far away indoors, the bar is livelier than the bedroom. */
  place(k) { const [sea, arc] = SPOT[k] || [1, 0]; this.near = sea; this.c.arc = arc; }
  start() { if (!this.timer && this.live && typeof setInterval !== 'undefined') this.timer = setInterval(() => this.tick(), 90); }
  rain(on) { this.wet = on; if (this.rg) this.rg.gain.setTargetAtTime(on ? 0.09 : 0, this.ac.currentTime, 0.6); }
  /** Somebody is talking for sec seconds: play under them. */
  talk(sec) { if (!this.vol || !this.t) return; const g = this.under.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.62, t, 0.07); g.setTargetAtTime(1, t + sec, 0.4); }
  /** A one-off moment: a shock, a broken heart, a win. */
  sting(n) {
    const S = STINGS[n], p = get()?.prefs || {}; if (!S || !this.vol || !this.live || this.lock || !p.sound || p.music === false || this.ac.state !== 'running') return; const t = this.ac.currentTime + 0.03; if (t - (this.last[n] || -9) < 1.6 || t - (this.last.any || -9) < 0.7) return; this.last[n] = this.last.any = t;
    if (S.hush) { const g = this.tuneG.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.1, t, 0.035); g.setTargetAtTime(1, t + S.hush, 0.3); } const root = 60 + (this.t?.k ?? 0); for (const [at, i, m, d, v] of S.n || []) this.note(i, root + m, t + at, d, v * 0.9, 1); for (const [at, h, v] of S.hits || []) this.hit(h, t + at, v);
  }
  /** What is playing, for people to read. */
  now() { return this.t && this.live ? { id: this.name, name: this.t.name, I: this.I, word: inWords(this.I) } : null; }

  /* ---------- the room ---------- */
  setup({ ac, out }) {
    this.ac = ac; const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }; this.G = G; this.vol = G(0, out); this.under = G(1, this.vol); const T = (this.tone = ac.createBiquadFilter()); T.type = 'lowpass'; T.frequency.value = 6000; T.Q.value = 0.3; T.connect(this.under); this.tuneG = G(1, T); this.pump = G(1, this.tuneG); this.hitG = G(1, this.vol);
    // the echo of a tiled courtyard
    const n = Math.round(ac.sampleRate * (get()?.prefs?.quality === 'low' ? 0.55 : 1.25)), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = 0.75 - 0.6 * t; y += k * (Math.random() * 2 - 1 - y); d[i] = y * (1 - t) ** 3.2 * Math.min(1, i / 300); } } const R = ac.createConvolver(); R.buffer = b; this.room = G(1, R); R.connect(G(0.5, this.under));
    // the sea, always there, breathing in and out, and the rain when there is any
    const L = ac.sampleRate * 2, nb = ac.createBuffer(1, L, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1; this.sea = G(0, out); const loop = (f, q, type) => { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = G(0, this.sea); s.buffer = nb; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; s.connect(l); l.connect(g); s.start(); return g; }; const w = loop(420, 0.4, 'lowpass'), o = ac.createOscillator(), og = G(0.035, w.gain); w.gain.value = 0.05; o.frequency.value = 0.11; o.connect(og); o.start(); this.rg = loop(2600, 0.3, 'bandpass'); if (this.wet) this.rg.gain.value = 0.09;
  }
  /** The channel an instrument plays through: its level, its place from left to right, its share of the echo. */
  bus(key, v, pan, send, to) { return (this.B[key] ??= (() => { const g = this.G(v), p = this.ac.createStereoPanner?.(); if (p) { p.pan.value = pan; g.connect(p); p.connect(to); } else g.connect(to); if (send) (p || g).connect(this.G(send, this.room)); return g; })()); }
  /** A ready note: made the first time it is asked for. */
  sample(kind, name, i) {
    const key = kind + name + i, had = this.S.get(key); if (had) return had; const d = kind === 'p' ? PITCHED[name].f(hz(PITCHED[name].at[i])) : kind === 'd' ? DRUMS[name][3]() : HITS[name][1](), b = this.ac.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); const s = { b, f: d.F || (kind === 'p' ? hz(PITCHED[name].at[i]) : 1) }; this.S.set(key, s); return s;
  }
  has(j) { return this.S.has(j[0] + j[1] + (j[2] ?? 0)); }
  /** Every note a tune (or the stings) needs, the quiet players first. */
  needs(n) { const had = this.want_?.[n]; if (had) return had; const L = ((this.want_ ??= {})[n] = []), seen = new Set(), add = (k, x, i = 0) => { const s = k + x + i; if (!seen.has(s)) { seen.add(s); L.push([k, x, i]); } }; if (n === '*') { for (const S of Object.values(STINGS)) { for (const [, i] of S.n || []) PITCHED[i].at.forEach((_, j) => add('p', i, j)); for (const [, h] of S.hits || []) add('h', h); } return L; } for (const p of ready(TUNES[n]).P) if (p.inst === 'drum') for (const s of p.L) for (const c of s) { if (c !== '.') add('d', c); } else PITCHED[p.inst].at.forEach((_, j) => add('p', p.inst, j)); return L; }
  /** Make a few notes ahead of time, most urgent first, never so many at once that the picture stutters. */
  stock(n, ms = 7) { const t0 = performance.now(); if (!this.S.size) this.todo = ['*', 'tense', 'flirty', 'love', 'playful', 'happy', 'heartbreak', 'angry', 'jealous', 'sad', 'mystery', 'ceremony'].slice(); for (const x of [n, ...this.todo]) { if (!x) continue; let left = false; for (const j of this.needs(x)) if (!this.has(j)) { if (performance.now() - t0 > ms) return; this.sample(...j); left = true; } if (!left) this.todo = this.todo.filter(y => y !== x); } }
  stocked(n) { return this.needs(n).every(j => this.has(j)); }

  /* ---------- keeping time ---------- */
  tick() {
    const p = get()?.prefs || {}, a = audio(false); if (!a || a.ac.state !== 'running') return; if (!this.vol) this.setup(a); const t = a.ac.currentTime, dt = clamp(t - (this.was ?? t), 0, 0.5), on = p.sound && p.music !== false && this.live; this.was = t;
    this.vol.gain.setTargetAtTime(on ? LEVEL * (p.mvol ?? 0.8) ** 1.6 : 0, t, 0.3); this.sea.gain.setTargetAtTime(p.sound && this.live ? (p.svol ?? 0.8) / 0.8 * (this.near ?? 1) : 0, t, 0.8); if (p.sound && this.live) this.critters(t); if (!on) { this.t = null; this.name = null; this.next = 0; return; }
    if (this.lock) { this.I += (this.lock.I - this.I) * 0.3; this.want = this.lock.n; } else { const o = this.c.step(dt); this.I = o.I; this.want = o.name; if (o.sudden) this.sudden = true; } if (!this.want) return; this.stock(this.want, Math.max(this.t && this.want === this.name ? 5 : 14, dt * 220)); const x = TUNES[this.want]; this.tone.frequency.setTargetAtTime(1500 * 2 ** (this.I * 3.4 - (x.dark || 0) * 2.2), t, 0.5);
    if (this.next < t + 0.02) { this.next = t + 0.07; if (this.t) this.q = this.q & 12; } if (!this.t && this.stocked(this.want)) this.turn(this.want, this.next); this.fill(t + 0.34);
  }
  /** Take up another tune, from its first bar, at this moment. */
  turn(n, at, sudden) { const was = this.t; this.t = ready(TUNES[n]); this.name = n; this.next = at; this.q = 0; this.bar = 0; this.bpm = this.t.b; this.act.clear(); this.sudden = false; if (sudden) { this.drum('C', at, 0.7); this.drum('M', at, 0.8); } else if (was && this.I > 0.55) this.drum('C', at, 0.35); }
  /** Write down everything that has to sound before this moment. */
  fill(until) { while (this.next < until) { if (this.want && this.want !== this.name && (this.q === 0 || (this.sudden && this.q % 4 === 0)) && this.stocked(this.want)) this.turn(this.want, this.next, this.sudden); if (!this.t) return; const sw = this.t.sw ?? 0.5, s = 60 / this.bpm / 4; this.step(this.next, s); this.next += 2 * s * (this.q % 2 ? 1 - sw : sw); if (++this.q === 16) { this.q = 0; this.bar++; } } }
  /** Who is playing this bar: players come in as it gets more intense, and need a clear reason to stop. */
  line() { const turn = Math.floor(this.bar / 8); for (const p of this.t.P) { const was = this.act.has(p.i), yes = this.I >= p.at - (was ? 0.06 : 0) && (p.to === undefined || this.I <= p.to) && (!p.on || p.on[turn % p.on.length] === 'x' || this.I > 0.7); if (yes) this.act.add(p.i); else this.act.delete(p.i); } }
  /** One sixteenth of a bar. */
  step(at, s) {
    const t = this.t, q = this.q, I = this.I, bar = this.bar, k = t.k, L = t.C[bar % t.C.length], half = Math.floor(q / 16 * L.length), c = L[half]; if (q === 0) { this.line(); if (!t.steady && !this.lock?.fix) this.bpm += clamp(t.b * (0.965 + 0.075 * I) - this.bpm, -2.5, 2.5); if (bar && bar % 8 === 0 && I > 0.72 && t.b > 84) this.drum('C', at, 0.5); }
    // a roll into the next four bars when things are heating up
    if (I > 0.5 && t.b > 84 && !t.steady && bar % 4 === 3 && q >= 12) { const f = ['m', 'm', 'M', 'M'][q - 12]; if (q !== 13 || I > 0.7) this.drum(f, at, 0.32 + 0.4 * I); }
    for (const p of t.P) {
      if (!this.act.has(p.i)) continue; const v = t.g * p.lv * (0.72 + 0.34 * I) * (0.55 + 0.45 * clamp((I - p.at + 0.06) / 0.14)), beat = q % 8 === 0 ? 1 : q % 4 === 0 ? 0.94 : q % 2 === 0 ? 0.86 : 0.76, S = p.L[p.how === 'drum' ? 0 : bar % p.L.length], x = S[q], up = 12 * p.oct;
      if (p.how === 'drum') { for (const r of p.L) if (r[q] !== '.') this.drum(r[q], at + jit(0.002), v * (r[q] === 'z' || r[q] === 't' || r[q] === 'j' ? (q % 4 === 2 ? 1 : q % 2 ? 0.55 : 0.75) : beat) * (0.94 + Math.random() * 0.1)); }
      else if (p.how === 'hold') { if (q === 0 || q === 8 && L.length > 1) for (const m of hands(c, k, SEAT[p.inst] + up, p.inst === 'pad' || p.inst === 'choir')) this.note(p.inst, m, at, s * 16 / L.length * 0.98, v * 0.8); }
      else if (x === '.' || x === '-') continue;
      else if (p.how === 'mel') { const d = degree(x, t.m); if (d !== null) { const n = steps(S, q); if (n < 2 && I < 0.5 && q % 4 && Math.random() < 0.07) continue; this.note(p.inst, 60 + k + d + up, at + jit(0.005), s * n * 0.96, v * (0.93 + 0.1 * Math.random()) * (q % 4 === 0 ? 1 : 0.9)); } }
      else if (p.how === 'arp') { const m = ladder(c, k)[+x]; if (m) this.note(p.inst, m + up + (p.inst === 'uke' && m < 55 ? 12 : p.inst === 'glock' ? 12 : 0), at + jit(0.005), s * Math.max(steps(S, q), PITCHED[p.inst].loop ? 1 : 6), v * beat * (0.92 + 0.12 * Math.random())); }
      else if (p.how === 'comp') { const H = hands(c, k, SEAT[p.inst] + up), rev = x === 'u', n = steps(S, q), d = n > 1 ? n * s : RINGS.has(p.inst) ? gap(S, q) * s : s * 1.3, a = v * beat * (x === 'X' ? 1.2 : 1) * (rev ? 0.78 : 1) * 0.72; (rev ? H.slice().reverse().slice(0, 3) : H).forEach((m, i) => this.note(p.inst, m, at + (x === 'd' || rev ? i * 0.011 : i * 0.002) + jit(0.003), d, a)); }
      else if (p.how === 'root') this.note(p.inst, 40 + ((((c.b + k - 40) % 12) + 12) % 12), at, s * 1.1, v * beat);
      else if (p.how === 'bass') { const base = 28 + ((((c.b + k - 28) % 12) + 12) % 12); let m = base; if (x === '5') m += base > 35 ? -5 : 7; else if (x === '8') m += 12; else if (x === '3') m += c.q[1]; else if (x === '7') m += 10; else if (x === 'n') { const N = half + 1 < L.length ? L[half + 1] : t.C[(bar + 1) % t.C.length][0], to = 28 + ((((N.b + k - 28) % 12) + 12) % 12); m = to + (to > base ? -1 : 1); } const n = steps(S, q); this.note(p.inst, m + up, at + jit(0.003), s * (n > 1 ? n : Math.min(3, gap(S, q))) * 0.92, v * (q % 8 === 0 ? 1 : 0.86)); }
    }
  }

  /* ---------- making a sound ---------- */
  note(name, m, at, dur, v, hit) {
    if (this.n > 90 && !hit) return; const D = PITCHED[name], A = D.at, ac = this.ac; let i = 0; for (let j = 1; j < A.length; j++) if (Math.abs(A[j] - m) < Math.abs(A[i] - m)) i = j; const S = this.sample('p', name, i), src = ac.createBufferSource(), g = ac.createGain(); src.buffer = S.b; src.playbackRate.value = hz(m) / S.f; at = Math.max(at, ac.currentTime); let end;
    if (D.loop) { const a = Math.min(D.a, dur * 0.4), z = Math.min(D.z, 0.1 + dur * 0.4); src.loop = true; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.setValueAtTime(v, at + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0, at + Math.max(a, dur) + z); end = at + Math.max(a, dur) + z + 0.02; src.start(at, Math.random()); }
    else { const L = S.b.duration / src.playbackRate.value; g.gain.setValueAtTime(v, at); if (dur && dur + 0.09 < L) { g.gain.setValueAtTime(v, at + dur); g.gain.linearRampToValueAtTime(0, at + dur + 0.08); end = at + dur + 0.09; } else end = at + L; src.start(at); }
    src.connect(g); g.connect(this.bus((hit ? '!' : '') + name, D.v, D.pan, D.send, hit ? this.hitG : D.pump ? this.pump : this.tuneG)); this.n++; src.onended = () => { this.n--; g.disconnect(); }; src.stop(end);
  }
  drum(c, at, v) { const D = DRUMS[c], S = this.sample('d', c, 0), ac = this.ac, src = ac.createBufferSource(), g = ac.createGain(); at = Math.max(at, ac.currentTime); src.buffer = S.b; src.playbackRate.value = 1 + jit(0.012); g.gain.value = v; src.connect(g); g.connect(this.bus('d' + c, D[0], D[1], D[2], this.tuneG)); this.n++; src.onended = () => { this.n--; g.disconnect(); }; src.start(at); if (c === 'k' && this.t?.steady) { const P = this.pump.gain; P.setValueAtTime(0.4, at); P.linearRampToValueAtTime(1, at + 0.26); } }
  hit(n, at, v) { const S = this.sample('h', n, 0), src = this.ac.createBufferSource(); src.buffer = S.b; const g = this.G(v); src.connect(g); g.connect(this.bus('h' + n, HITS[n][0], 0, 0.25, this.hitG)); src.onended = () => g.disconnect(); src.start(at); }
  osc(at, f, type, g, d) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); o.connect(g); o.start(at); o.stop(at + d + 0.05); return o; }
  /** Birds by day and crickets after dark, a little way off. */
  critters(t) {
    if (t < (this.bird ??= t + 2)) return; const dark = get().mood === 'night', call = (at, f, to, d, v) => { const g = this.ac.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + d * 0.3); g.gain.linearRampToValueAtTime(0, at + d); g.connect(this.sea); const o = this.osc(at, f, 'sine', g, d); o.frequency.linearRampToValueAtTime(to, at + d); };
    if (this.wet) { this.bird = t + 6; return; } if (dark) { const f = 4100 + Math.random() * 300, n = 3 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) call(t + 0.05 + k * 0.34 + i * 0.036, f, f, 0.026, 0.011); this.bird = t + 2 + Math.random() * 3; }
    else { const f = 2300 + Math.random() * 1300, n = 2 + (Math.random() * 4 | 0), up = Math.random() < 0.5 ? 1.3 : 0.76; for (let i = 0; i < n; i++) call(t + 0.05 + i * (0.12 + Math.random() * 0.06), f * (1 + Math.random() * 0.12), f * up, 0.08, 0.02); this.bird = t + 3.5 + Math.random() * 7; }
  }
}
export const music = new Band();
export { TUNES };
