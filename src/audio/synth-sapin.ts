/**
 * Bruitages du Short « Cette année, le sapin de Noël… c'est moi » (sapin) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot,
 * aucune imitation d'un son existant).
 *   SAPIN : grelots, grelot, boule-a…c (verre), branches, ampoules (chenillard), cligne ; TIRAGE : secoue, papiers, ticket, hourra, soupir, diapo-1…3 ;
 *   PRISE : chut (souffle), fiche, zap, gresille, fumee ; CHAT : patounes, miaou, miaou-fier, miaou-vol, griffes, bond, etoile-tombe ;
 *   ARROSOIR : metal, eau, joues, jet ; CADEAUX : cadeau-a…c, ruban, ampoule-meurt, triste ; SCIE : clin, lame, scie, boing, terre ;
 *   NEZ : tictac, oooh, demange, demange-b, inspire, ATCHOUM, pluie-verre, siffle-a/b, plante (l'étoile au plafond), pop (le nez), ploc (la bûche), roule ;
 *   RUE : pages, date, porte, racle, corneille, camion, sac, boule-tombe ; COMIQUES : tic, sting, whoosh, montee, grue, grave, fin ; pas-a, pas-b.
 *   Boucles (8 s, sans raccord) : salon (feu, bavardages), nuit (feu, tic-tac, vent), rue (vent gris), courant (ronflement de la guirlande).
 * Générés par `npx tsx scripts/gen-sfx-sapin.ts` dans video/public/sfx/sapin/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, pasPierre, pizz, marimba, riser, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.55, 0.6], [4.25, 0.3, 0.35], [6.63, 0.16, 0.2]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scieOnde = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
/** Voyelle chantée par des formants (jamais un mot). */
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Array<[number, number, number]>) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }

// ------------------------------------------------------------------ Le sapin
const verre = (f: number, v = 1, tau = 0.14) => { const b = buf(0.6); ajouter(b, cloche(f, 0.55, VERRE, tau, { frappe: 0.5 }), 0, v); return b; };
const bouleS = (f: number) => fait(0.6, (b) => { ajouter(b, verre(f), 0); ajouter(b, verre(f * 1.19, 0.5, 0.09), 0.06); });
const grelots = (n: number, sec: number, g: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) ajouter(b, cloche(3300 + 2300 * r(), 0.25, PARTIELS_CHAUDE, 0.035, { frappe: 0.4 }), (sec - 0.25) * (k / n) + 0.02 * r(), 0.3 + 0.4 * r()); }, { h: 0.25, r: 0.25 });
const branches = (sec: number, g: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < 34; k++) { const c = 2200 + 3600 * r(), d = 0.03 + 0.06 * r(); ajouter(b, bande(d, g + k, () => c, 1.3, (t) => bosse(t, d, 1.4)), (sec - 0.1) * r(), 0.25 + 0.5 * r()); } ajouter(b, bande(sec * 0.9, g + 90, () => 1500, 0.8, (t) => bosse(t, sec * 0.9, 1.4) * 0.45), 0); });
const ampoules = () => fait(0.8, (b) => { for (let k = 0; k < 4; k++) { ajouter(b, cloche(1400 + 260 * k, 0.1, BOIS, 0.012, { frappe: 0.5, brillance: 5000 }), k * 0.18, 0.5); ajouter(b, cloche(midi(84 + [0, 4, 7, 12][k]), 0.3, PARTIELS_CHAUDE, 0.06, { frappe: 0.1 }), k * 0.18, 0.22); } });
const cligne = (m: number) => fait(0.3, (b) => { ajouter(b, cloche(midi(m), 0.25, PARTIELS_CHAUDE, 0.07, { frappe: 0.2 }), 0, 0.7); ajouter(b, cloche(1900, 0.06, BOIS, 0.008, { frappe: 0.6, brillance: 6000 }), 0, 0.7); });

