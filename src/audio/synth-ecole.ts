/**
 * Bruitages de « École / Diapason » (vidéo ecole-diapason) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Diapasons (pings de plus en plus aigus sur Fa – Lab – Do – Fa), sonnerie électrique d'école, pas d'élèves, néons, porte lourde, tuyau qui goutte,
 * éponge sur tableau, plateau, gloussements étouffés, fausset strident, VOIX D'HOMME GRAVE synthétique (Fa2 = 87 Hz, formants « mm/oh »,
 * vibrato lent) et BERCEUSE du père (Fa majeur : Fa – La – Do | La – Sib – La | Sol – Fa), verres qui tintent, poussière, pigeons, porte condamnée,
 * vent de puits, corde, ciseau sur la pierre, cloche très lointaine, drapeau, larsen de micro, Diapason qui s'affole, vitres, GRANDE cloche de bronze,
 * grondement de la tour, notes de cloche chaudes pour la berceuse. Générés par `npx tsx scripts/gen-sfx-ecole.ts` dans video/public/sfx/ecole/.
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bruit, bande, aigu, passeBas, passeHaut, filtreBande, periodique, reverbe, avecReverbe,
  chant, melodieChantee, cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, pasPierre, ecrireSfx, ecrireManifeste, fper, type NoteChant,
} from "./synth-numbers";

const fperS = (f: number, s: number) => Math.max(1, Math.round(f * s)) / s;

/** Impulsions irrégulières filtrées : grincement bois/métal (stick-slip). */
function grincement(dur: number, taux: (t: number) => number, centre: (t: number) => number, q: number, env: (t: number) => number, graine: number) {
  const b = buf(dur);
  const r = rng(graine);
  let ph = 0;
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += taux(t) / SR;
    let x = 0;
    if (ph >= 1) {
      ph -= 1;
      x = 0.4 + 0.6 * r();
    }
    x += (r() * 2 - 1) * 0.02;
    const f = 2 * Math.sin((Math.PI * Math.min(centre(t), 9000)) / SR);
    lp += f * bp;
    const hp = x * 6 - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}
