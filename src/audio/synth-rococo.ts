/**
 * Bruitages du Short humoristique « Rococo » (monde « ville RP » façon gameplay) : 100 % synthétisés (déterministes, aucun échantillon externe,
 * aucune voix enregistrée, aucune imitation de morceau existant : uniquement des bruitages cartoon courts).
 * Pas, arrêt « chtonk », grillons, tching de pose, whooshs, zoom, pop, boing, klaxons, voiture qui passe, glissades, frappes synchro, bras, demi-tour,
 * tchak de pose collective, ding de recrutement, slurp de café, colis, bonk, frein de bus, porte, acclamation synthétique, sirène inventée, gyrophare,
 * portière, radio, lunettes, velcro, sting de révélation, saut, grand écart, applaudissements, ambiance de ville (boucle) + freinage, bulle de chat, sifflet.
 * Générés par `npx tsx scripts/gen-sfx-rococo.ts` dans video/public/sfx/rococo/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, passeBas, reverbe, filtreBande, periodique, sat, ecrireSfx, ecrireManifeste } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
/** Oscillateur à fréquence variable (phase intégrée). */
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
const scie = (ph: number) => {
  const x = (((ph / TAU) % 1) + 1) % 1;
  return 2 * x - 1;
};
const tri = (ph: number) => {
  const x = (((ph / TAU) % 1) + 1) % 1;
  return 4 * Math.abs(x - 0.5) - 1;
};
function passeBasVar(b: Float32Array, c: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * c(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
/** Cloche à partiels [rapport, amplitude, constante de temps]. */
function cl(f: number, dur: number, P: Array<[number, number, number]>, vol = 0.5) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(f * r, t) * a * expo(t, d) * att(t, 0.001) * vol;
  }
  return b;
}
/** Petit éclat de bruit filtré (clic, frappe). */
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
/** Coup sourd : sinus dont la hauteur retombe. */
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);

