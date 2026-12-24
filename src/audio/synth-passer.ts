/**
 * Bruitages du Short « J'passe tout » (passer) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son d'application
 * ni d'un air existant). Famille maison : le BOUTON (deux lames de verre) et le SAUT (une bande qui file, puis tout se repose d'un cran).
 *   BOUTON : ding, bip-3, bip-2, bip-1, pret, appui, saut, saut-b, retour, pousse ; TABLE : fouet, fouet-b, page, bailler, tabouret, creme, assiette ;
 *   RUE : tout, clochette, baguettes, lacet, chute, galop, hennit, bonnet, grillons, pas-a, pas-b, roucoule ; COULOIR : bravo, affiche, cris ;
 *   SCÈNE : rideau, projo, confettis, foule-oh, tambourin, grelot, clap, toux ; PAPY : tictac, ressort, tele, tasse, laine, coeur, soupir ;
 *   ELLE N'Y EST PAS : canape, plaid, attrape, fenetre, jet, rebond, camion ; LE LAMA : photo, anneaux, douche, lama, mache ; HIVER : bise, rire, etoffe ; fin.
 *   Boucles (8 s, sans raccord) : repas, rue, papy, theatre.
 * Générés par `npx tsx scripts/gen-sfx-passer.ts` dans video/public/sfx/passer/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, filtreBande, cloche, pasPierre, marimba, pizz, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], TOLE: Partiel[] = [[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.5, 0.6], [3.3, 0.35, 0.4], [4.7, 0.2, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.35, 0.5], [4.25, 0.14, 0.25]], GRELOT: Partiel[] = [[1, 1, 1], [1.34, 0.7, 0.9], [2.2, 0.35, 0.5], [3.6, 0.15, 0.3]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scie = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
type Fo = Array<[number, number, number]>;
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Fo) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }
const A: Fo = [[750, 1, 5], [1250, 0.7, 6], [2600, 0.15, 9]], OH: Fo = [[480, 1, 5], [900, 0.6, 7], [2500, 0.1, 9]], OU: Fo = [[400, 1, 5], [820, 0.6, 7], [2500, 0.1, 9]], M: Fo = [[260, 1, 4], [900, 0.15, 7]];

// ------------------------------------------------------------------ Le bouton : deux lames de verre
const lame = (m: number, d: number, g: number) => { const b = buf(d); ajouter(b, cloche(midi(m), d, VERRE, 0.16, { frappe: 0.35 }), 0, g); ajouter(b, marimba(m - 12, d, 0.8), 0, 0.45 * g); return b; };
/** LE premier son : le bouton rebondit à côté de la tête */
const ding = () => fait(0.9, (b) => { ajouter(b, osc(0.12, (t) => 240 + 900 * t, (t) => bosse(t, 0.12) * 0.7, gorge), 0); ajouter(b, lame(81, 0.7, 1), 0.03); ajouter(b, lame(88, 0.7, 0.8), 0.13); }, { h: 0.3, r: 0.4 });
const bip = (m: number) => fait(0.32, (b) => ajouter(b, lame(m, 0.3, 1), 0), { h: 0.16 });
const pret = () => fait(0.6, (b) => { ajouter(b, lame(84, 0.5, 0.9), 0); ajouter(b, lame(91, 0.5, 0.8), 0.07); }, { h: 0.24, r: 0.3 });
/** la paume qui enfonce : mat, rond, puis le ressort */
const appui = () => fait(0.35, (b) => { ajouter(b, osc(0.12, (t) => 130 + 160 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.035) * 1.4), 0); ajouter(b, bruit(0.07, 71000, () => 900, (t) => att(t, 0.001) * expo(t, 0.012) * 1.4), 0); ajouter(b, cloche(1500, 0.09, BOIS, 0.012, { frappe: 0.8 }), 0.004, 0.7); }, { h: 0.12 });
/** le saut : la bande file (0,2 s), puis tout se repose d'un cran */
const saut = (haut: number, g: number) => fait(0.62, (b) => { ajouter(b, bande(0.24, g, (t) => 900 + 5200 * (t / 0.24) ** 1.5, 1.1, (t) => lisse(t / 0.09) * lisse((0.24 - t) / 0.03) * 1.0), 0); for (let k = 0; k < 11; k++) ajouter(b, osc(0.03, (t) => (320 + 130 * k) * haut * (1 + 3 * t), (t) => bosse(t, 0.03) * 0.5, gorge), k * 0.019); ajouter(b, osc(0.2, (t) => 74 + 110 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.06) * 1.2), 0.22); ajouter(b, cloche(430 * haut, 0.2, BOIS, 0.03, { frappe: 0.9 }), 0.22, 0.6); }, { h: 0.16 });
/** il n'y a pas de bouton retour : deux lames qui descendent */
const retour = () => fait(0.8, (b) => { ajouter(b, lame(76, 0.5, 0.9), 0); ajouter(b, lame(71, 0.6, 0.9), 0.2); }, { h: 0.3, r: 0.4 });
const pousse = () => fait(0.9, (b) => { ajouter(b, bande(0.34, 71100, (t) => 600 + 2600 * bosse(t, 0.34), 0.9, (t) => bosse(t, 0.34) * 1.0), 0); ajouter(b, lame(88, 0.4, 0.5), 0.05); ajouter(b, lame(81, 0.4, 0.5), 0.16); ajouter(b, lame(74, 0.5, 0.5), 0.28); }, { h: 0.26, r: 0.4 });

