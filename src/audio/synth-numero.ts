/**
 * Bruitages du Short « Règle n°33 » (regle-numero, monde numero) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   la tresse : claque (élastique, image 0), froisse (images qui s'envolent), mollit, tendue, eteint, jaillit, file, cherche, retombe, fil-1..10, cent, plein ; cour : pas-1/2, tissu, tape-1..5, vide, clap-1..3, papier, note-1..3 ;
 *   cantine : glisse, tremble, cuillere, sac, chaise, plateau, pose, chariot, feutre, roule, tombe ; nuit : hesite, clic, miettes ; rue : clochette, colle, bouton, panneau ; larme, montee, clin, question.
 *   Boucles (8 s) : cour, rue, ciel, cantine, nuit.
 * Générés par `npx tsx scripts/gen-sfx-numero.ts` dans video/public/sfx/numero/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.6], [4.7, 0.2, 0.4]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const souffleB = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);
/** Corde élastique : note qui frise et retombe. */
const corde = (f: number, d: number, tau: number, vib = 0.03) => osc(d, (t) => f * (1 + 0.5 * expo(t, 0.018)) * (1 + vib * Math.sin(TAU * 23 * t) * expo(t, 0.12)), (t) => att(t, 0.0008) * expo(t, tau), (p) => 0.62 * Math.sin(p) + 0.28 * Math.sin(2 * p) + 0.16 * Math.sin(3 * p) + 0.08 * Math.sin(5 * p));

