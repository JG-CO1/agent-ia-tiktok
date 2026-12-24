/**
 * Bruitages du Short « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve, monde armoire) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   LE GESTE (toujours les mêmes, quatre fois) : doigt, projo, triangle ; petit-1…6 (six mères) ; extinction ;
 *   canyon : corde, avalanche, col, tissu-1/2, jette, ceinture ; camp : reception, tape, clic, boite, chaussette, epaule, avale, echo ; cuisine : assiette, torchon, elastique, duel, pelote ; ciel : tonnerre-1/2, courant ;
 *   rue : velo, corde-saut, crepe, roucoule, gel, plume ; armoire : portes, pas-1/2, talon-1/2, eclat-1/2, vapeur, vide, tente ; ile : carte, vague, rame, aiguilles, perroquet, bois, piece ; dome : file, metal, cabas, poli, machoire, etoile ;
 *   place : tour, epaules ; salon : cuillere, coussin, vol-1/2, fige, lunettes ; effet : montee, cape, leve, volets-1/2/3, public ; fin : baisse, tapote, bras, pose, question, miaou, trouve. Boucles (8 s) : canyon, feu, rue, mer, dome, maison.
 * Générés par `npx tsx scripts/gen-sfx-armoire.ts` dans video/public/sfx/armoire/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, chant, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
/** Un vrai triangle d'orchestre : partiels inharmoniques, très longs, attaque de baguette. */
const TRIANGLE: Partiel[] = [[1, 0.6, 1], [1.72, 0.9, 1.1], [2.41, 1, 0.9], [3.63, 0.6, 0.7], [4.9, 0.42, 0.5], [6.4, 0.25, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const etoffe = (d: number, g: number, f0: number, f1: number, a = 0.7) => bande(d, g, (t) => f0 + ((f1 - f0) * t) / d, 0.75, (t) => cloc(t, d) ** 1.2 * a * (0.78 + 0.22 * Math.sin(TAU * 31 * t)));

// ------------------------------------------------------------------ LE GESTE
const doigt = () => pile(0.3, [[bande(0.22, 471001, (t) => 900 + 9000 * t, 1.1, (t) => (t / 0.22) ** 1.6 * expo(Math.max(0, t - 0.17), 0.02) * 0.9), 0, 1], [pizz(84, 0.12, 1), 0.17, 0.35]], 0.006, 0.06);
const projo = () => pile(0.55, [[clic(2400, 471010, 0.008), 0, 1], [coup(96, 0.05, 90), 0, 1], [cloche(310, 0.2, METAL, 0.04, { frappe: 0.7 }), 0.004, 0.35], [osc(0.4, () => 120, (t) => 0.1 * att(t, 0.02) * expo(t, 0.12), scie), 0.02, 0.5]], 0.0005, 0.15);
const triangle = () => pile(2.1, [[salle(cloche(1760, 1.9, TRIANGLE, 0.62, { frappe: 0.55, brillance: 14000 }), 0.22, 0.86, 0.2), 0, 1]], 0.0005, 0.6);
const petit = (k: number) => pile(0.7, [[cloche(mf([88, 91, 86, 93, 90, 95][k]), 0.65, TRIANGLE, 0.16, { frappe: 0.5, brillance: 12000 }), 0, 1], [clic(2600, 471020 + k, 0.006), 0, 0.4], [coup(150, 0.02, 60), 0, 0.4]], 0.0005, 0.2);
/** Le projecteur s'éteint : un clac, puis un petit « ouiiin » de filament qui descend, tout penaud. */
const extinction = () => pile(1.25, [[clic(1900, 471030, 0.01), 0, 1], [coup(130, 0.04, 50), 0, 0.8], [osc(0.95, (t) => 520 * 2 ** (-1.5 * t) + 9 * Math.sin(TAU * 6 * t), (t) => att(t, 0.03) * expo(t, 0.36) * 0.4, (ph) => 0.7 * Math.sin(ph) + 0.3 * Math.sin(2 * ph)), 0.08, 1], [cloche(1175, 0.3, VERRE, 0.04), 0.02, 0.2]], 0.0005, 0.25);

// ------------------------------------------------------------------ Le canyon
/** 0,0 s : la corde file dans le descendeur, zip métallique qui dévale, attaque franche. */
const corde = () => pile(1.15, [[coup(140, 0.03, 160), 0, 0.9], [clic(3200, 471100, 0.012), 0, 1], [bande(1.0, 471101, (t) => 3400 - 1900 * t, 1.6, (t) => att(t, 0.004) * (0.85 - 0.4 * t) * (0.6 + 0.4 * Math.sin(TAU * (74 - 30 * t) * t))), 0, 1], [osc(0.95, (t) => 640 - 330 * t, (t) => att(t, 0.01) * 0.16 * (1 - t), scie), 0, 0.7]], 0.0003, 0.2);
/** Trois cents pulls d'un coup : une masse molle, profonde, qui s'écrase et retombe. */
const avalanche = () => { const b = buf(1.7), r = rng(471110); ajouter(b, bande(1.5, 471111, (t) => 260 + 900 * expo(t, 0.3), 0.6, (t) => att(t, 0.05) * expo(t, 0.55)), 0, 1.1); ajouter(b, coup(58, 0.16, 60), 0.1, 1.1); for (let k = 0; k < 16; k++) { const a = 0.05 + 1.1 * r() ** 1.3; ajouter(b, etoffe(0.16 + 0.12 * r(), 471120 + k, 700 + 900 * r(), 300, 0.7), a, 0.6 * (1 - 0.4 * a)); ajouter(b, coup(70 + 60 * r(), 0.04, 40), a + 0.06, 0.4 * (1 - 0.5 * a)); } return fondu(b, 0.004, 0.35); };
const col = () => pile(0.55, [[etoffe(0.22, 471130, 800, 3200, 0.9), 0, 1], [osc(0.16, (t) => 260 + 2300 * t, (t) => cloc(t, 0.16) * 0.7), 0.14, 0.8], [clic(1500, 471131, 0.01), 0.27, 0.8]], 0.004, 0.12);
const tissu = (g: number, m: number) => pile(0.42, [[etoffe(0.36, g, 1000 * m, 2300 * m, 0.9), 0, 1]], 0.006, 0.08);
const jette = () => pile(1.3, [[etoffe(0.3, 471140, 700, 2600, 0.9), 0, 1], [osc(1.0, (t) => 900 - 620 * t, (t) => cloc(t, 1.0) * 0.16), 0.12, 1], [coup(64, 0.08, 30), 1.05, 0.5], [etoffe(0.2, 471141, 700, 300, 0.4), 1.03, 0.6]], 0.006, 0.15);
const ceinture = () => pile(0.6, [[bande(0.5, 471150, (t) => 500 + 1500 * cloc(t, 0.5), 1, (t) => cloc(t, 0.5) ** 1.5 * 0.6), 0, 1], [cloche(1500, 0.2, METAL, 0.04, { frappe: 0.5 }), 0.24, 0.3]], 0.01, 0.12);
// ------------------------------------------------------------------ Le camp
const reception = () => pile(0.5, [[coup(88, 0.06, 80), 0, 1], [etoffe(0.2, 471200, 900, 400, 0.6), 0, 0.9], [cloche(1900, 0.15, METAL, 0.03, { frappe: 0.6 }), 0.03, 0.25], [cloche(2300, 0.15, METAL, 0.03, { frappe: 0.6 }), 0.09, 0.2]], 0.001, 0.12);
const tape = () => pile(0.3, [[coup(420, 0.02, 160), 0, 1], [cloche(780, 0.2, BOIS, 0.03, { frappe: 0.8 }), 0, 0.6], [clic(2400, 471210, 0.006), 0, 0.6]], 0.0005, 0.08);
const clicL = () => pile(0.4, [[clic(4200, 471220, 0.004), 0, 1], [clic(2600, 471221, 0.006), 0.045, 0.9], [cloche(2637, 0.35, VERRE, 0.07, { frappe: 0.3 }), 0.05, 0.4]], 0.0005, 0.12);
const boite = () => pile(0.35, [[cloche(190, 0.25, BOIS, 0.04, { frappe: 0.7 }), 0, 1], [bande(0.12, 471230, () => 1300, 0.8, (t) => expo(t, 0.03) * 0.5), 0, 1]], 0.001, 0.1);
const chaussette = () => pile(0.4, [[pizz(67, 0.25, 1), 0, 0.7], [etoffe(0.2, 471240, 1400, 2400, 0.4), 0, 1], [pizz(63, 0.25, 1), 0.14, 0.7]], 0.002, 0.1);
const epaule = () => pile(0.55, [[coup(135, 0.035, 50), 0, 1], [etoffe(0.12, 471250, 1100, 500, 0.6), 0, 0.8], [coup(130, 0.035, 50), 0.2, 0.75], [etoffe(0.12, 471251, 1100, 500, 0.6), 0.2, 0.6]], 0.001, 0.12);
const avale = () => pile(0.5, [[osc(0.13, (t) => 230 - 700 * t, (t) => cloc(t, 0.13) * 0.8), 0, 1], [osc(0.12, (t) => 150 + 1700 * t, (t) => cloc(t, 0.12) * 0.7), 0.15, 1], [clic(900, 471260, 0.01), 0.14, 0.5]], 0.004, 0.12);
/** L'écho du canyon : le souffle d'un cri sans voix, trois fois plus loin. */
const echo = () => { const b = buf(2.2); [0, 0.42, 0.86].forEach((a, k) => ajouter(b, bande(0.6, 471270 + k, (t) => 900 - 300 * t, 1.5, (t) => cloc(t, 0.6) ** 1.3), a, 0.7 * 0.5 ** k)); return fondu(salle(b, 0.4, 0.88, 0.4), 0.03, 0.6); };
// ------------------------------------------------------------------ La cuisine, le duel
const assiette = () => { const b = buf(0.9); for (let k = 0; k < 3; k++) { ajouter(b, osc(0.2, (t) => 1500 + 500 * t + 60 * k, (t) => cloc(t, 0.2) * 0.12), 0.27 * k, 1); ajouter(b, etoffe(0.22, 471300 + k, 1600, 2600, 0.5), 0.27 * k, 1); } return fondu(b, 0.01, 0.15); };
const torchon = () => pile(0.45, [[bande(0.16, 471310, (t) => 900 + 6000 * t, 1, (t) => (t / 0.16) ** 1.5 * 0.7), 0, 1], [clic(2100, 471311, 0.012), 0.16, 1], [coup(170, 0.02, 80), 0.16, 0.6]], 0.004, 0.12);
/** La musique du duel : une corde qui glisse, une cloche lointaine, un coup de caisse (motif original de trois notes). */
const duel = () => pile(2.6, [[salle(osc(1.2, (t) => mf(57 + 5 * Math.min(1, t / 0.12)) * (1 + 0.004 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.006) * expo(t, 0.5) * 0.5, (ph) => 0.6 * Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.18 * scie(ph)), 0.4, 0.86, 0.4), 0, 1], [salle(osc(1.3, (t) => mf(61 - 2 * Math.min(1, t / 0.5)) * (1 + 0.005 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.006) * expo(t, 0.5) * 0.5, (ph) => 0.6 * Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.18 * scie(ph)), 0.4, 0.86, 0.4), 0.72, 1], [cloche(220, 2.2, PARTIELS_CHAUDE, 0.8, { frappe: 0.3 }), 1.42, 0.7], [coup(62, 0.14, 40), 0, 0.8], [coup(62, 0.14, 40), 1.42, 0.8]], 0.002, 0.5);
const pelote = () => { const b = buf(1.1); for (let k = 0; k < 5; k++) { ajouter(b, coup(180 + 14 * k, 0.02, 50), 0.2 * k + 0.02, 0.5); ajouter(b, etoffe(0.16, 471320 + k, 900, 1700, 0.45), 0.2 * k, 0.8); } return fondu(b, 0.01, 0.2); };
/** Le tonnerre au loin : un craquement mou puis un long roulement. */
const tonnerre = (g: number, s: number) => { const b = buf(2.6), r = rng(g); ajouter(b, bruit(2.5, g, (t) => 160 + 1500 * expo(t, 0.09), (t) => att(t, 0.004) * (0.8 * expo(t, 0.5) + 0.35 * expo(t, 1.1)) * (0.75 + 0.25 * Math.sin(TAU * 7 * t + 3 * Math.sin(TAU * 2.3 * t)))), 0, 1.4 * s); for (let k = 0; k < 5; k++) ajouter(b, coup(42 + 18 * r(), 0.2, 30), 0.05 + 0.32 * k * (0.7 + 0.5 * r()), 0.6 * (1 - 0.13 * k)); return fondu(b, 0.002, 0.8); };
const courant = () => pile(1.1, [[bande(1.0, 471340, (t) => 400 + 900 * cloc(t, 1.0), 2.2, (t) => cloc(t, 1.0) * 0.8), 0, 1]], 0.05, 0.3);
// ------------------------------------------------------------------ La ville
const velo = () => { const b = buf(1.0); for (let k = 0; k < 14; k++) ajouter(b, clic(3000 + 60 * k, 471400 + k, 0.004), 0.02 + 0.062 * k, 0.5); ajouter(b, cloche(2093, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4 }), 0.05, 0.55); ajouter(b, cloche(2093, 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.4 }), 0.17, 0.5); return fondu(b, 0.002, 0.2); };
const cordeSaut = () => pile(0.75, [[bande(0.2, 471420, (t) => 900 + 3000 * cloc(t, 0.2), 1.2, (t) => cloc(t, 0.2) * 0.7), 0, 1], [clic(1500, 471421, 0.01), 0.2, 0.9], [bande(0.2, 471422, (t) => 900 + 3000 * cloc(t, 0.2), 1.2, (t) => cloc(t, 0.2) * 0.7), 0.4, 1], [clic(1500, 471423, 0.01), 0.6, 0.9]], 0.004, 0.08);
const crepe = () => pile(0.5, [[cloche(900, 0.3, METAL, 0.05, { frappe: 0.6 }), 0, 0.7], [bande(0.35, 471430, (t) => 900 + 2600 * t, 1, (t) => cloc(t, 0.35) * 0.6), 0.04, 1]], 0.001, 0.1);
/** Un « rrrou » de pigeon qui reste coincé. */
const roucoule = () => pile(0.75, [[osc(0.5, (t) => 330 + 70 * Math.sin(TAU * 2 * t), (t) => cloc(t, 0.5) * 0.7 * (0.55 + 0.45 * Math.sin(TAU * 24 * t)), (ph) => Math.sin(ph) + 0.25 * Math.sin(2 * ph)), 0, 1], [osc(0.1, (t) => 420 + 900 * t, (t) => cloc(t, 0.1) * 0.6), 0.55, 0.9]], 0.01, 0.08);
/** La ville se fige : tout est aspiré, puis un « tink » suspendu. */
const gel = () => pile(1.6, [[bande(0.32, 471440, (t) => 500 + 6500 * (t / 0.32) ** 2, 0.9, (t) => (t / 0.32) ** 2 * 0.8), 0, 1], [clic(2200, 471441, 0.01), 0.32, 1], [coup(150, 0.05, 60), 0.32, 0.9], [salle(cloche(2637, 1.1, VERRE, 0.36, { frappe: 0.2 }), 0.4, 0.88, 0.3), 0.33, 0.45], [salle(cloche(3951, 0.9, VERRE, 0.26, { frappe: 0.1 }), 0.4, 0.88, 0.3), 0.37, 0.25]], 0.004, 0.5);
const plume = () => pile(0.6, [[bande(0.5, 471450, () => 5200, 1.4, (t) => cloc(t, 0.5) * 0.3 * (0.6 + 0.4 * Math.sin(TAU * 13 * t))), 0, 1], [cloche(3136, 0.4, VERRE, 0.09), 0.1, 0.25]], 0.02, 0.15);
// ------------------------------------------------------------------ L'armoire
/** Les battants : un long grincement de bois, énorme, et la lumière qui entre. */
const portes = () => pile(1.7, [[salle(osc(0.95, (t) => 92 + 46 * Math.sin(3.1 * t) + 38 * t, (t) => cloc(t, 0.95) ** 0.7 * 0.5, (ph) => ((ph / TAU) % 1) ** 5 * 2.2 - 0.4), 0.4, 0.86, 0.3), 0, 1], [coup(54, 0.18, 40), 0.02, 1], [bande(1.2, 471500, (t) => 700 + 1900 * t, 0.7, (t) => cloc(t, 1.2) * 0.45), 0.15, 1], [nappe([mf(60), mf(67), mf(72)], 1.3, { att: 0.25, rel: 0.6, vol: 0.5 }), 0.2, 0.7]], 0.004, 0.4);
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 70), 0, 0.9], [clic(1900, g, 0.007), 0, 0.5], [bande(0.07, g + 1, () => 900, 0.8, (t) => expo(t, 0.018)), 0.004, 0.5]], 0.001, 0.05);
const talon = (g: number) => pile(0.32, [[salle(pile(0.12, [[coup(300, 0.012, 200), 0, 1], [clic(3100, g, 0.005), 0, 0.9]]), 0.3, 0.8, 0.18), 0, 1]], 0.0005, 0.1);
const eclat = (m: number) => pile(0.8, [[cloche(mf(m), 0.7, VERRE, 0.16, { frappe: 0.2, brillance: 12000 }), 0, 0.7], [cloche(mf(m + 7), 0.6, VERRE, 0.13, { frappe: 0.1 }), 0.05, 0.5], [bande(0.3, 471520 + m, () => 7000, 1, (t) => cloc(t, 0.3) * 0.2), 0, 1]], 0.001, 0.25);
const vapeur = () => pile(0.8, [[bande(0.7, 471530, () => 5200, 0.6, (t) => att(t, 0.01) * expo(t, 0.2) * 0.9), 0, 1], [coup(160, 0.03, 30), 0, 0.4]], 0.002, 0.2);
/** Son visage se vide : une note qui se dégonfle. */
const vide = () => pile(1.1, [[osc(0.95, (t) => 440 * 2 ** (-1.1 * t), (t) => att(t, 0.03) * expo(t, 0.4) * 0.5, (ph) => Math.sin(ph) + 0.3 * Math.sin(3 * ph) * 0.4), 0, 1], [pizz(48, 0.4, 1), 0.7, 0.6]], 0.01, 0.2);
const tente = () => pile(0.5, [[etoffe(0.2, 471540, 800, 2400, 0.9), 0, 1], [osc(0.28, (t) => 190 + 60 * Math.sin(TAU * 22 * t) * expo(t, 0.1), (t) => att(t, 0.003) * expo(t, 0.09) * 0.8), 0.06, 1]], 0.002, 0.12);
// ------------------------------------------------------------------ L'île
const carte = () => pile(0.6, [[bande(0.45, 471600, (t) => 2200 + 2600 * cloc(t, 0.45), 0.8, (t) => cloc(t, 0.45) * 0.7 * (0.6 + 0.4 * Math.sin(TAU * 27 * t))), 0, 1], [clic(1800, 471601, 0.01), 0.42, 0.7]], 0.006, 0.1);
const vague = () => pile(1.9, [[bande(1.7, 471610, (t) => 420 + 1500 * cloc(t, 1.7) ** 2, 0.6, (t) => cloc(t, 1.7) ** 1.4 * 0.8), 0, 1]], 0.05, 0.5);
const rame = () => pile(0.7, [[bande(0.4, 471620, (t) => 900 - 900 * t, 0.8, (t) => att(t, 0.01) * expo(t, 0.12) * 0.8), 0, 1], [cloche(170, 0.3, BOIS, 0.05, { frappe: 0.6 }), 0.24, 0.9], [clic(1300, 471621, 0.01), 0.25, 0.5]], 0.004, 0.15);
const aiguilles = () => { const b = buf(0.8); for (let k = 0; k < 7; k++) ajouter(b, cloche(1850 + 240 * (k % 2), 0.09, BOIS, 0.014, { frappe: 0.8 }), 0.02 + 0.105 * k, 0.7); return fondu(b, 0.001, 0.08); };
/** Le perroquet : un « crrâk » vexé, sans un mot. */
const perroquet = () => pile(0.6, [[osc(0.24, (t) => 780 + 520 * cloc(t, 0.24), (t) => cloc(t, 0.24) ** 0.6 * 0.6 * (0.5 + 0.5 * Math.sin(TAU * 62 * t)), scie), 0, 1], [osc(0.16, (t) => 1080 - 1200 * t, (t) => cloc(t, 0.16) * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 58 * t)), scie), 0.27, 1]], 0.004, 0.08);
const bois = () => pile(0.5, [[osc(0.32, (t) => 210 + 60 * Math.sin(9 * t), (t) => cloc(t, 0.32) * 0.25, (ph) => ((ph / TAU) % 1) ** 5 * 2 - 0.4), 0, 1], [cloche(150, 0.2, BOIS, 0.05, { frappe: 0.7 }), 0.28, 0.9]], 0.006, 0.1);
const piece = () => { const b = buf(0.9); [0, 0.09, 0.16, 0.24, 0.37].forEach((a, k) => ajouter(b, cloche([2349, 2793, 2637, 3136, 2349][k], 0.35, METAL, 0.06, { frappe: 0.5 }), a, 0.6 * 0.86 ** k)); return fondu(b, 0.0005, 0.2); };
// ------------------------------------------------------------------ L'observatoire
const file = () => pile(0.75, [[cloche(1046, 0.5, PARTIELS_CHAUDE, 0.15, { frappe: 0.3 }), 0, 0.8], [cloche(784, 0.6, PARTIELS_CHAUDE, 0.18, { frappe: 0.3 }), 0.17, 0.8]], 0.001, 0.2);
const metal = () => pile(1.4, [[salle(osc(0.9, (t) => 74 + 22 * t + 3 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.9) * 0.4, scie), 0.4, 0.86, 0.3), 0, 0.7], [cloche(196, 1.0, METAL, 0.2, { frappe: 0.5 }), 0.8, 0.7], [coup(58, 0.1, 30), 0.8, 0.8]], 0.03, 0.35);
const cabas = () => { const b = buf(1.1), r = rng(471700); for (let k = 0; k < 17; k++) { ajouter(b, clic(1500 + 500 * r(), 471701 + k, 0.006), 0.062 * k + 0.012 * r(), 0.55); ajouter(b, coup(210, 0.01, 60), 0.062 * k, 0.35); } ajouter(b, osc(0.9, (t) => 1900 + 160 * Math.sin(TAU * 4 * t), (t) => 0.05 * (0.5 + 0.5 * Math.sin(TAU * 4 * t))), 0, 1); return fondu(b, 0.01, 0.15); };
/** Deux petites notes polies, un vibraphone de salon. */
const poli = () => pile(0.9, [[cloche(mf(76), 0.6, PARTIELS_CHAUDE, 0.2, { frappe: 0.15 }), 0, 0.8], [cloche(mf(83), 0.7, PARTIELS_CHAUDE, 0.24, { frappe: 0.15 }), 0.13, 0.8], [osc(0.4, (t) => 700 + 30 * Math.sin(TAU * 8 * t), (t) => cloc(t, 0.4) * 0.12), 0.1, 1]], 0.001, 0.3);
const machoire = () => pile(0.7, [[osc(0.2, (t) => 900 - 3300 * t, (t) => cloc(t, 0.2) * 0.6), 0, 1], [coup(105, 0.06, 70), 0.19, 1], [cloche(300, 0.25, BOIS, 0.04, { frappe: 0.8 }), 0.19, 0.7]], 0.002, 0.15);
const etoile = () => pile(0.9, [[osc(0.6, (t) => 3400 - 2700 * t, (t) => cloc(t, 0.6) * 0.16), 0, 1], [cloche(3136, 0.6, VERRE, 0.12), 0.1, 0.4], [cloche(3951, 0.5, VERRE, 0.1), 0.22, 0.3]], 0.01, 0.25);
// ------------------------------------------------------------------ La place
const tour = () => pile(0.95, [[bande(0.85, 471800, (t) => 600 + 1900 * cloc(t, 0.85), 1.1, (t) => cloc(t, 0.85) * 0.7 * (0.6 + 0.4 * Math.sin(TAU * 5 * t))), 0, 1]], 0.02, 0.15);
/** Sept haussements d'épaules en un seul « pof ». */
const epaules = () => pile(0.8, [[etoffe(0.2, 471810, 900, 2100, 1), 0, 1], [coup(120, 0.05, 60), 0.12, 0.9], [pizz(60, 0.3, 1), 0.12, 0.7], [pizz(67, 0.3, 1), 0.12, 0.5], [etoffe(0.26, 471811, 1500, 600, 0.6), 0.36, 0.8]], 0.004, 0.2);
// ------------------------------------------------------------------ Le salon
const cuillere = () => pile(0.4, [[cloche(1760, 0.3, METAL, 0.05, { frappe: 0.5 }), 0, 0.6], [clic(3600, 471900, 0.004), 0, 0.6], [cloche(620, 0.2, VERRE, 0.05), 0.01, 0.4]], 0.0005, 0.1);
const coussin = () => pile(0.5, [[etoffe(0.26, 471910, 500, 1500, 0.9), 0, 1], [coup(92, 0.05, 40), 0.24, 0.9], [etoffe(0.14, 471911, 1200, 400, 0.6), 0.24, 0.8]], 0.005, 0.12);
const vol = (g: number, m: number) => pile(0.6, [[bande(0.3, g, (t) => (700 + 2600 * t) * m, 1, (t) => cloc(t, 0.3) * 0.7), 0, 1], [coup(110 * m, 0.05, 50), 0.34, 0.9], [clic(1200 * m, g + 1, 0.014), 0.34, 0.6]], 0.005, 0.12);
const fige = () => pile(0.5, [[bande(0.26, 471930, (t) => 700 + 5200 * (t / 0.26) ** 2, 0.9, (t) => (t / 0.26) ** 2 * 0.7), 0, 1], [clic(2200, 471931, 0.008), 0.26, 0.9], [pizz(79, 0.2, 1), 0.26, 0.6]], 0.004, 0.08);
const lunettes = () => pile(1.0, [[cloche(2637, 0.8, VERRE, 0.2, { frappe: 0.3 }), 0, 0.7], [cloche(3520, 0.7, VERRE, 0.16, { frappe: 0.1 }), 0.07, 0.5], [bande(0.4, 471940, () => 6800, 1, (t) => cloc(t, 0.4) * 0.18), 0, 1]], 0.001, 0.3);
// ------------------------------------------------------------------ L'EFFET
const montee = () => fondu(riser(1.35, true), 0.05, 0.004);
const cape = () => { const b = buf(1.9); ajouter(b, bande(1.8, 471950, (t) => 420 + 800 * cloc(t, 1.8), 0.8, (t) => cloc(t, 1.8) * 0.7), 0, 1); for (let k = 0; k < 8; k++) ajouter(b, etoffe(0.17, 471951 + k, 600, 1700, 0.8), 0.12 + 0.2 * k, 0.75 * (1 - 0.05 * k)); return fondu(b, 0.05, 0.35); };
const leve = () => pile(1.6, [[nappe([mf(48), mf(55), mf(60), mf(64)], 1.5, { att: 0.35, rel: 0.6, vol: 0.9 }), 0, 1], [coup(52, 0.25, 30), 0, 0.9]], 0.01, 0.4);
/** Trois volées de volets, l'une plus haute que l'autre : clac, clac, clac. */
const volets = (g: number, m: number) => { const b = buf(0.7), r = rng(g); for (let k = 0; k < 5; k++) { const a = 0.02 + 0.09 * k + 0.02 * r(); ajouter(b, cloche(230 * m * (0.9 + 0.25 * r()), 0.18, BOIS, 0.03, { frappe: 0.8 }), a, 0.7); ajouter(b, clic(1500 * m, g + k, 0.01), a, 0.6); ajouter(b, coup(120 * m, 0.02, 60), a, 0.45); } return fondu(salle(b, 0.15, 0.78, 0.1), 0.001, 0.15); };
const public_ = () => { const b = buf(1.5); [262, 330, 392, 294, 349].forEach((f, k) => ajouter(b, chant((t) => f * (1 + 0.07 * cloc(t, 1.2)), 1.2, k % 2 ? "oh" : "ah", { amp: (t) => cloc(t, 1.2) ** 0.8, souffle: 0.5, vib: 0.05 }), 0.03 * k, 0.28)); return fondu(salle(b, 0.25, 0.82, 0.2), 0.05, 0.35); };
// ------------------------------------------------------------------ La fin
const baisse = () => pile(0.5, [[osc(0.2, (t) => 1500 - 2800 * t, (t) => cloc(t, 0.2) * 0.4), 0, 1], [clic(3200, 471960, 0.005), 0.2, 0.9], [cloche(2093, 0.25, VERRE, 0.05), 0.2, 0.3]], 0.004, 0.12);
const tapote = () => pile(0.55, [[coup(230, 0.018, 80), 0, 0.9], [bande(0.06, 471970, () => 1400, 0.8, (t) => expo(t, 0.014) * 0.8), 0, 1], [coup(240, 0.018, 80), 0.21, 0.8], [bande(0.06, 471971, () => 1400, 0.8, (t) => expo(t, 0.014) * 0.8), 0.21, 0.85]], 0.0005, 0.1);
const bras = () => pile(0.4, [[bande(0.32, 471980, (t) => 700 + 2400 * t, 1, (t) => cloc(t, 0.32) ** 1.3 * 0.8), 0, 1]], 0.006, 0.08);
const pose = () => pile(0.35, [[coup(160, 0.03, 40), 0, 0.8], [etoffe(0.16, 471990, 1200, 500, 0.8), 0, 1], [pizz(72, 0.2, 1), 0.02, 0.4]], 0.001, 0.1);
const question = () => pile(0.8, [[pizz(72, 0.35, 1), 0, 0.8], [pizz(79, 0.4, 1), 0.14, 0.8], [cloche(mf(91), 0.5, PARTIELS_CHAUDE, 0.12), 0.28, 0.35]], 0.001, 0.25);
/** Le chat : un « mrrou » interrogatif, synthétique, sans un mot. */
const miaou = () => pile(0.7, [[osc(0.55, (t) => 520 + 330 * cloc(t, 0.5) + 14 * Math.sin(TAU * 28 * t) * expo(t, 0.14), (t) => cloc(t, 0.55) ** 0.7 * 0.5, (ph) => 0.6 * Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph)), 0, 1]], 0.01, 0.12);
const trouve = () => pile(1.1, [[pizz(72, 0.25, 1), 0, 0.7], [pizz(76, 0.25, 1), 0.09, 0.7], [pizz(79, 0.25, 1), 0.18, 0.7], [cloche(mf(84), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.2 }), 0.27, 0.8]], 0.001, 0.3);