// ------------------------------------------------------------------ À table
const fouet = (d: number, g: number) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 700 + 2300 * bosse(t, d), 0.9, (t) => bosse(t, d, 1.3)), 0), { h: 0.12 });
const page = () => fait(0.45, (b) => { ajouter(b, bande(0.26, 72000, (t) => 1700 + 2600 * (t / 0.26), 0.9, (t) => bosse(t, 0.26, 1.1) * 0.8), 0); ajouter(b, bruit(0.09, 72001, () => 1600, (t) => att(t, 0.001) * expo(t, 0.02) * 1.1), 0.25); }, { h: 0.14 });
const album = () => fait(0.7, (b) => { ajouter(b, osc(0.14, (t) => 100 + 60 * expo(t, 0.02), (t) => expo(t, 0.04) * 1.1), 0.12); ajouter(b, page(), 0, 0.9); ajouter(b, bruit(0.1, 72010, () => 800, (t) => expo(t, 0.02)), 0.12); }, { h: 0.16 });
/** un long bâillement, bouche fermée puis ouverte */
const bailler = () => fait(1.1, (b) => { ajouter(b, voyelle(1.0, (t) => 210 + 130 * bosse(t, 1.0, 1.4) - 60 * t, (t) => bosse(t, 1.0, 0.8) * 0.9, OH), 0); ajouter(b, bruit(1.0, 72100, () => 1300, (t) => bosse(t, 1.0) * 0.12), 0); }, { h: 0.2, r: 0.3 });
const tabouret = () => fait(0.6, (b) => { for (const [a, g] of [[0, 1], [0.16, 0.55]]) { ajouter(b, cloche(280, 0.16, BOIS, 0.026, { frappe: 1, brillance: 2600 }), a, g); ajouter(b, bruit(0.08, 72200 + a * 100, () => 620, (t) => att(t, 0.001) * expo(t, 0.018) * 1.3), a, g); } }, { h: 0.18 });
const creme = () => fait(0.45, (b) => { ajouter(b, bruit(0.12, 72300, (t) => 1600 - 9000 * t, (t) => att(t, 0.002) * expo(t, 0.03) * 1.3), 0); ajouter(b, osc(0.1, (t) => 420 + 900 * t, (t) => bosse(t, 0.1) * 0.8, gorge), 0.05); }, { h: 0.14 });
const assiette = () => fait(0.8, (b) => { ajouter(b, cloche(1350, 0.5, TOLE, 0.07, { frappe: 0.8, brillance: 6000 }), 0, 0.8); ajouter(b, cloche(2100, 0.3, TOLE, 0.03, { frappe: 0.6 }), 0.12, 0.4); }, { h: 0.3 });

