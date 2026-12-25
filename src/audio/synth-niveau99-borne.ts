/**
 * Bruitages du lieu « borne » (Niveau 99) : la place, la Borne, les billes, l'école sous la pluie, le vieux mur. 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Un son par objet : la bille = un verre qu'on frotte ; le rouleau du chiffre = des clics de bois ; la Borne = une note grave.
 *   Borne : paume, borne-monte, borne-note, borne-seule, cent.   Billes : verre, bille-part, bille-loin, vitrine, doree, tient, passe.   Chiffre : rouleau, rouleau-bas, rouleau-long, cherche.
 *   Gens : pas-1, pas-2, pieds, tissu, saut, chute, jappe, banc, poings.   Pluie : flic-1, flic-2, lettres.   Mur : serre, onde, craque, pan, gravats.   Trois jours : jours, grelot, marmite, notes, referme.
 *   Boucles (8 s, sans raccord) : amb-place, amb-soir, amb-pluie, amb-nuit.
 * Générés dans video/public/sfx/niveau99-borne/ ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, murmure, vent, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.002, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.34, 0.6], [4.25, 0.16, 0.35], [6.63, 0.07, 0.2]];

// ------------------------------------------------------------------ La Borne : une note grave (la 1, 55 Hz, et sa quinte)
const grave = (D: number, monte: number, tau: number, force = 1) => { const b = buf(D); for (const [h, a] of [[1, 0.8], [2, 0.5], [3, 0.26], [4, 0.13], [6, 0.06]]) ajouter(b, osc(D, (t) => 55 * h * (1 + 0.0016 * Math.sin(TAU * (0.7 + 0.2 * h) * t)), (t) => lisse(t / monte) * expo(Math.max(0, t - monte), tau / Math.sqrt(h)) * a * force), 0); return b; };
const borneNote = () => salle(grave(1.6, 0.05, 0.5), 0.3, 0.86, 0.8);
/** La lumière monte dans la pierre : la note enfle, un scintillement grimpe. */
const borneMonte = () => { const b = buf(1.6), r = rng(11); ajouter(b, grave(1.6, 0.8, 0.3), 0); for (let i = 0; i < 12; i++) ajouter(b, cloche(660 * 2 ** (i / 7), 0.4, VERRE, 0.08, { frappe: 0.1 }), 0.08 + i * 0.07 + 0.02 * r(), 0.09 + 0.008 * i); return salle(b, 0.3, 0.84, 0.6); };
/** Elle s'allume toute seule : un relais, une inspiration, puis la note qui reste. */
const borneSeule = () => { const b = buf(3.4); ajouter(b, cloche(150, 0.2, BOIS, 0.03, { frappe: 0.7 }), 0, 0.8); ajouter(b, bande(0.8, 21, (t) => 200 + 900 * (t / 0.8) ** 2, 0.7, (t) => (t / 0.8) ** 2 * (1 - lisse((t - 0.7) / 0.1))), 0.02, 0.35); ajouter(b, grave(3.3, 0.35, 1.1), 0.05); return salle(b, 0.4, 0.88, 0.9); };
/** « 100 » : la note la plus grave, une cloche de verre très loin, et l'air qui tremble. */
const cent = () => { const b = buf(4.6); ajouter(b, grave(4.6, 0.03, 1.5), 0); ajouter(b, osc(2.4, (t) => 41 - 4 * t, (t) => att(t, 0.01) * expo(t, 0.7)), 0, 0.9); for (const [f, a, t0] of [[440, 0.24, 0.02], [659.3, 0.2, 0.05], [987.8, 0.12, 0.09]]) ajouter(b, cloche(f, 3.2, VERRE, 1.0, { frappe: 0.05, battement: 0.5 }), t0, a); return salle(b, 0.5, 0.9, 1.2); };
const paume = () => { const b = buf(0.4); ajouter(b, osc(0.16, (t) => 130 + 50 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.03)), 0); ajouter(b, bruit(0.12, 31, () => 1500, (t) => att(t, 0.002) * expo(t, 0.02)), 0, 0.7); ajouter(b, bande(0.24, 33, () => 1900, 0.6, (t) => cl(0.24, t) ** 2), 0.06, 0.16); return salle(b, 0.16, 0.74, 0.3); };

