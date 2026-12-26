/**
 * Bruitages du lieu « etages » (Niveau 99, deuxième et troisième étages de la tour, puis la vis) : 100 % synthétisés, déterministes, AUCUN mot, aucun échantillon externe.
 *   Pas : pas-1, pas-2, pointe-1, pointe-2, marche-1, marche-2 (Nino), bottes-1, bottes-2 (le 40).   Le 40 : jab-1, jab-2, rideau, pietine, cadre, soupir, mouche-pose.
 *   Le miroir : soulage, grince, pose, arret, paume.   La 60 : vol, chute, coiffe, sonnerie, tissu, tissu-2, avance, decroche, fil, genoux, serre.
 *   Le silence : inspire, vent-manche.   La vis : papier, efface, bille-1..3, monte.
 *   Boucles (8 s, sans raccord) : amb-galerie, amb-mouche, amb-palier, amb-ligne, amb-vis.
 * Générés dans video/public/sfx/niveau99-etages/ (crête ≈ −3 dBFS) ; durées dans le dossier du lieu (durees.json).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, periodique, passeBas, passeHaut, cloche, vent, lisse, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.42); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return fondu(x, 0.001, Math.min(0.4, queue)); };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.5, 0.4], [5.4, 0.2, 0.2]];
const FER: Partiel[] = [[1, 1, 1], [1.51, 0.6, 0.8], [2.33, 0.5, 0.6], [3.97, 0.3, 0.4], [5.6, 0.18, 0.25]];
const VERRE: Partiel[] = [[1, 1, 1], [2.0, 0.3, 0.7], [3.01, 0.2, 0.5], [5.4, 0.1, 0.3]];
const TIMBRE: Partiel[] = [[1, 1, 1], [2.02, 0.55, 0.8], [2.74, 0.4, 0.6], [4.1, 0.25, 0.4]];
const sourd = (f: number, d: number, chute = 0.5) => osc(d, (t) => f * (1 + chute * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, d * 0.28));
const air = (g: number, D: number, bas: number, haut: number, p = 1.6) => bande(D, g, (t) => bas + (haut - bas) * cl(D, t), 0.6, (t) => cl(D, t) ** p);
const grinc = (D: number, f0: number, f1: number, bat: number) => osc(D, (t) => f0 + (f1 - f0) * (t / D) + 9 * Math.sin(TAU * 7 * t), (t) => cl(D, t) ** 1.4 * (0.55 + 0.45 * Math.sin(TAU * bat * t)), (p) => Math.sin(p) + 0.5 * Math.sin(3.01 * p) + 0.25 * Math.sin(5.03 * p));

// ------------------------------------------------------------------ Les pas
const pas = (g: number, f: number) => { const b = buf(0.24); ajouter(b, sourd(f, 0.1, 0.3), 0, 0.7); ajouter(b, bruit(0.09, g, (t) => 2100 * expo(t, 0.04) + 500, (t) => att(t, 0.001) * expo(t, 0.018)), 0, 0.7); ajouter(b, bruit(0.07, g + 1, () => 3200, (t) => cl(0.07, t) ** 2 * 0.2), 0.08); return salle(b, 0.14, 0.72, 0.25); };
const pointe = (g: number) => { const b = buf(0.26); ajouter(b, bruit(0.12, g, (t) => 1800 - 6000 * t, (t) => cl(0.12, t) ** 1.6 * 0.6), 0); ajouter(b, sourd(190, 0.06, 0.2), 0.03, 0.5); ajouter(b, grinc(0.16, 420 + 13 * g, 470 + 13 * g, 60), 0.06, 0.1); return salle(b, 0.18, 0.76, 0.25); };
const marche = (g: number, f: number) => { const b = buf(0.3); ajouter(b, sourd(f, 0.12, 0.4), 0, 0.8); ajouter(b, cloche(f * 4.1, 0.1, [[1, 1, 1], [1.83, 0.6, 0.6]], 0.014, { frappe: 0.6 }), 0, 0.35); ajouter(b, bruit(0.1, g, (t) => 2600 * expo(t, 0.04) + 600, (t) => att(t, 0.001) * expo(t, 0.02)), 0, 0.6); return salle(b, 0.34, 0.86, 0.5); };
const bottes = (g: number, f: number) => { const b = buf(0.42); ajouter(b, sourd(f, 0.3, 0.7), 0, 1); ajouter(b, cloche(f * 2.3, 0.2, BOIS, 0.03, { frappe: 0.5 }), 0, 0.5); ajouter(b, bruit(0.12, g, (t) => 1100 * expo(t, 0.05) + 260, (t) => att(t, 0.002) * expo(t, 0.03)), 0, 0.6); ajouter(b, grinc(0.2, 230 + g, 260 + g, 40), 0.1, 0.07); return salle(b, 0.2, 0.78, 0.4); };

// ------------------------------------------------------------------ Le 40 se bat contre rien
const jab = (g: number, h: number) => { const D = 0.34, b = buf(D); ajouter(b, bande(D, g, (t) => (500 + 2300 * cl(D, t)) * h, 0.8, (t) => cl(D, t) ** 2), 0, 1); ajouter(b, bande(0.1, g + 2, (t) => 1900 * h - 9000 * t, 0.7, (t) => att(t, 0.004) * expo(t, 0.025)), 0.17, 0.6); return fondu(b, 0.01, 0.05); };
/** Le poing dans le grand rideau : la toile qui gonfle, le mur derrière, les anneaux qui tintent sur la tringle. */
function rideau() { const b = buf(1.8), r = rng(23); ajouter(b, bande(0.5, 21, (t) => 900 * expo(t, 0.12) + 260, 0.6, (t) => att(t, 0.004) * expo(t, 0.1)), 0, 1); ajouter(b, sourd(92, 0.3), 0.03, 0.8); for (let i = 0; i < 11; i++) ajouter(b, cloche(1900 + 900 * r(), 0.25, FER, 0.03, { frappe: 0.3 }), 0.05 + 0.09 * i + 0.03 * r(), 0.2 * (1 - i / 14)); for (let i = 0; i < 3; i++) ajouter(b, air(25 + i, 0.5, 380, 1100, 1.3), 0.25 + 0.42 * i, 0.4 - 0.1 * i); return salle(b, 0.24, 0.8, 0.5); }
const pietine = () => { const b = buf(0.6); ajouter(b, sourd(66, 0.45, 0.9), 0, 1.1); ajouter(b, cloche(168, 0.3, BOIS, 0.04, { frappe: 0.6 }), 0, 0.8); ajouter(b, bruit(0.14, 31, (t) => 1500 * expo(t, 0.05) + 260, (t) => att(t, 0.001) * expo(t, 0.04)), 0, 0.7); for (let i = 0; i < 4; i++) ajouter(b, cloche(520 + 90 * i, 0.1, BOIS, 0.012, { frappe: 0.4 }), 0.09 + 0.05 * i, 0.16 - 0.03 * i); return salle(b, 0.26, 0.8, 0.5); };
const cadre = () => { const b = buf(0.8); ajouter(b, cloche(410, 0.2, BOIS, 0.03, { frappe: 0.4 }), 0, 0.7); ajouter(b, bande(0.5, 33, () => 1500, 0.8, (t) => cl(0.5, t) ** 1.4), 0.08, 0.3); ajouter(b, cloche(360, 0.16, BOIS, 0.024, { frappe: 0.3 }), 0.5, 0.4); return salle(b, 0.24, 0.8, 0.4); };
/** Un grand corps qui se dégonfle : un souffle, sans voix. */
const soupir = () => { const D = 1.3, b = buf(D); ajouter(b, bande(D, 35, (t) => 1100 - 620 * (t / D), 0.7, (t) => lisse(t / 0.18) * (1 - lisse((t - 0.3) / 0.95)) * 0.9), 0); ajouter(b, bande(D, 36, () => 2600, 0.6, (t) => lisse(t / 0.2) * (1 - lisse((t - 0.2) / 0.6)) * 0.22), 0); return fondu(b, 0.05, 0.2); };
const aile = (p: number) => { const s = Math.sin(p); return s + 0.55 * Math.sin(2 * p) + 0.4 * Math.sin(3 * p) + 0.2 * Math.sin(5 * p); };
const mouchePose = () => { const D = 1.15, b = buf(D); ajouter(b, osc(D, (t) => 205 + 34 * Math.sin(t * 11) + 60 * lisse((t - 0.7) / 0.2), (t) => lisse(t / 0.1) * (1 - lisse((t - 0.82) / 0.05)) * (0.6 + 0.4 * Math.sin(t * 7)), aile), 0, 0.8); return fondu(b, 0.02, 0.05); };

