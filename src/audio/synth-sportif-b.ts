/**
 * Synthèse locale des sons des lieux « campus » (université, 1981-1984) et « baseball » (Birmingham, 1994) de « La vie de Michael Jordan racontée façon Roblox » :
 * feuilles mortes, cloche de tour, gymnase, arène pleine (foules SANS paroles : bruit filtré), tension, explosion, confettis, ralenti, neige, terre battue, batte.
 * 100 % déterministe, AUCUNE voix, AUCUNE musique. Réutilise les briques de `synth-sportif-a` (rebond, filet, crissement, sifflet, applaudir, murmure, vent…).
 * Utilisé par `scripts/gen-sfx-sportif-b.ts`.
 */
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, expo, fondu, lisse, passeBas, rng, sin } from "./synth-numbers";
import { boucle, mel } from "./synth-sportif-a";

export * from "./synth-sportif-a";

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

// ============================================================================ CAMPUS : AMBIANCES
/** Vent dans les feuilles sèches : souffle qui respire + crépitements aigus ; boucle exacte. */
export function feuilles(L: number, seed: number) {
  const xf = 1.2;
  const T = L + xf;
  const v = bruit(T, seed, (t) => 700 + 700 * (0.5 + 0.5 * Math.sin((TAU * 3 * t) / L + seed)), (t) => 0.35 + 0.3 * Math.sin((TAU * 3 * t) / L + seed + 1) ** 2);
  const r = rng(seed + 5);
  const c = buf(T);
  const n = Math.round(T * 26);
  for (let k = 0; k < n; k++) {
    const t0 = r() * (T - 0.1);
    const w = 0.5 + 0.5 * Math.sin((TAU * 3 * t0) / L + seed + 1);
    if (r() > 0.25 + 0.75 * w) continue;
    ajouter(c, bande(0.05, seed + k, () => 2600 + r() * 2600, 1.4, (t) => att(t, 0.001) * expo(t, 0.012)), t0, 0.16 + 0.16 * r());
  }
  return boucle(somme(v, c), L, xf);
}
/** Pas dans les feuilles mortes : écrasement humide + crépitements. */
export function pasFeuilles(seed = 1, vel = 1) {
  const b = buf(0.34);
  ajouter(b, bande(0.14, seed, () => 1500, 0.9, (t) => att(t, 0.004) * expo(t, 0.05)), 0, 0.5 * vel);
  const r = rng(seed + 3);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.04, seed + 10 + k, () => 2800 + r() * 2200, 1.3, (t) => att(t, 0.0008) * expo(t, 0.01)), 0.01 + r() * 0.15, 0.3 * vel * (0.5 + 0.5 * r()));
  for (let i = 0; i < b.length; i++) b[i] += 0.4 * vel * sin(120, i / SR) * expo(i / SR, 0.03) * att(i / SR, 0.002);
  return fondu(b, 0.001, 0.06);
}
/** Cloche de tour (carillon d'horloge, un coup). */
export function cloche(f0 = 330, sec = 5) {
  const b = buf(sec);
  const P: Array<[number, number, number]> = [[0.5, 0.5, 2.8], [1, 1, 2.4], [1.19, 0.7, 1.7], [1.5, 0.45, 1.3], [2, 0.55, 1.2], [2.5, 0.35, 0.8], [3.2, 0.25, 0.55], [4.1, 0.18, 0.4]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [r, a, d] of P) s += a * sin(f0 * r, t, r) * expo(t, d);
    b[i] = s * att(t, 0.002);
  }
  ajouter(b, bande(0.08, 5, () => 2200, 1.2, (t) => expo(t, 0.012)), 0, 0.4);
  return fondu(avecReverbe(b, 0.35, 2.0, 0.86, 0.5), 0.001, 0.5);
}
/** Vent froid de neige : souffle sourd et large, sans crépitement. */
export function neige(L: number, seed: number) {
  const xf = 1.2;
  const a = bruit(L + xf, seed, (t) => 260 + 200 * Math.sin((TAU * 2 * t) / L + seed) ** 2, (t) => 0.45 + 0.25 * Math.sin((TAU * 2 * t) / L + seed + 1));
  const b = bande(L + xf, seed + 2, () => 2300, 0.7, (t) => 0.05 + 0.03 * Math.sin((TAU * 3 * t) / L));
  return boucle(somme(a, b), L, xf);
}
/** Insectes d'été (baseball) : stridulation aiguë modulée. */
export function insectes(L: number, seed: number) {
  const xf = 1.0;
  const T = L + xf;
  const b = bande(T, seed, () => 4700, 5, (t) => (0.5 + 0.5 * Math.sin(TAU * 8 * t)) * (0.4 + 0.3 * Math.sin((TAU * 2 * t) / L + seed) ** 2) * 0.5);
  return boucle(b, L, xf);
}

