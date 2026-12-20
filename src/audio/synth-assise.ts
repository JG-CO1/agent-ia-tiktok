/**
 * Bruitages du sketch « Le permis de s'asseoir » : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix enregistrée,
 * aucune mélodie existante).
 *  - LE RUNNING GAG : « ka-chonk » (le tampon géant : souffle qui descend, gros choc bois + caoutchouc, petit rebond « chonk »), toujours
 *    le même à chaque « ASSISE NON CONFORME ! » ;
 *  - l'inspectrice : coup de sifflet, petit « ding » de carte, contravention qui se déroule (crrrr), roulement de tambour, sting final ;
 *  - les chaises : raclement, grincement, le tabouret qui grince et vacille, jet (clang) d'une chaise dans la benne, AVALANCHE de meubles ;
 *  - les gags : pieds qui fument (pschitt), chronomètre (tic-tac), genoux en morse (bip-bip), musique de manège ORIGINALE (orgue de
 *    foire, mélodie inventée, s'arrête net), cloche de ring, whoosh, impact (chute), boing, coussin (soupir de bonheur), tuut (klaxon
 *    de dépit), petite fanfare ORIGINALE, ouaf, mouette, pas ;
 *  - ambiances (boucles) : la plage (vagues, mouettes lointaines, terrasse), la préfecture (néons, écho de salle, horloge lointaine).
 * Générés par `npx tsx scripts/gen-sfx-assise.ts` dans video/public/sfx/assise/ (crête ≈ −3 dBFS). Le manifeste des durées n'est PAS
 * réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, mf, murmure, reverbe, rng, sat } from "./synth-numbers";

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
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);
const dent = (ph: number) => ((ph / TAU) % 1) * 2 - 1;
const carre = (ph: number) => (Math.sin(ph) >= 0 ? 1 : -1);
function enBoucle(b: Float32Array, fondus: number) {
  const n = b.length;
  const f = Math.round(fondus * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}
const CLOCHETTE: Array<[number, number, number]> = [[1, 1, 1], [2.0, 0.35, 0.5], [3.0, 0.15, 0.3]];

// ------------------------------------------------------------------ LE RUNNING GAG
/** KA-CHONK : le tampon géant descend (souffle), s'écrase (bois + caoutchouc + grave), puis le petit « chonk » du rebond. */
function kachonk() {
  const b = buf(1.0);
  ajouter(b, bande(0.14, 93001, (t) => 900 + 2200 * (t / 0.14), 1.2, (t) => (t / 0.14) ** 2 * 0.35), 0);
  const t0 = 0.14;
  ajouter(b, coup(0.4, 150, 48, 0.02, 0.1, 1.0), t0);
  ajouter(b, coup(0.18, 420, 160, 0.01, 0.035, 0.6), t0);
  ajouter(b, eclat(0.05, 93011, 1600, 0.7, 0.012), t0, 0.9);
  ajouter(b, eclat(0.08, 93013, 520, 0.9, 0.03), t0, 0.7);
  // « chonk » : le manche qui retombe
  ajouter(b, coup(0.16, 260, 120, 0.01, 0.04, 0.5), t0 + 0.16);
  ajouter(b, eclat(0.04, 93017, 900, 0.8, 0.01), t0 + 0.16, 0.4);
  return fondu(piece(sat1(b, 1.3), 0.14, 0.5, 0.25), 0.0005, 0.08);
}
function sat1(b: Float32Array, d: number) {
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], d);
  return b;
}

