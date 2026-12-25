/**
 * Bruitages du Short « Règle n°34 » (regle-attendre, monde attendre) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   le bronze : clong-0..5 (image 0, un par doigt), choc (la main sur le banc : cloche), plaque-1..4, monte, raclement, pousse, fele, feuilles, doigt ; les pigeons : envol, aile, roucoule, rale ;
 *   la place : pas-1/2, botte-1/2, saut, toc, panneau, clochette, rebond-1/2, roule, leve, pose, eteint, serviette, casse, tissu, lampe ; l'effet : tic, grince, rouage, heure-1..3, jaillit, plein, montee, lueur ; le soir : chaise, journal, verse, vis, bouton, question.
 *   Boucles (8 s) : place, coin, soir, nuit, fete.
 * Générés par `npx tsx scripts/gen-sfx-attendre.ts` dans video/public/sfx/attendre/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const souffleB = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);

// ------------------------------------------------------------------ Le bronze
/** « Clong » : attaque franche, corps de bronze, queue courte. Un par doigt, du grave à l'aigu. */
const clong = (m: number, g: number, gros = 0) => fondu(salle(pile(0.9 + 0.5 * gros, [[cloche(mf(m), 0.85 + 0.5 * gros, PARTIELS_BRONZE, 0.17 + 0.16 * gros, { frappe: 0.9, brillance: 9500 }), 0, 0.95], [clic(3000, g, 0.006), 0, 0.8], [coup(mf(m) / 2, 0.035 + 0.03 * gros, 90), 0, 0.7 + 0.4 * gros]]), 0.16, 0.8, 0.25), 0.0004, 0.25);
/** La main de bronze sur le banc : une vraie cloche. */
const choc = () => fondu(salle(pile(2.2, [[cloche(mf(55), 2.0, PARTIELS_BRONZE, 0.55, { frappe: 1, battement: 3, brillance: 9000 }), 0, 1], [coup(92, 0.07, 130), 0, 1], [cloche(210, 0.25, BOIS, 0.04, { frappe: 0.9 }), 0, 0.8], [clic(2600, 474001, 0.012), 0, 0.8]]), 0.28, 0.86, 0.5), 0.0004, 0.6);
const plaque = (n: number) => pile(0.32, [[cloche([740, 830, 930, 660][n], 0.28, METAL, 0.05, { frappe: 0.8 }), 0, 0.7], [clic(3600 - 300 * n, 474010 + n, 0.004), 0, 0.6], [coup(190 + 20 * n, 0.018, 50), 0, 0.5]], 0.0005, 0.08);
const monte = () => { const b = buf(1.7), r = rng(474020); ajouter(b, bande(1.6, 474021, (t) => 420 + 900 * t, 1.6, (t) => cloc(t, 1.6) * 0.3), 0); for (let k = 0; k < 15; k++) ajouter(b, cloche(520 + 44 * k + 60 * r(), 0.22, METAL, 0.045, { frappe: 0.7 }), 0.04 + 0.098 * k, 0.34); ajouter(b, osc(1.6, (t) => 92 + 34 * t, (t) => cloc(t, 1.6) * 0.3), 0); return fondu(salle(b, 0.18, 0.82, 0.2), 0.02, 0.3); };
const raclement = () => pile(0.7, [[bande(0.6, 474030, (t) => 520 + 160 * Math.sin(TAU * 9 * t), 2.2, (t) => cloc(t, 0.6) * 0.7), 0, 1], [osc(0.6, (t) => 150 + 22 * Math.sin(TAU * 13 * t), (t) => cloc(t, 0.6) * 0.3, (p) => 2 * ((p / TAU) % 1) - 1), 0, 0.6]], 0.01, 0.12);
const pousse = () => pile(1.1, [[clong(50, 474040, 1), 0, 1], [raclement(), 0.03, 0.55], [coup(120, 0.05, 80), 0, 0.8]], 0.0006, 0.25);
/** Le petit doigt : un minuscule « ting », presque rien. */
const doigt = () => fondu(salle(pile(0.7, [[cloche(1980, 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.5, brillance: 12000 }), 0, 0.7], [clic(5200, 474050, 0.003), 0, 0.4]]), 0.35, 0.86, 0.3), 0.0005, 0.25);
const fele = () => { const b = buf(0.9), r = rng(474060); for (let k = 0; k < 11; k++) { const a = 0.62 * (k / 11) ** 1.6; ajouter(b, clic(2200 + 2600 * r(), 474061 + k, 0.004), a, 0.9 * (1 - k / 16)); ajouter(b, cloche(1500 + 1400 * r(), 0.14, METAL, 0.03, { frappe: 0.5 }), a, 0.3); } ajouter(b, coup(150, 0.03, 60), 0, 0.5); return fondu(b, 0.0006, 0.15); };
/** Les feuilles d'or qui montent. */
const feuillesB = () => { const b = buf(2.4), r = rng(474080), g = [62, 65, 69, 72, 74, 77, 81, 84, 86, 89]; for (let k = 0; k < 34; k++) ajouter(b, cloche(mf(g[Math.min(9, Math.floor(k / 3.6))] + (r() < 0.2 ? 12 : 0)), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.06, brillance: 10000 }), 0.02 + 0.055 * k + 0.02 * r(), 0.2 * (0.5 + 0.5 * cloc(k, 34))); ajouter(b, bande(2.2, 474081, (t) => 3200 + 1800 * t, 0.9, (t) => cloc(t, 2.2) * 0.12), 0); return fondu(salle(b, 0.36, 0.87, 0.5), 0.004, 0.6); };

