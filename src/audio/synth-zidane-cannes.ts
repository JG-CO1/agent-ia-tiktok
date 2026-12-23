/**
 * Bruitages du lieu « cannes » (Zidane, chapitre 2 : l'arrivée, les frites, les suspensions, le banc, le seau, 1989, le premier but).
 * 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Bord de mer : mouette, vague, pas, valise, etiquette, frotte-tissu.   Cuisine : friture, frites, plat, pain, couvercle, aplatit, croque, mache, tape.
 *   Salon : plumeau, decroche, cadran, sonne, carte, coeur.   Terrain : ballon, frappe, course, glisse, choc, chute, bouscule, sifflet, sifflet-court,
 *   carton, page, tonnerre, bourrasque, banc-grince, assoit, banc-file, banc-pose, pigeon, passe.
 *   Vestiaire : porte, pas-boue, seau, anse, plouf, essore, frotte, frotte-2, bulle, brille, vitre, boue, decolle, avenir, souffle.
 *   Stade : crampons, clameur, but, filet, plonge, coup-envoi, oups, confettis.
 *   Boucles (8 s, sans raccord) : amb-mer, amb-chambre, amb-cuisine, amb-salon, amb-terrain, amb-pluie, amb-neige, amb-vestiaire, amb-tunnel, amb-stade.
 * Générés dans video/public/sfx/zidane-cannes/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, periodique, passeBas, passeHaut, filtreBande, cloche, murmure, vent, lisse, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.42);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return fondu(x, 0.0005, Math.min(0.3, queue * 0.6));
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function boucleDans(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const riche = (p: number) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.16 * Math.sin(4 * p);
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];
const TOLE: Partiel[] = [[1, 1, 1], [1.43, 0.7, 0.8], [2.17, 0.6, 0.6], [3.4, 0.4, 0.4], [4.9, 0.26, 0.26], [6.8, 0.14, 0.16]];
const GRES: Partiel[] = [[1, 1, 1], [2.6, 0.5, 0.4], [4.7, 0.25, 0.24], [7.4, 0.1, 0.12]];
const TIMBRE: Partiel[] = [[1, 1, 1], [2.01, 0.42, 0.6], [2.98, 0.3, 0.42], [5.1, 0.16, 0.2]];
/** Coup sourd accordé : le corps de tous les chocs. */
const coup = (f: number, d: number, v = 1) => osc(Math.max(0.12, d * 5), (t) => f * (1 + 0.9 * expo(t, 0.018)), (t) => att(t, 0.002) * expo(t, d) * v);
/** Toc de bois. */
const toc = (f: number, v = 1) => { const b = buf(0.3); ajouter(b, osc(0.2, (t) => f * (1 + 0.12 * expo(t, 0.01)), (t) => att(t, 0.0008) * expo(t, 0.028) * v), 0); ajouter(b, osc(0.14, () => f * 2.63, (t) => att(t, 0.0006) * expo(t, 0.012) * 0.45 * v), 0); ajouter(b, bande(0.05, Math.round(f), () => f * 4, 0.9, (t) => expo(t, 0.006) * 0.5 * v), 0); return b; };

// ------------------------------------------------------------------ Bord de mer
/** Cri de mouette : trois ou quatre appels qui retombent. */
function mouette(g: number, n: number) {
  const b = buf(0.34 * n + 0.5), r = rng(g);
  for (let i = 0; i < n; i++) { const d = 0.26 + 0.06 * r(), h = 1250 + 260 * r() - 90 * i; ajouter(b, osc(d, (t) => h * (0.72 + 0.5 * cl(d, t) - 0.22 * (t / d)) * (1 + 0.02 * Math.sin(TAU * 31 * t)), (t) => att(t, 0.02) * cl(d, t) ** 0.7 * (1 - 0.14 * i), (p) => Math.sin(p) + 0.55 * Math.sin(2 * p) + 0.35 * Math.sin(3 * p)), i * 0.34); }
  return salle(filtreBande(b, 2100, 0.7), 0.3, 0.82, 0.6);
}
const vague = () => { const b = buf(3.6); ajouter(b, bruit(3.4, 11, (t) => 420 + 2600 * cl(2.2, t), (t) => lisse(t / 1.1) * (1 - lisse((t - 1.3) / 2.1))), 0); ajouter(b, bande(2.2, 13, (t) => 3600 - 900 * t, 0.7, (t) => cl(2.2, t) ** 2 * 0.4), 1.2); return fondu(b, 0.1, 0.5); };
const pas = (g: number, clair: number) => { const b = buf(0.32); ajouter(b, coup(82, 0.045, 0.9), 0); ajouter(b, bruit(0.2, g, (t) => clair * expo(t, 0.06) + 300, (t) => att(t, 0.003) * expo(t, 0.05) * 0.9), 0.004); return fondu(b, 0.0005, 0.08); };
const valise = () => { const b = buf(0.8); ajouter(b, coup(96, 0.07, 1), 0); ajouter(b, toc(310, 0.7), 0.004); ajouter(b, toc(268, 0.4), 0.075); ajouter(b, cloche(1240, 0.4, TIMBRE, 0.05, { frappe: 0.2 }), 0.03, 0.22); return salle(b, 0.18, 0.76, 0.3); };
const etiquette = () => { const b = buf(0.7), r = rng(17); for (let i = 0; i < 9; i++) { const d = 0.05 + 0.05 * r(); ajouter(b, bande(d, 18 + i, () => 2100 + 2400 * r(), 0.9, (t) => cl(d, t) ** 1.3 * (0.4 + 0.6 * r())), i * 0.055); } return fondu(b, 0.004, 0.12); };
const tissu = () => { const b = buf(0.6); ajouter(b, bande(0.55, 31, (t) => 900 + 900 * cl(0.55, t), 0.7, (t) => cl(0.55, t) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 43))), 0); return fondu(b, 0.02, 0.15); };

