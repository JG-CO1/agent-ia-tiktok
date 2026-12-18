/**
 * Bruitages du sketch « La police des poignées de main » : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix
 * enregistrée, aucune mélodie existante).
 *  - LE GAG RÉCURRENT « CLAC-BIP » (même fichier à chaque contrôle, posé à l'instant exact de la morsure, 0,33 s avant le mot « CLAC-BIP »
 *    de l'appareil) : claquement sec des mâchoires (0 s) puis bip d'erreur à deux tons (0,10 → 0,30 s) ;
 *  - l'appareil : cou télescopique qui se détend (court, long), imprimante thermique (ticket, ruban), roulement de tambour, « ding »
 *    CONFORME, accord-choc du retournement (MODE : POIGNÉE DE PIED) ;
 *  - les gags : sifflet de la brigade, réverbère (DOING), tête creuse (BONG), plouf, gifle au poisson, ressort du maire (BOING), whoosh,
 *    envol de pigeons, aboiement, contravention collée (SCHLAC), insigne qui brille, trombone triste (ORIGINAL : quatre notes qui
 *    tombent, la dernière en vibrato) ; foule « ooooh » ; pas ;
 *  - ambiances (boucles) : la place (rumeur, oiseaux), la fontaine (eau), les pigeons (roucoulements).
 * Générés par `npx tsx scripts/gen-sfx-poignees.ts` dans video/public/sfx/poignees/ (crête ≈ −3 dBFS). Le manifeste des durées n'est PAS
 * réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, mf, nappe, reverbe, rng, sat, sin } from "./synth-numbers";

/** Réverbération courte (place). */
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
function bip(dur: number, f: (t: number) => number, vol = 1) {
  return osc(dur, f, (t) => att(t, 0.004) * lisse((dur - t) / 0.01) * 0.3 * vol, (ph) => sat(carre(ph) * 0.6 + Math.sin(ph) * 0.4, 1.4));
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

// ------------------------------------------------------------------ L'APPAREIL
/** LE gag : CLAC (mâchoires en plastique dur qui claquent) + BIP d'erreur à deux tons (aigu puis grave). */
function clacBip() {
  const b = buf(0.62);
  // claquement : transitoire très court + choc creux + petit rebond des dents
  ajouter(b, eclat(0.02, 73001, 3800, 1.6, 0.003), 0, 1.0);
  ajouter(b, coup(0.09, 1300, 420, 0.006, 0.018, 0.9), 0);
  ajouter(b, eclat(0.015, 73003, 2400, 1.4, 0.003), 0.028, 0.55);
  ajouter(b, coup(0.06, 900, 500, 0.005, 0.012, 0.4), 0.03);
  // BIP-boup d'erreur
  ajouter(b, bip(0.1, () => 1975, 1.1), 0.1);
  ajouter(b, bip(0.11, () => 1318, 1.1), 0.205);
  return fondu(piece(b, 0.08, 0.35, 0.15), 0.0005, 0.05);
}
/** Le cou télescopique se détend (« zzzip » qui monte, petits crans). */
function extension(dur: number, seed: number) {
  const b = osc(dur, (t) => 260 + 900 * (t / dur), (t) => att(t, 0.01) * lisse((dur - t) / 0.03) * 0.16, (ph) => sat(dent(ph), 1.6));
  ajouter(b, bande(dur, seed, (t) => 1500 + 2500 * (t / dur), 1.4, (t) => att(t, 0.01) * lisse((dur - t) / 0.03) * 0.35), 0);
  const n = Math.round(dur / 0.045);
  for (let k = 0; k < n; k++) ajouter(b, eclat(0.012, seed + 10 + k, 3200, 1.6, 0.002), k * 0.045, 0.35);
  return fondu(piece(b, 0.06), 0.002, 0.03);
}
/** Imprimante thermique : crépitement serré de la tête + avance du papier. */
function imprimante(dur: number, seed: number, moteur = 1) {
  const b = buf(dur);
  const r = rng(seed);
  for (let t0 = 0; t0 < dur - 0.04; t0 += 0.011 + 0.004 * r()) ajouter(b, eclat(0.01, seed + Math.floor(t0 * 900), 4200 + 1200 * r(), 1.8, 0.0018), t0, 0.32 * (0.7 + 0.3 * r()));
  ajouter(b, osc(dur, (t) => 180 + 12 * Math.sin(TAU * 9 * t), (t) => att(t, 0.02) * lisse((dur - t) / 0.04) * 0.12 * moteur, (ph) => sat(dent(ph), 1.8)), 0);
  ajouter(b, eclat(0.03, seed + 5, 2600, 1.4, 0.006), dur - 0.05, 0.6);
  return fondu(piece(b, 0.05), 0.002, 0.03);
}
/** Roulement de tambour (caisse claire qui s'accélère), coup final. */
function roulement() {
  const b = buf(1.5);
  let t0 = 0;
  let k = 0;
  while (t0 < 1.15) {
    const v = 0.25 + 0.55 * (t0 / 1.15);
    const c = coup(0.12, 260, 190, 0.02, 0.04, 0.35 * v);
    ajouter(c, bande(0.12, 73101 + (k % 30), () => 3300, 0.8, (t) => att(t, 0.001) * expo(t, 0.04)), 0, 0.6 * v);
    ajouter(b, c, t0);
    t0 += 0.075 - 0.035 * (t0 / 1.15);
    k++;
  }
  ajouter(b, coup(0.35, 140, 50, 0.03, 0.12, 0.9), 1.2);
  ajouter(b, bande(0.3, 73131, () => 3000, 0.8, (t) => att(t, 0.001) * expo(t, 0.08)), 1.2, 0.7);
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.002, 0.1);
}
/** « Ding » CONFORME : clochette claire et heureuse (deux notes). */
function ding() {
  const b = buf(1.1);
  ajouter(b, cloche(mf(88), 1.0, [[1, 1, 1], [2.0, 0.35, 0.5], [3.0, 0.15, 0.3]], 0.3, { frappe: 0.15, brillance: 6000 }), 0, 0.5);
  ajouter(b, cloche(mf(93), 1.0, [[1, 1, 1], [2.0, 0.35, 0.5], [3.0, 0.15, 0.3]], 0.35, { frappe: 0.15, brillance: 6000 }), 0.11, 0.5);
  return fondu(piece(b, 0.12), 0.0005, 0.12);
}
/** STING du retournement : trois coups d'accord dissonant (dun… dun… DUUUN), timbale, cymbale. */
function sting() {
  const b = buf(2.2);
  const coupAccord = (t0: number, d: number, vol: number, ms: number[]) => {
    ajouter(b, nappe(ms.map(mf), d, { att: 0.01, rel: 0.25, coupe: 2600, voix: 3, detune: 8, vib: 0.002, vol, graine: 11 + Math.round(t0 * 10) }), t0);
    ajouter(b, coup(0.6, 110, 45, 0.04, 0.2, 0.9 * vol), t0);
  };
  coupAccord(0, 0.18, 0.6, [43, 50, 55]);
  coupAccord(0.3, 0.18, 0.7, [44, 51, 56]);
  coupAccord(0.62, 1.1, 0.9, [41, 47, 53, 56]);
  ajouter(b, bande(1.4, 73201, (t) => 6500 - 1500 * Math.min(1, t / 1.4), 1.3, (t) => att(t, 0.002) * expo(t, 0.45) * 0.25), 0.62);
  return fondu(piece(b, 0.3, 0.65, 0.35), 0.002, 0.25);
}

