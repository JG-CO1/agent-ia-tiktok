import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { V3 } from "../../../fleurs/poses";
import { essai } from "./lieu";
const C: Array<[V3, V3, number]> = [[[-5, 2.6, 15], [0.5, 2, 24], 48], [[4.5, 2.6, 26], [0, 2.6, 20], 46], [[5, 1.6, 26], [0, 1.8, 20], 46], [[4, 2, 17], [0, 1.4, 20], 40], [[-4, 2.2, 30], [2, 1.6, 40], 50], [[-4, 1.4, 25], [0, 0.9, 20], 40], [[0, 2.4, 11.5], [0, 2.1, 20], 48], [[4, 2.4, 25], [0, 1.4, 20], 42]];
export const PLANS: PlanLong[] = [PL("stade98", "ESSAI", "essai", 0, 0, (c) => { const [p, l, f] = C[essai((c as unknown as { T: number }).T)]; return vise(p, l, f, 0.5, 0.45); })];
