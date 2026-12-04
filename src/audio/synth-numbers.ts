/**
 * « Numbers » — musique de fond ORIGINALE (composée pour ce projet, libre de droits, 100 % synthèse, déterministe) des vidéos
 * « École / Diapason » et « Règle n°1 / La Toise ». Le morceau « compte » : un arpège de marimba monte degré par degré (1-2-3-4-5-6-7-8)
 * pendant quatre mesures, puis redescend (compte à rebours) pendant quatre mesures ; des ticks d'horloge très discrets battent la pulsation ;
 * une basse sinusoïdale (fondamentale ≥ 87 Hz + harmoniques, pour passer sur un haut-parleur de téléphone) ; un pad chaud ; un thème de
 * 4 mesures au piano (rythme 3-3-2) ; une couche de tension (cluster désaccordé) ; des cordes qui gonflent ; une version « sourde » (passe-bas,
 * pour les lieux fermés) ; et une famille « majeure » (même progression éclaircie) pour l'espoir.
 *
 * Tempo : la boucle fait EXACTEMENT 626 images à 30 i/s (= 20,8667 s = 8 mesures = 32 battements), soit 92,01 BPM (battement 0,6521 s,
 * mesure 2,6083 s) : toutes les « stems » sont des boucles parfaites, calées sur la même grille t = 0, jouées par tuiles consécutives
 * (voir video/histoire/blocs/conte/numbers.ts). 44,1 kHz, mono, 16 bits.
 * Tonalité : FA mineur. Progression (1 accord par mesure, 2 tours = 8 mesures) : Fm7 | Réb maj7 | Sib m7 | Do7  (i – VI – iv – V7).
 * Famille majeure : Fa | Ré m7 | Sib maj7 | Do  (I – vi – IV – V), compatible avec la BERCEUSE (Fa majeur) :
 *   Fa4 – La4 – Do5 | La4 – Sib4 – La4 | Sol4 – Fa4  (8 notes, groupées 3 + 3 + 2, jouée en cloche dans la scène 9 de l'école).
 * Les bruitages communs aux deux vidéos (ticks, coups de basse, murmure, vent, pas, poussière…) sont aussi générés ici.
 * Générés par `npx tsx scripts/gen-sfx-numbers.ts` dans video/public/sfx/numbers/.
 */
import fs from "node:fs";
import path from "node:path";

export const SR = 44100;
export const FPS = 30;
export const TAU = Math.PI * 2;
export const BOUCLE_IMAGES = 626;
export const BOUCLE = BOUCLE_IMAGES / FPS; // 20,8667 s : 8 mesures
export const NB = Math.round(BOUCLE * SR); // 920 220 échantillons
export const BAT = BOUCLE / 32; // 0,65208 s (92,01 BPM)
export const MESURE = BAT * 4; // 2,60833 s
export const HUIT = BAT / 2;

