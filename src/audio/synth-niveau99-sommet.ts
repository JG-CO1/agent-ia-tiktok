/**
 * Bruitages du lieu « sommet » (Niveau 99, la chambre en haut de la tour) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Pas : pas-1, pas-2 (Nino, parquet), lourd-1, lourd-2 (le 99, Bako), petits (la rue qui entre).   La chambre : porte, porte-grande, sommier, plancher, papier, rideau.
 *   Le 99 : leve, penche, genou, manteau, tremble, serre, etiquette, souffle.   Les poings : serre-poing, toc, toc-petit, arme, arret, retombe.
 *   La bille : fuite, ouvre, respire, projette, donne, recoit, rend, plonge.   Les chiffres : roule-haut, roule-bas, cran-90, cran-60, cran-30, cran-10, zero, couleur, lucioles.   Le nom : craie, main.
 *   La petite chambre : berceau, grelots, drap.   Boucles (8 s, sans raccord) : amb-chambre, amb-palier, amb-monde, amb-soir, amb-aube.
 * Générés dans video/public/sfx/niveau99-sommet/ (crête ≈ −3 dBFS au plus) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, cloche, vent, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]];
const sourd = (f: number, d: number, chute = 0.5) => osc(d, (t) => f * (1 + chute * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, d * 0.28));
const air = (g: number, D: number, bas: number, haut: number, p = 1.6) => bande(D, g, (t) => bas + (haut - bas) * cl(D, t), 0.6, (t) => cl(D, t) ** p);
/** Une note de verre tenue, ronde, sans attaque. */
const nappe = (f: number, D: number, v: number, monte = 0.4) => osc(D, (t) => f * (1 + 0.0018 * Math.sin(TAU * 4.4 * t)), (t) => lisse(t / monte) * (1 - lisse((t - D * 0.45) / (D * 0.55))) * v);
/** Le bois qui travaille : un grincement qui glisse de `f0` à `f1`. */
const grince = (g: number, D: number, f0: number, f1: number, r = 26) => { const b = osc(D, (t) => f0 + (f1 - f0) * lisse(t / D) + 14 * Math.sin(TAU * 7 * t), (t) => cl(D, t) ** 1.2 * (0.45 + 0.55 * Math.max(0, Math.sin(TAU * r * t * (0.7 + 0.5 * (t / D))))), (p) => Math.sin(p) + 0.45 * Math.sin(2.02 * p) + 0.2 * Math.sin(3.05 * p)); ajouter(b, bande(D, g, () => (f0 + f1) * 1.6, 1.6, (t) => cl(D, t) ** 1.4 * 0.35), 0); return b; };

// ------------------------------------------------------------------ Les pas, sur un vieux parquet
const pas = (g: number, f: number) => { const b = buf(0.24); ajouter(b, cloche(f, 0.16, BOIS, 0.022, { frappe: 0.5 }), 0, 0.7); ajouter(b, sourd(f * 0.8, 0.1, 0.3), 0, 0.6); ajouter(b, bruit(0.08, g, (t) => 2200 * expo(t, 0.03) + 500, (t) => att(t, 0.001) * expo(t, 0.014)), 0, 0.6); return salle(b, 0.2, 0.78, 0.3); };
const lourd = (g: number, f: number) => { const b = buf(0.8); ajouter(b, sourd(f, 0.5, 0.7), 0, 1.1); ajouter(b, cloche(f * 2.1, 0.3, BOIS, 0.05, { frappe: 0.4 }), 0.004, 0.6); ajouter(b, bruit(0.14, g, (t) => 800 * expo(t, 0.05) + 220, (t) => att(t, 0.003) * expo(t, 0.035)), 0, 0.6); ajouter(b, grince(g + 1, 0.42, 210 + 9 * g, 260 + 6 * g, 21), 0.16, 0.1); return salle(b, 0.3, 0.84, 0.6); };
/** La rue entière qui entre : des dizaines de pas, légers, qui ralentissent. */
const petits = (g: number, D: number, n: number) => { const b = buf(D), r = rng(g); for (let i = 0; i < n; i++) { const u = i / n; ajouter(b, pas(g + 3 * i, 120 + 90 * r()), (D - 0.6) * u + 0.09 * r(), (0.35 + 0.5 * r()) * (0.4 + 0.6 * cl(1, 0.15 + 0.7 * u))); } return fondu(b, 0.05, 0.35); };

