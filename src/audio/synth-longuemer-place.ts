/**
 * Bruitages du lieu « place » (longue-mer : le facteur et sa fontaine, madame Perle et son écharpe, les fenêtres percées) : 100 % synthétisés,
 * déterministes, AUCUN mot, aucun échantillon externe.
 *   Fontaine : heurt, plouf-1, plouf-2, retombe, canard, papiers, parapluie, gouttes, casquette.   Pas : pas-1, pas-2.
 *   Madame Perle : tic-1, tic-2, maille, laine, banc, voile, mat, mouette.   Glaces : glisse, boule-1, boule-2, boule-3.
 *   Nuit : reflet-1/2/3, sourd, tourne, tourne-foule, souffle.   Aujourd'hui : briques, briques-2, volets, rire-1, rire-2, mains.
 *   Boucles (8 s, sans raccord) : amb-port, amb-fontaine, amb-vent, amb-neige, amb-soir, amb-nuit, amb-jour.
 * Générés dans video/public/sfx/longuemer-place/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, chant, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const LAITON: Partiel[] = [[1, 1, 1], [2.01, 0.42, 0.6], [2.98, 0.3, 0.42], [5.1, 0.16, 0.2]];

// ------------------------------------------------------------------ L'eau
/** Une bulle ou une goutte : sinus qui monte en se refermant. */
const goutte = (f: number, d = 0.07, m = 1.3) => osc(d, (t) => f * (1 + m * (t / d) ** 1.6), (t) => att(t, 0.002) * expo(t, d * 0.3));
/** Le plouf : claque, creux grave, gerbe, bulles, puis la pluie qui retombe. */
function plouf(g: number, grave: number) {
  const b = buf(2.2), r = rng(g);
  ajouter(b, bruit(0.5, g + 1, (t) => 900 + 5200 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.07)), 0, 1.0);
  ajouter(b, osc(0.6, (t) => grave * (0.55 + 0.75 * expo(t, 0.05)), (t) => att(t, 0.004) * expo(t, 0.12)), 0.01, 1.0);
  ajouter(b, bande(1.1, g + 2, (t) => 2600 - 1500 * Math.min(1, t), 0.6, (t) => lisse(t / 0.08) * expo(t, 0.26)), 0.03, 0.75);
  for (let i = 0; i < 26; i++) ajouter(b, goutte(260 + 520 * r(), 0.06 + 0.08 * r()), 0.09 + 0.5 * r(), 0.12 + 0.2 * r());
  for (let i = 0; i < 46; i++) { const u = 0.35 + 1.4 * Math.sqrt(r()); ajouter(b, goutte(900 + 1900 * r(), 0.03 + 0.03 * r()), u, (0.05 + 0.12 * r()) * (1 - u / 2.1)); }
  return salle(b, 0.16, 0.76, 0.5);
}
/** L'eau qui retombe et ruisselle de quelqu'un qui se relève. */
function retombe() { const b = buf(1.5), r = rng(41); ajouter(b, bande(1.3, 42, (t) => 1500 + 500 * Math.sin(t * 9), 0.7, (t) => lisse(t / 0.1) * expo(t, 0.4)), 0, 0.8); for (let i = 0; i < 40; i++) ajouter(b, goutte(700 + 1500 * r(), 0.04 + 0.04 * r()), 1.3 * r() ** 1.3, 0.1 + 0.16 * r()); return fondu(b, 0.01, 0.2); }
function gouttes() { const b = buf(1.1), r = rng(51); for (let i = 0; i < 9; i++) ajouter(b, goutte(1000 + 1100 * r(), 0.05), 0.02 + i * 0.11 + 0.05 * r(), 0.35 + 0.3 * r()); return salle(b, 0.24, 0.76, 0.4); }
/** Les talons sur la pierre de la margelle, et l'air qu'il cherche. */
const heurt = () => { const b = buf(0.5); for (const [t0, v] of [[0, 1], [0.07, 0.7]]) { ajouter(b, cloche(210, 0.16, BOIS, 0.035, { frappe: 0.5 }), t0, v); ajouter(b, bruit(0.05, 61 + t0 * 100, () => 2400, (t) => expo(t, 0.008)), t0, 0.7 * v); } ajouter(b, bande(0.36, 63, (t) => 600 + 1500 * (t / 0.36), 0.8, (t) => cl(0.36, t) ** 1.5), 0.1, 0.5); return fondu(b, 0.0005, 0.08); };
/** Le canard en plastique : un couic qui se gonfle. */
const canard = () => { const f = (d: number, a: number, h: number) => osc(d, (t) => a + h * cl(d, t), (t) => cl(d, t) ** 0.6 * (0.8 + 0.2 * Math.sin(TAU * 58 * t)), (p) => Math.sin(p) + 0.55 * Math.sin(2 * p) + 0.35 * Math.sin(3 * p) + 0.16 * Math.sin(5 * p)); const b = buf(0.5); ajouter(b, f(0.15, 760, 420), 0); ajouter(b, bande(0.15, 71, () => 3000, 0.8, (t) => cl(0.15, t)), 0, 0.12); ajouter(b, f(0.2, 620, 240), 0.19, 0.6); return salle(b, 0.12, 0.72, 0.3); };
function papiers() { const b = buf(1.2), r = rng(81); for (let i = 0; i < 12; i++) { const d = 0.05 + 0.06 * r(), f = 1800 + 2600 * r(); ajouter(b, bande(d, 82 + i, () => f, 0.7, (t) => cl(d, t) ** 0.7), 0.95 * (i / 12) + 0.05 * r(), (0.5 + 0.5 * r()) * (1 - i / 16)); } return fondu(b, 0.004, 0.15); }
const parapluie = () => { const b = buf(0.6); ajouter(b, bande(0.2, 91, (t) => 700 + 2200 * (t / 0.2), 0.7, (t) => (t / 0.2) ** 2), 0, 0.6); ajouter(b, bruit(0.16, 93, () => 1300, (t) => att(t, 0.002) * expo(t, 0.03)), 0.2); ajouter(b, osc(0.2, (t) => 120 - 160 * t, (t) => att(t, 0.002) * expo(t, 0.04)), 0.2, 0.8); ajouter(b, cloche(1900, 0.2, LAITON, 0.04, { frappe: 0.3 }), 0.21, 0.24); return fondu(b, 0.003, 0.1); };
/** Le salut : la main à la casquette. */
const casquette = () => { const b = buf(0.4); ajouter(b, bande(0.24, 95, (t) => 900 + 1300 * cl(0.24, t), 0.7, (t) => cl(0.24, t) ** 1.6), 0, 0.7); ajouter(b, osc(0.08, () => 240, (t) => att(t, 0.001) * expo(t, 0.016)), 0.22, 0.8); return fondu(b, 0.004, 0.08); };
const pas = (g: number, f: number) => { const b = buf(0.24); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.001) * expo(t, 0.018)), 0); ajouter(b, bruit(0.1, g, () => 1500, (t) => att(t, 0.001) * expo(t, 0.016) * 0.8), 0); ajouter(b, bande(0.12, g + 1, () => 2600, 0.8, (t) => cl(0.12, t) * 0.24), 0.05); return fondu(b, 0.0005, 0.05); };

