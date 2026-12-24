/**
 * Bruitages du conte « Le bus » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   bus : freins, pschitt, klaxon (deux petits coups), portes, depart, passe (il s'éloigne), arrive, stop (la sonnette), essuie-1/2, buee, clignote ;
 *   maison : reveil, fenetre, papiers, main-vitre, lit, ronfle, planche, metre, metre-clac, chat ;
 *   neige et eau : neige-1/2/3 (pas), saut, vague, gouttes, ploc-1/2, frisson ; bus dedans : bois-1/2/3 (pas), siege, sac, photo, feu ;
 *   gens, sans un mot : rires, rire-1/2, oh, coucou, bravo, soupir, inspire, coeur, cri ; divers : whoosh, tissu, motif, motif-court.
 *   Boucles (8 s, sans raccord) : ralenti (moteur), route (bus qui roule), nuit (neige), cabine (passagers).
 * Générés par `npx tsx scripts/gen-sfx-bus.ts` dans video/public/sfx/bus/ (crête ≈ −3 dBFS).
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
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const scie = (ph: number) => { const x = (ph / TAU) % 1; return 2 * x - 1; };
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.5], [4.9, 0.3, 0.3]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Le bus
/** Gros moteur diesel : battement grave, soupapes, souffle ; `f(t)` = régime en Hz. */
function moteur(sec: number, f: (t: number) => number, amp: (t: number) => number, g: number) {
  const b = buf(sec), s = osc(sec, f, amp, scie), s2 = osc(sec, (t) => f(t) * 0.5, (t) => amp(t) * 0.8, dent), s3 = osc(sec, (t) => f(t) * 2.01, (t) => amp(t) * 0.35, scie), n = bande(sec, g, (t) => 320 + 5 * f(t), 0.8, (t) => amp(t) * 0.3 * (0.55 + 0.45 * Math.sin(TAU * f(t) * 0.5 * t) ** 2));
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh((s[i] * 0.5 + s2[i] * 0.6 + s3[i] * 0.3 + n[i]) * 1.3); return passeBas(b, () => 1500);
}
function pschitt(dur = 0.7, g = 140010) { const b = buf(dur); ajouter(b, bande(dur, g, (t) => 4200 - 1700 * (t / dur), 0.7, (t) => att(t, 0.006) * expo(t, dur * 0.28)), 0, 1); ajouter(b, bruit(dur, g + 1, () => 7000, (t) => att(t, 0.004) * expo(t, dur * 0.12) * 0.5), 0); return fondu(b, 0.002, 0.15); }
function freins() {
  const b = buf(1.35); ajouter(b, moteur(1.0, (t) => 62 - 30 * t, (t) => 0.7 * (1 - t) ** 0.7, 140020), 0, 0.7);
  ajouter(b, filtreBande(osc(0.6, (t) => 1500 - 420 * t + 18 * Math.sin(TAU * 31 * t), (t) => cloc(t, 0.6) * 0.3, dent), 1900, 1.4), 0.02, 0.8); ajouter(b, osc(0.3, (t) => 90 - 110 * t, (t) => att(t, 0.004) * expo(t, 0.08)), 0.42, 0.9); ajouter(b, pschitt(0.75), 0.55, 0.62); return fondu(b, 0.001, 0.2);
}
function klaxon() { const b = buf(0.62); for (const [t0, d] of [[0, 0.13], [0.2, 0.24]]) for (const [f, v] of [[392, 1], [494, 0.8]]) ajouter(b, passeBas(osc(d, () => f, (t) => att(t, 0.008) * att(d - t, 0.03) * 0.4, scie), () => 2400), t0, v); return fondu(salle(b, 0.18, 0.8, 0.4), 0.002, 0.25); }
function portes() { const b = buf(1.0); ajouter(b, pschitt(0.42, 140040), 0, 0.7); ajouter(b, froisse(0.5, 140041, 640, 0.5), 0.1, 0.9); for (const [t0, v] of [[0.42, 1], [0.5, 0.7]]) { ajouter(b, osc(0.14, (t) => 150 - 260 * t, (t) => expo(t, 0.035)), t0, 0.8 * v); ajouter(b, cloche(620, 0.2, METAL, 0.03, { frappe: 0.6, brillance: 5000 }), t0, 0.25 * v); } return fondu(b, 0.002, 0.2); }
const depart = () => { const b = buf(2.0); ajouter(b, pschitt(0.4, 140050), 0, 0.4); ajouter(b, moteur(2.0, (t) => 34 + 26 * lisse(t / 1.4), (t) => att(t, 0.12) * (1 - 0.75 * lisse((t - 0.6) / 1.4)) * 0.8, 140051), 0, 1); return fondu(b, 0.004, 0.5); };
const passe = () => { const b = buf(3.4); ajouter(b, moteur(3.4, (t) => 40 + 16 * lisse(t / 1.2) - 9 * lisse((t - 1.3) / 1.4), (t) => (t < 0.9 ? 0.35 + 0.65 * lisse(t / 0.9) : 1 - lisse((t - 0.9) / 2.3)) * 0.8, 140060), 0, 1); ajouter(b, bande(3.4, 140061, (t) => 900 - 500 * lisse((t - 0.6) / 1.5), 0.6, (t) => 0.4 * cloc(t, 2.6)), 0); return fondu(b, 0.1, 0.8); };
const arrive = () => { const b = buf(1.5); ajouter(b, moteur(1.5, (t) => 36 + 18 * lisse(t / 1.2), (t) => 0.75 * lisse(t / 1.3), 140070), 0); return fondu(b, 0.05, 0.12); };
const stop = () => { const b = buf(0.9); ajouter(b, cloche(988, 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.25, brillance: 8000 }), 0, 0.6); ajouter(b, cloche(784, 0.7, PARTIELS_CHAUDE, 0.24, { frappe: 0.15, brillance: 7000 }), 0.16, 0.5); return fondu(salle(b, 0.18), 0.001, 0.3); };
const essuie = (g: number) => { const d = 0.34, b = bande(d, 140080 + g, (t) => (g ? 1500 : 1250) + 500 * cloc(t, d), 1.1, (t) => cloc(t, d) * 0.7); ajouter(b, osc(0.08, () => 120, (t) => expo(t, 0.02)), 0.24, 0.5); return fondu(b, 0.01, 0.06); };
const buee = () => { const b = buf(0.55); for (const [t0, f] of [[0, 1500], [0.17, 1850], [0.34, 1620]]) ajouter(b, filtreBande(osc(0.16, (t) => f + 500 * t * 6 + 40 * Math.sin(TAU * 27 * t), (t) => cloc(t, 0.16) * 0.5, dent), 2200, 1.5), t0, 1); ajouter(b, froisse(0.5, 140090, 900, 0.4), 0); return fondu(b, 0.004, 0.08); };
const clignote = () => { const b = buf(0.5); for (const [t0, f] of [[0, 1700], [0.24, 1300]]) ajouter(b, cloche(f, 0.08, METAL, 0.012, { frappe: 0.7, brillance: 7000 }), t0, 0.6); return fondu(b, 0.001, 0.08); };
// ------------------------------------------------------------------ La maison
const reveil = () => { const b = buf(0.5); for (const t0 of [0, 0.16]) ajouter(b, osc(0.09, () => 1760, (t) => att(t, 0.004) * att(0.09 - t, 0.01) * 0.4, dent), t0); return fondu(b, 0.002, 0.08); };
const fenetre = () => { const b = buf(0.7); ajouter(b, cloche(880, 0.12, METAL, 0.02, { frappe: 0.7, brillance: 6000 }), 0, 0.5); ajouter(b, filtreBande(osc(0.4, (t) => 420 + 260 * t, (t) => cloc(t, 0.4) * 0.35, dent), 1300, 1.3), 0.06); ajouter(b, osc(0.2, (t) => 130 - 200 * t, (t) => expo(t, 0.05)), 0.4, 0.8); ajouter(b, bande(0.5, 140100, () => 1300, 0.6, (t) => 0.4 * cloc(t, 0.5)), 0.2); return fondu(b, 0.001, 0.15); };
const papiers = () => { const b = buf(1.1), r = rng(140110); for (let k = 0; k < 9; k++) ajouter(b, froisse(0.2 + 0.15 * r(), 140111 + k, 1600 + 1800 * r(), 0.7), 0.75 * r(), 0.5); return fondu(b, 0.004, 0.2); };
const mainVitre = () => { const b = buf(0.4); ajouter(b, osc(0.16, (t) => 210 - 300 * t, (t) => expo(t, 0.03)), 0, 0.9); ajouter(b, bruit(0.05, 140120, () => 3200, (t) => expo(t, 0.008)), 0, 0.6); ajouter(b, cloche(1320, 0.3, VERRE, 0.05, { frappe: 0.1, brillance: 5000 }), 0.004, 0.18); return fondu(b, 0.0006, 0.1); };
const lit = () => { const b = buf(0.5); for (const [t0, f] of [[0, 460], [0.12, 540], [0.26, 430]]) ajouter(b, filtreBande(osc(0.12, (t) => f * (1 + 0.4 * t * 8), (t) => cloc(t, 0.12) * 0.5, dent), 1100, 1.6), t0, 0.7); ajouter(b, osc(0.14, (t) => 100 - 120 * t, (t) => expo(t, 0.04)), 0, 0.7); return fondu(b, 0.002, 0.1); };
const ronfle = () => { const d = 1.7, b = bande(d, 140130, (t) => (t < 0.9 ? 260 : 700), 1.1, (t) => (t < 0.9 ? cloc(t, 0.9) * (0.45 + 0.55 * Math.sin(TAU * 27 * t) ** 2) * 0.9 : cloc(t - 0.95, 0.7) * 0.35)); return fondu(b, 0.03, 0.2); };
const planche = () => { const b = buf(0.4); ajouter(b, filtreBande(osc(0.3, (t) => 190 + 90 * t + 12 * Math.sin(TAU * 19 * t), (t) => cloc(t, 0.3) * 0.5, dent), 760, 1.4), 0); return fondu(b, 0.01, 0.08); };
const metre = () => { const d = 1.0, b = bande(d, 140140, (t) => 3000 + 500 * Math.sin(TAU * 2 * t), 1.4, (t) => cloc(t, d) ** 0.5 * 0.5 * (0.4 + 0.6 * Math.sin(TAU * 24 * t) ** 2)); ajouter(b, filtreBande(osc(d, () => 1400, (t) => cloc(t, d) * 0.12, scie), 2600, 1.5), 0); return fondu(b, 0.02, 0.12); };
const metreClac = () => { const b = buf(0.35); ajouter(b, bande(0.2, 140145, (t) => 2600 + 5000 * t, 1.2, (t) => 0.6 * (t / 0.2)), 0); ajouter(b, cloche(1240, 0.12, METAL, 0.02, { frappe: 0.8, brillance: 8000 }), 0.19, 0.9); return fondu(b, 0.002, 0.08); };
const chat = () => fondu(salle(chant((t) => 520 + 260 * cloc(t, 0.45) - 120 * t, 0.5, "ah", { amp: (t) => cloc(t, 0.5) ** 0.7 * 0.6, souffle: 0.12 }), 0.1), 0.01, 0.15);
// ------------------------------------------------------------------ Neige et eau
const neigePas = (g: number) => { const b = buf(0.3), r = rng(140200 + g); for (let k = 0; k < 9; k++) ajouter(b, bande(0.05, 140210 + g * 20 + k, () => 1300 + 2300 * r(), 1.3, (t) => expo(t, 0.012)), 0.014 * k + 0.01 * r(), 0.7 * (1 - k / 11)); ajouter(b, osc(0.12, (t) => 110 - 170 * t, (t) => expo(t, 0.028)), 0, 0.7); return fondu(b, 0.001, 0.06); };
const saut = () => { const b = buf(0.7); ajouter(b, osc(0.3, (t) => 95 - 120 * t, (t) => att(t, 0.003) * expo(t, 0.07)), 0, 1); ajouter(b, bande(0.6, 140250, (t) => 1500 - 900 * t, 0.7, (t) => att(t, 0.005) * expo(t, 0.14)), 0, 0.8); return fondu(b, 0.001, 0.15); };
function vague() {
  const d = 2.6, b = bande(d, 140300, (t) => 500 + 1900 * cloc(t, 1.7), 0.55, (t) => (att(t, 0.1) * expo(Math.max(0, t - 0.4), 0.55))), r = rng(140301); ajouter(b, bande(d, 140302, (t) => 190 + 120 * cloc(t, 1.5), 0.7, (t) => att(t, 0.05) * expo(t, 0.5)), 0, 1.1); ajouter(b, osc(0.5, (t) => 70 - 30 * t, (t) => att(t, 0.01) * expo(t, 0.16)), 0, 0.8);
  for (let k = 0; k < 70; k++) ajouter(b, ploc(0.6 + 1.5 * r(), 0.05), 0.4 + 1.9 * r() ** 0.8, 0.05 + 0.12 * r()); for (let k = 0; k < 16; k++) ajouter(b, cloche(mf([77, 81, 84, 89, 93][k % 5]), 0.8, PARTIELS_CHAUDE, 0.24, { frappe: 0.02, brillance: 7000 }), 0.15 + 0.08 * k, 0.06); return fondu(salle(b, 0.25, 0.85, 0.6), 0.004, 0.6);
}
function ploc(k = 1, d = 0.08) { return osc(d, (t) => 600 * k + 1500 * k * (t / d) ** 2, (t) => att(t, 0.002) * expo(t, d * 0.28)); }
const gouttes = () => { const b = buf(1.2), r = rng(140320); for (let k = 0; k < 9; k++) ajouter(b, ploc(0.8 + 0.9 * r(), 0.07), 1.05 * r(), 0.3 + 0.4 * r()); return fondu(salle(b, 0.12), 0.002, 0.15); };
const frisson = () => { const b = bande(1.0, 140330, (t) => 2400 + 300 * Math.sin(TAU * 9 * t), 1.1, (t) => cloc(t, 1.0) * 0.4 * (0.4 + 0.6 * Math.sin(TAU * 11 * t) ** 2)); for (let k = 0; k < 9; k++) ajouter(b, bruit(0.02, 140340 + k, () => 5200, (t) => expo(t, 0.003)), 0.12 + k * 0.075, 0.35); return fondu(b, 0.02, 0.15); };
// ------------------------------------------------------------------ Dans le bus
const bois = (g: number) => { const b = buf(0.24); ajouter(b, osc(0.13, (t) => 135 + 14 * g - 200 * t, (t) => expo(t, 0.03)), 0, 0.9); ajouter(b, bande(0.08, 140400 + g, () => 1500 + 200 * g, 1, (t) => expo(t, 0.014)), 0, 0.5); ajouter(b, bande(0.12, 140410 + g, () => 3200, 1, (t) => cloc(t, 0.12) * 0.25), 0.05); return fondu(b, 0.0008, 0.05); };
const siege = () => { const b = froisse(0.32, 140420, 700, 0.6); ajouter(b, osc(0.16, (t) => 120 - 160 * t, (t) => expo(t, 0.04)), 0.05, 0.7); return fondu(b, 0.003, 0.08); };
const sac = () => { const b = froisse(0.4, 140430, 1900, 0.6); ajouter(b, froisse(0.25, 140431, 900, 0.5), 0.12); return fondu(b, 0.004, 0.1); };
const photo = () => { const b = froisse(0.22, 140440, 2600, 0.5); ajouter(b, bruit(0.04, 140441, () => 2600, (t) => expo(t, 0.008)), 0.14, 0.6); return fondu(b, 0.002, 0.06); };
const feu = () => { const b = buf(0.4); ajouter(b, cloche(420, 0.16, METAL, 0.022, { frappe: 0.6, brillance: 4000 }), 0, 0.6); ajouter(b, osc(0.34, () => 100, (t) => cloc(t, 0.34) * 0.25, dent), 0.02); return fondu(b, 0.001, 0.1); };
const cabas = () => sac();
// ------------------------------------------------------------------ Les gens, sans un mot
function unRire(f: number, g: number, n = 6, v = "ah") { const b = buf(0.17 * n + 0.3), r = rng(g); for (let k = 0; k < n; k++) { const d = 0.1 + 0.03 * r(), h = f * (1.12 - 0.03 * k + 0.05 * r()); ajouter(b, chant((t) => h * (1 - 0.7 * t), d + 0.04, v, { amp: (t) => cloc(t, d + 0.02) ** 0.8 * 0.6, souffle: 0.25 }), k * (0.155 + 0.015 * r()), 1 - k * 0.07); } return b; }
const rires = () => { const b = buf(2.0); ajouter(b, unRire(330, 140500, 9), 0, 0.55); ajouter(b, unRire(268, 140510, 8, "oh"), 0.12, 0.5); ajouter(b, unRire(392, 140520, 9, "ah"), 0.06, 0.42); ajouter(b, unRire(300, 140530, 5), 1.0, 0.4); return fondu(salle(b, 0.12), 0.004, 0.25); };
const rire = (g: number) => fondu(salle(unRire(g ? 205 : 300, 140540 + g, 5, g ? "oh" : "ah"), 0.12), 0.004, 0.12);
const oh = () => { const b = buf(0.8); [[262, "oh"], [330, "oh"], [196, "oh"], [392, "oh"]].forEach(([f, v], i) => ajouter(b, chant((t) => (f as number) * (1 + 0.12 * cloc(t, 0.6)), 0.62, v as string, { amp: (t) => cloc(t, 0.62) ** 0.7 * 0.5, souffle: 0.2 }), 0.03 * i, 0.5)); return fondu(salle(b, 0.2, 0.82, 0.4), 0.01, 0.2); };
const bravo = () => { const b = buf(2.4), r = rng(140560); for (let k = 0; k < 70; k++) ajouter(b, bande(0.05, 140561 + k, () => 900 + 1500 * r(), 0.9, (t) => att(t, 0.001) * expo(t, 0.01)), 0.1 + 2.1 * r(), 0.25 + 0.5 * r()); ajouter(b, oh(), 0, 0.5); ajouter(b, unRire(320, 140570, 6), 0.5, 0.25); return fondu(salle(b, 0.18), 0.02, 0.4); };
const coucou = () => { const b = buf(0.6); for (const [t0, f] of [[0, 660], [0.17, 830]]) ajouter(b, cloche(f, 0.4, PARTIELS_CHAUDE, 0.12, { frappe: 0.1, brillance: 6000 }), t0, 0.5); return fondu(salle(b, 0.18), 0.001, 0.2); };
const soupir = () => fondu(bande(0.9, 140580, (t) => 1300 - 600 * t, 0.7, (t) => cloc(t, 0.9) ** 1.2 * 0.6), 0.02, 0.2);
const inspire = () => fondu(bande(0.45, 140590, (t) => 900 + 1900 * t, 0.8, (t) => (t / 0.45) ** 1.5 * att(0.45 - t, 0.04) * 0.7), 0.02, 0.04);
const cri = () => { const b = bande(0.5, 140595, (t) => 1500 + 500 * cloc(t, 0.5), 0.7, (t) => cloc(t, 0.5) * 0.7); return fondu(b, 0.01, 0.12); };
const coeur = () => { const b = buf(0.6); for (const [t0, v] of [[0, 1], [0.2, 0.7]]) ajouter(b, osc(0.2, (t) => 62 - 70 * t, (t) => att(t, 0.006) * expo(t, 0.05)), t0, v); return fondu(b, 0.002, 0.15); };
const whoosh = () => fondu(bande(0.5, 140600, (t) => 500 + 1900 * cloc(t, 0.5), 0.7, (t) => cloc(t, 0.5) ** 1.4 * 0.8), 0.01, 0.1);
const tissu = () => fondu(froisse(0.3, 140610, 1200, 0.7), 0.004, 0.08);
/** Trois petites notes chaudes : la chaleur du bus (motif original). */
const motif = (court = false) => { const N = court ? [77, 81] : [72, 77, 81, 84], b = buf(court ? 1.2 : 2.2); N.forEach((m, i) => ajouter(b, cloche(mf(m), 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.05, brillance: 5000 }), i * 0.24, 0.4)); return fondu(salle(b, 0.3, 0.86, 0.6), 0.002, 0.5); };