// ------------------------------------------------------------------ La rue, la boulangerie, le banc
/** ses doigts craquent, ses bras s'ouvrent */
const tout = () => fait(0.8, (b) => { for (let k = 0; k < 5; k++) ajouter(b, cloche(900 + 130 * k, 0.05, BOIS, 0.007, { frappe: 1, brillance: 5200 }), k * 0.045, 0.9); ajouter(b, bande(0.36, 73000, (t) => 500 + 1800 * bosse(t, 0.36), 0.9, (t) => bosse(t, 0.36) * 0.9), 0.18); }, { h: 0.2 });
const clochette = () => fait(1.1, (b) => { for (const [a, m, g] of [[0, 90, 1], [0.13, 94, 0.8], [0.26, 90, 0.5]]) ajouter(b, cloche(midi(m), 0.9, PARTIELS_CHAUDE, 0.22, { frappe: 0.4 }), a, g); }, { h: 0.3, r: 0.5 });
const baguettes = () => fait(0.75, (b) => { const r = rng(73100); for (let k = 0; k < 9; k++) { const a = 0.05 * k + 0.02 * r(); ajouter(b, cloche(300 + 170 * r(), 0.12, BOIS, 0.018, { frappe: 0.9, brillance: 2800 }), a, 0.8 - 0.05 * k); ajouter(b, bruit(0.05, 73110 + k, () => 2600, (t) => att(t, 0.001) * expo(t, 0.009) * 0.9), a, 0.7); } }, { h: 0.14 });
const lacet = () => fait(0.5, (b) => { for (const a of [0, 0.15]) ajouter(b, bande(0.13, 73200 + a * 100, (t) => 1800 + 12000 * t, 1.4, (t) => bosse(t, 0.13, 1.2) * 0.9), a); ajouter(b, pizz(76, 0.2, 1), 0.27, 0.8); }, { h: 0.12 });
/** il part à la renverse : une glissade de corde, puis le sol */
const chute = () => fait(1.0, (b) => { ajouter(b, osc(0.42, (t) => 760 * (1 - 0.62 * lisse(t / 0.42)) * (1 + 0.03 * Math.sin(TAU * 22 * t)), (t) => bosse(t, 0.42, 0.6) * 0.7, gorge), 0); ajouter(b, osc(0.34, (t) => 62 + 120 * expo(t, 0.025), (t) => att(t, 0.001) * expo(t, 0.09) * 1.6), 0.4); ajouter(b, bruit(0.2, 73300, () => 900, (t) => att(t, 0.001) * expo(t, 0.04) * 1.5), 0.4); }, { h: 0.2, r: 0.3 });
const galop = () => fait(1.2, (b) => { for (let k = 0; k < 3; k++) for (const [a, f, g] of [[0, 520, 1], [0.09, 640, 0.75], [0.19, 460, 0.95]]) { ajouter(b, cloche(f, 0.1, BOIS, 0.016, { frappe: 0.9 }), k * 0.37 + a, g); ajouter(b, bruit(0.06, 73400 + k, () => 700, (t) => expo(t, 0.012)), k * 0.37 + a, 0.7 * g); } }, { h: 0.2 });
const hennit = () => fait(1.1, (b) => ajouter(b, voyelle(0.95, (t) => (880 - 480 * lisse(t / 0.9)) * (1 + 0.13 * Math.sin(TAU * 13 * t)), (t) => att(t, 0.03) * lisse((0.95 - t) / 0.35) * (0.7 + 0.3 * Math.sin(TAU * 13 * t)), A), 0), { h: 0.3, r: 0.3 });
const bonnet = () => fait(0.4, (b) => { ajouter(b, bruit(0.12, 73500, () => 620, (t) => att(t, 0.004) * expo(t, 0.03) * 1.4), 0); ajouter(b, osc(0.12, (t) => 210 + 240 * t, (t) => bosse(t, 0.12) * 0.8, gorge), 0.05); }, { h: 0.12 });
const grillons = () => fait(2.6, (b) => { for (let v = 0; v < 3; v++) for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) ajouter(b, osc(0.028, () => 4300 + 260 * v, (t) => bosse(t, 0.028, 1.3) * 0.5), 0.05 + v * 0.13 + k * 0.42 + j * 0.036, 1 - 0.25 * v); }, { h: 0.3, a: 0.08, r: 0.6 });
const roucoule = () => fait(1.0, (b) => { for (const [a, d, f] of [[0, 0.16, 330], [0.2, 0.42, 390], [0.68, 0.2, 310]]) ajouter(b, osc(d, (t) => f * (1 + 0.05 * Math.sin(TAU * 27 * t)), (t) => bosse(t, d, 0.8) * (0.7 + 0.3 * Math.sin(TAU * 27 * t)), gorge), a, 0.8); }, { h: 0.2 });

