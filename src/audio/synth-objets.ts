/**
 * Bruitages du Short « Les objets ont la rage » (humour-objets, monde objets) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   frigo : ouvre, claque, grince, glacons, tape-pied, clayette, craie, tremble, filet, ferme-doux ; cuisine : cuillere, hoquet, choc, citron ;
 *   ville : chuchote, metal, fige, pas-1/2, chausson-1/2 ; couloir : yeux, scotch ; canapé : affaisse, ressort, miettes, pouf ; bains : balance, goutte, etire, sifflote, slurp, capuche, sanglot ;
 *   concert : projos, public, larsen ; brosse : poils, vexee, fond ; réveil : sonnerie, ecrase, las, tictac ; réunion : porte, regards, clic, chaise, suspens, bouilloire, coeur, tapote ;
 *   dégivrage : montee, craque, cascade, grele, pois, parapluie, renifle ; yaourt : opercule, cuiller-tinte ; sting, question. Boucles (8 s) : nuit, ville, maison, eau.
 * Générés par `npx tsx scripts/gen-sfx-objets.ts` dans video/public/sfx/objets/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
/** Assemble des couches [son, instant, gain] dans une durée. */
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));

// ------------------------------------------------------------------ Le frigo
/** Bouteilles qui s'entrechoquent dans la porte. */
const bouteilles = (g: number, n: number, d: number) => { const r = rng(g), b = buf(d + 0.4); for (let k = 0; k < n; k++) ajouter(b, cloche(1500 + 1700 * r(), 0.3, VERRE, 0.05, { frappe: 0.3, brillance: 9000 }), d * r() ** 1.4, 0.28 * (0.5 + 0.5 * r())); return b; };
/** Le joint se décolle, l'air froid sort. */
const ouvre = () => pile(0.9, [[osc(0.09, (t) => 240 - 1200 * t, (t) => cloc(t, 0.09), scie), 0, 0.4], [bande(0.75, 300100, (t) => 2600 - 1500 * t, 0.8, (t) => att(t, 0.02) * expo(t, 0.22) * 0.8), 0.06, 1], [bouteilles(300101, 7, 0.3), 0.12, 0.7]], 0.002, 0.15);
const claque = () => pile(0.95, [[coup(72, 0.075, 90), 0, 1], [bande(0.16, 300110, () => 900, 0.7, (t) => expo(t, 0.028)), 0, 0.9], [bouteilles(300111, 12, 0.34), 0.03, 0.9]], 0.001, 0.15);
const grince = (g: number, f: number) => pile(0.42, [[filtreBande(osc(0.32, (t) => f + 90 * Math.sin(11 * t) + 160 * t, (t) => cloc(t, 0.32) * 0.5, cran(4)), f * 5.2, 3), 0, 1], [bande(0.3, g, () => 1900, 2, (t) => cloc(t, 0.3) * 0.12), 0, 1]], 0.004, 0.06);
const glacons = (g: number, n: number, d: number) => { const r = rng(g), b = buf(d + 0.3); for (let k = 0; k < n; k++) { const f = 1900 + 2600 * r(); ajouter(b, cloche(f, 0.16, VERRE, 0.022, { frappe: 0.6, brillance: 12000 }), d * (k / n) + 0.03 * r(), 0.5 * (0.4 + 0.6 * r())); } return fondu(salle(b, 0.12, 0.74, 0.15), 0.001, 0.08); };
const tapePied = () => pile(0.2, [[cloche(410, 0.12, METAL, 0.02, { frappe: 0.6 }), 0, 0.5], [coup(130, 0.02, 80), 0, 0.8]], 0.001, 0.04);
const clayette = () => pile(0.55, [[cloche(1240, 0.45, METAL, 0.08, { frappe: 0.5, brillance: 9000 }), 0, 0.5], [cloche(1710, 0.4, METAL, 0.06, { frappe: 0.4 }), 0.05, 0.35], [cloche(980, 0.3, METAL, 0.05), 0.11, 0.25]], 0.001, 0.12);
/** Un trait de craie : le crissement file, puis la craie se pose. */
const craie = () => pile(0.42, [[filtreBande(osc(0.2, (t) => 1500 + 900 * t + 60 * Math.sin(TAU * 63 * t), (t) => cloc(t, 0.2) * 0.35, scie), 3100, 5), 0, 0.8], [bande(0.22, 300140, () => 4200, 1.2, (t) => cloc(t, 0.22) ** 0.6 * 0.7), 0, 1], [clic(3000, 300141), 0.23, 0.9], [coup(260, 0.014), 0.23, 0.6]], 0.002, 0.05);
const tremble = () => { const b = buf(0.95); for (let k = 0; k < 24; k++) { ajouter(b, coup(96 + 18 * (k % 3), 0.013, 50), k * 0.037, 0.25 + 0.03 * k); ajouter(b, cloche(1300 + 170 * (k % 5), 0.06, VERRE, 0.02), k * 0.037 + 0.012, 0.05 + 0.012 * k); } return fondu(b, 0.01, 0.05); };
const goutteB = (f: number) => osc(0.14, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));
const goutte = () => pile(0.55, [[salle(goutteB(720), 0.35, 0.82, 0.35), 0, 1], [salle(goutteB(1000), 0.3, 0.8, 0.2), 0.1, 0.35]], 0.001, 0.15);
const filet = () => { const r = rng(300160), b = buf(1.3); for (let k = 0; k < 26; k++) ajouter(b, goutteB(650 + 900 * r()), 1.05 * r(), 0.3 * (0.4 + 0.6 * r())); ajouter(b, bande(1.2, 300161, () => 2300, 0.8, (t) => cloc(t, 1.2) * 0.12), 0); return fondu(b, 0.02, 0.2); };
const fermeDoux = () => pile(0.8, [[grince(300170, 210), 0, 0.6], [coup(88, 0.05, 40), 0.36, 0.9], [bande(0.12, 300171, () => 700, 0.7, (t) => expo(t, 0.03) * 0.6), 0.36, 1], [bouteilles(300172, 4, 0.14), 0.39, 0.5]], 0.004, 0.15);

