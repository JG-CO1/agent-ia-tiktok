/**
 * Bruitages du lieu « dune » : ambiances limitées à ses trois passages (avec fondus), puis chaque geste, calé sur les mots de `coupe.ts` et sur les
 * instants du jeu (lampes, demi-tour, vague arrêtée, marches, course, bond, eau, hivers, tasses). Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { t as mot } from "../../temps";
import { K, deb, fin, type Seg } from "./coupe";
import { gorgee, lacheA, pasA } from "./jeu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuemer-dune/${n}.wav`, PAS_COUP = 0.62; // le rythme du signal (`troisCoups`)

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s);
  const P: Array<[number, number]> = [[a("FLA-1"), mot(d, 6, 0)], [a("AUB-1"), mot(d, 6, 178)], [a("TAS-1"), fin(d, "FIN-1")]], [M, A, N] = P;
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + 0.2 - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Une ambiance qui commence et finit sur une coupe (fondus très courts). */
  const scene = (n: Nom, x: number, y: number, v: number, v2 = v) => amb(n, [[x - 0.05, 0], [x + 0.1, v], [y - 0.06, v2], [y + 0.08, 0]]);
  const pas = (g: "sable" | "bois" | "course", t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(`${g}-${1 + (i % 2)}` as Nom, t0 + i * dt, v - 0.01 * i); };
  const trois = (T: number, v: number, dt = PAS_COUP) => { for (let i = 0; i < 3; i++) S(`clic-${i + 1}` as Nom, T + i * dt, v, { duck: 0.25 }); };
  // ------------------------------------------------------------------ Il se retourne
  const stop = k.coup;
  amb("amb-fete", [[M[0] - 0.05, 0], [M[0] + 0.3, 0.52], [a("TOUR"), 0.5], [k.mer, 0.42], [stop - 0.1, 0.5], [stop + 0.03, 0]]);
  trois(k.flaque + 0.1, 0.4, 0.55); S("main", k.main - 0.45, 0.4, { duck: 0.25 }); S("souffle", k.vasy + 0.5, 0.34, { duck: 0.25 });
  S("tourne", a("TOUR") + 0.35, 0.5, { duck: 0.25 }); S("leve", stop - 5.2, 0.6, { duck: 0.3, duree: 5.22, fade: 0.03 }); S("cris", k.gens - 0.2, 0.5, { duck: 0.35 }); S("cris", k.gens + 1.3, 0.3, { duck: 0.35 });
  S("lache", lacheA(d) - 0.02, 0.44, { duck: 0.25 }); ([0.44, 0.5, 0.56, 0.63] as const).forEach((x, i) => S(`cornet-${i + 1}` as Nom, lacheA(d) + x + 0.1 * i, 0.46 - 0.04 * i, { duck: 0.22 }));
  S("arret", stop - 0.5, 0.6, { duck: 0.15 }); S("vide", stop + 0.02, 0.5, { duck: 0.2 });
  amb("amb-fige", [[stop + 0.4, 0], [k.bruit + 0.6, 0.14], [a("ARR-2"), 0.3], [a("ARR-3"), 0.46], [a("VIE-2"), 0.4], [a("DUN-2"), 0.3], [a("PLA-1"), 0.16], [a("PLA-1") + 0.4, 0]]);
  S("cristal-1", a("ARR-2") + 0.8, 0.24); S("cristal-2", a("ARR-3") + 0.1, 0.32, { duck: 0.25 }); S("cristal-3", a("ARR-3") + 1.0, 0.22); S("souffle-2", a("VIE-1") + 0.2, 0.4, { duck: 0.25 }); S("revele", k.vu + 0.05, 0.5, { duck: 0.22 }); S("rafale", a("DUN-1") + 0.1, 0.3, { duck: 0.25 });
  // ------------------------------------------------------------------ La cabane, morceau par morceau
  amb("amb-dune", [[a("DUN-1"), 0], [a("DUN-2") + 0.3, 0.44], [a("OEI-1") - 0.06, 0.44], [a("OEI-1") + 0.06, 0]]); S("planche", k.planche - 0.25, 0.44, { duck: 0.25 }); S("note", k.oeil - 0.05, 0.44, { duck: 0.22 });
  scene("amb-soir", a("OEI-1"), a("FEN-1"), 0.5); S("clapot", a("OEI-1") + 0.05, 0.36); S("mouette", a("OEI-1") + 0.3, 0.3);
  amb("amb-dune", [[a("FEN-1") - 0.05, 0], [a("FEN-1") + 0.1, 0.44], [a("LEV-1") - 0.06, 0.4], [a("LEV-1") + 0.06, 0]]); S("balance", k.lampe - 0.3, 0.42, { duck: 0.22 }); S("retient", a("HOM-1") + 0.35, 0.32); S("balance", k.tient - 0.1, 0.26);
  // ------------------------------------------------------------------ Trois coups, dans l'autre sens
  amb("amb-fige", [[a("LEV-1") - 0.05, 0], [a("LEV-1") + 0.08, 0.36], [a("HAU-1") - 0.06, 0.3], [a("HAU-1") + 0.06, 0]]);
  S("laine", k.leve - 0.3, 0.34); for (const x of [0.42, 0.86, 1.2]) S("tape", a("LEV-2") + x - 0.01, 0.44, { duck: 0.22 }); S("gresille", a("LEV-2") + 1.18, 0.3); [k.un, k.deux, k.trois].forEach((t, i) => S(`clic-${i + 1}` as Nom, t, 0.52, { duck: 0.18 })); S("souffle", k.attends + 0.1, 0.3);
  amb("amb-dune", [[a("HAU-1") - 0.05, 0], [a("HAU-1") + 0.1, 0.42], [a("PAP-1") - 0.06, 0.42], [a("PAP-1") + 0.06, 0]]); S("balance", a("HAU-1") + 0.1, 0.3); S("retient", k.bouge - 0.3, 0.4, { duck: 0.22 });
  const so = a("SOR-1"); S("porte", so - 0.1, 0.42, { duck: 0.22 }); S("bois-1", so + 0.27, 0.42); S("bois-2", so + 0.61, 0.46); S("bois-1", so + 0.93, 0.44); S("sable-1", so + 1.27, 0.44); S("sable-2", so + 1.57, 0.4); S("balance", so + 0.8, 0.28); S("rafale", a("SOR-2") + 0.4, 0.24);
  amb("amb-fige", [[a("PAP-1") - 0.05, 0], [a("PAP-1") + 0.06, 0.34], [a("COU-1"), 0.3], [a("COU-1") + 0.4, 0]]); S("souffle", k.papa - 0.08, 0.36, { duck: 0.25 });
  // ------------------------------------------------------------------ La course, le bond
  amb("amb-dune", [[a("COU-1"), 0], [a("COU-1") + 0.3, 0.4], [a("BON-2") - 0.06, 0.44], [a("BON-2") + 0.05, 0]]); pas("course", a("COU-1") + 0.02, 14, 0.2, 0.5); S("souffle", a("COU-1") + 0.5, 0.3); S("souffle-2", a("COU-2") + 0.6, 0.32); S("souffle", a("COU-3") + 0.3, 0.34);
  S("bond", k.attrape - 0.66, 0.5, { duck: 0.2 }); S("epaule", k.attrape - 0.12, 0.5, { duck: 0.2 }); S("rire", k.attrape + 0.05, 0.46, { duck: 0.25 }); S("chaud", k.attrape - 0.1, 0.44, { duck: 0.25 });
  scene("amb-soir", a("BON-2"), a("BON-3"), 0.52); S("mouette", a("BON-2") + 0.2, 0.32); S("aile", a("BON-2") + 0.5, 0.26); S("rire-papa", a("BON-2") + 0.7, 0.34);
  scene("amb-dune", a("BON-3"), a("REC-1"), 0.4); S("laine", a("BON-3") + 0.1, 0.34); S("epaule", a("BON-3") + 0.24, 0.42); S("rire", k.nous * 0 + a("BON-3") + 1.75, 0.34, { duck: 0.25, duree: 0.85 });
  // ------------------------------------------------------------------ Papa raconte : l'autre côté de la dune
  scene("amb-cabane", a("REC-1"), a("REC-2"), 0.5); S("rafale", k.tempete - 0.5, 0.36);
  amb("amb-tempete", [[a("REC-2") - 0.05, 0], [a("REC-2") + 0.1, 0.56], [a("REC-5"), 0.46], [a("REC-7") - 0.06, 0.5], [a("REC-7") + 0.08, 0]]); S("craque", k.casse - 0.5, 0.56, { duck: 0.2 }); S("vague-1", a("REC-2") + 1.0, 0.44, { duck: 0.25 }); S("tonne", a("REC-3") - 0.1, 0.34); S("souffle-2", k.vivant - 0.3, 0.36, { duck: 0.25 });
  S("rafale-2", a("REC-4") + 0.2, 0.36); S("vague-2", a("REC-5") + 0.1, 0.44, { duck: 0.25 }); S("vague-1", k.tourner - 0.1, 0.5, { duck: 0.22 }); pas("sable", k.tourner - 0.1, 4, 0.24, 0.3); pas("sable", a("REC-6") + 0.02, 4, 0.31, 0.44);
  scene("amb-cabane", a("REC-7"), a("EAU-1"), 0.5); S("epaule", k.nous - 0.02, 0.5, { duck: 0.18 }); S("chaud", k.nous - 0.2, 0.34, { duck: 0.25, duree: 1.3 });
  // ------------------------------------------------------------------ L'eau
  scene("amb-haut", a("EAU-1"), a("EAU-5"), 0.5); S("balance", a("EAU-1") + 0.5, 0.28); S("rafale", a("EAU-2") + 0.1, 0.32); S("sable-1", k.essaye + 0.06, 0.46, { duck: 0.22 }); S("marche-1", k.essaye + 0.1, 0.34, { duck: 0.25 });
  pasA(d).forEach((t, i) => { S(i % 2 ? "sable-2" : "sable-1", t + 0.4, 0.4, { duck: 0.22 }); S(`marche-${i + 1}` as Nom, t + 0.12, 0.54, { duck: 0.2 }); });
  scene("amb-soir", a("EAU-5"), a("EAU-6"), 0.42); S("touche", a("EAU-5") + 0.2, 0.46, { duck: 0.22 }); S("retient", k.versNous - 0.2, 0.34);
  amb("amb-haut", [[a("EAU-6") - 0.05, 0], [a("EAU-6") + 0.1, 0.5], [a("HIV-1") - 0.05, 0.44], [a("HIV-1") + 0.08, 0]]); pas("sable", a("EAU-6") + 0.45, 3, 0.4, 0.38); S("reflux", a("EAU-6") + 0.4, 0.5, { duck: 0.22 });
  // ------------------------------------------------------------------ Sept hivers, la lampe
  scene("amb-cabane", a("HIV-1"), a("HIV-2"), 0.36); const h0 = a("HIV-1"), dh = (fin(d, "HIV-1") - h0 - 0.1) / 7; for (let i = 0; i < 7; i++) S(`hiver-${i + 1}` as Nom, h0 + i * dh - 0.02, 0.44, { duck: 0.28 });
  amb("amb-haut", [[a("HIV-2") - 0.05, 0], [a("HIV-2") + 0.08, 0.46], [a("CRE-2"), 0.52], [a("LAM-1"), 0.44], [a("LAM-2") - 0.05, 0.4], [a("LAM-2") + 0.08, 0]]); S("rafale", a("HIV-2") + 0.0, 0.3); S("appel", k.criait - 0.1, 0.4, { duck: 0.3, duree: 1.0 });
  S("vague-1", a("CRE-2") + 0.05, 0.5, { duck: 0.3 }); S("vague-2", a("CRE-2") + 1.1, 0.46, { duck: 0.3 }); S("appel-loin", a("CRE-2") + 0.5, 0.2, { duck: 0.3 });
  trois(k.allumait, 0.5); S("balance", a("LAM-1") + 0.5, 0.26); amb("amb-dune", [[a("LAM-2") - 0.05, 0], [a("LAM-2") + 0.1, 0.42], [M[1] - 0.3, 0.36], [M[1], 0]]); S("souffle-2", k.retourne - 0.6, 0.34, { duck: 0.25 }); S("chaud", k.retourne - 0.1, 0.36, { duck: 0.28 });
  // ------------------------------------------------------------------ Le lendemain matin
  amb("amb-matin", [[A[0] - 0.05, 0], [A[0] + 0.25, 0.52], [A[1] - 0.3, 0.46], [A[1], 0]]); S("aube", A[0] + 0.05, 0.46, { duck: 0.25 }); S("oiseaux", A[0] + 0.3, 0.26); S("foule", a("AUB-2") + 0.15, 0.4, { duck: 0.28 }); S("rire", a("AUB-3") + 0.55, 0.28); S("chaud", k.soleil + 0.1, 0.34, { duck: 0.28, duree: 1.7 });
  // ------------------------------------------------------------------ Trois tasses
  amb("amb-soir", [[N[0] - 0.05, 0], [N[0] + 0.3, 0.46], [a("MER-1"), 0.52], [a("MER-2"), 0.42], [a("FIN-1"), 0.44], [N[1] - 2.5, 0.4], [N[1] - 0.2, 0]]);
  ([1, 3, 2] as const).forEach((n, i) => S(`tasse-${n}` as Nom, k.troisT - 0.1 + 0.09 * i, 0.46 - 0.05 * i, { duck: 0.2 })); S("vapeur", a("TAS-2") + 0.1, 0.34); for (const i of [0, 1, 2] as const) { let t = a("TAS-2"); while (t < a("MER-1") && gorgee(d, t, i) < 0.9) t += 1 / 30; if (t < a("MER-1")) S("gorgee", t, 0.28); }
  S("clapot", a("MER-1") + 0.3, 0.4); S("mouette", a("MER-1") + 0.9, 0.24); S("laine", k.ailleurs - 0.9, 0.24); S("rafale", a("TOI-2") - 0.1, 0.22); trois(k.allume6, 0.46);
  S("tourne", k.etToi + 0.15, 0.34, { duck: 0.25, duree: 1.7 }); trois(k.retournerais + 1.35, 0.5); S("chaud", k.retournerais + 1.3, 0.3, { duck: 0.3 }); trois(k.retournerais + 5.4, 0.48); S("final", k.retournerais + 5.4, 0.42, { duck: 0.3 }); S("mouette", k.retournerais + 3.9, 0.16);
  return valides(c.sons);
}
