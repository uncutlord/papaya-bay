// Eyes, drawn the way a cartoonist inks them: a heavy upper lid with a flick at the outer corner, a deep round eye under it,
// hardly any line below. Every style is a handful of heights along the lid, measured in face pixels at the middle size.
// t runs from the inner corner (0) to the outer corner (1); y counts down from the pupil at rest.
import { lerp, clamp } from './geo.js';

const T = [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1];
/*  [name, { w: half the width | up: upper lid | lo: lower lid | th: weight of the lid line | tip: where the flick ends, from the outer corner |
     iris: radius | tall: how much taller than wide | iy: rest height of the iris | crease: gap above the lid line (0: none) | low: [from, weight] of the line below |
     black: filled with ink, a tall light in it | dark: a black iris | bare: no white, only the iris | wink: the left one is squeezed shut | arc: always a happy arc |
     ticks: small lashes below, by t | spikes: lashes that belong to the lid, [t, length, width] | bag, hood, deep, slit, star, asym, poly, solid }]  */
export const EYES = [
  ['Round', { w: 58, up: [-8, -29, -40, -43, -40, -28, -9], lo: [-8, 15, 32, 38, 33, 16, -9], th: [6, 9, 12, 13, 13, 12, 9], tip: [9, -2], iris: 35 }],
  ['Almond', { w: 63, up: [-1, -17, -29, -33, -31, -22, -9], lo: [-1, 12, 26, 32, 27, 11, -9], th: [6, 9, 12, 14, 15, 15, 12], tip: [15, -6], iris: 34 }],
  ['Hooded', { w: 62, up: [-7, -15, -21, -23, -22, -18, -11], lo: [-7, 10, 26, 33, 28, 12, -11], th: [7, 9, 11, 12, 13, 13, 10], tip: [10, -1], iris: 35, crease: 5, hood: 1 }],
  ['Downturned', { w: 62, up: [-16, -29, -35, -34, -27, -12, 4], lo: [-16, 8, 28, 36, 33, 21, 4], th: [6, 9, 12, 14, 15, 15, 12], tip: [11, 7], iris: 35 }],
  ['Upturned', { w: 63, up: [3, -14, -26, -33, -35, -29, -18], lo: [3, 17, 29, 32, 24, 5, -18], th: [6, 9, 12, 14, 16, 16, 12], tip: [17, -12], iris: 34 }],
  ['Sleepy', { w: 62, up: [-4, -9, -11, -11, -10, -6, -1], lo: [-4, 10, 26, 33, 29, 15, -1], th: [9, 13, 16, 17, 17, 16, 12], tip: [10, 2], iris: 36, crease: 10, bag: 0.35 }],
  ['Wide-eyed', { w: 58, up: [-10, -36, -49, -52, -48, -34, -10], lo: [-10, 19, 39, 45, 40, 21, -10], th: [6, 8, 10, 11, 11, 10, 8], tip: [6, -1], iris: 28, low: [0.45, 0.4] }],
  ['Narrow', { w: 64, up: [0, -9, -15, -17, -16, -11, -4], lo: [0, 8, 15, 18, 16, 7, -4], th: [6, 9, 12, 14, 14, 14, 11], tip: [15, -5], iris: 30, crease: 9 }],
  ['Cartoon oval', { w: 37, up: [0, -34, -49, -53, -49, -34, 0], lo: [0, 34, 49, 53, 49, 34, 0], th: [5, 6, 7, 7, 7, 6, 5], tip: [0, 0], iris: 25, tall: 1.3, iy: 6, crease: 0, low: [0, 1] }],
  ['Half-lidded', { w: 63, up: [-6, -7, -8, -8, -7, -5, -3], lo: [-6, 12, 29, 36, 31, 15, -3], th: [12, 15, 17, 18, 18, 17, 14], tip: [9, 3], iris: 37, crease: 12 }],
  ['Big anime', { w: 64, up: [-9, -35, -49, -52, -48, -32, -9], lo: [-9, 19, 40, 47, 42, 22, -9], th: [7, 12, 16, 18, 19, 18, 14], tip: [15, -3], iris: 44, tall: 1.14 }],
  ['Small spark', { w: 38, up: [-4, -17, -24, -26, -24, -16, -5], lo: [-4, 8, 18, 22, 18, 8, -5], th: [6, 8, 10, 10, 10, 9, 7], tip: [7, -2], iris: 22, crease: 8 }],
  ['Sharp', { w: 65, up: [8, -6, -17, -25, -29, -26, -18], lo: [8, 15, 21, 23, 16, 0, -18], th: [8, 11, 14, 16, 17, 16, 11], tip: [19, -13], iris: 30 }],
  ['Soft', { w: 63, up: [-14, -26, -32, -33, -31, -26, -18], lo: [-14, 10, 30, 37, 32, 12, -18], th: [8, 11, 13, 14, 15, 15, 13], tip: [13, -4], iris: 37 }],
  ['Asymmetrical', { w: 62, up: [-4, -20, -31, -35, -32, -22, -8], lo: [-4, 12, 27, 33, 28, 12, -8], th: [6, 9, 12, 14, 15, 14, 11], tip: [13, -4], iris: 34, asym: 0.55 }],
  ['Dots', { w: 17, up: [0, -15, -22, -24, -22, -15, 0], lo: [0, 15, 22, 24, 22, 15, 0], th: [0, 0, 0, 0, 0, 0, 0], tip: [0, 0], iris: 0, crease: 0, solid: 1 }],
  ['Bean', { w: 24, up: [0, -25, -37, -41, -37, -25, 0], lo: [0, 25, 37, 41, 37, 25, 0], th: [0, 0, 0, 0, 0, 0, 0], tip: [0, 0], iris: 0, crease: 0, solid: 1 }],
  ['Doll', { w: 63, up: [-12, -32, -42, -44, -41, -30, -11], lo: [-12, 16, 35, 42, 37, 20, -11], th: [6, 10, 14, 16, 17, 17, 13], tip: [14, -4], iris: 40, tall: 1.06, ticks: [0.66, 0.77, 0.88] }],
  ['Fox', { w: 66, up: [9, -4, -14, -23, -30, -31, -26], lo: [9, 16, 21, 20, 11, -7, -26], th: [7, 10, 12, 14, 15, 14, 10], tip: [23, -12], iris: 30 }],
  ['Smooth lid', { w: 62, up: [-3, -14, -22, -25, -24, -18, -9], lo: [-3, 10, 22, 27, 23, 9, -9], th: [7, 11, 14, 15, 15, 14, 11], tip: [12, -3], iris: 33, crease: 0 }],
  ['Deep-set', { w: 60, up: [-5, -16, -23, -25, -22, -13, -1], lo: [-5, 8, 21, 27, 24, 12, -1], th: [7, 9, 11, 12, 13, 13, 10], tip: [10, 2], iris: 31, crease: 9, deep: 1 }],
  ['Puppy', { w: 61, up: [-14, -33, -41, -40, -33, -17, 3], lo: [-14, 14, 35, 43, 40, 25, 3], th: [7, 11, 14, 15, 16, 15, 11], tip: [10, 8], iris: 42, tall: 1.04 }],
  ['Weary', { w: 61, up: [-6, -12, -15, -15, -12, -5, 3], lo: [-6, 9, 25, 32, 29, 18, 3], th: [8, 11, 13, 14, 14, 13, 10], tip: [9, 5], iris: 33, crease: 10, bag: 1 }],
  ['Glare', { w: 64, up: [14, 0, -9, -15, -19, -21, -20], lo: [14, 21, 27, 28, 20, 4, -20], th: [15, 17, 18, 18, 17, 15, 11], tip: [15, -8], iris: 31, crease: 0 }],
  ['Smiling', { w: 61, up: [-2, -21, -33, -37, -33, -21, -4], lo: [-2, 3, 7, 8, 6, 2, -4], th: [8, 12, 14, 15, 15, 14, 11], tip: [11, 0], iris: 36, iy: -4, low: [0.05, 0.42] }],
  ['Feline', { w: 64, up: [4, -16, -29, -35, -34, -26, -14], lo: [4, 18, 31, 34, 26, 7, -14], th: [7, 10, 13, 15, 16, 16, 12], tip: [19, -9], iris: 38, slit: 1 }],
  ['Angular', { w: 63, up: [-2, -25, -30, -31, -30, -27, -10], lo: [-2, 16, 28, 31, 28, 14, -10], th: [9, 13, 15, 16, 17, 16, 12], tip: [15, -6], iris: 33, poly: 1, low: [0.5, 0.5] }],
  ['Starlit', { w: 63, up: [-10, -34, -47, -50, -46, -31, -10], lo: [-10, 18, 39, 46, 41, 22, -10], th: [7, 11, 15, 17, 18, 17, 13], tip: [14, -4], iris: 43, tall: 1.12, star: 1, ticks: [0.7, 0.82] }],
  ['Gentle', { w: 65, up: [-18, -25, -28, -28, -27, -24, -21], lo: [-18, 9, 30, 37, 32, 12, -21], th: [9, 12, 14, 15, 16, 17, 14], tip: [16, -5], iris: 36, crease: 13, ticks: [0.46, 0.57, 0.68] }],
  ['Velvet', { w: 60, up: [-13, -20, -22, -21, -16, -4, 7], lo: [-13, 14, 33, 38, 32, 18, 7], th: [15, 26, 30, 31, 29, 24, 15], tip: [12, 8], iris: 41, crease: 0, low: [0.06, 0.32], spikes: [[0.8, 15, 9], [0.92, 13, 8]], ticks: [0.93] }],
  ['Cat lash', { w: 63, up: [-7, -27, -38, -39, -33, -17, 3], lo: [-7, 18, 36, 41, 35, 20, 3], th: [7, 12, 15, 16, 17, 17, 14], tip: [21, 9], iris: 37, tall: 1.04, ticks: [0.74, 0.83, 0.92] }],
  ['Storybook', { w: 57, up: [-10, -30, -41, -43, -37, -19, -1], lo: [-10, 13, 30, 37, 34, 21, -1], th: [7, 8, 9, 10, 12, 14, 15], tip: [1, 4], iris: 38, crease: 6, low: [0.52, 1], ticks: [0.42, 0.54, 0.66], bag: 0.3 }],
  ['Daydream', { w: 60, up: [-6, -14, -18, -19, -17, -11, -3], lo: [-6, 9, 22, 27, 24, 12, -3], th: [7, 9, 11, 12, 13, 13, 10], tip: [9, 2], iris: 32, iy: -5, crease: 8, deep: 0.6 }],
  ['Button', { w: 34, up: [-2, -30, -42, -45, -42, -30, -3], lo: [-2, 28, 41, 45, 41, 28, -3], th: [0, 0, 0, 0, 0, 0, 0], tip: [0, 0], iris: 0, crease: 0, solid: 1, spikes: [[0.72, 17, 9], [0.92, 17, 9]] }],
  ['Lash wing', { w: 63, up: [-10, -28, -36, -37, -33, -23, -10], lo: [-10, 12, 31, 38, 33, 15, -10], th: [7, 11, 14, 16, 17, 17, 13], tip: [17, -8], iris: 37, spikes: [[0.72, 13, 9], [0.88, 17, 9]], ticks: [0.8, 0.9] }],
  ['Wide lash', { w: 62, up: [-11, -33, -44, -46, -42, -30, -12], lo: [-11, 16, 35, 42, 37, 20, -12], th: [6, 9, 11, 12, 13, 13, 11], tip: [13, -8], iris: 34, low: [0.6, 0.35], spikes: [[0.3, 12, 7], [0.5, 14, 7], [0.7, 16, 8], [0.88, 17, 8]] }],
  ['Ink almond', { w: 57, up: [5, -11, -19, -22, -22, -19, -14], lo: [5, 16, 24, 26, 20, 5, -14], th: [6, 9, 11, 12, 13, 13, 10], tip: [13, -5], iris: 34, crease: 0, black: 1, low: [1, 0], spikes: [[0.83, 13, 9], [0.97, 14, 9]] }],
  ['Half moon', { w: 55, up: [9, 0, -7, -12, -16, -19, -19], lo: [9, 25, 37, 41, 36, 18, -19], th: [14, 16, 17, 17, 17, 16, 13], tip: [8, -3], iris: 34, crease: 0, dark: 1, low: [0.5, 0.24], spikes: [[0.8, 14, 9], [0.95, 15, 9]] }],
  ['Round lash', { w: 54, up: [-2, -28, -42, -46, -43, -29, -2], lo: [-2, 18, 31, 35, 31, 19, -2], th: [13, 15, 16, 16, 16, 16, 14], tip: [8, 13], iris: 33, crease: 0, dark: 1, low: [1, 0], spikes: [[0.7, 14, 8], [0.87, 16, 9]] }],
  ['Winking', { w: 54, up: [-2, -28, -42, -46, -43, -29, -2], lo: [-2, 18, 31, 35, 31, 19, -2], th: [13, 15, 16, 16, 16, 16, 14], tip: [8, 13], iris: 33, crease: 0, dark: 1, low: [1, 0], wink: 1, spikes: [[0.7, 14, 8], [0.87, 16, 9]] }],
  ['Unfazed', { w: 47, up: [-3, -4, -5, -5, -5, -3, 0], lo: [-3, 16, 26, 29, 26, 16, 0], th: [11, 13, 14, 14, 14, 13, 11], tip: [15, 7], iris: 29, crease: 0, bare: 1, low: [1, 0] }],
  ['Happy arcs', { w: 34, up: [0, -22, -30, -33, -30, -22, 0], lo: [0, 15, 22, 24, 22, 15, 0], th: [0, 0, 0, 0, 0, 0, 0], tip: [0, 0], iris: 0, crease: 0, solid: 1, arc: 1 }],
];
/** The styles in the order the creator shows them: the softest first, the odd ones last. */
export const EYE_ORDER = [13, 28, 30, 1, 17, 36, 38, 37, 31, 21, 34, 10, 29, 3, 0, 4, 32, 39, 40, 19, 5, 35, 25, 27, 2, 9, 18, 12, 6, 33, 16, 15, 41, 24, 22, 20, 7, 23, 26, 11, 8, 14];
/** Shapes of the light in an eye. */
export const GLINTS = ['One', 'Two', 'Square', 'Bar', 'Star', 'Heart', 'None'];

