/**
 * Bruitages de « Règle n°20 » (cava) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son existant).
 *   PORCELAINE : fissure (craquement fin qui court + tintements), fissure-2, fissure-longue, tesson (un éclat qui tombe), doigt (chute et rebond d'un
 *   morceau), eclats (petite pluie), explosion (grande déflagration de porcelaine : grave, fracas, résonance), retombee (éclats qui retombent
 *   longtemps), craque-pas (éclats sous les semelles) ; RÉPARATION : scotch, scotch-court, agrafe, soudure (l'or court et chante), or (accord doré) ;
 *   GANT : cuir, cuir-tire (tension qui grince), gant-arrache, gants-geants ; CORPS : pas, sprint, genoux (tombe à genoux), etreinte (tissu, souffle),
 *   tremble (porcelaine qui vibre), coeur, renifle, sursaut (souffle court) ; VIE : crepe, clochette, craie, fourchette, eau, chaise, papier, lampe
 *   (chaîne qui balance), papillon ; montee (riser qui se coupe), whoosh, pose, carillon (motif ORIGINAL de la fin), fente (l'écran se fend).
 *   Boucles (8 s, sans raccord) : rue-soir, classe, cuisine-nuit, parc.
 * Générés par `npx tsx scripts/gen-sfx-cava.ts` dans video/public/sfx/cava/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, cloche as clocheN, PARTIELS_CHAUDE, mf, riser, nappe, type Partiel } from "./synth-numbers";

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
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = forme(ph) * amp(t);
  }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const froisse = (dur: number, graine: number, f: number, vol: number) => bande(dur, graine, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => Math.sin((Math.PI * t) / dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Porcelaine
/** Partiels inharmoniques d'un tesson de porcelaine fine. */
const PORC: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [3.87, 0.42, 0.5], [5.61, 0.25, 0.35], [7.9, 0.14, 0.22]];
const tinte = (f: number, dur: number, tau: number, g = 0.35) => clocheN(f, dur, PORC, tau, { frappe: g, battement: 0.003, brillance: 9000 });
/** Micro-choc sec de céramique (grain du craquement). */
function clic(graine: number, f: number, vol: number, d = 0.006) {
  const b = buf(0.04);
  ajouter(b, bande(0.04, graine, () => f, 2.2, (t) => att(t, 0.0002) * expo(t, d) * vol), 0);
  ajouter(b, osc(0.03, () => f * 0.42, (t) => att(t, 0.0003) * expo(t, d * 0.7) * vol * 0.5), 0);
  return b;
}
/** Fissure qui court : grains de plus en plus serrés par à-coups, tintements qui s'échappent. */
function fissure(dur: number, graine: number, o: { salves?: number; aigu?: number; tint?: number; grave?: number } = {}) {
  const b = buf(dur + 0.9), r = rng(graine), n = o.salves ?? 4;
  for (let s = 0; s < n; s++) {
    const t0 = (dur * (s + 0.35 * r())) / n, l = (dur / n) * (0.45 + 0.4 * r()), N = 9 + Math.floor(12 * r());
    for (let k = 0; k < N; k++) { const u = (k / N) ** 0.8; ajouter(b, clic(graine + s * 100 + k, 2300 + 4200 * r() + 1400 * u, (0.5 + 0.5 * r()) * (1 - 0.5 * u)), t0 + l * u); }
    ajouter(b, clic(graine + s * 7, 1300 + 500 * r(), 0.9, 0.011), t0);
    if (o.grave) ajouter(b, osc(0.16, (t) => 170 + 90 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.04) * o.grave!), t0);
  }
  for (let k = 0; k < (o.tint ?? 6); k++) ajouter(b, tinte((o.aigu ?? 2300) * (0.8 + 0.9 * r()), 0.7, 0.09 + 0.1 * r()), dur * r() * 0.95 + 0.03, 0.1 + 0.1 * r());
  return fondu(salle(b, 0.2, 0.74, 0.3), 0.0008, 0.3);
}
/** Un tesson qui touche le sol : deux ou trois rebonds clairs. */
function tesson(f: number, graine: number, n = 4, vol = 1) {
  const b = buf(0.95), r = rng(graine);
  let t = 0, d = 0.17;
  for (let k = 0; k < n; k++) { ajouter(b, tinte(f * (1 + 0.1 * (r() - 0.5)), 0.5, 0.075, 0.6), t, vol * 0.7 ** k); ajouter(b, clic(graine + k, 3300 + 900 * r(), 0.8 * 0.6 ** k), t); t += d; d *= 0.62; }
  return fondu(salle(b, 0.22, 0.76, 0.35), 0.0006, 0.2);
}
/** Pluie d'éclats : `dens` chocs par seconde qui s'espacent. */
function pluie(dur: number, nb: number, graine: number, o: { fin?: number; f0?: number; f1?: number; grain?: number } = {}) {
  const b = buf(dur + 0.6), r = rng(graine);
  for (let k = 0; k < nb; k++) {
    const u = r() ** (o.fin ?? 1.7), t = u * dur, v = (0.12 + 0.5 * r() ** 2) * (1 - 0.72 * u), f = (o.f0 ?? 1500) + ((o.f1 ?? 5200) - (o.f0 ?? 1500)) * r();
    ajouter(b, tinte(f, 0.32, 0.03 + 0.05 * r(), 0.7), t, v * 0.6);
    if (k % 2) ajouter(b, clic(graine + k, 2600 + 4000 * r(), v * (o.grain ?? 0.8)), t);
  }
  return b;
}
function explosion() {
  const b = buf(5.2);
  // le coup : souffle grave, fracas, résonance de coupe qui se brise
  ajouter(b, osc(2.4, (t) => 34 + 96 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.5) * 1.15), 0);
  ajouter(b, osc(0.7, (t) => 88 + 60 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.14) * 0.7), 0);
  ajouter(b, bruit(1.6, 99100, (t) => 5200 * expo(t, 0.22) + 260, (t) => att(t, 0.0006) * expo(t, 0.26) * 1.5), 0);
  ajouter(b, aigu(0.9, 99101, (t) => att(t, 0.0004) * expo(t, 0.1) * 0.55), 0);
  for (const [f, v, tau] of [[640, 0.34, 0.5], [1010, 0.3, 0.42], [1530, 0.26, 0.35], [2240, 0.2, 0.28], [3310, 0.15, 0.2]]) ajouter(b, clocheN(f, 1.8, PORC, tau, { frappe: 0.5, battement: 0.006, brillance: 9000 }), 0.004 + f / 1e6, v);
  ajouter(b, pluie(0.55, 90, 99110, { fin: 1.1, f0: 900, f1: 5600 }), 0.01, 0.9);
  ajouter(b, pluie(3.6, 170, 99111, { fin: 1.5 }), 0.35, 0.62);
  ajouter(b, bande(2.2, 99112, (t) => 900 - 260 * t, 0.7, (t) => att(t, 0.05) * expo(t, 0.55) * 0.3), 0.04);
  return fondu(salle(b, 0.34, 0.86, 1.3), 0.0005, 1.1);
}
const retombee = () => fondu(salle(pluie(4.6, 150, 99150, { fin: 1.25, f0: 1700, f1: 6200 }), 0.34, 0.85, 1.0), 0.02, 0.9);
/** Éclats qui flottent au ralenti : tintements graves étirés, souffle d'or. */
function suspendu() {
  const b = buf(2.6), r = rng(99160);
  for (let k = 0; k < 26; k++) ajouter(b, clocheN(520 + 1300 * r(), 1.3, PORC, 0.4, { frappe: 0.05, battement: 0.007, brillance: 4000 }), r() * 1.5, 0.1 + 0.12 * r());
  ajouter(b, bande(2.4, 99161, (t) => 700 + 280 * Math.sin(t * 2.1), 0.9, (t) => Math.sin((Math.PI * t) / 2.4) * 0.3), 0);
  ajouter(b, osc(2.3, () => 62, (t) => Math.sin((Math.PI * t) / 2.3) * 0.3), 0);
  return fondu(salle(b, 0.4, 0.86, 0.7), 0.05, 0.8);
}
function doigt() {
  const b = buf(1.1);
  ajouter(b, clic(99170, 3000, 1, 0.012), 0); ajouter(b, tinte(1500, 0.4, 0.07), 0.004, 0.5);
  return fondu(salle(b, 0.18, 0.74, 0.25), 0.0005, 0.2);
}
function tremble() {
  const b = buf(2.4), r = rng(99180);
  for (let t = 0; t < 2.25; t += 0.045 + 0.014 * r()) { const e = 0.35 + 0.65 * Math.sin((Math.PI * t) / 2.35); ajouter(b, tinte(1750 + 900 * r(), 0.12, 0.018, 0.7), t, 0.34 * e * (0.6 + 0.4 * r())); }
  return fondu(salle(b, 0.16, 0.74, 0.2), 0.02, 0.35);
}
function craquePas() {
  const b = buf(0.6), r = rng(99190);
  ajouter(b, bruit(0.2, 99191, () => 340, (t) => att(t, 0.003) * expo(t, 0.05) * 0.9), 0);
  for (let k = 0; k < 16; k++) ajouter(b, clic(99192 + k, 2100 + 3200 * r(), 0.4 + 0.4 * r()), 0.16 * r() ** 1.2);
  ajouter(b, pluie(0.25, 8, 99195), 0.03, 0.5);
  return fondu(salle(b, 0.16, 0.74, 0.2), 0.001, 0.15);
}

