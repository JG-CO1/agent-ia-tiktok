/**
 * Bruitages du Short « T'as mangé ? » (humour-tas-mange, monde tasmange) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucun son de jeu existant).
 *   la question : gong-1..5 (de plus en plus grands), assiettes, assiettes-2, gonfle, gonfle-vite, pop, envol ; la rue : lettres, auvent, arrosoir, cordes, course, couvercle, rebond, frot-1..3, gloups ;
 *   la nuit : porte, frigo, tomates, nappe, coussin, ronron, grogne-1..4, grrr, plats ; la table : cuillere, silence, brille, louche, touche ;
 *   le dimanche : rires, couverts, fige, fuite, chaise-1/2. Boucles (8 s) : rue, ciel, nuit, dimanche.
 * Générés par `npx tsx scripts/gen-sfx-tasmange.ts` dans video/public/sfx/tasmange/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, pizz, chant, type Partiel } from "./synth-numbers";

const salleR = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1, carre = (ph: number) => Math.tanh(4 * Math.sin(ph));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutte = (f: number, d = 0.14) => osc(d, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, d * 0.2));
const bulleB = (f: number, v: number, d = 0.12) => osc(d, (t) => f + v * t, (t) => cloc(t, d) * 0.8);
/** Une poulie, une corde, un vieux gond : dent de scie très lente qui accroche. */
const grince = (d: number, f0: number, f1: number, g: number) => { const b = osc(d, (t) => f0 + (f1 - f0) * (t / d) + 26 * Math.sin(TAU * 7 * t) + 12 * Math.sin(TAU * 13 * t), (t) => cloc(t, d) * (0.25 + 0.55 * Math.abs(Math.sin(TAU * 11 * t))), scie); passeBas(b, () => 2600); ajouter(b, bande(d, g, (t) => 900 + 600 * (t / d), 3, (t) => cloc(t, d) * 0.35), 0, 1); return b; };
const caoutchouc = (d: number, f0: number, f1: number, g: number) => pile(d + 0.05, [[osc(d, (t) => f0 + (f1 - f0) * (t / d) ** 1.6 + 30 * Math.sin(TAU * (18 + 14 * (t / d)) * t), (t) => att(t, 0.03) * (0.25 + 0.55 * (t / d)) * (0.7 + 0.3 * Math.sin(TAU * 21 * t)), (ph) => 0.6 * Math.sin(ph) + 0.35 * Math.sin(2 * ph + 1)), 0, 1], [bande(d, g, (t) => 700 + 2600 * (t / d), 1.1, (t) => att(t, 0.04) * (0.25 + 0.4 * (t / d))), 0, 1], [osc(d, (t) => 90 + 70 * (t / d), (t) => att(t, 0.05) * 0.5), 0, 1]], 0.004, 0.04);

