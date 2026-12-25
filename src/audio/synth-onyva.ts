/**
 * Bruitages du Short « On y va » (humour-on-y-va, monde onyva) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   ouverture : thermo, glisse, goutte, horloge ; doudoune : tissu, pompon, echarpe, pchit, chamallow ; les trois « bon » : claque-1/2/3, fauteuil ; couloir : zoom, tasse, toise, barbe, craie, etal, tir, arret, croque, cles ;
 *   deux secondes : tombe, ouf, surgit, zip, siege ; la poignée : silence, choeur, montee, poignee, leve, coupe, vague, larme ; la voiture : portiere, moteur, chausson-1/2, vitre, sursis, manivelle, ding, ressort, calendrier ;
 *   la fin : pile, bonnet, raquette, tape, regard, porte, duffle, doigt, question, pas-1/2. Boucles (8 s) : invites, couloir, allee, four.
 * Générés par `npx tsx scripts/gen-sfx-onyva.ts` dans video/public/sfx/onyva/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, pizz, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const cran = (p: number) => (ph: number) => ((ph / TAU) % 1) ** p * 2 - 0.45;
const rond = (ph: number) => Math.sin(ph) + 0.24 * Math.sin(3 * ph) + 0.1 * Math.sin(5 * ph);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const note = (m: number, d: number) => osc(d, () => mf(m), (t) => att(t, 0.004) * Math.min(1, (d - t) / 0.025), rond);

// ------------------------------------------------------------------ Ouverture
const eclat = (g: number, n: number, d: number) => { const r = rng(g), b = buf(d + 0.3); for (let k = 0; k < n; k++) ajouter(b, cloche(2200 + 3400 * r(), 0.3, VERRE, 0.05 + 0.05 * r(), { frappe: 0.3 }), d * r() ** 1.7, 0.42 * (0.4 + 0.6 * r())); return b; };
/** Le thermomètre éclate : attaque franche à 0,0 s, verre, puis un jet de vapeur. */
const thermo = () => fondu(salle(pile(1.3, [[coup(92, 0.06, 160), 0, 1], [clic(3400, 501001, 0.012), 0, 1], [bande(0.16, 501002, () => 4200, 0.7, (t) => expo(t, 0.035)), 0, 0.9], [eclat(501003, 26, 0.7), 0.005, 0.9], [bande(1.0, 501004, (t) => 5200 - 1800 * t, 0.8, (t) => att(t, 0.05) * expo(t, 0.32) * 0.5), 0.05, 1]]), 0.14, 0.78, 0.2), 0.0004, 0.25);
/** Elle coule le long du mur : un couinement mou qui descend. */
const glisse = () => pile(1.0, [[filtreBande(osc(0.9, (t) => 520 - 330 * (t / 0.9) + 26 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.9) ** 0.6 * 0.5, cran(3)), 900, 2.4), 0, 1], [bande(0.9, 501010, (t) => 1500 - 800 * (t / 0.9), 1, (t) => cloc(t, 0.9) * 0.3), 0, 1], [coup(74, 0.06, 40), 0.86, 0.7]], 0.006, 0.08);
const goutte = () => fondu(salle(pile(0.3, [[osc(0.12, (t) => 700 + 1200 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, 0.024)), 0, 0.8]]), 0.2, 0.8, 0.2), 0.001, 0.12);
/** Trois tours de cadran : tic-tac qui s'emballe puis freine. */
const horloge = () => { const b = buf(1.25); let a = 0; for (let k = 0; k < 18; k++) { ajouter(b, cloche(k % 2 ? 1450 : 1900, 0.08, BOIS, 0.011, { frappe: 0.8 }), a, 0.65); a += 0.045 + 0.05 * Math.abs(k / 9 - 1) ** 1.5; if (a > 1.1) break; } ajouter(b, cloche(mf(88), 0.3, PARTIELS_CHAUDE, 0.09, { frappe: 0.2 }), 1.0, 0.4); return fondu(b, 0.001, 0.08); };
// ------------------------------------------------------------------ La doudoune
const tissu = () => pile(0.36, [[bande(0.13, 501100, (t) => 900 + 1500 * (t / 0.13), 0.8, (t) => cloc(t, 0.13) * 0.7), 0, 1], [coup(108, 0.035, 30), 0.09, 0.7], [bande(0.14, 501101, () => 700, 0.7, (t) => expo(t, 0.04) * 0.6), 0.09, 1]], 0.003, 0.06);
const pompon = () => pile(0.42, [[osc(0.3, (t) => 300 + 260 * Math.min(1, t / 0.05) + 60 * Math.sin(TAU * 15 * t) * expo(t, 0.12), (t) => att(t, 0.003) * expo(t, 0.09), rond), 0, 0.8], [clic(1700, 501110), 0, 0.4]], 0.001, 0.06);
const echarpeS = () => pile(0.6, [[bande(0.34, 501120, (t) => 420 + 1900 * cloc(t, 0.34), 0.9, (t) => cloc(t, 0.34) * 0.9), 0, 1], [bande(0.14, 501121, () => 640, 0.8, (t) => expo(t, 0.04) * 0.6), 0.32, 1]], 0.004, 0.08);
/** Soupape : la vapeur sort d'un coup. */
const pchit = () => pile(1.0, [[bande(0.95, 501130, (t) => 6200 - 2600 * (t / 0.95), 0.7, (t) => att(t, 0.02) * expo(t, 0.26)), 0, 1], [osc(0.5, (t) => 2300 - 900 * t, (t) => cloc(t, 0.5) * 0.1), 0.02, 0.8]], 0.004, 0.2);
const chamallow = () => { const r = rng(501140), b = buf(0.9); for (let k = 0; k < 24; k++) ajouter(b, clic(2500 + 3000 * r(), 501141 + k, 0.003 + 0.004 * r()), 0.8 * r(), 0.8 * (0.3 + 0.7 * r())); return fondu(b, 0.01, 0.1); };
// ------------------------------------------------------------------ « Bon »
/** La claque des trois « bon » : la même, une tierce plus haut à chaque fois ; deux mains, puis la grosse caisse. */
const claqueS = (k: number) => fondu(salle(pile(0.62, [[bande(0.09, 501200 + k, () => 1500 + 260 * k, 0.8, (t) => expo(t, 0.014)), 0, 1], [bande(0.08, 501210 + k, () => 1150, 0.8, (t) => expo(t, 0.012)), 0.012, 0.8], [coup(76 + 6 * k, 0.09, 90), 0, 1], [cloche(mf(57 + 4 * k), 0.4, PARTIELS_CHAUDE, 0.12, { frappe: 0.3 }), 0, 0.45]]), 0.14, 0.76, 0.15), 0.0005, 0.12);
const fauteuil = () => pile(0.55, [[filtreBande(osc(0.36, (t) => 190 + 90 * (t / 0.36) + 12 * Math.sin(23 * t), (t) => cloc(t, 0.36) * 0.5, cran(4)), 1050, 3), 0, 1], [bande(0.3, 501220, (t) => 900 - 1200 * t, 0.8, (t) => cloc(t, 0.3) * 0.4), 0.1, 1]], 0.004, 0.08);
// ------------------------------------------------------------------ La ville couloir
/** Le couloir s'allonge : un grand souffle qui recule. */
const zoomS = () => pile(1.4, [[bande(1.25, 501300, (t) => 300 + 1700 * (t / 1.25) ** 1.5, 0.9, (t) => cloc(t, 1.25) ** 1.2 * 0.8), 0, 1], [osc(1.2, (t) => 60 + 90 * (t / 1.2), (t) => cloc(t, 1.2) * 0.45, rond), 0, 0.8], [filtreBande(osc(1.0, (t) => 120 + 60 * t + 6 * Math.sin(17 * t), (t) => cloc(t, 1) * 0.35, cran(5)), 760, 3), 0.1, 0.8]], 0.03, 0.2);
const tasseS = () => pile(0.6, [[cloche(2350, 0.5, VERRE, 0.1, { frappe: 0.35 }), 0, 0.55], [cloche(1750, 0.3, VERRE, 0.05, { frappe: 0.4 }), 0.05, 0.35], [bande(0.22, 501310, (t) => 700 + 1500 * (t / 0.22), 1.4, (t) => cloc(t, 0.22) * 0.35), 0.2, 1]], 0.001, 0.12);
const toise = () => { const b = buf(0.62); for (let k = 0; k < 7; k++) ajouter(b, cloche(700 + 90 * k, 0.09, BOIS, 0.014, { frappe: 0.8 }), 0.055 * k, 0.6); ajouter(b, coup(150, 0.03, 40), 0.42, 0.7); return fondu(b, 0.001, 0.06); };
const barbe = () => { const r = rng(501330), b = buf(0.6); for (let k = 0; k < 26; k++) ajouter(b, bande(0.035, 501331 + k, () => 1800 + 1600 * r(), 1.4, (t) => cloc(t, 0.035) * 0.6), 0.5 * (k / 26), 0.6 * (0.4 + 0.6 * r())); return fondu(b, 0.01, 0.08); };
const craie = () => { const b = buf(0.75); [0, 0.16, 0.3, 0.46].forEach((a, k) => ajouter(b, bande(0.12, 501340 + k, (t) => 3300 + 700 * Math.sin(TAU * 14 * t), 2.2, (t) => cloc(t, 0.12) * 0.7), a, 0.8)); ajouter(b, cloche(1900, 0.08, BOIS, 0.01, { frappe: 0.9 }), 0.6, 0.6); return fondu(b, 0.003, 0.06); };
const etal = () => pile(0.75, [[cloche(mf(84), 0.5, METAL, 0.1, { frappe: 0.3 }), 0, 0.5], [cloche(mf(91), 0.4, METAL, 0.08, { frappe: 0.3 }), 0.1, 0.4], [bande(0.3, 501350, () => 4300, 0.8, (t) => cloc(t, 0.3) * 0.4), 0.2, 0.9]], 0.001, 0.12);
const tir = () => pile(0.5, [[coup(96, 0.05, 110), 0, 1], [bande(0.34, 501360, (t) => 600 + 1600 * (t / 0.34), 0.9, (t) => cloc(t, 0.34) * 0.5), 0.03, 1]], 0.0008, 0.06);
/** Le ballon s'enfonce dans la doudoune, puis repart. */
const arretS = () => pile(0.8, [[coup(66, 0.1, 60), 0, 1], [bande(0.22, 501370, (t) => 900 - 1800 * t, 0.7, (t) => expo(t, 0.06)), 0, 0.9], [osc(0.42, (t) => 210 + 420 * Math.min(1, t / 0.12) + 60 * Math.sin(TAU * 14 * t) * expo(t, 0.16), (t) => cloc(t, 0.42) * 0.5, rond), 0.1, 0.8]], 0.0008, 0.1);
const croque = () => { const r = rng(501380), b = buf(0.55); for (let j = 0; j < 3; j++) for (let k = 0; k < 11; k++) ajouter(b, bande(0.016, 501381 + 13 * j + k, () => 1900 + 2600 * r(), 1.2, (t) => expo(t, 0.005)), 0.16 * j + 0.06 * r(), 0.9 * (0.4 + 0.6 * r())); return fondu(b, 0.002, 0.05); };
/** Un trousseau de clés, au loin : toutes les têtes se tournent. */
const cles = () => { const r = rng(501390), b = buf(0.8); for (let k = 0; k < 14; k++) ajouter(b, cloche(3100 + 2600 * r(), 0.25, METAL, 0.045, { frappe: 0.4 }), 0.05 * k * (0.7 + 0.5 * r()), 0.4 * (1 - k / 18)); return fondu(salle(b, 0.25, 0.82, 0.3), 0.001, 0.18); };
// ------------------------------------------------------------------ Deux secondes
const tombe = () => pile(0.95, [[bande(0.34, 501400, (t) => 1300 - 1700 * t, 0.8, (t) => (t / 0.34) ** 1.4), 0, 0.8], [coup(56, 0.13, 50), 0.32, 1], [bande(0.4, 501401, () => 420, 0.6, (t) => expo(t, 0.1)), 0.32, 1]], 0.004, 0.14);
const ouf = () => { const b = buf(1.3); [69, 73, 76, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.26, { frappe: 0.06 }), 0.07 * k, 0.3)); return fondu(salle(b, 0.35, 0.86, 0.5), 0.004, 0.4); };
const surgit = () => pile(0.7, [[bande(0.24, 501420, (t) => 700 + 2600 * (t / 0.24) ** 1.3, 0.9, (t) => (t / 0.24) ** 1.2 * Math.min(1, (0.24 - t) / 0.02)), 0, 0.9], [coup(70, 0.09, 110), 0.22, 1], [pizz(43, 0.4, 1), 0.22, 0.7], [filtreBande(osc(0.16, (t) => 900 + 500 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.16) * 0.5, cran(4)), 2100, 4), 0.2, 0.6]], 0.004, 0.1);
const zip = () => pile(0.55, [[filtreBande(osc(0.42, (t) => 95 + 240 * (t / 0.42), (t) => cloc(t, 0.42) ** 0.4 * 0.6, scie), 2700, 1.6), 0, 1], [bande(0.42, 501430, (t) => 2200 + 2600 * (t / 0.42), 1.6, (t) => cloc(t, 0.42) * 0.5), 0, 0.9], [clic(2600, 501431), 0.42, 0.8]], 0.004, 0.05);
const siege = () => pile(0.75, [[coup(78, 0.08, 40), 0, 1], [bande(0.5, 501440, (t) => 900 - 1100 * t, 0.8, (t) => att(t, 0.015) * expo(t, 0.14) * 0.7), 0.01, 1], [cloche(2350, 0.4, VERRE, 0.08, { frappe: 0.3 }), 0.12, 0.4]], 0.0008, 0.12);
// ------------------------------------------------------------------ La poignée
const silence = () => fondu(salle(pile(0.9, [[bande(0.55, 501500, (t) => 1100 + 1500 * (t / 0.55), 1.6, (t) => (t / 0.55) ** 0.8 * Math.min(1, (0.55 - t) / 0.05) * 0.6), 0, 1], [coup(48, 0.16, 20), 0.56, 0.8]]), 0.25, 0.82, 0.3), 0.01, 0.2);
/** Le chœur : une grande voyelle sans paroles, qui s'ouvre avec la lumière. */
const choeur = () => { const d = 3.4, b = buf(d), acc = [45, 52, 57, 61, 64, 69]; for (const [j, m] of acc.entries()) for (const q of [-0.07, 0, 0.08]) { const s = osc(d, (t) => mf(m + q + 0.05 * Math.sin(TAU * (4.6 + 0.3 * j) * t + j)), (t) => Math.min(1, t / 0.7) ** 1.3 * 0.16, cran(3)), a = filtreBande(s, 620, 2.4), c = filtreBande(s, 1080, 3), e = filtreBande(s, 2500, 4); for (let i = 0; i < b.length; i++) b[i] += a[i] + 0.55 * c[i] + 0.22 * e[i]; } return fondu(salle(b, 0.45, 0.9, 0.1), 0.25, 0.03); };
const montee = () => { const d = 0.95, b = buf(d); ajouter(b, riser(d), 0, 0.6); ajouter(b, osc(d, (t) => 60 + 90 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); return fondu(b, 0.03, 0.012); };
/** Les doigts touchent le métal : une note d'or. */
const poigneeS = () => fondu(salle(pile(1.7, [[clic(4200, 501530, 0.006), 0, 0.8], [cloche(mf(81), 1.6, METAL, 0.36, { frappe: 0.25, brillance: 9000 }), 0, 0.55], [cloche(mf(88), 1.4, VERRE, 0.3, { frappe: 0.1 }), 0.05, 0.35], [coup(62, 0.14, 40), 0, 0.7]]), 0.35, 0.88, 0.4), 0.0006, 0.4);
/** Quarante doudounes se lèvent d'un même mouvement. */
const leve = () => { const r = rng(501540), b = buf(1.1); for (let k = 0; k < 22; k++) ajouter(b, bande(0.3, 501541 + k, (t) => 500 + 1400 * (t / 0.3) + 500 * r(), 0.9, (t) => cloc(t, 0.3) * 0.34), 0.03 + 0.22 * r(), 0.7); for (let k = 0; k < 16; k++) ajouter(b, coup(90 + 60 * r(), 0.03, 30), 0.34 + 0.16 * r(), 0.32); return fondu(salle(b, 0.18, 0.8, 0.2), 0.01, 0.15); };
/** La lumière s'éteint : tout retombe, disque qui s'arrête. */
const coupe = () => pile(1.0, [[clic(1900, 501550, 0.014), 0, 1], [osc(0.75, (t) => 620 * (1 - t / 0.85) ** 1.7 + 42, (t) => (1 - t / 0.75) ** 0.6 * 0.6, rond), 0, 0.9], [bande(0.6, 501551, (t) => 2600 * (1 - t / 0.62) + 160, 1, (t) => (1 - t / 0.6) * 0.45), 0, 1], [coup(50, 0.12, 30), 0.62, 0.8]], 0.0008, 0.1);
/** Les pompons retombent l'un après l'autre. */
const vague = () => { const b = buf(0.95), r = rng(501560); for (let k = 0; k < 18; k++) { ajouter(b, coup(170 - 5 * k, 0.03, 30), 0.036 * k, 0.55 * (1 - k / 30)); ajouter(b, bande(0.1, 501561 + k, () => 800 - 20 * k, 0.8, (t) => expo(t, 0.03)), 0.036 * k + 0.01 * r(), 0.5); } return fondu(b, 0.001, 0.12); };
const larme = () => pile(0.7, [[pizz(76, 0.4, 0.7), 0, 0.5], [pizz(75, 0.5, 0.7), 0.2, 0.5]], 0.002, 0.15);
const nonS = () => pile(0.8, [[coup(54, 0.16, 120), 0, 1], [pizz(38, 0.6, 1), 0, 0.7], [pizz(44, 0.6, 1), 0.01, 0.6], [eclat(501580, 12, 0.4), 0.01, 0.4]], 0.0008, 0.15);
// ------------------------------------------------------------------ La voiture
const portiere = () => fondu(salle(pile(0.5, [[coup(84, 0.07, 70), 0, 1], [clic(1500, 501600, 0.012), 0, 0.9], [cloche(420, 0.2, METAL, 0.03, { frappe: 0.6 }), 0.015, 0.5]]), 0.1, 0.72, 0.1), 0.0008, 0.1);
const moteur = () => { const d = 2.2, b = buf(d); for (let k = 0; k < 4; k++) ajouter(b, filtreBande(osc(0.1, (t) => 88 + 40 * t, (t) => cloc(t, 0.1) * 0.8, scie), 700, 1.2), 0.1 * k, 0.9); const m = osc(d - 0.42, (t) => 46 + 34 * expo(t, 0.22) + 1.6 * Math.sin(TAU * 6 * t), (t) => att(t, 0.03) * Math.min(1, (d - 0.42 - t) / 0.4) * 0.7, cran(4)); ajouter(b, filtreBande(m, 240, 0.9), 0.42, 1); ajouter(b, m, 0.42, 0.25); return fondu(b, 0.004, 0.2); };
/** Un chausson qui claque au talon : plaf mou, puis semelle. */
const chausson = (g: number, f: number) => pile(0.24, [[bande(0.06, g, () => f, 0.9, (t) => expo(t, 0.014)), 0, 0.9], [coup(120, 0.025, 30), 0, 0.8], [bande(0.05, g + 1, () => f * 1.6, 1.1, (t) => expo(t, 0.009)), 0.07, 0.6]], 0.001, 0.04);
const vitre = () => fondu(salle(pile(0.4, [[cloche(1250, 0.3, VERRE, 0.045, { frappe: 0.7 }), 0, 0.8], [coup(210, 0.02, 60), 0, 0.8]]), 0.08, 0.7, 0.1), 0.0006, 0.08);
const sursis = () => pile(0.9, [[pizz(45, 0.5, 1), 0, 0.7], [pizz(46, 0.6, 1), 0.2, 0.8], [coup(64, 0.08), 0.2, 0.6]], 0.001, 0.18);
/** Bras de fer sur la manivelle : ça grince, ça lâche d'un cran. */
const manivelle = () => { const b = buf(1.0); for (let k = 0; k < 4; k++) ajouter(b, filtreBande(osc(0.2, (t) => 210 + 40 * k + 130 * Math.sin(TAU * 5 * t), (t) => cloc(t, 0.2) * 0.6, cran(5)), 1700 + 150 * k, 4), 0.18 * k, 0.8); ajouter(b, clic(2300, 501650), 0.78, 0.9); ajouter(b, coup(140, 0.03, 50), 0.78, 0.7); return fondu(b, 0.004, 0.08); };
const ding = () => fondu(salle(pile(0.9, [[cloche(mf(93), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 0, 0.6]]), 0.15, 0.8, 0.2), 0.001, 0.25);
const ressort = () => pile(0.8, [[osc(0.6, (t) => 200 + 300 * Math.min(1, t / 0.06) + 100 * Math.sin(TAU * 13 * t) * expo(t, 0.2), (t) => att(t, 0.003) * expo(t, 0.2), rond), 0, 0.9], [coup(96, 0.05, 90), 0, 0.9]], 0.001, 0.12);
const calendrier = () => { const b = buf(0.6); for (let k = 0; k < 6; k++) ajouter(b, bande(0.06, 501680 + k, () => 2600 + 260 * k, 1, (t) => expo(t, 0.012)), 0.045 * k, 0.7); ajouter(b, coup(82, 0.08, 80), 0.3, 1); return fondu(b, 0.001, 0.1); };
// ------------------------------------------------------------------ La fin
const pileS = () => { const b = buf(0.95); for (let k = 0; k < 9; k++) { ajouter(b, bande(0.12, 501700 + k, () => 600 + 90 * k, 0.8, (t) => expo(t, 0.035)), 0.075 * k, 0.7); ajouter(b, coup(92 + 13 * k, 0.03, 30), 0.075 * k, 0.6); } ajouter(b, cloche(mf(91), 0.25, JOUET, 0.05), 0.72, 0.35); return fondu(b, 0.001, 0.1); };
const bonnetS = () => pile(0.4, [[osc(0.1, (t) => 500 + 1100 * (t / 0.1), (t) => cloc(t, 0.1) * 0.4), 0, 0.8], [bande(0.16, 501710, () => 700, 0.8, (t) => expo(t, 0.04)), 0.2, 0.8]], 0.002, 0.06);
const raquetteS = () => pile(0.3, [[cloche(980, 0.18, BOIS, 0.022, { frappe: 0.8 }), 0, 0.9], [coup(240, 0.018, 80), 0, 0.6]], 0.0006, 0.05);
const tapeS = () => pile(0.3, [[coup(112, 0.03, 40), 0, 0.9], [clic(1600, 501730), 0, 0.5]], 0.001, 0.05);
/** Long regard : une corde pincée qui hésite. */
const regard = () => pile(1.3, [[pizz(52, 0.5, 1), 0, 0.7], [pizz(52, 0.5, 0.8), 0.42, 0.5], [pizz(53, 0.6, 0.9), 0.84, 0.6]], 0.001, 0.2);
const porteS = () => fondu(salle(pile(1.6, [[clic(2100, 501750, 0.01), 0, 0.8], [filtreBande(osc(1.2, (t) => 150 + 190 * (t / 1.2) + 18 * Math.sin(15 * t), (t) => cloc(t, 1.2) * 0.45, cran(4)), 1200, 3), 0.08, 1]]), 0.3, 0.84, 0.4), 0.001, 0.3);
const duffle = () => pile(0.8, [[bande(0.3, 501760, (t) => 900 - 1200 * t, 0.8, (t) => cloc(t, 0.3) * 0.7), 0, 0.9], [coup(70, 0.09, 30), 0.36, 0.9], [bande(0.24, 501761, () => 500, 0.7, (t) => expo(t, 0.07)), 0.36, 0.9], [cloche(1300, 0.12, BOIS, 0.02, { frappe: 0.6 }), 0.42, 0.4]], 0.004, 0.1);
const doigt = () => pile(0.5, [[osc(0.16, (t) => 520 + 700 * (t / 0.16), (t) => cloc(t, 0.16) * 0.5, rond), 0, 0.8], [cloche(mf(88), 0.4, JOUET, 0.08), 0.14, 0.5]], 0.002, 0.1);
const question = () => { const b = buf(1.5); [67, 72, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1 }), k * 0.14, 0.4)); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.4); };
const pasS = (g: number, f: number) => pile(0.2, [[coup(f, 0.022, 40), 0, 0.9], [bande(0.05, g, () => 1300, 1, (t) => expo(t, 0.01)), 0, 0.5]], 0.001, 0.04);

