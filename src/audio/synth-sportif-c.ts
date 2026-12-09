/**
 * Synthèse locale du lieu « arene » (documentaire « La vie de Michael Jordan racontée façon Roblox ») : ambiances de salle, foule sans parole ni chant articulé, ballon, baskets,
 * filet et cercle, béquilles, sifflet et sirène, flashs, confettis, projecteurs qui s'allument et s'éteignent, carillons de trophées, vestiaire, téléphone, ombre grave.
 * Aucune voix, aucune musique : uniquement des bruits et des textures. Déterministe (graines fixes). Réutilise les primitives de synth-numbers.ts.
 */
import {
  SR, TAU, PARTIELS_CHAUDE, aigu, ajouter, att, avecReverbe, bande, bruit, buf, cloche, expo, fondu, lisse, nappe, passeBas, passeHaut, rng, sin,
} from "./synth-numbers";

/** Boucle sans coupure : la fin est fondue sous le début. */
export function boucle(b: Float32Array, xf = 0.8) {
  const n = Math.round(xf * SR);
  const out = b.slice(0, b.length - n);
  for (let i = 0; i < n; i++) {
    const w = i / n;
    out[i] = b[i] * w + b[b.length - n + i] * (1 - w);
  }
  return out;
}
const env = (t: number, d: number, a = 0.01) => att(t, a) * lisse((d - t) / 0.12);

