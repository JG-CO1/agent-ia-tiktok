/**
 * Bruitages du Short « La ville qui joue à cache-cache » (humour-cache-cache, monde cachette) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   le frigo : frigo-ouvre (le joint qui lâche, attaque franche), frigo-ferme, yaourt, buee, laitue, tapis ; chut (souffle seul), chut-ville (douze souffles et le rideau) ;
 *   la rue : roulette, clapet, chat, feuilles, cligne, volet ; le placard : placard, claque, farine ; le bain : anneaux, canard, bulles, choeur (bouches rondes, sans syllabe) ;
 *   les autres : pluie-coup, diplome, ampoule, rideau, bague, soupir ; Gégé : craie-1/2, bois, barbe, tete, corbeau ; la vague : appel, montee, gronde, jaillit, tronc, notes, trappe, statue ;
 *   la fin : poussiere, couvercle, tape, tada, craie-donne, marche-arriere, main, question. Pas : pas-1/2 (Naya), pas-3/4 (Gégé). Boucles (8 s) : cuisine, rue, averse, foule, mur.
 * Générés par `npx tsx scripts/gen-sfx-cachette.ts` dans video/public/sfx/cachette/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, pizz, chant, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutte = (f: number, d = 0.12) => osc(d, (t) => f + 1.2 * f * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.024));
/** Un frottement : bande de bruit dont le centre glisse. */
const frotte = (d: number, g: number, a: number, b: number, q = 0.8) => bande(d, g, (t) => a + ((b - a) * t) / d, q, (t) => cloc(t, d) ** 0.8);
/** Grincement de charnière ou de bois. */
const grince = (d: number, f: (t: number) => number, c = 900, q = 4) => filtreBande(osc(d, f, (t) => cloc(t, d) ** 0.6 * 0.6, cran(5)), c, q);
/** Le souffle de « chut » : pas de voix, juste de l'air entre les dents, attaque sèche. */
const souffleS = (d: number, g: number, c = 3300) => bande(d, g, (t) => c + 500 * expo(t, 0.05) - (400 * t) / d, 0.75, (t) => att(t, 0.018) * Math.min(1, (d - t) / 0.09));

