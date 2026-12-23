import { PL, type PlanLong } from "../../../atelier/longue";
export const PLANS: PlanLong[] = [PL("pekin", "PEK-00", "essai", 0, 0, ({ T }) => (T < 6 ? { pos: [7.5, 1.6, 5.5], look: [couloirB, 1.1, 0], fov: 38 } : T < 11 ? { pos: [6.5, 1.3, 20 + (T - 6) * 11 + 5], look: [couloirB, 1.6, 20 + (T - 6) * 11], fov: 40 } : { pos: [4, 2, 56], look: [0, 1.4, 50], fov: 38 }))];
const couloirB = 1.05;
