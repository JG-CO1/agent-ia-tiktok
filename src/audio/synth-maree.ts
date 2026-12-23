/**
 * Bruitages du conte « Règle n°25 » (maree) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   eau : vague, vague-2, clapot-1/2/3, goutte-1/2/3, ruisselle, bulles, blup, avale, ressac, eclabousse, seau, plouf, tremble (gelée d'eau), enfle, fend (la mer s'ouvre), rideau-eau, cascade ;
 *   porte et rue : sonnette, sonnette-2, porte, pas-1/2/3, flic-1/2 (pas mouillés), tape (panneau), mouette, mouette-2, valise, fauteuil, crabe ;
 *   objets : coquillage, caillou, sable, basket, galet, ticket, combine, verre, bouchon, lettre, lance, voile, boite, croque ;
 *   corps : tissu, etreinte, inspire, soupir, sursaut, coeur ; divers : whoosh, montee, boum, frisson, etoile, motif, motif-court.
 *   Boucles (8 s, sans raccord) : mer, rue, boulangerie, nuit, large, salon.
 * Générés par `npx tsx scripts/gen-sfx-maree.ts` dans video/public/sfx/maree/ (crête ≈ −3 dBFS).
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
const LAITON: Partiel[] = [[1, 1, 1], [2.0, 0.55, 0.8], [2.76, 0.6, 0.7], [5.4, 0.35, 0.4], [8.1, 0.16, 0.22]];
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
function papier(dur: number, g: number, n: number, vol = 1) {
  const b = buf(dur), r = rng(g);
  ajouter(b, bande(dur, g + 1, (t) => 3600 + 1500 * Math.sin(TAU * 4 * t), 0.7, (t) => cloc(t, dur) ** 1.4 * 0.3 * vol), 0);
  for (let k = 0; k < n; k++) { const f = 2600 + 4200 * r(), q = 0.003 + 0.004 * r(); ajouter(b, bande(0.025, g + 10 + k, () => f, 2, (t) => expo(t, q)), dur * (0.05 + 0.85 * r()), (0.3 + 0.7 * r()) * vol); }
  return b;
}

// ------------------------------------------------------------------ L'eau
/** Une bulle : sinus qui monte et s'éteint (résonance d'une bulle d'air). */
const bulle = (f: number, d = 0.06, montee = 0.7) => osc(d * 3.2, (t) => f * (1 + montee * Math.min(1.4, t / d)), (t) => att(t, 0.002) * expo(t, d * 0.75));
/** Un semis de bulles : `n` bulles entre les fréquences a et b, réparties par `loi`. */
function semis(dur: number, g: number, n: number, a: number, z: number, loi: (u: number) => number = (u) => u, vol = 0.4) {
  const b = buf(dur + 0.3), r = rng(g);
  for (let k = 0; k < n; k++) { const f = a * (z / a) ** r(), t0 = dur * loi(r()); ajouter(b, bulle(f, 0.02 + 26 / f, 0.35 + 0.8 * r()), t0, vol * (0.3 + 0.7 * r())); }
  return b;
}
/** La vague qui se dresse : grave qui enfle, écume qui s'ouvre, bulles qui suivent. */
function vague(g: number, d: number, force: number) {
  const b = buf(d + 0.3), p = 0.34 * d, e = (t: number) => (t < p ? (t / p) ** 1.7 : expo(t - p, 0.3 * d));
  ajouter(b, bande(d, g, (t) => 260 + 520 * e(t), 0.6, (t) => e(t) * 0.9), 0, 1.1 * force); ajouter(b, bande(d, g + 1, (t) => 1500 + 3600 * e(t), 0.5, (t) => e(t) ** 1.5 * 0.55 * (0.82 + 0.18 * Math.sin(TAU * 13 * t))), 0.05);
  ajouter(b, osc(d, (t) => 58 + 26 * e(t), (t) => e(t) * 0.55 * force), 0); ajouter(b, semis(d * 0.6, g + 2, 34, 380, 2100, (u) => u ** 1.3, 0.26), p);
  return fondu(salle(b, 0.16, 0.76, 0.3), 0.012, 0.35);
}
/** Un clapot : tape d'eau contre un seuil. */
function clapot(k: number) {
  const b = buf(0.55), f = [330, 270, 400][k - 1];
  ajouter(b, bande(0.32, 130000 + k, (t) => f * 2.4 * (1 + 0.8 * expo(t, 0.05)), 0.8, (t) => att(t, 0.006) * expo(t, 0.07) * 0.8), 0); ajouter(b, bulle(f, 0.09, 0.9), 0.02, 0.7); ajouter(b, semis(0.3, 130010 + k, 7, 600, 1700, (u) => u, 0.3), 0.06);
  return fondu(salle(b, 0.14, 0.74, 0.2), 0.002, 0.15);
}
/** Une goutte qui tombe : tic d'impact, bulle qui chante. */
function goutte(k: number) {
  const b = buf(0.36), f = [1080, 880, 1290][k - 1];
  ajouter(b, bande(0.03, 130020 + k, () => 5200, 1.4, (t) => expo(t, 0.004)), 0, 0.4); ajouter(b, osc(0.2, (t) => f * (1 + 0.9 * (t / 0.07) ** 1.4 * Math.min(1, 0.09 / Math.max(0.02, t))), (t) => att(t, 0.003) * expo(t, 0.03) * 0.9), 0.018);
  return fondu(salle(b, 0.34, 0.84, 0.45), 0.0008, 0.3);
}
const ruisselle = () => { const b = buf(1.5); ajouter(b, bande(1.5, 130030, (t) => 2500 - 700 * (t / 1.5), 0.6, (t) => att(t, 0.06) * expo(t, 0.55) * 0.4), 0); ajouter(b, semis(1.2, 130031, 46, 700, 2800, (u) => u ** 1.2, 0.3), 0); return fondu(salle(b, 0.14, 0.76, 0.2), 0.01, 0.35); };
const bulles = () => fondu(salle(semis(0.9, 130040, 20, 300, 1300, (u) => u ** 0.9, 0.6), 0.14, 0.76, 0.2), 0.002, 0.2);
/** Le poisson qui lâche deux bulles, gêné. */
const blup = () => { const b = buf(0.5); ajouter(b, bulle(410, 0.075, 0.9), 0, 0.9); ajouter(b, bulle(560, 0.06, 1.0), 0.15, 0.7); return fondu(salle(b, 0.12, 0.74, 0.15), 0.001, 0.12); };
/** Elle avale quelque chose : « gloup » descendant puis remontée. */
const avale = () => { const b = buf(0.75); ajouter(b, osc(0.34, (t) => 520 - 340 * Math.min(1, t / 0.13) + 420 * Math.max(0, (t - 0.15) / 0.19), (t) => cloc(t, 0.34) ** 0.7 * 0.9), 0); ajouter(b, bande(0.3, 130050, () => 900, 0.8, (t) => cloc(t, 0.3) * 0.35), 0); ajouter(b, semis(0.35, 130051, 9, 500, 1500, (u) => u, 0.4), 0.24); return fondu(salle(b, 0.14, 0.74, 0.2), 0.002, 0.15); };
/** Le retrait : souffle d'écume qui descend. */
const ressac = () => fondu(salle(bande(1.9, 130060, (t) => 3300 - 2200 * (t / 1.9), 0.5, (t) => att(t, 0.35) * expo(t, 0.75) * 0.7 * (0.85 + 0.15 * Math.sin(TAU * 7 * t))), 0.18, 0.8, 0.3), 0.02, 0.5);
const eclabousse = () => { const b = buf(0.85); ajouter(b, bande(0.6, 130070, (t) => 1100 + 2600 * expo(t, 0.12), 0.6, (t) => att(t, 0.003) * expo(t, 0.13)), 0, 1); ajouter(b, osc(0.2, (t) => 90 + 90 * expo(t, 0.02), (t) => expo(t, 0.05) * 0.5), 0); ajouter(b, semis(0.6, 130071, 24, 600, 2600, (u) => 0.15 + 0.85 * u, 0.32), 0); return fondu(salle(b, 0.18, 0.78, 0.25), 0.001, 0.2); };
const seau = () => { const b = buf(0.7); ajouter(b, cloche(370, 0.4, METAL, 0.06, { frappe: 0.5 }), 0, 0.5); ajouter(b, clapot(2), 0.03, 0.8); return fondu(b, 0.001, 0.15); };
const plouf = () => { const b = buf(1.1); ajouter(b, osc(0.4, (t) => 210 - 130 * Math.min(1, t / 0.12), (t) => att(t, 0.004) * expo(t, 0.09)), 0, 0.9); ajouter(b, bande(0.7, 130080, (t) => 900 + 1900 * expo(t, 0.1), 0.6, (t) => att(t, 0.01) * expo(t, 0.16) * 0.9), 0.03); ajouter(b, semis(0.8, 130081, 26, 380, 1700, (u) => 0.1 + 0.9 * u ** 1.4, 0.4), 0.05); return fondu(salle(b, 0.3, 0.84, 0.5), 0.001, 0.35); };
/** Elle se penche, elle frémit : gelée d'eau. */
const tremble = () => { const b = buf(0.8); ajouter(b, osc(0.7, (t) => 150 + 46 * Math.sin(TAU * 7.5 * t) * expo(t, 0.35), (t) => cloc(t, 0.7) ** 0.8 * 0.5 * (0.6 + 0.4 * Math.sin(TAU * 7.5 * t))), 0); ajouter(b, semis(0.55, 130090, 9, 350, 950, (u) => u, 0.35), 0.05); return fondu(b, 0.01, 0.15); };
/** Elle prend son souffle : l'eau de toute la rue se retire vers elle. */
function enfle() {
  const d = 0.95, b = buf(d);
  ajouter(b, bande(d, 130100, (t) => 380 + 2300 * (t / d) ** 2, 0.6, (t) => (t / d) ** 1.6 * 0.85), 0); ajouter(b, osc(d, (t) => 44 + 52 * (t / d) ** 2, (t) => (t / d) ** 1.8 * 0.6), 0); ajouter(b, semis(d * 0.9, 130101, 40, 500, 2600, (u) => u ** 0.5, 0.25), 0);
  return fondu(b, 0.03, 0.02);
}
/** LA MER S'OUVRE : choc sourd, deux murs d'eau qui grondent et s'écartent, écume qui retombe, une lueur au-dessus. */
function fend() {
  const d = 3.0, b = buf(d), e = (t: number) => att(t, 0.02) * expo(t, 0.85);
  ajouter(b, osc(1.6, (t) => 34 + 96 * expo(t, 0.06), (t) => att(t, 0.003) * expo(t, 0.42)), 0, 1); ajouter(b, bande(d, 130110, (t) => 210 + 380 * expo(t, 0.5), 0.6, (t) => e(t) * 1.0 * (0.85 + 0.15 * Math.sin(TAU * 5.5 * t))), 0, 1.2);
  ajouter(b, bande(d, 130111, (t) => 1400 + 3800 * expo(t, 0.6), 0.45, (t) => att(t, 0.05) * expo(t, 0.75) * 0.6), 0); ajouter(b, semis(1.9, 130112, 90, 420, 2900, (u) => 0.08 + 0.92 * u ** 1.3, 0.24), 0.1);
  [62, 69, 74, 78, 81].forEach((m, k) => ajouter(b, cloche(mf(m + 12), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.04, brillance: 7000 }), 0.5 + k * 0.09, 0.09));
  return fondu(salle(b, 0.32, 0.88, 0.9), 0.0008, 0.9);
}
/** Un pan d'eau qui coulisse, façon rideau de théâtre. */
const rideauEau = () => fondu(salle(bande(1.3, 130120, (t) => 700 + 1900 * cloc(t, 1.3), 0.6, (t) => cloc(t, 1.3) ** 1.2 * 0.7 * (0.8 + 0.2 * Math.sin(TAU * 21 * t))), 0.22, 0.82, 0.4), 0.02, 0.35);
/** Elle déborde de larmes : cascade joyeuse. */
const cascade = () => { const b = buf(2.0); ajouter(b, bande(2.0, 130130, (t) => 1500 + 900 * Math.sin(TAU * 1.2 * t) ** 2, 0.5, (t) => att(t, 0.2) * expo(t, 0.9) * 0.6), 0); ajouter(b, semis(1.7, 130131, 80, 600, 3000, (u) => u, 0.26), 0); return fondu(salle(b, 0.2, 0.8, 0.3), 0.02, 0.5); };

