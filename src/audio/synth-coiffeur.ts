/**
 * Bruitages du Short « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi, monde coiffeur) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   salon : ciseaux-1/2/3/4, vlan, peigne, pompe, mouche, pose, glisse, balai-1/2, souffle, miroir, clochette, porte, fige, genou, chapeau, goutte ; matin : noeud, main, parfum, pas-1/2, talon, tourne ;
 *   école et rue : rires, grille, casque, feuillage, arbre, colle, buee, oh, etoile ; maquette : rue-1/2/3 ; canapé : grelot, bulle, soupir ; cuisine : chaise, clic, serviette, sching, lampe ;
 *   calendrier : feuille, samedi ; effet : montee, meche-1/2/3/4, envol, scene, bravo, saut, reception, retour ; question. Boucles (8 s) : salon, rue, pluie, cuisine.
 * Générés par `npx tsx scripts/gen-sfx-coiffeur.ts` dans video/public/sfx/coiffeur/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, chant, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));

// ------------------------------------------------------------------ Le salon
/** Deux lames qui glissent l'une sur l'autre puis claquent : « tchk ». */
const ciseaux = (g: number, f: number) => pile(0.26, [[bande(0.075, g, (t) => 4200 + 34000 * t, 1.1, (t) => (t / 0.075) ** 1.6 * 0.8), 0, 1], [clic(6800, g + 1, 0.007), 0.072, 1], [cloche(f, 0.17, METAL, 0.026, { frappe: 0.9, brillance: 13000 }), 0.072, 0.6], [coup(520, 0.007, 300), 0.072, 0.4]], 0.001, 0.05);
/** L'attaque de la vidéo : le même claquement, énorme, avec la salle derrière. */
const vlan = () => pile(1.1, [[salle(ciseaux(301100, 2350), 0.5, 0.84, 0.6), 0, 1], [coup(92, 0.07, 110), 0.0, 0.8], [cloche(3520, 0.9, METAL, 0.2, { frappe: 0.4, brillance: 12000 }), 0.07, 0.22]], 0.0005, 0.25);
const peigne = () => { const b = buf(0.34); for (let k = 0; k < 11; k++) ajouter(b, clic(3400 + 120 * k, 301120 + k, 0.004), 0.018 * k + 0.01, 0.5); return fondu(b, 0.002, 0.06); };
const pompe = () => pile(0.6, [[bande(0.42, 301130, (t) => 2400 - 2600 * t, 0.9, (t) => att(t, 0.01) * expo(t, 0.14) * 0.6), 0, 1], [coup(110, 0.03, 60), 0, 0.6], [cloche(620, 0.2, METAL, 0.03), 0.02, 0.2]], 0.002, 0.12);
/** Une mouche : bourdonnement qui tourne, s'approche, se coupe net. */
const mouche = () => fondu(osc(0.72, (t) => 196 + 26 * Math.sin(TAU * 5.2 * t) + 40 * t, (t) => (0.12 + 0.42 * (t / 0.72)) * (0.72 + 0.28 * Math.sin(TAU * 7.5 * t)), (ph) => 0.6 * scie(ph) + 0.4 * Math.sin(2 * ph)), 0.05, 0.012);
const pose = () => pile(0.12, [[clic(2600, 301140, 0.004), 0, 1], [coup(700, 0.008, 200), 0, 0.4]], 0.001, 0.03);
/** Elle glisse : petit couinement sur une surface parfaitement lisse, qui descend. */
const glisse = () => pile(0.75, [[osc(0.55, (t) => 1750 - 1900 * t + 40 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.55) ** 0.7 * 0.34), 0, 1], [bande(0.3, 301141, (t) => 3600 - 4000 * t, 3, (t) => cloc(t, 0.3) * 0.35), 0, 1], [coup(240, 0.02, 90), 0.6, 0.7], [clic(1800, 301142, 0.008), 0.6, 0.5]], 0.004, 0.08);
const balai = (g: number, s: number) => pile(0.36, [[bande(0.32, g, (t) => 2300 + s * 2600 * t, 0.8, (t) => cloc(t, 0.32) ** 1.3 * 0.8 * (0.75 + 0.25 * Math.sin(TAU * 46 * t))), 0, 1]], 0.006, 0.06);
const souffle = () => pile(0.6, [[bande(0.52, 301150, (t) => 1500 + 1500 * cloc(t, 0.5), 0.8, (t) => cloc(t, 0.52) ** 0.8 * 0.8), 0, 1], [cloche(2900, 0.4, METAL, 0.09, { frappe: 0.1 }), 0.24, 0.22]], 0.01, 0.12);
const miroir = () => pile(0.8, [[cloche(1960, 0.7, VERRE, 0.16, { frappe: 0.3, brillance: 11000 }), 0, 0.5], [cloche(2940, 0.5, VERRE, 0.11), 0.06, 0.3], [bande(0.2, 301160, () => 6000, 1, (t) => cloc(t, 0.2) * 0.2), 0, 1]], 0.002, 0.2);
/** La clochette de la porte, secouée comme jamais. */
const clochette = () => { const b = buf(1.5); [0, 0.1, 0.19, 0.31, 0.45, 0.63, 0.86].forEach((a, k) => ajouter(b, cloche(k % 2 ? 2217 : 2489, 0.55, PARTIELS_CHAUDE, 0.12, { frappe: 0.5, brillance: 11000 }), a, 0.62 * 0.8 ** k)); return fondu(salle(b, 0.2, 0.82, 0.2), 0.001, 0.25); };
const porte = () => pile(0.8, [[bande(0.2, 301170, (t) => 500 + 2200 * t, 0.8, (t) => (t / 0.2) ** 1.4 * 0.5), 0, 1], [coup(82, 0.07, 80), 0.18, 1], [cloche(210, 0.25, BOIS, 0.04, { frappe: 0.7 }), 0.18, 0.6], [cloche(1100, 0.3, VERRE, 0.05), 0.19, 0.2]], 0.002, 0.15);
/** Tout s'arrête : un souffle aspiré, coupé net. */
const fige = () => pile(0.4, [[bande(0.3, 301180, (t) => 700 + 5200 * (t / 0.3) ** 2, 0.9, (t) => (t / 0.3) ** 2 * 0.7), 0, 1], [clic(2200, 301181, 0.008), 0.3, 0.9], [coup(170, 0.03, 60), 0.3, 0.7]], 0.004, 0.04);
const genou = () => pile(0.5, [[bande(0.32, 301190, (t) => 1500 - 1700 * t, 0.7, (t) => cloc(t, 0.32) * 0.55), 0, 1], [coup(95, 0.04, 40), 0.28, 0.7]], 0.01, 0.1);
const chapeau = () => pile(0.5, [[bande(0.42, 301195, (t) => 900 + 300 * Math.sin(TAU * 4 * t), 1, (t) => cloc(t, 0.42) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 21 * t))), 0, 1]], 0.01, 0.1);
const goutteB = (f: number) => osc(0.14, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));
const goutte = () => pile(0.6, [[salle(goutteB(720), 0.35, 0.82, 0.35), 0, 1], [salle(goutteB(980), 0.3, 0.8, 0.2), 0.12, 0.35]], 0.001, 0.15);

