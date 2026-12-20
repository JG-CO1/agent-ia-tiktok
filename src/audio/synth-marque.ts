/**
 * Musique de MARQUE de la chaîne — composée pour ce projet, 100 % synthèse locale et déterministe (aucun extrait, aucun sample,
 * aucune mélodie reprise d'un autre morceau). Deux versions partagent le même MOTIF SIGNATURE de 4 notes :
 *
 *     La4 – Ré5 – Do5 – Fa5      (rythme : brève, brève, longue, très longue — « ta-ta TAA TAAAA »)
 *
 * Ces quatre notes appartiennent à la fois à RÉ mineur (5 – 1 – ♭7 – ♭3) et à FA majeur (3 – 6 – 5 – 1) : la version mélancolique les
 * pose sur Ré mineur, la version rapide sur Fa majeur (tonalité relative) — mêmes notes, autre couleur.
 *
 * 1) MÉLANCOLIQUE (vidéos émotion, A et B) : 72 BPM, 4/4, 32 mesures = 106,667 s, Ré mineur.
 *    Cycle de 8 mesures : Rém | Sib maj7 | Solm7 | La7sus4 → La7 | Fa | Do | Sib | La sus4 → La.
 *    Instruments : nappe chaude (dents de scie filtrées, désaccordées), piano doux (synthèse additive), cloche douce, basse ronde
 *    (à partir de la mesure 17), réverbération.
 * 2) RAPIDE (humour, C) : 124 BPM, 4/4, 56 mesures = 108,387 s, Fa majeur.
 *    Cycle de 8 mesures : Fa | Rém | Sib | Do | Fa | Lam | Sib | Do7.
 *    Instruments : grosse caisse, claquement de mains, charleston, shaker, basse synthétique « pluck » rebondissante, lead façon marimba
 *    (le motif), accords staccato à contretemps, cloche, roulement avant les reprises.
 *
 * Chaque version est une BOUCLE PARFAITE : toutes les notes sont écrites sur un tampon circulaire (les queues de notes de la fin
 * retombent au début) et la réverbération est calculée sur deux tours (on garde le second) ; le fichier livré ajoute un fondu
 * d'entrée et de sortie. 44,1 kHz, stéréo.
 * Générée par `npx tsx scripts/gen-musique-marque.ts`.
 */

export const SR = 44100;
const TAU = Math.PI * 2;
export const mf = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ------------------------------------------------------------------ Tampon circulaire stéréo + envoi de réverbération
export class Mix {
  L: Float32Array;
  R: Float32Array;
  rev: Float32Array;
  constructor(public N: number) {
    this.L = new Float32Array(N);
    this.R = new Float32Array(N);
    this.rev = new Float32Array(N);
  }
  /** Ajoute un son mono à l'instant `t` (s), avec gain, panoramique (-1 gauche … 1 droite) et envoi de réverbération. Circulaire. */
  add(src: Float32Array, t: number, gain: number, pan = 0, envoi = 0) {
    const a = (pan + 1) * 0.25 * Math.PI;
    const gl = Math.cos(a) * gain;
    const gr = Math.sin(a) * gain;
    const ge = envoi * gain;
    let o = Math.round(t * SR) % this.N;
    if (o < 0) o += this.N;
    for (let i = 0; i < src.length; i++) {
      const j = (o + i) % this.N;
      const v = src[i];
      this.L[j] += v * gl;
      this.R[j] += v * gr;
      this.rev[j] += v * ge;
    }
  }
}

// ------------------------------------------------------------------ Outils de synthèse
/** Somme de partiels (rapport, amplitude, constante de décroissance en s), phasors tournants (rapide, sans dérive audible). */
function partiels(f: number, len: number, parts: Array<[number, number, number]>, attaque: number, tenue: number, relache: number) {
  const n = Math.round(len * SR);
  const out = new Float32Array(n);
  for (const [r, a, tau] of parts) {
    const fk = f * r;
    if (fk > 15000) continue;
    const w = (TAU * fk) / SR;
    const c = Math.cos(w);
    const s = Math.sin(w);
    let re = 1;
    let im = 0;
    const kd = Math.exp(-1 / (tau * SR));
    let d = 1;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const env = (t < attaque ? t / attaque : 1) * (t < tenue ? 1 : Math.exp(-(t - tenue) / relache));
      out[i] += a * d * env * im;
      const nr = re * c - im * s;
      im = re * s + im * c;
      re = nr;
      d *= kd;
    }
  }
  return out;
}