// ------------------------------------------------------------------ La porte, la rue
/** La cloche de la porte : laiton clair, battant, balancement. */
function sonnette(fort: boolean) {
  const b = buf(fort ? 1.9 : 1.4);
  for (const [t0, v] of fort ? [[0, 1], [0.27, 0.75], [0.56, 0.4]] : [[0, 0.9], [0.3, 0.45]]) ajouter(b, cloche(1174, 1.3, LAITON, 0.34, { frappe: 0.6, battement: 0.004, brillance: 9500 }), t0, 0.5 * v);
  return fondu(salle(b, 0.2, 0.8, 0.4), 0.0004, 0.6);
}
const porte = () => { const b = buf(1.0); ajouter(b, filtreBande(osc(0.6, (t) => 310 + 150 * (t / 0.6) + 22 * Math.sin(TAU * 13 * t), (t) => cloc(t, 0.6) * 0.45 * (0.5 + 0.5 * Math.sin(TAU * 24 * t) ** 2), dent), 1150, 1.4), 0, 1.2); ajouter(b, osc(0.2, (t) => 95 + 60 * expo(t, 0.012), (t) => expo(t, 0.045) * 0.8), 0.62); return fondu(salle(b, 0.14, 0.74, 0.2), 0.004, 0.15); };
const pas = (g: number) => fondu(salle(pasPierre(g), 0.1, 0.72, 0.12), 0.0005, 0.1);
const flic = (k: number) => { const b = buf(0.4); ajouter(b, pasPierre(k), 0, 0.7); ajouter(b, bande(0.22, 130200 + k, (t) => 1700 + 1400 * expo(t, 0.03), 0.7, (t) => att(t, 0.004) * expo(t, 0.045) * 0.8), 0.004); ajouter(b, bulle(500 + 90 * k, 0.05, 0.8), 0.06, 0.5); return fondu(salle(b, 0.12, 0.72, 0.15), 0.001, 0.12); };
/** Une phalange sur une planche. */
const tape = () => { const b = buf(0.4); for (const t0 of [0, 0.13]) { ajouter(b, osc(0.12, (t) => 340 + 120 * expo(t, 0.006), (t) => expo(t, 0.022) * 0.9), t0); ajouter(b, bruit(0.03, 130210, () => 3200, (t) => expo(t, 0.006)), t0, 0.5); } return fondu(salle(b, 0.1, 0.7, 0.12), 0.0006, 0.1); };
/** Une mouette (cri synthétique, trois ou deux appels). */
function mouette(n: number, f: number) {
  const b = buf(0.34 * n + 0.4);
  for (let k = 0; k < n; k++) { const d = 0.26, g = f * (1 - 0.05 * k); ajouter(b, filtreBande(osc(d, (t) => g * (1 + 0.42 * Math.sin(Math.PI * Math.min(1, t / (d * 0.62))) - 0.22 * (t / d)) * (1 + 0.012 * Math.sin(TAU * 46 * t)), (t) => cloc(t, d) ** 0.8 * 0.8, dent), g * 1.9, 1.1), k * 0.33, 0.9 - 0.18 * k); }
  return fondu(salle(b, 0.4, 0.88, 0.8), 0.004, 0.5);
}
function valise() {
  const d = 0.8, b = buf(d);
  ajouter(b, osc(0.2, (t) => 104 + 80 * expo(t, 0.014), (t) => expo(t, 0.05)), 0); ajouter(b, froisse(0.3, 130220, 900, 0.6), 0); for (const t0 of [0.05, 0.11]) ajouter(b, cloche(1450 + 900 * t0, 0.16, METAL, 0.02, { frappe: 0.7, brillance: 8000 }), t0, 0.3);
  return fondu(salle(b, 0.12, 0.72, 0.15), 0.001, 0.15);
}
/** Le vieux fauteuil : ressorts et tissu. */
const fauteuil = () => { const b = buf(0.8); ajouter(b, froisse(0.5, 130230, 620, 0.9), 0); for (const [t0, f] of [[0.04, 212], [0.17, 268], [0.29, 236]]) ajouter(b, osc(0.35, (t) => f * (1 + 0.1 * Math.sin(TAU * 15 * t) * expo(t, 0.1)), (t) => expo(t, 0.09) * 0.4), t0); return fondu(salle(b, 0.1, 0.7, 0.12), 0.004, 0.15); };
const crabe = () => { const b = buf(0.5); for (const t0 of [0, 0.09, 0.24, 0.32]) { ajouter(b, bruit(0.02, 130240 + Math.round(t0 * 100), () => 5200, (t) => expo(t, 0.004)), t0, 0.8); ajouter(b, osc(0.05, () => 1450, (t) => expo(t, 0.008) * 0.6), t0); } return fondu(salle(b, 0.1, 0.7, 0.1), 0.0005, 0.08); };

