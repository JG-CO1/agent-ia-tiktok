/**
 * Bruitages du lieu « retour » de la longue du cimetière : 100 % synthétisés, déterministes, aucun échantillon externe, AUCUNE voix (le rire de la dame n'est pas joué : ce sont les moineaux qui
 * s'envolent). Écrits dans video/public/sfx/longuecimetiere-retour/ par `genererLonguecimetiereRetour(dir)`. Les cloches et l'onde qui se pose viennent du socle (`synth-longuecimetiere.ts`).
 */
import { buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, ecrireSfx } from "./synth-numbers";
import { boucle, humide, osc } from "./synth-longuecimetiere";

const D = 8.4; // boucle de 8 s + 0,4 s de recouvrement
const cloche = (t: number, dur: number, p = 1.4): number => Math.sin((Math.PI * Math.min(1, Math.max(0, t / dur)))) ** p;
const vent = (seed: number, f: number, k: number, vite = 0.5): Float32Array => bruit(D, seed, (t) => f * (1 + 0.45 * Math.sin(t * vite + 1) + 0.2 * Math.sin(t * vite * 2.7)), (t) => k * (0.65 + 0.35 * Math.sin(t * vite * 1.6 + 2)));
function siffle(f: number, n: number, g: number): Float32Array { const b = buf(n * 0.15 + 0.2); for (let i = 0; i < n; i++) ajouter(b, osc(0.11, (t) => f * (1 + 0.14 * Math.sin(t * 46 + i) - 0.8 * t + 0.04 * i), (t) => att(t, 0.012) * lisse((0.11 - t) / 0.05) * g), i * 0.15); return b; }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
/** Le matin d'or au cimetière : moineaux, un filet d'air. */
function ambMatin(): Float32Array { const b = buf(D), r = rng(71001); ajouter(b, vent(71002, 280, 0.24, 0.4), 0); for (let i = 0; i < 20; i++) ajouter(b, siffle(2500 + 1900 * r(), 2 + Math.floor(r() * 3), 0.05 + 0.1 * r()), r() * 7.4); return boucle(humide(b, 0.2, 0).subarray(0, b.length)); }
/** Le jour derrière la chapelle : lierre qui bruisse, abeilles, un merle. */
function ambJour(): Float32Array { const b = buf(D), r = rng(71101); ajouter(b, vent(71102, 380, 0.24, 0.6), 0); for (let i = 0; i < 46; i++) ajouter(b, bande(0.09, 71110 + i, () => 2300 + r() * 2800, 1.6, (t) => att(t, 0.006) * expo(t, 0.02)), r() * 8.1, 0.06 + 0.1 * r()); for (const [t0, f] of [[0.8, 214], [4.6, 232]]) ajouter(b, osc(2.4, (t) => f * (1 + 0.05 * Math.sin(t * 5)), (t) => cloche(t, 2.4, 2) * 0.05 * (0.7 + 0.3 * Math.sin(t * 130))), t0); for (let i = 0; i < 7; i++) ajouter(b, siffle(1700 + 900 * r(), 3 + Math.floor(r() * 3), 0.1 + 0.07 * r()), 0.4 + r() * 6.6); return boucle(b); }
/** La rue du village : la fontaine, une poule au loin, des volets. */
function ambRue(): Float32Array { const b = buf(D), r = rng(71201); ajouter(b, bruit(D, 71202, () => 1500, (t) => 0.13 * (0.8 + 0.2 * Math.sin(t * 3))), 0); for (let i = 0; i < 90; i++) { const f = 700 + 900 * r(); ajouter(b, osc(0.05, (t) => f + 2200 * t, (t) => att(t, 0.004) * expo(t, 0.012) * 0.16), r() * 8.2); } for (let i = 0; i < 6; i++) ajouter(b, siffle(2600 + 1200 * r(), 2, 0.08), r() * 7); return boucle(b); }
/** Le soir d'or devant la maison : grillons rares, l'air est immobile. */
function ambSoir(): Float32Array { const b = buf(D), r = rng(71301); ajouter(b, bruit(D, 71302, () => 240, () => 0.1), 0); for (let t0 = 0.1; t0 < D - 0.4; t0 += 0.86) for (let i = 0; i < 4; i++) ajouter(b, osc(0.03, () => 3900, (t) => Math.sin((Math.PI * t) / 0.03) * 0.045), t0 + i * 0.045); for (let i = 0; i < 9; i++) ajouter(b, siffle(2100 + 1300 * r(), 2 + Math.floor(r() * 2), 0.08), r() * 7); return boucle(b); }

