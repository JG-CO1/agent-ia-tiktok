/**
 * Bande son « Reggae » (vidéo reggae-remede) : 100 % synthétisée, déterministe, aucun échantillon externe.
 *
 * MUSIQUE ORIGINALE (composée pour ce projet) : reggae « one drop » à 75 BPM (battement 0,8 s, mesure 3,2 s), en la mineur,
 * progression Am | Dm | G | C (i – iv – VII – III, soit vi – ii – V – I en do majeur) sur 4 mesures = 12,8 s = exactement 384 images à 30 i/s.
 * Les « stems » sont des boucles PARFAITES de 12,8 s, toutes calées sur la même grille (t = 0) : joués par tuiles consécutives à
 * t = 0, 12,8, 25,6… ils restent en phase quelle que soit la façon dont on les rallume (voir conte/reggae/sons.ts).
 *   basse · basse-sourde · batterie (one drop : grosse caisse + rim sur le temps 3, charley en croches swinguées) · batterie-sourde
 *   skank (guitare sur les contretemps) · skank-sourd (étouffé, écho) · orgue (bubble) · dub (échos seuls)
 *   theme (le thème du chien, mélodica) · cuivres (stabs) · perc (shaker, tambourin, congas, claps, roulement de toms)
 *   mystere-pad (A–B–E, filtre lent, carillons, réverbération) · mystere-basse (sub A1 + cœur sourd)
 * Le thème du chien (4 notes qui montent sur l'arpège de l'accord) suit la grille harmonique : il peut entrer à n'importe quelle mesure.
 * Les bruitages (pluie, porte, aspirateur, pattes, aboiements très discrets…) sont synthétisés de la même façon.
 * Générés par `npx tsx scripts/gen-sfx-reggae.ts` dans video/public/sfx/reggae/.
 */
import fs from "node:fs";
import path from "node:path";

export const SR = 48000;
const TAU = Math.PI * 2;
export const BPM = 75;
export const BATTEMENT = 60 / BPM; // 0,8 s
export const MESURE = 4 * BATTEMENT; // 3,2 s
export const BOUCLE = 4 * MESURE; // 12,8 s
const HUIT = BATTEMENT / 2; // 0,4 s
const SWING = 0.022; // retard des croches « et » (feeling reggae)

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
const pic = (b: Float32Array) => {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  return m;
};
function norm(b: Float32Array, peak: number) {
  const m = pic(b);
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
    const f = 2 * Math.sin((Math.PI * Math.min(centre(t), 9500)) / SR);
    const x = r() * 2 - 1;
    lp += f * bp;
    const hp = x - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}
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
function passeBas(b: Float32Array, coupe: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * coupe(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
function passeHaut(b: Float32Array, coupe: number) {
  let y = 0;
  const a = 1 - Math.exp((-TAU * coupe) / SR);
  for (let i = 0; i < b.length; i++) {
    y += a * (b[i] - y);
    b[i] -= y;
  }
  return b;
}
function filtreBande(src: Float32Array, centre: number, q: number) {
  const out = new Float32Array(src.length);
  const f = 2 * Math.sin((Math.PI * Math.min(centre, 9500)) / SR);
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
/** Replie la queue (au-delà de `L` secondes) sur le début : boucle exacte (valable pour tout effet linéaire invariant). */
function boucler(b: Float32Array, L = BOUCLE) {
  const n = Math.round(L * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < b.length; i++) o[i % n] += b[i];
  return o;
}
/** Écho (linéaire) : copies retardées de `fb` en `fb`, adoucies par un passe-bas ; `humide` seul si `seulHumide`. */
function echo(src: Float32Array, temps: number, fb: number, coupe = 2200, seulHumide = false, repetitions = 6) {
  const out = new Float32Array(src.length);
  const d = Math.round(temps * SR);
  let tete = Float32Array.from(src);
  if (!seulHumide) for (let i = 0; i < out.length; i++) out[i] = src[i];
  for (let k = 1; k <= repetitions; k++) {
    passeBas(tete, () => coupe);
    const suiv = new Float32Array(src.length);
    for (let i = d; i < src.length; i++) suiv[i] = tete[i - d] * fb;
    for (let i = 0; i < out.length; i++) out[i] += suiv[i];
    tete = suiv;
  }
  return out;
}
/** Réverbération (peignes + passe-tout, linéaire) : `decay` 0..0.95, retourne uniquement le signal réverbéré. */
function reverbe(src: Float32Array, decay = 0.84, damp = 0.35, delaisFacteur = 1) {
  const peignes = [1557, 1617, 1491, 1422, 1277, 1356].map((x) => Math.round(((x * SR) / 44100) * delaisFacteur));
  const out = new Float32Array(src.length);
  for (const d of peignes) {
    const mem = new Float32Array(d);
    let lp = 0;
    let k = 0;
    for (let i = 0; i < src.length; i++) {
      const y = mem[k];
      lp = y * (1 - damp) + lp * damp;
      mem[k] = src[i] + lp * decay;
      out[i] += y / peignes.length;
      k = (k + 1) % d;
    }
  }
  for (const d of [225, 556, 441].map((x) => Math.round((x * SR) / 44100))) {
    const mem = new Float32Array(d);
    let k = 0;
    for (let i = 0; i < out.length; i++) {
      const z = mem[k];
      const y = -out[i] + z;
      mem[k] = out[i] + z * 0.5;
      out[i] = y;
      k = (k + 1) % d;
    }
  }
  return out;
}
/** Même signal, 2 passes : pour un traitement non linéaire/variable dans le temps sur une boucle (on garde la 2e passe). */
function periodique(sec: number, gen: (b: Float32Array) => void) {
  const b = buf(sec * 2);
  gen(b);
  return Float32Array.from(b.subarray(Math.round(sec * SR)));
}
const tem = (mesure: number, e: number) => mesure * MESURE + e * HUIT + (e % 2 ? SWING : 0);

// ------------------------------------------------------------------ Batterie
function kick(dur = 0.5, decay = 0.19, f0 = 128, f1 = 49) {
  const b = buf(dur);
  let ph = 0;
  const r = rng(5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (f1 + (f0 - f1) * expo(t, 0.032))) / SR;
    b[i] = sat(Math.sin(ph) * expo(t, decay) * att(t, 0.0012) + (r() * 2 - 1) * expo(t, 0.003) * 0.18, 1.25);
  }
  return fondu(b, 0.0008, 0.03);
}
function rim(seed = 1) {
  const b = buf(0.12);
  const n = bande(0.12, 60 + seed, () => 2100, 1.4, (t) => expo(t, 0.014));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(470, t) * expo(t, 0.014) * 0.55 + sin(1230, t, 0.7) * expo(t, 0.009) * 0.3) * att(t, 0.0004) + n[i] * 0.55;
  }
  return fondu(b, 0.0003, 0.02);
}
function charley(ouvert = false, seed = 1) {
  const d = ouvert ? 0.22 : 0.07;
  const b = aigu(d, 40 + seed, (t) => expo(t, ouvert ? 0.07 : 0.017) * att(t, 0.0008));
  const f = filtreBande(b, 8200, 0.7);
  for (let i = 0; i < b.length; i++) b[i] = f[i] * 0.9 + b[i] * 0.1;
  return fondu(b, 0.0004, 0.012);
}
function tom(f: number, dur = 0.34) {
  const b = buf(dur);
  let ph = 0;
  const r = rng(Math.round(f));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (f * (1 + 0.45 * expo(t, 0.04)))) / SR;
    b[i] = (Math.sin(ph) * expo(t, 0.13) + (r() * 2 - 1) * expo(t, 0.004) * 0.25) * att(t, 0.001);
  }
  return fondu(b, 0.0006, 0.03);
}
function conga(f: number, slap = false) {
  const b = buf(0.28);
  let ph = 0;
  const r = rng(Math.round(f) + (slap ? 7 : 0));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (f * (1 + 0.22 * expo(t, 0.02)))) / SR;
    b[i] = (Math.sin(ph) * expo(t, slap ? 0.05 : 0.09) + Math.sin(2.3 * ph) * 0.18 * expo(t, 0.03) + (r() * 2 - 1) * expo(t, slap ? 0.008 : 0.004) * (slap ? 0.5 : 0.25)) * att(t, 0.0006);
  }
  return fondu(b, 0.0004, 0.03);
}
function clap(vol = 1) {
  const dur = 0.24;
  const b = buf(dur);
  [0, 0.011, 0.022].forEach((t0, k) => {
    const p = bande(dur, 30 + k, () => 1500, 1.1, (t) => (t >= t0 ? expo(t - t0, k === 2 ? 0.07 : 0.012) : 0));
    for (let i = 0; i < b.length; i++) b[i] += p[i] * 0.9 * vol;
  });
  return fondu(b, 0.0005, 0.03);
}
function shaker(seed: number) {
  const b = aigu(0.09, 200 + seed, (t) => Math.min(1, t / 0.012) * expo(t, 0.02));
  const f = filtreBande(b, 6200, 0.8);
  return fondu(f, 0.003, 0.02);
}
function tambourin(seed: number) {
  const b = aigu(0.2, 220 + seed, (t) => expo(t, 0.05) * att(t, 0.001));
  const f = filtreBande(b, 9500, 1.2);
  const r = rng(seed + 9);
  for (let k = 0; k < 5; k++) {
    const fr = 5200 + r() * 5000;
    for (let i = 0; i < f.length; i++) f[i] += sin(fr, i / SR) * expo(i / SR, 0.04) * 0.07;
  }
  return fondu(f, 0.0006, 0.04);
}
function crash(dur = 1.6) {
  const b = aigu(dur, 260, (t) => expo(t, 0.5) * att(t, 0.002));
  const f = filtreBande(b, 7000, 0.6);
  for (let i = 0; i < f.length; i++) f[i] = f[i] * 0.8 + b[i] * 0.1;
  return fondu(f, 0.0008, 0.15);
}

