/**
 * Bruitages du lieu « bako » (Niveau 99, premier étage de la tour) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Pas : pas-1, pas-2 (Nino), gros-1, gros-2 (Bako).   La salle : linteau, lanterne, tabouret, pilier, gratte, cailloux, fissure.
 *   Les coups : arme, canon, vol, mur, ralenti, bleu, reprise.   Le souvenir : bille, eclat.
 *   Le sol : tape, glisse, ouvre, dalle, chaine, lache, accroche, doigts, attrape, effort, hisse.   Assis : assis, saut, tremble, grave, recul, tissu.
 *   Boucles (8 s, sans raccord) : amb-pied, amb-halle, amb-lent, amb-vide, amb-soir.
 * Générés dans video/public/sfx/niveau99-bako/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, vent, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const FER: Partiel[] = [[1, 1, 1], [1.51, 0.6, 0.8], [2.33, 0.5, 0.6], [3.97, 0.3, 0.4], [5.6, 0.18, 0.25]];
const VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]];
const PIERRE: Partiel[] = [[1, 1, 1], [1.83, 0.6, 0.6], [3.1, 0.35, 0.35]];

// ------------------------------------------------------------------ Briques : le choc sourd, le caillou, le craquement, l'air
const sourd = (f: number, d: number, chute = 0.5) => osc(d, (t) => f * (1 + chute * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, d * 0.28));
const caillou = (g: number, f: number) => { const b = buf(0.12); ajouter(b, cloche(f, 0.1, PIERRE, 0.014, { frappe: 0.6 }), 0); ajouter(b, bruit(0.05, g, () => 3400, (t) => expo(t, 0.007)), 0, 0.5); return b; };
const craque = (g: number, d = 0.09) => { const b = buf(d); ajouter(b, bruit(d, g, (t) => 5200 * expo(t, 0.03) + 500, (t) => att(t, 0.0006) * expo(t, d * 0.18)), 0); return b; };
const air = (g: number, D: number, bas: number, haut: number, p = 1.6) => bande(D, g, (t) => bas + (haut - bas) * cl(D, t), 0.6, (t) => cl(D, t) ** p);
/** Une pluie de cailloux qui rebondissent, de plus en plus rares. */
function pluie(b: Float32Array, g: number, a: number, D: number, n: number, v: number, f0 = 700, f1 = 2400) { const r = rng(g); for (let i = 0; i < n; i++) { const u = r() ** 1.7; ajouter(b, caillou(g + 7 * i, f0 + (f1 - f0) * r()), a + D * u, v * (1 - 0.7 * u) * (0.4 + 0.6 * r())); } }

// ------------------------------------------------------------------ Les pas
const pas = (g: number, f: number) => { const b = buf(0.26); ajouter(b, sourd(f, 0.1, 0.3), 0, 0.7); ajouter(b, bruit(0.1, g, (t) => 2400 * expo(t, 0.04) + 600, (t) => att(t, 0.001) * expo(t, 0.018)), 0, 0.8); ajouter(b, bruit(0.08, g + 1, () => 3600, (t) => cl(0.08, t) ** 2 * 0.24), 0.08); return salle(b, 0.14, 0.72, 0.25); };
const gros = (g: number, f: number) => { const b = buf(0.5); ajouter(b, sourd(f, 0.42, 0.8), 0, 1); ajouter(b, bruit(0.16, g, (t) => 900 * expo(t, 0.06) + 260, (t) => att(t, 0.002) * expo(t, 0.04)), 0, 0.7); pluie(b, g + 3, 0.04, 0.3, 6, 0.14); return salle(b, 0.22, 0.78, 0.45); };

