/**
 * Bruitages du Short « Règle n°28 : si t'es sur aucune photo, tu t'effaces » (regle-floue) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN
 * mot, aucune imitation d'un son existant). Famille maison : la PHOTO (petit obturateur à deux lames, verre, papier).
 *   PETIT DÉJ' : cafe-coule, goutte-a/b/c, tartine-tombe, splat, frotte, vaisselle, bulle, tasse, bol-casse, lait, cereales, chaise, saut ;
 *   RÈGLE : panneau, cadre, efface, banc, chapeau, buee ; PALIER : ding, portes, chausson-a/b ;
 *   PELLICULE : tel, glisse-a/b/c, photo-1…7, arret, lueur ; PLAGE : plonge, vague, mouette, ombre, or-1…5, couchant ;
 *   EFFACÉE : disparait, verre, battement ; FLASH : charge, clic, flash, fige, onde, vitre, eclair-1…4, cascade ;
 *   NETTE : photo-sort, nette, soleil, aimant, pas-pas ; FIN : griffes, saute-chien, aboi, page, pointe, fin ; divers : fouet, fouet-b, pas-a/b, tic.
 *   Boucles (8 s, sans raccord) : cuisine (pendule, moineaux), rue, palier (ronron), plage (ressac), suspens (temps arrêté), ville.
 * Générés par `npx tsx scripts/gen-sfx-floue.ts` dans video/public/sfx/floue/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, cloche, pasPierre, marimba, pizz, riser, PARTIELS_CHAUDE, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => { const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b); const r = reverbe(x, decay, 0.5); for (let i = 0; i < x.length; i++) x[i] += r[i] * humide; return x; };
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) { const b = buf(sec); let ph = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); } return b; }
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], FAIENCE: Partiel[] = [[1, 1, 1], [1.62, 0.6, 0.7], [2.41, 0.45, 0.5], [3.9, 0.25, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.5, 0.75], [4.25, 0.3, 0.5], [6.6, 0.14, 0.3]], TOLE: Partiel[] = [[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.5, 0.6], [3.3, 0.35, 0.4]];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
const scie = (ph: number) => (((((ph / TAU) % 1) + 1) % 1) * 2 - 1) * 0.6;
function fait(sec: number, f: (b: Float32Array) => void, o: { h?: number; decay?: number; queue?: number; a?: number; r?: number } = {}) { const b = buf(sec); f(b); return fondu(salle(b, o.h ?? 0.18, o.decay ?? 0.76, o.queue ?? 0.25), o.a ?? 0.001, o.r ?? 0.2); }
/** une goutte : note qui remonte */
const plic = (f: number, d = 0.09) => osc(d, (t) => f * (0.72 + 0.7 * lisse(t / (d * 0.8))), (t) => att(t, 0.002) * bosse(t, d, 0.7));

