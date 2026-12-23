/**
 * Bruitages de « Le petit-déj du métro » (metro) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucun jingle existant).
 *   Rame : passage, pfiou, secousse, poignees, crissement, arret, pschitt, portes, porte-cabine, manette, klaxon ; vaisselle : tinte, sante, hourra,
 *   gobelet-1..3, pose, gorgee, louche ; chantier : cle-1..3, etincelle ; maison : drap, porte-1/2, clac, aimant, papier, clic ; station : lueur,
 *   image-1..3, noir, front, haut-parleur, montee, reveil, neon-1..4, horloge, enseigne, eclats ; gestes : pas-1/2, pas-q-1/2, nappe, tissu, livre, saut,
 *   chaise ; accents : coeur, coeur-bas, chaleur, jour, motif, motif-fin, whoosh, plop.
 *   Boucles (8 s, sans raccord) : roule (la rame), file (le tunnel à pleine vitesse), gare (la station morte), maison, fete (la grande tablée).
 * Générés par `npx tsx scripts/gen-sfx-metro.ts` dans video/public/sfx/metro/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, filtreBande, cloche, lisse, PARTIELS_CHAUDE, mf, nappe, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const dans = (b: Float32Array, humide: number, decay = 0.8, queue = 0.4, damp = 0.4) => { // salle ; « gare » = longue voûte carrelée
  const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b);
  const r = reverbe(x, decay, damp); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x;
};
const voute = (b: Float32Array, h = 0.42) => dans(b, h, 0.9, 1.3, 0.3);
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
function souffleBoucle(sec: number, graine: number, f: number, q: number, haut = 0) {
  const n = Math.round(sec * SR), r = rng(graine), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const x = periodique(b, (t) => filtreBande(t, f, q)); return haut ? periodique(x, (t) => passeHaut(t, haut)) : x;
}
const METAL: Partiel[] = [[1, 1, 1], [1.83, 0.7, 0.7], [2.71, 0.55, 0.5], [4.13, 0.4, 0.35], [5.87, 0.25, 0.22]];
const TOLE: Partiel[] = [[1, 1, 1], [1.41, 0.8, 0.9], [2.09, 0.6, 0.6], [2.93, 0.45, 0.45], [4.4, 0.25, 0.3]];
const FAIENCE: Partiel[] = [[1, 1, 1], [2.32, 0.55, 0.6], [3.87, 0.35, 0.35], [5.4, 0.2, 0.22], [7.1, 0.1, 0.14]];
const cogne = (f: number, v: number, g: number, dur = 0.2, tau = 0.03, p = METAL) => { const b = buf(dur); ajouter(b, cloche(f, dur, p, tau, { frappe: 0.5, brillance: 7000 }), 0, v * 0.7); ajouter(b, bande(0.03, g, () => 4200, 2, (t) => expo(t, 0.004)), 0, v * 0.5); return b; };
const sourd = (f: number, dur: number, tau: number, chute = 0.02) => osc(dur, (t) => f * (1 + 1.2 * expo(t, chute)), (t) => att(t, 0.001) * expo(t, tau));
/** Deux bols de faïence qui se touchent. */
const toque = (f: number, v = 1, tau = 0.3) => { const b = buf(1.2); ajouter(b, cloche(f, 1.1, FAIENCE, tau, { frappe: 0.3, brillance: 8000 }), 0, 0.8 * v); ajouter(b, cloche(f * 1.26, 1.0, FAIENCE, tau * 0.8, { frappe: 0.3, brillance: 8000 }), 0.012, 0.6 * v); ajouter(b, aigu(0.03, Math.round(f), (t) => expo(t, 0.003)), 0, 0.4 * v); return b; };

