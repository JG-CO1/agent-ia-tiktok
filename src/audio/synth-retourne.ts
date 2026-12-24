/**
 * Bruitages du conte « Règle n°29 » (retourne) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   départ : roulettes, roulettes-2, portail, valise-pose, pas-1/2/3, parquet-1/2, petits-1/2 (pieds de la petite), crayon, panneau, tourne ;
 *   le reflet : detache (la lumière se décolle), pose (elle se pose sur la marche), grelot, grelot-2 (LE rire des deux Zoé, en clochettes) ;
 *   le rêve : coussin, coussin-2, plumes, drap, poele, crepe ; le soir : sonne, decroche ;
 *   là-bas : ressort, crayon-tombe, fausse (la note qui casse), chanson, chanson-grise ; le train : carillon, freine ;
 *   le rire qui revient : porte, livre, bond, calin, montee, onde, etages, confettis ; le quai : sifflet, bouton ; divers : tissu, inspire, coeur, whoosh, boum, etoile, motif-court.
 *   Boucles (8 s, sans raccord) : rue, jardin, maison, nuit, vide, train, quai, lueur.
 * Générés par `npx tsx scripts/gen-sfx-retourne.ts` dans video/public/sfx/retourne/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]], VERRE: Partiel[] = [[1, 1, 1], [2.76, 0.42, 0.5], [5.4, 0.2, 0.22]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
const toc = (f: number, d: number, v = 1) => osc(d * 6, (t) => f * (1 + 0.6 * expo(t, 0.009)), (t) => att(t, 0.001) * expo(t, d) * v);

// ------------------------------------------------------------------ Le départ
/** Les roulettes de la valise sur les dalles : roulement grave, un « clac-clac » à chaque joint. */
function roulettes(d: number, g: number, pas: number) {
  const b = buf(d), r = rng(g);
  ajouter(b, bande(d, g + 1, (t) => 420 + 90 * Math.sin(TAU * 7 * t), 0.7, (t) => Math.min(1, t / 0.05, (d - t) / 0.12) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 31 * t))), 0); ajouter(b, bande(d, g + 2, () => 2300, 1.2, (t) => Math.min(1, t / 0.05, (d - t) / 0.12) * 0.13 * (0.5 + 0.5 * Math.sin(TAU * 43 * t))), 0);
  for (let t0 = 0.0; t0 < d - 0.14; t0 += pas) for (const [dt, v] of [[0, 1], [0.052, 0.72]]) { ajouter(b, toc(205 + 40 * r(), 0.018, 0.9 * v), t0 + dt); ajouter(b, bande(0.05, g + 10 + Math.round(t0 * 100), () => 1500 + 700 * r(), 1.1, (t) => expo(t, 0.008) * 0.7 * v), t0 + dt); }
  return fondu(salle(b, 0.1, 0.72, 0.14), 0.0008, 0.1);
}
/** Le petit portail : loquet, gond qui chante, butée. */
const portail = () => { const b = buf(1.1); ajouter(b, cloche(620, 0.3, METAL, 0.05, { frappe: 0.6, brillance: 6500 }), 0, 0.5); ajouter(b, filtreBande(osc(0.62, (t) => 520 + 330 * (t / 0.62) + 24 * Math.sin(TAU * 13 * t), (t) => cloc(t, 0.62) * 0.45 * (0.5 + 0.5 * Math.sin(TAU * 23 * t) ** 2), dent), 1500, 1.6), 0.08, 1.2); ajouter(b, toc(150, 0.035, 1), 0.72); ajouter(b, cloche(430, 0.3, METAL, 0.06, { frappe: 0.4, brillance: 5000 }), 0.73, 0.3); return fondu(salle(b, 0.14, 0.76, 0.2), 0.0006, 0.2); };
const valisePose = () => { const b = buf(0.6); ajouter(b, toc(118, 0.045, 1), 0); ajouter(b, toc(170, 0.02, 0.6), 0.06); ajouter(b, cloche(980, 0.18, METAL, 0.025, { frappe: 0.5, brillance: 7000 }), 0.02, 0.2); ajouter(b, bande(0.12, 290010, () => 900, 0.9, (t) => expo(t, 0.02) * 0.5), 0); return fondu(salle(b, 0.12, 0.74, 0.16), 0.0006, 0.14); };
const pas = (k: number) => fondu(salle(pasPierre(k), 0.1, 0.72, 0.12), 0.0005, 0.1);
const parquet = (k: number) => { const b = buf(0.34); ajouter(b, toc(k === 1 ? 128 : 146, 0.03), 0); ajouter(b, bande(0.08, 290020 + k, () => 900, 0.9, (t) => expo(t, 0.014)), 0, 0.6); return fondu(salle(b, 0.1, 0.7, 0.1), 0.0006, 0.08); };
/** Les pieds de la petite : plus légers, plus clairs. */
const petits = (k: number) => { const b = buf(0.22); ajouter(b, toc(k === 1 ? 235 : 268, 0.018), 0); ajouter(b, bande(0.05, 290030 + k, () => 1900, 1.1, (t) => expo(t, 0.008)), 0, 0.5); return fondu(salle(b, 0.08, 0.68, 0.08), 0.0006, 0.06); };
const crayon = () => { const b = buf(0.45); for (const [t0, d] of [[0, 0.16], [0.22, 0.12]]) ajouter(b, bande(d, 290040 + Math.round(t0 * 100), (t) => 3000 + 900 * (t / d), 1.8, (t) => cloc(t, d) ** 0.6 * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 71 * t))), t0); return fondu(salle(b, 0.08, 0.68, 0.08), 0.001, 0.08); };
const panneau = () => { const b = buf(0.9); for (const [t0, v] of [[0, 1], [0.12, 0.6]]) { ajouter(b, cloche(395, 0.5, METAL, 0.09, { frappe: 0.5, brillance: 5200 }), t0, 0.42 * v); ajouter(b, bruit(0.04, 290050, () => 2600, (t) => expo(t, 0.007)), t0, 0.5 * v); } return fondu(salle(b, 0.14, 0.76, 0.2), 0.0006, 0.2); };
const tourne = () => { const d = 0.8, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 310 + 250 * cloc(t, d) + 16 * Math.sin(TAU * 19 * t), (t) => cloc(t, d) * 0.5, dent), 1450, 1.5), 0, 1.1); ajouter(b, bande(d, 290060, (t) => 600 + 1400 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 2 * 0.5), 0); ajouter(b, cloche(505, 0.4, METAL, 0.08, { frappe: 0.5, brillance: 5200 }), 0.62, 0.4); return fondu(salle(b, 0.14, 0.76, 0.2), 0.006, 0.15); };

