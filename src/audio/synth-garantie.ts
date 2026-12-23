/**
 * Bruitages du Short « Ma mère m'a ramené au magasin » (garantie) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune
 * imitation d'un son existant).
 *   CAISSE : bip, bip-grave, bulle, eclate, deroule, claque (la main sur le ticket), file (la file s'étonne), stylo, sonnette, tiroir ;
 *   DÉFAUTS : sac, tas-a…c, puanteur, bouton-a, bouton-b, allume, saute, fier ; IL MORD : grogne, croc, dechire, gant ;
 *   GARANTIE : basket, tampon, couic, gros-bouton, lanieres, choeur, ting ; PARFAIT : talons, tole, moteur, coeurs, hautbois ;
 *   RAYON : vitre, etiquette, promo, loupe, toc-vitre, tambourine, coupure ; NUIT : yeux, reveil, montee, lampe, vapeur, crepe, couverture, TREMBLE, neige, chat ;
 *   RETOUR : course, derape, fumee, tissu, roulettes, bon, bip-bon, triste, glisse, surprise, fin, whoosh, tic, sting.
 *   Boucles (8 s, sans raccord) : magasin (foule, néons, bips lointains), rayon (feutré), nuit (tic-tac, silence), parking (vent, neige).
 * Générés par `npx tsx scripts/gen-sfx-garantie.ts` dans video/public/sfx/garantie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, pizz, marimba, riser, PARTIELS_CHAUDE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.55, 0.6], [4.25, 0.3, 0.35], [6.63, 0.16, 0.2]], TOLE: Partiel[] = [[1, 1, 1], [1.41, 0.7, 0.8], [2.13, 0.6, 0.6], [3.37, 0.4, 0.4], [4.9, 0.25, 0.25]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scieOnde = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
const carre = (ph: number) => Math.tanh(4 * Math.sin(ph)) * 0.7;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
/** Voyelle chantée par des formants (jamais un mot). */
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Array<[number, number, number]>) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }
/** petit choc sourd : corps grave + claquement */
const choc = (f: number, v: number, g: number, mat = 1400) => { const b = buf(0.4); ajouter(b, osc(0.25, (t) => f + f * 1.6 * expo(t, 0.018), (t) => att(t, 0.001) * expo(t, 0.055)), 0, v); ajouter(b, bruit(0.12, g, () => mat, (t) => att(t, 0.0008) * expo(t, 0.02) * 1.5), 0, v); return b; };
const froisse = (sec: number, n: number, g: number, c0 = 2200, c1 = 3400) => { const b = buf(sec), r = rng(g); for (let k = 0; k < n; k++) ajouter(b, bande(0.06, g + 1 + k, () => c0 + c1 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.014)), (sec - 0.08) * r(), 0.3 + 0.5 * r()); return b; };

