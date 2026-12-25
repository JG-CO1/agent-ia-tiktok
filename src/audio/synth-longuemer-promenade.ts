/**
 * Bruitages du lieu « promenade » (longue-mer : la vague arrêtée, la ville qui regarde la mer, la table du soir, la fête) : 100 % synthétisés,
 * déterministes, AUCUN mot, aucun échantillon externe.
 *   Ouverture : grondement, cri, gel, souffle, perles, poches, non, lampe-1/2/3, silence, monte.   Ville : mouette, bois, chien, chat, arrosoir, volant, brise.
 *   Glaces : boule, attrape.   École : craie, ailes.   Rue : troupe (deux cents pas ensemble), salut.   Rétroviseurs : clic, deplie, doigt, panneau.
 *   Table : plat, couverts, arret, ombre.   Fête : tambour, cymbale, pouet, lampion, serre.
 *   Boucles (8 s, sans raccord) : amb-fige, amb-cris, amb-mer, amb-ville, amb-classe, amb-rue, amb-table, amb-fete, amb-rochers.
 * Générés dans video/public/sfx/longuemer-promenade/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, chant, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];
const LAITON: Partiel[] = [[1, 1, 1], [2.01, 0.42, 0.6], [2.98, 0.3, 0.42], [5.1, 0.16, 0.2]];
const CYMB: Partiel[] = [[1, 1, 1], [1.34, 0.9, 0.9], [1.79, 0.8, 0.8], [2.41, 0.8, 0.7], [3.17, 0.7, 0.6], [4.3, 0.6, 0.5], [5.9, 0.5, 0.36]];

// ------------------------------------------------------------------ Ouverture
/** Le choc de la première image : la mer entière qui se retient d'un coup. */
const grondement = () => { const b = buf(3.0); ajouter(b, osc(2.6, (t) => 40 + 52 * expo(t, 0.09), (t) => att(t, 0.004) * expo(t, 0.7)), 0); ajouter(b, bruit(2.4, 11, (t) => 380 + 2600 * expo(t, 0.16), (t) => att(t, 0.006) * expo(t, 0.42) * 0.9), 0); ajouter(b, bande(1.6, 13, (t) => 900 - 420 * t, 0.7, (t) => att(t, 0.02) * expo(t, 0.5) * 0.7), 0.02); return salle(b, 0.35, 0.88, 0.9); };
/** Un cri de foule sans aucun mot : des voyelles ouvertes, décalées. */
function criB(dur: number, g: number, n: number) { const b = buf(dur + 0.3), r = rng(g); for (let v = 0; v < n; v++) { const f = 250 + 330 * r(), d = dur * (0.6 + 0.4 * r()), t0 = 0.12 * r(); ajouter(b, chant((t) => f * (1 + 0.16 * lisse(t / 0.16) - 0.14 * lisse((t - d * 0.55) / (d * 0.45))), d, "ah", { vib: 0.02 + 0.02 * r(), vibHz: 6 + 2 * r(), souffle: 0.12, amp: (t) => att(t, 0.05) * (1 - lisse((t - d * 0.5) / (d * 0.5))) }), t0, 0.5 + 0.4 * r()); } return salle(b, 0.4, 0.86, 0.8); }
/** Tout se fige : un souffle à l'envers qui s'arrête net, puis un tintement de verre. */
const gel = () => { const b = buf(2.2); ajouter(b, bande(0.5, 21, (t) => 900 + 5200 * (t / 0.5) ** 2, 0.8, (t) => (t / 0.5) ** 2.4), 0); [1480, 2217, 2960, 3951].forEach((f, i) => ajouter(b, cloche(f, 1.6, VERRE, 0.44 - 0.06 * i, { frappe: 0.12 }), 0.49 + 0.03 * i, 0.42 - 0.07 * i)); return salle(b, 0.45, 0.88, 0.9); };
const souffleC = (dur: number, g: number, f0: number, f1: number) => { const b = buf(dur); ajouter(b, bande(dur, g, (t) => f0 + (f1 - f0) * cl(dur, t), 0.7, (t) => cl(dur, t) ** 2), 0); return fondu(b, 0.02, 0.1); };
/** Des gouttes suspendues que la caméra frôle : perles de verre. */
function perles() { const b = buf(2.0), r = rng(31); for (let i = 0; i < 11; i++) ajouter(b, cloche(1300 + 2400 * r(), 0.7, VERRE, 0.12 + 0.12 * r(), { frappe: 0.1 }), 0.05 + 0.15 * i + 0.05 * r(), 0.16 + 0.3 * r()); return salle(b, 0.5, 0.88, 0.8); }
const poches = () => { const b = buf(0.7); for (const t0 of [0, 0.16]) { ajouter(b, bande(0.2, 41 + t0 * 100, (t) => 900 + 2200 * cl(0.2, t), 0.7, (t) => cl(0.2, t) ** 1.4), t0); ajouter(b, osc(0.06, () => 190, (t) => att(t, 0.001) * expo(t, 0.014) * 0.5), t0 + 0.17); } return fondu(b, 0.005, 0.1); };
const nonB = () => { const b = buf(0.8); for (let i = 0; i < 3; i++) ajouter(b, bande(0.2, 51 + i, (t) => 600 + 900 * cl(0.2, t), 0.8, (t) => cl(0.2, t) ** 1.8 * 0.8), i * 0.21); return fondu(b, 0.005, 0.1); };
/** La lampe, trois fois : un « ting » chaud qui monte à peine. C'est LE son du signal. */
const lampe = (f: number) => { const b = buf(1.5); ajouter(b, cloche(f, 1.3, LAITON, 0.36, { frappe: 0.1 }), 0, 0.8); ajouter(b, osc(0.7, () => f / 2, (t) => att(t, 0.02) * expo(t, 0.2) * 0.5), 0); ajouter(b, bruit(0.04, 61, () => 3600, (t) => expo(t, 0.006) * 0.4), 0); return salle(b, 0.4, 0.88, 0.8); };
const silence = () => { const b = buf(2.4); ajouter(b, osc(2.2, (t) => 62 - 8 * t, (t) => att(t, 0.01) * expo(t, 0.7)), 0); ajouter(b, bruit(0.3, 71, () => 340, (t) => att(t, 0.002) * expo(t, 0.07)), 0); return salle(b, 0.4, 0.88, 0.9); };
/** La caméra monte le long de la vague (carton-titre) : nappe grave et verre. */
const monte = () => { const D = 5.0, b = buf(D), e = (t: number) => lisse(t / 1.6) * (1 - lisse((t - 3.6) / 1.4)); [[55, 0.8], [82.5, 0.5], [110, 0.4], [165, 0.2], [220, 0.12]].forEach(([f, a], i) => ajouter(b, osc(D, (t) => f * (1 + 0.012 * t), (t) => e(t) * a * (0.8 + 0.2 * Math.sin(TAU * (0.3 + 0.1 * i) * t))), 0)); ajouter(b, bande(D, 81, (t) => 500 + 900 * lisse(t / 3), 0.6, (t) => e(t) * 0.3), 0); return salle(b, 0.4, 0.9, 1.0); };

