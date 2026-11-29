/**
 * Sons propres au « Monstre à la porte » : vent froid (boucle), tic-tac de la comtoise, carillon grave de minuit, coups lourds sur le bois,
 * plancher qui craque, souffle froid, armoire qui racle le parquet, porte qui gémit, murmure à peine audible, pleurs étouffés,
 * nappe de tension (boucle), nappe tendre qui s'ouvre (boucle), frisson de fantôme, clic de lampe qui s'éteint, volet qui claque.
 * 100 % synthétisés (déterministes, aucun échantillon externe). Générés par `npx tsx scripts/gen-sfx-monstreporte.ts`
 * dans video/public/sfx/monstreporte/.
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
/** Bruit passe-bande (deux pôles). */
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
const expo = (t: number, d: number) => Math.exp(-t / d);
const att = (t: number, a: number) => Math.min(1, t / a);
function fondu(b: Float32Array, entree = 0.01, sortie = 0.05) {
  const n = Math.round(entree * SR);
  const m = Math.round(sortie * SR);
  for (let i = 0; i < n && i < b.length; i++) b[i] *= i / n;
  for (let i = 0; i < m && i < b.length; i++) b[b.length - 1 - i] *= i / m;
  return b;
}
/** Fréquence ramenée à un multiple de 1/L Hz pour que la boucle de L secondes soit sans raccord. */
const boucleF = (f: number, L: number) => Math.round(f * L) / L;

