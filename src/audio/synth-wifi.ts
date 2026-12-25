/**
 * Bruitages du Short « Ma mamie, elle a le wifi » (humour-wifi, monde wifi) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   ouverture : papier (claquement franc à 0,0 s), deroule, marche-1..3, vase, casse, saut, retombe, coussin, chat, pages ;
 *   la photo : envoi, echec, canne, stylo, cahier, classeur, gribouille ; la ville : volet, pluf, cascade ; les chiens : pointe, tetes, couine, assis, file, pile, noble, pince ;
 *   le tracteur : lierre, feuilles, botte, frotte, coa ; les cousins : zoom, sapin, crie, ville, corde, piou, trottine ; plus court : maman, si, arret, silence ;
 *   Ah. : ah, posetel, clac-1..3, siege, cadrepose, rires, minuit ; connecté : touche, victoire, feu, confettis, tombe, batterie, eteint, soupir ; le code : boite, cadenas, album, regard ; la fin : remonte, question.
 *   Boucles (8 s) : salon, rue, pluie, pouces, nuit, cuisine, tricot.
 * Générés par `npx tsx scripts/gen-sfx-wifi.ts` dans video/public/sfx/wifi/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
/** Froissement de papier : grains courts et secs. */
const froisse = (g: number, d: number, n: number, f = 3200) => { const r = rng(g), b = buf(d + 0.06); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + 1 + k, () => f + 2400 * r(), 0.9, (t) => expo(t, 0.007)), d * r(), 0.35 + 0.65 * r()); return b; };

