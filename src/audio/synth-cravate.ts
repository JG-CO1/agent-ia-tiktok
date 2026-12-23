/**
 * Bruitages du conte « Le chat à la cravate » (cravate) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   chat : patte-1/2/3 (coussinets sur parquet), patte-n-1/2/3 (neige), ronron, miaou, croque, saut, atterrit, queue ; cravate : tissu-1/2, serre, tire ;
 *   lieux : carillon, tic, porte, grille, bouton, bip, vert, glisse-porte, sonnette, grelots, neige-pouf ; échecs : pion-glisse, pion-pose, coup-1…5, roi-tombe, prend ;
 *   gens : pas-1/2 (parquet), pas-n-1/2 (neige), chaise, assise, photo, souffle, renifle, coeur, tape ; effets : montee, flash, saisons, vide, tiroir, or, motif, motif-court.
 *   Boucles (8 s, sans raccord) : maison, rue, retraite, infini.
 * Générés par `npx tsx scripts/gen-sfx-cravate.ts` dans video/public/sfx/cravate/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1;
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], JOUET: Partiel[] = [[1, 1, 1], [3.01, 0.32, 0.35], [6.2, 0.13, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Le chat
/** Un coussinet sur le parquet : presque rien, une petite griffe. */
function patte(g: number, f: number) { const b = buf(0.22), r = rng(g); ajouter(b, osc(0.12, (t) => f + 60 * expo(t, 0.008), (t) => att(t, 0.002) * expo(t, 0.022) * 0.9), 0); ajouter(b, bande(0.08, g, () => 900, 0.9, (t) => expo(t, 0.012) * 0.45), 0); ajouter(b, bande(0.012, g + 1, () => 4200 + 900 * r(), 3, (t) => expo(t, 0.003) * 0.35), 0.012 + 0.01 * r()); return fondu(b, 0.001, 0.05); }
function pasNeige(g: number, lourd: number) { const b = buf(0.36), r = rng(g), n = Math.round(9 + 6 * lourd); for (let k = 0; k < n; k++) ajouter(b, bande(0.03, g + k, () => 1400 + 1900 * r(), 1.6, (t) => expo(t, 0.006) * (0.3 + 0.5 * r())), (0.1 + 0.08 * lourd) * r()); ajouter(b, bande(0.22, g + 40, () => 1000 - 260 * lourd, 0.8, (t) => cloc(t, 0.22) ** 1.3 * 0.45), 0.01); if (lourd > 0.5) ajouter(b, osc(0.12, (t) => 92 + 30 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.45), 0); return fondu(b, 0.002, 0.08); }
/** Ronronnement : 25 battements par seconde, inspire puis expire. */
function ronron() { const d = 2.6, b = buf(d), e = (t: number) => (t < 1.25 ? cloc(t, 1.25) ** 0.7 : 0.8 * cloc(t - 1.3, 1.28) ** 0.7), f = (t: number) => (t < 1.27 ? 26 : 23); let ph = 0; const n = bande(d, 210000, (t) => (t < 1.27 ? 340 : 260), 0.7, () => 1); for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; const p = Math.max(0, Math.sin(ph)) ** 3; b[i] = (n[i] * 1.2 + 0.5 * Math.sin(3 * ph) + 0.35 * Math.sin(5 * ph)) * p * e(t); } return fondu(passeBas(b, () => 900), 0.02, 0.12); }
/** Miaou très court, très digne. */
function miaou() { const d = 0.46, b = buf(d), v = osc(d, (t) => 470 + 210 * Math.sin((Math.PI * t) / 0.5) - 120 * (t / d) ** 2, (t) => cloc(t, d) ** 0.8, scie); ajouter(b, filtreBande(v, 1150, 2.4), 0, 0.9); ajouter(b, filtreBande(v, 2500, 4), 0, 0.4); ajouter(b, bande(d, 210050, () => 3000, 1.2, (t) => cloc(t, d) * 0.06), 0); return fondu(salle(passeBas(b, () => 4200), 0.16, 0.76, 0.2), 0.012, 0.1); }
/** Croquettes. */
function croque() { const b = buf(0.62), r = rng(210100); for (let k = 0; k < 4; k++) for (let j = 0; j < 6; j++) ajouter(b, bande(0.022, 210110 + k * 9 + j, () => 1700 + 2600 * r(), 1.8, (t) => expo(t, 0.004) * (0.4 + 0.5 * r())), k * 0.15 + 0.05 * r()); return fondu(b, 0.002, 0.05); }
const saut = () => { const b = buf(0.5); ajouter(b, bande(0.42, 210200, (t) => 420 + 1500 * cloc(t, 0.42), 0.9, (t) => cloc(t, 0.42) ** 2 * 0.6), 0.03); ajouter(b, patte(210201, 150), 0, 0.8); return fondu(b, 0.003, 0.08); };
const atterrit = () => { const b = buf(0.45); ajouter(b, osc(0.26, (t) => 84 + 70 * expo(t, 0.014), (t) => att(t, 0.003) * expo(t, 0.05) * 0.9), 0); ajouter(b, bande(0.22, 210220, () => 640, 0.8, (t) => att(t, 0.004) * expo(t, 0.045) * 0.6), 0); ajouter(b, froisse(0.3, 210221, 900, 0.3), 0.06); return fondu(passeBas(b, () => 2400), 0.002, 0.1); };
/** Oreille qui se dresse, œil qui s'ouvre : petite note pincée. */
const eveil = () => { const b = buf(0.6); ajouter(b, cloche(mf(83), 0.5, JOUET, 0.1, { frappe: 0.2, brillance: 7000 }), 0, 0.45); ajouter(b, cloche(mf(90), 0.4, JOUET, 0.08, { frappe: 0.1 }), 0.07, 0.3); return fondu(salle(b, 0.25, 0.8, 0.3), 0.002, 0.2); };

