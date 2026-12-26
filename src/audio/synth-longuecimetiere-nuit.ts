/**
 * Bruitages du lieu « nuit » de la longue du cimetière : 100 % synthétisés, déterministes, aucun échantillon externe, AUCUNE voix, aucune musique. Générés par
 * `npx tsx scripts/gen-sfx-longuecimetiere-nuit.ts` dans video/public/sfx/longuecimetiere-nuit/. Les cloches et l'onde qui se pose viennent du socle (`synth-longuecimetiere.ts`).
 */
import { buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, ecrireSfx } from "./synth-numbers";
import { boucle, humide, osc } from "./synth-longuecimetiere";

const D = 8.4; // boucle de 8 s + 0,4 s de recouvrement
const clip = (t: number, dur: number, a: number, s: number): number => lisse(t / a) * lisse((dur - t) / s);
const dos = (t: number, dur: number, p = 1.4): number => Math.max(0, Math.sin((Math.PI * t) / dur)) ** p;
/** Vent : souffle grave qui respire. */
const vent = (seed: number, f: number, k: number, vite = 0.5): Float32Array => bruit(D, seed, (t) => f * (1 + 0.45 * Math.sin(t * vite + 1) + 0.2 * Math.sin(t * vite * 2.7)), (t) => k * (0.65 + 0.35 * Math.sin(t * vite * 1.6 + 2)));
function oiseau(f: number, n: number, g: number): Float32Array { const b = buf(n * 0.16 + 0.2); for (let i = 0; i < n; i++) ajouter(b, osc(0.12, (t) => f * (1 + 0.16 * Math.sin(t * 40 + i) - 0.9 * t), (t) => att(t, 0.012) * lisse((0.12 - t) / 0.05) * g), i * 0.16); return b; }
function feuilles(b: Float32Array, seed: number, n: number, g: number): void { const r = rng(seed); for (let i = 0; i < n; i++) ajouter(b, bande(0.09, seed + i, () => 2200 + r() * 3200, 1.6, (t) => att(t, 0.006) * expo(t, 0.02)), r() * (D - 0.2), g * (0.3 + 0.7 * r())); }
/** Grillons d'automne, rares et lointains. */
function grillons(b: Float32Array, g: number, n = 2): void { for (let v = 0; v < n; v++) { const f = 3500 + 520 * v, p = 0.78 + 0.13 * v; for (let t0 = 0.1 + 0.2 * v; t0 < D - 0.4; t0 += p) for (let i = 0; i < 3; i++) ajouter(b, osc(0.03, () => f, (t) => Math.sin((Math.PI * t) / 0.03) * g * (1 - 0.3 * v)), t0 + i * 0.05); } }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
/** Minuit : air froid, grillons rares, une chouette très loin (deux notes soufflées, sans voix). */
function ambNuit(): Float32Array { const b = buf(D); ajouter(b, vent(71002, 210, 0.34, 0.35), 0); grillons(b, 0.05); for (const [t0, f] of [[2.1, 392], [2.62, 370]]) ajouter(b, humide(osc(0.36, (t) => f * (1 + 0.02 * Math.sin(t * 34)), (t) => dos(t, 0.36, 1) * 0.055), 0.6, 0), t0); return boucle(b); }
/** La brume de près : un souffle feutré, tout près de l'oreille. */
function ambBrume(): Float32Array { const b = buf(D); ajouter(b, vent(71102, 330, 0.5, 0.6), 0); ajouter(b, bande(D, 71103, (t) => 760 + 160 * Math.sin(t * 0.7), 1.2, (t) => 0.13 * (0.6 + 0.4 * Math.sin(t * 0.9))), 0); return boucle(b); }
/** Le petit carré, contre le mur : presque rien ; une goutte, le lierre qui bouge. */
function ambCarre(): Float32Array { const b = buf(D), r = rng(71201); ajouter(b, vent(71202, 180, 0.24, 0.3), 0); feuilles(b, 71210, 26, 0.1); for (const t0 of [1.7, 5.3]) ajouter(b, osc(0.08, (t) => 1250 + 2600 * t, (t) => att(t, 0.002) * expo(t, 0.014) * 0.14), t0 + 0.2 * r()); return boucle(b); }
/** La cuisine jaune : la marmite, l'horloge, les oiseaux derrière la vitre. */
function ambCuisine(): Float32Array { const b = buf(D), r = rng(71301); ajouter(b, bruit(D, 71302, () => 420, (t) => 0.14 * (0.7 + 0.3 * Math.sin(t * 2.3))), 0); for (let i = 0; i < 70; i++) { const f = 240 + 260 * r(); ajouter(b, osc(0.07, (t) => f + 1700 * t, (t) => att(t, 0.004) * expo(t, 0.016) * 0.16), r() * 8); } for (let i = 0; i < 8; i++) ajouter(b, bande(0.03, 71350 + i, () => (i % 2 ? 1900 : 2400), 6, (t) => expo(t, 0.006) * 0.4), 0.2 + i); for (let i = 0; i < 5; i++) ajouter(b, oiseau(2900 + 1200 * r(), 3, 0.04), r() * 7); return boucle(b); }
function ambPrintemps(): Float32Array { const b = buf(D), r = rng(71401); ajouter(b, vent(71402, 320, 0.2), 0); for (let i = 0; i < 18; i++) ajouter(b, oiseau(2500 + 1900 * r(), 2 + Math.floor(r() * 3), 0.07 + 0.09 * r()), r() * 7.4); return boucle(b); }
/** L'été : cigales douces, chaleur. */
function ambEte(): Float32Array { const b = buf(D); ajouter(b, vent(71502, 300, 0.14), 0); ajouter(b, bande(D, 71503, () => 5200, 5, (t) => 0.32 * (0.55 + 0.45 * Math.sin(t * 58)) * (0.6 + 0.4 * Math.sin(t * 0.9))), 0); const r = rng(71501); for (let i = 0; i < 4; i++) ajouter(b, oiseau(2700 + 900 * r(), 2, 0.06), r() * 7); return boucle(b); }
function ambAutomne(): Float32Array { const b = buf(D); ajouter(b, vent(71602, 380, 0.5, 0.8), 0); feuilles(b, 71610, 100, 0.32); return boucle(b); }
/** L'hiver : tout est feutré. */
function ambHiver(): Float32Array { const b = buf(D); ajouter(b, vent(71702, 260, 0.42, 0.5), 0); ajouter(b, bande(D, 71703, (t) => 540 + 110 * Math.sin(t), 5, (t) => 0.13 * (0.5 + 0.5 * Math.sin(t * 0.7))), 0); return boucle(b); }

