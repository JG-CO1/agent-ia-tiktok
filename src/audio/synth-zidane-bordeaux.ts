/**
 * Bruitages du lieu « bordeaux » (Zinédine Zidane, chapitre 3 : 1992 → 1996) : 100 % synthétisés, déterministes, AUCUN mot, AUCUNE musique, aucun
 * échantillon externe.
 *   Ballon : touche-1..3, frappe-1..3, frappe-lob, tete, talon-1..4, filet, vent-ballon, siffle-lob, semelle. Corps : course, glissade, plongeon, saut, souffle, coeur.
 *   Foule : clameur, clameur-longue, oh, soupir, retenue, bravos, rires, rire-1..2. Presse : declic, flash, larsen, baillement, moteur-camera, tapote, chaise-vide.
 *   Vestiaire : claque-serviette, serviette-vole, eclabousse, chaussure, casier, banc, douche, mousse. Nuit : tic, aiguilles, soupir-seul.
 *   Stade : banderole, lacet, genou, plaque, crochet, racle, epaule, panneau, chrono, bip, lampes, halo, trait, confettis, coupe. Rue : voiture, portiere, valise, soie, volet.
 *   Cabine : piece, cadran, combine, chuchote, porte-cabine. Boucles (8 s, sans raccord) : amb-jour, amb-presse, amb-vestiaire, amb-nuit, amb-bleus, amb-europe, amb-rue, amb-cabine.
 * Générés par `npx tsx src/audio/synth-zidane-bordeaux.ts` dans video/public/sfx/zidane-bordeaux/ (durées dans le dossier du lieu).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, aigu, ajouter, att, bande, bruit, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, murmure, passeBas, periodique, reverbe, rng, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI, bosse = (d: number, t: number) => Math.sin(PI * Math.min(1, Math.max(0, t / d)));
type Env = (t: number) => number;
const lieu = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.35, queue * 0.6)); };
const osc = (d: number, f: Env, a: Env, forme: (p: number) => number = Math.sin) => { const b = buf(d); let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; p += (TAU * f(t)) / SR; b[i] = forme(p) * a(t); } return b; };
const tourne = (dst: Float32Array, src: Float32Array, a: number, g = 1) => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * g; };
const FER: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.35, 0.45], [6.63, 0.2, 0.3]], TOLE: Partiel[] = [[1, 1, 1], [1.72, 0.7, 0.7], [2.9, 0.5, 0.5], [4.4, 0.3, 0.3]], BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]];
const mul = (b: Float32Array, k: number) => { for (let i = 0; i < b.length; i++) b[i] *= k; return b; };

// ------------------------------------------------------------------ Le ballon
/** Cuir gonflé : attaque sèche, ventre grave, la vessie qui chante un peu. */
function cuir(f: number, force: number, g: number, o: { herbe?: number; d?: number; rev?: number } = {}) {
  const d = o.d ?? 0.34, b = buf(d);
  ajouter(b, osc(d, (t) => f * (1 + 1.3 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.05 + 0.03 * force)), 0);
  ajouter(b, osc(d, (t) => f * 3.1 * (1 + 0.2 * expo(t, 0.02)), (t) => att(t, 0.001) * expo(t, 0.03) * 0.22), 0);
  ajouter(b, bande(0.1, g, (t) => 1900 * expo(t, 0.05) + 500, 0.9, (t) => att(t, 0.0006) * expo(t, 0.012) * 0.9 * force), 0);
  if (o.herbe) ajouter(b, bande(0.2, g + 3, () => 3400, 0.8, (t) => bosse(0.2, t) ** 1.4 * o.herbe! * 0.4), 0.015);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1 + 0.8 * force);
  return lieu(b, o.rev ?? 0.18, 0.76, 0.35);
}
const talon = (g: number) => { const b = buf(0.24); ajouter(b, cuir(150 + 9 * (g % 4), 0.45, g, { rev: 0 }), 0); ajouter(b, bande(0.09, g + 1, () => 1250, 0.7, (t) => bosse(0.09, t) ** 2 * 0.25), 0.005); return lieu(b, 0.32, 0.82, 0.5); };
const filet = () => { const b = buf(0.9); ajouter(b, bande(0.6, 21, (t) => 2700 - 2100 * t, 0.8, (t) => att(t, 0.008) * expo(t, 0.12)), 0); for (let i = 0; i < 9; i++) ajouter(b, bande(0.05, 31 + i, () => 1500 + 260 * i, 2, (t) => expo(t, 0.012) * 0.45), 0.03 + 0.045 * i, 1 - i * 0.09); ajouter(b, bruit(0.5, 23, () => 420, (t) => att(t, 0.02) * expo(t, 0.12) * 0.7), 0); return lieu(b, 0.2, 0.78, 0.4); };
const vent = (d: number, f0: number, f1: number, g: number) => fondu(bande(d, g, (t) => f0 + (f1 - f0) * bosse(d, t), 0.9, (t) => bosse(d, t) ** 1.8), 0.01, 0.08);
/** Le lob : un long souffle qui monte, reste en l'air, puis redescend sur le but. */
const siffleLob = () => { const d = 2.8, b = buf(d), h = (t: number) => bosse(d, t); ajouter(b, bande(d, 41, (t) => 340 + 1250 * h(t), 1.6, (t) => 0.25 + 0.55 * Math.abs(1 - 2 * (t / d))), 0); ajouter(b, bande(d, 43, (t) => 900 + 2100 * h(t), 3.5, (t) => 0.22 * (0.6 + 0.4 * Math.sin(TAU * (9 - 5 * h(t)) * t))), 0); ajouter(b, osc(d, (t) => 74 - 22 * h(t), (t) => 0.2 * (1 - h(t))), 0); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= att(t, 0.05) * lisse((d - t) / 0.1); } return b; };
const lobFrappe = () => { const b = buf(1.1); ajouter(b, cuir(96, 1.25, 51, { herbe: 1, d: 0.5, rev: 0 }), 0); ajouter(b, osc(0.9, (t) => 52 - 12 * t, (t) => att(t, 0.004) * expo(t, 0.22) * 0.8), 0); ajouter(b, bande(0.5, 53, (t) => 700 + 1600 * t, 0.9, (t) => bosse(0.5, t) ** 2 * 0.35), 0.05); return lieu(b, 0.42, 0.88, 0.9); };
const semelle = () => { const b = buf(0.42); ajouter(b, bande(0.34, 61, (t) => 2300 - 2600 * t, 1.1, (t) => bosse(0.34, t) ** 1.3 * (0.7 + 0.3 * Math.sin(TAU * 38 * t))), 0); ajouter(b, cuir(170, 0.4, 63, { rev: 0 }), 0.02, 0.5); return lieu(b, 0.14, 0.74, 0.25); };

