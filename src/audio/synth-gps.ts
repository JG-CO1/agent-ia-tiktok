/**
 * Bruitages du Short « La ville où chacun a un GPS » (humour-gps, monde gps) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucun son d'une application existante).
 *   la flèche : ding (deux lames de bois et une clochette), alarme, couine-1/2/3 (caoutchouc), soupir, degonfle, tremble, pas-1/2 (baskets molles), ressort, plante, panique, fouet, pleurs ;
 *   rue : freine, jappe, boude, stupeur, volant, ballet, passe-1/2 ; Kévin : billet, chiot, coeurs, eclat ; téléphone : tape, envoi ; Mamie : bouillon, cuillere, avale, panneau, tombe, laser, fige ;
 *   fontaine : montee, plouf, gouttes, retombe, poisson, essore, parapluie ; éteint : clic, replie, efface ; ruelle : livre, crepe, croque, rires ; retour : jeton, surgit, serre, essuie, eventail ;
 *   fin : renifle, recule, micro, prise, plongeon, question, croise, pas-3/4 (Kenza). Boucles (8 s) : rue, place, salle, ruelle, salon.
 * Générés par `npx tsx scripts/gen-sfx-gps.ts` dans video/public/sfx/gps/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutte = (f: number, d = 0.12) => osc(d, (t) => f + 1.2 * f * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.024));
/** Caoutchouc qui frotte : la « voix » de la flèche, sans syllabe. */
const caout = (d: number, f: (t: number) => number, q = 3) => filtreBande(osc(d, (t) => f(t) + 9 * Math.sin(TAU * 31 * t), (t) => cloc(t, d) ** 0.7 * 0.6, cran(3)), 1250, q);

