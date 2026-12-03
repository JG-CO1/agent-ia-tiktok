/**
 * Sons propres à « Faim-mémoire » : distributeur de gélules (déclic, ronronnement, chute), cloche d'argent qu'on soulève, détecteur, assiette
 * vide, sifflet de police, oiseaux du verger caché, carillon de cristal de la pomme, croc juteux, bulle de souvenir (tintement qui monte,
 * succion qui descend), ventre affamé, serpillère, verre d'eau, croûte du dernier pain, nappe de piano triste. 100 % synthétisés
 * (déterministes, aucun échantillon externe). Générés par `npx tsx scripts/gen-sfx-faimmemoire.ts` dans video/public/sfx/faimmemoire/.
 */
import path from "node:path";
import { SR, writeWav } from "./synth";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const TAU = Math.PI * 2;
const buf = (sec: number) => new Float32Array(Math.round(sec * SR));
const sin = (f: number, t: number, ph = 0) => Math.sin(TAU * f * t + ph);
const expo = (t: number, d: number) => Math.exp(-t / d);
const att = (t: number, a: number) => Math.max(0, Math.min(1, t / a));
function norm(b: Float32Array, peak: number) {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
}
/** Bruit passe-bas (coupure variable) × enveloppe. */
function bruit(sec: number, seed: number, coupe: (t: number) => number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    y += (1 - Math.exp((-TAU * coupe(t)) / SR)) * (r() * 2 - 1 - y);
    b[i] = y * env(t);
  }
  return b;
}
/** Bruit passe-bande (filtre à variables d'état) × enveloppe. */
function bande(sec: number, seed: number, centre: (t: number) => number, q: number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin((Math.PI * Math.min(Math.max(40, centre(t)), SR * 0.45)) / SR);
    const x = r() * 2 - 1;
    lp += f * bp;
    const hp = x - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}
function ajouter(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}
function fondu(b: Float32Array, entree = 0.01, sortie = 0.05) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}
/** Tintement : somme de partiels inharmoniques à décroissance propre. */
function tinte(sec: number, f0: number, partiels: Array<[number, number, number]>, attaque = 0.003) {
  const b = buf(sec);
  for (const [r, a, d] of partiels) for (let i = 0; i < b.length; i++) b[i] += sin(f0 * r, i / SR) * expo(i / SR, d) * a * att(i / SR, attaque);
  return b;
}

