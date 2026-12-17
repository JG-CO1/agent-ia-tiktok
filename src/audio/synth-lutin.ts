/**
 * Bruitages du Short humoristique « Le lutin a pété un câble » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix,
 * aucune mélodie existante) : le DING de la cloche du lutin (signature du gag récurrent) et sa version courte, le « pop » d'apparition
 * pailleté, froissement de papier cadeau, ruban qui file, cliquetis de couverts, « bonk » de cuillère, chute sur les fesses (boum +
 * ressort), « boing », guirlandes emmêlées, grincement du frigo noué, cloche arrachée (arrachement + ding étouffé), lettre qui se déroule,
 * porte qui claque, grelots du traîneau, vapeur de colère, petit « tadaa », pas en chaussons, ambiance intérieure (feu de cheminée qui
 * crépite) et vent d'hiver dehors.
 * Générés par `npx tsx scripts/gen-sfx-lutin.ts` dans video/public/sfx/lutin/ (crête ≈ −3 dBFS, fondus de 1 à 5 ms). Le manifeste des
 * durées n'est PAS réécrit ici (le script affiche les durées à reporter dans numbers-durees.json).
 */
import fs from "node:fs";
import path from "node:path";
import { PARTIELS_BRONZE, SR, TAU, ajouter, att, bande, buf, cloche, ecrireSfx, expo, fondu, lisse, mf, reverbe, rng, sat, sin } from "./synth-numbers";

/** Pièce de maison : réverbération courte et boisée. */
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
const cuivre = (ph: number) => sat(((ph / TAU) % 1) * 2 - 1, 1.4) * 0.7 + Math.sin(ph) * 0.3;

