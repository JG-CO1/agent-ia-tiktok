/**
 * Bruitages du conte « Règle n°27 » (carton) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   cartons : siffle, siffle-2 (chute), pouf, pouf-2 (sur une tête), impact, impact-2 (au sol), frotte, souleve, scotch, tape (petites tapes sur le carton), etiquette, craque (la tour), tour (elle retombe d'un cran), pluie ;
 *   rue et jardin : panneau, tasse, pas-1/2/3, parquet-1/2, porte, jappe, gemit, halete, collier, tourne ;
 *   maison : ballon, papier, page, croque, bip, pose-tel, ampoule, craie, efface ;
 *   lumière et lacets : montee, eclot, bulle-1/2/3, bulles, noue, serre, confettis ;
 *   corps et divers : tissu, soupir, inspire, coeur, whoosh, boum, etoile, motif, motif-court.
 *   Boucles (8 s, sans raccord) : rue, jardin, maison, nuit, chambre, lueur.
 * Générés par `npx tsx scripts/gen-sfx-carton.ts` dans video/public/sfx/carton/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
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
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const FAIENCE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
function papier(dur: number, g: number, n: number, vol = 1) {
  const b = buf(dur), r = rng(g);
  ajouter(b, bande(dur, g + 1, (t) => 3600 + 1500 * Math.sin(TAU * 4 * t), 0.7, (t) => cloc(t, dur) ** 1.4 * 0.3 * vol), 0);
  for (let k = 0; k < n; k++) { const f = 2600 + 4200 * r(), q = 0.003 + 0.004 * r(); ajouter(b, bande(0.025, g + 10 + k, () => f, 2, (t) => expo(t, q)), dur * (0.05 + 0.85 * r()), (0.3 + 0.7 * r()) * vol); }
  return b;
}

// ------------------------------------------------------------------ Les cartons
/** Corps creux d'un carton : deux modes graves très amortis, une claque de papier, une retombée de poussière. */
function creux(g: number, f: number, force: number, poussiere: number) {
  const b = buf(0.9);
  ajouter(b, osc(0.4, (t) => f * (1 + 0.9 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.075)), 0, 1 * force); ajouter(b, osc(0.25, (t) => f * 2.35 * (1 + 0.3 * expo(t, 0.01)), (t) => expo(t, 0.035) * 0.55), 0, force);
  ajouter(b, bande(0.16, g, (t) => 1500 + 2100 * expo(t, 0.012), 0.6, (t) => att(t, 0.001) * expo(t, 0.024)), 0, 0.95); ajouter(b, bande(0.2, g + 1, () => 620, 1.1, (t) => expo(t, 0.05) * 0.7), 0.004);
  if (poussiere > 0) ajouter(b, bande(0.7, g + 2, (t) => 3400 - 1800 * (t / 0.7), 0.5, (t) => att(t, 0.03) * expo(t, 0.2) * 0.3 * poussiere), 0.03);
  return b;
}
/** Le carton sur une tête : creux, puis un petit rebond de papier. */
const pouf = (g: number, f: number) => { const b = buf(1.0); ajouter(b, creux(g, f, 1, 1), 0); ajouter(b, creux(g + 5, f * 1.3, 0.5, 0), 0.13, 0.32); ajouter(b, papier(0.2, g + 9, 5, 0.5), 0.1); return fondu(salle(b, 0.1, 0.72, 0.18), 0.0004, 0.2); };
const impact = (g: number, f: number) => { const b = buf(0.95); ajouter(b, creux(g, f, 1.1, 0.8), 0); ajouter(b, osc(0.3, (t) => 48 + 40 * expo(t, 0.02), (t) => expo(t, 0.07) * 0.6), 0); ajouter(b, creux(g + 5, f * 1.2, 0.6, 0), 0.16, 0.3); return fondu(salle(b, 0.12, 0.74, 0.2), 0.0004, 0.2); };
/** La chute : sifflement qui descend, l'air qui s'ouvre. */
const siffle = (d: number, a: number, z: number) => { const b = buf(d); ajouter(b, osc(d, (t) => a * (z / a) ** (t / d) * (1 + 0.012 * Math.sin(TAU * 9 * t)), (t) => (0.25 + 0.75 * (t / d)) * att(t, 0.06) * Math.min(1, (d - t) / 0.03) * 0.42), 0); ajouter(b, bande(d, 270100, (t) => 700 + 1500 * (t / d), 0.9, (t) => (t / d) ** 1.6 * 0.6), 0); return fondu(b, 0.02, 0.02); };
/** Un carton qu'on tire sur le parquet. */
const frotte = () => { const d = 0.95, b = buf(d); ajouter(b, bande(d, 270110, (t) => 520 + 260 * cloc(t, d), 0.8, (t) => cloc(t, d) ** 0.7 * 0.8 * (0.7 + 0.3 * Math.sin(TAU * 27 * t))), 0); ajouter(b, filtreBande(osc(d, (t) => 92 + 18 * Math.sin(TAU * 5 * t), (t) => cloc(t, d) * 0.4, dent), 420, 1.2), 0); return fondu(salle(b, 0.12, 0.72, 0.15), 0.01, 0.12); };
const souleve = () => { const b = buf(0.55); ajouter(b, froisse(0.45, 270120, 1050, 0.8), 0); ajouter(b, osc(0.2, (t) => 190 + 130 * (t / 0.2), (t) => cloc(t, 0.2) * 0.35), 0.06); return fondu(salle(b, 0.08, 0.7, 0.1), 0.004, 0.1); };
/** Le scotch qu'on arrache : crans serrés qui montent. */
function scotch() {
  const d = 0.62, b = buf(d), r = rng(270130);
  for (let k = 0; k < 58; k++) { const u = k / 58; ajouter(b, bande(0.018, 270131 + k, () => 1900 + 3000 * u + 500 * r(), 1.4, (t) => expo(t, 0.0035)), 0.02 + 0.54 * u ** 0.9, 0.55 + 0.45 * r()); }
  ajouter(b, bande(d, 270199, (t) => 2400 + 2600 * (t / d), 0.6, (t) => cloc(t, d) * 0.28), 0);
  return fondu(salle(b, 0.1, 0.7, 0.12), 0.002, 0.08);
}
const tape = () => { const b = buf(0.42); for (const [t0, v] of [[0, 1], [0.15, 0.8]]) ajouter(b, creux(270210 + Math.round(t0 * 100), 215, 0.7, 0), t0, 0.7 * v); return fondu(salle(b.subarray(0, Math.round(0.42 * SR)), 0.08, 0.7, 0.1), 0.0006, 0.08); };
const etiquette = () => fondu(salle(papier(0.24, 270220, 6, 1), 0.06, 0.66, 0.08), 0.002, 0.06);
/** La tour hésite : bois et carton qui grincent. */
function craque() {
  const d = 1.0, b = buf(d), r = rng(270230);
  ajouter(b, filtreBande(osc(d, (t) => 74 + 34 * Math.sin(TAU * 1.4 * t) + 8 * Math.sin(TAU * 11 * t), (t) => cloc(t, d) * 0.7 * (0.4 + 0.6 * Math.sin(TAU * 15 * t) ** 2), dent), 520, 1.3), 0, 1.3);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.04, 270240 + k, () => 900 + 900 * r(), 1.8, (t) => expo(t, 0.008)), 0.08 + 0.8 * r(), 0.7);
  return fondu(salle(b, 0.18, 0.76, 0.2), 0.01, 0.15);
}
/** Elle retombe d'un cran : boum grave, puis les étages un par un. */
function tour() {
  const b = buf(1.7);
  ajouter(b, osc(1.0, (t) => 40 + 74 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.24)), 0, 1); [0, 0.075, 0.14, 0.2, 0.255, 0.3, 0.34].forEach((t0, k) => ajouter(b, creux(270260 + k * 4, 128 + 13 * k, 1, k ? 0 : 1), t0, 0.85 * 0.82 ** k));
  return fondu(salle(b, 0.24, 0.82, 0.5), 0.0006, 0.5);
}
/** Plusieurs cartons, plus loin. */
function pluie() { const b = buf(1.7), r = rng(270290); for (let k = 0; k < 8; k++) ajouter(b, creux(270300 + k * 4, 105 + 60 * r(), 0.9, 0.5), 0.04 + 0.95 * (k / 8) + 0.05 * r(), 0.35 + 0.5 * r()); return fondu(passeBas(salle(b, 0.26, 0.82, 0.4), () => 3000), 0.002, 0.4); }

