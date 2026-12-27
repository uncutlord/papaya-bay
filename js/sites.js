// Every district outside the villa: where it is, how it is built and how you get there.
import { west, east } from './d-wings.js';
import { beachWest, beachEast, aqua, marina } from './d-beach.js';
import { SEA, shore } from './land.js';
import { groundY } from './ground.js';
/** Out on the water only decks, pads and boats can be walked on. */
const M = 0.14, dry = (x, z) => groundY(x, z) > SEA + 0.2, afloat = (x, z) => !(dry(x, z) && dry(x + M, z) && dry(x - M, z) && dry(x, z + M) && dry(x, z - M)), tide = (x, z) => shore(x, z) < 0.6;
export const SITES = [
  { id: 'wingW', seed: 1, box: [-37, -22, -15, 8], build: west, zone: { box: [-37.6, -22, -15.8, 9], seed: [-26, -2], wet: (x, z) => z < -13.3 && (z < -21.3 || x < -35.8 || x > -18.1 || z > -14.2 && x > -34.2) }, links: [['villa', 'wingW', [[-15.5, -2.6], [-17, -2.6]]]] },
  { id: 'wingE', seed: 2, box: [15, -22, 37, 8], build: east, zone: { box: [15.8, -22, 37.6, 9], seed: [26, -2], wet: (x, z) => z < -13.3 && (z < -21.3 || x > 35.8 || x < 18.1 || z > -14.2 && x < 34.2) }, links: [['villa', 'wingE', [[15.5, -2.6], [17, -2.6]]]] },
  { id: 'beachW', seed: 3, box: [-53, 4, -17, 17], build: beachWest, zone: { box: [-52, 7.2, -16, 16], seed: [-28, 10], wet: tide }, links: [['villa', 'beachW', [[-15.9, 11.6], [-17, 11.6]]], ['wingW', 'beachW', [[-24.4, 8], [-24.4, 8.6]]], ['wingW', 'beachW', [[-33, 8], [-33, 8.6]]]] },
  { id: 'beachE', seed: 4, box: [17, 4, 53, 17], build: beachEast, zone: { box: [16, 7.2, 53, 16], seed: [28, 10], wet: tide }, links: [['villa', 'beachE', [[15.9, 11.6], [17, 11.6]]], ['wingE', 'beachE', [[28.6, 8], [28.6, 8.6]]], ['wingE', 'beachE', [[35.6, 8], [35.6, 8.6]]]] },
  { id: 'aqua', seed: 5, box: [18, 14, 49, 41], build: aqua, zone: { box: [19.6, 13.4, 45, 35], seed: [34, 22], wet: (x, z) => z < 14.7 ? Math.abs(x - 34) > 0.7 : afloat(x, z), pad: 0.1 }, links: [['beachE', 'aqua', [[34, 13.3], [34, 14.6]]]] },
  { id: 'marina', seed: 6, box: [-46, 13, -28, 39], build: marina, zone: { box: [-42.4, 13, -29.6, 38.4], seed: [-36, 20], wet: afloat, pad: 0.12 }, links: [['beachW', 'marina', [[-36, 13], [-36, 14.4]]]] },
];
/** Ground the wild plants leave alone. */
export const KEEP = [[-17, -25, 17, 24], [-37, -24, -16, 9], [16, -24, 38, 9], [-50, 4, -16, 17], [16, 6, 52, 17]];
