/**
 * Bruitages COMMUNS de la longue du cimetière : 100 % synthétisés, déterministes, aucun échantillon externe, AUCUNE voix. Générés par `npx tsx scripts/gen-sfx-longuecimetiere.ts`
 * dans video/public/sfx/longuecimetiere/. Les cloches des cinq lieux viennent d'ici : même bronze, mêmes notes (sol, la, si, ré, do ; la petite cloche une octave plus haut), la boîte à musique
 * de la maison, la terre qui remonte, la terre qui se referme, l'onde dorée qui se pose.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, reverbe, cloche as clocheP, PARTIELS_BRONZE, ecrireSfx } from "./synth-numbers";

export const osc = (sec: number, f: (t: number) => number, amp: (t: number) => number): Float32Array => { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = Math.sin(ph) * amp(t); } return b; };
export const humide = (b: Float32Array, k: number, queue = 0.8, decay = 0.86): Float32Array => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.4, 1.6); for (let i = 0; i < x.length; i++) x[i] += r[i] * k; return x; };
export const boucle = (b: Float32Array, f = 0.4): Float32Array => { const n = Math.round(f * SR); for (let i = 0; i < n; i++) { const k = i / n; b[i] = b[i] * k + b[b.length - n + i] * (1 - k); } return b.subarray(0, b.length - n).slice(); };
const NOTES = { sol: 392, la: 440, si: 493.88, re: 587.33, do: 523.25 };

/** Une frappe de cloche de tombe : bronze clair, battement léger, longue résonance dehors. */
const bronze = (f: number, dur = 3.0): Float32Array => fondu(humide(clocheP(f, dur, PARTIELS_BRONZE, 0.8, { frappe: 0.16, battement: 0.0025, brillance: 4600 }), 0.45, 0.6), 0.0005, 0.5);
/** Une lame de boîte à musique : pincée, cristalline, courte. */
function boite(f: number): Float32Array {
  const b = buf(1.7); for (const [m, g, d] of [[1, 0.8, 0.5], [2.0, 0.18, 0.3], [5.4, 0.16, 0.1], [9.1, 0.06, 0.05]]) ajouter(b, osc(1.7, () => f * m, (t) => att(t, 0.0012) * expo(t, d) * g), 0);
  ajouter(b, bande(0.02, 54001, () => 5200, 2, (t) => expo(t, 0.003) * 0.35), 0); return fondu(humide(b, 0.2, 0.3), 0.0004, 0.3);
}
/** La terre qui remonte : grondement qui gonfle, mottes qui roulent, bouillonnement gras. */
function terreMonte(): Float32Array {
  const dur = 2.6, b = buf(dur), r = rng(54101);
  ajouter(b, osc(dur, (t) => 48 + 26 * t + 5 * Math.sin(t * 21), (t) => lisse(t / 0.35) * lisse((dur - t) / 0.9) * 0.75), 0); ajouter(b, bruit(dur, 54102, (t) => 220 + 260 * lisse(t / 1.2), (t) => lisse(t / 0.3) * lisse((dur - t) / 0.9) * 0.8), 0);
  for (let k = 0; k < 54; k++) ajouter(b, bande(0.08, 54110 + k, () => 380 + r() * 1200, 1.2, (t) => att(t, 0.001) * expo(t, 0.02)), 0.15 + r() * 2.0, 0.16 + 0.3 * r()); return fondu(b, 0.004, 0.5);
}
/** La terre crache d'un coup : choc sourd, gerbe de mottes, retombées. */
function terreCrache(): Float32Array {
  const dur = 1.9, b = buf(dur), r = rng(54201);
  ajouter(b, osc(0.8, (t) => 78 - 34 * t, (t) => att(t, 0.003) * expo(t, 0.22)), 0); ajouter(b, bruit(dur, 54202, (t) => 200 + 1500 * expo(t, 0.12), (t) => att(t, 0.004) * expo(t, 0.3) * 0.9), 0);
  for (let k = 0; k < 50; k++) ajouter(b, bande(0.07, 54210 + k, () => 500 + r() * 1700, 1.3, (t) => att(t, 0.001) * expo(t, 0.014)), 0.12 + r() * 1.3, 0.2 + 0.3 * r()); return fondu(b, 0.002, 0.4);
}
/** La terre qui se referme comme une couverture : souffle meuble, sans choc. */
function terreDouce(): Float32Array {
  const dur = 3.0, b = buf(dur), r = rng(54301); ajouter(b, bruit(dur, 54302, () => 400, (t) => lisse(t / 0.7) * lisse((dur - t) / 1.2) * 0.6), 0);
  for (let k = 0; k < 34; k++) ajouter(b, bande(0.06, 54310 + k, () => 600 + r() * 900, 1.2, (t) => att(t, 0.002) * expo(t, 0.02)), 0.2 + r() * 2.2, 0.1 + 0.12 * r()); return fondu(b, 0.01, 0.6);
}
/** L'onde qui se pose au sol : paillettes très douces, comme une neige qui tinte. */
function ondePosee(): Float32Array {
  const dur = 2.8, b = buf(dur), r = rng(54401), g = aigu(dur, 54402, (t) => 0.05 * lisse(t / 0.4) * lisse((dur - t) / 1.2)); passeHaut(g, 4000); ajouter(b, g, 0);
  for (let k = 0; k < 40; k++) { const f = [1568, 1760, 1975, 2349, 3136][k % 5]; ajouter(b, osc(0.5, () => f, (t) => att(t, 0.004) * expo(t, 0.12) * 0.13), 0.1 + r() * 2.0, 0.4 + 0.6 * r()); } return fondu(humide(b, 0.5, 0.2), 0.02, 0.6);
}
/** « Flouf » des fleurs projetées, puis pétales qui retombent. */
function flouf(): Float32Array {
  const dur = 1.4, b = buf(dur), r = rng(54501); ajouter(b, bande(0.55, 54502, (t) => 480 + 2300 * t, 0.8, (t) => lisse(t / 0.04) * expo(t, 0.17) * 0.8), 0);
  for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, 54510 + k, () => 2300 + r() * 2500, 2, (t) => expo(t, 0.006)), 0.35 + r() * 0.95, 0.08 + 0.1 * r()); return fondu(b, 0.003, 0.3);
}

export function genererLonguecimetiere(dir: string): void {
  const w = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  for (const [n, f] of Object.entries(NOTES)) { w(`bronze-${n}`, bronze(f * 2)); w(`petite-${n}`, bronze(f * 4, 2.4), 0.6); w(`boite-${n}`, boite(f * 2), 0.6); }
  w("bronze-grave", bronze(622)); w("bronze-clair", bronze(1109)); w("terre-monte", terreMonte()); w("terre-crache", terreCrache()); w("terre-douce", terreDouce()); w("onde-posee", ondePosee(), 0.5); w("flouf", flouf());
}