// ------------------------------------------------------------------ Le petit déjeuner
/** 0,0 s : le jet frappe le bois, puis coule (glouglous) */
function cafeCoule() { const r = rng(91000); return fait(2.1, (b) => { ajouter(b, bruit(0.08, 91001, () => 3200, (t) => att(t, 0.0006) * expo(t, 0.018) * 2.2), 0); ajouter(b, osc(0.12, (t) => 130 + 190 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.035) * 1.3), 0); ajouter(b, bande(1.9, 91002, (t) => 1500 + 260 * Math.sin(TAU * 3.1 * t), 0.7, (t) => att(t, 0.004) * lisse((1.9 - t) / 0.5) * 0.7), 0); for (let k = 0; k < 34; k++) ajouter(b, plic(420 + 620 * r(), 0.05 + 0.05 * r()), 0.02 + 1.75 * (k / 34) + 0.03 * r(), 0.3 + 0.35 * r()); }, { h: 0.12 }); }
const goutte = (f: number) => fait(0.3, (b) => { ajouter(b, plic(f), 0, 1); ajouter(b, plic(f * 1.5, 0.05), 0.05, 0.3); }, { h: 0.3 });
const tartineTombe = () => fait(0.5, (b) => { ajouter(b, osc(0.36, (t) => 900 - 1500 * t, (t) => bosse(t, 0.36, 0.7) * 0.4, gorge), 0); ajouter(b, bande(0.36, 91100, (t) => 2600 - 4600 * t, 1, (t) => bosse(t, 0.36, 1.3) * 0.6), 0); });
const splat = () => fait(0.55, (b) => { ajouter(b, bruit(0.12, 91110, () => 1500, (t) => att(t, 0.0008) * expo(t, 0.03) * 2.4), 0); ajouter(b, osc(0.16, (t) => 90 + 180 * expo(t, 0.025), (t) => att(t, 0.001) * expo(t, 0.045) * 1.4), 0); for (let k = 0; k < 5; k++) ajouter(b, plic(330 + 90 * k, 0.045), 0.05 + 0.045 * k, 0.45 - 0.07 * k); }, { h: 0.12 });
const frotte = () => fait(0.75, (b) => { for (let k = 0; k < 5; k++) ajouter(b, passeBas(osc(0.1, (t) => (k % 2 ? 620 : 760) + 900 * t, (t) => bosse(t, 0.1, 0.8) * 0.5, scie), () => 2600), 0.02 + 0.125 * k, 0.7); ajouter(b, bande(0.7, 91120, () => 1900, 0.9, (t) => (0.5 + 0.5 * Math.sin(TAU * 8 * t)) * bosse(t, 0.7) * 0.5), 0); }, { h: 0.1 });
const vaisselle = () => fait(1.0, (b) => { for (const [f, a, g] of [[1240, 0, 1], [1690, 0.16, 0.6], [1420, 0.42, 0.8], [2050, 0.6, 0.4]]) ajouter(b, cloche(f, 0.4, FAIENCE, 0.06, { frappe: 0.7 }), a, g * 0.7); ajouter(b, bande(0.9, 91130, (t) => 1200 + 300 * Math.sin(TAU * 2 * t), 0.7, (t) => bosse(t, 0.9) * 0.35), 0); }, { h: 0.2 });
const bulle = () => fait(0.4, (b) => { for (let k = 0; k < 3; k++) ajouter(b, plic(900 + 340 * k, 0.05), 0.08 * k, 0.8 - 0.2 * k); }, { h: 0.3 });
const tasse = () => fait(0.5, (b) => { ajouter(b, cloche(1530, 0.35, FAIENCE, 0.05, { frappe: 0.8 }), 0, 0.9); ajouter(b, cloche(1180, 0.3, FAIENCE, 0.04, { frappe: 0.6 }), 0.07, 0.5); }, { h: 0.2 });
function bolCasse() { const r = rng(91200); return fait(1.1, (b) => { ajouter(b, bruit(0.16, 91201, () => 5200, (t) => att(t, 0.0006) * expo(t, 0.028) * 2.4), 0); ajouter(b, osc(0.18, (t) => 120 + 200 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.05)), 0); for (let k = 0; k < 22; k++) ajouter(b, cloche(1300 + 2600 * r(), 0.25, FAIENCE, 0.03 + 0.03 * r(), { frappe: 0.7 }), 0.7 * r() ** 2.2, 0.25 + 0.35 * r()); }, { h: 0.25, r: 0.3 }); }
const lait = () => fait(0.8, (b) => { ajouter(b, bande(0.5, 91210, (t) => 2300 - 2600 * t, 0.7, (t) => att(t, 0.01) * expo(t, 0.14) * 1.4), 0); for (let k = 0; k < 9; k++) ajouter(b, plic(420 + 110 * ((k * 5) % 7), 0.05), 0.12 + 0.055 * k, 0.5 - 0.04 * k); });
function cereales() { const r = rng(91220); return fait(0.9, (b) => { for (let k = 0; k < 26; k++) ajouter(b, cloche(1900 + 1500 * r(), 0.05, BOIS, 0.008, { frappe: 0.8, brillance: 5000 }), 0.75 * r(), 0.3 + 0.4 * r()); }, { h: 0.12 }); }
const chaise = () => fait(0.55, (b) => { ajouter(b, passeBas(osc(0.3, (t) => 190 + 60 * Math.sin(TAU * 24 * t), (t) => bosse(t, 0.3, 0.8) * 0.8, scie), () => 1500), 0); ajouter(b, cloche(260, 0.2, BOIS, 0.045, { frappe: 0.8 }), 0.28, 0.9); });
const saut = () => fait(0.5, (b) => { ajouter(b, osc(0.26, (t) => 230 + 900 * t, (t) => bosse(t, 0.26, 0.8) * 0.8, gorge), 0); ajouter(b, bande(0.26, 91230, (t) => 700 + 5200 * t, 1, (t) => bosse(t, 0.26, 1.2) * 0.7), 0); }, { h: 0.14 });

