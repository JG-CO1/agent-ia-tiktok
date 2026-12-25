/**
 * Bruitages du lieu « flaque » (longue-mer, chapitre 4 : la lueur dans l'eau, Lou, le rétroviseur, « Compte ! ») :
 * 100 % synthétisés, déterministes, AUCUN mot, aucune musique, aucun échantillon externe.
 *   Bord de l'eau : pas-1/2 (sable mouillé), glisse-1/2 (Lou à reculons), accroupi, assis, goutte-1/2/3, rond, touche, recolle, crabe, allume, frole, tourne, reveil, coquille-1/2, mouette, rire.
 *   L'enquête : pain, croque, loupe, crayon, bras, cran-1/2/3 (le poignet monte, cran par cran), eclat (le miroir attrape la lumière), toits.
 *   L'avertissement : grogne, tremble, file (la vague fine), dresse, bris, tinte, retrait, vide.
 *   « Compte ! » : ventre (elle s'allonge), doigt-1/2/3, inspire, coeur, lisse (l'eau devient miroir), poche, lampe-sort.
 *   Boucles (8 s, sans raccord) : amb-basse (marée basse, heure bleue), amb-soir (l'air, très doux), amb-creux (presque rien : après la vague, quand il ne respire plus).
 * Le SIGNAL n'est pas ici : ses trois coups sont ceux de `ponton` (lampe-1/2/3), relus tels quels.
 * Générés dans video/public/sfx/longuemer-flaque/ par scripts/gen-sfx-longuemer-flaque.ts ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, ajouter, att, bande, bruit, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, passeBas, periodique, reverbe, rng, sat, vent, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const fois = (b: Float32Array, k: number) => { for (let i = 0; i < b.length; i++) b[i] *= k; return b; };
const plus = (b: Float32Array, a: Float32Array, k: number) => { for (let i = 0; i < b.length; i++) b[i] += (a[i % a.length] ?? 0) * k; return b; };
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];

// ------------------------------------------------------------------ Le bord de l'eau
/** Un pas dans le sable mouillé : sourd, puis une petite succion. */
const pasB = (g: number, f: number) => { const b = buf(0.42); ajouter(b, bruit(0.16, g, () => 900 + f * 3, (t) => att(t, 0.006) * expo(t, 0.035)), 0, 0.9); ajouter(b, osc(0.12, (t) => f * (1 + 0.4 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.03)), 0, 0.8); ajouter(b, bande(0.16, g + 1, (t) => 700 + 2600 * t, 2.2, (t) => cl(0.16, t) ** 2 * 0.4), 0.14); return salle(b, 0.08, 0.7, 0.25); };
/** Lou à reculons : la botte dessine une courbe dans le sable. */
const glisseB = (g: number, sens: number) => { const b = buf(0.46); ajouter(b, bande(0.4, g, (t) => 1300 + sens * 900 * lisse(t / 0.4), 0.9, (t) => cl(0.4, t) ** 1.6), 0, 0.9); ajouter(b, osc(0.09, () => 150, (t) => att(t, 0.004) * expo(t, 0.022) * 0.45), 0.3); return salle(b, 0.12, 0.76, 0.3); };
const tissu = (d: number, g: number, c: number) => { const b = buf(d + 0.05); for (let i = 0; i < 3; i++) ajouter(b, bande(d * 0.55, g + i, (t) => c + 500 * cl(d * 0.55, t) + 180 * i, 0.8, (t) => cl(d * 0.55, t) ** 1.7), i * d * 0.2, 0.7 - 0.14 * i); return fondu(b, 0.005, 0.06); };
const accroupiB = () => { const b = buf(0.8); ajouter(b, tissu(0.5, 11, 900), 0); ajouter(b, pasB(13, 110), 0.3, 0.55); return fondu(b, 0.004, 0.1); };
const assisB = () => { const b = buf(0.8); ajouter(b, tissu(0.4, 15, 760), 0, 0.8); ajouter(b, bruit(0.24, 17, () => 700, (t) => att(t, 0.004) * expo(t, 0.05)), 0.26, 0.9); return fondu(b, 0.004, 0.1); };
/** Une goutte dans la flaque : la bulle monte. */
const goutteB = (f: number) => { const b = buf(0.5); ajouter(b, osc(0.13, (t) => f * (1 + 5.5 * t), (t) => att(t, 0.002) * expo(t, 0.028)), 0); ajouter(b, osc(0.08, (t) => f * 1.7 * (1 + 7 * t), (t) => att(t, 0.002) * expo(t, 0.014) * 0.4), 0.05); return salle(b, 0.34, 0.86, 0.6); };
/** Des ronds qui s'élargissent. */
const rondB = () => { const b = buf(1.5); [620, 540, 480, 430].forEach((f, i) => ajouter(b, osc(0.2, (t) => f * (1 + 2.4 * t), (t) => att(t, 0.008) * expo(t, 0.05)), i * 0.2, 0.75 ** i)); return salle(b, 0.36, 0.86, 0.7); };
const toucheB = () => { const b = buf(1.6); ajouter(b, bruit(0.07, 21, () => 3200, (t) => att(t, 0.002) * expo(t, 0.014) * 0.5), 0); ajouter(b, rondB(), 0.01, 0.9); return fondu(b, 0.001, 0.2); };
/** La lueur se recolle : trois petits morceaux de verre qui se rejoignent. */
const recolleB = () => { const b = buf(1.0); [1320, 1480, 1568].forEach((f, i) => ajouter(b, cloche(f, 0.5, VERRE, 0.12, { frappe: 0.05 }), i * 0.12, 0.3 + 0.15 * i)); return salle(b, 0.45, 0.88, 0.7); };
/** Le crabe : huit pattes sèches, une pince. */
const crabeB = () => { const b = buf(1.7), r = rng(31); for (let i = 0; i < 26; i++) ajouter(b, bruit(0.02, 33 + i, () => 3000 + 2600 * r(), (t) => expo(t, 0.0035)), 0.02 + i * 0.058 + 0.018 * r(), 0.35 + 0.5 * r()); ajouter(b, osc(0.03, () => 1900, (t) => expo(t, 0.006)), 1.38, 0.6); return salle(b, 0.12, 0.76, 0.3); };
/** Un point s'allume, tout petit. */
const allumeB = () => { const b = buf(2.0); ajouter(b, osc(1.5, (t) => 1046 + 8 * Math.sin(TAU * 4 * t), (t) => att(t, 0.22) * expo(t, 0.5) * 0.5), 0); ajouter(b, osc(1.2, () => 2094, (t) => att(t, 0.3) * expo(t, 0.3) * 0.16), 0.03); ajouter(b, bande(0.6, 41, (t) => 3200 + 1200 * t, 1.6, (t) => cl(0.6, t) ** 2 * 0.12), 0); return salle(b, 0.5, 0.9, 0.9); };
/** Une lueur frôle un toit. */
const froleB = () => { const b = buf(0.9); ajouter(b, bande(0.8, 43, (t) => 900 + 2400 * cl(0.8, t), 1.1, (t) => cl(0.8, t) ** 2.4), 0, 0.8); ajouter(b, osc(0.6, (t) => 784 + 60 * t, (t) => cl(0.6, t) ** 2 * 0.18), 0.1); return salle(b, 0.5, 0.88, 0.7); };
const tourneB = () => fondu(bande(0.4, 45, (t) => 500 + 900 * cl(0.4, t), 0.9, (t) => cl(0.4, t) ** 1.8), 0.01, 0.06);
/** Le vieux réveil : tic, tac. */
const reveilB = () => { const b = buf(2.4); for (let i = 0; i < 8; i++) ajouter(b, cloche(i % 2 ? 2500 : 2180, 0.08, VERRE, 0.012, { frappe: 0.4 }), i * 0.29, 0.6); return salle(b, 0.12, 0.74, 0.25); };
const coquilleB = (f: number) => { const b = buf(0.4); ajouter(b, cloche(f, 0.12, VERRE, 0.02, { frappe: 0.5 }), 0, 0.8); ajouter(b, bruit(0.09, 47, () => 1500, (t) => expo(t, 0.02) * 0.5), 0.02); return salle(b, 0.18, 0.78, 0.3); };
const mouetteB = (g: number) => { const b = buf(1.5), r = rng(g); [0, 0.38, 0.7].forEach((t0, i) => { const f = 1500 - 130 * i + 90 * r(); ajouter(b, osc(0.3, (t) => f * (1 + 0.32 * cl(0.3, t)) * (1 - 0.4 * t), (t) => cl(0.3, t) ** 0.8, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), t0, 0.8 - 0.2 * i); }); return salle(passeBas(b, () => 3000), 0.7, 0.9, 1.0); };
const rireB = (g: number, f0: number, n: number) => { const b = buf(n * 0.16 + 0.3), r = rng(g); for (let i = 0; i < n; i++) { const f = f0 * (1.1 - 0.06 * i + 0.08 * r()), d = 0.125; ajouter(b, chant((t) => f * (1 + 0.15 * cl(d, t)), d, i % 2 ? "ah" : "oh", { vib: 0, souffle: 0.22, amp: (t) => cl(d, t) ** 0.8 }), 0.02 + i * 0.155, 0.9 - 0.13 * i); } return salle(b, 0.16, 0.78, 0.4); };