/** Diapason : fondamentale + partiel de fourche (≈ 6,27 f), très longue résonance. */
function diapason(f: number, dur: number, tau: number) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * expo(t, tau) + 0.22 * sin(f * 6.267, t, 1) * expo(t, tau * 0.07) + 0.06 * sin(f * 2, t) * expo(t, tau * 0.3)) * att(t, 0.0015);
  }
  ajouter(b, aigu(0.01, 401, (t) => expo(t, 0.002)), 0, 0.25);
  return fondu(b, 0.0004, Math.min(0.6, dur * 0.2));
}
function diapasonZero() {
  const b = diapason(174.61, 1.6, 0.32);
  for (let i = 0; i < b.length; i++) b[i] += sin(87.31, i / SR) * expo(i / SR, 0.22) * 0.55 * att(i / SR, 0.002) + sin(261.9, i / SR, 1) * expo(i / SR, 0.12) * 0.25;
  return fondu(b, 0.0004, 0.3);
}
function sonnerie(dur = 1.7) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const gate = Math.sin(TAU * 21 * t) > -0.15 ? 1 : 0.12; // battant : « rrrrring »
    const x = sin(2140, t) + 0.6 * sin(3330, t) + 0.35 * sin(1070, t) + 0.25 * sin(4280, t);
    const e = (t < dur - 0.05 ? 1 : (dur - t) / 0.05) * att(t, 0.003);
    b[i] = Math.tanh(x * 1.5) * gate * e * (0.8 + 0.2 * Math.sin(TAU * 7 * t));
  }
  return passeHaut(b, 700);
}
function pasCour(graine: number, dur = 3.2) {
  const b = buf(dur);
  const r = rng(420 + graine);
  let t = 0.1;
  let k = 0;
  while (t < dur - 0.4) {
    const rangs = 1 + Math.floor(r() * 2); // quelques élèves en même temps
    for (let q = 0; q < rangs; q++) ajouter(b, pasPierre(1 + ((k + q) % 2)), t + q * (0.03 + 0.04 * r()), 0.3 + 0.5 * r());
    t += 0.3 + 0.12 * r();
    k++;
  }
  // cartables : frottement de tissu et boucles métalliques
  for (let c = 0; c < 3; c++) {
    const t0 = 0.3 + r() * (dur - 1.2);
    ajouter(b, bande(0.28, 430 + graine * 3 + c, () => 2800, 0.8, (u) => lisse(u / 0.05) * lisse((0.28 - u) / 0.12) * 0.5), t0, 0.35);
    ajouter(b, bande(0.06, 440 + graine * 3 + c, () => 4200, 3, (u) => expo(u, 0.015)), t0 + 0.05, 0.25);
  }
  return fondu(b, 0.01, 0.3);
}
function neonBoucle(secondes = 6) {
  const n = Math.round(secondes * SR);
  const b = new Float32Array(n);
  const r = rng(450);
  const f100 = fperS(100, secondes);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = (sin(f100, t) * 0.5 + sin(2 * f100, t, 1) * 0.28 + sin(3 * f100, t, 2) * 0.2 + sin(4 * f100, t, 0.5) * 0.12) * (0.85 + 0.15 * Math.sin(TAU * fperS(0.5, secondes) * t));
  }
  const crac = new Float32Array(n);
  for (let k = 0; k < 26; k++) {
    const t0 = Math.floor(r() * (secondes - 0.3) * SR);
    const c = bande(0.02, 460 + k, () => 3000 + r() * 4000, 2.5, (t) => expo(t, 0.004));
    const g = 0.2 + 0.7 * r();
    for (let i = 0; i < c.length; i++) crac[(t0 + i) % n] += c[i] * g;
  }
  const hiss = new Float32Array(n);
  for (let i = 0; i < n; i++) hiss[i] = r() * 2 - 1;
  const h = periodique(hiss, (t3) => passeHaut(t3, 5000));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = b[i] * 0.5 + crac[i] * 0.7 + h[i] * 0.1;
  return out;
}
function porteLourde() {
  const b = buf(1.9);
  ajouter(b, grincement(1.0, (t) => 34 - 12 * t, (t) => 380 + 150 * Math.sin(t * 7), 5, (t) => lisse(t / 0.15) * lisse((1.0 - t) / 0.25) * 0.6, 470), 0.05, 1);
  const t0 = 1.1;
  for (let i = 0; i < Math.round(0.7 * SR); i++) {
    const t = i / SR;
    b[Math.round(t0 * SR) + i] += (sin(72 * (1 + 0.7 * expo(t, 0.03)), t) * 0.9 + sin(144, t, 1) * 0.35) * expo(t, 0.16) * att(t, 0.002);
  }
  ajouter(b, bruit(0.3, 471, () => 700, (t) => expo(t, 0.05)), t0, 0.7);
  ajouter(b, bande(0.2, 472, () => 1700, 2, (t) => expo(t, 0.02)), t0 + 0.002, 0.3);
  return fondu(b, 0.003, 0.2);
}
function gouttePuis(f: number) {
  const b = buf(2.2);
  // la goutte : sinusoïde qui monte très vite
  for (let i = 0; i < Math.round(0.12 * SR); i++) {
    const t = i / SR;
    b[i] += sin(f * (1 + 0.9 * (1 - expo(t, 0.015))), t) * expo(t, 0.03) * att(t, 0.0008) * 0.7;
  }
  // le tuyau métallique répond : modes creux
  for (const [r, a, d] of [[0.14, 1, 0.55], [0.28, 0.6, 0.4], [0.43, 0.35, 0.3], [0.69, 0.18, 0.2]] as number[][]) {
    for (let i = 0; i < Math.round(1.9 * SR); i++) {
      const t = i / SR;
      b[Math.round(0.02 * SR) + i] += sin(f * r * 1.4, t, r) * a * expo(t, d) * att(t, 0.004) * 0.5;
    }
  }
  const r = reverbe(b, 0.83, 0.55, 1.2);
  for (let i = 0; i < b.length; i++) b[i] += r[i] * 0.55;
  return fondu(b, 0.0005, 0.4);
}
function eponge() {
  const dur = 1.5;
  const b = bande(dur, 480, () => 1400, 0.9, (t) => lisse(t / 0.1) * lisse((dur - t) / 0.2) * (0.45 + 0.55 * Math.abs(Math.sin(TAU * 1.3 * t))));
  const c = bande(dur, 481, () => 380, 1.4, (t) => lisse(t / 0.1) * lisse((dur - t) / 0.2) * Math.abs(Math.sin(TAU * 1.3 * t)) * 0.8);
  for (let i = 0; i < b.length; i++) b[i] += c[i];
  return passeBas(b, () => 3400);
}
function plateau() {
  const b = buf(0.75);
  const clac = (t0: number, g: number) => {
    ajouter(b, bande(0.1, 490, () => 950, 1.5, (t) => expo(t, 0.018)), t0, g);
    ajouter(b, aigu(0.015, 491, (t) => expo(t, 0.003)), t0, g * 0.25);
    for (let i = 0; i < Math.round(0.25 * SR); i++) b[Math.round(t0 * SR) + i] += (sin(230, i / SR) + 0.5 * sin(520, i / SR, 1)) * expo(i / SR, 0.05) * g * 0.7;
  };
  clac(0, 1);
  clac(0.14, 0.4);
  clac(0.22, 0.2);
  return fondu(b, 0.0004, 0.2);
}
function gloussement(f0: number, graine: number, nb: number) {
  const dur = nb * 0.17 + 0.5;
  const g = chant((t) => f0 * (1 + 0.18 * Math.sin(TAU * 2.4 * t)) * (1 - 0.1 * t), dur, "ah", { vib: 0.02, vibHz: 8, amp: (t) => {
    const k = Math.floor(t / 0.17);
    if (k >= nb) return 0;
    const u = (t - k * 0.17) / 0.17;
    return Math.sin(Math.PI * Math.min(1, u * 1.3)) ** 1.5 * (1 - 0.06 * k);
  }, tilt: 1.0 });
  passeBas(g, () => 1000);
  const r = reverbe(Float32Array.from(g), 0.8, 0.7, 0.9);
  for (let i = 0; i < g.length; i++) g[i] = g[i] * 0.6 + r[i] * 0.9;
  return fondu(g, 0.02, 0.2);
}
function fausset() {
  const dur = 0.85;
  const b = buf(dur);
  const note = (t0: number, f: number, d: number) => {
    const v = chant((t) => f * (1 + 0.04 * Math.exp(-t / 0.04)), d + 0.05, "ii", { vib: 0.025, vibHz: 6.3, tilt: 0.55, plafond: 7000, souffle: 0.08, amp: (t) => lisse(t / 0.015) * lisse((d - t) / 0.06) });
    ajouter(b, v, t0, 1);
  };
  note(0.02, 622.25, 0.17);
  note(0.27, 783.99, 0.24);
  return fondu(b, 0.005, 0.1);
}
/** La note du père : Fa2 chantonné « mm » puis « oh », vibrato lent, harmoniques 2 et 3 renforcées. */
function notePere(dur: number, ampleur: number) {
  const f0 = (t: number) => 87.31 * (1 + 0.004 * Math.sin(t * 2.1));
  const amp = (t: number) => lisse(t / 0.28) * lisse((dur - t) / 0.35) * (0.7 + 0.3 * lisse(t / (dur * 0.7)));
  const mm = chant(f0, dur, "mm", { amp });
  const oh = chant(f0, dur, "oh", { amp });
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const u = lisse((i / SR - 0.15) / 0.5); // mm -> oh
    b[i] = mm[i] * (1 - u) + oh[i] * u;
  }
  if (ampleur > 0) {
    // plus grand : doublure à l'octave et chœur léger, réverbération de pièce
    const haut = chant((t) => 174.62 * (1 + 0.004 * Math.sin(t * 2.1)), dur, "oh", { amp: (t) => amp(t) * 0.55, vib: 0.013 });
    const chb = chant((t) => 87.31 * 1.0035 * (1 + 0.004 * Math.sin(t * 2.4)), dur, "oh", { amp: (t) => amp(t) * 0.7, vibHz: 4.1 });
    for (let i = 0; i < b.length; i++) b[i] = b[i] + haut[i] * ampleur + chb[i] * ampleur * 0.8;
    const r = reverbe(Float32Array.from(b), 0.84, 0.5, 1.2);
    for (let i = 0; i < b.length; i++) b[i] += r[i] * 0.45 * ampleur;
  }
  return fondu(b, 0.003, 0.6);
}
export const BERCEUSE_MIDI = [65, 69, 72, 69, 70, 69, 67, 65]; // Fa4 La4 Do5 La4 Sib4 La4 Sol4 Fa4
export const BERCEUSE_OFFS = [0, 0.55, 1.1, 1.75, 2.3, 2.85, 3.4, 4.0];
const BERCEUSE_DUR = [0.5, 0.5, 0.6, 0.5, 0.5, 0.5, 0.55, 1.3];
function berceuseHum() {
  const notes: NoteChant[] = BERCEUSE_MIDI.map((m, i) => [BERCEUSE_OFFS[i] + 0.05, m - 12, BERCEUSE_DUR[i]]);
  const b = melodieChantee(notes, "mm", { total: 5.8, vib: 0.007 });
  const r = reverbe(Float32Array.from(b), 0.82, 0.5);
  for (let i = 0; i < b.length; i++) b[i] += r[i] * 0.3;
  return fondu(b, 0.03, 0.4);
}
function grondementTour(dur = 3.6) {
  const b = buf(dur);
  const n = bruit(dur, 500, () => 150, (t) => 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 0.5) * lisse((dur - t) / 1.6) * (0.75 + 0.25 * Math.sin(TAU * 7 * t));
    b[i] = (n[i] * 2.2 + sin(87.31, t) * 0.55 + sin(174.6, t, 1) * 0.25 + sin(43.65, t) * 0.3) * e;
  }
  return b;
}
/** Verres qui tintent : quelques frappes de partiels aigus (≈ 2,4 – 6,8 kHz) + cliquetis. */
function verres(graine: number, frappes: number[], base: number) {
  const b = buf(1.6);
  const r = rng(510 + graine);
  frappes.forEach((t0, q) => {
    const f = base * (1 + 0.35 * r());
    const n = buf(0.9);
    for (const [rp, a, d] of [[1, 1, 0.22], [2.32, 0.5, 0.12], [3.7, 0.32, 0.07], [5.1, 0.2, 0.04]] as number[][]) for (let i = 0; i < n.length; i++) n[i] += sin(f * rp, i / SR, rp) * a * expo(i / SR, d);
    ajouter(b, n, t0, 0.5 - 0.1 * q);
    ajouter(b, aigu(0.012, 520 + graine * 7 + q, (t) => expo(t, 0.002)), t0, 0.2);
  });
  return fondu(b, 0.0005, 0.25);
}
function pigeons() {
  const dur = 3.4;
  const b = buf(dur);
  const r = rng(530);
  // envol : salves de battements (≈ 13 Hz), qui s'espacent en s'éloignant
  let t = 0.05;
  let pas = 0.055;
  while (t < 2.6) {
    const batt = bande(0.05, 531 + Math.floor(t * 100), () => 400 + 500 * r(), 1.1, (u) => lisse(u / 0.006) * expo(u, 0.016));
    ajouter(b, batt, t, (0.5 + 0.5 * r()) * Math.max(0.2, 1 - t / 3));
    t += pas * (0.9 + 0.3 * r());
    if (r() < 0.12) t += 0.12; // un battement manque, puis reprend
    pas *= 1.012;
  }
  ajouter(b, bande(2.6, 532, () => 3000, 0.6, (u) => lisse(u / 0.2) * lisse((2.6 - u) / 0.8) * 0.14), 0.05, 1);
  // roucoulements très discrets
  for (const t0 of [0.2, 0.55, 1.5]) ajouter(b, chant((u) => 300 * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, u / 0.3))), 0.34, "oh", { vib: 0.01, amp: (u) => lisse(u / 0.05) * lisse((0.3 - u) / 0.1) }), t0, 0.12);
  return fondu(b, 0.01, 0.5);
}
function porteCondamnee() {
  const dur = 3.0;
  const b = buf(dur);
  ajouter(b, grincement(dur, (t) => 24 + 16 * Math.sin(t * 2.3) + 10 * t / dur, (t) => 520 + 360 * lisse(t / dur), 6, (t) => lisse(t / 0.3) * lisse((dur - t) / 0.4) * (0.5 + 0.5 * Math.abs(Math.sin(TAU * 0.9 * t))) * 0.7, 540), 0, 1);
  for (const t0 of [1.1, 2.2]) {
    ajouter(b, bande(0.25, 541, () => 340, 2.4, (t) => expo(t, 0.05)), t0, 0.7);
    for (let i = 0; i < Math.round(0.3 * SR); i++) b[Math.round(t0 * SR) + i] += sin(130, i / SR) * expo(i / SR, 0.06) * 0.6;
  }
  return fondu(b, 0.01, 0.4);
}
function ventPuits(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(550);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const a = periodique(b, (t3) => filtreBande(t3, 230, 7));
  const c = periodique(b, (t3) => filtreBande(t3, 480, 9));
  const d = periodique(b, (t3) => filtreBande(t3, 140, 5));
  const f1 = fperS(0.25, secondes);
  const f2 = fperS(0.125, secondes);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = a[i] * (0.5 + 0.5 * Math.sin(TAU * f1 * t)) + c[i] * 0.7 * (0.5 + 0.5 * Math.sin(TAU * f2 * t + 1.5)) + d[i] * 0.9 * (0.5 + 0.5 * Math.sin(TAU * f1 * t + 3));
  }
  return out;
}
function cordeFrotte() {
  const dur = 2.2;
  const b = buf(dur);
  const lobe = (t: number, a: number, c: number) => lisse((t - a) / 0.15) * lisse((c - t) / 0.3);
  const f = bande(dur, 560, (t) => 900 + 200 * Math.sin(t * 5), 1.0, (t) => (lobe(t, 0.2, 1.0) + lobe(t, 1.15, 2.0) * 0.7) * (0.5 + 0.5 * Math.abs(Math.sin(TAU * 23 * t))));
  const g = grincement(dur, (t) => 70 - 25 * t, () => 620, 4, (t) => (lobe(t, 0.25, 0.95) + lobe(t, 1.2, 1.9) * 0.8) * 0.35, 561);
  for (let i = 0; i < b.length; i++) b[i] = f[i] + g[i];
  return fondu(b, 0.01, 0.25);
}
function ciseau() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(570);
  let t = 0.2;
  while (t < dur - 0.4) {
    const groupe = 2 + Math.floor(r() * 3);
    for (let q = 0; q < groupe; q++) {
      const f = 1500 + 800 * r();
      const tk = buf(0.08);
      for (let i = 0; i < tk.length; i++) tk[i] = (sin(f, i / SR) * 0.6 + sin(f * 2.7, i / SR) * 0.25) * expo(i / SR, 0.012);
      ajouter(tk, aigu(0.01, 571 + q, (u) => expo(u, 0.002)), 0, 0.5);
      ajouter(b, tk, t + q * 0.16, 0.5 + 0.5 * r());
    }
    // raclement de pierre entre deux séries
    ajouter(b, bande(0.3, 580 + Math.floor(t * 10), () => 2400, 0.9, (u) => lisse(u / 0.05) * lisse((0.3 - u) / 0.15) * 0.25), t + groupe * 0.16, 0.7);
    t += groupe * 0.16 + 0.55 + 0.4 * r();
  }
  passeBas(b, () => 3000);
  const rv = reverbe(Float32Array.from(b), 0.85, 0.6, 1.1);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.55 + rv[i] * 1.0;
  return fondu(b, 0.02, 0.4);
}
function clocheLointaine() {
  const b = cloche(174.61, 5.2, PARTIELS_BRONZE, 1.6, { frappe: 0.18, battement: 0.0012, brillance: 900 });
  passeBas(b, () => 700);
  passeBas(b, () => 800);
  const r = reverbe(Float32Array.from(b), 0.86, 0.6, 1.3);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.6 + r[i] * 0.9;
  return fondu(b, 0.01, 0.8);
}
function drapeau() {
  const dur = 3.4;
  const b = buf(dur);
  const r = rng(590);
  const lent = bruit(dur, 591, () => 650, (t) => 1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const batt = 0.35 + 0.65 * Math.max(0, Math.sin(TAU * 9 * t + 2.5 * Math.sin(TAU * 0.7 * t)));
    b[i] = lent[i] * 2.2 * batt * lisse(t / 0.4) * lisse((dur - t) / 0.6);
  }
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.05, 592 + k, () => 1300, 1.2, (u) => expo(u, 0.012)), 0.3 + r() * (dur - 0.8), 0.45);
  return b;
}
function micLarsen() {
  const dur = 0.95;
  const b = buf(dur);
  // le micro qu'on saisit : choc sourd + frottement
  ajouter(b, bande(0.2, 600, () => 180, 1.8, (t) => expo(t, 0.04)), 0, 1.4);
  ajouter(b, bande(0.14, 601, () => 1600, 1.0, (t) => expo(t, 0.03)), 0.01, 0.5);
  // larsen très bref : sinus qui s'accroche, montée rapide, coupure nette
  const t0 = 0.22;
  const L = 0.5;
  for (let i = 0; i < Math.round(L * SR); i++) {
    const t = i / SR;
    const f = 1180 + 140 * lisse(t / L);
    const e = lisse(t / 0.32) ** 2 * (t > L - 0.06 ? (L - t) / 0.06 : 1);
    b[Math.round(t0 * SR) + i] += (sin(f, t) + 0.35 * sin(2 * f, t, 1) + 0.12 * sin(3.1 * f, t)) * e * 0.5;
  }
  return fondu(b, 0.0005, 0.04);
}
function diapasonAffole() {
  const dur = 3.6;
  const b = buf(dur);
  let t = 0.05;
  let pas = 0.38;
  let k = 0;
  const notes = [349.23, 415.3, 523.25, 698.46];
  while (t < dur - 0.5) {
    ajouter(b, diapason(notes[k % 4] * (1 + 0.02 * Math.floor(k / 4)), 0.5, 0.18), t, 0.55 + 0.4 * lisse(t / dur));
    // aiguille métallique qui s'emballe : petits cliquetis
    ajouter(b, bande(0.015, 610 + k, () => 5200, 3, (u) => expo(u, 0.003)), t + pas * 0.5, 0.35);
    t += pas;
    pas = Math.max(0.045, pas * 0.82);
    k++;
  }
  // sifflement aigu qui monte sans agresser
  for (let i = 0; i < b.length; i++) {
    const tt = i / SR;
    const e = lisse((tt - 0.4) / 2.6) * lisse((dur - tt) / 0.5) * 0.14;
    b[i] += (sin(900 + 2100 * (tt / dur) ** 1.4, tt) + 0.3 * sin(1800 + 4200 * (tt / dur) ** 1.4, tt)) * e;
  }
  return fondu(b, 0.003, 0.3);
}
function vitres() {
  const dur = 3.0;
  const b = buf(dur);
  const r = rng(620);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 1.0) * lisse((dur - t) / 0.9);
    b[i] = (sin(117, t) * 0.5 + sin(234, t, 1) * 0.35 + sin(236.5, t) * 0.3 + sin(351, t, 2) * 0.15) * e * (0.75 + 0.25 * Math.sin(TAU * 11 * t));
  }
  for (let k = 0; k < 64; k++) {
    const u = Math.pow(r(), 0.8);
    const t0 = 0.1 + u * (dur - 0.5);
    ajouter(b, bande(0.03, 630 + k, () => 2800 + r() * 3500, 3, (x) => expo(x, 0.006)), t0, (0.15 + 0.6 * r()) * (0.4 + 0.6 * lisse(t0 / 1.5)));
  }
  return fondu(b, 0.02, 0.5);
}
function clocheGrande() {
  const dur = 8.2;
  const b = cloche(174.61, dur, PARTIELS_BRONZE, 2.4, { frappe: 0.35, battement: 0.0014, brillance: 2600 });
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(87.31, t) * expo(t, 3.2) * att(t, 0.01) * 0.9 + sin(131.3, t, 1) * expo(t, 1.5) * 0.25;
    // la cloche « vit » : battements lents du bronze
    b[i] *= 0.85 + 0.15 * Math.sin(TAU * 1.9 * t) * expo(t, 3);
  }
  passeBas(b, () => 4200);
  const r = reverbe(Float32Array.from(b), 0.86, 0.45, 1.3);
  for (let i = 0; i < b.length; i++) b[i] += r[i] * 0.35;
  return fondu(b, 0.0004, 1.2);
}
function clocheChaude(midi: number, dur: number, tau = 1.5) {
  const b = cloche(mf(midi), dur, PARTIELS_CHAUDE, tau, { frappe: 0.14, battement: 0.0012, brillance: 3500 });
  passeBas(b, () => 5200);
  const r = reverbe(Float32Array.from(b), 0.82, 0.5);
  for (let i = 0; i < b.length; i++) b[i] += r[i] * 0.4;
  return fondu(b, 0.0004, Math.min(1, dur * 0.2));
}

