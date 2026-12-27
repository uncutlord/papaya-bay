// Whole faces to start from. Each one sets the shape of the head and everything drawn on it, and leaves skin, hair, eye colour,
// beard, glasses and clothes alone. Every slider still moves freely afterwards.
import { baseLook, merge } from './looks.js';

export const READY = [
  ['Cosy', { face: { shape: 1 }, eyes: { style: 36, size: 0.56 }, brows: { style: 4, y: 0.34, thick: 0.4 }, nose: { style: 13 }, mouth: { style: 23, width: 0.46 }, makeup: { blush: { style: 6, color: '#ff8a6a', amt: 0.7 } } }],
  ['Cross', { face: { shape: 4 }, eyes: { style: 37, size: 0.56 }, brows: { style: 22 }, nose: { style: 16 }, mouth: { style: 0, width: 0.34 }, details: { beauty: 9 } }],
  ['Big lashes', { face: { shape: 0 }, eyes: { style: 38, size: 0.56 }, brows: { style: 12, y: 0.32, thick: 0.5 }, nose: { style: 22 }, mouth: { style: 0, width: 0.5 }, details: { beauty: 7 } }],
  ['Winking', { face: { shape: 0 }, eyes: { style: 39, size: 0.56 }, brows: { style: 12, y: 0.3, thick: 0.5 }, nose: { style: 22 }, mouth: { style: 0, width: 0.52 }, details: { beauty: 8 } }],
  ['Unfazed', { face: { shape: 13 }, eyes: { style: 40, size: 0.56 }, brows: { style: 17, y: 0.28, thick: 0.46 }, nose: { style: 22 }, mouth: { style: 24, width: 0.5 } }],
  ['Grumpy', { face: { shape: 2 }, eyes: { style: 16, size: 0.5 }, brows: { style: 9, y: 0.16, thick: 0.5, tilt: 0.4 }, nose: { style: 21 }, mouth: { style: 25, width: 0.5 } }],
  ['Calm', { face: { shape: 1 }, eyes: { style: 13, size: 0.54 }, brows: { style: 2, y: 0.5 }, nose: { style: 16 }, mouth: { style: 2, width: 0.4 } }],
  ['Gentle', { face: { shape: 0 }, eyes: { style: 28, size: 0.54 }, brows: { style: 4, y: 0.44, thick: 0.4 }, nose: { style: 16 }, mouth: { style: 0, width: 0.34, curve: 0.42 } }],
  ['Sulky', { face: { shape: 3 }, eyes: { style: 30, size: 0.58 }, brows: { style: 12, y: 0.32, thick: 0.6, tilt: 0.64 }, nose: { style: 18 }, mouth: { style: 4, width: 0.38 }, details: { beauty: 1 }, makeup: { blush: { style: 4, color: '#f08a94', amt: 0.8 } } }],
  ['Dreamy', { face: { shape: 15, chin: 0.56 }, eyes: { style: 29, size: 0.56 }, brows: { style: 2, y: 0.36 }, nose: { style: 16 }, mouth: { style: 20, width: 0.36, tone: 0.2 } }],
  ['Sunny', { face: { shape: 0 }, eyes: { style: 10, size: 0.42 }, brows: { style: 4, y: 0.42 }, nose: { style: 0 }, mouth: { style: 9, width: 0.44 }, details: { freckles: 0.5, rosy: 0.7 } }],
  ['Storybook', { face: { shape: 2 }, eyes: { style: 31, size: 0.6 }, brows: { style: 9, y: 0.3, thick: 0.7 }, nose: { style: 20, size: 0.66 }, mouth: { style: 1, width: 0.36 }, details: { bags: 0.4 } }],
  ['Sweet', { face: { shape: 17 }, eyes: { style: 21, size: 0.54 }, brows: { style: 6, y: 0.44 }, nose: { style: 18 }, mouth: { style: 14, width: 0.42 }, details: { rosy: 0.8 } }],
  ['Sleepy', { face: { shape: 10 }, eyes: { style: 32, size: 0.56 }, brows: { style: 0, y: 0.42, thick: 0.36 }, nose: { style: 17 }, mouth: { style: 2, width: 0.32 }, details: { bags: 0.2 } }],
  ['Glam', { face: { shape: 3 }, eyes: { style: 34, size: 0.58 }, brows: { style: 3, y: 0.42 }, nose: { style: 17 }, mouth: { style: 20, width: 0.44 }, makeup: { lash: { style: 6, len: 0.5 }, lip: { style: 2, color: '#d9466b', amt: 0.75 }, blush: { style: 1, color: '#ff7a8a', amt: 0.6 } } }],
  ['Sharp', { face: { shape: 13, masc: 0.7 }, eyes: { style: 12, size: 0.54 }, brows: { style: 8, y: 0.34 }, nose: { style: 19 }, mouth: { style: 3, width: 0.42 } }],
  ['Cool', { face: { shape: 9, masc: 0.75 }, eyes: { style: 9, size: 0.54 }, brows: { style: 0, y: 0.34, thick: 0.56 }, nose: { style: 8 }, mouth: { style: 21, width: 0.32 } }],
  ['Starry', { face: { shape: 1 }, eyes: { style: 27, size: 0.46 }, brows: { style: 2, y: 0.4 }, nose: { style: 17 }, mouth: { style: 0, width: 0.38 }, makeup: { blush: { style: 7, color: '#ff8a9a', amt: 0.7 } } }],
  ['Foxy', { face: { shape: 4 }, eyes: { style: 18, size: 0.52 }, brows: { style: 3, y: 0.38, thick: 0.44 }, nose: { style: 19 }, mouth: { style: 18, width: 0.38 } }],
  ['Beady', { face: { shape: 7 }, eyes: { style: 33, size: 0.44 }, brows: { style: 9, y: 0.36, thick: 0.42 }, nose: { style: 0 }, mouth: { style: 14, width: 0.38 }, details: { rosy: 0.85 } }],
];
/** Put a ready face on a look. */
export const wear = (look, f) => {
  const b = baseLook(), l = { ...look, face: { ...b.face, size: look.face.size, masc: look.face.masc, earOut: look.face.earOut }, eyes: { ...b.eyes, color: look.eyes.color, color2: look.eyes.color2 }, brows: { ...b.brows, color: look.brows.color }, nose: { ...b.nose }, mouth: { ...b.mouth }, details: { ...b.details, scar: look.details.scar, tattoo: look.details.tattoo, stubble: look.details.stubble }, makeup: { ...b.makeup, lens: look.makeup.lens, gems: look.makeup.gems, paint: look.makeup.paint } };
  return merge(l, f);
};