// ------------------------------------------------------------------ La salle où l'on se cogne
/** Le front dans le linteau : un craquement, le bloc qui se fend, deux gros morceaux qui tombent, la poussière. */
function linteau() { const b = buf(2.2); ajouter(b, craque(11, 0.16), 0, 0.9); ajouter(b, sourd(96, 0.4), 0, 1); for (let i = 0; i < 6; i++) ajouter(b, craque(13 + i, 0.07), 0.05 + 0.05 * i, 0.5 - 0.05 * i); for (const [t0, v] of [[0.82, 1], [0.93, 0.8]]) { ajouter(b, sourd(74, 0.5), t0, v); ajouter(b, bruit(0.2, 21 + t0 * 100, (t) => 1500 * expo(t, 0.06) + 300, (t) => att(t, 0.001) * expo(t, 0.05)), t0, 0.7 * v); } pluie(b, 31, 0.15, 1.5, 34, 0.32); ajouter(b, air(37, 1.3, 500, 1500), 0.7, 0.24); return salle(b, 0.3, 0.84, 0.7); }
/** La lanterne : fer et verre, puis la chaîne qui grince au bout. */
function lanterne() { const b = buf(2.4); ajouter(b, cloche(523, 1.4, FER, 0.2, { frappe: 0.5 }), 0, 0.8); ajouter(b, cloche(1245, 0.9, VERRE, 0.12, { frappe: 0.3 }), 0.008, 0.5); ajouter(b, sourd(130, 0.16), 0, 0.6); for (let i = 0; i < 4; i++) { const a = 0.42 + 0.46 * i; ajouter(b, osc(0.26, (t) => 880 + 260 * cl(0.26, t) - 40 * i, (t) => cl(0.26, t) ** 2, (p) => Math.sin(p) + 0.4 * Math.sin(2.01 * p)), a, 0.12 - 0.022 * i); ajouter(b, cloche(1700 + 130 * i, 0.12, FER, 0.02, { frappe: 0.4 }), a + 0.2, 0.12 - 0.02 * i); } return salle(b, 0.28, 0.82, 0.6); }
function tabouret() { const b = buf(1.5); ajouter(b, cloche(210, 0.3, BOIS, 0.05, { frappe: 0.5 }), 0, 1); ajouter(b, sourd(120, 0.16), 0, 0.6); let a = 0.34, v = 0.6; for (let i = 0; i < 9; i++) { ajouter(b, cloche(190 + 26 * (i % 3), 0.2, BOIS, 0.03, { frappe: 0.4 }), a, v); a += 0.075 + 0.012 * i; v *= 0.8; } ajouter(b, bande(0.9, 43, () => 520, 0.8, (t) => cl(0.9, t) * (0.5 + 0.5 * Math.sin(TAU * (9 - 5 * t) * t))), 0.36, 0.3); return salle(b, 0.22, 0.78, 0.4); }
function pilier() { const b = buf(1.7); ajouter(b, sourd(62, 0.7, 0.9), 0, 1.1); ajouter(b, bruit(0.2, 47, (t) => 1300 * expo(t, 0.05) + 250, (t) => att(t, 0.001) * expo(t, 0.05)), 0, 0.7); pluie(b, 49, 0.1, 1.3, 30, 0.3); ajouter(b, air(51, 1.2, 420, 1200), 0.12, 0.2); return salle(b, 0.32, 0.84, 0.7); }
const gratte = () => { const b = buf(0.9); for (let i = 0; i < 5; i++) ajouter(b, bande(0.12, 53 + i, (t) => 2100 + 900 * (t / 0.12), 0.9, (t) => cl(0.12, t) ** 1.2), 0.15 * i + 0.02 * (i % 2), 0.7 - 0.08 * i); return fondu(b, 0.005, 0.1); };
const cailloux = (g: number) => { const b = buf(1.5); pluie(b, g, 0, 1.3, 16, 0.8, 900, 2900); return salle(b, 0.2, 0.8, 0.5); };
/** Une fissure qui avance toute seule sous les pieds. */
const fissure = (g: number, D: number) => { const b = buf(D), r = rng(g); for (let i = 0; i < 26 * D; i++) ajouter(b, craque(g + 3 * i, 0.04 + 0.05 * r()), D * 0.9 * (i / (26 * D)) + 0.02 * r(), (0.25 + 0.6 * r()) * (0.5 + 0.5 * cl(D, (i / 26)))); ajouter(b, osc(D, (t) => 58 + 8 * Math.sin(t * 9), (t) => cl(D, t) ** 1.5 * 0.4), 0); return salle(b, 0.24, 0.8, 0.4); };

