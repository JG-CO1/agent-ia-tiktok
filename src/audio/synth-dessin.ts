/**
 * Bruitages du conte « Règle n°30 » (dessin) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   LE son du film, le crayon sur le papier : craie (l'ouverture), scritch-1/2/3 (sur le mur), griffonne (appuyé, rageur), griffonne-doux, casse (la mine), mine-tombe ;
 *   le papier : papier-1/2/3 (pas des dessins), deplie, deplie-2, froisse, boule-lance, boule-corbeille, brandit, glisse (sous la porte), colle-1/2 (ruban adhésif), pose-papier, envol, enveloppe ;
 *   la corbeille : corbeille-tremble, corbeille-gonfle, armee (les quarante) ; la rue : panneau, tourne, couvercle, gratte (le chien), porte ;
 *   les dessins : coucou, eau, lion (un tout petit rugissement de papier), couronne (LA signature : trois notes de cloche), sort ;
 *   les gens : pas-1/2, petits-1/2, tissu, inspire, soupir, coeur, crayon-use ; divers : whoosh, etoile, boum, montee.
 *   Boucles (8 s, sans raccord) : couloir (la nuit), rue, chambre, lueur.
 * Générés par `npx tsx scripts/gen-sfx-dessin.ts` dans video/public/sfx/dessin/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const toc = (f: number, d: number, v = 1) => osc(d * 6, (t) => f * (1 + 0.6 * expo(t, 0.009)), (t) => att(t, 0.001) * expo(t, d) * v);

// ------------------------------------------------------------------ Le crayon : du bruit de grain, par allers-retours
/** `n` allers-retours de crayon en `d` secondes ; `f` : hauteur du grain (papier 3000, mur 1700) ; `gras` : pression. */
function trait(d: number, n: number, f: number, gras: number, g: number, irr = 0.25) {
  const b = buf(d), r = rng(g); let t0 = 0; const pas = d / n;
  for (let k = 0; k < n; k++) { const l = pas * (0.78 + irr * (r() - 0.3)), h = f * (k % 2 ? 1.16 : 0.92) * (0.94 + 0.12 * r()), vv = 0.75 + 0.35 * r(); ajouter(b, bande(l, g + 10 + k, (t) => h * (1 + 0.3 * cloc(t, l)), 1.3, (t) => cloc(t, l) ** 0.55 * 0.62 * vv * (0.62 + 0.38 * Math.sin(TAU * (92 + 30 * vv) * t))), t0); ajouter(b, bande(l, g + 60 + k, () => 640, 1.0, (t) => cloc(t, l) * 0.4 * gras * vv), t0); t0 += pas; }
  return b;
}
const craie = () => { const b = buf(1.1); ajouter(b, trait(0.95, 7, 2800, 0.7, 300000), 0); ajouter(b, papier(7), 0.06, 0.5); return fondu(salle(b, 0.12, 0.74, 0.16), 0.0008, 0.2); };
/** « Scritch » : la mine grasse au ras d'un mur, dans un couloir vide. */
const scritch = (k: number) => { const d = [0.8, 0.82, 1.1][k], b = trait(d, [2, 3, 4][k], [1750, 1900, 1650][k], 1.0, 300100 + 100 * k, 0.35); ajouter(b, filtreBande(osc(d, (t) => 1180 + 260 * Math.sin(TAU * 2.7 * t) + 40 * Math.sin(TAU * 31 * t), (t) => cloc(t, d) * 0.12, dent), 2300, 2.2), 0); return fondu(salle(b, 0.3, 0.84, 0.45), 0.003, 0.3); };
const griffonne = () => fondu(salle(trait(1.15, 12, 2400, 1.5, 300400), 0.06, 0.68, 0.08), 0.002, 0.08);
const griffonneDoux = () => fondu(salle(trait(1.4, 9, 3100, 0.5, 300500), 0.06, 0.68, 0.08), 0.004, 0.12);
/** La mine casse : un « tac » de bois, puis elle roule. */
const casse = () => { const b = buf(0.7); ajouter(b, toc(410, 0.014, 1), 0); ajouter(b, bande(0.04, 300600, () => 3600, 1.2, (t) => expo(t, 0.004) * 1.3), 0); ajouter(b, cloche(1650, 0.1, BOITE, 0.014, { frappe: 0.8, brillance: 9000 }), 0.004, 0.5); for (let k = 0; k < 6; k++) ajouter(b, bande(0.02, 300610 + k, () => 2500, 1.6, (t) => expo(t, 0.004)), 0.16 + k * 0.05, 0.3 * 0.82 ** k); return fondu(salle(b, 0.14, 0.76, 0.2), 0.0005, 0.15); };
const crayonUse = () => { const b = buf(0.6); [0, 0.1, 0.17, 0.225].forEach((t0, k) => ajouter(b, cloche(1240 + 70 * k, 0.14, BOITE, 0.022, { frappe: 0.6, brillance: 7000 }), t0, 0.5 * 0.68 ** k)); return fondu(salle(b, 0.18, 0.78, 0.25), 0.0006, 0.2); };