// ------------------------------------------------------------------ Madame Perle
/** Deux aiguilles de bois qui se touchent. */
const tic = (f: number, g: number) => { const b = buf(0.18); ajouter(b, cloche(f, 0.14, BOIS, 0.018, { frappe: 0.35 }), 0); ajouter(b, bruit(0.02, g, () => 5200, (t) => expo(t, 0.003)), 0, 0.4); return fondu(b, 0.0005, 0.05); };
/** La maille qui file : une échelle de petits claquements qui accélère et descend. */
function maille() { const b = buf(1.5); let t0 = 0.02; for (let i = 0; i < 17; i++) { ajouter(b, tic(1500 - 52 * i, 101 + i), t0, 0.45 + 0.03 * i); ajouter(b, bande(0.05, 121 + i, () => 1700, 0.8, (t) => cl(0.05, t)), t0, 0.3); t0 += 0.13 - 0.0045 * i; } return salle(b, 0.2, 0.76, 0.4); }
const laine = () => { const b = buf(0.9); ajouter(b, bande(0.9, 141, (t) => 500 + 900 * cl(0.9, t), 0.6, (t) => cl(0.9, t) ** 1.3), 0); return fondu(b, 0.02, 0.15); };
const banc = () => { const b = buf(0.6); for (const [t0, f, d] of [[0, 190, 0.18], [0.2, 240, 0.14]]) ajouter(b, osc(d, (t) => f + 60 * Math.sin(t * 40), (t) => cl(d, t) ** 1.4 * 0.7, (p) => Math.sign(Math.sin(p)) * 0.3 + Math.sin(p)), t0); const x = passeBas(b, () => 1500); return salle(x, 0.1, 0.7, 0.2); };
/** L'écharpe entière qui se soulève et tourne : un grand drap, lent. */
const voile = () => { const b = buf(2.0); ajouter(b, bande(1.8, 151, (t) => 300 + 1300 * cl(1.8, t), 0.55, (t) => cl(1.8, t) ** 1.5), 0); for (let i = 0; i < 4; i++) ajouter(b, bruit(0.18, 153 + i, () => 640, (t) => cl(0.18, t) ** 1.5), 0.45 + i * 0.26, 0.34 - 0.05 * i); return salle(b, 0.24, 0.84, 0.6); };
const mat = () => { const b = buf(1.2); for (const [t0, v] of [[0, 0.8], [0.3, 0.5], [0.44, 0.3]]) ajouter(b, cloche(1180, 0.5, LAITON, 0.12, { frappe: 0.3 }), t0, v); return salle(b, 0.28, 0.82, 0.6); };
const mouetteS = () => { const b = buf(1.4), r = rng(161); for (let i = 0; i < 3; i++) { const d = 0.28 - 0.03 * i, f = 1000 + 120 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.28 * cl(d, t) - 0.22 * (t / d)), (t) => cl(d, t) ** 0.9 * (1 - 0.24 * i), (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), i * 0.36); } return salle(b, 0.4, 0.86, 0.9); };