// ------------------------------------------------------------------ Lui
function pas(seed: number, g: 0 | 1 | 2): Float32Array { const b = buf(0.32), r = rng(seed); ajouter(b, osc(0.12, (t) => 92 - 220 * t, (t) => att(t, 0.004) * expo(t, 0.03) * 0.6), 0); ajouter(b, bruit(0.24, seed + 1, () => [820, 2600, 1500][g], (t) => att(t, 0.008) * expo(t, g === 2 ? 0.08 : 0.05) * 0.6), 0); if (g) for (let i = 0; i < (g === 2 ? 20 : 12); i++) ajouter(b, bande(0.02, seed + 5 + i, () => (g === 2 ? 1500 : 2200) + r() * 2600, 2, (t) => expo(t, 0.005)), 0.01 + r() * (g === 2 ? 0.18 : 0.1), 0.25 + 0.4 * r()); return fondu(b, 0.002, 0.08); }
function etoffe(seed: number, dur: number): Float32Array { const b = buf(dur); ajouter(b, bruit(dur, seed, (t) => 900 + 700 * Math.sin((Math.PI * t) / dur), (t) => dos(t, dur) * 0.7), 0); return fondu(b, 0.02, 0.12); }
/** Il ramasse sa lampe : le métal racle le gravier, puis se soulève. */
function lampe(): Float32Array { const dur = 0.7, b = buf(dur), r = rng(72001); for (let i = 0; i < 14; i++) ajouter(b, bande(0.02, 72010 + i, () => 2400 + r() * 2600, 3, (t) => expo(t, 0.004)), 0.02 + r() * 0.2, 0.3 + 0.4 * r()); for (const [f, g] of [[1480, 0.4], [2650, 0.22], [4100, 0.12]]) ajouter(b, osc(0.3, () => f, (t) => att(t, 0.001) * expo(t, 0.04) * g), 0.2); ajouter(b, etoffe(72040, 0.4), 0.24, 0.5); return fondu(b, 0.002, 0.12); }
/** La lampe glisse le long de la rangée : un souffle fin, tenu. */
function glisse(): Float32Array { const dur = 3.0, b = buf(dur), g = aigu(dur, 72102, (t) => 0.05 * clip(t, dur, 0.6, 0.9)); passeHaut(g, 3800); ajouter(b, g, 0); ajouter(b, bande(dur, 72103, (t) => 700 + 260 * t, 1.1, (t) => 0.3 * clip(t, dur, 0.5, 0.9)), 0); return fondu(b, 0.05, 0.5); }
/** La brume qui s'ouvre, qui passe devant nous. */
function voile(seed: number, dur: number): Float32Array { const b = buf(dur); ajouter(b, bande(dur, seed, (t) => 420 + 700 * dos(t, dur, 1), 0.8, (t) => dos(t, dur, 1.6) * 0.8), 0); const g = aigu(dur, seed + 1, (t) => 0.05 * dos(t, dur, 2)); passeHaut(g, 3000); ajouter(b, g, 0); return fondu(b, 0.03, 0.2); }
/** Le gros châle de laine qu'on remonte. */
function chale(): Float32Array { const dur = 1.0, b = buf(dur); ajouter(b, bruit(dur, 72201, (t) => 520 + 420 * dos(t, dur, 1), (t) => dos(t, dur, 1.2) * 0.8), 0); ajouter(b, bande(0.3, 72202, () => 900, 1, (t) => dos(t, 0.3) * 0.4), 0.55); return fondu(b, 0.02, 0.2); }
/** Une respiration de sommeil : de l'air, aucune voix. */
function dort(): Float32Array { const dur = 2.2, b = buf(dur); ajouter(b, bande(1.0, 72301, (t) => 560 + 260 * t, 1.2, (t) => dos(t, 1.0) * 0.4), 0); ajouter(b, bande(1.0, 72302, (t) => 480 - 160 * t, 1.1, (t) => dos(t, 1.0) * 0.55), 1.08); return fondu(b, 0.04, 0.2); }
function genou(): Float32Array { const b = buf(0.8); ajouter(b, etoffe(72401, 0.5), 0, 0.7); ajouter(b, osc(0.16, (t) => 88 - 120 * t, (t) => att(t, 0.005) * expo(t, 0.04)), 0.42, 0.6); ajouter(b, bruit(0.3, 72403, () => 900, (t) => att(t, 0.01) * expo(t, 0.07) * 0.5), 0.42); return fondu(b, 0.01, 0.12); }

