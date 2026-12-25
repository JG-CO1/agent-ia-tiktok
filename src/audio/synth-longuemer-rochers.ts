/**
 * Bruitages du lieu « rochers » (longue-mer : la mer plate du matin, sept ans sur un rocher, puis « retourne-toi ») : 100 % synthétisés,
 * déterministes, AUCUN mot, aucun échantillon externe.
 *   Le matin : clapotis, crabe, mouette, sable-1, sable-2, aiguilles, roche-1, roche-2, patere, laine, souffle.
 *   Les soirs : soir-1/2/3 (une lumière chasse l'autre), craie (une marque sur la pierre).   Le thé : osier, bouchon, verse-1, verse-2, tasse-1, tasse-2, vapeur.
 *   L'hiver : bonnet, neige-1.   La colère : lance, plouf, montee.
 *   La mer arrêtée : cristal-1/2/3, vide, chute, casse, perle, tourne, lampe, foule, retombe, vague, reflux, bisou, rire, chaud.
 *   Boucles (8 s, sans raccord) : amb-plat, amb-maison, amb-rochers, amb-hiver, amb-fige, amb-douce.
 * Générés dans video/public/sfx/longuemer-rochers/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, chant, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const FAIENCE: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.5], [4.25, 0.35, 0.3], [6.63, 0.2, 0.2]];
const VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]];
const goutte = (f: number, d = 0.07, m = 1.3) => osc(d, (t) => f * (1 + m * (t / d) ** 1.6), (t) => att(t, 0.002) * expo(t, d * 0.3));

// ------------------------------------------------------------------ Le matin d'après
/** Une vaguelette qui vient et s'en va : souffle clair, bulles minuscules. */
function clapotis(g: number, D: number, clair: number) { const b = buf(D), r = rng(g); ajouter(b, bande(D, g + 1, (t) => clair * (0.6 + 0.6 * cl(D, t)), 0.6, (t) => cl(D * 0.95, t) ** 1.5), 0, 0.8); for (let i = 0; i < 22 * D; i++) ajouter(b, goutte(600 + 1500 * r(), 0.03 + 0.04 * r()), D * (0.2 + 0.7 * r()), 0.06 + 0.14 * r()); return fondu(b, 0.03, 0.25); }
const crabe = () => { const b = buf(0.8), r = rng(13); for (let i = 0; i < 12; i++) ajouter(b, bruit(0.02, 14 + i, () => 4200, (t) => expo(t, 0.004)), 0.05 * i + 0.02 * r(), 0.4 + 0.5 * r()); return fondu(b, 0.002, 0.08); };
const mouette = (g: number, h: number) => { const b = buf(1.5), r = rng(g); for (let i = 0; i < 3; i++) { const d = 0.3 - 0.03 * i, f = h * (1 + 0.1 * r()); ajouter(b, osc(d, (t) => f * (1 + 0.28 * cl(d, t) - 0.22 * (t / d)), (t) => cl(d, t) ** 0.9 * (1 - 0.24 * i), (p) => Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0.02 + i * 0.4); } return salle(passeBas(b, () => 3200), 0.4, 0.84, 0.7); };
/** Un pas dans le sable : deux froissements, un petit choc sourd. */
const sable = (g: number) => { const b = buf(0.32); ajouter(b, bande(0.2, g, (t) => 1500 - 2500 * t, 0.6, (t) => cl(0.2, t) ** 1.2), 0, 0.8); ajouter(b, bande(0.14, g + 1, () => 2700, 0.7, (t) => cl(0.14, t) ** 1.6), 0.14, 0.4); ajouter(b, osc(0.1, () => 92, (t) => att(t, 0.004) * expo(t, 0.03)), 0.01, 0.5); return fondu(b, 0.004, 0.06); };
const roche = (g: number, f: number) => { const b = buf(0.3); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.001) * expo(t, 0.02)), 0); ajouter(b, bruit(0.14, g, (t) => 2600 * expo(t, 0.05) + 700, (t) => att(t, 0.001) * expo(t, 0.024) * 0.9), 0); ajouter(b, bruit(0.09, g + 1, () => 3800, (t) => cl(0.09, t) ** 2 * 0.3), 0.1); return salle(b, 0.12, 0.7, 0.2); };
/** Deux aiguilles de bois que l'on couche sur une caisse : l'une, puis l'autre, elles roulent un peu, et s'arrêtent. */
function aiguilles() { const b = buf(1.3); for (const [t0, f, v] of [[0, 1350, 1], [0.09, 1540, 0.8], [0.27, 1290, 0.36], [0.4, 1500, 0.22], [0.49, 1310, 0.12]]) { ajouter(b, cloche(f, 0.16, BOIS, 0.02, { frappe: 0.4 }), t0, v); ajouter(b, cloche(230, 0.18, BOIS, 0.034, { frappe: 0.3 }), t0, 0.5 * v); } return salle(b, 0.14, 0.74, 0.3); }
/** La patère qui bascule, l'écharpe qui glisse. */
function patere() { const b = buf(1.1); ajouter(b, cloche(320, 0.2, BOIS, 0.04, { frappe: 0.4 }), 0.12, 0.6); ajouter(b, cloche(280, 0.2, BOIS, 0.03, { frappe: 0.3 }), 0.26, 0.3); ajouter(b, bande(0.8, 41, (t) => 600 + 1300 * cl(0.8, t), 0.6, (t) => cl(0.8, t) ** 1.3), 0, 0.8); return salle(b, 0.16, 0.7, 0.3); }
const laine = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 480 + 950 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.15); };
const souffle = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 620 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 2), 0); return fondu(b, 0.02, 0.1); };

