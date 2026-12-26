// The puppeteer: turns a pose into joint rotations. Limbs can be posed by angle or sent to a target
// (a hand to the chin, a foot to the floor) and the elbow or knee is solved for.
import { clamp, lerp } from './geo.js';

export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qinv = q => [-q[0], -q[1], -q[2], q[3]];
export const qrot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
/** Euler angles in x, y, z order, the same as three.js. */
export const qeul = (x, y, z) => { const a = Math.cos(x / 2), b = Math.cos(y / 2), c = Math.cos(z / 2), d = Math.sin(x / 2), e = Math.sin(y / 2), f = Math.sin(z / 2); return [d * b * c + a * e * f, a * e * c - d * b * f, a * b * f + d * e * c, a * b * c - d * e * f]; };
export const qlerp = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = [0, 1, 2, 3].map(i => a[i] + (b[i] * s - a[i]) * t), l = Math.hypot(...q) || 1; return q.map(v => v / l); };
const qbasis = (x, y, z) => { const t = x[0] + y[1] + z[2]; let s; if (t > 0) { s = 0.5 / Math.sqrt(t + 1); return [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]; } if (x[0] > y[1] && x[0] > z[2]) { s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); return [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } if (y[1] > z[2]) { s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); return [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Two-bone solve from S to W. pole: which way the joint points. leg: knees bend the other way from elbows. */
function twoBone(S, W, l1, l2, pole, leg, maxStretch = 1) {
  const d = sub(W, S), D0 = Math.hypot(...d) || 1e-5, st = clamp(D0 / ((l1 + l2) * 0.998), 1, maxStretch); l1 *= st; l2 *= st;
  const D = clamp(D0, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.9985), n = mul(d, 1 / D0); let p = sub(pole, mul(n, dot(pole, n))); if (Math.hypot(...p) < 1e-3) p = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]; p = nrm(p);
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), E = add(add(S, mul(n, a)), mul(p, h)), W2 = add(S, mul(n, D)), u = nrm(sub(E, S)), f = nrm(sub(W2, E)), c = clamp(dot(u, f), -1, 1);
  let z = sub(f, mul(u, c)); z = Math.hypot(...z) < 0.02 ? (leg ? p : mul(p, -1)) : mul(z, leg ? -1 : 1); z = nrm(sub(z, mul(u, dot(z, u)))); const y = mul(u, -1), x = crs(y, z), th = Math.acos(c) * (leg ? 1 : -1);
  return { q: qbasis(x, y, z), bend: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], st };
}
const N = 17, ID = [0, 0, 0, 1];
const I = Object.fromEntries(['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'].map((n, i) => [n, i]));

/** Run a pose function and solve it. a: the avatar (rest joints, frame, head). */
export function solve(fn, t, a) {
  const E = new Float32Array(N * 3), F = a.F, R = a.rest, o = { hip: [0, 0, 0], plant: 1, rate: 9, st: [1, 1], hold: 0, feet: [[0, 0, 0, 0.16, 0], [0, 0, 0, 0.16, 0]], q: null }, H = [null, null];
  const s = (b, x, y, z) => { const i = I[b] * 3; E[i] = x; E[i + 1] = y; E[i + 2] = z; };
  s.hip = (x, y, z) => { o.hip = [x, y, z]; }; s.fast = k => { o.rate = k; }; s.free = () => { o.plant = 0; };
  /** Feet, left then right: [outward, up, forward, toe-out, heel lift] from where they rest. */
  s.feet = (l, r = l) => { o.feet = [l, r]; };
  /** Hand target. x is outward for either hand. space: 'head' (head units), 'chest', 'hips' or 'body' (metres). */
  s.hand = (side, space, p, v = {}) => { if (side !== 'R') H[0] = { space, p, ...v }; if (side !== 'L') H[1] = { space, p, ...v }; if (space === 'head') o.hold = 1; };
  fn(s, t, a); E[I.armL * 3 + 2] += F.out; E[I.armR * 3 + 2] -= F.out;
  const q = Array.from({ length: N }, (_, i) => (E[i * 3] || E[i * 3 + 1] || E[i * 3 + 2] ? qeul(E[i * 3], E[i * 3 + 1], E[i * 3 + 2]) : ID)); o.q = q;
  if (H[0] || H[1]) {
    const hp = add(R[0], o.hip), hq = q[0], sp = add(hp, qrot(hq, sub(R[1], R[0]))), sq = qmul(hq, q[1]), cp = add(sp, qrot(sq, sub(R[2], R[1]))), cq = qmul(sq, q[2]), np = add(cp, qrot(cq, sub(R[3], R[2]))), nq = qmul(cq, q[3]), dp = add(np, qrot(nq, sub(R[4], R[3]))), dq = qmul(nq, q[4]), ci = qinv(cq);
    H.forEach((h, k) => {
      if (!h) return; const m = k ? -1 : 1, A = k ? 8 : 5, f = v => [v[0] * m, v[1], v[2]], sq2 = { head: dq, chest: cq, hips: hq, body: ID }[h.space], p0 = f(h.p);
      const W = h.space === 'head' ? add(dp, qrot(dq, [p0[0] * F.hs, p0[1] * F.hs + F.hc - F.headY, p0[2] * F.hs])) : h.space === 'body' ? p0 : add(h.space === 'chest' ? cp : hp, qrot(sq2, p0)), S = add(cp, qrot(cq, sub(R[A], R[2])));
      const r = twoBone(S, W, F.arm * 0.5, F.arm * 0.5, qrot(cq, f(h.pole || [0.75, -0.6, -0.35])), false, h.stretch ?? 1.45), fw = qmul(r.q, r.bend); q[A] = qmul(ci, r.q); q[A + 1] = r.bend; o.st[k] = r.st;
      if (h.dir) { const y = mul(nrm(qrot(sq2, f(h.dir))), -1); let x = qrot(sq2, f(h.palm || [-1, 0, 0])); x = mul(x, -m); x = sub(x, mul(y, dot(x, y))); if (Math.hypot(...x) < 0.05) x = crs(y, [0, 0, 1]); x = nrm(x); q[A + 2] = qmul(qinv(fw), qbasis(x, y, crs(x, y))); }
    });
  }
  return o;
}
/** Plant the feet: solve both legs from the hips as they are now. Writes leg, shin and foot rotations. */
export function plant(a, hipQ, hip, feet, out) {
  const F = a.F, R = a.rest, hp = add(R[0], hip), hi = qinv(hipQ);
  for (let k = 0; k < 2; k++) {
    const m = k ? -1 : 1, L = k ? 14 : 11, ft = feet[k], yaw = ft[3] * m, W = [m * (F.lx + ft[0]), F.ank + ft[1], ft[2]], S = add(hp, qrot(hipQ, sub(R[L], R[0]))), r = twoBone(S, W, F.hip - F.knee, F.knee - F.ank, [Math.sin(yaw) * 0.9 + m * 0.06, 0, Math.cos(yaw)], true, 1.06);
    out[L] = qmul(hi, r.q); out[L + 1] = r.bend; out[L + 2] = qmul(qinv(qmul(r.q, r.bend)), qmul(qeul(0, yaw, 0), qeul(ft[4], 0, 0)));
  }
}
export { I as JOINT, ID as QID, lerp };
