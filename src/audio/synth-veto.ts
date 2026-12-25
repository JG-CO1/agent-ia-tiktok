/**
 * Bruitages du Short « Une vétérinaire prête une voix aux animaux » (veto-une-minute, monde veto) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   le sablier : retourne, allume, eteint, onde-1/2/3, grain-1/2/3, dernier, pose-verre, manivelle, prend ; Biscotte : wouf-1/2, wouf-chiot, griffes, couine, renifle, queue, colle ;
 *   cabinet : bond, gants, boite, gant, genou, front ; salle d'attente : gamelle, bulles, plouf, aile, perche ; nuit : reveil, oreiller, fenetre, bonnet, croise ; entree : valise, porte-ouvre, porte-ferme, soleil, cartable ;
 *   EFFET : armoire, penche, montee, eclate, cubes, etoiles, petits ; fin : rideau, coussin, pas-1/2, pas-chien, demi-tour, question. Boucles (8 s) : cabinet, attente, nuit, maison.
 * Générés par `npx tsx scripts/gen-sfx-veto.ts` dans video/public/sfx/veto/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
/** Du sable dans du verre : pluie de grains très fins. */
const sable = (d: number, g: number, dens: number, amp: (t: number) => number) => { const b = buf(d), r = rng(g); for (let k = 0; k < dens * d; k++) { const a = r() * (d - 0.02); ajouter(b, bande(0.012, g + 1 + k, () => 5200 + 3800 * r(), 2, (t) => expo(t, 0.003)), a, 0.5 * r() * amp(a)); } return b; };

// ------------------------------------------------------------------ LE SABLIER
/** Image 0 : le verre bascule, claque, et la lumière jaillit. */
const retourne = () => pile(1.3, [[clic(3600, 311800, 0.005), 0, 1], [cloche(1568, 0.8, VERRE, 0.2, { frappe: 0.7, brillance: 12000 }), 0, 0.8], [bande(0.22, 311801, (t) => 900 + 9000 * t, 0.9, (t) => cloc(t, 0.22) * 0.7), 0, 1], [cloche(2349, 1.0, PARTIELS_CHAUDE, 0.28, { frappe: 0.3, brillance: 12000 }), 0.1, 0.7], [cloche(3136, 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.15, 0.4], [sable(1.0, 311810, 90, (t) => expo(t, 0.5)), 0.12, 0.8]], 0.0005, 0.3);
const allume = () => pile(0.9, [[cloche(1175, 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.12 }), 0, 0.5], [cloche(1760, 0.7, PARTIELS_CHAUDE, 0.2), 0.05, 0.4], [bande(0.4, 311820, (t) => 1800 + 5000 * t, 1, (t) => cloc(t, 0.4) * 0.25), 0, 1]], 0.004, 0.25);
/** La lumière s'éteint : la même cloche, qui descend et s'étouffe. */
const eteint = () => pile(0.8, [[osc(0.5, (t) => 880 - 900 * t, (t) => att(t, 0.01) * expo(t, 0.14) * 0.5), 0, 1], [cloche(587, 0.6, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), 0, 0.5], [bande(0.3, 311830, (t) => 3600 - 9000 * t, 0.8, (t) => expo(t, 0.07) * 0.3), 0, 1]], 0.002, 0.2);
/** Petite onde de lumière qui sort du collier. */
const onde = (n: number) => { const f = [784, 880, 988][n]; return pile(0.7, [[osc(0.5, (t) => f * (1 + 0.05 * t), (t) => cloc(t, 0.5) ** 1.5 * 0.35), 0, 1], [cloche(f * 2, 0.55, PARTIELS_CHAUDE, 0.14, { frappe: 0.05 }), 0.03, 0.3]], 0.01, 0.2); };
/** Un grain tombe, tout seul, au fond du verre. */
const grain = (n: number) => { const f = [2637, 2489, 2794][n]; return pile(0.55, [[clic(6400, 311840 + n, 0.003), 0, 0.7], [cloche(f, 0.5, VERRE, 0.09, { frappe: 0.2, brillance: 12000 }), 0, 0.6], [clic(5200, 311845 + n, 0.003), 0.09, 0.3], [clic(5600, 311848 + n, 0.002), 0.14, 0.2]], 0.001, 0.15); };
const dernier = () => fondu(salle(pile(1.2, [[clic(5800, 311850, 0.004), 0, 0.8], [cloche(1976, 1.1, VERRE, 0.26, { frappe: 0.2 }), 0, 0.7], [cloche(494, 1.0, PARTIELS_CHAUDE, 0.3), 0.02, 0.4]], 0.001, 0.3), 0.35, 0.86, 0.5), 0.001, 0.5);
const poseVerre = () => pile(0.6, [[coup(180, 0.03, 90), 0, 0.9], [cloche(1319, 0.5, VERRE, 0.08, { frappe: 0.6 }), 0, 0.5], [cloche(240, 0.25, BOIS, 0.04, { frappe: 0.8 }), 0, 0.7]], 0.001, 0.12);
const manivelle = () => { const b = buf(1.0); for (let k = 0; k < 9; k++) { ajouter(b, clic(1900 + 160 * (k % 3), 311860 + k, 0.006), 0.075 * k, 0.8); ajouter(b, cloche(410 + 30 * (k % 2), 0.12, METAL, 0.02), 0.075 * k, 0.4); } ajouter(b, coup(120, 0.05, 50), 0.7, 1); ajouter(b, sable(0.35, 311880, 160, () => 1), 0.62, 0.8); return fondu(b, 0.001, 0.15); };
const prend = () => pile(0.55, [[bande(0.18, 311890, (t) => 1400 + 6000 * t, 0.9, (t) => cloc(t, 0.18) * 0.5), 0, 1], [cloche(1760, 0.4, VERRE, 0.07, { frappe: 0.5 }), 0.12, 0.6], [cloche(2093, 0.4, VERRE, 0.06), 0.18, 0.4]], 0.004, 0.12);

