/**
 * Bruitages du Short « Mes chaussures marchent toutes seules » (cordonnerie-soeur, monde cordonnerie) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   rue : crisse, crisse-2, trot-1..4, feuilles, aboie, oh, moulin, derape, oreilles, epaules ; chambre : bouffee, beurk, valise, etoile, sonnette, orteil ; cordonnerie : marteau, sursaut, renifle, clochette,
 *   pas-or-1..4, tape-1/2 ; devanture et quartier : saut, reception, crayon, demarre, marquise, goutte, fleur, accelere ; école : pointe-1/2, frein, cloche, herbe, cle-1, cle-2, balance, main, pas-1/2, joie ;
 *   effet : montee, saison-1..4, or-1..12, assise, soupir, file ; téléphone : vibre, decroche ; aujourd'hui : tourne-1/2, grille, banc, question. Boucles (8 s) : rue, atelier, cour, arbre, pluie.
 * Générés par `npx tsx scripts/gen-sfx-cordonnerie.ts` dans video/public/sfx/cordonnerie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, chant, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutteB = (f: number) => osc(0.14, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));

// ------------------------------------------------------------------ La rue
/** Semelle de caoutchouc qui crisse : couinement qui tremble, bruit de gomme. `net` = attaque franche (image 0). */
const crisse = (g: number, f: number, d: number, net: boolean) => pile(d + 0.35, [[osc(d, (t) => f + 420 * Math.sin((Math.PI * t) / d) + 60 * Math.sin(TAU * 47 * t) - 500 * (t / d) ** 2, (t) => (net ? att(t, 0.0015) : cloc(t, d) ** 0.4) * (1 - (t / d) ** 3) * (0.62 + 0.38 * Math.sin(TAU * 47 * t)) * 0.5, (p) => 0.7 * Math.sin(p) + 0.3 * scie(p)), 0, 1], [bande(d, g, (t) => 2600 - 900 * (t / d), 1.4, (t) => (net ? att(t, 0.001) : cloc(t, d) ** 0.5) * (1 - t / d) * 0.6), 0, 1], ...(net ? ([[coup(105, 0.05, 120), 0, 1], [clic(2600, g + 1, 0.012), 0, 1], [bande(0.3, g + 2, () => 3800, 0.8, (t) => expo(t, 0.09) * 0.5), 0.01, 1]] as Array<[Float32Array, number, number]>) : [])], net ? 0.0004 : 0.003, 0.12);
const trot = (g: number, f: number) => pile(0.16, [[coup(f, 0.016, 90), 0, 0.9], [clic(1500, g, 0.007), 0, 0.6], [osc(0.05, (t) => 1500 + 5000 * t, (t) => cloc(t, 0.05) * 0.1), 0.02, 1]], 0.001, 0.04);
/** Un tas de feuilles sèches traversé en courant. */
const feuilles = (g: number, d: number) => { const b = buf(d), r = rng(g); for (let k = 0; k < Math.round(d * 48); k++) { const a = r() * d * 0.85; ajouter(b, bande(0.03 + 0.03 * r(), g + k, () => 2600 + 4200 * r(), 1.5, (t) => expo(t, 0.012)), a, 0.5 * cloc(a + 0.06, d) * (0.3 + 0.7 * r())); } return fondu(b, 0.004, 0.12); };
/** Deux jappements de petit chien (synthèse vocale grossière, aucun échantillon). */
const aboie = () => { const wf = (f: number) => pile(0.2, [[osc(0.15, (t) => f * (1 + 0.7 * cloc(t, 0.11)), (t) => att(t, 0.006) * expo(t, 0.05), (p) => 0.6 * scie(p) + 0.4 * Math.sin(2 * p)), 0, 0.8], [bande(0.12, 471020, () => 1400, 1.2, (t) => att(t, 0.004) * expo(t, 0.035)), 0, 0.8]], 0.002, 0.04); return fondu(salle(pile(0.62, [[wf(470), 0, 1], [wf(520), 0.25, 0.9]]), 0.12, 0.76, 0.1), 0.001, 0.1); };
const oh = () => { const b = buf(0.9); [262, 330, 415].forEach((f, k) => ajouter(b, chant((t) => f * (1 + 0.22 * cloc(t, 0.5)), 0.55, "oh", { amp: (t) => cloc(t, 0.55) ** 0.7, souffle: 0.3, vib: 0.004 }), 0.02 * k, 0.36)); return fondu(salle(b, 0.18, 0.78, 0.1), 0.01, 0.2); };
/** Les bras en moulinet : trois tours d'air. */
const moulin = () => { const b = buf(0.95); for (let k = 0; k < 3; k++) ajouter(b, bande(0.28, 471030 + k, (t) => 500 + 1500 * cloc(t, 0.28), 1.1, (t) => cloc(t, 0.28) ** 1.5 * 0.7), k * 0.29, 1 - 0.15 * k); return fondu(b, 0.01, 0.1); };
/** Les lacets se dressent comme des oreilles : deux petits ressorts. */
const oreilles = () => pile(0.5, [[osc(0.3, (t) => 520 + 900 * Math.min(1, t / 0.05) + 70 * Math.sin(TAU * 21 * t) * expo(t, 0.1), (t) => att(t, 0.003) * expo(t, 0.07)), 0, 0.7], [osc(0.3, (t) => 660 + 1050 * Math.min(1, t / 0.05) + 80 * Math.sin(TAU * 23 * t) * expo(t, 0.1), (t) => att(t, 0.003) * expo(t, 0.07)), 0.09, 0.7]], 0.001, 0.1);
const epaules = () => pile(0.45, [[pizz(62, 0.3, 1), 0, 0.8], [pizz(57, 0.3, 1), 0.13, 0.7]], 0.001, 0.12);

