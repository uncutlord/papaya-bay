// Sculpted heads. A head is built from the drawings a character artist would make first: a front view, a side view and a
// view from above at every height. Each outline is a smooth curve through anatomical landmarks (crown, hairline, brow,
// temple, cheekbone, jaw corner, chin), so a slider moves a landmark and the form around it follows. The planes under the
// jaw are cut in, the nose, lips, brow and eye sockets are modelled on top, and the skull melts into the neck.
import { Geo, lerp, clamp, smooth, TAU } from './geo.js';

/** How big the head is on its body. */
export const headSize = v => lerp(1.02, 1.24, v ?? 0.5);
/** Half-width of head the face is measured in (metres, before head size). */
export const FACE = 0.315;
const PI = Math.PI;
/*  Face shapes. Each number moves one landmark; 0 is the neutral head.
    skull: width of the cranium | fore: forehead width | foreH: forehead height | temp: temples | bone: cheekbone width | cheek: fullness under
    the cheekbone | jaw: width at the jaw corner | jawY: height of that corner | chinW: chin width | chinL: chin length | len: face length | sharp: how crisp the jaw is */
export const SHAPES = [
  ['Round', { skull: 0.03, bone: 0.045, cheek: 0.8, jaw: 0.09, chinW: 0.2, chinL: -0.014, len: -0.01, sharp: -0.5, jawY: 0.004 }],
  ['Oval', {}],
  ['Square', { fore: 0.02, bone: 0.0, cheek: -0.1, jaw: 0.13, chinW: 0.36, jawY: -0.014, chinL: -0.004, sharp: 0.45 }],
  ['Heart', { fore: 0.05, bone: 0.035, cheek: -0.15, jaw: -0.075, chinW: -0.24, chinL: 0.006, jawY: 0.012 }],
  ['Diamond', { fore: -0.07, temp: -0.03, bone: 0.065, cheek: -0.5, jaw: -0.05, chinW: -0.18, chinL: 0.008, sharp: 0.3 }],
  ['Triangle', { fore: -0.06, temp: -0.02, bone: -0.01, cheek: 0.35, jaw: 0.14, chinW: 0.24, jawY: -0.01 }],
  ['Oblong', { skull: -0.035, fore: -0.01, bone: -0.03, jaw: 0.03, chinW: 0.16, chinL: 0.012, len: 0.018, foreH: 0.008, jawY: -0.008 }],
  ['Wide cheeks', { bone: 0.07, cheek: 0.6, jaw: 0.02, chinW: 0, len: -0.006 }],
  ['Narrow', { skull: -0.05, fore: -0.05, bone: -0.07, cheek: -0.2, jaw: -0.06, chinW: -0.06, len: 0.012 }],
  ['Defined jaw', { bone: 0.03, cheek: -0.45, jaw: 0.1, chinW: 0.1, jawY: -0.012, chinL: 0.006, sharp: 0.9 }],
  ['Soft jaw', { cheek: 0.35, jaw: 0.02, chinW: 0.06, sharp: -0.7 }],
  ['Long chin', { cheek: -0.2, jaw: -0.02, chinW: -0.1, chinL: 0.024 }],
  ['Rounded chin', { jaw: 0.05, chinW: 0.5, chinL: 0.003, sharp: -0.4 }],
  ['Soft angular', { bone: 0.045, cheek: -0.55, jaw: 0.055, chinW: 0.02, chinL: 0.004, sharp: 0.5, jawY: -0.004 }],
  ['Full cheeks', { bone: 0.03, cheek: 1.2, jaw: 0.07, chinW: 0.02, len: -0.008, sharp: -0.4 }],
  ['Tapered', { fore: 0.02, bone: 0.02, cheek: -0.3, jaw: -0.1, chinW: -0.32, chinL: 0.01 }],
  ['Lantern', { skull: -0.02, bone: -0.01, jaw: 0.16, chinW: 0.6, jawY: -0.018, chinL: 0.012, sharp: 0.7 }],
  ['Button', { skull: 0.02, cheek: 0.7, jaw: 0.0, chinW: -0.1, chinL: -0.014, len: -0.014, sharp: -0.2 }],
];
/** The seven classic shapes come first in the creator. */
export const SHAPE_ORDER = [1, 0, 3, 4, 2, 6, 13, 9, 15, 5, 8, 10, 11, 12, 14, 7, 16, 17];
/** The noses in the order the creator shows them. */
export const NOSE_ORDER = [16, 17, 0, 18, 19, 8, 15, 12, 13, 22, 9, 1, 10, 5, 14, 2, 3, 4, 6, 7, 11, 20, 21];
/** Noses: `ink` is the pen mark (see Face.nose), L its length and W its width. P (how far it stands out), tip, turn and dip shape the modelled nose. */
export const NOSES = [
  ['Button', { L: 0.5, W: 0.8, P: 0.8, tip: 1, turn: 0.25, ink: 'button' }], ['Rounded', { L: 0.75, W: 1, P: 1.0, tip: 1.2, turn: 0, ink: 'round' }], ['Pointed', { L: 0.95, W: 0.74, P: 1.35, tip: 0.65, turn: 0.05, ink: 'point' }], ['Wide', { L: 0.8, W: 1.3, P: 0.92, tip: 1.25, turn: 0, ink: 'wide' }], ['Narrow', { L: 1.0, W: 0.66, P: 1.0, tip: 0.7, turn: 0, ink: 'slim' }], ['Upturned', { L: 0.7, W: 0.92, P: 1.1, tip: 0.95, turn: 0.75, ink: 'up' }], ['Downturned', { L: 1.05, W: 0.95, P: 1.2, tip: 0.9, turn: -0.65, ink: 'hook' }], ['Long', { L: 1.25, W: 0.95, P: 1.1, tip: 0.95, turn: -0.15, ink: 'long' }], ['Short straight', { L: 0.6, W: 0.8, P: 0.8, tip: 0.85, turn: 0.1, ink: 'dash' }], ['Small curve', { L: 0.9, W: 0.7, P: 0.9, tip: 0.8, turn: 0.15, ink: 'curve' }], ['Flat', { L: 0.7, W: 1.2, P: 0.5, tip: 1.05, turn: 0.1, ink: 'flat' }], ['Defined bridge', { L: 1.1, W: 0.9, P: 1.2, tip: 0.85, turn: 0, ink: 'bridge' }], ['Small triangle', { L: 0.7, W: 0.9, P: 1.0, tip: 0.72, turn: 0, ink: 'tri' }], ['Soft dab', { L: 0.62, W: 0.85, P: 0.82, tip: 1.05, turn: 0.3, ink: 'dab' }], ['Bulb', { L: 0.8, W: 1.05, P: 1.25, tip: 1.6, turn: 0, ink: 'bulb' }], ['Two dots', { L: 0.36, W: 0.72, P: 0.55, tip: 0.78, turn: 0.5, ink: 'dots' }], ['Tiny dot', { L: 0.5, W: 0.7, P: 0.7, tip: 1, turn: 0.2, ink: 'dot' }], ['Dot and shine', { L: 0.5, W: 0.8, P: 0.8, tip: 1, turn: 0.2, ink: 'shine' }], ['Shine', { L: 0.5, W: 0.9, P: 0.9, tip: 1, turn: 0.2, ink: 'lit' }], ['Little tick', { L: 0.6, W: 0.8, P: 0.8, tip: 0.9, turn: 0.1, ink: 'tick' }], ['Big smile line', { L: 0.6, W: 1.2, P: 0.9, tip: 1.2, turn: 0, ink: 'smile' }], ['No nose', { L: 0.5, W: 0.8, P: 0.25, tip: 1, turn: 0, ink: 'none' }], ['Bold J', { L: 0.95, W: 0.8, P: 0.95, tip: 0.9, turn: 0, ink: 'jay' }],
];
/** How far the chin drops with the mouth wide open (metres). */
export const JAW = 0.017;
export const MORPHS = ['jaw', 'puff', 'chkL', 'chkR', 'nose', 'pout', 'brow'];

