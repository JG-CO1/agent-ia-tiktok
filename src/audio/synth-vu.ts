/**
 * Bruitages du Short « Règle n°32 » (regle-vu, monde vu) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   les yeux : plop, plop-2, plopette-1..4, suit-1/2, regard, trotte-1..4, tourne46, colle ; cuisine : cuillere, lait-1..3, chaise ; rue : envoie, range, soupir, souffle, main, pas-1/2, clochette, roue, sonnette, col ;
 *   maison : volets, claque, rideau, cartable ; bus : ceinture, moteur (boucle) ; soir : iris, fenetre-1..6, gamelle, clavier, efface, envoi, larme ; effet : montee, paupiere-1..4, lampion-1..12, assise, points-1..3 ;
 *   fin : bouton, panneau, frites, clin, question. Boucles (8 s) : cuisine, rue, soir, chantier, pluie, neige.
 * Générés par `npx tsx scripts/gen-sfx-vu.ts` dans video/public/sfx/vu/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutteB = (f: number, d = 0.14) => osc(d, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));
const souffleB = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);

// ------------------------------------------------------------------ Les « vus »
/** Plop : une bulle qui éclate, ronde et franche (image 0). */
const plop = (f: number, d = 0.4) => pile(d, [[osc(0.16, (t) => f * (0.55 + 1.9 * Math.min(1, t / 0.07) ** 1.6), (t) => att(t, 0.0015) * (1 - t / 0.16) ** 0.8), 0, 1], [clic(2600, 472001, 0.005), 0.0, 0.5], [coup(f * 0.4, 0.04, 90), 0.0, 0.7], [goutteB(f * 1.9), 0.09, 0.3]], 0.0006, 0.1);
/** Il se décale : un petit élastique mouillé. */
const suit = (up: boolean) => pile(0.32, [[osc(0.24, (t) => (up ? 380 + 900 * t : 620 - 900 * t) + 40 * Math.sin(TAU * 19 * t), (t) => cloc(t, 0.24) * 0.6, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p)), 0, 1], [souffleB(0.2, 472010, 700, 1800, 0.35), 0, 1]], 0.002, 0.08);
/** Le regard qui se pose sur nous : deux notes en suspens. */
const regard = () => fondu(salle(pile(0.8, [[pizz(63, 0.5, 1), 0, 0.7], [pizz(69, 0.6, 1), 0.12, 0.8], [osc(0.6, () => mf(57), (t) => cloc(t, 0.6) * 0.12), 0.1, 1]]), 0.2), 0.001, 0.2);
const trotte = (n: number) => pile(0.12, [[coup([420, 480, 440, 520][n], 0.01, 120), 0, 0.8], [clic(1900, 472020 + n, 0.004), 0, 0.35]], 0.0008, 0.03);
/** Quarante-six yeux qui tournent d'un seul coup : un froissement, puis un « toc » unanime. */
const tourne46 = () => { const b = buf(0.95), r = rng(472030); for (let k = 0; k < 46; k++) ajouter(b, osc(0.05, (t) => 500 + 900 * r() + 2600 * t, (t) => cloc(t, 0.05) * 0.24), 0.02 + 0.12 * r(), 0.7); ajouter(b, coup(120, 0.07, 120), 0.17, 1); ajouter(b, cloche(311, 0.6, BOIS, 0.08, { frappe: 0.6 }), 0.17, 0.7); ajouter(b, souffleB(0.2, 472031, 500, 2600, 0.6), 0, 1); return fondu(salle(b, 0.15), 0.001, 0.25); };
const colle = () => pile(0.4, [[osc(0.12, (t) => 210 + 260 * t, (t) => cloc(t, 0.12) * 0.6), 0, 1], [bande(0.16, 472040, () => 1500, 1.4, (t) => expo(t, 0.03) * 0.6), 0.05, 1]], 0.002, 0.08);