// ------------------------------------------------------------------ La tresse
/** Image 0 : l'élastique casse net, les deux bouts fouettent l'air. */
const claque = () => pile(1.1, [[clic(3400, 473001, 0.012), 0, 1], [clic(1500, 473002, 0.02), 0, 0.9], [corde(196, 0.6, 0.11), 0, 0.9], [corde(147, 0.6, 0.14), 0.012, 0.7], [coup(88, 0.06, 150), 0, 0.9], [bande(0.24, 473003, (t) => 700 + 5200 * cloc(t, 0.24), 0.9, (t) => cloc(t, 0.24) ** 1.6 * 0.8), 0.07, 1], [bande(0.3, 473004, (t) => 900 + 3600 * cloc(t, 0.3), 0.9, (t) => cloc(t, 0.3) ** 1.6 * 0.5), 0.27, 1], [corde(262, 0.3, 0.05), 0.3, 0.22]], 0.0004, 0.25);
/** Les images s'envolent : un froissement de papiers. */
const froisse = () => { const b = buf(1.25), r = rng(473010); for (let k = 0; k < 26; k++) ajouter(b, bande(0.07, 473011 + k, () => 2200 + 3600 * r(), 1.2, (t) => cloc(t, 0.07) * 0.6), 0.02 + 1.0 * (k / 26) ** 1.2, 0.8 * (1 - k / 34)); ajouter(b, souffleB(0.9, 473040, 900, 2600, 0.25), 0.05); return fondu(b, 0.004, 0.25); };
const mollit = () => pile(0.5, [[corde(110, 0.3, 0.06), 0, 0.5], [bande(0.2, 473050, (t) => 900 - 1500 * t, 0.8, (t) => expo(t, 0.05) * 0.6), 0, 1], [coup(92, 0.03, 40), 0.03, 0.6]], 0.002, 0.12);
const tendue = () => pile(1.1, [[osc(1.0, (t) => 233 + 26 * t + 5 * Math.sin(TAU * 13 * t), (t) => cloc(t, 1.0) * 0.32, (p) => 0.6 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0, 1], [bande(0.9, 473060, () => 1900, 1.6, (t) => cloc(t, 0.9) * 0.14), 0.05, 1]], 0.02, 0.2);
/** Un seul fil s'éteint : une note qui descend et se coupe. */
const eteint = () => fondu(salle(pile(0.8, [[osc(0.5, (t) => mf(76) * (1 - 0.32 * t * t * 4), (t) => att(t, 0.01) * (1 - t / 0.5) ** 0.7 * 0.5), 0, 1], [bande(0.16, 473070, (t) => 2600 - 9000 * t, 0.9, (t) => expo(t, 0.05) * 0.5), 0.3, 1], [clic(1300, 473071, 0.004), 0.42, 0.5]]), 0.3, 0.84, 0.3), 0.004, 0.3);
const jaillit = () => pile(0.7, [[osc(0.45, (t) => 260 + 1500 * t * t * 4, (t) => cloc(t, 0.45) * 0.4, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p)), 0, 1], [souffleB(0.4, 473080, 700, 4200, 0.4), 0, 1], [pizz(74, 0.35, 1), 0.3, 0.6]], 0.002, 0.15);
const file = () => pile(0.9, [[bande(0.85, 473090, (t) => 1400 + 1700 * cloc(t, 0.85), 1.3, (t) => cloc(t, 0.85) * 0.4), 0, 1], [osc(0.8, (t) => 520 + 160 * t + 9 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.8) * 0.14), 0, 1]], 0.02, 0.15);
const cherche = () => { const b = buf(0.5); for (let k = 0; k < 3; k++) ajouter(b, osc(0.09, (t) => 780 + 80 * k + 1500 * t, (t) => cloc(t, 0.09) * 0.5), k * 0.13, 1); return fondu(b, 0.002, 0.08); };
const retombe = () => pile(0.9, [[osc(0.5, (t) => 620 - 720 * t, (t) => cloc(t, 0.5) * 0.4, (p) => 0.7 * Math.sin(p) + 0.3 * Math.sin(2 * p)), 0, 1], [coup(105, 0.03, 40), 0.5, 0.8], [bande(0.14, 473100, () => 900, 0.8, (t) => expo(t, 0.04) * 0.6), 0.5, 1]], 0.004, 0.15);
/** Un fil s'allume : une corde pincée, chaude ; dix fils montent la gamme. */
const fil = (n: number) => { const m = [62, 57, 60, 62, 65, 67, 69, 72, 74, 77][n]; return fondu(salle(pile(1.1, [[pizz(m, 0.8, 1), 0, 0.7], [cloche(mf(m + 12), 0.9, PARTIELS_CHAUDE, 0.26, { frappe: 0.05, brillance: 8000 }), 0.01, 0.35]]), 0.32, 0.86, 0.4), 0.001, 0.4); };
/** Cent : une harpe de lumière. */
const cent = () => { const b = buf(2.0), g = [50, 53, 57, 60, 62, 65, 69, 72, 74, 77, 81, 84, 86, 89]; for (let k = 0; k < 28; k++) ajouter(b, cloche(mf(g[k % 14] + (k > 13 ? 0 : 0)), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.05, brillance: 9000 }), 0.02 + 0.045 * k, 0.24 * (0.6 + 0.4 * Math.sin((k / 28) * Math.PI))); return fondu(salle(b, 0.34, 0.86, 0.4), 0.004, 0.5); };
const plein = () => pile(2.6, [[nappe([mf(50), mf(57), mf(62), mf(65), mf(69)], 2.4, { att: 0.35, rel: 1.2, coupe: 2800, vol: 0.6 }), 0, 0.9]], 0.01, 0.7);