// ------------------------------------------------------------------ Le matin de Papi
const noeud = () => pile(0.55, [[bande(0.16, 301200, (t) => 1800 + 5000 * t, 0.9, (t) => cloc(t, 0.16) * 0.6), 0, 1], [bande(0.16, 301201, (t) => 2200 + 5000 * t, 0.9, (t) => cloc(t, 0.16) * 0.6), 0.2, 1], [pizz(76, 0.2, 1), 0.38, 0.6], [clic(2600, 301202, 0.006), 0.38, 0.5]], 0.004, 0.08);
/** Le plat de la main sur un crâne tout lisse. */
const main = () => pile(0.42, [[bande(0.3, 301210, (t) => 1200 + 1800 * t, 1.1, (t) => cloc(t, 0.3) * 0.5), 0, 1], [osc(0.22, (t) => 900 + 700 * t, (t) => cloc(t, 0.22) * 0.12), 0.08, 1], [coup(190, 0.016, 80), 0.0, 0.4]], 0.004, 0.08);
const parfum = () => pile(0.55, [[bande(0.2, 301220, () => 6200, 0.7, (t) => att(t, 0.004) * expo(t, 0.055) * 0.9), 0, 1], [cloche(2350, 0.4, VERRE, 0.08, { frappe: 0.4 }), 0.0, 0.35], [goutteB(1300), 0.05, 0.25]], 0.001, 0.12);
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1900, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
const talon = () => { const b = buf(0.75); [[0, 1], [0.12, 0.7], [0.21, 0.85], [0.42, 1], [0.5, 0.6]].forEach(([a, g], k) => { ajouter(b, coup(k % 2 ? 330 : 260, 0.012, 180), a, 0.8 * g); ajouter(b, clic(3100, 301230 + k, 0.005), a, 0.7 * g); }); return fondu(salle(b, 0.18, 0.8, 0.15), 0.001, 0.1); };
const tourne = () => pile(0.6, [[bande(0.55, 301240, (t) => 700 + 2100 * cloc(t, 0.55), 1, (t) => cloc(t, 0.55) ** 1.4 * 0.75), 0, 1]], 0.01, 0.1);