// ====================================================================== AMBIANCES
/** Grande salle vide : bourdonnement de ventilation, souffle large, réverbération diffuse. */
export function salleVide(dur = 9.5) {
  const b = bruit(dur, 4101, () => 520, () => 0.5);
  const c = bande(dur, 4102, (t) => 160 + 40 * Math.sin(0.7 * t), 0.7, () => 0.9);
  const h = buf(dur);
  for (let i = 0; i < h.length; i++) {
    const t = i / SR;
    h[i] = (sin(58, t) * 0.5 + sin(116, t, 1) * 0.28 + sin(174, t, 2) * 0.1) * (0.7 + 0.3 * sin(0.37, t));
  }
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.6 + c[i] * 0.5 + h[i] * 0.25;
  return boucle(b, 1.0);
}
/** Murmure d'une foule assise : bandes médiums modulées lentement, aucune syllabe. */
export function murmure(dur = 9) {
  const b = buf(dur);
  const r = rng(4201);
  for (let k = 0; k < 9; k++) {
    const f0 = 260 + r() * 1700;
    const vit = 0.15 + r() * 0.4;
    const ph = r() * TAU;
    ajouter(b, bande(dur, 4210 + k, (t) => f0 * (1 + 0.15 * Math.sin(vit * 2 * t + ph)), 0.9 + r(), (t) => 0.35 + 0.35 * Math.sin(vit * t * TAU * 0.5 + ph) ** 2), 0, 0.5);
  }
  ajouter(b, bruit(dur, 4290, () => 900, () => 0.25), 0, 1);
  return boucle(b, 1.0);
}
/** Foule debout qui gronde (ambiance continue) : plus fournie, plus aiguë, avec des vagues. */
export function foulePleine(dur = 9) {
  const b = buf(dur);
  const r = rng(4301);
  for (let k = 0; k < 12; k++) {
    const f0 = 350 + r() * 2300;
    const vit = 0.2 + r() * 0.5;
    const ph = r() * TAU;
    ajouter(b, bande(dur, 4310 + k, (t) => f0 * (1 + 0.2 * Math.sin(vit * 2 * t + ph)), 0.8 + r(), (t) => 0.5 + 0.4 * Math.sin(vit * t * TAU * 0.5 + ph) ** 2), 0, 0.5);
  }
  ajouter(b, bruit(dur, 4390, () => 1500, () => 0.35), 0, 1);
  ajouter(b, aigu(dur, 4391, () => 0.04), 0, 1);
  return boucle(b, 1.0);
}
/** Clameur qui monte puis retombe (un but, une victoire) : bruit médium en vague, sans parole. */
export function clameur(dur = 4.6, force = 1) {
  const b = buf(dur);
  const e = (t: number) => lisse(t / (dur * 0.28)) * lisse((dur - t) / (dur * 0.55)) ** 1.3;
  ajouter(b, bande(dur, 4401, (t) => 700 + 700 * lisse(t / 1.2), 0.7, (t) => e(t)), 0, 1.0 * force);
  ajouter(b, bande(dur, 4402, (t) => 1800 + 900 * Math.sin(t * 1.3), 0.8, (t) => e(t) * 0.7), 0, 0.8 * force);
  ajouter(b, bruit(dur, 4403, () => 400, (t) => e(t)), 0, 0.5 * force);
  const r = rng(4404);
  for (let k = 0; k < 24; k++) {
    const t0 = r() * dur * 0.8;
    ajouter(b, bande(0.6, 4410 + k, () => 700 + r() * 1100, 6, (t) => expo(t, 0.15) * att(t, 0.03)), t0, 0.18 * e(t0) * force);
  }
  return fondu(b, 0.01, 0.5);
}
/** Salle qui se tait d'un coup : soupir de foule qui s'effondre. */
export function foulePlonge(dur = 2.8) {
  const b = buf(dur);
  ajouter(b, bande(dur, 4501, (t) => 1200 * expo(t, 0.9) + 220, 0.7, (t) => expo(t, 0.7) * att(t, 0.02)), 0, 1);
  ajouter(b, bruit(dur, 4502, (t) => 800 * expo(t, 0.6) + 120, (t) => expo(t, 0.5) * 0.6), 0, 1);
  return fondu(b, 0.005, 0.4);
}
/** Applaudissements nourris (boucle) : milliers de petits claquements. */
export function applaudissements(dur = 8, densite = 1) {
  const b = buf(dur);
  const r = rng(4601);
  const n = Math.round(dur * 520 * densite);
  for (let k = 0; k < n; k++) {
    const t0 = r() * dur;
    ajouter(b, bande(0.05, 4602 + (k % 90), () => 1500 + r() * 2600, 2.2, (t) => expo(t, 0.006) * att(t, 0.0005)), t0, 0.12 + 0.2 * r());
  }
  ajouter(b, bruit(dur, 4603, () => 1300, () => 0.32), 0, 1);
  return boucle(b, 0.9);
}
/** Vent d'altitude : souffle large qui monte (caméra qui s'élève). */
export function ventMonte(dur = 6.5) {
  const b = buf(dur);
  const e = (t: number) => lisse(t / (dur * 0.7)) * lisse((dur - t) / 1.0);
  ajouter(b, bande(dur, 4701, (t) => 260 + 2400 * lisse(t / dur), 0.7, (t) => e(t)), 0, 1);
  ajouter(b, bruit(dur, 4702, (t) => 300 + 900 * lisse(t / dur), (t) => e(t) * 0.6), 0, 0.8);
  return fondu(b, 0.05, 0.5);
}
/** Souffle d'aube dans une grande verrière : air léger et grave, très doux (boucle). */
export function souffleAube(dur = 9) {
  const b = buf(dur);
  ajouter(b, bande(dur, 4801, (t) => 900 + 300 * Math.sin(0.6 * t), 0.6, () => 0.5), 0, 1);
  ajouter(b, bruit(dur, 4802, () => 240, () => 0.5), 0, 1);
  return boucle(b, 1.2);
}
/** Néon de vestiaire : ronflement à 100 Hz et harmoniques (boucle à cycles entiers). */
export function neon(dur = 4) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(100, t) * 0.5 + sin(200, t, 1) * 0.3 + sin(300, t, 2) * 0.18 + sin(500, t, 0.5) * 0.06;
  }
  ajouter(b, bande(dur, 4901, () => 4800, 4, () => 0.05), 0, 1);
  return b;
}
/** Grave sourd et lent : l'ombre, la perte, l'obstacle (boucle). Pas de mélodie. */
export function graveSombre(dur = 10) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(55, t) * 0.6 + sin(82.5, t, 1.3) * 0.34 + sin(110.4, t, 0.4) * 0.2) * (0.75 + 0.25 * sin(0.2, t)) + sin(27.5, t) * 0.4;
  }
  ajouter(b, bruit(dur, 5001, () => 140, () => 0.12), 0, 1);
  return b;
}
/** Houle d'espoir : accord ouvert qui s'élargit (air et harmoniques), pas une mélodie. */
export function espoir(dur = 6) {
  const n = nappe([196, 293.7, 392, 587.3, 784], dur, { att: 2.4, rel: 1.6, coupe: 2200, voix: 3, detune: 9, vol: 0.9, graine: 51 });
  const a = bande(dur + 1.6, 5101, (t) => 700 + 2800 * lisse(t / dur), 0.7, (t) => lisse(t / (dur * 0.7)) * lisse((dur + 1.6 - t) / 1.4) * 0.5);
  ajouter(n, a, 0, 0.8);
  return fondu(n, 0.1, 0.6);
}
/** Ronronnement électrique des huit projecteurs allumés (boucle). */
export function projecteurs(dur = 4) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(120, t) * 0.4 + sin(240, t, 0.7) * 0.2 + sin(360, t, 1.4) * 0.1;
  }
  ajouter(b, bande(dur, 5201, () => 3600, 3, () => 0.04), 0, 1);
  return b;
}

