/**
 * Sons propres à « Bruits phonk » : phonk 100 % synthétisé (808 distordue, kick, clap, charleston, cowbell), groove de 2 mesures à
 * 140 BPM, rampe de ralentissement 140 → 70 BPM avec chute de hauteur, groove grave à 70 BPM (clair et étouffé), bruitages qui se
 * transforment en musique (claquement → kick, pas → basse 808, klaxon → cowbell), kick massif, toux, voiture qui dérape, bips (cowbell
 * de la ville, moniteur cardiaque), ambiance de chambre d'hôpital, montée du cœur et explosion de la ville.
 * Aucune voix échantillonnée, aucun échantillon externe : tout est calculé (déterministe). Générés par
 * `npx tsx scripts/gen-sfx-bruitsphonk.ts` dans video/public/sfx/bruitsphonk/.
 * Les motifs rythmiques et la rampe de tempo DOIVENT rester identiques à ceux de video/histoire/blocs/conte/bruitsphonk/rythme.ts.
 */
import path from "node:path";
import { SR, writeWav } from "./synth";

// ------------------------------------------------------------------ Rythme (copie de rythme.ts)
const BPM0 = 140;
const BPM1 = 70;
const B_RAMP0 = 24;
const B_RAMP1 = 28;
const D_RAMP = ((B_RAMP1 - B_RAMP0) * 60) / ((BPM0 + BPM1) / 2);
const KICK_A = [0, 1.5, 2.5];
const KICK_B = [0, 1.5, 2.5, 3.5];
const CLAP = [1, 3];
const COW_FORT = [0, 1.5, 2.5, 3.5];
const COW_FAIBLE = [0.5, 1, 2, 3];
/** instant (s) du temps b (battements) pour une rampe qui commence au temps 0 de la rampe (b = 0 → 4) */
function tRampe(b: number): number {
  const a = 35 / D_RAMP;
  return (BPM0 - Math.sqrt(BPM0 * BPM0 - 4 * a * 60 * b)) / (2 * a);
}

// ------------------------------------------------------------------ Outils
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
/** Bruit passe-haut simple (différence), × enveloppe. */
function aigu(sec: number, seed: number, env: (t: number) => number, mix = 1) {
  const b = buf(sec);
  const r = rng(seed);
  let p = 0;
  for (let i = 0; i < b.length; i++) {
    const x = r() * 2 - 1;
    b[i] = (x - p * mix) * env(i / SR);
    p = x;
  }
  return b;
}
/** Passe-bas à un pôle, fréquence de coupure variable dans le temps. */
function passeBas(b: Float32Array, coupe: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * coupe(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
const sat = (x: number, d: number) => Math.tanh(x * d) / Math.tanh(d);

// ------------------------------------------------------------------ Instruments (mono)
/** Kick : sinus qui plonge de f0 à f1, clic de départ ; `hauteur` change tout (rampe : plus grave). */
function kick(hauteur = 1, dur = 0.55, decay = 0.2, f0 = 170, f1 = 46) {
  const b = buf(dur);
  let ph = 0;
  const r = rng(5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = (f1 + (f0 - f1) * expo(t, 0.03)) * hauteur;
    ph += (TAU * f) / SR;
    b[i] = Math.sin(ph) * expo(t, decay) * att(t, 0.001) * 1.1 + (r() * 2 - 1) * expo(t, 0.004) * 0.35;
  }
  return fondu(b, 0.0008, 0.02);
}
/** 808 : sinus grave à glissando, saturé, tenue puis relâchement. */
function basse808(freq: number, dur: number, drive = 3.2, vol = 1) {
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = freq * (1 + 0.9 * expo(t, 0.018));
    ph += (TAU * f) / SR;
    const e = att(t, 0.004) * expo(t, Math.max(0.25, dur * 0.7)) * (t > dur - 0.05 ? Math.max(0, (dur - t) / 0.05) : 1);
    b[i] = sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.4) + 0.28 * Math.sin(3 * ph + 1), drive * 1.6) * e * vol;
  }
  return b;
}
function clap(hauteur = 1, dur = 0.24) {
  const b = buf(dur);
  const parts = [0, 0.011, 0.022].map((t0, k) => bande(dur, 30 + k, () => 1500 * hauteur, 1.1, (t) => (t >= t0 ? expo(t - t0, k === 2 ? 0.07 : 0.012) : 0)));
  for (const p of parts) for (let i = 0; i < b.length; i++) b[i] += p[i] * 0.9;
  return fondu(b, 0.0005, 0.03);
}
function charley(ouvert = false, seed = 1) {
  const d = ouvert ? 0.22 : 0.07;
  return fondu(aigu(d, 40 + seed, (t) => expo(t, ouvert ? 0.07 : 0.016) * att(t, 0.0008)), 0.0004, 0.01);
}
/** Cowbell : deux carrés inharmoniques filtrés + attaque métallique. */
function cowbell(f = 587, dur = 0.34, vol = 1) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const carre = (fr: number) => Math.sign(Math.sin(TAU * fr * t)) * 0.5;
    b[i] = (carre(f) * 0.6 + carre(f * 1.4448) * 0.6) * expo(t, 0.09) * att(t, 0.0008) * vol;
  }
  const p = bande(dur, 77, () => f * 1.5, 2.2, (t) => expo(t, 0.05));
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.55 + p[i] * 0.5;
  passeBas(b, () => 5200);
  return fondu(b, 0.0005, 0.03);
}

