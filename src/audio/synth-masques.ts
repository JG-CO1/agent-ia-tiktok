/**
 * Sons propres à « Tout le monde porte un masque » : foule feutrée (murmures sourds), nappe de cordes tendue, nappe de cordes triste,
 * tintement de porcelaine (trois hauteurs), craquement de porcelaine qui change d'expression, longue fissure, retour du sourire,
 * larme qui tombe, souffle, scintillement de miroir. 100 % synthétisés (déterministes, aucun échantillon externe).
 * Générés par `npx tsx scripts/gen-sfx-masques.ts` dans video/public/sfx/masques/.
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
function norm(b: Float32Array, peak: number) {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
}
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
function bande(sec: number, seed: number, centre: (t: number) => number, q: number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin((Math.PI * Math.min(centre(t), SR * 0.45)) / SR);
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
  for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain;
}
const expo = (t: number, d: number) => Math.exp(-t / d);
const att = (t: number, a: number) => Math.min(1, t / a);
function fondu(b: Float32Array, entree = 0.01, sortie = 0.05) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}

/** Un tintement de porcelaine : partiels inharmoniques qui s'éteignent vite + petit clic. */
function tink(f0: number, duree = 0.5, seed = 1) {
  const b = buf(duree);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f0, t) * 0.5 * expo(t, 0.16) + sin(f0 * 1.52, t, 1) * 0.32 * expo(t, 0.1) + sin(f0 * 2.38, t, 2) * 0.22 * expo(t, 0.06) + sin(f0 * 3.7, t, 3) * 0.1 * expo(t, 0.035)) * att(t, 0.0008);
  }
  ajouter(b, bruit(0.05, seed, () => 6000, (t) => expo(t, 0.006) * 0.5), 0);
  return fondu(b, 0.0005, 0.06);
}
/** Craquement sec de la porcelaine qui se fend : rafale de micro-fissures + ping aigu. */
function craque(seed: number, duree = 0.55) {
  const b = buf(duree);
  const r = rng(seed);
  for (let k = 0; k < 7; k++) {
    const t0 = k === 0 ? 0 : 0.012 + r() * 0.16;
    ajouter(b, bruit(0.05, seed * 7 + k, () => 5200 + r() * 2000, (t) => expo(t, 0.007 + r() * 0.006)), t0, (k === 0 ? 1 : 0.35 + r() * 0.4));
  }
  ajouter(b, tink(2600 + r() * 900, 0.4, seed), 0.01, 0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(190, t) * 0.18 * expo(t, 0.05) * att(t, 0.002);
  }
  return fondu(b, 0.0004, 0.06);
}

