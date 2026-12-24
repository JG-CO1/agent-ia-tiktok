/**
 * Bruitages du Short « J'ai vendu mon dimanche » (horlogerie-heures, monde horlogerie) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   boutique : file, roule, piece-1/2/3, claque, etiquette, tire, brille, plonge, couvercle, grue, echelle, tape, billet, faiblit, trois, balancier, tock ; clignements : cligne, plateau, juste, sonnerie ;
 *   étagère : bocal-1/2/3/4, vide, doigt, pas-1/2, trotte-1/2 ; chambre : roulette, joue, soupir, manche, bips, grince ; deux petites mains : porte, clochette, main-1/2, jouet, centime-1/2/3, coeur ;
 *   cochon, couette, verres ; effet : pop, rires, palit, seul ; retour : pose, liasse, dernier, ouvre, uni, fete, aiguilles, question. Boucles (8 s) : boutique, pluie, rue, cantine.
 * Générés par `npx tsx scripts/gen-sfx-horlogerie.ts` dans video/public/sfx/horlogerie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, nappe, pizz, chant, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const carre = (ph: number) => (Math.sin(ph) >= 0 ? 0.6 : -0.6);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const eclat = (M: number[], pas: number, dur: number, tau: number, v = 0.4) => { const b = buf(dur); M.forEach((m, k) => ajouter(b, cloche(mf(m), Math.min(1.3, dur - k * pas), PARTIELS_CHAUDE, tau, { frappe: 0.12, brillance: 11000 }), k * pas, v * (1 - 0.05 * k))); return b; };

// ------------------------------------------------------------------ La boutique
/** L'attaque : une chaîne qui file, maillon par maillon, puis le tintement de la montre au bout. */
const file = () => { const b = buf(1.5), r = rng(311000); for (let k = 0; k < 26; k++) { const a = 0.42 * (k / 26) ** 0.85; ajouter(b, clic(4200 + 90 * k, 311001 + k, 0.004), a, 0.55); ajouter(b, cloche(2600 + 60 * k + 300 * r(), 0.09, METAL, 0.012, { frappe: 0.4 }), a, 0.24); } ajouter(b, cloche(2093, 1.0, METAL, 0.3, { frappe: 0.3, brillance: 13000 }), 0.44, 0.6); ajouter(b, cloche(3136, 0.8, PARTIELS_CHAUDE, 0.24), 0.46, 0.4); return fondu(salle(b, 0.25, 0.82, 0.2), 0.0005, 0.3); };
/** Dix pièces debout qui roulent sur le bois. */
const roule = () => { const b = buf(1.0), r = rng(311050); ajouter(b, bande(0.85, 311051, (t) => 1300 + 500 * t, 1.6, (t) => cloc(t, 0.85) ** 0.6 * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 27 * t))), 0); for (let k = 0; k < 10; k++) ajouter(b, cloche(2900 + 900 * r(), 0.3, METAL, 0.05, { frappe: 0.5 }), 0.02 + 0.08 * k, 0.24); return fondu(b, 0.003, 0.12); };
const pieceS = (f: number, g: number) => pile(0.5, [[cloche(f, 0.45, METAL, 0.075, { frappe: 0.6, brillance: 13000 }), 0, 0.7], [clic(5200, g, 0.004), 0, 0.5], [cloche(f * 1.02, 0.25, METAL, 0.04), 0.055, 0.3]], 0.001, 0.12);
const claque = () => pile(0.9, [[cloche(1180, 0.7, VERRE, 0.12, { frappe: 0.7, brillance: 9000 }), 0, 0.7], [coup(130, 0.05, 90), 0, 0.9], [clic(2600, 311060, 0.009), 0, 0.8], [cloche(1760, 0.5, METAL, 0.08), 0.01, 0.3]], 0.0005, 0.2);
const etiquette = () => pile(0.4, [[bande(0.07, 311070, (t) => 1800 + 26000 * t, 0.9, (t) => (t / 0.07) ** 1.5 * 0.6), 0, 1], [clic(1900, 311071, 0.012), 0.07, 1], [coup(210, 0.022, 90), 0.07, 0.8], [bande(0.12, 311072, () => 3000, 0.8, (t) => expo(t, 0.03) * 0.4), 0.07, 1]], 0.001, 0.1);
/** On tire l'heure du cœur : un souffle doux, un fil qui chante de plus en plus haut. */
const tire = () => pile(1.5, [[osc(1.1, (t) => 392 + 392 * (t / 1.1) ** 2, (t) => cloc(t, 1.1) ** 0.8 * 0.22), 0, 1], [bande(1.1, 311080, (t) => 1200 + 3200 * t, 1.2, (t) => cloc(t, 1.1) * 0.35), 0, 1], [eclat([74, 78, 81, 86], 0.17, 1.4, 0.2), 0.12, 0.7]], 0.02, 0.3);
const brille = () => fondu(salle(eclat([86, 93, 90, 98], 0.09, 1.3, 0.28, 0.36), 0.35, 0.85, 0.4), 0.002, 0.5);
const plonge = () => pile(1.1, [[osc(0.5, (t) => 1100 - 900 * t, (t) => cloc(t, 0.5) * 0.2), 0, 1], [cloche(1480, 0.8, VERRE, 0.18, { frappe: 0.3 }), 0.34, 0.5], [cloche(2217, 0.7, PARTIELS_CHAUDE, 0.22), 0.4, 0.34]], 0.01, 0.25);
const couvercle = () => pile(0.5, [[cloche(980, 0.4, VERRE, 0.07, { frappe: 0.6 }), 0, 0.7], [coup(170, 0.03, 60), 0, 0.7], [bande(0.12, 311090, () => 2600, 1, (t) => expo(t, 0.03) * 0.4), 0.03, 1]], 0.001, 0.12);
const grue = () => pile(1.9, [[bande(1.7, 311100, (t) => 380 + 900 * cloc(t, 1.7), 0.7, (t) => cloc(t, 1.7) ** 1.3 * 0.8), 0, 1]], 0.05, 0.4);
/** L'échelle roule sur son rail. */
const echelle = () => { const b = buf(1.7); ajouter(b, bande(1.55, 311110, () => 620, 1.4, (t) => cloc(t, 1.55) ** 0.6 * 0.5 * (0.75 + 0.25 * Math.sin(TAU * 15 * t))), 0); for (let k = 0; k < 9; k++) ajouter(b, clic(1500 + 90 * (k % 3), 311111 + k, 0.007), 0.12 + 0.16 * k, 0.4); ajouter(b, cloche(360, 0.3, BOIS, 0.05), 1.5, 0.5); return fondu(b, 0.03, 0.12); };
const tape = () => pile(0.35, [[cloche(260, 0.2, BOIS, 0.035, { frappe: 0.7 }), 0, 0.8], [cloche(290, 0.2, BOIS, 0.03, { frappe: 0.6 }), 0.11, 0.6]], 0.001, 0.08);
const billet = () => pile(0.45, [[bande(0.34, 311120, (t) => 3200 + 2600 * Math.sin(TAU * 7 * t), 0.8, (t) => cloc(t, 0.34) * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 31 * t))), 0, 1], [clic(4200, 311121, 0.005), 0.02, 0.6]], 0.003, 0.08);
/** L'heure pâlit dans son bocal : deux notes qui descendent. */
const faiblit = () => pile(1.4, [[cloche(mf(74), 1.1, PARTIELS_CHAUDE, 0.3), 0, 0.5], [cloche(mf(69), 1.1, PARTIELS_CHAUDE, 0.34), 0.24, 0.5], [bande(0.9, 311130, (t) => 2600 - 2000 * t, 1, (t) => cloc(t, 0.9) * 0.22), 0, 1]], 0.002, 0.45);
const trois = () => { const b = buf(1.5), f = file(); [0, 0.13, 0.26].forEach((a, k) => { const c = f.slice(0, Math.round((1.1 - 0.1 * k) * SR)); ajouter(b, fondu(c, 0.001, 0.1), a, 0.55); }); return fondu(b, 0.001, 0.25); };
/** Le balancier géant passe : l'air, le poids, puis un « tock » de bois profond. */
const balancier = () => pile(1.0, [[bande(0.8, 311140, (t) => 170 + 300 * cloc(t, 0.8), 0.9, (t) => cloc(t, 0.8) ** 1.4), 0, 1]], 0.02, 0.2);
const tock = () => fondu(salle(pile(0.5, [[cloche(150, 0.4, BOIS, 0.07, { frappe: 0.7 }), 0, 0.9], [coup(74, 0.06, 40), 0, 0.8], [clic(1300, 311150, 0.006), 0, 0.4]], 0.001, 0.15), 0.35, 0.85, 0.4), 0.001, 0.3);