// ------------------------------------------------------------------ Pas, frappes, mouvements
/** Pas cartoon rapide (2 variantes). */
function pas(v: number) {
  const b = coup(0.17, v ? 190 : 150, v ? 100 : 82, 0.018, 0.032, 0.8);
  ajouter(b, eclat(0.04, 81001 + v, v ? 3400 : 2700, 1.8, 0.007), 0, 0.42);
  ajouter(b, osc(0.04, () => (v ? 1150 : 920), (t) => att(t, 0.0005) * expo(t, 0.008) * 0.25), 0);
  return fondu(b, 0.002, 0.03);
}
/** Arrêt net « chtonk » + petit grincement de semelle. */
function arret() {
  const b = coup(0.5, 210, 70, 0.025, 0.07, 0.95);
  ajouter(b, eclat(0.08, 81011, 2600, 1.4, 0.014), 0, 0.8);
  ajouter(b, osc(0.2, (t) => 1100 + 900 * lisse(t / 0.12) + 40 * Math.sin(TAU * 38 * t), (t) => att(t, 0.01) * (1 - lisse((t - 0.12) / 0.07)) * 0.16), 0.1);
  return fondu(salle(b, 0.08, 0.7, 0.08), 0.002, 0.08);
}
/** Silence gênant : deux grillons qui se répondent. */
function grillon() {
  const b = buf(2.2);
  const pulse = (f: number, t0: number, nb: number, gain: number) => {
    for (let k = 0; k < nb; k++) {
      const p = osc(0.03, () => f, (t) => Math.sin((Math.PI * Math.min(1, t / 0.028))) ** 2 * 0.5);
      for (let i = 0; i < p.length; i++) p[i] += sin(f * 2, i / SR) * 0.06 * Math.sin((Math.PI * Math.min(1, i / SR / 0.028))) ** 2;
      ajouter(b, p, t0 + k * 0.046, gain);
    }
  };
  for (let g = 0; g < 4; g++) pulse(3900, 0.12 + g * 0.5, 3, 0.8);
  for (let g = 0; g < 3; g++) pulse(4400, 0.39 + g * 0.62, 2, 0.6);
  return fondu(b, 0.003, 0.05);
}
/** Glissade latérale : deux semelles qui glissent (2 coups). */
function glissadePas() {
  const b = buf(0.55);
  for (const [t0, g] of [[0, 1], [0.27, 0.9]] as Array<[number, number]>) {
    ajouter(b, bande(0.16, 81021 + t0 * 10, (t) => 2800 - 1500 * lisse(t / 0.14), 1.0, (t) => att(t, 0.02) * expo(t, 0.05) * 0.7), t0, g);
    ajouter(b, coup(0.1, 150, 90, 0.015, 0.025, 0.55), t0 + 0.11, g);
  }
  return fondu(b, 0.002, 0.05);
}
/** Deux frappes de pied synchronisées (nettes, un peu lourdes). */
function pasSynchro() {
  const b = buf(0.44);
  for (const t0 of [0, 0.23]) {
    ajouter(b, coup(0.16, 160, 66, 0.02, 0.04, 0.95), t0);
    ajouter(b, eclat(0.04, 81031 + t0 * 100, 2300, 1.5, 0.008), t0, 0.7);
    ajouter(b, eclat(0.04, 81033 + t0 * 100, 4200, 1.8, 0.005), t0 + 0.002, 0.3);
  }
  return fondu(b, 0.002, 0.05);
}
/** Mouvement de bras « fwip ». */
function bras() {
  const dur = 0.28;
  const b = bande(dur, 81041, (t) => 1300 + 3200 * Math.sin((Math.PI * Math.min(1, t / dur)) * 0.9), 1.3, (t) => att(t, 0.045) * (1 - lisse((t - 0.13) / 0.13)) * 0.9);
  ajouter(b, osc(dur, (t) => 900 + 1900 * lisse(t / 0.14), (t) => att(t, 0.02) * (1 - lisse((t - 0.12) / 0.1)) * 0.09), 0);
  return fondu(b, 0.003, 0.04);
}
/** Virevolte : whoosh tournant + grincement de semelle + réception. */
function demiTour() {
  const dur = 0.65;
  const b = bande(dur, 81051, (t) => 900 + 2200 * Math.sin(Math.PI * Math.min(1, t / 0.42)), 1.2, (t) => att(t, 0.06) * (1 - lisse((t - 0.32) / 0.12)) * (0.7 + 0.3 * Math.sin(TAU * 21 * t)));
  ajouter(b, osc(0.1, (t) => 2500 - 1000 * lisse(t / 0.08), (t) => att(t, 0.005) * (1 - lisse((t - 0.05) / 0.05)) * 0.18), 0.4);
  ajouter(b, coup(0.15, 170, 85, 0.02, 0.04, 0.8), 0.47);
  ajouter(b, eclat(0.04, 81053, 2800, 1.6, 0.008), 0.47, 0.45);
  return fondu(b, 0.003, 0.06);
}
/** Pose collective synchronisée « tchak ». */
function poseTchak() {
  const b = buf(0.34);
  [0, 0.004, 0.009].forEach((d, k) => ajouter(b, eclat(0.07, 81061 + k, 2200 + 450 * k, 1.5, 0.013), d, 0.65));
  ajouter(b, coup(0.2, 190, 90, 0.02, 0.045, 0.85), 0);
  ajouter(b, osc(0.1, () => 860, (t) => att(t, 0.0006) * expo(t, 0.02) * 0.28), 0);
  return fondu(salle(b, 0.07, 0.65, 0.05), 0.002, 0.06);
}
/** Saut : ressort qui monte puis réception. */
function saut() {
  const b = osc(0.34, (t) => 230 + 720 * lisse(t / 0.25) + 22 * Math.sin(TAU * 12 * t), (t) => att(t, 0.004) * (1 - lisse((t - 0.2) / 0.1)) * 0.55, carre(1.4));
  ajouter(b, eclat(0.05, 81071, 1800, 1.1, 0.012), 0, 0.5);
  const out = new Float32Array(Math.round(0.62 * SR));
  out.set(b);
  ajouter(out, coup(0.18, 150, 62, 0.02, 0.04, 0.85), 0.4);
  ajouter(out, eclat(0.04, 81073, 1600, 1.4, 0.009), 0.4, 0.5);
  return fondu(out, 0.002, 0.07);
}
/** Grand écart : glissade, choc, puis couinement de jouet (non vocal). */
function split() {
  const out = buf(1.15);
  ajouter(out, bande(0.34, 81081, (t) => 3000 - 2100 * lisse(t / 0.3), 1.0, (t) => att(t, 0.03) * (1 - lisse((t - 0.22) / 0.12)) * 0.55), 0);
  ajouter(out, osc(0.5, (t) => 1700 - 1350 * lisse(t / 0.45), (t) => att(t, 0.02) * (1 - lisse((t - 0.4) / 0.1)) * 0.38, tri), 0);
  ajouter(out, coup(0.3, 120, 48, 0.03, 0.08, 0.95), 0.5);
  ajouter(out, eclat(0.08, 81083, 1500, 1.1, 0.02), 0.5, 0.7);
  ajouter(out, osc(0.34, (t) => 1000 + 800 * lisse(t / 0.1) - 520 * lisse((t - 0.12) / 0.16) + 18 * Math.sin(TAU * 27 * t), (t) => att(t, 0.004) * expo(t, 0.13) * 0.5, carre(1.6)), 0.6);
  return fondu(out, 0.002, 0.1);
}

