/**
 * Bruitages de « Règle n°6 » (immeuble) : 100 % synthétisés (déterministes, aucun échantillon externe), jamais de chanson ni de paroles.
 * Hall (rumeur, boucle), balance du hall (défilement, ding, « zéro »), ascenseurs (ouverture, claquement, arrêt, ding), rires indistincts, pas,
 * lévitation, décollage, séisme (grondement en boucle, secousse, fissures, panne, chutes), porte qui tombe, descente, sous-sol (bourdonnement en boucle),
 * cadran géant, pierre, souffle, don doré, allumage de la balance, étages qui se rallument, redressement, accord et notes dorés, plaque qui change.
 * Générés par `npx tsx scripts/gen-sfx-immeuble.ts` dans video/public/sfx/immeuble/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, bruit, reverbe, filtreBande, periodique,
  cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, piano, nappe, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
function bruitBlanc(n: number, seed: number) {
  const r = rng(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}
const clair = (t: number, a: number, b: number) => lisse((t - a) / (b - a));

// ------------------------------------------------------------------ Pas, hall
function pas(v: number) {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 104 : 90) * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.04) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.06, 41101 + v, () => (v ? 2600 : 2100), 1.6, (t) => expo(t, 0.012)), 0, 0.55);
  ajouter(b, bande(0.1, 41103 + v, () => 800 + v * 120, 1.4, (t) => lisse(t / 0.008) * expo(t, 0.035)), 0.01, 0.35);
  return fondu(avecSalle(b, 0.14, 0.76, 0.25), 0.0005, 0.1);
}
function pasPierre(v: number) {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 74 : 62) * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.06) * att(t, 0.001) * 0.8;
  }
  ajouter(b, bande(0.08, 41111 + v, () => 1500 + v * 300, 1.4, (t) => expo(t, 0.015)), 0, 0.5);
  return fondu(avecSalle(b, 0.4, 0.86, 0.9), 0.0005, 0.2);
}
/** Le hall : rumeur douce et lointaine (boucle de 8 s). */
function hall() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 41201);
  const bas = periodique(src, (x) => filtreBande(x, 300, 0.7));
  const moy = periodique(src, (x) => filtreBande(x, 1100, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + moy[i] * 0.16 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  // ronronnement des câbles d'ascenseur
  for (let i = 0; i < n; i++) b[i] += sin(62, i / SR) * 0.05 * (0.6 + 0.4 * Math.sin(TAU * 0.125 * (i / SR)));
  return b;
}
/** Le grondement du séisme : très grave, houleux (boucle de 6 s). */
function grondement() {
  const dur = 6;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 41301);
  const bas = periodique(src, (x) => filtreBande(x, 70, 1.2));
  const mid = periodique(src, (x) => filtreBande(x, 190, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.9 * (0.6 + 0.4 * Math.sin(TAU * (1 / 3) * t)) + mid[i] * 0.4 * (0.5 + 0.5 * Math.sin(TAU * (1 / 2) * t + 2)) + sin(41, t) * 0.25 + sin(49, t) * 0.18;
  }
  return b;
}
/** Le sous-sol : bourdonnement grave et froid, souffle d'air (boucle de 6 s). */
function sousSol() {
  const dur = 6;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 41401);
  const air = periodique(src, (x) => filtreBande(x, 520, 1.1));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = sin(55, t) * 0.4 + sin(82.5, t) * 0.18 * (0.6 + 0.4 * Math.sin(TAU * (1 / 3) * t)) + air[i] * 0.12 * (0.6 + 0.4 * Math.sin(TAU * (1 / 2) * t + 1));
  }
  return b;
}

