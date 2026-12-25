/**
 * Bruitages du Short « Au pain d'hier » (fournil-souvenirs, monde fournil) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   le pain : craque (image 0), croque, croque-mou, souvenir (le pain s'ouvre : LE son du film), repli (les miettes rentrent), bleu (le petit pain moche), lueur ;
 *   fête : fete (voix étouffées, sans mot), chapeau, souffle, meche, rallume, mirliton, serviette, fraise, serre, doigt ; rue : enseigne, grelot, roue ; comptoir : pose, tapote, but, ballon, vapeur, aie, glisse, racle ;
 *   école : ronde, casier, feuille ; copains : boule-neige-1/2, rires, etoffe ; vitre : fenetre, buee, rond, leve ; onze soirs : soir (un par soir), poignee, lache, allume ; fin : sac, essouffle, recule, sonnette, porte, veste, rire-2, craie-1..3, point, question ;
 *   pas-1/2, pas-mouille-1/2. Boucles (8 s) : fournil, rue, cour, ecole, chambre.
 * Générés par `npx tsx scripts/gen-sfx-fournil.ts` dans video/public/sfx/fournil/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, cloche, PARTIELS_CHAUDE, mf, nappe, pizz, murmure, passeBas, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.6], [4.7, 0.2, 0.4]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const souffleB = (d: number, g: number, a: number, b: number, v = 0.5) => bande(d, g, (t) => a + ((b - a) * t) / d, 0.9, (t) => cloc(t, d) ** 1.2 * v);
/** Croûte : une grappe de petits éclats secs, de plus en plus espacés. */
function croute(d: number, g: number, n: number, v = 1): Float32Array { const b = buf(d + 0.08), r = rng(g); for (let k = 0; k < n; k++) { const u = (k / n) ** 1.7; ajouter(b, clic(1500 + 3400 * r(), g + 1 + k, 0.002 + 0.006 * r()), d * u, v * (0.35 + 0.65 * r()) * (1 - 0.6 * u)); } return b; }
/** Voix étouffées, sans mot : une foule derrière une porte. */
function foule(d: number, g: number, coupe: number, v: number): Float32Array { const b = murmure(Math.max(2, Math.ceil(d)), g, 12), o = buf(d); for (let i = 0; i < o.length; i++) o[i] = (b[i] ?? 0) * cloc(i / SR, d) ** 0.6 * v; passeBas(o, () => coupe); return o; }

