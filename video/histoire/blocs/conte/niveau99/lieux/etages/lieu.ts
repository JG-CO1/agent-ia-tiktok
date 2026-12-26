/**
 * Lieu « etages » : le deuxième et le troisième étage de la tour, et la vis qui monte au sommet (chapitre 3 du film). PUR.
 * Table des plans : `coupe.ts` ; décors : `decor.ts` ; qui joue : `jeu.ts` ; ce qui bouge : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`.
 */
import { liste } from "../../../atelier/dessin";
import type { Eclairage } from "../../../atelier/Scene";
import { k01 } from "../../../fleurs/poses";
import { HEURE, chiffre, nuagesBas, type Donnees, type LieuAtelier } from "../../commun";
import { H, K, deb, ouDe, type Seg } from "./coupe";
import { fixe } from "./decor";
import { enDuel4, flash4, visible4 } from "./duel40";
import { casse40, chiffres40, effets40, lumiere40, silhouettes40 } from "./duel40-decor";
import { enDuel, etage, flash, type Etage } from "./duel60";
import { v2 } from "../../temps";
import { brume60, casse60, chiffres60, effets60, fixe60, lumiere60, silhouettes60 } from "./duel60-decor";
import { jeu, miroir, niveau } from "./jeu";
import { mobile, vie } from "./objets";

// ------------------------------------------------------------------ Trois lumières : le jour froid et clair d'un musée ; le soir bleu, une lampe pâle ; la fin de la nuit
const GALERIE: Eclairage = { ...HEURE.jour, ciel: { ...HEURE.jour.ciel, zen: "#7FA9D4", mil: "#B7D0E6", hor: "#E6EEF4" }, hemi: ["#E4EEFA", "#B8B0A8", 1.02], soleil: { dir: [0.5, 0.72, 0.6], c: "#F6F6FF", i: 2.0, ombre: 0.58 }, appoint: ["#FAF8FF", 0.24], lampes: [{ p: [5.8, 5.0, -3.4], c: "#DCEBFF", i: 12, dd: 12 }] };
const PALIER: Eclairage = { ...HEURE.soir, hemi: ["#D2D6F6", "#9C8A94", 1.16], soleil: { dir: [-0.35, 0.78, 0.6], c: "#D6DCFF", i: 1.55, ombre: 0.5 }, appoint: ["#FFEBDC", 0.28], lampes: [{ p: [2.05, 4.9, -4.4], c: "#FFD8B4", i: 11, dd: 10 }, { p: [-4.35, 4.9, -4.4], c: "#FFD8B4", i: 9, dd: 10 }, { p: [9.6, 6.6, -3.6], c: "#DCD8FF", i: 12, dd: 10 }] };
const ESCALIER: Eclairage = { ...HEURE.sommet, hemi: ["#CFD6FA", "#8A84A6", 1.08], soleil: { dir: [0.15, 0.85, 0.75], c: "#DCE2FF", i: 1.6, ombre: 0.45 }, appoint: ["#F4F0FF", 0.3], lampes: [{ p: [-1.7, 9.4, -3.4], c: "#FFE2CC", i: 8, dd: 9 }, { p: [3.4, 11.6, -1.7], c: "#FFE2CC", i: 8, dd: 9 }] };
export const brume = (d: Donnees, T: number): [string, number, number] => { const o = ouDe(H.seg(d, T) as Seg); return o === "galerie" ? ["#DCE7F2", 40, 200] : o === "palier" ? brume60(d, T, ["#8E9CCB", 40, 260]) : ["#A9AFDA", 26, 160]; };
/** Version 2 : le palier garde ce que le combat y a cassé. */
const casse = new Map<string, ReturnType<typeof liste>>();
const palierCasse = (ou: string): ReturnType<typeof liste> => { let L = casse.get(ou); if (!L) casse.set(ou, (L = fixe60(ou as Etage))); return L; };

export const LIEU: LieuAtelier = {
  id: "etages",
  ou: (d, T) => { const o = ouDe(H.seg(d, T) as Seg); if (o === "galerie" && v2(d)) return flash4(d, T) ? "choc" : "galerie-v2"; return o !== "palier" ? o : flash(d, T) ? "choc" : etage(d, T); },
  acteurs: (d, T) => { if (flash(d, T) || flash4(d, T) || (enDuel4(d, T) && !visible4(d, T))) return []; const j = jeu(d, T); /* une fois le miroir posé, il est tout entier derrière : la vitre montre la salle, pas lui */ return [H.seg(d, T) === "QUA-4" && miroir(d, T).pose > 0.97 ? null : j.nino, j.g40, j.g60].filter((x) => x !== null); },
  fixe: (ou) => (ou === "choc" ? liste() : ou.startsWith("palier-") ? palierCasse(ou) : fixe(ou)),
  mobile: (d, T, ou) => { if (ou === "choc") return liste(); const L = mobile(d, T, ou.startsWith("palier") ? "palier" : ou.startsWith("galerie") ? "galerie" : ou); if (ou.startsWith("palier-") || ou === "galerie-v2") { const C = ou === "galerie-v2" ? casse40(d, T) : casse60(d, T); for (const f of ["b", "c", "s", "p"] as const) (L[f] as unknown[]).push(...(C[f] as unknown[])); } return L; },
  effets: (d, T, cam, ou0) => {
    if (ou0 === "choc") { const L = liste(); if (flash4(d, T)) silhouettes40(L, d, T, cam); else silhouettes60(L, d, T, cam); return L; } const ou = ou0.startsWith("palier") ? "palier" : ou0.startsWith("galerie") ? "galerie" : ou0;
    const L = liste(), j = jeu(d, T), s = H.seg(d, T) as Seg, k = K(d); if (ou !== "galerie") nuagesBas(L, T, { y: -12, trou: 14, rayon: 150, n: 90, c: ou === "palier" ? "#8C9CD0" : "#A9B2E0" });
    vie(L, d, T, cam, ou); if (ou === "palier") effets60(L, d, T, cam); if (ou === "galerie") effets40(L, d, T, cam); if (enDuel4(d, T)) { chiffres40(L, d, T, cam); return L; } if (enDuel(d, T)) { chiffres60(L, d, T, cam); return L; }
    // derrière le miroir, Nino ne laisse dépasser que son chiffre
    const cache = s === "QUA-4" ? k01(T, k.decroche - 0.1, k.decroche + 0.35) : 0; chiffre(L, j.nino, s === "GRA-3" ? Math.round(niveau(d, T)) : 41, T, cam, { dy: 0.09 + 2.8 * cache, dx: s === "SOI-9" ? -0.8 : 0 });
    if (j.g40) chiffre(L, j.g40, 40, T, cam, { dy: 0.1 }); if (j.g60) chiffre(L, j.g60, 60, T, cam, { dy: 0.16 });
    return L;
  },
  lumiere: (d, T) => { const o = ouDe(H.seg(d, T) as Seg); if (o === "galerie") return lumiere40(d, T, GALERIE); if (o === "escalier") return ESCALIER; const r = 1 + 0.1 * Math.sin((T - deb(d, "QUI-1")) * 0.9); return lumiere60(d, T, { ...PALIER, lampes: PALIER.lampes!.map((l) => ({ ...l, i: l.i * r })) }); },
};