// ------------------------------------------------------------------ Le frigo
/** Le joint lâche, la porte part, les pots tintent : le son de la première image, attaque immédiate. */
const frigoOuvre = () => fondu(salle(pile(1.1, [[clic(1500, 900001, 0.012), 0, 1], [coup(92, 0.07, 120), 0, 1], [bande(0.24, 900002, (t) => 700 + 2600 * t, 0.9, (t) => att(t, 0.004) * expo(t, 0.08)), 0.005, 0.95], [cloche(1240, 0.3, VERRE, 0.06, { frappe: 0.3 }), 0.1, 0.34], [cloche(1560, 0.3, VERRE, 0.05, { frappe: 0.3 }), 0.17, 0.28], [cloche(1390, 0.3, VERRE, 0.05, { frappe: 0.3 }), 0.27, 0.22], [frotte(0.7, 900003, 2600, 900, 0.5), 0.12, 0.3], [osc(0.9, () => 100, (t) => att(t, 0.08) * 0.2 * cloc(t, 0.9), rond), 0.1, 0.5]], 0.0005), 0.1, 0.74, 0.12), 0.0005, 0.2);
const frigoFerme = () => fondu(salle(pile(0.7, [[frotte(0.2, 900010, 500, 1500, 0.8), 0, 0.4], [coup(74, 0.09, 110), 0.17, 1], [clic(900, 900011, 0.02), 0.17, 0.8], [cloche(1310, 0.25, VERRE, 0.05, { frappe: 0.3 }), 0.21, 0.24], [cloche(1620, 0.25, VERRE, 0.04, { frappe: 0.3 }), 0.27, 0.18]]), 0.1, 0.74, 0.12), 0.002, 0.15);
const yaourt = () => pile(0.62, [[coup(210, 0.03, 140), 0, 0.8], [clic(1900, 900020, 0.008), 0, 0.5], [cloche(690, 0.12, BOIS, 0.03, { frappe: 0.5 }), 0.13, 0.5], [bande(0.3, 900021, (t) => 1100 - 1500 * t, 1.2, (t) => att(t, 0.02) * expo(t, 0.09)), 0.17, 0.75], [goutte(210, 0.16), 0.26, 0.5]]);
const buee = () => fondu(frotte(1.2, 900030, 2600, 700, 0.4), 0.05, 0.4);
const laitue = () => { const r = rng(900040), b = buf(0.36); for (let k = 0; k < 9; k++) ajouter(b, bande(0.05, 900041 + k, () => 2400 + 2600 * r(), 1.4, (t) => expo(t, 0.012)), 0.03 * k + 0.012 * r(), 0.5 + 0.4 * r()); return fondu(b, 0.004, 0.08); };
const tapis = () => pile(0.5, [[frotte(0.24, 900050, 500, 1300, 0.9), 0, 0.7], [coup(120, 0.04, 60), 0.22, 0.8], [clic(700, 900051, 0.014), 0.22, 0.4]]);
const chut = () => fondu(salle(souffleS(0.62, 900060), 0.06, 0.7, 0.08), 0.006, 0.12);
/** Douze souffles ensemble, pas tout à fait à la même hauteur ; la tringle et le rideau tremblent derrière. */
const chutVille = () => { const b = buf(1.25), r = rng(900070); for (let k = 0; k < 12; k++) ajouter(b, souffleS(0.72 + 0.16 * r(), 900071 + k, 2500 + 1700 * r()), 0.022 * r(), 0.32); ajouter(b, coup(95, 0.06, 80), 0, 0.5); for (let k = 0; k < 9; k++) ajouter(b, cloche(2100 + 700 * r(), 0.12, METAL, 0.03, { frappe: 0.3 }), 0.14 + 0.055 * k, 0.16 * (1 - k / 11)); return fondu(salle(b, 0.2, 0.82, 0.3), 0.002, 0.3); };

// ------------------------------------------------------------------ La rue
const roulette = () => { const b = buf(1.5); for (let k = 0; k < 17; k++) ajouter(b, pile(0.06, [[clic(1300 + 90 * (k % 3), 900080 + k, 0.008), 0, 0.6], [coup(170, 0.012, 40), 0, 0.5]]), 0.085 * k, 0.5 + 0.2 * (k % 2)); ajouter(b, frotte(1.45, 900099, 420, 520, 0.7), 0, 0.4); return fondu(b, 0.04, 0.2); };
const clapet = () => pile(0.42, [[grince(0.16, (t) => 520 + 900 * t, 1500, 5), 0, 0.35], [cloche(520, 0.24, METAL, 0.05, { frappe: 0.8 }), 0.13, 0.8], [clic(2200, 900110, 0.01), 0.13, 0.6], [cloche(610, 0.12, METAL, 0.03, { frappe: 0.6 }), 0.2, 0.35]]);
/** Le chat : une voyelle qui monte et redescend, pas une syllabe parlée. */
const chat = () => fondu(salle(chant((t) => 520 + 330 * Math.sin(Math.PI * Math.min(1, t / 0.62)) ** 1.4 - 60 * t, 0.72, "ah", { vib: 0.006, vibHz: 6, amp: (t) => att(t, 0.05) * cloc(t, 0.72) ** 0.6, souffle: 0.05 }), 0.05, 0.7, 0.08), 0.02, 0.12);
const feuilles = (g: number) => { const r = rng(g), b = buf(0.5); for (let k = 0; k < 13; k++) ajouter(b, bande(0.06, g + k + 1, () => 2800 + 3000 * r(), 1.1, (t) => att(t, 0.004) * expo(t, 0.016)), 0.028 * k + 0.02 * r(), 0.35 + 0.5 * r()); return fondu(b, 0.01, 0.12); };
const cligne = () => pile(0.22, [[goutte(640, 0.07), 0, 0.7], [goutte(760, 0.07), 0.09, 0.7]]);
const volet = () => pile(0.4, [[grince(0.22, (t) => 330 + 420 * t, 1100, 5), 0, 0.5], [cloche(360, 0.14, BOIS, 0.04, { frappe: 0.8 }), 0.21, 0.8]]);

