/** « La mer a sonné » — définition du monde. `DEF` (croquis, contrôles) montre l'eau en boîtes ; `VIF` les retire pour le vrai rendu, où MerVive.tsx la dessine. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs, sujets } from "./acteurs";
import { mobile, vie } from "./effets";
import { eauxEnBlocs } from "./eaux";
import { H, type Donnees } from "./histoire";
import { fixe } from "./lieux";

export const lieuDe = (d: Donnees, T: number): string => { const p = H.seg(d, T); return p === "regle" || p === "caillou" ? "plage" : p === "baskets" || p === "parquet" ? "voisin" : p === "boulangere" || p === "queue" || p === "monde" ? "boulangerie" : p === "mamie" || p === "jamais" || p === "oreille" ? "chambre" : p === "jetee" || p === "pousser" ? "jetee" : "ville"; };
const J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur, NU = ECLAIRAGES.interieurNuit;
/** Plans vus depuis l'entrée : l'intérieur est éclairé par la lampe, la mer par le jour derrière. */
const DEDANS = ["sonne", "chez", "pris", "part", "entrer", "serre"];
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T);
  if (ou === "ville") {
    const grand = p === "derriere" || p === "fauteuil" || p === "poussee", din = DEDANS.includes(p);
    return { ciel: { ...J.ciel, zen: "#2E78CC", mil: "#7FBDEE", hor: "#DCEBF4", sol: [-0.42, 0.62, 0.66], solC: "#FFEFCB", nuages: 0.62, halo: grand ? 0.5 : 0.28 }, envI: 0.44, hemi: ["#CFE4FA", "#C4AC8C", din ? 0.78 : 0.84], soleil: { dir: [-0.55, 0.85, 0.62], c: "#FFEBC6", i: din ? 2.1 : 2.35, ombre: 0.62, zone: grand ? 40 : 20 }, appoint: ["#FFF2E2", din ? 0.3 : 0.18],
      lampes: din ? [{ p: [0, 3.3, -3.4], c: "#FFD9A0", i: 11, dd: 8 }, { p: [1.6, 2.6, -5.2], c: "#FFE2B4", i: 7, dd: 7 }, { p: [1.86, 3.2, 0.9], c: "#FFD08A", i: 2, dd: 4 }] : [{ p: [1.86, 3.2, 0.9], c: "#FFD08A", i: 2.5, dd: 4 }, { p: [0, 3.3, -3.4], c: "#FFD9A0", i: 9, dd: 7 }] };
  }
  if (ou === "plage") return { ...J, ciel: { ...J.ciel, zen: "#2E78CC", mil: "#84C0EE", hor: "#E2EEF4", sol: [0.45, 0.6, 0.62], solC: "#FFEFCB", nuages: 0.66, halo: 0.3 }, envI: 0.44, hemi: ["#D2E6FA", "#D8BE94", 0.86], soleil: { dir: [0.6, 0.9, -0.35], c: "#FFEBC6", i: 2.25, ombre: 0.6 }, appoint: ["#FFF2E2", 0.18] };
  if (ou === "voisin") return { ...I, envI: 0.4, hemi: ["#E4F0EE", "#8AA8A4", 0.78], soleil: { dir: [0.4, 0.8, 0.75], c: "#FFE8C8", i: 1.5, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.3, 3.6, 0.6], c: "#FFD9A0", i: 8, dd: 7 }, { p: [2.2, 3.0, -2.7], c: "#D8ECFF", i: 9, dd: 6 }, { p: [-3.0, 2.6, 1.6], c: "#FFC890", i: 4, dd: 5 }] };
  if (ou === "boulangerie") return { ...I, envI: 0.36, hemi: ["#FFE8C8", "#A8805A", 0.76], soleil: { dir: [-0.35, 0.8, 0.8], c: "#FFE4BC", i: 1.45, ombre: 0.5 }, appoint: ["#FFEFDC", 0.2], lampes: [{ p: [-3.7, 3.5, 0.3], c: "#FFD08A", i: 8, dd: 6 }, { p: [-1.2, 3.5, 0.3], c: "#FFD08A", i: 6, dd: 6 }, { p: [2.6, 3.5, 0.3], c: "#FFD08A", i: 7, dd: 6 }, { p: [4.2, 2.6, -2.6], c: "#D8ECFF", i: 8, dd: 6 }, { p: [-2.7, 2.6, -2.2], c: "#FFC070", i: 5, dd: 4 }] };
  if (ou === "chambre") return { ...NU, ciel: { ...NU.ciel, zen: "#16205A", mil: "#3A4A92", hor: "#C87A8A", nuages: 0.4 }, envI: 0.26, hemi: ["#B8A8D8", "#6A4A4E", 0.6], soleil: { dir: [-0.45, 0.7, 0.8], c: "#C8C4F4", i: 0.8, ombre: 0.45 }, appoint: ["#FFE0C4", 0.22], lampes: [{ p: [-0.5, 1.9, -1.7], c: "#FFC070", i: 5, dd: 6 }, { p: [1.6, 3.6, 1.8], c: "#FFD0A0", i: 7, dd: 7 }, { p: [-1.8, 2.6, -2.2], c: "#9AB0FF", i: 5, dd: 5 }, { p: [-2.8, 1.6, 1.6], c: "#8FC8FF", i: 3, dd: 5 }] };
  // le souvenir : lumière d'or, immensité pâle
  return { ...J, ciel: { ...J.ciel, zen: "#5E9AD4", mil: "#B4D4E6", hor: "#FBE8C4", sol: [0.25, 0.28, 0.93], solC: "#FFE2A8", nuages: 0.5, halo: 0.55 }, envI: 0.46, hemi: ["#E6E8F0", "#C8AE8E", 0.86], soleil: { dir: p === "pousser" ? [0.6, 0.75, 0.55] : [0.5, 0.7, -0.35], c: "#FFE0AC", i: 2.0, ombre: 0.55 }, appoint: ["#FFEFD8", 0.2] };
}
export const VIF: DefMonde<Donnees> = { acteurs, sujets, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, effets: (d, T, cam, ou) => vie(d, T, cam, ou), accroche: ["QUI SONNE", "COMME ÇA ?"], jaune: [1], yAccroche: 0.13 };
export const DEF: DefMonde<Donnees> = { ...VIF, effets: (d, T, cam, ou) => { const L = vie(d, T, cam, ou); eauxEnBlocs(L, d, T, ou); return L; } };