/** Une mesure de groove (`mes` 0 = motif A, 1 = motif B) : kick, 808, clap, charleston, cowbell. La grille de temps est fournie par `tps(b)`. */
type Groove = { duree: number; dir: (mes: number, tps: (b: number) => number, hauteur: (t: number) => number, mix: { kick: number; bass: number; clap: number; hat: number; cow: number }) => Float32Array };
function mesure(duree: number, mes: number, tps: (b: number) => number, hauteur: (t: number) => number, mix: { kick: number; bass: number; clap: number; hat: number; cow: number }) {
  const out = buf(duree + 1.4);
  const noyau = mes === 0 ? KICK_A : KICK_B;
  const notes = mes === 0 ? [43.65, 43.65, 49.0, 43.65] : [43.65, 41.2, 49.0, 55.0];
  noyau.forEach((o, k) => {
    const t = tps(o);
    const h = hauteur(t);
    ajouter(out, kick(h), t, 0.9 * mix.kick);
    const prochain = k + 1 < noyau.length ? tps(noyau[k + 1]) : tps(4);
    ajouter(out, basse808(notes[k % notes.length] * h, Math.max(0.2, prochain - t - 0.01), 3.2, 0.85 * mix.bass), t, 1);
  });
  for (const o of CLAP) ajouter(out, clap(hauteur(tps(o))), tps(o), 0.55 * mix.clap);
  for (let s = 0; s < 16; s++) {
    const o = s * 0.25;
    const roule = (mes === 1 && s >= 14) || (mes === 0 && s === 15);
    const v = s % 4 === 0 ? 0.5 : s % 2 === 0 ? 0.35 : 0.22;
    ajouter(out, charley(s === 14 && mes === 0, s + mes * 16), tps(o), v * mix.hat * (roule ? 1.2 : 1));
    if (roule && s % 2 === 1) ajouter(out, charley(false, 90 + s), tps(o + 0.125), 0.2 * mix.hat);
  }
  const cf = (b: number, fort: boolean, f: number) => ajouter(out, cowbell(f * hauteur(tps(b)), 0.3), tps(b), (fort ? 0.42 : 0.2) * mix.cow);
  COW_FORT.forEach((o, k) => cf(o, true, k % 2 ? 845 : 587));
  COW_FAIBLE.forEach((o, k) => cf(o, false, k % 2 ? 700 : 940));
  return out;
}
void ((): Groove | null => null);