// ------------------------------------------------------------------ Cuisine
const cuillere = () => { const b = buf(1.0); [[0, 1], [0.2, 0.55], [0.33, 0.35], [0.41, 0.2], [0.46, 0.12]].forEach(([a, v], k) => { ajouter(b, cloche(2350 + 130 * k, 0.5, METAL, 0.09, { frappe: 0.7, brillance: 11000 }), a, 0.6 * v); ajouter(b, clic(3600, 300200 + k), a, 0.5 * v); }); return fondu(salle(b, 0.18, 0.78, 0.2), 0.0008, 0.15); };
const hoquet = () => pile(0.36, [[bande(0.24, 300210, (t) => 1100 + 2600 * (t / 0.24), 1.2, (t) => (t / 0.24) ** 0.6 * Math.min(1, (0.24 - t) / 0.03) * 0.8), 0, 1]], 0.004, 0.05);
/** Coup de théâtre de dessin animé : deux pizzicati graves et un souffle. */
const choc = () => pile(0.7, [[pizz(45, 0.5, 1), 0, 0.8], [pizz(46, 0.5, 1), 0.01, 0.6], [pizz(57, 0.5, 1), 0.02, 0.4], [coup(66, 0.09, 70), 0, 0.8], [bande(0.2, 300220, () => 1500, 0.8, (t) => expo(t, 0.03) * 0.5), 0, 1]], 0.001, 0.15);
const citron = () => pile(0.5, [[osc(0.24, (t) => 520 + 900 * (t / 0.24) + 40 * Math.sin(TAU * 31 * t), (t) => cloc(t, 0.24) * 0.6, (ph) => Math.sin(ph) + 0.3 * Math.sin(3 * ph)), 0, 0.8], [coup(210, 0.02), 0.25, 0.8], [clic(1800, 300230), 0.25, 0.6]], 0.003, 0.08);