// ------------------------------------------------------------------ Cuisine
/** Friture qui pétille. */
function friture() { const b = bande(2.6, 41, () => 4300, 0.5, (t) => lisse(t / 0.25) * (1 - lisse((t - 1.6) / 1)) * 0.45), r = rng(43); for (let i = 0; i < 90; i++) { const f = 1700 + 3600 * r(), v = 0.2 + 0.5 * r(); ajouter(b, osc(0.03, () => f, (t) => att(t, 0.0005) * expo(t, 0.004) * v), 2.2 * r()); } return fondu(b, 0.03, 0.5); }
/** Cascade de frites : petits chocs secs et creux, de plus en plus serrés. */
function frites(n: number, dur: number, g: number) { const b = buf(dur + 0.25), r = rng(g); for (let i = 0; i < n; i++) { const t0 = dur * (i / n) ** 0.85 + 0.02 * r(), f = 420 + 520 * r(), v = 0.35 + 0.6 * r(); ajouter(b, osc(0.06, (t) => f * (1 + 0.5 * expo(t, 0.006)), (t) => att(t, 0.0008) * expo(t, 0.011) * v), t0); ajouter(b, bande(0.035, g + i, () => 3000 + 1700 * r(), 0.9, (t) => expo(t, 0.006) * v * 0.7), t0); } return fondu(b, 0.001, 0.08); }
const plat = () => { const b = buf(1.1); ajouter(b, cloche(910, 0.9, GRES, 0.09, { frappe: 0.4 }), 0, 0.7); ajouter(b, coup(140, 0.06, 0.9), 0); ajouter(b, cloche(1010, 0.6, GRES, 0.05, { frappe: 0.2 }), 0.09, 0.3); return salle(b, 0.16, 0.76, 0.35); };
/** Croûte coupée : va-et-vient du couteau, miettes. */
function painCoupe() { const b = buf(1.0), r = rng(61); for (let i = 0; i < 4; i++) ajouter(b, bande(0.17, 62 + i, (t) => 1500 + 1500 * (i % 2 ? t / 0.17 : 1 - t / 0.17), 1.1, (t) => cl(0.17, t) ** 0.8 * (0.5 + 0.5 * Math.abs(Math.sin(t * 260)))), i * 0.18); for (let i = 0; i < 18; i++) ajouter(b, osc(0.02, () => 2300 + 2000 * r(), (t) => expo(t, 0.003) * 0.4 * r()), 0.75 * r()); return fondu(b, 0.003, 0.15); }
const poseFrite = () => { const b = buf(0.16); ajouter(b, osc(0.1, (t) => 560 * (1 + 0.4 * expo(t, 0.008)), (t) => att(t, 0.001) * expo(t, 0.016)), 0); ajouter(b, bande(0.05, 73, () => 2600, 0.8, (t) => expo(t, 0.008) * 0.6), 0); return fondu(b, 0.0005, 0.04); };
const couvercle = () => { const b = buf(0.5); ajouter(b, coup(150, 0.05, 0.9), 0); ajouter(b, bruit(0.3, 81, (t) => 1500 * expo(t, 0.09) + 250, (t) => att(t, 0.004) * expo(t, 0.07) * 0.8), 0); return fondu(b, 0.001, 0.12); };
/** Le pain qu'on aplatit : craquement étouffé et petit couinement comique. */
function aplatit() { const b = buf(0.7), r = rng(91); ajouter(b, osc(0.36, (t) => 240 + 420 * (t / 0.36) ** 1.5, (t) => cl(0.36, t) ** 1.2 * 0.45, riche), 0.02); for (let i = 0; i < 26; i++) ajouter(b, bande(0.03, 92 + i, () => 1400 + 2400 * r(), 1, (t) => expo(t, 0.006) * (0.4 + 0.6 * r())), 0.36 * r()); ajouter(b, coup(120, 0.05, 0.6), 0.3); return fondu(b, 0.004, 0.12); }
/** Première bouchée : la croûte éclate. */
function croque() { const b = buf(0.6), r = rng(121); for (let i = 0; i < 44; i++) { const t0 = 0.2 * r() ** 1.6 + (i > 30 ? 0.14 : 0), v = 0.4 + 0.6 * r(); ajouter(b, bande(0.035, 122 + i, () => 1100 + 3600 * r(), 1, (t) => expo(t, 0.007) * v), t0); } ajouter(b, coup(210, 0.03, 0.7), 0.01); return fondu(b, 0.0005, 0.12); }
function mache() { const b = buf(1.3), r = rng(181); for (let k = 0; k < 4; k++) { const t0 = k * 0.3; ajouter(b, bruit(0.16, 182 + k, (t) => 800 + 900 * cl(0.16, t), (t) => cl(0.16, t) * 0.7), t0); for (let i = 0; i < 6; i++) ajouter(b, bande(0.03, 190 + k * 7 + i, () => 1500 + 1600 * r(), 1, (t) => expo(t, 0.005) * (0.6 - 0.1 * k)), t0 + 0.12 * r()); } return fondu(passeBas(b, () => 3200), 0.01, 0.15); }
const tape = () => { const b = buf(0.3); ajouter(b, coup(128, 0.045, 1), 0); ajouter(b, bande(0.09, 211, () => 900, 0.7, (t) => att(t, 0.001) * expo(t, 0.018) * 0.7), 0); return fondu(b, 0.0005, 0.08); };

