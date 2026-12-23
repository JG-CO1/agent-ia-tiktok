/**
 * Bruitages du lieu « epreuves » (Muhammad Ali : 1967, les trois ans et demi, Chicago, la Cour suprême, 1981, 1984, Atlanta 1996, 1998) : 100 % synthétisés,
 * déterministes, AUCUN mot, AUCUNE musique, aucun échantillon externe.
 *   1967 : rang (la file avance d'un pas), pas-1..2, dossier-1..4 (piles qui tombent), menottes (la file se referme), ecrin, ceinture, tampon, marteau, bourdon (la peine), papier.
 *   La porte : coupe-1..4 (les lampes du ring), page-1..3, saison, grince (la porte géante), claque.
 *   Chicago : sac-1..3, chaine, saut (corde à sauter), gants-1..2. Cour suprême : dechire, oiseaux, air, foulee.
 *   1981, 1984 : gants-clou, craie-1..2, flash, main. Voyages : avion-passe, tapes, grelot, rires (enfants, sans mot).
 *   Atlanta : fusee-1..3, torche, meche, embrase, clameur, retenue, bravos, ecrin, medaille. 1998 : colombe, bravos-doux.
 *   Boucles (8 s, sans raccord) : amb-salle, amb-tribunal, amb-hiver, amb-gym, amb-place, amb-vestiaire, amb-presse, amb-cabine, amb-enfants, amb-stade, amb-flamme, amb-brasier, amb-paix.
 * Généré dans video/public/sfx/ali-epreuves/ ; durées dans video/histoire/blocs/conte/ali/lieux/epreuves/durees.json.
 */
import { SR, TAU, aigu, ajouter, att, bande, bruit, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, murmure, passeBas, passeHaut, periodique, reverbe, rng, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
type B = Float32Array;
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const piece = (b: B, humide: number, decay = 0.8, queue = 0.6): B => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.42);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return fondu(x, 0.0005, Math.min(0.35, queue * 0.6));
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin): B {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
const faire = (sec: number, f: (b: B, r: () => number) => void, g = 1): B => { const b = buf(sec); f(b, rng(g)); return b; };
const dans = (dst: B, src: B, a: number, gain = 1) => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; };
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], METAL: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.35, 0.45], [6.63, 0.2, 0.3]];
const toc = (f: number, d: number, g: number) => faire(d, (b) => { ajouter(b, cloche(f, d, BOIS, 0.05, { frappe: 0.3, brillance: 3000 }), 0, 0.6); ajouter(b, osc(Math.min(0.2, d), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.06, g, () => 2400, (t) => expo(t, 0.008) * 0.7), 0); });
/** Choc sourd : note grave qui chute + masse de bruit. */
const masse = (f: number, d: number, g: number, o: { claq?: number; long?: number; mou?: number } = {}) => faire(d, (b) => {
  ajouter(b, osc(d, (t) => f * (1 + 1.2 * expo(t, 0.025)), (t) => att(t, 0.002) * expo(t, o.long ?? 0.12)), 0);
  ajouter(b, bruit(Math.min(d, 0.4), g, () => o.mou ?? 620, (t) => expo(t, 0.05) * 1.3), 0);
  ajouter(b, bande(0.12, g + 3, () => 1700, 0.8, (t) => att(t, 0.001) * expo(t, 0.018) * (o.claq ?? 0.5)), 0);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5);
});

