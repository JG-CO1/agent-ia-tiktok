/**
 * Bruitages du conte « Gaston » (pinces) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   machine : servo (chariot), treuil (la pince descend), clac (griffes), cable (tension), joystick, demarre, trappe, piece-1/2 (fente), piece-tourne, piece-pose ;
 *   verre : toc-1/2, craque-1/2, explosion, pluie-verre ; peluches : creuse-1/2, pouf-1/2/3, avalanche, couine ;
 *   corps : pas-1/2/3 (neige), tissu, capuche, moufle, souffle, renifle, coeur, main ; divers : notif, tel-neige, eteint, flash, whoosh, montee, vapeur, lit,
 *   motif (cinq notes ORIGINALES de piano-jouet : Gaston), motif-court. Boucles (8 s, sans raccord) : foire, machine, ete, chambre.
 * Générés par `npx tsx scripts/gen-sfx-pinces.ts` dans video/public/sfx/pinces/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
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
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.sin((Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const PIECE: Partiel[] = [[1, 1, 1], [1.52, 0.5, 0.8], [2.71, 0.6, 0.6], [4.13, 0.3, 0.4]];
const VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ La machine
/** Petit moteur qui déplace le chariot. */
function servo() {
  const b = buf(0.95), e = (t: number) => att(t, 0.05) * Math.min(1, Math.max(0, (0.9 - t) / 0.1));
  ajouter(b, filtreBande(osc(0.95, (t) => 196 + 50 * att(t, 0.12) + 4 * Math.sin(TAU * 21 * t), (t) => e(t) * 0.5, dent), 900, 0.8), 0, 1.4);
  ajouter(b, osc(0.95, (t) => 98 + 25 * att(t, 0.12), (t) => e(t) * 0.25), 0);
  ajouter(b, bande(0.95, 110000, () => 3100, 2.5, (t) => e(t) * 0.12 * (0.6 + 0.4 * Math.sin(TAU * 44 * t))), 0);
  ajouter(b, cloche(720, 0.12, METAL, 0.02, { frappe: 0.6 }), 0.86, 0.35);
  return fondu(salle(b, 0.12, 0.7, 0.15), 0.004, 0.08);
}
/** Le treuil : la pince descend, note qui glisse, cliquetis de chaîne. */
function treuil() {
  const d = 1.7, b = buf(d), e = (t: number) => att(t, 0.08) * Math.min(1, Math.max(0, (d - t) / 0.12));
  ajouter(b, filtreBande(osc(d, (t) => 330 - 105 * (t / d), (t) => e(t) * 0.4, dent), 1000, 0.7), 0, 1.3);
  ajouter(b, osc(d, (t) => 165 - 52 * (t / d), (t) => e(t) * 0.24), 0);
  for (let k = 0; k < 21; k++) ajouter(b, cloche(1500 + 260 * (k % 3), 0.07, METAL, 0.012, { frappe: 0.7, brillance: 7000 }), 0.05 + k * 0.077, 0.16);
  return fondu(salle(b, 0.16, 0.74, 0.2), 0.006, 0.1);
}
/** Les griffes se referment. */
function clac() {
  const b = buf(0.7);
  for (const [t0, f, v] of [[0, 640, 1], [0.028, 910, 0.8], [0.06, 1330, 0.5], [0.13, 760, 0.35]]) ajouter(b, cloche(f, 0.5, METAL, 0.07, { frappe: 0.7, brillance: 8000 }), t0, 0.5 * v);
  ajouter(b, osc(0.2, (t) => 120 + 150 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.045) * 0.9), 0);
  ajouter(b, bruit(0.06, 110100, () => 5000, (t) => expo(t, 0.008) * 0.6), 0);
  return fondu(salle(b, 0.18, 0.74, 0.25), 0.0008, 0.15);
}
/** Le câble qui force : grincement qui monte. */
function cable() {
  const d = 1.5, b = buf(d), g = osc(d, (t) => 95 + 130 * (t / d) ** 1.6 + 16 * Math.sin(9 * t), (t) => att(t, 0.1) * Math.min(1, (d - t) / 0.1) * (0.35 + 0.5 * (t / d)), (ph) => (((ph / TAU) % 1) ** 4) * 2 - 0.4);
  ajouter(b, filtreBande(g, 820, 3), 0, 1); ajouter(b, filtreBande(g, 2100, 5), 0, 0.55);
  return fondu(salle(b, 0.2, 0.76, 0.25), 0.01, 0.1);
}
function joystick() {
  const b = buf(0.3);
  for (const [t0, v] of [[0, 1], [0.11, 0.7]]) { ajouter(b, osc(0.08, (t) => 300 + 400 * expo(t, 0.006), (t) => expo(t, 0.014) * 0.7 * v), t0); ajouter(b, bruit(0.03, 110200, () => 4200, (t) => expo(t, 0.004) * 0.6 * v), t0); }
  return fondu(b, 0.0006, 0.04);
}
/** La machine se réveille : cinq notes de borne, originales. */
function demarre() {
  const b = buf(1.0);
  [67, 74, 71, 79, 83].forEach((m, k) => ajouter(b, osc(0.2, () => mf(m), (t) => att(t, 0.003) * expo(t, 0.07) * 0.4, (ph) => Math.sign(Math.sin(ph)) * 0.35 + 0.65 * Math.sin(ph)), k * 0.085));
  return fondu(salle(passeBas(b, () => 5200), 0.2, 0.76, 0.3), 0.002, 0.2);
}
function trappe() {
  const b = buf(0.8);
  for (const [t0, v] of [[0, 1], [0.26, 0.55], [0.43, 0.3]]) { ajouter(b, osc(0.16, (t) => 190 + 90 * expo(t, 0.01), (t) => expo(t, 0.03) * v * 0.8), t0); ajouter(b, bande(0.1, 110300, () => 1300, 1.2, (t) => expo(t, 0.012) * v * 0.7), t0); }
  return fondu(salle(b, 0.2, 0.74, 0.2), 0.001, 0.1);
}
/** Une pièce glisse dans la fente, roule, tombe au fond. */
function pieceF(f: number, g: number) {
  const b = buf(0.95), r = rng(g);
  ajouter(b, bande(0.12, g, (t) => 3800 + 5000 * t, 2, (t) => cloc(t, 0.12) * 0.35), 0);
  ajouter(b, cloche(f, 0.35, PIECE, 0.09, { frappe: 0.5, brillance: 11000 }), 0.1, 0.55);
  for (let k = 0; k < 4; k++) ajouter(b, cloche(f * (0.92 + 0.14 * r()), 0.2, PIECE, 0.04, { frappe: 0.5, brillance: 9000 }), 0.2 + k * 0.075 + 0.02 * r(), 0.2);
  ajouter(b, cloche(f * 0.78, 0.4, PIECE, 0.11, { frappe: 0.6, brillance: 8000 }), 0.56, 0.45);
  ajouter(b, osc(0.1, () => 170, (t) => expo(t, 0.025) * 0.35), 0.56);
  return fondu(salle(b, 0.2, 0.76, 0.25), 0.002, 0.15);
}
/** Une pièce tourne sur une table, de plus en plus vite, et se couche. */
function pieceTourne() {
  const b = buf(1.35);
  for (let t0 = 0, p = 0.085, k = 0; t0 < 1.12; k++) { ajouter(b, cloche(2450 + 130 * (k % 2), 0.14, PIECE, 0.035, { frappe: 0.4, brillance: 10000 }), t0, 0.16 + 0.24 * (t0 / 1.12)); t0 += p; p = Math.max(0.017, p * 0.945); }
  ajouter(b, cloche(1950, 0.3, PIECE, 0.05, { frappe: 0.6 }), 1.13, 0.45);
  return fondu(b, 0.002, 0.08);
}
function piecePose() { const b = buf(0.5); ajouter(b, cloche(2150, 0.4, PIECE, 0.1, { frappe: 0.4, brillance: 9000 }), 0, 0.6); ajouter(b, cloche(2560, 0.3, PIECE, 0.06, { frappe: 0.3 }), 0.07, 0.25); return fondu(salle(b, 0.15, 0.72, 0.2), 0.001, 0.12); }

