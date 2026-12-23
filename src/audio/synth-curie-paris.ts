/**
 * Bruitages du lieu « paris » (vidéo longue n°6, Marie Curie, chapitre 2) : cour de la Sorbonne, mansarde, labo, rue du soir, jardin, cabinet, atome.
 * Tout est calculé (aucun fichier externe), aucune musique, aucun mot. `npx tsx src/audio/synth-curie-paris.ts` écrit les WAV dans
 * video/public/sfx/curie-paris/ et leurs durées à côté de sons.ts (durees.json).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, aigu, att, avecReverbe, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, passeBas, passeHaut, rng, swellGrave, vent } from "./synth-numbers";
import { applaudir, boucle, crayon, murmure, oiseaux, papier, pas } from "./synth-sportif-a";
import { page } from "./synth-sportif-e";

const DOSSIER = "video/public/sfx/curie-paris", DUREES = "video/histoire/blocs/conte/curie/lieux/paris/durees.json", L = 8;
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (n: number, ...X: Array<[Float32Array, number, number?]>) => { const b = buf(n); for (const [x, g, a] of X) ajouter(b, x, a ?? 0, g); return b; };
/** Sinus à fréquence et enveloppe libres. */
const ton = (sec: number, f: (t: number) => number, env: (t: number) => number, h: Array<[number, number]> = [[1, 1]]) => { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += f(t) / SR; let v = 0; for (const [n, a] of h) v += a * Math.sin(TAU * ph * n); b[i] = v * env(t); } return b; };
/** Petit choc : corps résonnant (partiels) + attaque de bruit. */
const choc = (sec: number, f: number, tau: number, clair: number, seed: number, part: Array<[number, number, number]> = [[1, 1, 1], [2.3, 0.4, 0.5], [3.9, 0.2, 0.3]]) => { const b = buf(sec); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [n, a, q] of part) b[i] += a * Math.sin(TAU * f * n * t) * expo(t, tau * q) * att(t, 0.0015); } ajouter(b, bande(Math.min(sec, 0.06), seed, () => clair, 0.9, (t) => expo(t, 0.012)), 0, 0.8); return fondu(b, 0.001, 0.03); };
const metal = (f: number, sec: number, tau: number) => cloche(f, sec, [[1, 1, 1], [2.76, 0.6, 0.6], [5.4, 0.35, 0.35], [8.9, 0.18, 0.2]], tau, { frappe: 0.3, brillance: 0.4 });
const grains = (sec: number, n: number, seed: number, f: (r: () => number, u: number) => Float32Array, env: (u: number) => number) => { const b = buf(sec + 0.3), r = rng(seed); for (let i = 0; i < n; i++) { const u = r(); ajouter(b, f(r, u), u * sec, env(u) * (0.5 + 0.5 * r())); } return b; };
const lueur = (sec: number, F: number[], seed: number) => { const r = rng(seed), b = buf(sec); for (const f of F) { const p = r() * TAU, v = 3 + 3 * r(); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += Math.sin(TAU * f * t + p) * lisse(t / (sec * 0.45)) * lisse((sec - t) / (sec * 0.5)) * (0.75 + 0.25 * Math.sin(TAU * v * t + p)) / F.length; } } return b; };

