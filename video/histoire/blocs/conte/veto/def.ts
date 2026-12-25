/** « Une vétérinaire prête une voix aux animaux » (veto-une-minute) — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { PI, fen, k01, lisse, borne, mel, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { biscotte, sujetsDe } from "./betes";
import { collierD } from "./chien";
import { effets, mobile } from "./effets";
import { E, FEN_J, H, SAB, TORTUE_AV, gueule, lieuDe, lueur, wouf } from "./histoire";
import { fixe } from "./lieux";

const CH = "#FFD69A", OR = "#FFC25A", LUNE = "#A8BCF8";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = H.seg(d, T), n = ECLAIRAGES.interieurNuit, i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, L = (q: V3, c: string, k: number, dd = 6) => ({ p: q, c, i: k, dd });
  if (ou === "cabinet") { // la nuit, une suspension de laiton, la lune au hublot, et la lumière du collier
    const b = biscotte(d, T), k = lueur(d, T), q: V3 = b ? collierD(b.p, b.ry, b.e, b.pose) : [0, 1, 0], av = p === "s2p1" || p === "s2p2", vide = k01(T, e.vide, e.vide + 0.6);
    return { ...n, envI: 0.26, hemi: ["#D8D0E8", "#8A5E46", 0.62], soleil: { dir: [-0.3, 0.8, 0.85], c: "#FFE6C4", i: 1.15, ombre: 0.55 }, appoint: ["#FFEAD2", 0.18], lampes: [L([0.35, 3.9, 0.7], "#FFD090", 10 - 2 * vide, 8), L([1.6, 3.0, -1.9], CH, 7, 6), L([-2.6, 3.3, -1.7], LUNE, 6, 6), L([3.2, 2.6, 0.6], "#FFC078", 5, 5), av ? L([TORTUE_AV[0], 1.5, 1.1], "#C8F0A0", p === "s2p2" ? 5 * k01(T, e.tourne + 0.4, e.tourne + 0.7) * (1 - k01(T, e.eteint - 0.12, e.eteint + 0.18)) : 0, 4) : L([q[0] - 0.1, q[1] - 0.12, q[2] + 0.75], OR, 3.0 * k, 3.5), av ? L([-1.7, 2.7, 2.2], "#FFDDB0", p === "s2p2" ? 5 : 0, 4.5) : L([SAB[0] + 0.4, SAB[1] + 0.6, SAB[2] + 0.6], OR, 0.9 + 0.9 * k, 2.6)] };
  }
  if (ou === "attente") return { ...i, envI: 0.33, hemi: ["#FFF0DA", "#A88A6E", 0.75], soleil: { dir: [-0.26, 0.8, 0.9], c: "#FFE8C8", i: 1.45, ombre: 0.55 }, appoint: ["#FFF2E2", 0.17], lampes: [L([-0.5, 3.4, 0.0], CH, 7, 7), L([2.7, 3.0, -4.4], OR, 9, 5), L([-2.6, 2.9, 0.4], "#FFE0B8", 5, 5), L([2.6, 2.9, 0.4], "#FFE0B8", 5, 5)] };
  if (ou === "couloir") { const f = p === "s13p5" || p === "s14p1" ? 1 : 0; // la nuit : lune par la fenêtre, veilleuse, filet doré sous la porte
    return { ...n, envI: 0.27, hemi: ["#A8B8F0", "#7A5A5E", 0.68], soleil: { dir: [0.35, 0.8, 0.85], c: "#D8DCFF", i: 1.0, ombre: 0.55 }, appoint: ["#FFE8D4", 0.19], lampes: [L([1.95, 2.6, p === "s14p1" ? 0.6 : -0.7], LUNE, p === "s14p1" ? 2.4 : 7, 5), L([0.9, 0.6, -0.9], "#FFD080", 3, 3), L([-0.3, 2.2, -2.6], "#FFD494", 5 - f, 5), L([-2.6, 3.2, 0.9], p === "s13p4" ? "#FFD8A8" : "#8AA0E8", p === "s13p4" ? 10 : 6, 7), L([1.6, 3.2, 1.8], "#FFD8B0", f ? 7 : 5, 6), L([-7.6, 2.4, 0.2], "#8A7AF0", 7, 6)] }; }
  if (ou === "chambre") { const c = p === "s13p1" ? e.clac13 : e.clac, k = 0.4 + 0.6 * k01(T, c, c + 0.12); return { ...n, envI: 0.25, hemi: ["#A8B8F0", "#6A5666", 0.66], soleil: { dir: [-0.35, 0.8, 0.85], c: "#D4DAFF", i: 0.95, ombre: 0.55 }, appoint: ["#FFE8D4", 0.19], lampes: [L([-2.2, 2.9, -1.9], LUNE, 9, 6), L([0.5, 2.0, -1.8], "#FFB070", 4 * k, 3.5), L([1.85, 0.5, -2.2], "#FFD080", 3, 3), L([1.4, 3.2, 1.6], "#FFDCB8", p === "s13p1" ? 8 : 6, 6)] }; }
  if (ou === "immeuble") return { ...ECLAIRAGES.nuit, envI: 0.3, hemi: ["#8A9AE0", "#4A4A6E", 0.9], soleil: { dir: [-0.5, 0.85, 0.45], c: "#B8C4FF", i: 1.25, ombre: 0.6, zone: 18 }, appoint: ["#D8DCFF", 0.1], lampes: [L([0, 8.6, 1.2], "#FFC878", 10 * k01(T, e.allume[1], e.allume[7]), 9), L([0, 3.4, 1.2], "#FFC878", 9 * k01(T, e.allume[2], e.allume[9]), 8)] };
  if (ou === "facade") return { ...ECLAIRAGES.nuit, envI: 0.28, hemi: ["#8A9AE0", "#4A4A6E", 0.85], soleil: { dir: [-0.45, 0.85, 0.6], c: "#B8C4FF", i: 1.35, ombre: 0.6, zone: 14 }, appoint: ["#D8DCFF", 0.12], lampes: [L([1.4, 5.6, 1.8], "#C8D0FF", 5, 5)] };
  if (ou === "entree") { const jr = p === "s11p1" || p === "s11p2", u = p === "s11p2" ? lisse(borne((T - e.c("s11p2")) / Math.max(0.4, e.ouvre2 - e.c("s11p2")))) : 0.1; // la lumière du jour tourne sur le tapis
    if (jr) return { ...i, ciel: { ...j.ciel, zen: "#4A98E8", mil: "#9AD2F6", hor: "#FFF0CC", nuages: 0.5 }, envI: 0.34, hemi: ["#FFF0D8", "#B08A6A", 0.74], soleil: { dir: [mel(-0.6, 0.6, u), 0.8, 0.8], c: u > 0.6 ? "#FFD6A0" : "#FFECC8", i: 1.6, ombre: 0.62 }, appoint: ["#FFF2E2", 0.16], lampes: [L([0, 2.6, -4.2], "#FFE8B8", 9, 6), L([0.6, 3.3, -0.2], CH, 4, 6)] };
    return { ...i, envI: 0.27, hemi: ["#E8DCE8", "#8A6A5A", 0.66], soleil: { dir: [0.26, 0.8, 0.9], c: "#FFE4C4", i: 1.2, ombre: 0.55 }, appoint: ["#FFEEDC", 0.18], lampes: [L([0.6, 3.4, 0.0], CH, 8, 7), L([0, 2.8, -4.4], "#FFE0A8", 6, 5), L([-2.4, 3.0, 0.6], "#FFD8B0", 4, 5)] }; }
  // la chambre d'il y a huit ans : bleu de lune, violet du cauchemar, puis l'or des étoiles
  const a = e.c("s8p1"), v = k01(T, a, a + 0.5) * (1 - k01(T, e.eclate, e.eclate + 0.5)), o = k01(T, e.eclate + 0.2, e.eclate + 0.9), w = wouf(T, e.wouf8), pr = p === "s8p5" ? 1 : 0;
  return { ...n, ciel: { ...n.ciel }, envI: 0.28, hemi: ["#B0B8F8", "#7A6078", mel(0.66, 0.74, o)], soleil: { dir: [-0.3, 0.8, 0.9], c: "#E4DCFF", i: mel(0.95, 1.15, o), ombre: 0.55 }, appoint: ["#FFEAD8", 0.18], lampes: [L([-2.75, 3.4, -2.4], "#FFE09A", 6, 5), L([1.9, 2.2, -1.9], "#A060FF", 13 * v, 7), L([2.4, 3.6, 0.8], "#B88CFF", 6 * v, 6), p === "s8p4" || pr ? L([0.9, 2.3, 2.9], "#FFE0A8", 2.6, 4.5) : L([-0.2, 1.0, 1.7], "#FFE0A8", 2.3 + 2.0 * w, 4), L([FEN_J.x, FEN_J.y, -2.6], "#FFEBB8", mel(4, 11, o), 6), L([-1.4, 2.8, 1.6], "#FFD8B0", 4 + pr, 5)] }; void PI; void fen;
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // Biscotte (et le chiot) : héros qui n'est pas un « acteur », déclaré pour le cadrage et la lumière
  sujets: (d, T) => { const b = biscotte(d, T); return b && !b.loin ? [{ id: b.id, parle: gueule(d, T) > 0, boites: sujetsDe(b) }] : []; },
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["IL A DIT", "QUOI ?!"], jaune: [1], yAccroche: 0.125,
};
