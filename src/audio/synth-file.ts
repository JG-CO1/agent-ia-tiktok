/**
 * Bruitages du sketch « Le dernier de la file » : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix enregistrée,
 * aucune mélodie existante).
 *  - LA SIGNATURE : « ding-dore » (clochette dorée + scintillement) à CHAQUE ticket doré, toujours le même ;
 *  - la file : carillon de porte de boulangerie, distributeur de tickets (crrr), « ding-dong » du numéro suivant, bip-bop de l'écran
 *    d'hôpital, pas pressés, whoosh des doublés, tampon officiel (BAM) ;
 *  - les gags : aboiement, cri de mouette, gazouillis et rire du bébé, plop de la tétine, roucoulements, battements d'ailes (la nuée),
 *    ronflement de l'escargot, casserole (BONG métallique), boing (trépigne, casserole qui saute), cloches de noce, MARCHE NUPTIALE
 *    ORIGINALE (petit orgue, six mesures inventées), roulement de tambour, FANFARE ORIGINALE (cuivres), sirène comique (sifflet à
 *    coulisse), TROMBONE TRISTE ORIGINAL (mi, ré, do dièse, puis do long en vibrato), sting final comique ;
 *  - ambiances (boucles) : la rue (rumeur, oiseaux), la salle d'attente (néons, bips lointains), le hall (murmure de foule).
 * Générés par `npx tsx scripts/gen-sfx-file.ts` dans video/public/sfx/file/ (crête ≈ −3 dBFS). Le manifeste des durées n'est PAS
 * réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, mf, murmure, nappe, reverbe, rng, sat } from "./synth-numbers";

/** Réverbération courte. */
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

// ------------------------------------------------------------------ LA SIGNATURE
/** DING doré : clochette brillante (deux partiels), puis scintillement (pluie de petites notes aiguës). */
function dingDore() {
  const b = buf(1.5);
  ajouter(b, cloche(mf(91), 1.2, [[1, 1, 1], [2.76, 0.4, 0.45], [5.4, 0.18, 0.25]], 0.4, { frappe: 0.2, brillance: 8000 }), 0, 0.55);
  ajouter(b, cloche(mf(98), 0.9, CLOCHETTE, 0.3, { frappe: 0.1, brillance: 8000 }), 0.02, 0.22);
  const r = rng(91001);
  const notes = [100, 103, 105, 107, 110, 112];
  for (let k = 0; k < 10; k++) {
    const m = notes[Math.floor(r() * notes.length)];
    ajouter(b, osc(0.18, () => mf(m), (t) => att(t, 0.002) * expo(t, 0.05) * 0.12 * (1 - k / 12)), 0.12 + k * 0.055 + 0.02 * r());
  }
  return fondu(piece(b, 0.22, 0.55, 0.3), 0.0005, 0.2);
}