// ------------------------------------------------------------------ Whoosh, zoom, pop, boing
function whoosh(dur: number, seed: number, h = 3000) {
  const b = bande(dur, seed, (t) => 450 + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9);
  return fondu(b, 0.004, 0.08);
}
/** Zoom rapide « vrrrip ». */
function zoom() {
  const b = bande(0.5, 81101, (t) => 400 + 4300 * lisse(t / 0.4) ** 1.5, 1.4, (t) => att(t, 0.05) * (t < 0.4 ? 1 : expo(t - 0.4, 0.02)) * 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] *= 0.62 + 0.38 * Math.sin(TAU * (60 * t + 140 * t * t));
  }
  ajouter(b, osc(0.42, (t) => 220 + 2600 * lisse(t / 0.38), (t) => att(t, 0.03) * (t < 0.38 ? 1 : 0) * 0.12, scie), 0);
  ajouter(b, eclat(0.04, 81103, 3600, 2, 0.007), 0.4, 0.6);
  return fondu(b, 0.003, 0.04);
}
function pop() {
  const b = osc(0.2, (t) => 280 + 950 * expo(t, 0.017), (t) => att(t, 0.0008) * expo(t, 0.038) * 0.9);
  ajouter(b, eclat(0.05, 81111, 3200, 1.2, 0.01), 0, 0.35);
  return fondu(b, 0.0008, 0.04);
}
function boing() {
  const b = osc(0.8, (t) => 160 + 500 * expo(t, 0.08) + 50 * Math.sin(TAU * 10 * t) * expo(t, 0.28), (t) => att(t, 0.003) * expo(t, 0.26) * 0.7, carre(1.6));
  ajouter(b, osc(0.8, (t) => 320 + 1000 * expo(t, 0.08) + 100 * Math.sin(TAU * 10 * t) * expo(t, 0.28), (t) => att(t, 0.003) * expo(t, 0.2) * 0.28), 0);
  return fondu(b, 0.002, 0.08);
}