// ------------------------------------------------------------------ La caisse
const bip = (f: number, d: number) => fait(d + 0.1, (b) => { ajouter(b, passeBas(osc(d, () => f, (t) => att(t, 0.003) * lisse((d - t) / 0.015) * 0.6, carre), () => 5200), 0); ajouter(b, osc(d, () => f * 2, (t) => att(t, 0.003) * lisse((d - t) / 0.02) * 0.18), 0); }, { h: 0.14, r: 0.1 });
const bulleS = () => fait(1.1, (b) => ajouter(b, osc(1.05, (t) => 210 + 330 * lisse(t / 1.05) + 14 * Math.sin(TAU * 27 * t), (t) => att(t, 0.05) * lisse((1.05 - t) / 0.08) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 27 * t)), gorge), 0), { h: 0.08, a: 0.03, r: 0.06 });
const eclate = () => fait(0.35, (b) => { ajouter(b, bruit(0.05, 61000, () => 5200, (t) => expo(t, 0.007) * 2), 0); ajouter(b, osc(0.09, (t) => 900 - 5200 * t, (t) => att(t, 0.001) * expo(t, 0.02), gorge), 0); ajouter(b, bande(0.14, 61001, () => 1700, 1.5, (t) => att(t, 0.01) * expo(t, 0.035) * 0.7), 0.05); });
const deroule = () => fait(1.0, (b) => { for (let k = 0; k < 24; k++) ajouter(b, bande(0.03, 61100 + k, () => 2600 + 60 * k, 1.6, (t) => att(t, 0.001) * expo(t, 0.007)), k * 0.036, 0.75); ajouter(b, bande(0.9, 61130, (t) => 1500 + 2500 * t, 0.9, (t) => bosse(t, 0.9, 0.6) * 0.35), 0); });
const claque = () => fait(0.6, (b) => { ajouter(b, choc(78, 1.1, 61200, 2600), 0); ajouter(b, cloche(230, 0.3, BOIS, 0.05, { frappe: 0.7, brillance: 3200 }), 0, 0.9); ajouter(b, froisse(0.3, 9, 61210), 0.02, 0.8); });
/** La file d'attente s'étonne : voyelles molles, aucune syllabe. */
const fileS = (sec: number, g: number, monte: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < 9; k++) { const d = sec * (0.55 + 0.3 * r()), f = k % 3 ? 230 + 150 * r() : 115 + 50 * r(); ajouter(b, voyelle(d, (t) => f * (1 + monte * bosse(t, d) + 0.012 * Math.sin(TAU * 5.5 * t + k)), (t) => bosse(t, d, 0.8), [[430, 1, 5], [830, 0.6, 7], [2500, 0.1, 9]]), 0.2 * sec * r(), 0.32); } }, { h: 0.35, a: 0.03, r: 0.4 });
const stylo = () => fait(0.8, (b) => { const r = rng(61300); for (let k = 0; k < 9; k++) { const d = 0.05 + 0.05 * r(); ajouter(b, bande(d, 61301 + k, () => 2700 + 1500 * (k % 2), 1.4, (t) => bosse(t, d, 0.8)), k * 0.08, 0.6 + 0.4 * r()); } }, { h: 0.08 });
const sonnette = () => fait(1.0, (b) => { ajouter(b, cloche(2450, 0.95, PARTIELS_CHAUDE, 0.28, { frappe: 0.5 }), 0, 1); ajouter(b, cloche(1500, 0.1, BOIS, 0.012, { frappe: 0.7 }), 0, 0.6); }, { h: 0.3, r: 0.4 });
const tiroir = () => fait(0.8, (b) => { ajouter(b, bande(0.22, 61400, (t) => 900 + 3000 * t, 1.1, (t) => bosse(t, 0.22, 1.2)), 0); ajouter(b, choc(120, 0.7, 61401), 0.2); for (let k = 0; k < 6; k++) ajouter(b, cloche(2600 + 430 * ((k * 5) % 7), 0.25, PARTIELS_CHAUDE, 0.05, { frappe: 0.5 }), 0.21 + 0.035 * k, 0.4); });