// ------------------------------------------------------------------ L'enquête
const painB = () => { const b = tissu(0.34, 51, 1500), r = rng(53); for (let i = 0; i < 10; i++) ajouter(b, bruit(0.014, 55 + i, () => 2600 + 1800 * r(), (t) => expo(t, 0.003)), 0.04 + 0.26 * r(), 0.3); return b; };
const croqueB = () => { const b = buf(0.7), r = rng(57); for (let i = 0; i < 26; i++) ajouter(b, bruit(0.022, 59 + i, () => 1800 + 3600 * r(), (t) => expo(t, 0.004)), 0.02 + 0.16 * r() ** 1.5, 0.35 + 0.65 * r()); for (const t0 of [0.28, 0.46]) for (let i = 0; i < 6; i++) ajouter(b, bruit(0.02, 91 + i, () => 1300 + 1200 * r(), (t) => expo(t, 0.005)), t0 + 0.05 * r(), 0.3); return salle(b, 0.06, 0.7, 0.2); };
const loupeB = () => { const b = buf(0.7); ajouter(b, cloche(1760, 0.4, VERRE, 0.06, { frappe: 0.35 }), 0, 0.6); ajouter(b, bande(0.3, 61, (t) => 1200 + 1700 * t, 1, (t) => cl(0.3, t) ** 2 * 0.35), 0); return salle(b, 0.2, 0.8, 0.4); };
const crayonB = () => { const b = buf(1.05), r = rng(63); for (let i = 0; i < 9; i++) { const d = 0.07 + 0.04 * r(); ajouter(b, bande(d, 65 + i, (t) => 2500 + (i % 2 ? 900 : -500) * (t / d), 1.3, (t) => cl(d, t) ** 0.9), i * 0.108, 0.55 + 0.4 * r()); } return fondu(b, 0.003, 0.05); };
/** Le poignet monte d'un cran : la manche, un tout petit déclic. */
const cranB = (f: number) => { const b = buf(0.42); ajouter(b, tissu(0.3, 67, 1050), 0, 0.5); ajouter(b, cloche(f, 0.09, VERRE, 0.014, { frappe: 0.6 }), 0.12, 0.6); return salle(b, 0.12, 0.76, 0.25); };
/** Le miroir attrape la lumière. */
const eclatB = () => { const b = buf(1.1); ajouter(b, bande(0.9, 71, (t) => 2600 + 3200 * lisse(t / 0.5) - 1400 * lisse((t - 0.4) / 0.5), 2.2, (t) => cl(0.9, t) ** 2.2), 0, 0.7); ajouter(b, cloche(2637, 0.7, VERRE, 0.16, { frappe: 0.05 }), 0.3, 0.22); return salle(b, 0.42, 0.88, 0.7); };
/** Ce qu'on voit dedans : l'air des toits, très loin, une girouette. */
const toitsB = () => { const b = buf(2.0); ajouter(b, bande(1.9, 73, (t) => 620 + 260 * Math.sin(TAU * 0.6 * t), 0.7, (t) => cl(1.9, t) ** 1.6), 0, 0.6); ajouter(b, osc(0.5, (t) => 1180 - 140 * t, (t) => cl(0.5, t) ** 2 * 0.14, (p) => Math.sin(p) + 0.4 * Math.sin(3 * p)), 0.7); return salle(b, 0.5, 0.9, 0.8); };

