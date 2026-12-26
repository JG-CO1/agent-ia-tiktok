/**
 * Bruitages du Short « Règle n°36 » (regle-laisse, monde laisse) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   la cuisine : tinte (image 0), cuillere, gorgee, assiette, vaisselle, eau, tissu, chaise, nappe ; les mains : poudre, poudre2, seffrite, compte-1..5 ;
 *   la rue : panneau, prend, valise, balai, carton, pas-1..3, sonnette ; le petit : bonnet, bouchon, cartable, vv ; les souvenirs : lance, attrape, claque, farine, rideau, tringle, chante, cle ;
 *   les gentils : souffle, claps, vite, pris, boite, armoire, sac, bouton ; pardon : bulle, tombe, tombe2 ; le vélo : velo, roue, renifle, yeux ;
 *   l'effet : montee, doigt-1, doigt-2, dix, ouvre, vague ; après : tape, rit (cloches, aucune voix), fer, foule, visse, lueur, main, question.
 *   Boucles (8 s) : cuisine, rue, garage, four.
 * Générés par `npx tsx scripts/gen-sfx-laisse.ts` dans video/public/sfx/laisse/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], PORC: Partiel[] = [[1, 1, 1], [2.63, 0.55, 0.6], [4.71, 0.3, 0.35], [7.2, 0.14, 0.2]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const air = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);
const grains = (d: number, n: number, g: number, f0: number, f1: number, v = 0.7) => { const b = buf(d), r = rng(g); for (let k = 0; k < n; k++) { const a = (d - 0.03) * (k / n) + 0.012 * r(); ajouter(b, bruit(0.02, g + 7 * k, () => f0 + (f1 - f0) * r(), (t) => expo(t, 0.0045)), a, v * (0.5 + 0.5 * r()) * (0.4 + 0.6 * cloc(a + 0.02, d))); } return b; };
const grince = (d: number, f: number, g: number, v = 0.17) => osc(d, (t) => f + g * t + 0.1 * f * Math.sin(TAU * 12 * t), (t) => cloc(t, d) * v, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4);

// ------------------------------------------------------------------ La cuisine
/** Image 0 : une tasse de porcelaine tinte, toute seule. Attaque franche. */
const tinte = () => fondu(salle(pile(1.5, [[cloche(1480, 1.2, PORC, 0.26, { frappe: 0.9 }), 0, 1], [clic(4200, 476001, 0.004), 0, 0.7], [cloche(1530, 0.8, PORC, 0.15, { frappe: 0.7 }), 0.17, 0.5], [coup(260, 0.02, 60), 0, 0.5]]), 0.22, 0.82, 0.3), 0.0003, 0.4);
/** La cuillère qui tourne : trois tours contre le bol. */
const cuillere = () => { const b = buf(1.3), r = rng(476010); for (let k = 0; k < 9; k++) ajouter(b, cloche(1850 + 260 * r(), 0.3, PORC, 0.055, { frappe: 0.7 }), 0.13 * k + 0.015 * r(), 0.45 + 0.25 * r()); ajouter(b, bande(1.2, 476011, (t) => 2600 + 500 * Math.sin(TAU * 1.6 * t), 2.2, (t) => cloc(t, 1.2) * 0.28), 0); return fondu(b, 0.001, 0.2); };
const gorgee = () => pile(0.5, [[bande(0.28, 476020, (t) => 1100 + 2200 * t, 1.8, (t) => cloc(t, 0.28) * 0.5), 0, 1], [osc(0.1, (t) => 260 + 800 * t, (t) => cloc(t, 0.1) * 0.35), 0.31, 1]], 0.006, 0.08);
const assiette = () => pile(0.55, [[cloche(1180, 0.5, PORC, 0.09, { frappe: 0.8 }), 0, 0.9], [clic(3300, 476030, 0.004), 0, 0.4], [cloche(1240, 0.3, PORC, 0.05, { frappe: 0.7 }), 0.07, 0.45]], 0.0006, 0.12);
/** La vaisselle poussée d'un revers de bras au bout de la table. */
const vaisselle = () => { const b = buf(1.0), r = rng(476040); ajouter(b, bande(0.6, 476041, (t) => 900 + 700 * t, 0.9, (t) => cloc(t, 0.6) * 0.45), 0); for (let k = 0; k < 11; k++) ajouter(b, cloche(900 + 900 * r(), 0.35, PORC, 0.06, { frappe: 0.8 }), 0.06 + 0.055 * k * (0.7 + 0.5 * r()), 0.55 * (1 - k / 16)); ajouter(b, coup(140, 0.03, 60), 0.5, 0.6); return fondu(b, 0.002, 0.2); };
const eau = () => { const b = buf(1.1), r = rng(476050); ajouter(b, bande(0.8, 476051, (t) => 800 + 1300 * cloc(t, 0.8), 0.8, (t) => cloc(t, 0.8) * 0.4), 0); for (let k = 0; k < 14; k++) { const f = 650 + 900 * r(); ajouter(b, osc(0.055, (t) => f + 7000 * t, (t) => cloc(t, 0.055) * 0.35), 0.05 + 0.9 * r(), 0.8); } return fondu(b, 0.01, 0.2); };
const tissu = () => pile(0.4, [[bande(0.34, 476060, (t) => 1500 + 900 * cloc(t, 0.34), 0.9, (t) => cloc(t, 0.34) * 0.6), 0, 1]], 0.01, 0.08);
const chaise = () => pile(0.5, [[osc(0.22, (t) => 330 + 120 * Math.sin(TAU * 21 * t), (t) => cloc(t, 0.22) * 0.18), 0, 1], [cloche(210, 0.26, BOIS, 0.04, { frappe: 0.7 }), 0.18, 0.8]], 0.003, 0.1);
/** Une main qui se pose sur la nappe : presque rien. */
const nappeM = () => pile(0.4, [[coup(112, 0.03, 24), 0, 0.8], [bande(0.22, 476070, (t) => 900 - 900 * t, 0.9, (t) => cloc(t, 0.22) * 0.4), 0, 1]], 0.004, 0.12);