// ------------------------------------------------------------------ L'INSPECTRICE
/** Coup de sifflet d'agent (strident, roulé par la bille). */
function sifflet() {
  const d = 0.62;
  const b = osc(d, (t) => 2950 + 120 * Math.sin(TAU * 34 * t) + 80 * Math.min(1, t / 0.05), (t) => att(t, 0.012) * lisse((d - t) / 0.08) * 0.32 * (0.75 + 0.25 * Math.sin(TAU * 34 * t)));
  ajouter(b, bande(d, 93101, () => 3000, 1.8, (t) => att(t, 0.01) * lisse((d - t) / 0.08) * 0.1), 0);
  return fondu(piece(b, 0.1), 0.002, 0.05);
}
/** Petit « ding » de la carte rose brandie. */
function carte() {
  const b = buf(0.8);
  ajouter(b, cloche(mf(96), 0.7, CLOCHETTE, 0.25, { frappe: 0.1, brillance: 8000 }), 0, 0.45);
  ajouter(b, cloche(mf(103), 0.5, CLOCHETTE, 0.18, { frappe: 0.1, brillance: 8000 }), 0.07, 0.25);
  return fondu(piece(b, 0.14), 0.0005, 0.12);
}
/** La contravention qui sort du boîtier et se déroule : crrrrr d'imprimante + papier, déchirure finale. */
function contravention() {
  const dur = 1.1;
  const b = buf(dur);
  const r = rng(93201);
  for (let t0 = 0; t0 < dur - 0.15; t0 += 0.014 + 0.004 * r()) ajouter(b, eclat(0.011, 93210 + Math.floor(t0 * 600), 2400 + 1000 * r(), 1.5, 0.002), t0, 0.35 * (0.7 + 0.3 * r()));
  ajouter(b, osc(dur - 0.12, (t) => 180 + 30 * (t / dur), (t) => att(t, 0.02) * lisse((dur - 0.12 - t) / 0.04) * 0.12, (ph) => sat(dent(ph), 1.8)), 0);
  ajouter(b, bande(0.1, 93205, () => 4200, 1.0, (t) => att(t, 0.002) * expo(t, 0.025)), dur - 0.12, 0.7);
  return fondu(piece(b, 0.06), 0.002, 0.03);
}
/** Roulement de tambour (caisse claire qui s'accélère) + coup final. */
function roulement() {
  const b = buf(1.8);
  let t0 = 0;
  let k = 0;
  while (t0 < 1.45) {
    const v = 0.25 + 0.55 * (t0 / 1.45);
    const c = coup(0.12, 250, 185, 0.02, 0.04, 0.35 * v);
    ajouter(c, bande(0.12, 93301 + (k % 30), () => 3400, 0.8, (t) => att(t, 0.001) * expo(t, 0.04)), 0, 0.6 * v);
    ajouter(b, c, t0);
    t0 += 0.07 - 0.03 * (t0 / 1.45);
    k++;
  }
  ajouter(b, coup(0.35, 140, 50, 0.03, 0.12, 0.9), 1.5);
  ajouter(b, bande(0.3, 93331, () => 3000, 0.8, (t) => att(t, 0.001) * expo(t, 0.08)), 1.5, 0.7);
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.002, 0.1);
}
/** Sting du retournement : « dun-dun-DUUUN » comique (cuivres graves qui descendent, cymbale). */
function sting() {
  const b = buf(2.0);
  const cuivre = (m: number, d: number, vol: number) =>
    osc(d, (t) => mf(m) * (1 + 0.006 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3)), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * vol, (ph) => sat(dent(ph) * 0.7 + Math.sin(ph) * 0.5, 1.7));
  for (const [t0, ms, d] of [[0, [55, 62], 0.16], [0.22, [54, 61], 0.16], [0.46, [53, 60, 65], 1.2]] as Array<[number, number[], number]>) {
    for (const m of ms) ajouter(b, cuivre(m, d, 0.16), t0);
    ajouter(b, coup(0.4, 120, 50, 0.03, 0.14, 0.7), t0);
  }
  ajouter(b, bande(1.2, 93401, (t) => 6500 - 2000 * Math.min(1, t / 1.2), 1.3, (t) => att(t, 0.002) * expo(t, 0.35) * 0.22), 0.46);
  return fondu(piece(b, 0.25, 0.6, 0.3), 0.002, 0.2);
}