// ------------------------------------------------------------------ La chambre
const renifle = (n: number, g: number) => { const b = buf(0.16 * n + 0.15); for (let k = 0; k < n; k++) ajouter(b, bande(0.13, g + k, (t) => 1500 + 6000 * t, 1.1, (t) => (t / 0.13) ** 0.8 * (1 - t / 0.13) ** 0.3 * 0.8), k * 0.16, 0.75 + 0.1 * k); return fondu(b, 0.004, 0.04); };
/** Oh là là : petite trompette bouchée qui retombe, sans un mot. */
const beurk = () => pile(0.75, [[osc(0.5, (t) => 330 - 190 * t + 14 * Math.sin(TAU * 13 * t), (t) => att(t, 0.02) * cloc(t, 0.5) ** 0.5 * 0.34, (p) => 0.5 * scie(p) + 0.5 * Math.sin(p)), 0, 1], [goutteB(300), 0.48, 0.3]], 0.004, 0.15);
const valise = () => { const b = buf(0.95), r = rng(471050); ajouter(b, bande(0.85, 471051, () => 520, 0.8, (t) => cloc(t, 0.85) ** 0.6 * 0.5), 0); for (let k = 0; k < 12; k++) ajouter(b, clic(900 + 500 * r(), 471052 + k, 0.007), 0.03 + k * 0.07, 0.5 * r() + 0.2); return fondu(b, 0.02, 0.15); };
const etoile = () => pile(1.0, [[cloche(2637, 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.15, brillance: 12000 }), 0, 0.6], [cloche(3951, 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.1 }), 0.07, 0.4]], 0.001, 0.3);
/** Sonnette de vélo : « dring » (le marteau qui roule sous la cloche). */
const sonnette = () => { const b = buf(1.1); for (let k = 0; k < 11; k++) ajouter(b, cloche(k % 2 ? 2349 : 2093, 0.6, METAL, 0.13, { frappe: 0.5, brillance: 12000 }), k * 0.034, 0.34 * (1 - 0.04 * k)); return fondu(salle(b, 0.12, 0.78, 0.1), 0.001, 0.3); };
const orteil = () => pile(0.6, [[osc(0.07, (t) => 380 + 5200 * t, (t) => cloc(t, 0.07) * 0.9), 0, 1], [osc(0.06, () => 1250, (t) => cloc(t, 0.06) * 0.35), 0.17, 1], [osc(0.06, () => 1480, (t) => cloc(t, 0.06) * 0.35), 0.28, 1], [osc(0.06, () => 1250, (t) => cloc(t, 0.06) * 0.3), 0.39, 1]], 0.001, 0.06);

