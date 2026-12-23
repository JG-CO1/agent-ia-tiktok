/** « Gaston » (pinces) — le monde : lieux, lumières, prises. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { acteurs, gastonTendu } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, H, type Plan } from "./histoire";
import { LIT, fixe, type Lieu } from "./lieux";

export const lieuDe = (d: Donnees, T: number): Lieu => {
  const pl = H.seg(d, T);
  if (pl === "vendu" || pl === "deuxEuros") return "brocante";
  if (pl === "milieu") return "chambreHaut";
  if (pl === "nuit" || pl === "eteint" || pl === "question") return "chambre";
  if (pl === "boum") return T >= E(d).boum ? "foireVide" : "foire";
  return ["partout", "lui", "oreille", "gaston", "pourquoi", "dormais", "calin"].includes(pl) ? "foireApres" : "foire";
};
const ROSE = "#FF8CC4", TURQ = "#8AF0E8", CHAUD = "#FFD9A0";
const VERS_PZ: Plan[] = ["dedans", "pleurePas", "cherche", "meme", "gaston", "allez"];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), e = E(d);
  if (ou === "brocante") return { ...ECLAIRAGES.jour, envI: 0.45, hemi: ["#D8EAFF", "#D8C49A", 0.85], soleil: { dir: [-0.45, 0.8, 0.62], c: "#FFEFC8", i: 2.5, ombre: 0.7 }, appoint: ["#FFF2DC", 0.2] };
  if (ou === "chambre" || ou === "chambreHaut") {
    const n = ECLAIRAGES.interieurNuit, tel = pl === "nuit" ? 1 : pl === "eteint" ? 1 - k01(T, e.noir, e.noir + 0.06) : 0, ch = pl === "nuit" ? 0.35 : pl === "eteint" ? mel(0.45, 1, k01(T, e.noir + 0.1, e.noir + 0.9)) : 1;
    const l: Lampe[] = [{ p: [-1.9, 1.35, -0.35], c: "#FFC078", i: 7 * ch, dd: 7 }, { p: [1.8, 3.9, 1.4], c: "#FFCF98", i: 11 * ch, dd: 9 }];
    if (pl === "nuit") l.push({ p: [-0.35, LIT.haut + 0.85, -1.75], c: "#A8C8FF", i: 2.6 * tel, dd: 4 }, { p: [1.2, 1.9, 0.6], c: "#8FA8F0", i: 5, dd: 6 });
    if (pl === "eteint") l.push({ p: [0.4, 1.4, 0.5], c: "#A8C8FF", i: 2.6 * tel, dd: 4 });
    if (pl === "milieu") l.push({ p: [0.2, 3.2, -1.2], c: "#FFD8A8", i: 7, dd: 6 });
    if (pl === "question") l.push({ p: [-0.5, 2.4, 0.4], c: "#FFD09A", i: 9, dd: 7 }, { p: [0, 3.2, 5.6], c: "#FFC890", i: 5, dd: 6 });
    return { ...n, envI: 0.26, hemi: ["#8E98D0", "#5A4440", mel(0.5, 0.62, ch)], soleil: { dir: pl === "question" ? [0.35, 0.7, 0.8] : [0.3, 0.9, 0.7], c: "#A8B8F0", i: 0.55, ombre: 0.5 }, appoint: ["#FFDCB8", 0.18 + 0.06 * ch] };
  }
  const n = ECLAIRAGES.nuit, z = VERS_PZ.includes(pl) ? -1 : 1, triste = ["pourquoi", "dormais", "calin", "oreille", "gaston"].includes(pl);
  const flash = pl === "boum" ? fen(T, e.boum - 0.02, e.boum + 0.02, e.boum + 0.12, e.boum + 0.6) : 0;
  const L: Lampe[] = [
    { p: [-2.5, 3.1, 2.7 * z], c: ROSE, i: triste ? 6 : 10, dd: 8 }, { p: [2.6, 3.0, 2.5 * z], c: TURQ, i: triste ? 4 : 8, dd: 8 },
    { p: [0, 4.5, 0.2], c: "#FFE6C4", i: ou === "foire" ? 11 : 6, dd: 7 }, { p: [0.4, 4.6, 6.6], c: CHAUD, i: triste ? 17 : 13, dd: 11 }, { p: [-5.6, 3.6, -3.2], c: CHAUD, i: 14, dd: 10 },
    { p: [0.1, 2.6, 2.4], c: "#FFE0B0", i: 26 * flash, dd: 12 },
  ];
  if (pl === "telephone" || pl === "rienVu") L[5] = { p: [-1.75, 1.35, 6.5], c: "#A8C8FF", i: 2.2, dd: 4 };
  if (pl === "joue") { L[1] = { p: [3.9, 3.4, 3.6], c: TURQ, i: 5, dd: 8 }; L[2].i = 4; }
  if (pl === "chut" || pl === "vitre") L[5] = { p: [0.5, 2.9, 2.6], c: "#FFDDB0", i: 3.2, dd: 5 };
  if (pl === "gaston") L[5] = { p: [-0.6, 2.7, 3.4], c: "#FFDCB4", i: 4.5, dd: 5 };
  return { ...n, ciel: { ...n.ciel, zen: "#0E1640", mil: "#26356E", hor: "#5A5E9A" }, envI: 0.32, hemi: ["#93A2DE", "#7A6078", 0.78], soleil: { dir: [0.35, 0.8, 0.55 * z], c: "#C4D0FF", i: 0.95, ombre: 0.5 }, appoint: ["#FFE4CC", 0.25], lampes: L };
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile: (d, T) => mobile(d, T), effets, lumiere,
  accroche: ["IL VEUT PAS SORTIR"], jaune: [0], yAccroche: 0.115,
  prises: (d, T) => {
    const pl = H.seg(d, T), e = E(d);
    if (pl === "oreille" || (pl === "lui" && T > e.tend + 0.5)) { const g = gastonTendu(d, T); return [{ id: "malo", cote: "g", p: [g.p[0] + 0.24, g.p[1] + 0.3, g.p[2] - 0.08], objet: "Gaston" }, { id: "malo", cote: "d", p: [g.p[0] - 0.24, g.p[1] + 0.3, g.p[2] - 0.08], objet: "Gaston" }]; }
    return [];
  },
};
