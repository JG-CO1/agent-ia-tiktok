/** Humour-avis — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { acteurs } from "./acteurs";
import { effets, mobile, sujets } from "./effets";
import { E, k01, lieuDe, mel, planDe, podium, type Lieu, type V3 } from "./histoire";
import { fixe } from "./lieux";

const hx = (a: string, b: string, k: number): string => { const f = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16); return "#" + [0, 1, 2].map((i) => Math.round(mel(f(a, i), f(b, i), k)).toString(16).padStart(2, "0")).join(""); };
const CH = "#FFD79A";
function lumiere(d: Donnees, T: number, ou: Lieu): Eclairage {
  const n = ECLAIRAGES.interieur, p = planDe(d, T), e = E(d);
  if (ou === "rue") { const g = ECLAIRAGES.jour; return { ...g, ciel: { ...g.ciel, zen: "#2E7ED0", mil: "#86C4F2", hor: "#FFE8C8", nuages: 0.55 }, envI: 0.45, hemi: ["#D8E8FF", "#D8B894", 0.8], soleil: { dir: [-0.5, 0.75, 0.8], c: "#FFE8C0", i: 2.2, ombre: 0.6, zone: 20 }, appoint: ["#FFF2E4", 0.16], lampes: [{ p: [2.4, 2.7, -3.4], c: "#FFE2A8", i: p === "s3p2" ? 4 * (1 - k01(T, e.rideau, e.rideau + 0.25)) : 4, dd: 4 }] }; }
  if (ou === "porche" || ou === "porcheNuit") {
    const g = ECLAIRAGES.jour, k = p === "s7p1" ? k01(T, e.c("s7p1"), e.minuterie + 0.1) : 0, hall = ou === "porche" ? 1 : 0;
    return { ...g, ciel: { ...g.ciel, zen: hx("#3A86D8", "#0E1648", k), mil: hx("#8CC8F2", "#2E3A8A", k), hor: hx("#FFE6C0", "#7A5AA8", k), nuages: mel(0.55, 0.25, k), nuit: k, halo: mel(g.ciel.halo, 0.05, k), disque: mel(g.ciel.disque, 0, k) }, envI: mel(0.45, 0.34, k), hemi: [hx("#D8E8FF", "#7C8CE0", k), hx("#D8B894", "#4A3E72", k), mel(0.8, 0.85, k)], soleil: { dir: [-0.45, 0.7, 0.85], c: hx("#FFE8C0", "#A8B8FF", k), i: mel(2.1, 1.0, k), ombre: 0.55, zone: 18 }, appoint: [hx("#FFF2E4", "#FFE0C0", k), mel(0.16, 0.2, k)], lampes: [{ p: [0.9, 3.0, -3.4], c: "#FFD890", i: 11 * hall, dd: 6 }, { p: [-2.6, 4.6, 1.3], c: "#FFC880", i: 12 * k, dd: 8 }, { p: [0.2, 3.6, 3.4], c: "#FFD8B0", i: 5 * k, dd: 7 }] };
  }
  if (ou === "chambre") return { ...n, envI: 0.36, hemi: ["#F4EEFF", "#A87A62", 0.84], soleil: { dir: [0.38, 0.8, 0.8], c: "#FFEBD2", i: 1.45, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.2, 5.0, 3.2], c: "#FFE2B4", i: 9, dd: 9 }, { p: [0.9, 4.3, -0.8], c: CH, i: 8, dd: 8 }, { p: [-2.8, 4.2, -2.0], c: "#FFB8E0", i: 6, dd: 6 }, { p: [3.4, 3.2, -2.2], c: "#FFE0A0", i: 5, dd: 5 }] };
  if (ou === "couloir") return { ...n, envI: 0.36, hemi: ["#FFF0DC", "#A87A62", 0.82], soleil: { dir: [0.3, 0.8, 0.85], c: "#FFEBD2", i: 1.35, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0, 4.8, -3.2], c: CH, i: 10, dd: 8 }, { p: [0, 4.8, 0.4], c: CH, i: 9, dd: 8 }, { p: [0.4, 5.0, 4.2], c: "#FFE2B4", i: 9, dd: 9 }] };
  if (ou === "salon") {
    if (p === "s10p2" || p === "s10p3") return { ...ECLAIRAGES.interieurNuit, envI: 0.3, hemi: ["#FFDCC8", "#7A5A6A", 0.66], soleil: { dir: [0.35, 0.7, 0.9], c: "#FFD0A0", i: 1.15, ombre: 0.55 }, appoint: ["#FFE8D0", 0.2], lampes: [{ p: [1.2, 1.5, 1.3], c: "#A890FF", i: 3.4, dd: 5 }, { p: [-2.9, 4.8, -1.0], c: CH, i: 9, dd: 8 }, { p: [2.7, 5.0, 0.4], c: "#FFB890", i: 7, dd: 8 }, { p: [0, 4.6, 4.4], c: "#FFDCB0", i: 7, dd: 9 }, { p: [-4.0, 2.6, -1.0], c: "#FFC070", i: 5, dd: 5 }] };
    return { ...n, envI: 0.36, hemi: ["#F4FFF0", "#A87E60", 0.84], soleil: { dir: [0.38, 0.8, 0.8], c: "#FFEBD2", i: 1.45, ombre: 0.5 }, appoint: ["#FFF0E0", 0.2], lampes: [{ p: [0.3, 5.0, 3.0], c: "#FFE2B4", i: 9, dd: 9 }, { p: [-2.9, 4.9, -1.0], c: CH, i: 7, dd: 8 }, { p: [2.7, 5.1, 0.3], c: CH, i: 7, dd: 8 }, { p: [0.4, 4.4, -0.2], c: "#FFFFFF", i: p === "s5p1" ? 7 : 3, dd: 6 }] };
  }
  // la cuisine, et le ciel
  const no = p === "s10p1" ? k01(T, e.noir, e.noir + 0.3) : 0, s = p === "s10p1" ? k01(T, e.murs, e.murs + 0.9) : 0, soir = /^s1[1-3]/.test(p) ? 1 : 0, q = podium(p), star = p === "s9p3" ? k01(T, e.ejecte - 0.1, e.ejecte + 0.25) : 0, et = p === "s10p1" ? k01(T, e.allume, e.murs) : 0;
  const L: Lampe[] = [{ p: [0.3, 4.9, 3.0], c: hx("#FFE2B4", "#8A9CFF", no), i: mel(9, 2.2, no), dd: 9 }, { p: [-2.6, 4.7, -0.7], c: CH, i: 7 * (1 - no), dd: 8 }, { p: [2.6, 4.9, -0.3], c: CH, i: 7 * (1 - no), dd: 8 }, { p: [-1.5, 3.4, -2.6], c: soir ? "#FFB070" : "#DDF0FF", i: 5 * (1 - no), dd: 6 }, { p: [q[0], H(q), q[2] + 1.3] as V3, c: "#FFE9A0", i: (3 + 7 * star) * (1 - no), dd: 5 }, { p: p === "s10p1" ? [mel(-0.1, 0, s), mel(3.5, 5.2, s), mel(1.4, 1.6, s)] : [0, -80, 0], c: "#FFD870", i: p === "s10p1" ? mel(5 * et, 26, s) : 0, dd: mel(5, 13, s) }];
  return { ...n, ciel: { ...n.ciel, zen: "#0B1250", mil: "#3A2E9A", hor: "#B060C0", nuages: 0.12, nuit: 1, halo: 0.05, disque: 0 }, envI: mel(mel(0.36, 0.08, no), 0.3, s), hemi: [hx(hx("#F4FBFF", "#FFE2C4", soir), "#7A8AF0", no), hx("#A87E60", "#4A3A7A", no), mel(mel(soir ? 0.74 : 0.84, 0.34, no), 0.78, s)], soleil: { dir: [0.38, 0.8, 0.8], c: hx(soir ? "#FFD9A8" : "#FFEBD2", "#A8B4FF", no), i: mel(mel(1.45, 0.16, no), 0.85, s), ombre: 0.5 }, appoint: [hx("#FFF0E0", "#FFE4B0", no), mel(mel(0.2, 0.05, no), 0.18, s)], lampes: L };
}
const H = (q: V3): number => 3.4 + 0 * q[0];
export const DEF: DefMonde<Donnees> & { prises: () => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, fixe: (ou) => fixe(ou), lieu: (d, T) => lieuDe(d, T), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere: (d, T, ou) => lumiere(d, T, ou as Lieu), sujets,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou as Lieu); },
  accroche: ["AVIS VÉRIFIÉ"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