// ------------------------------------------------------------------ La cordonnerie
/** Un seul coup : tête d'acier, clou, enclume qui chante, bois dessous. */
const marteau = () => pile(1.3, [[clic(4200, 471100, 0.009), 0, 1], [coup(130, 0.05, 130), 0, 1], [cloche(1174, 1.1, METAL, 0.24, { frappe: 0.9, brillance: 13000 }), 0, 0.75], [cloche(1762, 0.8, METAL, 0.15), 0.002, 0.3], [cloche(240, 0.3, BOIS, 0.05, { frappe: 0.6 }), 0, 0.5]], 0.0005, 0.35);
/** Toute la boutique sursaute : une averse de semelles. */
const sursaut = () => { const b = buf(0.6), r = rng(471110); for (let k = 0; k < 26; k++) { const a = 0.02 + 0.34 * r() ** 1.4; ajouter(b, coup(160 + 260 * r(), 0.014, 90), a, 0.45 * (0.4 + 0.6 * r())); ajouter(b, clic(1200 + 1600 * r(), 471111 + k, 0.005), a, 0.4 * r()); } return fondu(b, 0.001, 0.12); };
const tape = (g: number, f: number) => pile(0.14, [[coup(f, 0.014, 70), 0, 0.8], [clic(1300, g, 0.006), 0, 0.6]], 0.001, 0.04);
const clochette = () => { const b = buf(1.3); [0, 0.11, 0.25, 0.44].forEach((a, k) => ajouter(b, cloche(k % 2 ? 1976 : 2349, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4, brillance: 11000 }), a, 0.55 * 0.78 ** k)); return fondu(salle(b, 0.2, 0.82, 0.2), 0.001, 0.25); };
/** Le film : des pas de lumière, deux petites notes par foulée, de plus en plus haut. */
const pasOr = (n: number) => { const G = [[69, 74], [71, 76], [74, 78], [76, 81]][n], b = buf(0.9); G.forEach((m, k) => { ajouter(b, cloche(mf(m), 0.7, PARTIELS_CHAUDE, 0.17, { frappe: 0.15, brillance: 9000 }), k * 0.115, 0.5); ajouter(b, coup(300, 0.008, 80), k * 0.115, 0.2); }); return fondu(salle(b, 0.28, 0.84, 0.25), 0.001, 0.25); };