// ------------------------------------------------------------------ La chambre
const porte = () => { const D = 2.3, b = buf(D); ajouter(b, cloche(170, 0.3, BOIS, 0.05, { frappe: 0.6 }), 0.02, 0.6); ajouter(b, sourd(84, 0.3), 0.02, 0.7); ajouter(b, grince(11, 1.5, 190, 330, 17), 0.2, 0.42); ajouter(b, grince(13, 0.7, 340, 250, 23), 1.35, 0.26); ajouter(b, air(15, 1.9, 220, 620), 0.3, 0.5); return salle(b, 0.45, 0.88, 0.9); };
const porteGrande = () => { const D = 2.0, b = buf(D); ajouter(b, sourd(66, 0.5, 0.8), 0.0, 0.9); ajouter(b, grince(17, 0.8, 230, 420, 21), 0.08, 0.34); ajouter(b, air(19, 1.2, 300, 1100, 1.1), 0.05, 0.7); ajouter(b, sourd(72, 0.5, 0.6), 0.98, 1); ajouter(b, cloche(150, 0.4, BOIS, 0.06, { frappe: 0.6 }), 0.98, 0.7); return salle(b, 0.45, 0.88, 0.9); };
const sommier = () => { const D = 1.4, b = buf(D); ajouter(b, grince(21, 0.6, 420, 560, 19), 0, 0.36); for (let i = 0; i < 4; i++) ajouter(b, cloche(620 + 90 * i, 0.3, [[1, 1, 1], [1.51, 0.5, 0.7], [2.9, 0.3, 0.4]], 0.07, { frappe: 0.1 }), 0.1 + 0.13 * i, 0.26 - 0.04 * i); ajouter(b, grince(23, 0.5, 540, 380, 15), 0.7, 0.2); return salle(b, 0.3, 0.82, 0.5); };
const plancher = (g: number) => { const b = buf(0.9); ajouter(b, grince(g, 0.7, 150, 235, 14), 0, 0.5); return salle(b, 0.34, 0.84, 0.5); };
const papier = (g: number) => { const D = 0.9, b = buf(D), r = rng(g); for (let i = 0; i < 7; i++) ajouter(b, bande(0.12, g + i, () => 2600 + 1800 * r(), 0.8, (t) => cl(0.12, t) ** 2), 0.1 * i + 0.04 * r(), 0.3 + 0.3 * r()); return fondu(b, 0.03, 0.2); };
const rideau = () => { const D = 2.2, b = buf(D); ajouter(b, bande(D, 31, (t) => 380 + 520 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.2 * (0.75 + 0.25 * Math.sin(TAU * 3.2 * t))), 0); return fondu(b, 0.1, 0.4); };

