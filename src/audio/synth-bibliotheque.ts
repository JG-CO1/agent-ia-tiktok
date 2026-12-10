/**
 * Bruitages de « Chaque livre te vole un mot » (bibliothèque) : 100 % synthétisés (déterministes, aucun échantillon externe), jamais de chanson ni de paroles.
 * Grande salle feutrée (rumeur + horloge, boucles), pas sur parquet, lourde porte, livre qu'on tire d'un rayon, livre qui s'ouvre / se ferme,
 * page qui se détache et s'envole, mot qui s'éteint (souffle cristallin descendant), points de suspension, recul, vieux livre,
 * lignes qui tremblent, lanterne, plume qui gratte (souvenir), pages tournées, mots de la dernière page, lettres d'or, livres qui s'éveillent,
 * histoire qui prend vie, carillon doux montant, note et accord dorés.
 * Générés par `npx tsx scripts/gen-sfx-bibliotheque.ts` dans video/public/sfx/bibliotheque/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, reverbe, filtreBande, periodique,
  cloche, PARTIELS_CHAUDE, piano, nappe, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
function bruitBlanc(n: number, seed: number) {
  const r = rng(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}

// ------------------------------------------------------------------ La salle
/** Pas sur parquet : talon mat, léger craquement de bois. */
function pas(v: number) {
  const b = buf(0.32);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 128 : 112) * (1 + 0.35 * expo(t, 0.02)), t) * expo(t, 0.045) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.05, 36101 + v, () => (v ? 1900 : 1600), 1.8, (t) => expo(t, 0.012)), 0, 0.5);
  ajouter(b, bande(0.12, 36103 + v, () => 520 + v * 90, 2.2, (t) => lisse(t / 0.01) * expo(t, 0.04)), 0.012, 0.4);
  return fondu(avecSalle(b, 0.22, 0.8, 0.45), 0.0005, 0.15);
}
/** La grande salle : air feutré, très lointain, pages qu'on tourne quelque part (boucle de 8 s). */
function salle() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 36201);
  const bas = periodique(src, (x) => filtreBande(x, 240, 0.7));
  const moy = periodique(src, (x) => filtreBande(x, 900, 0.8));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.55 * (0.75 + 0.25 * Math.sin(TAU * 0.125 * t)) + moy[i] * 0.12 * (0.5 + 0.5 * Math.sin(TAU * 0.25 * t + 1));
  }
  // quelques pages tournées au loin (à l'intérieur de la boucle, loin des bords)
  for (const [t0, g] of [[1.3, 0.5], [3.9, 0.35], [6.1, 0.45]] as Array<[number, number]>) {
    ajouter(b, bande(0.34, 36210 + Math.round(t0 * 10), (t) => 2600 + 2400 * t, 0.8, (t) => lisse(t / 0.06) * lisse((0.34 - t) / 0.2) * 0.22), t0, g);
  }
  return b;
}
/** L'horloge de la salle : tic-tac grave, une seconde par battement (boucle de 4 s). */
function horloge() {
  const dur = 4;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const tic = buf(0.3);
    for (let i = 0; i < tic.length; i++) {
      const t = i / SR;
      tic[i] = (sin(k % 2 ? 620 : 760, t) * 0.5 + sin(k % 2 ? 1480 : 1810, t) * 0.25) * expo(t, 0.018) * att(t, 0.0006) + sin(140, t) * expo(t, 0.05) * 0.4;
    }
    ajouter(b, avecSalle(tic, 0.3, 0.82, 0.5), 0.05 + k, 0.8);
  }
  return fondu(b, 0.01, 0.05);
}
/** La lourde porte : grincement bref, puis le battant qui se referme. */
function porte() {
  const dur = 1.9;
  const b = buf(dur);
  ajouter(b, bande(0.9, 36301, (t) => 380 + 260 * Math.sin(t * 9) + 300 * t, 6, (t) => lisse(t / 0.1) * lisse((0.9 - t) / 0.3) * 0.5), 0, 0.5);
  const c = Math.round(1.0 * SR);
  for (let i = 0; c + i < b.length; i++) {
    const t = i / SR;
    b[c + i] += sin(58 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.16) * att(t, 0.002) * 0.9 + sin(190, t) * expo(t, 0.05) * 0.25;
  }
  ajouter(b, bande(0.08, 36303, () => 1200, 1.2, (t) => expo(t, 0.02)), 1.0, 0.5);
  return fondu(avecSalle(b, 0.5, 0.88, 1.6), 0.005, 1.0);
}
/** Chuchotis indistincts (aucune parole) : souffles filtrés, brefs, dispersés (boucle de 6 s). */
function chuchotis() {
  const dur = 6;
  const b = buf(dur);
  const r = rng(36401);
  for (let k = 0; k < 26; k++) {
    const t0 = 0.3 + r() * (dur - 1.0);
    const d = 0.1 + r() * 0.16;
    const f = 1800 + r() * 2600;
    ajouter(b, bande(d, 36410 + k, (t) => f * (1 + 0.3 * Math.sin(t * 40)), 1.6, (t) => lisse(t / 0.03) * lisse((d - t) / 0.06) * 0.35), t0, 0.5 + r() * 0.5);
  }
  return fondu(b, 0.2, 0.3);
}