// ------------------------------------------------------------------ Les corps
const pas = (g: number, dur: boolean) => { const b = buf(0.2); ajouter(b, osc(0.14, (t) => (dur ? 120 : 82) * (1 + 0.8 * expo(t, 0.012)), (t) => att(t, 0.002) * expo(t, 0.03)), 0); ajouter(b, bande(0.13, g, () => (dur ? 1500 : 3000), 0.8, (t) => att(t, 0.003) * expo(t, dur ? 0.012 : 0.034) * 0.7), 0); return b; };
const course = (n: number, per: number, dur: boolean, g: number) => { const b = buf(n * per + 0.3), r = rng(g); for (let i = 0; i < n; i++) ajouter(b, pas(g + i * 7, dur), 0.01 + i * per + 0.012 * r(), 0.75 + 0.3 * r()); return lieu(b, dur ? 0.3 : 0.12, 0.78, 0.35); };
const plongeon = () => { const b = buf(1.1); ajouter(b, vent(0.35, 300, 1300, 71), 0, 0.5); ajouter(b, osc(0.4, (t) => 66 * (1 + 0.8 * expo(t, 0.03)), (t) => att(t, 0.003) * expo(t, 0.1)), 0.32); ajouter(b, bande(0.6, 73, (t) => 2700 - 2200 * t, 0.8, (t) => att(t, 0.01) * expo(t, 0.15) * 0.8), 0.33); return lieu(b, 0.16, 0.76, 0.35); };
const saut = () => { const b = buf(0.5); ajouter(b, pas(81, false), 0); ajouter(b, vent(0.36, 350, 1100, 83), 0.05, 0.6); return b; };
const souffle = () => { const b = buf(0.9); ajouter(b, bande(0.4, 87, (t) => 1300 + 500 * t, 1.1, (t) => bosse(0.4, t) ** 1.5 * 0.5), 0); ajouter(b, bande(0.48, 89, (t) => 900 - 500 * t, 0.9, (t) => bosse(0.48, t) ** 1.2), 0.4); return b; };
const coeur = () => { const b = buf(0.7); for (const [t0, v] of [[0, 1], [0.2, 0.7]]) ajouter(b, osc(0.3, (t) => 50 * (1 + 0.7 * expo(t, 0.02)), (t) => att(t, 0.006) * expo(t, 0.06) * v), t0); return lieu(b, 0.15, 0.8, 0.3); };

