/**
 * Lieu « cabane » : l'ouverture (la veilleuse), le hangar, les chaudrons, 1898, 1902, la poche de Pierre, la chambre du début.
 * Qui joue : `jeu.ts` ; décors fixes : `decor.ts` ; objets et effets : `objets.ts` ; textures : `toile.ts` ; plans : `plans.ts`. PUR.
 */
import { devant, eclats, gouttes, impacts, neige, nuance, pluie, porte, poussiere, vapeur } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage, type Lampe } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { LUEUR, cahier, chaudron, medailleOr, poudre, tubeRadium } from "../../commun";
import { texNom } from "../../toile";
import { H, K, deb, enChambre, type Seg } from "./coupe";
import { BAL, C1, C2, C3, CAISSE2, COMMODE, COUPE1, ELEC, H_COMMODE, LAMPE, LIT, LUISANTS, PORTE, PT, RAYONS, SEAUX, TABLE3, TUBE, decor, seau } from "./decor";
import { coupeTenue, jeu, pocheLum, qui, tenuTube } from "./jeu";
import { RANGS, balance, cheval, coupelle, eboulis, electrometre, etincelle, feuille, halo, lampePetrole, luisant, montagne, roche, tas } from "./objets";
import { texArdoise, texOmbre, texPage, texPologne } from "./toile";

const ouDe = (d: Donnees, T: number): string => { const s = H.seg(d, T); return enChambre(s) ? "chambre" : s === "CAB-1" || s[1] + s[2] === "OC" ? "cour" : s === "CHA-8" || s === "CHA-9" || s === "POU-4" ? "reserve" : "hangar"; };
/** Pouls du radium : la lumière bat plus fort quand la voix dit qu'il la rend malade, ou que c'est dangereux. */
export function pouls(d: Donnees, T: number, s: Seg): number {
  const k = K(d);
  if (s === "OUV-3") return 1 + (0.35 + 0.5 * k01(T, k.truc, k.malade)) * Math.max(0, Math.sin((T - deb(d, s)) * 5.2)) ** 2 + 0.35 * k01(T, k.malade - 0.2, k.malade + 0.4);
  if (s === "VEI-2") return 1 + 0.55 * k01(T, k.dangereux - 0.7, k.dangereux) * Math.max(0, Math.sin(T * 5.2)) ** 2;
  if (T < 1.4) return 1 + 0.35 * Math.max(0, Math.cos(T * 4.5)) ** 2; // l'éclat de la première image
  return 1 + 0.05 * Math.sin(T * 2.3);
}
/** Ombre de la dormeuse sur le mur : 0..1. */
const ombre = (d: Donnees, T: number, s: Seg): number => (s === "OUV-3" ? k01(T, deb(d, s) + 0.5, K(d).malade + 0.5) : s === "VEI-2" ? k01(T, K(d).dangereux - 0.9, K(d).dangereux + 0.4) : 0);
/** Point lumineux du tube posé sur la table de nuit. */
export const POINT: V3 = [TUBE[0], TUBE[1] - 0.14, TUBE[2]];
const COUPE_HAUT: V3 = [COUPE1[0], COUPE1[1] + 0.17, COUPE1[2]];
/** Allumage des lueurs du hangar (0..1). */
const lueurs = (d: Donnees, T: number, s: Seg): number => (s === "POU-5" ? k01(T, K(d).eteint + 0.12, K(d).eteint + 0.8) : s === "POU-6" || s === "POU-7" ? 1 : 0);
/** Météo et heure de chaque plan du hangar. */
const HEURE: Partial<Record<Seg, "pluie" | "neige" | "soir" | "nuit" | "matin">> = { "CHA-4": "matin", "CHA-5": "pluie", "CHA-6": "neige", "CHA-7": "nuit", "RET-2": "soir", "RET-3": "soir", "POL-7": "soir", "POU-5": "nuit", "POU-6": "nuit", "POU-7": "nuit" };