// ------------------------------------------------------------------ Réparations
/** Scotch qu'on tire : le ruban crie par saccades, la hauteur monte, la coupe claque. */
function scotch(dur: number, graine: number) {
  const b = buf(dur + 0.3), r = rng(graine);
  let t = 0;
  while (t < dur) { const u = t / dur; ajouter(b, clic(graine + Math.round(t * 1e4), 1500 + 1900 * u + 700 * r(), 0.55 + 0.4 * r(), 0.0028), t); t += 0.0052 + 0.0038 * r() - 0.002 * u; }
  ajouter(b, bande(dur, graine + 1, (t2) => 1700 + 2100 * (t2 / dur), 2.4, (t2) => Math.sin((Math.PI * Math.min(1, t2 / dur)) ** 0.8) * 0.55 * (0.7 + 0.3 * Math.sin(TAU * 61 * t2))), 0);
  ajouter(b, clic(graine + 9, 2600, 1.4, 0.009), dur); ajouter(b, froisse(0.12, graine + 11, 900, 0.8), dur + 0.06);
  return fondu(salle(b, 0.12, 0.7, 0.15), 0.004, 0.06);
}
function agrafe() {
  const b = buf(0.5);
  ajouter(b, clic(99300, 1500, 1.2, 0.008), 0); ajouter(b, osc(0.09, (t) => 210 + 180 * expo(t, 0.008), (t) => att(t, 0.0005) * expo(t, 0.02)), 0.003);
  ajouter(b, clocheN(2650, 0.3, [[1, 1, 1], [1.47, 0.6, 0.7], [2.76, 0.4, 0.4]], 0.03, { frappe: 0.6, brillance: 8000 }), 0.006, 0.45);
  ajouter(b, clic(99301, 2300, 0.8, 0.006), 0.085); ajouter(b, osc(0.12, (t) => 900 - 1800 * t, (t) => expo(t, 0.03) * 0.16), 0.085);
  return fondu(salle(b, 0.16, 0.72, 0.2), 0.0005, 0.1);
}
/** L'or court dans la fente : fil chaud qui monte, étincelles, puis l'accord se pose. */
function soudure() {
  const b = buf(2.6), r = rng(99320), N = [62, 65, 69, 72, 74, 77, 81];
  ajouter(b, bande(1.5, 99321, (t) => 900 + 2600 * (t / 1.5), 3.2, (t) => Math.sin((Math.PI * t) / 1.5) ** 0.7 * 0.34 * (0.75 + 0.25 * Math.sin(TAU * 27 * t))), 0);
  N.forEach((n, k) => ajouter(b, clocheN(mf(n), 1.6, PARTIELS_CHAUDE, 0.42, { frappe: 0.1, battement: 0.002, brillance: 6000 }), 0.08 + k * 0.17, 0.2 + 0.02 * k));
  for (let k = 0; k < 34; k++) ajouter(b, clic(99330 + k, 4200 + 3000 * r(), 0.16 + 0.14 * r(), 0.003), 0.05 + 1.35 * r());
  ajouter(b, nappe([mf(50), mf(57), mf(62), mf(65), mf(69)], 1.7, { att: 0.5, rel: 1.0, vol: 0.3, graine: 99340 }), 0.7);
  return fondu(salle(b, 0.34, 0.85, 0.8), 0.01, 0.7);
}
function or() {
  const b = buf(1.8);
  [69, 74, 77].forEach((n, k) => ajouter(b, clocheN(mf(n), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.12, battement: 0.002, brillance: 6000 }), k * 0.07, 0.3));
  return fondu(salle(b, 0.3, 0.84, 0.6), 0.002, 0.6);
}