// ------------------------------------------------------------------ Voitures
/** Corne cartoon « pouet » : deux tons desaccordés, la hauteur remonte à l'attaque. */
function corne(dur: number, f: number) {
  const b = buf(dur);
  const p1 = osc(dur, (t) => f * (1 + 0.07 * expo(t, 0.03)), (t) => att(t, 0.008) * (t < dur - 0.06 ? 1 : expo(t - (dur - 0.06), 0.02)) * 0.5, carre(2.4));
  const p2 = osc(dur, (t) => f * 1.26 * (1 + 0.07 * expo(t, 0.03)), (t) => att(t, 0.008) * (t < dur - 0.06 ? 1 : expo(t - (dur - 0.06), 0.02)) * 0.4, carre(2.4));
  ajouter(b, p1, 0);
  ajouter(b, p2, 0);
  return passeBasVar(b, () => 2400);
}
function klaxon() {
  return fondu(corne(0.5, 400), 0.004, 0.06);
}
function klaxonDouble() {
  const b = buf(0.85);
  ajouter(b, corne(0.24, 400), 0);
  ajouter(b, corne(0.36, 450), 0.34);
  return fondu(b, 0.004, 0.06);
}
/** Voiture qui passe : moteur qui descend (effet Doppler) + bruit de roulement. */
function voiturePasse() {
  const dur = 2.2;
  const env = (t: number) => Math.exp(-(((t - 1.0) / 0.45) ** 2));
  const b = osc(dur, (t) => 135 - 62 * lisse((t - 0.55) / 0.9), (t) => env(t) * 0.5, scie);
  ajouter(b, osc(dur, (t) => 270 - 124 * lisse((t - 0.55) / 0.9), (t) => env(t) * 0.2), 0);
  passeBasVar(b, (t) => 450 + 800 * env(t));
  ajouter(b, bruit(dur, 81121, (t) => 800 + 1700 * env(t), (t) => env(t) * 0.55), 0);
  return fondu(b, 0.01, 0.06);
}
/** Freinage cartoon : crissement qui descend. */
function freinage() {
  const dur = 0.9;
  const b = osc(dur, (t) => 1500 - 800 * lisse(t / 0.8) + 30 * Math.sin(TAU * 17 * t), (t) => att(t, 0.03) * (1 - lisse((t - 0.65) / 0.22)) * 0.35, scie);
  passeBasVar(b, () => 3200);
  ajouter(b, bande(dur, 81131, (t) => 2200 - 900 * lisse(t / 0.8), 5, (t) => att(t, 0.03) * (1 - lisse((t - 0.65) / 0.22)) * 0.6), 0);
  ajouter(b, coup(0.2, 130, 70, 0.04, 0.07, 0.35), 0.72);
  return fondu(b, 0.004, 0.08);
}
/** Portière : « clac » du loquet puis choc de tôle. */
function portiere() {
  const b = buf(0.5);
  ajouter(b, eclat(0.04, 81141, 3000, 2, 0.004), 0, 0.8);
  ajouter(b, coup(0.25, 130, 62, 0.025, 0.06, 0.95), 0.012);
  ajouter(b, cl(690, 0.35, [[1, 0.5, 0.07], [2.7, 0.28, 0.045], [4.1, 0.12, 0.03]], 0.4), 0.012);
  ajouter(b, eclat(0.03, 81143, 3400, 2.4, 0.004), 0.1, 0.35);
  return fondu(salle(b, 0.07, 0.65, 0.05), 0.002, 0.08);
}
/** Sirène de police inventée : lamentation montante-descendante (3 s). */
function sirene() {
  const dur = 3;
  const b = osc(dur, (t) => 950 - 300 * Math.cos(TAU * t * 1.0) + 14 * Math.sin(TAU * 6 * t), (t) => att(t, 0.03) * (1 - lisse((t - 2.75) / 0.25)) * 0.7, carre(2));
  ajouter(b, osc(dur, (t) => 1425 - 450 * Math.cos(TAU * t * 1.0), (t) => att(t, 0.03) * (1 - lisse((t - 2.75) / 0.25)) * 0.12), 0);
  return fondu(passeBasVar(b, () => 3200), 0.004, 0.05);
}
/** Gyrophare : tic-tic électrique. */
function gyrophare() {
  const b = buf(0.85);
  for (let k = 0; k < 6; k++) {
    const t0 = k * 0.12;
    const haut = k % 2 === 1;
    ajouter(b, eclat(0.04, 81151 + k, haut ? 3700 : 2900, 2.4, 0.005), t0, 0.9);
    ajouter(b, osc(0.04, () => (haut ? 1900 : 1500), (t) => att(t, 0.0005) * expo(t, 0.009) * 0.35), t0);
    ajouter(b, eclat(0.03, 81161 + k, 6000, 2, 0.003), t0 + 0.014, 0.3);
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(100, t) * 0.04 * (1 - lisse((t - 0.7) / 0.1)) * att(t, 0.01);
  }
  return fondu(b, 0.002, 0.06);
}
/** Radio : grésillement, bip de début et de fin. */
function radio() {
  const dur = 1.15;
  const r = rng(81171);
  const pas = Math.round(0.022 * SR);
  const gates: number[] = [];
  for (let i = 0; i < Math.ceil((dur * SR) / pas) + 2; i++) gates.push(0.35 + 0.65 * r());
  const b = bande(dur, 81173, (t) => 1700 + 500 * Math.sin(TAU * 3 * t), 0.9, (t) => att(t, 0.01) * (t < 0.95 ? 0.7 : 0.7 * expo(t - 0.95, 0.04)));
  for (let i = 0; i < b.length; i++) b[i] *= gates[Math.floor(i / pas)];
  ajouter(b, osc(0.07, () => 1000, (t) => att(t, 0.004) * (1 - lisse((t - 0.05) / 0.02)) * 0.4), 0.02);
  ajouter(b, osc(0.07, () => 1400, (t) => att(t, 0.004) * (1 - lisse((t - 0.05) / 0.02)) * 0.4), 0.92);
  return fondu(b, 0.003, 0.05);
}
/** Coup de sifflet de policier (bille qui roule : trille). */
function sifflet() {
  const dur = 0.75;
  const b = osc(dur, (t) => 2850 + 110 * Math.sin(TAU * 34 * t), (t) => att(t, 0.02) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.55);
  ajouter(b, osc(dur, (t) => 5700 + 200 * Math.sin(TAU * 34 * t), (t) => att(t, 0.02) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.08), 0);
  ajouter(b, bande(dur, 81181, () => 3400, 2, (t) => att(t, 0.015) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.15), 0);
  return fondu(b, 0.004, 0.06);
}