export function genererBruitsphonk(dir: string) {
  const out = (n: string, b: Float32Array, peak: number) => writeWav(path.join(dir, `${n}.wav`), norm(b, peak));
  const MIX = { kick: 0.9, bass: 0.9, clap: 1.1, hat: 1, cow: 1.5 };
  const un = (h: number) => () => h;

  // --- groove 140 BPM : 2 mesures (8 temps), boucle exacte
  {
    const sp = 60 / BPM0;
    const L = 8 * sp;
    const b = buf(L + 1.4);
    for (let m = 0; m < 2; m++) ajouter(b, mesure(4 * sp, m, (o) => o * sp, un(1), MIX), m * 4 * sp, 1);
    // boucle : la queue (> L) revient se mélanger au début pour qu'il n'y ait pas de coupure
    const o2 = buf(L);
    for (let i = 0; i < o2.length; i++) o2[i] = b[i] + (i + o2.length < b.length ? b[i + o2.length] : 0);
    out("groove-140", o2, 0.92);
  }

  // --- rampe : mesure A sur 4 temps dont le tempo passe de 140 à 70 BPM, hauteur qui chute (1 → 0,66), filtre qui se ferme
  {
    const tps = (o: number) => tRampe(o);
    const hauteur = (t: number) => 1 - 0.34 * Math.min(1, t / D_RAMP);
    const b = mesure(D_RAMP, 0, tps, hauteur, MIX);
    passeBas(b, (t) => 9000 * Math.pow(0.16, Math.min(1, t / D_RAMP)));
    out("rampe", b.subarray(0, Math.round((D_RAMP + 0.9) * SR)), 0.92);
  }

  // --- 70 BPM : mesure B claire et grave (reste de la rampe), mesure A étouffée (la ville qui baisse le volume)
  {
    const sp = 60 / BPM1;
    const g = mesure(4 * sp, 1, (o) => o * sp, un(0.66), MIX);
    passeBas(g, () => 1600);
    out("groove-70-b", g.subarray(0, Math.round((4 * sp + 0.9) * SR)), 0.9);
    const L = 4 * sp;
    const m = mesure(L, 0, (o) => o * sp, un(0.66), { kick: 1, bass: 1, clap: 0.15, hat: 0.1, cow: 0.2 });
    passeBas(m, () => 260);
    const o2 = buf(L);
    for (let i = 0; i < o2.length; i++) o2[i] = m[i] + (i + L * SR < m.length ? m[i + o2.length] : 0);
    out("groove-70-sourd", o2, 0.92);
  }

  // --- teaser et bruitages qui se transforment en musique
  // claquement de porte → kick
  {
    const c = buf(1.1);
    ajouter(c, bruit(0.12, 3, () => 2600, (t) => expo(t, 0.05) * att(t, 0.0006)), 0, 0.9);
    const th = buf(0.12);
    for (let i = 0; i < th.length; i++) th[i] = sin(130, i / SR) * expo(i / SR, 0.035);
    ajouter(c, th, 0, 0.8);
    ajouter(c, kick(1, 0.9, 0.3, 190, 44), 0.035, 1.0);
    ajouter(c, basse808(43.65, 0.9, 3.5, 0.55), 0.04, 1);
    ajouter(c, bande(0.5, 8, () => 900, 1.5, (t) => expo(t, 0.18) * 0.18), 0.05, 1);
    out("claque-kick", c, 0.95);
  }
  // pas → basse 808
  {
    const c = buf(1.2);
    ajouter(c, bande(0.09, 12, () => 1100, 1.4, (t) => expo(t, 0.022) * att(t, 0.0005)), 0, 0.8);
    ajouter(c, bruit(0.12, 14, () => 380, (t) => expo(t, 0.05)), 0, 0.6);
    ajouter(c, basse808(43.65, 1.1, 3.4, 0.95), 0.018, 1);
    out("pas-808", c, 0.9);
  }
  // klaxon → cowbell
  {
    const c = buf(0.95);
    const klaxon = buf(0.3);
    for (let i = 0; i < klaxon.length; i++) {
      const t = i / SR;
      const e = att(t, 0.01) * (t > 0.22 ? Math.max(0, (0.3 - t) / 0.08) : 1);
      klaxon[i] = (Math.sign(Math.sin(TAU * 420 * t)) * 0.25 + Math.sign(Math.sin(TAU * 523 * t)) * 0.25 + sin(840, t) * 0.12) * e;
    }
    ajouter(c, klaxon, 0, 0.8);
    ajouter(c, cowbell(587, 0.6, 1), 0.2, 1.0);
    ajouter(c, cowbell(845, 0.5, 0.7), 0.34, 0.7);
    out("klaxon-cow", c, 0.9);
  }
  // 808 et cowbell du teaser (« musique », « phonk »)
  out("808-teaser", basse808(46.25, 0.9, 3.4, 1), 0.9);
  {
    const c = buf(0.9);
    ajouter(c, cowbell(587, 0.5, 1), 0, 1);
    ajouter(c, cowbell(845, 0.5, 0.8), 0.14, 0.8);
    out("cowbell-teaser", c, 0.9);
  }
  // montée avant la chute du groove
  {
    const L = 1.0;
    const b = buf(L);
    const r = bande(L, 61, (t) => 300 + 7200 * (t / L) ** 2, 1.4, (t) => (t / L) ** 1.5 * 0.7);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = r[i] + sin(180 + 900 * (t / L) ** 2, t) * 0.18 * (t / L);
    }
    out("montee", fondu(b, 0.05, 0.01), 0.7);
  }
  // chute : impact + crash
  {
    const c = buf(2.0);
    ajouter(c, kick(1, 1.2, 0.34, 200, 40), 0, 1);
    ajouter(c, basse808(43.65, 1.8, 3.6, 0.7), 0, 1);
    ajouter(c, aigu(1.8, 71, (t) => expo(t, 0.45) * 0.5), 0, 0.45);
    out("chute", c, 0.95);
  }
  // kick massif (la toux), énorme et long
  {
    const c = buf(2.6);
    ajouter(c, kick(0.9, 1.4, 0.55, 230, 34), 0, 1);
    ajouter(c, basse808(36.7, 2.2, 4.4, 1), 0, 1);
    ajouter(c, bruit(0.5, 22, () => 4200, (t) => expo(t, 0.05) * att(t, 0.0004)), 0, 0.6);
    ajouter(c, bruit(2.4, 23, () => 320, (t) => expo(t, 0.7) * 0.45), 0.02, 1);
    out("kick-massif", c, 0.97);
  }
  // toux de Kaï : trois quintes
  {
    const c = buf(1.1);
    const quinte = (t0: number, d: number, f: number) => {
      const b = buf(d);
      const voix = (tt: number) => Math.sign(Math.sin(TAU * f * tt)) * 0.18 + sin(f * 2, tt) * 0.12;
      const n = bande(d, 90 + Math.round(t0 * 10), () => 1100, 1.2, (tt) => expo(tt, d * 0.28) * att(tt, 0.004));
      for (let i = 0; i < b.length; i++) {
        const tt = i / SR;
        b[i] = n[i] * 0.9 + voix(tt) * expo(tt, d * 0.3) * att(tt, 0.006);
      }
      passeBas(b, () => 2400);
      ajouter(c, b, t0, 1);
    };
    quinte(0.0, 0.2, 170);
    quinte(0.3, 0.2, 160);
    quinte(0.58, 0.32, 150);
    out("toux", c, 0.7);
  }
  // voiture qui dérape : crissement + moteur, 3,4 s
  {
    const L = 3.4;
    const c = buf(L);
    const sq = bande(L, 31, (t) => 1500 + 280 * Math.sin(t * 9) + 500 * t, 4, (t) => att(t, 0.25) * (t > 2.4 ? Math.max(0, (3.2 - t) / 0.8) : 1) * 0.5);
    ajouter(c, sq, 0, 1);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] += sin(1340 + 140 * Math.sin(t * 6) + 220 * t, t) * 0.07 * att(t, 0.3) * (t > 2.4 ? Math.max(0, (3.2 - t) / 0.8) : 1);
      const f = 70 + 180 * Math.min(1, t / 1.9);
      c[i] += (Math.sign(Math.sin(TAU * f * t)) * 0.2 + sin(f * 0.5, t) * 0.2) * att(t, 0.1) * (t > 2.0 ? Math.max(0, (3.1 - t) / 1.1) : 1);
    }
    out("drift", passeBas(c, (t) => 5200 - 1200 * (t / L)), 0.8);
  }

  // --- bips : cowbell de la ville, moniteur cardiaque
  out("bip-cowbell", cowbell(620, 0.42, 1), 0.85);
  {
    const b = buf(0.2);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = (sin(1000, t) * 0.85 + sin(2000, t) * 0.12) * att(t, 0.004) * (t < 0.1 ? 1 : expo(t - 0.1, 0.03));
    }
    out("bip-moniteur", fondu(b, 0.003, 0.02), 0.7);
  }
  {
    // bip qui se transforme : le cowbell devient le bip du moniteur (porte qui s'ouvre)
    const b = buf(0.6);
    ajouter(b, cowbell(620, 0.42, 1), 0, 0.9);
    const bp = buf(0.2);
    for (let i = 0; i < bp.length; i++) {
      const t = i / SR;
      bp[i] = sin(1000, t) * att(t, 0.004) * (t < 0.1 ? 1 : expo(t - 0.1, 0.03));
    }
    ajouter(b, bp, 0.12, 0.8);
    out("bip-fusion", fondu(b, 0.001, 0.03), 0.8);
  }

  // --- la porte blanche
  {
    const L = 1.9;
    const c = buf(L);
    ajouter(c, bande(0.05, 51, () => 1800, 2, (t) => expo(t, 0.01)), 0, 0.9); // loquet
    ajouter(c, bande(0.9, 52, (t) => 380 + 520 * (t / 0.9), 5, (t) => att(t, 0.1) * (t > 0.7 ? Math.max(0, (0.9 - t) / 0.2) : 1) * 0.4), 0.08, 1); // gond
    const air = buf(1.5);
    for (let i = 0; i < air.length; i++) {
      const t = i / SR;
      const sw = Math.sin((Math.PI * t) / 1.5) ** 2;
      air[i] = (sin(2093, t) * 0.12 + sin(3136, t) * 0.1 + sin(4186, t, 1) * 0.07 + sin(5274, t) * 0.04) * sw;
    }
    ajouter(c, air, 0.3, 0.7);
    out("porte-ouvre", fondu(c, 0.001, 0.2), 0.7);
  }

  // --- chambre d'hôpital : ton de pièce (ventilation, néon), boucle 16 s
  {
    const L = 16;
    const N = L + 0.5;
    const b = bruit(N, 5, () => 420, () => 0.06);
    const r = rng(9);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(60, t) * 0.012 + sin(120, t, 1) * 0.006 + (sin(100, t) * 0.004 + sin(300, t) * 0.0025) * (0.7 + 0.3 * sin(0.5, t));
    }
    for (let g = 0; g < 4; g++) ajouter(b, bande(0.25, 81 + g, () => 1100 + r() * 500, 3, (t) => expo(t, 0.05) * 0.16), 2 + g * 3.7 + r(), 1);
    const o2 = buf(L);
    const x = Math.round(0.5 * SR);
    for (let i = 0; i < o2.length; i++) {
      o2[i] = i < x ? b[i] * (i / x) + b[L * SR + i] * (1 - i / x) : b[i];
    }
    out("salle", o2, 0.5);
  }
  // --- rue la nuit, boucle 16 s : grondement très grave et lointain
  {
    const L = 16;
    const N = L + 0.5;
    const b = bruit(N, 15, () => 150, () => 0.12);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(50, t) * 0.02 * (0.7 + 0.3 * sin(0.37, t)) + sin(75, t, 2) * 0.01;
    }
    const o2 = buf(L);
    const x = Math.round(0.5 * SR);
    for (let i = 0; i < o2.length; i++) o2[i] = i < x ? b[i] * (i / x) + b[L * SR + i] * (1 - i / x) : b[i];
    out("rue-nuit", o2, 0.5);
  }

  // --- le cœur repart : montée qui s'accélère (1,4 s), puis explosion de la ville (3 s)
  {
    const L = 1.45;
    const b = buf(L);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const u = t / L;
      const f = 110 + 1500 * u * u;
      ph += (TAU * f) / SR;
      const trem = 0.55 + 0.45 * Math.sin(TAU * (3 + 16 * u * u) * t);
      b[i] = (Math.sin(ph) * 0.32 + Math.sign(Math.sin(ph * 0.5)) * 0.1) * trem * u * u;
    }
    const n = bande(L, 41, (t) => 400 + 6000 * (t / L) ** 2, 1.3, (t) => (t / L) ** 2 * 0.5);
    for (let i = 0; i < b.length; i++) b[i] += n[i];
    out("coeur-monte", fondu(b, 0.05, 0.005), 0.75);
  }
  {
    const L = 3.2;
    const c = buf(L);
    ajouter(c, kick(0.85, 1.6, 0.6, 240, 32), 0, 1);
    ajouter(c, basse808(36.7, 2.6, 4.6, 1), 0, 1);
    ajouter(c, basse808(55, 1.6, 4, 0.5), 0.0, 1);
    ajouter(c, aigu(2.6, 91, (t) => expo(t, 0.7) * 0.6), 0, 0.5);
    ajouter(c, bruit(0.4, 92, () => 5000, (t) => expo(t, 0.04) * att(t, 0.0004)), 0, 0.7);
    ajouter(c, bande(3, 93, (t) => 2400 - 1400 * (t / 3), 1.2, (t) => expo(t, 0.9) * 0.2), 0.04, 1);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] += (sin(523.25, t) + sin(659.25, t) + sin(783.99, t) + sin(1046.5, t)) * 0.05 * expo(t, 1.1) * att(t, 0.01);
    }
    out("explosion", c, 0.97);
  }
}
