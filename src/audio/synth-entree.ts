/**
 * Bruitages du sketch « Tout le monde a une musique d'entrée… sauf moi ! » : 100 % synthétisés (déterministes, aucun échantillon externe,
 * aucune voix enregistrée, aucune mélodie existante).
 *  - MUSIQUES D'ENTRÉE des autres (courtes, ≤ 1,6 s, pour tenir dans les trous entre répliques) : fanfare de super-héros (cuivres +
 *    caisse claire), riff de guitare de rockstar (accords saturés), orchestre complet (cordes, cuivres, timbales, cymbale), musique
 *    ÉPIQUE (chœur synthétique à formants + tambours + cuivres) ;
 *  - LE MOTIF DE L'IMPRIMANTE EN PANNE (même timbre à chaque fois, aux instants de MOTIF dans histoire.ts) : moteur qui force (0 → 0,34 s),
 *    trois « tac » de tête d'impression (0,40 / 0,55 / 0,70 s), bip d'erreur (0,86 → 1,22 s) ; de plus en plus cassé : n°1 standard,
 *    n°2 bourrage (le moteur cale, triple bip), n°3 plus d'encre (le moteur s'essouffle, bip qui descend), n°4 avalanche (crépitement
 *    continu de feuilles) ; et la BOUCLE de danse de 1,5 s exactement (le motif + grosse caisse et charleston), qui devient le rythme de
 *    toute la ville ;
 *  - papier qui vole, tas de papier, « bonk » de cartouche, porte, pas, applaudissements (claquements de mains synthétisés), confettis,
 *    clic du gros bouton, croissants qui font « bip », extinction / rallumage, fumée, envol de cape, levier, ambiances (place, intérieur,
 *    nuit).
 * Générés par `npx tsx scripts/gen-sfx-entree.ts` dans video/public/sfx/entree/ (crête ≈ −3 dBFS). Le manifeste des durées n'est PAS
 * réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, mf, nappe, reverbe, rng, sat, sin } from "./synth-numbers";

/** Réverbération courte (pièce ou place). */
const piece = (b: Float32Array, humide: number, decay = 0.45, queue = 0.2) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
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
const dent = (ph: number) => ((ph / TAU) % 1) * 2 - 1;
const carre = (ph: number) => (Math.sin(ph) >= 0 ? 1 : -1);
const cuivre = (ph: number) => sat(dent(ph), 1.4) * 0.7 + Math.sin(ph) * 0.3;

// ------------------------------------------------------------------ Batterie
const grosseCaisse = (vol = 1) => coup(0.4, 150, 48, 0.03, 0.12, vol);
function caisseClaire(vol = 1, seed = 1) {
  const b = coup(0.25, 260, 180, 0.02, 0.05, 0.5 * vol);
  ajouter(b, bande(0.25, 72001 + seed, () => 3200, 0.7, (t) => att(t, 0.001) * expo(t, 0.07)), 0, 0.9 * vol);
  return b;
}
const charleston = (vol = 1, seed = 1, tau = 0.03) => bande(0.15, 72011 + seed, () => 8000, 1.5, (t) => att(t, 0.0005) * expo(t, tau) * vol);
const cymbale = (dur = 1.6, vol = 1, seed = 1) => bande(dur, 72021 + seed, (t) => 6500 - 1500 * Math.min(1, t / dur), 1.3, (t) => att(t, 0.002) * expo(t, dur * 0.35) * vol);
function timbale(m: number, vol = 1) {
  const b = osc(1.0, (t) => mf(m) * (1 + 0.04 * expo(t, 0.05)), (t) => att(t, 0.002) * expo(t, 0.35) * vol);
  ajouter(b, eclat(0.06, 72031 + m, 500, 0.8, 0.02), 0, 0.4 * vol);
  return b;
}
function taiko(vol = 1, seed = 0) {
  const b = coup(0.8, 110, 52, 0.05, 0.25, vol);
  ajouter(b, eclat(0.08, 72041 + seed, 700, 0.7, 0.02), 0, 0.5 * vol);
  return b;
}
/** Note de cuivre (attaque, vibrato, chute). */
function noteCuivre(m: number, dur: number, vol = 1, o: { att?: number; rel?: number; vib?: number } = {}) {
  const rel = o.rel ?? 0.12;
  const b = osc(dur + rel, (t) => mf(m) * (1 + (o.vib ?? 0.006) * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3)), (t) => att(t, o.att ?? 0.02) * (t < dur ? 1 : lisse(1 - (t - dur) / rel)) * vol, cuivre);
  return b;
}

