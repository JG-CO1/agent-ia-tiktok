/**
 * Bruitages du Short « Les tentes se souviennent » (camping-ombres, monde camping) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   ouverture : claque (la toile, image 0), dresse, lampe, roule-aiguilles, zip, pan, clic ; gestes (LES MÊMES pour Marc, son ombre et Alma) : lunettes, cheveux, pouce, check-vide, check, front, tend, coeur ;
 *   voisins : brosse-1..3, carte-1..3, carte-tombe, danse, oreiller, saut ; camp : pas-1/2, herbe, maillet, assise, bol, cuillere, tabouret, sac, chaussure ; ombres : vient, deborde, vague, plein ; fin : ote, larme, soleil, canard, plouf, question, clin.
 *   Boucles (8 s) : nuit, tente, lac, matin.
 * Générés par `npx tsx scripts/gen-sfx-camping.ts` dans video/public/sfx/camping/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, cloche, PARTIELS_CHAUDE, mf, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.6], [4.7, 0.2, 0.4]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const souffleB = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);

// ------------------------------------------------------------------ L'ouverture
/** Image 0 : la toile claque comme une voile, puis un souffle grave pousse derrière. */
const claque = () => pile(1.2, [[clic(1500, 511001, 0.02), 0, 1], [coup(92, 0.07, 150), 0, 1], [bande(0.18, 511002, (t) => 1500 - 4200 * t, 0.7, (t) => expo(t, 0.05)), 0, 0.9], [bande(0.26, 511003, (t) => 420 + 900 * cloc(t, 0.26), 0.8, (t) => cloc(t, 0.26) ** 1.4 * 0.7), 0.11, 1], [bande(0.34, 511004, (t) => 380 + 600 * cloc(t, 0.34), 0.8, (t) => cloc(t, 0.34) * 0.45), 0.34, 1], [coup(70, 0.05, 60), 0.15, 0.5]], 0.0008, 0.25);
/** L'ombre se redresse : une basse qui monte, ronde, pas méchante. */
const dresse = () => pile(1.0, [[osc(0.85, (t) => 62 + 74 * t * t, (t) => cloc(t, 0.85) * 0.7, (p) => 0.75 * Math.sin(p) + 0.25 * Math.sin(2 * p)), 0, 1], [bande(0.8, 511010, (t) => 240 + 700 * t, 0.9, (t) => cloc(t, 0.8) * 0.35), 0, 1]], 0.01, 0.15);
const lampe = () => pile(0.8, [[cloche(620, 0.2, BOIS, 0.03, { frappe: 0.9 }), 0, 1], [clic(2100, 511020, 0.006), 0, 0.7], [coup(120, 0.03, 60), 0, 0.7], [cloche(700, 0.14, BOIS, 0.022, { frappe: 0.7 }), 0.25, 0.55], [cloche(2900, 0.2, VERRE, 0.04), 0.01, 0.25]], 0.0006, 0.12);
const roule = () => { const b = buf(1.1), r = rng(511030); for (let k = 0; k < 34; k++) ajouter(b, clic(2200 + 2600 * r(), 511031 + k, 0.004), 0.01 + 0.95 * (k / 34) ** 1.3, 0.75 * (1 - k / 38)); ajouter(b, bande(0.95, 511070, (t) => 1500 - 700 * t, 0.9, (t) => cloc(t, 0.95) * 0.25), 0); return fondu(b, 0.002, 0.2); };
/** La fermeture éclair, d'un trait : les dents montent en hauteur. */
const zip = () => { const d = 0.62, b = buf(d + 0.12); let ph = 0; for (let i = 0; i < Math.round(d * SR); i++) { const t = i / SR, f = 70 + 120 * (t / d); ph += f / SR; if (ph >= 1) { ph -= 1; const n = Math.min(b.length - i, 150); for (let j = 0; j < n; j++) b[i + j] += Math.sin((TAU * (1500 + 2400 * (t / d)) * j) / SR) * Math.exp(-j / 42) * 0.7 * att(t, 0.02); } } ajouter(b, bande(d, 511080, (t) => 2200 + 2800 * (t / d), 1.1, (t) => cloc(t, d) ** 0.5 * 0.5), 0); ajouter(b, clic(3200, 511081, 0.005), d - 0.01, 0.8); return fondu(b, 0.002, 0.06); };
const pan = () => pile(0.55, [[bande(0.42, 511090, (t) => 600 + 900 * cloc(t, 0.42), 0.8, (t) => cloc(t, 0.42) * 0.6), 0, 1], [coup(110, 0.03, 40), 0.2, 0.35]], 0.006, 0.1);
const clicB = () => pile(0.3, [[clic(2300, 511100, 0.006), 0, 1], [coup(240, 0.02, 80), 0, 0.6]], 0.0006, 0.08);