// ------------------------------------------------------------------ Les clignements
/** Il cligne : un battement de paupières, le temps saute (aspiration coupée net, claquement). */
const cligne = () => pile(0.42, [[bande(0.16, 311200, (t) => 600 + 6000 * (t / 0.16) ** 2, 0.9, (t) => (t / 0.16) ** 2 * 0.8), 0, 1], [clic(3000, 311201, 0.006), 0.16, 1], [coup(240, 0.02, 160), 0.16, 0.8], [pizz(79, 0.2, 1), 0.165, 0.5]], 0.003, 0.08);
const plateau = () => pile(0.6, [[cloche(520, 0.4, METAL, 0.06, { frappe: 0.6 }), 0, 0.6], [cloche(1240, 0.4, VERRE, 0.06), 0.05, 0.4], [coup(150, 0.03, 60), 0, 0.6]], 0.001, 0.14);
const juste = () => pile(0.8, [[bande(0.14, 311210, (t) => 2600 + 6000 * t, 1, (t) => cloc(t, 0.14) * 0.5), 0, 1], [cloche(mf(84), 0.6, PARTIELS_CHAUDE, 0.15), 0.1, 0.5], [cloche(mf(88), 0.6, PARTIELS_CHAUDE, 0.18), 0.2, 0.5]], 0.002, 0.2);
const sonnerie = () => pile(1.2, [[osc(0.95, () => 1180, (t) => (Math.sin(TAU * 23 * t) > 0 ? 1 : 0.25) * att(t, 0.01) * 0.3, (ph) => Math.sin(ph) + 0.5 * Math.sin(2.7 * ph)), 0, 1], [cloche(1180, 0.6, METAL, 0.14), 0.94, 0.5]], 0.002, 0.15);