// ------------------------------------------------------------------ Instruments harmoniques
/** Basse ronde : sinus + peu d'harmoniques, légère saturation, notes longues. */
function noteBasse(m: number, dur: number, vol = 1, sourde = false) {
  const f = mf(m);
  const b = buf(dur + 0.16);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f * (1 + 0.03 * expo(t, 0.015))) / SR;
    const rel = t < dur ? 1 : expo(t - dur, 0.045);
    const env = att(t, 0.006) * (0.55 + 0.45 * expo(t, 0.8)) * rel;
    const s = Math.sin(ph) + 0.26 * Math.sin(2 * ph + 0.4) * (0.4 + 0.6 * expo(t, 0.35)) + 0.09 * Math.sin(3 * ph);
    b[i] = sat(s * 0.8, 1.7) * env * vol;
  }
  const c = sourde ? 150 : 420;
  passeBas(b, () => c);
  passeBas(b, () => c * 1.2);
  return b;
}
const saw = (ph: number, nh: number) => {
  let s = 0;
  for (let k = 1; k <= nh; k++) s += Math.sin(k * ph) / k;
  return s * 0.64;
};
const carre = (ph: number, nh: number) => {
  let s = 0;
  for (let k = 1; k <= nh; k += 2) s += Math.sin(k * ph) / k;
  return s * 1.05;
};
/** Skank : accord court de guitare sur le contretemps, avec un peu de grattage. */
function skank(notes: number[], dur = 0.15, vol = 1, graine = 1) {
  const b = buf(dur + 0.12);
  for (const m of notes) {
    const f = mf(m);
    const nh = Math.max(2, Math.min(11, Math.floor(8500 / f)));
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      ph += (TAU * f) / SR;
      const rel = t < dur ? 1 : expo(t - dur, 0.02);
      b[i] += (saw(ph, nh) * 0.55 + carre(ph, nh) * 0.3) * att(t, 0.0018) * expo(t, 0.085) * rel * 0.5;
    }
  }
  passeBas(b, (t) => 780 + 2300 * expo(t, 0.05));
  const g = bande(0.06, 300 + graine, () => 2700, 1.1, (t) => expo(t, 0.011) * 0.24);
  for (let i = 0; i < g.length && i < b.length; i++) b[i] += g[i];
  for (let i = 0; i < b.length; i++) b[i] *= vol;
  return b;
}
/** Orgue « bubble » : tirettes 8' 4' 2⅔' 2' 1⅓', tremolo de Leslie, petit clic de touche. */
function orgue(notes: number[], dur = 0.13, vol = 1, graine = 1) {
  const b = buf(dur + 0.1);
  for (const m of notes) {
    const f = mf(m);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const rel = t < dur ? 1 : expo(t - dur, 0.02);
      const trem = 1 + 0.12 * Math.sin(TAU * 6.2 * t);
      b[i] += (sin(f, t) * 0.8 + sin(2 * f, t) * 0.5 + sin(3 * f, t) * 0.32 + sin(4 * f, t) * 0.2 + sin(6 * f, t) * 0.1) * att(t, 0.004) * rel * trem * 0.2;
    }
  }
  const c = aigu(0.012, 340 + graine, (t) => expo(t, 0.003));
  for (let i = 0; i < c.length && i < b.length; i++) b[i] += c[i] * 0.06;
  passeBas(b, () => 3400);
  for (let i = 0; i < b.length; i++) b[i] *= vol;
  return b;
}
/** Mélodica (le thème du chien) : scie + carré, vibrato retardé, souffle. */
function lead(m: number, dur: number, vol = 1, graine = 1) {
  const f = mf(m);
  const nh = Math.max(2, Math.min(9, Math.floor(7000 / f)));
  const b = buf(dur + 0.1);
  const r = rng(400 + graine);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const vib = 1 + 0.011 * Math.sin(TAU * 5.6 * t) * Math.min(1, Math.max(0, (t - 0.1) / 0.15));
    ph += (TAU * f * vib) / SR;
    const rel = t < dur ? 1 : expo(t - dur, 0.03);
    const e = att(t, 0.012) * (0.8 + 0.2 * expo(t, 0.15)) * rel;
    b[i] = ((saw(ph, nh) * 0.45 + carre(ph, nh) * 0.45 + Math.sin(ph) * 0.3) + (r() * 2 - 1) * 0.04) * e * vol * 0.55;
  }
  passeBas(b, () => 3000);
  return b;
}
/** Cuivres : trois scies désaccordées, filtre qui s'ouvre sur l'attaque. */
function cuivre(notes: number[], dur: number, vol = 1) {
  const b = buf(dur + 0.1);
  for (const m of notes) {
    const f = mf(m);
    const nh = Math.max(2, Math.min(9, Math.floor(6500 / f)));
    for (const dt of [-0.0035, 0, 0.0035]) {
      let ph = dt * 40;
      for (let i = 0; i < b.length; i++) {
        const t = i / SR;
        ph += (TAU * f * (1 + dt)) / SR;
        const rel = t < dur ? 1 : expo(t - dur, 0.03);
        b[i] += saw(ph, nh) * att(t, 0.016) * (0.72 + 0.28 * expo(t, 0.12)) * rel * 0.17;
      }
    }
  }
  passeBas(b, (t) => 750 + 2700 * (1 - expo(t, 0.06)) * expo(t, 0.9));
  for (let i = 0; i < b.length; i++) b[i] *= vol;
  return b;
}
/** Carillon FM (cloche) pour la version mystérieuse. */
function cloche(f: number, dur = 2.4, vol = 1) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const mod = Math.sin(TAU * f * 3.5 * t) * 2.2 * expo(t, 0.3);
    b[i] = Math.sin(TAU * f * t + mod) * att(t, 0.002) * expo(t, dur * 0.28) * vol;
  }
  return b;
}

