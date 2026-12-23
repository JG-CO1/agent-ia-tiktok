/**
 * Bruitages du conte « Cabine » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   cabine : imprime (rouleaux + papier), declic, charge (condensateur), flash, bouton, piece-fente, piece-main, tabouret-1/2 (vis), rail (anneaux du rideau), rideau, fremit ;
 *   papier : papier-1/2, feuille, claque (photo qui s'affiche), feutre, nuee (envol), froufrou ;
 *   corps : pas-1/2/3 (carrelage), basket, tissu, etreinte, sursaut, inspire, soupir, coeur, main ; gare : valise, annonce (carillon original) ;
 *   maison : gateau (croûte qui se fend), miettes, remorque, panneau (il se plante), lache ; divers : whoosh, montee, boum, frisson, etoile, motif, motif-court.
 *   Boucles (8 s, sans raccord) : neon, gare, wagon, neige-tele, pluie.
 * Générés par `npx tsx scripts/gen-sfx-cabine.ts` dans video/public/sfx/cabine/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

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
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const PIECE: Partiel[] = [[1, 1, 1], [1.52, 0.5, 0.8], [2.71, 0.6, 0.6], [4.13, 0.3, 0.4]];
const VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
/** Papier : craquements fins sur un souffle clair. */
function papier(dur: number, g: number, n: number, vol = 1) {
  const b = buf(dur), r = rng(g);
  ajouter(b, bande(dur, g + 1, (t) => 3600 + 1500 * Math.sin(TAU * 4 * t), 0.7, (t) => cloc(t, dur) ** 1.4 * 0.3 * vol), 0);
  for (let k = 0; k < n; k++) { const f = 2600 + 4200 * r(), q = 0.003 + 0.004 * r(); ajouter(b, bande(0.025, g + 10 + k, () => f, 2, (t) => expo(t, q)), dur * (0.05 + 0.85 * r()), (0.3 + 0.7 * r()) * vol); }
  return b;
}