// ------------------------------------------------------------------ L'école, la rue
/** Trois fous rires sans un mot : des « a » hachés, chacun à sa hauteur. */
const rires = () => { const b = buf(1.7), r = rng(301300); for (let v = 0; v < 3; v++) { const f = [330, 415, 285][v]; for (let k = 0; k < 8; k++) { const a = 0.05 + v * 0.07 + k * (0.165 + 0.012 * v) + 0.02 * r(), d = 0.11; if (a > 1.5) break; ajouter(b, chant((t) => f * (1.16 - 0.035 * k) * (1 + 0.1 * cloc(t, d)), d, v === 2 ? "oh" : "ah", { amp: (t) => cloc(t, d) ** 0.7, souffle: 0.35, vib: 0 }), a, 0.42 * (1 - 0.06 * k)); } } return fondu(salle(b, 0.12, 0.76, 0.1), 0.004, 0.15); };
const grille = () => pile(0.9, [[osc(0.6, (t) => 420 + 160 * Math.sin(5 * t) + 90 * t, (t) => cloc(t, 0.6) * 0.16, (ph) => ((ph / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [cloche(540, 0.5, METAL, 0.1, { frappe: 0.6 }), 0.5, 0.5]], 0.02, 0.2);
/** Les coques se referment sur les oreilles : mousse, petit clic, et le monde s'étouffe. */
const casque = () => pile(0.6, [[bande(0.14, 301310, () => 700, 0.7, (t) => cloc(t, 0.14) * 0.6), 0, 1], [clic(1700, 301311, 0.008), 0.12, 0.9], [coup(120, 0.05, 60), 0.12, 0.9], [bande(0.35, 301312, (t) => 1800 - 3600 * t, 0.7, (t) => expo(t, 0.09) * 0.3), 0.13, 1]], 0.004, 0.14);
const feuillage = () => { const b = buf(0.7), r = rng(301320); for (let k = 0; k < 26; k++) ajouter(b, bande(0.05, 301321 + k, () => 3000 + 3200 * r(), 1.4, (t) => cloc(t, 0.05)), 0.6 * r(), 0.35 * (0.3 + 0.7 * r())); return fondu(b, 0.01, 0.12); };
const arbre = () => pile(0.8, [[pizz(59, 0.4, 1), 0, 0.7], [pizz(65, 0.4, 1), 0.02, 0.6], [feuillage(), 0.0, 0.8]], 0.001, 0.15);
/** Deux paumes et un nez contre une vitre. */
const colle = () => pile(0.6, [[coup(230, 0.02, 90), 0, 0.8], [coup(260, 0.02, 90), 0.05, 0.6], [osc(0.3, (t) => 980 + 900 * t + 30 * Math.sin(TAU * 31 * t), (t) => cloc(t, 0.3) * 0.16, scie), 0.12, 0.7], [cloche(820, 0.3, VERRE, 0.04), 0, 0.3]], 0.001, 0.1);
const buee = () => pile(0.75, [[bande(0.65, 301330, (t) => 900 - 350 * t, 0.7, (t) => cloc(t, 0.65) ** 0.8 * 0.5), 0, 1]], 0.03, 0.2);
/** « Oooh » de tout un trottoir. */
const oh = () => { const b = buf(1.1); [220, 262, 330, 392].forEach((f, k) => ajouter(b, chant((t) => f * (1 + 0.14 * cloc(t, 0.8)), 0.85, "oh", { amp: (t) => cloc(t, 0.85) ** 0.8, souffle: 0.3, vib: 0.004 }), 0.02 * k, 0.32)); return fondu(salle(b, 0.2, 0.8, 0.2), 0.02, 0.25); };
const etoile = () => pile(1.0, [[cloche(2637, 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.15, brillance: 12000 }), 0, 0.6], [cloche(3951, 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.1 }), 0.07, 0.4], [bande(0.5, 301340, () => 8200, 1.2, (t) => expo(t, 0.12) * 0.16), 0, 1]], 0.001, 0.3);
const rueS = (m: number) => pile(0.9, [[clic(1500, 301350 + m, 0.008), 0, 0.9], [coup(140, 0.03, 70), 0, 0.6], [cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 0.02, 0.5], [osc(0.5, () => 100, (t) => expo(t, 0.16) * 0.1, scie), 0.02, 1]], 0.001, 0.25);

// ------------------------------------------------------------------ Le canapé, la cuisine
/** La musique qui fuit d'un casque : petite boîte à rythmes de fourmi (2 s, rien d'existant). */
const grelot = () => { const b = buf(2.4); for (let k = 0; k < 15; k++) { ajouter(b, bande(0.03, 301400 + k, () => 7600, 1.2, (t) => expo(t, 0.007)), k * 0.156, k % 2 ? 0.4 : 0.7); if (k % 4 === 2) ajouter(b, bande(0.08, 301420 + k, () => 3000, 1, (t) => expo(t, 0.02)), k * 0.156, 0.7); if (k % 4 === 0) ajouter(b, osc(0.07, (t) => 640 - 1500 * t, (t) => expo(t, 0.02)), k * 0.156, 0.35); } return fondu(b, 0.02, 0.2); };
const bulle = () => pile(0.25, [[osc(0.12, (t) => 420 + 3200 * t, (t) => cloc(t, 0.12) * 0.7), 0, 1], [clic(1400, 301430, 0.005), 0.1, 0.4]], 0.002, 0.05);
const soupir = () => pile(1.0, [[bande(0.9, 301440, (t) => 1500 - 900 * t, 0.7, (t) => cloc(t, 0.9) ** 1.3 * 0.5), 0, 1]], 0.04, 0.3);
const chaise = () => pile(0.55, [[cloche(180, 0.24, BOIS, 0.04, { frappe: 0.8 }), 0, 0.9], [coup(96, 0.045, 60), 0, 0.9], [cloche(230, 0.18, BOIS, 0.03, { frappe: 0.6 }), 0.07, 0.5], [clic(1500, 301450, 0.01), 0, 0.5]], 0.001, 0.12);
const clicS = () => pile(0.4, [[clic(2300, 301460, 0.007), 0, 1], [coup(310, 0.012, 120), 0, 0.6], [clic(1500, 301461, 0.008), 0.07, 0.7], [cloche(740, 0.24, BOIS, 0.03), 0.07, 0.35]], 0.001, 0.1);
const serviette = () => pile(0.55, [[bande(0.2, 301470, (t) => 700 + 5200 * t, 0.7, (t) => (t / 0.2) ** 1.5 * 0.8), 0, 1], [coup(130, 0.03, 80), 0.19, 0.8], [bande(0.16, 301471, () => 1700, 0.8, (t) => expo(t, 0.04) * 0.7), 0.19, 1]], 0.004, 0.12);
const sching = () => pile(1.1, [[bande(0.22, 301480, (t) => 3800 + 14000 * t, 1.2, (t) => (t / 0.22) ** 1.4 * 0.5), 0, 1], [cloche(3136, 0.85, METAL, 0.22, { frappe: 0.3, brillance: 14000 }), 0.2, 0.5], [cloche(4186, 0.6, METAL, 0.14), 0.22, 0.25]], 0.004, 0.3);
const lampe = () => pile(0.5, [[clic(1900, 301490, 0.007), 0, 1], [coup(200, 0.02, 120), 0, 0.7], [cloche(880, 0.4, PARTIELS_CHAUDE, 0.08, { frappe: 0.2 }), 0.02, 0.25]], 0.001, 0.12);
const feuille = () => pile(0.24, [[bande(0.16, 301500, (t) => 2400 + 14000 * t, 0.9, (t) => cloc(t, 0.16) ** 0.8 * 0.9), 0, 1], [clic(3600, 301501, 0.005), 0.0, 0.6]], 0.001, 0.05);
const samedi = () => pile(1.6, [[cloche(196, 1.5, PARTIELS_CHAUDE, 0.45, { frappe: 0.25 }), 0, 0.7], [coup(65, 0.12, 40), 0, 0.7], [bande(0.12, 301510, () => 1500, 0.8, (t) => expo(t, 0.025) * 0.5), 0, 1]], 0.001, 0.5);

// ------------------------------------------------------------------ L'EFFET : les histoires
const montee = () => fondu(riser(1.15), 0.02, 0.01);
/** Une mèche : cascade de clochettes qui descend (gamme pentatonique), voile de lumière. */
const meche = (n: number) => { const G = [[86, 83, 81, 78, 74], [90, 86, 83, 81, 78], [88, 85, 81, 78, 76], [93, 90, 86, 83, 81]][n], b = buf(1.3); G.forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.12, brillance: 11000 }), k * 0.075, 0.42 - 0.05 * k)); ajouter(b, bande(0.8, 301600 + n, (t) => 7000 - 5200 * t, 1.1, (t) => cloc(t, 0.8) * 0.18), 0); return fondu(salle(b, 0.3, 0.84, 0.3), 0.001, 0.35); };
const envol = () => pile(2.0, [[bande(1.6, 301620, (t) => 320 + 2400 * cloc(t, 1.6), 0.7, (t) => cloc(t, 1.6) ** 1.2 * 0.8), 0, 1], [coup(52, 0.3, 40), 0.1, 0.8], [nappe([mf(50), mf(57), mf(62), mf(66)], 1.8, { att: 0.5, rel: 0.6, coupe: 2600, vol: 0.5 }), 0.1, 0.8]], 0.03, 0.4);
/** La scène s'ouvre : grand accord tenu, grosse caisse, poussière d'or. */
const scene = () => { const b = buf(2.8); ajouter(b, nappe([mf(43), mf(50), mf(59), mf(62), mf(66), mf(74)], 2.4, { att: 0.05, rel: 0.9, coupe: 3600, vol: 0.7 }), 0, 0.9); ajouter(b, coup(48, 0.28, 60), 0, 1); [74, 78, 81, 86, 90].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.15 }), 0.05 + k * 0.09, 0.22)); return fondu(salle(b, 0.35, 0.86, 0.4), 0.002, 0.7); };
const bravo = () => { const b = buf(1.9), r = rng(301640); for (let k = 0; k < 420; k++) { const a = 1.75 * r(); ajouter(b, bande(0.022, 301641 + k, () => 1100 + 1700 * r(), 1.3, (t) => expo(t, 0.006)), a, 0.3 * cloc(a + 0.2, 2.1)); } return fondu(salle(b, 0.35, 0.85, 0.2), 0.08, 0.4); };
const saut = () => pile(0.9, [[bande(0.8, 301650, (t) => 500 + 3400 * (t / 0.8), 0.9, (t) => cloc(t, 0.8) ** 0.8 * 0.7), 0, 1], [osc(0.7, (t) => 240 + 620 * t, (t) => cloc(t, 0.7) * 0.12), 0, 1]], 0.01, 0.12);
const reception = () => pile(0.6, [[coup(74, 0.09, 80), 0, 1], [cloche(150, 0.3, BOIS, 0.06, { frappe: 0.8 }), 0, 0.6], [bande(0.12, 301660, () => 1100, 0.8, (t) => expo(t, 0.03) * 0.6), 0, 1]], 0.001, 0.15);
const retour = () => pile(0.6, [[bande(0.3, 301670, (t) => 5200 - 15000 * t, 0.8, (t) => (t / 0.3) ** 1.5 * 0.6), 0, 1], [coup(110, 0.04, 60), 0.29, 0.8], [cloche(988, 0.3, PARTIELS_CHAUDE, 0.09), 0.3, 0.25]], 0.004, 0.12);
const question = () => { const b = buf(1.6); [69, 74, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
function salon() { const v = vent(8, 301700, 420), m = murmure(8, 301701, 8), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.16 + 0.03 * Math.sin(TAU * 100 * t) + 0.012 * Math.sin(TAU * 200 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 1900 : 2400, 301710 + k, 0.004), k + 0.4, 0.07); return out; }
function rueB() { const v = vent(8, 301750, 520), m = murmure(8, 301751, 12), out = new Float32Array(v.length), r = rng(301752); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + (m[i] ?? 0) * 0.26; for (let k = 0; k < 9; k++) { const a = 7.9 * r(), f = 2900 + 1500 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.06, (t) => f + 900 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.06) * 0.12), a + j * 0.09); } return out; }
function pluieB() { const v = vent(8, 301800, 2600), out = new Float32Array(v.length), r = rng(301801); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.62; for (let k = 0; k < 150; k++) dansBoucle(out, bande(0.02, 301802 + k, () => 2200 + 4200 * r(), 1.6, (t) => expo(t, 0.005)), 7.95 * r(), 0.3 * r()); for (let k = 0; k < 22; k++) dansBoucle(out, goutteB(500 + 900 * r()), 7.9 * r(), 0.1 * r()); return passeBas(out, () => 6800); }
function cuisineB() { const v = vent(8, 301850, 260), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + 0.05 * Math.sin(TAU * 50 * t) + 0.035 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 2100 : 2700, 301860 + k, 0.004), k, 0.12); return out; }