// ------------------------------------------------------------------ Le miroir
const soulage = () => { const b = buf(1.1); ajouter(b, cloche(640, 0.2, FER, 0.03, { frappe: 0.5 }), 0, 0.5); ajouter(b, cloche(700, 0.2, FER, 0.03, { frappe: 0.5 }), 0.12, 0.45); ajouter(b, grinc(0.6, 180, 250, 23), 0.1, 0.4); ajouter(b, bande(0.5, 41, () => 700, 0.7, (t) => cl(0.5, t)), 0.15, 0.4); ajouter(b, cloche(1180, 0.6, VERRE, 0.08, { frappe: 0.1 }), 0.22, 0.12); return salle(b, 0.22, 0.78, 0.4); };
const grince = () => { const b = buf(1.5); for (let i = 0; i < 4; i++) { ajouter(b, grinc(0.24, 205 + 22 * (i % 2), 240 + 22 * (i % 2), 27), 0.36 * i, 0.42); ajouter(b, cloche(300 + 40 * (i % 2), 0.12, BOIS, 0.02, { frappe: 0.3 }), 0.36 * i + 0.02, 0.35); } return salle(b, 0.18, 0.76, 0.3); };
const pose = () => { const b = buf(1.5); for (const [a, v] of [[0, 1], [0.07, 0.7]]) { ajouter(b, cloche(150, 0.3, BOIS, 0.045, { frappe: 0.6 }), a, v); ajouter(b, sourd(84, 0.3), a, 0.8 * v); } ajouter(b, cloche(990, 1.2, VERRE, 0.22, { frappe: 0.1 }), 0.01, 0.34); ajouter(b, bande(0.4, 43, () => 480, 0.7, (t) => att(t, 0.01) * expo(t, 0.09)), 0, 0.4); return salle(b, 0.3, 0.82, 0.6); };
/** Le poing s'arrête net : un souffle rentré, puis la vitre qui chante toute seule, très bas. */
const arret = () => { const D = 2.4, b = buf(D); ajouter(b, bande(0.3, 45, (t) => 500 + 2400 * (t / 0.3) ** 2, 0.7, (t) => (t / 0.3) ** 2 * (1 - lisse((t - 0.25) / 0.05))), 0, 0.7); for (const [f, v] of [[440, 0.4], [663, 0.22], [1330, 0.1]]) ajouter(b, osc(2.0, (t) => f + 0.8 * Math.sin(TAU * 3.1 * t), (t) => lisse(t / 0.12) * expo(Math.max(0, t - 0.15), 0.5) * v), 0.29); return salle(b, 0.5, 0.88, 0.8); };
const paume = () => { const b = buf(1.1); ajouter(b, sourd(150, 0.12, 0.2), 0, 0.6); ajouter(b, cloche(720, 0.8, VERRE, 0.14, { frappe: 0.1 }), 0, 0.3); ajouter(b, osc(0.42, (t) => 1050 + 260 * t, (t) => cl(0.42, t) ** 2 * (0.6 + 0.4 * Math.sin(TAU * 36 * t)), (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0.16, 0.1); return salle(b, 0.4, 0.86, 0.6); };

// ------------------------------------------------------------------ La 60
const vol = () => { const D = 0.62, b = buf(D); ajouter(b, bande(D, 51, (t) => 620 + 2100 * cl(D, t), 1.2, (t) => cl(D, t) ** 1.2), 0, 0.9); ajouter(b, osc(D, (t) => 520 + 520 * cl(D, t), (t) => cl(D, t) ** 2 * 0.13), 0); return fondu(b, 0.03, 0.06); };
/** Il retombe assis et glisse sur le tapis. */
const chute = () => { const b = buf(1.1); ajouter(b, sourd(104, 0.3), 0, 1); ajouter(b, bande(0.2, 53, () => 560, 0.6, (t) => att(t, 0.004) * expo(t, 0.05)), 0, 0.7); ajouter(b, bande(0.7, 55, (t) => 1500 - 900 * (t / 0.7), 0.7, (t) => lisse(t / 0.05) * (1 - lisse((t - 0.12) / 0.55))), 0.05, 0.6); ajouter(b, sourd(170, 0.1), 0.17, 0.3); return salle(b, 0.18, 0.76, 0.35); };
const coiffe = () => { const b = buf(0.7); for (let i = 0; i < 3; i++) ajouter(b, bande(0.16, 57 + i, (t) => 2400 + 900 * (t / 0.16), 0.8, (t) => cl(0.16, t) ** 1.3), 0.2 * i, 0.6 - 0.1 * i); return fondu(b, 0.01, 0.1); };
/** Vieux téléphone : deux timbres frappés vingt fois par seconde, en deux salves (0 à 0,4 s ; 0,5 à 0,9 s), le boîtier qui tremble. */
function sonnerie() { const b = buf(1.7); for (const s0 of [0, 0.5]) for (let i = 0; i < 9; i++) { const a = s0 + i * 0.045; ajouter(b, cloche(i % 2 ? 1046 : 1318, 0.75, TIMBRE, 0.16, { frappe: 0.25 }), a, 0.5 + 0.1 * (i % 3)); ajouter(b, cloche(260, 0.05, BOIS, 0.008, { frappe: 0.6 }), a, 0.18); } return salle(b, 0.26, 0.82, 0.5); }
const tissu = (g: number, D: number) => { const b = buf(D); ajouter(b, bande(D, g, (t) => 520 + 900 * cl(D, t), 0.6, (t) => cl(D, t) ** 1.3 * (0.8 + 0.2 * Math.sin(t * 34))), 0); return fondu(b, 0.02, 0.12); };
const avance = () => { const b = buf(0.6); ajouter(b, bande(0.34, 61, (t) => 900 + 500 * (t / 0.34), 0.7, (t) => cl(0.34, t) ** 1.2), 0, 0.5); ajouter(b, sourd(132, 0.14, 0.3), 0.3, 0.8); ajouter(b, bruit(0.08, 63, () => 1500, (t) => att(t, 0.001) * expo(t, 0.016)), 0.3, 0.5); return salle(b, 0.16, 0.74, 0.25); };
/** Le combiné quitte ses fourches : deux déclics, un reste de timbre, le cordon qui s'étire. */
const decroche = () => { const b = buf(1.2); ajouter(b, cloche(330, 0.14, BOIS, 0.02, { frappe: 0.8 }), 0, 0.9); ajouter(b, cloche(480, 0.1, BOIS, 0.012, { frappe: 0.8 }), 0.07, 0.7); ajouter(b, cloche(1318, 0.9, TIMBRE, 0.2, { frappe: 0.1 }), 0.01, 0.3); for (let i = 0; i < 7; i++) ajouter(b, cloche(900 + 60 * i, 0.06, FER, 0.008, { frappe: 0.3 }), 0.2 + 0.045 * i, 0.1); return salle(b, 0.2, 0.78, 0.4); };
const fil = () => { const D = 0.9, b = buf(D), r = rng(65); for (let i = 0; i < 22; i++) ajouter(b, bruit(0.012, 66 + i, () => 4200, (t) => expo(t, 0.002)), D * 0.9 * r(), 0.3 + 0.6 * r()); ajouter(b, bande(D, 67, () => 1900, 1.2, (t) => cl(D, t) * 0.35), 0); return fondu(b, 0.02, 0.1); };
/** Deux genoux sur le tapis, l'un après l'autre, la robe qui s'affaisse. */
const genoux = () => { const b = buf(1.5); ajouter(b, air(71, 0.42, 420, 1300, 1.2), 0, 0.4); for (const [a, v] of [[0.3, 1], [0.38, 0.8]]) { ajouter(b, sourd(70, 0.45, 0.7), a, 1.1 * v); ajouter(b, bande(0.2, 73 + a * 10, () => 440, 0.6, (t) => att(t, 0.004) * expo(t, 0.05)), a, 0.7 * v); } ajouter(b, bande(0.8, 75, (t) => 1000 - 600 * t, 0.6, (t) => lisse(t / 0.08) * expo(t, 0.22)), 0.42, 0.4); return salle(b, 0.26, 0.82, 0.5); };
const serre = () => { const b = buf(1.4); ajouter(b, tissu(77, 1.2), 0, 0.8); ajouter(b, cloche(310, 0.12, BOIS, 0.016, { frappe: 0.4 }), 0.5, 0.25); ajouter(b, cloche(1318, 0.7, TIMBRE, 0.12, { frappe: 0.05 }), 0.52, 0.08); return salle(b, 0.2, 0.78, 0.3); };

// ------------------------------------------------------------------ Le silence
/** Il prend son souffle pour répondre : ça s'arrête en haut. Rien ne suit. */
const inspire = () => { const D = 0.72, b = buf(D); ajouter(b, bande(D, 81, (t) => 1500 + 1500 * (t / D), 0.8, (t) => lisse(t / 0.3) * (1 - lisse((t - 0.52) / 0.1))), 0, 0.8); ajouter(b, bande(D, 83, () => 700, 0.7, (t) => lisse(t / 0.35) * (1 - lisse((t - 0.5) / 0.1)) * 0.3), 0); return fondu(b, 0.05, 0.06); };
const ventManche = () => { const D = 2.6, b = buf(D); ajouter(b, bande(D, 85, (t) => 340 + 380 * cl(D, t), 0.55, (t) => cl(D, t) ** 1.2), 0, 0.8); for (let i = 0; i < 5; i++) ajouter(b, bande(0.14, 87 + i, () => 1200, 0.6, (t) => cl(0.14, t) ** 1.4), 0.7 + 0.26 * i, 0.16); return fondu(b, 0.2, 0.6); };

// ------------------------------------------------------------------ La vis
const papier = () => { const b = buf(0.6), r = rng(91); ajouter(b, bande(0.45, 92, (t) => 2600 + 1200 * (t / 0.45), 0.6, (t) => cl(0.45, t) ** 1.2 * (0.6 + 0.4 * Math.sin(t * 90))), 0, 0.6); for (let i = 0; i < 6; i++) ajouter(b, bruit(0.02, 93 + i, () => 4800, (t) => expo(t, 0.004)), 0.5 * r(), 0.5); return salle(b, 0.3, 0.84, 0.4); };
/** Le grand s'efface : du sable qui coule, et trois notes de verre qui descendent. */
const efface = () => { const D = 1.7, b = buf(D); ajouter(b, bande(D, 95, (t) => 5200 - 3600 * (t / D), 0.8, (t) => lisse(t / 0.25) * (1 - t / D) ** 1.2), 0, 0.5); [[784, 0.05], [587.3, 0.34], [392, 0.66]].forEach(([f, a], i) => ajouter(b, cloche(f, 1.1, VERRE, 0.3, { frappe: 0.03 }), a, 0.42 - 0.09 * i)); return salle(b, 0.5, 0.89, 0.8); };
const bille = (f: number) => { const D = 0.7, b = buf(D); ajouter(b, cloche(f, 0.6, VERRE, 0.16, { frappe: 0.04 }), 0, 0.7); ajouter(b, cloche(f * 1.498, 0.6, VERRE, 0.16, { frappe: 0.02 }), 0.07, 0.35); return salle(b, 0.5, 0.88, 0.6); };
const monte = () => { const D = 1.9, b = buf(D); ajouter(b, bande(D, 99, (t) => 420 + 2400 * (t / D) ** 1.6, 0.7, (t) => lisse(t / 0.5) * (1 - lisse((t - D + 0.3) / 0.3))), 0, 0.7); for (const [f, v] of [[196, 0.4], [294, 0.24], [392, 0.16]]) ajouter(b, osc(D, (t) => f * (1 + 0.5 * (t / D) ** 2), (t) => lisse(t / 0.6) * (1 - lisse((t - D + 0.35) / 0.35)) * v), 0); return salle(b, 0.4, 0.87, 0.6); };

// ------------------------------------------------------------------ Boucles
const T8 = 8, F8 = (f: number) => Math.max(1, Math.round(f * T8)) / T8;
const ambGalerie = () => { const b = vent(T8, 201, 460), h = vent(T8, 203, 1500); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.7 + h[i] * 0.2 + 0.02 * Math.sin(TAU * F8(120) * t); } return b; };
/** La mouche tourne : bourdon qui monte et descend, passe tout près, repart. */
const ambMouche = () => { const b = buf(T8); let ph = 0; const df = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, w = TAU * F8(0.75) * t, f = 208 + 26 * Math.sin(w) + 12 * Math.sin(TAU * F8(2.25) * t) + df; ph += (TAU * f) / SR; b[i] = aile(ph) * (0.35 + 0.3 * Math.sin(w + 0.8) + 0.2 * Math.sin(TAU * F8(1.875) * t)); } const n = Math.round(0.06 * SR); for (let i = 0; i < n; i++) { const k = i / n; b[i] *= k; b[b.length - 1 - i] *= k; } return b; };
const ambPalier = () => { const b = periodique(vent(T8, 211, 340), (x) => passeBas(x, () => 900)); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.75 + 0.03 * Math.sin(TAU * F8(110) * t) * (0.6 + 0.4 * Math.sin(TAU * F8(0.125) * t)); } return b; };
/** La ligne : un souffle étroit et des grains, comme un appel qui vient de très loin. */
const ambLigne = () => { const b = periodique(bruit(T8, 221, () => 3000, () => 0.35), (x) => passeHaut(x, 900)), r = rng(223); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= 0.3 + 0.14 * Math.sin(TAU * F8(0.5) * t); b[i] += 0.03 * Math.sin(TAU * F8(425) * t) * (0.5 + 0.5 * Math.sin(TAU * F8(0.25) * t)); } for (let i = 0; i < 40; i++) { const g = bruit(0.01, 225 + i, () => 4000, (t) => expo(t, 0.002)), o = Math.floor(r() * (b.length - g.length)); for (let j = 0; j < g.length; j++) b[o + j] += g[j] * 0.35 * r(); } return b; };
const ambVis = () => { const b = vent(T8, 231, 260), h = vent(T8, 233, 900); for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = b[i] * 0.9 + h[i] * 0.3 + 0.045 * Math.sin(TAU * F8(98) * t) * (0.6 + 0.4 * Math.sin(TAU * F8(0.25) * t)) + 0.02 * Math.sin(TAU * F8(147) * t); } return b; };

