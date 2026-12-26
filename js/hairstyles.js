// The hairstyles. Each is one to three sculpted shells (see hair.js): where the hair grows from, how high it stands, and a hem
// drawn point by point. A shorter shell over a longer one is a layer; the darker one underneath closes the gaps.
import { lerp, smooth } from './geo.js';
import { LINES, curve, cells } from './hair.js';
import { CUTS } from './cuts.js';

export const HAIR = [];
const BY = {}, ORDER = ['Short', 'Medium', 'Long', 'Curly', 'Locs and braids'];
/** cover: hides the ears. feel: how it moves. */
const style = (id, name, group, tags, build, o = {}) => { const h = { id, name, group, tags, build, ...o }; HAIR.push(h); BY[id] = h; };
/** Points for both sides from a drawing of one side, front to back, with an optional one on the middle line at the front and at the back.
 *  first: the notch at the very front when there is no middle point. */
const sides = (S, { mid, back, first = {} } = {}) => { const swap = (x = {}) => ({ ...x, hook: x.hook === undefined ? undefined : -x.hook, l: x.r && [-x.r[0], x.r[1]], r: x.l && [-x.l[0], x.l[1]] }), n = S.length, cut = k => (k >= 0 ? S[k][2]?.cut : (mid ? mid[2] : first)?.cut), L = S.map(([a, t, x], k) => [-a, t, { ...swap(x), cut: cut(k - 1), skew: -((k > 0 ? S[k - 1][2]?.skew : 0) || 0) }]).reverse(), end = back ? [[-180, back[1], { ...back[2], cut: S[n - 1][2]?.cut }]] : []; return [...end, ...L, ...(mid ? [mid] : []), ...S]; };
/** The dark layer behind the neck: evenly spaced points from ear to ear round the back. */
const nape = (b, { from = 84, to = 131, n = 5, dip = 6, cut = 16, up = 14, fall = 0.7, vol = [[50, 22, 22, 22], [90, 16, 20, 24], [140, 14, 16, 18]], ...o } = {}) => b.mass({ start: 54, ring: false, begin: [from, 87], end: [360 - from, 87], fall, vol, cut, groove: 3, thick: 14, tint: 0.7, fat: 0.05, sheen: 0, ...o, tips: Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, a = lerp(from, 360 - from, u), k = Math.cos((u - 0.5) * Math.PI); return [a, to - dip + dip * k, { hook: (0.5 - u) * 0.4, up }]; }) });
/** The same curls, moved along a little, so two layers never line up. */
const moved = (dots, a, t, s = 1) => (az, th) => dots(az + a, th * s + t);
const FULL = { line: 'full', vol: () => 6, edge: 0.3, nu: 40, nv: 12 }, hiQ = b => b.q > 0.6;
/** How thick the sides are at a spot: 1 full, 0 skin. hi: where the fade starts, lo: where it ends. */
const fade = (hi, lo) => (az, th) => { const a = Math.abs(az), side = smooth(38, 56, a), back = 24 * smooth(110, 170, a); return lerp(1, smooth(lo + back, hi + back, th), side); };

style('bald', 'Bald', 'Short', 'bald shaved none', () => {}, { feel: 'Short' });

/* ---------- short textured crop: combed forward from the crown into a choppy fringe, sides melting into a fade ---------- */
style('textured-crop', 'Short textured crop', 'Short', 'short textured crop french fade', b => {
  b.cap({ line: 'sharp', vol: (az, th) => lerp(12, 3.5, smooth(54, 92, th)), edge: 0.12, den: fade(76, 102) });
  b.mass({ line: 'sharp', from: [178, 32], vol: [[0, 38, 38, 35], [26, 43, 37, 30], [50, 41, 24, 21], [64, 30, 14, 13], [90, 12, 7, 8]], cut: 9, lip: 4, groove: 3.6, thick: 17, edge: 13, fat: 0.08, bend: 9, short: 0.9, long: 1.1,
    tips: [[-160, 70, { cut: 2, fat: 0.3 }], [-120, 67, { cut: 2, fat: 0.3 }], [-84, 65, { cut: 3, fat: 0.24 }], [-57, 71, { cut: 8, hook: 0.1 }], [-34, 79, { cut: 11, hook: 0.26, up: 4 }], [-12, 73, { cut: 8, hook: 0.26, up: 8 }], [10, 80, { cut: 11, hook: 0.26, up: 4 }], [33, 74, { cut: 8, hook: 0.22, up: 8 }], [55, 74, { cut: 7, hook: 0.1, up: 4 }], [82, 65, { cut: 3, fat: 0.24 }], [118, 67, { cut: 2, fat: 0.3 }], [160, 70, { cut: 2, fat: 0.3 }]] });
  b.mass({ line: 'sharp', from: [178, 32], high: 1, free: 1, vol: [[0, 43, 43, 39], [26, 49, 43, 35], [50, 49, 30, 27], [66, 40, 18, 18]], cut: 9, groove: 3, thick: 9, edge: 8, fat: 0.04, flick: 0.4, inside: 0.4, bend: 9, rows: hiQ(b) ? 10 : 6, tips: [[-150, 50, { up: 3 }], [-104, 47, { up: 6 }], [-66, 50, { up: 7, hook: 0.1 }], [-33, 56, { up: 7, hook: 0.24 }], [0, 52, { up: 9, hook: 0.26 }], [32, 57, { up: 7, hook: 0.22 }], [68, 50, { up: 7, hook: 0.1 }], [108, 47, { up: 6 }], [152, 50, { up: 3 }]] });
}, { feel: 'Short' });