const S: Record<string, () => [Float32Array, number]> = {
  // ---- ambiances en boucle de 8 s
  "amb-cour": () => [boucle(somme(L + 1.2, [oiseaux(L + 1.2, 5, 22), 0.5], [murmure(L + 1.2, 17, 0.25), 0.5], [bruit(L + 1.2, 9, () => 320, () => 0.2), 0.5]), L), 0.4],
  "amb-mansarde": () => [boucle(somme(L + 1.2, [vent(L + 1.2, 23, 420), 0.7], [bande(L + 1.2, 31, (t) => 900 + 260 * Math.sin((TAU * 2 * t) / L), 6, (t) => 0.25 + 0.2 * Math.sin((TAU * 3 * t) / L)), 0.3]), L), 0.36],
  "amb-labo": () => { const b = bruit(L + 1.2, 41, () => 300, () => 0.22); for (let i = 0; i < 9; i++) ajouter(b, choc(0.12, i % 2 ? 980 : 1240, 0.012, 3200, i), i, 0.05); return [boucle(b, L), 0.3]; },
  "amb-rue": () => [boucle(somme(L + 1.2, [murmure(L + 1.2, 53, 0.35), 0.5], [bruit(L + 1.2, 57, () => 260, (t) => 0.3 + 0.1 * Math.sin((TAU * t) / L)), 0.7]), L), 0.36],
  "amb-jardin": () => [boucle(somme(L + 1.2, [oiseaux(L + 1.2, 71, 34), 0.8], [bande(L + 1.2, 73, () => 2600, 0.5, (t) => 0.08 + 0.05 * Math.sin((TAU * 2 * t) / L)), 0.7]), L), 0.4],
  "amb-atome": () => { const b = buf(L + 1.2); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [f, a] of [[55, 0.5], [82.5, 0.3], [110.25, 0.22], [165, 0.1]]) b[i] += a * Math.sin(TAU * f * t) * (0.8 + 0.2 * Math.sin((TAU * 3 * t) / L + f)); } ajouter(b, aigu(L + 1.2, 83, (t) => 0.03 + 0.025 * Math.sin((TAU * 4 * t) / L)), 0, 0.5); return [boucle(b, L), 0.42]; },
  // ---- papier, encre, craie
  plume: () => [passeHaut(crayon(1.4, 12), 700), 0.5],
  trait: () => [fondu(bande(0.3, 21, (t) => mel(2200, 3400, t / 0.3), 1.6, (t) => Math.sin((Math.PI * t) / 0.3) ** 0.7), 0.01, 0.05), 0.5],
  page: () => [page(), 0.5],
  deroule: () => [somme(0.8, [papier(6), 1], [bande(0.5, 25, (t) => mel(1400, 3800, t / 0.5), 0.8, (t) => Math.sin((Math.PI * t) / 0.5) * 0.7), 0.7]), 0.55],
  craie: () => [fondu(somme(0.14, [bande(0.12, 61, (t) => 3400 + 900 * Math.sin(t * 60), 2.2, (t) => att(t, 0.006) * expo(t, 0.05)), 1], [choc(0.06, 640, 0.012, 2400, 62), 0.5]), 0.001, 0.02), 0.55],
  "craie-2": () => [fondu(somme(0.15, [bande(0.13, 64, (t) => 4100 - 1100 * (t / 0.13), 2.2, (t) => att(t, 0.004) * expo(t, 0.06)), 1], [choc(0.06, 560, 0.012, 2100, 65), 0.55]), 0.001, 0.02), 0.55],
  epingle: () => [somme(0.3, [choc(0.2, 420, 0.03, 2600, 66), 1], [choc(0.1, 1900, 0.02, 4200, 67), 0.4, 0.004]), 0.6],
  cahier: () => [somme(0.6, [papier(9), 0.5], [choc(0.35, 120, 0.05, 700, 68), 1.2, 0.14], [bruit(0.25, 69, () => 900, (t) => expo(t, 0.05)), 0.7, 0.14]), 0.62],
  glisse: () => [fondu(bande(0.5, 91, (t) => mel(520, 900, t / 0.5), 0.9, (t) => Math.sin((Math.PI * t) / 0.5) ** 0.8), 0.02, 0.1), 0.5],
  // ---- la mansarde
  piece: () => { const b = buf(1.6); ajouter(b, metal(2350, 0.5, 0.12), 0, 1); ajouter(b, metal(2480, 0.4, 0.09), 0.13, 0.7); for (let i = 0, t = 0.24, p = 0.085; i < 15; i++, t += p, p *= 0.88) ajouter(b, metal(2150 + 30 * (i % 3), 0.12, 0.03), t, 0.36 * (1 - i / 17)); return [b, 0.6]; },
  croc: () => [somme(0.4, [grains(0.14, 26, 7, (r) => bande(0.03, Math.floor(r() * 999), () => 1500 + 2600 * r(), 1.4, (t) => expo(t, 0.008)), (u) => 1 - 0.5 * u), 1], [choc(0.1, 210, 0.02, 900, 8), 0.4]), 0.6],
  gorgee: () => [somme(0.7, [bande(0.3, 11, (t) => mel(900, 2300, t / 0.3), 3, (t) => Math.sin((Math.PI * t) / 0.3) * 0.5), 0.7], [ton(0.16, (t) => mel(210, 130, t / 0.16), (t) => Math.sin((Math.PI * t) / 0.16)), 0.6, 0.36], [ton(0.13, (t) => mel(190, 120, t / 0.13), (t) => Math.sin((Math.PI * t) / 0.13)), 0.4, 0.56]), 0.5],
  tasse: () => [metal(1720, 0.4, 0.05), 0.42],
  vapeur: () => [fondu(somme(2.6, [aigu(2.6, 13, (t) => 0.25 + 0.05 * Math.sin(t * 30)), 1], [grains(2.4, 60, 14, (r) => ton(0.05, (t) => mel(260, 520, t / 0.05) * (0.8 + 0.5 * r()), (t) => Math.sin((Math.PI * t) / 0.05)), () => 0.3), 1]), 0.4, 0.8), 0.34],
  frisson: () => [fondu(somme(0.8, [bande(0.7, 15, () => 1100, 0.7, (t) => (0.5 + 0.5 * Math.sin(TAU * 13 * t)) * Math.sin((Math.PI * t) / 0.7)), 1], [grains(0.5, 9, 16, () => choc(0.05, 1500, 0.008, 3300, 3), () => 0.4), 0.7, 0.1]), 0.02, 0.1), 0.42],
  allumette: () => [somme(1.1, [bande(0.22, 17, (t) => mel(2600, 5200, t / 0.22), 1, (t) => att(t, 0.01) * (1 - t / 0.24)), 1], [bruit(0.9, 18, (t) => mel(2600, 700, t / 0.9), (t) => att(t, 0.03) * expo(t, 0.22)), 1, 0.16]), 0.52],
  livre: () => [somme(0.5, [choc(0.4, 105, 0.06, 620, 19), 1], [papier(4), 0.2], [bruit(0.2, 20, () => 800, (t) => expo(t, 0.04)), 0.7]), 0.62],
  tictac: () => { const b = buf(1); [0, 0.25, 0.5, 0.75].forEach((t, i) => ajouter(b, choc(0.1, i % 2 ? 1050 : 1380, 0.013, 3600, i), t, 0.8)); return [b, 0.4]; },
  // ---- foule, pas
  bravos: () => [applaudir(3, 33, 0.7), 0.5],
  pas: () => [pas("asphalte", 3, 0.8), 0.5], "pas-2": () => [pas("asphalte", 8, 0.8), 0.5], bois: () => [pas("plancher", 4, 0.8), 0.52], "bois-2": () => [pas("plancher", 9, 0.8), 0.52],
  valise: () => [somme(0.4, [choc(0.3, 150, 0.04, 900, 35), 1], [metal(1300, 0.2, 0.03), 0.25]), 0.45],
  ailes: () => [fondu(grains(1.1, 15, 37, () => bande(0.07, 38, () => 900, 0.8, (t) => Math.sin((Math.PI * t) / 0.07)), (u) => 1 - u), 0.01, 0.2), 0.4],
  sabots: () => { const b = buf(2); for (let i = 0; i < 8; i++) ajouter(b, choc(0.16, 520 + 90 * (i % 2), 0.022, 1500, i, [[1, 1, 1], [1.7, 0.6, 0.6], [2.9, 0.3, 0.3]]), i * 0.24 + (i % 2 ? 0.05 : 0), 0.7 + 0.3 * (i % 2)); return [avecReverbe(b, 0.25, 0.6), 0.45]; },
  // ---- aimants
  cliquetis: () => [grains(0.3, 38, 43, (r) => metal(2600 + 2400 * r(), 0.12, 0.022), (u) => 1 - 0.6 * u), 0.6],
  clonk: () => [somme(1, [metal(430, 0.9, 0.16), 1], [choc(0.3, 170, 0.05, 1300, 45), 1], [metal(690, 0.6, 0.1), 0.5, 0.045]), 0.68],
  clac: () => [somme(0.7, [choc(0.2, 240, 0.03, 2400, 46), 1], [metal(880, 0.6, 0.09), 0.7], [metal(1330, 0.4, 0.06), 0.4, 0.03]), 0.66],
  attire: () => [fondu(ton(0.5, (t) => mel(70, 210, (t / 0.5) ** 2), (t) => (t / 0.5) ** 1.5, [[1, 1], [2, 0.4], [3, 0.2]]), 0.02, 0.02), 0.4],
  // ---- noces, naissance
  cloches: () => { const b = buf(3.4), P: Array<[number, number, number]> = [[0.5, 0.5, 1.2], [1, 1, 1], [1.19, 0.4, 0.7], [2, 0.5, 0.5], [3, 0.2, 0.25]]; [0, 0.55, 1.05, 1.6].forEach((t, i) => ajouter(b, cloche(i % 2 ? 392 : 523, 1.8, P, 0.7, { frappe: 0.15, brillance: 0.25 }), t, 0.7 - 0.1 * i)); return [fondu(avecReverbe(passeBas(b, () => 2600), 0.4, 1.2), 0.004, 0.6), 0.42]; },
  berceau: () => [fondu(somme(1.3, [ton(0.5, (t) => 230 + 60 * Math.sin(t * 9), (t) => Math.sin((Math.PI * t) / 0.5) * 0.4, [[1, 1], [2.02, 0.5], [3.1, 0.3]]), 0.6], [ton(0.45, (t) => 190 + 50 * Math.sin(t * 8), (t) => Math.sin((Math.PI * t) / 0.45) * 0.4, [[1, 1], [2.05, 0.5]]), 0.5, 0.7]), 0.02, 0.1), 0.26],
  tissu: () => [fondu(bande(0.45, 47, (t) => 1500 + 500 * Math.sin(t * 20), 0.6, (t) => Math.sin((Math.PI * t) / 0.45) ** 1.2), 0.02, 0.1), 0.4],
  // ---- uranium, mesures
  caillou: () => [somme(0.5, [choc(0.2, 310, 0.03, 1700, 48), 1], [metal(1480, 0.4, 0.05), 0.35, 0.004], [choc(0.1, 260, 0.02, 1400, 49), 0.4, 0.07]), 0.6],
  tache: () => [avecReverbe(lueur(2.6, [523, 784, 1047, 1570], 51), 0.35, 0.8), 0.38],
  surprise: () => [fondu(ton(0.4, (t) => mel(320, 640, lisse(t / 0.3)), (t) => Math.sin((Math.PI * t) / 0.4), [[1, 1], [2, 0.2]]), 0.02, 0.1), 0.2],
  aiguille: () => [somme(0.7, [choc(0.1, 900, 0.015, 3000, 52), 0.8], [ton(0.6, (t) => 430 + 40 * Math.sin(TAU * 15 * t) * expo(t, 0.15), (t) => att(t, 0.005) * expo(t, 0.13), [[1, 1], [3.1, 0.3]]), 0.6, 0.01], [metal(2900, 0.2, 0.02), 0.25, 0.14]), 0.5],
  broie: () => [fondu(somme(0.5, [grains(0.3, 60, 54, (r) => bande(0.03, Math.floor(r() * 999), () => 900 + 2400 * r(), 1.2, (t) => expo(t, 0.009)), () => 0.8), 1], [choc(0.2, 330, 0.03, 1500, 55), 0.7]), 0.002, 0.06), 0.56],
  flamme: () => [fondu(somme(1.1, [bruit(1, 56, (t) => mel(400, 1300, Math.min(1, t * 6)), (t) => att(t, 0.06) * (0.35 + 0.65 * expo(t, 0.2))), 1]), 0.01, 0.3), 0.46],
  plouf: () => [somme(0.8, [ton(0.14, (t) => mel(260, 780, (t / 0.14) ** 0.6), (t) => Math.sin((Math.PI * t) / 0.14)), 0.9, 0.03], [bruit(0.4, 58, (t) => mel(3200, 900, t / 0.4), (t) => att(t, 0.004) * expo(t, 0.09)), 0.8], [ton(0.07, (t) => mel(500, 1100, t / 0.07), (t) => Math.sin((Math.PI * t) / 0.07)), 0.4, 0.24], [ton(0.06, (t) => mel(620, 1300, t / 0.06), (t) => Math.sin((Math.PI * t) / 0.06)), 0.3, 0.36]), 0.56],
  tape: () => { const b = buf(0.6); [0, 0.32].forEach((t, i) => { ajouter(b, choc(0.16, 260, 0.025, 1500, 59 + i), t, 1); ajouter(b, metal(1900, 0.15, 0.02), t + 0.01, 0.2); }); return [b, 0.6]; },
  // ---- l'atome
  lueur: () => [avecReverbe(lueur(1.8, [392, 587, 784, 1175, 1568], 77), 0.35, 0.8), 0.4],
  craque: () => [somme(1.2, [grains(0.4, 46, 78, (r) => choc(0.09, 180 + 500 * r(), 0.018, 900 + 2200 * r(), Math.floor(r() * 99)), (u) => 1 - 0.7 * u), 1], [choc(0.9, 62, 0.22, 400, 79), 1.3], [bruit(0.7, 80, (t) => mel(1800, 300, t / 0.7), (t) => att(t, 0.01) * expo(t, 0.16)), 0.8]), 0.68],
  plonge: () => [fondu(somme(2, [bande(1.8, 81, (t) => mel(220, 2400, (t / 1.8) ** 2), 0.9, (t) => (t / 1.8) ** 1.3), 1], [ton(1.8, (t) => mel(48, 130, (t / 1.8) ** 2), (t) => (t / 1.8) ** 1.2 * 0.7), 0.7]), 0.05, 0.22), 0.5],
  orbite: () => { const b = buf(1.8); for (let i = 0; i < 3; i++) ajouter(b, bande(0.5, 84 + i, (t) => mel(700, 1900, Math.sin((Math.PI * t) / 0.5)), 2.4, (t) => Math.sin((Math.PI * t) / 0.5) ** 2), i * 0.5, 0.8); return [avecReverbe(b, 0.3, 0.6), 0.34]; },
  enorme: () => [avecReverbe(somme(2.4, [swellGrave(1.6), 0.6], [choc(1.6, 49, 0.5, 220, 86, [[1, 1, 1], [2, 0.5, 0.6], [3, 0.25, 0.4]]), 1.2, 0.3], [lueur(2.2, [294, 440, 587, 880], 87), 0.5, 0.2]), 0.3, 0.8), 0.66],
};

export function generer(): Record<string, number> {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const durees: Record<string, number> = {};
  for (const [nom, f] of Object.entries(S)) { const [b, p] = f(); ecrireSfx(DOSSIER, nom, b, p); durees[nom] = Math.round((dureeWav(path.join(DOSSIER, `${nom}.wav`))) * 1000) / 1000; }
  fs.writeFileSync(DUREES, `${JSON.stringify(durees, null, 1)}\n`);
  return durees;
}
/** Durée lue dans l'en-tête du WAV écrit (l'écriture peut avoir coupé un silence ou changé la fréquence). */
function dureeWav(f: string): number { const b = fs.readFileSync(f), canaux = b.readUInt16LE(22), sr = b.readUInt32LE(24), bits = b.readUInt16LE(34); let o = 12; while (o < b.length - 8) { const n = b.readUInt32LE(o + 4); if (b.toString("ascii", o, o + 4) === "data") return n / (canaux * (bits / 8) * sr); o += 8 + n + (n % 2); } return 0; }
if (process.argv[1]?.endsWith("synth-curie-paris.ts")) { const d = generer(); console.log(`${Object.keys(d).length} sons`, JSON.stringify(d)); }
