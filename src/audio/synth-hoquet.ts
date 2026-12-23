/**
 * Bruitages du Short « J'ai l'hoquet » (hoquet) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son existant).
 *   TOUCHES : clac (touche qui s'enfonce), freine (la bande s'arrête), relance (la bande repart), arriere / arriere-court (rembobinage), avance (tout défile), parasites ;
 *   HOQUET : hic-1…3 (ressort de gorge sous la voix), hic-mini ; SAUCE : goutte, plouf, coule, bout, gonfle, VAGUE, pluie-sauce, splat ;
 *   TABLE : fourchette, pois (pluie de petits pois), pois-un, verre-pose, vaisselle, chaise, nappe, cuilleres, eau, verres ; CHAT : miaou-vol, salade, ronron, miaou ;
 *   GESTES : manche (mains), tissu, doigt, telec (déclic plastique), claque-mains, grelotte ; MOBYLETTE : moteur (à la bouche… sans mot), effondre, ronfle ;
 *   ESSAIS : ressort, glouglou, course, gonfle-joues, degonfle, tombe ; SURPRISE : bouh (coup), sursaut (la famille), rires, hourra ;
 *   SILENCE : tic-seul, pouce ; COMIQUES : tic, toc, sting, whoosh, montee, pop, fin, triste.
 *   Boucles (8 s, sans raccord) : repas (vaisselle, bavardages), fige (souffle froid, tintement suspendu), horloge (l'horloge arrêtée qui essaie encore), soir (feuilles, loin).
 * Générés par `npx tsx scripts/gen-sfx-hoquet.ts` dans video/public/sfx/hoquet/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, murmure, periodique, filtreBande, cloche, pizz, marimba, riser, pasPierre, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.55, 0.6], [4.25, 0.3, 0.35], [6.63, 0.16, 0.2]], FAIENCE: Partiel[] = [[1, 1, 1], [1.83, 0.6, 0.6], [3.1, 0.4, 0.4], [4.9, 0.2, 0.2]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
const scie = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
/** Voyelle chantée par des formants (jamais un mot). */
function voyelle(d: number, f: (t: number) => number, amp: (t: number) => number, F: Array<[number, number, number]>) { const s = osc(d, f, amp, glotte), o = new Float32Array(s.length); for (const [fc, a, q] of F) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; } return o; }
const verre = (f: number, tau = 0.14, v = 1) => { const b = buf(0.6); ajouter(b, cloche(f, 0.55, VERRE, tau, { frappe: 0.5 }), 0, v); return b; };
const faience = (f: number, tau = 0.07) => cloche(f, 0.35, FAIENCE, tau, { frappe: 0.6, brillance: 5200 });

