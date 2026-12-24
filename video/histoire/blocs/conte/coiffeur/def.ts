/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel, type V3 } from "../fleurs/poses";
import { DANSEUR, JEUNE_P, acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, H, LAMPE, lieuDe } from "./histoire";
import { ETAGE, fixe } from "./lieux";

const CH = "#FFD69A", OR = "#FFCB62";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = H.seg(d, T), n = ECLAIRAGES.interieurNuit, i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour;
  if (ou === "salon") return { ...i, ciel: { ...j.ciel, zen: "#4A98E8", mil: "#9AD2F6", hor: "#FFF0CC", nuages: 0.5 }, envI: 0.36, hemi: ["#FFF4E4", "#B89078", 0.78], soleil: { dir: [0.24, 0.8, 0.9], c: "#FFEACB", i: 1.6, ombre: 0.6 }, appoint: ["#FFF4E8", 0.16], lampes: [{ p: [-3.0, 3.3, -1.0], c: CH, i: 7, dd: 6 }, { p: [1.5, 3.3, -1.0], c: CH, i: 7, dd: 6 }] };
  if (ou === "pluie") return { ...i, ciel: { ...ECLAIRAGES.gris.ciel, zen: "#4A5A74", mil: "#7A8CA4", hor: "#A8B4C4" }, envI: 0.26, hemi: ["#B8CCE8", "#6A5A5A", 0.62], soleil: { dir: [0.22, 0.8, 0.85], c: "#DCE6FA", i: 0.95, ombre: 0.5 }, appoint: ["#FFEBD8", 0.18], lampes: [{ p: [-3.0, 3.3, -1.0], c: "#FFC070", i: 9, dd: 6 }, { p: [1.3, 3.4, -0.6], c: "#FFC070", i: 9, dd: 6 }] };
  if (ou === "miroirs" || ou === "feuilles") return { ...i, envI: 0.36, hemi: ["#FFF2E0", "#B08A74", 0.78], soleil: { dir: [-0.24, 0.8, 0.9], c: "#FFEACB", i: 1.6, ombre: 0.6 }, appoint: ["#FFF4E8", 0.16], lampes: [{ p: [0, 3.2, ou === "miroirs" ? -2.0 : 0.6], c: CH, i: 5, dd: 6 }, { p: [-2.6, 3.0, 0.4], c: CH, i: 6, dd: 6 }, { p: [2.8, 3.0, 0.6], c: CH, i: 6, dd: 6 }] };
  if (ou === "facade" || ou === "rue" || ou === "ecole") return { ...j, ciel: { ...j.ciel, zen: "#4A98E8", mil: "#9AD2F6", hor: "#FFF0CC", nuages: 0.5 }, envI: 0.45, hemi: ["#D8ECFF", "#D8B894", 0.85], soleil: { dir: [ou === "facade" ? 0.5 : -0.55, 0.85, 0.65], c: "#FFEBC4", i: 2.2, ombre: 0.7, zone: 16 }, appoint: ["#FFF4E6", 0.15], lampes: ou === "facade" ? [{ p: [-1.4, 3.1, -2.4], c: CH, i: 9, dd: 7 }, { p: [2.1, 3.1, -2.4], c: CH, i: 9, dd: 7 }, { p: [0.4, 2.8, -1.0], c: "#FFF0D8", i: 6, dd: 5 }] : [] };
  if (ou === "entree" || ou === "palier" || ou === "sofa") return { ...i, envI: 0.33, hemi: ["#FFF0DA", "#A87E62", 0.75], soleil: { dir: [ou === "sofa" ? -0.24 : 0.24, 0.8, 0.9], c: "#FFE8C4", i: 1.5, ombre: 0.55 }, appoint: ["#FFF2E4", 0.17], lampes: ou === "entree" ? [{ p: [0.2, 3.5, -0.6], c: CH, i: 5, dd: 6 }, { p: [2.3, 2.8, -0.6], c: CH, i: 5, dd: 5 }] : ou === "palier" ? [{ p: [0, 3.6, -0.6], c: CH, i: 6, dd: 6 }, { p: [0, 2.6, -2.8], c: "#FFC880", i: 7, dd: 4 }] : [{ p: [2.3, 2.8, -0.9], c: CH, i: 6, dd: 5 }, { p: [-2.2, 3.2, 1.0], c: "#FFE0C0", i: 6, dd: 6 }] };
  if (ou === "maquette") return { ...ECLAIRAGES.nuit, envI: 0.3, hemi: ["#8A9AE0", "#4A4A6E", 0.85], soleil: { dir: [-0.5, 0.85, 0.25], c: "#B8C4FF", i: 1.15, ombre: 0.6, zone: 18 }, appoint: ["#D8DCFF", 0.1], lampes: [{ p: [0.35, 1.6, 5.0], c: "#FFC060", i: 5, dd: 5 }, { p: [-0.3, 1.6, -2.6], c: "#FFC060", i: 5, dd: 5 }] };
  if (ou === "scene") return { ...n, envI: 0.24, hemi: ["#D8A0C8", "#6A3A4A", 0.55], soleil: { dir: [0.25, 0.8, 0.8], c: "#FFE6BE", i: 1.25, ombre: 0.6 }, appoint: ["#FFEBD2", 0.17], lampes: [{ p: [DANSEUR[0] - 0.8, 4.4, DANSEUR[2] + 1.6], c: "#FFEFC8", i: 14, dd: 8 }, { p: [JEUNE_P[0] + 0.6, 4.4, JEUNE_P[2] + 1.6], c: "#FFE2A0", i: 13, dd: 8 }, { p: [0, 1.0, -3.6], c: OR, i: 12, dd: 7 }, { p: [-3.2, 2.6, -1.5], c: "#FF7AA8", i: 9, dd: 6 }, { p: [3.4, 2.6, -1.2], c: "#FF9A5A", i: 9, dd: 6 }] };
  if (ou === "soirs") { const L = [0, 1, 2].map((k) => ({ p: [0.62, ETAGE(k) + 2.95, 1.15] as V3, c: "#FFD090", i: 6.5 * k01(T, e.soirs[k] - 0.03, e.soirs[k] + 0.05), dd: 5 })); return { ...n, envI: 0.2, hemi: ["#A8A0D8", "#5A4050", 0.42], soleil: { dir: [0.3, 0.7, 0.9], c: "#FFE2C0", i: 0.75, ombre: 0.5, zone: 16 }, appoint: ["#FFE8D0", 0.16], lampes: L }; }
  // la cuisine, le soir : une seule lampe, basse, chaude
  const or = p === "s10p3" ? k01(T, e.meches[0], e.meches[0] + 0.5) : ou === "envol" ? 1 : 0, v = ou === "envol" ? k01(T, e.deborde + 0.3, e.deborde + 0.9) : 0;
  return { ...n, envI: 0.25, hemi: ["#C8B8E8", "#8A5A4A", 0.6], soleil: { dir: [0.22, 0.8, 0.9], c: "#FFE4C4", i: 1.05, ombre: 0.55 }, appoint: ["#FFE8D0", 0.2], lampes: [{ p: [LAMPE[0] + 0.3, LAMPE[1] - 0.5, LAMPE[2] + 1.2], c: "#FFD090", i: 11 * (1 - 0.3 * v), dd: 8 }, { p: [-2.3, 3.0, -0.6], c: "#FFC078", i: 6, dd: 6 }, { p: [2.4, 3.0, -0.2], c: "#FFC078", i: 6, dd: 6 }, { p: [-1.6, 1.2, 1.4], c: OR, i: 4 * or, dd: 5 }, p === "s9p2" ? { p: [1.35, 2.5, 0.1], c: "#FFE2BC", i: 6, dd: 5 } : { p: [1.6, 1.2, 1.4], c: OR, i: 4 * or, dd: 5 }, { p: [0, 2.4, -1.7], c: OR, i: mel(0, 7, or), dd: 5 }] };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["IL COUPE QUOI ?!"], jaune: [], yAccroche: 0.125,
};
