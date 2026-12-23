/** « Cabine » — le monde : lieux, lumières, accroche. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, H, flash, type Plan } from "./histoire";
import { FOND, fixe, type Lieu } from "./lieux";

const LIEU: Partial<Record<Plan, Lieu>> = {
  enzo: "gare", anniv: "gare", avant: "gare", fou: "gare", dehors: "gareApres", memeGare: "gareApres", question: "gareApres",
  bornes: "voie", separes: "maquette", canape: "maquette", tele: "maquette", fesse: "dos", rideau: "dos", cache: "coupe", sous: "coupe", train: "train",
};
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)] ?? "face";
const CHAUD: Plan[] = ["chacun", "fesse", "avant", "enzo", "tabouret", "quatre", "question"];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), e = E(d), fl = flash(d, T), chaud = CHAUD.includes(pl), n = ECLAIRAGES.interieur, j = ECLAIRAGES.jour;
  if (ou === "voie" || ou === "maquette") return { ...j, ciel: { ...j.ciel, zen: "#7E74C2", mil: "#A79AD6", hor: FOND, nuages: 0.62, halo: 0.2 }, envI: 0.42, hemi: ["#F2ECFF", "#A596C8", 0.95], soleil: { dir: [-0.78, 0.62, 0.6], c: "#FFE2B8", i: 2.4, ombre: 0.72 }, appoint: ["#FFF4E6", 0.2], lampes: pl === "tele" ? [{ p: [2.6, 1.7, -0.6], c: "#BFE0FF", i: 3, dd: 4 }] : [] };
  if (ou === "train") return { ...j, envI: 0.4, hemi: ["#EAF2FF", "#A8948A", 0.85], soleil: { dir: [0.5, 0.75, -0.75], c: "#FFEFCF", i: 1.9, ombre: 0.6 }, appoint: ["#FFF2E2", 0.3], lampes: [{ p: [1.6, 2.9, 1.4], c: "#FFE6C4", i: 9, dd: 7 }] };
  if (ou === "gare" || ou === "gareApres") {
    const L: Lampe[] = [{ p: [0.1, pl === "dehors" || pl === "memeGare" ? 1.7 : 2.6, 0.1], c: "#FFF2DC", i: pl === "dehors" || pl === "memeGare" ? 2.4 : 5, dd: 5 }, { p: [-3.0, 3.3, 1.2], c: "#FFE2B0", i: 5, dd: 6 }];
    if (pl === "avant") L.push({ p: [-0.75, 0.75, 0.5], c: "#FFF8E8", i: 5 + 26 * fl, dd: 7 });
    if (pl === "fou") L.push({ p: [-1.9, 1.9, 0], c: "#FFF6E0", i: 12 + 60 * fl, dd: 15 }, { p: [-4, 6, 0], c: "#FFE8C0", i: 30, dd: 12 });
    if (pl === "question") L.push({ p: [-3.6, 1.5, 1.3], c: "#FFE4BE", i: 17, dd: 8 }, { p: [-0.9, 2.7, 0], c: "#FFF0D8", i: 4, dd: 4 });
    if (pl === "dehors" || pl === "memeGare") L.push({ p: [-3.4, 3.6, 0], c: "#FFE6C6", i: 16, dd: 8 });
    const versP = pl === "dehors" || pl === "memeGare" || pl === "anniv";
    return { ...j, ciel: { ...j.ciel, zen: "#9CC6E8", mil: "#BFDDF2", hor: "#E4F0F8", nuages: 0.2 }, envI: 0.42, hemi: chaud ? ["#FFF0DA", "#C8A888", 0.92] : ["#E2EEFA", "#B8A898", 0.9], soleil: { dir: versP ? [0.62, 0.85, 0.42] : [-0.62, 0.85, 0.45], c: chaud ? "#FFE4B4" : "#FFF2DC", i: 2.1, ombre: 0.66, zone: 16 }, appoint: ["#FFF2E2", 0.24], lampes: L };
  }
  // intérieur de la cabine : dalle blanche au plafond, réflecteurs côté vitre
  const peur = ["flashs", "bande", "syllabes", "retourne", "rideau", "sous", "piece"].includes(pl);
  const bl = chaud ? "#FFEBCB" : peur ? "#E4EEFF" : "#FFF4E4", L: Lampe[] = [
    { p: [0.2, 3.1, 1.5], c: bl, i: chaud ? 5.8 : peur ? 5.4 : 6.2, dd: 6 },
    { p: [-0.75, 2.2, 1.7], c: bl, i: chaud ? 6 : peur ? 4 : 5.5, dd: 6 }, { p: [0.8, 2.2, 1.7], c: bl, i: chaud ? 5 : peur ? 2.6 : 4.5, dd: 6 },
    { p: [0.1, 2.0, 2.3], c: "#FFFFFF", i: 34 * fl, dd: 9 },
  ];
  if (["fente", "deux", "quatre"].includes(pl) || (pl === "bande" && T < e.attrape)) L[1] = { p: [0.5, 2.1, 4.8], c: bl, i: 9, dd: 8 }; // jamais une lampe contre la bande de l'image 0
  if (pl === "piece") L[0] = { p: [0.2, 3.1, 2.5], c: bl, i: 5.4, dd: 6 }; // il se penche : la lampe s'écarte du pompon
  if (pl === "quatre") L[0] = { p: [0.6, 2.35, 2.4], c: bl, i: 4.6, dd: 6 }; // loin du plafond prolongé
  if (pl === "quatre") L[1] = { p: [0.9, 2.3, 6.2], c: bl, i: 12, dd: 9 };
  if (pl === "rideau") L.push({ p: [0.5, 2.6, -1.6], c: "#DCE8FF", i: 6, dd: 6 });
  if (pl === "sous") L.push({ p: [1.7, 1.9, 1.5], c: "#FFF2E0", i: 6.5, dd: 6 }, { p: [1.3, 0.7, 0.3], c: "#FFE8D0", i: 1.8, dd: 4 });
  if (pl === "cache") L.push({ p: [1.6, 2.4, -0.7], c: "#FFE6C8", i: 6, dd: 6 });
  if (["jure", "flash1", "coucou", "retourne"].includes(pl)) L[2] = { p: [0.9, 2.3, 3.3], c: bl, i: 4, dd: 6 }; // jamais contre la bande tenue près du visage
  const dir: V3 = pl === "rideau" || pl === "fesse" ? [0.4, 0.8, -0.8] : [0.35, 0.75, 0.9];
  return { ...n, envI: 0.34, hemi: chaud ? ["#FFF2DE", "#A87868", 0.72] : peur ? ["#DCE6F6", "#7C6C7C", 0.6] : ["#F4F4F4", "#94807C", 0.7], soleil: { dir, c: chaud ? "#FFE8C4" : "#FFF8EE", i: (chaud ? 1.15 : peur ? 0.8 : 1.0) + 2.4 * fl, ombre: 0.62, zone: 7 }, appoint: [chaud ? "#FFEBD0" : "#F6F6FF", 0.2 + 0.5 * fl], lampes: L };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, effets, lumiere, accroche: ["ON EST DEUX ?"], jaune: [0], yAccroche: 0.1 };
