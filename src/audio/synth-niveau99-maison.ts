/**
 * Bruitages du lieu « maison » (Niveau 99) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe, aucune musique.
 *   Pas : pas-1, pas-2 (Nino), pas-e1, pas-e2 (Elio), lourd-1, lourd-2 (le 99).   La porte : claque, toc, porte, linteau.   Le salon : fourchette, tinte, chaise, reverbere, tissu, tissu-2.
 *   Les quatre secondes : frappe, souffle, retient, retombe, sort, prise, clig, eteint.   Il pleure : genoux, tremble, larme, releve.   La chambre : poings, saut, ouvre-main, coeur, photo, encre.   Le matin : bol.
 * Boucles (8 s, sans raccord) : amb-nuit, amb-repas, amb-chambre, amb-lent, amb-gris, amb-matin.
 * Générés dans video/public/sfx/niveau99-maison/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, vent, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const piece = (b: Float32Array, humide: number, decay = 0.76, queue = 0.5) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.45); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = Math.sin(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const FER: Partiel[] = [[1, 1, 1], [1.51, 0.6, 0.8], [2.33, 0.5, 0.6], [3.97, 0.3, 0.4], [5.6, 0.18, 0.25]];
const VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]];
const sourd = (f: number, d: number, chute = 0.5) => osc(d, (t) => f * (1 + chute * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, d * 0.28));
const air = (g: number, D: number, bas: number, haut: number, p = 1.6) => bande(D, g, (t) => bas + (haut - bas) * cl(D, t), 0.6, (t) => cl(D, t) ** p);
const bois = (f: number, g: number, d = 0.22) => { const b = buf(d); ajouter(b, cloche(f, d, BOIS, 0.035, { frappe: 0.5 }), 0); ajouter(b, bruit(0.04, g, () => 1800, (t) => expo(t, 0.008)), 0, 0.5); return b; };

// ------------------------------------------------------------------ Les pas, sur le parquet
const pas = (g: number, f: number, v = 1) => { const b = buf(0.24); ajouter(b, sourd(f, 0.1, 0.3), 0, 0.8); ajouter(b, cloche(f * 2.4, 0.1, BOIS, 0.018, { frappe: 0.3 }), 0, 0.4 * v); ajouter(b, bruit(0.07, g, (t) => 1500 * expo(t, 0.03) + 400, (t) => att(t, 0.001) * expo(t, 0.014)), 0, 0.5); return piece(b, 0.12, 0.7, 0.2); };
/** Il pèse : le sol descend, puis le bois se plaint. */
const lourd = (g: number, f: number) => { const b = buf(0.9); ajouter(b, sourd(f, 0.55, 0.8), 0, 1.1); ajouter(b, bruit(0.12, g, (t) => 700 * expo(t, 0.05) + 200, (t) => att(t, 0.002) * expo(t, 0.03)), 0, 0.6); ajouter(b, craquement(g + 5, 0.5), 0.14, 0.35); return piece(b, 0.2, 0.78, 0.4); };
/** Une lame de parquet qui grince. */
const craquement = (g: number, D: number) => { const b = buf(D), r = rng(g), f0 = 210 + 90 * r(); let a = 0; while (a < D - 0.05) { ajouter(b, cloche(f0 * (1 + 0.5 * (a / D)), 0.05, BOIS, 0.012, { frappe: 0.6 }), a, 0.3 + 0.6 * cl(D, a)); a += 0.012 + 0.016 * r(); } return fondu(b, 0.01, 0.08); };