export function genererCoiffeur(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salon", salon()); w("rue", rueB()); w("pluie", pluieB()); w("cuisine", cuisineB());
  w("ciseaux-1", ciseaux(301101, 2900)); w("ciseaux-2", ciseaux(301103, 3150)); w("ciseaux-3", ciseaux(301105, 2720)); w("ciseaux-4", ciseaux(301107, 3300)); w("vlan", vlan()); w("peigne", peigne()); w("pompe", pompe());
  w("mouche", mouche()); w("pose", pose()); w("glisse", glisse()); w("balai-1", balai(301145, 1)); w("balai-2", balai(301146, -0.6)); w("souffle", souffle()); w("miroir", miroir()); w("clochette", clochette()); w("porte", porte()); w("fige", fige()); w("genou", genou()); w("chapeau", chapeau()); w("goutte", goutte());
  w("noeud", noeud()); w("main", main()); w("parfum", parfum()); w("pas-1", pas(120, 301225)); w("pas-2", pas(138, 301227)); w("talon", talon()); w("tourne", tourne());
  w("rires", rires()); w("grille", grille()); w("casque", casque()); w("feuillage", feuillage()); w("arbre", arbre()); w("colle", colle()); w("buee", buee()); w("oh", oh()); w("etoile", etoile()); w("rue-1", rueS(66)); w("rue-2", rueS(62)); w("rue-3", rueS(57));
  w("grelot", grelot()); w("bulle", bulle()); w("soupir", soupir()); w("chaise", chaise()); w("clic", clicS()); w("serviette", serviette()); w("sching", sching()); w("lampe", lampe()); w("feuille", feuille()); w("samedi", samedi());
  w("montee", montee()); for (let n = 0; n < 4; n++) w(`meche-${n + 1}`, meche(n)); w("envol", envol()); w("scene", scene()); w("bravo", bravo()); w("saut", saut()); w("reception", reception()); w("retour", retour()); w("question", question());
}
