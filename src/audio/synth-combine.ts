/**
 * Bruitages de « Règle n°26 » (combine) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'une sonnerie existante).
 *   LE FIL : boing-1..3 (le tire-bouchon se tend et revient), tire (il se tend comme une laisse), traine, enroule ; LE COMBINÉ : claque (raccroché au nez),
 *   raccroche, raccroche-deux (les deux ensemble), decroche, leve, scotch (le ruban se décolle), voix-fil (la voix file dedans), souffle (on respire au bout),
 *   tonalite, vibre (la membrane tremble) ; PAPA : ronfle, bulle, bulle-pop, plouf, savon, couette, berce, bebe ; VILLE : panneau, pas-neige, pas-maison, pas-nus,
 *   corde, aboie, poignee, baton ; MAISON : assiette, chaise, couverts, cloche-porte, porte, valise, page, feuilles (onze ans de calendrier), photo ; ÉMOTION :
 *   oubli, vide, hesite, coeur, larme, notes (motif ORIGINAL des deux frères), etreinte ; EFFET : montee (se coupe net), detache, ressorts (tous les fils sautent),
 *   spirales, pluie, foule (soupirs et rires sans mot), carillon (motif ORIGINAL de la fin), whoosh, mesure.
 *   Boucles (8 s, sans raccord) : rue, cuisine, douche, nuit, fil, dimanche.
 * Générés par `npx tsx scripts/gen-sfx-combine.ts` dans video/public/sfx/combine/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, cloche, PARTIELS_CHAUDE, mf, riser, nappe, murmure } from "./synth-numbers";

const G = 26000;
const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.45); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const arc = (t: number, d: number, p = 1) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))) ** p;
const li = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => arc(t, dur, 1.5) * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
const coup = (f0: number, f1: number, tau: number, vol: number, d = 0.4) => osc(d, (t) => f0 + (f1 - f0) * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, tau) * vol);
function clic(g: number, f: number, vol: number, d = 0.006) { const b = buf(0.05); ajouter(b, bande(0.05, g, () => f, 2.0, (t) => att(t, 0.0002) * expo(t, d) * vol), 0); ajouter(b, osc(0.04, () => f * 0.42, (t) => att(t, 0.0003) * expo(t, d * 0.7) * vol * 0.5), 0); return b; }
/** Petit choc creux (bois ou bakélite) : trois modes amortis. */
const bois = (f: number, vol: number, g: number, tau = 0.045) => { const b = buf(0.28); for (const [k, a, q] of [[1, 1, 1], [2.62, 0.5, 0.6], [4.3, 0.22, 0.35]]) ajouter(b, osc(0.28, () => f * k, (t) => att(t, 0.0008) * expo(t, tau * q) * a * vol), 0); ajouter(b, clic(g, f * 7, 0.45 * vol, 0.004), 0); return b; };
/** Plastique dur et creux du téléphone. */
const plastique = (f: number, vol: number, g: number, tau = 0.03) => { const b = buf(0.24); for (const [k, a, q] of [[1, 1, 1], [1.83, 0.6, 0.7], [3.4, 0.32, 0.45], [5.9, 0.16, 0.3]]) ajouter(b, osc(0.24, () => f * k, (t) => att(t, 0.0006) * expo(t, tau * q) * a * vol), 0); ajouter(b, clic(g, f * 9, 0.6 * vol, 0.003), 0); return b; };

// ------------------------------------------------------------------ Le fil tire-bouchon
/** Boing : les spires claquent, la hauteur tremble puis se pose. */
function boing(f: number, d: number, g: number, vol = 1) {
  const b = buf(d + 0.1); ajouter(b, osc(d, (t) => f * (1 + 0.55 * expo(t, 0.05) + 0.14 * Math.sin(TAU * (15 - 5 * (t / d)) * t) * expo(t, d * 0.4)), (t) => att(t, 0.002) * expo(t, d * 0.3) * 0.75 * vol, (p) => Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.18 * Math.sin(3.02 * p)), 0);
  const r = rng(g); for (let i = 0; i < 7; i++) ajouter(b, clic(g + i, 2200 + 1400 * r(), 0.22 * vol * (1 - i / 9), 0.003), 0.012 + i * 0.017 + 0.004 * r()); return fondu(b, 0.001, 0.1);
}
function tire() { const b = buf(1.1), r = rng(G + 20); for (let i = 0; i < 26; i++) { const k = i / 26, t = 0.6 * k ** 1.3; ajouter(b, clic(G + 21 + i, 1200 + 1800 * k + 300 * r(), 0.18 + 0.3 * k, 0.003), t); } ajouter(b, osc(0.62, (t) => 130 + 190 * (t / 0.62) ** 1.6, (t) => arc(t, 0.64, 0.7) * 0.34, (p) => Math.tanh(1.8 * Math.sin(p))), 0); ajouter(b, boing(300, 0.42, G + 50, 0.7), 0.6); return fondu(b, 0.004, 0.1); }
function traine() { const b = buf(1.4), r = rng(G + 60); for (let t = 0.02; t < 1.25; t += 0.035 + 0.03 * r()) ajouter(b, plastique(620 + 500 * r(), 0.12 + 0.14 * arc(t, 1.3), G + 61 + Math.round(t * 200), 0.008), t); ajouter(b, froisse(1.25, G + 95, 1100, 0.22), 0); return fondu(b, 0.02, 0.12); }
function enroule() { const b = buf(0.7); for (let i = 0; i < 6; i++) ajouter(b, boing(420 + 60 * i, 0.12, G + 100 + i * 9, 0.34), i * 0.09); return fondu(b, 0.002, 0.08); }