// ------------------------------------------------------------------ Boucles (8 s, sans raccord, sans musique)
/** Le salon plein d'invités, derrière la cloison : rumeur, verres, une chaise. */
function invites() { const m = murmure(8, 502001, 14), v = vent(8, 502002, 280), out = new Float32Array(v.length), r = rng(502003); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.56 + v[i] * 0.12; for (let k = 0; k < 9; k++) dansBoucle(out, cloche(2000 + 1300 * r(), 0.25, VERRE, 0.05, { frappe: 0.3 }), 7.9 * r(), 0.07); return out; }
/** La ville couloir : pas étouffés, rumeur lointaine, froissements de doudounes, une sonnette. */
function couloirB() { const m = murmure(8, 502100, 22), v = vent(8, 502101, 360), out = new Float32Array(v.length), r = rng(502102); for (let i = 0; i < out.length; i++) out[i] = (m[i] ?? 0) * 0.36 + v[i] * 0.2; for (let k = 0; k < 16; k++) dansBoucle(out, bande(0.2, 502110 + k, (t) => 800 + 900 * (t / 0.2), 0.9, (t) => cloc(t, 0.2) * 0.5), 7.8 * r(), 0.13); for (let k = 0; k < 18; k++) dansBoucle(out, coup(100 + 40 * r(), 0.025, 30), 7.9 * r(), 0.12); return out; }
/** L'allée, le soir : grillons et moteur au ralenti dans l'air. */
function allee() { const v = vent(8, 502200, 420), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.34 + 0.035 * Math.sin(TAU * 4300 * t) * Math.max(0, Math.sin(TAU * 19 * t)) * Math.max(0, Math.sin(TAU * 0.75 * t)); } return out; }
/** L'air trop chaud d'un manteau d'hiver à l'intérieur : souffle bas et petits crépitements. */
function four() { const v = vent(8, 502300, 210), out = new Float32Array(v.length), r = rng(502301); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.5 + 0.03 * Math.sin(TAU * 60 * t); } for (let k = 0; k < 30; k++) dansBoucle(out, clic(2300 + 2600 * r(), 502310 + k, 0.004), 7.9 * r(), 0.14); return out; }

