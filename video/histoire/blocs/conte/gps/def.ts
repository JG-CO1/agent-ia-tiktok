/** Humour-gps — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { boitesF } from "./fleche";
import { flecheK } from "./jeu";
import { E, ZM, lieuDe, planDe, type Lieu } from "./histoire";
import { fixe } from "./lieux";

const J = ECLAIRAGES.jour, S = ECLAIRAGES.soir, I = ECLAIRAGES.interieur;
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = planDe(d, T), e = E(d), JOUR: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#3E8CE0", mil: "#8ECCF4", hor: "#FFF0D8", nuages: 0.42, sol: [0.5, 0.6, 0.5] }, envI: 0.44, hemi: ["#D4E8FC", "#D8BC94", 0.86], soleil: { dir: [0.5, 0.85, 0.62], c: "#FFEDCC", i: 2.2, ombre: 0.6, zone: 17 }, appoint: ["#FFF2E2", 0.18], lampes: [] };
  if (ou === "place" || ou === "parvis") return { ...JOUR, soleil: { ...JOUR.soleil, zone: p === "ballet" || p === "plusrien" ? 26 : 17 } };
  if (ou.startsWith("carte")) return { ...JOUR, envI: 0.42, hemi: ["#FFF4E0", "#F0C89A", 0.84], soleil: { dir: [0.35, 0.8, 0.85], c: "#FFF0D0", i: 1.75, ombre: 0.4, zone: 12 }, lampes: [{ p: [-2.2, 3.6, 2.4], c: "#FFE0B0", i: 6, dd: 8 }] };
  if (ou === "salle") return { ...I, ciel: { ...I.ciel, zen: "#5AA0E0", mil: "#A8D4F0", hor: "#FFF2DC", nuages: 0.35 }, envI: 0.36, hemi: ["#FFF2DE", "#B88A62", 0.8], soleil: { dir: [0.3, 0.85, 0.7], c: "#FFE8C4", i: 1.45, ombre: 0.45 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.0, 4.4, 2.8], c: "#FFE6C0", i: 8, dd: 8 }, { p: [2.2, 3.6, -2.4], c: "#D8ECFF", i: 6, dd: 5 }, { p: [-2.3, 3.4, -1.6], c: "#FFC880", i: 4, dd: 5 }, { p: [0, 4.0, -2.6], c: "#FFE0B0", i: 7, dd: 6 }] };
  const SOIR: Eclairage = { ...S, ciel: { ...S.ciel, zen: "#5A5AB8", mil: "#F09A7A", hor: "#FFD898", nuages: 0.36 }, envI: 0.44, hemi: ["#F8D0C0", "#B07A68", 0.84], soleil: { dir: [-0.5, 0.75, 0.7], c: "#FFD0A0", i: 1.75, ombre: 0.5, zone: 16 }, appoint: ["#FFE8D4", 0.2] };
  if (ou === "ruelle") { const o = p === "perdue" ? 0 : p === "concert" ? k01(T, e.livre, e.livre + 0.8) : 1; return { ...SOIR, soleil: { ...SOIR.soleil, i: mel(1.5, 1.7, o) }, lampes: [{ p: [0.2, 4.4, -3.2], c: "#FFC070", i: 18 * o, dd: 9 }, { p: [-2.2, 3.6, 0.2], c: "#FFB868", i: 8 * mel(0.6, 1, o), dd: 6 }, { p: [2.4, 3.8, 0.8], c: "#FFC880", i: 8 * mel(0.6, 1, o), dd: 6 }, { p: [0.2, 4.4, 3.4], c: "#FFE0B8", i: 6, dd: 8 }, { p: [0, 3.2, -9], c: "#FF9A70", i: 12 * o, dd: 8 }] }; }
  if (ou === "fenetre") return { ...SOIR, soleil: { dir: [-0.75, 0.9, 0.25], c: "#FFD0A0", i: 1.6, ombre: 0.35, zone: 20 }, lampes: [{ p: [0.4, 4.6, ZM + 5.4], c: "#FFE2B8", i: 13, dd: 9 }, { p: [-2.3, 3.6, ZM + 1.6], c: "#FFC880", i: 7, dd: 6 }, { p: [2.4, 4.2, ZM + 2.2], c: "#FFD8B0", i: 6, dd: 6 }, { p: [0.0, 4.6, 4.2], c: "#FFE0B8", i: 9, dd: 8 }, { p: [-2.8, 4.4, -1.8], c: "#FFC880", i: 7, dd: 6 }, { p: [2.8, 3.6, -3.0], c: "#FFB870", i: 7, dd: 7 }] };
  if (ou === "soir") return { ...SOIR, lampes: [{ p: [-2.75, 4.6, -1.9], c: "#FFC880", i: 9, dd: 7 }, { p: [2.6, 3.8, -1.0], c: "#FFC080", i: 6, dd: 6 }, { p: [0.2, 4.6, 4.4], c: "#FFE4C4", i: 7, dd: 8 }, { p: [0, 3.6, -8], c: "#FFB870", i: 10, dd: 9 }] };
  return JOUR;
}
export const DEF: DefMonde<Donnees> & { prises: () => [] } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => { const p = planDe(d, T); return p === "billet" ? "carte0" : p === "chiot" ? "carte1" : p === "amour" ? "carte2" : p === "ballet" ? "parvis" : lieuDe(d, T); }, mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  sujets: (d, T) => { const f = flecheK(d, T), p = planDe(d, T); return f && !["ballet", "merci", "pouce", "soupe", "cestbon", "special", "recalcul", "laser", "bruit", "mamie"].includes(p) ? [{ id: "fleche", boites: boitesF(f) }] : []; },
  accroche: ["FAIS", "DEMI-TOUR !"], jaune: [1], yAccroche: 0.125, prises: () => [],
};
export type { Lieu };