// ------------------------------------------------------------------ Éclairages
const C = ECLAIRAGES;
const CHAMBRE: Eclairage = { ...C.nuit, envI: 0.1, hemi: ["#4A5EA8", "#1A1826", 0.3], soleil: { dir: [0.5, 0.9, 0.55], c: "#8298E8", i: 0.34, ombre: 0.5 }, appoint: ["#8FA6E8", 0.03] };
const JOUR: Eclairage = { ...C.gris, envI: 0.4, hemi: ["#E2EAF0", "#A08A6C", 0.92], soleil: { dir: [0.28, 0.9, 0.36], c: "#F6F0E0", i: 1.9, ombre: 0.55 }, appoint: ["#FFF4E6", 0.24] };
const MATIN: Eclairage = { ...C.jour, envI: 0.4, hemi: ["#FFE8C8", "#9A7E5C", 0.8], soleil: { dir: [-0.55, 0.62, 0.5], c: "#FFDCA0", i: 2.3, ombre: 0.6 }, appoint: ["#FFEFD8", 0.24] };
const PLUIE: Eclairage = { ...C.gris, envI: 0.34, hemi: ["#A8BACC", "#5E5A58", 0.8], soleil: { dir: [0.2, 0.9, 0.4], c: "#C8D8E8", i: 0.9, ombre: 0.4 }, appoint: ["#E8F0FF", 0.26] };
const NEIGE: Eclairage = { ...C.gris, envI: 0.5, hemi: ["#E4F0FF", "#9AA0AC", 0.95], soleil: { dir: [0.2, 0.9, 0.4], c: "#EAF2FF", i: 1.2, ombre: 0.4 }, appoint: ["#F2F6FF", 0.24] };
const SOIR: Eclairage = { ...C.soir, envI: 0.26, hemi: ["#C0B4C8", "#6A5650", 0.8], soleil: { dir: [-0.6, 0.55, 0.5], c: "#FFBE8C", i: 1.25, ombre: 0.5 }, appoint: ["#FFE6D4", 0.24] };
const NUITH: Eclairage = { ...C.nuit, envI: 0.14, hemi: ["#5468AC", "#2A2632", 0.42], soleil: { dir: [0.4, 0.85, 0.4], c: "#8EA4F0", i: 0.5, ombre: 0.55 }, appoint: ["#C8D2FF", 0.05] };
const COUR: Eclairage = { ...C.gris, envI: 0.5, hemi: ["#D4DEE8", "#8E8A84", 1.0], soleil: { dir: [0.5, 0.75, 0.6], c: "#F0EEE6", i: 1.5, ombre: 0.5 }, appoint: ["#FFF6EA", 0.12] };
const COURSOIR: Eclairage = { ...C.nuit, ciel: { ...C.soir.ciel, zen: "#1E2650", mil: "#4A4678", hor: "#A86A72", halo: 0.2, disque: 0 }, envI: 0.24, hemi: ["#7A7EB4", "#3A3440", 0.5], soleil: { dir: [-0.5, 0.5, 0.4], c: "#B88AA8", i: 0.6, ombre: 0.5 }, appoint: ["#D8D0F0", 0.08] };
const la = (p: V3, c: string, i: number, dd = 9): Lampe => ({ p, c, i, dd });
const vert = (p: V3, i: number, dd = 7): Lampe => la(p, LUEUR, i, dd);
const mil = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), k = K(d), [a, b] = H.bornes(d, s);
  if (enChambre(s)) {
    const p = pouls(d, T, s), om = ombre(d, T, s), lune = la([2.6, 3.3, -1.9], "#7C96F0", 2.6, 8);
    if (s === "OUV-4") return { ...CHAMBRE, lampes: [vert([1.75, 1.85, 0.7], 1.7, 6), la([-0.5, 3.0, -0.4], "#6E88F0", 3.2, 7), lune] };
    if (s === "OUV-5" || s === "OUV-6") { const w = k01(T, a, b); return { ...CHAMBRE, envI: 0.34, lampes: [la([mel(2.2, 4.0, w), 2.8, -0.5], "#FFE2A0", s === "OUV-5" ? 3.6 : 2.6, 7), vert([4.3, 2.2, -1.0], s === "OUV-5" ? 0.4 : 1.5, 5), lune] }; }
    if (s === "VEI-1") { const g = qui(jeu(d, T), "marie"), li = T > k.lit + 0.06, q: V3 = li ? POINT : pt(tenuTube(g.sq, "pose"), [0, -0.14, 0]); return { ...CHAMBRE, hemi: ["#5468B4", "#241E2A", 0.42], lampes: [vert([q[0] + 0.6, q[1] + 0.35, q[2] + 0.1], 2.5), la([0.2, 3.1, 1.6], "#7C90F0", 3.4, 7), lune, vert([-0.9, 2.4, -0.2], 1.0, 4)] }; }
    if (s === "VEI-3") { const f = 1 - 0.92 * k01(T, a + 0.05, a + 0.75); return { ...CHAMBRE, envI: 0.1 * f, hemi: ["#4A5EA8", "#1A1826", 0.3 * f], soleil: { ...CHAMBRE.soleil, i: 0.34 * f }, appoint: ["#8FA6E8", 0.03 * f], lampes: [vert([POINT[0] + 0.1, POINT[1] + 0.1, POINT[2] + 0.25], mel(0.5, 1, f)), { ...lune, i: 2.6 * f }] }; }
    return { ...CHAMBRE, lampes: [la([POINT[0] + 0.42, POINT[1] + 0.38, POINT[2] + 0.04], "#7DFFC2", 2.7 * p, 7), vert([POINT[0], POINT[1] + 0.1, POINT[2] + 0.02], 0.14 * p, 2), vert([-0.75, 2.45, -0.35], mel(0.55, 2.0, om) * p, 4), lune, la([0.3, 2.7, -1.5], "#6A86F0", 1.3, 4)] };
  }
  const ou = ouDe(d, T);
  if (ou === "cour") {
    if (s === "CAB-1") return COUR;
    const o = s === "POC-1" ? k01(T, a + 0.3, a + 0.7) : 1, q = pocheLum(qui(jeu(d, T), "pierre").sq);
    return { ...COURSOIR, lampes: [vert([q[0] - 0.05, q[1] - 0.05, q[2] + 0.55], 1.6 * o), la([2.0, 3.2, -1.2], "#FFB868", 7, 10), la([-3.2, 3.2, 1.0], "#8A96E0", 5, 9), la([4.2, 3.2, 1.4], "#C890A0", 4, 9)] };
  }
  if (ou === "reserve") return s === "CHA-8" ? { ...JOUR, lampes: [la([1.4, 2.6, 4.2], "#FFE8C8", 3, 8)] } : { ...JOUR, soleil: { ...JOUR.soleil, dir: [0.35, 0.8, 0.6], i: 2.2 }, lampes: [la([-3.5, 4.2, 3.6], "#FFE6C0", 16, 14), la([3.8, 4.6, 3.2], "#DCEBFF", 14, 14), la([0.4, 5.6, 1.0], "#FFF0D8", 12, 10)] };
  const poele = la([-6.2, 1.0, -3.0], "#FF8A3A", 3.4, 6), h = HEURE[s];
  if (h === "matin") return { ...MATIN, lampes: [poele, la([-1.4, 3.4, 2.8], "#FFE0B0", 6, 10)] };
  if (h === "pluie") return { ...PLUIE, lampes: [poele, la([1.0, 0.5, -0.2], "#FF9A4A", 1.4, 4), la([-2.4, 3.4, 2.6], "#C8DCF4", 6, 10)] };
  if (h === "neige") return { ...NEIGE, lampes: [poele, la([1.4, 0.4, -0.2], "#FF9A4A", 1.4, 4)] };
  if (s === "CHA-7") return { ...NUITH, lampes: [la([CAISSE2.p[0] + 0.05, 1.42, CAISSE2.p[2] + 0.35], "#FFB45A", 5.5, 9), poele, la([0.6, 3.4, 0.4], "#7E98F0", 6, 9), la([3.9, 2.3, 3.7], "#FFC48A", 4.2, 7), la([C1[0], 0.4, C1[2] + 0.4], "#FF8A3A", 1.6, 4)] };
  if (s === "RET-2" || s === "RET-3") return { ...SOIR, lampes: [poele, la([C1[0] + 0.2, 0.5, C1[2] + 0.5], "#FF9A4A", 2.4, 5), la([-1.6, 3.2, 2.4], "#FFD2AC", 6, 10), la([3.4, 3.4, -2.6], "#8A9AE8", 5, 8)] };
  if (s === "POL-2" || s === "POL-3") { const e = k01(T, k.paye - 0.05, k.paye + 0.12), v = 1 + 0.12 * Math.sin(T * 11); return { ...JOUR, hemi: ["#E2EAF0", "#A08A6C", mel(0.92, 0.5, e)], soleil: { ...JOUR.soleil, i: mel(1.9, 0.8, e) }, appoint: ["#FFF4E6", mel(0.24, 0.12, e)], lampes: [la([COUPE_HAUT[0], COUPE_HAUT[1] + 0.25, COUPE_HAUT[2] + 0.3], "#FFDC90", 1.7 * e * v, 7), la([-4.4, 3.4, -0.6], "#FFE8C8", mel(6, 2, e), 9), poele] }; }
  if (s === "POL-7") return { ...SOIR, hemi: ["#7A6E90", "#3A3034", 0.42], soleil: { ...SOIR.soleil, i: 0.6 }, appoint: ["#D8CCE8", 0.07], lampes: [vert([COUPE_HAUT[0] - 0.05, COUPE_HAUT[1] + 0.3, COUPE_HAUT[2] + 0.1], 1.5 * k01(T, k.radium - 0.3, k.radium + 0.1)), la([-4.6, 3.0, -1.4], "#FFB478", 4, 8), poele] };
  if (s === "POU-2" || s === "POU-3") { const e = s === "POU-3" ? 1 : k01(T, a + 0.15, a + 0.55), p: V3 = s === "POU-3" ? [BAL[0] - 0.4, BAL[1] + 0.75, BAL[2] + 0.35] : [COUPE_HAUT[0], COUPE_HAUT[1] + 0.3, COUPE_HAUT[2] + 0.28]; return { ...JOUR, hemi: ["#C2D0DC", "#8A7860", mel(0.7, 0.42, e)], soleil: { ...JOUR.soleil, i: mel(1.4, 0.7, e) }, appoint: ["#FFF4E6", mel(0.18, 0.1, e)], lampes: [vert(p, 2.2 * e), la([-4.6, 3.4, -0.8], "#FFE8C8", 4, 9), poele] }; }
  if (h === "nuit") {
    const on = s === "POU-5" ? 1 - k01(T, k.eteint, k.eteint + 0.12) : 0, l = lueurs(d, T, s), v = 1 + 0.05 * Math.sin(T * 2.1);
    if (s === "POU-6") return { ...NUITH, appoint: ["#A8F0D8", 0.05], lampes: [vert([-2.0, 2.0, -3.0], 3.0 * v), vert([-4.4, 2.6, -3.4], 3.4 * v), la([0.6, 3.6, 2.6], "#7E98F0", 8, 9), la([-5.4, 3.0, 1.4], "#7E98F0", 6, 8)] };
    if (s === "POU-7") { const q = coupeTenue(qui(jeu(d, T), "marie").sq); return { ...NUITH, appoint: ["#A8E8D8", 0.05], lampes: [vert([q[0], q[1] + 0.36, q[2] + 0.45], 1.3 * v), ...RAYONS.slice(1, 4).map((r) => vert([r.x, 2.0, -4.3], 4.5 * v, 6)), la([1.4, 3.6, 4.2], "#7E98F0", 4, 8)] }; }
    return { ...NUITH, hemi: ["#5468AC", "#2A2632", mel(0.36, 0.55, on)], lampes: [on > 0.5 ? la([-0.4, 4.0, 0.9], "#FFB866", 24 * on, 15) : la([-0.5, 3.0, 1.3], "#B4F0DC", 15 * (1 - on), 11), la([LAMPE[0] - 0.3, LAMPE[1] + 0.8, LAMPE[2] - 0.5], "#FFB45A", 3 * on, 6), ...RAYONS.map((r) => vert([r.x, 2.1, -4.2], 7.5 * l * v, 8))] };
  }
  return { ...JOUR, lampes: [poele, la([-3.6, 3.5, -0.4], "#FFE8C8", 7, 10), la([3.6, 3.4, 3.4], "#E8F0FF", 6, 10), la([PORTE.x + 1.2, 2.4, 1.0], "#F4F6FF", 7, 8)] };
}