// ------------------------------------------------------------------ Rame
/** La rame passe à toute vitesse : elle gonfle, elle est là, elle est partie (hauteur qui tombe). */
function passage(D: number, pic: number, g: number) {
  const env = (t: number) => (t < pic ? lisse(t / pic) ** 2.2 : expo(t - pic, (D - pic) * 0.3)), b = buf(D);
  ajouter(b, bande(D, g, (t) => 700 + 1500 * lisse((t - pic + 0.3) / 0.35) * (t < pic ? 1 : expo(t - pic, 0.35)), 0.6, env), 0, 1);
  ajouter(b, bruit(D, g + 1, () => 340, env), 0, 1.2);
  ajouter(b, osc(D, (t) => (t < pic ? 212 : 212 - 62 * lisse((t - pic) / 0.18)), (t) => 0.34 * env(t), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3.01 * p)), 0);
  for (let k = 0, t = 0.08; t < D - 0.1; k++, t += 0.115) ajouter(b, sourd(78, 0.14, 0.035), t, 0.7 * env(t) * (k % 2 ? 0.7 : 1));
  return fondu(voute(b, 0.2), 0.01, 0.4);
}
const secousse = () => { const b = buf(0.9); ajouter(b, sourd(62, 0.6, 0.15), 0, 1); ajouter(b, cloche(132, 0.8, TOLE, 0.14, { frappe: 0.6, brillance: 2400 }), 0.004, 0.5); ajouter(b, bruit(0.3, 101, () => 900, (t) => att(t, 0.002) * expo(t, 0.06)), 0, 0.7); return fondu(dans(b, 0.15), 0.001, 0.15); };
/** Toutes les poignées qui se cognent en vague. */
const poignees = () => { const b = buf(1.5), r = rng(111); for (let i = 0; i < 26; i++) ajouter(b, cogne(1050 + 900 * r(), 0.55 * (1 - 0.5 * (i / 26)), 112 + i, 0.12, 0.018), 0.02 + 0.9 * (i / 26) ** 1.1 + 0.05 * r()); return fondu(dans(b, 0.14), 0.001, 0.15); };
/** Freinage : le métal chante, puis descend. */
function crissement() {
  const D = 2.1, b = buf(D), env = (t: number) => lisse(t / 0.12) * (1 - lisse((t - 1.35) / 0.7));
  for (const [f, v, k] of [[1840, 0.5, 5], [2475, 0.34, 7], [3310, 0.2, 11]] as const) ajouter(b, osc(D, (t) => f * (1 - 0.2 * (t / D) ** 2) + 18 * Math.sin(TAU * k * t), (t) => v * env(t) * (0.6 + 0.4 * Math.sin(TAU * (k + 3) * t)), (p) => Math.sin(p) + 0.25 * Math.sin(2 * p)), 0, 0.55);
  ajouter(b, bande(D, 121, (t) => 2700 - 900 * (t / D), 1.6, env), 0, 0.6); ajouter(b, bruit(D, 122, () => 300, env), 0, 0.8);
  return fondu(passeBas(voute(b, 0.24), () => 5200), 0.01, 0.4);
}
const arret = () => { const b = buf(1.2); ajouter(b, sourd(52, 0.9, 0.2), 0, 1.1); ajouter(b, cloche(104, 1.0, TOLE, 0.2, { frappe: 0.6, brillance: 1700 }), 0.01, 0.5); ajouter(b, osc(0.7, (t) => 160 - 70 * t + 9 * Math.sin(TAU * 12 * t), (t) => 0.2 * Math.sin((PI * t) / 0.7), (p) => Math.sin(p) + 0.6 * Math.sin(2.1 * p)), 0.12); return fondu(voute(b, 0.26), 0.001, 0.3); };
const pschitt = (D = 0.9, g = 131) => fondu(voute(bande(D, g, (t) => 4200 - 1900 * (t / D), 0.5, (t) => att(t, 0.004) * expo(t, D * 0.3)), 0.16), 0.002, 0.2);
/** Portes : verrou, chuintement, glissière, butée. */
const portes = () => { const b = buf(1.35); ajouter(b, cogne(520, 0.9, 141, 0.2, 0.03, TOLE), 0); ajouter(b, bande(0.75, 142, (t) => 2600 + 700 * Math.sin((PI * t) / 0.75), 0.6, (t) => att(t, 0.01) * expo(t, 0.26)), 0.05, 0.9); ajouter(b, bande(0.7, 143, () => 420, 1.1, (t) => Math.sin((PI * t) / 0.7)), 0.08, 0.7); ajouter(b, sourd(84, 0.3, 0.07), 0.76, 0.9); ajouter(b, cogne(330, 0.6, 144, 0.25, 0.05, TOLE), 0.77); return fondu(voute(b, 0.3), 0.001, 0.3); };
const porteCabine = () => { const b = buf(0.9); ajouter(b, cogne(760, 0.9, 151, 0.18), 0); ajouter(b, cogne(480, 0.8, 152, 0.2, 0.04, TOLE), 0.09); ajouter(b, osc(0.55, (t) => 330 + 120 * Math.sin((PI * t) / 0.55), (t) => 0.2 * Math.sin((PI * t) / 0.55) * (0.5 + 0.5 * Math.abs(Math.sin(TAU * 9 * t))), (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.16); return fondu(voute(b, 0.22), 0.001, 0.2); };
const manette = () => { const b = buf(0.6); for (let i = 0; i < 5; i++) ajouter(b, cogne(900 + 80 * i, 0.6, 161 + i, 0.08, 0.012), i * 0.07); ajouter(b, sourd(110, 0.2, 0.04), 0.33, 0.6); return fondu(b, 0.001, 0.08); };
/** Avertisseur doux : deux notes tenues, originales. */
const klaxon = () => { const b = buf(1.1); for (const [m, a, v] of [[62, 0, 1], [69, 0.02, 0.8], [66, 0.34, 0.8]] as const) ajouter(b, osc(0.75, () => mf(m), (t) => 0.4 * v * lisse(t / 0.05) * (1 - lisse((t - 0.45) / 0.3)), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.12 * Math.sin(5 * p)), a); return fondu(voute(b, 0.35), 0.004, 0.4); };

// ------------------------------------------------------------------ Vaisselle
const tinte = () => fondu(dans(toque(1420, 1, 0.34), 0.26, 0.84, 0.5), 0.0006, 0.3);
/** « Santé » : les bols, et une quinte chaude qui s'ouvre derrière. */
const sante = () => { const b = buf(2.2); ajouter(b, toque(1580, 1, 0.42), 0); ajouter(b, nappe([mf(62), mf(69), mf(74), mf(78)], 2.0, { att: 0.08, rel: 1.4, coupe: 1700, voix: 2, detune: 4, vol: 0.5, graine: 171 }), 0.02); [86, 90].forEach((m, i) => ajouter(b, cloche(mf(m), 1.4, PARTIELS_CHAUDE, 0.5, { frappe: 0.1, brillance: 6000 }), 0.08 + 0.09 * i, 0.28)); return fondu(voute(b, 0.3), 0.0006, 0.6); };
/** Tout le wagon trinque. */
const hourra = () => { const b = buf(2.2), r = rng(181); for (let i = 0; i < 11; i++) ajouter(b, toque(1050 + 1300 * r(), 0.75 - 0.03 * i, 0.22), 0.045 * i + 0.05 * r()); ajouter(b, nappe([mf(57), mf(62), mf(66), mf(69), mf(74)], 2.1, { att: 0.06, rel: 1.3, coupe: 1900, voix: 2, detune: 5, vol: 0.6, graine: 182 }), 0); return fondu(dans(b, 0.24, 0.84, 0.6), 0.001, 0.6); };
const gobelet = (k: number) => { const b = buf(0.35); ajouter(b, cogne([430, 360, 510][k], 0.8, 191 + k, 0.25, 0.028, FAIENCE), 0); ajouter(b, sourd(130 - 12 * k, 0.16, 0.03), 0, 0.7); return fondu(b, 0.0008, 0.08); };
const pose = () => { const b = buf(0.7); ajouter(b, cogne(880, 0.8, 201, 0.5, 0.09, FAIENCE), 0); ajouter(b, sourd(150, 0.2, 0.04), 0, 0.9); ajouter(b, cogne(940, 0.3, 202, 0.4, 0.07, FAIENCE), 0.07); return fondu(dans(b, 0.12), 0.0008, 0.15); };
const gorgee = () => { const b = buf(0.62); ajouter(b, bande(0.34, 211, (t) => 1500 + 2100 * (t / 0.34), 2.2, (t) => Math.sin((PI * t) / 0.34) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 31 * t))), 0, 0.7); ajouter(b, osc(0.13, (t) => 190 + 210 * Math.sin((PI * t) / 0.13), (t) => Math.sin((PI * t) / 0.13)), 0.42, 0.7); return fondu(b, 0.004, 0.06); };