// ------------------------------------------------------------------ La flèche
/** Le signal de guidage : sol-ré-si sur du bois, une clochette au bout ; attaque franche. */
const ding = () => fondu(salle(pile(0.7, [[cloche(mf(79), 0.4, BOIS, 0.07, { frappe: 0.5 }), 0, 0.8], [cloche(mf(86), 0.4, BOIS, 0.08, { frappe: 0.4 }), 0.11, 0.8], [cloche(mf(95), 0.45, PARTIELS_CHAUDE, 0.13, { frappe: 0.15 }), 0.22, 0.42]]), 0.12, 0.76, 0.15), 0.0008, 0.15);
const alarme = () => { const b = buf(0.95); for (let k = 0; k < 4; k++) { ajouter(b, osc(0.1, () => mf(k % 2 ? 78 : 84), (t) => att(t, 0.004) * Math.min(1, (0.1 - t) / 0.02) * 0.6, rond), 0.2 * k, 0.8); ajouter(b, caout(0.12, (t) => 420 + 900 * t), 0.2 * k + 0.05, 0.4); } return fondu(b, 0.001, 0.06); };
const couine = (f: number, m: number) => pile(0.36, [[caout(0.3, (t) => f + m * cloc(t, 0.3)), 0, 1], [coup(150, 0.02, 30), 0, 0.4]], 0.003, 0.06);
const soupir = () => pile(1.0, [[bande(0.85, 408010, (t) => 1500 - 900 * t, 0.9, (t) => cloc(t, 0.85) ** 0.7 * 0.6), 0, 1], [osc(0.8, (t) => 300 - 130 * t, (t) => cloc(t, 0.8) * 0.16, rond), 0, 1]], 0.03, 0.2);
/** Ballon qui se vide : ça siffle, ça claque des lèvres, ça s'éteint. */
const degonfle = () => pile(1.15, [[filtreBande(osc(1.0, (t) => 520 - 330 * t + 26 * Math.sin(TAU * (30 - 14 * t) * t), (t) => (1 - t) ** 0.6 * 0.6, cran(5)), 900, 1.2), 0, 1], [bande(1.0, 408020, (t) => 2600 - 1700 * t, 1, (t) => (1 - t) ** 0.8 * 0.4), 0, 1], [coup(90, 0.05, 20), 1.0, 0.7]], 0.004, 0.1);
const tremble = () => { const b = buf(0.8); for (let k = 0; k < 11; k++) ajouter(b, cloche(620 + 60 * (k % 3), 0.07, BOIS, 0.012, { frappe: 0.6 }), 0.066 * k, 0.6 * (0.6 + 0.4 * cloc(k, 11))); return fondu(b, 0.002, 0.08); };
const pasF = (f: number, g: number) => pile(0.24, [[coup(f, 0.022, 50), 0, 0.8], [caout(0.1, (t) => 640 + 900 * t), 0.02, 0.5], [bande(0.05, g, () => 900, 0.8, (t) => expo(t, 0.012) * 0.6), 0, 0.8]], 0.001, 0.05);
const pasK = (f: number, g: number) => pile(0.2, [[coup(f, 0.026, 40), 0, 1], [bande(0.07, g, () => 1500, 0.8, (t) => expo(t, 0.014) * 0.7), 0, 0.8]], 0.001, 0.05);
const ressort = () => pile(0.75, [[osc(0.6, (t) => 200 + 280 * Math.min(1, t / 0.06) + 90 * Math.sin(TAU * 12 * t) * expo(t, 0.22), (t) => att(t, 0.003) * expo(t, 0.18), rond), 0, 0.9], [coup(105, 0.04, 80), 0, 0.8]], 0.001, 0.12);
const plante = () => pile(0.62, [[coup(120, 0.035, 90), 0, 1], [cloche(520, 0.25, BOIS, 0.045, { frappe: 0.8 }), 0, 0.8], [osc(0.42, (t) => 260 + 46 * Math.sin(TAU * 21 * t), (t) => expo(t, 0.12) * 0.35, rond), 0.02, 0.8]], 0.0008, 0.1);
const panique = () => { const b = buf(0.95); for (let k = 0; k < 5; k++) ajouter(b, caout(0.16, (t) => 420 + 90 * k + 1400 * t, 2.4), 0.15 * k, 0.75 + 0.06 * k); return fondu(b, 0.002, 0.08); };
const fouet = () => pile(0.4, [[bande(0.26, 408060, (t) => 500 + 2600 * (t / 0.26) ** 1.5, 1, (t) => cloc(t, 0.26) * 0.9), 0, 1], [clic(2400, 408061), 0.24, 0.5]], 0.004, 0.08);
const pleurs = () => { const b = buf(1.1); for (let k = 0; k < 4; k++) ajouter(b, caout(0.22, (t) => 560 - 50 * k - 500 * t + 40 * Math.sin(TAU * 13 * t), 2.2), 0.25 * k, 0.7); [0.1, 0.42, 0.8].forEach((a, k) => ajouter(b, goutte(900 - 120 * k), a, 0.4)); return fondu(b, 0.006, 0.12); };

