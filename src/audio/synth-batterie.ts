/**
 * Bruitages du Short « Batterie faible » (humour-batterie, monde batterie) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucun son de téléphone existant).
 *   batteries : bip, bip-noir, alarme, plein, chute, jauge, goutte ; ouverture : bascule, sursaut, paupiere, refus, fiches ; rue : neige-1/2, grelots, roucoule, baille ; salon : retourne, stupeur, jappe ;
 *   café : ronfle-1/2, vapeur, torchon, tapote, penche, dominos, retient, tiroir, force, pop, embouts, craquage, pluie ; Papi : porte, main, maj, fil, tictac ;
 *   plante : cable, feuilles, mache, debranche ; Tata : paillettes, tour, lunettes, cadres ; économie : arret, cran, manteau, langue, chapeau, assiette ;
 *   minuit : pince, choc-n, ralenti, montee, eteint ; lendemain : aube, ressort, confettis, cape, sofa, robot-1/2, question, chaise, sting. Boucles (8 s) : fete, rue, cafe, chambre, matin.
 * Générés par `npx tsx scripts/gen-sfx-batterie.ts` dans video/public/sfx/batterie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const note = (m: number, d: number) => osc(d, () => mf(m), (t) => att(t, 0.004) * Math.min(1, (d - t) / 0.025), rond);

// ------------------------------------------------------------------ Les batteries
/** Le bip « plus de jus » de toute la vidéo : deux notes qui retombent (quinte diminuée), son rond de jouet. */
const bip = () => pile(0.42, [[note(88, 0.1), 0, 0.6], [note(82, 0.17), 0.13, 0.6]], 0.002, 0.05);
const bipNoir = () => fondu(salle(pile(0.3, [[note(82, 0.16), 0, 0.6]]), 0.3, 0.84, 0.5), 0.002, 0.3);
const alarme = () => { const b = buf(0.72); for (let k = 0; k < 3; k++) { ajouter(b, note(88, 0.07), k * 0.24, 0.6); ajouter(b, note(82, 0.09), k * 0.24 + 0.09, 0.6); } return fondu(b, 0.002, 0.05); };
/** Batterie pleine : trois notes claires qui montent. */
const plein = () => { const b = buf(0.95); [76, 81, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 0.7, PARTIELS_CHAUDE, 0.18, { frappe: 0.12 }), k * 0.085, 0.45)); return fondu(salle(b, 0.18, 0.8, 0.2), 0.002, 0.25); };
/** De 21 à 12 % : la jauge dégringole les marches. */
const chute = () => { const b = buf(1.0); for (let k = 0; k < 9; k++) ajouter(b, note(86 - 2 * k, 0.06), k * 0.088, 0.55); return fondu(b, 0.002, 0.08); };
const jauge = () => pile(0.5, [[osc(0.34, (t) => 760 - 1250 * t, (t) => cloc(t, 0.34) ** 0.5 * 0.5, rond), 0, 0.8], [coup(120, 0.04, 60), 0.34, 0.7]], 0.004, 0.06);
const gouttes = () => { const b = buf(0.6); [0, 0.14, 0.25].forEach((a, k) => ajouter(b, osc(0.12, (t) => 900 + 120 * k + 1100 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.024)), a, 0.7 - 0.15 * k)); return fondu(salle(b, 0.15, 0.78, 0.15), 0.001, 0.1); };

