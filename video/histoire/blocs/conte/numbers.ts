/**
 * Mécanique commune de la bande son « Numbers » (vidéos ecole-diapason et regle-toise) : lecture des mots du minutage, présence de la voix
 * (ducking), courbes de niveau, et pistes (stems de 8 mesures = 626 images, ambiances) jouées par TUILES : une tuile est un son NON bouclé
 * dont l'enveloppe de volume est exacte (une valeur par image), ce qui reste correct quel que soit le comportement de la courbe de volume
 * d'un son bouclé. Tous les instants viennent des mots (jamais de temps fixes). Les sons ponctuels portent, si on le demande, le même ducking.
 * Les fichiers audio sont générés par src/audio/synth-numbers.ts (+ synth-ecole.ts, synth-toise.ts).
 */
import type { Minutage } from "../decoupage";
import type { Son } from "../minuit/sons";
import type { DonneesConte } from "./lib";
import DUREES from "./numbers-durees.json";

export const FPS = 30;
export const BOUCLE_IMAGES = 626;
export const BOUCLE = BOUCLE_IMAGES / FPS; // 8 mesures : 20,8667 s
export const BAT = BOUCLE / 32; // 0,65208 s (92,01 BPM)
export const MESURE = BAT * 4;
export const HUIT = BAT / 2;
export const EPS = 1e-4;

export const NUM = (n: string) => `sfx/numbers/${n}.wav`;
export const STEM = (n: string) => `sfx/numbers/stem-${n}.wav`;
/** Ancienne musique « Numbers » (vidéos déjà livrées, lots 9 à 30) : gain de l'époque, 0,30. Le réglage EN VIGUEUR est celui de la musique
 *  de marque : NIVEAU_MUSIQUE = 0,40 dans ./marque (consigne permanente du 26/12/2026). */
export const NIVEAU_MUSIQUE = 0.3;
/** Durée (s) d'un fichier généré (manifeste écrit par les scripts gen-sfx-*). */
export const duree = (src: string) => (DUREES as Record<string, number>)[src] ?? 3;

