/** « Règle n°27 » (carton) — définition du monde. `DEF` (croquis, contrôles) dessine les bulles en plaques ; `VIF` les laisse à Decor.tsx (une passe par motif). */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { boitesChien, bullesEnPlaques, mobile, vie } from "./effets";
import { fixe } from "./lieux";
import { CARTON_T, E, H, S_T, ZP, k01, lieuDe, mel, type Donnees } from "./histoire";

const J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur, NU = ECLAIRAGES.interieurNuit;
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d);
  // ciel d'hiver, clair et haut
  const HIVER = { ...J.ciel, zen: "#3E86D0", mil: "#8CC2EA", hor: "#F2EADC", solC: "#FFF0D0", nuages: 0.34, halo: 0.3 };
  if (ou === "rue" || ou === "rueFin") return { ciel: { ...HIVER, sol: [0.5, 0.5, 0.5] }, envI: 0.44, hemi: ["#D2E6FA", "#C8B498", 0.86], soleil: { dir: p === "dehaut" ? [0.55, 0.95, 0.35] : [0.55, 0.85, 0.62], c: "#FFEBCB", i: 2.2, ombre: 0.6, zone: p === "couple" || p === "autre" ? 16 : 18 }, appoint: ["#FFF2E2", 0.18], lampes: p === "couple" ? [{ p: [4.7, 2.7, -7.4], c: "#FFD08A", i: 4, dd: 5 }] : [] };
  if (ou === "jardin") return { ciel: { ...HIVER, sol: [-0.5, 0.5, 0.5] }, envI: 0.44, hemi: ["#D2E6FA", "#B8C08C", 0.86], soleil: { dir: [-0.5, 0.8, 0.75], c: "#FFEBCB", i: 2.15, ombre: 0.6 }, appoint: ["#FFF2E2", 0.18] };
  if (ou === "salon") return { ...I, ciel: { ...HIVER, sol: [0.3, 0.9, 0.2] }, envI: 0.38, hemi: ["#FFF0DC", "#B08A64", 0.8], soleil: { dir: [0.18, 1, 0.34], c: "#FFE8C4", i: 1.7, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.36, 4.2, -0.3], c: "#DCEEFF", i: 9, dd: 7 }, { p: [1.35, 2.6, -2.0], c: "#FFD08A", i: 5, dd: 5 }, { p: [2.1, 2.4, -2.3], c: "#D8ECFF", i: 6, dd: 5 }, { p: [-2.4, 3.2, 1.6], c: "#FFD9A8", i: 7, dd: 7 }] };
  if (ou === "cuisine") return { ...I, ciel: { ...HIVER, sol: [0.3, 0.9, 0.2] }, envI: 0.4, hemi: ["#F2F6EC", "#A8A088", 0.8], soleil: { dir: [0.12, 1, 0.36], c: "#FFEBCB", i: 1.6, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.78, 4.2, 0.1], c: "#DCEEFF", i: 9, dd: 7 }, { p: [-1.35, 3.2, 0.2], c: "#FFD08A", i: 6, dd: 6 }, { p: [1.15, 2.9, -2.2], c: "#D8ECFF", i: 7, dd: 5 }] };
  if (ou === "couloir") { const o = p === "jetait" || p === "senva" ? 1 : 0.25; return { ...I, ciel: { ...HIVER, sol: [0.3, 0.9, 0.2] }, envI: 0.36, hemi: ["#FFEBD0", "#A87A54", 0.78], soleil: { dir: [0.1, 1, 0.3], c: "#FFE8C4", i: 1.5, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.45, 4.2, -2.4], c: "#DCEEFF", i: 9, dd: 7 }, { p: [0, 3.3, -5.9], c: "#FFD9A0", i: 6, dd: 6 }, { p: [0, 3.4, 1.6], c: "#FFE2BC", i: 7, dd: 7 }, { p: [0, 1.9, ZP - 0.6], c: "#FFB850", i: 14 * o, dd: 7 }] }; }
  if (ou === "couloirNuit") { const a = k01(T, e.pousse, e.pousse + 1.6); return { ...NU, ciel: { ...NU.ciel, zen: "#141C50", mil: "#2E3A80", hor: "#5A5AA0", nuages: 0.2 }, envI: 0.24, hemi: ["#A8A8E0", "#5A4A78", 0.56], soleil: { dir: [0.1, 1, 0.3], c: "#C0C8FF", i: 0.7, ombre: 0.45 }, appoint: ["#FFE4CC", 0.2], lampes: [{ p: [0.3, 2.0, ZP - 0.7], c: "#FFB850", i: 6 + 22 * a, dd: 10 }, { p: [-1.0, 3.0, -4.0], c: "#9AA8FF", i: 5, dd: 6 }, { p: [1.2, 1.2, -5.4], c: "#FFC880", i: 3 * a, dd: 4 }] }; }
  // la chambre : la nuit, la guirlande, et l'or qui sort des cartons
  const o = k01(T, e.ouvre, e.bulles + 0.35) * mel(1, 0.4, k01(T, e.retombe, e.ferme)) * (p === "onze" || p === "soirs" ? 0.25 : 1);
  return { ...NU, ciel: { ...NU.ciel, zen: "#0E1648", mil: "#26327A", hor: "#5A4A90", nuages: 0.15 }, envI: 0.26 + 0.08 * o, hemi: ["#C0B0E0", "#8A5A4A", 0.6 + 0.18 * o], soleil: { dir: [-0.35, 0.9, 0.7], c: mixC(o), i: 0.85 + 0.35 * o, ombre: 0.45, zone: p === "plafond" ? 22 : undefined }, appoint: ["#FFE2C4", 0.22],
    lampes: [{ p: [0, 2.6, -0.95], c: "#FFC070", i: 8 + 4 * o, dd: 8 }, { p: [CARTON_T[0], S_T[1] + 0.75, CARTON_T[2]], c: "#FFC860", i: 9 * o, dd: 8 }, { p: [-2.0, 3.4, 1.6], c: "#FFC890", i: 8, dd: 8 }, { p: [2.2, 3.4, 1.8], c: "#FFB0A0", i: 6, dd: 7 }, { p: [0, 6.5, -2.4], c: "#FFC070", i: 12 + 14 * o, dd: 11 }, { p: [0, 1.6, -2.3], c: "#FFC880", i: 4, dd: 4 }] };
}
const mixC = (o: number): string => (o > 0.5 ? "#FFE0A8" : "#D8CCF4");
export const VIF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, effets: vie,
  sujets: (d, T) => { const b = boitesChien(d, T); return b.length ? [{ id: "chien", boites: b }] : []; },
  accroche: ["INTERDIT", "DE DIRE ÇA"], jaune: [0], yAccroche: 0.115,
};
export const DEF: DefMonde<Donnees> = { ...VIF, effets: (d, T, cam, ou) => { const L = vie(d, T, cam, ou); if (ou === "chambre" || ou === "chambreV") bullesEnPlaques(L, d, T, cam.pos); return L; } };