// ------------------------------------------------------------------ Balance du hall
/** Chiffres qui défilent : tic-tic-tic rapides d'un afficheur mécanique. */
function balanceDefile() {
  const dur = 1.6;
  const b = buf(dur);
  let t = 0;
  let dt = 0.045;
  while (t < dur - 0.1) {
    ajouter(b, bande(0.025, 41501 + Math.round(t * 100), () => 3400 + (Math.round(t * 100) % 3) * 400, 2.2, (u) => expo(u, 0.006)), t, 0.45);
    t += dt;
    dt *= 1.025;
  }
  return fondu(b, 0.002, 0.2);
}
/** Ding de la balance : une note claire. */
function balanceDing() {
  const b = buf(1.8);
  ajouter(b, cloche(mf(88), 1.5, PARTIELS_CHAUDE, 0.7, { frappe: 0.15, brillance: 7000 }), 0, 0.5);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.001, 0.5);
}
/** « Zéro » : deux notes qui descendent, grave, sec. */
function balanceZero() {
  const b = buf(2.4);
  ajouter(b, cloche(mf(80), 1.4, PARTIELS_CHAUDE, 0.8, { frappe: 0.2, brillance: 5000 }), 0, 0.5);
  ajouter(b, cloche(mf(68), 2.0, PARTIELS_BRONZE, 1.0, { frappe: 0.25, brillance: 3000 }), 0.28, 0.7);
  return fondu(avecSalle(b, 0.3, 0.84, 0.9), 0.001, 0.7);
}

// ------------------------------------------------------------------ Ascenseurs
function ascOuvre() {
  const b = buf(1.1);
  ajouter(b, bande(0.8, 41601, (t) => 700 + 500 * lisse(t / 0.7), 1.2, (t) => lisse(t / 0.05) * lisse((0.8 - t) / 0.2) * 0.35), 0, 1);
  ajouter(b, bande(0.06, 41602, () => 2400, 1.8, (t) => expo(t, 0.012)), 0, 0.4);
  ajouter(b, bande(0.06, 41603, () => 2000, 1.8, (t) => expo(t, 0.012)), 0.75, 0.3);
  return fondu(avecSalle(b, 0.12, 0.74, 0.3), 0.002, 0.2);
}
function ascFerme() {
  const b = buf(0.9);
  ajouter(b, bande(0.55, 41611, (t) => 1200 - 500 * lisse(t / 0.5), 1.2, (t) => lisse(t / 0.04) * lisse((0.55 - t) / 0.15) * 0.35), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 0.5;
    if (t > 0) b[i] += sin(120 * (1 + 0.3 * expo(t, 0.02)), t) * expo(t, 0.05) * 0.55;
  }
  ajouter(b, bande(0.1, 41612, () => 1800, 1.3, (t) => expo(t, 0.02)), 0.5, 0.5);
  return fondu(avecSalle(b, 0.14, 0.76, 0.35), 0.002, 0.2);
}
/** Porte qui claque net : choc métallique, gros. */
function ascClaque() {
  const b = buf(1.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(80 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.12) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.2, 41621, () => 1600, 1.0, (t) => lisse(t / 0.004) * expo(t, 0.04) * 0.7), 0, 1);
  ajouter(b, cloche(mf(55), 1.0, PARTIELS_BRONZE, 0.5, { frappe: 0.4, brillance: 3000 }), 0.003, 0.25);
  return fondu(avecSalle(b, 0.3, 0.82, 0.7), 0.0005, 0.4);
}
function ascDing() {
  const b = buf(1.4);
  ajouter(b, cloche(mf(84), 1.1, PARTIELS_CHAUDE, 0.55, { frappe: 0.1, brillance: 6500 }), 0, 0.45);
  return fondu(avecSalle(b, 0.18, 0.76, 0.4), 0.001, 0.4);
}
/** Arrêt d'urgence : gémissement qui chute, puis choc. */
function ascArret() {
  const dur = 1.8;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 320 * Math.exp(-t * 1.3);
    b[i] += sin(f, t) * lisse(t / 0.05) * lisse((1.2 - t) / 0.6) * 0.35;
  }
  ajouter(b, bande(1.0, 41631, (t) => 900 - 500 * lisse(t / 0.9), 1.1, (t) => lisse(t / 0.05) * lisse((1.0 - t) / 0.5) * 0.3), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 1.1;
    if (t > 0) b[i] += sin(70 * (1 + 0.4 * expo(t, 0.03)), t) * expo(t, 0.1) * 0.8;
  }
  return fondu(avecSalle(b, 0.3, 0.84, 0.8), 0.003, 0.5);
}
/** Rires indistincts de foule (2,6 s) : grappes de petits éclats vocaux. */
function rires() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(41701);
  for (let k = 0; k < 34; k++) {
    const t0 = r() * (dur - 0.4);
    const f = 300 + r() * 260;
    const nb = 3 + Math.floor(r() * 3);
    for (let j = 0; j < nb; j++) {
      const c = Math.round((t0 + j * 0.11) * SR);
      for (let i = 0; i < Math.round(0.07 * SR); i++) {
        const t = i / SR;
        if (c + i < b.length) b[c + i] += (sin(f * (1 + 0.2 * t * 8), t) * 0.5 + sin(f * 2.4, t) * 0.25 + (r() * 2 - 1) * 0.15) * lisse(t / 0.01) * expo(t, 0.03) * 0.08;
      }
    }
  }
  return fondu(avecSalle(b, 0.12, 0.74, 0.3), 0.15, 0.4);
}

