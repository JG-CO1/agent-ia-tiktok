/** LE DERNIER PRÉNOM, épisode 1 — les scènes parlées : l'ouverture, Maël et Elma, puis le prix à payer. Temps en secondes. Poses : scripts/mouvement/scenes_prenom.py ; paroles et bouches : scripts/longue/voix_prenom.py. */
import d1 from "../../../../public/mouvement/prenom-s1.json";
import d2 from "../../../../public/mouvement/prenom-s2.json";
import d3 from "../../../../public/mouvement/prenom-s3.json";
import paroles from "../../../../public/mouvement/paroles-prenom.json";
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, k01, mel, tr, type V3 } from "../fleurs/poses";
import { etincelles, lueur, mot as neonMot, type Cam3 } from "../prenom/neon";
import { bolSoupe } from "../prenom/persos";
import { chapeau } from "./duel";
import { onde } from "./combat";
import { onoma } from "./Manga";
import { texNeon } from "./Episode1";
import { cratere, moteur } from "./moteur";
import { passant } from "./quartier";
import type { Mine } from "./visage";

const ORANGE = "#FF7A1C", JAUNE = "#FFD534", CYAN = "#35D6FF", VERT = "#59E08A", lisse = (k: number): number => k * k * (3 - 2 * k);
/** Une caméra qui vole d'un repère à l'autre sans jamais s'arrêter net : [instant, position, regard, champ]. */
type Cle = [number, V3, V3, number];
export function vol(K: Cle[]): (T: number) => Cam3 {
  const v = (i: number): number[] => [...K[i][1], ...K[i][2], K[i][3]], pente = (i: number): number[] => { if (i === 0 || i === K.length - 1) { const a = i ? i - 1 : 0, b = a + 1; return v(a).map((x, j) => (0.8 * (v(b)[j] - x)) / (K[b][0] - K[a][0])); } return v(i).map((x, j) => { const p = (x - v(i - 1)[j]) / (K[i][0] - K[i - 1][0]), q = (v(i + 1)[j] - x) / (K[i + 1][0] - K[i][0]); return p * q <= 0 ? 0 : (2 * p * q) / (p + q); }); };
  return (T) => { let i = 0; while (i < K.length - 2 && T > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], s = borne((T - K[i][0]) / h), a = v(i), b = v(i + 1), m = pente(i), n = pente(i + 1), r = a.map((x, j) => (2 * s ** 3 - 3 * s * s + 1) * x + (s ** 3 - 2 * s * s + s) * h * m[j] + (3 * s * s - 2 * s ** 3) * b[j] + (s ** 3 - s * s) * h * n[j]); return { pos: [r[0], r[1], r[2]], look: [r[3], r[4], r[5]], fov: r[6] }; };
}
/** La bouche suit le vrai son : ouverte selon la voix, arrondie sur « o, ou », fermée dans les silences. */
function parle(s: string, q: string, t: number, m: Mine, large: Mine["bouche"] = "cri"): Mine { const b = paroles.bouches.find((x) => x.scene === s && x.qui === q && t >= x.a && t < x.b); if (!b) return m; const i = Math.min(b.o.length - 1, Math.floor((t - b.a) * 60)), o = Number(b.o[i]) / 9; return o < 0.08 ? { ...m, bouche: "ferme" } : { ...m, bouche: b.r[i] === "1" ? "o" : large, ouv: Math.min(1, 0.15 + 0.85 * o) }; }
const cil = (t: number, g: number): number => ((t + g) % 2.9 < 0.1 ? 0.15 : 1);
/** Le prénom s'arrache du sol, monte et se tient dans la griffe. k : 0 au sol, 1 dans la main. */
function arrache(L: ListeO, mot: string, sol: V3, main: V3, k: number, cam: Cam3, c: string, t: number, a = 1): void {
  if (k <= 0 || a <= 0) return; const e = lisse(borne(k)), p: V3 = [mel(sol[0], main[0], e), mel(sol[1], main[1], e) + 0.35 * Math.sin(PI * e), mel(sol[2], main[2], e)], h = mel(0.62, 0.24, e) * (0.5 + 0.5 * a), ry = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
  pq(L, p, [h * 4, h], texNeon(mot, c), { r: [-PI / 2 * (1 - Math.min(1, e * 2.2)), ry * e, 0.08 * Math.sin(t * 9)], brut: a, alpha: true, dessus: true }); lueur(L, p, cam.pos, 0.9 * a, 0.16 * a, c);
  for (let i = 0; i < 26; i++) { const u = (t * 1.3 + alea(i)) % 1, q = e * u, x: V3 = [mel(sol[0], main[0], q) + 0.7 * (alea(i * 3) - 0.5) * (1 - q), mel(sol[1], main[1], q) + 0.05, mel(sol[2], main[2], q) + 0.5 * (alea(i * 7) - 0.5) * (1 - q)]; bx(L, x, [0.018, 0.08 + 0.12 * alea(i * 5), 0.018], i % 3 ? c : "#FFFFFF", "lum", undefined, null, 1.0 * a, false); }
}
/** Un point devant la caméra : à droite, en haut. */
export function devant(c: Cam3, d: number, x: number, y: number): V3 { const f: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], l = Math.hypot(...f), h = Math.hypot(f[0], f[2]), u = f.map((v) => v / l) as V3, r: V3 = [-f[2] / h, 0, f[0] / h], v: V3 = [-u[1] * f[0] / h, h / l, -u[1] * f[2] / h]; return [0, 1, 2].map((i) => c.pos[i] + d * u[i] + x * r[i] + y * v[i]) as V3; }
/** La file des gens sans prénom, tout gris, derrière lui. */
const file = (L: ListeO, x: number, z: number, n: number, sens: number, t: number, ry: number, m = 1): void => { for (let i = 0; i < n; i++) passant(L, x + sens * (1.25 + 0.92 * i), z - 0.75 + 0.42 * (i % 2), ry, 300 + i * 17, 0, 0.035 * m * Math.abs(Math.sin(t * 4.2 + i * 1.9)), 1); };