// ------------------------------------------------------------------ Le reflet, et LE rire (en grelots)
const scintille = (b: Float32Array, t0: number, d: number, n: number, bas: number, haut: number, v: number, g: number) => { const r = rng(g); for (let k = 0; k < n; k++) { const u = k / n; ajouter(b, cloche(mf(bas + Math.round((haut - bas) * (0.75 * u + 0.25 * r()))), 0.5, VERRE, 0.09, { frappe: 0.05, brillance: 10000 }), t0 + d * u + 0.02 * r(), v * (0.4 + 0.6 * r())); } };
function detache() { const d = 1.0, b = buf(d); ajouter(b, bande(d, 290100, (t) => 700 + 4200 * (t / d) ** 1.5, 0.8, (t) => cloc(t, d) ** 1.2 * 0.45), 0); ajouter(b, osc(0.5, (t) => mf(62) * (1 + 0.5 * (t / 0.5)), (t) => cloc(t, 0.5) * 0.28), 0); scintille(b, 0.05, 0.75, 16, 78, 98, 0.2, 290101); return fondu(salle(b, 0.34, 0.86, 0.6), 0.006, 0.5); }
const pose = () => { const b = buf(0.9); ajouter(b, toc(220, 0.05, 0.6), 0); [74, 81, 86].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.05, brillance: 8000 }), 0.01 + 0.04 * k, 0.32)); return fondu(salle(b, 0.32, 0.84, 0.5), 0.001, 0.4); };
/** Le rire des deux Zoé : six grelots qui dégringolent et remontent, toujours les mêmes. */
function grelot(oct: number, n: number) { const b = buf(1.1), N = [86, 83, 86, 81, 84, 88, 86, 90]; for (let k = 0; k < n; k++) { const t0 = 0.095 * k + (k > 3 ? 0.05 : 0); ajouter(b, cloche(mf(N[k] + oct), 0.35, VERRE, 0.055, { frappe: 0.12, brillance: 9500 }), t0, 0.42 * (1 - 0.05 * k)); ajouter(b, osc(0.07, (t) => mf(N[k] + oct - 12) * (1 + 0.18 * cloc(t, 0.07)), (t) => cloc(t, 0.07) ** 0.8 * 0.4), t0); } return fondu(salle(b, 0.24, 0.8, 0.35), 0.001, 0.3); }

