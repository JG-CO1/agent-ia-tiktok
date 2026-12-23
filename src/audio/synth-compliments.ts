/**
 * Bruitages du Short « On paye tout en compliments » (compliments) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot,
 * aucune imitation d'un son existant).
 *   CRÂNE : brille, couine, mouche, patine, chute-mouche ; MACHINE : faux, gyro, tic, avale, vrai, caisse, cliquette ; FOULE : hoquet, extase, hourra, applaus ;
 *   COMPTOIR : baguette-vol, croque, toc, fermoir, mite, goutte, degonde, piece-sort, piece-roule, piece-tombe ;
 *   ROSE : talon-a/b, paillettes, coude, sanglot, jets, roulettes, lunettes, klaxon, caddie ; KÉVIN : tampon, roucoule, ronfle, carton, soupir ;
 *   LOYER : papier, porte, sting, oreille-a/b, flatte, miroir ; VÉRITÉ : clochette, pas-a/b, pose, chiffon, larme ;
 *   AVALANCHE : tremble, montee, BOUM, avalanche, bond, glisse, sel, retombe, tete, monnaie ; FIN : coeur, battement, scintille, croissant, fin ; whoosh, pop, triste.
 *   Boucles (8 s, sans raccord) : fournil (four, bavardages), rue (moineaux), palier (pendule), mie (pains qui se tassent).
 * Générés par `npx tsx scripts/gen-sfx-compliments.ts` dans video/public/sfx/compliments/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, pasPierre, marimba, pizz, riser, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], PIECE: Partiel[] = [[1, 1, 1], [1.52, 0.6, 0.8], [2.63, 0.4, 0.5], [4.1, 0.2, 0.3]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scieOnde = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
/** Voyelle chantée par des formants (jamais un mot). */
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Array<[number, number, number]>) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }
const A: Array<[number, number, number]> = [[750, 1, 5], [1250, 0.7, 6], [2600, 0.15, 9]], OU: Array<[number, number, number]> = [[400, 1, 5], [820, 0.6, 7], [2500, 0.1, 9]];
const tinte = (f: number, tau = 0.12, d = 0.6) => cloche(f, d, PIECE, tau, { frappe: 0.4 });

// ------------------------------------------------------------------ Le crâne
const brille = () => fait(1.0, (b) => { [79, 84, 88, 91, 96].forEach((m, k) => ajouter(b, cloche(midi(m), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.15 }), k * 0.045, 0.6 - 0.05 * k)); ajouter(b, aigu(0.5, 61000, (t) => bosse(t, 0.5, 1.4) * 0.14), 0); }, { h: 0.35, r: 0.4 });
/** un doigt sur une surface trop propre */
const couine = (f: number, g: number) => fait(0.4, (b) => { ajouter(b, osc(0.32, (t) => f * (1 + 0.45 * Math.sin((Math.PI * t) / 0.32) + 0.03 * Math.sin(TAU * 38 * t)), (t) => bosse(t, 0.32, 0.8) * 0.6, gorge), 0); ajouter(b, bande(0.3, g, () => f * 2.1, 3, (t) => bosse(t, 0.3) * 0.5), 0); }, { h: 0.12 });
const mouche = (d: number) => fait(d, (b) => ajouter(b, passeBas(osc(d, (t) => 205 + 26 * Math.sin(TAU * 2.3 * t) + 14 * Math.sin(TAU * 7 * t), (t) => att(t, 0.05) * lisse((d - t) / 0.12) * (0.6 + 0.4 * Math.sin(TAU * 4.1 * t + 1)), scieOnde), () => 2600), 0), { h: 0.08 });
/** patinage : la mouche perd l'adhérence, trois dérapages de plus en plus longs, une glissade */
const patine = () => fait(1.25, (b) => { for (const [k, [a, d]] of ([[0, 0.12], [0.17, 0.15], [0.38, 0.2]] as Array<[number, number]>).entries()) ajouter(b, osc(d, (t) => 1500 + 420 * k - 2600 * t + 60 * Math.sin(TAU * 60 * t), (t) => bosse(t, d, 0.6) * 0.55, scieOnde), a); ajouter(b, osc(0.6, (t) => 2300 * 2 ** (-1.7 * (t / 0.6)) * (1 + 0.02 * Math.sin(TAU * 30 * t)), (t) => bosse(t, 0.6, 0.7) * 0.5, gorge), 0.62); ajouter(b, bande(0.6, 61100, (t) => 5200 - 5000 * t, 2, (t) => bosse(t, 0.6) * 0.45), 0.62); }, { h: 0.14 });
const chuteMouche = () => fait(0.5, (b) => { ajouter(b, osc(0.26, (t) => 1300 * 2 ** (-2.2 * (t / 0.26)), (t) => bosse(t, 0.26, 0.6) * 0.5), 0); ajouter(b, cloche(520, 0.15, BOIS, 0.02, { frappe: 0.7 }), 0.28, 0.6); });

