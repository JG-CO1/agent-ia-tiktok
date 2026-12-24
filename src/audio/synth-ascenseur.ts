/**
 * Bruitages du conte « L'ascenseur des âges » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   ascenseur : ding, ding-doux, portes, porte-clac, monte, descend, bouton, cascade (les cent boutons), aiguille, lentille, lampe-1/2/3, lettre ;
 *   effet : magie (la lumière qui tourne), vide (le costume qui se vide), marche-1/2/3/4 (un âge de moins), epi (la mèche qui se redresse) ;
 *   jeux : oreiller-1/2, plumes, glisse, carton-1/2, tada, lasso, plante, torche, crache, poignee ; téléphone : vibre, note ;
 *   gens, sans un mot : pleurs, renifle, rire-petit, rire-long, rire-maya, voisins, bebe, soupir, inspire, baille, oh, coeur ;
 *   divers : tapis-1/2/3 (pas), canne, tissu, manche, whoosh, motif, motif-court. Boucles (8 s) : cabine (ronron), couloir, nuit.
 * Générés par `npx tsx scripts/gen-sfx-ascenseur.ts` dans video/public/sfx/ascenseur/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, chant, lisse, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b);
  const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec); let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b;
}
const scie = (ph: number) => { const x = (ph / TAU) % 1; return 2 * x - 1; };
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const TIMBRE: Partiel[] = [[1, 1, 1], [2.0, 0.42, 0.6], [2.76, 0.3, 0.45], [5.4, 0.16, 0.2]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
const coup = (f: number, d: number, v = 1) => osc(d * 5, (t) => Math.max(38, f - f * 1.6 * t), (t) => att(t, 0.002) * expo(t, d) * v);

// ------------------------------------------------------------------ L'ascenseur
/** Le « ding » : une clochette de laiton, franche, sans mélodie. */
const ding = (doux = false) => { const b = buf(doux ? 1.1 : 1.5), v = doux ? 0.6 : 1; ajouter(b, cloche(1318, 1.4, TIMBRE, doux ? 0.3 : 0.42, { frappe: doux ? 0.15 : 0.5, brillance: 9000, battement: 2 }), 0, 0.8 * v); ajouter(b, cloche(659, 1.2, PARTIELS_CHAUDE, 0.3, { frappe: 0.05, brillance: 5000 }), 0, 0.35 * v); return fondu(salle(b, 0.2, 0.82, 0.5), 0.0006, 0.4); };
const portes = () => { const b = buf(0.75), r = rng(150010); for (let k = 0; k < 11; k++) ajouter(b, cloche(900 + 700 * r(), 0.09, METAL, 0.014, { frappe: 0.6, brillance: 7000 }), 0.03 + 0.036 * k, 0.22 + 0.16 * r()); ajouter(b, froisse(0.5, 150011, 900, 0.55), 0, 0.9); ajouter(b, coup(140, 0.035), 0.46, 0.8); ajouter(b, cloche(420, 0.2, METAL, 0.035, { frappe: 0.6, brillance: 4500 }), 0.46, 0.35); return fondu(salle(b, 0.12), 0.002, 0.14); };
const porteClac = () => { const b = buf(0.4); ajouter(b, froisse(0.16, 150020, 1200, 0.6), 0); ajouter(b, coup(120, 0.045), 0.12, 1); ajouter(b, cloche(360, 0.24, METAL, 0.04, { frappe: 0.7, brillance: 4000 }), 0.12, 0.5); return fondu(salle(b, 0.12), 0.001, 0.12); };
function machine(sec: number, f: (t: number) => number, amp: (t: number) => number, g: number) {
  const b = buf(sec), s = osc(sec, f, amp, dent), s2 = osc(sec, (t) => f(t) * 1.5, (t) => amp(t) * 0.4, dent), n = bande(sec, g, (t) => 300 + 3 * f(t), 0.8, (t) => amp(t) * 0.5);
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh((s[i] * 0.55 + s2[i] * 0.4 + n[i]) * 1.1); return passeBas(b, () => 1100);
}
const monte = () => fondu(machine(1.4, (t) => 58 + 52 * lisse(t / 1.2), (t) => att(t, 0.12) * att(1.4 - t, 0.25) * 0.8, 150030), 0.01, 0.2);
const descend = () => fondu(machine(1.5, (t) => 110 - 54 * lisse(t / 1.3), (t) => att(t, 0.1) * att(1.5 - t, 0.3) * 0.8, 150040), 0.01, 0.25);
const bouton = () => { const b = buf(0.3); ajouter(b, bruit(0.03, 150050, () => 4200, (t) => expo(t, 0.004)), 0, 0.7); ajouter(b, coup(260, 0.018), 0, 0.8); ajouter(b, bruit(0.02, 150051, () => 3000, (t) => expo(t, 0.004)), 0.085, 0.4); ajouter(b, cloche(1760, 0.2, TIMBRE, 0.05, { frappe: 0.1, brillance: 6000 }), 0.01, 0.2); return fondu(b, 0.0005, 0.08); };
/** Les cent boutons en cascade : petits déclics qui montent, sans air reconnaissable. */
const cascade = () => { const b = buf(1.7), r = rng(150060); for (let k = 0; k < 40; k++) { const x = k / 40; ajouter(b, cloche(620 * 2 ** (1.7 * x) * (1 + 0.02 * r()), 0.3, TIMBRE, 0.06, { frappe: 0.25, brillance: 8000 }), 1.4 * x ** 0.85, 0.3 - 0.12 * x); } return fondu(salle(b, 0.25, 0.84, 0.5), 0.001, 0.4); };
const aiguille = () => { const b = buf(0.45); for (let k = 0; k < 8; k++) ajouter(b, bruit(0.02, 150070 + k, () => 3400 + 150 * k, (t) => expo(t, 0.003)), 0.05 * k, 0.6 - 0.04 * k); ajouter(b, cloche(1200, 0.12, METAL, 0.02, { frappe: 0.6, brillance: 6000 }), 0.38, 0.35); return fondu(b, 0.001, 0.05); };
const lentille = () => { const b = buf(0.35); ajouter(b, osc(0.3, (t) => 520 + 500 * lisse(t / 0.16), (t) => cloc(t, 0.3) * 0.5), 0, 0.8); return fondu(salle(b, 0.12), 0.003, 0.1); };
const lampe = (k: number) => { const b = buf(0.4); ajouter(b, bruit(0.02, 150080 + k, () => 2600, (t) => expo(t, 0.004)), 0, 0.6); ajouter(b, coup(190 + 30 * k, 0.02), 0, 0.5); ajouter(b, cloche(mf(74 + 3 * k), 0.36, PARTIELS_CHAUDE, 0.1, { frappe: 0.05, brillance: 5000 }), 0.01, 0.35); return fondu(b, 0.0006, 0.12); };
const lettre = () => { const b = buf(0.7); for (const [t0, v] of [[0, 1], [0.19, 0.5], [0.31, 0.28]]) { ajouter(b, cloche(780, 0.4, METAL, 0.09, { frappe: 0.7, brillance: 7000 }), t0, 0.6 * v); ajouter(b, coup(170, 0.025), t0, 0.5 * v); } return fondu(b, 0.0006, 0.15); };
// ------------------------------------------------------------------ L'effet : il rapetisse
const magie = () => { const d = 1.9, b = bande(d, 150100, (t) => 1100 + 2600 * Math.abs(Math.sin(TAU * (0.6 * t + 0.35 * t * t))), 1.2, (t) => cloc(t, d) ** 0.7 * 0.5), r = rng(150101); ajouter(b, osc(d, (t) => 190 + 90 * Math.sin(TAU * 1.3 * t), (t) => cloc(t, d) * 0.22), 0); for (let k = 0; k < 26; k++) ajouter(b, cloche(1500 + 2600 * r(), 0.5, TIMBRE, 0.1, { frappe: 0.03, brillance: 10000 }), 0.06 * k + 0.05 * r(), 0.09 + 0.06 * r()); return fondu(salle(b, 0.3, 0.86, 0.6), 0.02, 0.5); };
const vide = () => { const b = buf(1.3); ajouter(b, bande(0.8, 150110, (t) => 2200 - 1700 * (t / 0.8), 0.7, (t) => att(t, 0.05) * (1 - t / 0.8) * 0.7), 0); for (let k = 0; k < 4; k++) ajouter(b, froisse(0.34, 150111 + k, 800 + 160 * k, 0.8), 0.3 + 0.2 * k, 0.6); ajouter(b, coup(95, 0.05), 1.0, 0.5); return fondu(b, 0.01, 0.2); };
const marche = (k: number) => { const b = buf(0.5); ajouter(b, osc(0.34, (t) => (700 + 170 * k) * (1 - 0.55 * lisse(t / 0.3)), (t) => att(t, 0.006) * att(0.34 - t, 0.12) * 0.5), 0, 0.8); ajouter(b, coup(150 - 14 * k, 0.03), 0.02, 0.5); return fondu(salle(b, 0.16), 0.002, 0.12); };
const epi = () => { const b = buf(0.45); ajouter(b, osc(0.4, (t) => 340 + 260 * lisse(t / 0.08) + 46 * Math.sin(TAU * 17 * t) * expo(t, 0.14), (t) => att(t, 0.003) * expo(t, 0.1) * 0.8, dent), 0, 0.8); return fondu(passeBas(b, () => 2600), 0.001, 0.1); };
// ------------------------------------------------------------------ Les jeux
const oreiller = (k: number) => { const b = buf(0.5); ajouter(b, coup(110 + 22 * k, 0.05), 0, 1); ajouter(b, bande(0.4, 150200 + k, (t) => 900 - 900 * t, 0.7, (t) => att(t, 0.003) * expo(t, 0.07)), 0, 0.9); return fondu(b, 0.0008, 0.12); };
const plumes = () => fondu(bande(1.3, 150210, (t) => 3400 + 600 * Math.sin(TAU * 1.7 * t), 0.9, (t) => cloc(t, 1.3) ** 1.3 * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 7 * t))), 0.05, 0.4);
const glisse = () => { const d = 1.2, b = bande(d, 150220, (t) => 900 + 900 * lisse(t / 0.8), 0.7, (t) => att(t, 0.05) * (1 - t / d) ** 0.6 * 0.8 * (0.75 + 0.25 * Math.sin(TAU * 23 * t))); ajouter(b, osc(0.7, (t) => 420 + 260 * t, (t) => cloc(t, 0.7) * 0.12, dent), 0.1); return fondu(b, 0.01, 0.25); };
const carton = (k: number) => { const b = buf(0.42); ajouter(b, coup(180 - 30 * k, 0.03), 0, 0.9); ajouter(b, filtreBande(bruit(0.2, 150230 + k, () => 1800, (t) => expo(t, 0.035)), 620 + 120 * k, 1.2), 0, 1.1); ajouter(b, froisse(0.26, 150235 + k, 1500, 0.4), 0.06); return fondu(b, 0.0008, 0.1); };
const tada = () => { const b = buf(1.0); for (const [t0, m] of [[0, 69], [0.13, 76]]) for (const f of [0, 4]) ajouter(b, cloche(mf(m + f), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.12, brillance: 6500 }), t0, 0.32); return fondu(salle(b, 0.22, 0.84, 0.4), 0.001, 0.3); };
const lasso = () => fondu(bande(1.1, 150240, (t) => 700 + 900 * Math.sin(TAU * 2.6 * t) ** 2, 1.1, (t) => att(t, 0.06) * att(1.1 - t, 0.1) * 0.7 * (0.25 + 0.75 * Math.sin(TAU * 2.6 * t) ** 2)), 0.02, 0.1);
const plante = () => { const b = buf(0.8), r = rng(150250); for (let k = 0; k < 9; k++) ajouter(b, bande(0.12, 150251 + k, () => 1800 + 2600 * r(), 0.9, (t) => cloc(t, 0.12) * 0.6), 0.55 * r(), 0.6); ajouter(b, coup(130, 0.04), 0, 0.7); ajouter(b, cloche(520, 0.2, METAL, 0.03, { frappe: 0.3, brillance: 3500 }), 0.03, 0.25); return fondu(b, 0.001, 0.15); };
const torche = () => { const b = buf(0.22); ajouter(b, bruit(0.02, 150260, () => 3600, (t) => expo(t, 0.003)), 0, 0.8); ajouter(b, cloche(980, 0.1, METAL, 0.012, { frappe: 0.6, brillance: 6000 }), 0.002, 0.5); return fondu(b, 0.0005, 0.06); };
const crache = () => { const b = buf(0.4); ajouter(b, bruit(0.09, 150270, () => 5200, (t) => att(t, 0.003) * expo(t, 0.022)), 0, 0.8); ajouter(b, osc(0.06, (t) => 300 - 1900 * t, (t) => expo(t, 0.014)), 0, 0.5); ajouter(b, osc(0.08, (t) => 700 + 1300 * (t / 0.08) ** 2, (t) => att(t, 0.002) * expo(t, 0.02)), 0.17, 0.35); return fondu(b, 0.0008, 0.08); };
const poignee = () => { const b = buf(0.4); ajouter(b, coup(200, 0.02), 0, 0.7); ajouter(b, bruit(0.06, 150280, () => 2200, (t) => expo(t, 0.012)), 0, 0.7); ajouter(b, froisse(0.28, 150281, 1000, 0.5), 0.05); return fondu(b, 0.0008, 0.1); };
// ------------------------------------------------------------------ Le téléphone (vibreur et petite note inventés)
const vibre = () => { const b = buf(0.8); for (const t0 of [0, 0.4]) ajouter(b, passeBas(osc(0.28, () => 152, (t) => att(t, 0.01) * att(0.28 - t, 0.03) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 38 * t)), scie), () => 900), t0); return fondu(b, 0.002, 0.05); };
const note = () => { const b = buf(0.35); ajouter(b, cloche(1046, 0.3, TIMBRE, 0.07, { frappe: 0.1, brillance: 6000 }), 0, 0.6); return fondu(b, 0.001, 0.1); };
// ------------------------------------------------------------------ Les gens, sans un mot
const renifle = () => { const b = buf(0.5); for (const [t0, d] of [[0, 0.16], [0.2, 0.22]]) ajouter(b, bande(d, 150300 + Math.round(t0 * 10), (t) => 1700 + 2600 * (t / d), 0.9, (t) => cloc(t, d) * 0.8), t0, 0.8); return fondu(b, 0.004, 0.06); };
/** Sanglots d'enfant : trois « hou » qui descendent, repris d'un souffle. Doux : jamais strident. */
const pleurs = () => { const b = buf(1.5); [[0, 0.34, 470], [0.44, 0.26, 440], [0.74, 0.42, 420]].forEach(([t0, d, f], i) => ajouter(b, chant((t) => f * (1.08 - 0.32 * (t / d)) * (1 + 0.025 * Math.sin(TAU * 11 * t)), d, i === 1 ? "oh" : "ah", { amp: (t) => cloc(t, d) ** 0.6 * 0.6, souffle: 0.35 }), t0)); ajouter(b, renifle(), 1.02, 0.4); return fondu(salle(b, 0.1), 0.006, 0.2); };
function unRire(f: number, g: number, n = 6, v = "ah", pas = 0.155) { const b = buf(pas * n + 0.3), r = rng(g); for (let k = 0; k < n; k++) { const d = 0.1 + 0.03 * r(), h = f * (1.12 - 0.03 * k + 0.05 * r()); ajouter(b, chant((t) => h * (1 - 0.7 * t), d + 0.04, v, { amp: (t) => cloc(t, d + 0.02) ** 0.8 * 0.6, souffle: 0.25 }), k * (pas + 0.02 * r()), 1 - 0.06 * k); } return b; }
const rirePetit = () => fondu(salle(unRire(420, 150310, 6), 0.12), 0.004, 0.12);
/** LE rire : il part, il monte, il reprend son souffle et repart. Il résonne dans tout le couloir. */
const rireLong = () => { const b = buf(2.5); ajouter(b, unRire(400, 150320, 6, "ah", 0.15), 0, 0.7); ajouter(b, bande(0.22, 150321, (t) => 1100 + 5000 * t, 0.8, (t) => cloc(t, 0.22) * 0.4), 1.0); ajouter(b, unRire(460, 150322, 8, "ah", 0.14), 1.2, 0.8); return fondu(salle(b, 0.34, 0.86, 0.7), 0.004, 0.4); };
const rireMaya = () => fondu(salle(unRire(350, 150330, 5, "ah"), 0.12), 0.004, 0.12);
const voisins = () => { const b = buf(1.7); ajouter(b, unRire(215, 150340, 7, "oh"), 0, 0.5); ajouter(b, unRire(290, 150341, 7), 0.12, 0.42); ajouter(b, unRire(250, 150342, 6, "ah"), 0.3, 0.4); return fondu(salle(b, 0.24, 0.84, 0.5), 0.006, 0.3); };
const bebe = () => { const b = buf(0.8); [[0, 0.22, 520, "ah"], [0.26, 0.3, 610, "oh"]].forEach(([t0, d, f, v]) => ajouter(b, chant((t) => (f as number) * (1 + 0.16 * cloc(t, d as number)), d as number, v as string, { amp: (t) => cloc(t, d as number) ** 0.7 * 0.6, souffle: 0.15 }), t0 as number)); return fondu(salle(b, 0.1), 0.006, 0.12); };
const oh = () => { const b = buf(0.6); ajouter(b, chant((t) => 300 * (1 + 0.16 * cloc(t, 0.45)), 0.46, "oh", { amp: (t) => cloc(t, 0.46) ** 0.7 * 0.6, souffle: 0.25 }), 0); return fondu(salle(b, 0.12), 0.01, 0.12); };
const baille = () => { const d = 1.2, b = chant((t) => 380 + 90 * cloc(t, 0.8) - 90 * (t / d), d, "ah", { amp: (t) => cloc(t, d) ** 0.9 * 0.35, souffle: 0.6 }); ajouter(b, bande(d, 150350, (t) => 900 + 700 * cloc(t, d), 0.7, (t) => cloc(t, d) * 0.35), 0); return fondu(b, 0.03, 0.25); };
const soupir = () => fondu(bande(0.9, 150360, (t) => 1300 - 600 * t, 0.7, (t) => cloc(t, 0.9) ** 1.2 * 0.6), 0.02, 0.2);
const inspire = () => fondu(bande(0.45, 150361, (t) => 900 + 1900 * t, 0.8, (t) => (t / 0.45) ** 1.5 * att(0.45 - t, 0.04) * 0.7), 0.02, 0.04);
const coeur = () => { const b = buf(0.6); for (const [t0, v] of [[0, 1], [0.2, 0.7]]) ajouter(b, osc(0.2, (t) => 62 - 70 * t, (t) => att(t, 0.006) * expo(t, 0.05)), t0, v); return fondu(b, 0.002, 0.15); };
// ------------------------------------------------------------------ Divers
const tapis = (k: number) => { const b = buf(0.22); ajouter(b, coup(120 + 12 * k, 0.028), 0, 0.9); ajouter(b, bande(0.14, 150400 + k, () => 700 + 160 * k, 0.8, (t) => expo(t, 0.03)), 0, 0.6); return fondu(b, 0.001, 0.05); };
const canne = () => { const b = buf(0.25); ajouter(b, coup(310, 0.016), 0, 0.9); ajouter(b, bruit(0.04, 150410, () => 2400, (t) => expo(t, 0.007)), 0, 0.5); return fondu(b, 0.0006, 0.06); };
const tissu = () => fondu(froisse(0.3, 150420, 1200, 0.7), 0.004, 0.08);
const manche = () => { const b = buf(0.5); ajouter(b, froisse(0.26, 150421, 1000, 0.8), 0); ajouter(b, froisse(0.22, 150422, 1500, 0.6), 0.2); return fondu(b, 0.004, 0.1); };
const whoosh = () => fondu(bande(0.5, 150430, (t) => 500 + 1900 * cloc(t, 0.5), 0.7, (t) => cloc(t, 0.5) ** 1.4 * 0.8), 0.01, 0.1);
/** Quelques notes chaudes de boîte à musique (motif original). */
const motif = (court = false) => { const N = court ? [76, 79] : [71, 76, 79, 83], b = buf(court ? 1.2 : 2.3); N.forEach((m, i) => ajouter(b, cloche(mf(m), 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.06, brillance: 5200 }), i * 0.25, 0.4)); return fondu(salle(b, 0.3, 0.86, 0.6), 0.002, 0.5); };
// ------------------------------------------------------------------ Boucles
const cabine = () => periodique(machine(8, (t) => 49 + 0.6 * Math.sin(TAU * 0.25 * t), (t) => 0.5 + 0.04 * Math.sin(TAU * 0.5 * t), 151000), (y) => passeBas(passeHaut(y, 34), () => 620));
function couloir() { const v = vent(8, 151010, 340), m = murmure(8, 151011, 4), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.6 + (m[i] ?? 0) * 0.22; return periodique(out, (y) => passeBas(passeHaut(y, 70), () => 1800)); }
function nuit() { const v = vent(8, 151020, 260), out = new Float32Array(v.length), r = rng(151021); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.8; for (let k = 0; k < 14; k++) { const g = osc(0.12, () => 3900 + 200 * r(), (t) => cloc(t, 0.12) * 0.1 * (0.5 + 0.5 * Math.sin(TAU * 42 * t))), o = Math.round((0.4 + 0.53 * k) * SR); for (let i = 0; i < g.length; i++) out[(o + i) % out.length] += g[i]; } return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 5200)); }