// ------------------------------------------------------------------ Ambiances en boucle (8 s)
function boucleur(src: Float32Array, sec = 8, f = 0.6) { const n = Math.round(sec * SR), k = Math.round(f * SR), b = src.slice(0, n), r = new Float32Array(n); r.set(b); for (let i = 0; i < k; i++) { const u = i / k; r[i] = b[i] * Math.sqrt(u) + (src[n + i] ?? b[n - k + i]) * Math.sqrt(1 - u); } return r; }
const bCanyon = () => { const b = boucleur(vent(9, 472001, 420)), r = rng(472002); for (let k = 0; k < 11; k++) dansBoucle(b, etoffe(0.3 + 0.2 * r(), 472010 + k, 700 + 500 * r(), 1500, 0.5), 8 * r(), 0.35); return b; };
const bFeu = () => { const b = boucleur(bruit(9, 472101, () => 700, () => 0.16)), r = rng(472102); for (let k = 0; k < 64; k++) dansBoucle(b, clic(1400 + 3200 * r(), 472110 + k, 0.004 + 0.008 * r()), 8 * r(), 0.25 + 0.6 * r() ** 2); return b; };
const bRue = () => { const b = boucleur(murmure(9, 472201, 14)), r = rng(472202); const e = boucleur(bruit(9, 472203, () => 3400, () => 0.12)); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.6 + e[i]; for (let k = 0; k < 9; k++) { const f = 3000 + 1300 * r(); dansBoucle(b, osc(0.09, (t) => f + 2600 * t, (t) => cloc(t, 0.09) * 0.2), 8 * r()); } return b; };
const bMer = () => { const s = bruit(9, 472301, (t) => 700 + 500 * Math.sin((TAU * t) / 4), (t) => 0.32 + 0.24 * Math.sin((TAU * t) / 4)), b = boucleur(s), r = rng(472302); for (let k = 0; k < 4; k++) { const f = 1500 + 300 * r(); dansBoucle(b, osc(0.32, (t) => f - 500 * t + 120 * Math.sin(TAU * 7 * t), (t) => cloc(t, 0.32) * 0.09, scie), 1 + 1.9 * k); } return b; };
const bDome = () => { const s = passeBas(bruit(9, 472401, () => 260, () => 0.7), () => 420), b = boucleur(s), r = rng(472402); for (let i = 0; i < b.length; i++) b[i] += 0.06 * Math.sin((TAU * 100 * i) / SR) + 0.03 * Math.sin((TAU * 150 * i) / SR); for (let k = 0; k < 10; k++) dansBoucle(b, osc(0.05, () => 1300 + 500 * Math.round(3 * r()), (t) => cloc(t, 0.05) * 0.12), 8 * r()); return b; };
const bMaison = () => { const b = boucleur(bruit(9, 472501, () => 480, () => 0.16)); for (let k = 0; k < 8; k++) { dansBoucle(b, clic(2600, 472510 + k, 0.004), k, 0.35); dansBoucle(b, coup(900, 0.006, 100), k, 0.12); } return b; };

