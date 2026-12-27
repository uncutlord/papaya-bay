// Dice with taste: random contestants that look designed. Each part can be rolled on its own.
import { SKIN, HAIR_COLORS, EYE_COLORS, METAL, baseLook, fix } from './looks.js';
import { dresser } from './outfits.js';
import { FRONTS, REARS } from './hairmix.js';
import { HAIR } from './hairstyles.js';
import { IDLES, WALKS } from './poses.js';
import { lerp, clamp } from './geo.js';

const PALETTES = [['#ff6b35', '#fff1d6', '#12a594', '#26346e'], ['#ff7eb6', '#fff1d6', '#f2355b', '#8c1f33'], ['#25b7d3', '#ffffff', '#ffd23f', '#26346e'], ['#6a4be0', '#ffd23f', '#ff7eb6', '#23242c'], ['#3fae49', '#fff1d6', '#ff9f1c', '#6b6f3a'], ['#23242c', '#f2355b', '#ffffff', '#565c68'], ['#d9c3a5', '#8a5a3b', '#fff1d6', '#6b6f3a'], ['#ffd23f', '#2f6fed', '#ffffff', '#ff6b35'], ['#c44fd1', '#25b7d3', '#fff1d6', '#26346e'], ['#a5d65a', '#ff7eb6', '#ffffff', '#12a594'], ['#8c1f33', '#d9c3a5', '#ffffff', '#23242c'], ['#9aa0ab', '#ffffff', '#2f6fed', '#23242c']];
/** natural hair colours that suit each depth of skin, lightest skins first */
const NATURAL = i => (i < 4 || i === 13 ? [1, 2, 3, 4, 5, 6, 7, 9, 10, 11] : i < 7 || i > 13 ? [0, 1, 2, 3, 4, 5, 9] : [0, 0, 1, 1, 2, 3]);
const TEXTURED = new Set(['Curly', 'Locs']), LONG = new Set(['Long']), HERS = new Set(['tucked-bob', 'bob-and-tails', 'kiss-curls', 'long-loose-curls']);

