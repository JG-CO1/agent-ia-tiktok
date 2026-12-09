/**
 * Synthèse locale des sons du lieu « finale » de « La vie de Michael Jordan racontée façon Roblox » (finale NBA 1998, puis Wizards 2000-2003) :
 * foule de grande arène (bruit filtré, SANS paroles ni chant), explosion de la salle, applaudissements, ovation, sirène, ballon, filet, crissements, souffles
 * de ralenti, cœur, tension, confettis, tintements de coupes, bureau (porte, dossier, fauteuil), moquette, tunnel. 100 % déterministe, AUCUNE voix, AUCUNE musique.
 * Utilisé par `scripts/gen-sfx-sportif-e.ts` → video/public/sfx/sportif/finale/.
 */
import { SR, TAU, aigu, ajouter, att, avecReverbe, bande, bruit, buf, expo, fondu, lisse, passeBas, passeHaut, rng, sin } from "./synth-numbers";

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};
const gain = (b: Float32Array, g: number) => {
  for (let i = 0; i < b.length; i++) b[i] *= g;
  return b;
};
/** Boucle sans raccord : `b` fait L + xf secondes ; la queue (xf) est fondue sur le début. */
function boucle(b: Float32Array, L: number, xf = 1.2) {
  const n = Math.round(L * SR);
  const x = Math.round(xf * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = b[i];
  for (let i = 0; i < x; i++) {
    const w = i / x;
    o[i] = b[i] * Math.sin((w * Math.PI) / 2) + b[n + i] * Math.cos((w * Math.PI) / 2);
  }
  return o;
}

// ====================================================================== foules
/** Houle de grande salle (boucle) : murmure large, grondement grave, soupirs de foule (sans mot). `ardeur` 0 → calme, 1 → électrique. */
export function foule(L: number, seed: number, ardeur = 0.5) {
  const xf = 1.4;
  const n = L + xf;
  const r = rng(seed);
  const env = (t: number) => 0.7 + 0.3 * Math.sin(TAU * 0.23 * t + seed);
  const a = bande(n, seed, (t) => 620 + 240 * Math.sin(TAU * 0.31 * t + seed) + 140 * Math.sin(TAU * 0.83 * t), 0.55, env);
  const c = bande(n, seed + 1, (t) => 1500 + 300 * Math.sin(TAU * 0.4 * t), 0.8, (t) => env(t) * (0.35 + 0.4 * ardeur));
  const g = bruit(n, seed + 2, () => 240, () => 0.8);
  const s = somme(gain(a, 0.9), gain(c, 0.5 + 0.5 * ardeur), gain(g, 0.45));
  // soupirs : houles de 0,6 à 1,4 s
  const nb = Math.round((L / 3) * (0.5 + 1.2 * ardeur));
  for (let k = 0; k < nb; k++) {
    const d = 0.6 + r() * 0.8;
    const f0 = 700 + r() * 500;
    ajouter(s, bande(d, seed + 10 + k, (t) => f0 + 160 * t, 0.9, (t) => Math.sin((Math.PI * t) / d) ** 1.4), r() * (L - d), 0.45 + 0.5 * ardeur);
  }
  if (ardeur > 0.4) {
    const hi = aigu(n, seed + 3, (t) => 0.05 * ardeur * (0.6 + 0.4 * Math.sin(TAU * 0.7 * t)));
    passeHaut(hi, 3500);
    ajouter(s, hi, 0, 1);
  }
  return boucle(passeBas(s, () => 5200), L, xf);
}
/** Explosion de la salle : attaque en 0,3 s, rugissement à pulsations, retombée lente. Pas de mot ni de chant. */
export function rugissement(sec: number, seed: number) {
  const e = (t: number) => lisse(t / 0.3) * Math.exp(-Math.max(0, t - sec * 0.4) / (sec * 0.28));
  const a = bande(sec, seed, (t) => 900 + 500 * Math.sin(TAU * 1.1 * t), 0.6, (t) => e(t) * (0.8 + 0.2 * Math.sin(TAU * 5.3 * t)));
  const c = bande(sec, seed + 1, (t) => 2300 + 500 * Math.sin(TAU * 0.9 * t), 0.7, (t) => e(t) * (0.55 + 0.35 * Math.sin(TAU * 7 * t + 1)));
  const g = bruit(sec, seed + 2, () => 220, (t) => e(t));
  const h = aigu(sec, seed + 3, (t) => e(t) * 0.22 * (0.6 + 0.4 * Math.sin(TAU * 9 * t)));
  passeHaut(h, 3000);
  const s = somme(gain(a, 0.9), gain(c, 0.7), gain(g, 0.8), h);
  return fondu(avecReverbe(s, 0.3, 1.0, 0.85, 0.5), 0.01, 0.5);
}
/** Applaudissements : mille petits claquements bandes-passantes, densité en cloche. */
export function applaudir(sec: number, seed: number, pic = 0.7) {
  const b = buf(sec);
  const r = rng(seed);
  const n = Math.round(sec * 360);
  for (let k = 0; k < n; k++) {
    const t0 = r() * sec;
    const dens = Math.sin((Math.PI * t0) / sec) ** 0.5;
    if (r() > dens) continue;
    const f = 1500 + r() * 3200;
    ajouter(b, bande(0.025, seed + k, () => f, 1.0, (t) => att(t, 0.0008) * expo(t, 0.006)), t0, 0.35 * (0.4 + r() * 0.6) * pic);
  }
  return fondu(avecReverbe(b, 0.25, 0.4, 0.8, 0.5), 0.05, 0.2);
}
/** Ovation debout : houle de foule + applaudissements, longue. */
export function ovation(sec: number, seed: number) {
  const e = (t: number) => Math.sin((Math.PI * Math.min(1, t / sec)) ** 0.8);
  const a = bande(sec, seed, (t) => 640 + 90 * Math.sin(TAU * 0.7 * t), 0.7, (t) => e(t) * (0.8 + 0.2 * Math.sin(TAU * 3.1 * t)));
  const c = bande(sec, seed + 1, (t) => 1250 + 150 * Math.sin(TAU * 0.5 * t), 0.8, (t) => e(t) * 0.7);
  const d = bruit(sec, seed + 2, () => 400, (t) => e(t) * 0.6);
  const s = somme(gain(a, 0.9), gain(c, 0.7), gain(d, 0.5), gain(applaudir(sec, seed + 3, 0.9), 0.85));
  return fondu(avecReverbe(s, 0.28, 1.0, 0.84, 0.5), 0.1, 0.6);
}
/** Photographes : déclics électroniques épars (aigus). */
export function flashs(L: number, seed: number, densite = 12) {
  const b = buf(L);
  const r = rng(seed);
  const n = Math.round(L * densite);
  for (let k = 0; k < n; k++) {
    const t0 = r() * (L - 0.05);
    const f = 2600 + r() * 1400;
    const c = buf(0.02);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f, t) * 0.5 + (r() * 2 - 1) * 0.5) * expo(t, 0.003) * att(t, 0.0003);
    }
    ajouter(b, c, t0, 0.2 + r() * 0.3);
  }
  return fondu(b, 0.02, 0.05);
}

