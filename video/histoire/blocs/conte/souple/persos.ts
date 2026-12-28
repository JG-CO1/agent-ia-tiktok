/**
 * SOUPLE — les deux personnages, en BLOCS (27 déc. 2026, demande du propriétaire : « un peu plus » l'esprit de la chaîne). PUR.
 * Des boîtes aux arêtes franches, à section carrée, mais d'un seul tenant : le coude, le genou et le dos plient au lieu de se casser.
 * Coordonnées données bras en croix ; `dans(os, forme)` les amène dans la pose de modelage.
 *   Maël « Braise » : blouson orange court (manche droite arrachée, gauche roulée), tee-shirt sombre, pantalon marine à bande orange, bandes noires fendues de braises, chaussures blanches.
 *   Iris : combinaison cyan, plaques claires, gants sombres, bottes claires, carré noir asymétrique (écharpe : voir Echarpe).
 */
import { creuse, fond, galet, habiller, maille, somme, type Champ, type Os, type Piece, type V3 } from "./corps";
import { J, MODELE, REPOS, demode, mode, qv, qc, type NomOs } from "./squelette";
export type Morceau = Piece & { nom: string; motif: number; c: Float32Array; /** repos bras en croix et sa normale : les motifs y sont dessinés */ t: Float32Array; nt: Float32Array };
const S = [1, -1];
const cote = (o: string, s: number): NomOs => (o + (s > 0 ? "G" : "D")) as NomOs;
/** Une forme décrite dans le repère de l'os (bras en croix), quelle que soit la pose de modelage. */
const dans = (o: NomOs, f: Champ): Champ => (x, y, z) => { const p = demode(J[o], [x, y, z]); return f(p[0], p[1], p[2]); };
const bone = (o: NomOs, b: V3, r: number, a: V3 = REPOS[J[o]]): Os => ({ a: mode(J[o], a), b: mode(J[o], b), j: J[o], r });
const TRONC: Os[] = [bone("bassin", [0, 1.07, 0], 0.17, [0, 0.95, 0]), bone("dos1", [0, 1.2, 0], 0.16), bone("dos2", [0, 1.32, 0], 0.17), bone("torse", [0, 1.5, 0], 0.19), bone("cou", [0, 1.63, 0], 0.08)];
const BRAS = (s: number): Os[] => [bone(cote("clav", s), [s * 0.17, 1.5, 0], 0.09, [s * 0.09, 1.5, 0]), bone(cote("bras", s), [s * 0.465, 1.5, -0.01], 0.062), bone(cote("avb", s), [s * 0.73, 1.5, -0.01], 0.052), bone(cote("main", s), [s * 0.86, 1.5, -0.01], 0.06, [s * 0.75, 1.5, -0.01])];
const JAMBE = (s: number): Os[] => [bone(cote("cuisse", s), [s * 0.1, 0.54, 0.005], 0.1), bone(cote("jambe", s), [s * 0.1, 0.11, 0], 0.075), bone(cote("pied", s), [s * 0.1, 0.04, 0.1], 0.07), bone(cote("orteil", s), [s * 0.1, 0.035, 0.2], 0.05)];
const TETE: Os[] = [bone("tete", [0, 2, 0], 0.2)], CORPS = [...TRONC, ...BRAS(1), ...BRAS(-1), ...JAMBE(1), ...JAMBE(-1)];
/** Une boîte aux arêtes adoucies, donnée bras en croix, attachée à l'os `o` : centre, demi-tailles. */
const R0 = 0.02, B = (o: NomOs, c: V3, d: V3, r = R0): Champ => dans(o, galet(c, d, r));
/** Un bloc effilé de `a` à `b`, section carrée de ra à rb : mèches, pointes. */
const pointe = (a: V3, b: V3, ra: number, rb: number, plat = 1, r = 0.012): Champ => { const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), w = d.map((v) => v / L) as V3, u0: V3 = Math.abs(w[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1], k = u0[0] * w[0] + u0[2] * w[2], u1: V3 = [u0[0] - k * w[0], -k * w[1], u0[2] - k * w[2]], n = Math.hypot(...u1), u = u1.map((v) => v / n) as V3, v: V3 = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; return (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = X * w[0] + Y * w[1] + Z * w[2], q = ra + (rb - ra) * Math.max(0, Math.min(1, t / L)), A = Math.abs(X * u[0] + Y * u[1] + Z * u[2]) - q + r, C = Math.abs(X * v[0] + Y * v[1] + Z * v[2]) - q * plat + r, D = Math.abs(t - L / 2) - L / 2 + r; return Math.hypot(Math.max(A, 0), Math.max(C, 0), Math.max(D, 0)) + Math.min(Math.max(A, C, D), 0) - r; }; };
/** Le poing : un cube, le pouce posé dessus, une phalange un peu plus avancée. */
const poing = (s: number, k = 1): Champ => { const c: V3 = [s * (0.735 + 0.058 * k), 1.5, -0.008]; return dans(cote("main", s), somme(0.006, galet(c, [0.066 * k, 0.062 * k, 0.064 * k], 0.02), galet([s * (0.735 + 0.05 * k), 1.5 - 0.008, 0.062 * k], [0.04 * k, 0.026 * k, 0.026 * k], 0.013), galet([s * (0.735 + 0.112 * k), 1.516, -0.008], [0.018 * k, 0.034 * k, 0.056 * k], 0.013))); };
/** Bras et avant-bras : deux poutres carrées, `e` d'épaisseur en plus. */
const bras = (s: number, e = 0): Champ => somme(0.012, B(cote("bras", s), [s * 0.325, 1.5, -0.01], [0.185, 0.063 + e, 0.063 + e]), B(cote("avb", s), [s * 0.595, 1.5, -0.01], [0.155, 0.06 + e, 0.06 + e]));
const jambe = (s: number, e = 0): Champ => somme(0.012, B(cote("cuisse", s), [s * 0.095, 0.745, 0], [0.087 + e, 0.25, 0.092 + e]), B(cote("jambe", s), [s * 0.095, 0.345, 0], [0.083 + e, 0.225, 0.086 + e]));
/** La tête : un cube, arêtes rondes ; le nez est dessiné, pas sculpté. */
export const crane: Champ = galet([0, 1.86, 0.008], [0.196, 0.196, 0.18], 0.042);
const oreilles: Champ = (x, y, z) => Math.min(...S.map((s) => galet([s * 0.2, 1.84, 0.0], [0.02, 0.04, 0.03], 0.01)(x, y, z)));