// ------------------------------------------------------------------ La machine à vérifier
/** FAUX : deux coups de corne grasse, vexants */
const faux = () => fait(0.95, (b) => { for (const a of [0, 0.36]) for (const f of [116, 123.5, 174]) ajouter(b, passeBas(osc(0.3, (t) => f * (1 - 0.05 * t), (t) => att(t, 0.004) * lisse((0.3 - t) / 0.05) * 0.5, scieOnde), () => 1900), a); ajouter(b, bruit(0.05, 62000, () => 2400, (t) => expo(t, 0.01)), 0, 0.8); for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.6, 1.8); }, { h: 0.25, r: 0.25 });
const gyro = () => fait(1.9, (b) => ajouter(b, osc(1.8, (t) => 560 + 210 * Math.sin(TAU * 1.45 * t - 1.2), (t) => att(t, 0.05) * lisse((1.8 - t) / 0.4) * 0.5, gorge), 0), { h: 0.4, decay: 0.84, queue: 0.4, r: 0.4 });
const tic = (f: number) => fait(0.12, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.5, brillance: 3800 }), 0), { h: 0.35, decay: 0.82, queue: 0.35 });
/** le pavillon avale le compliment */
const avale = () => fait(0.5, (b) => { ajouter(b, osc(0.34, (t) => 260 + 900 * lisse(t / 0.3), (t) => bosse(t, 0.34, 0.8) * 0.6, gorge), 0); ajouter(b, bande(0.34, 62200, (t) => 700 + 3800 * (t / 0.34), 1.4, (t) => (t / 0.34) ** 2 * 0.8), 0); ajouter(b, osc(0.09, (t) => 420 + 1500 * lisse(t / 0.06), (t) => att(t, 0.001) * expo(t, 0.022), gorge), 0.35, 0.9); });
const vrai = () => fait(0.9, (b) => { [[0, 84], [0.09, 88], [0.18, 91]].forEach(([a, m]) => { ajouter(b, cloche(midi(m), 0.7, PARTIELS_CHAUDE, 0.2, { frappe: 0.3 }), a, 0.7); ajouter(b, marimba(m - 12, 0.5, 1), a, 0.4); }); }, { h: 0.3, r: 0.4 });
const caisse = () => fait(0.8, (b) => { for (let k = 0; k < 5; k++) ajouter(b, cloche(900 + 170 * k, 0.08, BOIS, 0.01, { frappe: 0.7, brillance: 5000 }), k * 0.032, 0.6); ajouter(b, tinte(2350, 0.24, 0.6), 0.18, 0.9); ajouter(b, tinte(3130, 0.2, 0.5), 0.2, 0.5); ajouter(b, bruit(0.12, 62400, () => 900, (t) => expo(t, 0.03) * 1.3), 0.24); }, { h: 0.25, r: 0.3 });
const cliquette = () => fait(0.6, (b) => { const r = rng(62500); for (let k = 0; k < 9; k++) ajouter(b, cloche(1000 + 900 * r(), 0.06, BOIS, 0.01, { frappe: 0.7, brillance: 5200 }), k * 0.055, 0.35 + 0.4 * r()); });

// ------------------------------------------------------------------ La foule
const hoquet = () => fait(0.8, (b) => { const r = rng(63000); for (let k = 0; k < 6; k++) { const d = 0.32 + 0.14 * r(), f = k % 2 ? 330 + 140 * r() : 170 + 60 * r(); ajouter(b, voyelle(d, (t) => f * (1 + 0.5 * lisse(t / d)), (t) => (t / d) ** 1.2 * lisse((d - t) / 0.03), A), 0.05 * r(), 0.6); ajouter(b, bande(d, 63010 + k, (t) => 1400 + 2600 * (t / d), 1.3, (t) => (t / d) ** 1.4 * lisse((d - t) / 0.03) * 0.5), 0.05 * r()); } }, { h: 0.3, a: 0.01 });
const extase = () => fait(1.5, (b) => { const r = rng(63100); for (let k = 0; k < 8; k++) { const d = 0.9 + 0.35 * r(), f = k % 3 ? 290 + 150 * r() : 140 + 50 * r(); ajouter(b, voyelle(d, (t) => f * (1.25 - 0.35 * lisse(t / d) + 0.012 * Math.sin(TAU * 5.5 * t + k)), (t) => bosse(t, d, 0.9), k % 2 ? A : OU), 0.12 * r(), 0.6); } }, { h: 0.35, a: 0.02, r: 0.4 });
/** « Wouhou ! » : dix voix qui montent, chacune avec son petit retard. */
const hourra = () => fait(1.5, (b) => { const r = rng(63150); for (let k = 0; k < 10; k++) { const d = 0.55 + 0.35 * r(), f = k % 3 ? 300 + 170 * r() : 150 + 60 * r(); ajouter(b, voyelle(d, (t) => f * (0.85 + 0.6 * lisse(t / (d * 0.55)) - 0.2 * lisse((t - d * 0.6) / (d * 0.4))), (t) => lisse(t / 0.05) * lisse((d - t) / (d * 0.45)), k % 2 ? A : OU), 0.045 * k + 0.06 * r(), 0.6); } }, { h: 0.33, a: 0.02, r: 0.35 });
const applaus = () => fait(1.3, (b) => { const r = rng(63200); for (let k = 0; k < 30; k++) ajouter(b, bande(0.05, 63201 + k, () => 800 + 1400 * r(), 1.1, (t) => att(t, 0.001) * expo(t, 0.011)), 1.15 * (k / 30) + 0.03 * r(), 0.45 + 0.5 * r()); }, { h: 0.28, r: 0.3 });