// ------------------------------------------------------------------ La porte
/** 0,0 s : la porte claque contre le mur, les vitres tremblent, le vent entre. */
function claque() { const b = buf(2.4); ajouter(b, sourd(72, 0.7, 1.2), 0, 1.3); ajouter(b, bruit(0.16, 11, (t) => 3200 * expo(t, 0.04) + 300, (t) => att(t, 0.0008) * expo(t, 0.035)), 0, 1); ajouter(b, bois(168, 13, 0.4), 0.004, 1); ajouter(b, bois(236, 15, 0.3), 0.075, 0.5); const r = rng(17); for (let i = 0; i < 14; i++) ajouter(b, cloche(1500 + 1500 * r(), 0.16, VERRE, 0.03, { frappe: 0.2 }), 0.03 + 0.05 * i, 0.22 * (1 - i / 15)); ajouter(b, bande(2.2, 19, (t) => 420 + 900 * expo(t, 0.6), 0.55, (t) => lisse(t / 0.12) * expo(t, 0.75)), 0.05, 0.9); return piece(b, 0.3, 0.82, 0.6); }
/** Trois coups lents : la phalange d'un géant sur du bois plein. */
const toc = () => { const b = buf(0.7); ajouter(b, bois(124, 21, 0.5), 0, 1); ajouter(b, sourd(78, 0.34, 0.6), 0, 0.9); ajouter(b, bois(310, 23, 0.12), 0, 0.3); return piece(b, 0.4, 0.84, 0.8); };
/** Une poignée, puis la porte qui s'ouvre toute seule, lentement. */
function porte() { const D = 1.7, b = buf(D); ajouter(b, cloche(760, 0.2, FER, 0.03, { frappe: 0.5 }), 0, 0.5); ajouter(b, bois(260, 25, 0.12), 0.05, 0.5); const r = rng(27); let a = 0.16; while (a < 1.35) { ajouter(b, cloche(330 + 260 * lisse(a / 1.4) + 30 * r(), 0.05, BOIS, 0.013, { frappe: 0.4 }), a, 0.22 + 0.4 * cl(1.5, a)); a += 0.013 + 0.02 * r(); } ajouter(b, bande(1.5, 29, (t) => 360 + 300 * (t / 1.5), 0.5, (t) => (t / 1.5) ** 1.4 * expo(Math.max(0, t - 1), 0.3)), 0.2, 0.7); return piece(b, 0.26, 0.8, 0.5); }
/** Sa tête contre le linteau : sourd, et un peu de plâtre. */
const linteau = () => { const b = buf(1.1); ajouter(b, bois(142, 31, 0.4), 0, 1); ajouter(b, sourd(82, 0.36), 0, 0.9); const r = rng(33); for (let i = 0; i < 12; i++) ajouter(b, bruit(0.03, 35 + i, () => 3600, (t) => expo(t, 0.005)), 0.1 + 0.8 * r(), 0.16); return piece(b, 0.24, 0.8, 0.4); };

// ------------------------------------------------------------------ La table
const fourchette = () => { const D = 1.5, b = buf(D), r = rng(41); for (let i = 0; i < 9; i++) ajouter(b, cloche(2300 + 420 * r(), 0.22, FER, 0.03, { frappe: 0.1 }), 0.03 + 0.15 * i + 0.02 * r(), 0.5 * (1 - i / 11)); ajouter(b, bande(D, 43, () => 2600, 0.8, (t) => 0.12 * cl(D, t) * (0.6 + 0.4 * Math.sin(TAU * 6.4 * t))), 0); return fondu(b, 0.005, 0.2); };
const tinte = () => { const b = buf(1.1); for (const [f, a, v] of [[1870, 0, 0.6], [2490, 0.03, 0.4], [1660, 0.09, 0.3], [2490, 0.16, 0.2]]) ajouter(b, cloche(f, 0.8, VERRE, 0.13, { frappe: 0.1 }), a, v); return piece(b, 0.25, 0.8, 0.4); };
const chaise = () => { const D = 0.62, b = buf(D), r = rng(47); let a = 0; while (a < 0.45) { ajouter(b, cloche(190 + 60 * r(), 0.07, BOIS, 0.016, { frappe: 0.7 }), a, 0.35 + 0.5 * cl(0.5, a)); a += 0.011 + 0.01 * r(); } ajouter(b, bois(170, 49, 0.16), 0.46, 0.8); return piece(b, 0.16, 0.74, 0.3); };
/** Un réverbère s'éteint : clac de relais, le courant qui retombe. */
const reverbere = () => { const b = buf(0.9); ajouter(b, cloche(980, 0.3, FER, 0.03, { frappe: 0.7 }), 0, 0.7); ajouter(b, sourd(110, 0.2, 0.8), 0, 0.8); ajouter(b, osc(0.7, (t) => 40 + 150 * expo(t, 0.16), (t) => expo(t, 0.18) * 0.6), 0.01); return piece(b, 0.45, 0.88, 0.8); };
const tissu = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 480 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.12); };