// ------------------------------------------------------------------ Les glaces
/** Trois boules qui s'en vont au ralenti : un sifflet doux qui descend. */
const glisse = () => { const D = 1.0, b = buf(D); ajouter(b, osc(D, (t) => 980 - 560 * lisse(t / D) + 9 * Math.sin(TAU * 5.5 * t), (t) => lisse(t / 0.1) * (1 - lisse((t - 0.75) / 0.25)) * 0.8, (p) => Math.sin(p) + 0.12 * Math.sin(2 * p)), 0); ajouter(b, bande(D, 171, (t) => 1500 - 800 * (t / D), 0.7, (t) => cl(D, t)), 0, 0.25); return salle(b, 0.24, 0.8, 0.3); };
const boule = (g: number, f: number) => { const b = buf(0.5); ajouter(b, bruit(0.2, g, (t) => 500 + 1800 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.04)), 0); ajouter(b, osc(0.2, (t) => f * (0.6 + 0.7 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.045)), 0, 0.9); ajouter(b, goutte(420 + g, 0.1), 0.04, 0.4); ajouter(b, bande(0.2, g + 1, () => 900, 0.8, (t) => cl(0.2, t) ** 2), 0.08, 0.3); return fondu(b, 0.0005, 0.12); };

// ------------------------------------------------------------------ L'heure bleue, la nuit
/** Le reflet jaune dans les lunettes : une lueur ronde, un seul battement (posé trois fois, au rythme de `troisCoups`). */
const reflet = (h: number) => { const D = 0.6, b = buf(D); for (const [f, a] of [[220, 0.7], [330, 0.4], [440, 0.3], [659, 0.12]]) ajouter(b, osc(D, () => f * h, (t) => cl(D, t) ** 1.4 * a), 0); return salle(b, 0.45, 0.88, 0.7); };
const sourd = () => { const b = buf(1.8); ajouter(b, osc(1.6, (t) => 58 - 8 * t, (t) => att(t, 0.02) * expo(t, 0.5)), 0); ajouter(b, bruit(0.3, 181, () => 260, (t) => att(t, 0.004) * expo(t, 0.08)), 0, 0.7); return salle(b, 0.36, 0.88, 0.8); };
/** Quelqu'un qui se tourne : tissu, semelles, un souffle. */
function tourne(g: number, n: number, dur: number) { const b = buf(dur + 0.4), r = rng(g); for (let i = 0; i < n; i++) { const t0 = dur * (i / n) + 0.06 * r(), v = 0.4 + 0.5 * r(); ajouter(b, bande(0.26, g + i, (t) => 700 + 1100 * cl(0.26, t), 0.7, (t) => cl(0.26, t) ** 1.6), t0, v * 0.7); ajouter(b, pas(g + 40 + i, 130 + 60 * r()), t0 + 0.1 + 0.08 * r(), v); } return salle(b, 0.2, 0.8, 0.5); }
const souffle = () => { const b = buf(0.9); ajouter(b, bande(0.8, 191, (t) => 700 + 900 * cl(0.8, t), 0.6, (t) => cl(0.8, t) ** 2), 0); return fondu(b, 0.02, 0.1); };