// ------------------------------------------------------------------ Les gestes : un son chacun, toujours le même
const lunettes = () => fondu(salle(pile(0.7, [[clic(3600, 512001, 0.003), 0.0, 0.5], [cloche(1568, 0.5, PARTIELS_CHAUDE, 0.12, { frappe: 0.2, brillance: 9000 }), 0.01, 0.5], [osc(0.12, (t) => 700 + 1900 * t, (t) => cloc(t, 0.12) * 0.25), 0, 1]]), 0.22, 0.8, 0.2), 0.001, 0.25);
const cheveux = () => { const b = buf(0.95); for (let k = 0; k < 7; k++) ajouter(b, bande(0.09, 512010 + k, (t) => 2600 + 900 * cloc(t, 0.09), 1.1, (t) => cloc(t, 0.09) * 0.5), 0.02 + 0.125 * k, k % 2 ? 0.6 : 0.9); return fondu(b, 0.004, 0.1); };
const pouce = () => pile(0.4, [[osc(0.09, (t) => 420 + 3200 * t, (t) => cloc(t, 0.09) * 0.8), 0, 1], [pizz(76, 0.3, 1), 0.05, 0.4]], 0.001, 0.1);
const checkVide = () => pile(0.75, [[bande(0.3, 512030, (t) => 700 + 2200 * cloc(t, 0.3), 0.8, (t) => cloc(t, 0.3) ** 1.4 * 0.8), 0, 1], [osc(0.34, (t) => 420 - 560 * t, (t) => cloc(t, 0.34) * 0.35, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p)), 0.27, 1]], 0.004, 0.12);
const check = () => fondu(salle(pile(1.1, [[clic(1450, 512040, 0.014), 0, 1], [bande(0.08, 512041, () => 1000, 0.8, (t) => expo(t, 0.02)), 0, 0.9], [coup(190, 0.02, 80), 0, 0.6], [cloche(mf(81), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.03, 0.35], [cloche(mf(86), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.1 }), 0.12, 0.3]]), 0.24, 0.82, 0.3), 0.0006, 0.35);
const front = () => pile(0.35, [[clic(1000, 512050, 0.012), 0, 0.9], [bande(0.07, 512051, () => 620, 0.8, (t) => expo(t, 0.02)), 0, 1], [coup(150, 0.025, 70), 0, 0.9]], 0.0008, 0.08);
const tend = () => pile(0.5, [[souffleB(0.42, 512060, 700, 1700, 0.5), 0, 1], [bande(0.2, 512061, () => 1300, 0.8, (t) => cloc(t, 0.2) * 0.2), 0.1, 1]], 0.01, 0.1);
const coeur = () => pile(0.8, [[coup(68, 0.05, 40), 0, 1], [coup(62, 0.055, 34), 0.24, 0.75], [bande(0.12, 512070, () => 700, 0.8, (t) => expo(t, 0.04) * 0.3), 0, 1]], 0.002, 0.2);