// ------------------------------------------------------------------ Le rêve
const coussin = (g: number, f: number) => { const b = buf(0.5); ajouter(b, toc(f, 0.06, 1), 0); ajouter(b, bande(0.3, g, (t) => 1100 - 600 * (t / 0.3), 0.6, (t) => att(t, 0.003) * expo(t, 0.05) * 1.1), 0); ajouter(b, froisse(0.3, g + 1, 1700, 0.35), 0.05); return fondu(salle(b, 0.08, 0.7, 0.1), 0.0008, 0.1); };
const plumes = () => fondu(salle(bande(1.4, 290200, (t) => 3600 + 900 * Math.sin(TAU * 1.3 * t), 0.6, (t) => cloc(t, 1.4) ** 1.6 * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 5 * t))), 0.2, 0.78, 0.2), 0.03, 0.3);
/** Le pan de draps qui se déroule et claque. */
const drap = () => { const b = buf(0.8); ajouter(b, bande(0.32, 290210, (t) => 700 + 1900 * (t / 0.32), 0.7, (t) => (t / 0.32) ** 1.4 * 0.8), 0); ajouter(b, toc(130, 0.05, 0.9), 0.31); ajouter(b, froisse(0.4, 290211, 1300, 0.7), 0.3); return fondu(salle(b, 0.12, 0.74, 0.16), 0.006, 0.15); };
const poele = () => { const b = buf(0.5); ajouter(b, cloche(540, 0.35, METAL, 0.06, { frappe: 0.5, brillance: 5600 }), 0, 0.4); ajouter(b, bande(0.4, 290220, (t) => 600 + 1500 * (t / 0.4), 1.0, (t) => cloc(t, 0.4) ** 1.4 * 0.5), 0.03); return fondu(salle(b, 0.1, 0.72, 0.12), 0.0008, 0.12); };
/** La crêpe sur la tête : un « flap » mou. */
const crepe = () => { const b = buf(0.45); ajouter(b, toc(185, 0.04, 1), 0); ajouter(b, bande(0.14, 290230, (t) => 1500 - 900 * (t / 0.14), 0.7, (t) => expo(t, 0.03) * 1.0), 0); ajouter(b, osc(0.18, (t) => 300 - 130 * (t / 0.18), (t) => cloc(t, 0.18) * 0.35), 0.07); return fondu(salle(b, 0.08, 0.7, 0.1), 0.0006, 0.1); };
const sonne = () => { const b = buf(0.95); for (let k = 0; k < 2; k++) { [81, 86].forEach((m, j) => ajouter(b, cloche(mf(m), 0.3, BOITE, 0.07, { frappe: 0.2, brillance: 6000 }), k * 0.42 + j * 0.1, 0.4)); ajouter(b, osc(0.24, () => 152, (t) => cloc(t, 0.24) * 0.32, dent), k * 0.42); } return fondu(salle(b, 0.12, 0.74, 0.2), 0.001, 0.2); };
const decroche = () => { const b = buf(0.3); ajouter(b, osc(0.05, () => 1240, (t) => att(t, 0.002) * expo(t, 0.012)), 0); ajouter(b, osc(0.06, () => 1660, (t) => att(t, 0.002) * expo(t, 0.014) * 0.8), 0.07); return fondu(b, 0.0008, 0.06); };