// ------------------------------------------------------------------ Boucles
const ralenti = () => periodique(moteur(8, () => 29, (t) => 0.55 + 0.05 * Math.sin(TAU * 0.25 * t), 141000), (y) => passeBas(passeHaut(y, 32), () => 900));
function route() { const m = moteur(8, (t) => 43 + 1.5 * Math.sin(TAU * 0.125 * t), () => 0.42, 141010), v = vent(8, 141011, 420), out = new Float32Array(m.length); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.6 + (v[i] ?? 0) * 0.45; for (const [t0, g] of [[1.3, 1], [1.42, 0.7], [4.8, 0.9], [4.92, 0.6], [6.7, 0.5]]) dansBoucle(out, osc(0.12, (t) => 85 - 90 * t, (t) => expo(t, 0.03)), t0, 0.35 * g); return periodique(out, (y) => passeBas(passeHaut(y, 36), () => 1300)); }
function nuit() { const v = vent(8, 141020, 300), w = vent(8, 141021, 1500), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.8 + (w[i] ?? 0) * 0.2; return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 2600)); }
function cabine() { const m = murmure(8, 141030, 9), out = new Float32Array(m.length), r = rng(141031); for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.7; for (let k = 0; k < 6; k++) dansBoucle(out, froisse(0.35, 141040 + k, 900 + 700 * r(), 0.5), 8 * r(), 0.12); return periodique(out, (y) => passeBas(passeHaut(y, 140), () => 2300)); }