// ------------------------------------------------------------------ Le grand
const tissu = (g: number, D: number, f0 = 460, f1 = 1300) => { const b = buf(D); ajouter(b, bande(D, g, (t) => f0 + (f1 - f0) * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.12); };
/** Il se lève, il se lève encore : le manteau qui se déplie, le bois qui se plaint. */
const leve = () => { const D = 1.7, b = buf(D); ajouter(b, tissu(41, 1.5, 240, 760), 0, 0.9); ajouter(b, osc(D, (t) => 46 + 16 * (t / D), (t) => cl(D, t) ** 1.2 * 0.8), 0); ajouter(b, grince(43, 0.7, 170, 260, 13), 0.3, 0.26); return salle(b, 0.34, 0.86, 0.7); };
const penche = () => { const D = 1.3, b = buf(D); ajouter(b, tissu(45, 1.2, 280, 820), 0, 0.9); ajouter(b, plancher(47), 0.35, 0.5); return salle(b, 0.24, 0.8, 0.4); };
const genou = () => { const b = buf(1.1); ajouter(b, tissu(49, 0.6, 300, 900), 0, 0.5); ajouter(b, sourd(70, 0.45, 0.7), 0.5, 1.1); ajouter(b, cloche(150, 0.3, BOIS, 0.05, { frappe: 0.5 }), 0.5, 0.6); return salle(b, 0.32, 0.84, 0.6); };
const tremble = () => { const D = 1.6, b = buf(D); ajouter(b, bande(D, 51, () => 1150, 0.7, (t) => cl(D, t) ** 0.8 * Math.max(0, Math.sin(TAU * 6.2 * t)) ** 2), 0, 0.8); return fondu(b, 0.05, 0.3); };
/** Il serre la laine : des fils qui se tendent. */
const serre = () => { const D = 1.2, b = buf(D); for (let i = 0; i < 6; i++) ajouter(b, bande(0.3, 53 + i, (t) => 900 + 700 * (t / 0.3) + 60 * i, 1.3, (t) => cl(0.3, t) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 29 * t))), 0.13 * i, 0.55 - 0.04 * i); return fondu(b, 0.02, 0.2); };
const etiquette = () => { const b = buf(0.6); ajouter(b, bande(0.14, 61, (t) => 1500 + 6000 * t, 0.9, (t) => cl(0.14, t) ** 1.4), 0, 0.6); ajouter(b, bande(0.1, 62, (t) => 2700 - 6000 * t, 0.9, (t) => cl(0.1, t) ** 1.6), 0.15, 0.4); ajouter(b, cloche(1174.7, 0.4, VERRE, 0.16, { frappe: 0.02 }), 0.13, 0.22); return salle(b, 0.3, 0.84, 0.5); };
/** Un souffle qui se brise : de l'air, rien d'autre. */
const souffle = (g: number, D: number, saccade: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 700 + 500 * cl(D, t), 0.7, (t) => cl(D, t) ** 1.2 * (saccade ? 0.35 + 0.65 * Math.max(0, Math.sin(TAU * saccade * t)) ** 1.5 : 1)), 0); return fondu(b, 0.04, 0.25); };
/** Une très grande main, posée très doucement. */
const main = () => { const b = buf(0.8); ajouter(b, sourd(92, 0.35, 0.2), 0.05, 0.8); ajouter(b, bande(0.3, 67, () => 620, 0.6, (t) => att(t, 0.02) * expo(t, 0.07)), 0.04, 0.6); ajouter(b, tissu(69, 0.5), 0.12, 0.3); return salle(b, 0.22, 0.8, 0.4); };

