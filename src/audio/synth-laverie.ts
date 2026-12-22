/**
 * Bruitages de « La treize » (laverie) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot).
 *   Machine : bond-1..3 (retombe sur le carrelage), rale (tôle qui tremble), poignee, charniere, bouton, caresse ; chaîne : chaine-tend, chaine-1..3,
 *   chaine-tombe, cadenas, cle, cle-tourne ; eau : gicle, explosion, vague, verre, glisse, choc, pas-eau-1/2, goutte-1..3, bulle ; gestes : panier,
 *   panier-leve, tabouret, rideau, tissu, laine, renifle, pas-1/2, coeur ; accents : montee, impact, lueur (l'éclat rouge), motif (le prénom), ombre,
 *   aiguilles, chaleur (câlin), whoosh, ding.
 *   Boucles (8 s, sans raccord) : tambour (eau et linge qui tournent), tambour-doux, pluie, neon, vide (l'air mouillé après la vague).
 * Générés par `npx tsx scripts/gen-sfx-laverie.ts` dans video/public/sfx/laverie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, filtreBande, cloche, lisse, PARTIELS_CHAUDE, mf, nappe, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.4, damp = 0.4) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
/** Bruit périodique (boucle de `sec` s) filtré autour de `f`. */
function souffleBoucle(sec: number, graine: number, f: number, q: number, haut = 0) {
  const n = Math.round(sec * SR), r = rng(graine), b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const x = periodique(b, (t) => filtreBande(t, f, q));
  return haut ? periodique(x, (t) => passeHaut(t, haut)) : x;
}
const METAL: Partiel[] = [[1, 1, 1], [1.83, 0.7, 0.7], [2.71, 0.55, 0.5], [4.13, 0.4, 0.35], [5.87, 0.25, 0.22]];
const TOLE: Partiel[] = [[1, 1, 1], [1.41, 0.8, 0.9], [2.09, 0.6, 0.6], [2.93, 0.45, 0.45], [4.4, 0.25, 0.3]];
/** Un maillon qui cogne. */
const maillon = (f: number, vol: number, g: number, dur = 0.16) => {
  const b = buf(dur);
  ajouter(b, cloche(f, dur, METAL, 0.028, { frappe: 0.5, brillance: 7000 }), 0, vol * 0.7);
  ajouter(b, bande(0.03, g, () => 5200, 2, (t) => expo(t, 0.004)), 0, vol * 0.6);
  return b;
};
function chaine(n: number, dur: number, g: number, vol = 0.6, f = 1500) {
  const b = buf(dur + 0.2), r = rng(g);
  for (let i = 0; i < n; i++) ajouter(b, maillon(f * (0.7 + 0.9 * r()), vol * (0.4 + 0.6 * r()), g + i), dur * r() ** 1.3);
  return b;
}
/** La machine retombe : coup sourd, tôle qui résonne, carrelage. */
function bond(k: number) {
  const b = buf(0.7);
  ajouter(b, osc(0.45, (t) => 58 + 70 * expo(t, 0.018), (t) => att(t, 0.001) * expo(t, 0.11)), 0, 1);
  ajouter(b, cloche(148 + 17 * k, 0.6, TOLE, 0.1, { frappe: 0.6, brillance: 2600 }), 0.002, 0.42);
  ajouter(b, bruit(0.16, 4100 + k, () => 1700, (t) => att(t, 0.0006) * expo(t, 0.02)), 0, 0.8);
  ajouter(b, chaine(5, 0.18, 4140 + k * 9, 0.35), 0.02);
  return fondu(salle(b, 0.16, 0.72, 0.2), 0.0008, 0.12);
}
function rale() { // tôle qui tremble de plus en plus
  const b = buf(1.6), r = rng(4200);
  for (let t = 0; t < 1.5; ) { const v = 0.25 + 0.75 * (t / 1.5); ajouter(b, cloche(190 + 60 * r(), 0.12, TOLE, 0.025, { frappe: 0.5, brillance: 3200 }), t, 0.4 * v); ajouter(b, bruit(0.05, 4210 + Math.round(t * 100), () => 900, (x) => expo(x, 0.012)), t, 0.5 * v); t += 0.075 - 0.035 * (t / 1.5); }
  return fondu(b, 0.01, 0.06);
}
function chaineTend() {
  const b = buf(1.0);
  ajouter(b, osc(0.8, (t) => 330 + 150 * t + 14 * Math.sin(TAU * 31 * t), (t) => 0.16 * lisse(t / 0.1) * expo(t, 0.35), (p) => Math.sin(p) + 0.5 * Math.sin(2.76 * p)), 0);
  ajouter(b, chaine(16, 0.55, 4300, 0.75, 1350), 0);
  ajouter(b, maillon(820, 1, 4333, 0.4), 0.02);
  return fondu(salle(b, 0.18, 0.74, 0.2), 0.001, 0.15);
}
const chaineTombe = () => { const b = buf(1.5); ajouter(b, chaine(46, 0.85, 4400, 0.7, 1250), 0); ajouter(b, chaine(14, 0.35, 4470, 0.5, 900), 0.62); for (let i = 0; i < 6; i++) ajouter(b, bruit(0.06, 4480 + i, () => 1300, (t) => expo(t, 0.012)), 0.1 + i * 0.13, 0.5); return fondu(salle(b, 0.22, 0.78, 0.3), 0.001, 0.3); };
function cadenas() { // CLIC
  const b = buf(0.45);
  ajouter(b, maillon(2350, 1, 4500, 0.2), 0); ajouter(b, maillon(1150, 0.9, 4502, 0.3), 0.028);
  ajouter(b, osc(0.12, (t) => 240 + 200 * expo(t, 0.008), (t) => att(t, 0.0006) * expo(t, 0.022) * 0.7), 0.026);
  return fondu(salle(b, 0.24, 0.78, 0.4), 0.0005, 0.15);
}
const cle = () => { const b = buf(0.75), F = [2900, 3500, 2600, 3900, 3100]; F.forEach((f, i) => ajouter(b, cloche(f, 0.5, METAL, 0.09, { frappe: 0.2, brillance: 9000 }), i * 0.075 + (i > 2 ? 0.05 : 0), 0.45 - 0.06 * i)); return fondu(salle(b, 0.2, 0.8, 0.3), 0.001, 0.2); };
const cleTourne = () => { const b = buf(0.5); for (let i = 0; i < 7; i++) ajouter(b, maillon(1700 + 130 * i, 0.45, 4600 + i, 0.06), i * 0.045); ajouter(b, bande(0.34, 4620, () => 2400, 3, (t) => Math.sin((PI * t) / 0.34) * 0.35), 0); return fondu(b, 0.002, 0.06); };
/** Mousse sous pression par le joint. */
const gicle = () => { const b = bande(1.5, 4700, (t) => 1500 + 900 * Math.sin(TAU * 2.2 * t) * expo(t, 1), 0.7, (t) => lisse(t / 0.05) * lisse((1.5 - t) / 0.7) * (0.65 + 0.35 * Math.sin(TAU * 9 * t))); const r = rng(4701); for (let i = 0; i < 40; i++) ajouter(b, bulleS(500 + 900 * r(), 0.05), 1.35 * r(), 0.22); return fondu(b, 0.004, 0.2); };
function bulleS(f: number, dur = 0.07) { return osc(dur, (t) => f * (1 + 1.1 * (t / dur)), (t) => Math.sin((PI * t) / dur) ** 0.7 * expo(t, dur * 0.7)); }
/** Tout sort d'un coup : coup de bélier, gerbe, grondement, pluie qui retombe. */
function explosion() {
  const b = buf(3.4);
  ajouter(b, osc(1.1, (t) => 34 + 88 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.34) * 1.25), 0);
  ajouter(b, bruit(0.4, 4800, () => 3600, (t) => att(t, 0.0008) * expo(t, 0.07)), 0, 0.8);
  ajouter(b, bande(2.6, 4801, (t) => 420 + 2300 * expo(t, 0.35), 0.6, (t) => lisse(t / 0.03) * expo(t, 0.62)), 0.01, 1.15);
  ajouter(b, bruit(2.8, 4802, (t) => 300 + 900 * expo(t, 0.5), (t) => lisse(t / 0.08) * expo(t, 0.9)), 0.02, 1.1);
  ajouter(b, aigu(3.0, 4803, (t) => lisse(t / 0.2) * expo(Math.max(0, t - 0.2), 0.85) * 0.12), 0.1);
  ajouter(b, cloche(96, 1.6, TOLE, 0.4, { frappe: 0.8, brillance: 2400 }), 0, 0.5);
  const r = rng(4804);
  for (let i = 0; i < 90; i++) ajouter(b, bulleS(300 + 1300 * r() ** 2, 0.03 + 0.06 * r()), 0.25 + 2.6 * r() ** 1.4, 0.2 * (1 - 0.6 * r()));
  // compression douce : le corps de la vague reste présent après l'attaque
  let c = 0;
  for (const x of b) c = Math.max(c, Math.abs(x));
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh((b[i] / c) * 4.5);
  return fondu(salle(b, 0.3, 0.84, 0.5), 0.0008, 0.6);
}
/** La vague au ralenti : nappe d'eau grave, étouffée, qui passe. */
const vague = () => { const b = buf(3.2); ajouter(b, bande(3.2, 4900, (t) => 260 + 520 * Math.sin((PI * t) / 3.2), 0.6, (t) => Math.sin((PI * t) / 3.2) ** 1.2), 0, 1); ajouter(b, bruit(3.2, 4901, () => 240, (t) => Math.sin((PI * t) / 3.2) ** 1.4), 0, 1); ajouter(b, osc(3.2, (t) => 62 - 8 * t / 3.2, (t) => 0.22 * Math.sin((PI * t) / 3.2)), 0); const r = rng(4902); for (let i = 0; i < 34; i++) ajouter(b, bulleS(160 + 420 * r(), 0.09 + 0.1 * r()), 0.3 + 2.4 * r(), 0.16); return fondu(salle(b, 0.35, 0.86, 0.5), 0.03, 0.5); };
const verre = () => { const b = buf(1.3), r = rng(5000); ajouter(b, aigu(0.12, 5001, (t) => expo(t, 0.018)), 0, 0.9); for (let i = 0; i < 34; i++) ajouter(b, cloche(2400 + 5200 * r(), 0.35, METAL, 0.045, { frappe: 0.15, brillance: 9500 }), 0.75 * r() ** 1.8, 0.3 * (1 - 0.5 * r())); return fondu(salle(b, 0.22, 0.8, 0.3), 0.0006, 0.3); };
/** Glissade sur les fesses dans l'eau : chuintement + couinement qui descend. */
const glisse = () => { const D = 1.7, b = bande(D, 5100, (t) => 1700 - 800 * (t / D), 0.8, (t) => lisse(t / 0.12) * (1 - lisse((t - 1.0) / 0.7))); ajouter(b, osc(1.1, (t) => 620 - 260 * t + 26 * Math.sin(TAU * 13 * t), (t) => 0.13 * Math.sin((PI * t) / 1.1) * (0.6 + 0.4 * Math.sin(TAU * 21 * t)), (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.35); return fondu(b, 0.02, 0.2); };
const choc = () => { const b = buf(0.6); ajouter(b, osc(0.3, (t) => 95 + 80 * expo(t, 0.014), (t) => att(t, 0.001) * expo(t, 0.07)), 0); ajouter(b, cloche(210, 0.4, [[1, 1, 1], [2.76, 0.5, 0.4]], 0.06, { frappe: 0.4, brillance: 2400 }), 0, 0.6); ajouter(b, bande(0.4, 5200, () => 900, 0.8, (t) => lisse(t / 0.02) * expo(t, 0.1)), 0.02, 0.6); return fondu(b, 0.001, 0.12); };
const pasEau = (k: number) => { const b = buf(0.55); ajouter(b, bruit(0.14, 5300 + k, () => 900, (t) => att(t, 0.001) * expo(t, 0.026)), 0, 1.1); ajouter(b, bande(0.42, 5310 + k, (t) => 900 + 1700 * (t / 0.42) + 200 * k, 0.8, (t) => lisse(t / 0.03) * expo(t, 0.11)), 0.02, 0.9); const r = rng(5320 + k); for (let i = 0; i < 9; i++) ajouter(b, bulleS(500 + 1100 * r(), 0.03 + 0.03 * r()), 0.08 + 0.32 * r(), 0.22); return fondu(salle(b, 0.18, 0.76, 0.2), 0.001, 0.12); };
/** Une goutte dans une flaque, dans une pièce vide et carrelée. */
const goutte = (k: number) => { const f = [940, 720, 1180][k], b = buf(0.3); ajouter(b, osc(0.02, () => f * 2.4, (t) => expo(t, 0.004) * 0.5), 0); ajouter(b, osc(0.13, (t) => f * (0.72 + 0.62 * lisse(t / 0.07)), (t) => lisse(t / 0.006) * expo(t, 0.034)), 0.012); return fondu(salle(b, 0.55, 0.9, 1.5, 0.3), 0.0008, 0.7); };
const bulle = () => { const b = buf(0.16); ajouter(b, bulleS(1150, 0.045), 0, 0.8); ajouter(b, aigu(0.02, 5400, (t) => expo(t, 0.003)), 0.04, 0.3); return fondu(b, 0.001, 0.04); };
const poignee = () => { const b = buf(0.45); ajouter(b, maillon(640, 0.9, 5500, 0.25), 0); ajouter(b, osc(0.16, (t) => 130 + 80 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.04)), 0.09, 0.9); ajouter(b, maillon(420, 0.8, 5502, 0.3), 0.09); return fondu(salle(b, 0.15, 0.72, 0.2), 0.0008, 0.1); };
const charniere = () => { const D = 1.1; const b = osc(D, (t) => 410 + 190 * Math.sin(PI * (t / D)) + 30 * Math.sin(TAU * 7 * t), (t) => 0.4 * Math.sin((PI * t) / D) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 11 * t))), (p) => Math.sin(p) + 0.6 * Math.sin(2.01 * p) + 0.3 * Math.sin(3.02 * p)); return fondu(salle(b, 0.35, 0.84, 0.4), 0.01, 0.25); };
const bouton = () => { const b = buf(0.4); ajouter(b, bruit(0.05, 5600, () => 1800, (t) => expo(t, 0.008)), 0, 0.8); ajouter(b, osc(0.16, (t) => 170 + 110 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.035)), 0, 1); ajouter(b, maillon(1500, 0.4, 5602, 0.08), 0.07); return fondu(salle(b, 0.4, 0.84, 0.6), 0.0006, 0.3); };
const caresse = () => fondu(bande(0.9, 5700, (t) => 1100 + 260 * Math.sin(TAU * 1.3 * t), 0.9, (t) => Math.sin((PI * t) / 0.9) ** 1.5 * (0.7 + 0.3 * Math.sin(TAU * 4 * t))), 0.02, 0.2);
const panier = () => { const b = buf(0.6); ajouter(b, osc(0.25, (t) => 115 + 70 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.055)), 0); ajouter(b, cloche(260, 0.5, TOLE, 0.09, { frappe: 0.5, brillance: 2400 }), 0.004, 0.55); ajouter(b, bruit(0.12, 5800, () => 2600, (t) => expo(t, 0.02)), 0, 0.6); ajouter(b, bande(0.3, 5801, () => 1300, 0.7, (t) => lisse(t / 0.03) * expo(t, 0.08)), 0.03, 0.5); return fondu(b, 0.0008, 0.12); };
const panierLeve = () => { const b = buf(0.6), r = rng(5900); for (let i = 0; i < 14; i++) ajouter(b, bande(0.03, 5901 + i, () => 900 + 1500 * r(), 5, (t) => expo(t, 0.008)), 0.38 * r(), 0.6 * r() + 0.2); ajouter(b, bande(0.5, 5930, () => 1000, 0.7, (t) => Math.sin((PI * t) / 0.5) ** 1.6 * 0.5), 0); return fondu(b, 0.003, 0.1); };
const tabouret = () => { const b = buf(0.7); ajouter(b, osc(0.42, (t) => 300 - 120 * t + 24 * Math.sin(TAU * 17 * t), (t) => 0.3 * Math.sin((PI * t) / 0.42) * (0.3 + 0.7 * Math.abs(Math.sin(TAU * 13 * t))), (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), 0.05); ajouter(b, osc(0.2, () => 105, (t) => att(t, 0.002) * expo(t, 0.05)), 0, 0.8); return fondu(b, 0.002, 0.1); };
const rideau = () => { const b = buf(0.8), r = rng(6000); for (let i = 0; i < 26; i++) ajouter(b, bande(0.06, 6001 + i, () => 1700 + 1900 * r(), 1.6, (t) => att(t, 0.001) * expo(t, 0.014)), 0.55 * r() ** 1.3, 0.35 + 0.5 * r()); ajouter(b, bande(0.6, 6040, (t) => 700 + 900 * t, 0.7, (t) => Math.sin((PI * t) / 0.6) ** 1.4), 0, 0.6); return fondu(b, 0.002, 0.15); };
const froisse = (dur: number, g: number, f: number) => fondu(bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => Math.sin((PI * t) / dur) ** 1.5 * (0.6 + 0.4 * Math.sin(TAU * 17 * t))), 0.004, 0.08);
const renifle = () => { const b = buf(0.75); for (const [a, d, v] of [[0, 0.2, 0.7], [0.3, 0.32, 1]]) ajouter(b, bande(d, 6100 + a * 10, (t) => 1500 + 1900 * (t / d), 1.8, (t) => Math.sin((PI * t) / d) ** 1.3), a, v); return fondu(b, 0.004, 0.1); };
const pas = (k: number) => { const b = buf(0.3); ajouter(b, bande(0.2, 6200 + k, () => 520 + 120 * k, 1.2, (t) => att(t, 0.001) * expo(t, 0.022)), 0, 1); ajouter(b, osc(0.12, () => 104 + 12 * k, (t) => att(t, 0.001) * expo(t, 0.03)), 0, 0.7); ajouter(b, bande(0.12, 6210 + k, () => 2700, 1.4, (t) => expo(t, 0.009)), 0, 0.35); return fondu(salle(b, 0.16, 0.74, 0.15), 0.0008, 0.08); };
const coeur = () => { const b = buf(0.75); for (const [a, v] of [[0, 1], [0.24, 0.7]]) ajouter(b, osc(0.24, (t) => 46 + 34 * expo(t, 0.02), (t) => att(t, 0.004) * expo(t, 0.07) * v), a); return fondu(b, 0.002, 0.12); };
/** Montée : tôle, pression, note qui grimpe ; coupée NET. */
function montee() {
  const D = 1.35, b = bande(D, 6300, (t) => 240 * 15 ** (t / D), 1.2, (t) => (t / D) ** 1.7);
  ajouter(b, osc(D, (t) => 82 * 4.2 ** (t / D), (t) => 0.3 * (t / D) ** 1.4, (p) => Math.sin(p) + 0.45 * Math.sin(2.01 * p) + 0.2 * Math.sin(3.02 * p)), 0);
  for (let t = 0; t < D - 0.05; t += 0.09 - 0.05 * (t / D)) ajouter(b, bruit(0.05, 6310 + Math.round(t * 90), () => 1100, (x) => expo(x, 0.012)), t, 0.5 * (t / D));
  return fondu(b, 0.02, 0.006);
}
const impact = () => { const b = buf(1.8); ajouter(b, osc(1.5, (t) => 38 + 46 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.42)), 0); ajouter(b, bruit(0.3, 6400, () => 700, (t) => att(t, 0.001) * expo(t, 0.06)), 0, 0.6); return fondu(salle(b, 0.3, 0.86, 0.5), 0.001, 0.5); };
/** L'éclat rouge : une note chaude qui s'ouvre dans le noir. */
const lueur = () => { const b = buf(2.2); ajouter(b, nappe([mf(57), mf(64), mf(69)], 2.2, { att: 0.5, rel: 1.1, coupe: 1500, voix: 2, detune: 4, vol: 0.5, graine: 6500 }), 0); [81, 88, 93].forEach((m, i) => ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.05, brillance: 4200 }), 0.12 + i * 0.09, 0.26 - 0.05 * i)); return fondu(salle(b, 0.4, 0.87, 0.6), 0.02, 0.7); };
/** Motif ORIGINAL du prénom : quatre notes de boîte à musique, la dernière reste en l'air. */
const motif = () => { const b = buf(3.0); [[69, 0], [76, 0.24], [73, 0.48], [81, 0.78]].forEach(([m, a], i) => { ajouter(b, cloche(mf(m), 2.0, PARTIELS_CHAUDE, 0.62, { frappe: 0.12, brillance: 5200 }), a, i === 3 ? 0.62 : 0.5); ajouter(b, cloche(mf(m - 12), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.03 }), a, 0.18); }); ajouter(b, nappe([mf(57), mf(61), mf(64)], 2.8, { att: 0.6, rel: 1.4, coupe: 1100, voix: 2, detune: 4, vol: 0.32, graine: 6600 }), 0.1); return fondu(salle(b, 0.4, 0.87, 0.6), 0.003, 0.9); };
const ombre = () => { const D = 3.6, b = buf(D); ajouter(b, nappe([mf(50), mf(57), mf(61), mf(66)], D, { att: 0.9, rel: 1.6, coupe: 1300, voix: 2, detune: 5, vol: 0.5, graine: 6700 }), 0); ajouter(b, bande(D, 6701, () => 1900, 1.2, (t) => 0.06 * Math.sin((PI * t) / D)), 0); return fondu(salle(b, 0.35, 0.87, 0.5), 0.05, 0.9); };
const aiguilles = () => { const b = buf(1.7); for (let i = 0; i < 8; i++) { const a = i * 0.2 + (i % 2 ? 0.03 : 0); ajouter(b, cloche(i % 2 ? 2500 : 2050, 0.12, [[1, 1, 1], [2.7, 0.5, 0.5]], 0.018, { frappe: 0.4, brillance: 7000 }), a, 0.6); ajouter(b, bande(0.08, 6800 + i, () => 1500, 0.9, (t) => Math.sin((PI * t) / 0.08) * 0.2), a + 0.06); } return fondu(b, 0.001, 0.08); };
const chaleur = () => { const D = 2.6, b = buf(D); ajouter(b, nappe([mf(45), mf(57), mf(61), mf(64), mf(69)], D, { att: 0.5, rel: 1.4, coupe: 1200, voix: 2, detune: 4, vol: 0.55, graine: 6900 }), 0); return fondu(salle(b, 0.35, 0.87, 0.5), 0.03, 0.9); };
const whoosh = () => fondu(bande(0.5, 7000, (t) => 500 + 1900 * Math.sin((PI * t) / 0.5), 0.8, (t) => Math.sin((PI * t) / 0.5) ** 1.6), 0.004, 0.08);
const ding = () => { const b = buf(1.6); ajouter(b, cloche(mf(81), 1.5, PARTIELS_CHAUDE, 0.5, { frappe: 0.2, brillance: 6000 }), 0, 0.7); ajouter(b, cloche(mf(76), 1.4, PARTIELS_CHAUDE, 0.5, { frappe: 0.1 }), 0.16, 0.5); return fondu(salle(b, 0.35, 0.86, 0.5), 0.002, 0.6); };