// ------------------------------------------------------------------ La ville, le couloir
/** Des objets qui cancanent : petits formants pressés, jamais un mot. */
function chuchote() { const r = rng(300300), b = buf(1.1); for (let v = 0; v < 3; v++) { let a = 0.05 * v; while (a < 0.85) { const d = 0.05 + 0.06 * r(), F = [620, 900, 1350, 1900][Math.floor(4 * r())] * (0.85 + 0.15 * v); ajouter(b, bande(d, 300301 + Math.round(a * 1000) + v, () => F, 5, (t) => cloc(t, d) * (0.5 + 0.4 * r())), a, 0.7); a += d + 0.02 + 0.05 * r(); } } return fondu(salle(b, 0.12, 0.75, 0.15), 0.01, 0.12); }
const metal = () => pile(0.7, [[filtreBande(osc(0.5, (t) => 130 + 60 * (t / 0.5) + 9 * Math.sin(23 * t), (t) => cloc(t, 0.5) * 0.5, cran(4)), 1300, 3), 0, 1], [cloche(520, 0.4, METAL, 0.09), 0.05, 0.2]], 0.01, 0.12);
const fige = () => pile(0.36, [[cloche(mf(88), 0.3, JOUET, 0.05, { frappe: 0.4 }), 0, 0.6], [clic(2600, 300330), 0, 0.7], [coup(180, 0.016), 0, 0.5]], 0.0008, 0.08);
const pas = (f: number, g: number) => pile(0.24, [[coup(f, 0.026, 60), 0, 0.8], [bande(0.06, g, () => 1200, 1.1, (t) => expo(t, 0.01) * 0.6), 0, 1]], 0.0012, 0.05);
const chausson = (f: number, g: number) => pile(0.24, [[coup(f, 0.03, 30), 0, 0.7], [bande(0.1, g, () => 520, 0.8, (t) => cloc(t, 0.1) * 0.5), 0, 1]], 0.003, 0.05);
/** Des paires d'yeux qui pivotent toutes en même temps. */
const yeuxS = () => { const b = buf(0.55), r = rng(300350); for (let k = 0; k < 9; k++) ajouter(b, osc(0.05, (t) => 900 + 420 * (k % 4) + 2400 * t, (t) => cloc(t, 0.05) * 0.5), 0.22 * r(), 0.6); ajouter(b, clic(2200, 300351), 0.25, 0.4); return fondu(salle(b, 0.2, 0.78, 0.2), 0.001, 0.1); };
const scotch = () => pile(0.4, [[bande(0.24, 300360, (t) => 1500 + 3200 * (t / 0.24), 1.1, (t) => (t / 0.24) ** 0.7 * Math.min(1, (0.24 - t) / 0.01) * (0.7 + 0.3 * Math.sin(TAU * 90 * t))), 0, 0.9], [clic(1500, 300361), 0.27, 0.8]], 0.002, 0.05);

// ------------------------------------------------------------------ Le canapé
const affaisse = () => pile(0.95, [[bande(0.75, 300400, (t) => 620 - 330 * (t / 0.75), 0.7, (t) => att(t, 0.03) * expo(t, 0.26) * 0.8), 0, 1], [filtreBande(osc(0.5, (t) => 150 - 60 * t + 14 * Math.sin(19 * t), (t) => cloc(t, 0.5) * 0.35, cran(3)), 800, 2.4), 0.06, 1], [coup(80, 0.05, 30), 0, 0.6]], 0.006, 0.2);
/** Le ressort : une lame qui vibre et se calme. */
const ressort = () => pile(1.15, [[osc(1.0, (t) => 165 + 260 * expo(t, 0.14) + (70 * expo(t, 0.3) + 12) * Math.sin(TAU * 14 * t), (t) => att(t, 0.002) * expo(t, 0.26), (ph) => Math.sin(ph) + 0.45 * Math.sin(2.02 * ph) + 0.25 * Math.sin(5.1 * ph)), 0.01, 0.8], [cloche(640, 0.5, METAL, 0.1, { frappe: 0.8 }), 0, 0.4], [clic(2400, 300410), 0, 0.8]], 0.001, 0.2);
const miettes = () => { const r = rng(300420), b = buf(0.8); for (let k = 0; k < 34; k++) ajouter(b, clic(1700 + 2800 * r(), 300421 + k, 0.003), 0.62 * r() ** 1.3, 0.55 * (0.3 + 0.7 * r())); return fondu(b, 0.002, 0.1); };
const pouf = () => pile(0.8, [[bande(0.45, 300430, (t) => 380 + 1100 * (t / 0.45), 0.7, (t) => cloc(t, 0.45) ** 0.6 * 0.8), 0, 1], [coup(105, 0.07, 80), 0.12, 0.9], [osc(0.3, (t) => 240 + 130 * Math.sin(TAU * 8 * t), (t) => expo(t, 0.08) * 0.35), 0.14, 1]], 0.003, 0.15);

