// The villa band's instruments. No sound files: every note here is worked out from scratch, once, the first time a tune needs it,
// and then replayed at different speeds. A pitched instrument keeps a few notes an octave or less apart, so nothing sounds like a chipmunk.
const R = 24000, TAU = Math.PI * 2, rnd = () => Math.random() * 2 - 1;
export const hz = m => 440 * 2 ** ((m - 69) / 12);
const buf = s => new Float32Array(Math.max(1, Math.round(s * R)));
/** Take the clicks off both ends and set the loudest moment to v. */
const trim = (o, v = 0.9, a = 0.0015, z = 0.02) => { const n = o.length, A = Math.max(1, a * R | 0), Z = Math.min(n, z * R | 0); let p = 1e-6; for (let i = 0; i < n; i++) { if (i < A) o[i] *= i / A; if (i > n - Z) o[i] *= (n - i) / Z; const x = Math.abs(o[i]); if (x > p) p = x; } for (let i = 0; i < n; i++) o[i] *= v / p; return o; };
/** One-pole filters, run over a whole note. */
const low = (o, f) => { const k = 1 - Math.exp(-TAU * f / R); let y = 0; for (let i = 0; i < o.length; i++) o[i] = y += k * (o[i] - y); return o; };
const high = (o, f) => { const k = 1 - Math.exp(-TAU * f / R); let y = 0; for (let i = 0; i < o.length; i++) { y += k * (o[i] - y); o[i] -= y; } return o; };
const mix = (a, b, v = 1, at = 0) => { const k = at * R | 0; for (let i = 0; i < b.length && i + k < a.length; i++) a[i + k] += b[i] * v; return a; };
/** Something struck: a handful of partials, each [times the note, how loud, how long it rings in seconds, how late it blooms]. */
const struck = (f, sec, P) => {
  const o = buf(sec), n = o.length;
  for (const [r, v, d, late = 0] of P) { const w = TAU * f * r / R; if (w > 2.7) continue; const c = 2 * Math.cos(w), k = Math.exp(-1 / (d * R)), L = late ? 1 - Math.exp(-1 / (late * R)) : 1; let y1 = 0, y2 = -Math.sin(w), e = v, b = late ? 0 : 1; for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; b += (1 - b) * L; o[i] += y * e * b; e *= k; } } return o;
};
const noise = (sec, d, a = 0) => { const o = buf(sec), k = Math.exp(-1 / (d * R)); let e = 1; for (let i = 0; i < o.length; i++) { o[i] = rnd() * e * (a ? Math.min(1, i / (a * R)) : 1); e *= k; } return o; };
/** A plucked string: a burst of noise going round a loop that dulls it a little every time. */
const string = (f, sec, { ring = 1, damp = 0.4, soft = 0.5, pick = 0.18, body = 0 }) => {
  const o = buf(sec), T = R / f, D = T - damp, L = Math.floor(D - 0.3), fr = D - L, C = (1 - fr) / (1 + fr), d = new Float32Array(L), g = 10 ** (-3 * T / (R * ring)); let x = 0; for (let i = 0; i < L; i++) d[i] = x += (rnd() - x) * (1 - soft); const e = d.slice(), c = Math.max(1, L * pick | 0); for (let i = 0; i < L; i++) d[i] = e[i] - e[(i - c + L) % L] * 0.8; let m = 0; for (const v of d) m += v; m /= L; for (let i = 0; i < L; i++) d[i] -= m;
  let p = 0, y1 = 0, x1 = 0, k = 0; for (let i = 0; i < o.length; i++) { const s = d[k]; o[i] = s; const l = ((1 - damp) * s + damp * p) * g; p = s; const y = C * l + x1 - C * y1; x1 = l; y1 = y; d[k] = y; k = k + 1 < L ? k + 1 : 0; } if (body) mix(o, struck(body, 0.12, [[1, 0.5, 0.03], [2.1, 0.2, 0.015]]), 0.35); return o;
};
/** Something held: exactly one second that joins up with itself. V are voices, cents-ish apart; amp(h, frequency) is how loud each harmonic is. */
const held = (f, amp, { V = [0], n = 16, wob = 0, breath = 0 }) => {
  const F = Math.round(f), o = new Float32Array(R);
  if (wob) { const A = Array.from({ length: n }, (_, h) => ((h + 1) * F > R * 0.44 ? 0 : amp(h + 1, (h + 1) * F))); for (let i = 0; i < R; i++) { const p = TAU * F * i / R + wob * F / 260 * Math.sin(TAU * 5 * i / R), c = 2 * Math.cos(p); let y1 = Math.sin(p), y2 = 0, x = 0; for (let h = 0; h < n; h++) { x += A[h] * y1; const y = c * y1 - y2; y2 = y1; y1 = y; } o[i] = x; } }
  else for (const v of V) for (let h = 1; h <= n; h++) { const q = h * F + Math.round(v * h * F / 260), a = amp(h, q); if (q > R * 0.44 || a < 0.002) continue; const p = Math.random() * TAU, w = TAU * q / R, c = 2 * Math.cos(w); let y1 = Math.sin(p), y2 = Math.sin(p - w); for (let i = 0; i < R; i++) { o[i] += a * y1; const y = c * y1 - y2; y2 = y1; y1 = y; } }
  if (breath) { const b = low(high(noise(1.1, 99), F * 1.5), F * 4), m = 0.1 * R | 0; for (let i = 0; i < R; i++) { const k = i < m ? i / m : 1; o[i] += breath * (b[i] * k + (i < m ? b[i + R] * (1 - k) : 0)); } } let p = 1e-6; for (const x of o) p = Math.max(p, Math.abs(x)); for (let i = 0; i < R; i++) o[i] *= 0.8 / p; o.F = F; return o;
};
/** A drum skin or a block: a note that slides from f0 to f1, plus some noise. */
const thump = (f0, f1, slide, d, click = 0, sec = d * 5) => { const o = buf(sec), k = Math.exp(-1 / (d * R)), s = Math.exp(-1 / (slide * R)); let p = 0, e = 1, f = f0 - f1; for (let i = 0; i < o.length; i++) { p += TAU * (f1 + f) / R; f *= s; o[i] = Math.sin(p) * e; e *= k; } if (click) mix(o, low(noise(0.02, 0.004), 3800), click); return o; };
const form = (q, L) => L.reduce((s, [f, w, v]) => s + v * Math.exp(-(((q - f) / w) ** 2)), 0);