// ------------------------------------------------------------------ Le papier
/** Froissement : une pluie de petits claquements secs (la feuille qui se plie). */
function plis(d: number, n: number, f0: number, f1: number, g: number, env: (u: number) => number) { const b = buf(d + 0.06), r = rng(g); for (let k = 0; k < n; k++) { const u = r(), f = f0 + (f1 - f0) * r(), q = 0.003 + 0.009 * r(); ajouter(b, bande(q * 6, g + 1 + k, () => f, 1.1, (t) => att(t, 0.0006) * expo(t, q)), u * d, env(u) * (0.25 + 0.75 * r() ** 2)); } return b; }
/** Un pas de papier : un « flap » léger qui se pose. */
function papier(k: number) { const b = buf(0.26), v = 1 + 0.09 * ((k % 3) - 1); ajouter(b, bande(0.09, 300700 + k, (t) => (1500 - 700 * (t / 0.09)) * v, 0.7, (t) => att(t, 0.002) * expo(t, 0.018) * 1.1), 0); ajouter(b, toc(290 * v, 0.012, 0.4), 0); ajouter(b, plis(0.13, 9, 2400, 5200, 300710 + k, (u) => 1 - 0.7 * u), 0.012, 0.7); return fondu(b, 0.0006, 0.06); }
const deplie = (g: number, d: number) => { const b = buf(d + 0.2); ajouter(b, plis(d, 60, 1600, 5600, g, (u) => cloc(u, 1) ** 0.7), 0, 0.9); ajouter(b, bande(0.12, g + 90, (t) => 900 + 2600 * (t / 0.12), 0.7, (t) => (t / 0.12) ** 1.4 * 0.7), d - 0.14); ajouter(b, toc(210, 0.02, 0.6), d - 0.02); ajouter(b, bande(0.1, g + 91, () => 1900, 0.8, (t) => expo(t, 0.016)), d - 0.02, 0.8); return fondu(salle(b, 0.1, 0.72, 0.12), 0.002, 0.1); };
const froisse = () => fondu(salle(plis(0.5, 90, 1200, 4800, 300900, (u) => 0.5 + 0.5 * cloc(u, 1)), 0.08, 0.7, 0.1), 0.001, 0.08);
const bouleLance = () => fondu(bande(0.62, 301000, (t) => 500 + 1100 * cloc(t, 0.62), 0.9, (t) => cloc(t, 0.62) ** 1.8 * 0.6), 0.01, 0.1);
const bouleCorbeille = () => { const b = buf(0.8); ajouter(b, plis(0.1, 16, 1400, 4200, 301010, (u) => 1 - 0.5 * u), 0, 0.9); ajouter(b, toc(150, 0.03, 0.9), 0); for (const [m, a] of [[640, 0.5], [905, 0.35], [1310, 0.22]] as const) ajouter(b, cloche(m, 0.5, METAL, 0.09, { frappe: 0.4, brillance: 6000 }), 0.004, a); return fondu(salle(b, 0.18, 0.78, 0.25), 0.0006, 0.2); };
const brandit = () => { const b = buf(0.6); ajouter(b, bande(0.22, 301020, (t) => 700 + 2200 * (t / 0.22), 0.7, (t) => (t / 0.22) ** 1.3 * 0.8), 0); ajouter(b, plis(0.24, 24, 1700, 5200, 301021, (u) => 1 - 0.6 * u), 0.2, 0.8); return fondu(b, 0.004, 0.1); };
const glisse = () => { const b = buf(0.42); ajouter(b, bande(0.34, 301030, (t) => 3400 - 1500 * (t / 0.34), 1.0, (t) => cloc(t, 0.34) ** 0.8 * 0.5 * (0.8 + 0.2 * Math.sin(TAU * 60 * t))), 0); ajouter(b, plis(0.06, 6, 2400, 5000, 301031, () => 1), 0.3, 0.6); return fondu(b, 0.004, 0.06); };
/** Le ruban adhésif : on le tire, puis la paume le lisse contre le mur. */
const colle = (k: number) => { const b = buf(0.4); ajouter(b, bande(0.13, 301040 + k, (t) => 2300 + 1500 * (t / 0.13), 1.5, (t) => cloc(t, 0.13) ** 0.5 * 0.55 * (0.5 + 0.5 * Math.sin(TAU * 210 * t))), 0); ajouter(b, toc(k ? 168 : 190, 0.02, 0.8), 0.16); ajouter(b, bande(0.12, 301050 + k, () => 1500, 0.8, (t) => cloc(t, 0.12) * 0.4), 0.17); return fondu(b, 0.001, 0.06); };
const envol = () => { const b = buf(1.0); ajouter(b, bande(0.95, 301060, (t) => 500 + 2300 * cloc(t, 0.95), 0.8, (t) => cloc(t, 0.95) ** 1.4 * 0.7 * (0.7 + 0.3 * Math.sin(TAU * 19 * t))), 0); ajouter(b, plis(0.8, 26, 1800, 4800, 301061, (u) => cloc(u, 1)), 0.05, 0.5); return fondu(b, 0.01, 0.15); };
/** Les bras de papier qui enveloppent : deux pans qui se posent, un cœur, plus rien. */
const enveloppe = () => { const b = buf(1.0); for (const [t0, g] of [[0, 301070], [0.26, 301170]] as const) { ajouter(b, bande(0.3, g, (t) => 1500 - 700 * (t / 0.3), 0.7, (t) => cloc(t, 0.3) ** 1.2 * 0.55), t0); ajouter(b, plis(0.26, 16, 1500, 3800, g + 1, (u) => cloc(u, 1)), t0 + 0.02, 0.45); } ajouter(b, toc(86, 0.09, 0.8), 0.42); return fondu(salle(b, 0.14, 0.76, 0.24), 0.004, 0.24); };
/** Le dessin se décolle de sa feuille : ça se décolle lentement, puis ça claque debout. */
const sort = () => { const b = buf(1.35); ajouter(b, bande(0.85, 301080, (t) => 1200 + 1900 * (t / 0.85), 1.2, (t) => cloc(t, 0.85) ** 0.8 * 0.4 * (0.55 + 0.45 * Math.sin(TAU * 34 * t))), 0); ajouter(b, plis(0.9, 46, 1600, 5200, 301081, (u) => 0.4 + 0.6 * u), 0.1, 0.6); ajouter(b, papier(5), 1.05, 1.1); return fondu(salle(b, 0.14, 0.76, 0.2), 0.004, 0.2); };