// ------------------------------------------------------------------ La règle, le palier
const panneau = () => fait(0.6, (b) => { ajouter(b, cloche(210, 0.35, BOIS, 0.06, { frappe: 0.9, brillance: 3000 }), 0, 1); ajouter(b, cloche(318, 0.3, BOIS, 0.05, { frappe: 0.8 }), 0.14, 0.8); }, { h: 0.22 });
const cadre = () => fait(0.35, (b) => { ajouter(b, cloche(520, 0.16, BOIS, 0.025, { frappe: 0.9 }), 0, 0.9); ajouter(b, cloche(640, 0.14, BOIS, 0.02, { frappe: 0.7 }), 0.07, 0.5); });
/** quelqu'un s'efface : accord de verre qui se dissout dans le souffle */
const efface = (d = 1.1, m0 = 79) => fait(d, (b) => { [0, 4, 7, 11].forEach((k, i) => ajouter(b, osc(d * 0.95, (t) => midi(m0 + k) * (1 - 0.06 * (t / d) ** 2) * (1 + 0.012 * Math.sin(TAU * (5 + i) * t)), (t) => att(t, 0.03) * expo(t, d * 0.3) * 0.3), 0.02 * i)); ajouter(b, bande(d, 91300, (t) => 5200 * expo(t, d * 0.5) + 500, 0.8, (t) => bosse(t, d, 0.8) * 0.8), 0); }, { h: 0.5, decay: 0.86, queue: 0.5, r: 0.5 });
const banc = () => fait(0.6, (b) => { ajouter(b, passeBas(osc(0.42, (t) => 150 + 40 * Math.sin(TAU * 17 * t) + 60 * t, (t) => bosse(t, 0.42) * 0.8, scie), () => 1300), 0); }, { h: 0.12 });
const chapeau = () => fait(0.45, (b) => { ajouter(b, bruit(0.2, 91310, () => 520, (t) => att(t, 0.003) * expo(t, 0.05) * 1.6), 0); ajouter(b, bruit(0.12, 91311, () => 480, (t) => att(t, 0.003) * expo(t, 0.03) * 0.9), 0.17); });
const buee = () => fait(1.0, (b) => ajouter(b, bande(0.95, 91320, (t) => 900 + 700 * Math.sin(Math.PI * t), 0.9, (t) => bosse(t, 0.95, 1.2)), 0), { h: 0.4, a: 0.03, r: 0.3 });
const ding = () => fait(1.3, (b) => { ajouter(b, cloche(midi(84), 1.0, PARTIELS_CHAUDE, 0.3, { frappe: 0.5 }), 0, 0.9); ajouter(b, cloche(midi(80), 1.0, PARTIELS_CHAUDE, 0.34, { frappe: 0.4 }), 0.16, 0.8); }, { h: 0.3, r: 0.4 });
const portes = () => fait(0.9, (b) => { ajouter(b, bande(0.65, 91330, (t) => 500 + 900 * bosse(t, 0.65), 0.8, (t) => bosse(t, 0.65, 0.7)), 0); ajouter(b, osc(0.6, () => 96, (t) => bosse(t, 0.6) * 0.5, gorge), 0); ajouter(b, cloche(340, 0.2, TOLE, 0.04, { frappe: 0.8 }), 0.58, 0.8); }, { h: 0.25 });
const chausson = (g: number) => fait(0.32, (b) => { ajouter(b, bande(0.16, g, (t) => 700 + 1800 * t, 0.8, (t) => bosse(t, 0.16, 1.2) * 0.8), 0); ajouter(b, bruit(0.14, g + 1, () => 420, (t) => att(t, 0.002) * expo(t, 0.035) * 1.6), 0.13); }, { h: 0.18 });