// ------------------------------------------------------------------ Pouvoirs
function levitation() {
  const dur = 2.4;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 160 * Math.pow(2.6, t / dur);
    b[i] += sin(f, t) * 0.25 * lisse(t / 0.4) * lisse((dur - t) / 0.7) + sin(f * 1.5, t) * 0.12 * lisse(t / 0.5) * lisse((dur - t) / 0.7);
  }
  ajouter(b, bande(dur, 41801, (t) => 600 + 2200 * lisse(t / dur), 1.0, (t) => lisse(t / 0.4) * lisse((dur - t) / 0.7) * 0.25), 0, 1);
  return fondu(avecSalle(b, 0.3, 0.82, 0.8), 0.01, 0.5);
}
function decollage() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 41811, (t) => 300 + 2600 * lisse(t / 1.2) * (1 - 0.5 * lisse((t - 1.4) / 1.0)), 0.8, (t) => lisse(t / 0.5) * lisse((dur - t) / 1.0) * 0.5), 0, 1);
  ajouter(b, bande(0.5, 41812, () => 1200, 0.9, (t) => lisse(t / 0.02) * expo(t, 0.18) * 0.4), 0.7, 1);
  return fondu(avecSalle(b, 0.25, 0.8, 0.6), 0.01, 0.5);
}