// ------------------------------------------------------------------ Le combiné
/** Raccroché au nez : plastique claqué, la caisse sonne, une petite cloche intérieure frémit. */
function claque() { const b = buf(1.3); [0, 0.018, 0.075, 0.12].forEach((t, i) => ajouter(b, plastique(310 - 26 * i, 1.05 - 0.2 * i, G + 160 + i, 0.05), t)); ajouter(b, coup(88, 110, 0.07, 1.1), 0); ajouter(b, bruit(0.12, G + 166, () => 2600, (t) => att(t, 0.001) * expo(t, 0.02) * 0.8), 0); ajouter(b, cloche(1310, 0.9, [[1, 1, 0.8], [2.41, 0.5, 0.5], [3.9, 0.2, 0.3]], 0.2, { frappe: 0.1 }), 0.02, 0.24); return fondu(salle(b, 0.12, 0.72, 0.2), 0.001, 0.15); }
function raccroche() { const b = buf(0.7); ajouter(b, plastique(420, 0.6, G + 170, 0.03), 0); ajouter(b, plastique(330, 0.8, G + 171, 0.045), 0.085); ajouter(b, clic(G + 172, 1500, 0.5, 0.01), 0.13); ajouter(b, coup(120, 60, 0.04, 0.5, 0.2), 0.085); return fondu(salle(b, 0.1, 0.7, 0.15), 0.001, 0.1); }
/** Les deux combinés posés exactement ensemble : le « clac » le plus important de la ville. */
function raccrocheDeux() { const b = buf(1.0); [[420, 0], [505, 0.004], [330, 0.05], [392, 0.053]].forEach(([f, t], i) => ajouter(b, plastique(f, 0.95, G + 180 + i, 0.055), t)); ajouter(b, coup(74, 90, 0.12, 1.0, 0.6), 0); ajouter(b, cloche(mf(74), 0.7, PARTIELS_CHAUDE, 0.24, { frappe: 0.03 }), 0.03, 0.2); ajouter(b, cloche(mf(78), 0.7, PARTIELS_CHAUDE, 0.24, { frappe: 0.03 }), 0.034, 0.18); return fondu(salle(b, 0.16, 0.74, 0.2), 0.001, 0.16); }
function decroche() { const b = buf(0.5); ajouter(b, clic(G + 190, 1400, 0.6, 0.008), 0); ajouter(b, plastique(520, 0.55, G + 191, 0.025), 0.03); ajouter(b, plastique(640, 0.3, G + 192, 0.02), 0.11); return fondu(b, 0.001, 0.08); }
const leve = () => { const b = buf(0.6); ajouter(b, froisse(0.4, G + 195, 1200, 0.5), 0); ajouter(b, boing(360, 0.3, G + 196, 0.3), 0.12); return fondu(b, 0.005, 0.1); };
/** Le ruban adhésif se décolle, tout doucement, par petits à-coups ; un dernier « pop ». */
function scotch() { const b = buf(1.0), r = rng(G + 210); for (let t = 0.02; t < 0.78; t += 0.012 + 0.014 * r()) ajouter(b, clic(G + 211 + Math.round(t * 400), 2400 + 2600 * r(), 0.16 + 0.3 * (t / 0.78), 0.002), t); ajouter(b, bande(0.8, G + 250, (t) => 1900 + 1500 * (t / 0.8), 1.2, (t) => att(t, 0.05) * (0.25 + 0.4 * (t / 0.8)) * (0.6 + 0.4 * Math.sin(TAU * 37 * t))), 0); ajouter(b, osc(0.09, (t) => 420 + 700 * (t / 0.09), (t) => arc(t, 0.09) * 0.7), 0.8); return fondu(b, 0.005, 0.06); }
/** La voix devient lumière et file dans le fil : souffle qui part au loin, spires qui défilent. */
function voixFil() { const d = 1.7, b = buf(d); ajouter(b, bande(d, G + 260, (t) => 700 + 1900 * li(t / 0.6) - 1400 * li((t - 0.7) / 1.0), 1.1, (t) => att(t, 0.05) * expo(Math.max(0, t - 0.5), 0.5) * 0.8), 0); for (let i = 0; i < 40; i++) { const t = 1.45 * (i / 40) ** 0.85; ajouter(b, osc(0.05, () => 700 + 26 * i, (x) => att(x, 0.002) * expo(x, 0.012) * 0.28 * (1 - i / 48)), t); } return fondu(salle(b, 0.35, 0.85, 0.4), 0.01, 0.35); }
/** Quelqu'un respire au bout du fil. */
function souffle() { const b = buf(2.2); ajouter(b, bande(0.9, G + 270, (t) => 900 + 350 * arc(t, 0.9), 0.9, (t) => arc(t, 0.9, 1.3) * 0.7), 0); ajouter(b, bande(1.05, G + 271, (t) => 760 - 260 * (t / 1.05), 0.9, (t) => arc(t, 1.05, 1.2) * 0.8), 1.0); return fondu(passeHaut(passeBas(b, () => 2300), 320), 0.03, 0.2); }
const tonalite = () => fondu(passeHaut(osc(1.2, () => 392, (t) => att(t, 0.02) * att(1.2 - t, 0.05) * 0.4, (p) => Math.sin(p) + 0.3 * Math.sin(1.5 * p)), 260), 0.01, 0.06);
function vibre() { const b = buf(1.3), r = rng(G + 280); for (let k = 0; k < 4; k++) ajouter(b, osc(0.22, () => 178 + 24 * k * (k % 2 ? 1 : -0.6), (t) => arc(t, 0.22, 0.8) * 0.45 * (0.6 + 0.4 * Math.sin(TAU * (26 + 4 * r()) * t)), (p) => Math.tanh(2 * Math.sin(p))), k * 0.29); return fondu(passeHaut(passeBas(b, () => 1500), 240), 0.01, 0.1); }

