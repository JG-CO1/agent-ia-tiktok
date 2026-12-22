/**
 * Bruitages du lieu « rings » (Muhammad Ali : Rome, Miami, Atlanta, New York) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Boxe : direct, direct-2, crochet, corps, ko (coup au ralenti), rate, gants, danse (semelles), pas, saut, corde, chute, tape (paume sur le tapis).
 *   Salle : cloche, clameur, clameur-longue, oh (souffle de surprise), bravos, flash, chapeaux, seau, tabouret, ampoule, carton, toise, projecteur, rideau,
 *   anneaux, marche, papier, medaille, ceinture, confettis, avale, coeur, souffle, montee, velo.
 *   Boucles (8 s, sans raccord) : amb-rome, amb-miami, amb-silence, amb-atlanta, amb-newyork.
 * Générés par `npx tsx scripts/gen-sfx-ali-rings.ts` dans video/public/sfx/ali-rings/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, filtreBande, cloche as clocheN, murmure, lisse, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
/** `b` + salle : `humide` = part de réverbération, `queue` = secondes ajoutées. */
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.42);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return fondu(x, 0.0005, Math.min(0.3, queue * 0.6));
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function boucleDans(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));

// ------------------------------------------------------------------ Coups : cuir sec + corps sourd + souffle d'air
function coup(o: { f: number; dur?: number; claque: number; sourd: number; g: number; grave?: number }) {
  const d = o.dur ?? 0.42, b = buf(d);
  ajouter(b, osc(d, (t) => o.f * (1 + 1.5 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.07) * o.sourd), 0);
  if (o.grave) ajouter(b, osc(d, (t) => o.grave! * (1 + 0.7 * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, d * 0.35) * o.sourd * 0.9), 0);
  ajouter(b, bande(0.16, o.g, (t) => 1700 * expo(t, 0.09) + 380, 0.9, (t) => att(t, 0.0006) * expo(t, 0.022) * o.claque), 0);
  ajouter(b, bruit(0.12, o.g + 5, () => 900, (t) => att(t, 0.001) * expo(t, 0.035) * o.sourd * 1.4), 0.002);
  ajouter(b, aigu(0.03, o.g + 9, (t) => expo(t, 0.004) * o.claque * 0.28), 0);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.6);
  return salle(b, 0.22, 0.72, 0.35);
}
const rate = () => fondu(bande(0.42, 71, (t) => 500 + 1900 * cl(0.42, t), 1.1, (t) => cl(0.42, t) ** 2.2), 0.01, 0.08);
/** Un appui de semelle sur la toile : frottement bref + petit choc. */
function semelle(g: number, v = 1, grin = 0) {
  const b = buf(0.16);
  ajouter(b, bande(0.11, g, () => 2300, 0.8, (t) => cl(0.11, t) ** 1.5 * 0.4 * v), 0);
  ajouter(b, osc(0.1, () => 120, (t) => att(t, 0.002) * expo(t, 0.02) * 0.5 * v), 0.02);
  if (grin) ajouter(b, osc(0.07, (t) => 1500 + 900 * t * 14, (t) => cl(0.07, t) * grin * 0.1), 0.02);
  return b;
}
function danse() {
  const b = buf(1.7), r = rng(5);
  for (let i = 0, t = 0; t < 1.5; i++) { ajouter(b, semelle(100 + i, 0.7 + 0.4 * r(), i % 5 === 3 ? 1 : 0), t); t += i % 3 === 2 ? 0.2 : 0.115 + 0.02 * r(); }
  return salle(b, 0.14, 0.7, 0.2);
}
const pas = () => { const b = buf(0.3); ajouter(b, osc(0.24, (t) => 82 * (1 + 0.8 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.06)), 0); ajouter(b, bruit(0.14, 33, () => 700, (t) => expo(t, 0.03) * 0.8), 0); return salle(b, 0.2, 0.74, 0.3); };
/** Un corps sur le tapis : planches creuses qui résonnent. */
function chute(long: boolean) {
  const b = buf(long ? 2.0 : 0.6), k = long ? 1 : 0.6;
  for (const [t0, v] of (long ? [[0, 0.7], [0.09, 1], [0.24, 0.45]] : [[0, 1]]) as Array<[number, number]>) {
    ajouter(b, osc(long ? 1.6 : 0.5, (t) => 58 * (1 + 0.9 * expo(t, 0.025)), (t) => att(t, 0.002) * expo(t, 0.24 * k) * v), t0);
    ajouter(b, osc(0.5, (t) => 137 * (1 + 0.3 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.08) * 0.5 * v), t0);
    ajouter(b, bruit(0.3, 60 + t0 * 100, () => 620, (t) => expo(t, 0.05) * 1.3 * v), t0);
  }
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.4);
  return salle(b, long ? 0.4 : 0.25, 0.84, long ? 1.0 : 0.4);
}
/** Le crochet du 15e : le temps se fend (aspiration), coup énorme, longue traîne grave. */
function ko() {
  const b = buf(2.6);
  ajouter(b, bande(0.34, 81, (t) => 300 + 2600 * (t / 0.34) ** 2, 1.2, (t) => (t / 0.34) ** 3 * 0.55), 0);
  ajouter(b, coup({ f: 105, dur: 0.9, claque: 1.3, sourd: 1.2, g: 83, grave: 44 }), 0.34, 1);
  ajouter(b, osc(2.1, (t) => 46 - 9 * t, (t) => att(t, 0.02) * expo(t, 0.75) * 0.75), 0.36);
  ajouter(b, bande(1.6, 87, (t) => 900 * expo(t, 0.7) + 160, 0.7, (t) => att(t, 0.05) * expo(t, 0.5) * 0.22), 0.4);
  return salle(b, 0.4, 0.86, 0.8);
}