// ------------------------------------------------------------------ Les défauts
const sac = () => fait(0.7, (b) => { ajouter(b, bande(0.34, 62000, (t) => 1800 + 9000 * t, 2, (t) => bosse(t, 0.34, 0.8) * (0.6 + 0.4 * Math.sin(TAU * 85 * t))), 0); ajouter(b, bande(0.3, 62001, () => 900, 0.9, (t) => bosse(t, 0.3, 1.2) * 0.9), 0.3); });
/** tout ce qui traînait au fond du sac tombe : canettes, manette, coques, papier */
const tas = (g: number, n: number) => fait(0.95, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const a = 0.6 * (k / n) + 0.04 * r(), q = (k + (g % 3)) % 4; if (q === 0) ajouter(b, cloche(700 + 500 * r(), 0.35, TOLE, 0.05, { frappe: 0.5 }), a, 0.55); else if (q === 1) ajouter(b, choc(130 + 60 * r(), 0.7, g + 10 + k, 1100), a); else if (q === 2) ajouter(b, cloche(380 + 260 * r(), 0.15, BOIS, 0.025, { frappe: 0.7, brillance: 3600 }), a, 0.8); else ajouter(b, froisse(0.2, 6, g + 40 + k), a, 0.7); } });
/** la chaussette : une note de cuivre qui tourne de l'œil */
const puanteur = () => fait(0.95, (b) => { ajouter(b, passeBas(osc(0.85, (t) => 150 * 2 ** (-0.55 * lisse(t / 0.8)) * (1 + 0.05 * Math.sin(TAU * 7 * t)), (t) => att(t, 0.03) * lisse((0.85 - t) / 0.35) * (0.75 + 0.25 * Math.sin(TAU * 21 * t)), glotte), (t) => 500 + 1300 * bosse(t, 0.85)), 0, 1.1); ajouter(b, bande(0.6, 62200, () => 420, 2, (t) => bosse(t, 0.6) * 0.3 * (0.5 + 0.5 * Math.sin(TAU * 13 * t))), 0.1); });
const bouton = (f: number) => fait(0.22, (b) => { ajouter(b, cloche(f, 0.12, BOIS, 0.012, { frappe: 0.8, brillance: 5000 }), 0, 1); ajouter(b, cloche(f * 0.74, 0.12, BOIS, 0.014, { frappe: 0.7, brillance: 4200 }), 0.06, 0.7); ajouter(b, choc(150, 0.35, 62300), 0); });
/** le panier retombe : plastique creux qui rebondit deux fois, articles qui roulent */
const panierS = () => fait(1.3, (b) => { [[0, 1], [0.3, 0.55], [0.46, 0.3]].forEach(([a, v], k) => { ajouter(b, choc(170, v, 62500 + k, 1700), a); ajouter(b, cloche(520 - 40 * k, 0.2, BOIS, 0.03, { frappe: 0.7, brillance: 2600 }), a, v); }); ajouter(b, tas(62520, 7), 0.12, 0.6); });
/** l'ado s'allume : petit ventilateur, puis trois notes qui montent */
const allume = () => fait(1.1, (b) => { ajouter(b, osc(0.5, (t) => 90 + 420 * lisse(t / 0.45), (t) => att(t, 0.05) * lisse((0.5 - t) / 0.1) * 0.35, gorge), 0); [72, 76, 79, 84].forEach((m, k) => { ajouter(b, cloche(midi(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.15 }), 0.14 + 0.09 * k, 0.55); ajouter(b, marimba(m - 12, 0.5, 1), 0.14 + 0.09 * k, 0.45); }); }, { h: 0.3, r: 0.4 });
const saute = () => fait(0.5, (b) => { ajouter(b, osc(0.18, (t) => 240 + 1500 * t, (t) => bosse(t, 0.18, 0.8) * 0.6, gorge), 0); ajouter(b, choc(92, 1.1, 62400, 900), 0.16); ajouter(b, choc(105, 0.7, 62401, 900), 0.23); });
const fier = () => fait(1.0, (b) => { [[0, 67, 0.12], [0.13, 67, 0.1], [0.24, 72, 0.5]].forEach(([a, m, d]) => { for (const [k, v] of [[0, 1], [4, 0.6], [7, 0.5]]) ajouter(b, passeBas(osc(d, (t) => midi(m + k) * (1 + 0.006 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.012) * lisse((d - t) / (d * 0.45)) * 0.42, scieOnde), () => 2600), a, v); }); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ Il mord
const grogne = () => fait(1.2, (b) => { const s = osc(1.15, (t) => 82 + 22 * lisse(t / 0.9) + 5 * Math.sin(TAU * 4 * t), (t) => att(t, 0.12) * lisse((1.15 - t) / 0.15) * (0.55 + 0.45 * Math.sin(TAU * 27 * t)), glotte); for (const [f, a, q] of [[360, 1.1, 3], [820, 0.7, 4], [1900, 0.3, 5]] as Array<[number, number, number]>) ajouter(b, filtreBande(s, f, q), 0, a); ajouter(b, bande(1.1, 63000, () => 1300, 1, (t) => bosse(t, 1.1) * 0.14 * (0.5 + 0.5 * Math.sin(TAU * 27 * t))), 0); }, { h: 0.12, a: 0.04 });
const croc = () => fait(0.35, (b) => { ajouter(b, cloche(1250, 0.12, BOIS, 0.018, { frappe: 1, brillance: 7000 }), 0, 1.3); ajouter(b, cloche(880, 0.12, BOIS, 0.02, { frappe: 0.8 }), 0.022, 0.8); ajouter(b, choc(140, 0.8, 63100, 2200), 0); });
const dechire = () => fait(0.6, (b) => { const r = rng(63200); for (let k = 0; k < 20; k++) ajouter(b, bande(0.035, 63201 + k, () => 1500 + 1400 * r() + 40 * k, 1.1, (t) => att(t, 0.001) * expo(t, 0.012)), k * 0.021, 0.7 + 0.4 * r()); ajouter(b, bande(0.45, 63230, (t) => 1100 + 2600 * t, 0.9, (t) => bosse(t, 0.45, 0.7) * 0.6), 0); });
const gantS = () => fait(0.4, (b) => { ajouter(b, bande(0.2, 63300, () => 700, 1.1, (t) => bosse(t, 0.2, 1.1)), 0); ajouter(b, osc(0.1, (t) => 420 + 700 * t, (t) => bosse(t, 0.1) * 0.35, scieOnde), 0.14); ajouter(b, bande(0.14, 63301, () => 900, 1.2, (t) => bosse(t, 0.14, 1.2) * 0.8), 0.2); });

// ------------------------------------------------------------------ La garantie
const basket = () => fait(0.6, (b) => { ajouter(b, choc(110, 0.8, 64000, 800), 0); ajouter(b, osc(0.2, (t) => 1150 + 900 * lisse(t / 0.12) + 60 * Math.sin(TAU * 60 * t), (t) => att(t, 0.008) * lisse((0.2 - t) / 0.06) * 0.3, carre), 0.1); ajouter(b, osc(0.12, (t) => 1500 - 2500 * t, (t) => bosse(t, 0.12) * 0.22, carre), 0.34); });
const tampon = () => fait(0.8, (b) => { ajouter(b, osc(0.45, (t) => 52 + 150 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.11) * 1.5), 0); ajouter(b, bruit(0.14, 64100, () => 1900, (t) => att(t, 0.0008) * expo(t, 0.022) * 2), 0); ajouter(b, cloche(310, 0.3, BOIS, 0.045, { frappe: 0.8, brillance: 3000 }), 0, 0.9); ajouter(b, bande(0.12, 64101, () => 1500, 2, (t) => bosse(t, 0.12) * 0.5), 0.17); }, { h: 0.28, r: 0.3 });
const grosBouton = () => fait(0.8, (b) => { ajouter(b, choc(85, 1.2, 64200, 1200), 0); ajouter(b, cloche(520, 0.15, BOIS, 0.03, { frappe: 0.8 }), 0, 0.8); ajouter(b, cloche(690, 0.15, BOIS, 0.025, { frappe: 0.7 }), 0.12, 0.6); for (const a of [0.2, 0.36]) ajouter(b, osc(0.12, () => 392, (t) => att(t, 0.004) * lisse((0.12 - t) / 0.03) * 0.3, carre), a); });
const lanieres = () => fait(1.1, (b) => { const r = rng(64300); for (let k = 0; k < 14; k++) ajouter(b, bande(0.12, 64301 + k, () => 600 + 900 * r(), 1.1, (t) => att(t, 0.004) * expo(t, 0.03)), 0.7 * r(), 0.7); ajouter(b, bande(1.0, 64330, () => 380, 1, (t) => bosse(t, 1.0, 0.7) * 0.6), 0); });
/** la vitrine s'ouvre : accord de lumière, voix sans mot, étincelles */
const choeur = () => fait(2.6, (b) => { for (const [k, m] of [60, 64, 67, 72, 76].entries()) { ajouter(b, voyelle(2.5, (t) => midi(m) * (1 + 0.005 * Math.sin(TAU * 5.2 * t + k)), (t) => att(t, 0.18) * lisse((2.5 - t) / 1.1), [[800, 1, 4], [1150, 0.8, 6], [2900, 0.25, 8]]), 0, 0.3); } for (let k = 0; k < 22; k++) ajouter(b, cloche(midi([84, 88, 91, 96, 100][k % 5]), 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0.05 + 0.1 * k, 0.16 * (1 - k / 30)); }, { h: 0.5, decay: 0.88, queue: 0.6, a: 0.03, r: 0.8 });
const ting = (m: number) => fait(1.0, (b) => { ajouter(b, cloche(midi(m), 0.95, PARTIELS_CHAUDE, 0.26, { frappe: 0.25 }), 0, 0.8); ajouter(b, cloche(midi(m + 7), 0.8, PARTIELS_CHAUDE, 0.18, { frappe: 0.1 }), 0.045, 0.4); }, { h: 0.4, decay: 0.84, queue: 0.4, r: 0.5 });
/** les voitures se rangent comme des livres */
const tole = () => fait(1.0, (b) => { for (let k = 0; k < 6; k++) { ajouter(b, choc(95 + 12 * k, 0.9, 64500 + k, 1300), 0.02 + k * 0.105); ajouter(b, cloche(330 + 45 * k, 0.4, TOLE, 0.06, { frappe: 0.6 }), 0.02 + k * 0.105, 0.5); } }, { h: 0.3 });
const klaxon = () => fait(0.6, (b) => { for (const [a, d] of [[0, 0.12], [0.18, 0.24]]) for (const f of [415, 523]) ajouter(b, passeBas(osc(d, () => f, (t) => att(t, 0.01) * lisse((d - t) / 0.04) * 0.4, scieOnde), () => 2200), a); }, { h: 0.5, decay: 0.86, queue: 0.4 });
const coeurs = () => fait(1.5, (b) => { [72, 76, 79, 83, 84, 88, 91].forEach((m, k) => { ajouter(b, pizz(m, 0.6, 1), k * 0.075, 0.5); ajouter(b, cloche(midi(m + 12), 0.5, PARTIELS_CHAUDE, 0.12, { frappe: 0.05 }), k * 0.075, 0.18); }); }, { h: 0.45, decay: 0.86, queue: 0.5, r: 0.5 });

// ------------------------------------------------------------------ Le rayon
const vitre = () => fait(0.5, (b) => { ajouter(b, choc(150, 0.7, 65000, 900), 0); ajouter(b, cloche(430, 0.4, VERRE, 0.06, { frappe: 0.4 }), 0, 0.6); ajouter(b, osc(0.16, (t) => 900 + 500 * t, (t) => bosse(t, 0.16) * 0.12, scieOnde), 0.2); });
const etiquetteS = () => fait(0.45, (b) => { ajouter(b, bande(0.12, 65100, (t) => 700 + 9000 * t, 1, (t) => bosse(t, 0.12, 1.2)), 0); ajouter(b, choc(170, 0.8, 65101, 2400), 0.11); ajouter(b, cloche(620, 0.15, BOIS, 0.025, { frappe: 0.6 }), 0.11, 0.7); });
/** −70 % : l'étiquette géante s'écrase, le tiroir-caisse applaudit */
const promo = () => fait(1.5, (b) => { ajouter(b, osc(0.8, (t) => 44 + 140 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.2) * 1.5), 0); ajouter(b, bruit(0.25, 65200, () => 2400, (t) => att(t, 0.001) * expo(t, 0.04) * 1.8), 0); ajouter(b, cloche(260, 0.5, TOLE, 0.1, { frappe: 0.6 }), 0, 0.6); for (let k = 0; k < 9; k++) ajouter(b, cloche(2300 + 500 * ((k * 3) % 5), 0.3, PARTIELS_CHAUDE, 0.06, { frappe: 0.5 }), 0.3 + 0.05 * k, 0.34); for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.7, 1.6); }, { h: 0.32, decay: 0.84, queue: 0.4, r: 0.5 });
const loupeS = () => fait(0.7, (b) => ajouter(b, osc(0.62, (t) => 300 + 620 * bosse(t, 0.62) + 25 * Math.sin(TAU * 9 * t), (t) => bosse(t, 0.62, 0.8) * 0.5, gorge), 0), { h: 0.25 });
const tocVitre = (g: number) => fait(0.4, (b) => { ajouter(b, cloche(720, 0.35, VERRE, 0.045, { frappe: 0.8, brillance: 4800 }), 0, 1); ajouter(b, choc(210, 0.6, g, 1800), 0); }, { h: 0.3 });
const tambourine = () => fait(1.2, (b) => { for (let k = 0; k < 7; k++) { ajouter(b, choc(135 + 20 * (k % 2), 0.9, 65400 + k, 900), k * 0.145); ajouter(b, cloche(410, 0.3, VERRE, 0.05, { frappe: 0.4 }), k * 0.145, 0.45); } });
/** le courant est coupé : tout le magasin s'éteint d'un coup */
const coupure = () => fait(0.7, (b) => { ajouter(b, choc(70, 1.3, 65500, 1500), 0); ajouter(b, osc(0.6, (t) => 120 * 2 ** (-2.4 * (t / 0.6)), (t) => att(t, 0.002) * expo(t, 0.16) * 0.8, scieOnde), 0.01); });