// ------------------------------------------------------------------ Chantier, maison
/** La clé à cliquet : un demi-tour, puis elle force. */
const cle = (k: number) => { const b = buf(0.85); for (let i = 0; i < 7 + k; i++) ajouter(b, cogne(1500 + 110 * k + 40 * i, 0.5, 221 + 10 * k + i, 0.06, 0.01), 0.02 + i * 0.042); ajouter(b, cogne(640 - 60 * k, 0.9, 228 + 10 * k, 0.5, 0.1), 0.38); ajouter(b, sourd(120, 0.2, 0.04), 0.38, 0.6); return fondu(voute(b, 0.3), 0.001, 0.3); };
const etincelle = () => { const b = buf(0.8), r = rng(251); ajouter(b, aigu(0.4, 252, (t) => expo(t, 0.07)), 0, 0.8); for (let i = 0; i < 30; i++) ajouter(b, bande(0.02, 253 + i, () => 3500 + 4200 * r(), 3, (t) => expo(t, 0.004)), 0.6 * r() ** 1.5, 0.5); return fondu(dans(b, 0.2), 0.0008, 0.15); };
const froisse = (dur: number, g: number, f: number) => fondu(bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => Math.sin((PI * t) / dur) ** 1.5 * (0.6 + 0.4 * Math.sin(TAU * 17 * t))), 0.004, 0.08);
const porte = (k: number) => { const b = buf(0.75); ajouter(b, cogne(700 + 90 * k, 0.6, 261 + k, 0.1), 0); ajouter(b, osc(0.5, (t) => 300 + 60 * k + 130 * Math.sin((PI * t) / 0.5), (t) => 0.22 * Math.sin((PI * t) / 0.5) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 8 * t))), (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.08); return fondu(dans(b, 0.1), 0.001, 0.1); };
/** Les DEUX portes se ferment dans la même image : un seul coup, à deux hauteurs. */
const clac = () => { const b = buf(0.9); ajouter(b, sourd(92, 0.35, 0.07), 0, 1); ajouter(b, sourd(128, 0.3, 0.05), 0.012, 0.8); ajouter(b, cogne(420, 0.8, 271, 0.25, 0.04, TOLE), 0.004); ajouter(b, cogne(610, 0.7, 272, 0.2, 0.03), 0.02); ajouter(b, bruit(0.12, 273, () => 1500, (t) => expo(t, 0.02)), 0, 0.8); return fondu(dans(b, 0.26, 0.82, 0.6), 0.0006, 0.25); };
const aimant = () => { const b = buf(0.35); ajouter(b, sourd(185, 0.16, 0.03, 0.008), 0, 1); ajouter(b, cogne(1250, 0.7, 281, 0.16, 0.02, TOLE), 0.002); ajouter(b, bruit(0.03, 282, () => 5000, (t) => expo(t, 0.004)), 0, 0.8); return fondu(dans(b, 0.1), 0.0005, 0.08); };
const clic = () => { const b = buf(0.14); ajouter(b, cogne(1900, 0.8, 291, 0.07, 0.008), 0); ajouter(b, cogne(1300, 0.6, 292, 0.07, 0.01), 0.035); return fondu(b, 0.0005, 0.03); };

