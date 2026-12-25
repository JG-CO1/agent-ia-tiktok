/**
 * Bruitages du Short « Règle n°35 » (regle-gant, monde gant) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   la laine : claque (image 0), laine, serre, enfile, gigote, renifle, tremble, trotte-1..3, nappe-1..3 ; la neige : crisse, glisse, freine, poudre, neige-1..3, bonnet ;
 *   la ville : toc, rambarde, poteau, poche, chapeau, cintre, panneau, cloche, grille, large ; la maison : portail, porte, radio, tissu, chaise, lunettes, main, coeur ; les souvenirs : baton, eau, declic, velo ;
 *   l'effet : eteint, montee, allume, orgue, bouscule, lache, fige, chute, pose ; après : court, croc, sucre ; le soir : lueur, bouton, vibre, question, foule.
 *   Boucles (8 s) : parc, rue, cuisine, foire, fete.
 * Générés par `npx tsx scripts/gen-sfx-gant.ts` dans video/public/sfx/gant/ (crête ≈ −3 dBFS).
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
const souffle = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);
const orgueF = (p: number) => 0.6 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.18 * Math.sin(3 * p) + 0.1 * Math.sin(4 * p);

// ------------------------------------------------------------------ La laine et la neige
/** Grains de neige écrasés : beaucoup de petits clics serrés. */
const grains = (d: number, n: number, g: number, f0: number, f1: number, v = 0.7) => { const b = buf(d), r = rng(g); for (let k = 0; k < n; k++) { const a = (d - 0.03) * (k / n) + 0.012 * r(); ajouter(b, bruit(0.02, g + 7 * k, () => f0 + (f1 - f0) * r(), (t) => expo(t, 0.0045)), a, v * (0.5 + 0.5 * r()) * (0.4 + 0.6 * cloc(a + 0.02, d))); } return b; };
/** Image 0 : la laine mouillée claque sur la main, la neige crisse d'un coup. Attaque franche. */
const claque = () => pile(0.9, [[clic(1900, 475001, 0.011), 0, 1], [coup(150, 0.045, 130), 0, 1], [bande(0.16, 475002, (t) => 1300 - 4200 * t, 0.8, (t) => expo(t, 0.05)), 0, 1], [grains(0.5, 46, 475010, 900, 3600), 0.05, 0.8], [souffle(0.55, 475003, 500, 2600, 0.5), 0.1, 0.9]], 0.0003, 0.25);
const laine = () => pile(0.42, [[bande(0.36, 475020, (t) => 620 + 900 * t, 1.6, (t) => cloc(t, 0.36) * (0.55 + 0.45 * Math.sin(TAU * 31 * t)) * 0.8), 0, 1]], 0.01, 0.08);
const serre = () => pile(0.5, [[coup(120, 0.03, 60), 0, 0.8], [bande(0.3, 475030, (t) => 480 + 260 * t, 2.4, (t) => cloc(t, 0.3) * (0.6 + 0.4 * Math.sin(TAU * 24 * t))), 0.02, 0.8]], 0.002, 0.1);
const enfile = () => pile(0.7, [[bande(0.5, 475040, (t) => 700 + 1500 * cloc(t, 0.5), 1.1, (t) => cloc(t, 0.5) * 0.7), 0, 1], [coup(170, 0.02, 40), 0.46, 0.8], [osc(0.12, (t) => 520 + 900 * t, (t) => cloc(t, 0.12) * 0.25), 0.48, 1]], 0.006, 0.1);
const gigote = () => { const b = buf(0.6), r = rng(475050); for (let k = 0; k < 8; k++) ajouter(b, bande(0.06, 475051 + k, () => 900 + 900 * r(), 1.2, (t) => cloc(t, 0.06) * 0.8), 0.065 * k + 0.01 * r(), 0.7); return fondu(b, 0.002, 0.08); };
/** Il renifle : trois petites prises d'air, de plus en plus courtes. */
const renifle = () => { const b = buf(0.75); [[0, 0.16, 1], [0.21, 0.13, 0.85], [0.39, 0.1, 0.7], [0.53, 0.1, 0.8]].forEach(([a, d, v], k) => ajouter(b, bande(d, 475060 + k, (t) => 1500 + 1700 * (t / d), 2.2, (t) => cloc(t, d) ** 0.8 * 0.8), a, v)); return fondu(b, 0.003, 0.06); };
const tremble = () => pile(1.7, [[osc(1.6, (t) => 300 + 26 * Math.sin(TAU * 13 * t), (t) => cloc(t, 1.6) * 0.22 * (0.5 + 0.5 * Math.sin(TAU * 17 * t))), 0, 1], [bande(1.6, 475070, () => 1500, 1.4, (t) => cloc(t, 1.6) * 0.45 * (0.5 + 0.5 * Math.sin(TAU * 17 * t)) ** 2), 0, 1]], 0.05, 0.3);
const trotte = (n: number) => pile(0.1, [[coup(330 + 45 * n, 0.009, 60), 0, 0.8], [bruit(0.05, 475080 + n, () => 1500 + 300 * n, (t) => expo(t, 0.009)), 0, 0.7]], 0.0008, 0.03);
const nappeC = (n: number) => pile(0.12, [[coup(230 + 34 * n, 0.012, 50), 0, 1], [cloche(410 + 60 * n, 0.1, BOIS, 0.018, { frappe: 0.6 }), 0, 0.6], [clic(2100, 475090 + n, 0.004), 0, 0.3]], 0.0006, 0.03);
const neige = (n: number) => pile(0.26, [[grains(0.2, 17, 475100 + 40 * n, 700, 2600 + 300 * n), 0, 0.9], [coup(92 + 9 * n, 0.022, 40), 0, 0.6]], 0.001, 0.06);
const crisse = () => pile(0.55, [[grains(0.5, 40, 475200, 800, 3200), 0, 0.9], [bande(0.45, 475201, (t) => 1600 - 1500 * t, 1.1, (t) => expo(t, 0.16) * 0.6), 0, 1]], 0.0008, 0.12);
const glisse = () => pile(1.3, [[bande(1.2, 475210, (t) => 900 + 700 * Math.sin(TAU * 1.4 * t) + 500 * t, 0.8, (t) => cloc(t, 1.2) ** 0.7 * 0.7), 0, 1], [grains(1.2, 80, 475220, 900, 3800), 0, 0.6]], 0.01, 0.25);
const freine = () => pile(0.85, [[bande(0.7, 475230, (t) => 2400 - 2100 * t, 0.9, (t) => att(t, 0.01) * expo(t, 0.24) * 0.9), 0, 1], [grains(0.6, 60, 475240, 700, 3000), 0, 0.8], [coup(96, 0.04, 50), 0.5, 0.7]], 0.003, 0.15);
const poudre = () => pile(0.9, [[souffle(0.8, 475250, 2600, 1100, 0.6), 0, 1], [grains(0.8, 30, 475260, 2200, 5200, 0.35), 0.05, 1]], 0.02, 0.3);
const bonnet = () => pile(0.75, [[souffle(0.42, 475270, 500, 2900, 0.8), 0, 1], [bande(0.3, 475271, (t) => 1500 - 2000 * t, 1.4, (t) => cloc(t, 0.3) * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 15 * t))), 0.28, 1], [osc(0.24, (t) => 320 + 900 * t, (t) => cloc(t, 0.24) * 0.2), 0, 1]], 0.004, 0.15);