// ------------------------------------------------------------------ Outils
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const buf = (sec: number) => new Float32Array(Math.round(sec * SR));
export const sin = (f: number, t: number, ph = 0) => Math.sin(TAU * f * t + ph);
export const expo = (t: number, d: number) => Math.exp(-t / d);
export const att = (t: number, a: number) => Math.max(0, Math.min(1, t / a));
export const mf = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const sat = (x: number, d: number) => Math.tanh(x * d) / Math.tanh(d);
export const lisse = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const pic = (b: Float32Array) => {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  return m;
};
export function norm(b: Float32Array, peak: number) {
  const m = pic(b);
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
}
export function ajouter(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}
export function fondu(b: Float32Array, entree = 0.002, sortie = 0.03) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}
/** Bruit passe-bas (coupure variable) × enveloppe. */
export function bruit(sec: number, seed: number, coupe: (t: number) => number, env: (t: number) => number) {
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
export function bande(sec: number, seed: number, centre: (t: number) => number, q: number, env: (t: number) => number) {
  const b = buf(sec);
  const r = rng(seed);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin((Math.PI * Math.min(Math.max(30, centre(t)), 9500)) / SR);
    const x = r() * 2 - 1;
    lp += f * bp;
    const hp = x - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}
/** Bruit aigu (différence de bruit blanc) × enveloppe. */
export function aigu(sec: number, seed: number, env: (t: number) => number) {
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
export function passeBas(b: Float32Array, coupe: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * coupe(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
export function passeHaut(b: Float32Array, coupe: number) {
  let y = 0;
  const a = 1 - Math.exp((-TAU * coupe) / SR);
  for (let i = 0; i < b.length; i++) {
    y += a * (b[i] - y);
    b[i] -= y;
  }
  return b;
}
export function filtreBande(src: Float32Array, centre: number, q: number) {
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
/** Replie la queue (au-delà de `L` secondes) sur le début : boucle exacte (effet linéaire invariant). */
export function boucler(b: Float32Array, L = BOUCLE) {
  const n = Math.round(L * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < b.length; i++) o[i % n] += b[i];
  return o;
}
/** Applique un traitement linéaire à un signal PÉRIODIQUE en le répétant 3 fois et en gardant la copie du milieu (boucle sans raccord). */
export function periodique(src: Float32Array, fn: (b: Float32Array) => Float32Array | void) {
  const n = src.length;
  let t3: Float32Array = new Float32Array(n * 3);
  for (let k = 0; k < 3; k++) t3.set(src, k * n);
  const r = fn(t3);
  if (r) t3 = r;
  return Float32Array.from(t3.subarray(n, 2 * n));
}
/** Écho (linéaire). */
export function echo(src: Float32Array, temps: number, fb: number, coupe = 2200, seulHumide = false, repetitions = 6) {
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
/** Réverbération (peignes + passe-tout, linéaire) : retourne UNIQUEMENT le signal réverbéré. */
export function reverbe(src: Float32Array, decay = 0.84, damp = 0.35, delaisFacteur = 1) {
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
/** `src` + sa réverbération (mélange `humide`), avec `queue` secondes de rab. */
export function avecReverbe(src: Float32Array, humide: number, queue = 1.5, decay = 0.84, damp = 0.35) {
  const b = new Float32Array(src.length + Math.round(queue * SR));
  b.set(src);
  const r = reverbe(b, decay, damp);
  for (let i = 0; i < b.length; i++) b[i] += r[i] * humide;
  return b;
}
export function saw(ph: number) {
  const x = (ph / TAU) % 1;
  return 2 * (x < 0 ? x + 1 : x) - 1;
}
/** Fréquence ramenée à un multiple de 1/BOUCLE (nombre entier de cycles dans la boucle). */
export const fper = (f: number) => Math.max(1, Math.round(f * BOUCLE)) / BOUCLE;

// ------------------------------------------------------------------ Instruments
/** Marimba : fondamentale + partiel ≈ 4 (bois), attaque percussive très brève. */
export function marimba(m: number, dur = 0.9, vel = 1) {
  const f = mf(m);
  const b = buf(dur);
  const r = rng(1000 + m);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = sin(f, t) * expo(t, 0.34) + 0.42 * sin(f * 3.95, t) * expo(t, 0.06) + 0.1 * sin(f * 9.9, t) * expo(t, 0.02);
    y += 0.35 * (r() * 2 - 1 - y);
    s += y * expo(t, 0.004) * 0.35;
    b[i] = s * att(t, 0.0015) * vel;
  }
  return fondu(b, 0.0005, 0.02);
}
/** Pizzicato (cordes pincées, sec) : triangle brillant et court. */
export function pizz(m: number, dur = 0.35, vel = 1) {
  const f = mf(m);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (let k = 1; k <= 9; k += 2) s += (sin(f * k, t) / (k * k)) * (k % 4 === 1 ? 1 : -1) * expo(t, 0.14 / (1 + 0.25 * (k - 1)));
    b[i] = s * 1.2 * att(t, 0.001) * vel;
  }
  return fondu(b, 0.0004, 0.03);
}
/** Piano doux (cordes légèrement inharmoniques, marteau feutré). */
export function piano(m: number, dur = 2.4, vel = 1, tenue = 1) {
  const f = mf(m);
  const b = buf(dur);
  const amps = [1, 0.5, 0.26, 0.15, 0.09, 0.05, 0.03];
  const r = rng(2000 + m);
  let y = 0;
  const tau0 = (1.5 + (84 - m) * 0.03) * tenue;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (let k = 1; k <= amps.length; k++) {
      const fk = f * k * Math.sqrt(1 + 0.00035 * k * k);
      s += amps[k - 1] * (sin(fk * 1.0003, t) + sin(fk * 0.9997, t, 1)) * 0.5 * expo(t, tau0 / (1 + 0.9 * (k - 1)));
    }
    y += 0.15 * (r() * 2 - 1 - y);
    s += y * expo(t, 0.012) * 0.25;
    b[i] = s * att(t, 0.003) * vel;
  }
  return fondu(b, 0.0005, 0.12);
}
/** Basse sinusoïdale chaude : fondamentale + 2e et 3e harmoniques (audibles sur haut-parleur de téléphone). */
export function noteBasse(m: number, dur: number, vol = 1) {
  const f = mf(m);
  const b = buf(dur + 0.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const x = sin(f, t) + 0.5 * sin(2 * f, t, 0.4) + 0.24 * sin(3 * f, t, 0.9) + 0.08 * sin(4 * f, t);
    const e = att(t, 0.014) * (0.55 + 0.45 * expo(t, 0.6)) * Math.min(1, Math.max(0, (dur + 0.2 - t) / 0.2));
    b[i] = sat(x * 0.7, 1.3) * e * vol;
  }
  return b;
}
/** Nappe de saw désaccordés, passe-bas, attaque/relâchement lents. */
export function nappe(freqs: number[], dur: number, o: { att?: number; rel?: number; coupe?: number; voix?: number; detune?: number; vib?: number; vol?: number; graine?: number } = {}) {
  const { att: a = 0.5, rel = 0.9, coupe = 1100, voix = 3, detune = 7, vib = 0, vol = 1, graine = 1 } = o;
  const total = dur + rel;
  const b = buf(total);
  const r = rng(graine);
  const ph: number[] = [];
  const fr: number[] = [];
  for (const f of freqs) {
    for (let v = 0; v < voix; v++) {
      const c = (v - (voix - 1) / 2) * detune * (1 + 0.3 * r());
      fr.push(f * Math.pow(2, c / 1200));
      ph.push(r() * TAU);
    }
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const vb = vib ? 1 + vib * Math.sin(TAU * 5.1 * t) * Math.min(1, t / 0.8) : 1;
    let s = 0;
    for (let q = 0; q < fr.length; q++) {
      ph[q] += (TAU * fr[q] * vb) / SR;
      s += saw(ph[q]);
    }
    const e = lisse(t / a) * (t < dur ? 1 : lisse(1 - (t - dur) / rel));
    b[i] = (s / Math.sqrt(fr.length)) * e * vol;
  }
  passeBas(b, () => coupe);
  passeBas(b, () => coupe * 1.4);
  return b;
}
/** Nappe douce « ambre » : sinus/triangle chauds, légèrement chorus. */
export function nappeDouce(freqs: number[], dur: number, att_ = 0.7, rel = 1.0, vol = 1) {
  const total = dur + rel;
  const b = buf(total);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (let q = 0; q < freqs.length; q++) {
      const f = freqs[q];
      for (const d of [0.9975, 1.0025]) s += sin(f * d, t, q) + 0.32 * sin(2 * f * d, t, q * 1.7) + 0.1 * sin(3 * f * d, t, q * 2.3);
    }
    const e = lisse(t / att_) * (t < dur ? 1 : lisse(1 - (t - dur) / rel));
    b[i] = (s / freqs.length) * 0.5 * e * vol * (1 + 0.04 * sin(0.3, t));
  }
  return b;
}
/** Cloche / carillon : partiels (rapport, amplitude, constante de temps relative). */
export type Partiel = [rapport: number, amp: number, tau: number];
export function cloche(f: number, dur: number, partiels: Partiel[], tau0: number, o: { frappe?: number; battement?: number; brillance?: number } = {}) {
  const { frappe = 0.25, battement = 0.0015, brillance = 3000 } = o;
  const b = buf(dur);
  const r = rng(Math.round(f));
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [rp, a, ta] of partiels) {
      const fk = f * rp;
      s += a * (sin(fk * (1 + battement), t, rp) + sin(fk * (1 - battement), t, rp * 2)) * 0.5 * expo(t, tau0 * ta);
    }
    y += (1 - Math.exp((-TAU * brillance) / SR)) * (r() * 2 - 1 - y);
    s += y * expo(t, 0.012) * frappe;
    b[i] = s * att(t, 0.0012);
  }
  return fondu(b, 0.0004, Math.min(0.5, dur * 0.12));
}
/** Cloche chaude à tierce majeure (notes de la berceuse). */
export const PARTIELS_CHAUDE: Partiel[] = [[0.5, 0.3, 1], [1, 1, 1], [2, 0.5, 0.55], [2.51, 0.22, 0.4], [3, 0.16, 0.3], [4.2, 0.07, 0.15]];
/** Grande cloche de bronze (partiels de cloche : bourdon, prime, tierce mineure, quinte, nominal…). */
export const PARTIELS_BRONZE: Partiel[] = [[0.5, 0.75, 1.3], [1, 1, 1], [1.19, 0.5, 0.7], [1.5, 0.42, 0.55], [2, 0.5, 0.5], [2.5, 0.25, 0.3], [3, 0.22, 0.25], [4.07, 0.12, 0.14], [5.4, 0.07, 0.1]];

// ------------------------------------------------------------------ Voix d'homme synthétique (formants)
const VOYELLES: Record<string, Array<[number, number, number]>> = {
  mm: [[260, 1, 90], [1050, 0.12, 220], [2300, 0.03, 320]],
  oh: [[450, 1, 85], [820, 0.55, 110], [2600, 0.04, 220]],
  ah: [[680, 1, 100], [1100, 0.6, 120], [2600, 0.06, 240]],
  ii: [[300, 1, 80], [2300, 0.35, 180], [3100, 0.08, 250]],
};
/**
 * Voix chantée (synthèse additive à formants) : `f0` en fonction du temps, voyelle, vibrato lent, souffle. Les harmoniques 2 et 3 sont
 * renforcées (la fondamentale Fa2 = 87 Hz est inaudible sur un téléphone).
 */
export function chant(f0: (t: number) => number, dur: number, voyelle: string, o: { vib?: number; vibHz?: number; amp?: (t: number) => number; souffle?: number; tilt?: number; plafond?: number } = {}) {
  const { vib = 0.011, vibHz = 4.6, amp = () => 1, souffle = 0.03, tilt = 1.15, plafond = 4200 } = o;
  const F = VOYELLES[voyelle];
  const b = buf(dur);
  const r = rng(77);
  let ph = 0;
  let y = 0;
  const gain = (fr: number) => {
    let g = 0.015;
    for (const [fc, a, bw] of F) g += a / (1 + ((fr - fc) / bw) ** 2);
    return g;
  };
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = f0(t) * (1 + vib * Math.sin(TAU * vibHz * t) * Math.min(1, t / 0.5));
    ph += (TAU * f) / SR;
    let s = 0;
    const K = Math.min(60, Math.floor(plafond / f));
    for (let k = 1; k <= K; k++) {
      const boost = k === 2 ? 1.7 : k === 3 ? 1.45 : 1;
      s += (boost * gain(k * f) * Math.sin(k * ph)) / Math.pow(k, tilt);
    }
    y += 0.4 * (r() * 2 - 1 - y);
    b[i] = (s + y * souffle * gain(500)) * amp(t);
  }
  return b;
}
export type NoteChant = [debut: number, midi: number, duree: number];
/** Mélodie chantée (notes liées en douceur, voyelle fixe). */
export function melodieChantee(notes: NoteChant[], voyelle: string, o: { total?: number; vib?: number; fin?: number } = {}) {
  const fin = o.fin ?? notes[notes.length - 1][0] + notes[notes.length - 1][2];
  const total = o.total ?? fin + 0.2;
  const f0 = (t: number) => {
    let m = notes[0][1];
    for (let q = 0; q < notes.length; q++) {
      if (t >= notes[q][0] - 0.03) {
        const prev = q ? notes[q - 1][1] : notes[q][1];
        const u = lisse((t - (notes[q][0] - 0.03)) / 0.06);
        m = prev + (notes[q][1] - prev) * u;
      }
    }
    return mf(m);
  };
  const amp = (t: number) => {
    let a = 0;
    for (const [t0, , d] of notes) {
      const u = (t - t0) / d;
      if (u > -0.03 / d && u < 1.1) a = Math.max(a, lisse((t - t0 + 0.03) / 0.07) * lisse((t0 + d + 0.05 - t) / 0.13));
    }
    return a;
  };
  return chant(f0, total, voyelle, { vib: o.vib, amp });
}

