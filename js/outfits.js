// Outfits put together from layers: ready ones to start from, and a dresser that makes up new ones with some sense.
import { fit, layer as Y } from './looks.js';

const W = '#ffffff', INK = '#23242c', NAVY = '#26346e', DENIM = '#34405e', PALE = '#a9cbee', CREAM = '#fff1d6', TAN = '#8a5a3b', RED = '#b3202e', GOLD = '#f5c542', SOCK = '#eef0f4';
/** Ready outfits: a name and everything in it. */
export const OUTFITS = [
  ['Crested polo and pleats', fit(30, '#6fa3a0', 0, 21, '#8d919b', 0, 15, '#26262c', { tc2: '#bfe6d0', bc2: '#3a3d4c', legs: Y(10, W) })],
  ['Loose tie, odd shorts', fit(21, W, 0, 22, '#e8715f', 0, 12, '#3a3b42', { bc2: '#c9a36a', neck: Y(11, RED, NAVY, 26), legs: Y(2, '#f4ead6') })],
  ['Jumper and headphones', fit(22, W, 0, 13, '#a9c4e6', 0, 16, '#4a86d8', { sc2: W, mid: Y(2, '#26304e'), neck: Y(12, '#3f78c9', '#26262c'), legs: Y(1, W) })],
  ['Ribbon tie and rucksack', fit(21, '#7f93ab', 0, 23, '#3a3b42', 0, 16, '#3f78c9', { sc2: W, neck: Y(6, INK), bag: Y(1, '#26262c', '#3a3b42') })],
  ['Swing top and frills', fit(31, W, 0, 18, '#8fb4e0', 0, 13, '#8c1f33', { legs: Y(11, W) })],
  ['Sweatshirt and cargos', fit(32, '#b9d8a8', 0, 24, '#8a7a5c', 0, 7, CREAM, { legs: Y(12, W) })],
  ['Argyle vest', fit(22, W, 0, 12, '#7a4a34', 0, 5, '#5a3226', { mid: Y(1, '#c9a36a', '#8c1f33', 27), legs: Y(1, W) })],
  ['Chequers and baggy jeans', fit(0, W, 28, 23, '#5b7fb0', 19, 11, INK, { tc2: INK, sp: 28, sc2: W, legs: Y(1, W) })],
  ['Rainy day', fit(16, W, 1, 13, DENIM, 0, 17, '#ffc52e', { tc2: '#2f6fed', sc2: '#ff7043', out: Y(12, '#ffc52e', '#ffc52e') })],
  ['Pyjamas and bunny slippers', fit(21, '#bcd6f4', 9, 17, '#bcd6f4', 9, 18, '#ffb7c9', { tc2: W, bc2: W, sc2: W })],
  ['Knitted vest', fit(22, W, 0, 18, '#343a52', 0, 5, '#7a4a22', { mid: Y(1, '#a7a39d', NAVY), legs: Y(2, SOCK) })],
  ['Tee over a check shirt', fit(22, '#66728a', 16, 8, '#2b2b30', 0, 12, '#2b2b30', { tc2: '#27334a', mid: Y(3, '#e4e8d8'), legs: Y(1, W) })],
  ['Quilted jacket', fit(23, '#ece8d0', 0, 15, PALE, 0, 5, '#cdb894', { out: Y(3, '#eab8b4', '#cf9490'), legs: Y(5, '#f6f4ef') })],
  ['Belted trench', fit(22, W, 0, 5, '#d9d2cb', 0, 8, '#d9bd9a', { tuck: 1, sc2: INK, out: Y(4, '#e2cdbd', '#e2cdbd'), legs: Y(2, SOCK) })],
  ['Cable jumper and scarf', fit(16, W, 0, 15, '#55565c', 0, 9, '#cfc5b6', { sc2: INK, mid: Y(2, '#e6dabf', W, 17), neck: Y(1, '#3b4356', '#23283a', 16), legs: Y(1, W) })],
  ['Red scarf and field vest', fit(26, W, 0, 5, '#6b6f3a', 0, 9, TAN, { tc2: RED, mid: Y(4, '#8a5f3c', '#5a3c26'), neck: Y(1, '#8f2a22', '#f2dcae'), legs: Y(2, W) })],
  ['Long check coat', fit(22, W, 0, 12, '#7a4a34', 0, 14, '#5a3226', { tuck: 1, mid: Y(7, INK), out: Y(5, '#b9bcc4', '#5a3226', 16), belt: Y(3, '#6b3a26', '#d9a05a') })],
  ['Puff sleeves and lace', fit(25, '#55564f', 0, 15, PALE, 0, 10, '#26262a', { sc2: W, sp: 3, legs: Y(6, '#efe2de', W, 22) })],
  ['Jumper on the shoulders', fit(21, W, 0, 16, '#3a3a46', 0, 12, '#33333a', { neck: Y(3, '#4a4a44'), legs: Y(1, W) })],
  ['White drape', fit(16, '#1d1d20', 0, 12, '#1d1d20', 0, 8, '#1d1d20', { sc2: '#1d1d20', out: Y(11, W, '#9aa0ab') })],
  ['Game day', fit(14, '#33345c', 0, 12, '#55585c', 0, 12, '#33345c', { tc2: W, num: 52, legs: Y(3, W, '#33345c') })],
  ['Dots and turn-ups', fit(22, W, 3, 13, '#33323a', 0, 8, '#4a3f3a', { tc2: '#2a2a30', sc2: '#33292a', legs: Y(1, W) })],
  ['Lounge set', fit(24, '#eceef2', 0, 17, '#a59d80', 24, 11, '#cdb07c', { bc2: '#cfc7a8', sc2: '#f4ecd8', sp: 1, legs: Y(2, SOCK) })],
  ['Shirt and braces', fit(22, W, 0, 12, '#565c68', 0, 5, '#5a3226', { tuck: 1, mid: Y(8, '#3f7a3a', '#d9c08a'), neck: Y(5, '#3f7a3a'), legs: Y(1, SOCK) })],
  ['Blazer and tie', fit(22, W, 0, 10, '#6b6f7a', 6, 13, INK, { tuck: 1, bc2: '#3a3d47', out: Y(1, '#2b3353', '#2b3353'), neck: Y(4, RED, CREAM, 1), legs: Y(4, INK, W) })],
  ['Hoodie under a varsity', fit(7, '#9aa0ab', 0, 5, DENIM, 0, 7, RED, { tc2: W, out: Y(13, '#8c1f33', CREAM) })],
  ['Handwriting and zips', fit(16, '#2b2b2f', 23, 20, '#26262a', 0, 9, '#26262a', { tc2: '#d9dde4', sc2: '#d9dde4', belt: Y(4, '#d9dde4', '#d9dde4') })],
  ['Biker and slip dress', fit(18, '#8c1f33', 0, 0, '#8c1f33', 0, 9, INK, { tc2: '#d98a8a', sc2: '#d9dde4', out: Y(6, INK, INK), legs: Y(1, INK) })],
  ['Sailor', fit(16, W, 0, 10, NAVY, 0, 13, INK, { neck: Y(8, NAVY, W), legs: Y(9, W, NAVY) })],
  ['Track day', fit(0, W, 0, 9, '#f2355b', 0, 2, W, { sc2: '#f2355b', out: Y(7, '#f2355b', W), bag: Y(3, INK, GOLD), legs: Y(3, W, '#f2355b') })],
  ['Kimono and sash', fit(24, CREAM, 0, 12, '#3a3a46', 0, 1, TAN, { tuck: 1, out: Y(10, '#6a4be0', '#ff7eb6', 4), belt: Y(5, '#ff7eb6', GOLD) })],
  ['Denim jacket, tartan shirt', fit(22, RED, 16, 14, '#5b7fb0', 0, 12, W, { tc2: INK, out: Y(2, '#5b7fb0', '#5b7fb0'), sc2: RED, legs: Y(1, W) })],
  ['Puffer and leggings', fit(23, INK, 0, 0, INK, 0, 9, CREAM, { sc2: TAN, out: Y(9, '#ff9f1c', '#ff9f1c'), legs: Y(6, INK) })],
  ['Market apron', fit(22, PALE, 1, 13, DENIM, 0, 12, '#33333a', { tc2: W, mid: Y(6, '#3f7a3a'), neck: Y(2, '#ffd23f') })],
  ['Beach shirt, worn open', fit(5, W, 0, 1, '#12a594', 0, 6, INK, { out: Y(15, '#ff6b35', '#ff6b35', 4), bag: Y(2, '#d9c3a5', TAN) })],
  ['Fairy lights', fit(12, '#ffa8cc', 9, 0, W, 0, 13, '#ff7eb6', { tc2: W, legs: Y(9, W, '#ffa8cc'), bag: Y(4, '#ffe3f1', '#ff7eb6'), neck: Y(9, W, '#ff7eb6') })],
  ['Explorer', fit(21, '#d9c3a5', 0, 8, '#8a7a55', 0, 9, '#5a3226', { sc2: GOLD, bag: Y(1, '#6b6f3a', '#5a3226'), belt: Y(1, '#5a3226', GOLD), neck: Y(2, RED), legs: Y(2, CREAM) })],
  ['Cami over a tee', fit(0, W, 0, 11, '#5b7fb0', 0, 3, '#c44fd1', { mid: Y(9, '#c44fd1') })],
  ['Cardigan and pleats', fit(25, CREAM, 0, 10, '#8c1f33', 16, 13, '#5a3226', { bc2: INK, out: Y(8, '#a5b86a', '#a5b86a'), legs: Y(4, CREAM, '#8c1f33') })],
  ['Cow print party', fit(23, INK, 0, 15, W, 20, 14, W, { bc2: INK, belt: Y(6, INK, '#d9dde4'), out: Y(6, W, W, 20) })],
];