// ------------------------------------------------------------------ BISCOTTE (aboiements : une impulsion de gorge filtrée, jamais un mot)
const abo = (f: number, d: number, g: number, gorge: number) => { const b = osc(d, (t) => f * (1 + 0.55 * cloc(t, d * 0.8)) * (1 + 0.012 * Math.sin(TAU * 34 * t)), (t) => att(t, 0.006) * expo(t, d * 0.34), (ph) => 0.62 * scie(ph) + 0.38 * Math.sin(ph)); return pile(d + 0.12, [[b, 0, 0.55], [osc(d, (t) => f * gorge * (1 + 0.4 * cloc(t, d)), (t) => att(t, 0.004) * expo(t, d * 0.22) * 0.5), 0, 1], [bande(d * 0.8, g, (t) => 1100 + 900 * cloc(t, d), 1.1, (t) => att(t, 0.003) * expo(t, d * 0.2) * 0.9), 0, 1], [coup(f * 0.6, 0.03, 60), 0, 0.6]], 0.001, 0.07); };
const wouf = (n: number) => fondu(salle(abo([205, 190][n], [0.24, 0.27][n], 311900 + n, 3.1), 0.2, 0.78, 0.25), 0.001, 0.12);
/** Le tout petit : aigu, bref, héroïque. */
const woufChiot = () => pile(0.42, [[abo(520, 0.17, 311910, 2.6), 0, 1]], 0.001, 0.1);
const griffes = () => { const b = buf(0.5); [0, 0.06, 0.15, 0.22].forEach((a, k) => { ajouter(b, clic(3000 + 300 * k, 311920 + k, 0.004), a, 0.9); ajouter(b, coup(240, 0.01, 80), a, 0.3); }); return fondu(b, 0.001, 0.08); };
const couine = () => pile(0.75, [[osc(0.6, (t) => 760 + 260 * cloc(t, 0.6) - 120 * t, (t) => cloc(t, 0.6) ** 1.2 * 0.3 * (0.8 + 0.2 * Math.sin(TAU * 11 * t))), 0, 1], [bande(0.6, 311930, () => 1500, 1.4, (t) => cloc(t, 0.6) * 0.12), 0, 1]], 0.02, 0.15);
const renifle = () => pile(0.6, [[bande(0.13, 311940, (t) => 1500 + 3000 * t, 0.9, (t) => cloc(t, 0.13) * 0.7), 0, 1], [bande(0.13, 311941, (t) => 1700 + 3000 * t, 0.9, (t) => cloc(t, 0.13) * 0.6), 0.18, 1], [bande(0.2, 311942, (t) => 1300 - 1500 * t, 0.8, (t) => cloc(t, 0.2) * 0.4), 0.36, 1]], 0.004, 0.08);
/** La queue qui bat le bois. */
const queue = () => { const b = buf(1.5); for (let k = 0; k < 7; k++) { ajouter(b, coup(150 + 14 * (k % 2), 0.02, 60), 0.19 * k, 0.8 * (0.7 + 0.3 * cloc(k, 7))); ajouter(b, bande(0.1, 311950 + k, () => 1300, 0.8, (t) => cloc(t, 0.1) * 0.3), 0.19 * k + 0.05, 1); } return fondu(b, 0.001, 0.15); };
const colle = () => pile(0.7, [[bande(0.5, 311960, (t) => 1000 + 300 * Math.sin(TAU * 3 * t), 0.8, (t) => cloc(t, 0.5) ** 1.2 * 0.5), 0, 1], [coup(110, 0.05, 30), 0.1, 0.6]], 0.02, 0.2);