// ------------------------------------------------------------------ Les bains
const balance = () => pile(0.75, [[filtreBande(osc(0.5, (t) => 300 + 120 * Math.sin(TAU * 1.3 * t), (t) => cloc(t, 0.5) * 0.4, cran(5)), 1900, 4), 0, 0.9], [cloche(860, 0.3, METAL, 0.04), 0.5, 0.15]], 0.01, 0.12);
/** Laine qui s'étire comme un élastique. */
const etire = () => pile(0.62, [[osc(0.46, (t) => 180 + 620 * (t / 0.46) ** 1.6 + 16 * Math.sin(TAU * 38 * t), (t) => cloc(t, 0.46) ** 0.6 * 0.5, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * scie(ph)), 0, 0.8], [bande(0.46, 300510, (t) => 900 + 1900 * (t / 0.46), 1.4, (t) => cloc(t, 0.46) * 0.4), 0, 1]], 0.006, 0.08);
/** La machine sifflote, l'air de rien : quatre notes ORIGINALES. */
const sifflote = () => { const b = buf(1.15); ([[0, 79, 0.2], [0.24, 82, 0.16], [0.43, 78, 0.16], [0.64, 81, 0.36]] as Array<[number, number, number]>).forEach(([a, m, d], k) => { ajouter(b, osc(d, (t) => mf(m) * (1 + 0.012 * Math.sin(TAU * 6 * t)) * (1 - 0.05 * expo(t, 0.02)), (t) => cloc(t, d) ** 0.5 * 0.6), a); ajouter(b, bande(d, 300520 + k, () => mf(m), 9, (t) => cloc(t, d) * 0.35), a); }); return fondu(salle(b, 0.3, 0.82, 0.3), 0.004, 0.15); };
const slurp = () => pile(0.55, [[osc(0.32, (t) => 230 + 800 * (t / 0.32) ** 2 + 50 * Math.sin(TAU * 27 * t), (t) => cloc(t, 0.32) ** 0.6 * 0.6, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0, 0.8], [bande(0.3, 300530, (t) => 700 + 2600 * (t / 0.3), 2, (t) => cloc(t, 0.3) * 0.6), 0, 1], [coup(190, 0.03, 160), 0.33, 1]], 0.004, 0.08);
const capuche = () => pile(0.5, [[bande(0.36, 300540, (t) => 1500 - 700 * (t / 0.36), 0.8, (t) => cloc(t, 0.36) ** 1.3 * 0.7), 0, 1], [bande(0.2, 300541, () => 2600, 1.2, (t) => cloc(t, 0.2) * 0.25), 0.06, 1]], 0.006, 0.08);
/** Petit sanglot de laine : trois couinements qui descendent. */
const sanglot = () => { const b = buf(0.95); for (let k = 0; k < 3; k++) { const f = 720 - 90 * k; ajouter(b, filtreBande(osc(0.2, (t) => f * (1 + 0.13 * Math.sin((Math.PI * t) / 0.2)) + 18 * Math.sin(TAU * 24 * t), (t) => cloc(t, 0.2) * 0.6, scie), 1500 - 150 * k, 3), 0.27 * k, 1); } return fondu(salle(b, 0.15, 0.76, 0.15), 0.004, 0.1); };

// ------------------------------------------------------------------ Le concert, la brosse
const projos = () => pile(0.75, [[coup(58, 0.1, 60), 0, 1], [clic(2100, 300600), 0, 0.8], [coup(58, 0.1, 60), 0.18, 0.7], [clic(2300, 300601), 0.18, 0.6], [osc(0.5, () => 120, (t) => cloc(t, 0.5) * 0.12, scie), 0.1, 1]], 0.001, 0.15);
const publicS = () => { const b = buf(1.2), r = rng(300610); for (let k = 0; k < 60; k++) ajouter(b, bande(0.05, 300611 + k, () => 1000 + 1500 * r(), 1.2, (t) => expo(t, 0.008)), 0.95 * r(), 0.35 * (0.4 + 0.6 * r())); ajouter(b, bande(1.1, 300690, (t) => 1000 + 300 * Math.sin(3 * t), 0.8, (t) => cloc(t, 1.1) * 0.3), 0); return fondu(salle(b, 0.35, 0.84, 0.3), 0.02, 0.25); };
const larsen = () => pile(0.55, [[osc(0.42, (t) => 1650 + 500 * Math.min(1, t / 0.12), (t) => att(t, 0.05) * Math.min(1, (0.42 - t) / 0.02) * 0.4, (ph) => Math.sin(ph) + 0.12 * Math.sin(3 * ph)), 0, 0.9], [clic(1200, 300700), 0.43, 0.9], [coup(140, 0.02), 0.43, 0.7]], 0.01, 0.06);
const poils = () => { const b = buf(0.4); for (let k = 0; k < 16; k++) ajouter(b, cloche(900 + 95 * k, 0.05, BOIS, 0.008, { frappe: 0.6 }), k * 0.017, 0.35); return fondu(b, 0.001, 0.05); };
const vexee = () => pile(0.55, [[osc(0.16, (t) => 640 + 500 * (t / 0.16), (t) => cloc(t, 0.16) * 0.45, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph)), 0, 0.9], [poils(), 0.12, 0.7], [coup(240, 0.018), 0.34, 0.6]], 0.003, 0.08);
const fond = () => { const b = buf(1.2); [84, 88, 91, 96].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, JOUET, 0.2, { frappe: 0.08, brillance: 9000 }), k * 0.09, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.3); };

