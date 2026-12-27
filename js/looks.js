// Everything a baymate can look like: palettes, clothes, the look format and its random generator.
import { SHAPES, NOSES } from './head.js';
import { cleanWord } from './hats.js';
import { BEARDS, GLASSES, HEADWEAR, EARS, NOSE_JEWELS, BROW_JEWELS, LIP_JEWELS, NECKS } from './figure.js';
import { TOPS, BOTTOMS, SHOES, MIDS, OUTERS, WRAPS, SOCKS, BELTS, BAGS, ONE_PIECE, upgrade } from './clothes.js';
import { EYES, GLINTS } from './eyes.js';
import { BROWS, MOUTHS, LASHES, LINERS, SHADOWS, BLUSHES, LIPSTICKS, SCARS, TATTOOS, GEMS, PAINTS, BEAUTY } from './paint.js';
import { IDLE_NAMES, WALK_NAMES } from './poses.js';
import { styleId } from './hairstyles.js';
import { PIECES, partId } from './hairmix.js';

export const SKIN = ['#ffe6d6', '#fcd7bb', '#f6c8a4', '#edb78d', '#dfa274', '#cc8b5c', '#b8754a', '#a0613a', '#86502e', '#6c3f25', '#54301d', '#3f2317', '#2e1912', '#f3c9b0', '#d9a487', '#b98068'];
export const HAIR_COLORS = ['#15100f', '#2a1a14', '#42281b', '#5f3a24', '#80502c', '#a8713a', '#cfa056', '#ecca80', '#f6e6bd', '#7a2414', '#a83a1a', '#d0591f', '#8d8f99', '#c9ccd4', '#f5f3f0', '#c8102e', '#ff5f9e', '#ffa8cc', '#7b3fd0', '#b08cf0', '#2f55e0', '#5fb4ff', '#15a7a0', '#2f9e4f', '#a6d83c', '#ff8a2a'];
export const EYE_COLORS = ['#3a2015', '#6a3f1f', '#99692c', '#b98a3a', '#67803a', '#3f8a55', '#2f8a9c', '#3a78c9', '#7fb0d8', '#7d8894', '#7a4bc0', '#c23a55', '#e0a21f', '#1d1a22'];
export const FABRIC = ['#ffffff', '#fff1d6', '#ffd23f', '#ff9f1c', '#ff6b35', '#f2355b', '#8c1f33', '#ff7eb6', '#c44fd1', '#6a4be0', '#26346e', '#2f6fed', '#25b7d3', '#12a594', '#3fae49', '#a5d65a', '#6b6f3a', '#8a5a3b', '#d9c3a5', '#9aa0ab', '#565c68', '#23242c'];
export const MAKEUP = ['#1a1014', '#5b2a1f', '#a8553c', '#d3a07c', '#f2c37a', '#ffb330', '#ff7a3c', '#e2335f', '#b3244a', '#7a1230', '#ff7eb6', '#ffc4e6', '#c44fd1', '#7b3fd0', '#2f55e0', '#a9d8ff', '#25b7a5', '#2f9e4f', '#ffffff', '#f5c542', '#c0c6d2'];
export const METAL = ['#f5c542', '#d9dde4', '#f0a58f', '#23242c', '#ffffff'];

