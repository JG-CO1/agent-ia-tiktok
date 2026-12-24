/**
 * Bruitages du conte « La radio » (radio) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   radio : gresille (parasite coupé net), deroule, deroule-court (la bande qui sort), allume (relais + lampe), aiguille (recherche de station), eteint, points-1/2/3 ;
 *   papier : papier, etiquette, page, frou (une bande passe), nuee (des centaines de bandes), eclot (la boîte s'ouvre), descend ;
 *   téléphone : touche-1/2/3, efface, tombe ; maison : drap, oreiller, pas-1/2/3, parquet-1/2, porte, tasse, souffle ;
 *   vélo, station : chaine, roule (l'échelle), grince, bois, boite, montee, declic (à l'antenne), micro, larsen, onde ;
 *   voiture : passe, frein, portiere ; corps et divers : tissu, soupir, inspire, coeur, whoosh, boum, etoile, motif, motif-court.
 *   Boucles (8 s, sans raccord) : cuisine, nuit, salle, neige, moteur, aube, lueur.
 * Générés par `npx tsx scripts/gen-sfx-radio.ts` dans video/public/sfx/radio/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const FAIENCE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const DOUX: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
/** Grains de papier : craquements très courts et clairs. */
function papier(dur: number, g: number, n: number, vol = 1) { const b = buf(dur), r = rng(g); ajouter(b, bande(dur, g + 1, (t) => 3600 + 1500 * Math.sin(TAU * 4 * t), 0.7, (t) => cloc(t, dur) ** 1.4 * 0.3 * vol), 0); for (let k = 0; k < n; k++) { const f = 2600 + 4200 * r(), q = 0.003 + 0.004 * r(); ajouter(b, bande(0.025, g + 10 + k, () => f, 2, (t) => expo(t, q)), dur * (0.05 + 0.85 * r()), (0.3 + 0.7 * r()) * vol); } return b; }
/** Parasites de radio : souffle haché, claquements. */
function parasite(d: number, g: number, env: (t: number) => number) { const b = buf(d), r = rng(g), pas = 0.011, n = Math.ceil(d / pas), H = Array.from({ length: n + 1 }, () => 0.25 + 0.75 * r() ** 2); const s = bande(d, g + 1, (t) => 2300 + 900 * Math.sin(TAU * 7 * t), 0.5, () => 1); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = s[i] * H[Math.floor(t / pas)] * env(t); } for (let k = 0; k < d * 34; k++) { const x = d * r(); ajouter(b, bruit(0.008, g + 20 + k, () => 6500, (t) => expo(t, 0.0012)), Math.min(x, d - 0.01), 0.7 * env(x)); } return b; }

