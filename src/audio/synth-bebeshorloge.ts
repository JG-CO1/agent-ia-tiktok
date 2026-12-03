/**
 * Sons propres à « Bébés de l'horloge » : tic-tac d'horloge (juste, désynchronisé, à l'envers, emballé), arrêt net de l'horloge, carillon
 * qui se défait, cloche grave, boîte à musique lente et un peu fausse (berceuse) puis juste à l'aube, souffles de nouveau-nés, vagissement
 * unique et lointain, pas de couloir sur carrelage, veilleuse qui grésille, craquement de fauteuil à bascule, tintement de verre et de lunettes,
 * pluie d'étincelles dorées (Odette qui s'efface), vapeur, oiseaux de l'aube. 100 % synthétisés (déterministes, aucun échantillon externe).
 * Générés par `npx tsx scripts/gen-sfx-bebeshorloge.ts` dans video/public/sfx/bebeshorloge/.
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
const att = (t: number, a: number) => Math.min(1, Math.max(0, t / a));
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
function inverser(b: Float32Array) {
  return Float32Array.from(b).reverse();
}
/** Échos décroissants filtrés (réverbération grossière). */
function echos(src: Float32Array, delais: Array<[number, number]>, total: number, coupe = 0.35) {
  const out = buf(total);
  ajouter(out, src, 0, 1);
  for (const [d, g] of delais) {
    const e = new Float32Array(src.length);
    let y = 0;
    for (let i = 0; i < src.length; i++) {
      y += coupe * (src[i] - y);
      e[i] = y;
    }
    ajouter(out, e, d, g);
  }
  return out;
}

