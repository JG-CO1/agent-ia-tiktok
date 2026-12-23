/**
 * Bruitages de « Règle n°21 » (promis) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son existant).
 *   LE FIL : fil-file (il défile à toute vitesse), fouet (trois tours autour du poignet), serre (le nœud se ferme), claque (le fil neuf qui attrape), tendu
 *   (corde pincée, grave), tendu-2, grince (tension qui monte), noue (accord chaud), rompt (la tension lâche d'un coup, le fouet repart au loin), retombe
 *   (la laine tombe dans la neige), glisse-sol (il rampe sur le parquet), bruit-lame (petit coup sec sur le bois) ; NEIGE : traineau (la glissade), gerbe, pouf,
 *   dominos (une file entière qui tombe), toit (paquet qui se décroche), pas-neige, course-neige, craque ; MAISON : porte, porte-ferme, sonnette, fesses,
 *   loquet, rafale, tic ; SALON : ciseaux, ciseaux-geants, epingles ; CORPS : coeur, sursaut, renifle, etreinte, course, effort, manteau ; VIE : valise,
 *   guirlandes, oiseau, feuilles, drap, pelote, pelote-roule ; montee (riser qui se coupe), whoosh, pose, vide, carillon (motif ORIGINAL de la fin).
 *   Boucles (8 s, sans raccord) : rue-hiver, salon, nuit, entree.
 * Générés par `npx tsx scripts/gen-sfx-promis.ts` dans video/public/sfx/promis/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, cloche, PARTIELS_CHAUDE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.45);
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
const arc = (t: number, d: number, p = 1) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))) ** p;
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => arc(t, dur, 1.5) * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
function clic(g: number, f: number, vol: number, d = 0.006) {
  const b = buf(0.05);
  ajouter(b, bande(0.05, g, () => f, 2.0, (t) => att(t, 0.0002) * expo(t, d) * vol), 0);
  ajouter(b, osc(0.04, () => f * 0.42, (t) => att(t, 0.0003) * expo(t, d * 0.7) * vol * 0.5), 0);
  return b;
}
const coup = (f0: number, f1: number, tau: number, vol: number, d = 0.4) => osc(d, (t) => f0 + (f1 - f0) * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, tau) * vol);

// ------------------------------------------------------------------ Le fil
/** Corde de laine pincée : fondamentale grave, glissement de hauteur (elle se tend), souffle de fibres. */
function corde(f: number, dur: number, tau: number, o: { glisse?: number; vol?: number; fibres?: number; g?: number } = {}) {
  const b = buf(dur), gl = o.glisse ?? 0.12, v = o.vol ?? 1;
  for (const [k, a, q] of [[1, 1, 1], [2.01, 0.55, 0.6], [3.03, 0.34, 0.42], [4.07, 0.18, 0.3], [5.12, 0.1, 0.22]]) ajouter(b, osc(dur, (t) => f * k * (1 + gl * expo(t, 0.05)) * (1 + 0.004 * Math.sin(TAU * 7 * t)), (t) => att(t, 0.0015) * expo(t, tau * q) * a * 0.42 * v), 0);
  ajouter(b, bande(Math.min(dur, 0.3), (o.g ?? 1) + 21100, () => 1900, 1.2, (t) => att(t, 0.001) * expo(t, 0.03) * (o.fibres ?? 0.5) * v), 0);
  return b;
}
/** La corde défile : grain serré de brins sur un souffle qui file. */
function filFile(dur: number, g: number) {
  const b = buf(dur + 0.1), r = rng(g);
  ajouter(b, bande(dur, g, (t) => 1500 + 900 * Math.sin((TAU * t) / dur) + 260 * Math.sin(TAU * 11 * t), 1.1, (t) => att(t, 0.05) * att(dur - t, 0.12) * 0.55 * (0.7 + 0.3 * Math.sin(TAU * 23 * t))), 0);
  for (let t = 0.02; t < dur - 0.03; t += 0.011 + 0.008 * r()) ajouter(b, clic(g + Math.round(t * 1e4), 1200 + 1700 * r(), 0.24 + 0.2 * r(), 0.003), t);
  return fondu(b, 0.02, 0.08);
}
/** Trois tours autour d'un poignet, de plus en plus serrés. */
function fouet() {
  const b = buf(0.95);
  [[0, 0.2, 1], [0.19, 0.16, 0.9], [0.34, 0.13, 0.85]].forEach(([t0, d, v], k) => { ajouter(b, bande(d, 21200 + k, (t) => 600 + 2700 * (t / d) ** 1.4, 1.1, (t) => arc(t, d, 1.6) * 1.0 * v), t0); ajouter(b, clic(21210 + k, 1900 + 300 * k, 0.6, 0.007), t0 + d * 0.86); });
  ajouter(b, serre(), 0.44, 0.9);
  return fondu(salle(b, 0.16, 0.74, 0.25), 0.002, 0.12);
}
/** Le nœud se ferme : grincement de laine montant, petit coup mat. */
function serre() {
  const b = buf(0.5), r = rng(21230);
  for (let t = 0; t < 0.17; t += 0.012 + 0.004 * r()) ajouter(b, osc(0.03, () => 260 + 1500 * t + 60 * r(), (x) => att(x, 0.001) * expo(x, 0.008) * 0.4, (p) => Math.sin(p) + 0.5 * Math.sin(2.7 * p)), t);
  ajouter(b, froisse(0.2, 21231, 1200, 0.7), 0);
  ajouter(b, coup(105, 230, 0.05, 1.0, 0.25), 0.17); ajouter(b, bruit(0.12, 21232, () => 1300, (t) => att(t, 0.001) * expo(t, 0.018) * 0.9), 0.17);
  return b;
}
function claque() {
  const b = buf(1.1);
  ajouter(b, bande(0.12, 21240, (t) => 900 + 5200 * (t / 0.12) ** 2, 1.0, (t) => (t / 0.12) ** 1.6 * 0.8), 0);
  ajouter(b, bruit(0.16, 21241, () => 5200, (t) => att(t, 0.0004) * expo(t, 0.016) * 1.5), 0.12);
  ajouter(b, corde(196, 0.9, 0.24, { glisse: 0.3, g: 3 }), 0.122, 0.9); ajouter(b, serre(), 0.16, 0.5);
  return fondu(salle(b, 0.24, 0.8, 0.35), 0.002, 0.2);
}
/** Tension : la laine grince par à-coups, la hauteur monte. */
function grince(dur: number, g: number, f0: number, f1: number) {
  const b = buf(dur + 0.2), r = rng(g);
  let t = 0.02;
  while (t < dur - 0.03) { const u = t / dur, f = f0 + (f1 - f0) * u; ajouter(b, osc(0.036, () => f * (1 + 0.16 * r()), (x) => att(x, 0.001) * expo(x, 0.009) * (0.26 + 0.24 * u), (p) => Math.sin(p) + 0.5 * Math.sin(2.6 * p) + 0.25 * Math.sin(4.3 * p)), t); t += 0.021 + 0.018 * r() - 0.012 * u; }
  ajouter(b, bande(dur, g + 1, (x) => 700 + 700 * (x / dur), 1.0, (x) => arc(x, dur, 0.7) * 0.32 * (0.6 + 0.4 * Math.sin(TAU * 6 * x))), 0);
  return fondu(passeBas(b, () => 4200), 0.01, 0.08);
}
/** La rupture d'équilibre : craquement sec, coup grave, puis le fouet qui repart vers la montagne. */
function rompt() {
  const b = buf(3.6), r = rng(21300);
  ajouter(b, bruit(0.5, 21301, (t) => 7000 * expo(t, 0.08) + 300, (t) => att(t, 0.0004) * expo(t, 0.05) * 1.7), 0);
  ajouter(b, coup(40, 150, 0.42, 1.25, 2.0), 0); ajouter(b, coup(82, 190, 0.12, 0.8, 0.6), 0);
  ajouter(b, corde(98, 1.8, 0.5, { glisse: 0.7, vol: 1.1, g: 5 }), 0.004);
  ajouter(b, osc(1.5, (t) => 1250 * expo(t, 0.5) + 90, (t) => att(t, 0.006) * expo(t, 0.42) * 0.34, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.02);
  for (let k = 0; k < 12; k++) { const t0 = 0.12 + 0.13 * k, v = 0.6 * 0.84 ** k; ajouter(b, bande(0.17, 21310 + k, (t) => 2400 - 110 * k - 5200 * t, 1.1, (t) => arc(t, 0.17, 1.4) * v), t0); }
  for (let k = 0; k < 26; k++) ajouter(b, clic(21330 + k, 1500 + 3000 * r(), 0.5 * (1 - k / 30), 0.005), 0.02 + 0.6 * r() ** 1.6);
  return fondu(salle(b, 0.36, 0.86, 1.2), 0.0005, 1.0);
}
function retombe() {
  const b = buf(1.4), r = rng(21350);
  for (let k = 0; k < 7; k++) { const t0 = 0.1 * k + 0.05 * r(), v = 0.9 * 0.82 ** k; ajouter(b, bruit(0.2, 21351 + k, () => 520, (t) => att(t, 0.006) * expo(t, 0.04) * v), t0); ajouter(b, froisse(0.16, 21360 + k, 1000, 0.35 * v), t0); }
  return fondu(salle(b, 0.14, 0.74, 0.25), 0.004, 0.3);
}
/** Le fil rampe : frottement doux, irrégulier, de laine sur le parquet. */
function glisseSol(dur: number, g: number) {
  const b = buf(dur + 0.15), r = rng(g);
  ajouter(b, bande(dur, g, (t) => 1050 + 260 * Math.sin(TAU * 1.3 * t), 1.0, (t) => att(t, 0.12) * att(dur - t, 0.25) * 0.42 * (0.55 + 0.45 * Math.sin(TAU * 2.4 * t + Math.sin(TAU * 0.9 * t)))), 0);
  for (let t = 0.05; t < dur - 0.1; t += 0.034 + 0.03 * r()) ajouter(b, clic(g + Math.round(t * 1e3), 900 + 900 * r(), 0.14 + 0.16 * r(), 0.004), t);
  return fondu(salle(b, 0.16, 0.76, 0.25), 0.03, 0.2);
}
function lame() { const b = buf(0.5); ajouter(b, clic(21380, 1300, 0.9, 0.01), 0); ajouter(b, coup(170, 330, 0.03, 0.7, 0.2), 0); ajouter(b, froisse(0.2, 21381, 1100, 0.35), 0.03); return fondu(salle(b, 0.3, 0.8, 0.35), 0.0006, 0.15); }
/** Deux fils qui se nouent : frottement tendre, puis un accord chaud. */
function noue() {
  const b = buf(2.2);
  ajouter(b, froisse(0.4, 21400, 1000, 0.5), 0); ajouter(b, serre(), 0.26, 0.55);
  [57, 64, 69, 73].forEach((n, k) => ajouter(b, cloche(mf(n), 1.7, PARTIELS_CHAUDE, 0.5, { frappe: 0.1, battement: 0.002, brillance: 5200 }), 0.44 + k * 0.05, 0.27));
  ajouter(b, nappe([mf(45), mf(52), mf(57), mf(61)], 1.6, { att: 0.35, rel: 0.9, vol: 0.28, graine: 21401 }), 0.4);
  return fondu(salle(b, 0.3, 0.84, 0.6), 0.004, 0.6);
}

// ------------------------------------------------------------------ La neige
/** Croûte de neige écrasée. */
function craque(g: number, vol = 1) {
  const b = buf(0.3), r = rng(g);
  ajouter(b, bruit(0.2, g, () => 620, (t) => att(t, 0.006) * expo(t, 0.05) * 0.8 * vol), 0);
  for (let k = 0; k < 14; k++) ajouter(b, clic(g + k, 1500 + 2300 * r(), (0.3 + 0.4 * r()) * vol, 0.004), 0.13 * r() ** 0.9);
  return fondu(b, 0.002, 0.06);
}
const pasNeige = (n: number, per: number, g: number) => { const b = buf(n * per + 0.35); for (let k = 0; k < n; k++) ajouter(b, craque(g + k * 40, 0.8 + 0.2 * (k % 2)), k * per); return fondu(b, 0.002, 0.08); };
/** La glissade : semelles et laine sur la neige tassée, bosses irrégulières. */
function traineau(dur: number, g: number) {
  const b = buf(dur + 0.1), r = rng(g);
  ajouter(b, bande(dur, g, (t) => 760 + 160 * Math.sin(TAU * 0.8 * t), 0.7, (t) => att(t, 0.05) * att(dur - t, 0.15) * 0.75 * (0.72 + 0.28 * Math.sin(TAU * 6.2 * t))), 0);
  ajouter(b, bande(dur, g + 1, () => 3600, 0.8, (t) => att(t, 0.05) * att(dur - t, 0.15) * 0.22 * (0.6 + 0.4 * Math.sin(TAU * 13 * t))), 0);
  for (let t = 0.12; t < dur - 0.15; t += 0.24 + 0.2 * r()) { ajouter(b, coup(62, 130, 0.05, 0.5 + 0.3 * r(), 0.25), t); ajouter(b, craque(g + Math.round(t * 100), 0.5), t); }
  return fondu(b, 0.02, 0.12);
}
function gerbe() {
  const b = buf(1.2), r = rng(21500);
  ajouter(b, bruit(0.8, 21501, (t) => 4200 * expo(t, 0.2) + 500, (t) => att(t, 0.012) * expo(t, 0.17) * 1.1), 0);
  for (let k = 0; k < 34; k++) ajouter(b, clic(21502 + k, 1800 + 3000 * r(), 0.32 * (1 - k / 40), 0.004), 0.06 + 0.7 * r() ** 1.4);
  return fondu(salle(b, 0.1, 0.72, 0.2), 0.004, 0.25);
}
function pouf(g: number, f = 60) {
  const b = buf(0.8);
  ajouter(b, coup(f, f * 2.1, 0.09, 1.1, 0.5), 0); ajouter(b, bruit(0.5, g, (t) => 1500 * expo(t, 0.1) + 260, (t) => att(t, 0.004) * expo(t, 0.09) * 1.0), 0); ajouter(b, craque(g + 3, 0.8), 0.01);
  return fondu(salle(b, 0.12, 0.74, 0.25), 0.001, 0.2);
}
function dominos() {
  const b = buf(2.2), r = rng(21540);
  for (let k = 0; k < 13; k++) { const t0 = 0.1 * k + 0.03 * r(), v = 0.95 - 0.045 * k; ajouter(b, pouf(21541 + k * 9, 54 + 22 * r()), t0, v); if (k % 2) ajouter(b, froisse(0.22, 21700 + k, 800, 0.5 * v), t0 + 0.02); }
  return fondu(salle(b, 0.22, 0.8, 0.5), 0.001, 0.5);
}
function toit() {
  const b = buf(1.7);
  ajouter(b, bande(0.55, 21560, (t) => 500 + 900 * t, 0.8, (t) => (t / 0.55) ** 1.2 * 0.5), 0);
  ajouter(b, pouf(21561, 48), 0.55, 1); ajouter(b, pouf(21562, 66), 0.72, 0.6); ajouter(b, gerbe(), 0.57, 0.5);
  return fondu(salle(b, 0.16, 0.76, 0.3), 0.01, 0.35);
}

// ------------------------------------------------------------------ La maison
const BOIS: Partiel[] = [[1, 1, 1], [2.7, 0.4, 0.5], [5.2, 0.16, 0.3]];
function porte() {
  const b = buf(1.3), r = rng(21600);
  ajouter(b, clic(21601, 1500, 1.0, 0.01), 0); ajouter(b, clic(21602, 2200, 0.7, 0.006), 0.05);
  for (let t = 0.1; t < 0.75; t += 0.026 + 0.018 * r()) ajouter(b, osc(0.03, () => 310 + 240 * t + 50 * r(), (x) => att(x, 0.001) * expo(x, 0.009) * 0.3, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), t);
  ajouter(b, bande(0.9, 21603, (t) => 600 - 200 * t, 0.8, (t) => arc(t, 0.9, 1.4) * 0.4), 0.12);
  return fondu(salle(b, 0.24, 0.8, 0.4), 0.001, 0.25);
}
function porteFerme() {
  const b = buf(1.1);
  ajouter(b, bande(0.3, 21610, (t) => 420 + 700 * t, 0.8, (t) => (t / 0.3) ** 1.3 * 0.5), 0);
  ajouter(b, coup(64, 150, 0.12, 1.2, 0.6), 0.3); ajouter(b, bruit(0.2, 21611, () => 1500, (t) => att(t, 0.001) * expo(t, 0.03) * 1.1), 0.3); ajouter(b, cloche(230, 0.4, BOIS, 0.05, { frappe: 0.5 }), 0.3, 0.5); ajouter(b, clic(21612, 1900, 0.7), 0.36);
  return fondu(salle(b, 0.3, 0.82, 0.5), 0.004, 0.3);
}
/** Deux lames de métal : motif original, un peu penaud (elle a sonné avec le front). */
function sonnette() {
  const b = buf(1.9);
  ajouter(b, coup(120, 260, 0.04, 0.9, 0.2), 0); ajouter(b, clic(21620, 900, 0.7, 0.012), 0);
  for (const [t0, f, v] of [[0.03, 1174.7, 1], [0.3, 880, 0.9]]) ajouter(b, cloche(f, 1.4, [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.12, 0.25]], 0.4, { frappe: 0.3, battement: 0.003, brillance: 7000 }), t0, 0.5 * v);
  return fondu(salle(b, 0.24, 0.8, 0.4), 0.0008, 0.5);
}
function fesses() {
  const b = buf(0.8);
  for (const [t0, g] of [[0, 1], [0.15, 0.45]]) { ajouter(b, coup(70, 170, 0.07, 1.15 * g, 0.35), t0); ajouter(b, bruit(0.14, 21630 + Math.round(t0 * 100), () => 1100, (t) => att(t, 0.001) * expo(t, 0.024) * 0.9 * g), t0); ajouter(b, cloche(190, 0.3, BOIS, 0.04, { frappe: 0.4 }), t0, 0.4 * g); }
  ajouter(b, froisse(0.3, 21632, 800, 0.4), 0.02);
  return fondu(salle(b, 0.22, 0.78, 0.3), 0.001, 0.2);
}
function loquet() { const b = buf(0.8); ajouter(b, clic(21640, 1700, 0.8, 0.009), 0); ajouter(b, grince(0.24, 21641, 420, 760), 0.04, 0.6); ajouter(b, clic(21642, 1200, 1.1, 0.014), 0.3); ajouter(b, coup(140, 240, 0.03, 0.6, 0.2), 0.3); return fondu(salle(b, 0.32, 0.82, 0.4), 0.0008, 0.2); }
const rafale = () => fondu(salle(bande(1.5, 21650, (t) => 420 + 520 * arc(t, 1.5), 0.8, (t) => arc(t, 1.5, 1.2) * 0.8 * (0.75 + 0.25 * Math.sin(TAU * 3 * t))), 0.12, 0.76, 0.3), 0.02, 0.4);