// ------------------------------------------------------------------ La ville
const mouetteB = (g: number) => { const b = buf(1.5), r = rng(g); for (let i = 0; i < 3; i++) { const d = 0.26 - 0.03 * i, f = 1050 + 130 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.3 * cl(d, t) - 0.24 * (t / d)), (t) => cl(d, t) ** 0.9 * (1 - 0.22 * i), (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), i * 0.33); } return salle(b, 0.35, 0.86, 0.7); };
const bois = () => { const b = buf(0.6); for (const [t0, f] of [[0, 240], [0.13, 190]]) { ajouter(b, osc(0.16, (t) => f * (1 + 0.3 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.03)), t0); ajouter(b, bruit(0.05, 91, () => 1800, (t) => expo(t, 0.01) * 0.4), t0); } return salle(b, 0.2, 0.8, 0.4); };
/** Chien qui soupire dans son sommeil. */
const chienB = () => { const b = buf(1.5); ajouter(b, bande(0.6, 101, (t) => 500 + 240 * cl(0.6, t), 0.9, (t) => cl(0.6, t) ** 1.6 * 0.5), 0); ajouter(b, bande(0.75, 103, (t) => 720 - 380 * t, 0.8, (t) => att(t, 0.03) * (1 - lisse(t / 0.75))), 0.66); ajouter(b, osc(0.5, (t) => 170 - 70 * t, (t) => cl(0.5, t) ** 2 * 0.3, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.68); return fondu(b, 0.02, 0.2); };
/** Le chat pris sur le fait : un petit « mrr » qui monte, coupé net. */
const chatB = () => { const b = buf(0.6); ajouter(b, osc(0.38, (t) => 380 + 340 * lisse(t / 0.32), (t) => cl(0.38, t) ** 0.8 * (0.6 + 0.4 * Math.sin(TAU * 27 * t)), (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); return salle(b, 0.15, 0.8, 0.3); };
function arrosoir() { const b = buf(1.8), r = rng(111); ajouter(b, bruit(1.7, 113, () => 4200, (t) => cl(1.7, t) ** 0.7 * 0.3), 0); for (let i = 0; i < 34; i++) { const f = 900 + 1700 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 8 * t), (t) => att(t, 0.002) * expo(t, 0.012) * 0.6), 0.1 + 1.5 * r()); } return passeHaut(b, 500); }
const brise = () => { const b = vent(3, 121, 340); return fondu(b, 0.6, 0.9); };
// ------------------------------------------------------------------ Glaces, école, rue
/** La boule penche : un « ouip » mou qui descend, puis hésite. */
const boule = () => { const b = buf(0.9); ajouter(b, osc(0.6, (t) => 620 - 300 * lisse(t / 0.4) + 34 * Math.sin(TAU * 9 * t), (t) => cl(0.6, t) ** 0.8, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); return salle(b, 0.15, 0.8, 0.3); };
const attrape = () => { const b = buf(0.5); ajouter(b, osc(0.12, (t) => 210 * (1 + 0.8 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.03)), 0); ajouter(b, bande(0.1, 131, () => 1700, 0.8, (t) => att(t, 0.001) * expo(t, 0.018)), 0); ajouter(b, cloche(1320, 0.4, VERRE, 0.1, { frappe: 0.1 }), 0.05, 0.4); return salle(b, 0.2, 0.8, 0.4); };
/** Craie sur une vitre : traits courts, petit crissement de verre. */
function craieB() { const b = buf(2.0), r = rng(141); [[0, 0.42], [0.5, 0.3], [0.86, 0.6], [1.54, 0.3]].forEach(([t0, d], i) => { ajouter(b, bande(0.05, 143 + i, () => 2600, 0.8, (t) => att(t, 0.001) * expo(t, 0.012)), t0); const f = 2300 + 900 * r(); ajouter(b, bande(d, 147 + i, (t) => f * (1 + 0.25 * Math.sin(t * 13)), 1.6, (t) => cl(d, t) ** 0.6 * (0.55 + 0.45 * Math.sin(TAU * 38 * t))), t0 + 0.02); }); return salle(b, 0.18, 0.8, 0.4); }
const ailes = () => { const b = buf(1.2); for (let i = 0; i < 6; i++) ajouter(b, bande(0.15, 151 + i, (t) => 500 + 900 * cl(0.15, t), 0.7, (t) => cl(0.15, t) ** 1.6 * cl(6, i + 0.6)), i * 0.17); return fondu(b, 0.01, 0.1); };
/** Deux cents semelles qui se posent ensemble. */
function troupe(g: number) { const b = buf(0.55), r = rng(g); for (let i = 0; i < 70; i++) { const t0 = 0.03 + 0.07 * (r() + r() - 1) + 0.04, v = 0.12 + 0.2 * r(); ajouter(b, osc(0.14, (t) => (62 + 46 * v * 3) * (1 + 0.7 * expo(t, 0.012)), (t) => att(t, 0.002) * expo(t, 0.035) * v), t0); ajouter(b, bruit(0.07, g + i, () => 900 + 1300 * v * 3, (t) => att(t, 0.002) * expo(t, 0.018) * v * 0.8), t0); } return salle(b, 0.28, 0.84, 0.5); }
/** Petit bonjour des gens qui se saluent : souffles bouche fermée, aucun mot. */
const salut = () => { const b = buf(1.5); [[0, 210, 0.3], [0.36, 172, 0.38], [0.62, 290, 0.34]].forEach(([t0, f, d]) => ajouter(b, osc(d, (t) => f * (1 + 0.12 * cl(d, t) - 0.1 * (t / d)), (t) => cl(d, t) ** 0.8, (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), t0, 0.6)); return salle(passeBas(b, () => 700), 0.25, 0.82, 0.5); };
// ------------------------------------------------------------------ Rétroviseurs, panneau
const clic = (f: number) => { const b = buf(0.35); ajouter(b, bruit(0.02, 161, () => 6000, (t) => expo(t, 0.003)), 0); ajouter(b, cloche(f, 0.3, LAITON, 0.05, { frappe: 0.2 }), 0.004, 0.7); ajouter(b, osc(0.05, () => 420, (t) => att(t, 0.001) * expo(t, 0.01) * 0.6), 0); ajouter(b, bruit(0.02, 163, () => 5000, (t) => expo(t, 0.003) * 0.6), 0.055); return salle(b, 0.16, 0.8, 0.3); };
const deplie = () => { const b = buf(0.4); ajouter(b, bande(0.2, 171, (t) => 1400 + 2600 * (t / 0.2), 1.2, (t) => cl(0.2, t) ** 1.4 * 0.7), 0); ajouter(b, cloche(2400, 0.3, LAITON, 0.05), 0.18, 0.4); return fondu(b, 0.005, 0.1); };
const doigt = () => { const b = buf(0.5); ajouter(b, osc(0.2, (t) => 520 - 230 * lisse(t / 0.16), (t) => cl(0.2, t) ** 0.7), 0); ajouter(b, osc(0.08, () => 230, (t) => att(t, 0.001) * expo(t, 0.018) * 0.8), 0.2); return salle(b, 0.18, 0.8, 0.3); };
const panneau = () => { const b = buf(1.6); ajouter(b, cloche(174, 1.4, [[1, 1, 1], [1.48, 0.7, 0.8], [2.76, 0.5, 0.5], [3.9, 0.3, 0.3]], 0.34, { frappe: 0.4 }), 0, 0.9); ajouter(b, bruit(0.08, 181, () => 1500, (t) => expo(t, 0.018)), 0, 0.6); return salle(b, 0.35, 0.86, 0.7); };
// ------------------------------------------------------------------ La table du soir
const platB = () => { const b = buf(0.7); ajouter(b, cloche(980, 0.5, VERRE, 0.09, { frappe: 0.3 }), 0, 0.6); ajouter(b, osc(0.1, () => 170, (t) => att(t, 0.001) * expo(t, 0.024)), 0); ajouter(b, bande(0.25, 191, () => 900, 0.7, (t) => cl(0.25, t) ** 1.6 * 0.4), 0.05); return salle(b, 0.22, 0.82, 0.4); };
function couverts() { const b = buf(1.6), r = rng(201); for (let i = 0; i < 9; i++) ajouter(b, cloche(2100 + 1900 * r(), 0.3, LAITON, 0.04 + 0.03 * r(), { frappe: 0.3 }), 1.3 * r(), 0.25 + 0.35 * r()); return salle(b, 0.2, 0.8, 0.4); }
/** Les fourchettes s'arrêtent : une seule touche l'assiette, puis plus rien. */
const arret = () => { const b = buf(1.8); ajouter(b, cloche(2350, 1.0, VERRE, 0.2, { frappe: 0.2 }), 0, 0.7); ajouter(b, osc(1.5, (t) => 92 - 14 * t, (t) => att(t, 0.05) * expo(t, 0.6) * 0.6), 0.08); return salle(b, 0.4, 0.88, 0.8); };
const ombre = () => { const D = 3.6, b = buf(D), e = (t: number) => lisse(t / 2.3) * (1 - lisse((t - 2.7) / 0.9)); ajouter(b, osc(D, (t) => 49 + 3 * t, (t) => e(t) * 0.8), 0); ajouter(b, osc(D, (t) => 73.5 + 6 * t, (t) => e(t) * 0.4 * (0.75 + 0.25 * Math.sin(TAU * 3.1 * t))), 0); ajouter(b, bande(D, 211, (t) => 260 + 160 * t, 0.7, (t) => e(t) * 0.4), 0); return b; };
// ------------------------------------------------------------------ La fête
const tambour = () => { const b = buf(0.9); ajouter(b, osc(0.7, (t) => 58 + 70 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.16)), 0); ajouter(b, bruit(0.08, 221, () => 900, (t) => expo(t, 0.014) * 0.6), 0); return salle(b, 0.3, 0.86, 0.6); };
const cymbale = () => { const b = buf(1.5); ajouter(b, cloche(640, 1.3, CYMB, 0.26, { frappe: 0.1 }), 0, 0.5); ajouter(b, aigu(1.2, 231, (t) => att(t, 0.001) * expo(t, 0.22)), 0, 0.5); return salle(b, 0.25, 0.86, 0.6); };
/** Une trompette qui s'essaie : une seule note, un peu fausse (pas de mélodie). */
const pouet = () => { const b = osc(0.5, (t) => 349 * (1 + 0.03 * expo(t, 0.04) + 0.006 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.03) * (1 - lisse((t - 0.3) / 0.2)), (p) => Math.sin(p) + 0.7 * Math.sin(2 * p) + 0.55 * Math.sin(3 * p) + 0.36 * Math.sin(4 * p) + 0.2 * Math.sin(5 * p)); return salle(passeBas(b, () => 2300), 0.4, 0.86, 0.6); };
const lampionB = () => { const b = buf(0.8); ajouter(b, bande(0.4, 241, (t) => 800 + 1300 * cl(0.4, t), 0.8, (t) => cl(0.4, t) ** 1.8 * 0.6), 0); ajouter(b, cloche(880, 0.6, LAITON, 0.14), 0.16, 0.35); return salle(b, 0.3, 0.84, 0.4); };
/** Les mains se referment sur la vieille lampe : métal froid, petit grincement. */
const serre = () => { const b = buf(0.9); ajouter(b, bande(0.3, 251, (t) => 700 + 700 * cl(0.3, t), 0.8, (t) => cl(0.3, t) ** 1.4 * 0.6), 0); ajouter(b, cloche(1450, 0.5, LAITON, 0.08, { frappe: 0.3 }), 0.2, 0.5); ajouter(b, osc(0.22, (t) => 780 + 260 * Math.sin(t * 40), (t) => cl(0.22, t) ** 2 * 0.14), 0.32); return salle(b, 0.2, 0.82, 0.4); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
/** La mer arrêtée : un bourdon retenu, du verre qui frémit. */
const ambFige = () => { const b = buf(T8); for (let i = 0; i < b.length; i++) { const t = i / SR; let s = 0; [[48, 0.7], [72, 0.4], [96, 0.3], [740, 0.05], [1108, 0.035], [1480, 0.025]].forEach(([f, a], j) => { s += Math.sin(TAU * F8(f) * t + j) * a * (0.72 + 0.28 * Math.sin(TAU * ((j % 3) + 1) * (t / T8) + j)); }); b[i] = s; } const v = vent(T8, 301, 260); for (let i = 0; i < b.length; i++) b[i] += v[i] * 0.35; return b; };
/** La foule qui crie, au loin, en vagues (voyelles seulement). */
function ambCris() { const b = buf(T8), r = rng(311); for (let v = 0; v < 34; v++) { const f = 210 + 340 * r(), d = 0.9 + 0.8 * r(); dans(b, chant((t) => f * (1 + 0.12 * cl(d, t) - 0.08 * (t / d)), d, r() > 0.4 ? "ah" : "oh", { vib: 0.02, vibHz: 6.5, souffle: 0.14, amp: (t) => cl(d, t) ** 0.7 }), (v / 34) * T8 + 0.2 * r(), 0.3 + 0.4 * r()); } return b; }
/** Vagues douces : une grande respiration par 4 s. */
function ambMer() { const x = periodique(bruit(T8, 321, () => 2600, () => 1), (y) => passeBas(y, () => 2400)); for (let i = 0; i < x.length; i++) { const t = i / SR, k = 0.5 - 0.5 * Math.cos((TAU * t) / 4), q = 0.5 - 0.5 * Math.cos((TAU * 3 * t) / 8 + 1); x[i] *= 0.16 + 0.62 * k ** 2.2 + 0.2 * q ** 3; } return x; }
function ambVille() { const b = ambMer(), r = rng(331); for (let i = 0; i < b.length; i++) b[i] *= 0.6; for (const [t0, g, v] of [[1.1, 333, 0.13], [4.6, 335, 0.09], [6.6, 337, 0.06]]) dans(b, mouetteB(g), t0 + 0.2 * r(), v); const m = murmure(T8, 339, 5); for (let i = 0; i < b.length; i++) b[i] += (m[i] ?? 0) * 0.16; return b; }
function ambClasse() { const b = murmure(T8, 341, 6), r = rng(343); for (let i = 0; i < b.length; i++) b[i] *= 0.5; for (let i = 0; i < 9; i++) dans(b, bande(0.2, 345 + i, () => 2300 + 900 * r(), 1.2, (t) => cl(0.2, t) * 0.3), i * 0.86 + 0.3 * r()); for (const t0 of [2.2, 5.9]) dans(b, bois(), t0, 0.12); return b; }
function ambRue() { const b = murmure(T8, 351, 14), v = vent(T8, 353, 300); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.55 + v[i] * 0.35; return b; }
function ambTable() { const b = murmure(T8, 361, 9), r = rng(363); for (let i = 0; i < b.length; i++) b[i] *= 0.6; for (let i = 0; i < 15; i++) dans(b, cloche(1900 + 2000 * r(), 0.3, LAITON, 0.03 + 0.03 * r(), { frappe: 0.3 }), i * 0.53 + 0.3 * r(), 0.08 + 0.1 * r()); return b; }
function ambFete() { const b = murmure(T8, 371, 18), m = ambMer(), r = rng(373); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.7 + m[i] * 0.2; for (let i = 0; i < 8; i++) { const f = 300 + 260 * r(), d = 0.35 + 0.3 * r(); dans(b, chant((t) => f * (1 + 0.2 * cl(d, t)), d, "ah", { vib: 0.02, souffle: 0.1, amp: (t) => cl(d, t) * (0.6 + 0.4 * Math.sin(TAU * 7 * t)) }), i + 0.4 * r(), 0.1 + 0.08 * r()); } return b; }
const ambRochers = () => { const b = ambMer(), v = vent(T8, 381, 420); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.8 + v[i] * 0.5; return b; };

export function genererLonguemerPromenade(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("grondement", grondement()); S("cri", criB(1.5, 15, 16), 0.6); S("cri-2", criB(1.1, 17, 12), 0.6); S("gel", gel(), 0.6); S("souffle", souffleC(1.0, 25, 400, 2600), 0.55); S("souffle-2", souffleC(0.6, 27, 600, 3400), 0.55); S("perles", perles(), 0.55); S("poches", poches()); S("non", nonB(), 0.5);
  S("lampe-1", lampe(784)); S("lampe-2", lampe(831)); S("lampe-3", lampe(880)); S("silence", silence()); S("monte", monte(), 0.6);
  S("mouette", mouetteB(401), 0.6); S("mouette-2", mouetteB(403), 0.6); S("bois", bois()); S("chien", chienB(), 0.6); S("chat", chatB(), 0.6); S("arrosoir", arrosoir(), 0.5); S("brise", brise(), 0.5);
  S("boule", boule(), 0.6); S("attrape", attrape()); S("craie", craieB(), 0.6); S("ailes", ailes(), 0.55); S("troupe-1", troupe(411)); S("troupe-2", troupe(521)); S("salut", salut(), 0.55);
  S("clic-1", clic(1760)); S("clic-2", clic(1976)); S("clic-3", clic(2217)); S("deplie", deplie(), 0.55); S("doigt", doigt(), 0.6); S("panneau", panneau());
  S("plat", platB(), 0.6); S("couverts", couverts(), 0.55); S("arret", arret(), 0.6); S("ombre", ombre()); S("tambour", tambour()); S("cymbale", cymbale(), 0.55); S("pouet", pouet(), 0.5); S("lampion", lampionB(), 0.5); S("serre", serre(), 0.6);
  S("amb-fige", ambFige(), 0.5); S("amb-cris", ambCris(), 0.5); S("amb-mer", ambMer(), 0.5); S("amb-ville", ambVille(), 0.5); S("amb-classe", ambClasse(), 0.5); S("amb-rue", ambRue(), 0.5); S("amb-table", ambTable(), 0.5); S("amb-fete", ambFete(), 0.5); S("amb-rochers", ambRochers(), 0.5);
}
