// One owner for the whole face. Every control on the rig is decided here, in a fixed order, once per frame:
//   1 mood      a state machine: enter -> hold -> next. A mood sets every control, so nothing is left over from the last one.
//   2 life      small movement that belongs to the mood, only while it is held
//   3 speech    owns the mouth while talking: syllables, one shape easing into the next
//   4 reaction  a short overlay on the controls it names, then gone
//   5 gesture   nod or shake, on the head only
//   6 gaze      where the eyes point
//   7 by hand   the expression editor, on top of everything
//   8 lids      blinks and winks, which can only close what is open
// Then every control is clamped to its safe range and eased with a spring that cannot overshoot.
import { clamp, lerp, smooth } from './geo.js';
import { RIG } from './paint.js';
import { EMOTIONS } from './emotions.js';

/** Safe range of each control, and how quickly it may move (spring speed). */
const LIMIT = { lidL: [0, 1.22, 21], lidR: [0, 1.22, 21], sqL: [0, 1, 17], sqR: [0, 1, 17], brL: [-0.7, 1.05, 13], brR: [-0.7, 1.05, 13], baL: [-1.3, 1.2, 13], baR: [-1.3, 1.2, 13], bs: [0, 1, 13], gxL: [-1, 1, 34], gxR: [-1, 1, 34], gyL: [-1, 1, 34], gyR: [-1, 1, 34], pup: [-0.8, 0.9, 8], nose: [0, 1, 14], chkL: [0, 1, 13], chkR: [0, 1, 13], puff: [0, 1, 12], jaw: [0, 1, 17], mL: [-1, 1, 14], mR: [-1, 1, 14], mw: [-0.75, 0.75, 16], upL: [0, 1, 16], loL: [0, 1, 16], pout: [0, 1, 16], press: [0, 1, 16], wob: [0, 1, 11], grit: [0, 1, 15], hy: [-0.75, 0.75, 9], hp: [-0.45, 0.45, 9], ht: [-0.45, 0.45, 7], blush: [0, 1, 4], tear: [0, 1, 4], sweat: [0, 1, 5], vein: [0, 1, 9], heart: [0, 1, 24], star: [0, 1, 24], swirl: [0, 1, 24], gloom: [0, 1, 6] };
export const CHANNELS = Object.keys(RIG), LIMITS = LIMIT;
const MOUTH = { jaw: 0.12, mw: 0.45, pout: 0.25, press: 0, upL: 0.35, loL: 0.35, grit: 0, wob: 0.25 }, SWITCH = new Set(['heart', 'star', 'swirl']);
/** Mouth shapes. Vowels open, consonants close or narrow; speech alternates them like real syllables do. */
const VOWEL = [{ jaw: 0.62, mw: 0.04 }, { jaw: 0.42, mw: 0.3, upL: 0.1 }, { jaw: 0.3, mw: 0.42, upL: 0.12 }, { jaw: 0.5, mw: -0.3, pout: 0.3 }, { jaw: 0.28, mw: -0.42, pout: 0.55 }], CONSO = [{ jaw: 0.03, press: 0.5 }, { jaw: 0.12, mw: 0.12, upL: 0.18 }, { jaw: 0.16, mw: 0.05 }, { jaw: 0.1, mw: -0.18, pout: 0.2 }], REST = {};
const pick = L => L[Math.random() * L.length | 0], DWELL = 0.3;