// ------------------------------------------------------------------ Le téléphone : la pellicule
const tel = () => fait(0.35, (b) => { ajouter(b, bande(0.14, 91400, (t) => 1500 + 3000 * t, 1, (t) => bosse(t, 0.14, 1.2) * 0.7), 0); ajouter(b, cloche(1450, 0.1, BOIS, 0.014, { frappe: 0.8 }), 0.1, 0.9); });
/** un coup de pouce : les photos défilent, crans de plus en plus lents */
const glisse = (k: number) => fait(0.55, (b) => { ajouter(b, bande(0.16, 91410 + k, (t) => 900 + 6000 * t, 0.9, (t) => bosse(t, 0.16, 1.1) * 0.7), 0); let a = 0.02; for (let i = 0; a < 0.45; i++) { ajouter(b, cloche(1800 + 90 * k, 0.05, BOIS, 0.006, { frappe: 0.9, brillance: 6000 }), a, 0.7 - 0.05 * i); a += 0.02 + 0.007 * i; } }, { h: 0.08 });
/** petit obturateur maison : deux lames, puis une note qui monte de photo en photo */
const photo = (k: number) => fait(0.45, (b) => { ajouter(b, bruit(0.03, 91420 + k, () => 5200, (t) => att(t, 0.0004) * expo(t, 0.006) * 2), 0); ajouter(b, cloche(1900, 0.05, TOLE, 0.007, { frappe: 0.9 }), 0, 0.7); ajouter(b, bruit(0.03, 91430 + k, () => 3600, (t) => att(t, 0.0004) * expo(t, 0.007) * 1.6), 0.055); ajouter(b, marimba([72, 76, 79, 84, 88, 86, 84][k], 0.4, 1), 0.01, 0.75); }, { h: 0.2 });
const arret = () => fait(0.5, (b) => { ajouter(b, cloche(980, 0.12, BOIS, 0.02, { frappe: 0.9 }), 0, 1); ajouter(b, osc(0.3, (t) => 150 - 160 * t, (t) => att(t, 0.004) * expo(t, 0.09) * 0.9), 0.01); });
const lueur = () => fait(1.1, (b) => { [76, 83, 88].forEach((m, k) => ajouter(b, osc(1.0, () => midi(m), (t) => att(t, 0.12) * expo(t, 0.35) * 0.35), 0.03 * k)); }, { h: 0.45, r: 0.5, a: 0.02 });

// ------------------------------------------------------------------ Dans la photo
const plonge = () => fait(1.7, (b) => { ajouter(b, bande(1.55, 91500, (t) => 300 + 3600 * (t / 1.55) ** 2.2, 0.8, (t) => lisse(t / 0.9) * lisse((1.55 - t) / 0.12)), 0); ajouter(b, osc(1.5, (t) => 70 + 190 * (t / 1.5) ** 2, (t) => lisse(t / 0.8) * lisse((1.5 - t) / 0.1) * 0.55, gorge), 0); }, { h: 0.3, a: 0.05 });
const vague = () => fait(2.0, (b) => ajouter(b, bande(1.95, 91510, (t) => 600 + 1500 * bosse(t, 1.95), 0.5, (t) => bosse(t, 1.95, 1.4)), 0), { h: 0.3, a: 0.05, r: 0.4 });
const mouette = () => fait(1.0, (b) => { for (let k = 0; k < 3; k++) ajouter(b, osc(0.24, (t) => (1500 - 90 * k) * (1 + 0.5 * bosse(t, 0.24, 0.6)) , (t) => bosse(t, 0.24, 0.8) * 0.5, gorge), 0.28 * k, 0.8 - 0.2 * k); }, { h: 0.6, decay: 0.88, queue: 0.5, r: 0.4 });
/** l'ombre s'allume : souffle grave, puis l'or */
const ombre = () => fait(1.9, (b) => { ajouter(b, osc(1.5, (t) => 65 + 8 * Math.sin(TAU * 2 * t), (t) => bosse(t, 1.5, 0.7) * 0.8, gorge), 0); [67, 74, 79, 83].forEach((m, k) => ajouter(b, cloche(midi(m), 1.5, PARTIELS_CHAUDE, 0.45, { frappe: 0.1 }), 0.1 + 0.07 * k, 0.55)); ajouter(b, aigu(1.2, 91520, (t) => bosse(t, 1.2, 1.4) * 0.1), 0.15); }, { h: 0.5, decay: 0.87, queue: 0.5, r: 0.6 });
const or = (k: number) => fait(1.1, (b) => { const m = [74, 77, 81, 84, 89][k]; ajouter(b, cloche(midi(m), 0.9, PARTIELS_CHAUDE, 0.3, { frappe: 0.25 }), 0, 0.9); ajouter(b, cloche(midi(m + 12), 0.7, VERRE, 0.14, { frappe: 0.2 }), 0.02, 0.3); ajouter(b, aigu(0.4, 91530 + k, (t) => expo(t, 0.09) * 0.14), 0); }, { h: 0.4, r: 0.5 });
const couchant = () => fait(2.6, (b) => { for (const [m, k] of [[53, 0], [60, 1], [65, 2], [69, 3], [72, 4]]) ajouter(b, passeBas(osc(2.3, (t) => midi(m) * (1 + 0.004 * Math.sin(TAU * 5 * t + k)), (t) => att(t, 0.25) * lisse((2.3 - t) / 1.2) * 0.35, gorge), () => 1800), 0.03 * k); ajouter(b, aigu(1.8, 91540, (t) => bosse(t, 1.8, 1.4) * 0.05), 0.3); }, { h: 0.55, decay: 0.88, queue: 0.6, a: 0.03, r: 0.8 });

