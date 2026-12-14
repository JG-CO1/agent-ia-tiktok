/**
 * Bruitages du Short humoristique « Il faut un PERMIS POUR PARLER dans cette ville » : 100 % synthétisés (déterministes, aucun échantillon
 * externe, AUCUNE voix intelligible, aucune imitation d'un son existant) : sifflet de policier, stylo qui gratte sur le carnet, papier
 * déchiré « ZRRIP », contravention collée « schlak », « boing » de surprise, petite caisse « ka-ching » (discrète), souffle d'éternuement
 * (sans voix) et feuilles qui tombent, roucoulement de pigeon (« rou-rou » synthétique), battements d'ailes, gong zen et petite nappe douce,
 * tempête de papiers, tampon « TCHAC », pas qui courent, pas ordinaires, chute molle sur le banc, petit « tadaa » ironique, ambiance de rue
 * commerçante en plein jour (rumeur, oiseaux).
 * Générés par `npx tsx scripts/gen-sfx-permisparler.ts` dans video/public/sfx/permisparler/ (crête ≈ −3 dBFS, fondus de 1 à 5 ms).
 */
import { SR, TAU, ajouter, att, bande, buf, ecrireManifeste, ecrireSfx, expo, fondu, lisse, mf, reverbe, rng, sat, sin } from "./synth-numbers";

/** Plein air : réverbération courte et claire (façades de la rue). */
const dehors = (b: Float32Array, humide: number, decay = 0.5, queue = 0.22) => {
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
function cl(f: number, dur: number, P: Array<[number, number, number]>, vol = 0.5) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(f * r, t) * a * expo(t, d) * att(t, 0.001) * vol;
  }
  return b;
}
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);
const cuivre = (ph: number) => sat(((ph / TAU) % 1) * 2 - 1, 1.4) * 0.7 + Math.sin(ph) * 0.3;

