/**
 * Bruitages de « Règle n°4 de la ville » (vidéo regle-rives) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Eau du canal et de l'écluse (boucles), barque (rame, clapotis, bois), tampon sur la paume (deux timbres : ocre chaud, turquoise cristallin),
 * main sur le mur, foule qui crie « Choisis ! » (bruit de foule à formants, jamais de voix parlée), foule de joie, pas sur le pont de bois,
 * barrière de bois (qui s'abaisse, qui se lève), lettres glissées dans les boîtes, enveloppes qui volent, porte qui grince, caisse du grenier,
 * papier de la photo, souvenir (flash-back), grillons de nuit, cœur, accord final.
 * Générés par `npx tsx scripts/gen-sfx-rives.ts` dans video/public/sfx/rives/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe, filtreBande,
  cloche, PARTIELS_CHAUDE, marimba, piano, nappe, periodique, chant, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

const humps = (dur: number, a = 0.1, c = 0.25) => (t: number) => lisse(t / a) * lisse((dur - t) / c);
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
/** Ajoute `src` dans `dst` à partir de l'instant `a`, en repliant sur la fin (boucle parfaite). */
function ajouterBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length;
  const d0 = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(d0 + i) % n] += src[i] * gain;
}
function bruitBlanc(n: number, seed: number) {
  const r = rng(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}

// ------------------------------------------------------------------ Eau
/** Eau du canal (boucle de 8 s) : clapotis doux contre la pierre, bulles, léger sifflement des vaguelettes. */
function eauCanal() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 9001);
  const bas = periodique(src, (x) => filtreBande(x, 520, 0.6));
  const moy = periodique(src, (x) => filtreBande(x, 1700, 0.8));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const houle = 0.55 + 0.3 * Math.sin(TAU * 0.25 * t + 0.4) + 0.15 * Math.sin(TAU * 0.5 * t + 2);
    b[i] = bas[i] * 0.55 * houle + moy[i] * 0.22 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  const r = rng(9002);
  for (let k = 0; k < 70; k++) {
    const t0 = r() * (dur - 0.2);
    const f = 400 + r() * 900;
    const d = 0.05 + 0.06 * r();
    for (let i = 0; i < Math.round(d * 2 * SR); i++) {
      const t = i / SR;
      b[(Math.round(t0 * SR) + i) % n] += sin(f * (1 + 1.6 * t / d), t) * expo(t, d * 0.5) * att(t, 0.003) * 0.06;
    }
  }
  return b;
}
/** Un coup de rame : fendre l'eau, éclaboussure, gouttes qui retombent. */
function rameCoup(vel = 1) {
  const dur = 1.5;
  const b = buf(dur);
  ajouter(b, bande(0.55, 9101, (t) => 2600 - 1800 * lisse(t / 0.5), 0.9, (t) => lisse(t / 0.06) * lisse((0.55 - t) / 0.3) * 0.7), 0, vel);
  ajouter(b, bande(0.9, 9102, (t) => 600 + 300 * Math.sin(TAU * 3 * t), 1.1, (t) => lisse(t / 0.1) * lisse((0.9 - t) / 0.5) * 0.6), 0.1, vel);
  const r = rng(9103);
  for (let k = 0; k < 9; k++) {
    const f = 900 + r() * 1700;
    for (let i = 0; i < Math.round(0.12 * SR); i++) {
      const t = i / SR;
      const j = Math.round((0.35 + r() * 0.9) * SR) + i;
      if (j < b.length) b[j] += sin(f * (1 + 1.2 * t / 0.05), t) * expo(t, 0.025) * att(t, 0.002) * 0.06 * vel;
    }
  }
  return b;
}
/** Clapotis régulier d'une barque qui avance (boucle de 8 s : un coup de rame toutes les 1,6 s), tolet de bois qui grince. */
function clapotisBarque() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const fond = periodique(bruitBlanc(n, 9201), (x) => filtreBande(x, 600, 0.7));
  for (let i = 0; i < n; i++) b[i] += fond[i] * 0.25;
  for (let k = 0; k < 5; k++) {
    ajouterBoucle(b, rameCoup(0.9 + 0.1 * (k % 2)), k * 1.6, 0.9);
    // tolet : petit grincement de bois à chaque coup
    const c = buf(0.35);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(310 + 90 * Math.sin(TAU * 7 * t), t) * 0.5 + sin(620, t, 1) * 0.2) * lisse(t / 0.03) * lisse((0.35 - t) / 0.15) * 0.1;
    }
    ajouterBoucle(b, c, k * 1.6 - 0.05 < 0 ? k * 1.6 - 0.05 + dur : k * 1.6 - 0.05, 1);
  }
  return b;
}
/** L'écluse qui gronde (boucle de 8 s) : eau qui passe sous les vannes, grondement grave, bois qui travaille. */
function ecluseGronde() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 9301);
  const grave = periodique(src, (x) => filtreBande(x, 110, 0.7));
  const flot = periodique(src, (x) => filtreBande(x, 380, 0.5));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const m = 0.65 + 0.35 * Math.sin(TAU * 0.125 * t + 0.8);
    b[i] = grave[i] * 1.4 * m + flot[i] * 0.45 * (0.6 + 0.4 * Math.sin(TAU * 0.25 * t)) + sin(41, t) * 0.12 * m + sin(61.5, t, 1.3) * 0.08;
  }
  // bois qui craque, deux fois dans la boucle
  for (const [t0, f] of [[2.1, 143], [5.6, 118]] as number[][]) {
    const c = buf(1.0);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f * (1 + 0.25 * lisse(t / 0.7)) + 12 * Math.sin(TAU * 31 * t), t) * 0.6 + sin(f * 2.02, t) * 0.2) * lisse(t / 0.08) * lisse((1 - t) / 0.4) * 0.13;
    }
    ajouterBoucle(b, c, t0, 1);
  }
  return b;
}

