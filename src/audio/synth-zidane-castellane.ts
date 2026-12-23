/**
 * Bruitages du lieu « castellane » (vidéo longue Zinédine Zidane, ouverture et chapitre 1) : cité la nuit et le jour, chambre du berceau, hall,
 * béton, craie, coupe en papier aluminium, terrain de stage, six dribbles, sac et train.
 * Tout est calculé (aucun fichier externe), aucune musique, aucun mot. `npx tsx src/audio/synth-zidane-castellane.ts` écrit les WAV dans
 * video/public/sfx/zidane-castellane/ et leurs durées à côté de sons.ts (durees.json).
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, aigu, att, avecReverbe, bande, bruit, buf, cloche, ecrireSfx, expo, fondu, lisse, passeBas, passeHaut, rng, swellGrave, vent } from "./synth-numbers";
import { applaudir, boucle, crayon, grillons, murmure, oiseaux, papier, pas, pluie, rebond, roule, sifflet, ville, whoosh } from "./synth-sportif-a";
import { confettis, foule, ovation, page } from "./synth-sportif-e";

const DOSSIER = "video/public/sfx/zidane-castellane", DUREES = "video/histoire/blocs/conte/zidane/lieux/castellane/durees.json", L = 8;
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (n: number, ...X: Array<[Float32Array, number, number?]>) => { const b = buf(n); for (const [x, g, a] of X) ajouter(b, x, a ?? 0, g); return b; };
const ton = (sec: number, f: (t: number) => number, env: (t: number) => number, h: Array<[number, number]> = [[1, 1]]) => { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += f(t) / SR; let v = 0; for (const [n, a] of h) v += a * Math.sin(TAU * ph * n); b[i] = v * env(t); } return b; };
const choc = (sec: number, f: number, tau: number, clair: number, seed: number, part: Array<[number, number, number]> = [[1, 1, 1], [2.3, 0.4, 0.5], [3.9, 0.2, 0.3]]) => { const b = buf(sec); for (let i = 0; i < b.length; i++) { const t = i / SR; for (const [n, a, q] of part) b[i] += a * Math.sin(TAU * f * n * t) * expo(t, tau * q) * att(t, 0.0015); } ajouter(b, bande(Math.min(sec, 0.06), seed, () => clair, 0.9, (t) => expo(t, 0.008)), 0, 0.7); return b; };
const metal = (f: number, sec: number, tau: number) => cloche(f, sec, [[1, 1, 1], [2.76, 0.6, 0.6], [5.4, 0.35, 0.35], [8.9, 0.18, 0.2]], tau, { frappe: 0.3, brillance: 0.4 });
const grains = (sec: number, n: number, seed: number, f: (r: () => number, u: number) => Float32Array, env: (u: number) => number) => { const b = buf(sec + 0.3), r = rng(seed); for (let i = 0; i < n; i++) { const u = r(); ajouter(b, f(r, u), u * sec, env(u) * (0.5 + 0.5 * r())); } return b; };
const lueur = (sec: number, F: number[], seed: number) => { const r = rng(seed), b = buf(sec); for (const f of F) { const p = r() * TAU, v = 3 + 3 * r(); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += Math.sin(TAU * f * t + p) * lisse(t / (sec * 0.35)) * lisse((sec - t) / (sec * 0.5)) * (0.75 + 0.25 * Math.sin(TAU * v * t + p)) / F.length; } } return b; };
/** Goéland : trois appels qui montent puis retombent. */
const cri = (sec: number, seed: number) => { const r = rng(seed), b = buf(sec); for (let i = 0; i < 3; i++) { const d = 0.26 - 0.04 * i, f0 = 900 + 220 * r(); ajouter(b, ton(d, (t) => f0 * (1 + 0.55 * Math.sin((Math.PI * t) / d)), (t) => Math.sin((Math.PI * t) / d) ** 0.8 * (0.8 + 0.2 * Math.sin(TAU * 38 * t)), [[1, 1], [2, 0.5], [3, 0.3], [4, 0.12]]), i * 0.33, 1 - 0.22 * i); } return b; };
/** Mer lointaine : trois vagues lentes. */
const mer = (sec: number, seed: number) => bruit(sec, seed, (t) => 420 + 260 * Math.sin((TAU * 3 * t) / L), (t) => 0.22 + 0.18 * Math.sin((TAU * 3 * t) / L - 0.8));
/** Frappe : claquement du cuir, corps grave. */
const frappe = (v: number, seed: number) => somme(0.35, [choc(0.3, mel(105, 135, v), 0.05, 1500, seed, [[1, 1, 1], [1.9, 0.45, 0.5], [3.3, 0.2, 0.25]]), 1], [bande(0.05, seed + 1, () => 2300, 0.8, (t) => expo(t, 0.012)), 0.6 * v]);
const caresse = (sec: number, seed: number) => fondu(somme(sec, [bande(sec, seed, (t) => 700 + 380 * Math.sin((Math.PI * t) / sec), 0.9, (t) => Math.sin((Math.PI * t) / sec) ** 0.8), 1], [grains(sec * 0.8, 18, seed + 3, (r) => bande(0.02, Math.floor(r() * 999), () => 1800 + 1400 * r(), 1.2, (t) => expo(t, 0.006)), () => 0.35), 0.6]), 0.01, 0.06);
const herbe = (sec: number, seed: number, g = 1) => fondu(somme(sec, [bande(sec, seed, (t) => mel(2600, 1100, t / sec), 0.6, (t) => att(t, 0.02) * expo(t, sec * 0.4)), 1], [grains(sec * 0.6, 26, seed + 5, (r) => bande(0.025, Math.floor(r() * 999), () => 900 + 1900 * r(), 1, (t) => expo(t, 0.008)), (u) => 1 - u), 0.8 * g]), 0.004, 0.08);
const alu = (sec: number, n: number, seed: number) => fondu(grains(sec, n, seed, (r) => bande(0.03, Math.floor(r() * 9999), () => 3200 + 4200 * r(), 1.5, (t) => expo(t, 0.006)), (u) => 0.5 + 0.5 * Math.sin(u * 9) ** 2), 0.004, 0.08);

