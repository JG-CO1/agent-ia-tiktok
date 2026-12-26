/** Humour-demain — le monde : une cuisine, trois états, une porte jaune, et la lumière de chaque arrivée. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile, sujets } from "./effets";
import { E, XP, PO, ampoule, angPorte, borne, k01, lieuDe, mel, planDe, type Donnees, type Lieu, type V3 } from "./histoire";
import { fixe } from "./lieux";

const hx = (a: string, b: string, k: number): string => { const f = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16); return "#" + [0, 1, 2].map((i) => Math.round(mel(f(a, i), f(b, i), k)).toString(16).padStart(2, "0")).join(""); };
/** Où la caméra a besoin de lumière : devant les gens du plan. */
const FACE: Record<string, V3> = { s3p2: [-4.4, 4.2, 2.0], s3p3: [-1.2, 4.6, 4.2], s3p4: [3.6, 4.4, 1.8], s3p5: [3.4, 4.4, 1.8], s3p6: [3.8, 4.4, 1.6], s7p1: [-2.2, 5.0, 4.6], s7p2: [-2.2, 5.0, 4.6], s8p1: [-2.4, 1.7, 4.4], s8p2: [-2.7, 1.3, 3.4], s8p3: [-1.7, 1.9, 4.4], s11p3: [-2.4, 4.4, 4.4], s11p4: [-3.9, 4.0, 3.6], s12p1: [-3.9, 4.0, 3.6], s10p1: [-1.0, 5.0, 3.4] };
function lumiere(d: Donnees, T: number, ou: Lieu): Eclairage {
  const n = ECLAIRAGES.interieur, p = planDe(d, T), e = E(d), a = ampoule(d, T), o = borne(angPorte(d, T) / 1.2), net = ou === "propre" ? 1 : p === "s10p1" ? k01(T, e.ballet, e.fige) : 0, nuit = /^s1[12]/.test(p) ? 1 : 0, eteint = p === "s11p4" ? k01(T, e.saute, e.saute + 0.12) : p === "s12p1" ? 1 : 0;
  const clair = net * (1 - nuit), L: Lampe[] = [
    { p: FACE[p] ?? [1.0, 4.8, 3.2], c: "#FFE2B8", i: p === "s8p2" ? 5.5 : mel(mel(9, 11, clair), 9.5, nuit), dd: 9 }, { p: [XP, 4.5, PO.z + 1.1], c: "#FFDC84", i: 8 * a * (1 - eteint), dd: 6 }, { p: [XP, 2.6, -6.6], c: "#FFC060", i: 13 * Math.max(0.15, o), dd: 7 },
    { p: [-4.4, 4.5, -1.6], c: hx("#FFC890", "#FFF2DA", clair), i: mel(7, 9, clair), dd: 7 }, { p: [-1.6, 4.5, -0.4], c: "#FFD9A0", i: mel(6, 8, clair), dd: 7 }, { p: [3.9, 4.6, -1.2], c: hx("#FFC890", "#FFF2DA", clair), i: mel(7, 9, clair), dd: 7 }];
  return { ...n, envI: mel(mel(0.33, 0.42, clair), 0.27, nuit), hemi: [hx(hx("#FFF2DE", "#FFFFFF", clair), "#D8DCFF", nuit), hx("#A87A5E", "#7A5A7E", nuit), mel(mel(0.78, 0.92, clair), 0.6, nuit)], soleil: { dir: [-0.3, 0.8, 0.85], c: hx(hx("#FFE0B4", "#FFF4E0", clair), "#FFD0A8", nuit), i: mel(mel(1.4, 1.6, clair), 1.05, nuit), ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: L };
}
export const DEF: DefMonde<Donnees> & { prises: () => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => lieuDe(d, T), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere: (d, T, ou) => lumiere(d, T, ou as Lieu), sujets,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou as Lieu); },
  accroche: ["ILS SONT DEUX ?!"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