// ------------------------------------------------------------------ La cravate
const soie = (dur: number, g: number, f0: number, f1: number, vol: number) => bande(dur, g, (t) => f0 + (f1 - f0) * (t / dur), 1.1, (t) => cloc(t, dur) ** 1.2 * vol * (0.75 + 0.25 * Math.sin(TAU * 34 * t)));
const tissu = (g: number) => { const b = buf(0.34); ajouter(b, soie(0.28, g, 2300, 3100, 0.6), 0); ajouter(b, froisse(0.26, g + 1, 1200, 0.35), 0.03); return fondu(b, 0.003, 0.06); };
/** Le nœud se serre : la soie file, puis s'arrête net. */
function serre() { const b = buf(0.62); ajouter(b, bande(0.36, 210300, (t) => 1500 + 3600 * (t / 0.36), 1.4, (t) => (t / 0.36) ** 0.8 * Math.min(1, (0.36 - t) / 0.02) * 0.7), 0); ajouter(b, osc(0.12, (t) => 170 + 120 * expo(t, 0.01), (t) => expo(t, 0.025) * 0.55), 0.35); ajouter(b, bande(0.05, 210301, () => 2600, 1.6, (t) => expo(t, 0.01) * 0.5), 0.35); return fondu(b, 0.003, 0.08); }
function tire() { const b = buf(0.6); ajouter(b, soie(0.32, 210320, 1100, 4300, 0.75), 0); ajouter(b, bande(0.03, 210321, () => 3300, 1.4, (t) => expo(t, 0.006) * 0.9), 0.33); ajouter(b, soie(0.2, 210322, 2600, 1700, 0.3), 0.37); return fondu(b, 0.003, 0.06); }

