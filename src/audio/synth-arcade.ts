/**
 * Bruitages du Short « Dans cette salle d'arcade, une partie coûte un souvenir » (arcade-souvenir, monde arcade) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot,
 * aucune mélodie ni aucun son de jeu existant : des bips de gamme pentatonique tirés d'une graine).
 *   ouverture : etire, claque, gloup, miam, gratte, bof ; salle : pas-1/2, marche-1/2, neon, nonnon, paume, boule-1/2/3, vol, pluie, papier, beurk, coucou, rot ;
 *   partie : manette-1/2, bouton, bip-1/2/3, fige, penche, demande, doigt, oui, geante, gobe ; record : victoire, saut, reception, confettis, epaule, coupe ;
 *   écran : souvenir, pixels ; l'heure : tabouret, manche, dore, perdu-1..4, horloge ; effet : cale, toux-1/2/3, montee, jaillit, lucioles, poitrine, course ;
 *   fin : pivote, eteint, pansement, renifle, poignee, roule, allume, marteau-1/2, planche, rires, question. Boucles (8 s) : salle, borne, jardin.
 * Générés par `npx tsx scripts/gen-sfx-arcade.ts` dans video/public/sfx/arcade/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, passeBas, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pizz, chant, type Partiel } from "./synth-numbers";

const salleR = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const cloc = (t: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d)));
const scie = (ph: number) => 2 * ((ph / TAU) % 1) - 1, carre = (ph: number) => Math.tanh(4 * Math.sin(ph));
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.5], [5.4, 0.22, 0.3]], METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.63, 0.5, 0.55], [4.9, 0.3, 0.35]];
const pile = (d: number, C: Array<[Float32Array, number, number]>, e = 0.002, s = 0.08) => { const b = buf(d); for (const [x, a, g] of C) ajouter(b, x, a, g); return fondu(b, e, s); };
const coup = (f: number, tau: number, g = 60) => osc(tau * 6, (t) => f + g * expo(t, 0.012), (t) => att(t, 0.002) * expo(t, tau));
const clic = (f: number, g: number, tau = 0.006) => bruit(tau * 6, g, () => f, (t) => expo(t, tau));
const goutte = (f: number, d = 0.14) => osc(d, (t) => f + 1300 * Math.min(1, t / 0.05) ** 2, (t) => att(t, 0.002) * expo(t, d * 0.2));
const bulleB = (f: number, v: number, d = 0.12) => osc(d, (t) => f + v * t, (t) => cloc(t, d) * 0.8);
/** Bip de borne : carré adouci, court. */
const bip = (m: number, d = 0.09, g = 1) => { const b = osc(d, () => mf(m), (t) => att(t, 0.003) * expo(t, d * 0.45) * 0.5 * g, carre); passeBas(b, () => 3200); return b; };