// ------------------------------------------------------------------ Les musiques d'entrée des autres
/** Fanfare de SUPER-HÉROS (≈ 1,5 s) : « ta-ta-ta-TAAAM » aux cuivres, roulement et cymbale. */
function fanfare() {
  const b = buf(1.9);
  const notes: Array<[number, number, number]> = [
    [0.0, 67, 0.1],
    [0.12, 67, 0.1],
    [0.24, 67, 0.1],
    [0.36, 72, 0.95],
  ];
  for (const [t0, m, d] of notes) {
    ajouter(b, noteCuivre(m, d, 0.5), t0);
    ajouter(b, noteCuivre(m + 4, d, 0.32), t0);
    ajouter(b, noteCuivre(m - 12, d, 0.3), t0);
  }
  ajouter(b, noteCuivre(79, 0.6, 0.3, { att: 0.05 }), 0.72);
  for (let k = 0; k < 9; k++) ajouter(b, caisseClaire(0.12 + 0.02 * k, k), k * 0.04);
  ajouter(b, grosseCaisse(0.9), 0.36);
  ajouter(b, cymbale(1.4, 0.18, 1), 0.36);
  ajouter(b, timbale(43, 0.6), 0.36);
  return fondu(piece(b, 0.18, 0.55, 0.3), 0.002, 0.2);
}
/** Riff de guitare de ROCKSTAR (≈ 1,4 s) : accords de quinte saturés, glissé final. */
function riff() {
  const b = buf(1.8);
  const accord = (m: number, t0: number, d: number, vol: number, glisse = 0) => {
    const x = osc(d + 0.08, (t) => mf(m + glisse * Math.min(1, t / d)) * (1 + 0.004 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.004) * (t < d ? 1 : lisse(1 - (t - d) / 0.08)) * vol, (ph) => sat(dent(ph) + 0.8 * dent(ph * 1.4983) + 0.5 * dent(ph * 2), 3.2) * 0.6);
    ajouter(b, x, t0);
  };
  const pas: Array<[number, number, number]> = [
    [0.0, 40, 0.1],
    [0.12, 40, 0.1],
    [0.24, 43, 0.12],
    [0.4, 45, 0.12],
    [0.56, 40, 0.1],
    [0.7, 47, 0.62],
  ];
  for (const [t0, m, d] of pas) accord(m, t0, d, 0.55);
  ajouter(b, grosseCaisse(0.9), 0);
  ajouter(b, grosseCaisse(0.8), 0.24);
  ajouter(b, caisseClaire(0.7, 2), 0.4);
  ajouter(b, grosseCaisse(0.9), 0.7);
  ajouter(b, cymbale(1.1, 0.22, 2), 0.7);
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.002, 0.15);
}
/** ORCHESTRE complet (≈ 1,5 s) : roulement de timbales, tutti (cordes + cuivres), cymbale. */
function orchestre() {
  const b = buf(2.0);
  for (let k = 0; k < 10; k++) ajouter(b, timbale(41, 0.15 + 0.05 * k), k * 0.035);
  const accord = [53, 57, 60, 65, 69];
  ajouter(b, nappe(accord.map(mf), 0.95, { att: 0.03, rel: 0.4, coupe: 3200, voix: 3, detune: 9, vib: 0.004, vol: 0.85, graine: 5 }), 0.36);
  for (const m of [65, 69, 72]) ajouter(b, noteCuivre(m, 0.9, 0.22, { att: 0.03, rel: 0.3 }), 0.36);
  ajouter(b, noteCuivre(41, 0.9, 0.3, { att: 0.03, rel: 0.3 }), 0.36);
  ajouter(b, cymbale(1.5, 0.22, 3), 0.36);
  ajouter(b, timbale(41, 0.8), 0.36);
  return fondu(piece(b, 0.3, 0.7, 0.4), 0.002, 0.25);
}
/** Musique ÉPIQUE (≈ 1,7 s) : tambours, chœur « ah » qui monte, cuivres héroïques. */
function epique() {
  const b = buf(2.1);
  for (const [t0, v] of [[0, 1], [0.2, 0.7], [0.4, 0.9], [0.5, 0.7], [0.6, 1.0]] as Array<[number, number]>) ajouter(b, taiko(v, Math.round(t0 * 10)), t0);
  for (const m of [50, 57, 62, 65]) ajouter(b, chant((t) => mf(m + (t > 0.55 ? 2 : 0) * lisse((t - 0.55) / 0.08)), 1.6, "ah", { amp: (t) => att(t, 0.25) * lisse((1.6 - t) / 0.3) * 0.5, vib: 0.008 }), 0.05);
  for (const m of [62, 69]) ajouter(b, noteCuivre(m, 0.5, 0.22, { att: 0.04 }), 0.1);
  for (const m of [64, 71, 76]) ajouter(b, noteCuivre(m, 0.85, 0.24, { att: 0.03, rel: 0.25 }), 0.62);
  ajouter(b, cymbale(1.4, 0.22, 4), 0.6);
  return fondu(piece(b, 0.3, 0.7, 0.35), 0.002, 0.25);
}

