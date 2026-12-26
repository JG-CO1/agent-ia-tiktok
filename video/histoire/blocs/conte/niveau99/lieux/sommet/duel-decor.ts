/**
 * NIVEAU 99 (version 2) — LE GRAND COMBAT : la mer de nuages qui se troue puis s'ouvre en deux, la tour et sa flèche, la rue d'en bas, le vent, les images d'impact, les deux chiffres. PUR, fonctions de T.
 *  fixeDuel(ou)     ce qui ne bouge pas : « ciel » (la tour), « rue »          mobileDuel(…)  ce qui pèse et bouge : la flèche, les vitres
 *  effetsDuel(…)    ce qui se voit sans peser                                  silhouettes(…) une image d'impact
 */
import { nuance } from "../../../atelier/decors";
import { bx, cy, fondre, liste, sp, type ListeO } from "../../../atelier/dessin";
import { paume, type ActeurM } from "../../../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { add, anneau, aspire, entre, etoile, gravats, lignes, lueurPoing, nor, rayons, repere, sillons, silhouette, sub, trainee, tunnel } from "../../combat";
import { FACE, bille, chiffre, eclat, lueur, ou, perso, tourLoin, type Cam3, type Donnees } from "../../commun";
import { facadesFixes, rue } from "../rue/decor";
import { TOUR, au } from "../rue/geo";
import { plantee } from "../rue/jeu";
import { CHOCS, D, FACE_A_FACE, L_FL, PIED_FL, U, W_FL, ZENITH, coupsF, duel, enDuel, flash, fleche, main99, n99F, ninoF, ouDuel, seul, surFleche } from "./duel";
import { bouffee } from "../bako/objets";

const PIERRE = "#8C9CBE", FONCE = "#7285AC", CREUX = "#46547E";
type L3 = ListeO["b"][number];

// ------------------------------------------------------------------ La mer de nuages
/** Les trous ronds : un par choc. [x, z, instant, rayon] */
const TROUS = new WeakMap<object, Array<[number, number, number, number]>>();
export function trous(d: Donnees): Array<[number, number, number, number]> {
  let q = TROUS.get(d); if (!q) { const t = D(d); TROUS.set(d, (q = [[-1, 0, t.perce - 0.05, 7], [0.6, -2, t.c1, 17], [-9, -34, t.c2, 17], [27, -44, t.c3, 19], [-27, -14, t.c4, 15], [3, 12, t.c5, 13], [30, 8, t.main, 16], [9, 2, t.pied, 12], [-6, -24, t.c8, 27], [16, -10, t.plouf + 0.25, 15]])); } return q;
}
const front = (d: Donnees, T: number): number => { const u = T - D(d).onde; return u <= 0 ? 0 : 26 * u + 95 * u * u; };
/** Où va un nuage : écarté par chaque trou, puis rejeté de chaque côté de la coupure. Rend aussi 0..1 = combien il a été poussé (il monte et s'éclaire). */
function pousse(d: Donnees, T: number, x: number, z: number): [number, number, number] {
  let e = 0; for (const [cx, cz, t, r] of trous(d)) { if (T <= t) continue; const u = T - t, R = r * (1 - Math.exp(-3.4 * u)) * (1 - lisse((u - 3.5) / 8.5)); if (R < 0.05) continue; const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 0.01; if (l > 3.2 * R) continue; const n = R + l * (1 - R / (3.2 * R + 0.001)) , k = n / l; x = cx + dx * k; z = cz + dz * k; e = Math.max(e, (1 - (l / (3.2 * R))) * Math.exp(-0.8 * u)); }
  const F = front(d, T); if (F > 0) { const s = 6 - x; if (s > 0 && s < F) { const v = (F - s) / 60, W = (9 + 0.075 * s) * (1 - Math.exp(-1.7 * v)), dz = z - FACE_A_FACE[2], a = Math.abs(dz), M = 3.4 * W; if (a < M) { z = FACE_A_FACE[2] + (dz < 0 ? -1 : 1) * (W + a * (1 - W / M)); e = Math.max(e, (1 - a / M) * Math.exp(-0.7 * v)); } } }
  return [x, z, e];
}
/** Très loin dessous, la ville : des toits, des rues, quelques fenêtres. */
let VILLE: ListeO | null = null;
function ville(): ListeO {
  if (VILLE) return VILLE; const L = liste();
  for (let x = -13; x <= 13; x++) for (let z = -13; z <= 11; z++) { if ((x + 40) % 4 === 0 || (z + 40) % 5 === 0) continue; const i = x * 41 + z * 7 + 900, h = 3 + 6 * alea(i) + (alea(i * 3) > 0.94 ? 9 : 0), p: V3 = [x * 9.5 + 1.6 * alea(i * 5), -72 + h / 2, z * 9.5 - 20 + 1.6 * alea(i * 7)]; bx(L, p, [6.5 + 1.8 * alea(i * 9), h, 6.5 + 1.8 * alea(i * 11)], i % 3 ? "#A3A8D4" : "#B4B4DC", "sans", undefined, null, undefined, false); bx(L, [p[0], -72 + h + 0.5, p[2]], [7.6, 1.1, 7.6], i % 2 ? "#7F88BE" : "#8C80B4", "sans", undefined, null, undefined, false); if (i % 4 === 0) bx(L, [p[0] + 1, -72 + h * 0.6, p[2] + 4.2], [1.6, 1.8, 0.2], "#FFF3E6", "lum", undefined, null, 1.1, false); }
  return (VILLE = L);
}
const NB = 1000, RAYON = 520;
function mer(L: ListeO, d: Donnees, T: number): void {
  for (let i = 0; i < NB; i++) { const u = (i + 0.5) / NB, r = 2 + RAYON * u ** 1.25, a = i * 2.39996, gros = 8 + 5 * alea(i * 3) + 0.115 * r, [x, z, e] = pousse(d, T, r * Math.cos(a) + 0.9 * Math.sin(T * 0.12 + i), r * Math.sin(a) - 30), h = (4.4 + 2.6 * alea(i)) * (1 + 0.0022 * r); sp(L, [x, -h * 0.42 + 1.2 * alea(i * 5) + 3.2 * e, z], [gros, h * (1 + 0.5 * e), gros * 0.86], i % 3 ? "#FBE4E0" : "#E3CADF", "sans"); }
  fondre(L, ville());
  bx(L, [0, -72, 0], [1600, 1, 1600], "#8C92C6", "sans", undefined, null, undefined, false); // très loin dessous, la ville
}