// ------------------------------------------------------------------ Cuir et tissu
/** Cuir : grincements bas et rapides (frottement par saccades) sur un froissement mat. */
function cuir(dur: number, graine: number, f0: number, f1: number, vol = 1) {
  const b = buf(dur + 0.1), r = rng(graine);
  ajouter(b, bande(dur, graine, () => 620, 0.9, (t) => Math.sin((Math.PI * t) / dur) ** 0.8 * 0.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 9 * t))), 0);
  let t = 0.03;
  while (t < dur - 0.03) { const u = t / dur, f = f0 + (f1 - f0) * u; ajouter(b, osc(0.03, () => f * (1 + 0.2 * r()), (x) => att(x, 0.001) * expo(x, 0.007) * 0.34 * vol, (ph) => Math.sin(ph) + 0.5 * Math.sin(2.7 * ph)), t); t += 0.016 + 0.012 * r() - 0.006 * u; }
  return passeBas(fondu(b, 0.006, 0.05), () => 3400);
}
function gantArrache() {
  const b = buf(0.9);
  ajouter(b, cuir(0.16, 99401, 260, 620, 1.2), 0);
  ajouter(b, osc(0.14, (t) => 130 + 900 * t, (t) => att(t, 0.001) * expo(t, 0.03) * 1.1), 0.13); // « plop » du gant qui lâche
  ajouter(b, bruit(0.2, 99402, () => 1900, (t) => att(t, 0.0008) * expo(t, 0.03) * 1.0), 0.135);
  ajouter(b, froisse(0.3, 99403, 700, 0.7), 0.2);
  ajouter(b, pluie(0.45, 12, 99404), 0.17, 0.55);
  return fondu(salle(b, 0.2, 0.76, 0.3), 0.002, 0.2);
}
function gantsGeants() {
  const b = buf(0.7);
  for (const [t0, g] of [[0, 1], [0.2, 0.75], [0.4, 0.55]]) { ajouter(b, bruit(0.16, 99410 + Math.round(t0 * 10), () => 480, (t) => att(t, 0.003) * expo(t, 0.035) * g), t0); ajouter(b, cuir(0.13, 99415 + Math.round(t0 * 10), 210, 260, 0.5 * g), t0 + 0.01); }
  return fondu(b, 0.002, 0.08);
}
function etreinte() {
  const b = buf(1.9);
  ajouter(b, bruit(0.3, 99420, () => 260, (t) => att(t, 0.008) * expo(t, 0.07) * 1.3), 0);
  ajouter(b, froisse(0.7, 99421, 620, 0.95), 0.02); ajouter(b, froisse(0.8, 99422, 480, 0.55), 0.6);
  ajouter(b, bande(1.0, 99423, (t) => 780 - 240 * t, 1.0, (t) => Math.sin((Math.PI * t) / 1.0) ** 1.4 * 0.34), 0.5); // souffle qui se relâche
  return fondu(salle(b, 0.18, 0.76, 0.3), 0.004, 0.4);
}