// ------------------------------------------------------------------ La radio
/** Image 0 : claquement, grésillement fort, coupé net. */
const gresille = () => { const d = 0.3, b = buf(d + 0.05); ajouter(b, bruit(0.02, 380000, () => 9000, (t) => expo(t, 0.003)), 0, 1.2); ajouter(b, parasite(d, 380001, (t) => att(t, 0.0008) * (0.75 + 0.25 * expo(t, 0.05))), 0, 1); ajouter(b, osc(d, (t) => 1500 + 900 * expo(t, 0.06), () => 0.12), 0); const k = Math.round(d * SR); for (let i = 0; i < b.length; i++) if (i >= k) b[i] = 0; return fondu(b, 0.0002, 0.001); };
/** Une bande de papier sort d'un coup : crantage rapide qui ralentit, souffle, claque du bout. */
function deroule(d: number, g: number) { const b = buf(d + 0.2), r = rng(g); let t0 = 0.004, p = 0.008; while (t0 < d) { ajouter(b, bande(0.02, g + Math.round(t0 * 1000), () => 2300 + 2600 * r(), 1.5, (t) => expo(t, 0.0032)), t0, 0.5 + 0.4 * r()); t0 += p; p *= 1.045; } ajouter(b, bande(d, g + 5000, (t) => 1500 + 2900 * expo(t, d * 0.4), 0.6, (t) => att(t, 0.004) * expo(t, d * 0.45) * 0.75), 0); ajouter(b, papier(0.16, g + 6000, 6, 0.8), d * 0.72); return fondu(salle(b, 0.09, 0.7, 0.15), 0.0006, 0.12); }
/** Elle s'allume : relais, ronflement de lampe qui monte, petit souffle chaud. */
const allume = () => { const d = 1.5, b = buf(d); for (const [t0, v] of [[0, 1], [0.045, 0.6]]) { ajouter(b, osc(0.06, (t) => 330 + 500 * expo(t, 0.004), (t) => expo(t, 0.009)), t0, v); ajouter(b, bruit(0.02, 380100, () => 5200, (t) => expo(t, 0.003)), t0, 0.7 * v); } ajouter(b, osc(d, () => 100, (t) => att(t, 0.4) * Math.min(1, (d - t) / 0.4) * 0.3, dent), 0.03); ajouter(b, osc(d, () => 200, (t) => att(t, 0.5) * Math.min(1, (d - t) / 0.4) * 0.14), 0.03); ajouter(b, parasite(0.9, 380110, (t) => cloc(t, 0.9) * 0.4), 0.1); ajouter(b, osc(0.8, (t) => 300 + 700 * (t / 0.8), (t) => cloc(t, 0.8) * 0.1), 0.08); return fondu(salle(b, 0.12, 0.74, 0.2), 0.0005, 0.25); };
/** L'aiguille cherche : sifflements qui glissent dans les parasites, puis elle trouve. */
const aiguille = () => { const d = 1.3, b = buf(d); ajouter(b, parasite(d, 380200, (t) => (t < 1.0 ? 0.5 : 0.5 * expo(t - 1.0, 0.05)) * att(t, 0.02)), 0); ajouter(b, osc(1.0, (t) => 420 + 2100 * Math.abs(Math.sin(TAU * 0.8 * t + 0.4)) ** 1.5, (t) => cloc(t, 1.0) ** 0.5 * 0.24), 0.02); ajouter(b, osc(0.7, (t) => 1500 - 1150 * (t / 0.7), (t) => cloc(t, 0.7) * 0.16), 0.3); ajouter(b, cloche(mf(81), 0.5, DOUX, 0.12, { frappe: 0.15 }), 1.0, 0.4); return fondu(salle(b, 0.1, 0.74, 0.25), 0.004, 0.2); };
const point = (k: number) => { const b = buf(0.6); ajouter(b, cloche(mf([74, 78, 81][k]), 0.6, DOUX, 0.17, { frappe: 0.16, brillance: 6000 }), 0, 0.5); ajouter(b, osc(0.09, () => mf([74, 78, 81][k]) / 2, (t) => cloc(t, 0.09) * 0.4), 0); return fondu(salle(b, 0.26, 0.82, 0.4), 0.0012, 0.3); };