// ------------------------------------------------------------------ Les lieux
/** La pendule sonne six heures : ressort, puis deux coups pleins (les autres se perdent sous la voix). */
function carillon() { const b = buf(2.6); ajouter(b, bande(0.1, 210400, () => 2600, 2, (t) => expo(t, 0.02) * 0.4), 0); for (const [t0, v] of [[0.06, 1], [0.86, 0.8], [1.66, 0.55]]) { ajouter(b, cloche(mf(69), 1.5, METAL, 0.42, { frappe: 0.35, battement: 0.003, brillance: 6000 }), t0, 0.42 * v); ajouter(b, cloche(mf(57), 1.6, PARTIELS_CHAUDE, 0.55, { frappe: 0.2 }), t0, 0.3 * v); } return fondu(salle(b, 0.3, 0.84, 0.5), 0.002, 0.7); }
const tic = (f: number, g: number) => { const b = buf(0.09); ajouter(b, bande(0.05, g, () => f, 3, (t) => expo(t, 0.006) * 0.9), 0); ajouter(b, osc(0.04, () => f * 0.42, (t) => expo(t, 0.008) * 0.4), 0); return fondu(b, 0.0006, 0.02); };
function porteB() { const b = buf(0.95), g = osc(0.45, (t) => 170 + 90 * (t / 0.45) + 16 * Math.sin(17 * t), (t) => cloc(t, 0.45) * 0.3, (ph) => (((ph / TAU) % 1) ** 4) * 2 - 0.4); ajouter(b, filtreBande(g, 950, 3), 0, 0.9); ajouter(b, osc(0.16, (t) => 92 + 60 * expo(t, 0.012), (t) => expo(t, 0.04) * 0.9), 0.5); ajouter(b, bande(0.05, 210450, () => 1700, 1.2, (t) => expo(t, 0.01) * 0.7), 0.5); ajouter(b, cloche(980, 0.15, METAL, 0.03, { frappe: 0.6 }), 0.55, 0.25); return fondu(salle(b, 0.2, 0.76, 0.2), 0.004, 0.12); }
const grille = () => { const b = buf(0.8); for (const [t0, f, v] of [[0, 1180, 1], [0.05, 1560, 0.6], [0.31, 900, 0.5]]) ajouter(b, cloche(f, 0.5, METAL, 0.09, { frappe: 0.6, brillance: 8000 }), t0, 0.35 * v); ajouter(b, bande(0.25, 210470, () => 2400, 1.5, (t) => cloc(t, 0.25) * 0.15), 0.06); return fondu(salle(b, 0.22, 0.78, 0.25), 0.001, 0.15); };
/** Le bouton du feu : gros clic de plastique. */
const bouton = () => { const b = buf(0.36); for (const [t0, f, v] of [[0, 330, 1], [0.12, 460, 0.7]]) { ajouter(b, osc(0.07, (t) => f + 320 * expo(t, 0.006), (t) => expo(t, 0.013) * 0.8 * v), t0); ajouter(b, bruit(0.02, 210500, () => 4200, (t) => expo(t, 0.004) * 0.7 * v), t0); } return fondu(b, 0.0006, 0.05); };
const bip = (f: number) => fondu(osc(0.08, () => f, (t) => cloc(t, 0.08) ** 0.5 * 0.6, (ph) => Math.sin(ph) + 0.25 * Math.sin(2 * ph)), 0.004, 0.02);
const vert = () => { const b = buf(0.95); [0, 0.2, 0.4, 0.6].forEach((x) => ajouter(b, bip(1050), x, 0.8)); return fondu(salle(b, 0.16, 0.76, 0.2), 0.003, 0.1); };
const glissePorte = () => { const b = buf(1.1); ajouter(b, bande(0.85, 210550, (t) => 520 + 420 * cloc(t, 0.85), 0.9, (t) => cloc(t, 0.85) ** 1.2 * 0.6), 0); ajouter(b, osc(0.85, (t) => 128 + 30 * cloc(t, 0.85), (t) => cloc(t, 0.85) * 0.2), 0); ajouter(b, osc(0.12, () => 110, (t) => expo(t, 0.03) * 0.5), 0.85); return fondu(b, 0.02, 0.1); };
const sonnette = () => { const b = buf(1.1); ajouter(b, cloche(2090, 0.95, METAL, 0.3, { frappe: 0.4, brillance: 9000 }), 0, 0.55); ajouter(b, cloche(1045, 0.9, PARTIELS_CHAUDE, 0.26, { frappe: 0.1 }), 0, 0.25); return fondu(salle(b, 0.28, 0.82, 0.4), 0.001, 0.35); };
const grelots = () => { const b = buf(0.9), r = rng(210600); for (let k = 0; k < 16; k++) ajouter(b, cloche(3100 + 1900 * r(), 0.25, JOUET, 0.05, { frappe: 0.3, brillance: 12000 }), 0.6 * r() ** 1.2, 0.2 * (0.5 + 0.5 * r())); return fondu(b, 0.002, 0.2); };
const neigePouf = () => { const b = buf(0.6); ajouter(b, osc(0.22, (t) => 78 + 60 * expo(t, 0.014), (t) => att(t, 0.003) * expo(t, 0.045) * 0.8), 0); ajouter(b, bande(0.45, 210620, (t) => 2600 - 2600 * t, 0.7, (t) => att(t, 0.004) * expo(t, 0.09) * 0.8), 0); return fondu(b, 0.002, 0.12); };