// ------------------------------------------------------------------ Les soirs qui passent
/** Une lumière chasse l'autre : un souffle d'air qui passe, et une note ronde très douce, un peu plus haute à chaque fois. */
const soir = (g: number, f: number) => { const D = 0.7, b = buf(D); ajouter(b, bande(D, g, (t) => 400 + 1700 * cl(D, t), 0.5, (t) => cl(D, t) ** 1.8), 0, 0.8); ajouter(b, cloche(f, 0.6, VERRE, 0.16, { frappe: 0 }), 0.1, 0.3); ajouter(b, osc(D, () => f / 2, (t) => cl(D, t) ** 1.6), 0, 0.18); return salle(b, 0.35, 0.84, 0.6); };
/** Une marque à la craie sur la pierre : un trait, et la main qui s'arrête. */
const craie = (g: number) => { const b = buf(0.34), r = rng(g); ajouter(b, bande(0.2, g, (t) => 2700 + 1600 * (t / 0.2), 0.9, (t) => cl(0.2, t) ** 0.7 * (0.6 + 0.4 * Math.sin(TAU * 60 * t + 2 * r()))), 0); ajouter(b, bruit(0.03, g + 1, () => 3000, (t) => expo(t, 0.005)), 0.19, 0.5); return fondu(b, 0.003, 0.06); };

// ------------------------------------------------------------------ Les deux tasses
const osier = () => { const b = buf(0.8), r = rng(61); for (let i = 0; i < 13; i++) ajouter(b, osc(0.05, () => 500 + 500 * r(), (t) => cl(0.05, t) ** 1.4, (p) => Math.sign(Math.sin(p)) * 0.25 + Math.sin(p)), 0.05 * i + 0.02 * r(), 0.2 + 0.4 * r()); return fondu(passeBas(b, () => 2600), 0.005, 0.1); };
const bouchon = () => { const b = buf(0.7); ajouter(b, bande(0.3, 63, (t) => 900 + 1200 * (t / 0.3), 0.8, (t) => cl(0.3, t) * (0.6 + 0.4 * Math.sin(TAU * 22 * t))), 0, 0.5); ajouter(b, osc(0.1, (t) => 420 + 900 * t, (t) => att(t, 0.002) * expo(t, 0.022)), 0.32); ajouter(b, bande(0.2, 65, () => 3000, 0.6, (t) => expo(t, 0.05)), 0.33, 0.3); return salle(b, 0.12, 0.7, 0.2); };
/** Le thé versé dans la faïence : un filet dont la note monte à mesure que la tasse se remplit. */
function verse(g: number, D: number, h: number) { const b = buf(D), r = rng(g), env = (t: number) => lisse(t / 0.08) * (1 - lisse((t - D + 0.16) / 0.16)); ajouter(b, bande(D, g + 1, (t) => h * (620 + 900 * (t / D) ** 1.4), 1.6, (t) => env(t) * (0.75 + 0.25 * Math.sin(TAU * 13 * t + 3 * Math.sin(t * 9)))), 0, 0.9); for (let i = 0; i < 60 * D; i++) { const u = r() * D; ajouter(b, goutte(h * (420 + 900 * (u / D) + 260 * r()), 0.03 + 0.035 * r(), 0.8), u, 0.16 * env(u) * (0.4 + 0.6 * r())); } return salle(b, 0.1, 0.66, 0.2); }
const tasse = (f: number) => { const b = buf(0.6); ajouter(b, cloche(f, 0.4, FAIENCE, 0.05, { frappe: 0.4 }), 0); ajouter(b, osc(0.1, () => 150, (t) => att(t, 0.001) * expo(t, 0.02)), 0, 0.6); return salle(b, 0.16, 0.74, 0.3); };
/** La vapeur de la seconde tasse, qui s'éteint toute seule : un souffle à peine, qui descend jusqu'à rien. */
const vapeur = () => { const D = 2.2, b = buf(D); ajouter(b, bande(D, 71, (t) => 3800 - 2500 * lisse(t / D), 0.5, (t) => lisse(t / 0.3) * (1 - lisse((t - 0.4) / (D - 0.4))) ** 1.4), 0); ajouter(b, osc(D, (t) => 392 - 60 * lisse(t / D), (t) => lisse(t / 0.4) * (1 - lisse((t - 0.6) / (D - 0.6))) * 0.16), 0); return salle(b, 0.3, 0.84, 0.5); };

