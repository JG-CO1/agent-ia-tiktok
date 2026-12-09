/**
 * Synthèse locale des sons des lieux « terrain », « quartier » et « lycee » de la vidéo « La vie de Michael Jordan racontée façon Roblox » :
 * ballon, filet, panier, pas, crissements, sifflet, batte et gant, casiers, crayon, foules SANS paroles (bruit filtré), ambiances. 100 % déterministe,
 * AUCUNE voix, AUCUNE musique. Utilisé par `scripts/gen-sfx-sportif-a.ts`.
 */
import { SR, TAU, aigu, ajouter, att, avecReverbe, bande, bruit, buf, expo, filtreBande, fondu, lisse, passeBas, passeHaut, rng, sin } from "./synth-numbers";

export const mel = (a: number, b: number, k: number) => a + (b - a) * k;

/** Boucle sans raccord : `b` fait L + xf secondes ; la queue (xf) est fondue sur le début. */
export function boucle(b: Float32Array, L: number, xf = 1.2) {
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

// ============================================================================ BALLON
export type Sol = "asphalte" | "parquet" | "herbe" | "dalle" | "carrelage";
/** Rebond de ballon de basket : corps grave, claquement de la peau, résonance du sol. */
export function rebond(sol: Sol, vel = 1, seed = 1) {
  const L = sol === "parquet" ? 0.5 : 0.32;
  const b = buf(L);
  const f0 = sol === "parquet" ? 118 : sol === "herbe" ? 90 : 132;
  const corps = sol === "herbe" ? 0.08 : sol === "parquet" ? 0.17 : 0.12;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.9 * sin(f0 * (1 + 0.9 * expo(t, 0.018)), t) * expo(t, corps) * att(t, 0.001);
    if (sol === "parquet") b[i] += 0.32 * sin(228, t, 1) * expo(t, 0.09) + 0.18 * sin(352, t, 2) * expo(t, 0.06);
    if (sol === "carrelage") b[i] += 0.25 * sin(410, t) * expo(t, 0.04);
  }
  const clic = bande(0.05, seed, () => (sol === "herbe" ? 700 : sol === "parquet" ? 1500 : 2300), 1.4, (t) => expo(t, sol === "herbe" ? 0.02 : 0.009));
  ajouter(b, clic, 0, sol === "herbe" ? 0.4 : 0.75);
  for (let i = 0; i < b.length; i++) b[i] *= vel;
  return fondu(sol === "parquet" || sol === "carrelage" ? avecReverbe(b, 0.25, 0.4, 0.8, 0.5) : b, 0.0005, 0.03);
}
/** Filet : soufflet d'air dans les cordes, très bref. */
export function filet(seed = 3) {
  const b = bande(0.5, seed, (t) => mel(5200, 2400, Math.min(1, t / 0.3)), 1.1, (t) => att(t, 0.01) * expo(t, 0.11));
  const c = aigu(0.5, seed + 1, (t) => att(t, 0.004) * expo(t, 0.05));
  ajouter(b, c, 0, 0.35);
  return fondu(b, 0.002, 0.08);
}
/** Choc du ballon sur le cercle : métal sourd, résonance courte. */
export function cercle(vel = 1) {
  const b = buf(0.9);
  const P: Array<[number, number, number]> = [[300, 0.8, 0.32], [610, 0.55, 0.22], [1010, 0.35, 0.15], [1600, 0.2, 0.1]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [f, a, d] of P) s += a * sin(f, t, f) * expo(t, d);
    b[i] = s * att(t, 0.0008) * vel;
  }
  ajouter(b, bande(0.04, 4, () => 2600, 1.2, (t) => expo(t, 0.01)), 0, 0.6);
  return fondu(b, 0.0005, 0.1);
}
/** Ballon qui roule sur l'asphalte (bruit grave modulé). */
export function roule(sec: number) {
  const b = bruit(sec, 9, () => 360, (t) => (0.7 + 0.3 * Math.sin(TAU * 3.2 * t)) * Math.min(1, t / 0.2) * Math.max(0, 1 - t / sec));
  return fondu(b, 0.05, 0.2);
}