// ------------------------------------------------------------------ Station
/** La lueur : une note d'or qui s'ouvre dans le noir. */
const lueur = () => { const b = buf(2.6); ajouter(b, nappe([mf(50), mf(62), mf(69), mf(73)], 2.6, { att: 0.7, rel: 1.2, coupe: 1500, voix: 2, detune: 4, vol: 0.55, graine: 301 }), 0); [81, 85, 90].forEach((m, i) => ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.06, brillance: 5000 }), 0.35 + 0.22 * i, 0.26)); return fondu(voute(b, 0.35), 0.02, 0.7); };
/** Les trois images fixes : un choc feutré, et un accord qui monte d'un cran à chaque fois. */
const image = (k: number) => { const b = buf(1.7); ajouter(b, sourd(58 + 6 * k, 0.8, 0.2, 0.03), 0, 0.9); ajouter(b, bruit(0.12, 311 + k, () => 900, (t) => expo(t, 0.03)), 0, 0.5); ajouter(b, nappe([[62, 69], [64, 71, 74], [66, 69, 74, 78]][k].map(mf), 1.6, { att: 0.03, rel: 1.0, coupe: 1500 + 500 * k, voix: 2, detune: 4, vol: 0.5, graine: 312 + k }), 0); ajouter(b, cloche(mf([81, 83, 86][k]), 1.4, PARTIELS_CHAUDE, 0.5, { frappe: 0.12, brillance: 6000 }), 0.01, 0.4); return fondu(voute(b, 0.3), 0.001, 0.6); };
/** Le noir revient : le courant tombe. */
const noir = () => { const b = buf(1.6); ajouter(b, osc(1.4, (t) => 150 * 0.32 ** (t / 1.1) + 24, (t) => att(t, 0.004) * expo(t, 0.45), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0, 0.9); ajouter(b, sourd(48, 0.8, 0.22), 0, 0.8); ajouter(b, cogne(900, 0.5, 321, 0.1, 0.012), 0); return fondu(voute(b, 0.3), 0.001, 0.4); };
const front = () => { const b = buf(0.6); ajouter(b, sourd(140, 0.25, 0.045), 0, 0.9); ajouter(b, cloche(310, 0.5, TOLE, 0.07, { frappe: 0.3, brillance: 1800 }), 0.002, 0.45); return fondu(dans(b, 0.12), 0.001, 0.12); };
/** Le haut-parleur s'ouvre : clic, souffle, petit larsen qui se tait. */
const hautParleur = () => { const b = buf(0.95); ajouter(b, cogne(1500, 0.9, 331, 0.08, 0.01), 0); ajouter(b, bande(0.8, 332, () => 1800, 1.2, (t) => att(t, 0.01) * 0.5 * (1 - lisse((t - 0.4) / 0.4)) * (0.7 + 0.3 * Math.sin(TAU * 23 * t))), 0.02); ajouter(b, osc(0.42, (t) => 1150 + 240 * t, (t) => 0.2 * Math.sin((PI * t) / 0.42)), 0.12); return fondu(voute(b, 0.22), 0.0006, 0.2); };
/** Montée vers le réveil, coupée NET. */
function montee() {
  const D = 1.25, b = bande(D, 341, (t) => 260 * 13 ** (t / D), 1.1, (t) => (t / D) ** 1.8);
  ajouter(b, osc(D, (t) => mf(38) * 4 ** (t / D), (t) => 0.3 * (t / D) ** 1.4, (p) => Math.sin(p) + 0.4 * Math.sin(2.01 * p) + 0.2 * Math.sin(3 * p)), 0);
  for (let t = 0, k = 0; t < D - 0.04; t += 0.13 - 0.085 * (t / D), k++) ajouter(b, cogne(1700 + 60 * k, 0.4 * (t / D), 342 + k, 0.05, 0.008), t);
  return fondu(b, 0.02, 0.006);
}
/** La station se réveille : grand coup chaud, accord ouvert, poussière d'or. */
function reveil() {
  const b = buf(4.0), r = rng(351);
  ajouter(b, sourd(41, 1.8, 0.5, 0.05), 0, 1.1); ajouter(b, bruit(0.4, 352, () => 1200, (t) => att(t, 0.001) * expo(t, 0.09)), 0, 0.6);
  ajouter(b, nappe([mf(38), mf(50), mf(57), mf(62), mf(66), mf(69), mf(74)], 3.8, { att: 0.04, rel: 2.2, coupe: 2300, voix: 3, detune: 5, vol: 0.85, graine: 353 }), 0);
  [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => ajouter(b, cloche(mf(m), 2.0, PARTIELS_CHAUDE, 0.6, { frappe: 0.12, brillance: 7000 }), 0.05 + 0.085 * i, 0.34));
  for (let i = 0; i < 46; i++) ajouter(b, cloche(2600 + 4200 * r(), 0.3, METAL, 0.05, { frappe: 0.05, brillance: 9000 }), 0.3 + 2.8 * r() ** 1.2, 0.07);
  return fondu(voute(b, 0.36), 0.0008, 1.0);
}
/** Un néon s'allume : ballast, deux hoquets, il tient. */
const neon = (k: number) => { const b = buf(0.55), f = [2100, 2400, 1900, 2700][k]; for (const a of [0, 0.07, 0.15]) { ajouter(b, cogne(f, 0.6, 361 + 7 * k + a * 100, 0.05, 0.008), a); ajouter(b, osc(0.05, () => 100, (t) => 0.5 * expo(t, 0.02), (p) => Math.sign(Math.sin(p)) * 0.4 + Math.sin(2 * p) * 0.5), a); } ajouter(b, cloche(mf(86 + [0, 4, 7, 12][k]), 0.4, PARTIELS_CHAUDE, 0.12, { frappe: 0.1, brillance: 7000 }), 0.16, 0.5); return fondu(voute(b, 0.2), 0.0006, 0.15); };
/** La grande horloge repart : engrenages, puis tic, tac. */
const horloge = () => { const b = buf(2.3); for (let i = 0; i < 9; i++) ajouter(b, cogne(620 + 40 * (i % 3), 0.4, 391 + i, 0.08, 0.014), i * 0.055); for (let i = 0; i < 4; i++) { ajouter(b, cogne(i % 2 ? 880 : 1180, 0.9, 401 + i, 0.14, 0.02), 0.62 + 0.42 * i); ajouter(b, sourd(i % 2 ? 150 : 190, 0.12, 0.022), 0.62 + 0.42 * i, 0.6); } return fondu(voute(b, 0.26), 0.001, 0.3); };
/** L'enseigne tourne au bout de sa chaîne et se cale sur l'autre face. */
const enseigne = () => { const D = 1.5, b = buf(D); ajouter(b, osc(1.15, (t) => 520 + 170 * Math.sin(TAU * (5.2 - 3.6 * (t / 1.15)) * t), (t) => 0.22 * (1 - 0.5 * (t / 1.15)) * Math.abs(Math.sin(TAU * (6 - 4.4 * (t / 1.15)) * t)), (p) => Math.sin(p) + 0.4 * Math.sin(2.7 * p)), 0); ajouter(b, cogne(540, 1, 411, 0.35, 0.07, TOLE), 1.12); ajouter(b, sourd(120, 0.2, 0.04), 1.12, 0.6); return fondu(voute(b, 0.24), 0.002, 0.25); };
const eclats = () => { const b = buf(1.8), r = rng(421), G = [86, 88, 90, 93, 95, 98, 102]; for (let i = 0; i < 15; i++) ajouter(b, cloche(mf(G[Math.floor(r() * 7)]), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.05, brillance: 8000 }), 1.2 * (i / 15) + 0.05 * r(), 0.3 * (1 - 0.4 * (i / 15))); return fondu(voute(b, 0.3), 0.002, 0.4); };