// ------------------------------------------------------------------ Quatre secondes
/** Le poing arrive ; tout ce qui n'est pas vissé part en arrière ; lui, rien. */
function frappe() { const b = buf(2.4); ajouter(b, sourd(50, 1.1, 1.5), 0, 1.5); ajouter(b, sourd(104, 0.3, 0.6), 0, 0.8); ajouter(b, bruit(0.12, 61, (t) => 3000 * expo(t, 0.025) + 300, (t) => att(t, 0.0008) * expo(t, 0.025)), 0, 0.8); ajouter(b, bande(1.6, 63, (t) => 260 + 2100 * expo(Math.abs(t - 0.16), 0.3), 0.55, (t) => lisse(t / 0.06) * expo(t, 0.42)), 0.02, 1.1); const r = rng(65); for (let i = 0; i < 16; i++) { const a = 0.04 + 0.5 * r() ** 1.4; ajouter(b, i % 2 ? cloche(1300 + 1700 * r(), 0.3, VERRE, 0.05, { frappe: 0.2 }) : bois(180 + 200 * r(), 67 + i), a, 0.4 * (0.5 + 0.5 * r())); } return piece(b, 0.32, 0.84, 0.8); }
const arme = () => { const b = buf(0.44); ajouter(b, bande(0.4, 71, (t) => 500 + 1500 * (t / 0.4) ** 2, 0.6, (t) => (t / 0.4) ** 1.6 * (1 - lisse((t - 0.34) / 0.06))), 0); return fondu(b, 0.02, 0.04); };
/** Le temps retenu : tout glisse vers le grave, il ne reste qu'un fil. */
function retient() { const D = 1.7, b = buf(D); ajouter(b, bande(D, 73, (t) => 1900 * expo(t, 0.35) + 160, 0.7, (t) => lisse(t / 0.05) * expo(t, 0.5)), 0, 0.8); ajouter(b, osc(D, (t) => 44 + 170 * expo(t, 0.22), (t) => lisse(t / 0.04) * expo(t, 0.6)), 0, 0.8); return piece(b, 0.4, 0.88, 0.8); }
/** Tout retombe d'un coup : bois, faïence, livres, couverts, une assiette qui tourne encore. */
function retombe() { const b = buf(2.3), r = rng(81); for (let i = 0; i < 6; i++) ajouter(b, bois(130 + 170 * r(), 83 + i, 0.3), 0.02 + 0.4 * r(), 0.7); for (let i = 0; i < 9; i++) ajouter(b, cloche(1100 + 1500 * r(), 0.35, VERRE, 0.05, { frappe: 0.35 }), 0.04 + 0.55 * r(), 0.42); for (let i = 0; i < 4; i++) ajouter(b, sourd(120 - 12 * i, 0.16), 0.05 + 0.13 * i, 0.8); let a = 0.7, dt = 0.13; while (a < 1.9) { ajouter(b, cloche(1480, 0.14, VERRE, 0.02, { frappe: 0.3 }), a, 0.26 * (2 - a)); a += dt; dt = Math.max(0.03, dt * 0.89); } return piece(b, 0.26, 0.8, 0.5); }
/** La bille dorée sort toute seule : un souffle clair, trois verres chauds. */
const sort = () => { const D = 2.3, b = buf(D); [[523.3, 0], [784, 0.22], [1046.5, 0.5]].forEach(([f, a], i) => ajouter(b, cloche(f, 1.5, VERRE, 0.42, { frappe: 0.03 }), a, 0.62 - 0.13 * i)); ajouter(b, air(91, 1.5, 900, 3000), 0, 0.18); ajouter(b, osc(D, (t) => 131 + 0.6 * Math.sin(TAU * 4 * t), (t) => lisse(t / 0.4) * expo(Math.max(0, t - 0.8), 0.6) * 0.3), 0); return piece(b, 0.45, 0.9, 0.9); };
/** La main se referme : le son de la pièce s'étouffe. */
function prise() { const b = buf(1.8); ajouter(b, sourd(66, 0.6, 0.7), 0, 1.1); ajouter(b, bande(0.3, 95, (t) => 900 - 2200 * t, 0.7, (t) => att(t, 0.01) * expo(t, 0.07)), 0, 0.8); ajouter(b, osc(1.6, (t) => 392 * (1 - 0.32 * lisse(t / 0.7)), (t) => lisse(t / 0.02) * expo(t, 0.34) * 0.4), 0); return piece(b, 0.3, 0.86, 0.7); }
const clig = () => { const b = buf(0.36); ajouter(b, osc(0.3, (t) => 620 - 260 * t, (t) => att(t, 0.004) * expo(t, 0.06) * 0.7), 0); ajouter(b, sourd(120, 0.14), 0, 0.5); return piece(b, 0.3, 0.84, 0.5); };
/** Son chiffre s'éteint : une note tenue qui descend et s'en va. */
const eteint = () => { const D = 2.8, b = buf(D); for (const [k, v] of [[1, 0.7], [1.5, 0.34], [2, 0.2]]) ajouter(b, osc(D, (t) => 196 * k * (1 - 0.42 * lisse(t / 2.2)), (t) => lisse(t / 0.02) * expo(t, 0.75) * v), 0); ajouter(b, bande(D, 99, (t) => 1500 * expo(t, 0.7) + 160, 0.6, (t) => lisse(t / 0.05) * expo(t, 0.7)), 0, 0.3); return piece(b, 0.42, 0.9, 0.9); };