// ------------------------------------------------------------------ Objets, bruits du quotidien
/** Tching de la pose de superstar : éclat métallique + paillettes. */
function poseTching() {
  const dur = 1.2;
  const b = cl(1760, dur, [[1, 1, 0.38], [2.4, 0.5, 0.2], [3.9, 0.3, 0.12], [1.5, 0.28, 0.25]], 0.5);
  ajouter(b, eclat(0.1, 81201, 6500, 1.0, 0.018), 0, 0.5);
  const r = rng(81203);
  for (let k = 0; k < 14; k++) {
    const t0 = 0.03 + r() * 0.5;
    const f = 3000 + r() * 3200;
    ajouter(b, osc(0.2, () => f, (t) => att(t, 0.001) * expo(t, 0.04) * 0.3), t0, 0.35 + 0.5 * r() * (1 - t0));
  }
  return fondu(salle(b, 0.12, 0.8, 0.2), 0.001, 0.2);
}
/** Ding de recrutement : deux notes cristallines montantes. */
function recrue() {
  const b = buf(1.1);
  ajouter(b, cl(1175, 0.9, [[1, 1, 0.28], [2.01, 0.28, 0.14], [3.0, 0.1, 0.08]], 0.5), 0);
  ajouter(b, cl(1760, 0.9, [[1, 1, 0.4], [2.01, 0.3, 0.2], [3.0, 0.12, 0.1]], 0.5), 0.1);
  return fondu(salle(b, 0.12, 0.78, 0.2), 0.001, 0.2);
}
/** Slurp de café : succion mouillée, claquement de lèvres, gorgée. */
function cafeSlurp() {
  const b = bande(0.75, 81211, (t) => 650 + 1350 * lisse(t / 0.6) + 240 * Math.sin(TAU * 9 * t), 2.2, (t) => att(t, 0.03) * (1 - lisse((t - 0.55) / 0.15)) * (0.6 + 0.4 * Math.sin(TAU * 13 * t + 1)));
  ajouter(b, osc(0.7, (t) => 350 + 600 * lisse(t / 0.6) + 40 * Math.sin(TAU * 11 * t), (t) => att(t, 0.03) * (1 - lisse((t - 0.5) / 0.15)) * 0.1), 0);
  const out = buf(1.05);
  out.set(b);
  ajouter(out, osc(0.05, (t) => 300 + 800 * expo(t, 0.012), (t) => att(t, 0.0005) * expo(t, 0.015) * 0.45), 0);
  ajouter(out, osc(0.2, (t) => 210 - 120 * lisse(t / 0.14), (t) => att(t, 0.004) * expo(t, 0.05) * 0.6), 0.78);
  ajouter(out, bande(0.1, 81213, () => 600, 1.4, (t) => att(t, 0.004) * expo(t, 0.03)), 0.78, 0.4);
  return fondu(out, 0.003, 0.08);
}
/** Colis : froissement de carton. */
function colis() {
  const dur = 0.65;
  const b = buf(dur);
  const r = rng(81221);
  for (let k = 0; k < 80; k++) {
    const t0 = Math.pow(r(), 0.8) * (dur - 0.08);
    const dens = 0.35 + 0.65 * Math.sin((Math.PI * t0) / dur);
    ajouter(b, eclat(0.025, 81223 + k, 1800 + r() * 3600, 2.4, 0.004 + 0.004 * r()), t0, (0.25 + 0.75 * r()) * dens);
  }
  ajouter(b, bande(dur, 81222, () => 1400, 0.8, (t) => att(t, 0.05) * (1 - lisse((t - 0.45) / 0.18)) * 0.12), 0);
  return fondu(b, 0.003, 0.06);
}
/** Colis qui tombe : « bonk » creux + petit rebond. */
function colisTombe() {
  const b = buf(0.55);
  ajouter(b, coup(0.3, 190, 66, 0.035, 0.075, 0.95), 0);
  ajouter(b, cl(320, 0.3, [[1, 0.5, 0.06], [1.62, 0.3, 0.045], [2.35, 0.2, 0.035]], 0.5), 0);
  ajouter(b, eclat(0.05, 81231, 1900, 1.1, 0.012), 0, 0.8);
  ajouter(b, coup(0.2, 220, 80, 0.03, 0.05, 0.9), 0.2, 0.45);
  ajouter(b, cl(360, 0.2, [[1, 0.5, 0.04], [1.62, 0.3, 0.03]], 0.4), 0.2, 0.4);
  return fondu(salle(b, 0.07, 0.65, 0.05), 0.002, 0.1);
}
/** Frein de bus : soupir d'air comprimé. */
function busFrein() {
  const dur = 1.3;
  const b = bande(dur, 81241, (t) => 5200 - 2300 * lisse(t / 1.0), 0.75, (t) => att(t, 0.02) * (t < 0.15 ? 1 : expo(t - 0.15, 0.4)) * 0.9);
  ajouter(b, eclat(0.06, 81243, 1500, 1.0, 0.012), 0, 0.5);
  ajouter(b, osc(0.3, (t) => 1250 - 520 * lisse(t / 0.28), (t) => att(t, 0.02) * (1 - lisse((t - 0.2) / 0.1)) * (0.6 + 0.4 * Math.sin(TAU * 18 * t)) * 0.07), 0);
  return fondu(b, 0.003, 0.2);
}
/** Porte de maison qui claque. */
function porteMaison() {
  const b = buf(0.7);
  ajouter(b, coup(0.4, 115, 52, 0.04, 0.09, 1), 0);
  ajouter(b, eclat(0.12, 81251, 1100, 1.0, 0.022), 0, 0.9);
  ajouter(b, cl(330, 0.4, [[1, 0.45, 0.08], [1.8, 0.25, 0.06], [2.6, 0.15, 0.04]], 0.5), 0);
  ajouter(b, eclat(0.04, 81253, 3000, 2.2, 0.005), 0.11, 0.35);
  return fondu(salle(b, 0.09, 0.7, 0.1), 0.001, 0.15);
}
/** Lunettes de soleil qu'on retire : « shiing » métallique. */
function lunettes() {
  const b = bande(0.55, 81261, (t) => 3500 + 4500 * lisse(t / 0.3), 1.6, (t) => att(t, 0.02) * (1 - lisse((t - 0.2) / 0.2)) * 0.6);
  ajouter(b, osc(0.5, (t) => 2600 + 2600 * lisse(t / 0.3), (t) => att(t, 0.015) * expo(t, 0.14) * 0.22), 0);
  ajouter(b, cl(3520, 0.25, [[1, 1, 0.05], [2.7, 0.3, 0.03]], 0.3), 0.3);
  return fondu(b, 0.003, 0.1);
}
/** Uniforme qui s'ouvre : bande velcro. */
function dechire() {
  const dur = 0.85;
  const b = buf(dur);
  const r = rng(81271);
  let t0 = 0.02;
  let k = 0;
  while (t0 < 0.62) {
    ajouter(b, eclat(0.014, 81273 + k, 2400 + r() * 1800, 1.5, 0.003), t0, (0.5 + 0.5 * r()) * att(t0, 0.06) * (1 - 0.5 * lisse((t0 - 0.4) / 0.2)));
    t0 += 0.007 + 0.004 * r();
    k++;
  }
  ajouter(b, bande(0.65, 81272, () => 2800, 0.8, (t) => att(t, 0.05) * (1 - lisse((t - 0.45) / 0.18)) * 0.17), 0);
  ajouter(b, eclat(0.06, 81274, 1800, 1.2, 0.012), 0.63, 0.45);
  return fondu(b, 0.003, 0.08);
}
/** Bulle de chat : petit « blip-bloup ». */
function bulle() {
  const b = buf(0.3);
  ajouter(b, osc(0.1, (t) => 650 + 600 * lisse(t / 0.05), (t) => att(t, 0.002) * expo(t, 0.03) * 0.8), 0);
  ajouter(b, osc(0.12, (t) => 1000 + 800 * lisse(t / 0.05), (t) => att(t, 0.002) * expo(t, 0.035) * 0.7), 0.085);
  return fondu(b, 0.002, 0.06);
}

