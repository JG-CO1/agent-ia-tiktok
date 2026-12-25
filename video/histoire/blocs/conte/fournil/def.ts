/** « Au pain d'hier » (fournil-souvenirs) — le monde : quel lieu, quelles lumières. La nuit est bleue et lisible, la chaleur vient des pains ; chaque souvenir a sa teinte, le petit pain moche est BLEU. Toute lumière monte ou descend en fondu. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { SpecCiel } from "../atelier/dessin";
import { acteurs } from "./acteurs";
import { effets, miniature, mobile } from "./effets";
import { E, FACADE, H, IMM_A, IMM_R, MINI, SOIRS, deplie, k01, lieuDe, mel, pt, soirDe, tr, METEO, type Donnees, type V3 } from "./histoire";
import { FEN_A, FEN_R, fixe } from "./lieux";
import { mc } from "./objets";

const OR = "#FFB050", MIEL = "#FFCB8A", LUNE = "#A6BEFF";
const NUIT: SpecCiel = { zen: "#0F1D58", mil: "#1F3E92", hor: "#4E78CC", sol: [0.34, 0.3, -1], solC: "#DCE8FF", halo: 0.25, disque: 0, nuages: 0.12, eclair: 0, nuit: 1 };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = T >= MINI ? "mini" : H.seg(d, T), e = E(d), n = ECLAIRAGES.nuit, L: Lampe[] = [];
  if (ou === "boutique") {
    const bleu = pl === "mordu" ? k01(T, e.mord, e.mord + 0.6) : pl === "pasfete" || pl === "fenetre" || pl === "moi" ? 1 : Math.round(T) === 202 ? 0.75 : 0;
    const fete = ["craque", "chapeau", "souffle", "bougies", "tarte", "personne"].includes(pl) || Math.round(T) === 201, ton = pl === "pique" ? "#D8FF9A" : pl === "neige" ? "#CFE4FF" : pl === "copains" ? "#FFA868" : "#FFD88A";
    const k = pl === "pique" ? deplie(T, e.pique) : pl === "neige" ? deplie(T, e.neige) : pl === "copains" ? deplie(T, e.copains, e.seul5) : fete ? (pl === "personne" ? deplie(T, e.craque, e.replie) : 1) : 0, froid = pl === "neige" ? 0.7 * Math.min(1, k) : 0.8 * bleu;
    L.push({ p: [-2.6, 2.0, -1.2], c: "#FF8A3A", i: mel(17, 9, bleu), dd: 9 }, { p: [3.2, 4.6, -0.8], c: MIEL, i: mel(17, 8, bleu), dd: 11 });
    if (fete || k > 0) L.push({ p: [0, 3.9, 7.9], c: ton, i: 9 + 15 * k, dd: 10 }, { p: [-2.9, 3.6, 5.6], c: mc(ton, "#FFFFFF", 0.2), i: 9 * k, dd: 8 }, { p: [2.9, 3.6, 5.6], c: ton, i: 9 * k, dd: 8 });
    else if (Math.round(T) === 202) L.push({ p: [0.3, 3.6, 9.6], c: "#FFF0DC", i: 24, dd: 11 }, { p: [-2.8, 3.0, 8.2], c: "#8AB8FF", i: 9, dd: 8 }, { p: [0, 2.7, 6.5], c: "#A8D0FF", i: 4, dd: 4 });
    else if (bleu > 0) L.push({ p: [0.4, 1.9, 7.4], c: "#8AB8FF", i: 13 * bleu, dd: 8 }, { p: [-2.6, 3.8, 7.4], c: MIEL, i: 11, dd: 9 }, { p: [1.6, 2.2, 5.6], c: "#7EB0FF", i: pl === "fenetre" || pl === "moi" ? 9 : 3 * bleu, dd: 6 });
    else { L.push({ p: [-2.9, 4.0, 4.4], c: MIEL, i: 16, dd: 10 }, { p: [2.8, 4.2, 4.6], c: OR, i: 14, dd: 10 }); const q = pl === "velo" ? k01(T, e.ouvre1, e.ouvre1 + 0.4) : pl === "finale" ? k01(T, e.ouvre2, e.ouvre2 + 0.4) : pl === "chaud" ? 0.8 : 0; L.push({ p: [0.2, 2.5, 2.2], c: pl === "velo" ? "#A8D8FF" : pl === "finale" ? "#E4FF9A" : "#FFB878", i: 7 * q, dd: 5 }); }
    return { ...ECLAIRAGES.interieurNuit, ciel: NUIT, envI: 0.36, hemi: [mc("#FFE2BC", "#A8C0FF", froid), mc("#9A5E40", "#5A5478", froid), mel(0.82, 0.74, bleu)], soleil: { dir: [0.35, 0.9, 0.8], c: mc("#FFDCA8", "#B4CCFF", froid), i: mel(1.15, 0.85, bleu), ombre: 0.55, zone: 10 }, appoint: ["#FFECD4", 0.22], lampes: L };
  }
  if (ou === "ecole") return { ...ECLAIRAGES.jour, ciel: { zen: "#5E90CC", mil: "#A8CCE8", hor: "#E8F0F2", sol: [-0.4, 0.7, 0.4], solC: "#FFF2DA", halo: 0.2, disque: 0, nuages: 0.6, eclair: 0, nuit: 0 }, envI: 0.45, hemi: ["#E4EEFA", "#C0A88E", 0.92], soleil: { dir: [-0.55, 0.85, 0.75], c: "#FFEFD8", i: 1.95, ombre: 0.62, zone: 13 }, appoint: ["#FFF4E8", 0.18], lampes: [] };
  if (ou === "rue") {
    const fin = pl === "question" || pl === "ardoise", loin = pl === "rue"; L.push({ p: [-0.8, 3.0, 1.9], c: "#FFB858", i: 24, dd: 10 }, { p: [2.6, 3.4, 2.6], c: "#FFB858", i: 15, dd: 9 }, { p: [-0.6, 3.6, -2.2], c: "#FFD08A", i: 20, dd: 8 });
    if (fin) L.push({ p: [-1.6, 3.2, 8.6], c: MIEL, i: 17, dd: 9 }, { p: [2.4, 3.6, 6.4], c: MIEL, i: 13, dd: 8 }); else if (pl === "court") L.push({ p: [-4.8, 4.6, 5.0], c: OR, i: 26, dd: 12 }, { p: [4.8, 3.6, 7.0], c: MIEL, i: 16, dd: 11 }); else L.push({ p: [loin ? -1.0 : 0.6, 3.4, 8.6], c: "#9AB4FF", i: 13, dd: 9 }, { p: [-4.8, 5.4, 3.6], c: OR, i: 20, dd: 9 });
    return { ...n, ciel: NUIT, envI: 0.34, hemi: ["#8CA6F6", "#4E5284", 0.88], soleil: { dir: [0.5, 0.8, 0.8], c: LUNE, i: 1.05, ombre: 0.5, zone: 14 }, appoint: ["#FFE4C8", 0.2], lampes: L };
  }
  if (ou === "chambre") {
    const { n: i, k } = pl === "cour" ? { n: 0, k: 1 } : soirDe(d, T), clair = (q: number): number => (METEO[q] === "clair" ? 1 : METEO[q] === "neige" ? 0.8 : 0.55), c = mel(i ? clair(i - 1) : 1, clair(i), k), av = (i + k) / SOIRS;
    L.push({ p: [-3.0, 0.2, -9.6], c: OR, i: 50, dd: 14 }, { p: [-0.6, -0.9, -7.4], c: "#FFD8A0", i: 26, dd: 12 }, { p: [3.6, 4.0, 3.4], c: MIEL, i: pl === "cour" ? 7 : 19, dd: 10 }, { p: [-0.6, 3.0, 2.8], c: "#8EB2FF", i: 7 + 3 * c, dd: 8 }, { p: [0.6, 2.6, 4.6], c: "#FFE2BC", i: pl === "cour" ? 0 : 6, dd: 6 });
    return { ...n, ciel: { ...NUIT, zen: mc("#1A2450", "#0F1D58", c), mil: mc("#33406E", "#1F3E92", c), hor: mc("#5E6C98", "#4E78CC", c) }, envI: 0.34, hemi: ["#93A8F6", "#5A5484", mel(0.84, 0.94, av)], soleil: { dir: [-0.45, 0.85, 0.7], c: LUNE, i: mel(0.75, 1.15, c), ombre: 0.5, zone: 14 }, appoint: ["#FFE4CC", 0.2], lampes: L };
  }
  if (ou === "cour") {
    const on = pl === "deux" ? k01(T, e.allume, e.allume + 0.5) : pl === "gout" || pl === "remplis" ? 1 : 0, a = pt(tr(null, IMM_A.p, [0, IMM_A.ry, 0]), [FEN_A[0], FEN_A[1], 1.6]), b = pt(tr(null, IMM_R.p, [0, IMM_R.ry, 0]), [FEN_R[0], FEN_R[1], 1.6]), lu = pl === "gout" || pl === "remplis" ? k01(T, e.lueur, e.lueur + 0.7) : 0;
    L.push({ p: [-2.4, 4.2, 1.2], c: OR, i: 21, dd: 10 }, { p: a, c: OR, i: 26 * on, dd: 10 }, { p: b, c: OR, i: 30 * on, dd: 12 }, { p: [1.9, 3.0, 5.2], c: on ? MIEL : "#9CB6FF", i: on ? 13 : 12, dd: 9 }, { p: [0, 1.75, 2.6], c: "#FFD080", i: 5 * lu, dd: 4 });
    return { ...n, ciel: NUIT, envI: 0.34, hemi: ["#8CA6F6", "#50548A", 0.9], soleil: { dir: [0.45, 0.85, 0.8], c: LUNE, i: 1.1, ombre: 0.5, zone: pl === "deux" ? 16 : 11 }, appoint: ["#FFE4CC", 0.2], lampes: L };
  }
  const M = tr(null, FACADE.p, [0, FACADE.ry, 0]), o = k01(T, e.ouvre, e.ouvre + 0.3), q = (v: V3): V3 => pt(M, v); L.push({ p: q([-1.5, 3.2, 1.7]), c: OR, i: 20, dd: 9 }, { p: q([0, 2.8, 1.5]), c: "#FFD08A", i: 4 + 17 * o, dd: 9 }, { p: q([0, 2.9, -1.2]), c: "#FFDCA0", i: 14 * o, dd: 6 }, { p: [-2.6, 3.4, 5.0], c: "#9CB6FF", i: 12, dd: 9 });
  return { ...n, ciel: NUIT, envI: 0.34, hemi: ["#8CA6F6", "#50548A", 0.9], soleil: { dir: [-0.6, 0.8, 0.75], c: LUNE, i: 1.1, ombre: 0.5, zone: 11 }, appoint: ["#FFE4CC", 0.2], lampes: L };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["ÇA SORT", "DU PAIN ?!"], jaune: [1], yAccroche: 0.125,
};