const read = (P, t, poly) => { let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h; if (poly) return lerp(P[i], P[i + 1], u); const m = j => (j === 0 ? (P[1] - P[0]) / (T[1] - T[0]) * 1.25 : j === T.length - 1 ? (P[j] - P[j - 1]) / (T[j] - T[j - 1]) * 1.25 : (P[j + 1] - P[j - 1]) / (T[j + 1] - T[j - 1])), a = m(i) * h, b = m(i + 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * P[i] + (u3 - 2 * u2 + u) * a + (3 * u2 - 2 * u3) * P[i + 1] + (u3 - u2) * b; };
const SHEET = {};
/** One style read off at n + 1 places along the lid: { up, lo, th }. */
export const sheet = (style, n) => (SHEET[style * 100 + n] ??= (() => { const S = EYES[style][1], o = {}; for (const k of ['up', 'lo', 'th']) o[k] = Float32Array.from({ length: n + 1 }, (_, i) => read(S[k], i / n, S.poly && k !== 'th')); return o; })());
/** Size of an eye from its sliders: overall, across, up and down. */
export const eyeScale = E => { const k = lerp(0.74, 1.26, E.size); return { k, kw: k * lerp(0.78, 1.22, E.w ?? 0.5), kh: k * lerp(0.7, 1.3, E.h ?? 0.5) }; };
/** How far the open lid, with its line, stands above the pupil, in face pixels. */
export const lidTop = E => { const S = EYES[E.style]?.[1] || EYES[13][1], { kh } = eyeScale(E); return -Math.min(...S.up) * kh + S.th[3] * 0.6; };
export const inkWeight = v => lerp(0.62, 1.38, clamp(v ?? 0.5));