// ------------------------------------------------------------------ Les objets, un par un
/** La petite cuillère contre la soucoupe : un tintement minuscule. */
function cuillere(): Float32Array { const b = buf(1.1); for (const [f, g, d] of [[3120, 0.5, 0.16], [4710, 0.3, 0.1], [7350, 0.14, 0.05]]) { ajouter(b, osc(0.8, () => f, (t) => att(t, 0.0008) * expo(t, d) * g), 0.01); ajouter(b, osc(0.4, () => f * 1.01, (t) => att(t, 0.0008) * expo(t, d * 0.6) * g * 0.4), 0.16); } return fondu(humide(b, 0.25, 0.2), 0.0005, 0.25); }
function tiges(): Float32Array { const dur = 0.7, b = buf(dur), r = rng(72501); for (let i = 0; i < 20; i++) ajouter(b, bande(0.05, 72510 + i, () => 1700 + r() * 3000, 1.4, (t) => att(t, 0.003) * expo(t, 0.013)), r() * 0.45, 0.2 + 0.4 * r()); return fondu(b, 0.004, 0.18); }
function moufle(): Float32Array { const b = buf(0.4); ajouter(b, bruit(0.3, 72601, () => 620, (t) => att(t, 0.012) * expo(t, 0.06) * 0.8), 0); ajouter(b, osc(0.12, (t) => 130 - 200 * t, (t) => att(t, 0.005) * expo(t, 0.03) * 0.5), 0); return fondu(b, 0.004, 0.1); }
/** Le doigt dans la mousse : râpe humide, brins qui lâchent. */
function mousse(seed: number): Float32Array { const dur = 1.2, b = buf(dur), r = rng(seed); ajouter(b, bande(dur, seed + 1, (t) => 1250 + 300 * Math.sin(t * 9), 1.1, (t) => clip(t, dur, 0.08, 0.3) * (0.34 + 0.2 * Math.sin(t * 17))), 0); for (let i = 0; i < 46; i++) ajouter(b, bande(0.035, seed + 5 + i, () => 500 + r() * 1300, 1.8, (t) => att(t, 0.002) * expo(t, 0.009)), 0.05 + r() * 1.0, 0.16 + 0.3 * r()); return fondu(b, 0.02, 0.2); }
function miettes(): Float32Array { const dur = 0.8, b = buf(dur), r = rng(72801); for (let i = 0; i < 24; i++) ajouter(b, bande(0.03, 72810 + i, () => 420 + r() * 700, 1.4, (t) => att(t, 0.002) * expo(t, 0.01)), 0.6 * r(), 0.15 + 0.3 * r()); return fondu(b, 0.01, 0.2); }