// ------------------------------------------------------------------ La ville
const toc = () => pile(0.34, [[cloche(196, 0.3, BOIS, 0.045, { frappe: 0.9 }), 0, 0.9], [coup(150, 0.022, 60), 0, 0.8], [clic(1600, 475300, 0.006), 0, 0.5]], 0.0006, 0.08);
const rambarde = () => fondu(salle(pile(0.7, [[cloche(660, 0.6, METAL, 0.12, { frappe: 0.8 }), 0, 0.8], [clic(3200, 475310, 0.004), 0, 0.5]]), 0.18, 0.8, 0.2), 0.0005, 0.2);
const poteau = () => fondu(salle(pile(0.9, [[cloche(330, 0.8, METAL, 0.2, { frappe: 0.6 }), 0, 0.8], [coup(130, 0.03, 40), 0, 0.5]]), 0.3, 0.86, 0.3), 0.0006, 0.3);
const poche = () => pile(0.55, [[souffle(0.24, 475320, 500, 1500, 0.6), 0, 1], [coup(135, 0.03, 70), 0.2, 1], [bande(0.2, 475321, (t) => 900 - 1200 * t, 1, (t) => cloc(t, 0.2) * 0.6), 0.2, 1], [osc(0.1, (t) => 380 + 1200 * t, (t) => cloc(t, 0.1) * 0.3), 0.26, 1]], 0.004, 0.08);
const chapeau = () => pile(0.5, [[souffle(0.3, 475330, 700, 1900, 0.5), 0, 1], [pizz(74, 0.35, 1), 0.12, 0.5]], 0.006, 0.12);
const cintre = () => { const b = buf(0.8), r = rng(475340); for (let k = 0; k < 6; k++) ajouter(b, cloche(980 + 420 * r(), 0.3, METAL, 0.06, { frappe: 0.7 }), 0.07 * k + 0.02 * r(), 0.6 * (1 - k / 8)); ajouter(b, bande(0.3, 475341, () => 1000, 1, (t) => cloc(t, 0.3) * 0.5), 0); return fondu(b, 0.001, 0.2); };
const panneau = () => pile(0.9, [[osc(0.42, (t) => 300 + 260 * t + 34 * Math.sin(TAU * 12 * t), (t) => cloc(t, 0.42) * 0.16, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(470, 0.5, METAL, 0.09, { frappe: 0.6 }), 0.42, 0.6], [coup(130, 0.04, 60), 0.42, 0.8]], 0.005, 0.2);
const clocheE = () => fondu(salle(pile(2.6, [[cloche(mf(69), 2.4, PARTIELS_BRONZE, 0.7, { frappe: 0.3, battement: 2, brillance: 5200 }), 0, 0.8]]), 0.5, 0.9, 0.7), 0.001, 0.9);
const grille = () => { const b = buf(0.6); for (let k = 0; k < 5; k++) ajouter(b, cloche(720 - 30 * k, 0.24, METAL, 0.045, { frappe: 0.8 }), 0.05 * k, 0.6 * (1 - k / 7)); return fondu(b, 0.0006, 0.15); };
const large = () => pile(1.9, [[souffle(1.8, 475350, 260, 900, 0.8), 0, 1], [souffle(1.4, 475351, 1500, 3400, 0.22), 0.2, 1]], 0.05, 0.5);

// ------------------------------------------------------------------ La maison
const portail = () => pile(0.8, [[osc(0.6, (t) => 420 + 190 * t + 46 * Math.sin(TAU * 10 * t), (t) => cloc(t, 0.6) * 0.18, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(300, 0.3, BOIS, 0.05, { frappe: 0.8 }), 0.58, 0.8]], 0.006, 0.12);
const porte = () => pile(0.75, [[clic(1500, 475400, 0.008), 0, 0.7], [osc(0.34, (t) => 210 + 60 * t + 20 * Math.sin(TAU * 14 * t), (t) => cloc(t, 0.34) * 0.16, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0.05, 1], [coup(96, 0.055, 60), 0.42, 1], [clic(900, 475401, 0.012), 0.42, 0.6]], 0.001, 0.12);
/** La radio s'éteint : grésillement qui tombe, puis le bouton. */
const radio = () => pile(0.6, [[clic(2100, 475410, 0.006), 0, 1], [coup(260, 0.012, 60), 0, 0.6], [bande(0.34, 475411, (t) => 2400 - 5200 * t, 1.2, (t) => expo(t, 0.09) * 0.6), 0, 1], [osc(0.3, (t) => 700 - 1700 * t, (t) => expo(t, 0.09) * 0.25), 0, 1]], 0.0008, 0.1);
const tissu = () => pile(0.4, [[bande(0.34, 475420, (t) => 1500 + 900 * cloc(t, 0.34), 0.9, (t) => cloc(t, 0.34) * 0.6), 0, 1]], 0.01, 0.08);
const chaise = () => pile(0.5, [[osc(0.22, (t) => 330 + 120 * Math.sin(TAU * 21 * t), (t) => cloc(t, 0.22) * 0.18), 0, 1], [cloche(210, 0.26, BOIS, 0.04, { frappe: 0.7 }), 0.18, 0.8]], 0.003, 0.1);
const lunettes = () => pile(0.4, [[clic(3600, 475430, 0.004), 0, 0.7], [cloche(1900, 0.16, METAL, 0.03, { frappe: 0.5 }), 0, 0.35], [clic(3000, 475431, 0.004), 0.16, 0.8], [cloche(240, 0.12, BOIS, 0.02, { frappe: 0.5 }), 0.17, 0.5]], 0.0006, 0.08);
/** Deux mains qui se touchent : presque rien, tiède. */
const main = () => pile(0.45, [[coup(118, 0.032, 26), 0, 0.8], [bande(0.24, 475440, (t) => 900 - 1000 * t, 0.9, (t) => cloc(t, 0.24) * 0.4), 0, 1]], 0.004, 0.12);
const coeur = () => pile(0.9, [[coup(62, 0.055, 24), 0, 1], [coup(54, 0.07, 20), 0.27, 0.8]], 0.004, 0.2);

// ------------------------------------------------------------------ Les souvenirs
const baton = () => pile(0.75, [[souffle(0.32, 475500, 700, 2100, 0.7), 0, 1], [cloche(410, 0.22, BOIS, 0.035, { frappe: 0.9 }), 0.3, 0.8], [osc(0.16, (t) => 620 + 1500 * t, (t) => cloc(t, 0.16) * 0.2), 0.34, 1]], 0.004, 0.1);
const eau = () => { const b = buf(1.1), r = rng(475510); ajouter(b, bande(0.6, 475511, (t) => 700 + 1500 * cloc(t, 0.6), 0.8, (t) => cloc(t, 0.6) * 0.45), 0); for (let k = 0; k < 13; k++) { const f = 600 + 900 * r(); ajouter(b, osc(0.06, (t) => f + 7000 * t, (t) => cloc(t, 0.06) * 0.4), 0.05 + 0.9 * r(), 0.8); } return fondu(b, 0.01, 0.2); };
const declic = () => pile(0.5, [[clic(2700, 475520, 0.005), 0, 1], [cloche(1300, 0.1, METAL, 0.015, { frappe: 0.8 }), 0, 0.5], [clic(2000, 475521, 0.007), 0.075, 0.8], [bande(0.3, 475522, (t) => 3600 + 3000 * t, 1.4, (t) => expo(t, 0.1) * 0.3), 0.02, 1]], 0.0004, 0.12);
const velo = () => fondu(salle(pile(0.9, [[cloche(2100, 0.7, METAL, 0.16, { frappe: 0.6 }), 0, 0.7], [cloche(2100, 0.7, METAL, 0.16, { frappe: 0.6 }), 0.13, 0.6]]), 0.2, 0.82, 0.2), 0.0006, 0.3);

// ------------------------------------------------------------------ L'effet
/** La cuisine s'éteint : le bourdon de la lampe descend et se tait. */
const eteint = () => pile(0.7, [[osc(0.6, (t) => 190 - 230 * t, (t) => expo(t, 0.22) * 0.6, orgueF), 0, 1], [clic(1300, 475600, 0.01), 0, 0.6], [souffle(0.5, 475601, 1200, 200, 0.4), 0, 1]], 0.001, 0.15);
const montee = () => fondu(riser(1.1), 0.02, 0.01);
/** Les lampions s'allument tous ensemble : un grand accord chaud et des étincelles qui montent. */
const allume = () => { const b = buf(2.6), r = rng(475610); ajouter(b, coup(82, 0.09, 60), 0, 0.9); ajouter(b, nappe([mf(48), mf(55), mf(60), mf(64), mf(67), mf(72)], 2.5, { att: 0.12, rel: 1.4, coupe: 3200, vol: 0.6 }), 0, 0.8); for (let k = 0; k < 22; k++) ajouter(b, cloche(mf([72, 76, 79, 84, 88, 91][Math.floor(r() * 6)]), 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0.03 + 0.05 * k, 0.17); return fondu(salle(b, 0.25, 0.86, 0.4), 0.001, 0.7); };
/** L'orgue du manège : une ritournelle inventée, à trois temps, qui ralentit et s'arrête (« une seconde »). */
const orgue = () => { const b = buf(3.6), S = [0, 7, 4, 2, 9, 7, 5, 4, 12, 9, 7, 2, 4, 5, 2, 0]; let a = 0; S.forEach((n, k) => { const len = 0.15 + 0.012 * Math.max(0, k - 9) ** 1.9, bas = Math.max(0, k - 11) * 0.45; ajouter(b, osc(len * 1.15, (t) => mf(72 + n - bas - (k > 12 ? 5 * t : 0)) * (1 + 0.004 * Math.sin(TAU * 6 * t)), (t) => cloc(t, len * 1.15) ** 0.4 * 0.26, orgueF), a, 1); if (k % 3 === 0) ajouter(b, osc(len * 1.3, () => mf(48 + (k % 2 ? 7 : 0) - bas), (t) => cloc(t, len * 1.3) ** 0.5 * 0.3, orgueF), a, 1); a += len; }); return fondu(salle(b, 0.3, 0.84, 0.3), 0.01, 0.4); };
const bouscule = () => pile(0.5, [[coup(88, 0.06, 80), 0, 1], [bande(0.22, 475620, (t) => 900 - 2200 * t, 0.9, (t) => expo(t, 0.06)), 0, 0.9], [tissu(), 0.03, 0.6]], 0.0008, 0.12);
/** Les deux mains se lâchent : la laine glisse, un tout petit « tic ». */
const lache = () => pile(0.6, [[bande(0.3, 475630, (t) => 900 + 2600 * t, 1.6, (t) => cloc(t, 0.3) * 0.8), 0, 1], [cloche(1560, 0.4, PARTIELS_CHAUDE, 0.1, { frappe: 0.6 }), 0.26, 0.6]], 0.004, 0.2);
/** Le temps s'arrête : tout s'étire vers le grave. */
const fige = () => pile(1.4, [[osc(1.3, (t) => 420 * Math.exp(-1.9 * t), (t) => cloc(t, 1.3) ** 0.7 * 0.32, orgueF), 0, 1], [bande(1.2, 475640, (t) => 2600 * Math.exp(-2.1 * t) + 120, 0.9, (t) => expo(t, 0.5) * 0.5), 0, 1]], 0.01, 0.3);
const chute = () => pile(1.0, [[osc(0.9, (t) => 900 - 420 * t + 12 * Math.sin(TAU * 7 * t), (t) => cloc(t, 0.9) * 0.16), 0, 1], [bande(0.9, 475650, (t) => 700 + 900 * t, 1.1, (t) => cloc(t, 0.9) * 0.26 * (0.6 + 0.4 * Math.sin(TAU * 6 * t))), 0, 1]], 0.05, 0.1);
/** Le gant touche la neige : minuscule, tout seul dans le silence. */
const pose = () => fondu(salle(pile(0.6, [[coup(104, 0.045, 40), 0, 1], [grains(0.35, 26, 475660, 900, 3000), 0, 0.8]]), 0.42, 0.88, 0.5), 0.0008, 0.3);

// ------------------------------------------------------------------ Après
const court = (n: number) => pile(0.2, [[grains(0.14, 12, 475700 + 30 * n, 900, 3000), 0, 0.8], [coup(128 + 16 * n, 0.018, 50), 0, 0.8]], 0.001, 0.05);
const croc = () => { const b = buf(0.5), r = rng(475720); for (let k = 0; k < 15; k++) ajouter(b, clic(1500 + 2200 * r(), 475721 + k, 0.005), 0.016 * k + 0.012 * r(), 0.8 * (1 - k / 18)); ajouter(b, coup(210, 0.02, 40), 0, 0.5); return fondu(b, 0.0006, 0.1); };
const sucre = () => pile(0.6, [[grains(0.55, 34, 475740, 3600, 7200, 0.5), 0, 1]], 0.004, 0.15);
const lueur = () => fondu(salle(pile(1.4, [[cloche(mf(72), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.05 }), 0, 0.5], [cloche(mf(79), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.12, 0.4], [cloche(mf(76), 1.0, PARTIELS_CHAUDE, 0.32, { frappe: 0.05 }), 0.24, 0.35]]), 0.35, 0.86, 0.4), 0.004, 0.5);
/** L'étiquette de la moufle : trois points de couture, puis un « pop » chaud. */
const bouton = () => pile(0.9, [[clic(2900, 475760, 0.004), 0, 0.5], [clic(3100, 475761, 0.004), 0.05, 0.5], [cloche(mf(76), 0.7, PARTIELS_CHAUDE, 0.18, { frappe: 0.6 }), 0.1, 0.8], [coup(190, 0.03, 80), 0.1, 0.9], [pizz(83, 0.4, 1), 0.18, 0.5], [pizz(88, 0.4, 1), 0.26, 0.5]], 0.0006, 0.2);
const vibre = () => { const b = buf(1.1); for (const a of [0, 0.5]) { ajouter(b, osc(0.36, () => 158, (t) => cloc(t, 0.36) ** 0.4 * 0.3, (p) => Math.sign(Math.sin(p)) * 0.6 + 0.4 * Math.sin(p)), a, 0.7); [84, 88, 91].forEach((m, k) => ajouter(b, cloche(mf(m), 0.3, PARTIELS_CHAUDE, 0.08, { frappe: 0.2 }), a + 0.09 * k, 0.5)); } return fondu(b, 0.003, 0.15); };
const question = () => { const b = buf(1.7); [60, 64, 67, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.34, { frappe: 0.1 }), k * 0.14, 0.36)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.5); };
/** Une rue entière contente : murmure sans mots qui gonfle. */
const foule = () => { const m = murmure(3, 475780, 30), b = buf(3); for (let i = 0; i < b.length; i++) b[i] = (m[i] ?? 0) * cloc(i / SR, 3) ** 0.8; return fondu(b, 0.2, 0.7); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 3100 + 1300 * r(); for (let j = 0; j < 2; j++) dansBoucle(out, osc(0.055, (t) => f + 700 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.055) * v), a + j * 0.1); } }
function parcB() { const v = vent(8, 475800, 420), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * (0.42 + 0.12 * Math.sin((TAU * i) / out.length)); oiseaux(out, 475801, 5, 0.09); return out; }
function rueB() { const v = vent(8, 475810, 500), m = murmure(8, 475811, 9), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.26 + (m[i] ?? 0) * 0.2; const r = rng(475812); for (let k = 0; k < 14; k++) dansBoucle(out, neige(k % 3), 7.7 * r(), 0.1); dansBoucle(out, velo(), 5.3, 0.06); return out; }
/** La cuisine : l'horloge, le bourdon de la lampe, la bouilloire. */
function cuisineB() { const v = vent(8, 475820, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.1 + 0.05 * Math.sin(TAU * 100 * t) * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t)) + 0.02 * Math.sin(TAU * 200 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, pile(0.09, [[clic(k % 2 ? 2300 : 2900, 475821 + k, 0.004), 0, 0.7], [cloche(k % 2 ? 620 : 760, 0.07, BOIS, 0.012, { frappe: 0.5 }), 0, 0.6]], 0.0006, 0.03), k + 0.1, 0.34); const b = bande(8, 475830, () => 3400, 1.2, () => 0.05); for (let i = 0; i < out.length; i++) out[i] += (b[i] ?? 0) * (0.6 + 0.4 * Math.sin((TAU * 2 * i) / out.length)); return out; }
function foireB() { const m = murmure(8, 475840, 34), out = new Float32Array(m.length), r = rng(475841), N = [0, 4, 7, 9, 12, 7, 5, 2]; for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.42; for (let k = 0; k < 40; k++) dansBoucle(out, osc(0.19, () => mf(72 + N[(k * 3 + Math.floor(k / 5)) % 8]), (t) => cloc(t, 0.19) ** 0.5 * 0.1, orgueF), k * 0.2); for (let k = 0; k < 14; k++) dansBoucle(out, osc(0.24, () => mf(k % 2 ? 55 : 48), (t) => cloc(t, 0.24) ** 0.5 * 0.13, orgueF), k * 0.57); for (let k = 0; k < 6; k++) dansBoucle(out, cloche(1500 + 900 * r(), 0.3, METAL, 0.05, { frappe: 0.4 }), 7.8 * r(), 0.08); return out; }
function feteB() { const v = vent(8, 475860, 320), m = murmure(8, 475861, 28), out = new Float32Array(v.length), r = rng(475862); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.14 + (m[i] ?? 0) * 0.44; for (let k = 0; k < 20; k++) dansBoucle(out, neige(k % 3), 7.7 * r(), 0.14); for (let k = 0; k < 9; k++) dansBoucle(out, cloche(1700 + 900 * r(), 0.25, METAL, 0.04, { frappe: 0.3 }), 7.9 * r(), 0.07); return out; }