// ------------------------------------------------------------------ La cabine
/** La bande sort : moteur, rouleaux qui cliquettent, papier qui glisse. */
function imprime() {
  const d = 1.3, b = buf(d), e = (t: number) => att(t, 0.04) * Math.min(1, Math.max(0, (d - 0.12 - t) / 0.1));
  ajouter(b, filtreBande(osc(d, (t) => 142 + 6 * Math.sin(TAU * 13 * t), (t) => e(t) * 0.5, dent), 820, 0.8), 0, 1.2);
  ajouter(b, osc(d, () => 71, (t) => e(t) * 0.25), 0);
  for (let k = 0; k < 17; k++) ajouter(b, cloche(1250 + 190 * (k % 2), 0.05, METAL, 0.008, { frappe: 0.8, brillance: 7000 }), 0.04 + k * 0.068, 0.2);
  ajouter(b, bande(d, 120000, () => 4300, 0.8, (t) => e(t) * 0.2 * (0.7 + 0.3 * Math.sin(TAU * 14.7 * t))), 0);
  ajouter(b, papier(0.16, 120010, 5, 0.9), 1.12);
  return fondu(salle(b, 0.1, 0.66, 0.12), 0.004, 0.08);
}
function declic() { const b = buf(0.16); for (const [t0, f, v] of [[0, 1900, 1], [0.045, 1300, 0.7]]) ajouter(b, cloche(f, 0.1, METAL, 0.012, { frappe: 0.8, brillance: 9000 }), t0, 0.6 * v); ajouter(b, osc(0.06, () => 240, (t) => expo(t, 0.012) * 0.5), 0); return fondu(b, 0.0005, 0.05); }
/** Le condensateur qui se charge avant le flash. */
const charge = () => fondu(passeBas(osc(0.8, (t) => 1700 + 5200 * (t / 0.8) ** 1.6, (t) => (t / 0.8) ** 1.5 * 0.5 * (0.85 + 0.15 * Math.sin(TAU * 60 * t))), () => 9000), 0.02, 0.03);
/** Le flash : pop sec, air qui claque, sifflement qui retombe. */
function flash() {
  const b = buf(0.95);
  ajouter(b, bruit(0.09, 120100, () => 9000, (t) => expo(t, 0.012)), 0, 1.2); ajouter(b, osc(0.22, (t) => 70 + 220 * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, 0.05) * 1.0), 0);
  ajouter(b, bande(0.5, 120101, () => 5200, 0.7, (t) => att(t, 0.004) * expo(t, 0.1) * 0.34), 0.004);
  ajouter(b, osc(0.8, (t) => 6900 - 4600 * (t / 0.8) ** 0.6, (t) => expo(t, 0.2) * 0.07), 0.03); ajouter(b, cloche(mf(100), 0.5, VERRE, 0.09, { frappe: 0.2, brillance: 12000 }), 0.004, 0.1);
  return fondu(salle(b, 0.2, 0.74, 0.25), 0.0005, 0.2);
}
function bouton() { const b = buf(0.22); ajouter(b, osc(0.08, (t) => 210 + 120 * expo(t, 0.008), (t) => expo(t, 0.018) * 0.9), 0); ajouter(b, cloche(1500, 0.09, METAL, 0.01, { frappe: 0.8 }), 0, 0.35); ajouter(b, osc(0.07, () => 170, (t) => expo(t, 0.014) * 0.5), 0.1); return fondu(b, 0.0005, 0.05); }
/** La pièce : elle glisse dans la fente, dégringole, se couche. */
function pieceFente() {
  const b = buf(1.0), r = rng(120200);
  ajouter(b, bande(0.13, 120201, (t) => 3600 + 5000 * t, 2, (t) => cloc(t, 0.13) * 0.4), 0);
  ajouter(b, cloche(2380, 0.35, PIECE, 0.09, { frappe: 0.5, brillance: 11000 }), 0.12, 0.55);
  for (let k = 0; k < 5; k++) ajouter(b, cloche(2380 * (0.9 + 0.16 * r()), 0.2, PIECE, 0.04, { frappe: 0.5, brillance: 9000 }), 0.22 + k * 0.072 + 0.02 * r(), 0.22);
  ajouter(b, cloche(1850, 0.45, PIECE, 0.12, { frappe: 0.6, brillance: 8000 }), 0.62, 0.45); ajouter(b, osc(0.1, () => 165, (t) => expo(t, 0.025) * 0.4), 0.62);
  return fondu(salle(b, 0.16, 0.7, 0.2), 0.002, 0.15);
}
function pieceMain() { const b = buf(0.5); for (const [t0, f, v] of [[0, 2700, 1], [0.07, 2950, 0.6], [0.17, 2500, 0.4]]) ajouter(b, cloche(f, 0.35, PIECE, 0.07, { frappe: 0.4, brillance: 11000 }), t0, 0.5 * v); return fondu(salle(b, 0.12, 0.7, 0.15), 0.001, 0.12); }
/** Le tabouret à vis qui grince. */
function tabouret(g: number, dur: number) {
  const b = buf(dur);
  ajouter(b, filtreBande(osc(dur, (t) => 330 + 120 * Math.sin(TAU * 1.7 * t + g) + 26 * Math.sin(TAU * 11 * t), (t) => cloc(t, dur) ** 0.8 * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 27 * t) ** 2), dent), 1300, 1.4), 0, 1.4);
  ajouter(b, osc(0.14, (t) => 88 + 40 * expo(t, 0.01), (t) => expo(t, 0.035) * 0.5), 0); ajouter(b, cloche(620, 0.2, METAL, 0.04, { frappe: 0.5 }), dur * 0.6, 0.16);
  return fondu(salle(b, 0.1, 0.68, 0.12), 0.003, 0.1);
}
/** Le rideau tiré d'un coup : anneaux qui courent sur la tringle + étoffe. */
function rail() {
  const b = buf(0.75), r = rng(120300);
  for (let k = 0; k < 14; k++) ajouter(b, cloche(1900 + 1500 * r(), 0.12, METAL, 0.018, { frappe: 0.6, brillance: 9000 }), 0.02 + 0.3 * (k / 14) ** 0.8 + 0.01 * r(), 0.16 + 0.12 * r());
  ajouter(b, bande(0.5, 120301, (t) => 900 + 2600 * cloc(t, 0.5), 0.8, (t) => cloc(t, 0.5) ** 1.4 * 0.75), 0); ajouter(b, osc(0.2, (t) => 80 + 40 * expo(t, 0.02), (t) => expo(t, 0.05) * 0.5), 0.3);
  return fondu(salle(b, 0.16, 0.72, 0.2), 0.003, 0.1);
}
const rideau = () => fondu(salle(froisse(0.7, 120310, 820, 0.8), 0.1, 0.7, 0.1), 0.01, 0.15);
/** Le rideau qui bouge d'un rien. */
const fremit = () => fondu(bande(0.5, 120320, (t) => 520 + 300 * Math.sin(TAU * 2 * t), 0.9, (t) => cloc(t, 0.5) ** 2 * 0.7), 0.02, 0.12);