// ------------------------------------------------------------------ Les coups de poing dans l'air
const arme = () => { const b = buf(0.46); ajouter(b, air(61, 0.4, 260, 820, 1.2), 0, 0.7); ajouter(b, bande(0.3, 63, (t) => 900 + 1200 * (t / 0.3), 0.6, (t) => (t / 0.3) ** 2 * (1 - lisse((t - 0.24) / 0.06))), 0.06, 0.5); return fondu(b, 0.02, 0.05); };
/** Le poing s'arrête, l'air part : un coup de canon très mou, puis une bourrasque qui file. */
function canon(g: number, D: number) { const b = buf(D); ajouter(b, sourd(54, 0.8, 1.4), 0, 1.2); ajouter(b, bruit(0.12, g, (t) => 2600 * expo(t, 0.03) + 300, (t) => att(t, 0.001) * expo(t, 0.03)), 0, 0.5); ajouter(b, bande(D - 0.05, g + 1, (t) => 320 + 1700 * expo(Math.abs(t - 0.22), 0.4), 0.55, (t) => lisse(t / 0.1) * expo(Math.max(0, t - 0.2), D * 0.28)), 0.02, 1); ajouter(b, bande(D - 0.2, g + 2, (t) => 1500 + 900 * Math.sin(TAU * 3 * t), 2.2, (t) => lisse(t / 0.15) * expo(Math.max(0, t - 0.25), D * 0.2)), 0.1, 0.35); return salle(b, 0.24, 0.82, 0.6); }
const vol = () => { const D = 0.78, b = buf(D); ajouter(b, bande(D, 71, (t) => 700 + 1900 * cl(D, t), 1.4, (t) => cl(D, t) ** 1.2), 0, 0.9); ajouter(b, osc(D, (t) => 640 + 420 * cl(D, t), (t) => cl(D, t) ** 2 * 0.12), 0); return fondu(b, 0.03, 0.06); };
const mur = () => { const b = buf(1.1); ajouter(b, sourd(88, 0.34), 0, 0.9); ajouter(b, bande(0.22, 73, () => 620, 0.6, (t) => att(t, 0.004) * expo(t, 0.05)), 0, 0.7); pluie(b, 75, 0.05, 0.8, 12, 0.3); ajouter(b, air(77, 0.8, 600, 1500), 0.05, 0.25); return salle(b, 0.26, 0.8, 0.5); };
/** Le temps qui se retient : tout descend vers le grave, et il ne reste qu'un tintement suspendu. */
function ralenti() { const D = 1.8, b = buf(D); ajouter(b, bande(D, 81, (t) => 2200 * expo(t, 0.35) + 180, 0.7, (t) => lisse(t / 0.05) * expo(t, 0.55)), 0, 0.9); ajouter(b, osc(D, (t) => 46 + 190 * expo(t, 0.22), (t) => lisse(t / 0.04) * expo(t, 0.6)), 0, 0.8); return salle(b, 0.45, 0.88, 0.8); }
/** Le frère, en bleu : trois notes de verre posées loin, un souffle clair. */
const bleu = (h: number) => { const D = 2.4, b = buf(D); [[392, 0], [587.3, 0.34], [784, 0.8]].forEach(([f, a], i) => { ajouter(b, cloche(f * h, 1.4, VERRE, 0.4, { frappe: 0.02 }), a, 0.5 - 0.1 * i); ajouter(b, osc(D - a, (t) => (f * h) / 2 + 0.6 * Math.sin(TAU * 4.6 * t), (t) => lisse(t / 0.5) * expo(Math.max(0, t - 0.7), 0.5) * 0.2), a); }); return salle(b, 0.55, 0.9, 0.9); };
const reprise = () => { const D = 0.6, b = buf(D); ajouter(b, bande(D, 91, (t) => 240 + 2300 * (t / D) ** 2, 0.7, (t) => (t / D) ** 1.8 * (1 - lisse((t - D + 0.09) / 0.09))), 0); ajouter(b, osc(D, (t) => 50 + 150 * (t / D) ** 2, (t) => (t / D) ** 2 * (1 - lisse((t - D + 0.08) / 0.08)) * 0.6), 0); return fondu(b, 0.03, 0.03); };