// ------------------------------------------------------------------ La dame du banc
function pas(seed: number, g: number, k = 1): Float32Array { const b = buf(0.3), r = rng(seed); ajouter(b, osc(0.12, (t) => (98 - 220 * t) * k, (t) => att(t, 0.004) * expo(t, 0.03) * 0.55), 0); ajouter(b, bruit(0.2, seed + 1, () => (g ? 2700 : 950), (t) => att(t, 0.006) * expo(t, 0.045) * 0.6), 0); if (g) for (let i = 0; i < 12; i++) ajouter(b, bande(0.02, seed + 5 + i, () => 2300 + r() * 2800, 2, (t) => expo(t, 0.004)), 0.01 + r() * 0.13, 0.34); return fondu(b, 0.002, 0.06); }
/** Une main prise dans deux mains : laine et peau, deux touches feutrées. */
function mains(): Float32Array { const dur = 0.7, b = buf(dur); for (const [t0, g] of [[0.02, 0.8], [0.22, 0.6]]) { ajouter(b, osc(0.12, (t) => 170 - 300 * t, (t) => att(t, 0.006) * expo(t, 0.03) * g), t0); ajouter(b, bruit(0.3, 72002 + Math.round(t0 * 50), () => 1100, (t) => att(t, 0.02) * expo(t, 0.07) * g * 0.7), t0); } return fondu(b, 0.004, 0.15); }
function etoffe(seed: number, dur: number): Float32Array { const b = buf(dur); ajouter(b, bruit(dur, seed, (t) => 850 + 700 * Math.sin((Math.PI * t) / dur), (t) => cloche(t, dur) * 0.7), 0); return fondu(b, 0.02, 0.12); }
/** Le cadre du portrait : petit choc de bois contre la broche. */
function cadre(): Float32Array { const b = buf(0.4); for (const [f, g] of [[620, 0.6], [1480, 0.28], [2700, 0.12]]) ajouter(b, osc(0.3, () => f, (t) => att(t, 0.001) * expo(t, 0.03) * g), 0.01); ajouter(b, bruit(0.2, 72102, () => 1500, (t) => att(t, 0.004) * expo(t, 0.05) * 0.5), 0.01); return fondu(b, 0.001, 0.1); }
/** De l'air : elle prend son souffle (aucune voix). */
function souffle(): Float32Array { const b = buf(0.8); ajouter(b, bande(0.7, 72202, (t) => 900 + 1500 * t, 1.1, (t) => lisse(t / 0.45) * lisse((0.7 - t) / 0.14) * 0.6), 0.02); return fondu(b, 0.01, 0.15); }
/** La cloche s'arrête net : le bronze étouffé, la chaînette qui se tend, puis un creux. */
function arret(): Float32Array { const b = buf(0.6); for (const [m, g, d] of [[1, 0.7, 0.05], [2.0, 0.4, 0.035], [2.5, 0.3, 0.025]]) ajouter(b, osc(0.3, () => 587.33 * m, (t) => att(t, 0.001) * expo(t, d) * g), 0); ajouter(b, osc(0.16, (t) => 150 - 200 * t, (t) => att(t, 0.003) * expo(t, 0.04) * 0.7), 0); for (let i = 0; i < 5; i++) ajouter(b, bande(0.03, 72310 + i, () => 3600 + 300 * i, 6, (t) => expo(t, 0.006)), 0.03 + 0.035 * i, 0.4); return fondu(b, 0.001, 0.2); }
/** Une bande de moineaux décolle du mur : battements serrés qui s'éloignent. */
function moineaux(): Float32Array { const dur = 1.9, b = buf(dur), r = rng(72401); for (let i = 0; i < 74; i++) { const u = r(), t0 = 1.6 * u * u; ajouter(b, bruit(0.06, 72410 + i, () => 1300 + 900 * r(), (t) => att(t, 0.008) * expo(t, 0.014)), t0, (0.24 + 0.4 * r()) * (1 - 0.75 * u)); } for (let i = 0; i < 9; i++) ajouter(b, siffle(3000 + 1500 * r(), 2, 0.16), 0.05 + 1.2 * r()); return fondu(b, 0.003, 0.4); }
/** Des paillettes d'or qui montent : la joie, sans mélodie. */
function eclat(): Float32Array { const dur = 1.8, b = buf(dur), r = rng(72501); for (let i = 0; i < 34; i++) { const u = i / 34, f = [1175, 1397, 1568, 1976, 2349, 2794, 3136][Math.min(6, Math.floor(u * 5 + 2 * r()))]; ajouter(b, osc(0.5, () => f, (t) => att(t, 0.003) * expo(t, 0.09) * 0.15), 0.02 + 1.1 * u); } return fondu(humide(b, 0.4, 0.2), 0.004, 0.5); }
/** Loquet, gonds, clochette de porte. */
function porte(): Float32Array { const dur = 1.3, b = buf(dur); for (const t0 of [0.02, 0.09]) { ajouter(b, osc(0.08, () => 380, (t) => att(t, 0.001) * expo(t, 0.014)), t0, 0.6); ajouter(b, bande(0.05, 72600 + Math.round(t0 * 100), () => 2500, 4, (t) => expo(t, 0.01)), t0, 0.6); } ajouter(b, osc(0.4, (t) => 300 + 190 * t + 14 * Math.sin(t * 80), (t) => cloche(t, 0.4) * (0.5 + 0.5 * Math.sin(t * 330)) * 0.22), 0.15); ajouter(b, bruit(0.5, 72611, () => 420, (t) => cloche(t, 0.5) * 0.34), 0.13); for (const [t0, f] of [[0.24, 2093], [0.36, 2637], [0.5, 2093]]) ajouter(b, osc(0.5, () => f, (t) => att(t, 0.001) * expo(t, 0.11) * 0.2), t0); return fondu(b, 0.001, 0.3); }