// ------------------------------------------------------------------ Les mains qui s'effacent
/** Le petit souffle de poussière claire : de l'air, et du sable de verre. */
const poudre = () => fondu(salle(pile(1.1, [[air(0.9, 476100, 3000, 1300, 0.6), 0, 1], [grains(0.95, 42, 476110, 3000, 6800, 0.42), 0.02, 1], [cloche(mf(88), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.1 }), 0.03, 0.14], [cloche(mf(83), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.1 }), 0.15, 0.12]]), 0.25, 0.84, 0.3), 0.008, 0.4);
const poudre2 = () => pile(0.7, [[air(0.55, 476120, 2500, 1000, 0.6), 0, 1], [grains(0.55, 24, 476130, 2600, 6000, 0.4), 0.02, 1]], 0.008, 0.2);
const seffrite = () => pile(1.4, [[grains(1.3, 70, 476140, 2600, 7000, 0.4), 0, 1], [air(1.2, 476150, 1500, 3800, 0.28), 0, 1]], 0.03, 0.4);
const compte = (n: number) => pile(0.3, [[pizz(72 + [0, 2, 4, 7, 9][n], 0.28, 1), 0, 0.8], [clic(2600, 476160 + n, 0.004), 0, 0.35]], 0.0008, 0.08);

// ------------------------------------------------------------------ La rue et le petit
const panneau = () => pile(0.9, [[grince(0.42, 300, 260), 0, 1], [cloche(470, 0.5, METAL, 0.09, { frappe: 0.6 }), 0.42, 0.6], [coup(130, 0.04, 60), 0.42, 0.8]], 0.005, 0.2);
/** On te prend l'objet : un frottement vif et un petit « pop ». */
const prend = () => pile(0.5, [[air(0.22, 476200, 700, 2600, 0.8), 0, 1], [bande(0.16, 476201, (t) => 1500 - 2400 * t, 1, (t) => expo(t, 0.05) * 0.7), 0.14, 1], [osc(0.1, (t) => 330 + 1400 * t, (t) => cloc(t, 0.1) * 0.4), 0.16, 1], [coup(150, 0.025, 50), 0.15, 0.7]], 0.003, 0.08);
const valise = () => pile(0.6, [[coup(120, 0.035, 60), 0, 0.9], [cloche(880, 0.24, METAL, 0.04, { frappe: 0.7 }), 0.02, 0.35], [grince(0.18, 520, 200, 0.12), 0.12, 1]], 0.001, 0.12);
const balai = () => pile(0.7, [[bande(0.26, 476210, () => 2800, 0.8, (t) => cloc(t, 0.26) * 0.7), 0, 1], [bande(0.26, 476211, () => 3200, 0.8, (t) => cloc(t, 0.26) * 0.6), 0.3, 1], [cloche(320, 0.2, BOIS, 0.03, { frappe: 0.7 }), 0.02, 0.4]], 0.006, 0.1);
const carton = () => pile(0.45, [[coup(110, 0.045, 40), 0, 1], [bande(0.2, 476220, (t) => 700 - 900 * t, 1, (t) => expo(t, 0.05) * 0.8), 0, 1], [bande(0.22, 476221, () => 1700, 1.2, (t) => cloc(t, 0.22) * 0.25), 0.1, 1]], 0.001, 0.1);
const pas = (n: number) => pile(0.2, [[coup(112 + 14 * n, 0.018, 50), 0, 0.9], [clic(1200 + 260 * n, 476230 + n, 0.007), 0, 0.5], [clic(2300, 476235 + n, 0.004), 0.035, 0.25]], 0.0008, 0.05);
const sonnette = () => fondu(salle(pile(0.9, [[cloche(2100, 0.7, METAL, 0.16, { frappe: 0.6 }), 0, 0.7], [cloche(2100, 0.7, METAL, 0.16, { frappe: 0.6 }), 0.13, 0.6]]), 0.2, 0.82, 0.2), 0.0006, 0.3);
const bonnet = () => pile(0.6, [[air(0.3, 476240, 1900, 500, 0.8), 0, 1], [bande(0.24, 476241, (t) => 1000 - 1000 * t, 1.4, (t) => cloc(t, 0.24) * 0.6), 0.2, 1], [osc(0.12, (t) => 520 - 1600 * t, (t) => cloc(t, 0.12) * 0.3), 0.28, 1]], 0.004, 0.12);
const bouchon = () => pile(0.4, [[clic(2400, 476250, 0.005), 0, 0.6], [clic(2600, 476251, 0.005), 0.06, 0.6], [osc(0.09, (t) => 420 + 3600 * t, (t) => cloc(t, 0.09) * 0.7), 0.13, 1], [coup(300, 0.012, 80), 0.13, 0.5]], 0.0008, 0.08);
const cartable = () => pile(0.5, [[coup(105, 0.04, 50), 0, 0.9], [cloche(1300, 0.18, METAL, 0.03, { frappe: 0.6 }), 0.04, 0.4], [cloche(1400, 0.18, METAL, 0.03, { frappe: 0.6 }), 0.12, 0.35], [tissu(), 0.02, 0.6]], 0.001, 0.12);
/** Le « V » : deux notes qui montent, ravies. */
const vv = () => pile(0.8, [[pizz(79, 0.4, 1), 0, 0.9], [pizz(86, 0.5, 1), 0.12, 0.9], [cloche(mf(91), 0.5, PARTIELS_CHAUDE, 0.12, { frappe: 0.2 }), 0.14, 0.35]], 0.0008, 0.2);

