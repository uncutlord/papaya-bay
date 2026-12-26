// The new hairstyles, each one drawn lock by lock (see locks.js). Nothing here is mirrored or repeated: every row lists its
// locks one at a time, with their own length, width, bend and flick, the way a stylist would cut them.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';

const D = Math.PI / 180, flat = (a, t) => [t * Math.sin(a * D), t * Math.cos(a * D)], back = (x, y) => [Math.atan2(x, y) / D, Math.hypot(x, y)];
/** Hairlines, degrees down from the crown at each turn: a soft peak, recessed temples, a sideburn, a step over the ear, a low nape. */
export const EDGE = {
  him: along([[0, 47], [12, 46], [26, 45.5], [38, 47.5], [50, 56], [60, 69], [68, 84], [75, 98], [83, 101], [89, 93], [95, 81], [108, 80], [116, 92], [124, 109], [140, 121], [160, 128], [180, 129]]),
  her: along([[0, 46], [10, 47], [24, 48], [38, 52], [50, 61], [60, 74], [70, 88], [80, 95], [90, 86], [97, 80], [108, 80], [117, 94], [126, 110], [142, 121], [160, 127], [180, 128]]),
};
/** A path from root to end across the map. bow bends it sideways (share of its length), hook turns the last stretch, lifts are heights along it. */
const sweep = (root, end, bow = 0, lifts = [12, 24, 20, 10], hook = 0) => {
  const a = flat(...root), b = flat(...end), dx = b[0] - a[0], dy = b[1] - a[1], n = lifts.length - 1;
  return lifts.map((l, i) => { const t = i / n, k = bow * Math.sin(Math.PI * t) + hook * smooth(0.55, 1, t) ** 1.5; return [...back(a[0] + dx * t + dy * k, a[1] + dy * t - dx * k), l]; });
};

export const CUTS = {};
/** Waves answer to the curl slider: flat at one end, twice as deep at the other. */
Sculptor.prototype.fall = function (pts, wave, more) { return falling(pts, wave && [wave[0] * this.wave, wave[1], wave[2], (wave[3] ?? 4) * this.wave], more); };

/* ---------- Messy fringe: grown-out layers pushed forward from a crown whorl, a broken fringe swept to one side, flicks at the ears and nape ---------- */
CUTS['messy-wavy-fringe'] = bar => {
  const s = new Sculptor(bar), W = [165, 12];
  s.shape([[0, 34, 34, 34], [28, 38, 34, 36], [46, 27, 25, 34], [62, 14, 16, 30], [80, 8, 10, 23], [100, 6, 8, 15], [125, 5, 6, 7]]).cap({ line: EDGE.him });
  // nape, underneath
  for (const [a, t, w, up, hook, sp] of [[116, 115, 62, 6, -.12, 13], [137, 128, 70, 14, .16, -15], [160, 119, 66, 5, -.14, 14], [183, 132, 72, 15, .16, -15], [206, 121, 68, 6, .14, 14], [228, 129, 66, 14, -.16, -14], [246, 114, 58, 6, .14, 12]])
    s.lock({ p: sweep([lerp(180, a, .85), 62], [a, t], 0, [-6, 0, 1, up], hook), w, h: 8, belly: .35, dark: .25, sheen: 0, fall: .55, split: [[.35, sp, -.12, 26]] });
  // behind the ears and round the back
  for (const [a, t, w, up, hook, sp] of [[106, 103, 74, 11, .16, 17], [134, 114, 88, 8, -.12, -20], [164, 119, 92, 13, .1, 20], [195, 113, 90, 7, -.12, -20], [225, 118, 88, 12, .14, 19], [252, 104, 76, 9, -.14, -17]])
    s.lock({ p: sweep([a, 34], [a + 2, t], .03, [-5, 1, 1, up], hook), w, h: 11, belly: .5, split: [[.4, sp, -.1, 34], [.6, -sp * .9, .02, 22]] });
  // over the temples, in front of the ears
  for (const [a, t, w, up, hook, sp] of [[84, 97, 70, 8, -.16, -15], [66, 103, 52, 4, .1, 11], [-86, 100, 72, 10, .18, 16], [-67, 97, 54, 5, -.1, -12]])
    s.lock({ p: sweep([a * 1.12, 28], [a, t], .05 * Math.sign(a), [0, 1, 1, up], hook), w, h: 10, belly: .5, split: [[.45, sp, -.1, 27]] });
  // the crown, falling back over them
  for (const [a, t, w, up, hook, sp] of [[88, 76, 84, 13, .16, 19], [122, 88, 96, 9, -.1, -22], [158, 82, 98, 14, .12, 22], [194, 92, 98, 9, -.1, -21], [230, 82, 96, 13, .12, 21], [264, 78, 84, 10, -.14, -18]])
    s.lock({ p: sweep(W, [a, t], .06, [0, 4, 4, up], hook), w, h: 12, belly: .55, root: .34, split: [[.42, sp, -.1, 36], [.62, -sp * .8, -.02, 24]] });
  // the fringe: two big sweeps that open over the left brow, a lock falling between them, and thin strays
  for (const [r, a, t, w, l, up, bow, hook, sp] of [
    [[-62, 26], -66, 93, 74, 2, 9, .06, -.16, [[.4, -15, -.12, 28], [.6, 13, .03, 18]]],
    [[-26, 18], -46, 88, 104, 5, 7, -.1, -.2, [[.36, 24, .02, 42], [.52, -22, -.13, 32]]],
    [[62, 25], 62, 95, 76, 2, 10, -.06, .17, [[.4, 16, -.1, 28], [.6, -14, .02, 18]]],
    [[34, 18], 40, 89, 98, 5, 7, .1, .2, [[.36, -23, -.06, 40], [.55, 20, -.1, 30]]],
    [[2, 18], -13, 93, 70, 6, 4, .1, -.16, [[.4, 16, -.15, 30], [.62, -13, .02, 18]]],
    [[20, 18], 13, 80, 40, 7, 6, .12, .14, [[.5, 9, .1, 17]]]])
    s.lock({ sec: 'fringe', p: sweep(r, [a, t], bow, [-14, -4, l, l, up], hook), w, h: 13, belly: .55, root: .5, face: 1, split: sp });
  s.wisps({ from: -60, to: 58, n: 15, long: 8, w: 20, dir: a => a * .12 }).wisps({ from: 66, to: 88, n: 4, long: 8, w: 16, dir: 5 }).wisps({ from: -88, to: -66, n: 4, long: 8, w: 16, dir: -5 });
  // on top: shorter pieces that cross the others and break up the outline
  for (const [r, a, t, w, up, bow, hook, sp] of [[W, -58, 60, 78, 12, .2, -.14, 17], [W, -14, 55, 80, 17, .12, -.14, 18], [W, 40, 60, 78, 13, -.1, .18, -17], [[178, 18], 172, 58, 80, 13, .1, -.16, 17], [W, 100, 55, 74, 13, .08, -.12, -15], [[-150, 17], -112, 56, 74, 13, .12, -.18, 16]])
    s.lock({ p: sweep(r, [a, t], bow, [1, 9, 12, up], hook), w, h: 13, belly: .52, root: .34, tone: .05, split: [[.42, sp, -.12, w * .36]] });
  return s.finish();
};