/* ---------- jagged fringe: see cuts.js ---------- */
style('jagged-fringe', 'Jagged fringe', 'Short', 'jagged choppy see-through fringe bowl crop black two block', () => {}, { feel: 'Short' });

/* ---------- flicked curtains: see cuts.js ---------- */
style('flicked-curtains', 'Flicked curtains', 'Medium', 'middle part wavy flicked ends curtains wolf cut layers', () => {}, { cover: true, feel: 'Curly' });

/* ---------- messy fringe: one dome from the whorl, swept across the brow, with flicks behind the ears ---------- */
style('messy-wavy-fringe', 'Messy fringe', 'Short', 'messy wavy fringe bangs fluffy tousled', b => {
  b.cap(FULL);
  b.mass({ start: 52, ring: false, begin: [84, 88], end: [276, 88], fall: 0.7, vol: [[50, 22, 22, 22], [90, 16, 20, 24], [140, 16, 18, 20]], cut: 20, groove: 3, thick: 14, tint: 0.78, fat: 0.03, sheen: 0,
    tips: [[98, 119, { hook: 0.2, up: 30 }], [124, 131, { hook: 0.24, up: 46 }], [152, 138, { hook: 0.18, up: 46 }], [181, 140, { hook: 0.08, up: 38 }], [209, 137, { hook: -0.18, up: 46 }], [237, 131, { hook: -0.24, up: 46 }], [262, 119, { hook: -0.2, up: 30 }]] });
  b.mass({ from: [168, 16], vol: [[0, 46, 46, 46], [30, 50, 49, 46], [56, 48, 48, 44], [78, 34, 38, 42], [110, 20, 30, 36]], cut: 24, groove: 4, thick: 17, fat: 0.05, bend: a => 16 * smooth(74, 40, Math.abs(a)),
    tips: [[-158, 109, { cut: 20, up: 40, hook: -0.12 }], [-124, 101, { cut: 18, up: 56, hook: -0.26 }], [-94, 90, { cut: 14, up: 50, hook: -0.32 }], [-66, 101, { cut: 27, up: 10, hook: 0.1 }], [-40, 83, { cut: 12, up: 9, hook: 0.36 }], [-16, 90, { cut: 17, up: 4, hook: 0.38 }], [9, 80, { cut: 11, up: 8, hook: 0.38 }], [33, 85, { cut: 21, up: 8, hook: 0.3 }], [66, 99, { cut: 20, up: 12, hook: -0.08 }], [93, 89, { cut: 15, up: 50, hook: 0.32 }], [123, 100, { cut: 19, up: 56, hook: 0.26 }], [160, 109, { cut: 20, up: 40, hook: 0.1 }]] });
  b.mass({ from: [168, 16], high: 1, free: 1, vol: [[0, 52, 52, 52], [30, 57, 55, 52], [56, 54, 54, 50], [80, 42, 46, 48]], cut: 13, groove: 3, thick: 9, edge: 8, fat: 0.02, flick: 0.45, inside: 0.4, bend: a => 16 * smooth(74, 40, Math.abs(a)), rows: hiQ(b) ? 11 : 6,
    tips: [[-150, 74, { up: 13, hook: -0.14 }], [-106, 66, { up: 16, hook: -0.2 }], [-66, 62, { up: 12, hook: 0.12 }], [-30, 55, { up: 9, hook: 0.3 }], [6, 58, { up: 8, hook: 0.32 }], [44, 56, { up: 10, hook: 0.24 }], [84, 64, { up: 16, hook: 0.2 }], [126, 69, { up: 16, hook: 0.16 }], [170, 76, { up: 13, hook: 0.08 }]] });
}, { feel: 'Short' });

/* ---------- middle-part curtains: two arches from one parting, turning in at the cheekbones ---------- */
style('curtains', 'Middle-part curtains', 'Medium', 'middle part curtains 90s', b => {
  b.cap(FULL); nape(b, { to: 131, cut: 13, up: 12 });
  b.mass({ part: { az: 0, front: 53, back: [180, 26] }, vol: [[0, 44, 46, 44], [30, 52, 50, 44], [56, 50, 50, 44], [84, 32, 40, 40], [120, 16, 26, 30]], cut: 20, groove: 4, thick: 17, fall: 0.35, fat: 0.06,
    tips: [[53, 110, { cut: 25, hook: -0.26, up: 12, l: [42, 53] }], [78, 105, { cut: 17, hook: 0.18, up: 14 }], [112, 107, { cut: 16, hook: 0.12, up: 16 }], [148, 112, { cut: 15, hook: 0.06, up: 14 }], [181, 114, { cut: 15, up: 12 }], [214, 112, { cut: 16, hook: -0.06, up: 14 }], [249, 107, { cut: 17, hook: -0.12, up: 16 }], [283, 105, { cut: 27, hook: -0.18, up: 14 }], [307, 110, { hook: 0.26, up: 12, r: [-42, 53] }]] });
}, { feel: 'Short' });

