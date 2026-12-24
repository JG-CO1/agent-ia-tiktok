/**
 * Bruitages du Short « Je sais négocier » (marche) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son ni d'un
 * air existant). Famille maison : la POMME (bois creux et mat) et la CRAIE.
 *   POMMES : avalanche, pluie, pomme-a/b/c, roule, bonk ; ARDOISE : craie-a/b/c, efface ; MARCHANDER : troc, tope, caisse, piece, tourne, etiquette, zip, tirelire ;
 *   FOULE : foule-cri, foule-oh, foule-rire, bravo ; VILLE : fouet, hochet, cloches, assiette, roucoule, moineau, envol, sonnerie, chute-note, croc, wouf, queue, eventail ;
 *   BRUNO : sanglot, secoue, cles ; MAMIE : pas-geant, tremble, montee, convoi, manege, vache, klaxon, moteur, roulettes ;
 *   LE SILENCE : western, western-b (air maison : quatre notes de guitare grave, une cloche, le vent), glisse, regard, grince, volet, goutte, herbe ;
 *   MAISON : tic, tac, journal, tasse, aspirateur, genoux, aiguilles, plumeau, pointe, oups, fin.
 *   Boucles (8 s, sans raccord) : marche (foule, pigeons), classe, rue (moineaux, vent), maison (pendule).
 * Générés par `npx tsx scripts/gen-sfx-marche.ts` dans video/public/sfx/marche/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, filtreBande, cloche, pasPierre, marimba, pizz, riser, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], TOLE: Partiel[] = [[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.5, 0.6], [3.3, 0.35, 0.4], [4.7, 0.2, 0.3]], PIECE: Partiel[] = [[1, 1, 1], [1.52, 0.6, 0.8], [2.63, 0.4, 0.5], [4.1, 0.2, 0.3]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scie = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
type Fo = Array<[number, number, number]>;
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Fo) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }
const A: Fo = [[750, 1, 5], [1250, 0.7, 6], [2600, 0.15, 9]], OH: Fo = [[480, 1, 5], [900, 0.6, 7], [2500, 0.1, 9]], OU: Fo = [[400, 1, 5], [820, 0.6, 7], [2500, 0.1, 9]];
const twang = (f: number, d: number, v = 13, chute = 0.25) => osc(d, (t) => f * (1 + 0.32 * Math.cos(TAU * v * t) * expo(t, d * 0.4)) * (1 - chute * (t / d)), (t) => att(t, 0.002) * expo(t, d * 0.3), gorge);

// ------------------------------------------------------------------ Les pommes
/** une pomme : bois creux et mat */
const poc = (f: number, g: number) => { const b = buf(0.22); ajouter(b, cloche(f, 0.12, BOIS, 0.018, { frappe: 0.8, brillance: 2600 }), 0, 0.9); ajouter(b, bruit(0.07, g, () => 520, (t) => att(t, 0.001) * expo(t, 0.014) * 1.3), 0); ajouter(b, osc(0.09, (t) => f * 0.45 * (1 + 0.8 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.024)), 0, 0.8); return b; };
/** LE premier son : un homme de cent kilos dans une pyramide de pommes ; le coup, les planches, puis soixante-dix pommes */
function avalanche() {
  const b = buf(2.3), r = rng(91000); ajouter(b, osc(0.5, (t) => 58 + 120 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.12) * 1.5), 0); ajouter(b, bruit(0.25, 91001, () => 1300, (t) => att(t, 0.001) * expo(t, 0.05) * 1.6), 0); for (let k = 0; k < 4; k++) ajouter(b, cloche(240 + 90 * k, 0.25, BOIS, 0.04, { frappe: 1, brillance: 3600 }), 0.02 + 0.045 * k, 0.7);
  for (let k = 0; k < 74; k++) { const a = 0.02 + 1.75 * (k / 74) ** 1.5 + 0.05 * r(); ajouter(b, poc(230 + 260 * r(), 91010 + k), a, (0.95 - 0.7 * (k / 74)) * (0.5 + 0.6 * r())); } for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.55, 1.6); return fondu(salle(b, 0.22, 0.8, 0.3), 0.0005, 0.4);
}
/** l'averse de cadeaux : ça tombe, ça s'empile, ça n'en finit plus */
const pluie = () => fait(2.6, (b) => { const r = rng(91200); for (let k = 0; k < 80; k++) { const a = 2.3 * (k / 80) ** 0.9 + 0.03 * r(); ajouter(b, poc(210 + 320 * r(), 91210 + k), a, bosse(a, 2.6, 0.5) * (0.4 + 0.6 * r())); } for (const a of [0.42, 0.7, 1.1, 1.45, 1.75]) { ajouter(b, cloche(190 + 60 * r(), 0.3, BOIS, 0.05, { frappe: 1, brillance: 3000 }), a, 1.1); ajouter(b, bruit(0.12, 91300 + Math.round(a * 100), () => 600, (t) => expo(t, 0.03) * 1.2), a); } }, { h: 0.24, r: 0.5 });
const pomme = (f: number, g: number) => fait(0.5, (b) => { ajouter(b, poc(f, g), 0, 1); ajouter(b, poc(f * 1.12, g + 1), 0.17, 0.45); ajouter(b, poc(f * 1.2, g + 2), 0.27, 0.22); }, { h: 0.14 });
const roule = () => fait(1.1, (b) => { for (let k = 0; k < 13; k++) ajouter(b, poc(250 + 14 * (k % 3), 91400 + k), 0.9 * (k / 13) ** 1.3, 0.5 * (1 - 0.055 * k)); }, { h: 0.12 });
/** une pomme sur le crâne */
const bonk = () => fait(0.8, (b) => { ajouter(b, poc(420, 91500), 0, 1.1); ajouter(b, cloche(640, 0.3, BOIS, 0.05, { frappe: 0.7 }), 0, 0.8); ajouter(b, twang(330, 0.6, 14), 0.04, 0.45); }, { h: 0.2 });