// ------------------------------------------------------------------ La colère, et l'eau qui monte
const lance = () => { const b = buf(0.5); ajouter(b, bande(0.4, 81, (t) => 500 + 2300 * cl(0.4, t), 0.8, (t) => cl(0.4, t) ** 2.2), 0); return fondu(b, 0.01, 0.08); };
function plouf() { const b = buf(1.2), r = rng(83); ajouter(b, bruit(0.2, 84, (t) => 900 + 3600 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.04)), 0, 0.9); ajouter(b, osc(0.3, (t) => 190 * (0.6 + 1.5 * (t / 0.3)), (t) => att(t, 0.004) * expo(t, 0.06)), 0.03, 1); for (let i = 0; i < 24; i++) ajouter(b, goutte(700 + 1500 * r(), 0.03 + 0.04 * r()), 0.12 + 0.7 * Math.sqrt(r()), 0.08 + 0.18 * r()); return salle(b, 0.22, 0.78, 0.4); }
/** L'eau qui monte sans bruit autour du rocher : une note grave qui s'élargit, un filet d'eau. */
function montee() { const D = 4.2, b = buf(D), r = rng(91); for (const [f, a] of [[55, 0.9], [82.4, 0.5], [110, 0.24]]) ajouter(b, osc(D, (t) => f * (1 + 0.03 * (t / D)), (t) => lisse(t / 2.4) * (1 - lisse((t - 3.5) / 0.7)) * a), 0); ajouter(b, bande(D, 92, (t) => 420 + 500 * (t / D), 0.6, (t) => lisse(t / 1.6) * (1 - lisse((t - 3.4) / 0.8)) * 0.8), 0); for (let i = 0; i < 30; i++) ajouter(b, goutte(240 + 320 * r(), 0.09), 0.5 + 3.1 * r(), 0.08 + 0.1 * r()); return salle(b, 0.25, 0.84, 0.5); }