// ------------------------------------------------------------------ La musique (8 mesures = 626 images)
export const SCALES_MIN = [
  [65, 67, 68, 70, 72, 73, 75, 77], // Fa mineur naturel
  [61, 63, 65, 67, 68, 70, 72, 73], // Réb lydien
  [58, 60, 61, 63, 65, 67, 68, 70], // Sib dorien
  [60, 62, 64, 65, 67, 69, 70, 72], // Do mixolydien
];
export const SCALES_MAJ = [
  [65, 67, 69, 70, 72, 74, 76, 77], // Fa majeur
  [62, 64, 65, 67, 69, 70, 72, 74], // Ré mineur naturel
  [58, 60, 62, 64, 65, 67, 69, 70], // Sib lydien
  [60, 62, 64, 65, 67, 69, 70, 72], // Do mixolydien
];
export const CHORDS_MIN = [[53, 60, 63, 68], [56, 61, 65, 72], [58, 61, 65, 68], [55, 58, 64, 72]];
export const CHORDS_MAJ = [[57, 60, 65, 69], [57, 60, 62, 65], [58, 62, 65, 69], [55, 60, 64, 67]];
/** Basse : [début en croches, durée en croches, note MIDI] — Fa2 = 87 Hz (jamais en dessous de 80 Hz). */
export const BASSE: Array<Array<[number, number, number]>> = [
  [[0, 3, 41], [3, 3, 41], [6, 2, 48]],
  [[0, 3, 41], [3, 3, 41], [6, 2, 48]],
  [[0, 3, 46], [3, 3, 46], [6, 2, 53]],
  [[0, 3, 48], [3, 3, 48], [6, 2, 52]],
];
/** Thème (piano) : 3 notes par mesure (rythme 3-3-2 croches). */
export const THEME: number[][] = [[77, 72, 68], [68, 77, 75], [73, 70, 73], [76, 70, 67]];
export const THEME_FIN: number[] = [76, 70, 72];
const POS = [0, 3, 6];
const LEN = [3, 3, 2];
const tBar = (bar: number, e = 0) => bar * MESURE + e * HUIT;
const grandeBoucle = () => new Float32Array(NB + 6 * SR);