// ------------------------------------------------------------------ Le souvenir qu'il a donné
const bille = () => { const D = 1.3, b = buf(D); [[659.3, 0], [880, 0.16], [1318.5, 0.36]].forEach(([f, a], i) => ajouter(b, cloche(f, 0.9, VERRE, 0.24, { frappe: 0.04 }), a, 0.6 - 0.12 * i)); ajouter(b, air(95, 0.9, 1200, 3200), 0, 0.12); return salle(b, 0.45, 0.88, 0.7); };
const eclat = () => { const b = buf(1.0), r = rng(97); for (let i = 0; i < 16; i++) ajouter(b, cloche(1400 + 2600 * r(), 0.3, VERRE, 0.05, { frappe: 0.1 }), 0.4 * r() ** 2, 0.4 * (0.4 + 0.6 * r())); ajouter(b, bande(0.5, 99, (t) => 3600 - 3000 * t, 0.6, (t) => expo(t, 0.12)), 0, 0.3); return salle(b, 0.4, 0.86, 0.6); };

// ------------------------------------------------------------------ Le sol
/** Le poing dans la dalle : un coup dans la poitrine, la pierre qui éclate, l'écho de la tour. */
function tape() { const b = buf(2.4); ajouter(b, sourd(44, 1.3, 1.8), 0, 1.5); ajouter(b, sourd(92, 0.3), 0, 0.8); ajouter(b, bruit(0.3, 101, (t) => 4200 * expo(t, 0.05) + 260, (t) => att(t, 0.0008) * expo(t, 0.07)), 0, 0.95); for (let i = 0; i < 9; i++) ajouter(b, craque(103 + i, 0.12), 0.04 + 0.055 * i, 0.55 - 0.045 * i); pluie(b, 121, 0.12, 1.7, 46, 0.34); return salle(b, 0.42, 0.87, 0.9); }
const glisse = () => { const D = 0.95, b = buf(D); ajouter(b, bande(D, 131, (t) => 1700 - 900 * (t / D), 0.7, (t) => lisse(t / 0.06) * (1 - lisse((t - 0.45) / 0.5)) * (0.75 + 0.25 * Math.sin(TAU * 31 * t))), 0, 0.9); pluie(b, 133, 0.05, 0.7, 12, 0.24); return fondu(b, 0.008, 0.12); };
/** Le sol s'ouvre : les dalles se décrochent l'une après l'autre, un grondement s'éloigne vers le bas. */
function ouvre() { const D = 3.0, b = buf(D), r = rng(141); ajouter(b, bande(D, 142, (t) => 260 - 40 * t, 0.6, (t) => lisse(t / 0.12) * expo(Math.max(0, t - 0.5), 0.8)), 0, 1.3); ajouter(b, osc(D, (t) => 52 - 7 * t + 2 * Math.sin(t * 17), (t) => lisse(t / 0.08) * expo(Math.max(0, t - 0.6), 0.6)), 0, 0.9); for (let i = 0; i < 15; i++) { const a = 0.05 * i + 0.04 * r(); ajouter(b, cloche(150 + 170 * r(), 0.3, PIERRE, 0.05, { frappe: 0.7 }), a, 0.6 * (1 - i / 24)); ajouter(b, craque(150 + i, 0.1), a, 0.6 * (1 - i / 22)); } pluie(b, 171, 0.2, 2.0, 40, 0.22, 500, 1700); return salle(b, 0.4, 0.87, 0.9); }
const dalle = (g: number) => { const D = 1.2, b = buf(D); ajouter(b, bande(D, g, (t) => 700 - 420 * (t / D), 0.6, (t) => lisse(t / 0.1) * (1 - t / D) ** 1.4), 0, 0.8); ajouter(b, cloche(130, 0.4, PIERRE, 0.06, { frappe: 0.6 }), 0, 0.7); return salle(b, 0.35, 0.86, 0.7); };
const chaine = () => { const b = buf(1.5), r = rng(181); ajouter(b, cloche(910, 0.7, FER, 0.08, { frappe: 0.7 }), 0, 0.9); for (let i = 0; i < 14; i++) ajouter(b, cloche(1500 + 1100 * r(), 0.14, FER, 0.02, { frappe: 0.5 }), 0.05 + 0.06 * i, 0.42 * (1 - i / 16)); ajouter(b, osc(0.9, (t) => 900 - 520 * t, (t) => cl(0.9, t) ** 2 * 0.1), 0.2); return salle(b, 0.35, 0.86, 0.7); };
const lache = () => { const D = 1.5, b = buf(D); ajouter(b, bande(D, 185, (t) => 1500 - 1100 * lisse(t / D), 0.6, (t) => lisse(t / 0.12) * (1 - t / D) ** 1.2), 0, 1); ajouter(b, sourd(58, 0.6), 0, 0.8); ajouter(b, craque(187, 0.14), 0, 0.6); return salle(b, 0.35, 0.87, 0.8); };
const accroche = () => { const b = buf(0.7); for (const [a, v] of [[0, 1], [0.05, 0.8]]) { ajouter(b, sourd(150, 0.12, 0.3), a, v); ajouter(b, bruit(0.07, 191 + a * 100, (t) => 2400 * expo(t, 0.03) + 700, (t) => att(t, 0.001) * expo(t, 0.016)), a, 0.8 * v); } pluie(b, 193, 0.06, 0.5, 9, 0.24); return salle(b, 0.18, 0.74, 0.3); };
const doigts = () => { const b = buf(0.6); for (let i = 0; i < 4; i++) ajouter(b, bande(0.11, 195 + i, (t) => 1900 - 3000 * t, 1.1, (t) => cl(0.11, t) ** 1.1), 0.12 * i, 0.7); pluie(b, 199, 0.1, 0.4, 7, 0.3); return fondu(b, 0.004, 0.08); };
/** La main de Nino autour des doigts de Bako : une claque nette, la manche qui se tend d'un coup. */
const attrape = () => { const b = buf(0.8); ajouter(b, bruit(0.08, 201, (t) => 3300 * expo(t, 0.02) + 700, (t) => att(t, 0.0006) * expo(t, 0.013)), 0, 1); ajouter(b, sourd(170, 0.14, 0.3), 0, 0.9); ajouter(b, bande(0.3, 203, (t) => 700 + 2100 * expo(t, 0.05), 0.7, (t) => att(t, 0.004) * expo(t, 0.06)), 0.02, 0.6); ajouter(b, sourd(64, 0.4), 0.03, 0.8); return salle(b, 0.24, 0.8, 0.5); };
/** Il tire : les semelles crissent par à-coups, la manche grince. */
function effort() { const D = 2.2, b = buf(D), r = rng(205); for (let i = 0; i < 6; i++) { const a = 0.08 + 0.3 * i + 0.06 * r(), d = 0.2 + 0.08 * r(); ajouter(b, bande(d, 207 + i, (t) => 1100 + 500 * (t / d), 1.6, (t) => cl(d, t) * (0.6 + 0.4 * Math.sin(TAU * 38 * t))), a, 0.8 - 0.07 * i); } for (let i = 0; i < 4; i++) ajouter(b, osc(0.34, (t) => 210 + 60 * (t / 0.34) + 12 * i, (t) => cl(0.34, t) ** 1.4, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), 0.25 + 0.46 * i, 0.16); pluie(b, 219, 0.1, 1.9, 16, 0.2); return salle(b, 0.16, 0.74, 0.3); }
const hisse = () => { const D = 1.5, b = buf(D); ajouter(b, bande(D, 221, (t) => 380 + 520 * (t / D), 0.6, (t) => cl(D, t) ** 1.3 * (0.7 + 0.3 * Math.sin(TAU * 7 * t))), 0, 0.9); ajouter(b, sourd(84, 0.3), 1.05, 0.6); pluie(b, 223, 0.2, 1.1, 12, 0.24); return salle(b, 0.2, 0.76, 0.35); };

