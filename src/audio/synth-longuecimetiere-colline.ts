/**
 * Bruitages du lieu « colline » (longue du cimetière : l'ouverture et le chapitre 1) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Ouverture : mottes, hoquet, recul, casquette, onde, leve.   Règle : aile, piou, pelletee, croc, mache.   Refus : fouille, sabot, papier, brioche, silence, louche, couvercle, clac, pose, reveil.
 *   Frère : hum, pas-1/2, pierre.   Banc : saison, page, bouquet, mimi, plouf, danse.   Divers : souffle, souffle-2, doigts.
 *   Boucles (8 s, sans raccord) : amb-orage, amb-dore, amb-nuit, amb-fournil, amb-cuisine, amb-pluie, amb-hiver, amb-printemps, amb-foule.
 * Les cloches, la terre et le « flouf » viennent des sons communs. Générés par `npx tsx scripts/gen-sfx-longuecimetiere-colline.ts`.
 */
import { buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, cloche, ecrireSfx, type Partiel } from "./synth-numbers";
import { boucle, humide, osc } from "./synth-longuecimetiere";

const cl = (d: number, t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const TOLE: Partiel[] = [[1, 1, 1], [1.52, 0.7, 0.7], [2.41, 0.55, 0.5], [3.35, 0.4, 0.35], [5.2, 0.2, 0.2]];
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];

// ------------------------------------------------------------------ Ouverture
/** Les mottes qui retombent dans l'herbe. */
const mottes = () => { const b = buf(1.8), r = rng(61); for (let i = 0; i < 34; i++) { const t0 = 0.05 + 1.5 * r() ** 1.3, f = 90 + 120 * r(); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.002) * expo(t, 0.03) * 0.8), t0, 0.3 + 0.5 * r()); ajouter(b, bruit(0.1, 70 + i, () => 900, (t) => expo(t, 0.018)), t0, 0.3 * r() + 0.1); } return fondu(b, 0.003, 0.3); };
/** Trente personnes qui retiennent leur souffle d'un coup (aucune voix : de l'air). */
const hoquet = () => { const b = buf(0.75), r = rng(62); for (let i = 0; i < 16; i++) { const d = 0.24 + 0.14 * r(), f = 1100 + 900 * r(); ajouter(b, bande(d, 80 + i, (t) => f + 1500 * (t / d), 1.4, (t) => (t / d) ** 1.4 * (1 - lisse((t - d * 0.86) / (d * 0.14)))), 0.1 * r(), 0.3 + 0.4 * r()); } return fondu(b, 0.004, 0.1); };
/** Un pas en arrière tous ensemble, dans l'herbe mouillée. */
const recul = () => { const b = buf(0.95), r = rng(63); for (let i = 0; i < 46; i++) { const t0 = (i % 2 ? 0.34 : 0.05) + 0.12 * r(); ajouter(b, bruit(0.12, 100 + i, () => 500 + 900 * r(), (t) => att(t, 0.006) * expo(t, 0.035)), t0, 0.3 + 0.4 * r()); ajouter(b, osc(0.09, () => 74 + 30 * r(), (t) => att(t, 0.003) * expo(t, 0.028)), t0, 0.4 * r()); } return fondu(b, 0.003, 0.15); };
const etoffe = (g: number, d: number) => () => { const b = buf(d + 0.1); ajouter(b, bande(d, g, (t) => 1000 + 1500 * cl(d, t), 0.7, (t) => cl(d, t) ** 1.5), 0); ajouter(b, bruit(0.08, g + 1, () => 700, (t) => expo(t, 0.02) * 0.6), d * 0.7); return fondu(b, 0.005, 0.08); };
/** L'air qui s'ouvre avec l'onde dorée : nappe claire, très douce. */
const ondeA = () => { const D = 2.2, b = buf(D); [784, 1176, 1568].forEach((f, i) => ajouter(b, osc(D, (t) => f * (1 + 0.004 * Math.sin(t * (3 + i))), (t) => lisse(t / 0.4) * (1 - lisse((t - 0.8) / 1.4)) * (0.22 - 0.05 * i)), 0)); ajouter(b, bande(D, 141, (t) => 1400 + 1800 * (t / D), 0.6, (t) => cl(D, t) ** 1.6 * 0.3), 0); return fondu(humide(b, 0.4, 0.3), 0.01, 0.5); };
/** La caméra s'élève au-dessus du cimetière (carton-titre). */
const leve = () => { const D = 5.4, b = buf(D), e = (t: number) => lisse(t / 1.4) * (1 - lisse((t - 3.8) / 1.6)); [[98, 0.7], [147, 0.45], [196, 0.36], [294, 0.18], [392, 0.1]].forEach(([f, a], i) => ajouter(b, osc(D, (t) => f * (1 + 0.003 * Math.sin(t * (1.1 + i * 0.3))), (t) => e(t) * a * (0.82 + 0.18 * Math.sin(6.28 * (0.24 + 0.08 * i) * t))), 0)); ajouter(b, bande(D, 151, (t) => 420 + 1100 * lisse(t / 3.4), 0.6, (t) => e(t) * 0.4), 0); return fondu(humide(b, 0.4, 0.5), 0.02, 0.8); };

