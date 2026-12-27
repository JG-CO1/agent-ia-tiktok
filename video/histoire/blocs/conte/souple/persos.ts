/**
 * SOUPLE — les deux personnages, sculptés. PUR. Coordonnées données bras en croix ; `os()` les amène dans la pose de modelage.
 *   Maël « Braise » : blouson orange court (manche droite arrachée, gauche roulée), tee-shirt sombre, pantalon marine à bande orange, bandes noires fendues de braises, chaussures blanches.
 *   Iris : combinaison cyan, plaques claires, gants sombres, bottes claires, carré noir asymétrique (écharpe : voir Echarpe).
 * Un souvenir de la chaîne reste dans la tête : un cube aux coins très ronds, un visage dessiné.
 */
import { creuse, fond, galet, habiller, maille, membre, oeuf, somme, type Champ, type Os, type Piece, type V3 } from "./corps";
import { J, MODELE, REPOS, demode, mode, qv, qc, type NomOs } from "./squelette";
export type Morceau = Piece & { nom: string; motif: number; c: Float32Array; /** repos bras en croix et sa normale : les motifs y sont dessinés */ t: Float32Array; nt: Float32Array };
const S = [1, -1], al = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const M = (o: NomOs, a: V3, b: V3, ra: number, rb: number, e = 1): Champ => membre(mode(J[o], a), mode(J[o], b), ra, rb, e);
const cote = (o: string, s: number): NomOs => (o + (s > 0 ? "G" : "D")) as NomOs;
/** Une forme décrite dans le repère de l'os (bras en croix), quelle que soit la pose de modelage. */
const dans = (o: NomOs, f: Champ): Champ => (x, y, z) => { const p = demode(J[o], [x, y, z]); return f(p[0], p[1], p[2]); };
const bone = (o: NomOs, b: V3, r: number, a: V3 = REPOS[J[o]]): Os => ({ a: mode(J[o], a), b: mode(J[o], b), j: J[o], r });
const TRONC: Os[] = [bone("bassin", [0, 1.07, 0], 0.17, [0, 0.95, 0]), bone("dos1", [0, 1.2, 0], 0.16), bone("dos2", [0, 1.32, 0], 0.17), bone("torse", [0, 1.5, 0], 0.19), bone("cou", [0, 1.63, 0], 0.08)];
const BRAS = (s: number): Os[] => [bone(cote("clav", s), [s * 0.17, 1.5, 0], 0.09, [s * 0.09, 1.5, 0]), bone(cote("bras", s), [s * 0.465, 1.5, -0.01], 0.062), bone(cote("avb", s), [s * 0.73, 1.5, -0.01], 0.052), bone(cote("main", s), [s * 0.86, 1.5, -0.01], 0.06, [s * 0.75, 1.5, -0.01])];
const JAMBE = (s: number): Os[] => [bone(cote("cuisse", s), [s * 0.1, 0.54, 0.005], 0.1), bone(cote("jambe", s), [s * 0.1, 0.11, 0], 0.075), bone(cote("pied", s), [s * 0.1, 0.04, 0.1], 0.07), bone(cote("orteil", s), [s * 0.1, 0.035, 0.2], 0.05)];
const TETE: Os[] = [bone("tete", [0, 2, 0], 0.2)], CORPS = [...TRONC, ...BRAS(1), ...BRAS(-1), ...JAMBE(1), ...JAMBE(-1)];
/** Plis du tissu : de petites vagues, plus fortes près des articulations. */
const plis = (f: Champ, a: number, ou: (x: number, y: number, z: number) => number): Champ => (x, y, z) => { const v = f(x, y, z); if (v > 0.05 || v < -0.05) return v; const k = ou(x, y, z); return k < 0.02 ? v : v + a * k * (Math.sin(y * 62 + x * 38 + 9 * z + 2.2 * Math.sin(x * 21 + z * 17)) * 0.6 + Math.sin(y * 34 - x * 47 + z * 41) * 0.4); };
const pres = (o: NomOs, r: number) => { const c = MODELE.p[J[o]]; return (x: number, y: number, z: number) => Math.exp(-(((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) / (r * r))); };

/** Poing serré : la paume, quatre doigts repliés, le pouce par-dessus. */
const poing = (s: number, k = 1): Champ => { const X = (x: number) => s * (0.735 + x * k), f: Champ[] = [galet([X(0.055), 1.503, -0.008], [0.046 * k, 0.036 * k, 0.047 * k], 0.026 * k), membre([X(-0.03), 1.5, -0.01], [X(0.03), 1.5, -0.01], 0.034 * k, 0.038 * k)]; for (let i = 0; i < 4; i++) { const z = -0.045 * k - 0.004 + i * 0.0245 * k; f.push(membre([X(0.082), 1.518, z], [X(0.106), 1.5 + (i === 1 ? 0.003 : 0), z], 0.0165 * k, 0.0165 * k), membre([X(0.106), 1.5, z], [X(0.092), 1.474, z], 0.0165 * k, 0.015 * k), membre([X(0.092), 1.474, z], [X(0.06), 1.468, z], 0.015 * k, 0.014 * k)); } f.push(membre([X(0.03), 1.488, 0.036 * k], [X(0.074), 1.466, 0.045 * k], 0.018 * k, 0.0165 * k), membre([X(0.074), 1.466, 0.045 * k], [X(0.096), 1.463, 0.016 * k], 0.0165 * k, 0.0145 * k)); return dans(cote("main", s), somme(0.008, ...f)); };
const bras = (s: number, k: number): Champ => somme(0.03, M(cote("bras", s), [s * 0.212, 1.5, -0.01], [s * 0.25, 1.492, -0.01], 0.064 * k, 0.06 * k), M(cote("bras", s), [s * 0.26, 1.5, -0.01], [s * 0.45, 1.5, -0.01], 0.05 * k, 0.041 * k), M(cote("bras", s), [s * 0.31, 1.506, 0.012], [s * 0.38, 1.503, 0.01], 0.043 * k, 0.04 * k), M(cote("avb", s), [s * 0.475, 1.5, -0.01], [s * 0.56, 1.503, -0.006], 0.041 * k, 0.048 * k), M(cote("avb", s), [s * 0.56, 1.503, -0.006], [s * 0.73, 1.5, -0.01], 0.047 * k, 0.031 * k));
/** La tête : cube très rond, joues pleines, menton plus fin. */
export const crane = (fin: number): Champ => { const g = galet([0, 1.868, 0.012], [0.17, 0.198, 0.168], 0.15), n = oeuf([0, 1.816, 0.178], [0.019, 0.023, 0.03]); return (x, y, z) => { const b = Math.max(0, Math.min(1, (1.86 - y) / 0.19)), k = 1 - fin * b * b * (3 - 2 * b); return fond(g(x / k, y, (z - 0.012) / (1 - fin * 0.35 * b) + 0.012) * 0.92, n(x, y, z), 0.02); }; };
const oreilles = (x: number, y: number, z: number): number => Math.min(...S.map((s) => oeuf([s * 0.172, 1.838, -0.005], [0.022, 0.042, 0.03])(x, y, z)));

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

const TORSE = (k: number, t: number): Champ => somme(0.07, oeuf([0, 1.37, -0.006], [0.168 * k, 0.175, 0.112 * k]), membre([-0.115 * k, 1.485, -0.012], [0.115 * k, 1.485, -0.012], 0.062, 0.062), oeuf([0, 1.2, -0.002], [0.132 * t, 0.16, 0.098 * t]), oeuf([0, 1.05, -0.004], [0.142 * t, 0.12, 0.105 * t]));
const cache = new Map<string, Morceau[]>();
export function morceaux(qui: string): Morceau[] { const v = cache.get(qui); if (v) return v; const m = qui === "mael" ? mael() : iris(); cache.set(qui, m); return m; }
const B0: V3 = [-0.62, 0.0, -0.3], B1: V3 = [0.62, 1.62, 0.52], tetA: V3 = [-0.3, 1.58, -0.36], tetB: V3 = [0.3, 2.3, 0.3];

function mael(): Morceau[] {
  const peau = uni("#E8A476"), f: Morceau[] = [];
  f.push(faire("tete", 0, (x, y, z) => fond(crane(0.2)(x, y, z), oreilles(x, y, z), 0.012), [-0.24, 1.6, -0.2], [0.24, 2.12, 0.24], 0.0105, TETE, peau));
  f.push(faire("cou", 0, somme(0.05, membre([0, 1.5, -0.014], [0, 1.7, 0.0], 0.074, 0.066), membre([-0.1, 1.485, -0.016], [0.1, 1.485, -0.016], 0.056, 0.056)), [-0.2, 1.4, -0.12], [0.2, 1.74, 0.12], 0.014, [TRONC[3], TRONC[4], ...TETE], peau));
  for (const s of S) f.push(faire(`bras${s}`, 0, bras(s, 1.06), B0, B1, 0.013, [...BRAS(s), TRONC[3]], peau), faire(`poing${s}`, 0, poing(s, 1.14), B0, B1, 0.0085, [BRAS(s)[3], { ...BRAS(s)[2], r: 0.035 }], peau));
  for (const s of S) f.push(faire(`bande${s}`, 3, somme(0.012, M(cote("avb", s), [s * 0.545, 1.503, -0.007], [s * 0.6, 1.503, -0.007], 0.0555, 0.055), M(cote("avb", s), [s * 0.6, 1.503, -0.007], [s * 0.735, 1.5, -0.01], 0.055, 0.041), M(cote("main", s), [s * 0.735, 1.5, -0.01], [s * 0.775, 1.501, -0.009], 0.046, 0.05)), B0, B1, 0.0115, BRAS(s).slice(2), uni("#1B1A22")));
  const tee = TORSE(1, 0.98);
  f.push(faire("tee", 0, plis(somme(0.03, tee, oeuf([0.07, 1.41, 0.07], [0.08, 0.055, 0.045]), oeuf([-0.07, 1.41, 0.07], [0.08, 0.055, 0.045])), 0.004, () => 0.8), [-0.26, 0.92, -0.2], [0.26, 1.58, 0.2], 0.0145, [...TRONC, BRAS(1)[0], BRAS(-1)[0]], uni("#2A3252")));
  // le blouson : court, ouvert, la manche gauche roulée, la droite arrachée
  const corps = somme(0.05, (x, y, z) => TORSE(1.1, 1.12)(x, y, z) - 0.016, membre([-0.125, 1.49, -0.012], [0.125, 1.49, -0.012], 0.082, 0.082)), mG = somme(0.03, M("brasG", [0.19, 1.5, -0.01], [0.41, 1.5, -0.01], 0.088, 0.07), M("brasG", [0.405, 1.5, -0.01], [0.425, 1.5, -0.01], 0.079, 0.079)), mD = M("brasD", [-0.19, 1.5, -0.01], [-0.29, 1.5, -0.01], 0.088, 0.078);
  const col: Champ = (x, y, z) => { const r = Math.hypot(x, (z + 0.012) * 1.05), h = 1.556 + 0.02 * lis(0.06, -0.08, z); return Math.hypot(Math.max(0, Math.abs(y - h) - 0.018), r - 0.1) - 0.017; };
  const bl: Champ = (x, y, z) => { let v = fond(corps(x, y, z), mG(x, y, z), 0.05); const [px, py, pz] = demode(J.brasD, [x, y, z]), an = Math.atan2(pz + 0.01, py - 1.5); v = fond(v, Math.max(mD(x, y, z), -px - 0.262 - 0.02 * Math.abs(((an * 2.2 + 20) % 1) - 0.5) * 2), 0.05); v = Math.max(v, 1.125 - y + 0.012 * Math.sin(x * 9)); v = Math.min(v, col(x, y, z)); const w = 0.034 + 0.05 * lis(1.4, 1.1, y) + 0.03 * lis(1.44, 1.56, y); return creuse(v, galet([0, 1.33, 0.22], [w, 0.34, 0.185], 0.014)(x, y, z), 0.012); };
  f.push(faire("blouson", 1, plis(bl, 0.0075, (x, y, z) => 0.25 + 0.9 * pres("brasG", 0.14)(x, y, z) + 0.8 * pres("brasD", 0.13)(x, y, z) + 0.7 * pres("avbG", 0.12)(x, y, z) + 0.6 * lis(1.3, 1.14, y)), [-0.46, 1.07, -0.24], [0.52, 1.64, 0.3], 0.0125, [...TRONC, ...BRAS(1).slice(0, 3), ...BRAS(-1).slice(0, 2)], uni("#EE5F1C"), (p) => 0.75 * lis(1.24, 1.12, p[1]) * lis(0.3, 0.2, Math.abs(p[0]))));
  const jambe = (s: number): Champ => somme(0.04, M(cote("cuisse", s), [s * 0.09, 0.95, -0.004], [s * 0.1, 0.56, 0.006], 0.105, 0.081), M(cote("jambe", s), [s * 0.1, 0.53, 0.008], [s * 0.1, 0.2, -0.004], 0.081, 0.075), M(cote("jambe", s), [s * 0.1, 0.2, -0.004], [s * 0.1, 0.165, -0.004], 0.079, 0.074)), han = somme(0.05, galet([0, 1.0, -0.006], [0.15, 0.075, 0.108], 0.07), oeuf([0.066, 0.95, -0.055], [0.085, 0.085, 0.07]), oeuf([-0.066, 0.95, -0.055], [0.085, 0.085, 0.07]));
  f.push(faire("pantalon", 2, plis(somme(0.045, han, jambe(1), jambe(-1)), 0.0085, (x, y, z) => 0.3 + pres("jambeG", 0.17)(x, y, z) + pres("jambeD", 0.17)(x, y, z) + 0.9 * pres("piedG", 0.2)(x, y, z) + 0.9 * pres("piedD", 0.2)(x, y, z)), [-0.36, 0.06, -0.3], [0.36, 1.12, 0.34], 0.0145, [TRONC[0], TRONC[1], ...JAMBE(1).slice(0, 2), ...JAMBE(-1).slice(0, 2)], uni("#28304F")));
  for (const s of S) f.push(chaussure(s, 4, uni("#F2EFE8"), 0.0));
  // les cheveux : des mèches franches, jetées en arrière, une seule pointe brûlée
  const tif: Champ[] = [(x, y, z) => Math.max(galet([0, 1.882, -0.012], [0.184, 0.202, 0.168], 0.12)(x, y, z), 0.9 * (1.93 - y + 1.05 * (z - 0.05)) )], pte: V3[] = [];
  const M_: Array<[V3, V3, V3, number]> = [[[0.01, 2.02, 0.1], [0.05, 2.17, 0.07], [0.02, 2.27, -0.07], 0.082], [[0.1, 2.0, 0.08], [0.19, 2.11, 0.04], [0.23, 2.2, -0.08], 0.074], [[-0.1, 2.0, 0.08], [-0.17, 2.12, 0.04], [-0.2, 2.22, -0.1], 0.074], [[0.05, 2.02, -0.02], [0.1, 2.18, -0.08], [0.09, 2.29, -0.23], 0.084], [[-0.06, 2.02, -0.02], [-0.09, 2.17, -0.1], [-0.1, 2.26, -0.26], 0.08], [[0.13, 1.96, -0.05], [0.23, 2.03, -0.12], [0.27, 2.08, -0.25], 0.07], [[-0.13, 1.96, -0.05], [-0.23, 2.02, -0.13], [-0.26, 2.06, -0.26], 0.07], [[0, 1.98, -0.12], [0.02, 2.07, -0.25], [0.0, 2.09, -0.39], 0.08], [[0.09, 1.88, -0.13], [0.15, 1.91, -0.25], [0.18, 1.89, -0.35], 0.066], [[-0.09, 1.88, -0.13], [-0.14, 1.9, -0.26], [-0.17, 1.88, -0.36], 0.066], [[0.03, 1.78, -0.14], [0.05, 1.74, -0.22], [0.05, 1.67, -0.28], 0.058], [[-0.08, 1.77, -0.12], [-0.11, 1.72, -0.18], [-0.12, 1.66, -0.24], 0.05], [[0.16, 1.93, 0.05], [0.2, 1.88, 0.08], [0.212, 1.8, 0.09], 0.036], [[-0.16, 1.93, 0.05], [-0.2, 1.88, 0.08], [-0.212, 1.8, 0.09], 0.036], [[0.07, 2.02, 0.12], [0.13, 1.995, 0.19], [0.155, 1.925, 0.2], 0.05], [[-0.02, 2.03, 0.13], [-0.055, 1.99, 0.21], [-0.1, 1.925, 0.215], 0.052], [[-0.12, 2.0, 0.11], [-0.18, 1.96, 0.15], [-0.2, 1.88, 0.14], 0.044]];
  for (const [a, c, b, r] of M_) { const q = (t: number): V3 => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) as V3; for (let i = 0; i < 4; i++) { const u = i / 4, v = (i + 1) / 4, e = (t: number): number => r * (1 - t ** 1.7) + 0.005; tif.push(membre(q(u), q(v), e(u), e(v), 0.85)); } pte.push(b); }
  const brun = lin("#2B1C18"), feu = lin("#FF7A1E"), P6 = pte[3]; f.push(faire("cheveux", 5, somme(0.03, ...tif), [-0.32, 1.58, -0.44], [0.32, 2.34, 0.3], 0.0105, TETE, (p) => melC(brun, feu, lis(0.15, 0.07, Math.hypot(p[0] - P6[0], p[1] - P6[1], p[2] - P6[2]))), (p) => { const d = Math.max(0, crane(0)(p[0], p[1], p[2])); return 0.75 * lis(0.03, 0.2, d); }));
  return f;
}
function chaussure(s: number, motif: number, c: () => [number, number, number], haut: number): Morceau {
  const x = s * 0.1, f = somme(0.03, M(cote("pied", s), [x, 0.074, -0.045], [x, 0.066, 0.07], 0.062, 0.057), M(cote("orteil", s), [x * 1.04, 0.058, 0.135], [x * 1.08, 0.05, 0.195], 0.057, 0.05), M(cote("pied", s), [x, 0.11, -0.018], [x, 0.17 + haut, -0.008], 0.058, 0.06)), q: Champ = dans(cote("pied", s), (a, y, z) => Math.max(-0.004 - y, 0)), sem: Champ = (a, y, z) => { const m = q(a, y, z); return Math.max(f(a, y, z), m > 0 ? m : -1); };
  const p = MODELE.p[J[cote("pied", s)]]; return faire(`pied${s}`, motif, sem, [p[0] - 0.12, p[1] - 0.14, p[2] - 0.13], [p[0] + 0.12, p[1] + 0.32, p[2] + 0.3], 0.0105, JAMBE(s).slice(1), c);
}