// ------------------------------------------------------------------ L'ardoise
const craie = (n: number, g: number) => fait(0.12 + n * 0.1, (b) => { for (let k = 0; k < n; k++) { const a = 0.02 + k * 0.1 + 0.012 * (k % 2); ajouter(b, cloche(2100 - 130 * (k % 3), 0.05, BOIS, 0.008, { frappe: 0.9, brillance: 7000 }), a, 0.75); ajouter(b, bande(0.075, g + k, () => 3900 + 500 * (k % 2), 1.8, (t) => bosse(t, 0.075) * 0.7), a + 0.005); } }, { h: 0.2 });
const efface = () => fait(0.34, (b) => { for (const [a, k] of [[0, 0], [0.13, 1]]) ajouter(b, bande(0.15, 92000 + k, (t) => 1500 + 1500 * bosse(t, 0.15), 0.8, (t) => bosse(t, 0.15, 1.1)), a, 0.9); }, { h: 0.1 });

// ------------------------------------------------------------------ Marchander
const piece = () => fait(0.8, (b) => { ajouter(b, cloche(2350, 0.7, PIECE, 0.16, { frappe: 0.5 }), 0, 0.9); ajouter(b, cloche(3120, 0.5, PIECE, 0.1, { frappe: 0.4 }), 0.05, 0.5); }, { h: 0.25, r: 0.35 });
const tourne = () => fait(1.1, (b) => { let a = 0; for (let k = 0; k < 15; k++) { ajouter(b, cloche(2200 + 60 * (k % 2), 0.16, PIECE, 0.03, { frappe: 0.4 }), a, 0.5 - 0.022 * k); a += 0.095 - 0.0045 * k; } }, { h: 0.22 });
/** marché conclu : deux petites cloches et un tiroir */
const caisse = () => fait(0.9, (b) => { ajouter(b, cloche(420, 0.12, TOLE, 0.02, { frappe: 0.9, brillance: 4200 }), 0, 0.8); ajouter(b, bande(0.14, 92100, () => 1800, 1, (t) => bosse(t, 0.14) * 0.6), 0.03); ajouter(b, cloche(midi(88), 0.7, PARTIELS_BRONZE, 0.17, { frappe: 0.4 }), 0.13, 0.8); ajouter(b, cloche(midi(93), 0.7, PARTIELS_BRONZE, 0.17, { frappe: 0.4 }), 0.22, 0.7); }, { h: 0.3, r: 0.4 });
const troc = () => fait(0.6, (b) => { for (const [a, f] of [[0, 260], [0.1, 390]]) { ajouter(b, osc(0.13, (t) => f * (1 + 2.2 * t), (t) => bosse(t, 0.13, 0.9) * 0.9, gorge), a); ajouter(b, bruit(0.04, 92150 + f, () => 1500, (t) => expo(t, 0.008)), a, 0.6); } ajouter(b, cloche(midi(91), 0.4, PARTIELS_BRONZE, 0.1, { frappe: 0.3 }), 0.17, 0.5); }, { h: 0.2 });
const paf = (f: number, g: number) => fait(0.32, (b) => { ajouter(b, bande(0.06, g, () => f, 1, (t) => att(t, 0.0008) * expo(t, 0.013) * 1.8), 0); ajouter(b, bruit(0.1, g + 1, () => 460, (t) => expo(t, 0.022) * 1.3), 0); }, { h: 0.2 });
const etiquette = () => fait(0.4, (b) => { ajouter(b, bande(0.05, 92200, () => 1500, 1, (t) => att(t, 0.0006) * expo(t, 0.011) * 1.9), 0); ajouter(b, bruit(0.08, 92201, () => 700, (t) => expo(t, 0.018) * 1.2), 0); ajouter(b, bande(0.16, 92202, (t) => 3400 - 6000 * t, 1.6, (t) => bosse(t, 0.16) * 0.4), 0.05); }, { h: 0.18 });
const zip = () => fait(0.4, (b) => { for (let k = 0; k < 14; k++) ajouter(b, bande(0.02, 92250 + k, () => 2600 + 90 * k, 1.6, (t) => bosse(t, 0.02) * 0.9), k * 0.019, 0.6); ajouter(b, cloche(1500, 0.08, TOLE, 0.014, { frappe: 0.7 }), 0.29, 0.6); }, { h: 0.12 });
const tirelire = () => fait(0.8, (b) => { const r = rng(92300); for (let k = 0; k < 15; k++) ajouter(b, cloche(1500 + 1700 * r(), 0.16, PIECE, 0.026, { frappe: 0.7 }), 0.62 * r(), 0.3 + 0.35 * r()); for (let k = 0; k < 4; k++) ajouter(b, cloche(760, 0.1, BOIS, 0.02, { frappe: 0.6 }), k * 0.15, 0.4); }, { h: 0.18 });