// ------------------------------------------------------------------ La rue, le jardin
/** Le panneau de tôle, une phalange dessus, puis l'axe qui tourne. */
const panneau = () => { const b = buf(0.9); for (const [t0, v] of [[0, 1], [0.12, 0.6]]) { ajouter(b, cloche(410, 0.5, METAL, 0.09, { frappe: 0.5, brillance: 5200 }), t0, 0.42 * v); ajouter(b, bruit(0.04, 270400, () => 2600, (t) => expo(t, 0.007)), t0, 0.5 * v); } return fondu(salle(b, 0.14, 0.76, 0.2), 0.0006, 0.2); };
const tourne = () => { const d = 0.75, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 330 + 240 * cloc(t, d) + 16 * Math.sin(TAU * 21 * t), (t) => cloc(t, d) * 0.5, dent), 1500, 1.5), 0, 1.1); ajouter(b, bande(d, 270410, (t) => 600 + 1300 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 2 * 0.5), 0); ajouter(b, cloche(520, 0.4, METAL, 0.08, { frappe: 0.5, brillance: 5200 }), 0.5, 0.35); return fondu(salle(b, 0.14, 0.76, 0.2), 0.006, 0.15); };
const tasse = () => { const b = buf(0.55); for (const [t0, f, v] of [[0, 1780, 1], [0.07, 2110, 0.6], [0.16, 1690, 0.35]]) ajouter(b, cloche(f, 0.35, FAIENCE, 0.06, { frappe: 0.5, brillance: 9500 }), t0, 0.4 * v); return fondu(salle(b, 0.12, 0.74, 0.18), 0.0006, 0.15); };
const pas = (k: number) => fondu(salle(pasPierre(k), 0.1, 0.72, 0.12), 0.0005, 0.1);
const parquet = (k: number) => { const b = buf(0.34); ajouter(b, osc(0.14, (t) => (k === 1 ? 128 : 146) + 60 * expo(t, 0.01), (t) => expo(t, 0.03)), 0); ajouter(b, bande(0.08, 270420 + k, () => 900, 0.9, (t) => expo(t, 0.014)), 0, 0.6); return fondu(salle(b, 0.1, 0.7, 0.1), 0.0006, 0.08); };
const porte = () => { const d = 1.5, b = buf(d); ajouter(b, osc(0.12, (t) => 240 + 200 * expo(t, 0.008), (t) => expo(t, 0.018) * 0.7), 0); ajouter(b, filtreBande(osc(1.3, (t) => 250 + 190 * (t / 1.3) ** 1.5 + 20 * Math.sin(TAU * 11 * t), (t) => cloc(t, 1.3) * 0.5 * (0.45 + 0.55 * Math.sin(TAU * 19 * t) ** 2), dent), 1050, 1.5), 0.1, 1.3); return fondu(salle(b, 0.2, 0.8, 0.3), 0.001, 0.3); };
/** Petit aboiement étouffé (la laisse dans la gueule) : synthétique, sans mot. */
const jappe = () => { const b = buf(0.5); for (const [t0, v] of [[0, 1], [0.19, 0.7]]) { ajouter(b, filtreBande(osc(0.14, (t) => 330 + 210 * cloc(t, 0.1) - 260 * t, (t) => att(t, 0.006) * expo(t, 0.045), dent), 780, 1.1), t0, 1.5 * v); ajouter(b, bande(0.1, 270430, () => 1100, 1.0, (t) => expo(t, 0.025) * 0.35), t0, v); } return fondu(salle(b, 0.16, 0.76, 0.2), 0.001, 0.15); };
/** Gémissement plein d'espoir : deux glissés. */
const gemit = () => { const b = buf(0.95); for (const [t0, f, v] of [[0, 620, 1], [0.42, 700, 0.75]]) ajouter(b, filtreBande(osc(0.4, (t) => f * (1 + 0.34 * cloc(t, 0.36) - 0.12 * (t / 0.4)) * (1 + 0.012 * Math.sin(TAU * 13 * t)), (t) => cloc(t, 0.4) ** 0.8 * 0.6), f * 1.3, 0.9), t0, 1.1 * v); return fondu(salle(b, 0.16, 0.78, 0.25), 0.01, 0.2); };
const halete = () => { const b = buf(1.3); for (let k = 0; k < 7; k++) ajouter(b, bande(0.13, 270440 + k, () => (k % 2 ? 1500 : 2100), 1.1, (t) => cloc(t, 0.13) ** 1.3 * 0.6), 0.02 + k * 0.17, k % 2 ? 0.7 : 1); return fondu(salle(b, 0.06, 0.68, 0.1), 0.006, 0.15); };
const collier = () => { const b = buf(0.6), r = rng(270450); for (let k = 0; k < 7; k++) ajouter(b, cloche(2900 + 1500 * r(), 0.22, METAL, 0.028, { frappe: 0.5, brillance: 11000 }), 0.02 + k * 0.055 + 0.02 * r(), 0.12 + 0.18 * r()); return fondu(salle(b, 0.1, 0.72, 0.12), 0.0006, 0.12); };

