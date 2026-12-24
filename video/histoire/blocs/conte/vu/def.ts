/** « Règle n°32 » (regle-vu) — le monde : quel lieu, quelles lumières. La rue du soir s'éclaire avec les lampions (une lumière qui monte, jamais un éclair). */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel } from "../fleurs/poses";
import { acteurs, teteDe } from "./acteurs";
import { effets, miniature, mobile } from "./effets";
import { COIN, H, X_PAPA, clarte, lieuDe, type V3 } from "./histoire";
import { fixe } from "./lieux";
import { vus } from "./vus";

const CH = "#FFD08A", LAMP = "#FFA24E";
const mc = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(mel(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, matin = { ...j.ciel, zen: "#3E92E8", mil: "#8FD0F8", hor: "#FFEBC0", nuages: 0.45 };
  if (ou === "cuisine") return { ...i, envI: 0.36, hemi: ["#FFF4DE", "#D8A878", 0.82], soleil: { dir: [-0.35, 0.8, 0.9], c: "#FFE8BE", i: 1.7, ombre: 0.55 }, appoint: ["#FFF4E6", 0.17], lampes: [{ p: [-2.0, 3.0, -1.2], c: "#FFE8B8", i: 7, dd: 6 }, { p: [0.1, 3.2, 1.2], c: CH, i: 5, dd: 6 }, { p: [2.8, 3.2, 0.4], c: CH, i: 4, dd: 5 }] };
  if (ou === "ville") return { ...j, ciel: matin, envI: 0.46, hemi: ["#DCEEFF", "#E0BE92", 0.88], soleil: { dir: [pl === "vedette" ? 0.75 : pl === "nait" || pl === "cligne" ? 0.35 : -0.45, 0.85, 0.75], c: "#FFEBC4", i: 2.2, ombre: 0.68, zone: 15 }, appoint: ["#FFF4E4", 0.15], lampes: [] };
  if (ou === "fenetre") { const v = pl === "fil"; return { ...j, ciel: matin, envI: 0.46, hemi: ["#DCEEFF", "#E0BE92", 0.88], soleil: { dir: v ? [-0.4, 0.75, -0.85] : [0.45, 0.8, 0.85], c: "#FFE8BC", i: v ? 2.3 : 2.1, ombre: 0.6, zone: v ? 12 : 9 }, appoint: ["#FFF4E4", 0.15], lampes: [{ p: [0.4, 3.0, -2.4], c: CH, i: 8, dd: 6 }, { p: [-1.4, 2.6, -1.8], c: "#CFE4FF", i: 4, dd: 5 }] }; }
  if (ou === "bain") return { ...i, envI: 0.38, hemi: ["#FFFAF2", "#C8D8D8", 0.86], soleil: { dir: [0.4, 0.85, 0.8], c: "#FFF2DA", i: 1.4, ombre: 0.5 }, appoint: ["#FFF6EE", 0.17], lampes: [{ p: [0.9, 3.9, 0.9], c: "#FFE8C0", i: 7, dd: 7 }, { p: [-2.0, 3.6, 0.6], c: "#D8F2FF", i: 4, dd: 6 }] };
  if (ou === "bus") return { ...j, ciel: matin, envI: 0.46, hemi: ["#EAF6FF", "#C8B8A8", 0.95], soleil: { dir: [0.7, 0.75, 0.6], c: "#FFEFCB", i: 1.7, ombre: 0.45, zone: 11 }, appoint: ["#FFF6EA", 0.17], lampes: [{ p: [0, 3.2, 1.2], c: "#FFF6E4", i: 5, dd: 6 }, { p: [0, 3.2, -3.0], c: "#FFF6E4", i: 7, dd: 7 }, { p: [0, 3.2, -6.4], c: "#FFF6E4", i: 6, dd: 6 }] };
  if (ou === "chantier" || ou === "pupille") {
    if (pl === "deux") return { ...ECLAIRAGES.gris, envI: 0.42, hemi: ["#B8C8DC", "#8A8480", 0.92], soleil: { dir: [-0.3, 0.9, 0.6], c: "#DCE8F6", i: 0.9, ombre: 0.35 }, appoint: ["#E8F0FF", 0.17], lampes: [{ p: [-1.6, 2.6, 1.4], c: "#FFD8A8", i: 5, dd: 6 }] };
    if (pl === "quarante") return { ...ECLAIRAGES.nuit, ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#142052", mil: "#26397A", hor: "#54689E" }, envI: 0.32, hemi: ["#7E96DC", "#5A5E86", 0.75], soleil: { dir: [0.5, 0.8, 0.5], c: "#B0C2FF", i: 0.9, ombre: 0.5 }, appoint: ["#FFE4C4", 0.19], lampes: [{ p: [1.9, 3.0, 1.5], c: "#FFC070", i: 13, dd: 8 }, { p: [-2.6, 3.4, -2.2], c: "#FFC070", i: 12, dd: 8 }] };
    return { ...j, ciel: { ...matin, zen: "#4A9AE6", nuages: 0.3 }, envI: 0.46, hemi: ["#E6F0FF", "#E8C08A", 0.9], soleil: { dir: [-0.45, 0.95, 0.65], c: "#FFE9BE", i: 2.1, ombre: 0.6 }, appoint: ["#FFF2DE", 0.16], lampes: [] };
  }
  if (ou === "calendrier") return { ...ECLAIRAGES.interieurNuit, envI: 0.36, hemi: ["#C8D4FF", "#A87A5A", 0.8], soleil: { dir: [0.2, 0.7, 0.9], c: "#FFE8CC", i: 1.1, ombre: 0.45, zone: 12 }, appoint: ["#FFF0DC", 0.15], lampes: [{ p: [0, 8.6, 2.6], c: CH, i: 22, dd: 9 }, { p: [0, 4.4, 3.4], c: CH, i: 18, dd: 9 }, { p: [-3.4, 1.8, 2.0], c: "#FFB060", i: 8, dd: 6 }, { p: [3.4, 1.8, 2.0], c: "#FFB060", i: 8, dd: 6 }] };
  // le soir : bleu, une lampe sous l'abri… puis les lampions
  const c = clarte(d, T), av = pl === "soir" ? 0 : 0, L: Lampe[] = [
    { p: [0.1, 3.15, 0.85], c: CH, i: mel(8, 7, c), dd: 6 }, { p: [3.2, 4.6, -3.4], c: "#FFC070", i: mel(16, 22, c), dd: 9 }, { p: [-4.1, 5.0, 0.7], c: "#FFC070", i: 15, dd: 9 },
    { p: [-2.0, mel(2, 5.2, c), 2.6], c: LAMP, i: 26 * c, dd: 12 }, { p: [2.4, mel(2, 5.0, c), 2.8], c: LAMP, i: 26 * c, dd: 12 }, { p: pl === "aussi" || pl === "longtemps" ? [COIN[0] - 0.4, 4.6, COIN[2] + 1.6] : [1.4, 5.6, -3.2], c: LAMP, i: 24 * c, dd: 12 },
  ];
  void av; void X_PAPA; void k01;
  return { ...ECLAIRAGES.nuit, ciel: { ...ECLAIRAGES.nuit.ciel, zen: mc("#141E5A", "#1E2466", c), mil: mc("#3A3F8E", "#6A4A8E", c), hor: mc("#B0708E", "#F2A070", c), nuages: 0.4, nuit: 0.8 }, envI: mel(0.36, 0.44, c), hemi: [mc("#7E8CDC", "#E8B498", c), mc("#4A4468", "#9A6A52", c), mel(0.86, 1.0, c)], soleil: { dir: [-0.35, 0.8, 0.75], c: mc("#A8B4FF", "#FFD2A0", c), i: mel(0.95, 1.25, c), ombre: 0.5, zone: pl === "aussi" ? 14 : 12 }, appoint: [mc("#E4E4FF", "#FFE6C8", c), 0.19], lampes: L };
}
type Bt = { c: V3; h: V3 };
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // le premier œil est un héros de l'ouverture : le contrôle de cadrage le garde entier
  sujets: (d, T) => { if (!["cereales", "gauche", "regarde"].includes(H.seg(d, T))) return []; const v = vus(d, T, { tete: (id, x) => teteDe(d, id, x) })[0]; if (!v) return []; const r = 0.35 * v.e, b = (y: number, h: number): Bt => ({ c: [v.p[0], v.p[1] + y, v.p[2]], h: [r, h, r] }); return [{ id: "oeil", boites: [b(0.12, 0.2), b(-0.12, 0.2), b(-0.36, 0.12)] }]; },
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["IL CLIGNE PAS"], jaune: [], yAccroche: 0.125,
};
