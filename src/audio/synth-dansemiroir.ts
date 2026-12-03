/**
 * Sons propres à « Danse miroir » : musique de danse électro-pop 100 % synthétisée (120 BPM, boucles de 8 s = 4 mesures = 16 temps,
 * comme la chorégraphie de chore.ts) en quatre humeurs (claire, tendue, déformée par la vitre, joyeuse) plus une version douce pour la
 * dernière image ; piétinement de la foule sur le damier ; bruitages : fil tendu, élastique, vitre du ciel qui se fêle, grave qui gronde,
 * carillons de verre, bips du panneau lumineux, arrêt net, souffle essoufflé, sanglots, grincement de parquet, silence de la salle,
 * gel de la ville, montée de la reprise, applaudissements. Aucune voix échantillonnée, aucun échantillon externe : tout est calculé
 * (déterministe). Générés par `npx tsx scripts/gen-sfx-dansemiroir.ts` dans video/public/sfx/dansemiroir/.
 * Le tempo (120 BPM) et la longueur des boucles DOIVENT rester ceux de video/histoire/blocs/conte/dansemiroir/chore.ts (BATTEMENT = 0,5 s).
 */
import path from "node:path";
import { SR, writeWav } from "./synth";

const BPM = 120;
const SP = 60 / BPM; // 0,5 s
const BOUCLE = 16 * SP; // 8 s
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ Outils
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const buf = (sec: number) => new Float32Array(Math.round(sec * SR));
const sin = (f: number, t: number, ph = 0) => Math.sin(TAU * f * t + ph);
const expo = (t: number, d: number) => Math.exp(-t / d);
const att = (t: number, a: number) => Math.min(1, t / a);
const mf = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const sat = (x: number, d: number) => Math.tanh(x * d) / Math.tanh(d);
function norm(b: Float32Array, peak: number) {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
}
function ajouter(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}
function fondu(b: Float32Array, entree = 0.002, sortie = 0.03) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}
/** Bruit passe-bas × enveloppe. */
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
/** Bruit passe-bande (filtre à variable d'état). */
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
/** Bruit passe-haut simple × enveloppe. */
function aigu(sec: number, seed: number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let p = 0;
  for (let i = 0; i < b.length; i++) {
    const x = r() * 2 - 1;
    b[i] = (x - p) * env(i / SR);
    p = x;
  }
  return b;
}
/** Passe-bas à un pôle, coupure variable. */
function passeBas(b: Float32Array, coupe: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * coupe(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
/** Passe-bande appliqué à un signal (filtre à variable d'état). */
function filtreBande(src: Float32Array, centre: number, q: number) {
  const out = buf(src.length / SR);
  const f = 2 * Math.sin((Math.PI * Math.min(centre, SR * 0.45)) / SR);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < src.length; i++) {
    lp += f * bp;
    const hp = src[i] - lp - bp / q;
    bp += f * hp;
    out[i] = bp;
  }
  return out;
}
/** Replie la queue (au-delà de `L` secondes) sur le début : boucle exacte. */
function boucler(b: Float32Array, L: number) {
  const n = Math.round(L * SR);
  const o = buf(L);
  for (let i = 0; i < n; i++) o[i] = b[i] + (i + n < b.length ? b[i + n] : 0);
  return o;
}

// ------------------------------------------------------------------ Instruments (mono)
function kick(dur = 0.38, decay = 0.13, f0 = 150, f1 = 48) {
  const b = buf(dur);
  let ph = 0;
  const r = rng(5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (f1 + (f0 - f1) * expo(t, 0.028))) / SR;
    b[i] = Math.sin(ph) * expo(t, decay) * att(t, 0.001) + (r() * 2 - 1) * expo(t, 0.004) * 0.25;
  }
  return fondu(b, 0.0008, 0.02);
}
function clap(dur = 0.22, vol = 1) {
  const b = buf(dur);
  [0, 0.011, 0.022].forEach((t0, k) => {
    const p = bande(dur, 30 + k, () => 1600, 1.1, (t) => (t >= t0 ? expo(t - t0, k === 2 ? 0.07 : 0.012) : 0));
    for (let i = 0; i < b.length; i++) b[i] += p[i] * 0.9 * vol;
  });
  return fondu(b, 0.0005, 0.03);
}
function charley(ouvert = false, seed = 1) {
  const d = ouvert ? 0.2 : 0.06;
  return fondu(aigu(d, 40 + seed, (t) => expo(t, ouvert ? 0.06 : 0.014) * att(t, 0.0008)), 0.0004, 0.01);
}
/** Basse : scie + sinus, passe-bas qui s'ouvre sur l'attaque. */
function basse(freq: number, dur: number, vol = 1, coupe = 700) {
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * freq) / SR;
    const saw = 2 * ((ph / TAU) % 1) - 1;
    b[i] = (Math.sin(ph) * 0.8 + saw * 0.35) * att(t, 0.004) * expo(t, Math.max(0.12, dur * 0.8)) * (t > dur - 0.03 ? Math.max(0, (dur - t) / 0.03) : 1) * vol;
  }
  return passeBas(b, (t) => coupe * (0.5 + 0.5 * expo(t, 0.12)));
}
/** Accord tenu : trois scies désaccordées par note, passe-bas. */
function nappe(notes: number[], dur: number, vol = 1, coupe = 1700, desaccord = 0.004) {
  const b = buf(dur);
  for (const m of notes) {
    for (const dt of [-1, 0, 1]) {
      const f = mf(m) * (1 + dt * desaccord);
      let ph = dt * 1.7;
      for (let i = 0; i < b.length; i++) {
        ph += (TAU * f) / SR;
        const t = i / SR;
        b[i] += (2 * ((ph / TAU) % 1) - 1) * 0.07 * att(t, 0.06) * (t > dur - 0.12 ? Math.max(0, (dur - t) / 0.12) : 1) * vol;
      }
    }
  }
  return passeBas(b, () => coupe);
}
/** Note pincée : carré/scie courte, passe-bas qui se ferme. */
function pince(m: number, dur = 0.22, vol = 1, coupe = 4200) {
  const b = buf(dur);
  const f = mf(m);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f) / SR;
    b[i] = (Math.sign(Math.sin(ph)) * 0.35 + (2 * ((ph / TAU) % 1) - 1) * 0.25 + Math.sin(ph * 2) * 0.1) * att(t, 0.002) * expo(t, dur * 0.35) * vol;
  }
  return passeBas(b, (t) => coupe * (0.25 + 0.75 * expo(t, 0.08)));
}