// ------------------------------------------------------------------ Les livres
/** Un livre qu'on tire du rayon : frottement de reliure, petit choc. */
function livreTire() {
  const b = buf(0.8);
  ajouter(b, bande(0.42, 36501, (t) => 700 + 900 * t, 1.1, (t) => lisse(t / 0.05) * lisse((0.42 - t) / 0.12) * 0.5), 0, 1);
  const c = Math.round(0.4 * SR);
  for (let i = 0; c + i < b.length; i++) {
    const t = i / SR;
    b[c + i] += sin(150 * (1 + 0.3 * expo(t, 0.02)), t) * expo(t, 0.05) * att(t, 0.001) * 0.5;
  }
  return fondu(avecSalle(b, 0.2, 0.8, 0.5), 0.002, 0.3);
}
/** Un livre qui s'ouvre : craquement de reliure, souffle de papier. */
function livreOuvre() {
  const b = buf(0.9);
  const r = rng(36511);
  for (let k = 0; k < 7; k++) {
    const c = Math.round((0.02 + k * 0.035 + r() * 0.01) * SR);
    for (let i = 0; i < Math.round(0.02 * SR) && c + i < b.length; i++) {
      const t = i / SR;
      b[c + i] += (r() * 2 - 1) * expo(t, 0.004) * 0.5 + sin(900 + k * 130, t) * expo(t, 0.006) * 0.2;
    }
  }
  ajouter(b, bande(0.5, 36513, (t) => 1800 + 2200 * t, 0.8, (t) => lisse(t / 0.08) * lisse((0.5 - t) / 0.3) * 0.4), 0.15, 1);
  return fondu(avecSalle(b, 0.25, 0.82, 0.6), 0.002, 0.4);
}
/** Un livre qu'on referme d'un coup. */
function livreFerme() {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(96 * (1 + 0.5 * expo(t, 0.02)), t) * expo(t, 0.07) * att(t, 0.001) * 0.8;
  }
  ajouter(b, bande(0.08, 36521, () => 1500, 1.0, (t) => expo(t, 0.016)), 0, 0.6);
  return fondu(avecSalle(b, 0.3, 0.84, 0.7), 0.0005, 0.3);
}
/** Le vieil ouvrage sans titre : cuir épais, poussière, note grave. */
function livreAncien() {
  const b = buf(2.2);
  ajouter(b, livreOuvre(), 0, 0.8);
  ajouter(b, bande(1.2, 36531, (t) => 500 + 300 * t, 0.7, (t) => lisse(t / 0.2) * lisse((1.2 - t) / 0.6) * 0.3), 0.2, 1);
  ajouter(b, nappe([36, 43].map(mf), 1.2, { att: 0.3, rel: 0.8, coupe: 500, voix: 2, detune: 5, vol: 0.5, graine: 365 }), 0.1, 0.7);
  return fondu(avecSalle(b, 0.45, 0.88, 1.2), 0.003, 0.9);
}
/** Une page tournée. */
function pageTourne(v: number) {
  const d = 0.36;
  const b = buf(d + 0.1);
  ajouter(b, bande(d, 36541 + v, (t) => (v ? 2400 : 2000) + 3200 * (t / d), 0.7, (t) => lisse(t / 0.05) * lisse((d - t) / 0.16) * 0.5), 0, 1);
  ajouter(b, bande(0.05, 36543 + v, () => 4200, 1.4, (t) => expo(t, 0.012)), d - 0.06, 0.5);
  return fondu(avecSalle(b, 0.2, 0.8, 0.5), 0.003, 0.25);
}
/** La page qui se détache : petite déchirure, puis battement de papier qui s'éloigne. */
function pageEnvol() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(36551);
  // la déchirure
  for (let k = 0; k < 18; k++) {
    const c = Math.round((k * 0.011 + r() * 0.004) * SR);
    for (let i = 0; i < Math.round(0.012 * SR) && c + i < b.length; i++) b[c + i] += (r() * 2 - 1) * expo(i / SR, 0.003) * 0.55;
  }
  // le vol : battements de papier de plus en plus lointains
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + k * 0.2 + r() * 0.05;
    const g = 0.6 * Math.pow(0.8, k);
    ajouter(b, bande(0.16, 36560 + k, (t) => 1500 + 1500 * t + k * 150, 0.9, (t) => lisse(t / 0.03) * lisse((0.16 - t) / 0.09) * 0.5), t0, g);
  }
  ajouter(b, bande(1.8, 36571, (t) => 900 + 700 * t, 0.6, (t) => lisse(t / 0.4) * lisse((1.8 - t) / 1.0) * 0.16), 0.3, 1);
  return fondu(avecSalle(b, 0.4, 0.86, 1.2), 0.001, 1.0);
}
/** Les lettres qui montent de la page : petites étincelles ascendantes. */
function lettresMontent() {
  const dur = 1.4;
  const b = buf(dur);
  const notes = [72, 76, 79, 84, 88, 91];
  notes.forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.4, { frappe: 0.04, brillance: 9000 }), k * 0.075, 0.22));
  return fondu(avecSalle(b, 0.5, 0.88, 1.2), 0.002, 0.9);
}
/** Le mot qui s'éteint : souffle cristallin DESCENDANT, les notes se défont une à une, puis un vide grave. */
function motEteint() {
  const dur = 2.4;
  const b = buf(dur);
  const notes = [88, 84, 79, 76, 72, 67, 64, 60];
  notes.forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.3, { frappe: 0.03, brillance: 7000 }), k * 0.11, 0.24 * (1 - k * 0.07)));
  ajouter(b, bande(1.5, 36601, (t) => 5200 - 2800 * t, 0.8, (t) => lisse(t / 0.15) * lisse((1.5 - t) / 0.9) * 0.3), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR - 0.9;
    if (t > 0) b[i] += sin(62 * (1 + 0.2 * expo(t, 0.3)), t) * lisse(t / 0.1) * expo(t, 0.5) * 0.5;
  }
  return fondu(avecSalle(b, 0.5, 0.88, 1.4), 0.002, 1.1);
}
/** Les trois points : trois gouttes mates, le mot ne vient pas. */
function points() {
  const b = buf(1.3);
  for (let k = 0; k < 3; k++) ajouter(b, cloche(mf(60 - k * 2), 0.5, PARTIELS_CHAUDE, 0.14, { frappe: 0.2, brillance: 1800 }), k * 0.28, 0.5);
  return fondu(avecSalle(b, 0.35, 0.84, 0.8), 0.001, 0.6);
}
/** Le recul : souffle coupé, coup sourd. */
function recul() {
  const b = buf(1.2);
  ajouter(b, bande(0.3, 36621, (t) => 1500 + 900 * t, 0.9, (t) => lisse(t / 0.04) * lisse((0.3 - t) / 0.2) * 0.5), 0, 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(52 * (1 + 0.6 * expo(t, 0.04)), t) * expo(t, 0.28) * att(t, 0.003) * 0.8;
  }
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.002, 0.7);
}

