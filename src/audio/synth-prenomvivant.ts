/**
 * Sons propres à « Dans cette ville, chaque fois qu'on dit ton prénom, tu gagnes un dollar… » (prénom vivant) : foule qui scande « Lé-o »
 * en voyelles (boucle), bourdonnement métallique des lettres qui tremblent (boucle), notes dorées de chaque lettre (L, É, O),
 * craquement doré d'une lettre qui se décolle, montée d'assemblage, accord de naissance de l'homme-lettres, pas lourds métalliques,
 * froissement de billets, souffle de Léo qui s'efface, étincelle du sourire, nappe finale dorée (boucle). 100 % synthétisés
 * (déterministes, aucun échantillon externe). Générés par `npx tsx scripts/gen-sfx-prenomvivant.ts` dans video/public/sfx/prenomvivant/.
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
/** Bruit passe-bande (filtre à variable d'état), fréquence centrale variable dans le temps. */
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
function fonduBoucle(b: Float32Array, s = 0.25) {
  const n = Math.round(s * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] *= k;
    b[b.length - 1 - i] *= k;
  }
  return b;
}
const gauss = (f: number, c: number, w: number) => Math.exp(-(((f - c) / w) ** 2));

/** Tintement doré : partiels inharmoniques de cloche, attaque nette. */
function cloche(f0: number, dur: number, decay: number, gain = 1): Float32Array {
  const b = buf(dur);
  const parts: Array<[number, number]> = [[1, 1], [2.0, 0.5], [2.76, 0.42], [3.9, 0.22], [5.4, 0.12]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [k, a] of parts) v += sin(f0 * k, t) * a * Math.exp(-t * decay * (0.5 + 0.5 * k));
    b[i] = v * Math.min(1, t * 800) * gain;
  }
  return b;
}

/** Foule qui scande « Lé-o » : `n` voix désaccordées ; chaque syllabe va de « é » (long) à « o » (bref), cycle de 1,15 s. */
function foule(L: number, n: number, graine: number, f0min: number, f0max: number, cycle = 1.15): Float32Array {
  const out = buf(L);
  const r = rng(graine);
  const E: [number, number] = [380, 2200];
  const O: [number, number] = [430, 800];
  for (let v = 0; v < n; v++) {
    const f0 = f0min + r() * (f0max - f0min);
    const vib = 4.6 + r() * 1.6;
    const ph = r() * cycle;
    for (let i = 0; i < out.length; i++) {
      const t = i / SR;
      const u = ((t + ph) % cycle) / cycle;
      // 0 → 0,4 : « lé » ; 0,4 → 0,95 : « o » ; puis souffle
      const kk = u < 0.38 ? 0 : u < 0.5 ? (u - 0.38) / 0.12 : 1;
      const f1 = E[0] + (O[0] - E[0]) * kk;
      const f2 = E[1] + (O[1] - E[1]) * kk;
      const gate = Math.min(1, u / 0.05) * (u > 0.88 ? Math.max(0, 1 - (u - 0.88) / 0.1) : 1) * (u < 0.38 ? 0.8 : 1);
      const f = f0 * (1 + 0.012 * Math.sin(TAU * vib * t + v) - 0.05 * (u > 0.5 ? (u - 0.5) : 0));
      let s = 0;
      for (let h = 1; h <= 18; h++) {
        const fh = f * h;
        s += sin(fh, t, v + h) * (gauss(fh, f1, 170) + 0.55 * gauss(fh, f2, 300) + 0.05) / Math.sqrt(h);
      }
      out[i] += s * gate * (0.12 + 0.02 * Math.sin(t * 0.7 + v));
    }
  }
  return out;
}

