/**
 * Bruitages du sketch « Commentateurs sportifs » (humour, lot 33 C) : 100 % synthétisés (déterministes, aucun échantillon externe, aucune
 * voix enregistrée, aucune mélodie existante).
 *  - ambiances (boucles) : la rue-stade (murmure de foule, oiseaux), les tribunes (S9), le frigo (cuisine), le néon (toilettes), le vent
 *    de la rue vide (S7) ;
 *  - retransmission : jingle du « ralenti » (souffle qui se retourne), corne de brume du chien, sifflet, larsen de micro, foule (ooh, joie),
 *    micro posé, disque rayé (STOP) ;
 *  - objets : grille-pain, SPLOTCH, pas, portes et moteur du bus, klaxon, chasse d'eau, arrosoir, gouttes, feuilles du buisson, papier qui
 *    vole, « toc » dans la poubelle, couvercle, confettis, dégringolade d'escalier, coussin, boing, pop, glissando, whoosh, grillon ;
 *  - STING du retournement (« ET IL LA MET DEDANS ! ») : coup grave + accord de cuivres synthétiques + scintillement.
 * Générés par `npx tsx scripts/gen-sfx-commentateurs.ts` dans video/public/sfx/commentateurs/ (crête ≤ −3 dBFS). Le manifeste des durées
 * n'est PAS réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, mf, murmure, pasPierre, reverbe, rng, sat, vent } from "./synth-numbers";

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

// ------------------------------------------------------------------ AMBIANCES (boucles)
function oiseaux(b: Float32Array, dur: number, n: number, graine: number, vol: number) {
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const t0 = 0.3 + r() * (dur - 1.4);
    const f = 2600 + 1600 * r();
    const m = 2 + Math.floor(r() * 3);
    for (let i = 0; i < m; i++) ajouter(b, osc(0.09, (t) => f * (1 + 0.18 * Math.sin(TAU * 11 * t)), (t) => att(t, 0.01) * lisse((0.09 - t) / 0.04)), t0 + i * 0.13, vol * (0.5 + 0.5 * r()));
  }
}
function ambianceRue() {
  const dur = 9.4;
  const b = murmure(dur, 97011, 14);
  const out = buf(dur);
  ajouter(out, b, 0, 0.5);
  ajouter(out, bande(dur, 97013, () => 420, 0.5, () => 1), 0, 0.05);
  oiseaux(out, dur, 7, 97017, 0.05);
  return enBoucle(out, 0.5);
}
function ambianceStade() {
  const dur = 9.4;
  const out = buf(dur);
  ajouter(out, murmure(dur, 97111, 26), 0, 0.7);
  ajouter(out, bande(dur, 97113, () => 700, 0.5, (t) => 0.8 + 0.2 * Math.sin(TAU * 0.4 * t)), 0, 0.12);
  // claquements de mains lointains en rythme
  for (let k = 0; k < 14; k++) ajouter(out, eclat(0.08, 97120 + k, 1300 + 60 * (k % 4), 1.2, 0.02), 0.4 + k * 0.62, 0.22);
  return enBoucle(out, 0.5);
}
function frigo() {
  const dur = 4.4;
  const b = osc(dur, () => 50, () => 0.5, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(4 * ph));
  ajouter(b, bande(dur, 97211, () => 240, 1.2, (t) => 0.8 + 0.2 * Math.sin(TAU * 1.5 * t)), 0, 0.25);
  return enBoucle(b, 0.4);
}
function neon() {
  const dur = 4.4;
  const b = osc(dur, () => 100, () => 0.4, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(3 * ph) + 0.3 * Math.sin(5 * ph), 1.6));
  ajouter(b, bande(dur, 97311, () => 5200, 2.5, (t) => 0.5 + 0.5 * Math.sin(TAU * 7 * t)), 0, 0.08);
  return enBoucle(b, 0.4);
}
function ventRue() {
  return enBoucle(vent(9.4, 97411, 430), 0.5);
}
/** Un grillon : trois stridulations. */
function grillon() {
  const b = buf(1.5);
  for (const t0 of [0.02, 0.42, 0.82])
    for (let k = 0; k < 5; k++) ajouter(b, osc(0.032, () => 4300 + 60 * k, (t) => att(t, 0.004) * lisse((0.032 - t) / 0.014)), t0 + k * 0.045, 0.6);
  return fondu(piece(b, 0.12, 0.5, 0.2), 0.002, 0.1);
}