// ------------------------------------------------------------------ L'avertissement
/** La mer grogne : très grave, vivant, sans rien d'un animal qui attaque. */
function grogneB() { const D = 4.0, b = buf(D), e = (t: number) => att(t, 0.55) * (1 - lisse((t - 2.5) / 1.5)); ajouter(b, osc(D, (t) => 43 + 6 * Math.sin(TAU * 0.55 * t) + 4 * lisse(t / 1.2), e, (p) => sat(Math.sin(p) + 0.6 * Math.sin(2 * p + 0.4) + 0.35 * Math.sin(3 * p), 1.8)), 0, 0.9); const g = bruit(D, 81, (t) => 230 + 120 * Math.sin(TAU * 0.7 * t), (t) => e(t) * (0.55 + 0.45 * Math.sin(TAU * (13 + 2 * Math.sin(TAU * 0.4 * t)) * t))); ajouter(b, g, 0, 1.5); ajouter(b, bruit(D, 83, () => 900, (t) => e(t) * 0.3), 0, 0.5); return salle(b, 0.3, 0.9, 0.9); }
/** Tout le sable qui tremble. */
function trembleB() { const D = 3.4, b = buf(D), r = rng(85); for (let i = 0; i < 460; i++) { const u = r(), t0 = D * 0.95 * u; ajouter(b, bruit(0.016, 87 + i, () => 1700 + 4200 * r(), (t) => expo(t, 0.0028)), t0, (0.12 + 0.4 * r() ** 2) * att(t0, 0.5) * (1 - lisse((t0 - 2.3) / 1.0))); } ajouter(b, bande(D, 89, () => 330, 0.8, (t) => att(t, 0.5) * (1 - lisse((t - 2.3) / 1)) * (0.5 + 0.5 * Math.sin(TAU * 23 * t)) * 0.4), 0); return salle(b, 0.1, 0.76, 0.3); }
/** Une vague, une seule, fine comme un doigt, qui file : l'eau siffle et gargouille en passant. */
function fileB() { const D = 2.9, b = buf(D), r = rng(101); ajouter(b, bande(D, 103, (t) => 900 + 1500 * lisse(t / 2.4), 1.1, (t) => att(t, 0.5) * (1 - lisse((t - 2.4) / 0.5)) * (0.75 + 0.25 * Math.sin(TAU * 5.2 * t))), 0, 1.2); ajouter(b, bande(D, 105, (t) => 3600 + 900 * Math.sin(TAU * 0.9 * t), 1.6, (t) => att(t, 0.7) * (1 - lisse((t - 2.3) / 0.6)) * 0.35), 0); for (let i = 0; i < 60; i++) { const f = 420 + 900 * r(), t0 = 0.2 + 2.3 * r(); ajouter(b, osc(0.06, (t) => f * (1 + 8 * t), (t) => att(t, 0.003) * expo(t, 0.014)), t0, 0.16 + 0.2 * r()); } return salle(b, 0.16, 0.8, 0.4); }
const dresseB = () => { const b = buf(0.95); ajouter(b, bande(0.8, 111, (t) => 500 + 3000 * (t / 0.8) ** 2, 1.0, (t) => (t / 0.8) ** 1.6 * (1 - lisse((t - 0.72) / 0.08))), 0, 1.1); ajouter(b, osc(0.7, (t) => 120 + 260 * t * t, (t) => (t / 0.7) ** 1.5 * 0.5), 0.05); return fondu(b, 0.01, 0.08); };
/** Le miroir casse : un claquement sec, puis le verre et l'eau. */
function brisB() { const b = buf(1.9), r = rng(121); ajouter(b, bruit(0.05, 123, () => 7000, (t) => expo(t, 0.007)), 0, 1.0); ajouter(b, osc(0.09, (t) => 320 * (1 + expo(t, 0.01)), (t) => expo(t, 0.02) * 0.7), 0); for (let i = 0; i < 30; i++) { const f = 1900 + 4200 * r(), t0 = 0.004 + 0.75 * r() ** 2.2; ajouter(b, cloche(f, 0.4, VERRE, 0.03 + 0.07 * r(), { frappe: 0.3 }), t0, 0.32 * (1 - 0.7 * (t0 / 0.8))); } ajouter(b, bruit(0.7, 125, (t) => 3400 - 2600 * t, (t) => att(t, 0.01) * expo(t, 0.16) * 0.7), 0.01); return salle(b, 0.34, 0.88, 0.8); }
/** Au ralenti : les éclats se posent un à un dans le sable. */
const tinteB = () => { const b = buf(1.5), r = rng(131); for (let i = 0; i < 11; i++) { const t0 = 0.04 + 1.2 * r(); ajouter(b, cloche(2300 + 2600 * r(), 0.3, VERRE, 0.05, { frappe: 0.2 }), t0, 0.2 + 0.2 * r()); ajouter(b, bruit(0.04, 133 + i, () => 1400, (t) => expo(t, 0.008) * 0.3), t0 + 0.004); } return salle(b, 0.3, 0.86, 0.6); };
const retraitB = () => { const b = buf(2.4), r = rng(141); ajouter(b, bande(2.2, 143, (t) => 1700 - 480 * t, 0.9, (t) => att(t, 0.2) * expo(Math.max(0, t - 0.3), 0.75)), 0, 1); for (let i = 0; i < 26; i++) { const f = 380 + 600 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 7 * t), (t) => att(t, 0.003) * expo(t, 0.012) * 0.3), 0.1 + 1.6 * r() ** 1.5); } return salle(b, 0.2, 0.82, 0.5); };
/** Le silence d'un coup : l'air se retire. */
const videB = () => { const b = buf(1.5); ajouter(b, bande(1.0, 151, (t) => 900 * (1 - 0.75 * lisse(t / 0.8)) + 90, 0.7, (t) => cl(1.0, t) ** 1.7), 0, 0.8); ajouter(b, osc(1.2, (t) => 74 - 16 * t, (t) => att(t, 0.05) * expo(t, 0.36) * 0.6), 0.1); return salle(b, 0.36, 0.9, 0.7); };