// ============================================================================ PAS ET CHAUSSURES
export function pas(sol: "asphalte" | "carrelage" | "parquet" | "herbe" | "plancher", seed = 1, vel = 1) {
  const b = buf(0.3);
  const f = sol === "herbe" ? 700 : sol === "asphalte" ? 1800 : sol === "carrelage" ? 2600 : 1400;
  const corps = bande(0.1, seed, () => f, 1.0, (t) => att(t, 0.003) * expo(t, sol === "herbe" ? 0.05 : 0.025));
  ajouter(b, corps, 0, 0.8 * vel);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += 0.5 * vel * sin(sol === "plancher" ? 95 : 140, t) * expo(t, 0.04) * att(t, 0.002);
    if (sol === "carrelage") b[i] += 0.18 * vel * sin(3300, t) * expo(t, 0.012);
  }
  return fondu(b, 0.001, 0.05);
}
/** Crissement de baskets sur le parquet : glissando aigu bref, pulsé. */
export function crissement(sec = 0.28, seed = 2) {
  const b = buf(sec);
  const r = rng(seed);
  const f0 = 1500 + r() * 400;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const k = t / sec;
    const f = f0 * (1 + 0.5 * k) + 40 * Math.sin(TAU * 38 * t);
    b[i] = (0.5 * sin(f, t) + 0.22 * sin(f * 2.01, t)) * Math.sin(Math.PI * k) * (0.7 + 0.3 * Math.sin(TAU * 52 * t));
  }
  ajouter(b, bande(sec, seed + 1, () => 3400, 2.5, (t) => Math.sin((Math.PI * t) / sec)), 0, 0.3);
  return fondu(avecReverbe(b, 0.2, 0.3, 0.8, 0.5), 0.004, 0.05);
}