// ------------------------------------------------------------------ Les pigeons
const battre = (n: number, d: number, g: number, v = 0.8) => { const b = buf(d); for (let k = 0; k < n; k++) ajouter(b, bande(0.075, g + k, (t) => 1500 - 9000 * t, 0.8, (t) => cloc(t, 0.075) ** 1.4 * v), 0.01 + (k * (d - 0.12)) / n, 1 - 0.45 * (k / n)); return b; };
const envolB = () => { const b = buf(1.7); for (let j = 0; j < 4; j++) ajouter(b, battre(15, 1.45, 474100 + 40 * j, 0.7), 0.04 * j, 0.7 - 0.1 * j); return fondu(b, 0.002, 0.4); };
const aile = () => fondu(pile(0.85, [[battre(7, 0.6, 474300, 0.8), 0, 0.9], [coup(210, 0.018, 40), 0.62, 0.35], [bande(0.14, 474310, () => 2200, 0.9, (t) => cloc(t, 0.14) * 0.3), 0.62, 1]]), 0.002, 0.1);
const roucoule = () => { const b = buf(1.1); [[0, 0.22, 300], [0.27, 0.42, 340], [0.74, 0.26, 280]].forEach(([a, d, f]) => ajouter(b, osc(d, (t) => f + 36 * cloc(t, d) + 16 * Math.sin(TAU * 27 * t), (t) => cloc(t, d) ** 0.8 * 0.55 * (0.72 + 0.28 * Math.sin(TAU * 27 * t))), a, 1)); return fondu(b, 0.01, 0.1); };
const rale = () => { const b = buf(0.8); [[0, 0.16, 420], [0.18, 0.34, 520], [0.56, 0.18, 360]].forEach(([a, d, f]) => ajouter(b, osc(d, (t) => f - 90 * t + 40 * Math.sin(TAU * 38 * t), (t) => cloc(t, d) ** 0.7 * 0.6 * (0.55 + 0.45 * Math.sin(TAU * 38 * t)), (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p)), a, 1)); ajouter(b, battre(3, 0.34, 474320, 0.5), 0.02, 0.7); return fondu(b, 0.004, 0.08); };

