/**
 * Bruitages du Short « Le marché aux défauts » (marche-defauts, monde defauts) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   l'élastique : tend (image 0), clac, vrille, plop ; les pièces : piece-1..3, roule ; la maladresse : couic-1..3, patatras (sa chute : LE son du film), releve, lacet, rire, serre ;
 *   le marché : bouilloire, casseroles, ronron, reveil, ventouse, etiquette, chut ; premier rang : verre-tombe, eau, glisse, boule, domino-1/2, flash ; l'étal : sourcil, panneau, ficelle, pas-net ;
 *   parfaite : tink, goutte, parfait ; la main : main (deux notes), vide (une seule), poche ; vendue : plie, osier, etoffe, tictac ; cling : grince, roulette, tourne, cling ;
 *   l'effet : montee, suspens, tessons, tesson-1..3, assiette, attrape ; le pas : trebuche, rattrape ; fin : souleve, question ; pas-1/2, applaudis. Boucles (8 s) : marche, chemin, cuisine, nuit.
 * Générés par `npx tsx scripts/gen-sfx-defauts.ts` dans video/public/sfx/defauts/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, cloche, PARTIELS_CHAUDE, mf, nappe, pizz, murmure, passeBas, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.6], [4.7, 0.2, 0.4]], FAIENCE: Partiel[] = [[1, 1, 1], [1.83, 0.55, 0.7], [2.92, 0.4, 0.5], [4.4, 0.2, 0.3]];
type C = Array<[Float32Array, number, number]>;
const pile = (d: number, L: C, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of L) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const grain = (d: number, g: number, a: number, b: number, v = 0.5, q = 0.9) => bande(d, g, (t) => a + ((b - a) * t) / d, q, (t) => cloc(t, d) * v);
const rape = (p: number) => 2 * ((p / TAU) % 1) - 1;

// ------------------------------------------------------------------ L'élastique
/** Image 0 : on tire un cran de plus ; la laine couine et se tend. */
const tend = () => pile(0.62, [[clic(1900, 701001, 0.008), 0, 0.9], [coup(190, 0.03, 160), 0, 0.8], [osc(0.5, (t) => 240 + 620 * (t / 0.5) ** 1.6 + 30 * Math.sin(TAU * 38 * t), (t) => (0.35 + 0.5 * t) * Math.min(1, (0.5 - t) / 0.03), (p) => 0.6 * Math.sin(p) + 0.25 * rape(p)), 0, 0.55], [bande(0.5, 701002, (t) => 1400 + 2600 * t, 1.2, (t) => 0.4 * t + 0.1), 0, 0.7]], 0.0006, 0.04);
/** Il lâche. */
const clac = () => fondu(salle(pile(0.7, [[clic(3400, 701010, 0.012), 0, 1], [clic(1300, 701011, 0.02), 0, 1], [coup(120, 0.05, 260), 0, 1], [osc(0.45, (t) => 180 + 90 * Math.sin(TAU * 21 * t) * expo(t, 0.16), (t) => expo(t, 0.13) * 0.6), 0.012, 0.9]]), 0.14, 0.7, 0.1), 0.0004, 0.12);
/** Trois pirouettes. */
const vrille = () => pile(0.5, [[osc(0.44, (t) => 620 + 700 * cloc(t, 0.44) + 160 * Math.sin(TAU * 7 * t), (t) => cloc(t, 0.44) * 0.35), 0, 1], [bande(0.44, 701020, (t) => 1500 + 900 * Math.sin(TAU * 7 * t), 1, (t) => cloc(t, 0.44) * 0.45), 0, 1]], 0.006, 0.05);
const osier = (g: number, v = 1) => { const b = buf(0.5), r = rng(g); for (let k = 0; k < 14; k++) ajouter(b, clic(900 + 1900 * r(), g + 1 + k, 0.004 + 0.006 * r()), 0.24 * (k / 14) ** 1.4, v * (0.3 + 0.6 * r()) * (1 - k / 17)); return b; };
const plop = () => pile(0.6, [[osc(0.12, (t) => 300 + 2300 * t, (t) => cloc(t, 0.12)), 0, 0.9], [coup(105, 0.05, 60), 0.03, 0.9], [osier(701030), 0.03, 0.8]], 0.001, 0.12);
// ------------------------------------------------------------------ Les pièces
const pieceB = (n: number) => pile(0.7, [[cloche([2350, 2640, 2960][n], 0.5, METAL, 0.12, { frappe: 0.4, brillance: 12000 }), 0, 0.8], [cloche([3120, 3390, 3700][n], 0.35, METAL, 0.07, { frappe: 0.3, brillance: 13000 }), 0.05, 0.4], [clic(4200, 702001 + n, 0.004), 0, 0.6]], 0.0006, 0.2);
const rouleB = () => { const b = buf(1.7), r = rng(702010); for (let k = 0; k < 4; k++) ajouter(b, cloche(2500 + 200 * k, 0.3, METAL, 0.06, { frappe: 0.4 }), [0, 0.16, 0.27, 0.35][k], 0.6 - 0.1 * k); ajouter(b, bande(1.25, 702011, (t) => 3300 + 500 * Math.sin(TAU * (9 - 4 * t) * t), 1.6, (t) => 0.35 * Math.min(1, t / 0.1) * (1 - t / 1.3)), 0.38); for (let k = 0; k < 24; k++) ajouter(b, clic(4200 + 900 * r(), 702012 + k, 0.002), 0.4 + 0.05 * k, 0.3 * (1 - k / 26)); return fondu(b, 0.0006, 0.25); };
// ------------------------------------------------------------------ La maladresse : une voix de laine, sans mot
const couic = (n: number) => { const [a, b, c] = [[620, 980, 0.2], [760, 560, 0.24], [540, 1240, 0.16]][n]; return pile(c + 0.12, [[osc(c, (t) => a + ((b - a) * t) / c + 24 * Math.sin(TAU * 27 * t), (t) => cloc(t, c) ** 0.7 * 0.6, (p) => 0.7 * Math.sin(p) + 0.25 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0, 1], [bande(c, 703001 + n, () => 2100, 1, (t) => cloc(t, c) * 0.12), 0, 1]], 0.004, 0.06); };
/** Elle tombe : deux pieds, un ventre, un petit « ouf » de laine. */
const patatras = () => pile(0.95, [[coup(210, 0.022, 80), 0, 0.7], [coup(185, 0.022, 80), 0.09, 0.7], [coup(92, 0.07, 70), 0.2, 1], [bande(0.22, 703010, (t) => 700 - 900 * t, 0.7, (t) => expo(t, 0.06)), 0.2, 0.9], [osc(0.42, (t) => 210 + 130 * Math.sin(TAU * 13 * t) * expo(t, 0.14), (t) => cloc(t, 0.42) * 0.45), 0.24, 0.8], [osc(0.14, (t) => 640 - 1900 * t, (t) => cloc(t, 0.14) * 0.3), 0.27, 1]], 0.001, 0.15);
const releve = () => pile(0.55, [[pizz(65, 0.3, 1), 0, 0.5], [pizz(69, 0.3, 1), 0.09, 0.5], [pizz(74, 0.35, 1), 0.18, 0.6], [osc(0.12, (t) => 700 + 3400 * t, (t) => cloc(t, 0.12) * 0.25), 0.2, 1]], 0.001, 0.12);
const lacet = () => pile(0.42, [[grain(0.3, 703030, 1800, 3800, 0.5), 0, 1], [clic(2500, 703031, 0.006), 0.28, 0.8]], 0.003, 0.06);
const rire = (g: number, h: number) => { const b = buf(0.95), r = rng(g); for (let k = 0; k < 6; k++) { const f = h * (1 + 0.09 * r()) * (1 - 0.03 * k); ajouter(b, osc(0.1, (t) => f * (1.15 - 1.6 * t), (t) => cloc(t, 0.1) * 0.5, (p) => 0.65 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0.128 * k, 0.9 - 0.08 * k); } return fondu(b, 0.003, 0.1); };
const serre = () => pile(0.75, [[grain(0.4, 703050, 600, 1100, 0.55, 0.8), 0, 1], [coup(80, 0.06, 30), 0.14, 0.9], [osc(0.2, (t) => 520 + 800 * t, (t) => cloc(t, 0.2) * 0.25), 0.2, 1]], 0.006, 0.15);
// ------------------------------------------------------------------ Le marché
const bouilloire = () => pile(1.15, [[osc(1.05, (t) => 1500 + 900 * Math.min(1, t / 0.3) + 60 * Math.sin(TAU * 24 * t) - 1300 * Math.max(0, t - 0.75), (t) => Math.min(1, t / 0.12) * Math.min(1, (1.05 - t) / 0.3) * 0.32), 0, 1], [bande(1.05, 704001, () => 4300, 0.8, (t) => cloc(t, 1.05) * 0.4), 0, 1]], 0.01, 0.12);
const casseroles = () => { const b = buf(1.0), r = rng(704010); for (let k = 0; k < 11; k++) ajouter(b, cloche(420 + 900 * r(), 0.3, METAL, 0.05 + 0.05 * r(), { frappe: 0.6 }), 0.075 * k * (0.8 + 0.4 * r()), 0.35 + 0.4 * r()); return fondu(b, 0.001, 0.25); };
const ronron = () => pile(1.0, [[osc(0.95, () => 58, (t) => cloc(t, 0.95) * (0.55 + 0.45 * Math.sin(TAU * 23 * t)), (p) => 0.6 * Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.25 * Math.sin(4 * p)), 0, 1], [bande(0.95, 704020, () => 420, 0.8, (t) => cloc(t, 0.95) * 0.35 * (0.5 + 0.5 * Math.sin(TAU * 23 * t))), 0, 1]], 0.02, 0.2);
const reveil = () => { const b = buf(0.8); for (let k = 0; k < 13; k++) ajouter(b, cloche(k % 2 ? 1900 : 2260, 0.14, METAL, 0.04, { frappe: 0.5, brillance: 11000 }), 0.045 * k, 0.55); return fondu(b, 0.001, 0.18); };
const ventouse = () => { const b = buf(0.8); for (let k = 0; k < 3; k++) { ajouter(b, osc(0.09, (t) => 260 + 1500 * t, (t) => cloc(t, 0.09) * 0.6), 0.2 * k); ajouter(b, bande(0.1, 704040 + k, () => 900, 0.9, (t) => cloc(t, 0.1) * 0.35), 0.2 * k + 0.03); } return fondu(b, 0.003, 0.12); };
const etiquetteB = () => pile(0.32, [[grain(0.14, 704050, 2300, 1500, 0.6), 0, 1], [clic(1500, 704051, 0.008), 0.1, 0.8]], 0.002, 0.06);
const chut = () => pile(0.5, [[osc(0.26, (t) => 1180 + 300 * Math.sin(TAU * 3 * t), (t) => cloc(t, 0.26) * 0.3), 0.04, 1], [grain(0.3, 704060, 1500, 2600, 0.35), 0, 1]], 0.004, 0.08);
// ------------------------------------------------------------------ Premier rang
const verreTombe = () => fondu(salle(pile(0.8, [[cloche(1750, 0.5, VERRE, 0.12, { frappe: 0.6 }), 0, 0.9], [cloche(1690, 0.3, VERRE, 0.07, { frappe: 0.5 }), 0.13, 0.5], [cloche(1810, 0.3, VERRE, 0.06, { frappe: 0.5 }), 0.21, 0.35], [coup(210, 0.02, 60), 0, 0.5]]), 0.12, 0.75, 0.1), 0.0006, 0.15);
const eau = () => { const b = buf(0.9), r = rng(705010); ajouter(b, bande(0.42, 705011, (t) => 1900 - 1800 * t, 0.7, (t) => cloc(t, 0.42) ** 0.7 * 0.8), 0); for (let k = 0; k < 10; k++) { const f = 700 + 900 * r(); ajouter(b, osc(0.05, (t) => f + 9000 * t, (t) => cloc(t, 0.05) * 0.4), 0.16 + 0.06 * k, 1 - k / 12); } return fondu(b, 0.002, 0.15); };
const glisseB = () => pile(0.45, [[osc(0.26, (t) => 420 + 900 * t, (t) => cloc(t, 0.26) * 0.35), 0, 1], [grain(0.24, 705020, 1200, 2600, 0.6), 0, 1], [coup(110, 0.04, 70), 0.26, 0.9]], 0.002, 0.08);
/** Une boule de laine descend cinq marches. */
const boule = () => { const b = buf(1.2); for (let k = 0; k < 5; k++) { ajouter(b, coup(170 - 12 * k, 0.03, 90), 0.165 * k, 0.9); ajouter(b, bande(0.06, 705030 + k, () => 900, 0.8, (t) => expo(t, 0.018)), 0.165 * k, 0.6); ajouter(b, osc(0.08, (t) => 520 + 70 * k + 1500 * t, (t) => cloc(t, 0.08) * 0.25), 0.165 * k + 0.02); } return fondu(b, 0.001, 0.2); };
const domino = (n: number) => pile(0.4, [[coup(n ? 100 : 118, 0.05, 80), 0, 1], [bande(0.12, 705040 + n, () => 1000, 0.8, (t) => expo(t, 0.03)), 0, 0.8], [clic(1700, 705044 + n, 0.006), 0.01, 0.5]], 0.001, 0.1);
const flash = () => fondu(salle(pile(0.8, [[clic(3000, 705050, 0.008), 0, 1], [clic(1400, 705051, 0.012), 0.05, 0.8], [bande(0.3, 705052, (t) => 5200 - 6000 * t, 0.8, (t) => expo(t, 0.08) * 0.7), 0, 1], [osc(0.5, (t) => 5200 + 1800 * t, (t) => cloc(t, 0.5) * 0.05), 0.12, 1]]), 0.2, 0.75, 0.15), 0.0004, 0.2);
// ------------------------------------------------------------------ L'étal, puis « parfaite »
const sourcil = () => pile(0.4, [[pizz(58, 0.3, 1), 0, 0.6], [pizz(64, 0.3, 1), 0.11, 0.6]], 0.001, 0.1);
const panneau = () => pile(0.4, [[coup(290, 0.025, 60), 0, 0.9], [clic(1500, 706010, 0.008), 0, 0.7], [coup(270, 0.025, 60), 0.13, 0.7]], 0.001, 0.1);
const ficelle = () => pile(0.5, [[osc(0.4, (t) => 330 + 40 * Math.sin(TAU * 17 * t) * expo(t, 0.12), (t) => expo(t, 0.12) * 0.7, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(3 * p)), 0, 1], [clic(2300, 706020, 0.005), 0, 0.7]], 0.001, 0.1);
const tink = () => fondu(salle(pile(1.0, [[cloche(2093, 0.9, VERRE, 0.26, { frappe: 0.2 }), 0, 0.6], [coup(260, 0.012, 30), 0, 0.3]]), 0.3, 0.84, 0.3), 0.0008, 0.35);
const goutteB = () => fondu(salle(pile(0.6, [[osc(0.1, (t) => 900 + 5200 * t, (t) => cloc(t, 0.1) * 0.7), 0, 1], [osc(0.07, (t) => 1500 + 5200 * t, (t) => cloc(t, 0.07) * 0.3), 0.07, 1]]), 0.3, 0.84, 0.3), 0.002, 0.25);
/** Juste, propre, et froid : une quinte à vide. */
const parfait = () => fondu(salle(pile(1.8, [[cloche(mf(81), 1.6, VERRE, 0.5, { frappe: 0.05 }), 0, 0.4], [cloche(mf(88), 1.5, VERRE, 0.45, { frappe: 0.05 }), 0.02, 0.28]]), 0.4, 0.88, 0.5), 0.004, 0.6);
// ------------------------------------------------------------------ LA MAIN : deux notes ; dans le vide, il n'en reste qu'une
const mainB = () => fondu(salle(pile(1.5, [[cloche(mf(62), 1.2, PARTIELS_CHAUDE, 0.4, { frappe: 0.03 }), 0, 0.5], [cloche(mf(69), 1.2, PARTIELS_CHAUDE, 0.4, { frappe: 0.03 }), 0.2, 0.5], [nappe([mf(50), mf(57)], 1.3, { att: 0.25, rel: 0.7, coupe: 900, vol: 0.4 }), 0, 0.6]]), 0.25, 0.84, 0.3), 0.004, 0.5);
const vide = () => fondu(salle(pile(1.6, [[cloche(mf(62), 1.3, PARTIELS_CHAUDE, 0.42, { frappe: 0.03 }), 0, 0.55], [bande(0.9, 707010, (t) => 420 - 160 * t, 0.8, (t) => cloc(t, 0.9) * 0.25), 0.1, 1]]), 0.45, 0.88, 0.5), 0.006, 0.6);
const poche = () => pile(0.55, [[grain(0.42, 707020, 900, 500, 0.6, 0.8), 0, 1], [coup(95, 0.03, 20), 0.34, 0.5]], 0.01, 0.1);
// ------------------------------------------------------------------ Vendue
const plie = () => { const b = buf(0.9); ajouter(b, coup(180, 0.03, 80), 0, 0.9); ajouter(b, clic(1300, 708001, 0.012), 0, 0.8); ajouter(b, coup(150, 0.035, 80), 0.24, 0.9); ajouter(b, clic(1000, 708002, 0.014), 0.24, 0.8); ajouter(b, grain(0.4, 708003, 900, 500, 0.4), 0.3); return fondu(b, 0.001, 0.15); };
const osierVide = () => pile(0.55, [[osier(708010, 0.9), 0, 1], [osier(708040, 0.7), 0.16, 0.8]], 0.002, 0.15);
const etoffe = () => pile(0.5, [[bande(0.38, 708050, (t) => 1100 + 700 * cloc(t, 0.38), 0.9, (t) => cloc(t, 0.38) * 0.5), 0, 1]], 0.01, 0.1);
const tictac = () => { const b = buf(1.5); for (let k = 0; k < 6; k++) { ajouter(b, clic(k % 2 ? 2600 : 3300, 708060 + k, 0.004), 0.22 * k, 0.9); ajouter(b, cloche(k % 2 ? 2900 : 3500, 0.12, METAL, 0.02, { frappe: 0.3 }), 0.22 * k, 0.35); } return fondu(salle(b, 0.2, 0.8, 0.2), 0.0006, 0.2); };
// ------------------------------------------------------------------ Cling
const grince = () => pile(0.75, [[osc(0.6, (t) => 300 + 160 * t + 50 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.6) * 0.16, rape), 0, 1], [bande(0.6, 709001, (t) => 1100 + 500 * t, 1.4, (t) => cloc(t, 0.6) * 0.4), 0, 1]], 0.02, 0.12);
const roulette = () => { const b = buf(1.0), r = rng(709010); ajouter(b, bande(0.9, 709011, (t) => 1500 + 260 * Math.sin(TAU * 6 * t), 1.5, (t) => cloc(t, 0.9) * 0.6), 0); for (let k = 0; k < 14; k++) ajouter(b, cloche(1200 + 160 * r(), 0.12, FAIENCE, 0.03, { frappe: 0.4 }), 0.062 * k, 0.28); return fondu(b, 0.01, 0.12); };
/** L'assiette tourne sur sa tranche, de plus en plus vite, de plus en plus bas. */
const tourne = () => { const b = buf(1.6); let x = 0, k = 0, dt = 0.15; while (x < 1.3) { ajouter(b, cloche(1240 + (k % 2 ? 60 : 0), 0.16, FAIENCE, 0.035, { frappe: 0.5 }), x, 0.28 + 0.4 * (x / 1.3)); x += dt; dt = Math.max(0.026, dt * 0.88); k++; } return fondu(b, 0.001, 0.1); };
const cling = () => fondu(salle(pile(2.0, [[cloche(1568, 1.7, FAIENCE, 0.42, { frappe: 0.35, brillance: 11000 }), 0, 0.8], [cloche(2349, 1.3, VERRE, 0.3, { frappe: 0.2 }), 0.004, 0.35], [clic(3400, 709030, 0.006), 0, 0.6], [coup(180, 0.02, 60), 0, 0.4]]), 0.4, 0.87, 0.5), 0.0005, 0.6);
// ------------------------------------------------------------------ Sept assiettes
const montee = () => pile(1.0, [[bande(0.95, 710001, (t) => 300 + 3600 * (t / 0.95) ** 2, 1, (t) => (t / 0.95) ** 2 * 0.8), 0, 1], [osc(0.95, (t) => 120 + 520 * (t / 0.95) ** 2, (t) => (t / 0.95) ** 2 * 0.35), 0, 1]], 0.02, 0.01);
/** Le temps ralentit : tout descend, et la faïence reste en l'air. */
const suspens = () => fondu(salle(pile(3.4, [[osc(1.1, (t) => 420 - 300 * Math.min(1, t / 0.8), (t) => cloc(t, 1.1) * 0.4), 0, 0.8], [nappe([mf(50), mf(57), mf(62), mf(66), mf(74)], 3.0, { att: 0.5, rel: 1.4, coupe: 2200, vol: 0.5 }), 0.1, 0.8], [bande(2.6, 710010, () => 3800, 0.9, (t) => cloc(t, 2.6) * 0.14), 0.2, 1]]), 0.45, 0.9, 0.7), 0.004, 0.9);
const tessonsB = () => { const b = buf(2.6), r = rng(710020); for (let k = 0; k < 34; k++) ajouter(b, cloche(1900 + 3400 * r(), 0.5, k % 2 ? VERRE : FAIENCE, 0.08 + 0.12 * r(), { frappe: 0.1 }), 2.1 * (k / 34) ** 0.9, 0.12 + 0.24 * r()); return fondu(salle(b, 0.5, 0.9, 0.5), 0.004, 0.7); };
const tesson = (n: number) => pile(0.5, [[cloche([2700, 3150, 2350][n], 0.35, FAIENCE, 0.07, { frappe: 0.5 }), 0, 0.8], [cloche([3300, 2800, 3600][n], 0.25, VERRE, 0.05, { frappe: 0.4 }), 0.07, 0.45], [clic(3800, 710030 + n, 0.004), 0, 0.5]], 0.0006, 0.15);
const assietteV = () => pile(1.0, [[osc(0.9, (t) => 300 + 260 * cloc(t, 0.9), (t) => cloc(t, 0.9) * 0.3 * (0.6 + 0.4 * Math.sin(TAU * 9 * t))), 0, 1], [bande(0.9, 710040, (t) => 900 + 900 * cloc(t, 0.9), 0.9, (t) => cloc(t, 0.9) * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 9 * t))), 0, 1]], 0.03, 0.15);
const attrapeB = () => pile(0.7, [[coup(140, 0.03, 60), 0, 0.9], [cloche(1320, 0.4, FAIENCE, 0.08, { frappe: 0.3 }), 0, 0.6], [bande(0.08, 710050, () => 900, 0.8, (t) => expo(t, 0.02)), 0, 0.7]], 0.001, 0.2);
// ------------------------------------------------------------------ Un pas
const trebuche = () => pile(0.8, [[clic(1500, 711001, 0.01), 0, 0.8], [coup(150, 0.03, 80), 0, 0.8], [coup(135, 0.03, 80), 0.12, 0.7], [osc(0.6, (t) => 520 - 320 * Math.min(1, t / 0.5), (t) => cloc(t, 0.6) * 0.3), 0.1, 1], [grain(0.5, 711002, 1800, 500, 0.4), 0.1, 1]], 0.001, 0.15);
/** La main arrive : un coup mat et doux, puis les deux notes, enfin ensemble. */
const rattrapeB = () => fondu(salle(pile(2.8, [[coup(72, 0.1, 50), 0, 1], [bande(0.16, 711010, () => 700, 0.7, (t) => expo(t, 0.045)), 0, 0.9], [cloche(mf(62), 2.0, PARTIELS_CHAUDE, 0.6, { frappe: 0.04 }), 0.05, 0.5], [cloche(mf(69), 2.0, PARTIELS_CHAUDE, 0.6, { frappe: 0.04 }), 0.05, 0.5], [cloche(mf(78), 1.7, PARTIELS_CHAUDE, 0.5, { frappe: 0.04 }), 0.3, 0.32], [nappe([mf(50), mf(57), mf(62), mf(66)], 2.4, { att: 0.25, rel: 1.2, coupe: 1800, vol: 0.5 }), 0.03, 0.8]]), 0.32, 0.87, 0.5), 0.001, 0.9);
const souleveB = () => pile(0.7, [[osc(0.4, (t) => 340 + 1100 * t, (t) => cloc(t, 0.4) * 0.4), 0, 1], [grain(0.42, 712001, 700, 2200, 0.5), 0, 1], [pizz(74, 0.3, 1), 0.34, 0.5]], 0.004, 0.1);
const question = () => { const b = buf(1.6); [62, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };
const applaudis = () => { const b = buf(1.7), r = rng(712020); for (let k = 0; k < 60; k++) ajouter(b, bande(0.03, 712021 + k, () => 1100 + 1300 * r(), 1, (t) => expo(t, 0.008)), 1.45 * r(), 0.25 + 0.4 * r()); return fondu(b, 0.05, 0.5); };
const pas = (f: number, g: number, net = 0) => pile(0.24, [[bande(0.11, g, () => f, 0.8, (t) => expo(t, 0.03)), 0, 0.9 - 0.4 * net], [clic(2600, g + 1, 0.004), 0.004, 0.35 + 0.5 * net], [coup(110 + 60 * net, 0.018, 50), 0, 0.6]], 0.0015, 0.05);

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
const oiseau = (r: () => number) => osc(0.09, (t) => 2400 + 1300 * r() + 9000 * t * (0.09 - t) * 60, (t) => cloc(t, 0.09) * 0.09);
function marcheB() { const v = vent(8, 713001, 420), f = murmure(8, 713002, 16), o = new Float32Array(v.length), r = rng(713003); passeBas(f, () => 1700); for (let i = 0; i < o.length; i++) o[i] = v[i] * 0.16 + (f[i] ?? 0) * 0.42; for (let k = 0; k < 9; k++) { const a = 7.6 * r(); for (let j = 0; j < 2; j++) dansBoucle(o, oiseau(r), a + 0.13 * j, 0.8); } for (let k = 0; k < 7; k++) dansBoucle(o, cloche(900 + 900 * r(), 0.25, METAL, 0.04, { frappe: 0.4 }), 7.8 * r(), 0.05); return o; }
function cheminB() { const v = vent(8, 713020, 520), o = new Float32Array(v.length), r = rng(713021); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = v[i] * (0.28 + 0.1 * Math.sin((TAU * t) / 4)); } for (let k = 0; k < 13; k++) { const a = 7.5 * r(); for (let j = 0; j < 3; j++) dansBoucle(o, oiseau(r), a + 0.12 * j, 1); } return o; }
function cuisineB() { const v = vent(8, 713040, 200), o = new Float32Array(v.length); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = v[i] * 0.26 + 0.012 * Math.sin(TAU * 100 * t) * (0.7 + 0.3 * Math.sin((TAU * t) / 2)); } for (let k = 0; k < 8; k++) dansBoucle(o, clic(k % 2 ? 1500 : 1900, 713050 + k, 0.006), k + 0.02, 0.16); return o; }
function nuitB() { const v = vent(8, 713060, 300), o = new Float32Array(v.length), r = rng(713061); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = v[i] * (0.3 + 0.08 * Math.sin((TAU * t) / 8)); } for (let k = 0; k < 12; k++) { const a = 0.62 * k + 0.2 * r(); for (let j = 0; j < 4; j++) dansBoucle(o, osc(0.028, () => 4300, (t) => cloc(t, 0.028) * 0.05), a + 0.045 * j); } return o; }