// ------------------------------------------------------------------ Le tirage
const secoue = () => fait(1.75, (b) => { const r = rng(51000); for (let k = 0; k < 11; k++) { const a = 0.03 + k * 0.145; ajouter(b, bande(0.1, 51001 + k, () => 1900 + 900 * (k % 2), 0.9, (t) => bosse(t, 0.1, 1.2)), a, 0.9); for (let i = 0; i < 4; i++) ajouter(b, bande(0.02, 51020 + k * 5 + i, () => 3500 + 2500 * r(), 2, (t) => expo(t, 0.004)), a + 0.08 * r(), 0.5); } ajouter(b, bruit(1.6, 51100, () => 260, (t) => 0.5 * Math.abs(Math.sin(TAU * 3.45 * t))), 0); });
const papiers = () => fait(1.1, (b) => { const r = rng(51200); ajouter(b, bande(0.3, 51201, (t) => 900 + 5200 * t, 1, (t) => bosse(t, 0.3, 1.2)), 0); for (let k = 0; k < 26; k++) ajouter(b, bande(0.06, 51210 + k, () => 2200 + 3400 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.015)), 0.05 + 0.85 * r() ** 1.4, 0.3 + 0.5 * r()); ajouter(b, osc(0.14, (t) => 300 + 2200 * t, (t) => bosse(t, 0.14) * 0.6, gorge), 0); });
const ticketS = () => fait(0.4, (b) => { ajouter(b, bande(0.2, 51300, (t) => 1500 + 9000 * t, 1, (t) => bosse(t, 0.2, 1.1)), 0); ajouter(b, bande(0.06, 51301, () => 3200, 1.4, (t) => expo(t, 0.012)), 0.2, 0.9); });
/** Toute la famille exulte : voyelles ouvertes qui montent + mains qui claquent. Aucun mot. */
const hourra = (sec = 1.7) => fait(sec, (b) => { const r = rng(51400); for (let k = 0; k < 9; k++) { const d = 0.7 + 0.6 * r(), f = k % 3 ? 300 + 220 * r() : 150 + 60 * r(); ajouter(b, voyelle(d, (t) => f * (1 + 0.35 * lisse(t / (d * 0.6)) + 0.02 * Math.sin(TAU * 6 * t + k)), (t) => att(t, 0.05) * lisse((d - t) / (d * 0.5)), [[720, 1, 5], [1250, 0.7, 7], [2700, 0.25, 9]]), 0.03 + 0.2 * r(), 0.3); } for (let k = 0; k < 40; k++) ajouter(b, bande(0.05, 51420 + k, () => 900 + 1300 * r(), 1.1, (t) => att(t, 0.001) * expo(t, 0.01)), 0.1 + (sec - 0.3) * r(), 0.35 + 0.4 * r()); }, { h: 0.3, r: 0.5 });
const claque = () => fait(1.5, (b) => { const r = rng(51500); for (let k = 0; k < 34; k++) ajouter(b, bande(0.05, 51501 + k, () => 800 + 1400 * r(), 1.1, (t) => att(t, 0.001) * expo(t, 0.011)), 1.35 * (k / 34) + 0.03 * r(), 0.45 + 0.5 * r()); }, { h: 0.28, r: 0.3 });
const soupir = () => fait(0.9, (b) => { ajouter(b, bande(0.85, 51600, (t) => 1100 - 700 * (t / 0.85), 1.1, (t) => att(t, 0.06) * lisse((0.85 - t) / 0.5)), 0); ajouter(b, osc(0.8, (t) => 330 * 2 ** (-1.2 * (t / 0.8)), (t) => bosse(t, 0.8) * 0.25, gorge), 0); }, { a: 0.02 });
const diapo = (m: number, g: number) => fait(0.4, (b) => { ajouter(b, bande(0.12, g, (t) => 600 + 9000 * t, 0.9, (t) => bosse(t, 0.12, 1.2)), 0); ajouter(b, cloche(260, 0.2, BOIS, 0.04, { frappe: 0.5 }), 0.1, 0.8); ajouter(b, marimba(m, 0.4, 1), 0.1, 0.8); });

// ------------------------------------------------------------------ La prise
const chut = () => fait(0.6, (b) => { ajouter(b, aigu(0.5, 52000, (t) => bosse(t, 0.5, 0.6) * 0.5), 0); ajouter(b, bande(0.5, 52001, () => 4200, 1.4, (t) => bosse(t, 0.5, 0.6)), 0); }, { h: 0.12 });
const ficheS = () => fait(0.35, (b) => { ajouter(b, cloche(820, 0.12, BOIS, 0.02, { frappe: 0.7, brillance: 4500 }), 0, 0.9); ajouter(b, cloche(1240, 0.12, BOIS, 0.018, { frappe: 0.7, brillance: 5000 }), 0.07, 1); });
function zap() {
  const b = buf(1.15), r = rng(52100);
  ajouter(b, osc(0.95, (t) => 100 + (Math.floor(t * 60) % 3) * 50, (t) => att(t, 0.001) * (t < 0.65 ? 0.75 : 0.75 * expo(t - 0.65, 0.09)) * (0.7 + 0.3 * Math.sin(TAU * 31 * t)), scieOnde), 0);
  ajouter(b, aigu(0.8, 52101, (t) => (0.35 + 0.65 * (Math.sin(TAU * 47 * t) > 0.2 ? 1 : 0)) * (t < 0.6 ? 0.5 : 0.5 * expo(t - 0.6, 0.06))), 0);
  for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, 52110 + k, () => 2500 + 5000 * r(), 2, (t) => expo(t, 0.005)), 0.75 * r(), 1.2);
  ajouter(b, bruit(0.12, 52150, () => 5000, (t) => expo(t, 0.02) * 1.6), 0); ajouter(b, osc(0.3, (t) => 60 + 140 * expo(t, 0.03), (t) => expo(t, 0.09)), 0);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.7, 2.2);
  return fondu(salle(b, 0.22, 0.78, 0.25), 0.0005, 0.25);
}
const gresille = () => fait(0.7, (b) => { const r = rng(52200); for (let k = 0; k < 16; k++) ajouter(b, bande(0.02, 52201 + k, () => 3000 + 4500 * r(), 2.5, (t) => expo(t, 0.004)), 0.6 * r() ** 1.6, 0.5 + 0.5 * r()); });
const fumee = () => fait(0.9, (b) => ajouter(b, bande(0.85, 52300, (t) => 3800 - 2400 * (t / 0.85), 0.9, (t) => att(t, 0.02) * expo(t, 0.25)), 0));

