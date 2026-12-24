/** « Les objets ont la rage » (humour-objets) — le monde : quel lieu, quelles lumières, qui est un héros (les objets qui parlent). */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { fen, k01, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { effets } from "./effets";
import { E, FRIGO1, FRIGO2, H, RF1, RF2, aLaParole, bouche, lieuDe } from "./histoire";
import { LAMPE_I, mobile, vivants } from "./jeu";
import { fixe } from "./lieux";
import { boitesMonde, corpsFrigo } from "./vivants";

const CH = "#FFD69A", FR = "#CDEBFF";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), n = ECLAIRAGES.interieurNuit;
  if (ou === "cuisine" || ou === "bac") {
    const B = corpsFrigo({ p: FRIGO1, ry: RF1 }), ouv = p === "s1p1" ? 1 - k01(T, 0.8, 0.98) : p === "s2p2" || p === "s2p3" ? k01(T, e.ouvre, e.ouvre + 0.25) : 0, D = pt(B, [0.1, 1.5, 1.7]);
    const L: Lampe[] = [{ p: [0.4, 3.5, 3.0], c: "#FFD9A0", i: 8.5, dd: 8 }, { p: [2.2, 3.1, -0.9], c: "#FFC070", i: 7, dd: 6 }, { p: D, c: FR, i: 5.5 * ouv, dd: 5 }, { p: [-2.0, 3.4, 1.2], c: "#FFE2B4", i: p === "s1p2" ? 7 : 4, dd: 6 }];
    if (ou === "bac") return { ...n, envI: 0.28, hemi: ["#D8ECFF", "#8A6A5A", 0.75], soleil: { dir: [-0.3, 0.7, -0.8], c: "#E8F4FF", i: 1.1, ombre: 0.4 }, appoint: ["#E8F4FF", 0.24], lampes: [{ p: pt(B, [0, 1.95, -0.1]), c: "#E8F6FF", i: 1.5, dd: 3 }, { p: pt(B, [0.2, 2.0, 1.2]), c: FR, i: 3.2, dd: 5 }, { p: [2.0, 3.2, 3.2], c: "#FFC070", i: 8, dd: 6 }, { p: [-1.6, 3.2, 3.6], c: "#FFC070", i: 6, dd: 6 }] };
    return { ...n, envI: 0.27, hemi: ["#C8C4EC", "#8A5A4A", 0.62], soleil: { dir: [0.35, 0.8, 0.75], c: "#D8DCFF", i: 0.95, ombre: 0.55 }, appoint: ["#FFE8D0", 0.22], lampes: L };
  }
  if (ou === "rue") { const j = ECLAIRAGES.jour; return { ...j, ciel: { ...j.ciel, zen: "#4A98E8", mil: "#9AD2F6", hor: "#FFF0CC", nuages: 0.5 }, envI: 0.45, hemi: ["#D8ECFF", "#D8B894", 0.85], soleil: { dir: [-0.55, 0.85, 0.6], c: "#FFEBC4", i: 2.3, ombre: 0.7, zone: 16 }, appoint: ["#FFF4E6", 0.15] }; }
  if (ou === "couloir") return { ...ECLAIRAGES.interieur, envI: 0.33, hemi: ["#FFF2DC", "#B8805E", 0.75], soleil: { dir: [0.25, 0.75, 0.8], c: "#FFEBCB", i: 1.35, ombre: 0.55 }, appoint: ["#FFF2E4", 0.18], lampes: [{ p: [0, 3.9, -4.4], c: CH, i: 9, dd: 6 }, { p: [0, 3.9, -1.0], c: CH, i: 7, dd: 6 }] };
  if (ou === "palier") return { ...n, envI: 0.25, hemi: ["#B8AEE4", "#6A4A4A", 0.58], soleil: { dir: [0.3, 0.8, 0.7], c: "#C8C8F0", i: 0.7, ombre: 0.5 }, appoint: ["#FFE4CC", 0.2], lampes: [{ p: [0.35, 3.4, -4.6], c: "#FFDCA6", i: 7.5, dd: 6 }, { p: [0, 0.35, -5.7], c: "#FFA040", i: 3.2, dd: 4 }, { p: [-0.6, 3.6, -1.6], c: "#FFC890", i: 4, dd: 5 }] };
  if (ou === "salon") return { ...ECLAIRAGES.interieur, envI: 0.35, hemi: ["#EEF4FF", "#C0906A", 0.75], soleil: { dir: [-0.45, 0.8, 0.75], c: "#FFEBC8", i: 1.7, ombre: 0.6 }, appoint: ["#FFF4EA", 0.17], lampes: [{ p: [2.1, 2.5, -0.9], c: CH, i: 4, dd: 5 }] };
  if (ou === "bain") {
    if (p === "s6p2") return { ...ECLAIRAGES.interieur, envI: 0.33, hemi: ["#FFF0EA", "#B0A09A", 0.75], soleil: { dir: [0.35, 0.8, 0.8], c: "#FFEBD2", i: 1.45, ombre: 0.55 }, appoint: ["#FFF2E8", 0.17], lampes: [{ p: [-0.6, 3.5, 0.6], c: "#FFE2BC", i: 5, dd: 6 }] };
    const q = LAMPE_I(T); return { ...n, envI: 0.24, hemi: ["#A8B0E8", "#5A4A5E", 0.55], soleil: { dir: [-0.4, 0.75, 0.8], c: "#B8C4F4", i: 0.75, ombre: 0.55 }, appoint: ["#FFE8D2", 0.2], lampes: [{ p: [q[0], q[1] - 0.35, q[2] + 0.1], c: "#FFEFC4", i: p === "s5p2" ? mel(5.5, 0.8, k01(T, e.etire - 0.1, e.etire + 0.25)) : 5.5, dd: 5 }, { p: [-1.5, 2.9, 2.0], c: "#FFD0C0", i: 6.5, dd: 6 }, { p: [0.2, 2.6, -0.4], c: "#8ADCD0", i: p === "s5p3" ? 5 : 2.4, dd: 4 }] };
  }
  if (ou === "concert") { const s = (k: number) => 5 + 3 * Math.sin(T * 7 + k); return { ...n, envI: 0.24, hemi: ["#C89AE8", "#5A3A6A", 0.6], soleil: { dir: [0.2, 0.75, 0.85], c: "#FFE8E0", i: 1.0, ombre: 0.5 }, appoint: ["#FFE8E0", 0.18], lampes: [{ p: [-1.7, 3.2, 1.2], c: "#FF5AA0", i: s(0), dd: 6 }, { p: [1.7, 3.2, 1.2], c: "#4AD8E8", i: s(2.2), dd: 6 }, { p: [0, 4.0, 2.6], c: "#FFF0D0", i: 7, dd: 7 }, { p: [0, 2.6, -1.4], c: "#8A5AF0", i: 8, dd: 5 }] }; }
  if (ou === "chambre") return { ...ECLAIRAGES.interieur, envI: 0.32, hemi: ["#FFE6DC", "#9A7A9A", 0.72], soleil: { dir: [0.35, 0.75, 0.8], c: "#FFE2B8", i: 1.45, ombre: 0.6 }, appoint: ["#FFF0E4", 0.17], lampes: [{ p: [1.7, 2.7, -0.7], c: "#FFD090", i: 3.4, dd: 5 }, { p: [-1.6, 3.2, 1.2], c: "#FFE0C8", i: 5, dd: 6 }] };
  // le salon, le soir
  const al = p === "s8p2" ? k01(T, e.lampe, e.lampe + 0.06) : p === "s8p3" ? 0.6 : 1, dl = ou === "deluge", B = corpsFrigo({ p: FRIGO2, ry: RF2 }), fl = p === "s11p3" ? fen(T, e.craque, e.craque + 0.1, e.craque + 0.5, e.craque + 1.2) : 0;
  if (ou === "seuil") return { ...n, envI: 0.25, hemi: ["#A8B4EC", "#6A4A4A", 0.6], soleil: { dir: [-0.25, 0.75, -0.8], c: "#D8DCFF", i: 0.95, ombre: 0.5 }, appoint: ["#FFE8D4", 0.22], lampes: [{ p: [0, 3.3, 3.7], c: "#FFDCA8", i: 7, dd: 6 }, { p: [0.2, 3.2, 7.0], c: "#FFC078", i: 10, dd: 6 }, { p: [-1.4, 2.4, 0.6], c: "#8AA8F0", i: 4, dd: 5 }] };
  return { ...n, envI: 0.25, hemi: ["#A8B4F0", "#6A4A4E", mel(0.5, dl ? 0.72 : 0.62, al)], soleil: { dir: [0.25, 0.75, 0.85], c: dl ? "#E0F0FF" : "#D4D8FF", i: mel(0.55, dl ? 1.15 : 0.95, al), ombre: 0.5 }, appoint: ["#FFE8D4", p === "s8p2" ? 0.15 : 0.2], lampes: [{ p: [-0.75, dl ? 4.0 : 3.0, dl ? 0.3 : -0.3], c: "#FFDCA0", i: 5.5 * al, dd: 6 }, { p: [-2.4, 3.2, 1.6], c: "#FFC078", i: 5.5, dd: 6 }, { p: [2.4, 3.3, 1.8], c: "#FFCF98", i: 5.5, dd: 6 }, { p: pt(B, p === "s11p3" ? [0, 1.6, 1.7] : [0.5, 2.3, 2.9]), c: FR, i: !dl ? 0 : p === "s11p3" ? 4 + 4 * fl : 2.4, dd: 5 }, { p: [0.1, 0.9, 6.4], c: "#7AB8F0", i: p === "s8p2" ? 3 : 1.5, dd: 5 }] };
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.125; return effets(d, T, cam, ou); },
  sujets: (d, T) => vivants(d, T).filter((v) => v.sujet).map((v) => ({ id: v.id, parle: bouche(d, T, v.id) > 0 || aLaParole(d, T, v.id), boites: boitesMonde(v) })),
  accroche: ["QUI A PARLÉ ?!"], jaune: [0], yAccroche: 0.125, prises: () => [],
};