// ------------------------------------------------------------------ Le parchemin dévale
/** Attaque franche à 0,0 s : une grande feuille qui claque, le bois de la première marche dessous. */
const papier = () => fondu(salle(pile(0.7, [[clic(4200, 471001, 0.01), 0, 1], [bande(0.16, 471002, (t) => 3400 - 9000 * t, 0.7, (t) => expo(t, 0.03)), 0, 1], [coup(88, 0.07, 130), 0, 1], [froisse(471010, 0.4, 26), 0.03, 0.55]]), 0.12, 0.76, 0.2), 0.0004, 0.12);
/** Le rouleau dévale : roulement et froissement continus. */
const deroule = () => pile(1.7, [[bande(1.6, 471101, (t) => 260 + 240 * t, 0.7, (t) => att(t, 0.05) * Math.min(1, (1.6 - t) / 0.5) * (0.6 + 0.4 * Math.abs(Math.sin(TAU * (4 + 3 * t) * t)))), 0, 0.9], [bande(1.6, 471102, (t) => 2600 + 900 * Math.sin(TAU * 7 * t), 0.9, (t) => cloc(t, 1.6) * 0.42), 0, 1], [froisse(471110, 1.5, 70, 2800), 0, 0.42]], 0.004, 0.25);
const marche = (k: number) => pile(0.28, [[coup(104 + 14 * k, 0.045, 50), 0, 1], [cloche(330 + 40 * k, 0.16, BOIS, 0.025, { frappe: 0.6 }), 0, 0.6], [bande(0.08, 471200 + k, () => 1800, 0.8, (t) => expo(t, 0.02)), 0, 0.5]], 0.0008, 0.05);
const vaseS = () => pile(0.7, [[cloche(1180, 0.4, VERRE, 0.07, { frappe: 0.5 }), 0, 0.7], [osc(0.5, (t) => 1500 - 1100 * (t / 0.5), (t) => cloc(t, 0.5) * 0.3), 0.08, 0.8]], 0.001, 0.1);
const casse = () => { const r = rng(471310), b = buf(1.0); for (let k = 0; k < 28; k++) ajouter(b, cloche(1700 + 3800 * r(), 0.3, VERRE, 0.03 + 0.05 * r(), { frappe: 0.4 }), 0.55 * r() ** 2, 0.45 * (0.4 + 0.6 * r())); ajouter(b, coup(120, 0.05, 80), 0, 0.9); ajouter(b, bande(0.1, 471311, () => 4200, 0.7, (t) => expo(t, 0.02)), 0, 0.9); return fondu(salle(b, 0.14, 0.78, 0.2), 0.0006, 0.2); };
const saut = () => pile(0.6, [[osc(0.42, (t) => 190 + 560 * Math.min(1, t / 0.2) ** 0.8, (t) => cloc(t, 0.42) ** 0.7 * 0.6, rond), 0, 0.9], [bande(0.3, 471320, (t) => 700 + 2200 * (t / 0.3), 0.9, (t) => cloc(t, 0.3) * 0.5), 0, 0.8]], 0.002, 0.1);
const retombe = () => pile(0.4, [[coup(82, 0.07, 50), 0, 1], [froisse(471330, 0.2, 12), 0.01, 0.6]], 0.0008, 0.08);
const coussin = () => pile(0.42, [[bande(0.28, 471340, () => 520, 0.6, (t) => expo(t, 0.07)), 0, 1], [coup(70, 0.07, 30), 0, 0.7]], 0.002, 0.08);
/** Le chat : un petit « mrrip » de moteur, sans voix. */
const chatS = () => pile(0.55, [[filtreBande(osc(0.4, (t) => 330 + 420 * (t / 0.4) ** 1.4 + 30 * Math.sin(TAU * 26 * t), (t) => cloc(t, 0.4) ** 0.7 * 0.6, cran(3)), 1500, 2), 0, 1], [filtreBande(osc(0.4, (t) => 330 + 420 * (t / 0.4) ** 1.4, (t) => cloc(t, 0.4) * 0.4, cran(3)), 2700, 3), 0, 0.6]], 0.006, 0.08);
/** Trois pages, l'une après l'autre. */
const pages = () => { const b = buf(1.0); for (let k = 0; k < 3; k++) { ajouter(b, bande(0.17, 471350 + k, (t) => 1400 + 3000 * (t / 0.17), 0.9, (t) => cloc(t, 0.17) * 0.8), 0.27 * k, 0.8); ajouter(b, clic(3000, 471360 + k, 0.008), 0.27 * k + 0.16, 0.8); ajouter(b, cloche(mf(72 + 4 * k), 0.3, JOUET, 0.06), 0.27 * k + 0.16, 0.35); } return fondu(b, 0.003, 0.1); };
// ------------------------------------------------------------------ Juste une photo
const envoi = () => { const b = buf(0.8); [79, 81, 79, 81].forEach((m, k) => ajouter(b, osc(0.09, () => mf(m), (t) => cloc(t, 0.09) * 0.5, rond), 0.16 * k, 0.7)); return fondu(b, 0.002, 0.06); };
const echec = () => pile(0.6, [[osc(0.16, () => mf(64), (t) => cloc(t, 0.16) ** 0.4 * 0.5, rond), 0, 0.8], [osc(0.28, () => mf(59), (t) => cloc(t, 0.28) ** 0.4 * 0.5, rond), 0.18, 0.8]], 0.002, 0.06);
/** La canne tape le parquet : sec, bas, sans réplique. */
const canne = () => fondu(salle(pile(0.5, [[cloche(410, 0.3, BOIS, 0.035, { frappe: 0.9 }), 0, 1], [coup(74, 0.09, 110), 0, 1], [clic(2100, 471400, 0.007), 0, 0.8]]), 0.2, 0.8, 0.25), 0.0005, 0.12);
const styloS = () => pile(0.2, [[clic(3600, 471410, 0.004), 0, 1], [clic(2600, 471411, 0.004), 0.07, 0.9], [cloche(2900, 0.1, METAL, 0.012, { frappe: 0.6 }), 0.07, 0.3]], 0.0006, 0.04);
const cahierS = () => pile(0.4, [[bande(0.18, 471420, (t) => 1500 + 2400 * (t / 0.18), 0.9, (t) => cloc(t, 0.18) * 0.8), 0, 1], [bande(0.08, 471421, () => 1300, 0.8, (t) => expo(t, 0.018)), 0.17, 1]], 0.003, 0.06);
const classeurS = () => pile(0.6, [[coup(66, 0.11, 50), 0, 1], [bande(0.2, 471430, () => 640, 0.7, (t) => expo(t, 0.05)), 0, 0.9], [cloche(1500, 0.2, METAL, 0.03, { frappe: 0.6 }), 0.05, 0.4], [cloche(1680, 0.2, METAL, 0.03, { frappe: 0.6 }), 0.09, 0.35]], 0.0008, 0.1);
const gribouille = () => { const b = buf(0.8); for (let k = 0; k < 9; k++) ajouter(b, bande(0.07, 471440 + k, (t) => 3600 + (k % 2 ? 900 : -500) * Math.sin(TAU * 9 * t), 1.8, (t) => cloc(t, 0.07) * 0.6), 0.082 * k, 0.8); return fondu(b, 0.003, 0.06); };
// ------------------------------------------------------------------ Dans ma ville
const volet = () => pile(0.5, [[filtreBande(osc(0.26, (t) => 260 + 210 * (t / 0.26), (t) => cloc(t, 0.26) * 0.4, cran(4)), 1300, 3), 0, 0.8], [cloche(480, 0.2, BOIS, 0.03, { frappe: 0.7 }), 0.24, 0.9]], 0.003, 0.08);
/** Neuf bandes de papier tombent des fenêtres, en cascade. */
const cascade = () => { const b = buf(1.35); for (let k = 0; k < 9; k++) { ajouter(b, bande(0.3, 471500 + k, (t) => 3000 - 5200 * t + 120 * k, 0.8, (t) => att(t, 0.01) * expo(t, 0.09)), 0.075 * k, 0.6); ajouter(b, cloche(mf(84 - [0, 2, 4, 5, 7, 9, 11, 12, 14][k]), 0.3, JOUET, 0.06), 0.075 * k + 0.05, 0.3); } return fondu(salle(b, 0.12, 0.78, 0.2), 0.002, 0.2); };
// ------------------------------------------------------------------ Les chiens
const pointe = () => pile(0.42, [[bande(0.24, 471600, (t) => 700 + 2400 * (t / 0.24), 0.9, (t) => cloc(t, 0.24) * 0.8), 0, 1], [cloche(620, 0.14, BOIS, 0.02, { frappe: 0.8 }), 0.23, 0.7]], 0.004, 0.06);
/** Seize têtes se tournent d'un même mouvement : petits crans de bois. */
const tetes = () => { const r = rng(471610), b = buf(0.9); for (let k = 0; k < 16; k++) { ajouter(b, filtreBande(osc(0.22, (t) => 170 + 110 * r() + 160 * (t / 0.22), (t) => cloc(t, 0.22) * 0.3, cran(4)), 1100 + 700 * r(), 3), 0.02 + 0.2 * r(), 0.5); ajouter(b, cloche(700 + 500 * r(), 0.09, BOIS, 0.014, { frappe: 0.8 }), 0.27 + 0.1 * r(), 0.45); } ajouter(b, pizz(41, 0.4, 1), 0.34, 0.7); return fondu(b, 0.003, 0.12); };
/** La housse en plastique : ça couine, ça colle. */
const couine = () => pile(0.75, [[filtreBande(osc(0.6, (t) => 620 + 420 * Math.sin(TAU * 1.4 * t) + 70 * Math.sin(TAU * 21 * t), (t) => cloc(t, 0.6) ** 0.6 * 0.5, cran(3)), 1900, 3), 0, 1], [bande(0.55, 471620, (t) => 1500 + 1700 * Math.abs(Math.sin(TAU * 5 * t)), 1.2, (t) => cloc(t, 0.55) * 0.4), 0, 0.8], [bande(0.5, 471621, () => 300, 0.8, (t) => cloc(t, 0.5) * 0.4), 0.05, 0.8]], 0.004, 0.1);
const assis = () => pile(0.7, [[coup(68, 0.1, 50), 0, 1], [bande(0.36, 471630, (t) => 1500 - 2400 * t, 0.8, (t) => att(t, 0.01) * expo(t, 0.11) * 0.8), 0, 1], [filtreBande(osc(0.2, (t) => 900 - 1400 * t, (t) => cloc(t, 0.2) * 0.4, cran(3)), 1700, 3), 0.12, 0.7]], 0.0008, 0.1);
/** Le fauteuil file devant les dix-sept cadres. */
const file = () => pile(1.4, [[bande(1.2, 471640, (t) => 500 + 1500 * cloc(t, 1.2), 0.8, (t) => cloc(t, 1.2) ** 0.8 * 0.8), 0, 1], [osc(1.2, (t) => 70 + 60 * cloc(t, 1.2), (t) => cloc(t, 1.2) * 0.4, rond), 0, 0.8], ...Array.from({ length: 7 }, (_, k): [Float32Array, number, number] => [cloche(mf(67 + 2 * k), 0.16, JOUET, 0.035), 0.1 + 0.15 * k, 0.32])], 0.02, 0.16);
const pileS = () => { const b = buf(1.15); for (let k = 0; k < 10; k++) { ajouter(b, coup(96 + 12 * k, 0.032, 30), 0.105 * k, 0.7); ajouter(b, bande(0.08, 471650 + k, () => 900 + 90 * k, 0.8, (t) => expo(t, 0.02)), 0.105 * k, 0.6); } return fondu(b, 0.001, 0.08); };
/** Médor Deux : une petite fanfare très digne. */
const noble = () => { const b = buf(1.7), A: Array<[number, number, number]> = [[60, 0, 0.18], [64, 0.2, 0.18], [67, 0.4, 0.95], [60, 0.4, 0.95], [72, 0.4, 0.95]]; for (const [m, a, d] of A) ajouter(b, filtreBande(osc(d, () => mf(m), (t) => att(t, 0.02) * Math.min(1, (d - t) / 0.12) * 0.5, cran(2)), mf(m) * 2.4, 0.8), a, 0.8); return fondu(salle(b, 0.35, 0.86, 0.4), 0.004, 0.35); };
const pince = () => pile(0.9, [[pizz(48, 0.5, 1), 0, 0.8], [pizz(47, 0.6, 0.9), 0.22, 0.7]], 0.001, 0.16);
// ------------------------------------------------------------------ Le tracteur
const lierre = () => { const r = rng(471700), b = buf(1.2); for (let k = 0; k < 46; k++) ajouter(b, bande(0.06, 471701 + k, () => 1700 + 2600 * r(), 0.9, (t) => expo(t, 0.016)), 0.7 * r() ** 0.8, 0.6 * (0.4 + 0.6 * r())); ajouter(b, coup(62, 0.12, 50), 0.4, 0.9); ajouter(b, cloche(300, 0.5, METAL, 0.09, { frappe: 0.5 }), 0.42, 0.45); return fondu(b, 0.003, 0.16); };
const feuillesS = () => fondu(froisse(471760, 0.5, 34, 2400), 0.004, 0.08);
const botte = () => pile(0.45, [[bande(0.2, 471770, (t) => 380 + 700 * (t / 0.2), 1.2, (t) => cloc(t, 0.2) * 0.9), 0, 1], [osc(0.14, (t) => 160 + 420 * (t / 0.14), (t) => cloc(t, 0.14) * 0.5, rond), 0.13, 0.9], [coup(90, 0.03, 30), 0, 0.6]], 0.003, 0.06);
const frotteS = () => { const b = buf(0.95); for (let k = 0; k < 5; k++) ajouter(b, filtreBande(osc(0.15, (t) => (k % 2 ? 760 : 980) + 260 * (t / 0.15), (t) => cloc(t, 0.15) * 0.45, cran(3)), 2100, 3), 0.17 * k, 0.8); for (let k = 0; k < 5; k++) ajouter(b, bande(0.14, 471780 + k, () => 2600, 1, (t) => cloc(t, 0.14) * 0.4), 0.17 * k, 0.8); return fondu(b, 0.003, 0.08); };
const coa = () => pile(0.5, [[filtreBande(osc(0.14, () => 104, (t) => cloc(t, 0.14) ** 0.5 * 0.8, cran(6)), 900, 2.4), 0, 1], [filtreBande(osc(0.2, () => 96, (t) => cloc(t, 0.2) ** 0.5 * 0.8, cran(6)), 760, 2.4), 0.19, 1]], 0.002, 0.05);
// ------------------------------------------------------------------ Les cousins, la ville clavier
const zoomS = () => pile(1.2, [[bande(1.05, 471800, (t) => 300 + 1800 * (t / 1.05) ** 1.5, 0.9, (t) => cloc(t, 1.05) ** 1.2 * 0.8), 0, 1], [osc(1.0, (t) => 60 + 100 * t, (t) => cloc(t, 1) * 0.45, rond), 0, 0.8]], 0.02, 0.16);
const sapin = () => { const r = rng(471810), b = buf(1.1); for (let k = 0; k < 16; k++) ajouter(b, cloche(2600 + 2400 * r(), 0.3, METAL, 0.05, { frappe: 0.3 }), 0.055 * k * (0.8 + 0.4 * r()), 0.35 * (1 - k / 22)); return fondu(b, 0.001, 0.2); };
const crie = () => pile(0.6, [[pizz(55, 0.4, 1), 0, 0.8], [pizz(61, 0.5, 1), 0.02, 0.8], [coup(72, 0.07, 80), 0, 0.8]], 0.0008, 0.12);
/** Le clavier se lève comme une ville : grand accord d'air et de touches enfoncées. */
const ville = () => { const b = buf(2.4); [38, 45, 50, 57, 62].forEach((m, k) => ajouter(b, osc(2.2, () => mf(m), (t) => att(t, 0.12) * expo(t, 0.8) * 0.26, rond), 0.02 * k, 1)); ajouter(b, coup(44, 0.3, 60), 0, 1); const r = rng(471830); for (let k = 0; k < 16; k++) ajouter(b, cloche(520 + 700 * r(), 0.09, BOIS, 0.012, { frappe: 0.9 }), 0.03 + 0.055 * k, 0.4); ajouter(b, bande(1.4, 471831, (t) => 400 + 1300 * t, 0.8, (t) => cloc(t, 1.4) * 0.35), 0, 1); return fondu(salle(b, 0.4, 0.9, 0.4), 0.001, 0.5); };
const corde = () => pile(0.6, [[filtreBande(osc(0.45, (t) => 120 + 60 * (t / 0.45) + 14 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.45) * 0.5, cran(5)), 860, 3), 0, 1], [cloche(2700, 0.2, METAL, 0.03, { frappe: 0.6 }), 0.4, 0.5]], 0.004, 0.08);
/** Le tiret du bas nous voit : un tout petit son rond. */
const piou = () => pile(0.55, [[osc(0.12, (t) => 900 + 700 * (t / 0.12), (t) => cloc(t, 0.12) * 0.5, rond), 0, 0.8], [osc(0.16, (t) => 1500 - 500 * (t / 0.16), (t) => cloc(t, 0.16) * 0.45, rond), 0.17, 0.8]], 0.002, 0.08);
const trottine = () => { const b = buf(0.6); for (let k = 0; k < 7; k++) ajouter(b, cloche(k % 2 ? 900 : 1080, 0.06, BOIS, 0.01, { frappe: 0.9 }), 0.052 * k, 0.8); ajouter(b, bande(0.18, 471860, (t) => 1200 + 2600 * (t / 0.18), 1, (t) => cloc(t, 0.18) * 0.5), 0.34, 0.8); return fondu(b, 0.001, 0.06); };
// ------------------------------------------------------------------ Plus court
const mamanS = () => pile(0.9, [[coup(58, 0.15, 120), 0, 1], [pizz(41, 0.6, 1), 0, 0.7], [froisse(471900, 0.4, 24), 0.02, 0.6]], 0.0008, 0.15);
const si = () => pile(0.55, [[pizz(76, 0.4, 0.8), 0, 0.7], [cloche(mf(88), 0.4, JOUET, 0.08), 0, 0.3]], 0.001, 0.12);
/** Les aiguilles s'arrêtent : deux tics, puis rien. */
const arret = () => pile(0.5, [[cloche(1900, 0.12, METAL, 0.018, { frappe: 0.7 }), 0, 0.8], [cloche(1500, 0.3, METAL, 0.05, { frappe: 0.5 }), 0.15, 0.7]], 0.0008, 0.12);
const montee = () => { const d = 0.8, b = buf(d); ajouter(b, riser(d), 0, 0.6); ajouter(b, osc(d, (t) => 60 + 90 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); return fondu(b, 0.03, 0.012); };
/** Le papier retombe d'un coup à ses pieds. */
const tas = () => pile(0.8, [[bande(0.34, 471920, (t) => 2600 - 4600 * t, 0.8, (t) => (t / 0.34) ** 1.2 * 0.7), 0, 0.9], [froisse(471930, 0.35, 34, 2200), 0.24, 0.9], [coup(70, 0.08, 30), 0.34, 0.8]], 0.004, 0.14);
// ------------------------------------------------------------------ Ah.
const ah = () => { const b = buf(2.4); [57, 64, 69].forEach((m, k) => ajouter(b, cloche(mf(m), 2.0, PARTIELS_CHAUDE, 0.6, { frappe: 0.04 }), 0.05 * k, 0.4)); return fondu(salle(b, 0.4, 0.88, 0.5), 0.004, 0.7); };
const posetel = () => pile(0.4, [[coup(150, 0.04, 40), 0, 1], [cloche(560, 0.16, BOIS, 0.025, { frappe: 0.6 }), 0, 0.7]], 0.0008, 0.07);
const clac = (k: number) => pile(0.22, [[cloche(560 + 90 * k, 0.12, BOIS, 0.018, { frappe: 0.9 }), 0, 1], [coup(190 + 24 * k, 0.018, 60), 0, 0.7]], 0.0006, 0.05);
const siege = () => pile(0.5, [[coup(82, 0.05, 40), 0, 0.9], [filtreBande(osc(0.2, (t) => 230 + 120 * t, (t) => cloc(t, 0.2) * 0.35, cran(4)), 1100, 3), 0.05, 0.8]], 0.001, 0.08);
const cadrepose = () => pile(0.5, [[cloche(440, 0.2, BOIS, 0.03, { frappe: 0.8 }), 0, 1], [cloche(mf(84), 0.4, JOUET, 0.08), 0.05, 0.4]], 0.0008, 0.1);
/** Une tablée qui rit, sans paroles : petites bouffées d'air rythmées. */
const rires = () => { const r = rng(472010), b = buf(1.9); for (let j = 0; j < 7; j++) { const f = 240 + 210 * r(), t0 = 0.3 * r(), v = 5.2 + 1.8 * r(); for (let k = 0; k < 8; k++) { const s = osc(0.12, (t) => f * (1.16 - 0.03 * k) - 220 * t, (t) => cloc(t, 0.12) * 0.4 * (1 - k / 11), cran(2)); ajouter(b, filtreBande(s, 850 + 260 * j, 1.8), t0 + k / v, 0.5); ajouter(b, bande(0.06, 472011 + 9 * j + k, () => 1500, 0.8, (t) => expo(t, 0.02)), t0 + k / v, 0.18); } } return fondu(salle(b, 0.18, 0.8, 0.2), 0.01, 0.3); };
const minuit = () => { const b = buf(1.9); for (let k = 0; k < 3; k++) ajouter(b, cloche(mf(64), 1.0, METAL, 0.3, { frappe: 0.2 }), 0.42 * k, 0.55 - 0.08 * k); return fondu(salle(b, 0.25, 0.84, 0.3), 0.001, 0.4); };
// ------------------------------------------------------------------ Connecté
const touche = () => pile(0.3, [[clic(2300, 472100, 0.006), 0, 1], [cloche(900, 0.1, JOUET, 0.02, { frappe: 0.6 }), 0, 0.8], [osc(0.14, () => mf(84), (t) => cloc(t, 0.14) * 0.4, rond), 0.04, 0.7]], 0.0006, 0.05);
const victoire = () => { const b = buf(1.6); [72, 76, 79, 84, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.24, { frappe: 0.2 }), 0.075 * k, 0.42)); ajouter(b, coup(64, 0.12, 100), 0, 0.9); return fondu(salle(b, 0.28, 0.84, 0.35), 0.0008, 0.4); };
const feu = () => { const r = rng(472120), b = buf(1.7); ajouter(b, osc(0.34, (t) => 500 + 1500 * (t / 0.34), (t) => cloc(t, 0.34) * 0.16), 0, 1); ajouter(b, coup(58, 0.16, 90), 0.34, 1); ajouter(b, bande(0.4, 472121, (t) => 1600 - 2400 * t, 0.7, (t) => expo(t, 0.08)), 0.34, 0.9); for (let k = 0; k < 40; k++) ajouter(b, clic(2600 + 3200 * r(), 472122 + k, 0.004), 0.5 + 0.9 * r(), 0.55 * r()); return fondu(salle(b, 0.25, 0.84, 0.25), 0.004, 0.3); };
const confettis = () => pile(0.8, [[coup(110, 0.05, 130), 0, 1], [bande(0.14, 472170, () => 2600, 0.7, (t) => expo(t, 0.03)), 0, 1], [froisse(472180, 0.6, 36, 3800), 0.05, 0.5]], 0.0006, 0.14);
const tombe = () => pile(0.8, [[osc(0.3, (t) => 700 - 1500 * t, (t) => cloc(t, 0.3) * 0.35, rond), 0, 0.8], [coup(60, 0.12, 50), 0.34, 1], [bande(0.24, 472190, () => 460, 0.7, (t) => expo(t, 0.06)), 0.34, 1]], 0.003, 0.12);
const batterie = () => { const b = buf(0.8); [0, 0.24].forEach((a, k) => ajouter(b, osc(0.13, () => mf(76 - 5 * k), (t) => cloc(t, 0.13) ** 0.4 * 0.5, rond), a, 0.8)); return fondu(b, 0.002, 0.06); };
/** L'écran s'éteint : un fil de son qui descend, puis le petit soupir. */
const eteint = () => pile(1.5, [[osc(0.42, (t) => 900 * (1 - t / 0.5) ** 1.5 + 90, (t) => (1 - t / 0.42) ** 0.6 * 0.4, rond), 0, 0.9], [clic(1800, 472200, 0.01), 0, 0.7], [bande(0.75, 472201, (t) => 1500 - 1150 * (t / 0.75), 1.1, (t) => att(t, 0.12) * expo(t, 0.28)), 0.42, 0.9]], 0.0008, 0.25);
// ------------------------------------------------------------------ Il a un code
const boiteS = () => pile(0.7, [[coup(96, 0.07, 40), 0, 1], [cloche(380, 0.24, BOIS, 0.035, { frappe: 0.7 }), 0, 0.8], [cloche(1900, 0.3, METAL, 0.05, { frappe: 0.4 }), 0.08, 0.35]], 0.0008, 0.12);
const cadenasS = () => { const r = rng(472310), b = buf(0.75); for (let k = 0; k < 7; k++) ajouter(b, cloche(1500 + 900 * r(), 0.2, METAL, 0.035, { frappe: 0.7 }), 0.075 * k, 0.7 * (1 - k / 10)); ajouter(b, coup(180, 0.03, 50), 0, 0.7); return fondu(b, 0.0008, 0.1); };
const albumS = () => pile(0.75, [[bande(0.3, 472320, (t) => 900 + 2100 * (t / 0.3), 0.9, (t) => cloc(t, 0.3) * 0.7), 0, 1], [coup(94, 0.06, 30), 0.3, 0.9], [cloche(mf(79), 0.4, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), 0.34, 0.3]], 0.004, 0.12);
const regard = () => pile(1.0, [[pizz(52, 0.5, 1), 0, 0.7], [pizz(53, 0.5, 0.9), 0.36, 0.6]], 0.001, 0.2);
// ------------------------------------------------------------------ La fin
/** Le parchemin remonte tout seul : le même roulement, à l'envers, plus doux. */
const remonte = () => pile(3.2, [[bande(3.0, 472400, (t) => 520 - 80 * t, 0.7, (t) => cloc(t, 3) ** 0.5 * (0.4 + 0.3 * Math.abs(Math.sin(TAU * 2.4 * t)))), 0, 0.8], [froisse(472410, 2.9, 80, 2600), 0, 0.34], ...Array.from({ length: 6 }, (_, k): [Float32Array, number, number] => [marche(k % 3), 0.7 + 0.4 * k, 0.4])], 0.05, 0.4);
const question = () => { const b = buf(1.5); [67, 72, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
const air = (g: number, c: number, k: number) => { const v = vent(8, g, c); for (let i = 0; i < v.length; i++) v[i] *= k; return v; };
/** Chez mamie : la pendule, le silence épais des tapis. */
function salonB() { const o = air(473000, 230, 0.34); for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 1150 : 1420, 0.1, BOIS, 0.013, { frappe: 0.8 }), k, 0.3); return o; }
/** La rue : toutes les mamies parlent à la fois, des moineaux. */
function rueB() { const m = murmure(8, 473100, 20), o = air(473101, 420, 0.24), r = rng(473102); for (let i = 0; i < o.length; i++) o[i] += (m[i] ?? 0) * 0.55; for (let k = 0; k < 15; k++) { const f = 3200 + 1500 * r(); dansBoucle(o, osc(0.09, (t) => f + 900 * Math.sin(TAU * 13 * t), (t) => cloc(t, 0.09) * 0.4), 7.8 * r(), 0.16); } return o; }
function pluieB() { const o = air(473200, 1500, 0.5), r = rng(473201); for (let k = 0; k < 210; k++) dansBoucle(o, clic(1800 + 4200 * r(), 473210 + k, 0.003 + 0.004 * r()), 7.97 * r(), 0.22 * (0.4 + 0.6 * r())); for (let k = 0; k < 26; k++) dansBoucle(o, coup(240 + 160 * r(), 0.016, 60), 7.9 * r(), 0.16); return o; }
/** Vingt-huit pouces qui tapent depuis Pâques. */
function poucesB() { const o = air(473500, 260, 0.2), r = rng(473501); for (let k = 0; k < 128; k++) dansBoucle(o, cloche(1300 + 1500 * r(), 0.05, JOUET, 0.007, { frappe: 0.7 }), (k / 128) * 8 + 0.03 * r(), 0.26 * (k % 4 === 0 ? 1 : 0.6)); return o; }
function nuitB() { const o = air(473700, 520, 0.6); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.035 * Math.sin(TAU * 55 * t) + 0.02 * Math.sin(TAU * 82.5 * t); } return o; }
function cuisineB() { const m = murmure(8, 473800, 12), o = air(473801, 260, 0.24), r = rng(473802); for (let i = 0; i < o.length; i++) o[i] += (m[i] ?? 0) * 0.34; for (let k = 0; k < 9; k++) dansBoucle(o, cloche(1900 + 1200 * r(), 0.25, VERRE, 0.05, { frappe: 0.3 }), 7.8 * r(), 0.09); return o; }
/** Les aiguilles à tricoter, et la pendule derrière. */
function tricotB() { const o = air(473900, 220, 0.28); for (let k = 0; k < 28; k++) dansBoucle(o, cloche(k % 2 ? 2300 : 1900, 0.09, METAL, 0.012, { frappe: 0.7 }), (k / 28) * 8, 0.24); for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 900 : 1080, 0.1, BOIS, 0.013, { frappe: 0.8 }), k + 0.1, 0.16); return o; }

