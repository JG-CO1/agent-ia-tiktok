/**
 * Bruitages du lieu « rue » de « Niveau 99 » (la rue en pente, le boulanger et son four, la voisine et la voiture, la cour de l'école, la tour au loin) :
 * 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe. Générés dans video/public/sfx/niveau99-rue/ (crête ≤ −3 dBFS).
 *   Pas : pas-1/2, petit-1/2, lourd-1/2, cours, foule-pas.   Boulanger : sangles, renifle, croque, mache, rire.   Voisine : prise, souleve, ballon-1/2, tissu, genoux, attrape.
 *   Rue : descend, saute, tuile, vague-1/2, monte.   Billes : sort, rentre, poche, bille, recoit, retour.   École : marelle, rires, craie, grille.
 *   Lendemain : retourne, tetes, semelles, etage-1/2/3, poing.   Couleurs : couleur-1/2/3, tape.   Boucles (8 s) : amb-ciel, amb-rue, amb-pluie, amb-vide, amb-cour, amb-foule, amb-vif, amb-soir.
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, chant, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]], METAL: Partiel[] = [[1, 1, 1], [1.52, 0.6, 0.7], [2.43, 0.45, 0.5], [3.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.35, 0.7], [3.01, 0.22, 0.45], [4.2, 0.1, 0.25]];

// ------------------------------------------------------------------ Les pas
const pas = (g: number, f: number, v = 1) => { const b = buf(0.24); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.001) * expo(t, 0.018)), 0, v); ajouter(b, bruit(0.1, g, () => 1600, (t) => att(t, 0.001) * expo(t, 0.015) * 0.8), 0); ajouter(b, bande(0.12, g + 1, () => 2800, 0.8, (t) => cl(0.12, t) * 0.22), 0.05); return fondu(b, 0.0005, 0.05); };
/** Le boulanger : un pas lourd, et les briques du four qui se touchent. */
function lourd(g: number) { const b = buf(0.7), r = rng(g); ajouter(b, osc(0.3, (t) => 62 + 50 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.07)), 0); ajouter(b, bruit(0.12, g + 1, () => 900, (t) => att(t, 0.001) * expo(t, 0.024)), 0, 0.8); for (let i = 0; i < 4; i++) ajouter(b, cloche(520 + 380 * r(), 0.14, BOIS, 0.02, { frappe: 0.5 }), 0.05 + 0.18 * r(), 0.2 + 0.2 * r()); return salle(b, 0.1, 0.72, 0.2); }
/** Une course d'enfant sur les pavés : `n` foulées. */
function cours(g: number, n: number, p: number) { const b = buf(n * p + 0.3); for (let i = 0; i < n; i++) ajouter(b, pas(g + i * 3, i % 2 ? 230 : 262, 0.8), i * p, 0.75 + 0.25 * (i / n)); return fondu(b, 0.001, 0.08); }
/** Une foule qui s'en va : beaucoup de semelles, de moins en moins. */
function foulePas(g: number, dur: number, n: number, baisse: boolean) { const b = buf(dur + 0.3), r = rng(g); for (let i = 0; i < n; i++) { const t0 = dur * r(); ajouter(b, pas(g + i, 120 + 120 * r()), t0, (0.25 + 0.6 * r()) * (baisse ? 1 - 0.8 * (t0 / dur) : 1)); } return salle(b, 0.18, 0.8, 0.5); }