// ------------------------------------------------------------------ La rue
const freine = () => pile(0.62, [[bande(0.5, 408100, (t) => 2100 - 1500 * t, 1.1, (t) => att(t, 0.02) * (1 - t / 0.5) * 0.8), 0, 1], [filtreBande(osc(0.36, (t) => 780 - 700 * t, (t) => cloc(t, 0.36) * 0.4, cran(4)), 1900, 3), 0, 0.8]], 0.003, 0.08);
const jappe = () => { const w = (f: number) => osc(0.11, (t) => f + 420 * cloc(t, 0.07) - 1600 * Math.max(0, t - 0.05), (t) => att(t, 0.004) * expo(t, 0.04), cran(2)); return pile(0.42, [[filtreBande(w(470), 1150, 1.6), 0, 1], [filtreBande(w(520), 1250, 1.6), 0.19, 0.9]], 0.002, 0.06); };
/** Le chien se retourne : un long souffle par le nez, un petit gémissement. */
const boude = () => pile(0.85, [[bande(0.4, 408110, (t) => 900 - 500 * t, 0.9, (t) => cloc(t, 0.4) * 0.7), 0, 1], [filtreBande(osc(0.4, (t) => 640 - 380 * t, (t) => cloc(t, 0.4) * 0.5, cran(2)), 1100, 1.8), 0.38, 0.7]], 0.005, 0.1);
const stupeur = () => { const b = buf(0.7); for (let k = 0; k < 7; k++) ajouter(b, bande(0.34, 408120 + k, (t) => (900 + 160 * k) * (1 + 0.7 * (t / 0.34)), 2.4, (t) => (t / 0.34) ** 0.8 * Math.min(1, (0.34 - t) / 0.05) * 0.5), 0.016 * k, 0.6); return fondu(salle(b, 0.2, 0.8, 0.2), 0.01, 0.12); };
const volant = () => pile(1.1, [[bande(0.5, 408130, (t) => 700 + 1300 * (0.5 - 0.5 * Math.cos(TAU * 6 * t)), 1.1, (t) => cloc(t, 0.5) * 0.8), 0, 1], [cloche(420, 0.4, METAL, 0.07, { frappe: 0.6 }), 0.62, 0.7], [cloche(470, 0.3, METAL, 0.05, { frappe: 0.6 }), 0.84, 0.4]], 0.004, 0.15);
/** Cent flèches qui se croisent : petits passages réguliers, tic-tac de marqueterie. */
const ballet = () => { const b = buf(1.4); for (let k = 0; k < 14; k++) { ajouter(b, bande(0.14, 408140 + k, (t) => 900 + (k % 2 ? 1 : -1) * 1500 * (t / 0.14 - 0.5) + 800, 1.2, (t) => cloc(t, 0.14) * 0.5), 0.095 * k, 0.8); ajouter(b, cloche(mf([72, 79, 76, 84][k % 4]), 0.16, BOIS, 0.028, { frappe: 0.4 }), 0.095 * k, 0.5); } return fondu(salle(b, 0.14, 0.78, 0.15), 0.002, 0.15); };
const passe = (g: number, s: number) => pile(0.4, [[bande(0.32, g, (t) => 1300 + s * 1500 * (t / 0.32 - 0.5), 1, (t) => cloc(t, 0.32) * 0.8), 0, 1]], 0.005, 0.08);

// ------------------------------------------------------------------ Kévin, trop parfait
const billet = () => { const b = buf(0.95); for (let k = 0; k < 6; k++) ajouter(b, bande(0.05, 408200 + k, () => 3600 + 500 * k, 1.3, (t) => cloc(t, 0.05) * 0.6), 0.055 * k, 0.8); [84, 88, 91].forEach((m, k) => ajouter(b, cloche(mf(m), 0.4, JOUET, 0.1, { frappe: 0.2 }), 0.34 + 0.07 * k, 0.45)); return fondu(b, 0.002, 0.15); };
const chiot = () => { const w = (f: number) => osc(0.08, (t) => f + 500 * cloc(t, 0.05) - 2200 * Math.max(0, t - 0.04), (t) => att(t, 0.004) * expo(t, 0.03), cran(2)); return pile(0.6, [[filtreBande(w(860), 1900, 1.6), 0, 1], [filtreBande(w(940), 2050, 1.6), 0.16, 0.9], [cloche(mf(96), 0.3, VERRE, 0.08, { frappe: 0.1 }), 0.28, 0.4]], 0.002, 0.08); };
const coeurs = () => { const b = buf(1.3); [76, 80, 83, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.08 }), 0.09 * k, 0.4)); return fondu(salle(b, 0.28, 0.84, 0.3), 0.003, 0.4); };
const eclat = () => pile(0.8, [[cloche(3100, 0.7, VERRE, 0.16, { frappe: 0.2, brillance: 12000 }), 0, 0.7], [cloche(4650, 0.4, VERRE, 0.1, { frappe: 0.1 }), 0.05, 0.35]], 0.0008, 0.25);

