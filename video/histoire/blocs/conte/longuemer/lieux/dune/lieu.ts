/**
 * Lieu « dune » : il se retourne, la cabane, la course, le récit de papa (chapitre 5) ; l'aube et les trois tasses (chapitre 6).
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { gouttes, impacts, neige, pluie, poussiere, vapeur } from "../../../atelier/decors";
import { bx, cy, liste, sp, type ListeO } from "../../../atelier/dessin";
import { acteur, personnage } from "../../../atelier/persos";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, debout, k01, lisse, mel, tr, type V3 } from "../../../fleurs/poses";
import { assisSur, suit } from "../../../physique/mouvement";
import { CABANE, ECH, F, FACE_MER, HEURE, KIOSQUE, LAMPE, PROM, STYLES, TETES_REVERBERES, Y_PROM, Z_CAB_AV, eau, halo, lame, lampeTempete, mer, ou as corps, passants, perso, surface, suspendues, tasse3, troisCoups, ySable, yDune, type ActeurM, type Eau, type Grille, type LieuLM, type Mer } from "../../commun";
import type { Donnees } from "../../temps";
import { barque } from "../ponton/barque";
import { VAGUE } from "../promenade/lieu";
import { cornet, lampions, mouette } from "../promenade/objets";
import { MARQUES } from "../rochers/jeu";
import { PANIER, Y_AS } from "../rochers/decor";
import { marques, osier, thermos } from "../rochers/objets";
import { K, H, deb, fin, gel, ouDe, type Seg } from "./coupe";
import { CH, PO, VER, filtre, fixe, yVersant } from "./decor";
import { DECALE, G0, J_COURT, MARCHES, MATIN, MINI, MONTES, P_MF, POSEE, TASSES_P, auLoin, boucle, cornetsA, crueA, enMain, flamme, gorgee, hiver, jeu, lacheA, levee, mainLampe, mainsTasse, pasA, qui, retour, signalFin, tempete, verre } from "./jeu";

const Y = Y_PROM;
// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const mc = (a: string, b: string, k: number): string => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((n >> s) & 255, (m >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };
/** Mélange de deux éclairages, valeur par valeur (couleurs comprises). */
function melange<X>(a: X, b: X, k: number): X {
  if (k <= 0) return a; if (k >= 1) return b;
  if (typeof a === "number" || typeof b === "number") return mel(Number(a ?? 0), Number(b ?? 0), k) as X;
  if (typeof a === "string" && typeof b === "string") return (a.startsWith("#") ? mc(a, b, k) : a) as X;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => melange(x, b[i], k)) as X;
  if (a && b && typeof a === "object") { const o: Record<string, unknown> = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b as object)])) o[q] = melange((a as Record<string, unknown>)[q], (b as Record<string, unknown>)[q], k); return o as X; }
  return (a ?? b) as X;
}
/** La fête (même lumière qu'à la première image). */
const FETE: Eclairage = { ...HEURE.lampions, envI: 0.4, hemi: ["#9AB4E8", "#8A6A5A", 0.86], appoint: ["#FFD8B0", 0.24], lampes: [la([-5, Y + 4.6, 22.4], "#FFB45A", 9, 15), la([5, Y + 4.6, 22.4], "#FF9A6A", 9, 15), la([-7, Y + 5, 28.6], "#FFC46A", 9, 15), la([7, Y + 5, 28.6], "#FFB45A", 9, 15)] };
/** La nuit du chapitre 6, en haut de la dune : celle du raccord. */
const NUIT: Eclairage = { ...HEURE.lampions, ciel: { ...HEURE.lampions.ciel, zen: "#141F50", mil: "#33488A", hor: "#8A84B8", sol: [0.2, 0.1, 0.96], solC: "#E8A0A8", halo: 0.22, nuit: 0.85, nuages: 0.35 }, envI: 0.32, hemi: ["#8C9CE0", "#54486A", 0.74], soleil: { dir: [-0.5, 0.75, -0.42], c: "#B4C4FF", i: 1.35, ombre: 0.55 }, appoint: ["#E0DCFF", 0.22] };
const devant: Lampe[] = [la([CABANE[0] - 0.4, CABANE[1] + 2.5, Z_CAB_AV - 2.6], "#FFC46A", 9, 13), la([CABANE[0] + 3.4, CABANE[1] + 2.2, Z_CAB_AV - 5.6], "#AFC0FF", 6, 14)];
const dedans: Lampe = la([CABANE[0] - 0.3, CABANE[1] + 2.35, 63.5], "#FFC24A", 7, 6);
const OR: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [-0.3, 0.2, -0.93], zen: "#6E94CC", mil: "#F4C896", hor: "#FFE2AC" } };
/** La cabane, dedans : la lampe, le poêle, un peu de nuit bleue par devant. */
const CHAUD: Eclairage = { ...HEURE.lampions, envI: 0.26, hemi: ["#FFD8B0", "#5A3E34", 0.62], soleil: { dir: [-0.4, 0.8, -0.6], c: "#A8B8F0", i: 0.55, ombre: 0.5, zone: 9 }, appoint: ["#FFE0C0", 0.2], lampes: [la([CH.lampe[0] + 0.3, 2.1, 1.1], "#FFC05A", 11, 9), la([CH.poele[0] - 0.3, 1.2, 1.9], "#FF9A4A", 6, 7), la([0, 2.9, -1.2], "#FFD8A8", 5, 9)] };
const NOIR: Eclairage = { ...HEURE.nuitNoire, ciel: { ...HEURE.nuitNoire.ciel, zen: "#0E1630", mil: "#22325A", hor: "#46587E", nuages: 1, nuit: 0 }, envI: 0.34, hemi: ["#7C92C8", "#3A4058", 0.8], soleil: { dir: [0.45, 0.75, -0.45], c: "#A4BAF4", i: 1.25, ombre: 0.5 }, appoint: ["#CCD8FA", 0.22] };
/** L'aube du même soir, sept ans plus tôt : la tempête est passée, la mer garde un reste de colère. */
const BLEUE: Eclairage = { ...HEURE.bleue, ciel: { ...HEURE.bleue.ciel, zen: "#1C346E", mil: "#4A6EAE", hor: "#C0B8D4", sol: [-0.4, 0.1, -0.9], solC: "#F4C0A0", nuages: 0.6, nuit: 0.4 }, envI: 0.38, hemi: ["#98B0E4", "#565A78", 0.84], soleil: { dir: [-0.45, 0.7, -0.5], c: "#BCCCF8", i: 1.35, ombre: 0.5 }, appoint: ["#E4E6FF", 0.22] };
const AUBE: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#6A92D4", mil: "#F4BCA8", hor: "#FFE0B4", solC: "#FFC890", nuages: 0.4, halo: 0.5 }, envI: 0.44, hemi: ["#FFE0D0", "#B0948A", 0.82], soleil: { dir: [0.16, 0.34, 0.9], c: "#FFCB96", i: 2.5, ombre: 0.7 }, appoint: ["#FFE8D8", 0.2] };
/** Le dernier soir : or et rose sur la mer ; ils sont assis, on est derrière eux. */
const DOUX: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [-0.52, 0.15, -0.84], zen: "#5E78BE", mil: "#F0AE9A", hor: "#FFD89C", solC: "#FFC070", nuages: 0.45, disque: 2 }, envI: 0.4, hemi: ["#FFDCC4", "#9A7E7A", 0.82], soleil: { dir: [-0.5, 0.42, -0.6], c: "#FFBE82", i: 2.0, ombre: 0.55 }, appoint: ["#FFE6D0", 0.26] };
const TARD: Eclairage = melange(DOUX, { ...HEURE.bleue, ciel: { ...HEURE.bleue.ciel, zen: "#26407E", mil: "#8A86B8", hor: "#FFC49A", sol: [-0.52, 0.06, -0.86], solC: "#FFA878", nuit: 0.45, halo: 0.4, nuages: 0.4 }, envI: 0.38, hemi: ["#C0B8E0", "#7A6A78", 0.8], soleil: { dir: [-0.5, 0.5, -0.55], c: "#F4B8A0", i: 1.5, ombre: 0.5 }, appoint: ["#FFE4D4", 0.28] } as Eclairage, 0.8);
/** Les sept hivers : [zénith, milieu, horizon, lumière, neige]. */
const HIVERS: Array<[string, string, string, string, number]> = [["#4A5A72", "#8A9AAC", "#C8CCD0", "#E8EEF6", 0.2], ["#A8B8CC", "#CCD8E6", "#EEF2F8", "#F4F8FF", 1], ["#3A3E78", "#B8708A", "#F4A884", "#FFB48A", 0], ["#5E6E82", "#98A6B4", "#D4D4D0", "#E4ECF4", 0.5], ["#141F48", "#33508E", "#8494BE", "#B8C8F4", 0.15], ["#9CB4D0", "#D0DCEA", "#F4F0EC", "#FFF8EC", 0.8], ["#4A64A4", "#D09AA0", "#FFCC96", "#FFCE98", 0]];
const eclHiver = (q: (typeof HIVERS)[number]): Eclairage => ({ ...HEURE.gris, ciel: { ...HEURE.gris.ciel, zen: q[0], mil: q[1], hor: q[2], solC: q[3], sol: [-0.5, 0.2, -0.85], nuages: 0.6, halo: 0.3 }, envI: 0.34, hemi: [mc(q[1], "#FFFFFF", 0.4), "#6A5648", 0.78], soleil: { dir: [-0.55, 0.62, -0.62], c: q[3], i: 1.7, ombre: 0.55, zone: 9 }, appoint: ["#FFE8D0", 0.2], lampes: [la([2.6, 2.6, 2.6], "#FFC46A", 5, 8), la([-2.2, 2.4, 1.6], mc(q[2], "#FFFFFF", 0.3), 4, 8)] });
const ECL_H = HIVERS.map(eclHiver);