// ------------------------------------------------------------------ Foule, révélation
/** Petite acclamation synthétique « ouaaah » (bruit formanté + nappe, aucune voix réelle). */
function fouleOuah() {
  const dur = 1.5;
  const env = (t: number) => att(t, 0.3) * (1 - lisse((t - 0.9) / 0.55)) * (1 + 0.25 * Math.sin(TAU * 7.5 * t));
  const f1 = bande(dur, 81301, (t) => 420 + 380 * lisse(t / 0.5), 3, (t) => env(t) * 1.0);
  const f2 = bande(dur, 81303, (t) => 850 + 600 * lisse(t / 0.5), 3, (t) => env(t) * 0.55);
  const f3 = bande(dur, 81305, () => 2400, 1.5, (t) => env(t) * 0.18);
  const nappe = buf(dur);
  [220, 222.5, 330, 332, 440].forEach((f, k) => ajouter(nappe, osc(dur, (t) => f * (1 + 0.07 * lisse(t / 0.4)) * (1 + 0.004 * Math.sin(TAU * (5 + k) * t)), (t) => env(t) * 0.08, tri), 0));
  passeBasVar(nappe, () => 1100);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) b[i] = f1[i] + f2[i] + f3[i] + nappe[i];
  ajouter(b, osc(0.35, (t) => 1900 + 900 * lisse(t / 0.25), (t) => att(t, 0.02) * (1 - lisse((t - 0.2) / 0.12)) * 0.05), 0.35);
  return fondu(b, 0.005, 0.15);
}
/** Applaudissements : claquements aléatoires, la densité monte puis retombe (2 s). */
function applaudissements() {
  const dur = 2;
  const b = buf(dur);
  const r = rng(81311);
  const d = (t: number) => att(t, 0.3) * (1 - lisse((t - 1.35) / 0.6));
  let t = 0.01;
  let k = 0;
  while (t < dur - 0.08) {
    ajouter(b, bande(0.04, 81313 + k, () => 1000 + r() * 2600, 1.0 + r(), (u) => expo(u, 0.005 + 0.005 * r())), t, (0.3 + 0.7 * r()) * (0.25 + 0.75 * d(t)));
    t += -Math.log(1 - r()) / (30 + 190 * d(t));
    k++;
  }
  ajouter(b, bande(dur, 81312, () => 1500, 0.8, (u) => d(u) * 0.05), 0);
  return fondu(b, 0.01, 0.1);
}
/** Sting de la révélation : cluster dissonant, puis accord éclatant tenu avec scintillement (~1,5 s). */
function revelation() {
  const b = buf(1.35);
  const accord = (fs: number[], t0: number, d: number, vol: number, coupe: number) => {
    for (const f of fs) {
      const n = osc(d + 0.25, () => f, (t) => att(t, 0.012) * (t < d ? 1 : expo(t - d, 0.1)) * 0.4, scie);
      passeBasVar(n, (t) => 500 + coupe * Math.min(1, t / 0.1));
      ajouter(b, n, t0, vol);
    }
  };
  ajouter(b, coup(0.4, 110, 42, 0.12, 0.2, 0.9), 0);
  accord([220, 233, 311, 370], 0, 0.17, 0.7, 1100);
  accord([196, 247, 294, 392, 587], 0.27, 0.8, 0.9, 2200);
  ajouter(b, cl(1568, 0.9, [[1, 0.6, 0.35], [2.01, 0.25, 0.15]], 0.3), 0.27);
  ajouter(b, bande(0.6, 81331, () => 5500, 1.0, (t) => att(t, 0.01) * expo(t, 0.2) * 0.12), 0.27);
  return fondu(salle(b, 0.12, 0.78, 0.2), 0.002, 0.25);
}