// ------------------------------------------------------------------ Les touches : le monde est une cassette
/** Clac : ressort, plastique épais, butée. Le même à chaque hoquet : on apprend à l'attendre. */
const clac = () => fait(0.42, (b) => { ajouter(b, cloche(1850, 0.08, BOIS, 0.012, { frappe: 0.8, brillance: 6500 }), 0, 0.8); ajouter(b, bruit(0.05, 60000, () => 4200, (t) => expo(t, 0.007) * 1.4), 0); ajouter(b, cloche(410, 0.22, BOIS, 0.035, { frappe: 0.9, brillance: 3000 }), 0.026, 1.1); ajouter(b, osc(0.2, (t) => 88 + 150 * expo(t, 0.014), (t) => att(t, 0.001) * expo(t, 0.05) * 1.2), 0.026); ajouter(b, cloche(2600, 0.3, PARTIELS_BRONZE, 0.05, { frappe: 0.3 }), 0.03, 0.14); }, { h: 0.16 });
/** La bande s'arrête : tout le son du monde qui tombe d'un étage. */
const freine = () => fait(0.75, (b) => { ajouter(b, osc(0.6, (t) => 620 * 2 ** (-4.2 * lisse(t / 0.55)) + 30, (t) => att(t, 0.004) * lisse((0.6 - t) / 0.2) * 0.8, scie), 0, 0.55); ajouter(b, osc(0.6, (t) => 930 * 2 ** (-4.2 * lisse(t / 0.55)) + 30, (t) => att(t, 0.004) * lisse((0.6 - t) / 0.2) * 0.5, gorge), 0); ajouter(b, bande(0.55, 60100, (t) => 3600 * expo(t, 0.16) + 160, 1, (t) => att(t, 0.004) * lisse((0.55 - t) / 0.2) * 1.2), 0); }, { h: 0.2 });
/** La bande repart : un tour de moteur, et la vie remonte à sa hauteur. */
const relance = () => fait(0.6, (b) => { ajouter(b, osc(0.36, (t) => 70 * 2 ** (3.3 * lisse(t / 0.3)), (t) => att(t, 0.01) * lisse((0.36 - t) / 0.12) * 0.7, scie), 0, 0.5); ajouter(b, bande(0.4, 60200, (t) => 260 + 3800 * lisse(t / 0.3), 1, (t) => bosse(t, 0.4, 0.9)), 0, 1.1); }, { h: 0.16 });
/** Rembobinage : gazouillis de bande lue à l'envers, par rafales. */
function defile(sec: number, g: number, sens: 1 | -1, vite = 13) {
  const b = buf(sec), r = rng(g);
  ajouter(b, bande(sec, g + 1, (t) => 1700 + 900 * Math.sin(TAU * vite * t) + sens * 900 * (t / sec), 1.3, (t) => att(t, 0.05) * lisse((sec - t) / 0.12) * (0.55 + 0.45 * Math.sin(TAU * vite * t))), 0, 1.1);
  for (let k = 0; k < sec * 17; k++) { const f = 500 + 1900 * r(), d = 0.05 + 0.06 * r(); ajouter(b, osc(d, (t) => f * (1 + sens * 2.4 * (t / d)), (t) => (sens < 0 ? (t / d) ** 2 * lisse((d - t) / 0.008) : bosse(t, d)) * 0.5, gorge), (sec - 0.12) * r(), 0.7); }
  ajouter(b, osc(sec, (t) => 74 + 8 * Math.sin(TAU * vite * t), (t) => att(t, 0.06) * lisse((sec - t) / 0.12) * 0.35, scie), 0);
  return fondu(salle(b, 0.12, 0.72, 0.2), 0.01, 0.1);
}
const parasites = () => fait(0.5, (b) => { const r = rng(60400); ajouter(b, aigu(0.42, 60401, (t) => (Math.sin(TAU * 27 * t) > -0.2 ? 1 : 0.25) * lisse((0.42 - t) / 0.2) * 0.7), 0); for (let k = 0; k < 9; k++) ajouter(b, bande(0.018, 60410 + k, () => 2200 + 4200 * r(), 2, (t) => expo(t, 0.004)), 0.4 * r(), 1); });

// ------------------------------------------------------------------ Le hoquet (sous la voix : un ressort dans la gorge)
const hic = (f: number, g: number, v = 1) => fait(0.34, (b) => { ajouter(b, bande(0.07, g, (t) => 1400 + 16000 * t, 1.2, (t) => bosse(t, 0.07, 1.4)), 0, 0.5 * v); ajouter(b, osc(0.1, (t) => f * (1 + 7 * t), (t) => att(t, 0.004) * lisse((0.1 - t) / 0.02), gorge), 0.05, 0.9 * v); ajouter(b, osc(0.12, (t) => 130 + 260 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.03) * 1.1), 0.145, v); ajouter(b, osc(0.2, (t) => f * 0.9 * (1 + 0.22 * Math.sin(TAU * 26 * t)), (t) => expo(t, 0.055) * 0.4), 0.15, v); });

