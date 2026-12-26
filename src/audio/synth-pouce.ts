/**
 * Bruitages du Short « mon pouce vient de démissionner » (humour-pouce, monde pouce) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   il démissionne : saute (à 0,0 s), bottes, badge, casque, trotte-1..3, file, crisse, stoppe ; quatorze kilomètres : panneau, rouleau, borne-1..4, drapeau, sueur ;
 *   il part, l'index arrive : valise, salut, plonge, plop, papier, plume, plie ; le nez : boing-1..3, carte, coeur, vapeur, lance, plante, pousse ;
 *   les jambes : reveil, main-1..2, defi, ressorts, page, baguette, porte, lumiere ; dehors : rafale, feuilles, oiseaux, claque, balaie, zoom, nuage ;
 *   la glace : herbe, tada, goutte, brille ; on a signé : check-1..4, tampon, course, sonnerie, envol, pop-1..10, confettis ; la bouche : entre, tourne, bouchon, stylo, question.
 * Boucles (8 s) : salon, parc, vitrine, soir. Générés par `npx tsx scripts/gen-sfx-pouce.ts` dans video/public/sfx/pouce/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, filtreBande, cloche, PARTIELS_CHAUDE, mf, pizz, marimba, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
type Couche = [Float32Array, number, number];
const tas = (d: number, C: Couche[], e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const suite = (n: number, f: (k: number) => Couche): Couche[] => Array.from({ length: n }, (_, k) => f(k));
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const froisse = (g: number, d: number, n: number, f = 3200) => { const r = rng(g), b = buf(d + 0.06); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + 1 + k, () => f + 2400 * r(), 0.9, (t) => expo(t, 0.007)), d * r(), 0.35 + 0.65 * r()); return b; };
const boing = (f: number, d: number, v = 17) => osc(d, (t) => f * (1 + 0.34 * Math.sin(TAU * v * t) * expo(t, d * 0.34)), (t) => att(t, 0.003) * expo(t, d * 0.3) * 0.6, rond);
const souffle = (g: number, d: number, a: number, b: number) => bande(d, g, (t) => a + (b - a) * (t / d), 0.9, (t) => cloc(t, d) * 0.8);
/** Une petite glissade de sifflet : de `a` à `b` Hz. */
const glisse = (d: number, a: number, b: number, v = 0.4) => osc(d, (t) => a * (b / a) ** (t / d), (t) => cloc(t, d) ** 0.6 * v, rond);