// ------------------------------------------------------------------ Papa : onze ans avec
function ronfle(g = 0) { const b = buf(1.9); ajouter(b, bande(0.85, G + 300 + g, (t) => 300 + 160 * arc(t, 0.85), 1.3, (t) => arc(t, 0.85, 1.1) * 0.9 * (0.55 + 0.45 * Math.abs(Math.sin(TAU * 13 * t)))), 0); ajouter(b, osc(0.8, () => 74, (t) => arc(t, 0.8, 1.3) * 0.4 * (0.5 + 0.5 * Math.sin(TAU * 26 * t)), (p) => Math.tanh(2 * Math.sin(p))), 0.02); ajouter(b, bande(0.8, G + 301 + g, (t) => 900 + 500 * (t / 0.8), 2.2, (t) => arc(t, 0.8, 1.6) * 0.4), 0.98); return fondu(b, 0.01, 0.15); }
const bulle = () => fondu(osc(0.8, (t) => 210 + 330 * (t / 0.8) ** 1.4 + 8 * Math.sin(TAU * 11 * t), (t) => arc(t, 0.8, 0.8) * 0.4), 0.02, 0.05);
const pop = () => { const b = buf(0.25); ajouter(b, osc(0.08, (t) => 480 + 900 * (t / 0.08), (t) => att(t, 0.001) * expo(t, 0.022) * 0.9), 0); ajouter(b, clic(G + 310, 2600, 0.4), 0.004); return fondu(b, 0.0008, 0.05); };
/** Le combiné trempe dans la soupe. */
function plouf() { const b = buf(1.1), r = rng(G + 320); ajouter(b, coup(160, 240, 0.06, 0.9), 0); ajouter(b, bruit(0.5, G + 321, (t) => 2400 * expo(t, 0.14) + 380, (t) => att(t, 0.003) * expo(t, 0.09) * 1.1), 0); for (let i = 0; i < 9; i++) { const f = 380 + 700 * r(); ajouter(b, osc(0.09, (t) => f * (1 + 1.1 * (t / 0.09)), (t) => arc(t, 0.09, 0.8) * 0.34), 0.09 + 0.065 * i + 0.02 * r()); } return fondu(b, 0.001, 0.15); }
function savon() { const b = buf(1.2); for (let i = 0; i < 6; i++) ajouter(b, bande(0.16, G + 330 + i, () => 1500 + 500 * (i % 2), 0.9, (t) => arc(t, 0.16, 0.8) * 0.8), i * 0.19); return fondu(b, 0.005, 0.1); }
const couette = () => { const b = buf(0.9); ajouter(b, froisse(0.6, G + 340, 1100, 0.9), 0); ajouter(b, froisse(0.42, G + 341, 1900, 0.45), 0.24); return fondu(b, 0.01, 0.12); };
/** Petite berceuse de boîte à musique : quatre notes inventées. */
function berce() { const b = buf(2.6); [[76, 0], [81, 0.42], [79, 0.84], [74, 1.34]].forEach(([m, t]) => ajouter(b, cloche(mf(m + 12), 1.1, [[1, 1, 1], [2.98, 0.28, 0.4], [5.6, 0.1, 0.2]], 0.42, { frappe: 0.08 }), t, 0.5)); return fondu(salle(b, 0.4, 0.84, 0.4), 0.001, 0.4); }
/** Gazouillis de bébé (voyelles sans mot). */
function bebe() { const b = buf(1.1); [[0, 0.26, 520, 660], [0.36, 0.3, 600, 480], [0.76, 0.24, 560, 780]].forEach(([t0, d, f0, f1]) => ajouter(b, osc(d, (t) => f0 + (f1 - f0) * (t / d) + 14 * Math.sin(TAU * 7 * t), (t) => arc(t, d, 0.8) * 0.45, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), t0)); return fondu(passeBas(b, () => 2600), 0.008, 0.08); }

