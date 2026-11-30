/**
 * Sons propres à « Statue qui craque » : craquements d'articulations (sec et osseux pour Théo, grave et pierreux pour la statue, torsion
 * de cou qui monte jusqu'au claquement, craquement lointain avec échos), frottement de pierre, pas lourds de pierre, vent nocturne,
 * cloche lointaine, aiguille du craquomètre (tremblement et bond), respiration retenue, sanglots, nappe de tension, bourdonnement
 * de la lampe de chevet qui s'éteint. 100 % synthétisés (déterministes, aucun échantillon externe).
 * Générés par `npx tsx scripts/gen-sfx-statuecraque.ts` dans video/public/sfx/statuecraque/.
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
const att = (t: number, a: number) => Math.min(1, t / a);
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
/** Réverbération grossière : échos décroissants filtrés (pour le craquement lointain). */
function echos(src: Float32Array, delais: Array<[number, number]>, total: number) {
  const out = buf(total);
  ajouter(out, src, 0, 1);
  for (const [d, g] of delais) {
    const e = new Float32Array(src.length);
    let y = 0;
    for (let i = 0; i < src.length; i++) {
      y += 0.35 * (src[i] - y);
      e[i] = y;
    }
    ajouter(out, e, d, g);
  }
  return out;
}

/** Craquement d'articulation (osseux) : claquement sec, petit corps, second « pop » légèrement après. */
function crackDoigt(seed: number, dur = 0.4, hauteur = 1) {
  const b = buf(dur);
  const n1 = bande(dur, seed, (t) => (3200 - 1400 * Math.min(1, t / 0.03)) * hauteur, 1.4, (t) => expo(t, 0.012) * att(t, 0.0006) * 1.0);
  const n2 = bande(dur, seed + 1, () => 1500 * hauteur, 1.1, (t) => expo(Math.max(0, t - 0.045), 0.02) * (t > 0.045 ? 0.8 : 0) * att(t - 0.045, 0.0008));
  const corps = (t: number) => sin(260 * hauteur * (1 - 0.3 * Math.min(1, t / 0.05)), t) * expo(t, 0.03) * 0.5 + sin(130 * hauteur, t) * expo(t, 0.05) * 0.3;
  for (let i = 0; i < b.length; i++) b[i] = n1[i] + n2[i] * 0.7 + corps(i / SR);
  return fondu(b, 0.0004, 0.05);
}
/** Craquement de pierre : coup sourd, éclat large bande, petits éclats qui s'égrènent, grondement. */
function crackPierre(seed: number, dur = 1.0) {
  const b = buf(dur);
  const r = rng(seed);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(66 * (1 + 0.6 * expo(t, 0.06)), t) * expo(t, 0.16) * att(t, 0.004) * 1.0 + sin(38, t) * expo(t, 0.35) * 0.4;
  }
  ajouter(b, bruit(dur, seed + 1, (t) => 2600 * expo(t, 0.04) + 380, (t) => expo(t, 0.09) * att(t, 0.001) * 0.9), 0);
  ajouter(b, bande(dur, seed + 2, () => 1100, 0.9, (t) => expo(t, 0.14) * 0.5), 0.0);
  for (let k = 0; k < 14; k++) {
    const t0 = 0.05 + r() * 0.55;
    ajouter(b, bande(0.08, seed + 10 + k, () => 700 + r() * 2200, 1.6, (t) => expo(t, 0.012) * 0.5), t0, 0.45 + r() * 0.4);
  }
  ajouter(b, bruit(dur, seed + 3, () => 180, (t) => expo(t, 0.4) * 0.5), 0.02);
  return fondu(b, 0.0005, 0.12);
}