// ------------------------------------------------------------------ Le papier
const feuille = () => fondu(salle(papier(0.6, 120420, 16), 0.08, 0.66, 0.1), 0.003, 0.1);
/** Une photo qui s'affiche d'un coup. */
function claque() {
  const b = buf(0.34);
  ajouter(b, bruit(0.05, 120430, () => 6500, (t) => expo(t, 0.007)), 0, 1); ajouter(b, osc(0.16, (t) => 120 + 160 * expo(t, 0.012), (t) => expo(t, 0.035) * 0.9), 0); ajouter(b, papier(0.2, 120431, 6, 0.5), 0.02);
  return fondu(salle(b, 0.16, 0.7, 0.18), 0.0005, 0.1);
}
/** Le feutre qui crisse : trois traits. */
function feutre() {
  const b = buf(0.95);
  for (const [t0, d, f] of [[0, 0.22, 2100], [0.3, 0.18, 2500], [0.54, 0.3, 1900]]) { ajouter(b, osc(d, (t) => f + 500 * cloc(t, d) + 40 * Math.sin(TAU * 60 * t), (t) => cloc(t, d) * 0.16), t0); ajouter(b, bande(d, 120440 + Math.round(t0 * 10), () => f * 1.5, 1.4, (t) => cloc(t, d) * 0.4), t0); }
  return fondu(b, 0.004, 0.06);
}
/** Des centaines de bandes qui s'envolent. */
function nuee() {
  const d = 2.4, b = buf(d), r = rng(120450);
  ajouter(b, bande(d, 120451, (t) => 1500 + 1700 * Math.sin(TAU * 0.9 * t) ** 2, 0.7, (t) => att(t, 0.05) * expo(t, 1.1) * 0.55 * (0.75 + 0.25 * Math.sin(TAU * 9 * t))), 0);
  for (let k = 0; k < 120; k++) { const t0 = (d - 0.2) * r() ** 1.4, f = 2200 + 4600 * r(), a = 0.3 + 0.6 * r(); ajouter(b, bande(0.05, 120460 + k, () => f, 1.6, (t) => expo(t, 0.008) * a), t0, 0.8 * expo(t0, 1.5)); }
  return fondu(salle(b, 0.28, 0.82, 0.5), 0.004, 0.5);
}
const froufrou = () => fondu(salle(papier(0.42, 120590, 9, 0.7), 0.16, 0.76, 0.2), 0.01, 0.12);