// ------------------------------------------------------------------ Le boulanger
/** Les sangles de cuir qui tirent sous le poids. */
const sangles = () => { const b = buf(0.9); for (const [t0, f, d] of [[0, 150, 0.3], [0.34, 128, 0.36]]) ajouter(b, osc(d, (t) => f + 40 * Math.sin(t * 34) + 60 * (t / d), (t) => cl(d, t) ** 1.4, (p) => Math.sign(Math.sin(p)) * 0.3 + 0.7 * Math.sin(p)), t0, 0.7); return salle(passeBas(b, () => 1300), 0.08, 0.7, 0.2); };
/** Il sent le pain : deux petites inspirations par le nez, une longue. */
const renifle = () => { const b = buf(1.5); for (const [t0, d, v] of [[0, 0.16, 0.7], [0.24, 0.16, 0.8], [0.5, 0.8, 1]]) ajouter(b, bande(d, 21 + t0 * 100, (t) => 1300 + 1500 * (t / d), 0.8, (t) => cl(d, t) ** 1.3), t0, v); return fondu(b, 0.01, 0.12); };
/** La croûte qui craque sous la dent. */
function croque() { const b = buf(0.6), r = rng(31); ajouter(b, bruit(0.1, 32, () => 4200, (t) => att(t, 0.001) * expo(t, 0.02)), 0, 0.9); for (let i = 0; i < 26; i++) ajouter(b, bruit(0.02, 33 + i, () => 2600 + 3200 * r(), (t) => expo(t, 0.003)), 0.3 * r() ** 1.4, 0.4 + 0.5 * r()); ajouter(b, osc(0.08, () => 190, (t) => att(t, 0.002) * expo(t, 0.018)), 0, 0.6); return fondu(b, 0.0005, 0.1); }
function mache() { const b = buf(1.1); for (let i = 0; i < 4; i++) { ajouter(b, bande(0.16, 61 + i, () => 900 + 300 * (i % 2), 0.8, (t) => cl(0.16, t) ** 1.6), 0.02 + i * 0.26, 0.7); ajouter(b, bruit(0.03, 71 + i, () => 2600, (t) => expo(t, 0.006)), 0.06 + i * 0.26, 0.3); } return fondu(b, 0.005, 0.1); }
/** Rires : des « a » courts, sans aucun mot ; `aigu` 1 = homme, 1,6 = enfants. */
function rire(g: number, voix: number, aigu: number, dur = 1.9) {
  const b = buf(dur), r = rng(g);
  for (let v = 0; v < voix; v++) { const f = (150 + (voix > 1 ? 190 : 20) * r()) * aigu, p = 0.15 + 0.03 * r(), t0 = 0.12 * v * r(), n = Math.min(Math.floor((dur - 0.3) / p), 7 + Math.floor(3 * r())); for (let i = 0; i < n; i++) { const d = p * 0.72; ajouter(b, chant((t) => f * (1.2 - 0.03 * i) * (1 - 0.16 * (t / d)), d, "ah", { vib: 0, souffle: 0.14, amp: (t) => cl(d, t) ** 0.8 * (1 - i / (n + 2)) }), t0 + i * p, 0.45); } }
  return salle(b, 0.18, 0.76, 0.4);
}