// ------------------------------------------------------------------ Là-bas
/** Le diable à ressort : ça saute, ça vibre… et personne ne rit. */
const ressort = () => { const d = 1.0, b = buf(d); ajouter(b, toc(260, 0.02, 0.7), 0); ajouter(b, osc(0.9, (t) => 190 + 150 * expo(t, 0.12) + 85 * Math.sin(TAU * (15 - 6 * t) * t) * expo(t, 0.35), (t) => att(t, 0.004) * expo(t, 0.26) * 0.7, dent), 0.01); ajouter(b, cloche(760, 0.6, METAL, 0.12, { frappe: 0.3, brillance: 5200 }), 0.01, 0.22); return fondu(salle(passeBas(b, () => 3600), 0.14, 0.76, 0.2), 0.0008, 0.2); };
const crayonTombe = () => { const b = buf(0.75); for (const [t0, v] of [[0, 1], [0.13, 0.65], [0.22, 0.4]]) ajouter(b, cloche(1320, 0.12, BOITE, 0.018, { frappe: 0.6, brillance: 7000 }), t0, 0.5 * v); for (let k = 0; k < 7; k++) ajouter(b, bande(0.02, 290300 + k, () => 1700, 1.6, (t) => expo(t, 0.004)), 0.3 + k * 0.045, 0.32 * 0.86 ** k); return fondu(salle(b, 0.22, 0.8, 0.25), 0.0006, 0.2); };
/** La note qui sort sans couleur : elle part juste, puis elle s'affaisse. */
const fausse = () => { const d = 1.0, b = buf(d); ajouter(b, osc(d, (t) => mf(76) * (t < 0.12 ? 1 : 1 - 0.3 * ((t - 0.12) / 0.88) ** 1.3), (t) => att(t, 0.01) * expo(t, 0.32) * 0.6), 0); ajouter(b, osc(d, (t) => 2 * mf(76) * (t < 0.12 ? 1 : 1 - 0.31 * ((t - 0.12) / 0.88) ** 1.3), (t) => att(t, 0.01) * expo(t, 0.16) * 0.2), 0); ajouter(b, toc(300, 0.03, 0.3), 0.86); return fondu(salle(b, 0.3, 0.84, 0.4), 0.002, 0.35); };
/** LA chanson (ORIGINALE, boîte à musique) : entière et gaie, ou lente et grise. */
const AIR: Array<[number, number, number]> = [[0, 74, 1], [0.2, 78, 0.8], [0.4, 81, 0.95], [0.6, 79, 0.8], [0.8, 76, 0.9], [1.2, 74, 0.8], [1.4, 71, 0.8], [1.6, 74, 1]];
function chanson(gris: boolean) { const e = gris ? 1.7 : 1, n = gris ? 5 : 8, b = buf(gris ? 2.6 : 2.6); for (const [t0, m, v] of AIR.slice(0, n)) ajouter(b, cloche(mf(gris && (m === 78 || m === 71) ? m - 1 : m) * (gris ? 0.994 : 1), 1.2, BOITE, gris ? 0.22 : 0.3, { frappe: 0.3, battement: gris ? 0.012 : 0.003, brillance: gris ? 2600 : 6400 }), t0 * e, 0.36 * v); return fondu(salle(b, gris ? 0.42 : 0.28, 0.85, 0.6), 0.002, 0.6); }
const motifCourt = () => { const b = buf(1.3); for (const [t0, m, v] of AIR.slice(0, 5)) ajouter(b, cloche(mf(m), 1.0, BOITE, 0.28, { frappe: 0.3, battement: 0.003, brillance: 6400 }), t0, 0.36 * v); return fondu(salle(b, 0.3, 0.85, 0.6), 0.002, 0.6); };

// ------------------------------------------------------------------ Le train, le quai
/** Carillon de gare : trois notes ORIGINALES. */
const carillon = () => { const b = buf(1.5); [72, 79, 76].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.36, { frappe: 0.1, brillance: 5200 }), k * 0.2, 0.4)); return fondu(salle(b, 0.34, 0.86, 0.6), 0.002, 0.6); };
const freine = () => { const d = 1.1, b = buf(d); ajouter(b, bande(d, 290400, (t) => 2600 - 1200 * (t / d), 2.4, (t) => cloc(t, d) ** 1.3 * 0.4), 0); ajouter(b, bande(d, 290401, (t) => 500 - 260 * (t / d), 0.7, (t) => cloc(t, d) * 0.6), 0); return fondu(salle(b, 0.18, 0.78, 0.25), 0.02, 0.25); };
const sifflet = () => { const d = 0.55, b = buf(d); ajouter(b, osc(d, (t) => 2150 + 90 * Math.sin(TAU * 34 * t), (t) => Math.min(1, t / 0.02, (d - t) / 0.08) * 0.35), 0); ajouter(b, bande(d, 290410, () => 2300, 2, (t) => Math.min(1, t / 0.02, (d - t) / 0.08) * 0.25), 0); return fondu(passeBas(salle(b, 0.4, 0.86, 0.6), () => 3400), 0.004, 0.5); };
/** Le gros bouton jaune posé sur le bois : deux petits tours, et il se tait. */
const boutonPose = () => { const b = buf(0.7); [0, 0.11, 0.19, 0.25, 0.295].forEach((t0, k) => { ajouter(b, cloche(1480 + 60 * k, 0.16, BOITE, 0.03, { frappe: 0.5, brillance: 8000 }), t0, 0.5 * 0.7 ** k); ajouter(b, toc(330, 0.015, 0.5 * 0.7 ** k), t0); }); return fondu(salle(b, 0.18, 0.78, 0.25), 0.0006, 0.2); };