// ------------------------------------------------------------------ La règle
const aile = () => { const b = buf(0.95); for (let i = 0; i < 8; i++) ajouter(b, bande(0.075, 160 + i, (t) => 900 + 1700 * cl(0.075, t), 0.9, (t) => cl(0.075, t) ** 1.2), 0.02 + i * 0.1 - 0.003 * i * i, 1 - 0.09 * i); return fondu(b, 0.003, 0.1); };
const piou = () => { const b = buf(0.75); [[2900, 3700, 0.08], [3500, 2700, 0.09], [3100, 4100, 0.07]].forEach(([a, z, d], i) => ajouter(b, osc(d, (t) => a + (z - a) * (t / d), (t) => cl(d, t) * 0.7), i * 0.15)); return fondu(humide(b, 0.3, 0.2), 0.003, 0.15); };
const pelletee = () => { const b = buf(0.95), r = rng(64); ajouter(b, bande(0.2, 171, (t) => 1500 + 1400 * (t / 0.2), 0.8, (t) => cl(0.2, t) * 0.8), 0); for (let i = 0; i < 16; i++) ajouter(b, bruit(0.06, 180 + i, () => 700, (t) => expo(t, 0.014)), 0.4 + 0.3 * r(), 0.3 + 0.5 * r()); ajouter(b, osc(0.16, () => 82, (t) => att(t, 0.004) * expo(t, 0.05)), 0.42, 0.9); return fondu(b, 0.003, 0.12); };
/** Une bouchée : croûte qui craque, sèche et gourmande. */
const croc = (g: number, n: number) => () => { const b = buf(0.5), r = rng(g); for (let i = 0; i < n; i++) ajouter(b, bande(0.02, g + 10 + i, () => 1500 + 3000 * r(), 1.6, (t) => expo(t, 0.0045)), 0.012 * i + 0.02 * r(), 0.4 + 0.6 * r()); ajouter(b, bruit(0.14, g + 60, () => 1200, (t) => att(t, 0.004) * expo(t, 0.04) * 0.6), 0.02); return fondu(b, 0.002, 0.1); };
const mache = () => { const b = buf(1.5), r = rng(65); for (let k = 0; k < 5; k++) for (let i = 0; i < 6; i++) ajouter(b, bande(0.03, 230 + k * 9 + i, () => 800 + 1300 * r(), 1.2, (t) => expo(t, 0.008)), 0.05 + k * 0.28 + 0.012 * i, 0.2 + 0.3 * r()); return fondu(b, 0.003, 0.1); };