// ------------------------------------------------------------------ Le placard, le bain
const placard = () => pile(0.62, [[grince(0.42, (t) => 260 + 300 * Math.sin(6 * t) ** 2 + 200 * t, 900, 4), 0, 0.7], [clic(1200, 900140, 0.012), 0, 0.6], [frotte(0.4, 900141, 400, 900, 0.7), 0.05, 0.25]]);
const claque = () => fondu(salle(pile(0.5, [[coup(82, 0.08, 160), 0, 1], [clic(1400, 900150, 0.02), 0, 0.9], [cloche(240, 0.2, BOIS, 0.05, { frappe: 0.9 }), 0, 0.6]]), 0.14, 0.76, 0.2), 0.0008, 0.15);
const farine = () => fondu(bande(0.85, 900160, (t) => 2400 - 1700 * t, 0.5, (t) => att(t, 0.02) * expo(t, 0.26)), 0.01, 0.3);
const anneaux = () => { const b = buf(0.95), r = rng(900170); for (let k = 0; k < 14; k++) ajouter(b, cloche(1700 + 1300 * r(), 0.12, METAL, 0.026, { frappe: 0.5 }), 0.028 * k + 0.014 * r(), 0.45); ajouter(b, frotte(0.55, 900171, 900, 2600, 0.6), 0, 0.7); return fondu(salle(b, 0.12, 0.78, 0.15), 0.003, 0.2); };
const canard = () => pile(0.34, [[filtreBande(osc(0.16, (t) => 760 + 420 * cloc(t, 0.16), (t) => cloc(t, 0.16) ** 0.6 * 0.6, cran(3)), 1500, 3), 0, 0.9], [filtreBande(osc(0.12, (t) => 900 - 1300 * t, (t) => cloc(t, 0.12) ** 0.6 * 0.5, cran(3)), 1500, 3), 0.17, 0.5]]);
const bulles = () => { const b = buf(0.9), r = rng(900180); for (let k = 0; k < 13; k++) ajouter(b, goutte(380 + 700 * r(), 0.1), 0.06 * k + 0.02 * r(), 0.35 + 0.35 * r()); return fondu(b, 0.004, 0.12); };
/** La chorale se chauffe : un accord bouche ronde, sans parole. */
const choeur = () => { const b = buf(1.5); [60, 64, 67, 72].forEach((m, k) => ajouter(b, chant((t) => mf(m) * (1 + 0.004 * Math.sin(TAU * (4.6 + 0.4 * k) * t)), 1.35, "oh", { vib: 0.005, amp: (t) => att(t, 0.12) * Math.min(1, (1.35 - t) / 0.25), souffle: 0.03 }), 0.03 * k, 0.3)); return fondu(salle(b, 0.3, 0.85, 0.35), 0.02, 0.35); };