// ------------------------------------------------------------------ LA FILE
/** Carillon de porte (trois clochettes qui se balancent). */
function carillon() {
  const b = buf(1.6);
  [[86, 0], [83, 0.09], [79, 0.17], [86, 0.3], [83, 0.42]].forEach(([m, t0], i) => ajouter(b, cloche(mf(m), 1.1, CLOCHETTE, 0.35, { frappe: 0.12, brillance: 7000 }), t0, 0.32 * (1 - i * 0.12)));
  return fondu(piece(b, 0.12), 0.0005, 0.15);
}
/** Distributeur de tickets : crrr (dents d'entraînement) + petit déchirement final. */
function distributeur(dur: number, seed: number) {
  const b = buf(dur);
  const r = rng(seed);
  for (let t0 = 0; t0 < dur - 0.12; t0 += 0.016 + 0.004 * r()) ajouter(b, eclat(0.012, seed + Math.floor(t0 * 700), 2600 + 900 * r(), 1.6, 0.0022), t0, 0.4 * (0.7 + 0.3 * r()));
  ajouter(b, osc(dur - 0.1, (t) => 140 + 10 * Math.sin(TAU * 11 * t), (t) => att(t, 0.02) * lisse((dur - 0.1 - t) / 0.04) * 0.14, (ph) => sat(dent(ph), 1.8)), 0);
  ajouter(b, bande(0.08, seed + 3, () => 3800, 1.0, (t) => att(t, 0.002) * expo(t, 0.02)), dur - 0.1, 0.7);
  return fondu(piece(b, 0.05), 0.002, 0.03);
}
/** « Numéro suivant » : ding-dong de salle d'attente (deux notes). */
function dingDong() {
  const b = buf(1.6);
  ajouter(b, cloche(mf(81), 1.2, [[1, 1, 1], [2.0, 0.3, 0.5], [3.0, 0.1, 0.3]], 0.5, { frappe: 0.08, brillance: 5000 }), 0, 0.5);
  ajouter(b, cloche(mf(77), 1.2, [[1, 1, 1], [2.0, 0.3, 0.5], [3.0, 0.1, 0.3]], 0.6, { frappe: 0.08, brillance: 5000 }), 0.32, 0.5);
  return fondu(piece(b, 0.18), 0.0005, 0.2);
}
/** Écran d'hôpital : bip-bop électronique. */
function bipBop() {
  const b = buf(0.5);
  const bip = (d: number, f: number) => osc(d, () => f, (t) => att(t, 0.004) * lisse((d - t) / 0.01) * 0.3, (ph) => sat(carre(ph) * 0.5 + Math.sin(ph) * 0.5, 1.3));
  ajouter(b, bip(0.1, 1568), 0);
  ajouter(b, bip(0.14, 1046), 0.13);
  return fondu(piece(b, 0.08), 0.001, 0.05);
}
function pas(v: number) {
  const b = coup(0.08, 170 + 30 * v, 85, 0.01, 0.02, 0.6);
  ajouter(b, eclat(0.04, 91201 + v, 1300 + 400 * v, 1.0, 0.01), 0, 0.5);
  return fondu(piece(b, 0.05), 0.001, 0.04);
}
/** Whoosh du doublé : souffle rapide + petit sifflet qui monte. */
function whoosh() {
  const b = bande(0.42, 91301, (t) => 600 + 3000 * Math.sin(Math.PI * (t / 0.42)), 1.3, (t) => Math.sin(Math.PI * (t / 0.42)) ** 2 * 0.8);
  ajouter(b, osc(0.3, (t) => 900 + 1800 * (t / 0.3), (t) => Math.sin(Math.PI * (t / 0.3)) ** 2 * 0.06), 0.06);
  return fondu(piece(b, 0.06), 0.004, 0.05);
}
/** Tampon officiel : BAM (bois + encre). */
function tampon() {
  const b = buf(0.6);
  ajouter(b, coup(0.25, 180, 70, 0.015, 0.06, 1.0), 0);
  ajouter(b, eclat(0.04, 91401, 1400, 0.8, 0.01), 0, 0.9);
  ajouter(b, coup(0.12, 600, 300, 0.008, 0.02, 0.4), 0.003);
  return fondu(piece(b, 0.12, 0.45, 0.2), 0.0005, 0.06);
}