// ------------------------------------------------------------------ Assis au bord
const assis = () => { const b = buf(1.2); ajouter(b, sourd(58, 0.6, 0.8), 0, 1.2); ajouter(b, bande(0.3, 231, () => 420, 0.6, (t) => att(t, 0.004) * expo(t, 0.07)), 0, 0.8); pluie(b, 233, 0.08, 0.9, 14, 0.28); return salle(b, 0.28, 0.82, 0.5); };
const saut = () => { const b = buf(0.4); ajouter(b, bande(0.2, 237, (t) => 700 + 1200 * (t / 0.2), 0.7, (t) => cl(0.2, t) ** 1.5), 0, 0.5); ajouter(b, sourd(140, 0.12), 0.27, 0.9); return fondu(b, 0.005, 0.06); };
/** Deux grandes mains qui tremblent : un battement léger de tissu et de bandages. */
const tremble = () => { const D = 2.0, b = buf(D); ajouter(b, bande(D, 241, () => 1300, 0.7, (t) => cl(D, t) ** 0.8 * Math.max(0, Math.sin(TAU * 6.6 * t)) ** 2), 0, 0.8); ajouter(b, bande(D, 243, () => 520, 0.8, (t) => cl(D, t) ** 0.8 * Math.max(0, Math.sin(TAU * 6.6 * t + 0.9)) ** 2), 0, 0.7); return fondu(b, 0.05, 0.3); };
/** « Son petit frère » : deux notes très basses et rondes qui s'ouvrent sous la voix. */
const grave = () => { const D = 3.2, b = buf(D); for (const [f, a, v] of [[73.4, 0, 0.9], [110, 0.12, 0.5], [146.8, 0.5, 0.26], [220, 0.9, 0.1]]) ajouter(b, osc(D - a, (t) => f * (1 + 0.0016 * Math.sin(TAU * 4.2 * t)), (t) => lisse(t / 0.45) * expo(Math.max(0, t - 0.8), 0.8) * v), a); return salle(b, 0.45, 0.9, 0.9); };
const recul = () => { const D = 3.0, b = buf(D); ajouter(b, bande(D, 251, (t) => 260 + 760 * cl(D, t), 0.55, (t) => lisse(t / 0.9) * (1 - lisse((t - 1.6) / 1.4))), 0); return fondu(b, 0.1, 0.5); };
const tissu = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 520 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.12); };