function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T) as Seg, k = K(d);
  switch (s) {
    case "FLA-1": case "LOU-1": return { ...FETE, lampes: [...FETE.lampes!.slice(0, 2), la([1.4, Y + 3.2, 20.6], "#FFD8A8", 7, 9), FETE.lampes![3]] };
    case "TOUR": return { ...FETE, lampes: [...FETE.lampes!, la([-1.6, Y + 3.4, 21.6], "#FFD8A8", 5 * (1 - k01(T, k.dos, k.mer + 0.8)), 8)] };
    case "GLA-1": return { ...FETE, lampes: [la([KIOSQUE[0] - 6, Y + 4.4, 21.6], "#FFB45A", 10, 14), la([KIOSQUE[0] - 1, Y + 4.4, 21.0], "#FFC88A", 10, 14), la([KIOSQUE[0] - 4, Y + 4.8, 28], "#FF9A6A", 7, 14)] };
    case "ARR-2": case "VIE-1": case "ATT-1": case "PAP-1": case "LEV-1": case "LEV-2": { const c = s === "ARR-2" ? 0 : 1; return { ...FETE, lampes: [...FETE.lampes!, la([PROM[0] + 1.3, Y + 2.5, PROM[2] + 2.6], c ? LAMPE : "#FFD8B0", c ? (s === "PAP-1" ? 7 : 5.5) : 3.5, 7)] }; }
    case "DUN-1": case "DUN-2": case "COU-2": return { ...NUIT, appoint: s === "DUN-1" ? ["#E0DCFF", 0.02] : NUIT.appoint, lampes: [...devant, la(s === "DUN-1" ? [-0.4, 13.2, 47.5] : [2.4, 11.5, 46], "#FFC88A", s === "DUN-1" ? 5 : 9, 14)] };
    case "PLA-1": case "PLA-2": return { ...NUIT, lampes: [la([CABANE[0] - 0.2, CABANE[1] + 2.9, Z_CAB_AV - 2.0], "#FFD08A", 8, 9), dedans, la([3.6, CABANE[1] + 2.4, 58.6], "#AFC0FF", 7, 12)] };
    case "FEN-1": case "HOM-1": return { ...NUIT, lampes: [la([CABANE[0] - 1.6, CABANE[1] + 2.4, Z_CAB_AV - 1.7], "#FFD08A", 5, 8), dedans, la([CABANE[0] - 0.5, CABANE[1] + 2.0, 62.75], LAMPE, 5, 5)] };
    case "HAU-1": return { ...NUIT, lampes: [la([CABANE[0] - 0.7, CABANE[1] + 2.2, 62.95], LAMPE, 8, 6), la([CABANE[0] + 0.8, CABANE[1] + 2.5, 64.8], "#FFB45A", 3, 6)] };
    case "SOR-1": case "SOR-2": case "BON-3": { const L = qui(jeu(d, T), "pere7"), m = s === "BON-3" ? POSEE : flamme(L); return { ...NUIT, lampes: [...devant, la([m[0], m[1] + 0.1, m[2] - 0.5], LAMPE, 5, 7), dedans] }; }
    case "COU-1": case "COU-3": case "BON-1": return { ...(s === "COU-1" ? FETE : NUIT), lampes: s === "COU-1" ? [...FETE.lampes!, la([0.5, Y + 4.5, 34.5], "#FFC88A", 9, 12)] : [...devant, la([2.6, 18.6, 55.6], "#FFD0A0", 9, 12)] };
    case "LAM-2": return { ...NUIT, lampes: [...devant, la([2.2, CABANE[1] + 1.6, 57.0], "#FFD8B0", 7, 9)] };
    case "OEI-1": case "BON-2": return OR;
    case "REC-1": case "REC-7": return CHAUD;
    case "REC-2": case "REC-3": case "REC-4": case "REC-5": case "REC-6": { const a = deb(d, "REC-2") + 0.55, e = T >= a && T < a + 0.5 ? Math.exp(-(T - a) * 7) : 0; return { ...NOIR, hemi: [NOIR.hemi[0], NOIR.hemi[1], NOIR.hemi[2] + 0.9 * e], lampes: [la([s === "REC-2" ? -1 : -2.6, 4.6, s === "REC-4" ? 5.0 : 4.4], "#A8C4FF", 9, 13), la([2.6, 3.4, 11.5], "#FFC890", s === "REC-4" ? 7 : 4.5, 12)] }; }
    case "EAU-5": return { ...BLEUE, lampes: [la([P_MF[0] + 0.7, PO.y0 + 2.7, 0.35], "#FFC46A", 10, 6), la([P_MF[0] + 0.4, PO.y0 + 2.6, 2.4], "#FFC46A", 9, 7), la([0.4, 2.6, -2.6], "#FFD8A8", 6, 9), la([4.5, 5, -6], "#A8C0FF", 7, 14)] };
    case "HIV-1": { const h = hiver(d, T); return melange(ECL_H[Math.max(0, h.i - 1)], ECL_H[h.i], h.i ? h.k : 1); }
    case "HIV-2": case "CRE-2": return { ...BLEUE, lampes: [la([-41, 5.4, -8.6], "#C8D0FF", 9, 14), la([-47.6, 4.6, -7.4], "#FFD0B0", 5, 12)] };
    case "EAU-1": case "EAU-2": case "EAU-3": case "EAU-4": case "EAU-6": case "CRE-1": case "LAM-1": { const A = jeu(d, T), p = qui(A, "pere"), m = flamme(p, "d", DECALE(s)), on = s === "LAM-1" ? 0.25 + 1.2 * Math.max(troisCoups(T, k.allumait), 0) : 1; return { ...BLEUE, appoint: s === "EAU-6" ? ["#E4E6FF", 0.02] : BLEUE.appoint, lampes: [la([m[0] - 0.4, m[1] + 0.3, m[2] - 0.8], LAMPE, 7 * on, 9), la([5.6, 19.4, 55.2], "#C8D4FF", 7, 14), la([CABANE[0] - 0.4, CABANE[1] + 2.5, Z_CAB_AV - 2.6], "#FFC46A", 5, 11)] }; }
    case "AUB-1": { const u = lisse((T - deb(d, s)) / 1.1); return { ...AUBE, soleil: { ...AUBE.soleil, dir: [0.16, mel(0.27, 0.62, u), 0.9], zone: 40 } }; }
    case "AUB-2": case "AUB-3": return { ...AUBE, soleil: { ...AUBE.soleil, dir: [0.12, 0.62, 0.78], zone: s === "AUB-2" ? 26 : undefined } };
    case "AUB-4": { const u = lisse((T - deb(d, s)) / 2.5); return { ...AUBE, ciel: { ...AUBE.ciel, sol: [0.17, mel(0.42, 0.56, u), 0.86], disque: 2.2, halo: 0.7 }, soleil: { ...AUBE.soleil, dir: [0.17, mel(0.48, 0.6, u), 0.86] }, hemi: ["#FFE0D0", "#B0948A", 0.72] }; }
    case "TAS-1": case "TAS-2": case "MER-1": case "MER-2": return DOUX;
    case "TOI-1": return melange(DOUX, TARD, 0.55);
    case "TOI-2": return { ...TARD, ciel: { ...TARD.ciel, sol: [0.3, 0.05, 0.95], hor: "#F0A8A0", solC: "#F0A0A0" }, soleil: { ...TARD.soleil, dir: [-0.5, 0.42, -0.7] } };
    case "FIN-1": { const on = signalFin(d, T), v = qui(jeu(d, T), "garcon"), q = verre(v); return { ...TARD, lampes: [la([-43.4, 5.2, 0.6], "#FFD8B8", 4.5, 8), la([-43.0, 4.9, 1.0], LAMPE, 3 * retour(d, T), 7), la([q[0], q[1] + 0.2, q[2] + 0.6], LAMPE, 4.4 * on, 6)] }; }
  }
  return NUIT;
}

