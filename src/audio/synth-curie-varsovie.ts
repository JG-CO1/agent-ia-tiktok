/**
 * Bruitages du lieu « varsovie » (Marie Curie, chapitre 1) : 100 % synthétisés, déterministes, AUCUN mot, aucune musique, aucun échantillon externe.
 *   Rue : grelots (traîneau), sabots, pas-neige, gaz (réverbère), horloge.
 *   Maison : berceau, bebe (gazouillis sans mot), pop-1…4 (têtes qui surgissent), craie, globe, loupe, chaise-bois, souffle-bougie, allumette, nappe, livre-serre.
 *   Classe : plume, doigt (froissement de manche), papier, tampon.
 *   Université : pas-pierre, porte-grince, porte-ferme (énorme), non (coup sourd), vide (résonance), souffle-froid.
 *   Université volante : pas-vite, toc (un coup à la porte), escalier, verrou, craie-douce, bottes (patrouille), souffles (toutes les bougies), rallume, envol (ailes de papier), ailes, scintille.
 *   Pacte : pieces, piece, boite, trait-carte, pacte (petit choc doux), sifflet-train, train-part, figurine, enveloppe.
 *   Gouvernante : course (enfants), rires (sans mot), balle, livre-lourd, page, feuilles, cire, valise-ferme, vapeur, elan (souffle qui s'ouvre), pas-quai.
 *   Boucles (8 s, sans raccord) : amb-neige, amb-foyer, amb-silence, amb-classe, amb-parvis, amb-nuit, amb-secrete, amb-chambre, amb-gare, amb-salon, amb-toit.
 * Générés par `genererCurieVarsovie(dossier)` dans video/public/sfx/curie-varsovie/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, filtreBande, cloche, murmure, vent, lisse, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
type B = Float32Array;
const salle = (b: B, humide: number, decay = 0.78, queue = 0.6): B => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.4, queue * 0.6)); };
const osc = (sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin): B => { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; };
const boucleDans = (dst: B, src: B, a: number, gain = 1): void => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; };
const cl = (dur: number, u: number): number => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
/** Petit choc de bois ou de métal : corps + claque. */
const choc = (f: number, d: number, g: number, claque = 0.5, coupe = 1500): B => { const b = buf(d + 0.1); ajouter(b, osc(d, (t) => f * (1 + 0.5 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, d * 0.22)), 0); ajouter(b, osc(d, () => f * 2.63, (t) => att(t, 0.001) * expo(t, d * 0.1) * 0.35), 0); ajouter(b, bruit(0.09, g, () => coupe, (t) => att(t, 0.0006) * expo(t, 0.014) * claque), 0); return b; };
const TINT: Partiel[] = [[1, 1, 1], [2.32, 0.5, 0.6], [4.1, 0.28, 0.35], [6.3, 0.12, 0.2]];
const tinte = (f: number, d = 0.7, tau = 0.16): B => cloche(f, d, TINT, tau, { frappe: 0.12 });
/** Froissement de papier : grains rapides. */
const papier = (d: number, g: number, dens = 60, hz = 3200): B => { const b = buf(d), r = rng(g); for (let i = 0; i < d * dens; i++) { const t = r() * (d - 0.05), l = 0.008 + 0.03 * r(); ajouter(b, bande(l, g + i, () => hz * (0.6 + 0.9 * r()), 1.2, (u) => cl(l, u) * cl(d, t) * (0.3 + 0.7 * r())), t); } return fondu(b, 0.004, 0.04); };
/** Un appui : talon puis semelle. */
const appui = (g: number, f: number, dur: number, matiere: number): B => { const b = buf(dur + 0.08); ajouter(b, osc(0.14, (t) => f * (1 + 0.8 * expo(t, 0.014)), (t) => att(t, 0.002) * expo(t, 0.034)), 0); ajouter(b, bruit(0.1, g, () => matiere, (t) => att(t, 0.001) * expo(t, 0.02) * 0.6), 0); ajouter(b, bruit(0.08, g + 7, () => matiere * 1.4, (t) => att(t, 0.004) * expo(t, 0.02) * 0.3), 0.06); return b; };
const serie = (d: number, n: number, pas: number, f: (i: number) => B, v: (i: number) => number = () => 1): B => { const b = buf(d); for (let i = 0; i < n; i++) ajouter(b, f(i), i * pas, v(i)); return b; };
/** Neige écrasée : grains serrés, mats. */
const neigePas = (g: number): B => { const b = buf(0.3), r = rng(g); for (let i = 0; i < 26; i++) { const t = 0.16 * r() ** 0.8; ajouter(b, bande(0.018, g * 9 + i, () => 1500 + 2200 * r(), 1.6, (u) => cl(0.018, u) * (1 - t / 0.2) * (0.4 + 0.6 * r())), t); } ajouter(b, osc(0.12, () => 90, (t) => att(t, 0.004) * expo(t, 0.03) * 0.5), 0); return b; };
/** Petite flamme qui s'éteint ou s'allume. */
const souffleur = (d: number, g: number, montant = false): B => bande(d, g, (t) => (montant ? 500 + 1700 * lisse(t / d) : 1900 - 1200 * lisse(t / d)), 0.9, (t) => (montant ? att(t, 0.03) * expo(t, d * 0.3) : cl(d, t) ** 1.4));
/** Voix d'enfant sans mot : un petit son montant. */
const voixPetite = (f0: number, f1: number, d: number, v: number): B => { const b = osc(d, (t) => f0 + (f1 - f0) * lisse(t / d) + 9 * Math.sin(TAU * 6 * t), (t) => cl(d, t) ** 0.8, (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.18 * Math.sin(3 * p)); const q = filtreBande(b, v, 2.2); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.35 + q[i]; return b; };
const aile = (g: number, f = 1500): B => { const b = buf(0.12); ajouter(b, bande(0.1, g, (t) => f * (1.4 - 4 * t), 0.9, (t) => cl(0.1, t) ** 1.6), 0); return b; };
const mixe = (d: number, ...L: Array<[B, number, number]>): B => { const b = buf(d); for (const [s, t, g] of L) ajouter(b, s, t, g); return b; };

// ------------------------------------------------------------------ Boucles de 8 s
const boucle = (f: (b: B) => void): B => { const b = buf(8); f(b); return b; };
const feu = (b: B, g: number, v: number): void => { const r = rng(g); for (let i = 0; i < 44; i++) boucleDans(b, bruit(0.03, g + i, () => 1600 + 2600 * r(), (t) => att(t, 0.0008) * expo(t, 0.004 + 0.006 * r())), 8 * r(), v * (0.2 + 0.8 * r() ** 2)); boucleDans(b, periodique(bruit(8, g + 99, () => 260, () => 0.5), (x) => { passeBas(x, () => 240); }), 0, v * 0.6); };
const tictac = (b: B, v: number, f = 1500): void => { for (let i = 0; i < 8; i++) boucleDans(b, choc(i % 2 ? f : f * 1.18, 0.05, 40 + i, 0.4, 3000), i + 0.03, v); };
const plumes = (b: B, g: number, v: number, n: number): void => { const r = rng(g); for (let i = 0; i < n; i++) { const d = 0.1 + 0.16 * r(); boucleDans(b, bande(d, g + i, () => 3000 + 1500 * r(), 1.5, (t) => cl(d, t) * (0.7 + 0.3 * Math.sin(t * 160))), 8 * r(), v * (0.3 + 0.7 * r())); } };

export function genererCurieVarsovie(dir: string): string[] {
  const noms: string[] = [], W = (n: string, b: B, pic = 0.7): void => { ecrireSfx(dir, n, b, pic); noms.push(n); };
  // ---------------- Ambiances
  W("amb-neige", boucle((b) => { boucleDans(b, vent(8, 11, 420), 0, 0.8); boucleDans(b, vent(8, 17, 1100), 0, 0.12); }), 0.5);
  W("amb-foyer", boucle((b) => { feu(b, 23, 0.8); tictac(b, 0.1); boucleDans(b, vent(8, 29, 300), 0, 0.12); }), 0.5);
  W("amb-silence", boucle((b) => { boucleDans(b, vent(8, 31, 260), 0, 0.4); tictac(b, 0.34, 900); }), 0.42);
  W("amb-classe", boucle((b) => { plumes(b, 37, 0.4, 34); boucleDans(b, murmure(8, 43, 7), 0, 0.12); boucleDans(b, vent(8, 47, 500), 0, 0.1); }), 0.42);
  W("amb-parvis", boucle((b) => { boucleDans(b, vent(8, 53, 380), 0, 0.75); boucleDans(b, murmure(8, 59, 12), 0, 0.22); const r = rng(61); for (let i = 0; i < 9; i++) boucleDans(b, appui(61 + i, 90, 0.2, 1100), 8 * r(), 0.18); }), 0.48);
  W("amb-nuit", boucle((b) => { boucleDans(b, vent(8, 67, 340), 0, 0.8); boucleDans(b, osc(8, () => 60, () => 0.05), 0); boucleDans(b, bande(8, 71, () => 5200, 0.7, () => 0.05), 0); }), 0.46);
  W("amb-secrete", boucle((b) => { plumes(b, 73, 0.3, 26); boucleDans(b, murmure(8, 79, 6), 0, 0.2); feu(b, 83, 0.24); }), 0.42);
  W("amb-chambre", boucle((b) => { tictac(b, 0.16, 1200); boucleDans(b, vent(8, 89, 320), 0, 0.3); feu(b, 97, 0.14); }), 0.38);
  W("amb-gare", boucle((b) => { boucleDans(b, murmure(8, 101, 18), 0, 0.42); boucleDans(b, vent(8, 103, 600), 0, 0.3); for (let i = 0; i < 4; i++) boucleDans(b, bruit(1.5, 107 + i, () => 2600, (t) => cl(1.5, t) ** 2 * 0.3), i * 2 + 0.3, 0.6); boucleDans(b, periodique(bruit(8, 113, () => 150, () => 0.8), (x) => { passeBas(x, () => 140); }), 0, 1); }), 0.5);
  W("amb-salon", boucle((b) => { feu(b, 127, 0.4); tictac(b, 0.12, 1000); boucleDans(b, vent(8, 131, 420), 0, 0.1); }), 0.42);
  W("amb-toit", boucle((b) => { boucleDans(b, vent(8, 137, 520), 0, 0.62); boucleDans(b, vent(8, 139, 1500), 0, 0.09); tictac(b, 0.08, 1300); feu(b, 149, 0.1); }), 0.44);
  // ---------------- La rue
  { const b = buf(3.6), r = rng(3); for (let i = 0; i < 40; i++) { const t = i * 0.082 + 0.012 * r(); ajouter(b, tinte(2500 + 1500 * r(), 0.5, 0.07), t, cl(3.6, t) * (i % 4 ? 0.35 : 0.8)); } W("grelots", salle(b, 0.18, 0.7, 0.4), 0.55); }
  W("sabots", salle(serie(3.4, 14, 0.235, (i) => mixe(0.3, [neigePas(200 + i), 0, 0.7], [osc(0.16, () => 120, (t) => att(t, 0.002) * expo(t, 0.03)), 0, 0.9]), (i) => (i % 2 ? 0.7 : 1) * cl(3.6, i * 0.235 + 0.2)), 0.12), 0.6);
  W("pas-neige", serie(1.7, 5, 0.33, (i) => neigePas(230 + i), (i) => 0.8 + 0.2 * (i % 2)), 0.6);
  W("horloge", salle(cloche(196, 2.6, [[0.5, 0.6, 1.4], [1, 1, 1], [1.19, 0.5, 0.7], [1.5, 0.4, 0.6], [2, 0.5, 0.5], [3, 0.2, 0.3]], 0.9, { frappe: 0.1 }), 0.5, 0.86, 1.2), 0.5);
  // ---------------- La maison
  { const b = buf(2.0); for (const [t0, d] of [[0.05, 0.42], [0.95, 0.46]] as const) ajouter(b, osc(d, (t) => 210 + 90 * Math.sin(PI * t / d), (t) => cl(d, t) ** 1.5 * (0.5 + 0.5 * Math.sin(t * 380)), (p) => sat(Math.sin(p), 3)), t0, 0.5); W("berceau", salle(passeBasDe(b, 1700), 0.12), 0.42); }
  W("bebe", salle(mixe(1.3, [voixPetite(520, 690, 0.26, 1500), 0, 0.8], [voixPetite(610, 500, 0.22, 1300), 0.36, 0.6], [voixPetite(560, 820, 0.34, 1700), 0.74, 0.8]), 0.12), 0.5);
  [523, 659, 784, 1047].forEach((f, i) => W(`pop-${i + 1}`, salle(mixe(0.4, [osc(0.16, (t) => f * (0.6 + 0.5 * lisse(t / 0.05)), (t) => att(t, 0.003) * expo(t, 0.045)), 0, 1], [papier(0.12, 300 + i, 80, 1800), 0, 0.35]), 0.1, 0.7, 0.2), 0.55));
  const traits = (n: number, g: number, d: number): B => { const b = buf(d), r = rng(g); for (let i = 0, t = 0.02; i < n && t < d - 0.25; i++) { const l = 0.08 + 0.12 * r(); ajouter(b, bande(l, g + i, () => 2300 + 900 * r(), 2.2, (u) => cl(l, u) ** 0.6 * (0.6 + 0.4 * Math.sin(u * 520))), t, 0.8); ajouter(b, choc(700, 0.05, g + 50 + i, 0.6, 2800), t, 0.5); t += l + 0.05 + 0.08 * r(); } return b; };
  W("craie", salle(traits(9, 310, 1.9), 0.16), 0.55); W("craie-douce", salle(traits(12, 330, 2.6), 0.14), 0.42);
  { const b = buf(1.8); for (let i = 0, t = 0; t < 1.5; i++) { ajouter(b, choc(900, 0.03, 340 + i, 0.5, 2600), t, Math.exp(-t)); t += 0.045 + 0.05 * t; } ajouter(b, bande(1.7, 349, (t) => 900 - 350 * t, 1, (t) => expo(t, 0.6) * 0.4), 0); W("globe", salle(b, 0.12), 0.5); }
  W("loupe", salle(mixe(0.8, [tinte(1960, 0.6, 0.12), 0.02, 0.6], [osc(0.4, (t) => 420 + 500 * lisse(t / 0.4), (t) => cl(0.4, t) * 0.4), 0, 0.5]), 0.2), 0.45);
  W("chaise-bois", salle(mixe(0.9, [osc(0.5, (t) => 170 + 40 * Math.sin(t * 9), (t) => cl(0.5, t) * (0.5 + 0.5 * Math.sin(t * 300)), (p) => sat(Math.sin(p), 4)), 0, 0.35], [choc(150, 0.2, 355, 0.4, 900), 0.5, 0.5]), 0.3, 0.84, 1.0), 0.4);
  W("souffle-bougie", salle(mixe(0.9, [souffleur(0.3, 360), 0, 1], [bruit(0.5, 361, () => 1100, (t) => expo(t, 0.12) * 0.3), 0.24, 0.6]), 0.2), 0.5);
  W("allumette", salle(mixe(0.8, [bande(0.22, 365, (t) => 2600 + 4000 * t, 1.1, (t) => att(t, 0.01) * expo(t, 0.09)), 0, 1], [bruit(0.6, 366, () => 900, (t) => att(t, 0.05) * expo(t, 0.16) * 0.8), 0.08, 0.7]), 0.12), 0.5);
  W("nappe", papier(0.9, 370, 46, 1100), 0.4);
  W("livre-serre", salle(mixe(0.7, [papier(0.35, 373, 60, 1400), 0, 0.7], [choc(110, 0.22, 374, 0.4, 700), 0.3, 0.8]), 0.16), 0.5);
  // ---------------- La classe
  W("plume", papier(0.6, 380, 90, 3600), 0.4); W("doigt", mixe(0.5, [papier(0.22, 383, 90, 1500), 0, 0.7], [osc(0.2, (t) => 500 + 1500 * t, (t) => cl(0.2, t) * 0.25), 0.02, 0.6]), 0.45); W("papier", papier(0.5, 386, 110, 2800), 0.5);
  W("tampon", salle(mixe(0.5, [choc(140, 0.2, 390, 0.7, 1100), 0, 1], [tinte(1568, 0.5, 0.1), 0.05, 0.3]), 0.14), 0.6);
  // ---------------- L'université
  W("pas-pierre", salle(serie(2.6, 7, 0.36, (i) => appui(400 + i, 105, 0.2, 1500), (i) => 0.75 + 0.25 * (i % 2)), 0.42, 0.86, 0.9), 0.55);
  { const b = buf(1.6); ajouter(b, osc(1.5, (t) => 92 + 46 * Math.sin(1.4 + t * 2.4) + 14 * Math.sin(t * 13), (t) => cl(1.5, t) ** 0.7 * (0.55 + 0.45 * Math.sin(t * 210)), (p) => sat(Math.sin(p) + 0.4 * Math.sin(2.02 * p), 3.5)), 0, 0.5); ajouter(b, bruit(1.5, 410, () => 420, (t) => cl(1.5, t) * 0.5), 0); W("porte-grince", salle(b, 0.5, 0.88, 1.0), 0.5); }
  { const b = buf(1.4); ajouter(b, osc(1.2, (t) => 46 * (1 + 0.9 * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, 0.26)), 0, 1.2); ajouter(b, choc(108, 0.5, 415, 1.2, 900), 0, 0.9); ajouter(b, choc(420, 0.16, 416, 0.8, 2400), 0.13, 0.5); ajouter(b, choc(300, 0.14, 417, 0.8, 2100), 0.2, 0.45); for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.8); W("porte-ferme", salle(b, 0.7, 0.92, 2.2), 0.8); }
  W("non", salle(mixe(0.7, [osc(0.6, (t) => 74 * (1 + 0.7 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.12)), 0, 1], [bruit(0.1, 420, () => 700, (t) => expo(t, 0.02)), 0, 0.7]), 0.3, 0.84, 0.8), 0.65);
  W("vide", salle(mixe(2.2, [osc(2.0, (t) => 98 - 5 * t, (t) => cl(2.0, t) ** 0.8 * 0.5), 0, 0.8], [vent(2, 425, 420), 0, 0.5]), 0.5, 0.9, 1.0), 0.42);
  W("souffle-froid", fondu(bande(1.4, 428, (t) => 700 + 500 * cl(1.4, t), 0.8, (t) => cl(1.4, t) ** 1.5), 0.05, 0.2), 0.42);
  // ---------------- L'université volante
  W("pas-vite", serie(2.6, 9, 0.268, (i) => neigePas(440 + i), (i) => 0.8 + 0.2 * (i % 2)), 0.6);
  W("escalier", salle(serie(1.7, 5, 0.27, (i) => mixe(0.4, [appui(450 + i, 130 + 6 * i, 0.2, 900), 0, 1], [osc(0.16, (t) => 300 + 80 * t * 6, (t) => cl(0.16, t) * 0.1, (p) => sat(Math.sin(p), 4)), 0.05, i % 2 ? 0.6 : 0]), () => 1), 0.3, 0.82, 0.6), 0.55);
  W("toc", salle(mixe(0.4, [choc(215, 0.2, 460, 0.8, 1500), 0, 1], [choc(520, 0.07, 461, 0.5, 2600), 0, 0.4]), 0.3, 0.8, 0.5), 0.65);
  W("verrou", salle(mixe(0.9, [choc(760, 0.08, 465, 1, 3200), 0, 0.8], [choc(520, 0.09, 466, 1, 2600), 0.11, 0.8], [osc(0.5, (t) => 240 + 160 * t, (t) => cl(0.5, t) * (0.5 + 0.5 * Math.sin(t * 260)), (p) => sat(Math.sin(p), 3)), 0.22, 0.16]), 0.2), 0.5);
  W("bottes", salle(passeBasDe(serie(1.9, 11, 0.165, (i) => appui(470 + i, 78, 0.2, 520), (i) => 0.7 + 0.3 * (i % 3 === 0 ? 1 : 0)), 900), 0.3, 0.84, 0.5), 0.6);
  W("souffles", salle(serie(1.0, 7, 0.055, (i) => souffleur(0.24 + 0.02 * i, 480 + i), (i) => 0.7 + 0.3 * Math.sin(i * 2)), 0.24, 0.8, 0.6), 0.6);
  W("rallume", salle(serie(1.1, 6, 0.06, (i) => mixe(0.5, [souffleur(0.4, 490 + i, true), 0, 0.8], [tinte(1300 + 240 * i, 0.4, 0.09), 0.03, 0.12]), () => 0.8), 0.24, 0.8, 0.6), 0.6);
  { const b = buf(3.4), r = rng(500); for (let i = 0; i < 130; i++) { const t = 3.1 * r() ** 0.85; ajouter(b, aile(500 + i, 900 + 1900 * r()), t, cl(3.5, t + 0.35) * (0.25 + 0.6 * r())); } ajouter(b, bande(3.2, 640, (t) => 380 + 520 * lisse(t / 1.6), 0.8, (t) => cl(3.2, t) * 0.5), 0); for (let i = 0; i < 16; i++) ajouter(b, tinte([1047, 1175, 1319, 1568, 1760, 2093][Math.floor(r() * 6)], 0.9, 0.2), 0.1 + 2.4 * r(), 0.09); W("envol", salle(b, 0.34, 0.86, 1.0), 0.66); }
  { const b = buf(1.3), r = rng(650); for (let i = 0; i < 26; i++) { const t = 1.1 * r(); ajouter(b, aile(650 + i, 1100 + 1500 * r()), t, cl(1.3, t) * 0.7); } W("ailes", salle(b, 0.2), 0.5); }
  W("scintille", salle(serie(1.4, 7, 0.09, (i) => tinte([1319, 1568, 2093, 1760, 2637, 2093, 3136][i], 0.9, 0.2), (i) => 0.9 - 0.09 * i), 0.4, 0.86, 0.9), 0.45);
  // ---------------- Le pacte
  const sou = (i: number): B => mixe(0.5, [tinte(3100 + 310 * (i % 4), 0.4, 0.055), 0, 0.7], [choc(1200, 0.05, 700 + i, 0.5, 4200), 0, 0.5]);
  W("piece", salle(sou(1), 0.1, 0.7, 0.2), 0.5); W("pieces", salle(serie(1.1, 6, 0.12, sou, (i) => 1 - 0.1 * i), 0.1, 0.7, 0.2), 0.5);
  W("boite", salle(mixe(0.6, [choc(330, 0.16, 710, 0.8, 2000), 0, 0.9], [sou(2), 0.06, 0.6], [sou(3), 0.13, 0.4]), 0.12), 0.55);
  W("trait-carte", fondu(bande(1.3, 715, (t) => 1700 + 900 * t, 2.4, (t) => cl(1.3, t) ** 0.5 * (0.7 + 0.3 * Math.sin(t * 90))), 0.03, 0.1), 0.4);
  W("pacte", salle(mixe(1.2, [osc(0.3, () => 165, (t) => att(t, 0.004) * expo(t, 0.07)), 0, 0.9], [tinte(784, 1.1, 0.3), 0.01, 0.4], [tinte(1175, 1.0, 0.26), 0.1, 0.34]), 0.3, 0.84, 0.8), 0.5);
  { const b = buf(1.5); for (const [f, g] of [[587, 1], [740, 0.8], [880, 0.6]] as const) ajouter(b, osc(1.4, (t) => f * (0.97 + 0.03 * lisse(t / 0.12)), (t) => att(t, 0.05) * lisse((1.4 - t) / 0.35) * 0.3 * g, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); ajouter(b, bande(1.4, 720, () => 2600, 0.7, (t) => att(t, 0.03) * lisse((1.4 - t) / 0.4) * 0.35), 0); W("sifflet-train", salle(passeBasDe(b, 3000), 0.5, 0.9, 1.4), 0.5); }
  { const b = buf(3.4), T = [0, 0.62, 1.16, 1.62, 2.02, 2.37, 2.68, 2.96]; T.forEach((t, i) => { ajouter(b, bruit(0.42, 730 + i, () => 1500 + 200 * i, (u) => att(u, 0.02) * expo(u, 0.1)), t, 0.7); ajouter(b, osc(0.3, () => 58, (u) => att(u, 0.006) * expo(u, 0.09)), t, 0.9); }); W("train-part", salle(b, 0.3, 0.84, 0.8), 0.6); }
  W("figurine", mixe(0.6, [papier(0.16, 745, 90, 2400), 0, 0.4], [choc(640, 0.07, 746, 0.6, 2400), 0.44, 0.7]), 0.45); W("enveloppe", mixe(0.6, [papier(0.45, 748, 90, 2300), 0, 0.8]), 0.42);
  // ---------------- La gouvernante
  W("course", salle(serie(1.9, 17, 0.103, (i) => appui(760 + i, 140 + 20 * (i % 3), 0.15, 900), (i) => 0.55 + 0.45 * ((i * 7) % 5) / 5), 0.14, 0.72, 0.3), 0.55);
  { const b = buf(1.7), r = rng(780); for (let v = 0; v < 3; v++) for (let i = 0; i < 6; i++) { const f = 480 + 130 * v + 60 * r(); ajouter(b, voixPetite(f * 1.18, f * 0.9, 0.09, 1600 + 200 * v), 0.05 + v * 0.31 + i * 0.13, 0.5 * (1 - i * 0.1)); } W("rires", salle(b, 0.16, 0.74, 0.4), 0.45); }
  W("balle", salle(mixe(0.4, [osc(0.12, (t) => 190 * (1 + 0.5 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.03)), 0, 1], [bruit(0.07, 790, () => 1300, (t) => expo(t, 0.012)), 0, 0.9]), 0.12), 0.6);
  W("livre-lourd", salle(mixe(0.6, [choc(88, 0.3, 800, 0.8, 800), 0, 1.1], [papier(0.14, 801, 70, 1600), 0, 0.4]), 0.18), 0.68); W("page", papier(0.4, 805, 100, 2600), 0.45);
  W("feuilles", serie(1.7, 11, 0.13, (i) => papier(0.26, 810 + i * 3, 90, 2300 + 120 * i), (i) => 0.5 + 0.4 * ((i * 5) % 4) / 4), 0.5);
  W("cire", salle(serie(1.3, 5, 0.25, (i) => mixe(0.25, [osc(0.09, (t) => 520 + 900 * t * 4, (t) => cl(0.09, t)), 0, 0.5]), () => 1), 0.2), 0.32);
  W("valise-ferme", salle(mixe(0.8, [choc(125, 0.24, 850, 0.9, 1000), 0, 1], [choc(1050, 0.06, 851, 0.9, 3600), 0.16, 0.5], [choc(1180, 0.06, 852, 0.9, 3800), 0.27, 0.5]), 0.16), 0.65);
  W("vapeur", fondu(bruit(1.6, 860, (t) => 5200 - 2200 * t, (t) => att(t, 0.04) * expo(t, 0.5)), 0.01, 0.25), 0.5);
  W("elan", salle(mixe(2.2, [bande(2.0, 865, (t) => 400 + 1300 * lisse(t / 1.2), 0.8, (t) => cl(2.0, t) ** 1.3), 0, 0.6], [tinte(1047, 1.4, 0.35), 0.75, 0.2], [tinte(1568, 1.4, 0.35), 0.86, 0.18]), 0.4, 0.88, 1.0), 0.45);
  W("pas-quai", salle(serie(1.1, 3, 0.36, (i) => appui(870 + i, 108, 0.2, 1300), () => 1), 0.22, 0.78, 0.4), 0.5);
  return noms;
}
function passeBasDe(b: B, f: number): B { passeBas(b, () => f); return b; }
