/**
 * Bruitages du lieu « banc » (Zidane, dernier chapitre : les adieux, la louche, le carton, le retour en cours, les trois coupes, le banc à l'aube).
 * 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe, aucune musique (la musique est posée au mixage).
 *   Stade : clameur, but, oh, vague, tifo, applaudit, siffle, course, course-2, ballon, ballon-2, frappe, louche, tete, barre, filet, plonge, confettis, confettis-2.
 *   Carton et couloir : carton, papiers, chaussette, chaussette-2, porte-ferme, lampe, porte-ouvre, chaussures, lacets, souffle, souffle-2, coeur.
 *   Salon : zappe, coussin, claque, pantoufle, enveloppe, enveloppe-2, pose-papier, grince.   Classe : cogne, crayon, leve, tampon, page, porte-classe, pas-bois, pas-bois-2, anse, seau, eponge, gouttes, tape, tissu.
 *   Terrain : plot, filet-ballons, pas-boue, parapluie, frappe-mains.   Madrid : tunnel, pas-tunnel, lumiere, chute, prise-1..3, tinte, amorti, semelle.
 *   Presse et rue : flash, flash-2, micro, journaux, feuilles, maillot.   Aube : assoit, alu, balance, fait-bleu-1..4, rosee, tir, roule, herbe, brille.
 *   Boucles (8 s, sans raccord) : amb-adieu, amb-nuit, amb-froid, amb-couloir, amb-salon, amb-classe, amb-terrain, amb-pluie, amb-tunnel, amb-presse, amb-rue, amb-aube, amb-soleil.
 * Générés dans video/public/sfx/zidane-banc/ ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, passeBas, cloche, lisse, periodique, type Partiel } from "./synth-numbers";
import { applaudir, murmure, oiseaux, ovation, papier, pluie, sifflet, vent, ville, whoosh } from "./synth-sportif-a";

type B = Float32Array;
const PI = Math.PI, cl = (d: number, t: number) => Math.sin(PI * Math.min(1, Math.max(0, t / d)));
const salle = (b: B, humide: number, decay = 0.8, queue = 0.6): B => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (p: number) => number = Math.sin): B { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
const mixe = (sec: number, ...L: Array<[B, number, number?]>): B => { const b = buf(sec); for (const [x, a, g] of L) ajouter(b, x, a, g ?? 1); return b; };
const vol = (b: B, g: number): B => { for (let i = 0; i < b.length; i++) b[i] *= g; return b; };
const coup = (f: number, d: number, v = 1) => osc(Math.max(0.12, d * 5), (t) => f * (1 + 0.9 * expo(t, 0.018)), (t) => att(t, 0.002) * expo(t, d) * v);
const toc = (f: number, v = 1) => mixe(0.3, [osc(0.2, (t) => f * (1 + 0.12 * expo(t, 0.01)), (t) => att(t, 0.0008) * expo(t, 0.028) * v), 0], [osc(0.14, () => f * 2.63, (t) => att(t, 0.0006) * expo(t, 0.012) * 0.45 * v), 0], [bande(0.05, Math.round(f), () => f * 4, 0.9, (t) => expo(t, 0.006) * 0.35 * v), 0]);
const riche = (p: number) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.16 * Math.sin(4 * p);
const ARGENT: Partiel[] = [[1, 1, 1], [2.02, 0.5, 0.7], [2.76, 0.42, 0.55], [4.1, 0.26, 0.4], [5.43, 0.18, 0.28], [7.9, 0.08, 0.18]], TOLE: Partiel[] = [[1, 1, 1], [1.43, 0.7, 0.8], [2.17, 0.6, 0.6], [3.4, 0.4, 0.4], [4.9, 0.26, 0.26]], TUBE: Partiel[] = [[1, 1, 1], [2.76, 0.6, 0.6], [5.4, 0.34, 0.36], [8.93, 0.14, 0.2]];
const grains = (n: number, dur: number, g: number, f0: number, f1: number, d = 0.03, q = 1): B => { const b = buf(dur + 0.2), r = rng(g); for (let i = 0; i < n; i++) { const v = 0.35 + 0.65 * r(); ajouter(b, bande(d, g + i, () => f0 + (f1 - f0) * r(), q, (t) => expo(t, d / 5) * v), dur * r()); } return b; };

// ------------------------------------------------------------------ Stade
const clameur = (): B => fondu(mixe(2.6, [ovation(2.6, 301), 0, 0.9], [bruit(2.4, 303, (t) => 500 + 900 * cl(2.4, t), (t) => cl(2.4, t) ** 0.7 * 0.5), 0]), 0.05, 0.6);
function explosion(sec: number, g: number): B { const a = bande(sec, g, (t) => 620 + 420 * lisse(t / 0.3), 0.55, (t) => lisse(t / 0.12) * expo(Math.max(0, t - 0.7), sec * 0.36)), c = bande(sec, g + 1, (t) => 1500 + 500 * lisse(t / 0.3), 0.6, (t) => lisse(t / 0.1) * expo(Math.max(0, t - 0.6), sec * 0.3) * 0.7), h = applaudir(sec, g + 2, 0.7), s = osc(0.7, (t) => 70 - 26 * t, (t) => att(t, 0.01) * expo(t, 0.2) * 0.8); return salle(mixe(sec, [a, 0], [c, 0], [h, 0.1, 0.8], [s, 0]), 0.3, 0.84, 0.7); }
/** Souffle retenu de toute une tribune, qui retombe. */
const oh = (): B => { const b = mixe(1.9, [bande(1.7, 311, (t) => 780 - 260 * lisse(t / 1.2), 0.7, (t) => lisse(t / 0.16) * (1 - lisse((t - 0.4) / 1.2))), 0], [bande(1.6, 313, (t) => 1300 - 420 * lisse(t / 1.1), 0.9, (t) => lisse(t / 0.2) * (1 - lisse((t - 0.3) / 1.1)) * 0.5), 0]); return salle(b, 0.35, 0.86, 0.7); };
/** La vague : une houle qui passe d'un bout à l'autre. */
const vague = (): B => fondu(mixe(2.6, [bande(2.5, 321, (t) => 500 + 1100 * cl(2.5, t), 0.5, (t) => cl(2.5, t) ** 1.6), 0], [applaudir(2.4, 323, 0.7), 0.05, 0.6]), 0.1, 0.5);
/** Cartons retournés rang après rang : claquement en cascade qui monte. */
function tifo(): B { const b = buf(2.0), r = rng(331); for (let i = 0; i < 130; i++) { const t0 = 1.25 * (i / 130) ** 0.8 + 0.03 * r(); ajouter(b, bande(0.045, 332 + i, () => 1100 + 2100 * (i / 130) + 500 * r(), 1, (t) => att(t, 0.001) * expo(t, 0.009) * (0.4 + 0.6 * r())), t0); } ajouter(b, bande(1.5, 335, (t) => 500 + 1500 * (t / 1.5), 0.5, (t) => cl(1.5, t) * 0.5), 0); return salle(b, 0.22, 0.82, 0.5); }
const course = (g: number): B => { const b = buf(1.3); for (let i = 0; i < 4; i++) { ajouter(b, coup(74 + 5 * (i % 2), 0.04, 0.8), i * 0.29); ajouter(b, bruit(0.16, g + i, (t) => 1900 * expo(t, 0.05) + 260, (t) => att(t, 0.003) * expo(t, 0.04) * 0.8), i * 0.29 + 0.006); } return fondu(b, 0.001, 0.12); };
const ballon = (f: number, v: number): B => fondu(mixe(0.4, [osc(0.34, (t) => f * (1 + 0.7 * expo(t, 0.012)), (t) => att(t, 0.0015) * expo(t, 0.06)), 0], [bande(0.08, Math.round(f), () => 1300, 0.8, (t) => expo(t, 0.012) * v), 0]), 0.0005, 0.1);
const frappe = (): B => salle(mixe(0.5, [osc(0.4, (t) => 88 + 150 * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, 0.07)), 0], [bande(0.12, 341, () => 1700, 0.6, (t) => expo(t, 0.014) * 0.9), 0], [bruit(0.25, 343, (t) => 2600 * expo(t, 0.05) + 200, (t) => expo(t, 0.04) * 0.4), 0]), 0.16, 0.78, 0.3);
/** Une louche : à peine touché, puis l'air qui tourne tout doucement. */
const louche = (): B => fondu(mixe(1.1, [osc(0.24, (t) => 150 + 90 * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, 0.035) * 0.8), 0], [bande(0.06, 347, () => 1500, 0.7, (t) => expo(t, 0.008) * 0.4), 0], [bande(0.95, 349, (t) => 700 + 700 * cl(0.95, t), 1.4, (t) => cl(0.95, t) ** 1.6 * 0.3 * (0.75 + 0.25 * Math.sin(TAU * 7 * t))), 0.06]), 0.0005, 0.2);
const tete = (): B => salle(mixe(0.4, [osc(0.3, (t) => 172 + 160 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.045)), 0], [toc(420, 0.5), 0], [bande(0.06, 353, () => 1900, 0.8, (t) => expo(t, 0.009) * 0.6), 0]), 0.2, 0.8, 0.3);
/** La barre transversale : tube creux, long. */
const barre = (): B => salle(mixe(1.9, [cloche(412, 1.8, TUBE, 0.36, { frappe: 0.35, battement: 2.2 }), 0, 0.9], [coup(120, 0.05, 0.8), 0], [cloche(1130, 0.6, TUBE, 0.1), 0, 0.3]), 0.22, 0.84, 0.6);
const filet = (): B => fondu(mixe(0.9, [bande(0.7, 361, (t) => 3000 - 1500 * (t / 0.7), 0.7, (t) => att(t, 0.01) * expo(t, 0.13) * (0.7 + 0.3 * Math.sin(TAU * 26 * t))), 0], [coup(96, 0.06, 0.45), 0.01], [grains(22, 0.4, 365, 2000, 5200, 0.02), 0.03, 0.35]), 0.001, 0.25);
const plonge = (): B => fondu(mixe(1.1, [bande(0.3, 371, (t) => 700 + 1500 * (t / 0.3), 0.7, (t) => cl(0.3, t) * 0.5), 0], [coup(62, 0.11, 1), 0.3], [bruit(0.55, 373, (t) => 1500 * expo(t, 0.2) + 200, (t) => att(t, 0.01) * expo(t, 0.14) * 0.8), 0.31]), 0.005, 0.2);
const confettis = (n: number, g: number): B => fondu(mixe(1.8, [coup(170, 0.045, 0.7), 0], [bande(0.22, g, () => 2100, 0.6, (t) => expo(t, 0.035)), 0], [grains(n, 1.35, g + 1, 2800, 6800, 0.04), 0.06, 0.45]), 0.0005, 0.4);
// ------------------------------------------------------------------ Carton, couloir
const carton = (): B => salle(mixe(0.5, [bande(0.12, 381, (t) => 1400 + 3400 * (t / 0.12), 0.8, (t) => cl(0.12, t) * 0.5), 0], [bande(0.05, 383, () => 3300, 0.9, (t) => expo(t, 0.006)), 0.12], [toc(900, 0.4), 0.12]), 0.35, 0.86, 0.9);
const papiers = (): B => fondu(mixe(2.0, [bande(1.8, 385, (t) => 700 + 700 * Math.sin(TAU * 0.6 * t) ** 2, 0.6, (t) => cl(1.8, t) * 0.5), 0], [grains(24, 1.5, 387, 1500, 4200, 0.05), 0.15, 0.35]), 0.1, 0.4);
const chaussette = (g: number): B => salle(mixe(0.3, [coup(68, 0.04, 0.8), 0], [bruit(0.16, g, (t) => 700 * expo(t, 0.05) + 150, (t) => att(t, 0.006) * expo(t, 0.04) * 0.6), 0]), 0.35, 0.84, 0.5);
const porteFerme = (): B => salle(mixe(1.2, [osc(0.5, (t) => 210 + 60 * Math.sin(TAU * 3 * t), (t) => cl(0.5, t) ** 2 * 0.16, riche), 0], [coup(58, 0.16, 1), 0.56], [toc(240, 0.5), 0.56], [cloche(860, 0.4, TOLE, 0.06), 0.6, 0.25]), 0.42, 0.88, 1.2);
const lampe = (): B => salle(mixe(0.9, [toc(1500, 0.5), 0], [osc(0.7, () => 100, (t) => expo(t, 0.16) * 0.35, riche), 0], [osc(0.6, (t) => 2400 * expo(t, 0.5), (t) => expo(t, 0.08) * 0.12), 0]), 0.3, 0.84, 0.6);
const porteOuvre = (): B => salle(mixe(1.1, [toc(380, 0.6), 0], [cloche(1300, 0.3, TOLE, 0.05), 0.02, 0.25], [osc(0.6, (t) => 260 + 130 * (t / 0.6), (t) => cl(0.6, t) ** 1.4 * 0.2 * (0.7 + 0.3 * Math.sin(TAU * 17 * t)), riche), 0.06], [bande(0.8, 393, (t) => 400 + 1000 * (t / 0.8), 0.5, (t) => cl(0.8, t) * 0.4), 0.06]), 0.32, 0.84, 0.8);
const chaussures = (): B => salle(mixe(0.6, [toc(520, 0.7), 0], [toc(610, 0.5), 0.09], [coup(120, 0.04, 0.6), 0], [bande(0.25, 397, () => 2400, 0.8, (t) => cl(0.25, t) * 0.25), 0.1]), 0.25, 0.8, 0.4);
const lacets = (): B => fondu(mixe(0.5, [bande(0.4, 401, (t) => 2300 + 1400 * cl(0.4, t), 1, (t) => cl(0.4, t) ** 1.4 * (0.6 + 0.4 * Math.sin(t * 90))), 0], [toc(1700, 0.25), 0.22]), 0.01, 0.12);
const souffle = (d: number, g: number): B => fondu(bande(d, g, (t) => 900 - 350 * (t / d), 0.6, (t) => cl(d, t) ** 1.5 * 0.8), 0.03, 0.2);
const coeur = (): B => fondu(mixe(0.8, [coup(52, 0.08, 1), 0], [coup(46, 0.09, 0.75), 0.24]), 0.002, 0.15);
// ------------------------------------------------------------------ Salon, classe
const zappe = (): B => fondu(mixe(0.25, [toc(1900, 0.6), 0], [toc(1500, 0.35), 0.06]), 0.0005, 0.06);
const coussin = (): B => fondu(mixe(0.6, [coup(84, 0.07, 0.9), 0], [bruit(0.4, 411, (t) => 900 * expo(t, 0.1) + 160, (t) => att(t, 0.006) * expo(t, 0.09)), 0]), 0.002, 0.15);
const claque = (): B => salle(mixe(0.8, [bande(0.16, 415, (t) => 500 + 1500 * (t / 0.16), 0.6, (t) => cl(0.16, t) * 0.4), 0], [coup(76, 0.1, 1), 0.16], [toc(300, 0.8), 0.16], [cloche(720, 0.3, TOLE, 0.05), 0.17, 0.3]), 0.2, 0.78, 0.4);
const pantoufle = (): B => fondu(mixe(0.35, [coup(96, 0.03, 0.6), 0], [bande(0.14, 417, () => 800, 0.7, (t) => cl(0.14, t) * 0.5), 0.02]), 0.001, 0.08);
const glissePapier = (g: number, sens: 1 | -1): B => fondu(mixe(0.5, [bande(0.36, g, (t) => 2300 + sens * 1500 * (t / 0.36 - 0.5), 0.8, (t) => cl(0.36, t) ** 0.8 * 0.8), 0], [toc(700, 0.2), sens > 0 ? 0.33 : 0]), 0.005, 0.1);
const posePapier = (): B => fondu(mixe(0.4, [toc(520, 0.5), 0], [bande(0.12, 423, () => 2600, 0.8, (t) => expo(t, 0.02) * 0.6), 0]), 0.0005, 0.1);
const grince = (): B => fondu(mixe(0.7, [osc(0.5, (t) => 330 + 120 * Math.sin(TAU * 2.2 * t), (t) => cl(0.5, t) ** 1.3 * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 31 * t)), riche), 0]), 0.01, 0.12);
/** Les pieds de la petite table qui retombent : tac, tac, tac-tac-tac. */
const cogne = (): B => { const b = buf(1.2); [0, 0.2, 0.36, 0.48, 0.57, 0.64].forEach((t0, i) => { ajouter(b, toc(i % 2 ? 330 : 280, 0.95 - 0.13 * i), t0); ajouter(b, cloche(1500 + 90 * i, 0.2, TOLE, 0.025), t0, 0.14); }); return salle(b, 0.14, 0.76, 0.3); };
const crayon = (): B => { const b = buf(1.0); [0, 0.13, 0.22, 0.29, 0.34].forEach((t0, i) => ajouter(b, toc(1750 - 60 * i, 0.8 - 0.13 * i), t0)); for (let i = 0; i < 9; i++) ajouter(b, toc(1250, 0.13), 0.42 + i * 0.045); return fondu(b, 0.0005, 0.15); };
const leve = (): B => fondu(mixe(0.45, [bande(0.34, 431, (t) => 600 + 2300 * (t / 0.34), 0.7, (t) => cl(0.34, t) ** 1.2), 0]), 0.004, 0.08);
const tampon = (): B => salle(mixe(0.45, [coup(98, 0.06, 1), 0], [toc(260, 0.9), 0], [bande(0.1, 433, () => 1500, 0.6, (t) => expo(t, 0.014) * 0.7), 0], [toc(1100, 0.2), 0.1]), 0.12, 0.74, 0.25);
const porteClasse = (): B => salle(mixe(1.2, [toc(420, 0.7), 0], [cloche(980, 0.3, TOLE, 0.05), 0.03, 0.3], [osc(0.8, (t) => 300 + 190 * lisse(t / 0.8) + 14 * Math.sin(TAU * 6 * t), (t) => cl(0.8, t) ** 1.1 * 0.34 * (0.55 + 0.45 * Math.sin(TAU * 24 * t)), riche), 0.1]), 0.24, 0.8, 0.5);
const pasBois = (g: number, f: number): B => salle(mixe(0.3, [toc(f, 0.7), 0], [coup(92, 0.04, 0.7), 0], [bruit(0.1, g, () => 1200, (t) => expo(t, 0.02) * 0.4), 0]), 0.14, 0.74, 0.25);
const anse = (): B => fondu(mixe(0.6, [cloche(1880, 0.5, TOLE, 0.09), 0, 0.5], [cloche(1430, 0.4, TOLE, 0.06), 0.13, 0.35]), 0.001, 0.15);
const seau = (): B => salle(mixe(1.2, [cloche(310, 1.0, TOLE, 0.2, { frappe: 0.5 }), 0, 0.9], [coup(86, 0.09, 1), 0], [bande(0.6, 441, (t) => 900 + 500 * Math.sin(TAU * 5 * t), 0.9, (t) => cl(0.6, t) * 0.4), 0.05], [anse(), 0.16, 0.5]), 0.16, 0.78, 0.4);
const eponge = (): B => { const b = mixe(0.7, [bruit(0.3, 443, (t) => 2300 * expo(t, 0.08) + 300, (t) => att(t, 0.002) * expo(t, 0.06)), 0], [coup(110, 0.05, 0.8), 0]), r = rng(445); for (let i = 0; i < 12; i++) { const f = 500 + 900 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 9 * t), (t) => cl(0.05, t) * 0.35), 0.05 + 0.4 * r()); } return fondu(b, 0.0005, 0.15); };
const gouttes = (): B => { const b = buf(1.0), r = rng(451); for (let i = 0; i < 9; i++) { const f = 700 + 900 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 10 * t), (t) => cl(0.07, t) ** 0.7 * (0.4 + 0.5 * r())), 0.85 * r()); } return salle(b, 0.12, 0.76, 0.3); };
const tape = (): B => fondu(mixe(0.3, [coup(124, 0.045, 1), 0], [bande(0.09, 453, () => 900, 0.7, (t) => att(t, 0.001) * expo(t, 0.018) * 0.7), 0]), 0.0005, 0.08);
const tissu = (): B => fondu(bande(0.5, 455, (t) => 900 + 900 * cl(0.5, t), 0.7, (t) => cl(0.5, t) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 43))), 0.02, 0.15);
// ------------------------------------------------------------------ Terrain, tunnel, coupes
const plot = (): B => fondu(mixe(0.4, [osc(0.2, (t) => 250 * (1 + 0.5 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.035)), 0], [bande(0.12, 461, () => 1500, 0.8, (t) => expo(t, 0.02) * 0.5), 0], [osc(0.1, () => 330, (t) => expo(t, 0.02) * 0.4), 0.11]), 0.0005, 0.08);
const filetBallons = (): B => { const b = buf(1.3); for (let i = 0; i < 6; i++) ajouter(b, ballon(150 + 22 * (i % 3), 0.2), 0.08 + i * 0.19 + 0.03 * (i % 2), 0.5); ajouter(b, grince(), 0.1, 0.45); ajouter(b, grince(), 0.68, 0.4); return fondu(b, 0.01, 0.2); };
const pasBoue = (): B => fondu(mixe(0.4, [bruit(0.26, 471, (t) => 1300 * expo(t, 0.07) + 220, (t) => att(t, 0.006) * expo(t, 0.06)), 0], [osc(0.14, (t) => 180 + 520 * (t / 0.14), (t) => cl(0.14, t) * 0.4), 0.1]), 0.001, 0.1);
const parapluie = (): B => { const b = buf(1.1), r = rng(475); for (let i = 0; i < 42; i++) ajouter(b, osc(0.04, () => 260 + 420 * r(), (t) => att(t, 0.0006) * expo(t, 0.008) * (0.3 + 0.6 * r())), 1.0 * r()); return fondu(b, 0.02, 0.2); };
const frappeMains = (): B => { const b = buf(1.8), r = rng(481); for (let k = 0; k < 7; k++) { const p = 0.26 + 0.05 * r(); for (let i = 0; i < 6; i++) ajouter(b, bande(0.05, 482 + k * 9 + i, () => 1100 + 900 * r(), 1, (t) => att(t, 0.0008) * expo(t, 0.008) * 0.6), 0.05 * k + i * p); } return fondu(b, 0.005, 0.3); };
/** Le tunnel : grondement qui s'ouvre, la foule qui grossit au bout. */
const tunnel = (): B => fondu(mixe(2.6, [osc(2.4, (t) => 46 + 20 * (t / 2.4), (t) => lisse(t / 1) * (1 - lisse((t - 1.9) / 0.5)) * 0.7, riche), 0], [bande(2.5, 491, (t) => 260 + 900 * (t / 2.5) ** 2, 0.5, (t) => lisse(t / 2) * (1 - lisse((t - 2.1) / 0.4)) * 0.9), 0]), 0.1, 0.4);
const pasTunnel = (): B => salle(mixe(0.3, [toc(210, 0.8), 0], [coup(80, 0.05, 0.9), 0], [toc(1300, 0.16), 0.01]), 0.55, 0.88, 1.0);
const lumiere = (): B => salle(mixe(1.8, [bande(1.5, 495, (t) => 900 + 3600 * (t / 1.5), 0.6, (t) => lisse(t / 0.9) * (1 - lisse((t - 1) / 0.5)) * 0.4), 0], ...[523.25, 659.26, 783.99, 1046.5].map((f, i): [B, number] => [osc(1.6, () => f, (t) => lisse((t - i * 0.08) / 0.5) * expo(Math.max(0, t - 0.6), 0.4) * 0.14), 0])), 0.4, 0.88, 0.9);
/** Une coupe qui tombe du ciel : sifflement d'argent qui descend. */
const chute = (): B => fondu(mixe(0.9, [osc(0.86, (t) => 2300 - 1500 * (t / 0.86) ** 1.3 + 30 * Math.sin(TAU * 11 * t), (t) => lisse(t / 0.5) * (1 - lisse((t - 0.8) / 0.06)) * 0.4, (p) => Math.sin(p) + 0.25 * Math.sin(2.01 * p)), 0], [bande(0.86, 501, (t) => 3600 - 2300 * (t / 0.86), 0.9, (t) => lisse(t / 0.7) * 0.5), 0]), 0.02, 0.04);
/** Attrapée : corps, mains, argent qui sonne ; chaque coupe un ton plus haut. */
const prise = (f: number): B => salle(mixe(1.7, [coup(84, 0.09, 0.9), 0], [toc(240, 0.45), 0], [cloche(f, 1.6, ARGENT, 0.34, { frappe: 0.35, battement: 3 }), 0, 0.8], [cloche(f * 1.5, 1.0, ARGENT, 0.16), 0.045, 0.32], [bande(0.12, Math.round(f), () => 3800, 0.8, (t) => expo(t, 0.014) * 0.4), 0]), 0.2, 0.82, 0.5);
const tinte = (): B => fondu(mixe(1.0, [cloche(1244, 0.9, ARGENT, 0.16), 0, 0.7], [cloche(1480, 0.7, ARGENT, 0.12), 0.08, 0.5], [cloche(988, 0.7, ARGENT, 0.12), 0.19, 0.4]), 0.0005, 0.2);
const amorti = (): B => fondu(mixe(0.5, [osc(0.3, (t) => 116 + 60 * expo(t, 0.012), (t) => att(t, 0.003) * expo(t, 0.05)), 0], [bande(0.2, 505, () => 800, 0.6, (t) => cl(0.2, t) * 0.4), 0.02], [coup(70, 0.05, 0.5), 0.26]), 0.0005, 0.12);
const semelle = (): B => fondu(mixe(0.4, [coup(92, 0.05, 0.8), 0], [bande(0.16, 507, () => 1100, 0.7, (t) => cl(0.16, t) * 0.6), 0]), 0.001, 0.1);
// ------------------------------------------------------------------ Presse, rue
const flash = (g: number): B => fondu(mixe(0.7, [toc(2100, 0.5), 0], [bande(0.07, g, () => 4200, 0.7, (t) => expo(t, 0.01) * 0.8), 0.012], [osc(0.55, (t) => 2600 + 3600 * (t / 0.55), (t) => cl(0.55, t) * 0.05), 0.08], [toc(1500, 0.35), 0.09]), 0.0005, 0.15);
const micro = (): B => salle(mixe(0.7, [coup(150, 0.05, 0.8), 0], [coup(140, 0.05, 0.6), 0.16], [osc(0.4, (t) => 1650 + 40 * Math.sin(TAU * 4 * t), (t) => cl(0.4, t) ** 2 * 0.1), 0.24]), 0.3, 0.84, 0.6);
const journaux = (): B => salle(mixe(1.0, [coup(50, 0.17, 1), 0], [coup(94, 0.07, 0.8), 0], [bruit(0.4, 521, (t) => 2600 * expo(t, 0.07) + 250, (t) => att(t, 0.001) * expo(t, 0.08)), 0], [grains(30, 0.5, 523, 1500, 4500, 0.04), 0.05, 0.4]), 0.14, 0.76, 0.35);
const feuilles = (): B => fondu(mixe(1.2, [papier(531), 0, 0.8], [papier(537), 0.25, 0.6], [bande(0.9, 533, (t) => 1500 + 900 * Math.sin(TAU * 3 * t), 0.6, (t) => cl(0.9, t) * 0.4), 0.1]), 0.01, 0.3);
const maillot = (): B => fondu(mixe(0.7, [bande(0.2, 541, (t) => 700 + 1900 * (t / 0.2), 0.7, (t) => cl(0.2, t)), 0], [bande(0.1, 543, () => 1700, 0.6, (t) => expo(t, 0.018) * 0.9), 0.2], [tissu(), 0.24, 0.5]), 0.004, 0.15);
// ------------------------------------------------------------------ L'aube
const assoit = (): B => fondu(mixe(0.8, [coup(74, 0.08, 0.8), 0], [bruit(0.3, 551, (t) => 700 * expo(t, 0.1) + 150, (t) => att(t, 0.01) * expo(t, 0.08) * 0.8), 0], [grince(), 0.1, 0.4]), 0.002, 0.2);
/** Papier d'aluminium : froissement brillant, petits éclats métalliques. */
const alu = (d: number, g: number): B => { const b = grains(Math.round(70 * d), d, g, 3200, 8800, 0.022, 1.4), r = rng(g + 7); for (let i = 0; i < 16 * d; i++) ajouter(b, cloche(2600 + 2600 * r(), 0.12, TOLE, 0.018), d * r(), 0.16); return fondu(mixe(d + 0.25, [b, 0], [bande(d, g + 3, () => 5200, 0.6, (t) => cl(d, t) * 0.18), 0]), 0.004, 0.12); };
const balance = (): B => fondu(mixe(0.5, [toc(620, 0.35), 0.02], [toc(560, 0.25), 0.27], [bande(0.3, 561, () => 1100, 0.7, (t) => cl(0.3, t) * 0.14), 0.05]), 0.002, 0.1);
/** Un maillot qui devient bleu : perle claire, un degré plus haut à chaque copain. */
const bleu = (f: number): B => salle(mixe(0.9, [cloche(f, 0.8, [[1, 1, 1], [2, 0.35, 0.5], [3.01, 0.16, 0.3]], 0.2), 0, 0.8], [bande(0.12, Math.round(f), (t) => 1500 + 3000 * (t / 0.12), 0.8, (t) => cl(0.12, t) * 0.35), 0]), 0.3, 0.82, 0.5);
const rosee = (): B => salle(mixe(0.8, [osc(0.09, (t) => 1500 * (1 + 4 * t), (t) => cl(0.09, t) * 0.6), 0], [cloche(2637, 0.6, [[1, 1, 1], [2.7, 0.2, 0.3]], 0.12), 0.03, 0.2]), 0.4, 0.86, 0.7);
const tir = (): B => fondu(mixe(0.5, [osc(0.3, (t) => 128 + 130 * expo(t, 0.014), (t) => att(t, 0.001) * expo(t, 0.055)), 0], [bande(0.1, 571, () => 1500, 0.7, (t) => expo(t, 0.014) * 0.7), 0], [bruit(0.2, 573, (t) => 1900 * expo(t, 0.05) + 200, (t) => expo(t, 0.04) * 0.4), 0]), 0.0005, 0.12);
/** Le ballon roule vers nous dans l'herbe : froissement régulier qui grossit puis s'arrête. */
const roule = (): B => fondu(mixe(1.9, [bruit(1.8, 577, (t) => 500 + 900 * (t / 1.8), (t) => (0.25 + 0.75 * lisse(t / 1.3)) * (1 - lisse((t - 1.45) / 0.35)) * (0.72 + 0.28 * Math.sin(TAU * (6.5 - 2.2 * t) * t))), 0], [grains(40, 1.4, 579, 1800, 4400, 0.03), 0.05, 0.3]), 0.03, 0.2);
const herbe = (): B => fondu(mixe(0.7, [bande(0.6, 581, (t) => 2400 + 900 * Math.sin(TAU * 4 * t), 0.7, (t) => cl(0.6, t) ** 1.3 * 0.7), 0]), 0.02, 0.2);
const brille = (): B => salle(mixe(0.9, ...[1568, 2093, 2637].map((f, i): [B, number, number] => [cloche(f, 0.6, [[1, 1, 1], [2.7, 0.24, 0.3]], 0.14), i * 0.055, 0.4 - 0.07 * i])), 0.32, 0.84, 0.6);

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
const fond = (g: number, coupe: number, v = 1): B => vol(periodique(bruit(T8, g, () => coupe, () => 1), (x) => passeBas(x, () => coupe)), v);
const boucleDans = (dst: B, src: B, a: number, g = 1): void => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * g; };
const plus = (a: B, ...L: Array<[B, number]>): B => { for (const [x, g] of L) for (let i = 0; i < a.length; i++) a[i] += (x[i % x.length] ?? 0) * g; return a; };
const bourdon = (b: B, f: number, v: number): B => { for (let i = 0; i < b.length; i++) b[i] += v * Math.sin((TAU * F8(f) * i) / SR) + 0.5 * v * Math.sin((TAU * F8(f * 2) * i) / SR + 1); return b; };
const ambAdieu = (): B => plus(murmure(T8, 601, 1), [fond(603, 1400), 0.35], [vent(T8, 605, 300, 900), 0.2]);
const ambNuit = (): B => plus(murmure(T8, 611, 0.75), [fond(613, 700), 0.5]);
const ambFroid = (): B => plus(vent(T8, 621, 160, 620, 2), [murmure(T8, 623, 0.1), 0.18]);
const ambCouloir = (): B => bourdon(fond(631, 210, 0.7), 50, 0.05);
const ambSalon = (): B => { const b = plus(fond(641, 240, 0.8), [oiseaux(T8, 643, 8), 0.14]); for (let i = 0; i < 8; i++) boucleDans(b, toc(i % 2 ? 720 : 860, 0.14), i); return b; };
const ambClasse = (): B => { const b = plus(fond(651, 420, 0.6), [passeBas(murmure(T8, 653, 0.15), () => 1300), 0.3], [oiseaux(T8, 655, 6), 0.08]), r = rng(657); for (let i = 0; i < 34; i++) boucleDans(b, bande(0.09, 658 + i, () => 3200 + 1500 * r(), 1.1, (t) => cl(0.09, t) * 0.4), T8 * r()); return b; };
const ambTerrain = (): B => plus(vent(T8, 661, 260, 800), [oiseaux(T8, 663, 26), 0.7]);
const ambPluie = (): B => plus(pluie(T8, 671), [fond(673, 500), 0.3]);
const ambTunnel = (): B => bourdon(plus(passeBas(murmure(T8, 681, 0.9), () => 620), [fond(683, 200), 0.6]), 48, 0.05);
const ambPresse = (): B => { const b = plus(passeBas(murmure(T8, 691, 0.35), () => 1900), [fond(693, 380), 0.5]); for (let i = 0; i < 13; i++) boucleDans(b, flash(694 + i), (i * 0.61 + 0.17 * (i % 3)) % T8, 0.22); return b; };
const ambRue = (): B => plus(ville(T8, 701), [oiseaux(T8, 703, 8), 0.3]);
const ambAube = (): B => plus(vent(T8, 711, 200, 560, 2), [oiseaux(T8, 713, 17), 0.62], [oiseaux(T8, 719, 7), 0.4]);
/** Le soleil est là : mêmes oiseaux, plus nombreux, et les copains au loin (ballons, pas dans l'herbe). */
const ambSoleil = (): B => { const b = plus(vent(T8, 721, 220, 620, 2), [oiseaux(T8, 723, 30), 0.7]); for (let i = 0; i < 9; i++) boucleDans(b, salle(ballon(150 + 14 * (i % 3), 0.3), 0.4, 0.84, 0.5), i * 0.86, 0.22); return b; };