// ------------------------------------------------------------------ Les voisins
const brosse = (n: number) => { const b = buf(0.32), m = [62, 65, 69][n]; ajouter(b, osc(0.26, (t) => mf(m) * (1 + 0.02 * Math.sin(TAU * 6 * t)), (t) => cloc(t, 0.26) * 0.5, (p) => 0.6 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0); ajouter(b, bande(0.2, 513001 + n, () => 2600, 1, (t) => cloc(t, 0.2) * 0.15), 0.02); return fondu(salle(b, 0.4, 0.8, 0.2), 0.004, 0.15); };
const carte = (n: number) => pile(0.22, [[clic([1900, 2300, 2100][n], 513010 + n, 0.008), 0, 1], [bande(0.1, 513014 + n, (t) => 3600 - 9000 * t, 1, (t) => cloc(t, 0.1) * 0.4), 0, 1], [coup(170, 0.016, 40), 0, 0.5]], 0.0008, 0.06);
const carteTombe = () => { const b = buf(0.7); for (let k = 0; k < 6; k++) ajouter(b, bande(0.05, 513020 + k, () => 2400 + 300 * k, 1.1, (t) => cloc(t, 0.05) * 0.6), 0.05 * k + 0.01, 0.6); ajouter(b, clic(2000, 513030, 0.008), 0.34, 1); ajouter(b, clic(2300, 513031, 0.006), 0.43, 0.5); return fondu(b, 0.002, 0.12); };
const danse = () => pile(0.8, [[bande(0.3, 513040, (t) => 900 + 500 * cloc(t, 0.3), 0.9, (t) => cloc(t, 0.3) * 0.5), 0, 1], [bande(0.26, 513041, (t) => 1100 + 400 * cloc(t, 0.26), 0.9, (t) => cloc(t, 0.26) * 0.4), 0.4, 1], [coup(105, 0.03, 30), 0.02, 0.4]], 0.006, 0.12);
const oreiller = () => pile(0.35, [[bande(0.14, 513050, () => 520, 0.7, (t) => expo(t, 0.04)), 0, 1], [coup(115, 0.03, 50), 0, 0.8]], 0.002, 0.08);
const saut = () => pile(0.4, [[osc(0.2, (t) => 210 + 620 * t, (t) => cloc(t, 0.2) * 0.45), 0, 1], [coup(100, 0.03, 40), 0.24, 0.8]], 0.003, 0.08);

// ------------------------------------------------------------------ Le camp
const pas = (f: number, g: number) => pile(0.24, [[bande(0.11, g, () => f, 0.8, (t) => expo(t, 0.032)), 0, 0.9], [clic(3000, g + 1, 0.004), 0.02, 0.3], [coup(96, 0.02, 40), 0, 0.5]], 0.002, 0.06);
const herbe = () => { const b = buf(0.6), r = rng(514010); for (let k = 0; k < 9; k++) ajouter(b, bande(0.08, 514011 + k, () => 2300 + 2200 * r(), 1.1, (t) => cloc(t, 0.08) * 0.5), 0.05 * k, 0.8); return fondu(b, 0.004, 0.12); };
const maillet = () => pile(0.5, [[cloche(1240, 0.3, METAL, 0.05, { frappe: 0.7 }), 0, 0.6], [coup(140, 0.03, 90), 0, 1], [clic(1700, 514030, 0.008), 0, 0.7]], 0.0006, 0.15);
const assise = () => pile(0.4, [[bande(0.2, 514040, () => 800, 0.7, (t) => cloc(t, 0.2) * 0.6), 0, 1], [coup(105, 0.03, 40), 0.06, 0.7]], 0.004, 0.08);
const bolB = () => pile(0.55, [[coup(150, 0.025, 70), 0, 0.8], [cloche(1420, 0.4, VERRE, 0.07, { frappe: 0.5 }), 0.004, 0.7], [cloche(330, 0.2, BOIS, 0.04, { frappe: 0.6 }), 0, 0.6]], 0.0008, 0.15);
const cuillere = () => pile(0.5, [[cloche(2270, 0.4, METAL, 0.07, { frappe: 0.6, brillance: 12000 }), 0, 0.8], [clic(5200, 514050, 0.003), 0, 0.4]], 0.0006, 0.15);
const tabouretB = () => { const b = buf(0.9); ajouter(b, osc(0.75, (t) => 190 + 46 * Math.sin(TAU * 13 * t) + 60 * t, (t) => cloc(t, 0.75) * 0.18, (p) => 2 * ((p / TAU) % 1) - 1), 0); ajouter(b, bande(0.75, 514060, (t) => 700 + 500 * t, 0.9, (t) => cloc(t, 0.75) * 0.5), 0); ajouter(b, coup(130, 0.03, 60), 0.72, 0.9); ajouter(b, cloche(240, 0.2, BOIS, 0.04, { frappe: 0.6 }), 0.72, 0.7); return fondu(b, 0.01, 0.1); };
const sac = () => pile(0.6, [[bande(0.46, 514070, (t) => 1500 + 900 * cloc(t, 0.46), 1, (t) => cloc(t, 0.46) * 0.5), 0, 1]], 0.01, 0.12);
const chaussure = () => pile(0.3, [[coup(160, 0.022, 60), 0, 0.9], [bande(0.08, 514080, () => 900, 0.8, (t) => expo(t, 0.02)), 0, 0.7]], 0.001, 0.06);

// ------------------------------------------------------------------ Les ombres qui arrivent, et l'effet
const vient = () => fondu(salle(pile(1.2, [[nappe([mf(62), mf(69)], 1.0, { att: 0.3, rel: 0.5, coupe: 1800, vol: 0.5 }), 0, 0.8], [bande(0.8, 515001, (t) => 500 + 700 * cloc(t, 0.8), 0.9, (t) => cloc(t, 0.8) * 0.35), 0, 1], [cloche(mf(74), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.05 }), 0.3, 0.3]]), 0.3, 0.84, 0.3), 0.02, 0.4);
/** Elles débordent de la toile : une grande voile qui s'ouvre, et une harpe chaude qui grimpe dans les arbres. */
const deborde = () => { const b = buf(2.4), g = [50, 57, 62, 65, 69, 74, 77, 81, 86, 89]; ajouter(b, bande(1.3, 515010, (t) => 260 + 1500 * cloc(t, 1.3), 0.8, (t) => cloc(t, 1.3) ** 1.1 * 0.6), 0); ajouter(b, coup(58, 0.16, 50), 0.05, 0.8); for (let k = 0; k < 20; k++) ajouter(b, cloche(mf(g[k % 10] + (k > 9 ? 3 : 0)), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.05, brillance: 8000 }), 0.12 + 0.07 * k, 0.24); return fondu(salle(b, 0.34, 0.86, 0.4), 0.01, 0.6); };
const vague = () => pile(1.6, [[bande(1.4, 515020, (t) => 500 + 900 * cloc(t, 1.4), 0.7, (t) => cloc(t, 1.4) ** 1.5 * 0.6), 0, 1], [bande(0.7, 515021, (t) => 1700 - 900 * t, 0.9, (t) => cloc(t, 0.7) * 0.25), 0.7, 1]], 0.03, 0.4);
const plein = () => pile(2.8, [[nappe([mf(50), mf(57), mf(62), mf(65), mf(69)], 2.5, { att: 0.45, rel: 1.3, coupe: 2600, vol: 0.6 }), 0, 0.9]], 0.02, 0.8);

