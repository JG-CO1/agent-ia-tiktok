import { PL, type PlanLong } from "../../../atelier/longue";
export const PLANS: PlanLong[] = [PL("melbourne", "MEL-00", "essai", 0, 0, ({ T }) => (T < 7 ? { pos: [1.2, 1.7, 6.4], look: [-1.2, 1.7, 12.4], fov: 42 } : { pos: [1.2, 1.5, 9.6], look: [0, 1.1, 5], fov: 40 }))];
