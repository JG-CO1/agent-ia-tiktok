/**
 * Lieu « ponton » : le chapitre 2 entier (papa, le bateau jaune, le bisou, les trois coups de lampe, le dimanche) et la nuit de la tempête (chapitre 3, mots 0 à 58).
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; le bateau : `barque.ts` ; les deux gestes qui reviennent dans le film (bisou, enfant porté) : `gestes.ts` ;
 * qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { impacts, pluie, poussiere } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { hMer } from "../../../plage/monde";
import { HEURE, LAMPE, TETES_REVERBERES, Y_PROM, eau, echarpePliee, halo, lampePoche, lampeTempete, ou as corps, surface, type LieuLM } from "../../commun";
import type { Donnees } from "../../temps";
import { mouette, voilier } from "../promenade/objets";
import { FOND, barque, dans, rames } from "./barque";
import { H, K, deb, ouDe, type Seg } from "./coupe";
import { COQUES, FEN, PLACE_J, PX, XE, YC, YD, ZB, ZM, ZV, battants, fixe } from "./decor";
import { LAMPE_POSEE, P_LAMPE, Z_FILET, autresA, barqueA, comptes, fatigue, jeu, lampePapa, lampePetit, lampeSurTablette, merA, qui, yFilet } from "./jeu";
import { echarpeVole, filet, mouettePosee, pot } from "./objets";
import { texBuee, texTrainee } from "./toile";

// ------------------------------------------------------------------ Lumières : l'or du souvenir, puis le noir bleu
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const OR: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [-0.3, 0.2, -0.93], zen: "#6E94CC", mil: "#F4C896", hor: "#FFE2AC" } };
const MATIN: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [0.5, 0.3, 0.8], zen: "#6EA0D4", mil: "#D8DCD0", hor: "#FFE8C0", disque: 0 }, hemi: ["#FFEACC", "#C09A78", 0.9], soleil: { dir: [0.5, 0.62, 0.2], c: "#FFD9A0", i: 2.3, ombre: 0.62 } };
const AVANT: Eclairage = { ...HEURE.bleue, ciel: { ...HEURE.bleue.ciel, zen: "#24407E", mil: "#5E7CBC", hor: "#F2BCA2", sol: [0.55, 0.05, -0.83], solC: "#FFB48A", halo: 0.4, nuit: 0.5, nuages: 0.5 }, envI: 0.4, hemi: ["#9AB0E4", "#5E5A74", 0.82], soleil: { dir: [0.3, 0.6, -0.5], c: "#B8C4F4", i: 1.05, ombre: 0.45 }, appoint: ["#FFE4D4", 0.22] };
const ROSE: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, sol: [0.5, 0.14, -0.85], zen: "#5E80C4", mil: "#F2B4B0", hor: "#FFDCB8" }, soleil: { dir: [0.45, 0.42, -0.6], c: "#FFC0A0", i: 1.9, ombre: 0.55 } };
const NUIT: Eclairage = { ...HEURE.lampions, ciel: { ...HEURE.lampions.ciel, zen: "#0C1640", mil: "#22366E", hor: "#5A6AA4", solC: "#A8B8F0", nuit: 1, nuages: 0.25, halo: 0.15 }, envI: 0.28, hemi: ["#6E84CC", "#3E4260", 0.62], soleil: { dir: [0.35, 0.75, -0.45], c: "#9CB0F4", i: 0.95, ombre: 0.55 }, appoint: ["#C8D4FF", 0.18] };
const DIMANCHE: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, zen: "#4E96D0", mil: "#A8D0E4", hor: "#FFEFCC", sol: [-0.4, 0.5, -0.76], disque: 0, halo: 0.35, nuages: 0.4 }, envI: 0.46, hemi: ["#E8F2F4", "#D8B890", 0.95], soleil: { dir: [-0.4, 0.68, -0.5], c: "#FFE6B4", i: 2.4, ombre: 0.62 } };
const LOURD: Eclairage = { ...HEURE.gris, ciel: { ...HEURE.gris.ciel, zen: "#363E50", mil: "#5E625F", hor: "#CDBE86", nuages: 1, sol: [-0.2, 0.08, -0.97], solC: "#F4DC90", halo: 0.35 }, envI: 0.36, hemi: ["#A8AEB0", "#6E6A5E", 0.8], soleil: { dir: [-0.25, 0.35, -0.8], c: "#F0D89A", i: 1.3, ombre: 0.45 }, appoint: ["#F0E8D4", 0.2] };
const NOIR: Eclairage = { ...HEURE.nuitNoire, ciel: { ...HEURE.nuitNoire.ciel, zen: "#0A1024", mil: "#16223E", hor: "#2A3A58", nuages: 1, nuit: 0 }, envI: 0.26, hemi: ["#5A70A4", "#262A3C", 0.56], soleil: { dir: [0.35, 0.8, -0.4], c: "#8CA4E4", i: 0.8, ombre: 0.5 }, appoint: ["#BCCBF4", 0.17] };
const CHAMBRE_ETE: Eclairage = { ...NUIT, envI: 0.3, hemi: ["#8A94CC", "#6A5248", 0.66], lampes: [la([FEN.x + 1.6, YC + 2.4, 33.6], "#FFC27A", 7, 9)] };
/** L'éclair, rare et doux : un grand (« Rien. »), un lointain à la seconde fois, un au large pendant que les bateaux rentrent. Jamais plus de deux pulsations par seconde. */
export function eclair(d: Donnees, T: number): number {
  const k = K(d), p = (t0: number, f: number, tau: number) => (T < t0 ? 0 : f * lisse((T - t0) / 0.09) * Math.exp(-Math.max(0, T - t0 - 0.09) / tau));
  const v = Math.max(p(k.rien1 - 0.02, 0.72, 0.42), p(k.rien2 + 0.05, 0.3, 0.3), p(deb(d, "TEM-3") + 0.85, 0.34, 0.34)); return Math.round(v * 20) / 20;
}
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), k = K(d), p = s.slice(0, 3), a0 = deb(d, s);
  if (s === "PAP-5" || s === "PAP-6") return MATIN;
  if (s === "PAP-4") return { ...DIMANCHE };
  if (s === "PAP-7" || s === "PAP-8" || s === "BIS-1" || s === "FIN-2") return AVANT;
  if (s === "PAP-9" || s === "PAP-10" || s === "BIS-2") return ROSE;
  if (p === "PAP" || p === "DEM" || p === "FIN" || s === "BIS-3") return s.startsWith("DEM") || p === "FIN" ? { ...OR, ciel: { ...OR.ciel, zen: "#5E78B8", mil: "#F0A878", hor: "#FFD08A", sol: [-0.12, 0.1, -0.99] }, soleil: { ...OR.soleil, dir: [-0.25, 0.4, -0.7], c: "#FFB46A" } } : OR;
  if (p === "SOI" || p === "LAM") {
    if (s === "SOI-5") { const on = lampePetit(d, T), l = pt(corpsPaume(d, T, "petit"), [0, 0, 0.4]); return { ...CHAMBRE_ETE, lampes: [CHAMBRE_ETE.lampes![0], la(l, LAMPE, 5 * on, 7)] }; }
    if (s === "SOI-1") return { ...NUIT, lampes: [la([FEN.x + 0.3, YC + 2.7, 32.2], "#FFC27A", 9, 9), la([FEN.x + 0.2, FEN.y0 + 1.1, 28.6], "#FFD09A", 2.6, 6)] };
    if (p === "LAM") return { ...NUIT, lampes: [la([P_LAMPE[0], YD + 0.62, P_LAMPE[2] - 0.12], LAMPE, 7.5 + 0.5 * Math.sin(T * 9), 9), la([P_LAMPE[0], YD + 1.0, P_LAMPE[2] - 1.5], "#FFB45A", 3.6, 7)] };
    const B = barqueA(d, T, s); if (!B) return NUIT;
    const c = s === "SOI-4" ? 0.8 : lampePapa(d, T), l: V3 = s === "SOI-4" ? dans(B.M, [0, 1.75, 2.75]) : dans(B.M, [1.12, 2.0, -1.3]);
    return { ...NUIT, lampes: [la(l, LAMPE, 10 * c, 14), la(dans(B.M, [0, 2.0, -2.6]), "#B8C4F4", s === "SOI-2" || s === "SOI-3" ? 4 : 0, 9), la([FEN.x, FEN.y0 + 1, 28.4], LAMPE, s === "SOI-6" ? 14 * lampePetit(d, T) : 0, 16)] };
  }
  if (p === "DIM") return s === "DIM-5" ? { ...OR, ciel: { ...DIMANCHE.ciel }, hemi: DIMANCHE.hemi } : DIMANCHE;
  // ---- la tempête
  const e = eclair(d, T), N = (o: Partial<Eclairage> = {}): Eclairage => ({ ...NOIR, ...o, ciel: { ...NOIR.ciel, eclair: 0.62 * e }, hemi: [NOIR.hemi[0], NOIR.hemi[1], NOIR.hemi[2] * (1 + 1.5 * e)], soleil: { ...NOIR.soleil, i: NOIR.soleil.i * (1 + 2.4 * e) }, envI: NOIR.envI + 0.16 * e });
  if (s === "TEM-1") { const m = k01(T, a0 + 0.3, a0 + 2.6); return { ...LOURD, hemi: [LOURD.hemi[0], LOURD.hemi[1], mel(0.86, 0.6, m)], soleil: { ...LOURD.soleil, i: mel(1.5, 0.6, m) } }; }
  if (s === "TEM-2") { const m = k01(T, a0 + 0.1, a0 + 2.2); return { ...LOURD, envI: mel(0.32, 0.12, m), hemi: ["#8E9AA8", "#4A4A4E", mel(0.64, 0.4, m)], soleil: { ...LOURD.soleil, i: mel(0.8, 0.08, m) } }; }
  if (s === "TEM-3") { const L = autresA(d, T, s).slice(0, 3).map((b) => la(dans(b.M, [0, 2.0, 1.6]), "#FFD9A0", 5, 9)); return N({ lampes: L }); }
  if (s === "TEM-5") return N({ lampes: [la([PLACE_J[0] + 0.5, 3.6, PLACE_J[1] + 0.2], "#A8C0F4", 9, 11), la([XE + 1.1, 3.0, -18.3], "#FFD9A0", 5, 7), la([PX - 1, 4.2, -14], "#9CB4F0", 7, 12)] });
  if (s === "TEM-8") return N({ lampes: [la([FEN.x + 0.2, FEN.y0 + 1, 28.6], LAMPE, 12 * lampePetit(d, T), 14)] });
  const l = pt(corpsPaume(d, T, "petit"), [0, 0, s === "TEM-10" ? 0.3 : 0.25]), on = lampePetit(d, T);
  const nuit = s === "TEM-9" ? 0.7 + 0.5 * Math.sin((T - a0) * 2.4) : s === "TEM-10" ? 0.75 + 1.1 * k01(T, k.eteigne - 0.1, k.eteigne + 1.1) : 0.9; void fatigue;
  if (s === "TEM-4" || s === "TEM-9") return N({ lampes: [la([FEN.x + 0.3, YC + 2.6, 32.0], "#8AA4E4", 5 * nuit, 8), la([FEN.x + 0.1, FEN.y0 + 0.8, 28.4], s === "TEM-4" ? "#B8CCF4" : LAMPE, s === "TEM-4" ? 2.6 : 5 * on, 6), la([l[0], l[1], l[2] + 0.2], LAMPE, 3.2 * on, 5)] });
  return N({ hemi: ["#6A80B4", "#34384A", (s === "TEM-10" ? 0.62 + 0.3 * k01(T, k.eteigne, k.eteigne + 1.2) : 0.62) * (1 + 1.3 * e)], lampes: [la([FEN.x + (s === "TEM-7" ? 1.6 : 0.2), YC + 2.5, 32.6], "#7A94D8", 4.5 * nuit, 8), la(s === "TEM-10" ? [l[0] - 0.1, l[1] + 0.35, l[2] - 0.35] : [l[0], l[1] + 0.1, l[2] + 0.15], LAMPE, (s === "TEM-10" ? 6 : 5) * on, 7)] });
}
const corpsPaume = (d: Donnees, T: number, id: string) => { const a = qui(jeu(d, T), id), m = corps(a, "mainD"); return tr(null, m, [0, a.ry, 0]); };