// ------------------------------------------------------------------ La foule, sans un mot
function voix(o: { d: number; n: number; f: [number, number]; monte: number; tombe: number; g: number; pente: number; ouvre?: number; air?: number }) {
  const b = buf(o.d), r = rng(o.g), brut = buf(o.d), k = o.ouvre ?? 1, air = o.air ?? 0.4;
  for (let v = 0; v < o.n; v++) {
    const f0 = o.f[0] * (o.f[1] / o.f[0]) ** r(), t0 = r() * o.monte * 0.7, d = o.d * (0.5 + 0.5 * r()) - t0, vb = 4 + 3 * r(), a = 0.45 + 0.55 * r(), ph = r() * 6; let p = r();
    for (let i = Math.round(t0 * SR), i1 = Math.min(b.length, Math.round((t0 + d) * SR)), i0 = i; i < i1; i++) { const t = (i - i0) / SR, u = t / d; p = (p + (f0 * (1 + o.pente * bosse(1, u * 1.2) + 0.018 * Math.sin(TAU * vb * t + ph))) / SR) % 1; brut[i] += (2 * p - 1 + 0.4 * Math.sin(TAU * p)) * a * Math.min(1, t / 0.1) * Math.min(1, (1 - u) * 3); }
  }
  for (const [fc, a, q] of [[680 * k, 0.8, 3.4], [1150 * k, 0.6, 4.5], [2650, 0.12, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a / Math.sqrt(o.n));
  ajouter(b, bande(o.d, o.g + 1, (t) => 820 + 240 * Math.sin(t * 1.9), 0.6, (t) => air * (0.8 + 0.2 * Math.sin(TAU * 4.7 * t))), 0); ajouter(b, bruit(o.d, o.g + 3, () => 240, () => air * 1.3), 0);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / o.monte) * lisse((o.d - t) / o.tombe); }
  return lieu(b, 0.42, 0.88, 1);
}
/** Un rire : petites bouffées voisées de plus en plus courtes ; aucun mot. */
function rire(f: number, n: number, g: number) { const d = n * 0.17 + 0.3, b = buf(d), r = rng(g); for (let i = 0; i < n; i++) { const h = 0.11, f1 = f * (1.18 - 0.05 * i) * (1 + 0.05 * r()), s = osc(h, (t) => f1 * (1 + 0.1 * bosse(h, t)), (t) => bosse(h, t) ** 0.8, (p) => (((p / TAU) % 1) * 2 - 1) * 0.6 + 0.6 * Math.sin(p)), x = buf(h); ajouter(x, filtreBande(s, 760, 3), 0); ajouter(x, filtreBande(s, 1250, 4), 0, 0.7); ajouter(x, bande(h, g + i, () => 1700, 0.8, (t) => bosse(h, t) * 0.18), 0); ajouter(b, x, i * (0.17 - 0.004 * i), 1 - i * 0.07); } return lieu(b, 0.2, 0.78, 0.35); }
const rires = () => { const b = buf(2.2); [[210, 7, 101, 0], [285, 8, 103, 0.18], [165, 6, 107, 0.35], [340, 6, 109, 0.6], [240, 7, 113, 0.85]].forEach(([f, n, g, t]) => ajouter(b, rire(f, n, g), t, 0.6)); return b; };
const retenue = () => { const b = buf(1.4); ajouter(b, bande(1.3, 121, (t) => 480 + 1200 * (t / 1.3), 0.9, (t) => bosse(1.3, t) ** 1.4), 0); ajouter(b, bruit(1.3, 123, () => 380, (t) => bosse(1.3, t) ** 2), 0); return lieu(b, 0.5, 0.88, 0.6); };
const bravos = (d: number, n: number, g: number) => { const b = buf(d), r = rng(g); for (let p = 0; p < n; p++) { const per = 0.2 + 0.08 * r(), f = 800 + 1500 * r(), v = 0.35 + 0.65 * r(); for (let t = r() * per, k = 0; t < d - 0.08; t += per * (0.93 + 0.14 * r()), k++) ajouter(b, bande(0.045, g + p * 37 + k, () => f, 1.3, (x) => att(x, 0.0008) * expo(x, 0.009) * v), t); } for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / 0.3) * lisse((d - t) / 0.8); } return lieu(b, 0.35, 0.82, 0.6); };

// ------------------------------------------------------------------ La presse
const clac = (f: number, d: number, g: number, P = BOIS) => { const b = buf(d); ajouter(b, cloche(f, d, P, 0.05, { frappe: 0.3, brillance: 3000 }), 0, 0.6); ajouter(b, osc(Math.min(0.2, d), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.06, g, () => 2400, (t) => expo(t, 0.008) * 0.7), 0); return b; };
const declic = (g: number) => { const b = buf(0.22); for (const [t0, f, v] of [[0, 2700, 1], [0.045, 1700, 0.8], [0.11, 3300, 0.6]]) ajouter(b, bande(0.03, g + Math.round(f), () => f, 1.6, (t) => expo(t, 0.004) * v), t0); ajouter(b, bande(0.08, g, () => 900, 2, (t) => bosse(0.08, t) * 0.25), 0.03); return lieu(b, 0.16, 0.74, 0.2); };
const flash = () => { const b = buf(0.45); ajouter(b, aigu(0.05, 131, (t) => att(t, 0.0005) * expo(t, 0.009)), 0); ajouter(b, bande(0.16, 133, () => 2300, 1, (t) => expo(t, 0.024) * 0.9), 0.002); ajouter(b, osc(0.38, (t) => 4200 + 3000 * t, (t) => att(t, 0.06) * expo(t, 0.14) * 0.05), 0.03); return lieu(b, 0.2, 0.76, 0.3); };
const larsen = () => { const d = 0.9, b = buf(d); ajouter(b, osc(d, (t) => 1180 + 46 * lisse(t / 0.5) + 5 * Math.sin(TAU * 7 * t), (t) => lisse(t / 0.4) * lisse((d - t) / 0.12) * 0.5), 0); ajouter(b, osc(d, (t) => 2370 + 90 * lisse(t / 0.5), (t) => lisse(t / 0.5) * lisse((d - t) / 0.12) * 0.12), 0); return lieu(b, 0.3, 0.8, 0.4); };
const baillement = () => { const d = 1.5, b = buf(d), s = osc(d, (t) => 150 + 60 * bosse(d, t * 1.15) - 34 * (t / d), (t) => bosse(d, t) ** 1.2, (p) => (((p / TAU) % 1) * 2 - 1) * 0.5 + 0.5 * Math.sin(p)); ajouter(b, filtreBande(s, 560, 3), 0); ajouter(b, filtreBande(s, 960, 4), 0, 0.5); ajouter(b, bande(d, 141, (t) => 700 + 700 * bosse(d, t), 0.9, (t) => bosse(d, t) ** 1.4 * 0.35), 0); return lieu(b, 0.2, 0.78, 0.3); };
const moteurCam = () => { const d = 1.6, b = buf(d); for (let t = 0, i = 0; t < d - 0.05; t += 1 / 24, i++) ajouter(b, bande(0.018, 151 + (i % 5), () => 1900 + 300 * (i % 2), 2, (x) => expo(x, 0.004) * 0.6), t); ajouter(b, osc(d, () => 118, () => 0.08, (p) => Math.tanh(2 * Math.sin(p))), 0); return fondu(b, 0.05, 0.3); };
const tapote = () => { const b = buf(0.5); for (let i = 0; i < 3; i++) ajouter(b, clac(620, 0.08, 161 + i), i * 0.14, 0.8 - 0.15 * i); return lieu(b, 0.2, 0.74, 0.2); };
const grince = (d: number, f: number, g: number) => { const b = buf(d), r = rng(g); for (let t = 0, i = 0; t < d - 0.03; i++) { ajouter(b, cloche(f * (1 + 0.25 * (t / d)) * (0.97 + 0.06 * r()), 0.05, BOIS, 0.012, { frappe: 0.2, brillance: 2500 }), t, bosse(d, t + 0.02)); t += 0.012 + 0.012 * r(); } return lieu(b, 0.22, 0.78, 0.3); };