/* ---------- side-swept bangs: a deep side parting and one long sweep across the brow ---------- */
style('side-swept', 'Side-swept bangs', 'Medium', 'side swept bangs side part fringe', b => {
  b.cap(FULL); nape(b, { to: 134, cut: 14, up: 20 });
  b.mass({ part: { az: 34, front: 54, back: [192, 24] }, vol: [[0, 45, 47, 45], [30, 54, 51, 45], [56, 52, 46, 43], [84, 34, 34, 39], [120, 18, 24, 29]], cut: 17, groove: 4.2, thick: 18, fall: 0.3, fat: 0.07,
    tips: [[66, 104, { cut: 20, hook: -0.1, up: 10, l: [60, 62] }], [98, 101, { cut: 14, hook: 0.16, up: 18 }], [136, 110, { cut: 14, hook: 0.12, up: 20 }], [180, 115, { cut: 14, up: 16 }], [224, 110, { cut: 14, hook: -0.12, up: 20 }], [262, 101, { cut: 14, hook: -0.16, up: 18 }], [293, 112, { cut: 30, hook: 0.06, up: 10 }], [317, 94, { cut: 8, hook: 0.34, up: 9 }], [342, 83, { cut: 7, hook: 0.42, up: 7 }], [366, 72, { hook: 0.4, up: 6, r: [32, 60], fat: 0 }]] });
}, { feel: 'Short' });

/* ---------- long hair ---------- */
/** A dark fall, a long layer and a shorter one over it, all from one parting. */
const NECK = [[92, 1], [106, 0.99], [126, 0.94], [150, 0.87], [174, 0.93], [212, 1]], INNER = [[92, 0.97], [122, 0.86], [148, 0.74], [172, 0.82], [215, 0.9]], OVER = [[0, 44, 46, 44], [32, 52, 54, 46], [58, 46, 58, 50], [92, 28, 48, 50], [126, 18, 40, 44], [165, 16, 34, 38], [230, 14, 28, 32]], INSIDE = [[48, 24, 24, 24], [92, 20, 26, 26], [130, 10, 18, 22], [170, 6, 14, 20], [230, 4, 12, 18]];
const behind = (b, end, o = {}) => b.mass({ start: 48, ring: false, begin: [68, 86], end: [292, 86], fall: 1, waist: INNER, vol: INSIDE, cut: 20, groove: 3.6, thick: 15, tint: 0.62, move: 0.6, rows: hiQ(b) ? 16 : 10, fat: 0.14, flick: 0.72, sheen: 0, ...o, tips: [[90, end - 14, { hook: 0.16, up: 8, ...o.tip }], [134, end - 4, { hook: -0.14, up: 12, ...o.tip }], [180, end, { hook: 0.08, up: 12, ...o.tip }], [226, end - 4, { hook: 0.14, up: 12, ...o.tip }], [270, end - 14, { hook: -0.16, up: 8, ...o.tip }]] });
style('long-layers', 'Long layered hair', 'Long', 'long layered face framing layers', b => {
  b.cap(FULL); behind(b, 212);
  b.mass({ start: 40, ring: false, begin: [62, 80], end: [298, 80], fall: 1, waist: NECK, vol: [[40, 40, 40, 40], [92, 24, 42, 44], [126, 14, 34, 40], [165, 12, 28, 34], [230, 10, 22, 28]], cut: 22, groove: 4, thick: 16, tint: 0.94, move: 0.5, rows: hiQ(b) ? 17 : 10, wave: [6, 92, 4], fat: 0.12, flick: 0.72, tips: [[80, 178, { hook: 0.18, up: 16 }], [120, 192, { hook: -0.14, up: 18 }], [162, 199, { hook: 0.14, up: 18 }], [204, 199, { hook: -0.12, up: 18 }], [244, 191, { hook: 0.14, up: 18 }], [282, 177, { hook: -0.18, up: 16 }]] });
  b.mass({ part: { az: 8, front: 53, back: [184, 24] }, waist: NECK, vol: OVER, groove: 4.4, thick: 18, fall: 1, move: 0.35, rows: hiQ(b) ? 17 : 10, fat: 0.1, cut: 24, flick: 0.55,
    tips: [[50, 122, { cut: 40, hook: -0.34, up: 22, l: [40, 54] }], [78, 146, { cut: 25, hook: 0.2, up: 30 }], [116, 154, { cut: 24, hook: 0.18, up: 32 }], [160, 160, { cut: 24, hook: 0.1, up: 30 }], [206, 160, { cut: 24, hook: -0.1, up: 30 }], [250, 154, { cut: 24, hook: -0.18, up: 32 }], [288, 145, { cut: 34, hook: -0.2, up: 30 }], [316, 121, { hook: 0.34, up: 22, r: [-24, 54] }]] });
}, { cover: true, feel: 'Long' });

/* ---------- wavy shoulder length ---------- */
style('shoulder-layers', 'Wavy shoulder length', 'Medium', 'wavy shoulder length lob', b => {
  b.cap(FULL); behind(b, 172, { wave: [6, 52, 5] });
  b.mass({ part: { az: 14, front: 53, back: [186, 24] }, waist: [[92, 1], [120, 0.98], [144, 0.92], [170, 1.02]], vol: [[0, 44, 46, 44], [32, 53, 56, 47], [58, 50, 60, 51], [92, 34, 52, 51], [126, 24, 44, 46], [170, 18, 38, 40]], groove: 4.4, thick: 18, fall: 1, move: 0.4, rows: hiQ(b) ? 30 : 13, wave: [12, 54, 7], fat: 0.14, cut: 22, flick: 0.66,
    tips: [[56, 141, { cut: 30, hook: -0.26, up: 16, l: [48, 58] }], [90, 154, { cut: 22, hook: 0.22, up: 22 }], [130, 161, { cut: 21, hook: -0.18, up: 24 }], [172, 164, { cut: 21, hook: 0.16, up: 24 }], [214, 163, { cut: 21, hook: -0.16, up: 24 }], [255, 156, { cut: 22, hook: 0.2, up: 22 }], [291, 145, { cut: 40, hook: -0.24, up: 18 }], [320, 112, { hook: 0.36, up: 14, r: [-14, 56] }]] });
}, { cover: true, feel: 'Long' });