// ------------------------------------------------------------------ Ouverture
/** Elle tombe d'un bloc : le bois grince, l'air siffle. */
const bascule = () => pile(0.5, [[bande(0.42, 402001, (t) => 500 + 2100 * (t / 0.42) ** 1.6, 1, (t) => (t / 0.42) ** 1.5 * Math.min(1, (0.42 - t) / 0.03)), 0, 0.9], [filtreBande(osc(0.36, (t) => 120 + 150 * t, (t) => cloc(t, 0.36) * 0.5, cran(4)), 880, 3), 0, 0.8]], 0.004, 0.05);
const sursaut = () => pile(0.6, [[osc(0.36, (t) => 260 + 620 * Math.min(1, t / 0.09) + 70 * Math.sin(TAU * 17 * t) * expo(t, 0.2), (t) => att(t, 0.004) * expo(t, 0.12), rond), 0, 0.8], [coup(82, 0.06, 90), 0, 0.9], [clic(2600, 402010), 0, 0.6]], 0.001, 0.1);
const paupiere = () => pile(0.42, [[osc(0.26, (t) => 330 + 900 * (t / 0.26) ** 1.4 + 24 * Math.sin(TAU * 38 * t), (t) => cloc(t, 0.26) * 0.5, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0, 0.8], [osc(0.07, (t) => 640 + 700 * expo(t, 0.01), (t) => expo(t, 0.016)), 0.27, 0.9]], 0.004, 0.05);
/** COMPLET : la fiche cogne, puis un buzzer grave et bref. */
const refus = () => pile(0.62, [[cloche(460, 0.14, BOIS, 0.03, { frappe: 0.8 }), 0, 0.9], [clic(2200, 402020), 0, 0.8], [filtreBande(osc(0.16, () => 118, (t) => cloc(t, 0.16) ** 0.4 * 0.8, scie), 420, 1.2), 0.07, 1], [filtreBande(osc(0.24, () => 104, (t) => cloc(t, 0.24) ** 0.4 * 0.8, scie), 380, 1.2), 0.27, 1]], 0.001, 0.05);
const fiches = () => { const r = rng(402030), b = buf(0.5); for (let k = 0; k < 9; k++) { const a = 0.4 * r(); ajouter(b, cloche(900 + 900 * r(), 0.06, BOIS, 0.012, { frappe: 0.6 }), a, 0.5); ajouter(b, clic(3200, 402031 + k, 0.003), a, 0.5); } return fondu(b, 0.001, 0.06); };

// ------------------------------------------------------------------ La rue
const neige = (g: number, f: number) => { const r = rng(g), b = buf(0.26); for (let k = 0; k < 16; k++) ajouter(b, bande(0.02, g + k, () => f + 1200 * r(), 1.5, (t) => expo(t, 0.005)), 0.13 * r() ** 0.8, 0.7 * (0.4 + 0.6 * r())); ajouter(b, coup(105, 0.025, 30), 0, 0.5); return fondu(b, 0.002, 0.05); };
const grelots = () => { const b = buf(0.9), r = rng(402100); for (let k = 0; k < 12; k++) ajouter(b, cloche(3600 + 1500 * r(), 0.22, JOUET, 0.04, { frappe: 0.3 }), 0.055 * k + 0.02 * r(), 0.4 * (1 - k / 15)); return fondu(salle(b, 0.14, 0.78, 0.2), 0.002, 0.15); };
const roucoule = () => { const b = buf(0.8); [0, 0.24, 0.42].forEach((a, k) => ajouter(b, osc(0.18, (t) => 420 + 60 * cloc(t, 0.18) - 20 * k, (t) => cloc(t, 0.18) * (0.6 + 0.4 * Math.sin(TAU * 27 * t))), a, 0.7)); return fondu(b, 0.005, 0.1); };
/** Bâillement : un long souffle à formant qui s'ouvre puis se referme (aucune syllabe). */
const baille = () => { const d = 1.25, s = osc(d, (t) => 150 + 95 * cloc(t, d) - 34 * (t / d), (t) => cloc(t, d) ** 0.8 * 0.5, cran(3)), a = filtreBande(s, 640, 3), b2 = filtreBande(s, 1080, 4), b = buf(d); for (let i = 0; i < b.length; i++) b[i] = a[i] + 0.5 * b2[i]; ajouter(b, bande(d, 402120, (t) => 900 + 900 * cloc(t, d), 1.4, (t) => cloc(t, d) * 0.22), 0); return fondu(b, 0.05, 0.2); };

// ------------------------------------------------------------------ Le salon
const retourne = () => { const b = buf(0.6); for (let k = 0; k < 5; k++) ajouter(b, bande(0.22, 402200 + k, (t) => 700 + 1500 * (t / 0.22), 1.2, (t) => cloc(t, 0.22) * 0.5), 0.045 * k, 0.8); ajouter(b, coup(70, 0.07, 50), 0.3, 0.8); return fondu(b, 0.005, 0.1); };
/** Toute la salle retient son souffle. */
const stupeur = () => { const b = buf(0.7); for (let k = 0; k < 7; k++) ajouter(b, bande(0.34, 402210 + k, (t) => (900 + 160 * k) * (1 + 0.7 * (t / 0.34)), 2.4, (t) => (t / 0.34) ** 0.8 * Math.min(1, (0.34 - t) / 0.05) * 0.5), 0.016 * k, 0.6); return fondu(salle(b, 0.2, 0.8, 0.2), 0.01, 0.12); };
const jappe = () => { const w = (f: number) => osc(0.11, (t) => f + 420 * cloc(t, 0.07) - 1600 * Math.max(0, t - 0.05), (t) => att(t, 0.004) * expo(t, 0.04), cran(2)); return pile(0.42, [[filtreBande(w(520), 1250, 1.6), 0, 1], [filtreBande(w(560), 1350, 1.6), 0.19, 0.9]], 0.002, 0.06); };

// ------------------------------------------------------------------ Le café
/** Ronflement : l'air qui racle, puis un petit sifflement. */
const ronfle = (g: number, f: number) => pile(1.5, [[filtreBande(osc(0.7, (t) => f + 8 * Math.sin(9 * t), (t) => cloc(t, 0.7) * 0.7 * (0.6 + 0.4 * Math.sin(TAU * 24 * t)), cran(5)), 520, 1.3), 0, 1], [bande(0.7, g, () => 700, 1.2, (t) => cloc(t, 0.7) * 0.2), 0, 1], [osc(0.5, (t) => 1150 - 360 * t, (t) => cloc(t, 0.5) * 0.12), 0.86, 1], [bande(0.5, g + 1, () => 1500, 1.4, (t) => cloc(t, 0.5) * 0.2), 0.86, 1]], 0.02, 0.15);
const vapeurS = () => pile(1.1, [[bande(1.0, 402310, (t) => 3400 + 900 * Math.sin(7 * t), 0.8, (t) => att(t, 0.06) * Math.min(1, (1 - t) / 0.4) * 0.6), 0, 1], [cloche(1480, 0.3, METAL, 0.05), 0.02, 0.3]], 0.02, 0.2);
const torchonS = () => { const b = buf(0.55); [0, 0.25].forEach((a, k) => ajouter(b, osc(0.18, (t) => 1500 + 500 * (k ? -1 : 1) * (t / 0.18) + 30 * Math.sin(TAU * 44 * t), (t) => cloc(t, 0.18) * 0.35), a, 0.8)); return fondu(b, 0.006, 0.06); };
const tapote = () => pile(0.36, [[coup(170, 0.02, 40), 0, 0.8], [bande(0.07, 402330, () => 900, 0.9, (t) => expo(t, 0.014) * 0.5), 0, 1], [coup(170, 0.02, 40), 0.15, 0.6]], 0.002, 0.05);
/** Sept dormeurs qui s'inclinent l'un après l'autre : grincement et petits chocs de plus en plus graves. */
const penche = () => { const b = buf(1.15); ajouter(b, filtreBande(osc(0.95, (t) => 210 - 110 * t + 8 * Math.sin(19 * t), (t) => cloc(t, 0.95) * 0.45, cran(4)), 980, 2.6), 0, 1); for (let k = 0; k < 7; k++) ajouter(b, coup(210 - 17 * k, 0.03, 50), 0.16 + 0.09 * k, 0.7); return fondu(b, 0.01, 0.15); };
const dominos = () => { const b = buf(0.8); for (let k = 0; k < 7; k++) ajouter(b, cloche(760 - 55 * k, 0.12, BOIS, 0.024, { frappe: 0.6 }), 0.09 * k, 0.6); return fondu(salle(b, 0.1, 0.74, 0.1), 0.001, 0.08); };
const retient = () => pile(0.7, [[osc(0.3, (t) => 190 + 520 * (t / 0.3), (t) => cloc(t, 0.3) * 0.5, rond), 0, 0.8], [bande(0.3, 402350, (t) => 900 + 1500 * (t / 0.3), 1, (t) => cloc(t, 0.3) * 0.5), 0, 0.8], [coup(96, 0.05, 50), 0.32, 0.8]], 0.004, 0.1);
const menus = (g: number, n: number, d: number, f: number) => { const r = rng(g), b = buf(d + 0.1); for (let k = 0; k < n; k++) { const a = d * r() ** 1.3; ajouter(b, cloche(f * (0.7 + 0.9 * r()), 0.05, BOIS, 0.009, { frappe: 0.6 }), a, 0.45 * (0.4 + 0.6 * r())); if (k % 3 === 0) ajouter(b, clic(3600, g + k, 0.003), a, 0.4); } return b; };
const tiroir = () => pile(0.85, [[bande(0.34, 402360, (t) => 420 + 500 * (t / 0.34), 0.9, (t) => cloc(t, 0.34) ** 0.6 * 0.6), 0, 1], [coup(110, 0.045, 60), 0.33, 1], [menus(402361, 44, 0.42, 1500), 0.3, 0.9]], 0.004, 0.1);
const force = () => { const b = buf(0.62); for (let k = 0; k < 4; k++) ajouter(b, filtreBande(osc(0.13, (t) => 240 + 60 * k + 260 * t, (t) => cloc(t, 0.13) * 0.6, cran(4)), 1300 + 200 * k, 3), 0.14 * k, 0.8 + 0.1 * k); return fondu(b, 0.004, 0.05); };
const pop = () => pile(0.36, [[osc(0.09, (t) => 420 + 1300 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.022)), 0, 1], [clic(1800, 402370), 0, 0.6], [cloche(1700, 0.2, BOIS, 0.02), 0.16, 0.4], [cloche(1500, 0.1, BOIS, 0.016), 0.24, 0.25]], 0.0008, 0.06);
/** Elle craque : coup de théâtre, ressort et deux cents embouts en l'air. */
const craquage = () => pile(1.1, [[coup(58, 0.13, 100), 0, 1], [pizz(41, 0.5, 1), 0, 0.7], [pizz(47, 0.5, 1), 0.01, 0.6], [bande(0.24, 402380, () => 1600, 0.7, (t) => expo(t, 0.04)), 0, 0.8], [menus(402381, 70, 0.8, 1700), 0.05, 0.9]], 0.0008, 0.15);
const pluie = () => fondu(menus(402390, 74, 1.4, 1350), 0.02, 0.2);