// ------------------------------------------------------------------ Le papier
const feuille = () => fondu(salle(papier(0.42, 380300, 11), 0.07, 0.66, 0.1), 0.003, 0.08);
const etiquette = () => fondu(salle(papier(0.24, 380320, 6), 0.06, 0.66, 0.08), 0.002, 0.06);
const page = () => { const b = buf(0.5); ajouter(b, bande(0.42, 380340, (t) => 1700 + 2900 * (t / 0.42), 0.7, (t) => cloc(t, 0.42) ** 1.6 * 0.6), 0); ajouter(b, papier(0.12, 380341, 3, 0.7), 0.3); return fondu(b, 0.006, 0.08); };
/** Une bande passe tout près : battements d'aile de papier. */
const frou = (g: number, f: number) => { const d = 0.8, b = buf(d); ajouter(b, bande(d, g, (t) => f * (0.7 + 0.9 * cloc(t, d)), 0.8, (t) => cloc(t, d) ** 1.6 * 0.8 * (0.45 + 0.55 * Math.sin(TAU * (19 - 7 * t) * t) ** 2)), 0); ajouter(b, papier(0.5, g + 40, 7, 0.35), 0.15); return fondu(salle(b, 0.12, 0.76, 0.2), 0.01, 0.12); };
/** Des centaines de bandes, comme un vol d'oiseaux. */
function nuee() { const d = 3.4, b = buf(d), r = rng(380400); for (let k = 0; k < 46; k++) { const l = 0.35 + 0.35 * r(), f = 1100 + 2300 * r(), v = 13 + 11 * r(), t0 = (d - l) * r(); ajouter(b, bande(l, 380410 + k, (t) => f * (0.8 + 0.5 * cloc(t, l)), 0.9, (t) => cloc(t, l) ** 1.5 * (0.3 + 0.7 * Math.sin(TAU * v * t) ** 2)), t0, 0.14 + 0.2 * r()); } ajouter(b, bande(d, 380480, (t) => 700 + 900 * cloc(t, d), 0.5, (t) => cloc(t, d) ** 0.6 * 0.3), 0); return fondu(salle(b, 0.26, 0.86, 0.7), 0.15, 0.9); }
/** La boîte s'ouvre : 312 bandes jaillissent, la lumière avec. */
function eclot() {
  const d = 3.2, b = buf(d), r = rng(380500);
  ajouter(b, osc(1.3, (t) => 44 + 66 * expo(t, 0.07), (t) => att(t, 0.004) * expo(t, 0.34)), 0, 0.85); ajouter(b, bande(2.4, 380510, (t) => 700 + 4200 * (1 - expo(t, 0.3)), 0.5, (t) => att(t, 0.03) * expo(t, 0.62) * 0.5), 0);
  for (let k = 0; k < 60; k++) { const u = k / 60, l = 0.16 + 0.12 * r(), f = 1900 + 2600 * r(); ajouter(b, bande(l, 380520 + k, () => f, 1, (t) => cloc(t, l) * (0.3 + 0.7 * Math.sin(TAU * 27 * t) ** 2)), 1.7 * u ** 1.3, 0.3 * (1 - 0.5 * u)); }
  ajouter(b, nappe([mf(62), mf(69), mf(74), mf(78), mf(81)], 2.8, { att: 0.14, rel: 1.7, coupe: 5000, vol: 0.44, graine: 380590 }), 0.02); [74, 78, 81, 83, 86, 90, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.05, brillance: 8000 }), 0.06 + k * 0.085, 0.15));
  return fondu(salle(b, 0.34, 0.88, 0.9), 0.0015, 0.9);
}
/** Un message descend de la verrière : trois notes qui tombent, une feuille qui se pose. */
const descend = () => { const b = buf(1.1); [86, 81, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 0.7, DOUX, 0.16, { frappe: 0.08 }), 0.1 + k * 0.16, 0.24)); ajouter(b, bande(0.9, 380600, (t) => 2600 - 1300 * (t / 0.9), 0.8, (t) => cloc(t, 0.9) ** 1.3 * 0.4 * (0.5 + 0.5 * Math.sin(TAU * 11 * t) ** 2)), 0); return fondu(salle(b, 0.3, 0.84, 0.5), 0.01, 0.4); };