// ------------------------------------------------------------------ Le message
const tape = () => { const b = buf(0.62); [0, 0.13, 0.21, 0.36, 0.48].forEach((a, k) => { ajouter(b, cloche(1500 + 130 * (k % 3), 0.06, BOIS, 0.009, { frappe: 0.7 }), a, 0.6); ajouter(b, clic(3000, 408300 + k, 0.003), a, 0.4); }); return fondu(b, 0.001, 0.05); };
const envoi = () => pile(0.75, [[cloche(980, 0.1, BOIS, 0.014, { frappe: 0.9 }), 0, 0.9], [bande(0.5, 408310, (t) => 700 + 3300 * (t / 0.5) ** 1.4, 1.1, (t) => cloc(t, 0.5) * 0.7), 0.04, 1], [cloche(mf(91), 0.3, JOUET, 0.06, { frappe: 0.2 }), 0.3, 0.35]], 0.0008, 0.12);

// ------------------------------------------------------------------ Chez Mamie
const bouillon = () => { const r = rng(408400), b = buf(1.2); for (let k = 0; k < 26; k++) ajouter(b, goutte(240 + 260 * r(), 0.09), 1.05 * r(), 0.5 * (0.4 + 0.6 * r())); return fondu(b, 0.02, 0.15); };
const cuillere = () => pile(0.5, [[cloche(1900, 0.4, METAL, 0.07, { frappe: 0.3 }), 0, 0.6], [cloche(2150, 0.3, VERRE, 0.05, { frappe: 0.3 }), 0.11, 0.4]], 0.001, 0.12);
const avale = () => pile(0.6, [[osc(0.16, (t) => 190 + 330 * (t / 0.16), (t) => cloc(t, 0.16) * 0.6, rond), 0, 0.9], [goutte(280, 0.16), 0.17, 0.9], [caout(0.2, (t) => 320 - 500 * t, 2), 0.34, 0.4]], 0.004, 0.08);
const panneau = () => pile(0.72, [[bande(0.24, 408410, (t) => 400 + 1700 * (t / 0.24), 0.9, (t) => cloc(t, 0.24) * 0.8), 0, 0.9], [cloche(340, 0.3, BOIS, 0.05, { frappe: 0.9 }), 0.22, 0.9], [cloche(mf(84), 0.4, JOUET, 0.09, { frappe: 0.2 }), 0.27, 0.35]], 0.003, 0.12);
const tombe = () => pile(1.15, [[osc(0.45, (t) => 900 - 1350 * t, (t) => cloc(t, 0.45) * 0.35), 0, 0.8], [coup(80, 0.06, 80), 0.46, 1], [cloche(300, 0.3, BOIS, 0.05, { frappe: 0.9 }), 0.46, 0.9], [cloche(360, 0.2, BOIS, 0.03, { frappe: 0.8 }), 0.68, 0.5], [cloche(390, 0.2, BOIS, 0.025, { frappe: 0.8 }), 0.82, 0.3]], 0.004, 0.12);
/** Le regard de Mamie : bourdonnement tendu, grésillement. */
const laser = () => pile(1.15, [[filtreBande(osc(1.05, (t) => 150 + 1500 * expo(t, 0.05) + 7 * Math.sin(TAU * 43 * t), (t) => att(t, 0.01) * Math.min(1, (1.05 - t) / 0.2) * 0.55, cran(3)), 1500, 1), 0, 1], [bande(1.0, 408420, () => 5200, 1.2, (t) => (0.5 + 0.5 * Math.sin(TAU * 23 * t)) * Math.min(1, (1 - t) / 0.2) * 0.35), 0.06, 1]], 0.002, 0.15);
const fige = () => fondu(salle(pile(0.7, [[coup(62, 0.1, 90), 0, 1], [cloche(1240, 0.5, METAL, 0.1, { frappe: 0.4 }), 0, 0.45], [bande(0.1, 408430, () => 2600, 0.8, (t) => expo(t, 0.02)), 0, 0.6]]), 0.2, 0.82, 0.25), 0.0008, 0.2);

