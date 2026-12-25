/**
 * Bruitages du lieu « dune » (longue-mer : il se retourne, la cabane, la course, le récit de papa, l'aube, trois tasses) : 100 % synthétisés,
 * déterministes, AUCUN mot, aucun échantillon externe.
 *   Le demi-tour : clic-1/2/3 (la lampe), main, tourne, leve (la vague qui se dresse), cris, lache, cornet-1..4, arret, vide, cristal-1/2/3, revele.
 *   La cabane : planche, note, clapot, mouette, balance, tape, gresille, retient, porte, bois-1, bois-2, sable-1, sable-2, souffle, souffle-2, laine.
 *   Le bond : course-1/2, bond, rire, aile, chaud, epaule.   Le récit : rafale, craque, vague-1, vague-2, tonne.
 *   L'eau : marche-1/2/3, touche, reflux.   Les hivers : hiver-1..7, appel, appel-loin.   L'aube : aube, foule, oiseaux.   Le soir : tasse-1/2/3, vapeur, gorgee, final.
 *   Boucles (8 s, sans raccord) : amb-fete, amb-fige, amb-dune, amb-cabane, amb-tempete, amb-haut, amb-matin, amb-soir.
 * Générés dans video/public/sfx/longuemer-dune/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, chant, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]], FAIENCE: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.5], [4.25, 0.35, 0.3], [6.63, 0.2, 0.2]], VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]], METAL: Partiel[] = [[1, 1, 1], [1.51, 0.6, 0.8], [2.66, 0.4, 0.5], [4.1, 0.2, 0.3]];
const goutte = (f: number, d = 0.07, m = 1.3) => osc(d, (t) => f * (1 + m * (t / d) ** 1.6), (t) => att(t, 0.002) * expo(t, d * 0.3));
const accord = (D: number, N: Array<[number, number, number]>, monte: number, tient: number) => { const b = buf(D); N.forEach(([f, a, t0], i) => ajouter(b, osc(D - t0, (t) => f * (1 + 0.0018 * Math.sin(TAU * 4.4 * t + i)), (t) => lisse(t / monte) * (1 - lisse((t - tient) / Math.max(0.1, D - t0 - tient))) * a), t0)); return b; };

// ------------------------------------------------------------------ Le demi-tour
/** Un coup de lampe : le déclic, et une petite note chaude, toujours la même famille (la mer, la flaque, la dune). */
const clic = (f: number) => { const b = buf(0.6); ajouter(b, bruit(0.02, 11, () => 4200, (t) => expo(t, 0.003)), 0, 0.7); ajouter(b, osc(0.05, () => 260, (t) => att(t, 0.001) * expo(t, 0.01)), 0, 0.5); ajouter(b, cloche(f, 0.55, VERRE, 0.14, { frappe: 0 }), 0.012, 0.6); ajouter(b, osc(0.5, () => f / 2, (t) => lisse(t / 0.04) * expo(t, 0.14)), 0.01, 0.4); return salle(b, 0.3, 0.82, 0.5); };
const laine = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 480 + 950 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.15); };
const souffle = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 620 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 2), 0); return fondu(b, 0.02, 0.1); };
const pas = (g: number, f: number, clair: number) => { const b = buf(0.3); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.001) * expo(t, 0.024)), 0); ajouter(b, bruit(0.12, g, (t) => clair * expo(t, 0.05) + 500, (t) => att(t, 0.001) * expo(t, 0.022) * 0.7), 0); return salle(b, 0.1, 0.7, 0.2); };
/** Il tourne sur lui-même, à petits pas, sur la promenade mouillée. */
function tourne() { const D = 2.4, b = buf(D); ajouter(b, bande(D, 21, (t) => 420 + 700 * cl(D, t), 0.55, (t) => cl(D, t) ** 1.2), 0, 0.5); for (let i = 0; i < 6; i++) { ajouter(b, pas(23 + 2 * i, 130 + 9 * (i % 2), 2200), 0.12 + i * 0.36, 0.5); ajouter(b, goutte(700 + 160 * i, 0.04), 0.16 + i * 0.36, 0.18); } return fondu(b, 0.02, 0.2); }
/** La vague se dresse derrière lui : un grondement qui s'ouvre et qui ne tombe pas. */
function leve() { const D = 5.4, b = buf(D), r = rng(31), m = (t: number) => lisse(t / 4.6); ajouter(b, bande(D, 32, (t) => 260 + 1900 * m(t) ** 2, 0.4, (t) => 0.1 + 0.9 * m(t) ** 1.5), 0, 1); for (const [f, a] of [[41, 0.9], [55, 0.6], [82.4, 0.3]]) ajouter(b, osc(D, (t) => f * (1 + 0.16 * m(t)), (t) => m(t) ** 1.3 * a), 0, 0.8); ajouter(b, bande(D, 33, () => 4600, 0.7, (t) => m(t) ** 3), 0, 0.42); for (let i = 0; i < 110; i++) ajouter(b, goutte(500 + 1700 * r(), 0.03 + 0.04 * r()), 2.0 + 3.2 * Math.sqrt(r()), 0.05 + 0.1 * r()); return fondu(b, 0.2, 0.06); }
/** Les gens crient tous ensemble : des « ah » de toutes les hauteurs, jamais un mot. */
function cris() { const D = 1.7, b = buf(D + 0.3), r = rng(41); for (let i = 0; i < 26; i++) { const d = 0.8 + 0.8 * r(), f = 190 + 420 * r() ** 1.3, h = 1.18 + 0.2 * r(); ajouter(b, chant((t) => f * (0.82 + (h - 0.82) * lisse(t / 0.18)) * (1 - 0.12 * (t / d)), d, r() > 0.4 ? "ah" : "oh", { souffle: 0.14, amp: (t) => lisse(t / 0.07) * (1 - lisse((t - d * 0.55) / (d * 0.45))), vib: 0.006 }), 0.24 * r(), 0.16 + 0.12 * r()); } return salle(passeBas(b, () => 4200), 0.3, 0.84, 0.5); }
const lache = () => { const b = buf(0.6); ajouter(b, bande(0.5, 45, (t) => 700 + 2100 * cl(0.5, t), 0.7, (t) => cl(0.5, t) ** 1.8), 0); ajouter(b, chant((t) => 330 * (1 + 0.5 * lisse(t / 0.12)), 0.32, "oh", { souffle: 0.2, amp: (t) => cl(0.32, t), vib: 0 }), 0.05, 0.5); return fondu(b, 0.01, 0.08); };
/** Une boule de glace par terre : un ploc mou, le cornet qui craque. */
const cornet = (g: number, f: number) => { const b = buf(0.4), r = rng(g); ajouter(b, osc(0.12, (t) => f * (1 - 0.4 * (t / 0.12)), (t) => att(t, 0.002) * expo(t, 0.03)), 0); ajouter(b, bruit(0.12, g + 1, (t) => 1500 * expo(t, 0.05) + 300, (t) => att(t, 0.002) * expo(t, 0.03)), 0, 0.8); for (let i = 0; i < 5; i++) ajouter(b, bruit(0.014, g + 3 + i, () => 3600, (t) => expo(t, 0.003)), 0.03 + 0.1 * r(), 0.4); return fondu(b, 0.001, 0.08); };
/** Tout s'arrête : le son est aspiré à l'envers, puis plus rien. */
const arret = () => { const D = 0.5, b = buf(D); ajouter(b, bande(D, 51, (t) => 600 + 3400 * (t / D) ** 2, 0.6, (t) => (t / D) ** 2.4 * (1 - lisse((t - D + 0.03) / 0.03))), 0); ajouter(b, osc(D, (t) => 90 + 240 * (t / D) ** 2, (t) => (t / D) ** 2 * (1 - lisse((t - D + 0.03) / 0.03)) * 0.6), 0); return b; };
const vide = () => { const b = buf(2.0); ajouter(b, osc(1.8, (t) => 52 - 6 * t, (t) => lisse(t / 0.1) * expo(t, 0.6)), 0); ajouter(b, bande(1.4, 53, (t) => 900 - 500 * (t / 1.4), 0.5, (t) => cl(1.4, t) ** 2), 0, 0.4); return salle(b, 0.4, 0.88, 0.8); };
const cristal = (f: number) => { const b = buf(1.1); ajouter(b, cloche(f, 1.0, VERRE, 0.3, { frappe: 0.05 }), 0, 0.8); ajouter(b, cloche(f * 1.498, 0.8, VERRE, 0.2, { frappe: 0 }), 0.07, 0.3); return salle(b, 0.5, 0.88, 0.8); };
/** Derrière nous, il y avait ça : un accord qui s'ouvre, note après note. */
const revele = () => salle(accord(3.4, [[146.8, 0.6, 0], [220, 0.5, 0.16], [293.7, 0.42, 0.34], [370, 0.32, 0.54], [440, 0.26, 0.78], [587.3, 0.16, 1.04]], 0.5, 1.5), 0.5, 0.9, 0.9);