// ------------------------------------------------------------------ L'ouverture
/** Le chewing-gum de lumière : un « plop » franc à l'image 0, puis ça s'étire, ça grince, de plus en plus aigu. */
const etire = () => pile(0.62, [[coup(150, 0.05, 260), 0, 1], [goutte(520), 0, 0.8], [clic(2600, 302001, 0.006), 0, 0.7], [osc(0.56, (t) => 210 + 900 * (t / 0.56) ** 2 + 26 * Math.sin(TAU * 34 * t), (t) => att(t, 0.03) * (0.2 + 0.5 * (t / 0.56)), (ph) => 0.55 * Math.sin(ph) + 0.3 * scie(ph)), 0.03, 0.8], [bande(0.54, 302002, (t) => 1400 + 3800 * (t / 0.54) ** 2, 3, (t) => 0.4 * (t / 0.54)), 0.04, 1]], 0.0005, 0.02);
const claque = () => pile(0.5, [[clic(3600, 302010, 0.012), 0, 1.2], [bande(0.05, 302011, () => 2200, 0.8, (t) => expo(t, 0.012)), 0, 1.4], [osc(0.3, (t) => 900 * expo(t, 0.06) + 120, (t) => expo(t, 0.05) * 0.8), 0, 1], [osc(0.32, (t) => 260 + 70 * Math.sin(TAU * 26 * t), (t) => expo(t, 0.08) * 0.35), 0.02, 1]], 0.0004, 0.1);
/** Elle avale : deux bulles qui descendent et un petit « clop » de couvercle. */
const gloup = (g = 1) => pile(0.55, [[osc(0.16, (t) => 420 * g - 1700 * g * t, (t) => cloc(t, 0.16) * 0.9), 0, 1], [osc(0.14, (t) => 190 * g + 900 * g * t, (t) => cloc(t, 0.14) * 0.9), 0.14, 1], [coup(95, 0.04, 60), 0.03, 0.8], [bande(0.1, 302020, () => 700, 1.2, (t) => cloc(t, 0.1) * 0.5), 0.02, 1], [cloche(740, 0.25, BOIS, 0.03), 0.28, 0.3]], 0.002, 0.12);
const miam = () => { const b = buf(1.15); for (let k = 0; k < 4; k++) { const a = 0.02 + k * 0.27; ajouter(b, bande(0.13, 302030 + k, (t) => 500 + 1600 * cloc(t, 0.13), 1.6, (t) => cloc(t, 0.13) ** 0.7 * 0.8), a, 1); ajouter(b, coup(130 + 14 * (k % 2), 0.028, 60), a + 0.02, 0.8); ajouter(b, bulleB(300 + 50 * k, 1500, 0.09), a + 0.1, 0.5); ajouter(b, cloche(mf(81 + [0, 3, 5, 7][k]), 0.3, PARTIELS_CHAUDE, 0.06, { frappe: 0.3 }), a + 0.05, 0.25); } return fondu(b, 0.002, 0.12); };
const gratte = () => { const b = buf(0.62); for (let k = 0; k < 6; k++) ajouter(b, bande(0.07, 302040 + k, (t) => (k % 2 ? 2600 : 3300) + 900 * t, 1.1, (t) => cloc(t, 0.07) * 0.7), k * 0.095, 1); return fondu(b, 0.004, 0.06); };
const bof = () => pile(0.5, [[pizz(62, 0.3, 1), 0, 0.8], [pizz(57, 0.34, 1), 0.13, 0.8], [bande(0.24, 302050, (t) => 1500 - 2400 * t, 0.7, (t) => cloc(t, 0.24) * 0.35), 0, 1]], 0.002, 0.12);

