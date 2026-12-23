/**
 * Bruitages du lieu « cabane » (Marie Curie : la veilleuse, le hangar, les chaudrons, 1898, 1902) : 100 % synthétisés, déterministes, AUCUN mot,
 * aucun échantillon externe.
 *   Chambre : respire, pouls, ombre, medaille, vide, tube, drap.   Hangar : pas, porte, cheval, patates, goutte, goutte-2, papiers, plume, crayon,
 *   aiguille, etincelle, lueur, couvercle, balance, lampe, allumage, chaleur.   Chaudrons : barre, racle, racle-2, bulle, caillou, soupir, sacs, planches, plongee.
 *   Gens : hum, oh, manteau, tape.   Boucles (8 s, sans raccord) : amb-lueur, amb-nuit, amb-hangar, amb-chaudrons, amb-pluie, amb-neige, amb-cour, amb-soiree.
 * Générés dans video/public/sfx/curie-cabane/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, filtreBande, cloche, murmure, vent, lisse, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.42);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return fondu(x, 0.0005, Math.min(0.3, queue * 0.6));
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function boucleDans(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];
const FER: Partiel[] = [[1, 1, 1], [1.48, 0.6, 0.7], [2.76, 0.6, 0.5], [3.9, 0.34, 0.34], [5.4, 0.3, 0.22], [7.1, 0.16, 0.14]];
const LAITON: Partiel[] = [[1, 1, 1], [2.01, 0.42, 0.6], [2.98, 0.3, 0.42], [5.1, 0.16, 0.2]];

// ------------------------------------------------------------------ Chambre
const respire = () => { const b = buf(3.4); ajouter(b, bande(1.4, 11, (t) => 700 + 260 * cl(1.4, t), 0.8, (t) => cl(1.4, t) ** 1.6 * 0.5), 0.05); ajouter(b, bande(1.7, 13, (t) => 620 - 160 * (t / 1.7), 0.7, (t) => cl(1.7, t) ** 1.4 * 0.7), 1.6); return passeBas(b, () => 1800); };
const pouls = () => { const b = buf(1.1); for (const [t0, v] of [[0, 1], [0.24, 0.66]]) ajouter(b, osc(0.36, (t) => 46 * (1 + 0.7 * expo(t, 0.03)), (t) => att(t, 0.006) * expo(t, 0.09) * v), t0); return salle(b, 0.2, 0.8, 0.4); };
const ombre = () => { const b = buf(3.4), e = (t: number) => lisse(t / 2.2) * (1 - lisse((t - 2.5) / 0.9)); ajouter(b, osc(3.4, (t) => 52 - 4 * t, (t) => e(t) * 0.7), 0); ajouter(b, osc(3.4, (t) => 77.5 - 5 * t, (t) => e(t) * 0.35 * (1 + 0.3 * Math.sin(TAU * 3 * t))), 0); ajouter(b, bruit(3.4, 17, (t) => 180 + 240 * e(t), (t) => e(t) * 0.7), 0); return salle(b, 0.35, 0.88, 0.8); };
const medaille = () => { const b = buf(2.6); ajouter(b, cloche(1180, 2.4, LAITON, 0.7, { frappe: 0.1 }), 0, 0.7); ajouter(b, cloche(1575, 2.2, LAITON, 0.55, { frappe: 0.08 }), 0.34, 0.6); return salle(b, 0.4, 0.86, 0.8); };
const vide = () => { const b = buf(1.8); ajouter(b, osc(1.6, (t) => 392 - 30 * t, (t) => att(t, 0.02) * expo(t, 0.4) * 0.5), 0); ajouter(b, osc(1.6, (t) => 294 - 24 * t, (t) => att(t, 0.02) * expo(t, 0.5) * 0.5), 0.26); return salle(b, 0.5, 0.88, 0.9); };
const tube = () => { const b = buf(0.6); ajouter(b, cloche(2150, 0.5, VERRE, 0.09, { frappe: 0.3 }), 0, 0.5); ajouter(b, osc(0.2, () => 210, (t) => att(t, 0.001) * expo(t, 0.03) * 0.8), 0); ajouter(b, bruit(0.1, 23, () => 1400, (t) => expo(t, 0.015) * 0.7), 0); return salle(b, 0.16, 0.7, 0.3); };
const drap = () => { const b = buf(0.9); ajouter(b, bande(0.8, 27, (t) => 1500 + 900 * Math.sin(t * 9), 0.6, (t) => cl(0.8, t) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 31))), 0); return fondu(b, 0.02, 0.2); };

// ------------------------------------------------------------------ Hangar
const pas = () => { const b = buf(0.34); ajouter(b, osc(0.24, (t) => 74 * (1 + 0.8 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.05) * 0.9), 0); ajouter(b, bruit(0.22, 33, (t) => 1500 * expo(t, 0.08) + 300, (t) => att(t, 0.004) * expo(t, 0.05) * 0.9), 0); ajouter(b, bande(0.12, 35, () => 3200, 0.8, (t) => cl(0.12, t) * 0.12), 0.03); return salle(b, 0.14, 0.7, 0.2); };
/** Porte de planches : gonds qui grincent, puis le battant qui cogne. */
const porteB = () => { const b = buf(1.5), r = rng(41); let ph = 0; const g = buf(1.0); for (let i = 0; i < g.length; i++) { const t = i / SR, f = 330 + 170 * Math.sin(t * 5.2) + 60 * Math.sin(t * 23); ph += (TAU * f) / SR; g[i] = (Math.sin(ph) + 0.6 * Math.sin(2.02 * ph) + 0.4 * Math.sin(3.1 * ph)) * cl(1.0, t) ** 1.2 * (0.35 + 0.25 * Math.sin(t * 70) + 0.1 * r()); } ajouter(b, filtreBande(g, 900, 0.7), 0, 0.8); ajouter(b, osc(0.4, () => 92, (t) => att(t, 0.002) * expo(t, 0.09)), 0.98); ajouter(b, bruit(0.2, 43, () => 900, (t) => expo(t, 0.04)), 0.98); return salle(b, 0.26, 0.8, 0.5); };
/** Cheval qui s'ébroue (souffle à lèvres battantes) et un coup de sabot. */
const chevalS = () => { const b = buf(1.5); const s = bruit(0.85, 47, (t) => 1500 - 900 * t, (t) => att(t, 0.04) * (1 - lisse((t - 0.4) / 0.45)) * (0.45 + 0.55 * Math.abs(Math.sin(TAU * (17 - 6 * t) * t)))); ajouter(b, s, 0, 1.1); ajouter(b, osc(0.8, (t) => 96 - 30 * t, (t) => att(t, 0.05) * (1 - lisse((t - 0.3) / 0.5)) * 0.4 * (0.5 + 0.5 * Math.sin(TAU * 21 * t))), 0); for (const t0 of [0.98, 1.16]) { ajouter(b, osc(0.2, (t) => 310 * (1 + 0.5 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.03) * 0.5), t0); ajouter(b, bruit(0.1, 49, () => 1600, (t) => expo(t, 0.02) * 0.4), t0); } return salle(b, 0.2, 0.76, 0.4); };
/** Roulade molle de patates : petits chocs ronds. */
function patates() { const b = buf(0.8), r = rng(53); ajouter(b, osc(0.2, (t) => 300 + 900 * t * 5, (t) => cl(0.2, t) ** 2 * 0.4), 0); for (let i = 0; i < 9; i++) { const t0 = 0.08 + i * 0.055 + 0.02 * r(), v = 1 - i * 0.08; ajouter(b, osc(0.14, (t) => (150 + 60 * r()) * (1 + 0.5 * expo(t, 0.015)), (t) => att(t, 0.002) * expo(t, 0.03) * v * 0.8), t0); ajouter(b, bruit(0.06, 55 + i, () => 900, (t) => expo(t, 0.012) * v * 0.5), t0); } return salle(b, 0.14, 0.7, 0.25); }
const goutte = (f: number) => { const b = buf(0.7); ajouter(b, osc(0.16, (t) => f + f * 1.5 * lisse(t / 0.07), (t) => att(t, 0.004) * expo(t, 0.035)), 0); ajouter(b, osc(0.3, (t) => f * 0.62 * (1 + 0.5 * lisse(t / 0.1)), (t) => att(t, 0.01) * expo(t, 0.06) * 0.6), 0.05); ajouter(b, cloche(f * 2.3, 0.5, FER, 0.1, { frappe: 0 }), 0, 0.1); ajouter(b, aigu(0.05, 61, (t) => expo(t, 0.006) * 0.4), 0); return salle(b, 0.4, 0.82, 0.5); };
function papiersB() { const b = buf(1.8), r = rng(67); for (let i = 0; i < 22; i++) { const t0 = i * 0.07 + 0.03 * r(), d = 0.09 + 0.06 * r(); ajouter(b, bande(d, 68 + i, () => 1800 + 2600 * r(), 0.8, (t) => cl(d, t) ** 1.4 * (0.35 + 0.5 * r()) * cl(1.75, t0)), t0); } ajouter(b, bande(1.7, 95, (t) => 420 + 300 * cl(1.7, t), 0.8, (t) => cl(1.7, t) ** 1.5 * 0.6), 0); return fondu(b, 0.01, 0.2); }
/** Grattement de plume (sec) ou de crayon (sourd, granuleux). */
function gratte(dur: number, g: number, f: number, n: number) { const b = buf(dur), r = rng(g); for (let i = 0; i < n; i++) { const d = (dur / n) * (0.6 + 0.3 * r()), t0 = (i * dur) / n, h = f * (0.8 + 0.5 * r()); ajouter(b, bande(d, g + i, (t) => h * (1 + 0.3 * (t / d)), 1.3, (t) => cl(d, t) ** 0.8 * (0.5 + 0.5 * r())), t0); } return fondu(b, 0.004, 0.05); }
const aiguille = () => { const b = buf(0.9); for (let i = 0; i < 5; i++) { ajouter(b, osc(0.05, () => 1900 - 180 * i, (t) => att(t, 0.0006) * expo(t, 0.007) * (1 - i * 0.17)), i * 0.075 + i * i * 0.008); ajouter(b, aigu(0.02, 101 + i, (t) => expo(t, 0.003) * 0.4 * (1 - i * 0.17)), i * 0.075 + i * i * 0.008); } return salle(b, 0.18, 0.72, 0.25); };
/** L'étincelle : un grésillement, puis des pointes de verre claires qui montent. */
function etincelleB() { const b = buf(2.4), r = rng(111); ajouter(b, bande(0.5, 112, (t) => 2400 + 3600 * t, 0.9, (t) => att(t, 0.003) * expo(t, 0.14) * 0.6), 0); [1568, 2093, 2637, 3136, 4186].forEach((f, i) => ajouter(b, cloche(f, 1.6, VERRE, 0.4 - 0.04 * i, { frappe: 0.05 }), 0.02 + i * 0.075, 0.42 - 0.05 * i)); for (let i = 0; i < 18; i++) ajouter(b, cloche(3200 + 3600 * r(), 0.3, VERRE, 0.05, { frappe: 0 }), 0.2 + 1.3 * r(), 0.09); return salle(b, 0.4, 0.86, 0.9); }
/** La lueur du radium s'éveille : souffle doux et harmoniques de verre frotté. */
function lueurB(dur: number, f0: number) { const b = buf(dur), e = (t: number) => lisse(t / (dur * 0.45)) * (1 - lisse((t - dur * 0.6) / (dur * 0.4))); [1, 1.5, 2.01, 3.02, 4.03].forEach((h, i) => ajouter(b, osc(dur, () => f0 * h, (t) => e(t) * (0.42 / (1 + i)) * (1 + 0.25 * Math.sin(TAU * (0.9 + 0.35 * i) * t + i))), 0)); ajouter(b, bande(dur, 121, () => 3800, 0.6, (t) => e(t) * 0.12), 0); return salle(b, 0.5, 0.9, 0.9); }
const couvercle = () => { const b = buf(1.6); ajouter(b, cloche(720, 1.5, LAITON, 0.34, { frappe: 0.2 }), 0, 0.7); ajouter(b, bande(0.3, 131, (t) => 1800 + 2600 * t, 1, (t) => cl(0.3, t) ** 2 * 0.3), 0.04); return salle(b, 0.28, 0.82, 0.5); };
const balanceB = () => { const b = buf(1.4); [2350, 2960, 2480].forEach((f, i) => ajouter(b, cloche(f, 0.9, LAITON, 0.16, { frappe: 0.1 }), i * 0.2 + 0.02 * i * i, 0.5 - 0.12 * i)); ajouter(b, osc(0.08, () => 480, (t) => att(t, 0.001) * expo(t, 0.012) * 0.3), 0); return salle(b, 0.3, 0.8, 0.4); };
/** La clé de la lampe qui tourne, la flamme qu'on souffle. */
const lampe = () => { const b = buf(0.9); for (let i = 0; i < 5; i++) ajouter(b, bande(0.03, 141 + i, () => 2600 + 200 * i, 1.4, (t) => expo(t, 0.007) * 0.7), i * 0.042); ajouter(b, bruit(0.4, 147, (t) => 1500 * expo(t, 0.12) + 160, (t) => att(t, 0.01) * expo(t, 0.09)), 0.23); return salle(b, 0.2, 0.76, 0.3); };
/** Tout le hangar s'illumine : une pluie de petits verres, de plus en plus dense, sur un souffle. */
function allumage() { const b = buf(3.6), r = rng(151); ajouter(b, lueurB(2.8, 261.6), 0.05, 0.6); const G = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349, 2637, 3136]; for (let i = 0; i < 46; i++) { const u = (i / 46) ** 0.8; ajouter(b, cloche(G[Math.floor(r() * 9)] * (r() > 0.7 ? 2 : 1), 1.0, VERRE, 0.18 + 0.12 * r(), { frappe: 0.03 }), 0.05 + 1.5 * u + 0.05 * r(), 0.16 + 0.1 * r()); } return salle(b, 0.55, 0.9, 1.2); }
const chaleur = () => { const b = lueurB(2.2, 196); ajouter(b, bruit(2.2, 161, () => 340, (t) => cl(2.2, t) * 0.5), 0); return b; };

