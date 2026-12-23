/**
 * Bruitages du conte « Planétarium » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   ampoules : visse-1/2/3 (culot qui crisse), pop, clic-culot, ding, ding-1/2/3 (trois ampoules touchées), onde (tout le ciel s'éclaire), tzz (une qui grille), meurt, petite (la petite étoile) ;
 *   échelle : barreau-1/2/3, grince, roule, clip (mousqueton), tremble ; atelier : caisse, outils, planche, fil, etiquette, pile, croque ;
 *   panne : clac (disjoncteur), chute (courant qui retombe), foule-oh (salle surprise, sans mot), souffle-1/2/3 (respiration), coeur, frisson ;
 *   téléphones : ecran, tel-1/2/3, montee, vague (deux cents lumières), ciel (accord) ; corps : pas-1/2/3, tissu, gant, main, soupir, inspire, siege, coucou ; divers : whoosh, motif, motif-court, jadis.
 *   Boucles (8 s, sans raccord) : salle, foule, nuit, lueurs.
 * Générés par `npx tsx scripts/gen-sfx-planetarium.ts` dans video/public/sfx/planetarium/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

/** Le dôme : une salle ronde, douce, assez longue. */
const dome = (b: Float32Array, humide: number, decay = 0.82, queue = 0.4) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const TUBE: Partiel[] = [[1, 1, 1], [2.76, 0.55, 0.6], [5.4, 0.25, 0.35]];
const VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Les ampoules
/** Le gros culot qui tourne : filet métallique qui crisse, verre qui chante un peu. */
function visse(g: number, dur: number, f = 720) {
  const b = buf(dur);
  ajouter(b, filtreBande(osc(dur, (t) => f * (1 + 0.16 * cloc(t, dur)) + 30 * Math.sin(TAU * 13 * t + g), (t) => cloc(t, dur) ** 0.8 * 0.4 * (0.35 + 0.65 * Math.sin(TAU * 21 * t) ** 2), dent), 2100, 1.2), 0, 1.3);
  ajouter(b, bande(dur, 130000 + g, (t) => 2600 + 900 * cloc(t, dur), 1.2, (t) => cloc(t, dur) * 0.32 * (0.5 + 0.5 * Math.sin(TAU * 21 * t) ** 2)), 0);
  ajouter(b, cloche(1480 + 90 * g, 0.3, VERRE, 0.06, { frappe: 0.3, brillance: 9000 }), dur * 0.72, 0.2);
  return fondu(dome(b, 0.12, 0.76, 0.2), 0.004, 0.1);
}
/** L'étoile sort de sa douille : pop rond, puis elle tinte. */
function pop() {
  const b = buf(0.9);
  ajouter(b, osc(0.18, (t) => 190 + 520 * (t / 0.18) ** 0.5, (t) => att(t, 0.002) * expo(t, 0.045)), 0, 1.1); ajouter(b, bruit(0.04, 130020, () => 5000, (t) => expo(t, 0.006)), 0, 0.6);
  ajouter(b, cloche(1175, 0.7, VERRE, 0.2, { frappe: 0.2, brillance: 9000 }), 0.03, 0.28);
  return fondu(dome(b, 0.26, 0.84, 0.5), 0.0006, 0.3);
}
function clicCulot() { const b = buf(0.24); for (const [t0, f, v] of [[0, 1500, 1], [0.05, 1120, 0.6]]) ajouter(b, cloche(f, 0.14, METAL, 0.016, { frappe: 0.7, brillance: 8000 }), t0, 0.6 * v); ajouter(b, osc(0.07, () => 210, (t) => expo(t, 0.014) * 0.6), 0); return fondu(dome(b, 0.1, 0.7, 0.1), 0.0005, 0.06); }
/** Une ampoule qui s'allume : petit choc de filament, note de verre chaude. */
function ding(m: number, long = 0.9) {
  const b = buf(long);
  ajouter(b, bande(0.05, 130030 + m, () => 5200, 2, (t) => expo(t, 0.008) * 0.5), 0); ajouter(b, cloche(mf(m), long, PARTIELS_CHAUDE, 0.24, { frappe: 0.1, brillance: 7000 }), 0.008, 0.55); ajouter(b, cloche(mf(m + 19), 0.4, VERRE, 0.08, { frappe: 0.1, brillance: 11000 }), 0.008, 0.14);
  return fondu(dome(b, 0.28, 0.84, 0.5), 0.001, 0.35);
}
/** Trois mille ampoules : une vague de petits verres qui fait le tour du dôme. */
function onde() {
  const d = 1.9, b = buf(d), r = rng(130050), G = [74, 76, 79, 81, 83, 86, 88, 91, 93];
  for (let k = 0; k < 90; k++) { const u = k / 90, m = G[Math.floor(u * 6.5 + 2.4 * r())] + (r() < 0.25 ? 12 : 0); ajouter(b, cloche(mf(m), 0.45, VERRE, 0.07, { frappe: 0.12, brillance: 10000 }), 1.25 * u ** 0.85 + 0.03 * r(), 0.09 + 0.09 * r()); }
  ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66)], 1.7, { att: 0.5, rel: 0.8, vol: 0.2, graine: 130051 }), 0.05);
  return fondu(dome(b, 0.34, 0.86, 0.7), 0.004, 0.6);
}
/** Une ampoule qui grille : grésillement irrégulier, petit claquement, plus rien. */
function tzz() {
  const b = buf(0.8), r = rng(130060);
  for (let k = 0; k < 11; k++) { const t0 = 0.44 * (k / 11) + 0.02 * r(), d = 0.02 + 0.03 * r(); ajouter(b, filtreBande(osc(d, () => 100, (t) => cloc(t, d) * 0.8, (p) => Math.sign(Math.sin(p))), 2900 + 900 * r(), 1.1), t0, 1.2); }
  ajouter(b, bruit(0.05, 130061, () => 7000, (t) => expo(t, 0.008)), 0.5, 1); ajouter(b, osc(0.12, (t) => 160 + 120 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.7), 0.5);
  return fondu(dome(b, 0.18, 0.78, 0.25), 0.002, 0.15);
}
/** La pile qui meurt : la note de la petite étoile descend, tremble, s'arrête. */
function meurt() {
  const d = 1.3, b = buf(d);
  ajouter(b, osc(d, (t) => mf(81) * 2 ** (-0.9 * (t / d) ** 2), (t) => att(t, 0.02) * (1 - t / d) ** 1.3 * 0.5 * (0.6 + 0.4 * Math.sin(TAU * (9 - 5 * (t / d)) * t))), 0); ajouter(b, osc(d, (t) => mf(69) * 2 ** (-0.9 * (t / d) ** 2), (t) => (1 - t / d) ** 1.6 * 0.3), 0);
  ajouter(b, cloche(1900, 0.1, METAL, 0.012, { frappe: 0.7 }), 1.12, 0.22);
  return fondu(dome(b, 0.26, 0.84, 0.5), 0.004, 0.3);
}
/** La petite étoile de papi : deux notes de boîte à musique, tout près. */
function petite() { const b = buf(1.1); ([[0, 81], [0.16, 88]] as const).forEach(([t0, m]) => ajouter(b, cloche(mf(m), 0.9, BOITE, 0.3, { frappe: 0.25, battement: 0.003, brillance: 7000 }), t0, 0.4)); return fondu(dome(b, 0.32, 0.85, 0.6), 0.002, 0.45); }