// ------------------------------------------------------------------ Il pleure
const genoux = () => { const b = buf(1.5); ajouter(b, sourd(58, 0.6, 0.8), 0, 1.2); ajouter(b, sourd(54, 0.6, 0.8), 0.3, 1); ajouter(b, craquement(101, 0.7), 0.08, 0.5); ajouter(b, tissu(103, 0.9), 0, 0.5); return piece(b, 0.24, 0.8, 0.5); };
const tremble = () => { const D = 2.0, b = buf(D); for (const [g, f, v, p] of [[111, 1200, 0.8, 0], [113, 520, 0.7, 0.9]]) ajouter(b, bande(D, g, () => f, 0.7, (t) => cl(D, t) ** 0.8 * Math.max(0, Math.sin(TAU * 7 * t + p)) ** 2), 0, v); return fondu(b, 0.05, 0.3); };
/** Une larme : une goutte de verre, très seule. */
const larme = () => { const b = buf(1.6); ajouter(b, osc(0.16, (t) => 900 + 900 * (t / 0.16), (t) => att(t, 0.003) * expo(t, 0.04)), 0, 0.5); ajouter(b, cloche(1174.7, 1.3, VERRE, 0.34, { frappe: 0.02 }), 0.05, 0.6); ajouter(b, cloche(880, 1.2, VERRE, 0.3, { frappe: 0.02 }), 0.24, 0.25); return piece(b, 0.5, 0.9, 0.9); };

