/**
 * Bruitages du lieu « monde » (vidéo longue n°6, Marie Curie, chapitre 5) : l'Académie, Solvay, les journaux, le deuxième Nobel, 1914, les voitures à rayons X, la route, un million.
 * Tout est calculé (aucun fichier externe), aucune musique, aucun mot, aucun combat. `npx tsx src/audio/synth-curie-monde.ts` écrit les WAV dans
 * video/public/sfx/curie-monde/ et leurs durées à côté de sons.ts (durees.json).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, aigu, att, avecReverbe, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, passeHaut, riser, rng, swellGrave, vent } from "./synth-numbers";
import { applaudir, boucle, crayon, murmure, papier, pas } from "./synth-sportif-a";
import { page } from "./synth-sportif-e";

const DOSSIER = "video/public/sfx/curie-monde", DUREES = "video/histoire/blocs/conte/curie/lieux/monde/durees.json", L = 8, PI = Math.PI;
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (d: number, t: number) => Math.sin(PI * Math.min(1, Math.max(0, t / d)));
const somme = (n: number, ...X: Array<[Float32Array, number, number?]>) => { const b = buf(n); for (const [x, g, a] of X) ajouter(b, x, a ?? 0, g); return b; };
/** Sinus à fréquence et enveloppe libres. */
const ton = (sec: number, f: (t: number) => number, env: (t: number) => number, h: Array<[number, number]> = [[1, 1]]) => { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += f(t) / SR; let v = 0; for (const [n, a] of h) v += a * Math.sin(TAU * ph * n); b[i] = v * env(t); } return b; };
/** Petit choc : corps résonnant + attaque de bruit. */
const choc = (sec: number, f: number, tau: number, clair: number, seed: number, part: Array<[number, number, number]> = [[1, 1, 1], [2.3, 0.4, 0.5], [3.9, 0.2, 0.3]]) => { const b = buf(sec); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [n, a, q] of part) b[i] += a * Math.sin(TAU * f * n * t) * expo(t, tau * q) * att(t, 0.0008); } ajouter(b, bruit(Math.min(sec, 0.09), seed, () => clair, (t) => expo(t, 0.009)), 0, 0.8); return b; };
const metal = (f: number, sec: number, tau: number) => cloche(f, sec, [[1, 1, 1], [2.76, 0.6, 0.6], [5.4, 0.35, 0.35], [8.9, 0.18, 0.2]], tau, { frappe: 0.3, brillance: 0.4 });
const verre = (f: number, sec: number, tau: number) => cloche(f, sec, [[1, 1, 1], [2.32, 0.5, 0.6], [4.25, 0.25, 0.4]], tau, { frappe: 0.12, brillance: 0.5 });
const grains = (sec: number, n: number, seed: number, f: (r: () => number, u: number) => Float32Array, env: (u: number) => number) => { const b = buf(sec + 0.3), r = rng(seed); for (let i = 0; i < n; i++) { const u = r(); ajouter(b, f(r, u), u * sec, env(u) * (0.5 + 0.5 * r())); } return b; };
const nappe = (sec: number, F: number[], seed: number) => { const r = rng(seed), b = buf(sec); for (const f of F) { const p = r() * TAU, v = 3 + 3 * r(); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += (Math.sin(TAU * f * t + p) * lisse(t / (sec * 0.4)) * lisse((sec - t) / (sec * 0.5)) * (0.75 + 0.25 * Math.sin(v * t + p))) / F.length; } } return b; };
/** Moteur à explosion : `f(t)` = explosions par seconde. */
const moteur = (sec: number, f: (t: number) => number, env: (t: number) => number, seed: number) => { const b = buf(sec), r = rng(seed); let t = 0, i = 0; while (t < sec - 0.12) { const v = (i % 4 === 0 ? 1 : 0.72) * (0.85 + 0.3 * r()); ajouter(b, choc(0.11, 68 + 9 * (i % 4), 0.02, 620, seed + (i % 23), [[1, 1, 1], [2, 0.6, 0.7], [3.1, 0.3, 0.5]]), t, env(t) * v); t += (1 / Math.max(1, f(t))) * (0.95 + 0.1 * r()); i++; } return b; };
/** Des voix d'hommes sans mot (murmure de salle), `v` = agitation. */
const salle = (sec: number, seed: number, v: number) => { const b = buf(sec), r = rng(seed), n = 14; for (let k = 0; k < n; k++) { const f0 = 92 + 70 * r(), p = r() * TAU, syl = 3 + 2.6 * r(), lent = 0.5 + 0.7 * r(); let ph = r(); for (let i = 0; i < b.length; i++) { const t = i / SR; ph = (ph + (f0 * (1 + 0.1 * Math.sin(2.1 * t + p) + 0.12 * v * Math.max(0, Math.sin(lent * TAU * t)))) / SR) % 1; const g = Math.max(0, Math.sin(TAU * syl * t + p)) ** 1.4 * (0.4 + 0.6 * Math.max(0, Math.sin(TAU * lent * t + p * 2))), o = ph < 0.5 ? Math.sin(TAU * ph) ** 2 : 0; b[i] += ((o - 0.25) * g * (0.7 + 0.3 * Math.sin(TAU * 3 * ph))) / 4; } } return b; };
const goutte = (r: () => number) => bande(0.02, Math.floor(r() * 999), () => 1800 + 3600 * r(), 2, (t) => expo(t, 0.004));
const pluie = (sec: number, seed: number, dense: number) => somme(sec, [aigu(sec, seed, () => 0.16), 1], [bruit(sec, seed + 1, () => 900, () => 0.16), 1], [grains(sec - 0.3, Math.round(sec * dense), seed + 2, goutte, () => 0.6), 1]);