// ------------------------------------------------------------------ Chaudrons
const barreB = () => { const b = buf(1.5); ajouter(b, cloche(286, 1.4, FER, 0.26, { frappe: 0.6 }), 0, 0.8); ajouter(b, cloche(311, 1.2, FER, 0.16, { frappe: 0.3 }), 0.11, 0.36); ajouter(b, osc(0.3, () => 88, (t) => att(t, 0.001) * expo(t, 0.05) * 0.8), 0); return salle(b, 0.28, 0.82, 0.5); };
/** La barre racle la fonte dans la pâte épaisse : un tour complet. */
function racle(g: number, lourd: number) { const D = 1.5 + 0.5 * lourd, b = buf(D); ajouter(b, bande(D, g, (t) => 620 - 200 * lourd + 260 * Math.sin((TAU * t) / D), 1.6, (t) => cl(D, t) ** 0.8 * (0.35 + 0.3 * Math.sin(t * 41) * Math.sin(t * 13))), 0); ajouter(b, bruit(D, g + 1, () => 260, (t) => cl(D, t) * 1.2), 0); ajouter(b, filtreBande(bruit(D, g + 2, () => 3000, (t) => cl(D, t) ** 2 * 0.5), 1480, 4), 0, 0.5); for (let i = 0; i < 4; i++) ajouter(b, osc(0.16, (t) => 120 + 200 * lisse(t / 0.12), (t) => cl(0.16, t) * 0.6), 0.2 + i * 0.3 * D * 0.7); return salle(b, 0.16, 0.74, 0.3); }
const bulle = () => { const b = buf(0.9), r = rng(171); for (let i = 0; i < 6; i++) { const f = 110 + 120 * r(), d = 0.12 + 0.05 * r(); ajouter(b, osc(d, (t) => f * (1 + 1.3 * (t / d) ** 2), (t) => cl(d, t) ** 0.7 * (0.6 + 0.4 * r())), i * 0.12 + 0.03 * r()); } return salle(b, 0.12, 0.7, 0.2); };
function cailloux(n: number, dur: number, g: number) { const b = buf(dur), r = rng(g); for (let i = 0; i < n; i++) { const t0 = (dur - 0.2) * r(), f = 700 + 1500 * r(), v = 0.3 + 0.7 * r(); ajouter(b, osc(0.06, (t) => f * (1 + 0.3 * expo(t, 0.004)), (t) => att(t, 0.0008) * expo(t, 0.008) * v), t0); ajouter(b, bruit(0.06, g + i, () => 2600, (t) => expo(t, 0.009) * v * 0.9), t0); ajouter(b, osc(0.1, () => 170 + 60 * r(), (t) => att(t, 0.001) * expo(t, 0.02) * v * 0.5), t0); } return salle(b, 0.14, 0.72, 0.25); }
const soupir = () => { const b = buf(2.0); ajouter(b, bande(0.6, 181, (t) => 900 + 500 * t, 0.8, (t) => cl(0.6, t) ** 1.6 * 0.5), 0); ajouter(b, bande(1.25, 183, (t) => 980 - 420 * (t / 1.25), 0.7, (t) => att(t, 0.08) * (1 - lisse((t - 0.2) / 1.05)) * 0.9), 0.66); return fondu(b, 0.01, 0.2); };
/** La montagne : des sacs qui tombent, de plus en plus lourds et rapprochés, sur un grondement qui monte. */
function sacs() { const D = 3.0, b = buf(D), r = rng(191); for (let i = 0; i < 26; i++) { const u = (i / 26) ** 0.85, t0 = u * 2.05 + 0.02 * r(), v = 0.35 + 0.65 * u; ajouter(b, osc(0.4, (t) => (66 + 26 * r()) * (1 + 0.8 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.075) * v), t0); ajouter(b, bruit(0.24, 192 + i, (t) => 900 * expo(t, 0.06) + 200, (t) => att(t, 0.002) * expo(t, 0.05) * v), t0); } ajouter(b, osc(D, (t) => 34 + 9 * lisse(t / 2), (t) => lisse(t / 2) * (1 - lisse((t - 2.1) / 0.8)) * 0.8), 0); ajouter(b, bruit(D, 230, (t) => 120 + 260 * lisse(t / 2), (t) => lisse(t / 2) * (1 - lisse((t - 2.1) / 0.8)) * 0.8), 0); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5); return salle(b, 0.4, 0.88, 1.0); }
const planchesB = () => { const b = buf(1.4), r = rng(241); ajouter(b, osc(0.7, (t) => 52 * (1 + expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, 0.18)), 0); for (let i = 0; i < 9; i++) { const t0 = i < 3 ? i * 0.03 : 0.12 + 0.9 * r(), v = i < 3 ? 1 : 0.4; ajouter(b, osc(0.12, () => 260 + 420 * r(), (t) => att(t, 0.0008) * expo(t, 0.022) * v * 0.7), t0); ajouter(b, bruit(0.12, 243 + i, () => 2400, (t) => expo(t, 0.02) * v), t0); } for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.4); return salle(b, 0.36, 0.86, 0.8); };
const plongee = () => { const b = buf(1.5); ajouter(b, bande(1.4, 251, (t) => 300 + 2300 * lisse(t / 1.0), 0.9, (t) => cl(1.4, t) ** 2), 0); ajouter(b, osc(1.4, (t) => 90 + 130 * lisse(t / 1.1), (t) => cl(1.4, t) ** 2 * 0.4), 0); return fondu(b, 0.02, 0.2); };

