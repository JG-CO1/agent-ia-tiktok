/**
 * Lieu « retour » : le chapitre 6, juste après l'aube : la dame du banc pose enfin la question, sa cloche s'arrête, elle rit, elle court au village ; puis « aujourd'hui » :
 * la petite pierre, les dimanches, les chaussures pleines de terre.
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 * L'aube reprend `enterrement` (décor, village en noir, couverture d'herbe, lumière : importés, en lecture) ; le banc reprend les affaires de la dame de `colline`.
 * Le prénom gravé n'existe dans AUCUNE texture (`texBande`) et la main du narrateur est posée dessus chaque fois que la face de la pierre se voit (`MAIN_P`).
 */
import { eclats } from "../../../atelier/decors";
import { bx, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, tr, type V3 } from "../../../fleurs/poses";
import { CHEMINEE, FOSSES, HEURE, PETITE, TOMBE, bouquet, brume, centreCloche, cloches, envol, fleur, foule, fumee, halo, sonne, terre, vitraux, type LieuLC, type Saison } from "../../commun";
import { bocal, oiseau } from "../colline/objets";
import { fond } from "../enterrement/jeu";
import { eclairage as lumAube } from "../enterrement/lieu";
import { couverture, pousse } from "../enterrement/objets";
import { H, K, av, deb, finDe, ouA, saisonDim, type Seg } from "./coupe";
import { PAILLASSON, battant, fixe } from "./decor";
import { P_LUI, P_DAME, coupsMaillet, jeu, ouvrePorte, saluts, tapes, trajetArmand } from "./jeu";
import { PRENOM, repereBr } from "./objets";
import { suit } from "../../../physique/mouvement";
import { ECH, brouette } from "../../commun";

const FM = FOSSES.maman, CL = centreCloche("mari");
// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
/** Le même matin, un peu plus tard : l'or vient de l'est et éclaire les visages tournés vers la pierre. */
const MATIN: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, zen: "#7FA2D4", mil: "#F6CFA6", hor: "#FFE4BC", sol: [0.86, 0.22, -0.4], nuages: 0.4 }, soleil: { ...HEURE.or.soleil, dir: [0.62, 0.56, -0.42], c: "#FFD29A" } };
const COURSE: Eclairage = { ...MATIN, soleil: { ...MATIN.soleil, dir: [0.6, 0.56, 0.55] } };
const RUE: Eclairage = { ...MATIN, soleil: { ...MATIN.soleil, dir: [0.5, 0.62, 0.72], i: 2.2 }, lampes: [la([0, 3.0, -1.7], "#FFD9A0", 9, 7)] };
/** « Aujourd'hui » : grand jour clair ; le soleil passe par-dessus le mur du nord quand on filme vers le sud. */
const JOUR: Eclairage = { ...HEURE.beau, soleil: { ...HEURE.beau.soleil, dir: [-0.42, 0.82, -0.36] } }, JOUR2: Eclairage = { ...HEURE.beau, soleil: { ...HEURE.beau.soleil, dir: [-0.55, 0.8, 0.42] } };
const SAISON: Record<Saison, Eclairage> = {
  printemps: JOUR, ete: { ...JOUR, ciel: { ...JOUR.ciel, mil: "#9ACCEC", hor: "#FFF0C8" }, soleil: { ...JOUR.soleil, c: "#FFE8B0", i: 2.7 } },
  automne: { ...HEURE.or, soleil: { ...HEURE.or.soleil, dir: [-0.5, 0.66, -0.34] } }, hiver: { ...HEURE.hiver, soleil: { ...HEURE.hiver.soleil, dir: [-0.4, 0.74, -0.34] } },
};
/** Le retour à la maison : la même journée, l'or du soir sur la façade. */
const SEUIL: Eclairage = { ...HEURE.or, soleil: { ...HEURE.or.soleil, dir: [-0.7, 0.56, 0.44] } };
export function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T);
  if (s === "VUE" || s === "MAN") return lumAube(d, T);
  return s === "COU" ? COURSE : s === "POR" ? RUE : s === "NOM" || s === "RAC" ? JOUR : s === "GRA" ? JOUR2 : s === "DIM" ? SAISON[saisonDim(d, T)] : s === "PAI" || s === "DEM" ? SEUIL : MATIN;
}