// ------------------------------------------------------------------ La mer arrêtée
/** Une goutte suspendue qui tinte : verre très fin. */
const cristal = (f: number) => { const b = buf(1.1); ajouter(b, cloche(f, 1.0, VERRE, 0.3, { frappe: 0.05 }), 0, 0.8); ajouter(b, cloche(f * 1.498, 0.8, VERRE, 0.2, { frappe: 0 }), 0.07, 0.3); return salle(b, 0.5, 0.88, 0.8); };
/** Le vide : un grand souffle retenu, une note très basse. */
const vide = () => { const b = buf(2.0); ajouter(b, osc(1.8, (t) => 52 - 6 * t, (t) => lisse(t / 0.1) * expo(t, 0.6)), 0); ajouter(b, bande(1.4, 101, (t) => 900 - 500 * (t / 1.4), 0.5, (t) => cl(1.4, t) ** 2), 0, 0.4); return salle(b, 0.4, 0.88, 0.8); };
/** La tasse qui tombe au ralenti : l'air qui s'étire vers le grave. */
const chute = () => { const D = 1.1, b = buf(D); ajouter(b, osc(D, (t) => 640 - 380 * lisse(t / D), (t) => lisse(t / 0.3) * (1 - lisse((t - D + 0.12) / 0.12)) * 0.5, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); ajouter(b, bande(D, 103, (t) => 1800 - 1200 * (t / D), 0.6, (t) => (t / D) ** 1.4 * (1 - lisse((t - D + 0.1) / 0.1))), 0, 0.7); return fondu(b, 0.02, 0.06); };
/** La faïence qui se casse en quelques gros morceaux ; un éclat tourne et s'arrête. */
function casse() { const b = buf(1.7), r = rng(107); ajouter(b, bruit(0.12, 108, (t) => 6200 * expo(t, 0.05) + 1200, (t) => att(t, 0.0005) * expo(t, 0.02)), 0, 0.9); for (const [t0, f, v] of [[0, 1180, 1], [0.012, 1610, 0.8], [0.03, 2240, 0.6], [0.09, 1420, 0.5], [0.17, 1960, 0.4]]) ajouter(b, cloche(f, 0.5, FAIENCE, 0.06, { frappe: 0.5 }), t0, v); let t0 = 0.36; for (let i = 0; i < 12; i++) { ajouter(b, cloche(1700 + 60 * r(), 0.1, FAIENCE, 0.014, { frappe: 0.3 }), t0, 0.36 * 0.86 ** i); t0 += 0.085 * 0.9 ** i; } return salle(b, 0.3, 0.84, 0.7); }
/** Une goutte de thé qui reste en l'air : elle sonne, et ne tombe pas. */
const perle = () => { const D = 2.4, b = buf(D); for (const [f, a] of [[587.3, 0.7], [880, 0.4], [1174.7, 0.22]]) ajouter(b, osc(D, (t) => f * (1 + 0.0015 * Math.sin(TAU * 4.4 * t)), (t) => lisse(t / 0.25) * expo(Math.max(0, t - 0.4), 0.7) * a), 0); ajouter(b, goutte(740, 0.09), 0.02, 0.6); return salle(b, 0.55, 0.9, 0.9); };
/** Elle se retourne : tissu, petits pas sur la pierre, sept ans de sel qui craquent un peu. */
function tourne() { const D = 5.6, b = buf(D), r = rng(113); ajouter(b, bande(D, 114, (t) => 420 + 620 * cl(D, t), 0.55, (t) => cl(D, t) ** 1.2 * (0.7 + 0.3 * Math.sin(TAU * 0.9 * t))), 0, 0.5); for (let i = 0; i < 8; i++) ajouter(b, roche(116 + 2 * i, 128 + 10 * r()), 0.5 + i * 0.52, 0.42 + 0.12 * r()); for (let i = 0; i < 16; i++) ajouter(b, bruit(0.02, 140 + i, () => 3400, (t) => expo(t, 0.004)), 0.3 + 4.6 * r(), 0.14 + 0.12 * r()); return salle(b, 0.22, 0.8, 0.5); }
/** Une lampe, tout là-haut, qui attend depuis sept ans : trois notes chaudes qui s'ouvrent. */
const lampe = () => { const D = 2.6, b = buf(D); [[220, 0], [277.2, 0.1], [329.6, 0.2], [440, 0.34], [659.3, 0.5]].forEach(([f, t0], i) => ajouter(b, osc(D - t0, (t) => f * (1 + 0.002 * Math.sin(TAU * 4.8 * t + i)), (t) => lisse(t / 0.5) * expo(Math.max(0, t - 0.7), 0.8) * (0.6 - 0.09 * i)), t0)); return salle(b, 0.5, 0.9, 0.9); };
/** La foule qui retient son souffle. */
const foule = () => { const D = 1.4, b = buf(D), r = rng(151); for (let i = 0; i < 14; i++) { const d = 0.5 + 0.4 * r(); ajouter(b, bande(d, 152 + i, (t) => 700 + 900 * r() + 600 * (t / d), 0.8, (t) => (t / d) ** 1.6 * (1 - lisse((t - d + 0.08) / 0.08))), 0.3 * r(), 0.3); } return salle(b, 0.25, 0.8, 0.4); };
/** La grande vague qui se défait, toute douce : un long souffle, des gouttes qui retombent, une nappe d'écume. */
function retombe() { const D = 3.8, b = buf(D), r = rng(171); ajouter(b, bande(D, 172, (t) => 1500 - 1100 * lisse(t / 2.6), 0.45, (t) => lisse(t / 0.5) * (1 - lisse((t - 1.6) / 2.1))), 0, 1); ajouter(b, osc(2.4, (t) => 74 - 14 * t, (t) => lisse(t / 0.4) * expo(Math.max(0, t - 0.6), 0.5) * 0.7), 0.3); ajouter(b, bande(2.2, 173, () => 4000, 0.7, (t) => cl(2.2, t) ** 1.4), 1.4, 0.4); for (let i = 0; i < 90; i++) { const u = 0.4 + 2.6 * r(); ajouter(b, goutte(700 + 2000 * r(), 0.03 + 0.04 * r()), u, (0.05 + 0.13 * r()) * (1 - u / 3.6)); } return salle(b, 0.28, 0.84, 0.7); }
const reflux = () => { const D = 1.9, b = buf(D), r = rng(181); ajouter(b, bande(D, 182, (t) => 1200 + 2400 * (t / D), 0.5, (t) => lisse(t / 0.25) * (1 - lisse((t - 0.5) / 1.3))), 0, 0.8); for (let i = 0; i < 60; i++) ajouter(b, bruit(0.012, 183 + i, () => 6000, (t) => expo(t, 0.003)), D * 0.9 * r(), 0.12 + 0.14 * r()); return fondu(b, 0.02, 0.3); };
const bisou = () => { const b = buf(0.3); ajouter(b, bande(0.08, 191, (t) => 1500 + 1700 * (t / 0.08), 1.2, (t) => (t / 0.08) ** 2), 0, 0.5); ajouter(b, osc(0.05, (t) => 900 + 9000 * t, (t) => att(t, 0.001) * expo(t, 0.01)), 0.08, 0.9); ajouter(b, bruit(0.03, 193, () => 4600, (t) => expo(t, 0.006)), 0.08, 0.5); return salle(b, 0.12, 0.66, 0.2); };
/** Un petit rire d'enfant, essoufflé, sans aucun mot. */
function rire() { const b = buf(1.5), r = rng(201); for (let i = 0; i < 7; i++) { const d = 0.105, f = 430 + 40 * r(); ajouter(b, chant((t) => f * (1.2 - 0.05 * i) * (1 - 0.18 * (t / d)), d, "ah", { souffle: 0.12, amp: (t) => cl(d, t) ** 0.7, vib: 0 }), 0.03 + i * 0.165, 0.9 - 0.09 * i); } return salle(b, 0.18, 0.76, 0.4); }
/** Trois personnes serrées : un accord chaud qui se pose. */
const chaud = () => { const D = 2.6, b = buf(D); [[146.8, 0.6], [220, 0.5], [293.7, 0.4], [370, 0.26], [440, 0.18]].forEach(([f, a], i) => ajouter(b, osc(D, (t) => f * (1 + 0.0015 * Math.sin(TAU * 4 * t + i)), (t) => lisse(t / 0.7) * (1 - lisse((t - 1.4) / 1.2)) * a), 0)); return salle(b, 0.45, 0.9, 0.7); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
/** Houle : `v` force, `n` vagues en 8 s, `clair` couleur de l'écume. */
function houle(g: number, v: number, n: number, clair: number) { const b = periodique(bruit(T8, g, () => clair, () => 1), (x) => passeBas(x, () => clair)), bas = periodique(bruit(T8, g + 1, () => 420, () => 1), (x) => passeBas(x, () => 360)); for (let i = 0; i < b.length; i++) { const t = i / SR, w = 0.5 + 0.5 * Math.sin(TAU * (n / T8) * t), x = 0.5 + 0.5 * Math.sin(TAU * (n / T8) * t - 0.9); b[i] = v * (b[i] * (0.12 + 0.88 * w ** 2.4) + bas[i] * (0.4 + 0.6 * x)); } return b; }
const semer = (b: Float32Array, g: number, n: number, f0: number, f1: number, v: number) => { const r = rng(g); for (let i = 0; i < n; i++) dans(b, goutte(f0 + (f1 - f0) * r(), 0.04 + 0.05 * r()), T8 * r(), v * (0.4 + 0.6 * r())); return b; };
/** La mer toute plate, comme si elle avait rien fait. */
const ambPlat = () => { const b = houle(301, 0.32, 1, 900); semer(b, 303, 34, 300, 900, 0.16); dans(b, mouette(305, 980), 5.0, 0.06); return b; };
/** L'entrée de la maison : l'air immobile, le bois, la mer derrière la porte. */
const ambMaison = () => { const b = houle(311, 0.3, 1, 380); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += 0.03 * Math.sin(TAU * F8(100) * t); } dans(b, cloche(180, 0.3, BOIS, 0.04, { frappe: 0.3 }), 2.2, 0.1); dans(b, cloche(240, 0.3, BOIS, 0.03, { frappe: 0.3 }), 6.1, 0.07); return b; };
/** Les rochers : la vague qui vient, claque un peu, ruisselle ; le vent. */
const ambRochers = () => { const b = houle(321, 0.62, 2, 1900), w = vent(T8, 323, 420); for (let i = 0; i < b.length; i++) b[i] += w[i] * 0.3; semer(b, 325, 70, 500, 2000, 0.16); return b; };
const ambHiver = () => { const b = vent(T8, 331, 340), h = houle(333, 0.3, 1, 700); for (let i = 0; i < b.length; i++) b[i] = b[i] * (0.75 + 0.25 * Math.sin(TAU * F8(0.25) * (i / SR))) + h[i]; return b; };
/** Tout est arrêté : presque rien ; un souffle haut, des gouttes de verre très loin, une note qui tient. */
function ambFige() { const b = periodique(bruit(T8, 341, () => 5200, () => 0.3), (x) => passeHaut(x, 1800)), r = rng(343); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= 0.3 + 0.12 * Math.sin(TAU * F8(0.25) * t); [[73.4, 0.13], [110, 0.09], [146.8, 0.05], [587.3, 0.014], [880, 0.009]].forEach(([f, a], j) => { b[i] += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.125 * (1 + (j % 3))) * t + j)); }); } for (let k = 0; k < 11; k++) dans(b, cristal([1174.7, 1318.5, 1760, 1975.5, 2349.3][Math.floor(5 * r())]), T8 * r(), 0.04 + 0.05 * r()); return b; }
/** La mer redevenue douce, la ville derrière qui respire. */
const ambDouce = () => { const b = houle(351, 0.5, 2, 1300), m = murmure(T8, 353, 10); for (let i = 0; i < b.length; i++) b[i] += m[i] * 0.14; semer(b, 355, 40, 400, 1500, 0.12); return b; };