// ------------------------------------------------------------------ L'eau
const fige = (d: Donnees, T: number, amp: number, cx = 0): Mer => mer(T, { gels: [[gel(d), 1e6]], amp, cx });
function merA(d: Donnees, T: number, s: Seg): Mer {
  const ou = ouDe(s);
  if (ou === "souvenir") return mer(T, { amp: 0.5, cx: -24 });
  if (ou === "versant") return mer(T, { amp: 1.3, tempete: 0.8, cx: 0 });
  if (ou === "fenetre") return mer(T * 0.7, { amp: 0.4, cx: -4 });
  if (ou === "fete") return fige(d, T, mel(0.8, 1.1, levee(d, T)));
  if (s === "EAU-1") return mer(T, { amp: 0.8, cx: 0 }); if (s.startsWith("EAU") || s.startsWith("CRE") || s.startsWith("HIV") || s === "LAM-1") return mer(T, { amp: s === "CRE-2" ? 1.0 : 0.95, cx: s === "CRE-2" || s === "HIV-2" ? -44 : 0 });
  if (s.startsWith("AUB")) return mer(T, { amp: 0.35, cx: s === "AUB-1" ? -14 : 0 });
  return mer(T, { amp: 0.42, cx: s === "TOI-2" ? -20 : -44 });
}
/** L'eau qui entre dans la ville : une nappe qui monte par à-coups, haute au bord, nulle au large. */
const nappe = (T: number, n: number, x0: number, x1: number, z0: number, z1: number, bord = 0): Grille => ({ nu: 90, nv: 60, f: (u, v) => { const x = mel(x0, x1, u), z = mel(z0, z1, v), large = bord ? lisse((z - z0) / bord) : 1, r = 0.035 * Math.sin(x * 1.3 + T * 2.1 + z * 0.7) + 0.03 * Math.sin(z * 2.1 - T * 1.7 + x * 0.4); return { p: [x, n * large + r * large, z] as V3, l: [x, z, 0] as V3, s: borne(0.42 + 5 * r), e: borne(0.5 * Math.max(0, Math.sin(x * 0.9 + z * 1.6 + T * 1.1) - 0.72) * 3.2) }; } });
export const niveauCrue = (d: Donnees, T: number): number => mel(-0.3, Y + 0.42, crueA(d, T));
/** Devant la porte : l'eau vient lécher la marche, et s'arrête là. */
export const niveauPorte = (d: Donnees, T: number): number => mel(0.02, PO.y0 - 0.13, k01(T, deb(d, "EAU-5") - 0.6, K(d).versNous + 0.1)) + 0.012 * Math.sin(T * 2.4);
const monter = (G: Grille, dy: number): Grille => ({ ...G, f: (u, v) => { const q = G.f(u, v); return { ...q, p: [q.p[0], q.p[1] + dy, q.p[2]] as V3 }; } });
const Y_MINI = MINI.p[1] - 0.4;
function eaux(d: Donnees, T: number, ouv: string): Eau[] {
  const s = H.seg(d, T) as Seg, ou = ouDe(s); void ouv;
  if (ou === "cabane") return [];
  if (ou === "porte") return [eau("mer", nappe(T, niveauPorte(d, T), -22, 22, -17, -0.16), { ech: 0.3, opac: 0.9 })];
  const M = merA(d, T, s);
  if (ou === "fenetre") return [eau("mer", monter({ ...surface(M, { zMax: -4 }), f: (u, v) => { const q = surface(M, { zMax: -4 }).f(u, v); return { ...q, p: [q.p[0], q.p[1] * 0.2, q.p[2]] as V3 }; } }, Y_MINI))];
  const E = [eau("mer", surface(M, { zMax: 7 }), ou === "fete" ? { ech: 0.5 } : {})];
  if (ou === "fete") { const l = levee(d, T), b = boucle(d, T); if (l > 0.02) E.push(eau("lame", lame({ ...VAGUE, leve: l, boucle: b, T: M.tm }), { ech: 0.5, opac: 0.92, ordre: 14 })); }
  if (ou === "vieux" && crueA(d, T) > 0.03) E.push(eau("crue", nappe(T, niveauCrue(d, T), -70, 70, -34, 45.5, 40), { ech: 0.4, opac: 0.94, ordre: 13 }));
  return E;
}