// ------------------------------------------------------------------ Gestes et accents
const pas = (k: number) => { const b = buf(0.3); ajouter(b, bande(0.2, 431 + k, () => 520 + 120 * k, 1.2, (t) => att(t, 0.001) * expo(t, 0.022)), 0, 1); ajouter(b, osc(0.12, () => 104 + 12 * k, (t) => att(t, 0.001) * expo(t, 0.03)), 0, 0.8); return fondu(b, 0.001, 0.06); };
const pasQ = (k: number) => fondu(voute(pas(k), 0.36), 0.001, 0.4);
const nappeVole = () => { const b = buf(1.1); ajouter(b, bande(0.75, 441, (t) => 420 + 1500 * Math.sin((PI * t) / 0.75), 0.7, (t) => Math.sin((PI * t) / 0.75) ** 1.4), 0, 1); ajouter(b, bruit(0.12, 442, () => 1400, (t) => att(t, 0.001) * expo(t, 0.025)), 0.4, 1.0); ajouter(b, bruit(0.3, 443, () => 700, (t) => Math.sin((PI * t) / 0.3)), 0.66, 0.7); return fondu(voute(b, 0.2), 0.004, 0.3); };
const livre = () => { const b = buf(0.55); ajouter(b, sourd(105, 0.3, 0.06), 0, 1); ajouter(b, bruit(0.09, 451, () => 1500, (t) => expo(t, 0.018)), 0, 0.9); ajouter(b, froisse(0.3, 452, 2400), 0.12, 0.3); return fondu(voute(b, 0.18), 0.0008, 0.2); };
const saut = () => { const b = buf(0.9); ajouter(b, froisse(0.6, 461, 1100), 0, 1); ajouter(b, bande(0.5, 462, (t) => 500 + 1500 * Math.sin((PI * t) / 0.5), 0.8, (t) => Math.sin((PI * t) / 0.5) ** 1.6), 0, 0.8); ajouter(b, sourd(92, 0.3, 0.07), 0.34, 0.8); return fondu(b, 0.004, 0.15); };
const chaise = () => { const b = buf(0.8); ajouter(b, osc(0.45, (t) => 250 - 90 * t + 22 * Math.sin(TAU * 15 * t), (t) => 0.3 * Math.sin((PI * t) / 0.45) * (0.3 + 0.7 * Math.abs(Math.sin(TAU * 12 * t))), (p) => Math.sin(p) + 0.5 * Math.sin(2.1 * p)), 0); ajouter(b, sourd(130, 0.2, 0.04), 0.46, 0.9); ajouter(b, cogne(420, 0.5, 471, 0.15, 0.02, TOLE), 0.47); return fondu(voute(b, 0.2), 0.003, 0.2); };
const coeur = (g: number) => { const b = buf(0.75); for (const [a, v] of [[0, 1], [0.24, 0.7]]) ajouter(b, osc(0.24, (t) => g + 34 * expo(t, 0.02), (t) => att(t, 0.004) * expo(t, 0.07) * v), a); return fondu(b, 0.002, 0.12); };
const chaleur = () => { const D = 3.0, b = buf(D); ajouter(b, nappe([mf(38), mf(50), mf(57), mf(61), mf(66), mf(69)], D, { att: 0.35, rel: 1.6, coupe: 1400, voix: 2, detune: 4, vol: 0.6, graine: 481 }), 0); [78, 81, 85].forEach((m, i) => ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.55, { frappe: 0.06, brillance: 4500 }), 0.25 + 0.16 * i, 0.22)); return fondu(voute(b, 0.3), 0.01, 0.8); };
/** La lumière du jour qui grandit au bout du tunnel. */
const jour = () => { const D = 2.4, b = buf(D); ajouter(b, bande(D, 491, (t) => 500 + 3600 * lisse(t / 0.7), 0.6, (t) => lisse(t / 0.55) * expo(Math.max(0, t - 0.55), 0.5)), 0, 0.7); ajouter(b, nappe([mf(57), mf(62), mf(69), mf(74), mf(78)], D, { att: 0.45, rel: 1.2, coupe: 2600, voix: 2, detune: 5, vol: 0.7, graine: 492 }), 0); return fondu(b, 0.01, 0.6); };
/** Motif ORIGINAL du film : cinq notes de boîte à musique ; la dernière reste en l'air (ou se pose, pour la fin). */
const motif = (fin: boolean) => { const b = buf(3.0); (fin ? [[69, 0], [74, 0.22], [78, 0.44], [76, 0.7], [74, 1.0]] : [[69, 0], [74, 0.22], [78, 0.44], [81, 0.74]]).forEach(([m, a]) => { ajouter(b, cloche(mf(m), 1.9, PARTIELS_CHAUDE, 0.6, { frappe: 0.12, brillance: 5200 }), a, 0.6); ajouter(b, cloche(mf(m + 12), 1.0, PARTIELS_CHAUDE, 0.25, { frappe: 0.05, brillance: 7000 }), a, 0.18); }); return fondu(dans(b, 0.3, 0.86, 0.6), 0.001, 0.7); };
const whoosh = () => fondu(bande(0.5, 501, (t) => 500 + 1900 * Math.sin((PI * t) / 0.5), 0.8, (t) => Math.sin((PI * t) / 0.5) ** 1.6), 0.004, 0.08);
const plop = () => { const b = buf(0.2); ajouter(b, osc(0.09, (t) => 520 * (1 + 1.4 * (t / 0.09)), (t) => Math.sin((PI * t) / 0.09) ** 0.7), 0, 0.9); return fondu(b, 0.001, 0.05); };