// ------------------------------------------------------------------ La voisine
const prise = () => { const b = buf(0.4); ajouter(b, cloche(310, 0.3, METAL, 0.05, { frappe: 0.5 }), 0, 0.8); ajouter(b, bruit(0.06, 81, () => 2000, (t) => expo(t, 0.01)), 0, 0.6); return salle(b, 0.12, 0.74, 0.2); };
/** La voiture qui monte : ressorts, tôle, un grand souffle grave. */
function souleve() {
  const D = 1.3, b = buf(D), r = rng(91); ajouter(b, osc(D, (t) => 70 + 46 * lisse(t / 0.9), (t) => cl(D, t) ** 0.7 * 0.7, (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0);
  ajouter(b, osc(0.7, (t) => 340 + 260 * (t / 0.7) + 30 * Math.sin(t * 60), (t) => cl(0.7, t) ** 1.4 * 0.3, (p) => Math.sin(p) + 0.6 * Math.sin(3 * p)), 0.08); for (let i = 0; i < 6; i++) ajouter(b, cloche(240 + 420 * r(), 0.3, METAL, 0.05, { frappe: 0.4 }), 0.1 + 0.8 * r(), 0.16 + 0.16 * r());
  for (const t0 of [0.62, 0.74]) ajouter(b, osc(0.2, (t) => 120 + 60 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.05)), t0, 0.5); return salle(b, 0.18, 0.78, 0.4);
}
const ballon = (n: number) => { const b = buf(0.2 + n * 0.24); let t0 = 0; for (let i = 0; i < n; i++) { ajouter(b, osc(0.16, (t) => 170 + 130 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.035)), t0, 1 / (1 + 0.5 * i)); ajouter(b, bruit(0.04, 101 + i, () => 1400, (t) => expo(t, 0.008)), t0, 0.5 / (1 + 0.5 * i)); t0 += 0.24 - 0.03 * i; } return salle(b, 0.12, 0.74, 0.2); };
const tissu = (g: number, d = 0.4) => { const b = buf(d + 0.1); ajouter(b, bande(d, g, (t) => 700 + 1200 * cl(d, t), 0.65, (t) => cl(d, t) ** 1.5), 0); return fondu(b, 0.01, 0.08); };
const attrape = () => { const b = buf(0.8); ajouter(b, tissu(121, 0.34), 0); ajouter(b, osc(0.2, (t) => 120 + 40 * expo(t, 0.03), (t) => att(t, 0.003) * expo(t, 0.05)), 0.06, 0.9); ajouter(b, bande(0.5, 123, (t) => 500 + 1500 * (t / 0.5), 0.7, (t) => cl(0.5, t) ** 1.6), 0.16, 0.7); return fondu(b, 0.005, 0.12); };

// ------------------------------------------------------------------ La rue
/** Du ciel jusqu'à la rue : un long souffle qui descend et s'ouvre. */
const descend = () => { const D = 2.5, b = buf(D); ajouter(b, bande(D, 131, (t) => 2400 - 1900 * lisse(t / D), 0.5, (t) => cl(D, t) ** 1.2), 0); ajouter(b, osc(D, (t) => 330 - 200 * lisse(t / D), (t) => cl(D, t) ** 1.6 * 0.22), 0); return salle(b, 0.3, 0.84, 0.6); };
const saute = () => { const D = 0.9, b = buf(D); ajouter(b, bande(D, 141, (t) => 500 + 1900 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.5), 0); return salle(b, 0.24, 0.8, 0.4); };
function tuile() { const b = buf(0.6), r = rng(151); ajouter(b, osc(0.16, () => 130, (t) => att(t, 0.001) * expo(t, 0.03)), 0, 0.8); for (let i = 0; i < 6; i++) ajouter(b, cloche(700 + 700 * r(), 0.12, BOIS, 0.02, { frappe: 0.6 }), 0.16 * r(), 0.3 + 0.3 * r()); return salle(b, 0.3, 0.82, 0.4); }
/** La couleur qui s'en va : un accord qui se dégonfle et glisse vers le bas, balayé par un souffle. */
const vague = (g: number, h: number) => { const D = 1.4, b = buf(D); [262, 330, 392, 523].forEach((f, i) => ajouter(b, osc(D, (t) => f * h * (1 - 0.24 * lisse(t / D)), (t) => lisse(t / 0.06) * (1 - lisse((t - 0.25) / 1.05)) * (0.4 - 0.07 * i)), 0.05 * i, 1)); ajouter(b, bande(D, g, (t) => 3200 - 2700 * lisse(t / D), 0.6, (t) => cl(D, t) ** 1.1), 0, 0.8); return salle(b, 0.3, 0.84, 0.6); };
/** Les petites lumières qui montent rejoindre le ciel. */
function monte() { const b = buf(2.2), r = rng(171), N = [784, 880, 988, 1175, 1319, 1568]; for (let i = 0; i < 12; i++) ajouter(b, cloche(N[Math.floor(6 * r())] * (1 + 0.004 * r()), 0.9, VERRE, 0.2, { frappe: 0.1 }), 1.3 * (i / 12) + 0.08 * r(), 0.24 * (1 - i / 16)); return salle(b, 0.45, 0.88, 0.8); }