// ------------------------------------------------------------------ L'IMPRIMANTE EN PANNE (le gag récurrent)
type Motif = { krr: number; tacs: number[]; bip0: number; bip1: number };
const STD: Motif = { krr: 0.34, tacs: [0.4, 0.55, 0.7], bip0: 0.86, bip1: 1.22 };
/** Moteur qui force : bourdonnement grinçant (dent de scie + bruit filtré), hauteur `f(t)`. */
function moteur(dur: number, f: (t: number) => number, vol = 1, seed = 1) {
  const b = osc(dur, f, (t) => att(t, 0.02) * lisse((dur - t) / 0.03) * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 31 * t))) * 0.5 * vol, (ph) => sat(dent(ph) + 0.5 * carre(ph * 2.01), 2.2));
  ajouter(b, bande(dur, 72101 + seed, (t) => 900 + 3 * f(t), 2.2, (t) => att(t, 0.02) * lisse((dur - t) / 0.03) * 0.5 * vol), 0);
  return b;
}
/** Un « tac » de tête d'impression : clic sec + cognement creux. */
function tac(vol = 1, seed = 1) {
  const b = eclat(0.03, 72121 + seed, 2600, 1.6, 0.004);
  ajouter(b, coup(0.08, 900, 380, 0.01, 0.02, 0.8), 0);
  for (let i = 0; i < b.length; i++) b[i] *= vol;
  return b;
}
/** Bip d'erreur (carré aigu, légèrement saturé). */
function bip(dur: number, f: (t: number) => number, vol = 1) {
  return osc(dur, f, (t) => att(t, 0.004) * lisse((dur - t) / 0.01) * 0.28 * vol, (ph) => sat(carre(ph) * 0.6 + Math.sin(ph) * 0.4, 1.4));
}
/** Feuille qui sort du bac : frottement de papier. */
function sortie(dur: number, seed: number, vol = 1) {
  const b = buf(dur);
  const r = rng(seed);
  for (let k = 0, t0 = 0; t0 < dur - 0.05; k++, t0 += 0.006 + 0.012 * r()) ajouter(b, bande(0.03, seed + 1 + (k % 40), () => 2200 + 3000 * r(), 1.3, (t) => att(t, 0.002) * expo(t, 0.008)), t0, (0.25 + 0.3 * r()) * vol);
  return b;
}
/** Le motif complet (le même timbre à chaque fois). */
function motif(b: Float32Array, m: Motif, o: { f?: (t: number) => number; bipF?: (t: number) => number; vol?: number; papier?: boolean } = {}) {
  const v = o.vol ?? 1;
  ajouter(b, moteur(m.krr, o.f ?? ((t) => 95 + 60 * Math.min(1, t / m.krr)), v), 0);
  m.tacs.forEach((t0, i) => ajouter(b, tac(v, i), t0));
  ajouter(b, bip(m.bip1 - m.bip0, o.bipF ?? (() => 1760), v), m.bip0);
  if (o.papier !== false) ajouter(b, sortie(0.45, 72131, 0.8 * v), m.tacs[0] + 0.02);
}
/** N°1 : le motif standard (épicerie). */
function imprimante1() {
  const b = buf(1.45);
  motif(b, STD);
  return fondu(piece(b, 0.1), 0.002, 0.05);
}
/** N°2 : BOURRAGE — le moteur cale en grinçant, triple bip. */
function imprimante2() {
  const b = buf(1.55);
  ajouter(b, moteur(0.34, (t) => 95 + 60 * Math.min(1, t / 0.34)), 0);
  for (const [i, t0] of [0.4, 0.55, 0.7].entries()) ajouter(b, tac(1, i + 5), t0);
  ajouter(b, sortie(0.4, 72141, 0.9), 0.42);
  // le bourrage : le moteur repart, force, cale (grincement)
  ajouter(b, moteur(0.18, (t) => 150 - 260 * t, 1.1, 3), 0.74);
  ajouter(b, eclat(0.08, 72151, 1200, 0.9, 0.03), 0.9, 0.7);
  for (const t0 of [0.95, 1.12, 1.29]) ajouter(b, bip(0.12, () => 1760), t0);
  return fondu(piece(b, 0.1), 0.002, 0.05);
}
/** N°3 : PLUS D'ENCRE — le moteur s'essouffle (hauteur qui tombe), tacs qui ralentissent, bip qui descend. */
function imprimante3() {
  const b = buf(1.85);
  ajouter(b, moteur(0.34, (t) => 95 + 60 * Math.min(1, t / 0.34)), 0);
  for (const [i, t0] of [0.4, 0.58, 0.82].entries()) ajouter(b, tac(1 - 0.2 * i, i + 9), t0);
  ajouter(b, moteur(0.3, (t) => 120 - 180 * t, 0.7, 4), 0.86);
  ajouter(b, bip(0.55, (t) => 1760 * Math.pow(2, -1.4 * (t / 0.55)), 1.1), 1.0);
  return fondu(piece(b, 0.1), 0.002, 0.08);
}
/** N°4 : l'AVALANCHE — motif, puis crépitement continu de feuilles et moteur emballé. */
function imprimante4() {
  const b = buf(1.75);
  motif(b, STD, { papier: false });
  ajouter(b, moteur(0.75, (t) => 160 + 140 * t, 0.7, 6), 0.86);
  for (let k = 0; k < 22; k++) ajouter(b, tac(0.45, 20 + k), 0.86 + k * 0.032);
  ajouter(b, sortie(0.85, 72161, 1.2), 0.82);
  return fondu(piece(b, 0.12), 0.002, 0.08);
}
/** La BOUCLE de danse (1,5 s exactement, se répète sans couture) : le motif + grosse caisse, caisse claire, charleston. */
function boucle() {
  const N = Math.round(1.5 * SR);
  const b = new Float32Array(N + Math.round(0.4 * SR));
  motif(b, STD, { vol: 0.9 });
  ajouter(b, grosseCaisse(0.9), 0);
  ajouter(b, grosseCaisse(0.7), 0.4);
  ajouter(b, grosseCaisse(0.6), 0.7);
  ajouter(b, caisseClaire(0.6, 7), 0.86);
  for (let k = 0; k < 6; k++) ajouter(b, charleston(0.25, k), k * 0.25 + 0.125);
  // repli de la queue sur le début : boucle parfaite
  const out = new Float32Array(N);
  for (let i = 0; i < b.length; i++) out[i % N] += b[i];
  return out;
}