// ------------------------------------------------------------------ Le tampon
/** Main à plat sur un mur de pierre. */
function mainMur() {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(105 * (1 + 0.4 * expo(t, 0.03)), t) * expo(t, 0.05) * att(t, 0.002) * 0.9;
  }
  ajouter(b, bande(0.1, 9401, () => 1400, 1.6, (t) => expo(t, 0.015)), 0, 0.5);
  return fondu(avecSalle(b, 0.15, 0.7, 0.3), 0.0005, 0.2);
}
/** La ville tamponne la paume : choc sourd, « pschh » humide, puis un timbre (ocre : cloche chaude grave ; turquoise : verre clair aigu). */
function tampon(turquoise: boolean) {
  const dur = 2.6;
  const b = buf(dur);
  for (let i = 0; i < Math.round(0.7 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(68 * (1 + 0.6 * expo(t, 0.05)), t) * 0.9 + sin(136, t, 1) * 0.25) * expo(t, 0.14) * att(t, 0.003);
  }
  ajouter(b, bande(0.45, 9501, (t) => 2200 - 1500 * lisse(t / 0.35), 1.0, (t) => lisse(t / 0.015) * lisse((0.45 - t) / 0.3) * 0.5), 0.02, 1);
  const f0 = turquoise ? 88 : 69;
  ajouter(b, cloche(mf(f0), 2.2, PARTIELS_CHAUDE, turquoise ? 0.9 : 1.3, { frappe: 0.1, brillance: turquoise ? 6000 : 3200 }), 0.06, turquoise ? 0.42 : 0.5);
  if (turquoise) ajouter(b, cloche(mf(f0 + 7), 1.6, PARTIELS_CHAUDE, 0.7, { frappe: 0.05, brillance: 6500 }), 0.12, 0.26);
  else ajouter(b, marimba(f0 - 12, 1.2, 0.6), 0.04, 0.4);
  return fondu(avecSalle(b, 0.35, 0.84, 1.1), 0.0006, 0.7);
}

