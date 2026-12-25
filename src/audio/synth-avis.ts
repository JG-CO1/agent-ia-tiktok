/**
 * Bruitages du Short « la famille qui met des notes à tout » (humour-avis, monde avis) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   le panneau : chute (coup franc à 0,0 s), ressort, claque-1..3 (une étoile s'éteint), note (un chiffre roule), monte, descend, bandeau ; le téléphone : appui, envoi ;
 *   la chambre : photo, chiffons, pull ; la rue : clochette, rideau ; « tiède » : bulle, goutte, gong ; le chien : soupir, tabouret, museau, reveil, croquettes, griffe, feutre, ecran ;
 *   « tout donné » : pas, assiettes, brille, joue, porte, escargot, minuterie, tour ; le trois : roulement, laine, atchoum, serviette ; le grille-pain : cri, tricotage, ejecte, scintille ;
 *   le ciel : coupure, etoile-1..5, envol, ciel, filante ; la télé : gagne ; le repas : tapote, etoilefile, langue ; sponsorisé : baiser, caisse, glisse, frite ; la fin : grogne, tranche, question.
 *   Boucles (8 s) : cuisine, salon, rue, soir, espace, pouces.
 * Générés par `npx tsx scripts/gen-sfx-avis.ts` dans video/public/sfx/avis/ (crête ≈ −3 dBFS).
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
const froisse = (g: number, d: number, n: number, f = 3200) => { const r = rng(g), b = buf(d + 0.06); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + 1 + k, () => f + 2400 * r(), 0.9, (t) => expo(t, 0.007)), d * r(), 0.35 + 0.65 * r()); return b; };
/** Un ressort : un son qui rebondit sur lui-même. */
const boing = (f: number, d: number, v = 17) => osc(d, (t) => f * (1 + 0.34 * Math.sin(TAU * v * t) * expo(t, d * 0.34)), (t) => att(t, 0.003) * expo(t, d * 0.3) * 0.6, rond);