// ------------------------------------------------------------------ Les poings
const serrePoing = () => { const b = buf(0.6); for (let i = 0; i < 5; i++) ajouter(b, bande(0.14, 71 + i, (t) => 760 + 1700 * t, 1.6, (t) => cl(0.14, t) ** 1.2), 0.07 * i, 0.6); return fondu(b, 0.01, 0.12); };
/** « Toc » : deux poings. Le bruit le plus simple du film : une petite bosse ronde, et la chambre autour. */
const toc = (f: number, v: number, q: number) => { const b = buf(0.5); ajouter(b, cloche(f, 0.22, BOIS, 0.035, { frappe: 0.35 }), 0, 0.9); ajouter(b, sourd(f * 0.55, 0.2, 0.3), 0, 0.9 * v); ajouter(b, bruit(0.05, 79, (t) => 1500 * expo(t, 0.02) + 400, (t) => att(t, 0.001) * expo(t, 0.01)), 0, 0.4); return salle(b, 0.42 * q, 0.88, 1.0 * q); };
/** Quatre-vingt-dix-sept niveaux qui montent dans un bras. */
const arme = () => { const D = 3.4, b = buf(D); ajouter(b, osc(D, (t) => 40 + 46 * (t / D) ** 1.6, (t) => lisse(t / 0.8) * (0.4 + 0.6 * (t / D)) * (1 - lisse((t - D + 0.08) / 0.08)) * (0.82 + 0.18 * Math.sin(TAU * (9 + 5 * t) * t))), 0, 1.1); ajouter(b, bande(D, 81, (t) => 260 + 1500 * (t / D) ** 2, 0.6, (t) => lisse(t / 1.2) * (t / D) * (1 - lisse((t - D + 0.08) / 0.08))), 0, 0.7); const r = rng(83); for (let i = 0; i < 26; i++) ajouter(b, cloche(300 + 700 * r(), 0.1, BOIS, 0.012, { frappe: 0.5 }), 0.5 + 2.7 * r() ** 0.7, 0.14 * r()); return fondu(b, 0.05, 0.02); };
/** Le poing part, et s'arrête : l'air seul finit le geste. */
const arret = () => { const b = buf(1.6); ajouter(b, bande(0.22, 85, (t) => 700 + 6000 * t, 0.6, (t) => cl(0.22, t) ** 1.2), 0, 0.9); ajouter(b, sourd(50, 0.7, 1), 0.14, 0.9); ajouter(b, bande(1.2, 87, (t) => 1700 * expo(t, 0.3) + 240, 0.6, (t) => lisse(t / 0.03) * expo(t, 0.3)), 0.15, 0.8); return salle(b, 0.4, 0.88, 0.9); };
const retombe = () => { const D = 1.6, b = buf(D); ajouter(b, osc(D, (t) => 84 * expo(t, 0.9) + 26, (t) => lisse(t / 0.1) * (1 - t / D) ** 1.5 * 0.9), 0); ajouter(b, bande(D, 89, (t) => 900 * expo(t, 0.6) + 200, 0.6, (t) => lisse(t / 0.15) * (1 - t / D) ** 1.5), 0, 0.6); return fondu(b, 0.03, 0.3); };