// ------------------------------------------------------------------ La sauce
const goutte = () => fait(0.35, (b) => { ajouter(b, osc(0.09, (t) => 520 + 1500 * lisse(t / 0.07), (t) => att(t, 0.002) * expo(t, 0.03), gorge), 0); ajouter(b, bruit(0.05, 61000, () => 1800, (t) => expo(t, 0.008) * 0.5), 0.02); }, { h: 0.3 });
const plouf = () => fait(0.8, (b) => { const r = rng(61100); ajouter(b, bruit(0.35, 61101, (t) => 2200 * expo(t, 0.06) + 260, (t) => att(t, 0.002) * expo(t, 0.09) * 2), 0); ajouter(b, osc(0.2, (t) => 170 + 380 * lisse((t - 0.02) / 0.12), (t) => bosse(t, 0.2), gorge), 0.03); for (let k = 0; k < 16; k++) ajouter(b, bruit(0.05, 61110 + k, () => 900 + 2400 * r(), (t) => expo(t, 0.01)), 0.08 + 0.55 * r() ** 1.3, 0.3 + 0.5 * r()); });
const coule = (sec: number) => fait(sec, (b) => { const r = rng(61200); ajouter(b, bande(sec, 61201, (t) => 700 + 180 * Math.sin(TAU * 7 * t), 1.2, (t) => att(t, 0.08) * lisse((sec - t) / 0.2) * 0.7), 0); for (let k = 0; k < sec * 22; k++) { const f = 260 + 420 * r(), d = 0.04 + 0.05 * r(); ajouter(b, osc(d, (t) => f * (1 + 1.4 * (t / d)), (t) => bosse(t, d) * 0.5, gorge), (sec - 0.12) * r(), 0.5 + 0.5 * r()); } });
const bout = () => fait(1.3, (b) => { const r = rng(61300); for (let k = 0; k < 26; k++) { const u = (k / 26) ** 0.7, f = 130 + 240 * r(), d = 0.07 + 0.05 * r(); ajouter(b, osc(d, (t) => f * (1 + 1.8 * (t / d)), (t) => bosse(t, d), gorge), 1.1 * u + 0.05 * r(), 0.35 + 0.65 * u); ajouter(b, bruit(0.04, 61310 + k, () => 900, (t) => expo(t, 0.01)), 1.1 * u + 0.05, 0.5 * u); } }, { r: 0.1 });
/** La vague : montée d'eau épaisse, déferlante, et toute la vaisselle emportée. */
function vagueS() {
  const b = buf(2.3), r = rng(61400);
  ajouter(b, bruit(2.2, 61401, (t) => 220 + 2400 * bosse(t, 1.7, 1.5), (t) => att(t, 0.12) * lisse((2.2 - t) / 1.0) * 1.7), 0); ajouter(b, osc(1.3, (t) => 38 + 70 * lisse(t / 0.3) * expo(t, 0.7), (t) => att(t, 0.03) * expo(t, 0.55) * 1.6), 0);
  ajouter(b, bande(1.8, 61402, (t) => 500 + 1700 * lisse(t / 0.8), 0.9, (t) => bosse(t, 1.8, 0.9)), 0.05, 1.1);
  for (let k = 0; k < 34; k++) { const f = 170 + 380 * r(), d = 0.06 + 0.08 * r(); ajouter(b, osc(d, (t) => f * (1 + 1.6 * (t / d)), (t) => bosse(t, d), gorge), 0.1 + 1.8 * r(), 0.55); }
  for (let k = 0; k < 14; k++) ajouter(b, faience(900 + 1500 * r(), 0.05), 0.2 + 1.3 * r(), 0.2 + 0.2 * r());
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.6, 1.7);
  return fondu(salle(b, 0.25, 0.82, 0.4), 0.01, 0.6);
}
const pluieSauce = () => fait(1.6, (b) => { const r = rng(61500); for (let k = 0; k < 44; k++) ajouter(b, bruit(0.06, 61510 + k, () => 500 + 1500 * r(), (t) => att(t, 0.001) * expo(t, 0.012) * 1.6), 1.45 * r(), 0.3 + 0.6 * r()); });
const splat = (g: number) => fait(0.4, (b) => { ajouter(b, bruit(0.2, g, (t) => 1700 * expo(t, 0.04) + 200, (t) => att(t, 0.001) * expo(t, 0.045) * 2), 0); ajouter(b, osc(0.09, (t) => 240 - 1200 * t, (t) => expo(t, 0.03), gorge), 0, 0.8); });