// ------------------------------------------------------------------ Séisme
function secousse() {
  const dur = 2.4;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(38 * (1 + 0.3 * expo(t, 0.4)), t) * lisse(t / 0.02) * expo(t, 0.7) * 0.9;
  }
  ajouter(b, bruit(dur, 41901, () => 260, (t) => lisse(t / 0.02) * expo(t, 0.5) * 0.9), 0, 1);
  ajouter(b, bande(1.0, 41902, () => 1400, 1.0, (t) => lisse(t / 0.02) * expo(t, 0.16) * 0.4), 0, 1);
  return fondu(avecSalle(b, 0.3, 0.84, 0.8), 0.003, 0.9);
}
function fissure() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(41911);
  for (let k = 0; k < 14; k++) {
    const t0 = r() * 0.9;
    ajouter(b, bande(0.05, 41912 + k, () => 1800 + r() * 3000, 1.6, (t) => expo(t, 0.01)), t0, 0.5);
  }
  ajouter(b, bande(1.2, 41913, (t) => 700 + 500 * Math.sin(t * 30), 0.9, (t) => lisse(t / 0.1) * lisse((1.2 - t) / 0.5) * 0.3), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(52, t) * lisse(t / 0.08) * expo(t, 0.5) * 0.4;
  }
  return fondu(avecSalle(b, 0.25, 0.82, 0.6), 0.003, 0.4);
}
/** La panne : le courant lâche, descente de tonalité + claquement des néons. */
function panne() {
  const dur = 3.2;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 520 * Math.exp(-t * 1.0);
    b[i] += sin(f, t) * lisse(t / 0.03) * lisse((2.6 - t) / 1.6) * 0.3 + sin(f * 2.01, t) * lisse(t / 0.03) * lisse((2.0 - t) / 1.2) * 0.15;
  }
  const r = rng(41921);
  for (let k = 0; k < 9; k++) ajouter(b, bande(0.04, 41922 + k, () => 2500 + r() * 2500, 1.8, (t) => expo(t, 0.008)), 0.05 + k * 0.11 + r() * 0.1, 0.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 1.0;
    if (t > 0) b[i] += sin(46 * (1 + 0.3 * expo(t, 0.05)), t) * expo(t, 0.35) * 0.7;
  }
  return fondu(avecSalle(b, 0.35, 0.86, 1.0), 0.002, 1.0);
}
function voitureChute() {
  const dur = 2.4;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 760 - 560 * lisse(t / 0.7);
    if (t < 0.8) b[i] += sin(f, t) * lisse(t / 0.02) * lisse((0.8 - t) / 0.3) * 0.12;
  }
  for (const [t0, a] of [[0.7, 1.0], [1.02, 0.5], [1.22, 0.25]] as Array<[number, number]>) {
    for (let i = 0; i < Math.round(0.8 * SR); i++) {
      const t = i / SR;
      const j = Math.round(t0 * SR) + i;
      if (j < b.length) b[j] += sin(70 * (1 + 0.4 * expo(t, 0.04)), t) * expo(t, 0.09) * att(t, 0.001) * a * 0.9;
    }
    ajouter(b, bande(0.3, 41931 + Math.round(t0 * 10), () => 1500, 0.9, (t) => lisse(t / 0.003) * expo(t, 0.07) * 0.8), t0, a);
  }
  ajouter(b, bande(0.3, 41932, () => 4200, 2, (t) => expo(t, 0.04) * 0.4), 0.72, 1);
  return fondu(avecSalle(b, 0.3, 0.82, 0.8), 0.001, 0.7);
}
function chuteCousin() {
  const dur = 2.2;
  const b = buf(dur);
  ajouter(b, bande(1.0, 41941, (t) => 3000 - 2200 * lisse(t / 1.0), 0.9, (t) => lisse(t / 0.08) * lisse((1.0 - t) / 0.2) * 0.4), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 1.0;
    if (t > 0) b[i] += sin(66 * (1 + 0.5 * expo(t, 0.04)), t) * expo(t, 0.14) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.3, 41942, () => 1100, 0.9, (t) => lisse(t / 0.003) * expo(t, 0.08) * 0.7), 1.0, 1);
  return fondu(avecSalle(b, 0.28, 0.82, 0.7), 0.002, 0.6);
}