// ------------------------------------------------------------------ LES GAGS
/** Aboiement (« ouaf ouaf ! », voyelle à formants). */
function ouaf() {
  const b = buf(0.6);
  for (const [t0, v] of [[0, 1], [0.24, 0.85]] as Array<[number, number]>) {
    ajouter(b, chant((t) => 460 - 240 * Math.min(1, t / 0.14), 0.17, "oh", { amp: (t) => att(t, 0.008) * lisse((0.17 - t) / 0.06) * 0.9 * v, souffle: 0.4 }), t0);
    ajouter(b, eclat(0.03, 91501 + Math.round(t0 * 10), 1200, 0.9, 0.01), t0, 0.4 * v);
  }
  return fondu(piece(b, 0.1), 0.001, 0.05);
}
/** Cri de mouette : « kiaaa-kia-kia » (glissés aigus, rauques). */
function mouette() {
  const b = buf(1.0);
  const forme = (ph: number) => sat(Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * dent(ph), 1.6);
  ajouter(b, osc(0.42, (t) => 1500 + 700 * Math.sin(Math.PI * Math.min(1, t / 0.42)) - 400 * t, (t) => att(t, 0.02) * lisse((0.42 - t) / 0.12) * 0.32 * (0.8 + 0.2 * Math.sin(TAU * 38 * t)), forme), 0);
  for (const t0 of [0.48, 0.66]) ajouter(b, osc(0.14, (t) => 1900 - 900 * (t / 0.14), (t) => att(t, 0.01) * lisse((0.14 - t) / 0.05) * 0.26, forme), t0);
  return fondu(piece(b, 0.14), 0.002, 0.08);
}
/** Gazouillis du bébé (« ah-gou ! ») ou son rire (« ha-ha-ha » aigu). */
function bebe(rire: boolean) {
  const b = buf(rire ? 1.0 : 0.8);
  const r = rng(rire ? 91611 : 91601);
  const n = rire ? 5 : 3;
  for (let k = 0; k < n; k++) {
    const d = rire ? 0.11 : 0.2;
    const f0 = (rire ? 620 : 520) + 120 * r();
    ajouter(b, chant((t) => f0 * (1 + (rire ? -0.15 : 0.25) * (t / d)), d, k % 2 ? "ii" : "ah", { amp: (t) => att(t, 0.012) * lisse((d - t) / 0.04) * 0.6, souffle: rire ? 0.35 : 0.15, vib: 0.01 }), k * (rire ? 0.16 : 0.24));
  }
  return fondu(piece(b, 0.12), 0.002, 0.08);
}
/** Plop de la tétine qui saute. */
function plop() {
  const b = osc(0.18, (t) => 300 + 900 * Math.min(1, t / 0.05), (t) => att(t, 0.002) * expo(t, 0.04) * 0.7);
  return fondu(piece(b, 0.06), 0.0005, 0.04);
}
/** Roucoulements (Monsieur Pigeon) : « rrou-rrou-rrouou ». */
function roucoule() {
  const b = buf(1.3);
  [0, 0.34, 0.62].forEach((t0, k) => {
    const d = k === 2 ? 0.55 : 0.28;
    ajouter(b, osc(d, (t) => (330 - 30 * k) * (1 + 0.12 * Math.sin(Math.PI * t / d)), (t) => att(t, 0.03) * lisse((d - t) / 0.08) * (0.65 + 0.35 * Math.sin(TAU * 24 * t)) * 0.4, (ph) => Math.sin(ph) + 0.35 * Math.sin(2 * ph)), t0);
  });
  return fondu(piece(b, 0.12), 0.003, 0.1);
}
/** La nuée : battements d'ailes en rafale (quarante cousins). */
function ailes() {
  const b = buf(1.9);
  const r = rng(91701);
  for (let k = 0; k < 12; k++) {
    const t0 = 0.02 + 0.05 * k * r();
    for (let j = 0, t = t0; t < 1.6; j++, t += 0.065 + 0.02 * r()) {
      const v = 0.28 * (t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 1.5);
      ajouter(b, bande(0.06, 91710 + ((k * 13 + j) % 80), () => 800 + 900 * r(), 0.8, (u) => att(u, 0.004) * expo(u, 0.02)), t, v);
    }
  }
  return fondu(piece(b, 0.12), 0.002, 0.15);
}
/** Ronflement de l'escargot : inspiration rauque, sifflement à l'expiration (deux cycles). */
function ronflement() {
  const b = buf(2.6);
  for (const t0 of [0, 1.3]) {
    ajouter(b, bande(0.7, 91801 + t0 * 10, () => 220, 0.5, (t) => Math.sin(Math.PI * (t / 0.7)) * 0.4), t0);
    ajouter(b, osc(0.7, () => 70, (t) => Math.sin(Math.PI * (t / 0.7)) * (0.5 + 0.5 * Math.sin(TAU * 28 * t)) * 0.3, (ph) => sat(dent(ph), 2)), t0);
    ajouter(b, osc(0.45, (t) => 1400 - 500 * (t / 0.45), (t) => Math.sin(Math.PI * (t / 0.45)) * 0.06), t0 + 0.78);
  }
  return fondu(piece(b, 0.08), 0.01, 0.1);
}
/** La casserole : BONG métallique (partiels inharmoniques), rebond. */
function casserole() {
  const b = buf(1.5);
  for (const [t0, v] of [[0, 1], [0.2, 0.45]] as Array<[number, number]>) {
    ajouter(b, cloche(520, 1.3, [[1, 1, 0.8], [1.58, 0.6, 0.5], [2.31, 0.45, 0.35], [3.9, 0.25, 0.2], [5.2, 0.12, 0.12]], 0.35, { frappe: 0.3, brillance: 6000 }), t0, 0.6 * v);
    ajouter(b, coup(0.12, 900, 300, 0.006, 0.02, 0.5 * v), t0);
  }
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.0005, 0.15);
}
/** Boing (ressort). */
function boing() {
  const b = osc(0.6, (t) => 200 + 300 * Math.abs(Math.sin(TAU * 10 * t)) * expo(t, 0.3) + 60 * t, (t) => att(t, 0.003) * expo(t, 0.2) * 0.55, (ph) => sat(Math.sin(ph) + 0.25 * Math.sin(2 * ph), 1.5));
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Cloches de noce (volée joyeuse de quatre cloches). */
function clochesNoce() {
  const b = buf(2.6);
  const ms = [72, 76, 79, 84];
  for (let k = 0; k < 10; k++) {
    const m = ms[[0, 2, 1, 3, 2, 0, 3, 1, 2, 3][k]];
    ajouter(b, cloche(mf(m), 1.6, [[0.5, 0.4, 1.2], [1, 1, 1], [1.2, 0.35, 0.6], [2, 0.4, 0.5], [3, 0.15, 0.3]], 0.6, { frappe: 0.15, brillance: 5000 }), k * 0.19, 0.3);
  }
  return fondu(piece(b, 0.25, 0.6, 0.4), 0.001, 0.3);
}
/** MARCHE NUPTIALE ORIGINALE : petit orgue, mélodie inventée (sol do do do… / ré mi ré do), basse, accords. */
function marcheNuptiale() {
  const b = buf(3.6);
  const orgue = (m: number, d: number, vol: number) =>
    osc(d, () => mf(m), (t) => att(t, 0.02) * lisse((d - t) / 0.05) * vol, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph) + 0.15 * Math.sin(4 * ph));
  const q = 0.27;
  const mel: Array<[number, number]> = [[67, 1], [72, 1.5], [72, 0.5], [72, 2], [74, 1], [76, 1.5], [74, 0.5], [72, 2], [76, 1], [79, 3]];
  let t = 0;
  for (const [m, d] of mel) {
    ajouter(b, orgue(m, d * q * 0.95, 0.22), t);
    t += d * q;
  }
  for (const [m, t0, d] of [[48, 0, 6], [53, 6, 4], [55, 10, 4]] as Array<[number, number, number]>) ajouter(b, orgue(m, d * q, 0.16), t0 * q);
  for (const [ms, t0, d] of [[[60, 64, 67], 1, 5], [[60, 65, 69], 6, 4], [[59, 62, 67], 10, 4]] as Array<[number[], number, number]>) for (const m of ms) ajouter(b, orgue(m, d * q, 0.07), t0 * q);
  return fondu(piece(b, 0.3, 0.7, 0.5), 0.01, 0.3);
}
/** Roulement de tambour (caisse claire qui s'accélère) + coup final. */
function roulement() {
  const b = buf(1.8);
  let t0 = 0;
  let k = 0;
  while (t0 < 1.45) {
    const v = 0.25 + 0.55 * (t0 / 1.45);
    const c = coup(0.12, 260, 190, 0.02, 0.04, 0.35 * v);
    ajouter(c, bande(0.12, 91901 + (k % 30), () => 3300, 0.8, (t) => att(t, 0.001) * expo(t, 0.04)), 0, 0.6 * v);
    ajouter(b, c, t0);
    t0 += 0.07 - 0.03 * (t0 / 1.45);
    k++;
  }
  ajouter(b, coup(0.35, 140, 50, 0.03, 0.12, 0.9), 1.5);
  ajouter(b, bande(0.3, 91931, () => 3000, 0.8, (t) => att(t, 0.001) * expo(t, 0.08)), 1.5, 0.7);
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.002, 0.1);
}
/** FANFARE ORIGINALE (cuivres) : ta-ta-taaa, ta-ta-TAAAA (accord majeur), timbale. */
function fanfare() {
  const b = buf(2.4);
  const cuivre = (m: number, d: number, vol: number) =>
    osc(d, (t) => mf(m) * (1 + 0.004 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3)), (t) => att(t, 0.025) * lisse((d - t) / 0.06) * vol * (0.85 + 0.15 * Math.min(1, t / 0.1)), (ph) => sat(dent(ph) * 0.7 + Math.sin(ph) * 0.5, 1.6));
  const voix: Array<[number[], number, number]> = [
    [[67, 72], 0, 0.13],
    [[67, 72], 0.16, 0.13],
    [[72, 76], 0.32, 0.4],
    [[67, 72], 0.8, 0.13],
    [[71, 74], 0.96, 0.13],
    [[72, 76, 79, 84], 1.12, 1.0],
  ];
  for (const [ms, t0, d] of voix) for (const m of ms) ajouter(b, cuivre(m, d, 0.13), t0);
  for (const t0 of [0.32, 1.12]) ajouter(b, coup(0.5, 120, 55, 0.03, 0.18, 0.7), t0);
  ajouter(b, bande(1.1, 91951, (t) => 6500 - 1500 * Math.min(1, t), 1.3, (t) => att(t, 0.002) * expo(t, 0.4) * 0.2), 1.12);
  return fondu(piece(b, 0.25, 0.6, 0.35), 0.002, 0.25);
}
/** Sirène comique (sifflet à coulisse qui monte et descend, deux fois). */
function sirene() {
  const d = 1.8;
  const b = osc(d, (t) => 900 + 700 * Math.sin(TAU * 1.1 * t - Math.PI / 2) + 700, (t) => att(t, 0.04) * lisse((d - t) / 0.15) * 0.3, (ph) => Math.sin(ph) + 0.08 * Math.sin(2 * ph));
  ajouter(b, bande(d, 92001, (t) => 1600 + 700 * Math.sin(TAU * 1.1 * t - Math.PI / 2), 2.0, (t) => att(t, 0.04) * lisse((d - t) / 0.15) * 0.12), 0);
  return fondu(piece(b, 0.1), 0.004, 0.1);
}
/** TROMBONE TRISTE (original) : mi, ré, do dièse, puis do long en vibrato qui s'affaisse. */
function trombone() {
  const b = buf(2.7);
  const forme = (ph: number) => sat(dent(ph) * 0.8 + Math.sin(ph) * 0.4, 1.8);
  const notes: Array<[number, number, number]> = [
    [0.0, 52, 0.34],
    [0.4, 50, 0.34],
    [0.8, 49, 0.34],
  ];
  for (const [t0, m, d] of notes) ajouter(b, osc(d, (t) => mf(m) * (1 - 0.025 * Math.min(1, t / d)), (t) => att(t, 0.04) * lisse((d - t) / 0.08) * 0.45, forme), t0);
  const dl = 1.4;
  ajouter(b, osc(dl, (t) => mf(48) * (1 + 0.04 * Math.sin(TAU * 6 * t) * Math.min(1, t / 0.3)) * Math.pow(2, -0.2 * lisse((t - 0.9) / 0.5)), (t) => att(t, 0.05) * lisse((dl - t) / 0.3) * 0.5, forme), 1.2);
  return fondu(piece(b, 0.16, 0.5, 0.3), 0.002, 0.2);
}
/** Sting final comique : « ta-da-DOUM » (trois coups qui montent, cymbale). */
function sting() {
  const b = buf(1.8);
  const accord = (t0: number, ms: number[], d: number, vol: number) => {
    ajouter(b, nappe(ms.map(mf), d, { att: 0.008, rel: 0.2, coupe: 3200, voix: 3, detune: 6, vib: 0.002, vol, graine: 9 + Math.round(t0 * 10) }), t0);
    ajouter(b, coup(0.4, 150, 60, 0.03, 0.12, 0.8 * vol), t0);
  };
  accord(0, [60, 64, 67], 0.14, 0.5);
  accord(0.18, [62, 65, 69], 0.14, 0.55);
  accord(0.4, [64, 67, 72, 76], 0.9, 0.75);
  ajouter(b, bande(1.2, 92101, (t) => 7000 - 2000 * Math.min(1, t / 1.2), 1.3, (t) => att(t, 0.002) * expo(t, 0.35) * 0.22), 0.4);
  return fondu(piece(b, 0.25, 0.6, 0.3), 0.002, 0.2);
}
/** Pop de confettis (canon à confettis) + froissement. */
function pop() {
  const b = buf(0.9);
  ajouter(b, coup(0.12, 600, 150, 0.01, 0.025, 0.9), 0);
  ajouter(b, eclat(0.03, 92201, 2200, 0.8, 0.006), 0, 0.8);
  ajouter(b, bande(0.7, 92203, () => 5200, 1.4, (t) => att(t, 0.02) * expo(t, 0.25) * 0.25), 0.04);
  return fondu(piece(b, 0.1), 0.0005, 0.08);
}