// ------------------------------------------------------------------ La maison
const ballon = () => { const b = buf(0.8); for (const [t0, v] of [[0, 1], [0.3, 0.55], [0.5, 0.3]]) { ajouter(b, osc(0.16, (t) => 118 + 90 * expo(t, 0.012), (t) => expo(t, 0.04) * v), t0); ajouter(b, cloche(560, 0.14, BOITE, 0.02, { frappe: 0.3 }), t0, 0.16 * v); } return fondu(salle(b, 0.14, 0.74, 0.18), 0.0008, 0.15); };
const feuille = () => fondu(salle(papier(0.42, 270500, 11), 0.07, 0.66, 0.1), 0.003, 0.08);
const page = () => { const b = buf(0.5); ajouter(b, bande(0.42, 270510, (t) => 1700 + 2900 * (t / 0.42), 0.7, (t) => cloc(t, 0.42) ** 1.6 * 0.6), 0); ajouter(b, papier(0.12, 270511, 3, 0.7), 0.3); return fondu(b, 0.006, 0.08); };
const croque = () => { const b = buf(0.4), r = rng(270520); for (let j = 0; j < 12; j++) ajouter(b, bande(0.035, 270521 + j, () => 1100 + 2600 * r(), 1.3, (t) => expo(t, 0.007)), 0.22 * r() ** 1.4, 0.4 + 0.6 * r()); return fondu(salle(b, 0.05, 0.66, 0.08), 0.0008, 0.08); };
/** Deux touches de téléphone, minuscules. */
const bip = () => { const b = buf(0.3); for (const [t0, v] of [[0, 1], [0.1, 0.8]]) ajouter(b, osc(0.035, () => 1650, (t) => att(t, 0.002) * expo(t, 0.008) * v), t0); return fondu(b, 0.0008, 0.05); };
/** Le téléphone posé face contre le sol : on entend tout le silence d'après. */
const poseTel = () => { const b = buf(0.6); ajouter(b, osc(0.12, (t) => 300 + 170 * expo(t, 0.008), (t) => expo(t, 0.024)), 0); ajouter(b, bruit(0.03, 270530, () => 3400, (t) => expo(t, 0.005)), 0, 0.6); ajouter(b, osc(0.1, (t) => 340 + 100 * expo(t, 0.008), (t) => expo(t, 0.018) * 0.4), 0.07); return fondu(salle(b, 0.26, 0.82, 0.35), 0.0006, 0.3); };
const ampoule = () => { const b = buf(0.7); ajouter(b, cloche(mf(91), 0.5, FAIENCE, 0.1, { frappe: 0.2, brillance: 9000 }), 0.02, 0.4); ajouter(b, bruit(0.02, 270540, () => 4200, (t) => expo(t, 0.003)), 0, 0.5); return fondu(salle(b, 0.2, 0.8, 0.3), 0.0008, 0.25); };
const craie = () => { const b = buf(0.55); for (const [t0, d] of [[0, 0.2], [0.27, 0.14]]) { ajouter(b, bande(d, 270550 + Math.round(t0 * 100), (t) => 2500 + 900 * (t / d), 1.6, (t) => cloc(t, d) ** 0.6 * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 61 * t))), t0); ajouter(b, osc(0.05, () => 860, (t) => expo(t, 0.008) * 0.6), t0); } return fondu(salle(b, 0.12, 0.72, 0.14), 0.001, 0.1); };
const efface = () => { const d = 0.7, b = buf(d); ajouter(b, bande(d, 270560, () => 1500, 0.7, (t) => Math.max(0, Math.sin(TAU * 4.2 * t)) ** 1.2 * 0.6 * cloc(t, d) ** 0.4), 0); return fondu(salle(b, 0.08, 0.7, 0.1), 0.006, 0.1); };