/* ---------- drawing tools ---------- */
/** Smooth curve through [height, value] points, highest first or last, written into a table of n values from y0 to y1. */
const TAB = 176, Y0 = -0.4, Y1 = 0.36, STEP = (Y1 - Y0) / (TAB - 1);
const draw = P => {
  P = P.slice().sort((a, b) => a[0] - b[0]); const n = P.length, x = P.map(p => p[0]), y = P.map(p => p[1]), h = [], a = new Float64Array(n), c = new Float64Array(n), u = new Float64Array(n); for (let i = 0; i < n - 1; i++) h.push(x[i + 1] - x[i]);
  // natural cubic spline: the smoothest line through the landmarks, with no change of curvature where one piece meets the next
  for (let i = 1; i < n - 1; i++) { const p = 2 * (h[i - 1] + h[i]) - h[i - 1] * u[i - 1]; u[i] = h[i] / p; a[i] = (3 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]) - h[i - 1] * a[i - 1]) / p; } for (let i = n - 2; i > 0; i--) c[i] = a[i] - u[i] * c[i + 1];
  const T = new Float32Array(TAB); for (let k = 0, i = 0; k < TAB; k++) { const q = Y0 + k * STEP; if (q <= x[0]) { const b = (y[1] - y[0]) / h[0] - h[0] * (2 * c[0] + c[1]) / 3; T[k] = y[0] + b * (q - x[0]); continue; } if (q >= x[n - 1]) { const b = (y[n - 1] - y[n - 2]) / h[n - 2] + h[n - 2] * (c[n - 2] + 2 * c[n - 1]) / 3; T[k] = y[n - 1] + b * (q - x[n - 1]); continue; } while (q > x[i + 1]) i++; const d = q - x[i], b = (y[i + 1] - y[i]) / h[i] - h[i] * (2 * c[i] + c[i + 1]) / 3; T[k] = y[i] + b * d + c[i] * d * d + (c[i + 1] - c[i]) / (3 * h[i]) * d * d * d; } return T;
};
const read = (T, y) => { const u = clamp((y - Y0) / STEP, 0, TAB - 1.001), i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); };
/** Melt two masses together, or cut one with another and round the edge: k is how far the join spreads. */
const melt = (a, b, k) => { const h = k - Math.abs(a - b); return (a < b ? a : b) - (h > 0 ? h * h / (4 * k) : 0); }, cut = (a, b, k) => -melt(-a, -b, k);
const bump = (x, y, rx, ry) => { const d = (x / rx) ** 2 + (y / ry) ** 2; return d > 7 ? 0 : Math.exp(-d); };
/** Where a slider sits between its ends, from -1 to 1. */
const off = v => ((v ?? 0.5) - 0.5) * 2;