// ------------------------------------------------------------------ L'échelle
/** Une semelle sur un barreau de laiton : sourd puis tube qui sonne. */
function barreau(g: number) {
  const b = buf(0.5);
  ajouter(b, osc(0.14, (t) => 105 + 70 * expo(t, 0.012), (t) => expo(t, 0.03) * 0.9), 0); ajouter(b, cloche([392, 440, 349][g % 3], 0.45, TUBE, 0.075, { frappe: 0.35, brillance: 4800 }), 0.004, 0.38); ajouter(b, bande(0.06, 130100 + g, () => 1500, 1.2, (t) => expo(t, 0.012) * 0.4), 0);
  return fondu(dome(b, 0.22, 0.82, 0.35), 0.0006, 0.2);
}
/** Vingt mètres d'échelle qui grincent. */
function grince() {
  const d = 0.95, b = buf(d);
  ajouter(b, filtreBande(osc(d, (t) => 250 + 90 * Math.sin(TAU * 0.8 * t) + 20 * Math.sin(TAU * 9 * t), (t) => cloc(t, d) * 0.5 * (0.4 + 0.6 * Math.sin(TAU * 19 * t) ** 2), dent), 980, 1.5), 0, 1.5); ajouter(b, cloche(330, 0.5, TUBE, 0.09, { frappe: 0.3 }), 0.55, 0.16);
  return fondu(dome(b, 0.24, 0.82, 0.35), 0.01, 0.2);
}
/** La grande roue rouge et le chariot sur son rail. */
function roule() {
  const d = 1.4, b = buf(d), e = (t: number) => att(t, 0.2) * Math.min(1, Math.max(0, (d - t) / 0.4));
  ajouter(b, bande(d, 130120, () => 330, 0.8, (t) => e(t) * 0.7 * (0.75 + 0.25 * Math.sin(TAU * 8 * t))), 0); ajouter(b, osc(d, (t) => 58 + 5 * Math.sin(TAU * 3 * t), (t) => e(t) * 0.35), 0);
  for (let k = 0; k < 8; k++) ajouter(b, cloche(880, 0.08, METAL, 0.012, { frappe: 0.6 }), 0.12 + 0.15 * k, 0.16);
  return fondu(dome(b, 0.18, 0.8, 0.3), 0.02, 0.25);
}
/** Le mousqueton du harnais. */
function clip() { const b = buf(0.35); ajouter(b, cloche(2150, 0.2, METAL, 0.03, { frappe: 0.7, brillance: 10000 }), 0, 0.5); ajouter(b, cloche(2700, 0.25, METAL, 0.04, { frappe: 0.7, brillance: 11000 }), 0.085, 0.65); ajouter(b, osc(0.05, () => 260, (t) => expo(t, 0.012) * 0.4), 0.085); return fondu(dome(b, 0.18, 0.78, 0.25), 0.0005, 0.12); }
/** Le garde-corps qui tremble sous ses mains : cliquetis minuscule et rapide. */
function tremble() { const d = 1.2, b = buf(d), r = rng(130140); for (let k = 0; k < 17; k++) ajouter(b, cloche(1350 + 300 * r(), 0.09, TUBE, 0.014, { frappe: 0.6, brillance: 7000 }), 0.03 + k * 0.066 + 0.012 * r(), 0.2 * cloc(0.1 + k * 0.066, d) + 0.05); return fondu(dome(b, 0.3, 0.84, 0.35), 0.004, 0.25); }