export function genererMasques(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const L = 16;

  // --- foule feutrée (boucle 16 s) : murmures sourds de plusieurs voix, syllabes lentes, grondement lointain
  const fo = bruit(L, 3, () => 150, () => 0.1);
  for (let v = 0; v < 4; v++) {
    ajouter(fo, bande(L, 20 + v, (t) => 420 + 160 * v + 260 * sin(0.11 * (1 + v), t, v) + 140 * sin(0.5 + 0.13 * v, t), 2.4, (t) => 0.5 * Math.max(0, sin(0.31 + 0.07 * v, t, v * 1.3)) ** 2 * (0.55 + 0.45 * sin(2.3 + 0.3 * v, t, v))), 0);
  }
  ajouter(fo, bande(L, 31, (t) => 2300 + 500 * sin(0.2, t), 1.4, () => 0.025), 0);
  out("foule", fo, 0.85);

  // --- nappe de cordes tendue (boucle 16 s) : grappe dissonante (la, mi, la, si bémol, mi, fa), tremolo fin, archet qui crisse
  const co = buf(L);
  const notes: Array<[number, number]> = [[110, 0.55], [164.8, 0.4], [220, 0.4], [233.1, 0.28], [329.6, 0.22], [349.2, 0.18], [440, 0.1], [466.2, 0.08]];
  for (let i = 0; i < co.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, a] of notes) {
      const vib = 1 + 0.0035 * sin(5.1 + f / 400, t, f);
      v += (sin(f * vib, t) * 0.55 + sin(f * 2.002 * vib, t, 1) * 0.2 + sin(f * 0.998, t, 2) * 0.22) * a;
    }
    co[i] = v * (0.75 + 0.25 * sin(0.0625 * 1.0, t, 1)) * (0.88 + 0.12 * sin(7.3, t));
  }
  ajouter(co, bande(L, 41, (t) => 3100 + 600 * sin(0.3, t), 2.5, (t) => 0.04 * (0.5 + 0.5 * sin(0.2, t, 0.5))), 0);
  out("cordes", co, 0.5);

  // --- nappe de cordes triste (boucle 16 s) : ré mineur large, lente, voix aiguë fragile
  const ct = buf(L);
  const nt: Array<[number, number]> = [[73.4, 0.5], [110, 0.42], [146.8, 0.45], [174.6, 0.38], [220, 0.3], [293.7, 0.2], [349.2, 0.12], [587.3, 0.05]];
  for (let i = 0; i < ct.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, a] of nt) {
      const vib = 1 + 0.003 * sin(4.6 + f / 500, t, f);
      v += (sin(f * vib, t) * 0.6 + sin(f * 2.003, t, 1) * 0.16 + sin(f * 0.997, t, 2) * 0.24) * a;
    }
    ct[i] = v * (0.8 + 0.2 * sin(0.0625 * 2, t, 0.3));
  }
  ajouter(ct, bande(L, 43, () => 1800, 3, (t) => 0.02 * (0.5 + 0.5 * sin(0.17, t))), 0);
  out("cordes-triste", ct, 0.5);

  // --- tintements de porcelaine (trois hauteurs), craquements (quatre), longue fissure, retour du sourire
  out("tink-a", tink(3100, 0.55, 5), 0.6);
  out("tink-b", tink(3900, 0.55, 6), 0.55);
  out("tink-c", tink(2500, 0.6, 7), 0.6);
  for (let k = 0; k < 4; k++) out(`craque-${"abcd"[k]}`, craque(11 + k * 5), 0.9);
  const fis = buf(1.5);
  {
    const r = rng(77);
    let t0 = 0;
    for (let k = 0; k < 13; k++) {
      ajouter(fis, craque(90 + k, 0.3), t0, 0.35 + 0.6 * Math.min(1, k / 8));
      t0 += 0.2 * Math.pow(0.86, k) + r() * 0.02;
    }
  }
  out("fissure", fis, 0.9);
  // retour du sourire : balayage montant très doux + ping de porcelaine (les masques redeviennent lisses)
  const re = buf(1.1);
  ajouter(re, bande(0.7, 55, (t) => 900 + 5200 * Math.pow(t / 0.7, 1.6), 1.6, (t) => 0.35 * Math.sin((Math.PI * t) / 0.7)), 0);
  ajouter(re, tink(4200, 0.5, 8), 0.62, 0.5);
  out("retour", fondu(re, 0.02, 0.1), 0.6);

  // --- larme qui tombe : goutte cristalline qui descend, petit rebond
  const la = buf(0.8);
  for (let i = 0; i < la.length; i++) {
    const t = i / SR;
    la[i] = sin(1500 - 900 * (1 - expo(t, 0.05)), t) * 0.7 * expo(t, 0.09) * att(t, 0.002) + sin(2600, t, 1) * 0.16 * expo(t, 0.05);
  }
  ajouter(la, tink(3600, 0.3, 9), 0.17, 0.2);
  out("larme", fondu(la, 0.001, 0.1), 0.6);

  // --- souffle (1,3 s) et scintillement de miroir (5 s)
  out("souffle", fondu(bande(1.3, 61, (t) => 900 + 800 * Math.sin((Math.PI * t) / 1.3), 1.4, (t) => 0.7 * Math.sin((Math.PI * t) / 1.3) ** 2), 0.05, 0.2), 0.5);
  const sh = buf(5);
  {
    const fr = [1760, 2349.3, 2793.8, 3136, 3951];
    for (let i = 0; i < sh.length; i++) {
      const t = i / SR;
      let v = 0;
      fr.forEach((f, k) => {
        const e = Math.max(0, sin(0.35 + k * 0.07, t, k * 1.1));
        v += sin(f, t, k) * (0.12 + 0.05 * k * 0 ) * e * e;
      });
      sh[i] = v * att(t, 0.8) * expo(Math.max(0, t - 2.2), 1.4);
    }
  }
  out("scintille", fondu(sh, 0.4, 0.8), 0.4);
  return ["foule", "cordes", "cordes-triste", "tink-a", "tink-b", "tink-c", "craque-a", "craque-b", "craque-c", "craque-d", "fissure", "retour", "larme", "souffle", "scintille"];
}