// ------------------------------------------------------------------ FOULE, RETRANSMISSION
/** Foule synthétique : bruit filtré par des formants (o ou a), chœur désaccordé. */
function foule(dur: number, graine: number, f0: (t: number) => number, F: [number, number], amp: (t: number) => number) {
  const src = buf(dur);
  const r = rng(graine);
  for (let v = 0; v < 12; v++) {
    const d = 0.86 + 0.34 * r();
    const oct = v % 3 === 0 ? 2 : 1;
    const ret = 0.1 * r();
    const vb = 4 + 3 * r();
    ajouter(src, osc(dur - ret, (t) => f0(t) * d * oct * (1 + 0.02 * Math.sin(TAU * vb * t)), () => 0.12, dent), ret);
  }
  ajouter(src, bande(dur, graine + 1, () => 900, 0.5, () => 1), 0, 0.55);
  const a = filtreBande(src, F[0], 1.6);
  const c = filtreBande(src, F[1], 2.0);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) b[i] = (a[i] + 0.7 * c[i] + 0.1 * src[i]) * amp(i / SR);
  return b;
}
function fouleOoh() {
  const d = 1.7;
  return fondu(piece(foule(d, 98011, (t) => 230 - 70 * lisse(t / d), [430, 850], (t) => lisse(t / 0.12) * lisse((d - t) / 0.9)), 0.22, 0.6, 0.3), 0.005, 0.25);
}
function fouleJoie() {
  const d = 3.0;
  const b = foule(d, 98111, (t) => 260 + 90 * lisse(t / 0.4), [820, 1350], (t) => lisse(t / 0.09) * lisse((d - t) / 1.8));
  for (let k = 0; k < 40; k++) ajouter(b, eclat(0.06, 98120 + k, 1500 + 50 * (k % 9), 1.0, 0.014), 0.15 + k * 0.062 + 0.02 * Math.sin(k * 7), 0.16 * (1 - k / 50));
  // deux sifflements de joie
  ajouter(b, osc(0.5, (t) => 1500 + 1300 * Math.sin((Math.PI * t) / 0.5), (t) => att(t, 0.03) * lisse((0.5 - t) / 0.15) * 0.1), 0.5);
  return fondu(piece(b, 0.2, 0.6, 0.3), 0.004, 0.4);
}
/** Corne de brume : deux anches, « pouêêêt ». */
function corne() {
  const d = 0.95;
  const env = (t: number) => att(t, 0.025) * lisse((d - t) / 0.12);
  const b = osc(d, (t) => 311 * (1 - 0.03 * expo(t, 0.05)), (t) => env(t) * 0.5, cuivre);
  ajouter(b, osc(d, (t) => 370 * (1 - 0.03 * expo(t, 0.05)), (t) => env(t) * 0.4, cuivre), 0);
  ajouter(b, osc(d, () => 155.5, (t) => env(t) * 0.25, cuivre), 0);
  return fondu(piece(filtreBande(b, 900, 0.5), 0.2, 0.55, 0.3), 0.002, 0.15);
}
function sifflet() {
  const d = 0.55;
  const b = osc(d, (t) => 2350 + 90 * Math.sin(TAU * 32 * t), (t) => att(t, 0.012) * lisse((d - t) / 0.06) * (0.75 + 0.25 * Math.sin(TAU * 32 * t)));
  ajouter(b, bande(d, 98211, () => 2500, 3, (t) => att(t, 0.012) * lisse((d - t) / 0.06)), 0, 0.2);
  return fondu(piece(b, 0.14, 0.5, 0.2), 0.002, 0.08);
}
/** RALENTI : souffle montant à l'envers, « clac », puis nappe qui ralentit. */
function ralenti() {
  const d = 1.5;
  const b = bande(d, 98311, (t) => 500 + 3800 * lisse(t / 0.42), 1.2, (t) => (t < 0.42 ? (t / 0.42) ** 2.5 : 0));
  ajouter(b, coup(0.3, 220, 90, 0.03, 0.09, 0.8), 0.42);
  ajouter(b, osc(1.0, (t) => 620 * Math.pow(0.5, t * 1.4), (t) => att(t, 0.02) * lisse((1.0 - t) / 0.7) * 0.32, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph)), 0.44);
  for (let k = 0; k < 6; k++) ajouter(b, eclat(0.03, 98320 + k, 2600 - k * 260, 2, 0.007), 0.46 + 0.05 * k * k * 0.55 + 0.06 * k, 0.4);
  return fondu(piece(b, 0.12), 0.004, 0.2);
}
/** Larsen : le micro caché de Clémence. */
function larsen() {
  const d = 0.5;
  return fondu(piece(osc(d, (t) => 1750 + 160 * lisse(t / 0.3), (t) => lisse(t / 0.12) * lisse((d - t) / 0.2) * 0.5, (ph) => Math.sin(ph) + 0.25 * Math.sin(2 * ph)), 0.15), 0.004, 0.1);
}
/** « Poc » d'un micro que l'on pose. */
function microPose() {
  const b = buf(0.6);
  ajouter(b, coup(0.25, 210, 85, 0.015, 0.05, 1.0), 0);
  ajouter(b, eclat(0.04, 98411, 900, 1, 0.012), 0, 0.5);
  ajouter(b, coup(0.12, 160, 90, 0.015, 0.03, 0.4), 0.11);
  return fondu(piece(b, 0.2, 0.55, 0.25), 0.0005, 0.12);
}
/** Disque rayé : tout s'arrête. */
function disque() {
  const d = 0.75;
  const b = bande(d, 98511, (t) => 900 + 2600 * Math.abs(Math.sin(TAU * (2.6 * t + 1.6 * t * t))), 1.6, (t) => att(t, 0.004) * lisse((d - t) / 0.3));
  ajouter(b, osc(d, (t) => 240 + 900 * Math.abs(Math.sin(TAU * (2.6 * t + 1.6 * t * t))), (t) => att(t, 0.004) * lisse((d - t) / 0.3) * 0.35, dent), 0);
  return fondu(b, 0.001, 0.1);
}
/** STING du retournement : coup grave, accord de cuivres (fa – do – fa – la), scintillement. */
function sting() {
  const d = 2.6;
  const b = buf(d);
  ajouter(b, coup(0.9, 120, 46, 0.05, 0.28, 1.0), 0);
  ajouter(b, eclat(0.5, 98611, 5200, 0.7, 0.16), 0, 0.4);
  for (const [m, g] of [[41, 0.5], [53, 0.4], [60, 0.34], [65, 0.34], [69, 0.3], [72, 0.24]]) ajouter(b, osc(2.2, () => mf(m), (t) => att(t, 0.02) * expo(t, 0.85) * lisse((2.2 - t) / 0.4) * g * 0.6, cuivre), 0);
  for (let k = 0; k < 9; k++) ajouter(b, cloche(mf(84 + [0, 5, 9, 12][k % 4] + 12 * Math.floor(k / 4) * 0.5), 0.8, TIMBRE, 0.25, { frappe: 0.05, brillance: 9000 }), 0.08 + k * 0.055, 0.14);
  return fondu(piece(b, 0.22, 0.65, 0.4), 0.0005, 0.4);
}