// ------------------------------------------------------------------ Le téléphone, la maison
const touche = (k: number) => { const b = buf(0.12); ajouter(b, osc(0.05, (t) => [920, 1040, 840][k] + 700 * expo(t, 0.003), (t) => expo(t, 0.007)), 0); ajouter(b, bruit(0.02, 380700 + k, () => 5200, (t) => expo(t, 0.0025)), 0, 0.7); return fondu(b, 0.0004, 0.03); };
/** La touche effacer, plus sourde, qui avale. */
const efface = () => { const b = buf(0.14); ajouter(b, osc(0.08, (t) => 560 - 1900 * t, (t) => expo(t, 0.018)), 0); ajouter(b, bruit(0.02, 380710, () => 2600, (t) => expo(t, 0.004)), 0, 0.6); return fondu(b, 0.0004, 0.04); };
/** Trois petits points qui s'éteignent. */
const eteint = () => { const b = buf(0.55); ajouter(b, osc(0.45, (t) => 520 * (1 - 0.5 * (t / 0.45)), (t) => cloc(t, 0.45) ** 0.5 * 0.4 * expo(t, 0.2)), 0); return fondu(salle(b, 0.24, 0.82, 0.3), 0.004, 0.2); };
/** Le téléphone sur le nez. */
const tombe = () => { const b = buf(0.5); ajouter(b, osc(0.12, (t) => 310 + 220 * expo(t, 0.006), (t) => expo(t, 0.02)), 0); ajouter(b, bruit(0.03, 380720, () => 3600, (t) => expo(t, 0.004)), 0, 0.7); ajouter(b, osc(0.09, () => 420, (t) => expo(t, 0.014) * 0.5), 0.09); return fondu(salle(b, 0.1, 0.72, 0.15), 0.0005, 0.12); };
const froisse = (d: number, g: number, f: number, v: number) => bande(d, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, d) ** 1.5 * v * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
const drap = () => fondu(froisse(0.6, 380730, 1200, 0.8), 0.006, 0.1);
const oreiller = () => { const b = buf(0.6); ajouter(b, osc(0.25, (t) => 78 + 60 * expo(t, 0.02), (t) => att(t, 0.004) * expo(t, 0.07)), 0); ajouter(b, bande(0.45, 380740, (t) => 900 - 900 * t, 0.6, (t) => att(t, 0.01) * expo(t, 0.12) * 0.8), 0); return fondu(b, 0.002, 0.12); };
const pas = (k: number) => fondu(salle(pasPierre(k + 4), 0.1, 0.72, 0.12), 0.0005, 0.1);
/** Pantoufles sur le bois : très doux. */
const parquet = (k: number) => { const b = buf(0.3); ajouter(b, osc(0.13, (t) => (k === 1 ? 112 : 128) + 45 * expo(t, 0.01), (t) => expo(t, 0.032)), 0); ajouter(b, bande(0.1, 380750 + k, () => 700, 0.8, (t) => cloc(t, 0.1) * 0.5), 0); return fondu(salle(b, 0.09, 0.7, 0.1), 0.001, 0.08); };
const porte = () => { const d = 1.4, b = buf(d); ajouter(b, osc(0.12, (t) => 230 + 200 * expo(t, 0.008), (t) => expo(t, 0.018) * 0.8), 0); ajouter(b, filtreBande(osc(1.2, (t) => 230 + 170 * (t / 1.2) ** 1.5 + 18 * Math.sin(TAU * 11 * t), (t) => cloc(t, 1.2) * 0.5 * (0.45 + 0.55 * Math.sin(TAU * 17 * t) ** 2), dent), 980, 1.5), 0.08, 1.3); return fondu(salle(b, 0.2, 0.8, 0.3), 0.001, 0.3); };
const tasse = () => { const b = buf(0.5); for (const [t0, f, v] of [[0, 1720, 1], [0.08, 2050, 0.5]]) ajouter(b, cloche(f, 0.35, FAIENCE, 0.06, { frappe: 0.5, brillance: 9500 }), t0, 0.4 * v); return fondu(salle(b, 0.12, 0.74, 0.18), 0.0006, 0.15); };
/** Il souffle la bougie : l'air, la flamme qui tremble, puis plus rien. */
const souffle = () => { const d = 0.95, b = buf(d); ajouter(b, bande(d, 380760, (t) => 900 + 700 * cloc(t, 0.7), 0.7, (t) => cloc(t, 0.72) ** 1.2 * 0.9), 0); ajouter(b, bande(0.2, 380761, () => 340, 1.2, (t) => cloc(t, 0.2) * 0.7 * Math.sin(TAU * 23 * t) ** 2), 0.4); return fondu(b, 0.02, 0.2); };