// ------------------------------------------------------------------ Boucles
const T8 = 8, F8 = (f: number) => Math.max(1, Math.round(f * T8)) / T8;
/** Le linge qui claque un peu sur sa corde. */
const claque = (g: number) => { const b = buf(0.2); ajouter(b, bande(0.16, g, (t) => 1500 - 2600 * t, 0.6, (t) => att(t, 0.006) * expo(t, 0.035)), 0); return b; };
const ambPied = () => { const b = vent(T8, 301, 520), h = vent(T8, 303, 1100); for (let i = 0; i < b.length; i++) b[i] += h[i] * 0.4; return b; };
const ambHalle = () => { const b = vent(T8, 311, 380), r = rng(313); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.8 + 0.03 * Math.sin(TAU * F8(98) * (i / SR)); for (let i = 0; i < 5; i++) dans(b, claque(315 + i), T8 * r(), 0.12 + 0.08 * r()); dans(b, cloche(1240, 0.3, FER, 0.03, { frappe: 0.2 }), 3.1, 0.03); return b; };
/** Le temps presque arrêté : un souffle haut, une note qui tient. */
function ambLent() { const b = periodique(bruit(T8, 321, () => 4800, () => 0.3), (x) => passeHaut(x, 1700)); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= 0.3 + 0.12 * Math.sin(TAU * F8(0.25) * t); [[98, 0.15], [146.8, 0.1], [196, 0.06], [587.3, 0.012]].forEach(([f, a], j) => { b[i] += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.125 * (1 + (j % 3))) * t + j)); }); } return b; }
const ambVide = () => { const b = vent(T8, 331, 300), h = vent(T8, 333, 820); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * (0.8 + 0.2 * Math.sin(TAU * F8(0.375) * t)) + h[i] * 0.45 + 0.05 * Math.sin(TAU * F8(61) * t); } return b; };
const ambSoir = () => { const b = periodique(vent(T8, 341, 420), (x) => passeBas(x, () => 1100)), r = rng(343); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.7 + 0.025 * Math.sin(TAU * F8(146.8) * t) * (0.6 + 0.4 * Math.sin(TAU * F8(0.125) * t)); } for (let i = 0; i < 3; i++) dans(b, claque(345 + i), T8 * r(), 0.07); return b; };