/* ---------- rounded afro: one round form, its surface pressed into soft curls ---------- */
style('afro', 'Rounded afro', 'Curly', 'rounded afro natural coily', b => {
  const size = 98 * b.V * lerp(0.76, 1.22, b.L), dots = cells(230), line = curve([[0, 54], [28, 56], [48, 65], [62, 88], [74, 106], [96, 116], [116, 124], [140, 131], [180, 133]]);
  b.cap({ line, nu: hiQ(b) ? 96 : 48, nv: hiQ(b) ? 42 : 20, edge: a => lerp(0.6, 0.5, smooth(20, 80, a)), soft: 0.6, vol: (az, th) => size * lerp(1.1, 0.86, smooth(10, 100, th)), bump: (az, th) => 10 * dots(az, th) - 5, cell: dots, shade: (az, th, t) => lerp(1, 0.8, smooth(0.86, 1, t)) });
}, { cover: true, feel: 'Curly' });

/* ---------- short curly taper: a springy mass on top, scalloped at the brow, over faded sides ---------- */
style('curly-taper', 'Curly taper', 'Curly', 'short curly taper fade curls', b => {
  const dots = cells(120), k = moved(dots, 9, 3); b.cap({ line: 'natural', vol: (az, th) => lerp(12, 3.5, smooth(58, 104, th)), edge: 0.12, den: fade(80, 108) });
  b.mass({ line: 'natural', from: [178, 26], vol: [[0, 50, 48, 44], [30, 57, 45, 34], [54, 52, 27, 22], [70, 40, 14, 13], [100, 15, 7, 7]], bump: (a, t) => 17 * k(a, t) - 10, cell: k, cut: 7, lip: 3, groove: 1.2, valley: 0.06, thick: 25, edge: 22, fat: 0.34, blunt: 0.35, short: 0.92, long: 1.08, rows: hiQ(b) ? 24 : 13, sheen: 0,
    tips: [[-158, 78, { cut: 3 }], [-118, 74, { cut: 3 }], [-82, 71, { cut: 5 }], [-55, 79, { cut: 7, up: 4 }], [-33, 84, { cut: 9, up: 6 }], [-11, 79, { cut: 8, up: 9 }], [11, 86, { cut: 9, up: 6 }], [33, 80, { cut: 8, up: 8 }], [56, 78, { cut: 6, up: 4 }], [82, 71, { cut: 3 }], [118, 74, { cut: 3 }], [158, 78, { cut: 3 }]] });
}, { feel: 'Curly' });

/* ---------- braids and locs: one shell parted down the middle, every lock of it a plait or a loc ---------- */
const strands = (b, { n, end, dip, cut, front = 54, plait, ...o }) => { const w = (360 - front * 2) / (n - 1); b.mass({ part: { az: 0, front: 53, back: [180, 22], soft: 4 }, fall: 1, waist: NECK, cols: 2, move: 0.45, cut, lines: plait ? 3 : 2, sheen: 0, valley: 0.5, rows: hiQ(b) ? 20 : 12, flick: 0.8, weave: plait ? 9.5 : 13, ...o, tips: Array.from({ length: n }, (_, i) => { const a = front + i * w, k = Math.sin(i / (n - 1) * Math.PI); return [a, end + dip * k + ((i * 7) % 5) - 2, { up: 3, hook: Math.sin(i * 2.3) * 0.12, l: i ? undefined : [front * 0.8, 56], r: i < n - 1 ? undefined : [-front * 0.8, 56] }]; }) }); };
style('long-braids', 'Braids', 'Locs and braids', 'long box braids knotless plaits', b => {
  b.cap(FULL); strands(b, { n: 21, end: 178, dip: 14, cut: 34, plait: 1, front: 72, blunt: 0.4, vol: INSIDE, waist: INNER, tint: 0.6, groove: 8, thick: 15 });
  strands(b, { n: 25, end: 172, dip: 18, cut: 36, plait: 1, front: 62, blunt: 0.4, vol: [[0, 34, 36, 34], [32, 42, 44, 38], [58, 38, 48, 42], [92, 24, 42, 42], [126, 16, 36, 40], [200, 12, 28, 32]], groove: 9, thick: 18, fat: 0.1 });
}, { cover: true, feel: 'Braids' });
style('medium-locs', 'Locs', 'Locs and braids', 'locs dreadlocks medium rope', b => {
  b.cap(FULL); strands(b, { n: 12, end: 152, dip: 8, cut: 34, front: 76, vol: INSIDE, waist: INNER, tint: 0.6, groove: 13, thick: 22, blunt: 0.8, fat: 0.2, cols: 3 });
  strands(b, { n: 16, end: 142, dip: 16, cut: 36, front: 63, vol: [[0, 42, 44, 42], [32, 52, 54, 46], [58, 48, 58, 50], [92, 32, 50, 50], [126, 24, 44, 48], [190, 18, 36, 40]], groove: 15, thick: 27, blunt: 0.8, fat: 0.2, cols: 3 });
}, { cover: true, feel: 'Long' });