// ------------------------------------------------------------------ La cabane
const planche = () => { const b = buf(0.9), r = rng(61); ajouter(b, osc(0.7, (t) => 210 + 60 * Math.sin(t * 9), (t) => cl(0.7, t) ** 1.3 * (0.5 + 0.5 * Math.sign(Math.sin(TAU * (38 + 20 * t) * t))), (p) => Math.sin(p) + 0.3 * Math.sin(3 * p)), 0, 0.5); ajouter(b, cloche(260, 0.3, BOIS, 0.05, { frappe: 0.4 }), 0.5 + 0.02 * r(), 0.7); return salle(passeBas(b, () => 2400), 0.16, 0.74, 0.3); };
const note = () => { const b = buf(1.4); ajouter(b, cloche(587.3, 1.3, VERRE, 0.34, { frappe: 0.04 }), 0, 0.7); ajouter(b, cloche(880, 1.1, VERRE, 0.26, { frappe: 0 }), 0.16, 0.4); return salle(b, 0.4, 0.88, 0.7); };
const clapot = (g: number, D: number, clair: number) => { const b = buf(D), r = rng(g); ajouter(b, bande(D, g + 1, (t) => clair * (0.6 + 0.6 * cl(D, t)), 0.6, (t) => cl(D * 0.95, t) ** 1.5), 0, 0.8); for (let i = 0; i < 22 * D; i++) ajouter(b, goutte(500 + 1500 * r(), 0.03 + 0.04 * r()), D * (0.2 + 0.7 * r()), 0.06 + 0.14 * r()); return fondu(b, 0.03, 0.25); };
const mouette = (g: number, h: number) => { const b = buf(1.5), r = rng(g); for (let i = 0; i < 3; i++) { const d = 0.3 - 0.03 * i, f = h * (1 + 0.1 * r()); ajouter(b, osc(d, (t) => f * (1 + 0.28 * cl(d, t) - 0.22 * (t / d)), (t) => cl(d, t) ** 0.9 * (1 - 0.24 * i), (p) => Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0.02 + i * 0.4); } return salle(passeBas(b, () => 3200), 0.4, 0.84, 0.7); };
/** La lampe-tempête se balance : l'anse grince, deux petits tintements. */
const balance = () => { const b = buf(1.5); for (const [t0, h] of [[0, 1], [0.7, 0.8]]) { ajouter(b, osc(0.32, (t) => 1150 * h + 240 * Math.sin(t * 16), (t) => cl(0.32, t) ** 1.6 * 0.3, (p) => Math.sin(p) + 0.4 * Math.sin(2.01 * p)), t0); ajouter(b, cloche(1760 * h, 0.5, METAL, 0.08, { frappe: 0.2 }), t0 + 0.3, 0.32); } return salle(b, 0.2, 0.78, 0.4); };
const tape = () => { const b = buf(0.22); ajouter(b, osc(0.07, () => 310, (t) => att(t, 0.001) * expo(t, 0.014)), 0); ajouter(b, bruit(0.05, 71, () => 2600, (t) => expo(t, 0.008)), 0, 0.7); ajouter(b, cloche(1980, 0.12, METAL, 0.02, { frappe: 0 }), 0.012, 0.22); return fondu(b, 0.001, 0.05); };
const gresille = () => { const D = 0.7, b = buf(D), r = rng(73); for (let i = 0; i < 16; i++) ajouter(b, bruit(0.018, 74 + i, () => 5200, (t) => expo(t, 0.004)), D * 0.9 * r(), 0.2 + 0.5 * r()); ajouter(b, osc(D, () => 120, (t) => 0.12 * (Math.sin(t * 90) > 0 ? 1 : 0.2), (p) => Math.sign(Math.sin(p)) * 0.5), 0, 0.4); return fondu(passeBas(b, () => 5200), 0.01, 0.1); };
const porte = () => { const b = buf(1.1); ajouter(b, osc(0.8, (t) => 240 + 170 * lisse(t / 0.8) + 24 * Math.sin(t * 21), (t) => cl(0.8, t) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 31 * t)), (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0, 0.5); ajouter(b, cloche(150, 0.3, BOIS, 0.05, { frappe: 0.5 }), 0.78, 0.7); return salle(passeBas(b, () => 2600), 0.2, 0.76, 0.3); };
const sable = (g: number, v = 1) => { const b = buf(0.32); ajouter(b, bande(0.2, g, (t) => 1500 * v - 2500 * t, 0.6, (t) => cl(0.2, t) ** 1.2), 0, 0.8); ajouter(b, bande(0.14, g + 1, () => 2700, 0.7, (t) => cl(0.14, t) ** 1.6), 0.14, 0.4); ajouter(b, osc(0.1, () => 92, (t) => att(t, 0.004) * expo(t, 0.03)), 0.01, 0.5); return fondu(b, 0.004, 0.06); };

// ------------------------------------------------------------------ Le bond
const course = (g: number) => { const b = buf(0.24); ajouter(b, bande(0.14, g, (t) => 2300 - 5000 * t, 0.5, (t) => att(t, 0.01) * expo(t, 0.05)), 0); ajouter(b, osc(0.08, () => 108, (t) => att(t, 0.002) * expo(t, 0.022)), 0, 0.8); for (let i = 0; i < 6; i++) ajouter(b, bruit(0.01, g + 3 + i, () => 5600, (t) => expo(t, 0.002)), 0.07 + 0.02 * i, 0.22); return fondu(b, 0.002, 0.05); };
const bond = () => { const D = 0.9, b = buf(D); ajouter(b, bande(D, 81, (t) => 420 + 1900 * lisse(t / 0.55), 0.6, (t) => cl(D, t) ** 1.7), 0); ajouter(b, osc(D, (t) => 196 + 200 * lisse(t / 0.6), (t) => cl(D, t) ** 2 * 0.3), 0); return fondu(b, 0.02, 0.15); };
function rire(g: number, h: number) { const b = buf(1.5), r = rng(g); for (let i = 0; i < 7; i++) { const d = 0.105, f = h + 40 * r(); ajouter(b, chant((t) => f * (1.2 - 0.05 * i) * (1 - 0.18 * (t / d)), d, "ah", { souffle: 0.12, amp: (t) => cl(d, t) ** 0.7, vib: 0 }), 0.03 + i * 0.165, 0.9 - 0.09 * i); } return salle(b, 0.18, 0.76, 0.4); }
const aile = () => { const b = buf(0.9); for (let i = 0; i < 4; i++) ajouter(b, bande(0.16, 85 + i, (t) => 700 + 700 * cl(0.16, t), 0.6, (t) => cl(0.16, t) ** 1.4), i * 0.2, 0.8 - 0.12 * i); return fondu(b, 0.01, 0.1); };
const chaud = () => salle(accord(2.6, [[146.8, 0.6, 0], [220, 0.5, 0], [293.7, 0.4, 0], [370, 0.26, 0], [440, 0.18, 0]], 0.7, 1.4), 0.45, 0.9, 0.7);
const epaule = () => { const b = buf(0.4); ajouter(b, osc(0.1, () => 130, (t) => att(t, 0.003) * expo(t, 0.028)), 0.02); ajouter(b, bande(0.3, 91, (t) => 700 + 500 * cl(0.3, t), 0.6, (t) => cl(0.3, t) ** 1.5), 0, 0.6); return fondu(b, 0.005, 0.08); };

// ------------------------------------------------------------------ Le récit : l'autre côté de la dune
const rafale = (g: number, D: number) => { const b = buf(D), v = vent(D, g, 420); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = v[i] * cl(D, t) ** 1.2; } ajouter(b, bande(D, g + 1, (t) => 500 + 900 * cl(D, t), 1.4, (t) => cl(D, t) ** 2), 0, 0.5); return fondu(b, 0.05, 0.25); };
/** La coque qui travaille et cède : du bois, seulement du bois. */
function craque() { const b = buf(1.4), r = rng(101); ajouter(b, osc(0.6, (t) => 130 + 60 * (t / 0.6) + 14 * Math.sin(t * 30), (t) => cl(0.6, t) ** 1.2 * (0.5 + 0.5 * Math.sign(Math.sin(TAU * (24 + 30 * t) * t))), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p)), 0, 0.5); for (const [t0, f, v] of [[0.52, 210, 1], [0.58, 320, 0.8], [0.66, 180, 0.7], [0.8, 410, 0.4], [0.95, 270, 0.3]]) { ajouter(b, cloche(f, 0.3, BOIS, 0.05, { frappe: 0.6 }), t0, v); ajouter(b, bruit(0.05, 103 + f, () => 3200, (t) => expo(t, 0.008)), t0, 0.5 * v); } void r; return salle(passeBas(b, () => 3400), 0.2, 0.78, 0.4); }
const tonne = () => { const D = 2.6, b = buf(D); ajouter(b, bande(D, 107, (t) => 190 - 60 * (t / D), 0.5, (t) => lisse(t / 0.12) * expo(Math.max(0, t - 0.2), 0.8) * (0.7 + 0.3 * Math.sin(t * 13))), 0); return salle(b, 0.4, 0.9, 0.6); };
const grosse = (g: number, D: number) => { const b = buf(D), r = rng(g); ajouter(b, bande(D, g + 1, (t) => 320 + 1500 * cl(D, t) ** 1.6, 0.45, (t) => lisse(t / (D * 0.35)) * (1 - lisse((t - D * 0.45) / (D * 0.55)))), 0); ajouter(b, osc(D, (t) => 66 - 10 * (t / D), (t) => cl(D, t) ** 1.4 * 0.7), 0); for (let i = 0; i < 30; i++) ajouter(b, goutte(420 + 900 * r(), 0.04), D * (0.4 + 0.5 * r()), 0.07 + 0.09 * r()); return fondu(b, 0.05, 0.3); };