// ------------------------------------------------------------------ Le cabinet
const bond = () => pile(0.6, [[bande(0.24, 312000, (t) => 600 + 4200 * t, 0.9, (t) => cloc(t, 0.24) * 0.7), 0, 1], [coup(95, 0.05, 70), 0.36, 1], [clic(1500, 312001, 0.012), 0.36, 0.7]], 0.003, 0.12);
const boite = () => pile(0.8, [[cloche(320, 0.2, BOIS, 0.03, { frappe: 0.9 }), 0, 1], [clic(2100, 312010, 0.014), 0, 0.9], [cloche(260, 0.2, BOIS, 0.03, { frappe: 0.9 }), 0.4, 0.8], [clic(1700, 312011, 0.014), 0.4, 0.7], [cloche(290, 0.16, BOIS, 0.02), 0.55, 0.4]], 0.0005, 0.12);
/** Seize gants de caoutchouc qui battent l'air. */
const gants = () => { const b = buf(1.1), r = rng(312020); for (let k = 0; k < 16; k++) { const a = 0.85 * r() ** 0.8; ajouter(b, bande(0.07, 312021 + k, () => 1500 + 1700 * r(), 1, (t) => cloc(t, 0.07)), a, 0.4 + 0.4 * r()); if (k % 4 === 0) ajouter(b, osc(0.08, (t) => 500 + 1800 * t, (t) => cloc(t, 0.08) * 0.2), a + 0.03, 1); } return fondu(b, 0.004, 0.2); };
const gant = () => pile(0.3, [[clic(1300, 312040, 0.014), 0, 1], [coup(210, 0.014, 90), 0, 0.7], [osc(0.1, (t) => 640 - 1500 * t, (t) => expo(t, 0.03) * 0.3), 0.02, 1]], 0.001, 0.08);
const genou = () => pile(0.55, [[bande(0.34, 312050, (t) => 1400 - 1500 * t, 0.7, (t) => cloc(t, 0.34) * 0.5), 0, 1], [coup(92, 0.045, 40), 0.3, 0.8]], 0.01, 0.1);
/** Front contre front : deux fourrures, un souffle, une note très grave et chaude. */
const front = () => pile(1.4, [[bande(0.6, 312060, () => 900, 0.7, (t) => cloc(t, 0.6) ** 1.3 * 0.4), 0, 1], [coup(130, 0.04, 30), 0.05, 0.6], [nappe([mf(50), mf(57), mf(62), mf(66)], 1.3, { att: 0.25, rel: 0.6, coupe: 1800, vol: 0.5 }), 0.05, 0.8]], 0.02, 0.4);