/* ---------- pulled back: everything combed from the hairline to one place ---------- */
const COMB = curve([[0, 57], [22, 55], [42, 58], [57, 69], [68, 90], [78, 96], [88, 87], [102, 90], [120, 112], [146, 126], [180, 129]]);
const combed = (b, tie, vol, o = {}) => { const at = [0, 16, 33, 50, 64, 78, 96, 116, 140, 164], pts = [...at.slice(1).map(a => -a).reverse(), ...at].map(a => [a, COMB(Math.abs(a)), { cut: 0.3, blunt: 0.9 }]); b.mass({ from: tie, tips: pts, high: 1, free: 1, short: 1, long: 1, fat: 0.24, vol, groove: 3.2, thick: 14, edge: 12, valley: 0.16, inside: 0.3, move: 0, cols: 3, rows: hiQ(b) ? 15 : 9, rooted: 1, ...o }); };
style('high-ponytail', 'Ponytail', 'Long', 'high ponytail tied back sleek', b => {
  const tie = [180, 38]; b.cap({ line: 'natural', vol: () => 4, edge: 0.1 }); combed(b, tie, [[0, 32, 30, 26], [38, 32, 28, 22], [56, 26, 22, 20], [90, 14, 15, 16], [130, 9, 9, 10]]);
  // the tail: one full S from the band to the shoulder blades
  const p = b.spot(180, 38, 24).map(v => v * 1000), L = lerp(0.72, 1.3, b.L), K = [[0, 0, 4], [0, 34, -26], [0, 34, -84], [0, -36 * L, -138], [0, -146 * L, -140], [0, -236 * L, -112], [0, -318 * L, -128]].map(([x, y, z]) => [p[0] + x, p[1] + y, p[2] + z]), F = b.frames(K.slice(0, 2).map(q => q.map(v => v / 1000)));
  b.tail({ xyz: K, r: 76 * lerp(0.84, 1.16, b.h.vol), n: 5, cut: 0.16, flat: 0.8, twist: 0.35, shape: [[0, 0.44], [0.07, 0.4], [0.14, 0.62], [0.32, 0.98], [0.5, 1], [0.78, 0.74], [1, 0.1]] }); b.band(K[0].map((v, i) => lerp(v, K[1][i], 0.62) / 1000), F[0], 0.031, b.look.acc.head.c || '#f2355b', b.tailW()(0)); b.pins = [K[1], K[3]].map(q => q.map(v => v / 1000));
  // two soft strands left out in front of the ears
  for (const s of [1, -1]) b.mass({ start: 46, ring: false, begin: [s * 60 - 11, 62], end: [s * 60 + 11, 68], high: 1, fall: 1, vol: [[46, 22, 22, 22], [80, 22, 22, 22], [120, 16, 20, 20]], cut: 20, groove: 3, thick: 11, edge: 9, move: 0.4, fat: 0.1, flick: 0.6, rows: hiQ(b) ? 11 : 7, tips: [[s * 60, 124, { hook: -s * 0.3, up: 12 }]] });
}, { feel: 'Long' });

/* ---------- buzz cut ---------- */
style('buzz-cut', 'Buzz cut', 'Short', 'buzz cut shaved military', b => { b.cap({ line: 'sharp', vol: () => lerp(4, 9, b.L), edge: 0.05, soft: 0.8, den: (az, th) => { const a = Math.abs(az), L = LINES.sharp(a); return smooth(L + 1, L - 9, th) * 0.94; } }); }, { feel: 'Short' });

/* ---------- long straight hair ---------- */
style('long-straight', 'Long straight hair', 'Long', 'long straight sleek middle part', b => {
  const B = { blunt: 0.6, fat: 0.1, fine: 0.2 }; b.cap(FULL); behind(b, 208, { cut: 7, tip: B });
  b.mass({ part: { az: 0, front: 53, back: [180, 24] }, waist: [[92, 1], [108, 0.995], [130, 0.95], [156, 0.9], [184, 0.92], [215, 0.95]], vol: [[0, 38, 40, 38], [32, 44, 46, 40], [58, 40, 50, 44], [92, 24, 42, 44], [126, 14, 34, 40], [165, 12, 28, 34], [230, 10, 22, 28]], groove: 3.4, thick: 17, fall: 1, move: 0.5, rows: hiQ(b) ? 20 : 11, cut: 7,
    tips: [[61, 186, { cut: 9, l: [46, 54], blunt: 0.3, fat: 0.08 }], [92, 194, B], [122, 199, B], [151, 202, B], [180, 203, B], [209, 202, B], [238, 199, B], [268, 194, { ...B, cut: 9 }], [299, 186, { r: [-46, 54], blunt: 0.3, fat: 0.08 }]] });
}, { cover: true, feel: 'Long' });

/* ---------- short bob ---------- */
style('bob', 'Short bob', 'Medium', 'bob chin length sleek', b => {
  const B = { blunt: 0.6, fat: 0.12, fine: 0.2 }; b.cap(FULL);
  b.mass({ start: 50, ring: false, begin: [66, 86], end: [294, 86], fall: 1, vol: [[50, 24, 24, 24], [92, 20, 28, 28], [114, 18, 28, 26], [140, 2, 10, 12]], cut: 5, groove: 3, thick: 15, tint: 0.62, sheen: 0, move: 0.4, tips: [[84, 136, B], [116, 135, B], [148, 132, B], [180, 131, B], [212, 132, B], [244, 135, B], [276, 136, B]] });
  b.mass({ part: { az: 24, front: 53, back: [188, 24] }, vol: [[0, 42, 44, 42], [32, 51, 52, 45], [60, 48, 57, 48], [94, 32, 53, 51], [116, 22, 46, 44], [140, 0, 18, 20]], cut: 6, groove: 3.8, thick: 18, fall: 1, move: 0.35,
    tips: [[62, 140, { cut: 11, hook: -0.2, l: [56, 60], blunt: 0.15 }], [96, 131, { cut: 6, ...B }], [134, 126, { cut: 5, ...B }], [176, 124, { cut: 5, ...B }], [218, 126, { cut: 6, ...B }], [258, 131, { cut: 9, ...B }], [292, 139, { cut: 36, hook: 0.14, blunt: 0.15 }], [318, 98, { cut: 9, hook: 0.34, up: 6 }], [342, 86, { hook: 0.42, fat: 0.02, up: 5, r: [4, 60] }]] });
}, { cover: true, feel: 'Long' });