// ====================================================================== sirène et ballon
/** Sirène de fin de match : corne d'arène, deux notes serrées, réverbérée. */
export function buzzer() {
  const d = 1.6;
  const b = buf(d);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const x = Math.tanh(3 * (sin(262, t) + 0.8 * sin(265.5, t, 1))) + 0.35 * sin(524, t) + 0.2 * sin(786, t, 2);
    b[i] = x * att(t, 0.012) * lisse((d - t) / 0.45);
  }
  return fondu(avecReverbe(b, 0.35, 1.5, 0.86, 0.45), 0.004, 0.1);
}
/** Rebond de ballon sur parquet. */
export function rebond(vel = 1, seed = 1) {
  const b = buf(0.5);
  const f0 = 118;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.9 * sin(f0 * (1 + 0.9 * expo(t, 0.018)), t) * expo(t, 0.17) * att(t, 0.001) + 0.32 * sin(228, t, 1) * expo(t, 0.09) + 0.18 * sin(352, t, 2) * expo(t, 0.06);
  }
  ajouter(b, bande(0.05, seed, () => 1500, 1.4, (t) => expo(t, 0.009)), 0, 0.75);
  for (let i = 0; i < b.length; i++) b[i] *= vel;
  return fondu(avecReverbe(b, 0.3, 0.6, 0.82, 0.5), 0.0005, 0.04);
}
/** Crissement de semelle sur le parquet. */
export function crisse(seed = 2, sec = 0.16) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 1700 + 1300 * Math.min(1, t / sec) + 120 * Math.sin(TAU * 38 * t);
    ph += (TAU * f) / SR;
    b[i] = Math.sin(ph) * Math.sin((Math.PI * t) / sec) ** 0.7 * 0.55;
  }
  ajouter(b, bande(sec, seed, () => 3200, 1.2, (t) => Math.sin((Math.PI * t) / sec)), 0, 0.5);
  return fondu(b, 0.003, 0.02);
}
/** Pas de course sur parquet : talon sourd + petit crissement. */
export function pasCourse(seed = 1) {
  const b = buf(0.26);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(100 + 14 * seed, t) * expo(t, 0.05) * 0.9 * att(t, 0.001);
  }
  ajouter(b, bande(0.1, 30 + seed, () => 1400 + 300 * seed, 1.3, (t) => expo(t, 0.015)), 0, 0.55);
  ajouter(b, crisse(seed + 5, 0.09), 0.02, 0.35);
  return fondu(b, 0.0005, 0.05);
}
/** Claquement de la main qui détourne le ballon. */
export function claque() {
  const b = aigu(0.2, 61, (t) => expo(t, 0.012) * att(t, 0.0004));
  ajouter(b, bande(0.25, 62, () => 950, 1.1, (t) => expo(t, 0.05)), 0, 0.8);
  for (let i = 0; i < b.length; i++) b[i] += 0.5 * sin(165, i / SR) * expo(i / SR, 0.05);
  return fondu(avecReverbe(b, 0.25, 0.5, 0.8, 0.5), 0.0005, 0.05);
}
/** Passe appuyée : souffle qui traverse puis réception sourde. */
export function passe() {
  const d = 0.6;
  const b = bande(d, 71, (t) => mel(700, 2600, Math.min(1, t / 0.28)), 0.9, (t) => lisse(t / 0.12) * lisse((0.34 - t) / 0.1));
  const th = buf(0.3);
  for (let i = 0; i < th.length; i++) th[i] = sin(130, i / SR) * expo(i / SR, 0.06) * 0.9;
  ajouter(b, th, 0.3, 0.9);
  ajouter(b, bande(0.06, 72, () => 1100, 1.2, (t) => expo(t, 0.01)), 0.3, 0.6);
  return fondu(b, 0.004, 0.08);
}
/** Décollage : appui sourd du pied + frottement. */
export function saut() {
  const b = buf(0.45);
  for (let i = 0; i < b.length; i++) b[i] = sin(86, i / SR) * expo(i / SR, 0.08) * 0.9 * att(i / SR, 0.002);
  ajouter(b, crisse(4, 0.14), 0.01, 0.5);
  ajouter(b, bande(0.4, 81, (t) => mel(500, 1800, t / 0.4), 1.0, (t) => lisse(t / 0.1) * lisse((0.4 - t) / 0.1)), 0, 0.2);
  return fondu(b, 0.001, 0.06);
}
/** Filet : le ballon traverse la corde (soufflet long). */
export function filet() {
  const b = bande(1.1, 91, (t) => mel(5400, 2200, Math.min(1, t / 0.5)), 0.9, (t) => att(t, 0.03) * expo(t, 0.2));
  ajouter(b, aigu(1.1, 92, (t) => att(t, 0.01) * expo(t, 0.09)), 0, 0.4);
  ajouter(b, bande(0.7, 93, () => 1200, 1.0, (t) => expo(t, 0.14)), 0.05, 0.35);
  return fondu(avecReverbe(b, 0.2, 0.8, 0.8, 0.5), 0.002, 0.2);
}
/** Cœur : « toum-toum » (période 0,9 s, sans silence final : à répéter). */
export function coeur() {
  const b = buf(0.9);
  const frappe = (t0: number, f: number, v: number) => {
    const c = buf(0.28);
    for (let i = 0; i < c.length; i++) c[i] = sin(f * (1 + 0.5 * expo(i / SR, 0.03)), i / SR) * expo(i / SR, 0.07) * att(i / SR, 0.004);
    ajouter(b, c, t0, v);
  };
  frappe(0, 54, 1);
  frappe(0.27, 46, 0.7);
  return fondu(b, 0.002, 0.04);
}
/** Tension : gonflement grave qui monte (horloge qui s'écoule). */
export function tension(sec: number) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / (sec * 0.85)) * lisse((sec - t) / 0.4);
    const f = 55 + 20 * (t / sec);
    b[i] = (sin(f, t) + 0.5 * sin(f * 1.5, t, 1) + 0.3 * sin(f * 2.01, t, 2)) * e * 0.6;
  }
  const n = bande(sec, 101, (t) => 260 + 900 * (t / sec) ** 2, 0.9, (t) => lisse(t / (sec * 0.85)) * lisse((sec - t) / 0.4) * 0.35);
  ajouter(b, n, 0, 1);
  return fondu(b, 0.05, 0.3);
}
/** Ralenti : balayage grave descendant, onde d'air étirée. */
export function ralenti(sec = 1.3) {
  const b = bande(sec, 111, (t) => mel(3200, 180, Math.min(1, t / sec)), 0.8, (t) => lisse(t / 0.15) * lisse((sec - t) / 0.5));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += 0.5 * sin(mel(120, 48, Math.min(1, t / sec)), t) * lisse(t / 0.05) * lisse((sec - t) / 0.5);
  }
  return fondu(avecReverbe(b, 0.35, 1.2, 0.85, 0.5), 0.004, 0.2);
}
/** Confettis : pluie de petits claquements de papier et soufflerie. */
export function confettis(sec = 5) {
  const b = buf(sec);
  const r = rng(121);
  const n = Math.round(sec * 140);
  for (let k = 0; k < n; k++) {
    const t0 = r() * sec;
    if (r() > Math.exp(-t0 / (sec * 0.7))) continue;
    const f = 3500 + r() * 3500;
    ajouter(b, bande(0.03, 122 + k, () => f, 1.4, (t) => att(t, 0.0006) * expo(t, 0.008)), t0, 0.1 + 0.2 * r());
  }
  ajouter(b, bande(sec, 123, () => 5200, 0.7, (t) => lisse(t / 0.25) * Math.exp(-t / (sec * 0.5)) * 0.35), 0, 1);
  return fondu(avecReverbe(b, 0.2, 0.8, 0.8, 0.5), 0.01, 0.6);
}
/** Tintement de coupe : cloche claire à partiels inharmoniques. */
export function tintement(f: number, sec = 2.6) {
  const b = buf(sec);
  const parts: Array<[number, number, number]> = [[1, 1, 1], [2.76, 0.4, 0.55], [5.4, 0.2, 0.3], [0.5, 0.35, 1.4]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let x = 0;
    for (const [m, a, tau] of parts) x += a * sin(f * m, t, m) * expo(t, tau * 0.9);
    b[i] = x * att(t, 0.002);
  }
  ajouter(b, aigu(0.03, 131, (t) => expo(t, 0.004)), 0, 0.15);
  return fondu(avecReverbe(b, 0.35, 1.8, 0.88, 0.4), 0.001, 0.3);
}
/** Nappe finale : bourdon chaud et quinte, très doux. */
export function nappeFin(sec = 7) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 2.2) * lisse((sec - t) / 2.5);
    b[i] = (sin(98, t) + 0.6 * sin(147, t, 1) + 0.4 * sin(196.3, t, 2) + 0.25 * sin(294, t, 3)) * e * 0.3 * (0.9 + 0.1 * Math.sin(TAU * 0.3 * t));
  }
  return fondu(b, 0.05, 0.5);
}