// ------------------------------------------------------------------ LES CHAISES
/** Raclement de chaise sur les pavés (vibration saccadée). */
function raclement() {
  const d = 0.5;
  const b = buf(d);
  const r = rng(93501);
  for (let t0 = 0; t0 < d - 0.04; t0 += 0.022 + 0.008 * r()) ajouter(b, eclat(0.03, 93510 + Math.floor(t0 * 300), 700 + 500 * r(), 1.1, 0.008), t0, 0.5 * Math.sin(Math.PI * (t0 / d)) + 0.1);
  ajouter(b, osc(d, (t) => 95 + 25 * Math.sin(TAU * 7 * t), (t) => Math.sin(Math.PI * (t / d)) * 0.18, (ph) => sat(dent(ph), 2)), 0);
  return fondu(piece(b, 0.06), 0.004, 0.05);
}
/** Grincement de bois (porte de saloon, en plus petit) : glissé aigu rauque. */
function grincement() {
  const d = 0.7;
  const b = osc(d, (t) => 620 + 380 * Math.sin(Math.PI * (t / d)) + 40 * Math.sin(TAU * 23 * t), (t) => att(t, 0.03) * lisse((d - t) / 0.12) * 0.26 * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 41 * t))), (ph) => sat(Math.sin(ph) + 0.5 * dent(ph), 2.2));
  return fondu(piece(b, 0.08), 0.004, 0.08);
}
/** Le tabouret qui vacille : trois grincements courts, de plus en plus aigus. */
function tabouretGrince() {
  const b = buf(1.5);
  [0, 0.42, 0.8].forEach((t0, k) => {
    const d = 0.3;
    ajouter(b, osc(d, (t) => 520 + 160 * k + 260 * (t / d), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * 0.24 * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 37 * t))), (ph) => sat(Math.sin(ph) + 0.6 * dent(ph), 2.4)), t0);
  });
  return fondu(piece(b, 0.08), 0.003, 0.08);
}
/** Une chaise jetée dans la benne : CLANG métallique + bois. */
function jete() {
  const b = buf(0.9);
  ajouter(b, cloche(380, 0.8, [[1, 1, 0.6], [1.71, 0.6, 0.4], [2.63, 0.4, 0.3], [4.1, 0.2, 0.15]], 0.22, { frappe: 0.35, brillance: 5500 }), 0, 0.5);
  ajouter(b, coup(0.15, 300, 110, 0.01, 0.03, 0.6), 0);
  ajouter(b, eclat(0.06, 93601, 1100, 0.8, 0.015), 0.01, 0.5);
  return fondu(piece(b, 0.12, 0.5, 0.2), 0.0005, 0.1);
}
/** AVALANCHE de meubles : une pluie de chocs bois/métal qui déborde, puis un dernier « clonk ». */
function avalanche() {
  const b = buf(2.4);
  const r = rng(93701);
  for (let k = 0; k < 34; k++) {
    const t0 = 1.9 * Math.pow(r(), 0.8);
    const v = 0.25 + 0.5 * r();
    if (r() < 0.45) ajouter(b, cloche(260 + 500 * r(), 0.5, [[1, 1, 0.5], [1.7, 0.5, 0.35], [2.6, 0.3, 0.25]], 0.12, { frappe: 0.4, brillance: 5000 }), t0, 0.22 * v);
    ajouter(b, coup(0.12, 260 + 200 * r(), 90, 0.01, 0.03, 0.5 * v), t0);
    ajouter(b, eclat(0.05, 93710 + k, 700 + 900 * r(), 0.8, 0.012), t0, 0.4 * v);
  }
  ajouter(b, bande(2.0, 93791, () => 400, 0.5, (t) => att(t, 0.1) * expo(t, 0.7) * 0.25), 0);
  ajouter(b, coup(0.3, 180, 60, 0.02, 0.1, 0.8), 2.0);
  return fondu(piece(b, 0.16, 0.5, 0.3), 0.002, 0.15);
}