// ------------------------------------------------------------------ La place
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1700, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
/** Bottes de caoutchouc trop grandes : « flop », petit couinement. */
const botte = (n: number) => pile(0.34, [[coup(104 + 14 * n, 0.032, 60), 0, 1], [bande(0.12, 474340 + n, (t) => 620 - 1500 * t, 0.8, (t) => expo(t, 0.035)), 0, 0.9], [osc(0.1, (t) => 720 + 160 * n + 900 * t, (t) => cloc(t, 0.1) * 0.22), 0.09, 1]], 0.001, 0.08);
const saut = () => pile(0.75, [[osc(0.24, (t) => 240 + 900 * t, (t) => cloc(t, 0.24) * 0.3), 0, 1], [bande(0.22, 474350, (t) => 700 + 1400 * cloc(t, 0.22), 0.8, (t) => cloc(t, 0.22) * 0.4), 0, 1], [coup(140, 0.035, 80), 0.34, 1], [cloche(230, 0.25, BOIS, 0.04, { frappe: 0.8 }), 0.34, 0.8]], 0.004, 0.1);
const toc = () => fondu(pile(0.7, [[cloche(392, 0.6, METAL, 0.11, { frappe: 0.9 }), 0, 0.9], [cloche(784, 0.4, PARTIELS_BRONZE, 0.07, { frappe: 0.8 }), 0, 0.5], [coup(180, 0.03, 80), 0, 0.8]]), 0.0005, 0.15);
const panneauB = () => pile(0.9, [[osc(0.5, (t) => 280 + 240 * t + 36 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.5) * 0.18, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(500, 0.5, METAL, 0.09, { frappe: 0.6 }), 0.5, 0.6], [coup(130, 0.04, 60), 0.5, 0.7]], 0.006, 0.2);
const clochette = () => { const b = buf(1.1); [0, 0.14, 0.29].forEach((a, k) => ajouter(b, cloche(k % 2 ? 2093 : 2637, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4, brillance: 11000 }), a, 0.55 * 0.78 ** k)); return fondu(salle(b, 0.2, 0.8, 0.2), 0.001, 0.25); };
const rebond = (n: number) => pile(0.3, [[osc(0.16, (t) => 190 + 40 * n - 500 * t, (t) => att(t, 0.001) * expo(t, 0.035)), 0, 1], [bande(0.06, 474360 + n, () => 1300, 0.8, (t) => expo(t, 0.012)), 0, 0.7], [osc(0.14, () => 420 + 50 * n, (t) => expo(t, 0.03) * 0.3), 0, 1]], 0.0006, 0.07);
const roule = () => { const b = buf(1.1); ajouter(b, bande(1.0, 474370, (t) => 520 - 260 * t, 1.1, (t) => (1 - t) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 7 * t * (1 - 0.4 * t)))), 0); ajouter(b, coup(120, 0.02, 30), 0.98, 0.35); return fondu(b, 0.02, 0.08); };
/** Soulever du bronze : un gémissement de métal, grave. */
const leve = () => pile(1.1, [[osc(1.0, (t) => 118 + 46 * t + 6 * Math.sin(TAU * 17 * t), (t) => cloc(t, 1.0) * 0.4, (p) => 0.6 * Math.sin(p) + 0.3 * Math.sin(2.02 * p) + 0.2 * Math.sin(3.1 * p)), 0, 1], [bande(0.9, 474380, (t) => 700 + 260 * t, 2.4, (t) => cloc(t, 0.9) * 0.28), 0.05, 1]], 0.03, 0.2);
const poseB = () => fondu(salle(pile(1.3, [[clong(43, 474390, 1), 0, 1], [coup(62, 0.09, 90), 0, 1.2], [bande(0.3, 474391, () => 500, 0.7, (t) => expo(t, 0.07)), 0.01, 0.8]]), 0.2, 0.82, 0.3), 0.0006, 0.3);
const eteint = () => pile(1.0, [[osc(0.7, (t) => 220 - 170 * t, (t) => (1 - t / 0.7) * 0.4), 0, 1], [clic(1300, 474400, 0.008), 0, 0.8], [bande(0.8, 474401, (t) => 1600 - 1400 * t, 0.8, (t) => (1 - t / 0.8) ** 1.5 * 0.4), 0, 1]], 0.001, 0.25);
const tissu = () => pile(0.35, [[bande(0.26, 474410, (t) => 1100 + 900 * cloc(t, 0.26), 0.8, (t) => cloc(t, 0.26) * 0.5), 0, 1]], 0.006, 0.08);
const serviette = () => { const b = buf(0.5), r = rng(474420); for (let k = 0; k < 8; k++) ajouter(b, bande(0.06, 474421 + k, () => 1900 + 1800 * r(), 1.0, (t) => cloc(t, 0.06) * 0.6), k * 0.045, 0.8); return fondu(b, 0.002, 0.1); };
const casse = () => { const b = buf(0.45), r = rng(474440); for (let k = 0; k < 14; k++) ajouter(b, clic(700 + 1100 * r(), 474441 + k, 0.007), 0.012 * k + 0.02 * r(), 0.8 * (1 - k / 18)); ajouter(b, coup(170, 0.02, 40), 0, 0.5); return fondu(b, 0.001, 0.1); };
const lampe = () => pile(0.16, [[clic(2300, 474460, 0.005), 0, 0.9], [clic(1500, 474461, 0.005), 0.035, 0.6], [coup(300, 0.012, 60), 0, 0.5]], 0.0006, 0.04);