// ------------------------------------------------------------------ Le couloir : elle applaudit
const claque = (g: number, f: number) => { const b = buf(0.12); ajouter(b, bande(0.05, g, () => f, 1, (t) => att(t, 0.0006) * expo(t, 0.009) * 1.8), 0); ajouter(b, bruit(0.1, g + 1, () => 800, (t) => expo(t, 0.018)), 0); return b; };
const applaudir = (sec: number, n: number, g: number, h: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const x = r(), a = (sec - 0.2) * x; ajouter(b, claque(g + 3 * k, 900 + 1300 * r()), a, bosse(a + 0.12, sec + 0.2, 0.7) * (0.3 + 0.5 * r())); } }, { h, decay: 0.84, r: 0.5 });
const affiche = () => fait(0.6, (b) => { ajouter(b, bande(0.3, 74000, (t) => 1200 + 4200 * (t / 0.3), 1, (t) => bosse(t, 0.3, 0.9)), 0); for (let k = 0; k < 6; k++) ajouter(b, bruit(0.03, 74010 + k, () => 3200, (t) => expo(t, 0.006)), 0.03 + 0.045 * k, 0.7); ajouter(b, bruit(0.1, 74020, () => 700, (t) => expo(t, 0.022) * 1.3), 0.3); }, { h: 0.2 });
const choeur = (sec: number, n: number, g: number, F: Fo, f0: number, f1: number, courbe: (t: number, d: number) => number, h = 0.4) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const f = f0 + (f1 - f0) * r(), d = sec * (0.55 + 0.3 * r()); ajouter(b, voyelle(d, (t) => f * courbe(t, d) * (1 + 0.012 * Math.sin(TAU * 5 * t + k)), (t) => bosse(t, d, 0.6), F), sec * 0.12 * r(), 0.35 + 0.3 * r()); } }, { h, decay: 0.86, a: 0.01, r: 0.5 });

// ------------------------------------------------------------------ La scène
/** le grand rideau : une vague de velours, les anneaux, et la corde qui file */
const rideau = () => fait(1.1, (b) => { ajouter(b, bande(0.75, 75000, (t) => 320 + 1500 * bosse(t, 0.75, 0.8), 0.7, (t) => att(t, 0.02) * lisse((0.75 - t) / 0.4) * 1.5), 0); ajouter(b, osc(0.4, (t) => 52 + 40 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.14) * 1.3), 0); for (let k = 0; k < 16; k++) ajouter(b, cloche(1700 + 90 * (k % 5), 0.08, TOLE, 0.012, { frappe: 0.7 }), 0.02 + 0.03 * k + 0.0009 * k * k, 0.34); }, { h: 0.45, decay: 0.87, queue: 0.5, r: 0.5 });
/** le projecteur : un gros interrupteur, puis la lampe qui chante */
const projo = () => fait(1.2, (b) => { ajouter(b, cloche(210, 0.3, TOLE, 0.05, { frappe: 1.2, brillance: 3600 }), 0, 1.1); ajouter(b, osc(0.3, (t) => 60 + 90 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.08) * 1.4), 0); ajouter(b, osc(1.0, () => 100, (t) => att(t, 0.02) * expo(t, 0.4) * 0.18, scie), 0.05); }, { h: 0.5, decay: 0.88, queue: 0.5, r: 0.6 });
const confettis = () => fait(1.7, (b) => { ajouter(b, bruit(0.18, 75100, () => 1700, (t) => att(t, 0.001) * expo(t, 0.035) * 1.7), 0); ajouter(b, osc(0.18, (t) => 90 + 200 * expo(t, 0.015), (t) => expo(t, 0.05) * 1.3), 0); const r = rng(75110); for (let k = 0; k < 60; k++) { const a = 0.08 + 1.4 * r(); ajouter(b, bande(0.03, 75120 + k, () => 3800 + 3200 * r(), 1.8, (t) => bosse(t, 0.03) * 0.8), a, 0.5 * (1 - a / 1.7)); } }, { h: 0.35, decay: 0.85, r: 0.5 });
const jingle = (g: number, v: number) => { const b = buf(0.22), r = rng(g); for (let k = 0; k < 6; k++) ajouter(b, cloche(4200 + 2600 * r(), 0.18, GRELOT, 0.03, { frappe: 0.5 }), 0.012 * r(), v * (0.3 + 0.3 * r())); return b; };
const tambourin = () => fait(0.75, (b) => { ajouter(b, cloche(180, 0.16, BOIS, 0.03, { frappe: 1, brillance: 2000 }), 0, 0.9); for (let k = 0; k < 6; k++) ajouter(b, jingle(75200 + k, 1 - 0.1 * k), 0.075 * k, 1); }, { h: 0.4, decay: 0.86, r: 0.35 });
const tremble = () => fait(1.0, (b) => { for (let k = 0; k < 13; k++) ajouter(b, jingle(75300 + k, 0.35 + 0.25 * (k % 2)), 0.068 * k, bosse(k * 0.068 + 0.05, 1.0, 0.7)); }, { h: 0.4, decay: 0.86, r: 0.3 });
/** le silence : UN grelot tombe, rebondit trois fois et roule */
const grelot = () => fait(1.5, (b) => { for (const [a, g] of [[0, 1], [0.26, 0.6], [0.42, 0.36], [0.51, 0.2]]) { ajouter(b, cloche(3150, 0.7, GRELOT, 0.12, { frappe: 0.6 }), a, g); ajouter(b, cloche(520, 0.08, BOIS, 0.012, { frappe: 0.8 }), a, 0.6 * g); } for (let k = 0; k < 9; k++) ajouter(b, cloche(3150 + 40 * (k % 2), 0.08, GRELOT, 0.02, { frappe: 0.3 }), 0.6 + 0.055 * k, 0.16 * (1 - k / 9)); }, { h: 0.6, decay: 0.9, queue: 0.7, r: 0.8 });
/** une dame applaudit une fois, dans une salle vide de bruit */
const clap = () => fait(0.6, (b) => ajouter(b, claque(75400, 1250), 0, 1.2), { h: 0.75, decay: 0.9, queue: 0.8, r: 0.8 });
const toux = () => fait(0.6, (b) => { for (const [a, g] of [[0, 1], [0.2, 0.7]]) { ajouter(b, bruit(0.13, 75500 + a * 100, (t) => 1500 - 4000 * t, (t) => att(t, 0.004) * expo(t, 0.035) * 1.3), a, g); ajouter(b, voyelle(0.12, (t) => 170 - 300 * t, (t) => bosse(t, 0.12) * 0.7, OH), a, g); } }, { h: 0.65, decay: 0.89, queue: 0.6, r: 0.6 });
const goutte = () => fait(0.45, (b) => { ajouter(b, osc(0.1, (t) => 760 + 1500 * lisse(t / 0.07), (t) => bosse(t, 0.1, 1.2)), 0); ajouter(b, osc(0.06, (t) => 1500 + 800 * (t / 0.06), (t) => bosse(t, 0.06, 1.2) * 0.4), 0.1); }, { h: 0.5, decay: 0.86 });

