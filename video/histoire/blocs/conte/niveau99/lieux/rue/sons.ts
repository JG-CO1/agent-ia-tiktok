/**
 * Bruitages du lieu « rue » (film et Short n°1) : ambiances limitées à mes passages, avec fondus, puis chaque geste, calé sur les repères de `histoire.ts` et les instants du jeu.
 * Aucun mot. La musique est posée ailleurs. Une seule fonction exportée : `sons`.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes, cut, film, r, type Donnees, type Passage, type Repere } from "../../commun";
import { N_TAPE, T_RETOUR, T_TEND, coupe, tape } from "./jeu-film";
import { v2 } from "../../temps";
import { sonsCendre } from "../sons-v2";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/niveau99-rue/${n}.wav`;
const PASSAGES = ["ville", "boulanger", "voisine", "vide", "zero", "lendemain", "depuis", "reponds"] as const;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), F = film(d), k = (n: Repere) => r(d, n);
  const P = PASSAGES.map((n) => bornes(d, n as Passage)).filter(([a]) => a < Infinity);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    const q = P.find(([x, y]) => t >= x - 0.15 && t < y); if (!q) return; // hors de mes passages (ou repère absent de cette vidéo)
    const suite = P.some(([x]) => Math.abs(x - q[1]) < 0.02), dur = Math.min(o.duree ?? DUREES[n], DUREES[n], q[1] + (suite ? 0.8 : 0.2) - t); if (dur < 0.08) return; // rien ne déborde sur le lieu suivant
    c.hit(src(n), t, Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => { if (pts.every(([t]) => t < Infinity)) c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] }); };
  const pas = (a: Nom, b: Nom, t0: number, t1: number, p: number, v: number) => { for (let i = 0, t = t0; t < t1; t = t0 + ++i * p) S(i % 2 ? b : a, t, v, { duck: 0.4 }); };
  const B = bornes(d, "boulanger"), V = bornes(d, "vide");
  // ------------------------------------------------------------------ Le boulanger (film et Short)
  amb("amb-rue", [[B[0] - 0.05, 0], [B[0] + 0.25, 0.5], [k("saitplus"), 0.4], [B[1] - 0.2, 0.4], [B[1], F ? 0.4 : 0.2]]);
  S("sangles", B[0] + 0.1, 0.32); pas("lourd-1", "lourd-2", B[0] + 0.24, k("saitplus") - 0.1, 0.56, 0.4); S("sangles", k("four") - 0.1, 0.34);
  S("renifle", k("saitplus") + 0.35, 0.42, { duck: 0.25 }); S("croque", k("pain") + 0.02, 0.5, { duck: 0.25 }); S("mache", k("pain") + 0.3, 0.28);
  if (!F) { // le Short : la foule passe derrière Nino
    amb("amb-vide", [[V[0] - 0.05, 0], [V[0] + 0.25, 0.44], [V[1] - 0.25, 0.4], [V[1], 0]]); pas("pas-1", "pas-2", V[0] + 0.12, V[1] - 0.2, 0.42, 0.24); return valides(c.sons);
  }
  // ------------------------------------------------------------------ La ville : du ciel à la rue
  const [v0, v1] = bornes(d, "ville");
  amb("amb-ciel", [[v0 - 0.05, 0], [v0 + 0.2, 0.62], [v0 + 1.4, 0.5], [v0 + 2.4, 0], [v1, 0]]); amb("amb-rue", [[v0 + 0.9, 0], [v0 + 2.3, 0.56], [v1 - 0.2, 0.5], [v1, 0]]);
  S("descend", v0 + 0.15, 0.5, { duck: 0.3 }); S("saute", v1 - 1.8, 0.36); S("tuile", v1 - 0.32, 0.36); pas("petit-1", "petit-2", v0 + 2.1, v1 - 0.1, 0.36, 0.26);
  // ------------------------------------------------------------------ La voisine, la voiture, les trois matins
  const [n0, n1] = bornes(d, "voisine"), vo = k("voiture"), ma = coupe(d, "matins"), m2 = cut(d, 1, 128), m3 = cut(d, 1, 134);
  amb("amb-rue", [[n0 - 0.02, 0.4], [n0 + 0.2, 0.46], [m2 - 0.05, 0.42], [m2 + 0.04, 0.1], [m3 - 0.03, 0.1], [m3 + 0.05, 0.42], [n1 - 0.05, 0.36], [n1 + 0.02, 0]]); amb("amb-pluie", [[m2 - 0.02, 0], [m2 + 0.06, 0.6], [m3 - 0.04, 0.56], [m3 + 0.04, 0]]);
  S("ballon-2", n0 + 0.12, 0.36); pas("pas-1", "pas-2", n0 + 0.2, vo - 1.0, 0.44, 0.26); S("prise", vo - 0.62, 0.42); S("souleve", vo - 0.46, 0.62, { duck: 0.2 }); S("ballon-2", vo + 0.14, 0.42, { duck: 0.25 }); S("petit-1", vo + 1.14, 0.3); S("petit-2", vo + 1.52, 0.32);
  pas("petit-1", "petit-2", ma + 0.05, k("bonjour") - 0.5, 0.24, 0.26); S("tissu", k("bonjour") - 0.4, 0.34); S("genoux", k("bonjour") + 0.02, 0.36); S("tissu", m2 + 0.04, 0.34); S("genoux", m2 + 0.2, 0.3); S("tissu", m3 + 0.04, 0.34); S("genoux", m3 + 0.2, 0.3);
  // ------------------------------------------------------------------ Plus t'es fort, plus t'es vide
  amb("amb-vif", [[V[0] - 0.02, 0], [V[0] + 0.1, 0.4], [cut(d, 1, 140), 0.3], [k("videmot") + 0.3, 0], [V[1], 0]]); amb("amb-vide", [[V[0], 0], [k("videmot") + 0.5, 0.56], [k("retiens"), 0.44], [k("abonne"), 0.34], [k("parceque"), 0.5], [V[1] - 0.2, 0.46], [V[1], 0]]);
  S("vague-1", cut(d, 1, 140) + 0.02, 0.5, { duck: 0.22 }); S("monte", cut(d, 1, 140) + 0.4, 0.36); S("vague-2", k("videmot") - 0.12, 0.62, { duck: 0.18 }); S("monte", k("videmot") + 0.4, 0.42);
  pas("petit-1", "petit-2", k("retiens") - 0.1, k("retiens") + 0.9, 0.36, 0.28); S("tissu", k("retiens") + 0.92, 0.26); S("poche", k("abonne") - 0.12, 0.38); S("bille", k("abonne") + 0.3, 0.46, { duck: 0.25 }); S("recoit", k("sauvegarde") + 0.1, 0.34); S("tissu", k("parceque") + 0.35, 0.22);
  // ------------------------------------------------------------------ L'école : Zéro, puis Minus
  const [z0, z1] = bornes(d, "zero"), ec = coupe(d, "ecole"), fr = coupe(d, "frere"), mi = k("minus"), non = k("arrivepas");
  amb("amb-cour", [[z0 - 0.02, 0], [z0 + 0.25, 0.52], [ec, 0.4], [ec + 0.2, 0.56], [fr, 0.4], [fr + 0.3, 0.34], [z1 - 0.2, 0.3], [z1, 0]]);
  for (let i = 0; i < 4; i++) S("marelle", z0 + 0.7 + 0.95 * i, 0.26); S("tissu", z0 + 0.5, 0.26); S("sort", k("rien0") - 0.66, 0.44, { duck: 0.25 }); S("rentre", non + 0.1, 0.46, { duck: 0.22 });
  S("rires", ec + 0.25, 0.4, { duck: 0.3 }); S("rires", cut(d, 1, 179) + 0.02, 0.5, { duck: 0.25, duree: fr - cut(d, 1, 179) - 0.02 });
  S("cours", fr + 0.02, 0.4, { duree: mi - 0.38 - fr }); S("petit-1", mi - 0.02, 0.32); S("genoux", mi - 0.4, 0.32); S("craie", mi + 0.44, 0.5, { duck: 0.22 }); S("grille", mi + 1.95, 0.22);
  // ------------------------------------------------------------------ Le lendemain : toute la rue
  const [l0, l1] = bornes(d, "lendemain"), pi = k("pieds"), mar = coupe(d, "marrant"), bas = coupe(d, "oubliepetit"), gar = cut(d, 1, 458);
  amb("amb-foule", [[l0 - 0.05, 0], [l0 + 0.3, 0.6], [k("demande"), 0.44], [k("quivient") + 0.9, 0.16], [pi, 0.08], [gar - 0.1, 0.14], [bas, 0.2], [mar + 1.2, 0], [l1, 0]]); amb("amb-vide", [[k("quivient") + 0.4, 0], [pi, 0.44], [gar, 0.4], [gar + 0.3, 0.6], [bas - 0.05, 0.56], [bas + 0.1, 0.36], [mar + 0.6, 0.5], [l1 - 0.25, 0.5], [l1, 0]]);
  S("semelles", l0 + 0.5, 0.26); S("tissu", k("quivient") - 0.32, 0.34); S("tetes", pi + 0.1, 0.52, { duck: 0.22 }); S("semelles", pi + 1.0, 0.44, { duck: 0.25 }); S("retourne", k("gardiens") - 0.35, 0.3);
  S("etage-1", k("g20") - 0.03, 0.56, { duck: 0.25 }); S("etage-2", k("g40") - 0.03, 0.58, { duck: 0.25 }); S("etage-3", k("g60") - 0.03, 0.62, { duck: 0.22, duree: bas - k("g60") + 0.1 });
  S("genoux", bas + 0.05, 0.34); S("tissu", bas + 0.3, 0.3); S("foule-pas", mar - 0.05, 0.52, { duck: 0.35 }); S("poing", k("ici") + 0.45, 0.5, { duck: 0.22 });
  if (v2(d)) sonsCendre(d, c);
  // ------------------------------------------------------------------ Depuis : les couleurs reviennent, porte après porte
  const [q0, q1] = bornes(d, "depuis"), ri = cut(d, 4, 332), pr = k("prenom4"), re = T_RETOUR(d);
  amb("amb-vif", [[q0 - 0.05, 0], [q0 + 0.5, 0.56], [ri, 0.5], [coupe(d, "voisinefin"), 0.4], [pr, 0.5], [q1 - 0.05, 0.46], [q1 + 0.1, 0]]);
  (["couleur-1", "couleur-2", "couleur-3", "couleur-2", "couleur-3"] as const).forEach((n, i) => S(n, q0 + 0.12 + 0.36 * i, 0.44 - 0.03 * i, { duck: 0.25 })); for (let i = 0; i < 4; i++) S("recoit", q0 + 1.0 + 0.22 * i, 0.24);
  S("croque", ri + 0.4, 0.54, { duck: 0.2 }); S("rire", ri + 0.82, 0.5, { duck: 0.3 }); S("retour", re - 0.7, 0.52, { duck: 0.22 }); S("cours", pr - 1.34, 0.42); S("attrape", pr - 0.06, 0.52, { duck: 0.22 }); S("rires", pr + 0.3, 0.36, { duree: 0.9 });
  // ------------------------------------------------------------------ Le poing : la place, puis la rue du soir, et le silence
  const [s0, s1] = bornes(d, "reponds"), te = T_TEND(d), rep = k("repondre");
  amb("amb-vif", [[s0 - 0.02, 0.0], [s0 + 0.15, 0.3], [te - 0.05, 0.26], [te + 0.05, 0], [s1, 0]]); amb("amb-soir", [[te - 0.03, 0], [te + 0.15, 0.56], [rep, 0.44], [rep + 0.8, 0.3], [s1 - 0.3, 0.3], [s1, 0]]);
  for (let i = 0; i < N_TAPE; i++) S(i % 2 ? "tape-2" : "tape-1", tape(d, i) - 0.01, 0.46, { duck: 0.25 }); pas("petit-1", "petit-2", s0 + 0.05, te - 0.1, 0.19, 0.2);
  S("tissu", te + 0.08, 0.36, { duck: 0.25 }); S("tissu", rep + 0.7, 0.16); S("renifle", rep + 2.0, 0.14, { duree: 0.4 }); S("tissu", rep + 3.4, 0.14);
  return valides(c.sons);
}