// ------------------------------------------------------------------ Les échecs
/** Feutre qui glisse sur le bois verni. */
const pionGlisse = () => { const b = buf(0.4); ajouter(b, bande(0.36, 210700, (t) => 900 + 500 * cloc(t, 0.36), 1.2, (t) => cloc(t, 0.36) ** 0.7 * 0.6 * (0.8 + 0.2 * Math.sin(TAU * 58 * t))), 0); ajouter(b, osc(0.36, () => 210, (t) => cloc(t, 0.36) * 0.12), 0); return fondu(b, 0.01, 0.04); };
const toc = (f: number, g: number, v = 1) => { const b = buf(0.45); ajouter(b, cloche(f, 0.35, BOIS, 0.045, { frappe: 0.6, brillance: 6500 }), 0, 0.7 * v); ajouter(b, osc(0.12, (t) => f * 0.42 + 70 * expo(t, 0.008), (t) => expo(t, 0.028) * 0.7 * v), 0); ajouter(b, bruit(0.02, g, () => 3000, (t) => expo(t, 0.004) * 0.4 * v), 0); return b; };
const pionPose = () => fondu(salle(toc(520, 210710), 0.3, 0.82, 0.5), 0.0006, 0.25);
/** Un coup dans l'infini : la pièce tombe comme une porte de cathédrale ; plus grave à chaque décennie. */
function coup(i: number) { const b = buf(1.5), f = [430, 390, 350, 315, 280][i]; ajouter(b, toc(f, 210720 + i), 0, 0.9); ajouter(b, osc(0.7, (t) => 46 + (52 - 4 * i) * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.17) * 0.95), 0); ajouter(b, cloche(mf([76, 74, 72, 69, 67][i]), 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.15 }), 0.01, 0.22); return fondu(salle(b, 0.42, 0.87, 0.8), 0.0008, 0.8); }
/** Le roi tombe et roule. */
function roiTombe() { const b = buf(1.15); ajouter(b, toc(470, 210760), 0, 1); ajouter(b, toc(560, 210761), 0.13, 0.5); ajouter(b, toc(610, 210762), 0.22, 0.3); for (let k = 0; k < 9; k++) ajouter(b, toc(640 + 30 * (k % 3), 210770 + k), 0.32 + k * 0.06, 0.16 * (1 - k / 10)); return fondu(salle(b, 0.22, 0.78, 0.25), 0.0008, 0.2); }
const prend = () => { const b = buf(0.6); ajouter(b, toc(690, 210790), 0, 0.7); ajouter(b, toc(500, 210791), 0.16, 1); return fondu(salle(b, 0.22, 0.78, 0.25), 0.0008, 0.15); };