// ------------------------------------------------------------------ Elle s'efface
const disparait = () => fait(1.9, (b) => { for (let k = 0; k < 6; k++) ajouter(b, cloche(midi([88, 86, 83, 81, 79, 76][k]), 0.9, VERRE, 0.2, { frappe: 0.15 }), 0.2 * k, 0.55 - 0.06 * k); ajouter(b, bande(1.8, 91600, (t) => 4600 * expo(t, 0.9) + 300, 0.8, (t) => bosse(t, 1.8, 0.8) * 0.9), 0); ajouter(b, osc(1.6, (t) => 200 * 2 ** (-0.8 * (t / 1.6)), (t) => bosse(t, 1.6) * 0.35, gorge), 0.1); }, { h: 0.5, decay: 0.87, queue: 0.5, r: 0.6 });
const verre = () => fait(1.6, (b) => { ajouter(b, osc(1.5, (t) => 1320 * (1 + 0.004 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.25) * lisse((1.5 - t) / 0.6) * (0.7 + 0.3 * Math.sin(TAU * 4 * t)) * 0.5), 0); ajouter(b, osc(1.5, (t) => 1980 * (1 + 0.003 * Math.sin(TAU * 5 * t)), (t) => att(t, 0.4) * lisse((1.5 - t) / 0.6) * 0.22), 0); }, { h: 0.5, a: 0.03, r: 0.5 });
const battement = () => fait(0.55, (b) => { for (const [a, v] of [[0, 1], [0.2, 0.7]]) ajouter(b, osc(0.2, (t) => 52 + 60 * expo(t, 0.02), (t) => att(t, 0.003) * expo(t, 0.055) * v), a); }, { h: 0.1 });

// ------------------------------------------------------------------ L'éclair
/** le flash se charge : sifflement qui monte */
const charge = () => fondu(salle((() => { const b = riser(1.3); ajouter(b, osc(1.3, (t) => 700 * 6 ** (t / 1.3), (t) => (t / 1.3) ** 1.6 * 0.3), 0); return b; })(), 0.1, 0.7, 0.01), 0.03, 0.012);
const clic = () => fait(0.18, (b) => { ajouter(b, bruit(0.03, 91700, () => 6000, (t) => att(t, 0.0004) * expo(t, 0.005) * 2.2), 0); ajouter(b, cloche(1500, 0.06, TOLE, 0.008, { frappe: 1 }), 0, 0.9); }, { h: 0.06, queue: 0.05, r: 0.05 });
/** FLASH : claquement, souffle qui s'ouvre, grand accord de verre */
function flash() {
  const b = buf(3.0), r = rng(91710); ajouter(b, bruit(0.25, 91711, (t) => 9000 * expo(t, 0.05) + 900, (t) => att(t, 0.0004) * expo(t, 0.03) * 3), 0); ajouter(b, osc(1.3, (t) => 44 + 190 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.32) * 1.9), 0); ajouter(b, bande(1.4, 91712, (t) => 6500 * expo(t, 0.4) + 260, 0.6, (t) => att(t, 0.002) * expo(t, 0.35) * 1.6), 0);
  [60, 67, 72, 76, 79, 84].forEach((m, k) => { ajouter(b, cloche(midi(m), 2.4, VERRE, 0.6, { frappe: 0.3 }), 0.02 * k, 0.6); ajouter(b, osc(2.2, () => midi(m), (t) => att(t, 0.05) * expo(t, 0.7) * 0.2), 0.02 * k); }); for (let k = 0; k < 40; k++) ajouter(b, cloche(2400 + 4200 * r(), 0.35, VERRE, 0.07, { frappe: 0.3 }), 0.08 + 1.9 * r() ** 1.4, 0.07 + 0.1 * r());
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.5, 1.8); return fondu(salle(b, 0.4, 0.88, 0.7), 0.0004, 1.0);
}
/** le temps s'arrête : tout descend d'un coup et reste suspendu */
const fige = () => fait(1.0, (b) => { ajouter(b, osc(0.55, (t) => 900 * 2 ** (-3.2 * (t / 0.55)), (t) => bosse(t, 0.55, 0.6) * 0.7, gorge), 0); ajouter(b, cloche(midi(96), 0.8, VERRE, 0.25, { frappe: 0.2 }), 0.12, 0.35); }, { h: 0.5, r: 0.4 });
const onde = () => fait(2.0, (b) => { ajouter(b, bande(1.9, 91720, (t) => 260 + 1900 * bosse(t, 1.9, 1.3), 0.7, (t) => bosse(t, 1.9, 0.9) * 1.2), 0); ajouter(b, osc(1.9, (t) => 80 + 90 * (t / 1.9), (t) => bosse(t, 1.9, 0.8) * 0.8, gorge), 0); }, { h: 0.4, a: 0.03, r: 0.4 });
const vitre = () => fait(0.9, (b) => { for (let k = 0; k < 8; k++) ajouter(b, cloche(2300 + 370 * ((k * 3) % 8), 0.4, VERRE, 0.07, { frappe: 0.3 }), 0.03 * k, 0.5); }, { h: 0.45, r: 0.4 });
const eclair = (k: number) => fait(0.9, (b) => { ajouter(b, bruit(0.05, 91730 + k, () => 6500, (t) => att(t, 0.0004) * expo(t, 0.01) * 2), 0); ajouter(b, osc(0.2, (t) => 90 + 130 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.06)), 0); const m = [72, 76, 79, 84][k]; ajouter(b, cloche(midi(m), 0.7, PARTIELS_CHAUDE, 0.22, { frappe: 0.3 }), 0.01, 0.8); ajouter(b, cloche(midi(m + 7), 0.6, VERRE, 0.14, { frappe: 0.2 }), 0.05, 0.35); }, { h: 0.35, r: 0.4 });
/** la ville s'allume : cent petites notes, de plus en plus serrées, puis un accord */
function cascade() { const r = rng(91740), G = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]; return fait(2.6, (b) => { for (let k = 0; k < 90; k++) { const u = (k / 90) ** 0.62; ajouter(b, cloche(midi(G[Math.min(13, Math.floor(u * 11 + 3 * r()))]), 0.5, VERRE, 0.09, { frappe: 0.3 }), 1.9 * u, 0.16 + 0.12 * r()); } [60, 67, 72, 76, 84].forEach((m, k) => ajouter(b, cloche(midi(m), 0.9, PARTIELS_CHAUDE, 0.4, { frappe: 0.1 }), 1.7 + 0.03 * k, 0.6)); }, { h: 0.5, decay: 0.88, queue: 0.6, r: 0.8 }); }