// ------------------------------------------------------------------ La cour
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1700, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
const tissu = () => pile(0.35, [[bande(0.26, 473120, (t) => 1100 + 900 * cloc(t, 0.26), 0.8, (t) => cloc(t, 0.26) * 0.5), 0, 1]], 0.006, 0.08);
const tape = (n: number) => pile(0.3, [[clic([1500, 1700, 1600, 2100, 1300][n], 473130 + n, 0.013), 0, 1], [bande(0.08, 473136 + n, () => 1100 + 140 * n, 0.8, (t) => expo(t, 0.02)), 0, 0.8], [coup(210 + 16 * n, 0.018, 60), 0, 0.5], [bande(0.12, 473142 + n, () => 3200, 1, (t) => cloc(t, 0.12) * 0.15), 0.01, 1]], 0.0006, 0.07);
const vide = () => pile(0.26, [[bande(0.2, 473150, (t) => 700 + 1500 * cloc(t, 0.2), 0.8, (t) => cloc(t, 0.2) ** 1.3 * 0.6), 0, 1]], 0.004, 0.06);
const clap = (n: number) => pile(0.22, [[clic([1250, 1420, 1100][n], 473160 + n, 0.012), 0, 0.9], [bande(0.07, 473164 + n, () => 900 + 130 * n, 0.8, (t) => expo(t, 0.018)), 0, 0.7]], 0.0008, 0.06);
const papier = () => { const b = buf(0.5), r = rng(473170); for (let k = 0; k < 9; k++) ajouter(b, bande(0.05, 473171 + k, () => 2600 + 2600 * r(), 1.2, (t) => cloc(t, 0.05) * 0.7), k * 0.035, 0.8); return fondu(b, 0.002, 0.1); };
const note = (n: number) => fondu(salle(pile(0.6, [[pizz([69, 72, 65][n], 0.4, 1), 0, 0.6], [osc(0.4, () => mf([69, 72, 65][n]), (t) => cloc(t, 0.4) * 0.16), 0, 1]]), 0.2, 0.8, 0.2), 0.002, 0.2);

// ------------------------------------------------------------------ La cantine
/** LE son du dessert poussé : le même à six ans, neuf ans, treize ans, et à la fin. */
const glisse = () => pile(1.0, [[bande(0.62, 473200, (t) => 900 + 700 * t, 1.3, (t) => cloc(t, 0.62) * 0.55), 0, 1], [osc(0.6, (t) => 420 + 160 * t + 14 * Math.sin(TAU * 21 * t), (t) => cloc(t, 0.6) * 0.1), 0, 1], [cloche(1480, 0.4, VERRE, 0.08, { frappe: 0.5 }), 0.6, 0.55], [cloche(2090, 0.3, METAL, 0.05), 0.63, 0.25]], 0.01, 0.2);
const tremble = () => pile(0.5, [[osc(0.42, (t) => 150 + 34 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.42) * 0.55), 0, 1]], 0.006, 0.1);
const cuillere = () => pile(0.5, [[cloche(2270, 0.4, METAL, 0.07, { frappe: 0.6, brillance: 12000 }), 0, 0.8], [clic(5200, 473210, 0.003), 0, 0.4]], 0.0006, 0.15);
const sac = () => pile(0.4, [[bande(0.16, 473220, () => 700, 0.7, (t) => expo(t, 0.045)), 0, 0.9], [coup(125, 0.03, 50), 0, 0.9], [clic(3200, 473221, 0.004), 0.09, 0.3]], 0.0015, 0.08);
const chaise = () => pile(0.45, [[osc(0.24, (t) => 240 + 80 * Math.sin(TAU * 29 * t), (t) => cloc(t, 0.24) * 0.22, (p) => 2 * ((p / TAU) % 1) - 1), 0, 1], [cloche(205, 0.2, BOIS, 0.035, { frappe: 0.5 }), 0.22, 0.8]], 0.004, 0.09);
/** Un plateau qui arrive, avant qu'on voie qui le porte. */
const plateauB = () => { const b = buf(0.95), r = rng(473230); for (let k = 0; k < 9; k++) ajouter(b, cloche(1500 + 1500 * r(), 0.2, k % 2 ? METAL : VERRE, 0.035, { frappe: 0.5 }), 0.03 + 0.085 * k + 0.03 * r(), 0.45); ajouter(b, bande(0.8, 473231, (t) => 500 + 500 * t, 0.9, (t) => cloc(t, 0.8) * 0.35), 0); return fondu(b, 0.004, 0.12); };
const pose = () => pile(0.75, [[coup(130, 0.035, 90), 0, 1], [cloche(310, 0.3, BOIS, 0.05, { frappe: 0.8 }), 0, 0.8], [cloche(1720, 0.4, VERRE, 0.08, { frappe: 0.4 }), 0.015, 0.5], [cloche(2240, 0.3, METAL, 0.05), 0.06, 0.35]], 0.0006, 0.2);
const chariot = () => { const b = buf(1.9), r = rng(473240); ajouter(b, bande(1.85, 473241, () => 420, 0.8, (t) => cloc(t, 1.85) ** 0.7 * 0.5), 0); for (let k = 0; k < 14; k++) ajouter(b, cloche(1300 + 1100 * r(), 0.15, VERRE, 0.03, { frappe: 0.4 }), 0.05 + 0.125 * k, 0.24); return fondu(b, 0.05, 0.3); };
const feutreB = () => pile(0.25, [[cloche(980, 0.14, BOIS, 0.02, { frappe: 0.7 }), 0, 0.9], [clic(2400, 473250, 0.004), 0, 0.5]], 0.0006, 0.06);
const roule = () => { const b = buf(0.45); for (let k = 0; k < 7; k++) ajouter(b, cloche(720 + 20 * k, 0.05, BOIS, 0.012, { frappe: 0.6 }), 0.008 + k * 0.05, 0.6); return fondu(b, 0.002, 0.05); };
const tombe = () => pile(0.7, [[cloche(840, 0.18, BOIS, 0.03, { frappe: 0.9 }), 0, 1], [clic(2100, 473260, 0.006), 0, 0.6], [cloche(900, 0.14, BOIS, 0.022, { frappe: 0.7 }), 0.24, 0.55], [cloche(960, 0.1, BOIS, 0.016, { frappe: 0.6 }), 0.36, 0.3]], 0.0006, 0.12);

