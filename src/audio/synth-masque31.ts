/**
 * Bruitages du conte « Règle n°31 » (masque31) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   le masque : fonce (il arrive sur nous), clac (il se pose), porcelaine-1/2 (on le touche, on le prend), plonge (on passe dedans), leve ;
 *   les pensées : chuchote-1/2/3 (souffles, sans mot), papier-1/2/3, papiers (l'averse), tourbillon ;
 *   le ventre : casiers-1/2 (le mur de casiers bat comme un cœur), coeur, gargouille, tremble ; les têtes : tetes (elles se tournent d'un bloc) ;
 *   les rires : moque (sec, mécanique), copines (en retard), rirelina, vrai (LE vrai rire : il roule et déborde) ;
 *   le miroir : montee, or (la glace s'allume), verre (la main sur la glace), fane ; la vie : ouvre, ferme, pas-1/2/3, tissu, croque, coupe, banc, inspire, soupir ;
 *   la fin : panneau, tourne, confettis, case (la case vide s'éclaire), etoile, whoosh, boum, motif-court.
 *   Boucles (8 s, sans raccord) : cour, rue, vestiaire, dedans (respiration sous le masque et chuchotis), soir, lueur.
 * Générés par `npx tsx scripts/gen-sfx-masque31.ts` dans video/public/sfx/masque31/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, pasPierre, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]], VERRE: Partiel[] = [[1, 1, 1], [2.76, 0.42, 0.5], [5.4, 0.2, 0.22]], PORCE: Partiel[] = [[1, 1, 1], [1.83, 0.55, 0.5], [3.4, 0.35, 0.3], [5.1, 0.18, 0.18]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
const toc = (f: number, d: number, v = 1) => osc(d * 6, (t) => f * (1 + 0.6 * expo(t, 0.009)), (t) => att(t, 0.001) * expo(t, d) * v);

// ------------------------------------------------------------------ Les pensées : des souffles qui ont le rythme de la parole, jamais un mot
function chuchote(d: number, g: number, n: number) { const b = buf(d), r = rng(g); for (let k = 0; k < n; k++) { const t0 = (d - 0.16) * ((k + 0.5 * r()) / n), l = 0.07 + 0.1 * r(), f = 1300 + 1500 * r(), s = r() > 0.62; ajouter(b, bande(l, g + 7 * k + 1, (t) => f * (1 + 0.25 * (t / l)), 1.7, (t) => cloc(t, l) ** 0.8 * (0.45 + 0.55 * r())), t0); if (s) ajouter(b, bande(0.06, g + 7 * k + 2, () => 5200, 1.4, (t) => cloc(t, 0.06) * 0.35), t0 + l * 0.7); } return b; }
const chuchoteCourt = (g: number, d: number, n: number) => fondu(salle(chuchote(d, g, n), 0.16, 0.76, 0.2), 0.001, 0.16);
const papier = (g: number) => { const d = 0.42, b = buf(d); ajouter(b, froisse(d, g, 3100, 0.7), 0); for (let k = 0; k < 4; k++) ajouter(b, bande(0.035, g + 10 + k, () => 2300 + 500 * k, 1.1, (t) => expo(t, 0.007) * 0.6), 0.04 + 0.075 * k); return fondu(salle(b, 0.08, 0.7, 0.1), 0.001, 0.1); };
function papiers(d: number, g: number, n: number) { const b = buf(d), r = rng(g); for (let k = 0; k < n; k++) { const t0 = (d - 0.3) * r(); ajouter(b, froisse(0.2 + 0.14 * r(), g + k, 2100 + 2000 * r(), 0.45), t0); ajouter(b, bande(0.03, g + 90 + k, () => 2700, 1.0, (t) => expo(t, 0.006) * 0.4), t0 + 0.05); } return fondu(salle(b, 0.14, 0.76, 0.2), 0.004, 0.25); }
const tourbillon = () => { const d = 1.25, b = papiers(d, 310400, 22); ajouter(b, bande(d, 310460, (t) => 600 + 1500 * (0.5 - 0.5 * Math.cos(TAU * 2.6 * t)), 0.8, (t) => cloc(t, d) * 0.7), 0); return fondu(b, 0.01, 0.2); };

// ------------------------------------------------------------------ Le masque
const porcelaine = (f: number, v = 1) => { const b = buf(0.5); ajouter(b, cloche(f, 0.22, PORCE, 0.035, { frappe: 0.35, brillance: 7800 }), 0, 0.6 * v); ajouter(b, toc(f * 0.32, 0.014, 0.5), 0); return fondu(salle(b, 0.16, 0.76, 0.2), 0.0006, 0.16); };
/** Il fonce sur nous : souffle qui grossit, les chuchotis avec lui. */
const fonce = () => { const d = 0.5, b = buf(d); ajouter(b, bande(d, 310010, (t) => 500 + 2600 * (t / d) ** 1.6, 0.8, (t) => (0.35 + 0.65 * (t / d) ** 1.3) * Math.min(1, (d - t) / 0.04) * 0.7), 0); ajouter(b, chuchote(0.46, 310020, 7), 0, 1.1); return fondu(b, 0.0006, 0.05); };
/** Il se pose : la porcelaine contre nous, et tout le dehors s'éteint. */
const clac = () => { const b = buf(0.8); ajouter(b, toc(132, 0.06, 1), 0); ajouter(b, cloche(910, 0.3, PORCE, 0.04, { frappe: 0.6, brillance: 7000 }), 0, 0.5); ajouter(b, bande(0.07, 310030, () => 1700, 0.9, (t) => expo(t, 0.012)), 0, 0.8); ajouter(b, bande(0.5, 310031, (t) => 900 * (1 - 0.7 * (t / 0.5)), 0.7, (t) => cloc(t, 0.5) * 0.4), 0.02); return fondu(salle(b, 0.12, 0.72, 0.15), 0.0004, 0.2); };
const plonge = () => { const d = 0.9, b = buf(d); ajouter(b, passeBas(bande(d, 310040, (t) => 2600 * (1 - 0.85 * (t / d)), 0.7, (t) => cloc(t, d) ** 0.8), (t: number) => 5200 - 4400 * Math.min(1, t / d)), 0); ajouter(b, osc(d, (t) => 210 - 130 * (t / d), (t) => cloc(t, d) * 0.45), 0); return fondu(salle(b, 0.12, 0.74, 0.16), 0.006, 0.2); };
const leve = () => { const d = 0.8, b = buf(d); ajouter(b, bande(d, 310050, (t) => 500 + 2500 * (t / d), 0.8, (t) => cloc(t, d) * 0.5), 0); ajouter(b, cloche(840, 0.25, PORCE, 0.03, { frappe: 0.3, brillance: 6500 }), 0.05, 0.35); return fondu(salle(b, 0.16, 0.78, 0.2), 0.004, 0.2); };