// ------------------------------------------------------------------ Le réveil
const sonnerie = () => { const b = buf(1.15); for (let k = 0; k < 26; k++) { const a = k * 0.04; ajouter(b, cloche(k % 2 ? 2480 : 2090, 0.22, METAL, 0.06, { frappe: 0.8, brillance: 12000 }), a, 0.42); ajouter(b, clic(3200, 300800 + k, 0.003), a, 0.3); } return fondu(b, 0.001, 0.1); };
const ecrase = () => pile(0.85, [[coup(92, 0.06, 110), 0, 1], [bande(0.12, 300830, () => 1300, 0.9, (t) => expo(t, 0.02)), 0, 0.9], [cloche(2090, 0.6, METAL, 0.1, { frappe: 0.6 }), 0.01, 0.3], [osc(0.3, (t) => 620 - 1000 * t, (t) => cloc(t, 0.3) * 0.25), 0.1, 0.8], [ressort().subarray(0, Math.round(0.5 * SR)), 0.14, 0.22]], 0.001, 0.15);
const las = () => pile(1.0, [[osc(0.75, (t) => 520 - 330 * (t / 0.75) + 12 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.75) ** 0.8 * 0.4, (ph) => Math.sin(ph) + 0.25 * Math.sin(2 * ph)), 0, 0.9], [bande(0.8, 300840, (t) => 900 - 400 * t, 0.8, (t) => cloc(t, 0.8) * 0.3), 0, 1]], 0.02, 0.15);
const tictac = () => { const b = buf(1.0); [0, 0.25, 0.5, 0.75].forEach((a, k) => { ajouter(b, clic(k % 2 ? 2300 : 3000, 300850 + k, 0.004), a, 0.9); ajouter(b, cloche(k % 2 ? 980 : 1250, 0.05, BOIS, 0.008), a, 0.5); }); return fondu(b, 0.001, 0.03); };