// ====================================================================== BALLON, PARQUET, JOUEURS
/** Rebond de ballon sur un parquet : choc mat + corps résonnant. */
export function rebond(v: number, seed: number) {
  const d = 0.5;
  const b = buf(d);
  const f = 120 + 18 * v;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(f * (1 + 0.5 * expo(t, 0.02)), t) * expo(t, 0.06) * 0.9 + sin(f * 2.7, t, 1) * expo(t, 0.03) * 0.25;
  }
  ajouter(b, bande(d, seed, () => 1100, 1.2, (t) => expo(t, 0.012) * att(t, 0.0005)), 0, 0.5);
  ajouter(b, bande(d, seed + 1, () => 260, 2, (t) => expo(t, 0.04) * att(t, 0.0008)), 0, 0.7);
  return fondu(b, 0.0004, 0.08);
}
/** Dribble rapide : cinq rebonds qui se resserrent (course balle au pied de joueur). */
export function dribbleRafale() {
  const d = 2.2;
  const b = buf(d);
  for (let k = 0; k < 5; k++) ajouter(b, rebond(0.6 + 0.2 * (k % 2), 5300 + k * 3), k * 0.38, 0.8 - 0.05 * k);
  return fondu(b, 0.001, 0.2);
}
/** Filet : froissement bref de cordelette au passage du ballon. */
export function filet() {
  const d = 0.7;
  const b = bande(d, 5401, (t) => 3600 - 1600 * t, 1.1, (t) => lisse(t / 0.03) * expo(t, 0.14));
  ajouter(b, bande(d, 5402, () => 1500, 0.9, (t) => lisse(t / 0.04) * expo(t, 0.2)), 0, 0.55);
  return fondu(b, 0.002, 0.2);
}
/** Cercle qui vibre : cliquetis métallique qui s'éteint. */
export function cercle() {
  const d = 1.4;
  const b = buf(d);
  for (const [f, a, tau] of [[430, 1, 0.35], [790, 0.55, 0.24], [1330, 0.4, 0.17], [2150, 0.2, 0.1], [3300, 0.1, 0.07]] as const) {
    for (let i = 0; i < b.length; i++) b[i] += a * sin(f * (1 + 0.003 * Math.sin(40 * i / SR)), i / SR, f) * expo(i / SR, tau) * 0.6;
  }
  ajouter(b, aigu(0.03, 5501, (t) => expo(t, 0.004)), 0, 0.5);
  return fondu(b, 0.0003, 0.3);
}
/** Dunk : choc grave sur le cercle + panneau + vibration. */
export function dunk() {
  const d = 1.8;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(62 * (1 + 0.6 * expo(t, 0.05)), t) * expo(t, 0.16) * 1.0 + sin(118, t, 1) * expo(t, 0.09) * 0.4;
  }
  ajouter(b, bande(d, 5601, () => 1500, 1, (t) => expo(t, 0.02) * att(t, 0.0004)), 0, 0.7);
  ajouter(b, cercle(), 0.02, 0.8);
  return fondu(b, 0.0004, 0.4);
}
/** Crissement de basket sur le parquet. */
export function crissement(seed: number) {
  const d = 0.22;
  const b = buf(d);
  const f0 = 1500 + seed * 140;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = f0 * (1 + 0.45 * lisse(t / 0.12));
    b[i] = sin(f, t) * 0.5 * lisse(t / 0.01) * lisse((d - t) / 0.06) * (0.7 + 0.3 * sin(60, t));
  }
  ajouter(b, bande(d, 5701 + seed, (t) => f0 * 1.6 * (1 + 0.4 * t), 3, (t) => lisse(t / 0.01) * lisse((d - t) / 0.08)), 0, 0.5);
  return fondu(b, 0.003, 0.05);
}
/** Pas d'un joueur sur parquet (semelle + léger écho de la salle). */
export function pas(seed: number, lourd = false) {
  const d = 0.3;
  const b = buf(d);
  const f = lourd ? 72 : 95 + 14 * seed;
  for (let i = 0; i < b.length; i++) b[i] = sin(f, i / SR) * expo(i / SR, 0.045) * 0.8;
  ajouter(b, bande(d, 5801 + seed, () => 700 + 260 * seed, 1.2, (t) => expo(t, 0.02) * att(t, 0.0008)), 0, 0.8);
  ajouter(b, bande(d, 5810 + seed, () => 2600, 1.6, (t) => expo(t, 0.008) * att(t, 0.0005)), 0, 0.3);
  const out = avecReverbe(fondu(b, 0.0005, 0.05), lourd ? 0.55 : 0.2, 0.9, 0.84, 0.5);
  return out;
}
/** Course de plusieurs pas rapides (accompagne une contre-attaque). */
export function course(seed: number) {
  const d = 1.4;
  const b = buf(d);
  for (let k = 0; k < 7; k++) ajouter(b, pas((k + seed) % 3), 0.05 + k * 0.19, 0.55 + 0.15 * (k % 2));
  return fondu(b, 0.002, 0.2);
}
/** Béquille : pointe en caoutchouc qui frappe le parquet, puis tube qui résonne. */
export function bequille(seed: number) {
  const d = 0.55;
  const b = buf(d);
  const f = 210 + seed * 28;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * 0.5 + sin(f * 2.4, t, 1) * 0.3) * expo(t, 0.09) + sin(88, t) * expo(t, 0.05) * 0.5;
  }
  ajouter(b, bande(d, 5901 + seed, () => 1800, 1.3, (t) => expo(t, 0.01) * att(t, 0.0005)), 0, 0.5);
  return avecReverbe(fondu(b, 0.0005, 0.12), 0.4, 0.9, 0.84, 0.5);
}
/** Craquement sourd d'un os qui lâche, suivi d'un silence : bref, sec, inquiétant. */
export function os() {
  const d = 1.4;
  const b = buf(d);
  ajouter(b, aigu(0.04, 6001, (t) => expo(t, 0.006)), 0, 0.9);
  ajouter(b, bande(0.2, 6002, () => 2300, 2, (t) => expo(t, 0.02) * att(t, 0.0004)), 0, 0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(78 * (1 + 0.5 * expo(t, 0.04)), t) * expo(t, 0.12) * 0.8;
  }
  return avecReverbe(fondu(b, 0.0003, 0.3), 0.35, 1.0, 0.82, 0.5);
}
/** Ballon qu'on pose au centre : petit rebond amorti qui s'éteint. */
export function ballePose() {
  const d = 1.6;
  const b = buf(d);
  for (const [t0, g] of [[0, 0.6], [0.34, 0.3], [0.58, 0.16], [0.74, 0.08]] as const) ajouter(b, rebond(0.4, 6101 + Math.round(t0 * 100)), t0, g);
  return avecReverbe(fondu(b, 0.001, 0.3), 0.4, 1.2, 0.85, 0.4);
}
/** Ballon qui roule tout seul sur le parquet (fin de scène) : grondement qui ralentit. */
export function balleRoule() {
  const d = 2.4;
  const b = buf(d);
  ajouter(b, bande(d, 6201, (t) => 150 + 60 * expo(t, 0.9), 1, (t) => lisse(t / 0.2) * expo(t, 0.95) * (0.6 + 0.4 * Math.sin(TAU * (7 - 3 * t / d) * t) ** 2)), 0, 1);
  return fondu(b, 0.01, 0.4);
}
/** Claque dans le dos d'un coéquipier. */
export function claque() {
  const d = 0.3;
  const b = bande(d, 6301, () => 1900, 1.2, (t) => expo(t, 0.018) * att(t, 0.0005));
  for (let i = 0; i < b.length; i++) b[i] += sin(130, i / SR) * expo(i / SR, 0.05) * 0.6;
  return fondu(b, 0.0005, 0.08);
}