// ------------------------------------------------------------------ La musique : 4 mesures (8 s), boucle exacte
type Humeur = {
  /** racines de basse (MIDI) et accords (MIDI) de chaque mesure */
  racines: number[];
  accords: number[][];
  /** arpège : fréquence des notes (en croches = 2, en doubles = 4), 0 = aucune */
  arpege: number;
  octaveArp: number;
  hats: number;
  claps: number;
  nappe: number;
  coupeNappe: number;
  desaccord: number;
  basseVol: number;
  /** note aiguë dissonante tenue (tension) */
  dissonance?: number;
  rare?: boolean;
};
const CLAIRE: Humeur = {
  racines: [36, 33, 29, 31],
  accords: [[60, 64, 67], [57, 60, 64], [57, 60, 65], [59, 62, 67]],
  arpege: 2,
  octaveArp: 12,
  hats: 1,
  claps: 1,
  nappe: 0.8,
  coupeNappe: 1900,
  desaccord: 0.004,
  basseVol: 1,
};
const TENDUE: Humeur = {
  racines: [36, 32, 29, 31],
  accords: [[60, 63, 67], [56, 60, 63], [56, 60, 65], [59, 62, 68]],
  arpege: 2,
  octaveArp: 0,
  hats: 1,
  claps: 0.8,
  nappe: 1.1,
  coupeNappe: 1300,
  desaccord: 0.011,
  basseVol: 1.1,
  dissonance: 73,
  rare: true,
};
const JOYEUSE: Humeur = {
  racines: [38, 35, 31, 33],
  accords: [[62, 66, 69], [59, 62, 66], [59, 62, 67], [61, 64, 69]],
  arpege: 4,
  octaveArp: 12,
  hats: 1.35,
  claps: 1.2,
  nappe: 0.85,
  coupeNappe: 2600,
  desaccord: 0.004,
  basseVol: 1,
};