// ------------------------------------------------------------------ Ce qui bouge
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), B = barqueA(d, T, s);
  if (B) { barque(L, B.M, { oeil: B.oeil }); if (B.rames !== "non") rames(L, B.M, B.ph, { rentre: B.rentre }); else if (s !== "PAP-5" && s !== "PAP-6") for (const x of [-0.42, -0.2]) tube(L, dans(B.M, [x, 0.72, -2.3]), dans(B.M, [x - 0.1, 0.74, 1.9]), 0.075, "#C8925A", "bois"); }
  if (s === "PAP-5" || s === "PAP-6") for (const z of [4.4, 7.2]) cy(L, [-20.5, 0.05 * z + 0.12, z], [0.26, 2.7, 0.26], "#8E6A46", "bois", [0, 0, PI / 2], null, undefined, false);
  for (const a of autresA(d, T, s)) { barque(L, a.M, { ...COQUES[a.i], mat: s !== "SOI-6", charge: !a.nage || a.i === 3 }); if (a.nage) rames(L, a.M, a.ph); }
  if (ou !== "mer") battants(L, s === "TEM-7" ? 1 : s.startsWith("TEM") ? 0 : s === "SOI-1" ? k01(T, deb(d, s) + 0.75, deb(d, s) + 1.35) : 1);
  return L;
}
/** Où en sont les mouettes que maman fait fuir : posées sur le plat-bord et l'étrave, elles partent l'une après l'autre ; la dernière met une aile sur sa tête. */
const PERCHOIRS: Array<[V3, number, V3]> = [[[-0.3, 1.02, -2.72], 0.5, [-0.35, 0.7, -0.9]], [[-0.66, 1.0, 2.1], -0.3, [-0.55, 0.62, 0.95]], [[0.66, 1.0, 2.1], 0.3, [0.7, 0.75, 0.8]], [[0, 1.36, 2.82], 0, [0, 1, 1]]];
function mouettes(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const B = barqueA(d, T, s)!, k = K(d), D = [k.tellement + 0.05, k.faux - 0.05, k.mouettes - 0.1, 1e9], ry = Math.atan2(B.M.elements[8], B.M.elements[10]);
  if (s === "DIM-4") return;
  PERCHOIRS.forEach(([q, a, vers], i) => {
    const p = dans(B.M, q), t = T - D[i];
    if (t < 0) mouettePosee(L, p, ry + a, T, { e: 0.78, g: i * 2, cou: 0.5 + 0.5 * Math.sin(T * 4.6), aile: i === 3 ? k01(T, k.allaient - 0.35, k.allaient + 0.05) : 0 });
    else { const v = 1.4 * t + 2.2 * t * t; mouette(L, [p[0] - vers[0] * v, p[1] + 0.3 * k01(t, 0, 0.2) + vers[1] * v, p[2] - vers[2] * v], ry + Math.atan2(vers[0], vers[2]) * k01(t, 0, 0.25), T * 1.6, 0.8, i); }
  });
}
/** Le couvercle : des rouleaux de nuages noirs qui descendent du zénith jusqu'à l'horizon ; il ne reste qu'une fente, puis plus rien. `k` 0..1. */
function couvercle(L: ListeO, T: number, k: number): void {
  const bas = mel(0.62, 0.035, k);
  for (let r = 0; r < 8; r++) { const e = bas + r * 0.135 + 0.02 * Math.sin(T * 0.5 + r); if (e > 1.45) continue; const R = 185 - 9 * r, n = 17; for (let i = 0; i < n; i++) { const a = PI + (i / (n - 1) - 0.5) * 3.0 + (r % 2) * 0.08 + 0.02 * Math.sin(T * 0.4 + i), y = R * Math.sin(e) + 5 * Math.sin(i * 2.3 + r) + 9, q = R * Math.cos(e), t = 34 + 16 * alea(i * 3 + r * 17); sp(L, [PX + q * Math.sin(a), y, -20 + q * Math.cos(a)], [t * 1.5, t * 0.46 + 5, t], ["#2A3040", "#343B4C", "#222838"][(i + r) % 3], "sans", [0, a, 0.1 * Math.sin(i)]); } }
}
/** Traînée de lumière sur l'eau, entre une lampe et la caméra. */
function reflet(L: ListeO, p: V3, cam: V3, k: number, l = 9, w = 2.2, y = 0.26): void { if (k < 0.03) return; const a = Math.atan2(cam[0] - p[0], cam[2] - p[2]), c: V3 = [p[0] + Math.sin(a) * l * 0.5, y, p[2] + Math.cos(a) * l * 0.5]; pq(L, c, [w, l], texTrainee(), { r: [-PI / 2, 0, a], additif: true, alpha: true, brut: Math.round(20 * k * 1.5) / 20 }); }
const VOL: Array<[number, number, number, number]> = [[-8, 8.5, -20, 0], [10, 10.5, -26, 2.1], [-16, 11, -12, 4.2], [4, 9, -36, 1.2], [18, 12, -8, 3.4]];
const envol = (L: ListeO, T: number, n = 4, dx = 0, dz = 0, dy = 0): void => VOL.slice(0, n).forEach(([x, y, z, g]) => mouette(L, [PX + dx + x + 6 * Math.sin(T * 0.4 + g), y + dy + 0.8 * Math.sin(T * 0.8 + g), dz + z + 5 * Math.cos(T * 0.4 + g)], T * 0.4 + g + PI / 2, T, 0.95, g));
/** Gouttes qui tombent des pelles levées, et rond d'écume quand elles entrent dans l'eau. */
function eclabousse(L: ListeO, d: Donnees, T: number, M: Parameters<typeof dans>[0], ph: number, g: number): void {
  const m = Math.max(0, Math.sin(ph)), t = liste(), r = rames(t, M, ph); void t;
  r.bouts.forEach((b, j) => { if (m > 0.25) for (let i = 0; i < 9; i++) { const u = (T * 2.6 + i / 9 + j * 0.4) % 1; sp(L, [b[0] + (alea(i + g) - 0.5) * 0.9, 0.12 + 0.55 * m * 4 * u * (1 - u) * alea(i * 3 + 1), b[2] + (alea(i * 5 + g) - 0.5) * 0.9], [0.09, 0.09, 0.09], "#F4FAFF", "lisse"); } else for (let i = 0; i < 3; i++) { const u = (T * 2.2 + i / 3) % 1; sp(L, [b[0], b[1] - 0.1 - (b[1] - 0.05) * u * u, b[2]], [0.05, 0.09, 0.05], "#DCEFFA", "lisse"); } }); void d;
}
/** Le sillage : deux moustaches d'écume à l'avant. */
function sillage(L: ListeO, M: Parameters<typeof dans>[0], T: number, m: ReturnType<typeof merA>): void { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = (i + ((T * 1.7) % 1)) / 9, p = dans(M, [s * (0.35 + 2.0 * u), 0, 2.3 - 5.2 * u]); sp(L, [p[0], hMer(p[0], p[2], m).h + 0.03, p[2]], [0.36 * (1 - u) + 0.08, 0.06, 0.36 * (1 - u) + 0.08], "#F4FAFF", "sans"); } }