// ------------------------------------------------------------------ La nuit, la rue, la fin
const hesite = () => pile(0.5, [[osc(0.34, (t) => 180 + 60 * cloc(t, 0.34), (t) => cloc(t, 0.34) * 0.35), 0, 1], [bande(0.3, 473300, () => 800, 0.8, (t) => cloc(t, 0.3) * 0.25), 0, 1]], 0.02, 0.12);
const clicB = () => pile(0.5, [[clic(1700, 473310, 0.009), 0, 1], [coup(170, 0.035, 90), 0, 1], [osc(0.2, (t) => 420 - 900 * t, (t) => cloc(t, 0.2) * 0.4), 0.05, 1]], 0.0006, 0.12);
const miettes = () => { const b = buf(1.0), r = rng(473320); for (let k = 0; k < 24; k++) ajouter(b, osc(0.035, () => 2400 - 60 * k + 400 * r(), (t) => cloc(t, 0.035) * 0.35), 0.01 + 0.033 * k, 0.9 * (1 - k / 28)); ajouter(b, souffleB(0.8, 473321, 2400, 700, 0.25), 0.05); return fondu(b, 0.002, 0.2); };
const clochette = () => { const b = buf(1.1); [0, 0.13, 0.28].forEach((a, k) => ajouter(b, cloche(k % 2 ? 1976 : 2489, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4, brillance: 11000 }), a, 0.55 * 0.78 ** k)); return fondu(salle(b, 0.2, 0.8, 0.2), 0.001, 0.25); };
const colle = () => pile(0.3, [[coup(190, 0.02, 60), 0, 0.8], [cloche(520, 0.2, METAL, 0.04, { frappe: 0.5 }), 0, 0.5]], 0.001, 0.08);
const bouton = () => pile(0.45, [[clic(1900, 473400, 0.008), 0, 0.9], [coup(230, 0.03, 90), 0, 1], [pizz(74, 0.3, 1), 0.05, 0.6], [pizz(81, 0.3, 1), 0.13, 0.6]], 0.0006, 0.12);
const panneauB = () => pile(0.9, [[osc(0.5, (t) => 290 + 260 * t + 40 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.5) * 0.18, (p) => ((p / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(520, 0.5, METAL, 0.09, { frappe: 0.6 }), 0.5, 0.6], [coup(130, 0.04, 60), 0.5, 0.7]], 0.006, 0.2);
const larme = () => fondu(salle(pile(0.7, [[osc(0.14, (t) => 940 + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028)), 0, 0.5], [cloche(mf(81), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.05 }), 0.05, 0.3]]), 0.35, 0.85, 0.3), 0.001, 0.3);
const montee = () => fondu(riser(0.9), 0.02, 0.01);
const clin = () => pile(0.8, [[osc(0.07, (t) => 600 + 4200 * t, (t) => cloc(t, 0.07) * 0.6), 0, 1], [cloche(2637, 0.6, PARTIELS_CHAUDE, 0.2, { frappe: 0.1, brillance: 12000 }), 0.08, 0.5]], 0.001, 0.25);
const question = () => { const b = buf(1.6); [62, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function oiseaux(out: Float32Array, g: number, n: number, v: number) { const r = rng(g); for (let k = 0; k < n; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * v), a + j * 0.09); } }
function courB() { const v = vent(8, 473500, 520), m = murmure(8, 473501, 14), out = new Float32Array(v.length), r = rng(473502); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.34; oiseaux(out, 473503, 6, 0.1); for (let k = 0; k < 9; k++) dansBoucle(out, coup(120, 0.03, 60), 7.8 * r(), 0.14); return out; }
function rueB() { const v = vent(8, 473520, 520), m = murmure(8, 473521, 10), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + (m[i] ?? 0) * 0.22; oiseaux(out, 473522, 8, 0.12); return out; }
function cielB() { const v = vent(8, 473540, 760), out = new Float32Array(v.length), r = rng(473541); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.4 + 0.12 * Math.sin((TAU * t) / 8)); } for (let k = 0; k < 14; k++) dansBoucle(out, cloche(mf([74, 77, 81, 86][k % 4]), 0.9, PARTIELS_CHAUDE, 0.25, { frappe: 0.02 }), 7.9 * r(), 0.05); return out; }
function cantineB() { const v = vent(8, 473560, 300), m = murmure(8, 473561, 26), out = new Float32Array(v.length), r = rng(473562); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.16 + (m[i] ?? 0) * 0.5; for (let k = 0; k < 26; k++) dansBoucle(out, cloche(1500 + 1500 * r(), 0.15, k % 2 ? METAL : VERRE, 0.03, { frappe: 0.4 }), 7.9 * r(), 0.09 + 0.06 * r()); return out; }
function nuitB() { const v = vent(8, 473580, 300), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.34 + 0.02 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 2100 : 2600, 473581 + k, 0.004), k + 0.02, 0.3); return out; }

