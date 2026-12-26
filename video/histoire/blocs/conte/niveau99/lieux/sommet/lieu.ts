/**
 * Lieu « sommet » : la chambre du 99, en haut de la tour (fin du chapitre 3, chapitre 4 du film ; Shorts n° 3 et 4). PUR.
 * Table des plans : `coupe.ts` ; décor : `decor.ts` ; qui joue : `jeu.ts` ; ce qui bouge : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`.
 * Décors : « c0 » … « c4 » (la chambre retrouve ses couleurs à 90, 60, 30, 10) et « soir » (la petite chambre, dans la bille).
 */
import type { ActeurM } from "../../../atelier/persos";
import { liste } from "../../../atelier/dessin";
import type { Eclairage } from "../../../atelier/Scene";
import type { V3 } from "../../../fleurs/poses";
import { HEURE, v2, type Donnees, type LieuAtelier } from "../../commun";
import { H, des, ouDe, type Seg } from "./coupe";
import { fixe } from "./decor";
import { enDuel, flash, ouDuel } from "./duel";
import { chiffresDuel, effetsDuel, fixeDuel, fondFile, genedelaRue, mobileDuel, silhouettes, traces } from "./duel-decor";
import { NOIR, lumiereDuel } from "./duel-lumiere";
import { billeDoree, jeu } from "./jeu";
import { fond, mobile, vie } from "./objets";
import { rejoue } from "./rappel";

// ------------------------------------------------------------------ Quatre lumières : la nuit qui finit ; avec tout le monde, plus clair ; avant l'aube ; l'aube. Et la lampe du soir, dans la bille.
const NUIT: Eclairage = { ...HEURE.sommet, ciel: { ...HEURE.sommet.ciel, zen: "#34529A", mil: "#7C95D2", hor: "#D2CCEA", nuit: 0.4 }, hemi: ["#D2DAFA", "#8E8AAC", 1.08], soleil: { dir: [-0.35, 0.78, 0.5], c: "#DCE2FF", i: 1.6, ombre: 0.5 }, appoint: ["#F4F0FF", 0.26] };
const RUE: Eclairage = { ...NUIT, ciel: { ...NUIT.ciel, zen: "#456BB8", mil: "#92ABE0", hor: "#E0D8F0", nuit: 0.25 }, hemi: ["#DCE4FC", "#9C96B4", 1.12], soleil: { dir: [-0.3, 0.76, 0.56], c: "#E8EAFF", i: 1.8, ombre: 0.5 } };
const AVANT: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#5C80C8", mil: "#C4B4DC", hor: "#F6D4D4", disque: 0, halo: 0.3 }, hemi: ["#E8E0F8", "#A79CB4", 1.1], soleil: { dir: [-0.2, 0.7, 0.62], c: "#F2E2F0", i: 1.75, ombre: 0.5 }, appoint: ["#FFF2EE", 0.26] };
const AUBE: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, sol: [0.42, 0.12, -0.92] }, hemi: ["#FFE6E0", "#B4A2B0", 1.1] };
const SOIR: Eclairage = { ...HEURE.soir, hemi: ["#D6D8F8", "#A08C90", 1.12], soleil: { dir: [-0.5, 0.8, 0.35], c: "#DCE0FF", i: 1.2, ombre: 0.45 }, appoint: ["#FFE9D6", 0.28], lampes: [{ p: [-2.9, 2.3, 2.0], c: "#FFCFA0", i: 5, dd: 9 }] };
function lumiere(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T) as Seg; if (ouDe(d, T) === "soir") return SOIR; const b = s.startsWith("AUB") ? AUBE : des(s, "LOU-1") ? AVANT : des(s, "TOU-1") ? RUE : NUIT;
  if (!des(s, "BIL-1") || s === "FRA-7" || s === "FRA-8" || s === "AUB-3") return s === "POR-1" ? { ...b, lampes: [{ p: [18.4, 4.6, 1.6], c: "#E6ECFF", i: 6, dd: 9 }] } : b;
  const p = billeDoree(d, T); if (s.startsWith("LOU") || s === "LIT-1") return { ...b, lampes: [{ p: [p[0] + 0.35, p[1] - 0.05, p[2] + 1.0] as V3, c: "#FFE0A0", i: 1.5, dd: 6 }] }; // tout près d'un visage : la lampe recule
  return { ...b, lampes: [{ p: [p[0], p[1] + 0.5, p[2] + 0.35] as V3, c: "#FFE0A0", i: s === "BIL-7" ? 4 : 2.4, dd: 6.5 }] };
}
/** La couleur de l'air au loin : [teinte, début, fin] ; reprise par les plans. */
export const brume = (d: Donnees, T: number): [string, number, number] => { const s = H.seg(d, T) as Seg; return ouDe(d, T) === "soir" ? ["#B9C6E4", 30, 200] : s.startsWith("AUB") ? ["#F6D9D6", 60, 330] : des(s, "LOU-1") ? ["#DCCFE4", 60, 320] : ["#B9C6EA", 55, 300]; };