// ------------------------------------------------------------------ La question
/** Un gong de temple qui grandit d'une fois sur l'autre : même note de bronze, plus grave, plus longue, avec le ventre de l'air qui recule. */
const gong = (k: number) => {
  const F = [146, 138, 130, 98, 116][k], D = [1.5, 1.6, 1.7, 2.6, 2.9][k], T0 = [0.34, 0.38, 0.4, 0.8, 0.85][k], G = [0.55, 0.65, 0.6, 0.75, 1][k], doux = k === 3;
  const b = buf(D);
  ajouter(b, cloche(F, D, PARTIELS_BRONZE, T0, { frappe: doux ? 0.05 : 0.22, battement: 1.4 + 0.5 * k, brillance: doux ? 2600 : 7000 }), 0, 0.85);
  ajouter(b, cloche(F * 1.007, D, PARTIELS_BRONZE, T0 * 0.8, { frappe: 0, battement: 2.1 }), 0.004, 0.4);
  ajouter(b, osc(D * 0.8, (t) => 46 + 40 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.16 + 0.05 * k)), 0, 0.9 * G);
  ajouter(b, bande(0.6, 410010 + k, (t) => 2400 * expo(t, 0.16) + 200, 0.7, (t) => att(t, 0.01) * expo(t, 0.14)), 0, doux ? 0.25 : 0.6 * G);
  if (k === 4) { [0, 0.16, 0.34].forEach((a, i) => ajouter(b, osc(0.9, (t) => (70 - 8 * i) + 30 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.13)), a, 0.7 - 0.15 * i)); ajouter(b, cloche(F * 0.5, D, PARTIELS_BRONZE, 1.1, { frappe: 0.05, battement: 0.9 }), 0.02, 0.6); }
  return fondu(salleR(b, 0.18 + 0.05 * k, 0.8, 0.4), 0.001, 0.25);
};
const porcelaine = (f: number, g: number, tau = 0.09) => pile(0.5, [[cloche(f, 0.45, VERRE, tau, { frappe: 0.3 }), 0, 0.8], [cloche(f * 1.61, 0.3, VERRE, tau * 0.6), 0.003, 0.35], [clic(3400, g, 0.004), 0, 0.6], [coup(240, 0.012, 80), 0, 0.35]], 0.001, 0.08);
const assiettes = (n: number, d: number, g: number) => { const b = buf(d + 0.5), r = rng(g); for (let k = 0; k < n; k++) { const a = (k / n) * d * (0.85 + 0.3 * r()); ajouter(b, porcelaine(1150 + 1500 * r(), g + k * 3, 0.05 + 0.08 * r()), a, 0.55 + 0.4 * r()); if (k % 3 === 0) ajouter(b, porcelaine(1500 + 900 * r(), g + 90 + k, 0.03), a + 0.05, 0.4); } return fondu(b, 0.001, 0.12); };
const gonfle = () => caoutchouc(0.98, 170, 620, 410100);
const gonfleVite = () => caoutchouc(0.36, 220, 760, 410104);
const pop = () => pile(0.4, [[osc(0.12, (t) => 380 + 1500 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.022)), 0, 1.1], [clic(2800, 410110, 0.008), 0, 0.8], [coup(120, 0.05, 160), 0, 0.8], [bande(0.24, 410111, (t) => 1500 * expo(t, 0.08) + 300, 0.8, (t) => expo(t, 0.05)), 0, 0.5]], 0.0005, 0.08);
/** Il part comme un ballon qu'on lâche : un sifflet à coulisse très doux et l'air qui passe. */
const envol = () => pile(1.35, [[osc(1.2, (t) => 330 + 760 * (t / 1.2) ** 1.4 + 9 * Math.sin(TAU * 6 * t), (t) => att(t, 0.05) * expo(t, 0.6) * 0.45, (ph) => Math.sin(ph) + 0.12 * Math.sin(2 * ph)), 0, 1], [bande(1.25, 410120, (t) => 500 + 1500 * (t / 1.25), 0.9, (t) => cloc(t, 1.25) * 0.5), 0, 1]], 0.01, 0.2);