// ------------------------------------------------------------------ La ville
function panneau() { const b = buf(1.7); for (const [f, a, q] of [[98, 1, 0.5], [182, 0.7, 0.42], [276, 0.4, 0.3], [431, 0.2, 0.2]]) ajouter(b, osc(1.6, (t) => f * (1 + 0.05 * Math.sin(TAU * 6.1 * t) * expo(t, 0.7)), (t) => att(t, 0.004) * expo(t, q) * a * 0.5), 0); ajouter(b, clic(G + 350, 1600, 0.7, 0.01), 0); return fondu(salle(b, 0.18, 0.76, 0.3), 0.001, 0.3); }
function pas(n: number, dt: number, g: number, neige: boolean) { const b = buf(n * dt + 0.3), r = rng(g); for (let i = 0; i < n; i++) { const t0 = i * dt; if (neige) { for (let k = 0; k < 9; k++) ajouter(b, clic(g + i * 20 + k, 900 + 1500 * r(), 0.3 * (1 - k / 11), 0.005), t0 + 0.011 * k + 0.004 * r()); ajouter(b, bruit(0.14, g + 300 + i, () => 620, (t) => att(t, 0.01) * expo(t, 0.04) * 0.7), t0); } else { ajouter(b, coup(118 + 16 * (i % 2), 90, 0.03, 0.8, 0.18), t0); ajouter(b, bruit(0.07, g + 300 + i, () => 900, (t) => att(t, 0.002) * expo(t, 0.015) * 0.5), t0); } } return fondu(b, 0.001, 0.1); }
function pasNus() { const b = buf(1.7); for (let i = 0; i < 4; i++) { ajouter(b, coup(92, 40, 0.035, 0.4, 0.15), i * 0.4); ajouter(b, bruit(0.1, G + 420 + i, () => 480, (t) => arc(t, 0.1) * 0.35), i * 0.4); } ajouter(b, bois(210, 0.16, G + 430, 0.09), 1.22); return fondu(b, 0.003, 0.12); }
/** Corde à sauter : un fouet d'air, un petit saut (cadence 0,62 s). */
function corde() { const b = buf(1.36); for (let i = 0; i < 2; i++) { ajouter(b, bande(0.3, G + 440 + i, (t) => 500 + 1800 * arc(t, 0.3), 1.2, (t) => arc(t, 0.3, 1.8) * 0.8), i * 0.62); ajouter(b, clic(G + 445 + i, 1500, 0.4, 0.006), i * 0.62 + 0.28); ajouter(b, coup(110, 60, 0.03, 0.55, 0.15), i * 0.62 + 0.44); } return fondu(b, 0.004, 0.1); }
/** Petit chien content (deux jappements synthétiques). */
function aboie() { const b = buf(0.7); [0, 0.3].forEach((t0, i) => { ajouter(b, osc(0.13, (t) => 620 + 260 * arc(t, 0.13) - 200 * (t / 0.13), (t) => att(t, 0.006) * arc(t, 0.13, 0.6) * 0.6, (p) => Math.tanh(2.4 * Math.sin(p)) + 0.3 * Math.sin(2 * p)), t0); ajouter(b, bande(0.12, G + 450 + i, () => 1300, 1.1, (t) => arc(t, 0.12) * 0.5), t0); }); return fondu(passeBas(b, () => 3000), 0.003, 0.08); }
function poignee() { const b = buf(0.8); ajouter(b, bruit(0.12, G + 460, () => 900, (t) => att(t, 0.003) * expo(t, 0.025) * 1.0), 0); ajouter(b, coup(150, 70, 0.03, 0.6, 0.15), 0); for (let i = 0; i < 3; i++) ajouter(b, froisse(0.16, G + 461 + i, 1300, 0.5), 0.12 + i * 0.18); return fondu(b, 0.001, 0.1); }
/** Bilal bat la mesure : un doigt sur le bois, une note. */
const baton = (m: number, g: number) => { const b = buf(0.8); ajouter(b, bois(520, 0.7, g, 0.04), 0); ajouter(b, cloche(mf(m), 0.7, PARTIELS_CHAUDE, 0.26, { frappe: 0.05 }), 0, 0.5); return fondu(salle(b, 0.2, 0.78, 0.2), 0.001, 0.12); };

