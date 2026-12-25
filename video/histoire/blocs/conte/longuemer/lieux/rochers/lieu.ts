/**
 * Lieu « rochers » : maman, sept ans sur son rocher (chapitre 3), puis « retourne-toi » (chapitre 6).
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { gouttes, neige, poussiere, vapeur } from "../../../atelier/decors";
import { bx, cy, fondre, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { CABANE, HEURE, LAMPE, Z_CAB_AV, echarpePliee, eau, halo, lame, mer, ou as corps, passants, paume, suspendues, surface, tasse3, ySable, type Eau, type Grille, type LieuLM, type Mer } from "../../commun";
import type { Donnees } from "../../temps";
import { lampions, mouette } from "../promenade/objets";
import { H, K, deb, nuit, ouDe, type Ou, type Seg } from "./coupe";
import { M_DEBOUT, PANIER, PLACE_ELLE, PLACE_LUI, Y_AS, Y_PL, fixe } from "./decor";
import { CAISSE_A, CAISSE_P, CASSE, DERRIERE, H_A, H_P, MARQUES, SPECT_LOIN, caillou, chuteTasse, deuxAiguilles, jeu, leThe, nbMarques, qui, reposAiguilles, soir } from "./jeu";
import { crabe, entreMains, filet, marques, morceaux, osier, rame, theSuspendu, thermos, traces } from "./objets";
import { tr } from "../../../fleurs/poses";

// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const mc = (a: string, b: string, k: number): string => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((n >> s) & 255, (m >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };
/** Mélange de deux éclairages, valeur par valeur (couleurs comprises) : un fondu sans saut. */
function melange<X>(a: X, b: X, k: number): X {
  if (k <= 0) return a; if (k >= 1) return b;
  if (typeof a === "number" || typeof b === "number") return mel(Number(a ?? 0), Number(b ?? 0), k) as X;
  if (typeof a === "string" && typeof b === "string") return (a.startsWith("#") ? mc(a, b, k) : a) as X;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => melange(x, b[i], k)) as X;
  if (a && b && typeof a === "object") { const o: Record<string, unknown> = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b as object)])) o[q] = melange((a as Record<string, unknown>)[q], (b as Record<string, unknown>)[q], k); return o as X; }
  return (a ?? b) as X;
}
const PLAT: Eclairage = { ...HEURE.gris, ciel: { ...HEURE.gris.ciel, zen: "#8E9AA6", mil: "#B4BEC6", hor: "#DADDDC", nuages: 0.55, sol: [0.35, 0.5, 0.6], solC: "#F4EEE2" }, soleil: { dir: [-0.35, 0.8, -0.45], c: "#EEF0F0", i: 1.25, ombre: 0.42 }, appoint: ["#F4F4FA", 0.22] };
const ENTREE: Eclairage = { ...PLAT, envI: 0.4, hemi: ["#D8DEE4", "#9A8874", 0.86], soleil: { dir: [-0.25, 0.7, -0.75], c: "#E8EEF2", i: 1.3, ombre: 0.55, zone: 8 }, appoint: ["#FFF2E2", 0.26], lampes: [la([-2.2, 2.3, -1.7], "#DCE8F0", 5, 7), la([2.4, 2.6, -1.0], "#E6ECF0", 3.5, 7)] };
const HIVER: Eclairage = { ...HEURE.gris, ciel: { ...HEURE.gris.ciel, zen: "#8894A6", mil: "#AEB8C6", hor: "#D2D8E2", nuages: 0.8 }, envI: 0.42, hemi: ["#CCD8EA", "#B4BACA", 1.0], soleil: { dir: [0.42, 0.75, -0.4], c: "#E2E8F6", i: 1.15, ombre: 0.42 }, appoint: ["#F2F0FA", 0.24] };
/** [zénith, milieu, horizon, couleur de l'astre, direction, force, haut diffus, bas diffus, force diffuse, nuages, étoiles, halo] : les douze soirs. */
type S = [string, string, string, string, V3, number, string, string, number, number, number, number];
const SOIRS: S[] = [
  ["#6E7C92", "#A6B0BC", "#E2D2BE", "#FFD8A8", [-0.5, 0.3, -0.75], 1.3, "#C8D2DE", "#8E8880", 0.92, 0.6, 0, 0.3], // le premier : gris, un reste de jour
  ["#4A6AA8", "#E8A07A", "#FFD08A", "#FFB45A", [-0.35, 0.24, -0.9], 2.2, "#F0C8A0", "#8A6A5A", 0.84, 0.45, 0, 0.55], // le lendemain : or
  ["#5A4E90", "#C87A9A", "#F4A88E", "#FF9A7A", [-0.4, 0.2, -0.88], 1.8, "#D8A8C0", "#6A5068", 0.84, 0.5, 0.1, 0.5], // rose
  ["#3E4C58", "#66747C", "#9AA6A2", "#C8D4CC", [-0.3, 0.8, -0.4], 0.9, "#9AAAB4", "#5A6064", 0.95, 0.95, 0, 0], // l'orage qui passe
  ["#121E48", "#26427E", "#7A8CB8", "#B8C8F0", [0.4, 0.7, -0.5], 1.0, "#7A92D0", "#3A425E", 0.78, 0.2, 0.9, 0.1], // une nuit d'étoiles
  ["#B0BCCC", "#D0D8E4", "#ECF0F6", "#EEF2FF", [-0.3, 0.8, -0.4], 1.15, "#DCE6F4", "#C0C8D8", 1.05, 0.9, 0, 0], // la neige
  ["#6AAEDC", "#B8E0E4", "#F6F0D0", "#FFF0C0", [-0.6, 0.5, -0.5], 1.9, "#D8F0F0", "#A8A890", 0.92, 0.35, 0, 0.3], // un soir de printemps
  ["#2E3A78", "#B85A5A", "#F28A4A", "#FF8A4A", [-0.3, 0.16, -0.94], 2.0, "#D89090", "#5A3E50", 0.82, 0.55, 0.15, 0.6], // rouge
  ["#9AA4AC", "#B8C0C4", "#D0D4D4", "#E4E8E8", [-0.3, 0.8, -0.4], 0.9, "#D0D8DC", "#989C9E", 1.05, 0.2, 0, 0], // le brouillard
  ["#1E2A54", "#465C94", "#A8B4D4", "#C8D4FF", [0.35, 0.7, -0.5], 0.95, "#8CA0D4", "#5A6484", 0.86, 0.8, 0.3, 0], // la neige, la nuit
  ["#4A86C0", "#F0C89A", "#FFE4B0", "#FFCE80", [-0.55, 0.3, -0.78], 2.1, "#F6DCB8", "#9A8068", 0.88, 0.4, 0, 0.5], // l'été
  ["#4E5E86", "#9A92AC", "#E0B8A4", "#FFC09A", [-0.45, 0.24, -0.85], 1.4, "#BCB8CC", "#6E6A76", 0.88, 0.6, 0.05, 0.35], // ce soir, sept ans après
];
const eclSoir = (q: S): Eclairage => ({ ...PLAT, ciel: { ...PLAT.ciel, zen: q[0], mil: q[1], hor: q[2], solC: q[3], sol: q[4], nuages: q[9], nuit: q[10], halo: q[11] }, envI: 0.36, hemi: [q[6], q[7], q[8]], soleil: { dir: [q[4][0], Math.max(0.42, q[4][1]), q[4][2]], c: q[3], i: q[5], ombre: 0.5 }, appoint: [mc(q[6], "#FFFFFF", 0.5), 0.2] });
const ECL = SOIRS.map(eclSoir);
/** Brume de chaque soir : [couleur, début, fin]. */
const BRUMES: Array<[string, number, number]> = SOIRS.map((q, i) => (i === 8 ? [q[2], 8, 46] : i === 5 || i === 9 ? [q[2], 22, 110] : i === 3 ? [q[2], 30, 150] : [q[2], 60, 280]));
export function brumeSoir(d: Donnees, T: number): [string, number, number] { const { i, k } = soir(d, T); return melange(BRUMES[Math.max(0, i - 1)], BRUMES[i], i ? k : 1); }
/** Neige de chaque soir (0..1), en fondu. */
const NEIGE = [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
const neigeSoir = (d: Donnees, T: number): number => { const { i, k } = soir(d, T); return mel(NEIGE[Math.max(0, i - 1)], NEIGE[i], i ? k : 1); };
const THE = melange(ECL[0], PLAT, 0.45);
// La nuit de la fête : bleu profond, puis le ciel rosit derrière la ville (+z), jusqu'à la lumière de la place (« Alors madame Perle… »).
const NUIT0: Eclairage = { ...HEURE.lampions, ciel: { ...HEURE.lampions.ciel, zen: "#141F50", mil: "#33488A", hor: "#8A84B8", sol: [0.2, 0.1, 0.96], solC: "#E8A0A8", halo: 0.22, nuit: 0.85, nuages: 0.35 }, envI: 0.32, hemi: ["#8C9CE0", "#54486A", 0.74], soleil: { dir: [-0.5, 0.75, -0.42], c: "#B4C4FF", i: 1.35, ombre: 0.55 }, appoint: ["#E0DCFF", 0.22] };
const NUIT1: Eclairage = { ...NUIT0, ciel: { ...NUIT0.ciel, zen: "#34488C", mil: "#A890C0", hor: "#F6BFB4", solC: "#FFB890", nuit: 0.5, halo: 0.3 }, envI: 0.36, hemi: ["#B0AEE6", "#6A5A74", 0.8], soleil: { dir: [-0.34, 0.66, -0.55], c: "#D8CCFF", i: 1.35, ombre: 0.5 }, appoint: ["#FFE4D8", 0.24] };
const devantCabane: Lampe[] = [la([CABANE[0] - 0.4, CABANE[1] + 2.5, Z_CAB_AV - 2.6], "#FFC46A", 9, 13), la([CABANE[0] + 3.4, CABANE[1] + 2.2, Z_CAB_AV - 5.6], "#AFC0FF", 6, 14)];
const lueurRocher: Lampe[] = [la([-41.0, 5.4, -8.6], "#C8D0FF", 9, 14), la([-47.6, 4.6, -7.4], "#A8C4F4", 5, 12)];
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T) as Seg, k = K(d);
  if (s === "ECH-1") return ENTREE;
  if (s === "SOIR-1") { const q = soir(d, T); return melange(ECL[Math.max(0, q.i - 1)], ECL[q.i], q.i ? q.k : 1); }
  if (s.startsWith("THE")) return THE;
  if (s.startsWith("NEI") || s.startsWith("MAI")) return HIVER;
  if (!nuit(s)) return s === "DET-3" ? melange(PLAT, ECL[3], 0.55 * k01(T, deb(d, s), deb(d, s) + 3.6)) : PLAT;
  const e = melange(NUIT0, NUIT1, 0.1 + 0.9 * k01(T, k.tourne - 4, k.bisou)), haut = s === "BAS-1" || s === "CRI-1" || s.startsWith("PAP-1") || s === "PAP-2" || s === "PAS-1" || s === "PAS-2" || s === "PAS-4";
  if (s === "BAS-1") return { ...e, envI: 0.42, lampes: [la([4.2, CABANE[1] + 3.0, 62.6], "#FFC87A", 13, 12), la([5.2, CABANE[1] + 1.2, 59.4], "#FFD8A8", 6, 9), la([-41.5, 6.5, -7.6], "#DCE4FF", 22, 16)] };
  if (haut) return { ...e, lampes: devantCabane };
  if (s === "PAS-3" || s === "RET-1") return { ...e, lampes: [la([-3, 8.2, 20.4], "#9FC4F0", 9, 16), la([-6.5, 6.6, 26.4], "#FFC47A", 9, 15), la([3.5, 6.6, 26.4], "#FFC47A", 8, 15)] };
  if (ouDe(s) === "rive") return { ...e, soleil: { dir: [-0.3, 0.7, -0.6], c: "#FFE0D8", i: 1.5, ombre: 0.5 }, lampes: [la([-34.5, 4.2, -0.6], "#FFD8C0", 7, 12), la([-28.4, 4.0, 0.2], "#D8D0FF", 5, 11), la([-31.5, 5.4, 8.6], "#FFB070", 6, 10)] };
  if (s === "VU") { const u = k01(T, k.vu, k.vu + 0.3); return { ...e, lampes: [la([-41.2, 5.6, 0.6], "#FFC24A", mel(4, 13, u), 11), la([-46.5, 4.6, -1.6], "#A8B8F4", 4, 9)] }; }
  if (s === "TOURNE") { const u = k01(T, k.et - 0.2, k.et + 0.6); return { ...e, lampes: [...lueurRocher, la([-45.6, 5.6, -2.2], "#FFC24A", 7 * u, 9)] }; }
  return { ...e, lampes: lueurRocher };
}