const S: Record<string, () => [Float32Array, number]> = {
  // ---- ambiances en boucle de 8 s
  "amb-academie": () => [boucle(avecReverbe(somme(L + 1.2, [murmure(L + 1.2, 11, 0.35), 0.6], [salle(L + 1.2, 12, 0.2), 0.35], [bruit(L + 1.2, 13, () => 210, () => 0.2), 0.6]), 0.4, 0.1), L), 0.36],
  "amb-solvay": () => { const b = somme(L + 1.2, [murmure(L + 1.2, 21, 0.4), 0.6], [salle(L + 1.2, 22, 0.1), 0.25], [bruit(L + 1.2, 23, () => 320, () => 0.16), 0.5]); [1.1, 3.7, 5.2, 7.1].forEach((t, i) => ajouter(b, verre(1650 + 140 * i, 0.4, 0.05), t, 0.12)); return [boucle(b, L), 0.36]; },
  "amb-presse": () => [boucle(somme(L + 1.2, [bruit(L + 1.2, 31, () => 190, (t) => 0.3 + 0.1 * Math.sin((TAU * 2 * t) / L)), 0.9], [grains(L, 90, 32, (r) => bande(0.14, Math.floor(r() * 999), () => 1900 + 1700 * r(), 0.8, (t) => cl(0.14, t) ** 2), () => 0.35), 1]), L), 0.38],
  "amb-bureau": () => { const b = bruit(L + 1.2, 41, () => 280, () => 0.2); for (let i = 0; i < 9; i++) ajouter(b, choc(0.12, i % 2 ? 940 : 1190, 0.012, 3100, i), i, 0.06); return [boucle(b, L), 0.28]; },
  "amb-theatre": () => [boucle(avecReverbe(somme(L + 1.2, [murmure(L + 1.2, 51, 0.12), 0.35], [bruit(L + 1.2, 52, () => 180, () => 0.24), 0.7], [nappe(L + 1.2, [98, 147, 196], 53), 0.1]), 0.5, 0.1), L), 0.28],
  "amb-galerie": () => { const b = buf(L + 1.2); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [f, a] of [[73.5, 0.4], [110.25, 0.28], [147, 0.2], [220.5, 0.1]]) b[i] += a * Math.sin(TAU * f * t) * (0.8 + 0.2 * Math.sin((TAU * 2 * t) / L + f)); } ajouter(b, aigu(L + 1.2, 55, (t) => 0.02 + 0.01 * Math.sin((TAU * 3 * t) / L)), 0); return [boucle(b, L), 0.3]; },
  "amb-labo": () => { const b = somme(L + 1.2, [vent(L + 1.2, 61, 340), 0.35], [bruit(L + 1.2, 62, () => 260, () => 0.16), 0.6]); for (let i = 0; i < 9; i++) ajouter(b, choc(0.12, i % 2 ? 980 : 1240, 0.012, 3200, i), i, 0.05); return [boucle(b, L), 0.3]; },
  "amb-train": () => { const b = somme(L + 1.2, [bruit(L + 1.2, 71, () => 230, (t) => 0.5 + 0.12 * Math.sin((TAU * 4 * t) / L)), 1], [murmure(L + 1.2, 72, 0.3), 0.25]); for (let i = 0; i < 9; i++) for (const [u, v] of [[0, 1], [0.13, 0.8], [0.46, 0.6], [0.59, 0.5]] as const) ajouter(b, choc(0.18, 96, 0.03, 900, i, [[1, 1, 1], [3.3, 0.35, 0.4], [7.1, 0.14, 0.3]]), i + u, 0.55 * v); return [boucle(b, L), 0.42]; },
  "amb-coffre": () => [boucle(avecReverbe(somme(L + 1.2, [bruit(L + 1.2, 81, () => 150, () => 0.3), 1], [ton(L + 1.2, () => 61, () => 0.1), 1]), 0.6, 0.1), L), 0.28],
  "amb-hopital": () => { const b = somme(L + 1.2, [bruit(L + 1.2, 91, () => 240, () => 0.18), 1], [ton(L + 1.2, () => 100, (t) => 0.06 + 0.01 * Math.sin((TAU * 6 * t) / L), [[1, 1], [2, 0.7], [3, 0.4], [5, 0.2]]), 1]); for (let i = 0; i < 90; i++) ajouter(b, bande(0.012, 92 + i, () => 3400, 2, (t) => expo(t, 0.002)), (i * L) / 90 + 0.03 * Math.sin(i * 7), 0.12); return [boucle(b, L), 0.3]; },
  "amb-pluie": () => [boucle(pluie(L + 1.2, 101, 120), L), 0.42],
  "amb-route": () => { const m = moteur(L + 1.2, () => 22, () => 0.55, 111); return [boucle(somme(L + 1.2, [m, 1], [pluie(L + 1.2, 112, 40), 0.45], [vent(L + 1.2, 113, 520), 0.35], [grains(L, 26, 114, (r) => choc(0.14, 110 + 60 * r(), 0.02, 700, Math.floor(r() * 99)), () => 0.35), 1]), L), 0.46]; },
  "amb-nuit": () => [boucle(somme(L + 1.2, [vent(L + 1.2, 121, 300), 0.6], [bruit(L + 1.2, 122, () => 170, () => 0.16), 0.6], [ton(L + 1.2, () => 2400, (t) => 0.02 * Math.max(0, Math.sin(TAU * 9 * t)) * (0.5 + 0.5 * Math.sin((TAU * 2 * t) / L))), 1]), L), 0.3],
  // ---- l'Académie
  porte: () => [avecReverbe(somme(1.5, [choc(0.4, 74, 0.09, 700, 131), 1], [ton(0.9, (t) => 150 + 55 * Math.sin(t * 8) + 30 * t, (t) => cl(0.9, t) * 0.22, [[1, 1], [2.03, 0.6], [3.1, 0.4]]), 0.7, 0.12], [bruit(1, 132, () => 380, (t) => cl(1, t) * 0.5), 0.8, 0.1], [choc(0.5, 58, 0.12, 480, 133), 1, 0.95]), 0.5, 0.8), 0.6],
  talon: () => [avecReverbe(pas("plancher", 4, 0.8), 0.4, 0.5), 0.5], "talon-2": () => [avecReverbe(pas("plancher", 9, 0.8), 0.4, 0.5), 0.5],
  brouhaha: () => [avecReverbe(fondu(somme(3, [salle(3, 141, 1), 1], [murmure(3, 142, 0.7), 0.6]), 0.12, 0.5), 0.35, 0.5), 0.52],
  marteau: () => { const b = buf(0.9); [0, 0.19, 0.38].forEach((t, i) => ajouter(b, choc(0.2, 330, 0.03, 2300, 143 + i, [[1, 1, 1], [1.9, 0.5, 0.6], [3.3, 0.25, 0.4]]), t, 1 - 0.1 * i)); return [avecReverbe(b, 0.35, 0.5), 0.6]; },
  poing: () => [avecReverbe(somme(0.5, [choc(0.4, 88, 0.07, 700, 146), 1.2], [verre(1900, 0.3, 0.05), 0.18, 0.02]), 0.3, 0.4), 0.6],
  papiers: () => [fondu(grains(0.9, 20, 147, (r) => bande(0.1, Math.floor(r() * 999), () => 2200 + 2200 * r(), 0.8, (t) => cl(0.1, t) ** 2), (u) => 1 - 0.6 * u), 0.005, 0.25), 0.46],
  tissu: () => [fondu(bande(0.45, 148, (t) => 1500 + 500 * Math.sin(t * 20), 0.6, (t) => cl(0.45, t) ** 1.2), 0.02, 0.1), 0.4],
  boule: () => { const b = buf(0.9); [[0, 1], [0.13, 0.5], [0.21, 0.28], [0.27, 0.15]].forEach(([t, v]) => { ajouter(b, verre(1480, 0.35, 0.05), t, v); ajouter(b, choc(0.08, 820, 0.012, 3200, 149), t, 0.6 * v); }); return [b, 0.58]; },
  "boule-noire": () => { const b = buf(1.6); [[0, 1], [0.14, 0.5], [0.23, 0.25]].forEach(([t, v]) => { ajouter(b, verre(1090, 0.45, 0.07), t, v); ajouter(b, choc(0.1, 520, 0.016, 2400, 151), t, 0.7 * v); }); ajouter(b, choc(1.3, 55, 0.3, 260, 152, [[1, 1, 1], [2, 0.4, 0.6]]), 0, 1.1); return [avecReverbe(b, 0.3, 0.5), 0.66]; },
  // ---- Solvay, Einstein
  declic: () => [somme(0.35, [choc(0.1, 1250, 0.012, 4200, 161), 1], [metal(2300, 0.2, 0.02), 0.4, 0.05]), 0.5],
  magnesium: () => [avecReverbe(somme(1.1, [bruit(0.9, 162, (t) => mel(5200, 500, Math.min(1, t / 0.5)), (t) => att(t, 0.003) * expo(t, 0.12)), 1.2], [choc(0.5, 92, 0.08, 1400, 163), 0.8], [grains(0.6, 30, 164, goutte, (u) => 1 - u), 0.5, 0.1]), 0.35, 0.5), 0.66],
  glissade: () => [fondu(bande(2.6, 165, (t) => mel(420, 1500, cl(2.6, t)), 1.1, (t) => cl(2.6, t) ** 1.4), 0.05, 0.3), 0.36],
  lueur: () => [avecReverbe(nappe(1.8, [392, 587, 784, 1175, 1568], 166), 0.35, 0.8), 0.4],
  cheveux: () => [fondu(ton(0.4, (t) => mel(240, 620, lisse(t / 0.25)) + 22 * Math.sin(TAU * 17 * t), (t) => cl(0.4, t), [[1, 1], [2, 0.3]]), 0.01, 0.1), 0.34],
  stupeur: () => [fondu(ton(0.55, (t) => mel(520, 300, lisse(t / 0.45)), (t) => att(t, 0.02) * lisse((0.55 - t) / 0.3), [[1, 1], [2, 0.25]]), 0.01, 0.15), 0.26],
  the: () => [somme(1.1, [verre(1720, 0.5, 0.06), 0.7], [grains(0.8, 16, 168, (r) => ton(0.05, (t) => mel(300, 700, t / 0.05) * (0.8 + 0.5 * r()), (t) => cl(0.05, t)), (u) => 1 - 0.4 * u), 0.7, 0.15]), 0.46],
  // ---- journaux, lettre, télégramme
  journaux: () => [fondu(somme(2.4, [grains(2.1, 46, 171, (r) => bande(0.16, Math.floor(r() * 999), () => 1500 + 2300 * r(), 0.7, (t) => cl(0.16, t) ** 1.8), () => 0.7), 1], [bruit(2.2, 172, () => 420, (t) => cl(2.2, t) * 0.4), 0.7]), 0.05, 0.5), 0.5],
  journal: () => [somme(0.5, [papier(5), 0.8], [bruit(0.22, 173, () => 700, (t) => expo(t, 0.045)), 0.9, 0.05]), 0.5],
  eboule: () => [somme(1.2, [grains(0.8, 24, 174, (r) => bande(0.14, Math.floor(r() * 999), () => 1300 + 1900 * r(), 0.7, (t) => cl(0.14, t) ** 1.6), (u) => 1 - 0.3 * u), 1], [bruit(0.3, 175, () => 520, (t) => expo(t, 0.07)), 1, 0.55]), 0.52],
  plume: () => [passeHaut(crayon(1.4, 12), 700), 0.5],
  page: () => [page(), 0.5],
  plane: () => [fondu(bande(1.6, 177, (t) => 900 + 500 * Math.sin(TAU * 1.7 * t), 1.4, (t) => (0.35 + 0.65 * Math.max(0, Math.sin(TAU * 1.7 * t))) * cl(1.6, t) ** 0.7), 0.05, 0.1), 0.38],
  pose: () => [somme(0.5, [papier(7), 0.5], [choc(0.25, 190, 0.03, 1500, 178), 1], [metal(2600, 0.3, 0.04), 0.12]), 0.58],
  // ---- le deuxième Nobel
  medaille: () => [avecReverbe(somme(1.8, [metal(1244, 1.6, 0.42), 1], [metal(1864, 1.2, 0.3), 0.45, 0.02]), 0.3, 0.6), 0.52],
  "medaille-2": () => [avecReverbe(somme(1.8, [metal(1480, 1.6, 0.42), 1], [metal(2217, 1.2, 0.3), 0.45, 0.02]), 0.3, 0.6), 0.52],
  bravos: () => [avecReverbe(applaudir(3.2, 33, 0.7), 0.25, 0.4), 0.5],
  tube: () => [avecReverbe(somme(1.2, [verre(2093, 0.9, 0.16), 0.6], [nappe(1.1, [523, 784, 1047], 181), 1]), 0.3, 0.6), 0.42],
  // ---- 1914
  valise: () => [somme(0.4, [choc(0.3, 150, 0.04, 900, 35), 1], [metal(1300, 0.2, 0.03), 0.25]), 0.45],
  baisse: () => [avecReverbe(fondu(somme(2.4, [ton(2.2, (t) => mel(110, 55, t / 2.2), (t) => cl(2.2, t) * 0.8, [[1, 1], [2, 0.4]]), 1], [bruit(2.2, 191, (t) => mel(700, 160, t / 2.2), (t) => cl(2.2, t) * 0.5), 1]), 0.1, 0.4), 0.3, 0.5), 0.46],
  cahier: () => [somme(0.6, [papier(9), 0.5], [choc(0.35, 120, 0.05, 700, 68), 1.2, 0.14], [bruit(0.25, 69, () => 900, (t) => expo(t, 0.05)), 0.7, 0.14]), 0.62],
  sifflet: () => [avecReverbe(fondu(ton(1.3, (t) => 640 + 16 * Math.sin(TAU * 6 * t) - 40 * expo(t, 0.08), (t) => att(t, 0.06) * lisse((1.3 - t) / 0.4), [[1, 1], [1.26, 0.7], [1.5, 0.5], [2, 0.2]]), 0.03, 0.2), 0.5, 0.8), 0.34],
  plomb: () => [avecReverbe(somme(0.9, [choc(0.7, 82, 0.11, 800, 193), 1.2], [metal(320, 0.6, 0.09), 0.4]), 0.35, 0.5), 0.62],
  coffre: () => [avecReverbe(somme(2.2, [bruit(1, 194, () => 240, (t) => cl(1, t) * 0.8), 1], [ton(0.9, (t) => 84 + 20 * t, (t) => cl(0.9, t) * 0.3, [[1, 1], [2.02, 0.6], [3.05, 0.4]]), 0.8], [choc(1.1, 46, 0.22, 700, 195), 1.5, 1.0], [metal(196, 1.1, 0.24), 0.6, 1.0]), 0.45, 0.9), 0.68],
  verrou: () => { const b = buf(0.8); for (let i = 0; i < 6; i++) ajouter(b, choc(0.08, 900 + 80 * (i % 2), 0.01, 3600, 196 + i), i * 0.075, 0.5); ajouter(b, choc(0.3, 260, 0.04, 1800, 203), 0.5, 1); return [avecReverbe(b, 0.3, 0.4), 0.56]; },
  // ---- l'idée, le chirurgien
  crayon: () => [passeHaut(crayon(1.2, 21), 600), 0.46],
  idee: () => [avecReverbe(somme(1.2, [verre(1318, 0.9, 0.24), 0.8], [verre(1976, 0.8, 0.2), 0.5, 0.09], [nappe(1.1, [659, 988, 1318], 211), 0.5]), 0.3, 0.6), 0.46],
  bourdon: () => [fondu(somme(1.6, [ton(1.5, () => 100, (t) => cl(1.5, t) ** 0.5 * 0.4, [[1, 1], [2, 0.8], [3, 0.5], [5, 0.3], [7, 0.2]]), 1], [grains(1.3, 34, 212, () => bande(0.014, 213, () => 3600, 2, (t) => expo(t, 0.003)), () => 0.5), 1]), 0.05, 0.2), 0.36],
  tache: () => [avecReverbe(ton(0.7, (t) => 880 + 6 * Math.sin(TAU * 5 * t), (t) => att(t, 0.01) * expo(t, 0.18), [[1, 1], [2, 0.3], [3, 0.12]]), 0.35, 0.5), 0.36],
  // ---- la voiture à rayons X (montée, silence, éclair)
  deplie: () => { const b = somme(1.75, [riser(1.5), 0.55], [ton(1.5, (t) => mel(46, 128, (t / 1.5) ** 1.6), (t) => (t / 1.5) ** 1.2 * 0.6, [[1, 1], [2, 0.4]]), 0.8]); [0.05, 0.22, 0.4, 0.55, 0.72, 0.86, 1.0, 1.12, 1.22, 1.31, 1.39].forEach((t, i) => { ajouter(b, choc(0.2, 190 + 40 * (i % 4), 0.03, 2200, 221 + i), t, 0.75); ajouter(b, metal(700 + 160 * (i % 5), 0.3, 0.05), t + 0.01, 0.42); }); return [b, 0.6]; },
  cables: () => [fondu(bande(0.8, 235, (t) => mel(600, 1900, t / 0.8), 1.6, (t) => cl(0.8, t) * (0.7 + 0.3 * Math.sin(TAU * 21 * t))), 0.02, 0.15), 0.42],
  eclair: () => [avecReverbe(somme(2.4, [bruit(0.5, 241, (t) => mel(7000, 1500, t / 0.5), (t) => att(t, 0.001) * expo(t, 0.045)), 1.1], [choc(1.6, 58, 0.34, 700, 242, [[1, 1, 1], [2, 0.5, 0.6], [3, 0.3, 0.4]]), 1.4], [ton(2, () => 100, (t) => att(t, 0.04) * expo(t, 0.7) * 0.4, [[1, 1], [2, 0.8], [3, 0.5], [5, 0.3]]), 1], [grains(0.7, 40, 243, () => bande(0.016, 244, () => 4200, 1.6, (t) => expo(t, 0.003)), (u) => 1 - u), 0.9], [nappe(2.2, [294, 440, 587, 880], 245), 0.5, 0.08]), 0.3, 0.7), 0.68],
  phare: () => [somme(0.6, [choc(0.12, 620, 0.016, 2800, 251), 1], [ton(0.5, () => 98, (t) => att(t, 0.02) * expo(t, 0.12) * 0.4, [[1, 1], [2, 0.6], [3, 0.4]]), 1, 0.01], [verre(1568, 0.5, 0.09), 0.3, 0.01]), 0.5],
  manivelle: () => { const b = buf(0.6); for (let i = 0; i < 5; i++) ajouter(b, choc(0.1, 330 + 30 * i, 0.014, 2400, 255 + i), i * 0.07, 0.7); return [b, 0.46]; },
  vingt: () => [avecReverbe(fondu(somme(3.6, [moteur(3.5, (t) => 10 + 22 * lisse(t / 1.4), (t) => att(t, 0.25) * (0.7 + 0.3 * lisse(t)), 261), 1], [moteur(3.5, (t) => 9 + 19 * lisse((t - 0.1) / 1.5), (t) => att(t, 0.4) * 0.8, 281), 1, 0.05], [moteur(3.4, (t) => 11 + 25 * lisse((t - 0.2) / 1.5), (t) => att(t, 0.5) * 0.8, 301), 0.9, 0.09], [bruit(3.5, 321, () => 240, (t) => lisse(t / 1.2) * 0.9), 1]), 0.03, 0.7), 0.3, 0.6), 0.66],
  // ---- la route, la carte
  flaque: () => [fondu(somme(0.8, [bruit(0.7, 331, (t) => mel(3600, 700, t / 0.7), (t) => att(t, 0.01) * expo(t, 0.14)), 1], [grains(0.5, 26, 332, goutte, (u) => 1 - u), 0.6, 0.06]), 0.005, 0.2), 0.52],
  cahot: () => [somme(0.5, [choc(0.4, 70, 0.07, 620, 335), 1.2], [metal(540, 0.3, 0.04), 0.3], [choc(0.15, 240, 0.02, 1500, 336), 0.5, 0.07]), 0.56],
  carte: () => [papier(8), 0.48],
  // ---- la fenêtre, un million
  allumette: () => [somme(1.1, [bande(0.22, 17, (t) => mel(2600, 5200, t / 0.22), 1, (t) => att(t, 0.01) * (1 - t / 0.24)), 1], [bruit(0.9, 18, (t) => mel(2600, 700, t / 0.9), (t) => att(t, 0.03) * expo(t, 0.22)), 1, 0.16]), 0.5],
  chaleur: () => [avecReverbe(nappe(2.4, [220, 330, 440, 660], 341), 0.35, 0.8), 0.42],
  tic: () => [verre(1760, 0.5, 0.08), 0.4], "tic-2": () => [verre(2093, 0.5, 0.08), 0.4], "tic-3": () => [verre(2637, 0.5, 0.08), 0.4],
  million: () => [avecReverbe(fondu(somme(4.2, [grains(3.2, 150, 351, (r) => verre([1046, 1318, 1568, 1760, 2093, 2637][Math.floor(r() * 6)], 0.5, 0.07), (u) => 0.25 + 0.5 * cl(1, u)), 0.5], [nappe(4, [196, 294, 392, 587, 784], 352), 1.4], [swellGrave(2.6), 0.35]), 0.08, 1.0), 0.4, 0.9), 0.6],
};

/** Durée lue dans l'en-tête du WAV écrit (l'écriture peut couper un silence ou changer la fréquence). */
function dureeWav(f: string): number { const b = fs.readFileSync(f), canaux = b.readUInt16LE(22), sr = b.readUInt32LE(24), bits = b.readUInt16LE(34); let o = 12; while (o < b.length - 8) { const n = b.readUInt32LE(o + 4); if (b.toString("ascii", o, o + 4) === "data") return n / (canaux * (bits / 8) * sr); o += 8 + n + (n % 2); } return 0; }
export function generer(): Record<string, number> {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const durees: Record<string, number> = {};
  for (const [nom, f] of Object.entries(S)) { const [b, p] = f(); ecrireSfx(DOSSIER, nom, b, p); durees[nom] = Math.round(dureeWav(path.join(DOSSIER, `${nom}.wav`)) * 1000) / 1000; }
  fs.writeFileSync(DUREES, `${JSON.stringify(durees, null, 1)}\n`);
  return durees;
}
if (process.argv[1]?.endsWith("synth-curie-monde.ts")) { const d = generer(); console.log(`${Object.keys(d).length} sons`, JSON.stringify(d)); }