// ------------------------------------------------------------------ L'étagère
const bocal = (m: number) => pile(0.6, [[cloche(mf(m), 0.5, VERRE, 0.09, { frappe: 0.5, brillance: 11000 }), 0, 0.6], [cloche(mf(m + 12), 0.4, PARTIELS_CHAUDE, 0.12), 0.01, 0.3], [coup(190, 0.018, 60), 0, 0.5]], 0.001, 0.15);
/** Vide : un grand bois creux, l'air qui retombe. */
const vide = () => pile(2.0, [[cloche(98, 1.7, PARTIELS_CHAUDE, 0.45, { frappe: 0.2 }), 0, 0.8], [coup(55, 0.16, 30), 0, 0.7], [bande(1.4, 311300, (t) => 900 - 420 * t, 0.7, (t) => cloc(t, 1.4) * 0.35), 0.05, 1]], 0.002, 0.6);
const doigt = () => pile(0.6, [[bande(0.5, 311310, (t) => 2400 + 700 * Math.sin(TAU * 3 * t), 1.6, (t) => cloc(t, 0.5) * 0.5), 0, 1]], 0.01, 0.1);
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1900, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);

// ------------------------------------------------------------------ La chambre
/** Une petite voiture qui roule : roues de plastique, minuscule essieu qui couine. */
const roulette = (g: number, f: number) => pile(0.85, [[bande(0.75, g, (t) => f + 420 * Math.sin(TAU * 2.2 * t), 2.2, (t) => cloc(t, 0.75) ** 0.6 * 0.6 * (0.68 + 0.32 * Math.sin(TAU * 38 * t))), 0, 1], [osc(0.6, (t) => 2300 + 260 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.6) * 0.05), 0.05, 1]], 0.01, 0.12);
const joueS = () => pile(0.35, [[pizz(76, 0.25, 1), 0, 0.5], [bande(0.1, 311400, () => 1500, 0.9, (t) => cloc(t, 0.1) * 0.5), 0, 1]], 0.002, 0.08);
const soupir = () => pile(1.0, [[bande(0.9, 311410, (t) => 1500 - 900 * t, 0.7, (t) => cloc(t, 0.9) ** 1.3 * 0.5), 0, 1]], 0.04, 0.3);
const manche = () => pile(0.4, [[bande(0.3, 311420, (t) => 1500 + 900 * t, 0.8, (t) => cloc(t, 0.3) * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 14 * t))), 0, 1]], 0.006, 0.08);
/** La console : quelques bips tout neufs, rien d'existant. */
const bips = () => { const b = buf(1.7); [72, 79, 76, 84, 76, 83, 88, 81, 77, 86].forEach((m, k) => ajouter(b, osc(0.09, () => mf(m), (t) => att(t, 0.003) * expo(t, 0.04) * 0.5, carre), 0.15 * k + (k % 3 === 2 ? 0.03 : 0), 0.6)); return passeBas(fondu(b, 0.002, 0.15), () => 5200); };
const grince = () => pile(0.6, [[osc(0.45, (t) => 260 + 90 * Math.sin(6 * t) + 60 * t, (t) => cloc(t, 0.45) * 0.2, (ph) => ((ph / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(210, 0.25, BOIS, 0.04), 0.3, 0.5]], 0.01, 0.12);

// ------------------------------------------------------------------ Deux petites mains
const porte = () => pile(1.0, [[osc(0.55, (t) => 210 + 130 * t + 24 * Math.sin(TAU * 6 * t), (t) => cloc(t, 0.55) * 0.12, (ph) => ((ph / TAU) % 1) ** 3 * 2 - 0.5), 0.05, 1], [coup(105, 0.04, 60), 0, 0.8], [clic(1700, 311500, 0.009), 0, 0.7], [bande(0.7, 311501, (t) => 700 + 500 * cloc(t, 0.7), 0.7, (t) => cloc(t, 0.7) * 0.35), 0.1, 1]], 0.002, 0.2);
const clochette = () => { const b = buf(1.5); [0, 0.13, 0.27, 0.44, 0.66].forEach((a, k) => ajouter(b, cloche(k % 2 ? 2217 : 2489, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4, brillance: 11000 }), a, 0.6 * 0.72 ** k)); return fondu(salle(b, 0.25, 0.84, 0.3), 0.001, 0.3); };
/** Une toute petite main qui se pose sur le bois. */
const mainS = (f: number, g: number) => pile(0.3, [[coup(f, 0.024, 60), 0, 1], [clic(1300, g, 0.01), 0, 0.6], [cloche(f * 1.6, 0.16, BOIS, 0.025), 0, 0.4]], 0.001, 0.07);
const jouet = () => pile(0.8, [[clic(1700, 311520, 0.008), 0, 0.9], [cloche(430, 0.2, BOIS, 0.03, { frappe: 0.6 }), 0, 0.6], [roulette(311521, 1700), 0.06, 0.8]], 0.001, 0.12);
const centime = (f: number, g: number) => pile(0.55, [[cloche(f, 0.4, METAL, 0.05, { frappe: 0.6, brillance: 10000 }), 0, 0.7], [cloche(f * 1.015, 0.3, METAL, 0.035), 0.07, 0.4], [cloche(f * 1.03, 0.2, METAL, 0.025), 0.12, 0.28], [clic(3900, g, 0.004), 0, 0.4], [coup(260, 0.01, 60), 0, 0.3]], 0.001, 0.12);
/** Son frère : le balancier s'arrête, il ne reste qu'un battement de cœur. */
const coeur = () => pile(1.5, [[coup(58, 0.11, 34), 0, 1], [coup(50, 0.13, 26), 0.24, 0.8], [cloche(110, 1.2, PARTIELS_CHAUDE, 0.36), 0, 0.3]], 0.002, 0.4);

// ------------------------------------------------------------------ La tirelire, les bocaux vides
const cochon = () => { const b = buf(1.4), r = rng(311600); ajouter(b, coup(140, 0.05, 90), 0, 0.9); ajouter(b, clic(2400, 311601, 0.014), 0, 1); for (let k = 0; k < 14; k++) ajouter(b, cloche(1100 + 2300 * r(), 0.3, VERRE, 0.04 + 0.03 * r(), { frappe: 0.6 }), 0.004 + 0.2 * r() ** 2, 0.34); for (let k = 0; k < 16; k++) ajouter(b, cloche(2500 + 1200 * r(), 0.25, METAL, 0.03, { frappe: 0.4 }), 0.1 + 0.8 * r(), 0.16); return fondu(b, 0.0005, 0.3); };
const couette = () => pile(0.8, [[bande(0.65, 311610, (t) => 700 + 1100 * cloc(t, 0.65), 0.7, (t) => cloc(t, 0.65) ** 1.1 * 0.8), 0, 1]], 0.01, 0.15);
/** Douze verres vides qui se touchent à peine. */
const verres = () => { const b = buf(1.3); [79, 83, 76, 86, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, VERRE, 0.16, { frappe: 0.25 }), 0.09 * k, 0.4 * 0.86 ** k)); return fondu(salle(b, 0.3, 0.84, 0.3), 0.001, 0.35); };