// ------------------------------------------------------------------ Le chat
/** Miaulement : hauteur en cloche, formants qui s'ouvrent puis se ferment. */
function miaule(d: number, f0: number, f1: number, f2: number, g: number, o: { nasal?: number } = {}) {
  const s = osc(d, (t) => { const k = t / d; return (k < 0.45 ? f0 + (f1 - f0) * lisse(k / 0.45) : f1 + (f2 - f1) * lisse((k - 0.45) / 0.55)) * (1 + 0.012 * Math.sin(TAU * 9 * t)); }, (t) => att(t, 0.04) * lisse((d - t) / (d * 0.35)), glotte), out = new Float32Array(s.length), r = rng(g);
  const bas = filtreBande(s, 900, 4), ouv = filtreBande(s, 1650, 5), haut = filtreBande(s, 3100, 7);
  for (let i = 0; i < out.length; i++) { const k = i / out.length, o1 = Math.sin(Math.PI * Math.min(1, k * 1.15)); out[i] = bas[i] * (1 - 0.4 * o1) + ouv[i] * (0.3 + 0.9 * o1) + haut[i] * 0.4 * o1 + (r() - 0.5) * 0.015 + s[i] * (o.nasal ?? 0.1); }
  return out;
}
const chatS = (b0: Float32Array) => fondu(salle(b0, 0.2, 0.74, 0.25), 0.004, 0.18);
const patounes = (n: number, pas: number) => fait(n * pas + 0.2, (b) => { for (let k = 0; k < n; k++) { ajouter(b, bruit(0.06, 53000 + k, () => 700, (t) => att(t, 0.002) * expo(t, 0.014) * 1.5), k * pas); ajouter(b, bande(0.03, 53050 + k, () => 3600, 1.6, (t) => expo(t, 0.005) * 0.3), k * pas + 0.01); } });
const griffes = () => fait(0.7, (b) => { const r = rng(53100); for (const a of [0, 0.17, 0.33]) { ajouter(b, bande(0.14, 53101 + a * 100, (t) => 2600 - 6000 * t, 1.1, (t) => att(t, 0.004) * lisse((0.14 - t) / 0.08)), a, 1); for (let k = 0; k < 7; k++) ajouter(b, bande(0.015, 53120 + k + a * 90, () => 2500 + 3000 * r(), 2, (t) => expo(t, 0.003)), a + 0.12 * r(), 0.9); } });
const bondS = (f: number) => fait(0.35, (b) => { ajouter(b, osc(0.22, (t) => f * (1 + 4.5 * t), (t) => att(t, 0.004) * bosse(t, 0.22, 0.7), gorge), 0); ajouter(b, bande(0.2, 53200, (t) => 700 + 3000 * t, 1, (t) => bosse(t, 0.2, 1.3) * 0.5), 0); });
const etoileTombe = () => fait(1.0, (b) => { ajouter(b, osc(0.5, (t) => 1500 * 2 ** (-2 * (t / 0.5)), (t) => att(t, 0.01) * lisse((0.5 - t) / 0.15) * 0.4), 0); [0.5, 0.63, 0.71].forEach((a, k) => { ajouter(b, cloche(2100 - 200 * k, 0.4, PARTIELS_CHAUDE, 0.1, { frappe: 0.5 }), a, 0.8 - 0.22 * k); ajouter(b, cloche(420, 0.1, BOIS, 0.02, { frappe: 0.5 }), a, 0.5 - 0.15 * k); }); });