/* ---------- slicked back ---------- */
style('slicked-back', 'Slicked back', 'Short', 'slicked back combed quiff', b => {
  b.cap({ line: 'natural', vol: () => 5, edge: 0.1 }); nape(b, { from: 100, to: 135, n: 5, cut: 12, up: 16, dip: 8, vol: [[50, 14, 14, 14], [90, 12, 14, 18], [140, 10, 12, 16]], tint: 0.84 });
  combed(b, [180, 84], [[0, 40, 38, 32], [28, 46, 38, 32], [50, 42, 26, 26], [66, 26, 18, 22], [100, 12, 11, 20], [130, 8, 9, 14]], { groove: 4, valley: 0.24, edge: 16, thick: 18 });
}, { feel: 'Short' });

/* ---------- fluffy middle part: lifted at the roots, light at the ends ---------- */
style('fluffy-middle-part', 'Fluffy middle part', 'Medium', 'fluffy middle part airy layered', b => {
  b.cap(FULL); nape(b, { to: 134, cut: 16, up: 26 });
  b.mass({ part: { az: 6, front: 54, back: [186, 22] }, vol: [[0, 52, 54, 52], [28, 64, 60, 52], [52, 66, 60, 52], [78, 44, 50, 48], [112, 24, 34, 38]], cut: 17, groove: 4.6, thick: 19, fall: 0.2, fat: 0.07, flick: 0.55,
    tips: [[36, 92, { cut: 12, hook: -0.4, up: 18, l: [26, 55] }], [60, 103, { cut: 18, hook: -0.16, up: 16 }], [90, 97, { cut: 14, hook: 0.24, up: 30 }], [126, 104, { cut: 14, hook: 0.2, up: 32 }], [166, 111, { cut: 14, hook: 0.1, up: 26 }], [206, 111, { cut: 14, hook: -0.12, up: 26 }], [246, 104, { cut: 14, hook: -0.22, up: 32 }], [280, 97, { cut: 16, hook: -0.22, up: 30 }], [309, 104, { cut: 12, hook: 0.14, up: 16 }], [334, 90, { hook: 0.4, up: 18, r: [-12, 55] }]] });
  b.mass({ part: { az: 6, front: 47, back: [186, 26] }, high: 1, free: 1, vol: [[0, 57, 59, 57], [28, 70, 66, 58], [52, 72, 66, 58], [78, 54, 58, 56]], cut: 12, groove: 3, thick: 9, edge: 8, fat: 0.03, flick: 0.4, inside: 0.4, rows: hiQ(b) ? 11 : 6, tips: [[46, 64, { up: 12, hook: -0.26 }], [84, 66, { up: 16, hook: 0.1 }], [124, 68, { up: 16, hook: 0.16 }], [168, 74, { up: 14 }], [212, 73, { up: 14 }], [252, 67, { up: 16, hook: -0.16 }], [290, 64, { up: 16, hook: -0.1 }], [326, 63, { up: 12, hook: 0.26 }]] });
}, { feel: 'Short' });

/* ---------- long flowing waves ---------- */
style('long-waves', 'Long flowing waves', 'Long', 'long wavy beach waves mermaid', b => {
  b.cap(FULL); behind(b, 200, { wave: [6, 60, 5] });
  // a deep side parting, one long sweep across the brow, and big S-bends that close in at the neck and turn out below it
  b.mass({ part: { az: 24, front: 53, back: [188, 24] }, waist: NECK, vol: OVER, groove: 4.4, thick: 18, fall: 1, move: 0.45, rows: hiQ(b) ? 30 : 13, wave: [13, 60, 7], fat: 0.14, cut: 26, flick: 0.7,
    tips: [[74, 172, { cut: 24, hook: -0.2, up: 10, l: [60, 66] }], [112, 184, { cut: 24, hook: 0.2, up: 18 }], [152, 191, { cut: 24, hook: -0.16, up: 18 }], [194, 192, { cut: 24, hook: 0.16, up: 18 }], [236, 186, { cut: 26, hook: 0.2, up: 18 }], [277, 172, { cut: 62, hook: -0.2, up: 12 }], [310, 108, { cut: 13, hook: 0.24, up: 10 }], [334, 88, { hook: 0.4, up: 6, r: [2, 62], fat: 0.02 }]] });
}, { cover: true, feel: 'Long' });