// ------------------------------------------------------------------ Papi
const porteS = () => pile(0.95, [[clic(2000, 402400), 0, 0.8], [coup(190, 0.02), 0, 0.7], [filtreBande(osc(0.62, (t) => 170 + 130 * (t / 0.62) + 14 * Math.sin(17 * t), (t) => cloc(t, 0.62) * 0.5, cran(4)), 1150, 3), 0.1, 1]], 0.001, 0.12);
const mainS = () => { const b = buf(0.62); for (let k = 0; k < 4; k++) ajouter(b, bande(0.12, 402410 + k, (t) => 800 + 1000 * cloc(t, 0.12), 1.2, (t) => cloc(t, 0.12) * 0.6), 0.14 * k, 0.8); return fondu(b, 0.005, 0.06); };
/** La mise à jour : petites bulles numériques qui montent… et s'arrêtent net. */
const maj = () => { const b = buf(1.25); [64, 67, 71, 74, 76].forEach((m, k) => ajouter(b, note(m, 0.07), 0.15 * k, 0.45)); ajouter(b, note(76, 0.05), 0.86, 0.35); ajouter(b, note(76, 0.05), 1.0, 0.25); return fondu(salle(b, 0.12, 0.76, 0.1), 0.002, 0.1); };
const fil = () => pile(0.7, [[pizz(88, 0.3, 0.8), 0, 0.6], [pizz(91, 0.3, 0.7), 0.12, 0.5], [pizz(87, 0.4, 0.8), 0.26, 0.6]], 0.002, 0.15);
const tictac = () => { const b = buf(1.2); [0, 0.5, 1.0].forEach((a, k) => ajouter(b, cloche(k % 2 ? 1500 : 1900, 0.08, BOIS, 0.012, { frappe: 0.7 }), a, 0.7)); return fondu(b, 0.001, 0.08); };