function musique(h: Humeur, graine: number) {
  const b = buf(BOUCLE + 1.6);
  const r = rng(graine);
  for (let m = 0; m < 4; m++) {
    const t0 = m * 4 * SP;
    const acc = h.accords[m];
    ajouter(b, nappe(acc, 4 * SP + 0.2, h.nappe, h.coupeNappe, h.desaccord), t0, 0.5);
    if (h.dissonance) ajouter(b, nappe([h.dissonance + (m % 2)], 4 * SP + 0.2, 0.5, 2400, 0.02), t0, 0.35);
    for (let k = 0; k < 4; k++) {
      const tk = t0 + k * SP;
      ajouter(b, kick(), tk, 0.95);
      if (k === 1 || k === 3) ajouter(b, clap(0.22, 1), tk, 0.5 * h.claps);
      // basse : croches, octave sur le contretemps
      ajouter(b, basse(mf(h.racines[m]), SP * 0.46, 0.8 * h.basseVol), tk, 0.7);
      ajouter(b, basse(mf(h.racines[m] + (k % 2 ? 12 : 0)), SP * 0.4, 0.6 * h.basseVol), tk + SP / 2, 0.55);
      // charleston : contretemps (+ doubles pour la version joyeuse)
      ajouter(b, charley(k === 3, m * 4 + k), tk + SP / 2, 0.34 * h.hats);
      if (h.hats > 1.2) {
        ajouter(b, charley(false, 50 + m * 4 + k), tk + SP / 4, 0.16 * h.hats);
        ajouter(b, charley(false, 70 + m * 4 + k), tk + (3 * SP) / 4, 0.16 * h.hats);
      }
      // arpège
      if (h.arpege) {
        const n = h.arpege;
        for (let j = 0; j < n; j++) {
          if (h.rare && (j + k + m) % 3 !== 0) continue;
          const note = acc[(k * n + j + (r() < 0.2 ? 1 : 0)) % acc.length] + 12 + (j % 2 ? h.octaveArp : 0);
          ajouter(b, pince(note, 0.2, 0.55, 4200), tk + (j * SP) / n, 0.34);
        }
      }
    }
  }
  return boucler(b, BOUCLE);
}
/** Version « à travers la vitre » : désaccord de bande (hauteur qui flotte, période 8 s) et filtre sourd. */
function deformee(src: Float32Array) {
  const n = src.length;
  const out = buf(n / SR);
  const A = 0.014;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // position de lecture : ∫ (1 + A sin(2π 2t/8)) dt ; revient exactement à 8 s
    const lecture = (t + (A * BOUCLE) / (TAU * 2) * (1 - Math.cos((TAU * 2 * t) / BOUCLE))) * SR;
    const i0 = Math.floor(lecture);
    const fr = lecture - i0;
    out[i] = src[((i0 % n) + n) % n] * (1 - fr) + src[(((i0 + 1) % n) + n) % n] * fr;
  }
  passeBas(out, (t) => 1500 + 700 * Math.sin((TAU * t) / BOUCLE));
  return out;
}

