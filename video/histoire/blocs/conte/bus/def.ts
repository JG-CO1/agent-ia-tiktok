/** « Le bus » (bus) — le monde : lieux, lumières (nuit bleue, bus doré), accroche. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { SpecCiel } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { NEZ, RT, YB, k01, mel, pt, tr, type V3 } from "./communs";
import { acteurs, courseIlyan } from "./acteurs";
import { effets, lieu2, mobile } from "./effets";
import { DEDANS, E, H, bus, busRoute, horsGrille, jaune } from "./histoire";
import { fixe } from "./lieux";

const C = (zen: string, mil: string, hor: string, o: Partial<SpecCiel> = {}): SpecCiel => ({ zen, mil, hor, sol: [-0.45, 0.5, 0.6], solC: "#DCE8FF", halo: 0.18, disque: 0, nuages: 0.25, eclair: 0, nuit: 1, ...o });
const NUIT = C("#0C1440", "#1D2C6E", "#4A5CA8");
const OR = "#FFC766", CHAUD = "#FFDCA0", LUNE = "#A9BEFF";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const hg = horsGrille(T), pl = hg ? (T < 300 ? "face" : "gars") : H.seg(d, T), n = ECLAIRAGES.interieurNuit, L: Lampe[] = [], u = hg ? 1 : T - E(d).c(pl);
  if (ou === "chambre") {
    const b = hg ? { M: tr(null, [0, YB, NEZ]), vis: true, nez: [0, YB, NEZ] as V3 } : bus(d, T), j = hg ? { k: 1, dir: [0, 0.4, 1] as V3 } : jaune(d, T), int = hg || DEDANS.includes(pl);
    if (int) {
      L.push({ p: [-2.4, 2.1, -3.7], c: CHAUD, i: 5, dd: 7 }, { p: [mel(0, 1.6, Math.min(1, Math.abs(j.dir[0]))) * Math.sign(j.dir[0] || 1), 2.3, 0.75], c: OR, i: 24 * j.k, dd: 13 }, { p: [0.2, 3.7, -1.5], c: "#FFC890", i: 3.2 + 7 * j.k, dd: 8 });
      if (b.vis) L.push({ p: pt(b.M, [-0.3, 3.3, 1.5]), c: CHAUD, i: 12, dd: 7 }, { p: pt(b.M, [0.9, 3.3, 3.6]), c: CHAUD, i: 10, dd: 7 });
      L.push({ p: [1.4, 3.6, -5.8], c: "#8FA8FF", i: 5, dd: 9 });
      const noir = pl === "passe" ? k01(T, E(d).passe, E(d).noir) : 0;
      return { ...n, ciel: NUIT, envI: 0.34, hemi: ["#8799EA", "#7A5E52", mel(0.72, 0.5, noir)], soleil: { dir: [0.35, 0.75, 0.75], c: LUNE, i: 0.85, ombre: 0.55, zone: 9 }, appoint: [noir > 0.5 ? "#B8C8FF" : "#FFE2BC", mel(0.17, 0.12, noir)], lampes: L };
    }
    if (b.vis) L.push({ p: pt(b.M, [0, 3.2, 1.8]), c: CHAUD, i: 14, dd: 9 }, { p: pt(b.M, [0.4, 3.2, 8.5]), c: CHAUD, i: 16, dd: 10 }, { p: pt(b.M, [0.4, 3.2, 15.5]), c: CHAUD, i: 14, dd: 10 });
    if (pl === "crie") L.length = 0, L.push({ p: pt(b.M, [0.3, 3.4, 2.6]), c: CHAUD, i: 11, dd: 8 }, { p: [0.3, 2.9, 0.9], c: OR, i: 16, dd: 8 }, { p: [-2.4, 2.4, -3.7], c: CHAUD, i: 8, dd: 8 }, { p: [1.4, 3.6, -3.8], c: "#FFD9A8", i: 9, dd: 8 });
    else L.push({ p: [16.4, 4.6, 6.1], c: OR, i: 60, dd: 20 }, { p: [4.35, 4.6, 13.6], c: OR, i: 45, dd: 16 }, { p: [0.4, 2.8, -1.6], c: CHAUD, i: 10, dd: 8 });
    if (pl === "couru") L.push({ p: [1.6, 2.4, 1.2], c: OR, i: 18, dd: 9 });
    if (pl === "arret") L.push({ p: [9.4, 3.0, 4.4], c: CHAUD, i: 12, dd: 7 });
    return { ...ECLAIRAGES.nuit, ciel: NUIT, envI: 0.42, hemi: ["#7F95EA", "#5A5E8E", 0.82], soleil: { dir: [0.55, 0.8, 0.55], c: LUNE, i: 1.35, ombre: 0.55 }, appoint: ["#DCE4FF", 0.16], lampes: L };
  }
  if (ou === "coupe") return { ...n, ciel: NUIT, envI: 0.36, hemi: ["#93A4EE", "#6A5A66", 0.72], soleil: { dir: [-0.3, 0.75, 0.9], c: LUNE, i: 0.9, ombre: 0.5, zone: 12 }, appoint: ["#FFF0DC", 0.12], lampes: [{ p: [-2.1, 3.2, -0.5], c: "#D6E8FF", i: 11, dd: 6 }, { p: [-1.4, 2.6, -2.6], c: "#EAF4FF", i: 5, dd: 5 }, { p: [2.1, 3.2, -0.5], c: "#FFB070", i: 12, dd: 6 }, { p: [2.9, 2.6, -2.6], c: "#FF9A5A", i: 6, dd: 5 }] };
  if (ou === "route") {
    const r = busRoute(d, T), x = pl === "monte" ? RT.stop - 1.4 : courseIlyan(d, T).p[0], ef = pl === "effet" ? k01(T, E(d).vague, E(d).vague + 0.25) : 0;
    L.push({ p: pt(r.M, [1.2, 3.0, 18.2]), c: CHAUD, i: 26, dd: 13 }, { p: pt(r.M, [1.6, 3.0, 8]), c: CHAUD, i: 22, dd: 12 }, { p: pt(r.M, [1.3, 3.2, 2.0]), c: CHAUD, i: pl === "monte" ? 20 : 12, dd: 9 }, { p: [Math.round((x - 9.5) / 11) * 11 + 9.5, 5.4, 1.9], c: OR, i: 46, dd: 15 }, { p: [x + 0.4, 3.0 + 0.4 * ef, -2.4], c: "#FFC24A", i: 10 + 34 * ef, dd: 11 });
    return { ...ECLAIRAGES.nuit, ciel: NUIT, envI: 0.44, hemi: ["#7F95EA", "#5A5E8E", 0.8], soleil: { dir: [-0.35, 0.8, 0.8], c: LUNE, i: 1.3, ombre: 0.55 }, appoint: ["#E4E8FF", 0.17], lampes: L };
  }
  // dans le bus : plafonniers dorés, nuit bleue aux vitres ; au feu rouge la cabine rougit
  const rouge = pl === "feu" ? 1 : pl === "photos" ? 1 - k01(u, 1.0, 1.05) : 0, vert = pl === "photos" ? 1 - rouge : 0, z0 = pl === "photos" || pl === "feu" ? 0.62 : 1, passe = ["pere", "ligne", "assis", "retro"].includes(pl) ? 0.5 + 0.5 * Math.sin(T * 3.9) : 0;
  L.push({ p: [0.1, 3.5, 2.0], c: CHAUD, i: 13 * z0, dd: 8 }, { p: [0.1, 3.5, 5.8], c: CHAUD, i: 13 * z0, dd: 8 }, { p: [0.1, 3.5, 10.2], c: CHAUD, i: 14 * z0, dd: 9 }, { p: [0.1, 3.5, 15.2], c: CHAUD, i: 13, dd: 9 });
  if (rouge + vert > 0.05) L.push({ p: [0.7, 2.6, pl === "feu" ? 0.3 : 1.5], c: rouge > 0.5 ? "#FF3A2A" : "#5AF09A", i: pl === "feu" ? 20 : 9, dd: 9 }); else L.push({ p: [mel(-2.4, -1.2, passe), 2.7, -1.6], c: OR, i: 8 + 9 * passe, dd: 8 });
  return { ...n, ciel: NUIT, envI: 0.4, hemi: rouge > 0.5 ? ["#D88A9A", "#6A4A5A", 0.62] : ["#C9C6EE", "#9A7A5E", 0.78], soleil: { dir: ou === "busD" ? [0.8, 0.75, 0.1] : ou === "bus" && pl !== "ligne" ? [0.2, 0.85, 0.7] : [0.25, 0.8, -0.75], c: "#FFE6C0", i: 0.95, ombre: 0.5, zone: 10 }, appoint: [rouge > 0.5 ? "#FFC0A8" : "#FFF0DA", 0.17], lampes: L };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieu2, fixe: (ou) => fixe(ou), mobile, effets, lumiere, accroche: ["UN BUS À", "MA FENÊTRE ?!"], jaune: [1], yAccroche: 0.115 };
