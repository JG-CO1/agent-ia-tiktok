/**
 * Bruitages du lieu « nom » (vidéo longue n°6, Marie Curie, chapitre 4) : salon de l'Académie, lettre, Stockholm sous la neige, encre d'or, brevet,
 * berceau, rue sous la pluie, maison vide, amphi de la Sorbonne. Tout est calculé (aucun fichier externe), aucune musique, aucun mot.
 * `npx tsx src/audio/synth-curie-nom.ts` écrit les WAV dans video/public/sfx/curie-nom/ et leurs durées à côté de sons.ts (durees.json).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, aigu, att, avecReverbe, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, passeHaut, rng, vent } from "./synth-numbers";
import { boucle, crayon, murmure, papier, pas } from "./synth-sportif-a";
import { page } from "./synth-sportif-e";

const DOSSIER = "video/public/sfx/curie-nom", DUREES = "video/histoire/blocs/conte/curie/lieux/nom/durees.json", L = 8;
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
  "amb-salon": () => { const b = bruit(L + 1.2, 11, () => 260, () => 0.2); ajouter(b, murmure(L + 1.2, 17, 0.2), 0, 0.22); for (let i = 0; i < 9; i++) ajouter(b, choc(0.14, i % 2 ? 620 : 780, 0.016, 2400, i), i, 0.12); return [boucle(b, L), 0.32]; },
  "amb-neige": () => [boucle(somme(L + 1.2, [vent(L + 1.2, 23, 380), 0.55], [grains(L + 1, 46, 24, (r) => choc(0.05, 700 + 900 * r(), 0.007, 2600, Math.floor(r() * 99)), () => 0.35), 0.35]), L), 0.32],
  "amb-maison": () => { const b = bruit(L + 1.2, 41, () => 280, () => 0.2); ajouter(b, grains(L + 1, 30, 43, (r) => choc(0.05, 500 + 800 * r(), 0.008, 2200, Math.floor(r() * 99)), () => 0.35), 0, 0.3); return [boucle(b, L), 0.28]; },
  "amb-pluie": () => [boucle(somme(L + 1.2, [aigu(L + 1.2, 51, (t) => 0.16 + 0.03 * Math.sin((TAU * 3 * t) / L)), 0.7], [bruit(L + 1.2, 53, () => 900, () => 0.3), 0.55], [grains(L + 1, 260, 57, (r) => ton(0.04, (t) => (900 + 1500 * r()) * (1 + t * 6), (t) => Math.sin((Math.PI * t) / 0.04)), () => 0.4), 0.35]), L), 0.4],
  "amb-amphi": () => [boucle(somme(L + 1.2, [murmure(L + 1.2, 61, 0.3), 0.3], [bruit(L + 1.2, 63, () => 240, () => 0.24), 0.7]), L), 0.32],
  "amb-or": () => { const b = buf(L + 1.2); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [f, a] of [[65.5, 0.5], [98.25, 0.3], [131, 0.2], [196.5, 0.1]]) b[i] += a * Math.sin(TAU * f * t) * (0.8 + 0.2 * Math.sin((TAU * 3 * t) / L + f)); } return [boucle(b, L), 0.3]; },
  // ---- papier, encre
  plume: () => [passeHaut(crayon(1.4, 12), 700), 0.5],
  "plume-2": () => [passeHaut(crayon(1.1, 27), 900), 0.5],
  page: () => [page(), 0.5],
  feuille: () => [somme(0.5, [papier(6), 1]), 0.5],
  froisse: () => [somme(0.7, [papier(9), 1], [papier(4), 0.8, 0.12], [papier(2), 0.6, 0.26]), 0.55],
  tampon: () => [somme(0.6, [choc(0.4, 92, 0.06, 620, 19), 1.2], [choc(0.1, 380, 0.02, 1800, 21), 0.6], [bruit(0.2, 20, () => 900, (t) => expo(t, 0.035)), 0.7]), 0.64],
  goutte: () => [avecReverbe(somme(0.5, [ton(0.09, (t) => 480 + 1500 * (t / 0.09) ** 2, (t) => Math.sin((Math.PI * t) / 0.09) ** 0.8), 1], [ton(0.05, (t) => 900 + 900 * (t / 0.05), (t) => Math.sin((Math.PI * t) / 0.05)), 0.3, 0.12]), 0.3, 0.7), 0.5],
  encrier: () => [metal(1650, 0.4, 0.05), 0.42],
  glisse: () => [fondu(bande(0.7, 91, (t) => mel(700, 1300, t / 0.7), 0.8, (t) => Math.sin((Math.PI * t) / 0.7) ** 0.8), 0.02, 0.1), 0.5],
  // ---- « Attends. »
  fige: () => [avecReverbe(somme(1.2, [choc(0.8, 70, 0.18, 400, 25), 1], [fondu(bande(0.3, 26, (t) => mel(3800, 500, t / 0.3), 1.2, (t) => (1 - t / 0.3) ** 1.2), 0.002, 0.03), 0.7], [metal(1980, 0.9, 0.2), 0.16]), 0.3, 0.8), 0.58],
  bouillon: () => [fondu(somme(1.7, [grains(1.5, 46, 14, (r) => ton(0.09, (t) => (130 + 190 * r()) * (1 + 4 * t), (t) => Math.sin((Math.PI * t) / 0.09)), () => 0.7), 1], [bruit(1.6, 28, () => 420, () => 0.25), 0.7]), 0.05, 0.3), 0.5],
  fonte: () => [somme(1, [metal(310, 0.9, 0.14), 1], [choc(0.3, 150, 0.05, 900, 45), 0.7], [metal(560, 0.5, 0.08), 0.4, 0.03]), 0.5],
  craie: () => [fondu(somme(0.14, [bande(0.12, 61, (t) => 3400 + 900 * Math.sin(t * 60), 2.2, (t) => att(t, 0.006) * expo(t, 0.05)), 1], [choc(0.06, 640, 0.012, 2400, 62), 0.5]), 0.001, 0.02), 0.55],
  vide: () => [fondu(ton(1.6, (t) => mel(150, 62, lisse(t / 1.3)), (t) => att(t, 0.08) * (1 - t / 1.6) ** 1.4, [[1, 1], [2, 0.25]]), 0.02, 0.3), 0.42],
  // ---- Stockholm, la table
  tape: () => [somme(0.4, [choc(0.3, 170, 0.035, 1100, 59), 1], [papier(3), 0.3]), 0.6],
  gronde: () => [fondu(somme(0.7, [bande(0.5, 31, (t) => 260 - 60 * t, 3, (t) => Math.sin((Math.PI * t) / 0.5)), 1], [bruit(0.5, 32, () => 500, (t) => 0.3 * Math.sin((Math.PI * t) / 0.5)), 0.6]), 0.02, 0.1), 0.34],
  tissu: () => [fondu(bande(0.45, 47, (t) => 1500 + 500 * Math.sin(t * 20), 0.6, (t) => Math.sin((Math.PI * t) / 0.45) ** 1.2), 0.02, 0.1), 0.4],
  bois: () => [pas("plancher", 4, 0.8), 0.52], "bois-2": () => [pas("plancher", 9, 0.8), 0.52],
  // ---- l'encre d'or
  geante: () => [fondu(somme(1.8, [bande(1.7, 71, (t) => 1700 + 700 * Math.sin(t * 38), 1.6, (t) => 0.5 + 0.5 * Math.abs(Math.sin(t * 19))), 1], [ton(1.7, (t) => 98 + 12 * Math.sin(t * 19), () => 0.4, [[1, 1], [2, 0.3]]), 0.5], [lueur(1.7, [784, 1175, 1568], 72), 0.5]), 0.05, 0.2), 0.52],
  vague: () => [fondu(somme(2.6, [bande(2.5, 73, (t) => mel(260, 2100, lisse(t / 2)), 0.7, (t) => lisse(t / 1.8) * (0.8 + 0.2 * Math.sin(t * 9))), 1], [ton(2.5, (t) => mel(52, 104, t / 2.5), (t) => 0.7 * lisse(t / 2)), 0.7], [grains(2.4, 90, 74, (r) => metal(1500 + 2600 * r(), 0.14, 0.03), (u) => u), 0.35]), 0.1, 0.12), 0.56],
  medaille: () => [avecReverbe(somme(2.8, [metal(392, 2.6, 0.7), 0.9], [metal(588, 2.2, 0.5), 0.5, 0.01], [choc(1.4, 56, 0.4, 260, 75, [[1, 1, 1], [2, 0.5, 0.6]]), 1.1], [lueur(2.4, [784, 988, 1175, 1568], 76), 0.6, 0.05]), 0.35, 0.9), 0.66],
  lueur: () => [avecReverbe(lueur(1.8, [392, 587, 784, 1175, 1568], 77), 0.35, 0.8), 0.4],
  // ---- le brevet
  foule: () => [fondu(murmure(2.4, 81, 0.8), 0.15, 0.4), 0.42],
  billets: () => [fondu(grains(0.9, 26, 83, (r) => bande(0.05, Math.floor(r() * 999), () => 2200 + 1900 * r(), 1, (t) => Math.sin((Math.PI * t) / 0.05)), () => 0.8), 0.01, 0.1), 0.5],
  pieces: () => { const b = buf(1.5); [0, 0.1, 0.19, 0.3, 0.41].forEach((t, i) => { ajouter(b, metal(2150 + 210 * (i % 3), 0.5, 0.1), t, 0.9 - 0.08 * i); ajouter(b, metal(2300 + 170 * (i % 2), 0.2, 0.05), t + 0.16, 0.35); }); return [b, 0.56]; },
  caillou: () => [somme(0.5, [choc(0.2, 310, 0.03, 1700, 48), 1], [metal(1480, 0.4, 0.05), 0.2, 0.004], [choc(0.1, 260, 0.02, 1400, 49), 0.4, 0.07]), 0.58],
  // ---- Ève
  berceau: () => [fondu(somme(1.3, [ton(0.5, (t) => 230 + 60 * Math.sin(t * 9), (t) => Math.sin((Math.PI * t) / 0.5) * 0.4, [[1, 1], [2.02, 0.5], [3.1, 0.3]]), 0.6], [ton(0.45, (t) => 190 + 50 * Math.sin(t * 8), (t) => Math.sin((Math.PI * t) / 0.45) * 0.4, [[1, 1], [2.05, 0.5]]), 0.5, 0.7]), 0.02, 0.1), 0.28],
  hochet: () => [fondu(grains(0.7, 34, 85, (r) => choc(0.05, 1500 + 700 * r(), 0.008, 4200, Math.floor(r() * 99)), (u) => 0.4 + 0.6 * Math.abs(Math.sin(u * 9))), 0.01, 0.1), 0.34],
  // ---- la rue
  pas: () => [pas("asphalte", 3, 0.8), 0.5], "pas-2": () => [pas("asphalte", 8, 0.8), 0.5],
  sabots: () => { const b = buf(2.2); for (let i = 0; i < 9; i++) ajouter(b, choc(0.16, 500 + 90 * (i % 2), 0.022, 1500, i, [[1, 1, 1], [1.7, 0.6, 0.6], [2.9, 0.3, 0.3]]), i * 0.23 + (i % 2 ? 0.05 : 0), 0.7 + 0.3 * (i % 2)); return [avecReverbe(b, 0.25, 0.6), 0.5]; },
  roues: () => [fondu(somme(2.4, [bruit(2.3, 91, () => 340, (t) => 0.6 + 0.4 * Math.abs(Math.sin(t * 23))), 1], [grains(2.2, 52, 92, (r) => choc(0.1, 120 + 160 * r(), 0.02, 800, Math.floor(r() * 99)), () => 0.7), 0.8]), 0.3, 0.3), 0.56],
  derape: () => [fondu(somme(0.45, [bande(0.4, 93, (t) => mel(1500, 3400, (t / 0.4) ** 0.6), 1.6, (t) => att(t, 0.01) * (1 - t / 0.42)), 1], [aigu(0.3, 94, (t) => 0.4 * expo(t, 0.09)), 0.6]), 0.004, 0.05), 0.6],
  roue: () => [fondu(somme(0.9, [bruit(0.85, 95, (t) => 260 + 500 * Math.sin((Math.PI * t) / 0.85), (t) => Math.sin((Math.PI * t) / 0.85) ** 0.6), 1.2], [choc(0.6, 58, 0.16, 300, 96), 0.8, 0.2], [grains(0.7, 24, 97, (r) => choc(0.09, 140 + 120 * r(), 0.02, 900, Math.floor(r() * 99)), () => 0.7), 0.7]), 0.02, 0.05), 0.64],
  chapeau: () => [fondu(grains(1.2, 11, 98, (r) => bande(0.07, 99, () => 700 + 300 * r(), 1, (t) => Math.sin((Math.PI * t) / 0.07)), (u) => (1 - u) ** 1.4), 0.01, 0.2), 0.4],
  parapluie: () => [fondu(somme(1.4, [ton(1.2, (t) => 330 + 50 * Math.sin(t * 8), (t) => 0.3 * (1 - t / 1.2) * Math.abs(Math.sin(t * 5)), [[1, 1], [2.1, 0.4]]), 0.5], [bande(1.2, 101, () => 900, 0.9, (t) => 0.6 * (1 - t / 1.2) * Math.abs(Math.sin(t * 5))), 1]), 0.02, 0.2), 0.32],
  // ---- seule, puis l'amphi
  horloge: () => { const b = buf(1.1); ajouter(b, choc(0.16, 520, 0.02, 1900, 103), 0, 0.9); ajouter(b, choc(0.16, 400, 0.02, 1500, 104), 0.55, 0.8); return [avecReverbe(b, 0.3, 0.7), 0.4]; },
  souffle: () => [fondu(bande(0.9, 105, (t) => mel(900, 1500, Math.sin((Math.PI * t) / 0.9)), 0.7, (t) => Math.sin((Math.PI * t) / 0.9) ** 1.5), 0.05, 0.2), 0.24],
  etiquette: () => [somme(0.5, [fondu(bande(0.3, 107, (t) => mel(1500, 2600, t / 0.3), 1.2, (t) => Math.sin((Math.PI * t) / 0.3)), 0.01, 0.03), 0.7], [metal(1250, 0.3, 0.04), 0.7, 0.29], [choc(0.1, 420, 0.02, 2400, 108), 0.8, 0.29]), 0.56],
  porte: () => [avecReverbe(somme(1.2, [ton(0.7, (t) => 240 + 90 * Math.sin(t * 7), (t) => 0.4 * Math.sin((Math.PI * t) / 0.7), [[1, 1], [2.03, 0.6], [3.1, 0.3]]), 0.5], [choc(0.4, 95, 0.07, 600, 109), 1, 0.72]), 0.35, 0.9), 0.48],
  "pas-amphi": () => [avecReverbe(pas("plancher", 5, 0.9), 0.5, 1.2), 0.54], "pas-amphi-2": () => [avecReverbe(pas("plancher", 12, 0.9), 0.5, 1.2), 0.54],
  levent: () => [fondu(somme(1.3, [grains(1.0, 20, 110, (r) => choc(0.12, 120 + 90 * r(), 0.025, 800, Math.floor(r() * 99)), (u) => 1 - 0.6 * u), 1], [murmure(1.3, 111, 0.5), 0.4]), 0.03, 0.4), 0.36],
  cahier: () => [avecReverbe(somme(0.6, [papier(9), 0.4], [choc(0.35, 120, 0.05, 700, 68), 1.2, 0.02], [bruit(0.25, 69, () => 900, (t) => expo(t, 0.05)), 0.7, 0.02]), 0.4, 1.1), 0.62],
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
if (process.argv[1]?.endsWith("synth-curie-nom.ts")) { const d = generer(); console.log(`${Object.keys(d).length} sons`, JSON.stringify(d)); }