// ------------------------------------------------------------------ Les gags
/** Sifflet de la brigade (deux trilles). */
function sifflet() {
  const b = buf(0.9);
  for (const [t0, d] of [[0, 0.22], [0.3, 0.45]] as Array<[number, number]>) {
    ajouter(b, osc(d, (t) => 2900 + 160 * Math.sign(Math.sin(TAU * 38 * t)), (t) => att(t, 0.01) * lisse((d - t) / 0.03) * 0.32, (ph) => Math.sin(ph) + 0.15 * Math.sin(2 * ph)), t0);
    ajouter(b, bande(d, 73301 + Math.round(t0 * 10), () => 3000, 1.0, (t) => att(t, 0.01) * lisse((d - t) / 0.03) * 0.25), t0);
  }
  return fondu(piece(b, 0.12), 0.002, 0.05);
}
/** Le réverbère : DOIIING métallique qui vibre. */
function doing() {
  const b = buf(1.3);
  ajouter(b, cl(310, 1.25, [[1, 0.8, 0.5], [2.76, 0.45, 0.3], [5.4, 0.25, 0.15], [8.9, 0.1, 0.08]], 0.7), 0);
  ajouter(b, coup(0.12, 500, 200, 0.01, 0.03, 0.6), 0);
  for (let i = 0; i < b.length; i++) b[i] *= 1 + 0.35 * Math.sin(TAU * 7 * (i / SR));
  return fondu(piece(b, 0.12), 0.0005, 0.12);
}
/** La tête creuse : BONG… (noix de coco) — deux petits coups. */
function bong() {
  const b = buf(0.9);
  for (const [t0, v] of [[0, 1], [0.22, 0.75]] as Array<[number, number]>) {
    ajouter(b, coup(0.35, 420, 330, 0.01, 0.1, 0.8 * v), t0);
    ajouter(b, osc(0.4, () => 640, (t) => att(t, 0.001) * expo(t, 0.07) * 0.35 * v, (ph) => sat(Math.sin(ph), 1.3)), t0);
    ajouter(b, eclat(0.02, 73401 + Math.round(t0 * 100), 2000, 1.3, 0.004), t0, 0.5 * v);
  }
  return fondu(piece(b, 0.14, 0.5, 0.25), 0.0005, 0.1);
}
/** PLOUF dans la fontaine : chute (blop grave), gerbe, gouttes. */
function plouf() {
  const b = buf(1.6);
  ajouter(b, coup(0.35, 220, 70, 0.05, 0.12, 0.9), 0);
  ajouter(b, bande(1.0, 73501, (t) => 1600 - 900 * Math.min(1, t / 0.8), 0.7, (t) => att(t, 0.005) * expo(t, 0.25) * 0.9), 0);
  const r = rng(73503);
  for (let k = 0; k < 16; k++) ajouter(b, osc(0.06, (t) => (900 + 1400 * r()) * (1 + 3 * t), (t) => att(t, 0.002) * expo(t, 0.015) * 0.2), 0.25 + k * 0.06 + 0.05 * r());
  return fondu(piece(b, 0.12), 0.001, 0.1);
}
/** La GIFLE au poisson : SPLATCH mouillé. */
function gifle() {
  const b = buf(0.7);
  ajouter(b, eclat(0.08, 73601, 1500, 0.6, 0.025), 0, 1.0);
  ajouter(b, coup(0.15, 300, 120, 0.02, 0.04, 0.7), 0);
  ajouter(b, bande(0.4, 73603, () => 2600, 1.1, (t) => att(t, 0.003) * expo(t, 0.08) * 0.45), 0.01);
  const r = rng(73605);
  for (let k = 0; k < 8; k++) ajouter(b, osc(0.04, () => 1200 + 1500 * r(), (t) => att(t, 0.002) * expo(t, 0.01) * 0.15), 0.06 + k * 0.04);
  return fondu(piece(b, 0.08), 0.0005, 0.06);
}
/** Ressort du maire : BOIIING. */
function boing() {
  const b = osc(0.7, (t) => 180 + 260 * Math.abs(Math.sin(TAU * 9 * t)) * expo(t, 0.35) + 40 * t, (t) => att(t, 0.003) * expo(t, 0.22) * 0.55, (ph) => sat(Math.sin(ph) + 0.25 * Math.sin(2 * ph), 1.5));
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Whoosh (pivot du coude, képi qui s'envole). */
function whoosh() {
  const b = bande(0.5, 73701, (t) => 500 + 2600 * Math.sin(Math.PI * (t / 0.5)), 1.2, (t) => Math.sin(Math.PI * (t / 0.5)) ** 2 * 0.8);
  return fondu(piece(b, 0.06), 0.004, 0.05);
}
/** Envol de pigeons : battements d'ailes en rafale. */
function envol() {
  const b = buf(1.6);
  const r = rng(73801);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.02 + 0.06 * k * r();
    for (let j = 0, t = t0; t < 1.4; j++, t += 0.07 + 0.02 * r()) {
      const v = 0.3 * (1 - t / 1.5);
      ajouter(b, bande(0.06, 73810 + ((k * 13 + j) % 70), () => 900 + 800 * r(), 0.8, (u) => att(u, 0.004) * expo(u, 0.02)), t, v);
    }
  }
  return fondu(piece(b, 0.12), 0.002, 0.15);
}
/** Aboiement (« ouaf ! » synthétique, voyelle à formants). */
function ouaf() {
  const b = buf(0.6);
  for (const [t0, v] of [[0, 1], [0.24, 0.8]] as Array<[number, number]>) {
    ajouter(b, chant((t) => 420 - 220 * Math.min(1, t / 0.14), 0.18, "oh", { amp: (t) => att(t, 0.008) * lisse((0.18 - t) / 0.06) * 0.9 * v, souffle: 0.35 }), t0);
    ajouter(b, eclat(0.03, 73901 + Math.round(t0 * 10), 1200, 0.9, 0.01), t0, 0.4 * v);
  }
  return fondu(piece(b, 0.1), 0.001, 0.05);
}
/** La contravention collée sur le front : SCHLAC (papier adhésif). */
function colle() {
  const b = buf(0.45);
  ajouter(b, eclat(0.05, 74001, 1800, 0.7, 0.012), 0, 1.0);
  ajouter(b, coup(0.1, 260, 140, 0.01, 0.025, 0.6), 0);
  ajouter(b, bande(0.25, 74003, () => 4200, 1.4, (t) => att(t, 0.002) * expo(t, 0.05) * 0.35), 0.02);
  return fondu(piece(b, 0.08), 0.0005, 0.05);
}
/** L'insigne de la commandante : étincelle dorée (arpège de clochettes) + petit éclat de cuivres. */
function insigne() {
  const b = buf(1.6);
  [84, 88, 91, 96].forEach((m, i) => ajouter(b, cloche(mf(m), 0.8, [[1, 1, 1], [2.4, 0.3, 0.5], [3.9, 0.15, 0.3]], 0.25, { frappe: 0.15, brillance: 7000 }), i * 0.06, 0.32));
  for (const m of [72, 76, 79]) ajouter(b, osc(0.75, () => mf(m), (t) => att(t, 0.02) * lisse((0.75 - t) / 0.25) * 0.16, (ph) => sat(dent(ph), 1.4) * 0.7 + Math.sin(ph) * 0.3), 0.26);
  return fondu(piece(b, 0.22, 0.6, 0.3), 0.001, 0.2);
}
/** TROMBONE TRISTE (original) : quatre notes qui tombent (do, si bémol, la, puis fa long en vibrato, glissé vers le bas). */
function trombone() {
  const b = buf(2.6);
  const forme = (ph: number) => sat(dent(ph) * 0.8 + Math.sin(ph) * 0.4, 1.8);
  const notes: Array<[number, number, number]> = [
    [0.0, 55, 0.36],
    [0.42, 53, 0.36],
    [0.84, 52, 0.36],
  ];
  for (const [t0, m, d] of notes) ajouter(b, osc(d, (t) => mf(m) * (1 - 0.03 * Math.min(1, t / d)), (t) => att(t, 0.04) * lisse((d - t) / 0.08) * 0.45, forme), t0);
  const dl = 1.35;
  ajouter(b, osc(dl, (t) => mf(48) * (1 + 0.035 * Math.sin(TAU * 6.5 * t) * Math.min(1, t / 0.3)) * Math.pow(2, -0.25 * lisse((t - 0.9) / 0.45)), (t) => att(t, 0.05) * lisse((dl - t) / 0.3) * 0.5, forme), 1.26);
  return fondu(piece(b, 0.16, 0.5, 0.3), 0.002, 0.2);
}
/** La foule : « Ooooh ! » (petit chœur à formants, hauteurs mêlées). */
function fouleOh() {
  const b = buf(1.4);
  const r = rng(74101);
  for (let k = 0; k < 7; k++) {
    const m = 50 + Math.floor(r() * 14);
    ajouter(b, chant((t) => mf(m) * (1 + 0.12 * Math.sin(Math.PI * Math.min(1, t / 1.1)) - 0.08 * t), 1.15, "oh", { amp: (t) => att(t, 0.12) * lisse((1.15 - t) / 0.35) * 0.22, vib: 0.01, souffle: 0.2 }), 0.03 * k);
  }
  return fondu(piece(b, 0.2, 0.5, 0.25), 0.01, 0.2);
}
function pas(v: number) {
  const b = coup(0.09, 150 + 25 * v, 80, 0.012, 0.022, 0.6);
  ajouter(b, eclat(0.05, 74201 + v, 1100 + 300 * v, 1.0, 0.012), 0, 0.5);
  return fondu(piece(b, 0.05), 0.001, 0.04);
}

// ------------------------------------------------------------------ Ambiances (boucles)
/** La place (6 s) : rumeur douce, oiseaux. */
function ambiancePlace() {
  const dur = 6.0;
  const b = bande(dur, 74301, (t) => 600 + 150 * Math.sin((TAU * t) / dur), 0.6, () => 0.22);
  const r = rng(74303);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + k * 0.62 + 0.2 * r();
    const f0 = 3000 + 1500 * r();
    ajouter(b, osc(0.12, (t) => f0 + 900 * Math.sin(TAU * 18 * t), (t) => att(t, 0.01) * lisse((0.12 - t) / 0.04) * 0.08), t0);
  }
  return enBoucle(b, 0.3);
}
/** La fontaine (6 s) : clapotis continu. */
function ambianceFontaine() {
  const dur = 6.0;
  const b = bande(dur, 74311, (t) => 1800 + 400 * Math.sin(TAU * 0.7 * t), 0.5, () => 0.3);
  const r = rng(74313);
  for (let k = 0; k < 40; k++) ajouter(b, osc(0.05, (t) => (700 + 1300 * r()) * (1 + 2 * t), (t) => att(t, 0.002) * expo(t, 0.012) * 0.08), 0.1 + k * 0.14 + 0.05 * r());
  return enBoucle(b, 0.3);
}
/** Les pigeons (6 s) : roucoulements graves. */
function ambiancePigeons() {
  const dur = 6.0;
  const b = buf(dur);
  const r = rng(74321);
  for (let k = 0; k < 7; k++) {
    const t0 = 0.2 + k * 0.82 + 0.2 * r();
    const f = 300 + 80 * r();
    ajouter(b, osc(0.5, (t) => f * (1 + 0.15 * Math.sin(TAU * 2 * t)) * (1 - 0.15 * t), (t) => att(t, 0.04) * lisse((0.5 - t) / 0.15) * (0.6 + 0.4 * Math.sin(TAU * 14 * t)) * 0.18, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph)), t0);
  }
  return enBoucle(b, 0.3);
}

