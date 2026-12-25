/** « Règle n°33 » (regle-numero) — le monde : quel lieu, quelles lumières. La cantine est froide quand elle est seule, et s'éclaire avec la tresse (une seule montée douce, jamais un éclair). */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, miniature, mobile } from "./effets";
import { E, H, clarte, lieuDe } from "./histoire";
import { fixe } from "./lieux";

const CH = "#FFD08A";
const mc = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(mel(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), j = ECLAIRAGES.jour, beau = { ...j.ciel, zen: "#3E92E8", mil: "#8FD0F8", hor: "#FFEBC0", nuages: 0.45 };
  if (ou === "cour") return { ...j, ciel: beau, envI: 0.46, hemi: ["#DCEEFF", "#E0BE92", 0.88], soleil: { dir: [pl === "nouvelle" ? -0.6 : 0.4, 0.85, 0.75], c: "#FFEBC4", i: 2.1, ombre: 0.62, zone: 12 }, appoint: ["#FFF4E4", 0.15], lampes: [] };
  if (ou === "rue") return { ...j, ciel: beau, envI: 0.46, hemi: ["#DCEEFF", "#E0BE92", 0.88], soleil: { dir: [-0.45, 0.85, 0.75], c: "#FFEBC4", i: 2.1, ombre: 0.62, zone: 13 }, appoint: ["#FFF4E4", 0.15], lampes: [] };
  if (ou === "toits") { const e = E(d), g = k01(T, e.eteint + 0.1, e.eteint + 0.9); return { ...j, ciel: { ...beau, nuages: 0.5 }, envI: mel(0.46, 0.4, g), hemi: [mc("#DCEEFF", "#C2D0EC", g), "#D8BE9A", 0.86], soleil: { dir: [-0.5, 0.8, 0.6], c: mc("#FFE8BC", "#F2E6D8", g), i: mel(2.1, 1.6, g), ombre: 0.62, zone: pl === "ciel" ? 30 : 13 }, appoint: ["#FFF4E4", 0.15], lampes: [] }; }
  if (ou === "chambre") return { ...ECLAIRAGES.interieurNuit, envI: 0.3, hemi: ["#8E9CE0", "#5A5076", 0.72], soleil: { dir: [0.75, 0.75, 0.5], c: "#AFC0FF", i: 0.85, ombre: 0.5 }, appoint: ["#E4E4FF", 0.16], lampes: [{ p: [0.25, 1.35, 0.35], c: "#FFE6C4", i: 2.6, dd: 4 }, { p: [1.6, 2.7, -2.2], c: "#9FB4FF", i: 5, dd: 5 }, { p: [-2.6, 2.6, -1.4], c: "#8E9CE0", i: 4, dd: 5 }] };
  const c = clarte(d, T), i = ECLAIRAGES.interieur;
  return { ...i, ciel: { ...beau, zen: mc("#6E8AAE", "#3E92E8", c), mil: mc("#A8BACC", "#8FD0F8", c), hor: mc("#D8DEE2", "#FFEBC0", c), nuages: mel(0.75, 0.4, c) }, envI: mel(0.34, 0.4, c), hemi: [mc("#C8D8EC", "#FFF2DA", c), mc("#8E8E96", "#DCA878", c), mel(0.74, 0.92, c)], soleil: { dir: [0.4, 0.85, 0.8], c: mc("#D4E0F0", "#FFE6BA", c), i: mel(1.05, 1.75, c), ombre: 0.55, zone: 13 }, appoint: [mc("#E8F0FF", "#FFF0DC", c), 0.17], lampes: [{ p: [0, 3.6, -1.4], c: CH, i: mel(3, 9, c), dd: 8 }, { p: [-3.3, 3.6, -4.2], c: CH, i: mel(4, 14, c), dd: 8 }, { p: [3.9, 3.6, -4.2], c: CH, i: mel(4, 14, c), dd: 8 }, { p: [-4.2, 3.6, 1.6], c: CH, i: mel(3, 9, c), dd: 7 }, { p: [4.2, 3.6, 1.6], c: CH, i: mel(3, 9, c), dd: 7 }] };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["T'ES QUI ?"], jaune: [], yAccroche: 0.125,
};
