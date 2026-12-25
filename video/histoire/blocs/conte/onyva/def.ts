/** Humour-on-y-va — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { k01, mel, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets, lueur, mobile } from "./effets";
import { COULOIRS, E, lieuDe, planDe, type Lieu } from "./histoire";
import { fixe } from "./lieux";

function lumiere(d: Donnees, T: number, ou: Lieu): Eclairage {
  const n = ECLAIRAGES.interieur, p = planDe(d, T), e = E(d), OR = "#FFD27A";
  if (ou === "rue") { const g = ECLAIRAGES.soir; return { ...g, ciel: { ...g.ciel, zen: "#3A4CA0", mil: "#B07AB8", hor: "#FFC48A", nuages: 0.4 }, envI: 0.45, hemi: ["#CCD0FF", "#9A8AA0", 0.85], soleil: { dir: [0.45, 0.6, 0.75], c: "#FFD6B0", i: 1.9, ombre: 0.55, zone: 18 }, appoint: ["#FFECDC", 0.18], lampes: [{ p: [-2.1, 4.4, 2.2], c: "#FFD08A", i: 8, dd: 7 }, { p: [1.6, 3.8, 3.8], c: "#FFDCB4", i: 5, dd: 7 }, { p: [-4.3, 3.0, 0.9], c: "#FFC880", i: 4, dd: 5 }, { p: [4.3, 3.0, 0.9], c: "#FFC880", i: 4, dd: 5 }] }; }
  if (ou === "allee") { const g = ECLAIRAGES.soir; return { ...g, ciel: { ...g.ciel, zen: "#2E3E92", mil: "#9A6AB8", hor: "#FFB07E", nuages: 0.4 }, envI: 0.42, hemi: ["#BCC4FA", "#9A8AA0", 0.85], soleil: { dir: [-0.35, 0.65, 0.8], c: "#FFD2AC", i: 1.8, ombre: 0.5, zone: 18 }, appoint: ["#FFEAD8", 0.18], lampes: [{ p: [0.3, 2.65, 1.1], c: "#FFE0AC", i: 2.6, dd: 4 }, { p: [-3.4, 4.2, -1.4], c: "#FFD08A", i: 8, dd: 7 }, { p: [-2.0, 3.6, 3.4], c: "#FFE0C0", i: 5, dd: 7 }, { p: [-0.6, 3.6, -5.0], c: "#FFC070", i: 9, dd: 7 }] }; }
  if (ou === "salon") return { ...n, envI: 0.36, hemi: ["#FFEAD6", "#A87A5A", 0.8], soleil: { dir: [0.35, 0.8, 0.8], c: "#FFE6C8", i: 1.35, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.4, 4.4, 3.4], c: "#FFE2B4", i: 9, dd: 9 }, { p: [-1.55, 3.4, -0.7], c: "#FFC880", i: 5, dd: 5 }, { p: [0.9, 4.2, 0.6], c: "#FFD79A", i: 5, dd: 6 }, { p: [3.4, 3.6, 0.6], c: "#FFD0A0", i: 6, dd: 7 }] };
  // le couloir : murs bleus, lampes chaudes tous les six mètres
  const C = COULOIRS[ou], k = lueur(d, T), ch = p === "s8p2" || p === "s8p3" ? k : 0, base = { ...n, envI: 0.36, hemi: ["#EEE6FF", "#B08468", 0.86 * mel(1, 0.8, ch)] as [string, string, number], soleil: { dir: [0.35, 0.8, 0.8] as V3, c: "#FFEBD2", i: 1.3 * mel(1, 0.8, ch), ombre: 0.5 }, appoint: ["#FFF0E0", 0.2] as [string, number] };
  const L: Lampe[] = ou === "entree" ? [{ p: [0.4, 4.5, 3.6], c: "#FFE2B4", i: 9, dd: 9 }, { p: [2.1, 4.4, -2.6], c: "#FFD79A", i: 10, dd: 8 }, { p: [-1.4, 3.9, 2.2], c: "#FFC890", i: 4, dd: 6 }, { p: [2.7, 3.2, -1.4], c: "#FFE0B8", i: 4, dd: 6 }]
    : ou === "seuil" ? (p === "s8p1" || p === "s8p3" || p === "s8p5" || p === "s8p6" ? [{ p: [0.2, 4.4, -3.6], c: "#FFE2B4", i: 8, dd: 8 }, { p: [0.95, 2.4, -5.6], c: OR, i: 17 * k, dd: 12 }, { p: [-0.9, 3.2, -4.6], c: OR, i: 9 * k, dd: 11 }, { p: [0, 4.6, 3], c: "#FFD79A", i: 9, dd: 8 }, { p: [0, 4.6, 9], c: "#FFD79A", i: 9, dd: 8 }, { p: [0, 4.6, 15], c: "#FFD79A", i: 9, dd: 9 }]
      : [{ p: [0.3, 4.5, 4.0], c: "#FFE2B4", i: 8.5, dd: 9 }, { p: [0.1, 4.5, -3.2], c: "#FFD79A", i: 9, dd: 8 }, { p: [1.6, 1.0, C.zp + 0.9], c: OR, i: 7 * k, dd: 6 }, { p: [1.5, 2.6, C.zp + 1.6], c: OR, i: 7 * k, dd: 8 }, { p: [-1.4, 3.8, 0.8], c: "#FFC890", i: 4, dd: 6 }])
    : ou === "long" ? [{ p: [0.3, 4.6, 5.4], c: "#FFE2B4", i: 9, dd: 9 }, { p: [0, 4.6, -1], c: "#FFD79A", i: 10, dd: 9 }, { p: [0, 4.6, -8], c: "#FFD79A", i: 12, dd: 10 }, { p: [0, 4.6, -16], c: "#FFD79A", i: 14, dd: 11 }, { p: [0, 4.6, -25], c: "#FFD79A", i: 16, dd: 12 }, { p: [0, 4.6, -36], c: "#FFD79A", i: 20, dd: 14 }]
    : [{ p: [0.4, 4.5, 4.0], c: "#FFE2B4", i: 9, dd: 9 }, { p: [-1.3, 3.9, 1.6], c: "#FFD0A0", i: 5, dd: 6 }, { p: [1.6, 4.4, -4], c: "#FFD79A", i: 10, dd: 8 }, { p: [1.6, 4.4, -11], c: "#FFD79A", i: 11, dd: 9 }, { p: [0.4, 4.4, -18], c: "#FFD79A", i: 12, dd: 10 }, ...(ou === "ecole" ? [{ p: [-0.9, 2.3, -0.2] as V3, c: "#FFE8C0", i: 1.6, dd: 3.5 }] : [])];
  void [e, k01]; return { ...base, lampes: L };
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => lieuDe(d, T), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere: (d, T, ou) => lumiere(d, T, ou as Lieu),
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou as Lieu); },
  accroche: ["IL A MENTI"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
