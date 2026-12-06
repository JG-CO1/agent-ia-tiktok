/**
 * Bruitages de la vidéo longue « 10 règles de notre ville… » — lieux « atelier », « cantine » et « gare » (lot 13).
 * 100 % synthèse locale (primitives de src/audio/synth-numbers.ts), déterministe, sans voix. Écrit dans video/public/sfx/longue/<lieu>/.
 * Usage : npx tsx scripts/gen-sfx-longue-b.ts
 */
import {
  SR, TAU, PARTIELS_BRONZE, aigu, ajouter, att, avecReverbe, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, marimba, nappe, pasPierre, passeBas, passeHaut, rng, sin, souffle, swellGrave, tic,
} from "../src/audio/synth-numbers";

const OUT = "video/public/sfx/longue";
const sfx = (lieu: string, nom: string, b: Float32Array, peak = 0.8) => ecrireSfx(`${OUT}/${lieu}`, nom, b, peak);

/** Boucle sans coupure : la fin est fondue sous le début. */
function boucle(b: Float32Array, xf = 0.8) {
  const n = Math.round(xf * SR);
  const out = b.slice(0, b.length - n);
  for (let i = 0; i < n; i++) {
    const w = i / n;
    out[i] = b[i] * w + b[b.length - n + i] * (1 - w);
  }
  return out;
}
/** Tintement de verre ou de céramique : partiels inharmoniques + craquement. */
function tink(f: number, dur: number, seed: number, amp = 1) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * 0.6 + sin(f * 2.76, t, 1) * 0.32 + sin(f * 5.4, t, 2) * 0.16) * expo(t, dur * 0.26) * att(t, 0.0004) * amp;
  }
  ajouter(b, aigu(0.02, seed, (t) => expo(t, 0.003)), 0, 0.5 * amp);
  return fondu(b, 0.0003, dur * 0.2);
}
const mix = (dur: number) => buf(dur);