// ------------------------------------------------------------------ Les billes : un verre qu'on frotte
const frotte = (D: number, f0: number, g: number, monte: (t: number) => number = () => 1) => { const b = buf(D); for (const [h, a] of [[1, 1], [1.004, 0.6], [2.32, 0.2], [4.25, 0.06]]) ajouter(b, osc(D, (t) => f0 * h * monte(t) * (1 + 0.003 * Math.sin(TAU * 5.2 * t)), (t) => a * lisse(t / (0.28 * D)) * (1 - lisse((t - 0.6 * D) / (0.4 * D))) * (0.86 + 0.14 * Math.sin(TAU * 7.5 * t))), 0); ajouter(b, bande(D, g, () => 3400, 0.8, (t) => cl(D, t) ** 2), 0, 0.05); return b; };
const verre = () => salle(frotte(1.5, 740, 41), 0.42, 0.88, 0.9);
const billePart = () => { const b = buf(1.5); ajouter(b, frotte(1.4, 740, 43, (t) => 1 + 0.55 * lisse(t / 1.3)), 0); ajouter(b, bande(1.1, 45, (t) => 900 + 2300 * t, 0.7, (t) => cl(1.1, t) ** 1.6), 0.05, 0.22); return salle(b, 0.46, 0.88, 0.9); };
const billeLoin = () => { const b = buf(1.8); ajouter(b, frotte(1.8, 1108, 47), 0, 0.7); ajouter(b, cloche(1661, 1.4, VERRE, 0.4, { frappe: 0.08 }), 0.1, 0.3); return salle(b, 0.6, 0.9, 1.0); };
/** Cent petites billes qui se rangent. */
const vitrine = () => { const b = buf(1.9), r = rng(51), G = [1318.5, 1568, 1760, 2093, 2637]; for (let i = 0; i < 64; i++) ajouter(b, cloche(G[Math.floor(5 * r())] * (r() > 0.6 ? 2 : 1), 0.3, VERRE, 0.05, { frappe: 0.3 }), 0.02 + 1.5 * (i / 64) + 0.02 * r(), 0.12 + 0.14 * r()); return salle(b, 0.26, 0.82, 0.5); };
/** La dorée : un accord chaud, qui respire. */
const doree = () => { const b = buf(2.6); for (const [f, a] of [[220, 0.6], [277.2, 0.45], [329.6, 0.42], [440, 0.3], [659.3, 0.14]]) ajouter(b, osc(2.6, (t) => f * (1 + 0.002 * Math.sin(TAU * 4 * t)), (t) => a * lisse(t / 0.35) * expo(Math.max(0, t - 0.5), 0.9) * (0.8 + 0.2 * Math.cos(TAU * t))), 0); return salle(b, 0.4, 0.88, 0.8); };
const tient = () => { const b = buf(1.4); for (let i = 0; i < 9; i++) ajouter(b, cloche(440 * [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6][i], 0.7, VERRE, 0.16, { frappe: 0.08 }), 0.1 * i, 0.3 - 0.018 * i); return salle(b, 0.36, 0.86, 0.6); };
const passe = () => { const b = buf(0.9); ajouter(b, frotte(0.8, 622, 55, (t) => 1.2 - 0.25 * lisse(t / 0.7)), 0); ajouter(b, bande(0.6, 57, (t) => 1500 + 700 * cl(0.6, t), 0.7, (t) => cl(0.6, t) ** 1.5), 0.05, 0.3); return salle(b, 0.3, 0.84, 0.5); };