// ------------------------------------------------------------------ L'eau, une marche à chaque pas
const marche = (f: number) => { const D = 1.0, b = buf(D), r = rng(Math.round(f)); ajouter(b, osc(D, (t) => f * (1 + 0.5 * lisse(t / 0.45)), (t) => lisse(t / 0.12) * (1 - lisse((t - 0.4) / 0.5)) * 0.7), 0); ajouter(b, bande(D, 121, (t) => 420 + 700 * lisse(t / 0.5), 0.6, (t) => cl(0.9, t) ** 1.3), 0, 0.7); for (let i = 0; i < 16; i++) ajouter(b, goutte(300 + 700 * r(), 0.05), 0.1 + 0.6 * r(), 0.12 + 0.14 * r()); return salle(b, 0.2, 0.8, 0.4); };
const reflux = () => { const D = 2.1, b = buf(D), r = rng(131); ajouter(b, bande(D, 132, (t) => 1100 + 2400 * (t / D), 0.5, (t) => lisse(t / 0.3) * (1 - lisse((t - 0.6) / 1.4))), 0, 0.8); for (let i = 0; i < 60; i++) ajouter(b, bruit(0.012, 133 + i, () => 6000, (t) => expo(t, 0.003)), D * 0.9 * r(), 0.12 + 0.14 * r()); return fondu(b, 0.02, 0.3); };
/** Un hiver de plus : un souffle au carreau, une note ; la note descend un peu à chaque hiver. */
const hiver = (i: number) => { const D = 0.6, f = [494, 466, 440, 392, 370, 330, 294][i], b = buf(D); ajouter(b, bande(D, 141 + i, (t) => 500 + 1500 * cl(D, t), 0.5, (t) => cl(D, t) ** 1.8), 0, 0.7); ajouter(b, cloche(f, 0.55, VERRE, 0.16, { frappe: 0 }), 0.06, 0.34); ajouter(b, osc(D, () => f / 2, (t) => cl(D, t) ** 1.6), 0, 0.16); return salle(b, 0.35, 0.84, 0.5); };
/** Il appelle : un long « oh » sans mot, que le vent mange. */
const appel = (loin: boolean) => { const D = 1.5, b = buf(D); ajouter(b, chant((t) => 196 * (1 + 0.26 * lisse(t / 0.3) - 0.1 * lisse((t - 0.8) / 0.6)), D, "oh", { souffle: 0.18, amp: (t) => lisse(t / 0.1) * (1 - lisse((t - 0.7) / 0.75)), vib: 0.01 }), 0); if (loin) return salle(passeBas(passeHaut(b, 260), () => 900), 0.7, 0.9, 1.0); return salle(passeBas(b, () => 2600), 0.35, 0.86, 0.6); };