// ------------------------------------------------------------------ La réunion
const porteS = () => pile(1.2, [[filtreBande(osc(0.95, (t) => 95 + 85 * (t / 0.95) + 20 * Math.sin(9 * t), (t) => cloc(t, 0.95) ** 0.7 * 0.5, cran(5)), 1000, 3), 0.05, 1], [clic(1700, 300900), 0, 0.8], [coup(150, 0.02), 0, 0.6]], 0.002, 0.15);
/** Huit têtes qui se tournent d'un coup. */
const regards = () => pile(0.85, [[bande(0.34, 300910, (t) => 500 + 1500 * (t / 0.34), 0.9, (t) => cloc(t, 0.34) ** 1.4 * 0.6), 0, 1], [yeuxS(), 0.12, 0.8], [choc(), 0.3, 0.8]], 0.004, 0.12);
const clicS = () => pile(0.36, [[clic(2700, 300920), 0, 1], [coup(320, 0.012), 0, 0.7], [osc(0.3, () => 100, (t) => cloc(t, 0.3) * 0.12, scie), 0.02, 1]], 0.0006, 0.08);
const chaise = () => pile(0.5, [[filtreBande(osc(0.3, (t) => 130 + 30 * Math.sin(21 * t) + 60 * t, (t) => cloc(t, 0.3) * 0.5, cran(3)), 700, 2.2), 0, 1], [coup(140, 0.025), 0.3, 0.7]], 0.004, 0.08);
/** Figée en l'air : une corde qui tremble. */
const suspens = () => { const b = osc(0.95, (t) => mf(76) + 9 * Math.sin(TAU * 11 * t), (t) => att(t, 0.04) * Math.min(1, (0.95 - t) / 0.05) * (0.6 + 0.4 * Math.sin(TAU * 11 * t)) * 0.4, scie); return fondu(salle(filtreBande(b, 1900, 1.4), 0.2, 0.8, 0.2), 0.02, 0.12); };
const bouilloire = () => pile(1.1, [[osc(0.95, (t) => 1500 + 900 * Math.min(1, t / 0.6) + 30 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.95) ** 0.7 * 0.3), 0, 0.8], [bande(1.0, 300940, (t) => 2600 + 1200 * t, 1.1, (t) => cloc(t, 1.0) * 0.5), 0, 1]], 0.03, 0.15);
const coeur = () => { const b = buf(1.1); [76, 83, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.06 }), k * 0.1, 0.4)); return fondu(salle(b, 0.28, 0.84, 0.35), 0.003, 0.3); };
const tapote = () => { const b = buf(0.6); [0, 0.2, 0.36].forEach((a, k) => { ajouter(b, coup(120, 0.03, 30), a, 0.8 - 0.15 * k); ajouter(b, bande(0.08, 300950 + k, () => 700, 0.8, (t) => expo(t, 0.018) * 0.5), a); }); return fondu(b, 0.002, 0.08); };