// ------------------------------------------------------------------ La foule (voyelles, aucun mot)
const choeurs = (sec: number, n: number, g: number, F: Fo, f0: number, f1: number, courbe: (t: number, d: number) => number, h = 0.4) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const f = f0 + (f1 - f0) * r(), d = sec * (0.5 + 0.3 * r()); ajouter(b, voyelle(d, (t) => f * courbe(t, d) * (1 + 0.012 * Math.sin(TAU * 5 * t + k)), (t) => bosse(t, d, 0.55), F.map(([x, a, q]) => [x * (0.92 + 0.16 * r()), a, q] as [number, number, number])), 0.1 * r(), 0.34); } }, { h, decay: 0.84, r: 0.4 });
const cri = () => choeurs(1.4, 20, 92400, A, 230, 480, (t, d) => 1 + 0.5 * lisse(t / 0.12) - 0.35 * (t / d));
const oh = () => choeurs(1.5, 16, 92500, OH, 150, 360, (t, d) => 1 + 0.3 * lisse(t / 0.25) - 0.12 * (t / d));
const rires = () => fait(1.8, (b) => { const r = rng(92600); for (let q = 0; q < 7; q++) { const f = 190 + 260 * r(), n = 5 + Math.floor(3 * r()), a0 = 0.25 * r(), p = 0.14 + 0.03 * r(); for (let k = 0; k < n; k++) ajouter(b, voyelle(0.11, (t) => f * (1.14 - 0.05 * k + 0.2 * bosse(t, 0.11)), (t) => bosse(t, 0.11, 0.8), A), a0 + k * p, 0.7 * (1 - 0.09 * k)); } }, { h: 0.32, r: 0.4 });
const bravo = () => fait(1.6, (b) => { const r = rng(92700); for (let k = 0; k < 34; k++) { const a = 1.35 * r(); ajouter(b, bande(0.05, 92710 + k, () => 1000 + 700 * r(), 1, (t) => att(t, 0.0008) * expo(t, 0.011) * 1.7), a, bosse(a + 0.1, 1.6, 0.4) * (0.4 + 0.5 * r())); } }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ La ville
const fouet = (sec = 0.42, g = 93000) => fait(sec, (b) => ajouter(b, bande(sec, g, (t) => 500 + 4200 * bosse(t, sec, 1.3), 0.9, (t) => bosse(t, sec, 1.2) * 1.2), 0), { h: 0.12 });
const hochet = () => fait(0.55, (b) => { for (let k = 0; k < 6; k++) ajouter(b, bande(0.05, 93050 + k, () => 5200, 1.4, (t) => bosse(t, 0.05, 1.1)), k * 0.075, 0.8 - 0.08 * k); }, { h: 0.12 });
const cloches = () => fait(1.5, (b) => { [72, 79, 76, 84].forEach((m, k) => ajouter(b, cloche(midi(m), 1.1, PARTIELS_BRONZE, 0.3, { frappe: 0.4 }), k * 0.15, 0.6)); }, { h: 0.45, decay: 0.86, r: 0.6 });
const assiette = () => fait(0.6, (b) => { ajouter(b, cloche(1180, 0.4, TOLE, 0.05, { frappe: 0.7, brillance: 7000 }), 0, 0.8); ajouter(b, bande(0.3, 93100, (t) => 2200 + 900 * Math.sin(TAU * 9 * t), 1.6, (t) => bosse(t, 0.3) * 0.5), 0.12); }, { h: 0.2 });
const roucoule = () => fait(1.0, (b) => { for (const [a, d, f] of [[0, 0.2, 300], [0.24, 0.42, 360], [0.7, 0.2, 290]]) ajouter(b, osc(d, (t) => f * (1 + 0.14 * bosse(t, d) + 0.05 * Math.sin(TAU * 23 * t)), (t) => bosse(t, d, 0.6) * (0.65 + 0.35 * Math.sin(TAU * 23 * t)), gorge), a, 0.8); }, { h: 0.2 });
const moineau = () => fait(0.6, (b) => { for (let k = 0; k < 4; k++) ajouter(b, osc(0.08, (t) => (3300 + 260 * (k % 2)) * (1 + 0.24 * Math.sin((Math.PI * t) / 0.08)), (t) => bosse(t, 0.08, 1.1) * 0.8), k * 0.12); }, { h: 0.18 });
const envol = () => fait(1.4, (b) => { const r = rng(93200); for (let k = 0; k < 34; k++) { const a = 1.1 * (k / 34) ** 0.8; ajouter(b, bande(0.06, 93210 + k, () => 700 + 900 * r(), 0.9, (t) => bosse(t, 0.06, 1.1)), a + 0.02 * r(), (0.9 - 0.65 * (k / 34)) * (0.5 + 0.5 * r())); } }, { h: 0.3, r: 0.4 });
/** la note descend, une marche à la fois, puis « couac » */
const chuteNote = () => fait(1.6, (b) => { [79, 77, 76, 74, 72, 70].forEach((m, k) => ajouter(b, marimba(m, 0.5, 1), k * 0.15, 0.85 - 0.04 * k)); ajouter(b, osc(0.42, (t) => 196 * (1 - 0.3 * (t / 0.42)) * (1 + 0.03 * Math.sin(TAU * 7 * t)), (t) => bosse(t, 0.42, 0.6) * 0.5, glotte), 0.98); }, { h: 0.22, r: 0.3 });
const croc = (g: number, f: number) => fait(0.35, (b) => { ajouter(b, cloche(f, 0.1, BOIS, 0.016, { frappe: 1, brillance: 4600 }), 0, 0.9); for (let k = 0; k < 5; k++) ajouter(b, bande(0.03, g + k, () => 1700 + 300 * (k % 3), 1.1, (t) => expo(t, 0.008) * 1.4), 0.09 + k * 0.026, 0.7); }, { h: 0.14 });
/** un petit « ouf » de basset, très digne */
const wouf = () => fait(0.5, (b) => { ajouter(b, voyelle(0.2, (t) => 165 * (1 + 0.5 * bosse(t, 0.2)), (t) => bosse(t, 0.2, 0.6) * 1.2, OU), 0); ajouter(b, bruit(0.12, 93300, () => 900, (t) => bosse(t, 0.12) * 0.5), 0.02); }, { h: 0.2 });
const queue = () => fait(0.9, (b) => { for (let k = 0; k < 4; k++) ajouter(b, bruit(0.08, 93350 + k, () => 340, (t) => att(t, 0.002) * expo(t, 0.02) * 1.6), k * 0.2, 0.9); }, { h: 0.12 });
const eventail = () => fait(1.0, (b) => { for (let k = 0; k < 6; k++) ajouter(b, bande(0.13, 93400 + k, (t) => 900 + 900 * bosse(t, 0.13), 0.8, (t) => bosse(t, 0.13, 1.2)), k * 0.15, 0.7); }, { h: 0.1 });
const sanglot = () => fait(1.5, (b) => { for (let k = 0; k < 4; k++) ajouter(b, voyelle(0.24, (t) => (330 - 22 * k) * (1 + 0.22 * bosse(t, 0.24) + 0.03 * Math.sin(TAU * 9 * t)), (t) => bosse(t, 0.24, 0.7), OU), 0.24 * k, 0.95 - 0.1 * k); ajouter(b, voyelle(0.42, (t) => 300 * (1 - 0.35 * (t / 0.42)), (t) => bosse(t, 0.42, 0.6), OH), 1.0, 0.8); }, { h: 0.2, r: 0.3 });
const secoue = () => fait(0.9, (b) => { for (let k = 0; k < 6; k++) ajouter(b, bande(0.1, 93500 + k, () => 900 + 300 * (k % 2), 1.1, (t) => bosse(t, 0.1, 1.2)), k * 0.125, 0.95 - 0.08 * k); }, { h: 0.12 });
const cles = () => fait(0.9, (b) => { const r = rng(93600); for (let k = 0; k < 14; k++) ajouter(b, cloche(2100 + 1900 * r(), 0.22, PIECE, 0.04, { frappe: 0.6 }), 0.55 * r(), 0.3 + 0.35 * r()); }, { h: 0.22 });

// ------------------------------------------------------------------ Mamie et tout le marché
const pasGeant = () => fait(0.9, (b) => { ajouter(b, osc(0.6, (t) => 42 + 60 * expo(t, 0.04), (t) => att(t, 0.003) * expo(t, 0.16) * 1.6), 0); ajouter(b, bruit(0.3, 94000, () => 240, (t) => att(t, 0.002) * expo(t, 0.07) * 1.2), 0); for (let k = 0; k < 6; k++) ajouter(b, poc(280 + 40 * k, 94010 + k), 0.09 + 0.05 * k, 0.24); }, { h: 0.3, decay: 0.84, r: 0.4 });
const tremble = () => fait(1.7, (b) => { ajouter(b, bruit(1.6, 94100, () => 130, (t) => bosse(t, 1.6, 0.6) * (0.75 + 0.25 * Math.sin(TAU * 17 * t)) * 1.7), 0); for (let k = 0; k < 24; k++) ajouter(b, poc(240 + 30 * (k % 5), 94110 + k), 0.06 * k, 0.22 * bosse(0.06 * k, 1.6)); }, { h: 0.14, r: 0.4 });
const montee = () => { const b = riser(1.2); ajouter(b, osc(1.2, (t) => 110 * 4 ** (t / 1.2), (t) => (t / 1.2) ** 2 * 0.45 * (0.6 + 0.4 * Math.sin(TAU * (6 + 14 * t) * t)), gorge), 0); return fondu(b, 0.02, 0.012); };
/** ELLE REVIENT AVEC LE MARCHÉ : coup grave, fanfare de trois notes, roues, cloches, pommes */
function convoi() {
  const b = buf(2.6), r = rng(94200); ajouter(b, osc(1.1, (t) => 40 + 150 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.28) * 1.7), 0); ajouter(b, bruit(1.0, 94201, (t) => 5200 * expo(t, 0.16) + 240, (t) => att(t, 0.001) * expo(t, 0.18) * 1.6), 0);
  for (const [a, d, N] of [[0.06, 0.26, [55, 62, 67, 71]], [0.34, 0.22, [57, 64, 69, 72]], [0.6, 1.5, [60, 67, 72, 76, 79]]] as Array<[number, number, number[]]>) for (const m of N) ajouter(b, passeBas(osc(d, (t) => midi(m) * (1 + 0.004 * Math.sin(TAU * 5.5 * t)), (t) => att(t, 0.018) * lisse((d - t) / Math.min(0.5, d * 0.5)) * 0.36, glotte), (t) => 900 + 2600 * lisse(t / 0.12)), a);
  ajouter(b, passeBas(bruit(2.2, 94210, () => 210, (t) => bosse(t, 2.2, 0.5) * (0.7 + 0.3 * Math.sin(TAU * 13 * t)) * 0.9), () => 700), 0.25); for (let k = 0; k < 26; k++) ajouter(b, k % 3 ? poc(230 + 300 * r(), 94220 + k) : cloche(1500 + 1900 * r(), 0.3, PARTIELS_BRONZE, 0.07, { frappe: 0.4 }), 0.25 + 2.0 * r(), 0.12 + 0.2 * r());
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.5, 1.7); return fondu(salle(b, 0.32, 0.85, 0.5), 0.0005, 0.8);
}
/** orgue de manège : air maison, trois temps */
const manege = () => fait(2.4, (b) => { const M = [79, 76, 72, 77, 74, 71, 76, 79, 84], B = [48, 55, 55, 50, 57, 57, 48, 55, 60]; M.forEach((m, k) => { ajouter(b, osc(0.24, (t) => midi(m) * (1 + 0.006 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.012) * lisse((0.24 - t) / 0.08) * 0.5, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(4 * p)), k * 0.245); ajouter(b, osc(0.2, () => midi(B[k]), (t) => att(t, 0.01) * lisse((0.2 - t) / 0.08) * 0.4, gorge), k * 0.245); }); }, { h: 0.3, r: 0.5 });
const vache = () => fait(1.5, (b) => { ajouter(b, voyelle(1.25, (t) => 128 * (1 + 0.28 * lisse(t / 0.35) - 0.18 * lisse((t - 0.7) / 0.5)) * (1 + 0.012 * Math.sin(TAU * 6 * t)), (t) => bosse(t, 1.25, 0.5) * 1.2, [[320, 1, 4], [720, 0.7, 6], [2300, 0.12, 8]]), 0); ajouter(b, cloche(760, 0.5, PARTIELS_BRONZE, 0.09, { frappe: 0.6 }), 0.1, 0.4); ajouter(b, cloche(760, 0.5, PARTIELS_BRONZE, 0.09, { frappe: 0.6 }), 0.55, 0.3); }, { h: 0.25, r: 0.4 });
const klaxon = () => fait(0.7, (b) => { for (const [a, d] of [[0, 0.13], [0.2, 0.32]]) for (const f of [330, 415]) ajouter(b, passeBas(osc(d, () => f, (t) => att(t, 0.008) * lisse((d - t) / 0.04) * 0.7, glotte), () => 2200), a); }, { h: 0.3 });
const moteur = () => fait(2.0, (b) => { ajouter(b, passeBas(osc(1.9, (t) => 74 - 26 * lisse(t / 1.4) + 2 * Math.sin(TAU * 5 * t), (t) => bosse(t, 1.9, 0.5) * (0.7 + 0.3 * Math.sin(TAU * 27 * t)), scie), () => 720), 0, 1.5); ajouter(b, bande(0.35, 94300, () => 2300, 1.6, (t) => bosse(t, 0.35) * 0.45), 1.25); }, { h: 0.12, r: 0.3 });
const roulettes = (sec: number) => fait(sec, (b) => { const n = Math.floor(sec / 0.17); for (let k = 0; k < n; k++) { ajouter(b, osc(0.09, (t) => 1350 + 240 * (k % 2) + 500 * t, (t) => bosse(t, 0.09) * 0.2, gorge), k * 0.17); ajouter(b, bruit(0.06, 94400 + k, () => 420, (t) => expo(t, 0.015)), k * 0.17 + 0.05, 0.7); } }, { h: 0.12 });