// ------------------------------------------------------------------ La cuisine, la rue
const cuillere = () => pile(0.7, [[cloche(1870, 0.5, METAL, 0.09, { frappe: 0.7, brillance: 13000 }), 0, 0.8], [cloche(2510, 0.35, METAL, 0.06), 0.004, 0.35], [clic(5200, 472050, 0.004), 0, 0.5]], 0.0005, 0.2);
const lait = (n: number) => pile(0.3, [[goutteB([720, 860, 640][n]), 0, 0.9], [goutteB([1100, 1240, 990][n]), 0.06, 0.35]], 0.001, 0.06);
const chaise = () => pile(0.4, [[osc(0.22, (t) => 260 + 90 * Math.sin(TAU * 31 * t), (t) => cloc(t, 0.22) * 0.25, scie), 0, 1], [cloche(210, 0.2, BOIS, 0.03, { frappe: 0.5 }), 0.2, 0.7]], 0.004, 0.08);
const envoie = () => pile(0.6, [[souffleB(0.4, 472060, 800, 5200, 0.45), 0, 1], [pizz(76, 0.25, 1), 0.02, 0.5], [pizz(83, 0.3, 1), 0.1, 0.5]], 0.002, 0.15);
const range = () => pile(0.45, [[bande(0.3, 472070, (t) => 1500 - 1500 * t, 0.9, (t) => cloc(t, 0.3) * 0.5), 0, 1], [coup(140, 0.025, 40), 0.24, 0.6]], 0.006, 0.08);
const soupir = () => pile(0.8, [[bande(0.7, 472080, (t) => 1500 - 900 * t, 0.7, (t) => cloc(t, 0.7) ** 1.2 * 0.5), 0, 1]], 0.03, 0.25);
/** Il souffle dessus, joues gonflées. */
const souffle = () => pile(0.75, [[bande(0.62, 472090, (t) => 900 + 1700 * cloc(t, 0.62), 0.7, (t) => att(t, 0.05) * (1 - t / 0.62) ** 0.6 * 0.75), 0, 1]], 0.008, 0.15);
const main = () => { const b = buf(0.8); for (let k = 0; k < 4; k++) ajouter(b, souffleB(0.16, 472100 + k, 600, 1900, 0.55), k * 0.17, 1); return fondu(b, 0.004, 0.08); };
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1700, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
const clochette = () => { const b = buf(1.1); [0, 0.12, 0.27].forEach((a, k) => ajouter(b, cloche(k % 2 ? 2093 : 2637, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4, brillance: 11000 }), a, 0.55 * 0.78 ** k)); return fondu(salle(b, 0.2, 0.8, 0.2), 0.001, 0.25); };
const roue = () => { const b = buf(1.0), r = rng(472110); ajouter(b, bande(0.95, 472111, (t) => 700 + 500 * t, 0.9, (t) => cloc(t, 0.95) ** 0.6 * 0.5), 0); for (let k = 0; k < 22; k++) ajouter(b, clic(2200 + 900 * r(), 472112 + k, 0.004), 0.02 + k * 0.042, 0.35 * (1 - k / 26)); return fondu(b, 0.02, 0.12); };
const sonnette = () => { const b = buf(1.0); for (let k = 0; k < 9; k++) ajouter(b, cloche(k % 2 ? 2217 : 1976, 0.6, METAL, 0.12, { frappe: 0.5, brillance: 12000 }), k * 0.036, 0.34 * (1 - 0.05 * k)); return fondu(salle(b, 0.12, 0.78, 0.1), 0.001, 0.3); };
const col = () => pile(0.4, [[bande(0.12, 472120, () => 2400, 1.1, (t) => expo(t, 0.035) * 0.8), 0, 1], [bande(0.12, 472121, () => 2900, 1.1, (t) => expo(t, 0.03) * 0.8), 0.14, 1], [coup(170, 0.02, 60), 0.14, 0.4]], 0.001, 0.06);

// ------------------------------------------------------------------ Volets, douche, cartable, bus
const volets = () => pile(0.9, [[osc(0.34, (t) => 330 + 210 * t + 60 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.34) * 0.2, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(180, 0.25, BOIS, 0.05, { frappe: 0.8 }), 0.33, 0.9], [cloche(160, 0.25, BOIS, 0.05, { frappe: 0.8 }), 0.38, 0.7], [coup(95, 0.05, 80), 0.33, 0.8]], 0.004, 0.2);
const claque = () => pile(0.8, [[clic(2300, 472130, 0.012), 0, 1], [coup(105, 0.07, 140), 0, 1], [cloche(195, 0.35, BOIS, 0.06, { frappe: 0.9 }), 0, 0.9], [cloche(430, 0.2, BOIS, 0.03), 0.03, 0.4]], 0.0005, 0.25);
const rideau = () => { const b = buf(0.75), r = rng(472140); for (let k = 0; k < 14; k++) ajouter(b, cloche(1700 + 700 * r(), 0.12, METAL, 0.02, { frappe: 0.6 }), 0.02 + k * 0.03, 0.3); ajouter(b, souffleB(0.5, 472141, 1800, 3200, 0.4), 0, 1); return fondu(b, 0.003, 0.15); };
const cartableB = () => pile(0.5, [[clic(3400, 472150, 0.005), 0, 0.8], [clic(3000, 472151, 0.005), 0.05, 0.7], [cloche(1240, 0.12, METAL, 0.025), 0.05, 0.4], [bande(0.24, 472152, (t) => 900 + 2400 * t, 0.9, (t) => cloc(t, 0.24) * 0.5), 0.07, 1]], 0.0008, 0.1);
const ceinture = () => pile(0.55, [[bande(0.26, 472160, (t) => 1200 + 3800 * t, 1.1, (t) => cloc(t, 0.26) * 0.5), 0, 1], [clic(2700, 472161, 0.008), 0.27, 1], [coup(240, 0.018, 60), 0.27, 0.7], [cloche(980, 0.15, METAL, 0.03), 0.27, 0.35]], 0.004, 0.1);

