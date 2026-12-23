/** « Le chat à la cravate » (cravate) — le monde : quel lieu, quelles lumières, quelles mains touchent quoi. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { acteurs, ageA } from "./acteurs";
import { effets, mobile } from "./effets";
import { BONHOMME, E, H, YP, type Plan } from "./histoire";
import { fixe, type Lieu } from "./lieux";
import { sujets } from "./patate";

const LIEU: Record<Plan, Lieu> = { miroir: "entree", sort: "palier", jure: "palier", refuge: "refuge", rien: "salon", pile: "salon", reveillon: "rue", bonhomme: "rue", bouton: "rue", tranquille: "rue", tilleuls: "rue", accueil: "accueil", couloir: "etage", seul: "chambre", assoit: "chambre", joue: "chambre", retard: "chambre", quoi: "etage", dame: "etage", cinquante: "infini", parti: "infini", chaton: "passe", patate: "chambre", vu: "depart", revenu: "marcel", tiroir: "marcel", chaise: "chambre", joues: "chambre", deux: "rue", perds: "chambre", laisse: "chambre", question: "chambre" };
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)];
const CH = "#FFD29A";
type C5 = { zen: string; mil: string; hor: string; hemi: [string, string, number]; sol: [string, number]; ap: [string, number] };
/** Ciels des six âges : printemps, été, automne, hiver, automne, hiver. */
const AGES: C5[] = [
  { zen: "#7AB8F0", mil: "#F2B8D8", hor: "#FFE6F0", hemi: ["#FFE6F2", "#D8A890", 0.8], sol: ["#FFE8E0", 2.1], ap: ["#FFF2EA", 0.2] },
  { zen: "#4A9AE8", mil: "#FFC86A", hor: "#FFE9A8", hemi: ["#FFF0C8", "#E0A868", 0.8], sol: ["#FFD890", 2.7], ap: ["#FFF0D8", 0.18] },
  { zen: "#6A4A8A", mil: "#E8784A", hor: "#FFC078", hemi: ["#FFCFA0", "#A8604A", 0.75], sol: ["#FFB070", 2.3], ap: ["#FFE2C8", 0.22] },
  { zen: "#3A5A9A", mil: "#8AB0E0", hor: "#E2EEFA", hemi: ["#DCE8FF", "#A8A0A8", 0.85], sol: ["#EAF2FF", 1.7], ap: ["#FFF2E6", 0.24] },
  { zen: "#5A3A7A", mil: "#D85A4A", hor: "#FFB070", hemi: ["#FFC29A", "#8A4A4A", 0.7], sol: ["#FF9A60", 2.2], ap: ["#FFE0C8", 0.24] },
  { zen: "#2A3E7A", mil: "#6A86C0", hor: "#C2D2EE", hemi: ["#C8D8FA", "#8A8496", 0.7], sol: ["#D2E0FF", 1.3], ap: ["#FFEEDC", 0.26] },
];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = H.seg(d, T), e = E(d), n = ECLAIRAGES.interieurNuit;
  if (ou === "infini") {
    const a = AGES[ageA(d, T)], fin = pl === "parti";
    return { ciel: { ...ECLAIRAGES.jour.ciel, zen: a.zen, mil: a.mil, hor: a.hor, nuages: 0.5, halo: 0.3 }, envI: 0.42, hemi: a.hemi, soleil: { dir: [-0.5, 0.85, 0.75], c: a.sol[0], i: a.sol[1], ombre: 0.6, zone: 24 }, appoint: a.ap, lampes: [{ p: [0, 3.4, 1.4], c: "#FFE0B8", i: fin ? 4 : 5, dd: 8 }, { p: [1.6, 2.9, 0.6], c: "#FFC880", i: fin ? 7 : 0, dd: 5 }] };
  }
  if (ou === "rue") {
    const N = ECLAIRAGES.nuit, L: Lampe[] = pl === "tilleuls"
      ? [{ p: [0, 3.2, -7.6], c: CH, i: 13, dd: 9 }, { p: [-4.4, 3.0, -7.2], c: CH, i: 11, dd: 8 }, { p: [3.4, 3.0, -7.4], c: CH, i: 10, dd: 8 }, { p: [0, 2.8, -11.6], c: "#FFE2B0", i: 10, dd: 7 }, { p: [-2.0, 2.4, -3.0], c: "#9AF0C0", i: 3, dd: 6 }]
      : pl === "reveillon" ? [{ p: [-9.0, 3.2, 7.2], c: CH, i: 15, dd: 9 }, { p: [-7.0, 4.4, 4.4], c: "#FFE0B0", i: 16, dd: 9 }, { p: [-14.4, 4.4, 4.6], c: "#FFE0B0", i: 16, dd: 9 }, { p: [-3.6, 3.0, 6.6], c: "#FFC890", i: 9, dd: 7 }]
      : pl === "deux" ? [{ p: [-3.4, 3.2, 7.4], c: CH, i: 13, dd: 9 }, { p: [-7.0, 4.4, 4.6], c: "#FFE0B0", i: 12, dd: 9 }, { p: [-1.6, 2.8, 4.2], c: "#FFE2C0", i: 7, dd: 7 }]
      : [{ p: [-2.6, 3.4, 7.4], c: CH, i: 14, dd: 9 }, { p: [-2.4, 2.5, 3.0], c: "#FFE4C4", i: 8, dd: 6 }, { p: [2.6, 3.2, 7.4], c: CH, i: 11, dd: 8 }, { p: [0.4, 3.6, 2.4], c: "#FFE6C8", i: 9, dd: 8 }, { p: [1.7, 2.9, 3.4], c: (pl === "bouton" && T > e.vert) || pl === "tranquille" ? "#8AF0B0" : "#FF9A80", i: 3.4, dd: 4 }];
    return { ...N, ciel: { ...N.ciel, zen: pl === "deux" ? "#2A2E6A" : "#101A4A", mil: pl === "deux" ? "#8A5A9A" : "#2A3C7E", hor: pl === "deux" ? "#F2A07A" : "#6A74B0", nuages: 0.62 }, envI: 0.36, hemi: pl === "deux" ? ["#C8B0DC", "#A8888A", 0.85] : ["#9AAAE6", "#7A7090", 0.82], soleil: { dir: pl === "tilleuls" ? [-0.3, 0.8, 0.7] : pl === "reveillon" ? [0.7, 0.75, 0.1] : [0.35, 0.8, -0.55], c: pl === "deux" ? "#FFC8A8" : "#C8D6FF", i: 1.05, ombre: 0.5 }, appoint: ["#FFE8D2", 0.24], lampes: L };
  }
  if (ou === "refuge") return { ...ECLAIRAGES.interieur, envI: 0.36, hemi: ["#EAF6FF", "#9AA8A0", 0.8], soleil: { dir: [0.3, 0.75, 0.85], c: "#FFF0D8", i: 1.5, ombre: 0.55 }, appoint: ["#FFF6EC", 0.2], lampes: [{ p: [0.2, 3.3, 1.5], c: "#FFEAC8", i: 6, dd: 7 }] };
  if (ou === "entree") return { ...n, envI: 0.26, hemi: ["#FFE0C0", "#7A5A50", 0.62], soleil: { dir: [0.3, 0.7, -0.8], c: "#FFE0B8", i: 0.85, ombre: 0.5 }, appoint: ["#FFE8D0", 0.24], lampes: [{ p: [0.55, 2.75, 1.0], c: "#FFDFAE", i: 6.5, dd: 6 }, { p: [-0.9, 3.0, 3.5], c: "#FFD8A0", i: 5.5, dd: 5 }, { p: [-1.6, 3.0, 6.6], c: "#FFC070", i: 13, dd: 7 }, { p: [1.3, 3.2, 3.6], c: "#FFB870", i: 5, dd: 5 }] };
  if (ou === "palier") return { ...n, envI: 0.26, hemi: ["#FFE2C4", "#8A5A4A", 0.66], soleil: { dir: [-0.35, 0.75, 0.75], c: "#FFE2C0", i: 1.0, ombre: 0.55 }, appoint: ["#FFE8D2", 0.22], lampes: [{ p: [0.2, 3.5, 1.9], c: "#FFDDA8", i: 9, dd: 8 }, { p: [0.2, 3.3, -2.0], c: "#FFC480", i: 12, dd: 7 }, { p: [-3.2, 3.4, 1.8], c: "#FFC890", i: 7, dd: 6 }] };
  if (ou === "salon") {
    const soir = pl === "pile";
    return soir ? { ...n, envI: 0.26, hemi: ["#E8C8C0", "#6A4A4A", 0.62], soleil: { dir: [0.35, 0.7, 0.8], c: "#E8D0C8", i: 0.9, ombre: 0.5 }, appoint: ["#FFE6D0", 0.24], lampes: [{ p: [2.4, 2.9, 0.4], c: "#FFC880", i: 14, dd: 8 }, { p: [-2.6, 2.4, 1.2], c: "#FFB080", i: 8, dd: 6 }, { p: [0.4, 4.2, 0.9], c: "#FFE0B8", i: 6, dd: 6 }] }
      : { ...ECLAIRAGES.interieur, envI: 0.36, soleil: { dir: [0.6, 0.7, 0.7], c: "#FFE8C0", i: 1.9, ombre: 0.6 }, lampes: [{ p: [2.6, 2.7, -0.2], c: "#FFD090", i: 5, dd: 6 }] };
  }
  if (ou === "accueil") return { ...n, envI: 0.28, hemi: ["#FFE4BE", "#8A6A4E", 0.7], soleil: { dir: [-0.3, 0.75, 0.75], c: "#FFE6C4", i: 1.05, ombre: 0.55 }, appoint: ["#FFE8D2", 0.22], lampes: [{ p: [-0.6, 3.3, 0.5], c: "#FFD898", i: 10, dd: 7 }, { p: [2.2, 3.3, 0.5], c: "#FFD898", i: 8, dd: 7 }, { p: [0.6, 3.6, -2.6], c: "#FFCF90", i: 8, dd: 6 }, { p: [-3.2, 2.8, -2.0], c: "#FFB878", i: 7, dd: 6 }] };
  if (ou === "marcel" || ou === "depart") {
    if (pl === "vu") return { ...ECLAIRAGES.interieur, envI: 0.3, hemi: ["#FFE2B0", "#9A6A44", 0.7], soleil: { dir: [0.35, 0.7, -0.75], c: "#FFD898", i: 1.6, ombre: 0.55 }, appoint: ["#FFE8C8", 0.22], lampes: [{ p: [0.6, 3.2, 0.4], c: "#FFDC9A", i: 5, dd: 7 }, { p: [0.4, 2.8, 7.2], c: "#FFD890", i: 16, dd: 8 }, { p: [-2.4, 3.0, 2.0], c: "#FFC880", i: 6, dd: 6 }] };
    if (pl === "revenu") return { ...n, envI: 0.28, hemi: ["#9AB0E8", "#5A5A7A", 0.8], soleil: { dir: [0.35, 0.75, 0.8], c: "#B8CCFF", i: 1.25, ombre: 0.6 }, appoint: ["#D2DEFF", 0.2], lampes: [{ p: [0.6, 2.8, 4.2], c: "#A8C4FF", i: 8, dd: 7 }, { p: [2.2, 2.4, 1.2], c: "#FFC890", i: 2.4, dd: 4 }] };
    const k = k01(T, e.tiroir - 0.3, e.tiroir + 0.25);
    return { ...n, envI: 0.26, hemi: ["#FFD8A0", "#7A4E3A", 0.6], soleil: { dir: [-0.8, 0.7, 0.25], c: "#FFD8A0", i: 0.8, ombre: 0.5 }, appoint: ["#FFE4C0", 0.2], lampes: [{ p: [-3.3, 0.72, 1.15], c: "#FFC860", i: 1.3 * k, dd: 5 }, { p: [-3.6, 2.4, 1.0], c: "#FFE0B0", i: 4, dd: 5 }, { p: [1.6, 2.6, 2.2], c: "#FFB870", i: 7, dd: 7 }] };
  }
  if (ou === "passe") return { ...n, envI: 0.28, hemi: ["#FFE2AC", "#A8683E", 0.72], soleil: { dir: [0.5, 0.7, 0.6], c: "#FFD890", i: 1.4, ombre: 0.55 }, appoint: ["#FFE8C4", 0.24], lampes: [{ p: [-3.1, 2.9, -1.0], c: "#FFD088", i: 11, dd: 8 }, { p: [1.4, 1.5, 1.2], c: "#FFDC9A", i: 4.5, dd: 5 }, { p: [0.4, 3.9, -0.4], c: "#FFE2AE", i: 9, dd: 7 }] };
  // chambre douze et couloir
  const triste = ["seul", "dame", "patate"].includes(pl), fete = ["perds", "laisse", "question", "joues"].includes(pl), coul = pl === "couloir" || pl === "quoi" || pl === "dame";
  const L: Lampe[] = [{ p: [-3.1, 2.8, -0.9], c: "#FFCB84", i: triste ? 9 : 12, dd: 8 }, { p: [-0.1, 3.9, 0.2], c: "#FFE2B4", i: triste ? 5 : fete ? 13 : 9, dd: 7 }, { p: [2.2, 2.7, 1.6], c: fete ? "#FFD09A" : "#BFCBFF", i: triste ? 4 : 5, dd: 7 }];
  if (coul) L.push({ p: [1.1, 3.6, 5.2], c: "#FFDCA0", i: 9, dd: 7 }, { p: [-2.4, 3.6, 5.2], c: "#FFDCA0", i: 9, dd: 7 }, { p: [-6.4, 3.6, 5.2], c: "#FFDCA0", i: 10, dd: 7 });
  const fl = pl === "joue" ? fen(T, e.pose - 0.02, e.pose + 0.02, e.pose + 0.05, e.pose + 0.5) : 0; if (pl === "joue") L.push({ p: [0.35, 2.3, 0.5], c: "#FFE2B0", i: 3.2 + 2 * fl, dd: 4 });
  return { ...n, envI: 0.27, hemi: [triste ? "#B8B4DC" : "#FFE0BC", "#6E4A40", fete ? 0.72 : 0.62], soleil: { dir: [0.3, 0.75, 0.8], c: triste ? "#D8D4F0" : "#FFE2C0", i: mel(0.7, 1.05, fete ? 1 : 0), ombre: 0.5 }, appoint: ["#FFE6CE", 0.23], lampes: L };
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, sujets, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, effets, lumiere,
  accroche: ["MON CHAT, SA CRAVATE"], jaune: [0], yAccroche: 0.115,
  prises: (d, T) => { const pl = H.seg(d, T); return pl === "retard" ? [{ id: "albert", cote: "g", p: [-1.0, YP + 0.08, -1.24], objet: "table" }] : pl === "bonhomme" && T > E(d).jaillit + 0.4 ? [{ id: "jade", cote: "d", p: [BONHOMME[0] - 0.3, 1.5, BONHOMME[2] + 0.5], objet: "bonhomme" }] : []; },
};