/** The sculpt: a function giving how far any point is from the skin, and where the features go. */
function sculpt(look) {
  const f = look.face, s = SHAPES[f.shape]?.[1] || {}, g = k => s[k] || 0, M = clamp(f.masc ?? 0.5), m = (M - 0.5) * 2, W = 1 + off(f.width) * 0.075, H = 1 + off(f.height) * 0.075;
  // landmarks
  const skull = 1 + g('skull'), fore = 1 + g('fore') + off(f.fore) * 0.09, temp = 1 + g('temp') + off(f.temple) * 0.05, bone = 1 + g('bone') * 0.8 + off(f.bone) * 0.06, cheek = 0.35 + g('cheek') * 0.8 + off(f.cheeks) * 1.2 - 0.15 * m, jaw = 1 + g('jaw') * 0.3 + off(f.jaw) * 0.075, chinW = 1 + g('chinW') * 0.42 + off(f.chinW) * 0.26, chinL = g('chinL') * 0.8 + off(f.chin) * 0.022 + 0.002 * m, len = g('len') * 0.9 + 0.003 * m, foreH = g('foreH') + off(f.brow) * 0.032 - 0.004 * m, sharp = clamp(-0.25 + g('sharp') * 0.7 + off(f.sharp) * 0.8 + 0.15 * m, -1, 1.4);
  const yB = 0.05, yC = -0.055 - len * 0.2, yK = -0.246 - len * 0.8 - chinL * 0.9, y0 = 0.025, top = 0.318 + foreH, w0 = 0.229 * skull, wb = 0.2245 * bone, yG = lerp(yC, yK, lerp(0.5, 0.57, M)) + g('jawY') * 0.8;
  // front view: half-width at each height. Down the cheek the line keeps turning in, gently on a soft face, late and firmly on a strong one
  const JAWS = [[0, 1, 1, 0, 0], [0.12, 0.984, 0.99, 0, 0.3], [0.24, 0.946, 0.966, 0.1, 0.8], [0.38, 0.876, 0.922, 0.45, 1], [0.52, 0.778, 0.852, 0.9, 0.7], [0.66, 0.652, 0.742, 1, 0.3], [0.8, 0.496, 0.586, 0.7, 0], [0.92, 0.342, 0.424, 0.25, 0], [1, 0.226, 0.3, 0, 0], [1.2, 0.07, 0.1, 0, 0]], yJ = g('jawY'), lo = t => lerp(yC, yK, t);
  const VW = draw([[0.36, 0.181 * skull], [0.2, 0.211 * skull], [0.1, 0.227 * skull], [y0, w0], [-0.018, lerp(0.2255 * temp, wb, 0.4)], ...JAWS.map(([t, a, c, kj_, kc]) => [lerp(yC, yK, t) + yJ * kj_ * 0.8, wb * lerp(a, c, M) * (1 + (jaw - 1) * kj_) * (1 + (chinW - 1) * smooth(0.6, 1, t)) + 0.0046 * cheek * kc])]);
  // side view, front line: forehead, brow, bridge of the nose, lips, chin (the nose itself is modelled on top)
  const zc = -0.036, zf = 0.2075 - 0.002 * m, VF = draw([[0.36, zf - 0.004], [0.2, zf - 0.001], [0.12, zf], [0.06, zf + 0.0005], [y0, zf - 0.0008], [-0.012, zf - 0.0042], [-0.04, zf - 0.0058], [yC - 0.012, zf - 0.0042], [lo(0.24), zf - 0.0028], [lo(0.39), zf - 0.0026], [lo(0.52), zf - 0.0052], [lo(0.66), zf - 0.0118], [lo(0.78), zf - 0.0152 + 0.003 * m], [lo(0.88), zf - 0.0212 + 0.005 * m], [lo(0.97), zf - 0.036 + 0.006 * m], [lo(1.12), zf - 0.068]]);
  // side view, back line: the back of the skull, then in to the nape
  const VB = draw([[0.36, -0.28], [0.2, -0.283], [0.12, -0.2835], [y0, -0.2835], [-0.02, -0.2795], [-0.06, -0.269], [-0.1, -0.251], [-0.14, -0.224], [-0.19, -0.182], [-0.26, -0.14], [-0.4, -0.11]]);
  // view from above: where the head is widest, and how square its front is
  const VM = draw([[0.36, zc], [0.13, zc], [y0, zc], [-0.02, -0.029], [yC, -0.017], [lo(0.27), -0.012], [lo(0.55), -0.022], [lo(0.8), -0.02], [-0.4, -0.02]]), VN = draw([[0.36, 2.24], [0.13, 2.24], [y0, 2.24], [-0.02, 2.27], [yC, 2.33], [lo(0.25), 2.36 + 0.05 * cheek], [lo(0.47), 2.42 + 0.05 * cheek], [lo(0.68), 2.38 + 0.04 * M], [lo(0.88), 2.26 + 0.22 * M], [lo(1), 2.32 + 0.3 * M], [lo(1.4), 2.4]]);
  // features sit on their own landmarks
  const eyeX = lerp(0.083, 0.124, look.eyes.gap), eyeY = lerp(-0.075, -0.003, look.eyes.y), noseY = lerp(-0.126, -0.087, look.nose.y) - len * 0.4, mouthY = lerp(-0.173, -0.133, look.mouth.y) - len * 0.6 - chinL * 0.3;
  const N = look.nose, S = NOSES[N.style]?.[1] || NOSES[0][1], P = 0.0168 * S.P ** 0.6 * lerp(0.45, 1.8, N.proj), nw = lerp(0.74, 1.16, N.width) * (0.9 + 0.1 * S.tip), yT = noseY + 0.003 + S.turn * 0.006, yR = yT + 0.06, hd = top - y0;
  const kj = lerp(0.092, 0.034, clamp((sharp + 1) / 2.4)), yk = 1 / H, xk = 1 / W, slope = (yG - yK) / 0.19;
  // side view, lower line: along the jaw to its corner, up behind it towards the ear, then under the skull to the nape
  const VJ = draw([[-0.4, 0], [-0.3, -0.075], [-0.24, -0.118], [-0.18, -0.142], [-0.13, -0.15], [-0.092, -0.151], [-0.055, lerp(yG, -0.15, 0.4)], [-0.02, yG - 0.004], [0.03, lerp(yG, yK, 0.34)], [0.085, lerp(yG, yK, 0.72)], [0.125, lerp(yG, yK, 0.93)], [0.155, yK], [0.2, yK + 0.004], [0.3, yK + 0.02]]);
  /** Everything but the small forms on the face. */
  const base = (x, y, z) => {
    x = Math.abs(x) * xk; y *= yk; let d;
    if (y > y0) { const w = w0 * (1 + (lerp(skull, fore, 0.85) / skull - 1) * smooth(-0.02, 0.1, z) * smooth(y0, y0 + 0.08, y)), Z = z - zc, dz = Z > 0 ? zf - zc : 0.2835 + zc, n2 = Z > 0 ? 2.24 : 2.12, fr = Z * Z / (x * x + Z * Z + 1e-9), p = lerp(2.16, Z > 0 ? 2.2 : 2.12, fr), q = ((x / w) ** n2 + (Math.abs(Z) / dz) ** n2) ** (p / n2) + ((y - y0) / hd) ** p, k = q ** (1 / p), r = Math.sqrt(x * x + Z * Z + (y - y0) * (y - y0)); d = k > 1e-6 ? r * (1 - 1 / k) : -hd; }
    else { const w = Math.max(0.012, read(VW, y)), zm = read(VM, y), Z = z - zm, n = Z > 0 ? read(VN, y) : 2.12, dz = Math.max(0.03, Z > 0 ? read(VF, y) - zm : zm - read(VB, y)), k = ((x / w) ** n + (Math.abs(Z) / dz) ** n) ** (1 / n), r = Math.sqrt(x * x + Z * Z), e = 0.01, gw = (read(VW, y + e) - read(VW, y - e)) / (2 * e); d = (k > 1e-6 ? r * (1 - 1 / k) : -w) / Math.sqrt(1 + gw * gw * 0.8); }
    // under the jaw: one plane from the chin back to the jaw corners, hollowed a little towards the throat
    const J = read(VJ, z); return cut(d, (J - kj * 0.25 - y) * 0.88, kj + 0.04 * smooth(-0.03, -0.12, z));
  };
  /** The small forms, as a push outwards at a point of the surface. */
  const relief = (x, y, z) => {
    if (z < 0.02) return 0; x = Math.abs(x) * xk; y *= yk; const on = smooth(0.02, 0.09, z); let d = 0;
    d -= 0.0022 * bump(x - 0.104, y - eyeY + 0.004, 0.058, 0.036);                          // eye sockets and the dip between the brows
    d += (0.0008 + 0.0018 * M) * bump(x - 0.085, y - eyeY - 0.062, 0.07, 0.02);                                                  // brow
    d += 0.0042 * bump(x - 0.158, y - yC + 0.026, 0.05, 0.034) * (1 + 0.6 * off(f.bone));                                       // cheekbone
    d -= 0.0032 * (1 - 0.7 * clamp(cheek, -1, 1.4)) * bump(x - 0.15, y + 0.138, 0.045, 0.036);                                    // the hollow under it
    d += 0.0036 * bump(x, y - mouthY - 0.008, 0.034, 0.0085) + 0.0042 * bump(x, y - mouthY + 0.0105, 0.029, 0.0088) - 0.0026 * bump(x, y - mouthY + 0.031, 0.04, 0.0115); // lips and the fold beneath
    d += 0.004 * bump(x, y - yK - 0.031, 0.04 * chinW, 0.021);                                                   // chin
    if (x < 0.06 && y < yR + 0.02 && y > noseY - 0.045) { // nose: a bridge that widens to a rounded tip, wings beside it, a clean undercut
      const t = clamp((yR - y) / (yR - yT - 0.007)), rise = lerp(t ** 1.75, t ** 1.2, M), v = clamp((yT + 0.002 - y) / (0.021 + 0.004 * S.tip)), under = Math.sqrt(Math.max(0, 1 - v * v)) * smooth(1, 0.8, v), wd = lerp(0.0125, 0.0205 * S.tip ** 0.5, t * t) * nw; d += P * rise * under * Math.exp(-((x / wd) ** 2)); d += P * 0.4 * bump(x - 0.018 * nw, y - yT + 0.007, 0.0085 * nw, 0.0085);
    }
    return d * on;
  };
  const bd = look.body || {}, hs = headSize(f.size), n0 = (0.056 + 0.008 * (bd.build ?? 0.4)) / hs, NK = { y0: -0.5, y1: -0.13, rx0: n0, rx1: n0 * 1.18 + 0.006, rz0: 0.0535 / hs, rz1: 0.084, z0: 0.004 / hs, z1: -0.045 };
  /** The neck: a column that leans forward, thickening where its muscles run up behind the ears. */
  const neckAt = y => { const t = clamp((y - NK.y0) / (NK.y1 - NK.y0)), e = t * t * (1.6 - 0.6 * t); return [lerp(NK.rx0, NK.rx1, e), lerp(NK.rz0, NK.rz1, e), lerp(NK.z0, NK.z1, smooth(0.15, 1, t))]; };
  const neck = (x, y, z) => { const [rx, rz, c] = neckAt(y), a = x / rx, b = (z - c) / rz, k = Math.sqrt(a * a + b * b); return k > 1e-6 ? Math.sqrt(x * x + (z - c) * (z - c)) * (1 - 1 / k) : -rx; };
  return { base, relief, neck, neckAt, W, H, eyeX: eyeX * W, eyeY: eyeY * H, noseY: noseY * H, mouthY: mouthY * H, chinY: (yK + 0.036) * H, jawY: yG * H, tipY: yT * H, S, nose: { pr: P, wd: 0.0195 * nw * W, S }, sharp, masc: M };
}