// ------------------------------------------------------------------ Le chiffre : des clics de bois
const clic = (f: number, g: number) => { const b = buf(0.16); ajouter(b, cloche(f, 0.14, BOIS, 0.02, { frappe: 0.5 }), 0); ajouter(b, bruit(0.03, g, () => 4200, (t) => expo(t, 0.004)), 0, 0.5); return fondu(b, 0.0005, 0.04); };
/** `n` crans qui ralentissent (ou non), puis le cran qui tombe en place. */
function rouleau(n: number, D: number, f: number, pente: number, g: number) { const b = buf(D + 0.35); for (let i = 0; i < n; i++) ajouter(b, clic(f * (1 + (pente * i) / n), g + i), D * (i / n) ** 1.15, 0.42 + (0.2 * i) / n); ajouter(b, clic(f * (1 + pente) * 0.72, g + 50), D, 1.0); ajouter(b, osc(0.14, () => 118, (t) => att(t, 0.002) * expo(t, 0.03)), D, 0.7); return salle(b, 0.14, 0.74, 0.3); }
function chercheS() { const b = buf(2.7), r = rng(71); let t0 = 0; for (let i = 0; t0 < 2.45; i++) { ajouter(b, clic(620 + 240 * r(), 72 + i), t0, 0.4 + 0.3 * r()); t0 += 0.05 + 0.16 * (t0 / 2.45) ** 2; } return salle(b, 0.2, 0.78, 0.4); }

// ------------------------------------------------------------------ Les gens
const pasP = (g: number, f: number) => { const b = buf(0.24); ajouter(b, osc(0.12, () => f, (t) => att(t, 0.001) * expo(t, 0.018)), 0); ajouter(b, bruit(0.1, g, () => 1500, (t) => att(t, 0.001) * expo(t, 0.016) * 0.8), 0); return fondu(b, 0.001, 0.05); };
/** Tout le monde recule d'un pas : sept paires de pieds, jamais tout à fait ensemble. */
const pieds = () => { const b = buf(0.7), r = rng(81); for (let i = 0; i < 14; i++) ajouter(b, pasP(82 + i, 105 + 90 * r()), 0.02 + 0.26 * r() + (i % 2) * 0.14, 0.5 + 0.5 * r()); ajouter(b, bande(0.45, 99, () => 800, 0.6, (t) => cl(0.45, t)), 0, 0.3); return salle(b, 0.18, 0.76, 0.4); };
const tissu = () => { const b = buf(0.4); ajouter(b, bande(0.3, 101, (t) => 900 + 1200 * cl(0.3, t), 0.7, (t) => cl(0.3, t) ** 1.5), 0); return fondu(b, 0.004, 0.08); };
const saut = () => { const b = buf(0.5); ajouter(b, bande(0.36, 103, (t) => 500 + 1500 * (t / 0.36), 0.7, (t) => cl(0.36, t) ** 1.3), 0.03); ajouter(b, pasP(105, 180), 0, 0.8); return fondu(b, 0.002, 0.08); };
const chute = () => { const b = buf(0.4); ajouter(b, osc(0.2, (t) => 105 + 60 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.04)), 0); ajouter(b, pasP(107, 150), 0, 0.8); ajouter(b, pasP(109, 170), 0.03, 0.6); return salle(b, 0.12, 0.72, 0.25); };
/** Le chien : un petit jappement étonné. */
const jappe = () => { const b = buf(0.34); ajouter(b, osc(0.16, (t) => 520 + 380 * cl(0.16, t) - 700 * t, (t) => cl(0.16, t) ** 0.7, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p) + 0.15 * Math.sin(5 * p)), 0); ajouter(b, bruit(0.12, 111, () => 1900, (t) => cl(0.12, t)), 0, 0.18); return salle(b, 0.12, 0.72, 0.25); };
/** Le banc casse en deux sous ses doigts. */
const banc = () => { const b = buf(0.8), r = rng(121); ajouter(b, cloche(240, 0.3, BOIS, 0.05, { frappe: 0.8 }), 0); for (let i = 0; i < 9; i++) ajouter(b, cloche(300 + 500 * r(), 0.1, BOIS, 0.014, { frappe: 0.9 }), 0.24 * r() ** 2, 0.4 + 0.4 * r()); ajouter(b, osc(0.2, () => 92, (t) => att(t, 0.002) * expo(t, 0.05)), 0.18); ajouter(b, bruit(0.2, 131, () => 2600, (t) => expo(t, 0.03)), 0, 0.7); return salle(b, 0.16, 0.76, 0.4); };
const poings = () => { const b = buf(0.4); ajouter(b, osc(0.12, () => 175, (t) => att(t, 0.001) * expo(t, 0.025)), 0); ajouter(b, bruit(0.06, 141, () => 1500, (t) => att(t, 0.001) * expo(t, 0.012)), 0, 0.7); ajouter(b, cloche(880, 0.3, VERRE, 0.06, { frappe: 0.05 }), 0.01, 0.12); return salle(b, 0.2, 0.76, 0.35); };