// ------------------------------------------------------------------ Le comptoir
const whoosh = (d: number, g: number) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 380 + 1900 * bosse(t, d), 1, (t) => bosse(t, d, 1.6)), 0), { h: 0.15, a: 0.01, r: 0.12 });
/** croûte qui craque */
const croque = (sec: number, n: number, g: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + 1 + k, () => 1100 + 3300 * r(), 1.6, (t) => att(t, 0.0006) * expo(t, 0.005 + 0.006 * r())), (sec - 0.05) * r() ** 1.5, 0.4 + 0.7 * r()); ajouter(b, bruit(0.12, g + 90, () => 520, (t) => att(t, 0.002) * expo(t, 0.03) * 1.3), 0); }, { h: 0.12 });
const toc = (f: number) => fait(0.25, (b) => { ajouter(b, cloche(f, 0.2, BOIS, 0.035, { frappe: 0.7, brillance: 3000 }), 0, 1); ajouter(b, bruit(0.08, 64050, () => 600, (t) => expo(t, 0.018)), 0); });
const fermoir = () => fait(0.4, (b) => { ajouter(b, cloche(1750, 0.1, BOIS, 0.012, { frappe: 0.8, brillance: 6000 }), 0, 0.9); ajouter(b, tinte(2900, 0.06, 0.25), 0.015, 0.5); ajouter(b, bande(0.22, 64100, (t) => 900 + 2200 * t, 1.2, (t) => bosse(t, 0.22) * 0.5), 0.06); });
const mite = () => fait(0.9, (b) => { for (let k = 0; k < 15; k++) ajouter(b, bande(0.035, 64200 + k, () => 1900 + 300 * (k % 2), 1.6, (t) => bosse(t, 0.035, 1.2)), k * 0.055 + 0.006 * (k % 3), 0.75 - 0.03 * k); }, { h: 0.1 });
const goutte = () => fait(0.3, (b) => ajouter(b, osc(0.12, (t) => 620 + 1500 * lisse(t / 0.09), (t) => bosse(t, 0.12, 1.3)), 0), { h: 0.3 });
/** la porte lâche : gond qui casse, bois qui penche, un petit grincement gêné */
const degonde = () => fait(1.3, (b) => { ajouter(b, tinte(1480, 0.1, 0.4), 0, 0.8); ajouter(b, bruit(0.2, 64300, () => 900, (t) => att(t, 0.001) * expo(t, 0.05) * 1.8), 0.02); ajouter(b, osc(0.3, (t) => 75 + 120 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.1) * 1.1), 0.03); ajouter(b, passeBas(osc(0.8, (t) => 190 + 130 * Math.sin(TAU * 1.1 * t) + 18 * Math.sin(TAU * 27 * t), (t) => bosse(t, 0.8, 0.8) * (0.55 + 0.45 * Math.sin(TAU * 41 * t)) * 0.5, scieOnde), () => 2200), 0.3); [0.5, 0.72].forEach((a, k) => ajouter(b, tinte(2100 - 200 * k, 0.05, 0.3), a, 0.35)); });
const pieceSort = () => fait(0.5, (b) => { ajouter(b, cloche(700, 0.1, BOIS, 0.014, { frappe: 0.7, brillance: 4200 }), 0, 0.8); ajouter(b, tinte(3300, 0.13, 0.4), 0.11, 0.8); });
const pieceRoule = (sec: number) => fait(sec, (b) => { ajouter(b, bande(sec, 64500, (t) => 3400 - 900 * (t / sec), 4, (t) => att(t, 0.03) * lisse((sec - t) / 0.06) * (0.55 + 0.45 * Math.sin(TAU * (15 - 5 * (t / sec)) * t)) * 0.9), 0); ajouter(b, osc(sec, (t) => 3150 - 260 * (t / sec), (t) => att(t, 0.03) * lisse((sec - t) / 0.06) * (0.5 + 0.5 * Math.sin(TAU * (15 - 5 * (t / sec)) * t)) * 0.13), 0); }, { h: 0.1, r: 0.05 });
const pieceTombe = () => fait(1.0, (b) => { [0, 0.21, 0.36, 0.46, 0.53, 0.58, 0.62].forEach((a, k) => ajouter(b, tinte(3250 + 40 * k, 0.09, 0.35), a, 0.95 * 0.76 ** k)); }, { h: 0.3 });