// ------------------------------------------------------------------ La plante
const cable = () => pile(0.8, [[bande(0.55, 402500, (t) => 600 + 1700 * (t / 0.55), 1.3, (t) => cloc(t, 0.55) * 0.5), 0, 0.9], [osc(0.28, (t) => 180 + 700 * (t / 0.28) ** 2, (t) => (t / 0.28) * 0.4, rond), 0.42, 0.6], [pizz(52, 0.2, 1), 0.68, 0.7]], 0.004, 0.06);
const feuilles = () => { const r = rng(402510), b = buf(0.6); for (let k = 0; k < 22; k++) ajouter(b, bande(0.04, 402511 + k, () => 3200 + 2600 * r(), 1.4, (t) => cloc(t, 0.04) * 0.6), 0.45 * r(), 0.7 * (0.3 + 0.7 * r())); return fondu(b, 0.01, 0.1); };
const mache = () => { const r = rng(402520), b = buf(0.62); for (let j = 0; j < 3; j++) for (let k = 0; k < 9; k++) ajouter(b, bande(0.018, 402521 + 11 * j + k, () => 1300 + 1500 * r(), 1.3, (t) => expo(t, 0.005)), 0.2 * j + 0.07 * r(), 0.8 * (0.4 + 0.6 * r())); return fondu(b, 0.003, 0.06); };
const debranche = () => pile(0.62, [[osc(0.08, (t) => 300 + 900 * expo(t, 0.01), (t) => expo(t, 0.02)), 0, 1], [clic(4200, 402530, 0.01), 0, 0.8], [bande(0.3, 402531, (t) => 2600 - 4200 * t, 1, (t) => cloc(t, 0.3) * 0.5), 0.03, 0.9], [cloche(700, 0.12, BOIS, 0.02, { frappe: 0.6 }), 0.38, 0.6]], 0.0008, 0.08);

