import { PL, vise } from "../../../atelier/longue";
const L = "kinshasa";
export const PLANS = [
  PL(L, "OUV-01", "Le gant part", 0, 0, (c) => ({ cam: vise([-1.25, 2.95, 1.5], [-3.75, 3.35, 0], 42, 0.36, 0.42) })),
];
