/**
 * Bruitages du lieu « nuit » : ambiances limitées à mes deux passages (avec fondus), les deux cloches aux instants mêmes où elles se balancent (`partition`, `duo`), puis chaque geste, calé sur
 * les mots de `coupe.ts`. Aucun mot, aucune voix. La musique est posée au mixage : jamais ici. Après « frère » : plus rien, qu'un souffle de vent.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { communs, type SonCommun } from "../../sons-communs";
import { bornes } from "../../temps";
import { H, K, crescendo, deb, duo, entreP, finDe, partition, type Seg } from "./coupe";
import { poseHiver, poseLant, prise, tDoigt } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuecimetiere-nuit/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), z = (s: Seg) => finDe(d, s), P = [bornes(d, "minuit"), bornes(d, "mars")] as const, COM = communs(c, [P[0], P[1]]);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Une ambiance pour quelques plans seulement. */
  const bref = (n: Nom, s0: Seg, s1: Seg, v: number) => amb(n, [[a(s0) - 0.06, 0], [a(s0) + 0.12, v], [z(s1) - 0.1, v], [z(s1) + 0.06, 0]]);

  // ------------------------------------------------------------------ L'air de la nuit
  amb("amb-nuit", [[P[0][0] - 0.05, 0], [P[0][0] + 0.4, 0.5], [a("NOT-1"), 0.34], [k.BERC[0] - 0.3, 0.16], [a("LA"), 0.12], [k.R1[0], 0.12], [a("FON-1") + 0.5, 0.36], [a("MAR-1"), 0.42], [a("MAR-5"), 0.36], [a("TOM-1") + 0.5, 0.16], [P[0][1] - 0.5, 0.2], [P[0][1], 0]]);
  amb("amb-brume", [[a("MIN-2") - 0.1, 0], [a("MIN-2") + 0.4, 0.4], [a("MIN-3") + 0.4, 0.14], [a("REP") - 0.1, 0.14], [a("REP") + 0.2, 0.34], [a("FON-2") + 0.4, 0.46], [a("MAR-1"), 0.3], [a("MAR-2"), 0.5], [a("MAR-5") + 0.6, 0.5], [a("TOM-1") + 0.7, 0]]);
  amb("amb-carre", [[a("TOM-1") - 0.2, 0], [a("TOM-1") + 0.6, 0.42], [a("OBJ-1"), 0.46], [P[0][1] - 0.4, 0.46], [P[0][1], 0]]);
  amb("amb-carre", [[P[1][0] - 0.05, 0], [P[1][0] + 0.3, 0.44], [a("ARM-1"), 0.34], [k.respire + 0.2, 0.2], [a("FRE-1"), 0.3], [a("ESS") + 0.3, 0.36], [a("CUI-1") - 0.05, 0.3], [a("CUI-1") + 0.12, 0]]);
  amb("amb-carre", [[a("SOU-2") - 0.05, 0], [a("SOU-2") + 0.2, 0.36], [z("SOU-5") - 0.1, 0.36], [z("SOU-5") + 0.06, 0]]); amb("amb-carre", [[a("LUI-1") - 0.05, 0], [a("LUI-1") + 0.2, 0.36], [a("CLO-1"), 0.3], [a("CLO-1") + 0.8, 0]]);
  // le vent monte avec les cloches, et s'arrête avec elles
  amb("amb-brume", [[a("CLO-1") - 0.1, 0], [a("CLO-1") + 0.6, 0.36], [a("ENT-1"), 0.54], [k.jai - 0.1, 0.5], [k.frere, 0.34], [k.frere + 0.18, 0]]);
  amb("amb-nuit", [[a("TUE-1") + 0.2, 0], [a("TUE-1") + 1.6, 0.18], [a("TUE-2") + 1, 0.34], [P[1][1] - 0.7, 0.34], [P[1][1], 0]]);

  // ------------------------------------------------------------------ Les deux cloches : exactement celles qu'on voit sonner
  const Q = partition(d); for (const n of Q.maman) COM.S(`bronze-${n.n}` as SonCommun, n.t, 0.5 * n.v, { duck: 0.3 }); for (const n of Q.petite) COM.S(`petite-${n.n}` as SonCommun, n.t, 0.46 * n.v, { duck: 0.3 });
  COM.S("bronze-grave", k.BERC[3], 0.1, { duck: 0.3 }); S("onde-1", k.R1[0] + 0.04, 0.3, { duck: 0.3 });
  const X = duo(d), stop = (t: number, max: number) => Math.min(max, X.t1 + 0.16 - t), N1 = ["sol", "la", "si", "re"], N2 = ["do", "si", "la", "sol"]; // la question et sa suite, emboîtées
  X.maman.forEach((t, i) => { const v = crescendo(d, t); COM.S(`bronze-${N1[i % 4]}` as SonCommun, t, 0.14 + 0.36 * v * v, { duck: 0.25 + 0.2 * v, duree: stop(t, 2.2), fade: 0.12 }); if (i % 4 === 0) COM.S("bronze-grave", t, 0.03 + 0.2 * v * v, { duck: 0.3, duree: stop(t, 2.2), fade: 0.12 }); });
  X.petite.forEach((t, i) => { const v = crescendo(d, t); COM.S(`petite-${N2[i % 4]}` as SonCommun, t, 0.12 + 0.32 * v * v, { duck: 0.25 + 0.2 * v, duree: stop(t, 1.8), fade: 0.12 }); });
  // les ondes se posent ensemble ; puis deux secondes et demie de silence, avec un seul souffle de vent
  COM.S("onde-posee", k.frere + 0.14, 0.4, { duck: 0.3 }); S("souffle", k.frere + 0.75, 0.4, { duck: 0.3 });

  // ------------------------------------------------------------------ Minuit
  S("etoffe-1", a("MIN-1") + 0.5, 0.2); S("voile-2", a("MIN-2") - 0.1, 0.3); S("etoffe-1", k.remise - 0.1, 0.26); S("passage-1", a("MIN-4") - 0.12, 0.12); S("etoffe-1", a("LA") + 0.1, 0.24); S("passage-2", a("REP") - 0.25, 0.3); S("voile-2", a("FON-2") - 0.15, 0.36); S("etoffe-2", a("FON-3") + 0.1, 0.42); S("pas-allee-1", a("FON-3") + 0.62, 0.24); S("pas-allee-2", a("FON-3") + 1.02, 0.3);
  // ------------------------------------------------------------------ La marche
  S("etoffe-1", a("MAR-1") + 0.02, 0.26); S("lampe", prise(d) - 0.14, 0.46); for (let i = 0, t = prise(d) + 0.62; t < a("MAR-2") - 0.05; i++, t += 0.36) S(i % 2 ? "pas-allee-2" : "pas-allee-1", t, 0.36);
  for (const s of ["MAR-2", "MAR-3", "MAR-4", "MAR-5"] as Seg[]) S("voile-1", a(s) - 0.36, 0.34, { duck: 0.3 });
  const marche = (t0: number, t1: number, n: "herbe" | "allee", v: number, p = 0.34) => { for (let i = 0, t = t0; t < t1; i++, t += p) S(`pas-${n}-${i % 2 ? 2 : 1}` as Nom, t, v * (i % 2 ? 0.86 : 1)); };
  marche(a("MAR-2") + 0.08, a("MAR-3") - 0.06, "allee", 0.4); marche(a("MAR-3") + 0.06, a("MAR-3") + 0.7, "herbe", 0.3); S("dort", a("MAR-3") + 0.05, 0.26, { duck: 0.25 }); S("chale", a("MAR-3") + 0.95, 0.44, { duck: 0.25 }); marche(a("MAR-4") + 0.08, a("MAR-5") - 0.06, "allee", 0.4); marche(a("MAR-5") + 0.08, k.jamais - 0.1, "herbe", 0.32); S("voile-2", k.jamais - 0.75, 0.44, { duck: 0.25 });
  // ------------------------------------------------------------------ Le petit carré : un son par objet
  marche(a("TOM-1") + 0.15, a("TOM-1") + 1.4, "herbe", 0.24, 0.48); S("glisse", k.tombe - 0.8, 0.22, { duree: 1.4 }); S("genou", a("TOM-3") + 0.3, 0.42); S("etoffe-1", a("OBJ-1") + 0.12, 0.2); S("tiges", k.fleurs - 0.2, 0.32); S("cuillere", k.cuillere - 0.04, 0.42, { duck: 0.25 }); marche(a("OBJ-4") + 0.1, a("OBJ-5") - 0.1, "herbe", 0.2, 0.5);
  S("glisse", a("OBJ-5") - 0.1, 0.34); S("moufle", k.petites, 0.3); S("moufle", k.moyennes, 0.38); S("moufle", k.grandes, 0.46); S("passage-2", a("OBJ-6") - 0.2, 0.2); S("etoffe-2", a("OBJ-7") + 0.12, 0.4); S("moufle", k.miennes, 0.48, { duck: 0.25 }); S("coeur", k.miennes + 0.5, 0.36, { duck: 0.25 }); S("coeur", k.miennes + 1.3, 0.3, { duck: 0.25 });
  // ------------------------------------------------------------------ La date
  const u = tDoigt(d); S("mousse-1", u(0) - 0.02, 0.5, { duck: 0.25, duree: Math.max(0.4, u(0.43) - u(0) + 0.1) }); S("mousse-2", u(0.46), 0.5, { duck: 0.25 }); S("miettes", u(0.5), 0.3); S("miettes", u(0.85), 0.34); S("coeur", k.mars + 0.45, 0.46, { duck: 0.2 }); S("coeur", k.mars + 1.25, 0.4, { duck: 0.2 }); S("etoffe-1", a("MOU-4") + 0.1, 0.22); S("souffle", a("MOU-5") + 0.2, 0.3, { duree: 3.2, fade: 0.9 });

  // ------------------------------------------------------------------ Chapitre 5 : Armand
  S("porte", P[1][0] - 0.1, 0.4, { duck: 0.25 }); marche(k.pas, a("PAS-2") - 0.05, "herbe", 0.3, 0.52); S("etoffe-1", k.pas + 0.05, 0.24); S("anse", a("PAS-2") - 0.05, 0.3); marche(a("PAS-2") + 0.1, k.vuTombe - 0.1, "herbe", 0.38, 0.52); S("anse", k.vuTombe - 0.35, 0.26); S("lanterne", poseLant(d) - 0.02, 0.5, { duck: 0.25 }); S("etoffe-2", k.baisse - 0.6, 0.38); S("etoffe-1", k.yeux - 0.1, 0.24);
  S("coeur", k.deux + 0.3, 0.32, { duck: 0.25 }); S("coeur", k.respire + 0.5, 0.44, { duck: 0.2 }); S("souffle", k.respire + 0.7, 0.3, { duree: 3.0, fade: 0.9 }); S("etoffe-1", k.frere2 - 0.2, 0.26); S("genou", a("FRE-2") - 0.25, 0.24); S("etoffe-1", a("FRE-4") + 0.1, 0.18); S("onde-2", a("MOI-1") + 0.1, 0.24, { duck: 0.3 }); S("passage-2", a("MOI-2") + 0.3, 0.16); S("etoffe-1", a("DEM") + 0.1, 0.2); S("etoffe-1", a("ESS") + 0.05, 0.18);
  // ------------------------------------------------------------------ La cuisine ; ce qu'elle disait sans le dire
  bref("amb-cuisine", "CUI-1", "SOU-1", 0.5); S("etoffe-1", k.chaque + 0.4, 0.3); S("inspire", k.anniv - 0.35, 0.22, { duree: 0.6 }); S("cuillere", a("CUI-2") + 0.15, 0.34); S("cuillere", k.gateau, 0.28); S("etoffe-1", k.osait + 0.05, 0.24); S("cuillere", k.part - 0.04, 0.4, { duck: 0.25 });
  S("passage-1", a("SOU-2") - 0.12, 0.2); S("moufle", a("SOU-2") + 0.3, 0.36); S("etoffe-1", a("SOU-4") + 0.1, 0.22); S("coeur", k.cent + 0.1, 0.36, { duck: 0.25 }); S("etoffe-1", k.moi - 0.05, 0.28); S("moufle", k.moi + 0.5, 0.3);
  // ------------------------------------------------------------------ Les dimanches de maman, une saison par plan
  bref("amb-printemps", "DIM-1", "DIM-1", 0.56); marche(a("DIM-1") + 0.12, z("DIM-1") - 0.1, "herbe", 0.34, 0.46); S("tiges", a("DIM-1") + 0.5, 0.26); bref("amb-ete", "DIM-2", "DIM-2", 0.5); S("etoffe-1", a("DIM-2") + 0.3, 0.24); S("etoffe-1", a("DIM-2") + 1.0, 0.2); bref("amb-automne", "DIM-3", "DIM-3", 0.56); S("rateau", a("DIM-3") - 0.1, 0.3, { duree: 0.7 }); bref("amb-hiver", "DIM-4", "DIM-4", 0.56); S("moufle", poseHiver(d) - 0.03, 0.5, { duck: 0.25 }); S("pas-neige", a("DIM-4") + 0.1, 0.26);
  S("etoffe-1", a("LUI-1") + 0.1, 0.22); S("coeur", k.toi, 0.3, { duck: 0.25 });
  // ------------------------------------------------------------------ Entre les deux cloches
  S("etoffe-2", a("CLO-1") - 0.05, 0.28); for (const s of ["CLO-2", "CLO-3"] as Seg[]) S("passage-1", a(s) - 0.15, 0.22); S("onde-1", a("CLO-4") - 0.05, 0.36, { duck: 0.3 }); S("onde-2", a("CLO-4") + 1.2, 0.36, { duck: 0.3 }); marche(a("CLO-4") + 0.3, k.entre + 0.2, "herbe", 0.24, 0.42); S("onde-1", a("ENT-2") - 0.2, 0.34, { duck: 0.3 }); S("inspire", k.souffle - 0.4, 0.5, { duck: 0.2 }); for (let i = 0, t = a("ENT-3") + 0.4; t < k.jai - 0.3; i++, t += 0.86) S("coeur", t, 0.3 + 0.05 * i, { duck: 0.25 }); S("onde-2", a("ENT-3") + 1.0, 0.36, { duck: 0.3 });
  void H; void entreP; return valides(c.sons);
}