// ------------------------------------------------------------------ Les objets
/** La mer dans le coquillage : souffle rond, très proche. */
const coquillage = () => fondu(salle(filtreBande(bande(2.6, 130300, (t) => 620 + 190 * Math.sin(TAU * 0.42 * t), 1.6, (t) => cloc(t, 2.6) ** 1.1 * 0.9), 640, 0.9), 0.3, 0.86, 0.5), 0.05, 0.7);
const caillou = () => { const b = buf(0.4); for (const [t0, f, v] of [[0, 820, 1], [0.09, 940, 0.5], [0.15, 780, 0.3]]) { ajouter(b, osc(0.07, (t) => f + 300 * expo(t, 0.004), (t) => expo(t, 0.012) * 0.8 * v), t0); ajouter(b, bruit(0.03, 130310 + Math.round(t0 * 100), () => 3600, (t) => expo(t, 0.006)), t0, 0.5 * v); } return fondu(salle(b, 0.08, 0.68, 0.1), 0.0005, 0.08); };
/** Du sable qui coule d'une basket. */
const sable = () => { const d = 1.6, b = buf(d); ajouter(b, bande(d, 130320, (t) => 5200 - 900 * Math.sin(TAU * 0.8 * t), 0.7, (t) => att(t, 0.08) * Math.min(1, Math.max(0, (d - t) / 0.45)) * 0.5 * (0.75 + 0.25 * Math.sin(TAU * 19 * t))), 0); const r = rng(130321); for (let k = 0; k < 70; k++) ajouter(b, bande(0.02, 130330 + k, () => 4200 + 3000 * r(), 2, (t) => expo(t, 0.003)), d * 0.9 * r(), 0.2 + 0.3 * r()); return fondu(b, 0.02, 0.25); };
const basket = () => fondu(salle(osc(0.2, (t) => 1050 + 800 * (t / 0.2) ** 0.7 + 60 * Math.sin(TAU * 33 * t), (t) => cloc(t, 0.2) ** 1.2 * 0.4), 0.12, 0.72, 0.12), 0.004, 0.08);
const galet = () => { const b = buf(0.6); ajouter(b, osc(0.14, (t) => 210 + 180 * expo(t, 0.008), (t) => expo(t, 0.03)), 0); ajouter(b, osc(0.09, () => 690, (t) => expo(t, 0.014) * 0.6), 0.002); ajouter(b, bruit(0.04, 130400, () => 3000, (t) => expo(t, 0.007)), 0, 0.6); return fondu(salle(b, 0.14, 0.74, 0.18), 0.0005, 0.12); };
/** Le distributeur de tickets : petit cran, papier arraché. */
const ticket = () => { const b = buf(0.5); for (let k = 0; k < 5; k++) ajouter(b, cloche(1700, 0.05, METAL, 0.007, { frappe: 0.8 }), k * 0.045, 0.3); ajouter(b, papier(0.2, 130410, 8, 1), 0.24); return fondu(b, 0.001, 0.08); };
const combine = () => { const b = buf(0.45); for (const [t0, v] of [[0, 1], [0.07, 0.6]]) { ajouter(b, osc(0.1, (t) => 240 + 160 * expo(t, 0.008), (t) => expo(t, 0.022) * v), t0); ajouter(b, cloche(980, 0.2, METAL, 0.03, { frappe: 0.6 }), t0, 0.22 * v); } return fondu(salle(b, 0.1, 0.7, 0.12), 0.0006, 0.1); };
const verre = () => { const b = buf(0.8); ajouter(b, cloche(mf(93), 0.7, VERRE, 0.16, { frappe: 0.3, brillance: 11000 }), 0, 0.5); ajouter(b, cloche(mf(90), 0.5, VERRE, 0.1, { frappe: 0.3 }), 0.09, 0.28); ajouter(b, bulle(420, 0.06, 0.6), 0.03, 0.4); return fondu(salle(b, 0.18, 0.76, 0.25), 0.0008, 0.25); };
const bouchon = () => { const b = buf(0.3); ajouter(b, osc(0.09, (t) => 380 + 900 * (t / 0.05), (t) => att(t, 0.002) * expo(t, 0.018)), 0); ajouter(b, bruit(0.05, 130420, () => 4500, (t) => expo(t, 0.009)), 0, 0.5); return fondu(salle(b, 0.14, 0.74, 0.16), 0.0006, 0.1); };
const lettre = () => fondu(salle(papier(0.6, 130430, 16), 0.08, 0.66, 0.1), 0.003, 0.1);
const lance = () => fondu(bande(0.5, 130440, (t) => 500 + 1500 * cloc(t, 0.5), 1.2, (t) => cloc(t, 0.5) ** 1.6 * 0.7), 0.004, 0.08);
const voile = () => fondu(salle(froisse(0.7, 130450, 860, 0.9), 0.12, 0.72, 0.12), 0.01, 0.15);
const boite = () => { const b = buf(0.5); ajouter(b, papier(0.3, 130460, 7, 0.8), 0.05); ajouter(b, osc(0.1, (t) => 180 + 90 * expo(t, 0.01), (t) => expo(t, 0.02) * 0.6), 0.02); return fondu(b, 0.002, 0.08); };
/** Le poisson croque le gâteau : trois « miam » de bulles et de croûte. */
const croque = () => { const b = buf(0.95), r = rng(130470); for (let k = 0; k < 4; k++) { const t0 = 0.02 + k * 0.2; ajouter(b, bulle(330 + 50 * (k % 2), 0.06, 0.9), t0, 0.8); for (let j = 0; j < 5; j++) ajouter(b, bande(0.035, 130480 + k * 9 + j, () => 1100 + 1800 * r(), 1.2, (t) => expo(t, 0.006)), t0 + 0.05 * r(), 0.45); } return fondu(salle(b, 0.12, 0.72, 0.15), 0.001, 0.15); };