/** Piano doux : partiels légèrement inharmoniques (corde raide), deux cordes un peu désaccordées, aigus qui s'éteignent plus vite. */
export function piano(m: number, dur: number, vel: number) {
  const f = mf(m);
  const B = 0.00035;
  const base = 3.4 * Math.pow(220 / f, 0.3);
  const parts: Array<[number, number, number]> = [];
  for (let k = 1; k <= 12; k++) {
    const r = k * Math.sqrt(1 + B * k * k);
    const a = Math.pow(k, -1.35) * Math.exp(-(k - 1) * (1.15 - vel) * 0.35);
    const tau = base / (1 + 0.5 * (k - 1));
    parts.push([r, a * 0.5, tau], [r * 1.0008, a * 0.5, tau * 0.95]);
  }
  const o = partiels(f, dur + 3, parts, 0.004, dur, 0.4);
  const r = rng(m * 31 + Math.round(dur * 100));
  for (let i = 0; i < 0.006 * SR; i++) o[i] += (r() - 0.5) * 0.04 * vel * (1 - i / (0.006 * SR)); // marteau feutré
  for (let i = 0; i < o.length; i++) o[i] *= vel;
  return o;
}

/** Cloche douce (célesta / petite cloche) : partiels inharmoniques qui s'éteignent vite, le fondamental reste. */
export function cloche(m: number, vel: number) {
  const parts: Array<[number, number, number]> = [
    [1, 1, 3.2],
    [2.0, 0.45, 1.8],
    [3.01, 0.2, 1.0],
    [4.17, 0.12, 0.6],
    [5.43, 0.07, 0.4],
    [6.8, 0.04, 0.25],
  ];
  const o = partiels(mf(m), 4.5, parts, 0.002, 4.5, 1);
  for (let i = 0; i < o.length; i++) o[i] *= vel;
  return o;
}

/** Lead façon marimba (le motif de la version rapide) : fondamental + partiel 4× très bref, attaque boisée. */
export function marimba(m: number, vel: number) {
  const parts: Array<[number, number, number]> = [
    [1, 1, 0.42],
    [2, 0.12, 0.2],
    [3.98, 0.38, 0.09],
    [9.8, 0.08, 0.03],
  ];
  const o = partiels(mf(m), 1.2, parts, 0.0015, 1.2, 1);
  for (let i = 0; i < o.length; i++) o[i] *= vel;
  return o;
}

// Tables d'onde à bande limitée (pas de repliement), mises en cache par note.
const TABLES = new Map<string, Float32Array>();
const TT = 4096;
function table(f: number, forme: "scie" | "carre", coupure: number) {
  const cle = `${forme}:${Math.round(f * 10)}:${coupure}`;
  const deja = TABLES.get(cle);
  if (deja) return deja;
  const tb = new Float32Array(TT + 1);
  for (let h = 1; f * h < 16000 && h < 200; h++) {
    if (forme === "carre" && h % 2 === 0) continue;
    const a = (1 / h) / Math.sqrt(1 + Math.pow((f * h) / coupure, 4));
    for (let i = 0; i <= TT; i++) tb[i] += a * Math.sin((TAU * h * i) / TT);
  }
  let pk = 0;
  for (const v of tb) pk = Math.max(pk, Math.abs(v));
  for (let i = 0; i <= TT; i++) tb[i] /= pk;
  TABLES.set(cle, tb);
  return tb;
}
function osc(tb: Float32Array, f: number, n: number, phase: number) {
  const out = new Float32Array(n);
  let p = phase * TT;
  const inc = (f / SR) * TT;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(p);
    const x = p - k;
    out[i] = tb[k] + (tb[k + 1] - tb[k]) * x;
    p += inc;
    if (p >= TT) p -= TT;
  }
  return out;
}