// ------------------------------------------------------------------ Les souvenirs dorés
const lance = () => { const b = buf(0.75); for (let k = 0; k < 4; k++) ajouter(b, bande(0.15, 476300 + k, (t) => 700 + 1700 * cloc(t, 0.15), 1.1, (t) => cloc(t, 0.15) * (0.75 - 0.1 * k)), 0.15 * k); return fondu(b, 0.004, 0.1); };
const attrape = () => pile(0.3, [[cloche(300, 0.22, BOIS, 0.035, { frappe: 0.9 }), 0, 0.9], [coup(150, 0.025, 60), 0, 0.9]], 0.0006, 0.07);
/** La pâte à pain claque sur la table. */
const claque = () => fondu(salle(pile(0.6, [[coup(96, 0.055, 110), 0, 1], [bande(0.18, 476310, (t) => 1500 - 5200 * t, 0.7, (t) => expo(t, 0.04)), 0, 1], [bruit(0.05, 476311, () => 3000, (t) => expo(t, 0.008)), 0, 0.7]]), 0.16, 0.74, 0.15), 0.0004, 0.15);
const farine = () => pile(0.8, [[air(0.7, 476320, 3400, 1500, 0.6), 0, 1]], 0.02, 0.3);
/** Les rideaux tombent d'un coup : l'étoffe, puis les anneaux sur la tringle. */
const rideau = () => pile(0.9, [[air(0.26, 476330, 400, 1900, 1), 0, 1], [coup(82, 0.05, 50), 0.22, 0.9], [bande(0.4, 476331, (t) => 1500 - 2200 * t, 0.8, (t) => expo(t, 0.1) * 0.9), 0.22, 1]], 0.004, 0.2);
const tringle = () => { const b = buf(0.6), r = rng(476340); for (let k = 0; k < 8; k++) ajouter(b, cloche(1500 + 900 * r(), 0.2, METAL, 0.035, { frappe: 0.7 }), 0.035 * k + 0.01 * r(), 0.55 * (1 - k / 11)); return fondu(b, 0.0008, 0.12); };
/** La roue du vélo qui chante : cliquets réguliers qui ralentissent, une note claire. */
const chante = () => { const b = buf(2.2); let a = 0, dt = 0.045; for (let k = 0; a < 2.0; k++) { ajouter(b, clic(3200, 476350 + (k % 5), 0.004), a, 0.7 * (1 - a / 2.6)); ajouter(b, cloche(1240, 0.08, METAL, 0.014, { frappe: 0.6 }), a, 0.3 * (1 - a / 2.4)); a += dt; dt *= 1.035; } ajouter(b, osc(1.9, (t) => 620 - 60 * t + 5 * Math.sin(TAU * 7 * t), (t) => cloc(t, 1.9) ** 0.5 * 0.13), 0); return fondu(b, 0.0008, 0.3); };
const cle = () => fondu(salle(pile(0.6, [[cloche(1650, 0.5, METAL, 0.09, { frappe: 0.8 }), 0, 0.8], [clic(3400, 476360, 0.004), 0, 0.5], [cloche(1720, 0.3, METAL, 0.05, { frappe: 0.6 }), 0.09, 0.4]]), 0.16, 0.8, 0.2), 0.0006, 0.2);

