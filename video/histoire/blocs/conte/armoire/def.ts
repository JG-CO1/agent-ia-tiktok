/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — le monde : quel lieu, quelles lumières. Au moment du GESTE, l'ambiance baisse et une lampe tombe sur la chose : même temps, même force, les quatre fois. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { fen, k01, mel, type V3 } from "../fleurs/poses";
import { PULL_V, acteurs } from "./acteurs";
import { effets, mobile, projo } from "./effets";
import { ALIEN, COFFRE, E, FEU, G_YANIS, H, H_COFFRE, MERE_G, lieuDe, type Donnees, type Moment } from "./histoire";
import { fixe } from "./lieux";

const CH = "#FFD69A", OR = "#FFE2A6";
type La = NonNullable<Eclairage["lampes"]>[number];
/** La lampe du projecteur, au-dessus de la chose et un peu devant. */
const spot = (v: V3, k: number, e: number): La => ({ p: [v[0] + 0.15, v[1] + 2.3 * e, v[2] + 1.5 * e], c: OR, i: 26 * e * e * k, dd: 6.5 * e });
/** L'ambiance baisse avec le projecteur. */
function baisse(b: Eclairage, k: number, lampes: La[]): Eclairage { const f = 1 - 0.42 * k; return { ...b, envI: b.envI * f, hemi: [b.hemi[0], b.hemi[1], b.hemi[2] * f], soleil: { ...b.soleil, i: b.soleil.i * (1 - 0.5 * k) }, lampes: lampes.slice(0, 6) }; }
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = H.seg(d, T), n = ECLAIRAGES.interieurNuit, i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, g = (m: Moment, q: string): number => (p === q ? projo(T, m) : 0);
  if (ou === "canyon") return { ...j, ciel: { ...j.ciel, zen: "#E89A5A", mil: "#F8C88A", hor: "#FFE6B8", nuages: 0.2 }, envI: 0.42, hemi: ["#FFE9C8", "#8A6AA0", 0.8], soleil: { dir: [0.42, 0.8, 0.72], c: "#FFE2A8", i: 2.3, ombre: 0.7, zone: 16 }, appoint: ["#FFF0E0", 0.18], lampes: [] };
  if (ou === "camp") {
    const s = p === "s3p5" ? k01(T, e.c("s3p5"), e.c("s3p5") + 0.4) : 0, o = p === "s5p1" ? k01(T, e.ouvre, e.ouvre + 0.45) : 0, fl = 1 + 0.07 * Math.sin(T * 17) + 0.05 * Math.sin(T * 29), ec = p === "s3p5" ? fen(T, e.eclair, e.eclair + 0.03, e.eclair + 0.1, e.eclair + 0.34) + fen(T, e.eclair2, e.eclair2 + 0.03, e.eclair2 + 0.1, e.eclair2 + 0.34) : 0;
    return { ...n, ciel: { ...j.ciel, zen: s > 0.5 ? "#2A2448" : "#C87A5A", mil: s > 0.5 ? "#4A3E6A" : "#EAAE7A", hor: s > 0.5 ? "#7A6A8A" : "#FFDCA8", nuages: 0.3 + 0.5 * s }, envI: mel(0.34, 0.2, s) + 0.18 * ec, hemi: [s > 0.5 ? "#A8A0E0" : "#FFE0C0", "#7A5A7A", mel(0.72, 0.48, s) + 0.5 * ec], soleil: { dir: [mel(0.3, 0.2, o), 0.8, mel(0.75, 0.6, o)], c: s > 0.5 ? "#B8B4F0" : "#FFE2B4", i: mel(1.5, 0.8, s) + 0.9 * ec, ombre: 0.65, zone: 14 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [FEU[0], 1.5, FEU[2] + 0.7], c: "#FF9A3A", i: 9 * fl * (1 - 0.3 * s), dd: 6 }, { p: [2.4, 3.2, 1.6], c: s > 0.5 ? "#B8B0F0" : "#FFD9A0", i: 5, dd: 6 }, ...(o > 0 ? [{ p: [1.4, 5, -3.2] as V3, c: "#FFE2A8", i: 34 * o, dd: 12 }] : [])] };
  }
  if (ou === "cuisine") { const du = p === "s3p4" ? k01(T, e.c("s3p4"), e.c("s3p4") + 0.3) : 0; return { ...i, envI: 0.34 - 0.1 * du, hemi: ["#FFF0DA", "#A87E62", 0.75 - 0.2 * du], soleil: { dir: [mel(0.35, -0.55, du), mel(0.8, 0.5, du), 0.8], c: du > 0.5 ? "#FFB066" : "#FFE8C4", i: 1.7, ombre: 0.6 }, appoint: ["#FFF2E4", 0.18], lampes: [{ p: [0, 3.4, -0.6], c: CH, i: 6, dd: 6 }, { p: [-1.9, 2.9, -1.2], c: CH, i: 6 + 5 * du, dd: 5 }] }; }
  if (ou === "rue" || ou === "place" || ou === "facade") return { ...j, ciel: { ...j.ciel, zen: "#3E90E8", mil: "#92CEF6", hor: "#FFF0CC", nuages: 0.55 }, envI: 0.45, hemi: ["#D8ECFF", "#D8B894", 0.85], soleil: { dir: [ou === "rue" ? 0.5 : -0.45, 0.85, 0.68], c: "#FFEBC4", i: 2.2, ombre: 0.7, zone: 16 }, appoint: ["#FFF4E6", 0.16], lampes: [] };
  if (ou === "chambre" || ou === "question") { const k = ou === "question" ? 0 : p === "s5p3" ? g(e.G1, "s5p3") : p === "s5p2" ? 0 : 0.8; return baisse({ ...i, envI: 0.36, hemi: ["#FFF0E0", "#A88A8A", 0.78], soleil: { dir: [0.3, 0.8, 0.9], c: "#FFE8C4", i: 1.65, ombre: 0.6 }, appoint: ["#FFF2E4", 0.18], lampes: [] }, k, [{ p: [-1.9, 3.1, 0.2], c: CH, i: 6, dd: 6 }, { p: [2.6, 3.0, 1.2], c: CH, i: 5, dd: 6 }, ...(k > 0 ? [spot(PULL_V, k, 1)] : [])]); }
  if (ou === "coupe") return { ...n, ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#1A2A68", mil: "#3A4E98", hor: "#8A7AB8" }, envI: 0.32, hemi: ["#D8C8F0", "#7A5A6A", 0.72], soleil: { dir: [0.3, 0.7, 0.9], c: "#FFE2C0", i: 1.15, ombre: 0.55, zone: 16 }, appoint: ["#FFE8D0", 0.18], lampes: [0, 1, 2].map((r) => ({ p: [0, 3.55 * r + 2.4, 2.2] as V3, c: OR, i: 5 + 6 * k01(T, e.coupe[4 - 2 * r], e.coupe[4 - 2 * r] + 0.06), dd: 5.5 })) };
  if (ou === "ile") { const k = p === "s7p4" ? g(e.G2, "s7p4") : p === "s7p5" ? 0.8 : 0; return baisse({ ...ECLAIRAGES.soir, ciel: { ...ECLAIRAGES.soir.ciel, zen: "#3E7AC8", mil: "#F2A878", hor: "#FFE0A0", nuages: 0.45 }, envI: 0.45, hemi: ["#FFE2C8", "#8A8AA8", 0.8], soleil: { dir: [-0.5, 0.65, 0.75], c: "#FFD49A", i: 2.2, ombre: 0.7, zone: 14 }, appoint: ["#FFF0E0", 0.2] }, k, k > 0 ? [spot([COFFRE[0], COFFRE[1] + H_COFFRE * 0.72, COFFRE[2]], k, 0.8)] : []); }
  if (ou === "dome") { const k = p === "s8p4" ? g(e.G3, "s8p4") : p === "s8p5" ? 1 : 0; return baisse({ ...n, envI: 0.3, hemi: ["#A8B0F0", "#4A3E5E", 0.68], soleil: { dir: [0.3, 0.8, 0.8], c: "#D8DCFF", i: 1.15, ombre: 0.6 }, appoint: ["#E8E4FF", 0.2] }, k * 0.8, [{ p: [-1.6, 3.4, 0.4], c: "#FFC878", i: 10, dd: 6 }, { p: [2.6, 3.2, -1.2], c: "#FFC878", i: 9, dd: 6 }, { p: [0.3, 3.6, 2.2], c: "#C8D0FF", i: 4 + (p === "s8p1" || p === "s8p2" || p === "s8p3" ? 2 : 0), dd: 7 }, ...(k > 0 ? [spot([ALIEN[0], 1.86, ALIEN[2]], k, 0.95)] : [])]); }
  // le salon : le jour, puis L'EFFET (tout baisse, un seul rond de lumière), puis le jour qui revient d'un coup
  const k = p === "s11p3" ? 0.35 + 0.65 * projo(T, e.G4) : p === "s11p1" ? 0.35 * k01(T, e.leve, e.leve + 0.4) : p === "s12p1" ? 1 - k01(T, e.eteint, e.eteint + 0.05) : 0, L0: V3 = p === "s12p1" ? [0.62, 2.7, 0.6] : [MERE_G[0] - 0.2, 1.62, MERE_G[2] + 0.3];
  return baisse({ ...i, envI: 0.36, hemi: ["#FFF0DE", "#A8867A", 0.78], soleil: { dir: [-0.3, 0.8, 0.9], c: "#FFE8C4", i: 1.65, ombre: 0.6 }, appoint: ["#FFF2E4", 0.18], lampes: [] }, k, [{ p: [-2.2, 3.2, 0.2], c: CH, i: 5, dd: 6 }, { p: [2.4, 3.2, 0.4], c: CH, i: 5, dd: 6 }, ...(p === "s11p3" || p === "s12p1" ? [spot(L0, p === "s11p3" ? projo(T, e.G4) : k, 0.82)] : []), ...(p === "s11p1" ? [{ p: [G_YANIS.p[0] - 1.2, 2.6, 2.2] as V3, c: "#FFD08A", i: 8 * k01(T, e.leve, e.leve + 0.5), dd: 6 }] : [])]);
}
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["ALLÔ, MAMAN ?"], jaune: [], yAccroche: 0.125,
};