// ------------------------------------------------------------------ LE DÉGIVRAGE
const montee = () => { const d = 1.15, b = buf(d); ajouter(b, riser(d), 0, 0.5); for (let k = 0; k < 15; k++) ajouter(b, goutteB(600 + 70 * k), 1.0 * (1 - (1 - k / 15) ** 1.7), 0.2 + 0.02 * k); ajouter(b, osc(d, (t) => 62 + 55 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); return fondu(b, 0.03, 0.03); };
/** Ça lâche : la glace se fend, la porte saute, la vague part. */
const craque = () => { const b = buf(1.7), r = rng(301000); ajouter(b, coup(46, 0.24, 90), 0, 1); ajouter(b, bande(0.3, 301001, () => 1700, 0.7, (t) => expo(t, 0.045)), 0, 0.9); for (let k = 0; k < 14; k++) ajouter(b, clic(1800 + 3600 * r(), 301010 + k, 0.004), 0.16 * r(), 0.8); ajouter(b, bouteilles(301030, 14, 0.6), 0.05, 0.6); ajouter(b, bande(1.5, 301031, (t) => 420 + 900 * expo(t, 0.4), 0.6, (t) => att(t, 0.03) * expo(t, 0.5) * 0.7), 0.05); return fondu(salle(b, 0.2, 0.82, 0.3), 0.0008, 0.35); };
const cascade = () => { const d = 2.4, b = buf(d), r = rng(301100); ajouter(b, bande(d, 301101, (t) => 900 + 260 * Math.sin(5 * t), 0.5, (t) => att(t, 0.06) * Math.min(1, (d - t) / 0.7) * 0.6), 0); ajouter(b, bande(d, 301102, () => 3200, 0.6, (t) => att(t, 0.06) * Math.min(1, (d - t) / 0.7) * 0.25), 0); for (let k = 0; k < 44; k++) ajouter(b, goutteB(420 + 900 * r()), 1.9 * r(), 0.22 * r()); return fondu(b, 0.02, 0.3); };
const grele = () => { const r = rng(301200), b = buf(1.8); for (let k = 0; k < 46; k++) ajouter(b, cloche(1700 + 3000 * r(), 0.2, VERRE, 0.03, { frappe: 0.6, brillance: 12000 }), 1.5 * (k / 46) ** 0.8 + 0.05 * r(), 0.34 * (0.4 + 0.6 * r())); return fondu(salle(b, 0.18, 0.8, 0.2), 0.001, 0.2); };
const pois = () => { const r = rng(301300), b = buf(1.4); for (let k = 0; k < 60; k++) ajouter(b, cloche(620 + 700 * r(), 0.05, BOIS, 0.009, { frappe: 0.5 }), 1.2 * r(), 0.4 * (0.3 + 0.7 * r())); return fondu(b, 0.002, 0.12); };
const parapluie = () => pile(0.5, [[bande(0.2, 301400, (t) => 500 + 1900 * (t / 0.2), 0.8, (t) => (t / 0.2) ** 1.2), 0, 0.7], [coup(130, 0.035, 90), 0.19, 1], [bande(0.12, 301401, () => 1500, 0.8, (t) => expo(t, 0.025)), 0.19, 0.8]], 0.004, 0.1);
const renifle = () => pile(0.65, [[bande(0.16, 301410, (t) => 1700 + 2600 * (t / 0.16), 1.6, (t) => cloc(t, 0.16) * 0.5), 0, 1], [bande(0.3, 301411, (t) => 1400 + 3000 * (t / 0.3), 1.6, (t) => cloc(t, 0.3) ** 1.2 * 0.7 * (0.75 + 0.25 * Math.sin(TAU * 40 * t))), 0.22, 1]], 0.005, 0.06);

// ------------------------------------------------------------------ Le yaourt, la fin
/** L'opercule d'aluminium se relève d'un coup. */
const opercule = () => pile(0.5, [[bande(0.1, 301500, (t) => 2600 + 4200 * (t / 0.1), 1, (t) => (t / 0.1) ** 0.6), 0, 0.8], [osc(0.09, (t) => 420 + 900 * expo(t, 0.012), (t) => expo(t, 0.022)), 0.09, 0.9], [cloche(3100, 0.3, METAL, 0.04, { frappe: 0.6 }), 0.1, 0.3], [bande(0.18, 301501, () => 5200, 1.4, (t) => cloc(t, 0.18) * 0.3), 0.14, 1]], 0.002, 0.08);
const tinte = () => pile(0.6, [[cloche(2640, 0.5, METAL, 0.13, { frappe: 0.3, brillance: 10000 }), 0, 0.6]], 0.001, 0.2);
const sting = () => pile(1.0, [[pizz(52, 0.5, 1), 0, 0.7], [pizz(51, 0.5, 1), 0.19, 0.7], [pizz(50, 0.5, 1), 0.38, 0.7], [pizz(45, 0.6, 1), 0.57, 0.9], [coup(70, 0.07), 0.57, 0.6]], 0.001, 0.15);
const question = () => { const b = buf(1.5); [71, 74, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.13, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
/** La cuisine et le salon la nuit : moteur du frigo (50 Hz et ses harmoniques, tous entiers sur 8 s), pendule. */
function nuit() { const v = vent(8, 301600, 260), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + 0.075 * Math.sin(TAU * 50 * t) + 0.05 * Math.sin(TAU * 100 * t) + 0.018 * Math.sin(TAU * 150 * t) * (1 + 0.4 * Math.sin(TAU * 0.5 * t)); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 2200 : 2800, 301610 + k, 0.004), k, 0.11); return out; }
/** La ville le matin : rumeur, moineaux. */
function ville() { const v = vent(8, 301700, 520), m = murmure(8, 301701, 12), out = new Float32Array(v.length), r = rng(301702); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + (m[i] ?? 0) * 0.3; for (let k = 0; k < 9; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.12), a + j * 0.09); } return out; }
function maison() { const v = vent(8, 301800, 340), out = new Float32Array(v.length), r = rng(301801); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 5; k++) dansBoucle(out, salle(goutteB(700 + 300 * r()), 0.4, 0.84, 0.4), 7.8 * r(), 0.1); return out; }
/** Le salon inondé : clapotis et gouttes du plafond. */
function eau() { const v = vent(8, 301900, 700), out = new Float32Array(v.length), r = rng(301901); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.34 + 0.16 * Math.sin(TAU * 0.75 * t)); } for (let k = 0; k < 42; k++) dansBoucle(out, goutteB(420 + 1000 * r()), 7.9 * r(), 0.16 * (0.3 + 0.7 * r())); return passeBas(out, () => 5200); }

