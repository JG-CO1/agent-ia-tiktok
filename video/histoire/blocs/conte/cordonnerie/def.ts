/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, miniature, mobile, saison } from "./effets";
import { E, EMP, H, lieuDe } from "./histoire";
import { fixe } from "./lieux";

const CH = "#FFD08A", OR = "#FFC04A";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = H.seg(d, T), i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, aut = { ...j.ciel, zen: "#4A96E0", mil: "#9AD0F2", hor: "#FFE6B8", nuages: 0.5 };
  if (ou === "chambre") return { ...i, envI: 0.36, hemi: ["#FFF4E4", "#B89078", 0.8], soleil: { dir: [-0.45, 0.8, 0.75], c: "#FFE6BC", i: 1.7, ombre: 0.6 }, appoint: ["#FFF4E8", 0.17], lampes: [{ p: [2.1, 3.0, -4.3], c: "#FFD890", i: 9, dd: 6 }, { p: [0.4, 3.7, 0.4], c: CH, i: 5, dd: 6 }] };
  if (ou === "cordonnerie") { const f = p === "s4p3" ? k01(T, e.film, e.film + 0.7) : 0; return { ...i, envI: 0.24, hemi: ["#FFD9A8", "#8A4A2A", 0.6], soleil: { dir: [0.3, 0.8, 0.9], c: "#FFDCA8", i: 1.15, ombre: 0.55 }, appoint: ["#FFE8CC", 0.18], lampes: [{ p: [0.9, 3.45, 0.35], c: "#FFC46A", i: 11, dd: 7 }, { p: [-2.0, 2.4, 0.6], c: "#FF9A4A", i: 5, dd: 5 }, { p: [2.1, 3.2, -0.9], c: "#FFB060", i: 5, dd: 5 }, { p: [0.7, 3.1, 1.3], c: OR, i: 7 * f, dd: 5 }, { p: [-0.7, 4.1, 1.0], c: OR, i: 5 * f, dd: 5 }] }; }
  if (ou === "appel") return { ...j, ciel: aut, envI: 0.34, hemi: ["#F2E0F0", "#A8806A", 0.72], soleil: { dir: [-0.6, 0.85, 0.7], c: "#FFE8C0", i: 1.7, ombre: 0.65, zone: 12 }, appoint: ["#FFF0E0", 0.17], lampes: [{ p: [2.3, 3.4, -0.9], c: "#FFB45A", i: 13, dd: 7 }, { p: [2.9, 1.9, 1.2], c: "#C88AFF", i: 5, dd: 5 }, { p: [0.9, 3.4, -1.9], c: "#FF9A7A", i: 6, dd: 5 }] };
  if (ou === "ecole") {
    const souv = p === "s9p1" || p === "s9p2" || p === "s10p1" || p === "s10p2", s = p === "s10p3" ? saison(d, T) : undefined, g = s ? Math.min(1, s.hiv * 0.8 + s.ete) : 0, or = p === "s8p2" ? k01(T, e.cle2, e.cle2 + 0.4) : p === "s10p3" ? k01(T, e.sais[0] + 0.3, e.fille) : p === "s13p1" ? 1 : 0;
    // soleil bas côté cour quand la caméra est dans la cour, côté rue sinon : les visages sont toujours éclairés
    const rue = p === "s7p2" || p === "s11p1" || p === "s11p2", dz = rue ? 0.75 : -0.75;
    return { ...j, ciel: souv ? { ...aut, zen: "#86AED0", mil: "#C8DCE0", hor: "#FFE8C4" } : { ...aut, nuages: mel(0.5, 0.85, g) }, envI: 0.44, hemi: [souv ? "#FFE8C8" : "#DCECFF", "#D8B48E", mel(0.86, 0.98, g)], soleil: { dir: [-0.5, 0.85, dz], c: souv ? "#FFDCA0" : "#FFE6BA", i: mel(2.1, 1.25, g), ombre: mel(0.68, 0.45, g), zone: 17 }, appoint: ["#FFF2E2", 0.16], lampes: [{ p: [EMP[0] - 0.1, 0.42, EMP[2] - 1.05], c: OR, i: 2.0 * or, dd: 4 }] };
  }
  return { ...j, ciel: aut, envI: 0.45, hemi: ["#DCEDFF", "#E0B488", 0.86], soleil: { dir: [ou === "quartier" ? 0.55 : ou === "pente" ? -0.5 : -0.45, 0.85, 0.7], c: "#FFE4B4", i: 2.2, ombre: 0.7, zone: 16 }, appoint: ["#FFF3E2", 0.15], lampes: [] };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["MES PIEDS ?!"], jaune: [], yAccroche: 0.125,
};