export function genererWifi(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salon", salonB()); w("rue", rueB()); w("pluie", pluieB()); w("pouces", poucesB()); w("nuit", nuitB()); w("cuisine", cuisineB()); w("tricot", tricotB());
  w("papier", papier()); w("deroule", deroule()); for (let k = 1; k <= 3; k++) { w(`marche-${k}`, marche(k)); w(`clac-${k}`, clac(k)); }
  w("vase", vaseS()); w("casse", casse()); w("saut", saut()); w("retombe", retombe()); w("coussin", coussin()); w("chat", chatS()); w("pages", pages());
  w("envoi", envoi()); w("echec", echec()); w("canne", canne()); w("stylo", styloS()); w("cahier", cahierS()); w("classeur", classeurS()); w("gribouille", gribouille());
  w("volet", volet()); w("cascade", cascade()); w("pointe", pointe()); w("tetes", tetes()); w("couine", couine()); w("assis", assis()); w("file", file()); w("pile", pileS()); w("noble", noble()); w("pince", pince());
  w("lierre", lierre()); w("feuilles", feuillesS()); w("botte", botte()); w("frotte", frotteS()); w("coa", coa());
  w("zoom", zoomS()); w("sapin", sapin()); w("crie", crie()); w("ville", ville()); w("corde", corde()); w("piou", piou()); w("trottine", trottine()); w("montee", montee());
  w("maman", mamanS()); w("si", si()); w("arret", arret()); w("tas", tas()); w("ah", ah()); w("posetel", posetel()); w("siege", siege()); w("cadrepose", cadrepose()); w("rires", rires()); w("minuit", minuit());
  w("touche", touche()); w("victoire", victoire()); w("feu", feu()); w("confettis", confettis()); w("tombe", tombe()); w("batterie", batterie()); w("eteint", eteint());
  w("boite", boiteS()); w("cadenas", cadenasS()); w("album", albumS()); w("regard", regard()); w("remonte", remonte()); w("question", question());
}
