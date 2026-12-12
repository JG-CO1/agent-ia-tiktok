/**
 * Bruitages du Short humoristique « Poirville » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix intelligible — ni
 * enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant) : sirène cartoon « pin-pon », bips d'alarme, roulement mécanique
 * des poires-robots (roulettes sur les pavés, petit moteur), freinage, klaxon et moteur des scooters, sifflet d'agent, pas et course sur les
 * pavés, sonnerie de téléphone à l'ancienne, petite fanfare de marche ORIGINALE (grosse caisse, caisse claire, cuivres synthétiques), « bonk »
 * comique, « boing » de ressort, clochette de boutique, explosion cartoon, tiroir-caisse « kaching », fête (cotillon + langue de belle-mère),
 * papier de l'amende qui se déroule, gros bouton « clac », cloche de verre qui saute, croc de banane, foule (voyelles synthétiques, sans
 * parole), ambiance légère de ville (vent doux, oiseaux).
 * Générés par `npx tsx scripts/gen-sfx-poirville.ts` dans video/public/sfx/poirville/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, ajouter, att, bande, buf, chant, ecrireManifeste, ecrireSfx, expo, fondu, lisse, mf, reverbe, rng, sat, sin } from "./synth-numbers";

/** Plein air (place pavée) : réverbération courte, claire et lointaine. */
const dehors = (b: Float32Array, humide: number, decay = 0.55, queue = 0.25) => {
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
/** Petite cloche (partiels [rapport, amplitude, déclin]). */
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
/** Onde « cuivre » douce : dents de scie arrondies. */
const cuivre = (ph: number) => sat(((ph / TAU) % 1) * 2 - 1, 1.4) * 0.7 + Math.sin(ph) * 0.3;
const carre = (ph: number) => sat(Math.sin(ph), 4);

/** Sirène cartoon « pin-pon » (deux tons qui glissent), ≈ 1,7 s. */
function sirene() {
  const dur = 1.7;
  const per = 0.42;
  const b = osc(
    dur,
    (t) => {
      const u = (t % per) / per;
      const haut = Math.floor(t / per) % 2 === 0;
      const f0 = haut ? 960 : 720;
      const f1 = haut ? 720 : 960;
      return f1 + (f0 - f1) * (1 - lisse(Math.min(1, u * 5)));
    },
    (t) => att(t, 0.03) * (1 - lisse((t - dur + 0.2) / 0.2)) * 0.5,
    (ph) => sat(Math.sin(ph) + 0.3 * Math.sin(2 * ph), 1.6),
  );
  return fondu(dehors(b, 0.18, 0.6, 0.3), 0.003, 0.2);
}
/** Grande sirène qui monte et redescend (protocole POIRE MAXIMUM), ≈ 3,4 s : plusieurs voix légèrement désaccordées. */
function sireneLongue() {
  const dur = 3.4;
  const b = buf(dur);
  for (const [det, g] of [[1, 0.5], [1.012, 0.35], [0.5, 0.25]] as Array<[number, number]>) {
    ajouter(
      b,
      osc(dur, (t) => det * (520 + 520 * Math.sin(Math.PI * Math.min(1, t / 1.7)) ** 2 + 30 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.25) * (1 - lisse((t - dur + 0.6) / 0.6)) * g, (ph) => sat(Math.sin(ph), 2)),
      0,
    );
  }
  return fondu(dehors(b, 0.22, 0.65, 0.4), 0.01, 0.3);
}
/** Bips d'alarme : « bi-bip bi-bip » aigus et nets (≈ 0,9 s). */
function bip() {
  const b = buf(0.9);
  for (let k = 0; k < 4; k++) ajouter(b, osc(0.08, () => (k % 2 ? 1568 : 1319), (t) => att(t, 0.003) * (1 - lisse((t - 0.065) / 0.015)) * 0.45, carre), k * 0.11 + (k >= 2 ? 0.2 : 0));
  return fondu(dehors(b, 0.08), 0.001, 0.05);
}
/** Roulement mécanique d'une poire-robot : roulettes sur les pavés (cliquetis), petit moteur, servo qui siffle (≈ 1,4 s). */
function roule() {
  const dur = 1.4;
  const b = buf(dur);
  const r = rng(71011);
  for (let t0 = 0, k = 0; t0 < dur - 0.08; t0 += 0.045 + 0.02 * r(), k++) ajouter(b, eclat(0.03, 71020 + (k % 40), 900 + 1400 * r(), 1.3, 0.006), t0, 0.35 * (0.6 + 0.4 * r()));
  ajouter(b, osc(dur, (t) => 85 + 20 * Math.sin(TAU * 3 * t), () => 0.3, (ph) => sat(Math.sin(ph) + 0.4 * Math.sin(3 * ph), 2)), 0);
  ajouter(b, osc(dur, (t) => 620 + 280 * Math.min(1, t / 0.8), () => 0.06), 0);
  const env = (t: number) => att(t, 0.12) * (1 - lisse((t - dur + 0.3) / 0.3));
  for (let i = 0; i < b.length; i++) b[i] *= env(i / SR);
  return fondu(dehors(b, 0.08), 0.004, 0.1);
}
/** Freinage : petit crissement de pneus caoutchouc + « clonc » de la carrosserie qui oscille. */
function frein() {
  const b = buf(0.6);
  ajouter(b, osc(0.35, (t) => 1900 - 500 * t + 60 * Math.sin(TAU * 37 * t), (t) => att(t, 0.01) * (1 - lisse((t - 0.25) / 0.1)) * 0.22, (ph) => sat(Math.sin(ph), 2)), 0);
  ajouter(b, bande(0.35, 71041, () => 2600, 1.5, (t) => att(t, 0.01) * expo(t, 0.12) * 0.5), 0);
  ajouter(b, coup(0.2, 240, 120, 0.02, 0.05, 0.5), 0.3);
  return fondu(dehors(b, 0.08), 0.002, 0.06);
}
/** Klaxon de scooter « pouet pouet » (deux coups). */
function klaxon() {
  const b = buf(0.65);
  for (const t0 of [0, 0.26]) {
    const h = osc(0.2, () => 415, (t) => att(t, 0.006) * (1 - lisse((t - 0.16) / 0.04)) * 0.4, cuivre);
    ajouter(h, osc(0.2, () => 523, (t) => att(t, 0.006) * (1 - lisse((t - 0.16) / 0.04)) * 0.3, cuivre), 0);
    ajouter(b, h, t0);
  }
  return fondu(dehors(b, 0.1), 0.002, 0.05);
}
/** Moteur de scooter : pétarade douce qui accélère puis ralentit (≈ 1,6 s). */
function moteur() {
  const dur = 1.6;
  const b = buf(dur);
  let t0 = 0;
  let k = 0;
  while (t0 < dur - 0.06) {
    const rate = 22 + 18 * Math.sin(Math.PI * Math.min(1, t0 / dur));
    ajouter(b, coup(0.06, 140, 70, 0.01, 0.018, 0.6), t0);
    ajouter(b, eclat(0.02, 71060 + (k % 30), 800, 1.0, 0.005), t0, 0.2);
    t0 += 1 / rate;
    k++;
  }
  const env = (t: number) => att(t, 0.1) * (1 - lisse((t - dur + 0.35) / 0.35));
  for (let i = 0; i < b.length; i++) b[i] *= env(i / SR);
  return fondu(dehors(b, 0.08), 0.004, 0.1);
}
/** Sifflet d'agent (roulette) : son aigu trillé + souffle (≈ 0,8 s). */
function sifflet() {
  const dur = 0.8;
  const b = osc(dur, (t) => 2950 + 120 * Math.sin(TAU * 27 * t), (t) => att(t, 0.02) * (1 - lisse((t - 0.62) / 0.18)) * (0.65 + 0.35 * Math.sin(TAU * 27 * t)) * 0.5);
  ajouter(b, bande(dur, 71071, () => 3000, 1.6, (t) => att(t, 0.02) * (1 - lisse((t - 0.6) / 0.2)) * 0.3), 0);
  return fondu(dehors(b, 0.12), 0.003, 0.08);
}
/** Pas sur les pavés (deux variantes). */
function pas(v: number) {
  const b = coup(0.1, 170 + 20 * v, 90, 0.012, 0.025, 0.7);
  ajouter(b, eclat(0.04, 71081 + v, 1900 + 300 * v, 1.3, 0.01), 0, 0.7);
  ajouter(b, eclat(0.02, 71085 + v, 4200, 1.6, 0.004), 0.004, 0.25);
  return fondu(dehors(b, 0.06), 0.001, 0.04);
}
/** Sonnerie de téléphone à l'ancienne : deux salves de clochettes trillées (≈ 1,3 s). */
function sonnerie() {
  const b = buf(1.35);
  for (const s0 of [0, 0.62]) {
    for (let k = 0; k < 9; k++) ajouter(b, cl(k % 2 ? 1180 : 1050, 0.12, [[1, 0.5, 0.05], [2.7, 0.2, 0.03]], 0.6), s0 + k * 0.05);
  }
  return fondu(dehors(b, 0.06), 0.002, 0.08);
}
/** Petite fanfare de marche ORIGINALE (≈ 4,3 s) : grosse caisse, caisse claire, cymbale, mélodie de cuivres en do majeur. */
function fanfare() {
  const tempo = 0.25; // croche à 120 BPM
  const dur = 4.3;
  const b = buf(dur);
  // grosse caisse sur les temps, caisse claire sur les contretemps
  for (let k = 0; k < 16; k++) {
    const t0 = k * tempo * 2;
    if (t0 > dur - 0.3) break;
    ajouter(b, coup(0.3, 110, 50, 0.02, 0.09, 0.9), t0);
    ajouter(b, bande(0.12, 71100 + k, () => 2200, 0.9, (t) => att(t, 0.001) * expo(t, 0.035)), t0 + tempo, 0.5);
    ajouter(b, coup(0.08, 260, 180, 0.01, 0.02, 0.3), t0 + tempo);
  }
  ajouter(b, bande(1.2, 71131, () => 6500, 0.8, (t) => att(t, 0.002) * expo(t, 0.35) * 0.35), 0);
  // mélodie (notes MIDI, durées en croches) : une marche guillerette, originale
  const mel: Array<[number, number]> = [[67, 1], [72, 1], [72, 1], [74, 1], [76, 2], [72, 2], [74, 1], [76, 1], [77, 1], [76, 1], [74, 2], [67, 2], [69, 1], [71, 1], [72, 2], [79, 2]];
  let t = 0;
  for (const [n, d] of mel) {
    const dd = d * tempo;
    if (t > dur - 0.2) break;
    ajouter(b, osc(dd, () => mf(n), (u) => att(u, 0.015) * (1 - lisse((u - dd + 0.06) / 0.06)) * 0.32, cuivre), t);
    ajouter(b, osc(dd, () => mf(n - 12), (u) => att(u, 0.02) * (1 - lisse((u - dd + 0.06) / 0.06)) * 0.18, cuivre), t);
    t += dd;
  }
  // tuba : basse sur les temps
  const basses = [48, 55, 48, 55, 53, 48, 55, 43];
  for (let k = 0; k < 8; k++) ajouter(b, osc(0.4, () => mf(basses[k] - 12), (u) => att(u, 0.01) * expo(u, 0.2) * 0.35, cuivre), k * tempo * 2);
  const env = (u: number) => 1 - lisse((u - dur + 0.4) / 0.4);
  for (let i = 0; i < b.length; i++) b[i] *= env(i / SR);
  return fondu(dehors(b, 0.12, 0.6, 0.3), 0.002, 0.2);
}
/** « Bonk » comique : choc boisé qui descend + petit rebond. */
function impact() {
  const b = buf(0.6);
  ajouter(b, coup(0.3, 620, 140, 0.03, 0.07, 0.9), 0);
  ajouter(b, eclat(0.04, 71141, 1400, 1.0, 0.01), 0, 0.6);
  ajouter(b, coup(0.15, 320, 160, 0.02, 0.03, 0.35), 0.16);
  return fondu(dehors(b, 0.08), 0.001, 0.05);
}
/** « Boing » de ressort. */
function boing() {
  const dur = 0.8;
  const b = osc(dur, (t) => 160 + 260 * Math.min(1, t / 0.12) + 70 * Math.sin(TAU * 17 * t) * expo(t, 0.3), (t) => att(t, 0.004) * expo(t, 0.25) * 0.6, (ph) => sat(Math.sin(ph), 1.4));
  return fondu(dehors(b, 0.08), 0.002, 0.1);
}
/** Clochette de porte de boutique. */
function clochette() {
  const b = buf(1.4);
  const P: Array<[number, number, number]> = [[1, 0.55, 0.35], [2.32, 0.25, 0.22], [3.73, 0.12, 0.14]];
  ajouter(b, cl(2093, 0.9, P, 0.6), 0);
  ajouter(b, cl(2349, 0.8, P, 0.42), 0.16);
  ajouter(b, cl(2093, 0.7, P, 0.25), 0.34);
  return fondu(dehors(b, 0.12, 0.5, 0.2), 0.002, 0.2);
}
/** Explosion cartoon : gros « BOUM » rond, souffle, débris en blocs, étoiles qui tintent (≈ 2,2 s). */
function explosion() {
  const dur = 2.2;
  const b = buf(dur);
  ajouter(b, coup(0.9, 95, 32, 0.06, 0.32, 1.0), 0);
  ajouter(b, bande(1.4, 71151, (t) => 300 + 1600 * expo(t, 0.15), 0.7, (t) => att(t, 0.004) * expo(t, 0.3)), 0, 0.9);
  ajouter(b, eclat(0.06, 71153, 2500, 0.9, 0.02), 0, 0.6);
  const r = rng(71155);
  for (let k = 0; k < 14; k++) ajouter(b, coup(0.1, 220 + 200 * r(), 90, 0.01, 0.025, 0.35), 0.25 + 1.0 * Math.pow(r(), 0.9));
  for (let k = 0; k < 6; k++) ajouter(b, cl(2600 + 1400 * r(), 0.35, [[1, 0.25, 0.08]], 0.4), 0.35 + 0.9 * r());
  return fondu(dehors(b, 0.15, 0.6, 0.35), 0.001, 0.3);
}
/** Tiroir-caisse : clac du tiroir, puis cloche claire « kaching ». */
function kaching() {
  const b = buf(1.4);
  ajouter(b, coup(0.12, 520, 210, 0.01, 0.02, 0.6), 0);
  ajouter(b, eclat(0.04, 71161, 3000, 1.6, 0.008), 0, 0.7);
  ajouter(b, coup(0.12, 380, 160, 0.01, 0.03, 0.6), 0.13);
  ajouter(b, cl(2637, 1.1, [[1, 0.55, 0.45], [2.0, 0.22, 0.3], [2.76, 0.18, 0.25]], 0.7), 0.15);
  ajouter(b, cl(3520, 0.9, [[1, 0.35, 0.35], [2.0, 0.12, 0.2]], 0.5), 0.17);
  return fondu(dehors(b, 0.1, 0.5, 0.25), 0.001, 0.25);
}
/** Fête : cotillon « pop », langue de belle-mère « tuuut » (anche synthétique), pluie de papier (≈ 1,6 s). */
function fete() {
  const b = buf(1.6);
  ajouter(b, coup(0.15, 320, 90, 0.008, 0.04, 0.8), 0);
  ajouter(b, eclat(0.04, 71171, 1600, 0.8, 0.01), 0, 0.8);
  ajouter(b, osc(0.55, (t) => 560 + 60 * Math.min(1, t / 0.1) + 12 * Math.sin(TAU * 9 * t), (t) => att(t, 0.02) * (1 - lisse((t - 0.42) / 0.13)) * 0.3, (ph) => sat(Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph), 1.5)), 0.12);
  const r = rng(71173);
  for (let k = 0; k < 20; k++) ajouter(b, bande(0.05, 71180 + k, () => 3000 + 3500 * r(), 1.8, (t) => att(t, 0.004) * expo(t, 0.015)), 0.2 + 1.1 * Math.pow(r(), 0.8), 0.12 + 0.1 * r());
  return fondu(dehors(b, 0.12, 0.6, 0.25), 0.001, 0.15);
}
/** Le papier de l'amende qui se déroule jusqu'au sol : « frrrrt » qui accélère puis claque. */
function papier() {
  const dur = 0.95;
  const b = buf(dur);
  const r = rng(71201);
  let t0 = 0;
  let k = 0;
  while (t0 < 0.7) {
    ajouter(b, bande(0.03, 71210 + (k % 40), () => 1800 + 2600 * r(), 1.4, (t) => att(t, 0.003) * expo(t, 0.008)), t0, 0.4 + 0.2 * r());
    t0 += 0.045 * (1 - t0 * 0.9) + 0.005;
    k++;
  }
  ajouter(b, coup(0.12, 180, 90, 0.01, 0.03, 0.45), 0.72);
  ajouter(b, eclat(0.05, 71205, 1300, 1.0, 0.012), 0.72, 0.6);
  return fondu(dehors(b, 0.08), 0.002, 0.06);
}
/** Gros bouton rouge : « CLAC » mécanique + petit ressort. */
function clic() {
  const b = buf(0.45);
  ajouter(b, coup(0.12, 900, 300, 0.006, 0.02, 0.8), 0);
  ajouter(b, eclat(0.03, 71221, 3200, 1.4, 0.006), 0, 0.8);
  ajouter(b, osc(0.3, (t) => 420 + 90 * Math.sin(TAU * 24 * t), (t) => att(t, 0.004) * expo(t, 0.07) * 0.22), 0.03);
  return fondu(dehors(b, 0.06), 0.001, 0.05);
}
/** La cloche de verre qui saute : « tiiing » de verre + souffle. */
function verre() {
  const b = buf(0.9);
  ajouter(b, cl(3951, 0.8, [[1, 0.5, 0.3], [2.4, 0.2, 0.15], [4.1, 0.08, 0.08]], 0.6), 0);
  ajouter(b, cl(5274, 0.6, [[1, 0.25, 0.2]], 0.5), 0.015);
  ajouter(b, souffle(0.4, 71231, 3000, 900), 0.02, 0.35);
  return fondu(dehors(b, 0.1), 0.001, 0.15);
}
/** Croc dans la banane (doux, pâteux) + mâchouillement. */
function croque() {
  const b = buf(0.7);
  ajouter(b, eclat(0.05, 71241, 1400, 0.9, 0.012), 0, 0.6);
  ajouter(b, bande(0.08, 71243, () => 700, 0.8, (t) => att(t, 0.004) * expo(t, 0.025)), 0.01, 0.5);
  for (let k = 0; k < 3; k++) ajouter(b, bande(0.1, 71250 + k, () => 600 + 200 * k, 1.0, (t) => att(t, 0.02) * expo(t, 0.04)), 0.2 + k * 0.15, 0.3 * Math.pow(0.8, k));
  return fondu(b, 0.001, 0.06);
}
/**
 * Foule : grappe de voyelles synthétiques (aucun mot), chaque « voix » décalée en hauteur, en temps et en vibrato.
 * `courbe` : contour de hauteur commun (demi-tons en fonction de t/dur). Aucune parole : uniquement « oh », « ah », « mm ».
 */
