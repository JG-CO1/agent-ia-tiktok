/**
 * « Règle n°21 » (promis) — le MONDE : quel lieu, quels acteurs, portes et objets solides, effets, lumière selon l'émotion :
 * matin d'hiver éclatant (la règle), or (le départ), gris (« coupe »), nuit bleue et lampes chaudes (le 24), entrée sombre, puis la lumière de la porte. PUR.
 */
import { porte } from "../atelier/decors";
import { bx, cy, liste, sp, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { PI, fen, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { gens, pelote, saison, sqDe } from "./acteurs";
import { COPINE_Z, E_MUR, FACADE, SONNETTE_Z, fixe, grandPanneau, panneau21, porteEntree, sapin, solRue } from "./decors";
import { effets } from "./effets";
import { E, seg, t, type Donnees, type Plan } from "./histoire";

const LIEU: Record<Plan, string> = {
  traine: "jour", embarquee: "jour", panneau: "jour", noeud: "jour", tirent: "jour", promet: "entree-jour", chaussettes: "jour", sonne: "jour", salon: "salon", mardi: "salon",
  vieux: "or", depart: "or", saisons: "jour", dort: "chambre", coupe: "gris", non: "gris", attrape: "nuit", renfort: "nuit", ville: "nuit", lache: "nuit", mou: "nuit", fini: "nuit",
  rentre: "entree-nuit", bouge: "entree-nuit", glisse: "entree-nuit", retient: "entree-nuit", pelote: "entree-nuit", perdu: "entree-nuit", calin: "entree-nuit", poignets: "entree-nuit", abonne: "fete", question: "fete",
};
const lieu = (d: Donnees, T: number): string => { const s = seg(d, T); return s === "saisons" ? saison(d, T).lieu : LIEU[s]; };

/** Ouverture de la porte d'entrée 0..1 et loquet. */
export function etatPorte(d: Donnees, T: number): { a: number; loquet: number } {
  const e = E(d), s = seg(d, T);
  if (s === "promet") return { a: k01(T, e.entre - 0.16, e.entre + 0.06), loquet: 0 };
  if (s === "rentre") return { a: 1 - k01(T, e.ferme - 0.55, e.ferme), loquet: 0 };
  return { a: 0.94 * k01(T, e.ouvre, e.ouvre + 0.6), loquet: fen(T, e.poignee, e.poignee + 0.18, e.ouvre + 0.1, e.ouvre + 0.3) };
}
/** Sonnette de la copine : plaque de laiton, bouton, petit toit de neige. */
function sonnette(L: ListeO, enfonce: number): void {
  const p: V3 = [FACADE - 0.03, solRue(0, SONNETTE_Z) + 1.42, SONNETTE_Z];
  bx(L, p, [0.08, 0.56, 0.4], "#D8B44A", "metal", undefined, null, undefined, false); bx(L, [p[0] - 0.03, p[1], p[2]], [0.05, 0.46, 0.3], "#F4EBD6", "lisse", undefined, null, undefined, false);
  cy(L, [p[0] - 0.08 + 0.05 * enfonce, p[1], p[2]], [0.18, 0.1, 0.18], "#2E6AA8", "lisse", [0, 0, PI / 2], null, undefined, false);
  // la cloche, au-dessus
  const M = tr(null, [p[0] - 0.16, p[1] + 0.95, p[2]], [enfonce > 0 ? 0.5 * enfonce : 0, 0, 0]);
  cy(L, [0, -0.12, 0], [0.34, 0.12, 0.34], "#E0B848", "metal", undefined, M, undefined, false); cy(L, [0, 0.0, 0], [0.26, 0.16, 0.26], "#E0B848", "metal", undefined, M, undefined, false); sp(L, [0, -0.22, 0], [0.1, 0.1, 0.1], "#8A6A2A", "metal", undefined, M);
  bx(L, [p[0] - 0.06, p[1] + 1.1, p[2]], [0.28, 0.06, 0.06], "#2A2E36", "metal", undefined, null, undefined, false);
}
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d);
  if (ou === "entree-jour" || ou === "entree-nuit") { const q = etatPorte(d, T); porteEntree(L, q.a, q.loquet); }
  if (["jour", "gris", "or", "nuit", "fete"].includes(ou)) {
    const a = s === "sonne" ? k01(T, e.ding + 0.12, e.ding + 0.34) : 0;
    const M = porte(L, [FACADE + 0.1, solRue(0, COPINE_Z) + 0.07, COPINE_Z - 0.82], -PI / 2, -a * 1.75, { l: 1.64, h: 3.36, c: "#E0A83A" });
    for (let i = 0; i < 12; i++) { const w = (i / 12) * 2 * PI; for (const z of [0.14]) sp(L, [0.82 + Math.cos(w) * 0.32, 2.42 + Math.sin(w) * 0.32, z], [0.2, 0.2, 0.15], i % 3 ? "#2E6A44" : "#F2C850", "herbe", undefined, M); }
    sonnette(L, s === "sonne" ? fen(T, e.ding - 0.03, e.ding, e.ding + 0.45, e.ding + 0.6) : 0);
  }
  if ((ou === "jour" || ou === "gris") && s !== "saisons") panneau21(L);
  if (s === "depart") { // la valise de papa, sa couverture roulée
    const M = tr(null, [1.7, solRue(0, -1.15), -1.15], [0, 0.5, 0]);
    bx(L, [0, 0.5, 0], [1.1, 0.8, 0.42], "#9A6A3E", "cuir", undefined, M, undefined, "valise"); for (const x of [-0.32, 0.32]) bx(L, [x, 0.5, 0], [0.1, 0.82, 0.45], "#5E3E22", "cuir", undefined, M, undefined, false);
    bx(L, [0, 0.98, 0], [0.4, 0.1, 0.1], "#5E3E22", "cuir", undefined, M, undefined, false); cy(L, [0, 1.12, 0], [0.34, 1.15, 0.34], "#4A8A8A", "laine", [0, 0, PI / 2], M, undefined, false); for (const q of [-0.5, 0.5]) for (const y of [0.13, 0.87]) bx(L, [q, y, 0], [0.14, 0.14, 0.45], "#D8B44A", "metal", undefined, M, undefined, false);
  }
  if (s === "abonne" || s === "question") {
    grandPanneau(L, [1.25, solRue(0, -1.5), -1.5], -0.18, texPanneau({ titre: "RÈGLE N°22", lignes: ["DEMAIN"], fond: "#FFF6E0", encre: "#23303E", bord: "#1F5A4C", ratio: 0.74, neuf: true }), 4.35);
    sapin(L, [-1.75, solRue(0, -6.2), -6.2], 5.6, { g: 5 });
    for (let i = 0; i < 34; i++) { const u = i / 34, a = i * 2.4 + 0.3, r = 5.6 * 0.27 * (1 - u * 0.88) + 0.05; sp(L, [-1.75 + Math.cos(a) * r, solRue(0, -6.2) + 5.6 * (0.2 + 0.76 * u), -6.2 + Math.sin(a) * r], [0.17, 0.17, 0.17], ["#FFC24A", "#FFE9A8", "#7AD8C0", "#FF9ACB", "#8AB8FF"][i % 5], "lum", undefined, null, 1.7 + 0.6 * Math.sin(T * 4 + i)); }
    bx(L, [-1.75, solRue(0, -6.2) + 5.75, -6.2], [0.42, 0.42, 0.12], "#FFD84A", "lum", [0, 0, PI / 4], null, 2.2, false); bx(L, [-1.75, solRue(0, -6.2) + 5.75, -6.2], [0.42, 0.42, 0.12], "#FFD84A", "lum", undefined, null, 2.2, false);
  }
  return L;
}