// ------------------------------------------------------------------ Corps
function pasDoux(graine: number, f = 300, vol = 1) {
  const b = buf(0.3);
  ajouter(b, bruit(0.2, graine, () => f + 700 * 0.5, (t) => att(t, 0.002) * expo(t, 0.028) * vol), 0);
  ajouter(b, osc(0.18, (t) => 78 + 46 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.035) * 0.8 * vol), 0);
  ajouter(b, bande(0.12, graine + 1, () => 2100, 1.2, (t) => expo(t, 0.012) * 0.24 * vol), 0.004);
  return fondu(b, 0.001, 0.06);
}
const pas = (n: number, per: number, graine: number, f = 300) => { const b = buf(n * per + 0.35); for (let k = 0; k < n; k++) ajouter(b, pasDoux(graine + k * 5, f * (k % 2 ? 1.12 : 1), 0.8 + 0.2 * (k % 2)), k * per); return fondu(salle(b, 0.14, 0.74, 0.2), 0.001, 0.1); };
function genoux() {
  const b = buf(0.8);
  for (const [t0, g] of [[0, 1], [0.075, 0.7]]) { ajouter(b, osc(0.3, (t) => 58 + 60 * expo(t, 0.018), (t) => att(t, 0.001) * expo(t, 0.07) * g), t0); ajouter(b, bruit(0.12, 99500 + Math.round(t0 * 100), () => 900, (t) => att(t, 0.001) * expo(t, 0.022) * 0.8 * g), t0); }
  ajouter(b, pluie(0.4, 16, 99505), 0.01, 0.6); ajouter(b, froisse(0.3, 99506, 700, 0.4), 0);
  return fondu(salle(b, 0.22, 0.78, 0.3), 0.001, 0.2);
}
function coeur() {
  const b = buf(0.85);
  for (const [t0, a] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 48 + 30 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); ajouter(b, osc(0.2, (t) => 96 + 40 * expo(t, 0.02), (t) => att(t, 0.006) * expo(t, 0.05) * a * 0.3), t0); }
  return fondu(passeBas(b, () => 420), 0.004, 0.1);
}
function renifle(graine = 99520) {
  const b = buf(0.7);
  for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.27, 0.6]]) ajouter(b, bande(d, graine + Math.round(t0 * 10), (t) => 1600 + 2500 * (t / d), 1.6, (t) => Math.sin((Math.PI * t) / d) ** 1.2 * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0);
  return fondu(salle(b, 0.22, 0.76, 0.3), 0.003, 0.1);
}
const sursaut = () => fondu(salle(bande(0.26, 99530, (t) => 1300 + 3200 * (t / 0.26), 1.2, (t) => (t / 0.26) ** 0.6 * expo(Math.max(0, t - 0.17), 0.025) * 0.9), 0.16, 0.74, 0.2), 0.004, 0.06);