// ------------------------------------------------------------------ La table
const fourchetteS = () => fait(0.6, (b) => { for (const [a, f, v] of [[0, 2350, 0.8], [0.05, 3120, 0.5]]) ajouter(b, cloche(f, 0.5, PARTIELS_BRONZE, 0.09, { frappe: 0.4 }), a, v); ajouter(b, faience(1250), 0.004, 0.6); }, { h: 0.22 });
/** Soixante petits pois qui retombent dans des assiettes : pluie sèche et claire. */
const poisS = () => fait(1.3, (b) => { const r = rng(62000); for (let k = 0; k < 58; k++) { const a = 0.95 * r() ** 0.8, f = 900 + 1700 * r(); ajouter(b, faience(f, 0.022 + 0.03 * r()), a, 0.25 + 0.45 * r()); if (k % 3 === 0) ajouter(b, faience(f * 1.05, 0.02), a + 0.1 + 0.05 * r(), 0.18); } });
const poisUn = () => fait(0.4, (b) => { [0, 0.11, 0.18, 0.225].forEach((a, k) => ajouter(b, faience(1750 + 40 * k, 0.03), a, 0.9 * 0.6 ** k)); });
const verrePose = () => fait(0.6, (b) => { ajouter(b, verre(1480, 0.12), 0); ajouter(b, cloche(300, 0.15, BOIS, 0.03, { frappe: 0.6 }), 0, 0.7); }, { h: 0.22 });
const vaisselle = () => fait(1.4, (b) => { const r = rng(62100); for (let k = 0; k < 13; k++) ajouter(b, faience(620 + 1500 * r(), 0.05 + 0.05 * r()), 0.95 * r(), 0.35 + 0.5 * r()); for (let k = 0; k < 6; k++) ajouter(b, cloche(2200 + 1700 * r(), 0.3, PARTIELS_BRONZE, 0.05, { frappe: 0.4 }), 0.9 * r(), 0.3); });
const chaiseS = () => fait(0.6, (b) => { ajouter(b, bande(0.42, 62200, () => 640, 1.8, (t) => bosse(t, 0.42, 0.6) * (0.6 + 0.4 * Math.sin(TAU * 31 * t))), 0); ajouter(b, cloche(230, 0.2, BOIS, 0.04, { frappe: 0.8 }), 0.4, 0.8); });
const tissu = (d: number, g: number) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 900 + 1500 * bosse(t, d), 0.8, (t) => bosse(t, d, 1.3)), 0), { h: 0.1, a: 0.01 });
const cuilleres = () => fait(0.8, (b) => { const r = rng(62300); for (let k = 0; k < 16; k++) ajouter(b, cloche(2100 + 2300 * r(), 0.35, PARTIELS_BRONZE, 0.06, { frappe: 0.5 }), 0.4 * r() ** 1.4, 0.3 + 0.5 * r()); }, { h: 0.25 });
const eauS = () => fait(0.7, (b) => { const r = rng(62400); ajouter(b, bande(0.35, 62401, (t) => 1200 + 2600 * lisse(t / 0.2), 0.9, (t) => bosse(t, 0.35, 1.1)), 0); for (let k = 0; k < 12; k++) { const f = 600 + 900 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 8 * t), (t) => bosse(t, 0.05), gorge), 0.05 + 0.5 * r(), 0.4); } });
const verresS = () => fait(1.3, (b) => { const r = rng(62500); for (let k = 0; k < 20; k++) ajouter(b, verre(1300 + 2700 * r(), 0.05 + 0.08 * r()), 0.75 * r() ** 1.3, 0.25 + 0.4 * r()); }, { h: 0.28 });

// ------------------------------------------------------------------ Le chat
function miaule(d: number, f0: number, f1: number, f2: number, g: number, nasal = 0.1) {
  const s = osc(d, (t) => { const k = t / d; return (k < 0.45 ? f0 + (f1 - f0) * lisse(k / 0.45) : f1 + (f2 - f1) * lisse((k - 0.45) / 0.55)) * (1 + 0.012 * Math.sin(TAU * 9 * t)); }, (t) => att(t, 0.04) * lisse((d - t) / (d * 0.35)), glotte), out = new Float32Array(s.length), r = rng(g), bas = filtreBande(s, 900, 4), ouv = filtreBande(s, 1650, 5), haut = filtreBande(s, 3100, 7);
  for (let i = 0; i < out.length; i++) { const k = i / out.length, o1 = Math.sin(Math.PI * Math.min(1, k * 1.15)); out[i] = bas[i] * (1 - 0.4 * o1) + ouv[i] * (0.3 + 0.9 * o1) + haut[i] * 0.4 * o1 + (r() - 0.5) * 0.015 + s[i] * nasal; }
  return fondu(salle(out, 0.2, 0.74, 0.25), 0.004, 0.18);
}
const saladeS = () => fait(0.8, (b) => { const r = rng(63000); ajouter(b, bruit(0.2, 63001, () => 700, (t) => att(t, 0.002) * expo(t, 0.05) * 1.8), 0); ajouter(b, cloche(210, 0.3, BOIS, 0.06, { frappe: 0.7 }), 0.01, 0.8); for (let k = 0; k < 30; k++) ajouter(b, bande(0.045, 63010 + k, () => 2400 + 3600 * r(), 1.4, (t) => bosse(t, 0.045)), 0.6 * r() ** 1.5, 0.3 + 0.6 * r()); });
const ronron = () => fait(1.6, (b) => ajouter(b, bruit(1.5, 63100, () => 420, (t) => bosse(t, 1.5, 0.5) * (0.35 + 0.65 * Math.max(0, Math.sin(TAU * 24 * t))) * 1.6), 0), { a: 0.05, r: 0.3 });