// ------------------------------------------------------------------ Tout le monde est gentil
const bougies = () => pile(0.8, [[bande(0.6, 476400, (t) => 1400 - 900 * t, 0.7, (t) => att(t, 0.05) * expo(t, 0.22)), 0, 1], [grains(0.4, 14, 476401, 1500, 3600, 0.3), 0.3, 1]], 0.006, 0.2);
const claps = () => { const b = buf(1.6), r = rng(476410); for (let k = 0; k < 46; k++) ajouter(b, bande(0.05, 476411 + k, () => 1100 + 900 * r(), 1, (t) => expo(t, 0.011)), 1.45 * r() ** 0.9, (0.35 + 0.5 * r()) * 0.8); return fondu(b, 0.006, 0.4); };
/** Un visiteur en accéléré : petits pas pressés et courant d'air. */
const vite = () => { const b = buf(0.42); for (let k = 0; k < 6; k++) ajouter(b, coup(170 + 22 * (k % 2), 0.01, 50), 0.062 * k, 0.5); ajouter(b, air(0.4, 476420, 600, 2400, 0.6), 0); return fondu(b, 0.003, 0.08); };
const pris = () => pile(0.26, [[osc(0.09, (t) => 480 + 2600 * t, (t) => cloc(t, 0.09) * 0.6), 0, 1], [bande(0.12, 476430, (t) => 2300 - 5000 * t, 1, (t) => expo(t, 0.03) * 0.6), 0, 1]], 0.001, 0.05);
const boite = () => fondu(salle(pile(0.8, [[coup(98, 0.05, 60), 0, 1], [cloche(420, 0.5, METAL, 0.1, { frappe: 0.8 }), 0, 0.7], [cloche(1300, 0.3, METAL, 0.05, { frappe: 0.7 }), 0.05, 0.4], [cloche(1500, 0.3, METAL, 0.05, { frappe: 0.7 }), 0.12, 0.3]]), 0.18, 0.8, 0.2), 0.0006, 0.2);
const armoire = () => pile(0.6, [[coup(84, 0.06, 40), 0, 1], [cloche(240, 0.3, BOIS, 0.05, { frappe: 0.8 }), 0, 0.8], [cloche(520, 0.3, METAL, 0.07, { frappe: 0.7 }), 0.02, 0.4]], 0.0008, 0.15);
const sac = () => { const b = buf(0.6), r = rng(476440); for (let k = 0; k < 16; k++) ajouter(b, clic(1400 + 2400 * r(), 476441 + k, 0.006), 0.4 * r(), 0.6); ajouter(b, bande(0.4, 476460, () => 2200, 0.8, (t) => cloc(t, 0.4) * 0.4), 0); return fondu(b, 0.003, 0.12); };
const bouton = () => pile(0.24, [[clic(1900, 476470, 0.006), 0, 0.7], [bande(0.16, 476471, () => 1500, 1.2, (t) => cloc(t, 0.16) * 0.5), 0, 1], [coup(240, 0.012, 40), 0.1, 0.6]], 0.001, 0.05);