// ------------------------------------------------------------------ Le silence (western maison)
/** corde grave pincée, un peu tremblée */
const corde = (m: number, d: number) => { const f = midi(m); return passeBas(osc(d, (t) => f * (1 + 0.004 * Math.sin(TAU * 6.5 * t) + 0.02 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, d * 0.32) * (0.8 + 0.2 * Math.sin(TAU * 7 * t)), scie), (t) => 420 + 2600 * expo(t, 0.16)); };
function western(sec: number, notes: Array<[number, number]>, cl: number[]) {
  return fait(sec, (b) => { ajouter(b, bande(sec, 95000, (t) => 620 + 260 * Math.sin(TAU * 0.31 * t) + 90 * Math.sin(TAU * 0.83 * t), 5, (t) => bosse(t, sec, 0.35) * 0.55), 0); for (const [a, m] of notes) { ajouter(b, corde(m, 1.5), a, 0.95); ajouter(b, corde(m + 12, 1.0), a + 0.012, 0.22); } for (const a of cl) ajouter(b, cloche(midi(57), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.4 }), a, 0.42); }, { h: 0.5, decay: 0.88, queue: 0.5, r: 0.6 });
}
const glisse = () => fait(0.6, (b) => { ajouter(b, bande(0.32, 95100, (t) => 3600 - 6000 * t, 1.4, (t) => bosse(t, 0.32, 1.1) * 0.7), 0); ajouter(b, cloche(2700, 0.25, TOLE, 0.04, { frappe: 0.6 }), 0.3, 0.5); }, { h: 0.25 });
/** les deux yeux : un accord grave qui s'ouvre */
const regard = () => fait(1.4, (b) => { for (const [m, g] of [[33, 1], [40, 0.7], [45, 0.6], [52, 0.35]]) ajouter(b, passeBas(osc(1.25, (t) => midi(m) * (1 + 0.005 * Math.sin(TAU * 5 * t)), (t) => att(t, 0.02) * lisse((1.25 - t) / 0.7) * 0.55 * g, scie), (t) => 300 + 1500 * lisse(t / 0.4)), 0); ajouter(b, aigu(0.5, 95200, (t) => bosse(t, 0.5, 1.3) * 0.1), 0.05); }, { h: 0.45, decay: 0.86, r: 0.6 });
const grince = () => fait(0.9, (b) => { ajouter(b, passeBas(osc(0.75, (t) => 300 + 150 * Math.sin(TAU * 1.1 * t) + 14 * Math.sin(TAU * 27 * t), (t) => bosse(t, 0.75, 0.7) * (0.45 + 0.55 * Math.max(0, Math.sin(TAU * 31 * t))) * 0.7, scie), () => 2100), 0); }, { h: 0.3 });
const volet = () => fait(0.7, (b) => { for (const [a, g] of [[0, 1], [0.21, 0.5]]) { ajouter(b, cloche(310, 0.2, BOIS, 0.03, { frappe: 1, brillance: 3200 }), a, g); ajouter(b, bruit(0.1, 95300 + a * 100, () => 700, (t) => att(t, 0.001) * expo(t, 0.022) * 1.4), a, g); } }, { h: 0.4, decay: 0.85, r: 0.4 });
const goutte = () => fait(0.45, (b) => { ajouter(b, osc(0.1, (t) => 780 + 1500 * lisse(t / 0.07), (t) => bosse(t, 0.1, 1.2)), 0); ajouter(b, osc(0.06, (t) => 1500 + 800 * (t / 0.06), (t) => bosse(t, 0.06, 1.2) * 0.4), 0.1); }, { h: 0.55, decay: 0.86 });
const herbe = () => fait(1.7, (b) => { for (let k = 0; k < 7; k++) ajouter(b, bande(0.2, 95400 + k, (t) => 2300 + 900 * bosse(t, 0.2), 1, (t) => bosse(t, 0.2, 1.1) * 0.8), k * 0.21, bosse(k * 0.21 + 0.1, 1.7, 0.6)); }, { h: 0.12 });