// ------------------------------------------------------------------ 1967
const pas = (g: number, f = 96) => piece(faire(0.3, (b) => { ajouter(b, masse(f, 0.24, g, { long: 0.045, claq: 0.55 }), 0); ajouter(b, toc(310 + g, 0.12, g + 1), 0.004, 0.25); ajouter(b, bande(0.1, g + 2, () => 1900, 0.8, (t) => cl(0.1, t) ** 2 * 0.16), 0.05); }), 0.3, 0.82, 0.4);
/** Toute la rangée avance d'un pas : huit semelles presque ensemble, deux fois ; un seul reste immobile. */
const rang = () => piece(faire(1.5, (b, r) => { for (const [t0, v] of [[0.02, 0.8], [0.5, 1]]) for (let i = 0; i < 8; i++) ajouter(b, masse(88 + 22 * r(), 0.24, 300 + i, { long: 0.05, claq: 0.6 }), t0 + 0.09 * r(), v * (0.4 + 0.4 * r())); }, 7), 0.42, 0.87, 0.9);
const dossier = (i: number) => piece(faire(1.3, (b, r) => {
  ajouter(b, masse(66 - 4 * i, 0.9, 20 + i * 7, { long: 0.17, claq: 0.7, mou: 520 }), 0, 1); ajouter(b, toc(150 - 8 * i, 0.3, 24 + i), 0.004, 0.5);
  for (let k = 0; k < 7; k++) ajouter(b, bruit(0.16, 400 + i * 20 + k, () => 1500 + 1100 * r(), (t) => cl(0.16, t) ** 1.6 * 0.24), 0.05 + 0.11 * k + 0.04 * r(), 1 - k * 0.1);
}, 30 + i), 0.34, 0.85, 0.8);
/** Des pas qui se referment sur lui, puis le tissu saisi. */
const refermer = () => piece(faire(1.1, (b) => { for (const [i, t0] of [0, 0.17, 0.36, 0.55].entries()) ajouter(b, masse(92 + i * 5, 0.24, 60 + i, { long: 0.05 }), t0, 0.45 + 0.12 * i); ajouter(b, bruit(0.22, 71, () => 1100, (t) => cl(0.22, t) ** 1.4 * 0.8), 0.66); ajouter(b, masse(78, 0.3, 73, { long: 0.08, claq: 0.2 }), 0.7, 0.7); }), 0.35, 0.85, 0.6);
const ecrin = () => piece(faire(1.0, (b) => { ajouter(b, bande(0.34, 81, (t) => 520 + 500 * t, 7, (t) => cl(0.34, t) ** 1.5 * (0.5 + 0.5 * Math.sin(TAU * 31 * t)) * 0.45), 0); ajouter(b, cloche(1240, 0.4, METAL, 0.07, { frappe: 0.3 }), 0.02, 0.4); ajouter(b, toc(210, 0.24, 83), 0.36, 0.7); }), 0.26, 0.8, 0.5);
const ceinture = () => piece(faire(1.5, (b, r) => { ajouter(b, bande(0.4, 91, () => 620, 0.8, (t) => cl(0.4, t) ** 2 * 0.6), 0); [980, 1320, 760, 1180, 1540, 870].forEach((f, i) => ajouter(b, cloche(f, 0.9, METAL, 0.17, { frappe: 0.12, brillance: 5000 }), 0.1 + i * 0.085 * (0.7 + 0.6 * r()), 0.42 - 0.04 * i)); }, 9), 0.3, 0.83, 0.6);
const tampon = () => piece(faire(1.2, (b) => { ajouter(b, masse(74, 1.0, 101, { long: 0.16, claq: 1.0 }), 0, 1.1); ajouter(b, toc(128, 0.4, 103), 0.002, 0.9); ajouter(b, bande(0.14, 105, () => 900, 1.2, (t) => cl(0.14, t) ** 2 * 0.35), 0.18); }), 0.34, 0.84, 0.7);
/** Marteau de bois sur son socle : un seul coup, sec, et la salle qui le renvoie. */
const marteau = () => piece(faire(1.1, (b) => { ajouter(b, toc(236, 0.6, 111), 0, 1.2); ajouter(b, toc(171, 0.6, 113), 0.001, 0.8); ajouter(b, masse(92, 0.5, 115, { long: 0.07, claq: 0.9 }), 0, 0.8); }), 0.62, 0.89, 1.2);
/** La peine : bourdon très grave qui se resserre, sans mélodie. */
const bourdon = () => fondu(piece(faire(2.6, (b) => { ajouter(b, osc(2.5, (t) => 49 - 2.5 * t, (t) => lisse(t / 0.5) * expo(Math.max(0, t - 0.6), 0.8), (p) => Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p)), 0); ajouter(b, bruit(2.5, 121, () => 210, (t) => cl(2.5, t) ** 1.4 * 0.8), 0); }), 0.4, 0.88, 0.8), 0.05, 0.6);
const papier = (g: number) => piece(faire(0.6, (b, r) => { for (let i = 0; i < 6; i++) ajouter(b, bruit(0.13, g + i, () => 2100 + 1500 * r(), (t) => cl(0.13, t) ** 1.7 * (0.35 + 0.5 * r())), 0.02 + i * 0.075); }, g), 0.18, 0.76, 0.3);

