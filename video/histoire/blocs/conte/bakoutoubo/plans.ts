/** « Bakoutoubo » (humour) — SQUELETTE D'ESSAI du mode cinéma : un plan par scène. À remplacer par la vraie mise en scène. */
import type { PlanGen } from "../../types";
import { P, lisse, mel, viser } from "../cam";
import type { EtatConte } from "../lib";

const st = (e: EtatConte): EtatConte => e;
export const PLANS: PlanGen[] = [0, 1, 2, 3, 4, 5, 6, 7].map((s) =>
  P(`s${s + 1}p1`, "Essai du mode cinéma", s, 0, (c) => {
    const k = lisse(c.p);
    const gros = s % 2 === 1;
    return st({ cam: gros ? viser([mel(-1.2, -0.9, k), 3.0, 4.6], [-1.5, 2.75, 0], 34, 0.5, 0.42) : viser([mel(1.5, 0.5, k), 3.6, mel(13, 11.5, k)], [0, 2.2, 0], 46, 0.5, 0.45), ciel: "#8EC9F5", cine: gros ? { focus: 4.7 } : {} });
  }),
);