// ------------------------------------------------------------------ Les corps
const tissu = () => fondu(froisse(0.45, 130500, 1500, 0.7), 0.004, 0.08);
function etreinte() { const b = buf(0.9); ajouter(b, osc(0.2, (t) => 74 + 50 * expo(t, 0.015), (t) => att(t, 0.002) * expo(t, 0.05) * 0.9), 0.02); ajouter(b, froisse(0.6, 130510, 900, 0.75), 0); ajouter(b, bande(0.4, 130511, (t) => 1300 + 900 * expo(t, 0.08), 0.7, (t) => cloc(t, 0.4) * 0.45), 0.05); ajouter(b, froisse(0.5, 130512, 1500, 0.4), 0.3); return fondu(b, 0.003, 0.12); }
const sursaut = () => fondu(salle(bande(0.36, 130520, (t) => 900 + 2600 * (t / 0.36), 1.5, (t) => (t / 0.36) ** 0.7 * Math.max(0, Math.min(1, (0.36 - t) / 0.04)) * 0.6), 0.1, 0.7, 0.1), 0.01, 0.05);
const soupir = () => fondu(salle(bande(0.9, 130530, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
const inspire = () => fondu(bande(0.6, 130540, (t) => 800 + 900 * (t / 0.6), 1.2, (t) => cloc(t, 0.6) ** 1.6 * 0.5), 0.02, 0.12);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }

// ------------------------------------------------------------------ Divers
const whoosh = () => fondu(bande(0.55, 130600, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
const montee = () => { const d = 1.1, b = buf(d); ajouter(b, riser(d), 0, 0.5); ajouter(b, osc(d, (t) => 52 + 46 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.55), 0); return fondu(b, 0.02, 0.012); };
const boum = () => { const b = buf(1.4); ajouter(b, osc(0.9, (t) => 38 + 100 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.26)), 0, 1); ajouter(b, bruit(0.3, 130610, (t) => 2600 * expo(t, 0.1) + 300, (t) => expo(t, 0.06)), 0, 0.6); return fondu(salle(b, 0.26, 0.84, 0.5), 0.0008, 0.5); };
function frisson() { const b = buf(1.8); ajouter(b, nappe([mf(74), mf(81)], 1.0, { att: 0.35, rel: 0.7, coupe: 2800, vol: 0.4, vib: 0.2, graine: 130620 }), 0); ajouter(b, osc(1.6, (t) => 58 - 5 * t, (t) => cloc(t, 1.6) * 0.5), 0); return fondu(salle(b, 0.3, 0.84, 0.5), 0.02, 0.5); }
function etoile() { const b = buf(0.9); [86, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); }
/** Le motif de la mer : boîte à musique mouillée, deux vagues de notes (ORIGINAL). */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 69, 0.9], [0.2, 74, 0.8], [0.42, 78, 1], [0.86, 76, 0.7], [1.08, 71, 0.8], [1.34, 74, 1], [1.34, 66, 0.6]], b = buf(court ? 1.5 : 3.0);
  for (const [t0, m, v] of court ? N.slice(0, 4) : N) { ajouter(b, cloche(mf(m), 1.4, BOITE, 0.38, { frappe: 0.3, battement: 0.004, brillance: 6200 }), t0, 0.32 * v); ajouter(b, bulle(mf(m) * 1.5, 0.05, 0.4), t0 + 0.02, 0.12 * v); }
  if (!court) ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66)], 2.6, { att: 0.5, rel: 1.3, vol: 0.18, graine: 130640 }), 0.1);
  return fondu(salle(b, 0.32, 0.85, 0.7), 0.002, 0.8);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** La mer toute proche : deux vagues par boucle, retrait, clapotis. */