// ------------------------------------------------------------------ La salle d'attente
const gamelle = () => pile(0.9, [[cloche(1245, 0.8, METAL, 0.14, { frappe: 0.7, brillance: 11000 }), 0, 0.8], [clic(3300, 312100, 0.006), 0, 0.7], [cloche(1318, 0.5, METAL, 0.1), 0.13, 0.4]], 0.001, 0.2);
const goutteB = (f: number) => osc(0.14, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.028));
const bulles = () => { const b = buf(0.9); [[0, 620], [0.11, 760], [0.2, 700], [0.37, 900], [0.48, 820]].forEach(([a, f], k) => ajouter(b, goutteB(f), a, 0.9 - 0.1 * k)); return fondu(salle(b, 0.2, 0.8, 0.2), 0.001, 0.15); };
const plouf = () => pile(0.55, [[bande(0.35, 312110, (t) => 900 + 900 * cloc(t, 0.35), 1.2, (t) => cloc(t, 0.35) * 0.6), 0, 1], [goutteB(520), 0.16, 0.7]], 0.006, 0.12);
const aile = () => { const b = buf(0.7); for (let k = 0; k < 3; k++) ajouter(b, bande(0.14, 312120 + k, (t) => 900 + 2600 * t, 0.8, (t) => cloc(t, 0.14)), 0.13 * k, 0.9 - 0.2 * k); ajouter(b, clic(2800, 312125, 0.006), 0.42, 0.6); return fondu(b, 0.004, 0.12); };
const perche = () => pile(0.45, [[cloche(410, 0.3, BOIS, 0.05, { frappe: 0.7 }), 0, 0.8], [clic(2600, 312130, 0.005), 0.06, 0.6], [clic(2500, 312131, 0.005), 0.14, 0.5]], 0.001, 0.1);

// ------------------------------------------------------------------ La nuit
const reveil = () => pile(0.5, [[clic(2500, 312200, 0.005), 0, 1], [coup(300, 0.014, 160), 0, 0.8], [cloche(980, 0.35, BOIS, 0.04, { frappe: 0.6 }), 0.004, 0.5], [clic(1700, 312201, 0.006), 0.05, 0.5]], 0.0005, 0.12);
const oreiller = () => pile(0.6, [[bande(0.4, 312210, (t) => 1300 - 1400 * t, 0.7, (t) => cloc(t, 0.4) ** 0.8 * 0.7), 0, 1], [coup(120, 0.04, 40), 0.18, 0.7]], 0.01, 0.12);
/** Un interrupteur, une vitre qui s'éclaire (trois hauteurs). */
const fenetre = (n: number) => pile(0.55, [[clic(2100 + 260 * n, 312220 + n, 0.006), 0, 1], [coup(190, 0.018, 110), 0, 0.6], [cloche([659, 784, 880][n], 0.45, PARTIELS_CHAUDE, 0.09, { frappe: 0.2 }), 0.02, 0.35]], 0.0005, 0.14);
const croise = () => pile(0.5, [[bande(0.2, 312230, (t) => 1100 + 2200 * t, 0.8, (t) => cloc(t, 0.2) * 0.6), 0, 1], [bande(0.16, 312231, () => 1500, 0.8, (t) => cloc(t, 0.16) * 0.5), 0.16, 1], [coup(130, 0.03, 40), 0.24, 0.6]], 0.006, 0.12);

