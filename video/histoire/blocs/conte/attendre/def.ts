/** « Règle n°34 » (regle-attendre) — le monde : fin d'après-midi dorée, coucher de soleil rouge, nuit bleue avec la fenêtre du père, puis soir de fête. L'effet : une seule montée d'or, jamais un éclair. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { mel } from "../fleurs/poses";
import { acteurs, unDe } from "./acteurs";
import { effets, miniature, mobile } from "./effets";
import { FONT, H, MINI, PERE, eau, lieuDe, lueur, type V3 } from "./histoire";
import { fixe } from "./lieux";

type Lampe = NonNullable<Eclairage["lampes"]>[number];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { jour, soir, nuit } = ECLAIRAGES, pl = T >= MINI ? "mini" : H.seg(d, T);
  if (ou === "jour" || ou === "angleJ") return { ...jour, ciel: { ...jour.ciel, zen: "#3E86DC", mil: "#A8D4F0", hor: "#FFE2A8", nuages: 0.45, sol: [-0.6, 0.5, 0.5], solC: "#FFE2A0" }, envI: 0.52, hemi: ["#E4EEFF", "#E0B888", 0.86], soleil: { dir: ou === "angleJ" ? [-0.55, 0.6, 0.62] : [-0.62, 0.62, 0.62], c: "#FFDFA4", i: 2.35, ombre: 0.62, zone: pl === "place" ? 20 : 13 }, appoint: ["#FFF0DC", 0.17], lampes: [] };
  if (ou === "soir" || ou === "angleS") return { ...soir, ciel: { ...soir.ciel, zen: "#5A4FA8", mil: "#F0886A", hor: "#FFC46A", sol: [-0.7, 0.16, -0.6] }, envI: 0.5, hemi: ["#F6D6CC", "#9A7E8A", 0.92], soleil: { dir: ou === "angleS" ? [-0.7, 0.42, 0.55] : [-0.75, 0.42, 0.62], c: ou === "angleS" ? "#FFD2AC" : "#FFBE86", i: ou === "angleS" ? 1.75 : 2.05, ombre: 0.6, zone: 13 }, appoint: ["#FFE8DA", 0.24], lampes: ou === "soir" ? [{ p: [-1.9, 4.8, 0.4], c: "#FFD08A", i: 5, dd: 8 }] : [] };
  if (ou === "angleN") return { ...nuit, envI: 0.34, hemi: ["#6E82CC", "#3A3658", 0.62], soleil: { dir: [-0.5, 0.75, 0.55], c: "#9FB4FF", i: 0.95, ombre: 0.55 }, appoint: ["#C4D0FF", 0.18], lampes: [{ p: [2.6, 4.4, -1.4], c: "#FFCB7A", i: 26, dd: 11 }, { p: [1.0, 3.2, -9], c: "#FFCB7A", i: 10, dd: 9 }] };
  if (ou === "nuit") {
    const w = eau(d, T), k = lueur(d, T), l = unDe(d, "lucie", T), v = pl === "quarante" || pl === "effet" || pl === "mini", L: Lampe[] = [
      { p: v ? [2.6, 3.4, 2.6] : [-1.6, 4.2, 3.4], c: "#FFD9A0", i: v ? mel(11, 15, k) : 15, dd: 11 }, { p: [-1.9, 4.9, 0.2], c: "#FFCB7A", i: 9, dd: 9 }, { p: [PERE[0], PERE[1] + 1.6, PERE[2] + 0.9], c: "#FFC070", i: 6, dd: 9 },
      { p: [FONT[0] + 0.4, 2.6, FONT[2] + 2.6], c: w.or > 0.5 ? "#FFC24A" : "#7FD8F0", i: w.or > 0.5 ? 34 * w.lampe : 9 * w.lampe, dd: w.or > 0.5 ? 15 : 9 },
    ];
    if (l && pl !== "quarante") L.push({ p: [l.p[0] - 0.35, 1.3, l.p[2] + 1.5] as V3, c: "#FFF0C4", i: 3.0, dd: 4.5 });
    if (k > 0.01) L.push({ p: [5.2, 3.0, 1.2], c: "#FFC24A", i: 20 * k, dd: 13 });
    return { ...nuit, ciel: { ...nuit.ciel, zen: "#0E1640", mil: "#24357A", hor: "#4E62A8" }, envI: mel(0.36, 0.46, k), hemi: ["#7E92DC", "#4A4468", mel(0.7, 0.8, k)], soleil: { dir: [-0.45, 0.8, 0.6], c: "#A8BCFF", i: 1.05, ombre: 0.55, zone: 13 }, appoint: ["#DDE2FF", 0.2], lampes: L };
  }
  const a = pl === "assoit" || pl === "trois", b = pl === "demain";
  return { ...nuit, ciel: { ...nuit.ciel, zen: "#1E2A6A", mil: "#5A4E9A", hor: "#F09A7A", nuages: 0.35 }, envI: 0.42, hemi: ["#A8A0E0", "#8A5A4A", 0.82], soleil: { dir: [-0.5, 0.75, 0.62], c: "#FFD0A0", i: 1.25, ombre: 0.5, zone: pl === "soir" ? 18 : 13 }, appoint: ["#FFE4CC", 0.22], lampes: [
    { p: a ? [6.4, 4.0, 3.4] : b ? [-9.8, 4.0, 7.0] : [-0.6, 4.2, 4.4], c: "#FFD9A0", i: 17, dd: 12 }, { p: a ? [8.6, 4.4, -1.0] : b ? [-12.0, 4.6, 1.2] : [-3.4, 4.6, -0.4], c: "#FFC070", i: 12, dd: 10 }, { p: [FONT[0] + 0.3, 2.6, FONT[2] + 2.6], c: "#FFC24A", i: 26, dd: 13 }, { p: [3.6, 4.8, 0.2], c: "#FFB870", i: 12, dd: 10 }, { p: [PERE[0], PERE[1] + 1.6, PERE[2] + 0.9], c: "#FFC070", i: 6, dd: 8 },
  ] };
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["ÇA REMONTE…"], jaune: [], yAccroche: 0.125,
};