// ====================================================================== ATELIER
function atelier() {
  // verre qui éclate : impact aigu, nuage d'éclats, tintements qui retombent
  {
    const d = 3.2;
    const b = mix(d);
    ajouter(b, aigu(0.25, 11, (t) => expo(t, 0.025) * att(t, 0.0003)), 0, 1.0);
    ajouter(b, bande(0.6, 12, (t) => 5200 - 2400 * t, 1.6, (t) => expo(t, 0.12) * att(t, 0.0005)), 0, 0.9);
    ajouter(b, bande(0.2, 13, () => 900, 1.2, (t) => expo(t, 0.03)), 0, 0.5);
    const r = rng(14);
    for (let k = 0; k < 46; k++) {
      const t0 = 0.02 + Math.pow(r(), 1.7) * 2.3;
      ajouter(b, tink(2300 + r() * 5200, 0.14 + r() * 0.3, 20 + k, 0.55 * (1 - t0 / 3.2)), t0, 0.5);
    }
    sfx("atelier", "verre-casse", fondu(b, 0.0004, 0.4), 0.9);
  }
  // éclats qui tintent encore
  {
    const d = 2.6;
    const b = mix(d);
    const r = rng(31);
    for (let k = 0; k < 20; k++) ajouter(b, tink(2600 + r() * 4600, 0.2 + r() * 0.3, 70 + k, 0.5), r() * 2.0, 0.6);
    sfx("atelier", "eclats", fondu(b, 0.001, 0.5), 0.6);
  }
  // chalumeau : sifflement + grondement, boucle de 6 s
  {
    const d = 6.8;
    const b = bruit(d, 41, (t) => 1400 + 300 * Math.sin(t * 2.1), () => 0.55);
    const h = bande(d, 42, (t) => 4200 + 600 * Math.sin(t * 3.3), 1.2, () => 0.5);
    const g = bande(d, 43, () => 180, 1.0, (t) => 0.6 + 0.2 * Math.sin(t * 17));
    for (let i = 0; i < b.length; i++) b[i] += h[i] + g[i];
    sfx("atelier", "chalumeau", boucle(b), 0.5);
  }
  // poêle : craquements de bûche + grondement
  {
    const d = 6.8;
    const b = bruit(d, 51, () => 140, () => 0.35);
    const r = rng(52);
    for (let k = 0; k < 24; k++) ajouter(b, bande(0.05, 53 + k, () => 1200 + r() * 2800, 2.2, (t) => expo(t, 0.008)), r() * (d - 0.2), 0.3 + r() * 0.6);
    sfx("atelier", "poele", boucle(b), 0.45);
  }
  // fontaine et soir sur la place (boucle)
  {
    const d = 9;
    const eau = bande(d, 61, (t) => 3200 + 700 * Math.sin(t * 1.3), 0.7, (t) => 0.55 + 0.25 * Math.sin(t * 7.9) * Math.sin(t * 3.1));
    const v = bruit(d, 62, (t) => 380 + 120 * Math.sin(t * 0.6), (t) => 0.4 + 0.2 * Math.sin(t * 0.5));
    for (let i = 0; i < eau.length; i++) eau[i] += v[i];
    sfx("atelier", "place", boucle(eau, 1), 0.4);
  }
  // clochette de porte
  {
    const b = mix(2.6);
    ajouter(b, cloche(2350, 2.2, PARTIELS_BRONZE, 0.22), 0, 0.8);
    ajouter(b, cloche(2960, 1.8, PARTIELS_BRONZE, 0.18), 0.17, 0.7);
    sfx("atelier", "clochette", b, 0.55);
  }
  // cristal : verre qui chante (apparition de la cuisine dans l'éclat)
  {
    const d = 4.2;
    const b = mix(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const e = lisse(t / 0.9) * lisse((d - t) / 1.6);
      b[i] = (sin(1318.5, t) + 0.6 * sin(1318.5 * 2.01, t, 1) + 0.4 * sin(1975.5, t, 2) + 0.25 * sin(2637, t) * Math.sin(TAU * 5.2 * t)) * e * 0.4;
    }
    sfx("atelier", "cristal", avecReverbe(b, 0.5, 1.5), 0.55);
  }
  // berceuse lointaine (marimba doux, pas de voix)
  {
    const notes: Array<[number, number]> = [[65, 0], [69, 0.62], [72, 1.24], [69, 2.2], [70, 2.82], [69, 3.44], [67, 4.4], [65, 5.0]];
    const b = mix(8.6);
    for (const [m, t] of notes) ajouter(b, marimba(m, 1.6, 0.6), t, 0.8);
    sfx("atelier", "berceuse", avecReverbe(passeBas(b, () => 2400), 0.7, 2.0), 0.4);
  }
  sfx("atelier", "pas-bois", (() => {
    const b = bande(0.34, 81, () => 320, 1.3, (t) => expo(t, 0.03) * att(t, 0.001));
    ajouter(b, bande(0.34, 82, () => 1800, 2, (t) => expo(t, 0.008)), 0, 0.3);
    return fondu(b, 0.0005, 0.08);
  })(), 0.6);
  sfx("atelier", "tenue", fondu(swellGrave(5.5), 0.2, 1.2), 0.55);
  sfx("atelier", "tintement", fondu(tink(3100, 1.6, 91, 1), 0.0005, 0.4), 0.55);
}