// ------------------------------------------------------------------ Mamie Rose
const talon = (f: number) => fait(0.2, (b) => { ajouter(b, cloche(f, 0.1, BOIS, 0.014, { frappe: 0.8, brillance: 5200 }), 0, 1); ajouter(b, bruit(0.05, 65000, () => 1000, (t) => expo(t, 0.01)), 0, 0.7); }, { h: 0.3 });
const paillettes = () => fait(1.1, (b) => { const r = rng(65100); for (let k = 0; k < 22; k++) ajouter(b, cloche(2900 + 3200 * r(), 0.3, PARTIELS_CHAUDE, 0.05, { frappe: 0.2 }), 0.8 * (k / 22) + 0.02 * r(), 0.25 + 0.3 * r()); }, { h: 0.4, r: 0.4 });
const sanglot = () => fait(1.0, (b) => { for (const [a, d, f] of [[0, 0.2, 230], [0.24, 0.18, 260], [0.46, 0.45, 290]]) ajouter(b, voyelle(d, (t) => f * (1.2 - 0.4 * (t / d) + 0.05 * Math.sin(TAU * 9 * t)), (t) => bosse(t, d, 0.7), OU), a, 0.9); }, { h: 0.2 });
const jets = () => fait(1.4, (b) => { const r = rng(65300); ajouter(b, bande(1.25, 65301, (t) => 2300 + 500 * Math.sin(TAU * 9 * t), 0.9, (t) => att(t, 0.05) * lisse((1.25 - t) / 0.35)), 0, 0.75); for (let k = 0; k < 34; k++) { const f = 800 + 1500 * r(), d = 0.04 + 0.05 * r(); ajouter(b, osc(d, (t) => f * (1 + 6 * t), (t) => bosse(t, d, 1.2)), 0.1 + 1.1 * r(), 0.2 + 0.3 * r()); } });
const roulettes = () => fait(1.3, (b) => { ajouter(b, bruit(1.25, 65400, () => 420, (t) => bosse(t, 1.25, 0.5) * (0.65 + 0.35 * Math.sin(TAU * 17 * t)) * 1.7), 0); ajouter(b, osc(1.2, (t) => 1250 + 160 * Math.sin(TAU * 2.6 * t), (t) => bosse(t, 1.2, 0.5) * Math.max(0, Math.sin(TAU * 2.6 * t)) ** 2 * 0.22, gorge), 0); for (let k = 0; k < 7; k++) ajouter(b, cloche(480 + 60 * (k % 3), 0.2, PARTIELS_BRONZE, 0.04, { frappe: 0.6 }), 0.08 + k * 0.17, 0.4); });
const lunettes = () => fait(0.8, (b) => { ajouter(b, cloche(1900, 0.08, BOIS, 0.01, { frappe: 0.8, brillance: 6000 }), 0, 0.9); ajouter(b, cloche(1500, 0.08, BOIS, 0.01, { frappe: 0.8, brillance: 6000 }), 0.07, 0.8); ajouter(b, cloche(midi(96), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.1 }), 0.17, 0.5); ajouter(b, cloche(midi(103), 0.5, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0.21, 0.35); }, { h: 0.35 });
/** corne de vieille auto, à poire */
const klaxon = () => fait(0.85, (b) => { for (const [a, d] of [[0, 0.17], [0.26, 0.4]]) { const s = osc(d, (t) => 245 + 60 * lisse(t / 0.04) - 34 * lisse((t - d + 0.09) / 0.09), (t) => att(t, 0.01) * lisse((d - t) / 0.06), glotte); ajouter(b, filtreBande(s, 620, 3), a, 1.1); ajouter(b, filtreBande(s, 1350, 4), a, 0.9); } }, { h: 0.3 });
const caddie = () => fait(1.6, (b) => { ajouter(b, bruit(1.5, 65700, () => 700, (t) => bosse(t, 1.5, 0.5) * (0.7 + 0.3 * Math.sin(TAU * 23 * t)) * 1.1), 0); for (let k = 0; k < 4; k++) ajouter(b, osc(0.2, (t) => 1500 + 500 * Math.sin((Math.PI * t) / 0.2), (t) => bosse(t, 0.2) * 0.28, gorge), 0.1 + k * 0.37); const r = rng(65710); for (let k = 0; k < 22; k++) ajouter(b, tinte(1700 + 1600 * r(), 0.02, 0.1), 1.45 * r(), 0.16); });