// ------------------------------------------------------------------ La corbeille et l'armée
const corbeilleTremble = () => { const b = buf(0.95), r = rng(301200); for (let k = 0; k < 9; k++) { const t0 = 0.02 + k * 0.085; ajouter(b, cloche(610 + 340 * r(), 0.16, METAL, 0.025, { frappe: 0.6, brillance: 6000 }), t0, 0.26 + 0.2 * r()); ajouter(b, toc(140, 0.014, 0.4), t0); } ajouter(b, plis(0.8, 30, 1500, 4200, 301201, (u) => cloc(u, 1)), 0.04, 0.5); return fondu(salle(b, 0.18, 0.78, 0.25), 0.001, 0.2); };
const corbeilleGonfle = () => { const d = 1.1, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 170 + 240 * (t / d) ** 1.6 + 15 * Math.sin(TAU * 13 * t), (t) => (t / d) ** 0.8 * 0.5, dent), 900, 1.2), 0, 1.0); ajouter(b, riser(d), 0, 0.28); const r = rng(301210); for (let k = 0; k < 15; k++) ajouter(b, cloche(560 + 500 * r(), 0.12, METAL, 0.02, { frappe: 0.6, brillance: 6000 }), d * (1 - (1 - k / 15) ** 1.6), 0.12 + 0.016 * k); ajouter(b, plis(d, 60, 1500, 5000, 301230, (u) => u), 0, 0.7); return fondu(salle(b, 0.16, 0.76, 0.12), 0.01, 0.06); };
/** Les quarante : un souffle, une averse de papier qui claque en s'ouvrant, puis quarante petits pieds qui se posent. */
function armee() {
  const d = 2.4, b = buf(d), r = rng(301300); ajouter(b, osc(0.8, (t) => 42 + 80 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.22)), 0, 0.8); ajouter(b, bande(1.1, 301301, (t) => 700 + 3600 * cloc(t, 1.1), 0.6, (t) => att(t, 0.02) * expo(t, 0.4) * 0.6), 0);
  for (let k = 0; k < 26; k++) { const t0 = 0.12 + 0.75 * r(); ajouter(b, bande(0.1, 301310 + k, (t) => 900 + (2300 + 1500 * r()) * (t / 0.1), 0.8, (t) => (t / 0.1) ** 1.5), t0, 0.3 + 0.2 * r()); ajouter(b, plis(0.12, 7, 1800, 5600, 301400 + 9 * k, (u) => 1 - 0.5 * u), t0 + 0.08, 0.4); }
  for (let k = 0; k < 40; k++) ajouter(b, papier(k), 0.6 + 0.85 * (k / 40) ** 0.8 + 0.03 * r(), 0.3 + 0.2 * r()); [74, 78, 81, 86].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.08, brillance: 7600 }), 1.5 + k * 0.05, 0.16));
  return fondu(salle(b, 0.24, 0.82, 0.5), 0.001, 0.5);
}