// ------------------------------------------------------------------ Le verre
function toc(f: number, g: number) {
  const b = buf(0.4);
  ajouter(b, osc(0.2, (t) => f + 90 * expo(t, 0.008), (t) => att(t, 0.001) * expo(t, 0.04) * 0.9), 0); ajouter(b, cloche(f * 4.6, 0.3, VERRE, 0.05, { frappe: 0.4 }), 0, 0.2);
  ajouter(b, bruit(0.04, g, () => 2600, (t) => expo(t, 0.006) * 0.5), 0);
  return fondu(salle(b, 0.2, 0.74, 0.2), 0.0008, 0.1);
}
function craque(g: number, n: number) {
  const b = buf(0.8), r = rng(g);
  for (let k = 0; k < n; k++) { const t0 = 0.55 * (k / n) ** 1.5; ajouter(b, bande(0.03, g + k, () => 2500 + 4200 * r(), 2, (t) => expo(t, 0.004) * (0.5 + 0.6 * r())), t0); if (k % 3 === 0) ajouter(b, cloche(2200 + 2600 * r(), 0.2, VERRE, 0.03, { frappe: 0.5, brillance: 12000 }), t0, 0.22); }
  ajouter(b, osc(0.12, (t) => 210 + 160 * expo(t, 0.01), (t) => expo(t, 0.025) * 0.7), 0);
  return fondu(salle(b, 0.18, 0.74, 0.25), 0.0008, 0.15);
}
/** La vitre éclate : coup grave, nappe de verre, puis les éclats qui retombent au ralenti. */
function explosion() {
  const b = buf(3.0), r = rng(110700);
  ajouter(b, osc(1.0, (t) => 44 + 95 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.26)), 0);
  ajouter(b, bruit(0.7, 110701, (t) => 700 + 8500 * expo(t, 0.12), (t) => att(t, 0.001) * expo(t, 0.13) * 0.9), 0);
  ajouter(b, bande(1.4, 110702, (t) => 6200 - 1500 * t, 0.9, (t) => att(t, 0.004) * expo(t, 0.3) * 0.5), 0.01);
  for (let k = 0; k < 90; k++) { const t0 = 0.02 + 2.3 * r() ** 2.1; ajouter(b, cloche(1700 + 5200 * r(), 0.35, VERRE, 0.05 + 0.05 * r(), { frappe: 0.4, brillance: 13000 }), t0, 0.16 * (1 - t0 / 3.2)); }
  return fondu(salle(b, 0.3, 0.84, 0.7), 0.0008, 0.9);
}
function pluieVerre() {
  const b = buf(2.2), r = rng(110800);
  for (let k = 0; k < 60; k++) ajouter(b, cloche(2300 + 4800 * r(), 0.3, VERRE, 0.05, { frappe: 0.35, brillance: 13000 }), 1.8 * r() ** 1.3, 0.2 * (0.4 + 0.6 * r()));
  return fondu(salle(b, 0.35, 0.84, 0.5), 0.003, 0.6);
}