// ------------------------------------------------------------------ Le salon, les ciseaux
function ciseaux(g: number, f = 3100) {
  const b = buf(0.45);
  ajouter(b, bande(0.1, g, (t) => f + 9000 * t, 1.8, (t) => arc(t, 0.1) * 0.6), 0); ajouter(b, clic(g + 1, f * 0.9, 1.2, 0.006), 0.1);
  ajouter(b, cloche(f * 0.86, 0.3, [[1, 1, 1], [1.52, 0.6, 0.7], [2.8, 0.3, 0.4]], 0.045, { frappe: 0.4, brillance: 9000 }), 0.1, 0.5);
  return fondu(salle(b, 0.14, 0.74, 0.2), 0.001, 0.1);
}
/** Lames immenses qui se referment sur le fil et glissent : il ne cède pas. */
function ciseauxGeants() {
  const b = buf(1.3);
  ajouter(b, bande(0.28, 21710, (t) => 1300 + 5200 * t, 2.2, (t) => arc(t, 0.28, 0.8) * 0.8), 0);
  ajouter(b, coup(120, 260, 0.05, 0.9, 0.25), 0.28); for (const [f, v] of [[960, 0.6], [1460, 0.5], [2690, 0.34]]) ajouter(b, cloche(f, 0.9, [[1, 1, 1], [2.31, 0.5, 0.6]], 0.16, { frappe: 0.4, battement: 0.005, brillance: 8000 }), 0.28, v);
  ajouter(b, corde(147, 0.7, 0.18, { glisse: 0.2, g: 9 }), 0.29, 0.7); ajouter(b, bande(0.25, 21711, (t) => 4200 - 6000 * t, 2.0, (t) => arc(t, 0.25) * 0.4), 0.36);
  return fondu(salle(b, 0.26, 0.8, 0.4), 0.002, 0.25);
}
/** La toile du salon : une vingtaine de fils effleurés, minuscules têtes d'épingles. */
function epingles() {
  const b = buf(2.0), r = rng(21730), N = [62, 65, 69, 72, 74, 77, 81];
  for (let k = 0; k < 15; k++) ajouter(b, corde(mf(N[Math.floor(7 * r())]), 0.6, 0.12, { glisse: 0.05, fibres: 0.25, g: 20 + k }), 1.35 * r(), 0.3 + 0.25 * r());
  for (let k = 0; k < 9; k++) ajouter(b, cloche(3300 + 1600 * r(), 0.3, [[1, 1, 1], [2.3, 0.4, 0.5]], 0.04, { frappe: 0.2 }), 1.4 * r(), 0.12);
  return fondu(salle(b, 0.26, 0.82, 0.4), 0.004, 0.4);
}