// ------------------------------------------------------------------ Les gens
const pas = (f: number, g: number) => { const b = buf(0.3); ajouter(b, osc(0.14, (t) => f + 60 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.8), 0); ajouter(b, bande(0.06, g, () => 1100, 1.1, (t) => expo(t, 0.01) * 0.5), 0); ajouter(b, bande(0.05, g + 1, () => 700, 1.1, (t) => expo(t, 0.012) * 0.3), 0.07); return fondu(salle(b, 0.14, 0.74, 0.12), 0.001, 0.06); };
/** Pieds de chaise sur le parquet. */
function chaiseB() { const b = buf(0.75), g = osc(0.5, (t) => 118 + 26 * Math.sin(21 * t) + 40 * t, (t) => cloc(t, 0.5) ** 0.6 * 0.45, (ph) => (((ph / TAU) % 1) ** 3) * 2 - 0.5); ajouter(b, filtreBande(g, 620, 2.2), 0, 1); ajouter(b, filtreBande(g, 1700, 4), 0, 0.4); ajouter(b, toc(230, 210800), 0.52, 0.8); return fondu(salle(b, 0.18, 0.76, 0.2), 0.004, 0.1); }
const assise = () => { const b = buf(0.6); ajouter(b, atterrit(), 0, 0.8); const g = osc(0.28, (t) => 240 + 70 * Math.sin(9 * t), (t) => cloc(t, 0.28) * 0.22, (ph) => (((ph / TAU) % 1) ** 4) * 2 - 0.4); ajouter(b, filtreBande(g, 1100, 4), 0.14, 0.6); return fondu(b, 0.002, 0.08); };
const photo = () => { const b = buf(0.4); ajouter(b, froisse(0.25, 210830, 1500, 0.4), 0); ajouter(b, toc(610, 210831), 0.16, 0.35); return fondu(b, 0.003, 0.06); };
const souffle = () => fondu(bande(1.1, 210840, (t) => 800 + 420 * Math.sin((Math.PI * t) / 1.1), 0.7, (t) => cloc(t, 1.1) ** 1.6 * 0.6), 0.02, 0.2);
function hoquet() { const b = buf(0.42); ajouter(b, bande(0.3, 210850, (t) => 1200 + 2500 * (t / 0.3), 1.2, (t) => (t / 0.3) ** 0.6 * Math.min(1, (0.3 - t) / 0.03) * 0.6), 0); return fondu(salle(b, 0.12, 0.74, 0.1), 0.004, 0.05); }
function renifle() { const b = buf(0.7); for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.27, 0.6]]) ajouter(b, bande(d, 210860 + Math.round(t0 * 10), (t) => 1700 + 2600 * (t / d), 1.6, (t) => cloc(t, d) ** 1.2 * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0); return fondu(salle(b, 0.18, 0.76, 0.2), 0.003, 0.1); }
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.27, 0.7]]) ajouter(b, osc(0.3, (t) => 48 + 30 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 260), 0.004, 0.1); }
/** Applaudissement d'un seul homme, paumes sèches. */
function tape() { const b = buf(0.95), r = rng(210880); for (let k = 0; k < 6; k++) ajouter(b, bande(0.06, 210881 + k, () => 1200 + 500 * r(), 1.1, (t) => expo(t, 0.009) * (0.7 + 0.3 * r())), k * 0.145 + 0.012 * r()); return fondu(salle(b, 0.22, 0.76, 0.2), 0.001, 0.12); }