// ------------------------------------------------------------------ Mobile (solide)
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d);
  if (ou === "hangar") {
    const f = HEURE[s] === "nuit" && s !== "CHA-7" ? 0.35 : 1;
    chaudron(L, C1, T, 0.75, f); chaudron(L, C2, T + 3, 0.75, f); chaudron(L, C3, T + 7, 0.7, f * 0.8);
    porte(L, [PORTE.x - 0.02, 0, PORTE.z0], -PI / 2, s === "CAB-2" || s === "CAB-3" || s === "CAB-4" || s === "CAB-5" ? 1.75 : s === "CAB-8" ? 0.9 + 0.5 * Math.sin(T * 5) : 0, { l: PORTE.z1 - PORTE.z0, h: PORTE.h - 0.06, c: "#74593E" });
  } else if (ou === "reserve") {
    if (s === "CHA-9") { const t0 = deb(d, s) - 0.55, t1 = k.tonnes2 + 0.1; montagne(L, (j, u) => borne((T - mel(t0, t1, (j + 0.7 * u) / RANGS)) / 0.3)); eboulis(L, k01(T, t0, t1)); } else if (s === "CHA-8") { montagne(L, (j) => (j < 3 ? 1 : 0)); eboulis(L); } else { montagne(L, () => 1); eboulis(L); }
    if (s === "POU-4") { bx(L, [TABLE3[0], 1.14, TABLE3[2]], [1.2, 0.12, 0.9], "#9A7850", "bois", undefined, null, undefined, "table"); for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [TABLE3[0] + x * 0.5, 0.54, TABLE3[2] + z * 0.36], [0.12, 1.08, 0.12], "#7E6042", "bois", undefined, null, undefined, "pied de table"); }
  }
  return L;
}