// ------------------------------------------------------------------ La bille dorée : une quinte chaude (ré, la, ré, fa dièse)
const DO = [293.7, 440, 587.3, 740];
const fuite = () => { const D = 2.6, b = buf(D); ajouter(b, nappe(DO[1], D, 0.3, 0.9), 0); ajouter(b, nappe(DO[2], D - 0.3, 0.16, 0.8), 0.3); return salle(b, 0.4, 0.9, 0.8); };
const ouvre = () => { const D = 3.4, b = buf(D); DO.forEach((f, i) => { ajouter(b, cloche(f * 2, 1.6, VERRE, 0.42, { frappe: 0.02 }), 0.16 * i, 0.34 - 0.05 * i); ajouter(b, nappe(f, D - 0.2 * i, 0.32 - 0.05 * i, 0.6), 0.2 * i); }); ajouter(b, air(91, 1.6, 700, 2600), 0, 0.2); return salle(b, 0.5, 0.9, 0.9); };
/** Elle brille comme si elle respirait : une vague toutes les deux secondes. */
const respireB = () => { const D = 6, b = buf(D); [146.8, 293.7, 440, 587.3].forEach((f, i) => ajouter(b, osc(D, (t) => f * (1 + 0.0015 * Math.sin(TAU * 4.1 * t + i)), (t) => (0.35 + 0.65 * (0.5 - 0.5 * Math.cos(PI * t)) ** 1.3) * lisse(t / 0.5) * (1 - lisse((t - D + 1.2) / 1.2)) * (0.34 - 0.07 * i)), 0)); return salle(b, 0.4, 0.9, 0.8); };
const projette = () => { const D = 3.6, b = buf(D); for (const [f, a, v] of [[73.4, 0, 0.8], [110, 0.2, 0.5], [146.8, 0.5, 0.36], [220, 0.9, 0.2], [293.7, 1.2, 0.12]]) ajouter(b, nappe(f, D - a, v, 0.6), a); ajouter(b, bande(D, 93, (t) => 200 + 700 * lisse(t / 1.4), 0.6, (t) => lisse(t / 1.0) * (1 - lisse((t - 1.6) / 1.8))), 0, 0.4); return salle(b, 0.45, 0.9, 0.9); };
/** Une bille bleue qui passe d'une main à l'autre. */
const donne = () => { const D = 1.7, b = buf(D); [[659.3, 0], [784, 0.28], [987.8, 0.62]].forEach(([f, a], i) => ajouter(b, cloche(f, 0.9, VERRE, 0.26, { frappe: 0.04 }), a, 0.5 - 0.07 * i)); ajouter(b, bande(1.4, 95, (t) => 900 + 1500 * cl(1.4, t), 0.7, (t) => cl(1.4, t) ** 1.3), 0.1, 0.3); return salle(b, 0.42, 0.88, 0.7); };
const recoit = () => { const b = buf(1.2); ajouter(b, sourd(110, 0.3, 0.2), 0, 0.6); [493.9, 740, 1174.7].forEach((f, i) => ajouter(b, cloche(f, 0.9, VERRE, 0.24, { frappe: 0.05 }), 0.02 * i, 0.4 - 0.08 * i)); ajouter(b, bande(0.6, 97, (t) => 2600 - 3000 * t, 0.6, (t) => expo(t, 0.14)), 0, 0.2); return salle(b, 0.42, 0.88, 0.7); };
const rend = () => { const D = 2.2, b = buf(D); [587.3, 440, 740].forEach((f, i) => { ajouter(b, cloche(f * 2, 1.3, VERRE, 0.36, { frappe: 0.02 }), 0.24 * i, 0.3); ajouter(b, nappe(f, D - 0.24 * i, 0.22, 0.4), 0.24 * i); }); return salle(b, 0.45, 0.9, 0.8); };
/** On entre dans la bille : l'air se referme, tout devient rond. */
const plonge = () => { const D = 1.5, b = buf(D); ajouter(b, bande(D, 99, (t) => 300 + 2400 * (t / D) ** 2.2, 0.7, (t) => (t / D) ** 1.6 * (1 - lisse((t - D + 0.12) / 0.12))), 0, 0.8); ajouter(b, osc(D, (t) => 110 + 183 * (t / D) ** 2, (t) => (t / D) ** 1.5 * (1 - lisse((t - D + 0.12) / 0.12)) * 0.6), 0); return salle(b, 0.4, 0.9, 1.0); };