// ------------------------------------------------------------------ La musique : 4 mesures (12,8 s)
type Note = [e: number, len: number, midi: number];
// Basse : A1 C2 E2 D2 | D2 F2 A2 G2 | G1 B1 D2 B1 | C2 E2 G2 E2 B1 — le motif (en croches : début, durée, note)
const BASSE: Note[][] = [
  [[0, 3, 33], [3, 1, 36], [4, 2, 40], [6, 2, 38]],
  [[0, 3, 38], [3, 1, 41], [4, 2, 45], [6, 2, 43]],
  [[0, 3, 31], [3, 1, 35], [4, 2, 38], [6, 2, 35]],
  [[0, 3, 36], [3, 1, 40], [4, 2, 43], [6, 1, 40], [7, 1, 35]],
];
const SKANK: number[][] = [[64, 69, 72], [65, 69, 74], [62, 67, 71], [64, 67, 72]];
const ORGUE: number[][] = [[60, 64, 69], [62, 65, 69], [59, 62, 67], [60, 64, 67]];
const CUIVRES: number[][] = [[69, 72, 76], [69, 74, 77], [71, 74, 79], [72, 76, 79]];
// Thème du chien : arpège de l'accord qui monte, puis note tenue (tous les accords ont le même rythme : on peut entrer à n'importe quelle mesure)
const THEME: number[][] = [[76, 72, 76, 81], [77, 74, 77, 81], [74, 71, 74, 79], [76, 72, 76, 84]];