// ------------------------------------------------------------------ Pardon, merci
const bulle = () => pile(0.4, [[osc(0.14, (t) => 300 + 1700 * t, (t) => cloc(t, 0.14) * 0.6), 0, 1], [cloche(mf(79), 0.3, PARTIELS_CHAUDE, 0.07, { frappe: 0.2 }), 0.08, 0.4]], 0.003, 0.1);
/** Le mot tombe par terre et ne fait rien : un « plof » mou, un rebond, c'est tout. */
const tombe = () => pile(0.8, [[osc(0.3, (t) => 620 - 1300 * t, (t) => cloc(t, 0.3) * 0.22), 0, 1], [coup(88, 0.05, 40), 0.3, 1], [bande(0.16, 476500, (t) => 700 - 1200 * t, 1, (t) => expo(t, 0.05)), 0.3, 0.9], [coup(104, 0.025, 30), 0.5, 0.45], [bande(0.08, 476501, () => 800, 1, (t) => expo(t, 0.02)), 0.5, 0.4]], 0.004, 0.15);
const tombe2 = () => pile(0.8, [[osc(0.3, (t) => 520 - 1100 * t, (t) => cloc(t, 0.3) * 0.22), 0, 1], [coup(74, 0.055, 36), 0.3, 1], [bande(0.18, 476510, (t) => 600 - 1000 * t, 1, (t) => expo(t, 0.055)), 0.3, 0.9], [coup(90, 0.025, 30), 0.52, 0.45], [coup(90, 0.02, 30), 0.62, 0.22]], 0.004, 0.15);