function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), p = s.slice(0, 3), k = K(d), a0 = deb(d, s), B = barqueA(d, T, s), m = merA(d, T, s);
  if (B && B.rames === "nage") { eclabousse(L, d, T, B.M, B.ph, 3); sillage(L, B.M, T, m); }
  if (ou === "chambre" || s === "SOI-1") { if (lampeSurTablette(d, T, s)) lampePoche(L, tr(null, LAMPE_POSEE, [0, -PI / 2 - 0.3, 0]), 0); }
  if (p === "PAP" || p === "FIN" || p === "BIS") {
    if (s === "PAP-3") { const y = yFilet(d, T); filet(L, [PX - 0.76, YD + 1.08 + 0.12 * Math.sin((T - a0) * 9), ZB - 0.2], [PX - 0.8, y, Z_FILET - 0.1], T); for (let i = 0; i < 34; i++) { const u = (T * 1.9 + alea(i)) % 1; sp(L, [PX - 0.8 + 0.8 * (alea(i * 3) - 0.5), Math.max(0.05, y - 0.35 - 4 * u * u), Z_FILET - 0.1 + 0.8 * (alea(i * 7) - 0.5)], [0.05, 0.1, 0.05], "#DCEFFA", "lisse"); } }
    if (s === "PAP-5" || s === "PAP-6") { const q: V3 = s === "PAP-5" ? [-18.6, 0.44, 8.7] : [-19.9, 0.5, 9.95]; pot(L, q, "#1C2A44"); pot(L, [q[0] + 0.42, q[1], q[2] + 0.28], "#FFFDF4"); mouettePosee(L, [-21.9, 1.62, 4.2], PI + 0.3, T, { e: 0.8, cou: 0.3 }); envol(L, T, 3, 4, 10, 1); }
    else if (s === "BIS-1" || s === "BIS-2" || s === "BIS-3") { const i = s === "BIS-1" ? 0 : s === "BIS-2" ? 1 : 2; mouettePosee(L, [XE + 0.12, YD + 0.62 + 0.1, -23.8], PI, T, { e: 0.8, cou: 0.5, g: i }); if (i) envol(L, T + 9 * i, 3, 6, 4, -1.5); }
    else if (s !== "PAP-7" && s !== "FIN-2") envol(L, T, s === "PAP-1" || s === "PAP-2" ? 5 : 3, s === "PAP-2" ? 2 : 0, s === "PAP-1" ? 8 : 0);
    if (s === "PAP-7" || s === "FIN-2") { envol(L, T, 2, 2, -14, -1); voilier(L, [-58, 0.1, -96], T); }
    if (s === "FIN-2") { const v = 0.5 + 0.5 * Math.sin(T * 2.1); echarpePliee(L, ECHARPE_OUBLIEE, 0.5); echarpeVole(L, [ECHARPE_OUBLIEE[0] + 0.36, YD + 0.07, ECHARPE_OUBLIEE[2] - 0.1], [0.55, 0.12 + 0.18 * v, -0.25], T * 0.45, 0.62, 5); }
    if (s === "PAP-1" || s === "PAP-2") poussiere(L, T, { c: [PX, YD + 1.8, -18], s: [8, 3.4, 14] }, 26, "#FFE8B8");
    return L;
  }
  if (p === "SOI" || p === "LAM") {
    TETES_REVERBERES.filter((q) => q[0] < 20).forEach((q) => { if (ou === "terre" && s !== "SOI-6") halo(L, q, cam.pos, 1.0, 0.24); sp(L, q, [0.34, 0.4, 0.34], "#FFE0A8", "lum", undefined, null, s === "SOI-6" ? 0.55 : 1.0); });
    const c = s === "SOI-4" ? 0.8 : lampePapa(d, T);
    if (B && p === "SOI" && s !== "SOI-1") {
      const l = s === "SOI-4" ? dans(B.M, [0, 1.95, 2.72]) : (() => { const q = corps(qui(jeu(d, T), "pere"), "mainD"); return s === "SOI-5" ? dans(B.M, [1.12, 1.95, -0.9]) : [q[0], q[1] - 0.33, q[2]] as V3; })();
      const loin = Math.hypot(cam.pos[0] - l[0], cam.pos[2] - l[2]);
      if (s === "SOI-4") { tube(L, dans(B.M, [0, 1.1, 2.78]), dans(B.M, [0, 2.5, 2.72]), 0.07, "#8A5A36", "bois"); lampeTempete(L, tr(null, dans(B.M, [0, 2.42, 2.95]), [0.1 * Math.sin(T * 2.3), 0, 0.12 * Math.sin(T * 1.9)]), c); halo(L, dans(B.M, [0, 2.1, 2.95]), cam.pos, 1.5, 0.5 * c); }
      else { halo(L, l, cam.pos, s === "SOI-6" ? 2.1 : loin > 25 ? 1.9 : 1.6, (s === "SOI-6" ? 0.6 : 0.7) * c); if (s === "SOI-6") { sp(L, l, [0.55, 0.55, 0.55], LAMPE, "lum", undefined, null, 0.4 + 2.6 * c); halo(L, l, cam.pos, 0.9, 0.8 * c); } }
      reflet(L, l, cam.pos, (s === "SOI-6" ? 0.8 : 0.6) * c, Math.min(20, loin * 0.55), s === "SOI-6" ? 3.2 : 2.0);
    }
    if (s === "SOI-1") { halo(L, [FEN.x, FEN.y0 + 1, ZM - 0.5], cam.pos, 2.6, 0.16); papillons(L, T, [FEN.x + 0.5, FEN.y0 + 1.4, 29.0]); }
    if (s === "SOI-5") { const on = lampePetit(d, T), q = pt(corpsPaume(d, T, "petit"), [0, 0, 0.5]); halo(L, q, cam.pos, 0.7, 0.55 * on); faisceau(L, q, 6, on * 0.2, cam.pos); const b = fen(T, a0 + 0.9, a0 + 1.0, a0 + 1.2, a0 + 1.4); void b; }
    if (s === "SOI-6") { const on = lampePetit(d, T), q: V3 = [FEN.x + 0.1, FEN.y0 + 0.9, ZM - 0.25]; bx(L, [FEN.x, FEN.y0 + 0.98, ZM + 0.1], [2.1, 1.8, 0.05], LAMPE, "lum", undefined, null, 0.18 + 2.0 * on, false); halo(L, q, cam.pos, 3.6, 1.0 * on); halo(L, q, cam.pos, 1.4, 0.9 * on); }
    if (p === "LAM") { const q: V3 = [P_LAMPE[0], YD + 0.66, P_LAMPE[2]]; lampeTempete(L, tr(null, q), 1); halo(L, [q[0], q[1] - 0.33, q[2]], cam.pos, 1.25, 0.4 + 0.03 * Math.sin(T * 11)); papillons(L, T, [q[0], q[1] + 0.2, q[2]]); reflet(L, [PX, 0, ZB - 1.5], cam.pos, 0.35, 3.5, 2.2); }
    return L;
  }
  if (p === "DIM") {
    if (s === "DIM-1") { envol(L, T, 5, 2, -4); mouettePosee(L, [XE + 0.12, YD + 0.62 + 0.1, -23.8], PI, T, { e: 0.8 }); voilier(L, [-50, 0.1, -60], T, "#C2452F"); return L; }
    if (s === "DIM-5") { envol(L, T, 4, 8, 18); mouettePosee(L, [RANG_MOUETTE[0], RANG_MOUETTE[1], RANG_MOUETTE[2]], PI, T, { e: 0.85, g: 1 }); return L; }
    mouettes(L, d, T, s); voilier(L, [-46, 0.1, -92], T); voilier(L, [20, 0.1, -110], T, "#C2452F"); envol(L, T, 2, 26, -26, 2); return L;
  }
  if (p === "DEM") { envol(L, T, 4, 2, -8, -1); poussiere(L, T, { c: [PX, YD + 1.4, ZB - 1], s: [7, 3, 6] }, 20, "#FFE0A8"); return L; }
  // ---- la tempête
  const pl = (c: V3, z: V3, n: number, v = 0.32) => pluie(L, T, { c, s: z }, n, "#9AB4D8", v, 15);
  if (s === "TEM-1") { couvercle(L, T, 0.32 * k01(T, a0, a0 + 2.6)); for (let i = 0; i < 6; i++) { const u = T - a0, x = -9 + i * 3.6; mouette(L, [PX + x + 1.2 * Math.sin(u + i), 6.5 + 1.6 * alea(i * 3) + 0.4 * u, -34 + 9.5 * u + 4 * alea(i)], 0.1, T * 1.5, 1.0, i * 1.3); } pl([PX, 5, -22], [22, 10, 18], Math.round(90 * k01(T, a0 + 1.2, a0 + 2.4))); return L; }
  if (s === "TEM-2") { couvercle(L, T, mel(0.3, 1, k01(T, a0 - 0.2, a0 + 2.15))); pl([PX, 5.5, -26], [30, 12, 18], 150 + Math.round(170 * k01(T, a0, a0 + 2)), 0.36); return L; }
  if (s === "TEM-3") { couvercle(L, T, 1); pl([PX - 1, 5, -26], [34, 11, 26], 420, 0.4); impacts(L, T, { c: [PX, YD + 0.02, -21], s: [3.2, 0, 6] }, 34); for (const b of autresA(d, T, s)) { const l = dans(b.M, [0, 2.3, 1.05]); lampeTempete(L, tr(null, [l[0], l[1] + 0.33, l[2]], [0.2 * Math.sin(T * 3 + b.i), 0, 0.25 * Math.sin(T * 2.6 + b.i)]), 0.8); halo(L, l, cam.pos, 1.5, 0.5); reflet(L, l, cam.pos, 0.35, 7, 1.7, 0.6); eclabousse(L, d, T, b.M, b.ph, b.i * 7); sillage(L, b.M, T, m); } return L; }
  if (s === "TEM-5") {
    pl([PX + 2, 4.5, -19], [16, 9, 13], 380, 0.36); impacts(L, T, { c: [PX, YD + 0.02, -18.5], s: [3.2, 0, 11] }, 60); couvercle(L, T, 1);
    // les deux amarres du jaune, détachées : l'une pend dans l'eau, l'autre traîne sur les planches
    const w = hMer(PLACE_J[0], PLACE_J[1], m).h; tube(L, [XE + 0.12, YD + 0.3, -23.8], [XE + 0.42 + 0.1 * Math.sin(T * 2), w - 0.1, -23.4], 0.07, "#D8C49A", "laine"); for (let i = 0; i < 9; i++) { const u = i / 9, q = (v: number): V3 => [XE + 0.1 - 1.3 * v, YD + 0.05 + 0.4 * (1 - v) ** 5, -16 - 1.6 * v + 0.3 * Math.sin(v * 9)]; tube(L, q(u), q(u + 1 / 9), 0.07, "#D8C49A", "laine"); }
    tube(L, [XE + 0.12, YD + 0.3, -16], [XE + 0.5 + 0.12 * Math.sin(T * 2.2 + 1), w - 0.1, -16.6], 0.07, "#D8C49A", "laine");
    sp(L, [PLACE_J[0] + 0.25 + 0.25 * Math.sin(T), w + 0.14, PLACE_J[1] + 0.6], [0.6, 0.6, 0.6], "#F2C21E", "lisse"); return L; // sa bouée jaune, seule
  }
  if (s === "TEM-8") { pl([-24, 7, 14], [30, 15, 20], 460, 0.4); couvercle(L, T, 1); embruns(L, T); const on = lampePetit(d, T), q: V3 = [FEN.x + 0.1, FEN.y0 + 0.9, ZM - 0.4]; halo(L, q, cam.pos, 3.0, 0.9 * on); halo(L, q, cam.pos, 1.1, 0.9 * on); }
  else pl([FEN.x, 7, 28.1], [12, 7, 2.6], 160, 0.2);
  if (s === "TEM-7") { couvercle(L, T, 1); embruns(L, T); }
  const on = lampePetit(d, T), n = comptes(d, T, s);
  if (s !== "TEM-7") for (const r of [0, PI]) pq(L, [FEN.x, FEN.y0 + FEN.h / 2, ZV + (r ? -0.055 : 0.055)], [FEN.l - 0.1, FEN.h - 0.12], texBuee(n, !!r), { r: [0, r, 0], alpha: true, rug: 0.5 });
  if (on > 0.03 && s !== "TEM-8") { const q = pt(corpsPaume(d, T, "petit"), [0, 0, 0.42]); halo(L, q, cam.pos, s === "TEM-10" ? 0.6 : 0.85, 0.6 * on); if (s === "TEM-7") faisceau(L, [q[0], q[1], ZV - 0.1], 11, 0.24 * on, cam.pos); }
  if (s === "TEM-9" || s === "TEM-4") for (let i = 0; i < 22; i++) { const x = FEN.x + (alea(i * 3) - 0.5) * 2.1, u = (T * (0.16 + 0.3 * alea(i)) + alea(i * 7)) % 1; sp(L, [x + 0.02 * Math.sin(u * 20), FEN.y0 + FEN.h * (0.95 - 0.9 * u), ZV - 0.075], [0.035, 0.06, 0.02], "#CFE0F4", "lisse"); } // gouttes sur la vitre
  return L;
}
/** Où l'écharpe reste, à la fin du chapitre 2. */
export const ECHARPE_OUBLIEE: V3 = [PX + 0.55, YD, ZB + 1.35];
const RANG_MOUETTE: V3 = [-23.9, 0.15, 3.1];
/** Paquets de mer qui se brisent sur le bout du ponton et sur les rochers. */
function embruns(L: ListeO, T: number): void { for (const [x, z, g, h] of [[PX, ZB - 0.6, 0, 3.4], [PX - 6, -9, 1.3, 2.6], [-41, -15, 0.7, 5.2], [-46, -16, 2.0, 5.8], [PX + 9, -4, 2.4, 2.4]]) { const per = 2.3, n = Math.floor((T + g) / per), t = (T + g) - n * per; for (let i = 0; i < 46; i++) { const v = 0.5 + 0.7 * alea(i * 3 + n * 7), y = h * v * 1.9 * t - 4.6 * t * t; if (y < -0.2) continue; const e = 0.12 + 0.26 * alea(i * 11); sp(L, [x + (alea(i * 5 + n) - 0.5) * 5 * (0.4 + t), 0.3 + y, z + 1.4 * t + (alea(i * 9) - 0.5) * 1.2], [e, e, e], "#DCE8F4", "sans"); } } }
/** Le faisceau de la lampe de poche : des disques additifs de plus en plus larges, vers la mer. */
function faisceau(L: ListeO, p: V3, l: number, k: number, cam: V3): void { if (k < 0.02) return; for (let i = 1; i < 9; i++) { const u = i / 9; halo(L, [p[0], p[1] - 0.05 * l * u, p[2] - l * u * u], cam, 0.22 + 1.5 * u * u, k * (1 - u)); } }
/** Deux papillons de nuit autour d'une lumière. */
function papillons(L: ListeO, T: number, p: V3): void { for (let i = 0; i < 3; i++) { const a = T * (2.1 + 0.5 * i) + i * 2.1, q: V3 = [p[0] + (0.42 + 0.14 * i) * Math.cos(a), p[1] + 0.16 * Math.sin(a * 1.7 + i), p[2] + 0.34 * Math.sin(a)], w = 0.9 * Math.sin(T * 24 + i); for (const s of [-1, 1]) bx(L, [q[0] + s * 0.035, q[1], q[2]], [0.07, 0.01, 0.06], "#F4E8C8", "papier", [0, -a, s * w], null, undefined, false); } }

export const LIEU: LieuLM = {
  id: "ponton",
  ou: (d, T) => ouDe(H.seg(d, T)),
  acteurs: jeu,
  fixe,
  mobile,
  effets,
  lumiere: (d, T) => eclairage(d, T),
  eaux: (d, T) => [eau("mer", surface(merA(d, T, H.seg(d, T))))],
  champs: () => ({ sable: true }),
};
void borne; void FOND;