// ------------------------------------------------------------------ Vie
function crepe() {
  const b = buf(1.35);
  ajouter(b, froisse(0.22, 99600, 900, 0.8), 0); ajouter(b, bande(0.75, 99601, (t) => 500 + 500 * Math.sin((Math.PI * t) / 0.75), 1.1, (t) => Math.sin((Math.PI * t) / 0.75) ** 2 * 0.4 * (0.55 + 0.45 * Math.sin(TAU * 7 * t))), 0.1);
  ajouter(b, bruit(0.16, 99602, () => 900, (t) => att(t, 0.002) * expo(t, 0.03) * 1.2), 0.93); ajouter(b, clocheN(820, 0.3, [[1, 1, 1], [2.4, 0.4, 0.5]], 0.05, { frappe: 0.3 }), 0.93, 0.2);
  ajouter(b, aigu(0.4, 99603, (t) => att(t, 0.02) * expo(t, 0.13) * 0.12), 0.94);
  return fondu(b, 0.004, 0.1);
}
function clochette() { const b = buf(1.3); for (const [t0, f, g] of [[0, 2093, 1], [0.11, 2637, 0.7]]) ajouter(b, clocheN(f, 1.1, PARTIELS_CHAUDE, 0.26, { frappe: 0.2, brillance: 8000 }), t0, 0.4 * g); return fondu(salle(b, 0.24, 0.8, 0.4), 0.001, 0.4); }
function craie() { const b = buf(0.75), r = rng(99620); for (const [t0, d] of [[0, 0.16], [0.24, 0.12], [0.44, 0.2]]) { ajouter(b, clic(99621 + Math.round(t0 * 100), 2300, 1.1, 0.006), t0); ajouter(b, bande(d, 99622 + Math.round(t0 * 10), () => 2900 + 600 * r(), 1.6, (t) => Math.sin((Math.PI * t) / d) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 90 * t))), t0); } return fondu(salle(b, 0.2, 0.78, 0.25), 0.001, 0.1); }
function fourchette() { const b = buf(0.8); for (const [t0, f, g] of [[0, 3150, 1], [0.13, 2820, 0.6], [0.31, 3380, 0.45]]) ajouter(b, clocheN(f, 0.4, [[1, 1, 1], [1.53, 0.7, 0.8], [2.9, 0.4, 0.5]], 0.05, { frappe: 0.5, brillance: 9000 }), t0, 0.5 * g); return fondu(salle(b, 0.14, 0.74, 0.2), 0.0005, 0.15); }
function eau() { const b = buf(1.1), r = rng(99640); ajouter(b, bande(0.9, 99641, (t) => 900 + 500 * Math.sin(9 * t), 0.9, (t) => att(t, 0.02) * expo(t, 0.26) * 0.7), 0); for (let k = 0; k < 14; k++) { const f = 500 + 900 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 7 * t), (t) => Math.sin((Math.PI * t) / 0.07) * 0.3 * r()), 0.75 * r()); } return fondu(b, 0.004, 0.2); }
function papier() { const b = buf(1.6); for (const [t0, d, f, g] of [[0, 0.35, 2400, 1], [0.28, 0.4, 1900, 0.75], [0.62, 0.35, 2700, 0.55], [1.0, 0.45, 2100, 0.4]]) ajouter(b, froisse(d, 99650 + Math.round(t0 * 100), f, g), t0); return fondu(salle(b, 0.18, 0.76, 0.3), 0.003, 0.3); }
/** La lampe qui se balance : le fil grince, l'abat-jour vibre. */
function lampe() { const b = buf(2.6); for (let k = 0; k < 5; k++) { const g = 0.75 ** k; ajouter(b, osc(0.32, (t) => 480 + 150 * Math.sin((Math.PI * t) / 0.32) + 30 * (k % 2), (t) => Math.sin((Math.PI * t) / 0.32) ** 2 * 0.2 * g, (ph) => Math.sin(ph) + 0.4 * Math.sin(3 * ph)), 0.02 + k * 0.48); ajouter(b, clocheN(740 + 60 * (k % 2), 0.5, [[1, 1, 1], [2.7, 0.4, 0.5]], 0.12, { frappe: 0.1 }), 0.16 + k * 0.48, 0.14 * g); } return fondu(salle(b, 0.24, 0.8, 0.3), 0.003, 0.3); }
const montee = () => { const b = buf(2.0); ajouter(b, riser(2.0), 0, 0.5); ajouter(b, osc(2.0, (t) => 60 + 40 * (t / 2) ** 2, (t) => (t / 2) ** 2 * 0.5), 0); const r = rng(99700); for (let k = 0; k < 60; k++) { const u = r() ** 0.45; ajouter(b, clic(99701 + k, 2600 + 3600 * u, 0.12 + 0.5 * u * u), u * 1.95); } for (let k = 0; k < 7; k++) ajouter(b, tinte(1100 + 260 * k, 0.4, 0.09), 0.9 + k * 0.15, 0.05 + 0.02 * k); return fondu(b, 0.02, 0.012); };
const whoosh = () => fondu(bande(0.6, 99720, (t) => 350 + 1700 * Math.sin((Math.PI * t) / 0.6), 0.9, (t) => Math.sin((Math.PI * t) / 0.6) ** 2 * 0.6), 0.004, 0.08);
function pose() { const b = buf(0.9); [74, 81].forEach((n, k) => ajouter(b, clocheN(mf(n), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.3, brillance: 7000 }), k * 0.07, 0.4)); ajouter(b, whoosh(), 0, 0.4); return fondu(b, 0.003, 0.2); }
/** Souffle tragique et discret : la chaise vide. */
function vide() { const b = buf(3.0); ajouter(b, nappe([mf(38), mf(45), mf(53)], 2.6, { att: 0.8, rel: 1.2, vol: 0.5, graine: 99740 }), 0); ajouter(b, bande(2.6, 99741, (t) => 420 + 90 * Math.sin(t * 2), 0.9, (t) => Math.sin((Math.PI * t) / 2.6) ** 2 * 0.24), 0); for (const [t0, n] of [[0.3, 77], [1.2, 74]]) ajouter(b, clocheN(mf(n), 1.6, PARTIELS_CHAUDE, 0.45, { frappe: 0.08, brillance: 5000 }), t0, 0.1); return fondu(salle(b, 0.3, 0.86, 0.8), 0.05, 0.9); }
function carillon() { const b = buf(2.8); [[0, 69], [0.3, 74], [0.6, 77], [1.0, 81], [1.35, 86]].forEach(([t0, n]) => ajouter(b, clocheN(mf(n), 1.7, PARTIELS_CHAUDE, 0.45, { frappe: 0.14, battement: 0.002, brillance: 6500 }), t0, 0.28)); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66)], 2.2, { att: 0.4, rel: 1.3, vol: 0.26, graine: 99760 }), 0.4); return fondu(salle(b, 0.32, 0.85, 0.9), 0.003, 0.9); }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function rueSoir() {
  const v = vent(8, 99800, 360), out = new Float32Array(v.length), r = rng(99801);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.55;
  for (const [t0, g] of [[0.8, 1], [3.1, 0.7], [5.7, 0.9]]) dansBoucle(out, froisse(0.45, 99802 + Math.round(t0 * 10), 900, 0.25 * g), t0); // fanions
  for (const [t0, f] of [[1.6, 3400], [1.85, 3900], [4.4, 3650], [6.6, 3300], [6.8, 3800]]) dansBoucle(out, osc(0.13, (t) => f * (1 + 0.12 * Math.sin(TAU * 21 * t)), (t) => Math.sin((Math.PI * t) / 0.13) ** 2 * 0.09), t0); // moineaux
  for (let k = 0; k < 13; k++) dansBoucle(out, pasDoux(99810 + k * 3, 320, 0.1 + 0.05 * r()), k * 0.6 + 0.05); // passants
  for (let k = 0; k < 9; k++) dansBoucle(out, tinte(2300 + 1800 * r(), 0.4, 0.05), 8 * r(), 0.05); // porcelaine qui craquelle au loin
  return periodique(out, (y) => passeBas(passeHaut(y, 80), () => 7000));
}
function classe() {
  const v = vent(8, 99830, 260), out = new Float32Array(v.length), r = rng(99831);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3;
  for (let k = 0; k < 16; k++) dansBoucle(out, clic(99832 + k, 1900 + 500 * (k % 2), 0.22), k * 0.5); // horloge
  for (let k = 0; k < 10; k++) dansBoucle(out, froisse(0.3 + 0.2 * r(), 99850 + k, 1500 + 900 * r(), 0.12), 8 * r()); // cahiers
  for (const t0 of [2.3, 5.9]) dansBoucle(out, osc(0.22, (t) => 240 + 60 * Math.sin(20 * t), (t) => Math.sin((Math.PI * t) / 0.22) * 0.12, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph)), t0); // chaise
  return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 5500));
}
function cuisineNuit() {
  const v = vent(8, 99860, 170), out = new Float32Array(v.length), n = out.length;
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = v[i] * 0.4 + 0.12 * Math.sin(TAU * 100 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + 0.05 * Math.sin(TAU * 200 * t) + 0.025 * Math.sin(TAU * 300 * t); } // frigo
  for (const [t0, f, g] of [[1.1, 1240, 0.3], [3.9, 1130, 0.24], [6.7, 1290, 0.28]]) { const g2 = osc(0.08, (t) => f * (1 + 5 * t), (t) => Math.sin((Math.PI * t) / 0.08) * g); for (const [d, a] of [[0, 1], [0.11, 0.35]]) dansBoucle(out, g2, t0 + d, a); } // robinet
  for (let k = 0; k < 8; k++) dansBoucle(out, clic(99870 + k, k % 2 ? 1500 : 1850, 0.2, 0.008), k + 0.4); // horloge
  dansBoucle(out, bande(1.6, 99880, () => 2400, 0.8, (t) => Math.sin((Math.PI * t) / 1.6) ** 2 * 0.07), 4.6); // la casserole qui frémit
  return periodique(out, (y) => passeBas(passeHaut(y, 45), () => 5000));
}
function parc() {
  const v = vent(8, 99900, 520), out = new Float32Array(v.length), r = rng(99901);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.5;
  for (let k = 0; k < 15; k++) { const f = 2600 + 2200 * r(), t0 = 8 * r(), n = 2 + Math.floor(3 * r()); for (let q = 0; q < n; q++) dansBoucle(out, osc(0.09, (t) => f * (1 + (q % 2 ? -1 : 1) * 2.2 * t), (t) => Math.sin((Math.PI * t) / 0.09) ** 2 * (0.06 + 0.08 * r())), t0 + q * 0.12); }
  for (const t0 of [1.2, 4.8]) dansBoucle(out, bande(1.4, 99930 + Math.round(t0), () => 260, 4, (t) => Math.sin((Math.PI * t) / 1.4) ** 2 * 0.12), t0); // abeille
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 8000));
}