// ------------------------------------------------------------------ « Le mien », le sous-sol
function porteTombe() {
  const dur = 2.6;
  const b = buf(dur);
  // gémissement de charnière puis chute et choc profond
  ajouter(b, bande(1.1, 42001, (t) => 500 + 900 * lisse(t / 1.0), 6, (t) => lisse(t / 0.1) * lisse((1.1 - t) / 0.2) * 0.5), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 1.0;
    if (t > 0) b[i] += sin(48 * (1 + 0.5 * expo(t, 0.05)), t) * expo(t, 0.3) * att(t, 0.001) * 1.0;
  }
  ajouter(b, bande(0.5, 42002, () => 1300, 0.9, (t) => lisse(t / 0.004) * expo(t, 0.08) * 0.8), 1.0, 1);
  ajouter(b, cloche(mf(48), 1.4, PARTIELS_BRONZE, 0.7, { frappe: 0.3, brillance: 2600 }), 1.0, 0.25);
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.003, 0.8);
}
function descente() {
  const dur = 3.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 42011, () => 340, 1.0, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.8) * 0.45), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(58 + 4 * Math.sin(t * 5), t) * lisse(t / 0.4) * lisse((dur - t) / 0.8) * 0.3;
  }
  const r = rng(42012);
  for (let k = 0; k < 10; k++) ajouter(b, bande(0.08, 42013 + k, () => 900 + r() * 700, 1.4, (t) => expo(t, 0.02)), 0.3 + k * 0.28 + r() * 0.1, 0.3);
  return fondu(avecSalle(b, 0.25, 0.82, 0.6), 0.02, 0.8);
}
function quaiOuvre() {
  const b = buf(1.8);
  ajouter(b, bande(1.2, 42021, (t) => 400 + 300 * lisse(t / 1.0), 1.2, (t) => lisse(t / 0.08) * lisse((1.2 - t) / 0.3) * 0.4), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 1.1;
    if (t > 0) b[i] += sin(62 * (1 + 0.4 * expo(t, 0.04)), t) * expo(t, 0.15) * 0.7;
  }
  ajouter(b, bande(0.1, 42022, () => 1500, 1.3, (t) => expo(t, 0.02)), 1.1, 0.4);
  return fondu(avecSalle(b, 0.35, 0.86, 0.9), 0.003, 0.5);
}
function cadranTic() {
  const b = buf(1.6);
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < Math.round(0.4 * SR); i++) {
      const t = i / SR;
      const j = Math.round(k * 0.34 * SR) + i;
      if (j < b.length) b[j] += sin(210, t) * expo(t, 0.04) * att(t, 0.001) * 0.5 + sin(420, t) * expo(t, 0.03) * 0.2;
    }
  }
  return fondu(avecSalle(b, 0.45, 0.88, 1.2), 0.002, 0.5);
}
function cadranAffole() {
  const dur = 2.4;
  const b = buf(dur);
  let t = 0;
  let dt = 0.2;
  while (t < dur - 0.2) {
    ajouter(b, bande(0.04, 42031 + Math.round(t * 100), () => 2600, 1.6, (u) => expo(u, 0.007)), t, 0.4);
    for (let i = 0; i < Math.round(0.2 * SR); i++) {
      const u = i / SR;
      const j = Math.round(t * SR) + i;
      if (j < b.length) b[j] += sin(210 * (1 + 0.5 * (t / dur)), u) * expo(u, 0.04) * 0.25;
    }
    t += dt;
    dt = Math.max(0.035, dt * 0.86);
  }
  for (let i = 0; i < b.length; i++) {
    const u = i / SR;
    b[i] += sin(330 * Math.pow(2.5, u / dur), u) * 0.12 * clair(u, 0.4, 1.6) * lisse((dur - u) / 0.5);
  }
  return fondu(avecSalle(b, 0.35, 0.86, 0.9), 0.003, 0.6);
}
function pierre() {
  const b = buf(2.0);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(45 * (1 + 0.3 * expo(t, 0.1)), t) * expo(t, 0.3) * lisse(t / 0.01) * 0.7;
  }
  ajouter(b, bande(0.6, 42041, (t) => 500 + 300 * Math.sin(t * 30), 1.0, (t) => lisse(t / 0.02) * expo(t, 0.2) * 0.3), 0, 1);
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.003, 0.7);
}
function souffleCourt() {
  const b = buf(1.5);
  for (const t0 of [0.0, 0.5, 0.95]) ajouter(b, bande(0.38, 42051 + Math.round(t0 * 10), (t) => 1400 - 400 * t, 0.9, (t) => lisse(t / 0.08) * lisse((0.38 - t) / 0.2) * 0.35), t0, 1);
  return fondu(avecSalle(b, 0.12, 0.76, 0.4), 0.01, 0.3);
}
/** Don doré : un souffle d'étincelles qui monte (la lumière de maman rejoint la balance). */
function donOr() {
  const dur = 3.0;
  const b = buf(dur);
  for (const [t0, m] of [[0, 84], [0.18, 88], [0.36, 91], [0.6, 96], [0.9, 100]] as Array<[number, number]>) ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.8, { frappe: 0.05, brillance: 9000 }), t0, 0.26);
  ajouter(b, nappe([60, 67, 72, 76].map(mf), 2.4, { att: 0.8, rel: 1.4, coupe: 3000, voix: 3, detune: 6, vib: 0.003, vol: 0.4, graine: 291 }), 0, 0.6);
  return fondu(avecSalle(b, 0.45, 0.88, 1.2), 0.005, 1.2);
}
function mainPose() {
  const b = buf(1.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(130 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.08) * att(t, 0.002) * 0.6;
  }
  ajouter(b, cloche(mf(72), 1.0, PARTIELS_CHAUDE, 0.6, { frappe: 0.1, brillance: 5000 }), 0.02, 0.2);
  return fondu(avecSalle(b, 0.35, 0.86, 0.7), 0.001, 0.5);
}
/** Allumage de la balance : coup d'or, vague qui monte, accord, étincelles. */
function allumage() {
  const dur = 5.0;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(40, t) * expo(t, 0.5) * att(t, 0.005) * 0.9;
  }
  ajouter(b, bande(2.4, 42101, (t) => 400 + 4200 * lisse(t / 1.4), 0.8, (t) => lisse(t / 0.03) * expo(t, 0.9) * 0.55), 0, 1);
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 4.2, { att: 0.3, rel: 1.8, coupe: 3200, voix: 4, detune: 7, vib: 0.003, vol: 0.55, graine: 293 }), 0.05, 0.9);
  for (const [t0, m] of [[0.1, 96], [0.3, 100], [0.5, 103], [0.8, 108]] as Array<[number, number]>) ajouter(b, cloche(mf(m), 1.4, PARTIELS_CHAUDE, 0.7, { frappe: 0.05, brillance: 9500 }), t0, 0.2);
  return fondu(avecSalle(b, 0.5, 0.9, 1.5), 0.002, 1.6);
}
/** Un étage qui se rallume : clic de relais puis petite note claire. */
function etageOn() {
  const b = buf(0.9);
  ajouter(b, bande(0.04, 42111, () => 3200, 1.8, (t) => expo(t, 0.007)), 0, 0.5);
  ajouter(b, cloche(mf(93), 0.7, PARTIELS_CHAUDE, 0.35, { frappe: 0.05, brillance: 8000 }), 0.02, 0.3);
  return fondu(avecSalle(b, 0.2, 0.78, 0.4), 0.001, 0.3);
}
/** L'immeuble se redresse : grincement de métal qui revient d'aplomb, craquements, puis calme. */
function redresse() {
  const dur = 3.4;
  const b = buf(dur);
  ajouter(b, bande(2.4, 42121, (t) => 90 + 60 * Math.sin(t * 4) + 200 * lisse(t / 2.0), 3, (t) => lisse(t / 0.3) * lisse((2.4 - t) / 0.7) * 0.5), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(44 + 6 * lisse(t / 2.0), t) * lisse(t / 0.3) * lisse((2.8 - t) / 1.0) * 0.45;
  }
  const r = rng(42122);
  for (let k = 0; k < 8; k++) ajouter(b, bande(0.06, 42123 + k, () => 1200 + r() * 2000, 1.6, (t) => expo(t, 0.012)), 0.1 + r() * 2.0, 0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 2.3;
    if (t > 0) b[i] += sin(60 * (1 + 0.3 * expo(t, 0.05)), t) * expo(t, 0.25) * 0.5;
  }
  return fondu(avecSalle(b, 0.3, 0.84, 0.9), 0.02, 0.9);
}
/** La plaque qui change de numéro : tic mécanique, deux clics, petite note. */
function plaqueChange() {
  const b = buf(1.6);
  ajouter(b, bande(0.04, 42131, () => 2000, 1.6, (t) => expo(t, 0.008)), 0, 0.6);
  ajouter(b, bande(0.04, 42132, () => 2800, 1.6, (t) => expo(t, 0.008)), 0.12, 0.5);
  ajouter(b, bande(0.5, 42133, (t) => 1800 + 400 * Math.sin(t * 60), 1.2, (t) => lisse(t / 0.02) * lisse((0.5 - t) / 0.2) * 0.2), 0.16, 1);
  ajouter(b, cloche(mf(79), 1.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.1, brillance: 6000 }), 0.55, 0.25);
  return fondu(avecSalle(b, 0.3, 0.84, 0.8), 0.001, 0.5);
}