// ------------------------------------------------------------------ Kévin
const tampon = () => fait(0.4, (b) => { ajouter(b, bruit(0.09, 66000, () => 1300, (t) => att(t, 0.001) * expo(t, 0.018) * 1.9), 0); ajouter(b, osc(0.16, (t) => 130 + 160 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bande(0.08, 66001, () => 3400, 1.2, (t) => expo(t, 0.014) * 0.7), 0.01); }, { h: 0.16 });
const roucoule = () => fait(0.9, (b) => { for (const [a, d, f] of [[0, 0.2, 370], [0.26, 0.45, 340]]) ajouter(b, osc(d, (t) => f * (1 + 0.1 * Math.sin((Math.PI * t) / d) + 0.045 * Math.sin(TAU * 27 * t)), (t) => bosse(t, d, 0.6) * (0.65 + 0.35 * Math.sin(TAU * 27 * t)), gorge), a, 0.8); });
const ronfle = () => fait(1.5, (b) => { ajouter(b, filtreBande(osc(0.7, () => 62, (t) => bosse(t, 0.7, 0.7) * (0.5 + 0.5 * Math.sin(TAU * 31 * t)), scieOnde), 380, 1.2), 0, 1.8); ajouter(b, bande(0.6, 66200, (t) => 900 + 700 * t, 1.6, (t) => bosse(t, 0.6)), 0.05, 0.35); ajouter(b, osc(0.5, (t) => 900 - 420 * (t / 0.5), (t) => bosse(t, 0.5) * 0.18), 0.85); ajouter(b, bande(0.5, 66210, (t) => 1500 - 900 * t, 2, (t) => bosse(t, 0.5) * 0.4), 0.85); }, { h: 0.14 });
const carton = () => fait(0.6, (b) => { const r = rng(66300); for (let k = 0; k < 16; k++) ajouter(b, bande(0.05, 66301 + k, () => 700 + 1500 * r(), 1.1, (t) => att(t, 0.002) * expo(t, 0.014)), 0.5 * r(), 0.4 + 0.5 * r()); ajouter(b, bruit(0.2, 66330, () => 330, (t) => expo(t, 0.05) * 1.5), 0); });
const soupir = () => fait(0.9, (b) => { ajouter(b, bande(0.85, 66400, (t) => 1100 - 700 * (t / 0.85), 1.1, (t) => att(t, 0.06) * lisse((0.85 - t) / 0.5)), 0); ajouter(b, osc(0.8, (t) => 230 * 2 ** (-1.0 * (t / 0.8)), (t) => bosse(t, 0.8) * 0.25, gorge), 0); }, { a: 0.02 });

// ------------------------------------------------------------------ Le loyer
const papier = () => fait(0.5, (b) => { const r = rng(67000); ajouter(b, bande(0.2, 67001, (t) => 1500 + 7000 * t, 1, (t) => bosse(t, 0.2, 1.1)), 0); for (let k = 0; k < 9; k++) ajouter(b, bande(0.04, 67010 + k, () => 2200 + 3400 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.012)), 0.05 + 0.35 * r(), 0.3 + 0.5 * r()); });
const porte = () => fait(1.0, (b) => { ajouter(b, cloche(620, 0.12, BOIS, 0.02, { frappe: 0.8, brillance: 4200 }), 0, 0.9); ajouter(b, passeBas(osc(0.55, (t) => 150 + 190 * lisse(t / 0.5) + 12 * Math.sin(TAU * 23 * t), (t) => bosse(t, 0.55, 0.7) * (0.5 + 0.5 * Math.sin(TAU * 37 * t)) * 0.6, scieOnde), () => 1900), 0.05); ajouter(b, bruit(0.2, 67100, () => 320, (t) => expo(t, 0.05) * 1.7), 0.5); }, { h: 0.4, decay: 0.84, queue: 0.4, r: 0.4 });
const sting = () => fait(1.1, (b) => { for (const [a, f, d] of [[0, 156, 0.24], [0.28, 110, 0.55]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.05 * lisse(t / d)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.5)), glotte), () => 1500), a); }, { h: 0.25 });
const oreille = (m: number) => fait(0.4, (b) => { ajouter(b, osc(0.14, (t) => midi(m) * (1 + 0.35 * Math.sin((Math.PI * t) / 0.14)), (t) => att(t, 0.002) * expo(t, 0.05), gorge), 0, 0.9); ajouter(b, marimba(m + 12, 0.35, 1), 0, 0.6); });
const flatte = () => fait(1.3, (b) => { [72, 76, 79, 84, 88, 91, 96].forEach((m, k) => ajouter(b, cloche(midi(m), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.08 }), k * 0.07, 0.42)); }, { h: 0.45, decay: 0.85, queue: 0.4, r: 0.5 });