// ------------------------------------------------------------------ Trois heures du matin
/** deux yeux s'ouvrent : deux petites notes de verre, très près */
const yeux = () => fait(1.0, (b) => { ajouter(b, cloche(midi(88), 0.7, VERRE, 0.12, { frappe: 0.15 }), 0, 0.7); ajouter(b, cloche(midi(87), 0.8, VERRE, 0.16, { frappe: 0.15 }), 0.09, 0.7); }, { h: 0.5, decay: 0.87, queue: 0.6, r: 0.6 });
const reveil = () => fait(0.3, (b) => { ajouter(b, cloche(1180, 0.2, BOIS, 0.025, { frappe: 0.6, brillance: 4000 }), 0, 1); ajouter(b, cloche(590, 0.2, BOIS, 0.035, { frappe: 0.3 }), 0, 0.5); }, { h: 0.34, decay: 0.82, queue: 0.35 });
const montee = () => { const b = riser(1.6); for (const [k, m] of [45, 46, 52, 57].entries()) ajouter(b, osc(1.6, (t) => midi(m) * (1 + 0.02 * (t / 1.6) * Math.sin(TAU * (5 + k) * t)), (t) => (t / 1.6) ** 1.6 * 0.24, scieOnde), 0); return fondu(passeBas(b, (t) => 600 + 3600 * (t / 1.6) ** 2), 0.02, 0.012); };
const lampe = () => fait(0.6, (b) => { ajouter(b, cloche(980, 0.12, BOIS, 0.014, { frappe: 0.9, brillance: 5200 }), 0, 1.2); ajouter(b, choc(160, 0.5, 66000), 0); ajouter(b, osc(0.4, () => 100, (t) => att(t, 0.01) * expo(t, 0.12) * 0.16, scieOnde), 0.03); });
/** la vapeur envahit la chambre */
const vapeurS = () => fait(2.6, (b) => { ajouter(b, bande(2.5, 66100, (t) => 3000 + 2600 * expo(t, 0.4) + 250 * Math.sin(TAU * 7 * t), 0.7, (t) => att(t, 0.015) * (0.35 + 0.65 * expo(t, 0.5)) * lisse((2.5 - t) / 0.9)), 0); ajouter(b, aigu(1.8, 66101, (t) => att(t, 0.01) * expo(t, 0.4) * 0.5), 0); ajouter(b, bruit(1.4, 66102, () => 320, (t) => att(t, 0.02) * expo(t, 0.35) * 1.3), 0); }, { h: 0.3, a: 0.006, r: 0.6 });
const pschit = () => fait(0.55, (b) => { ajouter(b, bande(0.5, 66200, () => 4600, 0.9, (t) => att(t, 0.006) * expo(t, 0.14)), 0); });
/** une plante-crêpe qu'on secoue */
const crepe = () => fait(0.6, (b) => { for (const [k, a] of [0, 0.11, 0.2].entries()) ajouter(b, bande(0.1, 66300 + k, (t) => 500 + 2600 * t, 1, (t) => att(t, 0.003) * expo(t, 0.03)), a, 1 - 0.25 * k); });
const couette = () => fait(0.45, (b) => ajouter(b, bande(0.38, 66400, (t) => 500 + 1500 * bosse(t, 0.38), 0.9, (t) => bosse(t, 0.38, 1.2)), 0));
/** Le cri fait tout vibrer : cadres, vitres, lunettes, verre d'eau (la voix crie, ceci est ce que la maison lui répond). */
function tremble() {
  const b = buf(1.9), r = rng(66500), env = (t: number) => att(t, 0.05) * lisse((1.9 - t) / 0.7);
  for (let k = 0; k < 62; k++) { const a = 1.6 * (k / 62) + 0.02 * r(); ajouter(b, cloche(1700 + 1900 * r(), 0.12, VERRE, 0.014, { frappe: 0.6, brillance: 6000 }), a, 0.34 * env(a)); if (k % 2) ajouter(b, cloche(300 + 170 * r(), 0.1, BOIS, 0.016, { frappe: 0.8 }), a, 0.5 * env(a)); }
  for (const f of [1480, 2230, 3010]) ajouter(b, osc(1.85, (t) => f * (1 + 0.006 * Math.sin(TAU * 31 * t)), (t) => env(t) * 0.09 * (0.5 + 0.5 * Math.sin(TAU * 31 * t))), 0);
  ajouter(b, osc(1.7, (t) => 47 + 5 * Math.sin(TAU * 9 * t), (t) => env(t) * 0.7), 0); ajouter(b, bruit(1.7, 66580, () => 240, (t) => env(t) * (0.6 + 0.4 * Math.sin(TAU * 17 * t)) * 1.2), 0);
  return fondu(salle(b, 0.35, 0.84, 0.4), 0.004, 0.6);
}
const neigeTombe = () => fait(0.9, (b) => { for (const [k, a] of [0, 0.13, 0.24, 0.42].entries()) ajouter(b, bruit(0.28, 66600 + k, (t) => 900 * expo(t, 0.09) + 180, (t) => att(t, 0.004) * expo(t, 0.07) * 1.8), a, 1 - 0.18 * k); });
function miaule(d: number, f0: number, f1: number, f2: number, g: number) { const s = osc(d, (t) => { const k = t / d; return (k < 0.35 ? f0 + (f1 - f0) * lisse(k / 0.35) : f1 + (f2 - f1) * lisse((k - 0.35) / 0.65)) * (1 + 0.02 * Math.sin(TAU * 13 * t)); }, (t) => att(t, 0.015) * lisse((d - t) / (d * 0.35)), glotte), out = new Float32Array(s.length), r = rng(g), a = filtreBande(s, 1000, 4), o = filtreBande(s, 1800, 5), h = filtreBande(s, 3200, 7); for (let i = 0; i < out.length; i++) { const k = i / out.length, u = Math.sin(Math.PI * Math.min(1, k * 1.3)); out[i] = a[i] * (1 - 0.4 * u) + o[i] * (0.3 + 0.9 * u) + h[i] * 0.4 * u + (r() - 0.5) * 0.02 + s[i] * 0.14; } return out; }