// ------------------------------------------------------------------ Dorés
function accordOr() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 5.6, { att: 1.2, rel: 2.2, coupe: 2600, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 197 }), 0, 1);
  for (const [t, m, v] of [[0, 64, 0.55], [0.12, 67, 0.45], [0.24, 72, 0.45], [0.38, 76, 0.4], [0.55, 79, 0.3]] as Array<[number, number, number]>) ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 2.0);
}
function noteOr(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}

export function genererImmeuble(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("pas-a", pas(0), 0.65);
  w("pas-b", pas(1), 0.65);
  w("pas-pierre-a", pasPierre(0), 0.7);
  w("pas-pierre-b", pasPierre(1), 0.7);
  w("hall", hall(), 0.4);
  w("grondement", grondement(), 0.7);
  w("sous-sol", sousSol(), 0.5);
  w("balance-defile", balanceDefile(), 0.5);
  w("balance-ding", balanceDing(), 0.6);
  w("balance-zero", balanceZero(), 0.7);
  w("ascenseur-ouvre", ascOuvre(), 0.55);
  w("ascenseur-ferme", ascFerme(), 0.6);
  w("ascenseur-claque", ascClaque(), 0.85);
  w("ascenseur-ding", ascDing(), 0.55);
  w("ascenseur-arret", ascArret(), 0.8);
  w("rires", rires(), 0.5);
  w("levitation", levitation(), 0.6);
  w("decollage", decollage(), 0.6);
  w("whoosh-grue", whooshGrue(), 0.6);
  w("secousse", secousse(), 0.85);
  w("fissure", fissure(), 0.7);
  w("panne", panne(), 0.8);
  w("voiture-chute", voitureChute(), 0.85);
  w("chute-cousin", chuteCousin(), 0.8);
  w("porte-tombe", porteTombe(), 0.9);
  w("descente", descente(), 0.6);
  w("quai-ouvre", quaiOuvre(), 0.7);
  w("cadran-tic", cadranTic(), 0.6);
  w("cadran-affole", cadranAffole(), 0.6);
  w("pierre", pierre(), 0.7);
  w("souffle-court", souffleCourt(), 0.5);
  w("don-or", donOr(), 0.7);
  w("main-pose", mainPose(), 0.6);
  w("allumage", allumage(), 0.9);
  w("etage-on", etageOn(), 0.6);
  w("redresse", redresse(), 0.8);
  w("plaque-change", plaqueChange(), 0.6);
  w("accord-or", accordOr(), 0.8);
  w("note-or", noteOr(72), 0.7);
  w("note-or-haute", noteOr(79, 7.5), 0.6);
  ecrireManifeste(dir);
}

/** Passage de grue : souffle d'air qui file (chute ou montée). */
function whooshGrue() {
  const dur = 2.2;
  const b = buf(dur);
  ajouter(b, bande(dur, 42141, (t) => 400 + 2400 * Math.sin(Math.PI * clair(t, 0, dur)), 0.9, (t) => lisse(t / 0.4) * lisse((dur - t) / 0.8) * 0.5), 0, 1);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.01, 0.6);
}