// ------------------------------------------------------------------ La fontaine
const montee = () => { const d = 0.85, b = buf(d); ajouter(b, riser(d), 0, 0.6); ajouter(b, osc(d, (t) => 80 + 100 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); return fondu(b, 0.03, 0.02); };
/** PLOUF : un choc grave, un mur d'eau, puis le temps s'étire. */
const plouf = () => fondu(salle(pile(1.7, [[coup(50, 0.15, 110), 0, 1], [bande(0.9, 408500, (t) => 700 + 2700 * expo(t, 0.16), 0.6, (t) => att(t, 0.004) * expo(t, 0.2)), 0, 1.1], [bande(1.3, 408501, (t) => 3200 * expo(t, 0.7) + 300, 0.8, (t) => att(t, 0.05) * expo(t, 0.45) * 0.5), 0.05, 1], [osc(1.3, (t) => 420 * expo(t, 0.7) + 60, (t) => cloc(t, 1.3) * 0.22, rond), 0.18, 1]]), 0.2, 0.84, 0.35), 0.0006, 0.4);
const gouttesS = () => { const r = rng(408510), b = buf(1.3); for (let k = 0; k < 12; k++) ajouter(b, cloche(mf([83, 86, 88, 91, 95, 98][k % 6]) * (0.997 + 0.006 * r()), 0.5, VERRE, 0.11, { frappe: 0.12 }), 0.09 * k + 0.03 * r(), 0.32); return fondu(salle(b, 0.3, 0.85, 0.3), 0.003, 0.35); };
const retombe = () => { const r = rng(408520), b = buf(1.5); ajouter(b, bande(1.2, 408521, (t) => 2600 - 1500 * t, 0.6, (t) => att(t, 0.05) * expo(t, 0.32)), 0, 1); for (let k = 0; k < 34; k++) ajouter(b, goutte(420 + 700 * r(), 0.1), 0.1 + 1.2 * r() ** 0.8, 0.6 * (0.3 + 0.7 * r())); ajouter(b, coup(70, 0.09, 50), 0.05, 0.8); return fondu(b, 0.01, 0.2); };
const poisson = () => pile(0.75, [[goutte(330, 0.14), 0, 0.9], [goutte(300, 0.14), 0.2, 0.7], [bande(0.12, 408530, () => 800, 0.8, (t) => expo(t, 0.03) * 0.8), 0.42, 1], [coup(150, 0.03, 40), 0.42, 0.9]], 0.002, 0.1);
const essore = () => { const b = buf(0.62); for (let k = 0; k < 9; k++) ajouter(b, bande(0.06, 408540 + k, () => 1600 + 700 * (k % 3), 1, (t) => cloc(t, 0.06) * 0.7), 0.055 * k, 0.8); return fondu(b, 0.003, 0.08); };
const parapluie = () => pile(0.55, [[bande(0.14, 408550, (t) => 500 + 5200 * t, 0.9, (t) => cloc(t, 0.14) * 0.8), 0, 1], [coup(135, 0.035, 60), 0.13, 1], [bande(0.2, 408551, () => 900, 0.8, (t) => expo(t, 0.05) * 0.6), 0.13, 1]], 0.002, 0.1);

// ------------------------------------------------------------------ Éteint
const clicS = () => fondu(salle(pile(0.4, [[clic(2300, 408600, 0.01), 0, 1], [coup(95, 0.05, 90), 0, 1], [cloche(720, 0.1, BOIS, 0.016, { frappe: 0.9 }), 0, 0.8]]), 0.1, 0.76, 0.15), 0.0006, 0.1);
const replie = () => pile(0.75, [[osc(0.55, (t) => 760 * expo(t, 0.2) + 70, (t) => cloc(t, 0.55) ** 0.6 * 0.5, rond), 0, 0.9], [bande(0.5, 408610, (t) => 2400 * expo(t, 0.2) + 200, 1, (t) => cloc(t, 0.5) * 0.5), 0, 0.9], [cloche(880, 0.2, JOUET, 0.05, { frappe: 0.5 }), 0.52, 0.7]], 0.003, 0.1);
const efface = () => { const b = buf(1.5); for (let k = 0; k < 9; k++) ajouter(b, osc(0.2, (t) => mf(88 - 2 * k) * (1 - 0.6 * t), (t) => att(t, 0.004) * expo(t, 0.05) * 0.5), 0.15 * k, 0.7 * (1 - k / 12)); return fondu(salle(b, 0.34, 0.86, 0.4), 0.003, 0.4); };

// ------------------------------------------------------------------ La ruelle
/** Un grand livre s'ouvre : la couverture grince, les pages soufflent, un accord chaud. */
const livre = () => fondu(salle(pile(1.4, [[filtreBande(osc(0.4, (t) => 130 + 90 * t, (t) => cloc(t, 0.4) * 0.5, cran(4)), 900, 2.6), 0, 0.8], [bande(0.75, 408700, (t) => 500 + 1700 * cloc(t, 0.75), 0.8, (t) => cloc(t, 0.75) * 0.9), 0.08, 1], ...[67, 71, 74, 79].map((m, k) => [cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.26, { frappe: 0.1 }), 0.5 + 0.05 * k, 0.34] as [Float32Array, number, number])]), 0.2, 0.82, 0.3), 0.006, 0.4);
const crepe = () => pile(0.95, [[bande(0.22, 408710, (t) => 500 + 1500 * (t / 0.22), 0.9, (t) => cloc(t, 0.22) * 0.8), 0, 1], [bande(0.12, 408711, () => 620, 0.7, (t) => expo(t, 0.03) * 0.9), 0.5, 1], [bande(0.4, 408712, () => 4300, 0.9, (t) => expo(t, 0.14) * 0.4), 0.5, 1]], 0.004, 0.1);
const croque = () => { const r = rng(408720), b = buf(0.5); for (let k = 0; k < 14; k++) ajouter(b, bande(0.02, 408721 + k, () => 1500 + 1700 * r(), 1.3, (t) => expo(t, 0.006)), 0.02 + 0.3 * r() ** 1.4, 0.9 * (0.4 + 0.6 * r())); return fondu(b, 0.001, 0.08); };
/** Deux rires : souffles à formant, aucune syllabe. */
const rires = () => { const b = buf(1.3); for (let k = 0; k < 6; k++) { ajouter(b, filtreBande(osc(0.12, (t) => 330 - 12 * k - 200 * t, (t) => cloc(t, 0.12) * 0.6, cran(3)), 1050, 1.6), 0.15 * k, 0.7 * (1 - k / 9)); ajouter(b, filtreBande(osc(0.11, (t) => 415 - 14 * k - 200 * t, (t) => cloc(t, 0.11) * 0.5, cran(3)), 1350, 1.6), 0.15 * k + 0.23, 0.6 * (1 - k / 9)); } return fondu(b, 0.004, 0.12); };