// ------------------------------------------------------------------ Un truc vrai
const clochette = () => fait(1.0, (b) => { ajouter(b, cloche(1960, 0.9, PARTIELS_BRONZE, 0.2, { frappe: 0.4 }), 0, 0.8); ajouter(b, cloche(2330, 0.7, PARTIELS_BRONZE, 0.16, { frappe: 0.4 }), 0.13, 0.6); ajouter(b, cloche(1960, 0.6, PARTIELS_BRONZE, 0.14, { frappe: 0.3 }), 0.3, 0.3); }, { h: 0.35, r: 0.4 });
const pose = () => fait(0.4, (b) => { ajouter(b, bruit(0.15, 68100, () => 420, (t) => att(t, 0.002) * expo(t, 0.04) * 1.6), 0); ajouter(b, tinte(2500, 0.05, 0.25), 0.02, 0.3); });
const chiffon = () => fait(0.8, (b) => { for (const [a, k] of [[0, 0], [0.24, 1], [0.48, 2]]) ajouter(b, bande(0.22, 68200 + k, (t) => (k % 2 ? 1500 + 2600 * t : 2100 - 2600 * t), 1.1, (t) => bosse(t, 0.22, 1.1)), a, 0.8); }, { h: 0.1 });
/** une larme, une seule : une goutte et sa note */
const larme = () => fait(2.0, (b) => { ajouter(b, osc(0.13, (t) => 780 + 1300 * lisse(t / 0.1), (t) => bosse(t, 0.13, 1.3) * 0.6), 0); ajouter(b, cloche(midi(81), 1.9, PARTIELS_CHAUDE, 0.6, { frappe: 0.05 }), 0.06, 0.8); ajouter(b, cloche(midi(88), 1.5, PARTIELS_CHAUDE, 0.45, { frappe: 0.03 }), 0.1, 0.25); }, { h: 0.6, decay: 0.88, queue: 0.6, r: 0.9 });