// ------------------------------------------------------------------ Papy
const tictac = (f: number) => fait(0.3, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.8, brillance: 3200 }), 0), { h: 0.4, decay: 0.82 });
const ressort = () => fait(0.7, (b) => { ajouter(b, osc(0.4, (t) => 150 * (1 + 0.25 * Math.cos(TAU * 15 * t) * expo(t, 0.12)), (t) => att(t, 0.004) * expo(t, 0.12) * 0.8, gorge), 0); ajouter(b, bande(0.3, 76000, () => 900, 0.9, (t) => bosse(t, 0.3) * 0.6), 0); }, { h: 0.16 });
/** la télé, loin : un petit air de jeu qui ne dit rien */
const tele = () => fait(2.2, (b) => { for (const [k, m] of [76, 79, 83, 81, 79, 74, 76, 71].entries()) ajouter(b, passeHaut(passeBas(osc(0.2, () => midi(m), (t) => att(t, 0.004) * expo(t, 0.09), scie), () => 1900), 500), 0.05 + k * 0.24, 0.8); ajouter(b, bande(2.0, 76100, () => 2600, 0.8, (t) => bosse(t, 2.0, 0.3) * 0.08), 0); }, { h: 0.2, r: 0.4 });
const tasse = () => fait(0.7, (b) => { ajouter(b, cloche(1620, 0.45, TOLE, 0.05, { frappe: 0.8, brillance: 6000 }), 0, 0.8); ajouter(b, cloche(320, 0.14, BOIS, 0.024, { frappe: 0.8 }), 0, 0.8); ajouter(b, cloche(1700, 0.2, TOLE, 0.02, { frappe: 0.5 }), 0.08, 0.3); }, { h: 0.35 });
const laine = () => fait(0.45, (b) => { ajouter(b, bruit(0.3, 76200, () => 900, (t) => bosse(t, 0.3, 1.1) * 0.7), 0); ajouter(b, osc(0.12, (t) => 95 + 30 * expo(t, 0.02), (t) => expo(t, 0.035) * 0.8), 0.12); }, { h: 0.12, a: 0.01 });
const coeur = () => fait(0.7, (b) => { for (const [a, g] of [[0, 1], [0.24, 0.7]]) ajouter(b, osc(0.2, (t) => 48 + 26 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.06) * 1.4 * g), a); }, { h: 0.18, r: 0.3 });
/** deux lames très douces : le souvenir qui commence, puis qui s'en va */
const souvenir = (notes: number[]) => fait(2.4, (b) => { notes.forEach((m, k) => ajouter(b, cloche(midi(m), 1.8, PARTIELS_CHAUDE, 0.5, { frappe: 0.12 }), 0.02 + 0.34 * k, 0.6 - 0.08 * k)); }, { h: 0.5, decay: 0.9, queue: 0.6, a: 0.006, r: 0.9 });