// ------------------------------------------------------------------ Les trois refus
/** Le bric-à-brac qui vole hors du coffre : bois, fer-blanc, papier. */
const fouille = () => { const b = buf(2.6), r = rng(66); for (let i = 0; i < 26; i++) { const t0 = 0.03 + i * 0.094 + 0.04 * r(), k = i % 3; if (k === 0) ajouter(b, osc(0.11, () => 230 + 330 * r(), (t) => att(t, 0.001) * expo(t, 0.022)), t0, 0.6); else if (k === 1) ajouter(b, cloche(620 + 900 * r(), 0.3, TOLE, 0.1, { frappe: 0.3 }), t0, 0.35); else ajouter(b, bande(0.13, 260 + i, (t) => 2300 + 1700 * cl(0.13, t), 0.8, (t) => cl(0.13, t)), t0, 0.4); } return fondu(b, 0.003, 0.25); };
const sabot = () => { const b = buf(0.6); [[0, 340, 1], [0.14, 392, 0.8], [0.27, 340, 0.65]].forEach(([t0, f, a]) => { ajouter(b, osc(0.13, () => f, (t) => att(t, 0.001) * expo(t, 0.026)), t0, a); ajouter(b, osc(0.08, () => f * 2.7, (t) => att(t, 0.001) * expo(t, 0.012)), t0, a * 0.5); }); return fondu(b, 0.001, 0.08); };
const papier = () => { const b = buf(0.7), r = rng(67); for (let i = 0; i < 15; i++) ajouter(b, bande(0.04, 300 + i, () => 2500 + 2600 * r(), 1, (t) => expo(t, 0.01)), 0.42 * r(), 0.3 + 0.5 * r()); ajouter(b, bande(0.4, 320, (t) => 3000 - 1300 * t, 0.6, (t) => cl(0.4, t) * 0.35), 0.04); return fondu(b, 0.004, 0.12); };
/** Plus rien : l'air qui retombe après la dernière frappe. */
const silence = () => { const b = buf(1.9); ajouter(b, osc(1.8, (t) => 96 - 10 * t, (t) => att(t, 0.02) * expo(t, 0.5) * 0.6), 0); ajouter(b, bande(1.6, 331, (t) => 900 - 400 * t, 0.6, (t) => att(t, 0.05) * expo(t, 0.45) * 0.5), 0); return fondu(humide(b, 0.5, 0.3), 0.004, 0.5); };
const louche = () => { const b = buf(1.6); for (let i = 0; i < 4; i++) ajouter(b, cloche(1240 + 60 * (i % 2), 0.35, TOLE, 0.08, { frappe: 0.4 }), 0.04 + i * 0.38, 0.4); ajouter(b, bande(1.5, 341, (t) => 500 + 200 * Math.sin(t * 8), 0.8, (t) => cl(1.5, t) * 0.35 * (0.6 + 0.4 * Math.sin(t * 8))), 0); return fondu(b, 0.004, 0.2); };
const couvercle = () => { const b = buf(0.6); ajouter(b, cloche(870, 0.5, TOLE, 0.12, { frappe: 0.5 }), 0, 0.8); ajouter(b, cloche(905, 0.4, TOLE, 0.08, { frappe: 0.4 }), 0.055, 0.4); ajouter(b, cloche(880, 0.3, TOLE, 0.06, { frappe: 0.4 }), 0.098, 0.25); return fondu(b, 0.001, 0.12); };
/** Le couvercle qui retombe sur la cocotte : le « clac » qui arrête tout. */
const clac = () => { const b = buf(0.95); ajouter(b, cloche(520, 0.8, TOLE, 0.2, { frappe: 0.7 }), 0); ajouter(b, osc(0.2, () => 118, (t) => att(t, 0.001) * expo(t, 0.05)), 0, 1); ajouter(b, bruit(0.06, 351, () => 3800, (t) => expo(t, 0.008) * 0.8), 0); return fondu(humide(b, 0.18, 0.2), 0.0006, 0.25); };
const pose = () => { const b = buf(0.7); ajouter(b, osc(0.35, (t) => 92 - 40 * t, (t) => att(t, 0.003) * expo(t, 0.09)), 0); ajouter(b, cloche(410, 0.5, TOLE, 0.1, { frappe: 0.3 }), 0.004, 0.35); ajouter(b, bruit(0.16, 361, () => 700, (t) => expo(t, 0.04) * 0.6), 0.01); return fondu(b, 0.002, 0.15); };
/** Les jours qui défilent : tic, tac, accéléré. */
const defile = () => { const b = buf(2.2); for (let i = 0; i < 17; i++) ajouter(b, osc(0.05, () => (i % 2 ? 1650 : 2100), (t) => att(t, 0.0006) * expo(t, 0.009)), 0.02 + i * 0.125, 0.8); ajouter(b, bande(2.1, 371, (t) => 700 + 700 * Math.abs(Math.sin(t * 4.45)), 0.7, (t) => cl(2.1, t) * 0.4 * Math.abs(Math.sin(t * 4.45))), 0); return fondu(b, 0.003, 0.15); };