// ------------------------------------------------------------------ Le panneau
/** Attaque franche à 0,0 s : la chaîne file, le panneau dévale. */
const chute = () => pile(0.6, [[coup(120, 0.06, 160), 0, 1], [clic(3600, 481001, 0.01), 0, 1], [bande(0.42, 481002, (t) => 3400 - 5200 * t, 0.8, (t) => att(t, 0.004) * (1 - t / 0.42) ** 0.7 * 0.7), 0, 1], ...Array.from({ length: 9 }, (_, k): [Float32Array, number, number] => [cloche(1500 + 140 * (k % 3), 0.09, METAL, 0.014, { frappe: 0.7 }), 0.012 + 0.034 * k, 0.45])], 0.0004, 0.08);
const ressort = () => pile(0.75, [[coup(84, 0.08, 120), 0, 1], [cloche(620, 0.4, METAL, 0.07, { frappe: 0.8 }), 0, 0.7], [boing(230, 0.65), 0.02, 0.9]], 0.0006, 0.12);
/** Une étoile s'éteint : ampoule qui claque, note qui tombe d'une marche. */
const claqueE = (k: number) => pile(0.42, [[clic(4400, 481010 + k, 0.005), 0, 1], [cloche(2300 - 260 * k, 0.24, VERRE, 0.035, { frappe: 0.6 }), 0, 0.9], [osc(0.2, (t) => mf(76 - 4 * k) * (1 - 0.9 * t), (t) => cloc(t, 0.2) ** 0.6 * 0.5, rond), 0.01, 0.9], [coup(130 - 14 * k, 0.03, 60), 0, 0.7]], 0.0005, 0.06);
const noteR = () => { const b = buf(0.5); for (let k = 0; k < 9; k++) ajouter(b, cloche(1050 + 60 * k, 0.05, BOIS, 0.008, { frappe: 0.9 }), 0.034 * k, 0.8); ajouter(b, cloche(mf(84), 0.2, JOUET, 0.05), 0.31, 0.6); return fondu(b, 0.0006, 0.05); };
const monteN = () => { const b = buf(0.62); [76, 79, 84].forEach((m, k) => ajouter(b, cloche(mf(m), 0.4, JOUET, 0.09, { frappe: 0.3 }), 0.075 * k, 0.6)); return fondu(b, 0.001, 0.1); };
const descendN = () => { const b = buf(0.62); [72, 68, 63].forEach((m, k) => ajouter(b, osc(0.15, () => mf(m), (t) => cloc(t, 0.15) ** 0.5 * 0.45, rond), 0.11 * k, 0.8)); return fondu(b, 0.001, 0.08); };
const bandeauS = () => pile(0.5, [[bande(0.26, 481030, (t) => 1500 + 3000 * (t / 0.26), 0.9, (t) => cloc(t, 0.26) * 0.8), 0, 1], [cloche(740, 0.14, BOIS, 0.022, { frappe: 0.8 }), 0.24, 0.9], [clic(3000, 481031, 0.006), 0.24, 0.7]], 0.003, 0.07);
// ------------------------------------------------------------------ Le téléphone
const appui = () => pile(0.3, [[clic(2500, 481040, 0.005), 0, 1], [coup(170, 0.03, 60), 0, 0.9], [osc(0.12, () => mf(79), (t) => cloc(t, 0.12) * 0.4, rond), 0.03, 0.8]], 0.0006, 0.05);
const envoiS = () => pile(0.55, [[osc(0.3, (t) => 420 + 1500 * (t / 0.3) ** 1.6, (t) => cloc(t, 0.3) * 0.4, rond), 0, 0.8], [bande(0.3, 481050, (t) => 900 + 3000 * (t / 0.3), 0.9, (t) => cloc(t, 0.3) * 0.5), 0, 0.8]], 0.002, 0.08);
// ------------------------------------------------------------------ La chambre
const photoS = () => pile(0.45, [[bande(0.13, 481060, (t) => 2800 - 6000 * t, 0.8, (t) => expo(t, 0.03)), 0, 1], [froisse(481070, 0.25, 9, 2600), 0.02, 0.6], [coup(150, 0.03, 60), 0, 0.7]], 0.0006, 0.07);
const recul = () => pile(0.95, [[bande(0.8, 481080, (t) => 1900 - 1500 * (t / 0.8), 0.8, (t) => cloc(t, 0.8) * 0.8), 0, 1], [osc(0.8, (t) => 190 - 110 * (t / 0.8), (t) => cloc(t, 0.8) * 0.4, rond), 0, 0.8]], 0.01, 0.12);
const chiffons = () => pile(0.7, [[bande(0.3, 481090, () => 620, 0.6, (t) => expo(t, 0.08)), 0, 1], [cloche(520, 0.2, BOIS, 0.03, { frappe: 0.6 }), 0.1, 0.5], [cloche(690, 0.2, BOIS, 0.03, { frappe: 0.6 }), 0.26, 0.4], [bande(0.24, 481091, () => 480, 0.6, (t) => expo(t, 0.06)), 0.2, 0.7]], 0.002, 0.12);
/** Le pull quitte le lustre, descend en sifflant tout bas, et tombe mou. */
const pullS = () => pile(1.15, [[cloche(1700, 0.3, VERRE, 0.05, { frappe: 0.4 }), 0, 0.5], [osc(0.68, (t) => 940 - 620 * (t / 0.68), (t) => cloc(t, 0.68) * 0.3, rond), 0.03, 0.8], [bande(0.3, 481100, () => 430, 0.6, (t) => expo(t, 0.08)), 0.72, 1], [coup(68, 0.08, 30), 0.72, 0.9]], 0.002, 0.12);
// ------------------------------------------------------------------ La rue
const clochette = () => pile(0.7, [[cloche(mf(91), 0.5, METAL, 0.12, { frappe: 0.3 }), 0, 0.6], [cloche(mf(88), 0.5, METAL, 0.12, { frappe: 0.3 }), 0.13, 0.5]], 0.001, 0.14);
/** Le rideau de fer : une cascade de tôle, puis le coup sourd. */
const rideauS = () => { const b = buf(1.1), r = rng(481110); for (let k = 0; k < 17; k++) { ajouter(b, bande(0.05, 481111 + k, () => 1500 + 1300 * r(), 0.9, (t) => expo(t, 0.012)), 0.3 * (k / 17) ** 0.7, 0.8); ajouter(b, cloche(420 + 260 * r(), 0.1, METAL, 0.016, { frappe: 0.8 }), 0.3 * (k / 17) ** 0.7, 0.5); } ajouter(b, coup(62, 0.13, 110), 0.3, 1.1); ajouter(b, cloche(190, 0.6, METAL, 0.1, { frappe: 0.9 }), 0.3, 0.8); ajouter(b, cloche(230, 0.3, METAL, 0.04, { frappe: 0.7 }), 0.46, 0.4); return fondu(salle(b, 0.14, 0.78, 0.2), 0.001, 0.2); };
// ------------------------------------------------------------------ Tiède
const bulleS = () => pile(0.45, [[osc(0.2, (t) => 260 + 900 * (t / 0.2) ** 1.4, (t) => cloc(t, 0.2) * 0.6, rond), 0, 1], [osc(0.1, (t) => 900 + 600 * (t / 0.1), (t) => cloc(t, 0.1) * 0.35, rond), 0.15, 0.8]], 0.002, 0.06);
const goutte = () => pile(0.5, [[osc(0.09, (t) => 640 + 1500 * (t / 0.09) ** 2, (t) => cloc(t, 0.09) * 0.7, rond), 0, 1], [osc(0.09, (t) => 520 + 1100 * (t / 0.09) ** 2, (t) => cloc(t, 0.09) * 0.5, rond), 0.13, 0.7], [cloche(2500, 0.2, VERRE, 0.04, { frappe: 0.3 }), 0, 0.3]], 0.001, 0.06);
/** « Tiède » : deux notes qui s'affaissent. */
const tiedeS = () => pile(0.85, [[pizz(55, 0.5, 1), 0, 0.8], [pizz(50, 0.6, 1), 0.2, 0.8], [osc(0.45, (t) => 300 - 160 * (t / 0.45), (t) => cloc(t, 0.45) * 0.25, rond), 0.2, 0.6]], 0.001, 0.16);
const plouf = () => pile(0.55, [[bande(0.3, 481130, (t) => 1100 - 1600 * t, 0.7, (t) => expo(t, 0.07)), 0, 1], [coup(92, 0.07, 60), 0, 0.9], [boing(150, 0.4, 13), 0.02, 0.5]], 0.001, 0.1);
// ------------------------------------------------------------------ Le chien
/** Un long soupir par le nez, sans voix. */
const soupirS = () => pile(1.05, [[bande(0.36, 481140, (t) => 600 + 900 * (t / 0.36), 1.1, (t) => cloc(t, 0.36) * 0.5), 0, 0.8], [bande(0.6, 481141, (t) => 1250 - 1250 * (t / 0.6) * 0.75, 1.1, (t) => att(t, 0.04) * expo(t, 0.24)), 0.38, 1]], 0.01, 0.2);
const oreilles = () => { const b = buf(0.8); for (let k = 0; k < 6; k++) { ajouter(b, bande(0.08, 481150 + k, () => 760, 0.7, (t) => expo(t, 0.022)), 0.115 * k, 0.9); ajouter(b, coup(150, 0.018, 30), 0.115 * k, 0.6); } return fondu(b, 0.001, 0.08); };
const museau = () => pile(0.5, [[coup(140, 0.05, 90), 0, 1], [cloche(900, 0.16, BOIS, 0.025, { frappe: 0.8 }), 0, 0.8], [osc(0.16, () => mf(74), (t) => cloc(t, 0.16) ** 0.4 * 0.35, rond), 0.05, 0.8], [osc(0.16, () => mf(67), (t) => cloc(t, 0.16) ** 0.4 * 0.35, rond), 0.22, 0.8]], 0.0006, 0.08);
const reveilS = () => { const b = buf(0.8); for (let k = 0; k < 22; k++) ajouter(b, cloche(k % 2 ? 1980 : 2340, 0.12, METAL, 0.03, { frappe: 0.8 }), 0.033 * k, 0.55); return fondu(b, 0.0008, 0.06); };
const croquettesS = () => { const r = rng(481170), b = buf(1.25); for (let k = 0; k < 74; k++) ajouter(b, cloche(620 + 900 * r(), 0.07, BOIS, 0.009, { frappe: 0.9 }), 1.05 * r() ** 0.9, 0.55 * (0.4 + 0.6 * r())); ajouter(b, bande(1.05, 481171, () => 2400, 0.8, (t) => cloc(t, 1.05) * 0.35), 0, 0.7); return fondu(b, 0.003, 0.12); };
const course = () => { const b = buf(0.62); for (let k = 0; k < 5; k++) { ajouter(b, coup(120 + 10 * (k % 2), 0.028, 40), 0.115 * k, 0.8); ajouter(b, bande(0.05, 481180 + k, () => 1500, 0.8, (t) => expo(t, 0.012)), 0.115 * k, 0.5); } return fondu(b, 0.0008, 0.06); };
const feutreS = () => { const b = buf(0.75); for (let k = 0; k < 4; k++) ajouter(b, filtreBande(osc(0.14, (t) => (k % 2 ? 820 : 1040) + 220 * (t / 0.14), (t) => cloc(t, 0.14) * 0.4, cran(3)), 2300, 3), 0.17 * k, 0.8); return fondu(b, 0.002, 0.06); };
const ecran = () => pile(0.7, [[clic(1900, 481190, 0.008), 0, 0.8], [osc(0.14, () => mf(72), (t) => cloc(t, 0.14) * 0.4, rond), 0.03, 0.8], [osc(0.14, () => mf(79), (t) => cloc(t, 0.14) * 0.4, rond), 0.16, 0.8], [osc(0.24, () => mf(76), (t) => cloc(t, 0.24) * 0.4, rond), 0.29, 0.8]], 0.001, 0.08);
// ------------------------------------------------------------------ J'ai tout donné
const pasS = (k: number) => pile(0.22, [[coup(118 + 12 * k, 0.034, 50), 0, 1], [bande(0.06, 481200 + k, () => 1900, 0.8, (t) => expo(t, 0.014)), 0, 0.6]], 0.0006, 0.05);
const assiettes = () => { const r = rng(481210), b = buf(1.0); for (let k = 0; k < 18; k++) ajouter(b, cloche(1500 + 1500 * r(), 0.22, VERRE, 0.03, { frappe: 0.6 }), 0.8 * (k / 18) + 0.02 * r(), 0.5 * (0.5 + 0.5 * r())); return fondu(b, 0.001, 0.12); };
const brille = () => { const b = buf(0.9); [96, 100, 103, 108].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, JOUET, 0.14, { frappe: 0.1 }), 0.07 * k, 0.4)); return fondu(salle(b, 0.24, 0.8, 0.2), 0.001, 0.2); };
/** Deux doigts tirent un sourire : ça grince comme un ballon. */
const joue = () => pile(0.6, [[filtreBande(osc(0.42, (t) => 520 + 520 * (t / 0.42) + 24 * Math.sin(TAU * 27 * t), (t) => cloc(t, 0.42) ** 0.7 * 0.5, cran(3)), 1800, 3), 0, 1], [boing(420, 0.3, 21), 0.36, 0.5]], 0.003, 0.08);
const porteS = () => pile(0.8, [[filtreBande(osc(0.5, (t) => 210 + 150 * (t / 0.5) + 10 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.5) * 0.45, cran(4)), 1200, 3), 0, 0.9], [cloche(330, 0.2, BOIS, 0.035, { frappe: 0.7 }), 0.5, 0.8]], 0.004, 0.1);
/** L'escargot avance : un tout petit bruit mouillé, très lent. */
const escargotS = () => { const b = buf(1.2); for (let k = 0; k < 3; k++) ajouter(b, filtreBande(osc(0.26, (t) => 300 + 130 * Math.sin(TAU * 3.4 * t), (t) => cloc(t, 0.26) * 0.4, cran(3)), 900 + 90 * k, 3), 0.38 * k, 0.8); return fondu(b, 0.006, 0.1); };
/** La minuterie de l'immeuble : tic, tic, clac, et le noir. */
const minuterieS = () => pile(0.95, [[cloche(1300, 0.1, BOIS, 0.012, { frappe: 0.8 }), 0, 0.6], [cloche(1300, 0.1, BOIS, 0.012, { frappe: 0.8 }), 0.17, 0.6], [clic(1700, 481230, 0.01), 0.36, 1], [coup(96, 0.07, 80), 0.36, 1], [osc(0.4, (t) => 120 - 70 * (t / 0.4), (t) => expo(t, 0.13) * 0.4, rond), 0.37, 0.8]], 0.0008, 0.12);
const grillonS = () => { const b = buf(0.9); for (let j = 0; j < 2; j++) for (let k = 0; k < 6; k++) ajouter(b, osc(0.022, () => 4300, (t) => cloc(t, 0.022) * 0.4), 0.45 * j + 0.034 * k, 0.8); return fondu(b, 0.002, 0.05); };
const demitour = () => pile(0.8, [[filtreBande(osc(0.5, (t) => 520 - 240 * (t / 0.5), (t) => cloc(t, 0.5) * 0.5, cran(3)), 1100, 2.4), 0, 0.9], [pizz(50, 0.4, 0.9), 0.4, 0.7]], 0.004, 0.12);
// ------------------------------------------------------------------ Deux virgule neuf
/** Roulement sur une casserole, de plus en plus serré (1,9 s). */
const roulement = () => { const d = 1.9, b = buf(d + 0.1), r = rng(481250); let x = 0, k = 0; while (x < d) { const v = 0.35 + 0.65 * (x / d); ajouter(b, cloche(k % 2 ? 760 : 820, 0.08, METAL, 0.012, { frappe: 0.95 }), x, 0.6 * v); ajouter(b, coup(210, 0.014, 50), x, 0.55 * v); x += 0.074 - 0.034 * (x / d) + 0.004 * r(); k++; } return fondu(b, 0.004, 0.03); };
const laine = () => pile(1.0, [[osc(0.9, (t) => 1500 - 700 * (t / 0.9) + 70 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.9) * 0.25), 0, 1], [cloche(mf(96), 0.4, JOUET, 0.08, { frappe: 0.1 }), 0.8, 0.4]], 0.02, 0.12);
/** L'éternuement : l'air aspiré, puis tout part. Aucun mot : du souffle, un coup, et les casseroles qui tremblent. */
const atchoumS = () => { const b = buf(1.5), r = rng(481260); ajouter(b, bande(0.55, 481261, (t) => 2600 - 1900 * (t / 0.55), 0.6, (t) => att(t, 0.006) * expo(t, 0.13)), 0, 1.1); ajouter(b, coup(58, 0.16, 150), 0, 1.1); for (let k = 0; k < 16; k++) ajouter(b, cloche(700 + 1400 * r(), 0.25, METAL, 0.04, { frappe: 0.6 }), 0.06 + 0.7 * r() ** 1.5, 0.3); return fondu(salle(b, 0.18, 0.8, 0.3), 0.001, 0.3); };
const serviette = () => pile(0.5, [[bande(0.26, 481280, (t) => 1500 - 2400 * t, 0.7, (t) => expo(t, 0.07)), 0, 1], [bande(0.2, 481281, () => 700, 0.7, (t) => cloc(t, 0.2) * 0.6), 0.18, 0.8]], 0.003, 0.08);
// ------------------------------------------------------------------ Pas un grille-pain
/** Son cri fait trembler la vaisselle (la voix, elle, est ailleurs). */
const cri = () => { const b = buf(1.4), r = rng(481290); ajouter(b, coup(74, 0.13, 120), 0, 1); for (let k = 0; k < 26; k++) ajouter(b, cloche(1400 + 2200 * r(), 0.2, VERRE, 0.035, { frappe: 0.5 }), 0.05 + 1.0 * r(), 0.32); ajouter(b, filtreBande(bruit(1.1, 481291, () => 300, (t) => cloc(t, 1.1) * 0.5), 180, 1.4), 0, 0.8); return fondu(b, 0.001, 0.2); };
const tricotage = () => { const b = buf(0.95); for (let k = 0; k < 7; k++) ajouter(b, cloche(k % 2 ? 2300 : 1950, 0.08, METAL, 0.011, { frappe: 0.8 }), 0.125 * k, 0.8); return fondu(b, 0.0006, 0.05); };
/** Clac ! les deux tartines sautent. */
const ejecteS = () => pile(0.8, [[coup(150, 0.05, 140), 0, 1], [cloche(940, 0.3, METAL, 0.045, { frappe: 0.9 }), 0, 0.9], [clic(3200, 481300, 0.006), 0, 1], [boing(330, 0.5, 19), 0.02, 0.8], [cloche(mf(91), 0.4, JOUET, 0.1), 0.05, 0.4]], 0.0005, 0.12);
const scintille = () => { const b = buf(1.6); [79, 84, 88, 91, 96, 100].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.24, { frappe: 0.15 }), 0.06 * k, 0.34)); return fondu(salle(b, 0.3, 0.84, 0.35), 0.001, 0.4); };
// ------------------------------------------------------------------ Le ciel
/** Tout s'éteint : le courant tombe, un dernier bourdonnement. */
const coupure = () => pile(1.2, [[clic(1500, 481310, 0.012), 0, 1], [coup(70, 0.14, 90), 0, 1], [osc(0.8, (t) => 180 * (1 - t / 0.8) ** 1.3 + 30, (t) => (1 - t / 0.8) ** 0.8 * 0.45, rond), 0.02, 0.9]], 0.0006, 0.2);
const ETO = [72, 76, 79, 84, 88];
const etoileS = (k: number) => fondu(salle(pile(1.1, [[cloche(mf(ETO[k - 1]), 1.0, PARTIELS_CHAUDE, 0.34, { frappe: 0.25 }), 0, 0.7], [cloche(mf(ETO[k - 1] + 12), 0.6, JOUET, 0.12), 0, 0.3], [clic(3600, 481320 + k, 0.005), 0, 0.4]]), 0.3, 0.84, 0.3), 0.0008, 0.3);
/** Les murs partent, les étoiles montent : un grand souffle qui s'ouvre. */
const envol = () => { const d = 1.5, b = buf(d + 0.6); ajouter(b, bande(d, 481330, (t) => 260 + 2300 * (t / d) ** 1.7, 0.8, (t) => cloc(t, d) ** 1.1 * 0.7), 0); ajouter(b, osc(d, (t) => 55 + 60 * (t / d), (t) => cloc(t, d) * 0.5, rond), 0); ajouter(b, coup(48, 0.3, 40), 0.04, 0.8); return fondu(b, 0.02, 0.4); };
const cielS = () => { const b = buf(3.4); [48, 55, 60, 64, 67, 74].forEach((m, k) => ajouter(b, osc(3.2, (t) => mf(m) * (1 + 0.002 * Math.sin(TAU * (4.2 + 0.3 * k) * t)), (t) => att(t, 0.5) * Math.min(1, (3.2 - t) / 1.1) * 0.16, rond), 0.04 * k, 1)); const r = rng(481340); for (let k = 0; k < 14; k++) ajouter(b, cloche(mf([84, 88, 91, 96, 100][Math.floor(r() * 5)]), 0.9, JOUET, 0.2, { frappe: 0.05 }), 0.5 + 2.2 * r(), 0.1); return fondu(salle(b, 0.35, 0.88, 0.5), 0.05, 1.0); };
const filante = () => pile(1.0, [[osc(0.7, (t) => 2600 - 1700 * (t / 0.7), (t) => cloc(t, 0.7) * 0.2), 0, 1], [bande(0.7, 481350, (t) => 5200 - 3300 * (t / 0.7), 1, (t) => cloc(t, 0.7) * 0.4), 0, 0.8]], 0.01, 0.2);
// ------------------------------------------------------------------ La console, le repas
const gagne = () => { const b = buf(0.9); [72, 76, 79, 84].forEach((m, k) => ajouter(b, osc(k === 3 ? 0.36 : 0.1, () => mf(m), (t) => cloc(t, k === 3 ? 0.36 : 0.1) ** 0.4 * 0.42, rond), 0.1 * k, 0.8)); return fondu(b, 0.001, 0.08); };
const boutons = () => { const b = buf(0.7), r = rng(481360); for (let k = 0; k < 9; k++) ajouter(b, pile(0.05, [[clic(1900 + 700 * r(), 481361 + k, 0.004), 0, 1], [coup(260, 0.008, 40), 0, 0.6]], 0.0004, 0.01), 0.075 * k * (0.9 + 0.2 * r()), 0.8); return fondu(b, 0.0005, 0.04); };
const etoilefile = () => pile(0.7, [[osc(0.45, (t) => 700 + 1100 * (t / 0.45), (t) => cloc(t, 0.45) * 0.3, rond), 0, 0.8], [cloche(mf(88), 0.4, JOUET, 0.1), 0.42, 0.7]], 0.002, 0.1);
/** Le chien donne son avis : un coup de truffe, deux petites notes très sèches. */
const truffe = () => pile(0.6, [[coup(190, 0.025, 60), 0, 1], [filtreBande(osc(0.1, (t) => 700 - 2000 * t, (t) => cloc(t, 0.1) * 0.4, cran(3)), 1400, 3), 0, 0.8], [pizz(64, 0.2, 0.8), 0.16, 0.7], [pizz(58, 0.3, 0.8), 0.32, 0.7]], 0.0008, 0.1);
// ------------------------------------------------------------------ Sponsorisé
const coeur = () => { const b = buf(1.2); [67, 71, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.28, { frappe: 0.08 }), 0.1 * k, 0.42)); return fondu(salle(b, 0.28, 0.84, 0.3), 0.002, 0.3); };
/** Un tiroir-caisse de dessin animé. */
const caisse = () => pile(0.9, [[coup(140, 0.04, 80), 0, 0.9], [clic(2600, 481380, 0.008), 0, 0.9], [cloche(mf(96), 0.8, METAL, 0.2, { frappe: 0.5 }), 0.09, 0.8], [cloche(mf(91), 0.6, METAL, 0.14, { frappe: 0.4 }), 0.09, 0.5]], 0.0006, 0.2);
const oups = () => pile(0.7, [[boing(300, 0.5, 12), 0, 0.9], [pizz(47, 0.5, 1), 0.02, 0.7]], 0.001, 0.12);
/** L'assiette glisse sur la table. */
const glisse = () => pile(0.95, [[bande(0.7, 481390, (t) => 1500 + 1400 * cloc(t, 0.7), 1, (t) => cloc(t, 0.7) ** 0.7 * 0.6), 0, 1], [filtreBande(osc(0.7, (t) => 340 + 160 * (t / 0.7), (t) => cloc(t, 0.7) * 0.25, cran(3)), 1500, 3), 0, 0.7], [cloche(1700, 0.3, VERRE, 0.05, { frappe: 0.6 }), 0.7, 0.6]], 0.004, 0.12);
const frite = () => pile(0.28, [[bande(0.04, 481400, () => 3000, 0.8, (t) => expo(t, 0.01)), 0, 1], [froisse(481401, 0.12, 9, 2600), 0.01, 0.8]], 0.0006, 0.04);
// ------------------------------------------------------------------ La fin
/** Le grille-pain se vexe : il gronde, il chauffe. */
const grogne = () => pile(0.7, [[filtreBande(osc(0.6, (t) => 74 + 46 * (t / 0.6), (t) => att(t, 0.04) * (0.4 + 0.6 * (t / 0.6)) * 0.6, cran(5)), 620, 2), 0, 1], [bande(0.6, 481410, (t) => 900 + 2600 * (t / 0.6), 1, (t) => (t / 0.6) ** 1.5 * 0.4), 0, 0.8]], 0.01, 0.04);
const question = () => { const b = buf(1.5); [67, 72, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };
const monteeS = () => { const d = 0.7, b = buf(d); ajouter(b, riser(d), 0, 0.6); return fondu(b, 0.03, 0.012); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
const air = (g: number, c: number, k: number) => { const v = vent(8, g, c); for (let i = 0; i < v.length; i++) v[i] *= k; return v; };
/** La cuisine : la pendule, le frigo, un couvert de temps en temps. */
function cuisineB() { const o = air(482000, 240, 0.3), r = rng(482001); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.03 * Math.sin(TAU * 50 * t) + 0.016 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 1150 : 1400, 0.1, BOIS, 0.013, { frappe: 0.8 }), k, 0.24); for (let k = 0; k < 6; k++) dansBoucle(o, cloche(1900 + 1200 * r(), 0.25, VERRE, 0.05, { frappe: 0.3 }), 7.8 * r(), 0.06); return o; }
function salonB() { const o = air(482100, 210, 0.36); for (let k = 0; k < 8; k++) dansBoucle(o, cloche(k % 2 ? 900 : 1080, 0.1, BOIS, 0.013, { frappe: 0.8 }), k + 0.1, 0.2); return o; }
/** La rue : des gens, des moineaux, et partout des petits « ding » de notes. */
function rueB() { const m = murmure(8, 482200, 20), o = air(482201, 420, 0.24), r = rng(482202); for (let i = 0; i < o.length; i++) o[i] += (m[i] ?? 0) * 0.5; for (let k = 0; k < 13; k++) { const f = 3200 + 1500 * r(); dansBoucle(o, osc(0.09, (t) => f + 900 * Math.sin(TAU * 13 * t), (t) => cloc(t, 0.09) * 0.4), 7.8 * r(), 0.15); } for (let k = 0; k < 11; k++) dansBoucle(o, cloche(mf([84, 88, 91][k % 3]), 0.4, JOUET, 0.08), 7.8 * r(), 0.12); return o; }
/** Le soir devant la télé : un petit jeu très loin. */
function soirB() { const o = air(482300, 220, 0.3), M = [60, 67, 72, 67, 64, 67, 72, 76]; for (let k = 0; k < 32; k++) dansBoucle(o, osc(0.1, () => mf(M[k % 8] + (k > 15 ? 2 : 0)), (t) => cloc(t, 0.1) ** 0.5 * 0.3, rond), k * 0.25, 0.14); return o; }
function espaceB() { const o = air(482400, 700, 0.4); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.03 * Math.sin(TAU * 65.5 * t) * (0.7 + 0.3 * Math.sin((TAU * t) / 4)) + 0.016 * Math.sin(TAU * 98 * t); } return o; }
/** Des pouces qui tapent, tête baissée. */
function poucesB() { const o = air(482500, 240, 0.18), r = rng(482501); for (let k = 0; k < 104; k++) dansBoucle(o, cloche(1300 + 1300 * r(), 0.05, JOUET, 0.007, { frappe: 0.7 }), (k / 104) * 8 + 0.03 * r(), 0.24 * (k % 5 === 0 ? 1 : 0.55)); return o; }