export function genererBus(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("ralenti", ralenti()); w("route", route()); w("nuit", nuit()); w("cabine", cabine());
  w("freins", freins()); w("pschitt", pschitt()); w("klaxon", klaxon()); w("portes", portes()); w("depart", depart()); w("passe", passe()); w("arrive", arrive()); w("stop", stop()); w("essuie-1", essuie(0)); w("essuie-2", essuie(1)); w("buee", buee()); w("clignote", clignote());
  w("reveil", reveil()); w("fenetre", fenetre()); w("papiers", papiers()); w("main-vitre", mainVitre()); w("lit", lit()); w("ronfle", ronfle()); w("planche", planche()); w("metre", metre()); w("metre-clac", metreClac()); w("chat", chat());
  for (let k = 0; k < 3; k++) { w(`neige-${k + 1}`, neigePas(k)); w(`bois-${k + 1}`, bois(k)); } w("saut", saut()); w("vague", vague()); w("gouttes", gouttes()); w("ploc-1", fondu(ploc(1), 0.001, 0.02)); w("ploc-2", fondu(ploc(1.35), 0.001, 0.02)); w("frisson", frisson());
  w("siege", siege()); w("sac", cabas()); w("photo", photo()); w("feu", feu());
  w("rires", rires()); w("rire-1", rire(0)); w("rire-2", rire(1)); w("oh", oh()); w("bravo", bravo()); w("coucou", coucou()); w("soupir", soupir()); w("inspire", inspire()); w("cri", cri()); w("coeur", coeur());
  w("whoosh", whoosh()); w("tissu", tissu()); w("motif", motif()); w("motif-court", motif(true));
}