// ------------------------------------------------------------------ La porte
const coupe = (g: number) => piece(faire(1.2, (b) => { ajouter(b, toc(134 - 7 * g, 0.3, 201 + g), 0, 1.1); ajouter(b, cloche(292 - 15 * g, 0.9, METAL, 0.2, { frappe: 0.35 }), 0.004, 0.35); ajouter(b, osc(0.8, (t) => 100 - 46 * t, (t) => expo(t, 0.2) * 0.3, (p) => Math.tanh(3 * Math.sin(p))), 0.01); }), 0.6, 0.9, 1.1);
const page = (g: number) => piece(faire(0.8, (b, r) => { for (let i = 0; i < 26; i++) ajouter(b, bande(0.03, 210 + g * 40 + i, () => 1400 + 2200 * r(), 0.9, (t) => att(t, 0.001) * expo(t, 0.008)), 0.012 * i + 0.006 * r(), 0.5 + 0.5 * (i / 26)); ajouter(b, bruit(0.36, 240 + g, (t) => 2300 - 2600 * t, (t) => cl(0.36, t) ** 1.4 * 0.5), 0.3); }, 210 + g), 0.2, 0.78, 0.4);
/** Un an qui passe : souffle de vent plein de feuilles, ou de neige. */
const saison = () => piece(faire(1.3, (b, r) => { ajouter(b, bande(1.2, 251, (t) => 320 + 900 * cl(1.2, t), 0.8, (t) => cl(1.2, t) ** 1.6), 0); for (let i = 0; i < 22; i++) ajouter(b, bande(0.03, 253 + i, () => 3000, 1, (t) => cl(0.03, t) * 0.18), 0.25 + 0.8 * r()); }, 25), 0.3, 0.82, 0.5);
/** La porte géante : gonds qui gémissent, de plus en plus vite, et la masse d'air poussée devant. Se cale par la FIN. */
function grince(): B {
  const D = 1.5, r = rng(261), b = buf(D);
  let ph = 0, v = 0;
  const src = buf(D);
  for (let i = 0; i < src.length; i++) { const t = i / SR, u = t / D, f = 34 + 46 * u ** 1.6 + 9 * Math.sin(TAU * 1.7 * t); ph += f / SR; if (ph >= 1) { ph -= 1; v = 0.7 + 0.6 * r(); } src[i] = Math.exp(-ph * 9) * v - 0.12; }
  for (const [f, q, a] of [[310, 9, 1], [690, 11, 0.7], [1240, 12, 0.4]]) ajouter(b, filtreBande(src, f, q), 0, a);
  ajouter(b, osc(D, (t) => 41 + 14 * (t / D), (t) => (t / D) ** 1.3 * 0.7), 0); ajouter(b, bruit(D, 263, (t) => 200 + 900 * (t / D) ** 2, (t) => (t / D) ** 2 * 1.1), 0);
  for (let i = 0; i < b.length; i++) b[i] *= lisse(i / SR / 0.25) * (i > b.length - 900 ? (b.length - i) / 900 : 1);
  return b;
}
const claque = () => piece(faire(3.2, (b) => {
  ajouter(b, masse(41, 2.8, 271, { long: 0.62, claq: 1.2, mou: 700 }), 0, 1.3); ajouter(b, toc(97, 0.8, 273), 0.002, 1.1); ajouter(b, cloche(148, 2.2, METAL, 0.45, { frappe: 0.3, brillance: 2400 }), 0.012, 0.4); ajouter(b, masse(52, 1.2, 277, { long: 0.25, claq: 0.6 }), 0.11, 0.4);
  ajouter(b, bruit(1.8, 279, () => 900, (t) => att(t, 0.03) * expo(t, 0.4) * 0.45), 0.02); // la poussière chassée
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.3);
}), 0.6, 0.9, 1.4);

// ------------------------------------------------------------------ Chicago
const sac = (g: number, f: number) => piece(faire(0.6, (b) => { ajouter(b, masse(f, 0.5, g, { long: 0.1, claq: 1.0, mou: 760 }), 0, 1.1); ajouter(b, bande(0.2, g + 5, (t) => 1300 * expo(t, 0.08) + 300, 0.8, (t) => att(t, 0.001) * expo(t, 0.03) * 0.9), 0); ajouter(b, bruit(0.3, g + 7, () => 1500, (t) => cl(0.3, t) ** 2 * 0.16), 0.05); }), 0.26, 0.8, 0.5);
const chaine = () => piece(faire(1.0, (b, r) => { for (let i = 0; i < 12; i++) ajouter(b, cloche(1500 + 1600 * r(), 0.2, METAL, 0.035, { frappe: 0.3 }), 0.02 + 0.075 * i * (0.8 + 0.4 * r()), 0.4 * Math.exp(-i / 6)); }, 311), 0.28, 0.82, 0.4);
/** Un tour de corde : le fouet au sol, puis les deux semelles. */
const saut = () => piece(faire(0.36, (b) => { ajouter(b, bande(0.2, 321, (t) => 700 + 2600 * (t / 0.2), 1.4, (t) => (t / 0.2) ** 2 * cl(0.2, t) * 1.2), 0); ajouter(b, bande(0.03, 323, () => 2500, 0.8, (t) => expo(t, 0.005) * 0.9), 0.19); ajouter(b, masse(104, 0.15, 325, { long: 0.03, claq: 0.2 }), 0.27, 0.5); }), 0.22, 0.78, 0.25);
const gant = (g: number, f: number) => piece(faire(0.5, (b) => { ajouter(b, masse(f, 0.42, g, { long: 0.085, claq: 1.2, mou: 820 }), 0); ajouter(b, aigu(0.03, g + 9, (t) => expo(t, 0.004) * 0.2), 0); }), 0.24, 0.78, 0.4);