/** Une voix de nappe : 3 dents de scie filtrées et désaccordées, attaque et relâche lentes, léger trémolo. */
export function nappe(m: number, dur: number, clarte: number, graine: number) {
  const f = mf(m);
  const att = 1.1;
  const rel = 1.8;
  const n = Math.round((dur + rel) * SR);
  const out = new Float32Array(n);
  const r = rng(graine);
  for (const c of [-0.006, 0, 0.0055]) {
    const o = osc(table(f * (1 + c), "scie", 500 + 900 * clarte), f * (1 + c), n, r());
    for (let i = 0; i < n; i++) out[i] += o[i] / 3;
  }
  const ph = r() * TAU;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / att) * (t < dur ? 1 : Math.exp(-(t - dur) / (rel / 3)));
    out[i] *= env * (0.88 + 0.12 * Math.sin(TAU * 0.13 * t + ph));
  }
  return out;
}

/** Basse ronde (version mélancolique) : sinus + harmoniques 2 et 3 (pour qu'elle s'entende sur un téléphone). */
export function basseRonde(m: number, dur: number) {
  const o = partiels(mf(m), dur + 0.9, [[1, 1, 30], [2, 0.3, 30], [3, 0.1, 30]], 0.25, dur, 0.3);
  return o;
}

/** Basse « pluck » (version rapide) : dent de scie + sous-sinus, filtre passe-bas qui se referme (deux pôles). */
export function bassePluck(m: number, dur: number, vel: number) {
  const f = mf(m);
  const n = Math.round((dur + 0.08) * SR);
  const o = osc(table(f, "scie", 4000), f, n, 0);
  const out = new Float32Array(n);
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fc = 160 + 1700 * Math.exp(-t / 0.07);
    const a = 1 - Math.exp((-TAU * fc) / SR);
    y1 += a * (o[i] - y1);
    y2 += a * (y1 - y2);
    const env = Math.min(1, t / 0.003) * (t < dur ? Math.exp(-t / 0.6) : Math.exp(-dur / 0.6) * Math.exp(-(t - dur) / 0.02));
    out[i] = (y2 * 0.8 + 0.6 * Math.sin(TAU * f * t)) * env * vel;
  }
  return out;
}

/** Accord staccato à contretemps (version rapide) : carré filtré très court. */
export function stab(notes: number[], vel: number) {
  const n = Math.round(0.22 * SR);
  const out = new Float32Array(n);
  for (const m of notes) {
    const o = osc(table(mf(m), "carre", 2200), mf(m), n, 0.25);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] += (o[i] / notes.length) * Math.min(1, t / 0.002) * Math.exp(-t / 0.05) * vel;
    }
  }
  return out;
}

// Biquad (RBJ) pour les bruits de percussion.
class Biquad {
  b0 = 1; b1 = 0; b2 = 0; a1 = 0; a2 = 0; x1 = 0; x2 = 0; y1 = 0; y2 = 0;
  constructor(type: "hp" | "bp" | "lp", f: number, q = 0.707) {
    const w = (TAU * f) / SR;
    const al = Math.sin(w) / (2 * q);
    const cw = Math.cos(w);
    let b0: number, b1: number, b2: number;
    if (type === "hp") { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
    else if (type === "lp") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; }
    else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = (-2 * cw) / a0; this.a2 = (1 - al) / a0;
  }
  p(x: number) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}