// ============================================================================ CAMPUS : FOULES ET ACTION
/** Tension : foule qui retient son souffle (murmure bas, grave tenu). */
export function tension(L: number, seed: number) {
  const xf = 1.5;
  const T = L + xf;
  const m = bande(T, seed, () => 480, 0.7, (t) => 0.25 + 0.1 * Math.sin((TAU * 2 * t) / L + seed));
  const g = buf(T);
  for (let i = 0; i < g.length; i++) {
    const t = i / SR;
    g[i] = 0.1 * (sin(70, t) + 0.6 * sin(105, t, 1)) * (0.8 + 0.2 * Math.sin((TAU * 4 * t) / L));
  }
  return boucle(somme(m, g), L, xf);
}
/** Explosion de la salle : attaque brutale puis houle (bruit en formants vocaux, sans mot) et claquements. */
export function explosion(sec = 4.5, seed = 31) {
  const env = (t: number) => att(t, 0.05) * expo(Math.max(0, t - 0.15), 1.7);
  const a = bande(sec, seed, (t) => 620 + 160 * Math.sin(TAU * 1.1 * t), 0.7, (t) => env(t) * (0.85 + 0.15 * Math.sin(TAU * 3.7 * t)));
  const c = bande(sec, seed + 1, (t) => 1300 + 250 * Math.sin(TAU * 0.8 * t), 0.8, env);
  const d = bruit(sec, seed + 2, () => 380, (t) => env(t) * 0.9);
  const s = somme(gain(a, 0.9), gain(c, 0.7), gain(d, 0.6));
  const r = rng(seed + 4);
  for (let k = 0; k < Math.round(sec * 160); k++) {
    const t0 = r() * sec;
    if (r() > Math.exp(-t0 / 2.2)) continue;
    ajouter(s, bande(0.025, seed + 50 + k, () => 1800 + r() * 3000, 1.0, (t) => att(t, 0.0008) * expo(t, 0.006)), t0, 0.22 * (0.4 + r() * 0.6));
  }
  return fondu(avecReverbe(s, 0.3, 1.2, 0.85, 0.5), 0.005, 0.6);
}
/** Confettis : pluie de froissements très aigus, dense puis clairsemée. */
export function confettis(sec = 4.5, seed = 41) {
  const b = buf(sec);
  const r = rng(seed);
  for (let k = 0; k < Math.round(sec * 210); k++) {
    const t0 = r() * sec;
    if (r() > Math.exp(-t0 / 1.9)) continue;
    ajouter(b, bande(0.03, seed + k, () => 4200 + r() * 3200, 1.6, (t) => att(t, 0.0006) * expo(t, 0.008)), t0, 0.16 + 0.14 * r());
  }
  return fondu(avecReverbe(b, 0.2, 0.5, 0.8, 0.5), 0.02, 0.4);
}
/** Ralenti : bourdon grave qui descend, souffle et battement de cœur lointain. */
export function ralenti(sec = 3.2) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const k = t / sec;
    const f = mel(96, 52, k);
    const e = Math.sin(Math.PI * Math.min(1, k)) ** 0.7;
    b[i] = e * (0.5 * sin(f, t) + 0.25 * sin(f * 1.5, t, 1) + 0.16 * sin(f * 2.01, t, 2)) * (0.85 + 0.15 * Math.sin(TAU * 5 * t));
    const bat = (t % 0.82) / 0.82;
    b[i] += 0.28 * sin(54, t) * expo(bat * 0.82, 0.07) * e + 0.18 * sin(54, t) * expo(Math.max(0, bat * 0.82 - 0.2), 0.06) * (bat > 0.25 ? 1 : 0) * e;
  }
  ajouter(b, bande(sec, 8, (t) => mel(500, 220, t / sec), 0.8, (t) => 0.3 * Math.sin(Math.PI * Math.min(1, t / sec))), 0, 0.6);
  return fondu(avecReverbe(passeBas(b, () => 900), 0.3, 1.0, 0.85, 0.5), 0.2, 0.5);
}
/** Passe : claquement sec du ballon dans les mains + souffle. */
export function passe() {
  const b = bande(0.3, 14, (t) => mel(600, 2200, Math.min(1, t / 0.25)), 1.0, (t) => Math.sin(Math.PI * Math.min(1, t / 0.28)) * 0.35);
  return fondu(b, 0.02, 0.06);
}
export function priseBalle() {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.7 * sin(240 * (1 + 0.3 * expo(t, 0.02)), t) * expo(t, 0.05) * att(t, 0.0008);
  }
  ajouter(b, bande(0.05, 15, () => 1800, 1.0, (t) => expo(t, 0.012)), 0, 0.6);
  return fondu(avecReverbe(b, 0.15, 0.3, 0.8, 0.5), 0.0005, 0.05);
}