// ------------------------------------------------------------------ La rue
const lettres = () => { const b = buf(1.0), r = rng(410130); for (let k = 0; k < 9; k++) ajouter(b, bande(0.11, 410131 + k, (t) => 2400 + 2600 * r() + 9000 * t, 1, (t) => cloc(t, 0.11) * 0.6), 0.09 * k + 0.03 * r(), 0.9 - 0.06 * k); return fondu(b, 0.004, 0.1); };
const auvent = () => { const b = buf(1.0), r = rng(410150); ajouter(b, coup(140, 0.05, 110), 0, 0.8); ajouter(b, bande(0.42, 410151, (t) => 1100 + 3800 * (t / 0.42), 0.8, (t) => att(t, 0.004) * expo(t, 0.18) * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 31 * t)))), 0, 1.3); for (let k = 0; k < 16; k++) ajouter(b, clic(2300 + 1900 * r(), 410160 + k, 0.004), 0.02 + 0.022 * k, 0.5); [0.34, 0.46, 0.57].forEach((a, i) => ajouter(b, bande(0.12, 410180 + i, () => 520, 1, (t) => cloc(t, 0.12) * 0.7), a, 0.7 - 0.15 * i)); return fondu(b, 0.001, 0.12); };
const arrosoir = () => { const b = buf(2.1), r = rng(410200); ajouter(b, bande(2.0, 410201, (t) => 3200 + 500 * Math.sin(t * 3), 0.9, (t) => att(t, 0.25) * Math.min(1, (2.0 - t) / 0.4) * 0.32), 0, 1); for (let k = 0; k < 44; k++) ajouter(b, goutte(700 + 1000 * r(), 0.09), 0.12 + 1.75 * r(), 0.1 + 0.2 * r()); return fondu(b, 0.02, 0.2); };
const cordes = () => pile(1.3, [[grince(0.5, 310, 260, 410220), 0, 0.5], [grince(0.42, 240, 330, 410222), 0.62, 0.45]], 0.02, 0.15);
/** Tout le quartier détale : pas serrés, un trébuchement, un volet. */
const course = () => { const b = buf(1.7), r = rng(410230); for (let k = 0; k < 34; k++) { const a = 1.35 * (k / 34) + 0.03 * r(); ajouter(b, pile(0.14, [[coup(105 + 60 * r(), 0.018, 60), 0, 0.9], [bande(0.06, 410231 + k, () => 900 + 900 * r(), 0.8, (t) => expo(t, 0.014)), 0, 0.7]]), a, (0.9 - 0.45 * (a / 1.4)) * (0.6 + 0.4 * r())); } ajouter(b, coup(190, 0.03, 70), 1.18, 0.7); ajouter(b, clic(1500, 410290, 0.01), 1.18, 0.7); ajouter(b, coup(150, 0.03, 60), 1.4, 0.5); return fondu(b, 0.003, 0.12); };
const couvercle = () => pile(0.9, [[cloche(410, 0.8, METAL, 0.16, { frappe: 0.3, battement: 9 }), 0, 0.8], [coup(160, 0.03, 60), 0, 0.8], [cloche(438, 0.5, METAL, 0.1, { frappe: 0.2, battement: 14 }), 0.14, 0.45], [cloche(425, 0.4, METAL, 0.07, { battement: 18 }), 0.24, 0.3]], 0.001, 0.15);
const rebond = (g: number) => pile(0.3, [[osc(0.24, (t) => 175 + 130 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.05)), 0, 1], [cloche(690 + 20 * g, 0.2, BOIS, 0.025), 0, 0.25], [clic(1500, 410300 + g, 0.005), 0, 0.4]], 0.001, 0.05);
/** LE son du Short : une pantoufle de laine qui traîne sur le pavé. « Frrrot. » Long, doux, avec du grain, puis le talon qui se pose. */
const frot = (k: number) => { const D = [0.36, 0.33, 0.39][k], b = buf(D + 0.16), r = rng(410320 + k); ajouter(b, bande(D, 410330 + k * 4, (t) => 1500 - 700 * (t / D) + 180 * Math.sin(TAU * 9 * t), 0.9, (t) => att(t, 0.05) * Math.min(1, (D - t) / 0.08) * (0.55 + 0.45 * Math.abs(Math.sin(TAU * (13 + k) * t)))), 0, 1); ajouter(b, bande(D, 410331 + k * 4, (t) => 420 - 120 * (t / D), 1.4, (t) => cloc(t, D) * 0.7), 0, 0.8); for (let i = 0; i < 12; i++) ajouter(b, clic(2600 + 1400 * r(), 410350 + 20 * k + i, 0.003), 0.04 + (D - 0.08) * r(), 0.18); ajouter(b, coup(118 + 8 * k, 0.022, 40), D - 0.01, 0.55); return fondu(b, 0.01, 0.06); };
/** « Gloups. » Le ventre du sportif : une grosse bulle qui descend, une petite qui remonte. */
const gloups = () => pile(0.75, [[osc(0.22, (t) => 330 - 1050 * t, (t) => cloc(t, 0.22) ** 0.6 * 0.95), 0, 1], [bande(0.2, 410400, (t) => 520 - 1100 * t, 2.4, (t) => cloc(t, 0.2) * 0.5), 0, 1], [osc(0.17, (t) => 120 + 1500 * t, (t) => cloc(t, 0.17) ** 0.7 * 0.95), 0.2, 1], [coup(80, 0.05, 40), 0.03, 0.7], [bulleB(420, 1700, 0.08), 0.4, 0.5]], 0.004, 0.15);