// ------------------------------------------------------------------ Effets
type CamE = { pos: V3; look: V3; fov: number };
const LARGE = 16 / 9;
function chambreE(L: ListeO, d: Donnees, T: number, s: Seg, cam: CamE): void {
  const k = K(d), p = pouls(d, T, s), pose = !(s === "OUV-4" || (s === "VEI-1" && T < k.lit + 0.06));
  if (pose) { tubeRadium(L, tr(null, TUBE), T, 0.7 * Math.min(1.35, p), 0.8); if (s !== "OUV-5") poudre(L, T, [POINT[0], POINT[1] + 0.05, POINT[2]], T < 5 ? 22 : 7, T < 5 ? 0.34 : 0.16, T < 5 ? 0.8 : 0.55); }
  if (s === "OUV-3" || s === "VEI-2") { const o = ombre(d, T, s); if (o > 0.02) pq(L, [-1.57, mel(1.9, 2.75, o) + 0.02 * Math.sin(T * 5.2), mel(-0.85, -0.55, o)], [mel(1.3, 4.2, o), mel(1.3, 4.0, o)], texOmbre(), { r: [0, PI / 2, 0], alpha: true, opac: Math.round(0.82 * Math.min(1, o * 3) * 20) / 20, brut: 0.03 }); }
  if (s === "OUV-4" || s === "VEI-1") { bx(L, [LIT.x - 0.05, 0.86, LIT.z + 0.75], [LIT.l + 0.06, 0.16, 2.5], "#48648F", "laine", undefined, null, undefined, false); for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) bx(L, [LIT.x - 0.8 + i * 0.38, 0.945, LIT.z - 0.24 + j * 0.4], [0.35, 0.03, 0.37], ["#3F5A86", "#7A8FB4", "#53709C", "#C8B890"][(i * 2 + j * 3) % 4], "laine", undefined, null, undefined, false); bx(L, [LIT.x - 0.05, 0.9, LIT.z - 0.55], [LIT.l + 0.08, 0.18, 0.3], "#EFE8D8", "tissu", undefined, null, undefined, false); }
  const Y = H_COMMODE + 0.015;
  if (s === "OUV-5") for (const x of [-0.42, 0.42]) { ecrin(L, [COMMODE[0] + x, Y, COMMODE[2] + 0.02], -x * 0.35); medailleOr(L, tr(null, [COMMODE[0] + x, Y + 0.36, COMMODE[2] + 0.12], [-0.2, -x * 0.35, 0]), 0.76); }
  if (s === "OUV-6") { ecrin(L, [COMMODE[0] - 0.55, Y, COMMODE[2] - 0.02], 0.2); medailleOr(L, tr(null, [COMMODE[0] - 0.55, Y + 0.36, COMMODE[2] + 0.08], [-0.2, 0.2, 0]), 0.76); etiquette(L, [COMMODE[0] + 0.36, Y + 0.135, COMMODE[2] + 0.2], -0.12, 1.02); }
  if (s === "OUV-7") etiquette(L, [1.86, 1.06 + 0.09, -0.28], 1.36, 0.62);
  if (s === "OUV-7") poussiere(L, T, { c: [1.6, 2.6, 0.2], s: [3, 2, 2] }, 14, LUEUR, 0.5);
  void cam;
}
/** Étiquette vide, debout, légèrement penchée en arrière. */
function etiquette(L: ListeO, p: V3, ry: number, l: number): void { const M = tr(null, p, [0, ry, 0]), N = tr(M, [0, 0, 0], [-0.24, 0, 0]); bx(L, [0, 0, -0.012], [l * 1.02, l * 0.262, 0.018], "#D8C8A0", "papier", undefined, N, undefined, false); pq(L, [0, 0, 0.004], [l, l / 4], texNom("", 0, { vide: true }), { M: N, rug: 0.92 }); }
const ecrin = (L: ListeO, p: V3, ry: number): void => { const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0.03, 0.06], [0.86, 0.06, 0.5], "#4A1622", "tissu", undefined, M, undefined, false); bx(L, [0, 0.4, -0.02], [0.9, 0.86, 0.06], "#5E1C2C", "tissu", [-0.2, 0, 0], M, undefined, false); };