export function genererCava(dir: string) {
  const S = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  S("fissure", fissure(1.3, 99001, { salves: 6, tint: 9 })); S("fissure-2", fissure(0.55, 99011, { salves: 3, tint: 5, aigu: 2700 })); S("fissure-longue", fissure(2.6, 99021, { salves: 9, tint: 15, aigu: 2000, grave: 0.4 }));
  S("tesson", tesson(2450, 99031)); S("tesson-2", tesson(3050, 99041, 3)); S("doigt", doigt()); S("eclats", fondu(salle(pluie(0.8, 34, 99051), 0.22, 0.78, 0.3), 0.001, 0.25));
  S("explosion", explosion(), 0.8); S("retombee", retombee()); S("suspendu", suspendu()); S("tremble", tremble()); S("craque-pas", craquePas());
  S("scotch", scotch(0.42, 99201)); S("scotch-court", scotch(0.22, 99251)); S("agrafe", agrafe()); S("soudure", soudure()); S("or", or());
  S("cuir", fondu(cuir(0.55, 99391, 190, 300), 0.004, 0.08)); S("cuir-tire", fondu(cuir(1.45, 99396, 150, 560), 0.01, 0.03)); S("gant-arrache", gantArrache()); S("gants-geants", gantsGeants()); S("etreinte", etreinte());
  S("pas", pas(4, 0.42, 99450)); S("sprint", pas(5, 0.17, 99470, 380)); S("recul", pas(3, 0.19, 99480, 340)); S("genoux", genoux()); S("coeur", coeur()); S("renifle", renifle()); S("sursaut", sursaut());
  S("crepe", crepe()); S("clochette", clochette()); S("craie", craie()); S("fourchette", fourchette()); S("eau", eau()); S("papier", papier()); S("lampe", lampe());
  S("montee", montee()); S("whoosh", whoosh()); S("pose", pose()); S("vide", vide()); S("carillon", carillon()); S("fente", fissure(0.75, 99071, { salves: 5, tint: 7, aigu: 3000 }));
  S("rue-soir", rueSoir()); S("classe", classe()); S("cuisine-nuit", cuisineNuit()); S("parc", parc());
}