// ------------------------------------------------------------------ Nette
const photoSort = () => fait(1.0, (b) => { ajouter(b, bande(0.3, 91800, (t) => 1400 + 3000 * t, 0.9, (t) => bosse(t, 0.3, 1.1) * 0.7), 0); [79, 84, 88].forEach((m, k) => ajouter(b, marimba(m, 0.6, 1), 0.12 + 0.07 * k, 0.7)); }, { h: 0.3, r: 0.4 });
/** la mise au point : la bague tourne, crans, puis l'accord s'ouvre, tout chaud */
const nette = () => fait(2.6, (b) => { for (let k = 0; k < 7; k++) ajouter(b, cloche(1500 + 120 * k, 0.05, BOIS, 0.007, { frappe: 0.8 }), 0.035 * k, 0.4); [57, 64, 69, 73, 76, 81].forEach((m, k) => ajouter(b, passeBas(osc(2.1, (t) => midi(m) * (1 + 0.003 * Math.sin(TAU * 5 * t + k)), (t) => att(t, 0.12) * lisse((2.1 - t) / 1.1) * 0.3, gorge), (t) => 700 + 3600 * lisse(t / 0.5)), 0.24)); [81, 85, 88, 93].forEach((m, k) => ajouter(b, cloche(midi(m), 1.3, PARTIELS_CHAUDE, 0.4, { frappe: 0.1 }), 0.3 + 0.1 * k, 0.4)); }, { h: 0.5, decay: 0.87, queue: 0.5, r: 0.8 });
const soleil = () => fait(1.9, (b) => { [64, 69, 73, 76, 81, 85, 88].forEach((m, k) => ajouter(b, cloche(midi(m), 1.2, PARTIELS_CHAUDE, 0.36, { frappe: 0.1 }), k * 0.075, 0.5)); }, { h: 0.5, decay: 0.86, queue: 0.5, r: 0.7 });
const aimant = () => fait(0.4, (b) => { ajouter(b, cloche(820, 0.18, TOLE, 0.025, { frappe: 1, brillance: 4500 }), 0, 1); ajouter(b, osc(0.1, (t) => 140 + 120 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.03) * 1.2), 0); ajouter(b, cloche(900, 0.1, TOLE, 0.012, { frappe: 0.6 }), 0.06, 0.35); }, { h: 0.18 });
const mains = () => fait(0.6, (b) => { for (let k = 0; k < 4; k++) ajouter(b, bande(0.13, 91810 + k, (t) => 900 + 2600 * bosse(t, 0.13), 0.9, (t) => bosse(t, 0.13, 1.2) * 0.8), 0.12 * k); });