// ------------------------------------------------------------------ Ambiance
/** Ville en plein jour : circulation lointaine douce et quelques oiseaux (boucle de 8 s, sans raccord). */
function ville() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(81401);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (x) => filtreBande(x, 200, 0.8));
  const moy = periodique(src, (x) => filtreBande(x, 700, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t + 0.5)) + moy[i] * 0.12 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  // adoucit le fond (pas de souffle aigu) : passe-bas appliqué sur le signal périodique, donc le raccord de boucle reste exact
  const doux = periodique(b, (x) => {
    passeBas(x, () => 1800);
  });
  b.set(doux);
  const chant = (t0: number, f: number, nb: number, cad: number) => {
    for (let k = 0; k < nb; k++) ajouter(b, osc(0.11, (t) => f * (1 + 0.04 * k) + 700 * lisse(t / 0.08), (t) => att(t, 0.012) * expo(t, 0.04) * 0.05), t0 + k * cad, 1);
  };
  chant(0.9, 3300, 2, 0.14);
  chant(2.7, 3000, 3, 0.12);
  chant(4.6, 3600, 2, 0.16);
  chant(6.4, 3200, 3, 0.13);
  return fondu(b, 0.003, 0.003);
}

export function genererRococo(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("ville", ville());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("arret", arret());
  w("grillon", grillon());
  w("pose-tching", poseTching());
  w("whoosh", whoosh(0.7, 81101 + 1000));
  w("whoosh-long", whoosh(1.2, 81101 + 1010, 3400));
  w("zoom", zoom());
  w("pop", pop());
  w("boing", boing());
  w("klaxon", klaxon());
  w("klaxon-double", klaxonDouble());
  w("voiture-passe", voiturePasse());
  w("glissade-pas", glissadePas());
  w("pas-synchro", pasSynchro());
  w("bras", bras());
  w("demi-tour", demiTour());
  w("pose-tchak", poseTchak());
  w("recrue", recrue());
  w("cafe-slurp", cafeSlurp());
  w("colis", colis());
  w("colis-tombe", colisTombe());
  w("bus-frein", busFrein());
  w("porte-maison", porteMaison());
  w("foule-ouah", fouleOuah());
  w("sirene", sirene());
  w("gyrophare", gyrophare());
  w("portiere", portiere());
  w("radio", radio());
  w("lunettes", lunettes());
  w("dechire", dechire());
  w("revelation", revelation());
  w("saut", saut());
  w("split", split());
  w("applaudissements", applaudissements());
  // Ajouts (non listés dans la régie) : freinage de la voiture de police, bulle de chat RP, sifflet du policier.
  w("freinage", freinage());
  w("bulle", bulle());
  w("sifflet", sifflet());
  ecrireManifeste(dir);
}
