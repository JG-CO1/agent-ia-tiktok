/**
 * « Reggae » — bande son. Musique ORIGINALE 100 % synthétisée (src/audio/synth-reggae.ts) : reggae one drop à 75 BPM (battement 0,8 s,
 * mesure 3,2 s), la mineur, Am | Dm | G | C sur 4 mesures. Toutes les pistes (« stems ») sont des boucles de 12,8 s calées sur la même
 * grille t = 0 : on les joue par TUILES de 12,8 s (t = 0, 12,8, 25,6…) — jamais en `boucle` — parce que Remotion REMET À ZÉRO l'enveloppe
 * de volume d'un son bouclé à chaque tour (loopVolumeCurveBehavior = « repeat ») ; une tuile = un son non bouclé dont l'enveloppe est exacte.
 * Chaque tuile est allumée/éteinte par une courbe de présence (par piste) × un niveau général × le DUCKING sur la voix (mots du minutage).
 * Tous les instants viennent des mots (jamais de temps fixes) ; les entrées de la musique tombent sur la grille de battements (0,8 s).
 *
 * Plan sonore (voir aussi le rapport) :
 *   scène 1-2 : basse + skank dès 0,00 s, batterie one drop dès la scène 2 · scène 3 : reggae étouffé (voisin en larmes), enceinte qui
 *   s'allume (« allumée »), montée puis FLASH sonore sur la mesure suivant « commencé » · scène 4 : ~110 %, accent sur « aspirateur » ·
 *   « perdu » : COUPURE TOTALE nette de toute la musique, pluie · scène 6 : basse sourde + guitare étouffée, porte, néon · scène 7 :
 *   crescendo depuis les basses, plein reggae à « silhouettes » · scène 8 : ~50 %, pad mineur, reggae étouffé ; vinyle qui freine sur
 *   « certaines ne dansaient plus » · « Soudain » : tension, pattes ; 0,55 s de SILENCE ; retour explosif sur le temps le plus proche
 *   de « C'était mon chien » ; à « la basse » : version festive (thème du chien, cuivres, percussions) ; ARRÊT NET à « Et vous »,
 *   claquement du gel, queue de salle, nappe très douce jusqu'à la fin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";

const R = (n: string) => `sfx/reggae/${n}.wav`;
const FPS = 30;
const BAT = 0.8; // battement (75 BPM)
const BOUCLE = 12.8; // 4 mesures
const HUIT = BAT / 2;
const EPS = 1e-4;

// ------------------------------------------------------------------ Outils
type Pt = [number, number];
/** Interpolation linéaire par morceaux ; avant le 1er point / après le dernier : valeur du bord. */
function lire(c: Pt[], t: number): number {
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
/** Échelon net de `a` à `b` à l'instant `t` (même instant : la valeur `b` s'applique dès la trame t). */
const ech = (t: number, a: number, b: number): Pt[] => [[t - EPS, a], [t, b]];
/** Rampe de (t0, v0) à (t1, v1). */
const ramp = (t0: number, v0: number, t1: number, v1: number): Pt[] => [[t0, v0], [t1, v1]];
const imageAvant = (t: number) => Math.floor(t * FPS + 1e-6) / FPS;
const grille = (t: number, pas = BAT) => Math.ceil((t - 1e-6) / pas) * pas;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

type Mots = Minutage["mots"];
/** Début du `nth`-ième mot de la scène `scene` dont le texte (sans ponctuation ni accents) vaut `texte` ; repli : mot k du minutage. */
function trouver(m: Minutage, d: DonneesConte, scene: number, texte: string, repliK: number, nth = 0): number {
  const l = m.mots.filter((w) => w.scene === scene && norm(w.texte) === norm(texte));
  return l[nth]?.debut ?? d.mot(scene, repliK);
}
function finMot(m: Minutage, scene: number, texte: string, repli: number): number {
  const l = m.mots.filter((w) => w.scene === scene && norm(w.texte) === norm(texte));
  return l[0]?.fin ?? repli;
}

/** Présence de la voix, lissée (attaque rapide, relâchement lent) : 0 = silence, 1 = parole. Une valeur par image. */
function presenceVoix(mots: Mots, nbImages: number): Float32Array {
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

type Piste = {
  src: string;
  /** gain nominal de la piste (0-1) */
  gain: number;
  /** présence 0..1 au cours du temps */
  c: Pt[];
  /** profondeur du ducking sur la voix (0 = aucun, 0.4 = −4,4 dB) */
  duck: number;
};

export function sonsReggae(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const finVideo = d.fin;
  const nbImages = Math.ceil(finVideo * FPS) + 2;
  const voix = presenceVoix(m.mots, nbImages);
  const duckAt = (t: number) => voix[Math.max(0, Math.min(nbImages - 1, Math.round(t * FPS)))];
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const s: Son[] = [];

  // ---------------------------------------------------------------- Instants (tous issus des mots)
  const tAllumee = trouver(m, d, 2, "allumée", 14);
  const tCommence = trouver(m, d, 2, "commencé", 21);
  const tFlash = grille(tCommence - 0.1, BAT * 4); // la mesure qui suit « reggae a commencé » (16,0 s)
  const tAspi = trouver(m, d, 3, "aspirateur", 7);
  const tDanse = trouver(m, d, 3, "dansait", 4);
  const tPerdu = imageAvant(trouver(m, d, 4, "perdu", 4)); // coupure totale
  const tChien = trouver(m, d, 4, "chien", 6);
  const tDeva = trouver(m, d, 4, "dévasté", 8);
  const tLance = trouver(m, d, 4, "lancé", 10);
  const tPlaylist = trouver(m, d, 4, "playlist", 12);
  const tVieille = trouver(m, d, 5, "vieille", 11);
  const tSilh = trouver(m, d, 6, "silhouettes", 7);
  const tDJ = trouver(m, d, 7, "DJ", 1);
  const tCertaines = trouver(m, d, 7, "certaines", 22);
  const iCert = m.mots.findIndex((w) => w.scene === 7 && norm(w.texte) === "certaines");
  const tNe = m.mots[iCert + 1]?.debut ?? d.mot(7, 23); // « ne » de « certaines ne dansaient plus »
  const tBrake = imageAvant(Math.max(tCertaines + 0.2, tNe));
  const tSoudain = trouver(m, d, 8, "Soudain", 0);
  const tSilhouette = trouver(m, d, 8, "silhouette", 3);
  const tCetait = trouver(m, d, 8, "C'était", 6);
  const tRet = grille(tCetait - 0.06); // retour explosif sur le temps le plus proche (44,8 s)
  const tSilence0 = imageAvant(tRet - 0.55);
  const tQueue = trouver(m, d, 8, "queue", 12);
  const tBasse = trouver(m, d, 8, "basse", 17);
  const tFest = grille(tBasse - 0.1); // la version festive entre sur le temps (47,2 s)
  const tEtVous = imageAvant(trouver(m, d, 8, "Et", 32)); // début de la question finale : arrêt net

  // ---------------------------------------------------------------- Niveau général
  // Valeurs réglées à la MESURE (voir le rapport) : 100 % = musique 12 LU sous la voix (LUFS momentané moyen sur la scène) ; chaque valeur
  // est exprimée en « multiplicateur de gain » car les pistes allumées diffèrent d'une scène à l'autre (le brief : 80 % scènes 2-3, 110 %
  // scène 4, 50 % scène 8, ~120 % final festif).
  const NIV = { s1: 1.24, s2: 0.75, s3: 0.58, flash: 0.85, s4: 1.02, s5: 1.0, s6: 0.8, s7a: 0.7, s7b: 0.95, s8: 0.36, s9a: 0.8, ret: 1.3, fest: 0.78 };
  const M: Pt[] = [
    [0, NIV.s1], [sc(1) - 0.01, NIV.s1], [sc(1) + 0.4, NIV.s2], [sc(2) - 0.01, NIV.s2], ...ech(sc(2), NIV.s2, NIV.s3), // scène 1, 2, 3
    ...ech(tFlash, NIV.s3, NIV.flash), [sc(3) + 1.2, NIV.s4], [sc(4) - 0.01, NIV.s4], [sc(4) + 0.6, NIV.s5], // flash, scène 4, scène 5
    [sc(5) - 0.01, NIV.s5], ...ech(sc(5), NIV.s5, NIV.s6), [sc(6) - 0.01, NIV.s6], // scène 6 : mystère
    ...ech(sc(6), NIV.s6, NIV.s7a), [tSilh - 0.02, NIV.s7a], ...ech(tSilh, NIV.s7a, NIV.s7b), [sc(7) - 0.01, NIV.s7b], // scène 7 : crescendo
    ...ech(sc(7), NIV.s7b, NIV.s8), [tBrake, NIV.s8], // scène 8
    ...ech(tSoudain, NIV.s8, NIV.s9a), [tSilence0, NIV.s9a], ...ech(tRet, NIV.s9a, NIV.ret), [tFest - 0.01, NIV.ret], ...ech(tFest, NIV.ret, NIV.fest), // scène 9
    [tEtVous - 0.01, NIV.fest], ...ech(tEtVous, NIV.fest, 0),
  ];

  // ---------------------------------------------------------------- Courbes de présence par piste
  const pre = sc(2); // début du voisin en larmes : reggae étouffé
  const tHum = tAllumee; // l'enceinte s'allume : tout retombe, puis remonte
  const tReggae = trouver(m, d, 2, "reggae", 19); // « du reggae a commencé » : la musique revient par le grave
  const tDrums = grille(sc(1) - 0.05); // batterie one drop dès la scène 2 (4,0 s)
  const t7a = grille(sc(6) + 0.55);
  const tSkank7 = grille(tSilh + 0.2, BAT * 4); // skank clair à la mesure (32,0 s)
  const tOrg7 = grille(tSkank7 + 1.0); // orgue deux temps après le skank (33,6 s)

  const pistes: Piste[] = [
    // --- basse ronde
    { src: R("stem-basse"), gain: 0.77, duck: 0.28, c: [
      [0, 1], ...ech(pre, 1, 0), ...ech(tFlash, 0, 1), ...ech(tPerdu, 1, 0),
      ...ech(tSilh, 0, 1), ...ech(sc(7), 1, 0),
      ...ech(tRet, 0, 1), ...ech(tEtVous, 1, 0),
    ] },
    // --- basse étouffée : scène 3 (derrière le mur), montée vers le flash, crescendo de la scène 7, scène 8
    { src: R("stem-basse-sourde"), gain: 0.77, duck: 0.28, c: [
      [0, 0], ...ech(pre, 0, 0.9), ...ech(tHum, 0.9, 0.25), ...ramp(tHum + 0.5, 0.25, tFlash - 0.02, 1), ...ech(tFlash, 1, 0),
      ...ech(sc(6), 0, 0), ...ramp(sc(6), 0, tSilh - 0.02, 1), ...ech(tSilh, 1, 0),
      ...ech(sc(7), 0, 0.8), ...ech(tBrake, 0.8, 0),
    ] },
    // --- batterie one drop
    { src: R("stem-batterie"), gain: 0.7, duck: 0.22, c: [
      [0, 0], ...ech(tDrums, 0, 1), ...ech(pre, 1, 0), ...ech(tFlash, 0, 1), ...ech(tPerdu, 1, 0),
      ...ech(tSilh, 0, 1), ...ech(sc(7), 1, 0),
      ...ech(tRet, 0, 1), ...ech(tEtVous, 1, 0),
    ] },
    { src: R("stem-batterie-sourde"), gain: 0.7, duck: 0.25, c: [
      [0, 0], ...ech(pre, 0, 0.8), ...ech(tHum, 0.8, 0), ...ramp(tReggae, 0, tFlash - 0.02, 0.9), ...ech(tFlash, 0.9, 0),
      ...ech(t7a, 0, 0), ...ramp(t7a, 0, tSilh - 0.02, 0.9), ...ech(tSilh, 0.9, 0),
      ...ech(sc(7), 0, 0.8), ...ech(tBrake, 0.8, 0),
    ] },
    // --- skank (guitare sur les contretemps)
    { src: R("stem-skank"), gain: 0.77, duck: 0.4, c: [
      [0, 1], ...ech(pre, 1, 0), ...ech(tFlash, 0, 1), ...ech(tPerdu, 1, 0),
      ...ech(tSkank7, 0, 1), ...ech(sc(7), 1, 0),
      ...ech(tRet, 0, 1), ...ech(tEtVous, 1, 0),
    ] },
    { src: R("stem-skank-sourd"), gain: 0.77, duck: 0.4, c: [
      [0, 0], ...ech(pre, 0, 0.8), ...ech(tHum, 0.8, 0), ...ech(tReggae, 0, 0.9), ...ech(tFlash, 0.9, 0),
      ...ech(sc(5) + 1.0, 0, 0), ...ramp(sc(5) + 1.0, 0, sc(6), 0.7), ...ramp(tSilh - 0.5, 0.7, tSkank7, 0.9), ...ech(tSkank7, 0.9, 0),
      ...ech(sc(7), 0, 0.9), ...ech(tBrake, 0.9, 0),
    ] },
    // --- orgue bubble
    { src: R("stem-orgue"), gain: 0.7, duck: 0.4, c: [
      [0, 0], ...ech(tDrums, 0, 1), ...ech(pre, 1, 0), ...ech(tFlash, 0, 1), ...ech(tPerdu, 1, 0),
      ...ech(tOrg7, 0, 1), ...ech(sc(7), 1, 0),
      ...ech(tRet, 0, 1), ...ech(tEtVous, 1, 0),
    ] },
    // --- dub : échos seuls (couleur « salle ») — scène 7 et final
    { src: R("stem-dub"), gain: 0.7, duck: 0.4, c: [
      [0, 0], ...ech(tOrg7, 0, 0.9), ...ech(sc(7), 0.9, 0), ...ech(tRet, 0, 0.9), ...ech(tEtVous, 0.9, 0),
    ] },
    // --- festif : thème du chien, cuivres, percussions
    { src: R("stem-theme"), gain: 0.7, duck: 0.45, c: [[0, 0], ...ech(tFest, 0, 1), ...ech(tEtVous, 1, 0)] },
    { src: R("stem-cuivres"), gain: 0.7, duck: 0.45, c: [[0, 0], ...ech(tFest, 0, 1), ...ech(tEtVous, 1, 0)] },
    { src: R("stem-perc"), gain: 0.7, duck: 0.35, c: [[0, 0], ...ech(tFest - 2 * BAT, 0, 0.5), ...ech(tFest, 0.5, 1), ...ech(tEtVous, 1, 0)] },
    // --- mystérieux : basse sourde et pad mineur
    { src: R("stem-mystere-basse"), gain: 0.77, duck: 0.3, c: [
      [0, 0], ...ramp(sc(5) + 0.05, 0, sc(5) + 1.4, 0.9), ...ramp(tSilh - 1.2, 0.9, tSilh - 0.02, 0), ...ech(tSilh, 0, 0),
      ...ramp(tSoudain + 0.2, 0, tSoudain + 1.4, 0.7), ...ech(tSilence0, 0.7, 0),
    ] },
    { src: R("stem-mystere-pad"), gain: 0.7, duck: 0.4, c: [
      [0, 0], ...ramp(sc(5) + 0.6, 0, sc(5) + 2.0, 0.55), ...ramp(sc(6) + 0.4, 0.55, sc(6) + 1.6, 0.2), ...ech(tSilh - 0.02, 0.2, 0),
      ...ech(sc(7), 0, 0), ...ramp(sc(7), 0, sc(7) + 0.5, 1.0), ...ech(tBrake, 1.0, 0),
      ...ramp(tSoudain + 0.1, 0, tSoudain + 0.9, 0.6), ...ech(tSilence0, 0.6, 0),
    ] },
  ];

  // ---------------------------------------------------------------- Tuiles de 12,8 s
  const nbTuiles = Math.ceil(finVideo / BOUCLE);
  for (const p of pistes) {
    for (let k = 0; k < nbTuiles; k++) {
      const T0 = k * BOUCLE;
      const nF = Math.min(Math.round(BOUCLE * FPS), Math.ceil((finVideo - T0) * FPS));
      const fact = new Float32Array(nF + 1);
      for (let f = 0; f <= nF; f++) {
        const t = T0 + f / FPS;
        fact[f] = Math.min(0.98 / p.gain, Math.max(0, lire(p.c, t) * lire(M, t) * (1 - p.duck * duckAt(t))));
      }
      // continuités actives (une image active = volume arrondi par Remotion à 1/97 non nul), reliées si le trou fait < 0,5 s
      const actif = (f: number) => p.gain * fact[f] * 97 >= 0.5;
      const runs: Array<[number, number]> = [];
      for (let f = 0; f < nF; f++) {
        if (!actif(f)) continue;
        const last = runs[runs.length - 1];
        if (last && f - last[1] <= 15) last[1] = f + 1;
        else runs.push([f, f + 1]);
      }
      for (const [fa, fb] of runs) {
        // enveloppe : points aux images, sans les points alignés (l'interpolation de Remotion reste exacte)
        const pts: Array<[number, number]> = [];
        for (let f = 0; f <= fb; f++) {
          const v = f < fa ? 0 : Math.round(fact[f] * 1000) / 1000;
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
        s.push({ src: p.src, t: T0, volume: p.gain, duree: fb / FPS, enveloppe: pts });
      }
    }
  }

  // ---------------------------------------------------------------- Bruitages (ancrés sur les mots)
  const hit = (src: string, t: number, volume: number, duree = 3, enveloppe?: Array<[number, number]>) => s.push({ src, t: Math.max(0, t), volume, duree, ...(enveloppe ? { enveloppe } : {}) });

  // scène 1 : coup de grave à 0,00 s (le reggae est déjà là)
  hit(R("intro-boom"), 0, 0.16, 1.0);

  // scène 2 : foule qui se déhanche sur les temps, notes flottantes sur les contretemps
  hit(R("foule-danse"), tDrums, 0.17, 6.4);
  {
    const notes = ["a", "c", "b", "d", "c", "a", "b"];
    notes.forEach((n, i) => hit(R(`plink-${n}`), grille(sc(1) + 0.5 + i * 0.85, HUIT) + 0.022, 0.1, 1.4));
  }

  // scène 3 : l'enceinte s'allume (clac + ronflement), la musique revient par le grave, montée puis FLASH sur la mesure
  hit(R("enceinte-on"), tAllumee - 0.04, 0.15, 2.4);
  hit(R("montee-flash"), tFlash - 1.4, 0.085, 1.4);
  hit(R("flash"), tFlash, 0.24, 2.0);

  // scène 4 : aspirateur (moteur en rythme, tuyau), accent sur « aspirateur »
  hit(R("aspirateur"), grille(sc(3), HUIT), 0.24, 3.2, [[0, 1], [2.7, 1], [3.1, 0]]);
  hit(R("tuyau"), tDanse + 0.12, 0.09, 0.5);
  hit(R("boing"), tAspi - 0.02, 0.16, 0.8);
  hit(R("chute-basse"), tAspi - 0.02, 0.15, 0.9);
  hit(R("tuyau"), tAspi + 0.6, 0.07, 0.5);

  // scène 5 : après la coupure — pluie, gouttes, tonnerre lointain, laisse, téléphone, puis RIEN
  {
    const t0 = tPerdu + 0.45;
    const dur = Math.max(2, sc(5) + 1.5 - t0);
    hit(R("pluie"), t0, 0.22, dur, [[0, 0.9], [dur - 1.2, 0.9], [dur, 0]]);
    hit(R("goutte-a"), tPerdu + 1.5, 0.1, 0.5);
    hit(R("goutte-b"), tPerdu + 2.9, 0.12, 0.5);
    hit(R("goutte-c"), tPerdu + 4.1, 0.09, 0.5);
    hit(R("goutte-a"), tPerdu + 5.0, 0.08, 0.5);
    hit(R("tonnerre"), tDeva - 0.6, 0.1, 3.8);
    hit(R("laisse"), tChien + 0.15, 0.22, 1.0);
    hit(R("laisse"), tDeva + 0.7, 0.12, 1.0);
    hit(R("tel-tap"), tLance + 0.05, 0.13, 0.2);
    hit(R("tel-bip"), tPlaylist + 0.02, 0.12, 0.45);
  }

  // scène 6 : escalier (pas), néon, porte métallique qui grince puis claque
  {
    for (let i = 0; i < 5; i++) hit(R(i % 2 ? "pas-b" : "pas-a"), sc(5) + 0.55 + i * 0.52, 0.075 - i * 0.006, 0.4);
    hit(R("neon"), sc(5) + 0.3, 0.054, 4.6);
    const dG = Math.max(0.8, sc(6) - tVieille);
    hit(R("porte-grince"), tVieille, 0.15, dG, [[0, 1], [dG - 0.35, 1], [dG, 0]]);
    hit(R("porte-clac"), sc(6) - 0.05, 0.24, 0.7);
  }

  // scène 7 : foule dansante étouffée sur les temps, stroboscopes à la révélation des silhouettes
  {
    const t0 = grille(sc(6) + 0.3);
    const dur = Math.max(1, tBrake - t0);
    const a = sc(7) - t0;
    hit(R("foule-sourde"), t0, 0.33, dur, [[0, 0.3], [Math.min(2.2, a), 1], [a, 1], [a + 0.05, 0.55], [dur - 0.03, 0.55], [dur, 0]]);
    hit(R("strobe"), grille(tSilh - 0.05, HUIT), 0.32, Math.min(3.4, sc(7) - grille(tSilh - 0.05, HUIT) + 0.2));
  }

  // scène 8 : scratch du DJ, puis le vinyle qui freine sur « certaines ne dansaient plus » (silence net)
  hit(R("scratch"), tDJ, 0.19, 0.55);
  hit(R("vinyle-frein"), tBrake, 0.13, 1.4);

  // scène 9 : pattes qui approchent, SILENCE, retour explosif, pattes qui bondissent, souffle, aboiements, queue qui bat au rythme de la basse
  {
    const t1 = Math.max(tSoudain + 0.3, tSilence0 - 0.06 - 5 * 0.18);
    for (let i = 0; i < 6; i++) hit(R(i % 2 ? "patte-b" : "patte-a"), t1 + i * 0.18, 0.026 + i * 0.004, 0.2);
    hit(R("retour-boom"), tRet, 0.2, 2.8);
    hit(R("pattes-course"), tRet + 0.12, 0.28, 1.6);
    hit(R("jappement"), tCetait + 0.55, 0.14, 0.75);
    hit(R("halete"), tQueue - 0.5, 0.056, 1.5);
    hit(R("jappement"), tFest + 0.9, 0.1, 0.75);
    for (let b = tQueue; b < tEtVous - 0.5; b += BAT) {
      const tb = grille(b - 0.05);
      hit(R("queue-a"), tb, 0.05, 0.22);
      hit(R("queue-b"), tb + 0.11, 0.045, 0.22);
    }
    hit(R("pattes-course"), tFest + BAT * 4, 0.16, 1.6);
  }

  // final : ARRÊT NET de la musique à « Et vous » — claquement du gel, confettis (très bas), queue de salle, nappe très douce
  hit(R("claquement"), tEtVous - 0.02, 0.33, 0.8);
  hit(R("confettis"), tEtVous + 0.02, 0.07, 2.8);
  hit(R("queue-salle"), tEtVous, 0.12, 2.6);
  {
    const t0 = tEtVous + 0.9;
    hit(R("nappe-fin"), t0, 0.06, Math.max(1, finVideo - t0));
  }

  return s.filter((x) => x.t >= 0 && (x.duree ?? 1) > 0.05);
}
