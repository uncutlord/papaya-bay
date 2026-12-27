// Everywhere people can be, in the villa and out on the island, grouped into the areas shown on the map.
// Spots: [x, z, facing, pose, seat height, needs swimwear, exact height]. Facing 0 looks at the sea.
import { PLACES as HOME } from './villa.js';
import { SEA } from './land.js';
const PI = Math.PI, H = PI / 2, SEAT = 0.42, WET = SEA - 0.62, DECK = SEA + 0.43, ring = (x, z, r, L, pose, seat) => L.map(a => [x + Math.sin(a) * r, z + Math.cos(a) * r, a + PI, pose, seat]);
const logs = [0, 1, 2, 3, 4, 5].map(i => (i + 0.5) / 6 * PI * 2 + 0.26);
const OUT = {
  /* ---------- west wing ---------- */
  hideaway: { name: 'The hideaway', site: 'wingW', at: [-31.2, 0.7, -9.3], cam: [0, 1.06, 7.2], spots: [[-31.66, -10.12, 0.2, 'sit', 0.48], [-30.74, -10.12, -0.2, 'sit', 0.48], [-31.9, -8.1, 0.85, 'sit', 0.22], [-30.5, -8.1, -0.85, 'sit', 0.22], [-32.7, -6.8, 0.7, 'idle'], [-29.8, -6.5, -0.5, 'talk']] },
  blue: { name: 'Blue bedroom', site: 'wingW', at: [-25.4, 0.7, -9.5], cam: [0, 1.02, 8.2], spots: [0, 1, 2, 3, 4, 5].map(i => [-27.2 + (i >> 1) * 1.86 + (i % 2 ? 0.37 : -0.37), -11.35, 0, 'sleep', 0.54]), sit: [[-27.2, -10.84, 0, 'read', 0.5], [-25.34, -10.84, 0, 'sit', 0.5], [-23.48, -10.84, 0, 'sit', 0.5], [-27.5, -7.12, 0.7, 'read', 0.3], [-23.2, -6.92, -0.7, 'sit', 0.3]], stand: [[-25.9, -7.6, 0.5, 'talk'], [-24.8, -7.3, -0.8, 'idle']] },
  bath: { name: 'Bathroom', site: 'wingW', at: [-19.7, 0.8, -9.6], cam: [0, 1.02, 7.6], spots: [[-21.45, -11.68, PI, 'wash'], [-20.25, -11.68, PI, 'mirror'], [-19.1, -8.7, H, 'sit', 0.16, 1, 0.12], [-21.55, -9.15, 0.5, 'wash', 0, 1, 0.19], [-19.3, -6.8, 0.5, 'talk'], [-20.7, -6.5, -0.4, 'hipsOut']] },
  balcony: { name: 'Balcony', site: 'wingW', at: [-26, 3.6, -17.4], cam: [0.12, 0.98, 11], spots: [...[-26, -30.6, -21.4].flatMap(x => [[x - 0.68, -17.3, H, 'eat', SEAT], [x + 0.68, -17.3, -H, 'eat', SEAT]]), [-28.18, -15.98, 0, 'scope'], [-23.7, -15.2, 0.2, 'toast'], [-32.6, -16.2, 0.6, 'talk'], [-31.5, -15.6, -0.9, 'idle']] },
  garden: { name: 'Flower garden', site: 'wingW', at: [-26, 0.5, 3.4], cam: [Math.PI - 0.45, 0.98, 11], spots: [...ring(-22.6, 4.0, 1.38, [1.9, 2.75, 3.6, 4.4], 'sit', 0.36), [-31.0, 4.0, PI, 'read', 0.38], [-30.2, 4.0, PI, 'sit', 0.38], [-27.8, 3.0, 0.4, 'idle'], [-26.7, 3.8, -1.1, 'talk']] },
  /* ---------- east wing ---------- */
  dining: { name: 'Dining room', site: 'wingE', at: [20.1, 0.8, -9.2], cam: [0, 1.0, 8.6], spots: [2, 1, 3, 0, 4].flatMap(i => [[18.6 + i * 0.75, -10.18, 0, 'eat', SEAT], [18.6 + i * 0.75, -8.62, PI, 'eat', SEAT]]), stand: [[17.9, -6.8, 0.6, 'talk'], [22.3, -7.0, -0.5, 'toast']] },
  games: { name: 'Game room', site: 'wingE', at: [26.3, 0.8, -9.5], cam: [0, 1.0, 8.4], spots: [[24.0, -9.45, H, 'cue'], [25.5, -10.62, 0, 'idle'], [27.1, -10.02, 2.55, 'gaming', 0.3], [28.2, -9.92, -2.55, 'gaming', 0.3], [27.65, -8.62, PI, 'gaming', 0.3], [23.95, -11.1, PI, 'dart'], [24.6, -7.4, 0.5, 'talk'], [26.0, -7.1, -0.6, 'idle']] },
  snug: { name: 'The snug', site: 'wingE', at: [31.6, 0.7, -9.8], cam: [0, 1.06, 6.6], spots: [[30.66, -9.62, 0.8, 'sit', SEAT], [32.54, -9.62, -0.8, 'read', SEAT], [31.0, -7.3, 0.6, 'talk'], [32.2, -7.1, -0.7, 'idle'], [31.6, -11.5, 0, 'idle']] },
  roof: { name: 'Roof terrace', site: 'wingE', at: [25.6, 3.6, -18], cam: [-0.1, 0.98, 12], spots: [[20.8, -19.75, 0.15, 'sit', SEAT], [21.7, -19.75, -0.15, 'sit', SEAT], [19.64, -18.5, H, 'sit', SEAT], [19.64, -17.7, H, 'sit', SEAT], [26.0, -17.5, 0, 'lounge', 0.36], [27.6, -17.5, 0, 'lounge', 0.36], [30.5, -19.6, 2.7, 'sit', 0.47], [31.5, -19.6, -2.7, 'sit', 0.47], [30.73, -15.95, -0.2, 'scope'], [31.0, -21.0, 0, 'toast'], [23.4, -16.4, 0.4, 'dance0'], [24.6, -15.8, -0.5, 'dance1']] },
  grill: { name: 'Outdoor kitchen', site: 'wingE', at: [22.6, 0.6, 3.6], cam: [0.3, 0.98, 10.5], spots: [[19.6, 1.52, 0, 'stir'], [21.6, 1.52, 0, 'stir'], [25.4, 3.75, PI - 0.5, 'stir'], ...[21.2, 22.8, 22.0, 23.6].flatMap(x => [[x, 4.32, 0, 'eat', 0.38], [x, 5.88, PI, 'eat', 0.38]]), [18.7, 4.6, 0.8, 'talk'], [26.0, 5.4, -1.0, 'toast']] },
  /* ---------- west beach ---------- */
  bonfire: { name: 'Bonfire', site: 'beachW', at: [-25.5, 0.1, 11.1], cam: [0.2, 1.02, 8.6], spots: [...[2, 3, 1, 4, 5, 0].map(i => ring(-25.5, 11.1, 1.95, [logs[i]], 'sit', 0.33)[0]), [-28.0, 13.2, 1.9, 'idle'], [-23.0, 13.2, -2.0, 'dance3'], [-23.2, 9.4, -0.9, 'toast']] },
  sandcastle: { name: 'Sandcastle', site: 'beachW', at: [-20.7, -0.1, 12.6], cam: [0.35, 1.05, 6.6], spots: [[-20.3, 14.05, PI - 0.2, 'dig'], [-22.1, 13.0, H + 0.3, 'dig'], [-19.3, 13.3, -H - 0.2, 'dig'], [-22.6, 11.6, 1.2, 'think'], [-18.9, 14.6, -2.2, 'idle']] },
  hammocks: { name: 'Hammocks', site: 'beachW', at: [-35.2, 0.1, 11.8], cam: [0.3, 1.0, 10], spots: [[-33.2, 10.92, 0, 'lounge', 0.4], [-37.2, 11.12, 0, 'lounge', 0.4], [-31.25, 13.35, 0.3, 'sit', 0.06], [-29.55, 13.4, -0.3, 'sit', 0.06], [-41.25, 12.85, 0.3, 'sit', 0.06], [-39.55, 12.9, -0.3, 'sit', 0.06], [-35.6, 13.4, 0.4, 'talk'], [-34.4, 13.0, -0.9, 'idle']] },
  frame: { name: 'Photo spot', site: 'beachW', at: [-48.6, 0.6, 9.4], cam: [0.12, 1.24, 6.4], spots: [[-49.15, 8.72, 0.12, 'snap'], [-48.05, 8.72, -0.12, 'snap'], [-46.8, 11.7, -2.6, 'photo'], [-50.6, 11.5, 2.5, 'clap']] },
  paddle: { name: 'Paddleboards', site: 'beachW', at: [-51, -0.4, 21], cam: [0.5, 1.08, 13], spots: [[-49.6, 18.6, 0, 'paddle', 0, 1, SEA + 0.17], [-52.6, 19.4, 0, 'paddle', 0, 1, SEA + 0.17], [-46.6, 13.6, 0.3, 'wave'], [-45.2, 13.0, -0.4, 'idle']] },
  /* ---------- east beach ---------- */
  volley: { name: 'Volleyball', site: 'beachE', at: [25, 0.2, 11.8], cam: [0.1, 0.98, 10.5], spots: [[22.7, 10.7, H, 'volley'], [27.3, 12.6, -H, 'volley'], [22.5, 12.8, H, 'volley'], [27.5, 10.7, -H, 'volley'], [24.0, 14.9, PI, 'clap'], [26.2, 15.1, -2.9, 'cheer']] },
  cart: { name: 'Ice cream cart', site: 'beachE', at: [31.4, 0.4, 10], cam: [0.15, 1.08, 7.8], spots: [[30.2, 7.7, 0, 'wave'], [30.0, 9.75, PI, 'talk'], [31.2, 10.1, -2.4, 'sip'], [33.6, 11.55, 0, 'idle'], [29.0, 11.3, 0.6, 'idle']] },
  shack: { name: 'Smoothie shack', site: 'beachE', at: [40.2, 0.7, 9.8], cam: [0.12, 1.12, 8.4], spots: [[38.9, 10.32, 2.8, 'sit', 0.52], [40.0, 10.32, PI, 'sit', 0.52], [41.1, 10.32, -2.8, 'sit', 0.52], [40.5, 8.55, 0, 'stir'], [42.7, 11.0, -1.9, 'toast'], [37.5, 11.2, 1.8, 'toast'], [43.4, 12.2, -2.4, 'talk']] },
  eastsun: { name: 'East beach', site: 'beachE', at: [47.6, 0.1, 12], cam: [0.15, 1.0, 9.6], spots: [[45.15, 11.5, 0, 'lounge', 0.36], [46.65, 11.5, 0, 'lounge', 0.36], [48.65, 11.5, 0, 'lounge', 0.36], [50.15, 11.5, 0, 'lounge', 0.36], [47.0, 14.0, 0.6, 'talk'], [48.1, 14.2, -0.8, 'idle']] },
  /* ---------- water park ---------- */
  bouncy: { name: 'Bouncy castle', site: 'aqua', at: [28.2, 0.1, 22.4], cam: [0.3, 1.0, 10.5], spots: [[26.1, 21.6, 0.5, 'bounce'], [27.9, 22.7, -0.6, 'bounce'], [27.0, 20.9, 0.1, 'bounce'], [26.0, 23.2, 0.4, 'bounce'], [32.0, 22.6, -1.2, 'talk'], [33.2, 23.1, 0.5, 'idle'], [35.6, 21.6, 0.3, 'wave']] },
  slide: { name: 'Big slide', site: 'aqua', at: [40.6, 0.7, 25.2], cam: [-0.45, 1.02, 14], spots: [[41.4, 22.7, 0, 'slide', 0.02, 1, 2.15], [38.6, 28.3, 0, 'bounce', 0, 0], [40.0, 32.3, 0.7, 'sit', 0.16], [40.9, 32.4, -0.7, 'sit', 0.16], [37.5, 28.35, -H, 'balance'], [43.6, 28.6, -0.8, 'swim', 0, 1, WET], [36.4, 22.6, 0.6, 'cheer']] },
  rafts: { name: 'Floating islands', site: 'aqua', at: [29.6, 0, 29.8], cam: [0.12, 0.98, 14], spots: [[29.4, 28.2, 0, 'bounce', 0, 0], [22.35, 29.75, PI, 'climb', 0, 1, SEA + 0.38], [27.15, 32.1, 0.8, 'sit', 0.16], [28.05, 32.2, -0.8, 'sit', 0.16], [32.3, 28.35, H, 'balance'], [35.8, 28.35, -H, 'balance'], [33.0, 31.4, 0.3, 'lounge', 0.03], [35.0, 31.2, -0.4, 'dance2'], [31.3, 26.0, 0.4, 'swim', 0, 1, WET], [25.6, 26.4, -0.7, 'swim', 0, 1, WET]] },
  /* ---------- marina ---------- */
  marina: { name: 'Pier lounge', site: 'marina', at: [-36, 0.1, 35.8], cam: [0.4, 1.1, 10], spots: [[-33.9, 36, H, 'eat', SEAT], [-32.5, 36, -H, 'eat', SEAT], [-40.0, 35.12, 0.1, 'sit', SEAT], [-39.2, 35.12, 0, 'sit', SEAT], [-38.4, 35.12, -0.1, 'sit', SEAT], [-37.7, 36.62, -2.5, 'sit', 0.3], [-35.7, 37.2, 0.3, 'talk'], [-36.9, 37.5, -0.5, 'idle']] },
  skis: { name: 'Jet skis', site: 'marina', at: [-40.4, -0.1, 28.8], cam: [-0.9, 1.08, 9], spots: [[-41.4, 27.2, -1.5, 'ski', -0.04, 1, SEA + 0.44], [-41.4, 28.9, -1.62, 'ski', -0.04, 1, SEA + 0.44], [-41.4, 30.7, -1.55, 'ski', -0.04, 1, SEA + 0.44], [-38.6, 27.3, -1.4, 'wave'], [-38.4, 30.9, -1.7, 'idle']] },
  cruiser: { name: 'The boat', site: 'marina', at: [-33.6, 0.3, 23.4], cam: [0.75, 1.06, 9.4], spots: [[-32.9, 23.45, 0, 'boat', 0.3, 0, DECK], [-33.4, 21.25, 0, 'boat', 0.32, 0, DECK], [-32.4, 21.25, 0, 'boat', 0.32, 0, DECK], [-33.55, 22.3, H, 'boat', 0.32, 0, DECK], [-32.25, 22.3, -H, 'boat', 0.32, 0, DECK], [-35.6, 21.0, 1.3, 'wave'], [-35.7, 25.4, 1.8, 'idle']] },
};
/** Where the i-th of n people goes when everybody meets at the fire: eleven on the sofa, the rest standing behind it in a curve, two rows deep if need be. */
export function round(i, n) {
  const S = PLACES.fire.spots, [fx, , fz] = PLACES.fire.at; if (n <= 11) return S[Math.max(0, Math.min(10, Math.round(n > 1 ? 5 - (n - 1) / 2 + (n - 1) * i / (n - 1) : 5)))]; if (i < 11) return S[i];
  const a = i - 11, back = Math.min(13, n - 11), far = n - 11 - back, row = a < back ? 0 : 1, k = row ? a - back : a, m = row ? far : back, gap = Math.min(row ? 0.26 : 0.36, 3.9 / m), t = PI / 2 + (k - (m - 1) / 2) * gap, r = row ? 4.2 : 3.36; return [fx + Math.cos(t) * r, fz - Math.sin(t) * r, Math.atan2(-Math.cos(t), Math.sin(t)), 'idle'];
}
export const PLACES = { ...HOME, ...OUT };
/** Parts of the island, as the map names them. at: where the sign hangs. */
export const AREAS = [
  { id: 'villa', name: 'Main villa', at: [0, 3.4, -9], see: [0, 0.4, 0, 28], places: ['pool', 'sunbeds', 'fire', 'bar', 'kitchen', 'lounge', 'dressing', 'bedroom', 'tub', 'shell', 'gym', 'beach', 'dock'] },
  { id: 'west', name: 'West wing', at: [-26, 3.4, -10], see: [-26, 1, -5, 25], places: ['hideaway', 'blue', 'bath', 'balcony', 'garden'] },
  { id: 'east', name: 'East wing', at: [26, 3.4, -10], see: [26, 1, -5, 25], places: ['dining', 'games', 'snug', 'roof', 'grill'] },
  { id: 'sandW', name: 'West beach', at: [-37, 1.4, 10], see: [-36, 0, 13, 36], places: ['bonfire', 'sandcastle', 'hammocks', 'frame', 'paddle'] },
  { id: 'sandE', name: 'East beach', at: [36, 1.4, 10], see: [36.5, 0, 11, 32], places: ['volley', 'cart', 'shack', 'eastsun'] },
  { id: 'aqua', name: 'Water park', at: [33, 1.6, 27], see: [33, 0, 26, 27], places: ['bouncy', 'slide', 'rafts'] },
  { id: 'bay', name: 'Marina', at: [-36, 1.6, 30], see: [-36.5, 0, 28, 25], places: ['marina', 'skis', 'cruiser'] },
];
for (const a of AREAS) for (const k of a.places) PLACES[k].area = a.id;
export const areaOf = k => AREAS.find(a => a.id === PLACES[k]?.area) || AREAS[0];
/** What people do somewhere, for the line under their name. */
export const DOING = { swim: 'Swimming', ring: 'Floating about', lounge: 'Lying down', sleep: 'Asleep', eat: 'Having a bite', stir: 'Cooking', lift: 'Lifting weights', jog: 'Out for a run, sort of', cycle: 'On the bike', punch: 'Boxing', yoga: 'Doing yoga', mirror: 'Checking the mirror', wash: 'Freshening up', read: 'Reading', gaming: 'Playing a racing game', cue: 'Playing pool', dart: 'Playing darts', scope: 'Looking through the telescope', dig: 'Building a sandcastle', snap: 'Posing for photos', photo: 'Taking photos', paddle: 'Paddleboarding', volley: 'Playing volleyball', bounce: 'Bouncing', slide: 'On the big slide', climb: 'Climbing the iceberg', balance: 'Balancing', ski: 'Out on a jet ski', boat: 'Out on the boat', toast: 'Having a drink' };