// ------------------------------------------------------------------ La lumière, les bulles, les lacets
/** Une bulle de lumière : note ronde qui monte un peu. */
const NOTES = [81, 86, 90, 93, 88, 95];
const bulle = (k: number) => { const f = mf(NOTES[k % 6]), b = buf(0.5); ajouter(b, osc(0.34, (t) => f * (1 + 0.1 * Math.min(1, t / 0.05)), (t) => att(t, 0.006) * expo(t, 0.075) * 0.7), 0); ajouter(b, cloche(f, 0.4, BOITE, 0.1, { frappe: 0.1 }), 0.005, 0.18); return b; };
const uneBulle = (k: number) => fondu(salle(bulle(k), 0.3, 0.84, 0.35), 0.001, 0.3);
function bulles() { const b = buf(2.0), r = rng(270600); for (let k = 0; k < 17; k++) ajouter(b, bulle(k * 5 + 1), 1.4 * (k / 17) ** 1.2 + 0.05 * r(), 0.25 + 0.4 * r()); return fondu(salle(b, 0.34, 0.86, 0.7), 0.002, 0.7); }
/** Elle l'ouvre : la lumière sort du carton (souffle, nappe claire, pluie de notes). */
function eclot() {
  const d = 3.0, b = buf(d);
  ajouter(b, osc(1.2, (t) => 46 + 60 * expo(t, 0.08), (t) => att(t, 0.006) * expo(t, 0.32)), 0, 0.75); ajouter(b, bande(2.2, 270610, (t) => 900 + 4200 * (1 - expo(t, 0.35)), 0.5, (t) => att(t, 0.04) * expo(t, 0.6) * 0.42), 0);
  ajouter(b, nappe([mf(62), mf(69), mf(74), mf(78), mf(81)], 2.6, { att: 0.12, rel: 1.6, coupe: 5200, vol: 0.42, graine: 270620 }), 0.02); [74, 78, 81, 86, 90, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.05, brillance: 8000 }), 0.05 + k * 0.075, 0.16));
  return fondu(salle(b, 0.34, 0.88, 0.9), 0.002, 0.9);
}
const montee = () => { const d = 1.2, b = buf(d); ajouter(b, riser(d), 0, 0.45); ajouter(b, osc(d, (t) => 50 + 48 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); ajouter(b, osc(d, (t) => mf(69) * (1 + 0.5 * (t / d) ** 2), (t) => (t / d) ** 3 * 0.12), 0); return fondu(b, 0.02, 0.012); };
/** Une boucle : le coton qui glisse. */
const noue = () => { const b = buf(0.5); ajouter(b, bande(0.3, 270630, (t) => 1500 + 1700 * (t / 0.3), 1.1, (t) => cloc(t, 0.3) ** 1.2 * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 48 * t))), 0); ajouter(b, osc(0.08, (t) => 420 + 240 * (t / 0.08), (t) => cloc(t, 0.08) * 0.5), 0.28); return fondu(salle(b, 0.08, 0.7, 0.1), 0.004, 0.08); };
const serre = () => { const b = buf(0.4); ajouter(b, bande(0.2, 270640, (t) => 2300 - 900 * (t / 0.2), 1.0, (t) => cloc(t, 0.2) * 0.7), 0); ajouter(b, osc(0.09, (t) => 260 + 180 * expo(t, 0.01), (t) => expo(t, 0.02) * 0.8), 0.17); return fondu(salle(b, 0.08, 0.7, 0.1), 0.002, 0.08); };
const bravo = () => { const b = buf(0.95); [74, 78, 81, 86].forEach((m, k) => ajouter(b, cloche(mf(m), 0.7, BOITE, 0.2, { frappe: 0.25, brillance: 7000 }), k * 0.075, 0.34)); ajouter(b, papier(0.4, 270650, 9, 0.35), 0.2); return fondu(salle(b, 0.26, 0.82, 0.4), 0.001, 0.4); };

