/**
 * Bruitages du sketch « La ville des bruitages humains » : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix
 * enregistrée, aucune mélodie existante). Les VRAIS bruits des objets restent discrets, SOUS les bruits humains de la voix :
 *  - les objets : serrure de porte (clic), CLAQUEMENT de porte (le battement du concert), pédalier (roue libre), dérailleur (clic sec),
 *    sonnette de vélo, moteur de mixeur, vitres qui vibrent, miaou synthétique, « ding » de grille-pain (et toast qui saute),
 *    grésillement de lampadaire, hochet, envol de pigeons, pas sur les pavés ;
 *  - les effets comiques : whoosh (coupes), boing, swish, scratch de disque (le silence après le hurlement), crash (cymbale + grosse
 *    caisse) sous le hurlement, « pop » des bulles d'onomatopées ;
 *  - ambiances (boucles) : la place (oiseaux, murmure lointain), la fontaine (eau), l'ESSORAGE (grondement de tambour qui tourne).
 * Générés par `npx tsx scripts/gen-sfx-bruitages.ts` dans video/public/sfx/bruitages/ (crête ≈ −3 dBFS). Le manifeste des durées n'est
 * PAS réécrit ici : le script affiche les durées à reporter dans numbers-durees.json.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, ajouter, att, bande, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, mf, murmure, pasPierre, reverbe, rng, sat } from "./synth-numbers";

const piece = (b: Float32Array, humide: number, decay = 0.45, queue = 0.2) => {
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
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);
const dent = (ph: number) => ((ph / TAU) % 1) * 2 - 1;
function enBoucle(b: Float32Array, fondus: number) {
  const n = b.length;
  const f = Math.round(fondus * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}
const CLOCHETTE: Array<[number, number, number]> = [[1, 1, 1], [2.0, 0.35, 0.5], [3.0, 0.15, 0.3]];

// ------------------------------------------------------------------ LES OBJETS (discrets, sous les voix)
/** Clic de serrure (pêne qui se rétracte) : deux petits clics métalliques. */
function serrure() {
  const b = buf(0.3);
  ajouter(b, eclat(0.03, 95001, 3200, 2.2, 0.004), 0, 0.8);
  ajouter(b, coup(0.06, 900, 600, 0.01, 0.012, 0.3), 0);
  ajouter(b, eclat(0.03, 95003, 2600, 2.2, 0.005), 0.07, 0.6);
  return fondu(piece(b, 0.06), 0.0005, 0.04);
}
/** CLAQUEMENT de porte : gros choc de bois, chambranle qui vibre, petite résonance de pièce. */
function claque() {
  const b = buf(0.7);
  ajouter(b, coup(0.35, 130, 60, 0.02, 0.07, 1.0), 0);
  ajouter(b, coup(0.15, 340, 190, 0.01, 0.03, 0.55), 0);
  ajouter(b, eclat(0.06, 95011, 1200, 0.8, 0.012), 0, 0.8);
  ajouter(b, eclat(0.12, 95013, 420, 0.9, 0.04), 0.004, 0.6);
  ajouter(b, eclat(0.04, 95017, 2800, 1.6, 0.008), 0.05, 0.25);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.4);
  return fondu(piece(b, 0.16, 0.5, 0.25), 0.0005, 0.08);
}
/** Pédalier en roue libre : cliquetis réguliers (cliquet). */
function pedalier() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(95101);
  for (let t0 = 0, k = 0; t0 < dur - 0.05; t0 += 0.055 + 0.006 * r(), k++) ajouter(b, eclat(0.02, 95110 + (k % 7), 4200 + 400 * r(), 2.4, 0.003), t0, 0.5 * (0.8 + 0.2 * r()));
  return fondu(b, 0.01, 0.15);
}
/** Dérailleur : clic sec métallique + chaîne qui saute. */
function derailleur() {
  const b = buf(0.4);
  ajouter(b, eclat(0.04, 95201, 2400, 1.8, 0.008), 0, 0.9);
  ajouter(b, coup(0.08, 700, 420, 0.01, 0.02, 0.35), 0);
  for (let k = 0; k < 5; k++) ajouter(b, eclat(0.02, 95210 + k, 3600, 2.4, 0.003), 0.06 + k * 0.025, 0.35);
  return fondu(piece(b, 0.05), 0.0005, 0.04);
}
/** Sonnette de vélo : « dring-dring » (deux coups de timbre). */
function sonnette() {
  const b = buf(1.1);
  const P: Array<[number, number, number]> = [[1, 1, 1], [1.48, 0.6, 0.6], [2.1, 0.35, 0.4], [2.9, 0.2, 0.25]];
  for (const t0 of [0, 0.16]) {
    ajouter(b, cloche(mf(88), 0.8, P, 0.3, { frappe: 0.15, battement: 6, brillance: 9000 }), t0, 0.45);
    for (let k = 0; k < 4; k++) ajouter(b, eclat(0.012, 95301 + k, 5200, 2.5, 0.002), t0 + k * 0.022, 0.2);
  }
  return fondu(piece(b, 0.08), 0.0005, 0.15);
}
/** Moteur du mixeur : bourdonnement électrique aigu + lames qui fouettent (discret, sous le « Brrraaang » de Pulpe). */
function moteurMixeur() {
  const dur = 1.8;
  const b = osc(dur, (t) => 190 + 40 * lisse(t / 0.25), (t) => att(t, 0.06) * lisse((dur - t) / 0.2) * 0.25, (ph) => sat(dent(ph), 2.0));
  ajouter(b, osc(dur, (t) => 760 + 160 * lisse(t / 0.25), (t) => att(t, 0.06) * lisse((dur - t) / 0.2) * 0.12), 0);
  ajouter(b, bande(dur, 95401, () => 1800, 1.0, (t) => att(t, 0.1) * lisse((dur - t) / 0.2) * (0.6 + 0.4 * Math.sin(TAU * 23 * t))), 0, 0.5);
  return fondu(b, 0.01, 0.12);
}
/** Les vitres qui vibrent : cliquetis rapides de verre dans les châssis. */
function vitres() {
  const dur = 1.4;
  const b = buf(dur);
  const r = rng(95501);
  for (let t0 = 0, k = 0; t0 < dur - 0.04; t0 += 0.018 + 0.01 * r(), k++) ajouter(b, eclat(0.02, 95510 + (k % 9), 3000 + 2500 * r(), 3.0, 0.004), t0, 0.35 * lisse(t0 / 0.15) * lisse((dur - t0) / 0.4));
  ajouter(b, osc(dur, () => 47, (t) => lisse(t / 0.15) * lisse((dur - t) / 0.4) * 0.12), 0);
  return fondu(piece(b, 0.06), 0.005, 0.1);
}
/** Miaou synthétique : « mi » (formant aigu) qui glisse vers « aou » (formant grave). */
function miaou() {
  const dur = 0.75;
  const src = osc(dur, (t) => 520 + 380 * Math.sin(Math.PI * Math.min(1, t / dur)) - 120 * (t / dur), (t) => att(t, 0.04) * lisse((dur - t) / 0.18) * 0.6, (ph) => sat(Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.35 * Math.sin(3 * ph) + 0.2 * Math.sin(4 * ph), 1.2));
  const hi = filtreBande(src, 2600, 1.4);
  const lo = filtreBande(src, 950, 1.1);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const k = lisse((i / SR - 0.08) / 0.25);
    b[i] = hi[i] * (1 - k) * 1.3 + lo[i] * k + src[i] * 0.12;
  }
  return fondu(piece(b, 0.08), 0.004, 0.06);
}
/** « Ding » du grille-pain : le ressort qui se détend (toing) + clochette + le toast qui saute. */
function ding() {
  const b = buf(1.0);
  ajouter(b, coup(0.25, 1100, 380, 0.03, 0.08, 0.25), 0);
  ajouter(b, eclat(0.03, 95601, 2200, 1.5, 0.006), 0, 0.5);
  ajouter(b, cloche(mf(93), 0.9, CLOCHETTE, 0.35, { frappe: 0.1, brillance: 9000 }), 0.02, 0.5);
  return fondu(piece(b, 0.1), 0.0005, 0.12);
}
/** Grésillement du lampadaire : bourdon 100 Hz + crépitements. */
function bzzz() {
  const dur = 1.6;
  const b = osc(dur, () => 100, (t) => att(t, 0.02) * lisse((dur - t) / 0.15) * 0.18 * (0.6 + 0.4 * (Math.floor(t * 24) % 3 === 0 ? 0 : 1)), (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(3 * ph) + 0.3 * Math.sin(5 * ph), 2.2));
  const r = rng(95701);
  for (let k = 0; k < 14; k++) ajouter(b, eclat(0.015, 95710 + k, 4000 + 3000 * r(), 2.0, 0.003), 0.05 + r() * (dur - 0.2), 0.3);
  return fondu(b, 0.005, 0.1);
}
/** Hochet : billes de plastique secouées (trois secousses). */
function hochet() {
  const b = buf(1.0);
  const r = rng(95801);
  for (const t0 of [0, 0.22, 0.44]) for (let k = 0; k < 9; k++) ajouter(b, eclat(0.015, 95810 + k, 3500 + 2500 * r(), 2.2, 0.004), t0 + r() * 0.09, 0.45 * (0.6 + 0.4 * r()));
  return fondu(piece(b, 0.05), 0.002, 0.1);
}
/** Envol de pigeons : battements d'ailes en rafale qui s'éloignent. */
function pigeons() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(95901);
  for (let p = 0; p < 7; p++) {
    let t0 = 0.03 * p + 0.05 * r();
    for (let k = 0; k < 9 && t0 < dur - 0.1; k++, t0 += 0.07 + 0.02 * r()) ajouter(b, bande(0.06, 95910 + p * 10 + k, () => 900 + 500 * r(), 0.9, (t) => att(t, 0.01) * expo(t, 0.025)), t0, 0.4 * Math.exp(-t0 / 0.9));
  }
  return fondu(piece(b, 0.08), 0.002, 0.2);
}
const pas = (g: number) => pasPierre(g);