// ------------------------------------------------------------------ Le vélo sur la table
const velo = () => fondu(salle(pile(1.1, [[coup(86, 0.06, 60), 0, 1], [cloche(640, 0.5, METAL, 0.09, { frappe: 0.8 }), 0, 0.6], [cloche(2100, 0.7, METAL, 0.13, { frappe: 0.6 }), 0.05, 0.4], [grains(0.5, 24, 476600, 1700, 4200, 0.5), 0.05, 0.9], [coup(110, 0.03, 40), 0.16, 0.6]]), 0.16, 0.8, 0.2), 0.0006, 0.3);
const roue = () => { const b = buf(1.8); let a = 0, dt = 0.06; for (let k = 0; a < 1.65; k++) { ajouter(b, clic(3000, 476610 + (k % 4), 0.004), a, 0.7 * (1 - a / 2.2)); a += dt; dt *= 1.06; } return fondu(b, 0.001, 0.2); };
const renifle = () => { const b = buf(0.6); [[0, 0.17, 0.9], [0.25, 0.13, 0.7]].forEach(([a, d, v], k) => ajouter(b, bande(d, 476620 + k, (t) => 1300 + 1500 * (t / d), 2, (t) => cloc(t, d) ** 0.8 * 0.7), a, v)); return fondu(b, 0.004, 0.06); };
/** Ses yeux se lèvent : une seule note, très douce. */
const yeux = () => fondu(salle(pile(1.4, [[cloche(mf(76), 1.2, PARTIELS_CHAUDE, 0.4, { frappe: 0.02 }), 0, 0.6], [cloche(mf(83), 1.0, PARTIELS_CHAUDE, 0.36, { frappe: 0.02 }), 0.1, 0.35]]), 0.4, 0.88, 0.5), 0.012, 0.6);

// ------------------------------------------------------------------ L'effet
const montee = () => fondu(riser(1.0), 0.02, 0.01);
/** La poussière revient de partout : le sable de verre à l'envers, qui se rassemble. */
const rassemble = () => pile(2.4, [[grains(2.3, 130, 476700, 2600, 7400, 0.4), 0, 1], [bande(2.2, 476710, (t) => 900 + 1500 * t, 1, (t) => (t / 2.2) ** 1.4 * 0.5 * att(2.2 - t, 0.12)), 0, 1]], 0.05, 0.2);
const doigt = (n: number) => fondu(salle(pile(1.2, [[cloche(mf([72, 76][n]), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.4 }), 0, 0.9], [cloche(mf([84, 88][n]), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 0.05, 0.4], [coup(170, 0.03, 70), 0, 0.6], [clic(2600, 476720 + n, 0.004), 0, 0.3]]), 0.28, 0.85, 0.4), 0.0008, 0.4);
/** Les dix doigts et toute la cuisine : un grand accord chaud, des étincelles qui montent. */
const dix = () => { const b = buf(3.0), r = rng(476730); ajouter(b, coup(78, 0.1, 60), 0, 0.9); ajouter(b, nappe([mf(48), mf(55), mf(60), mf(64), mf(67), mf(72), mf(76)], 2.9, { att: 0.1, rel: 1.6, coupe: 3400, vol: 0.6 }), 0, 0.85); for (let k = 0; k < 10; k++) ajouter(b, cloche(mf([60, 64, 67, 72, 76, 79, 84, 88, 91, 96][k]), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.25 }), 0.045 * k, 0.32); for (let k = 0; k < 16; k++) ajouter(b, cloche(mf([84, 88, 91, 96][Math.floor(r() * 4)]), 0.5, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), 0.5 + 0.07 * k, 0.12); return fondu(salle(b, 0.25, 0.86, 0.4), 0.001, 0.8); };
/** La boîte à outils s'ouvre d'un coup : deux loquets, le couvercle, les outils qui sautent. */
const ouvre = () => fondu(salle(pile(1.0, [[clic(3000, 476740, 0.005), 0, 0.9], [cloche(1900, 0.2, METAL, 0.03, { frappe: 0.9 }), 0, 0.6], [cloche(2000, 0.2, METAL, 0.03, { frappe: 0.9 }), 0.04, 0.6], [coup(120, 0.05, 80), 0.1, 1], [cloche(520, 0.5, METAL, 0.1, { frappe: 0.8 }), 0.1, 0.7], [cloche(1350, 0.4, METAL, 0.06, { frappe: 0.7 }), 0.2, 0.45], [cloche(1600, 0.4, METAL, 0.06, { frappe: 0.7 }), 0.29, 0.4], [cloche(1150, 0.4, METAL, 0.06, { frappe: 0.7 }), 0.37, 0.3]]), 0.18, 0.8, 0.25), 0.0005, 0.25);
const vague = () => pile(1.9, [[air(1.7, 476750, 300, 2600, 0.9), 0, 1], [air(1.3, 476751, 1800, 4200, 0.3), 0.15, 1]], 0.05, 0.6);