// ------------------------------------------------------------------ L'atelier
function caisse() { const b = buf(0.6); ajouter(b, osc(0.18, (t) => 120 + 90 * expo(t, 0.012), (t) => expo(t, 0.045) * 0.9), 0); ajouter(b, cloche(520, 0.4, METAL, 0.06, { frappe: 0.6, brillance: 6000 }), 0, 0.4); ajouter(b, cloche(1750, 0.12, METAL, 0.016, { frappe: 0.7 }), 0.13, 0.35); return fondu(dome(b, 0.18, 0.78, 0.25), 0.0006, 0.15); }
function outils() { const b = buf(0.7), r = rng(130160); for (let k = 0; k < 9; k++) ajouter(b, cloche(900 + 2200 * r(), 0.2, METAL, 0.03, { frappe: 0.6, brillance: 9000 }), 0.5 * r(), 0.14 + 0.16 * r()); return fondu(dome(b, 0.14, 0.76, 0.2), 0.001, 0.12); }
/** La planche qui plie. */
const planche = () => fondu(dome(filtreBande(osc(0.42, (t) => 170 + 60 * cloc(t, 0.42) + 14 * Math.sin(TAU * 12 * t), (t) => cloc(t, 0.42) * 0.7 * (0.5 + 0.5 * Math.sin(TAU * 26 * t) ** 2), dent), 620, 1.2), 0.12, 0.74, 0.15), 0.004, 0.08);
/** Le fil suivi du regard : une petite étincelle qui court. */
function fil() { const d = 0.75, b = buf(d); ajouter(b, osc(d, (t) => 1900 + 1500 * (t / d), (t) => cloc(t, d) ** 1.4 * 0.14 * (0.6 + 0.4 * Math.sin(TAU * 24 * t))), 0); ajouter(b, bande(d, 130180, (t) => 3000 + 3000 * (t / d), 1.6, (t) => cloc(t, d) ** 1.5 * 0.4), 0); return fondu(dome(b, 0.2, 0.8, 0.3), 0.01, 0.15); }
function etiquette() { const b = buf(0.4), r = rng(130190); ajouter(b, bande(0.34, 130191, (t) => 3400 + 1400 * Math.sin(TAU * 4 * t), 0.7, (t) => cloc(t, 0.34) ** 1.4 * 0.35), 0); for (let k = 0; k < 9; k++) { const f = 2600 + 4000 * r(); ajouter(b, bande(0.025, 130192 + k, () => f, 2, (t) => expo(t, 0.005)), 0.3 * r(), 0.3 + 0.5 * r()); } return fondu(dome(b, 0.1, 0.7, 0.12), 0.003, 0.08); }
/** La pile neuve : elle glisse, le ressort, le clic. */
function pile() { const b = buf(0.5); ajouter(b, bande(0.14, 130210, (t) => 1800 + 4000 * t, 2, (t) => cloc(t, 0.14) * 0.4), 0); ajouter(b, osc(0.22, (t) => 700 + 240 * Math.sin(TAU * 28 * t) * expo(t, 0.06), (t) => expo(t, 0.05) * 0.3), 0.12); ajouter(b, cloche(1350, 0.16, METAL, 0.02, { frappe: 0.8, brillance: 8000 }), 0.19, 0.7); ajouter(b, osc(0.08, () => 190, (t) => expo(t, 0.018) * 0.6), 0.19); return fondu(dome(b, 0.12, 0.74, 0.15), 0.001, 0.1); }
/** Croûte de pain bien fraîche. */
function croque() { const b = buf(0.42), r = rng(130220); for (let k = 0; k < 26; k++) { const f = 900 + 2600 * r(), a = 0.4 + 0.6 * r(); ajouter(b, bande(0.04, 130221 + k, () => f, 1.4, (t) => expo(t, 0.006) * a), 0.24 * r() ** 1.4); } ajouter(b, osc(0.12, () => 130, (t) => expo(t, 0.03) * 0.35), 0); return fondu(b, 0.001, 0.08); }

