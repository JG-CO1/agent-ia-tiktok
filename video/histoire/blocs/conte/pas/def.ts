/** « Les pas de mon frère » (regle-pas) — définition du monde. `DEF` (croquis, contrôles) montre le sable et l'eau en blocs ; `VIF` les retire : Decor.tsx les dessine pour de vrai. PUR. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { eauxEnBlocs } from "./eaux";
import { mobile, sujets, tracesVues, vie } from "./effets";
import { E, fen, k01, lieuDe, mel, planDe, type Donnees, type Lieu, type V3 } from "./histoire";
import { fixe } from "./lieux";

const J = ECLAIRAGES.jour, NU = ECLAIRAGES.interieurNuit;
/** Les miniatures se reconnaissent à la décimale de leur champ (x,07) : pas d'accroche dessus. */
export const miniature = (cam: { fov: number }): boolean => Math.abs(((cam.fov ?? 0) % 1) - 0.07) < 1e-6;
const hexa = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const melC = (a: string, b: string, k: number): string => { const x = hexa(a), y = hexa(b); return `#${[0, 1, 2].map((i) => Math.round(mel(x[i], y[i], k)).toString(16).padStart(2, "0")).join("")}`; };
const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function melEcl(a: Eclairage, b: Eclairage, k: number): Eclairage {
  if (k <= 0.002) return a; if (k >= 0.998) return b; const A = a.lampes ?? [], B = b.lampes ?? [];
  return { ciel: { ...a.ciel, zen: melC(a.ciel.zen, b.ciel.zen, k), mil: melC(a.ciel.mil, b.ciel.mil, k), hor: melC(a.ciel.hor, b.ciel.hor, k), solC: melC(a.ciel.solC, b.ciel.solC, k), halo: mel(a.ciel.halo ?? 0, b.ciel.halo ?? 0, k), nuages: mel(a.ciel.nuages ?? 0, b.ciel.nuages ?? 0, k), nuit: mel(a.ciel.nuit ?? 0, b.ciel.nuit ?? 0, k) }, envI: mel(a.envI, b.envI, k), hemi: [melC(a.hemi[0], b.hemi[0], k), melC(a.hemi[1], b.hemi[1], k), mel(a.hemi[2], b.hemi[2], k)], soleil: { dir: mel3(a.soleil.dir, b.soleil.dir, k), c: melC(a.soleil.c, b.soleil.c, k), i: mel(a.soleil.i, b.soleil.i, k), ombre: mel(a.soleil.ombre ?? 0.7, b.soleil.ombre ?? 0.7, k), zone: a.soleil.zone }, appoint: [melC(a.appoint[0], b.appoint[0], k), mel(a.appoint[1], b.appoint[1], k)], lampes: Array.from({ length: Math.max(A.length, B.length) }, (_, i) => { const p = A[i], q = B[i]; return p && q ? { ...p, c: melC(p.c, q.c, k), i: mel(p.i, q.i, k) } : p ? { ...p, i: p.i * (1 - k) } : { ...q, i: q.i * k }; }) };
}
/** Plans vus de la mer vers la digue (+z) : le soleil est derrière nous, de ce côté-là. */
const VERS_DIGUE = ["pieds", "frere", "matins", "lent", "chaussures", "premier", "sommeil", "jamais", "truc", "enormes", "minuscules", "traine", "restes", "matin", "souriant", "petitspas", "mini1"];
/** Le matin de marée basse : ciel rose, brume, soleil encore bas. `s` = -1 : on regarde vers la digue. */
function matin(s: 1 | -1, zone: number, o: { or?: number } = {}): Eclairage {
  const k = o.or ?? 0; return { ...J, ciel: { ...J.ciel, zen: melC("#5E9CDC", "#7CA8D4", k), mil: melC("#F0C0CC", "#F6CBB4", k), hor: melC("#FFE2C8", "#FFE4B4", k), sol: [-0.5, 0.36, -0.8 * s], solC: "#FFE6BE", nuages: 0.6, halo: 0.34 }, envI: 0.5, hemi: [melC("#E4E0F6", "#F2E4E0", k), melC("#E2B48E", "#E8B47C", k), 0.84], soleil: { dir: [-0.62, 0.7, 0.82 * s], c: melC("#FFDDB0", "#FFD698", k), i: 2.35, ombre: 0.62, zone }, appoint: ["#FFF0E2", 0.2] };
}
/** La nuit d'entrepôt qui tombe sur elle : bleu profond, une lampe blanche au-dessus, son visage encore lisible. */
const NUIT: Eclairage = { ...NU, ciel: { ...NU.ciel, zen: "#0A1444", mil: "#16286A", hor: "#2A4490", nuages: 0.2, nuit: 0, halo: 0.05 }, envI: 0.3, hemi: ["#7A92E8", "#2E3A78", 0.62], soleil: { dir: [-0.3, 0.9, -0.6], c: "#9AB4FF", i: 0.7, ombre: 0.5, zone: 9 }, appoint: ["#C8D8FF", 0.2], lampes: [{ p: [0.2, 3.7, 0.8], c: "#CFE2FF", i: 15, dd: 8 }, { p: [-1.6, 2.0, 0.2], c: "#8FA8FF", i: 6, dd: 7 }] };
export function lumiere(d: Donnees, T: number, q: string): Eclairage {
  const ou = q as Lieu, pl = planDe(d, T), e = E(d);
  switch (ou) {
    case "affiche": case "ville": return { ...J, ciel: { ...J.ciel, zen: "#4E9ADC", mil: "#AED6F2", hor: "#FFECD2", sol: [-0.5, 0.5, 0.7], solC: "#FFF0CC", nuages: 0.6 }, envI: 0.5, hemi: ["#DCE8FF", "#E4BE92", 0.88], soleil: { dir: [-0.6, 0.78, 0.85], c: "#FFE6BC", i: 2.45, ombre: 0.66, zone: 13 }, appoint: ["#FFF4E4", 0.2] };
    case "toit": return { ...J, ciel: { ...J.ciel, zen: "#4E9ADC", mil: "#B4D8F2", hor: "#FFEAD0", sol: [-0.5, 0.5, 0.7], solC: "#FFF0CC", nuages: 0.7 }, envI: 0.48, hemi: ["#DCE8FF", "#D8A084", 0.88], soleil: { dir: [-0.6, 0.8, 0.8], c: "#FFE6BC", i: 2.35, ombre: 0.62, zone: 11 }, appoint: ["#FFF4E4", 0.2] };
    case "quai": return { ...J, ciel: { ...J.ciel, zen: "#6C9CC8", mil: "#D8CCD0", hor: "#FFDDB8", sol: [-0.6, 0.4, 0.7], solC: "#FFE0B0", nuages: 0.7 }, envI: 0.48, hemi: ["#E4E4F2", "#D8B090", 0.86], soleil: { dir: [-0.35, 0.72, 0.9], c: "#FFDCA8", i: 2.15, ombre: 0.6, zone: 12 }, appoint: ["#FFF0E0", 0.24], lampes: [{ p: [-0.3, 4.7, -2.1], c: "#FFF2DC", i: 5, dd: 6 }] };
    case "entrepot": return { ...NU, ciel: { ...NU.ciel, zen: "#0A1444", mil: "#16286A", hor: "#22387A" }, envI: 0.34, hemi: ["#8AA6E8", "#3A4674", 0.72], soleil: { dir: [0.2, 0.9, 0.7], c: "#BFD4FF", i: 0.95, ombre: 0.5, zone: 11 }, appoint: ["#D8E6FF", 0.24], lampes: [{ p: [-2.1, 6.6, 0.2], c: "#D8EAFF", i: 34, dd: 13 }, { p: [2.1, 6.6, 0.2], c: "#D8EAFF", i: 34, dd: 13 }, { p: [-2.1, 6.6, 4], c: "#D8EAFF", i: 26, dd: 12 }, { p: [2.1, 6.6, 4], c: "#D8EAFF", i: 26, dd: 12 }, { p: [1.5, 6.4, -4], c: "#EAF4FF", i: 13, dd: 8 }] };
    case "ecole": {
      if (pl === "ferme") return { ...matin(1, 14), envI: 0.42, hemi: ["#E8E4F2", "#C8A07C", 0.78], soleil: { dir: [-0.12, 0.72, -0.9], c: "#FFE4C0", i: 1.35, ombre: 0.4, zone: 14 }, lampes: [{ p: [0, 5.2, -8.4], c: "#FFE0B4", i: 24, dd: 11 }, { p: [0, 4.6, -5.4], c: "#FFE8CC", i: 14, dd: 8 }, { p: [-1.6, 3.4, 3.2 - 5], c: "#E8EEFF", i: 4 * (1 - k01(T, e.claque - 0.5, e.claque)), dd: 8 }] };
      if (pl === "restait") return { ...matin(-1, 13), ciel: { ...J.ciel, zen: "#7C94B8", mil: "#D0C4CC", hor: "#F4DCC8", nuages: 0.85 }, hemi: ["#DCE2F2", "#C8A488", 0.9], soleil: { dir: [-0.6, 0.8, -0.8], c: "#FFE6CC", i: 1.55, ombre: 0.45, zone: 12 }, appoint: ["#FFF0E2", 0.26] };
      return matin(1, 13);
    }
    case "bouton": return matin(1, 10);
    case "finale": return matin(1, 15, { or: 0.7 });
    default: {
      const s = VERS_DIGUE.includes(pl) ? -1 : 1, grand = pl === "effet" || pl === "haut" || pl === "mini2", b = matin(s, grand ? 30 : pl === "retard" ? 20 : 13, { or: ou === "jadis" ? 1 : pl === "effet" ? 0.5 : 0 });
      if (pl === "sommeil") return melEcl(b, NUIT, k01(T, e.nuit, e.nuit + 0.42)); if (pl === "jamais") return melEcl(NUIT, b, k01(T, e.jour, e.jour + 0.75));
      // l'effet : le jour baisse un peu, les petits pas portent la lumière
      if (pl === "effet") { const n = fen(T, e.allume - 0.5, e.allume + 0.3, e.fc("effet") + 1, e.fc("effet") + 2); return melEcl(b, { ...b, ciel: { ...b.ciel, zen: "#4A6CA8", mil: "#C88A9A", hor: "#FFC48E" }, hemi: ["#C8BCE4", "#C08A66", 0.62], soleil: { ...b.soleil, i: 1.35, c: "#FFC88C" }, envI: 0.36 }, n); }
      return b;
    }
  }
}
export const VIF: DefMonde<Donnees> = {
  acteurs, sujets, lieu: lieuDe, fixe: (ou) => fixe(ou as Lieu, false), mobile: (d, T, ou) => mobile(d, T, ou as Lieu), lumiere,
  effets: (d, T, cam, ou) => { VIF.yAccroche = miniature(cam) ? 4 : 0.16; return vie(d, T, cam, ou as Lieu); },
  accroche: ["ELLE FAIT", "LE TOUR ?!"], jaune: [1], yAccroche: 0.16,
};
export const DEF: DefMonde<Donnees> = { ...VIF, fixe: (ou) => fixe(ou as Lieu, true), effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.16; const L = vie(d, T, cam, ou as Lieu); tracesVues(L, d, T, ou as Lieu); eauxEnBlocs(L, d, T, ou as Lieu); return L; } };