// ------------------------------------------------------------------ Devant la boutique, le quartier
const saut = () => pile(0.5, [[bande(0.36, 471200, (t) => 600 + 4200 * t, 0.9, (t) => cloc(t, 0.36) * 0.6), 0, 1], [osc(0.32, (t) => 330 + 1100 * t, (t) => cloc(t, 0.32) * 0.16), 0, 1]], 0.006, 0.1);
const reception = () => pile(0.35, [[coup(92, 0.05, 80), 0, 1], [bande(0.1, 471210, () => 1300, 0.8, (t) => expo(t, 0.025) * 0.6), 0, 1]], 0.001, 0.08);
const crayon = () => { const b = buf(0.5); for (let k = 0; k < 4; k++) ajouter(b, bande(0.09, 471220 + k, (t) => 3600 + (k % 2 ? -1 : 1) * 9000 * t, 1.4, (t) => cloc(t, 0.09) * 0.7), k * 0.1, 1); return fondu(b, 0.003, 0.06); };
/** Elles démarrent sans elle : gomme qui patine sur place, puis file. */
const demarre = () => pile(0.95, [[crisse(471230, 1250, 0.42, true), 0, 0.8], [trot(471240, 210), 0.3, 0.6], [trot(471241, 240), 0.41, 0.6], [trot(471242, 210), 0.51, 0.6], [trot(471243, 250), 0.6, 0.6], [bande(0.6, 471244, (t) => 700 + 2600 * t, 0.8, (t) => cloc(t, 0.6) * 0.5), 0.2, 1]], 0.0008, 0.12);
/** La marquise du cinéma : ampoules qui grésillent, petit accord de foire. */
const marquise = () => { const b = buf(1.1); ajouter(b, osc(0.9, () => 100, (t) => cloc(t, 0.9) * 0.1, scie), 0); [60, 64, 67, 72].forEach((m, k) => ajouter(b, cloche(mf(m + 12), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 0.03 * k, 0.28)); return fondu(b, 0.004, 0.25); };
const goutte = () => { const b = buf(0.9), r = rng(471250); for (let k = 0; k < 9; k++) ajouter(b, goutteB(500 + 700 * r()), 0.03 + k * 0.085, 0.35 * (0.5 + 0.5 * r())); ajouter(b, bande(0.8, 471251, () => 2600, 0.7, (t) => cloc(t, 0.8) * 0.16), 0); return fondu(b, 0.004, 0.12); };
const fleur = () => pile(0.8, [[pizz(76, 0.35, 1), 0, 0.6], [pizz(81, 0.35, 1), 0.1, 0.6], [cloche(mf(88), 0.6, PARTIELS_CHAUDE, 0.15, { frappe: 0.1 }), 0.2, 0.35]], 0.001, 0.2);
const accelere = () => pile(0.9, [[crisse(471260, 1450, 0.24, true), 0, 0.6], [bande(0.75, 471261, (t) => 600 + 4600 * (t / 0.75) ** 1.4, 0.9, (t) => cloc(t, 0.75) ** 0.7 * 0.7), 0.05, 1]], 0.0008, 0.15);

// ------------------------------------------------------------------ L'arbre, la grille
const pointe = (m: number) => pile(0.3, [[pizz(m, 0.22, 1), 0, 0.7], [coup(260, 0.01, 60), 0, 0.3]], 0.001, 0.08);
const frein = () => pile(0.55, [[crisse(471300, 1700, 0.16, true), 0, 0.8], [coup(120, 0.04, 60), 0.15, 0.9]], 0.0006, 0.12);
/** La cloche de l'école, loin : bronze doux. */
const clocheE = () => { const b = buf(2.0); [0, 0.55].forEach((a, k) => ajouter(b, cloche(784, 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.25, brillance: 7000 }), a, 0.6 - 0.15 * k)); return fondu(salle(b, 0.3, 0.85, 0.3), 0.001, 0.5); };
const herbe = () => pile(0.5, [[bande(0.4, 471310, (t) => 3400 + 1500 * Math.sin(TAU * 5 * t), 1.1, (t) => cloc(t, 0.4) * 0.5 * (0.65 + 0.35 * Math.sin(TAU * 27 * t))), 0, 1]], 0.01, 0.1);
/** Une clé dans une serrure bien huilée : les goupilles, puis le tour. */
const cle = (n: number) => (n === 0 ? pile(0.45, [[clic(3800, 471320, 0.004), 0, 0.7], [clic(3300, 471321, 0.004), 0.035, 0.6], [clic(2900, 471322, 0.005), 0.07, 0.7], [cloche(1560, 0.25, METAL, 0.04), 0.07, 0.25], [coup(190, 0.022, 50), 0.07, 0.6]], 0.0006, 0.12) : pile(0.9, [[clic(2400, 471323, 0.008), 0, 1], [coup(150, 0.045, 70), 0, 1], [cloche(880, 0.7, METAL, 0.12, { frappe: 0.4 }), 0.0, 0.3], [cloche(mf(81), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.1 }), 0.05, 0.3]], 0.0006, 0.3));
const balance = () => pile(0.8, [[osc(0.6, (t) => 520 + 120 * Math.sin(TAU * 1.6 * t), (t) => cloc(t, 0.6) * 0.1, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(220, 0.3, BOIS, 0.04, { frappe: 0.3 }), 0.45, 0.4]], 0.02, 0.15);
const main = () => pile(0.4, [[bande(0.3, 471330, (t) => 1100 + 1500 * t, 1.0, (t) => cloc(t, 0.3) * 0.5), 0, 1], [coup(150, 0.02, 50), 0, 0.5]], 0.004, 0.08);
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1700, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
/** Rires d'enfants, loin : des « a » hachés, sans un mot. */
const joie = (g: number) => { const b = buf(1.4), r = rng(g); for (let v = 0; v < 2; v++) { const f = [470, 560][v]; for (let k = 0; k < 6; k++) { const a = 0.05 + v * 0.12 + k * 0.15 + 0.02 * r(), d = 0.1; ajouter(b, chant((t) => f * (1.14 - 0.03 * k) * (1 + 0.12 * cloc(t, d)), d, "ah", { amp: (t) => cloc(t, d) ** 0.7, souffle: 0.4, vib: 0 }), a, 0.4 * (1 - 0.08 * k)); } } return fondu(salle(b, 0.3, 0.82, 0.2), 0.004, 0.2); };

// ------------------------------------------------------------------ L'EFFET : tous les matins
const montee = () => fondu(riser(1.0), 0.02, 0.01);
/** Une saison passe : feuilles, neige feutrée, pétales, averse. */
const saison = (n: number) => [() => pile(0.9, [[feuilles(471400, 0.7), 0, 0.8], [bande(0.7, 471401, (t) => 700 + 1500 * cloc(t, 0.7), 0.8, (t) => cloc(t, 0.7) * 0.5), 0, 1]], 0.01, 0.2), () => pile(1.0, [[bande(0.8, 471410, (t) => 5200 - 2500 * t, 0.7, (t) => cloc(t, 0.8) * 0.32), 0, 1], [cloche(mf(90), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.05 }), 0.05, 0.35], [cloche(mf(95), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.05 }), 0.2, 0.25]], 0.02, 0.3), () => pile(0.9, [[osc(0.12, (t) => 2900 + 1500 * Math.sin(TAU * 14 * t), (t) => cloc(t, 0.12) * 0.25), 0.05, 1], [osc(0.12, (t) => 3300 + 1500 * Math.sin(TAU * 14 * t), (t) => cloc(t, 0.12) * 0.22), 0.24, 1], [bande(0.7, 471420, (t) => 1400 + 1800 * t, 0.9, (t) => cloc(t, 0.7) * 0.35), 0, 1]], 0.01, 0.2), () => { const b = buf(1.0), r = rng(471430); for (let k = 0; k < 60; k++) ajouter(b, bande(0.02, 471431 + k, () => 2400 + 3800 * r(), 1.5, (t) => expo(t, 0.005)), 0.85 * r(), 0.5 * r()); ajouter(b, bande(0.9, 471499, () => 2300, 0.6, (t) => cloc(t, 0.9) * 0.35), 0); return fondu(b, 0.03, 0.25); }][n]();
/** Une paire d'empreintes s'allume : une note pentatonique, qui monte autour de l'arbre. */
const or = (n: number) => { const m = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 90][n]; return fondu(salle(pile(0.9, [[cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.12, brillance: 9000 }), 0, 0.6], [cloche(mf(m + 12), 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.05 }), 0.05, 0.25]]), 0.3, 0.85, 0.3), 0.001, 0.35); };
const assise = () => pile(1.6, [[nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 1.4, { att: 0.08, rel: 0.7, coupe: 3000, vol: 0.6 }), 0, 0.9], [cloche(mf(74), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), 0, 0.4], [cloche(170, 0.2, BOIS, 0.03, { frappe: 0.4 }), 0, 0.3]], 0.004, 0.5);
const soupir = () => pile(0.8, [[bande(0.7, 471510, (t) => 1500 - 900 * t, 0.7, (t) => cloc(t, 0.7) ** 1.2 * 0.5), 0, 1]], 0.03, 0.25);
const file = () => { const b = buf(1.1); for (let k = 0; k < 7; k++) ajouter(b, pas(k % 2 ? 150 : 170, 471520 + 2 * k), 0.02 + k * 0.125, 0.9 * 0.86 ** k); ajouter(b, bande(0.6, 471540, (t) => 700 + 1900 * t, 0.9, (t) => cloc(t, 0.6) * 0.4), 0); return fondu(b, 0.003, 0.2); };

