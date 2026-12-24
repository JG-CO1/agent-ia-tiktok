/** « Règle n°31 » (masque31) — définition du monde : lumières. Vestiaire en lumière rasante, or dans la glace, cour en plein soleil (plus froide quand on la voit par les yeux de Jade), banc en fin d'après-midi. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { fixe } from "./lieux";
import { DEDANS, E, EL, H, XM, ZM, battement, dansGlace, forceBat, k01, lieuDe, mel, or, type Donnees, type V3 } from "./histoire";

const J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur;
const MATIN = { ...J.ciel, zen: "#3A8AE0", mil: "#8CCBF6", hor: "#FFE9C8", solC: "#FFF0D0", nuages: 0.42, halo: 0.3 };
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = T >= 200 ? "minute" : H.seg(d, T);
  if (ou === "vest" || ou === "mur") {
    const g = or(d, T), b = forceBat(d, T) * battement(T), mal = p === "ventre" || p === "controle" || p === "arrete" || p === "voix" || p === "nulle" || p === "vite" ? 1 : 0;
    return { ...I, ciel: { ...MATIN, sol: [-0.6, 0.6, 0.4] }, envI: 0.4, hemi: [mal ? "#E4E0F4" : "#FFF1DE", "#9CC4BC", 0.84], soleil: { dir: [-0.62, 0.8, 0.66], c: mal ? "#FFE0C0" : "#FFDFA6", i: mal ? 1.55 : 1.85, ombre: 0.5, zone: 14 }, appoint: ["#FFF2E4", 0.2],
      lampes: ou === "mur" ? [{ p: [-2.6, 4.6, 1.6], c: "#FFE2B0", i: 9, dd: 9 }, { p: [2.8, 4.6, 1.6], c: "#FFE2B0", i: 9, dd: 9 }, { p: [1.02, 2.96, -0.9], c: "#FFC860", i: 5 * k01(T, e.allume, e.allume + 0.3), dd: 4 }]
        : [{ p: [-2.4, 4.2, 1.6], c: "#FFE2B0", i: 8, dd: 8 }, { p: [1.6, 4.2, 1.8], c: "#FFEBD0", i: 8, dd: 8 }, { p: [XM - 1.0, 3.7, ZM - 1.0], c: "#FFC458", i: 2.5 + 6.5 * g, dd: 7 }, { p: [XM + 1.0, 3.7, ZM - 3.4], c: "#FFD27A", i: 4 + 6 * g, dd: 8 }, { p: [XM, 2.0, ZM + 0.5], c: "#FFC458", i: 3.5 * g, dd: 4 }, { p: [-1.2, 2.2, -1.2], c: "#FF6A5A", i: 5 * b, dd: 5 }] };
  }
  if (ou === "cour") { const f = p === "ilsvont" || p === "blague" || p === "peur2" ? 1 : p === "peur1" || p === "journee" ? 0.5 : 0, r = p === "repeter" ? 1 : 0; return { ciel: { ...MATIN, sol: [0.5, 0.5, 0.5], ...(f > 0.6 ? { zen: "#4A78C8", mil: "#A4BEE8", hor: "#E4E6F6" } : {}) }, envI: 0.44, hemi: [f > 0.6 ? "#CFDCFA" : "#D6E8FC", r ? "#B8B0D8" : "#D0BE98", 0.88], soleil: { dir: [0.4, 0.8, 0.78], c: f > 0.6 ? "#EEF0FF" : "#FFEBC8", i: mel(2.1, 1.8, f), ombre: 0.55, zone: 16 }, appoint: ["#FFF2E2", 0.18] }; }
  if (ou === "courSoir") return { ciel: { ...MATIN, zen: "#5A7AD0", mil: "#F0B89A", hor: "#FFD08A", sol: [-0.5, 0.35, 0.6], halo: 0.45 }, envI: 0.44, hemi: ["#F0DCE4", "#D8A880", 0.86], soleil: { dir: [-0.55, 0.62, 0.8], c: "#FFD49A", i: 2.0, ombre: 0.5, zone: 14 }, appoint: ["#FFEEDA", 0.2] };
  return { ciel: { ...MATIN, sol: [0.5, 0.5, 0.5] }, envI: 0.44, hemi: ["#D6E8FC", "#CDB898", 0.88], soleil: { dir: [0.5, 0.85, 0.66], c: "#FFEBCB", i: 2.1, ombre: 0.56, zone: 18 }, appoint: ["#FFF2E2", 0.18] };
}
/** Dans la glace, vue de l'intérieur du masque : la fille du reflet est l'héroïne du plan, elle reste entière dans l'image. */
const sujets = (d: Donnees, T: number) => {
  const p = T >= 200 ? "" : H.seg(d, T); if (p !== "yeux" && p !== "vois" && p !== "derriere") return []; const q = dansGlace(d, T), B = (y: number, h: V3) => ({ c: [q[0], y * EL, q[2]] as V3, h: [h[0] * EL, h[1] * EL, h[2] * EL] as V3 });
  return [{ id: "reflet", boites: [B(2.36, [0.42, 0.42, 0.42]), B(0.9, [0.48, 0.15, 0.26]), B(1.45, [0.8, 0.5, 0.3]), B(0.4, [0.45, 0.4, 0.4])] }];
};
export const DEF: DefMonde<Donnees> = { acteurs, sujets, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, effets: (d, T, cam, ou) => effets(d, T, cam, ou, acteurs(d, T)), lumiere, accroche: ["QUI", "PARLE ?!"], jaune: [1], yAccroche: 0.115 };
export { DEDANS };