// ------------------------------------------------------------------ Aujourd'hui
/** Un mur aveugle qui s'ouvre : coup, briques qui roulent, poussière. */
function briques(g: number) { const b = buf(1.5), r = rng(g); ajouter(b, osc(0.25, (t) => 90 + 60 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.06)), 0); ajouter(b, bruit(0.3, g + 1, () => 1500, (t) => att(t, 0.002) * expo(t, 0.05)), 0, 0.9); for (let i = 0; i < 20; i++) { const t0 = 0.08 + 1.0 * r(), v = 0.22 + 0.4 * r(); ajouter(b, cloche(300 + 460 * r(), 0.12, BOIS, 0.022, { frappe: 0.6 }), t0, v); ajouter(b, bruit(0.05, g + 5 + i, () => 2600, (t) => expo(t, 0.01)), t0, v * 0.6); } return salle(b, 0.14, 0.74, 0.3); }
const volets = () => { const b = buf(0.6); for (const [t0, v] of [[0.12, 1], [0.2, 0.8]]) { ajouter(b, cloche(260, 0.18, BOIS, 0.03, { frappe: 0.6 }), t0, v); ajouter(b, bruit(0.05, 201 + t0 * 100, () => 1900, (t) => expo(t, 0.01)), t0, 0.7 * v); } ajouter(b, osc(0.14, (t) => 700 + 900 * t, (t) => cl(0.14, t) ** 1.5 * 0.16, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), 0); return salle(b, 0.16, 0.74, 0.3); };
/** Rires de quelques personnes : des « a » courts, sans aucun mot. */
function rire(g: number, voix: number, aigu: number) {
  const b = buf(1.9), r = rng(g);
  for (let v = 0; v < voix; v++) { const f = (190 + 190 * r()) * aigu, p = 0.15 + 0.03 * r(), t0 = 0.16 * v * r(), n = 6 + Math.floor(3 * r()); for (let i = 0; i < n; i++) { const d = p * 0.72; ajouter(b, chant((t) => f * (1.16 - 0.035 * i) * (1 - 0.16 * (t / d)), d, "ah", { vib: 0, souffle: 0.12, amp: (t) => cl(d, t) ** 0.8 * (1 - i / (n + 2)) }), t0 + i * p, 0.4); } }
  return salle(b, 0.18, 0.76, 0.4);
}
function mains() { const b = buf(1.5), r = rng(221); for (let v = 0; v < 4; v++) { const p = 0.26 + 0.05 * r(), f = 1000 + 600 * r(); for (let t0 = 0.08 * v; t0 < 1.35; t0 += p) ajouter(b, bande(0.06, 222 + v, () => f, 0.8, (t) => att(t, 0.001) * expo(t, 0.012)), t0, 0.5 + 0.3 * r()); } return salle(b, 0.18, 0.74, 0.3); }

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8;
const F8 = (f: number) => Math.round(f * T8) / T8;
/** Le port calme : clapot contre la pierre, drisses, bois. */
function port(v = 1) {
  const b = periodique(bruit(T8, 301, () => 700, () => 1), (x) => passeBas(x, () => 620)), r = rng(303);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= v * (0.5 + 0.28 * Math.sin(TAU * F8(0.25) * t) + 0.22 * Math.sin(TAU * F8(0.375) * t + 1)); }
  for (let i = 0; i < 26; i++) dans(b, goutte(240 + 300 * r(), 0.09), T8 * r(), 0.1 + 0.12 * r());
  for (const t0 of [1.1, 1.42, 4.6, 6.3, 6.55]) dans(b, cloche(1150 + 60 * r(), 0.5, LAITON, 0.1, { frappe: 0.2 }), t0, 0.09);
  return b;
}
const ambPort = () => { const b = port(); dans(b, mouetteS(), 2.6, 0.1); dans(b, banc(), 5.2, 0.06); return b; };
/** La fontaine : filets d'eau, gouttes sur l'eau. */
function ambFontaine() { const b = periodique(bruit(T8, 311, () => 3800, () => 0.5), (x) => passeHaut(x, 500)), r = rng(313); for (let i = 0; i < b.length; i++) b[i] *= 0.8 + 0.2 * Math.sin((TAU * F8(1.5) * i) / SR); for (let i = 0; i < 190; i++) dans(b, goutte(600 + 1300 * r(), 0.04 + 0.03 * r()), T8 * r(), 0.12 + 0.2 * r()); return b; }
/** L'automne : vent et feuilles sèches. */
function ambVent() { const b = vent(T8, 321, 520), r = rng(323); for (let i = 0; i < 46; i++) { const d = 0.05 + 0.06 * r(); dans(b, bande(d, 324 + i, () => 3200 + 1600 * r(), 0.8, (t) => cl(d, t)), T8 * r(), 0.1 + 0.12 * r()); } return b; }
const ambNeige = () => { const b = vent(T8, 331, 300); for (let i = 0; i < b.length; i++) b[i] *= 0.8 + 0.2 * Math.sin((TAU * i) / b.length); return b; };
/** L'heure bleue : clapot bas, réverbères qui bourdonnent, un grillon. */
function ambSoir() { const b = port(0.7), r = rng(343); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += 0.05 * Math.sin(TAU * F8(100) * t) + 0.03 * Math.sin(TAU * F8(200) * t) * (0.8 + 0.2 * Math.sin(TAU * F8(0.5) * t)); } for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) dans(b, osc(0.03, () => 4300 + 60 * r(), (t) => cl(0.03, t)), 0.4 + k * 1.3 + j * 0.05, 0.035); return b; }
/** La nuit de la fin : la foule qui retient son souffle, une nappe chaude. */
function ambNuit() { const b = port(0.5), m = murmure(T8, 351, 8); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] += m[i] * 0.16; [[110, 0.08], [165, 0.05], [220, 0.035]].forEach(([f, a], j) => { b[i] += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.25 + 0.125 * j) * t + j)); }); } return b; }
/** Aujourd'hui : la place vit, on rit, des oiseaux. */
function ambJour() { const b = murmure(T8, 361, 12), p = port(0.4), r = rng(363); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.55 + p[i] * 0.4; for (let i = 0; i < 9; i++) { const f = 2500 + 900 * r(), d = 0.09 + 0.05 * r(); for (let j = 0; j < 3; j++) dans(b, osc(d, (t) => f * (1 + 0.22 * Math.sin(t * 46 + j)), (t) => cl(d, t)), 0.3 + i * 0.86 + j * 0.14, 0.07); } return b; }