// ============================================================================ BASEBALL
/** Terre battue : pas sourd + crissement de graviers. */
export function pasTerre(seed = 1, vel = 1) {
  const b = buf(0.28);
  ajouter(b, bande(0.1, seed, () => 1100, 0.8, (t) => att(t, 0.003) * expo(t, 0.04)), 0, 0.6 * vel);
  const r = rng(seed + 2);
  for (let k = 0; k < 5; k++) ajouter(b, bande(0.03, seed + 8 + k, () => 2600 + r() * 2200, 1.3, (t) => att(t, 0.0008) * expo(t, 0.008)), 0.01 + r() * 0.08, 0.22 * vel);
  for (let i = 0; i < b.length; i++) b[i] += 0.45 * vel * sin(110, i / SR) * expo(i / SR, 0.035) * att(i / SR, 0.002);
  return fondu(b, 0.001, 0.05);
}
/** Pas de course sur la terre : plus brusque et plus sec. */
export function courseTerre(seed = 3, vel = 1) {
  const b = buf(0.22);
  ajouter(b, bande(0.08, seed, () => 1500, 0.9, (t) => att(t, 0.002) * expo(t, 0.025)), 0, 0.7 * vel);
  const r = rng(seed + 2);
  for (let k = 0; k < 4; k++) ajouter(b, bande(0.03, seed + 8 + k, () => 3000 + r() * 2000, 1.3, (t) => att(t, 0.0008) * expo(t, 0.007)), 0.005 + r() * 0.05, 0.2 * vel);
  for (let i = 0; i < b.length; i++) b[i] += 0.5 * vel * sin(120, i / SR) * expo(i / SR, 0.03) * att(i / SR, 0.0015);
  return fondu(b, 0.001, 0.04);
}
/** Balle qui roule sur la terre : bruit grave granuleux qui s'éteint. */
export function rouleTerre(sec = 1.6) {
  const b = bruit(sec, 21, () => 520, (t) => (0.6 + 0.4 * Math.sin(TAU * 9 * t)) * Math.min(1, t / 0.08) * Math.max(0, 1 - t / sec));
  const r = rng(22);
  for (let k = 0; k < 18; k++) ajouter(b, bande(0.02, 30 + k, () => 2400, 1.2, (t) => expo(t, 0.005)), r() * sec * 0.8, 0.12);
  return fondu(b, 0.02, 0.2);
}
/** Stade modeste : souffle de vent et rumeur lointaine très basse. */
export function stade(L: number, seed: number) {
  const xf = 1.5;
  const T = L + xf;
  const v = bruit(T, seed, (t) => 320 + 160 * Math.sin((TAU * 2 * t) / L + seed), (t) => 0.3 + 0.12 * Math.sin((TAU * 3 * t) / L + seed + 1));
  const m = bande(T, seed + 1, () => 700, 0.6, (t) => 0.1 + 0.05 * Math.sin((TAU * 3 * t) / L + seed * 2));
  const c = bande(T, seed + 2, () => 1300, 0.7, (t) => 0.06 + 0.04 * Math.sin((TAU * 4 * t) / L));
  return boucle(avecReverbe(somme(v, m, c), 0.12, 0.2, 0.8, 0.5).subarray(0, T * SR), L, xf);
}
void lisse;
