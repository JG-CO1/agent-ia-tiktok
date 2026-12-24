/** Humour-batterie — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { acteurs, trouve } from "./acteurs";
import { effets, mobile } from "./effets";
import { E, LAMPE5, fete, lieuDe, planDe, type Lieu } from "./histoire";
import { LAMP_R, fixe } from "./lieux";

const s = (T: number, f: number, g = 0) => Math.sin(T * f + g);
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const n = ECLAIRAGES.interieurNuit, p = planDe(d, T), e = E(d), B = fete(d, T);
  if (ou === "noir") return { ...n, ciel: { ...n.ciel, zen: "#000000", mil: "#000000", hor: "#000000", sol: [0, 1, 0], solC: "#000000", halo: 0, nuit: 0, nuages: 0 }, envI: 0, hemi: ["#000000", "#000000", 0], soleil: { dir: [0, 1, 0.2], c: "#000000", i: 0 }, appoint: ["#000000", 0], lampes: [] };
  if (ou === "salon" || ou === "table" || ou === "multi" || ou === "plante" || ou === "photos") {
    // la fête : lumière chaude devant, magenta et cyan qui tournent derrière
    const eco = p.startsWith("s8"), ta = trouve(d, T, "tata"), fin = p === "s10p1" ? 1 - k01(T, e.eteint - 0.35, e.eteint - 0.02) : 1, q = p === "s2p4" ? k01(T, e.rouge, e.rouge + 0.4) : 0, v = 0.5 + 0.5 * s(B, 3.2);
    const L: Lampe[] = [{ p: [0.5, 4.4, 3.6], c: "#FFE0B4", i: 9 * fin, dd: 9 }, { p: [-2.6, 4.2, -2.4], c: "#FF6AB0", i: mel(12, 7, v) * fin * (1 - 0.5 * q), dd: 8 }, { p: [2.8, 4.3, -3.0], c: "#4AD0F0", i: mel(7, 12, v) * fin * (1 - 0.5 * q), dd: 8 }, { p: [-0.4, 5.2, -6.2], c: "#FFC060", i: 16 * fin, dd: 9 }, { p: [2.2, 3.4, 2.0], c: "#FFD0A0", i: 4 * fin, dd: 6 }];
    if (ta && !eco) L.push({ p: [ta.p[0] + 0.1, ta.p[1] + 3.9, ta.p[2] + 1.3], c: "#FFE48A", i: 7 * fin, dd: 6 }); else if (p === "s2p4") L.push({ p: [-0.1, 3.9, 2.2], c: "#FF5A5A", i: 4.5 * q, dd: 5 });
    return { ...n, envI: 0.32 * mel(0.5, 1, fin), hemi: ["#D0C4F0", "#965E50", 0.8 * mel(0.35, 1, fin)], soleil: { dir: [0.35, 0.8, 0.8], c: "#F8E4EA", i: 1.2 * mel(0.3, 1, fin), ombre: 0.5 }, appoint: ["#FFEAD6", 0.25 * fin], lampes: L };
  }
  if (ou === "rue") { const g = ECLAIRAGES.soir; return { ...g, ciel: { ...g.ciel, zen: "#2A3A86", mil: "#8A6AB8", hor: "#FFB88A", nuages: 0.35 }, envI: 0.4, hemi: ["#B8C0F4", "#8A84A8", 0.8], soleil: { dir: [0.45, 0.6, 0.75], c: "#FFD0B0", i: 1.6, ombre: 0.55, zone: 16 }, appoint: ["#FFE8D8", 0.18], lampes: [{ p: [LAMP_R[0] + 0.3, 4.3, LAMP_R[2] + 0.5], c: "#FFD08A", i: 9, dd: 7 }, { p: [1.6, 3.6, 2.2], c: "#FFD8B0", i: 5, dd: 6 }, { p: [0, 3.4, -7], c: "#FFB870", i: 9, dd: 8 }] }; }
  if (ou === "cafe") return { ...n, envI: 0.31, hemi: ["#E0D2E8", "#A06850", 0.8], soleil: { dir: [0.3, 0.8, 0.8], c: "#FFE4D0", i: 1.15, ombre: 0.5 }, appoint: ["#FFECD8", 0.24], lampes: [{ p: [0.2, 4.4, 3.0], c: "#FFDCA8", i: 9, dd: 8 }, { p: [2.5, 3.6, 1.2], c: "#FFC880", i: 5, dd: 6 }, { p: [-0.9, 4.5, -5.0], c: "#FFC070", i: 12, dd: 8 }, { p: [-1.4, 4.3, -1.3], c: "#FFD090", i: 7, dd: 6 }, { p: [-1.1, 1.0, 3.0], c: "#FFE46A", i: 0.8, dd: 2.5 }, { p: [-0.2, 5.0, -2.6], c: "#FFE0A8", i: 7, dd: 6 }] };
  if (ou === "porte") return { ...n, envI: 0.27, hemi: ["#E0D0E0", "#8A6048", 0.68], soleil: { dir: [0.3, 0.8, 0.85], c: "#FFE4CC", i: 1.0, ombre: 0.55 }, appoint: ["#FFECD8", 0.2], lampes: [{ p: [-1.6, 4.1, 0.6], c: "#FFD690", i: 7, dd: 6 }, { p: [1.3, 4.1, 0.7], c: "#FFD690", i: 6, dd: 6 }, { p: [0.4, 4.0, 3.4], c: "#FFE0B8", i: 6, dd: 7 }, { p: [-0.1, 2.0, -2.4], c: "#5A9AFF", i: 9 * k01(T, e.ouvre, e.ouvre + 0.4), dd: 5 }] };
  if (ou === "papi") return { ...n, envI: 0.25, hemi: ["#C8C0E8", "#8A5A44", 0.62], soleil: { dir: [0.3, 0.75, 0.85], c: "#F4DCD0", i: 0.95, ombre: 0.55 }, appoint: ["#FFE8D4", 0.2], lampes: [{ p: [LAMPE5[0] + 0.35, 3.1, LAMPE5[2] + 0.7], c: "#FFCE88", i: 5, dd: 6 }, { p: [0.3, 3.9, 3.2], c: "#FFE0B8", i: 7.5, dd: 8 }, { p: [0.55, 3.6, 0.3], c: "#7AB0FF", i: 3.4 + 0.6 * s(T, 6.9), dd: 4 }, { p: [-2.4, 3.4, 1.2], c: "#FFC890", i: 6, dd: 6 }] };
  // seize heures, jour gris ; puis le mode danse
  const g = ECLAIRAGES.gris, da = p === "s11p1" ? k01(T, e.danse, e.danse + 0.15) : p === "s12p1" ? 0.35 : 0, c = (k: number): [string, number] => [["#FF5AA0", "#4AD8E8", "#FFD23A"][k], 11 * da * (0.6 + 0.4 * s(T, 6.47, k * 2.1))], le = p === "s10p1" ? k01(T, e.jour, e.jour + 0.35) : 1;
  return { ...g, envI: mel(0.42, 0.25, da) * mel(0.4, 1, le), hemi: ["#D4DEEA", "#A89888", mel(0.92, 0.6, da) * mel(0.35, 1, le)], soleil: { dir: [0.3, 0.8, 0.75], c: "#EEF2F6", i: mel(1.35, 0.8, da) * mel(0.35, 1, le), ombre: 0.45 }, appoint: ["#F6F2EC", 0.18], lampes: [{ p: [2.15, 4.0, FOND_L], c: "#E4EEFA", i: 14 * (1 - 0.6 * da), dd: 8 }, { p: [-2.0, 4.0, 0.6], c: c(0)[0], i: c(0)[1], dd: 7 }, { p: [2.0, 4.0, 0.8], c: c(1)[0], i: c(1)[1], dd: 7 }, { p: [0.2, 4.6, -3.0], c: c(2)[0], i: c(2)[1] * 1.2, dd: 8 }, { p: [0.4, 4.4, 4.0], c: "#FFF0E0", i: 6, dd: 8 }] };
}
const FOND_L = -7.4;
const vrai = (ou: string): Lieu => (ou === "papimini" ? "papi" : (ou as Lieu));
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou),
  // miniature 2 : la même chambre sans la feuille de la semaine (elle serait coupée au bord et gênerait le titre)
  lieu: (d, T) => (T >= 201.9 ? "papimini" : lieuDe(d, T)), mobile: (d, T, ou) => mobile(d, T, vrai(ou)), lumiere: (d, T, ou) => lumiere(d, T, vrai(ou)),
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, vrai(ou)); },
  accroche: ["JE VAIS", "M'ÉTEINDRE"], jaune: [1], yAccroche: 0.125, prises: () => [],
};
void fen;
