// Dice with taste: random contestants that look designed. Each part can be rolled on its own.
import { SKIN, HAIR_COLORS, EYE_COLORS, METAL, baseLook, fit, fix } from './looks.js';
import { HAIR } from './hairstyles.js';
import { IDLES, WALKS } from './poses.js';
import { lerp, clamp } from './geo.js';

const PALETTES = [['#ff6b35', '#fff1d6', '#12a594', '#26346e'], ['#ff7eb6', '#fff1d6', '#f2355b', '#8c1f33'], ['#25b7d3', '#ffffff', '#ffd23f', '#26346e'], ['#6a4be0', '#ffd23f', '#ff7eb6', '#23242c'], ['#3fae49', '#fff1d6', '#ff9f1c', '#6b6f3a'], ['#23242c', '#f2355b', '#ffffff', '#565c68'], ['#d9c3a5', '#8a5a3b', '#fff1d6', '#6b6f3a'], ['#ffd23f', '#2f6fed', '#ffffff', '#ff6b35'], ['#c44fd1', '#25b7d3', '#fff1d6', '#26346e'], ['#a5d65a', '#ff7eb6', '#ffffff', '#12a594'], ['#8c1f33', '#d9c3a5', '#ffffff', '#23242c'], ['#9aa0ab', '#ffffff', '#2f6fed', '#23242c']];
/** natural hair colours that suit each depth of skin, lightest skins first */
const NATURAL = i => (i < 4 || i === 13 ? [1, 2, 3, 4, 5, 6, 7, 9, 10, 11] : i < 7 || i > 13 ? [0, 1, 2, 3, 4, 5, 9] : [0, 0, 1, 1, 2, 3]);
const TEXTURED = new Set(['Curly', 'Locs and braids']), LONG = new Set(['Long', 'Locs and braids']);