// ------------------------------------------------------------------ Éléments
/** Un « tic » d'horloge : clic sec + petit corps de bois (grave) ; `haut` règle la hauteur. */
function tic(seed: number, haut = 1, dur = 0.16) {
  const b = buf(dur);
  const c = bande(dur, seed, (t) => (2900 - 1200 * Math.min(1, t / 0.02)) * haut, 2.2, (t) => expo(t, 0.008) * att(t, 0.0004));
  const corps = (t: number) => sin(520 * haut * (1 - 0.2 * Math.min(1, t / 0.03)), t) * expo(t, 0.018) * 0.55;
  for (let i = 0; i < b.length; i++) b[i] = c[i] + corps(i / SR);
  return fondu(b, 0.0003, 0.03);
}
/** Cloche : partiels inharmoniques, attaque dure, longue extinction. */
function cloche(f0: number, dur: number, seed = 5, doux = 1) {
  const b = buf(dur);
  const parts: Array<[number, number, number]> = [[0.5, 0.55, 2.2], [1.0, 1.0, 1.9], [1.19, 0.55, 1.4], [1.56, 0.42, 1.2], [2.0, 0.5, 1.0], [2.74, 0.28, 0.7], [3.76, 0.14, 0.45]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [m, a, d] of parts) v += sin(f0 * m, t, m) * a * expo(t, d * doux);
    b[i] = v * att(t, 0.002);
  }
  ajouter(b, bande(0.08, seed, () => 3000, 1.2, (t) => expo(t, 0.012) * 0.4), 0);
  return b;
}
/** Note de boîte à musique : peigne métallique (sinus aigu + partiels) à extinction rapide. */
function noteBoite(f: number, dur = 1.2) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * 0.9 + sin(f * 2.76, t, 1) * 0.28 * expo(t, 0.09) + sin(f * 5.4, t, 2) * 0.12 * expo(t, 0.05)) * expo(t, 0.42) * att(t, 0.001);
  }
  return b;
}
const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export function genererBebeshorloge(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const L = 16;
  void L;

  // --- tic et toc isolés
  out("tic", tic(3, 1.0), 0.9);
  out("toc", tic(4, 0.78, 0.18), 0.85);

  // --- tic-tac désynchronisé (6 s, boucle) : le rythme dérive, les tic et les toc se chevauchent
  const des = buf(6);
  {
    let t = 0.05;
    let pas = 0.5;
    let k = 0;
    while (t < 5.8) {
      ajouter(des, tic(10 + k, k % 2 ? 0.78 : 1.0, 0.17), t, 0.9);
      if (k > 3 && k % 3 === 0) ajouter(des, tic(40 + k, 0.9, 0.17), t + 0.07 + 0.03 * (k % 4), 0.55);
      pas = 0.5 + 0.12 * Math.sin(k * 0.9) * Math.min(1, k / 6);
      t += pas;
      k++;
    }
  }
  out("tictac-desync", fondu(des, 0.02, 0.1), 0.9);

  // --- tic-tac à l'envers (4 s, boucle) : chaque tic est joué à rebours (montée puis clic), plus doux
  const env = buf(4);
  for (let k = 0; k < 8; k++) {
    const base = tic(60 + k, k % 2 ? 0.8 : 1.0, 0.22);
    const rev = inverser(base);
    ajouter(env, rev, 0.1 + k * 0.5, 0.9);
  }
  out("tictac-envers", fondu(env, 0.02, 0.1), 0.85);

  // --- rembobinage emballé (4 s) : tics à l'envers de plus en plus rapprochés, son qui monte en hauteur
  const rew = buf(4);
  {
    let t = 0.0;
    let pas = 0.38;
    let k = 0;
    while (t < 3.7) {
      const base = inverser(tic(100 + k, 1 + t * 0.28, 0.14));
      ajouter(rew, base, t, 0.6 + 0.4 * (t / 3.7));
      t += pas;
      pas = Math.max(0.035, pas * 0.88);
      k++;
    }
    ajouter(rew, bruit(4, 99, (u) => 400 + 3200 * (u / 4), (u) => 0.16 * Math.pow(u / 4, 1.6)), 0);
  }
  out("rembobine", fondu(rew, 0.01, 0.12), 0.9);

  // --- arrêt de l'horloge (2.5 s) : « clonk » sourd de mécanisme qui bute, résonance grave, puis vide
  const stop = buf(2.5);
  for (let i = 0; i < stop.length; i++) {
    const t = i / SR;
    stop[i] = sin(84 * (1 + 0.5 * expo(t, 0.05)), t) * expo(t, 0.28) * att(t, 0.002) + sin(41, t) * expo(t, 0.7) * 0.45;
  }
  ajouter(stop, bande(0.4, 7, (t) => 2100 * expo(t, 0.05) + 500, 1.3, (t) => expo(t, 0.02) * 0.9), 0);
  ajouter(stop, bruit(0.8, 8, () => 240, (t) => expo(t, 0.2) * 0.35), 0.01);
  out("arret-horloge", fondu(stop, 0.0005, 0.25), 0.95);

  // --- carillon qui se défait (3.4 s) : trois coups de cloche aiguë qui glissent vers le grave, à l'envers pour le dernier
  const car = buf(3.4);
  ajouter(car, cloche(1320, 1.5, 11, 0.8), 0.0, 0.8);
  ajouter(car, cloche(990, 1.5, 12, 0.8), 0.55, 0.75);
  ajouter(car, cloche(740, 1.6, 13, 0.8), 1.1, 0.7);
  ajouter(car, inverser(cloche(1100, 1.2, 14, 0.7)), 1.7, 0.6);
  ajouter(car, cloche(520, 1.6, 15, 0.9), 2.1, 0.5);
  out("carillon-defait", fondu(echos(car, [[0.21, 0.35], [0.47, 0.2]], 3.4), 0.002, 0.3), 0.8);

  // --- cloche grave de l'église voisine (6 s)
  out("cloche", fondu(echos(cloche(196, 6, 21, 2.0), [[0.37, 0.4], [0.8, 0.22], [1.4, 0.1]], 6), 0.001, 0.8), 0.85);

  // --- boîte à musique : berceuse lente et un peu fausse (8 s, boucle), puis version juste
  const BERC = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 83, 79, 77, 74];
  const boite = (juste: boolean, seed: number) => {
    const b = buf(8);
    const r = rng(seed);
    BERC.forEach((n, i) => {
      const faux = juste ? 0 : (r() - 0.5) * 0.9 + (i % 5 === 3 ? -0.45 : 0);
      ajouter(b, noteBoite(NOTE(n + faux), 1.3), 0.08 + i * 0.5 + (juste ? 0 : (r() - 0.5) * 0.06), 0.9);
    });
    return b;
  };
  out("boite-musique", fondu(echos(boite(false, 31), [[0.13, 0.3], [0.29, 0.16]], 8), 0.01, 0.3), 0.8);
  out("boite-musique-juste", fondu(echos(boite(true, 32), [[0.13, 0.3], [0.29, 0.16]], 8), 0.01, 0.3), 0.8);

  // --- souffle de nouveau-né (3 s) : inspiration brève, expiration plus longue, léger sifflement
  const so = buf(3);
  {
    const ins = bruit(1.0, 71, (t) => 900 + 1400 * t, (t) => Math.sin(Math.PI * Math.min(1, t / 0.9)) * 0.7);
    const exp = bruit(1.6, 72, (t) => 1500 - 700 * t, (t) => Math.sin(Math.PI * Math.min(1, t / 1.5)) * 0.5);
    ajouter(so, ins, 0.15);
    ajouter(so, exp, 1.25);
    ajouter(so, bande(1.0, 73, () => 3100, 5, (t) => Math.sin(Math.PI * Math.min(1, t)) * 0.06), 0.4);
  }
  out("souffle-bebe", fondu(so, 0.05, 0.2), 0.7);

  // --- vagissement unique et lointain (2.6 s) : voix de nouveau-né aiguë, filtrée, avec échos
  const cri = buf(1.4);
  for (let i = 0; i < cri.length; i++) {
    const t = i / SR;
    const f = 520 + 140 * Math.sin(TAU * 5 * t) * 0.3 + 90 * Math.min(1, t / 0.3) - 120 * Math.max(0, (t - 0.8) / 0.6);
    const env2 = Math.sin(Math.PI * Math.min(1, t / 1.3)) * att(t, 0.04);
    cri[i] = (sin(f, t) * 0.6 + sin(f * 2, t) * 0.35 + sin(f * 3, t) * 0.25 + sin(f * 4.2, t) * 0.1) * env2;
  }
  ajouter(cri, bande(1.4, 74, () => 1900, 2.2, (t) => Math.sin(Math.PI * Math.min(1, t / 1.3)) * 0.12), 0);
  {
    let y = 0;
    for (let i = 0; i < cri.length; i++) {
      y += 0.22 * (cri[i] - y);
      cri[i] = y;
    }
  }
  out("vagissement", fondu(echos(cri, [[0.23, 0.45], [0.5, 0.28], [0.9, 0.14]], 2.6, 0.25), 0.02, 0.3), 0.6);

  // --- pas de couloir sur carrelage (0.5 s) : talon sec + résonance de couloir
  const pas = buf(0.5);
  ajouter(pas, bande(0.5, 81, (t) => 700 + 1200 * expo(t, 0.02), 1.0, (t) => expo(t, 0.03) * att(t, 0.0008)), 0, 0.9);
  for (let i = 0; i < pas.length; i++) pas[i] += sin(130, i / SR) * expo(i / SR, 0.05) * 0.5;
  out("pas-carrelage", fondu(echos(pas, [[0.11, 0.3], [0.25, 0.15]], 0.5), 0.0006, 0.1), 0.9);

  // --- veilleuse qui grésille (3 s, boucle) : ronflement 100 Hz + craquements électriques irréguliers
  const vei = buf(3);
  for (let i = 0; i < vei.length; i++) {
    const t = i / SR;
    vei[i] = (sin(100, t) * 0.5 + sin(200, t, 1) * 0.28 + sin(300, t, 2) * 0.12) * (0.8 + 0.2 * sin(0.7, t));
  }
  {
    const r = rng(91);
    for (let k = 0; k < 9; k++) ajouter(vei, bande(0.04, 92 + k, () => 2500 + r() * 3000, 1.6, (t) => expo(t, 0.006)), 0.2 + r() * 2.4, 0.5 + r() * 0.5);
  }
  out("veilleuse", fondu(vei, 0.05, 0.05), 0.7);

  // --- fauteuil à bascule (2.4 s) : deux craquements de bois en balancement, grincement qui monte puis descend
  const bas = buf(2.4);
  for (const [t0, f0] of [[0.1, 330], [1.3, 290]] as Array<[number, number]>) {
    const g = bande(1.0, 101 + Math.floor(t0 * 10), (t) => f0 * (1 + 0.45 * Math.sin(Math.PI * Math.min(1, t / 0.9))), 5, (t) => Math.sin(Math.PI * Math.min(1, t / 0.9)) * 0.7);
    ajouter(bas, g, t0);
    ajouter(bas, bruit(0.08, 105, () => 800, (t) => expo(t, 0.015)), t0 + 0.9, 0.6);
  }
  out("bascule", fondu(bas, 0.01, 0.2), 0.7);

  // --- tintement de verre / lunettes (1.6 s) : deux petites notes aiguës cristallines qui se fêlent
  const tin = buf(1.6);
  ajouter(tin, noteBoite(NOTE(100), 1.2), 0.0, 0.7);
  ajouter(tin, noteBoite(NOTE(103.4), 1.0), 0.18, 0.55);
  ajouter(tin, bande(0.1, 111, () => 6200, 2.0, (t) => expo(t, 0.015) * 0.6), 0.36, 0.7);
  out("tintement-verre", fondu(echos(tin, [[0.1, 0.3]], 1.6), 0.001, 0.2), 0.7);

  // --- pluie d'étincelles dorées (2.4 s) : tintements aigus scintillants qui se dispersent
  const eti = buf(2.4);
  {
    const r = rng(121);
    for (let k = 0; k < 26; k++) ajouter(eti, noteBoite(NOTE(88 + Math.floor(r() * 18)), 0.5), 0.05 + r() * 1.7, 0.18 + r() * 0.3);
    ajouter(eti, bruit(2.4, 122, (u) => 5200 - 2600 * (u / 2.4), (u) => 0.03 * Math.sin(Math.PI * Math.min(1, u / 2.2))), 0);
  }
  out("etincelles", fondu(eti, 0.02, 0.5), 0.6);

  // --- vapeur (3 s, boucle) : sifflement doux
  out("vapeur", fondu(bruit(3, 131, () => 2600, (t) => 0.5 * (0.8 + 0.2 * sin(0.9, t))), 0.4, 0.4), 0.5);

  // --- oiseaux de l'aube (6 s, boucle) : gazouillis aigus répartis
  const oi = buf(6);
  {
    const r = rng(141);
    for (let k = 0; k < 11; k++) {
      const t0 = 0.1 + r() * 5.2;
      const f0 = 2600 + r() * 1800;
      const n = 2 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) {
        const m = buf(0.11);
        for (let i = 0; i < m.length; i++) {
          const t = i / SR;
          m[i] = sin(f0 * (1 + 0.25 * Math.sin(TAU * 14 * t) + 0.3 * (t / 0.11)), t) * Math.sin(Math.PI * Math.min(1, t / 0.11));
        }
        ajouter(oi, m, t0 + j * 0.14, 0.14 + 0.14 * r());
      }
    }
  }
  out("oiseaux", fondu(oi, 0.1, 0.2), 0.5);

  // --- chuchotement (2.4 s) : souffle filtré par formants, sans mots (ambiance du twist)
  const chu = buf(2.4);
  ajouter(chu, bande(2.4, 151, (t) => 1100 + 500 * Math.sin(TAU * 1.9 * t), 3.0, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / 2.3)), 2) * 0.8), 0);
  ajouter(chu, bande(2.4, 152, (t) => 2700 - 300 * Math.sin(TAU * 2.4 * t), 3.0, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / 2.3)), 2) * 0.45), 0);
  out("chuchotement", fondu(chu, 0.1, 0.3), 0.45);

  return ["tic", "toc", "tictac-desync", "tictac-envers", "rembobine", "arret-horloge", "carillon-defait", "cloche", "boite-musique", "boite-musique-juste", "souffle-bebe", "vagissement", "pas-carrelage", "veilleuse", "bascule", "tintement-verre", "etincelles", "vapeur", "oiseaux", "chuchotement"];
}