// ------------------------------------------------------------------ L'effet
const tic = () => fondu(salle(pile(0.5, [[clic(3600, 474500, 0.0035), 0, 1], [cloche(2450, 0.35, METAL, 0.03, { frappe: 0.8, brillance: 13000 }), 0, 0.7], [coup(420, 0.012, 60), 0, 0.5]]), 0.42, 0.88, 0.5), 0.0003, 0.25);
/** L'œil de bronze qui tourne : un tout petit frottement de métal, qui monte. */
const grince = () => pile(0.55, [[osc(0.42, (t) => 410 + 320 * t + 14 * Math.sin(TAU * 33 * t), (t) => cloc(t, 0.42) * 0.26, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(3 * p)), 0, 1], [bande(0.4, 474510, (t) => 1500 + 1300 * t, 3, (t) => cloc(t, 0.4) * 0.35), 0, 1]], 0.01, 0.12);
const rouage = () => { const b = buf(1.5); for (let k = 0; k < 9; k++) { const a = 0.02 + 0.95 * (1 - (1 - k / 9) ** 1.6) * 1.3; ajouter(b, clic(1200 + 120 * k, 474520 + k, 0.007), a, 0.8); ajouter(b, coup(170 + 8 * k, 0.02, 60), a, 0.7); } ajouter(b, bande(1.3, 474530, (t) => 300 + 420 * t, 1.6, (t) => cloc(t, 1.3) * 0.3), 0); return fondu(b, 0.001, 0.2); };
const heure = (n: number) => fondu(salle(pile(2.6, [[cloche(mf([57, 62, 69][n]), 2.4, PARTIELS_BRONZE, 0.75, { frappe: 0.5, battement: 2, brillance: 7000 }), 0, 1], [coup(mf([57, 62, 69][n]) / 2, 0.12, 30), 0, 0.5]]), 0.34, 0.88, 0.6), 0.001, 0.8);
const jaillit = () => { const b = buf(2.2); ajouter(b, bande(0.5, 474540, (t) => 500 + 5200 * t, 0.7, (t) => cloc(t, 0.5) ** 0.8 * 0.6), 0); ajouter(b, bande(2.0, 474541, (t) => 3000 + 500 * Math.sin(TAU * 3 * t), 0.6, (t) => att(t, 0.25) * (1 - t / 2) ** 0.8 * 0.45), 0.16); const r = rng(474542); for (let k = 0; k < 26; k++) ajouter(b, osc(0.05, (t) => 900 + 1800 * r() + 6000 * t, (t) => cloc(t, 0.05) * 0.3), 0.3 + 1.6 * r(), 0.6); return fondu(b, 0.004, 0.6); };
const plein = () => pile(3.0, [[nappe([mf(50), mf(57), mf(62), mf(66), mf(69), mf(74)], 2.8, { att: 0.3, rel: 1.4, coupe: 3000, vol: 0.6 }), 0, 0.9]], 0.01, 0.8);
const montee = () => fondu(riser(1.0), 0.02, 0.01);
const lueurB = () => fondu(salle(pile(1.4, [[cloche(mf(74), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.05 }), 0, 0.5], [cloche(mf(81), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.12, 0.4], [cloche(mf(78), 1.0, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.24, 0.35]]), 0.35, 0.86, 0.4), 0.004, 0.5);

// ------------------------------------------------------------------ Le soir de fête, la fin
const chaise = () => pile(0.55, [[osc(0.2, (t) => 520 + 260 * Math.sin(TAU * 23 * t), (t) => cloc(t, 0.2) * 0.16), 0, 1], [cloche(620, 0.22, METAL, 0.04, { frappe: 0.7 }), 0.2, 0.6], [coup(150, 0.025, 60), 0.22, 0.9], [bande(0.1, 474560, () => 1200, 0.8, (t) => expo(t, 0.03) * 0.6), 0.22, 1]], 0.002, 0.1);
const journal = () => { const b = buf(0.7), r = rng(474570); for (let k = 0; k < 13; k++) ajouter(b, bande(0.06, 474571 + k, () => 2400 + 2600 * r(), 1.1, (t) => cloc(t, 0.06) * 0.7), k * 0.042, 0.8 * (1 - k / 20)); return fondu(b, 0.002, 0.12); };
const verse = () => pile(1.0, [[bande(0.9, 474590, (t) => 900 + 900 * t, 3.2, (t) => cloc(t, 0.9) ** 0.6 * 0.5 * (0.8 + 0.2 * Math.sin(TAU * 19 * t))), 0, 1], [osc(0.85, (t) => 420 + 420 * t + 30 * Math.sin(TAU * 21 * t), (t) => cloc(t, 0.85) * 0.12), 0, 1]], 0.02, 0.12);
const vis = () => pile(0.5, [[bande(0.1, 474600, () => 2600, 2.5, (t) => cloc(t, 0.1) * 0.6), 0, 1], [bande(0.1, 474601, () => 2900, 2.5, (t) => cloc(t, 0.1) * 0.6), 0.14, 1], [bande(0.12, 474602, () => 3300, 2.5, (t) => cloc(t, 0.12) * 0.7), 0.28, 1]], 0.003, 0.05);
const bouton = () => pile(0.9, [[cloche(mf(74), 0.8, PARTIELS_BRONZE, 0.18, { frappe: 0.7 }), 0, 0.8], [coup(210, 0.03, 90), 0, 0.9], [pizz(81, 0.4, 1), 0.08, 0.5], [pizz(86, 0.4, 1), 0.16, 0.5]], 0.0006, 0.2);
const question = () => { const b = buf(1.7); [62, 66, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.34, { frappe: 0.1 }), k * 0.14, 0.36)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.5); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function eauB(out: Float32Array, g: number, v: number) { const r = rng(g), v0 = vent(8, g + 1, 1900); for (let i = 0; i < out.length; i++) out[i] += (v0[i] ?? 0) * v * 0.5; for (let k = 0; k < 90; k++) { const f = 700 + 1900 * r(); dansBoucle(out, osc(0.045, (t) => f + 5200 * t, (t) => cloc(t, 0.045) * v * 0.32), 7.95 * r()); } }
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * v), a + j * 0.09); } }
function grillons(out: Float32Array, g: number, v: number) { const r = rng(g); for (let k = 0; k < 15; k++) { const a = (8 * k) / 15 + 0.12 * r(), f = 4300 + 250 * r(); for (let j = 0; j < 4; j++) dansBoucle(out, osc(0.028, () => f, (t) => cloc(t, 0.028) * v), a + j * 0.045); } }
function placeB() { const v = vent(8, 474700, 480), m = murmure(8, 474701, 10), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.22 + (m[i] ?? 0) * 0.2; eauB(out, 474702, 0.32); oiseaux(out, 474703, 7, 0.1); return out; }
function coinB() { const v = vent(8, 474720, 620), out = new Float32Array(v.length), r = rng(474721); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.44 + 0.14 * Math.sin((TAU * t) / 8)); } for (let k = 0; k < 7; k++) dansBoucle(out, bande(0.09, 474722 + k, () => 2600, 1, (t) => cloc(t, 0.09) * 0.22), 7.8 * r()); return out; }
function soirB() { const v = vent(8, 474740, 420), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3; eauB(out, 474741, 0.26); grillons(out, 474742, 0.05); return out; }
function nuitB() { const v = vent(8, 474760, 300), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.34; grillons(out, 474761, 0.12); return out; }
function feteB() { const v = vent(8, 474780, 320), m = murmure(8, 474781, 26), out = new Float32Array(v.length), r = rng(474782); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.12 + (m[i] ?? 0) * 0.46; eauB(out, 474783, 0.24); for (let k = 0; k < 12; k++) dansBoucle(out, cloche(1400 + 900 * r(), 0.2, METAL, 0.03, { frappe: 0.4 }), 7.9 * r(), 0.08); return out; }