// ------------------------------------------------------------------ L'arrosoir
const metal = () => fait(0.7, (b) => { ajouter(b, cloche(610, 0.6, PARTIELS_BRONZE, 0.14, { frappe: 0.4 }), 0, 0.8); ajouter(b, cloche(930, 0.4, PARTIELS_BRONZE, 0.08, { frappe: 0.4 }), 0.13, 0.4); ajouter(b, bruit(0.3, 54000, (t) => 500 + 900 * Math.abs(Math.sin(TAU * 4 * t)), (t) => bosse(t, 0.3) * 0.9), 0.15); });
const glou = (sec: number, n: number, g: number, f = 420) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const d = 0.05 + 0.05 * r(), f0 = f * (0.7 + 0.9 * r()) * (1 + 0.6 * (k / n)); ajouter(b, osc(d, (t) => f0 * (1 + 7 * t), (t) => bosse(t, d, 1.2)), (sec - 0.12) * (k / n) + 0.02 * r(), 0.35 + 0.4 * r()); } ajouter(b, bande(sec, g + 50, () => 1700, 0.8, (t) => bosse(t, sec, 0.4) * 0.25), 0); });
const joues = () => fait(0.7, (b) => ajouter(b, osc(0.65, (t) => 140 + 220 * lisse(t / 0.65) + 12 * Math.sin(TAU * 33 * t), (t) => att(t, 0.03) * lisse((0.65 - t) / 0.12) * 0.7, scieOnde), 0), { h: 0.1 });
const jet = () => fait(1.0, (b) => { ajouter(b, bande(0.6, 54200, (t) => 2300 + 500 * Math.sin(TAU * 11 * t), 0.9, (t) => att(t, 0.01) * lisse((0.6 - t) / 0.2)), 0, 0.9); ajouter(b, osc(0.12, (t) => 700 - 3000 * t, (t) => bosse(t, 0.12) * 0.8, gorge), 0); const r = rng(54210); for (let k = 0; k < 22; k++) { const f = 900 + 1500 * r(); ajouter(b, osc(0.04, (t) => f * (1 + 6 * t), (t) => bosse(t, 0.04)), 0.3 + 0.6 * r(), 0.3); } });

// ------------------------------------------------------------------ Les cadeaux
const cadeauS = (f: number, g: number) => fait(0.4, (b) => { ajouter(b, osc(0.18, (t) => f + 120 * expo(t, 0.015), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.12, g, () => 1200, (t) => att(t, 0.001) * expo(t, 0.022) * 1.4), 0); ajouter(b, bande(0.14, g + 1, () => 3800, 1.2, (t) => bosse(t, 0.14, 1.3) * 0.35), 0.03); });
const ruban = () => fait(0.45, (b) => ajouter(b, bande(0.35, 55100, (t) => 2000 + 3500 * Math.abs(Math.sin(TAU * 4 * t)), 1.6, (t) => bosse(t, 0.35, 0.8)), 0));
const ampouleMeurt = () => fait(1.0, (b) => { const r = rng(55200); for (const [a, d] of [[0, 0.1], [0.16, 0.05], [0.27, 0.12]]) ajouter(b, osc(d, () => 3200, (t) => bosse(t, d, 0.4) * 0.22, scieOnde), a); for (let k = 0; k < 9; k++) ajouter(b, bande(0.02, 55201 + k, () => 3500 + 3000 * r(), 2.5, (t) => expo(t, 0.004)), 0.4 * r(), 0.7); ajouter(b, osc(0.55, (t) => 2400 * 2 ** (-3 * (t / 0.55)), (t) => att(t, 0.005) * expo(t, 0.16) * 0.55), 0.4); });
/** Trois notes de basson qui baissent les bras. */
const triste = () => fait(1.5, (b) => { for (const [a, f, d] of [[0, 196, 0.3], [0.32, 185, 0.3], [0.66, 165, 0.75]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.04 * lisse(t / d) + 0.012 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.03) * lisse((d - t) / (d * 0.5)), glotte), () => 1300), a, 0.9); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ La scie
const clin = () => fait(0.6, (b) => ajouter(b, cloche(midi(93), 0.55, PARTIELS_CHAUDE, 0.14, { frappe: 0.2 }), 0, 0.7), { h: 0.35 });
const lame = () => fait(1.3, (b) => { ajouter(b, bande(0.4, 56000, (t) => 2400 + 8000 * t, 2.2, (t) => bosse(t, 0.4, 1.1)), 0); for (const [f, v] of [[1870, 0.6], [2790, 0.45], [4210, 0.3]]) ajouter(b, osc(1.0, (t) => f * (1 + 0.004 * Math.sin(TAU * 7 * t)), (t) => att(t, 0.01) * expo(t, 0.3) * v), 0.22); }, { h: 0.35, r: 0.5 });
const scieS = () => fait(0.8, (b) => { for (const [k, a] of [0, 0.19, 0.37].entries()) { const d = 0.17; ajouter(b, bande(d, 56100 + k, (t) => (k % 2 ? 1500 + 5000 * t : 2300 - 4500 * t), 1.6, (t) => bosse(t, d, 0.7) * (0.55 + 0.45 * Math.sin(TAU * 95 * t))), a); } });
const boing = () => fait(0.9, (b) => ajouter(b, osc(0.85, (t) => 170 * (1 + 0.9 * lisse(t / 0.12)) * (1 + 0.22 * Math.sin(TAU * 13 * t) * expo(t, 0.3)), (t) => att(t, 0.004) * expo(t, 0.26), gorge), 0));
const terre = () => fait(0.8, (b) => { const r = rng(56300); ajouter(b, bruit(0.2, 56301, () => 480, (t) => att(t, 0.002) * expo(t, 0.05) * 1.8), 0); for (let k = 0; k < 26; k++) ajouter(b, bruit(0.05, 56310 + k, () => 700 + 900 * r(), (t) => expo(t, 0.01)), 0.1 + 0.6 * r(), 0.8 * r()); });