// ------------------------------------------------------------------ La fin
const ote = () => pile(0.5, [[clic(3300, 516001, 0.004), 0, 0.7], [cloche(1900, 0.25, METAL, 0.04, { frappe: 0.3 }), 0.01, 0.3], [clic(2700, 516002, 0.004), 0.26, 0.6], [souffleB(0.3, 516003, 900, 600, 0.2), 0.05, 1]], 0.001, 0.12);
const larme = () => fondu(salle(pile(0.7, [[osc(0.14, (t) => 940 + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028)), 0, 0.5], [cloche(mf(81), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.05 }), 0.05, 0.3]]), 0.35, 0.85, 0.3), 0.001, 0.3);
const soleil = () => { const b = buf(2.2); [62, 66, 69, 74, 78, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.05, brillance: 8000 }), 0.05 + 0.22 * k, 0.3)); ajouter(b, nappe([mf(62), mf(66), mf(69)], 1.9, { att: 0.8, rel: 0.7, coupe: 2600, vol: 0.4 }), 0, 0.6); return fondu(salle(b, 0.3, 0.85, 0.3), 0.01, 0.6); };
const canard = () => { const b = buf(0.55); [0, 0.2].forEach((a, k) => ajouter(b, osc(0.13, (t) => 560 - 700 * t - 40 * k, (t) => cloc(t, 0.13) * 0.5, (p) => { const x = (p / TAU) % 1; return x < 0.3 ? 1 : -0.4; }), a, 0.5)); return fondu(b, 0.003, 0.08); };
const plouf = () => pile(0.5, [[osc(0.16, (t) => 320 + 1500 * t, (t) => cloc(t, 0.16) * 0.6), 0, 1], [bande(0.3, 516020, () => 1500, 0.8, (t) => cloc(t, 0.3) * 0.3), 0.03, 1]], 0.002, 0.12);
const question = () => { const b = buf(1.6); [62, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };
const clin = () => pile(0.8, [[osc(0.07, (t) => 600 + 4200 * t, (t) => cloc(t, 0.07) * 0.6), 0, 1], [cloche(2637, 0.6, PARTIELS_CHAUDE, 0.2, { frappe: 0.1, brillance: 12000 }), 0.08, 0.5]], 0.001, 0.25);

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
/** Grillons : trilles courts, très doux. */
function grillons(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 4100 + 700 * r(); for (let j = 0; j < 5; j++) dansBoucle(out, osc(0.03, () => f, (t) => cloc(t, 0.03) * v), a + j * 0.045); } }
function clapotis(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) dansBoucle(out, osc(0.09, (t) => 420 + 260 * r() + 2200 * t, (t) => cloc(t, 0.09) * v), 7.9 * r(), 0.6 + 0.4 * r()); }
function nuitB() { const v = vent(8, 517001, 340), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.34; grillons(out, 517002, 22, 0.075); clapotis(out, 517003, 8, 0.05); dansBoucle(out, osc(0.5, (t) => 392 + 14 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.5) * 0.09), 2.1); dansBoucle(out, osc(0.34, (t) => 370 + 10 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.34) * 0.07), 2.8); return out; }
function tenteB() { const v = vent(8, 517020, 220), out = new Float32Array(v.length), r = rng(517021); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42; for (let k = 0; k < 6; k++) dansBoucle(out, bande(0.4, 517022 + k, (t) => 300 + 300 * cloc(t, 0.4), 0.8, (t) => cloc(t, 0.4) * 0.3), 7.6 * r()); grillons(out, 517030, 9, 0.03); return out; }
function lacB() { const v = vent(8, 517040, 520), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.28 + 0.14 * Math.sin((TAU * t) / 4)); } clapotis(out, 517041, 26, 0.16); grillons(out, 517042, 8, 0.05); return out; }
function matinB() { const v = vent(8, 517060, 560), out = new Float32Array(v.length), r = rng(517061); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.26; clapotis(out, 517062, 16, 0.12); for (let k = 0; k < 11; k++) { const a = 7.9 * r(), f = 2700 + 1700 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.13), a + j * 0.09); } return out; }