// ------------------------------------------------------------------ Le lutrin
/** Les lignes qui tremblent : frémissement de papier, bourdon inquiet. */
function tremble() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 36701, (t) => 2600 + 800 * Math.sin(t * 46), 1.2, (t) => lisse(t / 0.3) * lisse((dur - t) / 0.8) * (0.25 + 0.2 * Math.sin(t * 31) ** 2)), 0, 1);
  ajouter(b, nappe([41, 42].map(mf), 1.6, { att: 0.5, rel: 0.8, coupe: 420, voix: 2, detune: 9, vib: 0.006, vol: 0.5, graine: 367 }), 0, 0.8);
  return fondu(avecSalle(b, 0.35, 0.86, 1.0), 0.05, 0.9);
}
/** La lanterne de la bibliothécaire : petit tintement de verre et de laiton. */
function lanterne() {
  const b = buf(1.2);
  ajouter(b, cloche(mf(86), 0.9, PARTIELS_CHAUDE, 0.35, { frappe: 0.2, brillance: 6000 }), 0, 0.4);
  ajouter(b, cloche(mf(93), 0.7, PARTIELS_CHAUDE, 0.25, { frappe: 0.2, brillance: 6000 }), 0.16, 0.26);
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.001, 0.7);
}
/** La plume qui gratte le papier (souvenir de maman) : traits irréguliers, 3 s. */
function plume() {
  const dur = 3.0;
  const b = buf(dur);
  const r = rng(36801);
  let t0 = 0.05;
  while (t0 < dur - 0.4) {
    const d = 0.1 + r() * 0.22;
    const f = 3200 + r() * 1800;
    ajouter(b, bande(d, 36810 + Math.round(t0 * 100), (t) => f * (1 + 0.12 * Math.sin(t * 90)), 2.2, (t) => lisse(t / 0.02) * lisse((d - t) / 0.04) * (0.4 + 0.3 * Math.sin(t * 60) ** 2)), t0, 0.7);
    t0 += d + 0.04 + r() * 0.14;
  }
  return fondu(avecSalle(b, 0.18, 0.8, 0.6), 0.01, 0.4);
}
/** Un mot de la dernière page qui s'allume : petite note chaude (4 hauteurs). */
function motPage(k: number) {
  const m = [72, 76, 79, 84][k % 4];
  return fondu(avecSalle(cloche(mf(m), 1.0, PARTIELS_CHAUDE, 0.4, { frappe: 0.05, brillance: 5000 }), 0.5, 0.88, 1.0), 0.001, 0.8);
}