// ------------------------------------------------------------------ L'avalanche
/** la machine s'emballe : tôles, vis et ressorts, de plus en plus vite */
const tremble = (sec: number) => { const b = buf(sec), r = rng(69000); let a = 0; while (a < sec - 0.05) { const k = a / sec; ajouter(b, cloche(500 + 1500 * r(), 0.12, k > 0.5 && r() > 0.5 ? PIECE : BOIS, 0.02, { frappe: 0.7, brillance: 4800 }), a, 0.25 + 0.7 * k); a += 0.085 - 0.055 * k; } ajouter(b, bruit(sec, 69001, () => 260, (t) => (t / sec) ** 1.3 * (0.6 + 0.4 * Math.sin(TAU * 21 * t)) * 1.8), 0); ajouter(b, osc(sec, (t) => 180 * 3.4 ** (t / sec) * (1 + 0.03 * Math.sin(TAU * 17 * t)), (t) => (t / sec) ** 1.6 * 0.35, gorge), 0); return fondu(b, 0.02, 0.012); };
const montee = () => { const b = riser(1.2); ajouter(b, osc(1.2, (t) => 130 * 3.8 ** (t / 1.2), (t) => (t / 1.2) ** 2 * 0.4 * (0.6 + 0.4 * Math.sin(TAU * (6 + 14 * t) * t)), gorge), 0); return fondu(b, 0.02, 0.012); };
/** VRAI explose : grosse caisse, cloche énorme, gerbe de clochettes */
function boum() {
  const b = buf(2.4), r = rng(69200);
  ajouter(b, osc(1.0, (t) => 44 + 150 * expo(t, 0.04), (t) => att(t, 0.001) * expo(t, 0.24) * 1.7), 0); ajouter(b, bruit(0.7, 69201, (t) => 6000 * expo(t, 0.14) + 300, (t) => att(t, 0.001) * expo(t, 0.13) * 2), 0);
  [72, 76, 79, 84, 88].forEach((m, k) => { ajouter(b, cloche(midi(m), 1.8, PARTIELS_CHAUDE, 0.5, { frappe: 0.35 }), 0.01 * k, 0.55); ajouter(b, marimba(m - 12, 0.9, 1), 0.01 * k, 0.35); });
  for (let k = 0; k < 44; k++) ajouter(b, tinte(1900 + 3300 * r(), 0.05 + 0.08 * r(), 0.35), 0.05 + 1.1 * r() ** 1.5, 0.1 + 0.16 * r());
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.5, 1.8);
  return fondu(salle(b, 0.35, 0.86, 0.6), 0.0005, 0.9);
}
/** la vague de pains : grondement mou, croûtes par centaines, paniers qui roulent */
function avalanche(sec: number) {
  const b = buf(sec), r = rng(69300), env = (t: number) => att(t, 0.25) * lisse((sec - t) / 1.1);
  ajouter(b, bruit(sec, 69301, (t) => 240 + 160 * Math.sin(TAU * 0.7 * t), (t) => env(t) * (0.8 + 0.2 * Math.sin(TAU * 7 * t)) * 2.2), 0); ajouter(b, bande(sec, 69302, (t) => 900 + 500 * Math.sin(TAU * 0.9 * t), 0.7, (t) => env(t) * 0.7), 0);
  for (let k = 0; k < 330; k++) { const a = (sec - 0.2) * r(); ajouter(b, bande(0.035, 69310 + k, () => 900 + 3200 * r(), 1.5, (t) => att(t, 0.0006) * expo(t, 0.005 + 0.007 * r())), a, env(a) * (0.4 + 1.0 * r())); }
  for (let k = 0; k < 46; k++) { const a = (sec - 0.3) * r(); ajouter(b, cloche(190 + 260 * r(), 0.2, BOIS, 0.03, { frappe: 0.6, brillance: 2200 }), a, env(a) * 0.45); }
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.45, 1.5);
  return fondu(salle(b, 0.18, 0.8, 0.4), 0.01, 0.8);
}
const bond = () => fait(0.7, (b) => { ajouter(b, osc(0.42, (t) => 210 * (1 + 3.2 * lisse(t / 0.35)) * (1 + 0.1 * Math.sin(TAU * 15 * t)), (t) => att(t, 0.004) * bosse(t, 0.42, 0.7), gorge), 0); ajouter(b, bande(0.35, 69400, (t) => 700 + 3600 * t, 1, (t) => bosse(t, 0.35, 1.3) * 0.5), 0); ajouter(b, cloche(330, 0.2, BOIS, 0.04, { frappe: 0.7 }), 0.42, 0.9); });
const glisse = () => fait(1.6, (b) => { ajouter(b, bande(1.5, 69500, (t) => 1100 + 900 * Math.sin(TAU * 0.9 * t), 1.1, (t) => bosse(t, 1.5, 0.7)), 0); ajouter(b, osc(1.4, (t) => 520 + 260 * Math.sin(TAU * 0.9 * t), (t) => bosse(t, 1.4) * 0.12), 0); }, { a: 0.03, r: 0.3 });
const sel = () => fait(0.9, (b) => { for (let k = 0; k < 6; k++) { ajouter(b, bande(0.085, 69600 + k, () => 5200 + 700 * (k % 2), 1.3, (t) => bosse(t, 0.085, 1.4)), k * 0.135, 0.9); ajouter(b, aigu(0.05, 69620 + k, (t) => bosse(t, 0.05) * 0.35), k * 0.135 + 0.02); } }, { h: 0.08 });
const retombe = () => fait(1.4, (b) => { const r = rng(69700); for (let k = 0; k < 18; k++) { const a = 1.2 * (k / 18) ** 1.4; ajouter(b, bruit(0.09, 69701 + k, () => 500 + 700 * r(), (t) => att(t, 0.001) * expo(t, 0.018) * 1.4), a, (0.9 - 0.7 * (k / 18)) * (0.6 + 0.4 * r())); ajouter(b, bande(0.03, 69730 + k, () => 1500 + 2500 * r(), 1.5, (t) => expo(t, 0.006)), a, 0.5 - 0.3 * (k / 18)); } });
const pop = () => fait(0.3, (b) => { ajouter(b, osc(0.11, (t) => 240 + 1300 * lisse(t / 0.07), (t) => att(t, 0.001) * expo(t, 0.028), gorge), 0); ajouter(b, bruit(0.03, 69800, () => 2600, (t) => expo(t, 0.005)), 0); });