// ------------------------------------------------------------------ Le vestiaire
const claqueServiette = () => { const b = buf(0.4); ajouter(b, vent(0.16, 600, 2400, 171), 0, 0.5); ajouter(b, bande(0.08, 173, (t) => 3600 - 9000 * t, 0.8, (t) => att(t, 0.0006) * expo(t, 0.011) * 1.4), 0.14); ajouter(b, bruit(0.12, 175, () => 700, (t) => expo(t, 0.024)), 0.14); return lieu(b, 0.45, 0.84, 0.5); };
const serviette = () => { const b = buf(0.6); for (let i = 0; i < 4; i++) ajouter(b, bruit(0.15, 181 + i, () => 800 + 260 * i, (t) => bosse(0.15, t) ** 1.6), i * 0.11, 0.9 - 0.12 * i); return lieu(b, 0.25, 0.8, 0.3); };
const eclabousse = () => { const b = buf(0.9), r = rng(191); ajouter(b, bande(0.4, 193, (t) => 2600 - 3000 * t, 0.8, (t) => att(t, 0.004) * expo(t, 0.08)), 0); for (let i = 0; i < 22; i++) { const f = 700 + 1900 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 5 * t), (t) => bosse(0.05, t) ** 1.5 * 0.35), 0.03 + 0.7 * r() ** 1.5, 0.4 + 0.6 * r()); } return lieu(b, 0.38, 0.84, 0.5); };
const chaussure = () => { const b = buf(0.6); ajouter(b, clac(190, 0.18, 201), 0); ajouter(b, clac(250, 0.14, 203), 0.13, 0.55); ajouter(b, clac(220, 0.12, 205), 0.21, 0.28); return lieu(b, 0.35, 0.82, 0.4); };
const casier = () => { const b = buf(1.1); ajouter(b, cloche(174, 1, TOLE, 0.16, { frappe: 0.8, brillance: 4200 }), 0); ajouter(b, bruit(0.1, 211, () => 1500, (t) => expo(t, 0.018)), 0); for (let i = 0; i < 5; i++) ajouter(b, cloche(410 + 23 * i, 0.12, FER, 0.03, { frappe: 0.3 }), 0.09 + i * 0.05, 0.22 - 0.035 * i); return lieu(b, 0.42, 0.85, 0.7); };
const banc = () => { const b = buf(0.5); ajouter(b, clac(128, 0.3, 221), 0); ajouter(b, bande(0.2, 223, () => 900, 1.4, (t) => bosse(0.2, t) * 0.2), 0.02); return lieu(b, 0.36, 0.82, 0.4); };
const mousse = () => { const b = buf(0.8), r = rng(231); for (let i = 0; i < 60; i++) ajouter(b, bande(0.012, 233 + i, () => 3000 + 3500 * r(), 2, (t) => expo(t, 0.0025)), 0.72 * r(), 0.2 + 0.5 * r()); return b; };
const tic = (f: number) => { const b = buf(0.12); ajouter(b, cloche(f, 0.1, BOIS, 0.012, { frappe: 0.4, brillance: 5000 }), 0); ajouter(b, bande(0.02, Math.round(f), () => 4200, 2, (t) => expo(t, 0.003) * 0.5), 0); return lieu(b, 0.3, 0.82, 0.3); };
/** Les aiguilles qui filent : la nuit passe en une seconde. */
const aiguilles = () => { const b = buf(1.5); for (let t = 0, i = 0; t < 1.4; i++) { ajouter(b, tic(i % 2 ? 2100 : 2600), t, 0.5 + 0.5 * bosse(1.4, t)); t += 0.11 - 0.07 * bosse(1.4, t); } ajouter(b, bande(1.4, 241, (t) => 700 + 1300 * bosse(1.4, t), 1.2, (t) => bosse(1.4, t) ** 2 * 0.2), 0); return b; };
const soupirSeul = () => { const b = buf(1.3), s = osc(1.2, (t) => 176 - 44 * t, (t) => att(t, 0.12) * expo(t, 0.4), (p) => (((p / TAU) % 1) * 2 - 1) * 0.4 + 0.6 * Math.sin(p)); ajouter(b, filtreBande(s, 480, 3), 0, 0.7); ajouter(b, bande(1.2, 251, (t) => 1150 - 500 * t, 0.9, (t) => att(t, 0.1) * expo(t, 0.35) * 0.6), 0); return lieu(b, 0.22, 0.8, 0.4); };