// ------------------------------------------------------------------ Gens
/** Un « hm » bourru, bouche fermée (aucun mot). */
const hum = () => { const b = osc(0.62, (t) => 128 + 34 * Math.sin((t / 0.62) * PI) - 20 * t, (t) => cl(0.62, t) ** 0.8, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.12 * Math.sin(4 * p)); return salle(passeBas(b, () => 520), 0.14, 0.72, 0.25); };
/** Souffle de surprise d'un petit groupe. */
function oh() { const b = buf(1.5), r = rng(261); for (let v = 0; v < 5; v++) { const f = 170 + 210 * r(), t0 = 0.05 * r(), d = 0.75 + 0.3 * r(); const s = osc(d, (t) => f * (1 + 0.14 * cl(d, t) - 0.12 * (t / d)), (t) => att(t, 0.07) * (1 - lisse((t - d * 0.35) / (d * 0.65))), (p) => Math.sin(p) + 0.55 * Math.sin(2 * p) + 0.34 * Math.sin(3 * p) + 0.2 * Math.sin(4 * p)); ajouter(b, filtreBande(s, 520, 1.1), t0, 0.5); ajouter(b, bande(d, 263 + v, () => 900, 0.8, (t) => cl(d, t) ** 2 * 0.2), t0); } return salle(b, 0.34, 0.84, 0.5); }
const manteau = () => { const b = buf(0.8); ajouter(b, bande(0.5, 271, (t) => 700 + 1400 * cl(0.5, t), 0.7, (t) => cl(0.5, t) ** 1.6), 0); ajouter(b, bruit(0.3, 273, () => 500, (t) => cl(0.3, t) * 0.8), 0.2); return fondu(b, 0.01, 0.15); };
const tape = () => { const b = buf(0.4); for (const t0 of [0, 0.13]) { ajouter(b, bande(0.08, 281, () => 1300, 0.8, (t) => att(t, 0.001) * expo(t, 0.014)), t0); ajouter(b, osc(0.1, () => 210, (t) => att(t, 0.001) * expo(t, 0.02) * 0.6), t0); } return salle(b, 0.16, 0.7, 0.2); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8;
/** Fréquence dont la période tient un nombre entier de fois dans la boucle. */
const F8 = (f: number) => Math.round(f * T8) / T8;
const ambLueur = () => { const b = buf(T8); for (let i = 0; i < b.length; i++) { const t = i / SR; let s = 0; [[196, 0.5], [294, 0.36], [392, 0.22], [587, 0.14], [784, 0.08], [1175, 0.04]].forEach(([f, a], j) => { s += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.25 + 0.125 * j) * t + j * 1.3)); }); b[i] = s; } return b; };
const ambNuit = () => { const b = periodique(bruit(T8, 301, () => 240, () => 1), (x) => passeBas(x, () => 260)); for (const [t0, v] of [[1.6, 0.5], [5.2, 0.35]]) boucleDans(b, osc(0.5, (t) => 210 - 60 * t, (t) => cl(0.5, t) ** 3 * v * 0.12, (p) => Math.sin(p) + 0.6 * Math.sin(2.1 * p)), t0); return b; };
const ambHangar = () => { const b = vent(T8, 311, 430), r = rng(313); for (let i = 0; i < 5; i++) boucleDans(b, osc(0.4, (t) => 170 + 130 * r() + 60 * t, (t) => cl(0.4, t) ** 2 * 0.14, (p) => Math.sin(p) + 0.5 * Math.sin(2.02 * p)), 0.8 + i * 1.5 + 0.4 * r()); for (let i = 0; i < 3; i++) boucleDans(b, goutte(520 + 90 * i), 1.1 + 2.4 * i, 0.12); return b; };
function ambChaudrons() { const b = periodique(bruit(T8, 321, () => 420, () => 0.5), (x) => passeBas(x, () => 420)), r = rng(323); for (let i = 0; i < 120; i++) { const f = 90 + 190 * r(), d = 0.09 + 0.09 * r(), v = 0.15 + 0.4 * r(); boucleDans(b, osc(d, (t) => f * (1 + 1.2 * (t / d) ** 2), (t) => cl(d, t) ** 0.7 * v), T8 * r()); } for (let i = 0; i < 70; i++) boucleDans(b, bruit(0.03, 330 + i, () => 3400, (t) => expo(t, 0.004) * (0.2 + 0.5 * r())), T8 * r(), 0.7); return b; }
function ambPluie() { const b = periodique(bruit(T8, 341, () => 5200, () => 0.6), (x) => passeHaut(x, 700)), r = rng(343); for (let i = 0; i < 90; i++) { const f = 700 + 1500 * r(); boucleDans(b, osc(0.06, (t) => f * (1 + 1.2 * t * 16), (t) => att(t, 0.002) * expo(t, 0.012) * (0.2 + 0.4 * r())), T8 * r()); } return b; }
const ambNeige = () => { const b = vent(T8, 351, 300); for (let i = 0; i < b.length; i++) b[i] *= 0.8 + 0.2 * Math.sin((TAU * i) / b.length); return b; };
function ambCour() { const b = vent(T8, 361, 260), r = rng(363); for (let k = 0; k < 9; k++) { const t0 = 2 + k * 0.42; for (const o of [0, 0.13]) boucleDans(b, osc(0.09, () => 640 + 120 * r(), (t) => att(t, 0.001) * expo(t, 0.014) * 0.13 * cl(9, k + 0.5)), t0 + o); } for (let i = 0; i < 4; i++) boucleDans(b, osc(0.13, (t) => 2700 + 900 * Math.sin(t * 60), (t) => cl(0.13, t) * 0.05), 0.6 + 1.9 * i + 0.3 * r()); return b; }
const ambSoiree = () => { const b = vent(T8, 371, 240), g = murmure(T8, 373, 7); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.6 + g[i] * 0.5; return b; };