function stemBasse(sourde: boolean) {
  const b = buf(BOUCLE + 0.6);
  BASSE.forEach((notes, m) => notes.forEach(([e, l, n]) => ajouter(b, noteBasse(n, l * HUIT - 0.03, 1, sourde), tem(m, e), 1)));
  return boucler(b);
}
function stemBatterie(sourde: boolean) {
  const b = buf(BOUCLE + 0.6);
  for (let m = 0; m < 4; m++) {
    // one drop : rien sur le temps 1, grosse caisse + rim ensemble sur le temps 3
    ajouter(b, kick(), m * MESURE + 2 * BATTEMENT, 1);
    ajouter(b, rim(m), m * MESURE + 2 * BATTEMENT, sourde ? 0.5 : 0.65);
    if (!sourde) {
      for (let e = 0; e < 8; e++) {
        const ouvert = e === 7 && m % 2 === 1;
        ajouter(b, charley(ouvert, m * 8 + e), tem(m, e), (e % 2 ? 0.3 : 0.17) * (ouvert ? 0.75 : 1));
      }
    }
  }
  if (sourde) passeBas(b, () => 420);
  return boucler(b);
}
/** Skank : contretemps (« et » de chaque temps). `dub` : uniquement les échos (pour la couleur dub). */
function stemSkank(mode: "clair" | "sourd" | "dub"): [Float32Array, Float32Array] {
  const L = buf(BOUCLE + 4.2);
  const R = buf(BOUCLE + 4.2);
  for (let m = 0; m < 4; m++) {
    for (let k = 0; k < 4; k++) {
      const t = tem(m, 2 * k + 1);
      const s = skank(SKANK[m], 0.15, 1, m * 4 + k);
      ajouter(L, s, t, 0.8);
      ajouter(R, s, t, 0.55);
    }
  }
  if (mode === "clair") return [boucler(L), boucler(R)];
  const sortieL = echo(L, 3 * HUIT, 0.5, 1700, mode === "dub", 5);
  const sortieR = echo(R, 3 * HUIT + 0.012, 0.5, 1700, mode === "dub", 5);
  if (mode === "sourd") {
    for (const x of [sortieL, sortieR]) {
      passeBas(x, () => 650);
      passeBas(x, () => 800);
    }
    const rl = reverbe(sortieL, 0.8, 0.5);
    const rr = reverbe(sortieR, 0.8, 0.5, 1.07);
    for (let i = 0; i < sortieL.length; i++) {
      sortieL[i] = sortieL[i] * 0.8 + rl[i] * 1.4;
      sortieR[i] = sortieR[i] * 0.8 + rr[i] * 1.4;
    }
  }
  return [boucler(sortieL), boucler(sortieR)];
}
function stemOrgue(): [Float32Array, Float32Array] {
  // bubble : petites paires d'accords en 16es autour des contretemps (le « and » et le « a » du temps 2 et du temps 4, puis les temps 1 et 3 plus légers)
  const L = buf(BOUCLE + 0.6);
  const R = buf(BOUCLE + 0.6);
  const motif: Array<[number, number]> = [[1, 1], [2, 0.7], [3, 1], [5, 0.9], [6, 0.7], [7, 1]]; // [croche, gain] ; plus un demi-pas derrière
  for (let m = 0; m < 4; m++) {
    for (const [e, g] of motif) {
      const t = tem(m, e) + (e % 2 ? 0 : 0.014);
      const o = orgue(ORGUE[m], 0.14, g, m * 8 + e);
      ajouter(L, o, t, 0.55);
      ajouter(R, o, t + 0.006, 0.7);
    }
  }
  return [boucler(L), boucler(R)];
}
function stemTheme(): [Float32Array, Float32Array] {
  const L = buf(BOUCLE + 2.2);
  const R = buf(BOUCLE + 2.2);
  for (let m = 0; m < 4; m++) {
    const [a, b2, c, d] = THEME[m];
    const notes: Array<[number, number, number]> = [[0, 0.34, a], [2, 0.34, b2], [3, 0.34, c], [4, 1.42, d]];
    for (const [e, dur, n] of notes) {
      const x = lead(n, dur, 1, m * 4 + e);
      ajouter(L, x, tem(m, e), 0.8);
      ajouter(R, x, tem(m, e) + 0.004, 0.8);
    }
  }
  const el = echo(L, 3 * HUIT, 0.38, 2600, false, 3);
  const er = echo(R, 3 * HUIT + 0.01, 0.38, 2600, false, 3);
  return [boucler(el), boucler(er)];
}
function stemCuivres(): Float32Array {
  const b = buf(BOUCLE + 1);
  for (let m = 0; m < 4; m++) {
    ajouter(b, cuivre(CUIVRES[m], 0.5, 1), tem(m, 0), 1);
    ajouter(b, cuivre(CUIVRES[m], 0.2, 0.85), tem(m, 3), 0.85);
    ajouter(b, cuivre(CUIVRES[m], 0.22, 0.9), tem(m, 6), 0.9);
  }
  return boucler(b);
}
function stemPerc(): [Float32Array, Float32Array] {
  const L = buf(BOUCLE + 2.5);
  const R = buf(BOUCLE + 2.5);
  const ajt = (s: Float32Array, t: number, gL: number, gR: number) => {
    ajouter(L, s, t, gL);
    ajouter(R, s, t, gR);
  };
  for (let m = 0; m < 4; m++) {
    const t0 = m * MESURE;
    // shaker en doubles croches
    for (let k = 0; k < 16; k++) ajt(shaker(m * 16 + k), t0 + k * (HUIT / 2) + (k % 4 === 2 ? SWING : 0), [0.34, 0.15, 0.25, 0.15][k % 4], [0.2, 0.1, 0.18, 0.1][k % 4] * 1.4);
    // tambourin sur les temps 2 et 4
    for (const b of [1, 3]) ajt(tambourin(m * 2 + b), t0 + b * BATTEMENT, 0.18, 0.3);
    // claps avec le rim du temps 3
    ajt(clap(), t0 + 2 * BATTEMENT, 0.34, 0.34);
    // congas
    const cg: Array<[number, number, boolean]> = [[3, 175, false], [4, 280, true], [6, 175, false], [7, 280, false]];
    for (const [e, f, sl] of cg) ajt(conga(f, sl), tem(m, e), 0.3, 0.2);
  }
  // roulement de toms à la fin de la 4e mesure + cymbale au début de la boucle
  [[12, 215], [13, 185], [14, 150], [15, 120]].forEach(([k, f]) => ajt(tom(f), 3 * MESURE + 3 * BATTEMENT + (k - 12) * (HUIT / 2), 0.5, 0.5));
  ajt(crash(), 0, 0.28, 0.28);
  return [boucler(L), boucler(R)];
}
function stemMystereBasse(): Float32Array {
  const b = buf(BOUCLE + 1.5);
  // A1 tenu deux mesures, D2, E2 : sous-grave qui respire ; battement de cœur sourd sur le temps 3 de chaque mesure
  [[0, 6.2, 33], [6.4, 3.0, 33], [9.6, 3.1, 38], [12.0, 0.9, 40]].forEach(([t, d, n]) => {
    const x = noteBasse(n, d, 1, true);
    for (let i = 0; i < x.length; i++) x[i] *= att(i / SR, 0.18);
    ajouter(b, x, t, 1);
  });
  for (let m = 0; m < 4; m++) {
    const k = kick(0.5, 0.22, 85, 42);
    passeBas(k, () => 130);
    ajouter(b, k, m * MESURE + 2 * BATTEMENT, 0.8);
  }
  return boucler(b);
}
function stemMystererPad(): [Float32Array, Float32Array] {
  const lisse = (m: number, dt: number) => Math.round(mf(m) * (1 + dt) * BOUCLE) / BOUCLE; // cycles entiers : boucle parfaite
  const construire = (decal: number, graine: number) => {
    const out = buf(BOUCLE);
    const voix: Array<[number, number]> = [[45, 0.55], [52, 0.5], [59, 0.38], [57, 0.4], [64, 0.2]];
    const filtre = periodique(BOUCLE, (b2) => {
      voix.forEach(([m, v], q) => {
        for (const dt of [-0.0045, 0.0045]) {
          const f = lisse(m, dt + decal);
          const ph0 = q * 1.3 + dt * 90 + graine;
          for (let i = 0; i < b2.length; i++) {
            const t = i / SR;
            b2[i] += saw(TAU * f * t + ph0, 6) * v * 0.11;
          }
        }
      });
      // balayage de filtre lent (période 6,4 s) et respiration (12,8 s)
      let y = 0;
      for (let i = 0; i < b2.length; i++) {
        const t = i / SR;
        const c = 520 + 380 * Math.sin((TAU * t) / 6.4 - 1.1 + graine);
        y += (1 - Math.exp((-TAU * c) / SR)) * (b2[i] - y);
        b2[i] = y * (0.82 + 0.18 * Math.sin((TAU * t) / BOUCLE + graine));
      }
    });
    for (let i = 0; i < out.length; i++) out[i] = filtre[i];
    return out;
  };
  const L = construire(0, 0);
  const R = construire(0.0011, 1.7);
  // carillons très rares, noyés de réverbération
  const cl = buf(BOUCLE + 4);
  [[3.9, 81], [6.4, 88], [10.6, 83]].forEach(([t, m]) => ajouter(cl, cloche(mf(m), 2.6, 1), t, 1));
  const rl = reverbe(cl, 0.88, 0.35);
  const rr = reverbe(cl, 0.88, 0.4, 1.09);
  const fl = boucler(rl);
  const fr = boucler(rr);
  for (let i = 0; i < L.length; i++) {
    L[i] += fl[i] * 0.55;
    R[i] += fr[i] * 0.55;
  }
  return [L, R];
}