/** Make up an outfit for a part of the day. P: four colours that go together. f: likes dresses and skirts. */
export function dresser(slot, P, f, r) {
  const pick = a => a[Math.floor(r() * a.length)], odds = p => r() < p, print = (p, L = [1, 2, 3, 4, 5, 6, 8, 9, 13, 15, 16]) => (odds(p) ? pick(L) : 0), [a, b, c, d] = P, plain = pick([W, CREAM, '#e9e6de', INK, '#9aa0ab']), o = {};
  if (slot === 'swim') return { ...(f ? pick([fit(4, a, print(0.45), 2, a, print(0.4), 0, TAN, { tc2: b, bc2: b }), fit(6, a, print(0.5), 0, a, 0, 0, TAN, { tc2: b }), fit(4, a, print(0.4), pick([7, 18]), c, print(0.5), 1, TAN, { tc2: b, bc2: b })]) : fit(5, W, 0, pick([0, 1, 1]), a, print(0.7), pick([0, 0, 6]), d, { bc2: b })), ...(odds(0.24) ? { out: Y(pick([15, 15, 10]), c, b, print(0.6, [1, 4, 5, 6, 16])) } : {}), ...(odds(0.12) ? { bag: Y(pick([2, 3]), d, b) } : {}) };
  const night = slot === 'night', dress = f && odds(night ? 0.42 : 0.16), layered = !dress && odds(night ? 0.3 : 0.42), under = { 1: [22, 21, 23, 16, 30], 2: [22, 22, 23, 16], 3: [16, 22, 23], 4: [0, 16, 26, 21], 5: [22, 21], 7: [22, 25, 16], 8: [22, 21, 0], 9: [0, 16, 22] }, mid = layered ? pick(night ? [5, 5, 1, 7, 8] : f ? [1, 2, 2, 3, 7, 9, 1] : [1, 2, 2, 3, 4, 8, 5]) : 0;
  const top = dress ? pick(night ? [12, 18, 18, 11] : [11, 19, 11]) : mid ? pick(under[mid]) : pick(night ? (f ? [28, 9, 25, 17, 23, 22, 29] : [22, 22, 3, 23, 16]) : f ? [0, 24, 2, 16, 25, 1, 7, 21, 27, 10, 14, 26, 17, 30, 30, 31, 31, 32] : [0, 24, 26, 16, 3, 7, 21, 27, 14, 22, 1, 30, 30, 32]), shirt = [3, 21, 22].includes(top);
  const bot = dress ? 0 : pick(night ? (f ? [3, 15, 10, 12, 20, 19, 4] : [12, 12, 16, 5, 20]) : f ? [3, 15, 10, 21, 18, 5, 13, 11, 14, 19, 12, 9, 24] : [5, 13, 14, 8, 22, 0, 16, 9, 12, 18, 23, 24]), blue = [5, 11, 13, 14, 15, 18].includes(bot), short = dress ? top !== 18 : [0, 1, 3, 8, 10, 15, 18, 19, 21, 22].includes(bot);
  if (mid) o.mid = Y(mid, mid === 7 || mid === 8 ? pick([INK, d, a]) : a, b, print([1, 2, 3].includes(mid) ? 0.35 : 0.1, mid === 2 ? [17, 1, 13, 9, 8] : [1, 6, 9, 8, 13, 27, 27]));
  const cold = odds(night ? 0.42 : 0.34); if (cold && top !== 7) o.out = Y(pick(night ? [1, 1, 6, 5, 4, 8, 13] : [2, 3, 8, 14, 13, 7, 9, 15, 4, 5, 6]), pick([d, c, a]), pick([b, d]), print(0.22, [16, 6, 2, 20, 12])); if (o.out && [1, 5].includes(o.out.s) && odds(0.7)) o.out.c2 = o.out.c; if (cold && top === 7 && odds(0.5)) o.out = Y(pick([2, 13, 6]), d, b);
  if (odds(shirt ? 0.42 : 0.2) && !(o.out && [9, 14].includes(o.out.s))) o.neck = Y(shirt ? pick([4, 11, 11, 5, 6, 3, 1]) : pick(f ? [2, 1, 9, 8, 7, 12] : [2, 1, 7, 10, 12, 12]), pick([a, c, d]), b, print(0.4, [16, 1, 3, 6])); if (o.neck && [4, 11].includes(o.neck.s) && odds(0.6)) o.neck.p = 26;
  if (short ? odds(0.72) : odds(0.35)) o.legs = Y(short ? pick(f ? [1, 2, 4, 6, 9, 5, 3, 10, 10, 11, 12] : [1, 2, 3, 3, 8, 10, 12]) : pick([1, 2]), odds(0.55) ? pick([W, SOCK, INK]) : c, a, 0);
  if (odds(mid === 8 || dress ? 0.12 : 0.24)) o.belt = Y(pick(night ? [1, 4, 6, 2] : [1, 1, 5, 3, 4, 2]), pick([TAN, INK, '#5a3226']), pick([GOLD, '#d9dde4']), 0); if (o.belt?.s === 4) o.belt.c = '#d9dde4'; if (!night && odds(0.16)) o.bag = Y(pick([1, 2, 3]), d, b);
  const shoes = pick(night ? (f ? [3, 10, 13, 8, 14] : [5, 5, 8, 4]) : f ? [2, 12, 10, 13, 9, 11, 1, 7, 15, 16] : [2, 12, 16, 16, 9, 7, 5, 11, 1, 15]);
  return fit(top, mid || (shirt && odds(0.5)) ? plain : a, print(mid ? (shirt ? 0.4 : 0.1) : 0.4), bot, blue ? pick([DENIM, '#5b7fb0', PALE, INK]) : pick([d, c, INK]), blue ? 0 : print(0.2, [6, 16, 2, 3]), shoes, pick([d, W, INK, TAN]), { tc2: b, bc2: b, sc2: shoes === 16 ? W : odds(0.5) ? b : null, sp: [10, 11, 12].includes(shoes) ? print(0.35, [1, 3, 6, 15, 20]) : 0, tuck: shirt && (o.belt || o.out || mid === 8 || odds(0.35)) ? 1 : 0, num: 1 + Math.floor(r() * 98), ...o });
}