export function genererDefauts(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("marche", marcheB()); w("chemin", cheminB()); w("cuisine", cuisineB()); w("nuit", nuitB());
  w("tend", tend()); w("clac", clac()); w("vrille", vrille()); w("plop", plop()); for (let n = 0; n < 3; n++) { w(`piece-${n + 1}`, pieceB(n)); w(`couic-${n + 1}`, couic(n)); w(`tesson-${n + 1}`, tesson(n)); } w("roule", rouleB());
  w("patatras", patatras()); w("releve", releve()); w("lacet", lacet()); w("rire-1", rire(703040, 760)); w("rire-2", rire(703044, 640)); w("serre", serre());
  w("bouilloire", bouilloire()); w("casseroles", casseroles()); w("ronron", ronron()); w("reveil", reveil()); w("ventouse", ventouse()); w("etiquette", etiquetteB()); w("chut", chut());
  w("verre-tombe", verreTombe()); w("eau", eau()); w("glisse", glisseB()); w("boule", boule()); w("domino-1", domino(0)); w("domino-2", domino(1)); w("flash", flash());
  w("sourcil", sourcil()); w("panneau", panneau()); w("ficelle", ficelle()); w("tink", tink()); w("goutte", goutteB()); w("parfait", parfait()); w("main", mainB()); w("vide", vide()); w("poche", poche());
  w("plie", plie()); w("osier", osierVide()); w("etoffe", etoffe()); w("tictac", tictac()); w("grince", grince()); w("roulette", roulette()); w("tourne", tourne()); w("cling", cling());
  w("montee", montee()); w("suspens", suspens()); w("tessons", tessonsB()); w("assiette", assietteV()); w("attrape", attrapeB()); w("trebuche", trebuche()); w("rattrape", rattrapeB());
  w("souleve", souleveB()); w("question", question()); w("applaudis", applaudis()); w("pas-1", pas(1300, 714001)); w("pas-2", pas(1600, 714005)); w("pas-net", pas(2100, 714011, 1));
}