// ------------------------------------------------------------------ Les gestes de Noé
const mains = () => fait(0.35, (b) => { ajouter(b, bruit(0.12, 64000, () => 1300, (t) => att(t, 0.002) * expo(t, 0.022) * 1.6), 0); ajouter(b, cloche(320, 0.1, BOIS, 0.02, { frappe: 0.6 }), 0, 0.6); });
const doigt = () => fait(0.6, (b) => { ajouter(b, osc(0.4, (t) => 640 + 180 * Math.sin(TAU * 11 * t) * expo(t, 0.14), (t) => att(t, 0.003) * expo(t, 0.12), gorge), 0); ajouter(b, osc(0.05, (t) => 260 + 3000 * t, (t) => bosse(t, 0.05), gorge), 0, 0.8); }, { h: 0.3 });
const telecS = () => fait(0.25, (b) => { ajouter(b, cloche(1380, 0.09, BOIS, 0.015, { frappe: 0.7, brillance: 4800 }), 0, 0.9); ajouter(b, cloche(1760, 0.09, BOIS, 0.012, { frappe: 0.7, brillance: 5200 }), 0.06, 0.7); });
const claqueMains = () => fait(1.3, (b) => { const r = rng(64100); for (let k = 0; k < 24; k++) ajouter(b, bande(0.05, 64101 + k, () => 800 + 1400 * r(), 1.1, (t) => att(t, 0.001) * expo(t, 0.011)), 1.15 * (k / 24) + 0.03 * r(), 0.45 + 0.5 * r()); }, { h: 0.24, r: 0.3 });
const souffleS = (d: number, g: number) => fait(d, (b) => { ajouter(b, bande(d * 0.95, g, (t) => 1150 - 700 * (t / d), 1.1, (t) => att(t, 0.06) * lisse((d * 0.95 - t) / (d * 0.55))), 0); ajouter(b, osc(d * 0.9, (t) => 330 * 2 ** (-1.1 * (t / d)), (t) => bosse(t, d * 0.9) * 0.2, gorge), 0); }, { a: 0.02 });

// ------------------------------------------------------------------ La mobylette, à la bouche
const moteur = (sec: number) => fait(sec, (b) => { const f = (t: number) => 62 + 46 * lisse(t / (sec * 0.45)) - 22 * lisse((t - sec * 0.5) / 0.08) + 34 * lisse((t - sec * 0.56) / (sec * 0.4)); ajouter(b, filtreBande(osc(sec, f, (t) => att(t, 0.05) * lisse((sec - t) / 0.18) * (0.7 + 0.3 * Math.sin(TAU * 23 * t)), scie), 620, 1.6), 0, 2.2); ajouter(b, osc(sec, f, (t) => att(t, 0.05) * lisse((sec - t) / 0.18) * 0.5, scie), 0); ajouter(b, bande(sec, 65000, () => 1500, 1.2, (t) => att(t, 0.06) * lisse((sec - t) / 0.2) * (0.3 + 0.3 * Math.sin(TAU * 23 * t))), 0); });
const effondre = () => fait(1.0, (b) => { for (const [a, f] of [[0, 190], [0.16, 150], [0.27, 120]]) { ajouter(b, cloche(f, 0.3, BOIS, 0.06, { frappe: 0.9 }), a, 1); ajouter(b, bruit(0.12, 65100 + a * 100, () => 500, (t) => expo(t, 0.03) * 1.4), a); } for (let k = 0; k < 5; k++) ajouter(b, faience(900 + 260 * k, 0.05), 0.02 + 0.09 * k, 0.4); });
const ronfle = () => fait(1.7, (b) => { ajouter(b, bruit(0.8, 65200, () => 340, (t) => bosse(t, 0.8, 0.8) * (0.4 + 0.6 * Math.max(0, Math.sin(TAU * 21 * t))) * 1.8), 0); ajouter(b, bande(0.7, 65201, (t) => 1500 - 700 * t, 1.6, (t) => bosse(t, 0.7, 1.2) * 0.7), 0.88); ajouter(b, osc(0.6, (t) => 760 + 330 * lisse(t / 0.5), (t) => bosse(t, 0.6, 1.4) * 0.16), 0.95); });