function bruit(len: number, graine: number, filtre: Biquad[], env: (t: number) => number) {
  const n = Math.round(len * SR);
  const r = rng(graine);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let x = r() * 2 - 1;
    for (const f of filtre) x = f.p(x);
    out[i] = x * env(i / SR);
  }
  return out;
}
export function grosseCaisse() {
  const n = Math.round(0.45 * SR);
  const out = new Float32Array(n);
  let ph = 0;
  const r = rng(7);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (48 + 115 * Math.exp(-t / 0.04))) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t / 0.22) * Math.min(1, t / 0.001) + (t < 0.004 ? (r() - 0.5) * 0.5 * (1 - t / 0.004) : 0);
  }
  return out;
}
export function claque(graine: number) {
  return bruit(0.25, graine, [new Biquad("bp", 1500, 1.2), new Biquad("hp", 600)], (t) => {
    const coups = [0, 0.011, 0.022].reduce((s, d) => s + (t >= d ? Math.exp(-(t - d) / 0.006) : 0), 0) * 0.6;
    return coups + (t >= 0.022 ? Math.exp(-(t - 0.022) / 0.09) : 0);
  });
}
export const charleston = (ouvert: boolean, graine: number) =>
  bruit(ouvert ? 0.35 : 0.08, graine, [new Biquad("hp", 7500), new Biquad("hp", 7500)], (t) => Math.exp(-t / (ouvert ? 0.12 : 0.025)));
export const shaker = (graine: number) =>
  bruit(0.09, graine, [new Biquad("bp", 6000, 1.5)], (t) => Math.min(1, t / 0.012) * Math.exp(-t / 0.03));

// ------------------------------------------------------------------ Réverbération (Freeverb simplifié), calculée sur deux tours
function reverb(bus: Float32Array, etalement: number, piece = 0.82, amorti = 0.3) {
  const N = bus.length;
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => ({ b: new Float32Array(d + etalement), i: 0, f: 0 }));
  const aps = [556, 441, 341, 225].map((d) => ({ b: new Float32Array(d + etalement), i: 0 }));
  const out = new Float32Array(N);
  for (let tour = 0; tour < 2; tour++) {
    for (let n = 0; n < N; n++) {
      const x = bus[n] * 0.015;
      let y = 0;
      for (const c of combs) {
        const v = c.b[c.i];
        c.f = v * (1 - amorti) + c.f * amorti;
        c.b[c.i] = x + c.f * piece;
        c.i = (c.i + 1) % c.b.length;
        y += v;
      }
      for (const a of aps) {
        const v = a.b[a.i];
        a.b[a.i] = y + v * 0.5;
        a.i = (a.i + 1) % a.b.length;
        y = v - y;
      }
      if (tour === 1) out[n] = y;
    }
  }
  return out;
}

/** Mixage final : réverbération, légère saturation douce, crête à −1 dBFS. Renvoie la boucle stéréo (sans fondu). */
function finir(mx: Mix, retour: number) {
  const rl = reverb(mx.rev, 0);
  const rr = reverb(mx.rev, 23);
  const L = new Float32Array(mx.N);
  const R = new Float32Array(mx.N);
  let pk = 0;
  for (let i = 0; i < mx.N; i++) {
    L[i] = mx.L[i] + rl[i] * retour;
    R[i] = mx.R[i] + rr[i] * retour;
    pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  }
  const k = 1.15 / pk;
  let pk2 = 0;
  for (let i = 0; i < mx.N; i++) {
    L[i] = Math.tanh(L[i] * k);
    R[i] = Math.tanh(R[i] * k);
    pk2 = Math.max(pk2, Math.abs(L[i]), Math.abs(R[i]));
  }
  const g = 0.891 / pk2; // −1 dBFS
  for (let i = 0; i < mx.N; i++) {
    L[i] *= g;
    R[i] *= g;
  }
  return { L, R };
}

/** Le motif signature : [note MIDI, début en temps, durée en temps]. */
export const MOTIF: Array<[number, number, number]> = [
  [69, 0, 0.5], // La4
  [74, 0.5, 0.5], // Ré5
  [72, 1, 1], // Do5
  [77, 2, 2], // Fa5
];