// ------------------------------------------------------------------ La pluie
const goutte = (f: number, d = 0.07, m = 1.3) => osc(d, (t) => f * (1 + m * (t / d) ** 1.6), (t) => att(t, 0.002) * expo(t, d * 0.3));
const flic = (g: number) => { const b = buf(0.4), r = rng(g); ajouter(b, bande(0.2, g + 1, (t) => 1900 - 3000 * t, 0.6, (t) => att(t, 0.002) * expo(t, 0.04)), 0); ajouter(b, pasP(g + 2, 140), 0, 0.6); for (let i = 0; i < 9; i++) ajouter(b, goutte(600 + 1200 * r(), 0.05), 0.03 + 0.2 * r(), 0.2 * r()); return fondu(b, 0.001, 0.08); };
/** Cinq lettres qui s'effacent, l'une après l'autre : cinq bulles de verre qui redescendent. */
const lettres = () => { const b = buf(1.5); [988, 880, 784, 659, 523].forEach((f, i) => { ajouter(b, cloche(f, 0.7, VERRE, 0.16, { frappe: 0.06 }), i * 0.2, 0.5 - 0.06 * i); ajouter(b, bande(0.14, 151 + i, () => 2600, 0.8, (t) => cl(0.14, t)), i * 0.2, 0.12); }); return salle(b, 0.5, 0.88, 0.8); };

// ------------------------------------------------------------------ Le mur
const serre = () => { const b = buf(0.8), r = rng(161); for (let i = 0; i < 9; i++) ajouter(b, bruit(0.03, 162 + i, () => 1300 + 600 * r(), (t) => expo(t, 0.006)), 0.03 + 0.055 * i + 0.01 * r(), 0.4 + 0.05 * i); ajouter(b, osc(0.75, (t) => 60 + 34 * t, (t) => (t / 0.75) ** 2 * (1 - lisse((t - 0.68) / 0.07))), 0, 0.7); return fondu(b, 0.003, 0.05); };
const ondeS = () => { const b = buf(1.1); ajouter(b, osc(0.8, (t) => 38 + 95 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.2)), 0); ajouter(b, bande(0.9, 171, (t) => 300 + 1700 * lisse(t / 0.4), 0.6, (t) => att(t, 0.01) * expo(t, 0.24)), 0, 0.6); return salle(b, 0.3, 0.86, 0.7); };
/** La pierre se fend du sol au ciel : une salve de cassures qui grimpe, et tout le bas de l'oreille. */
function craqueS() { const b = buf(2.2), r = rng(181); ajouter(b, osc(1.2, (t) => 34 + 60 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.32)), 0, 1.0); for (let i = 0; i < 30; i++) { const u = i / 30, t0 = 0.75 * u ** 1.2 + 0.015 * r(); ajouter(b, bruit(0.12, 182 + i, () => 1600 + 2600 * u + 900 * r(), (t) => att(t, 0.001) * expo(t, 0.012 + 0.012 * r())), t0, (0.9 - 0.4 * u) * (0.6 + 0.4 * r())); if (i % 3 === 0) ajouter(b, cloche(170 + 240 * u, 0.2, BOIS, 0.03, { frappe: 0.8 }), t0, 0.5); } return salle(b, 0.34, 0.88, 0.9); }
/** Le pan qui glisse : pierre sur pierre, lent, puis le choc sourd. */
const pan = () => { const b = buf(1.9), r = rng(221); ajouter(b, bande(1.2, 222, (t) => 240 + 110 * Math.sin(t * 13), 0.7, (t) => lisse(t / 0.15) * (1 - lisse((t - 1.0) / 0.2)) * (0.7 + 0.3 * Math.sin(TAU * 17 * t))), 0); for (let i = 0; i < 16; i++) ajouter(b, bruit(0.06, 223 + i, () => 900 + 900 * r(), (t) => expo(t, 0.014)), 1.1 * r(), 0.3 * r()); ajouter(b, osc(0.5, (t) => 40 + 40 * expo(t, 0.05), (t) => att(t, 0.003) * expo(t, 0.13)), 1.12, 1.0); ajouter(b, bruit(0.3, 241, () => 700, (t) => expo(t, 0.05)), 1.12, 0.7); return salle(b, 0.3, 0.86, 0.6); };
const gravats = () => { const b = buf(1.8), r = rng(251); for (let i = 0; i < 40; i++) { const u = (i / 40) ** 1.4; ajouter(b, cloche(420 + 900 * r(), 0.08, BOIS, 0.012, { frappe: 0.8 }), 1.6 * u + 0.03 * r(), (0.5 + 0.5 * r()) * (1 - 0.75 * u)); } ajouter(b, bande(1.7, 253, () => 2300, 0.5, (t) => lisse(t / 0.1) * expo(t, 0.5)), 0, 0.3); return salle(b, 0.2, 0.8, 0.4); };