export function genererFaimmemoire(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));

  // --- assiette vide : tintement de faïence sec
  out("assiette", fondu(tinte(0.5, 2200, [[1, 1, 0.07], [1.52, 0.5, 0.05], [2.3, 0.3, 0.03]]), 0.001, 0.08), 0.6);

  // --- cloche d'argent qu'on soulève : frottement métallique qui monte puis tintement clair
  {
    const b = buf(1.4);
    ajouter(b, bande(0.45, 3, (t) => 900 + 1700 * (t / 0.45), 2, (t) => att(t, 0.1) * Math.max(0, 1 - t / 0.45) * 0.6), 0);
    ajouter(b, tinte(1.0, 1480, [[1, 1, 0.5], [2.1, 0.5, 0.3], [3.3, 0.3, 0.2], [4.7, 0.15, 0.1]]), 0.42, 0.8);
    out("cloche-argent", fondu(b, 0.005, 0.2), 0.7);
  }

  // --- détecteur : deux bips secs
  {
    const b = buf(0.7);
    for (const [t0, f] of [[0, 1320], [0.2, 1760]] as Array<[number, number]>) {
      const c = buf(0.12);
      for (let i = 0; i < c.length; i++) c[i] = sin(f, i / SR) * att(i / SR, 0.004) * Math.min(1, (c.length - i) / (0.02 * SR));
      ajouter(b, c, t0);
    }
    out("bip-detecteur", b, 0.5);
  }

  // --- distributeur de gélules : déclics, ronronnement de mécanisme, chute et deux petits rebonds
  {
    const b = buf(1.6);
    for (const t0 of [0, 0.09, 0.19]) ajouter(b, bande(0.05, 11 + Math.floor(t0 * 100), () => 3000, 2.2, (t) => expo(t, 0.008) * 0.9), t0);
    ajouter(b, bande(0.45, 15, (t) => 700 + 500 * Math.sin(TAU * 7 * t), 1.6, (t) => att(t, 0.05) * Math.max(0, 1 - t / 0.45) * 0.3), 0.15);
    for (const [t0, g] of [[0.7, 1], [0.8, 0.55], [0.87, 0.3]] as Array<[number, number]>) {
      ajouter(b, bande(0.06, 20 + Math.floor(t0 * 100), () => 2500, 1.4, (t) => expo(t, 0.01) * 0.9), t0, g);
      ajouter(b, tinte(0.08, 380, [[1, 0.7, 0.03]]), t0, g * 0.6);
    }
    out("gelule", fondu(b, 0.002, 0.1), 0.7);
  }

  // --- sifflet de police : trille aigu
  {
    const b = buf(1.1);
    for (let i = 0; i < b.length; i++) {
      const u = i / SR;
      const pea = 0.62 + 0.38 * Math.sin(TAU * 36 * u);
      const env = att(u, 0.025) * Math.min(1, (0.95 - u) / 0.12);
      if (env > 0) b[i] = (sin(2850 + 40 * Math.sin(TAU * 6 * u), u) * 0.7 + sin(5700, u) * 0.12) * pea * env;
    }
    ajouter(b, bande(1.0, 31, () => 3200, 1.5, (u) => att(u, 0.025) * Math.min(1, (0.95 - u) / 0.12) * 0.12), 0);
    out("sifflet", fondu(b, 0.005, 0.1), 0.55);
  }

  // --- oiseaux du verger caché (boucle 8 s) : doublets et triplets de gazouillis
  {
    const L = 8;
    const b = buf(L);
    const r = rng(41);
    for (const t0 of [0.3, 0.55, 1.6, 1.78, 1.96, 3.2, 3.42, 4.5, 4.66, 5.5, 5.72, 5.94, 6.9]) {
      const f0 = 2600 + r() * 1800;
      const f1 = f0 + (r() - 0.35) * 1500;
      const dur = 0.07 + r() * 0.07;
      const c = buf(dur);
      for (let i = 0; i < c.length; i++) {
        const u = i / SR;
        c[i] = sin(f0 + (f1 - f0) * (u / dur), u) * Math.sin((Math.PI * u) / dur) ** 1.3;
      }
      ajouter(b, c, t0, 0.5 + r() * 0.4);
    }
    out("oiseaux", fondu(b, 0.05, 0.05), 0.5);
  }

  // --- carillon de cristal de la pomme : accord clair + scintillements
  {
    const b = buf(3.4);
    for (const [r, a, d] of [[1, 1, 1.8], [2.76, 0.5, 1.0], [5.4, 0.28, 0.6], [8.9, 0.14, 0.35]] as Array<[number, number, number]>) {
      for (let i = 0; i < b.length; i++) b[i] += sin(880 * r, i / SR) * expo(i / SR, d) * a * att(i / SR, 0.004);
    }
    ajouter(b, tinte(2.6, 1318.5, [[1, 0.5, 1.2], [2.76, 0.25, 0.7]]), 0.16);
    const rr = rng(51);
    for (let k = 0; k < 9; k++) ajouter(b, tinte(0.5, 3500 + rr() * 2500, [[1, 1, 0.1]]), 0.25 + k * 0.17 + rr() * 0.08, 0.12);
    out("cristal", fondu(b, 0.003, 0.5), 0.6);
  }

  // --- croc juteux : éclat sec, éclats de pulpe, jus
  {
    const b = buf(0.75);
    ajouter(b, bande(0.2, 61, (t) => 3000 - 1500 * Math.min(1, t / 0.05), 1.3, (t) => expo(t, 0.02) * att(t, 0.0006)), 0);
    const r = rng(62);
    for (let k = 0; k < 9; k++) ajouter(b, bande(0.05, 70 + k, () => 1400 + r() * 2200, 1.8, (t) => expo(t, 0.01) * 0.6), 0.02 + r() * 0.16, 0.5 + r() * 0.5);
    ajouter(b, bande(0.45, 90, () => 900, 0.9, (t) => att(t - 0.04, 0.02) * expo(Math.max(0, t - 0.04), 0.1) * (t > 0.04 ? 0.35 : 0)), 0);
    ajouter(b, tinte(0.2, 120, [[1, 0.8, 0.05]]), 0);
    out("croc", fondu(b, 0.0005, 0.1), 0.95);
  }

  // --- bulle de souvenir qui monte : tintements de plus en plus aigus, souffle d'air
  {
    const b = buf(2.0);
    for (let k = 0; k < 16; k++) {
      const t0 = k * 0.09;
      const f = 900 * Math.pow(2.9, k / 15);
      ajouter(b, tinte(0.35, f, [[1, 1, 0.14], [2.01, 0.25, 0.08]]), t0, 0.35 + 0.5 * Math.sin((Math.PI * k) / 17));
    }
    ajouter(b, bande(1.8, 101, (t) => 1500 + 1500 * (t / 1.8), 1.2, (t) => Math.sin((Math.PI * t) / 1.8) ** 2 * 0.12), 0);
    out("bulle-monte", fondu(b, 0.01, 0.3), 0.55);
  }

  // --- bulle qui fond sur la langue : glissando descendant, succion douce
  {
    const b = buf(1.5);
    for (let i = 0; i < b.length; i++) {
      const u = i / SR;
      b[i] = sin(2400 * Math.exp(-2.2 * u) + 260, u) * att(u, 0.02) * expo(u, 0.35) * 0.35;
    }
    for (let k = 0; k < 8; k++) ajouter(b, tinte(0.25, 3200 * Math.pow(0.72, k), [[1, 1, 0.09]]), k * 0.1, 0.18);
    ajouter(b, bande(0.7, 111, (t) => 1200 - 700 * (t / 0.7), 1.0, (t) => Math.sin((Math.PI * t) / 0.7) * 0.18), 0.1);
    out("bulle-fond", fondu(b, 0.01, 0.3), 0.55);
  }

  // --- ventre affamé (boucle 6 s) : grondements graves irréguliers
  {
    const L = 6;
    const b = buf(L);
    for (const [t0, d, f] of [[0.4, 1.0, 62], [2.5, 1.3, 55], [4.3, 0.9, 70]] as Array<[number, number, number]>) {
      const c = buf(d);
      for (let i = 0; i < c.length; i++) {
        const u = i / SR;
        const env = Math.sin((Math.PI * u) / d) ** 1.5;
        c[i] = (sin(f * (1 + 0.25 * Math.sin(TAU * 5 * u)), u) * 0.6 + sin(f * 2.02, u) * 0.18) * env;
      }
      ajouter(b, c, t0);
      ajouter(b, bruit(d, 121 + Math.floor(t0 * 10), () => 160, (u) => Math.sin((Math.PI * u) / d) ** 2 * 0.3), t0);
    }
    out("ventre", fondu(b, 0.1, 0.1), 0.6);
  }

  // --- serpillère (boucle 2 s) : deux passages humides
  {
    const L = 2;
    const b = buf(L);
    for (const t0 of [0.0, 1.0]) ajouter(b, bande(0.95, 131 + t0, (u) => 600 + 300 * Math.sin((Math.PI * u) / 0.95), 0.9, (u) => Math.sin((Math.PI * u) / 0.95) ** 2 * 0.5), t0);
    ajouter(b, bruit(L, 133, () => 400, () => 0.04), 0);
    out("serpilliere", fondu(b, 0.05, 0.05), 0.5);
  }

  // --- verre d'eau posé : tintement de verre, léger clapotis
  {
    const b = buf(1.0);
    ajouter(b, tinte(0.9, 3100, [[1, 1, 0.2], [1.51, 0.45, 0.13], [2.4, 0.25, 0.08]]), 0);
    ajouter(b, bande(0.35, 141, (t) => 700 + 700 * (t / 0.35), 1.3, (t) => Math.sin((Math.PI * t) / 0.35) * 0.25), 0.04);
    out("verre", fondu(b, 0.001, 0.2), 0.6);
  }

  // --- croûte du dernier pain qu'on rompt : craquements mats, déchirure
  {
    const b = buf(0.9);
    const r = rng(151);
    ajouter(b, bande(0.3, 152, (t) => 400 + 500 * (t / 0.3), 1.1, (t) => att(t, 0.05) * Math.max(0, 1 - t / 0.3) * 0.5), 0.0);
    for (let k = 0; k < 12; k++) ajouter(b, bande(0.06, 160 + k, () => 1200 + r() * 1800, 1.8, (t) => expo(t, 0.012) * 0.7), 0.05 + r() * 0.3, 0.4 + r() * 0.6);
    ajouter(b, tinte(0.2, 140, [[1, 0.7, 0.05]]), 0.3, 0.6);
    out("pain", fondu(b, 0.001, 0.15), 0.8);
  }

  // --- nappe de piano triste (boucle 12 s) : accord mineur tenu qui respire + quelques notes qui s'éteignent
  {
    const L = 12;
    const b = buf(L);
    const m12 = (f: number) => Math.round(f * L) / L;
    for (const [f, a, k] of [[110, 0.55, 1], [164.8, 0.4, 2], [220, 0.35, 3], [261.6, 0.3, 4], [329.6, 0.22, 5], [493.9, 0.1, 6]] as Array<[number, number, number]>) {
      for (let i = 0; i < b.length; i++) {
        const u = i / SR;
        b[i] += sin(m12(f), u) * a * (0.65 + 0.35 * Math.sin(TAU * (k / L) * u + k));
      }
    }
    for (const [t0, f] of [[0.0, 440], [3.0, 523.25], [6.0, 659.26], [9.0, 392]] as Array<[number, number]>) {
      for (let i = 0; i < b.length; i++) {
        const u = i / SR - t0;
        if (u < 0) continue;
        b[i] += (sin(f, u) * 0.5 + sin(f * 2, u) * 0.18 + sin(f * 3, u) * 0.07) * expo(u, 1.4) * att(u, 0.006) * 0.5;
      }
    }
    out("nappe-triste", fondu(b, 0.5, 0.5), 0.5);
  }

  return ["assiette", "cloche-argent", "bip-detecteur", "gelule", "sifflet", "oiseaux", "cristal", "croc", "bulle-monte", "bulle-fond", "ventre", "serpilliere", "verre", "pain", "nappe-triste"].map((n) => `${n}.wav`);
}