// ------------------------------------------------------------------ La tour, vue d'en haut
const TC: V3 = [44, 0, -25], DEMI = 11.5;
function tour(L: ListeO): void {
  const B = (p: V3, s: V3, c = PIERRE, r?: V3) => bx(L, p, s, c, "pierre", r, null, undefined, "tour"), [x, , z] = TC, H = 21;
  B([x, H / 2 - 32, z], [2 * DEMI, H + 64, 2 * DEMI]); B([x, H - 0.4, z], [2 * DEMI + 2.2, 1.6, 2 * DEMI + 2.2], FONCE); B([x, 9.0, z], [2 * DEMI + 1.2, 0.9, 2 * DEMI + 1.2], FONCE);
  for (let i = 0; i < 6; i++) for (const s of [0, 1]) { const o = -DEMI + 2.1 + i * 3.85; B(s ? [x - DEMI - 0.2, H + 1.5, z + o] : [x + o, H + 1.5, z + DEMI + 0.2], [2.1, 2.4, 2.1], nuance(PIERRE, 0.96)); }
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1]]) fl(L, tr(null, [x + sx * (DEMI + 0.8), PIED_FL[1], z + sz * (DEMI + 0.8)]), false);
  for (const [i, o] of [-6, 0, 6].entries()) for (const y of [2.5, 14.4]) { bx(L, [x - DEMI - 0.06, y, z + o], [0.2, 4.4, 2.0], CREUX, "sans", undefined, null, undefined, false); bx(L, [x + o, y, z + DEMI + 0.06], [2.0, 4.4, 0.2], i === 1 ? "#C6D6F6" : CREUX, i === 1 ? "lum" : "sans", undefined, null, i === 1 ? 0.8 : undefined, false); B([x - DEMI - 0.2, y - 2.6, z + o], [0.8, 0.5, 2.8], FONCE); B([x + o, y - 2.6, z + DEMI + 0.2], [2.8, 0.5, 0.8], FONCE); }
  // le moignon de la flèche : la pierre arrachée
  for (let i = 0; i < 9; i++) B([PIED_FL[0] + 3.6 * (alea(i) - 0.5), 4.5 + 5.0 * alea(i * 3) ** 0.4 - 2, PIED_FL[2] + 3.6 * (alea(i * 5) - 0.5)], [2.2, 9.6 + 1.2 * alea(i * 7), 2.2], i % 2 ? PIERRE : nuance(PIERRE, 0.9), [0, alea(i), 0]);
}
/** Une flèche de pierre de 26 de long, dans son repère : y le long, x = la face où l'on court. */
function fl(L: ListeO, M: ReturnType<typeof tr>, casse: boolean): void {
  const B = (p: V3, s: V3, c = PIERRE, r?: V3) => bx(L, p, s, c, "pierre", r, M, undefined, casse ? "flèche" : "tour"), W = W_FL;
  for (let i = 0; i < 8; i++) B([0, 1.45 + 2.6 * i, 0], [W, 2.56, W], i % 2 ? PIERRE : nuance(PIERRE, 0.95)); for (const y of [2.8, 10.6, 18.4]) B([0, y, 0], [W + 0.5, 0.5, W + 0.5], FONCE);
  for (const y of [6.6, 14.4]) for (const s of [-1, 1]) { bx(L, [0, y, s * (W / 2 + 0.03)], [1.3, 4.0, 0.1], CREUX, "sans", undefined, M, undefined, false); B([0, y - 2.3, s * (W / 2 + 0.1)], [2.0, 0.35, 0.5], FONCE); }
  for (let i = 0; i < 4; i++) B([0, 21.6 + 1.15 * i, 0], [W - 1.1 * i - 0.2, 1.15, W - 1.1 * i - 0.2], i % 2 ? FONCE : nuance(FONCE, 1.1));
  if (casse) for (let i = 0; i < 9; i++) { const q = 1.0 + 1.1 * alea(i * 3); B([(alea(i) - 0.5) * 4, -0.1 - 0.4 * alea(i * 7), (alea(i * 5) - 0.5) * 4], [q, q * 1.2, q], i % 2 ? "#A9B6D2" : PIERRE, [alea(i), alea(i * 9), alea(i * 11)]); }
}