// ------------------------------------------------------------------ L'entrée
const valise = () => pile(0.9, [[cloche(210, 0.25, BOIS, 0.045, { frappe: 0.8 }), 0, 0.9], [bande(0.3, 312300, (t) => 900 - 700 * t, 0.9, (t) => cloc(t, 0.3) * 0.35), 0.02, 1], [cloche(1720, 0.4, METAL, 0.05, { frappe: 0.5 }), 0.32, 0.4], [clic(2700, 312301, 0.006), 0.32, 0.6], [cloche(1850, 0.4, METAL, 0.05), 0.46, 0.3]], 0.001, 0.2);
const porteOuvre = () => pile(0.8, [[clic(2000, 312310, 0.008), 0, 0.9], [cloche(620, 0.25, METAL, 0.04, { frappe: 0.6 }), 0, 0.5], [osc(0.4, (t) => 330 + 210 * t + 40 * Math.sin(TAU * 6 * t), (t) => cloc(t, 0.4) * 0.1, scie), 0.1, 1], [bande(0.45, 312311, (t) => 500 + 1500 * t, 0.8, (t) => cloc(t, 0.45) * 0.4), 0.08, 1]], 0.001, 0.2);
const porteFerme = () => fondu(salle(pile(0.7, [[coup(86, 0.07, 70), 0.02, 1], [cloche(190, 0.25, BOIS, 0.05, { frappe: 0.8 }), 0.02, 0.7], [clic(1900, 312320, 0.008), 0.1, 0.8], [cloche(700, 0.2, METAL, 0.03), 0.1, 0.4]], 0.001, 0.12), 0.25, 0.82, 0.3), 0.001, 0.25);
/** Le soleil traverse le tapis : une longue note qui glisse, des poussières. */
const soleil = () => pile(1.6, [[nappe([mf(62), mf(69), mf(74)], 1.5, { att: 0.5, rel: 0.6, coupe: 2400, vol: 0.45 }), 0, 0.8], [bande(1.3, 312330, (t) => 1800 + 2600 * (t / 1.3), 1, (t) => cloc(t, 1.3) * 0.15), 0, 1]], 0.05, 0.4);
const cartable = () => pile(0.4, [[bande(0.16, 312340, () => 1900, 0.8, (t) => cloc(t, 0.16) * 0.6), 0, 1], [cloche(2200, 0.2, METAL, 0.03), 0.1, 0.3], [cloche(2450, 0.2, METAL, 0.03), 0.17, 0.25]], 0.004, 0.08);