const C2 = 36, C3 = 48, C4 = 60, C5 = 72, C6 = 84;
/** at: the notes that are really made. v level, pan -1..1, send how much goes to the echoey room, a/z attack and release of held notes. */
export const PITCHED = {
  uke: { at: [55, 64, 73], v: 0.5, pan: -0.28, send: 0.16, f: f => trim(low(string(f, 0.75, { ring: 0.75, damp: 0.32, soft: 0.42, pick: 0.22, body: 390 }), 5200)) },
  gtr: { at: [43, 52, 61, 70], v: 0.6, pan: 0.24, send: 0.24, f: f => trim(low(string(f, 1.5, { ring: 1.9, damp: 0.42, soft: 0.68, pick: 0.3, body: 210 }), 3600)) },
  pizz: { at: [C3, 57, 66, 75], v: 0.62, pan: 0.18, send: 0.3, f: f => trim(low(mix(string(f, 0.42, { ring: 0.3, damp: 0.5, soft: 0.6, pick: 0.4, body: 280 }), string(f * 1.004, 0.42, { ring: 0.26, damp: 0.5, soft: 0.62, pick: 0.33 }), 0.7), 3000)) },
  mar: { at: [C3, C4, C5, C6], v: 0.62, pan: 0.2, send: 0.2, f: f => trim(mix(struck(f, 0.8, [[1, 1, 0.24 * (300 / f) ** 0.35], [3.93, 0.26, 0.05], [9.4, 0.1, 0.014]]), low(noise(0.02, 0.005), 2400), 0.25)) },
  steel: { at: [55, 64, 73, 82], v: 0.42, pan: -0.12, send: 0.3, f: f => trim(struck(f, 1.2, [[1, 1, 0.32], [1.004, 0.4, 0.4], [2.002, 0.62, 0.26, 0.022], [2.991, 0.28, 0.16, 0.012], [4.02, 0.2, 0.1], [5.93, 0.1, 0.05], [8.1, 0.06, 0.02]]), 0.9, 0.003) },
  glock: { at: [C5, 81, 90], v: 0.26, pan: 0.38, send: 0.4, f: f => trim(struck(f, 1.5, [[1, 1, 0.5], [2.756, 0.34, 0.2], [5.404, 0.14, 0.07]])) },
  box: { at: [C4, 69, 78, 87], v: 0.34, pan: 0.12, send: 0.42, f: f => trim(mix(struck(f, 1.4, [[1, 1, 0.42], [2.01, 0.12, 0.3], [3.02, 0.3, 0.16], [6.2, 0.1, 0.04]]), high(noise(0.012, 0.003), 3000), 0.12)) },
  vib: { at: [53, 62, 71, 80], v: 0.36, pan: -0.3, send: 0.38, f: f => { const o = struck(f, 2, [[1, 1, 0.8], [4, 0.2, 0.18], [10, 0.05, 0.03]]); for (let i = 0; i < o.length; i++) o[i] *= 0.8 + 0.2 * Math.cos(TAU * 5.2 * i / R); return trim(o, 0.9, 0.002, 0.1); } },
  ep: { at: [C3, 57, 66, 75], v: 0.42, pan: -0.16, send: 0.24, f: f => { const n = 1.9 * R | 0, o = new Float32Array(n), w = TAU * f / R, k1 = Math.exp(-4.5 / R), k2 = Math.exp(-1.9 / R); let m = 1.15, e = 1; for (let i = 0; i < n; i++) { const p = w * i; o[i] = Math.sin(p + m * Math.sin(p)) * e; m *= k1; e *= k2; } return trim(mix(o, struck(f, 0.2, [[7, 0.12, 0.038]])), 0.9, 0.003, 0.12); } },
  piano: { at: [41, 50, 59, 68, 77], v: 0.55, pan: 0.05, send: 0.34, f: f => { const P = []; for (let h = 1; h < 12; h++) { const r = h * Math.sqrt(1 + 0.0004 * h * h), v = 1 / h ** 1.35 * (h % 7 ? 1 : 0.3), d = 1.5 * (220 / f) ** 0.4 / (0.7 + h * 0.42); P.push([r, v, d * 0.3], [r * 1.0006, v * 0.55, d * 1.3]); } return trim(mix(low(struck(f, 2.4, P), 4200), low(noise(0.04, 0.012), 700), 0.14), 0.9, 0.004, 0.2); } },
  bass: { at: [28, 36, 44], v: 0.85, pan: 0, send: 0.03, f: f => trim(low(mix(struck(f, 0.95, [[1, 1, 0.4], [2, 0.5, 0.22], [3, 0.26, 0.13], [4, 0.12, 0.08], [5, 0.07, 0.05]]), low(noise(0.03, 0.008), 900), 0.2), 1500), 0.9, 0.004, 0.08) },
  sub: { at: [28, 36, 44], v: 0.72, pan: 0, send: 0, f: f => { const o = buf(0.5); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(1.7 * Math.sin(TAU * f * i / R) + 0.5 * Math.sin(TAU * 2 * f * i / R)) * Math.exp(-i / R * 5); return trim(o, 0.9, 0.004, 0.06); } },
  lead: { at: [57, 66, 75], v: 0.36, pan: 0.1, send: 0.3, pump: 1, f: f => { const P = []; for (let h = 1; h < 16; h++) for (const c of [0.997, 1.003]) if (h * f < 10500) P.push([h * c, 1 / h, 0.03 + 0.24 / h]); return trim(struck(f, 0.6, P)); } },
  brs: { at: [50, 59, 68], v: 0.34, pan: -0.22, send: 0.26, f: f => { const P = []; for (let h = 1; h < 13; h++) if (h * f < 9000) P.push([h, 1 / h ** 0.72, 0.36 - h * 0.018, 0.006 + h * 0.0024]); return trim(struck(f, 0.62, P), 0.9, 0.004, 0.09); } },
  timp: { at: [36, 43], v: 0.8, pan: -0.1, send: 0.4, f: f => trim(mix(struck(f, 1.5, [[1, 1, 0.5], [1.5, 0.55, 0.36], [1.98, 0.36, 0.28], [2.44, 0.2, 0.18]]), low(noise(0.05, 0.012), 420), 0.5), 0.9, 0.003, 0.1) },
  // held
  pad: { at: [C3, 57, 66], v: 0.3, pan: 0, send: 0.4, a: 0.5, z: 0.7, loop: 1, pump: 1, f: f => held(f, (h, q) => 1 / h ** 1.5 * Math.exp(-q / 1500), { V: [-1.3, 0, 1.6], n: 10 }) },
  str: { at: [C3, 57, 66, 75], v: 0.32, pan: 0.14, send: 0.42, a: 0.16, z: 0.35, loop: 1, f: f => held(f, (h, q) => 1 / h ** 0.95 * Math.exp(-q / 3400) * (1 + form(q, [[500, 160, 0.6], [1100, 240, 0.5]])), { V: [-1.7, -0.4, 1.2], n: 18 }) },
  cel: { at: [40, 49, 58], v: 0.42, pan: -0.16, send: 0.34, a: 0.12, z: 0.3, loop: 1, f: f => held(f, (h, q) => 1 / h ** 0.9 * Math.exp(-q / 1900) * (1 + form(q, [[260, 90, 0.8], [620, 160, 0.6]])), { n: 12, wob: 0.28 }) },
  choir: { at: [C3, 57, 66], v: 0.32, pan: 0, send: 0.55, a: 0.4, z: 0.6, loop: 1, f: f => held(f, (h, q) => 0.06 / h + form(q, [[380, 130, 1], [820, 160, 0.42], [2600, 300, 0.06]]) / h ** 0.35, { V: [-2, -0.7, 0.9, 2.1], n: 14 }) },
  flute: { at: [67, 76, 85], v: 0.26, pan: 0.16, send: 0.36, a: 0.06, z: 0.12, loop: 1, f: f => held(f, h => [0, 1, 0.34, 0.12, 0.05, 0.02][h] || 0, { n: 5, wob: 0.1, breath: 0.05 }) },
  whis: { at: [79, 88], v: 0.16, pan: -0.2, send: 0.4, a: 0.05, z: 0.1, loop: 1, f: f => held(f, h => [0, 1, 0.05][h] || 0, { n: 2, wob: 0.09, breath: 0.03 }) },
  clar: { at: [52, 61, 70, 79], v: 0.28, pan: 0.22, send: 0.26, a: 0.03, z: 0.07, loop: 1, f: f => held(f, h => [0, 1, 0.05, 0.6, 0.08, 0.3, 0.05, 0.16, 0.02, 0.07][h] || 0, { n: 9, wob: 0.03 }) },
  acc: { at: [C3, 57, 66, 75], v: 0.22, pan: -0.24, send: 0.2, a: 0.03, z: 0.07, loop: 1, f: f => held(f, (h, q) => 1 / h ** 0.8 * Math.exp(-q / 3000) * (h % 2 ? 1 : 0.7), { V: [-1.2, 1.4], n: 14 }) },
  dist: { at: [40, 47], v: 0.34, pan: 0, send: 0.08, a: 0.006, z: 0.05, loop: 1, f: f => { const F = Math.round(f / 2) * 2, o = new Float32Array(R), x = new Float32Array(R * 2); for (let i = 0; i < R * 2; i++) { const s = q => 2 * ((i * q / R) % 1) - 1; x[i] = Math.tanh(2.6 * (s(F) + 0.8 * s(F * 1.5) + 0.5 * s(F * 2 + 1))); } low(low(x, 2300), 3000); let p = 1e-6; for (let i = 0; i < R; i++) { o[i] = x[i + R]; p = Math.max(p, Math.abs(o[i])); } for (let i = 0; i < R; i++) o[i] *= 0.8 / p; o.F = F; return o; } },
};
/** One character in a drum line each: [level, pan, room, how it is made]. */
export const DRUMS = {
  k: [0.85, 0, 0.03, () => trim(thump(150, 47, 0.028, 0.1, 0.35))], K: [1, 0, 0.02, () => trim(thump(190, 50, 0.022, 0.12, 0.6))], h: [0.9, 0, 0.12, () => trim(low(thump(78, 41, 0.03, 0.085), 300))],
  s: [0.42, 0.06, 0.18, () => trim(mix(thump(230, 175, 0.02, 0.05, 0.3, 0.3), high(noise(0.3, 0.055), 1500), 0.7))], b: [0.2, 0.1, 0.16, () => trim(high(low(noise(0.22, 0.05, 0.012), 6500), 1200))], c: [0.36, -0.08, 0.3, () => { const o = buf(0.36); for (const [t, d, v] of [[0, 0.005, 0.7], [0.011, 0.005, 0.8], [0.023, 0.055, 1]]) mix(o, noise(0.3, d), v, t); return trim(low(high(o, 850), 5200)); }],
  r: [0.32, 0.3, 0.2, () => trim(struck(1, 0.09, [[1720, 1, 0.009], [520, 0.7, 0.016], [2900, 0.3, 0.005]]))], t: [0.13, 0.26, 0.05, () => trim(high(noise(0.07, 0.014), 6200))], T: [0.13, 0.26, 0.1, () => trim(high(noise(0.42, 0.09), 5600))], z: [0.16, -0.36, 0.08, () => trim(high(noise(0.11, 0.022, 0.016), 5200))],
  g: [0.46, -0.24, 0.14, () => trim(thump(372, 316, 0.02, 0.085, 0.3))], G: [0.52, -0.3, 0.14, () => trim(thump(246, 204, 0.02, 0.11, 0.25))], p: [0.36, -0.2, 0.16, () => trim(mix(thump(470, 400, 0.01, 0.025, 0, 0.16), high(noise(0.16, 0.02), 900), 0.7))],
  w: [0.32, 0.36, 0.22, () => trim(struck(1, 0.16, [[1180, 1, 0.026], [2710, 0.4, 0.012]]))], W: [0.32, 0.28, 0.22, () => trim(struck(1, 0.18, [[830, 1, 0.03], [1910, 0.4, 0.014]]))], x: [0.24, 0.32, 0.2, () => { const o = buf(0.12); for (const t of [0, 0.017]) mix(o, struck(1, 0.08, [[2350, 1, 0.011], [3300, 0.5, 0.007]]), t ? 1 : 0.6, t); return trim(o); }],
  m: [0.62, 0.2, 0.2, () => trim(thump(196, 122, 0.05, 0.14, 0.2))], M: [0.78, -0.16, 0.22, () => trim(thump(132, 74, 0.06, 0.2, 0.2))], j: [0.16, 0.3, 0.16, () => trim(mix(high(noise(0.26, 0.04), 5800), struck(1, 0.26, [[6100, 0.3, 0.06], [7450, 0.3, 0.05], [8900, 0.2, 0.05]]), 1))],
  q: [0.22, 0.12, 0.3, () => trim(struck(1, 0.06, [[2600, 1, 0.006], [4100, 0.4, 0.004]]))], C: [0.3, 0.1, 0.3, () => crash(1.9)], S: [0.18, 0.06, 0.18, () => trim(mix(thump(230, 180, 0.02, 0.03, 0, 0.12), high(noise(0.12, 0.022), 1700), 0.8))],
};
const crash = s => { const o = noise(s, s * 0.2); mix(o, struck(1, s, [[3170, 0.2, 0.5], [4210, 0.2, 0.45], [5430, 0.2, 0.4], [6680, 0.18, 0.34], [7920, 0.14, 0.3]]), 0.7); return trim(high(o, 2600), 0.9, 0.002, 0.2); };
/** One-off noises for stings. */
export const HITS = {
  crash: [0.3, () => crash(2.2)], swell: [0.26, () => crash(1.5).reverse()], boom: [0.95, () => trim(mix(thump(96, 33, 0.09, 0.36, 0.3, 1.9), low(noise(1.2, 0.18), 260), 0.8), 0.9, 0.002, 0.2)],
  rise: [0.2, () => { const o = buf(1.7), n = o.length; let y = 0, z = 0; for (let i = 0; i < n; i++) { const p = i / n, k = 1 - Math.exp(-TAU * (260 * 2 ** (p * 4.6)) / R); y += k * (rnd() - y); z += k * 0.35 * (y - z); o[i] = (y - z) * p ** 1.6; } return trim(o, 0.9, 0.01, 0.02); }],
};
export const RATE = R;