// ------------------------------------------------------------------ Au bord du terrain
const banderole = () => { const b = buf(1.5); for (let i = 0; i < 7; i++) ajouter(b, bruit(0.2, 261 + i, () => 650 + 480 * Math.sin(i * 2.1) ** 2, (t) => bosse(0.2, t) ** 1.5), 0.02 + i * 0.18, 0.5 + 0.5 * Math.sin(i * 1.9) ** 2); return lieu(b, 0.2, 0.8, 0.4); };
const lacet = () => { const b = buf(0.5); for (const [t0, v] of [[0, 1], [0.24, 0.8]]) ajouter(b, bande(0.2, 271 + Math.round(t0 * 100), (t) => 1700 + 5200 * t, 2.2, (t) => bosse(0.2, t) ** 1.3 * (0.65 + 0.35 * Math.sin(TAU * 85 * t)) * v), t0); return lieu(b, 0.1, 0.7, 0.2); };
const genou = () => { const b = buf(1.5); for (let i = 0; i < 8; i++) ajouter(b, pas(281 + i, true), 0.02 + i * 0.185, 0.6 + 0.3 * (i % 2)); return lieu(b, 0.12, 0.72, 0.2); };
/** La grande plaque de tôle qu'on pend au crochet : clac, puis elle balance. */
const plaque = () => { const b = buf(1.6); ajouter(b, cloche(132, 1.4, TOLE, 0.3, { frappe: 0.9, brillance: 3600 }), 0); ajouter(b, bruit(0.12, 291, () => 1300, (t) => expo(t, 0.022) * 1.1), 0); ajouter(b, clac(210, 0.2, 293), 0.02, 0.7); ajouter(b, cloche(140, 0.6, TOLE, 0.14, { frappe: 0.4 }), 0.26, 0.35); ajouter(b, cloche(136, 0.5, TOLE, 0.1, { frappe: 0.3 }), 0.47, 0.18); return lieu(b, 0.5, 0.88, 0.9); };
const crochet = () => { const b = buf(0.5); ajouter(b, cloche(1240, 0.4, FER, 0.05, { frappe: 0.4 }), 0, 0.7); ajouter(b, cloche(1530, 0.3, FER, 0.04, { frappe: 0.3 }), 0.09, 0.4); return lieu(b, 0.25, 0.8, 0.4); };
const racle = () => { const b = buf(0.6); ajouter(b, bande(0.5, 301, (t) => 1300 + 900 * t, 2.4, (t) => bosse(0.5, t) * (0.6 + 0.4 * Math.sin(TAU * 61 * t))), 0); ajouter(b, cloche(190, 0.4, TOLE, 0.1, { frappe: 0.2 }), 0.05, 0.2); return lieu(b, 0.3, 0.82, 0.4); };
const epaule = () => { const b = buf(0.5); for (const [t0, v] of [[0, 1], [0.21, 0.75]]) { ajouter(b, osc(0.16, (t) => 105 * (1 + 0.5 * expo(t, 0.015)), (t) => att(t, 0.002) * expo(t, 0.034) * v), t0); ajouter(b, bruit(0.1, 311 + Math.round(t0 * 100), () => 1100, (t) => expo(t, 0.018) * v), t0); } return lieu(b, 0.14, 0.74, 0.25); };
const panneau = () => { const b = buf(0.6); ajouter(b, clac(330, 0.2, 321), 0); ajouter(b, clac(410, 0.16, 323), 0.13, 0.7); ajouter(b, bande(0.2, 325, () => 1500, 1, (t) => bosse(0.2, t) * 0.3), 0.2); return lieu(b, 0.2, 0.78, 0.3); };
const chrono = () => { const b = buf(1.1); for (let i = 0; i < 10; i++) ajouter(b, cloche(i % 2 ? 2900 : 3500, 0.05, FER, 0.008, { frappe: 0.5 }), i * 0.1, 0.8); return b; };
const bouton = () => { const b = buf(0.2); ajouter(b, cloche(1900, 0.1, FER, 0.014, { frappe: 0.6 }), 0); ajouter(b, cloche(1450, 0.1, FER, 0.014, { frappe: 0.6 }), 0.055, 0.8); return b; };
const lampes = (g: number) => { const b = buf(1.6); ajouter(b, clac(118 + 9 * g, 0.3, 331 + g), 0, 1.2); ajouter(b, cloche(262 + 24 * g, 0.9, FER, 0.2, { frappe: 0.35 }), 0.004, 0.35); ajouter(b, osc(1.5, (t) => 100 + 3 * expo(t, 0.2), (t) => att(t, 0.07) * expo(t, 0.6) * 0.3, (p) => Math.tanh(3 * Math.sin(p))), 0.04); return lieu(b, 0.55, 0.9, 1); };
/** Le halo qui s'allume : un souffle de verre, sans mélodie. */
const halo = () => { const b = buf(1.3); [1318, 1757, 2637].forEach((f, i) => ajouter(b, cloche(f, 1.1, [[1, 1, 1], [2.02, 0.3, 0.5]], 0.32, { frappe: 0.05 }), i * 0.018, 0.4 - 0.08 * i)); ajouter(b, bande(0.6, 341, (t) => 2500 + 3600 * t, 1.6, (t) => bosse(0.6, t) ** 2 * 0.3), 0); return lieu(b, 0.45, 0.88, 0.8); };
const trait = () => { const b = buf(1.3), r = rng(351); for (let i = 0; i < 20; i++) ajouter(b, tic(900 + 45 * i + 40 * r()), i * 0.055, 0.55); ajouter(b, vent(1.2, 400, 1500, 353), 0, 0.3); return b; };
const confettis = () => { const b = buf(2.2), r = rng(361); for (let i = 0; i < 90; i++) ajouter(b, bande(0.02, 363 + i, () => 2600 + 4200 * r(), 1.8, (t) => expo(t, 0.005)), 0.1 + 1.9 * r() ** 1.3, 0.12 + 0.3 * r()); ajouter(b, bruit(0.12, 367, () => 1900, (t) => expo(t, 0.02) * 0.8), 0); return lieu(b, 0.2, 0.8, 0.3); };
const coupe = () => { const b = buf(1.8); [932, 1391, 1866, 2743].forEach((f, i) => ajouter(b, cloche(f, 1.6, [[1, 1, 1], [2.76, 0.4, 0.5], [5.4, 0.18, 0.3]], 0.5 - 0.07 * i, { frappe: 0.1 }), i * 0.02, 0.5 / (1 + i * 0.6))); return lieu(b, 0.4, 0.88, 0.7); };