// ------------------------------------------------------------------ Les chiffres
const roule = (g: number, D: number, n: number, haut: boolean) => { const b = buf(D); for (let i = 0; i < n; i++) { const u = i / (n - 1); ajouter(b, cloche((haut ? 520 + 260 * u : 700 - 300 * u) * (1 + 0.01 * (i % 2)), 0.07, BOIS, 0.012, { frappe: 0.6 }), (D - 0.12) * u ** 0.9, 0.5 + 0.3 * u); } ajouter(b, cloche(haut ? 880 : 440, 0.5, VERRE, 0.12, { frappe: 0.1 }), D - 0.1, 0.5); void g; return salle(b, 0.25, 0.82, 0.45); };
/** Un cran : la chambre perd un étage de plomb, une note monte. */
const cran = (f: number, bas: number) => { const D = 1.8, b = buf(D); ajouter(b, sourd(bas, 0.6, 0.5), 0, 0.9); [1, 1.5, 2].forEach((q, i) => { ajouter(b, cloche(f * q, 1.2, VERRE, 0.34, { frappe: 0.06 }), 0.03 * i, 0.44 - 0.1 * i); }); ajouter(b, nappe(f / 2, D, 0.24, 0.2), 0); ajouter(b, bande(0.9, 101 + bas, (t) => 500 + 2200 * t, 0.6, (t) => cl(0.9, t) ** 1.4), 0, 0.3); return salle(b, 0.42, 0.89, 0.8); };
/** Zéro : le manteau n'a plus personne à porter ; il se pose. */
const zero = () => { const D = 2.4, b = buf(D); ajouter(b, tissu(111, 1.1, 240, 640), 0, 0.8); ajouter(b, sourd(78, 0.4, 0.3), 0.55, 0.7); ajouter(b, nappe(220, 2.2, 0.22, 0.5), 0.2); ajouter(b, nappe(330, 1.9, 0.12, 0.6), 0.45); return salle(b, 0.42, 0.9, 0.9); };
/** Des dizaines de billes, comme des lucioles. */
const lucioles = () => { const D = 6.5, b = buf(D), r = rng(121), N = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5, 1480]; for (let i = 0; i < 64; i++) { const u = r(); ajouter(b, cloche(N[Math.floor(r() * 8)] * (r() < 0.3 ? 2 : 1), 0.6, VERRE, 0.12, { frappe: 0.03 }), (D - 0.8) * u, (0.1 + 0.22 * r()) * (0.35 + 0.65 * lisse(u * 1.6))); } ajouter(b, bande(D, 123, (t) => 1200 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.1), 0, 0.22); return salle(b, 0.5, 0.9, 0.9); };
const couleur = (h: number) => { const D = 2.2, b = buf(D); [440, 587.3, 740, 880].forEach((f, i) => ajouter(b, nappe(f * h, D - 0.2 * i, 0.26 - 0.04 * i, 0.5), 0.2 * i)); ajouter(b, bande(D, 125, (t) => 600 + 2000 * lisse(t / D), 0.6, (t) => cl(D, t) ** 1.6), 0, 0.22); return salle(b, 0.4, 0.89, 0.8); };
/** La craie qui écrit trois lettres. */
const craie = () => { const D = 1.5, b = buf(D); for (const [a, d] of [[0, 0.2], [0.24, 0.14], [0.5, 0.36], [0.98, 0.34]] as const) ajouter(b, bande(d, 131 + a * 100, (t) => 3100 + 700 * Math.sin(TAU * 3 * t), 1.4, (t) => cl(d, t) ** 0.8 * (0.6 + 0.4 * Math.sin(TAU * 47 * t))), a, 0.7); return salle(b, 0.22, 0.8, 0.4); };

// ------------------------------------------------------------------ La petite chambre du soir
const berceau = () => { const D = 1.8, b = buf(D); ajouter(b, grince(141, 0.7, 300, 380, 12), 0, 0.3); ajouter(b, grince(143, 0.7, 370, 290, 11), 0.85, 0.24); return salle(b, 0.14, 0.7, 0.3); };
const grelots = () => { const D = 3.0, b = buf(D), r = rng(145); for (let i = 0; i < 9; i++) ajouter(b, cloche([1046.5, 1174.7, 1396.9, 1568][Math.floor(4 * r())], 0.7, BOIS, 0.09, { frappe: 0.1 }), 0.3 * i + 0.1 * r(), 0.16 + 0.16 * r()); return salle(b, 0.3, 0.86, 0.6); };