// ------------------------------------------------------------------ Pas comme ça ; la rue ; la fin
const tape = () => pile(0.4, [[air(0.12, 476800, 700, 2300, 0.7), 0, 1], [bande(0.12, 476801, (t) => 1900 - 7000 * t, 0.8, (t) => expo(t, 0.026)), 0.09, 1], [coup(190, 0.02, 90), 0.09, 0.9]], 0.002, 0.08);
/** Il rit : cinq notes qui rebondissent (aucune voix). */
const rit = () => { const b = buf(0.9); [79, 83, 86, 83, 88].forEach((m, k) => ajouter(b, pizz(m, 0.26, 1), 0.105 * k, 0.75 - 0.06 * k)); return fondu(b, 0.0008, 0.15); };
/** Le rideau de fer monte. */
const fer = () => { const b = buf(1.5), r = rng(476810); for (let k = 0; k < 26; k++) { const a = 0.05 * k; ajouter(b, cloche(380 + 90 * r(), 0.12, METAL, 0.024, { frappe: 0.9 }), a, 0.5 + 0.3 * r()); ajouter(b, clic(1500 + 900 * r(), 476811 + k, 0.007), a, 0.5); } ajouter(b, coup(82, 0.07, 50), 1.32, 1); ajouter(b, cloche(300, 0.4, METAL, 0.08, { frappe: 0.7 }), 1.32, 0.6); return fondu(salle(b, 0.16, 0.78, 0.2), 0.001, 0.15); };
const foule = () => { const m = murmure(3, 476820, 26), b = buf(3); for (let i = 0; i < b.length; i++) b[i] = (m[i] ?? 0) * cloc(i / SR, 3) ** 0.8; return fondu(b, 0.2, 0.7); };
/** Un quart de tour : le bouton se visse, puis se bloque. */
const visse = () => pile(0.8, [[grince(0.36, 420, 420, 0.2), 0, 1], ...[0, 1, 2, 3, 4].map((k): [Float32Array, number, number] => [clic(2400 + 120 * k, 476830 + k, 0.005), 0.07 * k, 0.6]), [coup(170, 0.03, 80), 0.4, 1], [cloche(mf(76), 0.4, PARTIELS_CHAUDE, 0.14, { frappe: 0.6 }), 0.4, 0.7], [pizz(88, 0.4, 1), 0.46, 0.4]], 0.001, 0.2);
const lueur = () => fondu(salle(pile(1.4, [[cloche(mf(72), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.05 }), 0, 0.5], [cloche(mf(79), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.12, 0.4], [cloche(mf(76), 1.0, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.24, 0.35]]), 0.35, 0.86, 0.4), 0.004, 0.5);
const mainM = () => pile(0.45, [[coup(118, 0.032, 26), 0, 0.8], [bande(0.24, 476840, (t) => 900 - 1000 * t, 0.9, (t) => cloc(t, 0.24) * 0.4), 0, 1]], 0.004, 0.12);
const question = () => { const b = buf(1.7); [60, 64, 67, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.34, { frappe: 0.1 }), k * 0.14, 0.36)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.5); };
const cloche0 = () => fondu(salle(pile(2.4, [[cloche(mf(69), 2.2, PARTIELS_BRONZE, 0.7, { frappe: 0.3, battement: 2, brillance: 5200 }), 0, 0.8]]), 0.5, 0.9, 0.6), 0.001, 0.9);

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 3100 + 1300 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.055, (t) => f + 160 * j + 700 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.055) * v), a + j * 0.1); } }
/** La cuisine : l'horloge et le silence d'une maison au soleil. */
function cuisineB() { const v = vent(8, 476900, 260), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.14; for (let k = 0; k < 8; k++) dansBoucle(out, pile(0.09, [[clic(k % 2 ? 2300 : 2900, 476901 + k, 0.004), 0, 0.7], [cloche(k % 2 ? 620 : 760, 0.07, BOIS, 0.012, { frappe: 0.5 }), 0, 0.6]], 0.0006, 0.03), k + 0.1, 0.34); oiseaux(out, 476915, 3, 0.03); return out; }
function rueB() { const v = vent(8, 476920, 480), m = murmure(8, 476921, 9), out = new Float32Array(v.length), r = rng(476922); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.24 + (m[i] ?? 0) * 0.2; oiseaux(out, 476923, 6, 0.08); for (let k = 0; k < 12; k++) dansBoucle(out, pas(k % 3), 7.7 * r(), 0.09); dansBoucle(out, sonnette(), 5.3, 0.05); return out; }
function garageB() { const v = vent(8, 476930, 360), m = murmure(8, 476931, 12), out = new Float32Array(v.length), r = rng(476932); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.18 + (m[i] ?? 0) * 0.24; oiseaux(out, 476933, 4, 0.05); for (let k = 0; k < 5; k++) dansBoucle(out, cle(), 7.7 * r(), 0.09); return out; }
function fourB() { const v = vent(8, 476940, 200), out = new Float32Array(v.length), r = rng(476941); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3; for (let k = 0; k < 46; k++) dansBoucle(out, clic(900 + 2600 * r(), 476942 + k, 0.006), 7.9 * r(), 0.35 * r()); return out; }