// ------------------------------------------------------------------ La salle
const pas = (f: number, g: number, dur: number) => pile(0.2, [[coup(f, 0.024, 60), 0, 0.9], [bande(0.08, g, () => 620 + 900 * dur, 0.7, (t) => expo(t, 0.02)), 0, 0.6], [clic(1700, g + 1, 0.006), 0, 0.45 * dur]], 0.001, 0.05);
const neon = () => pile(0.8, [[clic(3000, 302060, 0.005), 0, 0.7], [clic(2600, 302061, 0.005), 0.14, 0.5], [osc(0.6, () => 120, (t) => att(t, 0.02) * expo(t, 0.22) * 0.5, scie), 0.16, 1], [cloche(1760, 0.5, VERRE, 0.12), 0.16, 0.4]], 0.001, 0.2);
/** « Nan nan » de machine : deux notes graves qui secouent la tête. */
const nonnon = () => { const b = buf(0.85); [[0, 50], [0.24, 46], [0.48, 50]].forEach(([a, m]) => { const x = osc(0.19, (t) => mf(m) * (1 + 0.05 * Math.sin(TAU * 9 * t)), (t) => cloc(t, 0.19) ** 0.5 * 0.55, (ph) => 0.6 * carre(ph) + 0.4 * Math.sin(2 * ph)); passeBas(x, () => 1300); ajouter(b, x, a, 1); }); return fondu(salleR(b, 0.15, 0.75, 0.1), 0.004, 0.12); };
const paume = () => pile(0.55, [[coup(210, 0.022, 90), 0, 0.8], [clic(1500, 302070, 0.008), 0, 0.5], [cloche(880, 0.45, VERRE, 0.08, { frappe: 0.2 }), 0.01, 0.4], [osc(0.45, () => 220, (t) => att(t, 0.06) * expo(t, 0.16) * 0.22), 0.03, 1]], 0.001, 0.15);
/** Une petite boule pâle quitte une main. */
const boule = (m: number, g: number) => pile(0.95, [[cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.12, brillance: 9000 }), 0, 0.7], [cloche(mf(m + 7), 0.6, PARTIELS_CHAUDE, 0.14, { frappe: 0.1 }), 0.08, 0.4], [bande(0.5, g, (t) => 2600 + 3000 * t, 2, (t) => cloc(t, 0.5) * 0.18), 0, 1]], 0.002, 0.25);
const vol = () => pile(0.5, [[bande(0.42, 302080, (t) => 700 + 3600 * (t / 0.42) ** 1.5, 1, (t) => cloc(t, 0.42) ** 1.2 * 0.7), 0, 1], [osc(0.4, (t) => 500 + 900 * t, (t) => cloc(t, 0.4) * 0.14), 0, 1]], 0.006, 0.08);
const pluie = () => { const b = buf(0.95), r = rng(302090); for (let k = 0; k < 46; k++) ajouter(b, bande(0.02, 302091 + k, () => 1700 + 3400 * r(), 1.6, (t) => expo(t, 0.005)), 0.9 * r(), 0.3 + 0.5 * r()); ajouter(b, bande(0.9, 302150, () => 3400, 0.6, (t) => cloc(t, 0.9) * 0.24), 0, 1); return fondu(b, 0.02, 0.15); };
const papier = () => pile(0.5, [[bande(0.17, 302160, (t) => 2400 + 13000 * t, 0.9, (t) => cloc(t, 0.17) * 0.9), 0, 1], [bande(0.2, 302161, (t) => 4200 - 8000 * t, 1, (t) => cloc(t, 0.2) * 0.7), 0.17, 1], [clic(3400, 302162, 0.005), 0.05, 0.6]], 0.002, 0.08);
const beurk = () => pile(0.6, [[bande(0.3, 302170, (t) => 420 + 700 * cloc(t, 0.3), 2.4, (t) => cloc(t, 0.3) * 0.9), 0, 1], [osc(0.36, (t) => 250 - 330 * t + 18 * Math.sin(TAU * 23 * t), (t) => cloc(t, 0.36) * 0.4, scie), 0.08, 0.8], [bulleB(210, 900, 0.12), 0.3, 0.7]], 0.004, 0.1);
const coucou = () => { const b = buf(0.8); for (let k = 0; k < 4; k++) ajouter(b, bande(0.17, 302180 + k, (t) => 900 + 1400 * cloc(t, 0.17), 1, (t) => cloc(t, 0.17) ** 1.3 * 0.6), k * 0.17, 1 - 0.12 * k); return fondu(b, 0.01, 0.1); };
/** Un tout petit rot de lumière : une bulle grave, puis des étincelles. */
const rot = () => { const b = buf(1.1); ajouter(b, osc(0.36, (t) => 120 + 60 * cloc(t, 0.36) + 20 * Math.sin(TAU * 29 * t), (t) => cloc(t, 0.36) ** 0.7 * 0.7, (ph) => 0.5 * Math.sin(ph) + 0.4 * scie(ph)), 0, 1); [88, 93, 90, 97].forEach((m, k) => ajouter(b, cloche(mf(m), 0.5, PARTIELS_CHAUDE, 0.1, { frappe: 0.1 }), 0.26 + k * 0.07, 0.24)); return fondu(b, 0.004, 0.25); };