const VIDE = liste();
/** Version 2 : pendant le grand combat, trois endroits (la chambre, le ciel, la rue d'en bas) et les images d'impact (« choc »). */
const combat = (d: Donnees, T: number): boolean => v2(d) && enDuel(d, T);
const BASE: LieuAtelier = {
  id: "sommet",
  ou: (d, T) => { if (!combat(d, T)) return ouDe(d, T); if (flash(d, T)) return "choc"; const o = ouDuel(d, T); return o === "chambre" ? ouDe(d, T) : o; },
  acteurs: (d, T) => { if (combat(d, T)) { if (flash(d, T)) return []; if (ouDuel(d, T) === "rue") return genedelaRue(d, T); } const j = jeu(d, T); return j.soir ? [j.soir.elio, j.soir.bebe] : [j.nino, j.grand, ...j.gens.map((q) => q.a)].filter((a): a is ActeurM => !!a); },
  fixe: (ou) => (ou === "choc" ? VIDE : ou === "ciel" || ou === "rue" ? fixeDuel(ou) : fixe(ou)),
  mobile: (d, T, ou) => { if (ou === "choc") return VIDE; if (ou === "ciel" || ou === "rue") { const L = liste(); mobileDuel(L, d, T, ou); return L; } return mobile(d, T, ou); },
  effets: (d, T, cam, ou) => {
    const L = liste(); if (ou === "choc") { silhouettes(L, d, T, cam); return L; }
    if (combat(d, T)) { const o = ouDuel(d, T); if (o === "chambre") { fond(L, d, T); traces(L, d, T); } effetsDuel(L, d, T, cam); fondFile(L, d, T, cam); if (o !== "rue") chiffresDuel(L, d, T, cam); return L; }
    vie(L, d, T, cam, ou); if (v2(d) && ou !== "soir") traces(L, d, T); return L;
  },
  lumiere: (d, T, ou) => (ou === "choc" ? NOIR : (combat(d, T) ? lumiereDuel(d, T) : null) ?? lumiere(d, T)),
};
/** Version 2 : pendant « la quatrième seconde », on revoit le poing arrêté (`rejoue`, plans.ts). */
export const LIEU: LieuAtelier = {
  ...BASE,
  ou: (d, T) => BASE.ou!(d, rejoue(d, T)),
  acteurs: (d, T) => { const u = rejoue(d, T), L = BASE.acteurs(d, u); if (u !== T) for (const a of L) a.etat = { ...a.etat, apparait: true, glisse: true }; return L; },
  mobile: (d, T, o) => BASE.mobile!(d, rejoue(d, T), o),
  effets: (d, T, cam, o) => BASE.effets!(d, rejoue(d, T), cam, o),
  lumiere: (d, T, o) => BASE.lumiere(d, rejoue(d, T), o),
};