// ------------------------------------------------------------------ Les peluches
function creuse(g: number) {
  const b = buf(0.62);
  for (let k = 0; k < 4; k++) ajouter(b, froisse(0.2, g + k, 620 + 210 * (k % 2), 0.55), k * 0.12);
  ajouter(b, osc(0.12, (t) => 110 + 50 * expo(t, 0.012), (t) => expo(t, 0.035) * 0.4), 0.22);
  return fondu(passeBas(b, () => 3200), 0.004, 0.08);
}
function pouf(f: number, g: number) {
  const b = buf(0.4);
  ajouter(b, osc(0.25, (t) => f + 70 * expo(t, 0.014), (t) => att(t, 0.003) * expo(t, 0.05) * 0.9), 0); ajouter(b, bande(0.2, g, () => 700, 0.8, (t) => att(t, 0.004) * expo(t, 0.04) * 0.7), 0);
  return fondu(passeBas(b, () => 2400), 0.002, 0.1);
}
/** Des centaines de peluches qui retombent : roulement mou. */
function avalanche() {
  const b = buf(2.7), r = rng(110900);
  for (let k = 0; k < 58; k++) { const t0 = 2.2 * r() ** 0.85; ajouter(b, pouf(70 + 65 * r(), 110910 + k), t0, 0.3 * (0.4 + 0.6 * r()) * cloc(t0 + 0.35, 2.75)); }
  ajouter(b, bande(2.6, 110990, (t) => 420 + 180 * Math.sin(3 * t), 0.7, (t) => cloc(t, 2.6) ** 1.2 * 0.45), 0);
  return fondu(salle(b, 0.22, 0.78, 0.3), 0.01, 0.5);
}
/** « Couic » : la peluche sur laquelle on s'assoit. */
function couine() {
  const b = buf(0.75);
  ajouter(b, osc(0.2, (t) => 900 + 900 * Math.sin((Math.PI * t) / 0.24), (t) => cloc(t, 0.2) ** 0.6 * 0.5, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)), 0);
  ajouter(b, osc(0.32, (t) => 1250 - 1500 * t, (t) => cloc(t, 0.32) * 0.34 * (0.7 + 0.3 * Math.sin(TAU * 31 * t)), (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0.27);
  ajouter(b, bande(0.5, 111000, () => 3600, 1.4, (t) => cloc(t, 0.5) * 0.1), 0);
  return fondu(salle(b, 0.25, 0.8, 0.35), 0.004, 0.12);
}

// ------------------------------------------------------------------ Les corps
/** Un pas dans la neige : la croûte cède, puis le tassement. */
function pasNeige(g: number) {
  const b = buf(0.36), r = rng(g);
  for (let k = 0; k < 15; k++) ajouter(b, bande(0.03, g + k, () => 1300 + 1900 * r(), 1.6, (t) => expo(t, 0.006) * (0.3 + 0.5 * r())), 0.17 * r());
  ajouter(b, bande(0.24, g + 40, () => 760, 0.8, (t) => cloc(t, 0.24) ** 1.3 * 0.5), 0.01); ajouter(b, osc(0.12, (t) => 92 + 30 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.45), 0);
  return fondu(b, 0.002, 0.08);
}
const tissu = () => fondu(froisse(0.5, 111200, 1250, 0.7), 0.004, 0.08);
/** La capuche qu'on tire : étoffe tendue, couture qui crisse. */
function capuche() {
  const b = buf(0.8);
  ajouter(b, bande(0.6, 111300, (t) => 700 + 1900 * (t / 0.6), 1.3, (t) => (t / 0.6) ** 0.7 * Math.min(1, (0.6 - t) / 0.05) * 0.6), 0);
  for (let k = 0; k < 9; k++) ajouter(b, bande(0.025, 111310 + k, () => 2300 + 150 * k, 2, (t) => expo(t, 0.005) * 0.6), 0.2 + k * 0.045);
  ajouter(b, osc(0.14, (t) => 150 + 90 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.6), 0);
  return fondu(b, 0.003, 0.08);
}
const moufle = () => { const b = buf(0.4); ajouter(b, pouf(120, 111400), 0, 0.8); ajouter(b, froisse(0.26, 111401, 900, 0.4), 0.05); return fondu(b, 0.003, 0.08); };
/** Souffle chaud sur la vitre. */
const souffleB = () => fondu(bande(1.0, 111500, (t) => 900 + 500 * Math.sin((Math.PI * t) / 1.0), 0.7, (t) => cloc(t, 1) ** 1.6 * 0.6), 0.02, 0.2);
function renifle() {
  const b = buf(0.7);
  for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.27, 0.6]]) ajouter(b, bande(d, 111600 + Math.round(t0 * 10), (t) => 1700 + 2600 * (t / d), 1.6, (t) => cloc(t, d) ** 1.2 * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0);
  return fondu(salle(b, 0.18, 0.76, 0.2), 0.003, 0.1);
}
function coeur() {
  const b = buf(0.85);
  for (const [t0, a] of [[0, 1], [0.27, 0.7]]) ajouter(b, osc(0.3, (t) => 48 + 30 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0);
  return fondu(passeBas(b, () => 260), 0.004, 0.1);
}

// ------------------------------------------------------------------ Divers
/** Message reçu : deux notes rondes, originales. */
function notif() { const b = buf(0.6); ajouter(b, cloche(mf(81), 0.4, PARTIELS_CHAUDE, 0.09, { frappe: 0.1 }), 0, 0.5); ajouter(b, cloche(mf(88), 0.45, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), 0.1, 0.45); return fondu(b, 0.002, 0.12); }
function telNeige() { const b = buf(0.5); ajouter(b, pasNeige(111700), 0, 1); ajouter(b, osc(0.14, (t) => 130 + 80 * expo(t, 0.01), (t) => expo(t, 0.04) * 0.9), 0); ajouter(b, bruit(0.02, 111701, () => 3500, (t) => expo(t, 0.004) * 0.6), 0); return fondu(b, 0.001, 0.1); }
/** L'écran s'éteint : clic net, puis le bourdonnement qui meurt. */
function eteint() { const b = buf(0.9); ajouter(b, bruit(0.03, 111800, () => 5000, (t) => expo(t, 0.004) * 0.9), 0); ajouter(b, osc(0.05, () => 1700, (t) => expo(t, 0.007) * 0.5), 0); ajouter(b, osc(0.8, (t) => 480 * expo(t, 0.35) + 70, (t) => expo(t, 0.2) * 0.3), 0.02); return fondu(salle(b, 0.2, 0.76, 0.25), 0.0008, 0.2); }
/** Passage à un souvenir : souffle inversé et clochettes. */
function flash() {
  const b = buf(1.2);
  ajouter(b, bande(0.55, 111900, (t) => 500 + 4200 * (t / 0.55) ** 2, 0.9, (t) => (t / 0.55) ** 1.8 * 0.6), 0);
  [96, 91, 88, 84].forEach((m, k) => ajouter(b, cloche(mf(m), 0.7, PARTIELS_CHAUDE, 0.22, { frappe: 0.1, brillance: 9000 }), 0.5 + k * 0.05, 0.13));
  return fondu(salle(b, 0.35, 0.84, 0.5), 0.006, 0.4);
}
const whoosh = () => fondu(bande(0.55, 112000, (t) => 350 + 1700 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
function montee() {
  const d = 2.1, b = buf(d);
  ajouter(b, riser(d), 0, 0.5); ajouter(b, osc(d, (t) => 56 + 34 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.55), 0);
  ajouter(b, osc(d, (t) => 220 * 2 ** (t / d), (t) => (t / d) ** 2.4 * 0.16 * (0.6 + 0.4 * Math.sin(TAU * (6 + 9 * (t / d)) * t)), dent), 0);
  return fondu(b, 0.02, 0.012);
}
function lit() { const b = buf(0.9); ajouter(b, pouf(85, 112100), 0, 0.9); ajouter(b, froisse(0.6, 112101, 850, 0.45), 0.08); const g = osc(0.4, (t) => 210 + 60 * Math.sin(8 * t), (t) => cloc(t, 0.4) * 0.3, (ph) => (((ph / TAU) % 1) ** 5) * 2 - 0.33); ajouter(b, filtreBande(g, 900, 4), 0.1, 0.5); return fondu(salle(b, 0.16, 0.72, 0.2), 0.003, 0.15); }
/** Le motif de Gaston : piano-jouet un peu faux, cinq notes originales. */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 76, 1], [0.32, 72, 0.8], [0.64, 74, 0.85], [1.06, 67, 0.8], [1.5, 69, 0.9]], b = buf(court ? 1.6 : 3.2);
  for (const [t0, m, v] of court ? N.slice(0, 3) : N) { ajouter(b, cloche(mf(m) * 1.004, 1.5, [[1, 1, 1], [3.01, 0.35, 0.35], [6.2, 0.15, 0.12]], 0.4, { frappe: 0.3, battement: 0.004, brillance: 6000 }), t0, 0.32 * v); ajouter(b, osc(0.05, () => 210, (t) => expo(t, 0.012) * 0.2), t0); }
  if (!court) ajouter(b, nappe([mf(45), mf(52), mf(57), mf(60), mf(64)], 2.9, { att: 0.5, rel: 1.4, vol: 0.2, graine: 112200 }), 0.1);
  return fondu(salle(b, 0.34, 0.85, 0.8), 0.002, 0.9);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** La fête au loin : foule sans mots, manège (petite valse ORIGINALE très étouffée), vent. */
function foire() {
  const v = vent(8, 112300, 420), m = murmure(8, 112301, 14), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4 + (m[i] ?? 0) * 0.5;
  const V = [[60, 67, 72], [64, 67, 76], [62, 65, 74], [59, 67, 71], [57, 64, 72], [60, 64, 69], [55, 62, 71], [60, 67, 72]];
  V.forEach(([a, x, y], k) => { dansBoucle(out, osc(0.4, () => mf(a - 12), (t) => cloc(t, 0.4) * 0.1), k); for (const u of [1, 2]) for (const n of [x, y - 5]) dansBoucle(out, osc(0.2, () => mf(n), (t) => cloc(t, 0.2) * 0.035), k + u / 3); dansBoucle(out, osc(0.55, (t) => mf(y) * (1 + 0.004 * Math.sin(TAU * 5.5 * t)), (t) => cloc(t, 0.55) * 0.06), k + (k % 2 ? 1 / 3 : 0)); });
  return periodique(out, (y) => passeBas(passeHaut(y, 110), () => 2300));
}
/** Le bourdonnement de la machine : néons, ventilateur, petit clignotement. */
function machineB() {
  const out = new Float32Array(8 * SR), v = vent(8, 112400, 260);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + 0.16 * Math.sin(TAU * 100 * t) + 0.09 * Math.sin(TAU * 200 * t) + 0.04 * Math.sin(TAU * 300 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.5 * t)); }
  for (let k = 0; k < 16; k++) dansBoucle(out, osc(0.05, () => (k % 4 === 3 ? 1318 : 988), (t) => cloc(t, 0.05) * 0.035), k * 0.5);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 3600));
}
/** L'été : oiseaux, promeneurs, une brise. */
function ete() {
  const v = vent(8, 112500, 600), m = murmure(8, 112501, 12), out = new Float32Array(v.length), r = rng(112502);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.45;
  for (const [t0, f, n] of [[0.5, 3400, 4], [2.3, 4100, 3], [3.9, 3100, 5], [5.8, 4500, 3], [7.0, 3600, 4]]) for (let k = 0; k < n; k++) dansBoucle(out, osc(0.09, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.09)) * (1 + 0.05 * r()), (t) => cloc(t, 0.09) * 0.13), t0 + k * 0.13);
  return periodique(out, (y) => passeBas(passeHaut(y, 140), () => 7000));
}
/** La chambre, la nuit : réveil, radiateur, vent dehors. */
function chambre() {
  const v = vent(8, 112600, 240), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.45;
  for (let k = 0; k < 16; k++) dansBoucle(out, bande(0.03, 112610 + (k % 2), () => (k % 2 ? 2300 : 2900), 3, (t) => expo(t, 0.004) * 0.35), k * 0.5);
  dansBoucle(out, osc(0.4, (t) => 300 + 30 * Math.sin(11 * t), (t) => cloc(t, 0.4) ** 2 * 0.03), 4.7);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 4200));
}

