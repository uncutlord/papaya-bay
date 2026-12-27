// Smooth cuts, after his pictures of 27 December: one clean moulded form with a few big points, the way a toy's hair is made.
import { CUTS } from './kit.js';

/** What they share: no grooves, soft light, a thick round edge. */
const TOY = { groove: 0, fat: 0, lines: 0, valley: 0, soft: 1.1, sheen: 0.35, long: 1.2, short: 0.8, edge: 10, thick: 20, rows: 17, line: 'full' }, flat = (a, t, cut = 1.2) => [a, t, { blunt: 1, cut }];

/* ---------- Zigzag bowl: a round bowl, its fringe cut in teeth ---------- */
CUTS['zigzag-bowl'] = bar => {
  bar.mass({ ...TOY, id: 0, cut: 14,
    vol: [[0, 47, 47, 47], [30, 49, 50, 52], [56, 44, 49, 52], [80, 33, 44, 50], [104, 24, 36, 41], [130, 20, 27, 26]],
    tips: [[-60, 92, { cut: 12 }], [-43, 83], [-26, 79], [-9, 77], [8, 79], [25, 77], [42, 83], [60, 93, { cut: 5 }], flat(80, 108), flat(100, 112), flat(122, 118), flat(146, 123), flat(170, 125), flat(194, 125), flat(218, 122), flat(242, 117), flat(262, 111), [281, 107, { blunt: 1, cut: 5 }]] });
};

/* ---------- Smooth sweep: a parting high on one side, one wide sweep over the brow, a lock in front of each ear, flicked ends at the neck ---------- */
CUTS['smooth-sweep'] = bar => {
  bar.mass({ ...TOY, id: 0, fall: 0.75, up: 5,
    vol: [[0, 42, 42, 42], [30, 47, 47, 48], [56, 45, 48, 50], [80, 30, 42, 48], [104, 16, 31, 40], [130, 12, 20, 26], [170, 14, 18, 20]],
    tips: [[-66, 122, { cut: 6, hook: 0.2, skew: 3 }], [-38, 78, { cut: 14, blunt: 0.35 }], [-9, 82, { cut: 27, hook: -0.12, fat: 0.1, skew: 3 }], [66, 124, { cut: 34, hook: -0.2, skew: -2 }], [94, 130, { cut: 14, up: 4 }], [116, 143, { cut: 18, up: 12, hook: -0.1 }], [140, 151, { cut: 20, up: 14, hook: -0.12 }], [166, 147, { cut: 18, up: 10 }], [192, 152, { cut: 20, up: 12, hook: 0.1 }], [218, 149, { cut: 20, up: 14, hook: 0.12 }], [244, 143, { cut: 18, up: 12, hook: 0.1 }], [268, 130, { cut: 14, up: 4 }]] });
};

/* ---------- Pointed sides: a level fringe and big dark wedges that stand out beside the cheeks ---------- */
CUTS['pointed-sides'] = bar => {
  bar.mass({ ...TOY, id: 0, fall: 0.6, thick: 24,
    vol: [[0, 42, 42, 42], [30, 45, 46, 47], [56, 42, 47, 48], [80, 30, 44, 46], [104, 20, 38, 40], [130, 14, 28, 26]],
    tips: [[-46, 85, { cut: 10 }], [-22, 80, { cut: 10 }], [2, 82, { cut: 10 }], [26, 80, { cut: 10 }], [48, 86, { cut: 9 }], [66, 134, { cut: 30, up: 22, hook: -0.1, fat: 0.04 }], [88, 128, { cut: 28, up: 48, hook: 0.1, fat: 0.04 }], [108, 112, { cut: 14, up: 56, hook: 0.16, fat: 0.04 }], [134, 126, { cut: 16, up: 16 }], [160, 131, { cut: 16, up: 10 }], [186, 134, { cut: 16, up: 10 }], [212, 131, { cut: 16, up: 10 }], [236, 126, { cut: 20, up: 18 }], [254, 112, { cut: 28, up: 56, hook: -0.16, fat: 0.04 }], [274, 128, { cut: 30, up: 48, hook: -0.1, fat: 0.04 }], [294, 134, { cut: 34, up: 22, hook: 0.1, fat: 0.04 }]] });
};

/* ---------- Toy spikes: big flat points swept to one side over the brow, a ruffled crown and a spiky neck ---------- */
CUTS['toy-spikes'] = bar => {
  bar.mass({ ...TOY, id: 0, fall: 0.3, thick: 20, groove: 1.4,
    vol: [[0, 40, 40, 40], [30, 46, 47, 48], [56, 44, 47, 49], [80, 28, 38, 44], [104, 16, 28, 36], [130, 14, 20, 26]],
    tips: [[-62, 114, { cut: 28, hook: 0.12, up: 5 }], [-40, 86, { cut: 20, hook: -0.18 }], [-17, 90, { cut: 24, hook: -0.2 }], [6, 82, { cut: 20, hook: -0.24 }], [27, 78, { cut: 18, hook: -0.24 }], [46, 86, { cut: 20, hook: -0.2 }], [66, 112, { cut: 26, hook: -0.1, up: 8 }], [90, 106, { cut: 14, up: 18, hook: 0.14 }], [112, 126, { cut: 22, up: 20, hook: 0.1 }], [136, 132, { cut: 24, up: 16 }], [160, 138, { cut: 24, up: 12 }], [184, 134, { cut: 24, up: 12 }], [208, 138, { cut: 24, up: 14 }], [232, 131, { cut: 22, up: 18 }], [254, 124, { cut: 20, up: 20, hook: -0.1 }], [276, 106, { cut: 14, up: 16, hook: -0.14 }]] });
  // the crown: a ruffled second layer, its points turned up a little
  bar.mass({ ...TOY, id: 1, free: 1, high: 1, groove: 1.4, start: 3, rows: 12, thick: 16, off: 20, edge: 9, inside: 0.5, tint: 1.05, vol: [[0, 50, 50, 50], [30, 57, 58, 58], [56, 58, 60, 62], [80, 50, 54, 58]],
    tips: [[-150, 62, { cut: 30, up: 16, hook: 0.2 }], [-104, 60, { cut: 30, up: 18, hook: 0.2 }], [-58, 54, { cut: 28, up: 12, hook: -0.2 }], [-14, 48, { cut: 26, up: 8, hook: -0.24 }], [32, 50, { cut: 28, up: 12, hook: -0.2 }], [78, 58, { cut: 30, up: 18, hook: 0.2 }], [122, 62, { cut: 30, up: 18, hook: 0.2 }], [168, 64, { cut: 30, up: 16, hook: 0.2 }]] });
};