// ------------------------------------------------------------------ 1. du ciel jusqu'à celui qui n'a pas d'ombre
const cam1 = vol([[0, [-29, 27, 3.5], [-13, 2, -1.5], 62], [1.1, [-19.5, 9.0, 5.6], [-9.6, 1.8, -1.2], 60], [2.4, [-12.6, 1.5, 3.7], [-8.75, 1.75, -1], 52], [3.3, [-12.7, 1.15, 3.3], [-9.1, 1.5, -1], 54], [6.05, [-12.0, 1.35, 3.1], [-9.25, 1.5, -1], 52]]), cam1b = vol([[6.0, [-13.9, 3.3, 6.6], [-14.6, 0.7, 1.0], 54], [7.0, [-14.0, 2.2, 5.6], [-14.7, 0.9, 0.7], 52], [8.6, [-14.2, 1.6, 4.9], [-14.75, 0.95, 0.5], 50]]);
export const S1 = moteur({
  donnees: d1, acteurs: ["minuit", "homme", "iris"], ech: { minuit: 1.32, homme: 1, iris: 1 }, look: (q) => (q === "minuit" ? "spectre" : q), fin: 8.6, u: 1, serre: [[0, 0], [8.6, 8.6 * (176 / 30)]],
  aura: (q, n) => (q === "minuit" ? 0.35 + 0.35 * k01(n, 4.2, 5.0) : 0), gris: (q, n) => (q === "homme" ? k01(n, 5.0, 5.9) : 0), lampe: (n) => mel(-9.5, -14.5, k01(n, 5.99, 6.0)),
  mine: (q, n, t) => { if (q === "minuit") return { oeil: 0.75 + 0.25 * k01(n, 4.6, 5), sourcil: 0.9, regard: [0, n > 2.6 && n < 5.2 ? -0.7 : -0.1], bouche: n > 4.7 ? "coin" : "ferme", ombre: 0.7 }; if (q === "homme") return n < 5.2 ? { oeil: 1.2, pupille: 0.55, sourcil: -1, regard: [0, n > 4.4 ? 0.7 : 0.2], bouche: n > 4.4 ? "o" : "grimace", ouv: 0.9, sueur: 1, marques: 0.6 } : { oeil: 0.45, sourcil: -0.7, regard: [0, -0.5], bouche: "ferme" }; return n < 7.0 ? { oeil: 0.95, sourcil: 0.6, regard: [0, 0], bouche: "ferme" } : { oeil: cil(t, 0.7), sourcil: 0.9, regard: [0, 0], bouche: "coin" }; },
  plans: () => [{ a: 0, b: 6.0, c: (T) => cam1(T) }, { a: 6.0, b: 8.7, c: (T) => cam1b(T) }],
  ombres: (n) => { const k = 1 - k01(n, 4.75, 5.0), r = lisse(k01(n, 6.75, 7.7)); return [...(n > 1.6 && n < 6.4 ? [{ x: -10.35, z: -0.85, l: 2.6 * (0.35 + 0.65 * (1 - k01(n, 5.1, 5.9))), dx: -0.25, dz: 1, e: 0.85, mot: k > 0.5 ? "HUGO" : "", c: VERT }] : []), ...(n > 5.4 ? [{ x: -14.9, z: 0.35, l: mel(4.6, 0.95, r), dx: 0.22, dz: 1, e: mel(1.0, 0.42, r), mot: "IRIS", c: CYAN }] : [])]; },
  special: (L, t, cam, n, { P }) => { const g = P("minuit", n, "mainG", [0.83, 1.5, 0]); arrache(L, "HUGO", [-10.55, 0.06, 0.45], [g[0] - 0.3, g[1] + 0.02, g[2] + 0.2], k01(n, 4.75, 5.35), cam, VERT, t, 1 - k01(n, 6.0, 6.4)); onde(L, t - 6.85, [-14.9, 0, 0.2], 2.4, 0.6, 0.22, 55); etincelles(L, [-14.9, 0.4, 0.3], t, 6.85, CYAN, 22, 1.4); if (n > 5.3 && n < 6.4) file(L, -7.6, -1.6, 4, 1, t, -0.4, 0); },
});