// ------------------------------------------------------------------ Salon
const plumeau = () => { const b = buf(0.9); for (let i = 0; i < 3; i++) ajouter(b, bande(0.24, 221 + i, (t) => 2300 + 1500 * (i % 2 ? t / 0.24 : 1 - t / 0.24), 0.6, (t) => cl(0.24, t) ** 1.7 * 0.8), i * 0.27); return fondu(b, 0.02, 0.15); };
const decroche = () => { const b = buf(0.8); ajouter(b, toc(620, 0.8), 0); ajouter(b, toc(480, 0.5), 0.07); ajouter(b, cloche(1980, 0.6, TIMBRE, 0.14, { frappe: 0.1 }), 0.05, 0.3); return salle(b, 0.12, 0.72, 0.25); };
/** Cadran qui revient : cliquetis réguliers. */
const cadranB = () => { const b = buf(1.0); ajouter(b, bande(0.3, 231, (t) => 1300 + 1500 * t, 1.1, (t) => cl(0.3, t) * 0.4), 0); for (let i = 0; i < 8; i++) ajouter(b, toc(880 + 14 * i, 0.5), 0.34 + i * 0.07); return fondu(b, 0.004, 0.12); };
/** Tonalité lointaine dans l'écouteur : deux notes feutrées. */
const ligne = () => { const b = buf(1.5); for (const t0 of [0, 0.75]) ajouter(b, osc(0.5, () => 440, (t) => lisse(t / 0.03) * (1 - lisse((t - 0.44) / 0.05)) * 0.6), t0); return fondu(filtreBande(b, 520, 1.2), 0.01, 0.1); };
const carte = () => { const b = buf(0.5); ajouter(b, bande(0.24, 241, (t) => 1500 + 3800 * t, 0.7, (t) => cl(0.24, t) ** 1.5), 0); ajouter(b, toc(1050, 0.35), 0.21); return fondu(b, 0.01, 0.1); };
/** Tendresse : trois notes de verre qui montent. */
const coeur = () => { const b = buf(2.2); [659.3, 830.6, 987.8].forEach((f, i) => ajouter(b, cloche(f, 1.6, VERRE, 0.5, { frappe: 0.05 }), i * 0.14, 0.5)); return salle(b, 0.45, 0.85, 0.7); };