// ------------------------------------------------------------------ Armand
/** La petite porte de bois : le gond gémit, longtemps, puis le loquet. */
function porte(): Float32Array { const dur = 1.7, b = buf(dur); ajouter(b, osc(1.2, (t) => 300 + 130 * Math.sin(t * 2.6) + 24 * Math.sin(t * 31), (t) => clip(t, 1.2, 0.2, 0.3) * (0.5 + 0.5 * Math.sin(t * 190)) * 0.34), 0); ajouter(b, bande(1.2, 73002, (t) => 900 + 380 * Math.sin(t * 2.6), 6, (t) => clip(t, 1.2, 0.2, 0.3) * 0.5), 0); ajouter(b, osc(0.2, (t) => 120 - 160 * t, (t) => att(t, 0.003) * expo(t, 0.04) * 0.7), 1.3); return fondu(humide(b, 0.5, 0), 0.01, 0.25); }
function anse(): Float32Array { const dur = 0.8, b = buf(dur); for (const [t0, f] of [[0.02, 1250], [0.38, 1080]]) ajouter(b, osc(0.26, (t) => f * (1 + 0.12 * Math.sin(t * 24)), (t) => dos(t, 0.26, 1) * (0.5 + 0.5 * Math.sin(t * 420)) * 0.4), t0); ajouter(b, bande(0.06, 73102, () => 2900, 6, (t) => expo(t, 0.012)), 0.64, 0.5); return fondu(b, 0.004, 0.12); }
function lanternePose(): Float32Array { const b = buf(0.8); ajouter(b, osc(0.16, (t) => 150 - 260 * t, (t) => att(t, 0.003) * expo(t, 0.035)), 0, 0.8); for (const [f, g] of [[940, 0.34], [1710, 0.24], [2900, 0.14]]) ajouter(b, osc(0.5, () => f, (t) => att(t, 0.001) * expo(t, 0.07) * g), 0.004); ajouter(b, bruit(0.2, 73201, () => 1500, (t) => att(t, 0.004) * expo(t, 0.03) * 0.5), 0); return fondu(b, 0.001, 0.2); }