/** part: 'all', 'face', 'hair', 'makeup', 'clothes', 'extras' or 'body'. Returns a fresh look; the original is untouched. */
export function randomLook(part = 'all', from = null, r = Math.random) {
  const L = structuredClone(from || baseLook()), pick = a => a[Math.floor(r() * a.length)], odds = p => r() < p, R = (a, b) => lerp(a, b, r()), G = (m = 0.5, s = 0.2) => clamp(m + (r() + r() + r() - 1.5) * s * 1.6, 0.02, 0.98), w = o => { let t = 0; for (const k in o) t += o[k]; let x = r() * t; for (const k in o) if ((x -= o[k]) <= 0) return +k; return 0; }, all = part === 'all', on = p => all || part === p, vibe = pick(['m', 'm', 'f', 'f', 'x']), f = vibe === 'f' || (vibe === 'x' && odds(0.5)), m = !f;
  if (all) L.skin = pick(SKIN); const si = Math.max(0, SKIN.indexOf(L.skin));
  if (on('face')) {
    L.ink = R(0.35, 0.75); L.ears = G(); L.face = { shape: Math.floor(r() * 18), size: G(0.5, 0.25), width: G(), height: G(), brow: G(), cheeks: G(m ? 0.42 : 0.54), jaw: G(m ? 0.54 : 0.42), chin: G(0.5, 0.16), chinW: G(m ? 0.56 : 0.42), bone: G(0.54), fore: G(0.5, 0.15), temple: G(0.5, 0.15), sharp: G(m ? 0.56 : 0.44), masc: G(m ? 0.8 : 0.16, 0.12), earOut: G(0.24, 0.16) };
    L.eyes = { ...L.eyes, style: w({ 0: 3, 1: 4, 2: 1, 3: 2, 4: 2.5, 5: 1, 6: 0.7, 7: 0.4, 8: 0.3, 9: 0.8, 10: 2.5, 11: 0.4, 12: m ? 1.4 : 0.6, 13: 6, 14: 0.2, 15: 0.5, 16: 0.8, 17: f ? 4 : 1.5, 18: 1, 19: 1.6, 20: m ? 0.8 : 0.3, 21: 3, 22: 0.4, 23: 0.4, 24: 1, 25: 0.6, 26: 0.3, 27: 1.2, 28: 5, 29: f ? 2.4 : 1, 30: f ? 5 : 1.5, 31: 2.4, 32: 2.4, 33: 1.2, 34: f ? 4 : 0.8, 35: f ? 2.4 : 0.4 }), size: G(f ? 0.58 : 0.5, 0.2), hi: w({ 0: 7, 1: 3, 2: 0.3, 3: 0.3, 4: 0.5, 5: 0.2 }), w: G(), gap: G(), y: G(0.45), tilt: G(0.5, 0.15), lid: G(), low: G(), h: G(), corner: G(), iris: G(), pupil: G(), shine: G(), color: pick(EYE_COLORS), color2: odds(0.05) ? pick(EYE_COLORS) : null };
    L.brows = { style: w({ 0: 2, 1: m ? 2 : 0.5, 2: 4, 3: 3, 4: 5, 5: 0.3, 6: 1, 7: 1, 8: 0.6, 9: 1.6, 10: 1, 11: m ? 0.8 : 0.2, 12: 3, 13: 0.6, 14: 0.15, 15: 0.5, 16: 0.2, 17: 0.6, 18: 0.5, 19: 0.8, 20: 1.2, 21: 0.4 }), thick: G(m ? 0.56 : 0.44), len: G(), arch: G(), y: G(0.45), tilt: G(0.5, 0.15), gap: G(), color: 'hair' };
    L.nose = { style: w({ 0: 3, 1: 1, 2: 0.5, 3: 0.6, 4: 0.4, 5: 0.7, 6: 0.2, 7: 0.2, 8: 2, 9: 2, 10: 0.7, 11: 0.2, 12: 1, 13: 1.5, 14: 0.4, 15: 1, 16: 7, 17: 3, 18: 2, 19: 2, 20: 0.4, 21: 0.7 }), width: G(), height: G(), proj: G(), y: G(0.5, 0.15) }; L.mouth = { style: w({ 0: 6, 1: 1.5, 2: 4, 3: 1.6, 4: 0.6, 5: 0.5, 6: 0.8, 7: 0.5, 8: 0.6, 9: 1.5, 10: 0.6, 11: 0.3, 13: 0.2, 14: 3, 15: 0.2, 16: 0.4, 17: 0.4, 18: 0.6, 19: 0.2, 20: 1, 21: 2, 22: 0.3 }), width: G(0.44), thick: G(f ? 0.6 : 0.45), curve: G(0.55), y: G(0.5, 0.15) };
    const some = (p, a = 0.3, b = 1) => (odds(p) ? R(a, b) : 0); L.details = { rosy: G(0.52, 0.3), freckles: some(0.28), dimples: some(0.22), moles: some(0.14), beauty: odds(0.24) ? 1 + Math.floor(r() * 6) : 0, acne: some(0.05, 0.2, 0.5), wrinkles: some(0.05, 0.2, 0.6), bags: some(0.08, 0.2, 0.5), scar: odds(0.08) ? 1 + Math.floor(r() * 6) : 0, stubble: m ? some(0.14, 0.2, 0.5) : 0, tattoo: odds(0.07) ? 1 + Math.floor(r() * 8) : 0 };
    if (all || part === 'face') L.beard = { style: m && odds(0.28) ? 1 + Math.floor(r() * 13) : 0, color: 'hair', len: G() };
  }
  if (on('hair')) {
    const fits = HAIR.filter(h => h.id !== 'bald' && (si > 6 && si < 13 ? TEXTURED.has(h.group) || odds(0.4) : h.group !== 'Locs' || odds(0.25)) && (m ? !LONG.has(h.group) && !HERS.has(h.id) || odds(0.16) : h.group !== 'Short' || odds(0.25))), pool = fits.length ? fits : HAIR.slice(1), h = pick(pool), bold = odds(0.16), dye = odds(0.24), c = HAIR_COLORS[bold ? 12 + Math.floor(r() * 14) : pick(NATURAL(si))], z = (p, c2) => ({ c: c2 || pick(HAIR_COLORS), a: odds(p) ? R(0.3, 0.9) : 0 });
    L.hair = { style: h.id, color: c, len: G(0.5, 0.22), vol: G(0.52, 0.24), messy: G(0.42, 0.25), fringe: G(0.5, 0.14), sweep: G(0.5, 0.2), crown: G(0.5, 0.18), side: G(0.5, 0.16), wide: 0.5, back: G(0.5, 0.18), part: G(0.5, 0.14), curl: G(0.5, 0.2), roots: { c: '#15100f', a: bold && odds(0.5) ? R(0.2, 0.6) : 0 }, tips: z(dye ? 0.5 : 0.05), high: z(dye ? 0.4 : 0.12, HAIR_COLORS[Math.min(8, NATURAL(si)[0] + 4)]), streak: z(dye ? 0.35 : 0.04), half: { c: pick(HAIR_COLORS), a: h.split || (dye && odds(0.12)) ? 0.5 : 0 } };
    // some people mix two cuts or pin something on, now and then in another colour
    const textured = TEXTURED.has(h.group), other = () => (bold && odds(0.6) ? pick(HAIR_COLORS.slice(12)) : dye && odds(0.4) ? pick(HAIR_COLORS) : null), add = L => ({ s: pick(L), c: other(), size: G(0.5, 0.2), y: G(0.5, 0.12) });
    if (!textured && odds(0.26)) L.hair.front = { s: pick(FRONTS.slice(1, 19))[0], c: other() }; if (!textured && f && odds(0.14)) L.hair.rear = { s: pick(REARS.slice(1, 14))[0], c: other() };
    if (odds(f ? 0.34 : 0.12)) L.hair.add1 = add(f ? (textured ? [2, 21, 1, 4, 18, 17] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15, 18, 19, 20, 22]) : [15, 16, 11, 12, 20, 4, 24]); if (L.hair.add1 && odds(0.2)) L.hair.add2 = add([13, 15, 17, 20, 12]);
  }
  if (on('makeup')) {
    const glam = part === 'makeup' ? 0.9 : f ? 0.42 : 0.06, bold = odds(0.35), warm = ['#b5654a', '#d3a07c', '#a8553c', '#7a1230'], pop = ['#ff7eb6', '#7b3fd0', '#25b7a5', '#2f55e0', '#ffb330', '#e2335f'], c1 = pick(bold ? pop : warm), c2 = pick(bold ? pop : ['#5b2a1f', '#7a1230', '#7d3b2c']); const y = odds(glam);
    L.makeup = { lash: { style: y ? 1 + Math.floor(r() * 16) : f && odds(0.35) ? pick([1, 3, 12, 15]) : 0, len: G(0.5), color: '#1a1014' }, liner: { style: y && odds(0.65) ? 1 + Math.floor(r() * 9) : 0, color: bold && odds(0.4) ? pick(pop) : '#1a1014', amt: G(0.5) }, shadow: { style: y && odds(0.6) ? 1 + Math.floor(r() * 10) : 0, c1, c2, amt: R(0.4, 0.95) }, lidGlitter: y && odds(0.18) ? R(0.3, 1) : 0, blush: { style: odds(f ? 0.5 : 0.2) ? pick([1, 1, 2, 3, 4, 4, 5, 6, 7]) : 0, color: pick(['#ff7a6a', '#ff7eb6', '#e2335f', '#ff9a6a']), amt: R(0.3, 0.8) }, lip: { style: y && odds(0.75) ? 1 + Math.floor(r() * 5) : 0, color: bold ? pick(['#e2335f', '#7a1230', '#ff3d7f', '#7b3fd0', '#c44fd1']) : pick(['#b8485a', '#c96a5a', '#d9366b', '#a8413f', '#e08a7c']), amt: R(0.5, 0.95) }, gloss: y ? R(0, 0.8) : 0, lipliner: { color: '#8c1f33', amt: y && odds(0.3) ? R(0.3, 0.8) : 0 }, foundation: y ? R(0, 0.5) : 0, contour: y ? R(0, 0.6) : 0, highlight: y ? R(0, 0.7) : 0, brow: y ? R(0, 0.5) : 0, lens: { color: pick(['#5fb4ff', '#7fe0a0', '#c9a0ff', '#ffb0c8']), amt: odds(0.05) ? 0.9 : 0 }, gems: { style: odds(y ? 0.12 : 0.02) ? 1 + Math.floor(r() * 6) : 0, color: pick(['#ffffff', '#f5c542', '#ff7eb6', '#7fd8ff']) }, paint: { style: odds(0.05) ? 1 + Math.floor(r() * 7) : 0, color: pick(pop), amt: 0.8 } };
  }
  if (on('extras')) {
    const metal = pick(METAL.slice(0, 3)), P = pick(PALETTES), v = (p, n) => (odds(p) ? 1 + Math.floor(r() * n) : 0);
    L.acc = { glasses: { s: v(0.3, 11), c: pick(['#23242c', '#23242c', '#8a5a3b', '#f2355b', '#f5c542', '#2f6fed', '#ffffff']), l: pick(['#241c2e', '#5a2a1a', '#26346e']) }, head: { s: v(0.3, 14), c: P[0], c2: P[1] }, ear: { s: v(f ? 0.75 : 0.28, 6), c: metal }, nose: { s: v(0.14, 3), c: metal }, brow: { s: v(0.08, 2), c: metal }, lip: { s: v(0.08, 3), c: metal }, neck: { s: v(0.5, 7), c: odds(0.6) ? metal : P[0] } };
    if (L.acc.head.s === 3) L.acc.head.c = pick(['#f2dcae', '#fff1d6', '#d9b06a']); if (L.acc.head.s === 12 && !odds(0.3)) L.acc.head.s = 0;
  }
  if (on('body')) L.body = { height: G(0.5, 0.3), build: G(m ? 0.48 : 0.38, 0.28), shoulders: G(m ? 0.66 : 0.4, 0.22), waist: G(0.5, 0.24), hips: G(f ? 0.62 : 0.42, 0.22), legs: G(0.5, 0.25), curve: G(f ? 0.55 : 0.15, 0.2) };
  if (on('clothes')) {
    L.fits = { swim: dresser('swim', pick(PALETTES), f, r), day: dresser('day', pick(PALETTES), f, r), night: dresser('night', pick(PALETTES), f, r) };
  }
  if (all) { L.idle = Math.floor(r() * IDLES.length); L.walk = Math.floor(r() * WALKS.length); }
  return fix(L);
}