// ------------------------------------------------------------------ Terrain
const ballon = (f: number, v: number) => { const b = buf(0.34); ajouter(b, osc(0.28, (t) => f * (1 + 0.7 * expo(t, 0.014)), (t) => att(t, 0.0015) * expo(t, 0.045)), 0); ajouter(b, bande(0.06, Math.round(f * 3), () => 1500, 0.8, (t) => expo(t, 0.01) * v), 0); return fondu(b, 0.0005, 0.08); };
/** Grande frappe : cuir, air, écho du stade. */
const frappe = () => { const b = buf(0.8); ajouter(b, coup(92, 0.09, 1.1), 0); ajouter(b, osc(0.16, (t) => 310 * (1 + 0.6 * expo(t, 0.012)), (t) => att(t, 0.001) * expo(t, 0.03) * 0.8), 0); ajouter(b, bande(0.09, 251, () => 2100, 0.7, (t) => expo(t, 0.014) * 0.9), 0); ajouter(b, bande(0.5, 253, (t) => 1500 - 1500 * t, 0.7, (t) => cl(0.5, t) ** 1.4 * 0.3), 0.03); const s = salle(b, 0.3, 0.82, 0.5); for (let i = 0; i < s.length; i++) s[i] = sat(s[i], 1.4); return s; };
function course() { const b = buf(1.15), r = rng(261); for (let i = 0; i < 5; i++) { const t0 = i * 0.22; ajouter(b, coup(74 + 8 * r(), 0.04, 0.8), t0); ajouter(b, bruit(0.12, 262 + i, () => 1500 + 500 * r(), (t) => att(t, 0.004) * expo(t, 0.03) * 0.7), t0); } return fondu(b, 0.001, 0.12); }
const glisse = () => { const b = buf(0.9); ajouter(b, bruit(0.85, 271, (t) => 2600 - 1900 * (t / 0.85), (t) => att(t, 0.03) * (1 - lisse((t - 0.35) / 0.5)) * (0.75 + 0.25 * Math.sin(t * 67))), 0); return fondu(b, 0.01, 0.2); };
const choc = () => { const b = buf(0.55); ajouter(b, coup(70, 0.09, 1.2), 0); ajouter(b, toc(230, 0.8), 0); ajouter(b, bruit(0.2, 281, (t) => 2200 * expo(t, 0.05) + 200, (t) => expo(t, 0.045) * 0.8), 0); const s = salle(b, 0.18, 0.78, 0.3); for (let i = 0; i < s.length; i++) s[i] = sat(s[i], 1.6); return s; };
const chute = () => { const b = buf(0.75); ajouter(b, coup(60, 0.1, 1.1), 0); ajouter(b, coup(78, 0.06, 0.6), 0.13); ajouter(b, bruit(0.5, 291, (t) => 1500 * expo(t, 0.16) + 200, (t) => att(t, 0.004) * expo(t, 0.12) * 0.7), 0); return fondu(b, 0.0005, 0.18); };
/** Sifflet à bille : deux partiels qui battent, roulement rapide. */
function siffletB(dur: number, g: number) { const b = buf(dur + 0.05), r = rng(g), q = 1 + 0.01 * r(); for (let i = 0; i < dur * SR; i++) { const t = i / SR, e = lisse(t / 0.012) * (1 - lisse((t - dur + 0.05) / 0.05)), w = 0.62 + 0.38 * Math.sin(TAU * 38 * t); b[i] = e * w * (0.6 * Math.sin(TAU * 2350 * q * t + 0.7 * Math.sin(TAU * 38 * t)) + 0.42 * Math.sin(TAU * 2790 * q * t + 0.5 * Math.sin(TAU * 38 * t))); } ajouter(b, aigu(dur, g + 1, (t) => cl(dur, t) * 0.1), 0); return salle(b, 0.26, 0.84, 0.6); }
/** Carton brandi : claquement de carte et souffle. */
const cartonB = () => { const b = buf(0.6); ajouter(b, bande(0.2, 301, (t) => 900 + 4200 * t, 0.7, (t) => cl(0.2, t) ** 1.6 * 0.7), 0); ajouter(b, toc(760, 0.9), 0.17); ajouter(b, coup(110, 0.06, 0.6), 0.17); return salle(b, 0.2, 0.78, 0.3); };
const page = () => { const b = buf(0.55); ajouter(b, bande(0.42, 311, (t) => 1300 + 3000 * cl(0.42, t), 0.6, (t) => cl(0.42, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 90))), 0); ajouter(b, bande(0.06, 313, () => 2400, 0.8, (t) => expo(t, 0.012) * 0.7), 0.36); return fondu(b, 0.01, 0.1); };
function tonnerre() { const b = buf(3.0), r = rng(321); ajouter(b, bruit(2.9, 322, (t) => 420 * expo(t, 0.8) + 70, (t) => att(t, 0.01) * expo(t, 0.75) * 1.2), 0); for (let i = 0; i < 6; i++) ajouter(b, coup(44 + 16 * r(), 0.2, 0.8 * (1 - i * 0.12)), 0.05 + i * 0.24 + 0.1 * r()); return fondu(b, 0.002, 0.8); }
const bourrasque = () => { const b = buf(2.0); ajouter(b, bande(1.9, 331, (t) => 420 + 620 * cl(1.9, t), 1.6, (t) => cl(1.9, t) ** 1.4), 0); return fondu(b, 0.05, 0.3); };
const grince = (g: number, f: number) => { const b = osc(0.5, (t) => f + f * 0.45 * Math.sin(t * 7) + 26 * Math.sin(t * 61), (t) => cl(0.5, t) ** 1.4 * (0.5 + 0.5 * Math.abs(Math.sin(t * 73))), (p) => sat(riche(p), 1.5)); ajouter(b, toc(f * 1.4, 0.4), 0.3); return salle(filtreBande(b, f * 3, 0.6), 0.12 + g * 0, 0.74, 0.2); };
const assoit = () => { const b = buf(0.7); ajouter(b, coup(98, 0.07, 0.9), 0); ajouter(b, toc(190, 0.6), 0.01); ajouter(b, bande(0.3, 341, (t) => 1100 - 900 * t, 0.7, (t) => cl(0.3, t) ** 1.5 * 0.4), 0); ajouter(b, grince(0, 320), 0.12, 0.4); return fondu(b, 0.001, 0.15); };
/** Le banc qui s'allonge : lattes qui claquent, toujours plus vite et plus loin, sur un souffle grave. */
function bancFile() {
  const D = 3.1, b = buf(D), r = rng(351);
  for (let i = 0, t0 = 0.02; t0 < 2.35; i++, t0 += Math.max(0.034, 0.19 * 0.9 ** i)) { const u = t0 / 2.35, v = (1 - 0.55 * u) * (0.8 + 0.2 * r()); ajouter(b, toc((210 + 90 * (i % 3)) * (1 + 0.9 * u), v), t0); ajouter(b, coup(70 + 20 * u, 0.04, 0.45 * v), t0); }
  ajouter(b, bande(2.7, 353, (t) => 260 + 1500 * (t / 2.7) ** 2, 0.8, (t) => lisse(t / 1.6) * (1 - lisse((t - 2) / 0.7)) * 0.5), 0);
  ajouter(b, osc(2.7, (t) => 58 + 46 * (t / 2.7) ** 2, (t) => lisse(t / 1.4) * (1 - lisse((t - 2) / 0.7)) * 0.35), 0);
  return salle(b, 0.34, 0.86, 0.9);
}
function pigeon() { const b = buf(1.0), r = rng(361); for (let i = 0; i < 11; i++) { const t0 = i * 0.062 + 0.004 * i * r(); ajouter(b, bande(0.05, 362 + i, () => 900 + 500 * r(), 0.7, (t) => cl(0.05, t) * (1 - i * 0.075)), t0); } return fondu(b, 0.002, 0.15); }
const passe = () => { const b = buf(0.7); ajouter(b, bande(0.6, 371, (t) => 500 + 1500 * cl(0.6, t), 1, (t) => cl(0.6, t) ** 2), 0); return fondu(b, 0.02, 0.12); };