// ------------------------------------------------------------------ Le ventre
/** Les casiers battent : un choc grave, toute la tôle qui répond. */
const casiers = (g: number, v: number) => { const b = buf(0.75); for (const [t0, a] of [[0, 1], [0.17, 0.66]] as const) { ajouter(b, toc(62, 0.075, a), t0); for (let k = 0; k < 5; k++) ajouter(b, cloche(210 + 47 * k + 13 * ((g + k) % 3), 0.22, METAL, 0.05, { frappe: 0.5, brillance: 2600 }), t0 + 0.006 * k, 0.17 * a * v); ajouter(b, bande(0.12, g + 20, () => 900, 0.9, (t) => expo(t, 0.02) * 0.5 * a), t0); } return fondu(salle(b, 0.18, 0.78, 0.25), 0.0006, 0.2); };
const coeur = () => { const b = buf(0.6); for (const [t0, a] of [[0, 1], [0.19, 0.7]] as const) ajouter(b, osc(0.2, (t) => 58 + 34 * expo(t, 0.02), (t) => att(t, 0.003) * expo(t, 0.05) * a), t0); return fondu(salle(b, 0.08, 0.7, 0.1), 0.001, 0.1); };
const gargouille = () => { const d = 0.75, b = buf(d); ajouter(b, osc(d, (t) => 118 + 46 * Math.sin(TAU * 5.3 * t) + 22 * Math.sin(TAU * 13 * t), (t) => cloc(t, d) * 0.6 * (0.55 + 0.45 * Math.sin(TAU * 21 * t)), dent), 0); return fondu(passeBas(salle(b, 0.1, 0.7, 0.12), () => 900), 0.01, 0.15); };
const tremble = () => { const d = 0.95, b = buf(d); for (let t0 = 0; t0 < d - 0.05; t0 += 0.052) ajouter(b, froisse(0.05, 310100 + Math.round(t0 * 100), 1900, 0.6), t0); return fondu(salle(b, 0.08, 0.7, 0.1), 0.01, 0.2); };
/** Toutes les têtes se tournent d'un bloc vers nous. */
const tetes = () => { const b = buf(0.7); ajouter(b, bande(0.16, 310110, (t) => 700 + 2800 * (t / 0.16), 0.8, (t) => (t / 0.16) ** 1.5), 0); for (let k = 0; k < 5; k++) ajouter(b, toc(190 + 24 * k, 0.02, 0.55), 0.14 + 0.006 * k); ajouter(b, osc(0.5, () => 92, (t) => expo(t, 0.1) * 0.6), 0.14); return fondu(salle(b, 0.2, 0.78, 0.25), 0.001, 0.2); };