function iris(): Morceau[] {
  const peau = uni("#C07F55"), f: Morceau[] = [], cy = uni("#14B4D2");
  f.push(faire("tete", 0, (x, y, z) => fond(crane(0.27)(x, y, z), oreilles(x, y, z), 0.012), [-0.24, 1.6, -0.2], [0.24, 2.12, 0.24], 0.0105, TETE, peau));
  f.push(faire("cou", 0, membre([0, 1.48, -0.012], [0, 1.7, 0.0], 0.06, 0.054), [-0.12, 1.4, -0.12], [0.12, 1.74, 0.12], 0.013, [TRONC[3], TRONC[4], ...TETE], peau));
  const buste = somme(0.05, oeuf([0, 1.37, -0.008], [0.15, 0.165, 0.1]), membre([-0.115, 1.488, -0.012], [0.115, 1.488, -0.012], 0.05, 0.05), oeuf([0, 1.2, -0.002], [0.13, 0.17, 0.1]), oeuf([0, 1.0, -0.006], [0.15, 0.13, 0.112]), oeuf([0, 1.36, 0.03], [0.135, 0.12, 0.078]));
  const jambe = (s: number): Champ => somme(0.035, M(cote("cuisse", s), [s * 0.092, 0.95, -0.004], [s * 0.1, 0.55, 0.008], 0.1, 0.077), M(cote("jambe", s), [s * 0.1, 0.52, 0.008], [s * 0.1, 0.36, -0.01], 0.076, 0.075), M(cote("jambe", s), [s * 0.1, 0.36, -0.01], [s * 0.1, 0.12, -0.008], 0.07, 0.045));
  const br = somme(0.04, bras(1, 1.06), bras(-1, 1.06));
  f.push(faire("combinaison", 6, plis(somme(0.045, buste, jambe(1), jambe(-1), br), 0.0055, (x, y, z) => 0.18 + pres("jambeG", 0.12)(x, y, z) + pres("jambeD", 0.12)(x, y, z) + pres("avbG", 0.1)(x, y, z) + pres("avbD", 0.1)(x, y, z) + 0.6 * lis(0.1, 0, Math.abs(y - 1.13))), B0, [0.62, 1.6, 0.52], 0.0138, CORPS, cy));
  for (const s of S) f.push(faire(`gant${s}`, 7, somme(0.015, poing(s, 1.08), M(cote("avb", s), [s * 0.6, 1.503, -0.007], [s * 0.735, 1.5, -0.01], 0.053, 0.042)), B0, B1, 0.0085, BRAS(s).slice(2), uni("#152A45")));
  for (const s of S) { const x = s * 0.1; f.push(faire(`botte${s}`, 8, somme(0.02, M(cote("jambe", s), [x, 0.33, -0.01], [x, 0.14, -0.008], 0.083, 0.06), M(cote("jambe", s), [x, 0.335, -0.01], [x, 0.325, -0.01], 0.09, 0.09)), [-0.4, 0, -0.3], [0.4, 0.55, 0.3], 0.0115, JAMBE(s).slice(0, 3), uni("#D7E3EE")), chaussure(s, 8, uni("#D7E3EE"), 0)); }
  // le tour de cou, clair et épais
  f.push(faire("tour", 0, plis(somme(0.02, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = (i / 12) * 2 * Math.PI, b = ((i + 1) / 12) * 2 * Math.PI, P = (t: number): V3 => [0.082 * Math.cos(t), 1.568 + 0.014 * Math.sin(t * 2) - 0.02 * Math.sin(t), -0.004 + 0.082 * Math.sin(t)]; return membre(P(a), P(b), 0.036, 0.036); })), 0.006, () => 1), [-0.18, 1.46, -0.18], [0.18, 1.68, 0.18], 0.0115, [TRONC[3], TRONC[4]], uni("#F3F6FA")));
  // le carré : long à droite, court à gauche, une frange en biais, une mèche cyan
  const cas = galet([0, 1.892, -0.012], [0.194, 0.206, 0.18], 0.125), nuq = galet([0, 1.77, -0.075], [0.172, 0.115, 0.115], 0.075), vis: Champ = (x, y, z) => { const fr = 1.945 - 0.16 * (x + 0.02) + 0.012 * Math.sin(x * 70), d = Math.max(y - fr, 0.075 - z, Math.abs(x) - 0.168); return d; };
  const mec: Champ[] = [cas, nuq, membre([-0.168, 1.94, 0.055], [-0.178, 1.665, 0.095], 0.047, 0.014), membre([-0.165, 1.9, -0.01], [-0.18, 1.63, 0.02], 0.055, 0.02), membre([0.17, 1.94, 0.055], [0.185, 1.79, 0.09], 0.04, 0.01), membre([0.165, 1.9, -0.02], [0.18, 1.72, -0.02], 0.05, 0.02), membre([0.11, 1.75, -0.13], [0.12, 1.655, -0.17], 0.055, 0.012), membre([0, 1.75, -0.15], [0.0, 1.63, -0.19], 0.06, 0.012), membre([-0.11, 1.75, -0.13], [-0.13, 1.63, -0.16], 0.055, 0.012)], frange = somme(0.012, membre([0.08, 2.04, 0.125], [0.15, 1.905, 0.178], 0.045, 0.01), membre([0.02, 2.05, 0.13], [0.07, 1.9, 0.2], 0.05, 0.01), membre([-0.04, 2.05, 0.13], [-0.02, 1.9, 0.205], 0.05, 0.01), membre([-0.09, 2.03, 0.12], [-0.115, 1.875, 0.19], 0.05, 0.01));
  const base = somme(0.03, ...mec), tif: Champ = (x, y, z) => fond(creuse(base(x, y, z), vis(x, y, z), 0.02), frange(x, y, z), 0.012), nuit = lin("#12263F"), cya = lin("#22D3EE");
  f.push(faire("cheveux", 5, tif, tetA, [0.3, 2.16, 0.3], 0.0105, TETE, (p) => melC(nuit, cya, lis(-0.14, -0.16, p[0]) * lis(0.03, 0.06, p[2]) * lis(1.98, 1.9, p[1])), (p) => 0.8 * lis(1.84, 1.64, p[1])));
  void al; return f;
}
/** Le visage : une peau fine posée sur l'avant du crâne ; `uv` couvre le dessin. */
export function masque(qui: string): Morceau {
  const f = crane(qui === "mael" ? 0.2 : 0.27), n = 44, p: number[] = [], i: number[] = [], uv: number[] = [];
  for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const u = a / n, v = b / n, x = -0.158 + 0.316 * u, y = 1.68 + 0.316 * v; let lo = 0.0, hi = 0.3; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (f(x, y, m) < 0) lo = m; else hi = m; } p.push(x, y, lo + 0.0022); uv.push(u, v); }
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const q = a + b * (n + 1); i.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
  const h = habiller({ p, i }, f, TETE, () => [1, 1, 1], () => 0), t = h.p.slice(), nt = h.n.slice(); return { ...h, nom: "visage", motif: 9, t, nt, c: h.c, uv: Float32Array.from(uv) } as Morceau & { uv: Float32Array };
}