export function genererGant(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("parc", parcB()); w("rue", rueB()); w("cuisine", cuisineB()); w("foire", foireB()); w("fete", feteB());
  w("claque", claque()); w("laine", laine()); w("serre", serre()); w("enfile", enfile()); w("gigote", gigote()); w("renifle", renifle()); w("tremble", tremble()); for (let n = 0; n < 3; n++) { w(`trotte-${n + 1}`, trotte(n)); w(`nappe-${n + 1}`, nappeC(n)); w(`neige-${n + 1}`, neige(n)); }
  w("crisse", crisse()); w("glisse", glisse()); w("freine", freine()); w("poudre", poudre()); w("bonnet", bonnet());
  w("toc", toc()); w("rambarde", rambarde()); w("poteau", poteau()); w("poche", poche()); w("chapeau", chapeau()); w("cintre", cintre()); w("panneau", panneau()); w("cloche", clocheE()); w("grille", grille()); w("large", large());
  w("portail", portail()); w("porte", porte()); w("radio", radio()); w("tissu", tissu()); w("chaise", chaise()); w("lunettes", lunettes()); w("main", main()); w("coeur", coeur());
  w("baton", baton()); w("eau", eau()); w("declic", declic()); w("velo", velo());
  w("eteint", eteint()); w("montee", montee()); w("allume", allume()); w("orgue", orgue()); w("bouscule", bouscule()); w("lache", lache()); w("fige", fige()); w("chute", chute()); w("pose", pose());
  w("court-1", court(0)); w("court-2", court(1)); w("croc", croc()); w("sucre", sucre()); w("lueur", lueur()); w("bouton", bouton()); w("vibre", vibre()); w("question", question()); w("foule", foule());
}
