/**
 * Bruitages du lieu « promenade » : ambiances limitées à ses trois passages (avec fondus), puis chaque geste, calé sur les mots de `coupe.ts`. Aucun mot. La musique est posée au
 * mixage : jamais ici. Les trois coups de lampe (`lampe-1/2/3`) suivent `troisCoups` : un toutes les 0,62 s.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { D_COUPS } from "../../commun";
import { bornes } from "../../temps";
import { K, deb, type Seg } from "./coupe";
import { clics } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-promenade/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P = [bornes(d, "ouverture"), bornes(d, "regle"), bornes(d, "table"), bornes(d, "fete")] as const, [O, V, B, F] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  // ------------------------------------------------------------------ Ouverture : le choc à 0,0 s, puis tout se fige
  amb("amb-fige", [[0, 0.5], [a("OUV-3"), 0.32], [a("OUV-7"), 0.62], [a("OUV-8"), 0.4], [a("OUV-10"), 0.6], [k.titre + 1.5, 0.66], [O[1] - 0.6, 0.4], [O[1], 0]]);
  amb("amb-cris", [[0, 0.5], [1.4, 0.3], [a("OUV-3") - 0.05, 0.3], [a("OUV-3") + 0.1, 0.72], [a("OUV-4"), 0.3], [a("OUV-6"), 0.14], [a("OUV-7"), 0.05], [a("OUV-8"), 0.34], [a("OUV-9"), 0.26], [k.jamais, 0.12], [a("OUV-11"), 0.08], [k.titre, 0]]);
  S("grondement", 0, 0.62, { duck: 0.15 }); S("cri", 0.02, 0.42, { duck: 0.2 }); S("gel", 0.62, 0.4, { duck: 0.2 }); S("perles", 0.9, 0.34, { duck: 0.2 });
  S("souffle", a("OUV-2") - 0.12, 0.4); S("souffle-2", a("OUV-3") - 0.1, 0.46); S("cri-2", a("OUV-3") + 0.05, 0.44, { duck: 0.25 }); S("cri", a("OUV-3") + 0.75, 0.34, { duck: 0.25 });
  S("non", k.casse - 0.15, 0.4); S("poches", k.vole - 0.3, 0.46); S("souffle", a("OUV-6") - 0.05, 0.22);
  (["lampe-1", "lampe-2", "lampe-3"] as const).forEach((n, i) => S(n, k.derriere - 0.02 + (i * D_COUPS) / 3, 0.44 - 0.07 * i, { duck: 0.15 }));
  S("souffle-2", a("OUV-8") - 0.1, 0.34); S("perles", a("OUV-9") + 0.1, 0.26); S("silence", a("OUV-10") - 0.03, 0.56, { duck: 0.15 }); S("perles", a("OUV-11") + 0.2, 0.3); S("monte", a("OUV-11") + 0.25, 0.5, { duck: 0.25 });
  // ------------------------------------------------------------------ La ville
  amb("amb-ville", [[V[0] - 0.05, 0], [V[0] + 0.35, 0.66], [a("GLA-2"), 0.52], [a("ECO-1") - 0.1, 0.5], [a("ECO-1") + 0.25, 0.12], [a("RUE-1") - 0.1, 0.12], [a("RUE-1") + 0.3, 0.2], [a("RET-1") - 0.1, 0.24], [a("RET-1") + 0.25, 0.56], [V[1] - 0.25, 0.5], [V[1], 0]]);
  S("brise", V[0], 0.4); S("mouette", V[0] + 0.45, 0.34); S("bois", a("VIL-2") + 0.05, 0.4); S("bois", a("VIL-3") + 0.06, 0.34); S("chien", a("VIL-4") + 0.12, 0.44); S("chien", k.museau - 0.45, 0.24);
  S("chat", a("VIL-5") + 0.74, 0.46, { duck: 0.2 }); S("arrosoir", a("MAI-1") + 0.05, 0.4, { duree: 1.7 }); S("souffle", a("MAI-1") + 0.75, 0.34); S("souffle", a("MAI-1") + 1.7, 0.36); S("silence", a("MAI-1") + 3.0, 0.4, { duck: 0.2 }); S("mouette-2", a("MAI-1") + 4.7, 0.16);
  S("couverts", a("GLA-1") + 0.35, 0.22, { duree: 0.9 }); S("souffle-2", k.tend - 0.3, 0.26); S("boule", k.dessus - 0.02, 0.48, { duck: 0.2 }); S("attrape", k.epaule + 0.12, 0.52, { duck: 0.2 });
  amb("amb-classe", [[a("ECO-1") - 0.05, 0], [a("ECO-1") + 0.2, 0.6], [a("ECO-3"), 0.46], [a("RUE-1") - 0.1, 0.3], [a("RUE-1") + 0.1, 0]]);
  S("craie", a("ECO-1") + 0.35, 0.44, { duck: 0.25 }); S("bois", a("ECO-2") + 0.3, 0.18); S("ailes", a("ECO-3") + 0.1, 0.44); S("mouette", a("ECO-3") + 0.4, 0.3);
  amb("amb-rue", [[a("RUE-1") - 0.08, 0], [a("RUE-1") + 0.3, 0.56], [a("RUE-3"), 0.6], [a("RET-1") - 0.1, 0.4], [a("RET-1") + 0.15, 0]]);
  for (let i = 0, t = a("RUE-1") + 0.18; t < a("RET-1") - 0.15; i++, t += PAS) S(i % 2 ? "troupe-2" : "troupe-1", t, t > a("RUE-2") && t < a("RUE-3") ? 0.5 : 0.36, { duck: 0.4 }); // du même pas que les marcheurs
  S("souffle", a("RUE-2") - 0.1, 0.4); S("salut", k.bonne - 0.35, 0.42); S("salut", k.bonne + 0.5, 0.26);
  clics(d).forEach((t, i) => { S("deplie", t - 0.16, 0.24); S((["clic-1", "clic-2", "clic-3", "clic-2", "clic-3"] as const)[i], t, 0.5, { duck: 0.2 }); });
  S("souffle-2", a("RET-2") - 0.06, 0.28); for (let i = 0; i < 3; i++) S("attrape", a("RET-2") + 0.25 + i * 0.42, 0.16); S("deplie", a("RET-3") + 0.05, 0.3); S("doigt", k.pas - 0.02, 0.5, { duck: 0.2 }); S("panneau", a("RET-4") + 0.03, 0.5, { duck: 0.25 }); S("silence", k.interdit, 0.34);
  // ------------------------------------------------------------------ Le banc vide, la table du soir
  amb("amb-mer", [[B[0] - 0.05, 0], [B[0] + 0.3, 0.6], [a("TAB-1") - 0.1, 0.52], [a("TAB-1") + 0.2, 0.18], [a("TAB-4"), 0.22], [a("TAB-5"), 0.3], [B[1] - 0.5, 0.26], [B[1], 0]]);
  S("brise", B[0] + 0.1, 0.38); S("mouette-2", k.rend - 0.2, 0.2);
  amb("amb-table", [[a("TAB-1") - 0.08, 0], [a("TAB-1") + 0.2, 0.62], [a("TAB-3"), 0.5], [k.quoi - 0.1, 0.36], [k.quoi + 0.22, 0]]);
  S("couverts", a("TAB-1") + 0.1, 0.32); for (let i = 0; i < 6; i++) S("plat", a("TAB-1") + 0.1 + i * 0.62, 0.3 - 0.02 * i); S("couverts", a("TAB-2") + 0.3, 0.26); S("arret", k.quoi + 0.18, 0.5, { duck: 0.15 });
  S("souffle", a("TAB-4") - 0.05, 0.24); S("bois", a("TAB-4") + 0.6, 0.16); S("ombre", a("TAB-5") - 0.2, 0.56, { duck: 0.25 });
  // ------------------------------------------------------------------ La fête de la mer
  amb("amb-fete", [[F[0] - 0.05, 0], [F[0] + 0.25, 0.66], [a("FET-4") - 0.05, 0.62], [a("FET-4") + 0.2, 0.14], [a("FET-5") - 0.05, 0.14], [a("FET-5") + 0.15, 0.5], [a("FET-6"), 0.34], [F[1] - 0.5, 0.16], [F[1], 0]]);
  amb("amb-rochers", [[a("FET-4") - 0.05, 0], [a("FET-4") + 0.2, 0.7], [a("FET-5") - 0.1, 0.6], [a("FET-5") + 0.2, 0.12], [F[1], 0]]);
  for (let i = 0, t = Math.ceil(F[0] * 2) / 2; t < a("FET-4") - 0.2; i++, t += 0.5) { const v = t < a("FET-2") ? 0.46 : t < a("FET-3") ? 0.26 : 0.16; S(i % 2 ? "cymbale" : "tambour", t, i % 2 ? v * 0.6 : v); }
  S("pouet", F[0] + 0.55, 0.34); S("pouet", k.fete + 0.1, 0.26); S("souffle", a("FET-2") - 0.1, 0.34); for (let i = 0; i < 4; i++) S("lampion", a("FET-3") + 0.08 + i * 0.36, 0.26);
  S("tambour", a("FET-5") + 0.2, 0.12); S("tambour", a("FET-5") + 1.2, 0.09); S("serre", k.serrais - 0.05, 0.46, { duck: 0.2 }); S("silence", k.poche - 0.1, 0.3, { duck: 0.2 });
  return valides(c.sons);
}
/** Un pas des marcheurs (deux par foulée) : demi-foulée de 0,86 u à 1,15 u/s. */
const PAS = 0.86 / 1.15;