// ------------------------------------------------------------------ Les billes
/** La bille qui essaie de sortir : une note qui monte, tremble, n'y arrive pas. */
const sort = () => { const D = 1.5, b = buf(D); ajouter(b, osc(D, (t) => 520 * (1 + 0.32 * lisse(t / 1.0)) + 12 * Math.sin(TAU * 11 * t) * lisse(t / 0.8), (t) => lisse(t / 0.3) * (1 - lisse((t - 1.15) / 0.35)) * 0.6, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); ajouter(b, bande(D, 181, () => 2400, 0.8, (t) => cl(D, t) ** 2), 0, 0.2); return salle(b, 0.4, 0.86, 0.6); };
const rentre = () => { const D = 0.45, b = buf(D); ajouter(b, osc(D, (t) => 690 - 420 * lisse(t / 0.35), (t) => att(t, 0.01) * expo(t, 0.14) * 0.9), 0); ajouter(b, osc(0.12, () => 150, (t) => att(t, 0.002) * expo(t, 0.03)), 0.26, 0.8); return salle(b, 0.3, 0.82, 0.4); };
const note = (f: number, d = 1.2) => { const b = buf(d); ajouter(b, cloche(f, d, VERRE, 0.3, { frappe: 0.18 }), 0); ajouter(b, cloche(f * 1.5, d, VERRE, 0.2, { frappe: 0.05 }), 0.05, 0.4); return salle(b, 0.4, 0.87, 0.7); };
/** Un souvenir qui revient en plein cœur : il tombe, il s'ouvre. */
const retour = () => { const b = buf(2.0); ajouter(b, osc(0.7, (t) => 1500 - 900 * lisse(t / 0.7), (t) => cl(0.7, t) ** 1.4 * 0.4), 0); [392, 494, 587, 784, 988].forEach((f, i) => ajouter(b, cloche(f, 1.2, VERRE, 0.32, { frappe: 0.12 }), 0.7 + 0.05 * i, 0.55)); ajouter(b, bande(0.6, 191, () => 5200, 0.8, (t) => expo(t, 0.14)), 0.7, 0.3); return salle(b, 0.42, 0.87, 0.8); };

// ------------------------------------------------------------------ L'école
const craie = () => { const D = 1.4, b = buf(D); for (let i = 0; i < 5; i++) ajouter(b, bande(0.22, 201 + i, (t) => 2300 + 900 * cl(0.22, t) * (i % 2 ? 1 : -0.5), 0.7, (t) => cl(0.22, t) ** 1.2), 0.02 + i * 0.26, 0.9); return fondu(b, 0.005, 0.1); };
const grille = () => { const D = 0.9, b = buf(D); ajouter(b, osc(0.7, (t) => 620 + 240 * Math.sin(t * 7) + 18 * Math.sin(t * 160), (t) => cl(0.7, t) ** 1.6 * 0.5, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p) + 0.2 * Math.sin(5 * p)), 0); ajouter(b, cloche(430, 0.5, METAL, 0.1, { frappe: 0.4 }), 0.55, 0.7); return salle(b, 0.24, 0.8, 0.4); };