// ------------------------------------------------------------------ Tata
const paillettes = () => { const r = rng(402600), b = buf(1.5); for (let k = 0; k < 26; k++) ajouter(b, cloche(mf([88, 91, 93, 96, 98, 100, 103][k % 7]) * (0.995 + 0.01 * r()), 0.4, VERRE, 0.09, { frappe: 0.1 }), 0.04 * k + 0.02 * r(), 0.22); return fondu(salle(b, 0.25, 0.83, 0.3), 0.003, 0.4); };
const tour = () => pile(0.95, [[bande(0.85, 402610, (t) => 600 + 1500 * (0.5 - 0.5 * Math.cos(TAU * 3 * t / 0.85)), 1.1, (t) => cloc(t, 0.85) * 0.8), 0, 1], [cloche(mf(93), 0.4, PARTIELS_CHAUDE, 0.12), 0.72, 0.3]], 0.01, 0.12);
const lunettes = () => pile(0.75, [[clic(2800, 402620), 0, 0.9], [clic(2400, 402621), 0.09, 0.8], [cloche(2900, 0.55, VERRE, 0.13, { frappe: 0.2, brillance: 11000 }), 0.12, 0.5]], 0.0008, 0.2);
const cadres = () => { const b = buf(1.35); [0, 0.45, 0.9].forEach((a, k) => { ajouter(b, coup(140 + 14 * k, 0.03, 50), a, 0.8); ajouter(b, cloche(mf(76 + 4 * k), 0.35, PARTIELS_CHAUDE, 0.1, { frappe: 0.2 }), a + 0.02, 0.35); }); return fondu(b, 0.001, 0.12); };