// ------------------------------------------------------------------ Boucles
/** Tambour : moteur, eau brassée à chaque tour, linge qui retombe. `doux` : la même machine, apaisée. */
function tambour(doux: boolean) {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), tours = doux ? 6 : 10, P = S / tours;
  const eau = souffleBoucle(S, 7100, doux ? 620 : 820, 0.7), grave = souffleBoucle(S, 7101, 130, 1.1), f0 = 49;
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = (t / P) % 1, v = 0.35 + 0.65 * Math.sin(PI * ph) ** 2;
    b[i] = eau[i] * v * (doux ? 0.5 : 0.75) + grave[i] * 0.9 + 0.13 * Math.sin(TAU * f0 * t) + 0.07 * Math.sin(TAU * f0 * 2 * t + 1) + 0.035 * Math.sin(TAU * f0 * 4 * t) * (0.6 + 0.4 * Math.sin((TAU * t) / P));
  }
  const r = rng(7110);
  for (let k = 0; k < tours; k++) {
    dansBoucle(b, osc(0.22, (t) => 88 + 40 * expo(t, 0.015), (t) => att(t, 0.003) * expo(t, 0.06)), (k + 0.62) * P, (doux ? 0.32 : 0.6) * (0.8 + 0.4 * r()));
    for (let i = 0; i < 4; i++) dansBoucle(b, bulleS(260 + 520 * r(), 0.05 + 0.05 * r()), (k + r()) * P, 0.07);
    if (!doux) dansBoucle(b, maillon(900 + 400 * r(), 0.12, 7120 + k), (k + 0.66) * P);
  }
  return periodique(b, (x) => passeBas(x, () => (doux ? 1700 : 3200)));
}
function pluie() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), a = souffleBoucle(S, 7200, 2600, 0.5), g = souffleBoucle(S, 7201, 420, 0.7), r = rng(7202);
  for (let i = 0; i < n; i++) b[i] = a[i] * 0.4 + g[i] * 0.45;
  for (let i = 0; i < 190; i++) dansBoucle(b, bande(0.02, 7210 + i, () => 1800 + 3600 * r(), 3, (t) => expo(t, 0.004)), S * r(), 0.12 + 0.35 * r());
  return b;
}
function neon() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), r = rng(7300);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = 0.3 * Math.sin(TAU * 100 * t) + 0.22 * Math.sin(TAU * 200 * t + 1) + 0.13 * Math.sin(TAU * 300 * t) + 0.08 * Math.sin(TAU * 600 * t + 2); }
  for (const a of [1.1, 1.24, 1.31, 4.6, 4.68, 6.3, 6.42, 6.47, 6.6]) dansBoucle(b, bande(0.05, 7310 + Math.round(a * 50), () => 3300 + 1500 * r(), 1.5, (t) => att(t, 0.001) * expo(t, 0.012)), a, 1.3);
  return b;
}
/** Après la vague : air mouillé, silence qui résonne, ruissellement lointain. */
function vide() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), a = souffleBoucle(S, 7400, 210, 0.8), c = souffleBoucle(S, 7401, 1500, 1.6), r = rng(7402);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = a[i] * 0.8 + c[i] * 0.1 * (0.6 + 0.4 * Math.sin((TAU * 3 * t) / S)); }
  for (let i = 0; i < 26; i++) dansBoucle(b, bulleS(420 + 700 * r(), 0.05), S * r(), 0.05 + 0.05 * r());
  return b;
}