export function genererAttendre(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("place", placeB()); w("coin", coinB()); w("soir", soirB()); w("nuit", nuitB()); w("fete", feteB());
  [52, 57, 60, 64, 67, 72].forEach((m, k) => w(`clong-${k}`, clong(m, 474800 + k, k ? 0 : 0.6))); w("choc", choc()); for (let n = 0; n < 4; n++) w(`plaque-${n + 1}`, plaque(n)); w("monte", monte()); w("raclement", raclement()); w("pousse", pousse()); w("doigt", doigt()); w("fele", fele()); w("feuilles", feuillesB());
  w("envol", envolB()); w("aile", aile()); w("roucoule", roucoule()); w("rale", rale());
  w("pas-1", pas(150, 474330)); w("pas-2", pas(172, 474332)); w("botte-1", botte(0)); w("botte-2", botte(1)); w("saut", saut()); w("toc", toc()); w("panneau", panneauB()); w("clochette", clochette()); w("rebond-1", rebond(0)); w("rebond-2", rebond(1)); w("roule", roule()); w("leve", leve()); w("pose", poseB()); w("eteint", eteint()); w("tissu", tissu()); w("serviette", serviette()); w("casse", casse()); w("lampe", lampe());
  w("tic", tic()); w("grince", grince()); w("rouage", rouage()); for (let n = 0; n < 3; n++) w(`heure-${n + 1}`, heure(n)); w("jaillit", jaillit()); w("plein", plein()); w("montee", montee()); w("lueur", lueurB());
  w("chaise", chaise()); w("journal", journal()); w("verse", verse()); w("vis", vis()); w("bouton", bouton()); w("question", question()); void souffleB;
}