// ------------------------------------------------------------------ La panne
/** Le disjoncteur : coup sec, gros relais, tout le dôme répond. */
function clac() {
  const b = buf(1.1);
  ajouter(b, bruit(0.06, 130300, () => 8000, (t) => expo(t, 0.007)), 0, 1.2); ajouter(b, osc(0.35, (t) => 58 + 190 * expo(t, 0.015), (t) => att(t, 0.001) * expo(t, 0.08) * 1.2), 0); ajouter(b, cloche(290, 0.6, METAL, 0.09, { frappe: 0.7, brillance: 5000 }), 0.002, 0.5); ajouter(b, bruit(0.04, 130301, () => 4000, (t) => expo(t, 0.008)), 0.09, 0.5);
  return fondu(dome(b, 0.4, 0.88, 0.9), 0.0005, 0.7);
}
/** Le courant retombe : la note de toute la salle descend jusqu'au silence. */
function chute() { const d = 1.5, b = buf(d); for (const [f, v] of [[220, 0.5], [331, 0.3], [110, 0.6]]) ajouter(b, osc(d, (t) => f * 2 ** (-2.6 * (t / d) ** 0.8), (t) => att(t, 0.01) * (1 - t / d) ** 1.2 * v), 0); ajouter(b, bande(d, 130310, (t) => 1600 * (1 - 0.8 * (t / d)), 0.8, (t) => (1 - t / d) ** 2 * 0.3), 0); return fondu(dome(passeBas(b, (t) => 2600 * (1 - 0.7 * (t / d))), 0.24, 0.84, 0.5), 0.004, 0.4); }
/** Deux cents personnes surprises d'un coup : souffle collectif, aucune voix, aucun mot. */
function fouleOh() {
  const d = 1.3, b = buf(d), r = rng(130320);
  for (let k = 0; k < 26; k++) { const t0 = 0.22 * r(), du = 0.35 + 0.35 * r(), f = 520 + 900 * r(), v = 0.3 + 0.5 * r(); ajouter(b, bande(du, 130330 + k, (t) => f * (1 + 0.5 * (t / du)), 2.2, (t) => cloc(t, du) ** 1.3 * v), t0, 0.5); }
  for (let k = 0; k < 7; k++) { const f = 210 + 190 * r(), du = 0.5 + 0.2 * r(); ajouter(b, osc(du, (t) => f * (1 + 0.12 * cloc(t, du)), (t) => cloc(t, du) ** 1.6 * 0.07, dent), 0.1 + 0.2 * r()); }
  return fondu(dome(passeBas(b, () => 3200), 0.4, 0.86, 0.7), 0.02, 0.5);
}
/** Une respiration trop forte dans le noir : inspiration serrée, expiration tremblée. */
function souffle(g: number, d: number) {
  const b = buf(d), a = d * 0.42;
  ajouter(b, bande(a, 130400 + g, (t) => 900 + 1500 * (t / a), 1.5, (t) => (t / a) ** 0.8 * Math.min(1, (a - t) / 0.05) * 0.6 * (0.85 + 0.15 * Math.sin(TAU * 11 * t))), 0);
  ajouter(b, bande(d - a - 0.04, 130410 + g, (t) => 1500 - 700 * t, 1.1, (t) => cloc(t, d - a - 0.04) ** 1.2 * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 8.5 * t))), a + 0.04);
  return fondu(dome(b, 0.34, 0.86, 0.5), 0.01, 0.25);
}
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
function frisson() { const b = buf(1.7); ajouter(b, nappe([mf(74), mf(75)], 1.0, { att: 0.35, rel: 0.6, coupe: 2400, vol: 0.38, vib: 0.2, graine: 130430 }), 0); ajouter(b, osc(1.5, (t) => 55 - 6 * t, (t) => cloc(t, 1.5) * 0.5), 0); return fondu(dome(b, 0.3, 0.84, 0.5), 0.02, 0.5); }

