/**
 * Bruitages du Short humoristique « Le radar piéton » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix — ni enregistrée
 * ni imitée —, aucune imitation d'un morceau ou d'un son existant) : flash d'appareil, bip du radar, imprimante, déchirure, « paf », sifflet, pas,
 * dérapage, poubelle, envol de pigeons, ressort, vapeur, papier froissé, ding, moulinet, « zip », gyrophare, croc.
 * Générés par `npx tsx scripts/gen-sfx-radar.ts` dans video/public/sfx/radar/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, ajouter, att, bande, bruit, buf, ecrireManifeste, ecrireSfx, expo, fondu, lisse, reverbe, rng, sat, sin } from "./synth-numbers";

const rue = (b: Float32Array, humide: number, decay = 0.7, queue = 0.25) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.55);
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
const carre = (d: number) => (ph: number) => sat(Math.sin(ph), d);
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
const souffle = (dur: number, seed: number, h = 3000, bas = 450) => fondu(bande(dur, seed, (t) => bas + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9), 0.004, 0.06);

/** FLASH : déclic sec d'obturateur, « pchh » du flash, puis le sifflement aigu de recharge qui monte. */
function flash() {
  const b = buf(1.0);
  ajouter(b, eclat(0.02, 43001, 4200, 2.2, 0.004), 0, 0.9);
  ajouter(b, eclat(0.03, 43003, 2400, 1.6, 0.006), 0.035, 0.8);
  ajouter(b, bruit(0.25, 43005, (t) => 8000 * expo(t, 0.08) + 900, (t) => att(t, 0.002) * expo(t, 0.06) * 0.7), 0.002);
  ajouter(b, osc(0.85, (t) => 2600 + 4200 * lisse(t / 0.8), (t) => att(t, 0.05) * (1 - lisse((t - 0.55) / 0.3)) * 0.08), 0.1);
  return fondu(rue(b, 0.1, 0.6, 0.15), 0.001, 0.05);
}
/** Le radar : deux bips électroniques montants. */
function bip() {
  const b = buf(0.36);
  const n = (f: number) => osc(0.12, () => f, (t) => att(t, 0.003) * (t < 0.1 ? 1 : expo(t - 0.1, 0.006)) * 0.5, carre(1.6));
  ajouter(b, n(1320), 0);
  ajouter(b, n(1760), 0.17);
  return fondu(b, 0.002, 0.02);
}
/** L'imprimante du radar : « bzzt-bzzt » à aiguilles, puis la coupe du ticket. */
function impression(dur = 0.42) {
  const b = bande(dur, 43011, () => 2100, 2.6, (t) => att(t, 0.01) * (0.5 + 0.5 * Math.sign(Math.sin(TAU * 46 * t))) * (t < dur - 0.06 ? 1 : expo(t - (dur - 0.06), 0.015)) * 0.55);
  ajouter(b, osc(dur, () => 230, (t) => att(t, 0.01) * (t < dur - 0.06 ? 1 : expo(t - (dur - 0.06), 0.015)) * 0.12, carre(3)), 0);
  ajouter(b, eclat(0.04, 43013, 3800, 1.8, 0.008), dur - 0.05, 0.7);
  return fondu(b, 0.003, 0.03);
}
/** Le ticket est CRACHÉ : « thhp » rapide de papier. */
function crache() {
  const b = bande(0.2, 43021, (t) => 1800 + 4000 * lisse(t / 0.12), 1.3, (t) => att(t, 0.004) * expo(t, 0.05) * 0.8);
  ajouter(b, osc(0.12, (t) => 600 + 1500 * lisse(t / 0.1), (t) => att(t, 0.002) * expo(t, 0.04) * 0.25), 0);
  return fondu(b, 0.002, 0.03);
}
/** Déchirure de la souche (papier perforé). */
function souche(seed = 43031) {
  const dur = 0.18;
  const b = buf(dur);
  const r = rng(seed);
  for (let k = 0; k < 14; k++) ajouter(b, eclat(0.012, seed + k, 2400 + 2600 * r(), 2.5, 0.0025), (k / 14) * 0.13 + 0.004 * r(), 0.5 + 0.5 * r());
  ajouter(b, bruit(dur, seed + 50, () => 5000, (t) => att(t, 0.01) * expo(t, 0.06) * 0.25), 0);
  return fondu(b, 0.001, 0.03);
}
/** « PAF » : la contravention claquée sur le livreur. */
function paf() {
  const b = coup(0.22, 260, 105, 0.015, 0.04, 0.9);
  ajouter(b, eclat(0.08, 43041, 2100, 0.9, 0.016), 0, 1.0);
  ajouter(b, osc(0.12, (t) => 520 + 900 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.03) * 0.35), 0.04);
  return fondu(rue(b, 0.08, 0.6, 0.12), 0.001, 0.05);
}
/** Sifflet de police municipale : deux coups trillés. */
function sifflet() {
  const b = buf(0.95);
  const coupS = (dur: number) => {
    const e = (t: number) => att(t, 0.012) * (t < dur - 0.05 ? 1 : expo(t - (dur - 0.05), 0.015));
    const s = osc(dur, (t) => 3150 + 170 * Math.sign(Math.sin(TAU * 28 * t)), (t) => e(t) * 0.55);
    ajouter(s, bande(dur, 43051, () => 3600, 2, (t) => e(t) * 0.16), 0);
    return s;
  };
  ajouter(b, coupS(0.2), 0);
  ajouter(b, coupS(0.5), 0.3);
  return fondu(rue(b, 0.12, 0.65, 0.2), 0.004, 0.05);
}
/** Pas sur le pavé (deux variantes) et pas de course (plus sec). */
function pas(v: number, sec = false) {
  const b = coup(0.12, (sec ? 210 : 175) + 25 * v, 85, 0.012, sec ? 0.022 : 0.03, 0.8);
  ajouter(b, eclat(0.05, 43061 + v, 1800 + 300 * v, 1.2, sec ? 0.009 : 0.012), 0, 0.6);
  return fondu(rue(b, 0.08, 0.6, 0.12), 0.001, 0.05);
}
/** Dérapage de semelles sur le trottoir (crissement qui descend). */
function derapage() {
  const dur = 0.7;
  const e = (t: number) => att(t, 0.02) * (1 - lisse((t - 0.45) / 0.25));
  const b = bande(dur, 43071, (t) => 2600 - 1400 * (t / dur), 6, (t) => e(t) * 0.8);
  ajouter(b, osc(dur, (t) => 1750 - 700 * (t / dur) + 60 * Math.sin(TAU * 31 * t), (t) => e(t) * 0.12), 0);
  ajouter(b, bruit(dur, 43073, () => 900, (t) => e(t) * 0.3), 0);
  return fondu(b, 0.004, 0.05);
}
/** La poubelle renversée : coup métallique creux, couvercle qui roule. */
function poubelle() {
  const b = buf(1.1);
  ajouter(b, cl(310, 0.8, [[1, 0.5, 0.2], [1.47, 0.35, 0.14], [2.31, 0.25, 0.09], [3.7, 0.12, 0.05]], 0.6), 0);
  ajouter(b, coup(0.25, 160, 70, 0.02, 0.06, 0.8), 0);
  ajouter(b, eclat(0.06, 43081, 1500, 1, 0.02), 0, 0.6);
  for (let k = 0; k < 6; k++) ajouter(b, cl(620 + 40 * k, 0.12, [[1, 0.4, 0.03], [1.5, 0.2, 0.02]], 0.35 * (1 - k / 7)), 0.42 + k * (0.09 - k * 0.006));
  return fondu(rue(b, 0.1, 0.65, 0.2), 0.001, 0.08);
}
/** Envol de pigeons : battements d'ailes en rafale. */
function pigeons() {
  const dur = 1.0;
  const b = buf(dur);
  const r = rng(43091);
  for (let k = 0; k < 26; k++) {
    const t0 = 0.75 * Math.pow(r(), 1.6);
    ajouter(b, bande(0.06, 43100 + k, () => 900 + 900 * r(), 1.2, (t) => att(t, 0.006) * expo(t, 0.018)), t0, 0.3 + 0.4 * r());
  }
  return fondu(b, 0.002, 0.1);
}
/** « Boïng » cartoon (le saut de colère). */
function boing() {
  const b = osc(0.55, (t) => 180 + 140 * expo(t, 0.08) + 40 * Math.sin(TAU * 14 * t) * expo(t, 0.2), (t) => att(t, 0.003) * expo(t, 0.16) * 0.8, carre(1.3));
  return fondu(b, 0.002, 0.05);
}
/** La vapeur qui lui sort des oreilles (sifflet de bouilloire court). */
function vapeur() {
  const dur = 0.9;
  const e = (t: number) => att(t, 0.06) * (1 - lisse((t - 0.6) / 0.3));
  const b = bande(dur, 43111, () => 5200, 1.6, (t) => e(t) * 0.5);
  ajouter(b, osc(dur, (t) => 2300 + 300 * lisse(t / 0.4), (t) => e(t) * 0.18), 0);
  return fondu(b, 0.004, 0.05);
}
/** Papier froissé en boulette. */
function froisse() {
  const dur = 0.45;
  const b = buf(dur);
  const r = rng(43121);
  for (let k = 0; k < 30; k++) ajouter(b, eclat(0.01, 43130 + k, 1500 + 4000 * r(), 2, 0.002), 0.38 * r(), 0.3 + 0.6 * r());
  return fondu(b, 0.002, 0.04);
}
/** « Ding » comique (la mutation). */
function ding() {
  return fondu(rue(cl(1046, 1.3, [[1, 0.6, 0.5], [2, 0.2, 0.3], [3, 0.08, 0.2]], 0.5), 0.12, 0.8, 0.3), 0.004, 0.3);
}
/** Moulinet de jambes avant le départ (vrombissement cartoon). */
function moulinet() {
  const dur = 0.75;
  const b = osc(dur, (t) => 70 + 120 * lisse(t / 0.7), (t) => att(t, 0.05) * (0.6 + 0.4 * Math.sin(TAU * (14 + 20 * t) * t)) * (1 - lisse((t - 0.62) / 0.13)) * 0.6, carre(2.4));
  ajouter(b, bande(dur, 43141, (t) => 500 + 1200 * t, 1.5, (t) => att(t, 0.05) * (1 - lisse((t - 0.62) / 0.13)) * 0.3), 0);
  return fondu(b, 0.004, 0.04);
}
/** « Zip » : il file comme une flèche. */
function zip() {
  return souffle(0.42, 43151, 5200, 900);
}
/** Vol de papier (les amendes qui reviennent). */
function vol() {
  return souffle(0.24, 43161, 3800, 1200);
}
/** Gyrophare : « ouin-ouin » court et discret. */
function gyro() {
  const dur = 1.2;
  const b = osc(dur, (t) => 720 + 230 * (0.5 - 0.5 * Math.cos(TAU * 1.7 * t)), (t) => att(t, 0.04) * (1 - lisse((t - 0.95) / 0.25)) * 0.4, carre(1.8));
  return fondu(b, 0.004, 0.05);
}
/** Croc dans la pizza (croûte croustillante). */
function croc() {
  const b = buf(0.3);
  const r = rng(43171);
  for (let k = 0; k < 9; k++) ajouter(b, eclat(0.015, 43180 + k, 1200 + 2400 * r(), 1.5, 0.004), 0.12 * r(), 0.5 + 0.5 * r());
  ajouter(b, coup(0.12, 140, 80, 0.02, 0.03, 0.4), 0);
  return fondu(b, 0.001, 0.04);
}
/** Boîte attrapée au vol : « pof » de carton. */
function pof() {
  const b = coup(0.2, 170, 80, 0.025, 0.045, 0.8);
  ajouter(b, bruit(0.1, 43191, () => 1300, (t) => att(t, 0.003) * expo(t, 0.025) * 0.5), 0);
  return fondu(b, 0.002, 0.05);
}
/** Saut par-dessus le banc : petit souffle + réception. */
function hop() {
  const b = buf(0.6);
  ajouter(b, souffle(0.3, 43201, 2600, 500), 0, 0.6);
  ajouter(b, pas(1, true), 0.38, 1.1);
  return fondu(b, 0.002, 0.05);
}
/** Le policier se fige, aveuglé : acouphène cartoon (sinus aigu qui s'éteint). */
function aveugle() {
  return fondu(osc(1.1, () => 3900, (t) => att(t, 0.01) * expo(t, 0.35) * 0.3), 0.002, 0.1);
}

export function genererRadar(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("flash", flash());
  w("bip", bip());
  w("impression", impression());
  w("impression-lente", impression(1.25));
  w("crache", crache());
  w("souche", souche());
  w("souche-b", souche(43301));
  w("paf", paf());
  w("sifflet", sifflet());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("course-a", pas(2, true));
  w("course-b", pas(3, true));
  w("derapage", derapage());
  w("poubelle", poubelle());
  w("pigeons", pigeons());
  w("boing", boing());
  w("vapeur", vapeur());
  w("froisse", froisse());
  w("ding", ding());
  w("moulinet", moulinet());
  w("zip", zip());
  w("vol", vol());
  w("gyro", gyro());
  w("croc", croc());
  w("pof", pof());
  w("hop", hop());
  w("aveugle", aveugle());
  ecrireManifeste(dir);
}