// ------------------------------------------------------------------ La rue, en bas : ils lèvent la tête
const LEVE: V3 = [0, -0.62, 0];
export function genedelaRue(d: Donnees, T: number): ActeurM[] {
  const t = D(d), haut = (g: number): V3 => [LEVE[0] + 0.25 * Math.sin(T * 0.7 + g), LEVE[1] + 0.03 * Math.sin(T * 1.7 + g), 0], secoue = t.eclair.reduce((a, x) => a + (T > x && T < x + 0.4 ? 1 - (T - x) / 0.4 : 0), 0), P = (i: number, main = false) => ({ bg: [0.02, 0.1, -0.2] as [number, number, number], bd: (main ? [-2.55, 0.35, -1.5] : [0.05, 0.12, -0.25]) as [number, number, number], jg: [0] as [number], jd: [0] as [number], tete: haut(i), torse: -0.06 - 0.05 * secoue, y: -0.05 * secoue });
  const R: Array<[number, number, number, number, number]> = [[1, -1.7, -8.6, 0.97, 0], [2, 1.9, -9.8, 1.02, 1], [5, 0.2, -12.4, 0.98, 0], [7, -2.9, -13.2, 1.0, 1], [8, 3.0, -14.0, 0.95, 0], [3, -0.9, -16.6, 1.03, 0], [10, 1.6, -18.0, 0.98, 1]];
  const A = R.map(([i, x, z, e, m]) => plantee(T, `r${i}`, i, au(x, z), PI + 0.25 * (alea(i) - 0.5), e, { face: { ...FACE.etonne }, tour: false, pose: P(i, !!m), n: 30 + 4 * i }));
  A.push(perso("boulanger", au(-0.75, -6.4), PI - 0.12, { ...P(20, true) }, FACE.etonne), perso("fils", au(0.95, -6.0), PI + 0.1, { ...P(21), bg: [-0.9, 0.2, -1.2] }, FACE.etonne), perso("voisine", au(1.85, -6.35), PI + 0.2, P(22), FACE.etonne)); return A;
}
/** Le plafond de nuages, vu d'en bas : chaque choc y ouvre un rond de lumière. */
const RONDS: Array<[number, number, number]> = [[-15, -92, 15], [14, -68, 13], [-3, -118, 19], [4, -50, 14]];
function plafond(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const t = D(d), Y = 66; bx(L, [0, Y + 40, -120], [900, 1, 900], "#FFD6C8", "lum", undefined, null, 1.0, false);
  for (let i = 0; i < 520; i++) { const a = i * 2.39996, r = 250 * Math.sqrt((i + 0.5) / 520); let x = r * Math.cos(a) + Math.sin(T * 0.1 + i), z = r * Math.sin(a) - 110, e = 0; RONDS.forEach(([cx, cz, R0], k) => { const u = T - t.eclair[k]; if (u <= 0) return; const R = R0 * (1 - Math.exp(-4.5 * u)), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 0.01; if (l > 3 * R) return; const n = (R + l * (2 / 3)) / l; x = cx + dx * n; z = cz + dz * n; e = Math.max(e, (1 - l / (3 * R)) * Math.exp(-1.2 * u)); }); const g = 21 + 9 * alea(i * 3); sp(L, [x, Y + 2 * alea(i * 5) - 2 * e, z], [g, 7 + 4 * alea(i), g * 0.9], e > 0.35 ? "#F3D8E0" : i % 3 ? "#8C97C6" : "#7C88BA", "sans"); }
  RONDS.forEach(([x, z, R], k) => { const u = T - t.eclair[k]; if (u <= 0) return; anneau(L, [x, Y - 6, z], [0, 1, 0], u, { r: R * 1.7, d: 1.0, e: 1.3, nb: 60 }); const f = u < 0.12 ? u / 0.12 : Math.exp(-(u - 0.12) * 1.8); lueur(L, [x, Y + 6, z], cam.pos, R * 1.7, 0.85 * f, "#FFE9DE"); for (let i = 0; i < 7; i++) { const b = i * 0.9, c: V3 = [x + R * 0.55 * Math.cos(b), Y / 2, z + R * 0.55 * Math.sin(b)]; if (f > 0.1) L.b.push({ m: repere(c, [0, 1, 0.02], [1, 0, 0], [Y, 0.5 + alea(i), 0.5]), c: "#FFEDE2", k: "lum", lum: Math.round(8 * 0.5 * f) / 8, nom: false } as L3); } });
}

/** 1 = rien ne cache le personnage ; 0 = ce nuage passerait entre la caméra et lui. */
const libre = (cam: Cam3, c: V3, p: V3, r: number): number => { const a = sub(c, cam.pos), b = sub(p, cam.pos), l = Math.hypot(...a) || 1, s = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / l; if (s > l + 1.5) return 1; const e = Math.sqrt(Math.max(0, b[0] ** 2 + b[1] ** 2 + b[2] ** 2 - s * s)); return s < 0 ? (Math.hypot(...b) < r + 1 ? 0 : 1) : k01(e, r + 0.6, r + 2.6); };