// ------------------------------------------------------------------ Le lampadaire, les mariés
const diplome = () => pile(0.6, [[frotte(0.16, 900200, 1400, 3400, 0.8), 0, 0.6], [clic(1700, 900201, 0.01), 0.14, 0.6], [cloche(mf(79), 0.3, PARTIELS_CHAUDE, 0.09, { frappe: 0.3 }), 0.15, 0.5], [cloche(mf(84), 0.3, PARTIELS_CHAUDE, 0.1, { frappe: 0.3 }), 0.27, 0.5]]);
const ampoule = () => fondu(salle(pile(0.75, [[clic(2600, 900210, 0.006), 0, 0.9], [coup(320, 0.014, 200), 0, 0.4], [cloche(mf(88), 0.5, PARTIELS_CHAUDE, 0.15, { frappe: 0.2 }), 0.02, 0.7], [osc(0.6, () => 100, (t) => 0.18 * att(t, 0.05) * expo(t, 0.3), rond), 0.02, 0.6]]), 0.1, 0.76, 0.12), 0.0008, 0.2);
const gouttiere = () => { const b = buf(0.8), r = rng(900220); for (let k = 0; k < 10; k++) ajouter(b, pile(0.1, [[goutte(700 + 900 * r(), 0.08), 0, 0.7], [clic(3000, 900221 + k, 0.003), 0, 0.3]]), 0.07 * k + 0.03 * r(), 0.4 + 0.4 * r()); return fondu(b, 0.003, 0.15); };
const rideau = () => pile(0.55, [[frotte(0.42, 900230, 700, 2300, 0.6), 0, 0.9], [cloche(1900, 0.1, METAL, 0.024, { frappe: 0.4 }), 0.05, 0.25], [cloche(2150, 0.1, METAL, 0.024, { frappe: 0.4 }), 0.13, 0.25], [cloche(2000, 0.1, METAL, 0.024, { frappe: 0.4 }), 0.22, 0.2]]);
const bague = () => fondu(salle(pile(0.9, [[cloche(mf(91), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.2 }), 0, 0.7], [cloche(mf(96), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.2 }), 0.1, 0.6], [cloche(mf(103), 0.5, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0.2, 0.3]]), 0.2, 0.82, 0.25), 0.001, 0.3);
const soupir = () => fondu(bande(0.8, 900240, (t) => 1100 - 600 * t, 0.7, (t) => cloc(t, 0.8) ** 1.2), 0.05, 0.25);

// ------------------------------------------------------------------ Gégé
/** Un bâton de craie, de haut en bas : attaque, grain, petit couic, point final. */
const craie = (g: number, f: number) => { const d = 0.34, b = buf(0.5), r = rng(g); ajouter(b, clic(2300, g + 1, 0.006), 0, 0.7); ajouter(b, bande(d, g + 2, (t) => 2500 + 900 * t, 0.9, (t) => att(t, 0.01) * (0.55 + 0.45 * Math.sin(TAU * 46 * t) ** 2) * Math.min(1, (d - t) / 0.05)), 0.01, 0.95); ajouter(b, osc(0.12, (t) => f + 500 * t, (t) => 0.13 * cloc(t, 0.12)), 0.08 + 0.05 * r(), 0.6); ajouter(b, coup(240, 0.014, 90), 0.33, 0.6); return fondu(b, 0.001, 0.08); };
const bois = () => pile(0.4, [[cloche(180, 0.2, BOIS, 0.05, { frappe: 0.6 }), 0, 0.8], [coup(90, 0.05, 40), 0, 0.6]]);
/** Il tourne la tête pour la première fois depuis douze ans : un craquement minuscule et la barbe qui frotte. */
const tete = () => { const b = buf(0.8), r = rng(900260); for (let k = 0; k < 6; k++) ajouter(b, clic(900 + 700 * r(), 900261 + k, 0.004), 0.05 + 0.055 * k + 0.02 * r(), 0.35 + 0.4 * r()); ajouter(b, frotte(0.7, 900270, 1500, 900, 0.5), 0.04, 0.28); return fondu(b, 0.01, 0.2); };
const barbe = () => fondu(frotte(0.5, 900280, 1900, 800, 0.5), 0.02, 0.15);
/** Le corbeau tombe raide : une plume, un « poc », deux clous. */
const corbeau = () => pile(0.62, [[frotte(0.2, 900290, 2600, 900, 0.8), 0, 0.5], [coup(130, 0.05, 110), 0.2, 1], [cloche(410, 0.14, BOIS, 0.04, { frappe: 0.7 }), 0.2, 0.6], [clic(1500, 900291, 0.01), 0.2, 0.5], [cloche(520, 0.08, BOIS, 0.02, { frappe: 0.5 }), 0.36, 0.25]]);