// ------------------------------------------------------------------ Ce qui bouge
/** La fenêtre de la cabane, vue de loin (la vitre qui brille, son halo). De près, c'est la lampe qui éclaire la pièce. */
function feu(L: ListeO, cam: V3, k = 1): void {
  const w: V3 = [CABANE[0] - 0.85, CABANE[1] + 1.98, Z_CAB_AV + 0.3], r = Math.hypot(cam[0] - w[0], cam[2] - w[2]), loin = r > 24;
  if (k > 0.03) { bx(L, w, [1.35, 1.1, 0.04], "#FFCF70", "lum", undefined, null, 0.95 * k + (loin ? 0.8 * k : 0), false); halo(L, [w[0], w[1], Z_CAB_AV - 0.3], cam, loin ? 3.4 : 1.7, (loin ? 0.6 : 0.3) * k); }
}
function lanterne(L: ListeO, cam: V3, m: V3, k: number): void { if (k < 0.04) return; const loin = Math.hypot(cam[0] - m[0], cam[2] - m[2]) > 30; if (loin) { sp(L, m, [0.74, 0.74, 0.74], "#FFC23A", "lum", undefined, null, 1.9 * k); halo(L, m, cam, 4.4, 0.62 * k); } else halo(L, m, cam, 0.95, 0.5 * k); }
const VOLS: Array<[number, number, number, number]> = [[-13, 8, -14, 0], [-20, 11, -4, 2.1], [9, 9.5, -20, 4.2], [18, 12, -12, 1.2]];
const mouettes = (L: ListeO, T: number, c: V3, n: number): void => VOLS.slice(0, n).forEach(([x, y, z, g]) => mouette(L, [c[0] + x + 5 * Math.sin(T * 0.4 + g), c[1] + y + 0.8 * Math.sin(T * 0.8 + g), c[2] + z + 4 * Math.cos(T * 0.4 + g)], T * 0.4 + g + PI / 2, T, 0.95, g));
/** La flaque au bord de la promenade, et la lumière qui s'y allume. */
const FLAQUE: V3 = [0.1, Y + 0.012, G0[2] - 1.12];
function flaque(L: ListeO, T: number, cam: V3, on: number): void {
  cy(L, FLAQUE, [2.3, 0.012, 1.25], "#1E3A66", "verre", undefined, null, undefined, false); cy(L, [FLAQUE[0] + 0.5, FLAQUE[1] + 0.002, FLAQUE[2] - 0.2], [1.5, 0.012, 1.0], "#2C4E80", "lisse", undefined, null, undefined, false);
  if (on < 0.03) return; const p: V3 = [FLAQUE[0] + 0.05, FLAQUE[1] + 0.02, FLAQUE[2]];
  cy(L, p, [0.34, 0.012, 0.3], "#FFD060", "lum", undefined, null, 2.4 * on, false); for (let i = 0; i < 3; i++) { const r = 0.32 + 0.2 * i + 0.05 * Math.sin(T * 5 + i); for (let j = 0; j < 14; j++) { const a = (j / 14) * 2 * PI + i; bx(L, [p[0] + r * Math.cos(a), p[1] + 0.004, p[2] + 0.62 * r * Math.sin(a)], [0.11, 0.008, 0.03], LAMPE, "lum", [0, -a + PI / 2, 0], null, (1.3 - 0.35 * i) * on, false); } } halo(L, [p[0], p[1] + 0.06, p[2]], cam, 0.8, 0.5 * on);
}
/** Les gouttes : elles montent encore quand il tourne ; elles se figent avec la mer. */
function eclaboussures(L: ListeO, d: Donnees, T: number, M: Mer, cam: V3, large: boolean): void {
  const Q = liste(), Z: Array<[V3, V3, number, number]> = large ? [[[0, 8, 21], [50, 10, 8], 190, 0.3]] : [[[0, 6.4, 28], [15, 6.6, 9], 78, 0.16], [[0, 9, 21.5], [40, 8, 5], 120, 0.28]], reste = fige(d, gel(d) + 3, 1).tm - M.tm;
  Z.forEach(([c, t, n, e], i) => suspendues(Q, M, { c, s: t }, { n, e, g: i * 500 + 7, cam, sol: Y }));
  const h: V3 = [G0[0], G0[1] + 1.9, G0[2]], v: V3 = [h[0] - cam[0], h[1] - cam[1], h[2] - cam[2]], l = Math.hypot(...v); // aucune goutte devant son visage
  for (const x of Q.s) { const m = x.m.clone(), e = m.elements, g = alea(e[12] * 13.1 + e[14] * 7.7); e[13] -= reste * (2.4 + 3.2 * g); e[14] -= reste * (1.4 * g); const w: V3 = [e[12] - cam[0], e[13] - cam[1], e[14] - cam[2]], q = (w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) / l; if (q > 0 && q < l + 9 && Math.sqrt(Math.max(0, w[0] ** 2 + w[1] ** 2 + w[2] ** 2 - q * q)) < 0.16 * q + 0.12) continue; if (e[13] > Y + 0.1) L.s.push({ ...x, m }); }
}
/** Sable soulevé par chaque foulée. */
function giclee(L: ListeO, d: Donnees, T: number, s: Seg): void { const j = J_COURT(d, s), pas = 0.17; for (let i = 0; i < 40; i++) { const t0 = j.t0 + i * pas; if (t0 > T || t0 < T - 0.7) continue; const q = suit(j, t0, ECH.garcon, (x, z) => yDune(x, z) - 0.05).p; gouttes(L, T, t0, [q[0] + (i % 2 ? 0.16 : -0.16), q[1] + 0.06, q[2] - 0.1], { n: 10, v: 2.6, dir: [0, 1, -0.7], c: "#E8D2A2", e: 0.075, sol: q[1] - 0.6, g: i * 11 }); } }
/** Les reverbères et quelques fenêtres : la ville, vue de la dune. */
/** Le même point, `r` mètres plus loin sur le rayon de la caméra : un grand halo passe derrière le personnage, jamais sur son visage. */
const derriere = (m: V3, cam: V3, r: number): V3 => { const n = Math.hypot(m[0] - cam[0], m[1] - cam[1], m[2] - cam[2]) || 1; return [m[0] + ((m[0] - cam[0]) * r) / n, m[1] + ((m[1] - cam[1]) * r) / n, m[2] + ((m[2] - cam[2]) * r) / n]; };
function lueursVille(L: ListeO, cam: V3, k: number): void { for (const p of TETES_REVERBERES) if (Math.abs(p[0]) < 44) { sp(L, p, [0.34, 0.34, 0.34], "#FFD89A", "lum", undefined, null, 1.6 * k); halo(L, p, cam, 1.6, 0.34 * k); } }
/** Les choses de la dalle : le panier, le thermos, les sept marques. */
function dalle(L: ListeO): void { marques(L, MARQUES, 7); osier(L, [PANIER[0] - 0.05, PANIER[1], PANIER[2] + 0.75]); thermos(L, tr(null, [-45.05, Y_AS + 0.31, -2.35])); }
let bateauJ: ListeO | null = null;