// ------------------------------------------------------------------ Le vélo, la station
/** Chaîne et pédales dans la côte. */
function chaine() { const d = 1.6, b = buf(d), r = rng(380800); for (let k = 0; k < 34; k++) ajouter(b, cloche(2300 + 900 * r(), 0.06, METAL, 0.008, { frappe: 0.6, brillance: 9000 }), 0.02 + k * 0.046 + 0.008 * r(), 0.14 + 0.1 * Math.sin(k * 0.9) ** 2); ajouter(b, bande(d, 380840, () => 520, 0.7, (t) => cloc(t, d) ** 0.4 * 0.2), 0); ajouter(b, filtreBande(osc(d, (t) => 600 + 240 * Math.sin(TAU * 1.3 * t), (t) => Math.max(0, Math.sin(TAU * 1.3 * t)) ** 3 * 0.35, dent), 1300, 1.4), 0); return fondu(salle(b, 0.05, 0.68, 0.1), 0.02, 0.2); }
/** L'échelle qui roule sur son rail. */
const roule = () => { const d = 1.9, b = buf(d); ajouter(b, bande(d, 380850, (t) => 260 + 180 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 0.5 * 0.7 * (0.7 + 0.3 * Math.sin(TAU * 14 * t))), 0); ajouter(b, filtreBande(osc(d, (t) => 70 + 40 * cloc(t, d), (t) => cloc(t, d) ** 0.6 * 0.4, dent), 420, 1.0), 0); for (let k = 0; k < 6; k++) ajouter(b, osc(0.06, () => 190, (t) => expo(t, 0.012) * 0.6), 0.2 + k * 0.24); ajouter(b, osc(0.14, (t) => 130 + 90 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.9), d - 0.24); return fondu(salle(b, 0.24, 0.84, 0.4), 0.05, 0.25); };
const grince = () => { const d = 0.9, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 88 + 40 * Math.sin(TAU * 1.2 * t) + 9 * Math.sin(TAU * 13 * t), (t) => cloc(t, d) * 0.7 * (0.4 + 0.6 * Math.sin(TAU * 13 * t) ** 2), dent), 560, 1.3), 0, 1.3); return fondu(salle(b, 0.2, 0.8, 0.25), 0.01, 0.15); };
const bois = () => { const b = buf(0.4); ajouter(b, osc(0.16, (t) => 176 + 120 * expo(t, 0.008), (t) => expo(t, 0.03)), 0); ajouter(b, bande(0.07, 380860, () => 1300, 0.9, (t) => expo(t, 0.012)), 0, 0.6); return fondu(salle(b, 0.18, 0.8, 0.25), 0.0006, 0.12); };
/** La boîte posée sur le tapis : lourde et creuse, les papiers sursautent. */
const boite = () => { const b = buf(0.9); ajouter(b, osc(0.45, (t) => 98 + 80 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.09)), 0); ajouter(b, osc(0.25, (t) => 236 + 60 * expo(t, 0.01), (t) => expo(t, 0.04) * 0.5), 0); ajouter(b, bande(0.16, 380870, (t) => 1300 + 1500 * expo(t, 0.012), 0.6, (t) => expo(t, 0.024)), 0, 0.8); ajouter(b, papier(0.4, 380871, 12, 0.6), 0.05); return fondu(salle(b, 0.18, 0.8, 0.3), 0.0005, 0.25); };
const montee = () => { const d = 1.3, b = buf(d); ajouter(b, riser(d), 0, 0.42); ajouter(b, osc(d, (t) => 48 + 48 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.5), 0); ajouter(b, papier(d, 380880, 26, 0.5), 0, 0.7); return fondu(b, 0.02, 0.012); };
/** « À l'antenne » : gros interrupteur, puis le voyant qui bourdonne à peine. */
const declic = () => { const b = buf(0.8); ajouter(b, osc(0.08, (t) => 210 + 420 * expo(t, 0.005), (t) => expo(t, 0.014)), 0); ajouter(b, bruit(0.03, 380890, () => 4300, (t) => expo(t, 0.004)), 0, 0.8); ajouter(b, osc(0.7, () => 120, (t) => att(t, 0.02) * expo(t, 0.22) * 0.25, dent), 0.02); return fondu(salle(b, 0.2, 0.82, 0.3), 0.0004, 0.3); };
const prendMicro = () => { const b = buf(0.6); ajouter(b, osc(0.2, (t) => 82 + 60 * expo(t, 0.01), (t) => expo(t, 0.05)), 0); ajouter(b, froisse(0.35, 380900, 700, 0.8), 0.06); ajouter(b, osc(0.12, () => 140, (t) => expo(t, 0.03) * 0.5), 0.18); return fondu(salle(b, 0.24, 0.84, 0.35), 0.0006, 0.2); };
const larsen = () => { const d = 0.6, b = buf(d); ajouter(b, osc(d, (t) => 1240 + 60 * (t / d), (t) => cloc(t, d) ** 2 * 0.3), 0); return fondu(salle(b, 0.3, 0.84, 0.35), 0.02, 0.25); };
/** Sa voix part en onde : anneau grave, accord qui s'ouvre et s'éloigne. */
function onde() { const d = 3.0, b = buf(d); ajouter(b, osc(1.6, (t) => 58 + 60 * expo(t, 0.12), (t) => att(t, 0.02) * expo(t, 0.5) * 0.9), 0); ajouter(b, bande(2.6, 380910, (t) => 400 + 2600 * cloc(t, 2.6), 0.6, (t) => cloc(t, 2.6) ** 1.6 * 0.6), 0); for (let k = 0; k < 4; k++) ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 1.5, { att: 0.12, rel: 1.1, coupe: 2800, vol: 0.34 * 0.7 ** k, graine: 380920 + k }), 0.05 + 0.3 * k); return fondu(salle(b, 0.36, 0.9, 1.0), 0.004, 1.0); }

