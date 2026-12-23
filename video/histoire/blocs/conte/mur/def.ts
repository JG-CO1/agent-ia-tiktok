/** « Le mur » — le monde : lieux, lumières, accroche. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, TETE_LAMPE, bleu, lampe, seg, type Plan } from "./histoire";
import { fixe, type Lieu } from "./lieux";

const LIEU: Partial<Record<Plan, Lieu>> = {
  crete: "crete", haut: "crete", neige: "rueNeige", grimpe: "tout", fauteuil: "jardin", traces: "jardin", terre: "jardin", oeil: "jardin", gaucher: "jardin", rosa: "jardin", vu: "tout", moi: "jardin", pas: "jardin",
  boum: "boum", allez: "fete", chat: "fete", arrete: "fete", question: "fete",
};
export const lieuDe = (d: Donnees, T: number): Lieu => { const s = seg(d, T); return s === "gardienne" ? (T < E(d).couleur ? "photoNB" : "photoC") : LIEU[s] ?? "rue"; };
const ciel = (b: Eclairage, zen: string, mil: string, hor: string, sol: V3, solC: string, o: Partial<Eclairage["ciel"]> = {}): Eclairage["ciel"] => ({ ...b.ciel, zen, mil, hor, sol, solC, ...o });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = seg(d, T), e = E(d), J = ECLAIRAGES.jour, S = ECLAIRAGES.soir, on = lampe(d, T), L: Lampe[] = [];
  if (["rue", "rueNeige", "crete", "tout"].includes(ou) && on > 0.02) L.push({ p: [TETE_LAMPE[0], TETE_LAMPE[1] - 0.25, TETE_LAMPE[2] + 0.1], c: "#FFD08A", i: 26 * on, dd: 13 });
  if (s === "pote") return { ...J, ciel: ciel(J, "#4E92D8", "#9CCBEE", "#F6E8CE", [-0.6, 0.5, 0.3], "#FFF0C8", { nuages: 0.55 }), envI: 0.46, hemi: ["#E2EEFF", "#C8AE8A", 0.86], soleil: { dir: [-0.65, 0.7, -0.35], c: "#FFE8BE", i: 2.5, ombre: 0.7 }, appoint: ["#FFF2E0", 0.2] };
  if (s === "pluie") return { ...ECLAIRAGES.gris, ciel: ciel(ECLAIRAGES.gris, "#46566E", "#74889E", "#A6B6C4", [0.2, 0.8, 0.3], "#FFFFFF"), envI: 0.5, hemi: ["#A8BCD8", "#5E6474", 0.95], soleil: { dir: [-0.3, 0.9, 0.2], c: "#C8DCF6", i: 1.0, ombre: 0.4 }, appoint: ["#FFE8C8", 0.2], lampes: L };
  if (s === "neige") return { ...ECLAIRAGES.gris, ciel: ciel(ECLAIRAGES.gris, "#7488B4", "#A8B8D8", "#E6E4F0", [0.2, 0.8, 0.3], "#FFFFFF"), envI: 0.38, hemi: ["#C2D0F0", "#98A2C0", 0.72], soleil: { dir: [-0.5, 0.7, 0.3], c: "#FFE2CC", i: 1.05, ombre: 0.5 }, appoint: ["#FFE4C8", 0.16], lampes: L.map((l) => ({ ...l, i: 18 })) };
  if (s === "gardienne") return ou === "photoNB"
    ? { ...ECLAIRAGES.gris, ciel: ciel(ECLAIRAGES.gris, "#8A8A8A", "#B4B4B4", "#D8D8D8", [0.4, 0.7, 0.5], "#FFFFFF"), hemi: ["#E0E0E0", "#8A8A8A", 0.8], soleil: { dir: [0.5, 0.8, 0.7], c: "#FFFFFF", i: 1.7, ombre: 0.7 }, appoint: ["#FFFFFF", 0.14] }
    : { ...J, envI: 0.48, soleil: { dir: [0.5, 0.8, 0.7], c: "#FFEBC0", i: 2.6, ombre: 0.72 }, appoint: ["#FFF6EA", 0.16] };
  if (ou === "boum" || (ou === "fete" && s !== "question")) return { ...J, ciel: ciel(J, "#2E86E0", "#86C6F4", "#FFEFC8", [-0.4, 0.5, -0.7], "#FFE8A8", { nuages: 0.5, halo: 0.5 }), envI: 0.5, hemi: ["#E4F0FF", "#C8C88A", 0.92], soleil: { dir: [-0.55, 0.72, 0.5], c: "#FFE6AE", i: 2.7, ombre: 0.7, zone: s === "boum" ? 26 : undefined }, appoint: ["#FFF2DC", s === "boum" ? 0.1 : 0.18], lampes: s === "boum" ? [{ p: [0.3, 3.2, -1.6], c: "#FFD070", i: 60 * k01(T, e.boum, e.boum + 0.12) * (1 - k01(T, e.boum + 0.3, e.boum + 1.3)), dd: 16 }] : [] };
  if (s === "question") return { ...S, ciel: ciel(S, "#5A58B0", "#F09A70", "#FFD890", [0.15, 0.2, -0.95], "#FFC070", { halo: 0.6, disque: 1, nuages: 0.5 }), envI: 0.5, hemi: ["#FFD2B4", "#8A7A58", 0.85], soleil: { dir: [-0.45, 0.5, 0.35], c: "#FFC488", i: 2.1, ombre: 0.62 }, appoint: ["#FFE0C0", 0.26], lampes: [{ p: [0.2, 3.2, 3.6], c: "#FFDCB4", i: 9, dd: 8 }] };
  if (ou === "jardin") { // matin laiteux : la lumière revient peu à peu
    const doux = ["terre", "oeil", "gaucher"].includes(s), sec = s === "pas" ? bleu(T) : 0;
    if (s === "pas") L.push({ p: [-4.2, 3.4, -3.0], c: "#3A78FF", i: 34 * sec, dd: 12 }, { p: [3.4, 3.0, -2.6], c: "#4A84FF", i: 16 * sec, dd: 9 }, { p: [0.2, 2.6, -3.2], c: "#FFE2BC", i: 7, dd: 7 });
    return { ...J, ciel: ciel(J, "#7A9ACC", "#C2D2E4", "#FFE6C4", [-0.6, 0.4, 0.4], "#FFE2B4", { nuages: 0.6, halo: 0.4 }), envI: 0.46, hemi: doux ? ["#E2E8F6", "#A8A47A", 0.88] : ["#E8EEF6", "#B0A87A", 0.9], soleil: { dir: s === "traces" ? [-0.75, 0.62, 0.25] : [-0.55, 0.62, 0.55], c: "#FFE2B0", i: s === "pas" ? 1.6 : 2.3, ombre: 0.68, zone: s === "traces" ? 30 : undefined }, appoint: ["#FFF0DC", 0.2], lampes: L };
  }
  if (["tire", "trois", "rien", "normal", "grimpe", "affiche2"].includes(s)) { // le soir où rien ne revient : le bleu tombe
    const n = s === "rien" ? k01(T, e.rien, e.toujours + 1) : s === "tire" || s === "trois" ? 0 : 0.6;
    if (s === "affiche2") L.push({ p: [1.0, 2.6, 2.6], c: "#FFD6A4", i: 10, dd: 7 });
    if (s === "normal") L.push({ p: [1.6, 2.6, 3.0], c: "#FFD6A4", i: 7, dd: 7 });
    if (s === "trois" || s === "rien") L.push({ p: [-1.7, 3.4, 10.2], c: "#FFD9A8", i: 8 * (0.45 + 0.55 * on), dd: 8 });
    return { ...S, ciel: ciel(S, n > 0.5 ? "#1E2A62" : "#34408A", n > 0.5 ? "#5A5AA4" : "#A8709E", n > 0.5 ? "#D88A86" : "#FFAE7A", [-0.85, 0.14, 0.3], "#FF9A60", { nuages: 0.5, halo: 0.35 }), envI: 0.42, hemi: [n > 0.5 ? "#8E96D8" : "#BCA4D0", "#4E4460", mel(0.8, 0.86, n)], soleil: { dir: [-0.75, 0.42, 0.3], c: n > 0.5 ? "#9AA6F0" : "#FF9C6C", i: mel(1.7, 1.0, n), ombre: 0.62 }, appoint: ["#FFDCC0", 0.22], lampes: L };
  }
  // l'or du soir, dans la rue
  const crete = ou === "crete";
  if (ou === "tout") return { ...J, ciel: ciel(J, "#6A96D0", "#B8D0E8", "#FFE8C8", [-0.6, 0.4, 0.3], "#FFE2B4"), envI: 0.46, hemi: ["#E2EAF8", "#A89C78", 0.88], soleil: { dir: [-0.7, 0.62, 0.3], c: "#FFE2B0", i: 2.3, ombre: 0.68, zone: 24 }, appoint: ["#FFF0DC", 0.14] };
  return { ...S, ciel: ciel(S, "#4E5CB4", "#F2946A", "#FFD088", [-0.85, 0.2, 0.3], "#FFB868", { nuages: 0.55, halo: 0.5 }), envI: 0.46, hemi: ["#FFD0B4", "#7A5A5A", 0.8], soleil: { dir: crete ? [-0.75, 0.62, 0.32] : [-0.72, 0.5, 0.34], c: "#FFC080", i: crete ? 1.95 : 2.4, ombre: 0.66, zone: crete ? 22 : undefined }, appoint: ["#FFE4CC", crete ? 0.1 : 0.2], lampes: L };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, effets, lumiere, accroche: ["QUI RENVOIE ?"], jaune: [0], yAccroche: 0.1 };