const L = (...n) => n, N = t => t.map(r => (Array.isArray(r) ? r[0] : r));
/** Option names per part. Styles come from the tables that draw them, so adding a row there adds a choice here. */
export const OPT = {
  shape: N(SHAPES), eyes: N(EYES), brows: N(BROWS), nose: N(NOSES), mouth: N(MOUTHS), glint: GLINTS, lash: N(LASHES), liner: N(LINERS), shadow: N(SHADOWS), blush: BLUSHES, lip: LIPSTICKS, scar: SCARS, tattoo: TATTOOS, gems: GEMS, paint: PAINTS, beauty: BEAUTY,
  top: TOPS, bottom: BOTTOMS, shoes: SHOES, mid: MIDS, out: OUTERS, wrap: WRAPS, socks: SOCKS, belt: BELTS, bag: BAGS, tuck: ['Worn out', 'Tucked in'], piece: PIECES.map(p => p[0]), beard: BEARDS, glasses: GLASSES, headwear: HEADWEAR, ears: EARS, noseJewel: NOSE_JEWELS, browJewel: BROW_JEWELS, lipJewel: LIP_JEWELS, neck: NECKS,
  pattern: L('Plain', 'Stripes', 'Pinstripe', 'Dots', 'Hibiscus', 'Leaves', 'Check', 'Tie-dye', 'Hearts', 'Stars', 'Zebra', 'Papaya', 'Knit', 'Zigzag', 'Ombre', 'Leopard', 'Tartan', 'Cable knit', 'Quilted', 'Denim', 'Cow', 'Camouflage', 'Lace', 'Handwriting', 'Elephants', 'Blossom', 'Club stripes', 'Argyle', 'Chequerboard'),
};
export { ONE_PIECE };
export const SLOTS = [['swim', 'Swim'], ['day', 'Day'], ['night', 'Evening']];
/** One more layer: which piece, its colour, its second colour, its print. */
export const layer = (s = 0, c = '#fff1d6', c2 = '#26346e', p = 0) => ({ s, c, c2, p });
export const LAYERS = ['mid', 'out', 'neck', 'legs', 'belt', 'bag'];
/** An outfit. The first eight say what is worn on top, below and on the feet; extra adds the layers over and under them. */
export const fit = (top, tc, tp, bot, bc, bp, shoes, sc, extra = {}) => ({ top, tc, tc2: '#ffffff', tp, tuck: 0, bot, bc, bc2: '#ffffff', bp, shoes, sc, sc2: null, sp: 0, jc: null, num: 10, mid: layer(), out: layer(0, '#26346e', '#1c2650'), neck: layer(0, '#f2355b', '#fff1d6'), legs: layer(0, '#ffffff', '#f2355b'), belt: layer(0, '#8a5a3b', '#f5c542'), bag: layer(0, '#f2355b', '#fff1d6'), ...extra });
const zone = (c, a = 0) => ({ c, a }), piece = () => ({ s: 0, c: null, size: 0.5, y: 0.5 });