// ------------------------------------------------------------------ Courbes
export type Pt = [number, number];
/** Interpolation linéaire par morceaux ; hors bornes : valeur du bord. */
export function lire(c: Pt[], t: number): number {
  if (!c.length) return 0;
  if (t <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) {
    if (t <= c[i][0]) {
      const [t0, v0] = c[i - 1];
      const [t1, v1] = c[i];
      return t1 - t0 < 1e-9 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return c[c.length - 1][1];
}
/** Courbe : points (interpolés) ou fonction du temps. */
export type Courbe = Pt[] | ((t: number) => number);
export const val = (c: Courbe, t: number) => (typeof c === "function" ? c(t) : lire(c, t));
/** Échelon net de `a` à `b` à l'instant `t`. */
export const ech = (t: number, a: number, b: number): Pt[] => [[t - EPS, a], [t, b]];
export const ramp = (t0: number, v0: number, t1: number, v1: number): Pt[] => [[t0, v0], [t1, v1]];
export const imageAvant = (t: number) => Math.floor(t * FPS + 1e-6) / FPS;
/** Prochain instant (≥ t) de la grille de battements. */
export const grille = (t: number, pas = BAT) => Math.ceil((t - 1e-6) / pas) * pas;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/** Début du `nth`-ième mot de la scène (indice 0…8) dont le texte (sans ponctuation ni accents) vaut `texte` ; repli : mot k du minutage. */
export function trouver(m: Minutage, d: DonneesConte, scene: number, texte: string, repliK: number, nth = 0): number {
  const l = m.mots.filter((w) => w.scene === scene && norm(w.texte) === norm(texte));
  return l[nth]?.debut ?? d.mot(scene, repliK);
}
export function finMot(m: Minutage, scene: number, texte: string, repli: number, nth = 0): number {
  const l = m.mots.filter((w) => w.scene === scene && norm(w.texte) === norm(texte));
  return l[nth]?.fin ?? repli;
}

/** Présence de la voix, lissée (attaque rapide, relâchement lent) : 0 = silence, 1 = parole. Une valeur par image. */
export function presenceVoix(mots: Minutage["mots"], nbImages: number): Float32Array {
  const raw = new Uint8Array(nbImages);
  for (const w of mots) {
    const a = Math.max(0, Math.floor((w.debut - 0.06) * FPS));
    const b = Math.min(nbImages - 1, Math.ceil((w.fin + 0.14) * FPS));
    for (let f = a; f <= b; f++) raw[f] = 1;
  }
  const p = new Float32Array(nbImages);
  let y = 0;
  const ka = 1 - Math.exp(-1 / FPS / 0.05);
  const kr = 1 - Math.exp(-1 / FPS / 0.4);
  for (let f = 0; f < nbImages; f++) {
    y += (raw[f] - y) * (raw[f] > y ? ka : kr);
    p[f] = y;
  }
  return p;
}

// ------------------------------------------------------------------ Chef d'orchestre
export type Chef = {
  /** fin de la vidéo (s) */
  fin: number;
  sons: Son[];
  /** présence de la voix 0..1 à l'instant t */
  voix: (t: number) => number;
  /** piste jouée par tuiles (période = `periode`, à partir de `t0`) ; `c` = présence (0..1) ; `niveau` = multiplicateur général (facultatif) */
  piste: (src: string, gain: number, duck: number, c: Courbe, o?: { niveau?: Pt[]; t0?: number; periode?: number; t1?: number }) => void;
  /** son ponctuel ; `duck` > 0 : baisse sous la voix ; `fade` : fondu de sortie (s) ; `env` : enveloppe supplémentaire (secondes depuis le début du son) */
  hit: (src: string, t: number, vol: number, o?: { duree?: number; duck?: number; fade?: number; env?: Pt[] }) => void;
  /** début de la dernière phrase prononcée (s) : la musique se coupe juste avant, sauf chute choisie (./marque) */
  derniere: number;
};

export function chef(m: Minutage, d: DonneesConte): Chef {
  const fin = d.fin;
  const nbImages = Math.ceil(fin * FPS) + 2;
  const voixP = presenceVoix(m.mots, nbImages);
  const voix = (t: number) => voixP[Math.max(0, Math.min(nbImages - 1, Math.round(t * FPS)))];
  const sons: Son[] = [];

  /** Enveloppe (points aux images, sans les points alignés) d'un facteur `fact(f)` sur les images fa..fb d'un son qui démarre à T0. */
  function enveloppe(T0: number, fa: number, fb: number, fact: (f: number) => number): Array<[number, number]> {
    const pts: Array<[number, number]> = [];
    for (let f = 0; f <= fb; f++) {
      const v = f < fa ? 0 : Math.round(fact(f) * 1000) / 1000;
      const n = pts.length;
      if (n >= 2) {
        const [x0, y0] = pts[n - 2];
        const [x1, y1] = pts[n - 1];
        if (Math.abs(y0 + ((y1 - y0) * (f / FPS - x0)) / (x1 - x0) - v) < 0.0006) {
          pts[n - 1] = [f / FPS, v];
          continue;
        }
      }
      pts.push([f / FPS, v]);
    }
    return pts;
  }

  const piste: Chef["piste"] = (src, gain, duck, c, o = {}) => {
    const periode = o.periode ?? BOUCLE;
    const t0 = o.t0 ?? 0;
    const t1 = Math.min(o.t1 ?? fin, fin);
    const nbT = Math.ceil((t1 - t0) / periode);
    for (let k = 0; k < nbT; k++) {
      const T0 = Math.round((t0 + k * periode) * FPS) / FPS;
      const nF = Math.min(Math.round(periode * FPS), Math.ceil((t1 - T0) * FPS));
      if (nF < 2) continue;
      const fact = new Float32Array(nF + 1);
      for (let f = 0; f <= nF; f++) {
        const t = T0 + f / FPS;
        const niv = o.niveau ? lire(o.niveau, t) : 1;
        fact[f] = Math.min(0.98 / gain, Math.max(0, val(c, t) * niv * (1 - duck * voix(t))));
      }
      // continuités actives (volume arrondi par Remotion à 1/97 : non nul), reliées si le trou fait < 0,5 s
      const actif = (f: number) => gain * fact[f] * 97 >= 0.5;
      const runs: Array<[number, number]> = [];
      for (let f = 0; f < nF; f++) {
        if (!actif(f)) continue;
        const last = runs[runs.length - 1];
        if (last && f - last[1] <= 15) last[1] = f + 1;
        else runs.push([f, f + 1]);
      }
      for (const [fa, fb] of runs) sons.push({ src, t: T0, volume: gain, duree: fb / FPS, enveloppe: enveloppe(T0, fa, fb, (f) => fact[f]) });
    }
  };

  const hit: Chef["hit"] = (src, t, vol, o = {}) => {
    const T0 = Math.max(0, Math.round(t * FPS) / FPS);
    const dMax = Math.max(0.1, Math.min(o.duree ?? duree(src), fin - T0));
    const nF = Math.max(1, Math.ceil(dMax * FPS));
    const duck = o.duck ?? 0;
    const fade = o.fade ?? 0;
    if (!duck && !fade && !o.env) {
      if (dMax > 0.05) sons.push({ src, t: T0, volume: vol, duree: dMax });
      return;
    }
    const fact = (f: number) => {
      const u = f / FPS;
      let v = 1 - duck * voix(T0 + u);
      if (fade > 0) v *= Math.max(0, Math.min(1, (dMax - u) / fade));
      if (o.env) v *= lire(o.env, u);
      return Math.max(0, Math.min(0.98 / vol, v));
    };
    sons.push({ src, t: T0, volume: vol, duree: dMax, enveloppe: enveloppe(T0, 0, nF, fact) });
  };

  let k = m.mots.length - 1;
  while (k > 0 && m.mots[k - 1].scene === m.mots[k].scene && !/[.?!…]\s*»?$/.test(m.mots[k - 1].texte.trim())) k--;
  const derniere = m.mots[k]?.debut ?? fin;

  return { fin, sons, voix, piste, hit, derniere };
}

/** Sons valides (début ≥ 0, durée > 0,05 s). */
export const valides = (s: Son[]) => s.filter((x) => x.t >= 0 && (x.duree ?? 1) > 0.05);