// ------------------------------------------------------------------ Version 1 : MÉLANCOLIQUE (Ré mineur, 72 BPM)
export const MELANCOLIQUE = { bpm: 72, mesures: 32 };
export function genererMelancolique() {
  const b = 60 / MELANCOLIQUE.bpm;
  const M = 4 * b;
  const N = Math.round(MELANCOLIQUE.mesures * M * SR);
  const mx = new Mix(N);
  // racine (basse) et voicing de nappe ; v2 = second demi-temps de la mesure (sus4 → majeur)
  const CYCLE: Array<{ r: number; v: number[]; v2?: number[] }> = [
    { r: 38, v: [50, 53, 57, 62] }, // Rém
    { r: 34, v: [50, 53, 57, 58] }, // Sib maj7
    { r: 43, v: [50, 53, 55, 58] }, // Solm7
    { r: 45, v: [50, 52, 55, 57], v2: [49, 52, 55, 57] }, // La7sus4 → La7
    { r: 41, v: [48, 53, 57, 60] }, // Fa
    { r: 36, v: [48, 52, 55, 60] }, // Do
    { r: 34, v: [50, 53, 58, 62] }, // Sib
    { r: 45, v: [50, 52, 57, 62], v2: [49, 52, 57, 61] }, // La sus4 → La
  ];
  // phrases de piano (mélodie) par position dans le cycle : [note, début, durée] en temps
  const REPONSES: Record<number, Array<[number, number, number]>> = {
    1: [[74, 0, 1.5], [72, 1.5, 0.5], [69, 2, 2]],
    3: [[76, 0, 1], [74, 1, 1], [73, 2, 2]],
    5: [[76, 0, 1], [74, 1, 1], [72, 2, 2]],
    6: [[74, 0, 2], [77, 2, 2]],
    7: [[69, 2, 2]],
  };
  const jouer = (phr: Array<[number, number, number]>, t0: number, inst: "piano" | "cloche", vel: number, gain: number, pan: number, envoi: number, oct = 0) => {
    for (const [m, d, l] of phr) {
      const s = inst === "piano" ? piano(m + oct, l * b, vel) : cloche(m + oct, vel);
      mx.add(s, t0 + d * b, gain, pan, envoi);
    }
  };
  for (let k = 0; k < MELANCOLIQUE.mesures; k++) {
    const t0 = k * M;
    const c = CYCLE[k % 8];
    const sec = Math.floor(k / 8); // 0 intro, 1 développement, 2 plein, 3 retour
    const clarte = sec === 2 ? 0.85 : sec === 1 ? 0.6 : 0.45;
    // nappe (une voix par note, réparties dans l'espace)
    const moities = c.v2 ? [[c.v, 0, 2], [c.v2, 2, 2]] as const : [[c.v, 0, 4]] as const;
    for (const [voicing, d, l] of moities)
      voicing.forEach((m, j) => mx.add(nappe(m, l * b, clarte, k * 17 + j + d), t0 + d * b, 0.075, -0.6 + (1.2 * j) / 3, 0.35));
    // basse ronde à partir de la mesure 17
    if (sec === 2) mx.add(basseRonde(c.r, 4 * b), t0, 0.2, 0, 0.05);
    // accompagnement de piano
    const tons = [...c.v, ...c.v.map((m) => m + 12)].sort((x, y) => x - y);
    if (sec === 1 || sec === 2) {
      [0, 2, 3, 4, 5, 4, 3, 2].forEach((ix, j) => mx.add(piano(tons[ix], b * 0.5, 0.3), t0 + j * 0.5 * b, 0.32, 0.25, 0.4));
    } else if ((sec === 0 && k >= 2) || (sec === 3 && k < 30)) {
      mx.add(piano(tons[0], 2 * b, 0.32), t0, 0.32, 0.2, 0.4);
      mx.add(piano(tons[3], 2 * b, 0.28), t0 + 2 * b, 0.32, 0.3, 0.4);
    } else if (sec === 3) {
      mx.add(piano(tons[0], 4 * b, 0.3), t0, 0.32, 0.2, 0.45);
      mx.add(piano(tons[2], 4 * b, 0.26), t0 + 0.02, 0.3, 0.3, 0.45);
    }
    // mélodie : le motif signature revient toutes les 4 mesures (positions 0 et 4 du cycle)
    const pos = k % 8;
    if (pos === 0 || pos === 4) {
      if (sec === 0) jouer(MOTIF, t0, "cloche", 0.55, 0.42, -0.15, 0.55);
      else if (sec === 1) jouer(MOTIF, t0, "piano", 0.62, 0.55, -0.1, 0.4);
      else if (sec === 2) {
        jouer(MOTIF, t0, "piano", 0.66, 0.55, -0.1, 0.4);
        jouer(MOTIF, t0, "cloche", 0.4, 0.25, 0.25, 0.6, 12);
      } else jouer(MOTIF, t0, pos === 0 ? "cloche" : "piano", 0.55, 0.45, -0.1, 0.5);
    } else if (REPONSES[pos] && (sec === 1 || sec === 2)) jouer(REPONSES[pos], t0, "piano", 0.5, 0.5, -0.1, 0.4);
    else if (REPONSES[pos] && sec === 3 && pos === 7) jouer(REPONSES[pos], t0, "cloche", 0.4, 0.35, 0.1, 0.6);
    // cloche de contre-chant (sec. 2) : notes tenues aiguës, très douces
    if (sec === 2 && pos % 2 === 1) mx.add(cloche(c.v[3] + 24, 0.3), t0 + 2 * b, 0.18, 0.5, 0.7);
  }
  return { ...finir(mx, 0.9), N, bpm: MELANCOLIQUE.bpm, mesures: MELANCOLIQUE.mesures };
}