// ------------------------------------------------------------------ Le chien, la page, la fin
function griffes() { const r = rng(91900); return fait(0.75, (b) => { for (let k = 0; k < 11; k++) ajouter(b, cloche(1500 + 500 * r(), 0.05, BOIS, 0.007, { frappe: 0.9, brillance: 5200 }), 0.058 * k + 0.008 * r(), 0.6 + 0.3 * r()); }, { h: 0.12 }); }
const langue = () => fait(0.7, (b) => { for (let k = 0; k < 4; k++) { ajouter(b, plic(520 + 60 * (k % 2), 0.06), 0.15 * k, 0.8); ajouter(b, bande(0.08, 91910 + k, () => 1700, 0.8, (t) => bosse(t, 0.08) * 0.5), 0.15 * k); } });
const aboi = () => fait(0.55, (b) => { for (const [a, v] of [[0, 1], [0.2, 0.8]]) { ajouter(b, passeBas(osc(0.13, (t) => 420 + 380 * bosse(t, 0.13, 0.7), (t) => att(t, 0.004) * bosse(t, 0.13, 0.5) * v, scie), () => 2400), a); ajouter(b, bruit(0.08, 91920, () => 2200, (t) => bosse(t, 0.08) * 0.7 * v), a); } }, { h: 0.18 });
const page = () => fait(0.6, (b) => { ajouter(b, bande(0.34, 91930, (t) => 1800 + 4200 * bosse(t, 0.34), 0.7, (t) => bosse(t, 0.34, 0.9) * (0.7 + 0.3 * Math.sin(TAU * 40 * t))), 0); ajouter(b, cloche(300, 0.2, BOIS, 0.04, { frappe: 0.8 }), 0.32, 0.8); });
const pointe = () => fait(0.6, (b) => { ajouter(b, bande(0.22, 91940, (t) => 800 + 4000 * t, 1, (t) => bosse(t, 0.22, 1.2) * 0.7), 0); ajouter(b, marimba(76, 0.4, 1), 0.16, 0.9); ajouter(b, marimba(83, 0.4, 1), 0.23, 0.6); }, { h: 0.2 });
const tic = () => fait(0.2, (b) => ajouter(b, cloche(1250, 0.1, BOIS, 0.014, { frappe: 0.8 }), 0), { h: 0.12 });
const fouet = (d = 0.32, g = 91950) => fait(d, (b) => { ajouter(b, bande(d, g, (t) => 500 + 5600 * bosse(t, d, 1.4), 0.9, (t) => att(t, 0.003) * bosse(t, d, 0.8) * 1.4), 0); }, { h: 0.12, a: 0.002 });
const questionne = () => fait(0.7, (b) => { ajouter(b, pizz(64, 0.4, 1), 0, 0.9); ajouter(b, pizz(71, 0.4, 1), 0.15, 0.9); ajouter(b, pizz(76, 0.45, 1), 0.3, 0.8); }, { h: 0.2 });
const fin = () => fait(1.7, (b) => { [[0, 69], [0.13, 73], [0.26, 76], [0.52, 81]].forEach(([a, m]) => ajouter(b, marimba(m, 0.9, 1), a, 0.8)); ajouter(b, cloche(midi(93), 0.9, PARTIELS_CHAUDE, 0.3, { frappe: 0.2 }), 0.74, 0.35); }, { h: 0.35, r: 0.5 });

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
const melange = (g: number, f: number, k: number, plus: (out: Float32Array, r: () => number) => void, bas: number, haut: number) => { const v = vent(8, g, f), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * k; plus(out, rng(g + 1)); return periodique(out, (y) => passeBas(passeHaut(y, haut), () => bas)); };
const oiseaux = (o: Float32Array, r: () => number, n: number, g: number) => { for (let k = 0; k < n; k++) { const a = 8 * r(), f = 2900 + 1500 * r(), m = 2 + Math.floor(3 * r()); for (let j = 0; j < m; j++) dansBoucle(o, osc(0.07, (t) => f * (1 + 0.22 * Math.sin((Math.PI * t) / 0.07) - 0.03 * j), (t) => bosse(t, 0.07, 1.2)), a + j * 0.11, g * (1 + 0.8 * r())); } };
const cuisine = () => melange(92000, 210, 0.36, (o, r) => { for (let k = 0; k < 8; k++) dansBoucle(o, salle(cloche(k % 2 ? 980 : 1210, 0.2, BOIS, 0.02, { frappe: 0.6, brillance: 3400 }), 0.35, 0.82, 0.4), k, 0.16); oiseaux(o, r, 6, 0.05); }, 5200, 60);
const rue = () => melange(92100, 430, 0.45, (o, r) => oiseaux(o, r, 12, 0.1), 6500, 60);
const palier = () => melange(92200, 150, 0.4, (o) => { dansBoucle(o, osc(8, () => 100, () => 0.1, gorge), 0); dansBoucle(o, osc(8, () => 150, (t) => 0.05 + 0.02 * Math.sin(TAU * 0.25 * t), gorge), 0); }, 3200, 50);
const plage = () => melange(92300, 360, 0.35, (o) => { for (const [a, g] of [[0, 1], [2.7, 0.8], [5.3, 0.95]]) dansBoucle(o, bande(3.2, 92310 + Math.round(a * 10), (t) => 420 + 1300 * bosse(t, 3.2, 1.3), 0.5, (t) => bosse(t, 3.2, 1.6)), a, 0.9 * g); }, 6500, 60);
const suspens = () => melange(92400, 900, 0.16, (o, r) => { for (const m of [72, 79, 86]) dansBoucle(o, osc(8, () => Math.round(midi(m) * 8) / 8, (t) => 0.07 * (0.6 + 0.4 * Math.sin(TAU * 0.25 * t + m))), 0); for (let k = 0; k < 16; k++) dansBoucle(o, salle(cloche(midi([88, 91, 95, 98][k % 4]), 0.9, VERRE, 0.24, { frappe: 0.1 }), 0.5, 0.86, 0.6), 8 * r(), 0.05 + 0.04 * r()); }, 8000, 120);
const villeB = () => melange(92500, 300, 0.4, (o, r) => { for (let k = 0; k < 18; k++) dansBoucle(o, salle(cloche(midi([72, 76, 79, 84][k % 4]), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.2 }), 0.5, 0.86, 0.6), 8 * r(), 0.05 + 0.05 * r()); oiseaux(o, r, 5, 0.05); }, 6800, 60);