// ------------------------------------------------------------------ L'aube, le dernier soir
const aube = () => { const b = accord(4.2, [[110, 0.5, 0], [164.8, 0.45, 0.1], [220, 0.42, 0.3], [277.2, 0.34, 0.6], [329.6, 0.3, 0.9], [440, 0.22, 1.3], [554.4, 0.14, 1.7]], 0.9, 1.9); ajouter(b, bande(4.0, 151, (t) => 900 + 2600 * (t / 4), 0.6, (t) => cl(4, t) ** 1.6), 0, 0.16); return salle(b, 0.45, 0.9, 0.8); };
const foule = () => { const D = 1.5, b = buf(D), r = rng(161); for (let i = 0; i < 18; i++) { const d = 0.7 + 0.5 * r(), f = 170 + 260 * r(); ajouter(b, chant((t) => f * (1 + 0.12 * cl(d, t)), d, "oh", { souffle: 0.3, amp: (t) => cl(d, t) ** 1.4, vib: 0.004 }), 0.25 * r(), 0.14); } return salle(passeBas(b, () => 2400), 0.3, 0.84, 0.5); };
const oiseaux = () => { const b = buf(2.0), r = rng(171); for (let i = 0; i < 12; i++) { const f = 2300 + 1300 * r(), d = 0.06 + 0.06 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.25 * Math.sin((t / d) * PI)), (t) => cl(d, t) ** 1.3), 0.05 + 0.14 * i + 0.05 * r(), 0.3 + 0.4 * r()); } return salle(b, 0.3, 0.82, 0.5); };
const tasse = (f: number) => { const b = buf(0.6); ajouter(b, cloche(f, 0.4, FAIENCE, 0.05, { frappe: 0.4 }), 0); ajouter(b, osc(0.1, () => 150, (t) => att(t, 0.001) * expo(t, 0.02)), 0, 0.6); return salle(b, 0.16, 0.74, 0.3); };
const vapeur = () => { const D = 1.8, b = buf(D); ajouter(b, bande(D, 181, (t) => 3400 - 1500 * (t / D), 0.5, (t) => cl(D, t) ** 1.4), 0); return fondu(b, 0.05, 0.3); };
const gorgee = () => { const b = buf(0.5); ajouter(b, bande(0.22, 183, (t) => 1400 + 1500 * (t / 0.22), 1.2, (t) => cl(0.22, t) ** 1.2), 0, 0.6); ajouter(b, osc(0.08, (t) => 210 + 900 * t, (t) => att(t, 0.004) * expo(t, 0.02)), 0.3); return fondu(b, 0.005, 0.08); };
/** La dernière note : l'accord de la lampe, qui reste. */
const final = () => { const b = accord(5.6, [[146.8, 0.5, 0], [220, 0.44, 0.1], [293.7, 0.36, 0.2], [370, 0.28, 0.32], [440, 0.22, 0.46], [587.3, 0.14, 0.62], [880, 0.05, 0.8]], 0.8, 2.6); return salle(b, 0.5, 0.92, 1.0); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
function houle(g: number, v: number, n: number, clair: number) { const b = periodique(bruit(T8, g, () => clair, () => 1), (x) => passeBas(x, () => clair)), bas = periodique(bruit(T8, g + 1, () => 420, () => 1), (x) => passeBas(x, () => 360)); for (let i = 0; i < b.length; i++) { const t = i / SR, w = 0.5 + 0.5 * Math.sin(TAU * (n / T8) * t), x = 0.5 + 0.5 * Math.sin(TAU * (n / T8) * t - 0.9); b[i] = v * (b[i] * (0.12 + 0.88 * w ** 3) * 0.7 + bas[i] * (0.4 + 0.6 * x) * 1.1); } return b; }
const semer = (b: Float32Array, g: number, n: number, f0: number, f1: number, v: number) => { const r = rng(g); for (let i = 0; i < n; i++) dans(b, goutte(f0 + (f1 - f0) * r(), 0.04 + 0.05 * r()), T8 * r(), v * (0.4 + 0.6 * r())); return b; };
const ajout = (b: Float32Array, a: Float32Array, v: number) => { for (let i = 0; i < b.length; i++) b[i] += a[i] * v; return b; };
/** La fête et la mer qui gronde devant tout le monde. */
const ambFete = () => semer(ajout(houle(201, 0.75, 2, 1500), murmure(T8, 203, 16), 0.24), 205, 50, 400, 1600, 0.12);
/** Tout est arrêté : presque rien. */
function ambFige() { const b = periodique(bruit(T8, 211, () => 5200, () => 0.3), (x) => passeHaut(x, 1800)); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= 0.24 + 0.1 * Math.sin(TAU * F8(0.25) * t); [[73.4, 0.13], [110, 0.09], [146.8, 0.05], [587.3, 0.012], [880, 0.008]].forEach(([f, a], j) => { b[i] += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.125 * (1 + (j % 3))) * t + j)); }); } return b; }
/** En haut de la dune : l'air dans les oyats, une planche qui travaille. */
const ambDune = () => { const b = vent(T8, 221, 520), h = periodique(bruit(T8, 223, () => 4200, () => 0.3), (x) => passeHaut(x, 2400)); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.6 + h[i] * (0.14 + 0.12 * Math.sin(TAU * F8(0.375) * t) * Math.sin(TAU * F8(0.125) * t)); } dans(b, cloche(210, 0.3, BOIS, 0.04, { frappe: 0.3 }), 3.3, 0.12); return b; };
/** Dans la cabane : le poêle qui ronfle et crépite, le vent dehors. */
const ambCabane = () => { const b = periodique(bruit(T8, 231, () => 240, () => 1), (x) => passeBas(x, () => 200)), v = vent(T8, 233, 300), r = rng(235); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.8 + v[i] * 0.2; for (let i = 0; i < 46; i++) dans(b, bruit(0.016, 236 + i, () => 3600, (t) => expo(t, 0.003)), T8 * r(), 0.1 + 0.3 * r() ** 2); return b; };
/** La nuit de la tempête, racontée : gros vent, pluie, la mer grave. */
const ambTempete = () => { const b = ajout(houle(241, 0.8, 2, 900), vent(T8, 243, 480), 0.6), p = periodique(bruit(T8, 245, () => 5200, () => 0.5), (x) => passeHaut(x, 1500)); return semer(ajout(b, p, 0.3), 247, 90, 900, 2600, 0.1); };
/** Les sept ans, là-haut : la mer très loin, le vent. */
const ambHaut = () => ajout(houle(251, 0.36, 2, 700), vent(T8, 253, 420), 0.5);
const ambMatin = () => { const b = ajout(houle(261, 0.4, 2, 1500), murmure(T8, 263, 20), 0.12); dans(b, oiseaux(), 1.2, 0.12); dans(b, oiseaux(), 5.2, 0.08); dans(b, mouette(265, 1040), 3.6, 0.08); return b; };
const ambSoir = () => semer(houle(271, 0.5, 1, 1300), 273, 46, 400, 1500, 0.13);

