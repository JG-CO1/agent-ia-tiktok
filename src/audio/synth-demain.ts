/**
 * Bruitages du Short « le moi de demain est entré dans ma cuisine » (humour-demain, monde demain) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   la porte jaune : coup (coup de pied à 0,0 s), claque-1..3, ouvre, grince, volet, ampoule, gresille, saute ; les pas : pas-1..3, pantoufle, chausson ; la vaisselle : tangue, glisseassiette, attrape, pose, volee, empile ;
 *   nez à nez : nez, page, colle, decolle, moi, ah ; les trucs : aveu, evier, dossier, vide, yaourt, comment, radiateur, chose, recule ; eux : oreiller, lui, skate, siffle, platre, manche, cogne, passe, leve ;
 *   la table : maillet, vote, hierindex, nappe, ronfle, oeil, croque, mache, classique ; la sœur : mousse, soeur, yeux, sourire, balais ; douze minutes : galop, bulle-1..4, brille, fige ;
 *   la fin : check, calin, lunettes, dents, tetes, question. Boucles (8 s) : cuisine, couloir, savon, soir.
 * Générés par `npx tsx scripts/gen-sfx-demain.ts` dans video/public/sfx/demain/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, filtreBande, cloche, PARTIELS_CHAUDE, mf, pizz, marimba, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], FAIENCE: Partiel[] = [[1, 1, 1], [1.83, 0.6, 0.6], [3.4, 0.35, 0.35], [5.1, 0.18, 0.2]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
type Couche = [Float32Array, number, number];
const tas = (d: number, C: Couche[], e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const suite = (n: number, f: (k: number) => Couche): Couche[] => Array.from({ length: n }, (_, k) => f(k));
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const froisse = (g: number, d: number, n: number, f = 3200) => { const r = rng(g), b = buf(d + 0.06); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + 1 + k, () => f + 2400 * r(), 0.9, (t) => expo(t, 0.007)), d * r(), 0.35 + 0.65 * r()); return b; };
const boing = (f: number, d: number, v = 17) => osc(d, (t) => f * (1 + 0.34 * Math.sin(TAU * v * t) * expo(t, d * 0.34)), (t) => att(t, 0.003) * expo(t, d * 0.3) * 0.6, rond);
/** Une assiette touche une assiette. */
const tinte = (f: number, g = 0.8, tau = 0.045) => cloche(f, tau * 7, FAIENCE, tau, { frappe: g });
/** Un passage d'air, grave vers aigu ou l'inverse. */
const souffle = (g: number, d: number, a: number, b: number) => bande(d, g, (t) => a + (b - a) * (t / d), 0.9, (t) => cloc(t, d) * 0.8);