// ------------------------------------------------------------------ La chambre
/** Deux poings : petit choc rond, et quelque chose de clair au-dessus. */
const poings = () => { const b = buf(1.1); ajouter(b, sourd(150, 0.16, 0.5), 0, 1); ajouter(b, bande(0.1, 121, () => 900, 0.7, (t) => att(t, 0.002) * expo(t, 0.018)), 0, 0.6); [[659.3, 0.02], [987.8, 0.09]].forEach(([f, a]) => ajouter(b, cloche(f, 0.8, VERRE, 0.16, { frappe: 0.03 }), a, 0.32)); return piece(b, 0.3, 0.84, 0.5); };
const saut = () => { const b = buf(0.62); ajouter(b, bande(0.2, 125, (t) => 700 + 1200 * (t / 0.2), 0.7, (t) => cl(0.2, t) ** 1.5), 0, 0.5); ajouter(b, sourd(128, 0.14), 0.46, 1); ajouter(b, bois(210, 127, 0.1), 0.46, 0.4); return fondu(b, 0.005, 0.05); };
const ouvreMain = () => { const D = 1.7, b = buf(D); [[392, 0], [587.3, 0.18], [784, 0.4]].forEach(([f, a], i) => ajouter(b, cloche(f, 1.2, VERRE, 0.36, { frappe: 0.03 }), a, 0.55 - 0.1 * i)); ajouter(b, air(131, 1.1, 800, 2600), 0, 0.2); return piece(b, 0.45, 0.9, 0.8); };
/** Le battement de la bille : deux coups ronds et chauds. */
const coeur = () => { const b = buf(0.9); for (const [a, v] of [[0, 1], [0.24, 0.65]]) { ajouter(b, sourd(64, 0.3, 0.4), a, v); ajouter(b, osc(0.4, () => 196, (t) => lisse(t / 0.03) * expo(t, 0.09) * 0.16 * v), a); } return piece(b, 0.2, 0.8, 0.4); };
const photo = () => { const b = buf(0.8); ajouter(b, tissu(141, 0.35), 0, 0.4); ajouter(b, bois(420, 143, 0.1), 0.16, 0.7); ajouter(b, cloche(1900, 0.3, VERRE, 0.04, { frappe: 0.3 }), 0.17, 0.3); ajouter(b, bois(300, 145, 0.1), 0.4, 0.35); return piece(b, 0.2, 0.76, 0.3); };
/** L'encre qui s'en va : du papier très fin, et une note qui se défait. */
const encre = () => { const D = 1.6, b = buf(D); ajouter(b, bande(D, 151, (t) => 3400 - 1300 * (t / D), 0.7, (t) => cl(D, t) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 9 * t))), 0, 0.5); ajouter(b, osc(D, (t) => 587 * (1 - 0.16 * (t / D)), (t) => cl(D, t) ** 1.5 * 0.2), 0); return piece(b, 0.4, 0.88, 0.7); };
// ------------------------------------------------------------------ Le matin
const bol = () => { const b = buf(1.7), r = rng(161); ajouter(b, sourd(170, 0.1), 0, 0.5); for (let i = 0; i < 18; i++) ajouter(b, cloche(1500 + 2300 * r(), 0.4, VERRE, 0.06, { frappe: 0.4 }), 0.55 * r() ** 2.2, 0.5 * (0.4 + 0.6 * r())); let a = 0.5, dt = 0.12; while (a < 1.3) { ajouter(b, cloche(2100, 0.1, VERRE, 0.016, { frappe: 0.3 }), a, 0.2 * (1.5 - a)); a += dt; dt = Math.max(0.03, dt * 0.86); } return piece(b, 0.3, 0.82, 0.5); };