export function genererLonguemerDune(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("clic-1", clic(587.3), 0.55); S("clic-2", clic(587.3 * 1.002), 0.55); S("clic-3", clic(880), 0.55); S("main", laine(13, 0.6), 0.5); S("tourne", tourne(), 0.6); S("leve", leve()); S("cris", cris(), 0.65); S("lache", lache(), 0.6);
  S("cornet-1", cornet(301, 190), 0.6); S("cornet-2", cornet(311, 220), 0.6); S("cornet-3", cornet(321, 170), 0.6); S("cornet-4", cornet(331, 240), 0.55); S("arret", arret(), 0.65); S("vide", vide(), 0.6);
  S("cristal-1", cristal(1174.7), 0.5); S("cristal-2", cristal(1568), 0.5); S("cristal-3", cristal(1975.5), 0.45); S("revele", revele(), 0.6);
  S("planche", planche(), 0.6); S("note", note(), 0.5); S("clapot", clapot(63, 1.6, 2000), 0.6); S("mouette", mouette(65, 1040), 0.55); S("balance", balance(), 0.5); S("tape", tape(), 0.6); S("gresille", gresille(), 0.45); S("retient", souffle(75, 1.0), 0.5); S("porte", porte(), 0.6);
  S("bois-1", pas(77, 118, 1700), 0.6); S("bois-2", pas(79, 106, 1500), 0.6); S("sable-1", sable(31), 0.6); S("sable-2", sable(35), 0.6); S("souffle", souffle(47, 0.9), 0.5); S("souffle-2", souffle(49, 1.3), 0.5); S("laine", laine(43, 0.9), 0.5);
  S("course-1", course(83), 0.6); S("course-2", course(93), 0.6); S("bond", bond(), 0.6); S("rire", rire(201, 430), 0.6); S("rire-papa", rire(203, 165), 0.55); S("aile", aile(), 0.5); S("chaud", chaud(), 0.55); S("epaule", epaule(), 0.55);
  S("rafale", rafale(95, 2.0), 0.6); S("rafale-2", rafale(97, 2.8), 0.6); S("craque", craque(), 0.65); S("tonne", tonne(), 0.6); S("vague-1", grosse(111, 2.2), 0.65); S("vague-2", grosse(115, 2.8), 0.65);
  S("marche-1", marche(98), 0.65); S("marche-2", marche(116), 0.65); S("marche-3", marche(138), 0.65); S("touche", clapot(125, 1.2, 1500), 0.6); S("reflux", reflux(), 0.6);
  for (let i = 0; i < 7; i++) S(`hiver-${i + 1}`, hiver(i), 0.55);
  S("appel", appel(false), 0.6); S("appel-loin", appel(true), 0.5); S("aube", aube(), 0.6); S("foule", foule(), 0.55); S("oiseaux", oiseaux(), 0.45);
  S("tasse-1", tasse(1420), 0.6); S("tasse-2", tasse(1240), 0.6); S("tasse-3", tasse(1580), 0.6); S("vapeur", vapeur(), 0.4); S("gorgee", gorgee(), 0.45); S("final", final(), 0.55);
  S("amb-fete", ambFete(), 0.5); S("amb-fige", ambFige(), 0.42); S("amb-dune", ambDune(), 0.45); S("amb-cabane", ambCabane(), 0.45); S("amb-tempete", ambTempete(), 0.5); S("amb-haut", ambHaut(), 0.45); S("amb-matin", ambMatin(), 0.45); S("amb-soir", ambSoir(), 0.45);
}