function mer() {
  const out = new Float32Array(8 * SR), v = vent(8, 131000, 420);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.25;
  for (const [t0, g, a] of [[0.2, 131001, 1], [4.1, 131011, 0.85]]) { dansBoucle(out, bande(3.6, g, (t) => 500 + 1500 * cloc(t, 3.6), 0.5, (t) => cloc(t, 3.6) ** 1.6 * 0.75), t0, a); dansBoucle(out, bande(2.4, g + 1, (t) => 3400 - 1500 * (t / 2.4), 0.6, (t) => att(t, 0.4) * expo(t, 0.8) * 0.3), t0 + 1.7, a); }
  dansBoucle(out, semis(7.4, 131020, 60, 420, 1500, (u) => u, 0.16), 0.2);
  return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 5200));
}
/** La petite rue au soleil : air, pas lointains, une mouette très loin. */
function rue() {
  const out = new Float32Array(8 * SR), v = vent(8, 131100, 520), m = murmure(8, 131101, 5), r = rng(131102);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.5 + m[i] * 0.16;
  for (let k = 0; k < 9; k++) dansBoucle(out, pasPierre(1 + (k % 3)), 0.8 + k * 0.52 + 0.04 * r(), 0.05);
  dansBoucle(out, passeBas(mouette(2, 900), () => 1800), 5.6, 0.05);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 3200));
}
/** La boulangerie : clients sans mots, un four qui ronronne, une petite clochette. */
function boulangerie() {
  const out = new Float32Array(8 * SR), m = murmure(8, 131200, 9), v = vent(8, 131201, 240);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = m[i] * 0.6 + v[i] * 0.3 + 0.05 * Math.sin(TAU * 110 * t); }
  dansBoucle(out, cloche(1560, 0.8, LAITON, 0.18, { frappe: 0.4, brillance: 6000 }), 3.3, 0.05);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 2800));
}
/** La chambre le soir : presque rien, un réveil, l'air de la nuit. */
function nuit() {
  const out = new Float32Array(8 * SR), v = vent(8, 131300, 260);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4;
  for (let k = 0; k < 16; k++) dansBoucle(out, bande(0.03, 131310 + (k % 2), () => (k % 2 ? 2100 : 2600), 2.4, (t) => expo(t, 0.004)), k * 0.5, 0.12);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 4200));
}
/** Entre les deux murs d'eau : grondement doux, lueur, bulles qui montent. */
function large() {
  const out = new Float32Array(8 * SR), v = vent(8, 131400, 190), w = vent(8, 131401, 760);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.95 + w[i] * 0.3 + 0.05 * Math.sin(TAU * 55 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)); }
  dansBoucle(out, semis(7.6, 131410, 110, 300, 1500, (u) => u, 0.14), 0);
  return periodique(out, (y) => passeBas(passeHaut(y, 45), () => 4200));
}
/** Le salon inondé : petits clapotis contre les meubles. */
function salon() {
  const out = new Float32Array(8 * SR), v = vent(8, 131500, 330), r = rng(131501);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.22;
  for (let k = 0; k < 13; k++) dansBoucle(out, clapot(1 + (k % 3)), k * 0.6 + 0.2 * r(), 0.16 + 0.14 * r());
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 3000));
}