// ------------------------------------------------------------------ LES EFFETS COMIQUES
/** Whoosh de coupe (court). */
function whoosh() {
  const dur = 0.45;
  return fondu(bande(dur, 96001, (t) => 500 + 2600 * Math.sin(Math.PI * (t / dur)), 1.0, (t) => Math.sin(Math.PI * Math.min(1, t / dur)) ** 2 * 0.6), 0.002, 0.04);
}
/** Boing (ressort comique). */
function boing() {
  const dur = 0.7;
  const b = osc(dur, (t) => 180 + 140 * Math.sin(TAU * 9 * t) * expo(t, 0.25) + 60 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.22) * 0.7, (ph) => Math.sin(ph) + 0.25 * Math.sin(2 * ph));
  return fondu(piece(b, 0.06), 0.001, 0.08);
}
/** Swish (geste rapide : le fouet de la cheffe d'orchestre). */
function swish() {
  const dur = 0.28;
  return fondu(bande(dur, 96101, (t) => 1800 + 5200 * (t / dur), 1.6, (t) => Math.sin(Math.PI * Math.min(1, t / dur)) ** 3 * 0.7), 0.001, 0.03);
}
/** Scratch de disque (le silence qui tombe après le hurlement). */
function scratch() {
  const dur = 0.55;
  const v = (t: number) => (t < 0.18 ? 1 : t < 0.3 ? -0.8 : 0.6 * expo(t - 0.3, 0.06));
  const b = bande(dur, 96201, (t) => 900 + 1500 * Math.abs(v(t)), 1.2, (t) => att(t, 0.005) * Math.abs(v(t)) * 0.8);
  ajouter(b, osc(dur, (t) => 260 + 300 * v(t), (t) => att(t, 0.005) * Math.abs(v(t)) * 0.25, (ph) => sat(dent(ph), 1.5)), 0);
  return fondu(b, 0.001, 0.05);
}
/** Crash : cymbale + grosse caisse (sous le hurlement de Zoé). */
function crash() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, coup(0.6, 110, 45, 0.03, 0.16, 1.0), 0);
  ajouter(b, eclat(0.05, 96301, 900, 0.7, 0.01), 0, 0.5);
  ajouter(b, bande(dur, 96303, (t) => 5200 - 1200 * Math.min(1, t / 1.5), 1.0, (t) => att(t, 0.002) * expo(t, 0.7) * 0.55), 0);
  ajouter(b, bande(dur, 96305, () => 3200, 0.9, (t) => att(t, 0.002) * expo(t, 0.35) * 0.35), 0);
  return fondu(piece(b, 0.12, 0.6, 0.3), 0.0005, 0.3);
}
/** « Pop » d'une bulle d'onomatopée (doux). */
function pop() {
  const b = osc(0.12, (t) => 520 + 900 * (t / 0.12), (t) => att(t, 0.002) * expo(t, 0.03) * 0.6);
  ajouter(b, eclat(0.02, 96401, 2400, 1.8, 0.004), 0, 0.25);
  return fondu(b, 0.0005, 0.03);
}