// ------------------------------------------------------------------ Les effets
function montee() { const d = 1.7, b = buf(d); ajouter(b, riser(d), 0, 0.5); ajouter(b, osc(d, (t) => 58 + 40 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); for (let k = 0; k < 9; k++) ajouter(b, toc(420 + 36 * k, 210900 + k), 0.25 + 1.35 * (1 - (1 - k / 9) ** 1.6), 0.1 + 0.05 * k); return fondu(b, 0.02, 0.012); }
function flash() { const b = buf(1.2); ajouter(b, bande(0.55, 210930, (t) => 500 + 4200 * (t / 0.55) ** 2, 0.9, (t) => (t / 0.55) ** 1.8 * 0.6), 0); [95, 91, 86, 83].forEach((m, k) => ajouter(b, cloche(mf(m), 0.7, PARTIELS_CHAUDE, 0.22, { frappe: 0.1, brillance: 9000 }), 0.5 + k * 0.05, 0.13)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.006, 0.4); }
/** Les saisons qui tournent : grand souffle circulaire, feuilles sèches. */
function saisons() { const d = 3.4, b = buf(d), r = rng(210950); ajouter(b, bande(d, 210951, (t) => 420 + 700 * (0.5 + 0.5 * Math.sin(TAU * 0.62 * t)), 0.7, (t) => cloc(t, d) ** 0.7 * (0.45 + 0.3 * Math.sin(TAU * 0.62 * t + 1))), 0); for (let k = 0; k < 46; k++) ajouter(b, bande(0.04, 210960 + k, () => 2200 + 2600 * r(), 1.8, (t) => expo(t, 0.008) * 0.35 * r()), 0.3 + 2.8 * r()); return fondu(b, 0.12, 0.6); }
/** La chaise vide : une note qui se referme, un vent froid. */
function vide() { const d = 2.6, b = buf(d); ajouter(b, bande(d, 211000, (t) => 520 - 90 * t, 1.6, (t) => cloc(t, d) ** 1.2 * 0.5), 0); ajouter(b, nappe([mf(45), mf(52), mf(59), mf(60)], 2.4, { att: 0.3, rel: 1.3, vol: 0.34, graine: 211001 }), 0.05); return fondu(salle(b, 0.3, 0.86, 0.6), 0.03, 0.8); }
function tiroir() { const b = buf(0.85), g = osc(0.5, (t) => 150 + 40 * Math.sin(12 * t), (t) => cloc(t, 0.5) * 0.24, (ph) => (((ph / TAU) % 1) ** 3) * 2 - 0.5); ajouter(b, bande(0.5, 211020, (t) => 620 + 420 * (t / 0.5), 0.9, (t) => cloc(t, 0.5) ** 0.7 * 0.55), 0); ajouter(b, filtreBande(g, 760, 2.5), 0, 0.7); ajouter(b, toc(260, 211021), 0.48, 0.7); return fondu(salle(b, 0.18, 0.76, 0.2), 0.006, 0.12); }
/** Poussière d'or. */
function or() { const b = buf(1.7), r = rng(211040), G = [79, 83, 86, 88, 91, 95, 98]; for (let k = 0; k < 20; k++) ajouter(b, cloche(mf(G[Math.floor(r() * 7)]), 0.8, JOUET, 0.18, { frappe: 0.1, brillance: 11000 }), 1.1 * (k / 20) + 0.04 * r(), 0.13); return fondu(salle(b, 0.4, 0.86, 0.7), 0.004, 0.7); }
/** Le motif de Patate : cinq notes ORIGINALES au piano-jouet, un peu solennelles. */
function motif(court = false) { const N: Array<[number, number, number]> = [[0, 69, 0.95], [0.36, 76, 0.85], [0.72, 74, 0.8], [1.2, 71, 0.85], [1.72, 72, 0.95]], b = buf(court ? 1.7 : 3.3); for (const [t0, m, v] of court ? N.slice(0, 3) : N) { ajouter(b, cloche(mf(m), 1.5, JOUET, 0.42, { frappe: 0.3, battement: 0.003, brillance: 6000 }), t0, 0.32 * v); ajouter(b, cloche(mf(m - 12), 1.5, PARTIELS_CHAUDE, 0.45, { frappe: 0.1 }), t0, 0.16 * v); } if (!court) ajouter(b, nappe([mf(45), mf(52), mf(57), mf(60), mf(64)], 3, { att: 0.5, rel: 1.4, vol: 0.2, graine: 211060 }), 0.1); return fondu(salle(b, 0.34, 0.85, 0.8), 0.002, 0.9); }

// ------------------------------------------------------------------ Boucles (8 s)
function maison() { const v = vent(8, 211100, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42 + 0.02 * Math.sin((TAU * 100 * i) / SR); for (let k = 0; k < 16; k++) dansBoucle(out, tic(k % 2 ? 2300 : 2900, 211110 + (k % 2)), k * 0.5, 0.42); return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 4400)); }
/** La rue un soir de neige : vent mat, foule très loin, une cloche dans la vallée. */
function rue() { const v = vent(8, 211200, 460), m = murmure(8, 211201, 10), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.55 + (m[i] ?? 0) * 0.22; for (const [t0, n] of [[0.8, 72], [2.8, 67], [4.8, 72], [6.8, 69]]) dansBoucle(out, cloche(mf(n), 1.9, PARTIELS_CHAUDE, 0.6, { frappe: 0.1 }), t0, 0.05); return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 2600)); }
function retraite() { const v = vent(8, 211300, 280), m = murmure(8, 211301, 5), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4 + (m[i] ?? 0) * 0.16 + 0.018 * Math.sin((TAU * 120 * i) / SR); for (let k = 0; k < 8; k++) dansBoucle(out, tic(1500, 211310), k, 0.3); return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 2400)); }
function infini() { const v = vent(8, 211400, 380), out = new Float32Array(v.length), A = [mf(45), mf(52), mf(57), mf(64), mf(69)]; for (let i = 0; i < out.length; i++) { const t = i / SR; let s = v[i] * 0.4; A.forEach((f, k) => { const q = Math.round(f * 8) / 8; s += 0.055 * Math.sin(TAU * q * t) * (0.6 + 0.4 * Math.sin(TAU * (0.125 * (1 + (k % 3))) * t + k)); }); out[i] = s; } return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 3200)); }