// ------------------------------------------------------------------ Les téléphones
/** L'écran s'allume : déclic mat, petite note froide puis ronde. */
function ecran() { const b = buf(0.6); ajouter(b, osc(0.05, () => 240, (t) => expo(t, 0.01) * 0.6), 0); ajouter(b, bande(0.03, 130500, () => 4200, 2, (t) => expo(t, 0.005) * 0.6), 0); ajouter(b, osc(0.5, (t) => mf(86) * (1 + 0.004 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.02) * expo(t, 0.13) * 0.3), 0.04); return fondu(dome(b, 0.3, 0.85, 0.5), 0.001, 0.3); }
const tel = (g: number) => { const b = buf(0.5); ajouter(b, bande(0.03, 130510 + g, () => 3900, 2, (t) => expo(t, 0.005) * 0.5), 0); ajouter(b, cloche(mf([81, 86, 90][g % 3]), 0.5, PARTIELS_CHAUDE, 0.13, { frappe: 0.08, brillance: 7000 }), 0.012, 0.5); return fondu(dome(b, 0.34, 0.86, 0.5), 0.001, 0.32); };
/** La montée avant l'effet : souffle qui s'ouvre, notes qui se pressent, puis coupé net. */
function montee() {
  const d = 1.1, b = buf(d), r = rng(130530), G = [74, 78, 81, 83, 86, 90, 93];
  ajouter(b, riser(d), 0, 0.4); ajouter(b, osc(d, (t) => 62 + 44 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.45), 0);
  for (let k = 0; k < 20; k++) { const u = 1 - (1 - k / 20) ** 1.7; ajouter(b, cloche(mf(G[Math.min(6, Math.floor(u * 6 + 1.2 * r()))]), 0.3, VERRE, 0.06, { frappe: 0.1, brillance: 10000 }), u * (d - 0.08), 0.05 + 0.16 * u); }
  return fondu(b, 0.02, 0.012);
}
/** Deux cents : la vague de lumières. Grave rond, puis des centaines de petites notes qui montent autour de nous. */
function vague() {
  const d = 3.1, b = buf(d), r = rng(130550), G = [62, 66, 69, 74, 78, 81, 83, 86, 90, 93, 98];
  ajouter(b, osc(0.9, (t) => 44 + 70 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.26)), 0, 0.9); ajouter(b, bande(1.4, 130551, (t) => 500 + 2600 * cloc(t, 1.4), 0.8, (t) => cloc(t, 1.4) ** 1.3 * 0.4), 0);
  for (let k = 0; k < 150; k++) { const u = (k + r()) / 150; ajouter(b, cloche(mf(G[Math.min(10, Math.floor(u * 8 + 3.5 * r()))]), 0.6, k % 3 ? PARTIELS_CHAUDE : VERRE, 0.11, { frappe: 0.08, brillance: 8500 }), 1.7 * u ** 1.15, 0.06 + 0.07 * r()); }
  ajouter(b, nappe([mf(38), mf(50), mf(57), mf(62), mf(66), mf(69)], 2.9, { att: 0.5, rel: 1.5, vol: 0.3, graine: 130552 }), 0.02);
  return fondu(dome(b, 0.36, 0.88, 1.0), 0.001, 1.1);
}
/** Le ciel est en bas : grand accord calme. */
function ciel() { const b = buf(3.4); ajouter(b, nappe([mf(43), mf(55), mf(59), mf(62), mf(67), mf(71)], 3.2, { att: 0.7, rel: 1.6, vol: 0.34, vib: 0.1, graine: 130570 }), 0); [[0.25, 83], [0.75, 86], [1.3, 90], [1.9, 95]].forEach(([t0, m]) => ajouter(b, cloche(mf(m), 1.2, BOITE, 0.36, { frappe: 0.15, brillance: 7000 }), t0, 0.16)); return fondu(dome(b, 0.36, 0.88, 1.0), 0.02, 1.2); }