// ------------------------------------------------------------------ OBJETS
function grillePain() {
  const b = buf(0.9);
  ajouter(b, coup(0.25, 1000, 340, 0.03, 0.08, 0.35), 0);
  ajouter(b, eclat(0.04, 98701, 1900, 1.4, 0.008), 0, 0.8);
  ajouter(b, cloche(mf(88), 0.7, TIMBRE, 0.28, { frappe: 0.1, brillance: 8000 }), 0.02, 0.35);
  return fondu(piece(b, 0.08), 0.0005, 0.1);
}
/** SPLOTCH : le beurre s'écrase. */
function splotch() {
  const d = 0.7;
  const b = buf(d);
  ajouter(b, coup(0.2, 180, 65, 0.02, 0.05, 1.0), 0);
  ajouter(b, bande(0.45, 98801, (t) => 1500 * expo(t, 0.09) + 260, 1.6, (t) => att(t, 0.002) * expo(t, 0.09)), 0, 1.0);
  for (let k = 0; k < 6; k++) ajouter(b, osc(0.07, (t) => (420 + 130 * (k % 3)) * (1 + 4 * t), (t) => att(t, 0.004) * lisse((0.07 - t) / 0.04) * 0.4), 0.06 + k * 0.045);
  return fondu(piece(b, 0.08), 0.0005, 0.08);
}
function busMoteur() {
  const d = 3.2;
  const f = (t: number) => 46 + 62 * lisse(t / 1.5) - 22 * lisse((t - 1.5) / 0.15) + 42 * lisse((t - 1.65) / 1.4);
  const env = (t: number) => lisse(t / 0.12) * (t < 1.4 ? 1 : lisse((d - t) / 1.8));
  const b = osc(d, f, (t) => env(t) * 0.6, (ph) => sat(dent(ph) + 0.5 * Math.sin(2 * ph), 2.0));
  const c = filtreBande(b, 260, 0.7);
  ajouter(c, bande(d, 98901, (t) => 600 + 500 * lisse(t / 2), 0.8, (t) => env(t)), 0, 0.3);
  return fondu(c, 0.01, 0.3);
}
/** Portes de bus : pschitt, puis « clac » caoutchouc. */
function busPortes() {
  const b = bande(0.9, 99001, () => 4200, 0.7, (t) => att(t, 0.01) * expo(t, 0.16));
  ajouter(b, coup(0.2, 170, 80, 0.02, 0.05, 0.9), 0.3);
  ajouter(b, eclat(0.05, 99003, 800, 1, 0.014), 0.3, 0.6);
  return fondu(piece(b, 0.08), 0.002, 0.1);
}
function klaxon() {
  const d = 0.7;
  const b = buf(d);
  for (const t0 of [0, 0.2]) {
    const l = t0 ? 0.4 : 0.13;
    for (const f of [392, 494]) ajouter(b, osc(l, () => f, (t) => att(t, 0.008) * lisse((l - t) / 0.04) * 0.4, cuivre), t0);
  }
  return fondu(piece(b, 0.12), 0.001, 0.08);
}
function chasseEau() {
  const d = 2.4;
  const b = bande(d, 99101, (t) => 700 + 900 * lisse(t / 0.4) - 700 * lisse((t - 1.1) / 1.0), 0.8, (t) => lisse(t / 0.1) * lisse((d - t) / 1.2) * (0.8 + 0.2 * Math.sin(TAU * 9 * t)));
  for (let k = 0; k < 12; k++) ajouter(b, osc(0.08, (t) => 260 + 40 * (k % 5) + 1500 * t, (t) => att(t, 0.005) * lisse((0.08 - t) / 0.04) * 0.3), 1.0 + k * 0.1);
  return fondu(piece(b, 0.16, 0.6, 0.3), 0.005, 0.3);
}
function arrosoir() {
  const d = 2.2;
  const b = bande(d, 99201, () => 3600, 0.8, (t) => lisse(t / 0.15) * lisse((d - t) / 0.5) * (0.8 + 0.2 * Math.sin(TAU * 13 * t)));
  const r = rng(99203);
  for (let k = 0; k < 30; k++) ajouter(b, osc(0.04, (t) => 1200 + 1300 * r() * 0.3 + 6000 * t, (t) => att(t, 0.003) * lisse((0.04 - t) / 0.02) * 0.25), 0.1 + r() * (d - 0.4));
  return fondu(b, 0.01, 0.2);
}
/** Fontaine de sueur : gouttes rapides et jet. */
function gouttes() {
  const d = 1.6;
  const b = bande(d, 99301, () => 2300, 0.9, (t) => lisse(t / 0.08) * lisse((d - t) / 0.4) * 0.5);
  const r = rng(99303);
  for (let k = 0; k < 26; k++) ajouter(b, osc(0.06, (t) => 650 + 700 * ((k * 37) % 10) * 0.1 + 5200 * t, (t) => att(t, 0.003) * lisse((0.06 - t) / 0.03) * 0.5), 0.04 + (k / 26) * (d - 0.25) + 0.02 * r());
  return fondu(piece(b, 0.06), 0.004, 0.15);
}
function feuilles() {
  const d = 0.7;
  const b = buf(d);
  const r = rng(99401);
  for (let k = 0; k < 26; k++) ajouter(b, eclat(0.05, 99410 + k, 2800 + 3000 * r(), 1.2, 0.012), 0.5 * r() * r(), 0.5);
  return fondu(piece(b, 0.05), 0.002, 0.1);
}
/** Le papier vole : souffle fin qui monte puis descend, petits froissements. */
function papierVol() {
  const d = 1.9;
  const b = bande(d, 99501, (t) => 900 + 1500 * Math.sin((Math.PI * t) / d), 2.2, (t) => lisse(t / 0.15) * lisse((d - t) / 0.4));
  for (let k = 0; k < 10; k++) ajouter(b, eclat(0.02, 99510 + k, 4200, 1.6, 0.005), 0.1 + k * 0.17, 0.4);
  return fondu(b, 0.01, 0.2);
}
function papierFroisse() {
  const b = buf(0.6);
  const r = rng(99601);
  for (let k = 0; k < 22; k++) ajouter(b, eclat(0.03, 99610 + k, 2600 + 3400 * r(), 1.4, 0.006), 0.48 * r(), 0.6 * r());
  return fondu(b, 0.002, 0.08);
}
/** « Toc » : le papier touche le fond de la poubelle. */
function tocPoubelle() {
  const b = buf(0.8);
  ajouter(b, coup(0.4, 250, 120, 0.015, 0.09, 1.0), 0);
  ajouter(b, eclat(0.03, 99701, 1500, 1.5, 0.006), 0, 0.5);
  ajouter(b, coup(0.2, 300, 150, 0.012, 0.04, 0.3), 0.13);
  return fondu(piece(b, 0.35, 0.65, 0.35), 0.0005, 0.2);
}
function couvercle() {
  const b = buf(0.8);
  ajouter(b, osc(0.3, (t) => 700 + 380 * Math.sin(TAU * 5 * t), (t) => att(t, 0.05) * lisse((0.3 - t) / 0.08) * 0.1, dent), 0);
  ajouter(b, coup(0.35, 190, 90, 0.02, 0.07, 1.0), 0.3);
  ajouter(b, eclat(0.06, 99801, 900, 1.0, 0.018), 0.3, 0.7);
  return fondu(piece(b, 0.18, 0.55, 0.25), 0.002, 0.12);
}
/** La poubelle explose : souffle, coup, couvercle qui claque derrière. */
function jaillit() {
  const b = buf(1.1);
  ajouter(b, coup(0.6, 150, 50, 0.04, 0.16, 1.0), 0);
  ajouter(b, bande(0.6, 99901, (t) => 2600 * expo(t, 0.15) + 300, 0.7, (t) => expo(t, 0.14)), 0, 0.9);
  ajouter(b, coup(0.25, 280, 130, 0.015, 0.05, 0.6), 0.16);
  ajouter(b, eclat(0.07, 99903, 1100, 1, 0.02), 0.16, 0.6);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.3);
  return fondu(piece(b, 0.2, 0.55, 0.3), 0.0005, 0.2);
}
function confettis() {
  const d = 1.8;
  const b = buf(d);
  ajouter(b, coup(0.2, 420, 120, 0.02, 0.05, 0.9), 0);
  ajouter(b, bande(0.3, 100001, () => 3000, 0.7, (t) => expo(t, 0.06)), 0, 0.9);
  const r = rng(100003);
  for (let k = 0; k < 60; k++) ajouter(b, eclat(0.02, 100010 + (k % 20), 5000 + 3500 * r(), 2, 0.004), 0.08 + r() * 1.5, 0.22 * (1 - k / 90));
  return fondu(piece(b, 0.12), 0.0005, 0.3);
}
/** Dégringolade : cinq rebonds de marche + sifflet à coulisse. */
function degringolade() {
  const d = 1.0;
  const b = osc(d, (t) => 1150 - 700 * lisse(t / 0.85), (t) => att(t, 0.03) * lisse((d - t) / 0.2) * 0.28, (ph) => Math.sin(ph) + 0.15 * Math.sin(2 * ph));
  for (let k = 0; k < 5; k++) {
    ajouter(b, coup(0.2, 230 - 18 * k, 95, 0.015, 0.045, 0.85), 0.03 + k * 0.16);
    ajouter(b, eclat(0.03, 100101 + k, 1100, 1.2, 0.008), 0.03 + k * 0.16, 0.4);
  }
  return fondu(piece(b, 0.1), 0.001, 0.1);
}
/** POUF : le coussin. */
function coussin() {
  const b = buf(1.0);
  ajouter(b, coup(0.35, 110, 48, 0.04, 0.12, 1.0), 0);
  ajouter(b, bande(0.8, 100201, (t) => 900 * expo(t, 0.25) + 200, 0.7, (t) => att(t, 0.006) * expo(t, 0.2)), 0, 0.8);
  return fondu(piece(b, 0.08), 0.001, 0.15);
}
function boing() {
  const d = 0.8;
  return fondu(piece(osc(d, (t) => 190 + 90 * Math.sin(TAU * (9 - 4 * t) * t) + 120 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.24) * 0.8, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)), 0.08), 0.001, 0.12);
}
function pop() {
  return fondu(osc(0.13, (t) => 380 + 900 * lisse(t / 0.05), (t) => att(t, 0.002) * expo(t, 0.03)), 0.0005, 0.03);
}
/** Glissando rêveur de Clémence (harpe synthétique, gamme de fa). */
function harpe() {
  const b = buf(1.8);
  [65, 69, 72, 77, 81, 84, 89].forEach((m, k) => ajouter(b, cloche(mf(m), 1.2, TIMBRE, 0.4, { frappe: 0.04, brillance: 6000 }), k * 0.075, 0.4));
  return fondu(piece(b, 0.25, 0.65, 0.4), 0.001, 0.35);
}
/** Trombone triste, deux notes qui tombent (« ooh » raté). */
function rate() {
  const b = buf(1.15);
  ajouter(b, osc(0.36, (t) => mf(58) * (1 + 0.006 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.03) * lisse((0.36 - t) / 0.08) * 0.6, cuivre), 0);
  ajouter(b, osc(0.75, (t) => mf(57) * (1 - 0.07 * lisse(t / 0.7)) * (1 + 0.012 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.03) * lisse((0.75 - t) / 0.3) * 0.6, cuivre), 0.38);
  return fondu(piece(filtreBande(b, 700, 0.5), 0.12), 0.002, 0.15);
}
function whoosh() {
  const d = 0.55;
  return fondu(bande(d, 100301, (t) => 500 + 2600 * Math.sin((Math.PI * t) / d), 0.9, (t) => Math.sin((Math.PI * t) / d) ** 1.5), 0.005, 0.08);
}