// ------------------------------------------------------------------ Le téléphone, aujourd'hui
const vibre = () => pile(0.75, [[osc(0.26, () => 160, (t) => cloc(t, 0.26) ** 0.4 * 0.3, scie), 0, 1], [osc(0.26, () => 160, (t) => cloc(t, 0.26) ** 0.4 * 0.3, scie), 0.36, 1], [bande(0.6, 471600, () => 420, 1.5, (t) => (t < 0.26 || t > 0.36 ? 0.25 : 0)), 0, 1]], 0.004, 0.06);
const decroche = () => pile(0.5, [[cloche(880, 0.25, PARTIELS_CHAUDE, 0.07, { frappe: 0.1 }), 0, 0.5], [cloche(1318, 0.35, PARTIELS_CHAUDE, 0.09, { frappe: 0.1 }), 0.1, 0.5]], 0.001, 0.12);
const tourne = (n: number) => pile(0.5, [[crisse(471610 + 10 * n, n ? 900 : 760, 0.17, false), 0, 0.6], [coup(n ? 170 : 150, 0.03, 60), 0.17, 0.9], [clic(1600, 471630 + n, 0.007), 0.17, 0.6]], 0.002, 0.12);
const grille = () => pile(0.9, [[osc(0.6, (t) => 420 + 160 * Math.sin(5 * t) + 90 * t, (t) => cloc(t, 0.6) * 0.16, (ph) => ((ph / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(540, 0.5, METAL, 0.1, { frappe: 0.6 }), 0.5, 0.5]], 0.02, 0.2);
const bancB = () => pile(0.5, [[cloche(190, 0.24, BOIS, 0.04, { frappe: 0.6 }), 0, 0.8], [coup(110, 0.035, 50), 0, 0.7], [bande(0.2, 471640, () => 1300, 0.8, (t) => cloc(t, 0.2) * 0.3), 0, 1]], 0.002, 0.12);
const question = () => { const b = buf(1.6); [66, 71, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * v), a + j * 0.09); } }
function rueB() { const v = vent(8, 471700, 520), m = murmure(8, 471701, 10), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + (m[i] ?? 0) * 0.22; oiseaux(out, 471702, 8, 0.12); return out; }
/** La boutique : la lampe ronronne, les chaussures dépareillées battent doucement du pied. */
function atelierB() { const v = vent(8, 471750, 260), out = new Float32Array(v.length), r = rng(471751); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.22 + 0.03 * Math.sin(TAU * 100 * t) + 0.012 * Math.sin(TAU * 200 * t); } for (let k = 0; k < 32; k++) dansBoucle(out, tape(471760 + k, 170 + 180 * r()), k * 0.25 + 0.02 * r(), 0.2 + 0.16 * r()); return out; }
function courB() { const v = vent(8, 471800, 480), m = murmure(8, 471801, 16), out = new Float32Array(v.length), r = rng(471802); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.34; for (let k = 0; k < 6; k++) dansBoucle(out, joie(471810 + k), 7.9 * r(), 0.12 + 0.08 * r()); oiseaux(out, 471820, 5, 0.09); return out; }
/** Sous le platane : les feuilles respirent. */
function arbreB() { const v = vent(8, 471850, 1500), out = new Float32Array(v.length), r = rng(471851); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.38 + 0.14 * Math.sin((TAU * t) / 4)); } for (let k = 0; k < 60; k++) dansBoucle(out, bande(0.04, 471860 + k, () => 3000 + 3000 * r(), 1.4, (t) => cloc(t, 0.04)), 7.9 * r(), 0.1 * r()); oiseaux(out, 471852, 4, 0.08); return passeBas(out, () => 7000); }
function pluieB() { const v = vent(8, 471900, 2600), out = new Float32Array(v.length), r = rng(471901); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.62; for (let k = 0; k < 150; k++) dansBoucle(out, bande(0.02, 471902 + k, () => 2200 + 4200 * r(), 1.6, (t) => expo(t, 0.005)), 7.95 * r(), 0.3 * r()); return passeBas(out, () => 6800); }

