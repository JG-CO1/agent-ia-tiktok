/**
 * Bruitages du lieu « voyage » (Muhammad Ali : 1960 et la peur de l'avion, Rome, la salle de presse, le nom) : 100 % synthétisés, déterministes,
 * AUCUN mot, aucun échantillon externe, aucune musique.
 *   Objets : fente, paillasson, deplie, billet, corbeille, sonnette, parachute, sangle, tasses, cuillere, valise, tape, poignee, epingle, affiche, tampon,
 *   crayon, crayon-doux, feuilles, micros, flash, craquement, decroche, lettre, accroche, lumieres, tictac. Corps : pas, course, grelotte, direct, rate, chute, coeur.
 *   Grand air : tonnerre, helice, rafale, oiseaux. Public : bravos, clameur, oh. Rêve : ailes, eclosion, abeille, piqure, montee.
 *   Boucles (8 s, sans raccord) : amb-maison, amb-piste, amb-orage, amb-surplus, amb-cabine, amb-village, amb-rue, amb-presse, amb-calme, amb-reve.
 * Générer (WAV dans video/public/sfx/ali-voyage/, crête ≈ −3 dBFS, et durées dans lieux/voyage/durees.json) : `npx tsx src/audio/synth-ali-voyage.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, filtreBande, cloche, murmure, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function boucleDans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const METAL: Partiel[] = [[1, 1, 1], [2.76, 0.6, 0.6], [5.4, 0.35, 0.35], [8.9, 0.18, 0.2]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.5, 0.5], [4.25, 0.3, 0.3]], TOLE: Partiel[] = [[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.55, 0.6], [2.56, 0.4, 0.5], [3.9, 0.3, 0.3]];
const toc = (f: number, d: number, g: number, v = 1) => { const b = buf(d); ajouter(b, osc(d, (t) => f * (1 + 0.6 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, d * 0.22) * v), 0); ajouter(b, bruit(d * 0.6, g, () => 1400, (t) => expo(t, 0.012) * 0.8 * v), 0); return b; };

// ------------------------------------------------------------------ Papier
const papier = (sec: number, g: number, f: number, n: number, v = 1) => { const b = buf(sec), r = rng(g); for (let i = 0; i < n; i++) { const d = 0.03 + 0.09 * r(), t0 = Math.max(0, (sec - d - 0.01) * r()), c = f * (0.6 + 0.9 * r()); ajouter(b, bande(d, g + i, (t) => c * (1 + 0.7 * (t / d)), 1.1, (t) => cl(d, t) ** 1.4 * (0.35 + 0.65 * r()) * v), t0); } return b; };
const fente = () => { const b = buf(0.8); ajouter(b, cloche(1180, 0.3, METAL, 0.06, { frappe: 0.3, brillance: 7000 }), 0, 0.35); ajouter(b, bande(0.42, 3, (t) => 1500 + 2400 * (t / 0.42), 1.3, (t) => cl(0.42, t) ** 0.8 * 0.8), 0.05); ajouter(b, cloche(860, 0.3, METAL, 0.07, { frappe: 0.4, brillance: 6000 }), 0.47, 0.55); ajouter(b, toc(300, 0.12, 5), 0.47, 0.5); return salle(b, 0.18, 0.72, 0.3); };
const paillasson = () => { const b = buf(0.4); ajouter(b, papier(0.2, 11, 1700, 6), 0, 0.8); ajouter(b, toc(170, 0.18, 13), 0.03, 0.8); return salle(b, 0.15, 0.7, 0.2); };
const deplie = () => { const b = papier(0.9, 21, 2300, 26); ajouter(b, papier(0.25, 27, 3400, 12), 0.5, 0.9); return fondu(b, 0.005, 0.1); };
const billet = () => { const b = buf(0.8); for (let i = 0; i < 5; i++) ajouter(b, bande(0.13, 31 + i, (t) => 900 + 900 * cl(0.13, t), 1, (t) => cl(0.13, t) ** 2 * (0.7 - 0.08 * i)), 0.03 + i * 0.14); return b; };
const corbeille = () => { const b = buf(0.7); ajouter(b, cloche(410, 0.6, TOLE, 0.1, { frappe: 0.5, brillance: 3600 }), 0.02, 0.7); ajouter(b, papier(0.3, 41, 2000, 10), 0, 0.7); return salle(b, 0.15, 0.72, 0.3); };
const feuilles = () => { const b = buf(2.2); ajouter(b, papier(2.1, 51, 2500, 74), 0); ajouter(b, bande(1.8, 57, (t) => 500 + 1100 * cl(1.8, t), 0.8, (t) => cl(1.8, t) ** 1.6 * 0.5), 0.05); return fondu(b, 0.02, 0.4); };
const affiche = () => { const b = buf(0.4); ajouter(b, bande(0.12, 61, (t) => 700 + 2600 * (t / 0.12), 1.1, (t) => (t / 0.12) ** 2 * 0.6), 0); ajouter(b, toc(145, 0.24, 63), 0.115, 1.2); ajouter(b, aigu(0.05, 65, (t) => expo(t, 0.008) * 0.7), 0.115); ajouter(b, papier(0.12, 67, 1800, 5), 0.14, 0.4); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5); return salle(b, 0.2, 0.74, 0.3); };
const tampon = () => { const b = buf(0.35); ajouter(b, toc(96, 0.3, 71, 1.3), 0); ajouter(b, bruit(0.09, 73, () => 900, (t) => expo(t, 0.018) * 1.2), 0); ajouter(b, cloche(720, 0.12, METAL, 0.02, { frappe: 0.6 }), 0, 0.2); return salle(b, 0.16, 0.7, 0.2); };

// ------------------------------------------------------------------ Objets
const sonnette = () => { const b = buf(1.7), r = rng(81); for (let i = 0; i < 8; i++) ajouter(b, cloche(2217 * (1 + 0.012 * (r() - 0.5)), 0.9, [[1, 1, 1], [2.01, 0.45, 0.5], [3.03, 0.25, 0.3]], 0.2, { frappe: 0.18, brillance: 7000 }), 0.02 + 0.085 * i + 0.02 * r(), 0.8 * 0.8 ** i); ajouter(b, bande(0.5, 85, (t) => 300 + 260 * Math.abs(Math.sin(t * 9)), 9, (t) => cl(0.5, t) * 0.3), 0); return salle(b, 0.2, 0.75, 0.3); };
/** Un gros sac de toile sur du bois : souffle d'air, masse sourde, boucles qui tintent. */
const parachute = () => { const b = buf(1.2); ajouter(b, bande(0.22, 91, (t) => 260 + 900 * (t / 0.22), 0.8, (t) => (t / 0.22) ** 2 * 0.6), 0); ajouter(b, toc(66, 0.6, 93, 1.4), 0.2); ajouter(b, bruit(0.4, 95, (t) => 1500 * expo(t, 0.12) + 200, (t) => expo(t, 0.09) * 1.5), 0.2); ajouter(b, bande(0.5, 96, () => 1900, 0.8, (t) => att(t, 0.02) * expo(t, 0.13) * 0.4), 0.22); for (let i = 0; i < 4; i++) ajouter(b, cloche(1500 + 420 * i, 0.3, METAL, 0.05, { frappe: 0.4 }), 0.23 + 0.05 * i, 0.28 - 0.05 * i); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.4); return salle(b, 0.25, 0.78, 0.5); };
const sangle = () => { const b = buf(0.45); ajouter(b, bande(0.2, 101, (t) => 900 + 1400 * (t / 0.2), 2, (t) => cl(0.2, t) * 0.5), 0); ajouter(b, cloche(1320, 0.2, METAL, 0.03, { frappe: 0.7 }), 0.2, 0.9); ajouter(b, cloche(1830, 0.2, METAL, 0.03, { frappe: 0.7 }), 0.245, 0.9); return salle(b, 0.12, 0.7, 0.2); };
/** Tasses, soucoupes et chariot secoués. */
const tasses = () => { const b = buf(1.8), r = rng(111); for (let i = 0; i < 34; i++) ajouter(b, cloche(1500 + 2300 * r(), 0.22, VERRE, 0.03 + 0.03 * r(), { frappe: 0.45, brillance: 9000 }), 1.55 * r(), 0.25 + 0.5 * r()); for (let i = 0; i < 8; i++) ajouter(b, cloche(260 + 160 * r(), 0.3, TOLE, 0.05, { frappe: 0.5, brillance: 2600 }), 0.18 * i, 0.5); return salle(b, 0.18, 0.74, 0.3); };
const cuillere = () => { const b = buf(1.2), r = rng(121); for (let i = 0; i < 7; i++) ajouter(b, cloche(2500 + 260 * r(), 0.3, VERRE, 0.07, { frappe: 0.25, brillance: 9000 }), 0.02 + i * 0.13, 0.7 - 0.05 * i); return salle(b, 0.15, 0.72, 0.2); };
const valise = () => { const b = buf(0.35); ajouter(b, toc(120, 0.25, 131), 0, 1); ajouter(b, bande(0.12, 133, () => 700, 2, (t) => cl(0.12, t) * 0.5), 0.02); ajouter(b, cloche(1700, 0.12, METAL, 0.02), 0.01, 0.2); return salle(b, 0.15, 0.7, 0.2); };
const tape = () => { const b = buf(0.3); ajouter(b, toc(150, 0.2, 141), 0, 0.9); ajouter(b, bande(0.08, 143, () => 1100, 0.9, (t) => att(t, 0.001) * expo(t, 0.018) * 0.9), 0); return salle(b, 0.15, 0.7, 0.2); };
const poignee = () => { const b = buf(0.6); ajouter(b, tape(), 0, 1); for (let i = 0; i < 3; i++) ajouter(b, bande(0.1, 151 + i, () => 800, 1, (t) => cl(0.1, t) ** 2 * 0.3), 0.13 + i * 0.13); return b; };
const epingle = () => { const b = buf(0.6); ajouter(b, cloche(3150, 0.4, METAL, 0.06, { frappe: 0.4, brillance: 9000 }), 0.01, 0.8); ajouter(b, cloche(4180, 0.3, METAL, 0.05, { frappe: 0.5, brillance: 9500 }), 0.12, 0.6); ajouter(b, aigu(0.02, 161, (t) => expo(t, 0.003) * 0.6), 0.19); return salle(b, 0.15, 0.72, 0.2); };
const griffe = (sec: number, n: number, g: number, v: number) => { const b = buf(sec), r = rng(g); for (let i = 0, t = 0.01; i < n && t < sec - 0.09; i++) { const d = 0.035 + 0.04 * r(); ajouter(b, bande(d, g + i, (u) => 2500 + 1600 * (u / d) + 300, 1.5, (u) => cl(d, u) ** 0.8 * (0.5 + 0.5 * r()) * v), t); t += (sec / n) * (0.7 + 0.6 * r()); } return b; };
const crayon = () => { const b = griffe(2.0, 40, 171, 1); ajouter(b, bande(1.9, 175, () => 5200, 0.7, (t) => att(t, 0.3) * (0.05 + 0.08 * t)), 0.05); return fondu(b, 0.005, 0.12); };
const crayonDoux = () => fondu(griffe(1.8, 15, 181, 0.6), 0.005, 0.1);
/** Bras et micros qui se bousculent : frottements, chocs mats sur les grilles. */
const micros = () => { const b = buf(0.9), r = rng(191); for (let i = 0; i < 8; i++) { const t0 = 0.7 * r(), c = 900 + 700 * r(); ajouter(b, toc(210 + 180 * r(), 0.1, 193 + i, 0.6), t0); ajouter(b, bande(0.14, 201 + i, () => c, 1, (t) => cl(0.14, t) ** 2 * 0.4), t0); } return salle(b, 0.2, 0.74, 0.3); };
const flash = () => { const b = buf(0.7); ajouter(b, aigu(0.03, 211, (t) => expo(t, 0.004)), 0); ajouter(b, bruit(0.12, 213, () => 2600, (t) => expo(t, 0.025) * 1.1), 0); ajouter(b, osc(0.6, (t) => 3200 + 4600 * t, (t) => att(t, 0.1) * (1 - t / 0.6) * 0.05), 0.06); return fondu(b, 0.0005, 0.1); };
const craquement = () => { const b = buf(0.6); ajouter(b, bande(0.45, 221, (t) => 420 + 240 * Math.sin(t * 23), 10, (t) => cl(0.45, t) ** 2 * (0.5 + 0.5 * Math.sin(TAU * 31 * t))), 0); return salle(b, 0.2, 0.76, 0.3); };
/** Une lettre de métal qui saute de son crochet, qui sonne au sol, qu'on accroche. */
const decroche = () => { const b = buf(0.5); ajouter(b, cloche(1420, 0.4, METAL, 0.07, { frappe: 0.6 }), 0.03, 0.8); ajouter(b, bande(0.08, 231, () => 2300, 3, (t) => cl(0.08, t)), 0, 0.5); return salle(b, 0.25, 0.8, 0.4); };
const lettre = (g: number, f: number) => { const b = buf(1.1); ajouter(b, cloche(f, 0.9, TOLE, 0.16, { frappe: 0.7, brillance: 4600 }), 0, 1); ajouter(b, toc(92, 0.3, g, 1), 0, 0.9); ajouter(b, cloche(f * 1.06, 0.6, TOLE, 0.1, { frappe: 0.6, brillance: 4200 }), 0.17, 0.5); ajouter(b, cloche(f * 1.12, 0.4, TOLE, 0.07, { frappe: 0.6, brillance: 4200 }), 0.27, 0.28); return salle(b, 0.32, 0.84, 0.7); };
const accroche = () => { const b = buf(0.8); ajouter(b, bande(0.2, 251, (t) => 700 + 600 * t, 2, (t) => cl(0.2, t) * 0.3), 0); ajouter(b, cloche(520, 0.55, TOLE, 0.13, { frappe: 0.6, brillance: 4200 }), 0.2, 0.8); ajouter(b, toc(130, 0.2, 253, 1), 0.2, 0.8); ajouter(b, cloche(1240, 0.3, METAL, 0.05, { frappe: 0.6 }), 0.24, 0.35); return salle(b, 0.28, 0.82, 0.5); };
/** Lettres qui s'allument une à une : relais secs, puis ronflement chaud des ampoules. */
const lumieres = () => { const b = buf(1.8); for (let i = 0; i < 11; i++) { const t0 = i < 8 ? i * 0.065 : 0.6 + (i - 8) * 0.1; ajouter(b, toc(420 + 26 * i, 0.07, 261 + i, 1), t0, 0.8); ajouter(b, aigu(0.02, 281 + i, (t) => expo(t, 0.003)), t0, 0.6); } ajouter(b, osc(1.7, () => 100, (t) => att(t, 0.6) * expo(Math.max(0, t - 0.9), 0.4) * 0.3, (p) => Math.sin(p) + 0.6 * Math.sin(2 * p) + 0.3 * Math.sin(4 * p)), 0.05); ajouter(b, bande(1.2, 299, (t) => 900 + 2600 * (t / 1.2), 0.8, (t) => cl(1.2, t) ** 1.5 * 0.22), 0.1); return salle(b, 0.3, 0.84, 0.6); };
const tictac = () => { const b = buf(1.8); for (let i = 0; i < 4; i++) ajouter(b, toc(i % 2 ? 1500 : 1900, 0.05, 301 + i, 0.8), i * 0.45); return salle(b, 0.3, 0.82, 0.3); };