/* ---------- straight with bangs ---------- */
style('straight-bangs', 'Straight with bangs', 'Long', 'straight hair blunt bangs hime fringe', b => {
  const e = 194, B = { blunt: 0.6, fat: 0.1, fine: 0.2 }; b.cap(FULL);
  b.mass({ start: 40, ring: false, begin: [58, 84], end: [302, 84], fall: 1, waist: NECK, vol: [[40, 36, 36, 36], [90, 26, 38, 40], [140, 16, 30, 36], [220, 10, 22, 28]], cut: 6, groove: 3, thick: 17, move: 0.55, rows: hiQ(b) ? 17 : 10, tint: 0.92, tips: [73, 100, 127, 153, 180, 207, 233, 260, 287].map((a, i) => [a, e + (i % 2) * 2, { ...B }]) });
  // a full, level fringe that curves with the brow, and a smooth cap of hair behind it
  b.mass({ from: [180, 20], vol: [[0, 40, 40, 38], [30, 49, 45, 40], [58, 46, 48, 41], [84, 29, 43, 40], [130, 12, 29, 34]], cut: 4, groove: 3.4, thick: 17, fall: 1, short: 0.9, tips: sides([[10, 85, { cut: 4, ...B }], [29, 85, { cut: 4, ...B }], [46, 87, { cut: 11, ...B }], [67, 132, { cut: 9, ...B }], [97, 139, { cut: 7, ...B }], [129, 142, { cut: 7, ...B }], [162, 144, { cut: 7, ...B }]], { first: { cut: 4 } }) });
}, { cover: true, feel: 'Long' });

/* ---------- shoulder-length curls ---------- */
style('shoulder-curls', 'Shoulder-length curls', 'Curly', 'shoulder length curls curly bouncy', b => {
  const dots = cells(130), k1 = moved(dots, 0, 0, 0.92), k2 = moved(dots, 21, 5, 0.92), B = { blunt: 0.4, fat: 0.28 }; b.cap(FULL);
  b.mass({ start: 46, ring: false, begin: [68, 86], end: [292, 86], fall: 1, vol: [[46, 30, 30, 30], [90, 34, 42, 42], [130, 32, 48, 48], [170, 14, 28, 30]], bump: (a, t) => 16 * k1(a, t) - 9, cell: k1, curl: 1.25, cut: 10, groove: 1.6, valley: 0.06, thick: 24, edge: 22, tint: 0.66, move: 0.45, rows: hiQ(b) ? 20 : 13, sheen: 0, tips: [[82, 152, B], [110, 161, B], [138, 165, B], [166, 167, B], [194, 167, B], [222, 165, B], [250, 161, B], [278, 152, B]] });
  b.mass({ part: { az: 18, front: 53, back: [186, 24], soft: 7 }, vol: [[0, 54, 56, 52], [32, 66, 66, 58], [60, 60, 72, 64], [92, 46, 70, 68], [130, 32, 60, 60]], bump: (a, t) => 18 * k2(a, t) - 10, cell: k2, curl: 1.25, cut: 12, groove: 1.6, valley: 0.06, thick: 27, edge: 25, fall: 1, move: 0.35, rows: hiQ(b) ? 24 : 14, sheen: 0,
    tips: [[60, 122, { cut: 16, ...B, l: [52, 58] }], [90, 134, B], [121, 139, B], [152, 141, B], [184, 142, B], [216, 141, B], [248, 138, B], [277, 130, { cut: 15, ...B }], [303, 116, { cut: 16, ...B }], [328, 92, { hook: 0.24, r: [2, 61], ...B }]] });
}, { cover: true, feel: 'Curly' });

/* ---------- modern mullet ---------- */
style('modern-mullet', 'Modern mullet', 'Medium', 'modern mullet wolf cut shag', b => {
  b.cap({ line: 'natural', vol: () => 7, edge: 0.24 });
  b.mass({ start: 58, ring: false, begin: [104, 98], end: [256, 98], fall: 1, vol: [[50, 26, 26, 26], [92, 20, 24, 28], [130, 10, 16, 24], [180, 0, 8, 16]], cut: 17, groove: 3.6, thick: 15, tint: 0.86, move: 0.5, fat: 0.08, flick: 0.6, tips: [[122, 156, { hook: 0.2, up: 26 }], [151, 170, { hook: 0.14, up: 32 }], [181, 175, { hook: 0.05, up: 28 }], [210, 169, { hook: -0.14, up: 32 }], [239, 155, { hook: -0.2, up: 26 }]] });
  b.mass({ from: [172, 18], vol: [[0, 48, 48, 46], [30, 53, 50, 46], [56, 49, 42, 44], [78, 34, 28, 38], [116, 16, 18, 28]], cut: 19, groove: 4.2, thick: 17, fat: 0.06, bend: a => 9 * smooth(74, 40, Math.abs(a)),
    tips: [[-156, 122, { cut: 22, up: 32, hook: -0.12 }], [-118, 108, { cut: 19, up: 34, hook: -0.24 }], [-84, 91, { cut: 17, up: 20, hook: -0.2 }], [-58, 100, { cut: 22, up: 8, hook: 0.14 }], [-32, 83, { cut: 13, up: 7, hook: 0.3 }], [-7, 89, { cut: 16, up: 4, hook: 0.3 }], [19, 81, { cut: 13, up: 7, hook: 0.3 }], [43, 87, { cut: 17, up: 6, hook: 0.22 }], [64, 98, { cut: 18, up: 12, hook: -0.1 }], [90, 91, { cut: 17, up: 22, hook: 0.22 }], [124, 110, { cut: 21, up: 34, hook: 0.22 }], [162, 123, { cut: 22, up: 30, hook: 0.1 }]] });
}, { feel: 'Short' });