// ------------------------------------------------------------------ Cloche
const CLOCHE: Partiel[] = [[1, 1, 1], [1.51, 0.55, 0.8], [2.02, 0.6, 0.7], [2.74, 0.35, 0.5], [3.76, 0.28, 0.34], [5.12, 0.16, 0.2]];
function gong(n: number) {
  const b = buf(2.6);
  for (let i = 0; i < n; i++) { ajouter(b, clocheN(742, 2.4, CLOCHE, 0.95, { frappe: 0.5, brillance: 6000 }), i * 0.24, i === n - 1 ? 1 : 0.8); ajouter(b, aigu(0.02, 90 + i, (t) => expo(t, 0.003) * 0.5), i * 0.24); }
  return salle(b, 0.22, 0.8, 0.5);
}

// ------------------------------------------------------------------ Foule : des dizaines de voix ouvertes, sans mot
function foule(o: { dur: number; n: number; f: [number, number]; monte: number; tombe: number; g: number; voy?: number; souffle?: number }) {
  const b = buf(o.dur), r = rng(o.g), brut = buf(o.dur);
  for (let v = 0; v < o.n; v++) {
    const f0 = o.f[0] * (o.f[1] / o.f[0]) ** r(), t0 = r() * o.monte * 0.8, d = o.dur * (0.55 + 0.45 * r()), vib = 4 + 3 * r(), a = 0.5 + 0.5 * r(), gl = 0.12 + 0.2 * r(), ph = r() * 6;
    let p = r();
    const i0 = Math.round(t0 * SR), i1 = Math.min(b.length, Math.round(d * SR));
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / SR, u = t / (d - t0), f = f0 * (1 + gl * Math.sin(PI * Math.min(1, u * 1.6)) - 0.1 * u + 0.02 * Math.sin(TAU * vib * t + ph));
      p = (p + f / SR) % 1;
      brut[i] += (p < 0.55 ? Math.sin((PI * p) / 0.55) ** 2 * 1.5 - 0.41 : -0.41) * a * Math.min(1, t / 0.12) * Math.min(1, (1 - u) * 3);
    }
  }
  const k = o.voy ?? 1;
  for (const [fc, a, q] of [[640 * k, 1, 3], [1120 * k, 0.8, 4], [2600, 0.22, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a / Math.sqrt(o.n));
  const s = o.souffle ?? 0.35;
  ajouter(b, bande(o.dur, o.g + 1, (t) => 900 + 300 * Math.sin(t * 2.1), 0.7, (t) => s * (0.8 + 0.2 * Math.sin(TAU * 5.3 * t))), 0);
  ajouter(b, bande(o.dur, o.g + 2, () => 2300, 0.9, (t) => s * 0.4 * (0.75 + 0.25 * Math.sin(TAU * 7.1 * t + 1))), 0);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / o.monte) * (t > o.dur - o.tombe ? lisse((o.dur - t) / o.tombe) : 1); }
  return salle(b, 0.35, 0.84, 0.9);
}
function bravos(dur: number, n: number, g: number) {
  const b = buf(dur), r = rng(g);
  for (let p = 0; p < n; p++) {
    const per = 0.2 + 0.07 * r(), f = 900 + 1500 * r(), v = 0.35 + 0.65 * r();
    for (let t = r() * per, k = 0; t < dur - 0.08; t += per * (0.94 + 0.12 * r()), k++) ajouter(b, bande(0.045, g + p * 31 + k, () => f, 1.3, (x) => att(x, 0.0008) * expo(x, 0.009) * v), t);
  }
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / 0.35) * lisse((dur - t) / 0.9); }
  return salle(b, 0.3, 0.8, 0.5);
}