export function genererLonguemerRochers(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("clapotis", clapotis(11, 1.6, 2100), 0.6); S("vague", clapotis(17, 2.0, 1500), 0.65); S("crabe", crabe(), 0.4); S("mouette", mouette(21, 1040), 0.6); S("mouette-2", mouette(27, 900), 0.6);
  S("sable-1", sable(31), 0.6); S("sable-2", sable(35), 0.6); S("roche-1", roche(37, 150), 0.65); S("roche-2", roche(39, 132), 0.65);
  S("aiguilles", aiguilles(), 0.65); S("patere", patere(), 0.6); S("laine", laine(43, 0.9), 0.5); S("laine-2", laine(45, 1.3), 0.5); S("souffle", souffle(47, 0.9), 0.5); S("souffle-2", souffle(49, 1.3), 0.5);
  S("soir-1", soir(51, 392), 0.55); S("soir-2", soir(53, 440), 0.55); S("soir-3", soir(55, 494), 0.55); S("craie", craie(57), 0.5); S("craie-2", craie(59), 0.5);
  S("osier", osier(), 0.55); S("bouchon", bouchon(), 0.6); S("verse-1", verse(67, 0.75, 1), 0.6); S("verse-2", verse(69, 0.75, 1.12), 0.6); S("tasse-1", tasse(1420), 0.6); S("tasse-2", tasse(1240), 0.6); S("vapeur", vapeur(), 0.45);
  S("bonnet", laine(73, 0.6), 0.5); S("lance", lance(), 0.55); S("plouf", plouf(), 0.65); S("montee", montee(), 0.65);
  S("cristal-1", cristal(1174.7), 0.5); S("cristal-2", cristal(1568), 0.5); S("cristal-3", cristal(1975.5), 0.45); S("vide", vide(), 0.65); S("chute", chute(), 0.6); S("casse", casse(), 0.7); S("perle", perle(), 0.55);
  S("tourne", tourne(), 0.6); S("lampe", lampe(), 0.6); S("foule", foule(), 0.55); S("retombe", retombe()); S("reflux", reflux(), 0.6); S("bisou", bisou(), 0.6); S("rire", rire(), 0.6); S("chaud", chaud(), 0.55);
  S("amb-plat", ambPlat(), 0.5); S("amb-maison", ambMaison(), 0.45); S("amb-rochers", ambRochers(), 0.5); S("amb-hiver", ambHiver(), 0.5); S("amb-fige", ambFige(), 0.45); S("amb-douce", ambDouce(), 0.5);
}