// ------------------------------------------------------------------ La maison, la fin
const tic = (f: number) => fait(0.3, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.9, brillance: 4200 }), 0), { h: 0.4, decay: 0.82 });
const journal = () => fait(0.6, (b) => { const r = rng(96000); for (let k = 0; k < 10; k++) ajouter(b, bande(0.06, 96001 + k, () => 2000 + 3000 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.016)), 0.42 * r(), 0.4 + 0.5 * r()); ajouter(b, bande(0.3, 96020, (t) => 1500 + 2000 * bosse(t, 0.3), 0.9, (t) => bosse(t, 0.3) * 0.5), 0); }, { h: 0.12 });
const tasse = () => fait(0.6, (b) => { ajouter(b, cloche(1720, 0.4, TOLE, 0.045, { frappe: 0.8, brillance: 7000 }), 0, 0.8); ajouter(b, cloche(330, 0.14, BOIS, 0.024, { frappe: 0.8 }), 0, 0.8); ajouter(b, cloche(1740, 0.2, TOLE, 0.02, { frappe: 0.5 }), 0.07, 0.3); }, { h: 0.35 });
const aspirateur = () => fait(1.9, (b) => { ajouter(b, passeBas(osc(1.8, (t) => 90 + 170 * lisse(t / 0.45) + 3 * Math.sin(TAU * 7 * t), (t) => att(t, 0.05) * lisse((1.8 - t) / 0.5) * 0.7, scie), () => 1500), 0); ajouter(b, bruit(1.8, 96100, (t) => 900 + 1300 * lisse(t / 0.45), (t) => att(t, 0.08) * lisse((1.8 - t) / 0.5) * 0.7), 0); }, { h: 0.1, r: 0.3 });
const genoux = () => fait(0.6, (b) => { for (const a of [0, 0.06]) { ajouter(b, osc(0.16, (t) => 90 + 90 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.045) * 1.2), a); ajouter(b, bruit(0.1, 96200 + a * 100, () => 520, (t) => expo(t, 0.02)), a, 0.8); } ajouter(b, bande(0.3, 96210, () => 1100, 1, (t) => bosse(t, 0.3) * 0.4), 0.1); }, { h: 0.14 });
const aiguilles = () => fait(0.9, (b) => { for (let k = 0; k < 7; k++) ajouter(b, cloche(k % 2 ? 2500 : 2050, 0.07, TOLE, 0.012, { frappe: 0.7 }), k * 0.115 + 0.01 * (k % 3), 0.6); }, { h: 0.16 });
const plumeau = () => fait(0.6, (b) => { for (let k = 0; k < 3; k++) ajouter(b, bande(0.18, 96300 + k, (t) => 1500 + 1700 * bosse(t, 0.18), 0.8, (t) => bosse(t, 0.18, 1.2)), k * 0.17, 0.7); }, { h: 0.08 });
const pointe = () => fait(0.6, (b) => { ajouter(b, bande(0.22, 96400, (t) => 800 + 4000 * t, 1, (t) => bosse(t, 0.22, 1.2) * 0.7), 0); ajouter(b, marimba(74, 0.4, 1), 0.16, 0.9); ajouter(b, marimba(81, 0.4, 1), 0.23, 0.6); }, { h: 0.2 });
const oups = () => fait(0.6, (b) => { ajouter(b, osc(0.16, (t) => 520 - 1300 * t, (t) => bosse(t, 0.16, 0.8) * 0.9, gorge), 0); ajouter(b, osc(0.2, (t) => 300 - 420 * t, (t) => bosse(t, 0.2, 0.8) * 0.8, gorge), 0.19); }, { h: 0.18 });
const fin = () => fait(1.3, (b) => { ajouter(b, pizz(52, 0.5, 1), 0, 0.9); ajouter(b, pizz(59, 0.5, 1), 0.2, 0.8); ajouter(b, pizz(64, 0.6, 1), 0.4, 0.9); ajouter(b, cloche(2350, 0.4, PIECE, 0.14, { frappe: 0.4 }), 0.62, 0.45); }, { h: 0.35, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
const melange = (g: number, f: number, k: number, plus: (out: Float32Array, r: () => number) => void, bas: number, haut: number) => { const v = vent(8, g, f), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * k; plus(out, rng(g + 1)); return periodique(out, (y) => passeBas(passeHaut(y, haut), () => bas)); };
/** brouhaha : des dizaines de petites voyelles, aucune syllabe reconnaissable */
const brouhaha = (o: Float32Array, r: () => number, n: number, f0: number, f1: number, g: number) => { const V = [A, OH, OU]; for (let k = 0; k < n; k++) { const f = f0 + (f1 - f0) * r(), d = 0.12 + 0.2 * r(); dansBoucle(o, voyelle(d, (t) => f * (1 + 0.2 * bosse(t, d) - 0.1 * (t / d)), (t) => bosse(t, d, 0.8), V[k % 3]), 8 * r(), g * (0.5 + 0.7 * r())); } };
const ambMarche = () => melange(97000, 330, 0.3, (o, r) => { brouhaha(o, r, 190, 120, 330, 0.2); for (let k = 0; k < 9; k++) dansBoucle(o, salle(poc(230 + 200 * r(), 97010 + k), 0.4, 0.82, 0.4), 8 * r(), 0.14); for (let k = 0; k < 3; k++) dansBoucle(o, roucoule(), 1 + 2.6 * k, 0.1); }, 4200, 90);
const ambClasse = () => melange(97100, 230, 0.3, (o, r) => { brouhaha(o, r, 60, 260, 460, 0.1); for (let k = 0; k < 8; k++) dansBoucle(o, salle(cloche(k % 2 ? 980 : 1210, 0.2, BOIS, 0.022, { frappe: 0.6, brillance: 3400 }), 0.35, 0.82, 0.4), k, 0.12); }, 4600, 80);
const ambRue = () => melange(97200, 430, 0.45, (o, r) => { for (let k = 0; k < 11; k++) { const a = 8 * r(), f = 2900 + 1500 * r(), n = 2 + Math.floor(3 * r()); for (let j = 0; j < n; j++) dansBoucle(o, osc(0.07, (t) => f * (1 + 0.22 * Math.sin((Math.PI * t) / 0.07) - 0.03 * j), (t) => bosse(t, 0.07, 1.2)), a + j * 0.11, 0.1 + 0.08 * r()); } }, 6200, 90);
const ambMaison = () => melange(97300, 200, 0.34, (o) => { for (let k = 0; k < 8; k++) dansBoucle(o, salle(cloche(k % 2 ? 860 : 1080, 0.2, BOIS, 0.024, { frappe: 0.6, brillance: 3000 }), 0.35, 0.82, 0.4), k, 0.2); }, 4400, 60);

export function genererMarche(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("marche", ambMarche()); w("classe", ambClasse()); w("rue", ambRue()); w("maison", ambMaison());
  w("avalanche", avalanche()); w("pluie", pluie()); w("pomme-a", pomme(260, 91600)); w("pomme-b", pomme(330, 91610)); w("pomme-c", pomme(210, 91620)); w("roule", roule()); w("bonk", bonk());
  w("craie-a", craie(3, 91900)); w("craie-b", craie(5, 91920)); w("craie-c", craie(7, 91940)); w("efface", efface());
  w("piece", piece()); w("tourne", tourne()); w("caisse", caisse()); w("troc", troc()); w("tope", paf(1050, 92160)); w("tope-b", paf(820, 92170)); w("etiquette", etiquette()); w("zip", zip()); w("tirelire", tirelire());
  w("foule-cri", cri()); w("foule-oh", oh()); w("foule-rire", rires()); w("bravo", bravo());
  w("fouet", fouet()); w("fouet-b", fouet(0.6, 93010)); w("hochet", hochet()); w("cloches", cloches()); w("assiette", assiette()); w("roucoule", roucoule()); w("moineau", moineau()); w("envol", envol()); w("chute-note", chuteNote()); w("croc-a", croc(93250, 520)); w("croc-b", croc(93260, 590)); w("croc-c", croc(93270, 660)); w("wouf", wouf()); w("queue", queue()); w("eventail", eventail());
  w("sanglot", sanglot()); w("secoue", secoue()); w("cles", cles()); w("pas-geant", pasGeant()); w("tremble", tremble()); w("montee", montee()); w("convoi", convoi()); w("manege", manege()); w("vache", vache()); w("klaxon", klaxon()); w("moteur", moteur()); w("roulettes", roulettes(1.4));
  w("western", western(5.2, [[0.05, 40], [0.75, 43], [1.1, 47], [2.0, 45], [2.9, 40], [3.6, 43], [3.95, 41]], [0.05, 2.9])); w("western-b", western(5.0, [[0.05, 40], [0.8, 43], [1.15, 47], [2.1, 48], [2.8, 47], [3.5, 40]], [0.05, 2.8])); w("western-c", western(2.8, [[0.05, 40], [0.7, 43], [1.05, 47]], [0.05]));
  w("glisse", glisse()); w("regard", regard()); w("grince", grince()); w("volet", volet()); w("goutte", goutte()); w("herbe", herbe());
  w("tic", tic(1250)); w("tac", tic(980)); w("journal", journal()); w("tasse", tasse()); w("aspirateur", aspirateur()); w("genoux", genoux()); w("aiguilles", aiguilles()); w("plumeau", plumeau()); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3)); w("pointe", pointe()); w("oups", oups()); w("fin", fin());
}