/** Sifflet de policier : deux coups trillés (bille qui roule), aigus, courts. */
function sifflet() {
  const b = buf(0.95);
  for (const [t0, d] of [[0, 0.22], [0.3, 0.5]] as Array<[number, number]>) {
    ajouter(b, osc(d, (t) => 2650 + 140 * Math.sin(TAU * 34 * t), (t) => att(t, 0.01) * (1 - lisse((t - d + 0.05) / 0.05)) * (0.75 + 0.25 * Math.sin(TAU * 34 * t)) * 0.45, (ph) => sat(Math.sin(ph), 1.6)), t0);
    ajouter(b, bande(d, 91011 + Math.round(t0 * 10), () => 2700, 3, (t) => att(t, 0.01) * (1 - lisse((t - d + 0.05) / 0.05)) * 0.35), t0);
  }
  return fondu(dehors(b, 0.12), 0.002, 0.08);
}
/** Stylo qui gratte sur le carnet (≈ 0,8 s) : petits traits de bruit aigu. */
function stylo() {
  const dur = 0.8;
  const b = buf(dur);
  const r = rng(91021);
  for (let k = 0, t0 = 0; t0 < 0.72; k++, t0 += 0.05 + 0.05 * r()) {
    const d = 0.03 + 0.04 * r();
    ajouter(b, bande(d, 91030 + (k % 30), (t) => 3800 + 1500 * (t / d), 2.2, (t) => att(t, 0.004) * (1 - lisse((t - d + 0.01) / 0.01))), t0, 0.5 + 0.3 * r());
  }
  return fondu(dehors(b, 0.04), 0.002, 0.04);
}
/** Papier déchiré d'un coup sec : « ZRRIP » (≈ 0,35 s). */
function zrrip() {
  const dur = 0.4;
  const b = buf(dur);
  const r = rng(91041);
  for (let k = 0, t0 = 0; t0 < 0.28; k++, t0 += 0.006 + 0.008 * r()) ajouter(b, eclat(0.02, 91050 + (k % 40), 2200 + 2600 * (t0 / 0.28) + 800 * r(), 1.6, 0.004), t0, 0.7 * (1 - 0.4 * (t0 / 0.28)));
  ajouter(b, bande(0.3, 91049, (t) => 1600 + 3000 * t, 1.0, (t) => att(t, 0.01) * (1 - lisse((t - 0.22) / 0.08)) * 0.4), 0);
  return fondu(dehors(b, 0.05), 0.001, 0.04);
}
/** Contravention collée d'une claque : « schlak » (paume + papier). */
function schlak() {
  const b = buf(0.4);
  ajouter(b, coup(0.12, 380, 140, 0.008, 0.025, 0.8), 0);
  ajouter(b, eclat(0.06, 91061, 1800, 0.9, 0.012), 0, 0.9);
  ajouter(b, eclat(0.04, 91063, 4200, 1.4, 0.006), 0.004, 0.4);
  return fondu(dehors(b, 0.08), 0.001, 0.05);
}
/** « Boing » de surprise (ressort). */
function boing() {
  const dur = 0.8;
  const b = osc(dur, (t) => 170 + 280 * Math.min(1, t / 0.1) + 80 * Math.sin(TAU * 18 * t) * expo(t, 0.3), (t) => att(t, 0.004) * expo(t, 0.25) * 0.6, (ph) => sat(Math.sin(ph), 1.4));
  return fondu(dehors(b, 0.08), 0.002, 0.1);
}
/** Petite caisse enregistreuse « ka-ching » (discrète) : tiroir + clochette. */
function kaching() {
  const b = buf(0.9);
  ajouter(b, coup(0.08, 900, 400, 0.01, 0.02, 0.5), 0);
  ajouter(b, eclat(0.05, 91071, 3000, 1.2, 0.01), 0, 0.4);
  ajouter(b, cl(2093, 0.8, [[1, 0.5, 0.35], [2.76, 0.2, 0.15], [5.4, 0.1, 0.06]], 0.7), 0.08);
  ajouter(b, cl(2637, 0.7, [[1, 0.4, 0.3], [2.76, 0.15, 0.12]], 0.6), 0.12);
  return fondu(dehors(b, 0.1), 0.001, 0.1);
}
/** Souffle de l'éternuement (bourrasque, sans voix) : air qui part + petit écho (≈ 0,9 s). */
function souffle() {
  const dur = 0.9;
  const b = bande(dur, 91081, (t) => 1200 - 700 * Math.min(1, t / 0.6), 0.7, (t) => att(t, 0.015) * expo(t, 0.22) * 0.9);
  ajouter(b, bande(dur, 91083, () => 5200, 1.2, (t) => att(t, 0.01) * expo(t, 0.12) * 0.4), 0);
  return fondu(dehors(b, 0.12), 0.002, 0.1);
}
/** Feuilles qui tombent d'un arbre (bruissement descendant, ≈ 1,6 s). */
function feuilles() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(91091);
  for (let k = 0, t0 = 0; t0 < 1.45; k++, t0 += 0.02 + 0.05 * r()) ajouter(b, bande(0.06, 91100 + (k % 50), () => 2600 + 2400 * r(), 1.3, (t) => att(t, 0.006) * expo(t, 0.02)), t0, 0.5 * (1 - 0.5 * (t0 / 1.45)));
  return fondu(dehors(b, 0.08), 0.003, 0.08);
}
/** Roucoulement de pigeon synthétique : deux « rou » grave modulés (aucune imitation de voix). */
function rourou() {
  const b = buf(1.0);
  for (const [t0, d, f] of [[0, 0.3, 420], [0.36, 0.48, 380]] as Array<[number, number, number]>) {
    ajouter(b, osc(d, (t) => f * (1 + 0.18 * Math.sin((Math.PI * t) / d)) + 25 * Math.sin(TAU * 28 * t), (t) => Math.sin((Math.PI * t) / d) ** 1.5 * 0.55, (ph) => sat(Math.sin(ph) + 0.35 * Math.sin(2 * ph), 1.6)), t0);
  }
  return fondu(dehors(b, 0.06), 0.003, 0.08);
}
/** Battements d'ailes (envol, ≈ 1,2 s). */
function ailes() {
  const dur = 1.2;
  const b = buf(dur);
  for (let k = 0, t0 = 0; t0 < 1.1; k++, t0 += 0.09 + 0.02 * k * 0.1) ajouter(b, bande(0.07, 91151 + (k % 20), () => 900 + 300 * (k % 3), 0.8, (t) => att(t, 0.01) * expo(t, 0.025)), t0, 0.8 * (1 - 0.55 * (t0 / 1.1)));
  return fondu(dehors(b, 0.08), 0.002, 0.08);
}
/** Gong zen (doux) : fondamentale grave + partiels inharmoniques, longue tenue (≈ 3 s). */
function gong() {
  const dur = 3.0;
  const b = cl(mf(48), dur, [[1, 0.6, 1.4], [2.02, 0.3, 0.9], [2.91, 0.18, 0.6], [4.13, 0.1, 0.35], [5.4, 0.06, 0.2]], 0.7);
  for (let i = 0; i < b.length; i++) b[i] *= 1 + 0.15 * Math.sin(TAU * 4.2 * (i / SR));
  return fondu(dehors(b, 0.2, 0.7, 0.6), 0.004, 0.4);
}
/** Petite nappe douce « zen » (≈ 2,6 s) : accord tenu de flûtes. */
function zen() {
  const dur = 2.6;
  const b = buf(dur);
  for (const n of [69, 72, 76]) ajouter(b, osc(dur, (t) => mf(n) * (1 + 0.003 * Math.sin(TAU * 5 * t)), (t) => att(t, 0.5) * (1 - lisse((t - dur + 0.7) / 0.7)) * 0.18), 0);
  ajouter(b, bande(dur, 91171, () => 1800, 1.5, (t) => att(t, 0.5) * (1 - lisse((t - dur + 0.7) / 0.7)) * 0.05), 0);
  return fondu(dehors(b, 0.25, 0.7, 0.5), 0.01, 0.2);
}
/** Tempête de papiers : froissements denses + bourrasques (≈ 3,5 s). */
function tempete() {
  const dur = 3.5;
  const b = bande(dur, 91181, (t) => 700 + 500 * Math.sin(TAU * 0.9 * t), 0.6, (t) => att(t, 0.25) * (1 - lisse((t - 2.9) / 0.6)) * 0.45);
  const r = rng(91183);
  for (let k = 0, t0 = 0.05; t0 < 3.2; k++, t0 += 0.012 + 0.03 * r()) ajouter(b, bande(0.035, 91190 + (k % 60), () => 2000 + 3500 * r(), 1.5, (t) => att(t, 0.003) * expo(t, 0.01)), t0, 0.35 + 0.3 * r());
  return fondu(dehors(b, 0.1), 0.01, 0.1);
}
/** Tampon « TCHAC » : claque sèche + bois. */
function tampon() {
  const b = buf(0.5);
  ajouter(b, coup(0.15, 420, 110, 0.006, 0.03, 0.9), 0);
  ajouter(b, eclat(0.05, 91281, 2600, 1.0, 0.01), 0, 0.9);
  ajouter(b, eclat(0.08, 91283, 900, 0.9, 0.02), 0.005, 0.6);
  return fondu(dehors(b, 0.1), 0.001, 0.05);
}
/** Pas (deux variantes ; `fort` = course). */
function pas(v: number, fort: boolean) {
  const b = coup(0.1, (fort ? 190 : 170) + 20 * v, 90, 0.012, fort ? 0.03 : 0.025, fort ? 0.85 : 0.7);
  ajouter(b, eclat(0.04, 91311 + v + (fort ? 5 : 0), 1700 + 300 * v, 1.3, 0.01), 0, fort ? 0.8 : 0.6);
  return fondu(dehors(b, 0.05), 0.001, 0.04);
}
/** Chute molle sur le banc (corps + bois + papiers qui s'envolent). */
function chute() {
  const b = buf(0.9);
  ajouter(b, coup(0.3, 140, 60, 0.03, 0.08, 0.9), 0);
  ajouter(b, coup(0.15, 520, 260, 0.01, 0.03, 0.45), 0.02);
  ajouter(b, eclat(0.1, 91321, 700, 0.8, 0.03), 0, 0.6);
  const r = rng(91323);
  for (let k = 0, t0 = 0.08; t0 < 0.7; k++, t0 += 0.03 + 0.03 * r()) ajouter(b, bande(0.04, 91330 + k, () => 2500 + 2500 * r(), 1.4, (t) => att(t, 0.003) * expo(t, 0.012)), t0, 0.25 * (1 - t0));
  return fondu(dehors(b, 0.1), 0.001, 0.08);
}
/** Petit « tadaa » ironique : deux notes de cuivres qui montent, la dernière qui s'affaisse (≈ 1,5 s). */
function tadaa() {
  const b = buf(1.6);
  const notes: Array<[number, number, number]> = [
    [67, 0, 0.16],
    [72, 0.2, 0.9],
  ];
  for (const [n, t0, d] of notes) {
    ajouter(b, osc(d, (t) => mf(n) * (1 - (n === 72 ? 0.035 * lisse((t - 0.45) / 0.4) : 0)), (t) => att(t, 0.015) * (1 - lisse((t - d + 0.15) / 0.15)) * 0.32, cuivre), t0);
    ajouter(b, osc(d, () => mf(n - 12), (t) => att(t, 0.02) * (1 - lisse((t - d + 0.15) / 0.15)) * 0.14, cuivre), t0);
  }
  ajouter(b, bande(0.6, 91341, () => 6500, 0.8, (t) => att(t, 0.002) * expo(t, 0.2) * 0.2), 0.2);
  return fondu(dehors(b, 0.12, 0.55, 0.3), 0.002, 0.15);
}
/** Ambiance de rue commerçante en plein jour (boucle de 6 s) : rumeur douce, oiseaux, une voiture lointaine. Jamais de silence total. */
function ambiance() {
  const dur = 6.0;
  const b = bande(dur, 91351, (t) => 420 + 150 * Math.sin((TAU * t) / dur) + 70 * Math.sin((TAU * 3 * t) / dur), 0.9, () => 0.45);
  const r = rng(91353);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + (k * (dur - 0.8)) / 9 + 0.3 * r();
    const f0 = 2900 + 1500 * r();
    for (let j = 0; j < 2 + Math.floor(2 * r()); j++) ajouter(b, osc(0.08, (t) => f0 + 1000 * Math.sin((Math.PI * t) / 0.08), (t) => att(t, 0.01) * (1 - lisse((t - 0.055) / 0.025)) * 0.09), t0 + j * 0.11);
  }
  ajouter(b, bande(2.2, 91361, (t) => 300 + 450 * Math.sin((Math.PI * t) / 2.2), 1.0, (t) => Math.sin((Math.PI * t) / 2.2) ** 2 * 0.16), 3.0);
  const n = b.length;
  const f = Math.round(0.25 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}

export function genererPermisparler(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("sifflet", sifflet());
  w("stylo", stylo());
  w("zrrip", zrrip());
  w("schlak", schlak());
  w("boing", boing());
  w("kaching", kaching());
  w("souffle", souffle());
  w("feuilles", feuilles());
  w("rourou", rourou());
  w("ailes", ailes());
  w("gong", gong());
  w("zen", zen());
  w("tempete", tempete());
  w("tampon", tampon());
  w("pas-a", pas(0, false));
  w("pas-b", pas(1, false));
  w("course-a", pas(0, true));
  w("course-b", pas(1, true));
  w("chute", chute());
  w("tadaa", tadaa());
  w("ambiance", ambiance());
  ecrireManifeste(dir);
}