// ------------------------------------------------------------------ La rue, la cabine
/** La voiture arrive de la gauche, ralentit, se range : moteur grave, gravier, dernier hoquet. */
const voiture = () => { const d = 2.1, b = buf(d), v = (t: number) => Math.max(0, 1 - t / 1.55); ajouter(b, osc(d, (t) => 42 + 46 * v(t), (t) => lisse(t / 0.3) * (t < 1.75 ? 1 : expo(t - 1.75, 0.06)) * 0.8, (p) => Math.tanh(1.8 * Math.sin(p) + 0.9 * Math.sin(p * 2.02))), 0); ajouter(b, bande(1.6, 371, (t) => 500 + 900 * v(t), 0.7, (t) => lisse(t / 0.3) * v(t) ** 0.7 * 0.9), 0); const r = rng(373); for (let i = 0; i < 46; i++) ajouter(b, bande(0.02, 375 + i, () => 1400 + 2600 * r(), 1.6, (t) => expo(t, 0.005)), 0.5 + 1.05 * r(), 0.4 * r()); ajouter(b, grince(0.24, 900, 377), 1.38, 0.18); return lieu(b, 0.14, 0.78, 0.4); };
const portiere = () => { const b = buf(0.9); ajouter(b, cloche(640, 0.1, FER, 0.02, { frappe: 0.5 }), 0, 0.4); ajouter(b, osc(0.3, (t) => 74 * (1 + 0.7 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.07)), 0.12); ajouter(b, bruit(0.14, 381, () => 900, (t) => expo(t, 0.026)), 0.12); return lieu(b, 0.18, 0.78, 0.4); };
const valise = () => { const b = buf(0.6); ajouter(b, clac(112, 0.22, 391), 0); ajouter(b, bruit(0.3, 393, () => 900, (t) => bosse(0.3, t) * 0.35), 0.03); ajouter(b, crochet(), 0.1, 0.2); return lieu(b, 0.14, 0.74, 0.3); };
const soie = () => { const b = buf(1.1); ajouter(b, bande(0.55, 401, (t) => 1600 + 2800 * t, 0.8, (t) => bosse(0.55, t) ** 1.4), 0); ajouter(b, bruit(0.1, 403, () => 1500, (t) => expo(t, 0.018) * 1.1), 0.5); ajouter(b, bande(0.45, 405, () => 1300, 0.8, (t) => bosse(0.45, t) * 0.35 * (0.6 + 0.4 * Math.sin(TAU * 12 * t))), 0.58); return lieu(b, 0.16, 0.76, 0.3); };
const piece = () => { const b = buf(1.2); for (const [t0, f, v] of [[0, 3100, 1], [0.1, 2700, 0.8], [0.2, 3300, 0.6], [0.36, 1500, 0.7]]) ajouter(b, cloche(f, 0.4, FER, 0.07, { frappe: 0.3 }), t0, v * 0.6); ajouter(b, clac(240, 0.2, 411), 0.42, 0.8); return lieu(b, 0.22, 0.78, 0.4); };
/** Le cadran : on tourne, il revient en crépitant. */
const cadran = (n: number, g: number) => { const m = 0.04 * n, b = buf(m * 2 + 0.4); ajouter(b, bande(m + 0.06, g, (t) => 1100 + 1500 * t, 2, (t) => bosse(m + 0.06, t) * 0.5), 0); for (let i = 0; i < n; i++) ajouter(b, clac(720, 0.05, g + i), m + 0.1 + i * 0.05, 0.6); return lieu(b, 0.16, 0.74, 0.2); };
const combine = () => { const b = buf(0.5); ajouter(b, clac(300, 0.18, 421), 0); ajouter(b, clac(380, 0.12, 423), 0.09, 0.6); ajouter(b, cloche(1180, 0.3, FER, 0.05, { frappe: 0.2 }), 0.02, 0.2); return lieu(b, 0.18, 0.74, 0.3); };
/** Un chuchotement au téléphone : du souffle découpé en syllabes, sans voix, sans mot. */
const chuchote = (d: number, g: number) => { const b = buf(d), r = rng(g); for (let t = 0.02, i = 0; t < d - 0.2; i++) { const l = 0.07 + 0.09 * r(), f1 = 900 + 900 * r(), f2 = 2100 + 1600 * r(); ajouter(b, bande(l, g + i * 3, () => f1, 2.2, (x) => bosse(l, x) ** 0.9), t, 0.8); ajouter(b, bande(l, g + i * 3 + 1, () => f2, 2.4, (x) => bosse(l, x) ** 1.2 * 0.55), t); t += l + 0.02 + (i % 5 === 4 ? 0.16 : 0.05 * r()); } return lieu(b, 0.16, 0.74, 0.2); };