const PIC = 0.7; // −3,1 dBFS
/** Génère tous les sons et renvoie les durées (clé = chemin public). */
export function genererCommentateurs(dir: string): Record<string, number> {
  const S: Record<string, [() => Float32Array, number]> = {
    "ambiance-rue": [ambianceRue, 0.5],
    "ambiance-stade": [ambianceStade, 0.55],
    frigo: [frigo, 0.4],
    neon: [neon, 0.4],
    vent: [ventRue, 0.5],
    grillon: [grillon, 0.5],
    "foule-ooh": [fouleOoh, PIC],
    "foule-joie": [fouleJoie, PIC],
    corne: [corne, PIC],
    sifflet: [sifflet, 0.6],
    ralenti: [ralenti, PIC],
    larsen: [larsen, 0.45],
    "micro-pose": [microPose, PIC],
    disque: [disque, PIC],
    sting: [sting, PIC],
    "grille-pain": [grillePain, PIC],
    splotch: [splotch, PIC],
    "pas-a": [() => pasPierre(3), PIC],
    "pas-b": [() => pasPierre(4), PIC],
    "bus-moteur": [busMoteur, PIC],
    "bus-portes": [busPortes, PIC],
    klaxon: [klaxon, PIC],
    "chasse-eau": [chasseEau, PIC],
    arrosoir: [arrosoir, 0.5],
    gouttes: [gouttes, 0.6],
    feuilles: [feuilles, PIC],
    "papier-vol": [papierVol, 0.6],
    "papier-froisse": [papierFroisse, 0.6],
    "toc-poubelle": [tocPoubelle, PIC],
    couvercle: [couvercle, PIC],
    jaillit: [jaillit, PIC],
    confettis: [confettis, PIC],
    degringolade: [degringolade, PIC],
    coussin: [coussin, PIC],
    boing: [boing, PIC],
    pop: [pop, 0.6],
    harpe: [harpe, 0.6],
    rate: [rate, PIC],
    whoosh: [whoosh, 0.6],
  };
  const out: Record<string, number> = {};
  for (const [nom, [f, pic]] of Object.entries(S)) {
    const b = f();
    ecrireSfx(dir, nom, b, pic);
    if (!fs.existsSync(path.join(dir, `${nom}.wav`))) throw new Error(`Son « ${nom} » non écrit`);
    out[`sfx/commentateurs/${nom}.wav`] = Math.floor((b.length / SR) * 1000) / 1000;
  }
  return out;
}