// ------------------------------------------------------------------ La maison
function assiette() { const b = buf(0.9); ajouter(b, bande(0.45, G + 480, (t) => 2100 + 700 * (t / 0.45), 1.6, (t) => arc(t, 0.45, 0.7) * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 41 * t))), 0); ajouter(b, osc(0.42, (t) => 640 + 90 * (t / 0.42), (t) => arc(t, 0.42) * 0.1), 0); ajouter(b, cloche(1560, 0.4, [[1, 1, 0.6], [2.7, 0.4, 0.35]], 0.09, { frappe: 0.3 }), 0.44, 0.4); return fondu(b, 0.004, 0.1); }
function chaise() { const b = buf(0.7), r = rng(G + 490); for (let t = 0; t < 0.4; t += 0.017) ajouter(b, osc(0.03, () => 240 + 60 * (t / 0.4) + 24 * r(), (x) => att(x, 0.001) * expo(x, 0.008) * 0.35 * arc(t + 0.02, 0.44)), t); ajouter(b, bois(170, 0.5, G + 491, 0.05), 0.42); return fondu(b, 0.003, 0.08); }
function couverts() { const b = buf(1.1), r = rng(G + 500); for (let i = 0; i < 8; i++) ajouter(b, cloche(1900 + 1500 * r(), 0.35, [[1, 1, 0.5], [2.6, 0.5, 0.3], [4.4, 0.2, 0.2]], 0.07, { frappe: 0.35, brillance: 8000 }), 0.1 * i + 0.05 * r(), 0.22 + 0.16 * r()); return fondu(salle(b, 0.12, 0.72, 0.2), 0.001, 0.12); }
/** La cloche de l'entrée, agitée au bout de sa corde. */
function clochePorte() { const b = buf(1.7); for (let i = 0; i < 7; i++) ajouter(b, cloche(i % 2 ? 1045 : 988, 1.0, [[1, 1, 0.9], [2.32, 0.6, 0.6], [3.7, 0.3, 0.4], [5.3, 0.14, 0.25]], 0.34, { frappe: 0.3, brillance: 7000 }), i * 0.088, 0.62 - 0.05 * i); return fondu(salle(b, 0.22, 0.8, 0.4), 0.001, 0.4); }
function porte() { const b = buf(1.3), r = rng(G + 520); ajouter(b, clic(G + 521, 1300, 0.9, 0.012), 0); ajouter(b, bois(190, 0.7, G + 522, 0.05), 0.03); for (let t = 0.08; t < 0.55; t += 0.019) ajouter(b, osc(0.035, () => 210 + 190 * (t / 0.55) + 26 * r(), (x) => att(x, 0.0012) * expo(x, 0.01) * 0.36 * arc(t, 0.6)), t); ajouter(b, bande(0.8, G + 523, (t) => 420 + 700 * arc(t, 0.8), 0.8, (t) => arc(t, 0.8, 1.2) * 0.7), 0.15); return fondu(b, 0.001, 0.2); }
function valise() { const b = buf(0.7); ajouter(b, coup(82, 70, 0.08, 1.0, 0.4), 0); ajouter(b, bois(150, 0.7, G + 530, 0.06), 0); ajouter(b, froisse(0.3, G + 531, 900, 0.5), 0.02); ajouter(b, clic(G + 532, 2300, 0.35, 0.006), 0.1); return fondu(b, 0.001, 0.12); }
const page = (g: number) => { const b = buf(0.42); ajouter(b, bande(0.28, g, (t) => 2300 + 1900 * (t / 0.28), 0.9, (t) => arc(t, 0.28, 1.2) * 0.9 * (0.7 + 0.3 * Math.sin(TAU * 53 * t))), 0); ajouter(b, clic(g + 1, 3000, 0.4, 0.004), 0.24); return fondu(b, 0.003, 0.08); };
/** Onze ans de calendrier qui s'envolent, page après page, de plus en plus vite. */
function feuilles() { const b = buf(3.2); for (let i = 0; i < 11; i++) ajouter(b, page(G + 540 + i * 3), 0.27 * i, 0.55 + 0.04 * i); ajouter(b, bande(3.0, G + 580, (t) => 700 + 400 * Math.sin(TAU * 0.55 * t), 0.8, (t) => arc(t, 3.0, 0.8) * 0.22), 0); return fondu(b, 0.004, 0.2); }
function photo() { const b = buf(2.0); [[74, 0], [81, 0.26]].forEach(([m, t]) => ajouter(b, cloche(mf(m), 1.5, PARTIELS_CHAUDE, 0.6, { frappe: 0.04 }), t, 0.5)); ajouter(b, bande(0.2, G + 590, () => 2600, 1, (t) => arc(t, 0.2) * 0.3), 0); return fondu(salle(b, 0.45, 0.86, 0.5), 0.001, 0.5); }