// ------------------------------------------------------------------ Les corps
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 48 + 30 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); ajouter(b, osc(0.2, (t) => 96 + 40 * expo(t, 0.02), (t) => att(t, 0.006) * expo(t, 0.05) * a * 0.3), t0); } return fondu(passeBas(b, () => 420), 0.004, 0.1); }
const sursaut = () => fondu(salle(bande(0.26, 21800, (t) => 1300 + 3200 * (t / 0.26), 1.2, (t) => (t / 0.26) ** 0.6 * expo(Math.max(0, t - 0.17), 0.025) * 0.9), 0.16, 0.74, 0.2), 0.004, 0.06);
function renifle() { const b = buf(0.7); for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.27, 0.6]]) ajouter(b, bande(d, 21810 + Math.round(t0 * 10), (t) => 1600 + 2500 * (t / d), 1.6, (t) => arc(t, d, 1.2) * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0); return fondu(salle(b, 0.22, 0.76, 0.3), 0.003, 0.1); }
function etreinte() { const b = buf(2.1); ajouter(b, bruit(0.3, 21820, () => 280, (t) => att(t, 0.008) * expo(t, 0.07) * 1.4), 0); ajouter(b, coup(62, 120, 0.08, 0.7, 0.3), 0); ajouter(b, froisse(0.8, 21821, 640, 0.95), 0.02); ajouter(b, froisse(0.9, 21822, 480, 0.55), 0.65); ajouter(b, bande(1.1, 21823, (t) => 780 - 240 * t, 1.0, (t) => arc(t, 1.1, 1.4) * 0.32), 0.6); return fondu(salle(b, 0.18, 0.76, 0.3), 0.004, 0.45); }
function course() { const b = buf(1.1); for (let k = 0; k < 5; k++) { ajouter(b, coup(84, 150, 0.035, 0.8, 0.2), k * 0.15); ajouter(b, bruit(0.12, 21830 + k, () => 900, (t) => att(t, 0.002) * expo(t, 0.022) * 0.7), k * 0.15); ajouter(b, cloche(210, 0.2, BOIS, 0.025, { frappe: 0.3 }), k * 0.15, 0.25); } return fondu(salle(b, 0.2, 0.78, 0.3), 0.001, 0.12); }
/** Toute une rue tire en cadence : bottes qui s'ancrent dans la neige et manteaux qui se tendent (aucune voix). */
function effort() { const b = buf(1.0); for (let k = 0; k < 7; k++) ajouter(b, craque(21850 + k * 31, 0.7), 0.02 * k); ajouter(b, froisse(0.55, 21860, 520, 1.0), 0.05); ajouter(b, grince(0.6, 21861, 170, 260), 0.1, 0.7); ajouter(b, coup(52, 96, 0.12, 0.8, 0.4), 0.03); return fondu(salle(b, 0.16, 0.76, 0.3), 0.003, 0.2); }
const manteau = () => fondu(froisse(0.5, 21870, 700, 0.9), 0.004, 0.1);