// ------------------------------------------------------------------ Le final
/** Un livre qui s'éveille : souffle de pages + étincelle. */
function livreEveil(k: number) {
  const b = buf(1.2);
  ajouter(b, bande(0.4, 36901 + k, (t) => 2200 + 2600 * t, 0.8, (t) => lisse(t / 0.05) * lisse((0.4 - t) / 0.25) * 0.4), 0, 1);
  ajouter(b, cloche(mf([79, 84, 88, 91][k % 4]), 0.9, PARTIELS_CHAUDE, 0.4, { frappe: 0.05, brillance: 8000 }), 0.08, 0.3);
  return fondu(avecSalle(b, 0.45, 0.88, 1.0), 0.002, 0.8);
}
/** Les lettres d'or : pluie fine d'étincelles, 4 s. */
function lettresOr() {
  const dur = 4.0;
  const b = buf(dur);
  const r = rng(36911);
  const gamme = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
  for (let k = 0; k < 40; k++) {
    const t0 = 0.05 + r() * (dur - 1.4);
    ajouter(b, cloche(mf(gamme[Math.floor(r() * gamme.length)]), 1.0, PARTIELS_CHAUDE, 0.35, { frappe: 0.03, brillance: 10000 }), t0, 0.1 + r() * 0.08);
  }
  ajouter(b, nappe([60, 67, 72, 76].map(mf), 2.8, { att: 1.0, rel: 1.2, coupe: 2800, voix: 3, detune: 6, vib: 0.003, vol: 0.4, graine: 369 }), 0, 0.5);
  return fondu(avecSalle(b, 0.5, 0.88, 1.4), 0.01, 1.4);
}
/** Une histoire qui prend vie : vague montante et accord clair. */
function histoireVit() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(1.2, 36921, (t) => 600 + 2600 * t * t, 0.8, (t) => lisse(t / 0.5) * lisse((1.2 - t) / 0.3) * 0.3), 0, 1);
  for (const [t0, m] of [[0.7, 76], [0.82, 79], [0.94, 84], [1.1, 88]] as Array<[number, number]>) ajouter(b, cloche(mf(m), 1.4, PARTIELS_CHAUDE, 0.7, { frappe: 0.05, brillance: 8000 }), t0, 0.24);
  return fondu(avecSalle(b, 0.5, 0.88, 1.3), 0.005, 1.1);
}
/** Le carillon doux qui monte (les mots perdus construisent des histoires). */
function carillon() {
  const dur = 5.0;
  const b = buf(dur);
  const notes: Array<[number, number, number]> = [[0, 60, 0.4], [0.32, 64, 0.38], [0.64, 67, 0.38], [0.96, 72, 0.4], [1.28, 76, 0.36], [1.6, 79, 0.34], [1.92, 84, 0.34], [2.3, 88, 0.3], [2.75, 91, 0.26]];
  for (const [t0, m, v] of notes) ajouter(b, piano(m, 3.2, v, 1.6), t0, 0.9);
  ajouter(b, nappe([48, 55, 60, 64].map(mf), 3.6, { att: 1.0, rel: 1.6, coupe: 2200, voix: 3, detune: 6, vib: 0.003, vol: 0.45, graine: 371 }), 0, 0.7);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 1.8);
}
function accordOr() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 5.6, { att: 1.2, rel: 2.2, coupe: 2600, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 373 }), 0, 1);
  for (const [t, m, v] of [[0, 64, 0.55], [0.12, 67, 0.45], [0.24, 72, 0.45], [0.38, 76, 0.4], [0.55, 79, 0.3]] as Array<[number, number, number]>) ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 2.0);
}
function noteOr(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}