/* ---------- topology: columns gather at the middle of the face, rows gather between brow and chin ---------- */
const cum = (n, den) => { const D = [0]; for (let i = 0; i < 400; i++) D.push(D[i] + den((i + 0.5) / 400)); const T = D[400], out = new Float32Array(n + 1); let j = 0; for (let i = 0; i <= n; i++) { const t = i / n * T; while (j < 399 && D[j + 1] < t) j++; out[i] = (j + (t - D[j]) / (D[j + 1] - D[j] || 1)) / 400; } out[0] = 0; out[n] = 1; return out; };
const GRID = {}; const grid = q => (GRID[q] ??= (() => { const cols = q > 0.8 ? 32 : q > 0.45 ? 24 : 16, rows = q > 0.8 ? 54 : q > 0.45 ? 40 : 26, half = cum(cols, t => 0.42 + 3.0 * Math.exp(-((t / 0.075) ** 2)) + 0.9 * Math.exp(-(((t - 0.3) / 0.2) ** 2))), az = new Float32Array(cols * 2 + 1); for (let i = 0; i <= cols; i++) { az[cols + i] = half[i] * PI; az[cols - i] = -half[i] * PI; } const th = cum(rows, t => 0.5 + 1.1 * Math.exp(-(((t - 0.63) / 0.09) ** 2)) + 1.0 * Math.exp(-(((t - 0.78) / 0.07) ** 2))).map(v => v * PI); return { nu: cols * 2, nv: rows, az, th }; })());
const find = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1) { const m = (a + b) >> 1; A[m] <= v ? (a = m) : (b = m); } return a; };