export function genererEcole(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  // diapasons : Fa4, Lab4, Do5, Fa5 (de plus en plus aigu) + le ping grave + le zéro
  w("diapason-grave", diapason(174.61, 5.0, 1.5), 0.9);
  w("diapason-zero", diapasonZero(), 0.95);
  [349.23, 415.3, 523.25, 698.46].forEach((f, i) => w(`diapason-${i + 1}`, diapason(f, 3.0, 0.9), 0.8));
  w("diapason-affole", diapasonAffole(), 0.9);
  w("sonnerie-ecole", sonnerie(1.7), 0.7);
  w("pas-cour-a", pasCour(1), 0.8);
  w("pas-cour-b", pasCour(2), 0.8);
  w("neon", neonBoucle(6), 0.6);
  w("porte-lourde", porteLourde(), 0.9);
  w("goutte-tuyau-a", gouttePuis(1250), 0.8);
  w("goutte-tuyau-b", gouttePuis(1700), 0.8);
  w("eponge", eponge(), 0.7);
  w("plateau", plateau(), 0.9);
  w("gloussement-a", gloussement(330, 1, 5), 0.7);
  w("gloussement-b", gloussement(260, 2, 4), 0.7);
  w("fausset", fausset(), 0.8);
  w("note-pere", notePere(1.9, 0), 0.9);
  w("note-pere-grande", notePere(5.0, 1), 0.95);
  w("berceuse-hum", berceuseHum(), 0.8);
  w("grondement-tour", grondementTour(3.6), 0.9);
  w("verres-a", verres(1, [0.02, 0.2, 0.33], 2700), 0.7);
  w("verres-b", verres(2, [0.02, 0.12, 0.35, 0.5], 3300), 0.7);
  w("verres-c", verres(3, [0.02, 0.25], 2300), 0.7);
  w("pigeons", pigeons(), 0.75);
  w("porte-condamnee", porteCondamnee(), 0.8);
  w("vent-puits", ventPuits(8), 0.6);
  w("corde", cordeFrotte(), 0.7);
  w("ciseau-pierre", ciseau(), 0.7);
  w("cloche-lointaine", clocheLointaine(), 0.7);
  w("drapeau", drapeau(), 0.6);
  w("micro-larsen", micLarsen(), 0.8);
  w("vitres", vitres(), 0.7);
  w("cloche-grande", clocheGrande(), 0.98);
  // notes de cloche chaudes de la berceuse (Fa4, La4, Do5, Sib4, Sol4) + Fa3 douce (résonance du fond)
  for (const [nom, m] of [["f4", 65], ["a4", 69], ["c5", 72], ["bb4", 70], ["g4", 67]] as Array<[string, number]>) w(`cloche-${nom}`, clocheChaude(m, 4.2), 0.85);
  w("cloche-f3", clocheChaude(53, 7.5, 2.2), 0.85);
  ecrireManifeste(dir);
}
