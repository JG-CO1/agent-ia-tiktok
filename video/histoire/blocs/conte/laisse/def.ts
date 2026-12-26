/** « Règle n°36 » (regle-laisse) — le monde : un beau jour d'hiver plein de soleil, une cuisine claire qui s'éteint et se rallume (d'un seul mouvement, jamais un éclair), des souvenirs dorés, la rue, le garage. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { acteurs } from "./acteurs";
import { melC } from "./couleurs";
import { effets, miniature, mobile, sujets } from "./effets";
import { E, H, MINI, gris, k01, lieuDe, mel, type V3 } from "./histoire";
import { fixe } from "./lieux";

type Lampe = NonNullable<Eclairage["lampes"]>[number];
const l = (p: V3, c: string, i: number, dd: number): Lampe => ({ p, c, i, dd });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { jour, interieur } = ECLAIRAGES, pl: string = T >= MINI ? "mini" : H.seg(d, T);
  const beau: Eclairage = { ...jour, ciel: { ...jour.ciel, zen: "#3E8EE0", mil: "#A6D2F6", hor: "#FFE9C4", nuages: 0.45, sol: [-0.5, 0.6, 0.5], solC: "#FFF0C8" }, envI: 0.46, hemi: ["#E2EEFF", "#C8AE94", 0.82], soleil: { dir: [-0.55, 0.8, 0.62], c: "#FFEBC4", i: 2.15, ombre: 0.6, zone: 13 }, appoint: ["#FFF4E4", 0.2], lampes: [] };
  if (ou === "rue") return { ...beau, soleil: { ...beau.soleil, zone: pl === "rue" ? 18 : 13 } };
  if (ou === "garage") {
    const or = pl === "velo0"; return { ...beau, ciel: { ...beau.ciel, hor: or ? "#FFD890" : "#FFE9C4" }, envI: 0.42, hemi: or ? ["#FFE4B8", "#B88858", 0.85] : ["#FFF0DA", "#B89A7C", 0.9], soleil: { dir: [-0.42, 0.72, 0.8], c: or ? "#FFCE84" : "#FFE6BC", i: or ? 1.75 : 1.65, ombre: 0.5, zone: 12 }, appoint: ["#FFF0DC", 0.24], lampes: [l([-2.6, 3.9, 2.8], or ? "#FFC46A" : "#FFDFA8", 11, 9), l([2.8, 3.9, 2.4], or ? "#FFB45A" : "#FFDFA8", 11, 9), l([0, 4.2, -5.0], "#FFF0D0", 16, 10)] };
  }
  // la cuisine : `g` = éteinte (0..1) ; souvenirs dorés à part
  const or = ["savait", "pain", "rideaux"].includes(pl), e = E(d), g = T >= MINI ? 0 : or ? 0 : ou === "terne" ? 1 : ou === "vague" ? 1 - k01(T, e.dix - 0.1, e.dix + 0.95) : Math.min(0.72, gris(d, T) * 0.9), c = (a: string, b: string) => melC(a, b, g);
  if (or) return { ...interieur, envI: 0.36, hemi: ["#FFE2B0", "#B87E50", 0.88], soleil: { dir: pl === "rideaux" ? [0.35, 0.75, 0.9] : [-0.5, 0.8, 0.75], c: "#FFCF88", i: 1.75, ombre: 0.5, zone: 10 }, appoint: ["#FFE8C4", 0.24], lampes: [l([-2.0, 3.2, -3.5], "#FFD890", 12, 8), l([2.3, 1.7, -2.6], "#FF9A4A", 8, 6), l([0.4, 3.9, 2.4], "#FFD8A0", 9, 9)] };
  return { ...interieur, envI: mel(0.42, 0.3, g), hemi: [c("#FFF2DC", "#C4CCDC"), c("#C08E66", "#7E7C84"), mel(0.9, 0.8, g)], soleil: { dir: [-0.5, 0.8, 0.8], c: c("#FFE6B8", "#D4DCEC"), i: mel(1.7, 1.12, g), ombre: 0.5, zone: 11 }, appoint: [c("#FFF2E0", "#EEF0F8"), 0.23], lampes: [l([-2.0, 3.1, -3.4], c("#FFF0C8", "#B8C8E4"), mel(11, 7, g), 8), l([2.3, 1.7, -2.6], "#FF9A4A", mel(7, 0.8, g), 6), l([0.1, 3.75, 1.2], c("#FFE2B0", "#D0D4E0"), mel(9, 5.5, g), 9)] };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, sujets,
  // miniatures (ouverture en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.13; return effets(d, T, cam, ou); },
  accroche: ["ELLE LA TIENT COMMENT ?!"], jaune: [0], yAccroche: 0.13,
};