// ------------------------------------------------------------------ Les rires (sans voix : du bois, puis des clochettes)
/** Le rire de façade : trois coups secs, tous pareils. */
const moque = (f: number, n: number, pas: number) => { const b = buf(0.12 + n * pas); for (let k = 0; k < n; k++) { ajouter(b, cloche(f * (k % 2 ? 0.94 : 1), 0.09, BOITE, 0.022, { frappe: 0.6, brillance: 5200 }), k * pas, 0.6); ajouter(b, osc(0.07, (t) => f * 0.5 * (1 + 0.12 * cloc(t, 0.07)), (t) => cloc(t, 0.07) * 0.45, dent), k * pas); } return fondu(passeBas(salle(b, 0.08, 0.7, 0.1), () => 4200), 0.001, 0.08); };
const rireLina = () => { const b = buf(0.95), N = [79, 83, 81, 86, 83, 88]; N.forEach((m, k) => { ajouter(b, osc(0.09, (t) => mf(m) * (1 + 0.22 * cloc(t, 0.09)), (t) => cloc(t, 0.09) ** 0.8 * 0.45), 0.12 * k); ajouter(b, cloche(mf(m), 0.3, VERRE, 0.05, { frappe: 0.1, brillance: 9000 }), 0.12 * k, 0.28); }); return fondu(salle(b, 0.24, 0.82, 0.35), 0.002, 0.3); };
/** LE vrai rire : ça part d'en bas, ça accélère, ça déborde, ça renifle, ça repart. */
const vrai = () => { const b = buf(2.1), r = rng(310200); let t0 = 0; for (let k = 0; k < 15; k++) { const m = 67 + [0, 3, 5, 9, 12, 14, 16, 12, 17, 14, 19, 16, 12, 9, 7][k], l = 0.12 - 0.03 * Math.min(1, k / 7); ajouter(b, osc(l, (t) => mf(m) * (1 + 0.32 * cloc(t, l)), (t) => cloc(t, l) ** 0.7 * (0.35 + 0.25 * r())), t0); ajouter(b, cloche(mf(m + 12), 0.3, PARTIELS_CHAUDE, 0.06, { frappe: 0.1, brillance: 7000 }), t0, 0.22); t0 += 0.155 - 0.05 * Math.min(1, k / 6) + (k === 9 ? 0.16 : 0); } ajouter(b, bande(0.14, 310201, (t) => 1500 + 1500 * (t / 0.14), 1.1, (t) => cloc(t, 0.14) * 0.5), 1.16); return fondu(salle(b, 0.22, 0.82, 0.35), 0.002, 0.35); };

// ------------------------------------------------------------------ Le miroir
const montee = () => { const d = 1.1, b = buf(d); ajouter(b, osc(d, (t) => mf(50) * 2 ** (t / d), (t) => (t / d) ** 1.6 * 0.35), 0); ajouter(b, bande(d, 310300, (t) => 700 + 4200 * (t / d) ** 2, 0.8, (t) => (t / d) ** 2 * 0.5), 0); return fondu(salle(b, 0.2, 0.8, 0.12), 0.02, 0.04); };
/** La glace s'allume : une seule grande lumière, puis presque rien. */
const orS = () => { const d = 2.4, b = buf(d), r = rng(310310); [50, 57, 62, 66, 69, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 2.2, PARTIELS_CHAUDE, 0.75, { frappe: 0.03, brillance: 5200, battement: 0.003 }), 0.02 * k, 0.26)); for (let k = 0; k < 16; k++) ajouter(b, cloche(mf([78, 81, 86, 90, 93][Math.floor(r() * 5)]), 0.5, VERRE, 0.12, { frappe: 0.05, brillance: 9500 }), 0.15 + 1.5 * r(), 0.07 * (0.5 + r())); return fondu(salle(b, 0.42, 0.88, 1.0), 0.004, 1.0); };
const verre = () => { const b = buf(1.2); [81, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, VERRE, 0.3, { frappe: 0.05, brillance: 8000 }), 0.03 * k, 0.35)); ajouter(b, toc(410, 0.012, 0.3), 0); return fondu(salle(b, 0.36, 0.86, 0.6), 0.002, 0.6); };
const fane = () => { const d = 1.0, b = buf(d); [74, 69, 66, 62].forEach((m, k) => ajouter(b, osc(0.5, (t) => mf(m) * (1 - 0.06 * (t / 0.5)), (t) => att(t, 0.02) * expo(t, 0.14) * 0.3), 0.13 * k)); ajouter(b, bande(d, 310320, (t) => 2600 - 2100 * (t / d), 0.8, (t) => cloc(t, d) * 0.3), 0); return fondu(salle(b, 0.34, 0.84, 0.5), 0.004, 0.5); };