// ------------------------------------------------------------------ Le nez… ATCHOUM
const tictac = (f: number) => fait(0.3, (b) => { ajouter(b, cloche(f, 0.2, BOIS, 0.03, { frappe: 0.6, brillance: 4200 }), 0, 1); ajouter(b, cloche(f * 0.5, 0.2, BOIS, 0.04, { frappe: 0.3 }), 0, 0.5); }, { h: 0.32, decay: 0.82, queue: 0.35 });
const oooh = () => fait(1.7, (b) => { const r = rng(57000); for (let k = 0; k < 10; k++) { const d = 1.1 + 0.4 * r(), f = k % 3 ? 260 + 160 * r() : 130 + 50 * r(); ajouter(b, voyelle(d, (t) => f * (1 + 0.16 * bosse(t, d) + 0.012 * Math.sin(TAU * 5.5 * t + k)), (t) => bosse(t, d, 0.9), [[420, 1, 5], [820, 0.6, 7], [2500, 0.1, 9]]), 0.2 * r(), 0.32); } }, { h: 0.4, a: 0.04, r: 0.5 });
const demange = (f: number, g: number) => fait(0.5, (b) => { for (let k = 0; k < 4; k++) ajouter(b, osc(0.07, (t) => f * (1 + 0.5 * Math.sin((Math.PI * t) / 0.07)) + 40 * k, (t) => bosse(t, 0.07, 1.2) * 0.8), k * 0.105, 1 - 0.12 * k); ajouter(b, bande(0.4, g, () => 5200, 1.4, (t) => bosse(t, 0.4) * 0.2), 0); }, { h: 0.12 });
/** L'inspiration interminable : air aspiré par à-coups, de plus en plus aigu, puis tout s'arrête. */
function inspire(sec = 1.2) {
  const b = buf(sec), f = (t: number) => { const k = t / sec; return 500 + 2600 * k * k; }, env = (t: number) => { const k = t / sec; return (0.25 + 0.75 * k) * (0.72 + 0.28 * Math.sin(TAU * (3 + 9 * k) * t)) * lisse((sec - t) / 0.03) * att(t, 0.05); };
  ajouter(b, bande(sec, 57100, f, 1.5, env), 0); ajouter(b, voyelle(sec, (t) => 280 * 1.9 ** (t / sec), (t) => env(t) * 0.55, [[700, 1, 4], [1300, 0.7, 6]]), 0); return fondu(b, 0.02, 0.012);
}
/** L'éternuement : une détente d'air énorme, un coup de grosse caisse, puis tout le verre de la maison qui part en étoile. */
function atchoum() {
  const b = buf(2.6), r = rng(57200);
  ajouter(b, voyelle(0.1, (t) => 420 + 900 * t, (t) => att(t, 0.004) * lisse((0.1 - t) / 0.03), [[800, 1, 4], [1500, 0.8, 5]]), 0, 1.2);
  ajouter(b, bande(0.75, 57201, (t) => 5200 * expo(t, 0.22) + 700, 0.7, (t) => att(t, 0.002) * expo(t, 0.17) * 2.4), 0.09); ajouter(b, aigu(0.4, 57202, (t) => att(t, 0.001) * expo(t, 0.07) * 0.9), 0.09);
  ajouter(b, voyelle(0.42, (t) => 520 * 2 ** (-1.1 * (t / 0.42)), (t) => att(t, 0.004) * expo(t, 0.14), [[560, 1, 4], [1000, 0.8, 5]]), 0.1, 1.5);
  ajouter(b, osc(1.0, (t) => 42 + 130 * expo(t, 0.045), (t) => att(t, 0.001) * expo(t, 0.26) * 1.7), 0.09);
  for (let k = 0; k < 60; k++) ajouter(b, verre(1100 + 3600 * r(), 1, 0.05 + 0.1 * r()), 0.12 + 1.1 * r() ** 1.6, 0.08 + 0.15 * r());
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.55, 1.9);
  return fondu(salle(b, 0.4, 0.87, 0.6), 0.0005, 0.9);
}
const pluieVerre = (sec: number, n: number, g: number) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const a = (sec - 0.5) * r() ** 1.2; ajouter(b, verre(1300 + 3400 * r(), 1, 0.05 + 0.08 * r()), a, 0.2 + 0.4 * r()); if (k % 3 === 0) ajouter(b, verre(1500 + 2000 * r(), 1, 0.04), a + 0.09, 0.2); } }, { h: 0.35, decay: 0.84, queue: 0.4, r: 0.5 });
const siffle = (f: number, g: number) => fait(0.5, (b) => { ajouter(b, osc(0.45, (t) => f * 2 ** (-0.8 * lisse((t - 0.15) / 0.2)), (t) => bosse(t, 0.45, 2) * 0.35), 0); ajouter(b, bande(0.45, g, (t) => f * 1.6 * 2 ** (-0.9 * lisse((t - 0.15) / 0.2)), 2, (t) => bosse(t, 0.45, 2)), 0); });
const plante = () => fait(1.0, (b) => { ajouter(b, cloche(240, 0.3, BOIS, 0.05, { frappe: 0.7, brillance: 3500 }), 0, 1); ajouter(b, osc(0.9, (t) => 190 * (1 + 0.02 * Math.sin(TAU * 21 * t)), (t) => att(t, 0.002) * expo(t, 0.22) * (0.5 + 0.5 * Math.sin(TAU * 21 * t)) * 0.8, gorge), 0.01); ajouter(b, cloche(2300, 0.6, PARTIELS_CHAUDE, 0.15, { frappe: 0.2 }), 0, 0.35); });
const pop = () => fait(0.3, (b) => { ajouter(b, osc(0.09, (t) => 320 + 1700 * lisse(t / 0.06), (t) => att(t, 0.001) * expo(t, 0.022), gorge), 0); ajouter(b, bruit(0.03, 57400, () => 3000, (t) => expo(t, 0.005)), 0); });
const ploc = () => fait(0.7, (b) => { ajouter(b, bruit(0.25, 57500, (t) => 1500 * expo(t, 0.06) + 200, (t) => att(t, 0.002) * expo(t, 0.06) * 1.8), 0); ajouter(b, osc(0.16, (t) => 210 + 520 * lisse((t - 0.03) / 0.1), (t) => bosse(t, 0.16), gorge), 0.05); const r = rng(57510); for (let k = 0; k < 8; k++) ajouter(b, bruit(0.05, 57511 + k, () => 900, (t) => expo(t, 0.012)), 0.15 + 0.4 * r(), 0.7); });
function roule(sec: number) { const b = buf(sec), r = rng(57600); ajouter(b, bande(sec, 57601, () => 620, 1.4, (t) => (1 - t / sec) ** 0.8 * (0.5 + 0.5 * Math.sin(TAU * (3.4 - 2.2 * (t / sec)) * t))), 0, 0.9); for (let k = 0; k < 9; k++) { const u = k / 9; ajouter(b, verre(1500 + 350 * r(), 1, 0.03), sec * (1 - (1 - u) ** 1.6), 0.18 * (1 - 0.7 * u)); } ajouter(b, verre(1720, 1, 0.12), sec - 0.35, 0.35); return fondu(salle(b, 0.35, 0.84, 0.4), 0.02, 0.4); }