// ------------------------------------------------------------------ L'EFFET : le cauchemar
const armoire = () => fondu(salle(pile(1.3, [[osc(0.8, (t) => 150 + 90 * cloc(t, 0.8) + 12 * Math.sin(TAU * 8 * t), (t) => cloc(t, 0.8) * 0.2, scie), 0, 1], [osc(1.1, (t) => 62 + 20 * t, (t) => cloc(t, 1.1) * 0.8), 0.1, 1], [bande(1.0, 312400, (t) => 300 + 600 * t, 0.8, (t) => cloc(t, 1.0) * 0.6), 0.05, 1]], 0.01, 0.25), 0.3, 0.86, 0.4), 0.01, 0.35);
/** Il se penche : roulement de mille cubes, tout en bas. */
const penche = () => { const b = buf(1.5), r = rng(312410); for (let k = 0; k < 70; k++) ajouter(b, cloche(130 + 170 * r(), 0.12, BOIS, 0.018, { frappe: 0.6 }), 1.3 * r(), 0.25 * r()); ajouter(b, osc(1.4, (t) => 74 - 16 * t, (t) => cloc(t, 1.4) * 0.8), 0, 1); return fondu(b, 0.02, 0.3); };
const montee = () => fondu(riser(1.0), 0.02, 0.01);
/** L'onde du petit aboiement : le grand cube éclate. */
const eclate = () => { const b = buf(2.4), r = rng(312420); ajouter(b, coup(54, 0.26, 90), 0, 1); ajouter(b, clic(2600, 312421, 0.02), 0, 0.9); ajouter(b, bande(0.7, 312422, (t) => 2600 - 2600 * t, 0.6, (t) => expo(t, 0.2)), 0, 0.8); for (let k = 0; k < 90; k++) { const a = 0.02 + 1.3 * r() ** 1.5; ajouter(b, cloche(260 + 700 * r(), 0.16, BOIS, 0.022, { frappe: 0.5 }), a, 0.32 * (1 - a / 1.6)); } ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(74)], 2.0, { att: 0.12, rel: 0.9, coupe: 3000, vol: 0.55 }), 0.1, 0.8); return fondu(b, 0.0005, 0.5); };
/** Les cubes filent par la fenêtre. */
const cubes = () => pile(1.2, [[bande(1.0, 312430, (t) => 500 + 3600 * (t / 1.0) ** 1.4, 0.8, (t) => cloc(t, 1.0) ** 0.9 * 0.7), 0, 1], [osc(0.9, (t) => 220 + 700 * t, (t) => cloc(t, 0.9) * 0.1), 0, 1]], 0.02, 0.2);
/** … et deviennent des étoiles : cascade pentatonique qui monte. */
const etoiles = () => { const b = buf(2.2); [74, 76, 78, 81, 83, 86, 88, 90, 93].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.26, { frappe: 0.1, brillance: 11000 }), 0.09 * k, 0.4 - 0.025 * k)); return fondu(salle(b, 0.35, 0.86, 0.3), 0.002, 0.5); };
/** Quatre petites pattes qui tremblent. */
const tremble = () => { const b = buf(0.95); for (let k = 0; k < 15; k++) ajouter(b, clic(2500 + 250 * (k % 3), 312440 + k, 0.004), 0.06 * k, 0.4 + 0.2 * (k % 2)); return fondu(b, 0.01, 0.12); };
const caresse = () => pile(0.7, [[bande(0.55, 312460, (t) => 1100 + 500 * Math.sin(TAU * 2 * t), 0.8, (t) => cloc(t, 0.55) * 0.5), 0, 1], [cloche(784, 0.5, PARTIELS_CHAUDE, 0.12), 0.05, 0.2]], 0.02, 0.18);