// ------------------------------------------------------------------ La nuit, chez Léo
const porte = () => pile(1.75, [[clic(1400, 410420, 0.01), 0, 0.7], [coup(170, 0.02, 60), 0, 0.5], [grince(1.25, 190, 330, 410421), 0.12, 0.8], [coup(95, 0.06, 40), 1.4, 0.7], [clic(900, 410423, 0.012), 1.4, 0.4]], 0.001, 0.15);
const frigo = () => pile(0.95, [[bande(0.12, 410430, (t) => 700 + 6000 * t, 1, (t) => cloc(t, 0.12) * 0.9), 0, 1], [coup(105, 0.05, 90), 0.05, 0.9], [porcelaine(1900, 410432, 0.05), 0.14, 0.35], [porcelaine(2300, 410435, 0.04), 0.22, 0.25], [bande(0.6, 410438, () => 3600, 0.8, (t) => cloc(t, 0.6) * 0.14), 0.1, 1]], 0.001, 0.15);
const nappeS = () => pile(0.95, [[bande(0.85, 410440, (t) => 1500 + 900 * Math.sin(TAU * 1.3 * t), 0.8, (t) => cloc(t, 0.85) * (0.35 + 0.3 * Math.abs(Math.sin(TAU * 8 * t)))), 0, 1], [bande(0.85, 410441, () => 480, 1, (t) => cloc(t, 0.85) * 0.3), 0, 1]], 0.03, 0.15);
const coussin = () => pile(0.42, [[bande(0.3, 410450, (t) => 900 * expo(t, 0.1) + 240, 0.8, (t) => att(t, 0.006) * expo(t, 0.08)), 0, 1.1], [coup(120, 0.05, 30), 0, 0.7]], 0.001, 0.08);
/** Le chat, posé là comme un bouchon : un « mrrrou » vexé, sans aucun mot. */
const ronron = () => { const D = 0.55, b = osc(D, (t) => 420 + 210 * Math.sin(Math.PI * (t / D)) - 60 * (t / D), (t) => cloc(t, D) ** 0.7 * (t < 0.2 ? 0.45 + 0.55 * Math.abs(Math.sin(TAU * 24 * t)) : 1) * 0.6, (ph) => 0.55 * Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.15 * scie(ph)); passeBas(b, (t) => 1100 + 2600 * cloc(t, D)); return fondu(b, 0.01, 0.08); };
/** Le ventre de Léo : grondement mouillé, un peu plus fort à chaque fois. */
const grogne = (k: number, D: number, f0: number) => { const b = buf(D + 0.1), r = rng(410470 + k); ajouter(b, osc(D, (t) => f0 + 26 * Math.sin(TAU * 1.9 * t) - 18 * (t / D) + 14 * Math.sin(TAU * 5.3 * t), (t) => cloc(t, D) ** 0.6 * (0.35 + 0.65 * Math.abs(Math.sin(TAU * (12 + 3 * Math.sin(3 * t)) * t))) * 0.8, (ph) => 0.5 * scie(ph) + 0.6 * Math.sin(ph)), 0, 0.8); passeBas(b, (t) => 420 + 700 * cloc(t, D)); ajouter(b, bande(D, 410480 + k, (t) => 240 + 160 * Math.sin(TAU * 2.3 * t), 2.6, (t) => cloc(t, D) * 0.6), 0, 1); for (let i = 0; i < 2 + 2 * k; i++) ajouter(b, bulleB(170 + 260 * r(), 900 + 900 * r(), 0.09), 0.08 + (D - 0.2) * r(), 0.4); return fondu(b, 0.02, 0.1); };
const plats = () => { const b = assiettes(9, 0.42, 410520); ajouter(b, bande(0.4, 410560, (t) => 900 + 3500 * t, 0.9, (t) => cloc(t, 0.4) * 0.5), 0, 0.7); return b; };