/** Everything later parts need to know about a head: its surface, its anchors and its mesh. */
export function makeHead(look, q = 1) {
  const K = sculpt(look), { base, relief } = K, G = grid(q), { nu, nv, az, th } = G, w1 = nu + 1, h0 = nu >> 1, R = new Float32Array(w1 * (nv + 1)), hs = headSize(look.face.size);
  /** Distance from the middle of the head to the skin along a direction. */
  const reach = (dx, dy, dz, guess = 0.28) => { let a = 0.05, b = 0.46, fa = base(dx * a, dy * a, dz * a), fb = base(dx * b, dy * b, dz * b), r = guess, side = 0; for (let k = 0; k < 30; k++) { const d = base(dx * r, dy * r, dz * r); if (Math.abs(d) < 0.000004) break; if (d > 0) { b = r; fb = d; if (side === 1) fa *= 0.5; side = 1; } else { a = r; fa = d; if (side === -1) fb *= 0.5; side = -1; } r = (a * fb - b * fa) / (fb - fa); } return r + relief(dx * r, dy * r, dz * r); };
  for (let j = 0; j <= nv; j++) { const st = Math.sin(th[j]), ct = Math.cos(th[j]); for (let i = 0; i <= h0; i++) { const a = az[h0 + i]; R[j * w1 + h0 + i] = R[j * w1 + h0 - i] = reach(st * Math.sin(a), ct, st * Math.cos(a), j ? R[(j - 1) * w1 + h0 + i] : 0.29); } }
  for (const j of [0, nv]) { const v = R[j * w1 + h0]; for (let i = 0; i <= nu; i++) R[j * w1 + i] = v; }
  const top = R[0]; let bot = 0; for (let j = 0; j <= nv; j++) bot = Math.min(bot, Math.cos(th[j]) * R[j * w1 + h0]);
  /** distance from the centre to the skin in any direction, for hair and hats */
  const radius = (dx, dy, dz) => { const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, t = Math.acos(clamp(dy / l, -1, 1)), a = Math.atan2(dx, dz), i = find(az, a), j = find(th, t), u = (a - az[i]) / (az[i + 1] - az[i]), v = (t - th[j]) / (th[j + 1] - th[j]), p = j * w1 + i; return lerp(lerp(R[p], R[p + 1], u), lerp(R[p + w1], R[p + w1 + 1], u), v); };
  /** How far outside the skin a point is (negative: inside). */
  const sdf = (x, y, z) => { const r = Math.sqrt(x * x + y * y + z * z); return (r - radius(x, y, z)) * 0.94; };
  const HD = { look, hs, q, G, R, sdf, reach, ...K, W: 0, top, bot, radius, ed: K.sharp, earY: lerp(-0.095, K.eyeY - 0.052, 0.5), earZ: -0.022, jawHinge: [0, K.eyeY - 0.055, -0.02] };
  /** Skin and neck melted into one: what the under-jaw, the nape and the top of the neck are shaped by. */
  HD.join = (x, y, z) => melt(sdf(x, y, z), K.neck(x, y, z), 0.045);
  HD.scalp = (a, t, off = 0) => { const dx = Math.sin(t) * Math.sin(a), dy = Math.cos(t), dz = Math.sin(t) * Math.cos(a), r = radius(dx, dy, dz) + off; return [dx * r, dy * r, dz * r]; };
  // front of the face as a height map taken from the mesh itself, so anything laid on it sits on the real triangles
  HD.map = faceMap(HD); HD.front = (x, y) => HD.map.at(x, y); unroll(HD);
  HD.atY = y => { y = clamp(y, bot + 0.002, top - 0.002); const ray = (dx, dz) => { let r = 0.3; for (let k = 0; k < 6; k++) { const rr = radius(dx * r, y, dz * r), h2 = rr * rr - y * y; r = h2 > 1e-6 ? Math.sqrt(h2) : 0.01; } return r; }; return { w: ray(1, 0), f: ray(0, 1), b: ray(0, -1), c: 0, y }; };
  HD.W = HD.atY(0).w; HD.normal = p => { const e = 0.004, x = p[0], y = p[1], z = p[2], r = Math.hypot(x, y, z) || 1, k = radius(x, y, z) / r, X = x * k, Y = y * k, Z = z * k, a = [sdf(X + e, Y, Z) - sdf(X - e, Y, Z), sdf(X, Y + e, Z) - sdf(X, Y - e, Z), sdf(X, Y, Z + e) - sdf(X, Y, Z - e)], l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /** Skin at turn a (0 = front) and height t (0 crown, 8 underside), for beards. */
  HD.surf = (t, a) => { const v = clamp(t / 8), y = lerp(top, bot, 0.5 - 0.5 * Math.cos(v * PI)), e = HD.atY(y), n = 2.3, sx = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / n), sc = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / n), x = sx * e.w, z = sc * (sc > 0 ? e.f : e.b), r = Math.hypot(x, y, z) || 1, k = radius(x, y, z) / r; return [x * k, y * k, z * k]; };
  { const n = K.nose, y = K.noseY; let tz = 0; for (let k = -3; k <= 3; k++) tz = Math.max(tz, HD.front(0, y + k * 0.004)); n.tipZ = tz; }
  return HD;
}