/** part: 'all', 'face', 'hair', 'makeup', 'clothes', 'extras' or 'body'. Returns a fresh look; the original is untouched. */
export function randomLook(part = 'all', from = null, r = Math.random) {
  const L = structuredClone(from || baseLook()), pick = a => a[Math.floor(r() * a.length)], odds = p => r() < p, R = (a, b) => lerp(a, b, r()), G = (m = 0.5, s = 0.2) => clamp(m + (r() + r() + r() - 1.5) * s * 1.6, 0.02, 0.98), w = o => { let t = 0; for (const k in o) t += o[k]; let x = r() * t; for (const k in o) if ((x -= o[k]) <= 0) return +k; return 0; }, all = part === 'all', on = p => all || part === p, vibe = pick(['m', 'm', 'f', 'f', 'x']), f = vibe === 'f' || (vibe === 'x' && odds(0.5)), m = !f;
  if (all) L.skin = pick(SKIN); const si = Math.max(0, SKIN.indexOf(L.skin));
  if (on('face')) {
    L.ink = R(0.35, 0.75); L.ears = G(); L.face = { shape: Math.floor(r() * 18), size: G(0.5, 0.25), width: G(), height: G(), brow: G(), cheeks: G(m ? 0.42 : 0.54), jaw: G(m ? 0.6 : 0.42), chin: G(0.5, 0.16), chinW: G(m ? 0.56 : 0.42), bone: G(0.54), fore: G(0.5, 0.15), temple: G(0.5, 0.15), sharp: G(m ? 0.56 : 0.44), masc: G(m ? 0.8 : 0.16, 0.12), earOut: G(0.24, 0.16) };
    L.eyes = { ...L.eyes, style: w({ 0: 3, 1: 3, 2: 2, 3: 2, 4: 3, 5: 2, 6: 2, 7: 2, 8: 1, 9: 3, 10: 3, 11: 1, 12: 2, 13: 3, 14: 0.7, 15: 0.5, 16: 0.7, 17: 2, 18: 2, 19: 2, 20: 2, 21: 2, 22: 1, 23: 1, 24: 1, 25: 2, 26: 1.5, 27: 1 }), size: G(f ? 0.6 : 0.42, 0.25), w: G(), gap: G(), y: G(0.45), tilt: G(0.5, 0.15), lid: G(), low: G(), h: G(), corner: G(), iris: G(), pupil: G(), shine: G(), color: pick(EYE_COLORS), color2: odds(0.05) ? pick(EYE_COLORS) : null };
    L.brows = { style: w({ 0: 2, 1: m ? 3 : 1, 2: f ? 3 : 1, 3: 3, 4: 2, 5: 1, 6: 1, 7: 1, 8: 2, 9: 1, 10: 1, 11: m ? 2 : 0.6, 12: 2, 13: 1, 14: 0.5, 15: 1, 16: 0.5, 17: 1.5, 18: 2, 19: 0.3, 20: 1, 21: 0.6 }), thick: G(m ? 0.58 : 0.42), len: G(), arch: G(), y: G(0.45), tilt: G(0.5, 0.15), gap: G(), color: 'hair' };
    L.nose = { style: Math.floor(r() * 16), width: G(), height: G(), proj: G(), y: G(0.5, 0.15) }; L.mouth = { style: w({ 0: 4, 1: 2, 2: 4, 3: 3, 4: 1, 5: 2, 6: 2, 7: 3, 8: 2, 9: 1, 10: 2, 11: 2, 13: 1, 14: 1.5, 15: 1, 16: 0.7, 17: 0.7, 18: 0.4, 20: 2, 21: 1 }), width: G(), thick: G(f ? 0.6 : 0.45), curve: G(0.55), y: G(0.5, 0.15) };
    const some = (p, a = 0.3, b = 1) => (odds(p) ? R(a, b) : 0); L.details = { freckles: some(0.28), dimples: some(0.22), moles: some(0.14), beauty: odds(0.24) ? 1 + Math.floor(r() * 6) : 0, acne: some(0.1, 0.2, 0.6), wrinkles: some(0.08, 0.2, 0.6), bags: some(0.18, 0.2, 0.7), scar: odds(0.08) ? 1 + Math.floor(r() * 6) : 0, stubble: m ? some(0.3, 0.25, 0.8) : 0, tattoo: odds(0.07) ? 1 + Math.floor(r() * 8) : 0 };
    if (all || part === 'face') L.beard = { style: m && odds(0.4) ? 1 + Math.floor(r() * 13) : 0, color: 'hair', len: G() };
  }
  if (on('hair')) {
    const fits = HAIR.filter(h => h.id !== 'bald' && (si > 6 && si < 13 ? TEXTURED.has(h.group) || odds(0.4) : h.group !== 'Locs and braids' || odds(0.25)) && (m ? !LONG.has(h.group) && h.id !== 'bob' || odds(0.22) : h.group !== 'Short' || odds(0.25))), pool = fits.length ? fits : HAIR.slice(1), h = pick(pool), bold = odds(0.16), dye = odds(0.24), c = HAIR_COLORS[bold ? 12 + Math.floor(r() * 14) : pick(NATURAL(si))], z = (p, c2) => ({ c: c2 || pick(HAIR_COLORS), a: odds(p) ? R(0.3, 0.9) : 0 });
    L.hair = { style: h.id, color: c, len: G(0.5, 0.22), vol: G(0.52, 0.24), messy: G(0.42, 0.25), fringe: G(0.5, 0.14), sweep: G(0.5, 0.2), crown: G(0.5, 0.18), side: G(0.5, 0.16), wide: 0.5, back: G(0.5, 0.18), part: G(0.5, 0.14), curl: G(0.5, 0.2), roots: { c: '#15100f', a: bold && odds(0.5) ? R(0.2, 0.6) : 0 }, tips: z(dye ? 0.5 : 0.05), high: z(dye ? 0.4 : 0.12, HAIR_COLORS[Math.min(8, NATURAL(si)[0] + 4)]), streak: z(dye ? 0.35 : 0.04) };
  }
  if (on('makeup')) {
    const glam = part === 'makeup' ? 0.9 : f ? 0.8 : 0.1, bold = odds(0.35), warm = ['#b5654a', '#d3a07c', '#a8553c', '#7a1230'], pop = ['#ff7eb6', '#7b3fd0', '#25b7a5', '#2f55e0', '#ffb330', '#e2335f'], c1 = pick(bold ? pop : warm), c2 = pick(bold ? pop : ['#5b2a1f', '#7a1230', '#7d3b2c']); const y = odds(glam);
    L.makeup = { lash: { style: y ? 1 + Math.floor(r() * 16) : f ? 1 : 0, len: G(0.5), color: '#1a1014' }, liner: { style: y && odds(0.65) ? 1 + Math.floor(r() * 9) : 0, color: bold && odds(0.4) ? pick(pop) : '#1a1014', amt: G(0.5) }, shadow: { style: y && odds(0.6) ? 1 + Math.floor(r() * 10) : 0, c1, c2, amt: R(0.4, 0.95) }, lidGlitter: y && odds(0.18) ? R(0.3, 1) : 0, blush: { style: odds(f ? 0.7 : 0.25) ? 1 + Math.floor(r() * 6) : 0, color: pick(['#ff7a6a', '#ff7eb6', '#e2335f', '#ff9a6a']), amt: R(0.3, 0.8) }, lip: { style: y && odds(0.75) ? 1 + Math.floor(r() * 5) : 0, color: bold ? pick(['#e2335f', '#7a1230', '#ff3d7f', '#7b3fd0', '#c44fd1']) : pick(['#b8485a', '#c96a5a', '#d9366b', '#a8413f', '#e08a7c']), amt: R(0.5, 0.95) }, gloss: y ? R(0, 0.8) : 0, lipliner: { color: '#8c1f33', amt: y && odds(0.3) ? R(0.3, 0.8) : 0 }, foundation: y ? R(0, 0.5) : 0, contour: y ? R(0, 0.6) : 0, highlight: y ? R(0, 0.7) : 0, brow: y ? R(0, 0.5) : 0, lens: { color: pick(['#5fb4ff', '#7fe0a0', '#c9a0ff', '#ffb0c8']), amt: odds(0.05) ? 0.9 : 0 }, gems: { style: odds(y ? 0.12 : 0.02) ? 1 + Math.floor(r() * 6) : 0, color: pick(['#ffffff', '#f5c542', '#ff7eb6', '#7fd8ff']) }, paint: { style: odds(0.05) ? 1 + Math.floor(r() * 7) : 0, color: pick(pop), amt: 0.8 } };
  }
  if (on('extras')) {
    const metal = pick(METAL.slice(0, 3)), P = pick(PALETTES), v = (p, n) => (odds(p) ? 1 + Math.floor(r() * n) : 0);
    L.acc = { glasses: { s: v(0.3, 11), c: pick(['#23242c', '#23242c', '#8a5a3b', '#f2355b', '#f5c542', '#2f6fed', '#ffffff']), l: pick(['#241c2e', '#5a2a1a', '#26346e']) }, head: { s: v(0.3, 14), c: P[0], c2: P[1] }, ear: { s: v(f ? 0.75 : 0.28, 6), c: metal }, nose: { s: v(0.14, 3), c: metal }, brow: { s: v(0.08, 2), c: metal }, lip: { s: v(0.08, 3), c: metal }, neck: { s: v(0.5, 7), c: odds(0.6) ? metal : P[0] } };
    if (L.acc.head.s === 3) L.acc.head.c = pick(['#f2dcae', '#fff1d6', '#d9b06a']); if (L.acc.head.s === 12 && !odds(0.3)) L.acc.head.s = 0;
  }
  if (on('body')) L.body = { height: G(0.5, 0.3), build: G(m ? 0.48 : 0.38, 0.28), shoulders: G(m ? 0.66 : 0.4, 0.22), waist: G(0.5, 0.24), hips: G(f ? 0.62 : 0.42, 0.22), legs: G(0.5, 0.25), curve: G(f ? 0.55 : 0.15, 0.2) };
  if (on('clothes')) {
    const P = pick(PALETTES), Q = pick(PALETTES), N = pick(PALETTES), pt = p => (odds(p) ? 1 + Math.floor(r() * 15) : 0), pc = a => pick(a);
    L.fits = { swim: f ? pick([fit(4, P[0], pt(0.4), 2, P[0], pt(0.4), 0, '#8a5a3b', { tc2: P[1], bc2: P[1] }), fit(6, P[0], pt(0.5), 0, P[0], 0, 0, '#8a5a3b', { tc2: P[1] }), fit(4, P[0], pt(0.4), 7, P[2], pt(0.5), 1, '#8a5a3b', { tc2: P[1], bc2: P[1] })]) : fit(5, '#ffffff', 0, pick([0, 1, 1]), P[0], pt(0.7), pick([0, 0, 6]), P[3], { bc2: P[1] }), day: fit(pc(f ? [0, 1, 2, 7, 9, 10, 11, 13, 14, 16, 17, 19] : [0, 0, 1, 3, 7, 13, 14, 16, 19, 20]), Q[0], pt(0.4), pc(f ? [0, 3, 5, 6, 8, 9, 10, 11] : [0, 5, 6, 8, 9]), odds(0.5) ? '#26346e' : Q[3], pt(0.15), pc([1, 2, 2, 4, 6, 7]), odds(0.4) ? '#ffffff' : Q[2], { tc2: Q[1], bc2: Q[1], num: 1 + Math.floor(r() * 98) }), night: fit(pc(f ? [8, 9, 10, 11, 12, 12, 17, 18, 15] : [3, 3, 8, 13, 15, 15, 20]), N[0], pt(0.35), pc(f ? [3, 4, 6, 11] : [5, 6, 6]), odds(0.5) ? N[3] : '#23242c', 0, pc(f ? [3, 4, 5] : [4, 5, 5]), N[3], { tc2: N[1], bc2: N[1] }) };
  }
  if (all) { L.idle = Math.floor(r() * IDLES.length); L.walk = Math.floor(r() * WALKS.length); }
  return fix(L);
}