// ------------------------------------------------------------------ Le rire qui revient
const porte = () => { const d = 1.1, b = buf(d); ajouter(b, toc(230, 0.018, 0.8), 0); ajouter(b, filtreBande(osc(0.8, (t) => 240 + 170 * (t / 0.8) ** 1.5 + 18 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.8) * 0.5 * (0.45 + 0.55 * Math.sin(TAU * 19 * t) ** 2), dent), 1000, 1.5), 0.07, 1.2); return fondu(salle(b, 0.2, 0.8, 0.3), 0.001, 0.25); };
const livre = () => { const b = buf(0.6); ajouter(b, toc(104, 0.06, 1), 0); ajouter(b, bande(0.2, 290500, () => 1300, 0.7, (t) => expo(t, 0.026) * 0.9), 0); for (let k = 0; k < 4; k++) ajouter(b, bande(0.06, 290501 + k, () => 2600, 0.9, (t) => cloc(t, 0.06) * 0.35), 0.08 + 0.05 * k); return fondu(salle(b, 0.24, 0.82, 0.3), 0.0006, 0.25); };
const bond = () => { const d = 0.5, b = buf(d); ajouter(b, osc(d, (t) => 260 + 420 * (t / d) ** 1.4, (t) => cloc(t, d) ** 1.2 * 0.4), 0); ajouter(b, bande(d, 290510, (t) => 500 + 1900 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 1.6 * 0.6), 0); return fondu(b, 0.006, 0.08); };
/** Deux bras qui se referment : du tissu, un cœur, plus rien. */
const calin = () => { const b = buf(0.9); ajouter(b, toc(92, 0.09, 1), 0); ajouter(b, froisse(0.5, 290520, 950, 0.9), 0); ajouter(b, osc(0.3, (t) => 54 + 30 * expo(t, 0.03), (t) => expo(t, 0.09) * 0.7), 0.3); return fondu(salle(b, 0.12, 0.74, 0.2), 0.0008, 0.2); };
const montee = () => { const d = 1.0, b = buf(d); ajouter(b, riser(d), 0, 0.45); ajouter(b, osc(d, (t) => 50 + 48 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); ajouter(b, osc(d, (t) => mf(69) * (1 + 0.5 * (t / d) ** 2), (t) => (t / d) ** 3 * 0.12), 0); return fondu(b, 0.02, 0.012); };
/** L'onde de couleurs : un souffle grave qui s'ouvre, une nappe claire, une cascade de grelots. */
function onde() {
  const d = 3.2, b = buf(d);
  ajouter(b, osc(1.3, (t) => 44 + 66 * expo(t, 0.08), (t) => att(t, 0.004) * expo(t, 0.34)), 0, 0.85); ajouter(b, bande(2.4, 290530, (t) => 600 + 4800 * (1 - expo(t, 0.4)), 0.5, (t) => att(t, 0.03) * expo(t, 0.62) * 0.46), 0);
  ajouter(b, nappe([mf(62), mf(69), mf(74), mf(78), mf(81)], 2.8, { att: 0.1, rel: 1.7, coupe: 5600, vol: 0.44, graine: 290531 }), 0.02); [74, 78, 81, 86, 90, 93, 98, 102].forEach((m, k) => ajouter(b, cloche(mf(m), 1.5, PARTIELS_CHAUDE, 0.42, { frappe: 0.05, brillance: 8500 }), 0.04 + k * 0.07, 0.17)); ajouter(b, grelot(0, 8), 0.3, 0.34);
  return fondu(salle(b, 0.34, 0.88, 0.9), 0.002, 0.9);
}
/** Les étages : une note et une volée de volets par étage, de plus en plus haut. */
function etages() { const b = buf(1.9); [62, 66, 69, 74, 78, 81].forEach((m, k) => { const t0 = k * 0.2; ajouter(b, cloche(mf(m + 12), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.1, brillance: 7000 }), t0, 0.36); ajouter(b, nappe([mf(m), mf(m + 7)], 0.7, { att: 0.03, rel: 0.4, coupe: 3600, vol: 0.2, graine: 290540 + k }), t0); ajouter(b, toc(240 + 30 * k, 0.015, 0.3), t0); ajouter(b, toc(300 + 30 * k, 0.012, 0.22), t0 + 0.06); }); return fondu(salle(b, 0.3, 0.86, 0.6), 0.002, 0.6); }
const confettis = () => { const b = buf(1.1), r = rng(290550); ajouter(b, toc(300, 0.02, 0.8), 0); ajouter(b, bande(0.1, 290551, () => 2200, 0.7, (t) => expo(t, 0.02) * 0.9), 0); for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, 290560 + k, () => 2800 + 3600 * r(), 1.6, (t) => expo(t, 0.005)), 0.08 + 0.85 * (k / 26) ** 1.2, 0.35 * (0.4 + 0.6 * r())); return fondu(salle(b, 0.18, 0.78, 0.2), 0.0006, 0.2); };