function faire(nom: string, motif: number, f: Champ, a: V3, b: V3, h: number, os: Os[], coul: (p: V3) => [number, number, number], mou: (p: V3) => number = () => 0): Morceau {
  const p = habiller(maille(f, a, b, h), f, os, () => [1, 1, 1], () => 0, h * 0.8), n = p.p.length / 3, t = new Float32Array(n * 3), nt = new Float32Array(n * 3), c = new Float32Array(n * 3), l = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x: V3 = [p.p[i * 3], p.p[i * 3 + 1], p.p[i * 3 + 2]], v: V3 = [p.n[i * 3], p.n[i * 3 + 1], p.n[i * 3 + 2]], r: V3 = [0, 0, 0], d: V3 = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = p.w[i * 4 + k], j = p.o[i * 4 + k]; if (w < 1e-4) continue; const q = demode(j, x), m = qv(qc(MODELE.q[j]), v); for (let e = 0; e < 3; e++) { r[e] += w * q[e]; d[e] += w * m[e]; } } t.set(r, i * 3); nt.set(d, i * 3); c.set(coul(r), i * 3); l[i] = mou(r); }
  return { ...p, nom, motif, t, nt, c, mou: l };
}
/** #RRVVBB vers linéaire. */
export const lin = (h: string): [number, number, number] => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
const uni = (h: string) => { const c = lin(h); return () => c; };
const melC = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as [number, number, number];
const lis = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const cache = new Map<string, Morceau[]>();
export function morceaux(qui: string): Morceau[] { const v = cache.get(qui); if (v) return v; const m = qui === "mael" ? mael() : qui === "minuit" ? minuit() : qui === "elma" ? elma() : iris(); cache.set(qui, m); return m; }