// ------------------------------------------------------------------ Version 2 : RAPIDE (Fa majeur, 124 BPM)
export const RAPIDE = { bpm: 124, mesures: 56 };
/** `bpm` : 124 pour le fichier validé ; la boucle du moteur prend 403200/3250 ≈ 124,06 BPM pour durer exactement 3250 images (108,333 s). */
export function genererRapide(bpm = RAPIDE.bpm) {
  const b = 60 / bpm;
  const M = 4 * b;
  const N = Math.round(RAPIDE.mesures * M * SR);
  const mx = new Mix(N);
  const CYCLE: Array<{ r: number; s: number[] }> = [
    { r: 41, s: [60, 65, 69] }, // Fa
    { r: 38, s: [62, 65, 69] }, // Rém
    { r: 46, s: [62, 65, 70] }, // Sib
    { r: 36, s: [60, 64, 67] }, // Do
    { r: 41, s: [60, 65, 69] }, // Fa
    { r: 45, s: [60, 64, 69] }, // Lam
    { r: 46, s: [62, 65, 70] }, // Sib
    { r: 36, s: [58, 64, 67] }, // Do7
  ];
  // motif signature en croches (même notes, rythme serré et joueur) + réponses
  const MOTIF_R: Array<[number, number, number]> = [[69, 0, 0.5], [74, 0.5, 0.5], [72, 1, 1], [77, 2, 1.5]];
  const REP: Record<number, Array<[number, number, number]>> = {
    1: [[77, 0, 0.5], [76, 0.5, 0.5], [74, 1, 1], [69, 2, 1]],
    2: [[74, 0, 1], [77, 1, 0.5], [74, 1.5, 1], [70, 2.5, 1]],
    3: [[72, 0, 0.5], [76, 0.5, 0.5], [79, 1, 1.5]],
    5: [[76, 0, 0.5], [72, 0.5, 0.5], [69, 1, 0.5], [72, 1.5, 1.5]],
    6: [[74, 0, 0.5], [77, 0.5, 0.5], [82, 1, 1], [81, 2, 1]],
    7: [[76, 0, 0.5], [79, 0.5, 0.5], [82, 1, 0.5], [84, 1.5, 1.5]],
  };
  const r = rng(2024);
  const ck = grosseCaisse();
  // sections de 8 mesures : 0 intro, 1 A, 2 B, 3 pause, 4 A, 5 B, 6 fin (retour à l'intro, enchaîne sur le début)
  for (let k = 0; k < RAPIDE.mesures; k++) {
    const t0 = k * M;
    const c = CYCLE[k % 8];
    const pos = k % 8;
    const sec = Math.floor(k / 8);
    const plein = sec === 1 || sec === 2 || sec === 4 || sec === 5;
    const pause = sec === 3;
    const intro = sec === 0 || sec === 6;
    // batterie
    if (plein || (intro && pos >= 4)) {
      mx.add(ck, t0, 0.85, 0, 0);
      mx.add(ck, t0 + 2 * b, 0.85, 0, 0);
      if (plein && pos % 2 === 1) mx.add(ck, t0 + 2.5 * b, 0.55, 0, 0);
    }
    if (plein || (pause && pos >= 2)) {
      mx.add(claque(k * 2 + 1), t0 + b, 0.42, 0.1, 0.25);
      mx.add(claque(k * 2 + 2), t0 + 3 * b, 0.42, 0.1, 0.25);
    }
    for (let j = 0; j < 8; j++) {
      const ouvert = plein && j === 7;
      if (pause && pos < 6) continue;
      mx.add(charleston(ouvert, k * 8 + j), t0 + j * 0.5 * b, (j % 2 ? 0.16 : 0.11) * (intro && pos < 4 ? 0.7 : 1), j % 2 ? 0.45 : 0.25, 0.05);
    }
    if (sec === 2 || sec === 5) for (let j = 0; j < 16; j++) mx.add(shaker(k * 16 + j), t0 + j * 0.25 * b, j % 4 === 2 ? 0.12 : 0.07, -0.4, 0);
    // roulement de caisse claire avant les reprises (dernière mesure de la pause)
    if (pause && pos === 7) for (let j = 0; j < 16; j++) mx.add(claque(900 + j), t0 + j * 0.25 * b, 0.1 + 0.25 * (j / 15), 0.05, 0.2);
    // basse rebondissante
    if (!(intro && pos < 2) && !(pause && pos < 4)) {
      const motifB: Array<[number, number, number]> = [[0, 0, 0.6], [0.75, 0, 0.3], [1.5, 12, 0.45], [2, 0, 0.6], [2.75, 7, 0.3], [3.5, 12, 0.45]];
      for (const [d, o, l] of motifB) mx.add(bassePluck(c.r + o, l * b, 0.9 + 0.1 * r()), t0 + d * b, 0.42, 0, 0);
    }
    // accords staccato à contretemps
    if (plein || intro) for (const d of [0.5, 1.5, 2.5, 3.5]) mx.add(stab(c.s, 1), t0 + d * b, plein ? 0.16 : 0.1, 0.3, 0.2);
    // nappe très discrète pendant la pause
    if (pause) c.s.forEach((m, j) => mx.add(nappe(m, 4 * b, 0.5, 500 + k * 7 + j), t0, 0.05, -0.5 + j * 0.5, 0.4));
    // lead : motif signature toutes les 4 mesures, réponses ailleurs
    const oct = sec === 2 || sec === 5 ? 12 : 0;
    if (pos === 0 || pos === 4) {
      for (const [m, d] of MOTIF_R) {
        if (pause) mx.add(cloche(m + 12, 0.5), t0 + d * 2 * b, 0.34, -0.2, 0.5); // motif ralenti à la cloche pendant la pause
        else mx.add(marimba(m + oct, 0.9), t0 + d * b, 0.5, -0.15, 0.2);
      }
      if (oct && !pause) for (const [m, d] of MOTIF_R) mx.add(cloche(m, 0.35), t0 + d * b, 0.2, 0.3, 0.4);
    } else if (REP[pos] && !pause) {
      for (const [m, d] of REP[pos]) mx.add(marimba(m, intro ? 0.65 : 0.75), t0 + d * b, 0.42, -0.15, 0.2);
    }
    // contre-chant pizzicato (sections B)
    if (sec === 2 || sec === 5) for (const d of [1, 3]) mx.add(marimba(c.s[2] + 12, 0.45), t0 + (d + 0.5) * b, 0.22, 0.45, 0.25);
  }
  return { ...finir(mx, 0.45), N, bpm, mesures: RAPIDE.mesures };
}
