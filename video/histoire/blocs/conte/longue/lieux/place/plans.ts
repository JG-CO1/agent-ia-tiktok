/** Plans du lieu « place » — PLAN DE TEST du socle (à remplacer). */
import { PL } from "../../contrat";

export const PLANS = [
  PL("place", "s01p1", "Décor : test | Caméra : fixe", 0, 0, () => ({ cam: { pos: [0, 3, 9], look: [0, 1.6, 0], fov: 45 }, brouillard: ["#1A2250", 20, 80], ciel: "#0B1030", fx: { vignette: 0.4 } })),
];