export function genererFloue(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("cuisine", cuisine()); w("rue", rue()); w("palier", palier()); w("plage", plage()); w("suspens", suspens()); w("ville", villeB());
  w("cafe-coule", cafeCoule()); w("goutte-a", goutte(620)); w("goutte-b", goutte(760)); w("goutte-c", goutte(540)); w("tartine-tombe", tartineTombe()); w("splat", splat()); w("frotte", frotte()); w("vaisselle", vaisselle()); w("bulle", bulle()); w("tasse", tasse()); w("bol-casse", bolCasse()); w("lait", lait()); w("cereales", cereales()); w("chaise", chaise()); w("saut", saut());
  w("panneau", panneau()); w("cadre", cadre()); w("efface", efface()); w("efface-long", efface(1.5, 74)); w("banc", banc()); w("chapeau", chapeau()); w("buee", buee()); w("ding", ding()); w("portes", portes()); w("chausson-a", chausson(91340)); w("chausson-b", chausson(91350));
  w("tel", tel()); for (let k = 0; k < 3; k++) w(`glisse-${"abc"[k]}`, glisse(k)); for (let k = 0; k < 7; k++) w(`photo-${k + 1}`, photo(k)); w("arret", arret()); w("lueur", lueur());
  w("plonge", plonge()); w("vague", vague()); w("mouette", mouette()); w("ombre", ombre()); for (let k = 0; k < 5; k++) w(`or-${k + 1}`, or(k)); w("couchant", couchant()); w("disparait", disparait()); w("verre", verre()); w("battement", battement());
  w("charge", charge()); w("clic", clic()); w("flash", flash()); w("fige", fige()); w("onde", onde()); w("vitre", vitre()); for (let k = 0; k < 4; k++) w(`eclair-${k + 1}`, eclair(k)); w("cascade", cascade());
  w("photo-sort", photoSort()); w("nette", nette()); w("soleil", soleil()); w("aimant", aimant()); w("mains", mains()); w("griffes", griffes()); w("langue", langue()); w("aboi", aboi()); w("page", page()); w("pointe", pointe()); w("tic", tic()); w("fouet", fouet()); w("fouet-b", fouet(0.55, 91960)); w("question", questionne()); w("fin", fin()); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3));
}