export function genererPinces(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("foire", foire()); w("machine", machineB()); w("ete", ete()); w("chambre", chambre());
  w("servo", servo()); w("treuil", treuil()); w("clac", clac()); w("cable", cable()); w("joystick", joystick()); w("demarre", demarre()); w("trappe", trappe());
  w("piece-1", pieceF(2300, 110400)); w("piece-2", pieceF(2520, 110420)); w("piece-tourne", pieceTourne()); w("piece-pose", piecePose());
  w("toc-1", toc(240, 110500)); w("toc-2", toc(285, 110501)); w("craque-1", craque(110600, 16)); w("craque-2", craque(110640, 30));
  w("explosion", explosion()); w("pluie-verre", pluieVerre());
  w("creuse-1", creuse(110850)); w("creuse-2", creuse(110870)); w("pouf-1", pouf(95, 110880)); w("pouf-2", pouf(120, 110881)); w("pouf-3", pouf(78, 110882)); w("avalanche", avalanche()); w("couine", couine());
  w("pas-1", pasNeige(111100)); w("pas-2", pasNeige(111150)); w("pas-3", pasNeige(111180));
  w("tissu", tissu()); w("capuche", capuche()); w("moufle", moufle()); w("souffle", souffleB()); w("renifle", renifle()); w("coeur", coeur());
  w("notif", notif()); w("tel-neige", telNeige()); w("eteint", eteint()); w("flash", flash()); w("whoosh", whoosh()); w("montee", montee()); w("lit", lit()); w("motif", motif()); w("motif-court", motif(true));
}