// ------------------------------------------------------------------ Les témoins (jamais un mot)
/** Une voix sans parole : source glottique, deux formants, un peu de souffle. */
function voixO(dur: number, f0: (t: number) => number, F1: number, F2: number, env: (t: number) => number, g: number) {
  const src = osc(dur, (t) => f0(t) * (1 + 0.012 * Math.sin(TAU * 5.3 * t + g)), env, (ph) => scie(ph) * 0.5), a = filtreBande(src, F1, 5), b = filtreBande(src, F2, 7), out = buf(dur);
  for (let i = 0; i < out.length; i++) out[i] = a[i] + b[i] * 0.4; ajouter(out, bande(dur, 211900 + g, () => F2, 1.4, (t) => env(t) * 0.07), 0); return out;
}
/** Petit « oh » de trottoir, puis d'accueil : quatre voix étonnées, pas ensemble. */
function oh(n: number, base: number, g: number) { const r = rng(g), b = buf(0.95); for (let v = 0; v < n; v++) { const f = base * (0.8 + 0.9 * r()), d = 0.42 + 0.22 * r(); ajouter(b, voixO(d, (t) => f * (1 + 0.2 * Math.sin((Math.PI * Math.min(1, t / d)) * 0.9)), 430 + 90 * r(), 820 + 120 * r(), (t) => cloc(t, d) ** 0.8, g + v), 0.05 * v + 0.05 * r(), 0.7); } return fondu(salle(b, 0.2, 0.76, 0.25), 0.01, 0.15); }
/** Rire retenu : cinq petites bouffées qui descendent. */
function gloussement() { const b = buf(0.9); for (const [d0, f, g] of [[0, 205, 1], [0.09, 290, 2]] as Array<[number, number, number]>) for (let k = 0; k < 5; k++) ajouter(b, voixO(0.085, (t) => f * (1.1 - 0.045 * k - 0.6 * t), 560, 1250, (t) => cloc(t, 0.085) * (1 - 0.13 * k), 211950 + 10 * g + k), d0 + k * (0.128 + 0.008 * g), 0.8); return fondu(salle(b, 0.16, 0.74, 0.2), 0.004, 0.12); }
/** Trois paires de mains qui applaudissent dans un petit salon. */
function applaudit() { const b = buf(1.7), r = rng(211980); for (let v = 0; v < 3; v++) { const pas0 = 0.17 + 0.03 * v, ton = 950 + 330 * v; for (let k = 0; k < 9; k++) { const x = 0.04 * v + k * pas0 + 0.014 * r(); if (x < 1.5) ajouter(b, bande(0.07, 211990 + v * 20 + k, () => ton * (0.92 + 0.16 * r()), 0.9, (t) => expo(t, 0.011) * (0.65 + 0.35 * r()) * (1 - 0.45 * (x / 1.5))), x, 0.8); } } return fondu(salle(b, 0.26, 0.77, 0.3), 0.001, 0.2); }
/** Une canne sur le sol, deux fois. */
function canne() { const b = buf(0.5); for (const [x, v] of [[0, 1], [0.24, 0.6]]) { ajouter(b, cloche(310, 0.12, BOIS, 1), x, 0.5 * v); ajouter(b, bande(0.05, 212050, () => 1500, 1, (t) => expo(t, 0.006)), x, 0.5 * v); } return fondu(salle(b, 0.16, 0.74, 0.12), 0.001, 0.06); }