export function genererObjets(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("nuit", nuit()); w("ville", ville()); w("maison", maison()); w("eau", eau());
  w("ouvre", ouvre()); w("claque", claque()); w("grince-1", grince(300120, 190)); w("grince-2", grince(300121, 240)); w("grince-3", grince(300122, 165)); w("glacons-1", glacons(300130, 6, 0.24)); w("glacons-2", glacons(300131, 9, 0.4)); w("tape-pied", tapePied()); w("clayette", clayette()); w("craie", craie()); w("tremble", tremble()); w("filet", filet()); w("ferme-doux", fermeDoux());
  w("cuillere", cuillere()); w("hoquet", hoquet()); w("choc", choc()); w("citron", citron());
  w("chuchote", chuchote()); w("metal", metal()); w("fige", fige()); w("pas-1", pas(120, 300340)); w("pas-2", pas(136, 300341)); w("chausson-1", chausson(96, 300342)); w("chausson-2", chausson(108, 300343)); w("yeux", yeuxS()); w("scotch", scotch());
  w("affaisse", affaisse()); w("ressort", ressort()); w("miettes", miettes()); w("pouf", pouf());
  w("balance", balance()); w("goutte", goutte()); w("etire", etire()); w("sifflote", sifflote()); w("slurp", slurp()); w("capuche", capuche()); w("sanglot", sanglot());
  w("projos", projos()); w("public", publicS()); w("larsen", larsen()); w("poils", poils()); w("vexee", vexee()); w("fond", fond());
  w("sonnerie", sonnerie()); w("ecrase", ecrase()); w("las", las()); w("tictac", tictac());
  w("porte", porteS()); w("regards", regards()); w("clic", clicS()); w("chaise", chaise()); w("suspens", suspens()); w("bouilloire", bouilloire()); w("coeur", coeur()); w("tapote", tapote());
  w("montee", montee()); w("craque", craque()); w("cascade", cascade()); w("grele", grele()); w("pois", pois()); w("parapluie", parapluie()); w("renifle", renifle());
  w("opercule", opercule()); w("tinte", tinte()); w("sting", sting()); w("question", question()); void nappe;
}
