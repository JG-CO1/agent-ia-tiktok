/**
 * Bruitages du sketch « Personne ne finit ses phrases » (humour, lot 34 C) : 100 % synthétisés (déterministes, aucun échantillon externe,
 * aucune voix enregistrée, aucune mélodie existante).
 *  - ambiances (boucles) : la place ensoleillée (oiseaux, murmure), le vent du champ vide, le clapotis (fontaine, rivière, piscine) ;
 *  - gimmicks : le « pouf » (TOUJOURS le même fichier, seul le volume change), les TROIS NOTES montantes suspendues de chaque « … »,
 *    le « pop » du retour (le pouf à l'envers), la bulle qui tombe (« toc-poc ») ;
 *  - objets : splash, croûte, boing des cheveux, tarte, porte du four, BOUM de dessin animé, violon ridicule et son arrêt net, pétales,
 *    planche qui craque, page, tapes sur l'épaule, coups de poing, disque rayé, frisson, grillon, vache, applaudissements, confettis, ding ;
 *  - STING de la révélation (S8) : coup grave, accord suspendu qui ne se résout jamais.
 * Générés par `npx tsx scripts/gen-sfx-phrases.ts` dans video/public/sfx/phrases/ (crête ≤ −3 dBFS).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, marimba, mf, murmure, pasPierre, pizz, reverbe, rng, sat, vent } from "./synth-numbers";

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
const cuivre = (ph: number) => sat(dent(ph) * 0.7 + 0.5 * Math.sin(ph), 1.6);
function enBoucle(b: Float32Array, fondus: number) {
  const n = b.length;
  const f = Math.round(fondus * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}
const TIMBRE: Array<[number, number, number]> = [[1, 1, 1], [2.0, 0.35, 0.5], [3.0, 0.15, 0.3]];

// ------------------------------------------------------------------ Ambiances
function oiseaux(b: Float32Array, dur: number, n: number, graine: number, vol: number) {
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const t0 = 0.3 + r() * (dur - 1.4);
    const f = 2500 + 1700 * r();
    const m = 2 + Math.floor(r() * 3);
    for (let i = 0; i < m; i++) ajouter(b, osc(0.09, (t) => f * (1 + 0.2 * Math.sin(TAU * 10 * t)), (t) => att(t, 0.01) * lisse((0.09 - t) / 0.04)), t0 + i * 0.13, vol * (0.5 + 0.5 * r()));
  }
}
function place() {
  const dur = 9.4;
  const out = buf(dur);
  ajouter(out, murmure(dur, 71011, 9), 0, 0.32);
  ajouter(out, bande(dur, 71013, () => 380, 0.5, () => 1), 0, 0.05);
  oiseaux(out, dur, 10, 71017, 0.08);
  return enBoucle(out, 0.5);
}
function clapotis() {
  const dur = 6.4;
  const b = bande(dur, 71111, (t) => 1500 + 500 * Math.sin(TAU * 0.7 * t), 0.8, (t) => 0.5 + 0.25 * Math.sin(TAU * 1.3 * t));
  const r = rng(71113);
  for (let k = 0; k < 46; k++) {
    const f = 500 + 900 * r();
    ajouter(b, osc(0.07, (t) => f * (1 + 1.4 * t / 0.07), (t) => att(t, 0.004) * expo(t, 0.02)), 0.05 + r() * (dur - 0.3), 0.5 * (0.4 + r()));
  }
  return enBoucle(b, 0.4);
}
const champ = () => enBoucle(vent(9.4, 71211, 360), 0.5);

// ------------------------------------------------------------------ Gimmicks
/** LE pouf : bouffée d'air douce, petit « p » d'attaque, queue de fumée. */
function pouf() {
  const d = 0.62;
  const b = bande(d, 72011, (t) => 1150 * expo(t, 0.16) + 260, 0.6, (t) => att(t, 0.012) * expo(t, 0.13));
  ajouter(b, coup(0.16, 240, 95, 0.02, 0.05, 0.75), 0);
  ajouter(b, bande(d, 72013, () => 3600, 0.8, (t) => att(t, 0.05) * expo(t, 0.16)), 0.02, 0.16);
  return fondu(piece(b, 0.1), 0.001, 0.12);
}
/** Le retour : souffle aspiré puis « pop » clair. */
function popRetour() {
  const b = buf(0.62);
  ajouter(b, bande(0.17, 72111, (t) => 400 + 2600 * (t / 0.17), 0.8, (t) => (t / 0.17) ** 2), 0, 0.5);
  ajouter(b, osc(0.2, (t) => 300 + 1000 * lisse(t / 0.05), (t) => att(t, 0.002) * expo(t, 0.045)), 0.16, 0.95);
  for (const [k, m] of [77, 81, 84].entries()) ajouter(b, cloche(mf(m), 0.4, TIMBRE, 0.14, { frappe: 0.04, brillance: 7000 }), 0.18 + k * 0.03, 0.2);
  return fondu(piece(b, 0.14), 0.001, 0.12);
}
/** Trois notes montantes, SUSPENDUES (sol – do – fa dièse : la suite attendue ne vient jamais). */
function troisNotes() {
  const b = buf(1.15);
  [67, 72, 78].forEach((m, k) => {
    ajouter(b, marimba(m, 0.7, 0.9), k * 0.15, 0.6);
    ajouter(b, pizz(m + 12, 0.3, 0.7), k * 0.15, 0.25);
  });
  return fondu(piece(b, 0.22, 0.6, 0.35), 0.001, 0.3);
}
/** La bulle « … » qui retombe : deux petits chocs creux. */
function bulleTombe() {
  const b = buf(0.5);
  for (const [t0, f, g] of [[0, 330, 0.9], [0.17, 390, 0.5], [0.28, 430, 0.25]]) {
    ajouter(b, coup(0.12, f * 1.6, f, 0.01, 0.03, 0.8), t0, g);
    ajouter(b, eclat(0.04, 72211, 1500, 1.5, 0.008), t0, 0.4 * g);
  }
  return fondu(piece(b, 0.1), 0.0005, 0.08);
}