const S: Record<string, () => [Float32Array, number]> = {
  // ---- ambiances en boucle de 8 s
  "amb-nuit": () => [boucle(somme(L + 1.2, [grillons(L + 1.2, 11), 0.35], [ville(L + 1.2, 12), 0.6], [mer(L + 1.2, 13), 0.35]), L), 0.4],
  "amb-cite": () => [boucle(somme(L + 1.2, [oiseaux(L + 1.2, 21, 18), 0.4], [ville(L + 1.2, 22), 0.45], [murmure(L + 1.2, 23, 0.3), 0.35], [mer(L + 1.2, 24), 0.4]), L), 0.42],
  "amb-chambre": () => [boucle(somme(L + 1.2, [oiseaux(L + 1.2, 31, 10), 0.18], [bruit(L + 1.2, 32, () => 260, () => 0.22), 0.6], ...Array.from({ length: 9 }, (_, i): [Float32Array, number, number] => [choc(0.1, i % 2 ? 900 : 1180, 0.012, 3000, 33 + i), 0.05, i])), L), 0.3],
  "amb-hall": () => [boucle(avecReverbe(somme(L + 1.2, [bruit(L + 1.2, 41, () => 210, () => 0.3), 0.8], [murmure(L + 1.2, 42, 0.25), 0.4]), 0.35, 0.8).slice(0, Math.round((L + 1.2) * SR)), L), 0.34],
  "amb-stage": () => [boucle(somme(L + 1.2, [oiseaux(L + 1.2, 51, 26), 0.5], [vent(L + 1.2, 52, 520), 0.4], [foule(L + 1.2, 53, 0.2), 0.22]), L), 0.4],
  "amb-gare": () => [boucle(avecReverbe(somme(L + 1.2, [murmure(L + 1.2, 61, 0.4), 0.6], [bruit(L + 1.2, 62, () => 160, (t) => 0.4 + 0.08 * Math.sin((TAU * 6 * t) / L)), 0.8]), 0.4, 1).slice(0, Math.round((L + 1.2) * SR)), L), 0.4],
  "amb-pluie": () => [boucle(pluie(L + 1.2, 71), L), 0.4],
  // ---- le ballon
  siffle: () => [fondu(somme(1.7, [bande(1.7, 81, (t) => mel(500, 1900, (t / 1.7) ** 1.6), 1.2, (t) => (t / 1.7) ** 1.3), 1], [ton(1.7, (t) => mel(980, 330, t / 1.7), (t) => 0.12 * Math.sin((Math.PI * t) / 1.7)), 1]), 0.05, 0.05), 0.42],
  "rebond-fort": () => [avecReverbe(somme(0.6, [rebond("asphalte", 1, 3), 1], [choc(0.4, 74, 0.08, 500, 82), 0.8]), 0.3, 0.9), 0.68],
  rebond: () => [rebond("asphalte", 0.8, 5), 0.6], "rebond-2": () => [rebond("asphalte", 0.55, 8), 0.5], "rebond-3": () => [rebond("asphalte", 0.35, 9), 0.4],
  semelle: () => [somme(0.3, [choc(0.2, 140, 0.03, 900, 84), 1], [bande(0.16, 85, () => 1300, 0.8, (t) => expo(t, 0.03)), 0.6]), 0.56],
  roule: () => [roule(1.4), 0.36], caresse: () => [caresse(0.6, 87), 0.42], "caresse-2": () => [caresse(0.45, 91), 0.42],
  touche: () => [frappe(0.35, 93), 0.5], "touche-2": () => [frappe(0.25, 95), 0.46], "touche-3": () => [frappe(0.45, 97), 0.5], frappe: () => [frappe(1, 99), 0.62],
  tourne: () => [fondu(somme(0.5, [bande(0.5, 101, (t) => mel(600, 1700, Math.sin((Math.PI * t) / 0.5)), 1.1, (t) => Math.sin((Math.PI * t) / 0.5) ** 1.4), 1], [bande(0.3, 102, () => 1500, 0.7, (t) => expo(t, 0.09)), 0.5, 0.1]), 0.01, 0.06), 0.44],
  envol: () => [fondu(ton(0.6, (t) => mel(260, 620, Math.sin((Math.PI * t) / 0.6)), (t) => Math.sin((Math.PI * t) / 0.6) * 0.5, [[1, 1], [2, 0.2]]), 0.01, 0.1), 0.24], souffle: () => [whoosh(0.5, 4), 0.42],
  // ---- vie de la cité
  linge: () => [fondu(grains(1.3, 12, 111, (r) => bande(0.12, Math.floor(r() * 999), () => 500 + 700 * r(), 0.6, (t) => Math.sin((Math.PI * t) / 0.12)), (u) => 0.5 + 0.5 * Math.sin(u * 14)), 0.02, 0.2), 0.42],
  "linge-claque": () => [somme(0.4, [bande(0.3, 113, (t) => mel(1700, 600, t / 0.3), 0.5, (t) => att(t, 0.01) * expo(t, 0.06)), 1], [choc(0.15, 160, 0.03, 700, 114), 0.4]), 0.44],
  goeland: () => [avecReverbe(cri(1.2, 115), 0.4, 1), 0.3], "goeland-2": () => [avecReverbe(cri(1.1, 118), 0.45, 1), 0.26],
  mer: () => [fondu(bruit(2.6, 119, (t) => 500 + 900 * Math.sin((Math.PI * t) / 2.6), (t) => Math.sin((Math.PI * t) / 2.6) ** 1.5), 0.2, 0.6), 0.36],
  velo: () => { const b = buf(0.9); [0, 0.13].forEach((t) => ajouter(b, metal(2650, 0.7, 0.16), t, 0.9)); return [avecReverbe(b, 0.25, 0.6), 0.32]; },
  chat: () => [fondu(ton(0.55, (t) => 520 + 260 * Math.sin((Math.PI * t) / 0.55) - 120 * (t / 0.55), (t) => Math.sin((Math.PI * t) / 0.55) ** 0.9, [[1, 1], [2, 0.6], [3, 0.35], [4, 0.15]]), 0.03, 0.12), 0.24],
  volet: () => [grains(0.5, 14, 121, () => choc(0.07, 300, 0.012, 1600, 122), (u) => 1 - 0.4 * u), 0.36],
  lampadaire: () => [fondu(ton(1.4, () => 100, (t) => 0.5 * (Math.sin(TAU * 7 * t) > -0.4 ? 1 : 0.2) * lisse((1.4 - t) / 0.6), [[1, 1], [2, 0.6], [4, 0.3], [7, 0.15]]), 0.01, 0.3), 0.18],
  // ---- pas
  pas: () => [pas("asphalte", 3, 0.8), 0.5], "pas-2": () => [pas("asphalte", 8, 0.8), 0.5], "pas-hall": () => [avecReverbe(pas("carrelage", 4, 0.8), 0.35, 0.7), 0.46], bois: () => [pas("plancher", 4, 0.8), 0.46], "bois-2": () => [pas("plancher", 9, 0.8), 0.46],
  "pas-herbe": () => [somme(0.3, [pas("herbe", 5, 1), 1], [choc(0.2, 90, 0.03, 500, 131), 0.5]), 0.5], "pas-herbe-2": () => [somme(0.3, [pas("herbe", 9, 1), 1], [choc(0.2, 82, 0.03, 460, 133), 0.5]), 0.5],
  // ---- le berceau
  pelote: () => [somme(0.3, [choc(0.2, 175, 0.035, 500, 135), 1], [bande(0.15, 136, () => 800, 0.6, (t) => expo(t, 0.04)), 0.6]), 0.5],
  grelot: () => [grains(0.4, 9, 137, (r) => metal(3000 + 900 * r(), 0.2, 0.035), (u) => 1 - 0.6 * u), 0.28],
  berceau: () => [fondu(somme(1.3, [ton(0.5, (t) => 230 + 60 * Math.sin(t * 9), (t) => Math.sin((Math.PI * t) / 0.5) * 0.4, [[1, 1], [2.02, 0.5], [3.1, 0.3]]), 0.6], [ton(0.45, (t) => 190 + 50 * Math.sin(t * 8), (t) => Math.sin((Math.PI * t) / 0.45) * 0.4, [[1, 1], [2.05, 0.5]]), 0.5, 0.7]), 0.02, 0.1), 0.26],
  gazouille: () => [fondu(somme(0.7, [ton(0.3, (t) => 420 + 140 * Math.sin((Math.PI * t) / 0.3), (t) => Math.sin((Math.PI * t) / 0.3), [[1, 1], [2, 0.35], [3, 0.12]]), 1], [ton(0.26, (t) => 500 + 120 * Math.sin((Math.PI * t) / 0.26), (t) => Math.sin((Math.PI * t) / 0.26), [[1, 1], [2, 0.3]]), 0.8, 0.36]), 0.03, 0.1), 0.2],
  tissu: () => [fondu(bande(0.45, 141, (t) => 1500 + 500 * Math.sin(t * 20), 0.6, (t) => Math.sin((Math.PI * t) / 0.45) ** 1.2), 0.02, 0.1), 0.4],
  hop: () => [fondu(somme(0.35, [ton(0.16, (t) => mel(210, 420, t / 0.16), (t) => Math.sin((Math.PI * t) / 0.16), [[1, 1], [2, 0.25]]), 0.6], [choc(0.2, 190, 0.03, 900, 143), 0.7, 0.12]), 0.003, 0.05), 0.42], "hop-2": () => [fondu(somme(0.35, [ton(0.16, (t) => mel(260, 520, t / 0.16), (t) => Math.sin((Math.PI * t) / 0.16), [[1, 1], [2, 0.25]]), 0.6], [choc(0.2, 215, 0.03, 900, 144), 0.7, 0.12]), 0.003, 0.05), 0.42],
  memoire: () => [avecReverbe(lueur(2.2, [294, 440, 587, 740], 145), 0.4, 1), 0.3],
  // ---- le hall
  ascenseur: () => [avecReverbe(somme(1, [choc(0.4, 92, 0.09, 600, 151), 1], [ton(0.5, (t) => mel(180, 60, t / 0.5), (t) => 0.4 * expo(t, 0.18), [[1, 1], [2, 0.5], [3, 0.3]]), 0.8, 0.05], [metal(420, 0.6, 0.08), 0.4, 0.02]), 0.3, 0.8), 0.52],
  "papier-sac": () => [somme(0.7, [papier(5), 1], [papier(11), 0.7, 0.22]), 0.5], effort: () => [fondu(bande(0.4, 153, (t) => mel(700, 1300, t / 0.4), 0.8, (t) => Math.sin((Math.PI * t) / 0.4)), 0.02, 0.1), 0.26],
  // ---- le geste
  craie: () => [fondu(somme(1.5, [bande(1.4, 161, (t) => 3300 + 900 * Math.sin(t * 17), 2.2, (t) => (0.5 + 0.5 * Math.abs(Math.sin(t * 8.5))) * Math.sin((Math.PI * t) / 1.4) ** 0.4), 1], [grains(1.3, 60, 162, (r) => bande(0.02, Math.floor(r() * 999), () => 2400 + 2500 * r(), 2, (t) => expo(t, 0.005)), () => 0.5), 0.7]), 0.01, 0.1), 0.42],
  chute: () => [somme(0.6, [choc(0.4, 88, 0.07, 700, 163), 1], [bande(0.35, 164, (t) => mel(1800, 700, t / 0.35), 0.6, (t) => expo(t, 0.09)), 0.6], [choc(0.2, 120, 0.04, 800, 165), 0.5, 0.13]), 0.56], "chute-2": () => [somme(0.5, [choc(0.35, 102, 0.06, 800, 166), 1], [bande(0.3, 167, () => 1300, 0.6, (t) => expo(t, 0.07)), 0.6]), 0.52],
  flash: () => [fondu(somme(0.22, [bande(0.2, 168, (t) => mel(3200, 900, t / 0.2), 0.7, (t) => expo(t, 0.05)), 1]), 0.002, 0.04), 0.34],
  flaque: () => [somme(0.6, [bruit(0.5, 169, (t) => mel(4200, 1200, t / 0.5), (t) => att(t, 0.004) * expo(t, 0.1)), 1], [grains(0.4, 14, 170, (r) => ton(0.05, (t) => mel(500, 1200, t / 0.05) * (0.8 + 0.5 * r()), (t) => Math.sin((Math.PI * t) / 0.05)), (u) => 1 - u), 0.5, 0.06]), 0.5],
  tic: () => [choc(0.12, 1250, 0.014, 3600, 171), 0.3], malice: () => [avecReverbe(somme(0.6, [metal(1568, 0.5, 0.12), 0.8], [metal(2093, 0.5, 0.14), 0.8, 0.09]), 0.3, 0.6), 0.32],
  joie: () => [fondu(ovation(2.4, 173), 0.02, 0.5), 0.44], bravos: () => [applaudir(2.4, 175, 0.6), 0.4], saute: () => [somme(0.5, [choc(0.25, 96, 0.04, 700, 177), 1], [choc(0.25, 108, 0.04, 760, 178), 0.8, 0.09], [choc(0.25, 90, 0.04, 640, 179), 0.7, 0.19]), 0.5],
  ombre: () => [avecReverbe(somme(2.4, [swellGrave(1.8), 0.8], [lueur(2.2, [147, 220, 294, 440], 181), 0.7]), 0.35, 1), 0.46],
  // ---- la coupe des copains
  boite: () => [somme(0.4, [metal(740, 0.35, 0.05), 0.7], [choc(0.2, 330, 0.03, 1900, 191), 1]), 0.46], alu: () => [alu(0.8, 110, 193), 0.5], "alu-2": () => [alu(0.5, 80, 197), 0.5], anse: () => [somme(0.35, [metal(1180, 0.3, 0.04), 0.7], [alu(0.2, 26, 199), 0.7]), 0.46],
  brille: () => [avecReverbe(lueur(1.5, [1047, 1568, 2093, 3136], 201), 0.4, 0.9), 0.34], "craie-point": () => [fondu(somme(0.14, [bande(0.12, 203, (t) => 3400 + 900 * Math.sin(t * 60), 2.2, (t) => att(t, 0.006) * expo(t, 0.05)), 1], [choc(0.06, 640, 0.012, 2400, 204), 0.5]), 0.001, 0.02), 0.5],
  cagette: () => [somme(0.4, [choc(0.25, 260, 0.03, 1700, 205), 1], [choc(0.2, 340, 0.02, 2100, 206), 0.5, 0.05]), 0.5], papiers: () => [fondu(confettis(2.4), 0.02, 0.6), 0.36], serre: () => [somme(0.5, [alu(0.3, 30, 207), 0.7], [bande(0.4, 208, () => 900, 0.6, (t) => Math.sin((Math.PI * t) / 0.4)), 0.5]), 0.4],
  promesse: () => [avecReverbe(lueur(2.4, [392, 494, 587, 784], 209), 0.45, 1.1), 0.36],
  // ---- le stage
  sifflet: () => [avecReverbe(sifflet(0.6), 0.25, 0.7), 0.34], herbe: () => [herbe(0.45, 211), 0.46], tacle: () => [somme(0.8, [herbe(0.75, 213, 1.4), 1], [choc(0.4, 78, 0.08, 500, 214), 0.7, 0.06]), 0.58], motte: () => [somme(0.5, [herbe(0.4, 217, 1.6), 1], [choc(0.2, 96, 0.03, 600, 218), 0.7]), 0.52],
  epaule: () => [somme(0.5, [choc(0.4, 70, 0.08, 420, 221), 1.2], [bande(0.2, 222, () => 900, 0.6, (t) => expo(t, 0.04)), 0.7]), 0.64], tombe: () => [somme(0.6, [choc(0.45, 62, 0.09, 380, 223), 1.1], [herbe(0.4, 224), 0.7]), 0.6],
  carnet: () => [page(), 0.42], mine: () => [passeHaut(crayon(1.0, 12), 700), 0.42], course: () => { const b = buf(1.3); for (let i = 0; i < 14; i++) ajouter(b, choc(0.18, 72 + 9 * (i % 3), 0.035, 520, 231 + i), i * 0.082 + 0.02 * (i % 2), 0.6 + 0.4 * Math.sin((Math.PI * i) / 13)); return [passeBas(b, () => 1800), 0.54]; },
  coeur: () => { const b = buf(0.6); ajouter(b, choc(0.3, 58, 0.06, 200, 241, [[1, 1, 1], [2, 0.3, 0.5]]), 0); ajouter(b, choc(0.3, 50, 0.07, 200, 242, [[1, 1, 1], [2, 0.3, 0.5]]), 0.2, 0.7); return [b, 0.5]; },
  // une note par dribble, de plus en plus haute : verre frappé
  ...Object.fromEntries([392, 440, 523, 587, 698, 784].map((f, i) => [`dribble-${i + 1}`, (): [Float32Array, number] => [avecReverbe(somme(0.7, [metal(f, 0.6, 0.13), 0.7], [choc(0.2, 120 + 8 * i, 0.04, 1400, 251 + i), 0.9]), 0.25, 0.6), 0.5]])),
  crayon: () => { const b = buf(0.9); [0, 0.13, 0.22, 0.28].forEach((t, i) => ajouter(b, choc(0.14, 980 + 160 * (i % 2), 0.018, 3200, 261 + i, [[1, 1, 1], [1.6, 0.6, 0.7], [2.9, 0.3, 0.4]]), t, 1 - 0.2 * i)); return [b, 0.5]; },
  ligne: () => [avecReverbe(fondu(somme(2, [bande(1.9, 271, (t) => mel(700, 3600, t / 1.9), 2.4, (t) => 0.7 * Math.sin((Math.PI * t) / 1.9) ** 0.6), 0.7], [lueur(2, [587, 880, 1175, 1760], 272), 1]), 0.02, 0.3), 0.35, 1), 0.46],
  // ---- le départ
  range: () => [somme(0.6, [bande(0.4, 281, () => 1100, 0.6, (t) => Math.sin((Math.PI * t) / 0.4)), 0.8], [alu(0.25, 22, 282), 0.6, 0.1], [choc(0.2, 150, 0.04, 500, 283), 0.7, 0.25]), 0.46], zip: () => [fondu(grains(0.5, 90, 285, (r, u) => bande(0.014, Math.floor(r() * 999), () => mel(1500, 3900, u), 2, (t) => expo(t, 0.004)), () => 0.9), 0.002, 0.05), 0.5],
  chef: () => [avecReverbe(sifflet(0.9), 0.45, 1.1), 0.3], vapeur: () => [fondu(aigu(1.5, 287, (t) => 0.7 * att(t, 0.04) * expo(t, 0.45)), 0.01, 0.4), 0.34],
  train: () => { const b = buf(2.6); for (let i = 0, t = 0.25, p = 0.62; t < 2.3; i++, t += i % 2 ? 0.13 : p, p *= 0.86) ajouter(b, somme(0.4, [choc(0.3, 84, 0.06, 700, 291 + i), 1], [metal(520, 0.3, 0.04), 0.35]), t, 0.8); ajouter(b, bruit(2.6, 299, (t) => mel(120, 380, t / 2.6), (t) => 0.5 * lisse(t / 1.4)), 0); return [fondu(b, 0.05, 0.3), 0.56]; },
  attelage: () => [avecReverbe(somme(0.8, [metal(360, 0.6, 0.1), 0.9], [choc(0.4, 95, 0.07, 900, 301), 1]), 0.35, 0.8), 0.5], vitre: () => [somme(0.3, [choc(0.2, 520, 0.02, 1700, 303), 0.8], [bande(0.12, 304, () => 1200, 0.8, (t) => expo(t, 0.03)), 0.5]), 0.36],
};

/** Durée lue dans l'en-tête du WAV écrit. */
const dureeWav = (f: string): number => { const b = fs.readFileSync(f); let o = 12, taux = 0, octets = 0; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") taux = b.readUInt32LE(o + 16); if (id === "data") { octets = n; break; } o += 8 + n + (n % 2); } return octets / taux; };
export function generer(): Record<string, number> {
  fs.mkdirSync(DOSSIER, { recursive: true });
  const durees: Record<string, number> = {};
  for (const [nom, f] of Object.entries(S)) { const [b, p] = f(); ecrireSfx(DOSSIER, nom, b, p); durees[nom] = Math.round(dureeWav(path.join(DOSSIER, `${nom}.wav`)) * 1000) / 1000; }
  fs.writeFileSync(DUREES, `${JSON.stringify(durees, null, 1)}\n`);
  return durees;
}
if (process.argv[1]?.includes("synth-zidane-castellane")) { const d = generer(); console.log(`${Object.keys(d).length} sons -> ${DOSSIER}`); }