export function genererLaisse(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisineB()); w("rue", rueB()); w("garage", garageB()); w("four", fourB());
  w("tinte", tinte()); w("cuillere", cuillere()); w("gorgee", gorgee()); w("assiette", assiette()); w("vaisselle", vaisselle()); w("eau", eau()); w("tissu", tissu()); w("chaise", chaise()); w("nappe", nappeM());
  w("poudre", poudre()); w("poudre2", poudre2()); w("seffrite", seffrite()); for (let n = 0; n < 5; n++) w(`compte-${n + 1}`, compte(n));
  w("panneau", panneau()); w("prend", prend()); w("valise", valise()); w("balai", balai()); w("carton", carton()); for (let n = 0; n < 3; n++) w(`pas-${n + 1}`, pas(n)); w("sonnette", sonnette()); w("bonnet", bonnet()); w("bouchon", bouchon()); w("cartable", cartable()); w("vv", vv());
  w("lance", lance()); w("attrape", attrape()); w("claque", claque()); w("farine", farine()); w("rideau", rideau()); w("tringle", tringle()); w("chante", chante()); w("cle", cle());
  w("bougies", bougies()); w("claps", claps()); w("vite", vite()); w("pris", pris()); w("boite", boite()); w("armoire", armoire()); w("sac", sac()); w("bouton", bouton());
  w("bulle", bulle()); w("tombe", tombe()); w("tombe2", tombe2()); w("velo", velo()); w("roue", roue()); w("renifle", renifle()); w("yeux", yeux());
  w("montee", montee()); w("rassemble", rassemble()); w("doigt-1", doigt(0)); w("doigt-2", doigt(1)); w("dix", dix()); w("ouvre", ouvre()); w("vague", vague());
  w("tape", tape()); w("rit", rit()); w("fer", fer()); w("foule", foule()); w("visse", visse()); w("lueur", lueur()); w("main", mainM()); w("question", question()); w("cloche", cloche0());
}