// ------------------------------------------------------------------ Les émotions
/** On t'oublie : la note se dégonfle, l'air est aspiré. */
function oubli() { const d = 1.5, b = buf(d); ajouter(b, osc(1.3, (t) => mf(76) * (1 - 0.42 * li(t / 1.2)), (t) => att(t, 0.02) * expo(t, 0.45) * 0.5, (p) => Math.sin(p) + 0.25 * Math.sin(2 * p)), 0); ajouter(b, bande(1.3, G + 600, (t) => 1900 - 1500 * li(t / 1.1), 1.0, (t) => att(t, 0.3) * expo(Math.max(0, t - 0.4), 0.35) * 0.55), 0); return fondu(salle(b, 0.4, 0.85, 0.4), 0.004, 0.4); }
function vide() { const b = buf(3.4); ajouter(b, nappe([mf(53), mf(60), mf(69)], 2.2, { att: 0.9, rel: 1.1, coupe: 800, vol: 0.5, graine: G + 610 }), 0); return fondu(salle(b, 0.5, 0.88, 0.4), 0.2, 0.8); }
/** Ils hésitent : deux battements, une corde grave qui tremble. */
function hesite() { const b = buf(1.5); ajouter(b, osc(1.3, (t) => 98 + 1.5 * Math.sin(TAU * 6 * t), (t) => arc(t, 1.3, 0.9) * 0.4 * (0.75 + 0.25 * Math.sin(TAU * 9 * t)), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); ajouter(b, coup(56, 36, 0.09, 0.8), 0.18); ajouter(b, coup(50, 30, 0.1, 0.6), 0.42); return fondu(b, 0.02, 0.2); }
const coeur = () => { const b = buf(0.8); ajouter(b, coup(58, 40, 0.09, 1.0), 0); ajouter(b, coup(50, 32, 0.1, 0.75), 0.23); return fondu(b, 0.002, 0.15); };
function larme() { const b = buf(0.9); ajouter(b, osc(0.22, (t) => 600 + 860 * (t / 0.22) ** 2, (t) => att(t, 0.004) * expo(t, 0.06) * 0.5), 0); ajouter(b, cloche(mf(86), 0.7, PARTIELS_CHAUDE, 0.28, { frappe: 0.03 }), 0.05, 0.25); return fondu(salle(b, 0.4, 0.84, 0.4), 0.002, 0.2); }
/** Motif original des deux frères : question, réponse. */
function notes() { const b = buf(2.6); [[69, 0], [74, 0.3], [72, 0.86], [77, 1.16]].forEach(([m, t]) => ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.7, { frappe: 0.04 }), t, 0.46)); return fondu(salle(b, 0.45, 0.86, 0.6), 0.001, 0.7); }
function etreinte() { const b = buf(2.2); ajouter(b, froisse(0.5, G + 620, 800, 1.0), 0); ajouter(b, coup(76, 44, 0.12, 0.7, 0.5), 0.06); for (const t of [0.62, 0.86, 1.1]) { ajouter(b, coup(120, 50, 0.04, 0.45, 0.2), t); ajouter(b, bruit(0.08, G + 621 + t * 10, () => 600, (x) => att(x, 0.003) * expo(x, 0.018) * 0.45), t); } ajouter(b, nappe([mf(57), mf(62), mf(66), mf(69)], 1.0, { att: 0.35, rel: 0.7, coupe: 1700, vol: 0.4, graine: G + 625 }), 0); return fondu(b, 0.005, 0.4); }