// ------------------------------------------------------------------ La vie
function valise() { const b = buf(0.8); ajouter(b, coup(92, 180, 0.05, 1.0, 0.3), 0); ajouter(b, craque(21900, 0.8), 0); ajouter(b, clic(21901, 2100, 0.7, 0.007), 0.12); ajouter(b, clic(21902, 1800, 0.6, 0.007), 0.21); return fondu(salle(b, 0.14, 0.74, 0.25), 0.001, 0.15); }
/** Les guirlandes s'allument une à une jusqu'au bout de la rue : cascade montante. */
function guirlandes() { const b = buf(3.0), N = [57, 61, 64, 69, 73, 76, 81, 85, 88, 93]; N.forEach((n, k) => { ajouter(b, cloche(mf(n), 1.3, PARTIELS_CHAUDE, 0.36, { frappe: 0.18, battement: 0.002, brillance: 7000 }), k * 0.13, 0.32 - 0.012 * k); ajouter(b, clic(21920 + k, 3200, 0.3, 0.004), k * 0.13); }); return fondu(salle(b, 0.34, 0.85, 0.8), 0.002, 0.9); }
function oiseau() { const b = buf(0.9), f = 3300; for (const [t0, k] of [[0, 1], [0.12, 1.12], [0.24, 0.96], [0.5, 1.18]]) ajouter(b, osc(0.1, (t) => f * k * (1 + 0.16 * Math.sin(TAU * 17 * t)), (t) => arc(t, 0.1, 2) * 0.5), t0); return fondu(salle(b, 0.24, 0.8, 0.3), 0.004, 0.2); }
const feuilles = () => { const b = buf(1.1), r = rng(21940); for (let k = 0; k < 40; k++) ajouter(b, clic(21941 + k, 2200 + 3600 * r(), 0.2 + 0.3 * r(), 0.004), 0.95 * r()); ajouter(b, bande(1.0, 21990, () => 1700, 0.8, (t) => arc(t, 1.0) * 0.35), 0); return fondu(b, 0.01, 0.2); };
const drap = () => { const b = buf(1.0); for (const [t0, v] of [[0, 1], [0.3, 0.7], [0.58, 0.5]]) ajouter(b, bande(0.24, 22000 + Math.round(t0 * 10), (t) => 420 + 500 * arc(t, 0.24), 0.8, (t) => arc(t, 0.24, 1.6) * v), t0); return fondu(b, 0.01, 0.15); };
/** L'énorme pelote : masse molle, grave, laine qui respire. */
function pelote() { const b = buf(2.2); ajouter(b, coup(44, 92, 0.24, 1.0, 1.0), 0); ajouter(b, froisse(0.6, 22010, 480, 0.8), 0); ajouter(b, nappe([mf(45), mf(52), mf(57), mf(61), mf(64)], 1.9, { att: 0.3, rel: 1.1, vol: 0.34, graine: 22011 }), 0.05); [69, 76].forEach((n, k) => ajouter(b, cloche(mf(n), 1.4, PARTIELS_CHAUDE, 0.42, { frappe: 0.08, brillance: 5000 }), 0.12 + 0.12 * k, 0.2)); return fondu(salle(b, 0.3, 0.84, 0.6), 0.003, 0.7); }
function peloteRoule() { const b = buf(1.7), r = rng(22020); ajouter(b, coup(50, 110, 0.12, 1.1, 0.5), 0); let t = 0.16, p = 0.12; for (let k = 0; k < 7; k++) { ajouter(b, coup(56, 84, 0.06, 0.6 * 0.84 ** k, 0.25), t); ajouter(b, froisse(0.16, 22021 + k, 520 + 200 * r(), 0.45 * 0.86 ** k), t); t += p; p *= 1.2; } return fondu(salle(b, 0.18, 0.78, 0.3), 0.002, 0.3); }