export function genererAscenseur(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cabine", cabine()); w("couloir", couloir()); w("nuit", nuit());
  w("ding", ding()); w("ding-doux", ding(true)); w("portes", portes()); w("porte-clac", porteClac()); w("monte", monte()); w("descend", descend()); w("bouton", bouton()); w("cascade", cascade()); w("aiguille", aiguille()); w("lentille", lentille()); w("lettre", lettre());
  w("magie", magie()); w("vide", vide()); w("epi", epi()); for (let k = 0; k < 4; k++) w(`marche-${k + 1}`, marche(3 - k)); for (let k = 0; k < 3; k++) { w(`lampe-${k + 1}`, lampe(k)); w(`tapis-${k + 1}`, tapis(k)); }
  for (let k = 0; k < 2; k++) { w(`oreiller-${k + 1}`, oreiller(k)); w(`carton-${k + 1}`, carton(k)); } w("plumes", plumes()); w("glisse", glisse()); w("tada", tada()); w("lasso", lasso()); w("plante", plante()); w("torche", torche()); w("crache", crache()); w("poignee", poignee());
  w("vibre", vibre()); w("note", note()); w("pleurs", pleurs()); w("renifle", renifle()); w("rire-petit", rirePetit()); w("rire-long", rireLong()); w("rire-maya", rireMaya()); w("voisins", voisins()); w("bebe", bebe()); w("oh", oh()); w("baille", baille()); w("soupir", soupir()); w("inspire", inspire()); w("coeur", coeur());
  w("canne", canne()); w("tissu", tissu()); w("manche", manche()); w("whoosh", whoosh()); w("motif", motif()); w("motif-court", motif(true));
}
