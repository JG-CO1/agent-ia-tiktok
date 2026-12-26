/**
 * Bruitages du Short « L'interdiction de marcher dans les pas d'un autre » (regle-pas, monde pas) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   la mer : deferle (image 0), fend, ressac, vaguelette-1/2, goutte, retrait, revient, tour ; les pieds : nu-1/2 (pied mouillé), grand-1..3 (LE son du film : un pas lourd et doux), petit-1..3 (le petit pas, clair) ;
 *   la ville : panneau, saute-1..3, frotte, orteil, sanglot, retire, renifle, sacoche, tuile-1/2, genou-1/2, miaou ; le frère : cuir, cloche, cloche-loin, manche, tire, soupir ;
 *   septembre : porte-bus, moteur, vitre ; le premier : lacet, botte-1/2, contact, note-g ; sommeil : bascule, tube, tictac, chariot, baille, jour ; bizarre : penche, ecarte, tic-tac ;
 *   l'effet : montee, silence, allume-1..6, lumiere, ensemble ; le dernier : pluie, flaque, claque, cartable ; le matin : enjambe-1/2, appel, volte, rire, sac ; fin : tampon, question. Boucles (8 s) : mer, ville, entrepot, matin.
 * Générés par `npx tsx scripts/gen-sfx-pas.ts` dans video/public/sfx/pas/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, nappe, pizz, murmure, passeBas, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const VERRE: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.6], [4.7, 0.2, 0.4]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
type C = Array<[Float32Array, number, number]>;
const pile = (d: number, L: C, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of L) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const grain = (d: number, g: number, a: number, b: number, v = 0.5, q = 0.9) => bande(d, g, (t) => a + ((b - a) * t) / d, q, (t) => cloc(t, d) * v);
/** Bulles et gouttelettes. */
const bulles = (g: number, n: number, d: number, f0 = 700, v = 0.3) => { const b = buf(d + 0.1), r = rng(g); for (let k = 0; k < n; k++) { const f = f0 + 1300 * r(); ajouter(b, osc(0.05, (t) => f + 8000 * t, (t) => cloc(t, 0.05) * v * (0.4 + 0.6 * r())), d * r()); } return b; };