// ------------------------------------------------------------------ Foules (formants, jamais de parole)
/** Une voix de foule : consonne soufflée (« ch ») puis voyelle qui glisse. */
function voixFoule(dur: number, f0: number, voyelle: string, glisse: number, graine: number, souffle = 0.14) {
  const v = chant((t) => f0 * (1 + glisse * lisse(t / dur)) * (1 + 0.03 * Math.sin(TAU * 6.3 * t + graine)), dur, voyelle, { vib: 0.012, vibHz: 5.5, souffle, amp: (t) => lisse(t / 0.04) * lisse((dur - t) / (dur * 0.35)), plafond: 3800 });
  return v;
}
/** Une foule qui hurle « Choi-sis ! » : deux syllabes (o puis i) × 18 voix désaccordées, souffle de consonne, deux salves. */
function fouleChoisis() {
  const dur = 3.1;
  const b = buf(dur);
  const r = rng(9601);
  const salve = (t0: number, force: number) => {
    for (let k = 0; k < 18; k++) {
      const f0 = 150 + r() * 210;
      const jitter = r() * 0.09;
      ajouter(b, voixFoule(0.34, f0, "oh", 0.18, k, 0.2), t0 + jitter, 0.4 * force);
      ajouter(b, voixFoule(0.55, f0 * 1.12, k % 3 === 0 ? "ah" : "ii", -0.1, k + 40, 0.12), t0 + 0.3 + jitter, 0.36 * force);
    }
    ajouter(b, bande(0.2, 9602 + Math.round(t0 * 10), () => 3100, 0.9, (t) => lisse(t / 0.01) * expo(t, 0.05)), t0, 0.5 * force);
    ajouter(b, bande(0.8, 9603 + Math.round(t0 * 10), (t) => 1100 + 600 * Math.sin(TAU * 3 * t), 0.6, humps(0.8, 0.05, 0.5)), t0 + 0.1, 0.18 * force);
  };
  salve(0.08, 0.85);
  salve(1.35, 1.0);
  return fondu(avecSalle(b, 0.35, 0.86, 1.4), 0.004, 0.9);
}
/** La rive entière qui traverse : cris de joie qui montent, applaudissements. */
function fouleJoie() {
  const dur = 5.2;
  const b = buf(dur);
  const r = rng(9701);
  for (let k = 0; k < 24; k++) {
    const t0 = 0.05 + r() * 1.6;
    const f0 = 170 + r() * 260;
    const d = 1.1 + r() * 1.6;
    ajouter(b, chant((t) => f0 * (1 + 0.35 * lisse(t / 0.4) - 0.1 * lisse((t - 0.5) / d)), d, k % 2 ? "ah" : "oh", { vib: 0.015, vibHz: 6 + r() * 2, souffle: 0.1, amp: (t) => lisse(t / 0.12) * lisse((d - t) / (d * 0.6)) }), t0, 0.28);
  }
  const rr = rng(9702);
  for (let k = 0; k < 210; k++) {
    const t0 = 0.7 + rr() ** 0.8 * 3.6;
    ajouter(b, bande(0.035, 9710 + k, () => 1800 + rr() * 2600, 1.4, (t) => expo(t, 0.008)), t0, 0.22 * lisse((dur - t0) / 1.4));
  }
  return fondu(avecSalle(b, 0.4, 0.86, 1.6), 0.01, 1.4);
}