// ====================================================================== bureau et arène calme
/** Salle de bureau la nuit : ventilation, bourdon des néons, ville lointaine (boucle). */
export function bureauSalle(L: number, seed = 141) {
  const xf = 1.2;
  const n = L + xf;
  const v = bruit(n, seed, () => 170, () => 0.5);
  const c = bande(n, seed + 1, (t) => 600 + 150 * Math.sin(TAU * 0.2 * t), 0.7, () => 0.08);
  const ville = bruit(n, seed + 2, (t) => 90 + 40 * Math.sin(TAU * 0.12 * t), () => 0.55);
  const s = somme(v, c, ville);
  for (let i = 0; i < s.length; i++) s[i] += 0.05 * sin(120, i / SR) * (0.8 + 0.2 * Math.sin(TAU * 0.5 * (i / SR)));
  return boucle(s, L, xf);
}
/** Porte qui se referme doucement : loquet puis pêne. */
export function porte() {
  const b = buf(0.8);
  ajouter(b, bruit(0.5, 151, () => 220, (t) => expo(t, 0.09) * att(t, 0.003)), 0, 1.0);
  ajouter(b, bande(0.03, 152, () => 2200, 1.6, (t) => expo(t, 0.005)), 0.3, 0.6);
  ajouter(b, bande(0.03, 153, () => 1800, 1.6, (t) => expo(t, 0.005)), 0.34, 0.5);
  return fondu(avecReverbe(b, 0.2, 0.7, 0.8, 0.5), 0.002, 0.2);
}
/** Dossier posé sur le bois : claquement mat et froissement de papier. */
export function dossier() {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) b[i] = sin(125, i / SR) * expo(i / SR, 0.045) * 0.9 * att(i / SR, 0.001);
  ajouter(b, bruit(0.2, 161, () => 1100, (t) => expo(t, 0.03)), 0, 0.8);
  ajouter(b, bande(0.3, 162, (t) => 3200 + 800 * t, 0.9, (t) => lisse(t / 0.02) * expo(t, 0.09)), 0.02, 0.35);
  return fondu(avecReverbe(b, 0.2, 0.5, 0.8, 0.5), 0.001, 0.1);
}
/** Page tournée : froissement de papier. */
export function page() {
  const d = 0.55;
  const b = bande(d, 171, (t) => mel(3200, 6000, t / d), 0.8, (t) => lisse(t / 0.05) * lisse((d - t) / 0.2) * (0.6 + 0.4 * Math.sin(TAU * 21 * t)));
  return fondu(b, 0.003, 0.1);
}
/** Fauteuil de cuir : grincement grave et roulette. */
export function fauteuil() {
  const d = 1.2;
  const b = buf(d);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (240 - 90 * Math.min(1, t / 0.7) + 14 * Math.sin(TAU * 11 * t))) / SR;
    b[i] = Math.sin(ph) * lisse(t / 0.08) * lisse((0.8 - t) / 0.2) * 0.3;
  }
  ajouter(b, bruit(d, 181, () => 420, (t) => lisse(t / 0.1) * lisse((d - t) / 0.3) * 0.4), 0, 1);
  return fondu(b, 0.003, 0.1);
}
/** Pas étouffé sur moquette. */
export function pasMoquette(seed = 1) {
  const b = buf(0.24);
  for (let i = 0; i < b.length; i++) b[i] = sin(80 + 9 * seed, i / SR) * expo(i / SR, 0.05) * 0.9 * att(i / SR, 0.003);
  ajouter(b, bruit(0.12, 190 + seed, () => 520, (t) => expo(t, 0.03)), 0, 0.5);
  return fondu(b, 0.001, 0.05);
}
/** Tunnel des joueurs : résonance sourde et lointaine (boucle). */
export function tunnel(L: number, seed = 201) {
  const xf = 1.2;
  const n = L + xf;
  const s = somme(bruit(n, seed, () => 150, () => 0.5), bande(n, seed + 1, (t) => 500 + 120 * Math.sin(TAU * 0.17 * t), 0.7, () => 0.1));
  const r = avecReverbe(s, 0.5, 1.0, 0.88, 0.5);
  return boucle(r.subarray(0, Math.round(n * SR)) as Float32Array, L, xf);
}