// ------------------------------------------------------------------ La vague
/** L'appel de Gégé descend la rue : pas une voix, une corne de vent et l'écho des façades. */
const appel = () => { const b = buf(1.1); ajouter(b, osc(0.95, (t) => 175 + 40 * Math.sin(3 * t), (t) => att(t, 0.03) * expo(t, 0.38) * 0.6, rond), 0, 0.7); ajouter(b, bande(0.9, 900300, (t) => 500 + 1300 * t, 0.6, (t) => att(t, 0.03) * expo(t, 0.32)), 0, 0.8); ajouter(b, coup(60, 0.13, 70), 0, 0.8); return fondu(salle(b, 0.35, 0.86, 0.4), 0.004, 0.35); };
const montee = () => riser(1.0, true);
/** La foule qui déboule : un grondement de pas, sec au départ. */
const gronde = () => { const d = 2.6, b = buf(d), r = rng(900310); for (let k = 0; k < 90; k++) { const a = (d - 0.2) * (k / 90) + 0.03 * r(); ajouter(b, pile(0.14, [[coup(70 + 70 * r(), 0.025 + 0.02 * r(), 50), 0, 0.8], [clic(500 + 900 * r(), 900311 + k, 0.008), 0, 0.35]]), a, (0.25 + 0.3 * r()) * Math.min(1, 0.45 + a)); } ajouter(b, coup(48, 0.24, 80), 0, 1.0); return fondu(b, 0.001, 0.4); };
/** La joie de la ville : voyelles ouvertes empilées, sans mot. */
const joie = () => { const d = 1.9, b = buf(d), r = rng(900400); for (let k = 0; k < 16; k++) { const f = 190 + 330 * r(), l = 0.8 + 0.8 * r(), g = 0.6 + 0.8 * r(); ajouter(b, chant((t) => f * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, t / (l * g)))), l, k % 3 ? "ah" : "oh", { vib: 0.012, vibHz: 5 + 2 * r(), amp: (t) => att(t, 0.05) * cloc(t, l) ** 0.7, souffle: 0.12 }), 0.35 * r() * r(), 0.15); } return fondu(salle(b, 0.2, 0.84, 0.35), 0.01, 0.4); };
const jaillit = () => pile(0.5, [[osc(0.22, (t) => 220 + 1700 * t, (t) => cloc(t, 0.22) * 0.5, rond), 0, 0.7], [feuilles(900420), 0.04, 0.8], [coup(110, 0.05, 60), 0.02, 0.6]]);
const tronc = () => pile(0.55, [[grince(0.24, (t) => 190 + 340 * t, 700, 4), 0, 0.7], [cloche(210, 0.2, BOIS, 0.06, { frappe: 0.8 }), 0.2, 0.9], [clic(1000, 900430, 0.012), 0.2, 0.5]]);
/** Le couvercle du piano se lève, trois têtes montent la gamme. */
const notes = () => fondu(salle(pile(1.0, [[cloche(230, 0.15, BOIS, 0.05, { frappe: 0.7 }), 0, 0.5], ...[60, 64, 67, 72, 76].map((m, k): [Float32Array, number, number] => [pizz(m, 0.5, 1), 0.06 + 0.09 * k, 0.55])]), 0.18, 0.8, 0.2), 0.002, 0.25);
const trappe = () => pile(0.6, [[bande(0.3, 900440, (t) => 260 + 300 * t, 1.4, (t) => cloc(t, 0.3)), 0, 0.9], [coup(64, 0.08, 60), 0.26, 1], [clic(500, 900441, 0.02), 0.26, 0.5]]);
/** La statue s'ouvre comme une armoire : la pierre râle, puis lâche. */
const statue = () => { const b = buf(1.15); ajouter(b, bande(0.5, 900450, (t) => 200 + 260 * t, 1.1, (t) => att(t, 0.03) * (0.6 + 0.4 * Math.sin(TAU * 23 * t) ** 2) * Math.min(1, (0.5 - t) / 0.06)), 0, 1); ajouter(b, coup(56, 0.14, 90), 0.46, 1); ajouter(b, clic(700, 900451, 0.03), 0.46, 0.6); for (let k = 0; k < 8; k++) ajouter(b, clic(1100 + 200 * k, 900452 + k, 0.006), 0.56 + 0.05 * k, 0.28 * (1 - k / 9)); return fondu(salle(b, 0.16, 0.8, 0.25), 0.002, 0.3); };