// ------------------------------------------------------------------ L'EFFET : le frère de lumière
const pop = () => pile(1.7, [[osc(0.1, (t) => 300 + 3400 * t, (t) => cloc(t, 0.1) * 0.6), 0, 1], [salle(eclat([74, 81, 86, 90, 93], 0.06, 1.5, 0.3, 0.34), 0.35, 0.85, 0.2), 0.05, 1], [nappe([mf(62), mf(69), mf(74)], 1.5, { att: 0.12, rel: 0.7, coupe: 2600, vol: 0.4 }), 0.05, 0.7]], 0.001, 0.5);
/** Deux enfants qui rient tout bas, sans un mot : l'un est loin, comme derrière une vitre. */
const rires = () => { const b = buf(1.9), r = rng(311700); for (let v = 0; v < 2; v++) { const f = [440, 330][v]; for (let k = 0; k < 7; k++) { const a = 0.04 + v * 0.13 + k * (0.17 + 0.02 * v) + 0.02 * r(), d = 0.12; ajouter(b, chant((t) => f * (1.14 - 0.03 * k) * (1 + 0.1 * cloc(t, d)), d, v ? "oh" : "ah", { amp: (t) => cloc(t, d) ** 0.7, souffle: 0.4, vib: 0 }), a, (v ? 0.3 : 0.42) * (1 - 0.08 * k)); } } return fondu(salle(b, 0.4, 0.86, 0.3), 0.004, 0.3); };
const palit = () => pile(1.9, [[eclat([93, 90, 86, 81, 78, 74], 0.13, 1.8, 0.24, 0.32), 0, 1], [bande(1.3, 311710, (t) => 5200 - 3600 * t, 1, (t) => cloc(t, 1.3) * 0.2), 0, 1]], 0.002, 0.6);
const seul = () => pile(1.0, [[cloche(mf(57), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0, 0.6], [bande(0.6, 311720, () => 700, 0.7, (t) => cloc(t, 0.6) * 0.2), 0, 1]], 0.004, 0.35);

// ------------------------------------------------------------------ Il en reste une
const poseS = () => pile(0.5, [[cloche(190, 0.24, BOIS, 0.045, { frappe: 0.8 }), 0, 0.9], [coup(100, 0.04, 60), 0, 0.8], [clic(1500, 311800, 0.01), 0, 0.5]], 0.001, 0.12);
const liasse = () => pile(0.5, [[bande(0.3, 311810, (t) => 2600 + 2600 * t, 0.8, (t) => cloc(t, 0.3) * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 26 * t))), 0, 1], [coup(170, 0.02, 60), 0.2, 0.6]], 0.003, 0.1);
const dernier = () => fondu(salle(pile(1.9, [[nappe([mf(62), mf(66), mf(69)], 1.6, { att: 0.4, rel: 0.7, coupe: 2200, vol: 0.45 }), 0, 0.9], [eclat([78, 81, 86], 0.16, 1.5, 0.34, 0.36), 0.2, 1]], 0.01, 0.5), 0.3, 0.85, 0.3), 0.01, 0.6);
const ouvre = () => { const b = buf(2.4); ajouter(b, osc(0.1, (t) => 260 + 2600 * t, (t) => cloc(t, 0.1) * 0.6), 0); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(74)], 2.1, { att: 0.06, rel: 0.9, coupe: 3200, vol: 0.6 }), 0.05, 0.9); ajouter(b, eclat([74, 78, 81, 86, 90, 93], 0.07, 1.8, 0.36, 0.26), 0.06); return fondu(salle(b, 0.35, 0.86, 0.4), 0.002, 0.7); };
const uni = () => pile(1.2, [[bande(0.4, 311820, (t) => 900 + 5200 * t, 0.9, (t) => cloc(t, 0.4) * 0.4), 0, 1], [cloche(mf(74), 0.9, PARTIELS_CHAUDE, 0.3), 0.26, 0.5], [cloche(mf(81), 0.9, PARTIELS_CHAUDE, 0.3), 0.27, 0.4]], 0.01, 0.35);
const fete = () => { const b = buf(1.9), r = rng(311830); for (let v = 0; v < 2; v++) { const f = [470, 350][v]; for (let k = 0; k < 9; k++) { const a = 0.03 + v * 0.08 + k * (0.155 + 0.02 * v) + 0.02 * r(), d = 0.12; if (a > 1.7) break; ajouter(b, chant((t) => f * (1.18 - 0.03 * k) * (1 + 0.12 * cloc(t, d)), d, "ah", { amp: (t) => cloc(t, d) ** 0.7, souffle: 0.35, vib: 0 }), a, 0.42 * (1 - 0.06 * k)); } } return fondu(salle(b, 0.14, 0.78, 0.1), 0.004, 0.2); };
/** Les aiguilles s'emballent, puis se calment : le temps passe sans qu'on le voie. */
const aiguilles = () => { const b = buf(2.4); let a = 0; for (let k = 0; a < 2.2; k++) { ajouter(b, clic(k % 2 ? 2500 : 3200, 311840 + k, 0.004), a, 0.6); ajouter(b, cloche(k % 2 ? 900 : 1150, 0.08, BOIS, 0.012), a, 0.3); a += 0.05 + 0.12 * Math.abs(a - 1.1) / 1.1; } return fondu(b, 0.001, 0.2); };
const question = () => { const b = buf(1.6); [69, 74, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
/** Des dizaines d'horloges qui ne sont pas d'accord, et une grosse qui les met d'accord. */
function boutique() { const v = vent(8, 311900, 300), out = new Float32Array(v.length), r = rng(311901); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.26; for (let h = 0; h < 5; h++) { const p = 8 / [16, 20, 32, 40, 24][h], f = 1500 + 420 * h, g = 0.1 - 0.012 * h, o = p * r(); for (let k = 0; k * p < 7.999; k++) dansBoucle(out, clic(f + (k % 2 ? 300 : 0), 311910 + h * 100 + k, 0.0035), k * p + o, g); } for (let k = 0; k < 8; k++) dansBoucle(out, cloche(k % 2 ? 150 : 172, 0.35, BOIS, 0.05, { frappe: 0.5 }), k + 0.02, 0.24); return out; }
const goutteB = (f: number) => osc(0.14, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));
function pluie() { const v = vent(8, 311950, 2300), out = new Float32Array(v.length), r = rng(311951); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.55; for (let k = 0; k < 130; k++) dansBoucle(out, bande(0.02, 311952 + k, () => 2000 + 3600 * r(), 1.6, (t) => expo(t, 0.005)), 7.95 * r(), 0.28 * r()); for (let k = 0; k < 26; k++) dansBoucle(out, goutteB(500 + 900 * r()), 7.9 * r(), 0.1 * r()); return passeBas(out, () => 5600); }
function rue() { const v = vent(8, 312000, 520), m = murmure(8, 312001, 8), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.5 + (m[i] ?? 0) * 0.16; return out; }
function cantine() { const v = vent(8, 312050, 600), m = murmure(8, 312051, 18), out = new Float32Array(v.length), r = rng(312052); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.2 + (m[i] ?? 0) * 0.5; for (let k = 0; k < 16; k++) dansBoucle(out, cloche(1500 + 1800 * r(), 0.25, METAL, 0.03), 7.7 * r(), 0.09); return out; }

export function genererHorlogerie(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("boutique", boutique()); w("pluie", pluie()); w("rue", rue()); w("cantine", cantine());
  w("file", file()); w("roule", roule()); w("piece-1", pieceS(3050, 311061)); w("piece-2", pieceS(3380, 311063)); w("piece-3", pieceS(2790, 311065)); w("claque", claque()); w("etiquette", etiquette()); w("tire", tire()); w("brille", brille()); w("plonge", plonge()); w("couvercle", couvercle());
  w("grue", grue()); w("echelle", echelle()); w("tape", tape()); w("billet", billet()); w("faiblit", faiblit()); w("trois", trois()); w("balancier", balancier()); w("tock", tock());
  w("cligne", cligne()); w("plateau", plateau()); w("juste", juste()); w("sonnerie", sonnerie()); [74, 78, 81, 86].forEach((m, i) => w(`bocal-${i + 1}`, bocal(m))); w("vide", vide()); w("doigt", doigt()); w("pas-1", pas(120, 311320)); w("pas-2", pas(138, 311322)); w("trotte-1", pas(230, 311324)); w("trotte-2", pas(262, 311326));
  w("roulette-1", roulette(311430, 1500)); w("roulette-2", roulette(311432, 1850)); w("joue", joueS()); w("soupir", soupir()); w("manche", manche()); w("bips", bips()); w("grince", grince());
  w("porte", porte()); w("clochette", clochette()); w("main-1", mainS(170, 311510)); w("main-2", mainS(196, 311512)); w("jouet", jouet()); w("centime-1", centime(2350, 311530)); w("centime-2", centime(2620, 311532)); w("centime-3", centime(2180, 311534)); w("coeur", coeur());
  w("cochon", cochon()); w("couette", couette()); w("verres", verres()); w("pop", pop()); w("rires", rires()); w("palit", palit()); w("seul", seul());
  w("pose", poseS()); w("liasse", liasse()); w("dernier", dernier()); w("ouvre", ouvre()); w("uni", uni()); w("fete", fete()); w("aiguilles", aiguilles()); w("question", question());
}
