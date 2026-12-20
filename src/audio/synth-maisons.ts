/**
 * Bruitages du conte « Règle n°16 de la ville : chaque nuit, ta maison fait un pas vers la personne que tu aimes le plus » (maisons) :
 * 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix intelligible, aucune imitation d'un son existant). Doux.
 *   pas-maison : un pas de maison (impact sourd très grave, craquement de bois, tintement de vaisselle et de vitres) ; pas-cabane : le
 *   même, plus léger (une cabane) ; leve-maison : une maison qui s'arrache du sol (grondement, bois qui grince, terre qui cède) ;
 *   pose-maison : la maison qui se repose ; poussiere : neige soufflée ; clochette : la clochette d'une boutique ; velo-facteur : sonnette
 *   et roue libre ; portail : un portail de fer qui grince ; oiseau : un oiseau solitaire qui s'envole (battements, deux notes) ;
 *   marteau : trois coups de marteau sur des clous ; metre : un mètre ruban qui se déroule (cliquetis) ; bip : le bip de l'appareil de
 *   l'inspectrice ; coeur : deux battements feutrés ; montee : tension qui monte ; sting : l'accent ORIGINAL quand la maison passe la
 *   ligne (coup grave, nappe dissonante qui se résout, cloches) ; porte-cabane : une porte de bois qui s'ouvre ; feu : bûches qui
 *   crépitent (boucle) ; cartes : des cartes qu'on déplie ; pas-papa : des pas d'adulte dans la neige ; carillon : carillon doux de la fin
 *   (motif ORIGINAL) ; whoosh : passage d'air.
 *   Boucles : ville-hiver (matin : rumeur feutrée, quelques pelles, oiseaux), nuit-hiver (vent froid, neige, tintement lointain), lande
 *   (vent gris, herbes sèches), feu (cabane : crépitement, souffle du foyer).
 * Générés par `npx tsx scripts/gen-sfx-maisons.ts` dans video/public/sfx/maisons/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, murmure, vent, periodique, passeBas, passeHaut, cloche as clocheN, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = forme(ph) * amp(t);
  }
  return b;
}
/** Craquement de bois (grincement court, irrégulier). */
function craque(sec: number, graine: number, f0: number, vol: number) {
  const r = rng(graine);
  return osc(sec, (t) => f0 + 40 * Math.sin(TAU * 7 * t) + 30 * (r() - 0.5), (t) => lisse(t / 0.03) * lisse((sec - t) / 0.08) * vol, (ph) => Math.sin(ph) + 0.6 * Math.sin(2.02 * ph) + 0.35 * Math.sin(3.1 * ph));
}
/** Petits tintements de vaisselle et de vitres. */
function tinte(b: Float32Array, t0: number, n: number, graine: number, vol: number) {
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const f = 2600 + 2600 * r();
    ajouter(b, osc(0.25, () => f, (t) => att(t, 0.0005) * expo(t, 0.05) * vol * (0.5 + 0.5 * r())), t0 + r() * 0.35);
  }
}

