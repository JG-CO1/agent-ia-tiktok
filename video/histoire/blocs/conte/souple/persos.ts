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
export function morceaux(qui: string): Morceau[] { const v = cache.get(qui); if (v) return v; const m = qui === "mael" ? mael() : qui === "minuit" ? minuit() : qui === "spectre" ? spectre() : qui === "spectreN" ? spectre().map((x) => (x.nom === "cheveux" || x.nom === "couronne" ? { ...x, motif: 0, c: x.c.map((v) => v * 0.2) as Float32Array } : x)) : qui === "maelF" ? maelF() : qui === "maelF6" ? [...maelF().filter((x) => x.nom !== "cheveux"), ...maelC().filter((x) => x.nom === "cheveux")] : qui === "homme" ? homme() : qui === "maman" ? maman() : qui === "plume" ? plume() : qui === "mamie" ? mamie() : qui === "elma" ? elma() : qui === "sami" ? sami() : qui === "frere" ? frere() : qui === "maelC" ? maelC() : qui === "maelD" ? maelD() : qui === "petite" ? petite() : qui === "samiV" ? teinte(sami(), { blouson: "#8E3CFF", manche: "#8E3CFF", casquette: "#22C7E8", pantalon: "#23263A" }) : qui === "samiJ" ? teinte(sami(), { blouson: "#F2B134", manche: "#F2B134", casquette: "#2A6FE0", tete: "#F0BE98", cou: "#F0BE98", bras: "#F0BE98", poing: "#F0BE98" }) : qui === "hommeR" ? teinte(homme(), { manteau: "#A82E4E", manche: "#A82E4E", epaulette: "#A82E4E", cheveux: "#17131F" }) : iris(); cache.set(qui, m); return m; }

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
/** Un manteau long : buste, pans évasés jusqu'à `y0`, fendus devant, ourlet déchiré en dents. */
const manteauLong = (y0: number, l0: number, dents: number, n: number): Champ => { const fente = galet([0, 0.5, 0.32], [0.075, 0.5, 0.3], 0.01); return (x, y, z) => { const k = Math.max(0, Math.min(1, (1.04 - y) / 0.8)), a = Math.atan2(x, -z), d = Math.abs((((a * n) / Math.PI + 40) % 1) - 0.5) * 2, l = 0.182 + l0 * k, p = 0.125 + l0 * 0.8 * k, bas = Math.max(Math.abs(x) - l, Math.abs(z) - p, y - 1.06, y0 + dents * d - y); return creuse(somme(0.03, tronc(0.2, 0.178, 0.13), () => 9)(x, y, z) < bas ? somme(0.03, tronc(0.2, 0.178, 0.13), (X, Y, Z_) => { void X; void Y; void Z_; return bas; })(x, y, z) : bas, fente(x, y, z), 0.01); }; };
/** Monsieur Minuit, le vrai (Gabriel, 29 déc. : « faut un mec qui fasse peur ») : une ombre sans visage, deux yeux qui brûlent, un col en lames, des griffes, une horloge arrêtée à minuit dans la poitrine. */
function spectre(): Morceau[] {
  const f: Morceau[] = [], nuit = uni("#0B0812"), noir = uni("#15101F"), acier = uni("#2A2140"), arg = lin("#E9E2F7"), vio = lin("#8E3CFF"), feuV: [number, number, number] = [1.1, 0.32, 2.6];
  f.push(faire("tete", 0, somme(0.006, crane, pointe([0, 1.7, 0.1], [0, 1.6, 0.13], 0.085, 0.03, 0.7)), [-0.25, 1.56, -0.21], [0.25, 2.1, 0.24], 0.0115, TETE, nuit));
  f.push(faire("cou", 0, galet([0, 1.6, -0.01], [0.09, 0.1, 0.085], R0), [-0.14, 1.46, -0.14], [0.14, 1.74, 0.14], 0.013, [TRONC[3], TRONC[4]], nuit));
  // le col : quatre lames qui montent plus haut que les joues
  const lames: Champ[] = []; for (const s of S) lames.push(pointe([s * 0.13, 1.5, -0.06], [s * 0.4, 2.04, -0.2], 0.15, 0.012, 0.3), pointe([s * 0.1, 1.5, 0.06], [s * 0.3, 1.8, 0.1], 0.085, 0.01, 0.35));
  f.push(faire("col", 0, somme(0.012, ...lames), [-0.5, 1.38, -0.34], [0.5, 2.12, 0.26], 0.0135, [TRONC[3]], noir));
  // les épaules : des pointes, comme des ailes repliées
  for (const s of S) f.push(faire(`epaule${s}`, 0, somme(0.01, pointe([s * 0.16, 1.56, -0.02], [s * 0.56, 1.8, -0.1], 0.1, 0.008, 0.6), pointe([s * 0.18, 1.53, 0.05], [s * 0.5, 1.62, 0.06], 0.08, 0.008, 0.6), pointe([s * 0.14, 1.54, -0.1], [s * 0.44, 1.72, -0.32], 0.09, 0.008, 0.6)), [-0.66, 1.4, -0.42], [0.66, 1.9, 0.2], 0.0135, [TRONC[3], BRAS(s)[0]], acier));
  f.push(faire("manteau", 0, manteauLong(0.1, 0.2, 0.2, 7), [-0.5, 0.06, -0.42], [0.5, 1.66, 0.42], 0.0145, [...TRONC, ...JAMBE(1).slice(0, 2), ...JAMBE(-1).slice(0, 2), ...EPAULES], (p) => { const k = lis(0.62, 0.14, p[1]); return melC(lin("#15101F"), [0.32, 0.06, 0.95], k * k); }, (p) => 0.95 * lis(1.0, 0.25, p[1])));
  // l'horloge arrêtée, et sa chaîne de prénoms volés
  const M0: V3 = [0, 1.36, 0.136], rond_ = (r: number, e: number, z: number): Champ => (x, y, zz) => Math.max(Math.hypot(x - M0[0], y - M0[1]) - r, Math.abs(zz - M0[2] - z) - e);
  f.push(faire("cadran", 0, rond_(0.118, 0.016, 0), [-0.16, 1.2, 0.08], [0.16, 1.52, 0.2], 0.0085, [TRONC[2], TRONC[3]], uni("#C99A3A")), faire("verre", 10, rond_(0.096, 0.012, 0.012), [-0.14, 1.22, 0.1], [0.14, 1.5, 0.2], 0.0085, [TRONC[2], TRONC[3]], () => [0.34, 0.07, 0.95]));
  f.push(faire("aiguilles", 0, somme(0.002, galet([0, 1.4, 0.166], [0.011, 0.046, 0.008], 0.004), galet([0.012, 1.392, 0.168], [0.008, 0.034, 0.008], 0.004), galet([0, 1.36, 0.168], [0.015, 0.015, 0.009], 0.006)), [-0.05, 1.32, 0.13], [0.06, 1.48, 0.2], 0.006, [TRONC[2], TRONC[3]], nuit));
  for (const s of S) {
    f.push(faire(`manche${s}`, 0, somme(0.01, bras(s, 0.012), dans(cote("avb", s), (x, y, z) => pointe([s * 0.6, 1.47, -0.02], [s * 0.42, 1.28, -0.1], 0.07, 0.006, 0.6)(x, y, z))), [Math.min(BA[0], -0.9), BA[1] - 0.3, BA[2] - 0.2], [Math.max(BB[0], 0.9), BB[1] + 0.05, BB[2] + 0.2], 0.0125, [...BRAS(s), TRONC[3]], noir), faire(`parement${s}`, 10, B(cote("avb", s), [s * 0.715, 1.5, -0.01], [0.012, 0.08, 0.08], 0.008), BA, BB, 0.0115, BRAS(s).slice(2), () => [0.55, 0.12, 1.5]));
    const gr: Champ[] = [poing(s, 0.95)]; for (let i = 0; i < 4; i++) gr.push(dans(cote("main", s), pointe([s * 0.8, 1.528 - 0.006 * i, 0.045 - 0.032 * i], [s * (0.955 - 0.012 * Math.abs(i - 1.5)), 1.47, 0.06 - 0.04 * i], 0.02, 0.003))); gr.push(dans(cote("main", s), pointe([s * 0.77, 1.49, 0.06], [s * 0.86, 1.45, 0.12], 0.02, 0.003)));
    f.push(faire(`griffe${s}`, 0, somme(0.004, ...gr), [BA[0] - 0.12, BA[1] - 0.12, BA[2] - 0.14], [BB[0] + 0.12, BB[1] + 0.05, BB[2] + 0.14], 0.0085, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], (p) => melC(lin("#1D172B"), arg, lis(0.86, 0.94, Math.abs(p[0])))));
    f.push(faire(`pantalon${s}`, 0, jambe(s, -0.014), [-0.4, 0, -0.32], [0.4, 1.05, 0.32], 0.0135, JAMBE(s).slice(0, 3), noir), chaussure(s, 0, uni("#0A0710")));
  }
  // les cheveux d'argent : toujours là, sous le chapeau ; la couronne ne se montre que quand il l'a perdu
  const cal: Champ = (x, y, z) => Math.max(galet([0, 1.93, -0.03], [0.212, 0.17, 0.19], 0.03)(x, y, z), 0.9 * (2.02 - y + 1.3 * Math.max(-0.35, z + 0.02))), meche: Champ[] = [cal]; for (const s of S) meche.push(pointe([s * 0.2, 1.97, 0.03], [s * 0.3, 1.56, -0.04], 0.05, 0.006), pointe([s * 0.2, 1.95, -0.06], [s * 0.33, 1.44, -0.14], 0.06, 0.006), pointe([s * 0.17, 1.92, -0.12], [s * 0.27, 1.36, -0.26], 0.075, 0.006), pointe([s * 0.07, 1.92, -0.17], [s * 0.1, 1.24, -0.36], 0.08, 0.006));
  f.push(faire("cheveux", 5, somme(0.006, ...meche), [-0.42, 1.18, -0.46], [0.42, 2.14, 0.3], 0.0115, [...TETE, TRONC[3]].slice(0, 1), (p) => melC(arg, vio, 0.8 * lis(1.7, 1.3, p[1])), (p) => 0.8 * lis(1.8, 1.35, p[1])));
  const cour: Champ[] = []; for (const [a, b, r] of [[[0.09, 2.04, 0.08], [0.2, 2.44, 0.02], 0.075], [[-0.1, 2.04, 0.07], [-0.23, 2.38, 0.0], 0.072], [[0, 2.05, 0.02], [-0.02, 2.56, -0.08], 0.085], [[0.1, 2.02, -0.08], [0.24, 2.4, -0.26], 0.08], [[-0.1, 2.02, -0.08], [-0.22, 2.44, -0.26], 0.08], [[0, 2.0, -0.14], [0.02, 2.32, -0.42], 0.08], [[0.17, 1.98, -0.02], [0.4, 2.2, -0.14], 0.065], [[-0.17, 1.98, -0.02], [-0.4, 2.18, -0.14], 0.065]] as Array<[V3, V3, number]>) cour.push(pointe(a, b, r, 0.006));
  f.push(faire("couronne", 5, somme(0.006, ...cour), [-0.46, 1.86, -0.48], [0.46, 2.62, 0.2], 0.0125, TETE, (p) => melC(arg, feuV, 0.75 * lis(2.18, 2.5, p[1] + 0.3 * Math.max(0, Math.abs(p[0]) - 0.15))), (p) => 0.7 * lis(2.1, 2.5, p[1])));
  // le chapeau : plus haut, cassé, le bord en lame
  const pen = (y: number): number => 0.07 * Math.max(0, y - 2.25), bord: Champ = (x, y, z) => { const r = Math.hypot(x, z + 0.01), q = 2.035 + 0.05 * (x / 0.4) ** 2 * 2 - 0.03; return Math.max(r - 0.4, Math.abs(y - q) - 0.014); }, tuyau: Champ = (x, y, z) => Math.max(Math.hypot(x - pen(y) * 1.4, z + 0.01 + pen(y)) - (0.2 + 0.07 * (y - 2.02) + 0.012 * Math.sin((y - 2.02) * 26)), Math.abs(y - 2.31) - 0.3), rub: Champ = (x, y, z) => Math.max(Math.hypot(x, z + 0.01) - 0.218, Math.abs(y - 2.085) - 0.032);
  f.push(faire("chapeau", 0, somme(0.01, bord, tuyau), [-0.46, 1.96, -0.46], [0.46, 2.66, 0.46], 0.0135, TETE, uni("#0F0B18")), faire("ruban", 10, rub, [-0.26, 2.0, -0.26], [0.26, 2.16, 0.26], 0.0115, TETE, () => [0.7, 0.16, 1.9]));
  return f;
}
/** L'homme de la règle : celui qui perd son prénom. L'ancien manteau de Minuit, recoloré, et des cheveux courts. */
function homme(): Morceau[] {
  const f = minuit().filter((m) => !["chapeau", "ruban", "medailles", "medailles2"].includes(m.nom)), t = (n: string): string => (n === "tete" || n.startsWith("poing") ? "#D9966A" : n === "manteau" ? "#2F7F8A" : n.startsWith("manche") || n.startsWith("epaulette") ? "#2F7F8A" : n.startsWith("parement") || n === "col" ? "#F2D6A0" : n === "cheveux" ? "#3A2418" : n.startsWith("pantalon") ? "#2A3252" : "#1E1A26");
  return f.map((m) => ({ ...m, c: m.c.map((_, i) => lin(t(m.nom))[i % 3]) as Float32Array }));
}
/** Mamie Tonnerre : soixante-douze ans, un chignon gris, un kimono court, un tablier rouge avec un éclair, des manches retroussées. Elle a l'air de rien. */
function mamie(): Morceau[] {
  const f: Morceau[] = [], peau = uni("#D9A27C"), gris = uni("#C9CCD8"), kim = uni("#3B4C8A");
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau), faire("cou", 0, galet([0, 1.61, -0.004], [0.072, 0.1, 0.068], R0), [-0.12, 1.48, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  f.push(faire("kimono", 0, somme(0.03, tronc(0.2, 0.19, 0.135), (x, y, z) => Math.max(Math.abs(x) - 0.21, Math.abs(z) - 0.15, y - 1.1, 0.62 - y)), [-0.36, 0.56, -0.3], [0.36, 1.64, 0.3], 0.0145, [...TRONC, ...EPAULES, JAMBE(1)[0], JAMBE(-1)[0]], (p) => (Math.abs(Math.abs(p[0]) - 0.42 * (1.6 - p[1])) < 0.02 && p[2] > 0.04 && p[1] > 1.2 ? lin("#F2E6D0") : lin("#3B4C8A")), (p) => 0.4 * lis(1.0, 0.65, p[1])));
  f.push(faire("tablier", 0, somme(0.01, galet([0, 0.98, 0.158], [0.175, 0.32, 0.012], 0.01), galet([0, 1.17, 0], [0.216, 0.034, 0.162], 0.01)), [-0.26, 0.6, -0.2], [0.26, 1.34, 0.24], 0.0115, [TRONC[0], TRONC[1], TRONC[2], JAMBE(1)[0], JAMBE(-1)[0]], (p) => { const y = p[1] - 0.96, x = p[0]; return p[2] > 0.15 && Math.abs(y) < 0.13 && Math.abs(x - (y > 0.02 ? 0.05 - 0.4 * (y - 0.02) : y > -0.02 ? 0.0 : -0.02 - 0.4 * (y + 0.02)) * -1) < 0.028 + (Math.abs(y) < 0.025 ? 0.05 : 0) ? lin("#FFD534") : lin("#D93A3F"); }));
  for (const s of S) f.push(faire(`bras${s}`, 0, bras(s, -0.006), BA, BB, 0.0125, [...BRAS(s), TRONC[3]], peau), faire(`manche${s}`, 0, B(cote("bras", s), [s * 0.31, 1.5, -0.01], [0.15, 0.09, 0.09], 0.016), BA, BB, 0.0125, [...BRAS(s).slice(0, 2), TRONC[3]], kim), faire(`poing${s}`, 0, poing(s, 0.98), BA, BB, 0.0095, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], peau), faire(`pantalon${s}`, 0, jambe(s, 0.004), [-0.4, 0, -0.32], [0.4, 1.05, 0.32], 0.0135, JAMBE(s).slice(0, 3), uni("#2A2F4E")), chaussure(s, 0, uni("#8A4A2E")));
  const cal: Champ = (x, y, z) => Math.max(galet([0, 1.91, -0.016], [0.21, 0.185, 0.196], 0.04)(x, y, z), 0.93 * (1.99 - y + 0.95 * Math.max(-0.4, z - 0.1) * (z < 0.1 ? 1 : 0.2))); f.push(faire("cheveux", 5, somme(0.02, cal, galet([0, 2.17, -0.07], [0.1, 0.085, 0.1], 0.05), pointe([-0.17, 2.24, -0.07], [0.19, 2.1, -0.05], 0.014, 0.01)), [-0.3, 1.6, -0.3], [0.3, 2.34, 0.26], 0.0115, TETE, gris)); return f;
}
/** Leur mère : une robe simple, les mêmes cheveux bruns qu'Elma, longs. */
function maman(): Morceau[] {
  const t = (n: string): string => (n === "tete" || n === "cou" || n.startsWith("gant") ? "#E8A476" : n.startsWith("botte") || n.startsWith("pied") ? "#7A4A34" : n === "cheveux" || n === "natte" ? "#4A2A1C" : n === "tour" ? "#F2D6A0" : "#B4553C"), f = iris().filter((m) => !m.nom.startsWith("epaule") && !m.nom.startsWith("genou"));
  f.push(faire("robe", 0, (x, y, z) => { const k = Math.max(0, Math.min(1, (1.2 - y) / 0.75)); return Math.max(Math.abs(x) - 0.18 - 0.09 * k, Math.abs(z) - 0.12 - 0.07 * k, y - 1.2, 0.42 - y); }, [-0.34, 0.36, -0.28], [0.34, 1.26, 0.28], 0.0145, [...TRONC, JAMBE(1)[0], JAMBE(-1)[0]], uni("#B4553C"), (p) => 0.6 * lis(1.0, 0.5, p[1])), faire("natte", 5, galet([0, 1.6, -0.17], [0.17, 0.26, 0.05], 0.03), [-0.24, 1.28, -0.26], [0.24, 1.92, -0.08], 0.0125, [TRONC[3], ...TETE], uni("#4A2A1C")), tourDeCou());
  return f.map((m) => ({ ...m, ...(m.nom === "combinaison" ? { motif: 0 } : {}), c: m.c.map((_, i) => lin(m.nom === "echarpe" ? "#F2701C" : t(m.nom))[i % 3]) as Float32Array }));
}
/** Monsieur Plume, le vieux vendeur de nouilles que personne n'arrive à toucher : chapeau de paille, barbe blanche, veste verte. */
function plume(): Morceau[] {
  const f = mamie().filter((m) => m.nom !== "cheveux").map((m) => (m.nom === "kimono" || m.nom.startsWith("manche") ? { ...m, c: m.c.map((_, i) => lin("#2F6B4F")[i % 3]) as Float32Array } : m.nom === "tablier" ? { ...m, c: m.c.map((_, i) => lin("#E9DCC0")[i % 3]) as Float32Array } : m)), b = uni("#F1F1F5");
  f.push(faire("barbe", 5, somme(0.02, galet([0, 1.665, 0.16], [0.13, 0.06, 0.06], 0.03), pointe([0, 1.65, 0.17], [0, 1.34, 0.2], 0.1, 0.02, 0.6)), [-0.2, 1.28, 0.04], [0.2, 1.78, 0.3], 0.0115, TETE, b), faire("cheveux", 5, galet([0, 1.86, -0.09], [0.212, 0.15, 0.13], 0.04), [-0.3, 1.64, -0.28], [0.3, 2.08, 0.1], 0.0115, TETE, b));
  f.push(faire("chapeau", 0, (x, y, z) => { const r = Math.hypot(x, z), h = 2.3 - r * 0.72; return Math.max(0.8 * (y - h), 0.8 * (h - 0.05 - y), r - 0.44); }, [-0.48, 1.9, -0.48], [0.48, 2.36, 0.48], 0.0125, TETE, (p) => (Math.floor(Math.hypot(p[0], p[2]) * 26) % 2 ? lin("#D9B063") : lin("#EBCB86")))); return f;
}
/** Maël, fin d'arc (Gabriel, 29 déc. : « il a changé, un mec qui a de l'aura ») : cheveux plus longs aux pointes de braise, long manteau blanc à l'ourlet de feu, le bras bandé jusqu'à l'épaule. L'écharpe orange est à part (Echarpe). */
function maelF(): Morceau[] {
  const garde = ["tete", "cou", "bras1", "bras-1", "poing1", "poing-1", "tee", "pantalon", "revers1", "revers-1", "pied1", "pied-1", "bande-1"], f = mael().filter((m) => garde.includes(m.nom)), blanc = lin("#F4EEE4"), braise: [number, number, number] = [1.15, 0.24, 0.02];
  for (const m of f) if (m.nom === "tee") m.c = m.c.map((_, i) => lin("#1A1B26")[i % 3]) as Float32Array; else if (m.nom === "pantalon") m.c = m.c.map((_, i) => lin("#1C2030")[i % 3]) as Float32Array; else if (m.nom.startsWith("pied")) m.c = m.c.map((_, i) => lin("#23222E")[i % 3]) as Float32Array;
  f.push(faire("bandeG", 3, somme(0.01, B("avbG", [0.6, 1.5, -0.01], [0.155, 0.07, 0.07]), B("brasG", [0.35, 1.5, -0.01], [0.13, 0.072, 0.072]), B("mainG", [0.752, 1.5, -0.009], [0.03, 0.073, 0.073], 0.014)), BA, BB, 0.0125, BRAS(1), uni("#1B1A22")));
  f.push(faire("manteau", 0, manteauLong(0.44, 0.15, 0.13, 6), [-0.5, 0.36, -0.42], [0.5, 1.66, 0.42], 0.0145, [...TRONC, { ...TRONC[0], a: mode(J.bassin, [0, 0.4, -0.1]), r: 0.34 }, JAMBE(1)[0], JAMBE(-1)[0], ...EPAULES], (p) => { const fl = lis(0.9, 0.5, p[1] - 0.07 * Math.sin(p[0] * 34) - 0.05 * Math.sin(p[2] * 41 + 1)); return Math.abs(p[0]) < 0.045 && p[2] > 0.05 && p[1] > 1.02 ? lin("#1A1B26") : melC(blanc, braise, fl); }, (p) => 0.95 * lis(1.0, 0.35, p[1])));
  f.push(faire("mancheD", 0, somme(0.01, B("brasD", [-0.3, 1.5, -0.01], [0.15, 0.084, 0.084]), dans("brasD", (x, y, z) => pointe([-0.4, 1.46, -0.03], [-0.52, 1.36, -0.08], 0.07, 0.008, 0.7)(x, y, z))), [BA[0], BA[1] - 0.2, BA[2] - 0.1], [BB[0], BB[1] + 0.05, BB[2] + 0.1], 0.0125, [...BRAS(-1).slice(0, 2), TRONC[3]], uni("#F4EEE4")), faire("mancheG", 0, somme(0.01, B("brasG", [0.235, 1.5, -0.01], [0.07, 0.084, 0.084]), dans("brasG", (x, y, z) => pointe([0.25, 1.47, 0.02], [0.36, 1.38, 0.05], 0.06, 0.008, 0.7)(x, y, z))), [BA[0], BA[1] - 0.2, BA[2] - 0.1], [BB[0], BB[1] + 0.05, BB[2] + 0.1], 0.0125, [...BRAS(1).slice(0, 2), TRONC[3]], uni("#F4EEE4")));
  const col: Champ[] = []; for (const s of S) col.push(pointe([s * 0.11, 1.5, -0.04], [s * 0.24, 1.76, -0.1], 0.1, 0.02, 0.35), pointe([s * 0.08, 1.52, 0.07], [s * 0.19, 1.62, 0.13], 0.06, 0.012, 0.4)); f.push(faire("col", 0, somme(0.012, ...col), [-0.34, 1.4, -0.24], [0.34, 1.84, 0.24], 0.0125, [TRONC[3]], uni("#F4EEE4")));
  f.push(faire("ceinture", 0, galet([0, 1.06, 0], [0.19, 0.03, 0.14], 0.01), [-0.24, 1.0, -0.2], [0.24, 1.12, 0.2], 0.0125, [TRONC[0], TRONC[1]], uni("#FF6A1E")));
  const cal: Champ = (x, y, z) => Math.max(galet([0, 1.895, -0.014], [0.212, 0.205, 0.196], 0.03)(x, y, z), 0.93 * (1.985 - y + 0.95 * Math.max(-0.4, z - 0.12) * (z < 0.12 ? 1 : 0.2)));
  const M_: Array<[V3, V3, number]> = [[[0.1, 2.04, 0.1], [0.24, 2.42, 0.02], 0.08], [[-0.02, 2.05, 0.1], [-0.04, 2.54, -0.02], 0.09], [[-0.13, 2.04, 0.08], [-0.3, 2.36, 0.0], 0.078], [[0.09, 2.04, -0.05], [0.2, 2.5, -0.22], 0.09], [[-0.08, 2.04, -0.05], [-0.18, 2.52, -0.24], 0.09], [[0.02, 2.0, -0.14], [0.03, 2.36, -0.46], 0.09], [[0.17, 1.98, -0.04], [0.43, 2.2, -0.18], 0.076], [[-0.17, 1.98, -0.04], [-0.43, 2.16, -0.2], 0.076], [[0.1, 1.87, -0.16], [0.24, 1.84, -0.48], 0.082], [[-0.1, 1.87, -0.16], [-0.22, 1.8, -0.5], 0.082], [[0, 1.8, -0.16], [0.02, 1.52, -0.46], 0.085], [[0.13, 2.02, 0.15], [0.07, 1.87, 0.235], 0.045], [[-0.02, 2.03, 0.16], [-0.1, 1.89, 0.235], 0.045], [[-0.15, 2.0, 0.14], [-0.225, 1.79, 0.19], 0.045], [[0.19, 1.98, 0.09], [0.235, 1.74, 0.12], 0.042]];
  const brun = lin("#241715"), tif: Champ[] = [cal, ...M_.map(([a, b, r]) => pointe(a, b, r, 0.007))];
  f.push(faire("cheveux", 5, somme(0.006, ...tif), [-0.5, 1.46, -0.56], [0.5, 2.6, 0.3], 0.0115, TETE, (p) => { let k = 0; for (const [, b, r] of M_) if (r > 0.05) k = Math.max(k, lis(0.26, 0.03, Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]))); return melC(brun, braise, k); }, (p) => 0.75 * lis(0.03, 0.3, Math.max(0, crane(p[0], p[1], p[2])))));
  return f;
}
const teinte = (l: Morceau[], t: Record<string, string>): Morceau[] => l.map((m) => { const k = Object.keys(t).find((x) => m.nom.startsWith(x)); return k ? { ...m, c: m.c.map((_, i) => lin(t[k])[i % 3]) as Float32Array } : m; });
/** Sami : seize ans, sweat vert, casquette à l'envers. */
function sami(): Morceau[] {
  const f = teinte(mael().filter((m) => m.nom !== "cheveux" && !m.nom.startsWith("bande")), { tete: "#A8693F", cou: "#A8693F", bras: "#A8693F", poing: "#A8693F", blouson: "#1F9E6A", tee: "#F2EFE8", pantalon: "#4A4F63", revers: "#3A3F52" });
  for (const s of S) f.push(faire(`manche${s}`, 0, B(cote("avb", s), [s * 0.56, 1.5, -0.01], [0.13, 0.076, 0.076]), BA, BB, 0.0125, BRAS(s), uni("#1F9E6A")));
  f.push(faire("cheveux", 5, galet([0, 1.86, -0.125], [0.205, 0.13, 0.085], 0.03), [-0.26, 1.66, -0.26], [0.26, 2.04, 0.14], 0.0115, TETE, uni("#1A1214")), faire("casquette", 0, somme(0.012, galet([0, 2.03, -0.01], [0.216, 0.085, 0.204], 0.045), galet([0, 1.975, -0.27], [0.15, 0.016, 0.1], 0.012)), [-0.28, 1.9, -0.42], [0.28, 2.16, 0.24], 0.0115, TETE, (p) => lin(p[1] < 1.985 ? "#F2B134" : "#E8503C")));
  return f;
}
/** Le petit frère d'Iris : sept ans, une capuche trop grande. */
function frere(): Morceau[] {
  const f = teinte(mael().filter((m) => m.nom !== "cheveux" && !m.nom.startsWith("bande")), { blouson: "#7FA6C8", tee: "#D7E3EE", pantalon: "#56627E", tete: "#C07F55", cou: "#C07F55", bras: "#C07F55", poing: "#C07F55" });
  for (const s of S) f.push(faire(`manche${s}`, 0, B(cote("avb", s), [s * 0.57, 1.5, -0.01], [0.15, 0.078, 0.078]), BA, BB, 0.0125, BRAS(s), uni("#7FA6C8")));
  f.push(faire("capuche", 0, (x, y, z) => creuse(galet([0, 1.86, -0.03], [0.245, 0.265, 0.235], 0.05)(x, y, z), galet([0, 1.83, 0.2], [0.185, 0.18, 0.2], 0.04)(x, y, z), 0.01), [-0.32, 1.54, -0.34], [0.32, 2.2, 0.28], 0.0125, TETE, uni("#7FA6C8")), faire("cheveux", 5, galet([0, 1.99, 0.15], [0.17, 0.045, 0.045], 0.014), [-0.24, 1.9, 0.04], [0.24, 2.08, 0.26], 0.0115, TETE, uni("#12263F")));
  return f;
}
/** Maël après sa défaite : cheveux coupés court, bandes claires jusqu'aux coudes. */
function maelC(): Morceau[] {
  const f = mael().filter((m) => m.nom !== "cheveux" && !m.nom.startsWith("bande")), brun = lin("#2B1C18"), feu = lin("#FF7A1E"), P6: V3 = [0.09, 2.13, 0.06];
  for (const s of S) f.push(faire(`bande${s}`, 3, somme(0.01, B(cote("avb", s), [s * 0.595, 1.5, -0.01], [0.15, 0.071, 0.071]), B(cote("main", s), [s * 0.775, 1.5, -0.009], [0.055, 0.076, 0.076], 0.014)), BA, BB, 0.0125, BRAS(s).slice(1), uni("#E9DCC0")));
  const cal: Champ = (x, y, z) => Math.max(galet([0, 1.9, -0.014], [0.21, 0.185, 0.194], 0.03)(x, y, z), 0.93 * (1.975 - y + 0.95 * Math.max(-0.42, z - 0.12) * (z < 0.12 ? 1 : 0.2)));
  const M_: Array<[V3, V3]> = [[[0.11, 2.05, 0.08], P6], [[-0.03, 2.05, 0.1], [-0.05, 2.15, 0.08]], [[-0.14, 2.04, 0.05], [-0.17, 2.12, 0.02]], [[0.06, 2.05, -0.07], [0.07, 2.14, -0.12]], [[-0.09, 2.05, -0.08], [-0.11, 2.14, -0.13]]];
  f.push(faire("cheveux", 5, somme(0.008, cal, ...M_.map(([a, b]) => pointe(a, b, 0.075, 0.035))), [-0.3, 1.66, -0.3], [0.3, 2.24, 0.28], 0.0115, TETE, (p) => melC(brun, feu, lis(0.085, 0.05, Math.hypot(p[0] - P6[0], p[1] - P6[1], p[2] - P6[2])))));
  return f;
}
/** Maël plein d'ombres volées : le blouson et les bandes virent au noir, il reste une braise dans les cheveux. */
const maelD = (): Morceau[] => teinte(maelC(), { blouson: "#2A1420", bande: "#1B1A22", tee: "#14121E" });
/** La petite sœur de Sami : six ans, un ciré rouge, la peau de son frère. */
const petite = (): Morceau[] => teinte(elma().filter((m) => m.nom !== "echarpe"), { cire: "#E8503C", capuche: "#E8503C", manche: "#E8503C", tete: "#A8693F", cou: "#A8693F", poing: "#A8693F", cheveux: "#1A1214", elastiques: "#F2B134", jambe: "#1F9E6A" });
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
const tourDeCou = (): Morceau => faire("echarpe", 0, somme(0.02, (x, y, z) => creuse(galet([0, 1.6, 0], [0.165, 0.06, 0.15], 0.04)(x, y, z), galet([0, 1.62, 0], [0.085, 0.2, 0.08], 0.02)(x, y, z), 0.01), galet([0.05, 1.56, 0.15], [0.05, 0.05, 0.035], 0.02)), [-0.24, 1.46, -0.22], [0.24, 1.72, 0.24], 0.0115, [TRONC[3], TRONC[4]], uni("#F2701C"));
/** Elma : huit ans, un ciré jaune trop grand, deux couettes, des bottes à pois. */
function elma(): Morceau[] {
  const f: Morceau[] = [], peau = uni("#E8A476"), ja = lin("#FFC91F"), ja2 = lin("#E39A12"), ch = lin("#4A2A1C");
  f.push(faire("tete", 0, somme(0.006, crane, oreilles), [-0.25, 1.62, -0.21], [0.25, 2.1, 0.22], 0.0115, TETE, peau));
  f.push(faire("cou", 0, galet([0, 1.61, -0.004], [0.07, 0.1, 0.066], R0), [-0.12, 1.48, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  const evase: Champ = (x, y, z) => { const k = Math.max(0, Math.min(1, (1.2 - y) / 0.5)); return Math.max(Math.abs(x) - 0.19 - 0.07 * k, Math.abs(z) - 0.13 - 0.05 * k, y - 1.2, 0.7 - y); };
  f.push(faire("cire", 0, somme(0.03, tronc(0.2, 0.18, 0.13), evase), [-0.36, 0.64, -0.3], [0.36, 1.64, 0.3], 0.0145, [...TRONC, ...EPAULES, JAMBE(1)[0], JAMBE(-1)[0]], (p) => (Math.abs(p[0]) < 0.012 && p[2] > 0.05 ? ja2 : p[1] < 0.735 ? ja2 : ja), (p) => 0.5 * lis(1.0, 0.7, p[1])));
  f.push(faire("capuche", 0, (x, y, z) => creuse(galet([0, 1.62, -0.05], [0.2, 0.085, 0.16], 0.03)(x, y, z), galet([0, 1.68, 0.03], [0.13, 0.1, 0.15], 0.03)(x, y, z), 0.01), [-0.26, 1.48, -0.26], [0.26, 1.76, 0.2], 0.0125, [TRONC[3], TRONC[4]], uni("#FFC91F")));
  for (const s of S) f.push(faire(`manche${s}`, 0, bras(s, 0.018), BA, BB, 0.0125, [...BRAS(s), TRONC[3]], (p) => (Math.abs(p[0]) > 0.69 ? ja2 : ja)), faire(`poing${s}`, 0, poing(s, 0.95), BA, BB, 0.0095, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], peau), faire(`jambe${s}`, 0, jambe(s, -0.01), [-0.4, 0, -0.32], [0.4, 1.05, 0.32], 0.0135, JAMBE(s).slice(0, 3), uni("#2B4C86")), faire(`botte${s}`, 0, B(cote("jambe", s), [s * 0.097, 0.24, 0], [0.098, 0.15, 0.1], 0.016), [-0.42, 0, -0.34], [0.42, 0.56, 0.32], 0.0125, JAMBE(s).slice(0, 3), (p) => { const u = ((p[1] * 11) % 1) - 0.5, v = (((Math.abs(p[2]) + Math.abs(p[0] - s * 0.097)) * 11) % 1) - 0.5; return u * u + v * v < 0.07 ? lin("#FFFFFF") : lin("#E8364A"); }), chaussure(s, 0, uni("#E8364A")));
  f.push(tourDeCou());
  const cas = galet([0, 1.92, -0.02], [0.214, 0.17, 0.2], 0.04), nuq = galet([0, 1.8, -0.13], [0.205, 0.12, 0.09], 0.03), vis: Champ = (x, y, z) => Math.max(Math.abs(x) - 0.196, y - 1.965, 0.05 - z), base: Champ = (x, y, z) => creuse(somme(0.01, cas, nuq)(x, y, z), vis(x, y, z), 0.008);
  const me: Champ[] = [base, ...[-0.14, -0.05, 0.04, 0.13].map((x, i) => galet([x, 1.965 - 0.008 * i, 0.187], [0.045, 0.05 + 0.006 * (i % 2), 0.03], 0.012))]; for (const s of S) me.push(galet([s * 0.262, 1.86, -0.04], [0.05, 0.05, 0.05], 0.02), galet([s * 0.295, 1.75, -0.04], [0.055, 0.1, 0.052], 0.025), galet([s * 0.305, 1.63, -0.04], [0.036, 0.06, 0.036], 0.018));
  f.push(faire("cheveux", 5, somme(0.006, ...me), [-0.38, 1.54, -0.27], [0.38, 2.14, 0.28], 0.0115, TETE, () => ch, (p) => 0.6 * lis(1.84, 1.6, p[1])));
  f.push(faire("elastiques", 0, somme(0.002, ...S.map((s) => galet([s * 0.232, 1.875, -0.04], [0.02, 0.04, 0.04], 0.012))), [-0.28, 1.8, -0.12], [0.28, 1.95, 0.04], 0.0095, TETE, uni("#E8364A")));
  return f;
}
/** Le visage : une peau fine posée sur l'avant du cube ; `uv` couvre le dessin. */
export function masque(qui: string): Morceau {
  const n = 30, p: number[] = [], i: number[] = [], uv: number[] = [];
  for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const u = a / n, v = b / n, x = -0.178 + 0.356 * u, y = 1.66 + 0.356 * v; let lo = 0.0, hi = 0.3; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (crane(x, y, m) < 0) lo = m; else hi = m; } p.push(x, y, lo + 0.0022); uv.push(u, v); }
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const q = a + b * (n + 1); i.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
  const h = habiller({ p, i }, crane, TETE, () => [1, 1, 1], () => 0), t = h.p.slice(), nt = h.n.slice(); return { ...h, nom: "visage", motif: qui.startsWith("spectre") ? 11 : 9, t, nt, c: h.c, uv: Float32Array.from(uv) } as Morceau & { uv: Float32Array };
}