// ------------------------------------------------------------------ Le retour, et la fin
const jeton = () => pile(0.95, [[clic(2300, 408800, 0.01), 0, 0.9], [osc(0.4, (t) => 180 + 900 * (t / 0.4) ** 2, (t) => (t / 0.4) * 0.45, rond), 0.03, 0.8], [cloche(1200, 0.2, JOUET, 0.04, { frappe: 0.7 }), 0.62, 0.6], [cloche(1330, 0.2, JOUET, 0.03, { frappe: 0.7 }), 0.76, 0.4]], 0.001, 0.12);
const surgit = () => fondu(salle(pile(1.0, [[coup(54, 0.12, 120), 0, 1], [osc(0.5, (t) => 170 + 520 * Math.min(1, t / 0.12) + 110 * Math.sin(TAU * 11 * t) * expo(t, 0.2), (t) => att(t, 0.003) * expo(t, 0.16) * 0.8, rond), 0, 0.9], [bande(0.4, 408810, (t) => 600 + 1800 * expo(t, 0.1), 0.7, (t) => expo(t, 0.11)), 0, 0.9]]), 0.14, 0.8, 0.2), 0.0006, 0.2);
const serre = () => pile(0.8, [[caout(0.5, (t) => 330 + 260 * (t / 0.5), 2), 0, 0.9], [bande(0.3, 408820, () => 520, 0.8, (t) => cloc(t, 0.3) * 0.7), 0.05, 1], [caout(0.12, () => 900, 3), 0.55, 0.5]], 0.005, 0.1);
const eventail = () => { const b = buf(0.95); for (let k = 0; k < 8; k++) ajouter(b, cloche(mf(74 + 2 * k), 0.22, BOIS, 0.04, { frappe: 0.4 }), 0.065 * k, 0.6); return fondu(salle(b, 0.12, 0.76, 0.12), 0.001, 0.12); };
const renifle = () => pile(0.62, [[bande(0.13, 408830, (t) => 1300 + 2300 * t, 1.1, (t) => cloc(t, 0.13) * 0.8), 0, 1], [bande(0.13, 408831, (t) => 1400 + 2300 * t, 1.1, (t) => cloc(t, 0.13) * 0.8), 0.19, 1], [bande(0.18, 408832, (t) => 1500 + 2600 * t, 1.1, (t) => cloc(t, 0.18) * 0.9), 0.38, 1]], 0.003, 0.05);
/** La caméra recule d'un trait, par la fenêtre. */
const recule = () => pile(1.7, [[bande(1.55, 408840, (t) => 380 + 1500 * cloc(t, 1.55), 0.8, (t) => cloc(t, 1.55) ** 1.4 * 0.9), 0, 1], [osc(1.5, (t) => 90 + 130 * cloc(t, 1.5), (t) => cloc(t, 1.5) * 0.3, rond), 0, 0.8]], 0.05, 0.2);
const micro = () => pile(0.85, [[osc(0.6, (t) => 1850 + 260 * Math.sin(TAU * 2.4 * t), (t) => cloc(t, 0.6) * 0.32), 0.05, 0.8], [clic(1700, 408850, 0.01), 0, 0.8], [coup(110, 0.03, 40), 0, 0.7]], 0.001, 0.15);
const prise = () => fondu(salle(pile(0.8, [[pizz(50, 0.5, 1), 0, 0.8], [pizz(56, 0.5, 1), 0.0, 0.7], [coup(66, 0.09, 80), 0, 0.9], [cloche(1100, 0.3, METAL, 0.06, { frappe: 0.5 }), 0, 0.4]]), 0.14, 0.8, 0.2), 0.0006, 0.2);
const plongeon = () => pile(0.95, [[bande(0.3, 408860, (t) => 1500 - 3400 * t, 0.9, (t) => cloc(t, 0.3) * 0.9), 0, 1], [coup(84, 0.06, 60), 0.3, 1], [cloche(1750, 0.4, METAL, 0.07, { frappe: 0.4 }), 0.34, 0.5], [cloche(620, 0.2, BOIS, 0.03, { frappe: 0.8 }), 0.42, 0.6]], 0.003, 0.15);
const croise = () => pile(0.42, [[bande(0.16, 408870, (t) => 500 + 1100 * (t / 0.16), 0.9, (t) => cloc(t, 0.16) * 0.7), 0, 1], [coup(130, 0.028, 40), 0.15, 0.8], [coup(118, 0.028, 40), 0.24, 0.6]], 0.003, 0.06);
const question = () => { const b = buf(1.5); [71, 74, 79].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.13, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
/** La rue : la rumeur, des pas, des oiseaux. */
function rueB() { const v = vent(8, 409000, 420), m = murmure(8, 409001, 12), out = new Float32Array(v.length), r = rng(409002); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.36; for (let k = 0; k < 22; k++) dansBoucle(out, coup(95 + 40 * r(), 0.02, 30), 7.9 * r(), 0.1); for (let k = 0; k < 5; k++) { const a = 7.9 * r(), f = 2700 + 1200 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 700 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.09), a + j * 0.09); } return passeBas(out, () => 5200); }
/** La place : la fontaine qui coule. */
function placeB() { const v = vent(8, 409100, 900), m = murmure(8, 409101, 8), out = new Float32Array(v.length), r = rng(409102); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.14; for (let k = 0; k < 150; k++) dansBoucle(out, goutte(500 + 900 * r(), 0.09), 7.9 * r(), 0.12 * (0.4 + 0.6 * r())); return out; }
/** Chez Mamie : l'horloge et la soupe qui frémit. */
function salleB() { const v = vent(8, 409200, 240), out = new Float32Array(v.length), r = rng(409201); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.22; for (let k = 0; k < 8; k++) dansBoucle(out, cloche(k % 2 ? 1380 : 1720, 0.07, BOIS, 0.012, { frappe: 0.7 }), k, 0.2); for (let k = 0; k < 60; k++) dansBoucle(out, goutte(230 + 240 * r(), 0.08), 7.9 * r(), 0.13); return out; }
/** La ruelle : le petit trio au loin (guitare pincée, accordéon doux, caisse) et la rumeur ; deux accords, discrets. */
function ruelleB() { const m = murmure(8, 409300, 12), v = vent(8, 409301, 320), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.26 + v[i] * 0.14; const A = [[57, 64, 69, 73], [50, 62, 66, 69], [52, 64, 68, 71], [57, 64, 69, 76]]; for (let b = 0; b < 4; b++) for (let k = 0; k < 8; k++) { dansBoucle(out, pizz(A[b][k % 4] + (k > 4 ? 12 : 0), 0.4, 0.8), b * 2 + k * 0.25, 0.16); if (k % 2) dansBoucle(out, bande(0.05, 409310 + k, () => 2600, 0.9, (t) => expo(t, 0.014)), b * 2 + k * 0.25, 0.1); if (k % 4 === 0) dansBoucle(out, coup(85, 0.04, 40), b * 2 + k * 0.25, 0.2); } return out; }
/** Le salon du guidage : bourdonnement de la lampe, la marmite, un léger souffle de micro. */
function salonB() { const v = vent(8, 409400, 260), out = new Float32Array(v.length), r = rng(409401); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.22 + 0.022 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 90; k++) dansBoucle(out, goutte(220 + 280 * r(), 0.09), 7.9 * r(), 0.2); return out; }