/* ---------- how skin moves: one set of pushes shared by the skin and by everything drawn on it ---------- */
const bell = (a, b, r) => Math.exp(-(a * a + b * b) / (r * r));
/** Add the push of expression channel m (see MORPHS), at strength k, for a rest point (x, y) of the skin. */
export function push(HD, m, k, x, y, out) {
  const ax = Math.abs(x), s = x < 0 ? -1 : 1, my = HD.mouthY, ny = HD.noseY;
  if (m === 0) { const e = smooth(my + 0.016, my - 0.07, y) * smooth(0.245, 0.12, ax); out[1] -= JAW * k * e; out[2] -= 0.004 * k * e; }
  else if (m === 1) { const e = bell(ax - 0.108, y - my - 0.004, 0.066); out[0] += s * 0.007 * k * e; out[2] += 0.007 * k * e; }
  else if (m === 2 || m === 3) return out;
  else if (m === 4) { const e = bell(ax * 0.8, y - ny, 0.036); out[1] += 0.005 * k * e; }
  else if (m === 5) { const e = bell(ax, y - my, 0.05); out[2] += 0.005 * k * e; }
  else { const e = Math.exp(-(((y - HD.eyeY - 0.105) / 0.055) ** 2)) * smooth(0.25, 0.17, ax); out[1] += 0.006 * k * e; }
  return out;
}

/** A grid of z over the front of the face, filled by drawing the head's own triangles into it. */
export function faceMap(HD) {
  const n = 128, x0 = -0.36, y0 = -0.36, st = 0.72 / (n - 1), Z = new Float32Array(n * n).fill(-1), { G, R } = HD, w1 = G.nu + 1, P = new Float32Array(w1 * (G.nv + 1) * 3);
  for (let j = 0; j <= G.nv; j++) for (let i = 0; i <= G.nu; i++) { const k = j * w1 + i, r = R[k], s = Math.sin(G.th[j]); P[k * 3] = s * Math.sin(G.az[i]) * r; P[k * 3 + 1] = Math.cos(G.th[j]) * r; P[k * 3 + 2] = s * Math.cos(G.az[i]) * r; }
  const tri = (P, a, b, c) => { a *= 3; b *= 3; c *= 3; const ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[c], cy = P[c + 1], den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) return; const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / st)), i1 = Math.min(n - 1, Math.floor((Math.max(ax, bx, cx) - x0) / st)), j0 = Math.max(0, Math.ceil((Math.min(ay, by, cy) - y0) / st)), j1 = Math.min(n - 1, Math.floor((Math.max(ay, by, cy) - y0) / st)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * st, y = y0 + j * st, u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const z = u * P[a + 2] + v * P[b + 2] + w * P[c + 2], k = j * n + i; if (z > Z[k]) Z[k] = z; } };
  const c0 = G.nu >> 1, lo = find(G.az, -1.75), hi = G.nu - lo; const draw = (P, j0 = 0, j1 = G.nv) => { for (let j = j0; j < j1; j++) for (let i = lo; i < hi; i++) { const k = j * w1 + i; tri(P, k, k + w1, k + 1); tri(P, k + 1, k + w1, k + w1 + 1); } };
  draw(P); const fill = () => { for (let j = 0; j < n; j++) { for (let i = (n >> 1); i < n; i++) if (Z[j * n + i] < -0.5) Z[j * n + i] = i > n >> 1 ? Z[j * n + i - 1] - 0.02 : -0.2; for (let i = (n >> 1) - 1; i >= 0; i--) if (Z[j * n + i] < -0.5) Z[j * n + i] = Z[j * n + i + 1] - 0.02; } }; fill();
  const at = (x, y) => { const u = clamp((x - x0) / st, 0, n - 1.001), v = clamp((y - y0) / st, 0, n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i; return (Z[k] * (1 - a) + Z[k + 1] * a) * (1 - b) + (Z[k + n] * (1 - a) + Z[k + n + 1] * a) * b; };
  return { n, x0, y0, st, Z, at, tri, draw, P, fill, base: Float32Array.from(Z) };
}

/** How the head is unrolled on to flat paper: sideways distances are measured along the skin from the middle of the face, so
 *  nothing painted on a cheek, or round towards an ear, is ever stretched. SPAN: how far round it goes. TALL, MIDY: how far up and down. */
export const SPAN = 0.48, TALL = 0.36, MIDY = -0.02;
export const skinU = s => clamp(0.5 + s / (2 * SPAN), 0.012, 0.988), skinV = y => 0.5 + (y - MIDY) / (2 * TALL);
function unroll(HD) {
  const { G, R, top, bot } = HD, w1 = G.nu + 1, h = G.nu >> 1, NY = 60, NS = 64, far = SPAN + 0.02, y0 = bot + 0.003, dy = (top - 0.003 - y0) / (NY - 1), S = new Float32Array(NY * (h + 1)), X = new Float32Array(NY * (NS + 1)), Z = new Float32Array(NY * (NS + 1)), rho = new Float32Array(NY * (h + 1));
  for (let i = 0; i <= h; i++) { let j = 0, last = 0.01; for (let r = NY - 1; r >= 0; r--) { const y = y0 + r * dy; while (j < G.nv - 1 && Math.cos(G.th[j + 1]) * R[(j + 1) * w1 + h + i] > y) j++; const a = R[j * w1 + h + i], b = R[(j + 1) * w1 + h + i], ya = Math.cos(G.th[j]) * a, yb = Math.cos(G.th[j + 1]) * b, t = (ya - y) / (ya - yb || 1); last = t > 1.02 ? last * 0.97 : lerp(Math.sin(G.th[j]) * a, Math.sin(G.th[j + 1]) * b, clamp(t)); rho[r * (h + 1) + i] = Math.max(last, 0.004); } }
  for (let r = 0; r < NY; r++) {
    const k = r * (h + 1), px = i => rho[k + i] * Math.sin(G.az[h + i]), pz = i => rho[k + i] * Math.cos(G.az[h + i]); for (let i = 1; i <= h; i++) S[k + i] = S[k + i - 1] + Math.hypot(px(i) - px(i - 1), pz(i) - pz(i - 1));
    for (let m = 0, i = 0; m <= NS; m++) { const s = m / NS * far; while (i < h - 1 && S[k + i + 1] < s) i++; const t = clamp((s - S[k + i]) / (S[k + i + 1] - S[k + i] || 1)); X[r * (NS + 1) + m] = lerp(px(i), px(i + 1), t); Z[r * (NS + 1) + m] = lerp(pz(i), pz(i + 1), t); }
  }
  const row = y => clamp((y - y0) / dy, 0, NY - 1.001);
  /** The spot on the skin at s round the face and height y. Fills out[0] (x) and out[2] (z). */
  HD.lay = (s, y, out) => { const v = row(y), r = v | 0, b = v - r, m0 = clamp(Math.abs(s) / far * NS, 0, NS - 0.001), m = m0 | 0, a = m0 - m, k = r * (NS + 1) + m, q = k + NS + 1; out[0] = Math.sign(s) * ((X[k] * (1 - a) + X[k + 1] * a) * (1 - b) + (X[q] * (1 - a) + X[q + 1] * a) * b); out[2] = (Z[k] * (1 - a) + Z[k + 1] * a) * (1 - b) + (Z[q] * (1 - a) + Z[q + 1] * a) * b; return out; };
  /** How far round the face a spot at sideways distance x is. */
  const P = [0, 0, 0]; HD.round = (x, y) => { let lo = 0, hi = 0.42; const t = Math.abs(x); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; HD.lay(m, y, P)[0] < t && P[2] > 0 ? (lo = m) : (hi = m); } return Math.sign(x) * (lo + hi) / 2; };
  HD.across = (i, y) => { const c = Math.abs(i - h), v = row(y), r = v | 0, b = v - r; return Math.sign(i - h) * lerp(S[r * (h + 1) + c], S[(r + 1) * (h + 1) + c], b); };
}