// ------------------------------------------------------------------ Bois
/** Pas sur les planches du pont : creux de bois, craquement bref. */
function pasBois(v: number) {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin((v ? 138 : 122) * (1 + 0.35 * expo(t, 0.03)), t) * 0.8 + sin(v ? 290 : 262, t, 1) * 0.3) * expo(t, 0.06) * att(t, 0.001);
  }
  ajouter(b, bande(0.08, 9801 + v, () => (v ? 900 : 760), 2.2, (t) => expo(t, 0.012)), 0, 0.55);
  ajouter(b, bande(0.18, 9803 + v, (t) => 1500 + 700 * lisse(t / 0.12), 3, (t) => lisse(t / 0.01) * expo(t, 0.05)), 0.03, 0.12);
  return fondu(avecSalle(b, 0.12, 0.7, 0.25), 0.0005, 0.2);
}
/** La barrière de bois qui s'abaisse (ou se relève) : grincement du pivot, lourd choc de fin. */
function barriere(leve: boolean) {
  const dur = 1.9;
  const b = buf(dur);
  for (let i = 0; i < Math.round(1.0 * SR); i++) {
    const t = i / SR;
    const u = leve ? 1 - t / 1.0 : t / 1.0;
    b[i] += (sin(150 + 120 * u + 14 * Math.sin(TAU * 23 * t), t) * 0.55 + sin(300 + 240 * u, t, 0.8) * 0.18) * lisse(t / 0.1) * lisse((1.0 - t) / 0.3) * 0.5;
  }
  const choc = leve ? 0.05 : 1.0;
  for (let i = 0; i < Math.round(0.7 * SR); i++) {
    const t = i / SR;
    const j = Math.round(choc * SR) + i;
    if (j < b.length) b[j] += (sin(72 * (1 + 0.5 * expo(t, 0.04)), t) * 0.95 + sin(144, t, 1) * 0.3) * expo(t, 0.11) * att(t, 0.002) * (leve ? 0.35 : 1);
  }
  ajouter(b, bande(0.12, 9901, () => 1100, 2, (t) => expo(t, 0.015)), choc, leve ? 0.3 : 0.7);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.004, 0.4);
}
/** Porte de bois qui grince lentement. */
function porteGrince() {
  const dur = 2.6;
  const b = buf(dur);
  for (let i = 0; i < Math.round(2.2 * SR); i++) {
    const t = i / SR;
    const f = 190 + 150 * lisse(t / 1.0) - 60 * lisse((t - 1.4) / 0.8) + 18 * Math.sin(TAU * 11 * t);
    const am = (0.55 + 0.45 * Math.sin(TAU * 7.3 * t + 1)) * lisse(t / 0.12) * lisse((2.2 - t) / 0.4);
    b[i] += (sin(f, t) * 0.5 + sin(f * 2.01, t, 1) * 0.3 + sin(f * 3.02, t, 2) * 0.16) * am * 0.5;
  }
  ajouter(b, bande(2.2, 9951, (t) => 1500 + 900 * Math.sin(TAU * 0.9 * t), 1.6, (t) => 0.12 * lisse(t / 0.2) * lisse((2.2 - t) / 0.5)), 0, 1);
  // loquet
  ajouter(b, bande(0.05, 9952, () => 2600, 3, (t) => expo(t, 0.009)), 0, 0.5);
  ajouter(b, bande(0.06, 9953, () => 3000, 3, (t) => expo(t, 0.01)), 2.3, 0.35);
  return fondu(avecSalle(b, 0.25, 0.78, 0.6), 0.003, 0.5);
}
/** Couvercle de caisse qu'on soulève (grenier) : craquement, choc de bois, poussière. */
function caisseOuvre() {
  const dur = 1.9;
  const b = buf(dur);
  for (let i = 0; i < Math.round(1.1 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(95 + 190 * lisse(t / 0.9) + 20 * Math.sin(TAU * 17 * t), t) * 0.55 + sin(380, t, 0.4) * 0.15) * lisse(t / 0.1) * lisse((1.1 - t) / 0.3) * 0.5;
  }
  for (let i = 0; i < Math.round(0.5 * SR); i++) {
    const t = i / SR;
    b[Math.round(1.15 * SR) + i] += sin(88 * (1 + 0.4 * expo(t, 0.04)), t) * expo(t, 0.1) * att(t, 0.002) * 0.7;
  }
  ajouter(b, bande(0.9, 9961, (t) => 3500 - 1800 * lisse(t / 0.6), 0.8, (t) => lisse(t / 0.05) * lisse((0.9 - t) / 0.6) * 0.16), 1.1, 1);
  return fondu(avecSalle(b, 0.4, 0.84, 0.9), 0.003, 0.6);
}

