/** Petits compléments du kit, communs aux épisodes : cheveux courts, tresses, tablier. */
import { F, V3 } from "./geo";
/** cheveux courts modernes, sur un crâne « chauve » */
export const courts = (c: string, c2 = c): F[] => [{ s: [0.56, 0.2, 0.55], p: [0, 0.45, -0.01], c, b: 0.08 }, { s: [0.55, 0.34, 0.2], p: [0, 0.29, -0.19], c, b: 0.05 }, ...[-1, 1].map((e): F => ({ s: [0.06, 0.2, 0.3], p: [e * 0.258, 0.33, -0.06], c, b: 0.02 })), ...[-2, -1, 0, 1, 2].map((i): F => ({ s: [0.11, 0.12 + 0.02 * (i % 2), 0.07], p: [i * 0.1, 0.4, 0.24], r: [0, 0, i * 0.08], c: i % 2 ? c2 : c, b: 0.025 }))];
/** deux tresses et leurs rubans */
export const tresses = (c: string, c2: string, ruban: string): F[] => [-1, 1].flatMap((e): F[] => [...[0, 1, 2].map((i): F => ({ f: "s", s: [0.17 - 0.02 * i, 0.17, 0.17], p: [e * (0.29 + 0.03 * i), 0.14 - 0.12 * i, -0.02], c: i % 2 ? c2 : c })), { s: [0.2, 0.07, 0.1], p: [e * 0.36, -0.2, -0.02], c: ruban, b: 0.02 }]);
/** un tablier, à poser sur le torse */
export const tablier = (c: string, l = 0.44): F[] => [{ s: [l, 0.5, 0.05], p: [0, 0.26, 0.11], c, b: 0.02 }];
export type { V3 };