// ------------------------------------------------------------------ Bruitages
function introBoom() {
  const L = 1.0;
  const b = buf(L);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (36 + 40 * expo(t, 0.09))) / SR;
    b[i] = Math.sin(ph) * expo(t, 0.32) * att(t, 0.002);
  }
  ajouter(b, bruit(0.5, 11, () => 260, (t) => expo(t, 0.09) * 0.55), 0, 1);
  return fondu(b, 0.0008, 0.12);
}
function plink(m: number) {
  const f = mf(m);
  const L = 1.4;
  const b = buf(L);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.35 * sin(f * 5.4, t, 1) * expo(t, 0.05) + 0.12 * sin(f * 2.76, t) * expo(t, 0.12)) * att(t, 0.002) * expo(t, 0.32);
  }
  return fondu(b, 0.0008, 0.15);
}
/** Foule qui se déhanche : un pas par temps, frottements en contretemps, murmure ; `sourd` : derrière des murs, plus dense. */
function fouleDanse(dur: number, sourd: boolean, seed: number) {
  const b = buf(dur);
  const r = rng(seed);
  const nb = Math.floor(dur / BATTEMENT);
  for (let k = 0; k < nb; k++) {
    const t0 = k * BATTEMENT;
    const n = sourd ? 9 : 4;
    for (let j = 0; j < n; j++) ajouter(b, bande(0.14, seed * 100 + k * 13 + j, () => 260 + r() * 520, 1.5, (t) => expo(t, 0.03) * att(t, 0.001)), t0 + (r() - 0.5) * 0.045, 0.2 + 0.2 * r());
    for (let j = 0; j < n; j++) ajouter(b, bande(0.12, seed * 100 + k * 17 + j + 5, () => 800 + r() * 900, 1.4, (t) => expo(t, 0.035) * att(t, 0.003)), t0 + HUIT + (r() - 0.5) * 0.05, 0.1 + 0.12 * r());
  }
  const m = bruit(dur, seed + 3, () => (sourd ? 500 : 900), () => (sourd ? 0.1 : 0.06));
  for (let i = 0; i < b.length; i++) b[i] += m[i];
  if (sourd) {
    passeBas(b, () => 780);
    passeBas(b, () => 900);
  }
  return fondu(b, 0.5, 0.9);
}
function enceinteOn() {
  const L = 2.4;
  const b = buf(L);
  const r = rng(3);
  // clac du bouton + thump
  ajouter(b, aigu(0.02, 7, (t) => expo(t, 0.004)), 0.04, 0.8);
  for (let i = 0; i < Math.round(0.3 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.04 * SR) + i] += sin(90 - 30 * t, t) * expo(t, 0.07) * 0.9;
  }
  // ronflement électrique qui monte + sifflement
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 0.35;
    if (t < 0) continue;
    const u = Math.min(1, t / 1.6);
    const e = u * u * (t > 1.95 ? Math.max(0, (2.05 - t) / 0.1) : 1);
    b[i] += (sin(50, t) * 0.35 + sin(100, t, 1) * 0.3 + sin(150, t, 2) * 0.2 + sin(300 + 700 * u * u, t) * 0.07) * e;
    if (r() < 0.0006 * u) b[i] += (r() * 2 - 1) * 0.6;
  }
  return fondu(b, 0.001, 0.02);
}
function monteeFlash() {
  const L = 1.4;
  const b = bande(L, 71, (t) => 260 * Math.pow(26, t / L), 1.4, (t) => (t / L) ** 1.7 * 0.8);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const u = i / SR / L;
    ph += (TAU * (200 * Math.pow(9, u))) / SR;
    b[i] += Math.sin(ph) * 0.3 * u * u + Math.sin(ph * 1.5) * 0.12 * u * u * u;
  }
  return fondu(b, 0.03, 0.006);
}
function flash() {
  const L = 2.0;
  const b = buf(L);
  ajouter(b, aigu(0.5, 8, (t) => expo(t, 0.09) * att(t, 0.0003)), 0, 0.9);
  ajouter(b, bande(0.8, 9, (t) => 9000 * Math.pow(0.05, t / 0.6), 0.9, (t) => expo(t, 0.22)), 0, 1.1);
  [1046.5, 1568, 2093, 3136, 4186].forEach((f, k) => {
    for (let i = 0; i < Math.round(1.6 * SR); i++) {
      const t = i / SR - k * 0.02;
      if (t < 0) continue;
      b[i] += (sin(f, t) + 0.3 * sin(f * 2.76, t, 1) * expo(t, 0.2)) * expo(t, 0.55) * att(t, 0.003) * 0.17;
    }
  });
  for (let i = 0; i < Math.round(0.9 * SR); i++) {
    const t = i / SR;
    b[i] += sin(46 + 20 * expo(t, 0.05), t) * expo(t, 0.3) * 0.9;
  }
  return fondu(b, 0.0004, 0.2);
}
function boing() {
  const L = 0.8;
  const b = buf(L);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (200 + 560 * expo(t, 0.07) + 90 * Math.sin(TAU * 11 * t) * expo(t, 0.2))) / SR;
    b[i] = (Math.sin(ph) + 0.4 * Math.sin(2 * ph + 1) * expo(t, 0.15)) * att(t, 0.002) * expo(t, 0.22);
  }
  return fondu(passeBas(b, () => 3800), 0.001, 0.08);
}
function chuteBasse() {
  const L = 0.9;
  const b = buf(L);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (38 + 100 * expo(t, 0.09))) / SR;
    b[i] = sat(Math.sin(ph), 1.5) * expo(t, 0.3) * att(t, 0.002);
  }
  ajouter(b, aigu(0.03, 12, (t) => expo(t, 0.006)), 0, 0.3);
  return fondu(b, 0.0005, 0.1);
}
function aspirateur() {
  const L = 3.2;
  const b = buf(L);
  let ph = 0;
  const bruitMoteur = bande(L, 41, (t) => 520 + 180 * Math.sin(TAU * 2.5 * t), 0.9, () => 0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (112 + 6 * Math.sin(TAU * 2.5 * t))) / SR;
    const pulse = 0.72 + 0.28 * Math.sin(TAU * 2.5 * t - 1.2); // 2,5 Hz = croches du morceau
    b[i] = (saw(ph, 10) * 0.55 + bruitMoteur[i] * 0.5 + Math.sin(2 * ph) * 0.2) * pulse;
  }
  passeBas(b, () => 2400);
  return fondu(b, 0.12, 0.3);
}
function tuyau() {
  const L = 0.5;
  const b = bande(L, 51, (t) => 500 + 1700 * Math.sin((Math.PI * t) / L), 1.2, (t) => Math.sin((Math.PI * t) / L) ** 1.4 * 0.8);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (140 + 260 * Math.sin((Math.PI * t) / L))) / SR;
    b[i] += Math.sin(ph) * Math.sin((Math.PI * t) / L) * 0.25;
  }
  return fondu(b, 0.01, 0.06);
}
function pluie(dur: number, graine: number) {
  const b = buf(dur);
  const r = rng(graine);
  // lit de pluie : bruit rose-ish passe-haut
  const n1 = bruit(dur, graine + 1, () => 7500, () => 1);
  passeHaut(n1, 1400);
  const n2 = bruit(dur, graine + 2, () => 380, () => 0.5);
  for (let i = 0; i < b.length; i++) b[i] = n1[i] * 0.5 + n2[i] * 0.45;
  // gouttes sur le sol
  const nbG = Math.round(dur * 70);
  for (let k = 0; k < nbG; k++) ajouter(b, bande(0.04, graine * 31 + k, () => 2500 + r() * 4000, 2, (t) => expo(t, 0.006 + 0.008 * r()) * att(t, 0.0004)), r() * dur, 0.1 + 0.3 * r());
  // gouttières plus graves
  for (let k = 0; k < Math.round(dur * 2); k++) ajouter(b, bande(0.1, graine * 53 + k, () => 700 + r() * 500, 3, (t) => expo(t, 0.02) * att(t, 0.001)), r() * dur, 0.35);
  const e = Math.min(1.1, dur * 0.2);
  return fondu(b, e, Math.min(1.9, dur * 0.3));
}
function goutte(f: number) {
  const L = 0.5;
  const b = buf(L);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(f * (1 + 0.8 * expo(t, 0.018)), t) * expo(t, 0.05) * att(t, 0.0008);
  }
  return fondu(passeBas(b, () => 4000), 0.001, 0.1);
}
function tonnerre() {
  const L = 3.8;
  const b = bruit(L, 61, () => 95, (t) => att(t, 0.5) * expo(t, 1.1) * 0.9);
  const r = rng(62);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(38, t) * 0.5 + sin(55, t, 1) * 0.3 + sin(71, t, 2) * 0.2 * (0.6 + 0.4 * Math.sin(TAU * 1.7 * t))) * att(t, 0.6) * expo(t, 1.3) * 0.7;
    if (t < 0.9 && r() < 0.0004) b[i] += (r() * 2 - 1) * 0.3;
  }
  return fondu(b, 0.2, 0.9);
}
function telTap() {
  const b = buf(0.16);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(1650, t) * 0.5 + sin(3300, t) * 0.2) * expo(t, 0.008) * att(t, 0.0004);
  }
  ajouter(b, aigu(0.01, 21, (t) => expo(t, 0.003)), 0, 0.25);
  return fondu(b, 0.0003, 0.03);
}
function telBip() {
  const b = buf(0.42);
  [[880, 0], [1318.5, 0.11]].forEach(([f, t0]) => {
    for (let i = 0; i < b.length; i++) {
      const t = i / SR - t0;
      if (t < 0) continue;
      b[i] += (sin(f, t) + 0.25 * sin(f * 2, t)) * att(t, 0.004) * expo(t, 0.11) * 0.55;
    }
  });
  return fondu(passeBas(b, () => 5000), 0.001, 0.08);
}
function laisse() {
  const L = 1.0;
  const b = buf(L);
  const r = rng(77);
  let t = 0;
  for (let k = 0; k < 11; k++) {
    ajouter(b, bande(0.05, 80 + k, () => 3200 + r() * 3200, 2.5, (u) => expo(u, 0.009 + 0.008 * r()) * att(u, 0.0004)), t, 0.4 + 0.5 * r());
    for (let i = 0; i < Math.round(0.08 * SR); i++) {
      const u = i / SR;
      const idx = Math.round(t * SR) + i;
      if (idx < b.length) b[idx] += sin(4300 + 700 * r(), u) * expo(u, 0.02) * 0.06;
    }
    t += 0.035 + 0.06 * r() + k * 0.012;
  }
  return fondu(b, 0.001, 0.2);
}
function neon() {
  const L = 4.6;
  const b = buf(L);
  const r = rng(91);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const flick = 0.82 + 0.18 * Math.sin(TAU * 0.9 * t + 1) * Math.sin(TAU * 3.1 * t);
    b[i] = (sin(100, t) * 0.5 + sin(200, t, 0.5) * 0.28 + sin(300, t, 1) * 0.16 + sin(7100, t) * 0.015 * (1 + Math.sin(TAU * 100 * t))) * flick;
    if (r() < 0.00022) for (let j = 0; j < 90 && i + j < b.length; j++) b[i + j] += (r() * 2 - 1) * 0.5 * expo(j / SR, 0.0012);
  }
  return fondu(b, 0.5, 0.7);
}
function porteGrince() {
  const L = 2.4;
  const b = buf(L);
  const r = rng(95);
  let ph = 0;
  let g = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    g += (r() - 0.5) * 0.0025;
    const f = 520 + 130 * Math.sin(TAU * 1.1 * t) + 340 * Math.sin((Math.PI * t) / L) ** 2 + 700 * g;
    ph += (TAU * Math.max(240, f)) / SR;
    const stick = 0.55 + 0.45 * Math.max(0, Math.sin(TAU * 16 * t + 0.6 * Math.sin(TAU * 2.3 * t)));
    b[i] = saw(ph, 14) * stick * Math.sin((Math.PI * t) / L) ** 0.7;
  }
  const f1 = filtreBande(b, 1150, 3.5);
  const f2 = filtreBande(b, 2300, 5);
  for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.8 + f2[i] * 0.45;
  return fondu(b, 0.05, 0.25);
}
function porteClac() {
  const L = 0.7;
  const b = buf(L);
  ajouter(b, bande(0.1, 96, () => 900, 2.5, (t) => expo(t, 0.012)), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(170, t) * expo(t, 0.09) + sin(1180, t, 1) * 0.25 * expo(t, 0.05) + sin(2650, t) * 0.12 * expo(t, 0.03)) * att(t, 0.0005);
  }
  return fondu(b, 0.0004, 0.15);
}
function pas(graine: number) {
  const b = buf(0.34);
  const n = bande(0.34, 100 + graine, () => 420, 1.3, (t) => expo(t, 0.05) * att(t, 0.002));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = n[i] * 0.8 + sin(105, t) * expo(t, 0.06) * 0.6 * att(t, 0.003);
  }
  return fondu(b, 0.0008, 0.06);
}
function strobe(dur: number, graine: number) {
  const b = buf(dur);
  const r = rng(graine);
  const pas16 = HUIT / 2;
  const n = Math.floor(dur / pas16);
  for (let k = 0; k < n; k++) {
    const u = k / n;
    if (r() > 0.45 + 0.4 * u) continue; // de plus en plus dense
    ajouter(b, aigu(0.012, 110 + k, (t) => expo(t, 0.0025)), k * pas16, 0.35 + 0.35 * r());
    ajouter(b, bande(0.03, 120 + k, () => 4200, 4, (t) => expo(t, 0.007)), k * pas16, 0.3);
  }
  return fondu(b, 0.2, 0.3);
}
function scratch() {
  const L = 0.55;
  const b = buf(L);
  const r = rng(131);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const v = Math.sin(TAU * 5.2 * t + 0.4) + 0.5 * Math.sin(TAU * 11 * t); // sens/vitesse du disque
    const f = 210 + 520 * Math.abs(v);
    ph += (TAU * f) / SR;
    const gate = Math.abs(v) > 0.12 ? 1 : 0;
    b[i] = (saw(ph, 12) * 0.5 + (r() * 2 - 1) * 0.35) * gate * Math.min(1, Math.abs(v) * 1.3) * Math.sin((Math.PI * t) / L) ** 0.5;
  }
  const f1 = filtreBande(b, 1400, 1.8);
  for (let i = 0; i < b.length; i++) b[i] = f1[i] * 0.8 + b[i] * 0.2;
  return fondu(b, 0.003, 0.05);
}
function vinyleFrein() {
  const L = 1.4;
  const b = buf(L);
  const T = 0.95;
  const phs = [0, 0, 0, 0];
  const base = [110, 164.8, 220, 261.6];
  const r = rng(133);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const v = t < T ? Math.pow(1 - t / T, 2.2) : 0; // vitesse du plateau
    let s = 0;
    for (let q = 0; q < 4; q++) {
      phs[q] += (TAU * base[q] * v) / SR;
      s += saw(phs[q], 6) * (q === 0 ? 0.6 : 0.35);
    }
    y += (1 - Math.exp((-TAU * (2800 * v + 300)) / SR)) * ((r() * 2 - 1) * 0.5 - y);
    b[i] = (s * 0.22 + y * 0.25) * (v > 0 ? 1 : 0) * Math.min(1, v * 5) * att(t, 0.003);
  }
  ajouter(b, bande(0.2, 134, () => 160, 1.5, (t) => expo(t, 0.04)), T - 0.02, 0.8); // le « tunk » d'arrêt
  return fondu(b, 0.002, 0.12);
}
function retourBoom() {
  const L = 2.8;
  const b = buf(L);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (34 + 62 * expo(t, 0.06))) / SR;
    b[i] = sat(Math.sin(ph), 1.4) * expo(t, 0.55) * att(t, 0.0015);
  }
  ajouter(b, kick(0.5, 0.2, 140, 52), 0, 0.8);
  ajouter(b, crash(2.4), 0.02, 0.6);
  ajouter(b, bruit(0.8, 141, () => 380, (t) => expo(t, 0.2)), 0, 0.5);
  return fondu(b, 0.0005, 0.25);
}
function patte(graine: number) {
  const b = buf(0.14);
  const n = bande(0.14, 150 + graine, () => 760 + 250 * (graine % 3), 1.6, (t) => expo(t, 0.012) * att(t, 0.0008));
  const c = bande(0.02, 160 + graine, () => 4600, 2.5, (t) => expo(t, 0.004));
  for (let i = 0; i < b.length; i++) b[i] = n[i] * 0.9 + (i < c.length ? c[i] * 0.35 : 0) + sin(190, i / SR) * expo(i / SR, 0.015) * 0.2;
  return fondu(b, 0.0006, 0.03);
}
function pattesCourse() {
  const L = 1.6;
  const b = buf(L);
  const r = rng(170);
  let t = 0;
  let k = 0;
  while (t < L - 0.2) {
    ajouter(b, patte(k), t, 0.55 + 0.45 * r());
    // galop : paires de pas rapprochées
    t += k % 2 ? 0.17 + 0.03 * r() : 0.09 + 0.02 * r();
    k++;
  }
  return fondu(b, 0.005, 0.15);
}
function halete() {
  const L = 1.5;
  const b = buf(L);
  for (let k = 0; k < 5; k++) {
    const t0 = 0.05 + k * 0.27;
    ajouter(b, bande(0.24, 180 + k, (t) => 2200 + 900 * Math.sin((Math.PI * t) / 0.24), 0.9, (t) => Math.sin((Math.PI * Math.min(t, 0.24)) / 0.24) ** 1.3 * 0.7), t0, 1);
  }
  return fondu(b, 0.02, 0.2);
}
function jappement() {
  const L = 0.75;
  const b = buf(L);
  [0, 0.27].forEach((t0, q) => {
    const d = 0.1;
    const v = buf(d + 0.05);
    let ph = 0;
    const r = rng(190 + q);
    for (let i = 0; i < v.length; i++) {
      const t = i / SR;
      ph += (TAU * (680 - 260 * (t / d) ** 0.8 + 18 * Math.sin(TAU * 40 * t))) / SR;
      v[i] = (saw(ph, 14) + (r() * 2 - 1) * 0.35) * Math.sin((Math.PI * Math.min(t, d)) / d) ** 0.8 * att(t, 0.004);
    }
    const a = filtreBande(v, 900, 3);
    const c = filtreBande(v, 2100, 4);
    for (let i = 0; i < v.length; i++) v[i] = a[i] + c[i] * 0.6;
    ajouter(b, v, t0, 0.9 - 0.25 * q);
  });
  return fondu(b, 0.002, 0.1);
}
function queueBat(graine: number) {
  const b = buf(0.22);
  const n = bande(0.22, 210 + graine, (t) => 900 + 1400 * t / 0.1, 1.1, (t) => Math.sin((Math.PI * Math.min(0.1, t)) / 0.1) ** 1.2 * expo(t, 0.05));
  for (let i = 0; i < b.length; i++) b[i] = n[i] * 0.8 + sin(110, i / SR) * expo(i / SR, 0.03) * 0.3;
  return fondu(b, 0.003, 0.06);
}
function confettis() {
  const L = 2.8;
  const b = buf(L);
  const r = rng(231);
  ajouter(b, bande(0.55, 232, (t) => 400 * Math.pow(18, t / 0.45), 1.2, (t) => (t / 0.45) ** 1.4 * expo(Math.max(0, t - 0.4), 0.05)), 0, 0.9);
  ajouter(b, aigu(0.4, 233, (t) => expo(t, 0.07) * att(t, 0.0004)), 0.4, 0.7);
  for (let k = 0; k < 36; k++) ajouter(b, bande(0.05, 240 + k, () => 1800 + r() * 4500, 2.2, (t) => expo(t, 0.008) * att(t, 0.0004)), 0.42 + Math.pow(r(), 1.6) * 1.4, 0.2 + 0.4 * r());
  for (let k = 0; k < 70; k++) {
    const f = 2400 + r() * 6500;
    const t0 = 0.4 + r() * 1.7;
    const g = buf(0.5);
    for (let i = 0; i < g.length; i++) g[i] = sin(f, i / SR) * expo(i / SR, 0.05 + 0.1 * r()) * att(i / SR, 0.001);
    ajouter(b, g, t0, 0.07 * (1 - (t0 - 0.4) / 2.2));
  }
  for (let i = 0; i < Math.round(0.6 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.4 * SR) + i] += sin(58, t) * expo(t, 0.16) * att(t, 0.002) * 0.8;
  }
  return fondu(b, 0.003, 0.4);
}
function claquement() {
  const L = 0.8;
  const b = buf(L);
  ajouter(b, aigu(0.02, 251, (t) => expo(t, 0.004)), 0, 1);
  ajouter(b, bande(0.1, 252, () => 2400, 2, (t) => expo(t, 0.015)), 0.002, 0.8);
  for (let i = 0; i < Math.round(0.4 * SR); i++) {
    const t = i / SR;
    b[i] += sin(150 - 60 * t, t) * expo(t, 0.09) * 0.85;
  }
  return fondu(b, 0.0003, 0.2);
}
/** Queue de salle : le son d'un arrêt net dans un grand espace (impulsion grave + souffle réverbérés), très court. */
function queueSalle() {
  const L = 2.6;
  const src = buf(L);
  ajouter(src, bruit(0.06, 261, () => 900, (t) => expo(t, 0.02)), 0, 1);
  for (let i = 0; i < Math.round(0.2 * SR); i++) src[i] += sin(55, i / SR) * expo(i / SR, 0.05) * 0.8;
  const r = reverbe(src, 0.86, 0.45);
  return fondu(passeBas(r, () => 2600), 0.002, 0.8);
}
function nappeFin(dur: number) {
  const b = buf(dur);
  const notes = [48, 55, 64, 71, 74]; // do – sol – mi – si – ré : do majeur 9, très doux
  notes.forEach((m, q) => {
    for (const dt of [-0.002, 0.002]) {
      const f = mf(m) * (1 + dt);
      for (let i = 0; i < b.length; i++) {
        const t = i / SR;
        b[i] += (Math.sin(TAU * f * t + q) + 0.2 * Math.sin(TAU * 2 * f * t)) * 0.07 * (1 - q * 0.1);
      }
    }
  });
  for (let i = 0; i < b.length; i++) {
    const u = i / b.length;
    b[i] *= Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 1.4 * (0.9 + 0.1 * Math.sin(TAU * 0.35 * (i / SR)));
  }
  return passeBas(b, () => 2200);
}