// ------------------------------------------------------------------ La vie du collège
const ouvre = () => { const d = 0.8, b = buf(d); ajouter(b, cloche(520, 0.2, METAL, 0.04, { frappe: 0.6, brillance: 5200 }), 0, 0.4); ajouter(b, filtreBande(osc(0.55, (t) => 330 + 260 * (t / 0.55) + 22 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.55) * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 27 * t) ** 2), dent), 1500, 1.5), 0.06, 1.2); return fondu(salle(b, 0.24, 0.82, 0.3), 0.0008, 0.25); };
const ferme = () => { const b = buf(0.6); ajouter(b, toc(120, 0.05, 1), 0); ajouter(b, cloche(300, 0.35, METAL, 0.07, { frappe: 0.6, brillance: 4200 }), 0, 0.5); ajouter(b, cloche(860, 0.12, METAL, 0.02, { frappe: 0.6, brillance: 6000 }), 0.05, 0.3); return fondu(salle(b, 0.26, 0.82, 0.3), 0.0006, 0.25); };
const pas = (k: number) => fondu(salle(pasPierre(k), 0.1, 0.72, 0.12), 0.0005, 0.1);
const tissu = () => fondu(froisse(0.4, 310500, 1500, 0.9), 0.006, 0.1);
const croque = () => { const b = buf(0.4); for (let k = 0; k < 6; k++) ajouter(b, bande(0.035, 310510 + k, () => 1300 + 300 * (k % 3), 1.0, (t) => expo(t, 0.008) * (1 - 0.1 * k)), 0.032 * k); ajouter(b, toc(210, 0.02, 0.4), 0); return fondu(salle(b, 0.06, 0.68, 0.08), 0.0006, 0.08); };
const coupe = () => { const b = buf(0.5); ajouter(b, froisse(0.34, 310520, 1700, 0.9), 0); ajouter(b, toc(180, 0.03, 0.6), 0.28); return fondu(salle(b, 0.08, 0.7, 0.1), 0.004, 0.1); };
const banc = () => { const b = buf(0.45); ajouter(b, toc(112, 0.045, 1), 0); ajouter(b, toc(236, 0.018, 0.5), 0.02); return fondu(salle(b, 0.1, 0.72, 0.12), 0.0006, 0.1); };
const inspire = () => { const d = 0.55; return fondu(bande(d, 310530, (t) => 900 + 1500 * (t / d), 1.0, (t) => (t / d) ** 1.2 * Math.min(1, (d - t) / 0.06)), 0.02, 0.06); };
const soupir = () => { const d = 0.9; return fondu(bande(d, 310540, (t) => 1700 - 1000 * (t / d), 0.9, (t) => cloc(t, d) ** 0.8 * 0.8), 0.03, 0.2); };