// ------------------------------------------------------------------ La partie, le oui, le record
const manette = (g: number, f: number) => pile(0.2, [[clic(2100, g, 0.006), 0, 1], [coup(f, 0.012, 120), 0, 0.7], [clic(1500, g + 1, 0.006), 0.07, 0.7], [cloche(f * 2.6, 0.12, BOIS, 0.018), 0.07, 0.35]], 0.001, 0.04);
const bouton = () => pile(0.14, [[clic(2600, 302200, 0.005), 0, 1], [coup(330, 0.01, 150), 0, 0.6]], 0.001, 0.04);
const bipS = (M: number[]) => { const b = buf(0.09 * M.length + 0.12); M.forEach((m, k) => ajouter(b, bip(m), k * 0.075, 0.9)); return fondu(b, 0.001, 0.05); };
/** Tout s'arrête : la salle s'essouffle, d'un cran. */
const fige = () => pile(0.75, [[osc(0.55, (t) => 420 * expo(t, 0.2) + 50, (t) => att(t, 0.004) * expo(t, 0.2) * 0.7, carre), 0, 0.6], [clic(1900, 302210, 0.008), 0, 0.9], [coup(120, 0.06, 80), 0, 0.8]], 0.001, 0.15);
const penche = () => pile(0.8, [[osc(0.6, (t) => 150 + 70 * t + 9 * Math.sin(TAU * 17 * t), (t) => cloc(t, 0.6) * 0.3, scie), 0, 0.8], [bande(0.6, 302220, () => 480, 2, (t) => cloc(t, 0.6) * 0.5), 0, 1]], 0.03, 0.15);
const demande = () => pile(0.95, [[bip(69, 0.16), 0, 1], [bip(74, 0.16), 0.15, 1], [bip(81, 0.34), 0.3, 1.1], [cloche(mf(81), 0.6, PARTIELS_CHAUDE, 0.16), 0.3, 0.4]], 0.002, 0.2);
const doigt = () => pile(0.5, [[clic(2300, 302230, 0.004), 0, 0.7], [clic(2300, 302231, 0.004), 0.17, 0.8], [clic(2300, 302232, 0.004), 0.34, 0.9]], 0.001, 0.05);
const oui = () => pile(0.6, [[clic(1700, 302240, 0.01), 0, 1], [coup(110, 0.06, 140), 0, 1], [cloche(196, 0.4, BOIS, 0.07, { frappe: 0.7 }), 0, 0.6], [bip(76, 0.2), 0.05, 0.7]], 0.001, 0.15);
/** La boule énorme : tout le plafond s'éclaire. */
const geante = () => { const b = buf(1.9); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(74)], 1.6, { att: 0.35, rel: 0.5, coupe: 4200, vol: 0.75 }), 0, 1); ajouter(b, bande(0.9, 302250, (t) => 500 + 5200 * (t / 0.9), 0.8, (t) => cloc(t, 0.9) * 0.5), 0, 1); [86, 90, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.26, { frappe: 0.1 }), 0.28 + 0.08 * k, 0.3)); return fondu(b, 0.02, 0.4); };
/** Record : une cascade de notes montantes, tirée au hasard dans une gamme (rien d'existant). */
const victoire = () => { const b = buf(1.9), G = [62, 66, 69, 71, 74, 78, 81, 83, 86]; G.forEach((m, k) => { ajouter(b, bip(m, 0.12), k * 0.062, 0.8); ajouter(b, cloche(mf(m + 12), 0.5, PARTIELS_CHAUDE, 0.12), k * 0.062, 0.18); }); [74, 78, 81, 86].forEach((m) => ajouter(b, bip(m, 0.7, 0.55), 0.6, 0.7)); ajouter(b, coup(60, 0.2, 90), 0.6, 0.9); ajouter(b, bande(0.7, 302260, () => 6800, 0.9, (t) => expo(t, 0.2) * 0.35), 0.6, 1); return fondu(salleR(b, 0.16, 0.8, 0.2), 0.001, 0.3); };
const saut = () => pile(0.45, [[bande(0.38, 302270, (t) => 500 + 2600 * (t / 0.38), 0.9, (t) => cloc(t, 0.38) * 0.7), 0, 1], [osc(0.34, (t) => 260 + 900 * t, (t) => cloc(t, 0.34) * 0.14), 0, 1]], 0.006, 0.08);
const reception = () => pile(0.4, [[coup(84, 0.06, 70), 0, 1], [bande(0.12, 302280, () => 800, 0.7, (t) => expo(t, 0.03) * 0.8), 0, 1]], 0.001, 0.12);
const confettis = () => { const b = buf(2.4), r = rng(302290); for (let k = 0; k < 60; k++) { const a = 2.1 * r() ** 0.8; ajouter(b, cloche(mf([86, 88, 90, 93, 95, 98][Math.floor(6 * r())]), 0.3, PARTIELS_CHAUDE, 0.05, { frappe: 0.1 }), a, 0.1 + 0.12 * r()); ajouter(b, bande(0.05, 302291 + k, () => 5200 + 2600 * r(), 1.4, (t) => cloc(t, 0.05) * 0.4), a, 0.5); } return fondu(b, 0.03, 0.5); };
const epaule = () => pile(0.35, [[coup(170, 0.022, 80), 0, 0.9], [bande(0.12, 302360, () => 1000, 0.8, (t) => expo(t, 0.026) * 0.9), 0, 1], [clic(1500, 302361, 0.006), 0, 0.4]], 0.001, 0.08);
/** Le son tombe d'un coup : aspiré, puis rien. */
const coupe = () => pile(0.6, [[bande(0.28, 302370, (t) => 5400 - 17000 * t, 0.8, (t) => (t / 0.28) ** 1.6 * 0.6), 0, 1], [coup(62, 0.09, 40), 0.27, 1], [clic(900, 302371, 0.012), 0.27, 0.6]], 0.01, 0.15);