function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, _ou: string): ListeO {
  const L = liste(), s = H.seg(d, T) as Seg, k = K(d), a = deb(d, s), u = T - a, ou = ouDe(s), A = jeu(d, T), C = cam.pos;
  if (ou === "fete") {
    lampions(L, T < k.coup + 0.12 ? T : k.coup + 0.12, 1); const M = merA(d, T, s), haut = ["DUN-2", "PLA-1", "PLA-2", "FEN-1", "HOM-1", "HAU-1", "SOR-1", "SOR-2", "COU-2", "COU-3", "BON-1", "BON-3", "LAM-2"].includes(s);
    if (!haut) { const voisin = (x: number) => s === "GLA-1" && Math.abs(x - (KIOSQUE[0] - 2.95)) < 1.5; passants(L, auLoin(d, T).filter((q) => !voisin(q.p[0])), T < k.coup + 0.12 ? T : k.coup + 0.12, { visage: s === "ARR-3" || s === "GLA-1", lampion: 1 }); }
    if (s === "FLA-1" || s === "LOU-1" || s === "TOUR") { flaque(L, T, C, s === "FLA-1" ? troisCoups(T, a + 0.12) : 0); if (s === "FLA-1") poussiere(L, T, { c: [0, Y + 2.2, 23.6], s: [6, 3, 4] }, 16, "#FFD8A0"); }
    if (s === "TOUR" && T > k.mer) for (let i = 0; i < 6; i++) gouttes(L, T, k.mer + 0.3 + 0.32 * i, [-9 + 3.6 * i, Y + 1.0, 21.2], { n: 18, v: 6.4, dir: [0.1, 1.5, 0.35], c: "#D8F4F4", e: 0.15, sol: Y, g: i * 17 });
    if (s === "GLA-1") { for (const q of cornetsA(d, T)) cornet(L, q.p, 0, q.r); for (let i = 0; i < 5; i++) gouttes(L, T, a - 0.3 + 0.4 * i, [KIOSQUE[0] - 9 + 3.4 * i, Y + 0.4, 21.2], { n: 16, v: 6.6, dir: [0, 1.5, 0.4], c: "#D8F4F4", e: 0.15, sol: Y, g: i * 23 }); }
    if (["ARR-1", "ARR-2", "ARR-3", "VIE-1", "LEV-1", "LEV-2", "LEV-3", "VIE-2", "ATT-1", "PAP-1", "COU-1"].includes(s)) eclaboussures(L, d, T, M, C, s === "ARR-3" || s === "COU-1");
    if (s === "ARR-3") { mouette(L, [-4.6, Y + 5.0, 19.4], PI / 2 + 0.3, 0.35, 1.25, 1); mouette(L, [3.2, Y + 6.2, 18.8], PI / 2, 0.62, 1.1, 2); }
    if (!["FEN-1", "HOM-1", "HAU-1", "SOR-1", "SOR-2", "COU-1", "PLA-2"].includes(s)) feu(L, C, s === "BON-3" || s === "LAM-2" || s === "BON-1" || s === "COU-3" ? 0.9 : 1);
    if (s === "VIE-2" || s === "LEV-3" || s === "DUN-1" || s === "DUN-2" || s === "COU-2") { const rep = s === "LEV-3" ? 0.85 : 0.75 + 0.25 * Math.sin(T * 3.4); lanterne(L, C, [CABANE[0] - 0.55, CABANE[1] + 1.95, Z_CAB_AV - 0.2], rep); }
    if (s === "FEN-1" || s === "HOM-1" || s === "HAU-1" || s === "SOR-1" || s === "SOR-2") halo(L, flamme(qui(A, "pere7"), mainLampe(s), DECALE(s)), C, 0.95, s === "HAU-1" ? 0.4 : 0.5);
    if (s === "HAU-1") { sp(L, [G0[0] - 0.4, Y + 2.0, G0[2] + 0.5], [0.8, 0.8, 0.8], LAMPE, "lum", undefined, null, 2.4); halo(L, [G0[0] - 0.4, Y + 2.0, G0[2] + 0.7], C, 2.6, 0.7); }
    if (s === "LEV-1" || s === "LEV-2" || s === "LEV-3" || s === "ATT-1" || s === "PAP-1") { const on = s === "LEV-3" ? Math.max(...[k.un, k.deux, k.trois].map((t0) => (T >= t0 && T < t0 + 0.62 ? troisCoups(T, t0) : 0))) : s === "LEV-1" ? k01(T, k.leve + 0.32, k.leve + 0.4) * 0.38 : s === "LEV-2" ? 0.3 : 0.6; halo(L, verre(qui(A, "garcon")), C, s === "LEV-3" ? 0.9 : 0.55, 0.6 * on); }
    if (s === "COU-2" || s === "COU-3") giclee(L, d, T, s);
    if (["COU-3", "BON-1", "BON-3"].includes(s)) { lampeTempete(L, tr(null, POSEE), 1); halo(L, [POSEE[0], POSEE[1] - 0.34, POSEE[2]], C, 0.95, 0.5); }
    if (s === "BON-1") for (let i = 0; i < 2; i++) gouttes(L, T, k.attrape - 0.7 + 0.1 * i, [1.75, yDune(1.75, 58.9) + 0.05, 58.9], { n: 18, v: 3, dir: [0, 1, 0.2], c: "#E8D2A2", e: 0.08, sol: yDune(1.75, 58.9) - 0.3, g: i * 9 });
    if (s === "LAM-2") halo(L, flamme(qui(A, "pere7")), C, 0.95, 0.5); if (haut) poussiere(L, T, { c: [0.6, CABANE[1] + 1.6, 60], s: [9, 4, 6] }, 22, "#FFD8A0", 0.8);
    return L;
  }
  if (ou === "souvenir") {
    if (s === "OEI-1") { bateauJ ??= ((J) => { barque(J, tr(null, [-20.5, 0.78, 6.0], [-0.06, 0, 0], 1, "YXZ"), { oeil: 2 }); return J; })(liste()); L.b.push(...bateauJ.b); L.c.push(...bateauJ.c); L.s.push(...bateauJ.s); L.p.push(...bateauJ.p); for (let i = 0; i < 5; i++) { const q = (T * 0.7 + i / 5) % 1; sp(L, [-20.1 + 0.1 * i, 1.3 - 0.9 * q * q, 9.25], [0.05, 0.09, 0.05], "#F2C21E", "lisse"); } }
    mouettes(L, T, [-26, 0, -26], 3); poussiere(L, T, { c: s === "OEI-1" ? [-20.4, 1.8, 11] : [-26, 3.4, -23], s: [7, 3.4, 6] }, 26, "#FFE0A0"); return L;
  }
  if (ou === "cabane") { lampeTempete(L, tr(null, [CH.lampe[0], 0.6 + 0.6, CH.lampe[2]]), 1); halo(L, [CH.lampe[0], 0.86, CH.lampe[2] - 0.1], C, 1.3, 0.5 + 0.05 * Math.sin(T * 9)); const [px, , pz] = CH.poele; halo(L, [px - 0.1, 0.72, pz - 0.6], C, 0.8, 0.3 + 0.06 * Math.sin(T * 11)); poussiere(L, T, { c: [0, 1.9, 1], s: [8, 3, 4] }, 34, "#FFD8A0"); for (let i = 0; i < 4; i++) { const q = (T * 0.5 + i / 4) % 1; sp(L, [px - 0.1 + 0.14 * Math.sin(i * 3 + T), 1.4 + 1.0 * q, pz - 0.35], [0.035, 0.05, 0.035], "#FFA04A", "lum", undefined, null, 1.5 * (1 - q)); } return L; }
  if (ou === "versant") {
    const c: V3 = s === "REC-4" || s === "REC-6" ? [-0.5, 5, 12] : [0, 4, 5]; { const R = liste(); pluie(R, T, { c, s: [24, 11, 17] }, 340); filtre(L, R, (q) => Math.hypot(q[0] - C[0], q[2] - C[2]) > 4.4); } /* pas de goutte collée à l'objectif */ impacts(L, T, { c: [0, ySable(6), 6], s: [14, 0.2, 8] }, 36);
    for (let i = 0; i < 5; i++) gouttes(L, T, a - 0.6 + 0.7 * i, [-6 + 3.5 * ((i * 3) % 5), 0.3, -1.4], { n: 20, v: 5, dir: [0, 1.4, 0.4], c: "#CFE4EE", e: 0.14, sol: 0, g: i * 31 });
    if (s === "REC-4" || s === "REC-6") for (const x of [-16, -5, 7, 18]) halo(L, [x, VER.yc + 3.2, VER.zc + 9], C, 13, 0.62); if (s === "REC-3" || s === "REC-5") { const p = qui(A, "pere"), h = corps(p, "tete"); for (let i = 0; i < 7; i++) { const q = (T * 1.6 + i / 7) % 1; sp(L, [h[0] + 0.42 * Math.sin(i * 2.4), h[1] - 0.2 - 1.5 * q * q, h[2] + 0.4 * Math.cos(i * 2.4)], [0.04, 0.09, 0.04], "#D8ECF6", "lisse"); } } return L;
  }
  if (ou === "porte") {
    const n = niveauPorte(d, T), x = 0.5 - 0.3 * u, z = -1.95 + 0.12 * Math.sin(T * 1.1), M = tr(null, [x, n + 0.1, z], [0.05 * Math.sin(T * 2.2), 0.9 + 0.2 * Math.sin(T * 0.9), 0.07 * Math.sin(T * 1.9)]);
    bx(L, [0, 0, 0], [0.42, 0.22, 0.95], "#F2C21E", "bois", undefined, M, undefined, false); bx(L, [0, 0.0, 0.56], [0.3, 0.2, 0.3], "#F2C21E", "bois", [0, PI / 4, 0], M, undefined, false); bx(L, [0, 0.12, 0], [0.46, 0.05, 0.99], "#2F5F8A", "bois", undefined, M, undefined, false); cy(L, [0, 0.55, 0.05], [0.05, 0.85, 0.05], "#C89A5E", "bois", undefined, M, undefined, false); bx(L, [0.17, 0.6, 0.05], [0.32, 0.5, 0.02], "#F4F0E4", "tissu", undefined, M, undefined, false);
    for (let i = 0; i < 30; i++) { const X = -4 + 0.28 * i, W = Math.abs(X - PO.porte.x) < 0.95 ? -1.0 : -0.2; bx(L, [X, n + 0.02, W - 0.04 - 0.05 * Math.sin(X * 3 + T * 2)], [0.3, 0.03, 0.07 + 0.04 * Math.sin(X * 5 + T * 3)], "#F2FBFC", "neige", undefined, null, undefined, false); } halo(L, [PO.fen.x, PO.y0 + PO.fen.y + 1.3, 2.5], C, 1.9, 0.3); return L;
  }
  if (ou === "fenetre") {
    const h = hiver(d, T), n = mel(HIVERS[Math.max(0, h.i - 1)][4], HIVERS[h.i][4], h.i ? h.k : 1); if (n > 0.02) neige(L, T, { c: [-1, 1.5, -5.5], s: [13, 7, 8] }, Math.round(210 * n));
    // tout en bas, toute petite : maman sur ses rochers, et deux tasses
    const [mx, my, mz] = MINI.p, e = MINI.e, p: V3 = [mx, my, mz]; personnage(L, perso("mere", p, FACE_MER + 0.35, assisSur(T, 0.55 * e, 0.97 * e, 0), F("normal", "triste", "ferme"), { ech: 0.97 * e }), T); for (const [x, y, z, l, hh, w] of [[0, 0.07, 0.2, 1.5, 0.7, 1.0], [0.9, -0.1, 0.3, 0.9, 0.6, 0.8], [-1.0, -0.06, 0.1, 0.9, 0.7, 0.9], [0.1, 0.2, 0.62, 1.2, 0.9, 0.4]]) bx(L, [mx + x, my + 0.11 - hh / 2 + y, mz + z], [l, hh, w], "#3A3D4A", "beton", [0, 0.3 * x, 0], null, undefined, false); if (n > 0.3) bx(L, [mx, my + 0.2, mz + 0.2], [1.4, 0.03, 0.9], "#F2F6FC", "neige", undefined, null, undefined, false);
    for (const [i, c] of [[0, "#3E6E9A"], [1, "#F2C21E"]] as const) { cy(L, [mx + 0.42 + 0.2 * i, my + 0.26, mz - 0.05], [0.13, 0.14, 0.13], c, "lisse", undefined, null, undefined, false); vapeur(L, [mx + 0.42 + 0.2 * i, my + 0.36, mz], T, C, { n: 3, h: 0.35, r: 0.09, force: 0.5 }); }
    // sept encoches dans l'encadrement ; la lampe sur le rebord ; son souffle sur la vitre
    for (let i = 0; i < 7; i++) if (h.i > i || (h.i === i && h.k > 0.4)) bx(L, [1.62, 2.72 - 0.2 * i, -0.2 + 0.36], [0.17, 0.035, 0.03], "#2E2018", "sans", [0, 0, 0.1 * (alea(i) - 0.5)], null, undefined, false); lampeTempete(L, tr(null, [-1.45, 1.1 + 0.62, 0.32]), 1); halo(L, [-1.45, 1.4, 0.4], C, 0.95, 0.45); poussiere(L, T, { c: [0.4, 2, 1.4], s: [4, 2.6, 2] }, 20, "#FFE0B8"); return L;
  }
  // ---------------------------------------------------------------- « vieux » : la ville sans la fête
  if (s.startsWith("AUB")) { mouettes(L, T, s === "AUB-1" ? [-14, 0, 8] : [0, 12, 40], 4); if (s === "AUB-1") passants(L, MATIN, T, { visage: false }); if (s === "AUB-2") passants(L, MATIN, T, { visage: true }); if (s === "AUB-3") passants(L, MONTES, T, { visage: true }); if (s === "AUB-3" || s === "AUB-4") poussiere(L, T, { c: [0, 14.5, 54], s: [12, 4, 6] }, 30, "#FFE8C0"); void PROM; return L; }
  if (s === "TOI-2") { mouettes(L, T, [-14, 4, 14], 3); lueursVille(L, C, 0.8); feu(L, C, 0.45); const on = troisCoups(T, k.allume6 - 0.1) + troisCoups(T, k.allume6 + 2.1); const m: V3 = [CABANE[0] - 0.85, CABANE[1] + 2.0, Z_CAB_AV - 0.3]; lanterne(L, C, m, on); if (on > 0.03) halo(L, m, C, 7.5, 0.5 * on); return L; }
  if (["TAS-1", "TAS-2", "MER-1", "MER-2", "TOI-1", "FIN-1"].includes(s)) {
    dalle(L); mouettes(L, T, [-44, 0, 0], s === "MER-1" ? 4 : 3);
    if (s === "MER-1") { const M = tr(null, [-58 + 0.35 * (T - deb(d, s)), 0.35 + 0.1 * Math.sin(T * 1.1), -47], [0.03 * Math.sin(T * 1.1), 0.25, 0.04 * Math.sin(T * 0.9)], 1.25); bx(L, [0, 0.1, 0], [4.2, 0.7, 1.3], "#F2C21E", "bois", undefined, M, undefined, false); bx(L, [0, -0.22, 0], [3.7, 0.3, 1.2], "#C8322A", "bois", undefined, M, undefined, false); bx(L, [0.2, 2.6, 0], [0.12, 4.6, 0.12], "#8A5E38", "bois", undefined, M, undefined, false); for (let i = 0; i < 6; i++) bx(L, [0.36 + (1.9 - 0.3 * i) / 2, 0.95 + 0.66 * i, 0], [1.9 - 0.3 * i, 0.64, 0.05], "#FBF3E2", "tissu", undefined, M, undefined, false); } // un petit voilier jaune, au large
    for (const i of [0, 1, 2] as const) { const dansM = enMain(d, T, i), q = dansM ? mainsTasse(qui(A, (["mere", "pere7", "garcon"] as const)[i])) : TASSES_P[i]; if (!dansM && s !== "MER-1") tasse3(L, q, i, T, C, 0); if (s !== "MER-1") vapeur(L, [q[0], q[1] + 0.3, q[2]], T, C, { n: 5, h: s === "TOI-1" || s === "FIN-1" ? 0.95 : 0.62, r: s === "TOI-1" || s === "FIN-1" ? 0.25 : 0.15, force: s === "TAS-2" ? 0.5 * (1 - 0.6 * gorgee(d, T, i)) : 0.42 }); }
    if (s === "FIN-1") { const g = qui(A, "garcon"), on = signalFin(d, T); if (on > 0.03) { const v = verre(g); halo(L, v, C, 1.05, 0.52 * on); halo(L, v, C, 2.6, 0.16 * on); } poussiere(L, T, { c: [-43.8, 4, -1], s: [7, 4, 5] }, 22, "#FFE0B0"); }
    return L;
  }
  const p = A.find((q) => q.id === "pere"); mouettes(L, T, s === "CRE-2" || s === "HIV-2" ? [-44, 0, 0] : [0, 14, 30], 2);
  if (s !== "CRE-2" && s !== "HIV-2") lueursVille(L, C, s === "EAU-1" ? 1 : 0.8); feu(L, C, s === "LAM-1" ? 0 : 0.7);
  if (p && s !== "CRE-1") { if (s === "CRE-2") lanterne(L, C, [CABANE[0] - 0.55, CABANE[1] + 1.95, Z_CAB_AV - 0.2], 0.9); else { const on = s === "LAM-1" ? troisCoups(T, k.allumait) : 1; halo(L, flamme(p, "d", DECALE(s)), C, 1.0, 0.5 * on); if (s === "LAM-1") halo(L, derriere(flamme(p, "d", DECALE(s)), C, 1.5), C, 2.4, 0.34 * on); if (s === "EAU-2") { sp(L, flamme(p), [0.5, 0.5, 0.5], LAMPE, "lum", undefined, null, 1.6); halo(L, flamme(p), C, 3.0, 0.5); } } }
  if (s === "CRE-1") { lampeTempete(L, tr(null, POSEE), 1); halo(L, [POSEE[0], POSEE[1] - 0.34, POSEE[2]], C, 0.95, 0.5); }
  if (s === "EAU-4") for (const t0 of pasA(d)) for (const x of [-9, -3, 3, 9]) gouttes(L, T, t0 + 0.2, [x, niveauCrue(d, t0 + 0.4), 24 + 0.6 * x], { n: 12, v: 4, dir: [0, 1.4, 0.5], c: "#E8F6F8", e: 0.2, sol: 0, g: x + 20 });
  if (s === "CRE-2" || s === "HIV-2") { for (let i = 0; i < 6; i++) gouttes(L, T, a - 0.8 + 0.62 * i, [-50 + 2.6 * ((i * 3) % 6), 0.6, -7.4], { n: 26, v: 7.4, dir: [0.1, 1.5, 0.35], c: "#EAF8FA", e: 0.16, sol: 0, g: i * 13 }); marques(L, MARQUES, 7); tasse3(L, [-43.32, Y_AS, -3.34], 0, T, C, 0.7); tasse3(L, [-42.78, Y_AS, -3.2], 1, T, C, 0.7); osier(L, PANIER); if (s === "HIV-2") neige(L, T, { c: [-43, 5, -2], s: [16, 9, 13] }, 120); }
  return L; void cy; void fin; void yVersant; void lacheA; void G0;
}
/** Les deux marches devant la porte. */
function mobile(d: Donnees, T: number, _ou: string): ListeO {
  const L = liste(), s = H.seg(d, T) as Seg; if (ouDe(s) === "fete" || ouDe(s) === "vieux") for (const m of MARCHES) bx(L, [m.x, m.y - 0.4, m.z], [m.l, 0.8, m.p], "#5A4A3A", "bois", undefined, null, undefined, "marche");
  if (s === "FEN-1" || s === "HOM-1" || s === "HAU-1") { const p = qui(jeu(d, T), "pere7").p; bx(L, [p[0], p[1] + 0.165, p[2] + 0.12], [0.62, 0.32, 0.5], "#6A5240", "bois", undefined, null, undefined, "tabouret"); }
  if (s === "HAU-1") bx(L, [CABANE[0], CABANE[1] + 2.98, CABANE[2]], [4.4, 0.1, 3.7], "#4A3A30", "bois", undefined, null, undefined, false); return L; // vu du dedans : le plafond
}
/** Miniature « Qui est là ? » : scène POSÉE hors du film (T ≥ 600, voir `scripts/histoire.ts miniature`). La cabane allumée, et une silhouette, la lampe au bout du bras. */
const POSE_MINI = 600, SOMBRE = "#11142A";
const inconnu = (T: number): ActeurM => acteur("pere", [1.95, yDune(1.95, 60.3) - 0.05, 60.3], FACE_MER - 0.22, ECH.pere, { ...debout(T, 2), pg: 0, pd: 0, bd: [-0.95, 0.62, -0.3], bg: [0.04, 0.1, -0.12], tete: [0.02, -0.1, 0] }, { ...STYLES.pere, peau: SOMBRE, poil: SOMBRE, iris: SOMBRE, haut: SOMBRE, c2: SOMBRE, c3: "#1A1830", bas: SOMBRE, pied: SOMBRE, semelle: SOMBRE }, F("ferme", "plat", "ferme"), { plus: tempete(1, "d") });
const ECL_MINI: Eclairage = { ...NUIT, ciel: { ...NUIT.ciel, zen: "#0C1440", mil: "#34408C", hor: "#C89AC0", halo: 0.5 }, envI: 0.18, hemi: ["#6A7CCC", "#2E2846", 0.4], soleil: { dir: [0.55, 0.5, 0.67], c: "#9AAEFF", i: 1.1, ombre: 0.6 }, appoint: ["#E0DCFF", 0.04], lampes: [dedans, la([CABANE[0] - 0.85, CABANE[1] + 1.7, 61.5], "#FFC24A", 7, 6)] };
function effetsMini(T: number, C: V3): ListeO {
  const L = liste(), m = flamme(inconnu(T)); feu(L, C, 1); halo(L, [CABANE[0] - 0.85, CABANE[1] + 1.98, Z_CAB_AV - 0.4], C, 2.6, 0.4); const f = derriere(m, C, 1.3); halo(L, f, C, 1.5, 0.6); halo(L, [f[0], f[1] + 0.35, f[2]], C, 2.1, 0.2); return L;
}
export const LIEU: LieuLM = {
  id: "dune",
  ou: (d, T) => (T >= POSE_MINI ? "vieux" : ouDe(H.seg(d, T) as Seg)),
  acteurs: (d, T) => (T >= POSE_MINI ? [inconnu(T)] : jeu(d, T)),
  fixe,
  mobile,
  effets: (d, T, cam, ou) => (T >= POSE_MINI ? effetsMini(T, cam.pos) : effets(d, T, cam, ou)),
  lumiere: (d, T) => { if (T < POSE_MINI) return eclairage(d, T); const m = flamme(inconnu(T)); return { ...ECL_MINI, lampes: [...ECL_MINI.lampes!, la([m[0] + 0.1, m[1] + 0.1, m[2] - 0.5], LAMPE, 5, 6)] }; },
  eaux,
  champs: (ou) => ({ sable: ou === "fete" || ou === "vieux", dune: ou === "fete" || ou === "vieux" }),
};