export function genererZidaneBanc(dir: string): void {
  const S = (nom: string, b: B, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("clameur", clameur()); S("but", explosion(3.4, 351)); S("oh", oh(), 0.6); S("vague", vague(), 0.65); S("tifo", tifo(), 0.65); S("applaudit", applaudir(2.4, 325, 0.8), 0.6); S("siffle", sifflet(0.7), 0.5); S("course", course(337)); S("course-2", course(339), 0.6);
  S("ballon", ballon(152, 0.6)); S("ballon-2", ballon(178, 0.5), 0.6); S("frappe", frappe()); S("louche", louche(), 0.6); S("tete", tete()); S("barre", barre()); S("filet", filet()); S("plonge", plonge()); S("confettis", confettis(56, 375), 0.6); S("confettis-2", confettis(40, 471), 0.55);
  S("carton", carton()); S("papiers", papiers(), 0.5); S("chaussette", chaussette(389), 0.6); S("chaussette-2", chaussette(391), 0.55); S("porte-ferme", porteFerme()); S("lampe", lampe(), 0.5); S("porte-ouvre", porteOuvre()); S("chaussures", chaussures()); S("lacets", lacets(), 0.5); S("souffle", souffle(0.8, 403), 0.45); S("souffle-2", souffle(1.5, 407), 0.4); S("coeur", coeur(), 0.65);
  S("zappe", zappe(), 0.5); S("coussin", coussin()); S("claque", claque()); S("pantoufle", pantoufle(), 0.6); S("enveloppe", glissePapier(421, 1), 0.6); S("enveloppe-2", glissePapier(427, -1), 0.6); S("pose-papier", posePapier(), 0.6); S("grince", grince(), 0.5);
  S("cogne", cogne()); S("crayon", crayon(), 0.55); S("leve", leve(), 0.6); S("tampon", tampon()); S("page", papier(439), 0.55); S("porte-classe", porteClasse()); S("pas-bois", pasBois(435, 250)); S("pas-bois-2", pasBois(437, 285), 0.65); S("anse", anse(), 0.5); S("seau", seau()); S("eponge", eponge()); S("gouttes", gouttes(), 0.5); S("tape", tape()); S("tissu", tissu(), 0.5);
  S("plot", plot()); S("filet-ballons", filetBallons(), 0.6); S("pas-boue", pasBoue(), 0.6); S("parapluie", parapluie(), 0.5); S("frappe-mains", frappeMains(), 0.5); S("tunnel", tunnel(), 0.65); S("pas-tunnel", pasTunnel()); S("lumiere", lumiere(), 0.55); S("chute", chute(), 0.6); S("prise-1", prise(698.46), 0.75); S("prise-2", prise(783.99), 0.75); S("prise-3", prise(880), 0.78); S("tinte", tinte(), 0.5); S("amorti", amorti()); S("semelle", semelle(), 0.65);
  S("flash", flash(511), 0.6); S("flash-2", flash(517), 0.55); S("micro", micro(), 0.6); S("journaux", journaux(), 0.78); S("feuilles", feuilles(), 0.5); S("maillot", maillot(), 0.65);
  S("assoit", assoit()); S("alu", alu(0.8, 553), 0.5); S("alu-2", alu(0.4, 557), 0.45); S("balance", balance(), 0.5); [523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66].forEach((f, i) => S(`bleu-${i + 1}`, bleu(f), 0.55)); S("rosee", rosee(), 0.4); S("tir", tir()); S("roule", roule(), 0.65); S("herbe", herbe(), 0.45); S("brille", brille(), 0.45); S("vent", fondu(vent(3, 583, 180, 620, 2), 0.4, 0.8), 0.5); S("elan", whoosh(0.5, 585), 0.55);
  S("amb-adieu", ambAdieu(), 0.5); S("amb-nuit", ambNuit(), 0.5); S("amb-froid", ambFroid(), 0.5); S("amb-couloir", ambCouloir(), 0.5); S("amb-salon", ambSalon(), 0.5); S("amb-classe", ambClasse(), 0.5); S("amb-terrain", ambTerrain(), 0.5); S("amb-pluie", ambPluie(), 0.5); S("amb-tunnel", ambTunnel(), 0.5); S("amb-presse", ambPresse(), 0.5); S("amb-rue", ambRue(), 0.5); S("amb-aube", ambAube(), 0.45); S("amb-soleil", ambSoleil(), 0.45);
}