// ------------------------------------------------------------------ La Cour suprême
/** Une feuille grande comme une façade se déchire : crépitement qui s'accélère, puis un grand souffle de papier. */
const dechire = () => piece(faire(2.2, (b, r) => {
  for (let i = 0; i < 210; i++) { const u = i / 210; ajouter(b, bande(0.035, 330 + i, () => 900 + 2800 * r(), 0.9, (t) => att(t, 0.0008) * expo(t, 0.009)), 1.0 * u ** 0.85 + 0.01 * r(), (0.5 + 0.7 * r()) * (0.6 + 0.6 * u)); }
  ajouter(b, bruit(1.1, 337, (t) => 1100 + 1900 * (t / 1.1), (t) => (t / 1.1) ** 1.2 * lisse((1.1 - t) / 0.12) * 0.9), 0);
  ajouter(b, bruit(1.1, 339, (t) => 2400 - 1700 * (t / 1.1), (t) => att(t, 0.02) * expo(t, 0.32) * 0.9), 1.02); ajouter(b, masse(58, 0.8, 341, { long: 0.18, claq: 0.2, mou: 400 }), 1.03, 0.7);
}, 33), 0.35, 0.85, 0.8);
const oiseaux = () => piece(faire(1.9, (b, r) => { for (let o = 0; o < 9; o++) { const t0 = 0.28 * r(), per = 0.074 + 0.028 * r(), v = 0.4 + 0.6 * r(); for (let k = 0, t = t0; t < 1.75; k++, t += per * (1 + 0.012 * k)) ajouter(b, bande(0.06, 350 + o * 40 + k, () => 700 + 520 * v, 1.0, (x) => cl(0.06, x) ** 1.4), t, 0.5 * v * Math.exp(-t / 0.7)); } }, 35), 0.35, 0.84, 0.6);
const air = () => fondu(bande(0.46, 361, (t) => 420 + 1500 * cl(0.46, t), 1.0, (t) => cl(0.46, t) ** 2.2), 0.01, 0.1);

// ------------------------------------------------------------------ 1981, 1984
/** Les gants au clou : tintement du clou, cuir contre le pilier, lacets qui se balancent. */
const gantsClou = () => piece(faire(1.5, (b) => { ajouter(b, cloche(2050, 0.4, METAL, 0.06, { frappe: 0.25 }), 0, 0.3); ajouter(b, masse(108, 0.4, 371, { long: 0.08, claq: 0.35, mou: 520 }), 0.03); ajouter(b, masse(124, 0.3, 373, { long: 0.06, claq: 0.25, mou: 480 }), 0.22, 0.5); ajouter(b, masse(118, 0.3, 375, { long: 0.05, claq: 0.15, mou: 440 }), 0.52, 0.22); ajouter(b, bande(0.5, 377, () => 640, 9, (t) => cl(0.5, t) * 0.14 * (0.5 + 0.5 * Math.sin(TAU * 23 * t))), 0.3); }), 0.4, 0.86, 0.9);
const craie = (g: number, n: number) => piece(faire(0.75, (b, r) => { for (let i = 0; i < n; i++) { const t0 = 0.02 + i * 0.2; ajouter(b, toc(620 + 80 * r(), 0.08, g + i), t0, 0.45); ajouter(b, bande(0.15, g + 5 + i, () => 2600 + 500 * r(), 2.4, (t) => cl(0.15, t) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 61 * t)) * 0.8), t0 + 0.012); } }, g), 0.28, 0.82, 0.4);
const flash = () => piece(faire(0.4, (b) => { ajouter(b, aigu(0.05, 391, (t) => att(t, 0.0005) * expo(t, 0.008)), 0); ajouter(b, bande(0.14, 393, () => 2500, 1, (t) => expo(t, 0.022) * 0.9), 0.002); ajouter(b, osc(0.3, (t) => 5000 + 2600 * t, (t) => att(t, 0.05) * expo(t, 0.12) * 0.05), 0.03); }), 0.2, 0.76, 0.3);
/** Une main posée sur l'autre, sur la nappe : à peine un son. */
const main_ = () => piece(faire(0.6, (b) => { ajouter(b, bruit(0.3, 401, () => 720, (t) => cl(0.3, t) ** 1.6 * 0.5), 0); ajouter(b, masse(112, 0.3, 403, { long: 0.05, claq: 0.06, mou: 340 }), 0.2, 0.8); }), 0.2, 0.78, 0.4);