// ------------------------------------------------------------------ 1 Il démissionne
/** 0,0 s : il saute du téléphone, la valise cogne, l'écran claque. */
const saute = () => tas(0.42, [[clic(3400, 610001, 0.012), 0, 1.1], [cloche(520, 0.16, BOIS, 0.028, { frappe: 1 }), 0, 1], [cloche(1350, 0.12, METAL, 0.02, { frappe: 1 }), 0.004, 0.7], [glisse(0.2, 900, 330, 0.4), 0.02, 0.8], [souffle(610002, 0.22, 1800, 600), 0, 0.7]], 0.0003, 0.05);
/** Deux grosses bottes sur la table. */
const bottes = () => salle(tas(0.36, [[coup(108, 0.05, 140), 0, 1.2], [coup(122, 0.045, 130), 0.055, 1.1], [cloche(250, 0.16, BOIS, 0.03, { frappe: 1 }), 0, 0.9], [cloche(270, 0.16, BOIS, 0.03, { frappe: 1 }), 0.055, 0.8], [clic(1800, 610010, 0.01), 0, 0.8], [froisse(610011, 0.12, 6, 1300), 0.07, 0.3]], 0.0004, 0.06), 0.08, 0.72, 0.14);
/** Le badge claque sur le verre. */
const badge = () => tas(0.36, [[clic(4600, 610020, 0.01), 0, 1.2], [cloche(1750, 0.2, VERRE, 0.035, { frappe: 1 }), 0, 1], [cloche(880, 0.1, BOIS, 0.016, { frappe: 1 }), 0, 0.8], [cloche(2100, 0.14, VERRE, 0.02, { frappe: 0.8 }), 0.075, 0.5], [cloche(2300, 0.1, VERRE, 0.014, { frappe: 0.7 }), 0.12, 0.3]], 0.0003, 0.05);
const casque = () => tas(0.3, [[cloche(410, 0.18, BOIS, 0.03, { frappe: 1 }), 0, 1.1], [cloche(980, 0.1, METAL, 0.014, { frappe: 0.8 }), 0, 0.5], [coup(180, 0.02, 80), 0, 0.7], [cloche(430, 0.1, BOIS, 0.016, { frappe: 0.7 }), 0.08, 0.35]], 0.0004, 0.04);
const trotte = (k: number) => tas(0.12, [[coup(210 + 24 * k, 0.014, 90), 0, 1], [cloche(620 + 70 * k, 0.06, BOIS, 0.009, { frappe: 1 }), 0, 0.6]], 0.0005, 0.03);
/** L'écran défile tout seul : un cran par carte, très vite. */
const file = () => tas(0.62, suite(16, (k): Couche => [cloche(1150 + 130 * (k % 4), 0.03, BOIS, 0.005, { frappe: 1 }), 0.034 * k, 0.55 - 0.01 * k]), 0.0006, 0.05);
/** Freinage : des pneus sur du verre. */
const crisse = () => { const d = 0.72, a = osc(d, (t) => 1650 - 520 * (t / d) + 60 * Math.sin(TAU * 31 * t), (t) => cloc(t, d) ** 0.5 * (0.6 + 0.4 * Math.sin(TAU * 43 * t) ** 2) * 0.34, cran(3)), b = osc(d, (t) => 1290 - 430 * (t / d) + 40 * Math.sin(TAU * 27 * t), (t) => cloc(t, d) ** 0.5 * 0.24, cran(3)); return tas(d + 0.06, [[filtreBande(a, 1900, 1.4), 0, 1], [filtreBande(b, 1500, 1.4), 0, 0.8], [bande(d, 610030, (t) => 3200 - 1800 * (t / d), 1, (t) => cloc(t, d) * 0.4), 0, 0.7]], 0.004, 0.05); };
const stoppe = () => tas(0.42, [[coup(130, 0.05, 120), 0, 1.1], [cloche(700, 0.16, METAL, 0.026, { frappe: 1 }), 0, 0.6], [boing(260, 0.36, 15), 0.02, 0.5]], 0.0005, 0.08);
// ------------------------------------------------------------------ 2 Quatorze kilomètres
/** Le panneau « poste à pourvoir » sort de la main. */
const panneau = () => tas(0.5, [[glisse(0.09, 320, 1150, 0.5), 0, 0.9], [cloche(560, 0.16, BOIS, 0.028, { frappe: 1 }), 0.08, 1], [boing(330, 0.4, 19), 0.09, 0.6]], 0.0008, 0.08);
/** Le rouleau de papier file autour du salon. */
const rouleau = () => { const d = 0.98, b = bande(d, 610040, (t) => 1300 + 2600 * (t / d), 0.8, (t) => cloc(t, d) ** 0.6 * (0.55 + 0.45 * Math.sin(TAU * (22 + 16 * t) * t) ** 2) * 0.9); ajouter(b, filtreBande(osc(d, (t) => 190 + 420 * (t / d), (t) => cloc(t, d) * 0.2, cran(3)), 900, 1.4), 0, 0.7); return fondu(b, 0.004, 0.1); };
const borne = (k: number) => tas(0.24, [[cloche([660, 784, 880, 1047][k - 1], 0.2, JOUET, 0.04, { frappe: 0.7 }), 0, 0.9], [coup(200, 0.014, 60), 0, 0.6]], 0.0006, 0.05);
const drapeau = () => tas(0.55, [[coup(140, 0.035, 90), 0, 0.9], [marimba(72, 0.4, 0.9), 0.0, 0.8], [marimba(79, 0.4, 0.9), 0.07, 0.8], ...suite(3, (k): Couche => [bande(0.07, 610050 + k, () => 800, 0.7, (t) => cloc(t, 0.07)), 0.1 + 0.08 * k, 0.4])], 0.001, 0.1);
/** Il s'éponge le front : ça couine. */
const sueur = () => tas(0.5, [[filtreBande(osc(0.2, (t) => 900 + 700 * Math.sin((Math.PI * t) / 0.2), (t) => cloc(t, 0.2) * 0.4, rond), 1500, 1), 0, 0.9], [filtreBande(osc(0.2, (t) => 820 + 640 * Math.sin((Math.PI * t) / 0.2), (t) => cloc(t, 0.2) * 0.4, rond), 1400, 1), 0.22, 0.8], [osc(0.06, (t) => 700 + 4200 * t, (t) => cloc(t, 0.06) * 0.5, rond), 0.42, 0.6]], 0.002, 0.05);
// ------------------------------------------------------------------ 3 Il part, l'index arrive
const valise = () => tas(0.32, [[cloche(1500, 0.05, METAL, 0.008, { frappe: 1 }), 0, 0.7], [cloche(1620, 0.05, METAL, 0.008, { frappe: 1 }), 0.06, 0.7], [coup(170, 0.022, 70), 0.12, 0.9], [cloche(360, 0.1, BOIS, 0.018, { frappe: 0.8 }), 0.12, 0.6]], 0.0005, 0.05);
const salut = () => tas(0.5, [[souffle(610060, 0.14, 700, 2200), 0, 0.6], [pizz(67, 0.3, 0.9), 0.1, 0.8], [pizz(72, 0.3, 0.9), 0.2, 0.7]], 0.001, 0.08);
const plonge = () => tas(0.62, [[boing(300, 0.2, 21), 0, 0.7], [glisse(0.46, 1500, 340, 0.36), 0.08, 1]], 0.001, 0.08);
const plop = () => tas(0.34, [[osc(0.09, (t) => 260 + 2400 * (t / 0.09) ** 2, (t) => cloc(t, 0.09) * 0.8, rond), 0, 1], [coup(190, 0.03, 90), 0.1, 0.8], [cloche(700, 0.1, BOIS, 0.014, { frappe: 0.8 }), 0.1, 0.5]], 0.0008, 0.05);
/** Le contrat se déroule : un parchemin plus long que lui. */
const papier = () => tas(0.72, [[bande(0.42, 610070, (t) => 1500 + 4200 * (t / 0.42), 0.8, (t) => cloc(t, 0.42) ** 0.6 * (0.6 + 0.4 * Math.sin(TAU * 37 * t) ** 2)), 0, 1.1], [froisse(610071, 0.4, 18, 2400), 0.1, 0.6], [coup(150, 0.026, 50), 0.42, 0.6]], 0.002, 0.1);
const plume = () => tas(0.4, [...suite(4, (k): Couche => [bande(0.07, 610080 + k, (t) => 3400 + 9000 * t, 1.2, (t) => cloc(t, 0.07) * 0.7), 0.075 * k, 0.8]), [cloche(900, 0.06, BOIS, 0.01, { frappe: 1 }), 0.31, 0.7]], 0.001, 0.05);
const plie = () => tas(0.3, [[froisse(610090, 0.16, 12, 2100), 0, 0.9], [bande(0.09, 610091, () => 1500, 0.8, (t) => expo(t, 0.02)), 0.12, 0.9]], 0.001, 0.04);
// ------------------------------------------------------------------ 4 Le nez, le cœur, le téléphone
const boingS = (k: number) => tas(0.44, [[coup(240 + 30 * k, 0.02, 90), 0, 0.8], [boing([392, 440, 523][k - 1], 0.42, 18 + 2 * k), 0, 1.1], [cloche(1500, 0.05, VERRE, 0.01, { frappe: 0.8 }), 0, 0.4]], 0.0006, 0.08);
const carte = () => tas(0.2, [[bande(0.13, 610100, (t) => 1800 + 14000 * t, 0.9, (t) => cloc(t, 0.13) * 0.7), 0, 0.9], [cloche(1300, 0.04, BOIS, 0.007, { frappe: 1 }), 0.11, 0.7]], 0.001, 0.03);
/** Un cœur géant sort d'un petit écran : ça gonfle, ça claque, ça bat. */
const coeur = () => tas(1.25, [[osc(0.34, (t) => 170 + 640 * (t / 0.34) ** 1.7, (t) => cloc(t, 0.34) ** 0.7 * 0.5, rond), 0, 0.9], [osc(0.1, (t) => 300 + 2300 * (t / 0.1) ** 2, (t) => cloc(t, 0.1) * 0.8, rond), 0.3, 1], [marimba(72, 0.5, 0.9), 0.36, 0.6], [marimba(76, 0.5, 0.9), 0.42, 0.6], [marimba(79, 0.5, 0.9), 0.48, 0.6], [coup(72, 0.07, 50), 0.62, 0.9], [coup(66, 0.08, 40), 0.76, 0.8], [coup(72, 0.07, 50), 1.02, 0.6]], 0.001, 0.12);
/** Elle rougit : la bouilloire. */
const vapeur = () => { const d = 1.05, b = bande(d, 610110, () => 3900, 0.8, (t) => (t / d) ** 0.7 * cloc(t, d) ** 0.4 * 0.7); ajouter(b, osc(d, (t) => 1250 + 900 * (t / d) ** 0.6 + 26 * Math.sin(TAU * 17 * t), (t) => (t / d) * cloc(t, d) ** 0.4 * 0.32, rond), 0, 0.9); return fondu(b, 0.01, 0.14); };
/** Le téléphone tourne en l'air. */
const lance = () => { const d = 0.62, b = souffle(610120, 0.16, 500, 1900); const o = buf(d); ajouter(o, b, 0, 1); for (let k = 0; k < 6; k++) ajouter(o, bande(0.08, 610121 + k, (t) => 900 + 7000 * t, 0.9, (t) => cloc(t, 0.08)), 0.1 + 0.08 * k, 0.7 - 0.05 * k); return fondu(o, 0.001, 0.05); };
const plante = () => tas(0.6, [[coup(110, 0.055, 90), 0, 1.1], [froisse(610130, 0.34, 26, 1800), 0, 0.9], [cloche(320, 0.18, BOIS, 0.03, { frappe: 0.9 }), 0, 0.7], [froisse(610131, 0.2, 9, 1200), 0.26, 0.5]], 0.0005, 0.08);
/** La plante se redresse, ravie. */
const pousse = () => tas(0.85, [[glisse(0.4, 330, 980, 0.3), 0, 0.8], ...suite(4, (k): Couche => [cloche(mf([72, 76, 79, 84][k]), 0.5, JOUET, 0.09, { frappe: 0.3 }), 0.1 + 0.09 * k, 0.6])], 0.003, 0.14);
// ------------------------------------------------------------------ 5-6 Les jambes, le programme
const reveil = () => tas(0.36, [[osc(0.1, (t) => 420 + 1500 * (t / 0.1), (t) => cloc(t, 0.1) * 0.45, rond), 0, 0.9], [osc(0.1, (t) => 500 + 1700 * (t / 0.1), (t) => cloc(t, 0.1) * 0.45, rond), 0.11, 0.9], [cloche(1700, 0.06, BOIS, 0.01, { frappe: 0.9 }), 0.21, 0.4]], 0.001, 0.05);
const mainS = (k: number) => tas(0.3, [[souffle(610140 + k, 0.13, 600, 2600), 0, 0.8], [pizz(k === 1 ? 64 : 71, 0.25, 0.9), 0.1, 0.9]], 0.001, 0.05);
/** Deux genoux qui réclament : un roulement et un coup. */
const defi = () => tas(0.62, [...suite(8, (k): Couche => [bande(0.03, 610150 + k, () => 1900, 0.8, (t) => expo(t, 0.008)), 0.032 * k, 0.3 + 0.05 * k]), [coup(120, 0.06, 90), 0.28, 1], [pizz(48, 0.4, 1), 0.28, 0.7], [cloche(900, 0.2, METAL, 0.04, { frappe: 0.6 }), 0.28, 0.35]], 0.0008, 0.1);
/** Le canapé la rend : des ressorts, et un long soupir de mousse. */
const ressorts = () => tas(1.0, [[boing(150, 0.7, 11), 0, 1], [boing(210, 0.6, 14), 0.05, 0.6], [cloche(620, 0.3, METAL, 0.05, { frappe: 0.7 }), 0.02, 0.4], [bande(0.6, 610160, (t) => 900 - 700 * (t / 0.6), 0.6, (t) => cloc(t, 0.6) * 0.7), 0.3, 0.8]], 0.001, 0.14);
const page = () => tas(0.6, [[bande(0.26, 610170, (t) => 1500 + 5200 * (t / 0.26), 0.7, (t) => cloc(t, 0.26) ** 0.6 * (0.6 + 0.4 * Math.sin(TAU * 45 * t) ** 2)), 0, 1.1], [bande(0.12, 610171, () => 900, 0.7, (t) => cloc(t, 0.12)), 0.26, 0.8], [cloche(420, 0.08, BOIS, 0.014, { frappe: 0.8 }), 0.32, 0.5]], 0.001, 0.08);
const baguette = () => tas(0.42, [[cloche(880, 0.08, BOIS, 0.013, { frappe: 1 }), 0, 1], [cloche(880, 0.08, BOIS, 0.013, { frappe: 1 }), 0.15, 0.9], [clic(2800, 610180, 0.005), 0, 0.6], [clic(2800, 610181, 0.005), 0.15, 0.5]], 0.0005, 0.05);
const porteS = () => tas(0.62, [[cloche(1100, 0.1, METAL, 0.016, { frappe: 1 }), 0, 0.8], [clic(2400, 610190, 0.008), 0, 0.8], [souffle(610191, 0.48, 500, 1900), 0.03, 0.9], [cloche(230, 0.2, BOIS, 0.03, { frappe: 0.8 }), 0.05, 0.5]], 0.0005, 0.1);
/** La lumière entre : un accord qui s'ouvre, qui dure par-dessus la coupe. */
const lumiere = () => { const b = buf(2.4); [60, 67, 72, 76, 79, 84].forEach((m, k) => ajouter(b, osc(2.2 - 0.08 * k, () => mf(m), (t) => cloc(t, 2.2 - 0.08 * k) ** 0.7 * 0.16, rond), 0.06 * k, 1)); ajouter(b, bande(1.5, 610200, (t) => 700 + 3600 * (t / 1.5), 0.7, (t) => cloc(t, 1.5) * 0.6), 0, 0.8); [84, 88, 91, 96].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, VERRE, 0.16, { frappe: 0.15 }), 0.7 + 0.1 * k, 0.22)); return fondu(salle(b, 0.3, 0.85, 0.4), 0.02, 0.6); };
// ------------------------------------------------------------------ 7 Dehors
/** LE GRAND VENT : il arrive de loin, il emporte tout, il monte avec la caméra. */
const rafale = () => { const d = 3.0, b = bande(d, 610210, (t) => 380 + 1500 * cloc(t, d) ** 1.4, 0.55, (t) => cloc(t, d) ** 0.8 * (0.75 + 0.25 * Math.sin(TAU * 1.7 * t))); ajouter(b, bande(d, 610211, (t) => 900 + 2300 * cloc(t, d), 1.6, (t) => cloc(t, d) ** 1.5 * 0.7), 0, 0.7); return fondu(b, 0.03, 0.6); };
const feuilles = () => tas(2.6, [[froisse(610220, 2.3, 150, 3000), 0, 0.7], [bande(2.4, 610221, () => 4200, 0.6, (t) => cloc(t, 2.4) * (0.5 + 0.5 * Math.sin(TAU * 9 * t) ** 2) * 0.5), 0, 0.7]], 0.02, 0.5);
const oiseaux = () => { const b = buf(1.9), r = rng(610230); for (let k = 0; k < 12; k++) { const f = 2300 + 1500 * r(), n = 0.05 + 0.05 * r(); ajouter(b, osc(n, (t) => f + 1100 * Math.sin((Math.PI * t) / n) * (k % 2 ? 1 : -0.6), (t) => cloc(t, n) * 0.4), 1.6 * r(), 0.4 + 0.6 * r()); } for (let k = 0; k < 9; k++) ajouter(b, bande(0.05, 610231 + k, () => 1300, 0.8, (t) => cloc(t, 0.05)), 0.05 + 0.07 * k, 0.5 - 0.04 * k); return fondu(salle(b, 0.18, 0.8, 0.3), 0.004, 0.3); };
/** Le cerf-volant qui claque. */
const claque = () => tas(0.62, suite(5, (k): Couche => [bande(0.07, 610240 + k, () => 900 + 160 * (k % 2), 0.7, (t) => expo(t, 0.018)), 0.1 * k + 0.02 * (k % 2), 0.9 - 0.1 * k]), 0.001, 0.08);
const balaie = () => tas(0.62, [[souffle(610250, 0.2, 700, 2600), 0, 0.9], [souffle(610251, 0.2, 2500, 800), 0.26, 0.8], [cloche(1900, 0.05, JOUET, 0.01, { frappe: 0.3 }), 0.5, 0.2]], 0.003, 0.08);
/** Deux doigts sur le ciel : ça couine, ça s'étire, ça ne s'agrandit pas. */
const zoom = () => tas(0.72, [[filtreBande(osc(0.36, (t) => 420 + 900 * (t / 0.36) ** 1.4, (t) => cloc(t, 0.36) ** 0.6 * 0.5, rond), 1100, 0.9), 0, 1], [boing(620, 0.34, 23), 0.36, 0.7]], 0.004, 0.08);
const nuage = () => tas(0.8, [[osc(0.5, (t) => 520 - 180 * (t / 0.5), (t) => cloc(t, 0.5) * 0.26, rond), 0, 0.8], [bande(0.5, 610260, () => 1100, 0.6, (t) => cloc(t, 0.5) * 0.5), 0.06, 0.8]], 0.01, 0.14);
// ------------------------------------------------------------------ 8 La glace
const herbe = () => tas(0.2, [[froisse(610270, 0.1, 9, 2200), 0, 0.9], [coup(130, 0.02, 40), 0.02, 0.5]], 0.002, 0.04);
/** Le voilà : une toute petite fanfare. */
const tada = () => fondu(salle(tas(1.1, [[pizz(67, 0.25, 0.9), 0, 0.7], [pizz(67, 0.25, 0.9), 0.1, 0.7], ...suite(4, (k): Couche => [cloche(mf([72, 76, 79, 84][k]), 0.8, JOUET, 0.17, { frappe: 0.4 }), 0.2 + 0.004 * k, 0.6]), [glisse(0.2, 700, 1900, 0.2), 0.2, 0.5]], 0.001, 0.2), 0.16, 0.8, 0.25), 0.001, 0.25);
const goutteS = () => tas(0.32, [[osc(0.07, (t) => 620 + 2600 * (t / 0.07) ** 2, (t) => cloc(t, 0.07) * 0.6, rond), 0, 1], [osc(0.05, (t) => 900 + 3000 * t, (t) => cloc(t, 0.05) * 0.4, rond), 0.12, 0.5]], 0.001, 0.05);
const brille = () => tas(0.9, [[cloche(mf(96), 0.8, VERRE, 0.16, { frappe: 0.3 }), 0, 0.8], [cloche(mf(103), 0.6, VERRE, 0.1, { frappe: 0.2 }), 0.05, 0.4], [cloche(mf(108), 0.4, VERRE, 0.07, { frappe: 0.2 }), 0.1, 0.25]], 0.001, 0.2);
// ------------------------------------------------------------------ 9 On a signé
const tape = (g: number, f: number) => tas(0.12, [[bande(0.08, g, () => f, 0.7, (t) => expo(t, 0.015)), 0, 1], [coup(220, 0.016, 80), 0, 0.6]], 0.0005, 0.03);
const checkS = (k: number) => tas(0.28, [[tape(610280 + k, [1500, 1150, 1800, 1300][k - 1]), 0, 1], [pizz([60, 64, 67, 72][k - 1], 0.22, 0.8), 0, 0.6]], 0.0006, 0.05);
const tampon = () => salle(tas(0.42, [[coup(84, 0.075, 150), 0, 1.2], [cloche(300, 0.16, BOIS, 0.028, { frappe: 1 }), 0, 1], [clic(1500, 610290, 0.012), 0, 0.8], [froisse(610291, 0.08, 5, 1500), 0.02, 0.3]], 0.0004, 0.07), 0.1, 0.74, 0.16);
/** Il court sur l'écran : des semelles sur du verre, et la minuterie qui tourne. */
const course = () => { const d = 1.5, b = buf(d); for (let k = 0; k * 0.0683 < d - 0.06; k++) { ajouter(b, cloche(1250 + 180 * (k % 2), 0.05, VERRE, 0.009, { frappe: 1 }), 0.0683 * k, 0.45); ajouter(b, coup(250, 0.01, 60), 0.0683 * k, 0.5); } for (let k = 0; k < 10; k++) ajouter(b, cloche(k % 2 ? 2100 : 2500, 0.04, METAL, 0.006, { frappe: 1 }), 0.15 * k, 0.35); return fondu(b, 0.001, 0.04); };
/** La minuterie : deux clochettes qui se disputent. */
const sonnerie = () => { const d = 0.78, b = buf(d + 0.2); for (let k = 0; k * 0.034 < d; k++) ajouter(b, cloche(k % 2 ? 1980 : 2240, 0.22, METAL, 0.045, { frappe: 0.9 }), 0.034 * k, 0.34); return fondu(b, 0.0005, 0.2); };
const envol = () => tas(0.6, [[glisse(0.34, 420, 1700, 0.34), 0, 0.9], [cloche(520, 0.12, BOIS, 0.02, { frappe: 0.7 }), 0, 0.5], [glisse(0.2, 1500, 800, 0.22), 0.36, 0.6]], 0.001, 0.08);
const popS = (k: number) => tas(0.32, [[osc(0.06, (t) => 320 + 40 * k + 2300 * (t / 0.06) ** 2, (t) => cloc(t, 0.06) * 0.7, rond), 0, 0.9], [marimba([60, 62, 64, 65, 67, 69, 71, 72, 74, 76][k - 1] + 12, 0.28, 0.9), 0.045, 0.9]], 0.0008, 0.05);
const confettis = () => { const b = tas(1.2, [[clic(2600, 610300, 0.016), 0, 1.1], [coup(180, 0.04, 200), 0, 1], [froisse(610301, 0.8, 46, 4200), 0.06, 0.5]], 0.0005, 0.2); [84, 88, 91, 96].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, JOUET, 0.12, { frappe: 0.2 }), 0.05 + 0.06 * k, 0.35)); return fondu(b, 0.0005, 0.3); };
// ------------------------------------------------------------------ 10-12 La bouche
const pasS = (k: number) => tas(0.2, [[coup(118 + 14 * k, 0.026, 60), 0, 1], [bande(0.06, 610310 + k, () => 900 + 160 * k, 0.8, (t) => expo(t, 0.014)), 0, 0.7]], 0.0008, 0.04);
const tourne = () => tas(0.3, [[bande(0.22, 610320, (t) => 2200 + 5000 * t, 0.8, (t) => cloc(t, 0.22) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 40 * t) ** 2)), 0, 0.9]], 0.003, 0.05);
/** Il n'y a plus de bouche : un bouchon qu'on retire, puis de la peau toute lisse. */
const bouchon = () => tas(0.7, [[osc(0.07, (t) => 240 + 1500 * (t / 0.07) ** 2, (t) => cloc(t, 0.07) * 0.8, rond), 0, 1.1], [clic(1900, 610330, 0.006), 0.06, 0.6], [glisse(0.36, 1300, 520, 0.22), 0.16, 0.8]], 0.0008, 0.1);
const stylo = () => tas(0.3, [[cloche(1900, 0.05, METAL, 0.008, { frappe: 1 }), 0.1, 0.8], [clic(3600, 610340, 0.004), 0.1, 0.7], [souffle(610341, 0.14, 700, 1700), 0, 0.5]], 0.001, 0.04);
/** Une très longue phrase, mimée : des petits bruits de mains. */
const mime = () => tas(1.5, [...suite(6, (k): Couche => [souffle(610350 + k, 0.14, 700 + 200 * (k % 3), 2300 - 300 * (k % 2)), 0.24 * k, 0.7]), ...suite(5, (k): Couche => [osc(0.05, (t) => 500 + 90 * k + 2600 * t, (t) => cloc(t, 0.05) * 0.4, rond), 0.16 + 0.26 * k, 0.4])], 0.003, 0.12);
const question = () => { const b = buf(1.5); [67, 72, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
const air = (g: number, c: number, k: number) => { const v = vent(8, g, c); for (let i = 0; i < v.length; i++) v[i] *= k; return v; };
/** Le salon : la pendule, une lampe qui bourdonne, le téléphone qui vibre tout seul de temps en temps. */
function salonB() { const o = air(611000, 240, 0.28); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.02 * Math.sin(TAU * 100 * t) * (0.7 + 0.3 * Math.sin((TAU * t) / 4)); } for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 1050 : 1280, 0.1, BOIS, 0.013, { frappe: 0.8 }), k, 0.2); for (const a of [2.35, 6.6]) dansBoucle(o, osc(0.34, () => 160, (t) => cloc(t, 0.34) * 0.3, cran(2)), a, 0.16); return o; }
/** Le parc : l'air, les moineaux, les feuilles, un ballon très loin. */
function parcB() { const o = air(611100, 520, 0.5), r = rng(611101); for (let k = 0; k < 34; k++) { const f = 2500 + 1700 * r(), n = 0.05 + 0.06 * r(), s = r() > 0.5 ? 1 : -0.7; dansBoucle(o, osc(n, (t) => f + 900 * s * Math.sin((Math.PI * t) / n), (t) => cloc(t, n) * 0.4), 8 * r(), 0.12 + 0.12 * r()); } for (let k = 0; k < 60; k++) dansBoucle(o, bande(0.05, 611110 + k, () => 3600, 0.8, (t) => cloc(t, 0.05)), 8 * r(), 0.1); for (const a of [1.2, 3.9, 6.1]) dansBoucle(o, coup(140, 0.04, 40), a, 0.16); return o; }
/** La vitrine du dimanche : une petite boîte à musique, sans mélodie. */
function vitrineB() { const o = air(611200, 330, 0.24); for (let k = 0; k < 16; k++) dansBoucle(o, cloche(mf([72, 79, 76, 84][k % 4]), 0.5, JOUET, 0.1, { frappe: 0.2 }), 0.5 * k, 0.07); return o; }
/** Le soir : les grillons par la porte ouverte, la pendule qui ralentit. */
function soirB() { const o = air(611300, 260, 0.3); for (let k = 0; k < 16; k++) for (let n = 0; n < 4; n++) dansBoucle(o, osc(0.022, () => 4100 + 160 * (k % 3), (t) => cloc(t, 0.022) * 0.4), 0.5 * k + 0.034 * n, 0.1); for (let k = 0; k < 4; k++) dansBoucle(o, cloche(k % 2 ? 900 : 1080, 0.1, BOIS, 0.013, { frappe: 0.8 }), 2 * k + 0.1, 0.22); return o; }

export function genererPouce(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salon", salonB()); w("parc", parcB()); w("vitrine", vitrineB()); w("soir", soirB());
  for (let k = 1; k <= 3; k++) { w(`trotte-${k}`, trotte(k)); w(`boing-${k}`, boingS(k)); w(`pas-${k}`, pasS(k)); }
  for (let k = 1; k <= 4; k++) { w(`borne-${k}`, borne(k)); w(`check-${k}`, checkS(k)); } for (let k = 1; k <= 2; k++) w(`main-${k}`, mainS(k)); for (let k = 1; k <= 10; k++) w(`pop-${k}`, popS(k));
  const S: Record<string, () => Float32Array> = { saute, bottes, badge, casque, file, crisse, stoppe, panneau, rouleau, drapeau, sueur, valise, salut, plonge, plop, papier, plume, plie, carte, coeur, vapeur, lance, plante, pousse, reveil, defi, ressorts, page, baguette, porte: porteS, lumiere, rafale, feuilles, oiseaux, claque, balaie, zoom, nuage, herbe, tada, goutte: goutteS, brille, tampon, course, sonnerie, envol, confettis, tourne, bouchon, stylo, mime, question };
  for (const [n, f] of Object.entries(S)) w(n, f());
}