// ------------------------------------------------------------------ Boucles
const T8 = 8, F8 = (f: number) => Math.max(1, Math.round(f * T8)) / T8;
const plus = (b: Float32Array, f: (t: number) => number) => { for (let i = 0; i < b.length; i++) b[i] += f(i / SR); return b; };
/** Porte ouverte sur la nuit : le vent bas, la lampe qui grésille à peine. */
const ambNuit = () => { const b = vent(T8, 301, 340), h = vent(T8, 303, 900); for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.9 + h[i] * 0.3; plus(b, (t) => 0.02 * Math.sin(TAU * F8(100) * t)); for (let i = 0; i < 3; i++) dans(b, craquement(305 + i, 0.3), 1.1 + 2.6 * i, 0.05); return b; };
/** Le dîner : la casserole qui frémit, le frigo, l'horloge. */
function ambRepas() { const b = periodique(bruit(T8, 311, () => 1500, () => 0.16), (x) => passeHaut(x, 300)), r = rng(313); plus(b, (t) => 0.05 * Math.sin(TAU * F8(98) * t) + 0.02 * Math.sin(TAU * F8(196) * t)); for (let i = 0; i < 46; i++) dans(b, osc(0.05, (t) => 340 + 260 * r() + 2600 * t, (t) => cl(0.05, t) ** 2), T8 * r(), 0.06 * r()); for (let i = 0; i < 8; i++) dans(b, cloche(i % 2 ? 1900 : 2300, 0.05, BOIS, 0.008, { frappe: 0.6 }), i, 0.09); return b; }
/** Le soir, chambre : presque rien, des grillons loin dehors. */
function ambChambre() { const b = periodique(vent(T8, 321, 300), (x) => passeBas(x, () => 700)); for (let i = 0; i < b.length; i++) b[i] *= 0.6; for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) dans(b, osc(0.035, () => 4100 + 60 * (i % 3), (t) => cl(0.035, t) ** 2), 0.5 * i + 0.045 * j, 0.028 * (i % 4 === 3 ? 0.4 : 1)); return b; }
const ambLent = () => { const b = periodique(bruit(T8, 331, () => 4200, () => 0.26), (x) => passeHaut(x, 1500)); for (let i = 0; i < b.length; i++) b[i] *= 0.24 + 0.1 * Math.sin((TAU * F8(0.25) * i) / SR); return plus(b, (t) => { let v = 0; [[49, 0.2], [73.4, 0.12], [98, 0.08], [440, 0.01]].forEach(([f, a], j) => { v += Math.sin(TAU * F8(f) * t) * a * (0.7 + 0.3 * Math.sin(TAU * F8(0.125 * (1 + (j % 3))) * t + j)); }); return v; }); };
/** Après : la pièce sans couleur. Un souffle, une note presque absente, le vent de la porte. */
const ambGris = () => { const b = periodique(vent(T8, 341, 260), (x) => passeBas(x, () => 620)); for (let i = 0; i < b.length; i++) b[i] *= 0.75; return plus(b, (t) => 0.05 * Math.sin(TAU * F8(65.4) * t) * (0.6 + 0.4 * Math.sin(TAU * F8(0.125) * t)) + 0.012 * Math.sin(TAU * F8(392) * t) * (0.5 + 0.5 * Math.sin(TAU * F8(0.25) * t))); };
/** Le matin : des moineaux, une rue calme. */
function ambMatin() { const b = periodique(vent(T8, 351, 420), (x) => passeBas(x, () => 1200)), r = rng(353); for (let i = 0; i < b.length; i++) b[i] *= 0.4; for (let i = 0; i < 15; i++) { const a = T8 * r(), f = 3000 + 1300 * r(), n = 2 + Math.floor(3 * r()); for (let j = 0; j < n; j++) dans(b, osc(0.09, (t) => f + 900 * Math.sin(PI * (t / 0.09)), (t) => cl(0.09, t) ** 1.5), a + 0.13 * j, 0.09 * (0.4 + 0.6 * r())); } return b; }

export function genererNiveau99Maison(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pas(1, 170), 0.6); S("pas-2", pas(4, 152), 0.6); S("pas-e1", pas(5, 128, 0.8), 0.6); S("pas-e2", pas(6, 118, 0.8), 0.6); S("lourd-1", lourd(7, 54)); S("lourd-2", lourd(9, 49));
  S("claque", claque()); S("toc", toc()); S("porte", porte(), 0.6); S("linteau", linteau()); S("fourchette", fourchette(), 0.45); S("tinte", tinte(), 0.5); S("chaise", chaise(), 0.6); S("reverbere", reverbere(), 0.6); S("tissu", tissu(51, 0.7), 0.5); S("tissu-2", tissu(53, 1.2), 0.5); S("grince", craquement(57, 0.8), 0.5);
  S("arme", arme(), 0.55); S("frappe", frappe()); S("retient", retient(), 0.65); S("retombe", retombe(), 0.65); S("sort", sort(), 0.6); S("prise", prise()); S("clig", clig(), 0.55); S("eteint", eteint(), 0.6);
  S("genoux", genoux()); S("tremble", tremble(), 0.5); S("larme", larme(), 0.5);
  S("poings", poings(), 0.65); S("saut", saut(), 0.55); S("ouvre-main", ouvreMain(), 0.55); S("coeur", coeur(), 0.6); S("photo", photo(), 0.55); S("encre", encre(), 0.45); S("bol", bol(), 0.6);
  S("amb-nuit", ambNuit(), 0.5); S("amb-repas", ambRepas(), 0.45); S("amb-chambre", ambChambre(), 0.4); S("amb-lent", ambLent(), 0.45); S("amb-gris", ambGris(), 0.45); S("amb-matin", ambMatin(), 0.45);
}