// ------------------------------------------------------------------ Tous les remèdes
const ressort = () => fait(0.8, (b) => { ajouter(b, osc(0.75, (t) => 210 * (1 + 0.55 * Math.sin(TAU * (13 - 7 * t) * t) * expo(t, 0.3)), (t) => att(t, 0.002) * expo(t, 0.2), gorge), 0); ajouter(b, osc(0.2, (t) => 340 + 900 * t, (t) => bosse(t, 0.2) * 0.5, gorge), 0); });
const glouglou = () => fait(1.2, (b) => { for (let k = 0; k < 7; k++) ajouter(b, osc(0.12, (t) => (210 + 26 * k) * (1 + 1.1 * lisse(t / 0.1)), (t) => bosse(t, 0.12), gorge), k * 0.155, 0.9); ajouter(b, bande(1.1, 66000, () => 800, 1, (t) => bosse(t, 1.1, 0.6) * 0.3), 0); });
const course = (n: number, pas: number) => fait(n * pas + 0.2, (b) => { for (let k = 0; k < n; k++) { ajouter(b, bruit(0.07, 66100 + k, () => 800 + 260 * (k % 2), (t) => att(t, 0.001) * expo(t, 0.016) * 1.7), k * pas); ajouter(b, cloche(k % 2 ? 170 : 205, 0.12, BOIS, 0.025, { frappe: 0.7 }), k * pas, 0.7); } });
const gonfleJoues = () => fait(1.2, (b) => { ajouter(b, osc(1.05, (t) => 150 * 2 ** (1.7 * (t / 1.05)) * (1 + 0.02 * Math.sin(TAU * 32 * t)), (t) => att(t, 0.03) * (0.35 + 0.65 * (t / 1.05)) * lisse((1.05 - t) / 0.03), gorge), 0); ajouter(b, bande(1.05, 66200, (t) => 900 + 2200 * (t / 1.05), 2, (t) => (t / 1.05) * 0.5), 0); }, { a: 0.02, r: 0.06 });
const degonfle = () => fait(0.8, (b) => { ajouter(b, osc(0.6, (t) => (760 - 700 * (t / 0.6)) * (1 + 0.16 * Math.sin(TAU * 37 * t)), (t) => att(t, 0.004) * lisse((0.6 - t) / 0.25) * 0.8, glotte), 0); ajouter(b, bande(0.65, 66300, (t) => 2600 - 2400 * t, 0.9, (t) => att(t, 0.004) * lisse((0.65 - t) / 0.4)), 0); });
const tombeS = () => fait(0.8, (b) => { ajouter(b, osc(0.3, (t) => 55 + 130 * expo(t, 0.025), (t) => att(t, 0.001) * expo(t, 0.1) * 1.4), 0); ajouter(b, bruit(0.25, 66400, () => 700, (t) => expo(t, 0.05) * 1.6), 0); ajouter(b, bande(0.4, 66401, () => 1800, 0.9, (t) => bosse(t, 0.4, 1.4) * 0.4), 0.1); }, { h: 0.25 });

// ------------------------------------------------------------------ La surprise, la famille
const bouh = () => fait(0.9, (b) => { ajouter(b, osc(0.5, (t) => 50 + 190 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.14) * 1.5), 0); ajouter(b, bruit(0.3, 67000, (t) => 5200 * expo(t, 0.08) + 400, (t) => att(t, 0.001) * expo(t, 0.06) * 2), 0); for (const f of [233, 277, 330, 392]) ajouter(b, osc(0.45, (t) => f * (1 - 0.08 * t), (t) => att(t, 0.003) * expo(t, 0.15) * 0.3, scie), 0.005); }, { h: 0.3 });
const VO: Array<Array<[number, number, number]>> = [[[720, 1, 5], [1250, 0.7, 7], [2700, 0.25, 9]], [[540, 1, 5], [900, 0.8, 7], [2500, 0.2, 9]]];
/** Toute la table sursaute : une seule bouffée d'air, voyelles qui grimpent. Aucun mot. */
const sursautS = () => fait(0.6, (b) => { const r = rng(67100); for (let k = 0; k < 9; k++) { const d = 0.3 + 0.12 * r(), f = k % 3 ? 330 + 260 * r() : 170 + 60 * r(); ajouter(b, voyelle(d, (t) => f * (1 + 0.9 * lisse(t / d)), (t) => att(t, 0.012) * lisse((d - t) / (d * 0.4)), VO[k % 2]), 0.07 * r(), 0.32); } ajouter(b, bande(0.3, 67150, (t) => 1500 + 5000 * t, 0.9, (t) => bosse(t, 0.3, 0.8)), 0, 0.7); });
const rires = (sec: number, g: number, n = 7) => fait(sec, (b) => { const r = rng(g); for (let k = 0; k < n; k++) { const f = k % 3 === 0 ? 150 + 50 * r() : 270 + 230 * r(), p = 0.13 + 0.05 * r(), a = 0.35 * r(); for (let i = 0; a + i * p < sec - 0.2; i++) ajouter(b, voyelle(0.1, (t) => f * (1.18 - 0.05 * i + 0.1 * r()) * (1 - 1.4 * t), (t) => att(t, 0.008) * lisse((0.1 - t) / 0.05), VO[(k + i) % 2]), a + i * p, 0.3 * 0.95 ** i); } }, { h: 0.22, r: 0.4 });
const hourra = () => fait(1.6, (b) => { const r = rng(67300); for (let k = 0; k < 10; k++) { const d = 0.7 + 0.6 * r(), f = k % 3 ? 310 + 220 * r() : 150 + 60 * r(); ajouter(b, voyelle(d, (t) => f * (1 + 0.35 * lisse(t / (d * 0.6)) + 0.02 * Math.sin(TAU * 6 * t + k)), (t) => att(t, 0.05) * lisse((d - t) / (d * 0.5)), VO[0]), 0.03 + 0.2 * r(), 0.3); } }, { h: 0.28, r: 0.5 });