/* ---------- Jagged fringe: a full, smooth crop. One big soft dome that stands well off the head and stops in a crisp corner over each ear, a point of
   hair in front of the ear, a fringe cut into separate points down to the lids, a dip at the crown and a few hairs out of place ---------- */
CUTS['jagged-fringe'] = bar => {
  const s = new Sculptor(bar), W = [128, 11], G = (v, w) => Math.exp(-((v / w) ** 2));
  s.dome([0, 25, 48, 62, 76, 90, 108, 130, 155, 180], [
    [0, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92], [18, 97, 98, 99, 100, 101, 100, 98, 95, 92, 91], [34, 95, 98, 103, 106, 108, 108, 104, 98, 91, 89], [46, 79, 84, 93, 98, 99, 98, 97, 94, 89, 87],
    [60, 50, 55, 70, 85, 93, 95, 95, 92, 85, 82], [74, 26, 28, 40, 64, 90, 99, 96, 86, 75, 71], [84, 15, 17, 24, 47, 86, 105, 92, 72, 60, 56], [94, 9, 10, 13, 26, 64, 105, 80, 50, 40, 38], [106, 7, 8, 9, 13, 24, 60, 42, 27, 21, 20], [120, 6, 6, 6, 7, 9, 14, 13, 11, 10, 10], [140, 5, 5, 5, 5, 6, 7, 7, 7, 7, 7]],
    // the dip where the crown parts, with a swell either side of it
    (az, th) => { if (th > 50) return 0; const r = 0.38 * Math.sin(th * D), x = r * Math.sin(az * D), z = r * Math.cos(az * D); return (8 * G(x + 0.045, 0.12) + 11 * G(x - 0.14, 0.06) - 26 * G(x - 0.064, 0.027)) * G(z - 0.02, 0.14) * smooth(50, 38, th); });
  s.band = [0.247, 0.203];
  s.cap({ line: along([[0, 47], [14, 47], [28, 48], [40, 52], [50, 60], [58, 72], [64, 84], [72, 93], [82, 95], [92, 94.5], [102, 95], [114, 100], [128, 107], [142, 114], [160, 120], [180, 122]]) });
  // behind the ears and down the nape: short hair lying close, ending in separate points
  for (const [a, t, w, hook] of [[106, 112, 42, .06], [113, 117, 46, -.08], [121, 119, 48, .1], [130, 126, 50, -.1], [141, 128, 50, .1], [152, 135, 50, -.08], [163, 137, 50, .08], [174, 142, 48, -.08], [185, 139, 48, .08], [196, 141, 50, .08], [207, 135, 50, -.1], [218, 131, 50, .1], [229, 125, 50, -.1], [239, 120, 48, .1], [247, 116, 46, -.08], [254, 112, 42, .06]])
    s.lock({ sec: 'nape', hug: 1, p: [[a, 88, 22], [a, lerp(88, t, .45), 14], [a, lerp(88, t, .76), 8], [a + hook * 26, t, 3]], w, h: 5, belly: .46, root: .9, taper: 1.6, sheen: .1, n: s.hi ? 9 : 5 });
  // the lower edge of the dome, one clean line: a corner over each ear, dropping away in front and behind
  const hem = along([[60, 101], [68, 100], [76, 97.5], [84, 94], [90, 92], [97, 94], [106, 98.5], [118, 104], [130, 109], [144, 114], [160, 119], [180, 122]]);
  for (const [a, w, jit] of [[67, 78, .6], [78, 80, -.5], [89, 82, 0], [100, 82, .7], [111, 86, -.6], [123, 92, .8], [136, 98, -.7], [150, 100, .9], [165, 98, -.6], [180, 96, .7], [195, 98, -.8], [210, 100, .6], [224, 98, -.7], [237, 92, .8], [249, 86, -.5], [260, 82, .6], [271, 82, 0], [282, 80, -.6], [293, 78, .5]])
    s.lock({ sec: Math.abs(a - 180) > 60 ? 'side' : 'back', p: sweep(W, [a, hem(a > 180 ? 360 - a : a)], .02, [-8, 0, 0, 1], 0), w, h: 9, belly: .7, root: .3, taper: 2.6, tip: .86, hem, jit, sheen: .16 });
  // a middle step under that edge, so the sides are full all the way in and there is no hollow above the ear
  for (const [k, x] of [[1, 0], [-1, 1.5]]) for (const [a0, a1, t, w, l0, l1] of [[70, 72, 107, 50, 26, 16], [79, 80, 109, 52, 48, 24], [87.5, 87.5, 105, 48, 62, 40], [118, 119, 107, 54, 54, 34]])
    s.lock({ sec: 'side', hug: 1, p: [[a0 * k, 74, l0 + 8], [a0 * k, 86, l0], [lerp(a0, a1, .6) * k, lerp(86, t, .55), lerp(l0, l1, .5)], [a1 * k, t + x, l1]], w, h: 8, belly: .5, root: .9, taper: 1.8, dark: .1, sheen: .1, n: s.hi ? 9 : 5 });
  // in front of the ears: a full patch of hair lying close to the skin and running down to a point, one side longer
  for (const [k, x] of [[1, 0], [-1, 4]]) for (const [a0, a1, a2, a3, t, w] of [[98, 97, 94.5, 92, 110, 46], [90, 90.5, 90, 89.5, 117 + x, 52], [80, 82, 85, 87, 122 + x, 54], [71, 74, 79.5, 84, 119 + x, 50]])
    s.lock({ sec: 'side', hug: 1, face: 1, p: [[a0 * k, 78, 18], [a1 * k, lerp(78, t, .42), 13], [a2 * k, lerp(78, t, .76), 8], [a3 * k, t, 3]], w, h: 6, belly: .42, root: .9, taper: 1.5, sheen: .1, n: s.hi ? 11 : 5 });
  // the long front corner of each side, framing the face
  s.lock({ sec: 'side', p: [[...W, -8], [80, 34, -1], [68, 58, 0], [64, 80, 0], [64.5, 98, 0], [66.5, 114, -1]], w: 92, h: 9, belly: .58, root: .3, taper: 1.7, sheen: .16 });
  s.lock({ sec: 'side', p: [[...W, -8], [-96, 26, -1], [-72, 56, 0], [-64.5, 82, 0], [-65, 102, 0], [-68, 119, -1]], w: 92, h: 9, belly: .58, root: .3, taper: 1.7, sheen: .16 });
  // the outer layer of the dome
  for (const [a, t, w, hook, sp, gl] of [[70, 73, 116, .05, 24, [[-.5, -.1, .9, -8]]], [97, 74, 118, -.06, -26, [[-.3, .35, 1, -6]]], [122, 82, 118, .07, 26, [[-.55, .1, .8, 6]]], [150, 92, 116, -.08, -26, [[-.2, .5, 1, 0]]], [181, 96, 114, .08, 25, [[-.6, -.05, .9, 5], [.2, .34, .7, 5]]], [212, 91, 116, -.08, -26, [[-.35, .4, 1, -4]]], [240, 82, 118, .07, 26, [[-.5, .05, .8, 0]]], [266, 74, 118, -.06, -26, [[-.2, .45, .9, 6]]], [292, 73, 116, .05, 24, [[-.05, .35, 1, 10]]]])
    s.lock({ sec: 'crown', p: sweep(W, [a, t], .04, [-6, 2, 3, 1], hook), w, h: 9, belly: .6, root: .28, taper: 2.2, sheen: .16, glint: gl, split: [[.5, sp, -.08, 36]] });
  // the fringe: a solid layer to just above the brows, then separate points
  for (const [a, t, w] of [[-60, 86, 66], [-49, 82, 62], [-38, 81, 62], [-29.5, 77, 50], [-17, 75, 52], [-5, 80, 66], [9.5, 78, 62], [19, 72, 58], [28.5, 79, 60], [40, 80, 56], [50, 82, 56], [60, 86, 64]])
    s.lock({ sec: 'fringe', p: sweep([a * 1.05, 34], [a, t], 0, [-14, -9, -7, -6], 0), w, h: 6, belly: .72, root: .8, taper: 1.5, dark: .15, sheen: 0, n: s.hi ? 9 : 5 });
  for (const [r, a, t, w, belly, taper, hook, gl, sp] of [
    [[-66, 25], -54, 97, 50, .55, 1.6, .03, [[-.5, .3, .7, 12]]],
    [[-52, 23], -43, 92, 48, .56, 1.5, .03, [[-.7, -.2, 1, 10]]],
    [[-40, 22], -25, 93, 68, .55, 1.55, .05, [[-.62, .66, 1, 4]], [[.62, 13, -.03, 15]]],
    [[-25, 21], -13.5, 100, 34, .6, 1.5, .02, [[-.8, .1, .5, 3]]],
    [[-15, 23], -11, 94, 22, .6, 1.4, 0, null],
    [[-3, 20], -9.5, 101, 74, .56, 1.7, -.05, [[-.1, .55, 1, 0]], [[.6, 17, -.05, 18], [.66, -12, -.09, 13]]],
    [[15, 20], 1, 98, 64, .56, 1.6, -.05, null, [[.6, 14, -.06, 16], [.7, -9, .0, 10]]],
    [[24, 23], 22.5, 95, 20, .55, 1.3, 0, null],
    [[33, 21], 28, 92, 46, .55, 1.5, 0, [[-.55, .5, 1, -4]]],
    [[45, 23], 40.5, 91, 24, .56, 1.4, 0, [[-.35, .35, .8, -4]]],
    [[56, 24], 51.5, 96, 40, .55, 1.5, 0, [[-.5, .4, .55, -8]]],
    [[68, 26], 60, 93, 52, .58, 1.6, -.02, null]])
    s.lock({ sec: 'fringe', p: sweep(r, [a, t], 0, [-10, 1, 1, 0, 2], hook), w, h: 8, belly, root: .55, taper, sheen: .16, face: 1, glint: gl, split: sp });
  // a few hairs out of place on one side of the crown
  s.lock({ p: [[60, 24, -4], [72, 28, 12], [82, 33.5, 20], [89, 39.5, 13], [91, 44, -3]], w: 5, h: 3.5, belly: .5, root: .5, loose: 1, small: 1, sheen: 0, move: 0 }).lock({ p: [[92, 30, -3], [90, 35, 9], [90, 40, 11], [91, 45, 1]], w: 5, h: 3.5, belly: .5, root: .5, loose: 1, small: 1, sheen: 0, move: 0 })
    .lock({ p: [[84, 34, -6], [89, 41, 6], [91, 47, 16], [92, 52, 25], [92, 55, 25]], w: 30, h: 7, belly: .4, root: .8, taper: 1.4, small: 1, sheen: 0, move: 0 });
  return s.finish();
};