// ------------------------------------------------------------------ Ambiances (boucles)
/** La rue (6 s) : rumeur douce, oiseaux, une sonnette de vélo lointaine. */
function ambianceRue() {
  const dur = 6.0;
  const b = bande(dur, 92301, (t) => 600 + 150 * Math.sin((TAU * t) / dur), 0.6, () => 0.22);
  const r = rng(92303);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + k * 0.62 + 0.2 * r();
    const f0 = 3000 + 1500 * r();
    ajouter(b, osc(0.12, (t) => f0 + 900 * Math.sin(TAU * 18 * t), (t) => att(t, 0.01) * lisse((0.12 - t) / 0.04) * 0.08), t0);
  }
  ajouter(b, cloche(mf(96), 0.5, CLOCHETTE, 0.12, { frappe: 0.1, brillance: 7000 }), 3.1, 0.05);
  ajouter(b, cloche(mf(96), 0.5, CLOCHETTE, 0.12, { frappe: 0.1, brillance: 7000 }), 3.22, 0.05);
  return enBoucle(b, 0.3);
}
/** La salle d'attente (6 s) : bourdonnement des néons, bips lointains, toux discrète. */
function ambianceHopital() {
  const dur = 6.0;
  const b = osc(dur, () => 100, () => 0.05, (ph) => Math.sin(ph) + 0.4 * Math.sin(3 * ph));
  ajouter(b, bande(dur, 92311, () => 900, 0.5, () => 0.12), 0);
  for (const t0 of [0.8, 3.8]) ajouter(b, osc(0.08, () => 2093, (t) => att(t, 0.003) * lisse((0.08 - t) / 0.01) * 0.05), t0);
  return enBoucle(b, 0.3);
}
/** Le hall (6 s) : murmure de foule réverbéré. */
function ambianceHall() {
  // murmure() est déjà une boucle parfaite de 6 s
  return murmure(6, 92321, 14);
}