/** The complete description of a character. Plain data: easy to save, share, undo and randomise. */
export const baseLook = () => ({
  v: 2, skin: '#edb78d', ink: 0.5, ears: 0.5,
  face: { shape: 1, size: 0.5, width: 0.5, height: 0.5, brow: 0.5, cheeks: 0.5, jaw: 0.5, chin: 0.5, chinW: 0.5, bone: 0.5, fore: 0.5, temple: 0.5, sharp: 0.5, masc: 0.5, earOut: 0.2 },
  eyes: { style: 13, size: 0.5, w: 0.5, h: 0.5, gap: 0.5, y: 0.5, tilt: 0.5, lid: 0.5, low: 0.5, corner: 0.5, iris: 0.5, pupil: 0.5, hi: 0, shine: 0.5, color: '#6a3f1f', color2: null, asym: 0 },
  brows: { style: 4, thick: 0.5, len: 0.5, arch: 0.5, y: 0.45, tilt: 0.5, gap: 0.5, lift: 0.5, color: 'hair' },
  nose: { style: 16, size: 0.5, width: 0.5, height: 0.5, proj: 0.5, x: 0.5, y: 0.5, tilt: 0.5, line: 0.5, color: 'auto' },
  mouth: { style: 0, size: 0.5, width: 0.5, thick: 0.5, up: 0.5, lo: 0.5, bow: 0.5, curve: 0.5, x: 0.5, y: 0.5, tilt: 0.5, line: 0.5, color: 'auto', tone: 0.6, hi: 0.35, shade: 0.5 },
  details: { rosy: 0.5, freckles: 0, dimples: 0, moles: 0, beauty: 0, acne: 0, wrinkles: 0, bags: 0, scar: 0, stubble: 0, tattoo: 0 },
  beard: { style: 0, color: 'hair', len: 0.5 },
  makeup: { lash: { style: 0, len: 0.5, thick: 0.5, curl: 0.5, color: '#1a1014' }, liner: { style: 0, color: '#1a1014', amt: 0.5 }, shadow: { style: 0, c1: '#b5654a', c2: '#7d3b2c', amt: 0.7 }, lidGlitter: 0, blush: { style: 0, color: '#ff7a6a', amt: 0.6 }, lip: { style: 0, color: '#d9366b', amt: 0.8 }, gloss: 0, lipliner: { color: '#8c1f33', amt: 0 }, foundation: 0, contour: 0, highlight: 0, brow: 0, lens: { color: '#5fb4ff', amt: 0 }, gems: { style: 0, color: '#ffffff' }, paint: { style: 0, color: '#ffffff', amt: 0.8 } },
  hair: { style: 'curled-tips', color: '#42281b', len: 0.5, vol: 0.5, messy: 0.4, fringe: 0.5, sweep: 0.5, wide: 0.5, crown: 0.5, side: 0.5, back: 0.5, part: 0.5, curl: 0.5, roots: zone('#15100f'), tips: zone('#cfa056'), high: zone('#a8713a'), streak: zone('#ff5f9e'), half: zone('#e9e6ef'), front: { s: '', c: null }, sides: { s: '', c: null }, rear: { s: '', c: null }, add1: piece(), add2: piece(), add3: piece() },
  acc: { glasses: { s: 0, c: '#23242c', l: '#241c2e' }, head: { s: 0, c: '#ffd23f', c2: '#f2355b', c3: '#1f1c24', p: 0, word: '' }, ear: { s: 0, c: '#f5c542' }, nose: { s: 0, c: '#f5c542' }, brow: { s: 0, c: '#d9dde4' }, lip: { s: 0, c: '#d9dde4' }, neck: { s: 0, c: '#f5c542' } },
  body: { height: 0.5, build: 0.4, shoulders: 0.5, waist: 0.5, hips: 0.5, legs: 0.5, curve: 0.3 },
  fits: { swim: fit(5, '#ffffff', 0, 1, '#ff6b35', 4, 0, '#8a5a3b', { bc2: '#fff1d6' }), day: fit(0, '#25b7d3', 1, 5, '#26346e', 0, 2, '#ffffff'), night: fit(3, '#f2355b', 4, 6, '#fff1d6', 0, 5, '#8a5a3b', { tc2: '#ffd23f' }) },
  idle: 0, walk: 0,
});
/** How many choices each numbered option has, so a damaged save or a hand-made share code can never ask for one that does not exist. */
const CAPS = { 'face.shape': 'shape', 'eyes.style': 'eyes', 'eyes.hi': 'glint', 'brows.style': 'brows', 'nose.style': 'nose', 'mouth.style': 'mouth', 'details.beauty': 'beauty', 'details.scar': 'scar', 'details.tattoo': 'tattoo', 'beard.style': 'beard', 'makeup.lash.style': 'lash', 'makeup.liner.style': 'liner', 'makeup.shadow.style': 'shadow', 'makeup.blush.style': 'blush', 'makeup.lip.style': 'lip', 'makeup.gems.style': 'gems', 'makeup.paint.style': 'paint', 'acc.glasses.s': 'glasses', 'acc.head.s': 'headwear', 'acc.head.p': 'pattern', 'acc.ear.s': 'ears', 'acc.nose.s': 'noseJewel', 'acc.brow.s': 'browJewel', 'acc.lip.s': 'lipJewel', 'acc.neck.s': 'neck', 'hair.add1.s': 'piece', 'hair.add2.s': 'piece', 'hair.add3.s': 'piece', 'fits.top': 'top', 'fits.bot': 'bottom', 'fits.shoes': 'shoes', 'fits.tp': 'pattern', 'fits.bp': 'pattern', 'fits.sp': 'pattern', 'fits.tuck': 'tuck', 'fits.mid.s': 'mid', 'fits.out.s': 'out', 'fits.neck.s': 'wrap', 'fits.legs.s': 'socks', 'fits.belt.s': 'belt', 'fits.bag.s': 'bag', 'fits.mid.p': 'pattern', 'fits.out.p': 'pattern', 'fits.neck.p': 'pattern', 'fits.legs.p': 'pattern', 'fits.belt.p': 'pattern', 'fits.bag.p': 'pattern' }, COUNT = { 'fits.num': 100, idle: IDLE_NAMES.length, walk: WALK_NAMES.length };
const sane = (a, b, p) => {
  if (b === undefined || p === 'v') return a; if (a === null || typeof a === 'string') { if (b === null) return a === null ? null : a; if (typeof b !== 'string') return a; if (p === 'acc.head.word') return cleanWord(b); return p === 'hair.style' ? styleId(b) : /^hair\.(front|sides|rear)\.s$/.test(p) ? partId(p.split('.')[1], b) : (b === 'hair' && a === 'hair') || /^#[0-9a-f]{6}$/i.test(b) ? b : a; }
  if (typeof b !== 'number' || !Number.isFinite(b)) return a; const q = p.replace(/^fits\.\w+\./, 'fits.'), n = COUNT[q] || OPT[CAPS[q]]?.length; return n ? Math.max(0, Math.min(n - 1, Math.round(b))) : Math.max(0, Math.min(1, b));
};
/** Fill in anything a saved look is missing and mend anything that makes no sense, so old saves and shared codes always load. */
export function fix(l, base = baseLook(), at = '') { if (l === null || typeof l !== 'object' || Array.isArray(l)) l = {}; const o = {}; for (const k in base) { const a = base[k], p = at + k; o[k] = a && typeof a === 'object' ? fix(l[k], a, p + '.') : sane(a, l[k], p); } if (at === 'fits.') for (const k in o) o[k] = upgrade(o[k]); return o; }
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
/** Lay changes over a look, field by field. */
export const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isObj(b[k]) && isObj(a[k]) ? merge(a[k], b[k]) : b[k]; return o; };