// ------------------------------------------------------------------ Le retour
const roulettes = (sec: number, g: number) => fait(sec, (b) => { const r = rng(g); ajouter(b, bruit(sec, g + 1, () => 420, (t) => bosse(t, sec, 0.35) * (0.7 + 0.3 * Math.sin(TAU * 11 * t)) * 1.3), 0); for (let k = 0; k < sec * 26; k++) ajouter(b, cloche(1500 + 1700 * r(), 0.12, TOLE, 0.016, { frappe: 0.6 }), (sec - 0.15) * (k / (sec * 26)), 0.22 + 0.2 * r()); ajouter(b, osc(sec, (t) => 1900 + 90 * Math.sin(TAU * 3.4 * t), (t) => bosse(t, sec, 0.5) * Math.max(0, Math.sin(TAU * 3.4 * t)) * 0.07), 0); }, { h: 0.22, a: 0.02, r: 0.2 });
const course = () => fait(1.0, (b) => { for (let k = 0; k < 6; k++) ajouter(b, choc(105 + 14 * (k % 2), 0.9, 67000 + k, 1100), k * 0.155); }, { h: 0.3 });
/** le caddie dérape : gomme qui hurle, puis il se cale */
const derape = () => fait(1.0, (b) => { ajouter(b, passeBas(osc(0.62, (t) => 1020 - 260 * lisse(t / 0.6) + 45 * Math.sin(TAU * 39 * t), (t) => att(t, 0.02) * lisse((0.62 - t) / 0.16) * 0.45, scieOnde), () => 3600), 0); ajouter(b, bande(0.6, 67100, (t) => 1700 - 700 * t, 2.2, (t) => bosse(t, 0.6, 0.6) * 0.6), 0); ajouter(b, choc(80, 1.1, 67101, 900), 0.6); for (let k = 0; k < 7; k++) ajouter(b, cloche(900 + 330 * ((k * 3) % 5), 0.3, TOLE, 0.05, { frappe: 0.5 }), 0.6 + 0.03 * k, 0.4); });
const tissu = () => fait(0.4, (b) => ajouter(b, bande(0.32, 67200, (t) => 700 + 1800 * bosse(t, 0.32), 0.9, (t) => bosse(t, 0.32, 1.1)), 0));
/** l'étreinte : tout l'air de Théo sort en petit coin-coin */
const serre = () => fait(0.6, (b) => { ajouter(b, bande(0.2, 67300, () => 900, 1, (t) => bosse(t, 0.2, 1.2) * 0.8), 0); ajouter(b, passeBas(osc(0.3, (t) => 520 + 340 * bosse(t, 0.3), (t) => att(t, 0.01) * lisse((0.3 - t) / 0.1) * 0.5, scieOnde), () => 2400), 0.1); });
const bon = () => fait(0.7, (b) => { ajouter(b, bande(0.16, 67400, (t) => 1200 + 9000 * t, 1, (t) => bosse(t, 0.16, 1.1)), 0); ajouter(b, froisse(0.35, 12, 67410, 2600, 3600), 0.1, 0.9); ajouter(b, cloche(midi(91), 0.4, PARTIELS_CHAUDE, 0.1, { frappe: 0.1 }), 0.2, 0.3); });
/** Trois notes de basson qui baissent les bras. */
const triste = () => fait(1.5, (b) => { for (const [a, f, d] of [[0, 208, 0.28], [0.3, 185, 0.28], [0.62, 156, 0.8]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.05 * lisse(t / d) + 0.013 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.03) * lisse((d - t) / (d * 0.5)), glotte), () => 1300), a, 0.9); }, { h: 0.3, r: 0.4 });
/** il arrive sans bouger les pieds : un long glissé de scie musicale */
const glisse = () => fait(1.0, (b) => ajouter(b, osc(0.95, (t) => 420 + 520 * lisse(t / 0.7) + 14 * Math.sin(TAU * 6.5 * t), (t) => bosse(t, 0.95, 0.8) * 0.4), 0), { h: 0.4, decay: 0.84, queue: 0.4, r: 0.4 });
const soupir = () => fait(0.9, (b) => { ajouter(b, bande(0.85, 67500, (t) => 1100 - 700 * (t / 0.85), 1.1, (t) => att(t, 0.06) * lisse((0.85 - t) / 0.5)), 0); ajouter(b, osc(0.8, (t) => 330 * 2 ** (-1.2 * (t / 0.8)), (t) => bosse(t, 0.8) * 0.25, gorge), 0); }, { a: 0.02 });