// ------------------------------------------------------------------ Les corps
/** Un pas sur le carrelage d'une grande gare. */
const pas = (g: number) => fondu(salle(pasPierre(g), 0.24, 0.82, 0.3), 0.0005, 0.15);
/** Une semelle de basket qui couine sur le sol. */
const basket = () => fondu(salle(osc(0.22, (t) => 1150 + 900 * (t / 0.22) ** 0.7 + 70 * Math.sin(TAU * 33 * t), (t) => cloc(t, 0.22) ** 1.2 * 0.4), 0.22, 0.78, 0.2), 0.004, 0.08);
const tissu = () => fondu(froisse(0.45, 120600, 1300, 0.7), 0.004, 0.08);
function etreinte() { const b = buf(0.9); ajouter(b, osc(0.2, (t) => 74 + 50 * expo(t, 0.015), (t) => att(t, 0.002) * expo(t, 0.05) * 0.9), 0.02); ajouter(b, froisse(0.6, 120610, 900, 0.75), 0); ajouter(b, froisse(0.5, 120611, 1500, 0.4), 0.3); return fondu(b, 0.003, 0.12); }
/** L'air avalé d'un coup, de peur. */
const sursaut = () => fondu(salle(bande(0.36, 120620, (t) => 900 + 2600 * (t / 0.36), 1.5, (t) => (t / 0.36) ** 0.7 * Math.max(0, Math.min(1, (0.36 - t) / 0.04)) * 0.6), 0.1, 0.7, 0.1), 0.01, 0.05);
const soupir = () => fondu(salle(bande(0.9, 120630, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
const inspire = () => fondu(bande(0.6, 120640, (t) => 800 + 900 * (t / 0.6), 1.2, (t) => cloc(t, 0.6) ** 1.6 * 0.5), 0.02, 0.12);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
function main() { const b = buf(0.24); ajouter(b, osc(0.12, (t) => 130 + 90 * expo(t, 0.01), (t) => expo(t, 0.025) * 0.8), 0); ajouter(b, bruit(0.05, 120650, () => 2600, (t) => expo(t, 0.01)), 0, 0.6); return fondu(b, 0.0008, 0.08); }

// ------------------------------------------------------------------ La gare
/** Valise à roulettes sur le carrelage. */
function valise() {
  const d = 1.4, b = buf(d), e = (t: number) => att(t, 0.12) * Math.min(1, Math.max(0, (d - t) / 0.3));
  ajouter(b, bande(d, 120700, () => 640, 0.9, (t) => e(t) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 31 * t))), 0);
  for (let k = 0; k < 9; k++) for (const u of [0, 0.045]) ajouter(b, osc(0.05, () => 210, (t) => expo(t, 0.01) * 0.5), 0.08 + k * 0.14 + u, e(k * 0.14 + 0.08));
  return fondu(salle(b, 0.2, 0.8, 0.3), 0.01, 0.2);
}
/** Carillon de gare ORIGINAL (quatre notes rondes, jamais un indicatif existant). */
function annonce() { const b = buf(2.0); ([[0, 69], [0.3, 64], [0.6, 66], [0.95, 73]] as const).forEach(([t0, m]) => { ajouter(b, cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.32, { frappe: 0.08, brillance: 3600 }), t0, 0.42); }); return fondu(salle(passeBas(b, () => 2600), 0.6, 0.88, 1.0), 0.004, 0.8); }

// ------------------------------------------------------------------ La maison en deux
/** Une croûte de gâteau qui se fend. */
function gateau() {
  const b = buf(0.95), r = rng(120800);
  ajouter(b, osc(0.35, (t) => 62 + 70 * expo(t, 0.03), (t) => att(t, 0.003) * expo(t, 0.1) * 0.9), 0);
  for (let k = 0; k < 34; k++) { const f = 700 + 2100 * r(), a = 0.4 + 0.6 * r(); ajouter(b, bande(0.05, 120810 + k, () => f, 1.3, (t) => expo(t, 0.007) * a), 0.5 * r() ** 1.5); }
  ajouter(b, bande(0.6, 120850, (t) => 500 + 300 * t, 0.8, (t) => cloc(t, 0.6) ** 1.5 * 0.5), 0.12);
  return fondu(salle(b, 0.14, 0.72, 0.2), 0.001, 0.15);
}
function miettes() { const b = buf(0.9), r = rng(120860); for (let k = 0; k < 22; k++) { const t0 = 0.75 * r(), f = 380 + 520 * r(); ajouter(b, osc(0.05, () => f, (t) => expo(t, 0.008) * (0.5 - 0.35 * t0)), t0); } return fondu(salle(b, 0.14, 0.72, 0.15), 0.001, 0.12); }
/** Une remorque qui s'en va : petit moteur qui s'éloigne. */
function remorque() {
  const d = 1.9, b = buf(d), e = (t: number) => att(t, 0.15) * Math.max(0, Math.min(1, (d - t) / 0.7)) ** 1.2;
  ajouter(b, filtreBande(osc(d, (t) => 46 + 26 * att(t, 0.9) + 3 * Math.sin(TAU * 7 * t), (t) => e(t) * 0.7, dent), 260, 0.7), 0, 1.5); ajouter(b, bande(d, 120870, () => 380, 0.9, (t) => e(t) * 0.35 * (0.7 + 0.3 * Math.sin(TAU * 12 * t))), 0);
  for (const t0 of [0.25, 0.62, 1.1]) ajouter(b, cloche(840 + 200 * t0, 0.14, METAL, 0.022, { frappe: 0.6 }), t0, 0.14);
  return fondu(b, 0.02, 0.3);
}
/** Un grand panneau qui se plante : choc, tôle qui vibre. */
function panneau() { const b = buf(0.9); ajouter(b, osc(0.25, (t) => 72 + 110 * expo(t, 0.018), (t) => att(t, 0.001) * expo(t, 0.07)), 0); ajouter(b, osc(0.8, (t) => 190 + 60 * Math.sin(TAU * 11 * t) * expo(t, 0.25), (t) => expo(t, 0.22) * 0.4), 0.02); ajouter(b, cloche(410, 0.6, METAL, 0.12, { frappe: 0.7 }), 0, 0.4); return fondu(salle(b, 0.16, 0.74, 0.25), 0.0008, 0.2); }
/** Deux mains qui se lâchent : un petit élastique triste. */
const lache = () => fondu(salle(osc(0.42, (t) => 620 * 2 ** (-1.3 * (t / 0.42)), (t) => att(t, 0.004) * expo(t, 0.13) * 0.6), 0.2, 0.76, 0.2), 0.002, 0.15);