// ------------------------------------------------------------------ LES GAGS
/** Pieds qui fument : pschitt (vapeur). */
function pschitt() {
  const d = 0.9;
  const b = bande(d, 93801, (t) => 5200 - 1500 * (t / d), 1.2, (t) => att(t, 0.01) * expo(t, 0.35) * 0.4);
  ajouter(b, bande(d, 93803, () => 2400, 0.8, (t) => att(t, 0.01) * expo(t, 0.25) * 0.12), 0);
  return fondu(piece(b, 0.06), 0.002, 0.15);
}
/** Chronomètre (tic-tac sec, 3 s). */
function tictac() {
  const b = buf(3.0);
  for (let k = 0; k < 6; k++) {
    const f = k % 2 ? 2100 : 2600;
    ajouter(b, eclat(0.03, 93901 + (k % 2), f, 2.0, 0.005), k * 0.5, 0.6);
    ajouter(b, coup(0.03, f * 0.6, f * 0.5, 0.005, 0.006, 0.3), k * 0.5);
  }
  return fondu(piece(b, 0.08), 0.0005, 0.05);
}
/** Les genoux en MORSE : bip-bip-biiip (tremblement électronique). */
function morse() {
  const b = buf(1.6);
  const motif: Array<[number, number]> = [[0, 0.07], [0.12, 0.07], [0.24, 0.22], [0.52, 0.07], [0.64, 0.22], [0.92, 0.22], [1.2, 0.07]];
  for (const [t0, d] of motif) ajouter(b, osc(d, () => 1250, (t) => att(t, 0.004) * lisse((d - t) / 0.01) * 0.28, (ph) => sat(Math.sin(ph) + 0.3 * carre(ph), 1.4)), t0);
  return fondu(piece(b, 0.08), 0.001, 0.05);
}
/** MUSIQUE DE MANÈGE ORIGINALE : orgue de foire (mélodie inventée à 3 temps, oom-pa-pa), ~3,4 s ; on la coupe net au « stop ». */
function manege() {
  const b = buf(3.6);
  const orgue = (m: number, d: number, vol: number) =>
    osc(d, (t) => mf(m) * (1 + 0.006 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.01) * lisse((d - t) / 0.03) * vol, (ph) => Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph) + 0.2 * carre(ph) * 0.3);
  const q = 0.19;
  const mel: Array<[number, number]> = [[76, 1], [79, 1], [84, 1], [83, 2], [79, 1], [81, 1], [79, 1], [76, 1], [77, 2], [74, 1], [76, 1], [77, 1], [79, 1], [81, 2], [79, 1]];
  let t = 0;
  for (const [m, d] of mel) {
    ajouter(b, orgue(m, d * q * 0.92, 0.16), t);
    t += d * q;
  }
  const basse = [48, 55, 50, 55, 48, 55];
  for (let k = 0; k < 6; k++) {
    const t0 = k * 3 * q;
    ajouter(b, orgue(basse[k], q * 0.8, 0.2), t0);
    for (const j of [1, 2]) for (const m of k % 2 ? [62, 65, 71] : [60, 64, 67]) ajouter(b, orgue(m, q * 0.5, 0.05), t0 + j * q);
  }
  return fondu(piece(b, 0.12, 0.5, 0.2), 0.005, 0.02);
}
/** Cloche de ring (DING DING DING). */
function ring() {
  const b = buf(1.6);
  for (const t0 of [0, 0.22, 0.44]) ajouter(b, cloche(mf(84), 1.0, [[1, 1, 1], [2.32, 0.5, 0.5], [3.7, 0.3, 0.3], [5.1, 0.15, 0.2]], 0.45, { frappe: 0.25, brillance: 7000 }), t0, 0.42);
  return fondu(piece(b, 0.2, 0.55, 0.3), 0.0005, 0.2);
}
/** Whoosh (projection, ruée). */
function whoosh() {
  const b = bande(0.42, 94001, (t) => 600 + 3000 * Math.sin(Math.PI * (t / 0.42)), 1.3, (t) => Math.sin(Math.PI * (t / 0.42)) ** 2 * 0.8);
  ajouter(b, osc(0.3, (t) => 900 + 1800 * (t / 0.3), (t) => Math.sin(Math.PI * (t / 0.3)) ** 2 * 0.06), 0.06);
  return fondu(piece(b, 0.06), 0.004, 0.05);
}
/** Chute sur les fesses : BOUM sourd + petit rebond. */
function chute() {
  const b = buf(0.8);
  ajouter(b, coup(0.4, 130, 45, 0.03, 0.12, 1.0), 0);
  ajouter(b, eclat(0.06, 94101, 380, 0.7, 0.025), 0, 0.8);
  ajouter(b, coup(0.2, 110, 50, 0.02, 0.05, 0.4), 0.16);
  return fondu(piece(b, 0.12, 0.5, 0.2), 0.0005, 0.08);
}
/** Boing (ressort : les genoux qui lâchent, le saut). */
function boing() {
  const b = osc(0.6, (t) => 200 + 300 * Math.abs(Math.sin(TAU * 10 * t)) * expo(t, 0.3) + 60 * t, (t) => att(t, 0.003) * expo(t, 0.2) * 0.55, (ph) => sat(Math.sin(ph) + 0.25 * Math.sin(2 * ph), 1.5));
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Coussin qui se tasse : pfffff de bonheur (l'inspectrice s'assoit). */
function coussin() {
  const d = 1.3;
  const b = bande(d, 94201, (t) => 900 - 500 * (t / d), 0.9, (t) => att(t, 0.04) * lisse((d - t) / 0.4) * 0.45);
  ajouter(b, osc(d, (t) => 140 - 40 * (t / d), (t) => att(t, 0.05) * lisse((d - t) / 0.4) * 0.12 * (0.6 + 0.4 * Math.sin(TAU * 18 * t)), (ph) => sat(dent(ph), 1.5)), 0);
  return fondu(piece(b, 0.1), 0.004, 0.2);
}
/** Tuut de dépit (petit klaxon à poire, deux notes qui descendent). */
function tuut() {
  const b = buf(0.9);
  const forme = (ph: number) => sat(carre(ph) * 0.6 + dent(ph) * 0.4, 1.3);
  ajouter(b, osc(0.22, () => 392, (t) => att(t, 0.01) * lisse((0.22 - t) / 0.04) * 0.3, forme), 0);
  ajouter(b, osc(0.45, (t) => 311 * (1 - 0.06 * (t / 0.45)), (t) => att(t, 0.01) * lisse((0.45 - t) / 0.1) * 0.3, forme), 0.26);
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Petite FANFARE ORIGINALE (cuivres) : ta-ta-TAAA (la première chaise de la ville est posée). */
function fanfare() {
  const b = buf(1.8);
  const cuivre = (m: number, d: number, vol: number) =>
    osc(d, (t) => mf(m) * (1 + 0.004 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3)), (t) => att(t, 0.025) * lisse((d - t) / 0.06) * vol, (ph) => sat(dent(ph) * 0.7 + Math.sin(ph) * 0.5, 1.6));
  for (const [ms, t0, d] of [[[65, 69], 0, 0.12], [[65, 69], 0.15, 0.12], [[69, 72, 77], 0.3, 0.9]] as Array<[number[], number, number]>) for (const m of ms) ajouter(b, cuivre(m, d, 0.14), t0);
  ajouter(b, coup(0.5, 120, 55, 0.03, 0.18, 0.6), 0.3);
  ajouter(b, bande(0.9, 94301, () => 6500, 1.3, (t) => att(t, 0.002) * expo(t, 0.3) * 0.16), 0.3);
  return fondu(piece(b, 0.25, 0.6, 0.3), 0.002, 0.2);
}
/** Aboiement (« ouaf ! »). */
function ouaf() {
  const b = buf(0.4);
  ajouter(b, chant((t) => 480 - 250 * Math.min(1, t / 0.14), 0.17, "oh", { amp: (t) => att(t, 0.008) * lisse((0.17 - t) / 0.06) * 0.9, souffle: 0.4 }), 0);
  ajouter(b, eclat(0.03, 94401, 1200, 0.9, 0.01), 0, 0.4);
  return fondu(piece(b, 0.1), 0.001, 0.05);
}
/** Mouette (« kiaaa-kia »). */
function mouette() {
  const b = buf(0.9);
  const forme = (ph: number) => sat(Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * dent(ph), 1.6);
  ajouter(b, osc(0.4, (t) => 1550 + 650 * Math.sin(Math.PI * Math.min(1, t / 0.4)) - 400 * t, (t) => att(t, 0.02) * lisse((0.4 - t) / 0.12) * 0.32 * (0.8 + 0.2 * Math.sin(TAU * 36 * t)), forme), 0);
  ajouter(b, osc(0.14, (t) => 1950 - 900 * (t / 0.14), (t) => att(t, 0.01) * lisse((0.14 - t) / 0.05) * 0.26, forme), 0.48);
  return fondu(piece(b, 0.14), 0.002, 0.08);
}
function pas(v: number) {
  const b = coup(0.08, 170 + 30 * v, 85, 0.01, 0.02, 0.6);
  ajouter(b, eclat(0.04, 94501 + v, 1300 + 400 * v, 1.0, 0.01), 0, 0.5);
  return fondu(piece(b, 0.05), 0.001, 0.04);
}

// ------------------------------------------------------------------ Ambiances (boucles)
/** La plage (6 s) : ressac (deux vagues), mouettes lointaines, tintement de tasses en terrasse. */
function ambiancePlage() {
  const dur = 6.0;
  const b = bande(dur, 94601, (t) => 500 + 300 * Math.sin((TAU * t) / 3), 0.5, (t) => 0.1 + 0.16 * Math.sin((Math.PI * t) / 3) ** 2);
  ajouter(b, murmure(dur, 94611, 8), 0, 0.05);
  const r = rng(94603);
  for (const t0 of [1.2, 4.3]) {
    const f0 = 1700 + 300 * r();
    ajouter(b, osc(0.3, (t) => f0 + 500 * Math.sin(Math.PI * (t / 0.3)), (t) => att(t, 0.02) * lisse((0.3 - t) / 0.1) * 0.05, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph)), t0);
  }
  for (const t0 of [2.1, 2.25, 5.0]) ajouter(b, cloche(mf(100), 0.3, CLOCHETTE, 0.06, { frappe: 0.1, brillance: 8000 }), t0, 0.04);
  return enBoucle(b, 0.4);
}
/** La préfecture (6 s) : bourdonnement des néons, écho de salle, horloge lointaine. */
function ambiancePrefecture() {
  const dur = 6.0;
  const b = osc(dur, () => 100, () => 0.04, (ph) => Math.sin(ph) + 0.4 * Math.sin(3 * ph));
  ajouter(b, bande(dur, 94701, () => 700, 0.5, () => 0.1), 0);
  ajouter(b, murmure(dur, 94711, 6), 0, 0.04);
  for (let k = 0; k < 6; k++) ajouter(b, eclat(0.02, 94720 + (k % 2), k % 2 ? 1800 : 2200, 2.0, 0.004), k + 0.25, 0.05);
  return enBoucle(b, 0.3);
}