// ------------------------------------------------------------------ La fin
const coeur = () => fait(2.0, (b) => { [[0, 65], [0.1, 69], [0.2, 72], [0.32, 77], [0.46, 81]].forEach(([a, m]) => { ajouter(b, cloche(midi(m), 1.5, PARTIELS_CHAUDE, 0.45, { frappe: 0.06 }), a, 0.55); ajouter(b, marimba(m, 0.9, 1), a, 0.25); }); }, { h: 0.5, decay: 0.87, queue: 0.5, r: 0.7 });
const battement = () => fait(0.55, (b) => { for (const [a, v] of [[0, 1], [0.2, 0.7]]) ajouter(b, osc(0.2, (t) => 52 + 60 * expo(t, 0.02), (t) => att(t, 0.003) * expo(t, 0.055) * v), a); }, { h: 0.1 });
const croissantS = () => fait(0.5, (b) => { ajouter(b, bruit(0.12, 70200, () => 700, (t) => att(t, 0.001) * expo(t, 0.025) * 1.6), 0); ajouter(b, osc(0.12, (t) => 330 - 700 * t, (t) => bosse(t, 0.12) * 0.6, gorge), 0); ajouter(b, bande(0.05, 70201, () => 2600, 1.4, (t) => expo(t, 0.01)), 0.01, 0.6); });
const fin = () => fait(1.5, (b) => { [[0, 65], [0.13, 69], [0.26, 72], [0.52, 77]].forEach(([a, m]) => ajouter(b, marimba(m, 0.9, 1), a, 0.8)); ajouter(b, tinte(3300, 0.16, 0.5), 0.74, 0.35); }, { h: 0.3, r: 0.4 });
const triste = () => fait(1.1, (b) => { for (const [a, f, d] of [[0, 196, 0.26], [0.3, 165, 0.6]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.04 * lisse(t / d) + 0.012 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.03) * lisse((d - t) / (d * 0.5)), glotte), () => 1300), a, 0.9); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
function craquements(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) dansBoucle(out, bande(0.03, g + 1 + k, () => 900 + 3000 * r(), 1.6, (t) => att(t, 0.0006) * expo(t, 0.005 + 0.006 * r())), 8 * r(), v * (0.15 + 0.6 * r() ** 3)); }
function fournil() { const m = murmure(8, 71000, 9), v = vent(8, 71001, 210), out = new Float32Array(m.length), r = rng(71002); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.4 + v[i] * 0.3; craquements(out, 71010, 40, 0.4); for (let k = 0; k < 6; k++) dansBoucle(out, cloche(1500 + 1700 * r(), 0.3, PARTIELS_BRONZE, 0.05, { frappe: 0.4 }), 8 * r(), 0.05 + 0.05 * r()); return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 5600)); }
function rueS() { const v = vent(8, 71200, 430), out = new Float32Array(v.length), r = rng(71201); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.45; for (let k = 0; k < 11; k++) { const a = 8 * r(), f = 3000 + 1500 * r(), n = 2 + Math.floor(3 * r()); for (let j = 0; j < n; j++) dansBoucle(out, osc(0.07, (t) => f * (1 + 0.22 * Math.sin((Math.PI * t) / 0.07) - 0.03 * j), (t) => bosse(t, 0.07, 1.2)), a + j * 0.11, 0.1 + 0.08 * r()); } dansBoucle(out, bruit(2.6, 71220, () => 160, (t) => bosse(t, 2.6) * 1.3), 4.1, 0.5); return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 6500)); }
function palierS() { const v = vent(8, 71400, 200), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 8; k++) dansBoucle(out, salle(cloche(k % 2 ? 1040 : 1290, 0.2, BOIS, 0.025, { frappe: 0.6, brillance: 3600 }), 0.4, 0.84, 0.4), k, 0.22); return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 4800)); }
function mie() { const v = vent(8, 71600, 260), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.35; craquements(out, 71610, 120, 0.7); return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 5200)); }

export function genererCompliments(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("fournil", fournil()); w("rue", rueS()); w("palier", palierS()); w("mie", mie());
  w("brille", brille()); w("couine-a", couine(1150, 61050)); w("couine-b", couine(1420, 61060)); w("mouche", mouche(0.9)); w("patine", patine()); w("chute-mouche", chuteMouche());
  w("faux", faux()); w("gyro", gyro()); w("tic", tic(1500)); w("avale", avale()); w("vrai", vrai()); w("caisse", caisse()); w("cliquette", cliquette());
  w("hoquet", hoquet()); w("extase", extase()); w("hourra", hourra()); w("applaus", applaus());
  w("whoosh", whoosh(0.5, 64000)); w("croque", croque(0.35, 18, 64010)); w("toc-a", toc(410)); w("toc-b", toc(330)); w("fermoir", fermoir()); w("mite", mite()); w("goutte", goutte()); w("degonde", degonde()); w("piece-sort", pieceSort()); w("piece-roule", pieceRoule(1.4)); w("piece-tombe", pieceTombe());
  w("talon-a", talon(1250)); w("talon-b", talon(1080)); w("paillettes", paillettes()); w("sanglot", sanglot()); w("jets", jets()); w("roulettes", roulettes()); w("lunettes", lunettes()); w("klaxon", klaxon()); w("caddie", caddie());
  w("tampon", tampon()); w("roucoule", roucoule()); w("ronfle", ronfle()); w("carton", carton()); w("soupir", soupir());
  w("papier", papier()); w("porte", porte()); w("sting", sting()); w("oreille-a", oreille(64)); w("oreille-b", oreille(69)); w("flatte", flatte());
  w("clochette", clochette()); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3)); w("pose", pose()); w("chiffon", chiffon()); w("larme", larme());
  w("tremble", tremble(1.15)); w("montee", montee()); w("boum", boum()); w("avalanche", avalanche(3.6)); w("bond", bond()); w("glisse", glisse()); w("sel", sel()); w("retombe", retombe()); w("pop", pop());
  w("coeur", coeur()); w("battement", battement()); w("croissant", croissantS()); w("fin", fin()); w("triste", triste()); w("pizz", fait(0.4, (b) => ajouter(b, pizz(60, 0.35, 1), 0)));
}
