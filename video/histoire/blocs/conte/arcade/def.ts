/** « La salle d'arcade » (arcade-souvenir) — le monde : quel lieu, quelles lumières. Une salle sombre à néons, mais des visages toujours lisibles. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { ATTENTE, E, k01, lieuDe, planDe, type Donnees } from "./histoire";
import { fixe } from "./lieux";

const TURQ = "#4AE8DC", MAG = "#E070F0", OR = "#FFBE58";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = planDe(d, T), n = ECLAIRAGES.interieurNuit, s = ECLAIRAGES.soir;
  if (ou === "jardin") return { ...s, ciel: { ...s.ciel, zen: "#4E86C8", mil: "#F2B07A", hor: "#FFE2A0", sol: [0.42, 0.2, -0.6] }, envI: 0.45, hemi: ["#FFE0B8", "#8A8A52", 0.85], soleil: { dir: [0.72, 0.52, 0.62], c: "#FFC47A", i: 2.3, ombre: 0.7, zone: 14 }, appoint: ["#FFE6C8", 0.2] };
  if (ou === "escalier") return { ...n, envI: 0.24, hemi: ["#C8B8FF", "#5A4080", 0.62], soleil: { dir: [0.22, 0.85, 0.75], c: "#FFF0E0", i: 1.15, ombre: 0.55 }, appoint: ["#FFEBD8", 0.18], lampes: [{ p: [0, 5.6, -5.0], c: "#FFE8BE", i: 16, dd: 9 }, { p: [-2.6, 2.6, 2.0], c: TURQ, i: 8, dd: 7 }, { p: [2.8, 2.8, 2.0], c: MAG, i: 8, dd: 7 }, { p: [0, 4.4, 0.8], c: "#FF8AC0", i: 5, dd: 6 }] };
  // la grosse boule dorée, puis les centaines : le plafond entier s'éclaire
  const b = p === "oui" ? k01(T, e.sort, e.haut) * (1 - k01(T, e.gobe2 - 0.15, e.gobe2)) : 0, g = p === "effet" ? k01(T, e.jaillit, e.jaillit + 0.9) : p === "poitrine" ? 1 - 0.65 * k01(T, e.entrent + 0.4, e.entrentF) : p === "nael" ? 0.35 : 0, eteint = p === "retourne" ? k01(T, e.eteint, e.eteint + 0.7) : ["connait", "sien", "pansements", "tend", "cabanes"].includes(p) ? 1 : 0, or = Math.max(b, g), sil = p === "inconnu" ? k01(T, e.silence, e.silence + 0.5) : ["pasri", "regarde", "pixels", "compris"].includes(p) ? 1 : 0;
  // plans rapprochés où il baisse la tête vers la boule : lumière plus basse, plus de face, pour que son visage ne tombe pas dans l'ombre de sa frange
  const pres = p === "cherche" || p === "mardi" || p === "maths" || p === "brocoli";
  return {
    ...n, envI: 0.24, hemi: ["#C4B4FF", "#5E4488", 0.64 - 0.06 * sil], soleil: { dir: pres ? [0.16, 0.5, 0.96] : [0.28, 0.82, 0.8], c: "#FFF0E2", i: (pres ? 1.45 : 1.2) - 0.12 * eteint - 0.1 * sil, ombre: 0.55 }, appoint: ["#FFEAD8", pres ? 0.3 : 0.19],
    lampes: [
      { p: [-0.1, 2.9, 1.5], c: OR, i: 4.5 * (1 - 0.8 * eteint), dd: 5 }, { p: [-4.6, 3.3, 1.2], c: TURQ, i: 10, dd: 7 }, { p: [4.9, 3.4, 0.6], c: MAG, i: 10, dd: 7 }, { p: [3.5, 2.3, -2.0], c: "#7AD8FF", i: 4, dd: 4 },
      { p: b > 0 ? [0.4, 4.4, 1.6] : [ATTENTE[0] - 0.3, 3.5, ATTENTE[2] + 1.7], c: OR, i: 13 * or, dd: 8 }, { p: [0.6, 4.2, -3.4], c: b > 0 || g > 0 ? OR : "#9A7AFF", i: 7 + 8 * or, dd: 8 },
    ],
  };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.16; return effets(d, T, cam, ou); },
  accroche: ["ELLE A MANGÉ", "QUOI ?!"], jaune: [1], yAccroche: 0.16,
};