// ------------------------------------------------------------------ Après
const poussiere = () => fondu(frotte(1.8, 900460, 1500, 400, 0.35), 0.1, 0.8);
/** Un couvercle de poubelle finit de tourner sur lui-même, de plus en plus vite, puis plus rien. */
const couvercle = () => { const b = buf(1.7); let t = 0, p = 0.2, k = 0; while (t < 1.5) { ajouter(b, cloche(560 + 30 * (k % 2), 0.1, METAL, 0.035, { frappe: 0.6 }), t, 0.55 * (1 - t / 1.9)); t += p; p = Math.max(0.035, p * 0.84); k++; } return fondu(b, 0.001, 0.12); };
const tape = () => pile(0.3, [[coup(150, 0.035, 70), 0, 1], [clic(800, 900470, 0.012), 0, 0.5]]);
const tada = () => fondu(salle(pile(1.1, [[pizz(67, 0.3, 1), 0, 0.6], [pizz(72, 0.6, 1), 0.12, 0.7], [pizz(76, 0.6, 1), 0.13, 0.6], [cloche(mf(84), 0.7, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 0.12, 0.55], [cloche(mf(91), 0.7, PARTIELS_CHAUDE, 0.18, { frappe: 0.1 }), 0.16, 0.35]]), 0.18, 0.82, 0.25), 0.001, 0.35);
const donne = () => pile(0.3, [[cloche(1250, 0.08, BOIS, 0.02, { frappe: 0.6 }), 0, 0.7], [cloche(1420, 0.08, BOIS, 0.018, { frappe: 0.6 }), 0.07, 0.5], [coup(180, 0.02, 60), 0.0, 0.5]]);
const recule = () => { const b = buf(1.0); for (let k = 0; k < 6; k++) ajouter(b, pasS(150 + 8 * k, 900480 + 3 * k), 0.145 * k, 0.75 - 0.09 * k); return fondu(b, 0.002, 0.15); };
const main = () => pile(0.42, [[frotte(0.26, 900500, 900, 2200, 0.8), 0, 0.7], [goutte(300, 0.14), 0.18, 0.6], [clic(1300, 900501, 0.008), 0.2, 0.3]]);
const question = () => fondu(salle(pile(0.8, [[pizz(72, 0.4, 1), 0, 0.6], [pizz(79, 0.5, 1), 0.14, 0.7]]), 0.14, 0.78, 0.2), 0.001, 0.25);
function pasS(f: number, g: number) { return pile(0.17, [[coup(f, 0.022, 45), 0, 0.9], [clic(1100, g, 0.01), 0.002, 0.45], [bande(0.06, g + 1, () => 2300, 1, (t) => expo(t, 0.018)), 0.02, 0.25]]); }
const fouet = () => fondu(bande(0.3, 900520, (t) => 700 + 5200 * cloc(t, 0.3), 0.8, (t) => cloc(t, 0.3) ** 1.5), 0.01, 0.08);

// ------------------------------------------------------------------ Boucles (8 s), raccordées
function cuisineB() { const v = vent(8, 901000, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.16 + 0.05 * Math.sin(TAU * 100 * t) + 0.022 * Math.sin(TAU * 200 * t) + 0.01 * Math.sin(TAU * 300 * t); } for (let k = 0; k < 4; k++) dansBoucle(out, goutte(620 + 60 * (k % 2), 0.1), 0.7 + 2 * k, 0.14); return out; }
/** La rue vide : du vent, trois oiseaux, et la ville qui retient son souffle (petits froissements). */
function rueB() { const v = vent(8, 901100, 420), out = new Float32Array(v.length), r = rng(901101); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3; for (let k = 0; k < 7; k++) { const a = 7.6 * r(), f = 2300 + 900 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.08, (t) => f + 2200 * t, (t) => cloc(t, 0.08) * 0.5), a + 0.12 * j, 0.09); } for (let k = 0; k < 5; k++) dansBoucle(out, feuilles(901110 + 20 * k), 7.4 * r(), 0.1); return out; }
function averseB() { const out = new Float32Array(8 * SR), p = bruit(8.4, 901200, () => 5200, () => 0.4), r = rng(901201), n = out.length, x = Math.round(0.4 * SR); for (let i = 0; i < n; i++) out[i] = p[i] * 0.42; for (let i = 0; i < x; i++) { const u = i / x; out[i] = 0.42 * (p[i] * Math.sqrt(u) + p[n + i] * Math.sqrt(1 - u)); } for (let k = 0; k < 130; k++) dansBoucle(out, goutte(500 + 1100 * r(), 0.07), 7.9 * r(), 0.1 + 0.1 * r()); return out; }
/** La ville dehors : rumeur joyeuse, sans mot, petites clochettes. */
function fouleB() { const m = murmure(8, 901300, 18), v = vent(8, 901301, 360), out = new Float32Array(v.length), r = rng(901302); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.5 + v[i] * 0.1; for (let k = 0; k < 22; k++) { const f = 240 + 260 * r(); dansBoucle(out, chant((t) => f * (1 + 0.3 * cloc(t, 0.4)), 0.45, k % 2 ? "ah" : "oh", { souffle: 0.12, amp: (t) => cloc(t, 0.45) }), 7.5 * r(), 0.08); } for (let k = 0; k < 40; k++) dansBoucle(out, coup(90 + 60 * r(), 0.03, 40), 7.9 * r(), 0.1); return out; }
/** Au pied du mur : presque rien. Un filet de vent et une brindille. */
function murB() { const v = vent(8, 901400, 300), out = new Float32Array(v.length), r = rng(901401); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3; for (let k = 0; k < 6; k++) dansBoucle(out, clic(1500 + 900 * r(), 901410 + k, 0.004), 7.8 * r(), 0.12); return out; }