// ====================================================================== CANTINE
function cantine() {
  // vaisselle : tintements de céramique et de couverts d'une salle presque vide
  {
    const d = 5;
    const b = mix(d);
    const r = rng(101);
    for (let k = 0; k < 9; k++) ajouter(b, tink(1900 + r() * 1800, 0.18 + r() * 0.12, 110 + k, 0.5), 0.2 + r() * (d - 0.8), 0.5 + r() * 0.5);
    for (let k = 0; k < 7; k++) ajouter(b, tink(3400 + r() * 2200, 0.1 + r() * 0.1, 140 + k, 0.35), 0.1 + r() * (d - 0.5), 0.4);
    sfx("cantine", "vaisselle", fondu(b, 0.001, 0.3), 0.5);
  }
  // assiette posée sur du bois
  {
    const b = bande(0.5, 121, () => 1500, 3, (t) => expo(t, 0.03) * att(t, 0.0004));
    for (let i = 0; i < b.length; i++) b[i] += sin(820, i / SR) * expo(i / SR, 0.05) * 0.5 + sin(190, i / SR) * expo(i / SR, 0.03) * 0.5;
    ajouter(b, tink(2600, 0.3, 122, 0.4), 0.0, 0.4);
    sfx("cantine", "assiette", fondu(b, 0.0003, 0.12), 0.7);
  }
  // quatre assiettes posées l'une après l'autre
  {
    const b = mix(2.4);
    [0.0, 0.42, 0.82, 1.3].forEach((t, i) => {
      const a = bande(0.5, 125 + i, () => 1300 + 220 * i, 3, (u) => expo(u, 0.03) * att(u, 0.0004));
      for (let k = 0; k < a.length; k++) a[k] += sin(760 + 70 * i, k / SR) * expo(k / SR, 0.05) * 0.5;
      ajouter(b, fondu(a, 0.0003, 0.1), t, 0.8);
    });
    sfx("cantine", "quatre-assiettes", b, 0.7);
  }
  // chaise de bois qui racle le carrelage
  {
    const d = 1.4;
    const b = bande(d, 131, (t) => 420 + 380 * lisse(t / 0.8), 1.6, (t) => lisse(t / 0.08) * lisse((d - t) / 0.4) * (0.6 + 0.4 * Math.sin(t * 61)));
    const c = bruit(d, 132, () => 160, (t) => lisse(t / 0.1) * lisse((d - t) / 0.5) * 0.5);
    for (let i = 0; i < b.length; i++) b[i] += c[i];
    sfx("cantine", "chaise", fondu(b, 0.005, 0.3), 0.7);
  }
  // tonalité de salle : grondement sourd, ronflement de néon, vaisselle lointaine (boucle)
  {
    const d = 9;
    const b = bruit(d, 141, (t) => 190 + 40 * Math.sin(t * 0.7), () => 0.5);
    const h = buf(d);
    for (let i = 0; i < h.length; i++) h[i] = (sin(100, i / SR) * 0.18 + sin(200, i / SR, 1) * 0.1 + sin(300, i / SR, 2) * 0.05) * (0.85 + 0.15 * Math.sin((i / SR) * 0.9));
    const r = rng(142);
    for (let k = 0; k < 7; k++) ajouter(b, tink(1800 + r() * 2000, 0.2, 150 + k, 0.2), r() * (d - 1.5), 0.25);
    for (let i = 0; i < b.length; i++) b[i] += h[i];
    sfx("cantine", "salle", boucle(b, 1), 0.38);
  }
  // vapeur d'assiette (boucle courte)
  {
    const d = 4.8;
    const b = bande(d, 161, (t) => 5200 + 500 * Math.sin(t * 2), 0.8, () => 0.5);
    passeHaut(b, 2500);
    sfx("cantine", "vapeur", boucle(b, 0.6), 0.35);
  }
  // l'assiette qui se remplit : liquide, bulles, chaleur
  {
    const d = 4.2;
    const b = bande(d, 171, (t) => 300 + 600 * Math.abs(Math.sin(t * 5.3)) + 200 * t, 1.1, (t) => lisse(t / 0.4) * lisse((d - t) / 1.2) * 0.8);
    const r = rng(172);
    for (let k = 0; k < 22; k++) ajouter(b, bande(0.08, 173 + k, () => 500 + r() * 900, 4, (t) => expo(t, 0.018) * att(t, 0.002)), 0.4 + r() * 3.0, 0.5);
    const v = bande(d, 174, () => 5500, 0.8, (t) => lisse((t - 0.6) / 1.4) * lisse((d - t) / 1.2) * 0.35);
    for (let i = 0; i < b.length; i++) b[i] += v[i];
    sfx("cantine", "remplit", fondu(b, 0.01, 0.8), 0.55);
  }
  // souffle froid (présence invisible)
  sfx("cantine", "souffle", souffle(3.4), 0.5);
  // nappe grave inquiétante
  sfx("cantine", "nappe", fondu(nappe([87.31, 130.81, 138.59, 174.6], 7, { att: 2.2, rel: 2.4, coupe: 700, vol: 0.7 }), 0.1, 1.0), 0.5);
  sfx("cantine", "pas-1", pasPierre(1), 0.6);
  sfx("cantine", "pas-2", pasPierre(2), 0.6);
}