// ------------------------------------------------------------------ Divers
const whoosh = () => fondu(bande(0.55, 120900, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
function montee() {
  const d = 0.9, b = buf(d);
  ajouter(b, riser(d), 0, 0.5); ajouter(b, osc(d, (t) => 58 + 40 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); ajouter(b, osc(d, (t) => 1500 + 4600 * (t / d) ** 2, (t) => (t / d) ** 2.6 * 0.12 * (0.6 + 0.4 * Math.sin(TAU * (8 + 12 * (t / d)) * t))), 0);
  return fondu(b, 0.02, 0.012);
}
/** La fente explose de papier : souffle, coup grave, éclat clair. */
function boum() {
  const b = buf(1.7);
  ajouter(b, osc(0.7, (t) => 42 + 120 * expo(t, 0.045), (t) => att(t, 0.002) * expo(t, 0.2)), 0, 1); ajouter(b, bruit(0.35, 120910, (t) => 7000 * expo(t, 0.16) + 500, (t) => expo(t, 0.07)), 0, 0.8);
  ajouter(b, papier(1.1, 120920, 60, 0.7), 0.05); [76, 83, 88, 92].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.28, { frappe: 0.1, brillance: 9000 }), 0.06 + k * 0.06, 0.13));
  return fondu(salle(b, 0.3, 0.84, 0.6), 0.0008, 0.6);
}
/** Le frisson : deux notes de verre qui frottent, un grave qui respire. */
function frisson() { const b = buf(1.8); ajouter(b, nappe([mf(74), mf(75)], 1.0, { att: 0.35, rel: 0.7, coupe: 2600, vol: 0.4, vib: 0.2, graine: 120930 }), 0); ajouter(b, osc(1.6, (t) => 55 - 6 * t, (t) => cloc(t, 1.6) * 0.5), 0); return fondu(salle(b, 0.3, 0.84, 0.5), 0.02, 0.5); }
function etoile() { const b = buf(0.9); [88, 95, 100].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); }
/** Le motif des jumeaux : boîte à musique, deux voix qui se répondent puis se rejoignent (notes ORIGINALES). */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 71, 1], [0.24, 71, 0.6], [0.52, 74, 0.9], [0.76, 74, 0.55], [1.08, 69, 0.85], [1.4, 78, 1], [1.4, 74, 0.7]], b = buf(court ? 1.5 : 3.0);
  for (const [t0, m, v] of court ? N.slice(0, 4) : N) ajouter(b, cloche(mf(m), 1.4, BOITE, 0.38, { frappe: 0.3, battement: 0.003, brillance: 6500 }), t0, 0.32 * v);
  if (!court) ajouter(b, nappe([mf(47), mf(54), mf(59), mf(62), mf(66)], 2.6, { att: 0.5, rel: 1.3, vol: 0.18, graine: 120940 }), 0.1);
  return fondu(salle(b, 0.32, 0.85, 0.7), 0.002, 0.8);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** Dans la cabine : tube blanc, ventilateur, un petit relais. */