// ------------------------------------------------------------------ Le moment vrai
/** Une onde d'or qui passe : souffle large, un voile de tintements. */
function onde(seed: number): Float32Array { const dur = 1.8, b = buf(dur), r = rng(seed); ajouter(b, bande(dur, seed + 1, (t) => 380 + 900 * dos(t, dur, 1), 0.9, (t) => dos(t, dur, 1.8) * 0.7), 0); for (let k = 0; k < 16; k++) { const f = [1568, 1760, 1975, 2349][k % 4]; ajouter(b, osc(0.4, () => f, (t) => att(t, 0.006) * expo(t, 0.09) * 0.07), 0.2 + r() * 1.1, 0.4 + 0.6 * r()); } return fondu(humide(b, 0.35, 0.2), 0.03, 0.4); }
/** Il gonfle la poitrine : une grande inspiration, aucune voix. */
function inspire(): Float32Array { const dur = 1.3, b = buf(dur); ajouter(b, bande(dur, 74001, (t) => 700 + 1500 * lisse(t / 1.0), 1.0, (t) => lisse(t / 0.75) * lisse((dur - t) / 0.18) * 0.8), 0); ajouter(b, etoffe(74003, 0.8), 0.25, 0.3); return fondu(b, 0.03, 0.08); }
/** Battement de cœur : deux coups sourds. */
function coeur(): Float32Array { const b = buf(0.7); for (const [t0, g] of [[0, 1], [0.22, 0.7]]) ajouter(b, osc(0.24, (t) => 64 - 60 * t, (t) => att(t, 0.01) * expo(t, 0.055) * g), t0); return fondu(b, 0.004, 0.15); }
/** Dans le silence : un seul souffle de vent, qui passe et s'en va ; quelques feuilles. */
function souffle(): Float32Array { const dur = 4.2, b = buf(dur), r = rng(74201); ajouter(b, bruit(dur, 74202, (t) => 260 + 420 * dos(t, dur, 1), (t) => dos(t, dur, 1.7) * 0.8), 0); ajouter(b, bande(dur, 74203, (t) => 620 + 240 * dos(t, dur, 1), 2.4, (t) => dos(t, dur, 2.4) * 0.22), 0); for (let i = 0; i < 34; i++) { const u = r(); ajouter(b, bande(0.08, 74210 + i, () => 2300 + r() * 2600, 1.6, (t) => att(t, 0.006) * expo(t, 0.02)), 0.6 + 2.9 * u, 0.13 * Math.sin(Math.PI * u) * (0.4 + r())); } return fondu(b, 0.2, 0.8); }
/** Passage d'un plan à l'autre : un souffle d'air. */
function passage(seed: number, dur: number, f: number): Float32Array { const b = buf(dur); ajouter(b, bande(dur, seed, (t) => f * (0.6 + 1.1 * dos(t, dur, 1)), 0.8, (t) => dos(t, dur, 1.6) * 0.7), 0); return fondu(b, 0.02, 0.15); }
/** Trois coups de râteau dans les feuilles. */
function rateau(): Float32Array { const dur = 1.2, b = buf(dur), r = rng(74401); for (let i = 0; i < 2; i++) { ajouter(b, bruit(0.45, 74402 + i, () => 2600, (t) => dos(t, 0.45, 1.3) * 0.5), i * 0.58); for (let k = 0; k < 16; k++) ajouter(b, bande(0.05, 74410 + i * 20 + k, () => 2000 + r() * 2600, 1.6, (t) => expo(t, 0.012)), i * 0.58 + r() * 0.4, 0.2 + 0.2 * r()); } return fondu(b, 0.01, 0.2); }

export function genererLonguecimetiereNuit(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.6) => ecrireSfx(dir, n, b, p);
  w("amb-nuit", ambNuit(), 0.45); w("amb-brume", ambBrume(), 0.45); w("amb-carre", ambCarre(), 0.4); w("amb-cuisine", ambCuisine(), 0.45); w("amb-printemps", ambPrintemps(), 0.45); w("amb-ete", ambEte(), 0.4); w("amb-automne", ambAutomne(), 0.45); w("amb-hiver", ambHiver(), 0.45);
  w("pas-herbe-1", pas(71801, 0)); w("pas-herbe-2", pas(71831, 0)); w("pas-allee-1", pas(71861, 1)); w("pas-allee-2", pas(71891, 1)); w("pas-neige", pas(71921, 2)); w("etoffe-1", etoffe(71951, 0.45)); w("etoffe-2", etoffe(71952, 0.85));
  w("lampe", lampe()); w("glisse", glisse(), 0.5); w("voile-1", voile(72151, 0.8), 0.55); w("voile-2", voile(72161, 1.5), 0.55); w("chale", chale()); w("dort", dort(), 0.45); w("genou", genou());
  w("cuillere", cuillere(), 0.55); w("tiges", tiges(), 0.55); w("moufle", moufle()); w("mousse-1", mousse(72701)); w("mousse-2", mousse(72761)); w("miettes", miettes(), 0.5);
  w("porte", porte(), 0.55); w("anse", anse(), 0.5); w("lanterne", lanternePose()); w("onde-1", onde(73301), 0.5); w("onde-2", onde(73401), 0.5); w("inspire", inspire(), 0.55); w("coeur", coeur(), 0.7); w("souffle", souffle(), 0.55); w("passage-1", passage(74301, 0.55, 900), 0.5); w("passage-2", passage(74302, 0.9, 520), 0.5); w("rateau", rateau(), 0.5);
}