// ------------------------------------------------------------------ Assemblage
const MEMO = new Map<string, ListeO>(), garder = (n: string, f: (L: ListeO) => void): ListeO => { let L = MEMO.get(n); if (!L) { L = liste(); f(L); MEMO.set(n, L); } return L; };
export const fixeDuel = (o: string): ListeO => garder(o, (L) => { if (o === "ciel") tour(L); if (o === "rue") { fondre(L, rue(true)); fondre(L, facadesFixes(0.28, true)); } });
export function mobileDuel(L: ListeO, d: Donnees, T: number, o: string): void {
  const t = D(d); if (o === "ciel" && T < t.plouf + 1.2) { const f = fleche(d, T); fl(L, tr(null, f.base, [0, 0, f.a]), f.u > 0); }
  if (o === "rue") { const s = t.eclair.reduce((a, x) => a + (T > x - 0.02 && T < x + 0.55 ? 1 - (T - x) / 0.57 : 0), 0), j = (g: number) => 0.045 * s * Math.sin(T * 97 + g); for (const [i, x] of [-1.35, 0, 1.35].entries()) { const M = tr(null, [-5.86, 2.9, -7.6 + 2.5 * x], [0, PI / 2 + j(i) * 0.5, j(i + 4) * 0.4]); void M; } }
}
/** Les traces du premier coup restent sur le plancher de la chambre. */
export function traces(L: ListeO, d: Donnees, T: number): void { const t = D(d), k = T < t.coup1 ? 0 : borne((U(d, T) - t.coup1) / (t.arret1 - t.coup1)); if (k > 0) sillons(L, [-1.9, 0.02, -0.3], [-6.1, 0.02, 1.05], 1 - (1 - k) ** 2.6, 77, { ecart: 0.62 }); etoile(L, tr(null, [-5.4, 0.03, 1.0], [-PI / 2, 0, 0]), 1.7, k01(T, t.uc, t.uc + 0.07), 31, { n: 9, e: 0.09 }); etoile(L, tr(null, [-5.4, 0.035, 1.0], [-PI / 2, 0, 0]), 1.2, k01(T, t.bond, t.bond + 0.07), 47, { n: 7, e: 0.08 }); }

const eclats = (L: ListeO, p: V3, u: number, n: number, v: number, g: number): void => { const D0 = 0.42; if (u <= 0 || u >= D0) return; const k = u / D0; for (let i = 0; i < n; i++) { const a = alea(g + i * 3) * 2 * PI, z = 2 * alea(g + i * 5) - 1, q = Math.sqrt(1 - z * z), dir: V3 = [q * Math.cos(a), z, q * Math.sin(a)], r = v * (0.35 + 0.65 * alea(g + i * 7)) * (1 - (1 - k) ** 2.4) * 0.5 + 0.25, l = v * 0.24 * (1 - k) * (0.4 + alea(g + i * 11)); if (l > 0.03) L.b.push({ m: repere(add(p, dir, r), dir, Math.abs(z) > 0.9 ? [1, 0, 0] : [0, 1, 0], [l, 0.05, 0.05]), c: i % 3 ? "#F4F8FF" : "#9CCBFF", k: "lum", lum: 1.2, nom: false } as L3); } };
/** Un choc : l'onde face à la caméra, une seconde plus large, des éclats. */
function boum(L: ListeO, c: V3, axe: V3, u: number, f: number, cam: Cam3, g: number): void { if (u < -0.001 || u > 1.3) return; const a = nor(axe), l = Math.hypot(...sub(c, cam.pos)), k = Math.min(1, (0.07 * l) / f); anneau(L, c, a, u + 0.03, { r: 3.4 * f * k, d: 0.5, e: 0.16 * f * k }); anneau(L, c, a, u - 0.05, { r: 6.5 * f * k, d: 0.75, e: 0.12 * f * k, nb: 48 }); eclats(L, c, u + 0.03, 24, 5.5 * f, g); lueur(L, c, cam.pos, 3.2 * f, 0.8 * Math.exp(-u * 6)); }
/** Un nuage qui saute : des paquets de boules qui se touchent (jamais des ballons isolés), plus serrés en bas. */
const nuee = (L: ListeO, p: V3, u: number, n: number, r: number, h: number, g: number, D0 = 1.6): void => { const k = u / D0; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + alea(g + i), q = r * (0.25 + 0.75 * (1 - (1 - k) ** 2)) * (0.45 + 0.6 * alea(g + i * 3)), y = h * alea(g + i * 5) ** 2.2 * 4 * k * (1 - k) - 2.5 * k, s = (3.4 + 2.6 * alea(g + i * 7)) * (1 - k) ** 0.6; for (let b = 0; b < 4; b++) { const e = s * (b ? 0.45 + 0.35 * alea(g + i * 9 + b) : 1), w = b * 2.1 + i; sp(L, [p[0] + q * Math.cos(a) + (b ? 0.72 * s * Math.cos(w) : 0), p[1] + y + (b ? 0.3 * s * Math.sin(w * 1.7) : 0), p[2] + q * Math.sin(a) + (b ? 0.6 * s * Math.sin(w) : 0)], [e, e * 0.74, e], (i + b) % 3 ? "#FFEDE8" : "#EAD6E6", "sans"); } } };