export const SONS_POIGNEES = [
  "clac-bip",
  "extension",
  "extension-longue",
  "imprimante-ticket",
  "imprimante-ruban",
  "roulement",
  "ding",
  "sting",
  "sifflet",
  "doing",
  "bong",
  "plouf",
  "gifle",
  "boing",
  "whoosh",
  "envol",
  "ouaf",
  "colle",
  "insigne",
  "trombone",
  "foule-oh",
  "pas-a",
  "pas-b",
  "ambiance-place",
  "ambiance-fontaine",
  "ambiance-pigeons",
] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/poignees/x.wav » (sans toucher au manifeste). */
export function genererPoignees(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("clac-bip", clacBip());
  w("extension", extension(0.34, 73021));
  w("extension-longue", extension(0.9, 73041));
  w("imprimante-ticket", imprimante(0.75, 73061));
  w("imprimante-ruban", imprimante(1.7, 73081, 1.3));
  w("roulement", roulement());
  w("ding", ding());
  w("sting", sting());
  w("sifflet", sifflet());
  w("doing", doing());
  w("bong", bong());
  w("plouf", plouf());
  w("gifle", gifle());
  w("boing", boing());
  w("whoosh", whoosh());
  w("envol", envol());
  w("ouaf", ouaf());
  w("colle", colle());
  w("insigne", insigne());
  w("trombone", trombone());
  w("foule-oh", fouleOh());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("ambiance-place", ambiancePlace());
  w("ambiance-fontaine", ambianceFontaine());
  w("ambiance-pigeons", ambiancePigeons());
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/poignees/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
