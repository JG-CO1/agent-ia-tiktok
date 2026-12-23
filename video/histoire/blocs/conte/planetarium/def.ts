/** « Planétarium » — le monde : lieu, lumières, accroche. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { SpecCiel } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { PN, acteurs } from "./acteurs";
import { effets, lieu, luxAstre, luxGrille, mobile, pointMaya } from "./effets";
import { DERNIERS, E, GAMIN, H, HP, PETITE, ambiance, luxDeux, luxPetite, maree, pol, surPlateau, type Plan } from "./histoire";
import { fixe } from "./lieux";

const C = (zen: string, mil: string, hor: string, o: Partial<SpecCiel> = {}): SpecCiel => ({ zen, mil, hor, sol: [0.3, 0.6, 0.4], solC: "#FFE6B0", halo: 0, disque: 0, nuages: 0, eclair: 0, nuit: 0, ...o });
export const CIEL_JOUR = C("#0E2478", "#1C49B0", "#5E90E6"), CIEL_NOIR = C("#070D2C", "#0D1846", "#1B2C68"), CIEL_SAM = C("#0A1C68", "#163EA2", "#4A7CDC");
const HAUT: Plan[] = ["devisse", "pop", "tourne", "age", "sandwich"], PERCHE: Plan[] = ["plusCiel", "respire", "mayaOu", "noir"], PORTE: Plan[] = ["toucher", "sauf", "pasCelle", "photo"];
const OR = "#FFCB7A", BLEU = "#9DB8FF", BLANC = "#DCEAFF";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), e = E(d), amb = ambiance(d, T), n = ECLAIRAGES.interieurNuit, L: Lampe[] = [];
  if (ou === "chambre") return { ...n, ciel: CIEL_NOIR, envI: 0.3, hemi: ["#7C98F0", "#2C2A5A", 0.62], soleil: { dir: [0.75, 0.8, -0.35], c: "#B8CCFF", i: 1.5, ombre: 0.7, zone: 6 }, appoint: ["#B8C8FF", 0.2], lampes: [{ p: [1.7, 2.9, 0.4], c: "#A8C0FF", i: 6, dd: 7 }] };
  if (amb === "noir") {
    // noir bleuté : un contre-jour de lune, un filet de face ; puis la marée des téléphones éclaire tout d'en bas
    const m = maree(d, T), tel = pl === "enHaut" || PERCHE.includes(pl) || ["entendue", "morte"].includes(pl) ? 0 : k01(T, e.ecran, e.ecran + 0.15), clac = pl === "enHaut" ? k01(T, e.clac, e.clac + 0.4) : 1;
    if (tel > 0) { const p = pointMaya(d, T); L.push({ p: [p[0] - 0.75, p[1] + 0.05, p[2] + 1.75], c: BLANC, i: 6.5 * tel, dd: 7 }); }
    if (m > 0 || pl === "gamin") { const on = k01(T, e.sien, e.sien + 0.15), g = GAMIN.p; L.push({ p: [g[0] - 0.55, 2.0, g[2] + 1.05], c: BLANC, i: 6 * on, dd: 6 }); }
    if (m > 0.02) { L.push({ p: [PN[0] + 1.7, HP - 0.9, PN[2] - 1.9], c: BLANC, i: 15 * m, dd: 9 }, { p: [PN[0] - 2.6, HP - 1.5, PN[2] - 1.4], c: "#BFD4FF", i: 12 * m, dd: 9 }, { p: pol(6.5, 200, 4.5), c: BLANC, i: (pl === "effet" || pl === "enBas" ? 17 : 44) * m, dd: 16 }, { p: pol(8, 40, 5), c: BLANC, i: (pl === "effet" || pl === "enBas" ? 17 : 44) * m, dd: 16 }); }
    if (PERCHE.includes(pl)) L.push({ p: [PN[0] + 2.6, HP + 2.7, PN[2] - 0.6], c: BLEU, i: 7, dd: 8 }, { p: [PN[0] - 1.6, HP + 2.6, PN[2] + 2.2], c: "#7FA0FF", i: 9, dd: 8 });
    if (pl === "entendue" || pl === "morte") { const q = pl === "morte" ? ([-1.0, 0, -12.6] as V3) : pol(5.9, 158); L.push({ p: [q[0], 2.7, q[2]], c: BLEU, i: pl === "morte" ? 10 : 7, dd: 7 }); }
    if (pl === "morte") L.push({ p: [PETITE[0], PETITE[1] - 0.1, PETITE[2] + 0.9], c: "#FFB850", i: 9 * luxPetite(d, T), dd: 8 });
    const f = mel(0.62, pl === "effet" || pl === "enBas" ? 0.5 : 0.95, m); // vu d'en haut, la salle reste dans la nuit : ce sont les téléphones qui font les étoiles
    return { ...n, ciel: CIEL_NOIR, envI: mel(0.24, pl === "effet" || pl === "enBas" ? 0.24 : 0.44, m), hemi: [mel(0, 1, m) > 0.5 ? "#8FA8F4" : "#7391F0", m > 0.3 ? "#C4D6FF" : "#28305F", f + 0.5 * (1 - clac)], soleil: { dir: [-0.55, 0.75, 0.75], c: "#8FACFF", i: 0.75, ombre: 0.55, zone: 14 }, appoint: [m > 0.3 ? "#E4EEFF" : "#A9C0FF", mel(0.12, 0.2, m)], lampes: L };
  }
  if (amb === "jadis") return { ...ECLAIRAGES.interieur, ciel: C("#7A4A2E", "#C98A4E", "#FFD79A"), envI: 0.45, hemi: ["#FFE2B0", "#A8683C", 0.85], soleil: { dir: [-0.5, 0.85, 0.75], c: "#FFD596", i: 2.0, ombre: 0.6, zone: 8 }, appoint: ["#FFE8C4", 0.24], lampes: [{ p: [PETITE[0] + 0.3, PETITE[1] - 0.5, PETITE[2] + 1.1], c: "#FFB74A", i: 10 * luxPetite(d, T), dd: 8 }, { p: [2.8, 3.0, -12.2], c: "#FFDFA8", i: 9, dd: 9 }] };
  if (amb === "habitude") return { ...n, ciel: CIEL_NOIR, envI: 0.26, hemi: ["#7F97F0", "#3A3558", 0.62], soleil: { dir: [0.6, 0.8, 0.6], c: "#93ABFF", i: 0.8, ombre: 0.55, zone: 8 }, appoint: ["#FFE0B4", 0.12], lampes: [{ p: [PETITE[0] + 0.35, PETITE[1] - 0.55, PETITE[2] + 1.15], c: "#FFB44A", i: 15 * luxPetite(d, T), dd: 9 }, { p: [1.6, 2.7, -14.7], c: "#FFC878", i: 3.2, dd: 4 }] };
  if (amb === "soir") { const y = DERNIERS[0].p, g = DERNIERS[1].p, cx = (y[0] + g[0]) / 2, cz = (y[2] + g[2]) / 2, k = 0.5 * (luxPetite(d, T) + luxDeux(d, T)); return { ...n, ciel: CIEL_JOUR, envI: 0.36, hemi: ["#8FA6F4", "#7A4A54", 0.72], soleil: { dir: [0.5, 0.8, 0.7], c: "#FFDCA4", i: 1.0, ombre: 0.55, zone: 8 }, appoint: ["#FFE6C4", 0.2], lampes: [{ p: [cx + 1.6, 3.1, cz + 1.9], c: "#FFC468", i: 14 * k, dd: 8 }, { p: [cx - 1.7, 2.7, cz + 2.0], c: "#FFD696", i: 8 * k, dd: 7 }, { p: [PETITE[0] + 0.3, PETITE[1] - 0.4, PETITE[2] + 1.0], c: "#FFB44A", i: 9, dd: 7 }] }; }
  const sam = amb === "samedi", lend = amb === "lendemain";
  if (HAUT.includes(pl)) { const s = Math.max(0.15, luxAstre(d, T)) * (pl === "tourne" ? mel(0.25, 1.15, k01(T, e.hop, e.hop + 0.15)) : 1), a = surPlateau(0.3, -0.5, 2.0), b = surPlateau(0.6, 1.5, 2.2); L.push({ p: a, c: OR, i: 9 * s, dd: 8 }, { p: b, c: "#FFDCA0", i: 6 * s, dd: 7 }); }
  if (pl === "sandwich") L[0] = { p: surPlateau(-1.0, 0.4, 1.3), c: "#FFE2B0", i: 9, dd: 8 };
  if (pl === "recule") L.push({ p: [1.6, 11.5, -1.2], c: "#FFE0AC", i: 22, dd: 12 });
  if (pl === "trois") L.push({ p: [0.3, 3.2, -2.6], c: "#FFE2B4", i: 14, dd: 9 }, { p: [3.4, 3.4, -3.2], c: "#FFD496", i: 9, dd: 8 });
  if (pl === "grille") { const p = pol(6.2, 158); L.push({ p: [p[0], 3.4, p[2]], c: "#FFE2B4", i: 13, dd: 9 }, { p: [4.0, 7.6, -9.0], c: OR, i: 16 * luxGrille(d, T), dd: 9 }); }
  if (PORTE.includes(pl)) L.push({ p: [0.2, 4.7, -12.4], c: "#FFE4B8", i: 15, dd: 9 }, { p: [PETITE[0], PETITE[1] - 0.5, PETITE[2] + 1.35], c: "#FFBE5A", i: pl === "photo" ? 3 : 5, dd: 5 }, { p: [-3.6, 4.2, -12.9], c: "#FFE0B0", i: 9, dd: 8 });
  if (lend) L.push({ p: [2.2, 4.0, -12.2], c: "#FFE4B8", i: 15, dd: 9 }, { p: [0.4, PETITE[1] - 0.4, PETITE[2] + 1.3], c: "#FFBE5A", i: 5 * Math.max(luxPetite(d, T), luxDeux(d, T)), dd: 6 }, { p: [-2.6, 3.6, -12.0], c: "#FFE0B0", i: 9, dd: 8 });
  if (sam) L.push({ p: pol(5.0, 190, 4.4), c: "#BFD4FF", i: 30, dd: 12 }, { p: pol(5.6, 125, 4.2), c: "#FFE0B0", i: 16, dd: 10 }, { p: surPlateau(0.2, -0.4, 1.7), c: OR, i: 10, dd: 8 });
  const dir: V3 = PORTE.includes(pl) || lend ? [0.3, 0.8, 0.9] : HAUT.includes(pl) ? [-0.75, 0.65, 0.5] : [-0.35, 0.85, 0.6];
  return { ...ECLAIRAGES.interieur, ciel: sam ? CIEL_SAM : CIEL_JOUR, envI: sam ? 0.46 : 0.42, hemi: sam ? ["#A9C0FF", "#8A5A78", 0.85] : ["#C6D6FF", "#B87A62", 0.88], soleil: { dir, c: sam ? "#CFDEFF" : "#FFEACB", i: sam ? 1.3 : 1.75, ombre: 0.6 }, appoint: [sam ? "#EAF0FF" : "#FFF0DC", 0.2], lampes: L };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu, fixe: (ou) => fixe(ou), mobile, effets, lumiere, accroche: ["ELLE DÉVISSE", "LE CIEL ?!"], jaune: [1], yAccroche: 0.125 };
export { fen };