const B = (n: number) => String(n + 1);
export function genererLaverie(dir: string): void {
  const S: Record<string, () => Float32Array> = {
    rale, "chaine-tend": chaineTend, "chaine-tombe": chaineTombe, cadenas, cle, "cle-tourne": cleTourne, gicle, explosion, vague, verre, glisse, choc, bulle, poignee, charniere, bouton, caresse, panier,
    "panier-leve": panierLeve, tabouret, rideau, tissu: () => froisse(0.7, 7500, 1500), laine: () => froisse(1.0, 7501, 800), renifle, coeur, montee, impact, lueur, motif, ombre, aiguilles, chaleur, whoosh, ding,
    tambour: () => tambour(false), "tambour-doux": () => tambour(true), pluie, neon, vide,
  };
  for (let k = 0; k < 3; k++) { S[`bond-${B(k)}`] = () => bond(k); S[`chaine-${B(k)}`] = () => fondu(chaine(5 + 2 * k, 0.24 + 0.05 * k, 4350 + 31 * k, 0.7, 1300 + 160 * k), 0.001, 0.08); S[`goutte-${B(k)}`] = () => goutte(k); }
  for (let k = 0; k < 2; k++) { S[`pas-eau-${B(k)}`] = () => pasEau(k); S[`pas-${B(k)}`] = () => pas(k); }
  for (const [n, f] of Object.entries(S)) ecrireSfx(dir, n, f(), 0.7);
}