// ------------------------------------------------------------------ Le frère ; le banc ; la main
/** Un reniflement vexé (par le nez, sans voix). */
const hum = () => { const b = buf(0.6); ajouter(b, bande(0.2, 381, (t) => 1700 - 700 * (t / 0.2), 1.1, (t) => cl(0.2, t) ** 1.2), 0); ajouter(b, bande(0.26, 382, (t) => 1100 - 400 * (t / 0.26), 1, (t) => cl(0.26, t) * 0.8), 0.24); return fondu(b, 0.005, 0.1); };
const pas = (g: number, f: number) => () => { const b = buf(0.3), r = rng(g); ajouter(b, osc(0.1, () => f, (t) => att(t, 0.002) * expo(t, 0.024)), 0, 0.8); for (let i = 0; i < 11; i++) ajouter(b, bande(0.024, g + 20 + i, () => 1300 + 2100 * r(), 1.3, (t) => expo(t, 0.006)), 0.1 * r(), 0.15 + 0.4 * r()); return fondu(b, 0.001, 0.07); };
const pierre = () => { const b = buf(0.5); ajouter(b, bruit(0.2, 421, () => 520, (t) => att(t, 0.012) * expo(t, 0.05)), 0); ajouter(b, bande(0.3, 422, () => 1600, 0.8, (t) => cl(0.3, t) * 0.25), 0.08); return fondu(b, 0.006, 0.12); };
/** Une saison chasse l'autre. */
const saison = () => { const b = buf(1.0); ajouter(b, bande(0.8, 431, (t) => 500 + 2600 * cl(0.8, t), 0.6, (t) => cl(0.8, t) ** 1.6), 0); [1568, 2093, 2637].forEach((f, i) => ajouter(b, cloche(f, 0.6, VERRE, 0.12, { frappe: 0.1 }), 0.34 + 0.06 * i, 0.16)); return fondu(b, 0.01, 0.2); };
const page = () => { const b = buf(0.36); ajouter(b, bande(0.22, 441, (t) => 1800 + 2700 * (t / 0.22), 0.8, (t) => cl(0.22, t) ** 1.1), 0); ajouter(b, bruit(0.03, 442, () => 3200, (t) => expo(t, 0.006) * 0.8), 0.2); return fondu(b, 0.003, 0.07); };
const bouquetS = () => { const b = buf(0.8), r = rng(68); for (let i = 0; i < 22; i++) ajouter(b, bande(0.05, 450 + i, () => 1900 + 2400 * r(), 1.2, (t) => cl(0.05, t)), 0.55 * r(), 0.15 + 0.3 * r()); return fondu(b, 0.005, 0.15); };
/** Elle chante faux : quatre notes de flûte à bec un peu de travers (aucune voix). */
const mimi = () => { const b = buf(1.35); [587, 640, 706, 560].forEach((f, i) => { ajouter(b, osc(0.3, (t) => f * (1 + 0.02 * Math.sin(t * 38)), (t) => att(t, 0.03) * (1 - lisse((t - 0.2) / 0.1)) * 0.6), i * 0.29); ajouter(b, bande(0.28, 480 + i, () => f * 2.2, 2, (t) => cl(0.28, t) * 0.16), i * 0.29); }); return fondu(humide(b, 0.2, 0.1), 0.005, 0.15); };
const plouf = () => { const b = buf(0.9), r = rng(69); for (let i = 0; i < 7; i++) { const f = 420 + 700 * r(); ajouter(b, osc(0.11, (t) => f * (1 + 2.4 * t), (t) => att(t, 0.004) * expo(t, 0.032)), 0.04 + 0.6 * r(), 0.4 + 0.4 * r()); } ajouter(b, bande(0.4, 491, () => 1500, 0.7, (t) => cl(0.4, t) * 0.25), 0); return fondu(b, 0.003, 0.15); };
/** Ses petits pas de danse. */
const danse = () => { const b = buf(1.15), r = rng(70); for (let i = 0; i < 4; i++) { ajouter(b, osc(0.09, () => 120 + 20 * (i % 2), (t) => att(t, 0.002) * expo(t, 0.024)), 0.02 + i * 0.33, 0.8); for (let k = 0; k < 6; k++) ajouter(b, bruit(0.05, 500 + i * 7 + k, () => 900, (t) => expo(t, 0.012)), 0.02 + i * 0.33 + 0.05 * r(), 0.3); } return fondu(b, 0.002, 0.08); };
const doigts = () => { const b = buf(0.3); ajouter(b, bruit(0.16, 511, () => 650, (t) => att(t, 0.01) * expo(t, 0.04)), 0); return fondu(b, 0.005, 0.08); };
const souffle = (d: number, g: number, a: number, z: number) => () => { const b = buf(d); ajouter(b, bande(d, g, (t) => a + (z - a) * cl(d, t), 0.7, (t) => cl(d, t) ** 2), 0); return fondu(b, 0.02, 0.1); };