export function effetsDuel(L: ListeO, d: Donnees, T0: number, cam: Cam3): void {
  const t = D(d), T = U(d, T0), j = duel(d, T0); if (!j) return; const o = ouDuel(d, T0), N = j.nino, G = j.grand, nn = (x: number) => ninoF(d, x), gg = (x: number) => n99F(d, x), cn: V3 = N ? pt(N.sq.torse, [0, 0.45, 0]) : [0, 0, 0], cg: V3 = G ? pt(G.sq.torse, [0, 0.45, 0]) : [0, 0, 0];
  if (o === "rue") { plafond(L, d, T, cam); tourLoin(L, TOUR, { haut: 1, cam: cam.pos, T, nuages: false }); for (const [i, x] of t.eclair.entries()) for (let q = 0; q < 6; q++) { const u = T - x - 0.05 * q; if (u > 0 && u < 0.9) for (const s of [-1, 1]) sp(L, [s * 6.15, 7.2 + 0.6 * alea(q) - 5 * u * u, -6 - 3.4 * q - 2 * alea(i + q)], [0.16 * (1 - u), 0.16 * (1 - u), 0.16 * (1 - u)], "#C9D2E6", "sans"); } return; }
  if (o === "chambre") {
    if (G && T < t.uc) lueur(L, ou(G, "poingG"), cam.pos, 0.8, 0.5, "#FFE27A"); // la bille, dans sa main fermée
    if (N && T > t.elan + 0.35 && T < t.coup1) { const k = k01(T, t.elan + 0.35, t.coup1 - 0.25), p = ou(N, "poingD"); aspire(L, p, T, k, { r: 4.6, n: 46, pierres: 26, c: [1.3, 0, 0.1] }); lueurPoing(L, p, T, 0.7 * k * (0.8 + 0.2 * Math.sin(T * 44)), 0.42); }
    const c1 = T - t.coup1; if (c1 > -0.001) { boum(L, [-0.95, 2.05, -0.35], [1, 0, 0], c1, 1.15, cam, 300); if (T < t.arret1) { trainee(L, (x) => (x > t.coup1 + 0.02 ? gg(x) : null), T0, { n: 3, dt: 0.04 }); lignes(L, add(cg, [2.4, 0, 0]), [-1, 0, 0.2], T, { n: 34, r0: 0.6, r: 2.0, l: 3.2, per: 10, v: 34, k: 1 - k01(c1, 0.5, 0.9) }); } for (let i = 0; i < 9; i++) { const ti = t.coup1 + 0.05 + 0.06 * i, k = 1 - (1 - borne((ti - t.coup1) / 1.0)) ** 2.8; bouffee(L, [mel(-1.9, -6.1, k), 0, mel(-0.3, 1.05, k)], T - ti, { n: 9, r: 1.1, duree: 0.9, g: 300 + i * 13 }); } gravats(L, [-2.6, 0.1, 0], c1, { n: 18, v: 2.6, dir: [-2.6, 3.4, 0.5], e: 0.2, g: 330, reste: 2 }); }
    if (T > t.court && T < t.uc) { trainee(L, (x) => (x > t.court ? nn(x) : null), T0, { n: 4, dt: 0.035 }); for (let i = 0; i < 5; i++) bouffee(L, [mel(-0.55, -4.9, i / 5), 0, mel(-0.1, 1, i / 5)], T - t.court - 0.1 * i, { n: 7, r: 0.8, duree: 0.6, g: 420 + i * 9 }); }
    const uc = T - t.uc; if (uc > -0.001) { boum(L, [-5.55, 3.5, 1.0], [0.3, 1, 0], uc, 1.2, cam, 500); bouffee(L, [-5.4, 0, 1.0], uc, { n: 26, r: 3.2, duree: 1.2, g: 520 }); gravats(L, [-5.4, 0.1, 1.0], uc, { n: 24, v: 3, dir: [0, 6.5, 0], e: 0.22, g: 540, reste: 2 }); }
    if (T > t.uc + 0.05 && G) { trainee(L, (x) => (x > t.uc + 0.05 ? gg(x) : null), T0, { n: 3, dt: 0.035 }); lignes(L, add(cg, [0, -2, 0]), [0, 1, 0], T, { n: 44, r0: 1.4, r: 3.4, l: 4.5, per: 18, v: 60, e: 0.045 }); }
    const b = T - t.bond; if (b > 0) { bouffee(L, [-5.4, 0, 1.0], b, { n: 24, r: 2.6, duree: 1.0, g: 620 }); anneau(L, [-5.4, 0.1, 1.0], [0, 1, 0], b, { r: 5, d: 0.5, e: 0.2 }); trainee(L, (x) => (x > t.bond + 0.05 ? nn(x) : null), T0, { n: 4, dt: 0.03 }); }
    boum(L, [-5.1, 31, 1.2], [0.2, 1, 0], T - t.coupM, 1.0, cam, 640);
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 3.5 + 26 * Math.sqrt(i / 90), g = 6 + 7 * alea(i * 3); if (cam.pos[1] > 6) sp(L, [-5.8 + r * Math.cos(a), 45 + 5 * alea(i * 5) - 0.02 * r, r * Math.sin(a) - 4], [g, 4.5 + 3 * alea(i), g * 0.8], i % 3 ? "#C9D3F0" : "#AEBBE2", "sans"); } // la couche de nuages, juste au-dessus
    return;
  }
  // ------------------------------------------------------------------ Le ciel
  mer(L, d, T);
  if (T < t.c1) { nuee(L, [-3.6, 0, 0], T - t.perce, 34, 11, 15, 700, 1.9); nuee(L, [4.4, 0, 1], T - t.perce - 0.3, 22, 7, 10, 740, 1.7); anneau(L, [-3.6, 2, 0], [0, 1, 0], T - t.perce, { r: 17, d: 1.0, e: 0.5, nb: 60 }); if (T < t.place + 0.1) { trainee(L, gg, T0, { n: 3, dt: 0.04 }); trainee(L, (x) => (x > t.perce + 0.2 ? nn(x) : null), T0, { n: 4, dt: 0.035 }); } }
  if (T > t.c1 - 0.14 && T < t.c5 - 0.1) { trainee(L, nn, T0, { n: 5, dt: 0.028 }); trainee(L, (x) => (x > t.c1 + 0.05 ? gg(x) : null), T0, { n: 3, dt: 0.032 }); }
  const X: Array<[number, V3, V3, number]> = [[t.c1, [0.6, 18, 0], [1, 0.1, 0.35], 2.0], [t.c2, [-3, 14.5, -16], [1, 0, 0.5], 2.3], [t.c3, [9, 19.5, -24], [1, 0.1, 0.5], 2.5], [t.c4, [1, 14.5, -8], [1, 0, 0.4], 2.0], [t.c5, [-0.05, 17, 0.42], [1, 0.1, 0.2], 1.1], [t.c6, [0.5, 16.15, 0.1], [1, 0.1, 0.1], 1.2], [t.pied, [8.3, 22.3, -3.7], [-0.8, 0.6, 0.3], 1.5], [t.c8, [-2.95, 16.1, -9.75], [-0.7, -0.75, 0.2], 1.9]];
  X.forEach(([ti, c, a, f], i) => { boum(L, c, a, T - ti, f, cam, 800 + i * 40); if (f > 1.7) nuee(L, [c[0], 1, c[2] - 2], T - ti - 0.12, 24, 15, 7, 900 + i * 37, 1.4); });
  if (T > t.c5 && T < t.lache) { const p: V3 = [-0.3, 17.0, 0.45], u = (T * 2.6) % 0.4; anneau(L, p, [1, 0.1, 0.3], u, { r: 1.9, d: 0.4, e: 0.05, nb: 24 }); for (let i = 0; i < 14; i++) { const g = Math.floor(T0 * 30) * 5 + i, a = alea(g) * 2 * PI, l = 0.3 + 0.8 * alea(g + 1), dir: V3 = [0.3 * (alea(g + 2) - 0.5), Math.cos(a), Math.sin(a)]; L.b.push({ m: repere(add(p, dir, 0.3 + l / 2), dir, [1, 0, 0], [l, 0.04, 0.04]), c: "#DCEBFF", k: "lum", lum: 1.2, nom: false } as L3); } }
  // sa main ouverte : cinq doigts immenses, qui tremblent
  const mo = main99(d, T0); if (G && mo > 0.05) { const M = paume(G.sq as Parameters<typeof paume>[0], "d", [0, 0, 0], [T < t.rue ? -1.05 : 0.15, 0, 0]), P = (p: V3, s: V3, r: V3) => bx(L, p, s, "#8C939E", "cuir", r, M, undefined, false); P([0, -0.06, -0.02], [0.4, 0.16, 0.24], [0, 0, 0]); for (let i = 0; i < 4; i++) { const x = -0.165 + 0.11 * i, l = [0.24, 0.29, 0.3, 0.25][i] * mo; P([x * 1.12, -0.12 - l / 2, 0.02], [0.092, l, 0.1], [-0.22 + 0.05 * i, 0, 0.09 * (i - 1.5)]); P([x * 1.24, -0.12 - l - 0.06 * mo, 0.075], [0.085, 0.17 * mo, 0.09], [-0.55, 0, 0.1 * (i - 1.5)]); } P([0.24, -0.1, 0.08], [0.1, 0.24 * mo, 0.11], [-0.3, 0, 0.75]); }
  // sa main s'arrête à dix centimètres : c'est le vent qui passe
  const m = T - t.main; if (m > -0.001 && m < 1.1) { lignes(L, [5.5, 16.9, 0.1], [1, 0, 0], T, { n: 40, r0: 1.0, r: 2.4, l: 3.2, per: 9, v: 30, k: 1 - k01(m, 0.25, 0.8) }); }
  if (T > t.c6 + 0.05 && T < t.rue) { trainee(L, (x) => (x > t.c6 ? gg(x) : null), T0, { n: 4, dt: 0.035 }); lignes(L, cg, [-1, 0, 0], T, { n: 30, r0: 1, r: 2.4, l: 4, per: 12, v: 46 }); }
  if (T > t.pied + 0.05 && T < t.brise + 0.7) { trainee(L, (x) => (x > t.pied + 0.02 ? gg(x) : null), T0, { n: 4, dt: 0.035 }); if (T < t.brise) lignes(L, cg, [0.95, -0.35, -0.3], T, { n: 34, r0: 1.1, r: 2.6, l: 4.5, per: 13, v: 52 }); }
  // la flèche : sa base éclate, il court dessus, elle plonge
  const q = T - t.brise; if (q > -0.001) { boum(L, [30, 12, -8.4], [1, 0.1, 0.3], q, 2.2, cam, 1200); gravats(L, [30, 11.5, -9.5], q, { n: 44, v: 8, dir: [4, 5, 3], e: 1.1, g: 1220, sol: -40, reste: 3.2, tons: [PIERRE, "#A9B6D2", FONCE] }); bouffee(L, [30, 11, -8], q, { n: 30, r: 6, duree: 1.8, g: 1260 }); for (let i = 0; i < 5; i++) bouffee(L, [30 - i, 9 - 2 * i, -7], q - 0.12 * i, { n: 8, r: 2.6, duree: 1.4, g: 1290 + i * 9 }); }
  if (T > t.pose - 0.02 && T < t.plouf) { const f = fleche(d, T0); if (T < t.pose + 0.6) { bouffee(L, surFleche(d, T0, 2.4), T - t.pose, { n: 14, r: 1.5, duree: 0.6, g: 1330 }); etoile(L, tr(null, add(surFleche(d, T0, 2.4), f.haut, 0.02), [-PI / 2, 0, 0]), 1.3, k01(T, t.pose, t.pose + 0.06), 61, { n: 7, e: 0.09 }); }
    if (T < t.saut) { trainee(L, (x) => (x > t.pose + 0.2 ? nn(x) : null), T0, { n: 3, dt: 0.035 }); for (let i = 0; i < 9; i++) { const ti = mel(t.pose + 0.25, t.saut, i / 9), s = mel(2.2, L_FL - 1.4, borne((ti - t.pose - 0.12) / (t.saut - t.pose - 0.12)) ** 1.12); bouffee(L, surFleche(d, T0, s), T - ti, { n: 6, r: 0.8, duree: 0.5, g: 1350 + 7 * i }); } } lignes(L, [mel(PIED_FL[0], 8, 0.5), f.base[1], -10], [0, 1, 0], T, { n: 46, r0: 6, r: 12, l: 3.6, per: 26, v: 24, e: 0.06 }); }
  nuee(L, [17, 0, -10], T - t.plouf - 0.2, 40, 15, 13, 1400, 2.0); nuee(L, [8, 0, -10], T - t.plouf, 24, 9, 9, 1440, 1.6);
  if (T > t.saut && T < t.c8) { trainee(L, (x) => (x > t.saut ? nn(x) : null), T0, { n: 4, dt: 0.033 }); }
  // les vingt coups
  if (T > t.raf0 - 0.05 && T < t.raf1 + 0.4) { const loin = !seul(d, T); for (const c of coupsF(d, T)) { const u = T - c.t; if (loin) anneau(L, c.p, [1, 0, 0.12], u + 0.02, { r: 1.1 + 0.6 * alea(c.i), d: 0.28, e: 0.08, nb: 22 }); eclats(L, c.p, u + 0.02, 8, 3.4, 1500 + c.i * 7); if (loin && T < t.raf1) anneau(L, [-5.5, c.p[1] + 0.2, c.p[2]], [1, 0, 0.3], u - 0.02, { r: 2.0 + 0.9 * alea(c.i + 3), d: 0.36, e: 0.1, nb: 26 }); } if (T < t.raf1 && N) { const s = pt(N.sq.torse, [0, 0.85, 0.1]); for (let i = 0; i < 14; i++) { const n = Math.floor(T0 * 30) - (i % 3), g = n * 11 + i * 3, a: V3 = [loin ? -3.25 : -3.7, (loin ? 13.5 : 12.75) + 1.0 * alea(g), -10.3 + 1.1 * (alea(g + 1) - 0.5)], b = add(s, [0, 0.2 * (alea(g + 2) - 0.5), 0.5 * (alea(g + 3) - 0.5)]); L.b.push({ m: repere(entre(a, b, 0.5), sub(a, b), [0, 1, 0], [Math.hypot(...sub(a, b)), 0.17, 0.17]), c: i % 2 ? "#9CCBFF" : "#D6E8FF", k: "verre", nom: false } as L3); sp(L, a, [0.3, 0.3, 0.3], "#EAF3FF", "verre"); } } }
  if (T > t.part + 0.05 && T < t.haut) { trainee(L, (x) => (x > t.part + 0.08 ? nn(x) : null), T0, { n: 5, dt: 0.03 }); anneau(L, [0.1, 14.6, -9.9], [0.5, 0.86, 0], T - t.part - 0.1, { r: 5, d: 0.6, e: 0.2 }); }
  // tout le ciel dans son poing ; une bille par mot
  if (T > t.haut && T < t.stop + 0.05 && N) {
    const k = 0.35 * k01(T, t.haut - 0.2, t.haut + 0.35) + 0.65 * k01(T, t.un, t.trois), p = ou(N, "poingD"), avant = T < t.plonge; lueurPoing(L, p, T, (0.35 + 0.65 * k) * (0.85 + 0.15 * Math.sin(T * 46)), avant ? 0.7 : 0.5); lueur(L, p, cam.pos, avant ? 2 + 2.6 * k : 2.6, 0.7 * k);
    if (avant) { aspire(L, p, T, k, { r: 13, n: 110, pierres: 0, sol: -50 }); for (let i = 0; i < 130; i++) { const u = (alea(i) + (T - t.haut) * (0.32 + 0.2 * alea(i * 3)) * (0.6 + k)) % 1, r = 1.4 + 38 * (1 - u) ** 1.5, a = i * 2.4 + 7.5 * u * u + T * 0.5, s = (1.0 + 4.2 * (1 - u)) * Math.min(1, 6 * u) * k; const c: V3 = [p[0] + r * Math.cos(a), p[1] - 13 * (1 - u) ** 1.6 + 3 * (alea(i * 7) - 0.5) * (1 - u), p[2] + r * Math.sin(a)], w = libre(cam, cn, c, s * 1.8); if (s * w > 0.12) for (let b = 0; b < 3; b++) { const e = s * w * [1, 0.72, 0.62][b], x = [0, 1.05, -0.95][b] * s * w; sp(L, [c[0] - x * Math.sin(a), c[1] + (b ? -0.12 * s : 0), c[2] + x * Math.cos(a)], [e * 1.15, e * 0.68, e * 1.15], (i + b) % 3 ? "#FFE9E4" : "#D9C4E4", "sans"); } } }
    ([[t.un, [-0.2, 0.44, 0.42], "mer"], [t.deux, [0.2, 0.4, 0.42], "ami"], [t.trois, [0, 0.74, 0.42], "chien"]] as const).forEach(([ti, l, de]) => { const u = T - ti; if (u < 0) return; const b = pt(N.sq.torse, l as unknown as V3), e = Math.min(1, u / 0.12), s = 0.21 * e * (1 + 0.5 * Math.exp(-u * 7)); bille(L, b, { T, cam, taille: s, k: 1, halo: 0.55 + 0.6 * Math.exp(-u * 5), dedans: de }); eclat(L, b, T, ti, { cam, n: 10, force: 0.8, duree: 0.7 }); anneau(L, b, sub(cam.pos, b), u, { r: 3.4, d: 0.5, e: 0.07 }); });
    if (!avant) { trainee(L, (x) => (x > t.plonge + 0.1 ? nn(x) : null), T0, { n: 5, dt: 0.03 }); const s = T - t.plonge, v = pt(N.sq.tete, [0, 0.4, 0]), dir = sub(v, pt(N.sq.bassin, [0, 0, 0])); if (T < t.stop - 0.05) lignes(L, cn, dir, T, { n: 56, r0: 0.8, r: 3.2, l: 5, per: 18, v: 60, e: 0.05, k: k01(s, 0.1, 0.4) }); }
  }
  // l'onde : elle fait le tour du 99, et elle coupe la mer de nuages en deux
  const w = T - t.onde; if (w > 0 && w < 2.6) { const c = FACE_A_FACE; for (const [q0, r, e] of [[0, 9, 0.24], [0.07, 17, 0.2], [0.16, 30, 0.26]]) anneau(L, add(c, [-7 * (w - q0) * 1.4, 0, 0]), [1, 0, 0], w - q0, { r, d: 1.1, e, nb: 60 }); eclats(L, c, w, 40, 9, 1700); for (let i = 0; i < 60; i++) { const a = i * 2.39996, r0 = 1.5 + 0.9 * alea(i), s = 46 * (w - 0.1 * alea(i * 3)), x = 0.5 - s; if (s <= 0 || s > 62) continue; const contour = 1.9 * Math.exp(-(((x + 1.5) / 2.2) ** 2)), r = r0 + contour + 0.05 * s; L.b.push({ m: repere([c[0] + x, c[1] + r * Math.cos(a), c[2] + r * Math.sin(a)], [1, 0, 0], [0, 1, 0], [2.4 + 2.5 * alea(i * 7), 0.06, 0.06]), c: i % 3 ? "#F8FBFF" : "#A9D2FF", k: "lum", lum: 1.2, nom: false } as L3); } }
  if (w > 0.1) for (let i = 0; i < 40; i++) { const F = front(d, T), s = F - 60 * alea(i * 3), x = 6 - s, W = 9 + 0.075 * Math.max(0, s), u = alea(i * 5), y = 3 + 6 * u * (1 + 0.006 * s); if (s < 4 || s > 480) continue; for (const c of [-1, 1]) sp(L, [x, y * 0.5, FACE_A_FACE[2] + c * W * (0.5 + 0.4 * u)], [6 + 0.04 * s, 4 + 0.03 * s, 6 + 0.04 * s], "#FFF1EC", "sans"); }
  void lisse; void CHOCS; void ZENITH; void cy; void W_FL;
}

