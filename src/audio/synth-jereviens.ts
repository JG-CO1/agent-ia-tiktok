/**
 * Bruitages de « Je reviens » (humour) : 100 % synthétisés (déterministes, aucun échantillon externe), jamais de voix ni de rires.
 * Boing de ressort, bonk de la vitre, pas pressés et pas de bottes, sifflet à roulette qui monte et qui descend, clang métallique de la clé de 12,
 * tic et bips du décompte, sirène à deux tons (boucle), « fiou » du soulagement, grincement de chaise, ding de comptoir, pop, klaxon,
 * surgissement (swoosh), coup de tampon, sifflet de policier, fracas de chaise, tourbillon, trombone triste, bruit de goutte de sueur.
 * Générés par `npx tsx scripts/gen-sfx-jereviens.ts` dans video/public/sfx/jereviens/ (la musique « Numbers » est dans numbers/).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, filtreBande, periodique, sat, ecrireSfx, ecrireManifeste } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.4) => {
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

// ------------------------------------------------------------------ Comique
/** Le ressort : « boïng » avec battement de fréquence. */
function boing() {
  const b = osc(0.9, (t) => 170 + 480 * expo(t, 0.09) + 55 * Math.sin(TAU * 11 * t) * expo(t, 0.3), (t) => att(t, 0.003) * expo(t, 0.3) * 0.7, carre(1.6));
  ajouter(b, osc(0.9, (t) => 340 + 960 * expo(t, 0.09) + 110 * Math.sin(TAU * 11 * t) * expo(t, 0.3), (t) => att(t, 0.003) * expo(t, 0.22) * 0.3), 0);
  return fondu(b, 0.001, 0.08);
}
/** Le choc contre la porte vitrée : « bonk » sourd + tintement de vitre. */
function bonk() {
  const b = buf(1.1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(150 * (1 + 0.8 * expo(t, 0.03)), t) * expo(t, 0.09) * att(t, 0.001) * 0.9;
    b[i] += sin(98, t) * expo(t, 0.14) * 0.5;
    for (const [f, a, d] of [[1980, 0.16, 0.5], [2790, 0.12, 0.36], [3920, 0.08, 0.22], [1230, 0.1, 0.4]]) b[i] += sin(f * (1 + 0.004 * Math.sin(TAU * 5 * t)), t) * expo(t, d) * a * att(t, 0.003);
  }
  ajouter(b, bande(0.08, 70101, () => 1400, 1.2, (t) => expo(t, 0.012)), 0, 0.6);
  return fondu(salle(b, 0.12, 0.7, 0.3), 0.0005, 0.15);
}
/** Pas pressés : un pas (2 variantes). */
function pas(v: number) {
  const b = buf(0.22);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 118 : 96) * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.035) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.05, 70111 + v, () => (v ? 2900 : 2300), 1.6, (t) => expo(t, 0.009)), 0, 0.5);
  return fondu(b, 0.0005, 0.06);
}
/** Pas de bottes (le policier marche au pas) : plus lourd, avec un cliquetis de ceinture. */
function pasBottes(v: number) {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 86 : 72) * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.06) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.07, 70121 + v, () => (v ? 1900 : 1600), 1.4, (t) => expo(t, 0.014)), 0, 0.55);
  ajouter(b, bande(0.1, 70123 + v, () => 4200, 3, (t) => expo(t, 0.03)), 0.02, 0.18);
  return fondu(salle(b, 0.1, 0.7, 0.15), 0.0005, 0.1);
}
/** Petite course affolée : huit petits pas qui trottinent (1,0 s). */
function trotte() {
  const b = buf(1.1);
  const r = rng(70131);
  for (let k = 0; k < 9; k++) ajouter(b, pas(k % 2), k * 0.105 + r() * 0.01, 0.55 + 0.25 * r());
  return fondu(b, 0.001, 0.08);
}
/** Sifflet à roulette qui monte. */
function glissandoHaut() {
  const b = osc(0.95, (t) => 380 + 1700 * lisse(t / 0.85) + 24 * Math.sin(TAU * 7 * t), (t) => att(t, 0.02) * (1 - 0.3 * lisse((t - 0.7) / 0.2)) * 0.6);
  ajouter(b, osc(0.95, (t) => 760 + 3400 * lisse(t / 0.85), (t) => att(t, 0.02) * 0.1), 0);
  return fondu(b, 0.005, 0.1);
}
/** Sifflet à roulette qui descend (chute, déconfiture). */
function glissandoBas() {
  const b = osc(1.05, (t) => 2100 - 1750 * lisse(t / 0.95) + 20 * Math.sin(TAU * 6 * t), (t) => att(t, 0.01) * (1 - lisse((t - 0.85) / 0.2)) * 0.6);
  ajouter(b, osc(1.05, (t) => 4200 - 3500 * lisse(t / 0.95), (t) => att(t, 0.01) * 0.08), 0);
  return fondu(b, 0.003, 0.1);
}
/** Clang métallique de la clé de douze mètres. */
function clank() {
  const b = buf(1.7);
  const P: Array<[number, number, number]> = [[1, 1, 0.55], [2.76, 0.7, 0.4], [5.4, 0.5, 0.26], [8.93, 0.3, 0.16], [13.3, 0.18, 0.1], [0.5, 0.5, 0.7]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(262 * r, t) * a * expo(t, d) * att(t, 0.0008) * 0.35;
  }
  ajouter(b, bande(0.1, 70141, () => 3600, 1.1, (t) => expo(t, 0.012)), 0, 0.7);
  ajouter(b, bande(0.2, 70143, () => 900, 1.2, (t) => expo(t, 0.04)), 0, 0.4);
  return fondu(salle(b, 0.18, 0.8, 0.5), 0.0005, 0.25);
}
/** Clank plus court (la queue de la clé qui racle). */
function clankCourt() {
  const b = buf(0.8);
  const P: Array<[number, number, number]> = [[1, 1, 0.22], [2.76, 0.7, 0.14], [5.4, 0.45, 0.09], [8.93, 0.25, 0.06]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(330 * r, t) * a * expo(t, d) * att(t, 0.0006) * 0.4;
  }
  ajouter(b, bande(0.06, 70151, () => 4100, 1.1, (t) => expo(t, 0.01)), 0, 0.6);
  return fondu(b, 0.0005, 0.12);
}
/** Racle : la clé traînée sur le sol (boucle courte de 1,2 s). */
function racle() {
  const dur = 1.2;
  const n = Math.round(dur * SR);
  const r = rng(70161);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const f1 = periodique(src, (x) => filtreBande(x, 1800, 2.2));
  const f2 = periodique(src, (x) => filtreBande(x, 420, 1.1));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = f1[i] * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 3 * t))) * 0.5 + f2[i] * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 5 * t));
  }
  return b;
}
/** Bip du décompte (chiffre qui apparaît). */
function bip(f: number, dur = 0.16) {
  const b = osc(dur + 0.05, () => f, (t) => att(t, 0.002) * (t < dur ? 1 : expo(t - dur, 0.02)) * 0.7, carre(2.2));
  return fondu(b, 0.001, 0.02);
}
/** Tic de chronomètre (court, sec). */
function tic() {
  const b = buf(0.12);
  ajouter(b, bande(0.08, 70171, () => 3300, 2.4, (t) => expo(t, 0.012)), 0, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(1250, i / SR) * expo(i / SR, 0.012) * 0.5;
  return fondu(b, 0.0005, 0.03);
}
/** Dernier bip : long et grave (« zéro »). */
function bipFin() {
  const b = osc(0.8, () => 520, (t) => att(t, 0.003) * (t < 0.6 ? 1 : expo(t - 0.6, 0.06)) * 0.7, carre(2.4));
  ajouter(b, osc(0.8, () => 1040, (t) => att(t, 0.003) * (t < 0.6 ? 1 : expo(t - 0.6, 0.06)) * 0.2, carre(2)), 0);
  return fondu(b, 0.002, 0.04);
}
/** Sirène à deux tons (boucle de 1,6 s ; fréquences entières par demi-période : boucle sans clic). */
function alarme() {
  const b = osc(1.6, (t) => (Math.floor(t / 0.4) % 2 ? 950 : 700), () => 0.6, carre(3));
  for (let i = 0; i < b.length; i++) b[i] *= 0.75 + 0.25 * Math.cos(TAU * (i / SR) * 2.5);
  return b;
}
/** Début de l'alarme : déclic + montée (0,5 s). */
function alarmeDebut() {
  const b = osc(0.6, (t) => 300 + 650 * lisse(t / 0.45), (t) => att(t, 0.01) * (1 - lisse((t - 0.5) / 0.1)) * 0.6, carre(2.5));
  return fondu(b, 0.002, 0.05);
}
/** « Fiou » : sifflement de soulagement, descendant et soufflé. */
function fiou() {
  const dur = 0.8;
  const b = osc(dur, (t) => 2300 - 1100 * lisse(t / 0.7) + 40 * Math.sin(TAU * 6 * t), (t) => att(t, 0.04) * (1 - lisse((t - 0.4) / 0.4)) * 0.45);
  ajouter(b, bande(dur, 70181, (t) => 2400 - 1100 * lisse(t / 0.7), 2.5, (t) => att(t, 0.04) * (1 - lisse((t - 0.4) / 0.4)) * 0.5), 0);
  return fondu(b, 0.01, 0.1);
}
/** Grincement de chaise. */
function chaiseGrince() {
  const b = bande(0.7, 70191, (t) => 700 + 1100 * lisse(t / 0.45) + 160 * Math.sin(TAU * 17 * t), 5, (t) => att(t, 0.02) * (1 - lisse((t - 0.45) / 0.25)) * (0.6 + 0.4 * Math.sin(TAU * 13 * t)));
  ajouter(b, osc(0.7, (t) => 520 + 760 * lisse(t / 0.45), (t) => att(t, 0.02) * (1 - lisse((t - 0.45) / 0.25)) * 0.08, carre(2)), 0);
  return fondu(b, 0.005, 0.06);
}
/** Ding de comptoir (clochette). */
function ding() {
  const b = buf(1.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of [[1, 1, 0.55], [2.41, 0.4, 0.3], [4.1, 0.2, 0.15], [5.9, 0.1, 0.08]] as Array<[number, number, number]>) b[i] += sin(2093 * r, t) * a * expo(t, d) * att(t, 0.001) * 0.5;
  }
  return fondu(salle(b, 0.12, 0.8, 0.3), 0.0005, 0.2);
}
/** Pop (bulle, baguette qui s'envole, policier qui surgit). */
function pop() {
  const b = osc(0.22, (t) => 250 + 900 * expo(t, 0.018), (t) => att(t, 0.0008) * expo(t, 0.04) * 0.9);
  ajouter(b, bande(0.05, 70201, () => 3000, 1.2, (t) => expo(t, 0.01)), 0, 0.35);
  return fondu(b, 0.0005, 0.04);
}
/** Klaxon : deux tons nasillards (voiture de la file bloquée). */
function klaxon() {
  const dur = 0.5;
  const b = osc(dur, () => 330, (t) => att(t, 0.01) * (t < 0.36 ? 1 : expo(t - 0.36, 0.03)) * 0.5, scie);
  ajouter(b, osc(dur, () => 415, (t) => att(t, 0.01) * (t < 0.36 ? 1 : expo(t - 0.36, 0.03)) * 0.5, scie), 0);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.6) * (0.9 + 0.1 * Math.sin(TAU * 90 * (i / SR)));
  return fondu(b, 0.003, 0.03);
}
/** Surgissement : swoosh rapide + petit « fwip ». */
function surgit() {
  const b = bande(0.45, 70211, (t) => 300 + 3600 * lisse(t / 0.3), 1.2, (t) => att(t, 0.04) * expo(Math.max(0, t - 0.2), 0.07));
  ajouter(b, osc(0.2, (t) => 800 + 800 * lisse(t / 0.15), (t) => att(t, 0.003) * expo(t, 0.05) * 0.4), 0.1);
  return fondu(b, 0.003, 0.08);
}
/** Coup de tampon : choc mat + frottement de papier. */
function tampon() {
  const b = buf(0.4);
  for (let i = 0; i < b.length; i++) b[i] += sin(120 * (1 + 0.6 * expo(i / SR, 0.02)), i / SR) * expo(i / SR, 0.05) * att(i / SR, 0.001);
  ajouter(b, bande(0.09, 70221, () => 1800, 1.3, (t) => expo(t, 0.02)), 0, 0.6);
  return fondu(salle(b, 0.1, 0.7, 0.1), 0.0005, 0.1);
}
/** Sifflet de policier : une note perçante avec roulement (la bille). */
function sifflet(dur = 0.7) {
  const b = osc(dur, (t) => 2950 + 28 * Math.sin(TAU * 38 * t), (t) => att(t, 0.01) * (t < dur - 0.1 ? 1 : expo(t - (dur - 0.1), 0.03)) * 0.5);
  for (let i = 0; i < b.length; i++) b[i] *= 0.7 + 0.3 * Math.sin(TAU * 38 * (i / SR));
  ajouter(b, bande(dur, 70231, () => 3000, 3, (t) => att(t, 0.01) * (t < dur - 0.1 ? 1 : expo(t - (dur - 0.1), 0.03)) * 0.28), 0);
  return fondu(b, 0.005, 0.05);
}
/** Fracas d'une chaise qui s'écrase : planches qui claquent. */
function fracas() {
  const b = buf(1.3);
  const r = rng(70241);
  for (let k = 0; k < 7; k++) {
    const t0 = k * 0.07 + r() * 0.04;
    const f = 160 + r() * 420;
    for (let i = 0; i < Math.round(0.25 * SR); i++) {
      const t = i / SR;
      const j = Math.round(t0 * SR) + i;
      if (j < b.length) b[j] += sin(f, t) * expo(t, 0.035) * att(t, 0.001) * (0.8 - k * 0.07);
    }
    ajouter(b, bande(0.06, 70251 + k, () => 1000 + r() * 2000, 1.4, (t) => expo(t, 0.012)), t0, 0.5);
  }
  return fondu(salle(b, 0.15, 0.75, 0.25), 0.0005, 0.2);
}
/** Whoosh de la table : claque sourde (le policier frappe la table). */
function claqueTable() {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(110 * (1 + 0.5 * expo(t, 0.02)), t) * expo(t, 0.07) * att(t, 0.001) * 0.9 + sin(60, t) * expo(t, 0.12) * 0.4;
  }
  ajouter(b, bande(0.08, 70261, () => 1500, 1.2, (t) => expo(t, 0.02)), 0, 0.8);
  return fondu(salle(b, 0.12, 0.7, 0.2), 0.0005, 0.12);
}
/** Tourbillon : le policier court en rond autour du maire (2,6 s, vitesse qui monte puis stabilisée). */
function tourbillon() {
  const dur = 2.6;
  const b = bande(dur, 70271, (t) => 350 + 900 * lisse(t / 0.8) + 250 * Math.sin(TAU * 4.2 * t), 1.4, (t) => att(t, 0.05) * (0.7 + 0.3 * Math.sin(TAU * 4.2 * t)) * (1 - lisse((t - 2.2) / 0.4)) * 0.8);
  ajouter(b, osc(dur, (t) => 200 + 380 * lisse(t / 0.9), (t) => att(t, 0.05) * (1 - lisse((t - 2.2) / 0.4)) * 0.18, scie), 0);
  for (let k = 0; k < 20; k++) ajouter(b, pas(k % 2), 0.25 + k * 0.095, 0.4);
  return fondu(b, 0.01, 0.1);
}
/** Trombone triste : « wah wah wah waaah » descendant. */
function trombone() {
  const notes: Array<[number, number, number]> = [[0, 233, 0.38], [0.45, 220, 0.38], [0.9, 207, 0.38], [1.35, 196, 1.15]];
  const b = buf(2.7);
  for (const [t0, f, d] of notes) {
    const n = osc(d + 0.1, (t) => f * (1 + 0.012 * Math.sin(TAU * 5.5 * t) * lisse((t - 0.4) / 0.5)) * (t > d - 0.15 && d > 1 ? 1 - 0.08 * lisse((t - 0.9) / 0.25) : 1), (t) => att(t, 0.03) * (t < d ? 1 : expo(t - d, 0.03)) * 0.5, scie);
    // la sourdine qui fait « wah » : filtre qui s'ouvre puis se ferme
    let y = 0;
    for (let i = 0; i < n.length; i++) {
      const t = i / SR;
      const c = 500 + 1700 * Math.sin(Math.PI * Math.min(1, t / d)) ** 1.5;
      y += (1 - Math.exp((-TAU * c) / SR)) * (n[i] - y);
      n[i] = y * 1.6;
    }
    ajouter(b, n, t0, 0.8);
  }
  return fondu(salle(b, 0.12, 0.78, 0.4), 0.003, 0.15);
}
/** Goutte de sueur : « plic » mouillé (petit, discret). */
function goutte() {
  const b = osc(0.18, (t) => 1500 + 1700 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.04) * 0.6);
  return fondu(b, 0.0005, 0.04);
}
/** Gong comique du maire qui regarde sa montre : « ting » de montre. */
function tingMontre() {
  const b = buf(0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(3520, t) * expo(t, 0.22) * att(t, 0.001) * 0.5 + sin(3520 * 2.7, t) * expo(t, 0.09) * 0.2;
  }
  return fondu(b, 0.0005, 0.12);
}
/** Cadenas qui se ferme : cliquetis métallique sec + chaîne. */
function cadenas() {
  const b = buf(0.9);
  ajouter(b, bande(0.06, 70281, () => 3800, 2.4, (t) => expo(t, 0.01)), 0, 0.8);
  ajouter(b, bande(0.08, 70283, () => 2600, 2.4, (t) => expo(t, 0.015)), 0.12, 0.9);
  for (let k = 0; k < 6; k++) ajouter(b, bande(0.1, 70290 + k, () => 2000 + k * 380, 3, (t) => expo(t, 0.02)), 0.3 + k * 0.07, 0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(210, t) * expo(Math.max(0, t - 0.12), 0.1) * att(Math.max(0, t - 0.12), 0.001) * (t >= 0.12 ? 0.6 : 0);
  }
  return fondu(salle(b, 0.12, 0.72, 0.2), 0.0005, 0.15);
}
/** Porte qui s'ouvre à la volée et claque contre le mur. */
function porteClaque() {
  const b = buf(0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(86 * (1 + 0.6 * expo(t, 0.03)), t) * expo(t, 0.09) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.14, 70301, () => 900, 1.1, (t) => expo(t, 0.03)), 0, 0.8);
  ajouter(b, bande(0.06, 70303, () => 2400, 1.3, (t) => expo(t, 0.012)), 0.003, 0.5);
  return fondu(salle(b, 0.2, 0.78, 0.35), 0.0005, 0.2);
}
/** Étourdissement : petites notes qui tournent (cartoon). */
function etourdi() {
  const b = buf(1.6);
  const notes = [784, 988, 1175, 988, 784, 988, 1175, 1568];
  notes.forEach((f, k) => ajouter(b, osc(0.3, () => f, (t) => att(t, 0.003) * expo(t, 0.09) * 0.4), k * 0.14, 0.9 - k * 0.07));
  return fondu(b, 0.001, 0.1);
}
/** Cloche d'un tampon qui s'écrase : « patatras » de la porte vitrée (vitre qui vibre). */
function vitreVibre() {
  const b = buf(1.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(1650, t) * 0.5 + sin(2480, t) * 0.3 + sin(3300, t) * 0.2) * Math.sin(TAU * 18 * t) * expo(t, 0.35) * att(t, 0.01) * 0.5;
  }
  return fondu(b, 0.005, 0.2);
}
/** Murmure de passants qui retiennent leur souffle : « oooh » sans voix (souffle). */
function souffleFoule() {
  const b = bruit(1.2, 70311, (t) => 900 - 500 * lisse(t / 1.0), (t) => att(t, 0.2) * (1 - lisse((t - 0.7) / 0.5)) * 0.8);
  return fondu(b, 0.05, 0.2);
}
/** Ambiance de ville en plein jour : circulation lointaine et oiseaux (boucle de 8 s). */
function ville() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(70401);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (x) => filtreBande(x, 240, 0.8));
  const moy = periodique(src, (x) => filtreBande(x, 900, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + moy[i] * 0.14 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  // piaillements d'oiseaux (petits glissandos aigus aux instants fixes de la boucle)
  for (const [t0, f] of [[0.7, 3600], [1.3, 4000], [3.2, 3300], [3.55, 3700], [5.4, 4100], [6.9, 3500]] as Array<[number, number]>) {
    const o = osc(0.14, (t) => f + 900 * lisse(t / 0.1), (t) => att(t, 0.01) * expo(t, 0.05) * 0.06);
    ajouter(b, o, t0, 1);
  }
  return b;
}

export function genererJereviens(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("boing", boing(), 0.7);
  w("bonk", bonk(), 0.95);
  w("pas-a", pas(0), 0.65);
  w("pas-b", pas(1), 0.65);
  w("pas-botte-a", pasBottes(0), 0.75);
  w("pas-botte-b", pasBottes(1), 0.75);
  w("trotte", trotte(), 0.7);
  w("glissando-haut", glissandoHaut(), 0.55);
  w("glissando-bas", glissandoBas(), 0.55);
  w("clank", clank(), 0.9);
  w("clank-court", clankCourt(), 0.8);
  w("racle", racle(), 0.5);
  w("bip", bip(1500), 0.6);
  w("bip-haut", bip(2000), 0.6);
  w("bip-fin", bipFin(), 0.7);
  w("tic", tic(), 0.7);
  w("alarme", alarme(), 0.6);
  w("alarme-debut", alarmeDebut(), 0.6);
  w("fiou", fiou(), 0.55);
  w("chaise-grince", chaiseGrince(), 0.55);
  w("ding", ding(), 0.6);
  w("pop", pop(), 0.7);
  w("klaxon", klaxon(), 0.6);
  w("surgit", surgit(), 0.7);
  w("tampon", tampon(), 0.8);
  w("sifflet", sifflet(0.7), 0.6);
  w("sifflet-court", sifflet(0.28), 0.6);
  w("fracas", fracas(), 0.85);
  w("claque-table", claqueTable(), 0.9);
  w("tourbillon", tourbillon(), 0.7);
  w("trombone", trombone(), 0.6);
  w("goutte", goutte(), 0.5);
  w("ting-montre", tingMontre(), 0.5);
  w("cadenas", cadenas(), 0.8);
  w("porte-claque", porteClaque(), 0.9);
  w("etourdi", etourdi(), 0.5);
  w("vitre-vibre", vitreVibre(), 0.45);
  w("souffle-foule", souffleFoule(), 0.4);
  w("ville", ville(), 0.4);
  ecrireManifeste(dir);
}