// ------------------------------------------------------------------ Les corps
const pas = (g: number) => fondu(dome(passeBas(pasPierre(g), () => 2400), 0.14, 0.76, 0.2), 0.0006, 0.12);
const tissu = () => fondu(froisse(0.45, 130600, 1200, 0.7), 0.004, 0.08);
/** Le gros gant de cuir qui se pose. */
function gant() { const b = buf(0.26); ajouter(b, osc(0.14, (t) => 115 + 80 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.9), 0); ajouter(b, bande(0.12, 130610, () => 1400, 1, (t) => expo(t, 0.025) * 0.5), 0); return fondu(b, 0.0008, 0.08); }
function main() { const b = buf(0.24); ajouter(b, osc(0.12, (t) => 140 + 90 * expo(t, 0.01), (t) => expo(t, 0.022) * 0.8), 0); ajouter(b, bruit(0.05, 130620, () => 2600, (t) => expo(t, 0.01)), 0, 0.6); return fondu(dome(b, 0.1, 0.72, 0.12), 0.0008, 0.08); }
const soupir = () => fondu(dome(bande(0.95, 130630, (t) => 1500 - 780 * (t / 0.95), 1.1, (t) => cloc(t, 0.95) ** 1.5 * 0.55), 0.16, 0.76, 0.2), 0.02, 0.2);
const inspire = () => fondu(bande(0.55, 130640, (t) => 850 + 1000 * (t / 0.55), 1.3, (t) => cloc(t, 0.55) ** 1.6 * 0.5), 0.02, 0.12);
/** Un fauteuil de velours qui bascule. */
function siege() { const b = buf(0.6); ajouter(b, froisse(0.5, 130650, 700, 0.6), 0); ajouter(b, osc(0.16, (t) => 82 + 50 * expo(t, 0.014), (t) => expo(t, 0.045) * 0.8), 0.06); ajouter(b, filtreBande(osc(0.26, (t) => 420 + 200 * t, (t) => cloc(t, 0.26) * 0.2, dent), 1500, 1.6), 0.18); return fondu(dome(b, 0.12, 0.74, 0.15), 0.002, 0.12); }
/** Des mains qui saluent : petits froissements qui dansent. */
function coucou() { const b = buf(1.3), r = rng(130660); for (let k = 0; k < 24; k++) { const f = 900 + 1500 * r(); ajouter(b, bande(0.14, 130661 + k, () => f, 1, (t) => cloc(t, 0.14) * 0.3), 1.05 * r(), 0.7); } return fondu(dome(b, 0.32, 0.85, 0.5), 0.03, 0.4); }