export function genererArmoire(dir: string) {
  const S: Array<[string, Float32Array, number]> = [
    ["doigt", doigt(), 0.7], ["projo", projo(), 0.7], ["triangle", triangle(), 0.7], ...[0, 1, 2, 3, 4, 5].map((k) => [`petit-${k + 1}`, petit(k), 0.68] as [string, Float32Array, number]), ["extinction", extinction(), 0.7],
    ["corde", corde(), 0.72], ["avalanche", avalanche(), 0.72], ["col", col(), 0.7], ["tissu-1", tissu(471160, 1), 0.68], ["tissu-2", tissu(471170, 0.8), 0.68], ["jette", jette(), 0.7], ["ceinture", ceinture(), 0.66],
    ["reception", reception(), 0.7], ["tape", tape(), 0.7], ["clic", clicL(), 0.7], ["boite", boite(), 0.7], ["chaussette", chaussette(), 0.68], ["epaule", epaule(), 0.7], ["avale", avale(), 0.7], ["echo", echo(), 0.66],
    ["assiette", assiette(), 0.66], ["torchon", torchon(), 0.7], ["duel", duel(), 0.7], ["pelote", pelote(), 0.66], ["tonnerre-1", tonnerre(471330, 1), 0.72], ["tonnerre-2", tonnerre(471335, 1.1), 0.72], ["courant", courant(), 0.66],
    ["velo", velo(), 0.68], ["corde-saut", cordeSaut(), 0.68], ["crepe", crepe(), 0.68], ["roucoule", roucoule(), 0.68], ["gel", gel(), 0.7], ["plume", plume(), 0.6],
    ["portes", portes(), 0.72], ["pas-1", pas(150, 471510), 0.68], ["pas-2", pas(132, 471513), 0.68], ["talon-1", talon(471516), 0.7], ["talon-2", talon(471518), 0.7], ["eclat-1", eclat(88), 0.66], ["eclat-2", eclat(91), 0.66], ["vapeur", vapeur(), 0.66], ["vide", vide(), 0.68], ["tente", tente(), 0.7],
    ["carte", carte(), 0.68], ["vague", vague(), 0.66], ["rame", rame(), 0.7], ["aiguilles", aiguilles(), 0.66], ["perroquet", perroquet(), 0.66], ["bois", bois(), 0.7], ["piece", piece(), 0.68],
    ["file", file(), 0.68], ["metal", metal(), 0.7], ["cabas", cabas(), 0.68], ["poli", poli(), 0.68], ["machoire", machoire(), 0.7], ["etoile", etoile(), 0.62], ["tour", tour(), 0.68], ["epaules", epaules(), 0.7],
    ["cuillere", cuillere(), 0.66], ["coussin", coussin(), 0.7], ["vol-1", vol(471920, 1), 0.7], ["vol-2", vol(471923, 1.4), 0.7], ["fige", fige(), 0.7], ["lunettes", lunettes(), 0.66],
    ["montee", montee(), 0.7], ["cape", cape(), 0.7], ["leve", leve(), 0.7], ["volets-1", volets(471955, 1), 0.7], ["volets-2", volets(471965, 1.25), 0.7], ["volets-3", volets(471975, 1.5), 0.7], ["public", public_(), 0.68],
    ["baisse", baisse(), 0.68], ["tapote", tapote(), 0.7], ["bras", bras(), 0.68], ["pose", pose(), 0.7], ["question", question(), 0.66], ["miaou", miaou(), 0.64], ["trouve", trouve(), 0.68],
    ["b-canyon", bCanyon(), 0.6], ["b-feu", bFeu(), 0.6], ["b-rue", bRue(), 0.6], ["b-mer", bMer(), 0.6], ["b-dome", bDome(), 0.6], ["b-maison", bMaison(), 0.6],
  ];
  for (const [n, b, p] of S) ecrireSfx(dir, n, b, p);
}