// ============================================================================ MÉTAL ET OBJETS
export function chaine(seed = 7) {
  const b = buf(1.5);
  const r = rng(seed);
  let t0 = 0;
  while (t0 < 1.2) {
    const f = 2200 + r() * 2600;
    const d = 0.03 + r() * 0.05;
    const m = buf(0.2);
    for (let i = 0; i < m.length; i++) {
      const t = i / SR;
      m[i] = (sin(f, t) * 0.5 + sin(f * 1.54, t) * 0.3 + sin(f * 2.31, t) * 0.18) * expo(t, d) * att(t, 0.0005);
    }
    ajouter(b, m, t0, 0.5 * (1 - t0 / 1.6));
    t0 += 0.03 + r() * 0.09;
  }
  return fondu(avecReverbe(b, 0.18, 0.4, 0.8, 0.55), 0.002, 0.15);
}
export function cadenas() {
  const b = buf(0.9);
  const P: Array<[number, number, number]> = [[780, 0.8, 0.2], [1630, 0.6, 0.14], [2490, 0.4, 0.1], [3600, 0.25, 0.06]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [f, a, d] of P) s += a * sin(f, t, f * 0.3) * expo(t, d);
    b[i] = s * att(t, 0.0006);
  }
  ajouter(b, bande(0.03, 5, () => 4000, 1.5, (t) => expo(t, 0.006)), 0, 0.7);
  return fondu(avecReverbe(b, 0.2, 0.4, 0.8, 0.5), 0.0006, 0.1);
}
/** Coup sourd : un poing qui tape contre quelque chose de lourd. */
export function choc(sec = 0.8) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(62 * (1 + 0.6 * expo(t, 0.05)), t) * expo(t, 0.22) * att(t, 0.002);
  }
  ajouter(b, bande(0.06, 11, () => 700, 0.9, (t) => expo(t, 0.018)), 0, 0.6);
  return fondu(avecReverbe(b, 0.2, 0.5, 0.82, 0.55), 0.001, 0.15);
}
/** Projecteur de terrain qui s'éteint : déclic puis ronflement qui retombe. */
export function lampeS() {
  const b = buf(1.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 100 * Math.exp(-t * 1.4) + 18;
    b[i] = (0.4 * sin(f, t) + 0.25 * sin(f * 2, t)) * expo(t, 0.5) * att(t, 0.004);
  }
  ajouter(b, bande(0.04, 3, () => 3000, 1.5, (t) => expo(t, 0.01)), 0, 0.9);
  ajouter(b, bande(0.06, 4, () => 900, 1.0, (t) => expo(t, 0.02)), 0.0, 0.5);
  return fondu(b, 0.0005, 0.3);
}
/** Casier qui claque : tôle, loquet, rebond. */
export function casier(seed = 3) {
  const b = buf(1.1);
  const P: Array<[number, number, number]> = [[205, 0.9, 0.2], [412, 0.6, 0.16], [690, 0.5, 0.13], [1180, 0.35, 0.09], [1900, 0.2, 0.06]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [f, a, d] of P) s += a * sin(f, t, f * 0.1) * expo(t, d);
    b[i] = s * att(t, 0.001);
  }
  ajouter(b, bande(0.08, seed, () => 2200, 0.9, (t) => expo(t, 0.02)), 0, 0.7);
  ajouter(b, bande(0.03, seed + 1, () => 4200, 1.4, (t) => expo(t, 0.006)), 0.09, 0.5); // loquet
  return fondu(avecReverbe(b, 0.35, 0.7, 0.84, 0.5), 0.0008, 0.2);
}
export function claquement() {
  const b = bande(0.35, 5, () => 1700, 0.9, (t) => att(t, 0.001) * expo(t, 0.035));
  ajouter(b, bande(0.06, 6, () => 4200, 1.2, (t) => expo(t, 0.008)), 0, 0.5);
  return fondu(avecReverbe(b, 0.3, 0.5, 0.82, 0.5), 0.0008, 0.1);
}
/** Frottement de crayon : traits de bruit aigu modulés (aucun chiffre ni lettre : le son seul). */
export function crayon(sec = 1.6, seed = 4) {
  const b = buf(sec);
  const r = rng(seed);
  for (let s = 0; s < 3; s++) {
    const t0 = 0.05 + s * (sec / 3.2);
    const d = 0.3 + r() * 0.2;
    const m = bande(d, seed + s, (t) => 3800 + 1500 * Math.sin(TAU * 11 * t), 1.6, (t) => Math.sin((Math.PI * t) / d) * (0.55 + 0.45 * Math.sin(TAU * 17 * t + s)));
    ajouter(b, m, t0, 0.5);
  }
  return fondu(b, 0.01, 0.08);
}
export function papier(seed = 2) {
  const b = buf(0.7);
  const r = rng(seed);
  for (let k = 0; k < 8; k++) {
    const t0 = r() * 0.45;
    ajouter(b, bande(0.06, seed + k, () => 3000 + r() * 3500, 1.1, (t) => att(t, 0.002) * expo(t, 0.02)), t0, 0.5);
  }
  return fondu(b, 0.003, 0.1);
}
export function plancher() {
  const b = buf(0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = mel(150, 210, Math.min(1, t / 0.5)) + 14 * Math.sin(TAU * 22 * t);
    b[i] = 0.35 * sin(f, t) * Math.sin((Math.PI * Math.min(1, t / 0.7))) * Math.min(1, (0.8 - t) / 0.1);
  }
  ajouter(b, bande(0.8, 2, () => 380, 3, (t) => 0.3 * Math.sin(Math.PI * Math.min(1, t / 0.7))), 0, 0.5);
  return fondu(b, 0.02, 0.15);
}

// ============================================================================ BASEBALL
export function batte() {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.8 * sin(420, t) * expo(t, 0.05) + 0.5 * sin(910, t, 1) * expo(t, 0.035) + 0.3 * sin(1730, t, 2) * expo(t, 0.02)) * att(t, 0.0005);
  }
  ajouter(b, bande(0.03, 8, () => 3200, 1.1, (t) => expo(t, 0.005)), 0, 1.0);
  return fondu(avecReverbe(b, 0.2, 0.4, 0.8, 0.5), 0.0003, 0.1);
}
export function gant() {
  const b = buf(0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.8 * sin(170 * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.07) * att(t, 0.001);
  }
  ajouter(b, bande(0.08, 10, () => 1000, 0.8, (t) => expo(t, 0.02)), 0, 0.9);
  return fondu(b, 0.0005, 0.06);
}
export function elan() {
  const b = bande(0.5, 12, (t) => mel(500, 1800, Math.min(1, t / 0.3)), 1.0, (t) => Math.sin((Math.PI * Math.min(1, t / 0.45))) * 0.7);
  return fondu(b, 0.03, 0.1);
}
export function lancer() {
  const b = bande(0.35, 13, (t) => mel(700, 2400, Math.min(1, t / 0.3)), 1.0, (t) => Math.sin((Math.PI * Math.min(1, t / 0.33))) * 0.5);
  return fondu(b, 0.02, 0.08);
}

