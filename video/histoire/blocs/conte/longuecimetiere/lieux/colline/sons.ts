/**
 * Bruitages du lieu « colline » : ambiances limitées à l'ouverture et au chapitre 1 (avec fondus), les cloches aux instants mêmes où elles se balancent (`quiSonne`), puis chaque geste, calé sur
 * les mots de `coupe.ts`. Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { communs, type SonCommun } from "../../sons-communs";
import { bornes } from "../../temps";
import { COUPE, K, deb, finDe, type Seg } from "./coupe";
import { essaiT, tLucien, tRecul } from "./jeu";
import { quiSonne } from "./lieu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuecimetiere-colline/${n}.wav`;
/** La note de chaque cloche. */
const NOTE: Record<string, SonCommun> = { maman: "bronze-sol", b: "bronze-la", boulanger: "bronze-clair", "madame-rose": "bronze-si", a: "bronze-grave", mari: "bronze-re", u1039: "bronze-do" };

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P = [bornes(d, "ouverture"), bornes(d, "regle"), bornes(d, "refus"), bornes(d, "banc"), bornes(d, "main")] as const, O = P[0], fin = P[4][1], C1 = P[1][0], COM = communs(c, [[O[0], O[1]], [C1, fin]]);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = ([[O[0], O[1]], [C1, fin]] as const).find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Une ambiance sur [t0, t1], fondus courts. */
  const nappe = (n: Nom, t0: number, t1: number, v: number, e = 0.18, s = 0.18) => amb(n, [[t0 - 0.06, 0], [t0 + e, v], [t1 - s, v], [t1 + 0.02, 0]]);

  // ------------------------------------------------------------------ Les cloches : plan par plan, exactement celles qu'on voit sonner
  const FORT: Partial<Record<Seg, number>> = { "OUV-1": 0.4, "OUV-3": 0.3, "OUV-5": 0.56, "OUV-6": 0.3, "OUV-7": 0.2, "OUV-8": 0.18, "OUV-9": 0.42, "COL-5": 0.56, "ATT-1": 0.32, "ATT-2": 0.24, "ATT-3": 0.14, "ATT-4": 0.16, "CHE-1": 0.28, "LUC-1": 0.3, "BAN-1": 0.3, "BAN-2": 0.2, "BAN-3": 0.24, "BAN-4": 0.52, "BAN-5": 0.24, "BAN-6": 0.2, "BAN-7": 0.4, "MAI-2": 0.36, "MAI-3": 0.42 };
  for (const [s] of COUPE) {
    const b = deb(d, s), e = finDe(d, s), q = quiSonne(d, b + 0.02, s); if (!q) continue; const id = typeof q.id === "string" ? q.id : q.id.id, p = q.o.p ?? 0.8;
    for (let i = 0, t = q.t0; i < 400 && t < Math.min(e, q.t1 - 0.02); i++, t = q.t0 + i * p) { if (t < b - 1e-3) continue; COM.S(NOTE[id], t, FORT[s] ?? 0.42, { duck: 0.3, duree: q.o.net ? Math.min(2.4, q.t1 + 0.16 - t) : 2.4, fade: q.o.net ? 0.14 : 0.6 }); }
  }
  // la cloche affolée s'entend aussi depuis l'allée et le fournil ; celle de Lucien depuis le bas de la colline
  for (let t = a("BOU-3") + 0.02; t < a("BOU-6") - 0.05; t += 0.34) COM.S("bronze-clair", t, t < a("BOU-4") ? 0.24 : 0.12, { duck: 0.3, duree: 0.9, fade: 0.3 });
  for (let t = a("COC-2") + 0.1; t < a("COC-3") - 0.05; t += 0.62) COM.S("bronze-si", t, t > k.pretee - 0.15 ? 0.34 : 0.14, { duck: 0.3, duree: 1.2, fade: 0.4 });
  for (let t = a("LUC-2") + 0.2; t < a("LUC-4") - 0.3; t += 1.05) COM.S("bronze-grave", t, 0.12, { duck: 0.3, duree: 2.0, fade: 0.6 });

  // ------------------------------------------------------------------ Ouverture : la terre recrache les fleurs
  amb("amb-orage", [[0, 0.5], [a("OUV-5"), 0.5], [a("OUV-6"), 0.42], [a("OUV-9"), 0.5], [O[1] - 0.7, 0.4], [O[1], 0]]);
  amb("amb-foule", [[0, 0.2], [a("OUV-3") - 0.05, 0.2], [a("OUV-3") + 0.1, 0.56], [a("OUV-5"), 0.3], [a("OUV-7"), 0.14], [a("OUV-8"), 0.36], [a("OUV-9"), 0.1], [a("OUV-9") + 1, 0]]);
  COM.S("terre-crache", 0, 0.62, { duck: 0.12 }); COM.S("terre-monte", 0, 0.5, { duck: 0.2, duree: 1.7, fade: 0.5 }); COM.S("flouf", 0.1, 0.56, { duck: 0.2 }); S("mottes", 0.7, 0.42);
  S("souffle", a("OUV-2") - 0.1, 0.3); COM.S("flouf", a("OUV-2") + 0.05, 0.3); S("bouquet", a("OUV-2") + 0.3, 0.3);
  S("hoquet", tRecul(d) - 0.22, 0.5, { duck: 0.2 }); S("recul", tRecul(d), 0.6, { duck: 0.2 }); S("souffle-2", a("OUV-4") - 0.1, 0.26);
  S("onde", a("OUV-5") + 0.05, 0.4, { duck: 0.25 }); S("casquette", k.enleve - 0.2, 0.46); S("casquette", k.casquette, 0.3); S("mottes", a("OUV-6") + 0.3, 0.14);
  S("souffle", a("OUV-8") - 0.06, 0.2); S("onde", a("OUV-9") + 0.1, 0.34); S("leve", a("OUV-9") + 0.5, 0.42, { duck: 0.25 });

  // ------------------------------------------------------------------ La règle
  amb("amb-dore", [[C1 - 0.05, 0], [C1 + 0.3, 0.56], [a("ATT-1"), 0.46], [a("CHE-1"), 0.44], [a("BOU-2"), 0.4], [a("BOU-2") + 0.3, 0.14], [a("BOU-3"), 0]]);
  S("souffle-2", C1 + 0.1, 0.4); S("souffle-2", C1 + 1.5, 0.28); S("piou", C1 + 2.4, 0.16); S("souffle", a("COL-2") - 0.05, 0.22);
  for (let i = 0; i < 3; i++) S("pelletee", a("COL-3") + 0.1 + i * 1.05, 0.44 - 0.06 * i);
  S("aile", k.tait - 0.62, 0.34); S("piou", k.tait + 0.3, 0.4); S("piou", k.tait + 1.15, 0.26); S("piou", k.sonne - 0.12, 0.34); S("aile", k.sonne - 0.06, 0.48); S("onde", k.sonne + 0.05, 0.36);
  COM.S("terre-monte", k.terre - 0.3, 0.6, { duck: 0.2 }); S("mottes", k.terre + 0.5, 0.36); COM.S("terre-monte", a("ATT-1") + 0.3, 0.24, { duree: 2.2 });
  S("croc", k.attendre + 0.12, 0.46, { duck: 0.2 }); S("croc", k.attendre + 0.92, 0.28); S("mache", k.attendre + 0.5, 0.2); S("casquette", k.cest + 0.1, 0.24); S("croc", k.vieux + 0.1, 0.4, { duck: 0.2 }); S("mache", k.vieux + 0.6, 0.16);
  S("souffle", a("ATT-4") - 0.06, 0.12); S("mottes", a("ATT-4") + 2.7, 0.14);
  S("souffle-2", a("CHE-1") - 0.1, 0.26); S("sabot", a("CHE-1") + 0.35, 0.3); S("papier", a("CHE-1") + 0.75, 0.3); S("bouquet", a("CHE-1") + 0.2, 0.22);

  // ------------------------------------------------------------------ Premier refus : le boulanger
  S("souffle", a("BOU-1") - 0.06, 0.24); S("defile", a("BOU-2"), 0.46, { duck: 0.25 }); nappe("amb-nuit", a("BOU-3"), a("BOU-4"), 0.5, 0.1, 0.08); S("recul", a("BOU-3") + 0.06, 0.24); S("casquette", a("BOU-3") + 0.5, 0.26);
  nappe("amb-fournil", a("BOU-4"), a("BOU-6"), 0.54, 0.1, 0.08); S("fouille", a("BOU-4") + 0.02, 0.56, { duck: 0.25 }); S("papier", k.brioche - 0.05, 0.2);
  S("souffle", a("BOU-5") + 0.02, 0.26); S("sabot", k.sabot - 0.28, 0.42, { duck: 0.2 }); S("papier", k.sabot - 0.02, 0.5, { duck: 0.2 });
  amb("amb-dore", [[a("BOU-6") - 0.06, 0], [a("BOU-6") + 0.12, 0.34], [a("COC-2") - 0.1, 0.4], [a("COC-2") + 0.05, 0]]); S("brioche", a("BOU-6") + 0.48, 0.52, { duck: 0.2 }); S("mache", a("BOU-6") + 0.72, 0.2, { duree: 0.6 }); S("silence", k.rien + 0.02, 0.42, { duck: 0.2 }); S("piou", k.rien + 0.32, 0.22);

  // ------------------------------------------------------------------ Deuxième refus : la cocotte
  { const q = quiSonne(d, a("COC-1") + 0.1, "COC-1")!, p = q.o.p ?? 0.62; for (let i = 0, t = q.t0; t < k.arretee - 0.32; i++, t = q.t0 + i * p) if (t > a("COC-1") - 0.02 && !(t > a("COC-2") - 0.05 && t < a("COC-3"))) S("couvercle", t, t < a("COC-2") ? 0.4 : 0.26, { duck: 0.3 }); }
  S("souffle", a("COC-1") - 0.06, 0.24); S("bouquet", k.cocotte - 0.18, 0.34); nappe("amb-cuisine", a("COC-2"), a("COC-3"), 0.56, 0.08, 0.08); S("louche", a("COC-2") + 0.04, 0.34, { duree: k.pretee - a("COC-2") + 0.1 }); S("hoquet", k.pretee - 0.05, 0.28, { duck: 0.2 });
  amb("amb-dore", [[a("COC-3") - 0.06, 0], [a("COC-3") + 0.12, 0.4], [a("LUC-1") - 0.1, 0.42], [a("LUC-1") + 0.1, 0]]); for (let i = 0; i < 4; i++) S(i % 2 ? "pas-2" : "pas-1", a("COC-3") + 0.12 + i * 0.26, 0.3); S("pose", k.pose + 0.02, 0.56, { duck: 0.2 });
  S("souffle", k.arretee - 0.34, 0.26); S("clac", k.arretee - 0.01, 0.62, { duck: 0.12 }); S("silence", k.arretee + 0.05, 0.36, { duck: 0.2 }); S("souffle-2", k.arretee + 0.5, 0.2);

  // ------------------------------------------------------------------ Troisième refus : le frère
  amb("amb-hiver", [[a("LUC-1") - 0.06, 0], [a("LUC-1") + 0.25, 0.44], [a("LUC-3") - 0.05, 0.4], [a("LUC-3") + 0.08, 0.1], [a("LUC-4") - 0.05, 0.12], [a("LUC-4") + 0.15, 0.36], [a("BAN-1") - 0.1, 0.3], [a("BAN-1") + 0.08, 0]]);
  S("souffle-2", a("LUC-1") - 0.08, 0.26); S("casquette", a("LUC-2") + 0.1, 0.22); S("hum", k.pardon - 0.04, 0.5, { duck: 0.2 });
  const [e1, e2] = essaiT(d); nappe("amb-pluie", a("LUC-3"), e1, 0.58, 0.05, 0.06); nappe("amb-printemps", e1, e2, 0.4, 0.05, 0.06); nappe("amb-nuit", e2, a("LUC-4"), 0.54, 0.05, 0.06); S("saison", e1 - 0.22, 0.24); S("saison", e2 - 0.22, 0.24);
  for (let i = 0, t = a("LUC-3") + 0.1; t < a("LUC-4") - 0.05; i++, t += 0.4) S(i % 2 ? "pas-2" : "pas-1", t, 0.36); S("pierre", k.colline + 0.18, 0.52, { duck: 0.2 }); S("silence", tLucien(d), 0.4, { duck: 0.2 });

  // ------------------------------------------------------------------ La dame du banc
  amb("amb-dore", [[a("BAN-1") - 0.06, 0], [a("BAN-1") + 0.2, 0.5], [a("BAN-2") - 0.05, 0.5], [a("BAN-2") + 0.08, 0]]); S("souffle-2", a("BAN-1") - 0.05, 0.2);
  nappe("amb-hiver", a("BAN-2"), k.an - 0.12, 0.56, 0.08, 0.08); nappe("amb-printemps", k.an - 0.12, a("BAN-3"), 0.5, 0.08, 0.08); for (const t of [a("BAN-2"), k.an - 0.12, k.jours - 0.5, a("BAN-3")]) { S("saison", t - 0.25, 0.34); S("page", t + 0.12, 0.38); }
  amb("amb-dore", [[a("BAN-3") - 0.06, 0], [a("BAN-3") + 0.12, 0.44], [a("BAN-5") - 0.05, 0.44], [a("BAN-5") + 0.06, 0.1], [a("BAN-7") - 0.05, 0.1], [a("BAN-7") + 0.1, 0.44], [a("MAI-1"), 0.5], [a("MAI-3"), 0.46], [fin - 0.9, 0.5], [fin, 0]]);
  S("casquette", k.asseoir + 0.2, 0.28); S("page", k.asseoir + 0.75, 0.24); S("onde", k.sonne2 - 0.05, 0.34); nappe("amb-printemps", a("BAN-5"), a("BAN-7"), 0.44, 0.08, 0.08);
  S("bouquet", a("BAN-5") + 0.08, 0.42); S("mimi", k.essaye - 0.02, 0.28, { duree: Math.max(0.5, a("BAN-6") - k.essaye), duck: 0.2 }); S("plouf", a("BAN-6") + 0.12, 0.5, { duck: 0.2 }); S("danse", a("BAN-7") + 0.06, 0.5, { duck: 0.2 }); S("souffle", a("BAN-7") - 0.05, 0.24);

  // ------------------------------------------------------------------ La règle : jamais avec la main
  S("pierre", k.regle - 0.02, 0.4); S("souffle", a("MAI-2") + 0.15, 0.2); S("doigts", k.avecMain - 0.04, 0.5, { duck: 0.2 }); S("casquette", k.avecMain - 0.12, 0.24); S("onde", a("MAI-3") + 0.3, 0.4); S("souffle-2", a("MAI-3") + 1.2, 0.34); S("piou", fin - 1.6, 0.14);
  return valides(c.sons);
}
