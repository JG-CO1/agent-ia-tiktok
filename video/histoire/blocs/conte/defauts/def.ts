/** « Le marché aux défauts » (marche-defauts) — la définition du monde : qui, où, quoi, quelle lumière. PUR. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile, sujets } from "./effets";
import { E, MINI, k01, lieuDe, mel, planDe, type Donnees, type Lieu } from "./histoire";
import { fixe } from "./lieux";

const MIEL = "#FFD69A", OR = "#FFB45C", LUNE = "#A8BCFF";
/** Les miniatures se reconnaissent à la décimale de leur champ (x,07) : pas d'accroche dessus. */
export const miniature = (cam: { fov: number }): boolean => Math.abs(((cam.fov ?? 0) % 1) - 0.07) < 1e-6;
const MATIN = { ...ECLAIRAGES.jour.ciel, zen: "#4E9ADC", mil: "#A4D2F2", hor: "#FFF0D0", sol: [-0.6, 0.45, 0.6] as [number, number, number], solC: "#FFF0CC", nuages: 0.6 };
const SOIR = { ...ECLAIRAGES.soir.ciel, zen: "#4C5AA8", mil: "#E8928A", hor: "#FFD08A", nuages: 0.5, disque: 0 };
const NUIT = ECLAIRAGES.interieurNuit.ciel;

