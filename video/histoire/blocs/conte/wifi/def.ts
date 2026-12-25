/** Humour-wifi — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { TIR_Z, effets, mobile } from "./effets";
import { E, MEDOR2, k01, lieuDe, mel, planDe, type Lieu, type V3 } from "./histoire";
import { PRO, fixe } from "./lieux";
import { fauteuilG } from "./acteurs";

function lumiere(d: Donnees, T: number, ou: Lieu): Eclairage {
  const n = ECLAIRAGES.interieur, p = planDe(d, T), e = E(d), CH = "#FFD79A";
  if (ou === "rue") { const g = ECLAIRAGES.jour; return { ...g, ciel: { ...g.ciel, zen: "#2E7ED0", mil: "#86C4F2", hor: "#FFE8C8", nuages: 0.5 }, envI: 0.45, hemi: ["#D8E8FF", "#D8B894", 0.8], soleil: { dir: [0.55, 0.75, 0.75], c: "#FFE8C0", i: 2.2, ombre: 0.6, zone: 20 }, appoint: ["#FFF2E4", 0.16] }; }
  if (ou === "champ") { const g = ECLAIRAGES.gris; return { ...g, ciel: { ...g.ciel, zen: "#4A5A78", mil: "#8A9AB0", hor: "#D8D0C0", nuages: 0.9 }, envI: 0.45, hemi: ["#C8D6EA", "#A08868", 0.95], soleil: { dir: [-0.5, 0.75, 0.7], c: "#FFE8CC", i: 1.7, ombre: 0.5, zone: 18 }, appoint: ["#FFF0E0", 0.18], lampes: [{ p: [0.3, 3.4, 2.6], c: "#FFE6C4", i: 4, dd: 7 }] }; }
  if (ou === "touches") { const g = ECLAIRAGES.nuit, y = p === "s8p4" ? -PRO + 1.6 : 2.8; return { ...g, ciel: { ...g.ciel, zen: "#0C1340", mil: "#2A3488", hor: "#6A5AC0", nuages: 0.15 }, envI: 0.4, hemi: ["#8A9CF0", "#4A3E7A", 0.95], soleil: { dir: [-0.4, 0.85, 0.65], c: "#C4D0FF", i: 1.5, ombre: 0.5, zone: 16 }, appoint: ["#FFE8D0", 0.18], lampes: [{ p: [-0.45, 3.2, 2.6], c: "#FFD9A0", i: 6, dd: 8 }, { p: [-0.45, y, TIR_Z + 1.4], c: "#FFF0D0", i: p === "s8p4" ? 7 : 3, dd: 7 }, { p: [-3.4, 1.6, -3.4], c: "#FFC880", i: 5, dd: 7 }, { p: [3.4, 1.6, -4.4], c: "#FFC880", i: 5, dd: 7 }, { p: [-0.45, -3.6, 0.4], c: "#8AA8FF", i: 6, dd: 8 }] }; }
  if (ou === "galerie") { const x = p === "s5p1" || p === "s5p2" ? fauteuilG(d, T).x : MEDOR2, h = p === "s5p3" || p === "s5p4"; return { ...n, envI: 0.36, hemi: ["#F4F0E0", "#A88468", 0.84], soleil: { dir: [0.35, 0.8, 0.85], c: "#FFEBD2", i: 1.35, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [x + 0.6, 5.4, 2.6], c: "#FFE2B4", i: 9, dd: 9 }, { p: [x - 1.6, 5.0, 0.2], c: CH, i: 6, dd: 7 }, { p: [x + 2.2, 5.0, 0.2], c: CH, i: 6, dd: 7 }, ...(h ? [{ p: [MEDOR2 + 0.3, 6.2, 0.9] as V3, c: "#FFE8B0", i: 13, dd: 8 }] : [])] }; }
  if (ou === "cousins") return { ...n, envI: 0.36, hemi: ["#EAF4FF", "#A87E60", 0.82], soleil: { dir: [0.35, 0.85, 0.7], c: "#FFEBD2", i: 1.35, ombre: 0.5, zone: 14 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0, 5.4, -1.2], c: "#FFE2B4", i: 13, dd: 10 }, { p: [-3.0, 3.2, -2.6], c: CH, i: 7, dd: 6 }, { p: [3.2, 4.6, 0.8], c: CH, i: 7, dd: 7 }, { p: [0.2, 1.5, -1.8], c: "#A8C4FF", i: 2.2, dd: 4 }, { p: [0.4, 5.0, 4.4], c: "#FFE2B4", i: 8, dd: 9 }] };
  if (ou === "cuisine") {
    const f = p === "s12p2" ? fen(T, e.connecte, e.connecte + 0.3, e.connecte + 1.2, e.connecte + 1.9) : 0, no = p === "s12p4" ? k01(T, e.eteint, e.eteint + 0.35) : 0, base = ECLAIRAGES.interieurNuit;
    const L: Lampe[] = [{ p: [0, 4.6, 0.6], c: "#FFD79A", i: 11 * mel(1, 0.8, no), dd: 9 }, { p: [0.4, 4.4, 4.0], c: "#FFDCB0", i: 8, dd: 9 }, { p: [1.7, 3.8, -2.6], c: f > 0.02 ? "#FFB0C0" : "#8AA0FF", i: 4 + 6 * f, dd: 7 }, { p: [-2.6, 3.4, -1.6], c: "#FFC880", i: 5, dd: 6 }, ...(p === "s12p1" || p === "s12p4" ? [{ p: [0.95, 1.75, 1.0] as V3, c: p === "s12p4" ? "#FF9A8A" : "#BFD4FF", i: 1.8 * (1 - no), dd: 3 }] : [])];
    return { ...base, envI: 0.3, hemi: ["#FFE4C4", "#8A5E4A", 0.62], soleil: { dir: [-0.28, 0.42, 0.95], c: "#FFDCAE", i: 1.45, ombre: 0.62 }, appoint: ["#FFE8D0", 0.2], lampes: L };
  }
  const soir = ou === "tricot", haut: Lampe = { p: [-0.1, 8.4, -8.4], c: CH, i: 14, dd: 9 };
  if (soir) return { ...n, envI: 0.32, hemi: ["#FFDCC0", "#9A6A58", 0.74], soleil: { dir: [0.4, 0.75, 0.85], c: "#FFD9A8", i: 1.35, ombre: 0.55 }, appoint: ["#FFECD8", 0.2], lampes: [{ p: [-0.3, 4.8, 2.6], c: "#FFDCA4", i: 10, dd: 9 }, { p: [2.35, 4.9, 0.5], c: CH, i: 7, dd: 7 }, { p: [-2.6, 3.2, -2.9], c: "#FFC070", i: 6, dd: 5 }, haut, { p: [-2.1, 4.6, -0.9], c: CH, i: 5, dd: 6 }] };
  return { ...n, envI: 0.36, hemi: ["#FFEEE4", "#A87A62", 0.84], soleil: { dir: [0.38, 0.8, 0.8], c: "#FFEBD2", i: 1.45, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.3, 4.9, 3.2], c: "#FFE2B4", i: 9, dd: 9 }, { p: [2.35, 4.9, 0.3], c: CH, i: 7, dd: 8 }, { p: [-2.6, 3.2, -2.9], c: "#FFC070", i: 6, dd: 5 }, haut, { p: [-0.1, 5.4, -3.0], c: "#FFE6C0", i: 8, dd: 7 }, { p: [-2.1, 4.6, -0.9], c: CH, i: 5, dd: 6 }] };
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => lieuDe(d, T), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere: (d, T, ou) => lumiere(d, T, ou as Lieu),
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou as Lieu); },
  accroche: ["ÇA CONTINUE…"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