// ------------------------------------------------------------------ Boucles de 8 s, sans raccord
const N8 = 8 * SR;
function boucle(g: number, o: { voix?: number; gv?: number; grave?: number; coupe?: number; rev?: number; claps?: number; plus?: (b: Float32Array, r: () => number) => void }) {
  const b = new Float32Array(N8), r = rng(g), br = new Float32Array(N8); for (let i = 0; i < N8; i++) br[i] = r() * 2 - 1;
  if (o.grave) { const x = periodique(br, (t) => { passeBas(t, () => 190); passeBas(t, () => 260); }); for (let i = 0; i < N8; i++) b[i] += x[i] * o.grave * (1 + 0.16 * Math.sin((TAU * 2 * i) / N8)); }
  if (o.voix) { const x = murmure(8, g + 1, o.voix); for (let i = 0; i < N8; i++) b[i] += x[i] * (o.gv ?? 0.9); }
  for (let i = 0; i < (o.claps ?? 0); i++) tourne(b, bande(0.045, g + 11 + i, () => 850 + 1100 * r(), 1.3, (t) => att(t, 0.0008) * expo(t, 0.009)), 8 * r(), 0.12 + 0.12 * r());
  o.plus?.(b, r); const c = o.coupe ? periodique(b, (t) => { passeBas(t, () => o.coupe!); }) : b;
  return o.rev ? periodique(c, (t) => { const h = reverbe(t, 0.86, 0.45); for (let i = 0; i < t.length; i++) t[i] = t[i] * 0.75 + h[i] * o.rev!; }) : c;
}
const oiseau = (f: number, n: number, g: number) => { const b = buf(n * 0.12 + 0.1), r = rng(g); for (let i = 0; i < n; i++) { const f1 = f * (0.9 + 0.25 * r()); ajouter(b, osc(0.08, (t) => f1 * (1 + 0.22 * Math.sin((PI * t) / 0.08)), (t) => bosse(0.08, t) ** 1.3 * 0.5), i * 0.12); } return b; };
const grillon = (g: number) => { const b = buf(0.5); for (let i = 0; i < 9; i++) ajouter(b, osc(0.03, () => 4300 + 60 * (g % 5), (t) => bosse(0.03, t) * 0.4), i * 0.05); return b; };