// ------------------------------------------------------------------ Vestiaire
const porteV = () => { const b = buf(1.1); ajouter(b, toc(410, 0.6), 0); ajouter(b, osc(0.6, (t) => 390 + 190 * Math.sin(t * 6) + 40 * Math.sin(t * 37), (t) => cl(0.6, t) ** 1.5 * 0.3 * (0.6 + 0.4 * Math.sin(t * 83)), riche), 0.08); ajouter(b, coup(88, 0.08, 0.8), 0.62); ajouter(b, toc(240, 0.6), 0.62); return salle(b, 0.34, 0.84, 0.5); };
/** Pas dans la boue : succion puis bulle. */
const pasBoue = (g: number) => { const b = buf(0.42); ajouter(b, coup(70, 0.05, 0.8), 0); ajouter(b, bruit(0.2, g, (t) => 700 + 900 * t * 5, (t) => cl(0.2, t) * 0.7), 0.02); ajouter(b, osc(0.09, (t) => 260 + 3600 * t, (t) => cl(0.09, t) ** 1.2 * 0.5), 0.17); return salle(b, 0.16, 0.78, 0.25); };
const seau = () => { const b = buf(1.0); ajouter(b, cloche(338, 0.9, TOLE, 0.13, { frappe: 0.6 }), 0, 0.7); ajouter(b, coup(105, 0.06, 0.8), 0); ajouter(b, bruit(0.4, 381, (t) => 1500 + 900 * Math.sin(t * 30), (t) => cl(0.4, t) ** 1.5 * 0.35), 0.06); return salle(b, 0.2, 0.8, 0.4); };
const anse = () => { const b = buf(0.6); for (const [t0, f] of [[0, 1460], [0.11, 1310], [0.27, 1390]] as const) ajouter(b, cloche(f, 0.3, TOLE, 0.05, { frappe: 0.2 }), t0, 0.5); return salle(b, 0.2, 0.78, 0.3); };
function plouf() { const b = buf(1.0), r = rng(391); ajouter(b, osc(0.24, (t) => 190 + 460 * lisse(t / 0.16), (t) => att(t, 0.004) * expo(t, 0.07)), 0); ajouter(b, bruit(0.5, 392, (t) => 3800 * expo(t, 0.16) + 500, (t) => att(t, 0.006) * expo(t, 0.12) * 0.9), 0); for (let i = 0; i < 9; i++) { const f = 500 + 900 * r(); ajouter(b, osc(0.09, (t) => f * (1 + 6 * t), (t) => cl(0.09, t) ** 1.4 * 0.4), 0.14 + 0.5 * r()); } return salle(b, 0.22, 0.8, 0.35); }
/** L'éponge qu'on presse : filet d'eau et gouttes qui s'espacent. */
function essore() { const b = buf(1.2), r = rng(401); ajouter(b, bande(0.5, 402, () => 2600, 0.7, (t) => cl(0.5, t) * 0.5), 0); for (let i = 0; i < 22; i++) { const t0 = (i / 22) ** 1.4 * 1.0, f = 620 + 900 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 8 * t), (t) => att(t, 0.002) * expo(t, 0.018) * (0.5 + 0.4 * r())), t0); } return salle(b, 0.2, 0.8, 0.3); }
/** L'éponge frotte : va-et-vient mouillés. */
function frotte(n: number, pas_: number, g: number, f: number) { const D = n * pas_ + 0.1, b = buf(D), r = rng(g); for (let i = 0; i < n; i++) { const d = pas_ * 0.86; ajouter(b, bande(d, g + i, (t) => f * (i % 2 ? 0.8 + 0.6 * (t / d) : 1.4 - 0.6 * (t / d)), 0.8, (t) => cl(d, t) ** 0.8 * (0.7 + 0.3 * r())), i * pas_); ajouter(b, osc(0.05, (t) => 480 + 5000 * t, (t) => cl(0.05, t) ** 1.5 * 0.22), i * pas_ + d * 0.6); } return salle(b, 0.18, 0.78, 0.25); }
const bulle = (f: number) => { const b = buf(0.22); ajouter(b, osc(0.08, (t) => f * (1 + 9 * t), (t) => cl(0.08, t) ** 1.2), 0); ajouter(b, aigu(0.02, Math.round(f), (t) => expo(t, 0.003) * 0.3), 0.075); return fondu(b, 0.001, 0.06); };
const brille = () => { const b = buf(1.6); [2093, 2637, 3136].forEach((f, i) => ajouter(b, cloche(f, 1.1, VERRE, 0.22, { frappe: 0.05 }), i * 0.055, 0.4 - 0.08 * i)); return salle(b, 0.4, 0.85, 0.6); };
/** Couinement de vitre propre. */
const vitre = (f: number) => { const b = osc(0.34, (t) => f * (1 + 0.28 * Math.sin((t / 0.34) * PI) + 0.012 * Math.sin(TAU * 58 * t)), (t) => cl(0.34, t) ** 1.1 * (0.75 + 0.25 * Math.sin(TAU * 47 * t)), (p) => Math.sin(p) + 0.32 * Math.sin(2 * p) + 0.14 * Math.sin(3 * p)); return salle(b, 0.24, 0.8, 0.3); };
/** La croûte de boue se détache du miroir et dégringole. */
function boue() { const D = 2.1, b = buf(D), r = rng(421); for (let i = 0; i < 90; i++) { const t0 = 1.75 * r() ** 0.9, f = 130 + 520 * r(), v = (0.3 + 0.7 * r()) * (1 - 0.3 * (t0 / 1.75)); ajouter(b, osc(0.08, (t) => f * (1 + 0.5 * expo(t, 0.008)), (t) => att(t, 0.001) * expo(t, 0.016) * v), t0); ajouter(b, bruit(0.05, 430 + i, () => 1200 + 1800 * r(), (t) => expo(t, 0.012) * v * 0.6), t0); } return salle(b, 0.2, 0.8, 0.4); }
/** L'avenir dans la glace : souffle qui s'ouvre, accord de verre, rumeur d'un stade derrière la vitre. */
function avenir() { const D = 3.0, b = buf(D), e = (t: number) => lisse(t / 1.1) * (1 - lisse((t - 2.1) / 0.9)); [261.6, 392, 523.3, 659.3, 784].forEach((f, i) => ajouter(b, osc(D, (t) => f * (1 + 0.0016 * Math.sin(TAU * (4 + 0.3 * i) * t)), (t) => e(t) * (0.42 - 0.06 * i)), 0.03 * i)); ajouter(b, bruit(D, 441, (t) => 300 + 2300 * lisse(t / 1.6), (t) => e(t) * 0.8), 0); [1568, 2093, 2637].forEach((f, i) => ajouter(b, cloche(f, 1.6, VERRE, 0.5, { frappe: 0.05 }), 0.85 + i * 0.12, 0.3)); return salle(b, 0.45, 0.88, 0.9); }
const souffle = () => { const b = buf(0.7); ajouter(b, bande(0.6, 451, (t) => 1300 - 700 * t, 0.7, (t) => att(t, 0.05) * (1 - lisse((t - 0.12) / 0.48))), 0); return fondu(b, 0.01, 0.15); };