export function stemArpege(majeur: boolean, mode: "marimba" | "pizz" = "marimba", rapide = false): Float32Array {
  const g = grandeBoucle();
  const gammes = majeur ? SCALES_MAJ : SCALES_MIN;
  for (let bar = 0; bar < 8; bar++) {
    const montee = bar < 4;
    const sc = gammes[bar % 4];
    const n = rapide ? 16 : 8;
    for (let e = 0; e < n; e++) {
      let idx: number;
      if (rapide) idx = e < 8 ? e : 15 - e; // aller-retour : 1…8 puis 8…1 dans la mesure
      else idx = montee ? e : 7 - e;
      const m = sc[idx];
      const pas = rapide ? HUIT / 2 : HUIT;
      const accent = e === 0 ? 1 : e % 4 === 0 ? 0.78 : 0.58 + 0.025 * (montee ? e : 7 - e);
      const note = mode === "pizz" ? pizz(m + (rapide ? 0 : 0), 0.3, 0.55 * accent + 0.15) : marimba(m, rapide ? 0.5 : 0.95, accent);
      ajouter(g, note, tBar(bar) + e * pas);
    }
  }
  return boucler(g);
}
export function stemTicks(): Float32Array {
  const g = grandeBoucle();
  const tic = (f: number, seed: number, v: number) => {
    const b = bande(0.04, seed, () => f, 3.2, (t) => expo(t, 0.0045) * att(t, 0.0003));
    const c = buf(0.04);
    for (let i = 0; i < c.length; i++) c[i] = sin(f * 0.37, i / SR) * expo(i / SR, 0.008) * 0.4;
    for (let i = 0; i < b.length; i++) b[i] = (b[i] + c[i]) * v;
    return b;
  };
  for (let k = 0; k < 32; k++) {
    const accent = k % 4 === 0 ? 1 : 0.7;
    ajouter(g, tic(k % 2 ? 1900 : 2700, 30 + k, 1), k * BAT, accent);
  }
  return boucler(g);
}
export function stemBasse(): Float32Array {
  const g = grandeBoucle();
  for (let bar = 0; bar < 8; bar++) for (const [e, l, m] of BASSE[bar % 4]) ajouter(g, noteBasse(m, l * HUIT * 0.96, bar >= 4 && e === 0 ? 1 : 0.92), tBar(bar, e));
  return boucler(g);
}
export function stemPad(majeur: boolean): Float32Array {
  const g = grandeBoucle();
  const ch = majeur ? CHORDS_MAJ : CHORDS_MIN;
  for (let bar = 0; bar < 8; bar++) {
    const fr = ch[bar % 4].map(mf);
    ajouter(g, nappe(fr, MESURE - 0.2, { att: 0.55, rel: 1.1, coupe: 950, voix: 3, detune: 8, graine: 5 + bar, vol: 0.5 }), tBar(bar));
  }
  return boucler(g);
}
export function stemPadDoux(): Float32Array {
  const g = grandeBoucle();
  for (let bar = 0; bar < 8; bar++) {
    const fr = CHORDS_MAJ[bar % 4].map((m, i) => mf(i === 0 ? m - 12 : m));
    ajouter(g, nappeDouce(fr, MESURE - 0.1, 0.8, 1.2, 0.7), tBar(bar));
  }
  return periodique(boucler(g), (b) => passeBas(b, () => 1400));
}
export function stemCordes(majeur: boolean): Float32Array {
  const g = grandeBoucle();
  const ch = majeur ? CHORDS_MAJ : CHORDS_MIN;
  for (let bar = 0; bar < 8; bar++) {
    const c = ch[bar % 4];
    const fr = [c[0] + 12, c[1] + 12, c[2] + 12, c[3] + 12, c[0] + 24, c[2] + 12].map(mf);
    ajouter(g, nappe(fr, MESURE - 0.1, { att: 1.0, rel: 1.3, coupe: 2300, voix: 4, detune: 9, vib: 0.0035, graine: 17 + bar, vol: 0.34 }), tBar(bar));
  }
  return boucler(g);
}
export function stemTheme(): Float32Array {
  const g = grandeBoucle();
  for (let bar = 0; bar < 8; bar++) {
    const notes = bar === 7 ? THEME_FIN : THEME[bar % 4];
    notes.forEach((m, q) => ajouter(g, piano(m, 2.6, q === 0 ? 1 : 0.85), tBar(bar, POS[q]), 1));
  }
  const r = reverbe(g, 0.8, 0.5);
  for (let i = 0; i < g.length; i++) g[i] += r[i] * 0.5;
  return boucler(g);
}
export function stemTension(): Float32Array {
  // cluster désaccordé (Fa2, Do3, Solb3, Fa3 battants) + souffle de bande qui respire ; tout est périodique sur la boucle
  const n = NB;
  const out = new Float32Array(n);
  const base = [87.31, 130.81, 185.0, 174.61, 233.08];
  base.forEach((f0, q) => {
    for (const d of [-0.9, 0.9]) {
      const f = fper(f0 + d * (1 + q * 0.4));
      const am = fper(0.07 + 0.03 * q);
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        out[i] += (sin(f, t, q) + 0.45 * sin(2 * f, t, q * 2)) * (0.65 + 0.35 * sin(am, t, q)) * 0.1;
      }
    }
  });
  const r = rng(91);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const sou = periodique(bruitB, (b) => {
    const f = filtreBande(b, 420, 1.6);
    const g = filtreBande(b, 900, 1.2);
    for (let i = 0; i < b.length; i++) b[i] = f[i] * 0.6 + g[i] * 0.25;
  });
  for (let i = 0; i < n; i++) out[i] += sou[i] * 0.22 * (0.55 + 0.45 * Math.sin(TAU * (i / SR) / (BOUCLE / 4)));
  return out;
}
/** Version « sourde » : arpège + basse + pad + ticks derrière un mur (passe-bas, réverbération courte). */
export function stemSourd(parts: Float32Array[]): Float32Array {
  const n = NB;
  const s = new Float32Array(n);
  for (const p of parts) for (let i = 0; i < n; i++) s[i] += p[i];
  return periodique(s, (b) => {
    passeBas(b, () => 520);
    passeBas(b, () => 520);
    const r = reverbe(b, 0.82, 0.7, 0.8);
    for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.8 + r[i] * 0.7;
    passeBas(b, () => 600);
  });
}

