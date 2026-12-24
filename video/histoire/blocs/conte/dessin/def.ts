/** « Règle n°30 » (dessin) — définition du monde : lumières. La nuit reste claire et tendre (jamais inquiétante) : lune bleue au fond, appliques chaudes, et le papier qui éclaire. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { pt } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { feuilles, sujetsF } from "./feuilles";
import { fixe } from "./lieux";
import { E, H, HLZ, k01, lieuDe, surChemin, trace, type Donnees, type V3 } from "./histoire";
import { mainDe, type Sq } from "./objets";

const J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur, NU = ECLAIRAGES.interieurNuit;
const MATIN = { ...J.ciel, zen: "#3A8AE0", mil: "#8CCBF6", hor: "#FFE9C8", solC: "#FFF0D0", nuages: 0.42, halo: 0.3 };
const NUIT = { ...NU.ciel, zen: "#182260", mil: "#2C3E94", hor: "#6A74C4", nuages: 0.2 };
const ARMEE = new Set(["quarante", "pompier", "vole", "maison", "mais", "voit", "bensi", "couronne"]);
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = T >= 200 ? "affiche" : H.seg(d, T), e = E(d);
  if (ou === "rue") return { ciel: { ...MATIN, sol: [0.5, 0.5, 0.5] }, envI: 0.44, hemi: ["#D6E8FC", "#CDB898", 0.88], soleil: { dir: [0.45, 0.8, 0.75], c: "#FFEBCB", i: 2.1, ombre: 0.55, zone: 18 }, appoint: ["#FFF2E2", 0.18], lampes: [{ p: [-2.6, 3.3, -4.2], c: "#FFD9A0", i: 9, dd: 5 }] };
  if (ou === "noah" || ou === "noahMur") { const m = ou === "noahMur"; return { ...I, ciel: { ...MATIN, sol: [0.3, 0.9, 0.2] }, envI: 0.38, hemi: ["#FFF4E2", "#B8926E", 0.84], soleil: { dir: [m ? -0.35 : 0.28, 1, 0.62], c: m ? "#FFE4B4" : "#FFEACB", i: 1.75, ombre: 0.48 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.95, 3.6, 0.8], c: "#FFE6C0", i: m ? 11 : 6, dd: 8 }, { p: [-2.4, 3.2, 1.8], c: "#FFD9A8", i: 7, dd: 7 }, { p: [2.4, 3.4, 1.8], c: "#FFD9A8", i: 7, dd: 7 }, { p: [-2.4, 2.4, -3.4], c: "#FFE0B0", i: p === "poubelle" ? 6 : 0, dd: 5 }] }; }
  if (ou === "noahNuit") return { ...NU, ciel: NUIT, envI: 0.3, hemi: ["#BCC8F6", "#8A7480", 0.74], soleil: { dir: [0.3, 1, 0.6], c: "#C8D6FF", i: 1.0, ombre: 0.45 }, appoint: ["#FFE4CC", 0.2], lampes: [{ p: [2.0, 2.4, 1.6], c: "#FFC680", i: 8, dd: 6 }, { p: [-1.6, 3.0, 0.6], c: "#9AB4FF", i: 9, dd: 7 }, { p: [-0.45, 1.5, -1.2], c: "#FFE2A0", i: T >= 210 ? 5 : 3 * k01(T, e.tremble, e.tremble + 0.4), dd: 4 }, { p: [1.4, 3.0, -0.6], c: "#FFD9B0", i: 6, dd: 6 }] };
  if (ou === "zoe") { const h = p === "bras" ? k01(T, e.serre, e.clos + 0.2) : 0; return { ...I, ciel: { ...MATIN, sol: [0.3, 0.9, 0.2] }, envI: 0.38, hemi: ["#FFF2E4", "#C89A84", 0.86], soleil: { dir: [-0.28, 1, 0.6], c: "#FFE8C4", i: 1.7, ombre: 0.46 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [-1.0, 2.8, -1.7], c: "#E8F4FF", i: 6, dd: 5 }, { p: [1.9, 3.2, 1.4], c: "#FFD9A8", i: 7, dd: 7 }, { p: [-2.0, 3.2, 1.8], c: "#FFD9A8", i: 6, dd: 7 }, { p: [0.3, 2.9, 0.2], c: "#FFC25A", i: 6 * h, dd: 6 }] }; }
  if (ou === "zoeNuit") return { ...NU, ciel: NUIT, envI: 0.3, hemi: ["#D0C4F0", "#9A7078", 0.7], soleil: { dir: [-0.3, 1, 0.6], c: "#C8D0FF", i: 0.95, ombre: 0.45 }, appoint: ["#FFE4CC", 0.18], lampes: [{ p: [0.9, HLZ + 0.55, -1.7], c: "#FF9A6A", i: 6, dd: 5 }, { p: [-1.0, 2.6, -1.5], c: "#9AB4FF", i: 8, dd: 6 }, { p: [2.0, 2.8, 0.6], c: "#FFD0A0", i: 7, dd: 6 }] };
  // le couloir, la nuit : la lune au fond, deux appliques, le rai de la porte de Zoé, et le dessin qui luit
  const f = feuilles(d, T).find((x) => x.id === "premier"), A = ARMEE.has(p), torche = p === "mur" || p === "bout" ? acteurs(d, T).find((x) => x.id === "noah") : undefined, q: V3 | undefined = torche ? pt(mainDe(torche.sq as Sq, "d"), [0, -1.5, 0.1]) : undefined, s = p === "scritch" ? surChemin(trace(d, T)).p : undefined, prem: V3 = p === "quarante" ? [0, 2.9, 3.7] : f ? [f.p[0], 1.35, f.p[2] + 0.9] : s ? [s[0] + 0.9, s[1] + 0.7, s[2] + 0.7] : [0, 2.9, -2.6];
  return { ...NU, ciel: NUIT, envI: 0.3, hemi: ["#C4CEF8", "#96747A", A ? 0.84 : 0.74], soleil: { dir: [0.18, 1, 0.62], c: A ? "#E8E0FF" : "#D4DCFF", i: A ? 1.25 : 1.05, ombre: 0.46, zone: 14 }, appoint: ["#FFE8D2", 0.2], lampes: [
    { p: [1.35, 2.9, 1.05], c: "#FFC880", i: 8, dd: 7 }, { p: [-1.35, 2.9, -5.6], c: "#FFC880", i: 8, dd: 7 }, { p: [1.3, 1.9, -1.5], c: "#FFC060", i: 5, dd: 5 }, { p: [0, 3.0, -7.4], c: "#8AA8FF", i: 9, dd: 7 },
    { p: prem, c: "#FFE9B4", i: f || s ? 5 : A ? 9 : 4, dd: A && !f ? 9 : 5 }, q ? { p: q, c: "#FFF0C8", i: 6, dd: 5 } : { p: [-0.9, 3.1, 4.6], c: "#FFD6A8", i: 8, dd: 7 }] };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, effets, lumiere, sujets: sujetsF, accroche: ["IL A", "TROIS BRAS"], jaune: [1], yAccroche: 0.115 };