// ------------------------------------------------------------------ La fin
const panneau = () => { const b = buf(0.9); for (const [t0, v] of [[0, 1], [0.12, 0.6]] as const) { ajouter(b, cloche(388, 0.5, METAL, 0.09, { frappe: 0.5, brillance: 5200 }), t0, 0.42 * v); ajouter(b, bruit(0.04, 310600, () => 2600, (t) => expo(t, 0.007)), t0, 0.5 * v); } return fondu(salle(b, 0.14, 0.76, 0.2), 0.0006, 0.2); };
const tourne = () => { const d = 0.8, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 300 + 250 * cloc(t, d) + 16 * Math.sin(TAU * 19 * t), (t) => cloc(t, d) * 0.5, dent), 1450, 1.5), 0, 1.1); ajouter(b, bande(d, 310610, (t) => 600 + 1400 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 2 * 0.5), 0); ajouter(b, cloche(498, 0.4, METAL, 0.08, { frappe: 0.5, brillance: 5200 }), 0.62, 0.4); return fondu(salle(b, 0.14, 0.76, 0.2), 0.004, 0.2); };
const confettis = () => { const d = 1.1, b = buf(d), r = rng(310620); ajouter(b, toc(180, 0.04, 0.8), 0); for (let k = 0; k < 34; k++) ajouter(b, bande(0.03, 310621 + k, () => 2800 + 2400 * r(), 1.2, (t) => expo(t, 0.006)), 0.02 + 0.9 * r() ** 1.5, 0.3 + 0.3 * r()); return fondu(salle(b, 0.14, 0.76, 0.2), 0.0008, 0.2); };
const caseS = () => { const b = buf(1.1); ajouter(b, cloche(500, 0.12, METAL, 0.03, { frappe: 0.5, brillance: 5000 }), 0, 0.3); [66, 74, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.3, { frappe: 0.05, brillance: 7000 }), 0.06 + 0.06 * k, 0.34)); return fondu(salle(b, 0.32, 0.85, 0.5), 0.001, 0.5); };
const etoile = () => { const b = buf(0.9); [86, 93].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, VERRE, 0.2, { frappe: 0.06, brillance: 9500 }), 0.07 * k, 0.35)); return fondu(salle(b, 0.32, 0.84, 0.5), 0.001, 0.4); };
const whoosh = () => { const d = 0.45; return fondu(bande(d, 310640, (t) => 500 + 2600 * cloc(t, d), 0.8, (t) => cloc(t, d) ** 1.4), 0.006, 0.1); };
const boum = () => { const b = buf(1.3); ajouter(b, osc(1.0, (t) => 46 + 50 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.28)), 0); return fondu(salle(b, 0.2, 0.8, 0.4), 0.001, 0.4); };
/** Petite phrase ORIGINALE à la boîte à musique, la question reste ouverte. */
const motif = () => { const b = buf(1.5); for (const [t0, m, v] of [[0, 74, 0.8], [0.22, 77, 0.8], [0.44, 81, 1], [0.8, 79, 0.8]] as const) ajouter(b, cloche(mf(m), 1.0, BOITE, 0.28, { frappe: 0.3, battement: 0.003, brillance: 6200 }), t0, 0.36 * v); return fondu(salle(b, 0.3, 0.85, 0.6), 0.002, 0.6); };