// ============================================================================ SIFFLET, COUP DE CLOCHE
export function sifflet(sec = 0.9) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2850 + 40 * Math.sin(TAU * 5 * t);
    const tr = 0.65 + 0.35 * Math.sin(TAU * 34 * t);
    b[i] = (0.5 * sin(f, t) + 0.25 * sin(f * 2.0, t, 1)) * tr * att(t, 0.02) * Math.min(1, (sec - t) / 0.08);
  }
  ajouter(b, bande(sec, 4, () => 3000, 2.5, (t) => att(t, 0.02) * Math.min(1, (sec - t) / 0.08)), 0, 0.3);
  return fondu(avecReverbe(b, 0.25, 0.5, 0.82, 0.5), 0.005, 0.1);
}
/** Carillon doré (pas une cloche : trois partiels cristallins) : un trophée qui s'allume. */
export function carillon(f0: number, sec = 2.4) {
  const b = buf(sec);
  const P: Array<[number, number, number]> = [[1, 1, 1.6], [2.0, 0.5, 1.1], [2.76, 0.4, 0.9], [4.07, 0.25, 0.55], [5.4, 0.14, 0.35]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [r, a, d] of P) s += a * sin(f0 * r, t, r) * expo(t, d);
    b[i] = s * att(t, 0.002);
  }
  return fondu(avecReverbe(b, 0.5, 1.5, 0.87, 0.5), 0.001, 0.3);
}
export function buzzer() {
  const b = buf(0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(190, t) > 0 ? 0.35 : -0.35) * att(t, 0.01) * Math.min(1, (0.9 - t) / 0.05) + 0.2 * sin(380, t);
  }
  return fondu(avecReverbe(passeBas(b, () => 2400), 0.2, 0.5, 0.8, 0.5), 0.005, 0.1);
}

// ============================================================================ FOULES (bruit filtré, jamais de paroles)
/** Murmure de salle : bandes de bruit qui respirent ; `ardeur` 0 = calme, 1 = fort. */
export function murmure(L: number, seed: number, ardeur: number) {
  const xf = 1.5;
  const total = L + xf;
  const a = bande(total, seed, () => mel(520, 900, ardeur), 0.6, (t) => 0.5 + 0.5 * Math.sin((TAU * 3 * t) / L + seed));
  const c = bande(total, seed + 1, () => mel(1100, 1700, ardeur), 0.7, (t) => 0.4 + 0.4 * Math.sin((TAU * 4 * t) / L + seed * 2));
  const d = bruit(total, seed + 2, () => mel(260, 480, ardeur), (t) => 0.5 + 0.3 * Math.sin((TAU * 2 * t) / L + seed * 3));
  const s = somme(gain(a, 0.8), gain(c, 0.5), gain(d, 0.5));
  // quelques claquements de mains / cris courts lointains
  const r = rng(seed + 9);
  const n = Math.round(ardeur * 14 + 3);
  for (let k = 0; k < n; k++) {
    const t0 = r() * (L - 0.8);
    const d0 = 0.25 + r() * 0.35;
    ajouter(s, bande(d0, seed + 20 + k, () => 700 + r() * 900 + ardeur * 500, 1.3, (t) => Math.sin((Math.PI * t) / d0) * 0.35 * (0.4 + ardeur)), t0, 1);
  }
  return boucle(avecReverbe(s, 0.25, 0.1, 0.8, 0.5).subarray(0, s.length), L, xf);
}
/** Applaudissements : micro-claquements de densité croissante puis décroissante. */
export function applaudir(sec: number, seed: number, pic = 0.6) {
  const b = buf(sec);
  const r = rng(seed);
  const n = Math.round(sec * 340);
  for (let k = 0; k < n; k++) {
    const t0 = r() * sec;
    const dens = Math.sin((Math.PI * t0) / sec) ** 0.6;
    if (r() > dens) continue;
    ajouter(b, bande(0.025, seed + k, () => 1600 + r() * 3200, 1.0, (t) => att(t, 0.0008) * expo(t, 0.006)), t0, 0.35 * (0.4 + r() * 0.6) * pic);
  }
  return fondu(avecReverbe(b, 0.25, 0.4, 0.8, 0.5), 0.05, 0.2);
}
/** Ovation : houle de foule (bruit en formants vocaux, sans mot) + applaudissements. */
export function ovation(sec: number, seed: number) {
  const a = bande(sec, seed, (t) => 640 + 90 * Math.sin(TAU * 0.7 * t), 0.7, (t) => Math.sin((Math.PI * Math.min(1, t / sec)) ** 0.8) * (0.8 + 0.2 * Math.sin(TAU * 3.1 * t)));
  const c = bande(sec, seed + 1, (t) => 1250 + 150 * Math.sin(TAU * 0.5 * t), 0.8, (t) => Math.sin((Math.PI * Math.min(1, t / sec)) ** 0.8) * 0.7);
  const d = bruit(sec, seed + 2, () => 400, (t) => Math.sin((Math.PI * Math.min(1, t / sec)) ** 0.8) * 0.6);
  const s = somme(gain(a, 0.9), gain(c, 0.7), gain(d, 0.5), gain(applaudir(sec, seed + 3, 0.9), 0.8));
  return fondu(avecReverbe(s, 0.28, 1.0, 0.84, 0.5), 0.1, 0.5);
}
/** Cri de joie bref d'une foule (houle montante, sans mot). */
export function cri(sec = 1.1, seed = 8) {
  const a = bande(sec, seed, (t) => mel(520, 880, Math.min(1, t / 0.4)), 0.8, (t) => att(t, 0.06) * expo(Math.max(0, t - 0.1), 0.35));
  const c = bande(sec, seed + 1, (t) => mel(1100, 1700, Math.min(1, t / 0.4)), 0.9, (t) => att(t, 0.06) * expo(Math.max(0, t - 0.1), 0.3));
  return fondu(avecReverbe(somme(gain(a, 0.9), gain(c, 0.6)), 0.3, 0.8, 0.84, 0.5), 0.02, 0.3);
}