// ------------------------------------------------------------------ Ambiances (8 s)
const D = 8.4, vent = (g: number, f: number, prof: number, a: number) => bande(D, g, (t) => f * (1 + prof * Math.sin((6.2832 * t) / 8) + 0.5 * prof * Math.sin((6.2832 * 3 * t) / 8 + 1)), 0.6, (t) => a * (0.62 + 0.26 * Math.sin((6.2832 * 2 * t) / 8 + g) + 0.12 * Math.sin((6.2832 * 5 * t) / 8)));
const feuilles = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) ajouter(b, bande(0.05, g + 9 + i, () => 2300 + 2500 * r(), 1.4, (t) => cl(0.05, t)), 0.2 + 7.8 * r(), a * (0.3 + 0.7 * r())); };
const oiseaux = (b: Float32Array, g: number, n: number, a: number) => { const r = rng(g); for (let i = 0; i < n; i++) { const t0 = 0.3 + 7.2 * r(), f = 2500 + 1700 * r(), m = 2 + Math.floor(3 * r()), v = a * (0.35 + 0.65 * r()); for (let k = 0; k < m; k++) ajouter(b, osc(0.08, (t) => f * (1 + (k % 2 ? -1 : 1) * 2.4 * t), (t) => cl(0.08, t)), t0 + k * 0.12, v); } };
const ambOrage = () => { const b = buf(D); ajouter(b, vent(601, 420, 0.4, 0.9), 0); ajouter(b, vent(602, 1300, 0.3, 0.35), 0); feuilles(b, 603, 44, 0.16); const r = rng(604); for (let i = 0; i < 3; i++) { const t0 = 0.8 + i * 2.5 + r(); for (let k = 0; k < 3; k++) ajouter(b, bande(0.2, 605 + i * 4 + k, () => 950 + 90 * k, 5, (t) => cl(0.2, t) * (0.7 + 0.3 * Math.sin(t * 420))), t0 + k * 0.3, 0.16); } return boucle(b); };
/** Fin d'après-midi : vent doux, quelques oiseaux, cent cloches muettes qui tintent à peine contre leur arceau. */
const ambDore = () => { const b = buf(D); ajouter(b, vent(611, 520, 0.3, 0.6), 0); feuilles(b, 612, 34, 0.12); oiseaux(b, 613, 7, 0.1); const r = rng(614); for (let i = 0; i < 9; i++) ajouter(b, cloche(1700 + 900 * r(), 0.5, TOLE, 0.05, { frappe: 0.1 }), 0.3 + 7.2 * r(), 0.05 + 0.05 * r()); return boucle(b); };
const ambNuit = () => { const b = buf(D); ajouter(b, vent(621, 360, 0.25, 0.4), 0); for (let i = 0; i < 26; i++) for (let k = 0; k < 3; k++) ajouter(b, osc(0.03, () => 4300 + 120 * (i % 3), (t) => cl(0.03, t)), 0.05 + i * 0.32 + k * 0.045, 0.13); return boucle(b); };
const ambFournil = () => { const b = buf(D), r = rng(631); ajouter(b, bruit(D, 632, () => 260, (t) => 0.7 + 0.2 * Math.sin((6.2832 * 3 * t) / 8)), 0, 0.8); for (let i = 0; i < 70; i++) ajouter(b, bande(0.03, 640 + i, () => 1300 + 2600 * r(), 1.6, (t) => expo(t, 0.005)), 8 * r(), 0.12 + 0.4 * r() ** 3); return boucle(b); };
const ambCuisine = () => { const b = buf(D), r = rng(711); ajouter(b, bruit(D, 712, () => 520, () => 0.3), 0); for (let i = 0; i < 90; i++) { const f = 180 + 330 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 4 * t), (t) => cl(0.07, t)), 8.2 * r(), 0.1 + 0.22 * r()); } return boucle(b); };
const ambPluie = () => { const b = buf(D), r = rng(801), g = aigu(D, 802, () => 0.22); passeHaut(g, 1800); ajouter(b, g, 0); ajouter(b, bruit(D, 803, () => 900, () => 0.4), 0); for (let i = 0; i < 160; i++) ajouter(b, bande(0.02, 810 + i, () => 1600 + 2400 * r(), 1.4, (t) => expo(t, 0.004)), 8.3 * r(), 0.1 + 0.3 * r()); return boucle(b); };
const ambHiver = () => { const b = buf(D); ajouter(b, vent(981, 300, 0.35, 0.7), 0); ajouter(b, vent(982, 2100, 0.2, 0.12), 0); return boucle(b); };
const ambPrintemps = () => { const b = buf(D); ajouter(b, vent(991, 600, 0.25, 0.3), 0); oiseaux(b, 992, 22, 0.26); const r = rng(993); for (let i = 0; i < 3; i++) ajouter(b, osc(1.1, () => 210 + 14 * i, (t) => cl(1.1, t) * (0.6 + 0.4 * Math.sin(t * 150))), 0.5 + 2.4 * i + r(), 0.05); return boucle(b); };
/** Trente personnes qui remuent sans parler : étoffes, semelles, reniflements. */
const ambFoule = () => { const b = buf(D), r = rng(1001); ajouter(b, bruit(D, 1002, () => 380, () => 0.22), 0); for (let i = 0; i < 40; i++) { const d = 0.12 + 0.2 * r(); ajouter(b, bande(d, 1010 + i, () => 600 + 1500 * r(), 0.8, (t) => cl(d, t)), 8 * r(), 0.1 + 0.16 * r()); } return boucle(b); };

export function genererLonguecimetiereColline(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  const S: Record<string, () => Float32Array> = { mottes, hoquet, recul, casquette: etoffe(131, 0.34), onde: ondeA, leve, aile, piou, pelletee, croc: croc(210, 13), brioche: croc(290, 22), mache, fouille, sabot, papier, silence, louche, couvercle, clac, pose, defile, hum, "pas-1": pas(391, 96), "pas-2": pas(401, 84), pierre, saison, page, bouquet: bouquetS, mimi, plouf, danse, doigts, souffle: souffle(0.55, 521, 500, 1900), "souffle-2": souffle(0.8, 531, 380, 1300) };
  for (const [n, f] of Object.entries(S)) w(n, f());
  const A: Record<string, () => Float32Array> = { orage: ambOrage, dore: ambDore, nuit: ambNuit, fournil: ambFournil, cuisine: ambCuisine, pluie: ambPluie, hiver: ambHiver, printemps: ambPrintemps, foule: ambFoule };
  for (const [n, f] of Object.entries(A)) w(`amb-${n}`, f(), 0.5);
}
