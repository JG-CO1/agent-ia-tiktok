/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — le monde : lieux, lumières, accroche. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { DUREE_TOUR, TOURS, applique, effets, mobile, tour } from "./effets";
import { E, PEFFET, PLACE, battants, lieuDe, plan, soir, soirLieu } from "./histoire";
import { fixe } from "./lieux";

const OR = "#FFC04A", CH = "#FFDCA4", BLEU = "#7AB4FF";
function lumiere(d: Donnees, T: number, _ou: string): Eclairage {
  const e = E(d), p = plan(d, T), ou = lieuDe(d, T), i = ECLAIRAGES.interieur, n = soir(d, T), L: Lampe[] = [];
  if (ou === "tour" || ou === "tourN") return ou === "tour" ? { ...ECLAIRAGES.jour, ciel: { ...ECLAIRAGES.jour.ciel, zen: "#3A8AE0", mil: "#8AD0F6", hor: "#FFF0CC", nuages: 0.55 }, soleil: { dir: [-0.6, 0.75, 0.75], c: "#FFEBC4", i: 2.4, ombre: 0.7, zone: 26 } } : { ...ECLAIRAGES.nuit, ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#141C58", mil: "#3A3A8E", hor: "#C07AA0", nuages: 0.3 }, envI: 0.4, hemi: ["#8A92EA", "#5A4A7A", 0.85], soleil: { dir: [-0.5, 0.8, 0.7], c: "#B8C4FF", i: 1.2, ombre: 0.55, zone: 26 } };
  if (ou === "cabane") return { ...ECLAIRAGES.interieurNuit, envI: 0.24, hemi: ["#D8B890", "#8A5A3A", 0.62], soleil: { dir: [0.3, 0.75, 0.9], c: "#FFE0B0", i: 0.75, ombre: 0.55, zone: 7 }, appoint: ["#FFE8CC", 0.17], lampes: [{ p: [0.05, 0.9, 1.55], c: "#FFE2A8", i: 5.2, dd: 6 }, { p: [0, 3.0, -0.3], c: "#FFCF88", i: 4.2, dd: 6 }, { p: [-1.7, 2.6, 1.2], c: "#FFC078", i: 3, dd: 6 }] };
  // la cabine : un plafonnier doré, un reflet dans le miroir ; le palier ; le couloir
  const o = ou === "devant" ? 1 : battants(d, T), v = T - e.ding, ef = p === "s5p1" ? fen(v, 0, 0.08, DUREE_TOUR - 0.1, DUREE_TOUR + 0.35) : 0, tel = ["s2p2", "s2p3", "s2p4", "s4p1", "s4p2"].includes(p);
  L.push({ p: [0.2, 4.0, -2.0], c: tel ? "#FFD9A8" : OR, i: (tel ? 9 : 14) * mel(1, 0.55, ef) * (0.25 + 0.75 * o), dd: 8 });
  if (ou === "devant" || ou === "cab" || ou === "fond") L.push({ p: [0.0, 3.2, -7.4], c: OR, i: ou === "fond" ? 0 : 8 * mel(1, 0.6, ef), dd: 7 });
  if (p === "s5p1") { const q = tour(TOURS * k01(v, 0, DUREE_TOUR)); L.push({ p: [q[0] * 0.72, 1.9, mel(q[2], -2.4, 0.25)], c: "#FFC43A", i: 34 * ef, dd: 8 }, { p: [PEFFET[0] + 0.3, 1.1, PEFFET[2] + 1.5], c: "#FFE09A", i: 7 * ef, dd: 5 }); }
  if (p === "s2p2" || p === "s2p4") L.push({ p: [PLACE[0] - 0.1, 1.55, PLACE[2] + 0.95], c: BLEU, i: 6, dd: 3.4 }); if (p === "s4p2") L.push({ p: [1.2, 1.6, -2.8], c: BLEU, i: 5, dd: 3 }); if (p === "s4p3") L.push({ p: [1.5, 2.0, -2.6], c: CH, i: 3, dd: 4 }, { p: [0.15, 2.35, -0.95], c: "#FFE9CC", i: 2.2, dd: 2.3 });
  if (p === "s2p3" && T > e.tel - 0.06) L.push({ p: [PLACE[0] - 0.05, 1.5, PLACE[2] + 0.95], c: BLEU, i: 9, dd: 3.6 });
  if (ou !== "devant") {
    if (["s8p1", "s8p2"].includes(p)) { const k = (j: number) => applique(d, T, j); L.push({ p: [-1.2, 3.2, 3.0], c: CH, i: 7, dd: 8 }, { p: [0, 3.0, 8.9], c: OR, i: 20 * k(1), dd: 10 }, { p: [0, 3.0, 16.9], c: OR, i: 26 * k(3), dd: 11 }, { p: [0, 3.0, 24], c: OR, i: 24 * k(5), dd: 10 }); }
    else if (["s7p1", "s7p2", "s7p3", "s7p4", "s7p5"].includes(p)) L.push({ p: [-1.6, 4.0, 4.4], c: CH, i: 15, dd: 10 }, { p: [1.6, 4.0, 8.6], c: CH, i: 16, dd: 10 }, { p: [-1.4, 3.8, 11.6], c: CH, i: 12, dd: 9 });
    else if (ou === "hall") L.push({ p: [0, 4.7, 2.7], c: CH, i: 20, dd: 10 }, { p: [2.4, 3.6, 2.0], c: CH, i: 7, dd: 6 }, { p: [-2.6, 3.4, 1.6], c: CH, i: 7, dd: 6 });
    else if (ou === "fond") L.push({ p: [-1.4, 3.6, 2.0], c: CH, i: 13, dd: 8 }, { p: [1.4, 3.8, 6.5], c: CH, i: 15, dd: 10 }, { p: [0, 3.8, 13], c: CH, i: 18, dd: 12 });
    else L.push({ p: [-1.5, 3.9, 2.2], c: CH, i: n ? 13 : 11, dd: 8 }, { p: [1.9, 3.6, 2.4], c: CH, i: n ? 9 : 8, dd: 7 });
  }
  const sombre = tel ? 0.86 : 1, r: V3 = ou === "fond" || p === "s8p1" || p === "s8p2" ? [0.35, 0.8, -0.75] : [-0.3, 0.8, 0.85];
  return { ...i, envI: n ? 0.3 : 0.34, hemi: tel ? ["#C8D4F4", "#7A5A50", 0.66] : n ? ["#F2D2BC", "#8A5450", 0.62] : ["#FFEAD0", "#A8705A", 0.74 * mel(1, 0.75, ef)], soleil: { dir: r, c: tel ? "#E8EAFF" : n ? "#FFD8A8" : "#FFE8C4", i: (n ? 1.15 : 1.4) * sombre * mel(1, 0.6, ef), ombre: 0.55, zone: 12 }, appoint: [tel ? "#EAF0FF" : "#FFF0DE", 0.17 * sombre], lampes: L };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: soirLieu, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.12; return effets(d, T, cam, ou); },
  accroche: ["C'EST SON", "COSTUME ?!"], jaune: [1], yAccroche: 0.12,
};
