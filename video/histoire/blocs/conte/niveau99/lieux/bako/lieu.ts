/**
 * Lieu « bako » : le premier étage de la tour (chapitre 2 du film, Short n°2). PUR.
 * Table des plans : `coupe.ts` ; décor : `decor.ts` ; sol qui s'ouvre : `sol.ts` ; qui joue : `jeu.ts` ; ce qui bouge : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`.
 */
import { bx, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage } from "../../../atelier/Scene";
import { alea, borne, k01, type V3 } from "../../../fleurs/poses";
import { HEURE, chiffre, lueur, nuagesBas, v2, type Donnees, type LieuAtelier } from "../../commun";
import { H, K, deb, ouDe, type Seg } from "./coupe";
import { PIED, fixe } from "./decor";
import { jeu } from "./jeu";
import { casse, chiffresDuel, effetsDuel, fondFile, silhouettes } from "./duel-decor";
import { enDuel, flash } from "./duel";
import { mobile, vie } from "./objets";

// ------------------------------------------------------------------ Trois lumières : le grand matin clair ; le contre-jour de la chute ; le soir doux des deux assis
const MATIN: Eclairage = { ...HEURE.matin, ciel: { ...HEURE.matin.ciel, zen: "#5C9AE0", mil: "#A6CFF2", hor: "#EAF1F8", sol: [0.62, 0.4, 0.5] }, hemi: ["#E2EEFF", "#BFC4D2", 1.0], soleil: { dir: [0.62, 0.72, 0.52], c: "#FFEFDC", i: 2.3, ombre: 0.6 }, appoint: ["#FFF6EC", 0.22] };
const CHUTE: Eclairage = { ...MATIN, ciel: { ...MATIN.ciel, zen: "#4C7FC8", mil: "#9CC4EC", hor: "#F2F4FA" }, hemi: ["#D6E6FF", "#C8D4EA", 1.02], soleil: { dir: [0.35, 0.72, 0.72], c: "#FFF2E4", i: 2.5, ombre: 0.62 }, appoint: ["#FFF8F0", 0.26] };
const SOIR: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#6E8FD6", mil: "#D9C2DE", hor: "#FBDCD2", sol: [0.9, 0.2, 0.35], solC: "#FFD8C8", disque: 0, halo: 0.35 }, hemi: ["#EADFF6", "#C2B6C8", 1.02], soleil: { dir: [0.86, 0.5, 0.38], c: "#FFDCCB", i: 2.15, ombre: 0.55 }, appoint: ["#FFF0EA", 0.26] };
/** Pendu au bord : son chiffre se tient du côté du vide, pour laisser voir celui de Nino. */
const pend = (s: Seg): boolean => s === "CHU-4" || s === "CHU-5" || s === "CHU-6" || s === "CHU-7";
const lumiere = (d: Donnees, T: number): Eclairage => { const s = H.seg(d, T) as Seg; return s.startsWith("PEU") ? SOIR : s.startsWith("CHU") ? CHUTE : MATIN; };
/** La couleur de l'air au loin, par passage : [teinte, début, fin] ; à reprendre dans les plans. */
export const brume = (d: Donnees, T: number): [string, number, number] => { const s = H.seg(d, T) as Seg; return s === "TOU-1" ? ["#DCE8F6", 70, 520] : s.startsWith("PEU") ? ["#EFD9DA", 60, 330] : ["#DDE9F7", 55, 300]; };

/** Les nuages que la caméra traverse au pied de la tour. */
function anneau(L: ListeO, T: number): void { for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 11 + 26 * Math.sqrt((i + 0.5) / 46), g = 7 + 7 * alea(i * 3); sp(L, [PIED[0] + r * Math.cos(a) + 0.8 * Math.sin(T * 0.4 + i), 26 + 5 * alea(i * 5) + 0.14 * r, PIED[2] + r * Math.sin(a) * 0.9], [g, 2.6 + 2.2 * alea(i * 7), g * 0.7], i % 3 ? "#F4F8FF" : "#DCE6F6", "sans"); } }

/** Image d'impact : un vide bleu nuit. */
const VIDE = liste(), NOIR: Eclairage = { ...MATIN, ciel: { ...MATIN.ciel, zen: "#0B1638", mil: "#0B1638", hor: "#0B1638", nuages: 0, halo: 0, disque: 0 } };

export const LIEU: LieuAtelier = {
  id: "bako",
  ou: (d, T) => (v2(d) && flash(d, T) ? "choc" : ouDe(H.seg(d, T) as Seg)),
  acteurs: (d, T) => { if (v2(d) && flash(d, T)) return []; const j = jeu(d, T); return j.bako ? [j.nino, j.bako] : [j.nino]; },
  fixe: (ou) => (ou === "choc" ? VIDE : fixe(ou)),
  mobile: (d, T, ou) => { const L = mobile(d, T, ou); if (v2(d) && ou === "halle") { const C = casse(d, T); L.b.push(...C.b); L.c.push(...C.c); L.s.push(...C.s); L.p.push(...C.p); } return L; },
  effets: (d, T, cam, ou) => {
    const L = liste(); if (ou === "choc") { bx(L, [0, 0, 0], [260, 260, 260], "#0B1638", "lum", undefined, null, 0.9, false); silhouettes(L, d, T, cam); return L; } const j = jeu(d, T), k = K(d), w = v2(d);
    if (ou === "pied") { anneau(L, T); chiffre(L, j.nino, 9, T, cam); lueur(L, [PIED[0], PIED[1] + 109, PIED[2] + 6], cam.pos, 11, 0.7, "#FFF3E4"); return L; }
    nuagesBas(L, T, { y: -11, trou: 11, rayon: 150, n: 120, centre: [4, 0, 1], c: (H.seg(d, T) as string).startsWith("PEU") ? "#F6E6E8" : "#F2F7FF" });
    bx(L, [0, -70, 0], [1400, 1, 1400], (H.seg(d, T) as string).startsWith("PEU") ? "#D9C4DE" : "#A9CBF0", "lum", undefined, null, 0.95, false); // très loin dessous, le bleu entre les nuages
    vie(L, d, T, cam, null); if (w) { effetsDuel(L, d, T, cam); fondFile(L, d, T, cam); if (enDuel(d, T)) { chiffresDuel(L, d, T, cam); return L; } }
    const loin = H.seg(d, T) === "PEU-7" ? 1 + 0.75 * k01(T, k.frere2 + 0.2, k.fin + 0.6) : 1; // la caméra s'éloigne : les deux chiffres restent lisibles
    chiffre(L, j.nino, 9, T, cam, { taille: loin > 1 ? 0.616 * loin : undefined });
    if (j.bako) { const s = H.seg(d, T) as Seg, a = s === "TOU-2" ? k01(T, k.vingt - 0.12, k.vingt + 0.12) : 1; const c = T - k.bosses + 0.07, valse = s !== "COM-1" ? 0 : c <= 0 ? -0.85 * k01(c, -0.6, -0.3) : (2.0 * (1 - Math.exp(-c / 0.07)) - 0.85) * (1 - 0.85 * k01(c, 0.55, 1.0)); // la lanterne bouscule aussi le chiffre
      chiffre(L, j.bako, 20, T, cam, { k: borne(a), dy: 0.16, dx: pend(s) ? 0.75 : -valse, taille: s === "CHU-7" ? 0.72 : loin > 1 ? 0.916 * loin : undefined }); }
    return L;
  },
  lumiere: (d, T, ou) => (ou === "choc" ? NOIR : lumiere(d, T)),
};
export type { V3 }; void deb;