export function genererCachette(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisineB()); w("rue", rueB()); w("averse", averseB()); w("foule", fouleB()); w("mur", murB());
  w("frigo-ouvre", frigoOuvre()); w("frigo-ferme", frigoFerme()); w("yaourt", yaourt()); w("buee", buee()); w("laitue", laitue()); w("tapis", tapis()); w("chut", chut()); w("chut-ville", chutVille()); w("fouet", fouet());
  w("roulette", roulette()); w("clapet", clapet()); w("chat", chat()); w("feuilles", feuilles(900120)); w("cligne", cligne()); w("volet", volet()); w("placard", placard()); w("claque", claque()); w("farine", farine());
  w("anneaux", anneaux()); w("canard", canard()); w("bulles", bulles()); w("choeur", choeur()); w("diplome", diplome()); w("ampoule", ampoule()); w("gouttiere", gouttiere()); w("rideau", rideau()); w("bague", bague()); w("soupir", soupir());
  w("craie-1", craie(900250, 2900)); w("craie-2", craie(900254, 2600)); w("bois", bois()); w("tete", tete()); w("barbe", barbe()); w("corbeau", corbeau());
  w("appel", appel()); w("montee", montee()); w("gronde", gronde()); w("joie", joie()); w("jaillit", jaillit()); w("tronc", tronc()); w("notes", notes()); w("trappe", trappe()); w("statue", statue());
  w("poussiere", poussiere()); w("couvercle", couvercle()); w("tape", tape()); w("tada", tada()); w("donne", donne()); w("recule", recule()); w("main", main()); w("question", question());
  w("pas-1", pasS(150, 900530)); w("pas-2", pasS(132, 900534)); w("pas-3", pasS(96, 900538)); w("pas-4", pasS(84, 900542));
}