// ------------------------------------------------------------------ L'effet : tous les fils de la ville sautent
function montee() { const d = 1.6, b = buf(d); ajouter(b, riser(d), 0, 0.7); ajouter(b, osc(d, (t) => 98 * 2 ** (1.4 * (t / d) ** 1.4), (t) => (t / d) ** 2 * 0.5, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); return fondu(b, 0.02, 0.006); }
/** Des dizaines de prises qui sautent l'une après l'autre, du plus près au plus loin. */
function detache() { const b = buf(1.5), r = rng(G + 640); for (let i = 0; i < 30; i++) { const k = i / 30, t = 1.1 * k ** 1.2 + 0.01 * r(); ajouter(b, clic(G + 641 + i, 1400 + 1900 * r(), 0.75 * (1 - 0.6 * k), 0.006), t); ajouter(b, plastique(380 + 400 * r(), 0.5 * (1 - 0.65 * k), G + 700 + i, 0.02), t); } return fondu(salle(b, 0.25, 0.82, 0.4), 0.001, 0.25); }
/** Le grand saut : une gerbe de ressorts accordés, un souffle, un accord large. */
function ressorts() {
  const b = buf(4.4), r = rng(G + 740), g = [50, 57, 62, 66, 69, 74, 78, 81, 86]; ajouter(b, coup(46, 90, 0.4, 1.1, 1.6), 0); ajouter(b, bande(1.8, G + 741, (t) => 420 + 2600 * li(t / 0.7), 0.8, (t) => att(t, 0.02) * expo(t, 0.55) * 1.0), 0);
  for (let i = 0; i < 26; i++) ajouter(b, boing(mf(g[Math.floor(r() * 9)] - 5), 0.5 + 0.4 * r(), G + 750 + i * 9, 0.42 * (1 - i / 34)), 0.9 * (i / 26) ** 0.8 + 0.02 * r()); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(69), mf(74)], 2.2, { att: 0.08, rel: 1.8, coupe: 2600, vol: 0.75, graine: G + 742 }), 0.03);
  [74, 78, 81, 86, 90].forEach((m, i) => ajouter(b, cloche(mf(m), 2.4, PARTIELS_CHAUDE, 0.9, { frappe: 0.05 }), 0.06 + 0.09 * i, 0.26)); return fondu(salle(b, 0.35, 0.87, 0.7), 0.001, 1.1);
}
/** Les tire-bouchons tournent au ralenti : sifflements souples qui montent et se croisent. */
function spirales() { const d = 3.2, b = buf(d), r = rng(G + 1000); for (let i = 0; i < 9; i++) { const f = mf([62, 66, 69, 74, 78, 81, 69, 74, 66][i]), t0 = 0.14 * i, l = 1.6 + 0.6 * r(), v = 3 + 2.4 * r(); ajouter(b, osc(l, (t) => f * (1 + 0.035 * Math.sin(TAU * v * t) + 0.05 * (t / l)), (t) => arc(t, l, 1.2) * 0.15 * (0.6 + 0.4 * Math.sin(TAU * v * t)), (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), t0); } ajouter(b, aigu(d - 0.3, G + 1001, (t) => arc(t, d - 0.3) * 0.12), 0); return fondu(salle(b, 0.45, 0.87, 0.6), 0.02, 0.8); }
/** Les fils retombent : petites spires qui rebondissent un peu partout. */
function pluie() { const b = buf(2.8), r = rng(G + 1010); for (let i = 0; i < 34; i++) ajouter(b, boing(260 + 520 * r(), 0.14 + 0.1 * r(), G + 1011 + i * 9, 0.2 + 0.14 * r()), 2.3 * (i / 34) ** 0.8 + 0.04 * r()); return fondu(salle(b, 0.25, 0.8, 0.4), 0.004, 0.4); }
/** La rue s'étonne, se reconnaît, rit : des voyelles, aucun mot. */
function foule() { const b = buf(2.6), r = rng(G + 1400); for (let i = 0; i < 12; i++) { const f = 130 + 190 * r(), t0 = 0.05 + 0.5 * r(), d = 0.7 + 0.5 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.28 * arc(t, d) + 0.012 * Math.sin(TAU * 5.4 * t)), (t) => arc(t, d, 0.9) * 0.16, (p) => Math.sin(p) + 0.6 * Math.sin(2 * p) + 0.4 * Math.sin(3 * p) + 0.2 * Math.sin(4 * p)), t0); } for (let i = 0; i < 5; i++) { const f = 210 + 180 * r(), t0 = 1.0 + 0.18 * i; for (let k = 0; k < 4; k++) ajouter(b, osc(0.09, (t) => f * (1.15 - 0.06 * k - 0.4 * t), (t) => arc(t, 0.09) * 0.16, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p)), t0 + k * 0.14); } return fondu(salle(passeBas(b, () => 2600), 0.3, 0.82, 0.4), 0.01, 0.4); }
/** Motif original de la fin : cinq notes qui se posent. */
function carillon() { const b = buf(3.4); [[74, 0], [81, 0.22], [78, 0.44], [83, 0.8], [81, 1.18]].forEach(([m, t]) => { ajouter(b, cloche(mf(m), 1.9, PARTIELS_CHAUDE, 0.8, { frappe: 0.06 }), t, 0.5); ajouter(b, cloche(mf(m - 12), 1.6, PARTIELS_CHAUDE, 0.6, { frappe: 0.04 }), t, 0.22); }); return fondu(salle(b, 0.4, 0.86, 0.6), 0.001, 0.9); }
const whoosh = () => fondu(bande(0.55, G + 1500, (t) => 450 + 1700 * arc(t, 0.55), 0.9, (t) => arc(t, 0.55, 1.6)), 0.01, 0.1);