// ------------------------------------------------------------------ Il cherche, il jette
const canape = () => fait(0.7, (b) => { ajouter(b, bruit(0.28, 77000, () => 520, (t) => att(t, 0.004) * expo(t, 0.07) * 1.5), 0); ajouter(b, ressort(), 0.05, 0.7); }, { h: 0.14 });
const plaid = () => fait(0.7, (b) => { for (let k = 0; k < 3; k++) ajouter(b, bande(0.17, 77100 + k, (t) => 500 + 900 * bosse(t, 0.17), 0.8, (t) => bosse(t, 0.17, 1.2) * 1.1), k * 0.18, 1 - 0.2 * k); }, { h: 0.1 });
const attrape = () => fait(0.5, (b) => { ajouter(b, claque(77200, 1500), 0, 1); ajouter(b, lame(74, 0.4, 0.5), 0.01); for (let k = 0; k < 6; k++) ajouter(b, osc(0.03, () => 420 + 40 * (k % 2), (t) => bosse(t, 0.03) * 0.35, gorge), 0.09 + 0.05 * k); }, { h: 0.18 });
const fenetre = () => fait(0.6, (b) => { ajouter(b, cloche(300, 0.2, BOIS, 0.03, { frappe: 1, brillance: 3000 }), 0, 0.9); ajouter(b, cloche(980, 0.2, TOLE, 0.03, { frappe: 0.6 }), 0.04, 0.4); ajouter(b, bande(0.34, 77300, () => 700, 1, (t) => bosse(t, 0.34) * 0.7), 0.02); }, { h: 0.2 });
const jet = () => fait(0.95, (b) => { ajouter(b, bande(0.3, 77400, (t) => 500 + 3400 * (t / 0.3), 0.9, (t) => bosse(t, 0.3, 0.8) * 1.2), 0); for (let k = 0; k < 5; k++) ajouter(b, bande(0.1, 77410 + k, (t) => 1500 + 1300 * bosse(t, 0.1), 1, (t) => bosse(t, 0.1) * (0.8 - 0.12 * k)), 0.26 + 0.12 * k); }, { h: 0.18, r: 0.3 });
/** le bouton sur le toit du camion : la tôle, le verre, le ressort */
const rebond = () => fait(1.0, (b) => { ajouter(b, cloche(150, 0.6, TOLE, 0.11, { frappe: 1.2, brillance: 3000 }), 0, 1.1); ajouter(b, lame(81, 0.6, 0.6), 0.005); ajouter(b, osc(0.4, (t) => 260 + 620 * (t / 0.4), (t) => bosse(t, 0.4, 0.8) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 17 * t)), gorge), 0.04); }, { h: 0.28, r: 0.4 });
const camion = () => fait(2.0, (b) => { ajouter(b, passeBas(osc(1.9, (t) => 62 + 26 * lisse(t / 1.6) + 2 * Math.sin(TAU * 9 * t), (t) => att(t, 0.08) * lisse((1.9 - t) / 0.8) * 0.9, scie), () => 700), 0); ajouter(b, bruit(1.9, 77500, () => 480, (t) => att(t, 0.1) * lisse((1.9 - t) / 0.8) * 0.7), 0); for (const a of [0.02, 0.2]) ajouter(b, voyelle(0.16, () => 370, (t) => bosse(t, 0.16, 0.4) * 0.5, A), a); }, { h: 0.16, r: 0.4 });