// ------------------------------------------------------------------ Boucles
const T8 = 8, F8 = (f: number) => Math.max(1, Math.round(f * T8)) / T8;
/** Une chambre immense sous le ciel : le vent passe par le toit, un papier punaisé frémit. */
const ambChambre = () => { const b = vent(T8, 201, 330), h = vent(T8, 203, 900), r = rng(205); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.8 + h[i] * 0.22 + 0.03 * Math.sin(TAU * F8(73.4) * t) * (0.6 + 0.4 * Math.sin(TAU * F8(0.125) * t)); } for (let i = 0; i < 3; i++) dans(b, papier(207 + 9 * i), T8 * r(), 0.09); return b; };
const ambPalier = () => { const b = periodique(vent(T8, 211, 240), (x) => passeBas(x, () => 700)); for (let i = 0; i < b.length; i++) b[i] += 0.035 * Math.sin(TAU * F8(61) * (i / SR)); return b; };
/** Tout le monde est là, personne ne parle : des respirations, des étoffes. */
const ambMonde = () => { const b = vent(T8, 221, 360), r = rng(223); for (let i = 0; i < b.length; i++) b[i] *= 0.6; for (let i = 0; i < 12; i++) dans(b, tissu(225 + i, 0.5 + 0.6 * r()), T8 * r(), 0.07 + 0.08 * r()); for (let i = 0; i < 6; i++) dans(b, souffle(241 + i, 1.1, 0), T8 * r(), 0.08); return b; };
/** Le soir, tout petit : un souffle feutré, une horloge très loin. */
const ambSoir = () => { const b = periodique(vent(T8, 251, 260), (x) => passeBas(x, () => 620)); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.6 + 0.02 * Math.sin(TAU * F8(196) * t) * (0.5 + 0.5 * Math.sin(TAU * F8(0.125) * t)); } for (let i = 0; i < 8; i++) dans(b, cloche(i % 2 ? 1500 : 1250, 0.05, BOIS, 0.006, { frappe: 0.6 }), i, 0.035); return b; };
const ambAube = () => { const b = vent(T8, 261, 420), h = vent(T8, 263, 1300); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.75 + h[i] * 0.3 + 0.022 * Math.sin(TAU * F8(146.8) * t) + 0.014 * Math.sin(TAU * F8(220) * t) * (0.5 + 0.5 * Math.sin(TAU * F8(0.125) * t)); } return b; };

export function genererNiveau99Sommet(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.6) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pas(1, 168), 0.55); S("pas-2", pas(4, 150), 0.55); S("lourd-1", lourd(7, 58), 0.7); S("lourd-2", lourd(9, 52), 0.7); S("petits", petits(31, 4.2, 30), 0.55); S("petits-2", petits(77, 3.2, 26), 0.55);
  S("porte", porte(), 0.65); S("porte-grande", porteGrande(), 0.7); S("sommier", sommier(), 0.5); S("plancher", plancher(25), 0.45); S("plancher-2", plancher(28), 0.45); S("papier", papier(33), 0.35); S("rideau", rideau(), 0.45);
  S("leve", leve(), 0.65); S("penche", penche(), 0.55); S("genou", genou(), 0.65); S("tremble", tremble(), 0.4); S("serre", serre(), 0.5); S("etiquette", etiquette(), 0.5); S("souffle", souffle(63, 1.3, 0), 0.4); S("sanglot", souffle(65, 1.5, 4.2), 0.4); S("main", main(), 0.6); S("tissu", tissu(261, 0.8), 0.45); S("tissu-2", tissu(263, 1.2), 0.45);
  S("serre-poing", serrePoing(), 0.5); S("toc", toc(196, 1, 1), 0.7); S("toc-petit", toc(392, 0.5, 0.6), 0.5); S("arme", arme(), 0.65); S("arret", arret(), 0.7); S("retombe", retombe(), 0.5);
  S("fuite", fuite(), 0.4); S("ouvre", ouvre(), 0.55); S("respire", respireB(), 0.45); S("projette", projette(), 0.55); S("donne", donne(), 0.5); S("recoit", recoit(), 0.55); S("rend", rend(), 0.5); S("plonge", plonge(), 0.55);
  S("roule-haut", roule(1, 0.7, 9, true), 0.45); S("roule-bas", roule(2, 1.1, 11, false), 0.45); S("roule-long", roule(3, 0.95, 22, false), 0.42);
  S("cran-90", cran(293.7, 58), 0.65); S("cran-60", cran(370, 64), 0.65); S("cran-30", cran(440, 72), 0.65); S("cran-10", cran(587.3, 82), 0.65); S("zero", zero(), 0.55); S("lucioles", lucioles(), 0.5); S("couleur", couleur(1), 0.45); S("couleur-2", couleur(1.122), 0.45); S("craie", craie(), 0.4);
  S("berceau", berceau(), 0.4); S("grelots", grelots(), 0.4);
  S("amb-chambre", ambChambre(), 0.5); S("amb-palier", ambPalier(), 0.5); S("amb-monde", ambMonde(), 0.45); S("amb-soir", ambSoir(), 0.4); S("amb-aube", ambAube(), 0.5);
}