// ------------------------------------------------------------------ AMBIANCES (boucles)
/** La place (8 s) : murmure lointain, gazouillis d'oiseaux inventés, une porte au loin, brise légère. */
function ambiancePlace() {
  const dur = 8.4;
  const b = murmure(dur, 96501, 10);
  for (let i = 0; i < b.length; i++) b[i] *= 0.35;
  ajouter(b, bande(dur, 96503, () => 500, 0.5, () => 0.06), 0);
  const r = rng(96511);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.3 + r() * (dur - 1.2);
    const f0 = 3200 + 1600 * r();
    for (let j = 0; j < 2 + Math.floor(r() * 3); j++) ajouter(b, osc(0.09, (t) => f0 + 1400 * Math.sin(Math.PI * (t / 0.09)), (t) => att(t, 0.01) * lisse((0.09 - t) / 0.03) * 0.05), t0 + j * 0.12);
  }
  return enBoucle(b, 0.4);
}
/** La fontaine (6 s) : clapotis continu (bruit filtré + gouttes). */
function fontaine() {
  const dur = 6.4;
  const b = bande(dur, 96601, (t) => 1400 + 300 * Math.sin(t * 2.1), 0.6, () => 0.22);
  ajouter(b, bande(dur, 96603, () => 380, 0.6, () => 0.12), 0);
  const r = rng(96611);
  for (let k = 0; k < 70; k++) ajouter(b, osc(0.04, (t) => 900 + 1400 * r() + 3000 * (t / 0.04), (t) => att(t, 0.002) * expo(t, 0.012) * 0.08), r() * (dur - 0.1));
  return enBoucle(b, 0.4);
}
/** L'ESSORAGE (5 s) : grondement de tambour qui tourne très vite (vrombissement modulé + cognements sourds réguliers). */
function essorage() {
  const dur = 5.2;
  const b = osc(dur, () => 58, () => 0.35, (ph) => sat(Math.sin(ph) + 0.4 * Math.sin(2 * ph), 1.6));
  ajouter(b, bande(dur, 96701, () => 260, 0.7, (t) => 0.4 * (0.7 + 0.3 * Math.sin(TAU * 7.5 * t))), 0);
  ajouter(b, bande(dur, 96703, () => 1300, 0.9, (t) => 0.12 * (0.6 + 0.4 * Math.sin(TAU * 7.5 * t + 1))), 0);
  for (let t0 = 0.1; t0 < dur - 0.1; t0 += 0.4) ajouter(b, coup(0.12, 90, 55, 0.02, 0.04, 0.35), t0);
  return enBoucle(b, 0.25);
}