// ------------------------------------------------------------------ La rue
const panneau = () => { const b = buf(0.9); for (const [t0, v] of [[0, 1], [0.12, 0.6]]) { ajouter(b, cloche(420, 0.5, METAL, 0.09, { frappe: 0.5, brillance: 5200 }), t0, 0.42 * v); ajouter(b, bruit(0.04, 301500, () => 2600, (t) => expo(t, 0.007)), t0, 0.5 * v); } return fondu(salle(b, 0.14, 0.76, 0.2), 0.0006, 0.2); };
const tourne = () => { const d = 0.8, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 300 + 240 * cloc(t, d) + 15 * Math.sin(TAU * 17 * t), (t) => cloc(t, d) * 0.5, dent), 1400, 1.5), 0, 1.1); ajouter(b, bande(d, 301510, (t) => 600 + 1300 * cloc(t, d), 0.9, (t) => cloc(t, d) ** 2 * 0.5), 0); ajouter(b, cloche(480, 0.4, METAL, 0.08, { frappe: 0.5, brillance: 5200 }), 0.5, 0.4); return fondu(salle(b, 0.14, 0.76, 0.2), 0.006, 0.15); };
const couvercle = () => { const b = buf(0.8); ajouter(b, filtreBande(osc(0.2, (t) => 330 + 420 * (t / 0.2), (t) => cloc(t, 0.2) * 0.4, dent), 1300, 1.4), 0); ajouter(b, toc(118, 0.05, 1), 0.17); ajouter(b, cloche(350, 0.5, METAL, 0.08, { frappe: 0.6, brillance: 4800 }), 0.17, 0.4); return fondu(salle(b, 0.12, 0.74, 0.2), 0.001, 0.2); };
/** Cinq pattes de papier qui grattent une porte en bois. */
const gratte = () => { const b = buf(1.0); for (let k = 0; k < 5; k++) { const l = 0.11; ajouter(b, bande(l, 301520 + k, (t) => 1900 - 700 * (t / l), 1.3, (t) => cloc(t, l) ** 0.6 * 0.6 * (0.5 + 0.5 * Math.sin(TAU * 78 * t))), 0.02 + k * 0.17); ajouter(b, toc(240, 0.01, 0.3), 0.02 + k * 0.17); } return fondu(salle(b, 0.1, 0.72, 0.14), 0.001, 0.12); };
const porte = () => { const d = 0.9, b = buf(d); ajouter(b, toc(230, 0.018, 0.8), 0); ajouter(b, filtreBande(osc(0.6, (t) => 250 + 170 * (t / 0.6) ** 1.5 + 18 * Math.sin(TAU * 11 * t), (t) => cloc(t, 0.6) * 0.45 * (0.45 + 0.55 * Math.sin(TAU * 19 * t) ** 2), dent), 1000, 1.5), 0.07, 1.1); return fondu(salle(b, 0.18, 0.8, 0.25), 0.001, 0.22); };

