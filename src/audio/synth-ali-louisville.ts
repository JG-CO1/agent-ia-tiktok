/**
 * Bruitages du lieu « louisville » (Muhammad Ali, vidéo longue) : 100 % synthétisés, déterministes, AUCUN mot, AUCUNE musique. Le reste vient de la
 * boîte `synth-sportif-*` : voir `scripts/gen-sfx-ali-louisville.ts`, qui écrit video/public/sfx/ali-louisville/.
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, passeBas, filtreBande, cloche as clocheN, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
/** Pose `src` dans une boucle : ce qui dépasse revient au début (raccord inaudible). */
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const METAL: Partiel[] = [[1, 1, 1], [2.32, 0.5, 0.7], [4.1, 0.3, 0.5], [6.7, 0.15, 0.35]];
/** Bruit continu qui boucle sans raccord (fondu croisé de la fin sur le début). */
function souffleBoucle(sec: number, graine: number, f: number, q: number, vol: number, mod = (_t: number) => 1): Float32Array { const x = 0.6, s = bande(sec + x, graine, () => f, q, () => vol), n = Math.round(sec * SR), k = Math.round(x * SR), b = buf(sec); for (let i = 0; i < n; i++) { const w = i < k ? i / k : 1; b[i] = (s[i] * Math.sqrt(w) + (i < k ? s[n + i] * Math.sqrt(1 - w) : 0)) * mod(i / SR); } return b; }