// ------------------------------------------------------------------ Divers
const whoosh = () => fondu(bande(0.55, 130900, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
/** Le motif de mamie : boîte à musique, notes ORIGINALES (monte comme une échelle, puis redescend d'un pas). */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 66, 0.9], [0.26, 69, 0.75], [0.52, 73, 0.9], [0.86, 71, 0.8], [1.26, 78, 1], [1.62, 74, 0.8], [2.0, 73, 0.6]], b = buf(court ? 1.6 : 3.1);
  for (const [t0, m, v] of court ? N.slice(0, 4) : N) ajouter(b, cloche(mf(m), 1.4, BOITE, 0.38, { frappe: 0.3, battement: 0.003, brillance: 6500 }), t0, 0.32 * v);
  if (!court) ajouter(b, nappe([mf(47), mf(54), mf(59), mf(62), mf(66)], 2.7, { att: 0.5, rel: 1.3, vol: 0.18, graine: 130940 }), 0.1);
  return fondu(dome(b, 0.32, 0.86, 0.7), 0.002, 0.8);
}
/** Le souvenir : le même motif, étouffé, avec un grain ancien. */
function jadis() {
  const b = buf(2.2), r = rng(130960);
  ([[0, 66], [0.34, 69], [0.7, 73]] as const).forEach(([t0, m]) => ajouter(b, cloche(mf(m), 1.5, BOITE, 0.42, { frappe: 0.2, battement: 0.006, brillance: 3000 }), t0, 0.4));
  for (let k = 0; k < 24; k++) ajouter(b, bande(0.01, 130961 + k, () => 2400, 1.4, (t) => expo(t, 0.002)), 2.0 * r(), 0.1 + 0.12 * r());
  return fondu(dome(passeBas(b, () => 2600), 0.3, 0.85, 0.6), 0.004, 0.7);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** La salle en journée : grand volume calme, ventilation, trois mille filaments qui ronronnent très bas. */
function salle() {
  const v = vent(8, 131000, 260), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.7 + 0.06 * Math.sin(TAU * 100 * t) + 0.03 * Math.sin(TAU * 200 * t) * (0.8 + 0.2 * Math.sin(TAU * 0.25 * t)); }
  dansBoucle(out, cloche(1046, 0.8, TUBE, 0.12, { frappe: 0.2 }), 3.1, 0.03); dansBoucle(out, cloche(784, 0.8, TUBE, 0.12, { frappe: 0.2 }), 6.4, 0.025);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 2400));
}
/** Deux cents personnes qui s'installent, sans un mot. */
function foule() {
  const m = murmure(8, 131100, 18), v = vent(8, 131101, 360), out = new Float32Array(m.length), r = rng(131102);
  for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.65 + (v[i] ?? 0) * 0.25;
  for (let k = 0; k < 12; k++) dansBoucle(out, froisse(0.4, 131110 + k, 800 + 700 * r(), 0.5), 8 * r(), 0.12 + 0.1 * r());
  const w = periodique(out, (y) => { const q = reverbe(y, 0.86, 0.5); for (let i = 0; i < y.length; i++) y[i] = y[i] * 0.75 + q[i] * 0.4; });
  return periodique(w, (y) => passeBas(passeHaut(y, 120), () => 2400));
}
/** Le noir : presque rien, un air grave, un fauteuil qui craque très loin. */
function nuit() {
  const v = vent(8, 131200, 170), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.9 + 0.09 * Math.sin(TAU * 52 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.125 * t)); }
  dansBoucle(out, planche(), 2.6, 0.06); dansBoucle(out, planche(), 5.9, 0.045);
  return periodique(out, (y) => passeBas(passeHaut(y, 40), () => 1500));
}
/** La mer de téléphones : verre qui scintille lentement, jamais une mélodie. */
function lueurs() {
  const out = new Float32Array(8 * SR), r = rng(131300), v = vent(8, 131301, 700), G = [74, 78, 81, 83, 86, 90, 93];
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.14 + 0.05 * Math.sin(TAU * 147 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + 0.035 * Math.sin(TAU * 220 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.125 * t)); }
  for (let k = 0; k < 44; k++) dansBoucle(out, cloche(mf(G[Math.floor(7 * r())]), 1.1, PARTIELS_CHAUDE, 0.28, { frappe: 0.03, brillance: 6000 }), 8 * (k / 44) + 0.1 * r(), 0.05 + 0.08 * r());
  const w = periodique(out, (y) => { const q = reverbe(y, 0.88, 0.5); for (let i = 0; i < y.length; i++) y[i] = y[i] * 0.7 + q[i] * 0.45; });
  return periodique(w, (y) => passeBas(passeHaut(y, 90), () => 6000));
}