// ------------------------------------------------------------------ Les dessins
/** Coucou : trois petits « flap-flap » de papier et deux notes qui montent. */
const coucou = () => { const b = buf(0.8); for (let k = 0; k < 4; k++) ajouter(b, papier(20 + k), 0.12 * k, 0.55); [79, 83].forEach((m, k) => ajouter(b, cloche(mf(m), 0.5, BOITE, 0.14, { frappe: 0.3, brillance: 6200 }), 0.02 + 0.15 * k, 0.32)); return fondu(salle(b, 0.18, 0.78, 0.25), 0.001, 0.25); };
const eau = () => { const d = 0.75, b = buf(d), r = rng(301600); ajouter(b, bande(d, 301601, (t) => 2300 + 700 * Math.sin(TAU * 3 * t), 0.8, (t) => cloc(t, d) ** 0.5 * 0.45), 0); for (let k = 0; k < 22; k++) { const f = 700 + 1500 * r(); ajouter(b, osc(0.04, (t) => f * (1 + 1.1 * (t / 0.04)), (t) => cloc(t, 0.04) * 0.4), d * r() * 0.92, 0.5); } return fondu(salle(b, 0.12, 0.74, 0.15), 0.004, 0.14); };
const lion = () => { const d = 0.5, b = buf(d); ajouter(b, filtreBande(osc(d, (t) => 210 + 90 * cloc(t, d) + 26 * Math.sin(TAU * 27 * t), (t) => cloc(t, d) ** 0.7 * 0.6, dent), 950, 1.1), 0, 1.2); ajouter(b, plis(d, 20, 1600, 3600, 301620, (u) => cloc(u, 1)), 0, 0.4); return fondu(salle(b, 0.14, 0.76, 0.18), 0.004, 0.12); };
/** LA couronne : trois petites notes de boîte à musique, toujours les mêmes (`bas` : la dernière fois, une octave plus bas). */
const couronne = (k: number) => { const b = buf(1.2), N = [81, 85, 88]; (k < 3 ? [N[k]] : N).forEach((m, i) => { ajouter(b, cloche(mf(k === 3 ? m - 12 : m), 1.0, BOITE, 0.32, { frappe: 0.25, battement: 0.003, brillance: 6400 }), 0.13 * i, 0.4); ajouter(b, cloche(mf((k === 3 ? m - 12 : m) + 12), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), 0.13 * i, 0.12); }); return fondu(salle(b, 0.36, 0.86, 0.6), 0.002, 0.6); };