export function genererBibliotheque(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("pas-a", pas(0), 0.6);
  w("pas-b", pas(1), 0.6);
  w("salle", salle(), 0.4);
  w("horloge", horloge(), 0.5);
  w("porte", porte(), 0.7);
  w("chuchotis", chuchotis(), 0.45);
  w("livre-tire", livreTire(), 0.6);
  w("livre-ouvre", livreOuvre(), 0.6);
  w("livre-ferme", livreFerme(), 0.7);
  w("livre-ancien", livreAncien(), 0.65);
  w("page-tourne-a", pageTourne(0), 0.55);
  w("page-tourne-b", pageTourne(1), 0.55);
  w("page-envol", pageEnvol(), 0.65);
  w("lettres-montent", lettresMontent(), 0.55);
  w("mot-eteint", motEteint(), 0.7);
  w("points", points(), 0.55);
  w("recul", recul(), 0.7);
  w("tremble", tremble(), 0.55);
  w("lanterne", lanterne(), 0.5);
  w("plume", plume(), 0.5);
  for (let k = 0; k < 4; k++) w(`mot-page-${k}`, motPage(k), 0.5);
  for (let k = 0; k < 4; k++) w(`livre-eveil-${k}`, livreEveil(k), 0.55);
  w("lettres-or", lettresOr(), 0.6);
  w("histoire-vit", histoireVit(), 0.6);
  w("carillon", carillon(), 0.65);
  w("accord-or", accordOr(), 0.7);
  w("note-or", noteOr(72), 0.6);
  w("note-or-haute", noteOr(84, 6.0), 0.55);
  ecrireManifeste(dir);
}