// ------------------------------------------------------------------ Boucles (8 s)
const boucle = (f: (b: Float32Array) => void) => { const b = buf(8); f(b); return b; };
/** La rue entière au téléphone : un murmure sans mot, l'air froid, des spires qui se balancent. */
const rue = () => boucle((b) => { dansBoucle(b, periodique(murmure(8, G + 1510, 14), (x) => passeBas(x, () => 1500)), 0, 0.8); dansBoucle(b, vent(8, G + 1511, 420), 0, 0.4); [0.8, 2.6, 4.9, 6.7].forEach((t, i) => dansBoucle(b, boing(210 + 40 * i, 0.4, G + 1520 + i * 9, 0.06), t)); });
/** La cuisine : le frigo, la pendule. */
const cuisine = () => boucle((b) => { dansBoucle(b, periodique(vent(8, G + 1560, 220), (x) => passeBas(x, () => 360)), 0, 0.7); for (let i = 0; i < 8; i++) dansBoucle(b, clic(G + 1561 + (i % 2), i % 2 ? 1900 : 2300, 0.2, 0.004), i + 0.12); });
const douche = () => boucle((b) => { const v = periodique(vent(8, G + 1570, 2400), (x) => passeHaut(x, 900)); dansBoucle(b, v, 0, 1); const r = rng(G + 1571); for (let i = 0; i < 90; i++) dansBoucle(b, osc(0.03, () => 900 + 1500 * r(), (t) => arc(t, 0.03) * 0.09), 8 * r()); });
const nuit = () => boucle((b) => { dansBoucle(b, periodique(vent(8, G + 1580, 280), (x) => passeBas(x, () => 480)), 0, 0.8); for (let i = 0; i < 4; i++) dansBoucle(b, clic(G + 1581 + (i % 2), 1700, 0.1, 0.004), i * 2 + 0.4); dansBoucle(b, bois(150, 0.08, G + 1585, 0.06), 3.1); });
/** Dans le fil : un grésillement tiède, et quelqu'un qui respire. */
const fil = () => boucle((b) => { dansBoucle(b, periodique(vent(8, G + 1590, 1300), (x) => passeHaut(passeBas(x, () => 2300), 400)), 0, 0.35); dansBoucle(b, souffle(), 0.6, 0.5); dansBoucle(b, souffle(), 4.6, 0.45); });
/** Dimanche midi : pièce claire, petits oiseaux inventés, couverts lointains. */
const dimanche = () => boucle((b) => { dansBoucle(b, periodique(vent(8, G + 1600, 300), (x) => passeBas(x, () => 500)), 0, 0.5); const r = rng(G + 1601); [0.7, 2.4, 4.6, 6.6].forEach((t, i) => { for (let k = 0; k < 2 + (i % 3); k++) { const f = 2400 + 800 * r(), d = 0.07 + 0.05 * r(); dansBoucle(b, osc(d, (x) => f * (1 + 0.16 * Math.sin((Math.PI * x) / d)), (x) => arc(x, d) * 0.07), t + k * 0.14); } }); dansBoucle(b, couverts(), 1.4, 0.1); dansBoucle(b, couverts(), 5.3, 0.08); });

export function genererCombine(dir: string) {
  const S = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  S("boing-1", boing(260, 0.6, G)); S("boing-2", boing(340, 0.5, G + 9)); S("boing-3", boing(200, 0.75, G + 18)); S("tire", tire()); S("traine", traine()); S("enroule", enroule());
  S("claque", claque(), 0.78); S("raccroche", raccroche()); S("raccroche-deux", raccrocheDeux(), 0.78); S("decroche", decroche()); S("leve", leve()); S("scotch", scotch()); S("voix-fil", voixFil()); S("souffle", souffle()); S("tonalite", tonalite()); S("vibre", vibre());
  S("ronfle", ronfle()); S("ronfle-2", ronfle(7)); S("bulle", bulle()); S("bulle-pop", pop()); S("plouf", plouf()); S("savon", savon()); S("couette", couette()); S("berce", berce()); S("bebe", bebe());
  S("panneau", panneau()); S("pas-neige", pas(4, 0.42, G + 360, true)); S("pas-maison", pas(4, 0.2, G + 400, false)); S("pas-nus", pasNus()); S("corde", corde()); S("aboie", aboie()); S("poignee", poignee()); S("mesure-1", baton(74, G + 470)); S("mesure-2", baton(76, G + 471));
  S("assiette", assiette()); S("chaise", chaise()); S("couverts", couverts()); S("cloche-porte", clochePorte()); S("porte", porte()); S("valise", valise()); S("page", page(G + 535)); S("feuilles", feuilles()); S("photo", photo());
  S("oubli", oubli()); S("vide", vide()); S("hesite", hesite()); S("coeur", coeur()); S("larme", larme()); S("notes", notes()); S("etreinte", etreinte());
  S("montee", montee()); S("detache", detache()); S("ressorts", ressorts(), 0.8); S("spirales", spirales()); S("pluie", pluie()); S("foule", foule()); S("carillon", carillon()); S("whoosh", whoosh());
  S("rue", rue()); S("cuisine", cuisine()); S("douche", douche()); S("nuit", nuit()); S("fil", fil()); S("dimanche", dimanche());
}