// ------------------------------------------------------------------ La mer
/** Image 0 : la vague est déjà là. Attaque franche, puis l'écume. */
const deferle = () => fondu(pile(1.9, [[coup(62, 0.16, 90), 0, 1], [bande(0.5, 801001, (t) => 900 - 700 * t, 0.6, (t) => att(t, 0.004) * expo(t, 0.2)), 0, 1], [bruit(1.7, 801002, (t) => 5200 - 2300 * t, (t) => att(t, 0.006) * (0.35 + 0.65 * expo(t, 0.3)) * Math.min(1, (1.7 - t) / 0.9) * 0.5), 0, 1], [bulles(801003, 26, 1.3, 800, 0.16), 0.15, 1]]), 0.001, 0.5);
/** Elle se fend : deux souffles qui s'écartent. */
const fend = () => pile(1.2, [[bande(0.7, 801010, (t) => 1100 + 2600 * t, 1, (t) => cloc(t, 0.7) ** 0.7 * 0.7), 0, 1], [bande(0.8, 801011, (t) => 900 - 500 * t, 0.8, (t) => cloc(t, 0.8) * 0.6), 0.05, 1], [osc(0.4, (t) => 180 + 420 * t, (t) => cloc(t, 0.4) * 0.35), 0, 1], [bulles(801012, 16, 0.8, 900, 0.18), 0.2, 1]], 0.004, 0.25);
const ressac = () => pile(2.6, [[bruit(2.5, 801020, (t) => 900 + 2700 * cloc(t, 2.5), (t) => cloc(t, 2.5) ** 1.5 * 0.7), 0, 1], [bulles(801021, 22, 1.4, 900, 0.1), 0.9, 1]], 0.1, 0.5);
const vaguelette = (n: number) => pile(0.8, [[bande(0.55, 801030 + n, (t) => 1500 + 900 * n - 900 * t, 0.8, (t) => cloc(t, 0.55) ** 0.8 * 0.6), 0, 1], [bulles(801034 + n, 9, 0.45, 760 + 180 * n, 0.32), 0.05, 1]], 0.008, 0.2);
const goutte = () => fondu(salle(pile(0.5, [[osc(0.1, (t) => 820 + 5200 * t, (t) => cloc(t, 0.1) * 0.7), 0, 1], [osc(0.07, (t) => 1400 + 5200 * t, (t) => cloc(t, 0.07) * 0.35), 0.09, 1]]), 0.3, 0.84, 0.3), 0.002, 0.25);
/** L'effet : la mer s'en va jusqu'à l'horizon (elle s'éloigne et s'éclaircit, puis il ne reste qu'un souffle). */
const retraitB = () => fondu(salle(pile(3.2, [[bruit(3.0, 801050, (t) => 2600 * Math.exp(-t / 1.1) + 260, (t) => att(t, 0.12) * Math.exp(-t / 1.0) * 0.95), 0, 1], [osc(2.2, (t) => 92 - 34 * Math.min(1, t / 1.6), (t) => cloc(t, 2.2) ** 0.8 * 0.6), 0, 1], [bulles(801051, 34, 1.7, 700, 0.13), 0.1, 1]]), 0.4, 0.88, 0.5), 0.02, 0.9);
const revient = () => pile(1.7, [[bruit(1.6, 801060, (t) => 500 + 3200 * (t / 1.6) ** 1.6, (t) => (t / 1.6) ** 1.4 * Math.min(1, (1.6 - t) / 0.35) * 0.9), 0, 1], [bulles(801061, 14, 0.6, 900, 0.16), 1.0, 1]], 0.05, 0.25);
/** Autour du bouton : la vague passe à gauche, à droite, et repart. */
const tour = () => pile(1.6, [[bande(0.75, 801070, (t) => 700 + 2200 * t, 0.9, (t) => cloc(t, 0.75) * 0.7), 0, 1], [bande(0.75, 801071, (t) => 2600 - 1700 * t, 0.9, (t) => cloc(t, 0.75) * 0.7), 0.42, 1], [bulles(801072, 20, 1.1, 900, 0.18), 0.25, 1]], 0.02, 0.3);
// ------------------------------------------------------------------ Les pas
const nu = (n: number) => pile(0.34, [[bande(0.12, 802001 + n, () => 950 + 160 * n, 0.8, (t) => expo(t, 0.03)), 0, 0.9], [coup(150 - 14 * n, 0.02, 60), 0, 0.7], [osc(0.07, (t) => 520 + 3000 * t, (t) => cloc(t, 0.07) * 0.3), 0.07, 1]], 0.0015, 0.08);
/** LE pas du grand : lourd, doux, le sable mouillé qui cède. */
const grand = (n: number) => pile(0.7, [[coup(58 + 4 * n, 0.085, 46), 0, 1], [bande(0.2, 802010 + n, () => 520 + 60 * n, 0.7, (t) => att(t, 0.004) * expo(t, 0.055)), 0, 0.85], [grain(0.22, 802014 + n, 1500, 800, 0.3), 0.06, 1]], 0.002, 0.2);
/** Le petit pas : presque un son de verre. */
const petit = (n: number) => pile(0.36, [[coup(230 + 24 * n, 0.016, 80), 0, 0.7], [bande(0.07, 802020 + n, () => 1900 + 200 * n, 0.9, (t) => expo(t, 0.016)), 0, 0.8], [cloche(1175 * [1, 1.122, 1.26][n], 0.25, VERRE, 0.05, { frappe: 0.1 }), 0, 0.16]], 0.0012, 0.08);
// ------------------------------------------------------------------ La ville
const panneau = () => pile(0.5, [[coup(290, 0.03, 60), 0, 0.9], [clic(1500, 803001, 0.008), 0, 0.7], [coup(262, 0.03, 60), 0.14, 0.75], [osc(0.3, (t) => 210 + 16 * Math.sin(TAU * 13 * t), (t) => expo(t, 0.1) * 0.3), 0.02, 1]], 0.001, 0.12);
const saute = (n: number) => pile(0.42, [[osc(0.13, (t) => 420 + 90 * n + 2600 * t, (t) => cloc(t, 0.13) * 0.45), 0, 1], [bande(0.08, 803010 + n, () => 1200, 0.8, (t) => expo(t, 0.022)), 0.2, 0.9], [coup(170 - 10 * n, 0.024, 70), 0.2, 0.8]], 0.002, 0.08);
const frotte = () => pile(0.36, [[grain(0.28, 803020, 1700, 2900, 0.6), 0, 1]], 0.006, 0.06);
const orteil = () => pile(0.5, [[osc(0.16, (t) => 660 + 2400 * t, (t) => cloc(t, 0.16) * 0.5), 0, 1], [pizz(76, 0.3, 1), 0.1, 0.5], [bande(0.08, 803030, () => 900, 0.8, (t) => expo(t, 0.02)), 0.12, 0.6]], 0.003, 0.12);
/** Il éclate en sanglots : trois petites plaintes de trompette bouchée, sans mot. */
const sanglot = () => { const b = buf(1.35), r = rng(803040); for (let k = 0; k < 4; k++) { const f = 520 - 42 * k, d = 0.24 + 0.05 * k; ajouter(b, osc(d, (t) => f * (1.16 - 0.75 * t) + 22 * Math.sin(TAU * 13 * t), (t) => cloc(t, d) ** 0.7 * 0.55, (p) => 0.6 * Math.sin(p) + 0.32 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0.29 * k); ajouter(b, bande(0.1, 803041 + k, () => 2600, 1, (t) => cloc(t, 0.1) * 0.3 * (0.6 + 0.4 * r())), 0.29 * k + 0.2); } return fondu(b, 0.004, 0.2); };
const retire = () => pile(0.36, [[osc(0.1, (t) => 380 + 5200 * t, (t) => cloc(t, 0.1) * 0.8), 0, 1], [clic(1500, 803050, 0.006), 0.09, 0.8]], 0.001, 0.12);
const renifle = () => pile(0.42, [[grain(0.2, 803060, 1500, 3200, 0.6, 1.2), 0, 1], [osc(0.12, (t) => 520 + 300 * t, (t) => cloc(t, 0.12) * 0.2), 0.2, 1]], 0.006, 0.1);
const sacoche = () => pile(0.5, [[grain(0.24, 803070, 900, 1500, 0.55), 0, 1], [cloche(2100, 0.2, METAL, 0.04, { frappe: 0.4 }), 0.14, 0.4], [coup(120, 0.03, 40), 0.2, 0.7]], 0.004, 0.1);
const tuile = (n: number) => pile(0.36, [[cloche(640 + 90 * n, 0.2, [[1, 1, 1], [1.83, 0.55, 0.7], [2.92, 0.4, 0.5]], 0.035, { frappe: 0.6 }), 0, 0.8], [clic(1900 + 300 * n, 803080 + n, 0.008), 0, 0.9], [clic(1500, 803084 + n, 0.006), 0.08, 0.4]], 0.001, 0.1);
const genou = (n: number) => pile(0.3, [[bande(0.12, 803090 + n, () => 760 + 120 * n, 0.8, (t) => expo(t, 0.035)), 0, 0.9], [coup(135, 0.022, 50), 0, 0.6]], 0.002, 0.07);
/** Un chat consterné. */
const miaou = () => pile(0.75, [[osc(0.62, (t) => 560 + 360 * cloc(t, 0.5) - 240 * t, (t) => cloc(t, 0.62) ** 0.7 * 0.5, (p) => 0.55 * Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.22 * Math.sin(3 * p) + 0.1 * Math.sin(5 * p)), 0, 1], [bande(0.6, 803100, (t) => 1500 + 700 * cloc(t, 0.6), 2, (t) => cloc(t, 0.6) * 0.18), 0, 1]], 0.012, 0.12);
// ------------------------------------------------------------------ Mon frère
const cuir = () => pile(0.55, [[osc(0.4, (t) => 170 + 60 * Math.sin(TAU * 9 * t) + 130 * t, (t) => cloc(t, 0.4) * 0.3, (p) => 0.6 * Math.sin(p) + 0.4 * Math.sin(3 * p)), 0, 1], [grain(0.36, 804001, 700, 1300, 0.6), 0.04, 1], [coup(78, 0.06, 30), 0.3, 0.8]], 0.008, 0.12);
const clocheB = (f: number, d: number, tau: number) => cloche(f, d, PARTIELS_BRONZE, tau, { frappe: 0.4, brillance: 7000 });
const clocheEcole = () => { const b = buf(2.4); [0, 0.36, 0.72, 1.08].forEach((a, k) => ajouter(b, clocheB(k % 2 ? 1046 : 1175, 1.2, 0.3), a, 0.62)); return fondu(salle(b, 0.35, 0.86, 0.4), 0.001, 0.7); };
const clocheLoin = () => { const b = clocheEcole(); passeBas(b, () => 2300); return fondu(salle(b, 0.7, 0.9, 0.6), 0.01, 0.9); };
const manche = () => pile(0.6, [[grain(0.22, 804010, 1100, 2300, 0.7), 0, 1], [grain(0.26, 804011, 900, 1900, 0.6), 0.24, 1], [osc(0.4, (t) => 260 + 180 * t, (t) => cloc(t, 0.4) * 0.16), 0.05, 1]], 0.006, 0.1);
const tireB = () => pile(0.5, [[grain(0.3, 804020, 700, 1700, 0.7), 0, 1], [osc(0.28, (t) => 330 + 620 * t, (t) => cloc(t, 0.28) * 0.24), 0, 1]], 0.004, 0.1);
const soupir = () => pile(0.85, [[bande(0.75, 804030, (t) => 1500 - 900 * t, 0.9, (t) => cloc(t, 0.75) ** 0.8 * 0.5), 0, 1]], 0.05, 0.2);
// ------------------------------------------------------------------ Septembre
const porteBus = () => pile(0.95, [[bruit(0.55, 805001, () => 5200, (t) => att(t, 0.01) * expo(t, 0.16) * 0.7), 0, 1], [coup(105, 0.05, 40), 0.46, 1], [clic(1300, 805002, 0.012), 0.46, 0.7]], 0.002, 0.2);
const moteur = () => pile(2.8, [[osc(2.7, (t) => 46 + 15 * Math.min(1, t / 1.6), (t) => Math.min(1, t / 0.3) * Math.min(1, (2.7 - t) / 1.6) * 0.5, (p) => 0.55 * Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.2 * Math.sin(5 * p)), 0, 1], [bruit(2.7, 805010, () => 420, (t) => Math.min(1, t / 0.3) * Math.min(1, (2.7 - t) / 1.6) * 0.5), 0, 1]], 0.05, 0.6);
const vitre = () => pile(0.4, [[coup(340, 0.02, 40), 0, 0.7], [cloche(1500, 0.25, VERRE, 0.05, { frappe: 0.2 }), 0, 0.3], [coup(320, 0.02, 40), 0.16, 0.5]], 0.002, 0.1);
// ------------------------------------------------------------------ Le premier
const lacet = () => pile(0.42, [[grain(0.3, 806001, 1200, 2600, 0.5), 0, 1], [osc(0.1, (t) => 300 + 2600 * t, (t) => cloc(t, 0.1) * 0.4), 0.26, 1]], 0.004, 0.08);
const botteB = (n: number) => pile(0.36, [[coup(165 - 14 * n, 0.03, 50), 0, 0.9], [bande(0.12, 806010 + n, () => 700, 0.8, (t) => expo(t, 0.03)), 0, 0.8]], 0.0015, 0.1);
/** Son pied se pose dans l'immense empreinte : presque rien, le sable froid, et une note qui s'ouvre. */
const contact = () => fondu(salle(pile(2.4, [[coup(66, 0.1, 26), 0, 0.8], [grain(0.3, 806020, 900, 600, 0.35), 0, 1], [nappe([mf(50), mf(57), mf(62)], 2.2, { att: 0.35, rel: 1.3, coupe: 1100, vol: 0.5 }), 0.06, 0.8], [bulles(806021, 6, 0.4, 700, 0.2), 0.08, 1]]), 0.4, 0.88, 0.5), 0.004, 0.8);
/** La note du grand (grave), celle de la petite (deux octaves plus haut). */
const noteG = () => fondu(salle(pile(1.7, [[cloche(mf(50), 1.5, PARTIELS_CHAUDE, 0.5, { frappe: 0.04 }), 0, 0.6], [cloche(mf(62), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.02 }), 0, 0.3]]), 0.4, 0.87, 0.4), 0.003, 0.6);
// ------------------------------------------------------------------ Sommeil : ce qu'il avait vécu avant l'école
const bascule = () => fondu(salle(pile(1.5, [[osc(1.2, (t) => 330 - 210 * Math.min(1, t / 0.9), (t) => cloc(t, 1.2) * 0.5), 0, 1], [bande(1.2, 807001, (t) => 1600 - 1200 * Math.min(1, t / 1.1), 0.9, (t) => cloc(t, 1.2) * 0.4), 0, 1]]), 0.35, 0.86, 0.4), 0.03, 0.5);
const tube = () => { const b = buf(0.8); [0, 0.09, 0.24].forEach((a, k) => { ajouter(b, clic(3600, 807010 + k, 0.004), a, 0.9); ajouter(b, cloche(2700 + 90 * k, 0.2, VERRE, 0.04, { frappe: 0.3 }), a, 0.4); }); ajouter(b, osc(0.5, () => 100, (t) => att(t, 0.05) * Math.min(1, (0.5 - t) / 0.2) * 0.3, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.4 * Math.sin(6 * p)), 0.26); return fondu(b, 0.001, 0.1); };
const tictac = () => { const b = buf(1.5); for (let k = 0; k < 4; k++) { ajouter(b, clic(k % 2 ? 2300 : 3000, 807020 + k, 0.005), 0.34 * k, 0.9); ajouter(b, coup(k % 2 ? 420 : 520, 0.012, 60), 0.34 * k, 0.6); } return fondu(salle(b, 0.4, 0.84, 0.3), 0.001, 0.2); };
const chariotB = () => { const b = buf(1.7), r = rng(807030); ajouter(b, bande(1.6, 807031, (t) => 420 + 60 * Math.sin(TAU * 5 * t), 1, (t) => cloc(t, 1.6) * 0.6), 0); for (let k = 0; k < 12; k++) ajouter(b, cloche(900 + 500 * r(), 0.12, METAL, 0.02, { frappe: 0.4 }), 0.12 * k + 0.05 * r(), 0.16 + 0.12 * r()); return fondu(b, 0.05, 0.3); };
const bailleB = () => pile(0.95, [[osc(0.8, (t) => 420 + 170 * cloc(t, 0.8) - 130 * t, (t) => cloc(t, 0.8) * 0.28, (p) => 0.75 * Math.sin(p) + 0.2 * Math.sin(2 * p)), 0, 1], [bande(0.8, 807040, (t) => 900 + 700 * cloc(t, 0.8), 0.9, (t) => cloc(t, 0.8) * 0.4), 0, 1]], 0.04, 0.15);
const jourB = () => fondu(salle(pile(1.8, [[nappe([mf(57), mf(62), mf(66), mf(69)], 1.6, { att: 0.5, rel: 0.9, coupe: 2000, vol: 0.5 }), 0, 0.9], [bande(1.2, 807050, (t) => 700 + 1900 * t, 0.9, (t) => cloc(t, 1.2) * 0.2), 0, 1]]), 0.35, 0.86, 0.4), 0.05, 0.6);
// ------------------------------------------------------------------ Un truc bizarre
const penche = () => pile(0.5, [[bande(0.38, 808001, (t) => 1000 + 800 * cloc(t, 0.38), 0.9, (t) => cloc(t, 0.38) * 0.5), 0, 1]], 0.01, 0.1);
/** Des pieds énormes : le même pas, très bas ; puis deux pas minuscules, collés. */
const enorme = () => fondu(salle(pile(1.1, [[coup(44, 0.16, 40), 0, 1], [bande(0.3, 808010, () => 360, 0.7, (t) => att(t, 0.006) * expo(t, 0.09)), 0, 0.8]]), 0.35, 0.86, 0.35), 0.002, 0.4);
const minusB = () => pile(0.6, [[petit(0), 0, 0.9], [petit(1), 0.12, 0.9], [petit(2), 0.24, 0.9]], 0.001, 0.12);
// ------------------------------------------------------------------ L'effet
const montee = () => pile(1.0, [[bande(0.95, 809001, (t) => 300 + 3000 * (t / 0.95) ** 2, 1, (t) => (t / 0.95) ** 2 * 0.8), 0, 1], [osc(0.95, (t) => 98 + 340 * (t / 0.95) ** 2, (t) => (t / 0.95) ** 2 * 0.35), 0, 1]], 0.02, 0.01);
/** Un petit pas s'allume : six notes qui montent. */
const allume = (n: number) => fondu(salle(pile(1.2, [[cloche(mf([74, 76, 78, 81, 83, 86][n]), 1.0, PARTIELS_CHAUDE, 0.26, { frappe: 0.06 }), 0, 0.6], [cloche(mf([86, 88, 90, 93, 95, 98][n]), 0.6, VERRE, 0.12, { frappe: 0.08 }), 0.006, 0.2]]), 0.4, 0.88, 0.5), 0.002, 0.5);
const lumiere = () => fondu(salle(pile(3.8, [[nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 3.5, { att: 0.7, rel: 1.6, coupe: 2300, vol: 0.55 }), 0, 0.9], [bande(2.8, 809020, (t) => 1800 + 900 * Math.sin(TAU * 0.4 * t), 1, (t) => cloc(t, 2.8) * 0.1), 0.2, 1]]), 0.45, 0.9, 0.6), 0.03, 1.2);
/** Le grand et la petite marchent ensemble : une note grave, une note claire, toujours au même instant. */
const ensemble = () => fondu(salle(pile(0.9, [[coup(62, 0.07, 30), 0, 0.7], [cloche(mf(50), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.03 }), 0, 0.5], [cloche(mf(74), 0.7, PARTIELS_CHAUDE, 0.18, { frappe: 0.05 }), 0, 0.4]]), 0.35, 0.86, 0.35), 0.002, 0.35);
// ------------------------------------------------------------------ Le dernier
const pluie = () => { const b = buf(2.4), r = rng(810001); ajouter(b, bruit(2.3, 810002, () => 5200, (t) => cloc(t, 2.3) ** 0.6 * 0.22), 0); for (let k = 0; k < 60; k++) ajouter(b, clic(1700 + 2600 * r(), 810010 + k, 0.004), 2.2 * r(), 0.12 + 0.3 * r()); return fondu(b, 0.1, 0.4); };
const flaque = () => fondu(salle(pile(0.9, [[goutte(), 0, 0.8], [osc(0.09, (t) => 640 + 4200 * t, (t) => cloc(t, 0.09) * 0.4), 0.3, 1]]), 0.3, 0.85, 0.3), 0.002, 0.3);
const claque = () => fondu(salle(pile(0.8, [[coup(96, 0.06, 90), 0, 1], [clic(1500, 810080, 0.014), 0, 0.9], [coup(210, 0.03, 60), 0.02, 0.7], [clic(2600, 810081, 0.006), 0.13, 0.6]]), 0.35, 0.82, 0.3), 0.001, 0.25);
const cartable = () => pile(0.4, [[grain(0.2, 810090, 900, 1700, 0.55), 0, 1], [cloche(2500, 0.15, METAL, 0.03, { frappe: 0.4 }), 0.1, 0.35], [coup(140, 0.024, 40), 0.13, 0.6]], 0.003, 0.08);
// ------------------------------------------------------------------ Ce matin
const enjambe = (n: number) => pile(0.42, [[coup(105 - 9 * n, 0.04, 60), 0, 0.9], [bande(0.14, 811001 + n, () => 1150 + 170 * n, 0.8, (t) => expo(t, 0.035)), 0, 0.9], [grain(0.16, 811004 + n, 1500, 2700, 0.4), 0.05, 1]], 0.0015, 0.1);
/** Quelqu'un l'appelle, loin : deux notes seulement (la voix du récit dit le reste). */
const appel = () => fondu(salle(pile(1.4, [[cloche(mf(57), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.04 }), 0, 0.5], [cloche(mf(62), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.04 }), 0.2, 0.55]]), 0.5, 0.88, 0.5), 0.004, 0.6);
const volte = () => pile(0.5, [[bande(0.3, 811020, (t) => 1100 + 2100 * t, 0.9, (t) => cloc(t, 0.3) * 0.6), 0, 1], [grain(0.2, 811021, 1700, 900, 0.5), 0.2, 1]], 0.006, 0.1);
const rire = () => { const b = buf(0.9), r = rng(811030); for (let k = 0; k < 5; k++) { const f = 640 * (1 + 0.09 * r()) * (1 - 0.03 * k); ajouter(b, osc(0.1, (t) => f * (1.15 - 1.6 * t), (t) => cloc(t, 0.1) * 0.5, (p) => 0.65 * Math.sin(p) + 0.3 * Math.sin(2 * p)), 0.13 * k, 1 - 0.13 * k); } return fondu(b, 0.003, 0.15); };
const sac = () => pile(0.5, [[coup(88, 0.05, 40), 0, 0.9], [grain(0.22, 811040, 700, 1300, 0.5), 0, 1], [cloche(1900, 0.15, METAL, 0.03, { frappe: 0.4 }), 0.05, 0.25]], 0.002, 0.12);
// ------------------------------------------------------------------ Fin
const tampon = () => pile(0.45, [[coup(190, 0.03, 80), 0, 0.9], [clic(1400, 812001, 0.012), 0, 0.8], [pizz(74, 0.3, 1), 0.06, 0.4]], 0.001, 0.12);
const question = () => { const b = buf(1.8); [50, 62, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.08 }), k * 0.16, 0.38)); return fondu(salle(b, 0.3, 0.86, 0.4), 0.002, 0.5); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
const mouetteB = (g: number) => osc(0.42, (t) => 1500 + 700 * cloc(t, 0.2) - 900 * t + 60 * Math.sin(TAU * (17 + g) * t), (t) => cloc(t, 0.42) * 0.09, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p));
/** Deux vagues de 4 s : la boucle respire avec elles. */
function merB() { const v = vent(8, 813001, 900), w = vent(8, 813002, 300), o = new Float32Array(v.length), r = rng(813003); for (let i = 0; i < o.length; i++) { const t = i / SR, h = 0.5 + 0.5 * Math.sin((TAU * t) / 4); o[i] = v[i] * (0.12 + 0.5 * h ** 2.2) + w[i] * 0.25; } for (let k = 0; k < 26; k++) dansBoucle(o, bulles(813010 + k, 3, 0.2, 900, 0.05), 8 * r()); [2.3, 2.75, 6.1].forEach((a, k) => dansBoucle(o, mouetteB(k), a, 0.8)); return o; }
function villeB() { const v = vent(8, 813040, 420), f = murmure(8, 813041, 14), o = new Float32Array(v.length), r = rng(813042); passeBas(f, () => 1700); for (let i = 0; i < o.length; i++) o[i] = v[i] * 0.18 + (f[i] ?? 0) * 0.36; for (let k = 0; k < 12; k++) dansBoucle(o, bande(0.07, 813050 + k, () => 1300 + 500 * r(), 0.9, (t) => expo(t, 0.02) * 0.08), 0.66 * k + 0.2 * r()); dansBoucle(o, mouetteB(3), 5.2, 0.6); return o; }
function entrepotB() { const v = vent(8, 813070, 160), o = new Float32Array(v.length); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = v[i] * 0.4 + 0.05 * Math.sin(TAU * 100 * t) + 0.024 * Math.sin(TAU * 200 * t) + 0.012 * Math.sin(TAU * 600 * t) * (0.7 + 0.3 * Math.sin((TAU * t) / 2)); } for (let k = 0; k < 3; k++) dansBoucle(o, cloche(700 + 130 * k, 0.6, METAL, 0.1, { frappe: 0.3 }), 1.4 + 2.5 * k, 0.05); return o; }
function matinB() { const v = vent(8, 813090, 560), w = vent(8, 813091, 1100), o = new Float32Array(v.length); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = v[i] * 0.3 + w[i] * (0.05 + 0.1 * (0.5 + 0.5 * Math.sin((TAU * t) / 8))); } [1.1, 1.5, 4.9, 6.8].forEach((a, k) => dansBoucle(o, mouetteB(k + 5), a, 0.7)); return o; }