// ------------------------------------------------------------------ Mode économie d'énergie
/** Tout ralentit et s'éteint : un moteur qui redescend. */
const arret = () => pile(1.35, [[osc(1.1, (t) => 520 * (1 - t / 1.25) ** 1.5 + 44, (t) => (1 - t / 1.1) ** 0.5 * 0.5, rond), 0, 0.9], [bande(1.0, 402700, (t) => 2200 * (1 - t / 1.1) + 200, 1, (t) => (1 - t) * 0.3), 0, 1], [coup(74, 0.09, 30), 1.0, 0.9]], 0.01, 0.12);
const cranS = () => pile(0.3, [[filtreBande(osc(0.14, (t) => 230 + 40 * Math.sin(31 * t), (t) => cloc(t, 0.14) * 0.6, cran(4)), 1200, 3), 0, 1], [clic(1500, 402710), 0.15, 0.7], [coup(150, 0.018), 0.15, 0.6]], 0.003, 0.05);
const manteau = () => pile(0.45, [[bande(0.2, 402720, (t) => 500 + 900 * (t / 0.2), 0.9, (t) => cloc(t, 0.2) * 0.6), 0, 0.9], [coup(92, 0.05, 30), 0.17, 0.9], [bande(0.18, 402721, () => 480, 0.8, (t) => expo(t, 0.05) * 0.7), 0.17, 1]], 0.004, 0.08);
/** Langue de belle-mère : elle se déroule, elle couine, elle s'enroule. */
const langue = () => pile(0.75, [[filtreBande(osc(0.42, (t) => 330 + 90 * Math.min(1, t / 0.08) + 7 * Math.sin(TAU * 26 * t), (t) => cloc(t, 0.42) ** 0.4 * 0.7, cran(3)), 1500, 1.1), 0, 1], [bande(0.42, 402730, () => 2400, 1, (t) => cloc(t, 0.42) * 0.14), 0, 1], [bande(0.14, 402731, (t) => 2000 - 6000 * t, 1, (t) => cloc(t, 0.14) * 0.3), 0.46, 1]], 0.004, 0.08);
const chapeau = () => pile(0.45, [[osc(0.13, (t) => 900 - 2600 * t, (t) => cloc(t, 0.13) * 0.4), 0, 0.7], [cloche(620, 0.2, BOIS, 0.03, { frappe: 0.5 }), 0.14, 0.8], [cloche(mf(100), 0.25, JOUET, 0.05), 0.16, 0.3]], 0.002, 0.08);
const assiette = () => pile(0.5, [[cloche(1850, 0.4, VERRE, 0.08, { frappe: 0.3 }), 0, 0.5], [cloche(2500, 0.3, METAL, 0.05, { frappe: 0.3 }), 0.06, 0.3]], 0.001, 0.15);