/** The head as triangles: the skull with its small forms, melted into the neck below, and a pair of ears. */
export function buildHeadMesh(HD, oy, ears = true) {
  const g = new Geo(), { hs, look, G, R } = HD, w1 = G.nu + 1, V = w1 * (G.nv + 1), P0 = new Float32Array(V * 3), put = p => [p[0] * hs, p[1] * hs + oy, p[2] * hs], I = [];
  for (let j = 0; j <= G.nv; j++) {
    const s = Math.sin(G.th[j]), c = Math.cos(G.th[j]); for (let i = 0; i <= G.nu; i++) {
      const k = (j * w1 + i) * 3, dx = s * Math.sin(G.az[i]), dz = s * Math.cos(G.az[i]), r = R[j * w1 + i];
      P0[k] = dx * r; P0[k + 1] = c * r; P0[k + 2] = dz * r; if (i < G.nu && j < G.nv) { const b = j * w1 + i; if (j) I.push(b, b + w1, b + 1); if (j < G.nv - 1) I.push(b + 1, b + w1, b + w1 + 1); }
    }
  }
  /** Smooth normals, joined across the seam at the back and at both poles. */
  const normals = P => {
    const N = new Float32Array(V * 3); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz; }
    for (let j = 0; j <= G.nv; j++) { const a = j * w1 * 3, b = (j * w1 + G.nu) * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = N[a + q] + N[b + q]; } for (let i = 0; i <= G.nu; i++) { N[i * 3] = N[i * 3 + 2] = 0; N[i * 3 + 1] = 1; const b = (G.nv * w1 + i) * 3; N[b] = N[b + 2] = 0; N[b + 1] = -1; }
    for (let i = 0; i < V * 3; i += 3) { const l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N;
  };
  const N0 = normals(P0);
  for (let i = 0; i < V; i++) { const a = i * 3; g.vert(put([P0[a], P0[a + 1], P0[a + 2]]), [N0[a], N0[a + 1], N0[a + 2]], [1, 1, 1], skinU(HD.across(i % w1, P0[a + 1])), skinV(P0[a + 1])); }
  g.b.idx = I;
  // expression shapes: only the points that move are kept, each with its push and its change of normal
  const morphs = MORPHS.map((_, m) => {
    const id = [], dp = [], P1 = P0.slice(), o = [0, 0, 0]; for (let i = 0; i < V; i++) { const z = P0[i * 3 + 2]; if (z < 0.01) continue; o[0] = o[1] = o[2] = 0; push(HD, m, smooth(0.01, 0.1, z), P0[i * 3], P0[i * 3 + 1], o); if (Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) < 2e-4) continue; id.push(i); dp.push(o[0], o[1], o[2]); P1[i * 3] += o[0]; P1[i * 3 + 1] += o[1]; P1[i * 3 + 2] += o[2]; }
    const N1 = normals(P1), dn = []; for (const i of id) for (let q = 0; q < 3; q++) dn.push(N1[i * 3 + q] - N0[i * 3 + q]); return { id: new Uint16Array(id), dp: new Float32Array(dp.map(v => v * hs)), dn: new Float32Array(dn) };
  });
  if (ears) earMesh(HD, g, put);
  // a small map of skin directions, so drawn features catch the light like the skin they sit on
  const n = 40, F = new Float32Array(n * n * 3); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * 0.6, y = (j / (n - 1) - 0.5) * 0.7, z = HD.front(x, y), px = x / 0.14, py = (y - 0.02) * (y > 0.02 ? 1 : 0.1) / 0.1, pz = (z + 0.04) / 0.07, l = Math.hypot(px, py, pz) || 1; F.set([px / l, py / l, pz / l], (j * n + i) * 3); } HD.dirs = { n, F };
  return { g, morphs };
}

/** The neck as a grid of points, in head units: up from height y0, then curving out until it lies along the underside of the skull and jaw.
 *  Returns rows of [point, normal], bottom first. */