// ------------------------------------------------------------------ L'écran, l'heure qui passe
/** Le souvenir passe à l'écran : petite boîte à musique voilée, trois notes. */
const souvenir = () => { const b = buf(2.0); [74, 78, 81].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.3, { frappe: 0.1, brillance: 5200 }), k * 0.22, 0.45)); return fondu(salleR(b, 0.4, 0.86, 0.3), 0.004, 0.5); };
/** Pixel après pixel : une pluie de petits « tik » qui descend et s'éclaircit. */
const pixels = () => { const b = buf(3.0), r = rng(302400); for (let k = 0; k < 170; k++) { const u = (k + r()) / 170, m = 93 - 24 * u + 5 * (r() - 0.5); ajouter(b, osc(0.045, () => mf(m), (t) => att(t, 0.001) * expo(t, 0.01), carre), 2.85 * u ** 0.85, 0.12 + 0.16 * r()); } passeBas(b, () => 5200); ajouter(b, bande(2.8, 302401, (t) => 2200 - 500 * t, 1, (t) => cloc(t, 2.8) * 0.12), 0, 1); return fondu(b, 0.05, 0.4); };
const tabouret = () => pile(0.55, [[osc(0.22, (t) => 340 + 260 * t + 20 * Math.sin(TAU * 38 * t), (t) => cloc(t, 0.22) * 0.25, scie), 0, 0.8], [coup(105, 0.04, 60), 0.06, 0.9], [bande(0.16, 302410, () => 900, 0.8, (t) => expo(t, 0.04) * 0.6), 0.06, 1]], 0.002, 0.12);
const manche = () => pile(0.5, [[bande(0.4, 302420, (t) => 1300 + 1500 * t, 0.9, (t) => cloc(t, 0.4) * 0.7 * (0.75 + 0.25 * Math.sin(TAU * 19 * t))), 0, 1]], 0.01, 0.08);
/** Une boule dorée quitte la main de Naël : la même que les pâles, une octave plus chaude, et un manque derrière. */
const dore = () => pile(1.1, [[cloche(mf(74), 1.0, PARTIELS_CHAUDE, 0.28, { frappe: 0.12, brillance: 7000 }), 0, 0.7], [cloche(mf(69), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.1, 0.45], [nappe([mf(50), mf(57)], 0.8, { att: 0.12, rel: 0.4, coupe: 1800, vol: 0.4 }), 0, 0.6]], 0.002, 0.3);
const perdu = (k: number) => { const b = buf(0.75), d = -2 * k; [67, 63, 58].forEach((m, i) => ajouter(b, bip(m + d, 0.13 + 0.06 * i), i * 0.12, 0.8)); return fondu(b, 0.001, 0.12); };
const horloge = () => pile(0.62, [[clic(2500, 302430, 0.004), 0, 0.9], [cloche(1240, 0.1, BOIS, 0.014), 0, 0.5], [clic(2000, 302431, 0.004), 0.3, 0.8], [cloche(980, 0.1, BOIS, 0.014), 0.3, 0.5]], 0.001, 0.08);

// ------------------------------------------------------------------ L'EFFET
const cale = () => pile(0.9, [[osc(0.6, (t) => 74 + 24 * Math.sin(TAU * 13 * t), (t) => att(t, 0.02) * (0.5 + 0.3 * Math.sin(TAU * 13 * t)) * cloc(t + 0.1, 0.75), scie), 0, 0.9], [clic(1500, 302440, 0.012), 0, 0.8], [coup(90, 0.05, 60), 0, 0.8], [bande(0.5, 302441, () => 700, 1.4, (t) => cloc(t, 0.5) * 0.4), 0.05, 1]], 0.002, 0.15);
const toux = (g: number, f: number) => pile(0.4, [[bande(0.16, g, (t) => f * 5 - 2000 * t, 0.8, (t) => att(t, 0.004) * expo(t, 0.05)), 0, 1.2], [osc(0.18, (t) => f * (1.3 - 1.8 * t), (t) => att(t, 0.004) * expo(t, 0.06) * 0.8, scie), 0, 0.7], [coup(f * 0.7, 0.04, 60), 0, 0.7], [cloche(mf(86), 0.3, PARTIELS_CHAUDE, 0.06), 0.03, 0.2]], 0.001, 0.08);
const montee = () => fondu(riser(1.0), 0.02, 0.01);
/** Elle rend tout : le couvercle saute, un grand accord s'ouvre, des centaines de grelots partent. */
const jaillit = () => { const b = buf(3.2), r = rng(302460); ajouter(b, coup(54, 0.3, 90), 0, 1); ajouter(b, bande(0.8, 302461, (t) => 700 + 3600 * t, 0.7, (t) => att(t, 0.004) * expo(t, 0.22) * 0.9), 0, 1); ajouter(b, nappe([mf(43), mf(50), mf(57), mf(62), mf(66), mf(69), mf(74)], 2.8, { att: 0.04, rel: 1.2, coupe: 4600, vol: 0.85 }), 0, 1); for (let k = 0; k < 70; k++) ajouter(b, cloche(mf([74, 78, 81, 83, 86, 90, 93][Math.floor(7 * r())]), 0.6, PARTIELS_CHAUDE, 0.12, { frappe: 0.1 }), 0.05 + 1.6 * r() ** 1.4, 0.08 + 0.14 * r()); return fondu(b, 0.001, 0.8); };
/** Les lucioles tournent : grelots et souffle qui vont et viennent (3,6 s). */
const lucioles = () => { const b = buf(3.8), r = rng(302500); for (let k = 0; k < 120; k++) { const a = 3.4 * r(); ajouter(b, cloche(mf([78, 81, 83, 86, 88, 90, 93][Math.floor(7 * r())]), 0.45, PARTIELS_CHAUDE, 0.09, { frappe: 0.08 }), a, (0.08 + 0.12 * r()) * (0.6 + 0.4 * Math.sin(TAU * 0.55 * a))); } ajouter(b, bande(3.6, 302501, (t) => 1500 + 1100 * Math.sin(TAU * 0.55 * t), 1, (t) => cloc(t, 3.6) * 0.3), 0, 1); return fondu(b, 0.25, 0.7); };
const poitrine = () => { const b = buf(2.8); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 2.3, { att: 0.7, rel: 0.7, coupe: 2600, vol: 0.8 }), 0, 1); [0.3, 1.1, 1.9].forEach((a) => { ajouter(b, coup(58, 0.08, 30), a, 0.8); ajouter(b, coup(52, 0.08, 26), a + 0.17, 0.55); }); [93, 90, 86, 83, 81, 78, 74].forEach((m, k) => ajouter(b, cloche(mf(m), 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.1 }), 0.2 + 0.25 * k, 0.2)); return fondu(b, 0.05, 0.6); };