export function genererOnyva(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("invites", invites()); w("couloir", couloirB()); w("allee", allee()); w("four", four());
  w("thermo", thermo()); w("glisse", glisse()); w("goutte", goutte()); w("horloge", horloge());
  w("tissu", tissu()); w("pompon", pompon()); w("echarpe", echarpeS()); w("pchit", pchit()); w("chamallow", chamallow());
  for (let k = 1; k <= 3; k++) w(`claque-${k}`, claqueS(k)); w("fauteuil", fauteuil());
  w("zoom", zoomS()); w("tasse", tasseS()); w("toise", toise()); w("barbe", barbe()); w("craie", craie()); w("etal", etal()); w("tir", tir()); w("arret", arretS()); w("croque", croque()); w("cles", cles());
  w("tombe", tombe()); w("ouf", ouf()); w("surgit", surgit()); w("zip", zip()); w("siege", siege());
  w("silence", silence()); w("choeur", choeur()); w("montee", montee()); w("poignee", poigneeS()); w("leve", leve()); w("coupe", coupe()); w("vague", vague()); w("larme", larme()); w("non", nonS());
  w("portiere", portiere()); w("moteur", moteur()); w("chausson-1", chausson(501610, 900)); w("chausson-2", chausson(501614, 760)); w("vitre", vitre()); w("sursis", sursis()); w("manivelle", manivelle()); w("ding", ding()); w("ressort", ressort()); w("calendrier", calendrier());
  w("pile", pileS()); w("bonnet", bonnetS()); w("raquette", raquetteS()); w("tape", tapeS()); w("regard", regard()); w("porte", porteS()); w("duffle", duffle()); w("doigt", doigt()); w("question", question()); w("pas-1", pasS(501790, 118)); w("pas-2", pasS(501792, 98));
}