// ------------------------------------------------------------------ Minuit
const pince = () => pile(0.3, [[clic(3000, 402800), 0, 1], [cloche(980, 0.1, BOIS, 0.014, { frappe: 0.9 }), 0, 0.8], [osc(0.12, (t) => 700 + 200 * Math.sin(TAU * 34 * t), (t) => expo(t, 0.035) * 0.3), 0.01, 0.8]], 0.0006, 0.05);
/** Chaque chiffre tombe : grosse caisse et cloche ; `k` monte d'un ton à chaque fois. */
const compte = (k: number) => fondu(salle(pile(0.7, [[coup(64, 0.1, 90), 0, 1], [cloche(mf(69 + 2 * k), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.3 }), 0, 0.5], [bande(0.1, 402810 + k, () => 2400, 0.8, (t) => expo(t, 0.018)), 0, 0.5]]), 0.18, 0.8, 0.2), 0.0008, 0.2);
const ralenti = () => pile(1.5, [[osc(1.4, (t) => 310 * expo(t, 0.8) + 40, (t) => cloc(t, 1.4) ** 0.6 * 0.5, rond), 0, 0.8], [bande(1.4, 402820, (t) => 1800 * expo(t, 0.6) + 180, 0.9, (t) => cloc(t, 1.4) * 0.5), 0, 0.9]], 0.05, 0.2);
const montee = () => { const d = 1.0, b = buf(d); ajouter(b, riser(d), 0, 0.6); ajouter(b, osc(d, (t) => 70 + 80 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); return fondu(b, 0.03, 0.02); };
/** ELLE S'ÉTEINT : un gros interrupteur, puis l'image se referme. */
const eteint = () => fondu(salle(pile(0.9, [[coup(52, 0.12, 120), 0, 1], [clic(1900, 402830, 0.012), 0, 1], [osc(0.5, (t) => 900 * expo(t, 0.09) + 46, (t) => att(t, 0.003) * expo(t, 0.14) * 0.7, rond), 0.01, 0.9]]), 0.16, 0.8, 0.3), 0.0006, 0.3);

// ------------------------------------------------------------------ Le lendemain
const aube = () => { const b = buf(1.5); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) ajouter(b, osc(0.07, (t) => 3000 + 260 * k + 800 * Math.sin(TAU * 8 * t), (t) => cloc(t, 0.07) * 0.4), 0.3 * k + 0.08 * j, 0.7); return fondu(salle(b, 0.15, 0.8, 0.2), 0.01, 0.2); };
const ressort = () => pile(0.8, [[osc(0.6, (t) => 190 + 260 * Math.min(1, t / 0.06) + 90 * Math.sin(TAU * 13 * t) * expo(t, 0.22), (t) => att(t, 0.003) * expo(t, 0.2), rond), 0, 0.9], [coup(100, 0.05, 80), 0, 0.9], [bande(0.16, 402900, () => 700, 0.8, (t) => expo(t, 0.04) * 0.6), 0, 1]], 0.001, 0.12);
const confettis = () => { const r = rng(402910), b = buf(0.8); for (let k = 0; k < 30; k++) ajouter(b, bande(0.02, 402911 + k, () => 4200 + 3000 * r(), 1.6, (t) => cloc(t, 0.02) * 0.6), 0.65 * r(), 0.6 * (0.3 + 0.7 * r())); return fondu(b, 0.01, 0.12); };
const cape = () => pile(0.62, [[bande(0.3, 402940, (t) => 380 + 1500 * cloc(t, 0.3), 0.9, (t) => cloc(t, 0.3) * 0.9), 0, 1], [bande(0.2, 402941, () => 620, 0.8, (t) => expo(t, 0.05) * 0.6), 0.27, 1]], 0.005, 0.1);
const sofa = () => pile(0.8, [[coup(80, 0.07, 40), 0, 1], [bande(0.55, 402950, (t) => 800 - 900 * t, 0.8, (t) => att(t, 0.02) * expo(t, 0.16) * 0.7), 0.02, 1], [filtreBande(osc(0.2, (t) => 300 - 300 * t, (t) => cloc(t, 0.2) * 0.3, cran(4)), 1300, 3), 0.12, 0.7]], 0.002, 0.12);
/** Un pas de danse raide : le pied claque, un petit servomoteur suit. */
const robot = (f: number, g: number) => pile(0.36, [[coup(f, 0.03, 60), 0, 0.9], [clic(2200, g), 0, 0.6], [osc(0.16, (t) => 520 + 900 * (t / 0.16), (t) => cloc(t, 0.16) * 0.22, scie), 0.06, 0.6]], 0.001, 0.05);
const chaise = () => pile(0.4, [[filtreBande(osc(0.26, (t) => 230 + 110 * t, (t) => cloc(t, 0.26) * 0.5, cran(4)), 1050, 3), 0, 1], [coup(130, 0.02), 0.27, 0.6]], 0.004, 0.06);
const sting = () => pile(1.0, [[pizz(52, 0.5, 1), 0, 0.7], [pizz(49, 0.5, 1), 0.17, 0.7], [pizz(45, 0.6, 1), 0.34, 0.9], [coup(70, 0.07), 0.34, 0.6]], 0.001, 0.2);
const question = () => { const b = buf(1.5); [69, 74, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
/** La fête : la foule, des verres, des pieds sur le parquet. */
function feteB() { const m = murmure(8, 403001, 20), v = vent(8, 403002, 300), out = new Float32Array(v.length), r = rng(403003); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.62 + v[i] * 0.12; for (let k = 0; k < 11; k++) dansBoucle(out, cloche(2100 + 1300 * r(), 0.25, VERRE, 0.05, { frappe: 0.3 }), 7.9 * r(), 0.07); for (let k = 0; k < 26; k++) dansBoucle(out, coup(85 + 30 * r(), 0.03, 30), 7.9 * r(), 0.1); return passeBas(out, () => 4800); }
function rueB() { const v = vent(8, 403100, 430), m = murmure(8, 403101, 8), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.5 + (m[i] ?? 0) * 0.16; for (let k = 0; k < 4; k++) dansBoucle(out, grelots(), 1.1 + 1.9 * k, 0.05); return out; }
/** Le café : rumeur basse, tasses, sept dormeurs qui respirent. */
function cafeB() { const m = murmure(8, 403200, 9), v = vent(8, 403201, 340), out = new Float32Array(v.length), r = rng(403202); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.3 + v[i] * 0.2; for (let k = 0; k < 9; k++) dansBoucle(out, cloche(1700 + 900 * r(), 0.2, VERRE, 0.04, { frappe: 0.4 }), 7.9 * r(), 0.08); for (let k = 0; k < 5; k++) dansBoucle(out, ronfle(403210 + 2 * k, 62 + 7 * k), 1.6 * k + 0.2, 0.16); return out; }
function chambreB() { const v = vent(8, 403300, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.26 + 0.03 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, cloche(k % 2 ? 1450 : 1850, 0.07, BOIS, 0.012, { frappe: 0.7 }), k, 0.2); return out; }
function matinB() { const v = vent(8, 403400, 380), out = new Float32Array(v.length), r = rng(403401); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.34; for (let k = 0; k < 8; k++) { const a = 7.9 * r(), f = 2700 + 1400 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 800 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.1), a + j * 0.09); } return out; }