// ------------------------------------------------------------------ Stade
function crampons() { const b = buf(1.25), r = rng(461); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const f = 1700 + 1500 * r(); ajouter(b, osc(0.03, () => f, (t) => att(t, 0.0004) * expo(t, 0.005) * (0.5 + 0.4 * r())), i * 0.29 + 0.006 * k + 0.012 * r()); if (!k) ajouter(b, coup(94, 0.04, 0.7), i * 0.29); } return salle(b, 0.4, 0.86, 0.5); }
/** Foule : beaucoup de voyelles sans mot, sur un souffle large. */
function foule(dur: number, monte: number, g: number, n: number) {
  const b = buf(dur), r = rng(g), e = (t: number) => lisse(t / monte) * (1 - lisse((t - dur * 0.5) / (dur * 0.5)));
  for (let v = 0; v < n; v++) { const f = 150 + 330 * r(), d = dur * (0.6 + 0.4 * r()), p = TAU * r(), w = 3 + 4 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.16 * lisse(t / monte) - 0.1 * (t / d) + 0.012 * Math.sin(TAU * w * t + p)), (t) => (0.5 + 0.5 * r() * 0) * cl(d, t) ** 0.6 * 0.12, riche), (dur - d) * r()); }
  const x = filtreBande(b, 900, 0.5);
  for (let i = 0; i < x.length; i++) x[i] = (x[i] * 1.4 + b[i] * 0.3) * e(i / SR);
  ajouter(x, bande(dur, g + 1, () => 1300, 0.4, (t) => e(t) * 0.55), 0);
  return salle(x, 0.35, 0.88, 0.8);
}
const filet = () => { const b = buf(0.8); ajouter(b, bande(0.55, 481, (t) => 3400 - 3200 * t, 0.6, (t) => att(t, 0.004) * expo(t, 0.14)), 0); ajouter(b, bruit(0.3, 483, () => 700, (t) => expo(t, 0.05) * 0.8), 0); for (let i = 0; i < 5; i++) ajouter(b, toc(900 - 90 * i, 0.18), 0.05 + i * 0.06); return fondu(b, 0.001, 0.2); };
const plonge = () => { const b = buf(0.8); ajouter(b, bande(0.3, 491, (t) => 600 + 2600 * t, 0.7, (t) => cl(0.3, t) ** 1.6 * 0.6), 0); ajouter(b, coup(62, 0.09, 1), 0.34); ajouter(b, bruit(0.35, 493, (t) => 1700 * expo(t, 0.1) + 200, (t) => expo(t, 0.09) * 0.6), 0.34); return fondu(b, 0.004, 0.15); };
/** « Oh non » du gardien, bouche fermée : deux notes qui tombent (aucun mot). */
const oups = () => { const b = buf(0.95); ajouter(b, osc(0.3, (t) => 232 - 60 * t, (t) => cl(0.3, t) ** 0.8, riche), 0); ajouter(b, osc(0.5, (t) => 184 - 74 * t, (t) => cl(0.5, t) ** 0.8, riche), 0.34); return salle(passeBas(b, () => 900), 0.16, 0.78, 0.25); };
function confettis() { const b = buf(1.7), r = rng(501); ajouter(b, coup(180, 0.04, 0.8), 0); ajouter(b, bande(0.2, 502, () => 2200, 0.6, (t) => expo(t, 0.03)), 0); for (let i = 0; i < 60; i++) ajouter(b, bande(0.04, 503 + i, () => 3000 + 3600 * r(), 1, (t) => cl(0.04, t) * 0.3 * r()), 0.12 + 1.4 * r()); return fondu(b, 0.0005, 0.35); }

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8;
const F8 = (f: number) => Math.round(f * T8) / T8;
const fond = (g: number, coupe: number, v = 1) => { const b = periodique(bruit(T8, g, () => coupe, () => 1), (x) => passeBas(x, () => coupe)); for (let i = 0; i < b.length; i++) b[i] *= v; return b; };
const ambMer = () => { const b = periodique(bruit(T8, 601, () => 1500, () => 1), (x) => passeBas(x, () => 1500)); for (let i = 0; i < b.length; i++) { const p = (TAU * i) / b.length; b[i] *= 0.45 + 0.35 * Math.sin(p * 2) + 0.18 * Math.sin(p * 3 + 1); } return b; };
function ambChambre() { const b = fond(611, 260), r = rng(613); for (let i = 0; i < 16; i++) boucleDans(b, toc(i % 2 ? 1500 : 1750, 0.05), i * 0.5); for (let k = 0; k < 10; k++) { const t0 = 1.2 + k * 0.5; for (const o of [0, 0.06, 0.12]) boucleDans(b, osc(0.05, () => 4100 + 60 * r(), (t) => cl(0.05, t) * 0.03), t0 + o); } return b; }
function ambCuisine() { const b = fond(621, 420, 0.7), h = periodique(bruit(T8, 623, () => 6200, () => 1), (x) => passeHaut(x, 2600)), r = rng(625); for (let i = 0; i < b.length; i++) b[i] += h[i] * 0.14; for (let i = 0; i < 170; i++) { const f = 1500 + 3300 * r(); boucleDans(b, osc(0.02, () => f, (t) => expo(t, 0.003) * 0.14 * r()), T8 * r()); } return b; }
const ambSalon = () => { const b = fond(631, 240, 0.8); for (let i = 0; i < 8; i++) boucleDans(b, toc(i % 2 ? 720 : 860, 0.12), i); return b; };
function ambTerrain() { const b = vent(T8, 641, 380), g = murmure(T8, 643, 9), r = rng(645); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.5 + g[i] * 0.55; for (let k = 0; k < 9; k++) { const t0 = T8 * r(), h = 2700 + 1300 * r(); for (let j = 0; j < 3; j++) boucleDans(b, osc(0.07, (t) => h * (1 + 1.8 * t), (t) => cl(0.07, t) * 0.05), t0 + j * 0.11); } return b; }
function ambPluie() { const b = periodique(bruit(T8, 651, () => 5600, () => 0.6), (x) => passeHaut(x, 600)), r = rng(653); for (let i = 0; i < 130; i++) { const f = 600 + 1500 * r(); boucleDans(b, osc(0.05, (t) => f * (1 + 14 * t), (t) => cl(0.05, t) * 0.12 * r()), T8 * r()); } return b; }
const ambNeige = () => vent(T8, 661, 520);
function ambVestiaire() { const b = fond(671, 300, 0.8), r = rng(673); for (let i = 0; i < b.length; i++) b[i] += 0.02 * Math.sin((TAU * F8(100) * i) / SR); for (let k = 0; k < 5; k++) { const f = 900 + 500 * r(); boucleDans(b, salle(osc(0.12, (t) => f * (1 + 5 * t), (t) => att(t, 0.002) * expo(t, 0.025) * 0.2), 0.5, 0.86, 0.6), 0.7 + k * 1.55 + 0.3 * r()); } return b; }
function ambStade(coupe: number, g: number) { const b = murmure(T8, g, 20), h = fond(g + 1, 1100); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.8 + h[i] * 0.5 * (0.8 + 0.2 * Math.sin((TAU * 3 * i) / b.length)); return coupe > 3000 ? b : periodique(b, (x) => passeBas(x, () => coupe)); }