export const SONS_FILE = [
  "ding-dore",
  "carillon",
  "distributeur",
  "distributeur-long",
  "ding-dong",
  "bip-bop",
  "pas-a",
  "pas-b",
  "whoosh",
  "tampon",
  "ouaf",
  "mouette",
  "bebe",
  "bebe-rire",
  "plop",
  "roucoule",
  "ailes",
  "ronflement",
  "casserole",
  "boing",
  "cloches-noce",
  "marche-nuptiale",
  "roulement",
  "fanfare",
  "sirene",
  "trombone",
  "sting",
  "pop",
  "ambiance-rue",
  "ambiance-hopital",
  "ambiance-hall",
] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/file/x.wav » (sans toucher au manifeste). */
export function genererFile(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("ding-dore", dingDore());
  w("carillon", carillon());
  w("distributeur", distributeur(0.6, 92401));
  w("distributeur-long", distributeur(1.2, 92421));
  w("ding-dong", dingDong());
  w("bip-bop", bipBop());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("whoosh", whoosh());
  w("tampon", tampon());
  w("ouaf", ouaf());
  w("mouette", mouette());
  w("bebe", bebe(false));
  w("bebe-rire", bebe(true));
  w("plop", plop());
  w("roucoule", roucoule());
  w("ailes", ailes());
  w("ronflement", ronflement());
  w("casserole", casserole());
  w("boing", boing());
  w("cloches-noce", clochesNoce());
  w("marche-nuptiale", marcheNuptiale());
  w("roulement", roulement());
  w("fanfare", fanfare());
  w("sirene", sirene());
  w("trombone", trombone());
  w("sting", sting());
  w("pop", pop());
  w("ambiance-rue", ambianceRue());
  w("ambiance-hopital", ambianceHopital());
  w("ambiance-hall", ambianceHall());
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/file/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