/** A long lock: leaves the parting, arches over the head, then falls. at: points on the way as [x, y, lift] on the flat map or [turn, down, lift];
 *  wave: [degrees sideways, length of one wave in degrees of fall, where it starts, lift of the wave]. */
const falling = (pts, wave, more = 5) => {
  const P = pts.map(([a, t, l]) => [...flat(a, t), l]), n = P.length - 1, g = i => P[Math.max(0, Math.min(n, i))], N = n * more, out = [];
  for (let i = 0; i <= N; i++) { const f = i / more, k = Math.min(n - 1, f | 0), u = f - k, a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2), q = [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)); let [az, th] = back(q[0], q[1]), l = q[2]; if (wave) { const [w, per, ph, up = 4] = wave, on = smooth(74, 128, th); az += w * on * Math.sin((th / per + ph) * 6.2832); l += up * on * Math.cos((th / per + ph) * 6.2832); } out.push([az, th, l]); }
  return out;
};

/* ---------- Flicked curtains: parted in the middle with a dip at the crown, two big curtains that swing out at the temple, in at the brow and end in points on
   the cheeks, then layer under layer down to the collar, every one flicking out at its end ---------- */
CUTS['flicked-curtains'] = bar => {
  const s = new Sculptor(bar), hi = s.hi, rows = n => (hi ? n : s.mid ? Math.round(n * .55) : Math.round(n * .35)), G = (v, w) => Math.exp(-((v / w) ** 2));
  s.dome([0, 20, 40, 60, 76, 90, 108, 130, 155, 180], [
    [0, 78, 78, 78, 78, 78, 78, 78, 78, 78, 78], [18, 78, 78, 77, 76, 74, 73, 73, 74, 74, 74], [34, 70, 73, 74, 72, 69, 67, 68, 72, 76, 77], [46, 54, 62, 72, 76, 76, 74, 75, 78, 81, 82], [60, 34, 40, 50, 72, 87, 89, 88, 87, 85, 84],
    [74, 20, 22, 31, 60, 92, 102, 99, 94, 87, 83], [88, 12, 14, 22, 50, 88, 104, 101, 93, 83, 77], [104, 10, 11, 18, 45, 79, 93, 91, 83, 73, 67], [125, 9, 11, 18, 40, 66, 78, 76, 68, 58, 52], [150, 9, 12, 21, 38, 54, 61, 59, 53, 45, 41]],
    // the parting lies in a deep groove from the forehead to the crown
    (az, th) => { if (th > 62) return 0; const r = 0.37 * Math.sin(th * D), x = r * Math.sin(az * D), z = r * Math.cos(az * D); return (-40 * G(x, 0.03) + 7 * G(Math.abs(x) - 0.075, 0.045)) * smooth(-0.17, -0.06, z) * smooth(62, 44, th) - 13 * smooth(14, 40, az) * smooth(124, 92, az) * smooth(16, 32, th) * smooth(70, 54, th); });
  s.drape = d => [lerp(1, .95, smooth(0, .12, d)) - .09 * smooth(.1, .22, d) - .2 * smooth(.2, .32, d), 1 - .06 * smooth(.02, .2, d), lerp(1, .6, smooth(.02, .28, d))];
  s.cap({ line: along([[0, 44], [12, 44], [26, 45.5], [38, 50], [48, 58], [58, 71], [66, 84], [74, 94], [84, 95], [92, 90], [102, 90], [114, 98], [128, 108], [144, 117], [160, 123], [180, 125]]) });
  const P = (k, x = 3.2) => back(x, 44 - 57 * k);
  // the bottom layer: longest, darkest, hanging behind the jaw down to the collar
  for (const [a, t, w, hook, up] of [[70, 128, 56, .1, 2], [82, 137, 70, -.1, 4], [95, 141, 80, .1, 6], [110, 146, 86, -.1, 6], [127, 149, 88, .1, 5], [145, 152, 90, -.08, 5], [163, 153, 98, .08, 5], [181, 155, 100, -.08, 5], [199, 153, 98, .08, 5], [217, 151, 90, -.1, 5], [235, 148, 88, .1, 5], [252, 145, 86, -.1, 6], [267, 141, 80, .1, 6], [279, 136, 70, -.1, 4], [290, 128, 56, .1, 2]])
    s.lock({ sec: 'back', p: s.fall([[a, 68, -22], [a, 86, -18], [lerp(180, a, .97), 108, -13], [lerp(180, a, .95), lerp(108, t, .6), -9], [lerp(180, a, .94) + hook * 40, t, up]], [2.4, 40, a / 130, 4], 3), w, h: 9, fall: 1, belly: .55, root: .9, taper: 2.2, dark: .35, sheen: 0, tone: -.06, split: [[.5, w * .3, -.1, w * .36]], n: rows(15) });
  // the sides: full hair from the temple over the ear and down past the jaw, so nothing shows between the curtains and the back
  for (const [k, x] of [[1, 0], [-1, 3]]) for (const [a0, a1, a2, t, w, up] of [[62, 66, 64, 114 + x, 62, 0], [74, 77, 74, 122 + x, 68, -4], [87, 89, 86, 128 - x, 72, -8]])
    s.lock({ sec: 'side', p: s.fall([[a0 * k, 54, -10], [a1 * k, 74, -8], [a1 * k, 92, -8 + up], [a2 * k, 106, -8 + up], [(a2 - 4) * k, t, -4 + up]], [2.2, 40, a0 / 130, 3], 3), w, h: 10, fall: 1, belly: .5, root: .85, taper: 2, dark: .15, sheen: .1, split: [[.55, -k * w * .28, -.08, w * .36]], n: rows(15) });
  // close to the temple, behind the curtains
  for (const k of [1, -1]) s.lock({ sec: 'side', hug: 1, p: [[54 * k, 48, 34], [58 * k, 66, 30], [60 * k, 84, 28], [59 * k, 100, 22], [56 * k, 112, 14]], w: 66, h: 9, belly: .5, root: .9, taper: 2, dark: .2, sheen: 0, n: rows(12) });
  // the middle layer, side by side from cheek to cheek round the back
  for (const [k, sd, via, a, t, w, x, end, hook, sp] of [
    [.2, 1, [58, 40, 5], 74, 119, 90, .0, 16, 7, [[.42, 28, -.1, 34]]], [.36, 1, [82, 38, 5], 92, 128, 98, .16, 18, -7, [[.4, -30, -.12, 38]]], [.52, 1, [106, 38, 5], 111, 133, 104, .3, 16, 8, [[.42, 32, -.1, 40]]], [.7, 1, [130, 38, 5], 130, 138, 108, .1, 15, -8, [[.4, -33, -.12, 42]]], [.88, 1, [155, 38, 5], 151, 141, 110, .24, 14, 7, [[.42, 34, -.1, 42]]],
    [1, 1, [180, 38, 5], 173, 143, 110, .02, 14, -7, [[.4, -34, -.12, 42]]], [.96, -1, [-160, 38, 5], -164, 141, 110, .2, 14, 8, [[.42, 34, -.1, 42]]], [.78, -1, [-136, 38, 5], -141, 139, 110, .06, 15, -7, [[.4, -33, -.12, 42]]], [.6, -1, [-112, 38, 5], -119, 134, 106, .28, 16, 8, [[.42, 32, -.1, 40]]], [.42, -1, [-88, 38, 5], -98, 130, 100, .12, 18, -8, [[.4, -30, -.12, 38]]], [.24, -1, [-62, 40, 5], -78, 121, 92, .22, 16, 7, [[.42, 28, -.1, 34]]]])
    s.lock({ sec: Math.abs(a) < 105 ? 'side' : 'back', p: s.fall([[...P(k, 3.2 * sd), -10], via, [a * .97, 62, 1], [a, 84, 1], [a, t - 12, 3], [a + hook, t, end]], [3.6, 46, x, 6], 4), w, h: 12, fall: 1, belly: .55, root: .28, taper: 2.3, fine: 1.05, sheen: .4, split: sp, n: rows(24) });
  // the top layer: shorter, over the crown, its ends turning up
  for (const [k, sd, via, a, t, w, x, end, hook, sp] of [
    [.16, 1, [46, 34, 10], 72, 92, 92, .1, 20, 8, [[.44, 28, -.1, 34]]], [.4, 1, [82, 32, 10], 97, 99, 98, .3, 22, -8, [[.42, -30, -.12, 36]]], [.64, 1, [116, 32, 10], 124, 104, 102, .16, 20, 9, [[.44, 31, -.1, 38]]], [.9, 1, [152, 32, 10], 153, 109, 104, .0, 18, -8, [[.42, -32, -.12, 40]]],
    [.98, -1, [-168, 32, 10], -176, 110, 104, .2, 18, 8, [[.44, 32, -.1, 40]]], [.74, -1, [-130, 32, 10], -146, 107, 104, .04, 19, -9, [[.42, -31, -.12, 38]]], [.5, -1, [-98, 32, 10], -116, 102, 100, .24, 21, 8, [[.44, 30, -.1, 36]]], [.2, -1, [-52, 34, 10], -84, 95, 94, .12, 22, -8, [[.42, -28, -.12, 34]]]])
    s.lock({ sec: Math.abs(a) < 105 ? 'side' : 'crown', along: [.17, .33], glint: k === .2 ? [[-.6, -.22, 1, -5], [.1, .3, .9, -5]] : k === .16 ? [[-.1, .2, .7, 5]] : null, p: s.fall([[...P(k, 3.2 * sd), -9], via, [a * .96, 54, 7], [a, 74, 6], [a, t - 9, 8], [a + hook, t, end]], [3, 44, x, 5], 4), w, h: 12, fall: 1, belly: .55, root: .28, taper: 2.1, tone: .04, sheen: .5, split: sp, n: rows(20) });
  // the two curtains: up from the parting, out at the temple, in at the brow, out beside the eye and back to a point on the cheek
  s.lock({ sec: 'fringe', p: [[4, 41, -14], [18, 35, 3], [38, 37, 6], [52, 47, 6], [53, 60, 6], [41, 75, 6], [43, 86, 7], [51, 96, 8], [47, 106, 6], [35, 115, 3]], w: 108, h: 15, fall: 1, belly: .44, root: .26, taper: 2.4, face: 1, sheen: .45, split: [[.46, 30, -.16, 34]], along: [.15, .22], glint: [[.18, .42, .8, 5]], n: rows(36) });
  s.lock({ sec: 'fringe', p: [[-4, 41, -14], [-18, 35, 3], [-38, 37, 6], [-53, 47, 6], [-54, 60, 6], [-42, 75, 6], [-45, 86, 7], [-52, 96, 8], [-46, 105, 6], [-33, 113.5, 3]], w: 108, h: 15, fall: 1, belly: .44, root: .26, taper: 2.4, face: 1, sheen: .45, split: [[.44, -30, -.14, 34]], along: [.13, .27], glint: [[-.62, -.28, 1, -5], [.08, .26, .9, -5]], n: rows(36) });
  // strands that cross the cheeks, and one stray on the forehead
  s.curl({ sec: 'fringe', hug: 1, p: [[70, 96, 26], [62, 105, 20], [51, 112, 14], [39, 113, 11]], w: 17, h: 8, n: rows(9) }).curl({ sec: 'fringe', hug: 1, p: [[74, 104, 26], [66, 113, 18], [56, 119, 12], [46, 118, 10]], w: 15, h: 7, n: rows(9) })
    .curl({ sec: 'fringe', hug: 1, p: [[-72, 95, 26], [-63, 104, 20], [-51, 110, 14], [-38, 111, 11]], w: 17, h: 8, n: rows(9) }).curl({ sec: 'fringe', hug: 1, p: [[-76, 104, 26], [-68, 112, 18], [-58, 118, 12], [-48, 117, 10]], w: 15, h: 7, n: rows(9) })
    .curl({ sec: 'fringe', hug: 1, fall: 0, p: [[9, 40, 32], [17, 45, 28], [21.5, 53, 22], [20, 61, 16], [12, 69.5, 11]], w: 27, h: 13, taper: 1.5, n: rows(12) });
  // the flicks down both sides, no two the same size or height: thick where they leave the head, running up to a point
  for (const [w, h, ...p] of [
    [26, 24, [84, 36, -18], [88, 43, -2], [93, 48, 16], [97, 48.5, 46]], [38, 36, [92, 57, -20], [92, 68, -4], [88, 76, 14], [83, 80, 44], [79, 74, 78]], [28, 24, [84, 80, -16], [89, 92, 0], [95, 99, 22], [100, 99, 56]], [32, 28, [101, 92, -18], [98, 105, 0], [93, 113, 28], [88, 108, 78]], [28, 24, [88, 106, -16], [93, 116, 0], [100, 122, 26], [106, 121, 72]], [34, 30, [104, 118, -18], [102, 129, 0], [97, 136, 34], [92, 134, 90]], [36, 32, [94, 132, -18], [100, 143, 0], [107, 149, 34], [113, 149, 84]],
    [34, 32, [-94, 50, -20], [-93, 60, -4], [-89, 67, 20], [-84, 63, 64]], [40, 38, [-84, 62, -20], [-88, 74, -4], [-93, 83, 18], [-98, 85, 50], [-102, 79, 86]], [28, 24, [-97, 82, -16], [-95, 94, 0], [-90, 101, 26], [-84, 99, 70]], [34, 30, [-86, 95, -18], [-91, 109, 0], [-98, 117, 32], [-103, 110, 82]], [26, 22, [-103, 111, -16], [-100, 121, 0], [-95, 127, 26], [-90, 124, 66]], [32, 28, [-93, 122, -18], [-98, 133, 0], [-105, 139, 34], [-111, 135, 88]], [38, 34, [-108, 132, -18], [-106, 145, 0], [-101, 153, 36], [-96, 153, 106]],
    [32, 26, [66, 68, -18], [71, 82, -4], [75, 91, 16], [79, 91, 46]], [30, 26, [-64, 72, -18], [-70, 86, -4], [-74, 95, 16], [-79, 94, 48]], [34, 28, [112, 82, -18], [117, 95, -3], [124, 103, 20], [131, 101, 54]], [34, 28, [-114, 76, -18], [-119, 90, -3], [-126, 98, 20], [-133, 96, 54]], [36, 28, [148, 94, -18], [145, 108, -3], [139, 116, 18], [132, 114, 50]], [36, 28, [-150, 90, -18], [-147, 104, -3], [-141, 112, 18], [-134, 110, 50]], [36, 28, [162, 88, -18], [167, 102, -3], [174, 110, 18], [181, 108, 48]],
    [34, 28, [131, 118, -18], [128, 131, -2], [122, 139, 24], [115, 137, 64]], [34, 28, [-125, 120, -18], [-129, 133, -2], [-135, 141, 24], [-142, 139, 64]], [36, 28, [149, 126, -18], [153, 139, -2], [160, 147, 22], [167, 145, 58]], [36, 28, [-161, 124, -18], [-158, 138, -2], [-152, 146, 22], [-145, 144, 58]], [36, 28, [175, 128, -18], [179, 142, -2], [185, 150, 22], [192, 148, 56]]])
    s.curl({ sec: 'ends', p, w, h, tone: -.05, sheen: .4, n: rows(11) });
  return s.finish();
};