export const SONS_ASSISE = [
  "kachonk",
  "sifflet",
  "carte",
  "contravention",
  "roulement",
  "sting",
  "raclement",
  "grincement",
  "tabouret-grince",
  "jete",
  "avalanche",
  "pschitt",
  "tictac",
  "morse",
  "manege",
  "ring",
  "whoosh",
  "chute",
  "boing",
  "coussin",
  "tuut",
  "fanfare",
  "ouaf",
  "mouette",
  "pas-a",
  "pas-b",
  "ambiance-plage",
  "ambiance-prefecture",
] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/assise/x.wav » (sans toucher au manifeste). */
export function genererAssise(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("kachonk", kachonk());
  w("sifflet", sifflet());
  w("carte", carte());
  w("contravention", contravention());
  w("roulement", roulement());
  w("sting", sting());
  w("raclement", raclement());
  w("grincement", grincement());
  w("tabouret-grince", tabouretGrince());
  w("jete", jete());
  w("avalanche", avalanche());
  w("pschitt", pschitt());
  w("tictac", tictac());
  w("morse", morse());
  w("manege", manege());
  w("ring", ring());
  w("whoosh", whoosh());
  w("chute", chute());
  w("boing", boing());
  w("coussin", coussin());
  w("tuut", tuut());
  w("fanfare", fanfare());
  w("ouaf", ouaf());
  w("mouette", mouette());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("ambiance-plage", ambiancePlage());
  w("ambiance-prefecture", ambiancePrefecture());
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/assise/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