export function genererNumero(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cour", courB()); w("rue", rueB()); w("ciel", cielB()); w("cantine", cantineB()); w("nuit", nuitB());
  w("claque", claque()); w("froisse", froisse()); w("mollit", mollit()); w("tendue", tendue()); w("eteint", eteint()); w("jaillit", jaillit()); w("file", file()); w("cherche", cherche()); w("retombe", retombe()); for (let n = 0; n < 10; n++) w(`fil-${n + 1}`, fil(n)); w("cent", cent()); w("plein", plein());
  w("pas-1", pas(150, 473340)); w("pas-2", pas(172, 473342)); w("tissu", tissu()); for (let n = 0; n < 5; n++) w(`tape-${n + 1}`, tape(n)); w("vide", vide()); for (let n = 0; n < 3; n++) { w(`clap-${n + 1}`, clap(n)); w(`note-${n + 1}`, note(n)); } w("papier", papier());
  w("glisse", glisse()); w("tremble", tremble()); w("cuillere", cuillere()); w("sac", sac()); w("chaise", chaise()); w("plateau", plateauB()); w("pose", pose()); w("chariot", chariot()); w("feutre", feutreB()); w("roule", roule()); w("tombe", tombe());
  w("hesite", hesite()); w("clic", clicB()); w("miettes", miettes()); w("clochette", clochette()); w("colle", colle()); w("bouton", bouton()); w("panneau", panneauB()); w("larme", larme()); w("montee", montee()); w("clin", clin()); w("question", question());
}