/** Le DING de la cloche du lutin : petite cloche dorée claire (deux frappes rapprochées), longue résonance. */
function ding() {
  const dur = 1.9;
  const b = buf(dur);
  ajouter(b, cloche(mf(88), dur, [[1, 1, 1], [2.0, 0.45, 0.6], [2.76, 0.3, 0.4], [5.4, 0.16, 0.2], [8.9, 0.07, 0.1]], 0.7, { frappe: 0.3, brillance: 6000 }), 0, 0.8);
  ajouter(b, cloche(mf(91), dur - 0.09, [[1, 0.7, 1], [2.0, 0.3, 0.5], [2.76, 0.2, 0.35]], 0.55, { frappe: 0.2, brillance: 6000 }), 0.09, 0.55);
  return fondu(piece(b, 0.12), 0.0008, 0.25);
}
/** Ding court (rappels, secousses). */
function dingCourt() {
  const b = cloche(mf(88), 0.7, [[1, 1, 1], [2.0, 0.4, 0.5], [2.76, 0.25, 0.35], [5.4, 0.12, 0.2]], 0.25, { frappe: 0.25, brillance: 6000 });
  return fondu(piece(b, 0.08), 0.0008, 0.1);
}
/** « Pop » d'apparition : bouchon qui saute + pluie de paillettes (clochettes aiguës). */
function pop() {
  const b = buf(1.2);
  ajouter(b, osc(0.12, (t) => 300 + 1500 * Math.min(1, t / 0.05), (t) => att(t, 0.002) * expo(t, 0.03) * 0.9, (ph) => sat(Math.sin(ph), 1.3)), 0);
  ajouter(b, eclat(0.04, 71011, 2400, 1.2, 0.006), 0, 0.6);
  const r = rng(71013);
  for (let k = 0; k < 14; k++) {
    const t0 = 0.04 + k * 0.05 + 0.03 * r();
    ajouter(b, cl(mf(96 + Math.floor(r() * 12)), 0.3, [[1, 0.5, 0.12], [2.76, 0.15, 0.05]], 0.5), t0, 0.5 * (1 - k / 16));
  }
  return fondu(piece(b, 0.1), 0.001, 0.12);
}
/** Froissement de papier cadeau (≈ 0,8 s). */
function papier() {
  const dur = 0.8;
  const b = buf(dur);
  const r = rng(71021);
  for (let k = 0, t0 = 0; t0 < 0.68; k++, t0 += 0.012 + 0.03 * r()) ajouter(b, bande(0.05, 71030 + (k % 40), () => 1800 + 3500 * r(), 1.2, (t) => att(t, 0.003) * expo(t, 0.012)), t0, 0.4 + 0.4 * r());
  return fondu(piece(b, 0.06), 0.002, 0.06);
}
/** Ruban (ou mètre ruban) qui file : « zzzip » montant (≈ 0,45 s). */
function zip() {
  const dur = 0.5;
  const b = bande(dur, 71041, (t) => 1500 + 5000 * (t / dur), 3, (t) => att(t, 0.02) * (1 - lisse((t - 0.38) / 0.1)) * 0.8);
  const r = rng(71043);
  for (let k = 0, t0 = 0; t0 < 0.4; k++, t0 += 0.008 + 0.004 * r()) ajouter(b, eclat(0.01, 71050 + (k % 30), 3000 + 3000 * (t0 / 0.4), 2, 0.002), t0, 0.25);
  return fondu(piece(b, 0.05), 0.002, 0.04);
}
/** Cliquetis de couverts suspendus qui s'entrechoquent (≈ 1,6 s). */
function couverts() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(71061);
  for (let k = 0, t0 = 0; t0 < 1.35; k++, t0 += 0.03 + 0.09 * r()) {
    const f = 2600 + 2600 * r();
    ajouter(b, cl(f, 0.35, [[1, 0.5, 0.08], [2.32, 0.3, 0.05], [3.9, 0.2, 0.03]], 0.5), t0, (0.4 + 0.5 * r()) * (1 - 0.5 * (t0 / 1.35)));
  }
  return fondu(piece(b, 0.12), 0.001, 0.1);
}
/** « BONK » : cuillère qui tombe sur la tête (métal + crâne creux). */
function bonk() {
  const b = buf(0.7);
  ajouter(b, coup(0.2, 520, 260, 0.01, 0.05, 0.9), 0);
  ajouter(b, osc(0.5, (t) => 820 - 120 * Math.min(1, t / 0.3), (t) => att(t, 0.001) * expo(t, 0.12) * 0.45, (ph) => sat(Math.sin(ph), 1.2)), 0);
  ajouter(b, cl(3100, 0.5, [[1, 0.4, 0.12], [2.7, 0.2, 0.06]], 0.6), 0.002);
  return fondu(piece(b, 0.08), 0.001, 0.08);
}
/** Chute sur les fesses : boum mou + petit ressort comique. */
function chute() {
  const b = buf(1.1);
  ajouter(b, coup(0.35, 130, 55, 0.03, 0.09, 1.0), 0);
  ajouter(b, eclat(0.12, 71071, 600, 0.8, 0.03), 0, 0.6);
  ajouter(b, osc(0.7, (t) => 210 + 170 * Math.sin(TAU * 14 * t) * expo(t, 0.3), (t) => att(t, 0.004) * expo(t, 0.22) * 0.35, (ph) => sat(Math.sin(ph), 1.3)), 0.12);
  return fondu(piece(b, 0.1), 0.001, 0.1);
}
/** « Boing » de surprise (ressort). */
function boing() {
  const dur = 0.8;
  const b = osc(dur, (t) => 170 + 300 * Math.min(1, t / 0.1) + 90 * Math.sin(TAU * 18 * t) * expo(t, 0.3), (t) => att(t, 0.004) * expo(t, 0.25) * 0.6, (ph) => sat(Math.sin(ph), 1.4));
  return fondu(piece(b, 0.08), 0.002, 0.1);
}
/** Guirlandes emmêlées : froissement de branches synthétiques + ampoules qui s'entrechoquent (≈ 1,3 s). */
function guirlandes() {
  const dur = 1.3;
  const b = buf(dur);
  const r = rng(71081);
  for (let k = 0, t0 = 0; t0 < 1.1; k++, t0 += 0.02 + 0.05 * r()) ajouter(b, bande(0.07, 71090 + (k % 40), () => 1200 + 2400 * r(), 1.0, (t) => att(t, 0.005) * expo(t, 0.02)), t0, 0.35 + 0.3 * r());
  for (let k = 0; k < 7; k++) ajouter(b, cl(1900 + 700 * r(), 0.25, [[1, 0.4, 0.05], [2.6, 0.2, 0.03]], 0.5), 0.05 + k * 0.15 + 0.05 * r(), 0.5);
  return fondu(piece(b, 0.08), 0.003, 0.08);
}
/** Le frigo noué : ruban qui se tend et grince (≈ 1,2 s). */
function frigo() {
  const dur = 1.2;
  const b = osc(dur, (t) => 140 + 40 * Math.sin(TAU * 3 * t) + 25 * Math.sin(TAU * 11 * t), (t) => att(t, 0.05) * (1 - lisse((t - 1.0) / 0.2)) * 0.45, (ph) => sat(Math.sin(ph) + 0.4 * Math.sin(3 * ph), 2.0));
  ajouter(b, bande(dur, 71101, (t) => 900 + 300 * Math.sin(TAU * 4 * t), 2.5, (t) => att(t, 0.05) * (1 - lisse((t - 1.0) / 0.2)) * 0.3), 0);
  return fondu(piece(b, 0.08), 0.004, 0.08);
}
/** La cloche ARRACHÉE : arrachement (whoosh) + ding étouffé, coupé net dans la main. */
function arrache() {
  const b = buf(0.8);
  ajouter(b, bande(0.3, 71111, (t) => 600 + 3000 * (t / 0.3), 0.9, (t) => att(t, 0.04) * (1 - lisse((t - 0.22) / 0.08)) * 0.6), 0);
  const d = cloche(mf(88), 0.5, [[1, 1, 1], [2.0, 0.4, 0.5], [2.76, 0.25, 0.35]], 0.06, { frappe: 0.4, brillance: 5000 });
  ajouter(b, d, 0.26, 0.7);
  ajouter(b, coup(0.1, 300, 150, 0.01, 0.02, 0.6), 0.27);
  return fondu(piece(b, 0.06), 0.002, 0.08);
}
/** La lettre de démission qui se déroule jusqu'au sol (froissement descendant + petit choc du rouleau). */
function deroule() {
  const dur = 1.1;
  const b = bande(dur, 71121, (t) => 2400 - 1400 * (t / dur), 1.0, (t) => att(t, 0.02) * (1 - lisse((t - 0.8) / 0.12)) * 0.45);
  ajouter(b, coup(0.12, 260, 140, 0.01, 0.025, 0.6), 0.86);
  return fondu(piece(b, 0.08), 0.002, 0.08);
}
/** Porte qui claque. */
function porte() {
  const b = buf(0.9);
  ajouter(b, coup(0.3, 160, 70, 0.02, 0.07, 1.0), 0);
  ajouter(b, eclat(0.08, 71131, 900, 0.8, 0.02), 0, 0.7);
  ajouter(b, cl(3400, 0.4, [[1, 0.2, 0.08], [2.5, 0.1, 0.04]], 0.6), 0.01);
  return fondu(piece(b, 0.2, 0.6, 0.4), 0.001, 0.1);
}
/** Grelots du traîneau (petite boucle ≈ 1,6 s) : clochettes secouées en rythme (aucune mélodie). */
function grelots() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(71141);
  for (let k = 0; k < 16; k++) {
    const t0 = k * 0.1 + 0.015 * r();
    for (let j = 0; j < 3; j++) ajouter(b, cl(mf(93 + j * 4) * (1 + 0.01 * r()), 0.22, [[1, 0.5, 0.06], [2.4, 0.2, 0.03]], 0.5), t0 + j * 0.008, (k % 2 ? 0.6 : 0.9) * (0.6 + 0.4 * r()));
  }
  return fondu(piece(b, 0.1), 0.002, 0.08);
}
/** Vapeur de colère (C'EST TOI, LE DÉSORDRE !) : jet de vapeur sifflant (≈ 1,2 s). */
function vapeur() {
  const dur = 1.2;
  const b = bande(dur, 71151, (t) => 3200 + 800 * Math.min(1, t / 0.3), 1.6, (t) => att(t, 0.03) * (1 - lisse((t - 0.9) / 0.3)) * 0.7);
  ajouter(b, osc(dur, (t) => 1900 + 300 * Math.min(1, t / 0.4), (t) => att(t, 0.08) * (1 - lisse((t - 0.85) / 0.3)) * 0.12), 0);
  return fondu(piece(b, 0.06), 0.003, 0.08);
}
/** Petit « tadaa » : deux notes de cuivres qui montent (≈ 1,3 s). */
function tadaa() {
  const b = buf(1.4);
  const notes: Array<[number, number, number]> = [
    [67, 0, 0.14],
    [72, 0.18, 0.85],
  ];
  for (const [n, t0, d] of notes) {
    ajouter(b, osc(d, () => mf(n), (t) => att(t, 0.015) * (1 - lisse((t - d + 0.15) / 0.15)) * 0.3, cuivre), t0);
    ajouter(b, osc(d, () => mf(n - 12), (t) => att(t, 0.02) * (1 - lisse((t - d + 0.15) / 0.15)) * 0.13, cuivre), t0);
  }
  ajouter(b, bande(0.6, 71161, () => 6500, 0.8, (t) => att(t, 0.002) * expo(t, 0.2) * 0.2), 0.18);
  return fondu(piece(b, 0.12, 0.55, 0.3), 0.002, 0.15);
}
/** Pas en chaussons (feutré, deux variantes). */
function pas(v: number) {
  const b = coup(0.09, 150 + 25 * v, 80, 0.012, 0.022, 0.6);
  ajouter(b, eclat(0.05, 71171 + v, 1100 + 300 * v, 1.0, 0.012), 0, 0.5);
  return fondu(piece(b, 0.05), 0.001, 0.04);
}
/** Ambiance intérieure (boucle de 6 s) : feu de cheminée qui crépite, souffle doux de la pièce. Jamais de silence total. */
function ambiance() {
  const dur = 6.0;
  const b = bande(dur, 71181, (t) => 380 + 90 * Math.sin((TAU * t) / dur), 0.8, () => 0.3);
  const r = rng(71183);
  for (let k = 0, t0 = 0.05; t0 < dur - 0.3; k++, t0 += 0.04 + 0.22 * r()) ajouter(b, eclat(0.03, 71190 + (k % 60), 1500 + 3000 * r(), 1.4, 0.004 + 0.006 * r()), t0, 0.15 + 0.45 * r() * r());
  const n = b.length;
  const f = Math.round(0.25 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}
/** Vent d'hiver dehors (boucle de 6 s), doux. */
function vent() {
  const dur = 6.0;
  const b = bande(dur, 71201, (t) => 500 + 220 * Math.sin((TAU * t) / dur) + 90 * Math.sin((TAU * 3 * t) / dur), 0.7, (t) => 0.5 + 0.2 * Math.sin((TAU * 2 * t) / dur));
  const n = b.length;
  const f = Math.round(0.3 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}

export const SONS_LUTIN = ["ding", "ding-court", "pop", "papier", "zip", "couverts", "bonk", "chute", "boing", "guirlandes", "frigo", "arrache", "deroule", "porte", "grelots", "vapeur", "tadaa", "pas-a", "pas-b", "ambiance", "vent"] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/lutin/x.wav » (sans toucher au manifeste). */
export function genererLutin(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("ding", ding());
  w("ding-court", dingCourt());
  w("pop", pop());
  w("papier", papier());
  w("zip", zip());
  w("couverts", couverts());
  w("bonk", bonk());
  w("chute", chute());
  w("boing", boing());
  w("guirlandes", guirlandes());
  w("frigo", frigo());
  w("arrache", arrache());
  w("deroule", deroule());
  w("porte", porte());
  w("grelots", grelots());
  w("vapeur", vapeur());
  w("tadaa", tadaa());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("ambiance", ambiance());
  w("vent", vent());
  void PARTIELS_BRONZE;
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/lutin/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
