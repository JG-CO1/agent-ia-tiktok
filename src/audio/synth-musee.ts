/**
 * Bruitages du conte « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix). Générés par `npx tsx scripts/gen-sfx-musee.ts` dans video/public/sfx/musee/ (crête ≈ −3 dBFS, fondus courts).
 * Le tapis des milliers de cœurs (boucle : battements désordonnés, sourds), un battement isolé, le battement plus fort de la 214, la vague
 * (tous les cœurs ensemble), l'alarme (boucle à deux tons, à jouer bas), le balayage de la borne, le verre qu'on touche, le souffle de la
 * lumière qui s'envole, les pas sur le marbre (deux variantes), la porte de service, le clic de la torche, le bip de l'hôpital (moniteur),
 * l'ambiance du hall (boucle : grand volume, murmures lointains), le silence habité de la salle la nuit (boucle), la pluie sur la verrière
 * (boucle), le scintillement du souvenir, l'onde dorée.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, murmure } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = Math.sin(ph) * amp(t);
  }
  return b;
}
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.4, 1.2);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
function boucle(b: Float32Array, f = 0.3) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Un « poum-poum » sourd (lub-dub), amplitude a, grave f. */
function lubdub(a: number, f = 55, ecart = 0.24) {
  const b = buf(0.9);
  for (const [t0, k] of [[0, 1], [ecart, 0.7]] as Array<[number, number]>) ajouter(b, osc(0.32, (t) => f + 26 * expo(t, 0.03), (t) => a * k * expo(t, 0.065) * lisse(t / 0.008)), t0);
  passeBas(b, () => 320);
  return b;
}