// ------------------------------------------------------------------ 2. l'ombre de neuf mètres, puis le ting
const FIN2 = 108 * (30 / 176) + 0.35 - 8.6;
const c2a = vol([[0, [-15.6, 9.4, 5.8], [-17.4, 0, 1.0], 60], [0.9, [-16.0, 6.4, 5.4], [-17.8, 0.4, -0.2], 58], [2.0, [-17.2, 1.4, 3.4], [-18.15, 1.12, -1.8], 52]]);
export const S2 = moteur({
  donnees: d2, acteurs: ["mael", "elma", "minuit"], ech: { mael: 1, elma: 0.68, minuit: 1.32 }, look: (q) => (q === "mael" ? "maelF" : q === "minuit" ? "spectre" : q), fin: FIN2, u: 1, serre: [[0, 0], [FIN2, FIN2 * (176 / 30)]], tings: [4.45, 8.05],
  encres: [[5.05, 6.2, (c) => devant(c, 2.5, 0.02, -0.72), "minuit", 0.24]], aura: (q, n) => (q === "mael" ? 0.25 + 0.6 * k01(n, 9.0, 9.6) : q === "minuit" ? 0.5 : 0), lampe: (n) => (n > 4.4 && n < 6.4 ? -9.5 : -18), brume: (n) => (n < 1.2 ? 0 : 0.34),
  cache: (q, n) => q === "minuit" && n < 4.2,
  mine: (q, n, t) => { if (q === "minuit") return { oeil: 0.78, sourcil: 0.9, regard: [0, -0.2], bouche: n > 5.4 ? "coin" : "ferme", ombre: 0.7 }; if (q === "elma") return parle("s2", "elma", t, n < 4.4 ? { oeil: cil(t, 1.1) * 0.95, sourcil: -0.2, regard: [0, 0.3], bouche: "coin" } : { oeil: 1.15, pupille: 0.7, sourcil: -0.9, regard: [0, 0.2], bouche: n > 9.7 ? "o" : "grimace", ouv: 0.8 }); return parle("s2", "mael", t, n < 4.4 ? { oeil: cil(t, 0.3) * 0.9, sourcil: 0.5, regard: [0, 0], bouche: "coin" } : n < 8.1 ? { oeil: 1.1, pupille: 0.75, sourcil: -0.3, regard: [0, 0.1], bouche: "ferme" } : { oeil: 0.95, sourcil: 1, regard: [0, 0.1], bouche: "dents" }); },
  plans: ({ P }) => [
    { a: 0, b: 2.05, c: (T) => c2a(T) },
    { a: 2.05, b: 4.4, c: (_T, k) => ({ pos: [mel(-16.4, -16.7, k), 1.0, mel(2.2, 1.9, k)], look: [-17.95, 0.98, -1.75], fov: 52 }) },
    { a: 4.4, b: 6.35, c: (T, k) => { const m = P("minuit", T, "bassin"); return { pos: [m[0] - mel(4.6, 3.7, k), 0.6, m[2] + mel(3.3, 2.7, k)], look: [m[0] + 0.1, 1.55, m[2]], fov: 52 }; } },
    { a: 6.35, b: 8.0, c: (_T, k) => ({ pos: [mel(-15.6, -15.9, k), 1.1, mel(1.9, 1.7, k)], look: [-18.05, 1.0, -1.75], fov: 53 }) },
    { a: 8.0, b: FIN2 + 0.1, c: (_T, k) => ({ pos: [mel(-15.3, -15.9, k), 0.8, mel(2.3, 1.7, k)], look: [-18.2, 1.12, -1.8], fov: mel(54, 50, lisse(k)) }) },
  ],
  ombres: (n) => [...(n < 9.72 ? [{ x: -18.55, z: -1.7, l: 9, dx: 0.3, dz: 1, e: 1.45, mot: "MAËL", c: ORANGE }] : []), { x: -17.4, z: -1.4, l: 1.9, dx: 0.6, dz: 1, e: 0.55, mot: "ELMA", c: JAUNE }],
  special: (L, t, cam, n, { P }) => {
    if (n > 2.9 && n < 4.4) { const b = 0.55 * Math.sin(t * 19), p: V3 = [-16.95 + 0.35 * (n - 3), 0.03, -0.3 + 0.5 * (n - 3)]; for (const s of [-1, 1]) bx(L, [p[0] + 0.24 * s, p[1], p[2] - 0.1 * b], [0.46 - 0.12 * Math.abs(b), 0.006, 0.17], "#02030A", "mat", [0, s * (0.35 + b), 0], null, undefined, false); bx(L, p, [0.12, 0.007, 0.34], "#02030A", "mat", [0, 0, 0], null, undefined, false); }
    if (n > 4.2) { const q = P("minuit", n, "bassin"); file(L, q[0] + 0.5, -1.4, 9, 1, t, -1.45); }
    const u = t - 5.05; onoma(L, "MONSIEUR", devant(cam, 2.6, -0.08, -0.42), cam, 0.46, "#8E3CFF", u, 1.15); onoma(L, "MINUIT", devant(cam, 2.5, 0.05, -0.82), cam, 0.66, "#8E3CFF", u - 0.12, 1.03);
  },
});