// ------------------------------------------------------------------ La mer
/** Amplitude de la houle, plan par plan : plate le matin, douce les soirs, vivante quand il la déteste, tranquille quand elle entoure le rocher. */
function merA(d: Donnees, T: number, s: Seg): Mer {
  if (nuit(s)) { const k = K(d); return mer(T, { gels: [[-9, k.retombent]], doux: 0.7, amp: mel(1.0, 0.32, k01(T, k.retombent, k.retombent + 1.6)), cx: ouDe(s) === "rive" ? -31 : s === "PAS-3" || s === "RET-1" ? -4 : -44 }); }
  const p = s.slice(0, 3); return mer(T, { amp: p === "MAT" ? 0.05 : p === "VIL" ? 0.07 : p === "SOI" ? 0.62 : s === "DET-1" ? 0.8 : s === "DET-3" ? 0.16 : 0.42, cx: p === "MAT" || p === "VIL" ? -11 : s === "DET-1" ? -36 : -44 });
}
/** Montée du niveau de l'eau (u) : la vaguelette du matin, l'eau autour du rocher, l'eau qui vient toucher les pieds de papa et qui repart. */
function niveau(d: Donnees, T: number, s: Seg): number {
  const k = K(d), a = deb(d, s);
  if (s === "MAT-2") return 0.155 * k01(T, a + 0.05, a + 0.75) * (1 - k01(T, a + 1.35, a + 2.5));
  if (s === "DET-3") return 0.56 * lisse(borne((T - a) / 4.0));
  if (s === "RET-2") return mel(0.02, 0.262, k01(T, k.touche - 0.75, k.pieds + 0.25)) - 0.24 * k01(T, k.repart - 0.22, k.repart + 1.15);
  if (s === "RET-1") return 0.18 * Math.sin(PI * k01(T, k.retombent + 0.7, k.retombent + 3.0));
  return 0;
}
const monter = (G: Grille, dy: number): Grille => (dy === 0 ? G : { ...G, f: (u, v) => { const q = G.f(u, v); return { ...q, p: [q.p[0], q.p[1] + dy, q.p[2]] as V3 }; } });
/** Les deux grandes vagues arrêtées : celle du large, derrière le rocher ; celle de la promenade. */
const LARGE = { x: -86, z: -17, l: 66, h: 8.5, bouts: 0.75, g: 1.3 }, FETE = { x: 26, z: 11.5, l: 96, h: 13.5, g: 0 }, FETE_LOIN = { x: 36, z: 11.5, l: 74, h: 13.5, g: 0 };
export const retombe = (d: Donnees, T: number): number => k01(T, K(d).retombent - 0.05, K(d).retombent + 1.9);
function eaux(d: Donnees, T: number, ou: string): Eau[] {
  const s = H.seg(d, T) as Seg; if (ou === "entree") return [];
  const M = merA(d, T, s), n = niveau(d, T, s), E = [eau("mer", monter(surface(M, { zMax: s === "DET-3" ? 16 : 7 }), n), nuit(s) ? { ech: 0.5 } : {})];
  if (ou === "fige") {
    const q = retombe(d, T), pres = s === "BAS-1" || s.startsWith("PAP-1") || s === "PAP-2" || s === "PAS-3" || s === "PAS-4" || s === "PAS-1" || s === "CRI-1" || s === "RET-1", o = { leve: mel(1, 0.02, q), boucle: 1 - lisse(q * 1.3), T: M.tm };
    if (q < 0.985) { E.push(eau("lame", lame({ ...(pres ? FETE : FETE_LOIN), ...o }), { ech: 0.5, opac: 0.93, ordre: 14 })); if (!(s === "PAS-3" || s === "RET-1")) E.push(eau("large", lame({ ...LARGE, ...o }), { ech: 0.5, opac: 0.94, ordre: 13 })); }
  }
  return E;
}