// ------------------------------------------------------------------ Boucles
/** Dans la rame : roulement, ronron du moteur, « ta-dam » des joints de rail. `vite` : contre la vitre, le tunnel siffle. */
function roule(vite: boolean) {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), g = souffleBoucle(S, vite ? 511 : 512, vite ? 260 : 190, 0.7), m = souffleBoucle(S, 513, vite ? 1300 : 760, 0.6), s = souffleBoucle(S, 514, 2900, 1.4);
  for (let i = 0; i < n; i++) { const t = i / SR, o = 0.75 + 0.25 * Math.sin((TAU * 3 * t) / S); b[i] = g[i] * 1.0 + m[i] * (vite ? 0.42 : 0.2) * o + s[i] * (vite ? 0.12 * o : 0.03) + 0.1 * Math.sin(TAU * 87 * t) + 0.055 * Math.sin(TAU * 174 * t + 1) + 0.03 * Math.sin(TAU * 348 * t); }
  const N = vite ? 14 : 8; for (let k = 0; k < N; k++) for (const [a, v] of [[0, 1], [0.13, 0.75]] as const) { dansBoucle(b, sourd(74, 0.2, 0.045), (k / N) * S + a * (vite ? 0.7 : 1), 0.42 * v); dansBoucle(b, bande(0.05, 520 + k, () => 1500, 1.2, (t) => expo(t, 0.01)), (k / N) * S + a * (vite ? 0.7 : 1), 0.16 * v); }
  return b;
}
/** La station morte : grand vide carrelé, gouttes très loin, un souffle. */
function gare() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), a = souffleBoucle(S, 541, 170, 0.9), c = souffleBoucle(S, 542, 640, 2.2); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = a[i] * 0.9 + c[i] * 0.2 * (0.6 + 0.4 * Math.sin((TAU * 2 * t) / S)); }
  for (const [t, f] of [[1.3, 940], [3.9, 760], [6.6, 1120]] as const) dansBoucle(b, voute(osc(0.13, (x) => f * (0.72 + 0.62 * lisse(x / 0.07)), (x) => lisse(x / 0.004) * expo(x, 0.035)), 0.7), t, 0.22); return b;
}
function maison() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), a = souffleBoucle(S, 551, 240, 0.8); for (let i = 0; i < n; i++) { const t = i / SR; b[i] = a[i] * 0.5 + 0.13 * Math.sin(TAU * 50 * t) + 0.1 * Math.sin(TAU * 100 * t + 1) + 0.04 * Math.sin(TAU * 200 * t); }
  for (let k = 0; k < 8; k++) dansBoucle(b, cogne(k % 2 ? 1700 : 2050, 0.16, 552 + k, 0.05, 0.008), k + 0.2); return b;
}
/** La grande tablée : nappe chaude, tasses et cuillères tout autour, aucune voix. */
function fete() {
  const S = 8, n = Math.round(S * SR), b = new Float32Array(n), a = souffleBoucle(S, 561, 420, 0.6), r = rng(562);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = a[i] * 0.4; for (const [m, v] of [[50, 0.1], [57, 0.08], [62, 0.06], [66, 0.05]] as const) b[i] += v * Math.sin(TAU * (Math.round(mf(m) * S) / S) * t) * (0.7 + 0.3 * Math.sin((TAU * (1 + (m % 3)) * t) / S + m)); }
  for (let i = 0; i < 26; i++) dansBoucle(b, dans(toque(1200 + 1500 * r(), 0.6, 0.12), 0.3, 0.84, 0.3), S * r(), 0.07 + 0.09 * r()); return b;
}