/** Une image d'impact : le monde disparaît, il reste deux silhouettes et la force. */
export function silhouettes(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel(d, T), i = flash(d, T); if (!j || !i) return; const c: V3 = ([[-0.9, 2.0, -0.35], [-5.55, 3.5, 1], [0.6, 18, 0], [8.3, 22.3, -3.7], [-2.95, 16.1, -9.75]] as V3[])[i - 1], n = Math.floor((T - CHOCS(d)[i - 1]) * 30 + 0.5);
  if (j.grand) silhouette(L, j.grand, T, n ? "#DCE9FF" : "#FFFFFF", 1.0); if (j.nino) silhouette(L, j.nino, T, "#9CCBFF", 1.0); rayons(L, cam, c, { g: 7 * n + i * 31, n: 56, r: 0.62, l: 1.9, e: 0.03 });
}
/** Le fond qui file, quand on les suit de près. */
export function fondFile(L: ListeO, d: Donnees, T: number, cam: Cam3): void { const t = D(d), N = ninoF(d, T); if (N && seul(d, T)) { const c = pt(N.sq.tete, [0, 0.4, 0]); tunnel(L, c, [-1, 0.1, -0.1], sub(cam.pos, c), T, { v: 70, loin: 2.8, g: 300, tons: ["#B9A2D0", "#E9C3CC", "#8E8CC6", "#F6D8D0", "#7A7CBC"] }); } }

