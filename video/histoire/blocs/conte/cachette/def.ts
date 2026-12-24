/** Humour-cache-cache — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { k01, mel } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets } from "./effets";
import { E, lieuDe, mini, planDe, type Donnees } from "./histoire";
import { fixe } from "./lieux";

const J = ECLAIRAGES.jour, S = ECLAIRAGES.soir, I = ECLAIRAGES.interieur, G = ECLAIRAGES.gris;
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = planDe(d, T), e = E(d), JOUR: Eclairage = { ...J, ciel: { ...J.ciel, zen: "#2E8AE0", mil: "#86CCF6", hor: "#FFF2DA", nuages: 0.4, sol: [0.5, 0.6, 0.5] }, envI: 0.44, hemi: ["#D4E8FC", "#E0BC94", 0.86], soleil: { dir: [0.45, 0.85, 0.7], c: "#FFEDCC", i: 2.1, ombre: 0.6, zone: 17 }, appoint: ["#FFF2E2", 0.18], lampes: [] };
  const DEDANS: Eclairage = { ...I, envI: 0.38, hemi: ["#FFF4E2", "#C89A6E", 0.82], soleil: { dir: [0.35, 0.8, 0.8], c: "#FFEBCC", i: 1.45, ombre: 0.45 }, appoint: ["#FFF0E0", 0.2], lampes: [] };
  if (ou === "cuisine") { const o = p === "compte" ? 1 - 0.85 * k01(T, e.ferme, e.ferme + 0.3) : 1; return { ...DEDANS, hemi: ["#EAF6FF", "#C89A6E", 0.78], lampes: [{ p: [-0.7, 3.75, 0.7], c: "#CFEEFF", i: 9 * o, dd: 6 }, { p: [1.7, 4.4, 1.4], c: "#FFE4B8", i: 7, dd: 7 }, { p: [3.4, 4.2, 0.4], c: "#FFD8A0", i: 5, dd: 6 }] }; }
  if (ou === "cuisine2") return { ...DEDANS, soleil: { dir: [0.3, 0.8, -0.85], c: "#FFEBCC", i: 1.35, ombre: 0.4 }, lampes: [{ p: [0.1, 3.9, -0.4], c: "#D4F0FF", i: 9, dd: 7 }, { p: [0.2, 5.0, 4.6], c: "#FFE0B0", i: 9, dd: 8 }, { p: [3.0, 4.6, 6.4], c: "#FFD8A0", i: 6, dd: 6 }] };
  if (ou === "couloir") return { ...DEDANS, lampes: [{ p: [0.7, 4.5, 1.6], c: "#FFE4B8", i: 10, dd: 8 }, { p: [-0.75, 3.0, -0.6], c: "#FFF0D8", i: 4, dd: 4 }, { p: [3.4, 4.0, 1.0], c: "#FFD8A0", i: 5, dd: 6 }] };
  if (ou === "bain") return { ...DEDANS, hemi: ["#F0FFFF", "#C8D8D0", 0.86], soleil: { dir: [0.3, 0.8, 0.9], c: "#FFF4E0", i: 1.35, ombre: 0.42 }, lampes: [{ p: [0, 4.4, 2.2], c: "#FFF4E0", i: 9, dd: 9 }, { p: [-2.0, 4.6, -0.6], c: "#E4FBFF", i: 5, dd: 6 }, { p: [2.0, 4.6, -0.6], c: "#E4FBFF", i: 5, dd: 6 }] };
  if (ou === "salle") return { ...DEDANS, hemi: ["#FFF0E4", "#D89A7A", 0.82], lampes: [{ p: [0, 5.2, 2.4], c: "#FFE4C0", i: 10, dd: 9 }, { p: [-2.6, 3.8, 1.4], c: "#FFD0C0", i: 5, dd: 6 }, { p: [2.6, 3.8, 1.4], c: "#FFD8A8", i: 5, dd: 6 }] };
  if (ou === "pluie") { const o = p === "mention" ? k01(T, e.allume, e.allume + 0.12) : 0; return { ...G, ciel: { ...G.ciel, zen: "#5A78A8", mil: "#8AA4C8", hor: "#C8D8EA" }, envI: 0.42, hemi: ["#C4D8F2", "#8A8AA0", mel(0.74, 0.8, o)], soleil: { dir: [0.3, 0.9, 0.6], c: "#DCE8FF", i: 1.1, ombre: 0.4, zone: 16 }, appoint: ["#FFF0E0", 0.24], lampes: [{ p: [0.85, 3.0, 1.7], c: "#FFD47A", i: 12 * o, dd: 8 }, { p: [-2.4, 3.6, 0.6], c: "#FFC880", i: mel(4, 9, o), dd: 7 }, { p: [2.8, 3.8, -2.4], c: "#FFC880", i: 7, dd: 7 }] }; }
  const SOIR: Eclairage = { ...S, ciel: { ...S.ciel, zen: "#5A62C0", mil: "#F2A080", hor: "#FFE0A0", nuages: 0.36 }, envI: 0.44, hemi: ["#FAD8C4", "#C08A6C", 0.88], soleil: { dir: [-0.45, 0.75, 0.8], c: "#FFD6A4", i: 1.95, ombre: 0.52, zone: 17 }, appoint: ["#FFE8D4", 0.2] };
  if (ou === "soirrue") return { ...SOIR, soleil: { ...SOIR.soleil, zone: p === "vague" ? 24 : 17 }, lampes: [{ p: [-2.6, 4.6, 1.4], c: "#FFC880", i: 7, dd: 7 }, { p: [2.8, 4.2, -3], c: "#FFC080", i: 8, dd: 7 }, { p: [0, 3.6, -10], c: "#FFC890", i: 12, dd: 10 }] };
  if (ou === "place") return { ...SOIR, soleil: { ...SOIR.soleil, zone: 18 }, lampes: [] };
  if (ou === "bord") return { ...SOIR, soleil: { dir: [0.75, 0.75, 0.7], c: "#FFD6A4", i: 1.8, ombre: 0.5, zone: 17 }, lampes: [{ p: [2.4, 4.4, 1.6], c: "#FFE0B0", i: 7, dd: 8 }, { p: [3.6, 3.8, -5.4], c: "#FFC080", i: 8, dd: 8 }] };
  if (ou === "mur") return { ...JOUR, soleil: { ...JOUR.soleil, dir: [0.6, 0.85, 0.75], i: 1.95 } };
  if (ou === "face") return { ...JOUR, soleil: { ...JOUR.soleil, dir: [0.4, 0.85, -0.8] } };
  return JOUR;
}
export const DEF: DefMonde<Donnees> & { prises: () => [] } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => (mini(T) === 2 ? "mur" : lieuDe(d, T)), lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["IL VIT", "LÀ ?!"], jaune: [1], yAccroche: 0.125, prises: () => [],
};