// ------------------------------------------------------------------ Le 6 janvier
const pages = () => fait(1.1, (b) => { for (let k = 0; k < 13; k++) { ajouter(b, bande(0.075, 58000 + k, (t) => 1500 + 14000 * t + 70 * k, 1, (t) => bosse(t, 0.075, 1.1)), k * 0.075, 0.8); ajouter(b, bande(0.02, 58050 + k, () => 3600, 2, (t) => expo(t, 0.004)), k * 0.075 + 0.05, 0.7); } });
const dateS = () => fait(1.5, (b) => { ajouter(b, cloche(82, 1.4, PARTIELS_BRONZE, 0.5, { frappe: 0.3, brillance: 1300 }), 0, 0.9); ajouter(b, osc(0.5, (t) => 48 + 70 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.16) * 1.2), 0); }, { h: 0.35, decay: 0.85, queue: 0.4, r: 0.6 });
const porteS = () => fait(0.8, (b) => { ajouter(b, osc(0.3, (t) => 70 + 130 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.09) * 1.3), 0); ajouter(b, bruit(0.2, 58200, () => 1500, (t) => att(t, 0.001) * expo(t, 0.035) * 1.8), 0); ajouter(b, cloche(1350, 0.2, BOIS, 0.03, { frappe: 0.5 }), 0.05, 0.5); }, { h: 0.35, r: 0.35 });
const racle = () => fait(0.6, (b) => { ajouter(b, bande(0.45, 58300, () => 780, 1.6, (t) => bosse(t, 0.45, 0.6) * (0.6 + 0.4 * Math.sin(TAU * 29 * t))), 0); ajouter(b, bruit(0.12, 58301, () => 400, (t) => expo(t, 0.03) * 1.8), 0.42); });
/** Une corneille, au loin, qui n'en pense pas moins. */
const corneille = () => fait(1.2, (b) => { for (const [a, d, f] of [[0, 0.26, 540], [0.36, 0.3, 500], [0.76, 0.24, 520]]) { const s = osc(d, (t) => f * (1.05 - 0.2 * (t / d)) * (1 + 0.05 * Math.sin(TAU * 71 * t)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.4)) * (0.6 + 0.4 * Math.sin(TAU * 63 * t)), scieOnde), y = filtreBande(s, 1250, 3), z = filtreBande(s, 2300, 4); for (let i = 0; i < y.length; i++) y[i] += 0.6 * z[i]; ajouter(b, y, a); } }, { h: 0.5, decay: 0.86, queue: 0.5, r: 0.5 });
const camion = () => fait(2.4, (b) => { ajouter(b, bruit(2.3, 58400, () => 170, (t) => bosse(t, 2.3, 0.7) * (0.8 + 0.2 * Math.sin(TAU * 13 * t)) * 2), 0); for (const a of [0.5, 1.1, 1.7]) ajouter(b, osc(0.28, () => 1040, (t) => bosse(t, 0.28, 0.35) * 0.12), a); }, { h: 0.5, decay: 0.86, queue: 0.5, a: 0.2, r: 0.7 });
const bouleTombe = () => fait(1.5, (b) => { ajouter(b, bruit(0.1, 58500, () => 600, (t) => expo(t, 0.025) * 1.5), 0); ajouter(b, verre(1650, 0.6, 0.1), 0); [0.42, 0.62, 0.75, 0.83].forEach((a, k) => ajouter(b, verre(1750 + 60 * k, 1, 0.09), a, 0.9 * 0.6 ** k)); ajouter(b, bande(0.5, 58510, () => 900, 1.6, (t) => (1 - t / 0.5) * 0.25), 0.88); });