export function genererNiveau99Etages(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pas(1, 156), 0.6); S("pas-2", pas(4, 140), 0.6); S("pointe-1", pointe(6), 0.45); S("pointe-2", pointe(9), 0.45); S("marche-1", marche(11, 150), 0.6); S("marche-2", marche(14, 134), 0.6); S("bottes-1", bottes(17, 78)); S("bottes-2", bottes(19, 70));
  S("jab-1", jab(101, 1), 0.6); S("jab-2", jab(104, 1.18), 0.6); S("rideau", rideau(), 0.65); S("pietine", pietine()); S("cadre", cadre(), 0.5); S("soupir", soupir(), 0.45); S("mouche-pose", mouchePose(), 0.4);
  S("soulage", soulage(), 0.55); S("grince", grince(), 0.5); S("pose", pose(), 0.65); S("arret", arret(), 0.6); S("paume", paume(), 0.5);
  S("vol", vol(), 0.6); S("chute", chute(), 0.65); S("coiffe", coiffe(), 0.4); S("sonnerie", sonnerie(), 0.6); S("tissu", tissu(161, 0.8), 0.5); S("tissu-2", tissu(163, 1.2), 0.5); S("avance", avance(), 0.55); S("decroche", decroche(), 0.6); S("fil", fil(), 0.4); S("genoux", genoux()); S("serre", serre(), 0.5);
  S("inspire", inspire(), 0.45); S("vent-manche", ventManche(), 0.45);
  S("papier", papier(), 0.45); S("efface", efface(), 0.5); S("bille-1", bille(880), 0.45); S("bille-2", bille(988), 0.45); S("bille-3", bille(1174.7), 0.45); S("monte", monte(), 0.55);
  S("amb-galerie", ambGalerie(), 0.45); S("amb-mouche", ambMouche(), 0.4); S("amb-palier", ambPalier(), 0.45); S("amb-ligne", ambLigne(), 0.35); S("amb-vis", ambVis(), 0.5);
}