// ------------------------------------------------------------------ 3. le prix
const SOL: V3 = [-18.6, 0.06, 0.35];
export const S3 = moteur({
  donnees: d3, acteurs: ["mael", "elma", "minuit", "mamie"], ech: { mael: 1, elma: 0.68, minuit: 1.32, mamie: 0.86 }, look: (q) => (q === "mael" ? "maelF" : q === "minuit" ? "spectre" : q), fin: 20.3, u: 1, serre: [[0, 0], [20.3, 20.3 * (176 / 30)]], casse: true, sans: () => ["chapeau", "ruban"],
  rue: { doigt: -9, up: -9, onze: -9, ko: -9, vitre: -9, sol: -99, taxi: -9 }, tings: [0.5], rond: (n) => n < 12.2,
  aura: (q, n) => (q === "minuit" ? 0.45 + 0.4 * k01(n, 5, 6) : q === "mael" ? (n > 9.8 && n < 12.2 ? 0.35 * k01(n, 9.8, 10.4) : 0.04) : 0), gris: (q, n) => (q === "elma" ? k01(n, 5.7, 7.0) : 0), cache: (q, n) => (q === "mamie" ? n < 12.2 : q === "elma" && n < 2.2 ? true : q === "mael" ? false : n >= 12.2), lampe: () => -18.6,
  mine: (q, n, t) => {
    if (q === "minuit") return parle("s3", "minuit", t, { oeil: 0.8, sourcil: 0.9, regard: [0, -0.7], bouche: n > 5.4 && n < 8.3 ? "coin" : "ferme", ombre: 0.7 }, "cri");
    if (q === "elma") return parle("s3", "elma", t, n < 5.8 ? { oeil: 1.05, sourcil: 0.8, regard: [0, 0.8], bouche: "grimace", sueur: 0.5 } : { oeil: 0.5, sourcil: -0.8, regard: [0, -0.2], bouche: "ferme" });
    if (q === "mamie") return parle("s3", "mamie", t, { oeil: 0.7 * cil(t, 0.2), sourcil: 0.3, regard: [0, -0.4], bouche: "coin" });
    return parle("s3", "mael", t, n < 2.4 ? { oeil: 0.55, oeil2: 0, serre: true, sourcil: 0.5, regard: [0, 0.6], bouche: "grimace", marques: 1, sueur: 1 } : n < 12.2 ? { oeil: 1.15, pupille: 0.6, sourcil: -0.9, regard: [0, 0.4], bouche: n > 5 ? "cri" : "o", ouv: 0.7, marques: 1, sueur: 1 } : { oeil: 0.8 * cil(t, 1.7), sourcil: n > 16.6 ? 0.8 : -0.4, regard: [0, n < 16.6 ? 0.3 : 0], bouche: "ferme", marques: 1, sueur: 0.4 });
  },
  plans: ({ P }) => [
    { a: 0, b: 2.25, c: (_T, k) => ({ pos: [mel(-18.6, -18.4, k), mel(1.8, 1.5, k), mel(6.1, 5.6, k)], look: [-18.4, 1.05, -0.8], fov: 58 }) },
    { a: 2.25, b: 4.3, c: (_T, k) => ({ pos: [mel(-17.6, -17.9, lisse(k)), 1.1, mel(3.9, 3.3, lisse(k))], look: [-18.95, 0.85, -0.8], fov: 50 }) },
    { a: 4.3, b: 7.0, c: (_T, k) => ({ pos: [mel(-18.9, -18.5, k), 1.35, mel(5.6, 5.0, k)], look: [-18.25, 1.15, -0.8], fov: 56 }) },
    { a: 7.0, b: 8.45, gros: true, c: (T, k) => { const h = P("minuit", Math.min(T, 8.2), "tete", [0, 1.8, 0]); return { pos: [h[0] - mel(1.9, 1.7, k), 1.35, h[2] + mel(2.2, 1.9, k)], look: [h[0], h[1] - 0.25, h[2]], fov: 46 }; } },
    { a: 8.45, b: 9.9, c: (_T, k) => ({ pos: [mel(-21.6, -21.8, k), 1.75, mel(1.7, 1.9, k)], look: [-15.5, 1.05, -1.2], fov: 54 }) },
    { a: 9.9, b: 12.2, c: (T, k) => { const h = P("mael", T, "bassin"); return { pos: [h[0] + mel(2.3, 1.9, k), 0.85, h[2] + mel(2.6, 2.2, k)], look: [h[0] + 0.1, 0.85, h[2]], fov: 50 }; } },
    { a: 12.2, b: 16.35, c: (_T, k) => ({ pos: [mel(-18.9, -19.1, k), 1.2, mel(3.7, 3.3, k)], look: [-19.25, 0.95, -0.8], fov: 50 }) },
    { a: 16.35, b: 20.4, c: (_T, k) => ({ pos: [mel(-19.2, -19.4, k), mel(0.9, 0.8, k), mel(3.6, 4.9, lisse(k))], look: [-19.5, mel(1.5, 1.9, lisse(k)), -1], fov: mel(54, 58, k) }) },
  ],
  ombres: (n) => [{ x: -19.75, z: -0.7, l: 2.6, dx: 0.12, dz: 1, e: 0.8, mot: "MAËL", c: ORANGE }, ...(n > 2.5 && n < 9.0 ? [{ x: -18.75, z: -0.65, l: 1.9 * (1 - 0.7 * k01(n, 5.99, 6.0)), dx: 0.3, dz: 1, e: 0.62, mot: n < 5.2 ? "ELMA" : "", c: JAUNE }] : [])],
  special: (L, t, cam, n, { P }) => {
    cratere(L, 60, [-21.9, 0, -2.6]); chapeau(L, 60);
    if (n < 12.2) { const m = P("minuit", n, "bassin"), g = P("minuit", n, "mainG", [0.83, 1.5, 0]); file(L, n < 8.5 ? -16.6 : m[0] + 0.6, -1.9, 7, 1, t, n < 8.5 ? -1.2 : 1.45, n < 8.5 ? 0 : 1); arrache(L, "ELMA", SOL, [g[0] - 0.05, g[1] + 0.12, g[2] + 0.2], k01(n, 5.2, 6.05), cam, JAUNE, t, 1 - k01(n, 8.3, 8.7)); }
    else {
      const pose: V3 = [-19.2, 0.0, -0.3], k = lisse(k01(n, 12.95, 13.35)), a = P("mamie", n, "mainG", [0.83, 1.5, 0]), b = P("mamie", n, "mainD", [-0.83, 1.5, 0]), tenu: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; bolSoupe(L, [mel(tenu[0], pose[0], k), Math.max(0.1, mel(tenu[1], 0.1, k)), mel(tenu[2], pose[2], k)], t, 0.95); lueur(L, [pose[0], 0.5, pose[2]], cam.pos, 0.7, 0.1, "#FFB84A");
      // l'horloge de la rue : cent, puis quatre-vingt-dix-neuf
      const u = n - 17.0, bat = u > 0 ? Math.exp(-u * 5) : 0; bx(L, [-19.5, 4.2, -3.9], [3.5, 1.75, 0.16], "#0B0F2E", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) { bx(L, [-19.5, 4.2 + 0.9 * s, -3.86], [3.6, 0.07, 0.2], "#8E3CFF", "lum", undefined, null, 1.0, false); bx(L, [-19.5 + 1.78 * s, 4.2, -3.86], [0.07, 1.86, 0.2], "#8E3CFF", "lum", undefined, null, 1.0, false); }
      neonMot(L, tr(null, [-19.5, 4.2 + 0.2, -3.78], undefined, 0.98 * (1 + 0.12 * bat)), u < 0 ? "100" : "99", { c: "#FFB84A", lum: 1.5 + 0.5 * bat, ep: 0.16, halo: 0.4 }); neonMot(L, tr(null, [-19.5, 3.65, -3.78], undefined, 0.26), "JOURS", { c: "#FFE3A8", lum: 1.2, ep: 0.12 }); void cy;
    }
  },
});

