import type { PlanGen } from "../../types";
import { P, viser, type V3 } from "../cam";
import type { EtatA } from "../atelier/Scene";
const v = (pos: V3, look: V3, fov: number, texte = 0): EtatA => ({ cam: viser(pos, look, fov, 0.5, 0.45), texte, cine: { focus: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ouverture: 0.0004, flou: 0.004, bloom: 0.45, seuil: 1.05, vignette: 0.28, expo: 1.1 } });
export const PLANS_DEMO: PlanGen[] = [
  P("s1p1", "large", 0, 0, () => v([1.2, 2.6, 8.4], [-0.6, 1.5, -1], 52, 1)),
  P("s1p2", "serré Léo", 0, 3, (c) => { const d = c.T < 3.4 ? 0 : 0; return v([1.9 + d, 1.7, 6.6], [-0.6, 1.2, 2.1], 44); }),
  P("s1p3", "papi", 0, 6, () => v([-2.0, 2.0, 2.0], [-3.4, 1.5, -1.5], 42)),
  P("s1p4", "éclats, Lila", 0, 9, () => v([2.6, 1.9, 3.6], [3.8, 1.35, 0.2], 46)),
  P("s2p1", "rue", 1, 0, () => v([0.6, 2.6, 10.5], [0, 2.4, -2], 52)),
  P("s2p2", "rue serré", 1, 4, () => v([1.6, 1.9, 6.8], [1.2, 1.7, 1.2], 44)),
];