// ------------------------------------------------------------------ Voyages, enfants
const avion = () => fondu(faire(2.6, (b) => { ajouter(b, bande(2.6, 411, (t) => 760 - 190 * t, 0.7, (t) => cl(2.6, t) ** 1.5), 0); ajouter(b, bruit(2.6, 413, () => 280, (t) => cl(2.6, t) ** 1.3 * 1.6), 0); ajouter(b, osc(2.6, (t) => 420 - 62 * t, (t) => cl(2.6, t) ** 2 * 0.08), 0); }), 0.2, 0.7);
/** Petits gants contre la grande paume. */
const tape = (g: number, f: number) => piece(faire(0.26, (b) => { ajouter(b, masse(f, 0.22, g, { long: 0.035, claq: 0.4, mou: 700 }), 0); }), 0.2, 0.76, 0.3);
const grelot = () => piece(faire(1.1, (b, r) => { for (let i = 0; i < 9; i++) ajouter(b, cloche(2300 + 900 * r(), 0.5, [[1, 1, 1], [2.4, 0.3, 0.5]], 0.09, { frappe: 0.1 }), 0.03 + 0.1 * i * (0.8 + 0.4 * r()), 0.34 * Math.exp(-i / 6)); }, 421), 0.3, 0.83, 0.5);
/** Rires d'enfants, sans aucun mot : petites voyelles hautes, saccadées, plusieurs voix. */
const rires = () => piece(faire(2.0, (b, r) => {
  for (let v = 0; v < 4; v++) {
    const f0 = 360 + 170 * r(), n = 5 + Math.floor(3 * r()), brut = buf(1.9), t0 = 0.06 + 0.3 * r();
    let ph = 0;
    for (let i = 0; i < brut.length; i++) { const t = i / SR - t0, k = Math.floor(t / 0.145); if (t < 0 || k >= n) continue; const u = t / 0.145 - k, f = f0 * (1.32 - 0.055 * k) * (1 - 0.16 * u); ph = (ph + f / SR) % 1; brut[i] = (ph < 0.5 ? Math.sin(2 * PI * ph) : 0) * Math.sin(PI * Math.min(1, u * 1.5)) ** 1.3 * (1 - 0.08 * k); }
    for (const [fc, a, q] of [[880, 1, 3], [1500, 0.6, 4], [3100, 0.2, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a * (0.5 + 0.4 * r()));
  }
  for (let i = 0; i < 20; i++) ajouter(b, bande(0.06, 430 + i, () => 1900, 0.9, (t) => cl(0.06, t) * 0.05), 0.1 + 1.4 * r());
}, 43), 0.3, 0.82, 0.5);

// ------------------------------------------------------------------ Atlanta
function foule(o: { dur: number; n: number; f: [number, number]; monte: number; tombe: number; g: number; voy?: number; souffle?: number }): B {
  const b = buf(o.dur), r = rng(o.g), brut = buf(o.dur);
  for (let v = 0; v < o.n; v++) {
    const f0 = o.f[0] * (o.f[1] / o.f[0]) ** r(), t0 = r() * o.monte * 0.8, d = o.dur * (0.6 + 0.4 * r()), vib = 4 + 3 * r(), a = 0.5 + 0.5 * r(), gl = 0.12 + 0.22 * r(), ph = r() * 6;
    let p = r();
    const i0 = Math.round(t0 * SR), i1 = Math.min(b.length, Math.round(d * SR));
    for (let i = i0; i < i1; i++) { const t = (i - i0) / SR, u = t / (d - t0), f = f0 * (1 + gl * Math.sin(PI * Math.min(1, u * 1.6)) - 0.1 * u + 0.02 * Math.sin(TAU * vib * t + ph)); p = (p + f / SR) % 1; brut[i] += (p < 0.55 ? Math.sin((PI * p) / 0.55) ** 2 * 1.5 - 0.41 : -0.41) * a * Math.min(1, t / 0.12) * Math.min(1, (1 - u) * 3); }
  }
  const k = o.voy ?? 1, s = o.souffle ?? 0.5;
  for (const [fc, a, q] of [[620 * k, 1, 3], [1080 * k, 0.75, 4], [2500, 0.18, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a / Math.sqrt(o.n));
  ajouter(b, bande(o.dur, o.g + 1, (t) => 780 + 260 * Math.sin(t * 2.1), 0.6, (t) => s * (0.8 + 0.2 * Math.sin(TAU * 5.3 * t))), 0); ajouter(b, bruit(o.dur, o.g + 3, () => 260, () => s * 1.4), 0);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / o.monte) * (t > o.dur - o.tombe ? lisse((o.dur - t) / o.tombe) : 1); }
  return piece(b, 0.45, 0.88, 1.1);
}
/** Quatre-vingt mille personnes inspirent en même temps. */
const retenue = () => piece(faire(1.5, (b) => { ajouter(b, bande(1.4, 471, (t) => 500 + 1100 * (t / 1.4), 0.9, (t) => cl(1.4, t) ** 1.3 * 0.7), 0); ajouter(b, bruit(1.4, 473, () => 420, (t) => cl(1.4, t) ** 2), 0); }), 0.5, 0.88, 0.7);
function bravos(dur: number, n: number, g: number, monte = 0.35): B {
  const b = buf(dur), r = rng(g);
  for (let p = 0; p < n; p++) { const per = 0.2 + 0.08 * r(), f = 800 + 1400 * r(), v = 0.35 + 0.65 * r(); for (let t = r() * per, k = 0; t < dur - 0.08; t += per * (0.94 + 0.12 * r()), k++) ajouter(b, bande(0.045, g + p * 31 + k, () => f, 1.3, (x) => att(x, 0.0008) * expo(x, 0.009) * v), t); }
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / monte) * lisse((dur - t) / 0.9); }
  return piece(b, 0.35, 0.84, 0.7);
}
const crepite = (b: B, r: () => number, n: number, de: number, a: number, g: number, v = 1) => { for (let i = 0; i < n; i++) { const t = de + (a - de) * r(); dans(b, bande(0.018, g + i, () => 1500 + 3200 * r(), 1.1, (x) => att(x, 0.0004) * expo(x, 0.0035)), t, v * (0.25 + 0.75 * r() ** 2)); } };
const torche = () => piece(faire(1.7, (b, r) => { ajouter(b, bande(1.5, 481, (t) => 260 + 900 * expo(t, 0.25), 0.7, (t) => att(t, 0.09) * expo(t, 0.42) * 1.3), 0); ajouter(b, bruit(1.5, 483, () => 260, (t) => att(t, 0.06) * expo(t, 0.4) * 1.5), 0); crepite(b, r, 40, 0.08, 1.5, 485, 0.5); }, 48), 0.3, 0.84, 0.6);
/** Le feu court le long du câble : sifflement qui monte, étincelles. */
const meche = () => fondu(faire(1.0, (b, r) => { ajouter(b, bande(1.0, 491, (t) => 900 + 2700 * t ** 1.5, 1.5, (t) => att(t, 0.05) * (0.45 + 0.75 * t) * (0.8 + 0.2 * Math.sin(TAU * 37 * t))), 0); ajouter(b, bruit(1.0, 493, () => 420, (t) => t ** 2 * 1.2), 0); crepite(b, r, 90, 0.02, 0.97, 495, 0.8); }, 49), 0.02, 0.04);
/** La vasque : l'air aspiré une fraction de seconde, la déflagration grave et ronde, puis le brasier qui respire. */
const embrase = () => piece(faire(4.6, (b, r) => {
  ajouter(b, osc(3.6, (t) => 36 + 34 * expo(t, 0.09), (t) => att(t, 0.006) * expo(t, 0.75) * 1.4), 0); ajouter(b, masse(60, 1.2, 501, { long: 0.3, claq: 0.8, mou: 900 }), 0, 1.0);
  ajouter(b, bande(4.4, 503, (t) => 240 + 1500 * expo(t, 0.45), 0.6, (t) => att(t, 0.03) * (0.75 * expo(t, 0.7) + 0.32 * lisse((4.4 - t) / 1.6)) * (0.85 + 0.15 * Math.sin(TAU * 7.3 * t) * Math.sin(TAU * 2.1 * t)) * 1.5), 0);
  ajouter(b, bruit(4.4, 505, () => 300, (t) => att(t, 0.03) * (1.4 * expo(t, 0.8) + 0.5 * lisse((4.4 - t) / 1.6))), 0); crepite(b, r, 130, 0.15, 4.2, 507, 0.55);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.25);
}, 50), 0.5, 0.89, 1.2);
/** Feu d'artifice lointain : départ étouffé, éclatement, pluie d'étincelles. */
const fusee = (g: number, f: number) => piece(faire(2.2, (b, r) => { ajouter(b, osc(0.4, (t) => 700 + 900 * t, (t) => cl(0.4, t) ** 2 * 0.05), 0); ajouter(b, masse(f, 1.1, g, { long: 0.26, claq: 0.25, mou: 430 }), 0.42); crepite(b, r, 60, 0.6, 2.0, g + 10, 0.2); passeBas(b, () => 2600); }, g), 0.7, 0.91, 1.3);
const medaille = () => piece(faire(1.6, (b) => { ajouter(b, bruit(0.4, 531, () => 1300, (t) => cl(0.4, t) ** 1.6 * 0.3), 0); [1318, 1976, 2637].forEach((f, i) => ajouter(b, cloche(f, 1.3, [[1, 1, 1], [2.02, 0.4, 0.6], [3.1, 0.2, 0.4]], 0.4, { frappe: 0.12 }), 0.28 + 0.03 * i, 0.42 - 0.1 * i)); }), 0.4, 0.87, 0.8);