export function genererLonguemerPlace(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("heurt", heurt()); S("plouf-1", plouf(11, 120)); S("plouf-2", plouf(23, 98)); S("retombe", retombe(), 0.6); S("gouttes", gouttes(), 0.6); S("canard", canard(), 0.6); S("papiers", papiers(), 0.55); S("parapluie", parapluie()); S("casquette", casquette(), 0.6);
  S("pas-1", pas(31, 170)); S("pas-2", pas(37, 146));
  S("tic-1", tic(1750, 97), 0.6); S("tic-2", tic(1480, 99), 0.6); S("maille", maille()); S("laine", laine(), 0.5); S("banc", banc(), 0.6); S("voile", voile()); S("mat", mat(), 0.55); S("mouette", mouetteS(), 0.6);
  S("glisse", glisse(), 0.55); S("boule-1", boule(173, 150)); S("boule-2", boule(177, 176)); S("boule-3", boule(181, 132));
  S("reflet-1", reflet(1), 0.6); S("reflet-2", reflet(1.06), 0.6); S("reflet-3", reflet(1.12), 0.6); S("sourd", sourd()); S("tourne", tourne(401, 2, 0.4), 0.6); S("tourne-foule", tourne(441, 22, 1.7), 0.65); S("souffle", souffle(), 0.5);
  S("briques", briques(211)); S("briques-2", briques(251)); S("volets", volets()); S("rire-1", rire(231, 4, 1), 0.6); S("rire-2", rire(241, 6, 1.35), 0.6); S("mains", mains(), 0.6);
  S("amb-port", ambPort(), 0.5); S("amb-fontaine", ambFontaine(), 0.5); S("amb-vent", ambVent(), 0.5); S("amb-neige", ambNeige(), 0.5); S("amb-soir", ambSoir(), 0.5); S("amb-nuit", ambNuit(), 0.5); S("amb-jour", ambJour(), 0.5);
}