export function genererCurieCabane(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("respire", respire(), 0.5); S("pouls", pouls()); S("ombre", ombre()); S("medaille", medaille(), 0.6); S("vide", vide(), 0.55); S("tube", tube()); S("drap", drap(), 0.5);
  S("pas", pas()); S("porte", porteB()); S("cheval", chevalS()); S("patates", patates()); S("goutte", goutte(620)); S("goutte-2", goutte(780)); S("papiers", papiersB(), 0.6);
  S("plume", gratte(1.5, 401, 3400, 9), 0.5); S("crayon", gratte(1.9, 421, 1700, 10), 0.5); S("aiguille", aiguille()); S("etincelle", etincelleB()); S("lueur", lueurB(2.4, 220), 0.6); S("couvercle", couvercle()); S("balance", balanceB(), 0.6); S("lampe", lampe()); S("allumage", allumage()); S("chaleur", chaleur(), 0.6);
  S("barre", barreB()); S("racle", racle(441, 0)); S("racle-2", racle(451, 1)); S("bulle", bulle()); S("caillou", cailloux(5, 0.7, 461)); S("cailloux", cailloux(46, 1.6, 471)); S("soupir", soupir(), 0.55); S("sacs", sacs()); S("planches", planchesB()); S("plongee", plongee(), 0.6);
  S("hum", hum(), 0.6); S("oh", oh(), 0.6); S("manteau", manteau(), 0.6); S("tape", tape());
  S("amb-lueur", ambLueur(), 0.5); S("amb-nuit", ambNuit(), 0.5); S("amb-hangar", ambHangar(), 0.5); S("amb-chaudrons", ambChaudrons(), 0.6); S("amb-pluie", ambPluie(), 0.5); S("amb-neige", ambNeige(), 0.5); S("amb-cour", ambCour(), 0.5); S("amb-soiree", ambSoiree(), 0.5);
}