// ------------------------------------------------------------------ Lumière
const J = ECLAIRAGES.jour, S = ECLAIRAGES.soir, Nu = ECLAIRAGES.nuit, Gr = ECLAIRAGES.gris;
const JOUR: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#2F78CE", mil: "#7CB9EE", hor: "#D6EAF8", nuages: 0.35, sol: [-0.55, 0.42, 0.7] }, hemi: ["#CFE2FF", "#B8C6DC", 0.62], envI: 0.38, soleil: { dir: [-0.3, 0.55, 0.8], c: "#FFEBCB", i: 2.4, ombre: 0.8 }, appoint: ["#FFF2E2", 0.1] };
const OR: Eclairage = { ...S, ciel: { ...S.ciel, zen: "#4E5AA8", mil: "#EE9A74", hor: "#FFD08A", sol: [-0.75, 0.16, -0.6] }, hemi: ["#F2C0B0", "#8A7896", 0.62], envI: 0.36, soleil: { dir: [-0.8, 0.36, 0.3], c: "#FFB26A", i: 2.4, ombre: 0.78 }, appoint: ["#FFE0C8", 0.17] };
const GRIS: Eclairage = { ...Gr, ciel: { ...Gr.ciel, zen: "#6E8098", mil: "#A4B4C6", hor: "#D2DCE6" }, hemi: ["#C4D4E8", "#98A4B4", 0.78], envI: 0.4, soleil: { dir: [0.5, 0.75, 0.6], c: "#EAF0F8", i: 1.15, ombre: 0.55 }, appoint: ["#FFF4EA", 0.13] };
const NUIT: Eclairage = { ...Nu, ciel: { ...Nu.ciel, zen: "#0B1236", mil: "#22347A", hor: "#4A5EA6", nuages: 0.1 }, hemi: ["#7088D0", "#46507E", 0.62], envI: 0.26, soleil: { dir: [0.5, 0.7, 0.55], c: "#A8BCFF", i: 0.85, ombre: 0.62 }, appoint: ["#FFE0C4", 0.13] };
const rueY = (x: number, y: number, z: number): V3 => [x, solRue(x, z) + y, z];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), s = seg(d, T), Lp: Lampe[] = [], sq = (id: string) => sqDe(d, T, id);
  if (ou === "jour") return s === "saisons" ? { ...JOUR, soleil: { ...JOUR.soleil, dir: [0.5, 0.7, 0.62] } } : JOUR;
  if (ou === "printemps") return { ...J, soleil: { dir: [0.55, 0.75, 0.6], c: "#FFF4D4", i: 2.7, ombre: 0.75 } };
  if (ou === "automne") return { ...OR, hemi: ["#FFD8B0", "#9A7A5A", 0.75], soleil: { dir: [0.7, 0.5, 0.6], c: "#FFC078", i: 2.5, ombre: 0.72 } };
  if (ou === "gris") return GRIS;
  if (ou === "or") return OR;
  if (ou === "salon") return { ...ECLAIRAGES.interieur, hemi: ["#FFF2DE", "#A89478", 0.72], soleil: { dir: [-0.62, 0.62, 0.55], c: "#FFF0D4", i: 1.7, ombre: 0.7 }, lampes: [{ p: [0.4, 4.3, 2.6], c: "#FFE2B4", i: 10, dd: 11 }, { p: [0.3, 2.7, -2.6], c: "#FFDCA0", i: 3.2, dd: 6 }] };
  if (ou === "chambre") return { ...ECLAIRAGES.interieurNuit, ciel: NUIT.ciel, hemi: ["#7C90D8", "#3E3A56", 0.6], envI: 0.24, soleil: { dir: [0.35, 0.62, -0.7], c: "#B4C6FF", i: 1.7, ombre: 0.72 }, appoint: ["#C8D4FF", 0.12], lampes: [{ p: [-2.2, 1.7, 1.0], c: "#FFC890", i: 2.6, dd: 6 }, { p: [0.4, 2.9, -1.2], c: "#FF5A5A", i: 0.7, dd: 3.2 }, { p: [1.2, 3.4, 2.4], c: "#9AB4FF", i: 3.5, dd: 8 }] };
  if (ou === "entree-jour") return { ...ECLAIRAGES.interieur, ciel: JOUR.ciel, hemi: ["#FFF2DE", "#B09470", 0.72], soleil: { dir: [0.45, 0.75, 0.75], c: "#FFE9C4", i: 1.5, ombre: 0.65 }, lampes: [{ p: [0, 3.6, 1.6], c: "#FFE2B4", i: 8, dd: 10 }, { p: [0, 2.6, E_MUR - 0.5], c: "#EAF4FF", i: 7 * k01(T, e.entre - 0.1, e.entre + 0.1), dd: 7 }] };
  if (ou === "entree-nuit") {
    const o = s === "rentre" ? 0.6 * (1 - k01(T, e.ferme - 0.5, e.ferme)) : k01(T, e.ouvre, e.ouvre + 0.5), apres = s === "calin" || s === "poignets" ? 1 : 0, li = sq("lina");
    Lp.push({ p: [0.1, 2.9, E_MUR - 0.9], c: "#FFC880", i: 13 * o, dd: 11 }); // lampadaire dehors : contre-jour chaud
    Lp.push({ p: [0, 0.28, E_MUR + 0.45], c: "#FFB860", i: s === "rentre" ? 0.25 : 0.8 * (1 - o) * (1 - 0.35 * k01(T, e.ombre, e.ombre + 0.3)), dd: 4.5 });
    if (s === "pelote" || s === "perdu") Lp.push({ p: [0.7, 2.9, 1.5], c: "#FFDCB4", i: 8.5, dd: 9 });
    if (li && (s === "rentre" || s === "bouge")) { const h = pt(li.tete, [0, 0.4, 0]), av = s === "rentre" ? 1 : -1; Lp.push({ p: [h[0] + 0.15 * av, h[1] - 0.35, h[2] + 1.35 * av], c: "#FFA878", i: s === "rentre" ? 2.6 : 1.7, dd: 3.6 }, { p: [h[0] - 0.9 * av, h[1] + 0.7, h[2] + 1.6 * av], c: "#A8BCFF", i: 1.6, dd: 4.5 }); } // le fil éclaire sa joue
    if (s === "retient") Lp.push({ p: [0.9, 1.5, 0.4], c: "#FFC078", i: mel(0.5, 3.4, o), dd: 6 });
    if (s === "bouge" || s === "glisse") Lp.push({ p: [1.0, 1.9, 0.6], c: "#A8BCFF", i: 1.9, dd: 6 });
    if (apres) Lp.push({ p: [1.2, 2.7, 1.8], c: "#FFD2A0", i: 6.5, dd: 9 }, { p: [-1.8, 2.4, 0.9], c: "#FFC48A", i: 2.6, dd: 6 });
    if (li && s !== "calin") Lp.push({ p: pt(li.coudeG, [0.5, -0.4, 0.4]), c: "#FF4A4A", i: 0.35, dd: 2.4 });
    if (s === "pelote" || s === "perdu" || s === "retient") { const p = pelote(d, T).c; Lp.push({ p: [p[0] - 0.5, p[1] + 0.5, p[2] + 2.0], c: "#FFB48A", i: (s === "retient" ? 0.6 : 2.4) * o, dd: 4.5 }); }
    return { ...ECLAIRAGES.interieurNuit, ciel: NUIT.ciel, hemi: ["#7E8ECC", "#4A4450", mel(0.46, 0.62, Math.max(o * 0.6, apres))], envI: 0.2, soleil: { dir: [0.5, 0.7, 0.6], c: "#A8B8F0", i: 0.4, ombre: 0.6 }, appoint: [apres || s === "pelote" || s === "perdu" ? "#FFDDB8" : "#C8D2FF", apres ? 0.17 : 0.12], lampes: Lp };
  }
  // la rue, la nuit : lampadaires, guirlandes, et le fil qui éclaire vraiment
  const on = s === "ville" ? k01(T, e.c.ville, e.c.ville + 1.4) : s === "lache" ? (T > e.rupture ? 0.45 : 1) : ou === "fete" ? 1 : 0.35;
  Lp.push({ p: rueY(1.7, 4.2, -4.6), c: "#FFC47A", i: 9, dd: 11 }, { p: rueY(-1.8, 4.2, 5.6), c: "#FFC47A", i: 9, dd: 11 });
  Lp.push({ p: rueY(0, 4.6, 1.0), c: "#FFCF90", i: 9 * on, dd: 12 });
  const li = sq("lina");
  if (s === "attrape" || s === "mou" || s === "fini") { if (li) { const h = pt(li.tete, [0, 0.5, 0]); Lp.push({ p: s === "attrape" ? [h[0] + 1.3, h[1] + 0.5, h[2] + 1.6] : [h[0] + 1.1, h[1] + 0.7, h[2] - 1.9], c: "#FFC890", i: 3.4, dd: 6 }, { p: pt(li.coudeG, [0.6, -0.5, 0.5]), c: "#FF4A4A", i: 0.5, dd: 2.6 }); } }
  if (s === "renfort" || s === "ville") Lp.push({ p: [0.5, 1.5, -1.6], c: "#FF6A50", i: 1.6 + 1.2 * on, dd: 5.5 }, { p: s === "renfort" ? [0.9, 2.6, -2.4] : [0.8, 2.0, 7], c: "#FFD0A0", i: s === "renfort" ? 6 : 5 * on, dd: 9 });
  if (s === "lache") Lp.push({ p: rueY(0.9, 3.0, 9.5), c: "#FFD0A0", i: 6, dd: 11 });
  if (ou === "fete") Lp.push({ p: [0.9, solRue(0, 4) + 3.0, 4.2], c: "#FFD6A8", i: 7.5, dd: 9 }, { p: [-1.2, solRue(0, -4) + 3, -4.0], c: "#FFC880", i: 8, dd: 9 }, { p: [1.4, solRue(0, 0) + 4.4, 0.6], c: "#FFE4C0", i: 4, dd: 6 });
  void t;
  return { ...NUIT, lampes: Lp };
}

export const DEF: DefMonde<Donnees> = {
  lieu, fixe: (ou) => fixe(ou), acteurs: gens, mobile, effets, lumiere,
  accroche: ["NE DIS JAMAIS", "« PROMIS »"], jaune: [1], yAccroche: 0.12,
};