export class Expression {
  constructor() { this.x = { ...RIG }; this.v = Object.fromEntries(CHANNELS.map(n => [n, 0])); this.out = { ...RIG }; this.T = { ...RIG }; this.name = 'Neutral'; this.k = 1; this.t = 9; this.next = null; this.talk = 0; this.wS = 0; this.a = REST; this.b = REST; this.st = 0; this.sd = 0.1; this.beat = 0; this.over = null; this.gest = null; this.blinkT = -1; this.winkT = -1; this.winkS = 'R'; this.nextBlink = 1 + Math.random() * 3; this.brief = null; this.manual = null; this.time = Math.random() * 40; }
  /** Change mood. Changes closer together than a blink wait their turn, so a face never flickers. */
  feel(name, k = 1) { if (!EMOTIONS[name]) return; if (name === this.name) { this.k = k; this.next = null; } else if (this.t < DWELL) this.next = [name, k]; else this.enter(name, k); }
  enter(name, k) { this.name = name; this.k = k; this.t = 0; this.next = null; }
  /** A mood that passes: afterwards the face goes back to how it was. */
  pass(name, k, sec) { if (EMOTIONS[name]) this.brief = { name, k, sec, t: 0 }; }
  say(sec) { this.talk = Math.max(this.talk, sec); }
  flash(ch, sec) { this.over = { ch, d: sec, t: 0 }; }
  shake(k) { this.gest = { a: 'hy', k, t: 0, w: 17, m: 0.36, d: 0.9 }; }
  nod(k) { this.gest = { a: 'hp', k, t: 0, w: 13, m: 0.18, d: 0.9 }; }
  blink() { if (this.blinkT < 0 && this.winkT < 0) this.blinkT = 0; }
  wink(side) { this.winkT = 0; this.winkS = side; this.blinkT = -1; }
  /** gaze: [x, y] from the avatar, already between -1 and 1. Returns the finished rig. */
  step(dt, gaze, snap) {
    this.t += dt; this.time += dt; if (this.next && this.t >= DWELL) this.enter(...this.next); const T = this.T, t = this.time; let name = this.name, k = clamp(this.k), age = this.t; const br = this.brief; if (br) { br.t += dt; if (br.t < br.sec) { name = br.name; k = br.k; age = br.t; } else { this.brief = null; age = this.t = 0; } }
    const E = EMOTIONS[name] || EMOTIONS.Neutral, F = E.f; for (const n of CHANNELS) { const r = RIG[n], f = F[n]; T[n] = f === undefined ? r : SWITCH.has(n) ? (k > 0.55 ? f : 0) : r + (f - r) * k; } const lk = k * smooth(0.15, 0.7, age); if (E.live && lk > 0.01) E.live(t, T, lk);
    // speech
    if (this.talk > 0) { this.talk -= dt; this.st += dt; if (this.st >= this.sd) { this.st = 0; this.a = this.b; const p = this.beat++ % 13; if (p === 12 || this.talk < 0.12) { this.b = REST; this.sd = 0.16; } else if (p % 2) { this.b = pick(CONSO); this.sd = 0.07 + Math.random() * 0.05; } else { this.b = pick(VOWEL); this.sd = 0.09 + Math.random() * 0.08; } } } this.wS += ((this.talk > 0 ? 1 : 0) - this.wS) * (snap ? 1 : 1 - Math.exp(-dt * (this.talk > 0 ? 16 : 9)));
    if (this.wS > 0.01) { const e = smooth(0, this.sd, this.st), w = this.wS; for (const n in MOUTH) T[n] = lerp(T[n], T[n] * MOUTH[n] + lerp(this.a[n] || 0, this.b[n] || 0, e), w); T.mL *= 1 - 0.3 * w; T.mR *= 1 - 0.3 * w; const a = (Math.sin(t * 5.3) * 0.1 + Math.sin(t * 2.9) * 0.08) * w; T.brL += a; T.brR += a * 0.85; T.hp += Math.sin(t * 5.1) * 0.022 * w; T.hy += Math.sin(t * 1.9) * 0.035 * w; }
    // reaction and gesture
    const o = this.over; if (o) { o.t += dt; const e = smooth(0, 0.12, o.t) * smooth(o.d + 0.12, o.d - 0.12, o.t); for (const n in o.ch) if (n in T) T[n] = lerp(T[n], o.ch[n], e); if (o.t > o.d + 0.12) this.over = null; } const g = this.gest; if (g) { g.t += dt; T[g.a] += Math.sin(g.t * g.w) * g.m * Math.sin(clamp(g.t / g.d) * Math.PI) * g.k; if (g.t > g.d) this.gest = null; }
    // gaze, then the hand controls
    T.gxL += gaze[0]; T.gxR += gaze[0]; T.gyL += gaze[1]; T.gyR += gaze[1]; const m = this.manual; if (m) for (const n in m) { if (n === 'gx') T.gxL = T.gxR = m.gx; else if (n === 'gy') T.gyL = T.gyR = m.gy; else if (n in T) T[n] = m[n]; }
    // ease every control towards its target with a critically damped spring
    const X = this.x, V = this.v; for (const n of CHANNELS) { const [lo, hi, w0] = LIMIT[n], G = T[n] < lo ? lo : T[n] > hi ? hi : T[n]; if (snap || !w0) { X[n] = G; V[n] = 0; continue; } const w = this.wS > 0.3 && n in MOUTH ? 30 : g && n === g.a ? 26 : w0, e = Math.exp(-w * dt), d = X[n] - G, q = (V[n] + w * d) * dt; X[n] = G + (d + q) * e; V[n] = (V[n] - w * q) * e; if (Math.abs(X[n] - G) < 1e-4 && Math.abs(V[n]) < 1e-3) { X[n] = G; V[n] = 0; } }
    // lids last: a blink or a wink can only close what is open
    const R = Object.assign(this.out, X), openL = X.lidL > 0.25, openR = X.lidR > 0.25; this.nextBlink -= dt; if (this.nextBlink < 0) { if (openL && openR) this.blink(); this.nextBlink = Math.random() < 0.14 ? 0.32 : 1.8 + Math.random() * 4; } if (this.blinkT >= 0) { const b = (this.blinkT += dt), c = b < 0.075 ? 1 - smooth(0, 0.075, b) : b < 0.105 ? 0 : smooth(0.105, 0.235, b); R.lidL *= c; R.lidR *= c; if (b > 0.235) this.blinkT = -1; }
    if (this.winkT >= 0) { const b = (this.winkT += dt), c = b < 0.1 ? 1 - smooth(0, 0.1, b) : b < 0.42 ? 0 : smooth(0.42, 0.6, b), s = this.winkS, w = 1 - c; R['lid' + s] *= c; R['sq' + s] = Math.max(R['sq' + s], w * 0.7); R['chk' + s] = Math.max(R['chk' + s], w * 0.65); R['m' + s] = Math.max(R['m' + s], w * 0.8); if (b > 0.6) this.winkT = -1; }
    // hearts, stars and swirls: the lids close, and the drawing opens up in their place (see Face.eye)
    const sy = Math.max(X.heart, X.star, X.swirl); if (sy > 0.002) { const c = 1 - smooth(0, 0.44, sy); R.lidL *= c; R.lidR *= c; }
    return R;
  }
}