/* ---------- fluffy textured fringe ---------- */
style('fluffy-fringe', 'Fluffy textured fringe', 'Short', 'fluffy textured fringe taper volume', b => {
  b.cap({ line: 'natural', vol: (az, th) => lerp(14, 4, smooth(70, 116, th)), edge: 0.16, den: fade(98, 126) });
  b.mass({ from: [174, 20], vol: [[0, 52, 52, 48], [28, 61, 53, 44], [52, 58, 44, 32], [74, 42, 26, 20], [104, 20, 10, 12]], cut: 17, groove: 4.6, thick: 20, edge: 17, fat: 0.08, bend: a => 14 * smooth(74, 40, Math.abs(a)),
    tips: [[-164, 97, { cut: 5, fat: 0.3 }], [-124, 92, { cut: 5, fat: 0.3 }], [-86, 87, { cut: 11, up: 6, hook: 0.04 }], [-57, 93, { cut: 20, up: 10, hook: 0.22 }], [-30, 86, { cut: 13, up: 9, hook: 0.34 }], [-4, 92, { cut: 17, up: 5, hook: 0.34 }], [24, 85, { cut: 13, up: 9, hook: 0.34 }], [53, 92, { cut: 16, up: 11, hook: 0.2 }], [86, 87, { cut: 5, up: 6, fat: 0.2 }], [124, 92, { cut: 5, fat: 0.3 }], [164, 97, { cut: 5, fat: 0.3 }]] });
  b.mass({ from: [174, 20], high: 1, free: 1, vol: [[0, 57, 57, 53], [28, 67, 59, 50], [52, 65, 51, 38], [76, 50, 34, 26]], cut: 11, groove: 3, thick: 9, edge: 8, fat: 0.03, flick: 0.45, inside: 0.4, bend: a => 14 * smooth(74, 40, Math.abs(a)), rows: hiQ(b) ? 10 : 6, tips: [[-150, 62, { up: 6 }], [-104, 58, { up: 10 }], [-62, 60, { up: 11, hook: 0.16 }], [-24, 64, { up: 9, hook: 0.3 }], [14, 60, { up: 10, hook: 0.32 }], [54, 62, { up: 11, hook: 0.2 }], [100, 58, { up: 10 }], [152, 62, { up: 6 }]] });
}, { feel: 'Short' });

/** Styles from earlier versions, matched to the closest new one, so old characters keep their character. */
const OLD = { 'messy-fluff': 'messy-wavy-fringe', 'cloud-curls': 'shoulder-curls', 'long-side-fringe': 'long-layers', 'rockstar-waves': 'long-waves', 'lion-mane': 'shoulder-curls', 'rounded-afro': 'afro', 'box-braids': 'long-braids', cornrows: 'long-braids', 'shoulder-locs': 'medium-locs', 'pompadour-fade': 'slicked-back', 'crew-cut': 'buzz-cut', 'caesar-cut': 'textured-crop', 'french-crop': 'textured-crop', 'short-fringe': 'textured-crop', 'side-part': 'side-swept', 'taper-fade': 'textured-crop', 'high-fade': 'textured-crop', 'low-fade': 'textured-crop', undercut: 'fluffy-fringe', 'faux-hawk': 'fluffy-fringe', 'pixie-cut': 'messy-wavy-fringe', 'middle-part': 'fluffy-middle-part', 'wolf-cut': 'modern-mullet', shag: 'modern-mullet', mullet: 'modern-mullet', 'shoulder-length': 'shoulder-layers', 'soft-waves': 'long-waves', surfer: 'long-waves', 'swept-back': 'slicked-back', 'curtain-bangs': 'shoulder-layers', 'wispy-bangs': 'straight-bangs', 'blunt-bangs': 'straight-bangs', 'side-swept-bangs': 'side-swept', 'hime-cut': 'straight-bangs', 'layered-bob': 'bob', 'emo-fringe': 'messy-wavy-fringe', 'gothic-layers': 'long-layers', 'loose-curls': 'shoulder-curls', 'tight-curls': 'shoulder-curls', 'short-afro': 'afro', 'high-top': 'curly-taper', 'curly-fringe': 'curly-taper', 'coily-crop': 'curly-taper', 'curly-undercut': 'curly-taper', 'long-curls': 'shoulder-curls', 'finger-coils': 'curly-taper', 'twist-out': 'afro', 'knotless-braids': 'long-braids', 'fulani-braids': 'long-braids', 'two-strand-twists': 'medium-locs', 'short-twists': 'medium-locs', 'short-locs': 'medium-locs', 'long-locs': 'medium-locs', 'freeform-locs': 'medium-locs', 'braided-ponytail': 'high-ponytail', 'braided-bun': 'high-ponytail', 'bantu-knots': 'curly-taper', 'twin-plaits': 'long-braids', 'side-braid': 'long-braids', 'low-ponytail': 'high-ponytail', 'bubble-ponytail': 'high-ponytail', 'textured-ponytail': 'high-ponytail', pigtails: 'high-ponytail', 'space-buns': 'bob', 'double-puffs': 'afro', 'messy-bun': 'high-ponytail', 'slick-bun': 'high-ponytail', 'top-knot': 'high-ponytail', 'half-up': 'long-layers', mohawk: 'fluffy-fringe', 'liberty-spikes': 'fluffy-fringe', spikes: 'fluffy-fringe', headscarf: 'bob' };
/** The style an id stands for today. */
export const styleId = id => (BY[id] ? id : OLD[id] || 'messy-wavy-fringe');
export const hairStyle = id => BY[styleId(id)];
// styles that have been redrawn lock by lock
for (const id in CUTS) if (BY[id]) BY[id].build = b => { b.g.use('locks'); CUTS[id](b); };
export const HAIR_GROUPS = ORDER.filter(g => HAIR.some(h => h.group === g));