// ------------------------------------------------------------------ 1998
const colombe = () => piece(faire(2.0, (b, r) => { for (let k = 0, t = 0.02; t < 1.8; k++, t += 0.115 + 0.006 * k) { ajouter(b, bande(0.1, 540 + k, (x) => 620 + 500 * cl(0.1, x), 0.9, (x) => cl(0.1, x) ** 1.3), t, 0.9 * Math.exp(-t / 1.0) * (0.8 + 0.3 * r())); ajouter(b, osc(0.07, (x) => 1900 + 700 * x * 10, (x) => cl(0.07, x) * 0.025), t + 0.03); } }, 54), 0.45, 0.87, 0.8);

// ------------------------------------------------------------------ Ambiances : boucles de 8 s sans raccord
const N8 = Math.round(8 * SR);
const blanc = (g: number): B => { const b = new Float32Array(N8), r = rng(g); for (let i = 0; i < N8; i++) b[i] = r() * 2 - 1; return b; };
const bandeB = (g: number, f: number, q: number) => periodique(blanc(g), (b) => filtreBande(b, f, q));
const graveB = (g: number, f = 190) => periodique(blanc(g), (b) => passeBas(passeBas(b, () => f), () => f));
const lent = (i: number, k: number, ph = 0) => Math.sin((TAU * k * i) / N8 + ph);
/** Rumeur d'une foule ou d'une salle : voix fondues, sans mot. */
function rumeur(o: { voix: number; g: number; grave: number; coupe: number; rev: number; claps?: number; plus?: (y: B) => void }): B {
  const m = murmure(8, o.g, o.voix), r = rng(o.g + 7);
  let c = 0;
  for (let i = 0; i < N8; i++) c = Math.max(c, Math.abs(m[i]));
  for (let i = 0; i < N8; i++) m[i] /= c || 1;
  for (let k = 0; k < (o.claps ?? 0); k++) dans(m, bande(0.05, o.g + 40 + k, () => 900 + 900 * r(), 1.2, (x) => att(x, 0.001) * expo(x, 0.01)), 8 * r(), 0.2 + 0.2 * r());
  let y = periodique(m, (b) => { const w = reverbe(b, 0.88, 0.45); for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - o.rev) + w[i] * o.rev * 1.4; return b; });
  y = periodique(y, (b) => passeBas(b, () => o.coupe));
  const gr = graveB(o.g + 9);
  for (let i = 0; i < N8; i++) y[i] += gr[i] * o.grave * (0.85 + 0.15 * lent(i, 2));
  o.plus?.(y);
  return y;
}
const piqs = (y: B, n: number, g: number, f: (r: () => number, i: number) => B, v = 0.3) => { const r = rng(g); for (let i = 0; i < n; i++) dans(y, f(r, i), 8 * ((i + 0.8 * r()) / n), v * (0.5 + 0.5 * r())); };
const hiver = (): B => { const a = bandeB(601, 420, 0.9), h = bandeB(603, 1150, 5), g = graveB(605), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const v = 0.55 + 0.3 * lent(i, 2, 1) + 0.15 * lent(i, 5, 2); y[i] = (a[i] * 0.8 + h[i] * 0.35 * Math.max(0, lent(i, 3, 0.6))) * v + g[i] * 0.6; } return y; };
const gym = (): B => rumeur({ voix: 7, g: 611, grave: 0.35, coupe: 1700, rev: 0.5, plus: (y) => { piqs(y, 9, 613, (r) => passeBas(sac(615, 88 + 20 * r()), () => 700), 0.22); piqs(y, 18, 617, () => bande(0.05, 619, () => 1500, 0.9, (t) => cl(0.05, t)), 0.06); } });
const place = (): B => { const a = bandeB(621, 520, 0.7), g = graveB(623), y = new Float32Array(N8); for (let i = 0; i < N8; i++) y[i] = a[i] * 0.16 * (0.8 + 0.2 * lent(i, 3)) + g[i] * 0.5; piqs(y, 7, 625, (r) => { const f = 2700 + 1100 * r(); return faire(0.42, (b) => { for (let k = 0; k < 3; k++) ajouter(b, osc(0.09, (t) => f * (1 + 1.8 * t), (t) => cl(0.09, t) ** 2), k * 0.13); }); }, 0.05); return y; };
const vestiaire = (): B => { const a = bandeB(631, 330, 0.7), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const t = i / SR; y[i] = a[i] * 0.2 + 0.07 * (Math.sin(TAU * 100 * t) + 0.4 * Math.sin(TAU * 200 * t)) * (0.85 + 0.15 * lent(i, 3)); } piqs(y, 3, 633, () => piece(faire(0.2, (b) => ajouter(b, osc(0.14, (t) => 900 + 2600 * t, (t) => att(t, 0.002) * expo(t, 0.025)), 0)), 0.8, 0.9, 1.0), 0.1); return y; };
const presse = (): B => rumeur({ voix: 9, g: 641, grave: 0.3, coupe: 1500, rev: 0.4, plus: (y) => piqs(y, 10, 643, () => bande(0.06, 645, () => 2400, 1.2, (t) => expo(t, 0.012)), 0.11) });
const cabine = (): B => { const a = bandeB(651, 260, 0.6), h = bandeB(653, 1300, 0.6), g = graveB(655, 130), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const t = i / SR; y[i] = a[i] * 0.4 + h[i] * 0.05 + g[i] * 1.2 + 0.08 * Math.sin(TAU * 87.5 * t) * (0.8 + 0.2 * lent(i, 4)); } return y; };
const enfants = (): B => { const m = rumeur({ voix: 12, g: 661, grave: 0.2, coupe: 3200, rev: 0.35 }), h = periodique(m, (b) => passeHaut(b, 420)); piqs(h, 5, 663, (r) => tape(665, 150 + 60 * r()), 0.12); piqs(h, 3, 667, () => grelot(), 0.1); return h; };
/** Le stade entier, la nuit : grande masse basse, souffle large. */
const stade = (): B => rumeur({ voix: 36, g: 671, grave: 1.4, coupe: 1800, rev: 0.8, claps: 26 });
function feuB(g: number, f: number, grave: number, n: number): B { const a = bandeB(g, f, 0.6), lo = graveB(g + 1, 240), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const v = 0.75 + 0.12 * lent(i, 13) + 0.13 * lent(i, 29, 1) * lent(i, 5); y[i] = (a[i] * 0.45 + lo[i] * grave) * v; } crepite(y, rng(g + 3), n, 0, 8, g + 10, 0.55); return y; }

