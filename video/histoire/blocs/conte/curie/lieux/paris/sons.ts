/**
 * Bruitages du lieu « paris » : une ambiance par décor (fondus aux passages), chaque geste au contact exact (table `K` partagée avec le jeu).
 * Aucun mot, aucune musique (posée au mixage). Rien ne déborde de plus de 0,25 s sur le chapitre 3.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, deb, fin, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/curie-paris/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), A0 = a("SOR-01"), A1 = fin(d, "AID-03");
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], A1 + 0.25 - t); if (dur < 0.06) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.3, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un décor, de `u` à `v`, avec fondus courts. */
  const pose = (n: Nom, u: number, v: number, g: number, e = 0.25) => amb(n, [[u, 0], [u + e, g], [v - 0.12, g], [v + 0.1, 0]]);

  pose("amb-cour", A0, a("MAN-01"), 0.55); pose("amb-mansarde", a("MAN-01") - 0.05, a("DIP-01"), 0.5); pose("amb-cour", a("DIP-01") - 0.05, a("DIP-02"), 0.42); pose("amb-mansarde", a("DIP-02") - 0.05, a("PIE-01"), 0.3);
  pose("amb-labo", a("PIE-01") - 0.05, a("PIE-06"), 0.5); pose("amb-rue", a("PIE-06") - 0.05, a("MAR-01"), 0.62, 0.12); pose("amb-jardin", a("MAR-01") - 0.05, a("IRE-01"), 0.55); pose("amb-labo", a("IRE-01") - 0.05, a("RAY-01"), 0.4);
  pose("amb-labo", a("RAY-01") - 0.05, a("ATO-02"), 0.55); pose("amb-atome", a("ATO-02") - 0.05, a("MOT-01"), 0.6, 0.5); pose("amb-labo", a("MOT-01") - 0.05, A1, 0.5);

  // ------------------------------------------------------------------ la Sorbonne
  [0.28, 0.72, 1.15, 1.6, 2.02].forEach((x, i) => S(i % 2 ? "pas-2" : "pas", A0 + x, 0.36)); S("valise", A0 + 0.5, 0.18); S("ailes", A0 + 0.75, 0.24);
  S("plume", a("SOR-02") + 0.12, 0.34, { duree: 1.1 }); S("page", a("SOR-02") + 0.02, 0.22);
  S("trait", k.raye, 0.48, { duck: 0.2 }); S("plume", k.ecritE, 0.44, { duree: 0.55, duck: 0.2 });
  // ------------------------------------------------------------------ la mansarde
  S("tissu", a("MAN-01") + 0.15, 0.26); S("piece", k.piece + 0.21, 0.6, { duck: 0.15 });
  S("vapeur", a("MAN-02"), 0.28, { fade: 0.5 }); S("croc", k.mord - 0.02, 0.52, { duck: 0.2 }); S("croc", k.mord + 0.42, 0.16); S("gorgee", k.boit - 0.05, 0.4, { duck: 0.2 }); S("tasse", k.boit + 1.02, 0.24);
  k.frissons.forEach((x) => S("frisson", x - 0.08, 0.4, { duree: 0.6 })); S("tissu", a("MAN-03") + 0.2, 0.24);
  S("allumette", k.allume - 0.24, 0.5, { duck: 0.2 });
  k.bosse.forEach((x, i) => { S("livre", x + 0.05, 0.5 + 0.05 * i, { duck: 0.2 }); S("plume", x + 0.3, 0.26, { duree: 0.5 }); }); S("page", k.bosse[1] - 0.12, 0.2); S("page", k.bosse[2] - 0.12, 0.2);
  // ------------------------------------------------------------------ les diplômes
  [0.4, 0.95].forEach((x, i) => S(i ? "pas" : "pas-2", a("DIP-01") + x, 0.2)); S("deroule", k.deroule - 0.08, 0.55, { duck: 0.2 }); S("bravos", k.deroule + 0.2, 0.36, { duree: Math.max(0.6, a("DIP-02") - k.deroule - 0.1), fade: 0.3 }); S("ailes", k.chapeaux, 0.2, { duree: 0.6 });
  S("tissu", k.clou - 0.62, 0.2); S("epingle", k.clou - 0.02, 0.6, { duck: 0.15 }); S("page", k.clou + 0.2, 0.18); S("tissu", a("DIP-03") + 0.2, 0.2);
  // ------------------------------------------------------------------ l'acier, Pierre
  S("attire", k.aimant - 0.5, 0.32); S("cliquetis", k.aimant - 0.04, 0.6, { duck: 0.15 }); S("cliquetis", k.aimant + 0.1, 0.32); S("tissu", a("PIE-01") + 0.25, 0.18);
  S("tasse", k.bouilloire - 0.3, 0.26, { duree: 0.2 }); S("attire", k.bouilloire - 0.5, 0.3); S("clonk", k.bouilloire - 0.01, 0.64, { duck: 0.12 });
  S("bois", a("PIE-03") + 0.2, 0.24); S("tissu", k.presente - 0.05, 0.22); S("tissu", k.pierre, 0.16); S("clac", k.clac - 0.01, 0.62, { duck: 0.12 });
  [0.15, 0.55, 0.95, 1.3].forEach((x, i) => S(i % 2 ? "pas" : "pas-2", a("PIE-06") + x, 0.32)); S("sabots", a("PIE-06"), 0.2, { duree: 1.4, fade: 0.3 });
  // ------------------------------------------------------------------ mariage, Irène
  S("page", a("MAR-01") + 0.08, 0.26); S("plume", k.signe - 0.02, 0.44, { duree: 1.35, duck: 0.25 }); S("cloches", k.petales - 0.35, 0.36, { duree: 1.5, fade: 0.5 }); S("bravos", a("MAR-02") + 0.05, 0.26, { duree: 1.05, fade: 0.25 });
  S("berceau", a("IRE-01") + 0.5, 0.3); S("berceau", a("IRE-01") + 1.8, 0.24, { duree: 1.1 }); S("tissu", a("IRE-02") + 0.1, 0.2); S("lueur", k.irene - 0.05, 0.16, { duree: 1.6 });
  // ------------------------------------------------------------------ les rayons
  S("caillou", k.pose - 0.02, 0.6, { duck: 0.15 }); S("tictac", a("RAY-01") + 0.2, 0.14); S("tictac", a("RAY-02") + 0.2, 0.14); S("surprise", k.bizarre - 0.05, 0.26); S("tache", k.tache - 0.2, 0.44, { duree: Math.max(0.8, a("MES-01") - k.tache + 0.3), fade: 0.6 });
  // ------------------------------------------------------------------ les mesures
  S("caillou", a("MES-01") + 0.15, 0.2, { duree: 0.25 }); S("tissu", k.dingue - 0.1, 0.22);
  k.mesure.forEach((x) => { S("caillou", x - 0.1, 0.34, { duree: 0.25 }); S("aiguille", x, 0.5, { duck: 0.2 }); }); S("tictac", a("MES-02") + 0.1, 0.16); S("tictac", a("MES-02") + 1.3, 0.16, { duree: 0.9 });
  [0, 0.45].forEach((x) => S("broie", a("MES-03") + 0.2 + x, 0.5, { duck: 0.2 })); S("flamme", k.chauffe - 0.12, 0.5, { duck: 0.2 }); S("plouf", k.mouille - 0.02, 0.58, { duck: 0.15 });
  S("tape", k.tape - 0.02, 0.58, { duck: 0.15 }); S("tictac", a("MES-04") + 0.15, 0.14);
  // ------------------------------------------------------------------ l'idée, l'atome
  S("lueur", k.idee - 0.25, 0.4, { duree: 1.3, fade: 0.4 }); S("craque", k.craque - 0.02, 0.62, { duck: 0.15 }); S("plonge", k.craque + 0.1, 0.5, { duree: Math.max(0.5, a("ATO-03") - k.craque - 0.08), fade: 0.12 });
  S("orbite", a("ATO-03"), 0.4, { duree: 1.6 }); S("lueur", k.atome - 0.15, 0.36, { duree: 1.5, fade: 0.5 }); S("enorme", k.enorme - 0.3, 0.62, { duck: 0.25, duree: a("MOT-01") - k.enorme + 0.55, fade: 0.5 });
  // ------------------------------------------------------------------ le mot
  S("bois", a("MOT-01") + 0.25, 0.26); S("surprise", k.trouve - 0.05, 0.2); for (let i = 0; i < 13; i++) S(i % 2 ? "craie" : "craie-2", k.ecrit0 + (i / 13) * (k.ecrit1 - k.ecrit0), 0.44 + 0.05 * (i % 3), { duck: 0.2 });
  S("page", k.etiquette - 0.5, 0.24); S("epingle", k.etiquette - 0.02, 0.58, { duck: 0.15 });
  // ------------------------------------------------------------------ Pierre vient l'aider
  S("plume", a("AID-01") + 0.1, 0.24, { duree: 0.9 }); S("tissu", k.voit - 0.1, 0.24); S("cahier", k.ferme - 0.12, 0.6, { duck: 0.15 }); S("glisse", k.pousse - 0.08, 0.5, { duck: 0.2 });
  [0.08, 0.42, 0.76, 1.08].forEach((x, i) => S(i % 2 ? "bois" : "bois-2", a("AID-03") + x, 0.36 + 0.03 * i)); S("lueur", k.elle - 0.1, 0.16, { duree: 1.2, fade: 0.5 });
  return valides(c.sons).filter((x) => x.t >= A0 - 0.6 && x.t <= A1 + 0.1);
}