export function genererZidaneCannes(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("mouette", mouette(3, 3), 0.6); S("mouette-2", mouette(7, 4), 0.55); S("vague", vague(), 0.6); S("pas", pas(21, 1700)); S("pas-2", pas(23, 2200)); S("valise", valise()); S("etiquette", etiquette(), 0.6); S("tissu", tissu(), 0.5);
  S("friture", friture(), 0.55); S("frites", frites(34, 0.8, 51)); S("frites-2", frites(12, 0.4, 57), 0.6); S("plat", plat()); S("pain", painCoupe(), 0.6); S("pose-frite", poseFrite()); S("couvercle", couvercle()); S("aplatit", aplatit()); S("croque", croque()); S("mache", mache(), 0.55); S("tape", tape());
  S("plumeau", plumeau(), 0.5); S("decroche", decroche()); S("cadran", cadranB(), 0.6); S("ligne", ligne(), 0.45); S("carte", carte(), 0.6); S("coeur", coeur(), 0.6);
  S("ballon", ballon(150, 0.6)); S("ballon-2", ballon(176, 0.5)); S("frappe", frappe()); S("course", course()); S("glisse", glisse()); S("choc", choc()); S("chute", chute()); S("sifflet", siffletB(0.75, 295), 0.6); S("sifflet-court", siffletB(0.24, 297), 0.55); S("carton", cartonB()); S("page", page(), 0.6);
  S("tonnerre", tonnerre()); S("bourrasque", bourrasque(), 0.6); S("grince", grince(0, 280), 0.5); S("grince-2", grince(1, 345), 0.5); S("assoit", assoit()); S("banc-file", bancFile()); S("pigeon", pigeon(), 0.6); S("passe", passe(), 0.6);
  S("porte", porteV()); S("pas-boue", pasBoue(383)); S("pas-boue-2", pasBoue(389)); S("seau", seau()); S("anse", anse(), 0.55); S("plouf", plouf()); S("essore", essore(), 0.6); S("frotte", frotte(4, 0.25, 411, 1700), 0.6); S("frotte-2", frotte(2, 0.25, 417, 2100), 0.6);
  S("bulle", bulle(620), 0.55); S("bulle-2", bulle(840), 0.55); S("brille", brille(), 0.55); S("vitre", vitre(980), 0.5); S("vitre-2", vitre(1210), 0.5); S("boue", boue()); S("avenir", avenir()); S("souffle", souffle(), 0.45);
  S("crampons", crampons(), 0.6); S("clameur", foule(2.6, 1.0, 471, 26)); S("but", foule(3.4, 0.22, 475, 34)); S("filet", filet()); S("plonge", plonge()); S("oups", oups(), 0.6); S("confettis", confettis(), 0.6);
  S("amb-mer", ambMer(), 0.5); S("amb-chambre", ambChambre(), 0.5); S("amb-cuisine", ambCuisine(), 0.5); S("amb-salon", ambSalon(), 0.5); S("amb-terrain", ambTerrain(), 0.5); S("amb-pluie", ambPluie(), 0.5); S("amb-neige", ambNeige(), 0.5); S("amb-vestiaire", ambVestiaire(), 0.5); S("amb-tunnel", ambStade(520, 681), 0.5); S("amb-stade", ambStade(4000, 691), 0.5);
}