// ------------------------------------------------------------------ Les gens, divers
const pas = (k: number) => { const b = buf(0.34); ajouter(b, toc(k === 1 ? 128 : 146, 0.03), 0); ajouter(b, bande(0.08, 301700 + k, () => 900, 0.9, (t) => expo(t, 0.014)), 0, 0.6); return fondu(salle(b, 0.12, 0.72, 0.12), 0.0006, 0.08); };
const petits = (k: number) => { const b = buf(0.22); ajouter(b, toc(k === 1 ? 235 : 268, 0.018), 0); ajouter(b, bande(0.05, 301710 + k, () => 1900, 1.1, (t) => expo(t, 0.008)), 0, 0.5); return fondu(salle(b, 0.08, 0.68, 0.08), 0.0006, 0.06); };
const tissu = () => fondu(bande(0.45, 301720, (t) => 1500 * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, 0.45) ** 1.5 * 0.7 * (0.6 + 0.4 * Math.sin(TAU * 17 * t))), 0.004, 0.08);
const inspire = () => fondu(bande(0.5, 301730, (t) => 800 + 1000 * (t / 0.5), 1.2, (t) => cloc(t, 0.5) ** 1.6 * 0.5), 0.02, 0.1);
const soupir = () => fondu(salle(bande(0.9, 301740, (t) => 1500 - 800 * (t / 0.9), 1.1, (t) => cloc(t, 0.9) ** 1.5 * 0.55), 0.1, 0.7, 0.1), 0.02, 0.2);
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.25, 0.7]]) ajouter(b, osc(0.3, (t) => 50 + 32 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); return fondu(passeBas(b, () => 280), 0.004, 0.1); }
const whoosh = () => fondu(bande(0.5, 301750, (t) => 350 + 1900 * cloc(t, 0.5), 0.9, (t) => cloc(t, 0.5) ** 2 * 0.6), 0.004, 0.08);
const boum = () => { const b = buf(1.1); ajouter(b, osc(0.8, (t) => 40 + 95 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.2)), 0, 1); ajouter(b, bruit(0.25, 301760, (t) => 2200 * expo(t, 0.1) + 300, (t) => expo(t, 0.05)), 0, 0.5); return fondu(salle(b, 0.2, 0.8, 0.35), 0.0006, 0.35); };
const etoile = () => { const b = buf(0.8); [86, 90, 93].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); };
/** L'étreinte et la fin : une nappe claire qui s'ouvre. */
const chaleur = () => { const d = 2.6, b = buf(d); ajouter(b, nappe([mf(57), mf(64), mf(69), mf(73), mf(76)], 2.5, { att: 0.35, rel: 1.4, coupe: 4200, vol: 0.5, graine: 301770 }), 0); [81, 85, 88].forEach((m, k) => ajouter(b, cloche(mf(m), 1.0, BOITE, 0.32, { frappe: 0.2, battement: 0.003, brillance: 6000 }), 0.35 + 0.16 * k, 0.2)); return fondu(salle(b, 0.34, 0.88, 0.7), 0.01, 0.8); };

