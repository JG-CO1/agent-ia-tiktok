import { PL, vise } from "../../../atelier/longue";
const L = "kinshasa";
export const PLANS = [
  PL(L, "KIN-01", "Essai : le gant arrive", 0, 0, (c) => ({ cam: vise([-0.9, 2.7 + 0.1 * c.p, 2.2], [-3.1, 3.2, 0], 42, 0.42, 0.4), cine: { vignette: 0.3 } })),
  PL(L, "KIN-02", "Essai : large", 0, 7, (c) => ({ cam: vise([5 - c.p, 4.2, 8.5], [-1.2, 2.4, 0], 40, 0.5, 0.5) })),
  PL(L, "KIN-03", "Essai : dos de Foreman", 0, 21, (c) => ({ cam: vise([0.6, 3.9, 1.5 + 0.2 * c.p], [-3.0, 3.1, -0.1], 46, 0.5, 0.42) })),
];