export function genererCordonnerie(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("rue", rueB()); w("atelier", atelierB()); w("cour", courB()); w("arbre", arbreB()); w("pluie", pluieB());
  w("crisse", crisse(471000, 1350, 0.46, true)); w("crisse-2", crisse(471005, 1100, 0.34, false)); w("derape", crisse(471010, 1500, 0.5, true)); for (let n = 0; n < 4; n++) w(`trot-${n + 1}`, trot(471012 + n, [205, 235, 215, 250][n]));
  w("feuilles", feuilles(471015, 0.9)); w("aboie", aboie()); w("oh", oh()); w("moulin", moulin()); w("oreilles", oreilles()); w("epaules", epaules());
  w("bouffee", renifle(2, 471040)); w("beurk", beurk()); w("valise", valise()); w("etoile", etoile()); w("sonnette", sonnette()); w("orteil", orteil());
  w("marteau", marteau()); w("sursaut", sursaut()); w("tape-1", tape(471120, 210)); w("tape-2", tape(471122, 260)); w("renifle", renifle(3, 471130)); w("clochette", clochette()); for (let n = 0; n < 4; n++) w(`pas-or-${n + 1}`, pasOr(n));
  w("saut", saut()); w("reception", reception()); w("crayon", crayon()); w("demarre", demarre()); w("marquise", marquise()); w("goutte", goutte()); w("fleur", fleur()); w("accelere", accelere());
  w("pointe-1", pointe(64)); w("pointe-2", pointe(67)); w("frein", frein()); w("cloche", clocheE()); w("herbe", herbe()); w("cle-1", cle(0)); w("cle-2", cle(1)); w("balance", balance()); w("main", main()); w("pas-1", pas(150, 471340)); w("pas-2", pas(172, 471342)); w("joie", joie(471350));
  w("montee", montee()); for (let n = 0; n < 4; n++) w(`saison-${n + 1}`, saison(n)); for (let n = 0; n < 12; n++) w(`or-${n + 1}`, or(n)); w("assise", assise()); w("soupir", soupir()); w("file", file());
  w("vibre", vibre()); w("decroche", decroche()); w("tourne-1", tourne(0)); w("tourne-2", tourne(1)); w("grille", grille()); w("banc", bancB()); w("question", question());
}