// ====================================================================== ARBITRAGE, SALLE, ÉCLAIRAGE
/** Coup de sifflet : tonalité vers 2,9 kHz modulée par un petit roulement. */
export function sifflet(long = false) {
  const d = long ? 1.0 : 0.55;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const roulement = 0.5 + 0.5 * Math.sin(TAU * 38 * t);
    b[i] = (sin(2900 * (1 + 0.015 * roulement), t) * 0.7 + sin(3500, t) * 0.25 * roulement) * lisse(t / 0.03) * lisse((d - t) / 0.08);
  }
  ajouter(b, bande(d, 6401, () => 3100, 6, (t) => lisse(t / 0.03) * lisse((d - t) / 0.08)), 0, 0.3);
  return fondu(b, 0.003, 0.05);
}
/** Sirène de fin de période : buzzer grave et rauque. */
export function buzzer() {
  const d = 1.3;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (let h = 1; h <= 7; h += 2) s += sin(220 * h, t) / h;
    b[i] = s * lisse(t / 0.01) * lisse((d - t) / 0.18) * (0.85 + 0.15 * sin(30, t));
  }
  return avecReverbe(fondu(b, 0.002, 0.1), 0.25, 0.9, 0.84, 0.5);
}
/** Salve de flashs d'appareils photo (clics secs) sur une seconde et demie. */
export function flashs(dur = 2.4) {
  const b = buf(dur);
  const r = rng(6501);
  for (let k = 0; k < 26; k++) {
    const t0 = Math.pow(r(), 1.1) * (dur - 0.2);
    ajouter(b, bande(0.06, 6510 + k, () => 2400 + r() * 2400, 2.5, (t) => expo(t, 0.007) * att(t, 0.0004)), t0, 0.3 + 0.5 * r());
    ajouter(b, aigu(0.02, 6540 + k, (t) => expo(t, 0.002)), t0, 0.18);
  }
  return fondu(b, 0.001, 0.2);
}
/** Confettis : bruissement aigu en pluie, qui se disperse. */
export function confettis(dur = 3.2) {
  const b = buf(dur);
  const r = rng(6601);
  ajouter(b, bande(dur, 6602, (t) => 6200 - 1800 * t / dur, 0.9, (t) => lisse(t / 0.12) * lisse((dur - t) / 1.4) * 0.55), 0, 1);
  for (let k = 0; k < 120; k++) {
    const t0 = r() * (dur - 0.3);
    ajouter(b, aigu(0.03, 6610 + k, (t) => expo(t, 0.004)), t0, 0.06 + 0.07 * r());
  }
  return fondu(b, 0.01, 0.8);
}
/** Un projecteur qui s'allume : claquement de relais, ronflement qui monte, grésillement. */
export function lampeOn() {
  const d = 2.4;
  const b = buf(d);
  ajouter(b, bande(0.08, 6701, () => 900, 2.5, (t) => expo(t, 0.01) * att(t, 0.0004)), 0, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse((t - 0.05) / 0.7) * lisse((d - t) / 1.0);
    b[i] += (sin(100, t) * 0.5 + sin(200, t, 1) * 0.25 + sin(300, t, 2) * 0.12) * e * 0.8 * (t < 0.7 ? 0.5 + 0.5 * lisse((t - 0.05) / 0.5) : 1);
  }
  ajouter(b, bande(d, 6702, (t) => 1800 + 2600 * lisse(t / 0.6), 3, (t) => lisse((t - 0.05) / 0.2) * expo(t, 0.4) * 0.3), 0, 1);
  return avecReverbe(fondu(b, 0.0005, 0.5), 0.3, 1.2, 0.84, 0.5);
}
/** Un projecteur qui s'éteint : claquement, ronflement qui retombe, tic de métal qui refroidit. */
export function lampeOff() {
  const d = 2.2;
  const b = buf(d);
  ajouter(b, bande(0.08, 6801, () => 800, 2.5, (t) => expo(t, 0.012) * att(t, 0.0004)), 0, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = expo(t, 0.45);
    b[i] += (sin(100 * (1 - 0.35 * lisse(t / 0.9)), t) * 0.5 + sin(200 * (1 - 0.35 * lisse(t / 0.9)), t, 1) * 0.25) * e * 0.8;
  }
  for (const t0 of [0.5, 0.9, 1.3]) ajouter(b, bande(0.05, 6810 + Math.round(t0 * 10), () => 2400, 4, (t) => expo(t, 0.006)), t0, 0.1);
  return avecReverbe(fondu(b, 0.0005, 0.5), 0.3, 1.3, 0.85, 0.5);
}
/** Tous les projecteurs d'un coup : coup sourd, ronflement qui monte, grésillement large. */
export function tonnerreLampes() {
  const d = 3.4;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(52 * (1 + 0.4 * expo(t, 0.1)), t) * expo(t, 0.35) * 0.9;
  }
  ajouter(b, bande(d, 6901, (t) => 400 + 2600 * lisse(t / 1.2), 0.8, (t) => lisse(t / 0.4) * lisse((d - t) / 1.6) * 0.8), 0, 1);
  const lu = lampeOn();
  ajouter(b, lu, 0.0, 0.5);
  return avecReverbe(fondu(b, 0.001, 0.8), 0.35, 1.5, 0.86, 0.45);
}
/** Panneau d'année qui s'éteint : décharge électrique brève et retombée. */
export function panneauEteint() {
  const d = 1.3;
  const b = buf(d);
  ajouter(b, aigu(0.05, 7001, (t) => expo(t, 0.01)), 0, 0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(100, t) * 0.4 + sin(300, t, 1) * 0.2) * expo(t, 0.22) * (0.7 + 0.3 * sin(55, t));
  }
  ajouter(b, bande(d, 7002, (t) => 3000 * expo(t, 0.3) + 600, 3, (t) => expo(t, 0.2) * 0.4), 0, 1);
  return avecReverbe(fondu(b, 0.0005, 0.3), 0.3, 1.0, 0.84, 0.5);
}
/** Panneau qui s'allume (date, tableau) : tic puis léger zonzon qui se stabilise. */
export function panneauAllume() {
  const d = 1.2;
  const b = buf(d);
  ajouter(b, bande(0.06, 7101, () => 1500, 3, (t) => expo(t, 0.01)), 0, 0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(100, t) * 0.4 + sin(200, t, 1) * 0.2) * lisse((t - 0.03) / 0.3) * lisse((d - t) / 0.4) * 0.6;
  }
  return fondu(b, 0.0005, 0.3);
}
/** Pastille du tableau : bip court et clair, suivi d'un petit clic. */
export function pastille(v: number) {
  const d = 0.5;
  const b = buf(d);
  const f = 880 * Math.pow(2, v / 12);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * 0.5 + sin(f * 2, t, 1) * 0.15) * expo(t, 0.12) * att(t, 0.004);
  }
  ajouter(b, aigu(0.02, 7201, (t) => expo(t, 0.003)), 0, 0.3);
  return fondu(b, 0.001, 0.15);
}
/** Bip d'horloge de jeu qui reprend (une prolongation de plus). */
export function bipHorloge() {
  const d = 0.35;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(980, t) * 0.7 + sin(1960, t) * 0.15) * lisse(t / 0.004) * lisse((0.2 - t) / 0.02) * (t < 0.2 ? 1 : 0);
  }
  return fondu(b, 0.001, 0.03);
}
/** Carillon de trophée : cloche chaude + brillance, pour une pièce dorée qui apparaît. */
export function carillonTrophee(note: number) {
  const f = [784, 880, 988][note % 3];
  const b = cloche(f, 3.4, PARTIELS_CHAUDE, 0.8, { frappe: 0.18, brillance: 4200 });
  ajouter(b, cloche(f * 2, 2.2, PARTIELS_CHAUDE, 0.45, { frappe: 0.1 }), 0.05, 0.3);
  return avecReverbe(b, 0.3, 1.2, 0.84, 0.4);
}
/** Étincelle de trophée : trois petites notes de verre très aiguës. */
export function scintille() {
  const d = 1.8;
  const b = buf(d);
  const r = rng(7301);
  for (let k = 0; k < 7; k++) {
    const f = 2600 + r() * 2600;
    const t0 = r() * 0.9;
    const c = buf(0.8);
    for (let i = 0; i < c.length; i++) c[i] = sin(f, i / SR) * expo(i / SR, 0.1) * att(i / SR, 0.002);
    ajouter(b, c, t0, 0.2 + 0.15 * r());
  }
  return fondu(b, 0.001, 0.4);
}