// ------------------------------------------------------------------ LE PAIN
/** Image 0 : la croûte craque, franche ; derrière, un souffle doré et une fête étouffée. */
const craque = () => pile(1.9, [[clic(2600, 611001, 0.014), 0, 1], [coup(150, 0.03, 130), 0, 0.9], [croute(0.34, 611010, 26), 0, 0.95], [bande(1.0, 611050, (t) => 500 + 1700 * cloc(t, 1.0), 0.8, (t) => cloc(t, 1.0) * 0.5), 0.05, 1], [coup(64, 0.12, 60), 0.05, 0.7], ...[62, 66, 69, 74, 78, 81, 86].map((m, k) => [cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.05, brillance: 8000 }), 0.1 + 0.055 * k, 0.26] as [Float32Array, number, number]), [foule(1.5, 611, 900, 0.6), 0.2, 0.7]], 0.0006, 0.45);
const croque = () => pile(0.42, [[clic(2400, 611100, 0.009), 0, 0.9], [croute(0.2, 611110, 13), 0, 0.9], [coup(170, 0.018, 90), 0, 0.5]], 0.0006, 0.1);
const croqueMou = () => pile(0.42, [[bande(0.16, 611130, () => 900, 0.8, (t) => cloc(t, 0.16) * 0.7), 0, 1], [croute(0.12, 611140, 4, 0.4), 0.02, 0.6], [coup(140, 0.02, 50), 0, 0.5]], 0.002, 0.1);
/** Le pain s'ouvre : LE son du film (croûte, souffle, trois notes qui montent). `d` décale la gamme. */
const souvenir = (d: number, g: number) => fondu(salle(pile(1.3, [[croute(0.16, g, 9), 0, 0.7], [bande(0.7, g + 40, (t) => 500 + 1500 * cloc(t, 0.7), 0.9, (t) => cloc(t, 0.7) * 0.45), 0.02, 1], ...[62, 69, 74, 78].map((m, k) => [cloche(mf(m + d), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.05, brillance: 8000 }), 0.06 + 0.075 * k, 0.34] as [Float32Array, number, number])]), 0.26, 0.82, 0.3), 0.001, 0.4);
/** Tout rentre dans la mie : le même, à l'envers, qui tombe. */
const repli = () => { const b = buf(1.1); [78, 74, 69, 62, 57].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.03 }), 0.05 + 0.085 * k, 0.32)); ajouter(b, bande(0.75, 611200, (t) => 1900 - 1900 * t, 0.9, (t) => cloc(t, 0.75) * 0.5), 0); const r = rng(611201); for (let k = 0; k < 26; k++) ajouter(b, clic(4200 + 2200 * r(), 611202 + k, 0.002), 0.08 + 0.6 * r(), 0.22); return fondu(salle(b, 0.25, 0.8, 0.3), 0.004, 0.35); };
/** Le petit pain moche : pas de fête, une note bleue, seule. */
const bleu = () => fondu(salle(pile(1.9, [[nappe([mf(50), mf(57), mf(60)], 1.7, { att: 0.35, rel: 0.9, coupe: 1100, vol: 0.5 }), 0, 0.8], [cloche(mf(72), 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.04 }), 0.18, 0.34], [bande(1.1, 611250, (t) => 420 + 300 * cloc(t, 1.1), 0.8, (t) => cloc(t, 1.1) * 0.25), 0, 1]]), 0.36, 0.86, 0.5), 0.01, 0.7);
const lueur = () => fondu(salle(pile(1.7, [[nappe([mf(62), mf(69), mf(74)], 1.5, { att: 0.35, rel: 0.8, coupe: 2600, vol: 0.4 }), 0, 0.6], [cloche(mf(81), 1.1, PARTIELS_CHAUDE, 0.34, { frappe: 0.04 }), 0.12, 0.34], [cloche(mf(86), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.04 }), 0.38, 0.24]]), 0.34, 0.86, 0.4), 0.01, 0.6);
// ------------------------------------------------------------------ La fête d'un autre
const fete = () => fondu(salle(foule(1.8, 621, 1100, 0.9), 0.25, 0.8, 0.2), 0.02, 0.4);
const chapeau = () => pile(0.5, [[osc(0.16, (t) => 900 - 3200 * t, (t) => cloc(t, 0.16) * 0.3), 0, 1], [bande(0.05, 612001, () => 700, 0.8, (t) => expo(t, 0.014)), 0.15, 1], [osc(0.2, (t) => 260 + 90 * Math.sin(TAU * 16 * t), (t) => cloc(t, 0.2) * 0.5), 0.17, 0.8]], 0.002, 0.1);
const souffleF = () => pile(0.95, [[bande(0.8, 612010, (t) => 900 + 1500 * cloc(t, 0.8), 0.7, (t) => cloc(t, 0.8) ** 0.7 * 0.8), 0, 1], [bande(0.7, 612011, () => 3600, 0.9, (t) => cloc(t, 0.7) * 0.2), 0.05, 1]], 0.02, 0.2);
const meche = () => { const b = buf(0.5), r = rng(612020); for (let k = 0; k < 4; k++) ajouter(b, bande(0.1, 612021 + k, () => 2600 + 1200 * r(), 1, (t) => expo(t, 0.03) * 0.5), 0.05 * k, 0.8); return fondu(b, 0.002, 0.12); };
const rallume = () => { const b = buf(0.9); for (let k = 0; k < 4; k++) { ajouter(b, clic(3200, 612030 + k, 0.004), 0.15 * k, 0.6); ajouter(b, cloche(mf([74, 78, 81, 86][k]), 0.35, PARTIELS_CHAUDE, 0.1, { frappe: 0.2 }), 0.15 * k, 0.45); } return fondu(b, 0.001, 0.2); };
const mirliton = () => pile(0.7, [[osc(0.42, (t) => 420 + 260 * Math.min(1, t / 0.12) - 180 * Math.max(0, t - 0.28), (t) => cloc(t, 0.42) * 0.32, (p) => { const x = (p / TAU) % 1; return x < 0.35 ? 1 : -0.5; }), 0, 1], [bande(0.3, 612040, () => 1600, 0.8, (t) => cloc(t, 0.3) * 0.25), 0, 1]], 0.006, 0.1);
const serviette = () => pile(0.5, [[bande(0.32, 612050, (t) => 900 + 700 * cloc(t, 0.32), 0.8, (t) => cloc(t, 0.32) * 0.5), 0, 1], [coup(120, 0.025, 40), 0.18, 0.4]], 0.005, 0.1);
const fraise = () => pile(0.55, [[osc(0.34, (t) => 420 + 1500 * cloc(t, 0.44), (t) => cloc(t, 0.34) * 0.4), 0, 1], [osc(0.07, (t) => 300 + 2600 * t, (t) => cloc(t, 0.07) * 0.8), 0.4, 1]], 0.002, 0.06);
const serre = () => pile(0.6, [[bande(0.3, 612070, (t) => 700 + 500 * cloc(t, 0.3), 0.8, (t) => cloc(t, 0.3) * 0.6), 0, 1], [coup(85, 0.05, 30), 0.12, 0.8], [osc(0.14, (t) => 520 + 900 * t, (t) => cloc(t, 0.14) * 0.2), 0.16, 1]], 0.004, 0.12);
const hein = () => pile(0.4, [[pizz(69, 0.3, 1), 0, 0.6], [pizz(63, 0.3, 1), 0.12, 0.6]], 0.001, 0.1);
// ------------------------------------------------------------------ La rue, le comptoir
const enseigne = () => { const b = buf(1.0); ajouter(b, osc(0.7, (t) => 520 + 120 * Math.sin(TAU * 1.6 * t), (t) => cloc(t, 0.7) * 0.12, (p) => 2 * ((p / TAU) % 1) - 1), 0); ajouter(b, cloche(880, 0.6, METAL, 0.12, { frappe: 0.2 }), 0.3, 0.2); return fondu(b, 0.01, 0.3); };
const grelot = () => fondu(salle(pile(0.9, [[cloche(1760, 0.6, METAL, 0.14, { frappe: 0.3, brillance: 11000 }), 0, 0.6], [cloche(1980, 0.5, METAL, 0.12, { frappe: 0.3, brillance: 11000 }), 0.12, 0.45]]), 0.2, 0.8, 0.2), 0.001, 0.3);
const roue = () => { const b = buf(1.1); for (let k = 0; k < 15; k++) ajouter(b, clic(3600 + 200 * (k % 3), 613001 + k, 0.003), 0.066 * k, 0.55 * cloc(k + 1, 16)); ajouter(b, cloche(2200, 0.5, METAL, 0.1, { frappe: 0.3, brillance: 12000 }), 0.18, 0.4); ajouter(b, cloche(2200, 0.4, METAL, 0.1, { frappe: 0.3, brillance: 12000 }), 0.32, 0.32); return fondu(b, 0.002, 0.15); };
const poseP = () => pile(0.45, [[coup(150, 0.024, 60), 0, 0.9], [bande(0.08, 613030, () => 1100, 0.8, (t) => expo(t, 0.022)), 0, 0.7], [croute(0.12, 613031, 5, 0.5), 0.01, 0.6]], 0.001, 0.1);
const but = () => pile(1.3, [[coup(105, 0.035, 90), 0, 1], [clic(1300, 613050, 0.01), 0, 0.6], [bande(0.24, 613051, (t) => 2600 - 3000 * t, 0.9, (t) => cloc(t, 0.24) * 0.6), 0.4, 1], [foule(0.9, 631, 1300, 0.7), 0.42, 0.8]], 0.001, 0.3);
const vapeurB = () => pile(1.0, [[bande(0.9, 613070, (t) => 3400 - 900 * t, 0.7, (t) => cloc(t, 0.9) * 0.45), 0, 1]], 0.05, 0.3);
const aie = () => pile(0.4, [[bande(0.2, 613080, () => 4200, 0.8, (t) => expo(t, 0.05) * 0.6), 0, 1], [osc(0.12, (t) => 700 + 2200 * t, (t) => cloc(t, 0.12) * 0.35), 0.02, 1]], 0.001, 0.1);
const glisse = () => pile(0.8, [[bande(0.7, 613090, (t) => 800 + 500 * t, 0.9, (t) => cloc(t, 0.7) * 0.5), 0, 1], [croute(0.6, 613091, 9, 0.25), 0.04, 0.6]], 0.02, 0.15);
const racle = () => pile(0.55, [[bande(0.4, 613110, (t) => 600 + 500 * cloc(t, 0.4), 0.8, (t) => cloc(t, 0.4) * 0.5), 0, 1], [coup(110, 0.03, 40), 0.34, 0.6]], 0.006, 0.1);
// ------------------------------------------------------------------ L'école, les bandes de copains
const casier = () => fondu(salle(pile(0.8, [[cloche(310, 0.5, METAL, 0.09, { frappe: 0.6 }), 0, 0.6], [coup(130, 0.03, 60), 0, 0.7], [osc(0.4, (t) => 640 + 160 * t, (t) => cloc(t, 0.4) * 0.08, (p) => 2 * ((p / TAU) % 1) - 1), 0.06, 1]]), 0.3, 0.82, 0.3), 0.001, 0.3);
const ronde = () => fondu(salle(pile(2.6, [[foule(2.4, 641, 1500, 0.6), 0, 0.9]]), 0.5, 0.86, 0.3), 0.08, 0.7);
const feuille = () => { const b = buf(0.8), r = rng(614020); for (let k = 0; k < 11; k++) ajouter(b, bande(0.06, 614021 + k, () => 2600 + 2400 * r(), 1.1, (t) => cloc(t, 0.06) * 0.45), 0.055 * k, 0.8); return fondu(b, 0.01, 0.2); };
const bouleN = (g: number, f: number) => pile(0.4, [[bande(0.1, g, () => f, 0.7, (t) => expo(t, 0.028)), 0, 1], [coup(120, 0.02, 50), 0, 0.5], [bande(0.24, g + 1, () => 3600, 0.9, (t) => expo(t, 0.07) * 0.35), 0.01, 1]], 0.001, 0.1);
const rires = (g: number) => { const b = buf(1.3), r = rng(g); for (let v = 0; v < 3; v++) for (let k = 0; k < 6; k++) { const f = 330 * (1 + 0.28 * v) * (1 + 0.06 * r()); ajouter(b, osc(0.09, (t) => f * (1.12 - 1.4 * t), (t) => cloc(t, 0.09) * 0.24, (p) => 0.6 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0.02 + 0.06 * v + 0.15 * k + 0.02 * r(), 0.8 * (1 - k / 8)); } passeBas(b, () => 1700); return fondu(salle(b, 0.25, 0.8, 0.2), 0.004, 0.3); };
const etoffe = () => pile(0.5, [[bande(0.38, 614060, (t) => 1100 + 700 * cloc(t, 0.38), 0.9, (t) => cloc(t, 0.38) * 0.5), 0, 1]], 0.01, 0.1);
// ------------------------------------------------------------------ La vitre, onze soirs
const fenetreB = () => fondu(salle(pile(1.3, [[bande(0.6, 615001, (t) => 340 + 700 * cloc(t, 0.6), 0.8, (t) => cloc(t, 0.6) * 0.5), 0, 1], [coup(95, 0.04, 40), 0.36, 0.7], [cloche(1320, 0.7, VERRE, 0.2, { frappe: 0.1 }), 0.36, 0.3]]), 0.3, 0.84, 0.3), 0.01, 0.35);
/** Un doigt sur la buée : ça couine, tout doux. */
const rondB = () => { const d = 0.8, b = buf(d + 0.1); ajouter(b, osc(d, (t) => 1150 + 260 * Math.sin((TAU * t) / d) + 30 * Math.sin(TAU * 31 * t), (t) => cloc(t, d) ** 0.7 * 0.2), 0); ajouter(b, bande(d, 615020, (t) => 1900 + 500 * Math.sin((TAU * t) / d), 1.2, (t) => cloc(t, d) * 0.4), 0); return fondu(b, 0.01, 0.12); };
/** Un soir passe : une note d'horloge douce et un souffle ; `n` monte d'un cran à chaque soir. */
const soirB = (n: number) => { const g = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79][n]; return fondu(salle(pile(0.6, [[cloche(mf(g), 0.5, PARTIELS_CHAUDE, 0.15, { frappe: 0.12 }), 0, 0.6], [bande(0.3, 615030 + n, (t) => 700 + 600 * cloc(t, 0.3), 0.8, (t) => cloc(t, 0.3) * 0.3), 0, 1]]), 0.28, 0.82, 0.3), 0.003, 0.3); };
const poignee = () => pile(0.4, [[cloche(980, 0.25, METAL, 0.04, { frappe: 0.5 }), 0, 0.6], [clic(2500, 615050, 0.005), 0, 0.6], [coup(170, 0.02, 50), 0, 0.4]], 0.001, 0.1);
const lache = () => pile(0.5, [[cloche(820, 0.2, METAL, 0.03, { frappe: 0.4 }), 0, 0.4], [souffleB(0.42, 615060, 900, 420, 0.4), 0.04, 1]], 0.001, 0.12);
/** Les deux fenêtres s'allument : deux notes face à face, puis l'accord. */
const allume = () => fondu(salle(pile(2.6, [[clic(2300, 615070, 0.005), 0, 0.4], [cloche(mf(69), 1.4, PARTIELS_CHAUDE, 0.42, { frappe: 0.08 }), 0, 0.5], [cloche(mf(74), 1.4, PARTIELS_CHAUDE, 0.42, { frappe: 0.08 }), 0.16, 0.5], [nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 2.3, { att: 0.3, rel: 1.2, coupe: 2600, vol: 0.55 }), 0.1, 0.8]]), 0.3, 0.86, 0.4), 0.002, 0.8);
const leve = () => fondu(salle(pile(1.4, [[nappe([mf(57), mf(62)], 1.2, { att: 0.25, rel: 0.7, coupe: 1500, vol: 0.45 }), 0, 0.8], [bande(0.4, 615090, () => 1200, 0.8, (t) => cloc(t, 0.4) * 0.3), 0, 1]]), 0.3, 0.85, 0.3), 0.01, 0.5);
const coeur = () => pile(0.8, [[coup(68, 0.05, 40), 0, 1], [coup(62, 0.055, 34), 0.24, 0.75], [bande(0.12, 615095, () => 700, 0.8, (t) => expo(t, 0.04) * 0.3), 0, 1]], 0.002, 0.2);
// ------------------------------------------------------------------ La fin
const sacP = () => { const b = buf(0.6), r = rng(616001); for (let k = 0; k < 12; k++) ajouter(b, bande(0.03, 616002 + k, () => 2300 + 2700 * r(), 1.1, (t) => cloc(t, 0.03) * 0.8), 0.5 * r(), 0.5 + 0.5 * r()); return fondu(b, 0.003, 0.1); };
const essouffle = () => { const b = buf(1.1); for (let k = 0; k < 3; k++) ajouter(b, bande(0.2, 616030 + k, (t) => (k % 2 ? 1500 : 1000) + 400 * t, 0.8, (t) => cloc(t, 0.2) * 0.4), 0.34 * k); return fondu(b, 0.01, 0.12); };
const sonnette = () => fondu(salle(pile(1.3, [[clic(2000, 616040, 0.005), 0, 0.4], [cloche(mf(83), 0.9, METAL, 0.2, { frappe: 0.2, brillance: 11000 }), 0.01, 0.55], [cloche(mf(79), 1.0, METAL, 0.24, { frappe: 0.2, brillance: 10000 }), 0.24, 0.55]]), 0.3, 0.84, 0.3), 0.001, 0.4);
const porteB = () => pile(0.8, [[clic(1700, 616050, 0.01), 0, 0.8], [bande(0.28, 616051, (t) => 500 + 1500 * cloc(t, 0.28), 0.8, (t) => cloc(t, 0.28) * 0.7), 0.01, 1], [coup(95, 0.045, 60), 0.24, 1], [clic(900, 616052, 0.014), 0.24, 0.6]], 0.0008, 0.15);
const craie = (n: number) => { const d = [0.2, 0.26, 0.16][n]; return pile(d + 0.06, [[bande(d, 616060 + n, (t) => 2900 + 700 * Math.sin(TAU * (3 + n) * t), 1.2, (t) => cloc(t, d) ** 0.6 * 0.6), 0, 1], [clic(2100, 616064 + n, 0.004), 0, 0.7]], 0.002, 0.05); };
const point = () => pile(0.3, [[clic(1900, 616070, 0.006), 0, 1], [coup(220, 0.016, 60), 0, 0.5]], 0.001, 0.08);
const question = () => { const b = buf(1.6); [62, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };
const pas = (f: number, g: number, m = 0) => pile(0.24, [[bande(0.11, g, () => f, 0.8, (t) => expo(t, 0.03)), 0, 0.9], [clic(2600, g + 1, 0.004), 0.004, 0.35], [coup(110, 0.018, 50), 0, 0.6], ...(m ? [[bande(0.14, g + 2, () => 4300, 0.9, (t) => cloc(t, 0.14) * 0.3), 0.02, m] as [Float32Array, number, number]] : [])], 0.0015, 0.06);

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function fournilB() { const v = vent(8, 617001, 190), out = new Float32Array(v.length), r = rng(617002); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 70; k++) dansBoucle(out, clic(1500 + 3200 * r(), 617010 + k, 0.002 + 0.004 * r()), 7.9 * r(), 0.1 + 0.24 * r() ** 2); return out; }
function rueB() { const v = vent(8, 617100, 340), out = new Float32Array(v.length), r = rng(617101); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.34; for (let k = 0; k < 9; k++) dansBoucle(out, osc(0.08, (t) => 900 + 700 * r() + 2400 * t, (t) => cloc(t, 0.08) * 0.09), 7.9 * r()); return out; }
function courB() { const v = vent(8, 617120, 420), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.3 + 0.1 * Math.sin((TAU * t) / 4)); } dansBoucle(out, osc(0.5, (t) => 392 + 12 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.5) * 0.05), 3.4); return out; }
function ecoleB() { const v = vent(8, 617140, 560), out = new Float32Array(v.length), r = rng(617141), f = murmure(8, 617142, 14); passeBas(f, () => 1500); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.2 + (f[i] ?? 0) * 0.3; for (let k = 0; k < 7; k++) { const a = 7.9 * r(), h = 2700 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => h + 800 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.09), a + j * 0.09); } return out; }
function chambreB() { const v = vent(8, 617160, 260), out = new Float32Array(v.length), r = rng(617161); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.34; for (let k = 0; k < 90; k++) dansBoucle(out, clic(2200 + 2200 * r(), 617170 + k, 0.0025), 7.9 * r(), 0.06 + 0.12 * r()); return out; }