// ------------------------------------------------------------------ Ponctuations comiques
const tic = (f: number) => fait(0.12, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.5, brillance: 3800 }), 0), { h: 0.35, decay: 0.82, queue: 0.35 });
const sting = () => fait(1.1, (b) => { for (const [a, f, d] of [[0, 156, 0.24], [0.28, 110, 0.55]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.05 * lisse(t / d)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.5)), glotte), () => 1500), a); }, { h: 0.25 });
const whoosh = (d: number, g: number) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 380 + 1900 * bosse(t, d), 1, (t) => bosse(t, d, 1.6)), 0), { h: 0.15, a: 0.01, r: 0.12 });
const montee = () => { const b = riser(1.5); ajouter(b, osc(1.5, (t) => 120 * 3.6 ** (t / 1.5), (t) => (t / 1.5) ** 2 * 0.45 * (0.6 + 0.4 * Math.sin(TAU * (6 + 14 * t) * t)), gorge), 0); return fondu(b, 0.02, 0.012); };
const grue = () => fait(1.5, (b) => { ajouter(b, bande(1.1, 59000, (t) => 260 + 2100 * lisse(t), 1.1, (t) => bosse(t, 1.1, 1.3)), 0); [53, 60, 65, 69].forEach((m, k) => ajouter(b, marimba(m, 0.8, 1), 0.06 + k * 0.17, 0.55 + 0.1 * k)); }, { h: 0.35, decay: 0.84, queue: 0.4, r: 0.4 });
const tadam = () => fait(1.1, (b) => { [[0, 60], [0.12, 64], [0.24, 67], [0.4, 72]].forEach(([a, m]) => { ajouter(b, marimba(m, 0.8, 1), a, 0.8); ajouter(b, cloche(midi(m + 24), 0.5, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), a, 0.2); }); }, { h: 0.3, r: 0.4 });
const fin = () => fait(1.5, (b) => { [[0, 65], [0.13, 69], [0.26, 72], [0.52, 77]].forEach(([a, m]) => ajouter(b, marimba(m, 0.9, 1), a, 0.8)); for (let k = 0; k < 5; k++) ajouter(b, cloche(3600 + 500 * k, 0.2, PARTIELS_CHAUDE, 0.03, { frappe: 0.4 }), 0.72 + k * 0.05, 0.25); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
function feu(out: Float32Array, g: number, v: number) { const r = rng(g); for (let k = 0; k < 90; k++) dansBoucle(out, bande(0.03, g + 1 + k, () => 900 + 3800 * r(), 1.6, (t) => att(t, 0.0006) * expo(t, 0.004 + 0.006 * r())), 8 * r(), v * (0.15 + 0.6 * r() ** 3)); for (let k = 0; k < 6; k++) dansBoucle(out, bruit(0.2, g + 200 + k, () => 420, (t) => att(t, 0.004) * expo(t, 0.05)), 8 * r(), v * 0.6); }
function salonS() { const m = murmure(8, 59100, 10), v = vent(8, 59101, 190), out = new Float32Array(m.length), r = rng(59102); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.42 + v[i] * 0.16; feu(out, 59110, 0.5); for (let k = 0; k < 9; k++) dansBoucle(out, cloche(2300 + 2000 * r(), 0.4, PARTIELS_CHAUDE, 0.06, { frappe: 0.3 }), 8 * r(), 0.05 + 0.05 * r()); return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 6000)); }
function nuitS() { const v = vent(8, 59300, 240), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42; feu(out, 59310, 0.6); for (let k = 0; k < 8; k++) { dansBoucle(out, cloche(k % 2 ? 1080 : 1320, 0.15, BOIS, 0.02, { frappe: 0.6, brillance: 3600 }), k, 0.16); } return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 5200)); }
function rueS() { const v = vent(8, 59500, 420), g = vent(8, 59501, 180), out = new Float32Array(v.length), r = rng(59502); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.6 + g[i] * 0.55; for (let k = 0; k < 5; k++) dansBoucle(out, bande(0.5, 59510 + k, (t) => 1600 + 700 * Math.sin(TAU * 3 * t), 1.2, (t) => bosse(t, 0.5, 1.4)), 8 * r(), 0.12); dansBoucle(out, bruit(2.4, 59520, () => 150, (t) => bosse(t, 2.4) * 1.4), 3.2, 0.6); return periodique(out, (y) => passeBas(passeHaut(y, 50), () => 3600)); }
function courant() { const n = 8 * SR, out = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, a = 0.75 + 0.25 * Math.sin(TAU * 1.25 * t); out[i] = (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t) + 0.35 * Math.sin(TAU * 300 * t) + 0.22 * Math.sin(TAU * 500 * t) + 0.12 * Math.sin(TAU * 1100 * t)) * a; } for (let k = 0; k < 20; k++) dansBoucle(out, cloche(k % 2 ? 1750 : 2050, 0.08, BOIS, 0.007, { frappe: 0.7, brillance: 5500 }), k * 0.4, 0.55); return out; }

