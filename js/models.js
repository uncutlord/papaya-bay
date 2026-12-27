// The two house models. Every feature, hairstyle and outfit is drawn for these two first, and a new contestant can start from either.
import { fit, layer as Y, merge, baseLook, fix } from './looks.js';

const g = (s, c, x = {}) => ({ s, c, ...x }), look = o => fix(merge(baseLook(), o));
export const MODELS = {
  f: { id: 'ines', who: 'f', name: 'Ines Cardoso', age: 26, job: 'Set designer', look: look({
    skin: '#e6b08a', ink: 0.5, ears: 0.4, face: { shape: 1, size: 0.5, masc: 0.1, cheeks: 0.52, jaw: 0.47, chin: 0.44, chinW: 0.5, bone: 0.56 },
    eyes: { style: 1, size: 0.66, w: 0.52, h: 0.66, gap: 0.5, y: 0.43, tilt: 0.54, lid: 0.57, iris: 0.6, pupil: 0.4, hi: 1, shine: 0.38, corner: 0.6, color: '#6f8a3c' },
    brows: { style: 18, thick: 0.44, len: 0.42, arch: 0.56, y: 0.42, tilt: 0.47, gap: 0.5, lift: 0.6 }, nose: { style: 9, size: 0.44, width: 0.46, height: 0.5, proj: 0.5, line: 0.36, y: 0.5 },
    mouth: { style: 6, size: 0.54, width: 0.5, thick: 0.46, up: 0.46, lo: 0.54, bow: 0.46, curve: 0.58, y: 0.5, tilt: 0.53, hi: 0.36, shade: 0.4 },
    details: { freckles: 0.42, beauty: 2 }, makeup: { lash: { style: 5, len: 0.58, thick: 0.44, curl: 0.55 }, liner: { style: 3, amt: 0.26 }, shadow: { style: 1, c1: '#d98a6a', c2: '#a8553c', amt: 0.45 }, blush: { style: 1, color: '#ff7a6a', amt: 0.42 }, lip: { style: 2, color: '#c04a56', amt: 0.6 } },
    hair: { style: 'sleek-layers', color: '#5a2a1c', len: 0.5, vol: 0.5, messy: 0.4, high: { c: '#7d3c22', a: 0.35 } }, body: { height: 0.5, build: 0.34, shoulders: 0.4, waist: 0.4, hips: 0.55, legs: 0.55, curve: 0.55 },
    fits: { swim: fit(4, '#12a594', 0, 2, '#12a594', 0, 0, '#8a5a3b'), day: fit(23, '#ece8d0', 0, 15, '#a9cbee', 0, 5, '#cdb894', { out: Y(3, '#eab8b4', '#cf9490'), legs: Y(5, '#f6f4ef') }), night: fit(18, '#8c1f33', 0, 0, '#8c1f33', 0, 13, '#23242c', { tc2: '#d98a8a', out: Y(6, '#23242c', '#23242c') }) }, idle: 2, walk: 2 }) },
  m: { id: 'luca', who: 'm', name: 'Luca Ferrante', age: 28, job: 'Boat builder', look: look({
    skin: '#c98a5e', ink: 0.42, ears: 0.6, face: { earOut: 0.8, shape: 13, size: 0.52, masc: 0.82, cheeks: 0.44, jaw: 0.5, chin: 0.52, chinW: 0.56, bone: 0.48 },
    eyes: { style: 1, size: 0.62, w: 0.52, h: 0.58, gap: 0.54, y: 0.45, tilt: 0.46, lid: 0.58, iris: 0.58, pupil: 0.42, hi: 0, shine: 0.34, corner: 0.12, low: 0.42, color: '#7a5228' },
    brows: { style: 15, thick: 0.72, len: 0.5, arch: 0.42, y: 0.28, tilt: 0.52, gap: 0.42 }, nose: { style: 1, size: 0.5, width: 0.46, height: 0.42, line: 0.46, y: 0.48 },
    mouth: { style: 0, size: 0.5, width: 0.56, thick: 0.4, curve: 0.52, y: 0.48 },
    details: { stubble: 0, bags: 0 }, hair: { style: 'jagged-fringe', color: '#1c181b', len: 0.5, vol: 0.5, messy: 0.4 }, body: { height: 0.68, build: 0.52, shoulders: 0.66, waist: 0.45, hips: 0.4, legs: 0.56, curve: 0.12 },
    fits: { swim: fit(5, '#ffffff', 0, 1, '#f2355b', 4, 0, '#8a5a3b', { bc2: '#fff1d6' }), day: fit(22, '#ffffff', 0, 13, '#33323a', 0, 12, '#33333a', { mid: Y(1, '#a7a39d', '#26346e'), legs: Y(1, '#ffffff') }), night: fit(22, '#ffffff', 0, 12, '#33343c', 0, 5, '#5a3226', { tuck: 1, out: Y(1, '#2b3353', '#2b3353'), neck: Y(4, '#8c1f33', '#fff1d6', 1) }) }, idle: 0, walk: 1 }) },
};
/** What the creator offers to start from. */
export const HOUSE = [{ ...MODELS.m, short: 'Luca' }, { ...MODELS.m, id: 'luca-curtains', short: 'Luca, long', look: merge(MODELS.m.look, { hair: { style: 'flicked-curtains', color: '#33241a' } }) }, { ...MODELS.f, short: 'Ines' }];