// ------------------------------------------------------------------ Objets
function splash() {
  const d = 1.5;
  const b = bande(d, 73011, (t) => 2600 * expo(t, 0.35) + 700, 0.5, (t) => att(t, 0.006) * expo(t, 0.26));
  ajouter(b, coup(0.4, 190, 60, 0.04, 0.12, 1), 0);
  const r = rng(73013);
  for (let k = 0; k < 34; k++) {
    const f = 600 + 1500 * r();
    ajouter(b, osc(0.06, (t) => f * (1 + 1.6 * t / 0.06), (t) => att(t, 0.003) * expo(t, 0.018)), 0.18 + r() * 1.1, 0.35 * (1 - k / 60));
  }
  return fondu(piece(b, 0.14), 0.0005, 0.25);
}
/** Chute : sifflet à coulisse court. */
function chute() {
  const d = 0.46;
  return fondu(osc(d, (t) => 1500 - 950 * lisse(t / d), (t) => att(t, 0.02) * lisse((d - t) / 0.05) * 0.6, (ph) => Math.sin(ph) + 0.15 * Math.sin(2 * ph)), 0.002, 0.04);
}
function canard() {
  const d = 0.26;
  const b = osc(d, (t) => 900 + 520 * Math.sin((Math.PI * t) / d), (t) => att(t, 0.01) * lisse((d - t) / 0.06), (ph) => sat(Math.sin(ph) + 0.4 * Math.sin(2 * ph), 1.8));
  return fondu(piece(filtreBande(b, 1500, 0.8), 0.08), 0.002, 0.05);
}
function croute() {
  const b = buf(0.6);
  const r = rng(73211);
  for (let k = 0; k < 34; k++) ajouter(b, eclat(0.03, 73212 + k, 1600 + 3600 * r(), 1.8, 0.004 + 0.006 * r()), 0.01 + 0.34 * r() ** 1.5, 0.35 + 0.65 * r());
  ajouter(b, coup(0.08, 420, 180, 0.01, 0.02, 0.6), 0);
  return fondu(piece(b, 0.05), 0.0005, 0.06);
}
function cheveux() {
  const d = 1.0;
  const b = osc(d, (t) => 170 + 300 * lisse(t / 0.3) + 75 * Math.sin(TAU * (10 - 4 * t) * t), (t) => att(t, 0.004) * expo(t, 0.32) * 0.85, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph));
  for (let k = 0; k < 9; k++) ajouter(b, osc(0.07, (t) => 500 + 130 * k + 900 * t, (t) => att(t, 0.003) * expo(t, 0.02)), 0.03 + k * 0.035, 0.3);
  return fondu(piece(b, 0.1), 0.001, 0.15);
}
function porteFour() {
  const b = buf(0.5);
  ajouter(b, coup(0.25, 210, 80, 0.015, 0.06, 1), 0);
  ajouter(b, eclat(0.12, 73311, 950, 1.2, 0.02), 0, 0.8);
  for (const f of [620, 1130, 1870]) ajouter(b, osc(0.35, () => f, (t) => att(t, 0.001) * expo(t, 0.07) * 0.18), 0);
  return fondu(piece(b, 0.12), 0.0005, 0.1);
}
function boum() {
  const d = 2.0;
  const b = coup(1.2, 150, 34, 0.09, 0.32, 1);
  const x = buf(d);
  ajouter(x, b, 0);
  ajouter(x, bande(d, 73411, (t) => 1700 * expo(t, 0.2) + 160, 0.4, (t) => att(t, 0.003) * expo(t, 0.3)), 0, 0.95);
  const r = rng(73413);
  for (let k = 0; k < 14; k++) ajouter(x, eclat(0.09, 73414 + k, 900 + 2400 * r(), 1.6, 0.012), 0.35 + r() * 1.2, 0.28);
  for (let i = 0; i < x.length; i++) x[i] = sat(x[i], 1.5);
  return fondu(piece(x, 0.2, 0.6, 0.3), 0.0005, 0.35);
}
/** Clignements dans la suie : deux petits « tik ». */
function cils() {
  const b = buf(0.3);
  for (const t0 of [0, 0.13]) ajouter(b, osc(0.05, () => 2100, (t) => att(t, 0.001) * expo(t, 0.01)), t0, 0.7);
  return fondu(piece(b, 0.1), 0.0005, 0.05);
}
/** Violon ridicule : vibrato énorme, glissades, justesse approximative (mélodie originale). */
function violon() {
  const notes: Array<[number, number, number]> = [[0, 69, 0.62], [0.62, 72, 0.34], [0.96, 74, 0.8], [1.76, 72, 0.4], [2.16, 77, 1.0], [3.16, 76, 0.34], [3.5, 74, 0.34], [3.84, 70, 0.9], [4.74, 72, 1.3]];
  const d = 6.04;
  let i0 = 0;
  const f = (t: number) => {
    while (i0 < notes.length - 1 && t >= notes[i0 + 1][0]) i0++;
    const [a, m] = notes[i0];
    const prec = i0 ? notes[i0 - 1][1] : m - 3;
    const g = mel(prec, m, lisse((t - a) / 0.13));
    return mf(g) * (1 + 0.024 * Math.sin(TAU * 6.4 * t) * lisse((t - a) / 0.2)) * (1 + 0.006 * Math.sin(3 * t));
  };
  const b = osc(d, f, (t) => att(t, 0.08) * (0.72 + 0.28 * Math.sin(TAU * 0.8 * t)) * lisse((d - t) / 0.2) * 0.5, (ph) => sat(dent(ph) + 0.3 * Math.sin(2 * ph), 1.1));
  const c = filtreBande(b, 1250, 0.7);
  const s = bande(d, 73511, () => 3100, 1.4, () => 0.05);
  for (let i = 0; i < c.length; i++) c[i] = c[i] + 0.25 * b[i] + (s[i] ?? 0);
  return fondu(piece(c, 0.16, 0.5, 0.25), 0.004, 0.15);
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
/** L'archet qui dérape : arrêt net. */
function violonStop() {
  const d = 0.34;
  const b = osc(d, (t) => 780 + 1500 * lisse(t / 0.2), (t) => att(t, 0.003) * lisse((d - t) / 0.05) * 0.55, dent);
  ajouter(b, bande(d, 73611, (t) => 1800 + 3000 * (t / d), 2.2, (t) => lisse((d - t) / 0.06)), 0, 0.6);
  return fondu(piece(filtreBande(b, 2100, 0.6), 0.08), 0.0005, 0.04);
}
function petales() {
  const b = buf(1.6);
  [72, 76, 79, 83, 86, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, TIMBRE, 0.32, { frappe: 0.03, brillance: 6000 }), k * 0.09, 0.4));
  return fondu(piece(b, 0.25, 0.65, 0.35), 0.001, 0.35);
}
function planche() {
  const d = 0.9;
  const b = osc(d, (t) => 150 + 60 * lisse(t / 0.7) + 18 * Math.sin(TAU * 13 * t), (t) => att(t, 0.05) * lisse((d - t) / 0.2) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 9 * t))) * 0.6, dent);
  const c = filtreBande(b, 850, 1.6);
  ajouter(c, eclat(0.09, 73711, 1300, 1.4, 0.014), 0.66, 0.9);
  return fondu(piece(c, 0.1), 0.004, 0.08);
}
function page() {
  const d = 0.42;
  return fondu(bande(d, 73811, (t) => 2200 + 3600 * lisse(t / 0.25), 0.8, (t) => Math.sin((Math.PI * t) / d) ** 1.3 * (0.6 + 0.4 * Math.sin(TAU * 38 * t))), 0.004, 0.06);
}
function tape() {
  const b = buf(0.24);
  ajouter(b, coup(0.14, 260, 120, 0.012, 0.035, 0.9), 0);
  ajouter(b, eclat(0.06, 73911, 1100, 1, 0.012), 0, 0.7);
  return fondu(piece(b, 0.08), 0.0005, 0.05);
}
/** Le poing dans la paume (Sujet ! Verbe ! Complément !). */
function poing() {
  const b = buf(0.4);
  ajouter(b, coup(0.3, 190, 62, 0.02, 0.08, 1), 0);
  ajouter(b, eclat(0.12, 74011, 1500, 0.8, 0.02), 0, 0.9);
  return fondu(piece(b, 0.18, 0.5, 0.2), 0.0005, 0.08);
}
function disque() {
  const d = 0.7;
  const b = bande(d, 74111, (t) => 800 + 2700 * Math.abs(Math.sin(TAU * (2.9 * t + 1.4 * t * t))), 1.6, (t) => att(t, 0.004) * lisse((d - t) / 0.3));
  ajouter(b, osc(d, (t) => 220 + 950 * Math.abs(Math.sin(TAU * (2.9 * t + 1.4 * t * t))), (t) => att(t, 0.004) * lisse((d - t) / 0.3) * 0.35, dent), 0);
  return fondu(b, 0.001, 0.1);
}
/** Montée de tension (avant « POINT ! » et avant la révélation). */
function montee() {
  const d = 1.5;
  const b = bande(d, 74211, (t) => 300 + 2800 * (t / d) ** 2, 1.1, (t) => (t / d) ** 2);
  ajouter(b, osc(d, (t) => 110 * 2 ** (1.5 * (t / d)), (t) => (t / d) ** 1.6 * 0.35 * (0.6 + 0.4 * Math.sin(TAU * (6 + 9 * (t / d)) * t)), cuivre), 0);
  return fondu(b, 0.02, 0.02);
}
/** Battement de cœur (deux coups sourds). */
function coeur() {
  const b = buf(0.6);
  ajouter(b, coup(0.25, 85, 46, 0.03, 0.09, 1), 0);
  ajouter(b, coup(0.25, 74, 42, 0.03, 0.08, 0.75), 0.2);
  return fondu(b, 0.001, 0.08);
}
/** STING de la révélation : coup grave + accord suspendu (do – fa – si bémol – mi) qui ne se résout pas. */
function sting() {
  const d = 2.6;
  const b = buf(d);
  ajouter(b, coup(0.9, 115, 42, 0.05, 0.3, 1.0), 0);
  ajouter(b, eclat(0.5, 74311, 4600, 0.7, 0.16), 0, 0.35);
  for (const [m, g] of [[36, 0.5], [48, 0.42], [53, 0.36], [58, 0.34], [64, 0.3], [70, 0.2]]) ajouter(b, osc(2.3, (t) => mf(m) * (1 + 0.004 * Math.sin(TAU * 5 * t)), (t) => att(t, 0.02) * expo(t, 0.9) * lisse((2.3 - t) / 0.5) * g * 0.6, cuivre), 0);
  return fondu(piece(b, 0.24, 0.65, 0.4), 0.0005, 0.4);
}
function grillon() {
  const b = buf(1.5);
  for (const t0 of [0.02, 0.42, 0.82]) for (let k = 0; k < 5; k++) ajouter(b, osc(0.032, () => 4300 + 60 * k, (t) => att(t, 0.004) * lisse((0.032 - t) / 0.014)), t0 + k * 0.045, 0.6);
  return fondu(piece(b, 0.12, 0.5, 0.2), 0.002, 0.1);
}
function vache() {
  const d = 1.0;
  const b = osc(d, (t) => 150 + 38 * Math.sin((Math.PI * t) / d) - 16 * (t / d), (t) => att(t, 0.1) * lisse((d - t) / 0.3) * 0.7, (ph) => sat(dent(ph), 1.4));
  const a = filtreBande(b, 420, 1.8);
  const c = filtreBande(b, 900, 2.4);
  for (let i = 0; i < a.length; i++) a[i] += 0.5 * c[i];
  return fondu(piece(a, 0.2, 0.6, 0.3), 0.01, 0.2);
}
/** Applaudissements de quatre à douze mains (jamais une foule de stade). */
function applaudissements() {
  const d = 2.6;
  const b = buf(d);
  const r = rng(74411);
  for (let p = 0; p < 9; p++) {
    const per = 0.17 + 0.07 * r();
    const f = 900 + 1100 * r();
    for (let t0 = r() * per, k = 0; t0 < d - 0.15; t0 += per * (0.92 + 0.16 * r()), k++) ajouter(b, eclat(0.07, 74420 + p * 40 + k, f, 0.9, 0.011), t0, (0.35 + 0.3 * r()) * lisse((d - t0) / 1.0));
  }
  return fondu(piece(b, 0.18, 0.5, 0.25), 0.003, 0.4);
}
function confettis() {
  const d = 1.6;
  const b = buf(d);
  ajouter(b, coup(0.2, 420, 120, 0.02, 0.05, 0.9), 0);
  ajouter(b, bande(0.3, 74511, () => 3000, 0.7, (t) => expo(t, 0.06)), 0, 0.9);
  const r = rng(74513);
  for (let k = 0; k < 50; k++) ajouter(b, eclat(0.02, 74520 + (k % 20), 5000 + 3500 * r(), 2, 0.004), 0.08 + r() * 1.3, 0.22 * (1 - k / 80));
  return fondu(piece(b, 0.12), 0.0005, 0.3);
}
/** Clin d'œil : une clochette. */
function ding() {
  return fondu(piece(cloche(mf(93), 0.9, TIMBRE, 0.3, { frappe: 0.05, brillance: 9000 }), 0.2, 0.6, 0.3), 0.0005, 0.25);
}
function whoosh() {
  const d = 0.55;
  return fondu(bande(d, 74611, (t) => 500 + 2600 * Math.sin((Math.PI * t) / d), 0.9, (t) => Math.sin((Math.PI * t) / d) ** 1.5), 0.005, 0.08);
}
/** Rembobinage du flash-back. */
function rembobine() {
  const d = 0.95;
  const b = osc(d, (t) => 700 + 900 * Math.abs(Math.sin(TAU * 4.2 * t)) + 600 * (t / d), (t) => att(t, 0.02) * lisse((d - t) / 0.06) * 0.35, dent);
  const c = filtreBande(b, 1700, 0.8);
  ajouter(c, bande(d, 74711, (t) => 1500 + 2500 * (t / d), 1, (t) => 0.5 + 0.5 * Math.sin(TAU * 17 * t)), 0, 0.4);
  return fondu(c, 0.005, 0.05);
}

