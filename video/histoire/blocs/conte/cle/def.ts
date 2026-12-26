/** « Règle n°38 » (regle-cle) — le monde : un grand soleil dans la rue, un soir orange sur le canal, des nuits bleues bien lisibles et l'or de l'ancienne chambre. Aucune lumière ne clignote. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { acteurs } from "./acteurs";
import { effets, miniature, mobile, sujets } from "./effets";
import { E, HV, PASV, RAD, VX, k01, lieuDe, mel, planDe, type V3 } from "./histoire";
import { fixe } from "./lieux";
import { maisonDe } from "./portes";

type Lampe = NonNullable<Eclairage["lampes"]>[number];
const l = (p: V3, c: string, i: number, dd: number): Lampe => ({ p, c, i, dd });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { jour, interieur, interieurNuit, nuit, soir } = ECLAIRAGES, pl = planDe(d, T);
  const beau: Eclairage = { ...jour, ciel: { ...jour.ciel, zen: "#2F86E4", mil: "#8CC8F8", hor: "#E8F4FF", nuages: 0.4, sol: [-0.5, 0.6, 0.5], solC: "#FFF0C8" }, envI: 0.46, hemi: ["#E2EEFF", "#D0B090", 0.8], soleil: { dir: [-0.55, 0.8, 0.62], c: "#FFEBC4", i: 2.2, ombre: 0.6, zone: 13 }, appoint: ["#FFF4E4", 0.2], lampes: [] };
  if (ou === "rue") return beau;
  if (ou === "canal") return { ...soir, ciel: { ...soir.ciel, zen: "#4A5AB4", mil: "#F08E6A", hor: "#FFCE7E" }, envI: 0.44, hemi: ["#F6C8B4", "#8A6A78", 0.82], soleil: { dir: [-0.65, 0.5, 0.6], c: "#FFBE80", i: 2.2, ombre: 0.55, zone: 13 }, appoint: ["#FFE2C8", 0.24], lampes: [l([1.8, 3.6, -3.4], "#FFC46A", 14, 9), l([-5.6, 4.9, -0.2], "#FFD890", 12, 9)] };
  if (ou === "couloir") return { ...interieur, envI: 0.42, hemi: ["#FFF4E0", "#C0A080", 0.95], soleil: { dir: [0.35, 0.8, 0.7], c: "#FFE9C4", i: 1.6, ombre: 0.5, zone: 11 }, appoint: ["#FFF2E0", 0.22], lampes: [l([0, 5.4, -1.5], "#FFF0D0", 13, 10), l([0, 5.4, -7.5], "#FFF0D0", 15, 11)] };
  if (ou === "cantine") return { ...interieur, envI: 0.42, hemi: ["#FFF4E0", "#C8A480", 0.95], soleil: { dir: [-0.35, 0.8, 0.75], c: "#FFEAC8", i: 1.6, ombre: 0.5, zone: 11 }, appoint: ["#FFF2E0", 0.22], lampes: [l([-2, 5.2, 0.6], "#FFE8C0", 13, 10), l([2, 5.2, 0.6], "#FFE8C0", 13, 10)] };
  if (ou === "cabine") return { ...interieur, envI: 0.38, hemi: ["#FFEFD0", "#B07A50", 0.85], soleil: { dir: [0.1, 0.8, 0.8], c: "#FFE8C4", i: 1.15, ombre: 0.4, zone: 9 }, appoint: ["#FFF0DC", 0.24], lampes: [l([0, 3.9, -0.4], "#FFF0CC", 15, 8), l([0, 4.4, 4.6], "#FFF4E0", 10, 9)] };
  if (ou === "ruenuit") { const m = maisonDe(d, T)!, k = k01(m.k, 0.2, 0.9); return { ...nuit, ciel: { ...nuit.ciel, zen: "#122262", mil: "#2A4494", hor: "#5A74C4", nuages: 0.25 }, envI: 0.42, hemi: ["#8EA6F0", "#5A5A90", 0.95], soleil: { dir: [-0.45, 0.8, 0.65], c: "#C4D2FF", i: 1.5, ombre: 0.5, zone: 15 }, appoint: ["#E4E8FF", 0.22], lampes: [l([m.p[0], 3.4, m.p[2] + 3.4], "#FFC46A", mel(1.5, 26, k), 13), l([m.p[0] + 1.4, 6.3, m.p[2] + 2.4], "#FFD48A", mel(0, 13, k), 10), l([-10.2, 2.9, 4.6], "#FFE0B4", 7, 7), l([-15.4, 5.0, -3.4], "#FFD890", 10, 9)] }; }
  if (ou === "ville") { const m = maisonDe(d, T); return { ...nuit, ciel: { ...nuit.ciel, zen: "#142A78", mil: "#2F4EA8", hor: "#7C8EDC" }, envI: 0.42, hemi: ["#A0B2F4", "#7A6A90", 1.0], soleil: { dir: [-0.4, 0.8, 0.5], c: "#C4D2FF", i: 1.45, ombre: 0.4, zone: 14 }, appoint: ["#FFE6C8", 0.24], lampes: [l([1.9, HV + 2.9, 3.4], "#FFD08A", 15, 9), l([-3.2, HV + 2.4, 2.6], "#FFC47A", 7, 7), l([m ? m.p[0] : VX, 5, PASV + 6], "#FFC46A", 30, 15)] }; }
  if (ou === "neuve") return { ...interieurNuit, ciel: { ...interieurNuit.ciel, zen: "#122262", mil: "#2A4494", hor: "#5A74C4" }, envI: 0.4, hemi: ["#9AAEF4", "#5E5A92", 0.95], soleil: { dir: [0.55, 0.8, 0.55], c: "#C0D0FF", i: 1.3, ombre: 0.5, zone: 10 }, appoint: ["#FFE6CC", 0.24], lampes: [l([-2.0, 2.0, -3.3], "#FFC876", 13, 8), l([2.0, 3.4, -3.4], "#A8C0FF", 9, 8), l([1.4, 3.6, 2.4], "#FFE0B8", 6, 9)] };
  // l'appartement neuf (bleu de lune) et l'ancienne chambre (or)
  const salon = pl === "nuit" || pl === "coups", dehors = salon || pl === "ouvre" || pl === "mini2", o = pl === "ouvre" ? k01(T, E(d).tourne, E(d).fc("ouvre")) : pl === "mini2" ? 0.95 : salon ? 0 : 1, ombreP = pl === "petit" || pl === "noir" ? 0.75 : 1;
  const bleu: Eclairage = { ...interieurNuit, envI: 0.38, hemi: ["#92A8F4", "#56548C", 0.92], soleil: { dir: [0.5, 0.8, 0.6], c: "#BCCCFF", i: 1.3, ombre: 0.55, zone: 11 }, appoint: ["#FFE4CC", 0.22] };
  if (dehors) return { ...bleu, lampes: [l([0.1, 2.0, -1.4], "#FFC05A", 24 * o, 9), l([0.1, 1.9, 1.5], "#FFC46A", 13 * o, 7), l([1.0, 3.2, -4.6], "#FFD890", 18 * o, 9), l([-1.9, 3.6, 6.9], "#FFDCB0", salon ? 8 : 3, 8), l([3.2, 3.2, 2.2], "#A8C0FF", 7, 7)] };
  return { ...bleu, envI: 0.36, hemi: ["#FFE4BC", "#A87A62", 0.8 * ombreP], soleil: { dir: [0.25, 0.8, -0.7], c: "#FFDCA8", i: 0.95 * ombreP, ombre: 0.45, zone: 10 }, appoint: ["#FFE8CC", 0.23], lampes: [l([CXL, 2.3, -2.7], "#FFC05A", 17 * ombreP, 9), l([0.4, 4.4, -4.4], "#FFD48A", 14 * ombreP, 9), l([RAD[0], 3.2, RAD[2] + 1.9], "#FFE0B0", 7, 6), l([0, 3.4, 3.8], "#9AB4FF", 14, 10)] };
}
const CXL = 2.55;
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, sujets,
  // miniatures (ouverture en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.165; return effets(d, T, cam, ou); },
  accroche: ["ELLE EST", "ENCORE LÀ"], jaune: [1], yAccroche: 0.165,
};