// ------------------------------------------------------------------ Le récit
/** Montée : le fil se tend, la hauteur grimpe, tout se coupe net (le silence appartient à la rupture). */
function montee() { const b = buf(2.0); ajouter(b, riser(2.0), 0, 0.5); ajouter(b, osc(2.0, (t) => 98 + 98 * (t / 2) ** 2, (t) => (t / 2) ** 2 * 0.42, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); ajouter(b, grince(1.98, 22100, 180, 720), 0, 0.8); return fondu(b, 0.05, 0.006); }
const whoosh = () => fondu(bande(0.6, 22110, (t) => 350 + 1700 * arc(t, 0.6), 0.9, (t) => arc(t, 0.6, 2) * 0.6), 0.004, 0.08);
function pose() { const b = buf(0.9); [73, 81].forEach((n, k) => ajouter(b, cloche(mf(n), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.3, brillance: 7000 }), k * 0.07, 0.4)); ajouter(b, whoosh(), 0, 0.4); return fondu(b, 0.003, 0.2); }
function vide() { const b = buf(3.2); ajouter(b, nappe([mf(38), mf(45), mf(52)], 2.8, { att: 0.8, rel: 1.3, vol: 0.5, graine: 22120 }), 0); ajouter(b, bande(2.8, 22121, (t) => 420 + 90 * Math.sin(t * 2), 0.9, (t) => arc(t, 2.8, 2) * 0.26), 0); for (const [t0, n] of [[0.35, 76], [1.3, 73]]) ajouter(b, cloche(mf(n), 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.08, brillance: 4200 }), t0, 0.13); return fondu(salle(b, 0.34, 0.86, 0.6), 0.03, 0.8); }
/** Motif original de la promesse tenue. */
function carillon() { const b = buf(3.0); [[0, 69], [0.28, 73], [0.56, 76], [0.98, 81], [1.34, 78], [1.62, 81]].forEach(([t0, n]) => ajouter(b, cloche(mf(n), 1.6, PARTIELS_CHAUDE, 0.45, { frappe: 0.14, battement: 0.002, brillance: 6500 }), t0, 0.28)); ajouter(b, nappe([mf(45), mf(57), mf(61), mf(64)], 2.4, { att: 0.4, rel: 1.4, vol: 0.26, graine: 22130 }), 0); return fondu(salle(b, 0.3, 0.85, 0.7), 0.004, 0.9); }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function rueHiver() {
  const v = vent(8, 22200, 420), out = new Float32Array(v.length), r = rng(22201);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.62;
  for (let k = 0; k < 11; k++) dansBoucle(out, craque(22210 + k * 31, 0.12 + 0.08 * r()), k * 0.72 + 0.1);
  for (const [t0, f] of [[1.4, 2093], [1.62, 2637], [4.9, 2349], [5.1, 2794], [7.0, 2093]]) dansBoucle(out, cloche(f, 0.9, PARTIELS_CHAUDE, 0.2, { frappe: 0.1 }), t0, 0.05); // guirlandes qui s'entrechoquent
  for (const t0 of [2.6, 6.2]) dansBoucle(out, corde(110, 0.9, 0.24, { glisse: 0.03, fibres: 0.15, g: 40 }), t0, 0.1); // des fils qui vibrent au loin
  return periodique(out, (y) => passeBas(passeHaut(y, 80), () => 6500));
}
function salon() {
  const v = vent(8, 22230, 230), out = new Float32Array(v.length), r = rng(22231);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.28 + 0.05 * Math.sin(TAU * 120 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)); }
  for (let k = 0; k < 14; k++) dansBoucle(out, corde(mf([62, 65, 69, 74][k % 4]), 0.5, 0.1, { glisse: 0.04, fibres: 0.15, g: 50 + k }), 8 * r(), 0.09);
  for (const t0 of [0.9, 1.15, 1.4, 4.6, 4.85]) dansBoucle(out, ciseaux(22260 + Math.round(t0 * 10), 3300), t0, 0.12);
  return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 6000));
}
function nuit() {
  const v = vent(8, 22300, 300), out = new Float32Array(v.length), r = rng(22301);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.72;
  for (let k = 0; k < 5; k++) dansBoucle(out, cloche(1568 + 900 * r(), 1.2, PARTIELS_CHAUDE, 0.3, { frappe: 0.05 }), 8 * r(), 0.035);
  for (const t0 of [1.2, 5.3]) dansBoucle(out, bande(1.8, 22310 + Math.round(t0), (t) => 640 + 260 * arc(t, 1.8), 2.2, (t) => arc(t, 1.8, 2) * 0.16), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 5000));
}
function entree() {
  const v = vent(8, 22330, 190), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42;
  for (let k = 0; k < 8; k++) dansBoucle(out, clic(22331 + k, k % 2 ? 1350 : 1700, 0.24, 0.009), k + 0.4); // horloge
  for (const t0 of [2.2, 6.1]) dansBoucle(out, bande(1.5, 22340 + Math.round(t0), (t) => 900 + 300 * arc(t, 1.5), 3, (t) => arc(t, 1.5, 2) * 0.12), t0); // l'air sous la porte
  dansBoucle(out, clic(22350, 700, 0.16, 0.02), 4.7);
  return periodique(out, (y) => passeBas(passeHaut(y, 50), () => 4800));
}