// ------------------------------------------------------------------ Les corps, divers
const tissu = () => fondu(froisse(0.45, 270700, 1500, 0.7), 0.004, 0.08);
const soupir = () => fondu(salle(bande(0.9, 270710, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
const inspire = () => fondu(bande(0.6, 270720, (t) => 800 + 900 * (t / 0.6), 1.2, (t) => cloc(t, 0.6) ** 1.6 * 0.5), 0.02, 0.12);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
const whoosh = () => fondu(bande(0.55, 270730, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
const boum = () => { const b = buf(1.4); ajouter(b, osc(0.9, (t) => 38 + 100 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.26)), 0, 1); ajouter(b, bruit(0.3, 270740, (t) => 2600 * expo(t, 0.1) + 300, (t) => expo(t, 0.06)), 0, 0.6); return fondu(salle(b, 0.2, 0.8, 0.4), 0.0006, 0.4); };
function etoile() { const b = buf(0.9); [86, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); }
/** Le motif des lacets : boîte à musique, deux boucles de notes (ORIGINAL). */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 74, 0.9], [0.18, 78, 0.8], [0.36, 76, 0.9], [0.72, 74, 0.8], [0.9, 69, 0.8], [1.08, 71, 1], [1.5, 74, 1], [1.5, 66, 0.6]], b = buf(court ? 1.5 : 3.1);
  for (const [t0, m, v] of court ? N.slice(0, 4) : N) ajouter(b, cloche(mf(m), 1.4, BOITE, 0.36, { frappe: 0.3, battement: 0.003, brillance: 6200 }), t0, 0.34 * v);
  if (!court) ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66)], 2.7, { att: 0.5, rel: 1.3, vol: 0.18, graine: 270750 }), 0.1);
  return fondu(salle(b, 0.32, 0.85, 0.7), 0.002, 0.8);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** La rue au soleil : air, pas lointains, des cartons qui tombent très loin. */