/** Le tronc : poitrine et taille, deux boîtes fondues, demi-largeurs l et t, demi-épaisseur p. */
const tronc = (l: number, t: number, p: number, bas = 0.98): Champ => somme(0.03, galet([0, 1.415, -0.004], [l, 0.155, p], R0), galet([0, (1.33 + bas) / 2, -0.004], [t, (1.33 - bas) / 2, p * 0.94], R0));
const EPAULES = [BRAS(1)[0], BRAS(-1)[0]], BA: V3 = [-0.66, 0, -0.32], BB: V3 = [0.66, 1.66, 0.56];

function mael(): Morceau[] {
  const peau = uni("#E8A476"), f: Morceau[] = [];
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau));
  f.push(faire("cou", 0, galet([0, 1.61, -0.004], [0.075, 0.1, 0.07], R0), [-0.12, 1.48, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  for (const s of S) f.push(faire(`bras${s}`, 0, bras(s), BA, BB, 0.0125, [...BRAS(s), TRONC[3]], peau), faire(`poing${s}`, 0, poing(s, 1.1), BA, BB, 0.0095, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], peau));
  for (const s of S) f.push(faire(`bande${s}`, 3, somme(0.01, B(cote("avb", s), [s * 0.64, 1.5, -0.01], [0.092, 0.071, 0.071]), B(cote("main", s), [s * 0.752, 1.5, -0.009], [0.03, 0.073, 0.073], 0.014)), BA, BB, 0.0125, BRAS(s).slice(2), uni("#1B1A22")));
  f.push(faire("tee", 0, tronc(0.17, 0.166, 0.104), [-0.23, 0.92, -0.18], [0.23, 1.62, 0.18], 0.0145, [...TRONC, ...EPAULES], uni("#2A3252")));
  // le blouson : une boîte plus large, ouverte devant ; la manche gauche roulée, la droite arrachée en dents
  const corps = somme(0.02, galet([0, 1.36, -0.004], [0.198, 0.225, 0.133], 0.024), galet([0, 1.592, -0.03], [0.112, 0.03, 0.1], 0.014)), mG = somme(0.008, B("brasG", [0.3, 1.5, -0.01], [0.135, 0.079, 0.079]), B("brasG", [0.41, 1.5, -0.01], [0.034, 0.089, 0.089], 0.016)), mD = B("brasD", [-0.255, 1.5, -0.01], [0.085, 0.079, 0.079]);
  const bl: Champ = (x, y, z) => { const p = demode(J.brasD, [x, y, z]), an = Math.atan2(p[2] + 0.01, p[1] - 1.5), dents = -p[0] - 0.292 - 0.03 * Math.abs(((an * 1.6 + 20) % 1) - 0.5) * 2; let v = fond(corps(x, y, z), mG(x, y, z), 0.014); v = fond(v, Math.max(mD(x, y, z), dents), 0.014); return creuse(v, galet([0, 1.36, 0.22], [0.056, 0.36, 0.2], 0.01)(x, y, z), 0.008); };
  f.push(faire("blouson", 1, bl, [-0.5, 1.09, -0.24], [0.54, 1.68, 0.32], 0.0125, [...TRONC, ...BRAS(1).slice(0, 3), ...BRAS(-1).slice(0, 2)], uni("#EE5F1C"), (p) => 0.6 * lis(1.24, 1.13, p[1]) * lis(0.3, 0.2, Math.abs(p[0]))));
  f.push(faire("pantalon", 2, somme(0.014, galet([0, 1.0, -0.002], [0.182, 0.085, 0.112], R0), jambe(1), jambe(-1)), [-0.36, 0.06, -0.3], [0.36, 1.14, 0.36], 0.0145, [TRONC[0], TRONC[1], ...JAMBE(1).slice(0, 2), ...JAMBE(-1).slice(0, 2)], uni("#28304F")));
  for (const s of S) f.push(faire(`revers${s}`, 0, B(cote("jambe", s), [s * 0.095, 0.165, 0], [0.091, 0.035, 0.094], 0.014), [-0.4, 0, -0.32], [0.4, 0.4, 0.3], 0.0125, JAMBE(s).slice(0, 2), uni("#1C2340")), chaussure(s, 4, uni("#F2EFE8")));
  // les cheveux : des blocs jetés en arrière, une seule pointe brûlée
  const cal: Champ = (x, y, z) => Math.max(galet([0, 1.895, -0.014], [0.212, 0.205, 0.196], 0.03)(x, y, z), 0.93 * (1.985 - y + 0.95 * Math.max(-0.4, z - 0.12) * (z < 0.12 ? 1 : 0.2)));
  const M_: Array<[V3, V3, number, number]> = [[[0.1, 2.06, 0.1], [0.16, 2.26, 0.02], 0.072, 0.03], [[-0.02, 2.06, 0.12], [-0.02, 2.31, 0.02], 0.08, 0.032], [[-0.13, 2.05, 0.09], [-0.2, 2.22, 0.0], 0.068, 0.028], [[0.09, 2.05, -0.05], [0.14, 2.27, -0.18], 0.078, 0.03], [[-0.07, 2.05, -0.05], [-0.1, 2.3, -0.17], 0.08, 0.03], [[0.02, 2.0, -0.15], [0.03, 2.17, -0.32], 0.08, 0.03], [[0.16, 1.98, -0.05], [0.3, 2.07, -0.13], 0.066, 0.026], [[-0.16, 1.98, -0.05], [-0.3, 2.06, -0.14], 0.066, 0.026], [[0.1, 1.87, -0.16], [0.15, 1.92, -0.33], 0.07, 0.026], [[-0.1, 1.87, -0.16], [-0.14, 1.91, -0.33], 0.07, 0.026], [[0, 1.77, -0.16], [0.0, 1.72, -0.28], 0.07, 0.028]];
  const brun = lin("#2B1C18"), feu = lin("#FF7A1E"), P6 = M_[4][1], tif: Champ[] = [cal, ...M_.map(([a, b, r, q]) => pointe(a, b, r, q)), galet([0.125, 2.0, 0.186], [0.05, 0.036, 0.026], 0.01), galet([0.03, 1.985, 0.19], [0.04, 0.052, 0.028], 0.01), galet([-0.075, 2.002, 0.188], [0.058, 0.034, 0.026], 0.01), galet([0.203, 1.93, 0.07], [0.02, 0.07, 0.05], 0.01), galet([-0.203, 1.93, 0.07], [0.02, 0.07, 0.05], 0.01)];
  f.push(faire("cheveux", 5, somme(0.006, ...tif), [-0.36, 1.66, -0.4], [0.36, 2.36, 0.28], 0.0115, TETE, (p) => melC(brun, feu, lis(0.14, 0.09, Math.hypot(p[0] - P6[0], p[1] - P6[1], p[2] - P6[2]))), (p) => 0.6 * lis(0.03, 0.22, Math.max(0, crane(p[0], p[1], p[2])))));
  return f;
}
/** La chaussure : un bloc, une semelle qui dépasse, une tige carrée. */
function chaussure(s: number, motif: number, c: () => [number, number, number]): Morceau {
  const x = s * 0.1, o = cote("pied", s), p = MODELE.p[J[o]], sol = dans(o, (a, y) => 0.004 - y), f = somme(0.008, B(o, [x, 0.075, 0.04], [0.082, 0.052, 0.135]), B(o, [x, 0.022, 0.044], [0.089, 0.022, 0.145], 0.01), B(o, [x, 0.13, -0.012], [0.086, 0.05, 0.088], 0.014));
  return faire(`pied${s}`, motif, (a, y, z) => Math.max(f(a, y, z), sol(a, y, z)), [p[0] - 0.14, p[1] - 0.14, p[2] - 0.15], [p[0] + 0.14, p[1] + 0.16, p[2] + 0.26], 0.0115, JAMBE(s).slice(1), c);
}

function iris(): Morceau[] {
  const peau = uni("#C07F55"), f: Morceau[] = [], cy = uni("#14B4D2"), clair = uni("#D7E3EE");
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau));
  f.push(faire("cou", 0, galet([0, 1.61, -0.004], [0.066, 0.1, 0.062], R0), [-0.12, 1.48, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  const corps = somme(0.014, tronc(0.176, 0.152, 0.112), galet([0, 1.0, -0.002], [0.172, 0.08, 0.108], R0), jambe(1, -0.004), jambe(-1, -0.004), bras(1), bras(-1));
  f.push(faire("combinaison", 6, corps, BA, BB, 0.0138, CORPS, cy));
  for (const s of S) f.push(faire(`gant${s}`, 7, somme(0.008, poing(s, 1.06), B(cote("avb", s), [s * 0.668, 1.5, -0.01], [0.066, 0.07, 0.07], 0.016)), BA, BB, 0.0098, BRAS(s).slice(2), uni("#152A45")));
  // des plaques posées : épaules, genoux
  for (const s of S) f.push(faire(`epaule${s}`, 0, B(cote("bras", s), [s * 0.262, 1.548, -0.01], [0.075, 0.034, 0.08], 0.014), BA, BB, 0.0125, [BRAS(s)[1]], clair), faire(`genou${s}`, 0, somme(0.01, B(cote("jambe", s), [s * 0.095, 0.5, 0.072], [0.072, 0.06, 0.036], 0.014)), [-0.4, 0.2, -0.3], [0.4, 0.75, 0.4], 0.0125, JAMBE(s).slice(0, 2), clair));
  for (const s of S) f.push(faire(`botte${s}`, 8, somme(0.008, B(cote("jambe", s), [s * 0.097, 0.225, 0], [0.086, 0.105, 0.09]), B(cote("jambe", s), [s * 0.097, 0.32, 0], [0.095, 0.026, 0.098], 0.012)), [-0.42, 0, -0.34], [0.42, 0.56, 0.32], 0.0125, JAMBE(s).slice(0, 3), clair), chaussure(s, 8, clair));
  // le tour de cou : un cadre épais
  f.push(faire("tour", 0, (x, y, z) => creuse(galet([0, 1.592, -0.004], [0.122, 0.042, 0.112], 0.018)(x, y, z), galet([0, 1.6, -0.004], [0.07, 0.2, 0.064], 0.02)(x, y, z), 0.01), [-0.18, 1.5, -0.18], [0.18, 1.68, 0.18], 0.0125, [TRONC[3], TRONC[4]], uni("#F3F6FA")));
  // le carré : long à droite, court à gauche, une frange en escalier, une mèche cyan
  const cas = galet([0, 1.905, -0.02], [0.216, 0.2, 0.202], 0.03), nuq = galet([0, 1.78, -0.12], [0.205, 0.12, 0.102], 0.024), vis: Champ = (x, y, z) => Math.max(Math.abs(x) - 0.198, y - 1.97, 0.03 - z), base: Champ = (x, y, z) => creuse(somme(0.008, cas, nuq)(x, y, z), vis(x, y, z), 0.008);
  const mec: Champ[] = [base, galet([-0.206, 1.82, 0.075], [0.022, 0.185, 0.062], 0.012), galet([-0.206, 1.76, -0.02], [0.024, 0.13, 0.06], 0.012), galet([0.206, 1.88, 0.075], [0.022, 0.12, 0.062], 0.012), galet([0.206, 1.81, -0.02], [0.024, 0.13, 0.06], 0.012), galet([0.15, 1.985, 0.186], [0.054, 0.045, 0.03], 0.01), galet([0.06, 1.972, 0.19], [0.048, 0.06, 0.03], 0.01), galet([-0.035, 1.96, 0.192], [0.05, 0.07, 0.03], 0.01), galet([-0.14, 1.94, 0.188], [0.062, 0.09, 0.03], 0.01)];
  const nuit = lin("#12263F"), cya = lin("#22D3EE"); f.push(faire("cheveux", 5, somme(0.005, ...mec), [-0.27, 1.6, -0.27], [0.27, 2.14, 0.28], 0.0115, TETE, (p) => melC(nuit, cya, lis(-0.182, -0.186, p[0]) * lis(0.082, 0.09, p[2]) * lis(1.93, 1.9, p[1])), (p) => 0.5 * lis(1.84, 1.64, p[1])));
  return f;
}
/** Monsieur Minuit : haut-de-forme, long manteau noir doublé de violet, gants blancs, et sur lui les prénoms volés, en médailles d'or. */
function minuit(): Morceau[] {
  const f: Morceau[] = [], peau = uni("#E9E4EC"), noir = uni("#17131F"), noir2 = uni("#221B30"), violet = uni("#7A2BE0"), blanc = uni("#F7F7FB"), or = uni("#FFC23A");
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau));
  f.push(faire("col", 0, (x, y, z) => creuse(galet([0, 1.63, -0.012], [0.15, 0.092, 0.135], 0.02)(x, y, z), galet([0, 1.67, 0.05], [0.095, 0.2, 0.13], 0.02)(x, y, z), 0.01), [-0.2, 1.48, -0.2], [0.2, 1.78, 0.2], 0.0125, [TRONC[3], TRONC[4]], noir2));
  const bas = (x: number, y: number, z: number): number => { const k = Math.max(0, Math.min(1, (1.04 - y) / 0.74)), l = 0.185 + 0.11 * k, p = 0.125 + 0.09 * k, u = Math.max(Math.abs(x) - l, Math.abs(z) - p, y - 1.06, 0.29 - y); return u; };
  const fente = galet([0, 0.5, 0.3], [0.05, 0.42, 0.26], 0.01), pans: Champ = (x, y, z) => creuse(somme(0.03, tronc(0.205, 0.182, 0.13), bas)(x, y, z), fente(x, y, z), 0.01);
  const jambes: Os[] = [...TRONC, ...JAMBE(1).slice(0, 2), ...JAMBE(-1).slice(0, 2)];
  f.push(faire("manteau", 0, pans, [-0.42, 0.24, -0.34], [0.42, 1.64, 0.36], 0.0145, [...jambes, ...EPAULES], (p) => (p[1] < 0.325 ? lin("#7A2BE0") : lin("#17131F")), (p) => 0.75 * lis(1.0, 0.3, p[1])));
  for (const s of S) f.push(faire(`manche${s}`, 0, bras(s, 0.02), BA, BB, 0.0125, [...BRAS(s), TRONC[3]], noir), faire(`parement${s}`, 0, B(cote("avb", s), [s * 0.7, 1.5, -0.01], [0.032, 0.098, 0.098], 0.012), BA, BB, 0.0125, BRAS(s).slice(2), violet), faire(`poing${s}`, 0, poing(s, 1.12), BA, BB, 0.0095, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], blanc), faire(`epaulette${s}`, 0, B(cote("bras", s), [s * 0.235, 1.575, -0.01], [0.085, 0.03, 0.105], 0.014), BA, BB, 0.0125, [BRAS(s)[1]], noir2));
  for (const s of S) f.push(faire(`pantalon${s}`, 0, jambe(s, -0.006), [-0.4, 0, -0.32], [0.4, 1.05, 0.32], 0.0135, JAMBE(s).slice(0, 3), noir2), chaussure(s, 0, uni("#0D0A12")));
  const med: Champ[] = []; for (const s of S) for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) med.push(galet([s * (0.062 + 0.078 * k), 1.5 - 0.092 * r, 0.132], [0.031, 0.034, 0.012], 0.011));
  f.push(faire("medailles", 0, somme(0.002, ...med), [-0.24, 1.14, 0.08], [0.24, 1.58, 0.18], 0.0085, [TRONC[1], TRONC[2], TRONC[3]], or));
  const rang: Champ[] = []; for (const s of S) for (let r = 0; r < 5; r++) { const y = 0.93 - 0.115 * r, k = (1.04 - y) / 0.74; rang.push(galet([s * (0.1 + 0.03 * k), y, 0.126 + 0.09 * k], [0.032, 0.035, 0.012], 0.011), galet([s * (0.185 + 0.06 * k), y, 0.126 + 0.09 * k], [0.032, 0.035, 0.012], 0.011)); }
  f.push(faire("medailles2", 0, somme(0.002, ...rang), [-0.34, 0.4, 0.08], [0.34, 1.0, 0.26], 0.0085, jambes, or, (p) => 0.75 * lis(1.0, 0.3, p[1])));
  { const cas = galet([0, 1.985, -0.02], [0.212, 0.105, 0.198], 0.04), nuq = galet([0, 1.84, -0.155], [0.2, 0.12, 0.062], 0.03), vis: Champ = (x, y, z) => Math.max(Math.abs(x) - 0.196, y - 2.0 + 0.55 * Math.abs(x), 0.05 - z); f.push(faire("cheveux", 5, (x, y, z) => creuse(somme(0.01, cas, nuq)(x, y, z), vis(x, y, z), 0.008), [-0.26, 1.64, -0.27], [0.26, 2.14, 0.24], 0.0115, TETE, uni("#1B1428"))); }
  const bord: Champ = (x, y, z) => Math.max(Math.hypot(x, z + 0.01) - 0.33, Math.abs(y - 2.02) - 0.017), tuyau: Champ = (x, y, z) => Math.max(Math.hypot(x, z + 0.01) - (0.205 + 0.05 * (y - 2.02)), Math.abs(y - 2.2) - 0.19), ruban_: Champ = (x, y, z) => Math.max(Math.hypot(x, z + 0.01) - 0.222, Math.abs(y - 2.075) - 0.036);
  f.push(faire("chapeau", 0, somme(0.01, bord, tuyau), [-0.38, 1.96, -0.38], [0.38, 2.44, 0.38], 0.0135, TETE, noir), faire("ruban", 0, ruban_, [-0.26, 2.0, -0.26], [0.26, 2.14, 0.26], 0.0125, TETE, violet));
  return f;
}
/** Elma : huit ans, un ciré jaune trop grand, deux couettes, des bottes à pois. */
function elma(): Morceau[] {
  const f: Morceau[] = [], peau = uni("#E8A476"), ja = lin("#FFC91F"), ja2 = lin("#E39A12"), ch = lin("#4A2A1C");
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau));
  f.push(faire("cou", 0, galet([0, 1.61, -0.004], [0.07, 0.1, 0.066], R0), [-0.12, 1.48, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  const evase: Champ = (x, y, z) => { const k = Math.max(0, Math.min(1, (1.2 - y) / 0.5)); return Math.max(Math.abs(x) - 0.19 - 0.07 * k, Math.abs(z) - 0.13 - 0.05 * k, y - 1.2, 0.7 - y); };
  f.push(faire("cire", 0, somme(0.03, tronc(0.2, 0.18, 0.13), evase), [-0.36, 0.64, -0.3], [0.36, 1.64, 0.3], 0.0145, [...TRONC, ...EPAULES, JAMBE(1)[0], JAMBE(-1)[0]], (p) => (Math.abs(p[0]) < 0.012 && p[2] > 0.05 ? ja2 : p[1] < 0.735 ? ja2 : ja), (p) => 0.5 * lis(1.0, 0.7, p[1])));
  f.push(faire("capuche", 0, (x, y, z) => creuse(galet([0, 1.62, -0.05], [0.2, 0.085, 0.16], 0.03)(x, y, z), galet([0, 1.68, 0.03], [0.13, 0.1, 0.15], 0.03)(x, y, z), 0.01), [-0.26, 1.48, -0.26], [0.26, 1.76, 0.2], 0.0125, [TRONC[3], TRONC[4]], uni("#FFC91F")));
  for (const s of S) f.push(faire(`manche${s}`, 0, bras(s, 0.018), BA, BB, 0.0125, [...BRAS(s), TRONC[3]], (p) => (Math.abs(p[0]) > 0.69 ? ja2 : ja)), faire(`poing${s}`, 0, poing(s, 0.95), BA, BB, 0.0095, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], peau), faire(`jambe${s}`, 0, jambe(s, -0.01), [-0.4, 0, -0.32], [0.4, 1.05, 0.32], 0.0135, JAMBE(s).slice(0, 3), uni("#2B4C86")), faire(`botte${s}`, 0, B(cote("jambe", s), [s * 0.097, 0.24, 0], [0.098, 0.15, 0.1], 0.016), [-0.42, 0, -0.34], [0.42, 0.56, 0.32], 0.0125, JAMBE(s).slice(0, 3), (p) => { const u = ((p[1] * 11) % 1) - 0.5, v = (((Math.abs(p[2]) + Math.abs(p[0] - s * 0.097)) * 11) % 1) - 0.5; return u * u + v * v < 0.07 ? lin("#FFFFFF") : lin("#E8364A"); }), chaussure(s, 0, uni("#E8364A")));
  const cas = galet([0, 1.92, -0.02], [0.214, 0.17, 0.2], 0.04), nuq = galet([0, 1.8, -0.13], [0.205, 0.12, 0.09], 0.03), vis: Champ = (x, y, z) => Math.max(Math.abs(x) - 0.196, y - 1.965, 0.05 - z), base: Champ = (x, y, z) => creuse(somme(0.01, cas, nuq)(x, y, z), vis(x, y, z), 0.008);
  const me: Champ[] = [base, ...[-0.14, -0.05, 0.04, 0.13].map((x, i) => galet([x, 1.965 - 0.008 * i, 0.187], [0.045, 0.05 + 0.006 * (i % 2), 0.03], 0.012))]; for (const s of S) me.push(galet([s * 0.262, 1.86, -0.04], [0.05, 0.05, 0.05], 0.02), galet([s * 0.295, 1.75, -0.04], [0.055, 0.1, 0.052], 0.025), galet([s * 0.305, 1.63, -0.04], [0.036, 0.06, 0.036], 0.018));
  f.push(faire("cheveux", 5, somme(0.006, ...me), [-0.38, 1.54, -0.27], [0.38, 2.14, 0.28], 0.0115, TETE, () => ch, (p) => 0.6 * lis(1.84, 1.6, p[1])));
  f.push(faire("elastiques", 0, somme(0.002, ...S.map((s) => galet([s * 0.232, 1.875, -0.04], [0.02, 0.04, 0.04], 0.012))), [-0.28, 1.8, -0.12], [0.28, 1.95, 0.04], 0.0095, TETE, uni("#E8364A")));
  return f;
}
/** Le visage : une peau fine posée sur l'avant du cube ; `uv` couvre le dessin. */
export function masque(_qui: string): Morceau {
  const n = 30, p: number[] = [], i: number[] = [], uv: number[] = [];
  for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const u = a / n, v = b / n, x = -0.178 + 0.356 * u, y = 1.66 + 0.356 * v; let lo = 0.0, hi = 0.3; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (crane(x, y, m) < 0) lo = m; else hi = m; } p.push(x, y, lo + 0.0022); uv.push(u, v); }
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const q = a + b * (n + 1); i.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
  const h = habiller({ p, i }, crane, TETE, () => [1, 1, 1], () => 0), t = h.p.slice(), nt = h.n.slice(); return { ...h, nom: "visage", motif: 9, t, nt, c: h.c, uv: Float32Array.from(uv) } as Morceau & { uv: Float32Array };
}