/** Goutte qui tombe du toit dans un seau, toutes les `per` s. */
function fuite(L: ListeO, T: number, p: V3, per: number, g: number): void {
  const n = Math.floor((T + g) / per), t = (T + g) - n * per, h = 5.2, tc = Math.sqrt((2 * (h - 0.5)) / 14);
  if (t < tc) { const y = h - 7 * t * t; sp(L, [p[0], y, p[2]], [0.06, 0.12 + 0.06 * t * 4, 0.06], "#BFE2F2", "lisse"); }
  const v = t - tc; if (v > 0 && v < 0.5) { gouttes(L, T, T - v, [p[0], 0.52, p[2]], { n: 9, v: 2.2, dir: [0, 1, 0], c: "#BFE2F2", e: 0.055, sol: 0.48, g: n * 7 }); cy(L, [p[0], 0.505, p[2]], [0.12 + 0.7 * v, 0.008, 0.12 + 0.7 * v], "#D8F0F8", "sans", undefined, null, undefined, false); }
}
function hangarE(L: ListeO, d: Donnees, T: number, s: Seg, cam: CamE): void {
  const k = K(d), a = deb(d, s), h = HEURE[s], on = s === "CHA-7" ? 1 : s === "POU-5" ? 1 - k01(T, k.eteint, k.eteint + 0.12) : s === "RET-3" ? 1 : 0;
  // la petite table : minerai, et le clin d'œil des patates
  const t0 = k.patates - 0.08, t1 = k.patates + 0.62, pat = s === "CAB-6" && T > t0 && T < t1, saute = s === "CAB-6" ? 1 + 0.22 * Math.exp(-Math.max(0, T - (T >= t1 ? t1 : t0)) / 0.08) * (T >= t0 ? 1 : 0) : 1;
  if (s !== "CAB-8") tas(L, [PT.p[0], PT.s[1], PT.p[2]], pat, saute); else for (let i = 0; i < 4; i++) roche(L, [PT.p[0] - 0.9 + 0.2 * i, PT.s[1] + 0.14, PT.p[2] - 0.3 + 0.12 * (i % 2)], 0.32, i * 7 + 2);
  if (s === "CAB-6") for (const t of [t0, t1]) eclats(L, T, t, [PT.p[0], 1.4, PT.p[2] + 0.3], { n: 26, v: 2.4, c: ["#8A7458", "#A89070", "#6E5A44"], k: "mat", e: 0.05, sol: PT.s[1], plat: false, g: t === t0 ? 0 : 60 });
  // instruments toujours là
  electrometre(L, tr(null, ELEC, [0, 0.12, 0]), s === "POL-6" ? mel(-0.7, 0.75, k01(T, k.deuxieme - 0.85, k.deuxieme - 0.65)) + 0.1 * Math.sin(T * 26) * Math.exp(-Math.max(0, T - k.deuxieme + 0.6) / 0.35) : -0.7 + 0.04 * Math.sin(T * 5));
  const nuitee = s === "CHA-7"; lampePetrole(L, nuitee ? [CAISSE2.p[0], CAISSE2.s[1], CAISSE2.p[2]] : LAMPE, on, T);
  if (s !== "POL-5") coupelle(L, tr(null, COUPE1), 1.3);
  if (s !== "POL-2" && s !== "POL-5") cahier(L, tr(null, [-2.75, 1.2, -3.2], [0, 0.1, 0]), 0, 0.8);
  // vapeur des chaudrons (du côté opposé au visage)
  const fo = s[0] === "C" && s[1] === "H" ? 0.34 : 0.2;
  if (s !== "CHA-3" && s !== "POU-6") { vapeur(L, [C1[0] + 0.3, 1.0, C1[2] + (s === "CHA-2" ? -0.2 : 0.1)], T, cam.pos, { n: 6, h: 1.5, r: 0.8, force: s === "CHA-2" ? 0.12 : fo * (s === "RET-3" ? 0.6 : 0.85) }); vapeur(L, [C2[0], 1.0, C2[2]], T + 2, cam.pos, { n: 6, h: 2.4, r: 1.1, force: fo }); if (s !== "POU-5") vapeur(L, [C3[0], 1.0, C3[2]], T + 5, cam.pos, { n: 5, h: 1.8, r: 0.8, force: fo * 0.7 }); }
  // fuites
  if (h !== "neige" && !(s[1] + s[2] === "OL") && !(s[1] + s[2] === "OU")) SEAUX.forEach((p, i) => fuite(L, T, p, h === "pluie" ? 0.34 : s === "CAB-7" ? 0.62 : 0.8 + 0.2 * i, s === "CAB-7" && i === 0 ? -(k.fuit - 0.92) % 0.62 + 0.62 : i * 0.37));
  if (s === "CAB-8" || s === "RET-3") papiers(L, T, s, a, cam);
  if (h === "pluie") { pluie(L, T, { c: [1.2, 3.1, -0.6], s: [11, 6.2, 7] }, 110, "#CFE4FF", 0.06); impacts(L, T, { c: [1.2, 0.03, 0.4], s: [9, 0, 6] }, 22); }
  if (h === "neige") { neige(L, T, { c: [1.2, 3.1, 0.2], s: [13, 6.2, 9] }, 170, 1.0); for (let i = 0; i < 26; i++) cy(L, [(alea(i * 3) - 0.5) * 13, 0.024, (alea(i * 5) - 0.5) * 9], [0.9 + 1.6 * alea(i * 7), 0.03, 0.7 + 1.1 * alea(i * 11)], "#EEF4FC", "neige", [0, i, 0], null, undefined, false); }
  if (!h) poussiere(L, T, { c: [0, 2.8, 0], s: [13, 4.5, 8] }, 46, "#FFF2D8", 0.7);
  if (h === "matin") poussiere(L, T, { c: [0.5, 2.6, -0.6], s: [8, 4, 5] }, 60, "#FFE0A8", 1.0);
  if (s === "CAB-5") { const e = fen(T, k.ecurie - 0.12, k.ecurie + 0.12, k.finEcurie + 0.2, k.finEcurie + 0.4); if (e > 0.01) cheval(L, tr(null, [PORTE.x + mel(2.3, -0.4, e), 1.5, 1.0], [0, -PI / 2 - 0.12, 0], 1.1), T); }
  // premier plan flou : un sac, une barre d'outils
  if (s === "CHA-1") { const q = devant(cam, -0.86, -0.78, 1.9, LARGE); bx(L, q, [0.62, 0.5, 0.4], "#9A7C52", "laine", [0.1, 0.5, 0.2], null, undefined, false); }
  if (s === "POL-2") {
    const M = tr(null, [-2.75, 1.2, -3.2]); cahier(L, M, 1, 1.0); pq(L, [0.33, 0.106, 0], [0.62, 0.86], texPage("1898", 1), { M, r: [-PI / 2, 0, 0], rug: 0.95 }); pq(L, [-0.33, 0.118, 0], [0.62, 0.86], texPage("", (T - a + 0.3) / Math.max(0.2, k.paye - 0.7 - a)), { M, r: [-PI / 2, 0, 0], rug: 0.95 });
  }
  if (s === "POL-2" || s === "POL-3") etincelle(L, T, k.paye - 0.05, COUPE_HAUT, s === "POL-2" ? 0.75 : 0.95);
  if (s === "POL-5") { const g = k01(T, a - 0.2, k.pologne + 0.5); bx(L, [-2.2, 1.207, -3.14], [1.06, 0.012, 1.06], "#D8C8A0", "papier", [0, 0.03, 0], null, undefined, false); pq(L, [-2.2, 1.218, -3.14], [1.02, 1.02], texPologne(mel(0.35, 1, g)), { r: [-PI / 2, 0, -0.03], rug: 0.95 }); }
  if (s === "POL-7") { const e = k01(T, k.radium - 0.3, k.radium + 0.1); luisant(L, [COUPE_HAUT[0], COUPE_HAUT[1] - 0.01, COUPE_HAUT[2]], 0.13, e, 3); poudre(L, T, COUPE_HAUT, 7, 0.16, 0.6 * e); }
  if (s === "POU-1" || s === "POU-2") { if (s === "POU-1") { cy(L, [COUPE1[0], COUPE1[1] + 0.16, COUPE1[2]], [0.48, 0.05, 0.48], "#C8963C", "metal", undefined, null, undefined, false); sp(L, [COUPE1[0], COUPE1[1] + 0.22, COUPE1[2]], [0.09, 0.09, 0.09], "#8A6420", "metal"); } const A = tr(null, [-3.2, 1.52, -2.86], [-0.16, 0.02, 0]); bx(L, [0, 0, -0.03], [0.92, 0.66, 0.05], "#8A6844", "bois", undefined, A, undefined, false); pq(L, [0, 0, 0.004], [0.82, 0.563], texArdoise("1902"), { M: A, rug: 0.95 }); }
  if (s === "POU-2") { const e = k01(T, a + 0.15, a + 0.5); luisant(L, [COUPE_HAUT[0], COUPE_HAUT[1] - 0.01, COUPE_HAUT[2]], 0.17, e, 3); poudre(L, T, COUPE_HAUT, 9, 0.18, 0.7 * e); }
  if (s === "POU-3") { const [g, r] = balancier(L, T, a); const q = pt(g, [0.02, 0.045, 0.03]); luisant(L, q, 0.06, 1, 5); poudre(L, T, q, 5, 0.12, 0.5); cy(L, pt(r, [0, 0.05, 0]), [0.07, 0.08, 0.07], "#E0B456", "metal", undefined, null, undefined, false); cy(L, pt(r, [0, 0.1, 0]), [0.035, 0.03, 0.035], "#C8963C", "metal", undefined, null, undefined, false); }
  // le hangar s'illumine
  const l = lueurs(d, T, s);
  if (l > 0.01) {
    LUISANTS.forEach((q, i) => { const e = s === "POU-5" ? k01(T, k.eteint + 0.1 + 0.55 * alea(q.g), k.eteint + 0.35 + 0.55 * alea(q.g)) : 1, v = 1 + 0.12 * Math.sin(T * 2 + q.g); luisant(L, [q.p[0], q.p[1], q.p[2] + 0.1], q.e * 1.15, e * v, q.g); if (i % 3 === 0) halo(L, [q.p[0], q.p[1], q.p[2] + 0.16], 0.9, cam.pos, 0.34 * e * v); });
    if (s === "POU-5" || s === "POU-6") luisant(L, [COUPE_HAUT[0], COUPE_HAUT[1], COUPE_HAUT[2]], 0.17, l, 1);
    if (s === "POU-5") poudre(L, T, [-2, 1.4, -4.4], 30, 3.2, l);
    if (s === "POU-6") for (let i = 0; i < 16; i++) { const q: V3 = [-5.6 + 7.2 * alea(i * 3), 0.4 + 2.6 * alea(i * 5), 2.4 + 2.4 * alea(i * 7)]; luisant(L, q, 0.09, 0.9, i); }
  }
  if (s === "POU-7") { const q = coupeTenue(qui(jeu(d, T), "marie").sq); vapeur(L, [q[0], q[1] + 0.2, q[2] + 0.12], T, cam.pos, { n: 5, h: 0.42, r: 0.2, force: 0.16, vite: 0.6 }); poudre(L, T, [q[0], q[1] + 0.15, q[2] + 0.05], 9, 0.17, 0.6); }
}
function balancier(L: ListeO, T: number, a: number) { return balance(L, tr(null, [BAL[0], BAL[1] + 0.003, BAL[2] + 0.02]), 0.05 * Math.sin((T - a) * 5) * Math.exp(-(T - a) / 0.6), 1.004); }
/** Papiers emportés par le courant d'air : ils passent derrière et au-dessus des têtes. */
function papiers(L: ListeO, T: number, s: Seg, a: number, cam: CamE): void {
  const n = s === "CAB-8" ? 15 : 8, X0 = s === "CAB-8" ? -6.4 : 4.6, l = s === "CAB-8" ? 6.6 : -8;
  for (let i = 0; i < n; i++) { const u = (alea(i * 3) + (T - a) * (0.26 + 0.14 * alea(i))) % 1, z = s === "RET-3" ? -4.4 + 1.6 * alea(i * 5) : -2.4 + 2.2 * alea(i * 5); feuille(L, [X0 + l * u, 2.3 + 1.3 * alea(i * 7) + 0.5 * Math.sin(u * 7 + i), z], [T * 3 + i, T * 2.2 + i * 2, 0.6 * Math.sin(T * 4 + i)], 0.9); }
  if (s === "CAB-8") { const m = qui(jeu(der0, T), "pierre"); void m; const q = devant(cam, 0.72 - 0.5 * (T - a), -0.62 + 0.2 * Math.sin(T * 3), 1.5, LARGE); feuille(L, q, [1.2 + T * 2, T * 1.4, 0.4], 0.62); }
}
let der0: Donnees;
function reserveE(L: ListeO, d: Donnees, T: number, s: Seg, cam: CamE): void {
  const k = K(d), a = deb(d, s);
  poussiere(L, T, { c: [0, 3, 1], s: [13, 5, 9] }, 60, "#FFF2D8", 0.8);
  if (s === "CHA-8") {
    const q = coupeTenue(qui(jeu(d, T), "marie").sq);
    for (let i = 0; i < 7; i++) roche(L, [q[0] + (alea(i * 3) - 0.5) * 0.36, q[1] + 0.07 + 0.07 * (i % 3), q[2] + (alea(i * 5) - 0.5) * 0.2], 0.17, i * 3);
    for (let i = 0; i < 26; i++) { const t = (T * 1.5 + alea(i)) % 1, h = q[1] - 7 * t * t * 0.8, x = q[0] + (i % 2 ? 0.26 : -0.26) + (alea(i * 7) - 0.5) * 0.2 * (1 + t); if (h > 0.05) roche(L, [x, h, q[2] + 0.1 + (alea(i * 11) - 0.5) * 0.24], 0.05 + 0.08 * alea(i * 13), i * 5); }
    for (let i = 0; i < 60; i++) roche(L, [q[0] + (alea(i * 3) - 0.5) * 1.8, 0.05 + 0.3 * Math.max(0, 1 - 2.2 * Math.abs(alea(i * 3) - 0.5)) * alea(i), q[2] + 0.12 + (alea(i * 5) - 0.4) * 0.6], 0.12, i);
  }
  if (s === "CHA-9") {
    eclats(L, T, k.tonnes2, [0, 6.2, -4.2], { n: 60, v: 5, dir: [0, 0.35, 0.5], c: ["#8A6E50", "#6A5038", "#A88A5E"], k: "bois", e: 0.26, sol: 0, plat: false }); for (let i = 0; i < 5; i++) vapeur(L, [-5 + i * 2.5, 0.2, 0.6], T * 0.9 + i, cam.pos, { n: 4, h: 1.6, r: 1.3, force: 0.13 * k01(T, a, a + 0.6) });
  }
  if (s === "POU-4") { coupelle(L, tr(null, [TABLE3[0], 1.2, TABLE3[2]]), 1.3); luisant(L, [TABLE3[0] + 0.01, 1.36, TABLE3[2] + 0.02], 0.06, 1, 2); poudre(L, T, [TABLE3[0], 1.36, TABLE3[2]], 5, 0.1, 0.45); cahier(L, tr(null, [TABLE3[0] - 0.52, 1.2, TABLE3[2] - 0.12], [0, 0.2, 0]), 0, 0.5); }
}
function courE(L: ListeO, d: Donnees, T: number, s: Seg, cam: CamE): void {
  vapeur(L, [-4.4, 6.8, -4.0], T, cam.pos, { n: 7, h: 3.2, r: 1.5, force: 0.4 });
  // réverbère à gaz près de la porte
  tube(L, [3.4, 0, -1.5], [3.4, 3.3, -1.5], 0.12, "#2A2E30", "metal"); bx(L, [3.4, 3.55, -1.5], [0.36, 0.5, 0.36], s === "CAB-1" ? "#C8D4D0" : "#FFD48A", s === "CAB-1" ? "verre" : "lum", undefined, null, 1.15, false); bx(L, [3.4, 3.86, -1.5], [0.5, 0.12, 0.5], "#2A2E30", "metal", undefined, null, undefined, false); bx(L, [3.4, 3.28, -1.5], [0.42, 0.08, 0.42], "#2A2E30", "metal", undefined, null, undefined, false);
  // la porte du hangar, entrouverte
  porte(L, [1.28, 0, -1.98], 0, -0.9, { l: 1.5, h: 2.86, c: "#74593E" });
  if (s === "CAB-1") { bx(L, [2.0, 0.02, -1.2], [1.6, 0.05, 0.7], "#7E6042", "bois", [0, 0.05, 0], null, undefined, false); poussiere(L, T, { c: [0, 2, 2], s: [10, 4, 6] }, 14, "#FFFFFF", 0.5); }
  else { const q = pocheLum(qui(jeu(d, T), "pierre").sq); poudre(L, T, [q[0], q[1] + 0.05, q[2] + 0.1], 10, 0.2, 0.7 * k01(T, deb(d, "POC-1") + 0.3, deb(d, "POC-1") + 0.8)); }
}

export const LIEU: LieuAtelier = {
  id: "cabane",
  ou: ouDe,
  acteurs: (d, T) => jeu(d, T).acts,
  fixe: (ou) => decor(ou),
  mobile,
  effets: (d, T, cam, ou) => {
    der0 = d;
    const L = liste(), s = H.seg(d, T);
    if (ou === "chambre") chambreE(L, d, T, s, cam); else if (ou === "hangar") hangarE(L, d, T, s, cam); else if (ou === "reserve") reserveE(L, d, T, s, cam); else courE(L, d, T, s, cam);
    return L;
  },
  lumiere: (d, T) => eclairage(d, T),
};
void nuance; void seau; void mil;