export const SONS_BRUITAGES = [
  "serrure", "claque", "pedalier", "derailleur", "sonnette", "moteur-mixeur", "vitres", "miaou", "ding", "bzzz", "hochet", "pigeons",
  "pas-a", "pas-b", "whoosh", "boing", "swish", "scratch", "crash", "pop", "ambiance-place", "fontaine", "essorage",
] as const;

/** Génère les bruitages ; renvoie les durées (s) par chemin public « sfx/bruitages/x.wav » (sans toucher au manifeste). */
export function genererBruitages(dir: string): Record<string, number> {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("serrure", serrure());
  w("claque", claque());
  w("pedalier", pedalier());
  w("derailleur", derailleur());
  w("sonnette", sonnette());
  w("moteur-mixeur", moteurMixeur());
  w("vitres", vitres());
  w("miaou", miaou());
  w("ding", ding());
  w("bzzz", bzzz());
  w("hochet", hochet());
  w("pigeons", pigeons());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("whoosh", whoosh());
  w("boing", boing());
  w("swish", swish());
  w("scratch", scratch());
  w("crash", crash());
  w("pop", pop());
  w("ambiance-place", ambiancePlace());
  w("fontaine", fontaine());
  w("essorage", essorage());
  const r: Record<string, number> = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
    const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
    const sr = h.readUInt32LE(24);
    const n = h.readUInt32LE(40) / 2;
    r[`sfx/bruitages/${f}`] = Math.round((n / sr) * 10000) / 10000;
  }
  return r;
}