const B = (n: number) => String(n + 1);
export function genererMetro(dir: string): void {
  const S: Record<string, () => Float32Array> = {
    passage: () => passage(1.9, 0.75, 81), pfiou: () => passage(1.5, 0.22, 91), secousse, poignees, crissement, arret, pschitt, portes, "porte-cabine": porteCabine, manette, klaxon, tinte, sante, hourra, pose, gorgee, etincelle, clac, aimant, clic,
    drap: () => froisse(0.9, 571, 900), tissu: () => froisse(0.6, 572, 1500), papier: () => froisse(0.5, 573, 3600), lueur, noir, front, "haut-parleur": hautParleur, montee, reveil, horloge, enseigne, eclats, nappe: nappeVole, livre, saut, chaise,
    coeur: () => coeur(46), "coeur-bas": () => coeur(38), chaleur, jour, motif: () => motif(false), "motif-fin": () => motif(true), whoosh, plop, roule: () => roule(false), file: () => roule(true), gare, maison, fete,
  };
  for (let k = 0; k < 3; k++) { S[`gobelet-${B(k)}`] = () => gobelet(k); S[`cle-${B(k)}`] = () => cle(k); S[`image-${B(k)}`] = () => image(k); }
  for (let k = 0; k < 2; k++) { S[`pas-${B(k)}`] = () => pas(k); S[`pas-q-${B(k)}`] = () => pasQ(k); S[`porte-${B(k)}`] = () => porte(k); }
  for (let k = 0; k < 4; k++) S[`neon-${B(k)}`] = () => neon(k);
  for (const [n, f] of Object.entries(S)) ecrireSfx(dir, n, f(), 0.7);
}