// ------------------------------------------------------------------ Le lendemain
function tetes() { const b = buf(1.0), r = rng(211); for (let i = 0; i < 14; i++) ajouter(b, tissu(212 + i, 0.26), 0.55 * r(), 0.25 + 0.3 * r()); return salle(b, 0.14, 0.76, 0.3); }
function semelles() { const b = buf(1.2), r = rng(231); for (let i = 0; i < 12; i++) ajouter(b, bande(0.2, 232 + i, (t) => 1500 + 900 * (t / 0.2), 0.8, (t) => cl(0.2, t) ** 1.4), 0.85 * r(), 0.3 + 0.4 * r()); return salle(b, 0.12, 0.76, 0.3); }
/** Un étage de la tour s'allume : un interrupteur géant, puis une nappe grave, plus haute à chaque fois. */
const etage = (f: number) => { const D = 1.6, b = buf(D); ajouter(b, osc(0.5, (t) => 48 + 60 * expo(t, 0.04), (t) => att(t, 0.003) * expo(t, 0.13)), 0); ajouter(b, cloche(f * 2, 0.9, METAL, 0.16, { frappe: 0.5 }), 0, 0.4); for (const [k, a] of [[1, 0.5], [1.5, 0.26], [2, 0.2]]) ajouter(b, osc(D, () => f * k, (t) => att(t, 0.02) * expo(t, 0.5) * a, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); return salle(b, 0.4, 0.9, 0.9); };
const poing = () => { const b = buf(0.5); ajouter(b, tissu(241, 0.24), 0, 0.7); for (let i = 0; i < 4; i++) ajouter(b, bruit(0.02, 243 + i, () => 1200, (t) => expo(t, 0.004)), 0.12 + 0.035 * i, 0.6); ajouter(b, osc(0.2, () => 82, (t) => att(t, 0.01) * expo(t, 0.05)), 0.12, 0.6); return fondu(b, 0.004, 0.08); };

// ------------------------------------------------------------------ Les couleurs, les poings
/** Une façade reprend ses couleurs : trois notes claires qui montent. */
const couleur = (h: number) => { const b = buf(1.1); [523, 659, 784].forEach((f, i) => ajouter(b, cloche(f * h, 0.9, VERRE, 0.22, { frappe: 0.14 }), 0.055 * i, 0.6)); ajouter(b, bande(0.5, 251, (t) => 900 + 3800 * (t / 0.5), 0.7, (t) => cl(0.5, t) ** 1.5), 0, 0.4); return salle(b, 0.36, 0.85, 0.6); };
/** Deux poings qui se touchent : court, rond, tendre. */
const tape = (g: number, f: number) => { const b = buf(0.3); ajouter(b, osc(0.16, (t) => f + 70 * expo(t, 0.015), (t) => att(t, 0.001) * expo(t, 0.03)), 0); ajouter(b, bruit(0.06, g, () => 1300, (t) => att(t, 0.001) * expo(t, 0.011)), 0, 0.8); return salle(b, 0.1, 0.72, 0.2); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
const oiseaux = (b: Float32Array, g: number, n: number, v: number) => { const r = rng(g); for (let i = 0; i < n; i++) { const f = 2500 + 1000 * r(), d = 0.08 + 0.05 * r(), t0 = T8 * r(); for (let j = 0; j < 3; j++) dans(b, osc(d, (t) => f * (1 + 0.2 * Math.sin(t * 46 + j)), (t) => cl(d, t) ** 1.4), t0 + j * 0.14, v); } return b; };
const nappe = (b: Float32Array, N: Array<[number, number]>) => { for (let i = 0; i < b.length; i++) { const t = i / SR; N.forEach(([f, a], j) => { b[i] += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.25 + 0.125 * j) * t + j)); }); } return b; };
const ambCiel = () => nappe(vent(T8, 301, 700), [[440, 0.03], [660, 0.02], [880, 0.012]]);
function ambRue() { const b = vent(T8, 311, 380), m = murmure(T8, 313, 7); for (let i = 0; i < b.length; i++) b[i] = 0.45 * b[i] + 0.3 * m[i]; return oiseaux(b, 315, 5, 0.1); }
function ambPluie() { const b = periodique(bruit(T8, 321, () => 5200, () => 0.5), (x) => passeHaut(x, 700)), r = rng(323); for (let i = 0; i < 260; i++) { const f = 1500 + 2600 * r(); dans(b, osc(0.03, () => f, (t) => att(t, 0.001) * expo(t, 0.007)), T8 * r(), 0.1 + 0.22 * r()); } return b; }
const ambVide = () => nappe(vent(T8, 331, 300), [[98, 0.07], [147, 0.04]]);
function ambCour() { const b = murmure(T8, 341, 14), r = rng(343), v = vent(T8, 345, 420); for (let i = 0; i < b.length; i++) b[i] = 0.5 * b[i] + 0.2 * v[i]; for (let i = 0; i < 16; i++) dans(b, pas(347 + i, 200 + 80 * r()), T8 * r(), 0.12 + 0.12 * r()); return oiseaux(b, 349, 5, 0.09); }
function ambFoule() { const b = murmure(T8, 351, 16), v = vent(T8, 353, 260); for (let i = 0; i < b.length; i++) b[i] = 0.34 * b[i] + 0.3 * v[i]; return nappe(b, [[82, 0.05], [123, 0.03]]); }
function ambVif() { const b = murmure(T8, 361, 14), v = vent(T8, 363, 420); for (let i = 0; i < b.length; i++) b[i] = 0.55 * b[i] + 0.16 * v[i]; return oiseaux(b, 365, 11, 0.13); }
function ambSoir() { const b = vent(T8, 371, 260), r = rng(373); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = 0.6 * b[i] + 0.03 * Math.sin(TAU * F8(100) * t); } for (let k = 0; k < 7; k++) { const f = 4200 + 260 * r(), t0 = T8 * r(); for (let j = 0; j < 4; j++) dans(b, osc(0.03, () => f, (t) => cl(0.03, t)), t0 + j * 0.055, 0.05); } return b; }