export function neckSkin(HD, seg, rows, y0 = -0.46) {
  const { join, neckAt, neck } = HD, E = 0.003, cols = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg + 0.5) * TAU, sx = Math.sin(a), cz = Math.cos(a), at = (r, y) => { const c = neckAt(Math.min(y, -0.14))[2]; return [sx * r, y, c + cz * r]; }, F = (r, y) => join(...at(r, y)), L = [], [rx, rz] = neckAt(y0); let r = 1 / Math.hypot(sx / rx, cz / rz), y = y0, tr = 0, ty = 1;
    // walk along the skin, always correcting back on to it
    for (let n = 0; n < 60; n++) {
      for (let k = 0; k < 3; k++) { const d = F(r, y), gr = (F(r + E, y) - F(r - E, y)) / (2 * E), gy = (F(r, y + E) - F(r, y - E)) / (2 * E), g2 = gr * gr + gy * gy || 1; r -= d * gr / g2; y -= d * gy / g2; }
      const gr = F(r + E, y) - F(r - E, y), gy = F(r, y + E) - F(r, y - E), l = Math.hypot(gr, gy) || 1; let ur = -gy / l, uy = gr / l; if (ur * tr + uy * ty < 0) { ur = -ur; uy = -uy; } tr = ur; ty = uy; const p = at(r, y); L.push([r, y]); if (neck(...p) > 0.0465 || y < -0.36 && n > 20) break; r += ur * 0.009; y += uy * 0.009;
    }
    cols.push({ at, L });
  }
  const G = (p, e = 0.004) => { const [x, y, z] = p, n = [join(x + e, y, z) - join(x - e, y, z), join(x, y + e, z) - join(x, y - e, z), join(x, y, z + e) - join(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
  return Array.from({ length: rows + 1 }, (_, j) => cols.map(({ at, L }) => { const f = (j / rows) ** 0.8 * (L.length - 1), k = Math.min(L.length - 2, f | 0), t = f - k, p = at(lerp(L[k][0], L[k + 1][0], t), lerp(L[k][1], L[k + 1][1], t)), n = G(p), sink = j === rows ? 0.0022 : j === rows - 1 ? 0.0004 : 0; return [p.map((v, q) => v - n[q] * sink), n]; }));
}

// outline of the ear seen from the side, as distance from its middle at each angle: 0 is up, a quarter turn is towards the back
const RIM = [[0, 0.034], [0.55, 0.0355], [1.15, 0.0315], [1.8, 0.0265], [2.45, 0.0268], [2.95, 0.0295], [3.35, 0.0285], [3.95, 0.0205], [4.7, 0.0145], [5.35, 0.0175], [5.9, 0.0275], [TAU, 0.034]], rim = a => { let i = 1; while (i < RIM.length - 1 && a > RIM[i][0]) i++; const p = RIM[i - 1], q = RIM[i]; return lerp(p[1], q[1], smooth(p[0], q[0], a)); };
/** A spot on the wearer's left ear: angle a, r from the middle (0) to the edge (1), h how far it stands off. sink: 1 is down on the skin behind it.
 *  look.face.earOut turns the ear away from the head, hinged at its front edge. */
export function earSpot(HD, a, r, h = 0, sink = 0) { const E = lerp(0.76, 1.34, HD.look.ears ?? 0.5), r0 = rim(a) * r * E, y1 = Math.cos(a) * r0, z1 = -Math.sin(a) * r0, y = y1 - z1 * 0.16 + HD.earY, z = z1 * 0.96 + y1 * 0.16 + HD.earZ, l = Math.hypot(0.24, y, z), lie = HD.radius(0.24, y, z) * 0.24 / l; return [lerp(lie + 0.002 + lerp(0.16, 1.25, HD.look.face.earOut ?? 0.2) * Math.max(0, HD.earZ + 0.0145 * E - z) + h * E, lie - 0.004, sink), y, z]; }
/** An ear: a small soft shell with one scoop in it, the way ears are drawn on a simple face. */
function earMesh(HD, g, put) {
  const hi = HD.q > 0.45, M = hi ? 26 : 14, R = hi ? [0, 0.3, 0.48, 0.56, 0.66, 0.8, 0.92, 1, 1.0, 0.94] : [0, 0.46, 0.62, 0.84, 1, 0.96], K = R.length - 1;
  for (const s of [-1, 1]) {
    const b0 = g.b.pos.length / 3, P = [], T = [];
    for (let j = 0; j <= K; j++) for (let i = 0; i <= M; i++) {
      const a = i / M * TAU, r = R[j], under = j === K ? 1 : j === K - 1 ? 0.45 : 0, front = smooth(3.7, 4.4, a) * smooth(5.9, 5.2, a), scoop = smooth(0.62, 0.46, r), h = 0.0095 * Math.sqrt(Math.max(0, 1 - ((r - 0.74) / 0.3) ** 2)) * (1 - 0.6 * front) * (1 - scoop) + 0.0035 * scoop, p = earSpot(HD, a, r, under ? 0.002 : h, under); P.push([s * p[0], p[1], p[2]]); T.push(r < 0.5 ? 0.76 : j >= K - 2 ? 0.8 : 1);
    }
    const N = P.map(() => [0, 0, 0]), I = []; for (let j = 0; j < K; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, b = a + 1, c = a + M + 1, d = c + 1; s > 0 ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [P[I[t]], P[I[t + 1]], P[I[t + 2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const k of [I[t], I[t + 1], I[t + 2]]) for (let q = 0; q < 3; q++) N[k][q] += n[q]; } for (let j = 0; j <= K; j++) { const a = N[j * (M + 1)], b = N[j * (M + 1) + M]; for (let q = 0; q < 3; q++) a[q] = b[q] = a[q] + b[q]; } { const t = [0, 0, 0]; for (let i = 0; i <= M; i++) for (let q = 0; q < 3; q++) t[q] += N[i][q]; for (let i = 0; i <= M; i++) N[i] = t; }
    P.forEach((p, k) => { const l = Math.hypot(...N[k]) || 1, n = N[k].map(v => v / l), t = T[k]; g.vert(put(p), n, [t, t * lerp(0.86, 1, t), t * lerp(0.86, 1, t)], 0.015, 0.012); }); for (const k of I) g.b.idx.push(b0 + k);
  }
}