function neon() {
  const out = new Float32Array(8 * SR), v = vent(8, 121000, 300);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.35 + 0.13 * Math.sin(TAU * 100 * t) + 0.08 * Math.sin(TAU * 200 * t) * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t)) + 0.035 * Math.sin(TAU * 400 * t); }
  for (const t0 of [1.3, 1.38, 5.6]) dansBoucle(out, bande(0.03, 121010 + Math.round(t0 * 10), () => 3800, 3, (t) => expo(t, 0.004) * 0.3), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 3600));
}
/** La grande gare : foule sans mots, pas, écho de verrière, un frein très loin. */
function gare() {
  const m = murmure(8, 121100, 18), v = vent(8, 121101, 380), out = new Float32Array(m.length), r = rng(121102);
  for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.6 + (v[i] ?? 0) * 0.35;
  for (let k = 0; k < 26; k++) dansBoucle(out, pasPierre(1 + (k % 3)), k * 0.307 + 0.06 * r(), 0.05 + 0.05 * r());
  dansBoucle(out, osc(1.6, (t) => 2350 - 250 * t, (t) => cloc(t, 1.6) ** 2 * 0.018), 5.2);
  const w = periodique(out, (y) => { const q = reverbe(y, 0.86, 0.5); for (let i = 0; i < y.length; i++) y[i] = y[i] * 0.75 + q[i] * 0.4; });
  return periodique(w, (y) => passeBas(passeHaut(y, 120), () => 2600));
}
/** Dans le train : roulement grave, joints de rail deux par deux. */
function wagon() {
  const v = vent(8, 121200, 210), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.9 + 0.08 * Math.sin(TAU * 62 * t); }
  for (let k = 0; k < 8; k++) for (const [u, a] of [[0, 1], [0.17, 0.75]]) { dansBoucle(out, osc(0.16, (t) => 78 + 60 * expo(t, 0.012), (t) => expo(t, 0.035) * 0.55), k + u, a); dansBoucle(out, bande(0.05, 121210 + (k % 2), () => 1700, 1.6, (t) => expo(t, 0.008) * 0.3), k + u, a); }
  return periodique(out, (y) => passeBas(passeHaut(y, 45), () => 2800));
}
/** La neige de la télé. */
function neigeTele() { const out = new Float32Array(8 * SR), r = rng(121300); for (let i = 0; i < out.length; i++) out[i] = (r() * 2 - 1) * 0.3 * (0.9 + 0.1 * Math.sin((TAU * i) / SR)); return periodique(out, (y) => passeBas(passeHaut(y, 900), () => 5200)); }
/** Une pluie de papiers qui retombent. */
function pluie() {
  const out = new Float32Array(8 * SR), r = rng(121400), v = vent(8, 121401, 900);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.16;
  for (let k = 0; k < 150; k++) { const f = 1900 + 4200 * r(), a = 0.15 + 0.4 * r(); dansBoucle(out, bande(0.06, 121410 + k, () => f, 1.6, (t) => cloc(t, 0.06) * a), 8 * r()); }
  return periodique(out, (y) => passeBas(passeHaut(y, 500), () => 6500));
}

export function genererCabine(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("neon", neon()); w("gare", gare()); w("wagon", wagon()); w("neige-tele", neigeTele()); w("pluie", pluie());
  w("imprime", imprime()); w("declic", declic()); w("charge", charge()); w("flash", flash()); w("bouton", bouton()); w("piece-fente", pieceFente()); w("piece-main", pieceMain());
  w("tabouret-1", tabouret(0, 0.6)); w("tabouret-2", tabouret(2, 0.42)); w("rail", rail()); w("rideau", rideau()); w("fremit", fremit());
  w("papier-1", fondu(papier(0.34, 120400, 9), 0.003, 0.08)); w("papier-2", fondu(papier(0.28, 120410, 7), 0.003, 0.08)); w("feuille", feuille()); w("claque", claque()); w("feutre", feutre()); w("nuee", nuee()); w("froufrou", froufrou());
  w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("basket", basket()); w("tissu", tissu()); w("etreinte", etreinte()); w("sursaut", sursaut()); w("soupir", soupir()); w("inspire", inspire()); w("coeur", coeur()); w("main", main());
  w("valise", valise()); w("annonce", annonce()); w("gateau", gateau()); w("miettes", miettes()); w("remorque", remorque()); w("panneau", panneau()); w("lache", lache());
  w("whoosh", whoosh()); w("montee", montee()); w("boum", boum()); w("frisson", frisson()); w("etoile", etoile()); w("motif", motif()); w("motif-court", motif(true));
}