// ------------------------------------------------------------------ Les corps, divers
const tissu = () => fondu(froisse(0.45, 290600, 1500, 0.7), 0.004, 0.08);
const inspire = () => fondu(bande(0.6, 290610, (t) => 800 + 900 * (t / 0.6), 1.2, (t) => cloc(t, 0.6) ** 1.6 * 0.5), 0.02, 0.12);
const soupir = () => fondu(salle(bande(0.9, 290620, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
const whoosh = () => fondu(bande(0.55, 290630, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
const boum = () => { const b = buf(1.4); ajouter(b, osc(0.9, (t) => 38 + 100 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.26)), 0, 1); ajouter(b, bruit(0.3, 290640, (t) => 2600 * expo(t, 0.1) + 300, (t) => expo(t, 0.06)), 0, 0.6); return fondu(salle(b, 0.2, 0.8, 0.4), 0.0006, 0.4); };
const etoile = () => { const b = buf(0.9); [86, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); };

// ------------------------------------------------------------------ Boucles (8 s)
const boucleDe = (f: (i: number, t: number) => number, plus: (o: Float32Array) => void, bas: number, haut: number) => { const o = new Float32Array(8 * SR); for (let i = 0; i < o.length; i++) o[i] = f(i, i / SR); plus(o); return periodique(o, (y) => passeBas(passeHaut(y, bas), () => haut)); };
const oiseau = (o: Float32Array, t0: number, f: number, n: number, v: number) => { for (let k = 0; k < n; k++) dansBoucle(o, osc(0.09, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.09)), (t) => cloc(t, 0.09) * 0.5), t0 + k * 0.13, v); };
/** La rue : des pas qui s'en vont, tous au même pas ; des roulettes très loin. */
const rue = () => { const v = vent(8, 291000, 520), m = murmure(8, 291001, 5); return boucleDe((i) => v[i] * 0.45 + m[i] * 0.16, (o) => { for (let k = 0; k < 16; k++) dansBoucle(o, pasPierre(1 + (k % 3)), 0.5 * k, 0.05); dansBoucle(o, passeBas(roulettes(1.6, 291010, 0.24), () => 900), 2.1, 0.1); dansBoucle(o, passeBas(roulettes(1.4, 291020, 0.22), () => 900), 6.0, 0.08); oiseau(o, 4.4, 2900, 3, 0.06); }, 90, 3200); };
const jardin = () => { const v = vent(8, 291100, 600); return boucleDe((i) => v[i] * 0.5, (o) => { oiseau(o, 0.9, 3100, 4, 0.09); oiseau(o, 3.4, 2700, 3, 0.08); oiseau(o, 6.2, 3400, 5, 0.08); }, 90, 5200); };
const maison = () => { const v = vent(8, 291200, 300); return boucleDe((i, t) => v[i] * 0.36 + 0.03 * Math.sin(TAU * 100 * t), (o) => { for (let k = 0; k < 8; k++) dansBoucle(o, bande(0.03, 291210 + (k % 2), () => (k % 2 ? 1500 : 1900), 2.4, (t) => expo(t, 0.004)), k, 0.15); }, 60, 3600); };
const nuit = () => { const v = vent(8, 291300, 240); return boucleDe((i) => v[i] * 0.42, (o) => { for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) dansBoucle(o, osc(0.03, () => 4300, (t) => cloc(t, 0.03) * 0.4), k * 0.5 + j * 0.05, 0.06); }, 55, 5000); };
/** Là-bas : une chambre vide, un néon, le vent dans la cage d'escalier. */
const vide = () => { const v = vent(8, 291400, 360); return boucleDe((i, t) => v[i] * 0.5 + 0.02 * Math.sin(TAU * 120 * t) + 0.008 * Math.sin(TAU * 360 * t), (o) => { for (const t0 of [2.2, 5.9]) dansBoucle(o, passeBas(osc(0.4, () => 180, (t) => expo(t, 0.06)), () => 600), t0, 0.1); }, 55, 2400); };
/** Le train : tou-doum, tou-doum. */
const train = () => { const v = vent(8, 291500, 340); return boucleDe((i, t) => v[i] * 0.7 * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)) + 0.05 * Math.sin(TAU * 62 * t), (o) => { for (let k = 0; k < 10; k++) for (const [dt, a] of [[0, 1], [0.15, 0.75]]) { dansBoucle(o, osc(0.2, (t) => 74 + 46 * expo(t, 0.012), (t) => expo(t, 0.04)), k * 0.8 + dt, 0.3 * a); dansBoucle(o, bande(0.06, 291510 + k, () => 1100, 1.0, (t) => expo(t, 0.01)), k * 0.8 + dt, 0.12 * a); } }, 45, 2600); };
const quai = () => { const v = vent(8, 291600, 460), m = murmure(8, 291601, 7); return boucleDe((i, t) => v[i] * 0.4 + m[i] * 0.2 + 0.018 * Math.sin(TAU * 75 * t), (o) => { for (let k = 0; k < 9; k++) dansBoucle(o, pasPierre(1 + (k % 3)), 0.7 + k * 0.55, 0.04); oiseau(o, 5.2, 2800, 3, 0.05); }, 70, 3000); };
/** Ce qui est resté : nappe chaude qui respire. */
const lueur = () => { const v = vent(8, 291700, 800); return boucleDe((i, t) => { let x = v[i] * 0.14; for (const [m, a, q] of [[50, 0.09, 1], [57, 0.07, 2], [62, 0.055, 1], [69, 0.04, 3], [74, 0.02, 2]] as const) x += a * Math.sin(TAU * (Math.round(mf(m) * 8) / 8) * t) * (0.65 + 0.35 * Math.sin(TAU * 0.125 * q * t + m)); return x; }, () => undefined, 60, 4200); };