export function genererAliEpreuves(dir: string): void {
  const S = (nom: string, b: B, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("rang", rang()); S("pas-1", pas(11)); S("pas-2", pas(17, 104)); for (let i = 0; i < 4; i++) S(`dossier-${i + 1}`, dossier(i), 0.75); S("refermer", refermer());
  S("ecrin", ecrin()); S("ceinture", ceinture()); S("tampon", tampon(), 0.8); S("marteau", marteau(), 0.8); S("bourdon", bourdon()); S("papier-1", papier(131)); S("papier-2", papier(141));
  for (let i = 0; i < 4; i++) S(`coupe-${i + 1}`, coupe(i)); for (let i = 0; i < 3; i++) S(`page-${i + 1}`, page(i)); S("saison", saison()); S("grince", grince()); S("claque", claque(), 0.88);
  S("sac-1", sac(301, 86)); S("sac-2", sac(307, 96)); S("sac-3", sac(313, 78)); S("chaine", chaine(), 0.5); S("saut", saut()); S("gants-1", gant(327, 128)); S("gants-2", gant(329, 142));
  S("dechire", dechire()); S("oiseaux", oiseaux()); S("air", air());
  S("gants-clou", gantsClou()); S("craie-1", craie(381, 2)); S("craie-2", craie(385, 2)); S("flash", flash()); S("main", main_(), 0.5);
  S("avion-passe", avion()); S("tape-1", tape(415, 160)); S("tape-2", tape(417, 182)); S("grelot", grelot(), 0.5); S("rires", rires(), 0.6);
  S("clameur", foule({ dur: 3.2, n: 66, f: [110, 380], monte: 0.5, tombe: 1.6, g: 441 })); S("clameur-longue", foule({ dur: 7.0, n: 90, f: [105, 430], monte: 0.35, tombe: 3.0, g: 451, souffle: 0.55 })); S("oh", foule({ dur: 1.9, n: 56, f: [110, 300], monte: 0.2, tombe: 1.3, g: 461, voy: 0.75 }));
  S("retenue", retenue(), 0.6); S("bravos", bravos(4.2, 60, 511)); S("bravos-doux", bravos(2.8, 22, 521, 0.6), 0.6);
  S("torche", torche()); S("meche", meche()); S("embrase", embrase(), 0.88); S("fusee-1", fusee(551, 58)); S("fusee-2", fusee(561, 66)); S("fusee-3", fusee(571, 52)); S("medaille", medaille(), 0.6); S("colombe", colombe(), 0.6);
  S("amb-salle", rumeur({ voix: 6, g: 581, grave: 0.45, coupe: 1100, rev: 0.75 }), 0.5); S("amb-tribunal", rumeur({ voix: 10, g: 591, grave: 0.4, coupe: 1200, rev: 0.7 }), 0.5); S("amb-hiver", hiver(), 0.5); S("amb-gym", gym(), 0.55); S("amb-place", place(), 0.45);
  S("amb-vestiaire", vestiaire(), 0.4); S("amb-presse", presse(), 0.5); S("amb-cabine", cabine(), 0.5); S("amb-enfants", enfants(), 0.5); S("amb-stade", stade(), 0.6); S("amb-flamme", feuB(681, 520, 1.1, 150), 0.5); S("amb-brasier", feuB(691, 340, 2.0, 210), 0.6);
  S("amb-paix", rumeur({ voix: 14, g: 701, grave: 0.4, coupe: 1400, rev: 0.6 }), 0.5);
}