// ------------------------------------------------------------------ La fin
const pivote = () => pile(0.6, [[osc(0.42, (t) => 520 + 160 * Math.sin(5 * t), (t) => cloc(t, 0.42) * 0.14, (ph) => ((ph / TAU) % 1) ** 4 * 2 - 0.4), 0, 1], [bande(0.4, 302550, () => 900, 0.8, (t) => cloc(t, 0.4) * 0.4), 0, 1], [coup(110, 0.03, 50), 0.4, 0.7]], 0.01, 0.12);
/** L'écran s'éteint : la lumière se replie en un point. */
const eteint = () => pile(0.9, [[osc(0.7, (t) => 1500 * expo(t, 0.13) + 60, (t) => att(t, 0.004) * expo(t, 0.2) * 0.5), 0, 1], [clic(1300, 302560, 0.01), 0, 0.9], [bande(0.5, 302561, (t) => 5200 * expo(t, 0.12) + 300, 1, (t) => expo(t, 0.12) * 0.5), 0, 1]], 0.001, 0.25);
/** Le même pansement : deux notes identiques, l'une après l'autre. */
const pansement = () => pile(1.5, [[cloche(mf(69), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.12, brillance: 5200 }), 0, 0.7], [cloche(mf(69), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.12, brillance: 5200 }), 0.42, 0.7]], 0.002, 0.5);
const renifle = () => pile(0.5, [[bande(0.22, 302570, (t) => 1700 + 2600 * t, 1.4, (t) => cloc(t, 0.22) * 0.6), 0, 1], [bande(0.18, 302571, (t) => 1300 + 1200 * t, 0.9, (t) => cloc(t, 0.18) * 0.5), 0.26, 1]], 0.01, 0.06);
const poignee = () => pile(0.4, [[coup(190, 0.02, 90), 0, 0.9], [bande(0.1, 302580, () => 1500, 0.8, (t) => expo(t, 0.022)), 0, 1], [clic(2100, 302581, 0.006), 0, 0.5]], 0.001, 0.08);
const roule = () => pile(1.0, [[osc(0.9, (t) => 300 + 40 * Math.sin(TAU * (7 - 5 * t) * t), (t) => cloc(t + 0.1, 1.0) * 0.12, scie), 0, 0.7], [bande(0.9, 302590, (t) => 1500 - 700 * t, 2.2, (t) => (1 - t / 0.9) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 13 * t))), 0, 1]], 0.01, 0.12);
const allume = () => pile(1.3, [[cloche(mf(86), 1.1, PARTIELS_CHAUDE, 0.34, { frappe: 0.12, brillance: 10000 }), 0, 0.7], [cloche(mf(93), 0.9, PARTIELS_CHAUDE, 0.24, { frappe: 0.1 }), 0.09, 0.4], [bande(0.6, 302600, () => 7600, 1.2, (t) => expo(t, 0.14) * 0.14), 0, 1]], 0.001, 0.4);
const marteau = (f: number, g: number) => pile(0.32, [[clic(2600, g, 0.006), 0, 1], [cloche(f, 0.2, BOIS, 0.03, { frappe: 0.9 }), 0, 1], [coup(140, 0.03, 80), 0, 0.8], [cloche(2300, 0.14, METAL, 0.02), 0, 0.35]], 0.0005, 0.08);
const planche = () => pile(0.9, [[osc(0.2, (t) => 480 + 500 * t, (t) => cloc(t, 0.2) * 0.2, scie), 0, 0.8], [cloche(170, 0.4, BOIS, 0.07, { frappe: 0.9 }), 0.13, 1], [coup(80, 0.07, 60), 0.13, 0.9], [cloche(205, 0.26, BOIS, 0.04, { frappe: 0.6 }), 0.31, 0.5], [cloche(188, 0.2, BOIS, 0.03), 0.42, 0.28]], 0.002, 0.2);
/** Deux fous rires sans un mot. */
const rires = () => { const b = buf(1.5), r = rng(302620); for (let v = 0; v < 2; v++) { const f = [350, 415][v]; for (let k = 0; k < 7; k++) { const a = 0.03 + v * 0.09 + k * (0.17 + 0.014 * v) + 0.02 * r(), d = 0.11; if (a > 1.35) break; ajouter(b, chant((t) => f * (1.15 - 0.035 * k) * (1 + 0.1 * cloc(t, d)), d, "ah", { amp: (t) => cloc(t, d) ** 0.7, souffle: 0.35, vib: 0 }), a, 0.5 * (1 - 0.07 * k)); } } return fondu(b, 0.004, 0.15); };
const question = () => { const b = buf(1.6); [69, 74, 78].forEach((m, k) => ajouter(b, cloche(mf(m), 1.1, PARTIELS_CHAUDE, 0.32, { frappe: 0.1 }), k * 0.15, 0.4)); return fondu(salleR(b, 0.3, 0.84, 0.4), 0.002, 0.45); };