// ------------------------------------------------------------------ Corps
const pas = (g = 311, f = 120) => { const b = buf(0.22); ajouter(b, toc(f, 0.16, g), 0, 0.9); ajouter(b, bande(0.07, g + 3, () => 1900, 0.9, (t) => cl(0.07, t) * 0.35), 0.02); return salle(b, 0.16, 0.72, 0.2); };
const course = () => { const b = buf(2.1); for (let i = 0; i < 7; i++) ajouter(b, pas(321 + i, i % 2 ? 128 : 112), 0.02 + i * 0.235, 0.8 + 0.2 * (i % 2)); return b; };
/** Il tremble : poignée de valise qui cliquette, dents serrées. */
const grelotte = () => { const b = buf(1.9), r = rng(331); for (let i = 0; i < 34; i++) ajouter(b, toc(900 + 500 * r(), 0.03, 333 + i, 0.6), 0.02 + i * 0.053 + 0.008 * r(), (0.4 + 0.6 * r()) * (0.4 + 0.6 * cl(1.9, i * 0.053))); return fondu(b, 0.01, 0.15); };
const direct = (g: number) => { const b = buf(0.4); ajouter(b, osc(0.38, (t) => 165 * (1 + 1.5 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.07)), 0); ajouter(b, bande(0.16, g, (t) => 1700 * expo(t, 0.09) + 380, 0.9, (t) => att(t, 0.0006) * expo(t, 0.022) * 1.2), 0); ajouter(b, bruit(0.12, g + 5, () => 900, (t) => expo(t, 0.035) * 1.2), 0.002); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.6); return salle(b, 0.22, 0.72, 0.35); };
const rate = () => fondu(bande(0.36, 351, (t) => 500 + 2100 * cl(0.36, t), 1.1, (t) => cl(0.36, t) ** 2.2), 0.01, 0.08);
const chute = () => { const b = buf(1.4); for (const [t0, v] of [[0, 0.7], [0.09, 1], [0.24, 0.4]]) { ajouter(b, osc(1.1, (t) => 58 * (1 + 0.9 * expo(t, 0.025)), (t) => att(t, 0.002) * expo(t, 0.22) * v), t0); ajouter(b, bruit(0.3, 361 + Math.round(t0 * 100), () => 620, (t) => expo(t, 0.05) * 1.3 * v), t0); } for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.4); return salle(b, 0.35, 0.82, 0.7); };
const coeur = () => { const b = buf(1.7); for (const t0 of [0, 0.28, 0.78, 1.06]) ajouter(b, osc(0.3, (t) => 52 * (1 + 0.6 * expo(t, 0.03)), (t) => att(t, 0.006) * expo(t, 0.075), (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), t0, t0 === 0.28 || t0 === 1.06 ? 0.7 : 1); return b; };

// ------------------------------------------------------------------ Grand air
const tonnerre = () => { const b = buf(2.6), r = rng(371); ajouter(b, aigu(0.16, 373, (t) => expo(t, 0.03) * 0.9), 0); for (let i = 0; i < 10; i++) ajouter(b, bruit(0.7, 375 + i, (t) => 900 * expo(t, 0.2) + 90, (t) => att(t, 0.01) * expo(t, 0.2) * (1.4 - 0.1 * i)), 0.02 + 0.13 * i * (0.6 + 0.8 * r())); ajouter(b, osc(2.2, (t) => 44 + 8 * Math.sin(t * 7), (t) => att(t, 0.03) * expo(t, 0.7) * 0.8), 0.03); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5); return fondu(salle(b, 0.25, 0.86, 0.8), 0.001, 0.6); };
/** Passages de pale, lourds et lents : le souffle de l'hélice. */
const helice = () => { const b = buf(3.0); for (let i = 0; i < 9; i++) { ajouter(b, bande(0.28, 391 + i, (t) => 260 + 480 * cl(0.28, t), 0.9, (t) => cl(0.28, t) ** 2), 0.02 + i * 0.302); ajouter(b, osc(0.26, () => 62, (t) => cl(0.26, t) ** 2 * 0.7), 0.02 + i * 0.302); } return fondu(b, 0.06, 0.4); };
const rafale = () => fondu(bande(1.8, 401, (t) => 340 + 420 * cl(1.8, t) + 60 * Math.sin(t * 6), 0.9, (t) => cl(1.8, t) ** 1.6), 0.05, 0.4);
const oiseaux = () => { const b = buf(1.2), r = rng(411); for (let i = 0; i < 7; i++) { const f = 2700 + 900 * r(); ajouter(b, osc(0.12, (t) => f + 900 * Math.sin(PI * (t / 0.12)), (t) => cl(0.12, t) ** 1.5 * 0.7), 0.13 * i + 0.03 * r(), 0.6 + 0.4 * r()); } return salle(b, 0.3, 0.8, 0.4); };