// ------------------------------------------------------------------ « Compte ! »
const ventreB = () => { const b = buf(0.9); ajouter(b, tissu(0.5, 161, 700), 0, 0.8); ajouter(b, bruit(0.3, 163, () => 620, (t) => att(t, 0.01) * expo(t, 0.07)), 0.3, 1); ajouter(b, bruit(0.12, 165, () => 900, (t) => expo(t, 0.03) * 0.5), 0.5); return fondu(b, 0.005, 0.12); };
/** Un doigt se lève. */
const doigtB = (f: number) => { const b = buf(0.3); ajouter(b, osc(0.09, (t) => f * (1 + 2.6 * t), (t) => att(t, 0.003) * expo(t, 0.022)), 0); ajouter(b, bande(0.1, 171, () => 1800, 1, (t) => cl(0.1, t) ** 2 * 0.25), 0); return salle(b, 0.14, 0.76, 0.25); };
const inspireB = () => { const b = buf(1.0); ajouter(b, bande(0.72, 173, (t) => 1100 + 1500 * lisse(t / 0.7), 1.1, (t) => lisse(t / 0.5) * (1 - lisse((t - 0.64) / 0.07))), 0, 0.9); return fondu(b, 0.02, 0.1); };
const coeurB = () => { const b = buf(2.2); [0, 0.19, 1.02, 1.21].forEach((t0, i) => ajouter(b, osc(0.26, (t) => 58 + 34 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.06)), 0.02 + t0, i % 2 ? 0.62 : 1)); return salle(passeBas(b, () => 420), 0.12, 0.76, 0.3); };
/** L'eau devient lisse : le frisson descend et s'éteint. */
const lisseB = () => { const b = buf(2.0); ajouter(b, bande(1.6, 181, (t) => 2300 * Math.exp(-1.3 * t) + 260, 1.6, (t) => att(t, 0.08) * (1 - lisse(t / 1.6)) * (0.6 + 0.4 * Math.sin(TAU * (9 - 5 * t) * t))), 0, 0.9); ajouter(b, osc(1.3, () => 523, (t) => cl(1.3, t) ** 2 * 0.14), 0.5); return salle(b, 0.42, 0.9, 0.8); };
const pocheB = () => { const b = buf(0.85), r = rng(191); ajouter(b, tissu(0.6, 193, 820), 0, 0.9); for (let i = 0; i < 5; i++) ajouter(b, cloche(900 + 700 * r(), 0.08, VERRE, 0.012, { frappe: 0.4 }), 0.15 + 0.5 * r(), 0.16); return fondu(b, 0.005, 0.1); };
const lampeSort = () => { const b = buf(0.6); ajouter(b, cloche(640, 0.3, VERRE, 0.05, { frappe: 0.4 }), 0, 0.6); ajouter(b, tissu(0.24, 197, 1200), 0, 0.5); return salle(b, 0.2, 0.8, 0.4); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8;
const vagues = (g: number, coupe: number, per: number, creux: number) => { const x = periodique(bruit(T8, g, () => coupe * 1.1, () => 1), (y) => passeBas(y, () => coupe)); for (let i = 0; i < x.length; i++) { const t = i / SR, k = 0.5 - 0.5 * Math.cos((TAU * t) / per), q = 0.5 - 0.5 * Math.cos((TAU * 3 * t) / 8 + 1); x[i] *= creux + 0.62 * k ** 2.4 + 0.18 * q ** 3; } return x; };
/** Marée basse : la mer loin, de toutes petites vagues, des gouttes qui tombent des rochers, le sable qui pétille. */
function ambBasse() { const b = fois(vagues(201, 1250, 4, 0.12), 0.62), r = rng(203); for (let i = 0; i < 9; i++) dans(b, goutteB(560 + 520 * r()), i * 0.86 + 0.4 * r(), 0.05 + 0.06 * r()); for (let i = 0; i < 120; i++) dans(b, bruit(0.012, 205 + i, () => 3600 + 2600 * r(), (t) => expo(t, 0.002)), T8 * r(), 0.03 + 0.05 * r()); return b; }
function ambSoir() { const b = fois(periodique(vent(T8, 211, 380), (y) => passeBas(y, () => 1100)), 0.8); return plus(b, vagues(213, 620, 8, 0.2), 0.35); }
function ambCreux() { const b = fois(vagues(221, 340, 8, 0.3), 0.9); return plus(b, periodique(vent(T8, 223, 210), (y) => passeBas(y, () => 420)), 0.3); }

export function genererLonguemerFlaque(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.6) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pasB(1, 105)); S("pas-2", pasB(5, 122)); S("glisse-1", glisseB(7, 1), 0.55); S("glisse-2", glisseB(9, -0.7), 0.55); S("accroupi", accroupiB(), 0.55); S("assis", assisB(), 0.55);
  S("goutte-1", goutteB(640)); S("goutte-2", goutteB(820)); S("goutte-3", goutteB(520)); S("rond", rondB()); S("touche", toucheB()); S("recolle", recolleB(), 0.5); S("crabe", crabeB(), 0.5); S("allume", allumeB(), 0.5); S("frole", froleB(), 0.5); S("tourne", tourneB(), 0.5);
  S("reveil", reveilB(), 0.5); S("coquille-1", coquilleB(1500), 0.55); S("coquille-2", coquilleB(1720), 0.55); S("mouette", mouetteB(49), 0.5); S("rire", rireB(5, 540, 4), 0.55);
  S("pain", painB(), 0.5); S("croque", croqueB()); S("loupe", loupeB(), 0.5); S("crayon", crayonB(), 0.45); S("bras", tissu(0.5, 69, 980), 0.5); S("cran-1", cranB(1650), 0.5); S("cran-2", cranB(1860), 0.5); S("cran-3", cranB(2090), 0.5); S("eclat", eclatB(), 0.5); S("toits", toitsB(), 0.5);
  S("grogne", grogneB(), 0.72); S("tremble", trembleB(), 0.55); S("file", fileB(), 0.65); S("dresse", dresseB(), 0.6); S("bris", brisB(), 0.7); S("tinte", tinteB(), 0.5); S("retrait", retraitB(), 0.55); S("vide", videB(), 0.55);
  S("ventre", ventreB(), 0.55); S("doigt-1", doigtB(520), 0.5); S("doigt-2", doigtB(600), 0.5); S("doigt-3", doigtB(690), 0.5); S("inspire", inspireB(), 0.5); S("coeur", coeurB(), 0.6); S("lisse", lisseB(), 0.5); S("poche", pocheB(), 0.5); S("lampe-sort", lampeSort(), 0.5);
  S("amb-basse", ambBasse(), 0.5); S("amb-soir", ambSoir(), 0.45); S("amb-creux", ambCreux(), 0.4);
}