// ------------------------------------------------------------------ La table à deux assiettes
/** Une cuillère tombe : un seul « cling », clair, trois petits rebonds, et le silence qui revient. */
const cuillere = () => { const b = buf(1.7); [[0, 1, 0.34], [0.2, 0.42, 0.18], [0.32, 0.24, 0.12], [0.4, 0.14, 0.08]].forEach(([a, g, tau], i) => { ajouter(b, cloche(2380 + 60 * i, 1.2, METAL, tau, { frappe: 0.25, brillance: 9000 }), a, g); ajouter(b, clic(2600, 410600 + i, 0.004), a, g * 0.6); ajouter(b, coup(300, 0.01, 60), a, g * 0.35); }); return fondu(salleR(b, 0.16, 0.8, 0.4), 0.001, 0.3); };
const brille = () => pile(1.6, [[cloche(mf(84), 1.4, PARTIELS_CHAUDE, 0.4, { brillance: 6000 }), 0, 0.5], [cloche(mf(88), 1.2, PARTIELS_CHAUDE, 0.35), 0.22, 0.32]], 0.02, 0.4);
const louche = () => { const b = buf(1.35), r = rng(410620); ajouter(b, porcelaine(1500, 410621, 0.06), 0, 0.3); ajouter(b, osc(0.95, (t) => 330 + 260 * (t / 0.95) + 70 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.95) * 0.35 * (0.6 + 0.4 * Math.sin(TAU * 17 * t))), 0.12, 1); ajouter(b, bande(0.95, 410622, (t) => 650 + 700 * (t / 0.95), 1.2, (t) => cloc(t, 0.95) * 0.55), 0.12, 1); for (let k = 0; k < 16; k++) ajouter(b, bulleB(300 + 500 * r(), 1200, 0.07), 0.16 + 0.85 * r(), 0.25); ajouter(b, porcelaine(1750, 410640, 0.05), 1.12, 0.35); return fondu(b, 0.004, 0.12); };
/** Des pieds qui touchent le sol, tout doux, l'un après l'autre. */
const touche = () => { const b = buf(0.9); [0, 0.18, 0.3, 0.52].forEach((a, i) => { ajouter(b, coup(100 + 12 * i, 0.035, 40), a, 0.7 - 0.1 * i); ajouter(b, bande(0.08, 410650 + i, () => 700, 0.8, (t) => expo(t, 0.02)), a, 0.4); }); return fondu(b, 0.002, 0.1); };

// ------------------------------------------------------------------ Le dimanche
const rireV = (f: number, n: number, voy: string) => { const b = buf(0.17 * n + 0.3); for (let k = 0; k < n; k++) ajouter(b, chant((t) => f * (1.12 - 0.035 * k) * (1 - 0.5 * t), 0.13, voy, { vib: 0, souffle: 0.4, amp: (t) => cloc(t, 0.13) }), k * 0.165, 1 - 0.09 * k); return b; };
const rires = () => { const b = buf(2.1); ajouter(b, rireV(210, 6, "ah"), 0, 0.7); ajouter(b, rireV(330, 5, "ah"), 0.14, 0.55); ajouter(b, rireV(150, 5, "oh"), 0.3, 0.6); ajouter(b, rireV(420, 4, "ii"), 0.62, 0.4); ajouter(b, rireV(260, 5, "ah"), 0.85, 0.45); return fondu(salleR(b, 0.12, 0.7, 0.2), 0.01, 0.25); };
const couverts = () => { const b = buf(1.5), r = rng(410700); for (let k = 0; k < 13; k++) ajouter(b, k % 3 ? cloche(1900 + 1300 * r(), 0.25, METAL, 0.035, { frappe: 0.2 }) : porcelaine(1300 + 700 * r(), 410701 + k, 0.04), 1.3 * r(), 0.25 + 0.35 * r()); return fondu(b, 0.002, 0.12); };
/** Toutes les fourchettes s'arrêtent d'un coup : un « ting » et plus rien. */
const fige = () => pile(0.7, [[clic(1900, 410720, 0.008), 0, 0.9], [cloche(2100, 0.5, METAL, 0.12, { frappe: 0.3 }), 0.01, 0.6], [coup(130, 0.05, 80), 0, 0.7], [pizz(43, 0.4, 1), 0.02, 0.8]], 0.001, 0.15);
const chaise = (g: number, f: number) => pile(0.6, [[bande(0.24, g, (t) => f + 900 * t, 2.6, (t) => cloc(t, 0.24) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 26 * t)))), 0, 1.1], [coup(170, 0.03, 80), 0.26, 0.9], [cloche(330, 0.3, BOIS, 0.05, { frappe: 0.3 }), 0.26, 0.6], [coup(150, 0.02, 60), 0.38, 0.4]], 0.004, 0.1);
/** La fuite générale : chaises renversées, pas, fenêtre, vaisselle, porte qui claque. */
const fuite = () => { const b = buf(1.75); ajouter(b, course(), 0, 0.9); ajouter(b, chaise(410740, 620), 0.02, 0.8); ajouter(b, chaise(410745, 780), 0.2, 0.7); ajouter(b, chaise(410750, 540), 0.42, 0.6); ajouter(b, assiettes(5, 0.5, 410760), 0.1, 0.45); ajouter(b, porte().subarray(0, Math.round(0.4 * SR)) as Float32Array, 0.55, 0.4); ajouter(b, coup(110, 0.07, 120), 1.02, 1); ajouter(b, clic(1300, 410790, 0.014), 1.02, 0.8); return fondu(b, 0.002, 0.12); };