/** Le tapis des milliers de cœurs : battements désordonnés, lointains, très sourds ; boucle de 8 s. */
function tapis() {
  const dur = 8.4;
  const b = buf(dur);
  const r = rng(71001);
  for (let k = 0; k < 70; k++) {
    const t0 = r() * (dur - 0.9);
    ajouter(b, lubdub(0.12 + 0.12 * r(), 48 + 20 * r(), 0.2 + 0.08 * r()), t0);
  }
  ajouter(b, bande(dur, 71002, () => 120, 0.6, (t) => 0.06 * (0.8 + 0.2 * Math.sin(t * 0.6))), 0);
  return boucle(humide(b, 0.35, 0.5, 0.84).subarray(0, b.length).slice(), 0.4);
}
/** Un battement isolé (« poum-poum »). */
const coeur = () => fondu(humide(lubdub(1), 0.15, 0.3));
/** Le battement de la 214 : plus grave, plus présent, avec une petite résonance de verre. */
function coeur214() {
  const b = lubdub(1, 48, 0.26);
  ajouter(b, osc(0.6, () => 1240, (t) => 0.025 * expo(t, 0.18) * att(t, 0.004)), 0.005);
  return fondu(humide(b, 0.3, 0.6, 0.84));
}
/** La vague : un battement énorme, collectif (tous les cœurs ensemble), avec souffle. */
function vague() {
  const b = buf(2.2);
  for (const [f, a, d] of [[42, 1, 0], [55, 0.7, 0.012], [70, 0.5, 0.02]] as Array<[number, number, number]>) ajouter(b, lubdub(a, f, 0.27), d);
  ajouter(b, bande(1.8, 71101, (t) => 300 + 500 * t, 0.7, (t) => 0.18 * Math.sin(Math.PI * Math.min(1, t / 1.8)) ** 2), 0.05);
  return fondu(humide(b, 0.45, 1.0, 0.86));
}
/** L'alarme : sirène à deux tons, métallique ; boucle de 4 s (à jouer bas : 0,3–0,4). */
function alarme() {
  const dur = 4.0;
  const b = buf(dur);
  for (let k = 0; k < 8; k++) {
    const f0 = k % 2 ? 740 : 988;
    const t0 = k * 0.5;
    ajouter(b, osc(0.5, () => f0, (t) => 0.35 * lisse(t / 0.01) * lisse((0.5 - t) / 0.01)), t0);
    ajouter(b, osc(0.5, () => f0 * 2.01, (t) => 0.12 * lisse(t / 0.01) * lisse((0.5 - t) / 0.01)), t0);
    ajouter(b, osc(0.5, () => f0 * 3.02, (t) => 0.05 * lisse(t / 0.01) * lisse((0.5 - t) / 0.01)), t0);
  }
  const h = humide(b, 0.35, 0.4, 0.8);
  return boucle(h.subarray(0, Math.round((dur + 0.3) * SR)).slice(), 0.3);
}
/** Le balayage de la borne : un trait de lumière électronique qui monte, petit bip de validation. */
function scan() {
  const dur = 1.3;
  const b = osc(dur, (t) => 600 + 900 * Math.min(1, t / 0.9), (t) => 0.18 * lisse(t / 0.05) * lisse((0.95 - t) / 0.06));
  ajouter(b, bande(1.0, 71201, (t) => 2000 + 3000 * t, 3, (t) => 0.08 * lisse(t / 0.05) * lisse((0.95 - t) / 0.06)), 0);
  ajouter(b, osc(0.16, () => 1760, (t) => 0.35 * lisse(t / 0.004) * lisse((0.16 - t) / 0.02)), 1.0);
  return fondu(humide(b, 0.2, 0.4));
}
/** La main sur le verre : petit contact, tintement de vitre. */
function verre() {
  const b = buf(0.8);
  ajouter(b, bande(0.06, 71301, () => 900, 1.5, (t) => 0.5 * expo(t, 0.01)), 0);
  for (const [f, a] of [[2630, 0.25], [4120, 0.15], [5870, 0.08]] as Array<[number, number]>) ajouter(b, osc(0.7, () => f, (t) => a * expo(t, 0.16) * att(t, 0.002)), 0.003);
  return fondu(humide(b, 0.2, 0.4));
}
/** La lumière qui s'envole : souffle qui monte, scintillement. */
function envol() {
  const dur = 2.4;
  const b = buf(dur);
  const env = (t: number) => Math.sin(Math.PI * Math.min(1, t / 2.2)) ** 2;
  ajouter(b, bande(dur, 71401, (t) => 500 + 2200 * t, 0.9, (t) => 0.35 * env(t)), 0);
  const s = aigu(dur, 71402, (t) => 0.06 * env(t));
  passeHaut(s, 5000);
  ajouter(b, s, 0);
  for (const [t0, f] of [[0.15, 1318], [0.5, 1760], [0.85, 2093]] as Array<[number, number]>) ajouter(b, cloche(f, 1.0, PARTIELS_BRONZE, 0.4, { frappe: 0.05 }), t0, 0.08);
  return fondu(humide(b, 0.4, 0.8, 0.84));
}
/** Pas sur le marbre (semelle dure, grande réverbération). */
function pas(v: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.06, 71501 + v, () => 520 + 90 * v, 1.4, (t) => 0.8 * expo(t, 0.012) * att(t, 0.001)), 0);
  ajouter(b, bande(0.08, 71503 + v, () => 3200, 2, (t) => 0.22 * expo(t, 0.01)), 0.004);
  return fondu(humide(b, 0.35, 0.6, 0.84));
}
/** La porte de service : loquet, gond qui grince, battant. */
function porte() {
  const dur = 1.6;
  const b = buf(dur);
  ajouter(b, bande(0.05, 71601, () => 2200, 2, (t) => 0.8 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.7, (t) => 420 + 260 * Math.sin(Math.min(1, t / 0.6) * 2.2) + 30 * Math.sin(t * 90), (t) => 0.22 * lisse(t / 0.05) * lisse((0.7 - t) / 0.12)), 0.12);
  ajouter(b, bande(0.9, 71602, () => 380, 0.9, (t) => 0.2 * Math.sin(Math.PI * Math.min(1, t / 0.9))), 0.1);
  return fondu(humide(b, 0.3, 0.6));
}
/** Le clic de la torche. */
function clic() {
  const b = buf(0.25);
  ajouter(b, bande(0.02, 71701, () => 3400, 2, (t) => 1.0 * expo(t, 0.003)), 0);
  ajouter(b, bande(0.02, 71702, () => 2600, 2, (t) => 0.6 * expo(t, 0.004)), 0.035);
  return fondu(humide(b, 0.25, 0.3));
}
/** Le moniteur de l'hôpital : un bip doux. */
function bip() {
  const b = osc(0.18, () => 1046, (t) => 0.4 * lisse(t / 0.006) * lisse((0.18 - t) / 0.03));
  ajouter(b, osc(0.18, () => 2093, (t) => 0.06 * lisse(t / 0.006) * lisse((0.18 - t) / 0.03)), 0);
  return fondu(humide(b, 0.25, 0.4));
}
/** L'ambiance du hall : grand volume, murmures lointains, pas épars ; boucle de 8 s. */
function hall() {
  const dur = 8.4;
  const b = buf(dur);
  const m = murmure(dur, 71801, 12);
  passeBas(m, () => 1400);
  ajouter(b, m, 0, 0.45);
  ajouter(b, bande(dur, 71802, () => 200, 0.6, (t) => 0.1 * (0.75 + 0.25 * Math.sin(t * 0.5))), 0);
  const r = rng(71803);
  for (let t0 = 0.3; t0 < dur - 0.5; t0 += 0.45 + 0.5 * r()) ajouter(b, bande(0.05, 71804 + Math.round(t0 * 100), () => 600, 1.4, (t) => 0.1 * expo(t, 0.012)), t0);
  return boucle(humide(b, 0.4, 0.5, 0.86).subarray(0, b.length).slice(), 0.4);
}
/** La salle la nuit : souffle grave d'un grand volume, un craquement lointain ; boucle de 8 s. */
function nuit() {
  const dur = 8.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 71901, (t) => 90 + 20 * Math.sin(t * 0.3), 0.5, (t) => 0.22 * (0.8 + 0.2 * Math.sin(t * 0.37))), 0);
  const s = aigu(dur, 71902, () => 0.012);
  passeBas(s, () => 3000);
  ajouter(b, s, 0);
  ajouter(b, bande(0.08, 71903, () => 700, 2, (t) => 0.12 * expo(t, 0.02)), 5.1);
  return boucle(humide(b, 0.3, 0.6, 0.86).subarray(0, b.length).slice(), 0.4);
}
/** La pluie sur la verrière ; boucle de 8 s. */
function pluie() {
  const dur = 8.4;
  const b = buf(dur);
  const r = rng(72001);
  ajouter(b, bande(dur, 72002, () => 2600, 0.5, () => 0.08), 0);
  for (let t0 = 0.01; t0 < dur - 0.05; t0 += 0.004 + 0.02 * r()) ajouter(b, bande(0.02, 72003 + Math.round(t0 * 1000), () => 2500 + 3500 * r(), 3, (t) => 0.12 * r() * expo(t, 0.004)), t0);
  passeBas(b, () => 6000);
  return boucle(b, 0.4);
}
/** Le souvenir : voile scintillant qui monte puis s'efface. */
function souvenir() {
  const dur = 3.4;
  const b = buf(dur);
  const env = (t: number) => Math.sin(Math.PI * Math.min(1, t / 3.0)) ** 2;
  const s = aigu(dur, 72101, (t) => 0.08 * env(t));
  passeHaut(s, 5000);
  ajouter(b, s, 0);
  for (const [t0, f] of [[0.2, 1568], [0.55, 1976], [0.9, 2349], [1.3, 2637], [1.8, 2349]] as Array<[number, number]>) ajouter(b, cloche(f, 1.4, PARTIELS_BRONZE, 0.5, { frappe: 0.05 }), t0, 0.12);
  return fondu(humide(b, 0.5, 1.0, 0.86));
}
/** L'onde dorée (S7 : le cœur de Théo qui part vers le bébé) : accord doux qui glisse. */
function dore() {
  const dur = 2.8;
  const b = buf(dur);
  for (const [f, a] of [[523, 0.25], [659, 0.2], [784, 0.16], [1046, 0.08]] as Array<[number, number]>)
    ajouter(b, osc(dur, (t) => f * (1 + 0.03 * Math.min(1, t / 2.2)), (t) => a * Math.sin(Math.PI * Math.min(1, t / 2.6)) ** 2), 0);
  const s = aigu(dur, 72201, (t) => 0.04 * Math.sin(Math.PI * Math.min(1, t / 2.6)) ** 2);
  passeHaut(s, 6000);
  ajouter(b, s, 0);
  return fondu(humide(b, 0.45, 1.0, 0.86));
}

export function genererMusee(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("tapis", tapis());
  w("coeur", coeur());
  w("coeur-214", coeur214());
  w("vague", vague());
  w("alarme", alarme());
  w("scan", scan());
  w("verre", verre());
  w("envol", envol());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("porte", porte());
  w("clic", clic());
  w("bip", bip());
  w("hall", hall());
  w("nuit", nuit());
  w("pluie", pluie());
  w("souvenir", souvenir());
  w("dore", dore());
}