// ------------------------------------------------------------------ La voiture
const passe = () => { const d = 1.8, b = buf(d); ajouter(b, bande(d, 380950, (t) => 300 + 700 * cloc(t, d), 0.6, (t) => cloc(t, d) ** 1.6 * 0.8), 0); ajouter(b, filtreBande(osc(d, (t) => 92 - 14 * (t / d), (t) => cloc(t, d) ** 1.4 * 0.7, dent), 300, 0.8), 0); return fondu(b, 0.05, 0.3); };
/** Freinage doux, la caisse qui plonge. */
const frein = () => { const d = 0.8, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 720 - 260 * (t / d) + 20 * Math.sin(TAU * 31 * t), (t) => cloc(t, d) ** 0.7 * 0.4, dent), 1200, 1.4), 0); ajouter(b, bande(d, 380960, () => 900, 0.7, (t) => cloc(t, d) * 0.6), 0); ajouter(b, osc(0.2, (t) => 70 + 40 * expo(t, 0.02), (t) => expo(t, 0.05) * 0.8), d - 0.26); return fondu(salle(b, 0.1, 0.74, 0.2), 0.02, 0.15); };
/** Les pneus dans le demi-tour, le moteur qui reprend. */
const tourne = () => { const d = 1.5, b = buf(d); ajouter(b, bande(d, 380970, (t) => 1100 + 500 * cloc(t, d), 1.0, (t) => cloc(t, d * 0.8) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 23 * t))), 0); ajouter(b, filtreBande(osc(d, (t) => 60 + 62 * (t / d), (t) => att(t, 0.1) * Math.min(1, (d - t) / 0.4) * 0.8, dent), 360, 0.8), 0); return fondu(b, 0.02, 0.35); };

// ------------------------------------------------------------------ Les corps, divers
const tissu = () => fondu(froisse(0.45, 381000, 1500, 0.7), 0.004, 0.08);
const soupir = () => fondu(salle(bande(0.9, 381010, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
const inspire = () => fondu(bande(0.6, 381020, (t) => 800 + 900 * (t / 0.6), 1.2, (t) => cloc(t, 0.6) ** 1.6 * 0.5), 0.02, 0.12);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
const whoosh = () => fondu(bande(0.55, 381030, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
const boum = () => { const b = buf(1.4); ajouter(b, osc(0.9, (t) => 38 + 100 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.26)), 0, 1); ajouter(b, bruit(0.3, 381040, (t) => 2600 * expo(t, 0.1) + 300, (t) => expo(t, 0.06)), 0, 0.6); return fondu(salle(b, 0.2, 0.8, 0.4), 0.0006, 0.4); };
function etoile() { const b = buf(0.9); [81, 88, 93].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); }
/** Le motif des deux frères : deux voix de boîte à musique qui finissent à l'unisson (ORIGINAL). */
function motif(court = false) { const A: Array<[number, number, number]> = [[0, 69, 0.9], [0.26, 74, 0.8], [0.52, 73, 0.9], [1.04, 71, 0.9], [1.56, 74, 1]], B: Array<[number, number, number]> = [[0.13, 78, 0.6], [0.65, 76, 0.6], [1.17, 78, 0.6], [1.56, 74, 0.9]], b = buf(court ? 1.6 : 3.2); for (const [t0, m, v] of court ? A.slice(0, 3) : [...A, ...B]) ajouter(b, cloche(mf(m), 1.4, DOUX, 0.36, { frappe: 0.3, battement: 0.003, brillance: 6200 }), t0, 0.34 * v); if (!court) ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66)], 2.8, { att: 0.5, rel: 1.3, vol: 0.18, graine: 381050 }), 0.1); return fondu(salle(b, 0.32, 0.85, 0.7), 0.002, 0.8); }