// ------------------------------------------------------------------ Bruitages communs (dossier numbers/)
export function tic(variante: "tic" | "toc") {
  const f = variante === "tic" ? 2700 : 1900;
  const b = bande(0.06, variante === "tic" ? 301 : 302, () => f, 3.2, (t) => expo(t, 0.0045) * att(t, 0.0003));
  const c = buf(0.06);
  for (let i = 0; i < c.length; i++) c[i] = sin(f * 0.37, i / SR) * expo(i / SR, 0.009) * 0.5;
  for (let i = 0; i < b.length; i++) b[i] += c[i];
  return fondu(b, 0.0002, 0.01);
}
/** Coup de basse sourd à fondamentale 87 Hz (Fa2) avec harmoniques ; `long` : résonance de plusieurs secondes. */
export function coupBasse(long: boolean) {
  const dur = long ? 3.4 : 0.75;
  const b = buf(dur);
  const f = 87.31;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const gl = 1 + 0.55 * expo(t, 0.05);
    const x = sin(f * gl, t) + 0.55 * sin(2 * f * gl, t, 0.5) + 0.3 * sin(3 * f * gl, t, 1.1) + 0.12 * sin(4 * f, t);
    b[i] = sat(x * 0.8, 1.4) * expo(t, long ? 0.95 : 0.2) * att(t, 0.003);
  }
  ajouter(b, bruit(0.12, 311, () => 600, (t) => expo(t, 0.02)), 0, 0.25);
  return fondu(b, 0.0005, long ? 0.8 : 0.12);
}
/** Foule qui murmure (boucle parfaite de 8 s) : syllabes floues à formants, sans mot intelligible. */
export function murmure(secondes = 8, graine = 41, voix = 16) {
  const n = Math.round(secondes * SR);
  const out = new Float32Array(n);
  const r = rng(graine);
  for (let v = 0; v < voix; v++) {
    const b = new Float32Array(n);
    for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
    const F1 = 330 + r() * 420;
    const F2 = 950 + r() * 800;
    const syl = fper2(3 + r() * 3.2, secondes);
    const lent = fper2(0.3 + r() * 0.5, secondes);
    const ph = r() * TAU;
    const ph2 = r() * TAU;
    const x = periodique(b, (t3) => {
      const a = filtreBande(t3, F1, 4);
      const c = filtreBande(t3, F2, 5);
      for (let i = 0; i < t3.length; i++) t3[i] = a[i] + 0.5 * c[i];
    });
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const e = Math.max(0, 0.5 + 0.5 * Math.sin(TAU * syl * t + ph)) ** 1.6 * Math.max(0, 0.35 + 0.65 * Math.sin(TAU * lent * t + ph2)) ** 1.2;
      out[i] += x[i] * e;
    }
  }
  return periodique(out, (t3) => passeBas(t3, () => 2400));
}
/** fréquence multiple de 1/secondes */
function fper2(f: number, secondes: number) {
  return Math.max(1, Math.round(f * secondes)) / secondes;
}
/** Vent (boucle parfaite) : souffle à centre lent, rafales. */
export function vent(secondes = 8, graine = 51, centre = 480) {
  const n = Math.round(secondes * SR);
  const r = rng(graine);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const lo = periodique(b, (t3) => filtreBande(t3, centre, 0.9));
  const hi = periodique(b, (t3) => filtreBande(t3, centre * 2.3, 1.6));
  const f1 = fper2(0.25, secondes);
  const f2 = fper2(0.55, secondes);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const rafale = 0.55 + 0.3 * Math.sin(TAU * f1 * t + 1) + 0.15 * Math.sin(TAU * f2 * t + 2);
    out[i] = (lo[i] * 0.8 + hi[i] * 0.3 * (0.5 + 0.5 * Math.sin(TAU * f2 * t))) * rafale;
  }
  return periodique(out, (b) => passeBas(b, () => 1500));
}
export function souffle(dur = 2.6) {
  return fondu(bande(dur, 321, (t) => 700 + 300 * Math.sin(t * 1.3), 0.8, (t) => lisse(t / 1.0) * lisse((dur - t) / 1.3) ** 1.5), 0.01, 0.4);
}
/** Pas sur dalles/pavés : talon qui pose (sourd) + frottement de semelle. */
export function pasPierre(graine: number) {
  const b = buf(0.34);
  const n = bande(0.34, 330 + graine, () => 420 + 130 * graine, 1.3, (t) => expo(t, 0.028) * att(t, 0.001));
  const g = bande(0.34, 340 + graine, () => 2300, 1.4, (t) => expo(t, 0.012) * att(t, 0.001));
  const fr = bande(0.34, 350 + graine, () => 1500, 0.8, (t) => (t > 0.05 ? expo(t - 0.05, 0.05) * lisse((t - 0.05) / 0.01) : 0) * 0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = n[i] + g[i] * 0.4 + fr[i] * 0.5 + sin(95 + 14 * graine, t) * expo(t, 0.04) * 0.7;
  }
  return fondu(b, 0.0005, 0.06);
}
export function poussiere(dur = 2.2) {
  const b = buf(dur);
  const r = rng(361);
  const sable = aigu(dur, 362, (t) => lisse(t / 0.25) * lisse((dur - t) / 1.2) * 0.35);
  passeHaut(sable, 4500);
  for (let i = 0; i < b.length; i++) b[i] = sable[i];
  for (let k = 0; k < 40; k++) {
    const t0 = 0.1 + r() * (dur - 0.5);
    ajouter(b, bande(0.02, 370 + k, () => 5000 + r() * 3000, 3, (t) => expo(t, 0.004)), t0, 0.12 + 0.2 * r());
  }
  return fondu(b, 0.05, 0.5);
}
/** Montée de bruit filtré (tension) : fréquence qui monte, s'arrête net (coupure) si `net`. */
export function riser(dur: number, net = true) {
  const b = bande(dur, 381, (t) => 250 * Math.pow(14, t / dur), 1.3, (t) => (t / dur) ** 1.6 * (net ? 1 : lisse((dur - t) / 0.4)));
  const s = buf(dur);
  for (let i = 0; i < s.length; i++) {
    const t = i / SR;
    s[i] = b[i] + sin(110 * Math.pow(4, t / dur), t * 0 + t) * 0 + 0;
  }
  return fondu(s, 0.01, net ? 0.01 : 0.2);
}
/** Gonflement grave (tension sourde) : 87 Hz + harmoniques, souffle. */
export function swellGrave(dur = 2.6) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / (dur * 0.8)) * lisse((dur - t) / 0.5);
    const x = sin(87.31, t) + 0.6 * sin(174.6, t, 1) + 0.35 * sin(261.9, t, 2) + 0.2 * sin(88.4, t) * Math.sin(TAU * 3 * t);
    b[i] = x * e * 0.6;
  }
  const n = bruit(dur, 391, () => 260, (t) => lisse(t / (dur * 0.8)) * lisse((dur - t) / 0.5) * 0.5);
  for (let i = 0; i < b.length; i++) b[i] += n[i];
  return b;
}