export function genererAvis(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisineB()); w("salon", salonB()); w("rue", rueB()); w("soir", soirB()); w("espace", espaceB()); w("pouces", poucesB());
  w("chute", chute()); w("ressort", ressort()); for (let k = 1; k <= 3; k++) { w(`claque-${k}`, claqueE(k)); w(`pas-${k}`, pasS(k)); } w("note", noteR()); w("monte", monteN()); w("descend", descendN()); w("bandeau", bandeauS());
  w("appui", appui()); w("envoi", envoiS()); w("photo", photoS()); w("recul", recul()); w("chiffons", chiffons()); w("pull", pullS()); w("clochette", clochette()); w("rideau", rideauS());
  w("bulle", bulleS()); w("goutte", goutte()); w("tiede", tiedeS()); w("plouf", plouf()); w("soupir", soupirS()); w("oreilles", oreilles()); w("museau", museau()); w("reveil", reveilS()); w("croquettes", croquettesS()); w("course", course()); w("feutre", feutreS()); w("ecran", ecran());
  w("assiettes", assiettes()); w("brille", brille()); w("joue", joue()); w("porte", porteS()); w("escargot", escargotS()); w("minuterie", minuterieS()); w("grillon", grillonS()); w("demitour", demitour());
  w("roulement", roulement()); w("laine", laine()); w("atchoum", atchoumS()); w("serviette", serviette()); w("cri", cri()); w("tricotage", tricotage()); w("ejecte", ejecteS()); w("scintille", scintille());
  w("coupure", coupure()); for (let k = 1; k <= 5; k++) w(`etoile-${k}`, etoileS(k)); w("envol", envol()); w("ciel", cielS()); w("filante", filante()); w("montee", monteeS());
  w("gagne", gagne()); w("boutons", boutons()); w("etoilefile", etoilefile()); w("truffe", truffe()); w("coeur", coeur()); w("caisse", caisse()); w("oups", oups()); w("glisse", glisse()); w("frite", frite()); w("grogne", grogne()); w("question", question());
}
