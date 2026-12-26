// A small island band that plays itself: marimba, bass, shaker, drum and a soft pad, all made from oscillators.
// It only ever starts after the player has tapped something, and it follows the mood of the scene.
import { audio } from './sound.js';
import { get } from './store.js';

const hz = m => 440 * 2 ** ((m - 69) / 12);
/** bpm, chords as semitones from the key, and who is playing. */
const TUNES = {
  morning: { b: 100, k: 62, ch: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], mar: 0.6, bass: 0.5, sh: 0.5, kick: 0, pad: 0.35, pl: 0.4 }, afternoon: { b: 112, k: 67, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], mar: 0.8, bass: 0.8, sh: 0.7, kick: 0.8, pad: 0.15, pl: 0.5 },
  evening: { b: 96, k: 64, ch: [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], mar: 0.5, bass: 0.7, sh: 0.5, kick: 0.45, pad: 0.6, pl: 0.45 }, night: { b: 80, k: 60, ch: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [5, 9, 12, 16]], mar: 0.35, bass: 0.4, sh: 0.2, kick: 0, pad: 0.8, pl: 0.35 },
  love: { b: 74, k: 65, ch: [[0, 4, 7, 11], [9, 12, 16], [5, 9, 12, 16], [7, 11, 14]], mar: 0.55, bass: 0.35, sh: 0, kick: 0, pad: 1, pl: 0.3 }, tense: { b: 92, k: 57, ch: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [7, 10, 14]], mar: 0.2, bass: 1, sh: 0.35, kick: 0.5, pad: 0.5, pl: 0, low: 1 },
  dance: { b: 116, k: 65, ch: [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], mar: 1, bass: 1, sh: 0.8, kick: 1, pad: 0.2, pl: 0.7 },
};
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
class Band {
  constructor() { this.m = null; this.next = 0; this.i = 0; this.tune = null; this.motif = []; }
  /** Pick a mood by name, or null for silence. */
  mood(n) { if (this.m === n) return; this.m = n; this.start(); }
  /** Start a tune so that its first beat lands sec seconds from now. */
  sync(n, sec) { this.m = n; this.start(); const a = audio(false); if (!a || a.ac.state !== 'running') return; if (!this.bus) this.setup(a); this.tune = n; this.i = 0; this.next = a.ac.currentTime + sec; if (!this.motif.length) this.motif = Array.from({ length: 16 }, (_, k) => (k % 3 ? null : PENTA[k % 8])); }
  start() { if (!this.timer && this.m && typeof setInterval !== 'undefined') this.timer = setInterval(() => this.tick(), 90); }
  rain(on) { this.wet = on; const a = this.a; if (a && this.rg) this.rg.gain.setTargetAtTime(on ? 0.09 : 0, a.ac.currentTime, 0.6); }
  setup(a) {
    this.a = a; const { ac, out } = a; this.bus = ac.createGain(); this.bus.gain.value = 0; this.bus.connect(out); const L = ac.sampleRate * 2, b = (this.noise = ac.createBuffer(1, L, ac.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1;
    // the sea, always there, breathing in and out
    const loop = (f, q, type) => { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l); l.connect(g); g.connect(this.sea ??= (() => { const x = ac.createGain(); x.gain.value = 0; x.connect(out); return x; })()); s.start(); return g; }; const w = loop(420, 0.4, 'lowpass'), o = ac.createOscillator(), og = ac.createGain(); w.gain.value = 0.05; o.frequency.value = 0.11; og.gain.value = 0.035; o.connect(og); og.connect(w.gain); o.start(); this.rg = loop(2600, 0.3, 'bandpass'); if (this.wet) this.rg.gain.value = 0.09;
  }
  tick() {
    const p = get()?.prefs || {}, a = audio(false); if (!a || a.ac.state !== 'running') return; if (!this.bus) this.setup(a); const ac = a.ac, on = p.sound && p.music !== false && this.m; this.bus.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime, 0.4); this.sea.gain.setTargetAtTime(p.sound && this.m ? 1 : 0, ac.currentTime, 0.5); if (p.sound && this.m) this.critters(ac.currentTime); if (!on) { this.next = 0; return; }
    if (this.tune !== this.m) { this.tune = this.m; this.i = 0; this.next = Math.max(this.next, ac.currentTime + 0.25); this.motif = Array.from({ length: 16 }, (_, k) => (Math.random() < (k % 4 === 0 ? 0.62 : 0.34) ? PENTA[Math.random() * PENTA.length | 0] : null)); } if (this.next < ac.currentTime) this.next = ac.currentTime + 0.06; const t = TUNES[this.m] || TUNES.morning, s = 60 / t.b / 4; while (this.next < ac.currentTime + 0.3) { this.play(t, this.i++, this.next, s); this.next += s * (this.i % 2 ? 1.08 : 0.92); }
  }
  /** Birds by day and crickets after dark, a little way off. */
  critters(t) {
    if (t < (this.bird ??= t + 2)) return; const dark = get().mood === 'night', call = (at, f, to, d, v) => { const g = this.a.ac.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + d * 0.3); g.gain.linearRampToValueAtTime(0, at + d); g.connect(this.sea); const o = this.osc(at, f, 'sine', g, d); o.frequency.linearRampToValueAtTime(to, at + d); };
    if (this.wet) { this.bird = t + 6; return; } if (dark) { const f = 4100 + Math.random() * 300, n = 3 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) call(t + 0.05 + k * 0.34 + i * 0.036, f, f, 0.026, 0.011); this.bird = t + 2 + Math.random() * 3; }
    else { const f = 2300 + Math.random() * 1300, n = 2 + (Math.random() * 4 | 0), up = Math.random() < 0.5 ? 1.3 : 0.76; for (let i = 0; i < n; i++) call(t + 0.05 + i * (0.12 + Math.random() * 0.06), f * (1 + Math.random() * 0.12), f * up, 0.08, 0.02); this.bird = t + 3.5 + Math.random() * 7; }
  }
  /** One sixteenth of a bar. */
  play(t, i, at, s) {
    const q = i % 16, bar = (i / 16 | 0), c = t.ch[bar % t.ch.length], k = t.k; if (bar % 8 === 7 && q === 0) this.motif = this.motif.map(x => (Math.random() < 0.3 ? (Math.random() < 0.5 ? PENTA[Math.random() * PENTA.length | 0] : null) : x));
    if (t.kick && (q % 4 === 0)) this.hit(at, 0.32 * t.kick); if (t.sh && q % 2 === 1) this.shake(at, (q % 4 === 3 ? 0.06 : 0.035) * t.sh); if (t.bass && (t.low ? q % 2 === 0 : [0, 6, 10].includes(q))) this.tone(at, hz(k - 24 + c[q === 10 ? 2 : 0]), t.low ? 0.16 : 0.3, 'triangle', 0.24 * t.bass, 520); if (t.pl && [2, 6, 11, 14].includes(q)) for (const n of c) this.tone(at + n * 0.0012, hz(k + n), 0.22, 'sawtooth', 0.022 * t.pl, 1500); if (t.pad && q === 0) for (const n of c) this.pad(at, hz(k - 12 + n), s * 16.5, 0.02 * t.pad);
    const n = this.motif[(q + (bar % 2) * 0) % 16]; if (t.mar && n !== null && !(bar % 4 === 3 && q > 9)) this.bar(at, hz(k + 12 + n), 0.13 * t.mar); if (t.mar && q % 4 === 2 && bar % 2) this.bar(at, hz(k + 12 + c[(q / 4 | 0) % c.length]), 0.06 * t.mar);
  }
  env(at, v, d, a = 0.004) { const g = this.a.ac.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(0.0004, at + d); g.connect(this.bus); return g; }
  osc(at, f, type, g, d) { const o = this.a.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); o.connect(g); o.start(at); o.stop(at + d + 0.05); return o; }
  bar(at, f, v) { this.osc(at, f, 'sine', this.env(at, v, 0.5), 0.5); this.osc(at, f * 3.98, 'sine', this.env(at, v * 0.28, 0.09), 0.09); }
  tone(at, f, d, type, v, cut) { const g = this.env(at, v, d), l = this.a.ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut * 1.6, at); l.frequency.exponentialRampToValueAtTime(cut * 0.6, at + d); l.connect(g); this.osc(at, f, type, l, d); }
  pad(at, f, d, v) { const a = this.a.ac, g = a.createGain(), l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 900; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + d * 0.3); g.gain.linearRampToValueAtTime(0, at + d); l.connect(g); g.connect(this.bus); this.osc(at, f * 1.003, 'triangle', l, d); this.osc(at, f * 0.997, 'triangle', l, d); }
  hit(at, v) { const o = this.osc(at, 130, 'sine', this.env(at, v, 0.17), 0.17); o.frequency.exponentialRampToValueAtTime(44, at + 0.13); }
  shake(at, v) { const a = this.a.ac, s = a.createBufferSource(), h = a.createBiquadFilter(); s.buffer = this.noise; h.type = 'highpass'; h.frequency.value = 6500; s.connect(h); h.connect(this.env(at, v, 0.05, 0.002)); s.start(at, Math.random()); s.stop(at + 0.06); }
}
export const music = new Band();
export { TUNES };