// ------------------------------------------------------------------ Écriture des WAV
export function ecrireWav(file: string, b: Float32Array, sr = SR) {
  const n = b.length;
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b[i])) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([h, data]));
}
/** FIR passe-bas à fenêtre de Blackman (coupure `fc` Hz, 2·demi+1 coefficients). */
function firPasseBas(b: Float32Array, fc: number, demi = 40) {
  const h: number[] = [];
  let somme = 0;
  for (let k = -demi; k <= demi; k++) {
    const x = (2 * fc * k) / SR;
    const sinc = k === 0 ? 2 * fc / SR : Math.sin(Math.PI * x) / (Math.PI * k);
    const w = 0.42 + 0.5 * Math.cos((Math.PI * k) / (demi + 1)) + 0.08 * Math.cos((2 * Math.PI * k) / (demi + 1));
    h.push(sinc * w);
    somme += sinc * w;
  }
  const out = new Float32Array(b.length);
  for (let i = 0; i < b.length; i++) {
    let a = 0;
    for (let k = -demi; k <= demi; k++) {
      const j = i + k;
      if (j >= 0 && j < b.length) a += b[j] * h[k + demi];
    }
    out[i] = a / somme;
  }
  return out;
}
/** Écrit en 44,1 kHz, ou en 22,05 kHz quand il n'y a (presque) rien au-dessus de 9 kHz (fichiers deux fois plus légers). */
export function ecrireAuto(file: string, b: Float32Array, seuil = 3e-5) {
  const bas = firPasseBas(b, 9000);
  let eT = 0;
  let eH = 0;
  for (let i = 0; i < b.length; i++) {
    eT += b[i] * b[i];
    const d = b[i] - bas[i];
    eH += d * d;
  }
  if (eT > 0 && eH / eT < seuil && b.length % 2 === 0) {
    const d = new Float32Array(b.length / 2);
    for (let i = 0; i < d.length; i++) d[i] = bas[2 * i];
    ecrireWav(file, d, SR / 2);
  } else ecrireWav(file, b);
}
/** Écrit un bruitage : vérifie les valeurs, normalise au pic demandé. */
export function ecrireSfx(dir: string, nom: string, b: Float32Array, peak: number) {
  for (let i = 0; i < b.length; i++) if (!Number.isFinite(b[i])) throw new Error(`Son « ${nom} » : valeur non finie à l'échantillon ${i}`);
  ecrireAuto(path.join(dir, `${nom}.wav`), norm(b, peak));
}