// ------------------------------------------------------------------ Boucles (8 s)
const airB = (g: number, c: number, v: number) => { const o = new Float32Array(8 * SR), w = vent(8, g, c); for (let i = 0; i < o.length; i++) o[i] = w[i] * v; return o; };
/** La cuisine la nuit : frigo, horloge. */
function cuisine() { const o = airB(381200, 280, 0.34); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.035 * Math.sin(TAU * 100 * t) + 0.014 * Math.sin(TAU * 200 * t); } for (let k = 0; k < 8; k++) dansBoucle(o, bande(0.03, 381210 + (k % 2), () => (k % 2 ? 1400 : 1800), 2.4, (t) => expo(t, 0.004)), k, 0.17); return periodique(o, (y) => passeBas(passeHaut(y, 60), () => 3600)); }
/** Dehors la nuit : air, grillons. */
function nuit() { const o = airB(381300, 420, 0.5); for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) dansBoucle(o, osc(0.03, () => 4200 + 120 * (k % 3), (t) => cloc(t, 0.03) * 0.4), k * 0.5 + j * 0.05, 0.05); return periodique(o, (y) => passeBas(passeHaut(y, 70), () => 5000)); }
/** La salle des boîtes : grand volume de bois, papiers qui chuchotent, une note de lampe. */
function salleB() { const o = airB(381400, 260, 0.32), r = rng(381401); for (let k = 0; k < 22; k++) dansBoucle(o, frou(381410 + k, 1500 + 1500 * r()), 8 * r(), 0.05 + 0.05 * r()); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += 0.02 * Math.sin(TAU * 110 * t) * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)); } return periodique(o, (y) => passeBas(passeHaut(y, 60), () => 4200)); }
/** La boule à neige : souffle froid, tintements très loin. */
function neige() { const o = airB(381500, 900, 0.4), r = rng(381501); for (let k = 0; k < 14; k++) dansBoucle(o, cloche(mf([86, 90, 93, 97][k % 4]), 0.9, DOUX, 0.2, { frappe: 0.03 }), k * 0.57 + 0.1 * r(), 0.035); return periodique(o, (y) => passeBas(passeHaut(y, 120), () => 5200)); }
function moteur() { const o = airB(381600, 500, 0.3); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] += (0.16 * dent(TAU * 62 * t) + 0.09 * dent(TAU * 93 * t) + 0.05 * Math.sin(TAU * 31 * t)) * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)); } return periodique(o, (y) => passeBas(passeHaut(y, 40), () => 700)); }
/** L'aube : air doux, oiseaux qui s'éveillent. */
function aube() { const o = airB(381700, 620, 0.42), r = rng(381701); for (const [t0, f] of [[0.7, 3000], [2.3, 3500], [3.9, 2700], [5.4, 3300], [6.8, 2900]]) for (let k = 0; k < 4; k++) dansBoucle(o, osc(0.09, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.09)), (t) => cloc(t, 0.09) * 0.5), t0 + k * 0.13 + 0.02 * r(), 0.09); return periodique(o, (y) => passeBas(passeHaut(y, 90), () => 5400)); }
/** La lumière des bandes : nappe chaude qui respire. */
function lueur() { const o = airB(381800, 800, 0.16); for (let i = 0; i < o.length; i++) { const t = i / SR; for (const [m, a, q] of [[50, 0.09, 1], [57, 0.07, 2], [62, 0.055, 1], [66, 0.045, 3], [73, 0.02, 2]] as const) { const f = Math.round(mf(m) * 8) / 8; o[i] += a * Math.sin(TAU * f * t) * (0.65 + 0.35 * Math.sin(TAU * 0.125 * q * t + m)); } } return periodique(o, (y) => passeBas(passeHaut(y, 60), () => 4200)); }

export function genererRadio(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisine()); w("nuit", nuit()); w("salle", salleB()); w("neige", neige()); w("moteur", moteur()); w("aube", aube()); w("lueur", lueur());
  w("gresille", gresille()); w("deroule", deroule(0.7, 382000)); w("deroule-court", deroule(0.38, 383000)); w("allume", allume()); w("aiguille", aiguille()); w("eteint", eteint()); for (let k = 0; k < 3; k++) w(`point-${k + 1}`, point(k));
  w("papier", feuille()); w("etiquette", etiquette()); w("page", page()); w("frou-1", frou(384000, 1700)); w("frou-2", frou(384100, 2300)); w("nuee", nuee()); w("eclot", eclot()); w("descend", descend());
  for (let k = 0; k < 3; k++) w(`touche-${k + 1}`, touche(k)); w("efface", efface()); w("tombe", tombe()); w("drap", drap()); w("oreiller", oreiller()); w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("parquet-1", parquet(1)); w("parquet-2", parquet(2)); w("porte", porte()); w("tasse", tasse()); w("souffle", souffle());
  w("chaine", chaine()); w("roule", roule()); w("grince", grince()); w("bois", bois()); w("boite", boite()); w("montee", montee()); w("declic", declic()); w("micro", prendMicro()); w("larsen", larsen()); w("onde", onde());
  w("passe", passe()); w("frein", frein()); w("tourne", tourne()); w("tissu", tissu()); w("soupir", soupir()); w("inspire", inspire()); w("coeur", coeur()); w("whoosh", whoosh()); w("boum", boum()); w("etoile", etoile()); w("motif", motif()); w("motif-court", motif(true));
}