// ------------------------------------------------------------------ Aujourd'hui
/** Le ciseau dans la pierre : le bois du maillet, l'acier, les éclats qui tombent. */
function burin(seed: number, k: number): Float32Array { const b = buf(0.6), r = rng(seed); ajouter(b, osc(0.09, (t) => 260 * k - 600 * t, (t) => att(t, 0.001) * expo(t, 0.02)), 0, 0.7); for (const [f, g, d] of [[2350, 0.5, 0.05], [3890, 0.3, 0.035], [5600, 0.14, 0.02]]) ajouter(b, osc(0.3, () => f * k, (t) => att(t, 0.0008) * expo(t, d) * g), 0.002); ajouter(b, bruit(0.08, seed + 2, () => 3400, (t) => expo(t, 0.012)), 0, 0.6); for (let i = 0; i < 12; i++) ajouter(b, bande(0.03, seed + 10 + i, () => 1500 + 2300 * r(), 2, (t) => expo(t, 0.005)), 0.12 + 0.34 * r(), 0.1 + 0.16 * r()); return fondu(b, 0.0008, 0.12); }
/** La paume se pose à plat sur la pierre, puis glisse d'un doigt. */
function paume(): Float32Array { const b = buf(0.8); ajouter(b, osc(0.14, (t) => 150 - 260 * t, (t) => att(t, 0.005) * expo(t, 0.035)), 0.01, 0.8); ajouter(b, bruit(0.2, 73102, () => 1900, (t) => att(t, 0.005) * expo(t, 0.03) * 0.6), 0.01); ajouter(b, bande(0.5, 73103, (t) => 2400 - 700 * t, 1.2, (t) => cloche(t, 0.5, 2) * 0.2), 0.2); return fondu(b, 0.003, 0.15); }
/** Une saison passe : un souffle, et ce qu'elle laisse (`q` 0 : grillons, 1 : feuilles, 2 : neige qui étouffe). */
function saison(q: 0 | 1 | 2): Float32Array { const dur = 0.75, b = buf(dur), r = rng(73200 + q); ajouter(b, bande(0.55, 73210 + q, (t) => [1500, 1000, 600][q] * (0.6 + 1.2 * cloche(t, 0.55)), 0.9, (t) => cloche(t, 0.55, 1.6) * 0.6), 0); if (q === 0) for (let i = 0; i < 10; i++) ajouter(b, osc(0.03, () => 4300, (t) => Math.sin((Math.PI * t) / 0.03) * 0.2), 0.15 + 0.05 * i + (i > 4 ? 0.06 : 0)); if (q === 1) for (let i = 0; i < 24; i++) ajouter(b, bande(0.07, 73230 + i, () => 2000 + 3000 * r(), 1.5, (t) => att(t, 0.004) * expo(t, 0.016)), 0.1 + 0.5 * r(), 0.4); if (q === 2) for (let i = 0; i < 9; i++) ajouter(b, osc(0.3, () => 2637 + 520 * (i % 3), (t) => att(t, 0.003) * expo(t, 0.07) * 0.09), 0.1 + 0.05 * i); return fondu(b, 0.01, 0.15); }
/** La brouette sur le gravier : la roue qui couine une fois par tour, la tôle qui tremble. */
function brouette(): Float32Array { const dur = 1.5, b = buf(dur), r = rng(73301); ajouter(b, bruit(dur, 73302, () => 1700, (t) => lisse(t / 0.1) * lisse((dur - t) / 0.3) * 0.34 * (0.7 + 0.3 * Math.sin(t * 23))), 0); for (const t0 of [0.12, 0.64, 1.12]) ajouter(b, osc(0.24, (t) => 1500 + 420 * Math.sin((Math.PI * t) / 0.24), (t) => cloche(t, 0.24) * 0.2), t0); for (let i = 0; i < 26; i++) ajouter(b, bande(0.05, 73310 + i, () => 700 + 900 * r(), 5, (t) => expo(t, 0.012)), r() * 1.25, 0.14 + 0.2 * r()); return fondu(b, 0.02, 0.25); }
/** Les pieds de la brouette se posent. */
function pieds(): Float32Array { const b = buf(0.5); for (const [t0, g] of [[0, 1], [0.05, 0.7]]) { ajouter(b, osc(0.2, (t) => 190 - 200 * t, (t) => att(t, 0.002) * expo(t, 0.04) * g), t0); ajouter(b, bande(0.2, 73402 + Math.round(t0 * 100), () => 1150, 7, (t) => expo(t, 0.05) * g * 0.6), t0); ajouter(b, bruit(0.12, 73410 + Math.round(t0 * 100), () => 2600, (t) => expo(t, 0.03) * g * 0.5), t0); } return fondu(b, 0.001, 0.15); }
/** Le talon tape le paillasson : sourd, puis les mottes roulent. */
function talon(seed: number): Float32Array { const b = buf(0.8), r = rng(seed); ajouter(b, osc(0.16, (t) => 128 - 240 * t, (t) => att(t, 0.003) * expo(t, 0.04)), 0, 0.9); ajouter(b, bruit(0.2, seed + 1, () => 1400, (t) => att(t, 0.004) * expo(t, 0.05)), 0, 0.6); for (let i = 0; i < 24; i++) ajouter(b, bande(0.05, seed + 5 + i, () => 500 + 1100 * r(), 1.3, (t) => att(t, 0.001) * expo(t, 0.012)), 0.08 + 0.5 * r() * r(), 0.16 + 0.26 * r()); return fondu(b, 0.002, 0.15); }
/** Passage d'un plan à l'autre : un souffle d'air. */
function passage(seed: number, dur: number, f: number): Float32Array { const b = buf(dur); ajouter(b, bande(dur, seed, (t) => f * (0.6 + 1.1 * Math.sin((Math.PI * t) / dur)), 0.8, (t) => cloche(t, dur, 1.6) * 0.7), 0); return fondu(b, 0.02, 0.15); }

