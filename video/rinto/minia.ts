/** RINTO, épisode 1 — les deux images des miniatures « putaclic » (gros titres ajoutés par scripts/rinto/miniatures.py) : npx tsx scripts/rinto/images.ts <dossier> m1,m2 minia 1 */
import * as P from "./page"; import * as LI from "./lieux"; import { Pose } from "../mer/persos";
const { lieu, lampe, papier, G } = LI, { SC, met, tenir, surTete, compteur, cadre, lumiere } = P;
Object.assign(SC, {
  /* 1. Lila terrifiée, le papier au prénom caché devant l'objectif */
  m1: () => { lieu("avenue"); G.avenue.pose(3.2, 70); G.glacier.pose(0.4); const z = -26;
    met("l", { p: [-0.06, 0, z], cap: 0.06, echelle: 1, tete: [-0.04, 0.03, 0.06], buste: [0.05, 0, 0], jg: [0, 0, 0.05], jd: [0, 0, -0.05], bg: [-1.05, 0, 0.30], cg: 2.35, bd: [-1.05, 0, -0.30], cd: 2.35, mine: { ouv: 1.35, bo: 1, bl: 0.75, bc: -0.8, triste: 1, rx: 0.15, ry: -0.5, larme: 1 } });
    const m = papier(0.34); m.position.set(0.08, 1.225, z + 0.92); m.rotation.set(-0.10, -0.05, -0.10); cadre([0.02, 1.36, z + 2.05], [0.0, 1.62, z], 47, 0.05); lumiere([-3, 4, 7], [5, 5, -6], [0, 1, z]); P.soleil.intensity = 2.4; lampe(0, [-1.6, 1.4, z + 1.2], "#ff6fb0", 3.2, 6); lampe(1, [1.9, 1.9, z + 0.6], "#49c8ff", 3.6, 6); },
  /* 2. Brik géant aux yeux rouges, Rinto minuscule de dos */
  m2: () => { lieu("skate", 0, 170); G.skate.pose(0); const k = met("k", { p: [0.10, 0, -2.0], cap: -0.03, echelle: 4.6, buste: [0.34, 0, 0], tete: [0.16, 0, 0.05], jg: [-0.12, 0, 0.18], jd: [0.10, 0, -0.18], bg: [-0.75, 0, 0.55], cg: 1.25, bd: [-0.75, 0, -0.55], cd: 1.25, mine: { ouv: 0.9, fache: 1, bo: 0.7, bl: 1, bc: -0.6 } } as Pose);
    const q = met("r", { p: [-0.10, 0, 2.9], echelle: 0.82, cap: Math.PI + 0.2, buste: [0, 0, 0], tete: [-0.25, 0.1, 0], jg: [-0.05, 0, 0.10], jd: [0.05, 0, -0.10], bg: [0.05, 0, 0.16], cg: 0.2, bd: [-0.55, 0, -0.50], cd: 1.5 }); tenir(q, "d", [0, 0, 0.1]);
    P.pluie.position.z = -6; cadre([-0.05, 1.10, 10.6], [0.02, 3.55, 0], 50, -0.03); lumiere([-5, 3, 4], [5, 6, -7], [0, 2, -2]); P.soleil.intensity = 0.22; P.contre.intensity = 3.4; lampe(0, [0.2, 1.6, 2.2], "#ff2a1a", 7, 12); lampe(1, [-1.4, 2.0, 5.2], "#63ffd8", 5, 6); lampe(2, [2.9, 6.2, 1.4], "#8a5cff", 9, 9); compteur("1", surTete(q, 0.27), 0.42, P.NR); } } as Record<string, () => void>);