export function genererPrenomvivant(dir: string) {
  const out = (nom: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${nom}.wav`), norm(b, peak));
  const L = 16;

  // --- foule qui scande « Lé-o » (boucle 16 s)
  out("foule-leo", fonduBoucle(foule(L, 8, 5, 125, 215), 0.5), 0.7);
  // --- cri bref de Léo, bouche grande ouverte (0,5 s) : « é » aigu qui retombe
  const cri = buf(0.55);
  for (let i = 0; i < cri.length; i++) {
    const t = i / SR;
    const f0 = 260 - 40 * Math.min(1, t * 2);
    const u = Math.min(1, t / 0.3);
    let s = 0;
    for (let h = 1; h <= 24; h++) {
      const fh = f0 * h * (1 + 0.01 * Math.sin(TAU * 6 * t));
      s += sin(fh, t, h) * (gauss(fh, 360 + 300 * u, 160) + 0.55 * gauss(fh, 2100 - 800 * u, 300) + 0.04) / Math.sqrt(h);
    }
    cri[i] = s * Math.min(1, t / 0.02) * Math.exp(-Math.max(0, t - 0.12) * 4.5);
  }
  out("cri-leo", cri, 0.7);

  // --- lettres qui tremblent : bourdonnement métallique (boucle 8 s)
  const trem = buf(8);
  const parts: Array<[number, number, number]> = [[392, 0.5, 0.31], [588, 0.35, 0.47], [785, 0.3, 0.61], [1177, 0.18, 0.83], [1568, 0.1, 0.97]];
  for (let i = 0; i < trem.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [f, a, b] of parts) s += sin(f * (1 + 0.003 * Math.sin(TAU * b * t)), t) * a;
    const am = 0.55 + 0.45 * Math.abs(Math.sin(TAU * (6.5 + 3 * Math.sin(TAU * 0.125 * t)) * t));
    trem[i] = s * am * 0.4 + sin(98, t) * 0.25 * (0.6 + 0.4 * sin(0.5, t));
  }
  ajouter(trem, bande(8, 9, () => 5200, 2.5, (t) => 0.05 + 0.04 * Math.sin(TAU * 0.5 * t)), 0);
  out("tremble", fonduBoucle(trem, 0.3), 0.55);

  // --- notes dorées des trois lettres : do, mi, sol (1,4 s)
  out("note-l", cloche(523.25, 1.4, 3.2), 0.7);
  out("note-e", cloche(659.25, 1.4, 3.2), 0.7);
  out("note-o", cloche(783.99, 1.6, 3.0), 0.7);

  // --- craquement doré : une lettre s'arrache de la plaque (0,7 s)
  const cq = buf(0.7);
  ajouter(cq, bande(0.12, 3, () => 4200, 1.0, (t) => Math.exp(-t * 55)), 0, 1.0);
  ajouter(cq, bande(0.35, 5, (t) => 1800 - 800 * t, 3.5, (t) => Math.exp(-t * 14) * 0.5), 0.02);
  for (let i = 0; i < Math.round(0.3 * SR); i++) {
    const t = i / SR;
    cq[i] += sin(120 - 60 * Math.min(1, t * 5), t) * Math.exp(-t * 14) * 0.8;
  }
  ajouter(cq, cloche(1318.5, 0.6, 7), 0.01, 0.4);
  out("craque-or", cq, 0.8);

  // --- montée d'assemblage : glissando scintillant + clics de blocs qui s'emboîtent (2,6 s)
  const as = buf(2.6);
  for (let i = 0; i < as.length; i++) {
    const t = i / SR;
    const u = Math.min(1, t / 2.0);
    const f = 220 * Math.pow(4, u);
    const env = Math.min(1, t / 0.3) * (t < 2.0 ? 1 : Math.exp(-(t - 2.0) * 7));
    as[i] = (sin(f, t) * 0.35 + sin(f * 2.003, t) * 0.25 + sin(f * 3.01, t) * 0.12) * env * (0.3 + 0.7 * u);
  }
  ajouter(as, bande(2.4, 7, (t) => 800 + 5500 * (t / 2.4), 1.4, (t) => 0.06 * Math.min(1, t / 0.4) * (t < 2.0 ? 1 : 0.3)), 0);
  const ra = rng(31);
  for (let g = 0; g < 22; g++) ajouter(as, bande(0.06, 40 + g, () => 1500 + ra() * 3500, 2.0, (t) => Math.exp(-t * 70) * 0.4), 0.1 + (g / 22) * 1.85 + ra() * 0.04, 0.5 + 0.5 * (g / 22));
  out("assemble", as, 0.75);

  // --- naissance de l'homme-lettres : accord majeur plein + grave qui gronde (3 s)
  const na = buf(3.0);
  for (const f of [130.8, 196, 261.6, 329.6, 392, 523.3, 659.3]) {
    for (let i = 0; i < na.length; i++) {
      const t = i / SR;
      let s = 0;
      for (let h = 1; h <= 6; h++) s += sin(f * h * (1 + 0.002 * Math.sin(TAU * 4.4 * t)), t) / (h * h * 0.6);
      na[i] += s * Math.min(1, t / 0.05) * Math.exp(-Math.max(0, t - 0.15) * 1.1) * 0.12;
    }
  }
  for (let i = 0; i < Math.round(1.4 * SR); i++) {
    const t = i / SR;
    na[i] += sin(55 - 20 * Math.min(1, t), t) * Math.exp(-t * 2.4) * Math.min(1, t * 300) * 0.9;
  }
  ajouter(na, bande(0.6, 8, (t) => 6000 * Math.exp(-t * 4), 0.8, (t) => Math.exp(-t * 6) * 0.35), 0, 0.8);
  ajouter(na, cloche(1046.5, 1.6, 2.6), 0.04, 0.35);
  out("naissance", na, 0.85);

  // --- pas lourd métallique de l'homme doré (0,6 s)
  const pa = buf(0.6);
  for (let i = 0; i < pa.length; i++) {
    const t = i / SR;
    pa[i] = sin(62 + 40 * Math.exp(-t * 30), t) * Math.exp(-t * 11) * Math.min(1, t * 700) * 0.9;
  }
  ajouter(pa, bande(0.06, 12, () => 2400, 1.0, (t) => Math.exp(-t * 80)), 0, 0.5);
  ajouter(pa, cloche(311, 0.5, 9), 0.0, 0.4);
  ajouter(pa, cloche(463, 0.4, 12), 0.01, 0.22);
  out("pas-or", pa, 0.8);

  // --- froissement de billets (1,4 s) : plusieurs frottements de papier
  const bi = buf(1.4);
  const rb = rng(61);
  for (let g = 0; g < 26; g++) {
    const d = 0.05 + rb() * 0.12;
    ajouter(bi, bande(d + 0.03, 70 + g, () => 2400 + rb() * 3200, 1.1, (t) => Math.sin(Math.PI * Math.min(1, t / d)) ** 2 * 0.5), rb() * 1.15, 0.5 + rb() * 0.5);
  }
  out("billets", bi, 0.6);

  // --- Léo qui s'efface : souffle qui descend, partiel pur qui meurt (2,2 s)
  const ef = buf(2.2);
  ajouter(ef, bande(2.2, 13, (t) => 3400 * Math.exp(-t * 1.2) + 300, 1.6, (t) => Math.min(1, t / 0.15) * Math.exp(-t * 1.0) * 0.3), 0);
  for (let i = 0; i < ef.length; i++) {
    const t = i / SR;
    ef[i] += sin(880 * Math.exp(-t * 0.5), t) * Math.exp(-t * 1.6) * 0.18 + sin(440 * Math.exp(-t * 0.5), t) * Math.exp(-t * 1.2) * 0.1;
  }
  out("efface", ef, 0.55);

  // --- étincelle du sourire (0,7 s)
  const so = buf(0.7);
  ajouter(so, cloche(2093, 0.7, 6), 0, 0.6);
  ajouter(so, cloche(3136, 0.5, 9), 0.05, 0.3);
  ajouter(so, cloche(2637, 0.5, 8), 0.1, 0.25);
  out("sourire", so, 0.5);

  // --- nappe finale dorée (boucle 16 s) : accord majeur ouvert, battements lents, cloches éparses
  const fi = buf(L);
  for (const [f, a] of [[130.8, 0.5], [196, 0.45], [261.6, 0.4], [329.6, 0.35], [392, 0.3], [587.3, 0.18]] as Array<[number, number]>) {
    for (let i = 0; i < fi.length; i++) {
      const t = i / SR;
      fi[i] += (sin(f * 1.002, t) + sin(f * 0.998, t, 1.3)) * a * 0.09 * (0.7 + 0.3 * Math.sin(TAU * t / 8 + f));
    }
  }
  const rf = rng(77);
  for (let g = 0; g < 6; g++) ajouter(fi, cloche([1046.5, 1318.5, 1568, 1174.7][g % 4], 2.4, 2.0), 1 + g * 2.4 + rf() * 0.8, 0.22);
  out("nappe-finale", fonduBoucle(fi, 1.2), 0.5);

  return ["foule-leo", "cri-leo", "tremble", "note-l", "note-e", "note-o", "craque-or", "assemble", "naissance", "pas-or", "billets", "efface", "sourire", "nappe-finale"].map((n) => `${n}.wav`);
}
