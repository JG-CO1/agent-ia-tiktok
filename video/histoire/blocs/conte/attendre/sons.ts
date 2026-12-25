/**
 * « Règle n°34 » (regle-attendre) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se tait sur « On attend quoi ? » et juste avant l'effet, puis revient avec la fontaine.
 * Bruitages synthétisés (video/public/sfx/attendre/, src/audio/synth-attendre.ts), aucun mot ; tout est calé sur `E(d)` et sur les instants du bronze (`bronze(d, T)`).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EL, J_LUCIE, J_LUCIE2, J_PASSE, J_PASSE2, J_VILLE, bronze, mel, pas, t, type Plan } from "./histoire";
import type { Trajet } from "../physique/mouvement";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/attendre/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "clong-0": 0.66, choc: 0.6, montee: 0.22, plein: 0.36, bouton: 0.46, pousse: 0.6, pose: 0.52, "heure-1": 0.46, "heure-2": 0.42, "heure-3": 0.38, jaillit: 0.46, feuilles: 0.44, tic: 0.6 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsAttendre(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, A = bronze(d, 0), B = bronze(d, q("pigeon"));
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Un son par appui, pendant [a, b]. */
  const foulees = (j: Trajet, ech: number, a: number, b: number, vol: number, son = "pas") => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`${son}-${1 + (k % 2)}`, x - 0.01, vol));
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)], sil0 = t(d, 9, 0) - 0.25, sil1 = q("assise"), avant0 = e.tic - 0.55, avant1 = e.repart;

  // ---------------------------------------------------------------- Musique : silence sur « On attend quoi ? » et avant l'effet ; elle revient avec la fontaine
  const base = courbeMarque(fin, [[t(d, 9, 0) - 0.3, t(d, 9, 10) + 0.4], [avant0, avant1]]);
  const tait = (x: number) => { for (const [a, b] of [[sil0, sil1], [avant0, avant1]]) { if (x >= a && x < b) return 0; if (x >= b && x < b + 0.7) return (x - b) / 0.7; if (x < a && x > a - 0.3) return (a - x) / 0.3; } return 1; };
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * tait(x), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x > avant0 && x < e.tic ? 0.15 * lire(pts, x) : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("place", 0.5, fenetres([[0.3, q("promis"), 0.38]], fin));
  boucle("coin", 0.5, fenetres([[q("promis"), q("pigeon"), 0.5], [q("nuit"), q("menton"), 0.46]], fin));
  boucle("soir", 0.5, fenetres([[q("pigeon"), q("nuit"), 0.42]], fin));
  boucle("nuit", 0.5, fenetres([[q("nuit"), q("soir"), 0.42]], fin));
  boucle("fete", 0.5, fenetres([[q("soir"), fin + 1, 0.4]], fin));

  // ---------------------------------------------------------------- 0 En bronze : un « clong » par doigt, puis la cloche
  J("clong-0", 0, 0.66, { duck: 0.2 }); e.d0.slice(1).forEach((x, k) => J(`clong-${k + 1}`, x, 0.44 - 0.03 * k, { duck: 0.35 })); J("choc", e.frappe - 0.01, 0.6, { duck: 0.3 }); J("envol", e.frappe + 0.04, 0.42, { duck: 0.4 });
  J("tissu", q("doigts") + 0.05, 0.22); for (let k = 0; k < 4; k++) J(`plaque-${1 + k}`, mel(A.monte.avantD[0], A.monte.avantD[1], (k + 0.5) / 4), 0.24);
  // ---------------------------------------------------------------- 1 La règle
  J("clochette", q("panneau") + 0.05, 0.22); foulees(J_PASSE2(d), 1, ...P("panneau"), 0.15); J("toc", e.toque, 0.42, { duck: 0.4 }); J("toc", e.toque2, 0.36, { duck: 0.4 });
  J("monte", e.homme0, 0.36, { duck: 0.4 }); for (let k = 0; k < 6; k++) J(`plaque-${1 + (k % 4)}`, mel(e.homme0, e.homme1, k / 6), 0.26); J("clong-1", e.homme1 - 0.05, 0.36); J("aile", e.pige1 - 0.55, 0.34); J("roucoule", e.pige1 + 0.25, 0.24);
  // ---------------------------------------------------------------- 2 Ils sont douze
  J("envol", e.envol2, 0.34); foulees(J_PASSE(d), 1, ...P("place"), 0.16); J("clochette", q("dame") + 0.1, 0.14); J("roucoule", q("gardien") + 0.15, 0.22); J("tissu", q("gardien") + 0.05, 0.14); J("lueur", q("monsieur") + 0.35, 0.14);
  // ---------------------------------------------------------------- 3 Théo
  for (let k = 0; ; k++) { const x = q("moi") + 0.52 * (0.7 + k); if (x > e.fc("moi") - 0.05) break; J(`rebond-${1 + (k % 2)}`, x, 0.3); } J("rebond-1", e.tend, 0.26); J("tissu", e.tend + 0.12, 0.2);
  J("tic", q("quatre") + 0.1, 0.24); J("heure-1", q("quatre") + 0.18, 0.22, { duree: 1.5 }); J("tissu", t(d, 3, 7) + 0.1, 0.16);
  // ---------------------------------------------------------------- 4 Le pigeon ; cinq doigts, puis cinq autres
  J("heure-1", q("cinq") + 0.05, 0.2, { duree: 1.1 }); J("aile", e.pigPose - 0.62, 0.42, { duck: 0.4 }); J("roucoule", mel(e.tour1, e.cale, 0.3), 0.3); J("tissu", e.cale, 0.2);
  B.dD.forEach((x, k) => J(`clong-${1 + k}`, x, 0.2)); B.dG.forEach((x, k) => J(`plaque-${1 + (k % 4)}`, x, 0.2));
  // ---------------------------------------------------------------- 5 Mes pieds ; 6 partir
  J("heure-1", q("six") + 0.05, 0.24, { duree: 1.1 }); for (let k = 0; k < 3; k++) J("tissu", q("pieds") + 0.05 + 0.35 * k, 0.12); J("clong-1", t(d, 5, 5), 0.44, { duck: 0.4 }); J("clong-2", t(d, 5, 5) + 0.12, 0.4, { duck: 0.4 }); for (let k = 0; k < 4; k++) J(`plaque-${1 + k}`, mel(B.monte.tibia[0], B.monte.tibia[1], k / 4), 0.24);
  J("leve", e.leve, 0.4, { duck: 0.45 }); J("raclement", e.leve - 0.05, 0.16); J("leve", mel(e.tient, e.repose, 0.5), 0.2); J("pose", e.repose + 0.19, 0.52, { duck: 0.35 }); for (let k = 0; k < 4; k++) J(`plaque-${1 + k}`, mel(B.monte.avantD[0], B.monte.avantG[1], (k + 0.5) / 4), 0.2);
  // ---------------------------------------------------------------- 7 Au menton
  J("monte", B.monte.cuisse[0], 0.4, { duck: 0.4 }); for (let k = 0; k < 7; k++) J(`plaque-${1 + (k % 4)}`, mel(B.monte.cuisse[0], B.monte.torse[1], k / 7), 0.24); J("rebond-2", e.balle + 0.22, 0.26); J("rebond-1", e.balle + 0.48, 0.3); J("roule", e.balle + 0.52, 0.3); J("eteint", e.eteint, 0.38, { duck: 0.45 }); J("clong-0", B.monte.menton[1] - 0.05, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- 8 Pousse-toi : les bottes d'abord
  foulees(J_LUCIE(d), EL, e.pas0 - 0.35, e.saute, 0.42, "botte"); J("saut", e.saute, 0.4, { duck: 0.45 }); J("pousse", e.pousse, 0.6, { duck: 0.3 }); J("rale", e.pousse + 0.2, 0.36); J("lampe", q("petite") + 0.3, 0.26); J("serviette", q("pyjama") + 0.2, 0.18);
  for (let k = 0; k < 2; k++) J(`botte-${1 + k}`, q("pyjama") + 0.55 + 0.68 * k, 0.1);
  // ---------------------------------------------------------------- 9 On attend quoi ? : presque rien, ses bottes qui se balancent
  for (let k = 0; q("onattend") + 0.6 + 1.36 * k < t(d, 9, 9) - 0.2; k++) J(`botte-${1 + (k % 2)}`, q("onattend") + 0.6 + 1.36 * k, 0.07); J("tissu", t(d, 9, 10) + 0.28, 0.26); J("saut", t(d, 9, 10) + 0.22, 0.14);
  // ---------------------------------------------------------------- 10 Quand même
  J("tissu", e.colle, 0.28); J("serviette", e.colle + 0.3, 0.26); J("casse", e.casse, 0.42, { duck: 0.45 }); J("tissu", e.donne - 0.2, 0.18); J("plaque-1", e.lache - 0.03, 0.3); J("doigt", e.bouge + 0.02, 0.42, { duck: 0.3 }); J("doigt", e.bouge + 0.38, 0.3); J("fele", e.fele - 0.12, 0.42, { duck: 0.4 }); J("feuilles", e.fele + 0.05, 0.44, { duck: 0.45 }); J("lueur", e.fele + 0.75, 0.26); J("roucoule", e.fele + 1.2, 0.16);
  // ---------------------------------------------------------------- 11 L'effet : montée, silence, tic, l'œil, l'horloge, l'eau
  J("tic", q("regarde") + 0.9, 0.14); foulees(J_LUCIE2(d), EL, q("quarante"), e.monte, 0.32, "botte"); J("saut", e.monte, 0.36, { duck: 0.45 }); J("pousse", e.colleV, 0.42, { duck: 0.35, duree: 0.7 }); J("montee", e.tic - 1.0, 0.18, { duree: 0.62 });
  J("tic", e.tic, 0.6, { duck: 0.1 }); J("tic", e.tic + 0.5, 0.36, { duck: 0.2 }); J("grince", e.oeil, 0.34, { duck: 0.3 }); J("rouage", e.repart - 0.12, 0.42, { duck: 0.3 }); J("heure-1", e.repart + 0.02, 0.46, { duck: 0.35 }); J("heure-2", e.repart + 0.42, 0.42, { duck: 0.4 }); J("heure-3", e.repart + 0.8, 0.38, { duck: 0.45 }); J("jaillit", e.jaillit, 0.46, { duck: 0.4 }); J("plein", e.jaillit, 0.36); J("feuilles", e.jaillit + 0.1, 0.26);
  // ---------------------------------------------------------------- 12 Toute la ville
  for (let k = 0; k < 6; k++) foulees(J_VILLE(k)(d), 1, ...P("soir"), 0.1); J("chaise", q("soir") + 0.7, 0.26); J("chaise", q("soir") + 1.25, 0.2); J("journal", q("assoit") + 0.12, 0.34); J("verse", q("assoit") + 0.7, 0.3); J("chaise", q("assoit") + 1.3, 0.16); J("lueur", q("trois") + 0.15, 0.2); J("tissu", q("trois") + 0.7, 0.12);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("vis", q("abonne") - 0.12, 0.3); J("bouton", e.bouton, 0.46, { duck: 0.35 }); J("panneau", e.tournePan, 0.38, { duck: 0.4 }); J("roucoule", q("question") + 0.5, 0.14); J("lueur", t(d, 13, 11), 0.14); J("question", t(d, 13, 16) - 0.05, 0.28);
  return valides(c.sons);
}