export function genererPlanetarium(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salle", salle()); w("foule", foule()); w("nuit", nuit()); w("lueurs", lueurs());
  w("visse-1", visse(0, 0.62)); w("visse-2", visse(1, 0.5, 780)); w("visse-3", visse(2, 0.4, 980)); w("pop", pop()); w("clic-culot", clicCulot()); w("ding", ding(83)); w("ding-1", ding(78, 0.7)); w("ding-2", ding(81, 0.7)); w("ding-3", ding(85, 0.8));
  w("onde", onde()); w("tzz", tzz()); w("meurt", meurt()); w("petite", petite());
  w("barreau-1", barreau(0)); w("barreau-2", barreau(1)); w("barreau-3", barreau(2)); w("grince", grince()); w("roule", roule()); w("clip", clip()); w("tremble", tremble());
  w("caisse", caisse()); w("outils", outils()); w("planche", planche()); w("fil", fil()); w("etiquette", etiquette()); w("pile", pile()); w("croque", croque());
  w("clac", clac()); w("chute", chute()); w("foule-oh", fouleOh()); w("souffle-1", souffle(1, 1.0)); w("souffle-2", souffle(2, 0.85)); w("souffle-3", souffle(3, 0.72)); w("coeur", coeur()); w("frisson", frisson());
  w("ecran", ecran()); w("tel-1", tel(0)); w("tel-2", tel(1)); w("tel-3", tel(2)); w("montee", montee()); w("vague", vague()); w("ciel", ciel());
  w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("tissu", tissu()); w("gant", gant()); w("main", main()); w("soupir", soupir()); w("inspire", inspire()); w("siege", siege()); w("coucou", coucou());
  w("whoosh", whoosh()); w("motif", motif()); w("motif-court", motif(true)); w("jadis", jadis());
}