export function genererSapin(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salon", salonS()); w("nuit", nuitS()); w("rue", rueS()); w("courant", courant());
  w("grelots", grelots(16, 0.9, 50000)); w("grelot", grelots(5, 0.4, 50050)); w("boule-a", bouleS(1650)); w("boule-b", bouleS(2080)); w("boule-c", bouleS(1390)); w("branches", branches(0.6, 50100)); w("branches-fort", branches(1.0, 50200)); w("ampoules", ampoules()); w("cligne-a", cligne(88)); w("cligne-b", cligne(83));
  w("secoue", secoue()); w("papiers", papiers()); w("ticket", ticketS()); w("hourra", hourra()); w("claque", claque()); w("soupir", soupir()); w("diapo-1", diapo(72, 51700)); w("diapo-2", diapo(69, 51710)); w("diapo-3", diapo(64, 51720)); w("tadam", tadam());
  w("chut", chut()); w("fiche", ficheS()); w("zap", zap()); w("gresille", gresille()); w("fumee", fumee());
  w("miaou", chatS(miaule(0.7, 420, 720, 480, 53300))); w("miaou-fier", chatS(miaule(0.42, 380, 560, 520, 53310, { nasal: 0.25 }))); w("miaou-vol", chatS(miaule(1.1, 560, 980, 420, 53320))); w("patounes", patounes(5, 0.09)); w("patounes-vite", patounes(9, 0.062)); w("griffes", griffes()); w("bond", bondS(280)); w("etoile-tombe", etoileTombe());
  w("metal", metal()); w("eau", glou(0.75, 16, 54100)); w("joues", joues()); w("jet", jet());
  w("cadeau-a", cadeauS(92, 55000)); w("cadeau-b", cadeauS(118, 55010)); w("cadeau-c", cadeauS(74, 55020)); w("ruban", ruban()); w("ampoule-meurt", ampouleMeurt()); w("triste", triste());
  w("clin", clin()); w("lame", lame()); w("scie", scieS()); w("boing", boing()); w("terre", terre());
  w("tic-tac-a", tictac(1320)); w("tic-tac-b", tictac(1040)); w("oooh", oooh()); w("demange", demange(1250, 57050)); w("demange-b", demange(1500, 57060)); w("inspire", inspire()); w("atchoum", atchoum()); w("pluie-verre", pluieVerre(2.0, 46, 57300)); w("siffle-a", siffle(1500, 57350)); w("siffle-b", siffle(1150, 57360)); w("plante", plante()); w("pop", pop()); w("ploc", ploc()); w("roule", roule(2.6));
  w("pages", pages()); w("date", dateS()); w("porte", porteS()); w("racle", racle()); w("corneille", corneille()); w("camion", camion()); w("boule-tombe", bouleTombe());
  w("tic", tic(1500)); w("toc", tic(1120)); w("sting", sting()); w("whoosh", whoosh(0.5, 59600)); w("montee", montee()); w("grue", grue()); w("fin", fin()); w("pizz", fait(0.4, (b) => ajouter(b, pizz(60, 0.35, 1), 0))); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3));
}