// ------------------------------------------------------------------ Boucles de 8 s
const oiseaux = (dst: Float32Array, g: number, n: number, gain: number) => { const r = rng(g); for (let k = 0; k < n; k++) { const a = 8 * r(), f = 2600 + 1700 * r(), m = 2 + Math.floor(3 * r()); for (let i = 0; i < m; i++) dansBoucle(dst, osc(0.09, (t) => f + (i % 2 ? -5200 : 6200) * t, (t) => cloc(t, 0.09) * 0.5), a + i * 0.12, gain * (0.5 + 0.5 * r())); } };
const rueB = () => { const b = vent(8, 410801, 420); for (let i = 0; i < b.length; i++) b[i] *= 0.5; oiseaux(b, 410802, 9, 0.16); return b; };
const cielB = () => { const b = vent(8, 410811, 760); oiseaux(b, 410812, 5, 0.09); const r = rng(410813); for (let k = 0; k < 5; k++) dansBoucle(b, grince(0.35, 260 + 90 * r(), 240, 410814 + k), 8 * r(), 0.1); return b; };
const nuitB = () => { const n = Math.round(8 * SR), b = buf(8); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = 0.16 * Math.sin(TAU * 50 * t) + 0.07 * Math.sin(TAU * 100 * t) * (1 + 0.3 * Math.sin(TAU * 0.25 * t)); } const v = vent(8, 410821, 300); for (let i = 0; i < n; i++) b[i] += 0.18 * v[i]; const r = rng(410822); for (let k = 0; k < 15; k++) { const a = 0.2 + k * 0.52 + 0.1 * r(); for (let i = 0; i < 3; i++) dansBoucle(b, osc(0.032, () => 4300, (t) => cloc(t, 0.032) * 0.5), a + i * 0.045, 0.07); } for (let k = 0; k < 8; k++) dansBoucle(b, pile(0.1, [[clic(1700, 410840 + k, 0.004), 0, 1], [coup(700, 0.006, 60), 0, 0.5]]), k + 0.5, 0.13); return b; };
const dimancheB = () => { const b = murmure(8, 410861, 9); for (let i = 0; i < b.length; i++) b[i] *= 0.55; const r = rng(410862); for (let k = 0; k < 17; k++) dansBoucle(b, k % 2 ? cloche(1900 + 1200 * r(), 0.2, METAL, 0.03) : porcelaine(1300 + 700 * r(), 410863 + k, 0.03), 8 * r(), 0.1 + 0.08 * r()); oiseaux(b, 410890, 3, 0.05); return b; };

export function genererTasMange(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("rue", rueB()); w("ciel", cielB()); w("nuit", nuitB()); w("dimanche", dimancheB());
  for (let k = 0; k < 5; k++) w(`gong-${k + 1}`, gong(k));
  w("assiettes", assiettes(14, 0.55, 410040)); w("assiettes-2", assiettes(8, 0.3, 410080)); w("gonfle", gonfle()); w("gonfle-vite", gonfleVite()); w("pop", pop()); w("envol", envol());
  w("lettres", lettres()); w("auvent", auvent()); w("arrosoir", arrosoir()); w("cordes", cordes()); w("course", course()); w("couvercle", couvercle()); w("rebond", rebond(1)); for (let k = 0; k < 3; k++) w(`frot-${k + 1}`, frot(k)); w("gloups", gloups());
  w("porte", porte()); w("frigo", frigo()); w("nappe", nappeS()); w("coussin", coussin()); w("ronron", ronron()); [0.42, 0.44, 0.46, 0.5].forEach((D, k) => w(`grogne-${k + 1}`, grogne(k, D, 104 - 4 * k))); w("grrr", grogne(5, 1.05, 82)); w("plats", plats());
  w("cuillere", cuillere()); w("brille", brille()); w("louche", louche()); w("touche", touche());
  w("rires", rires()); w("couverts", couverts()); w("fige", fige()); w("chaise-1", chaise(410740, 620)); w("chaise-2", chaise(410745, 780)); w("fuite", fuite());
}