// ------------------------------------------------------------------ Le silence avec mamie
const ticSeul = () => fait(0.7, (b) => ajouter(b, cloche(1080, 0.3, BOIS, 0.028, { frappe: 0.55, brillance: 3600 }), 0), { h: 0.55, decay: 0.87, queue: 0.6, r: 0.5 });
const pouce = () => fait(0.7, (b) => ajouter(b, bande(0.55, 68000, (t) => 2100 - 900 * (t / 0.55), 0.8, (t) => bosse(t, 0.55, 1.2)), 0), { a: 0.03, h: 0.2 });

// ------------------------------------------------------------------ Ponctuations comiques
const tic = (f: number) => fait(0.12, (b) => ajouter(b, cloche(f, 0.12, BOIS, 0.02, { frappe: 0.5, brillance: 3800 }), 0), { h: 0.35, decay: 0.82, queue: 0.35 });
const sting = () => fait(1.0, (b) => { for (const [a, f, d] of [[0, 165, 0.22], [0.26, 117, 0.5]]) ajouter(b, osc(d, (t) => f * (1 - 0.05 * lisse(t / d)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.5)), glotte), a); }, { h: 0.25 });
const whoosh = (d: number, g: number, h = 1900) => fait(d, (b) => ajouter(b, bande(d, g, (t) => 380 + h * bosse(t, d), 1, (t) => bosse(t, d, 1.6)), 0), { h: 0.15, a: 0.01, r: 0.12 });
const montee = () => { const b = riser(1.2); ajouter(b, osc(1.2, (t) => 110 * 3.4 ** (t / 1.2), (t) => (t / 1.2) ** 2 * 0.45 * (0.6 + 0.4 * Math.sin(TAU * (6 + 14 * t) * t)), gorge), 0); return fondu(b, 0.02, 0.012); };
const pop = () => fait(0.3, (b) => { ajouter(b, osc(0.09, (t) => 320 + 1700 * lisse(t / 0.06), (t) => att(t, 0.001) * expo(t, 0.022), gorge), 0); ajouter(b, bruit(0.03, 69000, () => 3000, (t) => expo(t, 0.005)), 0); });
const triste = () => fait(1.1, (b) => { [[0, 67], [0.2, 65], [0.4, 60]].forEach(([a, m]) => ajouter(b, marimba(m, 0.7, 1), a, 0.8)); }, { h: 0.3, r: 0.4 });
const tendre = () => fait(2.4, (b) => { [[0, 72], [0.32, 76], [0.64, 79], [1.1, 84]].forEach(([a, m], k) => ajouter(b, cloche(midi(m), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.05 }), a, 0.5 - 0.06 * k)); }, { h: 0.45, decay: 0.86, queue: 0.6, r: 0.9 });
const fin = () => fait(1.2, (b) => { [[0, 60], [0.12, 64], [0.24, 67], [0.4, 72]].forEach(([a, m]) => ajouter(b, marimba(m, 0.8, 1), a, 0.8)); }, { h: 0.3, r: 0.4 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
function repas() { const m = murmure(8, 69100, 12), out = new Float32Array(m.length), r = rng(69101); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.5; for (let k = 0; k < 20; k++) dansBoucle(out, faience(700 + 1500 * r(), 0.04 + 0.03 * r()), 8 * r(), 0.05 + 0.08 * r()); for (let k = 0; k < 8; k++) dansBoucle(out, cloche(2300 + 1500 * r(), 0.3, PARTIELS_BRONZE, 0.05, { frappe: 0.3 }), 8 * r(), 0.05); return periodique(out, (y) => fondu(y, 0, 0)); }
/** Le monde arrêté : un souffle froid et une note de verre qui ne finit pas (aucun battement : rien ne bouge). */
function fige() { const n = 8 * SR, v = vent(8, 69200, 900), out = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, a = 0.6 + 0.4 * Math.sin((TAU * t) / 8); out[i] = v[i] * 0.4 + 0.1 * a * Math.sin(TAU * 1318.5 * t) + 0.07 * (1 - 0.4 * a) * Math.sin(TAU * 1975.5 * t) + 0.12 * Math.sin(TAU * 110 * t) * a; } return out; }
/** L'horloge arrêtée : la trotteuse essaie, et n'avance pas. */
function horlogeS() { const out = buf(8); for (let k = 0; k < 8; k++) { dansBoucle(out, cloche(k % 2 ? 980 : 1180, 0.2, BOIS, 0.024, { frappe: 0.6, brillance: 3600 }), k, 0.8); dansBoucle(out, cloche(2400, 0.08, BOIS, 0.01, { frappe: 0.4 }), k + 0.12, 0.2); } return periodique(out, (y) => salle(y, 0.4, 0.85, 0)); }
function soirS() { const v = vent(8, 69400, 520), g = vent(8, 69401, 200), out = new Float32Array(v.length), r = rng(69402); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3 + g[i] * 0.4; for (let k = 0; k < 7; k++) { const f = 2600 + 900 * r(), a = 8 * r(); for (let i = 0; i < 3; i++) dansBoucle(out, osc(0.09, (t) => f * (1 + 0.25 * Math.sin(TAU * 11 * t)), (t) => bosse(t, 0.09) * 0.07), a + 0.13 * i); } return out; }

export function genererHoquet(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("repas", repas()); w("fige", fige()); w("horloge", horlogeS()); w("soir", soirS());
  w("clac", clac()); w("freine", freine()); w("relance", relance()); w("arriere", defile(2.6, 60300, -1)); w("arriere-lent", defile(3.6, 60320, -1, 8)); w("arriere-court", defile(0.9, 60340, -1, 17)); w("avance", defile(1.4, 60360, 1, 19)); w("parasites", parasites());
  w("hic-1", hic(420, 60500)); w("hic-2", hic(470, 60510)); w("hic-3", hic(510, 60520)); w("hic-mini", hic(640, 60530, 0.6));
  w("goutte", goutte()); w("plouf", plouf()); w("coule", coule(1.3)); w("bout", bout()); w("vague", vagueS()); w("pluie-sauce", pluieSauce()); w("splat-a", splat(61600)); w("splat-b", splat(61620));
  w("fourchette", fourchetteS()); w("pois", poisS()); w("pois-un", poisUn()); w("verre-pose", verrePose()); w("vaisselle", vaisselle()); w("chaise", chaiseS()); w("nappe", tissu(0.5, 62250)); w("tissu", tissu(0.3, 62260)); w("cuilleres", cuilleres()); w("eau", eauS()); w("verres", verresS());
  w("miaou-vol", miaule(0.9, 560, 980, 420, 63300)); w("miaou", miaule(0.6, 420, 640, 460, 63310, 0.2)); w("salade", saladeS()); w("ronron", ronron());
  w("mains", mains()); w("doigt", doigt()); w("telec", telecS()); w("claque-mains", claqueMains()); w("soupir", souffleS(0.9, 64200)); w("inspire", souffleS(0.5, 64210));
  w("moteur", moteur(1.6)); w("effondre", effondre()); w("ronfle", ronfle());
  w("ressort", ressort()); w("glouglou", glouglou()); w("course", course(17, 0.1)); w("gonfle-joues", gonfleJoues()); w("degonfle", degonfle()); w("tombe", tombeS());
  w("bouh", bouh()); w("sursaut", sursautS()); w("rires", rires(1.6, 67200)); w("rires-court", rires(0.9, 67250, 4)); w("hourra", hourra());
  w("tic-seul", ticSeul()); w("pouce", pouce()); w("tendre", tendre());
  w("tic", tic(1500)); w("toc", tic(1120)); w("sting", sting()); w("whoosh", whoosh(0.5, 69500)); w("whoosh-grand", whoosh(0.9, 69510, 1200)); w("montee", montee()); w("pop", pop()); w("triste", triste()); w("fin", fin()); w("pizz", fait(0.4, (b) => ajouter(b, pizz(60, 0.35, 1), 0))); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3));
}
