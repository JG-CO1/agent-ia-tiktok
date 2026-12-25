/** « Règle n°35 » (regle-gant) — le monde : fin de journée d'hiver (soleil bas doré, ombres bleues), cuisine à la lampe, foire d'autrefois tout en lampions, soir de fête. L'effet : UNE descente de lumière, UNE montée, jamais un éclair. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { mel } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, miniature, mobile, sujets } from "./effets";
import { H, MAN, MINI, lieuDe, lumCuisine, lumFoire, type V3 } from "./histoire";
import { fixe } from "./lieux";

type Lampe = NonNullable<Eclairage["lampes"]>[number];
const l = (p: V3, c: string, i: number, dd: number): Lampe => ({ p, c, i, dd });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { jour, soir, nuit, interieur, interieurNuit } = ECLAIRAGES, pl = T >= MINI ? "mini" : H.seg(d, T);
  const hiver: Eclairage = { ...jour, ciel: { ...jour.ciel, zen: "#4E86D0", mil: "#A9C8EE", hor: "#FFD9A6", nuages: 0.5, sol: [-0.6, 0.35, 0.5], solC: "#FFDDA0" }, envI: 0.46, hemi: ["#D6E4FF", "#AEBEDC", 0.8], soleil: { dir: [-0.62, 0.55, 0.6], c: "#FFD9A0", i: 2.15, ombre: 0.62, zone: 13 }, appoint: ["#FFF0DC", 0.18], lampes: [] };
  switch (ou) {
    case "parc": return { ...hiver, soleil: { ...hiver.soleil, dir: pl === "rouge" || pl === "doigt" ? [0.35, 0.6, -0.72] : [-0.62, 0.55, 0.6], i: pl === "rouge" || pl === "doigt" ? 1.8 : 2.15 }, lampes: pl === "rouge" || pl === "doigt" ? [l([2.2, 2.8, -2.6], "#FFE0B0", 7, 7)] : [] };
    case "rue": return { ...hiver, soleil: { ...hiver.soleil, dir: [-0.5, 0.75, 0.62], zone: pl === "guide" ? 17 : 13 }, ...(pl === "pieton" ? { ciel: { ...hiver.ciel, zen: "#C08A6A", mil: "#F0C89A", hor: "#FFE8C0" }, hemi: ["#FFE8CC", "#C8A890", 0.92], envI: 0.5 } : {}) };
    case "toits": return { ...hiver, soleil: { dir: [-0.6, 0.62, 0.3], c: "#FFD090", i: 2.2, ombre: 0.6, zone: 26 }, hemi: ["#C8D8FF", "#A6B8DC", 0.82] };
    case "ecole": case "pont": case "foirev": { const g = ou === "foirev"; return { ...hiver, ciel: { ...hiver.ciel, zen: g ? "#5F74B8" : "#5A86CC", mil: g ? "#C2B4DC" : "#B4C6EA", hor: g ? "#FFC69A" : "#FFD3A0" }, soleil: { ...hiver.soleil, dir: [-0.5, 0.5, 0.7], c: g ? "#FFC890" : "#FFD59C", i: g ? 1.75 : 2.05 }, lampes: ou === "ecole" ? [l([3.7, 4.0, 0.4], "#FFCB7A", 8, 8)] : [] }; }
    case "maison": return { ...soir, ciel: { ...soir.ciel, zen: "#4A56A6", mil: "#C08AB0", hor: "#FFB878", sol: [-0.7, 0.16, -0.6], nuages: 0.4 }, envI: 0.42, hemi: ["#D8CCF0", "#9AA0C8", 0.84], soleil: { dir: [-0.55, 0.5, 0.68], c: "#FFC896", i: 1.6, ombre: 0.55, zone: 13 }, appoint: ["#FFE8DA", 0.22], lampes: [l([1.0, 2.4, -4.4], "#FFC060", 14, 8), l([-4.6, 4.0, 0.2], "#FFCB7A", 14, 8), l([5.0, 4.0, 0.2], "#FFCB7A", 14, 8)] };
    case "piscine": return { ...interieur, ciel: { ...interieur.ciel }, envI: 0.5, hemi: ["#E8FAFF", "#7CC4D8", 1.0], soleil: { dir: [0.4, 0.8, 0.6], c: "#FFF6E0", i: 1.5, ombre: 0.5, zone: 11 }, appoint: ["#F4FCFF", 0.22], lampes: [l([0.6, 1.0, 3.6], "#9CE6FA", 6, 8)] };
    case "photo": return { ...interieur, envI: 0.42, hemi: ["#FFF0DC", "#C8B090", 0.95], soleil: { dir: [-0.35, 0.7, 0.9], c: "#FFE8C0", i: 1.6, ombre: 0.5, zone: 9 }, appoint: ["#FFF0E0", 0.22], lampes: [l([-0.5, 3.4, 3.6], "#FFE0B0", 9, 8)] };
    case "cuisine": {
      const k = lumCuisine(d, T); if (pl === "mini") return { ...interieurNuit, envI: 0.2, hemi: ["#9A90C0", "#5A4438", 0.46], soleil: { dir: [-0.5, 0.7, 0.8], c: "#FFD0A0", i: 0.7, ombre: 0.6, zone: 8 }, appoint: ["#FFE0C0", 0.2], lampes: [l([-0.5, 3.3, 0.7], "#FFC98A", 13, 8), l([3.4, 1.4, 0.2], "#FF8A3E", 7, 6), l([-1.9, 3.2, -3.6], "#7C98FF", 6, 7)] };
      return { ...interieurNuit, envI: 0.27 * k, hemi: ["#C8B4C0", "#8A6048", 0.68 * k], soleil: { dir: [-0.35, 0.8, 0.75], c: "#FFD9B0", i: 0.95 * k, ombre: 0.5, zone: 9 }, appoint: ["#FFE4C8", 0.2 * k], lampes: [l([-0.1, 3.3, -0.1], "#FFC582", 15 * k, 8.5), l([-0.6, 3.2, 3.2], "#FFD8B0", 11 * k, 9), l([3.3, 0.9, -0.5], "#FF8E40", 7 * k, 6), l([-1.75, 3.3, -3.7], "#8CA4FF", 5 * k, 6)] };
    }
    case "foire": {
      const k = lumFoire(d, T), s = pl === "seconde" ? 0.86 : 1; return { ...nuit, ciel: { ...nuit.ciel, zen: "#0C1238", mil: "#22307A", hor: "#5A4A9A" }, envI: mel(0.03, 0.34, k), hemi: ["#8E90D8", "#7A5A6A", mel(0.03, 0.66 * s, k)], soleil: { dir: [-0.4, 0.8, 0.7], c: "#C8C4FF", i: 0.95 * k * s, ombre: 0.5, zone: 14 }, appoint: ["#FFE0C4", 0.2 * k], lampes: [l([MAN[0], 4.6, MAN[2] + 4.6], "#FFC060", 46 * k, 16), l([0.2, 4.2, 5.6], "#FFD49A", 21 * k, 11), l([-4.2, 3.4, 0.6], "#FF9A5A", 16 * k, 10), l([4.4, 3.4, 0.4], "#FFB870", 16 * k, 10), l([0.4, 3.9, 0.3], "#FFCB8A", 10 * k, 8)] };
    }
    case "stand": return { ...nuit, ciel: { ...nuit.ciel, zen: "#0E1540", mil: "#2A3684", hor: "#6A54A0" }, envI: 0.36, hemi: ["#A09CE0", "#8A6470", 0.72], soleil: { dir: [-0.4, 0.8, 0.7], c: "#D0C8FF", i: 0.9, ombre: 0.5, zone: 10 }, appoint: ["#FFE4CC", 0.22], lampes: [l([0.1, 3.5, 3.0], "#FFD49A", 13, 9), l([-3.2, 3.2, 0.6], "#FFB060", 9, 8), l([3.0, 3.2, 0.4], "#FF9A6A", 8, 8), l([-5.2, 4.2, -5.0], "#FFC060", 26, 12)] };
    default: return { ...nuit, ciel: { ...nuit.ciel, zen: "#18225E", mil: "#4E4C9E", hor: "#E890A0", nuages: 0.3 }, envI: 0.42, hemi: ["#A8A8EC", "#8C7A9A", 0.84], soleil: { dir: [-0.45, 0.8, 0.65], c: "#FFD4B0", i: 1.25, ombre: 0.5, zone: pl === "chaine" ? 17 : 13 }, appoint: ["#FFE6D0", 0.22], lampes: [l([-0.4, 4.2, pl === "demain" ? 6.4 : 4.6], "#FFD9A8", 15, 11), l([-3.6, 3.9, -2.2], "#FFC060", 15, 10), l([3.6, 3.9, -2.2], "#FFC060", 15, 10), l([0, 4.2, -8.6], "#FFB870", 22, 12), l([0, 4.4, -16], "#FFB870", 22, 13)] };
  }
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, sujets,
  // miniatures (ouverture en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.13; return effets(d, T, cam, ou); },
  accroche: ["IL M'EMMÈNE OÙ ?!"], jaune: [0], yAccroche: 0.13,
};