function foule(dur: number, voyelle: string, courbe: (u: number) => number, graine: number, n = 9) {
  const b = buf(dur + 0.1);
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const base = 52 + 14 * r() + (k % 3 === 0 ? 10 : 0);
    const dt = 0.08 * r();
    const vib = 0.01 + 0.012 * r();
    const v = chant((t) => mf(base + courbe(Math.min(1, t / dur))), dur, voyelle, { vib, vibHz: 4 + 2 * r(), souffle: 0.08, amp: (t) => att(t, 0.12) * (1 - lisse((t - dur * 0.7) / (dur * 0.3))) });
    ajouter(b, v, dt, 0.45 + 0.25 * r());
  }
  return b;
}
/** « Ooooh » de foule étonnée. */
function fouleOh() {
  return fondu(dehors(foule(1.5, "oh", (u) => 5 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 3 * u, 71301, 10), 0.2, 0.6, 0.35), 0.01, 0.25);
}
/** Clameur joyeuse (chœur sans paroles, « ah » montant). */
function clameur() {
  const b = foule(1.5, "ah", (u) => 6 * Math.min(1, u * 3) - 2 * u, 71321, 12);
  const r = rng(71323);
  for (let k = 0; k < 14; k++) ajouter(b, bande(0.03, 71330 + k, () => 1800 + 1200 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.012)), 0.2 + 1.1 * r(), 0.3);
  return fondu(dehors(b, 0.22, 0.6, 0.35), 0.01, 0.25);
}
/** Murmure de foule (fond, ≈ 3 s), sans aucune parole. */
function murmure() {
  const dur = 3.0;
  const r = rng(71341);
  const b = buf(dur + 0.2);
  for (let k = 0; k < 8; k++) {
    const t0 = 0.4 * r();
    const d = 1.4 + 1.2 * r();
    const v = chant((t) => mf(48 + 8 * r() + 2 * Math.sin(TAU * (0.7 + 0.6 * r()) * t)), d, k % 2 ? "mm" : "oh", { vib: 0.02, vibHz: 5, souffle: 0.12, amp: (t) => att(t, 0.3) * (1 - lisse((t - d * 0.6) / (d * 0.4))) * (0.6 + 0.4 * Math.sin(TAU * 2.3 * t + k)) });
    ajouter(b, v, t0 + (k * dur) / 10, 0.35);
  }
  return fondu(dehors(b, 0.25, 0.6, 0.2), 0.2, 0.5);
}
/** Ambiance légère de ville (boucle de 6 s) : vent doux qui ondule, quelques oiseaux lointains. Jamais de silence total. */
function ambiance() {
  const dur = 6.0;
  const b = bande(dur, 71361, (t) => 420 + 160 * Math.sin((TAU * t) / dur) + 90 * Math.sin((TAU * 3 * t) / dur), 0.9, () => 0.5);
  const r = rng(71363);
  for (let k = 0; k < 7; k++) {
    const t0 = 0.3 + (k * (dur - 0.8)) / 7 + 0.3 * r();
    const f0 = 2600 + 1400 * r();
    for (let j = 0; j < 2 + Math.floor(2 * r()); j++) ajouter(b, osc(0.09, (t) => f0 + 900 * Math.sin(Math.PI * t / 0.09), (t) => att(t, 0.01) * (1 - lisse((t - 0.06) / 0.03)) * 0.1), t0 + j * 0.12);
  }
  // fondu périodique : début et fin identiques (boucle sans clic)
  const n = b.length;
  const f = Math.round(0.25 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    const a = b[i];
    const z = b[n - f + i];
    b[i] = a * g + z * (1 - g);
  }
  return b.subarray(0, n - f);
}

export function genererPoirville(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("sirene", sirene());
  w("sirene-longue", sireneLongue());
  w("bip", bip());
  w("roule", roule());
  w("frein", frein());
  w("klaxon", klaxon());
  w("moteur", moteur());
  w("sifflet", sifflet());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("sonnerie", sonnerie());
  w("fanfare", fanfare());
  w("impact", impact());
  w("boing", boing());
  w("clochette", clochette());
  w("explosion", explosion());
  w("kaching", kaching());
  w("fete", fete());
  w("papier", papier());
  w("clic", clic());
  w("verre", verre());
  w("croque", croque());
  w("foule-oh", fouleOh());
  w("clameur", clameur());
  w("murmure", murmure());
  w("ambiance", ambiance());
  ecrireManifeste(dir);
}
