import { PL, vise, type PlanLong } from "../../../atelier/longue";
import type { V3 } from "../../../fleurs/poses";
import { essai } from "./lieu";
const C: Array<[V3, V3, number]> = [[[0, 2, 9], [0, 1.4, 0], 40], [[0, 2.1, 10.5], [0, 1.5, 0], 42], [[0, 2.1, 10.5], [0, 1.5, 0], 42], [[0, 2, 4.2], [0, 1.4, 0], 44], [[0, 2.4, 11], [0, 2.4, 0], 42], [[4.5, 4.4, 9], [0, 2.8, 0], 46], [[0, 3.4, 13], [0, 2.7, 0], 42], [[2, 3, 10], [0.6, 1.2, 0], 42], [[0, 2, 6], [0, 1.5, 0], 42], [[-0.4, 2, 5.4], [-0.4, 1.6, 0], 44], [[0, 1.6, 5], [0, 1.5, 0], 42]];
export const PLANS: PlanLong[] = [PL("voler", "ESSAI", "essai", 0, 0, (c) => { const [p, l, f] = C[essai((c as unknown as { T: number }).T)]; return vise(p, l, f, 0.5, 0.45); })];
