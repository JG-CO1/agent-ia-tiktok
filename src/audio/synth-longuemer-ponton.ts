/**
 * Bruitages du lieu « ponton » (longue-mer, chapitre 2 et la nuit de la tempête : le bateau jaune, le bisou, les trois coups de lampe, l'orage) :
 * 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Jour : planche-1/2 (pas sur le ponton), rire-1/2, vol, filet, poisson, clapot, pinceau, hop, rame-1/2, tolet, echarpe, bisou-1/2/3, choc-bateau, faux-1/2/3, mouette-1/2, ailes, aile, tete-1/2, moulinet, bouchon, sourire, chaud.
 *   Soir : loquet, lampe-1/2/3 (LE son du signal, le même que dans « promenade »), reponse-1/2/3 (la fenêtre répond, une quarte plus haut), interrupteur, flamme.
 *   Tempête : rafale-1/2, couvercle, tonnerre-1/2, paquet (vague qui se brise), corde, doigt-1/3/5 (la buée), vide, gresille, eteint.
 *   Boucles (8 s, sans raccord) : amb-quai, amb-large, amb-nuit, amb-chambre, amb-tempete, amb-pluie-vitre.
 * Générés dans video/public/sfx/longuemer-ponton/ (crête ≈ −3 dBFS) par scripts/gen-sfx-longuemer-ponton.ts ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, aigu, ajouter, att, bande, bruit, buf, chant, cloche, ecrireSfx, expo, fondu, lisse, passeBas, passeHaut, periodique, reverbe, rng, vent, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.0005, Math.min(0.3, queue * 0.6)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dans(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.4, 0.5], [4.25, 0.24, 0.3], [6.63, 0.1, 0.16]];
const LAITON: Partiel[] = [[1, 1, 1], [2.01, 0.42, 0.6], [2.98, 0.3, 0.42], [5.1, 0.16, 0.2]];

// ------------------------------------------------------------------ Le ponton, le jour
/** Un pas sur une planche creuse. */
const planche = (f: number, g: number) => { const b = buf(0.4); ajouter(b, osc(0.24, (t) => f * (1 + 0.5 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, osc(0.12, (t) => f * 2.7 * (1 + 0.2 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.016) * 0.5), 0); ajouter(b, bruit(0.05, g, () => 1700, (t) => expo(t, 0.01) * 0.45), 0); return salle(b, 0.16, 0.78, 0.35); };
/** Rire d'enfant sans mot : quatre voyelles qui rebondissent. */
const rire = (g: number, f0: number, n: number) => { const b = buf(n * 0.17 + 0.3), r = rng(g); for (let i = 0; i < n; i++) { const f = f0 * (1.12 - 0.07 * i + 0.08 * r()), d = 0.13; ajouter(b, chant((t) => f * (1 + 0.16 * cl(d, t)), d, i % 2 ? "ah" : "oh", { vib: 0, souffle: 0.2, amp: (t) => cl(d, t) ** 0.8 }), 0.02 + i * 0.165, 0.9 - 0.12 * i); } return salle(b, 0.22, 0.8, 0.45); };
const vol = () => { const b = buf(1.2); ajouter(b, bande(1.1, 11, (t) => 420 + 1500 * lisse(t / 0.6) - 500 * lisse((t - 0.6) / 0.5), 0.7, (t) => cl(1.1, t) ** 1.5), 0); return fondu(b, 0.03, 0.2); };
/** Le filet sort de l'eau : ruissellement, corde qui tire. */
function filetB() { const b = buf(1.7), r = rng(21); ajouter(b, bruit(1.5, 23, () => 3600, (t) => att(t, 0.12) * expo(Math.max(0, t - 0.2), 0.5) * 0.5), 0); for (let i = 0; i < 40; i++) { const f = 700 + 1500 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 9 * t), (t) => att(t, 0.002) * expo(t, 0.012) * 0.55), 0.1 + 1.3 * r() ** 1.4); } for (const t0 of [0.05, 0.62]) ajouter(b, bande(0.3, 25, (t) => 500 + 260 * Math.sin(t * 70), 1.4, (t) => cl(0.3, t) ** 1.4 * 0.5), t0); return salle(passeHaut(b, 220), 0.18, 0.8, 0.4); }
/** Des queues qui battent. */
function poisson() { const b = buf(1.0), r = rng(31); for (let i = 0; i < 9; i++) ajouter(b, bruit(0.05, 33 + i, () => 2100 + 900 * r(), (t) => att(t, 0.001) * expo(t, 0.012)), 0.04 + i * 0.1 + 0.04 * r(), 0.5 + 0.5 * r()); return salle(b, 0.14, 0.78, 0.3); }
/** L'eau tape sous la coque. */
function clapot() { const b = buf(1.3), r = rng(41); for (const [t0, v] of [[0, 1], [0.42, 0.6], [0.78, 0.8]]) { ajouter(b, osc(0.2, (t) => 170 + 300 * t, (t) => att(t, 0.006) * expo(t, 0.05) * v), t0); for (let i = 0; i < 4; i++) { const f = 420 + 700 * r(); ajouter(b, osc(0.07, (t) => f * (1 + 7 * t), (t) => att(t, 0.003) * expo(t, 0.018) * 0.4 * v), t0 + 0.1 * r()); } } return salle(b, 0.18, 0.8, 0.4); }
/** Le pinceau, gorgé de peinture, qui tourne en rond sur le bois. */
const pinceauB = () => { const b = buf(1.5); for (let i = 0; i < 5; i++) ajouter(b, bande(0.27, 51 + i, (t) => 1500 + 900 * cl(0.27, t) + (i % 2) * 300, 0.9, (t) => cl(0.27, t) ** 1.3 * (0.7 + 0.3 * Math.sin(TAU * 31 * t))), i * 0.27, 0.8); return fondu(b, 0.01, 0.12); };
const hop = () => { const b = buf(0.5); ajouter(b, osc(0.26, (t) => 300 + 420 * lisse(t / 0.2), (t) => cl(0.26, t) ** 0.9, (p) => Math.sin(p) + 0.2 * Math.sin(2 * p)), 0); return salle(b, 0.2, 0.8, 0.35); };
/** Un coup de rame : la pelle entre, tire, goutte. */
const rame = (g: number) => { const b = buf(1.1), r = rng(g); ajouter(b, bande(0.6, g, (t) => 480 + 700 * cl(0.6, t), 0.6, (t) => att(t, 0.03) * expo(t, 0.2)), 0); ajouter(b, osc(0.24, (t) => 150 + 210 * t, (t) => att(t, 0.01) * expo(t, 0.06) * 0.6), 0.02); for (let i = 0; i < 6; i++) { const f = 900 + 900 * r(); ajouter(b, osc(0.05, (t) => f * (1 + 8 * t), (t) => att(t, 0.002) * expo(t, 0.012) * 0.35), 0.55 + 0.42 * r()); } return salle(b, 0.18, 0.8, 0.4); };
/** Le tolet qui grince. */
const tolet = () => { const b = buf(0.6); ajouter(b, osc(0.34, (t) => 330 + 90 * Math.sin(t * 21) + 160 * t, (t) => cl(0.34, t) ** 1.6 * (0.6 + 0.4 * Math.sin(TAU * 46 * t)), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(3 * p)), 0); return salle(passeBas(b, () => 1900), 0.18, 0.78, 0.3); };
const echarpeB = () => { const b = buf(0.7); ajouter(b, bande(0.55, 61, (t) => 800 + 1500 * cl(0.55, t), 0.7, (t) => cl(0.55, t) ** 1.3 * (0.75 + 0.25 * Math.sin(TAU * 11 * t))), 0); return fondu(b, 0.02, 0.12); };
/** Le bisou : petit, sec, tendre ; toujours le même, un ton plus haut chaque matin. */
const bisouB = (k: number) => { const b = buf(0.5); ajouter(b, bande(0.09, 71, (t) => (1500 + 2600 * (t / 0.09)) * k, 1.6, (t) => (t / 0.09) ** 2), 0); ajouter(b, osc(0.07, (t) => (640 + 900 * (t / 0.05)) * k, (t) => att(t, 0.002) * expo(t, 0.018)), 0.085); ajouter(b, cloche(1046 * k, 0.4, VERRE, 0.12, { frappe: 0.05 }), 0.1, 0.22); return salle(b, 0.2, 0.8, 0.35); };
const chocBateau = () => { const b = buf(0.9); ajouter(b, osc(0.34, (t) => 96 * (1 + 0.6 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.09)), 0); ajouter(b, bruit(0.1, 81, () => 900, (t) => expo(t, 0.02) * 0.6), 0); ajouter(b, clapot().subarray(0, Math.round(0.8 * SR)), 0.08, 0.6); return salle(b, 0.18, 0.8, 0.4); };
/** Une voix qui chante à pleins poumons, à côté de la note (voyelles seulement, aucune mélodie connue). */
const fauxB = (f: number, d: number, g: number) => { const b = buf(d + 0.2); ajouter(b, chant((t) => f * (0.93 + 0.1 * lisse(t / 0.18) + 0.035 * Math.sin(TAU * 1.7 * t + g) - 0.09 * lisse((t - d * 0.7) / (d * 0.3))), d, "ah", { vib: 0.035, vibHz: 5.2, souffle: 0.08, amp: (t) => att(t, 0.05) * (1 - lisse((t - d * 0.75) / (d * 0.25))) }), 0); return salle(b, 0.2, 0.8, 0.45); };
const mouetteB = (g: number) => { const b = buf(1.5), r = rng(g); for (let i = 0; i < 3; i++) { const d = 0.26 - 0.03 * i, f = 1050 + 130 * r(); ajouter(b, osc(d, (t) => f * (1 + 0.3 * cl(d, t) - 0.24 * (t / d)), (t) => cl(d, t) ** 0.9 * (1 - 0.22 * i), (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), i * 0.33); } return salle(b, 0.35, 0.86, 0.7); };
const ailesB = () => { const b = buf(1.0); for (let i = 0; i < 6; i++) ajouter(b, bande(0.13, 91 + i, (t) => 520 + 900 * cl(0.13, t), 0.7, (t) => cl(0.13, t) ** 1.6 * (1 - 0.12 * i)), i * 0.14); return fondu(b, 0.005, 0.1); };
/** La dernière mouette se couvre la tête : plume qui se rabat, petit soupir. */
const aileB = () => { const b = buf(0.8); ajouter(b, bande(0.22, 101, (t) => 900 + 700 * cl(0.22, t), 0.8, (t) => cl(0.22, t) ** 1.4), 0); ajouter(b, osc(0.34, (t) => 760 - 380 * (t / 0.34), (t) => cl(0.34, t) ** 1.2 * 0.5, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0.24); return salle(b, 0.18, 0.8, 0.3); };
/** Une tête qu'on tourne (couic) : montée ; et qu'on remet droite : descente. */
const teteB = (haut: boolean) => { const b = buf(0.6); ajouter(b, osc(0.34, (t) => (haut ? 420 + 330 * lisse(t / 0.3) : 760 - 340 * lisse(t / 0.24)) + 24 * Math.sin(TAU * 13 * t), (t) => cl(0.34, t) ** 0.9, (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0); if (!haut) ajouter(b, osc(0.1, () => 210, (t) => att(t, 0.001) * expo(t, 0.022)), 0.28); return salle(b, 0.16, 0.78, 0.3); };
const moulinet = () => { const b = buf(1.0); for (let i = 0; i < 12; i++) ajouter(b, bruit(0.02, 111 + i, () => 5200, (t) => expo(t, 0.003)), 0.03 + i * 0.05 + 0.0016 * i * i, 0.5); return salle(b, 0.12, 0.76, 0.25); };
const bouchon = () => { const b = buf(0.6); ajouter(b, osc(0.09, (t) => 420 + 3600 * t, (t) => att(t, 0.002) * expo(t, 0.024)), 0); ajouter(b, osc(0.07, (t) => 620 + 3000 * t, (t) => att(t, 0.002) * expo(t, 0.018) * 0.5), 0.13); return salle(b, 0.25, 0.82, 0.4); };
/** Le sourire de papa : deux notes de verre, à peine. */
const sourire = () => { const b = buf(1.4); ajouter(b, cloche(1175, 1.1, VERRE, 0.3, { frappe: 0.04 }), 0, 0.5); ajouter(b, cloche(1760, 1.0, VERRE, 0.26, { frappe: 0.04 }), 0.13, 0.4); return salle(b, 0.4, 0.88, 0.7); };
const chaud = () => { const D = 2.2, b = buf(D), e = (t: number) => lisse(t / 0.7) * (1 - lisse((t - 1.2) / 1.0)); [[131, 0.6], [196, 0.4], [262, 0.3], [392, 0.14]].forEach(([f, a]) => ajouter(b, osc(D, () => f, (t) => e(t) * a), 0)); return salle(b, 0.4, 0.88, 0.8); };

// ------------------------------------------------------------------ Les lampes
const loquet = () => { const b = buf(0.8); ajouter(b, cloche(1300, 0.3, LAITON, 0.05, { frappe: 0.3 }), 0, 0.6); ajouter(b, osc(0.4, (t) => 260 + 70 * Math.sin(t * 24), (t) => cl(0.4, t) ** 1.8 * 0.35, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p)), 0.1); ajouter(b, osc(0.08, () => 180, (t) => att(t, 0.001) * expo(t, 0.02) * 0.7), 0.46); return salle(b, 0.2, 0.8, 0.35); };
/** Même recette et mêmes notes que dans « promenade » : on doit reconnaître le signal. */
const lampe = (f: number, corps = 1) => { const b = buf(1.5); ajouter(b, cloche(f, 1.3, LAITON, 0.36, { frappe: 0.1 }), 0, 0.8); ajouter(b, osc(0.7, () => f / 2, (t) => att(t, 0.02) * expo(t, 0.2) * 0.5 * corps), 0); ajouter(b, bruit(0.04, 61, () => 3600, (t) => expo(t, 0.006) * 0.4), 0); return salle(b, 0.4, 0.88, 0.8); };
const interrupteur = () => { const b = buf(0.3); ajouter(b, bruit(0.02, 121, () => 5600, (t) => expo(t, 0.003)), 0); ajouter(b, osc(0.05, () => 520, (t) => att(t, 0.001) * expo(t, 0.009) * 0.8), 0.002); ajouter(b, bruit(0.015, 123, () => 4600, (t) => expo(t, 0.003) * 0.5), 0.05); return salle(b, 0.12, 0.76, 0.2); };
const flamme = () => { const b = buf(0.9); ajouter(b, bande(0.6, 131, (t) => 500 + 1100 * expo(t, 0.12), 0.7, (t) => att(t, 0.02) * expo(t, 0.17)), 0); return salle(b, 0.25, 0.82, 0.4); };

// ------------------------------------------------------------------ La tempête
const rafale = (g: number) => { const b = vent(2.6, g, 420); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= cl(2.6, t) ** 1.3; } return fondu(b, 0.1, 0.4); };
/** Le ciel se referme : un énorme couvercle qui glisse, puis se pose. */
const couvercleB = () => { const D = 3.4, b = buf(D); ajouter(b, bande(2.2, 141, (t) => 190 + 130 * Math.sin(t * 5) - 40 * t, 0.7, (t) => lisse(t / 1.4) * (1 - lisse((t - 1.9) / 0.3))), 0); ajouter(b, osc(2.2, (t) => 74 - 16 * t, (t) => lisse(t / 1.2) * (1 - lisse((t - 1.95) / 0.25)) * 0.7), 0); ajouter(b, osc(1.2, (t) => 36 + 44 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.36)), 2.05, 1.2); return salle(b, 0.4, 0.9, 1.0); };
/** Tonnerre lointain : jamais un claquement qui fait sursauter. */
const tonnerre = (g: number, prof: number) => { const D = 4.2, b = buf(D), r = rng(g); for (let i = 0; i < 9; i++) { const t0 = 0.1 + 2.3 * r() ** 1.4, d = 0.8 + 0.8 * r(); ajouter(b, bruit(d, g + i, () => 150 + 170 * r(), (t) => att(t, 0.06) * expo(t, d * 0.34)), t0, prof * (1.1 - 0.3 * (t0 / 2.4))); } ajouter(b, osc(3, (t) => 44 - 4 * t, (t) => att(t, 0.12) * expo(t, 0.9) * 0.5), 0.1); return salle(b, 0.5, 0.92, 1.4); };
/** Un paquet de mer sur le bout du ponton. */
const paquet = () => { const b = buf(1.9); ajouter(b, osc(0.7, (t) => 48 + 70 * expo(t, 0.05), (t) => att(t, 0.006) * expo(t, 0.16)), 0); ajouter(b, bruit(1.7, 151, (t) => 900 + 3800 * expo(t, 0.3), (t) => att(t, 0.02) * expo(t, 0.42)), 0); return salle(b, 0.3, 0.86, 0.7); };
const corde = () => { const b = buf(1.1); for (const [t0, k] of [[0, 1], [0.55, 0.8]]) ajouter(b, osc(0.42, (t) => (120 + 46 * Math.sin(t * 17) + 40 * t) * k, (t) => cl(0.42, t) ** 1.5 * (0.55 + 0.45 * Math.sin(TAU * 34 * t)), (p) => Math.sin(p) + 0.6 * Math.sin(2 * p) + 0.4 * Math.sin(3 * p)), t0); return salle(passeBas(b, () => 1300), 0.2, 0.8, 0.4); };
/** Le doigt sur la vitre embuée : un petit « couic », un par bateau, chaque fois un peu plus grave. */
const doigtB = (f: number, g: number) => { const b = buf(0.45); ajouter(b, osc(0.2, (t) => f * (1 + 0.24 * cl(0.2, t)) + 20 * Math.sin(TAU * 30 * t), (t) => cl(0.2, t) ** 1.1 * 0.7, (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0); ajouter(b, bande(0.22, g, () => f * 2.2, 1.4, (t) => cl(0.22, t) ** 1.5 * 0.35), 0); return salle(b, 0.18, 0.8, 0.3); };
/** « Rien. » : le vide, une seule goutte. */
const vide = () => { const b = buf(2.0); ajouter(b, osc(1.7, (t) => 58 - 8 * t, (t) => att(t, 0.03) * expo(t, 0.55)), 0); ajouter(b, cloche(620, 0.9, VERRE, 0.2, { frappe: 0.05 }), 0.05, 0.22); return salle(b, 0.45, 0.9, 0.9); };
/** La pile s'use : un grésillement qui s'étire. */
function gresille() { const b = buf(1.5), r = rng(161); for (let i = 0; i < 26; i++) { const t0 = 1.35 * r() ** 0.8; ajouter(b, bruit(0.03, 163 + i, () => 4200, (t) => expo(t, 0.005)), t0, 0.3 + 0.5 * r()); } ajouter(b, osc(1.4, (t) => 100 - 14 * t, (t) => cl(1.4, t) * 0.2 * (0.5 + 0.5 * Math.sin(TAU * 2.3 * t)), (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), 0); return fondu(b, 0.02, 0.2); }
/** Elle s'éteint : la note du signal, qui descend et disparaît. */
const eteintB = () => { const b = buf(2.2); ajouter(b, osc(1.6, (t) => 784 * (1 - 0.34 * lisse(t / 1.3)), (t) => att(t, 0.02) * expo(t, 0.42) * 0.6, (p) => Math.sin(p) + 0.25 * Math.sin(2 * p)), 0); ajouter(b, interrupteur(), 0, 0.5); ajouter(b, bande(1.2, 171, (t) => 700 - 260 * t, 0.7, (t) => cl(1.2, t) ** 2 * 0.3), 0.6); return salle(b, 0.45, 0.9, 0.9); };

// ------------------------------------------------------------------ Boucles de 8 s
const T8 = 8;
const vagues = (g: number, coupe: number, per: number, creux: number) => { const x = periodique(bruit(T8, g, () => coupe * 1.1, () => 1), (y) => passeBas(y, () => coupe)); for (let i = 0; i < x.length; i++) { const t = i / SR, k = 0.5 - 0.5 * Math.cos((TAU * t) / per), q = 0.5 - 0.5 * Math.cos((TAU * 3 * t) / 8 + 1); x[i] *= creux + 0.62 * k ** 2.2 + 0.2 * q ** 3; } return x; };
const plus = (b: Float32Array, a: Float32Array, k: number) => { for (let i = 0; i < b.length; i++) b[i] += (a[i % a.length] ?? 0) * k; return b; };
const fois = (b: Float32Array, k: number) => { for (let i = 0; i < b.length; i++) b[i] *= k; return b; };
/** Le port : petites vagues, coques qui clapotent, gréements, une mouette de loin. */
function ambQuai() { const b = fois(vagues(301, 2300, 4, 0.16), 0.55), r = rng(303); for (const t0 of [0.6, 3.1, 5.7]) dans(b, clapot(), t0, 0.3); for (let i = 0; i < 7; i++) dans(b, cloche(1500 + 600 * r(), 0.4, LAITON, 0.06), i * 1.1 + 0.4 * r(), 0.05 + 0.03 * r()); for (const [t0, g, v] of [[1.7, 305, 0.1], [6.2, 307, 0.06]]) dans(b, mouetteB(g), t0, v); return b; }
/** Au large : la houle sous la coque, un peu de vent. */
function ambLarge() { const b = fois(vagues(311, 1500, 4, 0.22), 0.7); for (const t0 of [1.0, 4.9]) dans(b, clapot(), t0, 0.42); return plus(b, vent(T8, 313, 330), 0.35); }
/** Nuit d'été : la mer basse, des grillons. */
function ambNuit() { const b = fois(vagues(321, 1700, 4, 0.12), 0.5); for (let i = 0; i < b.length; i++) { const t = i / SR, u = (t * 2.5) % 1, e = u < 0.42 ? Math.sin((PI * u) / 0.42) ** 2 * (0.5 + 0.5 * Math.sin(TAU * 26 * t)) : 0; b[i] += 0.05 * e * Math.sin(TAU * 4100 * t) + 0.02 * e * Math.sin(TAU * 4400 * t); } return b; }
/** Une chambre : l'air, un réveil, la mer derrière le mur. */
function ambChambre() { const b = fois(vagues(331, 520, 4, 0.2), 0.8); for (let i = 0; i < 8; i++) dans(b, cloche(i % 2 ? 2300 : 2050, 0.09, LAITON, 0.015, { frappe: 0.3 }), i, 0.1); return b; }
/** Grosse mer, vent, pluie. */
function ambTempete() { const b = vagues(341, 1900, 4, 0.34), p = periodique(aigu(T8, 343, () => 1), (y) => passeBas(y, () => 5200)); plus(b, vent(T8, 345, 520), 0.95); return plus(b, p, 0.16); }
/** La pluie contre la vitre, la tempête étouffée derrière. */
function ambPluieVitre() { const r = rng(351), b = fois(periodique(vagues(353, 1500, 4, 0.34), (y) => passeBas(y, () => 420)), 1.3); plus(b, periodique(vent(T8, 355, 300), (y) => passeBas(y, () => 600)), 0.6); for (let i = 0; i < 190; i++) dans(b, bruit(0.03, 357 + i, () => 2600 + 2600 * r(), (t) => expo(t, 0.004)), T8 * r(), 0.12 + 0.26 * r()); return b; }

export function genererLonguemerPonton(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("planche-1", planche(150, 1), 0.6); S("planche-2", planche(178, 3), 0.6); S("rire-1", rire(5, 520, 5), 0.55); S("rire-2", rire(7, 470, 4), 0.55); S("vol", vol(), 0.55); S("filet", filetB(), 0.6); S("poisson", poisson(), 0.55); S("clapot", clapot(), 0.6); S("pinceau", pinceauB(), 0.5); S("hop", hop(), 0.55);
  S("rame-1", rame(401), 0.6); S("rame-2", rame(403), 0.6); S("tolet", tolet(), 0.5); S("echarpe", echarpeB(), 0.55); S("bisou-1", bisouB(1), 0.6); S("bisou-2", bisouB(1.12), 0.6); S("bisou-3", bisouB(1.26), 0.6); S("choc-bateau", chocBateau(), 0.65);
  S("faux-1", fauxB(392, 0.7, 0), 0.55); S("faux-2", fauxB(497, 0.6, 2), 0.55); S("faux-3", fauxB(431, 0.9, 4), 0.55); S("mouette-1", mouetteB(411), 0.6); S("mouette-2", mouetteB(413), 0.6); S("ailes", ailesB(), 0.55); S("aile", aileB(), 0.55); S("tete-1", teteB(true), 0.55); S("tete-2", teteB(false), 0.55); S("moulinet", moulinet(), 0.45); S("bouchon", bouchon(), 0.55); S("sourire", sourire(), 0.5); S("chaud", chaud(), 0.5);
  S("loquet", loquet(), 0.55); S("lampe-1", lampe(784)); S("lampe-2", lampe(831)); S("lampe-3", lampe(880)); S("reponse-1", lampe(1047, 0.5), 0.6); S("reponse-2", lampe(1109, 0.5), 0.6); S("reponse-3", lampe(1175, 0.5), 0.6); S("interrupteur", interrupteur(), 0.55); S("flamme", flamme(), 0.5);
  S("rafale-1", rafale(421), 0.6); S("rafale-2", rafale(423), 0.6); S("couvercle", couvercleB()); S("tonnerre-1", tonnerre(431, 1)); S("tonnerre-2", tonnerre(451, 0.8), 0.6); S("paquet", paquet()); S("corde", corde(), 0.5); S("vide", vide(), 0.6); S("gresille", gresille(), 0.45); S("eteint", eteintB(), 0.6);
  ([[1, 980], [3, 880], [5, 760]] as const).forEach(([n, f]) => S(`doigt-${n}`, doigtB(f, 460 + n), 0.5));
  S("amb-quai", ambQuai(), 0.5); S("amb-large", ambLarge(), 0.5); S("amb-nuit", ambNuit(), 0.5); S("amb-chambre", ambChambre(), 0.5); S("amb-tempete", ambTempete(), 0.55); S("amb-pluie-vitre", ambPluieVitre(), 0.5);
}