export function genererLonguecimetiereRetour(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.6) => ecrireSfx(dir, n, b, p);
  w("amb-matin", ambMatin(), 0.45); w("amb-jour", ambJour(), 0.45); w("amb-rue", ambRue(), 0.45); w("amb-soir", ambSoir(), 0.42);
  w("pas-1", pas(72501, 1)); w("pas-2", pas(72531, 1)); w("pas-3", pas(72561, 0)); w("petit-1", pas(72591, 1, 1.5), 0.55); w("petit-2", pas(72621, 1, 1.6), 0.55);
  w("mains", mains()); w("etoffe-1", etoffe(72701, 0.45)); w("etoffe-2", etoffe(72702, 0.8)); w("cadre", cadre(), 0.5); w("souffle", souffle(), 0.5); w("arret", arret(), 0.7); w("moineaux", moineaux()); w("eclat", eclat(), 0.5); w("porte", porte(), 0.7);
  w("burin-1", burin(73001, 1), 0.7); w("burin-2", burin(73041, 1.05), 0.7); w("paume", paume()); w("saison-1", saison(0)); w("saison-2", saison(1)); w("saison-3", saison(2)); w("brouette", brouette()); w("pieds", pieds(), 0.7); w("talon-1", talon(73501), 0.7); w("talon-2", talon(73541), 0.7);
  w("passage-1", passage(73601, 0.55, 900), 0.5); w("passage-2", passage(73602, 0.9, 520), 0.5);
}