// ------------------------------------------------------------------ Bruitages
function craquement() {
  const L = 2.6;
  const c = buf(L);
  const r = rng(21);
  // fêlure : rafale de claquements secs (dense au début)
  for (let k = 0; k < 26; k++) {
    const t0 = Math.pow(r(), 2.2) * 0.9;
    ajouter(c, aigu(0.08, 100 + k, (t) => expo(t, 0.012) * att(t, 0.0003)), t0, 0.6 + 0.4 * r());
  }
  ajouter(c, aigu(0.3, 8, (t) => expo(t, 0.05) * att(t, 0.0003)), 0, 1);
  // éclats de verre qui tintent
  for (let k = 0; k < 24; k++) {
    const t0 = 0.05 + r() * 1.6;
    const f = 2600 + r() * 5200;
    const e = buf(0.5);
    for (let i = 0; i < e.length; i++) e[i] = sin(f, i / SR) * expo(i / SR, 0.05 + 0.08 * r()) * att(i / SR, 0.0008);
    ajouter(c, e, t0, 0.14 * (1 - t0 / 2));
  }
  // grave sous la fêlure
  const g = buf(1.4);
  let ph = 0;
  for (let i = 0; i < g.length; i++) {
    const t = i / SR;
    ph += (TAU * (38 + 40 * expo(t, 0.12))) / SR;
    g[i] = Math.sin(ph) * expo(t, 0.4) * att(t, 0.003);
  }
  ajouter(c, g, 0, 0.9);
  ajouter(c, bruit(1.6, 22, () => 260, (t) => expo(t, 0.5) * 0.4), 0.02, 1);
  return c;
}
function grondement() {
  const L = 3.2;
  const b = bruit(L, 31, () => 110, (t) => att(t, 0.25) * expo(t, 1.3) * 0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(41, t) * 0.5 + sin(63, t, 1) * 0.3) * att(t, 0.2) * expo(t, 1.1);
  }
  return b;
}
function carillon(freqs: number[], dur: number, vib = 0) {
  const b = buf(dur);
  freqs.forEach((f, k) => {
    const t0 = k * 0.06;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR - t0;
      if (t < 0) continue;
      const v = 1 + vib * Math.sin(TAU * 5.5 * t);
      b[i] += (sin(f * v, t) + 0.35 * sin(f * 2.76, t, 1) * expo(t, 0.25) + 0.18 * sin(f * 5.4, t, 2) * expo(t, 0.1)) * att(t, 0.004) * expo(t, dur * 0.32) * 0.3;
    }
  });
  return b;
}
function bip(f: number) {
  const b = buf(0.22);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (Math.sign(Math.sin(TAU * f * t)) * 0.3 + sin(f * 2, t) * 0.2) * att(t, 0.002) * expo(t, 0.07);
  }
  return fondu(passeBas(b, () => 5000), 0.001, 0.03);
}
function filTendu() {
  const L = 1.5;
  const b = buf(L);
  const r = rng(61);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 330 * (1 + 0.35 * expo(t, 0.09)) * (1 + 0.012 * Math.sin(TAU * 9 * t) * expo(t, 0.5));
    const e = att(t, 0.001) * expo(t, 0.42);
    b[i] = (sin(f, t) * 0.5 + sin(f * 2.01, t, 0.5) * 0.35 * expo(t, 0.2) + sin(f * 3.03, t, 1) * 0.2 * expo(t, 0.12)) * e;
  }
  ajouter(b, aigu(0.06, 62, (t) => expo(t, 0.012)), 0, 0.5);
  void r;
  return fondu(b, 0.0005, 0.05);
}
function monteeTension(L = 1.4) {
  const b = buf(L);
  const n = bande(L, 71, (t) => 300 + 6500 * (t / L) ** 2, 1.5, (t) => (t / L) ** 1.6 * 0.7);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const u = t / L;
    ph += (TAU * (180 + 1100 * u * u)) / SR;
    b[i] = n[i] + Math.sin(ph) * 0.2 * u + Math.sin(ph * 1.5) * 0.1 * u * u;
  }
  return fondu(b, 0.04, 0.008);
}
function arretNet() {
  const L = 0.7;
  const b = buf(L);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const s = Math.sign(Math.sin(TAU * 311 * t)) + Math.sign(Math.sin(TAU * 440 * t)) + Math.sign(Math.sin(TAU * 659 * t));
    b[i] = s * 0.12 * expo(t, 0.13) * att(t, 0.002) + sin(55 - 20 * t, t) * 0.7 * expo(t, 0.2);
  }
  return fondu(passeBas(b, () => 2200), 0.001, 0.05);
}
/** Souffle : `n` expirations successives de plus en plus courtes (essoufflé). */
function souffle(n: number, L: number, seed = 81) {
  const b = buf(L);
  const pas = (L - 0.2) / n;
  for (let k = 0; k < n; k++) {
    const t0 = k * pas;
    const d = Math.min(0.9, pas * 0.9);
    ajouter(b, bande(d, seed + k, (t) => 900 + 700 * Math.sin((Math.PI * t) / d), 0.9, (t) => Math.max(0, Math.sin((Math.PI * t) / d)) ** 1.5 * 0.9), t0, 1);
  }
  return fondu(b, 0.02, 0.08);
}
function sanglot(graine: number) {
  const L = 1.5;
  const b = buf(L);
  const salves = [0.05, 0.36, 0.62, 0.85];
  salves.forEach((t0, k) => {
    const d = k === 0 ? 0.26 : 0.17;
    const v = buf(d + 0.05);
    let ph = 0;
    for (let i = 0; i < v.length; i++) {
      const t = i / SR;
      ph += (TAU * (310 - 70 * (t / d) + 14 * Math.sin(TAU * 7 * t))) / SR;
      v[i] = (2 * ((ph / TAU) % 1) - 1) * Math.max(0, Math.sin((Math.PI * Math.min(t, d)) / d)) ** 1.4;
    }
    const voix = filtreBande(v, 760 + 60 * k, 4);
    const voix2 = filtreBande(v, 1500, 5);
    const souff = bande(d + 0.05, graine * 10 + k, () => 1300, 1.2, (t) => Math.max(0, Math.sin((Math.PI * Math.min(t, d)) / d)) * 0.18);
    for (let i = 0; i < v.length; i++) v[i] = voix[i] * 0.9 + voix2[i] * 0.45 + souff[i];
    ajouter(b, v, t0, 0.9 - 0.12 * k);
  });
  // petite inspiration tremblée
  ajouter(b, bande(0.28, graine * 7, (t) => 1500 - 500 * (t / 0.28), 0.8, (t) => (t / 0.28) * expo(t, 0.14) * 0.3), 1.12, 1);
  return fondu(b, 0.01, 0.08);
}
function parquet() {
  const L = 1.2;
  const b = buf(L);
  const r = rng(91);
  let ph = 0;
  let g = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    g += (r() - 0.5) * 0.002;
    const f = 85 + 70 * Math.sin((Math.PI * t) / L) ** 2 + 400 * g;
    ph += (TAU * Math.max(40, f)) / SR;
    const saw = 2 * ((ph / TAU) % 1) - 1;
    const e = Math.max(0, Math.sin((Math.PI * t) / L)) ** 0.8 * (0.6 + 0.4 * Math.sin(TAU * 23 * t));
    b[i] = saw * e * 0.6;
  }
  const f1 = filtreBande(b, 540, 3);
  const f2 = filtreBande(b, 1100, 4);
  for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.8 + f2[i] * 0.4;
  return fondu(b, 0.05, 0.12);
}
function salle() {
  const L = 8;
  const N = L + 0.5;
  const b = bruit(N, 15, () => 220, () => 0.1);
  const r = rng(16);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(60, t) * 0.012 + sin(120, t, 1) * 0.006 + (sin(95, t) * 0.004 + sin(310, t) * 0.0025) * (0.7 + 0.3 * sin(0.25, t));
  }
  // une fenêtre, très loin : un souffle de grave tous les 3 s
  for (let g = 0; g < 2; g++) ajouter(b, bande(0.4, 17 + g, () => 800 + r() * 400, 2.5, (t) => expo(t, 0.09) * 0.07), 1.6 + g * 3.9, 1);
  const n = Math.round(0.5 * SR);
  const o = buf(L);
  for (let i = 0; i < o.length; i++) o[i] = i < n ? b[i] * (i / n) + b[L * SR + i] * (1 - i / n) : b[i];
  return o;
}
function coupure() {
  const L = 0.8;
  const b = buf(L);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (32 + 40 * expo(t, 0.05))) / SR;
    b[i] = Math.sin(ph) * expo(t, 0.22) * att(t, 0.002);
  }
  ajouter(b, aigu(0.03, 5, (t) => expo(t, 0.006)), 0, 0.45);
  return fondu(b, 0.0005, 0.06);
}
function gel() {
  const L = 2.4;
  const b = buf(L);
  ajouter(b, bande(1.2, 41, (t) => 7000 * Math.pow(0.06, t / 1.0), 1.1, (t) => att(t, 0.01) * expo(t, 0.4) * 0.8), 0, 1);
  for (let k = 0; k < 18; k++) {
    const r = rng(300 + k);
    const t0 = r() * 1.3;
    const f = 2400 + r() * 4200;
    const e = buf(0.6);
    for (let i = 0; i < e.length; i++) e[i] = sin(f, i / SR) * expo(i / SR, 0.1) * att(i / SR, 0.002);
    ajouter(b, e, t0, 0.1);
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(82, t) * 0.5 + sin(123, t, 1) * 0.2) * att(t, 0.05) * expo(t, 0.7);
  }
  return fondu(b, 0.001, 0.1);
}
function reprise() {
  const L = 2.0;
  const b = buf(L);
  ajouter(b, monteeTension(1.0), 0, 0.8);
  // arpège pentatonique ascendant qui mène à la reprise
  [62, 66, 69, 74, 78, 81].forEach((m, k) => ajouter(b, pince(m, 0.3, 1, 5200), 0.38 + k * 0.1, 0.35));
  // la reprise : kick, clap, cymbale
  ajouter(b, kick(0.5, 0.2), 1.0, 1);
  ajouter(b, clap(0.22, 1.2), 1.0, 0.6);
  ajouter(b, aigu(1.0, 92, (t) => expo(t, 0.3) * 0.6), 1.0, 0.45);
  ajouter(b, carillon([1568, 2093, 2637], 1.0), 1.0, 0.5);
  return b;
}
function applaudissements() {
  const L = 3.4;
  const b = buf(L);
  const r = rng(111);
  for (let k = 0; k < 190; k++) {
    const u = r();
    // densité qui monte vite puis retombe
    const t0 = 0.05 + (u < 0.35 ? u / 0.35 * 0.9 : 0.9 + ((u - 0.35) / 0.65) ** 1.5 * 2.2);
    const c = 1400 + r() * 2400;
    ajouter(b, bande(0.06, 400 + k, () => c, 1.3, (t) => expo(t, 0.012 + 0.01 * r()) * att(t, 0.0005)), t0, 0.25 + 0.4 * r());
  }
  return fondu(b, 0.04, 0.4);
}
function enseigne() {
  const L = 0.6;
  const b = buf(L);
  const r = rng(131);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = att(t, 0.003) * expo(t, 0.22);
    b[i] = (sin(100, t) * 0.4 + sin(200, t) * 0.25 + (r() < 0.012 ? (r() * 2 - 1) * 0.9 : 0)) * e;
  }
  return fondu(passeBas(b, () => 5000), 0.001, 0.05);
}
function pietine() {
  // piétinement doux de la foule sur le damier : un pas par temps, timbres variés (boucle 8 s)
  const b = buf(BOUCLE + 0.5);
  const r = rng(141);
  for (let k = 0; k < 16; k++) {
    for (let j = 0; j < 5; j++) {
      const t0 = k * SP + (r() - 0.5) * 0.05;
      ajouter(b, bande(0.1, 500 + k * 5 + j, () => 500 + r() * 600, 1.6, (t) => expo(t, 0.022) * att(t, 0.001)), Math.max(0, t0), 0.14 + 0.1 * r());
    }
  }
  return boucler(b, BOUCLE);
}