// ------------------------------------------------------------------ Trois jours
/** Le jour, la nuit, le jour, la nuit : trois grands souffles. `D` ≈ 1,5 s. */
const joursS = () => { const b = buf(1.9); for (let i = 0; i < 3; i++) ajouter(b, bande(0.6, 261 + i, (t) => 300 + 1500 * cl(0.6, t), 0.6, (t) => cl(0.6, t) ** 1.4), i * 0.5, 0.8); return salle(b, 0.24, 0.8, 0.4); };
/** La sonnette du vélo et la roue libre. */
const grelot = () => { const b = buf(1.3); for (const t0 of [0.04, 0.13, 0.22, 0.5, 0.59, 0.68]) ajouter(b, cloche(2350, 0.5, VERRE, 0.12, { frappe: 0.2 }), t0, 0.5); for (let i = 0; i < 26; i++) ajouter(b, bruit(0.012, 271 + i, () => 5200, (t) => expo(t, 0.002)), 0.045 * i, 0.22); return salle(b, 0.24, 0.8, 0.4); };
const marmite = () => { const b = buf(1.7), r = rng(301); for (let i = 0; i < 24; i++) ajouter(b, goutte(170 + 210 * r(), 0.08 + 0.05 * r(), 0.8), 1.5 * r(), 0.4 + 0.5 * r()); ajouter(b, bande(1.6, 303, () => 4200, 0.6, (t) => cl(1.6, t)), 0, 0.14); ajouter(b, cloche(900, 0.4, VERRE, 0.06, { frappe: 0.3 }), 0.12, 0.25); return salle(b, 0.18, 0.76, 0.3); };
/** Une berceuse de boîte à musique qui s'éteint avant la fin : la voix, on ne l'entend jamais. */
const notes = () => { const b = buf(1.9); [659.3, 784, 880, 784, 659.3].forEach((f, i) => ajouter(b, cloche(f, 1.0, VERRE, 0.26, { frappe: 0.12 }), i * 0.24, 0.6 * (1 - i / 5.4) ** 1.5)); return salle(b, 0.44, 0.88, 0.7); };
const referme = () => { const b = buf(0.8); ajouter(b, bande(0.5, 311, (t) => 2600 - 3600 * t, 0.7, (t) => (t / 0.5) ** 1.6 * (1 - lisse((t - 0.44) / 0.06))), 0, 0.7); ajouter(b, cloche(1480, 0.5, VERRE, 0.09, { frappe: 0.1 }), 0.46, 0.5); return salle(b, 0.32, 0.84, 0.5); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8, F8 = (f: number) => Math.round(f * T8) / T8;
const oiseau = (r: () => number) => { const f = 2500 + 900 * r(), d = 0.09 + 0.05 * r(), b = buf(0.5); for (let j = 0; j < 3; j++) ajouter(b, osc(d, (t) => f * (1 + 0.12 * cl(d, t) - 0.04 * j), (t) => cl(d, t)), j * 0.13, 1 - 0.2 * j); return b; };
function ambPlace() { const b = murmure(T8, 401, 7), v = vent(T8, 403, 380), r = rng(405); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.42 + v[i] * 0.3; for (let i = 0; i < 9; i++) dans(b, oiseau(r), T8 * r(), 0.05 + 0.05 * r()); for (let i = 0; i < 10; i++) dans(b, pasP(411 + i, 140 + 30 * r()), 1 + i * 0.42, 0.05); return b; }
function ambSoir() { const b = vent(T8, 421, 420), r = rng(423); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.6 + 0.02 * Math.sin(TAU * F8(100) * t); } for (let k = 0; k < 14; k++) { const t0 = T8 * r(); for (let j = 0; j < 4; j++) dans(b, osc(0.03, () => 4300, (t) => cl(0.03, t)), t0 + j * 0.055, 0.035); } return b; }
function ambPluie() { const b = periodique(bruit(T8, 431, () => 5200, () => 0.5), (x) => passeHaut(x, 700)), g = periodique(bruit(T8, 433, () => 420, () => 0.6), (x) => passeBas(x, () => 380)), r = rng(435); for (let i = 0; i < b.length; i++) b[i] = b[i] * (0.62 + 0.08 * Math.sin((TAU * F8(0.375) * i) / SR)) + g[i] * 0.4; for (let i = 0; i < 130; i++) dans(b, goutte(700 + 1500 * r(), 0.045), T8 * r(), 0.06 + 0.16 * r()); return b; }
/** La nuit de la fin : presque rien, et la note de la Borne tout au fond. */
function ambNuit() { const b = vent(T8, 441, 260); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.5 + 0.1 * Math.sin(TAU * F8(55) * t) * (0.7 + 0.3 * Math.sin(TAU * F8(0.25) * t)) + 0.05 * Math.sin(TAU * F8(110) * t); } return b; }