export function genererPromis(dir: string) {
  const S = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  S("fil-file", filFile(1.8, 23000)); S("fouet", fouet()); S("serre", fondu(serre(), 0.001, 0.08)); S("claque", claque()); S("tendu", fondu(salle(corde(110, 1.2, 0.34), 0.24, 0.8, 0.3), 0.001, 0.3)); S("tendu-2", fondu(salle(corde(147, 0.9, 0.24, { g: 7 }), 0.2, 0.78, 0.25), 0.001, 0.25));
  S("grince", grince(1.6, 23010, 170, 420)); S("grince-court", grince(0.6, 23020, 220, 380)); S("rompt", rompt(), 0.8); S("retombe", retombe()); S("glisse-sol", glisseSol(2.0, 23030)); S("glisse-sol-court", glisseSol(0.7, 23040)); S("lame", lame()); S("noue", noue());
  S("traineau", traineau(2.6, 23050)); S("gerbe", gerbe()); S("pouf", pouf(23060)); S("dominos", dominos(), 0.75); S("toit", toit()); S("pas-neige", pasNeige(4, 0.4, 23070)); S("course-neige", pasNeige(6, 0.17, 23080)); S("craque", craque(23090));
  S("porte", porte()); S("porte-ferme", porteFerme()); S("sonnette", sonnette()); S("fesses", fesses()); S("loquet", loquet()); S("rafale", rafale());
  S("ciseaux", ciseaux(23100)); S("ciseaux-geants", ciseauxGeants()); S("epingles", epingles());
  S("coeur", coeur()); S("sursaut", sursaut()); S("renifle", renifle()); S("etreinte", etreinte()); S("course", course()); S("effort", effort()); S("manteau", manteau());
  S("valise", valise()); S("guirlandes", guirlandes()); S("oiseau", oiseau()); S("feuilles", feuilles()); S("drap", drap()); S("pelote", pelote()); S("pelote-roule", peloteRoule());
  S("montee", montee()); S("whoosh", whoosh()); S("pose", pose()); S("vide", vide()); S("carillon", carillon());
  S("rue-hiver", rueHiver()); S("salon", salon()); S("nuit", nuit()); S("entree", entree());
}