// ------------------------------------------------------------------ Génération
export function genererDansemiroir(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => {
    for (let i = 0; i < b.length; i++) if (!Number.isFinite(b[i])) throw new Error(`Son « ${n} » : valeur non finie à l'échantillon ${i}`);
    writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  };
  const claire = musique(CLAIRE, 7);
  const tendue = musique(TENDUE, 8);
  const joyeuse = musique(JOYEUSE, 9);
  out("danse-claire", claire, 0.9);
  out("danse-tendue", tendue, 0.9);
  out("danse-deformee", deformee(musique(TENDUE, 10)), 0.85);
  out("danse-joyeuse", joyeuse, 0.9);
  // dernière image : la même mélodie, très douce et lointaine (passe-bas, sans grosse caisse apparente)
  out("danse-douce", passeBas(Float32Array.from(joyeuse), () => 1400), 0.7);
  out("pietine", pietine(), 0.7);
  out("craquement-verre", craquement(), 0.95);
  out("grondement", grondement(), 0.9);
  out("carillon-miroir", carillon([1318.5, 1760, 2093, 2637], 2.4, 0.004), 0.8);
  out("carillon-final", carillon([659.25, 987.77, 1318.5, 1975.5, 2637], 3.8, 0.002), 0.8);
  out("ding-main", carillon([1568, 2349], 0.9), 0.7);
  out("led-1", bip(660), 0.8);
  out("led-2", bip(880), 0.8);
  out("led-3", bip(1320), 0.85);
  out("enseigne", enseigne(), 0.8);
  out("fil-tendu", filTendu(), 0.9);
  out("montee-tension", monteeTension(1.4), 0.8);
  out("arret-net", arretNet(), 0.9);
  out("souffle", souffle(1, 1.4), 0.7);
  out("essouffle", souffle(4, 3.0, 181), 0.7);
  out("sanglot-a", sanglot(1), 0.8);
  out("sanglot-b", sanglot(2), 0.8);
  out("parquet", parquet(), 0.8);
  out("salle", salle(), 0.5);
  out("coupure", coupure(), 0.95);
  out("gel", gel(), 0.9);
  out("reprise", reprise(), 0.95);
  out("applaudissements", applaudissements(), 0.8);
}