// ============================================================================ AMBIANCES
export function vent(L: number, seed: number, grave: number, aigue: number, rafales = 3) {
  const xf = 1.2;
  const b = bruit(L + xf, seed, (t) => grave + (aigue - grave) * (0.5 + 0.5 * Math.sin((TAU * rafales * t) / L + seed)), (t) => 0.5 + 0.5 * Math.sin((TAU * (rafales + 1) * t) / L + seed * 2) * 0.6);
  return boucle(b, L, xf);
}
export function grillons(L: number, seed: number) {
  const xf = 1.0;
  const b = buf(L + xf);
  const r = rng(seed);
  for (let g = 0; g < 7; g++) {
    const f = 4100 + r() * 900;
    const per = 0.07 + r() * 0.02;
    const ph = r() * 3;
    const m = buf(L + xf);
    for (let i = 0; i < m.length; i++) {
      const t = i / SR;
      const on = ((t + ph) % (per * 6)) < per * 3.5;
      const pulse = Math.max(0, Math.sin((TAU * (t + ph)) / per)) ** 2;
      m[i] = on ? sin(f, t) * pulse * 0.12 : 0;
    }
    ajouter(b, m, 0, 1);
  }
  return boucle(b, L, xf);
}
export function ronflement(L: number, f: number, v = 1) {
  const b = buf(L);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.5 * sin(f, t) + 0.3 * sin(f * 2, t, 1) + 0.15 * sin(f * 3, t, 2) + 0.08 * sin(f * 4, t, 3)) * (0.85 + 0.15 * Math.sin(TAU * (1 / L) * t)) * v;
  }
  return b;
}
export function pluie(L: number, seed: number) {
  const xf = 1.0;
  const b = passeHaut(bruit(L + xf, seed, () => 7500, () => 0.7), 900);
  const c = bande(L + xf, seed + 1, () => 2400, 0.5, () => 0.5);
  const r = rng(seed + 5);
  const g = buf(L + xf);
  for (let k = 0; k < (L + xf) * 70; k++) ajouter(g, bande(0.02, seed + k, () => 3000 + r() * 4000, 1.5, (t) => expo(t, 0.004)), r() * (L + xf - 0.05), 0.4);
  return boucle(somme(gain(b, 0.5), gain(c, 0.45), g), L, xf);
}
/** Oiseaux du matin : chants courts à glissandos. */
export function oiseaux(L: number, seed: number, densite = 26) {
  const xf = 1.0;
  const b = buf(L + xf);
  const r = rng(seed);
  for (let g = 0; g < densite; g++) {
    const t0 = r() * (L - 0.5);
    const f0 = 2600 + r() * 2400;
    const n = 2 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const ts = t0 + k * (0.09 + r() * 0.04);
      const dur = 0.07;
      const m = buf(dur);
      const gl = (r() - 0.4) * 1400;
      for (let i = 0; i < m.length; i++) {
        const t = i / SR;
        m[i] = sin(f0 + gl * (t / dur), t) * Math.sin((Math.PI * t) / dur) * 0.12;
      }
      ajouter(b, m, ts, 0.7 + r() * 0.3);
    }
  }
  return boucle(b, L, xf);
}
/** Ville qui s'éveille : grondement lointain, passages de voitures (houle de bruit), klaxon doux, sans voix. */
export function ville(L: number, seed: number) {
  const xf = 1.5;
  const b = bruit(L + xf, seed, () => 240, (t) => 0.5 + 0.25 * Math.sin((TAU * 2 * t) / L));
  const r = rng(seed + 3);
  for (let k = 0; k < 4; k++) {
    const t0 = r() * (L - 3);
    const d = 2.2 + r() * 1.2;
    const m = bruit(d, seed + 10 + k, (t) => mel(260, 700, Math.sin((Math.PI * t) / d)), (t) => Math.sin((Math.PI * t) / d) ** 2 * 0.7);
    ajouter(b, m, t0, 0.8);
  }
  ajouter(b, passeHaut(bruit(L + xf, seed + 30, () => 2600, () => 0.07), 600), 0, 1);
  return boucle(b, L, xf);
}
export function klaxon(sec = 0.5) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.5 * sin(392, t) + 0.5 * sin(494, t)) * 0.4 * att(t, 0.01) * Math.min(1, (sec - t) / 0.06) + 0.1 * (sin(784, t) + sin(988, t)) * 0.4;
  }
  return fondu(avecReverbe(passeBas(b, () => 2800), 0.3, 1.2, 0.85, 0.55), 0.005, 0.1);
}
/** Salle de sport vide ou pleine : souffle de ventilation, bourdon des lampes, écho. */
export function salle(L: number, seed: number, bourdon = 0.08) {
  const xf = 1.5;
  const b = bruit(L + xf, seed, () => 420, (t) => 0.35 + 0.15 * Math.sin((TAU * 2 * t) / L));
  const h = buf(L + xf);
  for (let i = 0; i < h.length; i++) h[i] = bourdon * (sin(100, i / SR) + 0.5 * sin(200, i / SR, 1) + 0.25 * sin(300, i / SR, 2));
  return boucle(somme(b, h), L, xf);
}
/** Couloir : néons qui bourdonnent (120 Hz), souffle, murmure lointain sans paroles. */
export function couloir(L: number, seed: number) {
  const xf = 1.5;
  const h = buf(L + xf);
  for (let i = 0; i < h.length; i++) {
    const t = i / SR;
    h[i] = 0.07 * (sin(120, t) + 0.6 * sin(240, t, 1) + 0.3 * sin(360, t, 2)) * (0.9 + 0.1 * Math.sin(TAU * 7 * t));
  }
  const m = bande(L + xf, seed, () => 650, 0.8, (t) => 0.35 + 0.2 * Math.sin((TAU * 3 * t) / L + seed));
  const n = bruit(L + xf, seed + 4, () => 300, () => 0.22);
  return boucle(somme(h, gain(m, 0.5), n), L, xf);
}
/** Chambre : très calme, souffle léger, loin les oiseaux. */
export function chambre(L: number, seed: number) {
  const xf = 1.2;
  const b = bruit(L + xf, seed, () => 240, (t) => 0.18 + 0.06 * Math.sin((TAU * 2 * t) / L));
  const o = oiseaux(L, seed + 3, 8);
  const O = new Float32Array(Math.round((L + xf) * SR));
  for (let i = 0; i < O.length; i++) O[i] = o[i % o.length];
  return boucle(somme(b, gain(O, 0.35)), L, xf);
}
/** Plaque cousue au cadre : souffle d'élan et ré-attaque (utile pour les cuts rapides) */
export function whoosh(sec = 0.5, seed = 1) {
  const b = bande(sec, seed, (t) => mel(300, 3200, lisse(t / sec)), 0.8, (t) => Math.sin((Math.PI * t) / sec) ** 1.4 * 0.8);
  return fondu(b, 0.02, 0.1);
}
void filtreBande;
