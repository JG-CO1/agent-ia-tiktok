/** « J'ai vendu mon dimanche » (horlogerie-heures) — le monde : quel lieu, quelles lumières. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { borne, k01, mel, pt, type V3 } from "../fleurs/poses";
import { BO, acteurs, dernier, fantomes, tire } from "./acteurs";
import { effets, mini, mobile } from "./effets";
import { E, EE, H, HC, XB, effetK, lieuDe, or, soir } from "./histoire";
import { fixe } from "./lieux";

const CH = "#FFCB86", OR = "#FFC24E";
/** Mélange de deux couleurs « #RRGGBB ». */
const mc = (a: string, b: string, k: number): string => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), q = borne(k); return `#${[16, 8, 0].map((s) => Math.round(mel((x >> s) & 255, (y >> s) & 255, q)).toString(16).padStart(2, "0")).join("")}`; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = H.seg(d, T), n = ECLAIRAGES.interieurNuit, i = ECLAIRAGES.interieur, j = ECLAIRAGES.jour, L: Lampe[] = [];
  if (ou === "horlo") {
    // une boutique chaude et profonde : le balancier et les bocaux accrochent la lumière
    L.push({ p: [XB + 0.5, 6.0, -0.4], c: CH, i: 10, dd: 8 }, { p: [1.5, 3.6, -1.7], c: CH, i: 9, dd: 7 }, { p: [1.4, 3.3, 1.5], c: "#FFE0B4", i: 7, dd: 6 });
    if (["ouvre", "sort", "brille", "alors"].includes(p)) L.push({ p: [-0.95, 1.75, 1.15], c: OR, i: 5 * (p === "sort" ? tire({ T, e, c: e.c("sort"), pl: p } as never) : 1), dd: 5 });
    if (p === "rend" || p === "anniv") { const q = dernier(d, T); L.push({ p: [q.p[0], q.p[1] + 0.35, q.p[2] + 0.75], c: OR, i: 5 * q.k, dd: 5 }); }
    if (p === "claque" || p === "range") L.push({ p: [0.1, HC + 0.9, 1.4], c: OR, i: 4.5, dd: 5 });
    if (p === "cache" || p === "contre") L.push({ p: [XB - 0.7, 4.3, -1.0], c: "#FFDCA8", i: 7, dd: 6 });
    if (p === "mur") L.push({ p: [0.6, 6.4, -1.4], c: CH, i: 14, dd: 8 });
    return { ...n, envI: 0.27, hemi: ["#EAD6C4", "#6A4430", 0.62], soleil: { dir: [0.3, 0.85, 0.9], c: "#FFE2BC", i: 1.3, ombre: 0.6 }, appoint: ["#FFEBD4", 0.17], lampes: L };
  }
  if (ou === "envers") return { ...n, ciel: { ...n.ciel, zen: "#22345E", mil: "#4A6298", hor: "#8AA0CC" }, envI: 0.28, hemi: ["#C8CCE4", "#5A3E32", p === "mains" ? 0.72 : 0.6], soleil: { dir: [-0.35, 0.85, -0.7], c: "#FFE0B8", i: 1.15, ombre: p === "mains" ? 0.42 : 0.55, ...(p === "mains" ? { zone: 3.2 } : {}) }, appoint: ["#FFE8D0", 0.2], lampes: [{ p: [0.2, 3.4, -0.9], c: CH, i: 8, dd: 6 }, { p: [0, 3.2, 7.4], c: "#A8C0FF", i: 20 * k01(T, e.ouvre, e.ouvre + 0.4), dd: 9 }, { p: [-1.4, 3.6, 3.0], c: CH, i: 8, dd: 6 }, { p: [0, 2.7, -0.5], c: OR, i: p === "mains" ? 3.5 : 0, dd: 3.5 }, { p: [1.6, 3.8, 9.4], c: "#FFC878", i: 14, dd: 8 }] };
  if (ou === "rayon") {
    const plein = p === "dimanches", k = plein ? 1 : 0;
    return { ...n, envI: 0.27, hemi: [plein ? "#FFE6BE" : "#C4CADC", plein ? "#7A4A2A" : "#54403A", 0.66], soleil: { dir: [-0.3, 0.8, 0.95], c: plein ? "#FFE2B0" : "#E4E6F4", i: plein ? 1.5 : 1.2, ombre: 0.6 }, appoint: ["#FFEBD6", 0.18], lampes: [{ p: [0.85, 2.5, 0.75], c: OR, i: 6 * k, dd: 5 }, { p: [-2.2, 3.4, 0.9], c: CH, i: 6, dd: 6 }, { p: [2.4, 3.6, 0.7], c: CH, i: 6, dd: 6 }] };
  }
  if (ou === "rue") return { ...ECLAIRAGES.gris, ciel: { ...j.ciel, zen: "#4E6C9C", mil: "#8FA8CC", hor: "#E8D6C4", nuages: 0.7 }, envI: 0.4, hemi: ["#C4D2EA", "#8A7A70", 0.8], soleil: { dir: [0.45, 0.85, 0.7], c: "#FFE8CC", i: 1.6, ombre: 0.6, zone: 16 }, appoint: ["#FFF0E0", 0.16], lampes: [{ p: [-0.8, 2.6, 0.9], c: "#FFBE64", i: 9, dd: 5 }, { p: [1.2, 2.4, 0.9], c: "#FFBE64", i: 7, dd: 5 }] };
  if (ou === "ecole") return { ...j, envI: 0.45, hemi: ["#D8ECFF", "#D8B894", 0.85], soleil: { dir: [-0.5, 0.85, 0.7], c: "#FFEBC4", i: 2.1, ombre: 0.7, zone: 14 }, appoint: ["#FFF4E6", 0.15] };
  if (ou === "cantine") return { ...i, envI: 0.38, hemi: ["#FFF6E4", "#A8B8A4", 0.82], soleil: { dir: [0.35, 0.85, 0.8], c: "#FFF0D8", i: 1.6, ombre: 0.6 }, appoint: ["#FFF6EC", 0.16], lampes: [{ p: [-1.6, 3.2, -0.6], c: "#FFE2B4", i: 6, dd: 6 }, { p: [1.6, 3.2, -0.6], c: "#FFE2B4", i: 6, dd: 6 }] };
  if (ou === "bureau") return { ...i, envI: 0.32, hemi: ["#DCE6FA", "#9A7458", 0.7], soleil: { dir: [0.4, 0.8, 0.85], c: "#FFE8C8", i: 1.4, ombre: 0.6 }, appoint: ["#FFF0E2", 0.17], lampes: [{ p: [1.3, 2.3, 1.2], c: "#FFD08A", i: 5, dd: 5 }, { p: [-1.8, 3.2, 0.8], c: "#DCE8FF", i: 5, dd: 6 }] };
  // la chambre : un après-midi de pluie, gris-bleu ; puis l'or ; puis la nuit, sans qu'on la voie venir
  const g = or(d, T), s = soir(d, T), f = effetK(d, T), q = Math.max(g, 0.3 * f), b: V3 = p === "temps" || p === "question" ? [-1.2, 1.1, 1.7] : [BO[0], 1.2, BO[2] + 0.75], froid = p === "effet" || p === "sousLit" || p === "tirelire" ? 0.8 : 1;
  return {
    ...i, ciel: { ...ECLAIRAGES.gris.ciel, zen: mc("#5A6C88", "#1A2450", s), mil: mc("#8A9CB4", "#2A3870", s), hor: mc("#C0CCDA", "#4A5894", s) }, envI: mel(0.3, 0.26, s),
    hemi: [mc(mc("#C4D4F0", "#FFDFA0", q), "#B8A8D0", 0.7 * s), mc(mc("#7A6A66", "#B4763A", q), "#7A4A3E", 0.7 * s), mel(0.72 * froid, 0.86, q) * (1 - 0.22 * s) * (1 - 0.34 * f)],
    soleil: { dir: [-0.35, 0.8, 0.9], c: mc(mc("#DCE6FA", "#FFDC96", q), "#FFD0A0", s), i: mel(1.2 * froid, 1.6, q) * (1 - 0.35 * s) * (1 - 0.5 * f), ombre: 0.55 }, appoint: ["#FFEBD8", 0.18],
    lampes: [{ p: b, c: OR, i: Math.max(8 * f, 6 * g * (1 - 0.25 * s)), dd: 6 }, { p: [FEN2[0], FEN2[1], -1.5], c: mc("#C8DCFF", "#FFD88A", q), i: 6 * (1 - 0.7 * s), dd: 5 }, { p: [2.4, 3.6, 1.6], c: mc("#E8E4F0", "#FFD9A0", q), i: 6, dd: 7 }, { p: [-2.4, 3.4, 1.8], c: "#FFC890", i: 8 * s, dd: 7 }],
  };
}
const FEN2: V3 = [-1.45, 2.6, 0];
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere,
  // miniatures (champ en « ,07 ») : pas d'accroche incrustée, la place du titre reste libre
  effets: (d, T, cam, ou) => { DEF.yAccroche = mini(cam.fov) ? 4 : 0.125; return effets(d, T, cam, ou); },
  // le frère de lumière n'est pas un acteur (Decor.tsx lui donne sa matière), mais il doit tenir entier dans le cadre
  sujets: (d, T) => fantomes(d, T).filter((q) => q.k > 0.3).map((q) => ({ id: "lumiere", boites: [{ c: pt(q.a.sq.tete, [0, 0.42, 0]), h: [0.42 * EE, 0.45 * EE, 0.42 * EE] as V3 }, { c: pt(q.a.sq.torse, [0, 0.1, 0]), h: [0.5 * EE, 0.3 * EE, 0.35 * EE] as V3 }] })),
  accroche: ["10 € L'HEURE ?!"], jaune: [0], yAccroche: 0.125,
};