/** Un pas de maison : impact sourd très grave, craquement, tintements (≈ 1,5 s). */
function pasMaison(leger = false) {
  const dur = 1.6;
  const b = buf(dur);
  const g = leger ? 0.6 : 1;
  ajouter(b, osc(0.9, (t) => (leger ? 58 : 40) + 36 * expo(t, 0.04), (t) => att(t, 0.003) * expo(t, 0.22) * 0.95 * g), 0);
  ajouter(b, bruit(0.35, leger ? 77101 : 77001, () => 380, (t) => att(t, 0.002) * expo(t, 0.08) * 0.5 * g), 0);
  ajouter(b, craque(0.32, leger ? 77102 : 77002, leger ? 300 : 210, 0.16 * g), 0.06);
  tinte(b, 0.05, leger ? 4 : 8, leger ? 77103 : 77003, 0.07);
  // neige tassée
  ajouter(b, bande(0.25, leger ? 77104 : 77004, () => 1800, 1.0, (t) => att(t, 0.002) * expo(t, 0.06) * 0.22), 0.01);
  return fondu(salle(passeBas(b, () => 7000), 0.18, 0.7, 0.5), 0.001, 0.3);
}
/** Une maison s'arrache du sol : grondement qui monte, bois qui grince, terre qui cède (≈ 2,2 s). */
function leveMaison() {
  const dur = 2.3;
  const b = buf(dur);
  ajouter(b, osc(dur, (t) => 34 + 10 * lisse(t / 1.6), (t) => lisse(t / 0.4) * lisse((dur - t) / 0.5) * 0.6, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0);
  ajouter(b, bruit(dur, 77010, (t) => 200 + 400 * lisse(t / 1.5), (t) => lisse(t / 0.3) * lisse((dur - t) / 0.4) * 0.35), 0);
  ajouter(b, craque(0.7, 77011, 180, 0.18), 0.25);
  ajouter(b, craque(0.5, 77012, 260, 0.14), 1.0);
  const r = rng(77013);
  for (let k = 0; k < 20; k++) ajouter(b, bande(0.05, 77014 + k, () => 900 + 1500 * r(), 1.4, (t) => att(t, 0.001) * expo(t, 0.015) * 0.18), 0.6 + r() * 1.4);
  tinte(b, 0.8, 6, 77040, 0.05);
  return fondu(salle(b, 0.2, 0.72, 0.5), 0.02, 0.4);
}
/** La maison qui se repose : soupir de bois, impact doux. */
function poseMaison() {
  const dur = 1.3;
  const b = buf(dur);
  ajouter(b, craque(0.4, 77020, 150, 0.14), 0);
  ajouter(b, osc(0.7, (t) => 45 + 20 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.18) * 0.7), 0.35);
  ajouter(b, bande(0.4, 77021, () => 1500, 0.9, (t) => att(t, 0.003) * expo(t, 0.1) * 0.18), 0.36);
  return fondu(salle(b, 0.18, 0.7, 0.4), 0.004, 0.25);
}
/** Neige soufflée (poussière). */
function poussiere() {
  const dur = 1.2;
  return fondu(bande(dur, 77030, (t) => 3500 - 1800 * (t / dur), 0.7, (t) => att(t, 0.02) * expo(t, 0.35) * 0.35), 0.003, 0.3);
}
/** Clochette d'une porte de boutique (deux petits coups). */
function clochette() {
  const dur = 1.8;
  const b = buf(dur);
  for (const [t0, n] of [[0, 91], [0.09, 88], [0.2, 91]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 1.2, PARTIELS_BRONZE, 0.35, { frappe: 0.1, battement: 0.004, brillance: 9000 }), t0, 0.18);
  return fondu(salle(b, 0.15, 0.6, 0.4), 0.001, 0.3);
}
/** Le vélo du facteur : roue libre, puis sonnette (dring-dring). */
function veloFacteur() {
  const dur = 1.8;
  const b = buf(dur);
  let t = 0.02;
  let k = 0;
  while (t < 0.7) {
    ajouter(b, bande(0.01, 77050 + k, () => 4200, 3, (x) => att(x, 0.0002) * expo(x, 0.002) * 0.22), t);
    t += 0.045;
    k++;
  }
  for (const t0 of [0.8, 1.05]) for (let j = 0; j < 7; j++) ajouter(b, clocheN(mf(88), 0.5, PARTIELS_BRONZE, 0.25, { frappe: 0.05, battement: 0.01, brillance: 9000 }), t0 + j * 0.022, 0.05);
  return fondu(salle(b, 0.1, 0.55, 0.3), 0.002, 0.2);
}
/** Un portail de fer qui grince en s'ouvrant (≈ 1,4 s). */
function portail() {
  const dur = 1.5;
  const b = buf(dur);
  ajouter(b, bande(0.04, 77060, () => 2200, 1.8, (t) => att(t, 0.0004) * expo(t, 0.01) * 0.5), 0);
  ajouter(b, osc(1.1, (t) => 520 + 180 * Math.sin(TAU * 0.6 * t) + 35 * Math.sin(TAU * 17 * t), (t) => lisse(t / 0.08) * lisse((1.1 - t) / 0.35) * 0.18, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)), 0.08);
  ajouter(b, osc(0.15, () => 140, (t) => att(t, 0.001) * expo(t, 0.04) * 0.4), 1.18);
  return fondu(salle(b, 0.2, 0.7, 0.4), 0.002, 0.2);
}
/** Un oiseau solitaire s'envole : battements d'ailes, deux notes. */
function oiseau() {
  const dur = 1.6;
  const b = buf(dur);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.06, 77070 + k, () => 900, 0.8, (t) => Math.sin((Math.PI * t) / 0.06) * 0.3 * (1 - k / 9)), k * 0.09);
  for (const [t0, f] of [[0.55, 2900], [0.78, 2400]] as Array<[number, number]>) ajouter(b, osc(0.16, (t) => f + 600 * Math.sin((Math.PI * t) / 0.16), (t) => Math.sin((Math.PI * t) / 0.16) * 0.14), t0);
  return fondu(salle(b, 0.25, 0.75, 0.5), 0.003, 0.25);
}
/** Coups de marteau sur des clous (3 coups, période 0,5 s). */
function marteau() {
  const dur = 1.6;
  const b = buf(dur);
  for (let k = 0; k < 3; k++) {
    const t0 = k * 0.5;
    ajouter(b, osc(0.12, (t) => 1800 + 300 * expo(t, 0.01), (t) => att(t, 0.0003) * expo(t, 0.02) * 0.4), t0);
    ajouter(b, osc(0.2, (t) => 160 + 80 * expo(t, 0.01), (t) => att(t, 0.0006) * expo(t, 0.04) * 0.6), t0);
    ajouter(b, bande(0.05, 77080 + k, () => 3200, 1.6, (t) => att(t, 0.0003) * expo(t, 0.008) * 0.35), t0);
  }
  return fondu(salle(b, 0.15, 0.6, 0.3), 0.001, 0.15);
}
/** Un mètre ruban qui se déroule : cliquetis rapides (≈ 1,5 s). */
function metre() {
  const dur = 1.6;
  const b = buf(dur);
  let t = 0.01;
  let k = 0;
  while (t < 1.4) {
    ajouter(b, bande(0.008, 77090 + k, () => 5200, 3, (x) => att(x, 0.0002) * expo(x, 0.0015) * 0.3), t);
    t += 0.028 + 0.012 * Math.sin(k * 0.7);
    k++;
  }
  ajouter(b, bande(1.4, 77089, () => 2600, 1.2, (x) => lisse(x / 0.05) * lisse((1.4 - x) / 0.2) * 0.06), 0);
  ajouter(b, osc(0.05, () => 900, (x) => att(x, 0.0004) * expo(x, 0.01) * 0.3), 1.42);
  return fondu(b, 0.001, 0.1);
}
/** Le bip de l'appareil de l'inspectrice (deux bips, puis un long). */
function bip() {
  const dur = 1.2;
  const b = buf(dur);
  for (const [t0, l, f] of [[0, 0.07, 1760], [0.14, 0.07, 1760], [0.32, 0.4, 1318]] as Array<[number, number, number]>) ajouter(b, osc(l, () => f, (t) => lisse(t / 0.004) * lisse((l - t) / 0.01) * 0.25, (ph) => Math.sin(ph) + 0.2 * Math.sin(3 * ph)), t0);
  return fondu(salle(b, 0.1, 0.5, 0.2), 0.001, 0.1);
}
/** Deux battements de cœur feutrés. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.25, 0.6]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 50 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Tension qui monte (≈ 2,6 s). */
function montee() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, riser(dur, false), 0, 0.55);
  ajouter(b, osc(dur, (t) => 48 + 8 * (t / dur), (t) => (t / dur) ** 1.5 * lisse((dur - t) / 0.3) * 0.35), 0);
  return fondu(salle(b, 0.2, 0.7, 0.5), 0.01, 0.3);
}
/** STING original (la maison passe la ligne) : coup grave, nappe dissonante (fa, fa dièse) qui se résout (si bémol majeur), cloches. */
function sting() {
  const dur = 4.0;
  const b = buf(dur);
  ajouter(b, osc(1.6, (t) => 38 + 30 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.5) * 0.9), 0);
  ajouter(b, bruit(0.5, 77110, () => 600, (t) => att(t, 0.001) * expo(t, 0.12) * 0.25), 0);
  ajouter(b, nappe([mf(53), mf(54), mf(60), mf(65)], 1.5, { att: 0.04, rel: 0.6, vol: 0.5, graine: 77111 }), 0.02);
  ajouter(b, nappe([mf(46), mf(53), mf(58), mf(62), mf(65)], 2.5, { att: 0.5, rel: 1.4, vol: 0.42, graine: 77112 }), 1.15);
  for (const [t0, n] of [[0.0, 77], [1.25, 74], [1.55, 82]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.2, battement: 0.002, brillance: 5000 }), t0, 0.18);
  return fondu(salle(b, 0.3, 0.84, 1.2), 0.001, 0.8);
}
/** Une porte de bois de cabane qui s'ouvre (loquet, grincement grave). */
function porteCabane() {
  const dur = 1.4;
  const b = buf(dur);
  ajouter(b, bande(0.05, 77120, () => 2000, 1.6, (t) => att(t, 0.0004) * expo(t, 0.008) * 0.5), 0);
  ajouter(b, osc(0.04, () => 800, (t) => att(t, 0.0003) * expo(t, 0.01) * 0.3), 0.02);
  ajouter(b, osc(0.9, (t) => 220 + 70 * Math.sin(TAU * 0.8 * t) + 20 * Math.sin(TAU * 11 * t), (t) => lisse(t / 0.12) * lisse((0.9 - t) / 0.3) * 0.12, (ph) => Math.sin(ph) + 0.45 * Math.sin(2 * ph)), 0.1);
  ajouter(b, bande(0.7, 77121, () => 450, 0.8, (t) => lisse(t / 0.1) * lisse((0.7 - t) / 0.3) * 0.2), 0.12);
  return fondu(salle(b, 0.15, 0.6, 0.25), 0.002, 0.15);
}
/** Des cartes qu'on déplie (papier épais, frottement). */
function cartes() {
  const dur = 1.3;
  const b = buf(dur);
  const r = rng(77130);
  for (let k = 0; k < 4; k++) {
    const t0 = 0.05 + k * 0.26 + r() * 0.04;
    ajouter(b, bande(0.16, 77131 + k, (t) => 2200 + 2600 * (t / 0.16), 1.0, (t) => Math.sin((Math.PI * t) / 0.16) ** 2 * 0.3), t0);
    ajouter(b, bande(0.03, 77140 + k, () => 4200, 1.8, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.25), t0 + 0.14);
  }
  return fondu(salle(b, 0.08, 0.5, 0.2), 0.002, 0.15);
}
/** Des pas d'adulte dans la neige (n pas). */
function pasNeige(n: number, per: number, graine: number) {
  const dur = per * n + 0.3;
  const b = buf(dur);
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const t0 = k * per + r() * 0.02;
    const a = 0.7 + 0.3 * r();
    ajouter(b, bande(0.16, graine + 1 + k, (t) => 900 + 700 * (t / 0.16), 0.9, (t) => att(t, 0.004) * expo(t, 0.05) * 0.45 * a), t0);
    ajouter(b, osc(0.08, (t) => 90 + 30 * expo(t, 0.01), (t) => att(t, 0.002) * expo(t, 0.02) * 0.35 * a), t0);
  }
  return fondu(salle(b, 0.08, 0.55, 0.2), 0.001, 0.1);
}
/** Carillon doux de la fin (motif ORIGINAL en si bémol). */
function carillon() {
  const dur = 4.0;
  const b = buf(dur);
  for (const [t0, n] of [[0, 70], [0.34, 74], [0.68, 77], [1.02, 75], [1.5, 74], [1.95, 70]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.2, battement: 0.002, brillance: 4500 }), t0, 0.22);
  return fondu(salle(b, 0.3, 0.84, 1.0), 0.001, 0.6);
}
/** Passage d'air (coupe forte), ≈ 0,7 s. */
function whoosh() {
  const dur = 0.75;
  return fondu(bande(dur, 77150, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.6), 0.004, 0.1);
}
/** Boucle (8 s) du matin d'hiver en ville : rumeur feutrée, quelques pelles à neige, oiseaux d'hiver. */
function villeHiver() {
  const m = murmure(8, 77200, 8);
  const v = vent(8, 77201, 420);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.3 + v[i] * 0.25;
  const r = rng(77202);
  for (const t0 of [1.1, 4.6]) ajouter(out, bande(0.35, 77203 + Math.round(t0), (t) => 1200 + 600 * (t / 0.35), 1.0, (t) => Math.sin((Math.PI * t) / 0.35) * 0.06), t0);
  for (let k = 0; k < 4; k++) {
    const t0 = 0.7 + k * 1.9 + r() * 0.4;
    const f0 = 3600 + 600 * r();
    for (let j = 0; j < 2; j++) ajouter(out, osc(0.08, (t) => f0 - 700 * (t / 0.08), (t) => Math.sin((Math.PI * t) / 0.08) * 0.02), t0 + j * 0.13);
  }
  return periodique(out, (y) => passeBas(y, () => 5200));
}
/** Boucle (8 s) de la nuit d'hiver : vent froid, souffle de neige, un tintement lointain (une guirlande). */
function nuitHiver() {
  const v = vent(8, 77220, 300);
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] * 0.55;
  ajouter(out, bande(8, 77221, (t) => 2400 + 400 * Math.sin((TAU * t) / 8), 0.6, () => 0.03), 0);
  for (const t0 of [2.2, 6.1]) ajouter(out, osc(0.6, () => 2637, (t) => att(t, 0.001) * expo(t, 0.2) * 0.012), t0);
  return periodique(out, (y) => passeBas(y, () => 5000));
}
/** Boucle (8 s) de la lande : vent gris, herbes sèches qui froissent. */
function lande() {
  const v = vent(8, 77240, 520);
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] * 0.55;
  const r = rng(77241);
  for (let k = 0; k < 30; k++) ajouter(out, bande(0.09, 77242 + k, () => 3000 + 2000 * r(), 1.4, (t) => Math.sin((Math.PI * t) / 0.09) * 0.03), 0.1 + r() * 7.7);
  return periodique(out, (y) => passeBas(y, () => 6000));
}
/** Boucle (8 s) du feu de la cabane : crépitement, souffle du foyer. */
function feu() {
  const n = Math.round(8 * SR);
  const out = new Float32Array(n);
  ajouter(out, bruit(8, 77260, () => 300, () => 0.18), 0);
  const r = rng(77261);
  for (let k = 0; k < 70; k++) {
    const t0 = 0.05 + r() * 7.8;
    ajouter(out, bande(0.012, 77262 + k, () => 1800 + 3500 * r(), 2.5, (t) => att(t, 0.0002) * expo(t, 0.003) * (0.1 + 0.25 * r())), t0);
  }
  return periodique(out, (y) => passeHaut(y, 40));
}

export function genererMaisons(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("pas-maison", pasMaison(false));
  w("pas-cabane", pasMaison(true));
  w("leve-maison", leveMaison());
  w("pose-maison", poseMaison());
  w("poussiere", poussiere());
  w("clochette", clochette());
  w("velo-facteur", veloFacteur());
  w("portail", portail());
  w("oiseau", oiseau());
  w("marteau", marteau());
  w("metre", metre());
  w("bip", bip());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("porte-cabane", porteCabane());
  w("cartes", cartes());
  w("pas-papa", pasNeige(4, 0.5, 77300));
  w("carillon", carillon());
  w("whoosh", whoosh());
  w("ville-hiver", villeHiver());
  w("nuit-hiver", nuitHiver());
  w("lande", lande());
  w("feu", feu());
}
void PARTIELS_CHAUDE;