// ------------------------------------------------------------------ La cloche du mari
/** Sa première frappe : elle sonne toutes les 0,8 s et `arretee` tombe exactement au milieu d'un balancement. */
export const P_MARI = 0.8;
export const t0Mari = (d: Donnees): number => K(d).arretee - 15.5 * P_MARI;

const mobile = (d: Donnees, T: number, _ou: string): ListeO => {
  const L = liste(), s = H.seg(d, T);
  if (s === "VUE" || s === "MAN") terre(L, "maman", 1, T, 0, { bosse: 0.1 });
  if (s === "POR") battant(L, ouvrePorte(d, T));
  if (s === "RAC") { const w = suit(trajetArmand(d), T, ECH.armand); brouette(L, repereBr(w.p, w.ry, 0.19), false); }
  return L;
};

function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, _ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d), c = cam.pos, lx = cam.look, o = ouA(d, T), sa: Saison = o === "hiver" ? "hiver" : o === "ete" ? "ete" : o === "printemps" || o === "maison" ? "printemps" : "automne";
  if (s === "POR") { envol(L, T, [0, 0.4, 3.4], "automne", 12, 0.4); for (let i = 0; i < 12; i++) halo(L, [-1.6 + 3.2 * alea(i * 3), 0.6 + 2.6 * alea(i * 5), 0.6 + 1.6 * alea(i * 7)], c, 0.08, 0.5 * ouvrePorte(d, T) * (0.5 + 0.5 * Math.sin(T * 2 + i)), true); return L; }
  const cote = s === "TOU" || s === "POS" || s === "OSE" || s === "QUI" || s === "ARR" || s === "RIR"; cloches(L, T, { sauf: cote ? ["mari"] : [], vent: s === "DEM" ? 0.12 : 0.25 });
  vitraux(L, 0.5, c); const enPetite = s === "NOM" || s === "GRA" || s === "RAC" || s === "DIM";
  envol(L, T, [mel(c[0], lx[0], 0.85), Math.min(c[1], 2) - 1.5, mel(c[2], lx[2], 0.85)], sa, s === "DIM" ? 34 : enPetite || s === "DEM" ? 18 : 16, 0.5);
  if (cote) {
    sonne(L, "mari", T, t0Mari(d), k.arretee, c, { p: P_MARI, net: true, amp: 0.6, force: 0.85, r: 5.2 }); bocal(L, tr(null, [TOMBE("mari").x - 0.1, 0.36, TOMBE("mari").z + 1.9]), T);
    // quand elle se tait : la lueur s'en va vers eux et retombe en poussière d'or
    const u = T - k.arretee; if (u > 0) for (let i = 0; i < 40; i++) { const v = borne((u - 0.5 * alea(i * 3)) / 1.6); if (v <= 0 || v >= 1) continue; const a = alea(i * 7) * 6.28, r = 1.7 * Math.sqrt(alea(i * 5)); halo(L, [mel(CL[0], (P_DAME[0] + P_LUI[0]) / 2 + r * Math.cos(a), lisse(v)), mel(CL[1], 0.15 + 0.3 * alea(i), v) + 0.3 * v * (1 - v), mel(CL[2], P_DAME[2] - 0.9 + 0.5 * r * Math.sin(a), lisse(v))], c, 0.09, 0.8 * Math.sin(PI * v), true); }
  }
  if (s === "RIR" || s === "COU") { // des moineaux décollent du mur au premier éclat de rire
    const t0 = k.an2 + 0.02; for (let i = 0; i < 16; i++) { const u = T - t0 - 0.5 * alea(i * 3), q: V3 = [-24 + 13 * alea(i * 5), 3.12, 29.4], v = Math.max(0, u), cap = 2.6 + 1.1 * (alea(i * 7) - 0.5); if (s === "COU" && v <= 0) continue; oiseau(L, [q[0] + 2.6 * v * Math.sin(cap) + (s === "COU" ? 20 : 0), q[1] + 2.0 * v + 0.5 * v * v, q[2] + 2.6 * v * Math.cos(cap)], u > 0 ? cap : PI + 0.6 * (alea(i) - 0.5), T + i * 0.37, u > 0 ? 1 : 0); }
  }
  if (s === "VUE" || s === "MAN") {
    couverture(L, 1, T); pousse(L, [FM.x, 0.2, FM.z], 1, T); brume(L, T, lx, 0.1, [FM.x, FM.z, 4]); const gens = fond(d, T, "AUB-6"); foule(L, gens, T, { noir: true, visage: true, lueur: 1 });
    for (let i = 0; i < 14; i++) { const u = (T * 0.13 + alea(i * 3)) % 1; halo(L, [FM.x + 7 * (alea(i * 5) - 0.5), 0.3 + 2.4 * u, FM.z + 6 * (alea(i * 7) - 0.5)], c, 0.09, 0.7 * Math.sin(PI * u), true); }
  }
  if (s === "COU") for (let i = 0; i < 6; i++) fumee(L, [-46 + 18 * i, -25.5, 150 + 9 * (i % 3)], T + i * 3, c, 0.6);
  // maman, au loin : sa fleur, un bouquet frais
  if (enPetite) { pousse(L, [FM.x, 0.0, FM.z], 1, T); for (let i = 0; i < 7; i++) fleur(L, tr(null, [FM.x - 0.6 + 0.2 * i, 0.05, FM.z - 1.6 + 0.2 * (i % 3)], [0.1, i, 0.1]), i % 2 ? "#F7DC4A" : "#FFFFFF", 1.0); halo(L, centreCloche("maman"), c, 1.6, 0.3, true); }
  if (s === "NOM") for (const [i, t] of coupsMaillet(d).entries()) eclats(L, T, t, [PRENOM[0] + 0.1, PRENOM[1] + 0.08, PRENOM[2] + 0.06], { n: 14, v: 2.0, dir: [0, 0.9, 0.5], c: ["#E4DDCE", "#CFC7B6", "#B8B0A2"], k: "platre", e: 0.075, plat: false, g: 60 * i });
  if (enPetite) { if (s !== "NOM") bouquet(L, tr(null, [PETITE[0] - 1.18, 0.02, PETITE[2] + 0.5], [0.2, 0.4, 0.1]), 8, o === "hiver" ? ["#FFFFFF", "#F7DC4A"] : ["#F7DC4A", "#F4B83A"], 0.95); for (let i = 0; i < 10; i++) { const u = (T * 0.16 + alea(i * 3)) % 1; halo(L, [PETITE[0] + 4 * (alea(i * 5) - 0.5), 0.3 + 2 * u, PETITE[2] + 1.5 + 2 * alea(i * 7)], c, 0.07, 0.55 * Math.sin(PI * u), true); } }
  if (s === "RAC") { const t = saluts(d); for (const q of t) if (T > q) halo(L, centreCloche("maman"), c, 2.0, 0.25 * Math.exp(-(T - q) / 0.4), true); }
  if (s === "PAI" || s === "DEM") { fumee(L, CHEMINEE, T, c, 0.8); if (s === "PAI") for (const [i, t] of tapes(d).entries()) eclats(L, T, t, [PAILLASSON[0] - 0.4, 0.12, PAILLASSON[2] - 0.5], { n: 16, v: 1.5, dir: [-0.3, 0.7, 0], c: ["#6E4A2C", "#5A3A22", "#825A38"], k: "platre", e: 0.13, plat: false, g: 40 * i, sol: 0.03 });
    if (s === "PAI") for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.36 * Math.sqrt(i / 9); bx(L, [PAILLASSON[0] - 0.1 + r * Math.cos(a), 0.07, PAILLASSON[2] + 0.3 + 1.6 * r * Math.sin(a)], [0.13, 0.07, 0.11], i % 2 ? "#6E4A2C" : "#5A3A22", "platre", [0, i, 0], null, undefined, false); } }
  return L;
}
export const LIEU: LieuLC = { id: "retour", ou: ouA, acteurs: jeu, fixe, mobile, effets, lumiere: (d, T) => eclairage(d, T) };
void k01; void av; void deb; void finDe; void ({} as Record<Seg, 0>);