export function genererPas(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("mer", merB()); w("ville", villeB()); w("entrepot", entrepotB()); w("matin", matinB());
  w("deferle", deferle()); w("fend", fend()); w("ressac", ressac()); w("goutte", goutte()); w("retrait", retraitB()); w("revient", revient()); w("tour", tour());
  for (let n = 0; n < 2; n++) { w(`vaguelette-${n + 1}`, vaguelette(n)); w(`nu-${n + 1}`, nu(n)); w(`tuile-${n + 1}`, tuile(n)); w(`genou-${n + 1}`, genou(n)); w(`botte-${n + 1}`, botteB(n)); w(`enjambe-${n + 1}`, enjambe(n)); }
  for (let n = 0; n < 3; n++) { w(`grand-${n + 1}`, grand(n)); w(`petit-${n + 1}`, petit(n)); w(`saute-${n + 1}`, saute(n)); }
  for (let n = 0; n < 6; n++) w(`allume-${n + 1}`, allume(n));
  w("panneau", panneau()); w("frotte", frotte()); w("orteil", orteil()); w("sanglot", sanglot()); w("retire", retire()); w("renifle", renifle()); w("sacoche", sacoche()); w("miaou", miaou());
  w("cuir", cuir()); w("cloche", clocheEcole()); w("cloche-loin", clocheLoin()); w("manche", manche()); w("tire", tireB()); w("soupir", soupir()); w("porte-bus", porteBus()); w("moteur", moteur()); w("vitre", vitre());
  w("lacet", lacet()); w("contact", contact()); w("note-g", noteG()); w("bascule", bascule()); w("tube", tube()); w("tictac", tictac()); w("chariot", chariotB()); w("baille", bailleB()); w("jour", jourB());
  w("penche", penche()); w("enorme", enorme()); w("minuscules", minusB()); w("montee", montee()); w("lumiere", lumiere()); w("ensemble", ensemble());
  w("pluie", pluie()); w("flaque", flaque()); w("claque", claque()); w("cartable", cartable()); w("appel", appel()); w("volte", volte()); w("rire", rire()); w("sac", sac()); w("tampon", tampon()); w("question", question());
}