// ------------------------------------------------------------------ Public (souffles et voyelles, sans mot)
const bravos = (sec: number, n: number, g: number) => { const b = buf(sec), r = rng(g); for (let i = 0; i < n; i++) { const p = 0.22 + 0.1 * r(), f = 900 + 1100 * r(), v = 0.35 + 0.65 * r(), t1 = sec - 0.25 - 0.5 * r(); for (let t = 0.18 * r(); t < t1; t += p * (0.92 + 0.16 * r())) ajouter(b, bande(0.045, g + i, () => f, 1.2, (u) => att(u, 0.0008) * expo(u, 0.009)), t, v * Math.min(1, 0.3 + t * 3) * Math.min(1, (sec - t) * 2)); } return salle(b, 0.22, 0.78, 0.4); };
const voix = (sec: number, n: number, g: number, f: [number, number], monte: number, tombe: number, form: [number, number]) => { const b = buf(sec), r = rng(g); for (let k = 0; k < n; k++) { const f0 = f[0] * (f[1] / f[0]) ** r(), t0 = 0.12 * r(), v = 5 + 2 * r(); ajouter(b, osc(sec - t0 - 0.001, (t) => f0 * (1 + monte * cl(sec * 0.8, t)) * (1 + 0.012 * Math.sin(TAU * v * t)), (t) => att(t, 0.12) * expo(Math.max(0, t - sec * 0.3), tombe) * 0.5, (p) => Math.sin(p) + 0.7 * Math.sin(2 * p) + 0.5 * Math.sin(3 * p) + 0.32 * Math.sin(4 * p) + 0.2 * Math.sin(5 * p)), t0); } const x = filtreBande(b, form[0], 1.4), y = filtreBande(b, form[1], 2.2), s = bande(sec, g + 9, () => 1300, 0.6, (t) => att(t, 0.1) * expo(Math.max(0, t - sec * 0.3), tombe)); let m = 0; for (let i = 0; i < b.length; i++) { b[i] = x[i] + 0.7 * y[i]; m = Math.max(m, Math.abs(b[i])); } for (let i = 0; i < b.length; i++) b[i] = b[i] / (m || 1) + (s[i] ?? 0) * 0.35; return fondu(salle(b, 0.3, 0.8, 0.5), 0.02, 0.35); };

