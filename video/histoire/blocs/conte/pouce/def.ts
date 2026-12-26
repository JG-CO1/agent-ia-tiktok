/** Humour-pouce — le monde : un salon, un parc, une vitrine ; et la lumière de chacun. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile, sujets } from "./effets";
import { E, SAL, XC, XD, k01, lieuDe, mel, ouvre, planDe, type Donnees, type Lieu, type V3 } from "./histoire";
import { fixe } from "./lieux";

/** Où la caméra a besoin de lumière : devant les gens du plan. */
const FACE: Record<string, V3> = { s2p2: [XC, 5.0, 4.6], s4p4: [-2.0, 4.4, 3.4], s5p3: [-1.4, 4.6, 3.4], s6p2: [0.8, 4.4, 3.2], s6p3: [1.6, 4.4, 2.4], s10p1: [0.8, 4.4, 3.4], s10p2: [0.2, 4.2, 3.2], s10p3: [1.4, 3.6, 2.6], s11p1: [2.2, 3.4, 0.6], s11p2: [0.8, 4.4, 3.0], s12p1: [-0.9, 4.4, 2.6] };
function lumiere(d: Donnees, T: number, ou: Lieu): Eclairage {
  const p = planDe(d, T), e = E(d);
  if (ou === "parc") { const n = ECLAIRAGES.jour, pres = /^s[89]|^m2/.test(p); return { ...n, ciel: { ...n.ciel, zen: "#2E8FF0", mil: "#7CC8FF", hor: "#E4F6FF" }, envI: 0.5, hemi: ["#EAF6FF", "#8AB85A", 0.85], soleil: { dir: p === "s7p3" ? [0.3, 0.9, 0.6] : [0.45, 0.8, 0.62], c: "#FFF1CF", i: 2.35, ombre: 0.6, zone: p === "s7p1" ? 26 : pres ? 9 : 14 }, appoint: ["#FFF4E2", pres ? 0.3 : 0.22] }; }
  const n = ECLAIRAGES.interieur; if (ou === "vitrine") return { ...n, envI: 0.42, hemi: ["#FFFFFF", "#B88A6E", 0.95], soleil: { dir: [-0.2, 0.7, 1], c: "#FFF2DC", i: 1.7, ombre: 0.45, zone: 9 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0, 7.6, 5], c: "#FFE8C0", i: 12, dd: 11 }, { p: [-2.4, 4.6, 3.6], c: "#FFE2B8", i: 8, dd: 8 }, { p: [2.4, 4.6, 3.6], c: "#FFE2B8", i: 8, dd: 8 }] };
  const soir = ou === "salonC" ? 0 : 1, o = ouvre(d, T), L: Lampe[] = [{ p: FACE[p] ?? [XC + 0.9, 4.4, 3.0], c: "#FFE2B8", i: 9.5, dd: 9 }, { p: [XC, 5.0, 0.4], c: "#FFD49A", i: 9, dd: 7 }, { p: [3.4, 4.7, 0.8], c: "#FFD49A", i: 7, dd: 7 }, { p: [XD, 2.4, SAL.zf - 1.4], c: "#FFF6D8", i: (p === "s6p3" ? 26 : 12) * o, dd: 9 }, { p: [XD, 2.2, SAL.zf + 1.3], c: "#FFF2C8", i: p === "s6p3" ? 16 * k01(T, e.porte + 0.1, e.blanc) : 5 * o, dd: 8 }, { p: [-4.7, 3.0, SAL.zf + 1.2], c: "#CFEFFF", i: soir ? 0 : 7, dd: 6 }];
  return { ...n, envI: mel(0.46, 0.36, soir), hemi: [soir ? "#FFF2DE" : "#FFFFFF", "#A87A5E", mel(0.98, 0.82, soir)], soleil: { dir: [-0.3, 0.8, 0.85], c: soir ? "#FFE4BC" : "#FFF6E4", i: mel(1.75, 1.45, soir), ombre: 0.5 }, appoint: ["#FFF0E0", 0.22], lampes: L };
}
export const DEF: DefMonde<Donnees> & { prises: () => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => lieuDe(d, T), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere: (d, T, ou) => lumiere(d, T, ou as Lieu), sujets,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou as Lieu); },
  accroche: ["IL VA OÙ ?!"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