// ====================================================================== GARE
function chuffs(d: number, cadence: (t: number) => number, vol: (t: number) => number, seed: number) {
  const b = buf(d);
  let t = 0.05;
  let k = 0;
  while (t < d - 0.2) {
    const v = vol(t);
    if (v > 0.01) ajouter(b, bruit(0.3, seed + k, () => 900, (u) => expo(u, 0.06) * att(u, 0.004)), t, v);
    if (v > 0.01) ajouter(b, bande(0.2, seed + 400 + k, () => 140, 1, (u) => expo(u, 0.05)), t, v * 0.8);
    t += 1 / Math.max(0.5, cadence(t));
    k++;
  }
  return b;
}
function gare() {
  // vent sur les voies, chant métallique des rails (boucle)
  {
    const d = 10;
    const b = bruit(d, 201, (t) => 520 + 260 * Math.sin(t * 0.5) + 120 * Math.sin(t * 1.7), (t) => 0.5 + 0.25 * Math.sin(t * 0.43));
    const m = bande(d, 202, () => 2600, 6, (t) => 0.12 + 0.1 * Math.sin(t * 0.8));
    for (let i = 0; i < b.length; i++) b[i] += m[i];
    sfx("gare", "vent", boucle(b, 1), 0.4);
  }
  // lampe de quai qui grésille (boucle exacte de 3 s)
  {
    const d = 3;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) b[i] = (sin(100, i / SR) * 0.3 + sin(200, i / SR, 1) * 0.15 + sin(300, i / SR, 2) * 0.1) * (0.8 + 0.2 * Math.sin(TAU * (i / SR) / 3));
    const r = rng(211);
    for (let k = 0; k < 14; k++) ajouter(b, bande(0.03, 212 + k, () => 2500 + r() * 3000, 3, (t) => expo(t, 0.005)), r() * (d - 0.1), 0.25 + r() * 0.3);
    sfx("gare", "lampe", b, 0.3);
  }
  // arrivée du train : souffles qui se rapprochent, grondement, freins qui crissent, détente de vapeur
  {
    const d = 11;
    const b = chuffs(d, (t) => 3.6 - 0.28 * t, (t) => 0.15 + 0.85 * lisse(t / 6) * lisse((8.4 - t) / 2.4), 301);
    const r = bruit(d, 330, (t) => 90 + 130 * lisse(t / 6), (t) => lisse(t / 5) * lisse((9 - t) / 2.2) * 0.9);
    const f = bande(d, 331, (t) => 2900 - 900 * lisse((t - 6) / 2.4), 7, (t) => lisse((t - 5.6) / 0.6) * lisse((8.6 - t) / 1.4) * 0.35);
    const v = bande(d, 332, () => 5200, 0.8, (t) => lisse((t - 8.2) / 0.5) * lisse((d - t) / 1.6) * 0.5);
    for (let i = 0; i < b.length; i++) b[i] += r[i] + f[i] + v[i];
    sfx("gare", "train-arrive", fondu(b, 0.05, 0.8), 0.9);
  }
  // départ : détente, souffles de plus en plus rapides, roues, éloignement
  {
    const d = 12;
    const b = chuffs(d, (t) => 1.4 + 0.75 * t, (t) => lisse(t / 0.4) * lisse((d - t) / 8) * 0.95 + 0.0, 401);
    const v = bande(d, 430, () => 5200, 0.8, (t) => lisse(t / 0.1) * lisse((1.8 - t) / 1.2) * 0.5);
    const r = bruit(d, 431, () => 140, (t) => lisse(t / 2) * lisse((d - t) / 7) * 0.8);
    for (let i = 0; i < b.length; i++) b[i] += r[i] + v[i];
    sfx("gare", "train-depart", fondu(b, 0.05, 1.5), 0.9);
  }
  // sifflet à vapeur (deux notes)
  {
    const d = 2.6;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const e = lisse(t / 0.08) * lisse((d - t) / 1.0) * (t < 1.0 ? 1 : 0.8);
      const vib = 1 + 0.004 * Math.sin(TAU * 6.5 * t);
      b[i] = (sin(698 * vib, t) + 0.7 * sin(880 * vib, t, 1) + 0.25 * sin(1396 * vib, t, 2)) * e * 0.45;
    }
    ajouter(b, bande(d, 441, () => 3500, 1.2, (t) => lisse(t / 0.05) * lisse((d - t) / 0.8) * 0.25), 0, 1);
    sfx("gare", "sifflet", avecReverbe(b, 0.55, 2.2), 0.65);
  }
  // détente de vapeur
  {
    const d = 3.2;
    const b = bande(d, 451, (t) => 5000 + 800 * Math.sin(t * 9), 0.8, (t) => lisse(t / 0.04) * expo(t, 0.9));
    sfx("gare", "vapeur", b, 0.6);
  }
  // portière de wagon
  {
    const b = bande(1.4, 461, () => 1100, 3, (t) => expo(t, 0.05) * att(t, 0.001));
    for (let i = 0; i < b.length; i++) b[i] += sin(95, i / SR) * expo(i / SR, 0.12) * 0.9;
    ajouter(b, tink(1800, 0.5, 462, 0.4), 0.18, 0.5);
    sfx("gare", "portiere", fondu(b, 0.0005, 0.3), 0.8);
  }
  // roulement de train vu de l'intérieur (boucle de 4 s : joints de rails 2,5 Hz exacts)
  {
    const d = 4;
    const b = bruit(d, 471, () => 110, () => 0.7);
    for (let k = 0; k < 10; k++) {
      ajouter(b, bande(0.12, 472 + k, () => 700, 2, (t) => expo(t, 0.02) * att(t, 0.001)), k * 0.4, 0.8);
      ajouter(b, bande(0.1, 490 + k, () => 1500, 2, (t) => expo(t, 0.015) * att(t, 0.001)), k * 0.4 + 0.11, 0.6);
    }
    sfx("gare", "roulement", b, 0.55);
  }
  sfx("gare", "pas-quai", pasPierre(3), 0.6);
  sfx("gare", "tic", tic("tic"), 0.45);
  sfx("gare", "toc", tic("toc"), 0.45);
  // papier : froissement
  {
    const d = 1.4;
    const b = aigu(d, 501, (t) => (0.3 + 0.7 * Math.abs(Math.sin(t * 23))) * lisse(t / 0.05) * lisse((d - t) / 0.5) * 0.5);
    passeHaut(b, 2500);
    sfx("gare", "papier", b, 0.45);
  }
  // cœur : deux battements, puis un seul, puis le silence
  {
    const d = 3.2;
    const b = buf(d);
    const bat = (t0: number, a: number) => {
      for (let i = 0; i < Math.round(0.35 * SR); i++) {
        const t = i / SR;
        const j = Math.round(t0 * SR) + i;
        if (j < b.length) b[j] += sin(58 * (1 + 0.6 * expo(t, 0.05)), t) * expo(t, 0.09) * att(t, 0.004) * a;
      }
    };
    bat(0.0, 1);
    bat(0.22, 0.7);
    bat(0.9, 1);
    bat(1.12, 0.7);
    bat(1.9, 0.9);
    sfx("gare", "coeur", fondu(b, 0.001, 0.2), 0.8);
  }
  // tenue grave de fin de scène
  sfx("gare", "tenue", fondu(nappe([82.4, 123.5, 164.8], 6.5, { att: 2.0, rel: 2.5, coupe: 600, vol: 0.7 }), 0.1, 1.2), 0.5);
}

atelier();
cantine();
gare();
console.log(`bruitages « atelier », « cantine » et « gare » générés dans ${OUT}/`);