function rue() {
  const out = new Float32Array(8 * SR), v = vent(8, 271000, 520), m = murmure(8, 271001, 5), r = rng(271002);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.45 + m[i] * 0.2;
  for (let k = 0; k < 9; k++) dansBoucle(out, pasPierre(1 + (k % 3)), 0.8 + k * 0.52 + 0.04 * r(), 0.05);
  for (const t0 of [1.9, 5.3, 6.6]) dansBoucle(out, passeBas(creux(271010 + Math.round(t0 * 10), 120, 1, 0), () => 900), t0, 0.12);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 3200));
}
/** Le jardin : air, trois oiseaux lointains. */
function jardin() {
  const out = new Float32Array(8 * SR), v = vent(8, 271100, 600), r = rng(271101);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.5;
  for (const [t0, f] of [[0.9, 3100], [3.4, 2700], [6.2, 3400]]) for (let k = 0; k < 4; k++) dansBoucle(out, osc(0.09, (t) => f * (1 + 0.16 * Math.sin(Math.PI * t / 0.09)), (t) => cloc(t, 0.09) * 0.5), t0 + k * 0.13 + 0.02 * r(), 0.09);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 5200));
}
/** La maison : un frigo, une horloge, l'air. */
function maison() {
  const out = new Float32Array(8 * SR), v = vent(8, 271200, 300);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.36 + 0.035 * Math.sin(TAU * 100 * t) + 0.014 * Math.sin(TAU * 200 * t); }
  for (let k = 0; k < 8; k++) dansBoucle(out, bande(0.03, 271210 + (k % 2), () => (k % 2 ? 1500 : 1900), 2.4, (t) => expo(t, 0.004)), k, 0.16);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 3600));
}
/** Le couloir la nuit : presque rien, un grillon dehors. */
function nuit() {
  const out = new Float32Array(8 * SR), v = vent(8, 271300, 240);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.42;
  for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.03, () => 4300, (t) => cloc(t, 0.03) * 0.4), k * 0.5 + j * 0.05, 0.05);
  return periodique(out, (y) => passeBas(passeHaut(y, 55), () => 5000));
}
/** La chambre aux cartons : air étouffé, cartons qui travaillent. */
function chambre() {
  const out = new Float32Array(8 * SR), v = vent(8, 271400, 210), r = rng(271401);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4;
  for (let k = 0; k < 6; k++) dansBoucle(out, bande(0.06, 271410 + k, () => 500 + 700 * r(), 1.6, (t) => expo(t, 0.012)), 0.5 + k * 1.3 + 0.3 * r(), 0.14);
  return periodique(out, (y) => passeBas(passeHaut(y, 55), () => 2400));
}
/** La lumière des cartons : nappe chaude qui respire. */
function lueur() {
  const out = new Float32Array(8 * SR), v = vent(8, 271500, 800);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.16; for (const [m, a, q] of [[50, 0.09, 1], [57, 0.07, 2], [62, 0.055, 1], [66, 0.045, 3], [74, 0.02, 2]] as const) { const f = Math.round(mf(m) * 8) / 8; out[i] += a * Math.sin(TAU * f * t) * (0.65 + 0.35 * Math.sin(TAU * 0.125 * q * t + m)); } }
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 4200));
}