// ------------------------------------------------------------------ Ponctuations comiques
const tic = (f: number) => fait(0.12, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.5, brillance: 3800 }), 0), { h: 0.35, decay: 0.82, queue: 0.35 });
const sting = () => fait(1.0, (b) => { for (const [a, f, d] of [[0, 147, 0.2], [0.23, 104, 0.55]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.05 * lisse(t / d)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.5)), glotte), () => 1500), a); }, { h: 0.25 });
const whoosh = (d: number, g: number) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 380 + 1900 * bosse(t, d), 1, (t) => bosse(t, d, 1.6)), 0), { h: 0.15, a: 0.01, r: 0.12 });
const pizzS = (m: number[], pas: number) => fait(m.length * pas + 0.35, (b) => m.forEach((x, k) => ajouter(b, pizz(x, 0.4, 1), k * pas, 0.8)), { h: 0.25 });
const fin = () => fait(1.5, (b) => { [[0, 64], [0.12, 67], [0.24, 71], [0.36, 72], [0.62, 60]].forEach(([a, m]) => ajouter(b, marimba(m, 0.9, 1), a, 0.8)); ajouter(b, passeBas(osc(0.12, () => 1880, (t) => att(t, 0.003) * lisse((0.12 - t) / 0.015) * 0.3, carre), () => 5200), 0.62); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
function neon(out: Float32Array, v: number) { for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] += v * (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t) + 0.3 * Math.sin(TAU * 400 * t) + 0.12 * Math.sin(TAU * 900 * t)) * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)); } }
function magasin() { const m = murmure(8, 68000, 14), v = vent(8, 68001, 260), out = new Float32Array(m.length), r = rng(68002); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.55 + v[i] * 0.14; neon(out, 0.012); for (const [a, f] of [[1.1, 1760], [3.7, 1660], [5.2, 1760], [7.1, 1580]]) dansBoucle(out, salle(osc(0.09, () => f, (t) => att(t, 0.004) * lisse((0.09 - t) / 0.02)), 0.6, 0.85, 0.4), a, 0.05); for (let k = 0; k < 7; k++) dansBoucle(out, cloche(1700 + 900 * r(), 0.2, TOLE, 0.03, { frappe: 0.5 }), 8 * r(), 0.035); return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 5600)); }
function rayonB() { const m = murmure(8, 68100, 7), v = vent(8, 68101, 210), out = new Float32Array(m.length); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.34 + v[i] * 0.22; neon(out, 0.03); return periodique(out, (y) => passeBas(passeHaut(y, 80), () => 2600)); }
function nuitB() { const v = vent(8, 68200, 200), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 8; k++) dansBoucle(out, cloche(k % 2 ? 1010 : 1230, 0.15, BOIS, 0.02, { frappe: 0.6, brillance: 3400 }), k, 0.2); return periodique(out, (y) => passeBas(passeHaut(y, 55), () => 4600)); }
function parkingB() { const v = vent(8, 68300, 430), g = vent(8, 68301, 170), out = new Float32Array(v.length), r = rng(68302); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.55 + g[i] * 0.5; for (let k = 0; k < 5; k++) dansBoucle(out, bande(0.5, 68310 + k, (t) => 1600 + 700 * Math.sin(TAU * 3 * t), 1.2, (t) => bosse(t, 0.5, 1.4)), 8 * r(), 0.1); return periodique(out, (y) => passeBas(passeHaut(y, 50), () => 3600)); }