/** Met à jour le manifeste des durées (video/histoire/blocs/conte/numbers-durees.json) pour les wav d'un dossier de sons. */
export function ecrireManifeste(dir: string) {
  const fichier = "video/histoire/blocs/conte/numbers-durees.json";
  let m: Record<string, number> = {};
  try {
    m = JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch {
    /* premier passage */
  }
  const base = path.basename(dir);
  for (const k of Object.keys(m)) if (k.startsWith(`sfx/${base}/`)) delete m[k];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    m[`sfx/${base}/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  const trie = Object.fromEntries(Object.entries(m).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(fichier, JSON.stringify(trie, null, 1) + "\n");
}

export function genererNumbers(dir: string) {
  // --- stems : une échelle commune K (le groupe de référence arpège + basse + pad + ticks crête à 0,5)
  type Stem = { nom: string; b: Float32Array; rel: number };
  const arp = stemArpege(false);
  const bas = stemBasse();
  const pad = stemPad(false);
  const tk = stemTicks();
  const stems: Stem[] = [
    { nom: "arpege", b: arp, rel: 1 },
    { nom: "arpege-rapide", b: stemArpege(false, "pizz", true), rel: 1 },
    { nom: "ticks", b: tk, rel: 0.65 },
    { nom: "basse", b: bas, rel: 1 },
    { nom: "pad", b: pad, rel: 1 },
    { nom: "theme", b: stemTheme(), rel: 0.5 },
    { nom: "tension", b: stemTension(), rel: 1.4 },
    { nom: "cordes", b: stemCordes(false), rel: 1.5 },
    { nom: "arpege-majeur", b: stemArpege(true), rel: 0.9 },
    { nom: "pad-majeur", b: stemPadDoux(), rel: 1.6 },
    { nom: "cordes-majeur", b: stemCordes(true), rel: 1.5 },
    { nom: "sourd", b: stemSourd([arp, bas, pad, tk]), rel: 0.57 },
  ];
  const somme = new Float32Array(NB);
  for (const nom of ["arpege", "basse", "pad", "ticks"]) {
    const s = stems.find((x) => x.nom === nom)!;
    for (let i = 0; i < NB; i++) somme[i] += s.b[i];
  }
  const K = 0.5 / pic(somme);
  for (const s of stems) {
    const out = Float32Array.from(s.b, (v) => v * K * s.rel);
    if (out.length !== NB) throw new Error(`Stem « ${s.nom} » : longueur ${out.length} au lieu de ${NB}`);
    for (let i = 0; i < out.length; i++) if (!Number.isFinite(out[i])) throw new Error(`Stem « ${s.nom} » : valeur non finie`);
    if (process.env.NUMBERS_DEBUG) console.log(s.nom, "pic", pic(out).toFixed(3));
    if (!process.env.NUMBERS_DEBUG && pic(out) > 0.95) throw new Error(`Stem « ${s.nom} » : écrêtage (${pic(out).toFixed(2)})`);
    ecrireAuto(path.join(dir, `stem-${s.nom}.wav`), out, 2e-3);
  }
  // --- bruitages communs
  ecrireSfx(dir, "tic", tic("tic"), 0.8);
  ecrireSfx(dir, "toc", tic("toc"), 0.8);
  ecrireSfx(dir, "coup-basse", coupBasse(false), 0.95);
  ecrireSfx(dir, "coup-basse-long", coupBasse(true), 0.95);
  ecrireSfx(dir, "murmure", murmure(8, 41, 16), 0.5);
  ecrireSfx(dir, "vent", vent(8, 51, 480), 0.5);
  ecrireSfx(dir, "souffle", souffle(2.6), 0.5);
  ecrireSfx(dir, "pas-pierre-a", pasPierre(1), 0.8);
  ecrireSfx(dir, "pas-pierre-b", pasPierre(2), 0.8);
  ecrireSfx(dir, "poussiere", poussiere(2.2), 0.6);
  ecrireSfx(dir, "swell-grave", swellGrave(2.6), 0.8);
  ecrireManifeste(dir);
}