// ------------------------------------------------------------------ Le soir : la pupille devient une fenêtre
const iris = () => fondu(salle(pile(1.1, [[souffleB(0.7, 472200, 300, 1500, 0.5), 0, 1], [cloche(mf(62), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.24, 0.5], [cloche(mf(69), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.32, 0.4]]), 0.3, 0.84, 0.3), 0.006, 0.4);
const fenetreB = (n: number) => fondu(salle(pile(0.6, [[pizz([57, 60, 62, 64, 67, 69][n], 0.35, 1), 0, 0.5], [cloche(mf([69, 72, 74, 76, 79, 81][n]), 0.5, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0, 0.4]]), 0.25, 0.82, 0.2), 0.001, 0.2);
const gamelleB = () => pile(0.8, [[cloche(620, 0.6, METAL, 0.12, { frappe: 0.6 }), 0, 0.6], [cloche(840, 0.4, METAL, 0.08), 0.02, 0.3], [coup(180, 0.02, 60), 0, 0.4]], 0.0008, 0.25);
const clavier = () => { const b = buf(0.9), r = rng(472210); for (let k = 0; k < 7; k++) { const a = 0.02 + k * 0.115 + 0.03 * r(); ajouter(b, clic(2600 + 900 * r(), 472211 + k, 0.004), a, 0.6); ajouter(b, coup(520 + 90 * r(), 0.008, 40), a, 0.45); } return fondu(b, 0.001, 0.06); };
const efface = () => { const b = buf(0.7); for (let k = 0; k < 6; k++) ajouter(b, osc(0.04, (t) => 900 - 90 * k - 3000 * t, (t) => cloc(t, 0.04) * 0.4), 0.02 + k * 0.095, 1); return fondu(b, 0.001, 0.05); };
const envoi = () => fondu(salle(pile(0.9, [[souffleB(0.5, 472220, 500, 3600, 0.4), 0, 1], [pizz(69, 0.35, 1), 0.02, 0.6], [pizz(74, 0.45, 1), 0.13, 0.7]]), 0.2, 0.8, 0.2), 0.002, 0.25);
const larme = () => fondu(salle(pile(0.7, [[goutteB(980, 0.2), 0, 0.5], [cloche(mf(81), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.05 }), 0.05, 0.3]]), 0.35, 0.85, 0.3), 0.001, 0.3);

// ------------------------------------------------------------------ L'EFFET : une paupière, un lampion
const montee = () => fondu(riser(1.0), 0.02, 0.01);
const paupiereB = (n: number) => pile(0.3, [[bande(0.2, 472300 + n, (t) => 1100 - 500 * t + 120 * n, 0.8, (t) => cloc(t, 0.2) ** 1.3 * 0.6), 0, 1], [coup(170 + 20 * n, 0.02, 30), 0.12, 0.5]], 0.01, 0.1);
/** Un lampion s'allume : une note pentatonique, feutrée ; la rue monte la gamme. */
const lampionB = (n: number) => { const m = [55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81][n]; return fondu(salle(pile(1.1, [[cloche(mf(m), 0.95, PARTIELS_CHAUDE, 0.3, { frappe: 0.08, brillance: 7000 }), 0, 0.6], [cloche(mf(m + 12), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.04 }), 0.04, 0.22], [souffleB(0.4, 472320 + n, 400, 1100, 0.2), 0, 1]]), 0.32, 0.86, 0.35), 0.004, 0.4); };
const assise = () => pile(2.2, [[nappe([mf(48), mf(55), mf(60), mf(64), mf(67)], 2.0, { att: 0.3, rel: 1.0, coupe: 2600, vol: 0.6 }), 0, 0.9]], 0.01, 0.6);
const points = (n: number) => fondu(salle(pile(0.7, [[pizz([64, 67, 71][n], 0.45, 1), 0, 0.5], [cloche(mf([76, 79, 83][n]), 0.6, PARTIELS_CHAUDE, 0.2, { frappe: 0.05 }), 0, 0.35]]), 0.4, 0.86, 0.4), 0.002, 0.3);

// ------------------------------------------------------------------ La fin
const bouton = () => pile(0.45, [[clic(1900, 472400, 0.008), 0, 0.9], [coup(230, 0.03, 90), 0, 1], [pizz(76, 0.3, 1), 0.05, 0.6], [pizz(81, 0.3, 1), 0.13, 0.6]], 0.0006, 0.12);
const panneauB = () => pile(0.9, [[osc(0.5, (t) => 300 + 260 * t + 40 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.5) * 0.18, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(520, 0.5, METAL, 0.09, { frappe: 0.6 }), 0.5, 0.6], [coup(130, 0.04, 60), 0.5, 0.7]], 0.006, 0.2);
const frites = () => { const b = buf(0.5), r = rng(472410); for (let k = 0; k < 16; k++) ajouter(b, bande(0.03, 472411 + k, () => 2400 + 3000 * r(), 1.4, (t) => expo(t, 0.008)), 0.38 * r(), 0.6 * r() + 0.2); return fondu(b, 0.002, 0.08); };
const clin = () => pile(0.8, [[osc(0.07, (t) => 600 + 4200 * t, (t) => cloc(t, 0.07) * 0.6), 0, 1], [cloche(2637, 0.6, PARTIELS_CHAUDE, 0.2, { frappe: 0.1, brillance: 12000 }), 0.08, 0.5]], 0.001, 0.25);
const question = () => { const b = buf(1.6); [64, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * v), a + j * 0.09); } }
function cuisineB() { const v = vent(8, 472500, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.22 + 0.025 * Math.sin(TAU * 100 * t) + 0.012 * Math.sin(TAU * 150 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(2600, 472501 + k, 0.004), k + 0.02, 0.12); oiseaux(out, 472510, 5, 0.05); return out; }
function rueB() { const v = vent(8, 472520, 520), m = murmure(8, 472521, 10), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + (m[i] ?? 0) * 0.22; oiseaux(out, 472522, 8, 0.12); return out; }
/** Le soir : air doux, grillons très loin. */
function soirB() { const v = vent(8, 472540, 380), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.035, () => 4300 + 60 * (k % 3), (t) => cloc(t, 0.035) * 0.055), k * 0.5 + j * 0.05); return out; }
function chantierB() { const v = vent(8, 472560, 600), out = new Float32Array(v.length), r = rng(472561); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.36; for (let k = 0; k < 7; k++) dansBoucle(out, cloche(700 + 500 * r(), 0.4, METAL, 0.06, { frappe: 0.5 }), 7.6 * r(), 0.1); return out; }
function pluieB() { const v = vent(8, 472580, 2600), out = new Float32Array(v.length), r = rng(472581); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.62; for (let k = 0; k < 150; k++) dansBoucle(out, bande(0.02, 472582 + k, () => 2200 + 4200 * r(), 1.6, (t) => expo(t, 0.005)), 7.95 * r(), 0.3 * r()); return passeBas(out, () => 7000) ?? out; }
function moteurB() { const v = vent(8, 472600, 200), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + 0.09 * scie(TAU * 48 * t) * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t)) + 0.05 * Math.sin(TAU * 96 * t); } return passeBas(out, () => 900) ?? out; }
function neigeB() { const v = vent(8, 472620, 760), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.34 + 0.16 * Math.sin((TAU * t) / 8)); } return out; }