// ------------------------------------------------------------------ Génération
function ecrireWav(file: string, gauche: Float32Array, droite?: Float32Array) {
  const n = gauche.length;
  const ch = droite ? 2 : 1;
  const data = Buffer.alloc(n * 2 * ch);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, gauche[i])) * 32767), i * 2 * ch);
    if (droite) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, droite[i])) * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2 * ch, 28);
  h.writeUInt16LE(2 * ch, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

export function genererReggae(dir: string) {
  const verifie = (n: string, b: Float32Array) => {
    for (let i = 0; i < b.length; i++) if (!Number.isFinite(b[i])) throw new Error(`Son « ${n} » : valeur non finie à l'échantillon ${i}`);
  };
  const sfx = (n: string, b: Float32Array, peak: number) => {
    verifie(n, b);
    ecrireWav(path.join(dir, `${n}.wav`), norm(b, peak));
  };

  // --- stems : une seule échelle commune (K) pour garder les équilibres relatifs ; le groupe « de base » (basse + batterie + skank + orgue) crête à 0,5
  type Stem = { nom: string; L: Float32Array; R?: Float32Array; rel: number };
  const stems: Stem[] = [];
  const mono = (nom: string, b: Float32Array, rel = 1) => stems.push({ nom, L: b, rel });
  const stereo = (nom: string, [l, r]: [Float32Array, Float32Array], rel = 1) => stems.push({ nom, L: l, R: r, rel });
  mono("basse", stemBasse(false), 1);
  mono("basse-sourde", stemBasse(true), 1.8);
  mono("batterie", stemBatterie(false), 1);
  mono("batterie-sourde", stemBatterie(true), 2.5);
  stereo("skank", stemSkank("clair"), 6);
  stereo("skank-sourd", stemSkank("sourd"), 3.5);
  stereo("dub", stemSkank("dub"), 6);
  stereo("orgue", stemOrgue(), 6);
  stereo("theme", stemTheme(), 2.3);
  mono("cuivres", stemCuivres(), 3.5);
  stereo("perc", stemPerc(), 2);
  stereo("mystere-pad", stemMystererPad(), 3);
  mono("mystere-basse", stemMystereBasse(), 2.4);
  const ref = stems.filter((s) => ["basse", "batterie", "skank", "orgue"].includes(s.nom));
  const somme = new Float32Array(Math.round(BOUCLE * SR));
  for (const s of ref) for (let i = 0; i < somme.length; i++) somme[i] += ((s.L[i] + (s.R ? s.R[i] : s.L[i])) / 2) * s.rel;
  const K = 0.5 / pic(somme);
  for (const s of stems) {
    const L = Float32Array.from(s.L, (v) => v * K * s.rel);
    const R = s.R ? Float32Array.from(s.R, (v) => v * K * s.rel) : undefined;
    verifie(s.nom, L);
    if (pic(L) > 0.98 || (R && pic(R) > 0.98)) throw new Error(`Stem « ${s.nom} » : écrêtage (${pic(L).toFixed(2)})`);
    if (L.length !== Math.round(BOUCLE * SR)) throw new Error(`Stem « ${s.nom} » : longueur ${L.length}`);
    ecrireWav(path.join(dir, `stem-${s.nom}.wav`), L, R);
  }

  // --- bruitages
  sfx("intro-boom", introBoom(), 0.9);
  sfx("plink-a", plink(81), 0.7);
  sfx("plink-b", plink(84), 0.7);
  sfx("plink-c", plink(88), 0.7);
  sfx("plink-d", plink(79), 0.7);
  sfx("foule-danse", fouleDanse(6.4, false, 7), 0.8);
  sfx("foule-sourde", fouleDanse(13.6, true, 8), 0.4);
  sfx("enceinte-on", enceinteOn(), 0.9);
  sfx("montee-flash", monteeFlash(), 0.9);
  sfx("flash", flash(), 0.95);
  sfx("boing", boing(), 0.85);
  sfx("chute-basse", chuteBasse(), 0.95);
  sfx("aspirateur", aspirateur(), 0.2);
  sfx("tuyau", tuyau(), 0.8);
  sfx("pluie", pluie(7.4, 11), 0.25);
  sfx("goutte-a", goutte(1500), 0.8);
  sfx("goutte-b", goutte(1100), 0.8);
  sfx("goutte-c", goutte(1900), 0.8);
  sfx("tonnerre", tonnerre(), 0.85);
  sfx("tel-tap", telTap(), 0.8);
  sfx("tel-bip", telBip(), 0.8);
  sfx("laisse", laisse(), 0.8);
  sfx("neon", neon(), 0.8);
  sfx("porte-grince", porteGrince(), 0.45);
  sfx("porte-clac", porteClac(), 0.9);
  sfx("pas-a", pas(1), 0.85);
  sfx("pas-b", pas(2), 0.85);
  sfx("strobe", strobe(3.4, 5), 0.8);
  sfx("scratch", scratch(), 0.9);
  sfx("vinyle-frein", vinyleFrein(), 0.9);
  sfx("retour-boom", retourBoom(), 0.98);
  sfx("patte-a", patte(1), 0.8);
  sfx("patte-b", patte(2), 0.8);
  sfx("pattes-course", pattesCourse(), 0.85);
  sfx("halete", halete(), 0.7);
  sfx("jappement", jappement(), 0.8);
  sfx("queue-a", queueBat(1), 0.8);
  sfx("queue-b", queueBat(2), 0.8);
  sfx("confettis", confettis(), 0.95);
  sfx("claquement", claquement(), 0.95);
  sfx("queue-salle", queueSalle(), 0.8);
  sfx("nappe-fin", nappeFin(3.7), 0.8);
}