export function genererRetourne(dir: string) {
  const S: Record<string, Float32Array> = {
    rue: rue(), jardin: jardin(), maison: maison(), nuit: nuit(), vide: vide(), train: train(), quai: quai(), lueur: lueur(),
    roulettes: roulettes(1.9, 290000, 0.21), "roulettes-2": roulettes(1.0, 290005, 0.18), portail: portail(), "valise-pose": valisePose(), "pas-1": pas(1), "pas-2": pas(2), "pas-3": pas(3), "parquet-1": parquet(1), "parquet-2": parquet(2), "petits-1": petits(1), "petits-2": petits(2), crayon: crayon(), panneau: panneau(), tourne: tourne(),
    detache: detache(), pose: pose(), grelot: grelot(0, 8), "grelot-2": grelot(-5, 6), coussin: coussin(290190, 128), "coussin-2": coussin(290195, 156), plumes: plumes(), drap: drap(), poele: poele(), crepe: crepe(), sonne: sonne(), decroche: decroche(),
    ressort: ressort(), "crayon-tombe": crayonTombe(), fausse: fausse(), chanson: chanson(false), "chanson-grise": chanson(true), "motif-court": motifCourt(), carillon: carillon(), freine: freine(), sifflet: sifflet(), bouton: boutonPose(),
    porte: porte(), livre: livre(), bond: bond(), calin: calin(), montee: montee(), onde: onde(), etages: etages(), confettis: confettis(), tissu: tissu(), inspire: inspire(), soupir: soupir(), coeur: coeur(), whoosh: whoosh(), boum: boum(), etoile: etoile(),
  };
  for (const [n, b] of Object.entries(S)) ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
}