export function genererZidaneBordeaux(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  [128, 142, 135].forEach((f, i) => { S(`touche-${i + 1}`, cuir(f, 0.5, 11 + i * 5, { herbe: 0.6, rev: 0.12 }), 0.6); S(`frappe-${i + 1}`, cuir(100 + i * 8, 1.05, 211 + i * 5, { herbe: 0.8, d: 0.42, rev: 0.3 }), 0.8); });
  S("frappe-lob", lobFrappe(), 0.85); S("tete", cuir(196, 0.95, 91, { rev: 0.24 }), 0.75); for (let i = 0; i < 4; i++) S(`talon-${i + 1}`, talon(801 + i * 7), 0.65);
  S("filet", filet(), 0.75); S("vent-ballon", vent(0.6, 420, 1900, 95), 0.6); S("vent-long", vent(2.2, 200, 1100, 97), 0.65); S("siffle-lob", siffleLob(), 0.6); S("semelle", semelle(), 0.6);
  S("course", course(6, 0.17, false, 501), 0.6); S("course-salle", course(6, 0.18, true, 511), 0.6); S("marche", course(4, 0.36, false, 521), 0.6); S("marche-rue", course(3, 0.42, true, 531), 0.6); S("plongeon", plongeon()); S("saut", saut(), 0.6); S("souffle", souffle(), 0.55); S("coeur", coeur(), 0.7);
  S("clameur", voix({ d: 2.8, n: 60, f: [115, 370], monte: 0.35, tombe: 1.4, g: 601, pente: 0.22 }), 0.75); S("clameur-longue", voix({ d: 6, n: 88, f: [110, 430], monte: 0.22, tombe: 2.6, g: 611, pente: 0.2, air: 0.55 }), 0.8); S("oh", voix({ d: 1.7, n: 54, f: [110, 300], monte: 0.14, tombe: 1.2, g: 621, pente: 0.3, ouvre: 0.72, air: 0.5 })); S("soupir", voix({ d: 1.9, n: 50, f: [110, 260], monte: 0.2, tombe: 1.5, g: 641, pente: -0.28, ouvre: 0.66, air: 0.5 }));
  S("retenue", retenue(), 0.6); S("bravos", bravos(3.2, 48, 651)); S("rires", rires(), 0.6); S("rire-1", rire(205, 5, 661), 0.6); S("rire-2", rire(320, 6, 667), 0.6);
  for (let i = 0; i < 2; i++) S(`declic-${i + 1}`, declic(671 + i * 9), 0.55); S("flash", flash(), 0.6); S("larsen", larsen(), 0.4); S("baillement", baillement(), 0.6); S("moteur-camera", moteurCam(), 0.4); S("tapote", tapote(), 0.5); S("grince", grince(0.5, 520, 681), 0.45);
  S("claque-serviette", claqueServiette()); S("serviette", serviette(), 0.6); S("eclabousse", eclabousse(), 0.6); S("chaussure", chaussure()); S("casier", casier()); S("banc", banc(), 0.6); S("mousse", mousse(), 0.45); S("tic", tic(2300), 0.5); S("aiguilles", aiguilles(), 0.55); S("soupir-seul", soupirSeul(), 0.6);
  S("banderole", banderole(), 0.6); S("lacet", lacet(), 0.55); S("genou", genou(), 0.55); S("plaque", plaque(), 0.8); S("crochet", crochet(), 0.5); S("racle", racle(), 0.5); S("epaule", epaule(), 0.65); S("panneau", panneau(), 0.6); S("chrono", chrono(), 0.5); S("bouton", bouton(), 0.6);
  for (let i = 0; i < 4; i++) S(`lampes-${i + 1}`, lampes(i), 0.75); S("halo", halo(), 0.55); S("trait", trait(), 0.5); S("confettis", confettis(), 0.5); S("coupe", coupe(), 0.55);
  S("voiture", voiture(), 0.7); S("portiere", portiere(), 0.65); S("valise", valise(), 0.6); S("soie", soie(), 0.6); S("piece", piece(), 0.55); S("cadran-1", cadran(5, 701), 0.5); S("cadran-2", cadran(3, 711), 0.5); S("combine", combine(), 0.6); S("chuchote-1", chuchote(1.7, 721), 0.5); S("chuchote-2", chuchote(1.1, 731), 0.5);
  S("amb-jour", boucle(901, { voix: 26, grave: 0.9, coupe: 2200, rev: 0.6, claps: 26 }), 0.6);
  S("amb-presse", boucle(911, { voix: 9, gv: 0.5, grave: 0.25, coupe: 2400, rev: 0.25, plus: (b, r) => { for (let i = 0; i < 10; i++) tourne(b, declic(913 + i), 8 * r(), 0.12); const m = 24 * 8; for (let i = 0; i < m; i++) tourne(b, bande(0.014, 931 + (i % 4), () => 2000, 2, (t) => expo(t, 0.003)), (i * 8) / m, 0.035); } }), 0.5);
  S("amb-vestiaire", boucle(941, { voix: 20, gv: 1.1, grave: 0.3, coupe: 3200, rev: 0.55, plus: (b, r) => { const x = periodique(Float32Array.from({ length: N8 }, () => r() * 2 - 1), (t) => { const y = filtreBande(t, 2600, 0.7); t.set(y); }); for (let i = 0; i < N8; i++) b[i] += x[i] * 0.12; for (let i = 0; i < 9; i++) tourne(b, rire(190 + 150 * r(), 5, 943 + i), 8 * r(), 0.25); for (let i = 0; i < 6; i++) tourne(b, clac(170 + 120 * r(), 0.2, 951 + i), 8 * r(), 0.3); } }), 0.65);
  S("amb-nuit", boucle(961, { grave: 0.22, coupe: 5200, plus: (b, r) => { for (let i = 0; i < 9; i++) tourne(b, grillon(i), i * 0.88 + 0.2 * r(), 0.12); for (let i = 0; i < 4; i++) tourne(b, osc(0.09, (t) => 900 + 1400 * t, (t) => bosse(0.09, t) ** 2 * 0.4), i * 2 + 1.1, 0.35); } }), 0.4);
  S("amb-bleus", boucle(971, { voix: 36, grave: 1.3, coupe: 1900, rev: 0.75, claps: 40 }), 0.62); S("amb-europe", boucle(981, { voix: 40, grave: 1.6, coupe: 1700, rev: 0.85, claps: 30, plus: (b) => { for (let i = 0; i < 16; i++) tourne(b, osc(0.3, (t) => 74 * (1 + 0.5 * expo(t, 0.02)), (t) => att(t, 0.004) * expo(t, 0.09)), i * 0.5 + (i % 4 === 3 ? -0.12 : 0), 0.3); } }), 0.65);
  S("amb-rue", boucle(991, { grave: 0.35, coupe: 6500, plus: (b, r) => { for (let i = 0; i < 9; i++) tourne(b, oiseau(2600 + 1500 * r(), 2 + Math.floor(4 * r()), 993 + i), 8 * r(), 0.16 + 0.16 * r()); } }), 0.42);
  S("amb-cabine", boucle(1001, { grave: 0.45, coupe: 4600, plus: (b) => { for (let i = 0; i < 7; i++) tourne(b, grillon(i + 2), i * 1.14 + 0.3, 0.1); tourne(b, osc(8, () => 120, () => 0.05, (p) => Math.tanh(2.4 * Math.sin(p))), 0); } }), 0.4);
  void mul;
}
if (process.argv[1] && path.basename(process.argv[1]).startsWith("synth-zidane-bordeaux")) {
  const dir = "video/public/sfx/zidane-bordeaux", sortie = "video/histoire/blocs/conte/zidane/lieux/bordeaux/durees.json", D: Record<string, number> = {};
  fs.mkdirSync(dir, { recursive: true }); genererZidaneBordeaux(dir);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
  fs.writeFileSync(sortie, `${JSON.stringify(D, null, 1)}\n`); console.log(`${Object.keys(D).length} bruitages dans ${dir}/`);
}