// ------------------------------------------------------------------ Le rêve
const ailes = () => { const b = buf(3.0); for (let i = 0; i < 4; i++) { ajouter(b, bande(0.52, 501 + i, (t) => 220 + 760 * cl(0.52, t), 0.8, (t) => cl(0.52, t) ** 1.7), 0.02 + i * 0.698); ajouter(b, osc(0.5, (t) => 70 - 20 * t, (t) => cl(0.5, t) ** 2 * 0.5), 0.02 + i * 0.698); } return salle(fondu(b, 0.02, 0.3), 0.3, 0.84, 0.6); };
/** Le papillon s'ouvre : grande inspiration, pluie d'étincelles de verre. */
const eclosion = () => { const b = buf(2.5), r = rng(511); ajouter(b, bande(0.8, 513, (t) => 240 + 2600 * (t / 0.8) ** 1.6, 0.9, (t) => cl(0.8, t) ** 1.2 * 0.8), 0); ajouter(b, osc(1.6, (t) => 58 + 14 * expo(t, 0.3), (t) => att(t, 0.05) * expo(t, 0.5) * 0.9), 0.4); for (let i = 0; i < 30; i++) ajouter(b, cloche(1800 + 3400 * r(), 0.5, VERRE, 0.1, { frappe: 0.1, brillance: 9000 }), 0.35 + 1.4 * r() ** 1.4, 0.16 + 0.16 * r()); return salle(b, 0.4, 0.86, 0.9); };
const abeille = () => { const b = osc(1.3, (t) => 205 + 60 * cl(1.3, t) + 16 * Math.sin(TAU * 7 * t), (t) => att(t, 0.12) * (0.35 + 0.65 * (t / 1.3) ** 2), (p) => { const s = Math.sin(p); return s * 0.5 + 0.5 * Math.sign(s) * Math.abs(s) ** 0.4 + 0.35 * Math.sin(3 * p); }), h = filtreBande(b, 1500, 0.8); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.5 + h[i] * 0.9; return fondu(b, 0.03, 0.05); };
const piqure = () => { const b = buf(1.0); ajouter(b, direct(531), 0, 1); ajouter(b, osc(0.3, (t) => 2600 * expo(t, 0.12) + 240, (t) => att(t, 0.001) * expo(t, 0.06) * 0.6), 0); ajouter(b, bruit(0.5, 535, (t) => 5200 * expo(t, 0.16) + 200, (t) => expo(t, 0.12) * 0.9), 0); ajouter(b, osc(0.8, (t) => 50 - 10 * t, (t) => expo(t, 0.22) * 0.9), 0); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5); return salle(b, 0.3, 0.8, 0.5); };
const montee = () => { const b = buf(1.5); ajouter(b, bande(1.4, 541, (t) => 180 + 1500 * (t / 1.4) ** 2, 1, (t) => (t / 1.4) ** 1.8), 0); ajouter(b, osc(1.4, (t) => 48 + 34 * (t / 1.4), (t) => (t / 1.4) ** 1.5 * 0.6), 0); return fondu(b, 0.05, 0.08); };

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
const NA = Math.round(8 * SR);
const blanc = (g: number) => { const b = new Float32Array(NA), r = rng(g); for (let i = 0; i < NA; i++) b[i] = r() * 2 - 1; return b; };
/** Air filtré en boucle autour de `f`, avec une houle lente (nombre entier de cycles). */
const air = (g: number, f: number, q: number, v: number, houle = 1, prof = 0.4) => { const b = periodique(blanc(g), (x) => filtreBande(x, f, q)); let m = 0; for (let i = 0; i < NA; i++) m = Math.max(m, Math.abs(b[i])); for (let i = 0; i < NA; i++) b[i] *= (v / m) * (1 - prof + prof * Math.sin((TAU * houle * i) / NA)); return b; };
const mele = (...L: Float32Array[]) => { const y = new Float32Array(NA); for (const l of L) for (let i = 0; i < NA; i++) y[i] += l[i] ?? 0; return y; };
const ton = (f: number, v: number, harm: number[] = [1], trem = 0, ft = 1) => { const y = new Float32Array(NA), F = Math.round(f * 8) / 8; for (let i = 0; i < NA; i++) { const t = i / SR; let s = 0; harm.forEach((h, k) => { s += h * Math.sin(TAU * F * (k + 1) * t); }); y[i] = s * v * (1 - trem + trem * Math.sin(TAU * (Math.round(ft * 8) / 8) * t)); } return y; };
const gens = (g: number, n: number, v: number, coupe: number, rev = 0.4) => { const m = murmure(8, g, n), y = periodique(periodique(m, (b) => { const w = reverbe(b, 0.8, 0.45); for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - rev) + w[i] * rev * 1.4; return b; }), (b) => passeBas(b, () => coupe)); let c = 0; for (let i = 0; i < NA; i++) c = Math.max(c, Math.abs(y[i])); for (let i = 0; i < NA; i++) y[i] *= v / (c || 1); return y; };
const seme = (g: number, n: number, f: (i: number, r: () => number) => Float32Array, v: number) => { const y = new Float32Array(NA), r = rng(g); for (let i = 0; i < n; i++) boucleDans(y, f(i, r), 8 * ((i + 0.7 * r()) / n), v * (0.5 + 0.5 * r())); return y; };
const piaf = (r: () => number) => { const b = buf(0.5), n = 2 + Math.floor(2.9 * r()), f = 2800 + 1700 * r(); for (let i = 0; i < n; i++) ajouter(b, osc(0.07, (t) => f + 900 * Math.sin(PI * (t / 0.07)) * (i % 2 ? -1 : 1), (t) => cl(0.07, t) ** 1.6), i * 0.1); return b; };
const frappe = (g: number, r: () => number) => { const b = buf(1.2); for (let i = 0, t = 0; t < 1.1; i++) { const c = 2700 + 500 * r(); ajouter(b, bande(0.03, g + i, () => c, 2.4, (x) => att(x, 0.0005) * expo(x, 0.005)), t, 0.6 + 0.5 * r()); t += 0.07 + 0.09 * r(); } return b; };
const AMB: Record<string, () => Float32Array> = {
  "amb-maison": () => mele(air(601, 320, 0.7, 0.12), seme(603, 9, (_i, r) => piaf(r), 0.3), seme(605, 8, () => toc(1700, 0.04, 607, 0.6), 0.16), ton(120, 0.012, [1, 0.5])),
  "amb-piste": () => mele(air(611, 420, 0.7, 0.5, 2, 0.5), air(613, 150, 0.7, 0.35, 1, 0.3), ton(62, 0.1, [1, 0.7, 0.45, 0.3], 0.35, 6), seme(615, 3, (_i, r) => piaf(r), 0.12)),
  "amb-orage": () => mele(air(621, 210, 0.5, 0.8, 3, 0.4), air(623, 3200, 0.6, 0.28, 2, 0.3), ton(78, 0.26, [1, 0.8, 0.5, 0.35], 0.4, 7), seme(625, 26, (i) => toc(180 + 40 * (i % 4), 0.1, 627 + i, 0.8), 0.35)),
  "amb-surplus": () => mele(air(631, 260, 0.7, 0.16), seme(633, 8, () => toc(1300, 0.05, 635, 0.7), 0.2), seme(637, 3, () => craquement(), 0.14), ton(100, 0.02, [1, 0.6, 0.3])),
  "amb-cabine": () => mele(air(641, 380, 0.5, 0.42, 1, 0.12), ton(92, 0.16, [1, 0.6, 0.4, 0.22], 0.12, 4), gens(643, 6, 0.16, 1700, 0.2)),
  "amb-village": () => mele(gens(651, 16, 0.42, 3000, 0.3), air(653, 2600, 0.7, 0.22, 1, 0.12), seme(655, 7, (_i, r) => piaf(r), 0.22), air(657, 900, 0.8, 0.12, 2, 0.4)),
  "amb-rue": () => mele(air(661, 240, 0.6, 0.35, 2, 0.4), gens(663, 7, 0.14, 1800, 0.4), seme(665, 3, () => osc(1.6, (t) => 92 + 24 * cl(1.6, t), (t) => cl(1.6, t) ** 2 * 0.6, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p)), 0.35)),
  "amb-presse": () => mele(gens(671, 26, 0.62, 2700, 0.35), seme(673, 5, (i, r) => frappe(675 + i * 20, r), 0.3), seme(679, 5, () => flash(), 0.16), ton(100, 0.02, [1, 0.5])),
  "amb-calme": () => mele(air(681, 330, 0.7, 0.2), gens(683, 3, 0.05, 1200, 0.5), seme(685, 8, () => toc(1700, 0.05, 687, 0.7), 0.13), ton(100, 0.024, [1, 0.6, 0.3])),
  "amb-reve": () => mele(air(691, 520, 1.4, 0.3, 2, 0.5), ton(55, 0.22, [1, 0.35, 0.2], 0.3, 0.5), ton(82.5, 0.12, [1, 0.3], 0.3, 0.25), seme(693, 20, (_i, r) => cloche(2200 + 2600 * r(), 0.5, VERRE, 0.12, { frappe: 0.05 }), 0.09)),
};