// ------------------------------------------------------------------ Boucles (8 s, sans raccord)
/** La salle : ronron de transformateurs, murmure, bips lointains au hasard d'une gamme. */
function salleB() { const v = vent(8, 302700, 340), m = murmure(8, 302701, 6), out = new Float32Array(v.length), r = rng(302702), loin = new Float32Array(v.length); for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.3 + (m[i] ?? 0) * 0.1 + 0.035 * Math.sin(TAU * 60 * t) + 0.02 * Math.sin(TAU * 120 * t); } for (let k = 0; k < 34; k++) { const a = 7.9 * r(), g = 0.10 + 0.13 * r(), n = 1 + Math.floor(3 * r()), b0 = [62, 66, 69, 71, 74, 78][Math.floor(6 * r())]; for (let j = 0; j < n; j++) dansBoucle(loin, bip(b0 + [0, 4, 7][j], 0.08), a + j * 0.085, g); } passeBas(loin, () => 1500); for (let i = 0; i < out.length; i++) out[i] += loin[i]; return out; }
/** La grosse borne : un ronron de ventre content, qui respire. */
function borneB() { const out = buf(8); for (let i = 0; i < out.length; i++) { const t = i / SR, k = 0.6 + 0.4 * Math.sin(TAU * 0.5 * t); out[i] = k * (0.3 * Math.sin(TAU * 55 * t) + 0.2 * Math.sin(TAU * 110 * t) + 0.1 * Math.sin(TAU * 165 * t)) * (0.8 + 0.2 * Math.sin(TAU * 21 * t)); } return out; }
function jardinB() { const v = vent(8, 302750, 620), out = new Float32Array(v.length), r = rng(302751); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4; for (let k = 0; k < 10; k++) { const a = 7.9 * r(), f = 2700 + 1500 * r(), n = 2 + Math.floor(3 * r()); for (let j = 0; j < n; j++) dansBoucle(out, osc(0.08, (t) => f * (1 + 0.16 * cloc(t, 0.08)), (t) => cloc(t, 0.08) * 0.13), a + j * 0.11, 0.7 + 0.3 * r()); } return out; }