// ------------------------------------------------------------------ La porte jaune
/** 0,0 s : le coup de pied. Bois, serrure, et la porte qui frappe le mur. */
const coupS = () => fondu(salle(tas(0.75, [[coup(78, 0.1, 190), 0, 1.2], [clic(2600, 510001, 0.014), 0, 1.1], [cloche(210, 0.3, BOIS, 0.05, { frappe: 1 }), 0, 1], [cloche(900, 0.2, METAL, 0.03, { frappe: 0.8 }), 0.01, 0.5], [coup(96, 0.05, 90), 0.2, 0.7], [cloche(310, 0.2, BOIS, 0.035, { frappe: 0.9 }), 0.2, 0.6], ...suite(7, (k): Couche => [tinte(1500 + 190 * (k % 4), 0.6, 0.03), 0.07 + 0.045 * k, 0.32])], 0.0003, 0.1), 0.12, 0.76, 0.2), 0.0003, 0.15);
const claqueS = (k: number) => fondu(salle(tas(0.5, [[coup(92 - 8 * k, 0.09, 130), 0, 1.1], [clic(1900, 510010 + k, 0.012), 0, 1], [cloche(240 - 16 * k, 0.24, BOIS, 0.04, { frappe: 1 }), 0, 0.8], [cloche(1250 + 90 * k, 0.12, METAL, 0.02, { frappe: 0.9 }), 0.016, 0.5], [cloche(180, 0.14, BOIS, 0.022, { frappe: 0.6 }), 0.1, 0.35]], 0.0004, 0.08), 0.12, 0.76, 0.18), 0.0004, 0.14);
const ouvre = () => tas(0.6, [[cloche(1100, 0.1, METAL, 0.016, { frappe: 0.9 }), 0, 0.7], [clic(2400, 510020, 0.008), 0, 0.7], [souffle(510021, 0.4, 500, 1700), 0.03, 0.8], [coup(110, 0.04, 40), 0.36, 0.6]], 0.0006, 0.1);
const grince = () => tas(1.05, [[filtreBande(osc(0.85, (t) => 210 + 90 * Math.sin(5 * t) + 120 * t, (t) => cloc(t, 0.85) * (0.5 + 0.5 * Math.sin(TAU * 13 * t) ** 2) * 0.4, cran(5)), 1300, 4), 0.02, 1], [cloche(1000, 0.1, METAL, 0.016, { frappe: 0.9 }), 0, 0.5]], 0.002, 0.14);
/** Le volet des jours : trois lamelles qui claquent. */
const volet = () => tas(0.34, [...suite(3, (k): Couche => [cloche(820 + 130 * k, 0.07, BOIS, 0.011, { frappe: 1 }), 0.075 * k, 0.6 + 0.2 * k]), ...suite(3, (k): Couche => [clic(3400, 510030 + k, 0.004), 0.075 * k, 0.7])], 0.0005, 0.05);
const ampouleS = () => tas(0.7, [[clic(4200, 510040, 0.004), 0, 0.7], [cloche(mf(88), 0.6, VERRE, 0.12, { frappe: 0.3 }), 0.01, 0.6], [cloche(mf(95), 0.4, VERRE, 0.07, { frappe: 0.2 }), 0.05, 0.35]], 0.0008, 0.14);
const gresille = () => { const d = 1.6, b = osc(d, () => 100, (t) => cloc(t, d) ** 0.5 * 0.22, cran(7)), r = rng(510050); for (let k = 0; k < 46; k++) ajouter(b, clic(3600 + 2600 * r(), 510051 + k, 0.003), 0.05 + 1.45 * r(), 0.25 + 0.5 * r()); return fondu(filtreBande(b, 2300, 0.7), 0.02, 0.2); };
const sauteS = () => fondu(salle(tas(0.8, [[coup(330, 0.018, 380), 0, 1.1], [clic(5200, 510100, 0.008), 0, 1.1], [bande(0.12, 510101, () => 2100, 0.7, (t) => expo(t, 0.025)), 0, 0.9], ...suite(9, (k): Couche => [cloche(2700 + 330 * ((k * 5) % 7), 0.14, VERRE, 0.025, { frappe: 0.7 }), 0.13 + 0.05 * k + 0.02 * (k % 3), 0.42]), [osc(0.5, (t) => 420 - 330 * (t / 0.5), (t) => cloc(t, 0.5) * 0.25, rond), 0.04, 0.7]], 0.0004, 0.12), 0.14, 0.78, 0.25), 0.0004, 0.2);
// ------------------------------------------------------------------ Les pas
const pasS = (k: number) => tas(0.2, [[coup(118 + 14 * k, 0.026, 60), 0, 1], [bande(0.06, 510110 + k, () => 900 + 160 * k, 0.8, (t) => expo(t, 0.014)), 0, 0.7]], 0.0008, 0.04);
const pantoufle = () => tas(0.36, [[bande(0.24, 510120, (t) => 900 - 1500 * t, 0.7, (t) => cloc(t, 0.24) * 0.8), 0, 1], [coup(100, 0.02, 30), 0.17, 0.5]], 0.004, 0.06);
const chausson = () => tas(0.34, [[osc(0.12, (t) => 640 + 900 * (t / 0.12), (t) => cloc(t, 0.12) * 0.4, rond), 0, 0.6], [coup(130, 0.024, 50), 0, 0.8]], 0.001, 0.05);
// ------------------------------------------------------------------ La vaisselle
const tangue = () => { const b = buf(0.9), r = rng(510130); for (let k = 0; k < 15; k++) ajouter(b, tinte(1250 + 900 * r(), 0.6, 0.026), 0.72 * (k / 15) + 0.03 * r(), 0.3 + 0.5 * cloc(k, 15)); return fondu(b, 0.001, 0.12); };
const glisseassiette = () => tas(0.62, [[bande(0.2, 510150, (t) => 1900 + 3000 * t, 1, (t) => cloc(t, 0.2) * 0.5), 0, 0.9], [osc(0.42, (t) => 620 + 1250 * Math.sin((Math.PI * t) / 0.84), (t) => cloc(t, 0.42) * 0.32, rond), 0.12, 0.9]], 0.002, 0.08);
const attrapeS = () => tas(0.36, [[bande(0.09, 510160, () => 1300, 0.7, (t) => expo(t, 0.018)), 0, 1], [coup(160, 0.024, 60), 0, 0.8], [tinte(1750, 0.4, 0.03), 0.004, 0.6]], 0.0006, 0.06);
const poseS = () => tas(0.5, [[tinte(1420, 0.9, 0.05), 0, 1], [tinte(1760, 0.6, 0.03), 0.055, 0.5], [tinte(1600, 0.5, 0.022), 0.1, 0.35], [coup(210, 0.014, 60), 0, 0.5]], 0.0005, 0.09);
/** Les assiettes volent de main en main : une par double croche, qui monte. */
const volee = () => { const b = buf(2.5), G = [72, 74, 76, 79, 81, 84, 86, 88]; for (let k = 0; k < 22; k++) { const a = 0.1 * k; ajouter(b, tinte(mf(G[(k * 3) % 8]) * 1.5, 0.7, 0.034), a, 0.55); ajouter(b, souffle(510170 + k, 0.09, 1500, 3600), a + 0.03, 0.28); } return fondu(b, 0.001, 0.2); };
const empile = () => tas(0.62, [...suite(6, (k): Couche => [tinte(1050 + 130 * k, 0.9, 0.032), 0.07 * k, 0.6]), [coup(150, 0.03, 40), 0.35, 0.6]], 0.0006, 0.1);
// ------------------------------------------------------------------ Nez à nez
const nez = () => tas(0.42, [[osc(0.13, (t) => 520 + 1500 * (t / 0.13), (t) => cloc(t, 0.13) * 0.42, rond), 0, 0.9], [osc(0.13, (t) => 545 + 1540 * (t / 0.13), (t) => cloc(t, 0.13) * 0.42, rond), 0.004, 0.9], [pizz(67, 0.2, 0.8), 0.18, 0.7], [pizz(71, 0.2, 0.8), 0.18, 0.6]], 0.001, 0.07);
const pageS = () => tas(0.6, [[bande(0.16, 510200, (t) => 2600 + 9000 * t, 0.7, (t) => cloc(t, 0.16) ** 0.6 * (0.6 + 0.4 * Math.sin(TAU * 60 * t) ** 2)), 0, 1.1], ...suite(6, (k): Couche => [bande(0.05, 510201 + k, () => 1300 + 140 * k, 0.8, (t) => cloc(t, 0.05)), 0.16 + 0.055 * k, 0.55])], 0.001, 0.08);
const colle = () => tas(0.4, [[bande(0.12, 510210, (t) => 1500 - 7000 * t, 0.6, (t) => expo(t, 0.03)), 0, 1.1], [coup(240, 0.028, 120), 0, 1], [osc(0.16, (t) => 380 - 900 * t, (t) => cloc(t, 0.16) * 0.3, rond), 0.03, 0.6]], 0.0005, 0.07);
const decolle = () => tas(0.42, [[osc(0.16, (t) => 260 + 1900 * (t / 0.16) ** 2, (t) => cloc(t, 0.16) * 0.42, rond), 0, 0.8], [bande(0.24, 510220, (t) => 1800 + 3800 * t, 0.8, (t) => cloc(t, 0.24) * 0.7), 0.05, 1]], 0.001, 0.07);
const moiS = () => tas(0.62, [[coup(74, 0.12, 120), 0, 1.1], [pizz(43, 0.5, 1), 0, 0.9], [pizz(50, 0.5, 1), 0.004, 0.8], [clic(1600, 510230, 0.012), 0, 0.7]], 0.0005, 0.12);
/** Il vient de comprendre : deux notes qui descendent sur la pointe des pieds. */
const ahS = () => tas(0.95, [[pizz(64, 0.4, 0.9), 0, 0.8], [pizz(60, 0.5, 0.9), 0.24, 0.8], [osc(0.4, (t) => 330 - 150 * (t / 0.4), (t) => cloc(t, 0.4) * 0.2, rond), 0.24, 0.7]], 0.001, 0.18);
// ------------------------------------------------------------------ Les trucs
const aveu = () => tas(0.7, [...suite(4, (k): Couche => [pizz([67, 66, 65, 60][k], 0.3, 0.8), 0.13 * k, 0.7]), [froisse(510240, 0.4, 7, 1700), 0.05, 0.25]], 0.001, 0.14);
const evier = () => { const b = buf(0.95), r = rng(510250); ajouter(b, coup(70, 0.08, 40), 0, 0.8); for (let k = 0; k < 10; k++) ajouter(b, tinte(760 + 900 * r(), 0.7, 0.05), 0.5 * (k / 10) ** 0.8, 0.5); ajouter(b, filtreBande(osc(0.4, (t) => 150 + 60 * t, (t) => cloc(t, 0.4) * 0.3, cran(4)), 700, 3), 0.42, 0.7); return fondu(b, 0.001, 0.14); };
const dossierS = () => tas(0.5, [[cloche(620, 0.06, BOIS, 0.01, { frappe: 1 }), 0, 0.6], [bande(0.24, 510270, (t) => 1200 + 5200 * t, 0.8, (t) => cloc(t, 0.24) * 0.8), 0.02, 1], [froisse(510271, 0.18, 7, 2600), 0.18, 0.5]], 0.001, 0.07);
/** Il n'y a rien dedans : un petit courant d'air. */
const vide = () => tas(0.85, [[bande(0.7, 510280, (t) => 900 + 500 * Math.sin(5 * t), 3, (t) => cloc(t, 0.7) * 0.8), 0, 1], [osc(0.6, (t) => 880 + 120 * Math.sin(6 * t), (t) => cloc(t, 0.6) * 0.1), 0.05, 0.8]], 0.02, 0.14);
const yaourtS = () => tas(0.42, [[bande(0.13, 510290, (t) => 3600 - 9000 * t, 0.8, (t) => cloc(t, 0.13) * 0.8), 0, 0.9], [osc(0.07, (t) => 300 + 2600 * (t / 0.07) ** 2, (t) => cloc(t, 0.07) * 0.7, rond), 0.13, 1]], 0.001, 0.06);
const comment = () => tas(0.55, [[osc(0.2, (t) => 330 + 520 * (t / 0.2) ** 1.6, (t) => cloc(t, 0.2) * 0.4, rond), 0, 0.8], [boing(420, 0.35, 21), 0.17, 0.5]], 0.001, 0.1);
/** Le radiateur : un coup dans les tuyaux, et quelque chose qui gargouille. */
const radiateurS = () => fondu(salle(tas(0.95, [[cloche(196, 0.8, METAL, 0.16, { frappe: 1 }), 0, 1], [cloche(147, 0.6, METAL, 0.12, { frappe: 0.8 }), 0.14, 0.7], [coup(88, 0.06, 70), 0, 0.8], ...suite(6, (k): Couche => [osc(0.09, (t) => 150 + 40 * k + 900 * t, (t) => cloc(t, 0.09) * 0.5, rond), 0.3 + 0.085 * k, 0.6])], 0.0008, 0.14), 0.2, 0.8, 0.3), 0.0008, 0.24);
const choseS = () => tas(0.62, [[filtreBande(osc(0.34, (t) => 210 + 190 * Math.sin((Math.PI * t) / 0.34), (t) => cloc(t, 0.34) * (0.6 + 0.4 * Math.sin(TAU * 24 * t)) * 0.6, cran(3)), 900, 2.4), 0, 1.1], [osc(0.12, (t) => 700 + 1100 * (t / 0.12), (t) => cloc(t, 0.12) * 0.3, rond), 0.38, 0.8]], 0.004, 0.08);
const recule = () => tas(0.62, [[bande(0.1, 510300, () => 1500, 1.4, (t) => cloc(t, 0.1) * 0.6), 0, 0.9], [coup(120, 0.03, 60), 0.12, 0.9], [bande(0.1, 510301, () => 1650, 1.4, (t) => cloc(t, 0.1) * 0.6), 0.2, 0.8], [coup(108, 0.03, 60), 0.32, 0.9]], 0.001, 0.08);
// ------------------------------------------------------------------ Ceux d'après
const oreiller = () => tas(0.6, [[bande(0.4, 510310, (t) => 700 - 700 * t, 0.6, (t) => cloc(t, 0.4) * 0.9), 0, 1], [osc(0.45, (t) => 260 - 110 * (t / 0.45), (t) => cloc(t, 0.45) * 0.2, rond), 0.04, 0.8]], 0.006, 0.1);
const lui = () => tas(0.42, [[souffle(510320, 0.12, 900, 2600), 0, 0.7], [cloche(980, 0.12, BOIS, 0.018, { frappe: 1 }), 0.1, 0.9], [pizz(69, 0.25, 0.9), 0.1, 0.7]], 0.001, 0.07);
/** Le skate : des roulettes sur du carrelage, un joint toutes les deux dalles. */
const skate = () => { const d = 1.15, b = bande(d, 510330, (t) => 620 + 1100 * cloc(t, d), 0.8, (t) => cloc(t, d) ** 0.7 * 0.8); for (let k = 0; k < 12; k++) { ajouter(b, cloche(330, 0.06, BOIS, 0.009, { frappe: 1 }), 0.05 + 0.088 * k, 0.6 * cloc(0.05 + 0.088 * k, d)); ajouter(b, cloche(350, 0.05, BOIS, 0.008, { frappe: 1 }), 0.075 + 0.088 * k, 0.45 * cloc(0.05 + 0.088 * k, d)); } return fondu(b, 0.01, 0.2); };
const siffle = () => tas(0.5, [[osc(0.36, (t) => 1300 + 900 * Math.sin((Math.PI * t) / 0.36), (t) => cloc(t, 0.36) * 0.24), 0, 1]], 0.006, 0.08);
const platre = () => tas(0.42, [[cloche(520, 0.1, BOIS, 0.016, { frappe: 0.9 }), 0, 0.9], [cloche(470, 0.1, BOIS, 0.016, { frappe: 0.9 }), 0.13, 0.8], [froisse(510340, 0.1, 5, 1500), 0, 0.3]], 0.0008, 0.07);
const manche = () => tas(0.42, [[souffle(510350, 0.3, 380, 1100), 0, 1], [cloche(410, 0.1, BOIS, 0.016, { frappe: 0.7 }), 0.02, 0.5]], 0.002, 0.07);
/** La pancarte prend le cadre de la porte en plein carton. */
const cogne = () => tas(0.62, [[coup(150, 0.045, 160), 0, 1.1], [bande(0.12, 510360, () => 700, 0.6, (t) => expo(t, 0.03)), 0, 1], [cloche(290, 0.3, BOIS, 0.05, { frappe: 1 }), 0, 0.9], [boing(170, 0.5, 13), 0.03, 0.7]], 0.0004, 0.1);
const passe = () => tas(0.55, [[souffle(510370, 0.42, 500, 1500), 0, 0.9], [filtreBande(osc(0.3, (t) => 340 + 130 * t, (t) => cloc(t, 0.3) * 0.25, cran(5)), 1500, 4), 0.05, 0.6]], 0.004, 0.09);
const leve = () => tas(0.62, [[souffle(510380, 0.16, 700, 2200), 0, 0.7], [marimba(60, 0.4, 0.8), 0.13, 0.7], [marimba(67, 0.4, 0.8), 0.2, 0.7], [coup(140, 0.03, 60), 0.13, 0.7]], 0.002, 0.12);
// ------------------------------------------------------------------ La table
/** La louche sur la table : très officiel. */
const maillet = () => tas(0.55, [[coup(170, 0.035, 80), 0, 1], [cloche(760, 0.4, METAL, 0.07, { frappe: 1 }), 0, 0.8], [cloche(380, 0.12, BOIS, 0.02, { frappe: 1 }), 0, 0.8]], 0.0005, 0.1);
const vote = () => tas(0.62, [[pizz(48, 0.5, 1), 0, 0.8], [pizz(55, 0.5, 0.9), 0.02, 0.6], [bande(0.3, 510390, () => 520, 0.6, (t) => cloc(t, 0.3) * 0.5), 0.1, 0.6]], 0.001, 0.12);
const hierindex = () => tas(0.75, [...suite(7, (k): Couche => [osc(0.06, (t) => 420 + 60 * k + 2200 * t, (t) => cloc(t, 0.06) * 0.5, rond), 0.022 * k, 0.6]), [coup(82, 0.1, 120), 0.17, 1], [pizz(43, 0.5, 1), 0.17, 0.9]], 0.0008, 0.14);
const nappeS = () => tas(0.7, [[bande(0.5, 510400, (t) => 420 + 1500 * (t / 0.5), 0.6, (t) => cloc(t, 0.5) ** 0.8), 0, 1], ...suite(3, (k): Couche => [bande(0.09, 510401 + k, () => 600, 0.6, (t) => cloc(t, 0.09)), 0.4 + 0.07 * k, 0.4])], 0.006, 0.12);
const ronfle = () => tas(1.4, [[filtreBande(osc(0.62, (t) => 74 + 26 * (t / 0.62), (t) => cloc(t, 0.62) * (0.5 + 0.5 * Math.sin(TAU * 27 * t) ** 2) * 0.7, cran(4)), 420, 1.6), 0, 1], [osc(0.55, (t) => 1150 - 480 * (t / 0.55), (t) => cloc(t, 0.55) * 0.12), 0.74, 0.8]], 0.02, 0.14);
const oeil = () => tas(0.34, [[osc(0.1, (t) => 700 + 1400 * (t / 0.1), (t) => cloc(t, 0.1) * 0.4, rond), 0, 0.8], [cloche(mf(91), 0.2, JOUET, 0.03), 0.09, 0.6]], 0.001, 0.05);
const croque = () => tas(0.32, [[clic(2300, 510410, 0.012), 0, 1.1], [froisse(510411, 0.13, 10, 1700), 0.01, 0.9], [coup(230, 0.016, 80), 0, 0.7]], 0.0005, 0.05);
const mache = () => tas(0.75, suite(4, (k): Couche => [bande(0.1, 510430 + k, () => 640 + 90 * (k % 2), 0.8, (t) => cloc(t, 0.1) * (0.5 + 0.5 * Math.sin(TAU * 45 * t) ** 2)), 0.17 * k, 0.8]), 0.004, 0.08);
const classique = () => tas(0.72, [[cloche(mf(79), 0.6, METAL, 0.12, { frappe: 0.4 }), 0.02, 0.6], [pizz(55, 0.4, 0.9), 0, 0.8], [pizz(48, 0.5, 0.9), 0.16, 0.7]], 0.001, 0.14);
// ------------------------------------------------------------------ La grande sœur
const mousse = () => { const b = buf(0.9), r = rng(510440); for (let k = 0; k < 34; k++) ajouter(b, osc(0.03, (t) => 900 + 2600 * r() + 9000 * t, (t) => cloc(t, 0.03) * 0.4), 0.82 * r(), 0.3 + 0.5 * r()); for (let k = 0; k < 3; k++) ajouter(b, bande(0.16, 510441 + k, () => 2400, 0.9, (t) => cloc(t, 0.16) * 0.5), 0.05 + 0.24 * k, 0.6); return fondu(b, 0.004, 0.1); };
/** Elle entre : trois pas lents, une note grave tenue. */
const soeurS = () => tas(1.35, [[pizz(38, 0.8, 1), 0, 0.9], [pizz(45, 0.8, 0.8), 0.01, 0.6], [coup(96, 0.05, 50), 0.02, 0.9], [coup(96, 0.05, 50), 0.42, 0.8], [coup(96, 0.05, 50), 0.82, 0.9]], 0.001, 0.2);
/** Personne ne bouge : on n'entend que les yeux. */
const yeux = () => tas(0.95, suite(5, (k): Couche => [cloche(k % 2 ? 1700 : 1420, 0.09, BOIS, 0.012, { frappe: 0.9 }), 0.17 * k, 0.6]), 0.0008, 0.06);
const sourire = () => tas(1.15, [...suite(4, (k): Couche => [cloche(mf([79, 83, 86, 91][k]), 0.8, JOUET, 0.14, { frappe: 0.2 }), 0.07 * k, 0.5]), [cloche(mf(98), 0.7, VERRE, 0.1, { frappe: 0.2 }), 0.33, 0.4]], 0.001, 0.2);
const balaisS = () => tas(0.75, [[souffle(510450, 0.26, 500, 2300), 0, 0.9], ...suite(7, (k): Couche => [cloche(430 + 52 * k, 0.1, BOIS, 0.018, { frappe: 1 }), 0.1 + 0.045 * k, 0.6]), [coup(120, 0.04, 60), 0.42, 0.7]], 0.002, 0.1);
// ------------------------------------------------------------------ Douze minutes
/** Le galop : bois, casseroles et mains, deux fois plus vite que la musique. */
const galop = () => { const d = 3.2, b = buf(d), p = 60 / 172 / 4; for (let k = 0; k * p < d - 0.2; k++) { const a = k * p, g = 0.4 + 0.6 * (a / d); if (k % 4 === 0) ajouter(b, coup(98, 0.045, 80), a, 0.8 * g); if (k % 4 !== 1) ajouter(b, cloche(k % 4 === 2 ? 640 : 860, 0.08, BOIS, 0.012, { frappe: 1 }), a, 0.42 * g); if (k % 8 === 4) ajouter(b, cloche(520, 0.16, METAL, 0.024, { frappe: 1 }), a, 0.5 * g); if (k % 16 === 14) ajouter(b, bande(0.06, 510460 + k, () => 1500, 0.7, (t) => expo(t, 0.014)), a, 0.8 * g); } return fondu(b, 0.001, 0.05); };
const bulleS = (k: number) => tas(0.42, [[osc(0.14, (t) => 300 + 70 * k + (900 + 160 * k) * (t / 0.14) ** 1.5, (t) => cloc(t, 0.14) * 0.6, rond), 0, 1], [cloche(mf(84 + [0, 3, 5, 7][k - 1]), 0.3, JOUET, 0.05, { frappe: 0.2 }), 0.11, 0.5]], 0.002, 0.06);
const brilleS = () => { const b = buf(1.7), r = rng(510480), G = [84, 88, 91, 96, 100]; for (let k = 0; k < 20; k++) ajouter(b, cloche(mf(G[k % 5]), 0.6, VERRE, 0.09, { frappe: 0.15 }), 1.2 * (k / 20) ** 1.2 + 0.02 * r(), 0.3); return fondu(salle(b, 0.25, 0.84, 0.3), 0.004, 0.4); };
/** Tout se fige : un seul coup, puis un accord qui reste en l'air. */
const fige = () => { const b = buf(2.0); ajouter(b, coup(66, 0.13, 150), 0, 1.1); ajouter(b, clic(3200, 510490, 0.012), 0, 0.9); [72, 76, 79, 84].forEach((m, k) => ajouter(b, cloche(mf(m), 1.7, PARTIELS_CHAUDE, 0.5, { frappe: 0.25 }), 0.004 * k, 0.4)); return fondu(salle(b, 0.28, 0.85, 0.3), 0.0005, 0.5); };
// ------------------------------------------------------------------ La fin
const claquemain = (g: number, f = 1500) => tas(0.12, [[bande(0.08, g, () => f, 0.7, (t) => expo(t, 0.016)), 0, 1], [coup(210, 0.016, 80), 0, 0.6]], 0.0005, 0.03);
/** Le check compliqué : paume, dos, poing, poing, coude, paume. */
const check = () => tas(1.55, [[claquemain(510500), 0, 0.9], [claquemain(510501, 1100), 0.24, 0.8], [coup(180, 0.03, 60), 0.5, 1], [coup(180, 0.03, 60), 0.66, 1], [souffle(510502, 0.2, 700, 2200), 0.8, 0.6], [claquemain(510503, 1700), 1.06, 1.1], [marimba(72, 0.4, 0.7), 1.06, 0.5], [marimba(76, 0.4, 0.7), 1.14, 0.5]], 0.0006, 0.14);
const calin = () => tas(0.36, [[bande(0.07, 510510, (t) => 2600 + 9000 * t, 1, (t) => cloc(t, 0.07) * 0.8), 0, 1], [osc(0.05, (t) => 900 + 5000 * t, (t) => cloc(t, 0.05) * 0.5, rond), 0.05, 0.9]], 0.001, 0.05);
const lunettesS = () => tas(0.55, [[cloche(1900, 0.06, METAL, 0.01, { frappe: 0.9 }), 0, 0.6], [cloche(2100, 0.06, METAL, 0.01, { frappe: 0.9 }), 0.13, 0.6], [bande(0.3, 510520, () => 480, 0.6, (t) => cloc(t, 0.3) * 0.5), 0.14, 0.7]], 0.0008, 0.08);
const dents = () => tas(0.85, [[cloche(mf(100), 0.7, VERRE, 0.14, { frappe: 0.4 }), 0.03, 0.8], [cloche(mf(105), 0.5, VERRE, 0.09, { frappe: 0.3 }), 0.06, 0.4], [osc(0.14, (t) => 900 + 1200 * (t / 0.14), (t) => cloc(t, 0.14) * 0.2, rond), 0, 0.6]], 0.001, 0.16);
const tetes = () => tas(0.75, suite(7, (k): Couche => [osc(0.07, (t) => 300 + 75 * k + 2600 * t, (t) => cloc(t, 0.07) * 0.6, rond), 0.055 * k, 0.8]), 0.001, 0.08);
const question = () => { const b = buf(1.5); [67, 72, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
const air = (g: number, c: number, k: number) => { const v = vent(8, g, c); for (let i = 0; i < v.length; i++) v[i] *= k; return v; };
/** La cuisine sale : le frigo, la pendule, le robinet qui goutte. */
function cuisineB() { const o = air(511000, 230, 0.3); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.032 * Math.sin(TAU * 50 * t) + 0.016 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 1150 : 1400, 0.1, BOIS, 0.013, { frappe: 0.8 }), k, 0.2); for (let k = 0; k < 5; k++) dansBoucle(o, osc(0.08, (t) => 560 + 1500 * (t / 0.08) ** 2, (t) => cloc(t, 0.08) * 0.5, rond), 1.6 * k + 0.55, 0.26); return o; }
/** Le couloir violet, derrière la porte ouverte : un souffle chaud, très loin. */
function couloirB() { const o = air(511100, 560, 0.42); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += (0.026 * Math.sin(TAU * 98 * t) + 0.018 * Math.sin(TAU * 146.875 * t)) * (0.7 + 0.3 * Math.sin((TAU * t) / 4)); } for (let k = 0; k < 4; k++) dansBoucle(o, cloche(mf([79, 84, 81, 86][k]), 1.2, JOUET, 0.25), 2 * k + 0.4, 0.07); return o; }
/** La mousse et les éponges. */
function savonB() { const o = air(511200, 300, 0.22), r = rng(511201); for (let k = 0; k < 90; k++) { const f = 900 + 2600 * r(); dansBoucle(o, osc(0.03, (t) => f + 9000 * t, (t) => cloc(t, 0.03) * 0.4), 8 * r(), 0.24); } for (let k = 0; k < 16; k++) dansBoucle(o, bande(0.18, 511210 + k, () => 2100, 0.9, (t) => cloc(t, 0.18) * 0.4), 0.5 * k, 0.24); return o; }
/** Le soir : la pendule ralentit, l'ampoule bourdonne. */
function soirB() { const o = air(511300, 210, 0.32); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.022 * Math.sin(TAU * 100 * t) * (0.75 + 0.25 * Math.sin((TAU * t) / 2)); } for (let k = 0; k < 4; k++) dansBoucle(o, cloche(k % 2 ? 900 : 1080, 0.1, BOIS, 0.013, { frappe: 0.8 }), 2 * k + 0.1, 0.24); return o; }

export function genererDemain(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisineB()); w("couloir", couloirB()); w("savon", savonB()); w("soir", soirB());
  for (let k = 1; k <= 3; k++) { w(`claque-${k}`, claqueS(k)); w(`pas-${k}`, pasS(k)); } for (let k = 1; k <= 4; k++) w(`bulle-${k}`, bulleS(k));
  const S: Record<string, () => Float32Array> = { coup: coupS, ouvre, grince, volet, ampoule: ampouleS, gresille, saute: sauteS, pantoufle, chausson, tangue, glisseassiette, attrape: attrapeS, pose: poseS, volee, empile, nez, page: pageS, colle, decolle, moi: moiS, ah: ahS, aveu, evier, dossier: dossierS, vide, yaourt: yaourtS, comment, radiateur: radiateurS, chose: choseS, recule, oreiller, lui, skate, siffle, platre, manche, cogne, passe, leve, maillet, vote, hierindex, nappe: nappeS, ronfle, oeil, croque, mache, classique, mousse, soeur: soeurS, yeux, sourire, balais: balaisS, galop, brille: brilleS, fige, check, calin, lunettes: lunettesS, dents, tetes, question };
  for (const [n, f] of Object.entries(S)) w(n, f());
}