// ------------------------------------------------------------------ Bruitages
/** Feuilles qui volent (froissement aérien, ≈ 0,9 s). */
function feuilles() {
  const b = bande(0.9, 72201, (t) => 1400 + 1800 * Math.sin(TAU * 2.5 * t) ** 2, 0.9, (t) => att(t, 0.06) * lisse((0.9 - t) / 0.3) * 0.35);
  ajouter(b, sortie(0.7, 72211, 0.6), 0.05);
  return fondu(piece(b, 0.08), 0.004, 0.08);
}
/** Le tas de papier qui s'écrase / qui explose (≈ 1,2 s). */
function papierTas() {
  const b = buf(1.3);
  ajouter(b, coup(0.4, 120, 60, 0.04, 0.12, 0.8), 0);
  ajouter(b, bande(1.1, 72221, (t) => 1800 - 800 * t, 0.7, (t) => att(t, 0.01) * expo(t, 0.35) * 0.8), 0);
  ajouter(b, sortie(1.0, 72231, 0.9), 0.02);
  return fondu(piece(b, 0.1), 0.002, 0.1);
}
/** « BONK » : la cartouche (plastique creux) sur la tête. */
function bonk() {
  const b = buf(0.7);
  ajouter(b, coup(0.2, 620, 300, 0.01, 0.05, 0.9), 0);
  ajouter(b, osc(0.5, (t) => 760 - 140 * Math.min(1, t / 0.3), (t) => att(t, 0.001) * expo(t, 0.1) * 0.4, (ph) => sat(Math.sin(ph), 1.2)), 0);
  ajouter(b, eclat(0.03, 72241, 2500, 1.2, 0.006), 0, 0.5);
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Porte qui s'ouvre (loquet + grincement bref + souffle). */
function porte() {
  const b = buf(0.8);
  ajouter(b, eclat(0.04, 72251, 1800, 1.4, 0.008), 0, 0.7);
  ajouter(b, coup(0.12, 300, 160, 0.02, 0.04, 0.5), 0.01);
  ajouter(b, osc(0.35, (t) => 520 + 180 * Math.sin(TAU * 3 * t), (t) => att(t, 0.03) * lisse((0.35 - t) / 0.1) * 0.12, (ph) => sat(Math.sin(ph) + 0.3 * Math.sin(3 * ph), 1.6)), 0.06);
  ajouter(b, bande(0.5, 72261, () => 700, 0.6, (t) => att(t, 0.08) * lisse((0.5 - t) / 0.2) * 0.3), 0.08);
  return fondu(piece(b, 0.12), 0.001, 0.08);
}
function pas(v: number) {
  const b = coup(0.09, 150 + 25 * v, 80, 0.012, 0.022, 0.6);
  ajouter(b, eclat(0.05, 72271 + v, 1100 + 300 * v, 1.0, 0.012), 0, 0.5);
  return fondu(piece(b, 0.05), 0.001, 0.04);
}
/** Applaudissements (≈ 2 s) : des centaines de claquements de mains synthétisés. */
function applaudissements() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(72281);
  for (let k = 0, t0 = 0; t0 < dur - 0.1; k++, t0 += 0.003 + 0.01 * r()) {
    const env = Math.min(1, t0 / 0.15) * (1 - lisse((t0 - 1.3) / 0.6));
    ajouter(b, eclat(0.03, 72290 + (k % 80), 900 + 1800 * r(), 1.2, 0.004 + 0.004 * r()), t0, env * (0.2 + 0.25 * r()));
  }
  return fondu(piece(b, 0.15, 0.5, 0.2), 0.01, 0.15);
}
/** Canon à confettis : « pomp » + pluie de paillettes. */
function confettis() {
  const b = buf(1.3);
  ajouter(b, coup(0.2, 220, 70, 0.02, 0.06, 0.8), 0);
  ajouter(b, eclat(0.06, 72301, 1500, 0.8, 0.015), 0, 0.6);
  const r = rng(72303);
  for (let k = 0; k < 18; k++) ajouter(b, cl(mf(94 + Math.floor(r() * 14)), 0.25, [[1, 0.4, 0.08], [2.76, 0.12, 0.04]], 0.5), 0.06 + k * 0.05 + 0.03 * r(), 0.35 * (1 - k / 20));
  return fondu(piece(b, 0.1), 0.001, 0.1);
}
/** CLIC du gros bouton (ressort + contact franc). */
function clic() {
  const b = buf(0.4);
  ajouter(b, eclat(0.015, 72311, 3500, 1.5, 0.003), 0, 0.9);
  ajouter(b, coup(0.08, 1400, 700, 0.008, 0.015, 0.6), 0);
  ajouter(b, eclat(0.015, 72313, 2800, 1.5, 0.003), 0.07, 0.6);
  return fondu(piece(b, 0.12), 0.0005, 0.05);
}
/** Les croissants qui font « bip » (petits bips aigus désordonnés). */
function croissantsBip() {
  const b = buf(1.0);
  const r = rng(72321);
  for (let k = 0; k < 8; k++) ajouter(b, bip(0.07, () => 2200 + 900 * Math.floor(r() * 3)), k * 0.11 + 0.02 * r(), 0.8);
  return fondu(b, 0.001, 0.03);
}
/** Extinction (le serveur « éteint » le héros) : tonalité qui s'effondre. */
function off() {
  const b = osc(0.55, (t) => 900 * Math.pow(2, -4 * (t / 0.55)), (t) => att(t, 0.005) * lisse((0.55 - t) / 0.1) * 0.35, (ph) => sat(Math.sin(ph) + 0.4 * carre(ph), 1.3));
  ajouter(b, eclat(0.02, 72331, 2500, 1.5, 0.004), 0, 0.5);
  return fondu(piece(b, 0.06), 0.001, 0.05);
}
/** Rallumage : petit carillon de démarrage (trois notes montantes). */
function on() {
  const b = buf(0.9);
  [72, 76, 79, 84].forEach((m, i) => ajouter(b, cloche(mf(m), 0.6, [[1, 1, 1], [2, 0.3, 0.5], [3, 0.12, 0.3]], 0.25, { frappe: 0.1, brillance: 5000 }), i * 0.08, 0.35));
  return fondu(piece(b, 0.1), 0.001, 0.1);
}
/** Machine à fumée : souffle sifflant (≈ 1,6 s). */
function fumee() {
  const b = bande(1.6, 72341, (t) => 2400 + 600 * Math.min(1, t / 0.4), 0.9, (t) => att(t, 0.08) * lisse((1.6 - t) / 0.5) * 0.6);
  return fondu(piece(b, 0.1), 0.004, 0.1);
}
/** Envol de cape (whoosh). */
function cape() {
  const b = bande(0.6, 72351, (t) => 500 + 2200 * Math.sin(Math.PI * (t / 0.6)), 1.2, (t) => Math.sin(Math.PI * (t / 0.6)) ** 2 * 0.8);
  return fondu(piece(b, 0.06), 0.004, 0.06);
}
/** Lunettes noires : « ting » brillant. */
function ting() {
  const b = cloche(mf(100), 0.8, [[1, 1, 1], [2.4, 0.4, 0.5], [3.9, 0.2, 0.3]], 0.18, { frappe: 0.2, brillance: 7000 });
  return fondu(piece(b, 0.12), 0.0005, 0.1);
}
/** Pied-de-biche : panneau qui grince et cède (clang métallique). */
function levier() {
  const b = buf(1.0);
  ajouter(b, osc(0.45, (t) => 340 + 120 * Math.sin(TAU * 7 * t), (t) => att(t, 0.04) * lisse((0.45 - t) / 0.08) * 0.22, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2.7 * ph), 2.0)), 0);
  ajouter(b, cl(620, 0.55, [[1, 0.7, 0.2], [2.71, 0.4, 0.12], [5.1, 0.2, 0.06]], 0.6), 0.45);
  ajouter(b, coup(0.2, 200, 90, 0.02, 0.05, 0.6), 0.45);
  return fondu(piece(b, 0.12), 0.002, 0.08);
}
/** Ambiance de la place (boucle de 6 s) : rumeur douce, oiseaux synthétiques. */
function ambiancePlace() {
  const dur = 6.0;
  const b = bande(dur, 72361, (t) => 600 + 150 * Math.sin((TAU * t) / dur), 0.6, () => 0.22);
  const r = rng(72363);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + k * 0.62 + 0.2 * r();
    const f0 = 3200 + 1400 * r();
    ajouter(b, osc(0.12, (t) => f0 + 900 * Math.sin(TAU * 18 * t), (t) => att(t, 0.01) * lisse((0.12 - t) / 0.04) * 0.08), t0);
  }
  return enBoucle(b, 0.3);
}
/** Ambiance intérieure (boucle de 6 s) : souffle de la pièce. */
function ambianceInt() {
  return enBoucle(bande(6.0, 72371, (t) => 420 + 80 * Math.sin((TAU * t) / 6), 0.7, () => 0.25), 0.3);
}
/** Ambiance de nuit (boucle de 6 s) : grillons, ronronnement de la console. */
function ambianceNuit() {
  const dur = 6.0;
  const b = osc(dur, () => 60, () => 0.08, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph));
  ajouter(b, bande(dur, 72381, () => 300, 0.7, () => 0.12), 0);
  for (let k = 0, t0 = 0.1; t0 < dur - 0.3; k++, t0 += 0.5) ajouter(b, osc(0.18, () => 4300, (t) => (0.5 + 0.5 * Math.sin(TAU * 45 * t)) * lisse(t / 0.02) * lisse((0.18 - t) / 0.03) * 0.05), t0);
  return enBoucle(b, 0.3);
}
function enBoucle(b: Float32Array, fondus: number) {
  const n = b.length;
  const f = Math.round(fondus * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}

export const SONS_ENTREE = [
  "fanfare",
  "riff",
  "orchestre",
  "epique",
  "imprimante-1",
  "imprimante-2",
  "imprimante-3",
  "imprimante-4",
  "imprimante-boucle",
  "feuilles",
  "papier-tas",
  "bonk",
  "porte",
  "pas-a",
  "pas-b",
  "applaudissements",
  "confettis",
  "clic",
  "croissants-bip",
  "off",
  "on",
  "fumee",
  "cape",
  "ting",
  "levier",
  "ambiance-place",
  "ambiance-int",
  "ambiance-nuit",
] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/entree/x.wav » (sans toucher au manifeste). */
export function genererEntree(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("fanfare", fanfare());
  w("riff", riff());
  w("orchestre", orchestre());
  w("epique", epique());
  w("imprimante-1", imprimante1());
  w("imprimante-2", imprimante2());
  w("imprimante-3", imprimante3());
  w("imprimante-4", imprimante4());
  w("imprimante-boucle", boucle());
  w("feuilles", feuilles());
  w("papier-tas", papierTas());
  w("bonk", bonk());
  w("porte", porte());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("applaudissements", applaudissements());
  w("confettis", confettis());
  w("clic", clic());
  w("croissants-bip", croissantsBip());
  w("off", off());
  w("on", on());
  w("fumee", fumee());
  w("cape", cape());
  w("ting", ting());
  w("levier", levier());
  w("ambiance-place", ambiancePlace());
  w("ambiance-int", ambianceInt());
  w("ambiance-nuit", ambianceNuit());
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/entree/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