export function genererCamping(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("nuit", nuitB()); w("tente", tenteB()); w("lac", lacB()); w("matin", matinB());
  w("claque", claque()); w("dresse", dresse()); w("lampe", lampe()); w("roule-aiguilles", roule()); w("zip", zip()); w("pan", pan()); w("clic", clicB());
  w("lunettes", lunettes()); w("cheveux", cheveux()); w("pouce", pouce()); w("check-vide", checkVide()); w("check", check()); w("front", front()); w("tend", tend()); w("coeur", coeur());
  for (let n = 0; n < 3; n++) { w(`brosse-${n + 1}`, brosse(n)); w(`carte-${n + 1}`, carte(n)); } w("carte-tombe", carteTombe()); w("danse", danse()); w("oreiller", oreiller()); w("saut", saut());
  w("pas-1", pas(1300, 514001)); w("pas-2", pas(1600, 514004)); w("herbe", herbe()); w("maillet", maillet()); w("assise", assise()); w("bol", bolB()); w("cuillere", cuillere()); w("tabouret", tabouretB()); w("sac", sac()); w("chaussure", chaussure());
  w("vient", vient()); w("deborde", deborde()); w("vague", vague()); w("plein", plein());
  w("ote", ote()); w("larme", larme()); w("soleil", soleil()); w("canard", canard()); w("plouf", plouf()); w("question", question()); w("clin", clin());
}