export function genererCarton(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("rue", rue()); w("jardin", jardin()); w("maison", maison()); w("nuit", nuit()); w("chambre", chambre()); w("lueur", lueur());
  w("siffle", siffle(0.62, 1900, 620)); w("siffle-2", siffle(0.42, 1500, 560)); w("pouf", pouf(270001, 132)); w("pouf-2", pouf(270021, 168)); w("impact", impact(270041, 104)); w("impact-2", impact(270061, 126));
  w("frotte", frotte()); w("souleve", souleve()); w("scotch", scotch()); w("tape", tape()); w("etiquette", etiquette()); w("craque", craque()); w("tour", tour()); w("pluie", pluie());
  w("panneau", panneau()); w("tourne", tourne()); w("tasse", tasse()); w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("parquet-1", parquet(1)); w("parquet-2", parquet(2)); w("porte", porte());
  w("jappe", jappe()); w("gemit", gemit()); w("halete", halete()); w("collier", collier());
  w("ballon", ballon()); w("papier", feuille()); w("page", page()); w("croque", croque()); w("bip", bip()); w("pose-tel", poseTel()); w("ampoule", ampoule()); w("craie", craie()); w("efface", efface());
  w("bulle-1", uneBulle(0)); w("bulle-2", uneBulle(1)); w("bulle-3", uneBulle(2)); w("bulles", bulles()); w("eclot", eclot()); w("montee", montee()); w("noue", noue()); w("serre", serre()); w("bravo", bravo());
  w("tissu", tissu()); w("soupir", soupir()); w("inspire", inspire()); w("coeur", coeur()); w("whoosh", whoosh()); w("boum", boum()); w("etoile", etoile()); w("motif", motif()); w("motif-court", motif(true));
}