// ------------------------------------------------------------------ Boucles de 8 s, sans raccord
const boucleDe = (f: (i: number, t: number) => number, plus: (o: Float32Array) => void, bas: number, haut: number) => { const o = new Float32Array(8 * SR); for (let i = 0; i < o.length; i++) o[i] = f(i, i / SR); plus(o); return periodique(o, (y) => passeBas(passeHaut(y, bas), () => haut)); };
const oiseau = (o: Float32Array, t0: number, f: number, n: number, v: number) => { for (let k = 0; k < n; k++) dansBoucle(o, osc(0.09, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.09)), (t) => cloc(t, 0.09) * 0.5), t0 + k * 0.13, v); };
const cour = () => { const v = vent(8, 311000, 520), m = murmure(8, 311001, 9); return boucleDe((i) => v[i] * 0.32 + m[i] * 0.4, (o) => { for (let k = 0; k < 9; k++) dansBoucle(o, pasPierre(1 + (k % 3)), 0.4 + k * 0.83, 0.05); for (const t0 of [1.1, 1.55, 2.0, 5.3, 5.7]) dansBoucle(o, osc(0.16, (t) => 120 + 60 * expo(t, 0.02), (t) => expo(t, 0.035)), t0, 0.13); oiseau(o, 3.6, 3000, 3, 0.05); }, 90, 3400); };
const rue = () => { const v = vent(8, 311100, 560), m = murmure(8, 311101, 5); return boucleDe((i) => v[i] * 0.42 + m[i] * 0.18, (o) => { for (let k = 0; k < 11; k++) dansBoucle(o, pasPierre(1 + (k % 3)), 0.3 + 0.7 * k, 0.045); oiseau(o, 1.4, 3100, 4, 0.08); oiseau(o, 5.6, 2700, 3, 0.07); }, 90, 4200); };
/** Le vestiaire : carrelage, néon très doux, une goutte. */
const vestiaire = () => { const v = vent(8, 311200, 300); return boucleDe((i, t) => v[i] * 0.34 + 0.018 * Math.sin(TAU * 100 * t) + 0.006 * Math.sin(TAU * 300 * t), (o) => { for (const [t0, f] of [[1.3, 1250], [4.6, 1420], [6.9, 1180]] as const) dansBoucle(o, salle(osc(0.06, (t) => f * (1 + 0.5 * (t / 0.06)), (t) => cloc(t, 0.06) * 0.5), 0.5, 0.86, 0.6), t0, 0.12); }, 60, 3600); };
/** Dans le masque : sa propre respiration, tout près, et les chuchotis qui tournent. */
const dedans = () => { const v = vent(8, 311300, 260); return boucleDe((i, t) => v[i] * 0.3 + 0.05 * Math.sin(TAU * 55 * t), (o) => { for (let k = 0; k < 4; k++) { dansBoucle(o, bande(0.8, 311310 + k, (t) => 600 + 500 * (t / 0.8), 0.9, (t) => cloc(t, 0.8) * 0.45), k * 2); dansBoucle(o, bande(0.9, 311320 + k, (t) => 900 - 500 * (t / 0.9), 0.9, (t) => cloc(t, 0.9) * 0.36), k * 2 + 1); } for (let k = 0; k < 11; k++) dansBoucle(o, chuchote(0.7, 311400 + 31 * k, 7), k * 0.727 + 0.1 * (k % 3), 0.34 + 0.12 * (k % 2)); }, 60, 5200); };
const soir = () => { const v = vent(8, 311500, 420); return boucleDe((i) => v[i] * 0.42, (o) => { oiseau(o, 2.2, 2500, 2, 0.05); oiseau(o, 6.4, 2300, 3, 0.04); for (const t0 of [0.8, 4.9]) dansBoucle(o, bande(1.2, 311510 + Math.round(t0 * 10), () => 2600, 0.7, (t) => cloc(t, 1.2) * 0.3), t0, 0.4); }, 70, 3600); };
const lueur = () => { const v = vent(8, 311600, 800); return boucleDe((i, t) => { let x = v[i] * 0.12; for (const [m, a, q] of [[50, 0.09, 1], [57, 0.07, 2], [62, 0.055, 1], [66, 0.035, 3], [69, 0.035, 2]] as const) x += a * Math.sin(TAU * (Math.round(mf(m) * 8) / 8) * t) * (0.65 + 0.35 * Math.sin(TAU * 0.125 * q * t + m)); return x; }, () => undefined, 60, 4200); };

export function genererMasque31(dir: string) {
  const S: Record<string, Float32Array> = {
    cour: cour(), rue: rue(), vestiaire: vestiaire(), dedans: dedans(), soir: soir(), lueur: lueur(),
    fonce: fonce(), clac: clac(), "porcelaine-1": porcelaine(1180), "porcelaine-2": porcelaine(980, 0.9), plonge: plonge(), leve: leve(),
    "chuchote-1": chuchoteCourt(310600, 0.75, 8), "chuchote-2": chuchoteCourt(310700, 1.0, 11), "chuchote-3": chuchoteCourt(310800, 0.55, 6), "papier-1": papier(310901), "papier-2": papier(310921), "papier-3": papier(310941), papiers: papiers(1.4, 310300, 18), tourbillon: tourbillon(),
    "casiers-1": casiers(310070, 1), "casiers-2": casiers(310081, 0.8), coeur: coeur(), gargouille: gargouille(), tremble: tremble(), tetes: tetes(),
    moque: moque(560, 4, 0.135), copines: moque(760, 5, 0.12), rirelina: rireLina(), vrai: vrai(), montee: montee(), or: orS(), verre: verre(), fane: fane(),
    ouvre: ouvre(), ferme: ferme(), "pas-1": pas(1), "pas-2": pas(2), "pas-3": pas(3), tissu: tissu(), croque: croque(), coupe: coupe(), banc: banc(), inspire: inspire(), soupir: soupir(),
    panneau: panneau(), tourne: tourne(), confettis: confettis(), case: caseS(), etoile: etoile(), whoosh: whoosh(), boum: boum(), "motif-court": motif(),
  };
  for (const [n, b] of Object.entries(S)) ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
}
