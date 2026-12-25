import { PL, vise } from "../../../atelier/longue";
export const PLANS = [
  PL("promenade", "G1", "galerie", 0, 0, () => vise([-7, 4.6, 38], [-7, 5.0, 25], 44, 0.5, 0.6)),
  PL("promenade", "G2", "galerie", 0, 28, () => vise([-10, 4.2, 32], [-10, 4.0, 25], 44, 0.5, 0.5)),
  PL("promenade", "G3", "galerie", 0, 43, () => vise([-26, 5, 27], [-8, 9, 12], 50, 0.5, 0.5)),
  PL("promenade", "V1", "galerie", 1, 0, () => vise([-30, 22, -30], [5, 3, 28], 44, 0.5, 0.5)),
  PL("promenade", "V2", "galerie", 1, 38, () => vise([-9, 5, 14], [-9, 4, 25], 44, 0.5, 0.5)),
  PL("promenade", "V3", "galerie", 1, 196, () => vise([-30, 7, 50], [-20, 5, 62], 44, 0.5, 0.5)),
  PL("promenade", "F1", "galerie", 5, 0, () => vise([-14, 7, 34], [-4, 4, 20], 48, 0.5, 0.5)),
];