// ------------------------------------------------------------------ Ce qui bouge
/** Le bord mousseux de l'eau sur le sable (pente 0,05), entre deux abscisses. */
function ecume(L: ListeO, T: number, n: number, x0: number, x1: number, k: number): void {
  if (k < 0.03) return; const z0 = n / 0.05;
  for (let x = x0, i = 0; x < x1; x += 0.34, i++) { const z = z0 + 0.22 * Math.sin(x * 0.9 + 1.3 * Math.sin(x * 0.4)) + 0.08 * Math.sin(x * 2.7 + T * 0.8), e = (0.5 + 0.5 * alea(i * 3)) * k; bx(L, [x, ySable(z) + 0.035, z], [0.4, 0.035, 0.16 * e + 0.05], "#F6FCFC", "neige", [0, 0.3 * Math.sin(x * 1.3), 0], null, undefined, false); if (i % 2) sp(L, [x + 0.1, ySable(z) + 0.04, z - 0.18 - 0.3 * alea(i)], [0.18 * e, 0.05, 0.16 * e], "#EAF8F8", "neige"); }
}
/** Le thermos, le panier, les deux tasses, sur la dalle. */
function surDalle(L: ListeO, T: number, cam: V3, o: { bleue?: boolean; jaune?: boolean; fumeB?: number; fumeJ?: number; th?: boolean }): void {
  osier(L, PANIER); if (o.th !== false) thermos(L, tr(null, [-43.0, Y_AS + 0.31, -2.5]));
  if (o.bleue !== false) tasse3(L, PLACE_ELLE, 0, T, cam, o.fumeB ?? 0); if (o.jaune !== false) tasse3(L, PLACE_LUI, 1, T, cam, o.fumeJ ?? 0);
}
const VOLS: Array<[number, number, number, number]> = [[-13, 8, -14, 0], [-20, 11, -4, 2.1], [-9, 6.5, -20, 4.2], [-24, 9.5, -12, 1.2]];
function mouettes(L: ListeO, T: number, c: V3, n: number, dec = 0): void { VOLS.slice(0, n).forEach(([x, y, z, g]) => mouette(L, [c[0] + x + 5 * Math.sin(T * 0.4 + g + dec), c[1] + y + 0.8 * Math.sin(T * 0.8 + g), c[2] + z + 4 * Math.cos(T * 0.4 + g + dec)], T * 0.4 + g + dec + PI / 2, T, 0.95, g)); }
/** La lampe de papa, la fenêtre de la cabane. */
function feux(L: ListeO, cam: V3, s: Seg, A: ReturnType<typeof jeu>): void {
  const w: V3 = [CABANE[0] - 0.85, CABANE[1] + 1.98, Z_CAB_AV + 0.3]; bx(L, w, [1.35, 1.1, 0.04], "#FFCF70", "lum", undefined, null, 0.95, false);
  const loin = Math.hypot(cam[0] - w[0], cam[2] - w[2]) > 40; halo(L, [w[0], w[1], Z_CAB_AV - 0.3], cam, loin ? 2.6 : 1.7, loin ? 0.4 : 0.3); if (ouDe(s) === "rive") return; // au bord de l'eau, il l'a posée là-haut
  const p = A.find((a) => a.id === "pere7"); if (p && s !== "PAS-2") { const h = pt(paume(p.sq as never, "d"), [0, 0, 0.06]), m: V3 = [h[0], h[1] - 0.34, h[2]], la0 = Math.hypot(cam[0] - m[0], cam[2] - m[2]) > 30; if (la0) { sp(L, m, [0.74, 0.74, 0.74], "#FFC23A", "lum", undefined, null, 1.9); halo(L, m, cam, 4.4, 0.62); } else halo(L, m, cam, 0.95, 0.5); }
}
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T) as Seg, k = K(d), a0 = deb(d, s), v = ou as Ou, p = s.slice(0, 3), A = jeu(d, T), C = cam.pos;
  if (v === "entree") { // l'écharpe à sa patère, tant qu'elle ne l'a pas prise ; la poussière dans le jour gris
    const t0 = k.pris + 0.08; if (T < t0) { const b = 0.06 * k01(T, t0 - 0.25, t0) * Math.sin(T * 14); for (let i = 0; i < 6; i++) for (const c of [-1, 1]) bx(L, [-0.15 + c * (0.1 + 0.02 * i) + b * i * 0.3, 2.34 - 0.21 * i - 0.05, -2.17 + 0.02 * c], [0.22, 0.23, 0.08], i === 4 ? "#F4ECD8" : "#C2452F", "laine", [0, 0, c * 0.05], null, undefined, false); bx(L, [-0.15, 2.4, -2.14], [0.34, 0.14, 0.14], "#C2452F", "laine", undefined, null, undefined, false); }
    poussiere(L, T, { c: [-0.4, 1.9, -0.9], s: [4, 2.6, 2.6] }, 26, "#EAF0F4", 0.8); return L;
  }
  if (p === "MAT" || p === "VIL") {
    rame(L); traces(L); mouettes(L, T, [-12, 0, 0], 2);
    if (p === "MAT") { const u = T - a0; if (s === "MAT-3") crabe(L, [-7.5 - 0.26 * u, ySable(2.5) + 0.02, 2.5], 0.15, T); if (s === "MAT-2") ecume(L, T, niveau(d, T, s), -19, -7, 1); for (let i = 0; i < 9; i++) { const z = 9.8 - 0.8 * i; if (z > 3.0) bx(L, [-13.4 + (i % 2 ? 0.13 : -0.13), ySable(z) + 0.02, z], [0.14, 0.02, 0.24], "#B89A68", "sans", undefined, null, undefined, false); } }
    if (p === "VIL") { passants(L, s === "VIL-1" ? DERRIERE : DERRIERE.filter((q) => q.p[0] > -14), T, { visage: true }); const M = reposAiguilles(d, T); if (M) deuxAiguilles(L, M); }
    return L;
  }
  if (v === "jour" || v === "neige") marques(L, MARQUES, s === "SOIR-1" ? nbMarques(d, T) : s === "ECH-2" ? 0 : 7);
  if (s === "ECH-2") { mouettes(L, T, [-44, 0, 0], 2); return L; }
  if (s === "SOIR-1") {
    const q = soir(d, T), n = neigeSoir(d, T); osier(L, PANIER); thermos(L, tr(null, [-45.35, Y_AS + 0.31, -2.35]));
    mouettes(L, T, [-44, 0, 0], 4, q.x * 1.1); if (n > 0.02) { neige(L, T, { c: [-43, 5, -2], s: [16, 9, 13] }, Math.round(230 * n)); for (const [x, y, z, l, w] of [[-44, Y_PL, 0.2, 3.7, 1.9], [-42.7, Y_AS, -2.5, 0.7, 2.1], [-45.1, Y_AS, -2.0, 0.6, 1.2], [-46.08, 4.35, -1.2, 1.0, 2.2], [-41.2, 1.12, -4.8, 1.3, 1.5], [-40.7, 0.86, -2.7, 1.2, 1.3], [-41.2, 1.24, -0.6, 1.3, 1.6], [-44, Y_PL, -5.35, 3.6, 0.8]] as const) bx(L, [x, y + 0.045 * n, z], [l, 0.09 * n, w], "#F2F6FC", "neige", undefined, null, undefined, false); const m = qui(A, "mere"); for (const c of [-1, 1]) sp(L, [c * 0.42, 1.0, 0], [0.5 * n, 0.16 * n, 0.5 * n], "#F6FAFF", "neige", undefined, m.sq.torse); }
    return L;
  }
  if (p === "THE") {
    const h = leThe(d, T); osier(L, PANIER); mouettes(L, T, [-44, 0, 0], 2); thermos(L, tr(null, h.th.p, [0, 0, -h.th.rx]), h.verseB + h.verseJ < 0.02 && T < k.verse - 0.1 || s === "THE-1" || T > k.verse + 1.5);
    const dansPanier = s === "THE-1" && T < k.deux - 0.06; if (!dansPanier) { tasse3(L, h.bleue, 0, T, C, 0); if (h.jaune) tasse3(L, h.jaune, 1, T, C, 0); }
    const bec: V3 = [h.th.p[0] + 0.44 * Math.sin(h.th.rx), h.th.p[1] + 0.44 * Math.cos(h.th.rx), h.th.p[2]]; filet(L, bec, [PLACE_ELLE[0], Y_AS + 0.24, PLACE_ELLE[2]], h.verseB); filet(L, bec, [PLACE_LUI[0], Y_AS + 0.24, PLACE_LUI[2]], h.verseJ);
    const V = (q: V3, f: number) => { if (f > 0.02) vapeur(L, [q[0], q[1] + 0.3, q[2]], T, C, { n: 6, h: 0.95, r: 0.25, force: 0.62 * f }); }; V(PLACE_ELLE, h.fume[0]); V(PLACE_LUI, h.fume[1]);
    return L;
  }
  if (v === "neige") { neige(L, T, { c: [-43.5, 5, -3], s: [18, 10, 14] }, 300); surDalle(L, T, C, { fumeB: 0.5 }); for (const q of [PLACE_LUI]) sp(L, [q[0], q[1] + 0.27, q[2]], [0.22, 0.08, 0.22], "#F6FAFF", "neige"); mouettes(L, T, [-44, 0, 0], 1); return L; }
  if (s === "DET-1") { const q = caillou(d, T); if (q.vole) bx(L, q.p, [0.17, 0.14, 0.17], "#4A4C56", "beton", [T * 9, T * 7, 0], null, undefined, false); gouttes(L, T, q.plouf, q.eau, { n: 34, v: 4.2, dir: [0, 1.1, 0], c: "#D8F0F2", e: 0.14, sol: 0 }); const u = T - q.plouf; if (u > 0 && u < 1.4) for (let i = 0; i < 22; i++) { const a = (i / 22) * 2 * PI, r = 0.3 + 1.5 * u; bx(L, [q.eau[0] + r * Math.cos(a), 0.14, q.eau[2] + r * Math.sin(a)], [0.34, 0.03, 0.1 * (1 - u / 1.4) + 0.02], "#F2FBFC", "neige", [0, -a + PI / 2, 0], null, undefined, false); } mouettes(L, T, [-30, 0, 6], 2); return L; }
  if (s === "DET-2") { surDalle(L, T, C, { th: false }); echarpePliee(L, [PLACE_LUI[0] + 0.12, Y_AS + 0.01, PLACE_LUI[2] + 0.6], 0.25); mouettes(L, T, [-44, 0, 0], 2); return L; }
  if (s === "DET-3") { surDalle(L, T, C, {}); const n = niveau(d, T, s); ecume(L, T, n, -58, -26, 0.9); mouettes(L, T, [-40, 0, 4], 3); return L; }
  // ---------------------------------------------------------------- chapitre 6
  lampions(L, T, 1); const M = merA(d, T, s), ch = Math.max(0, T - k.retombent), rocher = ["BAS-2", "BAS-3", "CRI-2", "CRI-3", "CRI-4", "PAP-3", "TAS-1", "TOURNE", "VU"].includes(s);
  feux(L, C, s, A);
  if (v === "rive") { ecume(L, T, niveau(d, T, s), -42, -21, 1); mouettes(L, T, [-31, 2, 14], 2); passants(L, SPECT_LOIN.filter((q) => q.p[0] < -14), T, { visage: false, lampion: 0.9 }); if (s === "BIS-1" || s === "ECH-4") poussiere(L, T, { c: [-31.2, 2.2, 3], s: [6, 3.4, 4] }, 30, LAMPE); return L; }
  if (rocher) {
    const Q = liste(); suspendues(Q, M, { c: [-50, 4.2, -9.5], s: [17, 6.5, 10] }, { n: 130, e: 0.2, cam: C, sol: 0, g: 11 }); suspendues(Q, M, { c: [-39, 3.6, -7.5], s: [9, 5, 8] }, { n: 44, e: 0.15, cam: C, sol: 0, g: 700 });
    // aucune goutte entre la caméra et le visage de maman (la caméra tourne autour d'elle à moins de 7 u)
    Q.b = Q.b.filter((b) => { const e = b.m.elements, r = Math.hypot(e[12] - M_DEBOUT[0], e[14] - M_DEBOUT[2]); return r > 10.8 || ((r > 7.4 || r < 2.7) && Math.abs(e[13] - 4.1) > 0.85) || (r <= 7.4 && e[13] > 5.6); }); fondre(L, Q);
    const casse = T >= k.tombe + 0.06; marques(L, MARQUES, 7); osier(L, PANIER); thermos(L, tr(null, [-45.35, Y_AS + 0.31, -2.35])); tasse3(L, PLACE_LUI, 1, T, C, 0);
    if (casse && s !== "VU") { const m = entreMains(qui(jeu(d, k.tombe + 0.03), "mere").sq as never), q = chuteTasse(d, T, m); if (q.vole) tasse3(L, [0, -0.13, 0], 0, T, C, 0, tr(null, [q.p[0], q.p[1] + 0.13, q.p[2]], q.r)); else { morceaux(L, CASSE, q.u); theSuspendu(L, CASSE, q.u); } if (q.vole) for (let i = 0; i < 5; i++) sp(L, [q.p[0] + 0.06 * Math.sin(i * 2), q.p[1] + 0.34 + 0.13 * i * borne((T - k.tombe) * 1.6), q.p[2] + 0.06 * Math.cos(i * 3)], [0.05, 0.08, 0.05], "#9A5A30", "lisse"); }
    return L;
  }
  if (s === "PAS-3" || s === "RET-1") { passants(L, SPECT_LOIN, T, { visage: true, lampion: 1 }); suspendues(L, M, { c: [-4, 8.5, 17.5], s: [30, 9, 9] }, { n: 150, e: 0.22, cam: C, sol: s === "RET-1" ? 0.9 : 0, chute: ch, g: 40 }); if (s === "RET-1") { const q = T - k.retombent - 0.9; if (q > 0) for (let i = 0; i < 40; i++) sp(L, [-24 + 1.2 * i, 0.5 + 0.35 * Math.sin(i * 1.7) * Math.exp(-q), 12 - 3.5 * Math.min(1, q) + 1.6 * alea(i)], [1.3, 0.3 * Math.exp(-q * 0.7), 0.8], "#F4FCFC", "neige"); } return L; }
  passants(L, SPECT_LOIN, T, { visage: false, lampion: 1 }); suspendues(L, M, { c: [-14, 13, 14], s: [44, 8, 14] }, { n: 90, e: 0.5, cam: C, sol: 0, g: 300 });
  if (s === "PAS-2") { const q = deb(d, "PAS-2"); void q; } void corps; void cy; void lisse; return L;
}
/** Les deux caisses de madame Perle. */
function mobile(d: Donnees, T: number, _ou: string): ListeO {
  const L = liste(), s = H.seg(d, T); if (!s.startsWith("VIL")) return L;
  const caisse = (p: V3, l: number, h: number, c: string) => { bx(L, [p[0], p[1] + h / 2 - 0.02, p[2]], [l, h, 0.62], c, "bois", undefined, null, undefined, "caisse"); for (const y of [0.2, 0.75]) bx(L, [p[0], p[1] + h * y, p[2] - 0.32], [l + 0.03, 0.09, 0.03], "#8A5A36", "bois", undefined, null, undefined, false); };
  caisse(CAISSE_P, 1.0, H_P, "#C89A5E"); caisse(CAISSE_A, 0.78, H_A, "#B8864A"); return L;
}
export const LIEU: LieuLM = {
  id: "rochers",
  ou: (d, T) => ouDe(H.seg(d, T) as Seg),
  acteurs: jeu,
  fixe,
  mobile,
  effets,
  lumiere: (d, T) => eclairage(d, T),
  eaux,
  champs: (ou) => ({ sable: ou === "jour" || ou === "fige" || ou === "rive", dune: ou === "fige" || ou === "rive" }),
};