// ====================================================================== VESTIAIRE, TÉLÉPHONE, TUNNEL
/** Notification de téléphone : deux notes de verre rapides. */
export function notification() {
  const d = 1.2;
  const b = buf(d);
  for (const [t0, f] of [[0, 1175], [0.14, 1568]] as const) {
    const c = buf(0.9);
    for (let i = 0; i < c.length; i++) c[i] = (sin(f, i / SR) * 0.6 + sin(f * 2.01, i / SR, 1) * 0.15) * expo(i / SR, 0.2) * att(i / SR, 0.003);
    ajouter(b, c, t0, 0.9);
  }
  return avecReverbe(fondu(b, 0.001, 0.3), 0.15, 0.6, 0.8, 0.5);
}
/** Battement de cœur sourd (deux coups), pour l'attente avant le message. */
export function battement() {
  const d = 1.0;
  const b = buf(d);
  for (const [t0, g] of [[0, 1], [0.24, 0.7]] as const) {
    const c = buf(0.4);
    for (let i = 0; i < c.length; i++) c[i] = sin(54 * (1 + 0.5 * expo(i / SR, 0.04)), i / SR) * expo(i / SR, 0.08) * att(i / SR, 0.004);
    ajouter(b, c, t0, g);
  }
  return fondu(b, 0.002, 0.2);
}
/** Porte de vestiaire qui s'ouvre : loquet puis battant. */
export function porte() {
  const d = 1.2;
  const b = buf(d);
  ajouter(b, bande(0.1, 7501, () => 1700, 2.5, (t) => expo(t, 0.015) * att(t, 0.0004)), 0, 0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    if (t > 0.12) b[i] += sin(68, t) * expo(t - 0.12, 0.12) * 0.7 * att(t - 0.12, 0.004);
  }
  ajouter(b, bande(0.5, 7502, (t) => 600 + 300 * t, 1.1, (t) => lisse((t - 0.12) / 0.1) * expo(t - 0.12, 0.2) * 0.4), 0, 1);
  return avecReverbe(fondu(b, 0.0005, 0.3), 0.3, 0.9, 0.84, 0.5);
}
/** Casier métallique qu'on claque. */
export function casier() {
  const d = 1.4;
  const b = buf(d);
  for (const [f, a, tau] of [[310, 1, 0.22], [640, 0.6, 0.15], [1180, 0.4, 0.1], [1900, 0.2, 0.06]] as const) for (let i = 0; i < b.length; i++) b[i] += a * sin(f, i / SR, f) * expo(i / SR, tau) * 0.5;
  ajouter(b, aigu(0.03, 7601, (t) => expo(t, 0.004)), 0, 0.6);
  return avecReverbe(fondu(b, 0.0004, 0.3), 0.4, 1.0, 0.85, 0.45);
}
/** Choc sourd lointain (poids de la perte) avec réverbération de tunnel. */
export function chocTunnel() {
  const d = 1.2;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(50 * (1 + 0.5 * expo(t, 0.06)), t) * expo(t, 0.25) * 0.9 + sin(98, t) * expo(t, 0.12) * 0.3;
  }
  return avecReverbe(fondu(b, 0.001, 0.4), 0.7, 2.4, 0.9, 0.4);
}
/** Souffle d'air bref (whoosh de caméra / de joueur qui passe). */
export function whoosh() {
  const d = 0.9;
  return fondu(bande(d, 7701, (t) => 400 + 2400 * lisse(t / 0.5) - 1200 * lisse((t - 0.5) / 0.4), 0.8, (t) => lisse(t / 0.35) * lisse((d - t) / 0.4) * 0.9), 0.01, 0.2);
}
/** Étincelle d'électricité statique qui s'élève : sert de souffle d'espoir au dernier plan de la montée. */
export function sablier() {
  const d = 1.0;
  return fondu(passeHaut(bande(d, 7801, (t) => 4200 + 1500 * t, 1.5, (t) => lisse(t / 0.3) * lisse((d - t) / 0.5) * 0.4), 1200), 0.01, 0.3);
}
/** Passe-bas grave pour adoucir une ambiance trop vive (outil). */
export const adoucir = (b: Float32Array, f: number) => passeBas(b, () => f);