export function genererGps(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("rue", rueB()); w("place", placeB()); w("salle", salleB()); w("ruelle", ruelleB()); w("salon", salonB());
  w("ding", ding()); w("alarme", alarme()); w("couine-1", couine(460, 420)); w("couine-2", couine(620, -260)); w("couine-3", couine(380, 700)); w("soupir", soupir()); w("degonfle", degonfle()); w("tremble", tremble());
  w("pas-1", pasF(150, 408040)); w("pas-2", pasF(128, 408041)); w("pas-3", pasK(112, 408042)); w("pas-4", pasK(98, 408043)); w("ressort", ressort()); w("plante", plante()); w("panique", panique()); w("fouet", fouet()); w("pleurs", pleurs());
  w("freine", freine()); w("jappe", jappe()); w("boude", boude()); w("stupeur", stupeur()); w("volant", volant()); w("ballet", ballet()); w("passe-1", passe(408150, 1)); w("passe-2", passe(408151, -1));
  w("billet", billet()); w("chiot", chiot()); w("coeurs", coeurs()); w("eclat", eclat()); w("tape", tape()); w("envoi", envoi());
  w("bouillon", bouillon()); w("cuillere", cuillere()); w("avale", avale()); w("panneau", panneau()); w("tombe", tombe()); w("laser", laser()); w("fige", fige());
  w("montee", montee()); w("plouf", plouf()); w("gouttes", gouttesS()); w("retombe", retombe()); w("poisson", poisson()); w("essore", essore()); w("parapluie", parapluie());
  w("clic", clicS()); w("replie", replie()); w("efface", efface()); w("livre", livre()); w("crepe", crepe()); w("croque", croque()); w("rires", rires());
  w("jeton", jeton()); w("surgit", surgit()); w("serre", serre()); w("eventail", eventail()); w("renifle", renifle()); w("recule", recule()); w("micro", micro()); w("prise", prise()); w("plongeon", plongeon()); w("croise", croise()); w("question", question());
}