export function genererVu(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisineB()); w("rue", rueB()); w("soir", soirB()); w("chantier", chantierB()); w("pluie", pluieB()); w("neige", neigeB()); w("moteur", moteurB());
  w("plop", plop(420)); w("plop-2", plop(330, 0.45)); for (let n = 0; n < 4; n++) w(`plopette-${n + 1}`, plop([560, 640, 600, 720][n], 0.3)); w("suit-1", suit(true)); w("suit-2", suit(false)); w("regard", regard()); for (let n = 0; n < 4; n++) w(`trotte-${n + 1}`, trotte(n)); w("tourne46", tourne46()); w("colle", colle());
  w("cuillere", cuillere()); for (let n = 0; n < 3; n++) w(`lait-${n + 1}`, lait(n)); w("chaise", chaise()); w("envoie", envoie()); w("range", range()); w("soupir", soupir()); w("souffle", souffle()); w("main", main()); w("pas-1", pas(150, 472340)); w("pas-2", pas(172, 472342)); w("clochette", clochette()); w("roue", roue()); w("sonnette", sonnette()); w("col", col());
  w("volets", volets()); w("claque", claque()); w("rideau", rideau()); w("cartable", cartableB()); w("ceinture", ceinture());
  w("iris", iris()); for (let n = 0; n < 6; n++) w(`fenetre-${n + 1}`, fenetreB(n)); w("gamelle", gamelleB()); w("clavier", clavier()); w("efface", efface()); w("envoi", envoi()); w("larme", larme());
  w("montee", montee()); for (let n = 0; n < 4; n++) w(`paupiere-${n + 1}`, paupiereB(n)); for (let n = 0; n < 12; n++) w(`lampion-${n + 1}`, lampionB(n)); w("assise", assise()); for (let n = 0; n < 3; n++) w(`points-${n + 1}`, points(n));
  w("bouton", bouton()); w("panneau", panneauB()); w("frites", frites()); w("clin", clin()); w("question", question());
}