// ------------------------------------------------------------------ Le lama
const photo = () => fait(0.9, (b) => { ajouter(b, cloche(1900, 0.06, BOIS, 0.008, { frappe: 1, brillance: 6000 }), 0, 0.9); ajouter(b, bande(0.16, 78000, (t) => 2600 + 9000 * t, 1.1, (t) => bosse(t, 0.16) * 0.7), 0.03); for (const [k, m] of [76, 80, 83, 88].entries()) ajouter(b, lame(m, 0.4, 0.5), 0.12 + 0.07 * k); }, { h: 0.35, r: 0.4 });
const anneaux = () => fait(0.6, (b) => { for (let k = 0; k < 10; k++) ajouter(b, cloche(2300 + 160 * (k % 3), 0.07, TOLE, 0.012, { frappe: 0.7 }), 0.028 * k, 0.6); ajouter(b, bande(0.34, 78100, () => 1500, 0.8, (t) => bosse(t, 0.34) * 0.7), 0); }, { h: 0.35, decay: 0.84 });
const douche = () => fait(2.6, (b) => { ajouter(b, bruit(2.6, 78200, () => 3800, (t) => att(t, 0.12) * lisse((2.6 - t) / 0.4) * 0.6), 0); const r = rng(78210); for (let k = 0; k < 26; k++) ajouter(b, osc(0.05, (t) => 900 + 900 * r() + 7000 * t, (t) => bosse(t, 0.05) * 0.4), 2.4 * r(), 0.5); }, { h: 0.35, decay: 0.84, r: 0.3 });
/** le lama : un seul « mmm » grave et très poli */
const lama = () => fait(1.1, (b) => ajouter(b, voyelle(0.9, (t) => (150 + 60 * bosse(t, 0.9, 1.3)) * (1 + 0.02 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.06) * lisse((0.9 - t) / 0.3), M), 0), { h: 0.4, decay: 0.85, r: 0.4 });
const mache = () => fait(0.95, (b) => { for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) ajouter(b, bruit(0.03, 78300 + 7 * k + j, () => 1700 + 300 * j, (t) => att(t, 0.001) * expo(t, 0.008) * 1.2), 0.21 * k + 0.018 * j, 0.9 - 0.1 * j); }, { h: 0.2 });