export function genererBatterie(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("fete", feteB()); w("rue", rueB()); w("cafe", cafeB()); w("chambre", chambreB()); w("matin", matinB());
  w("bip", bip()); w("bip-noir", bipNoir()); w("alarme", alarme()); w("plein", plein()); w("chute", chute()); w("jauge", jauge()); w("gouttes", gouttes());
  w("bascule", bascule()); w("sursaut", sursaut()); w("paupiere", paupiere()); w("refus", refus()); w("fiches", fiches());
  w("neige-1", neige(402050, 2100)); w("neige-2", neige(402070, 1800)); w("grelots", grelots()); w("roucoule", roucoule()); w("baille", baille());
  w("retourne", retourne()); w("stupeur", stupeur()); w("jappe", jappe());
  w("ronfle-1", ronfle(402300, 74)); w("ronfle-2", ronfle(402304, 58)); w("vapeur", vapeurS()); w("torchon", torchonS()); w("tapote", tapote()); w("penche", penche()); w("dominos", dominos()); w("retient", retient()); w("tiroir", tiroir()); w("force", force()); w("pop", pop()); w("craquage", craquage()); w("pluie", pluie());
  w("porte", porteS()); w("main", mainS()); w("maj", maj()); w("fil", fil()); w("tictac", tictac());
  w("cable", cable()); w("feuilles", feuilles()); w("mache", mache()); w("debranche", debranche());
  w("paillettes", paillettes()); w("tour", tour()); w("lunettes", lunettes()); w("cadres", cadres());
  w("arret", arret()); w("cran", cranS()); w("manteau", manteau()); w("langue", langue()); w("chapeau", chapeau()); w("assiette", assiette());
  w("pince", pince()); for (let k = 1; k <= 5; k++) w(`compte-${k}`, compte(k)); w("ralenti", ralenti()); w("montee", montee()); w("eteint", eteint());
  w("aube", aube()); w("ressort", ressort()); w("confettis", confettis()); w("cape", cape()); w("sofa", sofa()); w("robot-1", robot(118, 402970)); w("robot-2", robot(96, 402971)); w("chaise", chaise()); w("sting", sting()); w("question", question());
}