export function genererNiveau99Borne(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("paume", paume()); S("borne-monte", borneMonte()); S("borne-note", borneNote()); S("borne-seule", borneSeule()); S("cent", cent());
  S("verre", verre(), 0.6); S("bille-part", billePart(), 0.6); S("bille-loin", billeLoin(), 0.5); S("vitrine", vitrine(), 0.6); S("doree", doree(), 0.6); S("tient", tient(), 0.6); S("passe", passe(), 0.6);
  S("rouleau", rouleau(5, 0.36, 560, 0.5, 61)); S("rouleau-bas", rouleau(5, 0.42, 760, -0.45, 63)); S("rouleau-long", rouleau(11, 0.46, 520, 0.7, 65)); S("cherche", chercheS());
  S("pas-1", pasP(83, 170)); S("pas-2", pasP(89, 146)); S("pieds", pieds()); S("tissu", tissu(), 0.5); S("saut", saut()); S("chute", chute()); S("jappe", jappe(), 0.6); S("banc", banc()); S("poings", poings());
  S("flic-1", flic(201)); S("flic-2", flic(207)); S("lettres", lettres(), 0.6);
  S("serre", serre()); S("onde", ondeS()); S("craque", craqueS()); S("pan", pan()); S("gravats", gravats(), 0.6);
  S("jours", joursS()); S("grelot", grelot(), 0.6); S("marmite", marmite(), 0.6); S("notes", notes(), 0.6); S("referme", referme(), 0.6);
  S("amb-place", ambPlace(), 0.5); S("amb-soir", ambSoir(), 0.5); S("amb-pluie", ambPluie(), 0.5); S("amb-nuit", ambNuit(), 0.5);
}