// ------------------------------------------------------------------ L'hiver, la fin
const bise = () => fait(2.8, (b) => { const v = vent(8, 79000, 620); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += v[i] * att(t, 0.2) * lisse((2.8 - t) / 0.7) * 1.3; } ajouter(b, aigu(2.6, 79001, (t) => bosse(t, 2.6, 0.6) * 0.05), 0); }, { h: 0.2, a: 0.05, r: 0.6 });
/** Inès rit : cinq petites voyelles */
const rire = () => fait(1.1, (b) => { for (let k = 0; k < 6; k++) ajouter(b, voyelle(0.11, (t) => (430 - 16 * k) * (1 + 0.14 * bosse(t, 0.11)), (t) => bosse(t, 0.11, 0.8), A), 0.02 + k * 0.145, 0.9 - 0.1 * k); }, { h: 0.22, r: 0.3 });
const fin = () => fait(1.3, (b) => { ajouter(b, pizz(52, 0.5, 1), 0, 0.9); ajouter(b, pizz(59, 0.5, 1), 0.2, 0.8); ajouter(b, pizz(64, 0.6, 1), 0.4, 0.9); ajouter(b, cloche(midi(93), 0.5, PARTIELS_BRONZE, 0.16, { frappe: 0.4 }), 0.62, 0.4); }, { h: 0.35, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
const melange = (g: number, f: number, k: number, plus: (out: Float32Array, r: () => number) => void, bas: number, haut: number) => { const v = vent(8, g, f), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * k; plus(out, rng(g + 1)); return periodique(out, (y) => passeBas(passeHaut(y, haut), () => bas)); };
/** brouhaha : des dizaines de petites voyelles, aucune syllabe reconnaissable */
const brouhaha = (o: Float32Array, r: () => number, n: number, f0: number, f1: number, g: number) => { const V = [A, OH, OU]; for (let k = 0; k < n; k++) { const f = f0 + (f1 - f0) * r(), d = 0.12 + 0.2 * r(); dansBoucle(o, voyelle(d, (t) => f * (1 + 0.2 * bosse(t, d) - 0.1 * (t / d)), (t) => bosse(t, d, 0.8), V[k % 3]), 8 * r(), g * (0.5 + 0.7 * r())); } };
const ambRepas = () => melange(79100, 220, 0.25, (o, r) => { brouhaha(o, r, 46, 130, 300, 0.09); for (let k = 0; k < 9; k++) dansBoucle(o, salle(cloche(1900 + 900 * r(), 0.2, TOLE, 0.02, { frappe: 0.7 }), 0.3, 0.8, 0.3), 8 * r(), 0.13 * (0.5 + r())); }, 5200, 80);
const ambRue = () => melange(79200, 420, 0.4, (o, r) => { brouhaha(o, r, 120, 120, 320, 0.13); for (let k = 0; k < 9; k++) { const a = 8 * r(), f = 2900 + 1500 * r(), n = 2 + Math.floor(3 * r()); for (let j = 0; j < n; j++) dansBoucle(o, osc(0.07, (t) => f * (1 + 0.22 * Math.sin((Math.PI * t) / 0.07) - 0.03 * j), (t) => bosse(t, 0.07, 1.2)), a + j * 0.11, 0.09 + 0.07 * r()); } }, 5600, 90);
const ambPapy = () => melange(79300, 190, 0.3, (o) => { for (let k = 0; k < 8; k++) dansBoucle(o, salle(cloche(k % 2 ? 820 : 1020, 0.2, BOIS, 0.024, { frappe: 0.6, brillance: 2800 }), 0.4, 0.84, 0.4), k, 0.2); }, 4000, 60);
const ambTheatre = () => melange(79400, 150, 0.5, (o, r) => { brouhaha(o, r, 70, 110, 260, 0.05); for (let k = 0; k < 4; k++) dansBoucle(o, salle(bruit(0.12, 79410 + k, () => 700, (t) => expo(t, 0.03)), 0.6, 0.88, 0.5), 8 * r(), 0.09); }, 2600, 60);

export function genererPasser(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("repas", ambRepas()); w("rue", ambRue()); w("papy", ambPapy()); w("theatre", ambTheatre());
  w("ding", ding()); w("bip-3", bip(76)); w("bip-2", bip(79)); w("bip-1", bip(83)); w("pret", pret()); w("appui", appui()); w("saut", saut(1, 71010)); w("saut-b", saut(1.18, 71020)); w("saut-c", saut(0.86, 71030)); w("retour", retour()); w("pousse", pousse());
  w("fouet", fouet(0.4, 72400)); w("fouet-b", fouet(0.6, 72410)); w("page", page()); w("album", album()); w("bailler", bailler()); w("tabouret", tabouret()); w("creme", creme()); w("assiette", assiette());
  w("tout", tout()); w("clochette", clochette()); w("baguettes", baguettes()); w("lacet", lacet()); w("chute", chute()); w("galop", galop()); w("hennit", hennit()); w("bonnet", bonnet()); w("grillons", grillons()); w("roucoule", roucoule()); w("pas-a", pasPierre(5)); w("pas-b", pasPierre(8));
  w("bravo", applaudir(1.6, 46, 74100, 0.35)); w("salve", applaudir(1.9, 210, 74600, 0.5)); w("affiche", affiche()); w("cris", choeur(1.1, 9, 74300, A, 300, 520, (t, d) => 1 + 0.25 * bosse(t, d), 0.35));
  w("rideau", rideau()); w("projo", projo()); w("confettis", confettis()); w("foule-oh", choeur(1.5, 16, 75600, OH, 130, 300, (t, d) => 1.1 - 0.25 * lisse(t / d), 0.55)); w("tambourin", tambourin()); w("tremble", tremble()); w("grelot", grelot()); w("clap", clap()); w("toux", toux()); w("goutte", goutte());
  w("tic", tictac(1080)); w("tac", tictac(860)); w("ressort", ressort()); w("tele", tele()); w("tasse", tasse()); w("laine", laine()); w("coeur", coeur()); w("souvenir", souvenir([64, 71, 76])); w("souvenir-b", souvenir([76, 71, 64]));
  w("canape", canape()); w("plaid", plaid()); w("attrape", attrape()); w("fenetre", fenetre()); w("jet", jet()); w("rebond", rebond()); w("camion", camion());
  w("photo", photo()); w("anneaux", anneaux()); w("douche", douche()); w("lama", lama()); w("mache", mache()); w("bise", bise()); w("rire", rire()); w("fin", fin());
}