export function genererFournil(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("fournil", fournilB()); w("rue", rueB()); w("cour", courB()); w("ecole", ecoleB()); w("chambre", chambreB());
  w("craque", craque()); w("croque", croque()); w("croque-mou", croqueMou()); w("souvenir-1", souvenir(0, 611300)); w("souvenir-2", souvenir(3, 611400)); w("souvenir-3", souvenir(5, 611500)); w("repli", repli()); w("bleu", bleu()); w("lueur", lueur());
  w("fete", fete()); w("chapeau", chapeau()); w("souffle", souffleF()); w("meche", meche()); w("rallume", rallume()); w("mirliton", mirliton()); w("serviette", serviette()); w("fraise", fraise()); w("serre", serre()); w("hein", hein());
  w("enseigne", enseigne()); w("grelot", grelot()); w("roue", roue()); w("pose", poseP()); w("but", but()); w("vapeur", vapeurB()); w("aie", aie()); w("glisse", glisse()); w("racle", racle());
  w("casier", casier()); w("ronde", ronde()); w("feuille", feuille()); w("boule-1", bouleN(614040, 1200)); w("boule-2", bouleN(614044, 900)); w("rires-1", rires(614050)); w("rires-2", rires(614055)); w("etoffe", etoffe());
  w("fenetre", fenetreB()); w("rond", rondB()); for (let n = 0; n < 10; n++) w(`soir-${n + 1}`, soirB(n)); w("poignee", poignee()); w("lache", lache()); w("allume", allume()); w("leve", leve()); w("coeur", coeur());
  w("sac", sacP()); w("essouffle", essouffle()); w("sonnette", sonnette()); w("porte", porteB()); for (let n = 0; n < 3; n++) w(`craie-${n + 1}`, craie(n)); w("point", point()); w("question", question());
  w("pas-1", pas(1300, 614101)); w("pas-2", pas(1600, 614105)); w("pas-mouille-1", pas(1200, 614111, 1)); w("pas-mouille-2", pas(1500, 614115, 1));
}