export function genererAliVoyage(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("fente", fente()); S("paillasson", paillasson()); S("deplie", deplie()); S("billet", billet()); S("corbeille", corbeille()); S("feuilles", feuilles()); S("affiche", affiche()); S("tampon", tampon());
  S("sonnette", sonnette()); S("parachute", parachute()); S("sangle", sangle()); S("tasses", tasses()); S("cuillere", cuillere()); S("valise", valise()); S("tape", tape()); S("poignee", poignee()); S("epingle", epingle());
  S("crayon", crayon()); S("crayon-doux", crayonDoux()); S("micros", micros()); S("flash", flash()); S("craquement", craquement()); S("decroche", decroche()); S("lettre", lettre(241, 330)); S("lettre-2", lettre(243, 392)); S("lettre-3", lettre(247, 278)); S("accroche", accroche()); S("lumieres", lumieres()); S("tictac", tictac());
  S("pas", pas()); S("course", course()); S("grelotte", grelotte()); S("direct", direct(341)); S("direct-2", direct(347)); S("rate", rate()); S("chute", chute()); S("coeur", coeur());
  S("tonnerre", tonnerre()); S("helice", helice()); S("rafale", rafale()); S("oiseaux", oiseaux());
  S("bravos", bravos(3.0, 30, 421)); S("clameur", voix(1.9, 34, 431, [130, 380], 0.12, 0.5, [780, 1250])); S("oh", voix(1.3, 20, 441, [120, 300], -0.08, 0.35, [480, 860]));
  S("ailes", ailes()); S("eclosion", eclosion()); S("abeille", abeille()); S("piqure", piqure()); S("montee", montee());
  for (const [n, f] of Object.entries(AMB)) S(n, f(), 0.7);
}

// Lancé directement : écrit les WAV et leurs durées (le manifeste partagé n'est pas touché).
if (process.argv[1]?.endsWith("synth-ali-voyage.ts")) {
  const dir = "video/public/sfx/ali-voyage", sortie = "video/histoire/blocs/conte/ali/lieux/voyage/durees.json", D: Record<string, number> = {};
  fs.mkdirSync(dir, { recursive: true }); genererAliVoyage(dir);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
  fs.writeFileSync(sortie, `${JSON.stringify(D, null, 1)}\n`); console.log(`${Object.keys(D).length} bruitages dans ${dir}/`);
}