const PIC = 0.7; // −3,1 dBFS
export function genererPhrases(dir: string): Record<string, number> {
  const S: Record<string, [() => Float32Array, number]> = {
    place: [place, 0.5],
    champ: [champ, 0.5],
    clapotis: [clapotis, 0.4],
    pouf: [pouf, PIC],
    "pop-retour": [popRetour, PIC],
    "trois-notes": [troisNotes, 0.6],
    "bulle-tombe": [bulleTombe, 0.6],
    splash: [splash, PIC],
    chute: [chute, 0.6],
    canard: [canard, 0.6],
    croute: [croute, PIC],
    cheveux: [cheveux, PIC],
    "porte-four": [porteFour, PIC],
    boum: [boum, PIC],
    cils: [cils, 0.5],
    violon: [violon, 0.6],
    "violon-stop": [violonStop, PIC],
    petales: [petales, 0.6],
    planche: [planche, PIC],
    page: [page, 0.6],
    tape: [tape, PIC],
    poing: [poing, PIC],
    disque: [disque, PIC],
    montee: [montee, 0.6],
    coeur: [coeur, PIC],
    sting: [sting, PIC],
    grillon: [grillon, 0.5],
    vache: [vache, 0.6],
    applaudissements: [applaudissements, PIC],
    confettis: [confettis, PIC],
    ding: [ding, 0.6],
    whoosh: [whoosh, 0.6],
    rembobine: [rembobine, 0.6],
    "pas-a": [() => pasPierre(5), PIC],
    "pas-b": [() => pasPierre(6), PIC],
  };
  const out: Record<string, number> = {};
  for (const [nom, [f, pic]] of Object.entries(S)) {
    const b = f();
    ecrireSfx(dir, nom, b, pic);
    if (!fs.existsSync(path.join(dir, `${nom}.wav`))) throw new Error(`Son « ${nom} » non écrit`);
    out[`sfx/phrases/${nom}.wav`] = Math.floor((b.length / SR) * 1000) / 1000;
  }
  return out;
}
