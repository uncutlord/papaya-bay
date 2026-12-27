// Two people meeting in the middle, for a kiss or a hug. Heads are big and heights differ, so how close they stand depends on both of them.
// The scenes of a season and everyday life share this.
import * as THREE from 'three';
import { clamp } from './geo.js';

const V = () => new THREE.Vector3(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const HUG = { lidL: 0, lidR: 0, sqL: 0.5, sqR: 0.5, jaw: 0, pout: 0, press: 0, mL: 0.75, mR: 0.75, mw: 0.1, brL: 0.35, brR: 0.35, blush: 0.7, hy: 0, hp: 0, ht: 0 }, KISS = { heart: 0, lidL: 0, lidR: 0, sqL: 0.25, sqR: 0.25, pout: 1, jaw: 0, press: 0, mL: 0.1, mR: 0.1, mw: -0.6, brL: 0.3, brR: 0.3, blush: 0.8, hy: 0, hp: 0, ht: 0 };
/** Fast asleep. */
export const ASLEEP = { lidL: 0, lidR: 0, sqL: 0.15, sqR: 0.15, jaw: 0.07, pout: 0.1, press: 0, mL: 0.18, mR: 0.18, mw: -0.35, brL: 0.12, brR: 0.12, hy: 0, hp: 0, ht: 0 };
/** Both have a home: [x, z, facing], where they go back to afterwards. az: where the camera is, so that faces open towards it. */
export function embrace(a, b, p, sec, az) {
  const wide = r => r.av.HD.W * r.av.F.hs * r.av.F.scale, d = p === 'hug' ? clamp(wide(a) + wide(b) + 0.09, 0.52, 0.72) : 0.56, mx = (a.home[0] + b.home[0]) / 2, mz = (a.home[1] + b.home[1]) / 2, ux = b.home[0] - a.home[0], uz = b.home[1] - a.home[1], l = Math.hypot(ux, uz) || 1, X = ux / l, Z = uz / l;
  // a kiss opens a little towards the camera, eyes closed, and the lips find each other whatever their heights
  if (p === 'kiss') { const e = 0.36, ce = Math.cos(e), fx = Math.sin(az) * Math.sin(e), fz = Math.cos(az) * Math.sin(e), up = (b.av.lips(V()).y - a.av.lips(V()).y); for (const [r, q] of [[a, 1], [b, -1]]) { const dx = q * X * ce + fx, dz = q * Z * ce + fz, f = r.av.HD.front(0, r.av.HD.mouthY) * r.av.F.hs * r.av.F.scale; r.av.group.rotation.y = Math.atan2(dx, dz); r.av.open = 0.86; r.av.manual = KISS; r.slide = [mx - dx * f, mz - dz * f, sec]; if (!r.lips) r.lips = { x: mx, z: mz, up: clamp(q * up, -0.34, 0.34) }; } return; }
  // a hug opens towards the camera too, so both faces can be seen
  const e = p === 'hug' ? 0.98 : 0, cx = Math.sin(az) * Math.sin(e), cz = Math.cos(az) * Math.sin(e), ce = Math.cos(e); for (const [r, q] of [[a, 1], [b, -1]]) { r.slide = [mx - q * X * d / 2, mz - q * Z * d / 2, sec]; r.av.group.rotation.y = Math.atan2(q * X * ce + cx, q * Z * ce + cz); r.av.open = e ? 0.86 : 0; r.av.manual = e ? HUG : null; if (e) r.hug = 1; }
}
const lp = V();
/** Nudge somebody until their lips are where the kiss is. */
const meet = (r, dt) => { const m = r.av.lips(lp), k = 1 - Math.exp(-dt * 6); r.slide[0] = r.pos.x + r.lips.x - m.x; r.slide[1] = r.pos.z + r.lips.z - m.z; r.av.rise += (r.lips.up * (r.lips.up > 0 ? 0.55 : 0.3) - r.av.rise) * k; };
/** Slide towards where they should be, hold it, and step back. open: how far they turn to the camera afterwards. */
export function glide(r, dt, open) {
  const s = r.slide, k = 1 - Math.exp(-dt * 9); r.pos.x += (s[0] - r.pos.x) * k; r.pos.z += (s[1] - r.pos.z) * k; if (r.lips) meet(r, dt); if (s[2] !== undefined && (s[2] -= dt) <= 0) { if (r.lips || r.hug) { r.lips = null; r.hug = 0; r.av.manual = null; } r.slide = r.home ? [r.home[0], r.home[1]] : null; if (r.home && open !== undefined) r.av.open = open; } if (s[2] === undefined && r.home) { r.av.rise *= 1 - k; r.av.group.rotation.y += wrap(r.home[2] - r.av.group.rotation.y) * k; }
}