export function genererMonstreporte(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const L = 16;

  // --- vent froid (boucle 16 s) : souffle filtré qui monte et descend, sifflement très ténu dans les rafales
  const vent = buf(L);
  const rv = rng(3);
  {
    let y = 0;
    let z = 0;
    for (let i = 0; i < vent.length; i++) {
      const t = i / SR;
      const raf = 0.55 + 0.3 * sin(1 / 4, t) + 0.15 * sin(3 / 16, t, 1.2);
      y += (1 - Math.exp((-TAU * (260 + 380 * raf)) / SR)) * (rv() * 2 - 1 - y);
      z += (1 - Math.exp((-TAU * 40) / SR)) * (rv() * 2 - 1 - z);
      vent[i] = y * raf + z * 0.1 + sin(boucleF(780 + 160 * sin(1 / 8, t), L), t) * 0.008 * raf * raf;
    }
  }
  out("vent", vent, 0.5);

  // --- tic-tac de la comtoise (boucle 2 s) : tic sec, toc plus grave
  const tt = buf(2);
  for (const [t0, f, a] of [[0, 1500, 1], [1, 1150, 0.85]] as Array<[number, number, number]>) {
    const c = buf(0.14);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f, t) * 0.45 + sin(f * 2.3, t) * 0.25 + sin(210, t) * 0.5) * expo(t, 0.014) + (Math.sin(i * 12.9898) * 0.5) * expo(t, 0.004);
    }
    ajouter(tt, c, t0, a);
  }
  out("tictac", tt, 0.5);

  // --- carillon grave de minuit : un seul coup de cloche, longues résonances inharmoniques
  const cl = buf(4.2);
  for (const [k, g, d] of [[1, 1, 2.2], [2.01, 0.7, 1.7], [2.76, 0.5, 1.3], [4.1, 0.35, 0.9], [5.4, 0.25, 0.7], [0.5, 0.45, 2.8]] as Array<[number, number, number]>) {
    for (let i = 0; i < cl.length; i++) {
      const t = i / SR;
      cl[i] += sin(116 * k, t, k) * g * expo(t, d) * att(t, 0.004);
    }
  }
  ajouter(cl, bruit(0.12, 31, () => 2500, (t) => expo(t, 0.02)), 0, 0.5);
  out("minuit", fondu(cl, 0.001, 0.4), 0.8);

  // --- coups lourds sur le bois de la porte (trois variantes)
  const coup = (seed: number, f: number) => {
    const d = 1.0;
    const b = buf(d);
    const n = bruit(d, seed, (t) => 2400 * expo(t, 0.03) + 220, (t) => expo(t, 0.05) * att(t, 0.0008));
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = n[i] * 1.0 + sin(f, t) * expo(t, 0.16) * 1.1 + sin(f * 1.9, t, 1) * expo(t, 0.07) * 0.45 + sin(520, t) * expo(t, 0.03) * 0.3;
    }
    ajouter(b, bande(0.5, seed + 5, () => 160, 4, (t) => expo(t, 0.09) * 0.5), 0.02);
    return fondu(b, 0.0005, 0.12);
  };
  out("coup-a", coup(41, 74), 0.95);
  out("coup-b", coup(42, 66), 0.95);
  out("coup-c", coup(43, 60), 0.95);

  // --- plancher qui craque (0,9 s) : deux craquements de bois sec, grincement très court
  const pl = buf(0.9);
  ajouter(pl, bande(0.35, 51, (t) => 380 + 520 * Math.sin(t * 22) ** 2, 5, (t) => expo(t, 0.09) * att(t, 0.004)), 0);
  ajouter(pl, bande(0.28, 52, (t) => 520 + 300 * t, 6, (t) => expo(t, 0.06) * att(t, 0.003)), 0.3, 0.8);
  ajouter(pl, bruit(0.05, 53, () => 3000, (t) => expo(t, 0.008)), 0.3, 0.5);
  out("plancher", fondu(pl, 0.002, 0.15), 0.6);

  // --- souffle froid (1,8 s) : expiration longue, frémissement
  const so = bruit(1.8, 61, (t) => 900 + 700 * Math.sin(Math.PI * Math.min(1, t / 1.6)) ** 2, (t) => Math.sin(Math.PI * Math.min(1, t / 1.8)) ** 1.6);
  ajouter(so, bande(1.8, 62, () => 2600, 2, (t) => Math.sin(Math.PI * Math.min(1, t / 1.8)) * 0.1), 0);
  out("souffle", so, 0.5);

  // --- armoire qui racle le parquet (1,3 s) : friction à -sauts- (stick-slip), bois qui plie
  const ar = buf(1.3);
  {
    const r = rng(71);
    let y = 0;
    for (let i = 0; i < ar.length; i++) {
      const t = i / SR;
      const sl = 0.5 + 0.5 * Math.sin(TAU * (11 + 4 * t) * t);
      const env = Math.sin(Math.PI * Math.min(1, t / 1.3)) ** 0.7;
      y += (1 - Math.exp((-TAU * (180 + 400 * sl)) / SR)) * (r() * 2 - 1 - y);
      ar[i] = y * env * (0.4 + 0.9 * sl) + sin(70 + 26 * sl, t) * env * 0.35 + sin(130 + 60 * t, t) * env * sl * 0.12;
    }
  }
  out("armoire", fondu(ar, 0.02, 0.2), 0.8);

  // --- porte qui gémit en s'ouvrant (1,8 s) : grincement à fréquence glissante + friction
  const po = buf(1.8);
  {
    const r = rng(81);
    let ph = 0;
    let y = 0;
    for (let i = 0; i < po.length; i++) {
      const t = i / SR;
      const u = t / 1.8;
      const f = 85 + 240 * u ** 1.4 + 18 * Math.sin(TAU * 6.5 * t);
      ph += (TAU * f) / SR;
      const env = Math.sin(Math.PI * Math.min(1, u)) ** 0.8;
      y += (1 - Math.exp((-TAU * 700) / SR)) * (r() * 2 - 1 - y);
      po[i] = (Math.sin(ph) + 0.55 * Math.sin(2 * ph + 0.6) + 0.3 * Math.sin(3 * ph + 1.1)) * env * 0.5 + y * env * 0.35;
    }
  }
  out("porte", fondu(po, 0.04, 0.3), 0.8);

  // --- murmure à peine audible (1,8 s) : quatre syllabes chuchotées (souffle formanté)
  const mu = buf(1.8);
  for (const [t0, d, f1, f2] of [[0.1, 0.3, 700, 1900], [0.52, 0.22, 500, 1400], [0.8, 0.26, 620, 2300], [1.15, 0.5, 780, 2100]] as Array<[number, number, number, number]>) {
    const s1 = bande(d, 91 + Math.round(t0 * 10), () => f1, 5, (t) => Math.sin((Math.PI * t) / d) ** 1.5);
    const s2 = bande(d, 97 + Math.round(t0 * 10), () => f2, 6, (t) => Math.sin((Math.PI * t) / d) ** 1.5);
    ajouter(mu, s1, t0, 1);
    ajouter(mu, s2, t0, 0.6);
  }
  out("murmure", mu, 0.35);

  // --- pleurs étouffés (3,6 s) : trois sanglots à hauteur qui retombe, voix voilée
  const pe = buf(3.6);
  for (const [t0, f0, g] of [[0.2, 260, 1], [1.5, 240, 0.85], [2.6, 220, 0.7]] as Array<[number, number, number]>) {
    const d = 0.75;
    const b = buf(d);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = f0 * (1 - 0.22 * (t / d)) + 9 * Math.sin(TAU * 7 * t);
      ph += (TAU * f) / SR;
      const env = Math.sin(Math.PI * Math.min(1, t / d)) ** 1.4 * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 4.5 * t)));
      b[i] = (Math.sin(ph) * 0.5 + Math.sin(2 * ph) * 0.25 + Math.sin(3 * ph) * 0.1) * env;
    }
    ajouter(b, bande(d, 101 + Math.round(t0 * 10), () => 1500, 3, (t) => Math.sin((Math.PI * t) / d) * 0.3), 0);
    ajouter(pe, b, t0, g);
  }
  out("pleurs", fondu(pe, 0.05, 0.3), 0.45);

  // --- nappe de tension (boucle 16 s) : quinte grave qui bat, souffle sombre, deux battements de cœur lointains
  const tension = buf(L);
  const rt = rng(111);
  {
    let y = 0;
    for (let i = 0; i < tension.length; i++) {
      const t = i / SR;
      y += (1 - Math.exp((-TAU * 140) / SR)) * (rt() * 2 - 1 - y);
      tension[i] =
        sin(boucleF(55, L), t) * 0.5 +
        sin(boucleF(55.5, L), t, 0.8) * 0.4 +
        sin(boucleF(82.5, L), t, 1.3) * 0.22 * (0.6 + 0.4 * sin(1 / 8, t)) +
        sin(boucleF(110.75, L), t, 2) * 0.1 * (0.5 + 0.5 * sin(3 / 16, t, 1)) +
        y * 0.22;
    }
  }
  out("tension", tension, 0.55);

  // --- nappe tendre (boucle 16 s) : accord majeur ouvert, chaud, qui respire
  const tendre = buf(L);
  for (let i = 0; i < tendre.length; i++) {
    const t = i / SR;
    const resp = 0.75 + 0.25 * sin(1 / 8, t, 0.5);
    tendre[i] =
      (sin(boucleF(220, L), t) * 0.5 + sin(boucleF(277.19, L), t, 0.4) * 0.34 + sin(boucleF(329.63, L), t, 1.1) * 0.4 + sin(boucleF(440, L), t, 2) * 0.2 + sin(boucleF(110, L), t) * 0.3) * resp +
      sin(boucleF(660.44, L), t, 0.2) * 0.05 * (0.5 + 0.5 * sin(5 / 16, t));
  }
  out("tendre", tendre, 0.5);

  // --- frisson de fantôme (2,4 s) : souffle clair qui monte, deux harmoniques qui glissent, scintillement
  const fa = buf(2.4);
  {
    const r = rng(121);
    for (let i = 0; i < fa.length; i++) {
      const t = i / SR;
      const u = t / 2.4;
      const env = Math.sin(Math.PI * Math.min(1, u)) ** 1.3;
      const f = 520 + 1300 * u;
      fa[i] = (sin(f, t) * 0.3 + sin(f * 1.5, t, 1) * 0.2 + sin(f * 2.01, t, 2) * 0.12) * env + (r() * 2 - 1) * 0.06 * env * (0.5 + 0.5 * Math.sin(31 * t));
    }
  }
  out("fantome", fondu(fa, 0.2, 0.5), 0.55);

  // --- clic de lampe qui s'éteint (0,25 s) : relais sec + petit « tunk » grave
  const cli = buf(0.25);
  ajouter(cli, bruit(0.04, 131, () => 4200, (t) => expo(t, 0.006)), 0, 1);
  for (let i = 0; i < cli.length; i++) {
    const t = i / SR;
    cli[i] += sin(160, t) * expo(t, 0.05) * 0.7 + sin(900, t) * expo(t, 0.012) * 0.3;
  }
  out("clic", fondu(cli, 0.0004, 0.05), 0.7);

  // --- volet qui claque (0,6 s) : battant de bois sur la façade, petit écho
  const vo = buf(0.6);
  for (const [t0, g] of [[0, 1], [0.09, 0.4]] as Array<[number, number]>) {
    const c = buf(0.3);
    const n = bruit(0.3, 141 + Math.round(t0 * 100), (t) => 2800 * expo(t, 0.015) + 400, (t) => expo(t, 0.03));
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = n[i] + sin(260, t) * expo(t, 0.05) * 0.8 + sin(610, t, 1) * expo(t, 0.025) * 0.35;
    }
    ajouter(vo, c, t0, g);
  }
  out("volet", fondu(vo, 0.0005, 0.1), 0.8);

  return ["vent", "tictac", "minuit", "coup-a", "coup-b", "coup-c", "plancher", "souffle", "armoire", "porte", "murmure", "pleurs", "tension", "tendre", "fantome", "clic", "volet"].map((n) => `${n}.wav`);
}