// ------------------------------------------------------------------ Papier
/** Une lettre glissée dans une boîte : papier qui glisse, clapet de métal. */
function lettreBoite() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.32, 10001, (t) => 3600 - 2000 * lisse(t / 0.3), 1.0, (t) => lisse(t / 0.03) * lisse((0.32 - t) / 0.15) * 0.6), 0, 1);
  for (const [f, a, d] of [[1760, 1, 0.07], [2637, 0.5, 0.05], [4186, 0.2, 0.03]] as number[][]) {
    for (let i = 0; i < Math.round(0.5 * SR); i++) {
      const t = i / SR;
      b[Math.round(0.3 * SR) + i] += sin(f, t, f * 0.1) * expo(t, d) * att(t, 0.0008) * a * 0.2;
    }
  }
  ajouter(b, bande(0.04, 10002, () => 2200, 3, (t) => expo(t, 0.008)), 0.3, 0.4);
  return fondu(avecSalle(b, 0.18, 0.76, 0.4), 0.001, 0.3);
}
/** Enveloppes qui volent : froissements de papier rapides, souffle. */
function enveloppes() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(10101);
  for (let k = 0; k < 18; k++) {
    const t0 = r() * 1.7;
    ajouter(b, bande(0.14 + r() * 0.1, 10110 + k, (t) => 2500 + r() * 1500 - 1200 * lisse(t / 0.2), 1.2, (t) => lisse(t / 0.012) * expo(t, 0.05)), t0, 0.25 + 0.2 * r());
  }
  ajouter(b, bande(dur, 10102, (t) => 900 + 600 * Math.sin(TAU * 1.2 * t), 0.7, humps(dur, 0.2, 0.9)), 0, 0.22);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.004, 0.5);
}
/** Papier ancien qu'on manipule (photo qu'on sort, qu'on retourne). */
function papier() {
  const dur = 1.3;
  const b = buf(dur);
  ajouter(b, bande(0.55, 10201, (t) => 2800 - 900 * lisse(t / 0.4), 1.1, (t) => (0.5 + 0.5 * Math.sin(TAU * 13 * t)) * lisse(t / 0.04) * lisse((0.55 - t) / 0.3) * 0.5), 0, 1);
  ajouter(b, bande(0.4, 10202, () => 5200, 1.5, (t) => lisse(t / 0.02) * expo(t, 0.09) * 0.3), 0.6, 1);
  return fondu(avecSalle(b, 0.18, 0.76, 0.4), 0.003, 0.3);
}
/** Le sac de toile qu'on pose / qu'on remonte sur l'épaule. */
function sacToile() {
  const b = buf(0.9);
  ajouter(b, bande(0.5, 10301, (t) => 700 + 400 * lisse(t / 0.3), 0.8, (t) => lisse(t / 0.05) * lisse((0.5 - t) / 0.3) * 0.7), 0, 1);
  for (let i = 0; i < Math.round(0.4 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.12 * SR) + i] += sin(96 * (1 + 0.3 * expo(t, 0.04)), t) * expo(t, 0.08) * att(t, 0.004) * 0.45;
  }
  return fondu(avecSalle(b, 0.12, 0.7, 0.3), 0.002, 0.3);
}
/** La barque qui cogne doucement le quai : bois creux, léger clapotis. */
function barqueBois() {
  const b = buf(1.4);
  for (let i = 0; i < Math.round(0.6 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(172 * (1 + 0.3 * expo(t, 0.03)), t) * 0.7 + sin(344, t, 0.6) * 0.25) * expo(t, 0.08) * att(t, 0.002) * 0.8;
  }
  ajouter(b, bande(0.8, 10401, (t) => 900 + 500 * Math.sin(TAU * 4 * t), 1.0, (t) => lisse(t / 0.04) * lisse((0.8 - t) / 0.5) * 0.3), 0.04, 1);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.001, 0.4);
}