export function genererGarantie(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("magasin", magasin()); w("rayon", rayonB()); w("nuit", nuitB()); w("parking", parkingB());
  w("bip", bip(1980, 0.12)); w("bip-grave", bip(660, 0.26)); w("bip-bon", bip(2350, 0.2)); w("bulle", bulleS()); w("eclate", eclate()); w("deroule", deroule()); w("claque", claque()); w("file-oh", fileS(1.3, 61250, 0.3)); w("file-hum", fileS(1.1, 61280, -0.12)); w("foule-a", fileS(0.6, 61262, 0.6)); w("foule-b", fileS(0.85, 61274, 0.45)); w("panier", panierS()); w("declic", bouton(2600)); w("stylo", stylo()); w("sonnette", sonnette()); w("tiroir", tiroir());
  w("sac", sac()); w("tas-a", tas(62100, 9)); w("tas-b", tas(62134, 8)); w("puanteur", puanteur()); w("bouton-a", bouton(1500)); w("bouton-b", bouton(1700)); w("allume", allume()); w("saute", saute()); w("fier", fier());
  w("grogne", grogne()); w("croc", croc()); w("dechire", dechire()); w("gant", gantS());
  w("basket", basket()); w("tampon", tampon()); w("gros-bouton", grosBouton()); w("lanieres", lanieres()); w("choeur", choeur()); w("ting", ting(93)); w("ting-b", ting(98)); w("tole", tole()); w("klaxon", klaxon()); w("coeurs", coeurs());
  w("vitre", vitre()); w("etiquette", etiquetteS()); w("promo", promo()); w("loupe", loupeS()); w("toc-a", tocVitre(65301)); w("toc-b", tocVitre(65302)); w("tambourine", tambourine()); w("coupure", coupure());
  w("yeux", yeux()); w("reveil", reveil()); w("montee", montee()); w("lampe", lampe()); w("vapeur", vapeurS()); w("pschit", pschit()); w("crepe", crepe()); w("couette", couette()); w("tremble", tremble()); w("neige", neigeTombe()); w("chat", fondu(salle(miaule(0.85, 520, 1150, 430, 66700), 0.4, 0.84, 0.4), 0.004, 0.3));
  w("roulettes", roulettes(1.7, 67600)); w("roulettes-lent", roulettes(3.4, 67700)); w("course", course()); w("derape", derape()); w("tissu", tissu()); w("serre", serre()); w("bon", bon()); w("triste", triste()); w("glisse", glisse()); w("soupir", soupir());
  w("tic", tic(1500)); w("toc", tic(1120)); w("sting", sting()); w("whoosh", whoosh(0.5, 69000)); w("pizz-a", pizzS([55, 60, 64], 0.12)); w("pizz-b", pizzS([64, 60], 0.14)); w("pizz-c", pizzS([48], 0.2)); w("fin", fin());
}