export function genererNiveau99Rue(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.68) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pas(11, 168)); S("pas-2", pas(17, 146)); S("petit-1", pas(23, 240, 0.8), 0.6); S("petit-2", pas(29, 214, 0.8), 0.6); S("lourd-1", lourd(37)); S("lourd-2", lourd(43)); S("cours", cours(47, 8, 0.17), 0.62); S("foule-pas", foulePas(501, 3.6, 70, true), 0.62);
  S("sangles", sangles(), 0.55); S("renifle", renifle(), 0.5); S("croque", croque()); S("mache", mache(), 0.5); S("rire", rire(53, 1, 1, 1.6), 0.62);
  S("prise", prise(), 0.6); S("souleve", souleve()); S("ballon-1", ballon(1), 0.6); S("ballon-2", ballon(4), 0.6); S("tissu", tissu(113), 0.5); S("genoux", tissu(117, 0.5), 0.5); S("attrape", attrape(), 0.62);
  S("descend", descend(), 0.6); S("saute", saute(), 0.6); S("tuile", tuile(), 0.6); S("vague-1", vague(161, 1)); S("vague-2", vague(167, 0.84)); S("monte", monte(), 0.55);
  S("sort", sort(), 0.6); S("rentre", rentre(), 0.6); S("poche", tissu(187, 0.3), 0.5); S("bille", note(988), 0.6); S("recoit", note(784, 1.0), 0.55); S("retour", retour(), 0.66);
  S("marelle", pas(191, 200)); S("rires", rire(57, 6, 1.65), 0.62); S("craie", craie(), 0.55); S("grille", grille(), 0.55);
  S("retourne", foulePas(521, 0.7, 14, true), 0.6); S("tetes", tetes(), 0.55); S("semelles", semelles(), 0.55); S("etage-1", etage(110)); S("etage-2", etage(131)); S("etage-3", etage(165)); S("poing", poing(), 0.6);
  S("couleur-1", couleur(0.84), 0.62); S("couleur-2", couleur(1), 0.62); S("couleur-3", couleur(1.12), 0.62); S("tape-1", tape(261, 150)); S("tape-2", tape(263, 176));
  S("amb-ciel", ambCiel(), 0.5); S("amb-rue", ambRue(), 0.5); S("amb-pluie", ambPluie(), 0.5); S("amb-vide", ambVide(), 0.5); S("amb-cour", ambCour(), 0.5); S("amb-foule", ambFoule(), 0.5); S("amb-vif", ambVif(), 0.5); S("amb-soir", ambSoir(), 0.5);
}