// ------------------------------------------------------------------ Ambiances et moments
/** Grillons dans la nuit (boucle de 8 s) : trilles aigus par séries. */
function grillons() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const r = rng(10501);
  for (let g = 0; g < 4; g++) {
    const f = 3900 + g * 340;
    const pas = 0.085 + g * 0.006;
    for (let s = 0; s < 6; s++) {
      const t0 = r() * (dur - 0.9);
      const nb = 3 + Math.floor(r() * 4);
      for (let k = 0; k < nb; k++) {
        const c = Math.round((t0 + k * pas) * SR);
        for (let i = 0; i < Math.round(0.05 * SR); i++) b[(c + i) % n] += sin(f, i / SR) * expo(i / SR, 0.02) * att(i / SR, 0.003) * 0.05;
      }
    }
  }
  return b;
}
/** Le souvenir : un souffle qui se retourne, carillon voilé qui monte, nappe chaude. */
function souvenir() {
  const dur = 3.8;
  const b = buf(dur);
  ajouter(b, nappe([53, 60, 65, 69, 72].map(mf), 2.8, { att: 1.1, rel: 1.4, coupe: 1700, voix: 3, detune: 7, vib: 0.003, vol: 0.4, graine: 71 }), 0, 1);
  ajouter(b, bande(dur, 10601, (t) => 300 + 5200 * lisse(t / 1.6), 0.9, (t) => lisse(t / 1.4) * lisse((dur - t) / 1.2) * 0.45), 0, 1);
  [[0.7, 84], [1.0, 88], [1.3, 91], [1.65, 96]].forEach(([t, m], k) => ajouter(b, cloche(mf(m), 2.0, PARTIELS_CHAUDE, 0.8, { frappe: 0.06, brillance: 4800 }), t, 0.32 - 0.04 * k));
  return fondu(avecSalle(b, 0.55, 0.88, 1.5), 0.004, 1.6);
}
/** Retour au présent : choc sourd, « rembobinage » qui s'effondre. */
function retour() {
  const dur = 2.0;
  const b = buf(dur);
  ajouter(b, bande(0.9, 10701, (t) => 5200 - 4300 * lisse(t / 0.8), 0.9, (t) => lisse(t / 0.05) * lisse((0.9 - t) / 0.2) * 0.6), 0, 1);
  for (let i = 0; i < Math.round(0.8 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.85 * SR) + i] += (sin(58 * (1 + 0.5 * expo(t, 0.05)), t) * 0.9 + sin(116, t, 1) * 0.25) * expo(t, 0.14) * att(t, 0.003);
  }
  return fondu(avecSalle(b, 0.3, 0.82, 0.8), 0.003, 0.5);
}
/** Révélation (photo, « elle a refusé de choisir ») : creux grave et cloche voilée. */
function revele() {
  const dur = 3.4;
  const b = buf(dur);
  ajouter(b, nappe([41, 48, 53].map(mf), 2.4, { att: 0.5, rel: 1.2, coupe: 700, voix: 3, detune: 6, vol: 0.5, graine: 81 }), 0, 1);
  ajouter(b, cloche(mf(77), 3.0, PARTIELS_CHAUDE, 1.5, { frappe: 0.08, brillance: 3800 }), 0.1, 0.3);
  ajouter(b, bande(1.6, 10801, (t) => 600 + 1800 * lisse(t / 1.0), 0.9, (t) => lisse(t / 0.8) * lisse((1.6 - t) / 0.7) * 0.22), 0, 1);
  return fondu(avecSalle(b, 0.5, 0.88, 1.2), 0.003, 1.2);
}
function coeur() {
  const b = buf(1.1);
  const bat = (t0: number, g: number) => {
    for (let i = 0; i < Math.round(0.45 * SR); i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(54 * (1 + 0.5 * expo(t, 0.04)), t) * 0.9 + sin(108, t, 1) * 0.25) * expo(t, 0.09) * att(t, 0.006) * g;
    }
  };
  bat(0.0, 1);
  bat(0.3, 0.7);
  return fondu(b, 0.003, 0.3);
}
/** Accord final : la rive se rejoint (Fa majeur, large, piano et nappe). */
function accordFinal() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([53, 60, 65, 69, 72, 77].map(mf), 5.6, { att: 1.2, rel: 2.2, coupe: 2500, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 95 }), 0, 1);
  [[0, 65, 0.55], [0.12, 69, 0.45], [0.24, 72, 0.45], [0.38, 77, 0.4], [0.55, 81, 0.3]].forEach(([t, m, v]) => ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9));
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 2.0);
}
function noteSeule(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}
/** Lanterne posée sur l'eau : tintement de verre et de métal, minuscule. */
function lanterneEau() {
  const b = buf(1.8);
  ajouter(b, cloche(mf(100), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.04, brillance: 6000 }), 0, 0.3);
  ajouter(b, bande(0.6, 11001, (t) => 800 + 300 * Math.sin(TAU * 5 * t), 1.0, (t) => lisse(t / 0.03) * lisse((0.6 - t) / 0.4) * 0.3), 0, 1);
  return fondu(avecSalle(b, 0.4, 0.84, 0.6), 0.001, 0.5);
}

export function genererRives(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("eau-canal", eauCanal(), 0.5);
  w("clapotis-barque", clapotisBarque(), 0.6);
  w("rame", rameCoup(1), 0.6);
  w("ecluse-gronde", ecluseGronde(), 0.6);
  w("main-mur", mainMur(), 0.75);
  w("tampon-ocre", tampon(false), 0.9);
  w("tampon-turquoise", tampon(true), 0.9);
  w("foule-choisis", fouleChoisis(), 0.85);
  w("foule-joie", fouleJoie(), 0.8);
  w("pas-bois-a", pasBois(0), 0.7);
  w("pas-bois-b", pasBois(1), 0.7);
  w("barriere-baisse", barriere(false), 0.85);
  w("barriere-leve", barriere(true), 0.8);
  w("porte-grince", porteGrince(), 0.7);
  w("caisse-ouvre", caisseOuvre(), 0.75);
  w("lettre-boite", lettreBoite(), 0.7);
  w("enveloppes", enveloppes(), 0.6);
  w("papier", papier(), 0.6);
  w("sac-toile", sacToile(), 0.6);
  w("barque-bois", barqueBois(), 0.7);
  w("grillons", grillons(), 0.4);
  w("souvenir", souvenir(), 0.75);
  w("retour", retour(), 0.8);
  w("revele", revele(), 0.8);
  w("coeur", coeur(), 0.85);
  w("accord-final", accordFinal(), 0.8);
  w("note-seule", noteSeule(72), 0.7);
  w("note-finale", noteSeule(69, 7.5), 0.7);
  w("lanterne-eau", lanterneEau(), 0.55);
  void aigu;
  void bruit;
  void passeBas;
  void passeHaut;
  void marimba;
  ecrireManifeste(dir);
}