export function genererCravate(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("maison", maison()); w("rue", rue()); w("retraite", retraite()); w("infini", infini());
  w("patte-1", patte(211500, 165)); w("patte-2", patte(211510, 185)); w("patte-3", patte(211520, 150)); w("patte-n-1", pasNeige(211530, 0)); w("patte-n-2", pasNeige(211560, 0)); w("patte-n-3", pasNeige(211590, 0));
  w("ronron", ronron()); w("miaou", miaou()); w("croque", croque()); w("saut", saut()); w("atterrit", atterrit()); w("eveil", eveil());
  w("tissu-1", tissu(211600)); w("tissu-2", tissu(211610)); w("serre", serre()); w("tire", tire());
  w("carillon", carillon()); w("tic", tic(2600, 211620)); w("porte", porteB()); w("grille", grille()); w("bouton", bouton()); w("bip", bip(780)); w("vert", vert()); w("glisse-porte", glissePorte()); w("sonnette", sonnette()); w("grelots", grelots()); w("neige-pouf", neigePouf());
  w("pion-glisse", pionGlisse()); w("pion-pose", pionPose()); for (let i = 0; i < 5; i++) w(`coup-${i + 1}`, coup(i)); w("roi-tombe", roiTombe()); w("prend", prend());
  w("pas-1", pas(105, 211700)); w("pas-2", pas(118, 211710)); w("pas-n-1", pasNeige(211720, 1)); w("pas-n-2", pasNeige(211760, 1)); w("chaise", chaiseB()); w("assise", assise()); w("photo", photo()); w("souffle", souffle()); w("hoquet", hoquet()); w("renifle", renifle()); w("coeur", coeur()); w("tape", tape());
  w("oh-1", oh(4, 150, 212100)); w("oh-2", oh(2, 135, 212140)); w("rire", gloussement()); w("applaudit", applaudit()); w("canne", canne());
  w("montee", montee()); w("flash", flash()); w("saisons", saisons()); w("vide", vide()); w("tiroir", tiroir()); w("or", or()); w("motif", motif()); w("motif-court", motif(true));
}
