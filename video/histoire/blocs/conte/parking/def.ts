/** « Le parking des derniers voyages » (parking-voiture) — le monde : quel lieu, quelles lumières. Un parking gris et froid, l'été en or qui sort des vitres. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs, anglePorte } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, MINI, V, k01, lieuDe, planDe, type Donnees, type V3 } from "./histoire";
import { fixe } from "./lieux";

const OR = "#FFC04A", BLEU = "#8AB8FF";
/** Miniatures : champ en « ,07 » (T est arrondi, le champ ne l'est pas). */
export const miniature = (cam: { fov?: number }): boolean => Math.abs(((cam.fov ?? 0) % 1) - 0.07) < 1e-6;
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const n = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, p = planDe(d, T), e = E(d);
  if (ou === "box") {
    const k = p === "ouvre" || p === "dehors" || p === "dedans" || p === "mini1" ? anglePorte(d, T) / 1.2 : 0;
    return { ...n, ciel: { ...n.ciel, zen: "#3A4458", mil: "#5A6478", hor: "#7A8498" }, envI: 0.34, hemi: ["#C4D0E8", "#6A6E80", 0.72], soleil: { dir: [0.34, 0.82, 0.78], c: "#F2F4FF", i: 1.25, ombre: 0.6 }, appoint: ["#FFF2E0", 0.17], lampes: [{ p: [2.5, 2.1, -0.2], c: OR, i: 11 + 16 * k, dd: 8 }, { p: [-2.5, 2.1, 0.4], c: OR, i: 10, dd: 7 }, { p: [0.4, 1.5, 4.2], c: OR, i: 8, dd: 7 }, { p: [-6, 2.4, 3.6], c: BLEU, i: 9, dd: 8 }, { p: [6.2, 2.4, 3.6], c: "#FF9A6A", i: 9, dd: 8 }, { p: [0.6, 1.9, -0.9], c: "#FFD888", i: 7 * k, dd: 5 }] };
  }
  if (ou === "allee") {
    const c = p === "ascenseur" ? k01(T, e.portes, e.portes + 0.6) : 1; return { ...n, ciel: { ...n.ciel, zen: "#3A4458", mil: "#5A6478", hor: "#7A8498" }, envI: 0.3, hemi: ["#BCC8E2", "#5E6276", 0.66], soleil: { dir: p === "allee" ? [0.3, 0.85, -0.35] : [0.25, 0.8, -0.8], c: "#F2F4FF", i: 1.05, ombre: 0.55, zone: 16 }, appoint: ["#FFF0E0", 0.17], lampes: p === "ascenseur" ? [{ p: [0, 2.9, 3.2], c: "#FFE2B0", i: 8 * (0.3 + 0.7 * c), dd: 6 }, { p: [-2.6, 1.8, -1.2], c: OR, i: 10, dd: 7 }, { p: [2.6, 1.8, -1.2], c: BLEU, i: 10, dd: 7 }] : [{ p: [-2.5, 1.8, -5.4], c: "#FFB06A", i: 10, dd: 7 }, { p: [2.5, 1.8, -5.4], c: BLEU, i: 10, dd: 7 }, { p: [-2.5, 1.8, -11.6], c: "#5AD8E8", i: 10, dd: 8 }, { p: [2.5, 1.8, -11.6], c: "#FF9A70", i: 10, dd: 8 }, { p: [-2.4, 1.8, -20], c: OR, i: 12, dd: 9 }, { p: [2.4, 1.8, -20], c: "#FFA8CC", i: 12, dd: 9 }] };
  }
  if (ou === "ete" || ou === "bouchon") {
    const gris = ou === "bouchon" ? 1 : 0, sourd = p === "coton" || p === "entendu" ? 1 - k01(T, e.son - 0.05, e.son + 0.1) : 0;
    return { ...j, ciel: { ...j.ciel, zen: "#2E8AE0", mil: "#8AD0F4", hor: gris ? "#F6E0B0" : "#FFE2A0", sol: p === "retro" ? [0.2, 0.25, 0.8] : [0.35, 0.3, -0.85], solC: "#FFE2A0", halo: 0.5, disque: 0.6, nuages: 0.45 }, envI: 0.5, hemi: ["#D8ECFF", "#E0C88A", 0.95 - 0.12 * sourd], soleil: { dir: p === "retro" ? [0.4, 0.7, -0.5] : [0.42, 0.62, 0.72], c: "#FFE8B8", i: 2.5, ombre: 0.55, zone: 13 }, appoint: ["#FFF0D8", 0.3], lampes: [{ p: [0, 2.2, 1.5], c: "#FFE2B0", i: 5, dd: 5 }, { p: [0, 2.3, -0.7], c: "#FFD898", i: 3.6, dd: 4 }] };
  }
  if (ou === "retro") return { ...n, envI: 0.35, hemi: ["#E0E8FF", "#8A7A6A", 0.9], soleil: { dir: [0.35, 0.6, 0.9], c: "#FFF2E0", i: 1.7, ombre: 0.3 }, appoint: ["#FFF2E2", 0.24] };
  return { ...n, ciel: { ...ECLAIRAGES.interieurNuit.ciel }, envI: 0.3, hemi: ["#FFE8C8", "#A87A5A", 0.72], soleil: { dir: [0.42, 0.7, 0.85], c: "#FFE6C0", i: 1.55, ombre: 0.55 }, appoint: ["#FFEFDC", 0.2], lampes: [{ p: [-0.1, 3.8, -1.0], c: "#FFD08A", i: 9, dd: 8 }, { p: [1.66, 3.0, -4.6], c: "#C8E0FF", i: 5, dd: 5 }] };
}
/** La verte est une héroïne : on la garde entière là où on la regarde. */
const PLAN_VERTE = ["ouverture", "notre", "bouchons", "question"];
export const sujets = (d: Donnees, T: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> => (PLAN_VERTE.includes(planDe(d, T)) || T >= MINI + 1.5 ? [{ id: "la verte", boites: [{ c: [0, 1.6, 1.4], h: [1.6, 1.0, 1.2] }, { c: [0, 0.9, 0], h: [1.5, 0.6, 2.0] }] }] : []);
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, sujets,
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.135; return effets(d, T, cam, ou); },
  accroche: ["ELLE VA OÙ ?!"], jaune: [0], yAccroche: 0.135,
};
void V;