export function genererMaree(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("mer", mer()); w("rue", rue()); w("boulangerie", boulangerie()); w("nuit", nuit()); w("large", large()); w("salon", salon());
  w("vague", vague(130001, 1.5, 1)); w("vague-2", vague(130005, 1.0, 0.7)); w("clapot-1", clapot(1)); w("clapot-2", clapot(2)); w("clapot-3", clapot(3)); w("goutte-1", goutte(1)); w("goutte-2", goutte(2)); w("goutte-3", goutte(3));
  w("ruisselle", ruisselle()); w("bulles", bulles()); w("blup", blup()); w("avale", avale()); w("ressac", ressac()); w("eclabousse", eclabousse()); w("seau", seau()); w("plouf", plouf()); w("tremble", tremble()); w("enfle", enfle()); w("fend", fend()); w("rideau-eau", rideauEau()); w("cascade", cascade());
  w("sonnette", sonnette(true)); w("sonnette-2", sonnette(false)); w("porte", porte()); w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("flic-1", flic(1)); w("flic-2", flic(2)); w("tape", tape()); w("mouette", mouette(3, 1050)); w("mouette-2", mouette(2, 1240)); w("valise", valise()); w("fauteuil", fauteuil()); w("crabe", crabe());
  w("coquillage", coquillage()); w("caillou", caillou()); w("sable", sable()); w("basket", basket()); w("galet", galet()); w("ticket", ticket()); w("combine", combine()); w("verre", verre()); w("bouchon", bouchon()); w("lettre", lettre()); w("lance", lance()); w("voile", voile()); w("boite", boite()); w("croque", croque());
  w("tissu", tissu()); w("etreinte", etreinte()); w("sursaut", sursaut()); w("soupir", soupir()); w("inspire", inspire()); w("coeur", coeur());
  w("whoosh", whoosh()); w("montee", montee()); w("boum", boum()); w("frisson", frisson()); w("etoile", etoile()); w("motif", motif()); w("motif-court", motif(true));
}