/** Les deux niveaux tremblent à chaque choc. */
export function chiffresDuel(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const j = duel(d, T); if (!j) return; const t = D(d), u = U(d, T), R = (x: number, a: number, D0: number) => (u > x && u < x + D0 ? a * (1 - (u - x) / D0) : 0), tous = R(t.c1, 0.4, 0.4) + R(t.c2, 0.4, 0.4) + R(t.c3, 0.4, 0.4) + R(t.c4, 0.4, 0.4) + R(t.c5, 0.4, 0.5) + R(t.c8, 0.8, 0.8);
  const pres = seul(d, T), cache = pres || (T > t.main + 0.6 && T < t.c6 - 0.35) || (T > t.raf0 + 1.7 && T < t.part) || (T > t.tend + 0.6 && T < t.onde + 0.1), b9 = R(t.coup1, 0.9, 1.4) + R(t.uc, 0.8, 1.2) + R(t.c6, 0.6, 0.7) + R(t.pied, 0.8, 1) + tous + (u > t.raf0 && u < t.raf1 ? 0.35 : 0), bn = tous + 0.25 * k01(u, t.un, t.plonge) * (u < t.stop ? 1 : 0);
  if (j.nino && !cache) chiffre(L, j.nino, 97, T, cam, { dx: 0.12 * bn * Math.sin(T * 47), dy: 0.05 * bn * Math.sin(T * 53), pen: 0.3 * bn * Math.sin(T * 39) }); if (j.grand && !pres) chiffre(L, j.grand, 99, T, cam, { dx: 0.2 * b9 * Math.sin(T * 43), dy: 0.1 + 0.06 * b9 * Math.sin(T * 51), pen: 0.35 * b9 * Math.sin(T * 33) });
}
export { enDuel };