// ------------------------------------------------------------------ Objets
const flash = () => { const b = buf(0.4); ajouter(b, aigu(0.05, 201, (t) => att(t, 0.0005) * expo(t, 0.008)), 0); ajouter(b, bande(0.12, 203, () => 2800, 1, (t) => expo(t, 0.02) * 0.9), 0.002); ajouter(b, osc(0.3, (t) => 5200 + 2600 * t, (t) => att(t, 0.05) * expo(t, 0.12) * 0.05), 0.03); return salle(b, 0.18, 0.72, 0.25); };
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]];
const toc = (f: number, d: number, g: number) => { const b = buf(d); ajouter(b, clocheN(f, d, BOIS, 0.05, { frappe: 0.3, brillance: 3000 }), 0, 0.6); ajouter(b, osc(Math.min(0.2, d), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.06, g, () => 2600, (t) => expo(t, 0.008) * 0.7), 0); return b; };
const METAL: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.35, 0.45], [6.63, 0.2, 0.3]];
const ampoule = () => { const b = buf(0.9); ajouter(b, toc(420, 0.12, 211), 0, 0.8); ajouter(b, clocheN(1318, 0.85, METAL, 0.22, { frappe: 0.1, brillance: 5000 }), 0.02, 0.5); ajouter(b, osc(0.5, () => 100, (t) => att(t, 0.02) * expo(t, 0.14) * 0.2, (p) => Math.sign(Math.sin(p)) * 0.5), 0.02); return salle(b, 0.2, 0.76, 0.3); };
const carton = () => { const b = buf(0.22); ajouter(b, bande(0.09, 221, () => 1900, 0.9, (t) => cl(0.09, t) ** 2 * 0.6), 0); ajouter(b, toc(300, 0.14, 223), 0.05, 0.8); return b; };
const toise = () => { const b = buf(0.62); ajouter(b, bande(0.34, 231, (t) => 700 + 900 * t, 2.2, (t) => cl(0.34, t) * 0.4 * (0.7 + 0.3 * Math.sin(TAU * 38 * t))), 0); ajouter(b, toc(250, 0.2, 233), 0.34); return salle(b, 0.16, 0.7, 0.2); };
function projecteur() {
  const b = buf(2.4);
  ajouter(b, toc(150, 0.3, 241), 0, 1); ajouter(b, clocheN(310, 1.2, METAL, 0.3, { frappe: 0.3 }), 0.005, 0.35);
  ajouter(b, osc(2.2, (t) => 100 + 2 * expo(t, 0.2), (t) => att(t, 0.08) * expo(t, 0.9) * 0.25, (p) => Math.tanh(3 * Math.sin(p))), 0.05); ajouter(b, bande(2.2, 243, () => 3400, 1.4, (t) => att(t, 0.2) * expo(t, 0.7) * 0.07), 0.05);
  return salle(b, 0.35, 0.86, 0.8);
}
function rideau() {
  const b = buf(1.5), r = rng(251);
  ajouter(b, bande(1.3, 253, (t) => 420 + 900 * cl(1.3, t), 0.7, (t) => cl(1.3, t) ** 1.3 * (0.75 + 0.25 * Math.sin(TAU * 13 * t))), 0);
  ajouter(b, bruit(1.2, 257, () => 300, (t) => cl(1.2, t) ** 2 * 1.4), 0.02);
  for (let i = 0; i < 26; i++) ajouter(b, clocheN(2300 + 900 * r(), 0.12, METAL, 0.02, { frappe: 0.1 }), 0.05 + 1.1 * (i / 26) + 0.02 * r(), 0.06 + 0.05 * r());
  return salle(b, 0.25, 0.8, 0.5);
}
const marche = (g: number) => salle((() => { const b = buf(0.34); ajouter(b, toc(118, 0.32, g), 0); ajouter(b, bande(0.2, g + 3, () => 520, 5, (t) => cl(0.2, t) * 0.12), 0.09); return b; })(), 0.22, 0.76, 0.3);
const papier = () => { const b = buf(0.8); for (let i = 0; i < 9; i++) ajouter(b, bande(0.07, 261 + i, () => 3200 + 300 * i, 0.8, (t) => cl(0.07, t) ** 2 * (0.25 + 0.2 * Math.sin(i * 2.1) ** 2)), i * 0.075); return b; };
function tintement(fs: number[], g: number, dur: number, etal: number) { const b = buf(dur), r = rng(g); fs.forEach((f, i) => ajouter(b, clocheN(f, dur * 0.8, METAL, 0.16, { frappe: 0.12, brillance: 6000 }), i * etal * (0.7 + 0.6 * r()), 0.6 - 0.05 * i)); return salle(b, 0.25, 0.8, 0.5); }
function medaille() { const b = buf(1.8); ajouter(b, bande(0.3, 271, () => 1500, 0.8, (t) => cl(0.3, t) ** 2 * 0.35), 0); ajouter(b, tintement([1760, 2637, 2093], 273, 1.0, 0.09), 0.2, 0.8); ajouter(b, clocheN(880, 1.4, [[1, 1, 1], [2, 0.4, 0.6], [3, 0.2, 0.4]], 0.5, { frappe: 0.1 }), 0.22, 0.5); return b; }
function confettis() { const b = buf(1.5), r = rng(281); ajouter(b, coup({ f: 170, dur: 0.3, claque: 1.1, sourd: 0.7, g: 283 }), 0, 0.9); ajouter(b, coup({ f: 150, dur: 0.3, claque: 1, sourd: 0.7, g: 285 }), 0.12, 0.8); for (let i = 0; i < 60; i++) ajouter(b, bande(0.03, 287 + i, () => 4200, 1, (t) => cl(0.03, t) * 0.09 * (1 - i / 70)), 0.2 + 1.2 * r()); return salle(b, 0.25, 0.8, 0.5); }
const avale = () => { const b = buf(0.4); ajouter(b, osc(0.16, (t) => 210 - 700 * t, (t) => cl(0.16, t) ** 1.5 * 0.7), 0.02); ajouter(b, osc(0.12, (t) => 130 + 900 * t, (t) => cl(0.12, t) ** 1.5 * 0.6), 0.17); ajouter(b, bande(0.05, 291, () => 1100, 2, (t) => cl(0.05, t) * 0.35), 0.15); return b; };
const coeur = () => { const b = buf(1.0); for (const [t0, v] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 54 * (1 + 0.8 * expo(t, 0.03)), (t) => att(t, 0.006) * expo(t, 0.075) * v), t0); ajouter(b, bruit(0.1, 295, () => 260, (t) => expo(t, 0.03) * v), t0); } return b; };
/** Respiration lourde d'un homme épuisé : inspire, expire. */
const souffle = () => { const b = buf(1.9); ajouter(b, bande(0.75, 301, (t) => 900 + 700 * (t / 0.75), 1.4, (t) => cl(0.75, t) ** 1.4 * 0.45), 0); ajouter(b, bande(0.95, 303, (t) => 700 - 260 * t, 1.1, (t) => att(t, 0.08) * cl(0.95, t + 0.2) ** 1.2 * 0.8), 0.85); return b; };
const montee = () => { const b = buf(1.6); ajouter(b, bande(1.6, 311, (t) => 200 + 2200 * (t / 1.6) ** 2.4, 1.2, (t) => (t / 1.6) ** 2.2 * 0.6), 0); ajouter(b, osc(1.6, (t) => 48 + 50 * (t / 1.6) ** 2, (t) => (t / 1.6) ** 1.6 * 0.5), 0); return fondu(b, 0.05, 0.02); };
const seau = () => { const b = buf(0.9); for (const [t0, f, v] of [[0, 900, 1], [0.44, 1150, 0.7]]) ajouter(b, osc(0.12, (t) => f * (1 + 4 * t), (t) => att(t, 0.002) * expo(t, 0.022) * v), t0); return salle(b, 0.5, 0.84, 0.9); };
const tabouret = () => { const b = buf(0.8); ajouter(b, bande(0.55, 321, (t) => 380 + 60 * Math.sin(t * 40), 9, (t) => cl(0.55, t) ** 2 * (0.5 + 0.5 * Math.sin(TAU * 21 * t)) * 0.9), 0); ajouter(b, toc(190, 0.2, 323), 0.5, 0.35); return salle(b, 0.35, 0.8, 0.5); };
const corde = () => { const b = buf(0.8); ajouter(b, osc(0.7, (t) => 74 + 10 * expo(t, 0.08), (t) => att(t, 0.004) * expo(t, 0.2) * 0.8, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); ajouter(b, bande(0.5, 331, (t) => 620 + 260 * t, 7, (t) => cl(0.5, t) * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 27 * t))), 0.03); return salle(b, 0.2, 0.76, 0.3); };
const saut = () => { const b = buf(0.5); ajouter(b, chute(false), 0, 0.8); ajouter(b, semelle(341, 1.2, 1), 0.03, 0.6); return b; };
const velo = () => { const b = buf(1.5); for (let i = 0; i < 16; i++) ajouter(b, bande(0.014, 351 + i, () => 3400, 3, (t) => expo(t, 0.003) * 0.7), 0.05 + 0.045 * i + 0.0022 * i * i); for (const t0 of [0.02, 0.2]) ajouter(b, clocheN(2093, 1.0, [[1, 1, 1], [2.01, 0.5, 0.6], [3.02, 0.25, 0.4]], 0.24, { frappe: 0.15, brillance: 6000 }), t0, 0.35); return b; };
const chapeaux = () => { const b = buf(1.4), r = rng(361); for (let i = 0; i < 12; i++) { const t0 = 1.0 * r(), f = 700 + 700 * r(); ajouter(b, bande(0.22, 363 + i, (t) => f + 900 * t, 1.1, (t) => cl(0.22, t) ** 2 * 0.4), t0); } return b; };

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function machine(b: Float32Array, a: number, n: number, g: number, v: number) { const r = rng(g); let t = a; for (let i = 0; i < n; i++) { boucleDans(b, bande(0.03, g + i, () => 2600 + 500 * r(), 2.4, (x) => att(x, 0.0005) * expo(x, 0.005)), t, v * (0.7 + 0.5 * r())); t += 0.07 + 0.09 * r(); } boucleDans(b, clocheN(2349, 0.5, METAL, 0.1, { frappe: 0.1 }), t + 0.05, v * 0.12); }
function ambiance(o: { voix: number; g: number; grave: number; coupe: number; rev: number; ronfle?: number; claps?: number; machines?: number }) {
  const m = murmure(8, o.g, o.voix), n = m.length, r = rng(o.g + 7);
  let c = 0;
  for (let i = 0; i < n; i++) c = Math.max(c, Math.abs(m[i]));
  for (let i = 0; i < n; i++) m[i] /= c || 1;
  for (let k = 0; k < (o.claps ?? 0); k++) boucleDans(m, bande(0.05, o.g + 40 + k, () => 1000 + 900 * r(), 1.2, (x) => att(x, 0.001) * expo(x, 0.01)), 8 * r(), 0.25 + 0.25 * r());
  if (o.machines) { machine(m, 0.6, 9, 401, 0.5 * o.machines); machine(m, 3.4, 12, 431, 0.4 * o.machines); machine(m, 5.9, 7, 461, 0.45 * o.machines); }
  let y = periodique(m, (b) => { const w = reverbe(b, 0.84, 0.45); for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - o.rev) + w[i] * o.rev * 1.4; return b; });
  y = periodique(y, (b) => passeBas(b, () => o.coupe));
  const bas = new Float32Array(n), q = rng(o.g + 9);
  for (let i = 0; i < n; i++) bas[i] = q() * 2 - 1;
  const gr = periodique(bas, (b) => passeBas(passeBas(b, () => 170), () => 170));
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] += gr[i] * o.grave + (o.ronfle ?? 0) * (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t) + 0.25 * Math.sin(TAU * 300 * t)) * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)); }
  return y;
}
/** Le silence d'une salle pleine qui retient son souffle : le projecteur qui grésille, presque rien d'autre. */
function silence() {
  const n = Math.round(8 * SR), b = new Float32Array(n), r = rng(501);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const air = periodique(b, (x) => filtreBande(x, 380, 0.8)), hi = periodique(b, (x) => passeHaut(x, 4200));
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] = air[i] * 0.16 + hi[i] * 0.02 + 0.12 * (Math.sin(TAU * 100 * t) + 0.6 * Math.sin(TAU * 200 * t) + 0.35 * Math.sin(TAU * 400 * t)) * (0.8 + 0.2 * Math.sin(TAU * 0.375 * t)); }
  return y;
}