// ------------------------------------------------------------------ La fin
const rideau = () => { const b = buf(0.95); for (let k = 0; k < 8; k++) ajouter(b, cloche(1500 + 60 * k, 0.12, METAL, 0.02, { frappe: 0.4 }), 0.08 * k, 0.35); ajouter(b, bande(0.7, 312500, (t) => 1500 + 900 * t, 0.8, (t) => cloc(t, 0.7) * 0.6), 0, 1); return fondu(b, 0.01, 0.15); };
const coussin = () => pile(0.6, [[coup(100, 0.05, 40), 0, 1], [bande(0.35, 312510, (t) => 1500 - 1800 * t, 0.7, (t) => att(t, 0.01) * expo(t, 0.09) * 0.8), 0, 1]], 0.002, 0.15);
const pas = (f: number, g: number) => pile(0.2, [[coup(f, 0.022, 60), 0, 0.9], [bande(0.08, g, () => 800, 0.8, (t) => expo(t, 0.02)), 0.002, 0.7], [clic(1500, g + 1, 0.006), 0, 0.3]], 0.001, 0.05);
const pasChien = () => pile(0.2, [[clic(2900, 312530, 0.004), 0, 0.8], [clic(3200, 312531, 0.004), 0.055, 0.5], [coup(200, 0.012, 60), 0, 0.5]], 0.001, 0.05);
/** Le tout petit cauchemar se ravise : trois cubes, un « oups » de marimba. */
const demiTour = () => pile(0.9, [[pizz(67, 0.3, 1), 0, 0.7], [pizz(62, 0.3, 1), 0.16, 0.7], [bande(0.3, 312540, (t) => 1100 + 1600 * t, 0.8, (t) => cloc(t, 0.3) * 0.4), 0.26, 1], [cloche(420, 0.14, BOIS, 0.02), 0.36, 0.4], [cloche(470, 0.14, BOIS, 0.02), 0.46, 0.35], [cloche(520, 0.14, BOIS, 0.02), 0.56, 0.3]], 0.001, 0.15);
const question = () => { const b = buf(1.6); [69, 74, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
/** Le cabinet : vingt sabliers qui coulent, une horloge très loin. */
function cabinetB() { const v = vent(8, 312600, 380), out = new Float32Array(v.length), r = rng(312601); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.2; for (let k = 0; k < 700; k++) dansBoucle(out, bande(0.012, 312602 + k, () => 4800 + 3600 * r(), 2, (t) => expo(t, 0.003)), 7.98 * r(), 0.16 * r()); for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 1900 : 2300, 313310 + k, 0.004), k, 0.1); return out; }
function attenteB() { const v = vent(8, 313400, 420), m = murmure(8, 313401, 6), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.22 + (m[i] ?? 0) * 0.2; for (const [a, f] of [[0.7, 700], [0.86, 860], [3.3, 760], [5.2, 640], [5.36, 800], [6.9, 720]]) dansBoucle(out, goutteB(f), a, 0.12); for (const a of [2.1, 4.4, 6.2]) dansBoucle(out, clic(2700, 313410 + Math.round(a), 0.005), a, 0.12); return out; }
/** La nuit : le vent, un grillon régulier, la ville au loin. */
function nuitB() { const v = vent(8, 313500, 300), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR, g = Math.max(0, Math.sin(TAU * 0.5 * t)) ** 6; out[i] = v[i] * 0.42 + 0.03 * g * Math.sin(TAU * 4250 * t) * (0.5 + 0.5 * Math.sin(TAU * 28 * t)); } return out; }
function maisonB() { const v = vent(8, 313600, 520), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.24 + 0.03 * Math.sin(TAU * 50 * t) + 0.02 * Math.sin(TAU * 100 * t); } for (let k = 0; k < 8; k++) dansBoucle(out, clic(k % 2 ? 2000 : 2500, 313610 + k, 0.004), k, 0.13); for (const [a, f] of [[1.4, 3300], [1.55, 3700], [5.1, 3500], [5.24, 3900]]) dansBoucle(out, osc(0.09, (t) => f + 1500 * t, (t) => cloc(t, 0.09) * 0.06), a, 1); return out; }

export function genererVeto(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cabinet", cabinetB()); w("attente", attenteB()); w("nuit", nuitB()); w("maison", maisonB());
  w("retourne", retourne()); w("allume", allume()); w("eteint", eteint()); for (let n = 0; n < 3; n++) { w(`onde-${n + 1}`, onde(n)); w(`grain-${n + 1}`, grain(n)); w(`fenetre-${n + 1}`, fenetre(n)); } w("dernier", dernier()); w("pose-verre", poseVerre()); w("manivelle", manivelle()); w("prend", prend());
  w("wouf-1", wouf(0)); w("wouf-2", wouf(1)); w("wouf-chiot", woufChiot()); w("griffes", griffes()); w("couine", couine()); w("renifle", renifle()); w("queue", queue()); w("colle", colle());
  w("bond", bond()); w("boite", boite()); w("gants", gants()); w("gant", gant()); w("genou", genou()); w("front", front());
  w("gamelle", gamelle()); w("bulles", bulles()); w("plouf", plouf()); w("aile", aile()); w("perche", perche());
  w("reveil", reveil()); w("oreiller", oreiller()); w("croise", croise()); w("valise", valise()); w("porte-ouvre", porteOuvre()); w("porte-ferme", porteFerme()); w("soleil", soleil()); w("cartable", cartable());
  w("armoire", armoire()); w("penche", penche()); w("montee", montee()); w("eclate", eclate()); w("cubes", cubes()); w("etoiles", etoiles()); w("tremble", tremble()); w("caresse", caresse());
  w("rideau", rideau()); w("coussin", coussin()); w("pas-1", pas(118, 312520)); w("pas-2", pas(134, 312523)); w("pas-chien", pasChien()); w("demi-tour", demiTour()); w("question", question());
}