// ------------------------------------------------------------------ Boucles (8 s)
const boucleDe = (f: (i: number, t: number) => number, plus: (o: Float32Array) => void, bas: number, haut: number) => { const o = new Float32Array(8 * SR); for (let i = 0; i < o.length; i++) o[i] = f(i, i / SR); plus(o); return periodique(o, (y) => passeBas(passeHaut(y, bas), () => haut)); };
/** La maison endormie : un souffle, une horloge au loin, le parquet qui travaille. */
const couloir = () => { const v = vent(8, 302000, 260); return boucleDe((i, t) => v[i] * 0.42 + 0.012 * Math.sin(TAU * 100 * t), (o) => { for (let k = 0; k < 8; k++) dansBoucle(o, bande(0.03, 302010 + (k % 2), () => (k % 2 ? 1500 : 1850), 2.4, (t) => expo(t, 0.004)), k, 0.13); for (const t0 of [2.6, 6.3]) dansBoucle(o, passeBas(osc(0.3, (t) => 190 - 40 * t, (t) => expo(t, 0.05), dent), () => 700), t0, 0.08); }, 55, 3600); };
const oiseau = (o: Float32Array, t0: number, f: number, n: number, v: number) => { for (let k = 0; k < n; k++) dansBoucle(o, osc(0.09, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.09)), (t) => cloc(t, 0.09) * 0.5), t0 + k * 0.13, v); };
const rue = () => { const v = vent(8, 302100, 540), m = murmure(8, 302101, 5); return boucleDe((i) => v[i] * 0.44 + m[i] * 0.16, (o) => { for (let k = 0; k < 9; k++) dansBoucle(o, pasPierre(1 + (k % 3)), 0.8 + 0.55 * k, 0.05); oiseau(o, 1.4, 3000, 4, 0.08); oiseau(o, 5.6, 2700, 3, 0.07); }, 90, 3600); };
/** Une chambre d'enfants l'après-midi : la fenêtre, des oiseaux dehors. */
const chambre = () => { const v = vent(8, 302200, 420); return boucleDe((i) => v[i] * 0.4, (o) => { oiseau(o, 0.8, 3200, 3, 0.05); oiseau(o, 4.7, 2800, 4, 0.045); }, 70, 3800); };
const lueur = () => { const v = vent(8, 302300, 800); return boucleDe((i, t) => { let x = v[i] * 0.12; for (const [m, a, q] of [[45, 0.09, 1], [57, 0.07, 2], [64, 0.055, 1], [69, 0.04, 3], [73, 0.02, 2]] as const) x += a * Math.sin(TAU * (Math.round(mf(m) * 8) / 8) * t) * (0.65 + 0.35 * Math.sin(TAU * 0.125 * q * t + m)); return x; }, () => undefined, 60, 4200); };

export function genererDessin(dir: string) {
  const S: Record<string, Float32Array> = {
    couloir: couloir(), rue: rue(), chambre: chambre(), lueur: lueur(),
    craie: craie(), "scritch-1": scritch(0), "scritch-2": scritch(1), "scritch-3": scritch(2), griffonne: griffonne(), "griffonne-doux": griffonneDoux(), casse: casse(), "crayon-use": crayonUse(),
    "papier-1": papier(0), "papier-2": papier(1), "papier-3": papier(2), deplie: deplie(300800, 0.55), "deplie-2": deplie(300950, 0.4), froisse: froisse(), "boule-lance": bouleLance(), "boule-corbeille": bouleCorbeille(), brandit: brandit(), glisse: glisse(), "colle-1": colle(0), "colle-2": colle(1), envol: envol(), enveloppe: enveloppe(), sort: sort(),
    "corbeille-tremble": corbeilleTremble(), "corbeille-gonfle": corbeilleGonfle(), armee: armee(), panneau: panneau(), tourne: tourne(), couvercle: couvercle(), gratte: gratte(), porte: porte(),
    coucou: coucou(), eau: eau(), lion: lion(), "couronne-1": couronne(0), "couronne-2": couronne(1), "couronne-3": couronne(2), couronne: couronne(3), chaleur: chaleur(),
    "pas-1": pas(1), "pas-2": pas(2), "petits-1": petits(1), "petits-2": petits(2), tissu: tissu(), inspire: inspire(), soupir: soupir(), coeur: coeur(), whoosh: whoosh(), boum: boum(), etoile: etoile(),
  };
  for (const [n, b] of Object.entries(S)) ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
}