export function genererAliRings(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("direct", coup({ f: 165, claque: 1.1, sourd: 0.75, g: 11 })); S("direct-2", coup({ f: 190, claque: 1.2, sourd: 0.6, g: 17, dur: 0.34 })); S("crochet", coup({ f: 120, claque: 1, sourd: 1.1, g: 23, grave: 62 })); S("corps", coup({ f: 88, claque: 0.35, sourd: 1.2, g: 29, grave: 55 }));
  S("ko", ko()); S("rate", rate()); S("gants", coup({ f: 140, claque: 0.9, sourd: 0.9, g: 37, dur: 0.5 })); S("danse", danse()); S("pas", pas()); S("saut", saut()); S("corde", corde()); S("chute", chute(true)); S("tape", chute(false));
  S("cloche", gong(1)); S("cloche-3", gong(3));
  S("clameur", foule({ dur: 2.6, n: 46, f: [120, 380], monte: 0.35, tombe: 1.3, g: 601 })); S("clameur-longue", foule({ dur: 5.6, n: 70, f: [115, 420], monte: 0.22, tombe: 2.4, g: 611, souffle: 0.42 })); S("oh", foule({ dur: 1.7, n: 44, f: [110, 300], monte: 0.16, tombe: 1.2, g: 621, voy: 0.72, souffle: 0.5 })); S("bravos", bravos(3.2, 46, 631));
  S("flash", flash()); S("chapeaux", chapeaux()); S("seau", seau()); S("tabouret", tabouret()); S("ampoule", ampoule()); S("carton", carton()); S("toise", toise()); S("projecteur", projecteur()); S("rideau", rideau());
  S("marche", marche(341)); S("marche-2", marche(347)); S("papier", papier()); S("medaille", medaille()); S("ceinture", tintement([1240, 1660, 980, 1480, 1870], 641, 1.2, 0.07)); S("confettis", confettis());
  S("avale", avale()); S("coeur", coeur()); S("souffle", souffle()); S("montee", montee()); S("velo", velo());
  S("amb-rome", ambiance({ voix: 18, g: 701, grave: 0.1, coupe: 3200, rev: 0.5, claps: 26 })); S("amb-miami", ambiance({ voix: 14, g: 711, grave: 0.5, coupe: 1500, rev: 0.35, ronfle: 0.05, machines: 1 })); S("amb-silence", silence(), 0.5);
  S("amb-atlanta", ambiance({ voix: 11, g: 721, grave: 0.2, coupe: 2600, rev: 0.22, claps: 14 })); S("amb-newyork", ambiance({ voix: 30, g: 731, grave: 0.9, coupe: 2200, rev: 0.7, claps: 40 }));
}