export function genererStatuecraque(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const L = 16;

  // --- craquements
  out("crack-doigt", crackDoigt(3, 0.4, 1.0), 0.95);
  out("crack-doigt-b", crackDoigt(9, 0.4, 0.85), 0.9);
  out("crack-pierre", crackPierre(5, 1.0), 0.95);
  out("crack-pierre-b", crackPierre(17, 0.9), 0.9);

  // torsion de cou : roulement de frottements qui s'accélère et se tend sur 0,75 s, puis claquement sec (à 0,8 s) et résonance
  const cou = buf(1.9);
  const rc = rng(41);
  let t = 0.0;
  let pas = 0.11;
  while (t < 0.74) {
    const f = 600 + 1800 * (t / 0.74);
    ajouter(cou, bande(0.09, 50 + Math.floor(t * 100), () => f * (0.8 + rc() * 0.4), 2.4, (u) => expo(u, 0.025) * 0.55), t, 0.4 + 0.6 * (t / 0.74));
    t += pas;
    pas = Math.max(0.025, pas * 0.86);
  }
  ajouter(cou, bruit(0.8, 77, (u) => 120 + 500 * (u / 0.8), (u) => 0.25 * att(u, 0.3) * (u < 0.78 ? 1 : 0)), 0);
  ajouter(cou, crackPierre(31, 0.9), 0.8, 1.0);
  ajouter(cou, crackDoigt(33, 0.4, 0.7), 0.8, 0.9);
  out("crack-cou", cou, 0.95);

  // craquement lointain : craquement sec filtré (assourdi) + échos qui s'éloignent
  const loin = crackDoigt(61, 0.4, 0.8);
  {
    let y = 0;
    for (let i = 0; i < loin.length; i++) {
      y += 0.18 * (loin[i] - y);
      loin[i] = y;
    }
  }
  out("crack-loin", echos(loin, [[0.19, 0.55], [0.41, 0.32], [0.7, 0.18], [1.1, 0.08]], 2.4), 0.85);

  // --- frottement de pierre sur pierre (4 s)
  const fr = buf(4);
  const rf = rng(23);
  for (let i = 0; i < 6; i++) {
    const t0 = rf() * 3.0;
    ajouter(fr, bande(1.0, 90 + i, (u) => 330 + 250 * Math.sin(u * 3 + i), 1.2, (u) => att(u, 0.25) * expo(Math.max(0, u - 0.3), 0.35) * 0.35), t0);
  }
  ajouter(fr, bruit(4, 95, () => 240, () => 0.12), 0);
  out("frottement", fondu(fr, 0.2, 0.5), 0.8);

  // --- pas de pierre : coup sourd, grain, poussière
  const pasP = buf(0.9);
  for (let i = 0; i < pasP.length; i++) {
    const u = i / SR;
    pasP[i] = sin(58 * (1 + 0.5 * expo(u, 0.04)), u) * expo(u, 0.14) * att(u, 0.003) + sin(34, u) * expo(u, 0.3) * 0.5;
  }
  ajouter(pasP, bruit(0.9, 101, (u) => 1400 * expo(u, 0.05) + 260, (u) => expo(u, 0.1) * att(u, 0.001) * 0.8), 0);
  ajouter(pasP, bande(0.5, 103, () => 2200, 1.5, (u) => expo(Math.max(0, u - 0.06), 0.05) * (u > 0.06 ? 0.22 : 0)), 0);
  out("pas-pierre", fondu(pasP, 0.0005, 0.15), 0.95);

  // --- vent nocturne (boucle 16 s) : souffle bas qui gonfle, sifflement ténu
  const vent = bruit(L, 7, (u) => 230 + 140 * Math.sin(TAU * 0.0625 * u) + 90 * Math.sin(TAU * 0.1875 * u + 1), (u) => 0.5 + 0.3 * Math.sin(TAU * 0.125 * u) + 0.15 * Math.sin(TAU * 0.25 * u + 2));
  ajouter(vent, bande(L, 8, (u) => 780 + 240 * Math.sin(TAU * 0.0625 * u), 5, (u) => 0.1 * Math.max(0, Math.sin(TAU * 0.0625 * u + 0.5)) ** 2), 0);
  out("vent", vent, 0.5);

  // --- cloche lointaine (6 s) : partiels inharmoniques à décroissance lente, attaque douce
  const cloche = buf(6);
  for (const [r, a, d] of [[1, 1, 3.2], [2.0, 0.55, 2.4], [2.41, 0.4, 2.0], [3.0, 0.3, 1.6], [4.2, 0.18, 1.2], [5.4, 0.1, 0.8]] as Array<[number, number, number]>) {
    for (let i = 0; i < cloche.length; i++) {
      const u = i / SR;
      cloche[i] += sin(196 * r * (1 + 0.0008 * Math.sin(u * 4)), u) * expo(u, d) * a * att(u, 0.012);
    }
  }
  ajouter(cloche, bande(0.4, 111, () => 1800, 2, (u) => expo(u, 0.03) * 0.3), 0);
  out("cloche", fondu(cloche, 0.005, 0.5), 0.8);

  // --- craquomètre : tremblement d'aiguille (boucle 2 s) et bond de l'aiguille (0,7 s)
  const tr = buf(2);
  const rt = rng(121);
  for (let k = 0; k < 90; k++) {
    const t0 = k * 0.0222 + rt() * 0.01;
    ajouter(tr, bande(0.02, 130 + k, () => 3600 + rt() * 800, 3, (u) => expo(u, 0.004) * (0.4 + 0.6 * rt())), t0, 0.5);
  }
  out("aiguille", fondu(tr, 0.05, 0.05), 0.5);
  const bd = buf(0.7);
  for (let i = 0; i < bd.length; i++) {
    const u = i / SR;
    bd[i] = sin(900 + 3200 * Math.min(1, u / 0.12), u) * expo(u, 0.1) * 0.35 * att(u, 0.004) + sin(2350, u) * expo(u, 0.22) * 0.25 * att(u - 0.12, 0.002) * (u > 0.12 ? 1 : 0);
  }
  ajouter(bd, bande(0.1, 140, () => 4200, 2, (u) => expo(u, 0.01) * 0.5), 0.0);
  out("aiguille-bond", fondu(bd, 0.002, 0.2), 0.7);
  const bip = buf(0.5);
  for (const [t0, f] of [[0, 1760], [0.18, 1760]] as Array<[number, number]>) {
    const c = buf(0.1);
    for (let i = 0; i < c.length; i++) c[i] = sin(f, i / SR) * Math.min(1, i / (0.004 * SR)) * Math.min(1, (c.length - i) / (0.02 * SR));
    ajouter(bip, c, t0, 0.8);
  }
  out("bip", bip, 0.55);

  // --- respiration retenue puis relâchée (5 s) : inspiration, silence, souffle
  const resp = buf(5);
  ajouter(resp, bande(1.7, 151, (u) => 700 + 900 * (u / 1.7), 1.0, (u) => Math.sin((Math.PI * u) / 1.7) ** 1.4 * 0.8), 0.2);
  ajouter(resp, bande(2.0, 152, (u) => 1500 - 700 * (u / 2.0), 0.9, (u) => Math.sin((Math.PI * u) / 2.0) ** 1.2 * 0.6), 2.7);
  out("respiration", fondu(resp, 0.1, 0.2), 0.7);

  // --- sanglots (boucle 4 s) : inspirations saccadées d'un groupe, voix de gorge très ténues
  const sg = buf(4);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.1 + k * 0.42 + (k % 2) * 0.05;
    ajouter(sg, bande(0.28, 160 + k, (u) => 900 + 600 * (u / 0.28) + k * 30, 1.2, (u) => Math.sin((Math.PI * u) / 0.28) ** 1.5 * 0.5), t0, 0.5 + 0.3 * ((k * 7) % 3) / 3);
  }
  out("sanglots", fondu(sg, 0.1, 0.1), 0.6);

  // --- nappe de tension (boucle 16 s) : grappe dissonante grave qui bat, sifflement qui monte puis retombe
  const ten = buf(L);
  for (const [f, a] of [[55, 0.5], [58.3, 0.45], [82.4, 0.25], [87.3, 0.22], [164.8, 0.08]] as Array<[number, number]>) {
    for (let i = 0; i < ten.length; i++) {
      const u = i / SR;
      ten[i] += sin(f, u, f) * a * (0.7 + 0.3 * Math.sin(TAU * 0.125 * u + f));
    }
  }
  for (let i = 0; i < ten.length; i++) {
    const u = i / SR;
    ten[i] += sin(2150 + 90 * Math.sin(TAU * 0.0625 * u), u) * 0.035 * Math.sin((Math.PI * u) / L) ** 2;
  }
  ajouter(ten, bruit(L, 171, () => 140, () => 0.07), 0);
  out("tension", fondu(ten, 0.5, 0.5), 0.5);

  // --- lampe de chevet qui s'éteint : bourdonnement qui vacille puis claquement sec
  const lb = buf(3);
  for (let i = 0; i < lb.length; i++) {
    const u = i / SR;
    const flick = 0.55 + 0.45 * Math.sin(TAU * 17 * u) * Math.sin(TAU * 4.3 * u);
    lb[i] = (sin(100, u) * 0.5 + sin(200, u, 1) * 0.25 + sin(300, u) * 0.1) * flick * (u < 2.55 ? Math.max(0, 1 - Math.pow(u / 2.6, 3)) : 0);
  }
  ajouter(lb, bande(0.05, 181, () => 3000, 2, (u) => expo(u, 0.006) * 0.9), 2.55);
  out("lampe-bzz", fondu(lb, 0.05, 0.1), 0.6);

  // --- coup de pierre sourd (impact de la révélation) : très grave, court
  const im = buf(1.4);
  for (let i = 0; i < im.length; i++) {
    const u = i / SR;
    im[i] = sin(48 * (1 + 0.8 * expo(u, 0.08)), u) * expo(u, 0.28) * att(u, 0.003) + sin(31, u) * expo(u, 0.5) * 0.4;
  }
  ajouter(im, bruit(1.4, 191, (u) => 500 * expo(u, 0.08) + 90, (u) => expo(u, 0.12) * 0.4), 0);
  out("impact-pierre", fondu(im, 0.001, 0.2), 0.95);

  return ["crack-doigt", "crack-doigt-b", "crack-pierre", "crack-pierre-b", "crack-cou", "crack-loin", "frottement", "pas-pierre", "vent", "cloche", "aiguille", "aiguille-bond", "bip", "respiration", "sanglots", "tension", "lampe-bzz", "impact-pierre"].map((n) => `${n}.wav`);
}