export function genererArcade(dir: string): void {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salle", salleB()); w("borne", borneB()); w("jardin", jardinB());
  w("etire", etire()); w("claque", claque()); w("gloup", gloup()); w("miam", miam()); w("gratte", gratte()); w("bof", bof());
  w("pas-1", pas(104, 302401, 0.2)); w("pas-2", pas(118, 302403, 0.2)); w("marche-1", pas(130, 302405, 1)); w("marche-2", pas(146, 302407, 1)); w("neon", neon()); w("nonnon", nonnon()); w("paume", paume()); w("boule-1", boule(81, 302451)); w("boule-2", boule(86, 302452)); w("boule-3", boule(78, 302453)); w("vol", vol()); w("pluie", pluie()); w("papier", papier()); w("beurk", beurk()); w("coucou", coucou()); w("rot", rot());
  w("manette-1", manette(302190, 240)); w("manette-2", manette(302193, 280)); w("bouton", bouton()); w("bip-1", bipS([74, 78])); w("bip-2", bipS([76, 81])); w("bip-3", bipS([78, 83, 86])); w("fige", fige()); w("penche", penche()); w("demande", demande()); w("doigt", doigt()); w("oui", oui()); w("geante", geante()); w("gobe", gloup(0.62));
  w("victoire", victoire()); w("saut", saut()); w("reception", reception()); w("confettis", confettis()); w("epaule", epaule()); w("coupe", coupe());
  w("souvenir", souvenir()); w("pixels", pixels()); w("tabouret", tabouret()); w("manche", manche()); w("dore", dore()); for (let k = 0; k < 4; k++) w(`perdu-${k + 1}`, perdu(k)); w("horloge", horloge());
  w("cale", cale()); w("toux-1", toux(302450, 190)); w("toux-2", toux(302454, 230)); w("toux-3", toux(302458, 150)); w("montee", montee()); w("jaillit", jaillit()); w("lucioles", lucioles()); w("poitrine", poitrine());
  w("pivote", pivote()); w("eteint", eteint()); w("pansement", pansement()); w("renifle", renifle()); w("poignee", poignee()); w("roule", roule()); w("allume", allume()); w("marteau-1", marteau(620, 302610)); w("marteau-2", marteau(700, 302613)); w("planche", planche()); w("rires", rires()); w("question", question());
}