export function lumiere(d: Donnees, T: number, q: string): Eclairage {
  const ou = q as Lieu, pl = planDe(d, T), e = E(d), L: Lampe[] = [];
  switch (ou) {
    case "etal": case "rang": case "allee": {
      const x = pl === "etals" ? -4.6 : pl === "retard" ? 4.6 : pl === "timidite" ? 9.2 : 0; if (ou !== "allee") L.push({ p: [x - 2.2, 3.4, 4.0], c: "#FFE8C4", i: 13, dd: 10 }, { p: [x + 2.4, 3.3, 3.8], c: "#FFDFA8", i: 10, dd: 10 }, { p: [x, 3.0, 3.0], c: "#FFE2B0", i: 6, dd: 8 }); if (T >= MINI) L.push({ p: [0.2, 2.3, 4.6], c: "#FFF2DC", i: Math.round(T) === MINI + 1 ? 2.5 : 12, dd: 9 });
      return { ...ECLAIRAGES.jour, ciel: MATIN, envI: 0.5, hemi: ["#D8EAFF", "#E0C49A", 0.92], soleil: { dir: ou === "allee" ? [-0.5, 0.62, 0.7] : [-0.62, 0.72, 0.85], c: "#FFE4B0", i: 2.55, ombre: 0.7, zone: ou === "allee" ? 17 : 11 }, appoint: ["#FFF4E2", 0.2], lampes: L };
    }
    case "etalSoir": case "alleeSoir": L.push({ p: [-1.2, 3.0, 3.4], c: "#FFC890", i: 15, dd: 10 }, { p: [1.7, 2.6, 0.7], c: OR, i: 6, dd: 6 }, { p: [0.4, 2.0, 2.6], c: "#FFD8B0", i: 4 * (pl === "montre" ? 1.5 : 1), dd: 6 }, { p: [-3.4, 3.4, -4.4], c: OR, i: 18, dd: 10 }, { p: [3.4, 3.4, -7], c: OR, i: 18, dd: 10 }); return { ...ECLAIRAGES.soir, ciel: SOIR, envI: 0.46, hemi: ["#F2BEB4", "#7A5670", 0.82], soleil: { dir: [-0.7, 0.42, 0.62], c: "#FFA862", i: 2.2, ombre: 0.6, zone: ou === "alleeSoir" ? 17 : 11 }, appoint: ["#FFE0CC", 0.22], lampes: L };
    case "chemin0": case "chemin1": case "chemin2": { const s = Number(ou[6]); return { ...ECLAIRAGES.jour, ciel: { ...MATIN, zen: ["#5AA4E4", "#3E8EDC", "#6A9ACC"][s], mil: ["#B4DAF4", "#98CCF2", "#C8D8E0"][s], hor: ["#FFF2E2", "#FFF4D8", "#FFE4B8"][s] }, envI: 0.5, hemi: ["#DCECFF", ["#D8DCA8", "#D8D098", "#E8C08A"][s], 0.92], soleil: { dir: [-0.5, 0.74, 0.8], c: ["#FFF2DA", "#FFEEC4", "#FFD69A"][s], i: 2.5, ombre: 0.68, zone: 12 }, appoint: ["#FFF6EA", 0.2], lampes: [] }; }
    case "ecole": { const u = T - e.flash, f = u > 0 ? Math.exp(-u / 0.1) : 0; return { ...ECLAIRAGES.jour, ciel: MATIN, envI: 0.48, hemi: ["#DCECFF", "#DCC4A0", 0.95], soleil: { dir: [-0.5, 0.8, 0.8], c: "#FFEFD0", i: 2.3 + 1.2 * f, ombre: 0.65, zone: 12 }, appoint: ["#FFF6EA", 0.2], lampes: [] }; }
    case "cuisine": L.push({ p: [-2.6, 3.9, 2.6], c: MIEL, i: 14, dd: 10 }, { p: [2.6, 3.7, 2.8], c: MIEL, i: 13, dd: 10 }, { p: [0, 3.2, -2.3], c: "#FFF2D8", i: 7, dd: 6 }, { p: [1.95, 4.2, 0.1], c: "#FFDCA0", i: 7, dd: 7 }); return { ...ECLAIRAGES.interieur, envI: 0.42, hemi: ["#FFF0D4", "#C89868", 0.86], soleil: { dir: [-0.5, 0.8, 0.85], c: "#FFE2B0", i: 1.75, ombre: 0.62, zone: 10 }, appoint: ["#FFF2E0", 0.22], lampes: L };
    case "escalier": L.push({ p: [0, 4.3, 2.8], c: MIEL, i: 14, dd: 10 }, { p: [-1.2, 3.6, 4.6], c: MIEL, i: 9, dd: 9 }, { p: [0, 5.2, -4.4], c: "#FFF2D8", i: 12, dd: 9 }); return { ...ECLAIRAGES.interieur, envI: 0.42, hemi: ["#FFF0D4", "#C89868", 0.88], soleil: { dir: [-0.12, 0.8, 0.9], c: "#FFE2B0", i: 1.5, ombre: 0.55, zone: 11 }, appoint: ["#FFF2E0", 0.22], lampes: L };
    // PARFAITE : la même maison, une lumière froide, propre, sans une ombre de travers
    case "cuisineNette": case "escalierNet": case "couloir": L.push({ p: [-1.5, 3.9, 3.2], c: "#E4F0FF", i: 9, dd: 10 }, { p: [1.5, 3.9, 3.2], c: "#E4F0FF", i: 9, dd: 10 }, { p: [0, ou === "couloir" ? 4.2 : 4.6, ou === "couloir" ? -5.4 : -2.4], c: "#D8EAFF", i: 11, dd: 9 }); if (ou === "couloir") L.push({ p: [0, 4.4, 0.4], c: "#E8F2FF", i: 9, dd: 8 }); return { ...ECLAIRAGES.interieur, ciel: { ...ECLAIRAGES.gris.ciel }, envI: 0.5, hemi: ["#E6F2FF", "#B8C8D4", 1.0], soleil: { dir: [0, 0.8, 0.95], c: "#E8F2FF", i: ou === "couloir" ? 0.5 : 1.25, ombre: 0.4, zone: 11 }, appoint: ["#F2F8FF", 0.22], lampes: L };
    case "couloirSoir": L.push({ p: [0, 3.9, -4.2], c: OR, i: pl === "personne" ? 11 : 9, dd: 7 }, { p: [0, 3.2, -8.0], c: LUNE, i: 9, dd: 7 }, { p: [0.6, 3.4, 3.4], c: pl === "personne" ? "#9AB0FF" : MIEL, i: pl === "personne" ? 9 : 11, dd: 9 }, { p: [-0.8, 3.0, 0.2], c: "#C8D2FF", i: pl === "personne" ? 10 : 6, dd: 7 }, ...(pl === "personne" ? [{ p: [0.7, 2.5, -1.2] as [number, number, number], c: "#FFD8B4", i: 10, dd: 5 }] : [])); return { ...ECLAIRAGES.interieurNuit, ciel: NUIT, envI: 0.4, hemi: ["#B4C0EC", "#6A5C74", 0.95], soleil: { dir: [0.1, 0.8, 0.9], c: LUNE, i: 0.4, ombre: 0.4, zone: 11 }, appoint: ["#FFE4CC", 0.2], lampes: L };
    case "porte": { const o = k01(T, e.roule9 - 0.1, e.roule9 + 0.15); L.push({ p: [0.9, 1.6, -0.1], c: OR, i: 7 + 5 * o, dd: 6 }, { p: [0.4, 0.7, 1.5], c: "#FFC878", i: 3 + 2 * o, dd: 5 }, { p: [-2.6, 3.4, 3.2], c: "#93A8FF", i: 9, dd: 9 }, { p: [2.9, 3.0, 3.0], c: "#B4C2FF", i: 8, dd: 8 }, { p: [0.4, 2.2, 3.8], c: "#FFD8A8", i: 5, dd: 7 }); return { ...ECLAIRAGES.interieurNuit, ciel: NUIT, envI: 0.32, hemi: ["#93A6EC", "#584A6A", 0.76], soleil: { dir: [0.4, 0.8, 0.8], c: LUNE, i: 0.7, ombre: 0.5, zone: 10 }, appoint: ["#FFE4CC", 0.2], lampes: L }; }
    default: { // le soir, une seule lampe au-dessus de la table : elle fait le tour de la pièce
      const eff = pl === "effet" ? 1 : 0, dou = pl === "soir" || pl === "poche" ? 1 : 0; L.push({ p: ou === "seuil" ? [0.2, 4.4, 1.2] : [0.1, 4.2, 0.4], c: "#FFCB82", i: 19 + 3 * eff, dd: 12 }, { p: [-2.7, 2.7, 3.4], c: "#FFC080", i: 11, dd: 9 }, { p: [2.5, 2.9, 3.6], c: "#FFD29A", i: 11, dd: 9 }, { p: [0, 3.0, -2.4], c: mel(0, 1, dou) > 0.5 ? "#A8BCFF" : "#FFC07A", i: 7, dd: 7 }, { p: [0.2, 1.4, 3.4], c: "#FFDDB0", i: 4, dd: 6 });
      return { ...ECLAIRAGES.interieurNuit, ciel: NUIT, envI: 0.34, hemi: ["#FFDDB4", "#8E5A48", 0.74], soleil: { dir: [-0.25, 0.95, 0.72], c: "#FFD6A0", i: 1.05, ombre: 0.6, zone: 10 }, appoint: ["#FFE8CC", 0.22], lampes: L };
    }
  }
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere, sujets,
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.155; return effets(d, T, cam, ou); },
  accroche: ["IL PREND", "QUOI ?!"], jaune: [1], yAccroche: 0.155,
};