/** Roue libre du vélo : cliquetis réguliers, pneus sur la chaussée. */
export function veloRoule(sec = 4): Float32Array { const b = buf(sec), n = Math.round(sec * 13), r = rng(41); for (let i = 0; i < n; i++) dansBoucle(b, clocheN(2300 + 500 * r(), 0.05, METAL, 0.008, { frappe: 0.3, brillance: 5200 }), (i * sec) / n, 0.16 + 0.05 * r()); dansBoucle(b, souffleBoucle(sec, 43, 420, 0.7, 0.3, (t) => 0.8 + 0.2 * Math.sin((TAU * 2 * t) / sec)), 0); return b; }
/** Sonnette de guidon, deux coups. */
export function sonnette(): Float32Array { const b = buf(1.3); for (const [t0, v] of [[0, 1], [0.13, 0.8], [0.42, 0.85], [0.55, 0.7]]) ajouter(b, clocheN(2090, 0.8, METAL, 0.2, { frappe: 0.4, brillance: 7000 }), t0, 0.4 * v); return fondu(salle(b, 0.15), 0.001, 0.3); }
/** Chaîne qu'on arrache : claquement sec, maillons qui coulent, cadenas au sol. */
export function chaineBrisee(): Float32Array { const b = buf(1.5), r = rng(77); ajouter(b, bruit(0.09, 71, () => 5200, (t) => att(t, 0.0005) * expo(t, 0.014) * 0.9), 0); ajouter(b, clocheN(1240, 0.5, METAL, 0.05, { frappe: 0.7, brillance: 7000 }), 0, 0.6); for (let i = 0; i < 26; i++) { const t = 0.05 + 0.5 * (i / 26) ** 0.8; ajouter(b, clocheN(1700 + 2200 * r(), 0.14, METAL, 0.02 + 0.02 * r(), { frappe: 0.4, brillance: 6500 }), t, 0.12 + 0.16 * r()); } ajouter(b, clocheN(620, 0.4, METAL, 0.04, { frappe: 0.9, brillance: 3600 }), 0.52, 0.55); ajouter(b, clocheN(700, 0.3, METAL, 0.03, { frappe: 0.7, brillance: 3600 }), 0.66, 0.25); return fondu(salle(b, 0.18, 0.7, 0.3), 0.001, 0.3); }
/** Cornet qui tombe : papier mou, grains légers. */
export function cornetTombe(): Float32Array { const b = buf(0.9), r = rng(91); ajouter(b, bande(0.16, 92, () => 700, 0.7, (t) => att(t, 0.002) * expo(t, 0.04) * 0.9), 0); for (let i = 0; i < 24; i++) ajouter(b, bruit(0.02, 93 + i, () => 3200, (t) => att(t, 0.0005) * expo(t, 0.004) * 0.3), 0.03 + 0.5 * r() ** 1.6); return fondu(b, 0.001, 0.2); }
/** Goutte dans une vasque. */
export function goutte(k = 0): Float32Array { const f = 780 + 160 * k, b = osc(0.3, (t) => f * (1 + 1.1 * (1 - expo(t, 0.03))), (t) => att(t, 0.002) * expo(t, 0.05) * 0.7); return fondu(salle(b, 0.5, 0.84, 0.5), 0.001, 0.25); }
/** Filet d'eau claire (boucle). */
export function filetEau(sec = 5): Float32Array { const b = souffleBoucle(sec, 101, 2600, 0.6, 0.2), r = rng(103); for (let i = 0; i < 70; i++) { const f = 700 + 1500 * r(), g = osc(0.09, (t) => f * (1 + 2.2 * t), (t) => att(t, 0.004) * expo(t, 0.022) * 0.24); dansBoucle(b, g, r() * sec); } return b; }
/** Coup de poing dans un gros sac : cuir mat, chaîne qui tinte. */
export function sacFrappe(v = 1, g = 0): Float32Array { const b = buf(0.6); ajouter(b, osc(0.3, (t) => 84 * (1 + 0.8 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.07) * 0.95 * v), 0); ajouter(b, bande(0.12, 111 + g, () => 620, 0.7, (t) => att(t, 0.001) * expo(t, 0.022) * 0.8 * v), 0); ajouter(b, clocheN(1900, 0.3, METAL, 0.05, { frappe: 0.2, brillance: 5000 }), 0.05, 0.05 * v); return fondu(salle(b, 0.24, 0.76, 0.3), 0.001, 0.25); }
/** Corde à sauter : sifflement, claquement au sol (boucle de quatre tours). */
export function cordeSaute(per = 0.46): Float32Array { const b = buf(per * 4); for (let i = 0; i < 4; i++) { dansBoucle(b, bande(0.2, 121 + i, (t) => 900 + 3800 * t, 1.2, (t) => Math.sin((Math.PI * t) / 0.2) ** 2 * 0.3), i * per + per * 0.55); dansBoucle(b, bruit(0.05, 131 + i, () => 2600, (t) => att(t, 0.0005) * expo(t, 0.009) * 0.6), i * per + per * 0.86); dansBoucle(b, osc(0.12, () => 110, (t) => att(t, 0.002) * expo(t, 0.03) * 0.5), i * per + 0.02); } return b; }
/** Gant de cuir qu'on enfile : frottement, tapes de cuir. */
export function gantEnfile(): Float32Array { const b = buf(1.5); ajouter(b, bande(0.75, 141, (t) => 900 + 700 * Math.sin(5 * t), 0.9, (t) => Math.sin((Math.PI * t) / 0.75) * 0.34 * (0.6 + 0.4 * Math.sin(TAU * 13 * t))), 0); ajouter(b, sacFrappe(0.5, 3), 1.05, 0.5); return fondu(b, 0.01, 0.2); }
/** Gazouillis de bébé : deux petites voyelles sans mot. */
export function gazouillis(): Float32Array { const b = buf(1.4); for (const [t0, f, d] of [[0, 430, 0.32], [0.5, 480, 0.42]]) { const s = osc(d, (t) => f * (1 + 0.22 * Math.sin((Math.PI * t) / d) + 0.02 * Math.sin(TAU * 7 * t)), (t) => Math.sin((Math.PI * t) / d) ** 1.2, (ph) => Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)); for (const [fc, a, q] of [[850, 1, 4], [1700, 0.4, 7], [3300, 0.14, 8]]) ajouter(b, filtreBande(s, fc, q), t0, a * 0.5); } return fondu(salle(b, 0.2), 0.004, 0.3); }
/** Moteur rond d'une vieille voiture au pas (boucle). */
export function moteur(sec = 4, f = 34): Float32Array { const b = buf(sec), n = Math.round(sec * f); for (let i = 0; i < n; i++) dansBoucle(b, osc(0.09, () => f * 2.02 + (i % 4) * 2, (t) => att(t, 0.003) * expo(t, 0.022) * (0.5 + 0.16 * ((i * 7) % 4))), (i * sec) / n); dansBoucle(b, souffleBoucle(sec, 151, 210, 0.8, 0.24), 0); return passeBas(b, () => 900); }
/** Salle de restaurant : couverts et verres épars (boucle ; la rumeur est ajoutée par le script). */
export function couverts(sec = 8): Float32Array { const b = buf(sec), r = rng(161); for (let i = 0; i < 22; i++) { const v = r() > 0.6; dansBoucle(b, salle(clocheN(v ? 2700 + 900 * r() : 3600 + 1800 * r(), v ? 0.6 : 0.2, METAL, v ? 0.12 : 0.03, { frappe: 0.3, brillance: 7000 }), 0.4, 0.8, 0.3), r() * sec, 0.05 + 0.1 * r()); } return b; }
/** Clochette de porte de commerce. */
export function clochette(): Float32Array { const b = buf(1.6); for (const [t0, f, v] of [[0, 1760, 1], [0.09, 2093, 0.7], [0.24, 1760, 0.5], [0.33, 2093, 0.35]]) ajouter(b, clocheN(f, 1.2, METAL, 0.22, { frappe: 0.3, brillance: 6500 }), t0, 0.3 * v); return fondu(salle(b, 0.3, 0.8, 0.4), 0.001, 0.4); }
/** Cloche de ring : un coup franc. */
export function clocheRing(): Float32Array { const b = clocheN(980, 2.4, [[1, 1, 1], [1.51, 0.5, 0.8], [2.74, 0.45, 0.6], [4.4, 0.25, 0.4]], 0.5, { frappe: 0.9, brillance: 6000 }); return fondu(salle(b, 0.35, 0.84, 0.6), 0.001, 0.6); }
/** Roses qui tombent sur la tôle et la chaussée : chocs mous, feuilles froissées (boucle). */
export function roses(sec = 5): Float32Array { const b = buf(sec), r = rng(171); for (let i = 0; i < 34; i++) { const t = r() * sec, tole = r() > 0.6; dansBoucle(b, bande(0.12, 172 + i, () => (tole ? 380 : 900), 0.8, (x) => att(x, 0.003) * expo(x, tole ? 0.04 : 0.02) * (0.24 + 0.3 * r())), t); dansBoucle(b, bruit(0.09, 210 + i, () => 3400, (x) => Math.sin((Math.PI * x) / 0.09) * 0.07), t + 0.01); } return b; }
/** Carreaux de mosaïque qui s'allument de bas en haut : cascade de tintements qui montent. */
export function mosaiqueSon(): Float32Array { const b = buf(3.2), r = rng(181), G = [523.25, 587.33, 659.25, 783.99, 880]; for (let i = 0; i < 46; i++) { const u = i / 46, o = Math.floor(u * 2.99), f = G[Math.floor(r() * 5)] * 2 ** (o - 0.0); ajouter(b, clocheN(f, 0.9, METAL, 0.14, { frappe: 0.12, brillance: 5200 }), 1.9 * u + 0.05 * r(), 0.09 + 0.05 * r()); } ajouter(b, bande(2.2, 183, (t) => 240 + 900 * t, 0.7, (t) => Math.sin((Math.PI * t) / 2.2) ** 2 * 0.22), 0); return fondu(salle(b, 0.4, 0.86, 0.9), 0.004, 1.0); }
/** Tampon de papier qu'on fait glisser sur une table, puis la main qui se pose. */
export function mainPosee(): Float32Array { const b = buf(0.7); ajouter(b, osc(0.2, (t) => 120 * (1 + 0.5 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.05) * 0.9), 0); ajouter(b, bande(0.1, 191, () => 900, 0.8, (t) => att(t, 0.001) * expo(t, 0.018) * 0.6), 0); return fondu(salle(b, 0.2), 0.001, 0.2); }
export function papierGlisse(sec = 0.6): Float32Array { return fondu(bande(sec, 195, (t) => 2600 - 900 * (t / sec), 0.7, (t) => Math.sin((Math.PI * t) / sec) ** 1.2 * 0.5), 0.01, 0.1); }
/** Grincement de pas dans la neige. */
export function pasNeige(k = 0): Float32Array { const b = buf(0.34); ajouter(b, bande(0.26, 201 + k, (t) => 1500 + 900 * Math.sin(30 * t), 1.1, (t) => Math.sin((Math.PI * t) / 0.26) ** 1.3 * 0.6 * (0.6 + 0.4 * Math.sin(TAU * 38 * t))), 0); return fondu(b, 0.004, 0.08); }
/** Main qui frotte une vitre embuée. */
export function essuie(): Float32Array { return fondu(osc(0.55, (t) => 620 + 260 * Math.sin(8 * t), (t) => Math.sin((Math.PI * t) / 0.55) ** 2 * 0.16, (ph) => Math.sin(ph) + 0.4 * Math.sin(2.02 * ph)), 0.02, 0.15); }