/* ---------- Long flowing waves: a deep parting over the left brow, a sweep across the forehead, long layers that turn out at the ends ---------- */
CUTS['long-waves'] = bar => {
  const s = new Sculptor(bar), hi = s.hi, rows = n => (hi ? Math.round(n * 1.35) : s.mid ? Math.round(n * .6) : Math.round(n * .36));
  s.shape([[0, 36, 36, 38], [26, 42, 38, 42], [46, 30, 34, 40], [62, 15, 27, 36], [82, 9, 21, 30], [105, 8, 18, 24], [150, 10, 16, 18], [220, 12, 14, 14]]);
  // falls in under the jaw, then out again over the shoulders
  s.drape = d => [lerp(1, .93, smooth(0, .2, d)) + .1 * smooth(.24, .5, d), 1 - .06 * smooth(0, .2, d) + .1 * smooth(.24, .5, d), lerp(1, .72, smooth(.02, .26, d)) + .02 * smooth(.3, .6, d)];
  s.cap({ line: EDGE.her }).part([[24, 46], [21, 30], [14, 12], [150, 8]], 2.3);
  const P = k => back(19.5 - 14 * k, 44 - 52 * k), W = (a, x = 0) => .12 + a / 1500 + x; // neighbours share one wave, drifting slowly round the head, so they nest
  // underneath: the inner curtain behind the neck closes every gap
  for (const [a, t, w] of [[74, 172, 92], [98, 188, 118], [126, 196, 124], [154, 192, 124], [182, 199, 124], [210, 193, 124], [238, 197, 122], [264, 186, 116], [287, 171, 92]])
    s.lock({ sec: 'back', p: s.fall([[a, 62, -20], [a, 84, -18], [a + (180 - a) * .04, 120, -11], [a + (180 - a) * .08, 160, -8], [a + (180 - a) * .1, t, -4]], [2.6, 78, W(a > 180 ? a - 360 : a, .3), 4]), w, h: 10, fall: 1, belly: .62, root: .9, taper: 3, fine: 1.1, dark: .5, sheen: 0, tone: -.1, split: [[.5, w * .3, -.12, w * .36]], n: rows(18) });
  // long layers: from the parting over the crown and down, each with its own length and end
  for (const [k, via, a, t, w, x, end, hook, sp] of [
    // her right, the heavy side
    [.13, [-26, 52, 9], -60, 200, 92, 0, 10, -7, [[.34, -30, -.17, 40], [.5, 27, -.09, 28]]],
    [.27, [-48, 50, 8], -80, 182, 104, .05, 18, 8, [[.32, 34, -.15, 44], [.5, -30, -.07, 30]]],
    [.42, [-72, 46, 8], -101, 174, 108, -.04, 16, -7, [[.34, -35, -.18, 46], [.52, 30, -.06, 28]]],
    [.58, [-98, 42, 9], -122, 201, 124, .06, 12, 9, [[.32, 40, -.16, 50], [.5, -36, -.08, 34]]],
    [.76, [-126, 40, 9], -143, 210, 128, -.03, 14, -9, [[.34, -42, -.19, 50], [.5, 36, -.09, 34]]],
    [.94, [-155, 40, 10], -165, 203, 128, .04, 12, 9, [[.32, 41, -.15, 50], [.52, -36, -.07, 32]]],
    // her left, the lighter side
    [.1, [44, 56, 7], 60, 196, 88, .03, 11, 7, [[.34, 29, -.16, 38], [.52, -26, -.08, 26]]],
    [.24, [64, 50, 7], 79, 180, 100, -.05, 18, -8, [[.32, -33, -.17, 42], [.5, 29, -.06, 28]]],
    [.42, [86, 44, 8], 100, 173, 106, .05, 16, 7, [[.34, 34, -.15, 44], [.52, -30, -.08, 28]]],
    [.6, [110, 40, 9], 121, 203, 124, -.04, 12, -9, [[.32, -40, -.18, 50], [.5, 36, -.07, 32]]],
    [.78, [134, 38, 9], 142, 208, 128, .05, 14, 9, [[.34, 42, -.15, 50], [.52, -36, -.09, 34]]],
    [.98, [170, 38, 10], 177, 213, 130, 0, 12, -9, [[.32, -43, -.17, 52], [.5, 38, -.08, 34]]]])
    s.lock({ sec: Math.abs(a) < 110 ? 'side' : 'back', p: s.fall([[...P(k), -9], via, [a * .97, 80, 5], [a, 112, 3], [a, 150, 3], [a, t - 16, 5], [a + hook, t, end]], [3.6, 78, W(a, x), 7]), w, h: 16, fall: 1, belly: .56, root: .26, taper: 2.8, fine: 1.12, split: sp, n: rows(32) });
  // the shorter layer on top, turning out at the jaw and shoulder
  for (const [k, via, a, t, w, x, end, hook, sp] of [[.34, [-62, 46, 13], -90, 143, 84, .1, 27, -9, [[.36, -27, -.16, 34]]], [.66, [-112, 40, 14], -132, 155, 92, -.06, 25, 9, [[.34, 30, -.15, 38]]], [.9, [-150, 40, 14], -155, 147, 92, .08, 22, -8, [[.36, -30, -.17, 38]]], [.3, [72, 46, 12], 90, 140, 80, -.08, 27, 9, [[.36, 26, -.16, 32]]], [.56, [104, 40, 14], 118, 152, 90, .07, 25, -9, [[.34, -29, -.15, 36]]], [.88, [146, 38, 14], 160, 149, 94, -.05, 23, 8, [[.36, 30, -.17, 38]]]])
    s.lock({ sec: Math.abs(a) < 110 ? 'side' : 'crown', p: s.fall([[...P(k), -9], via, [a * .98, 78, 11], [a, 110, 9], [a, t - 14, 12], [a + hook, t, end]], [3.8, 74, W(a, x), 6]), w, h: 14, fall: 1, belly: .52, root: .28, taper: 2.5, fine: 1.12, tone: .04, split: sp, n: rows(26) });
  // the sweep across the forehead, and the short side of the parting
  s.lock({ sec: 'fringe', p: [[22, 44, -9], [6, 47, 7], [-14, 56, 11], [-34, 67, 10], [-49, 81, 9], [-57, 100, 8], [-59, 120, 9], [-65, 139, 22]], w: 98, h: 16, fall: 1, belly: .5, root: .3, taper: 2.4, face: 1, split: [[.34, -30, -.17, 44], [.5, 26, -.08, 32]], n: rows(26) });
  s.lock({ sec: 'fringe', p: [[21, 37, -9], [-6, 42, 10], [-30, 54, 13], [-50, 69, 12], [-62, 90, 9], [-68, 116, 7], [-69, 146, 9], [-76, 170, 22]], w: 96, h: 15, fall: 1, belly: .54, root: .28, taper: 2.5, tone: .03, split: [[.36, 30, -.16, 42], [.52, -27, -.07, 30]], n: rows(28) });
  s.lock({ sec: 'fringe', p: [[26, 45, -9], [36, 52, 11], [47, 62, 14], [55, 77, 13], [59, 96, 12], [60, 114, 12], [67, 131, 24]], w: 80, h: 14, fall: 1, belly: .5, root: .36, taper: 2.4, face: 1, split: [[.36, 25, -.16, 36], [.52, -22, -.07, 25]], n: rows(22) });
  // fine strays by the face
  s.lock({ sec: 'fringe', p: [[23, 45, -2], [12, 52, 5], [-4, 64, 6], [-15, 78, 5], [-23, 90, 8]], w: 22, h: 6, fall: 1, belly: .4, root: .5, face: 1, small: 1, n: rows(12) });
  s.lock({ sec: 'fringe', p: s.fall([[-53, 76, 0], [-51, 96, 3], [-50, 116, 3], [-54, 145, 8]], [4, 46, .6, 3]), w: 20, h: 5, fall: 1, belly: .4, root: .4, face: 1, small: 1, n: rows(14) });
  s.wisps({ from: -62, to: 12, n: 11, long: 6, w: 17, dir: -9 }).wisps({ from: 32, to: 62, n: 6, long: 6, w: 16, dir: 8 });
  return s.finish();
};