export function genererNiveau99Bako(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pas(1, 150), 0.6); S("pas-2", pas(4, 134), 0.6); S("gros-1", gros(7, 62)); S("gros-2", gros(9, 56));
  S("linteau", linteau()); S("lanterne", lanterne(), 0.65); S("tabouret", tabouret(), 0.65); S("pilier", pilier()); S("gratte", gratte(), 0.45); S("cailloux", cailloux(55), 0.55); S("cailloux-2", cailloux(58), 0.55); S("fissure", fissure(57, 1.1), 0.6); S("fissure-2", fissure(59, 0.8), 0.6);
  S("arme", arme(), 0.55); S("canon", canon(65, 1.7)); S("canon-2", canon(68, 1.3)); S("vol", vol(), 0.6); S("mur", mur()); S("ralenti", ralenti(), 0.65); S("bleu", bleu(1), 0.5); S("bleu-2", bleu(1.122), 0.5); S("reprise", reprise(), 0.6);
  S("bille", bille(), 0.5); S("eclat", eclat(), 0.5);
  S("tape", tape()); S("glisse", glisse(), 0.6); S("ouvre", ouvre()); S("dalle", dalle(173), 0.65); S("dalle-2", dalle(177), 0.65); S("chaine", chaine(), 0.55); S("lache", lache()); S("accroche", accroche(), 0.65); S("doigts", doigts(), 0.55); S("attrape", attrape()); S("effort", effort(), 0.6); S("hisse", hisse(), 0.6);
  S("assis", assis()); S("saut", saut(), 0.55); S("tremble", tremble(), 0.5); S("grave", grave(), 0.6); S("recul", recul(), 0.55); S("tissu", tissu(261, 0.8), 0.5); S("tissu-2", tissu(263, 1.2), 0.5);
  S("amb-pied", ambPied(), 0.5); S("amb-halle", ambHalle(), 0.5); S("amb-lent", ambLent(), 0.45); S("amb-vide", ambVide(), 0.5); S("amb-soir", ambSoir(), 0.45);
}
